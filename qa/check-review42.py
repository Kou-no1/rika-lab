"""Verify PR #9 review fixes. URL and clean v0.41 checkout are required."""
import sys, os, json, subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

url, old = sys.argv[1:3]
base = {"length":40,"mass":100,"angle":10}
sizes = ["#sw-size0", "#sw-size1"]
groups = ['labs','morelab','matter','forces','weather','thermal','chemistry']
pred = """()=>{const pin=document.querySelector('#bx-pin');if(pin.hidden)document.querySelector('#bx-colors button').click();else pin.dispatchEvent(new Event('input'))}"""
# Independent list of result labels expected to be absent until reveal.
result_prefix = {'pulley':'cm','buoyancy':'浮く|沈む|水中でつり合う','reflection':'反射 ','refraction':'屈折 ',
'lens':'像','dissolution':'とけた量|とけ残り','sound':'振動 ','conduction':'温度計　','filtration':'下に出た砂|残った砂|食塩 10 g は水と通る',
'recrystal':'出てきた結晶','density':'浮く|沈む|水中で止まる','friction':'引く力 →|← 摩擦力','echo':'もどった！',
'compression':'圧力 ','gasexpand':'体積 ','condensation':'露点 ','cloud':'到達|上昇中','convection':'下の軽い水|上下の入れ替わり',
'heatmix':'混ぜると','melting':'残った氷','reactionheat':'周りの水','circuit':'電流 ','chemicalcell':'電子 ','ph':'pH ','masschange':'枠の中 '}
import re

with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--disable-webgl'])
    p=b.new_page(service_workers='block',reduced_motion='reduce',viewport={'width':1180,'height':820})
    p.set_default_timeout(8000)
    errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(url)
    expected=p.evaluate("""groups=>{
      const result={};
      for(const group of groups){
        document.querySelector('#sw-'+group).click();
        for(const button of document.querySelectorAll('[data-lab3]:not([hidden])')){
          button.click();document.querySelector('[data-mode=detail]')?.click();
          result[button.dataset.lab3]={labels:document.querySelector('#bx-labels').innerHTML,params:new URLSearchParams([...document.querySelectorAll('[data-bx][aria-pressed=true]')].map(b=>[b.dataset.bx,b.dataset.val])).toString()};
        }
      }
      return result;
    }""",groups)
    assert len(expected)==26
    for id, item in expected.items():
        p.goto(url+'?labels#class='+id+'&'+item['params']+'&hide=1')
        assert p.locator('#bx-labels').inner_html()==item['labels'],id
        assert p.locator('#bx-labels span').evaluate_all("els=>els.every(e=>e.getClientRects().length>0)"),id
        p.evaluate(pred)
        p.click('#bx-run')
        entries=p.locator('#bx-labels span').evaluate_all("""els=>els.map(e=>({text:e.textContent,marked:e.hasAttribute('data-result'),fallback:e.classList.contains('bx-condition-fallback'),visible:!!e.getClientRects().length}))""")
        # Non-result labels stay displayed, including the optional fallback for mixed condition/result labels.
        assert all(e['visible'] != e['marked'] for e in entries), (id, entries)
        if id in result_prefix:
            matches=[e for e in entries if re.search(result_prefix[id],e['text']) and not e['fallback']]
            assert matches,(id,entries)
            # pulley also has input labels with cm, lens has a safety label containing 像 only if changed.
            if id=='pulley':matches=[e for e in matches if re.fullmatch(r'\d+cm',e['text'])]
            assert matches and all(e['marked'] and not e['visible'] for e in matches),(id,matches)
        assert not p.locator('#bx-result').is_visible()
        tree=p.locator('body').aria_snapshot()
        for e in entries:
            if e['marked'] and len(e['text'])>3 and not any(e['text'] in other['text'] for other in entries if other['visible']):
                # Some short result expressions can also be answer choices. Full labels must be excluded.
                if e['text'] not in ['水中でつり合う','下の軽い水が上がる','上下の入れ替わりは起きにくい']:
                    assert e['text'] not in tree,(id,e['text'])
        p.click('#class-show')
        assert p.locator('#bx-result').is_visible()
        assert p.locator('#bx-labels [data-result]').evaluate_all('els=>els.every(e=>e.getClientRects().length>0)')
        p.goto(url+'?labels-visible#class='+id+'&'+item['params'])
        assert p.locator('#bx-labels').inner_html()==item['labels'],id
        p.evaluate(pred);p.click('#bx-run')
        assert p.locator('#bx-result').is_visible()
        assert p.locator('#bx-labels [data-result]').evaluate_all('els=>els.every(e=>e.getClientRects().length>0)')
        print('labels',id,flush=True)
    # Exercise each valid one-variable starting configuration, all lock masks and all six tab orders.
    p.goto(url+'?mount#class=pendulum&hide=1')
    count=p.evaluate(r"""()=>{
      const core=LabCore, base=ClassMode.defaults(core,'pendulum'), fields=ClassMode.fieldsFor(core,'pendulum');
      const cases=[base,...fields.flatMap(v=>v.values.filter(value=>value!==base[v.id]).map(value=>({...base,[v.id]:value})))];
      const orders=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
      const el=id=>document.getElementById('sw-'+id);
      const state=()=>el('size1').textContent.match(/\d+/g).map(Number);
      const diff=()=>state().filter((v,i)=>v!==Object.values(base)[i]).length;
      let n=0;
      for(const conditions of cases)for(let bits=0;bits<8;bits++){
        const lock=fields.filter((_,i)=>bits&(1<<i)).map(v=>v.id);
        const classroom={id:'pendulum',conditions,lock,hide:true};
        const fixed=fields.find(v=>conditions[v.id]!==base[v.id]&&lock.includes(v.id));
        for(const order of orders){
          document.querySelector('#main').innerHTML='<div id="swing"></div>';
          const dispose=LabSwing.mount(document.querySelector('#swing'),core,{classroom,reduced:true,record(){},readBar:()=>'',bindReading(){}});
          if(state().join()!==Object.values(conditions).join())throw Error('initial '+JSON.stringify(classroom));
          for(const i of order){
            const field=fields[i],tab=el(field.id);
            if(fixed&&fixed!==field&&!tab.disabled)throw Error('fixed tab');
            if(tab.disabled)continue;
            tab.click();
            for(let j=0;j<field.values.length;j++){
              el('value').value=j;el('value').dispatchEvent(new Event('input'));
              if(diff()>1||lock.some(k=>state()[fields.findIndex(v=>v.id===k)]!==conditions[k]))throw Error('change '+JSON.stringify(classroom));
            }
          }
          document.querySelector('#class-retry').click();
          if(state().join()!==Object.values(conditions).join())throw Error('retry');
          dispose();n++;
        }
      }
      return n;
    }""")
    print('pendulum operation orders',count)
    # Teacher URL: valid loads in current screen and one-variable maker.
    p.goto(url+'?teacher')
    p.click('#sw-lever');p.click('#lv-clear')
    p.click('[data-mass="150"]');p.click('[data-hole="-3"]')
    p.click('[data-mass="100"]');p.click('[data-hole="4"]')
    p.locator('#sw-beam>details>summary').click();p.locator('#sw-beam .class-maker>summary').click()
    p.locator('#sw-beam .class-maker textarea').wait_for()
    assert p.evaluate("""()=>JSON.stringify(ClassMode.parse(LabCore,new URL(document.querySelector('#sw-beam textarea').value).hash).conditions)""")==json.dumps(dict(leftMass=150,leftDistance=15,rightMass=100,rightDistance=20),separators=(',',':'))
    p.click('#sw-tab')
    p.locator('#sw-pane>details:last-child>summary').click();p.locator('#sw-pane .class-maker>summary').click()
    p.locator('#sw-pane .class-maker textarea').wait_for()
    for k,i in [('length',0),('mass',3),('angle',5)]:
        p.click(f'#sw-pane .class-maker [data-field="{k}"][data-index="{i}"]')
        assert p.evaluate("""()=>{const c=ClassMode.parse(LabCore,new URL(document.querySelector('#sw-pane .class-maker textarea').value).hash).conditions;return Object.keys(c).filter(k=>c[k]!==ClassMode.defaults(LabCore,'pendulum')[k]).length<=1}""")
    # Collect actual UI-created records from the 26 label exercises plus remaining three.
    for id in ['lever','spring','pendulum']:
        p.goto(url+'?record#class='+id+('&angle=60' if id=='pendulum' else '&mode=detail' if id in ('compression','melting') else '')+'&hide=1')
        if id=='lever':
            p.locator('[data-lv-guess]').first.click();p.click('#lv-run')
        elif id=='spring':
            p.locator('#sp-pin').press('ArrowRight');p.click('#sp-run')
        else:
            p.locator('#sw-pin').press('ArrowRight')
            p.evaluate("""()=>{const raf=requestAnimationFrame;let next;window.requestAnimationFrame=f=>next=f;document.querySelector('#sw-run').click();if(next)next(performance.now()+30000);window.requestAnimationFrame=raf}""")
            p.click('#class-show')
            p.evaluate("""()=>{for(const i of [0,1])document.getElementById('sw-answer'+i).value=(Number(document.getElementById('sw-total'+i).textContent)/10).toFixed(2);document.getElementById('sw-check').click()}""")
    data=p.evaluate("JSON.parse(localStorage.getItem(BenchLog.KEY))")
    assert len(set(r['experimentId'] for r in data['records']))==29
    program="""const old=require(process.argv[1]+'/bench-log.js'),core=require(process.argv[1]+'/core.js'),fs=require('fs'),assert=require('node:assert/strict');const saved=JSON.parse(fs.readFileSync(0,'utf8'));assert.deepEqual(old.normalize(core,saved),saved);console.log('v0.41 record compatibility',saved.records.length)"""
    subprocess.run(['node','-e',program,str(Path(old).resolve())],input=json.dumps(data),text=True,check=True)
    assert not errors,errors
    b.close()
