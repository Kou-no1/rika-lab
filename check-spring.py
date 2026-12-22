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
  p.click('#sw-spring')
  assert p.inner_text('#sp-kind')==('2D' if fallback else '3D')
  r=p.locator('#sp-stage').bounding_box()
  x=r['x']+r['width']/2
  p.mouse.move(x,r['y']+r['height']*15/26);p.mouse.down()
  p.mouse.move(x,r['y']+r['height']*18/26,steps=4);p.mouse.up()
  assert p.input_value('#sp-pin')=='6'
  for w in [320,390,768,1024,1280]:
   p.set_viewport_size({'width':w,'height':820})
   assert p.evaluate('document.documentElement.scrollWidth')==w
  for k in [20,40,80]:
   p.click('[data-sp-k="%d"]'%k)
   for m in [50,100,150,200]:
    p.click('[data-sp-m="%d"]'%m)
    p.locator('#sp-pin').press('Enter');p.click('#sp-run')
    s=p.inner_text('#sp-result').split()
    assert abs(float(s[1])-m*.98/k)<.00051,s
    assert abs(float(s[4])-10-m*.98/k)<.00051,s
  p.click('#sp-reset')
  assert not p.inner_text('#sp-result')
  p.click('#sw-tab')
  assert p.is_visible('#sw-run')
  assert not errors,errors
  print('spring passed',fallback)
  p.close()
