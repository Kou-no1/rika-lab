"""小さい画面で「確かめる」の後に装置が見えるかを調べる。python check-small.py http://127.0.0.1:8344/"""
import os, sys
from playwright.sync_api import sync_playwright

URL = sys.argv[1]
SEEN = """() => { const r = document.querySelector('#bx-stage').getBoundingClientRect();
  return (Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / r.height }"""
TABS = ['labs', 'morelab', 'matter', 'forces', 'weather', 'thermal', 'chemistry']

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox', '--enable-unsafe-swiftshader'])
    for width, height in [(390, 844), (320, 640)]:
        p = b.new_page(viewport={'width': width, 'height': height}, reduced_motion='reduce')
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto(URL)
        count, low = 0, []
        for tab in TABS:
            p.click('#sw-' + tab)
            for lab in p.eval_on_selector_all('[data-lab3]:not([hidden])', 'els => els.map(e => e.dataset.lab3)'):
                p.click(f'[data-lab3={lab}]')
                if p.is_visible('#bx-colors'):
                    p.locator('#bx-colors button').first.click()
                else:
                    p.locator('#bx-pin').press('Enter')
                p.locator('#bx-run').scroll_into_view_if_needed()
                p.click('#bx-run')
                seen = p.evaluate(SEEN)
                if seen < 0.6:
                    low.append((lab, round(seen, 2)))
                assert p.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth'), lab
                count += 1
        assert count == 26 and not low and not errors, (width, count, low, errors)
        print('PASS', width, height, count, 'labs')
        p.close()

    # 授業で結果をかくすとき：押した直後は「結果を見る」が画面内にあり、開示後に装置が見える。
    for lab in ['circuit', 'dissolution', 'heatmix']:
        p = b.new_page(viewport={'width': 320, 'height': 640}, reduced_motion='reduce')
        p.goto(URL + f'#class={lab}&hide=1')
        if p.is_visible('#bx-colors'):
            p.locator('#bx-colors button').first.click()
        else:
            p.locator('#bx-pin').press('Enter')
        p.click('#bx-run')
        box = p.locator('#class-show').bounding_box()
        assert box and 0 <= box['y'] <= 640, (lab, 'show button', box)
        p.click('#class-show')
        assert p.evaluate(SEEN) >= 0.6, (lab, p.evaluate(SEEN))
        print('PASS class', lab)
        p.close()
    b.close()

# 学年ページ：小4の単元に「金属の温まり方」があり、そこから画面へ行ける。
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox', '--enable-unsafe-swiftshader'])
    p = b.new_page(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto(URL)
    p.locator('.ux-purpose-card', has_text='学年').first.click()
    p.locator('[data-grade="g4"]').click()
    p.click('[data-portal-heat]')
    p.locator('.ht-stage').first.wait_for()
    assert p.get_attribute('#sw-heat', 'aria-pressed') == 'true' and p.is_visible('.ht-stage') and not errors, errors
    print('PASS grade page entry')
    b.close()
