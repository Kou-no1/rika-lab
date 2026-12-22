import os,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1024,'height':768},service_workers='block')
 errors=[]
 p.on('pageerror',lambda e:errors.append(e))
 p.add_init_script("""
 window.calls=0;window.webgl=new WeakSet();window.created=0;
 const old=HTMLCanvasElement.prototype.getContext;
 HTMLCanvasElement.prototype.getContext=function(type,...args){
   const gl=old.call(this,type,...args);
   if(type==='webgl2'&&gl&&!webgl.has(gl)){
     webgl.add(gl);created++;
     for(const key of ['drawArrays','drawElements']){
       const draw=gl[key];gl[key]=function(...a){calls++;return draw.apply(this,a)};
     }
   }
   return gl;
 };
 """)
 p.goto(sys.argv[1],timeout=90000)
 cd=p.context.new_cdp_session(p)
 p.wait_for_function('calls>0')
 p.evaluate('scrollTo(0,document.documentElement.scrollHeight)')
 p.wait_for_timeout(800)
 p.evaluate('calls=0')
 p.wait_for_timeout(1000)
 assert p.evaluate('calls')==0,p.evaluate('calls')
 p.evaluate('scrollTo(0,0)')
 p.wait_for_function('calls>0')
 p.evaluate("""()=>{
   document.getElementById('sw-pin').dispatchEvent(new Event('input'));
   document.getElementById('sw-run').click();
   scrollTo(0,document.documentElement.scrollHeight);
 }""")
 p.wait_for_function("document.getElementById('sw-status').textContent.includes('はかり直そう')")
 p.emulate_media(reduced_motion='reduce')
 counts=[]
 for i in range(1,31):
  p.evaluate("""()=>{
    for(const key of ['sw-lever','sw-spring','sw-labs','notebook','home'])document.getElementById(key).click();
  }""")
  if i in [10,20,30]:
   p.wait_for_timeout(700)
   for _ in range(2):cd.send('HeapProfiler.collectGarbage')
   counts.append(cd.send('Memory.getDOMCounters')['nodes'])
   print(i,counts,p.evaluate('created'),flush=True)
 assert counts[-1]<counts[0]*1.05,counts
 assert p.evaluate('created')==4
 for tab,canvas,kind in [('sw-lever','lv-canvas','lv-kind'),('sw-spring','sp-canvas','sp-kind'),('sw-labs','bx-canvas','bx-kind'),('sw-tab','sw-model','sw-mode')]:
  p.evaluate("""([id,canvas])=>{
    document.getElementById(id).click();
    document.getElementById(canvas).getContext('webgl2').getExtension('WEBGL_lose_context').loseContext();
  }""",[tab,canvas])
  p.wait_for_function("id=>{const el=document.getElementById(id);return id==='sw-mode'?el.hidden:el.textContent==='2D'}",arg=kind)
 assert not errors,errors
 print('PASS offscreen / interrupt / reuse / DOM / context loss')
 b.close()
