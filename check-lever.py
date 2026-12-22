import os,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 for fallback in [False,True]:
  p=b.new_page(viewport={'width':1280,'height':820})
  errors=[]
  p.on('pageerror',lambda e:errors.append(e))
  if fallback:p.add_init_script("const orig=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(name,...args){return name==='webgl2'?null:orig.call(this,name,...args)}")
  p.goto(sys.argv[1])
  p.set_default_timeout(6000)
  p.click('#sw-mass')
  sizes=set();colors=set()
  for m in [50,100,150,200]:
   p.click('[data-grams="%s"]'%m)
   sizes.add(p.get_attribute('#sw-ball1','r'))
   colors.add(p.get_attribute('#ball1 stop:nth-child(2)','stop-color'))
  assert len(sizes)==len(colors)==4
  p.click('#sw-lever')
  assert p.inner_text('#lv-kind')==('2D' if fallback else '3D')
  def drag(x,y,dest):
   r=p.locator('#lv-stage').bounding_box()
   def point(x,y):return r['x']+r['width']*(.5+x/50),r['y']+r['height']*(.5-y/28)
   p.mouse.move(*point(x,y));p.mouse.down()
   p.mouse.move(*point(dest,0),steps=6);p.mouse.up()
   p.wait_for_timeout(550)
  assert p.is_hidden('#lv-why') and p.is_disabled('#lv-run')
  p.click('#lv-free')
  assert p.inner_text('#lv-state')=='右が下がる'
  p.click('#lv-remove');p.click('[data-hole="6"]');p.click('[data-mass="10"]')
  p.wait_for_timeout(550)
  assert p.inner_text('#lv-state')=='つり合った！'
  p.click('#lv-why summary')
  assert p.inner_text('#lv-products').count('900')==2
  drag(-7,-1,-17.5)
  assert p.inner_text('#lv-state')=='左が下がる'
  assert '1200' in p.inner_text('#lv-products')
  p.click('#lv-undo');p.wait_for_timeout(550)
  drag(-7,-1,7)
  assert p.inner_text('#lv-state')=='右が下がる'
  p.click('#lv-clear')
  p.click('[data-mass="200"]')
  for i in range(1,7):
   for s in [-1,1]:p.click('[data-hole="%s"]'%(i*s))
  assert p.inner_text('#lv-products').count('4200')==2
  p.click('#lv-remove');p.click('[data-hole="6"]')
  assert p.inner_text('#lv-state')=='左が下がる'
  p.click('#lv-reset')
  for w in [320,390,768,1024,1280]:
   p.set_viewport_size({'width':w,'height':820})
   assert p.evaluate('document.documentElement.scrollWidth')==w
  p.click('#lv-new')
  p.click('#sw-tab')
  p.click('#sw-lever')
  p.click('#lv-formal')
  assert not p.locator('#swing').count()
  assert not errors,errors
  print('lever passed',fallback)
  p.close()
