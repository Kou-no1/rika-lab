"""授業モードのふりこで、開示の前後も装置が見えるかを調べる。python check-pendulum-view.py http://127.0.0.1:8344/
2DはAとBの図のそれぞれ、3Dはキャンバスの可視率が60%以上。WebGL2が途中で失われた場合も調べる。"""
import os, sys
from playwright.sync_api import sync_playwright

URL = sys.argv[1] + '#class=pendulum&hide=1'
SIZES = [(320, 640), (390, 844), (844, 390), (1366, 768)]
# 下に固定した「結果を見る」の帯に隠れた分は数えない。
SEEN = """() => { const bar = document.querySelector('.class-actions.waiting');
  const bottom = bar && getComputedStyle(bar).position === 'fixed' ? bar.getBoundingClientRect().top : innerHeight;
  return [...document.querySelectorAll('.sw-rig svg, .sw-scene canvas')].map(e => e.getBoundingClientRect())
    .filter(r => r.height > 0).map(r => Math.max(0, Math.min(r.bottom, bottom) - Math.max(r.top, 0)) / r.height) }"""
LOSE = """() => { const c = document.querySelector('.sw-scene canvas');
  (c.getContext('webgl2') || c.getContext('webgl')).getExtension('WEBGL_lose_context').loseContext(); }"""

def seen(p, count, where):
    values = p.evaluate(SEEN)
    assert len(values) == count and min(values) >= 0.6, (where, values)

with sync_playwright() as pw:
    for mode, args, lose in [('2D', ['--disable-webgl'], None), ('3D', ['--enable-unsafe-swiftshader'], None),
                             ('lost while hidden', ['--enable-unsafe-swiftshader'], 'hidden'),
                             ('lost after shown', ['--enable-unsafe-swiftshader'], 'shown')]:
        b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox'] + args)
        for width, height in SIZES:
            where = (mode, width, height)
            p = b.new_page(viewport={'width': width, 'height': height}, reduced_motion='reduce')
            errors = []
            p.on('pageerror', lambda e: errors.append(str(e)))
            p.goto(URL)
            p.locator('#sw-pin').press('ArrowRight')
            p.click('#sw-run')
            p.locator('#class-show').wait_for(state='visible', timeout=40000)
            p.wait_for_timeout(500)
            count = 2 if mode == '2D' else 1
            if lose == 'hidden':
                p.evaluate(LOSE)
                p.wait_for_function("document.querySelector('.sw-rig svg').getBoundingClientRect().height > 0")
                p.wait_for_timeout(400)
                count = 2
            seen(p, count, where + ('hidden',))
            p.click('#class-show')
            p.wait_for_timeout(900)
            seen(p, count, where + ('shown',))
            if lose == 'shown':
                p.evaluate(LOSE)
                p.wait_for_function("document.querySelector('.sw-rig svg').getBoundingClientRect().height > 0")
                p.wait_for_timeout(600)
                seen(p, 2, where + ('lost',))
            assert not errors, (where, errors)
            p.close()
        b.close()
        print('PASS', mode)
