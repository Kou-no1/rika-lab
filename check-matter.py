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
  p.click('#sw-matter')
  assert p.inner_text('#bx-kind')==('2D' if fallback else '3D')
  def drag(x,y,tx,ty):
   p.locator('#bx-stage').scroll_into_view_if_needed()
   r=p.locator('#bx-stage').bounding_box()
   def point(x,y):return (r['x']+r['width']*(.5+x/36),r['y']+r['height']*(.5-y/30))
   p.mouse.move(*point(x,y));p.mouse.down();p.mouse.move(*point(tx,ty),steps=5);p.mouse.up()
  def result(expected):
   actual=p.inner_text('#bx-result')
   assert expected in actual,(actual,expected)
  p.locator("#bx-pin").press("Enter")
  drag(-11,7,3,6)
  result('通った砂 10 g')
  p.click('[data-val="0.02"]')
  p.locator('#bx-pin').press('Enter');p.click('#bx-run')
  result('残った砂 10 g')
  p.click('[data-lab3=recrystal]')
  drag(10,7,10,-7)
  p.locator('#bx-pin').press('Enter');p.click('#bx-run')
  result('46 g')
  p.click('[data-val=salt]')
  p.locator('#bx-pin').press('Enter');p.click('#bx-run')
  result('1.3 g')
  p.click('[data-lab3=density]')
  for grams,msg in [(25,'小さい'),(100,'ほぼ同じ'),(400,'大きい')]:
   p.click('[data-bx=mass][data-val="'+str(grams)+'"]')
   p.locator("#bx-pin").press("Enter")
   drag(-10,5,5,1)
   result(msg)
  for width in [320,390,768,1024,1366]:
   p.set_viewport_size({'width':width,'height':820})
   for lab in ['filtration','recrystal','density']:
    p.click('[data-lab3='+lab+']')
    if lab=='filtration':p.click('[data-val="0.02"]')
    if lab=='recrystal':p.click('[data-val="20"]')
    if lab=='density':p.click('[data-bx=mass][data-val="25"]')
    p.locator('#bx-pin').press('Enter');p.click('#bx-run')
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(lab,width)
    if width==390 and not fallback:
     p.wait_for_timeout(850)
     p.locator('#bx-stage').screenshot(path='/tmp/'+lab+'.png')
  p.click('#sw-morelab')
  assert p.is_visible('[data-lab3=sound]') and not p.is_visible('[data-lab3=density]')
  assert not errors,errors
  print('PASS',fallback)
  p.close()
 b.close()
