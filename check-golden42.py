"""Compare the mounted bench to v0.40.0. First capture only: --capture (exclusive create)."""
import json, os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

SOURCE = 'fb3c734e712568c6311c5f0be7d9045fbde02ce4'
FILE = Path('qa/golden-extended-v040.json')
INIT = """
Object.defineProperty(window,'createBench',{
  get:()=>()=>({draw:items=>window.lastItems=items, dispose(){}}),
  set:()=>{}
});
"""
SETUP = """
reduce=>{
  document.body.innerHTML='<div id="swing"><div id="sw-bench"></div></div>';
  const root=document.querySelector('#sw-bench'), rows=[];
  let now=0,seq=0;
  const queue=new Map(), audio=[];
  performance.now=()=>now;
  window.requestAnimationFrame=fn=>{queue.set(++seq,fn);return seq};
  window.cancelAnimationFrame=id=>queue.delete(id);
  const advance=ms=>{
    now+=ms;
    const calls=[...queue.values()];
    queue.clear();
    for(const fn of calls)fn(now);
  };
  const bench=LabBench.mount(root,LabCore,reduce,c=>audio.push(['playTone',c]),()=>audio.push('stopTone'),(...args)=>{
    const log=BenchLog.add(LabCore,{records:rows,completed:[]},...args);
    const {date,id,...row}=log.records[0];
    rows.unshift(structuredClone(row));
  });
  const el=k=>root.querySelector('#bx-'+k),stage=el('stage'),pin=el('pin');
  stage.style.cssText='width:540px;height:450px';
  stage.setPointerCapture=()=>{};
  const buttons=()=>[...root.querySelectorAll('[data-lab3]')].filter(b=>!b.hidden);
  const ids={};
  for(const tab of ['labs','morelab','matter','forces','weather','thermal','chemistry']){
    bench.group(tab);
    for(const b of buttons())ids[b.dataset.lab3]=tab;
  }
  const select=id=>{
    bench.group(ids[id]);
    buttons().find(b=>b.dataset.lab3===id).click();document.querySelector('[data-mode=detail]')?.click();
    stage.scrollIntoView({block:'center'});
  };
  const predict=()=>{
    if(!el('colors').hidden)el('colors').firstElementChild.click();
    else pin.dispatchEvent(new Event('input'));
  };
  const grips=()=>[...stage.querySelectorAll('.bx-grip')];
  const snap=()=>({
    audio:audio.splice(0),items:lastItems,labels:el('labels').innerHTML,
    grips:grips().map(g=>g.style.cssText),
    text:[...root.querySelectorAll('button,b,h1,p,label,summary,#bx-tip')].map(b=>[b.textContent,b.hidden,b.disabled,b.getAttribute('aria-pressed')]),
    pin:[pin.min,pin.max,pin.step,pin.value,pin.hidden,el('probe').value],
    history:el('log').innerHTML, records:structuredClone(rows.filter(r=>r.experimentId===elId))
  });
  let elId;
  const open=id=>{elId=id;select(id)};
  const sample=id=>{
    const states={};
    const take=key=>states[key]=snap();
    open(id); take('initial');
    const fields=()=>[...root.querySelectorAll('[data-bx]')];
    fields().forEach((button,i)=>{
      open(id);fields()[i].click();
      take(button.dataset.bx+'='+button.dataset.val);
    });
    open(id);predict();take('prediction');el('run').click();take('result');
    const answer=el('log').textContent.split(' → ')[1];
    const guess=value=>{pin.value=value;pin.dispatchEvent(new Event('input'))};
    if(pin.hidden)el('colors').lastElementChild.click();
    else guess(+pin.value===+pin.max?pin.min:pin.max);
    el('run').click();take('other');
    if(pin.hidden)[...el('colors').children].find(b=>answer.startsWith(b.textContent)).click();
    else if(['cloud','condensation','convection','ph'].includes(id)){
      for(let i=0;i<=+pin.max;i++){
        guess(i);
        if(answer.startsWith(pin.getAttribute('aria-valuetext')))break;
      }
    }else guess(parseFloat(answer));
    el('run').click();take('match');
    if(id==='sound'){
      el('hear').click();take('hear');guess(pin.min);take('silence');
    }
    if(id==='conduction'){
      el('probe').value=23;el('probe').dispatchEvent(new Event('input'));take('probe');
    }
    open(id);
    grips().forEach((_,i)=>{
      for(const [x,y,after] of [[-12,9],[0,0],[7,-6],[13,11],[3,4],[2,3,true]]){
        open(id);predict();
        if(after)el('run').click();
        if(!grips()[i])continue;
        const grip=grips()[i],g=grip.getBoundingClientRect(),r=stage.getBoundingClientRect();
        const fire=(target,type,clientX,clientY)=>target.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerId:42,clientX,clientY}));
        fire(grip,'pointerdown',g.left+g.width/2,g.top+g.height/2);
        const send=type=>fire(stage,type,r.left+r.width*(.5+x/36),r.top+r.height*(.5-y/30));
        const key='grip'+i+'@'+x+','+y;
        if(after)take(key+' after result');
        send('pointermove');take(key+' drag');
        send('pointerup');send('lostpointercapture');take(key+' release');
      }
    });
    select(buttons().find(b=>b.dataset.lab3!==id).dataset.lab3);
    open(id);take('return');
    return states;
  };
  window.qa={advance,stop:()=>{bench.stop();bench.redraw()},open,sample,predict,snap,run:()=>el('run').click()};
  return Object.keys(ids);
}
"""


def collect(browser, reduce):
    page = browser.new_page(viewport={'width':1180,'height':1000},service_workers='block',
                            reduced_motion='reduce' if reduce else 'no-preference')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script(INIT)
    page.route("**/*.css*", lambda r: r.fulfill(content_type="text/css",body="#bx-stage{position:relative}.bx-grip{position:absolute}#bx-labels,.sw-controls{display:none}"))
    page.goto(sys.argv[1],wait_until='domcontentloaded')
    ids = page.evaluate(SETUP,reduce)
    assert len(ids)==26
    out = {}
    for lab in ids:
        if reduce:
            out[lab]=json.loads(page.evaluate('id=>JSON.stringify(qa.sample(id))',lab))
        else:
            page.evaluate('id=>{qa.open(id);qa.predict();qa.run()}',lab)
            out[lab]={}
            last=0
            for ms in (200,900,3500):
                page.evaluate('ms=>qa.advance(ms)',ms-last)
                last=ms
                out[lab][str(ms)+'ms']=json.loads(page.evaluate('JSON.stringify(qa.snap())'))
            page.evaluate('id=>{qa.open(id);qa.predict();qa.run();qa.advance(200);qa.stop()}',lab)
            out[lab]['stop']=json.loads(page.evaluate('JSON.stringify(qa.snap())'))
            page.evaluate('([a,b])=>{qa.open(a);qa.predict();qa.run();qa.advance(200);qa.open(b);qa.advance(3000)}',[lab,ids[(ids.index(lab)+1)%len(ids)]])
            out[lab]['switch']=json.loads(page.evaluate('JSON.stringify(qa.snap())'))
        assert not errors,(lab,errors)
    page.close()
    return out


def pack(data):
    # Store repeated fields once. References are resolved before comparison.
    pool={}
    for states in data.values():
        for fields in states.values():
            for name,value in fields.items():
                if name=='items':
                    value=[{k:round(v,6) if isinstance(v,float) else v for k,v in item.items()} for item in value]
                key=json.dumps(value,ensure_ascii=False,separators=(',',':'))
                fields[name]=pool.setdefault(key,len(pool))
    return dict(source=SOURCE,values=[json.loads(k) for k in pool],labs=data)


def compare(old,new):
    for lab in old['labs'].keys()|new['labs'].keys():
        a,b=old['labs'].get(lab,{}),new['labs'].get(lab,{})
        for state in a.keys()|b.keys():
            assert state in a and state in b,(lab,state)
            for key in a[state].keys()|b[state].keys():
                assert key in a[state] and key in b[state],(lab,state,key)
                if old['values'][a[state][key]]!=new['values'][b[state][key]]:
                    raise AssertionError(f'{lab} / {state} / {key}')


with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--disable-gpu'])
    data=collect(browser,True)
    for lab,frames in collect(browser,False).items():
        data[lab].update(frames)
    browser.close()
    current=pack(data)
    if '--capture' in sys.argv:
        with FILE.open('x') as f:
            json.dump(current,f,ensure_ascii=False,separators=(',',':'))
    else:
        compare(json.loads(FILE.read_text()),current)
    print('PASS',len(data),'labs',sum(map(len,data.values())),'states')
