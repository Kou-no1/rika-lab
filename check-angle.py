import os, sys, math
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e:errors.append(e))
 p.goto(sys.argv[1])
 p.set_default_timeout(24000)
 def click(id):p.locator('#sw-'+id).click()
 click('angle')
 assert p.is_visible('#sw-model')
 assert '60°' in p.inner_text('#sw-size1')
 click('zoom')
 p.screenshot(path='/tmp/zoom.png')
 r=p.locator('#sw-model').bounding_box()
 unit=max(90/r['width'],60/r['height'])
 def point(a):
  t=math.radians(a)
  return (r['x']+r['width']/2+40*math.sin(t)/unit,r['y']+r['height']/2+(40*math.cos(t)-22)/unit)
 p.mouse.move(*point(60));p.mouse.down();p.mouse.move(*point(30),steps=6);p.mouse.up()
 assert '30°' in p.inner_text('#sw-size1'),p.inner_text('#sw-size1')
 if not p.is_disabled('#sw-pin'):p.locator('#sw-pin').press('Enter')
 click('run')
 assert p.is_disabled('#sw-angle')
 p.wait_for_selector('#sw-math')
 assert not p.is_visible('#sw-result')
 assert p.inner_text('#sw-total0')=='12.7'
 p.fill('#sw-answer0','１．２７')
 p.fill('#sw-answer1','12')
 click('check')
 assert not p.is_visible('#sw-result')
 p.fill('#sw-answer1','1.29')
 click('check')
 assert p.is_visible('#sw-result'),(p.inner_text('#sw-math'),p.inner_text('#sw-status'),errors)
 assert p.inner_text('#sw-sec0')=='1.27秒'
 assert p.inner_text('#sw-sec1')=='1.29秒'
 click('mode')
 assert not p.is_visible('#sw-model')
 assert p.is_visible('#sw-arm1')
 click('mode')
 click('side');click('high');click('front')
 click('angle')
 p.set_viewport_size({'width':1280,'height':830})
 p.evaluate('scrollTo(0,0)')
 p.wait_for_timeout(500)
 p.screenshot(path='/tmp/angle.png')
 assert not errors,errors
 print('3D OK')
