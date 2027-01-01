import os,sys
from playwright.sync_api import sync_playwright
from PIL import Image
from io import BytesIO
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 for fallback in [False,True]:
  p=b.new_page(reduced_motion='reduce',viewport={'width':390,'height':844})
  errors=[]
  p.on('pageerror',lambda e:errors.append(e))
  if fallback:p.add_init_script("const orig=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(name,...args){return name==='webgl2'?null:orig.call(this,name,...args)}")
  p.goto(sys.argv[1])
  p.set_default_timeout(6000)
  p.click('#sw-forces')
  assert p.inner_text('#bx-kind')==('2D' if fallback else '3D')
  def drag(x,y,tx,ty):
   p.locator('#bx-stage').scroll_into_view_if_needed()
   r=p.locator('#bx-stage').bounding_box()
   def point(x,y):return (r['x']+r['width']*(.5+x/36),r['y']+r['height']*(.5-y/30))
   p.mouse.move(*point(x,y));p.mouse.down();p.mouse.move(*point(tx,ty),steps=5);p.mouse.up()
  cases={
   'forces':[
    ('friction',(-10,-2,6,-2),'0.588 N'),
    ('echo',(-5,0,13.6,0),'160 m'),
    ('compression',(1,0,-6.5,0),'202.65 kPa'),
    ('gasexpand',(14,-2.5,14,7.5),'106.822')],
   'weather':[
    ('condensation',(12,5,12,-8),'結露の条件'),
    ('cloud',(0,-9,0,10),'でき始める'),
    ('convection',(-3.33,-4.5,10,-4.5),'起きやすい')],
   'thermal':[
    ('heatmix',(-9,2,-9,6),'300 g'),
    ('melting',(-7,-8,12,-8),'40 g'),
    ('reactionheat',(8,0,3,0),'17.61')],
   'chemistry':[
    ('circuit',(3,6,1,10),'0 A'),
    ('chemicalcell',(1,10,3,6),'亜鉛から銅'),
    ('ph',(-6,8,0,8),'アルカリ性'),
    ('masschange',(1,0,14,0),'範囲内の質量 100 g')]}
  for tab,rows in cases.items():
   p.click('#sw-'+tab)
   for lab,coords,expected in rows:
    p.click('[data-lab3='+lab+']')
    if lab in ('compression','melting') and p.locator('[data-mode=detail]').count(): p.click('[data-mode=detail]')
    drag(*coords)
    p.locator('#bx-pin').press('Enter');p.click('#bx-run')
    out=p.inner_text('#bx-result')
    assert expected in out and 'undefined' not in out and 'NaN' not in out,(lab,out,errors)
    assert '予想' in p.locator('#bx-log').text_content()
    if lab=='circuit':
     p.click('[data-val=true]')
     p.click('[data-val=parallel]')
     p.locator('#bx-pin').press('Enter');p.click('#bx-run')
     assert '0.3 A' in p.inner_text('#bx-result')
    if not fallback:p.locator('#bx-stage').screenshot(path='/tmp/scene39-'+lab+'.png')
    print(lab,out,flush=True)
  for w in [320,480,768,1024,1366]:
   p.set_viewport_size({'width':w,'height':810})
   for tab in cases:
    p.locator('#sw-'+tab).evaluate('b=>b.click()')
    assert p.evaluate("""()=>[...document.querySelectorAll('[data-lab3]:not([hidden])')].every(b=>{
     b.click();document.querySelector('[data-mode=detail]')?.click();document.getElementById('bx-pin').dispatchEvent(new Event('input'));document.getElementById('bx-run').click();
     return document.documentElement.scrollWidth<=innerWidth && document.querySelector('#bx-result').textContent.length>0})"""),(w,tab)
  assert not errors,errors
  p.close()
 b.close()
