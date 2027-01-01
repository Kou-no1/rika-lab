"""Run against a local HTTP server. Exercise real events, storage and offline reload."""
import os,sys,json
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 for fallback in [True,False]:
  ctx=b.new_context(reduced_motion='reduce',viewport={'width':1024,'height':768})
  p=ctx.new_page()
  errors=[]
  p.on('pageerror',lambda e:errors.append(e))
  if fallback:p.add_init_script("const orig=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(n,...args){return n==='webgl2'?null:orig.call(this,n,...args)}")
  p.goto(sys.argv[1],timeout=90000)
  p.wait_for_function('navigator.serviceWorker.controller!==null',timeout=90000)
  ctx.set_offline(True)
  p.reload()
  p.evaluate("""()=>{
    const btn=id=>document.getElementById(id);
    function check(v,msg){if(!v)throw Error(msg)}
    const log=()=>JSON.parse(localStorage.getItem(BenchLog.KEY)||'{"records":[]}').records;
    check(btn('bench-stats').innerText.includes('/ 30')&&btn('bench-stats').innerText.includes('/ 84'),'counts');
    const press=id=>btn(id).dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));
    check(btn('sw-run').disabled,'pendulum');
    btn('sw-lever').click();
    check(btn('lv-why').hidden&&btn('lv-run').disabled,'lever');
    btn('lv-free').click();btn('lv-clear').click();
    for(let i=0;i<12;i++)document.querySelector('[data-hole="3"]').click();
    check(log().length===0,'free');
    btn('lv-free').click();
    document.querySelector('[data-lv-guess]').click();
    btn('lv-run').click();
    check(log()[0].conditions.loads[3].length===12,'stack');
    btn('sw-spring').click();
    check(btn('sp-run').disabled,'spring');press('sp-pin');btn('sp-run').click();
    for(const group of ['labs','morelab','matter','forces','thermal','chemistry','weather']){
      btn('sw-'+group).click();
      for(const lab of document.querySelectorAll('[data-lab3]:not([hidden])')){
        lab.click();document.querySelector('[data-mode=detail]')?.click();
        const id=lab.dataset.lab3;
        check(btn('bx-run').disabled&&!btn('bx-result').textContent,id+' spoiler');
        if(id==='pulley')check(!btn('bx-labels').textContent.includes('3.5cm'),'pulley');
        if(id==='buoyancy')check(!btn('bx-labels').textContent.includes('浮力'),'arrow');
        if(id==='rgb')btn('bx-colors').firstElementChild.click();else press('bx-pin');
        btn('bx-run').click();
        check(log()[0].experimentId===id&&log()[0].prediction!=='未選択'&&btn('bx-result').textContent.includes('予想'),id);
        document.querySelector('[data-bx]:not([aria-pressed=true])').click();
        check(btn('bx-run').disabled&&!btn('bx-result').textContent,id+' reset');
      }
    }
    check(log().length===28,'count');
    btn('sw-tab').click();
  }""")
  assert p.text_content('#bx-kind')==('2D' if fallback else '3D')
  p.clock.install()
  for n,msg in [(1,'ほとんど同じ！'),(5,'少しだけ長い')]:
   p.evaluate("""n=>{
     const el=id=>document.getElementById('sw-'+id);
     el('angle').click();el('value').value=n;el('value').dispatchEvent(new Event('input'));
     el('pin').dispatchEvent(new Event('pointerup'));el('run').click();
   }""",n)
   p.clock.fast_forward(20000)
   p.evaluate("""()=>{
     const el=id=>document.getElementById('sw-'+id);
     for(let i of [0,1])el('answer'+i).value=(Number(el('total'+i).textContent)/10).toFixed(2);
     el('check').click()
   }""")
   assert msg in p.inner_text('#sw-status'),p.inner_text('#sw-status')
  assert '29 / 30' in p.inner_text('#bench-stats')
  p.reload()
  p.evaluate("document.getElementById('notebook').click()")
  assert p.locator('#bench-notes article').count()==30
  assert p.evaluate("new Set(JSON.parse(localStorage.getItem(BenchLog.KEY)).records.map(r=>r.experimentId)).size")==29
  assert not errors,errors
  print('PASS offline, reduced, all 29 and pendulum angles',fallback,flush=True)
  ctx.close()
 b.close()
