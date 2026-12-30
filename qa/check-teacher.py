import os, sys
from playwright.sync_api import sync_playwright

with sync_playwright() as w:
    b = w.chromium.launch(
        executable_path=os.getenv("CHROMIUM"), args=["--disable-webgl"]
    )
    p = b.new_page(
        service_workers="block",
        reduced_motion="reduce",
        viewport={"width": 390, "height": 844},
    )
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.goto(sys.argv[1])
    print(p.evaluate("""async()=>{
 const tick=()=>new Promise(resolve=>setTimeout(resolve,8));
 const ids=[];
 async function check(root,id){
 const parent=root.querySelector(':scope>details:last-child');
 parent.open=true;await tick();
 const panel=parent.querySelector('.class-maker');
 if(!panel)throw Error(id);
 panel.open=true;await tick();
 if(id==='lever'){
   // Multiple positions on each side cannot be encoded; choose two valid locations.
   if(panel.querySelector('textarea').value!==''||!panel.querySelector('.copy').disabled)throw Error('invalid lever URL');
   for(const field of panel.querySelectorAll('fieldset'))field.querySelector('button').click();
 }
 const url=panel.querySelector('textarea').value;
 const parsed=ClassMode.parse(LabCore,new URL(url).hash);
 if(!parsed||parsed.id!==id||!parsed.hide)throw Error(url);
 if(document.documentElement.scrollWidth>innerWidth)throw Error('width '+id);
 ids.push(id)
 }
 for(const [tab,root,id] of [['tab','pane','pendulum'],['lever','beam','lever'],['spring','coil','spring']]){
 document.querySelector('#sw-'+tab).click();
 await check(document.querySelector('#sw-'+root),id)
 }
 for(const g of ['labs','morelab','matter','forces','weather','thermal','chemistry']){
 document.querySelector('#sw-'+g).click();
 for(const b of document.querySelectorAll('[data-lab3]:not([hidden])')){
 b.click();document.querySelector('[data-mode=detail]')?.click();await check(document.querySelector('#sw-bench'),b.dataset.lab3);
 }
 }
 if(new Set(ids).size!==29)throw Error(ids);return ids.length
 }"""))
    assert not errors, errors
    b.close()
