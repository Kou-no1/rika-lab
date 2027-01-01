"""小さい画面で「確かめる」の後に装置が見えるかを調べる。python check-small.py http://127.0.0.1:8344/"""
import json, os, subprocess, sys
from playwright.sync_api import sync_playwright

URL = sys.argv[1]
SEEN = """() => { const r = document.querySelector('#bx-stage').getBoundingClientRect();
  return (Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / r.height }"""
# 見えている装置の割合。下に固定したボタンに隠れた分は数えない。
APPARATUS = """() => { const s = ['#bx-stage', '.ht-stage', '.lv-scene canvas', '.lv-scene svg', '.sw-scene canvas', '.sw-scene', '.lv-scene']
    .flatMap(q => [...document.querySelectorAll('#swing ' + q)]).find(e => e.getBoundingClientRect().height > 0);
  const bar = document.querySelector('.class-actions.waiting'), r = s.getBoundingClientRect();
  const bottom = bar && getComputedStyle(bar).position === 'fixed' ? bar.getBoundingClientRect().top : innerHeight;
  return Math.max(0, Math.min(r.bottom, bottom) - Math.max(r.top, 0)) / r.height }"""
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
                if lab in ('compression','melting') and p.locator('[data-mode=detail]').count(): p.click('[data-mode=detail]')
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

    # 授業で結果をかくすとき（全30実験）：「結果を見る」と装置が同時に見え、開示後も装置が見える。
    ids = json.loads(subprocess.run(['node', '-e',
        "console.log(JSON.stringify(require('./heat-model.js').extend(require('./core.js')).ids))"],
        capture_output=True, text=True, check=True).stdout)
    for width, height in [(390, 844), (320, 640), (1366, 768)]:
        low = []
        for lab in ids:
            p = b.new_page(viewport={'width': width, 'height': height}, reduced_motion='reduce')
            p.goto(URL + f'#class={lab}&hide=1' + ('&mode=detail' if lab in ('compression','melting') else ''))
            p.locator('#class-show').wait_for(state='attached')
            if lab == 'heatrod':
                p.click('[data-ht-guess="0"]')
                p.click('#ht-run')
            elif lab == 'pendulum':
                p.locator('#sw-pin').press('ArrowRight')
                p.click('#sw-run')
            elif lab == 'spring':
                p.locator('#sp-pin').press('ArrowRight')
                p.click('#sp-run')
            elif lab == 'lever':
                p.locator('#lv-choices button').first.click()
                p.click('#lv-run')
            else:
                if p.is_visible('#bx-colors'):
                    p.locator('#bx-colors button').first.click()
                else:
                    p.locator('#bx-pin').press('Enter')
                p.click('#bx-run')
            p.locator('#class-show').wait_for(state='visible', timeout=40000)
            p.wait_for_timeout(300)
            before = p.evaluate(APPARATUS)
            box = p.locator('#class-show').bounding_box()
            p.click('#class-show')
            p.wait_for_timeout(900)
            after = p.evaluate(APPARATUS)
            if before < 0.6 or after < 0.6 or not (box['y'] >= 0 and box['y'] + box['height'] <= height + 1):
                low.append((lab, round(before, 2), round(after, 2), box['y']))
            p.close()
        assert not low, (width, low)
        print('PASS class', width, height, len(ids), 'labs')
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
