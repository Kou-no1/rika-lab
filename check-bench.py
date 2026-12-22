import os,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 for fallback in [False,True]:
  p=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
  errors=[]
  p.on('pageerror',lambda e:errors.append(e))
  if fallback:p.add_init_script("const orig=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(name,...args){return name==='webgl2'?null:orig.call(this,name,...args)}")
  p.goto(sys.argv[1])
  p.set_default_timeout(5000)
  p.click('#sw-lever')
  p.click('#lv-free');p.click('#lv-clear')
  p.click('[data-mass="10"]')
  for i in range(12):p.click('[data-hole="-6"]')
  assert '120g' in p.inner_text('[data-hole="-6"]')
  p.click('[data-hole="-6"]')
  assert '12個まで' in p.inner_text('#lv-state')
  p.click('#lv-zoom')
  assert p.get_attribute('#lv-zoom','aria-pressed')=='true'
  p.click('[data-mass="100"]');p.click('[data-hole="6"]')
  p.click('[data-mass="10"]')
  for i in range(2):p.click('[data-hole="6"]')
  assert 'つり合った' in p.inner_text('#lv-state')
  p.click('#lv-remove');p.click('[data-hole="6"]')
  assert '110g' in p.inner_text('[data-hole="6"]')
  p.click('#sw-labs')
  assert p.inner_text('#bx-kind')==('2D' if fallback else '3D')
  for key,x,y,tx,ty,expected in [('pulley',6.5,-1,6.5,-8,'40 cm'),('buoyancy',0,1,0,-4,'1.96 N'),('reflection',-6,10,-10,6,'60 °'),('refraction',-8,8,-10,6,'35.264 °')]:
   p.click('[data-lab3='+key+']')
   if key=='pulley':p.click('[data-val=movable]')
   if key=='refraction':p.click('[data-val=glass]')
   p.locator('#bx-stage').scroll_into_view_if_needed()
   r=p.locator('#bx-stage').bounding_box()
   def point(a,b):return r['x']+r['width']*(.5+a/36),r['y']+r['height']*(.5-b/30)
   p.mouse.move(*point(x,y));p.mouse.down();p.mouse.move(*point(tx,ty),steps=4);p.mouse.up()
   p.locator('#bx-pin').press('Enter');p.click('#bx-run')
   assert expected in p.inner_text('#bx-result'),p.inner_text('#bx-result')
   for w in [320,390,768,1024,1280,390]:
    p.set_viewport_size({'width':w,'height':844})
    assert p.evaluate('document.documentElement.scrollWidth')==w
  p.click('#sw-tab')
  assert p.is_visible('#sw-run')
  assert not errors,errors
  print('bench passed',fallback)
  p.close()
