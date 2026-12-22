import os,sys
from playwright.sync_api import sync_playwright
from PIL import Image
from io import BytesIO
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 for fallback in [False,True]:
  p=b.new_page(viewport={'width':390,'height':844})
  errors=[]
  p.on('pageerror',lambda e:errors.append(e))
  if fallback:p.add_init_script("const orig=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(name,...args){return name==='webgl2'?null:orig.call(this,name,...args)}")
  p.goto(sys.argv[1])
  p.set_default_timeout(6000)
  p.click('#sw-morelab')
  assert p.inner_text('#bx-kind')==('2D' if fallback else '3D')
  def drag(x,y,tx,ty):
   p.locator('#bx-stage').scroll_into_view_if_needed()
   r=p.locator('#bx-stage').bounding_box()
   def point(x,y):return (r['x']+r['width']*(.5+x/36),r['y']+r['height']*(.5-y/30))
   p.mouse.move(*point(x,y));p.mouse.down();p.mouse.move(*point(tx,ty),steps=5);p.mouse.up()
  p.locator("#bx-pin").press("Enter")
  drag(-10,8,0,0)
  assert '36.2 g' in p.inner_text('#bx-result'),p.inner_text('#bx-result')
  p.click('[data-val=salt]')
  p.click('[data-val="5"]')
  p.locator('#bx-pin').press('Enter');p.click('#bx-run')
  assert 'とけ残り 0 g' in p.inner_text('#bx-result')
  p.click('[data-lab3=sound]')
  drag(-10,0,10,8)
  p.click('#bx-hear')
  p.locator('#bx-pin').press('Enter');p.click('#bx-run')
  assert '8 回' in p.inner_text('#bx-result')
  assert p.get_attribute('[data-val="3"]','aria-pressed')=='true'
  p.click('[data-lab3=conduction]')
  p.locator('#bx-pin').press('Enter');p.click('#bx-run')
  assert '30 ℃' in p.inner_text('#bx-result') and '0.0024 W' in p.inner_text('#bx-result')
  drag(0,6,8,6)
  p.locator('#bx-pin').press('Enter');p.click('#bx-run')
  assert '20 ℃' in p.inner_text('#bx-result')
  p.click('[data-val=copper]')
  p.locator('#bx-pin').press('Enter');p.click('#bx-run')
  assert '7.8 W' in p.inner_text('#bx-result')
  for width in [320,390,768,1024,1366]:
   p.set_viewport_size({'width':width,'height':820})
   for lab in ['dissolution','sound','conduction']:
    p.click('[data-lab3='+lab+']')
    p.locator('#bx-pin').press('Enter');p.click('#bx-run')
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,lab)
    if width==390 and not fallback:
     p.wait_for_timeout(800)
     p.locator('#bx-stage').screenshot(path='/tmp/'+lab+'.png')
  p.click('#sw-labs')
  assert p.is_visible('[data-lab3=lens]') and not p.is_visible('[data-lab3=sound]')
  assert not errors,errors
  print('PASS',fallback)
  p.close()
 b.close()
