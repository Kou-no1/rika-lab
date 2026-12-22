import os,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(has_touch=True,viewport={'width':390,'height':844},service_workers='block',reduced_motion='reduce')
 p.goto(sys.argv[1],timeout=90000)
 p.tap('#sw-weather')
 stage=p.locator('#bx-stage')
 stage.evaluate("e=>e.scrollIntoView({block:'center'})")
 r=stage.bounding_box()
 session=p.context.new_cdp_session(p)
 def swipe(x,y,end):
  for i in range(11):
   session.send('Input.dispatchTouchEvent',{'type':'touchMove' if i else 'touchStart','touchPoints':[{'x':r['x']+r['width']*(.5+x/36),'y':r['y']+r['height']*(.5-(y+(end-y)*i/10)/30)}]})
  session.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
 before=p.evaluate('scrollY')
 selected='[data-bx=surface][aria-pressed=true]'
 assert p.get_attribute(selected,'data-val')=='25'
 swipe(-13,-8,7)
 p.wait_for_function('start=>scrollY>start+20',arg=before)
 assert p.get_attribute(selected,'data-val')=='25'
 p.wait_for_timeout(800)
 stage.evaluate("e=>e.scrollIntoView({block:'center'})")
 r=stage.bounding_box()
 swipe(12,5,-8)
 assert p.get_attribute(selected,'data-val')=='5'
 assert p.is_disabled('#bx-run')
 p.tap('#bx-pin')
 assert p.is_enabled('#bx-run')
 for w,h in [(320,640),(390,844),(1024,768),(1180,820),(1366,768)]:
  p.set_viewport_size(dict(width=w,height=h))
  assert p.evaluate("""()=>[...document.querySelectorAll('.sw-tabs button')].every(t=>{
    t.click();
    return document.documentElement.scrollWidth<=innerWidth&&
      [...document.querySelectorAll('[data-lab3]')].filter(b=>b.offsetWidth).every(b=>{
       b.click();return document.documentElement.scrollWidth<=innerWidth
      })
  })"""),w
 print('PASS 390 touch and 5 viewports')
 b.close()
