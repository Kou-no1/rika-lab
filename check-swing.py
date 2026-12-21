import os,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
 p=b.new_page()
 errors=[];p.on('pageerror',lambda e:errors.append(e))
 p.goto(sys.argv[1])
 p.set_default_timeout(2500)
 for w,h in [(320,640),(390,844),(768,1024),(1024,768),(1280,800)]:
  p.set_viewport_size(dict(width=w,height=h))
  assert p.evaluate('document.documentElement.scrollWidth') == w
 p.set_viewport_size(dict(width=390,height=844))
 p.set_default_timeout(24000)
 def click(key):p.locator('#sw-'+key).click()
 click('pause')
 click('run')
 assert p.locator('#sw-value').is_disabled()
 click('run')
 assert p.locator('#sw-value').is_enabled()
 p.locator('#sw-value').press('ArrowLeft')
 assert '60 cm' in p.inner_text('#sw-size1')
 p.locator('#sw-pin').press('ArrowRight')
 assert p.inner_text('#sw-guess')=='1.30秒'
 click('run')
 p.wait_for_selector('#sw-math')
 assert not p.is_visible('#sw-result')
 assert p.inner_text('#sw-total0')=='12.7'
 p.fill('#sw-answer0','１．２７')
 p.fill('#sw-answer1','12')
 click('check')
 assert not p.is_visible('#sw-result')
 p.fill('#sw-answer1','1.56')
 click('check')
 assert p.is_visible('#sw-result')
 p.screenshot(path='/tmp/math.png')
 assert p.inner_text('#sw-sec1')=='1.56秒'
 assert p.inner_text('#sw-sec0')=='1.27秒'
 assert p.inner_text('#sw-count1')=='10 / 10往復'
 click('mass')
 click('run')
 p.wait_for_selector('#sw-math')
 assert not p.is_visible('#sw-result')
 assert p.inner_text('#sw-total0')=='12.7'
 p.fill('#sw-answer0','１．２７')
 p.fill('#sw-answer1','12')
 click('check')
 assert not p.is_visible('#sw-result')
 p.fill('#sw-answer1','1.27')
 click('check')
 assert p.is_visible('#sw-result')
 assert p.inner_text('#sw-sec1')==p.inner_text('#sw-sec0')
 assert p.locator('#sw-log tbody tr').count()==2
 p.locator('#sw-log summary').click()
 click('formal')
 assert not p.locator('#swing').count()
 p.click('#home')
 click('more')
 assert p.locator('#first-experiment').is_visible()
 p.emulate_media(reduced_motion='reduce')
 p.reload()
 assert not p.locator('#sw-pause').is_visible()
 click('run')
 p.click('#notebook')
 assert not p.locator('#swing').count()
 p.click('#home')
 click('real')
 assert not p.locator('#swing').count()
 assert not errors, errors
 print('PASS')
