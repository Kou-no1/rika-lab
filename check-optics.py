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
  p.click('#sw-labs')
  assert p.inner_text('#bx-kind')==('2D' if fallback else '3D')
  def drag(x,y,tx,ty):
   p.locator('#bx-stage').scroll_into_view_if_needed()
   r=p.locator('#bx-stage').bounding_box()
   def point(x,y):return (r['x']+r['width']*(.5+x/36),r['y']+r['height']*(.5-y/30))
   p.mouse.move(*point(x,y));p.mouse.down();p.mouse.move(*point(tx,ty),steps=5);p.mouse.up()
  p.click('[data-lab3=lens]')
  drag(-10,4,-7.5,4)
  assert p.get_attribute('[data-val="15"]','aria-pressed')=='true'
  drag(6,1,12,0)
  assert abs(float(p.input_value('#bx-pin'))-24)<.3
  p.locator('#bx-pin').press('Enter');p.click('#bx-run')
  assert '30 cm' in p.inner_text('#bx-result')
  drag(-7.5,3,-15,3)
  p.locator('#bx-pin').press('Enter');p.click('#bx-run')
  assert '15 cm' in p.inner_text('#bx-result')
  p.click('[data-lab3=rgb]')
  for x,y in [(-11,4),(11,4),(0,-9)]:drag(x,y,0,0)
  p.click('#bx-colors button:last-child');p.click('#bx-run')
  assert '白' in p.inner_text('#bx-result')
  for i in range(8):
   for bit,name in enumerate(['red','green','blue']):
    p.click('[data-bx="%s"][data-val="%s"]'%(name,i>>bit&1))
   p.click("#bx-colors button:first-child");p.click("#bx-run")
   im=Image.open(BytesIO(p.locator('#bx-stage').screenshot())).convert('RGB')
   pixel=im.getpixel((im.width//2,im.height//2))
   assert all(abs(pixel[j]-255*(i>>j&1))<8 for j in range(3)),(i,pixel)
  for w in [320,390,768,1024,1280]:
   p.set_viewport_size({'width':w,'height':840})
   assert p.evaluate('document.documentElement.scrollWidth')==w
  assert not errors,errors
  print('optics passed',fallback)
  p.close()
