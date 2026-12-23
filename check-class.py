"""Run with the same local URL and CHROMIUM as the other browser checks."""
import os, sys
from playwright.sync_api import sync_playwright

CONFIGS="""()=>LabCore.ids.flatMap(id=>{
 const fields=LabCore.experiments[id].variables;
 const conditions=Object.fromEntries(fields.map(v=>[v.id,v.values.at(-1)]));
 const lock=fields.map(v=>v.id);
 if(!ClassMode.parse(LabCore,'#class='+id))return [];
 return [{id,conditions,hash:ClassMode.build(LabCore,{id,conditions,lock,hide:true})}]
})"""
DRAG="""selector=>{
 for(const grip of document.querySelectorAll(selector)){
 const stage=grip.closest('[id$="-stage"]'),r=stage.getBoundingClientRect(),g=grip.getBoundingClientRect();
 const save=stage.setPointerCapture;
 stage.setPointerCapture=()=>{};
 const send=(el,type,x,y)=>el.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerId:19,clientX:x,clientY:y}));
 send(grip,'pointerdown',g.x+g.width/2,g.y+g.height/2);
 for(const a of [.2,.8])send(stage,'pointermove',r.x+r.width*a,r.y+r.height*a);
 send(stage,'pointerup',r.x,r.y);send(stage,'lostpointercapture',r.x,r.y);
 stage.setPointerCapture=save;
 }
}"""
def exercise(page,config):
    lab=config['id']
    page.evaluate("""()=>{
      document.querySelectorAll('[data-bx]').forEach(b=>{if(!b.disabled)throw Error(b.dataset.bx);b.click()});
      const probe=document.querySelector('#bx-probe');
      probe.value=17;probe.dispatchEvent(new Event('input'));
    }""")
    page.evaluate(DRAG,'.bx-grip')
    page.evaluate("""()=>{
      const pin=document.querySelector('#bx-pin');
      if(pin.hidden)document.querySelector('#bx-colors button').click();
      else {pin.value=pin.max;pin.dispatchEvent(new Event('input'))}
    }""")
    page.locator('#bx-run').click()
    hidden(page,'#bx-result,#bx-labels,#bx-record,#toast')
    record=page.evaluate('JSON.parse(localStorage.getItem(BenchLog.KEY)).records[0]')
    assert record['experimentId']==lab
    assert config['conditions'].items()<=record['conditions'].items(),record
    page.click('#class-show')
    assert page.locator('#bx-result').is_visible()
    page.click('#class-retry')
    hidden(page,'#bx-result,#bx-labels,#bx-record')

def hidden(page,selectors):
    assert page.locator(selectors).evaluate_all("els=>els.every(el=>!el.getClientRects().length)")
    tree=page.locator('body').aria_snapshot()
    assert 'くらべた記録' not in tree
    for value in page.locator(selectors).all_text_contents():
        if value.strip():assert value.strip() not in tree,value

with sync_playwright() as w:
    browser=w.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--disable-webgl'])
    page=browser.new_page(service_workers='block',reduced_motion='reduce')
    page.set_default_timeout(6000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(sys.argv[1])
    configs=page.evaluate(CONFIGS)
    assert len(configs)==26
    for width,height in [(390,844),(844,390),(1180,820)]:
        page.set_viewport_size(dict(width=width,height=height))
        for c in configs:
            print(width,c['id'],flush=True)
            page.goto(sys.argv[1]+'?case='+str(width)+c['id']+c['hash'],wait_until='domcontentloaded')
            exercise(page,c)
            assert not errors,errors
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    browser.close()
