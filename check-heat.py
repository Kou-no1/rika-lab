"""金属の温まり方を実際の操作で調べる。python check-heat.py http://127.0.0.1:8344/ [画像の保存先]"""
import json
import os, sys, json
from playwright.sync_api import sync_playwright

URL = sys.argv[1]
SHOTS = sys.argv[2] if len(sys.argv) > 2 else None
HEAT = 'manabitane.s04.heatrod.v1'


def overflow(p):
    return p.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')


def stored(p, key):
    return p.evaluate('k => JSON.parse(localStorage.getItem(k) || "null")', key)


NO_WEBGL = "const orig=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(n,...a){return n==='webgl2'?null:orig.call(this,n,...a)}"
# 3Dへ渡した最後の状態を控える（画面の色と液の高さはこの値だけで決まる）。
SPY = """let make;Object.defineProperty(window,'createHeat3D',{configurable:true,set(f){make=f},get(){return make&&((c,l)=>{
  const m=make(c,l);if(!m)return m;const draw=m.draw;m.draw=s=>{if(s)window.__heat=s;draw(s)};return m})}})"""


def open_heat(p):
    p.click('#sw-heat')
    p.locator('.ht-stage').first.wait_for()


with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox', '--enable-unsafe-swiftshader'])

    # 1. 画面の幅（3Dと2D）
    for width, height, flat in [(w, h, f) for w, h in [(320, 640), (390, 844), (768, 1024), (1366, 768)] for f in (False, True)]:
        ctx = b.new_context(viewport={'width': width, 'height': height}, has_touch=width < 800)
        p = ctx.new_page()
        if flat:
            p.add_init_script(NO_WEBGL)
        kind = '2D' if flat else '3D'
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        p.goto(URL)
        assert '/ 78' in p.inner_text('#bench-stats')
        p.click('#sw-heat')
        p.locator('.ht-stage').first.wait_for()
        assert p.text_content('#ht-kind') == kind, p.text_content('#ht-kind')
        assert overflow(p) <= 0, (width, 'overflow', overflow(p))
        if SHOTS:
            p.locator('#sw-heat-pane > section').screenshot(path=f'{SHOTS}/heat-{width}-{kind}-idle.png')
        p.click('[data-ht-guess="0"]')
        p.click('#ht-run')
        p.click('#ht-fast')
        p.wait_for_function("document.querySelector('#ht-result').textContent.includes('40℃に なったのは')", timeout=30000)
        assert overflow(p) <= 0, (width, 'overflow after')
        p.click('#ht-again')
        p.click('[data-ht-guess="0"]')
        p.locator('#ht-run').scroll_into_view_if_needed()
        p.click('#ht-run')
        p.wait_for_timeout(900)
        seen = p.evaluate("""() => { const r = document.querySelector('.ht-stage').getBoundingClientRect();
            return (Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / r.height }""")
        assert seen >= 0.6, (width, 'rod visible after run', seen)
        p.click('#ht-fast') if p.get_attribute('#ht-fast', 'aria-pressed') == 'false' else None
        p.wait_for_function("document.querySelector('#ht-result').textContent.includes('40℃に なったのは')", timeout=30000)
        if SHOTS:
            p.locator('#sw-heat-pane > section').screenshot(path=f'{SHOTS}/heat-{width}-{kind}-done.png')
        assert not errors, errors
        print('PASS width', width, kind)
        ctx.close()

    # 2. 記録・ミッション・キーボード・ドラッグ・保存の分離（動きを減らす設定）
    ctx = b.new_context(viewport={'width': 1024, 'height': 768}, reduced_motion='reduce')
    p = ctx.new_page()
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('dialog', lambda d: d.accept())
    p.goto(URL)
    open_heat(p)
    assert p.is_disabled('#ht-run')
    # キーボード
    grip = p.locator('[data-ht-grip="2"]')
    grip.focus()
    for _ in range(8):
        p.keyboard.press('ArrowRight')
    assert p.text_content('#ht-pos2') == '16cm', p.text_content('#ht-pos2')
    # ドラッグ
    box = p.locator('[data-ht-grip="1"]').bounding_box()
    p.mouse.move(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
    p.mouse.down()
    p.mouse.move(box['x'] + 120, box['y'] + box['height'] / 2, steps=8)
    p.mouse.up()
    moved = int(p.text_content('#ht-pos1')[:-2])
    assert moved > 6, moved
    p.click('[data-ht-guess="0"]')
    p.click('#ht-run')
    assert p.text_content('#ht-clock') == 'じかん 0びょう'
    p.click('[data-ht-step="10"]')
    assert stored(p, HEAT) is None
    p.click('[data-ht-step="180"]')
    assert '✓ 温まる順番' in p.text_content('#ht-missions')
    saved = stored(p, HEAT)
    assert len(saved['records']) == 1 and saved['completed'] == ['heatrod-order'], saved
    assert stored(p, 'manabitane.s04.bench.v1') is None
    assert 'heatrod' not in json.dumps(stored(p, 'manabitane.s04.v3'))
    p.click('#ht-again')
    assert p.is_hidden('#ht-data') and p.is_disabled('#ht-run')
    # ななめ＋まん中
    p.click('[data-ht-tilt="tilted"]')
    p.click('[data-ht-heat="middle"]')
    for _ in range(2):
        p.click('[data-ht-move="1"][data-step="1"]')
    assert p.text_content('#ht-pos1') == '15cm'
    p.click('[data-ht-guess="0"]')
    p.click('#ht-run')
    p.click('[data-ht-step="180"]')
    assert 'ななめでも' in p.text_content('#ht-result')
    assert set(stored(p, HEAT)['completed']) == {'heatrod-order', 'heatrod-tilt'}, stored(p, HEAT)
    if SHOTS:
        p.locator('#sw-heat-pane > section').screenshot(path=f'{SHOTS}/heat-tilt-middle.png')
    # くらべる（銅とアルミ、同じ時間と目盛り）
    p.click('#ht-again')
    p.click('#ht-compare-box summary')
    p.click('[data-ht-compare="aluminum"]')
    assert p.locator('.ht-stage').count() == 2
    p.click('[data-ht-guess="1"]')
    p.click('#ht-run')
    p.click('[data-ht-step="60"]')
    assert p.locator('#ht-graphs figure').count() == 2
    if SHOTS:
        p.locator('#sw-heat-pane > section').screenshot(path=f'{SHOTS}/heat-compare.png')
    # 研究記録と再読込
    p.reload()
    assert '/ 78' in p.inner_text('#bench-stats')
    p.click('#notebook')
    assert p.locator('#heat-notes article').count() == 2
    p.locator('[data-delete-heat]').first.click()
    assert p.locator('#heat-notes article').count() == 1
    with p.expect_download() as dl:
        p.click('#export')
    backup = json.load(open(dl.value.path()))
    assert len(backup['heatrod']['records']) == 1 and 'heatrod' not in json.dumps(backup['bench'])
    p.evaluate('localStorage.clear()')
    p.reload()
    p.click('#notebook')
    p.set_input_files('input[type=file][accept*=json]', dl.value.path())
    p.wait_for_function("document.querySelectorAll('#heat-notes article').length === 1")
    assert not errors, errors
    print('PASS records, missions, keyboard, drag, backup')
    ctx.close()

    for flat in (False, True):
    # 3. 授業モード：開示前は温度に関するものを出さない。開示後は0秒から。
        ctx = b.new_context(viewport={'width': 1024, 'height': 768}, reduced_motion='reduce')
        p = ctx.new_page()
        p.add_init_script(NO_WEBGL if flat else SPY)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto(URL + '#class=heatrod&material=copper&heat=end&tilt=flat&lock=material,heat&hide=1')
        p.locator('.ht-stage').first.wait_for()

        def concealed():
            assert p.is_hidden('#ht-data') and p.locator('#ht-rows tr').count() == 0 and p.locator('#ht-graphs svg').count() == 0
            assert p.text_content('#ht-clock') == ''
            if flat:
                fills = p.eval_on_selector_all('.ht-art rect[y="110"]', 'els => [...new Set(els.map(e => e.getAttribute("fill")))]')
                assert fills == ['#b9c4ca'], fills
            else:
                assert p.evaluate('[__heat.cells, __heat.hot, __heat.levels]') == [None, None, None]
            assert '℃に' not in p.inner_text('#sw-heat-pane').replace('40℃に なるのは', '').replace('40℃に なった', '')

        concealed()
        assert p.is_disabled('[data-ht-material="wood"]') and p.is_disabled('[data-ht-heat="middle"]')
        p.click('[data-ht-guess="2"]')
        p.click('#ht-run')
        concealed()
        assert stored(p, HEAT) is None
        p.click('#class-show')
        assert p.text_content('#ht-clock') == 'じかん 0びょう'
        assert [c.split('℃')[0].split('\t')[-1] for c in p.locator('#ht-rows tr td:first-of-type').all_text_contents()] == ['20', '20', '20']
        if not flat:
            assert p.evaluate('__heat.levels') == [0, 0, 0]
        p.click('[data-ht-step="180"]')
        assert len(stored(p, HEAT)['records']) == 1
        if not flat:
            assert p.evaluate('Math.min(...__heat.levels)') > 0.5
        p.click('#ht-again')
        assert p.text_content('#ht-clock') == 'じかん 0びょう' and p.is_disabled('[data-ht-guess="0"]')
        p.click('[data-ht-step="180"]')
        assert len(stored(p, HEAT)['records']) == 1
        p.click('#class-retry')
        concealed()
        assert p.is_enabled('[data-ht-guess="0"]')
        assert not errors, errors
        print('PASS class mode conceal and replay', '2D' if flat else '3D')
        ctx.close()

    ctx = b.new_context(reduced_motion='reduce')
    p = ctx.new_page()
    p.goto(URL + '#class=heatrod&material=wood&heat=middle&tilt=tilted')
    p.locator('.ht-stage').first.wait_for()
    assert p.is_hidden('#ht-mission-box') and p.is_hidden('#ht-compare-box')
    p.click('[data-ht-guess="0"]')
    p.click('#ht-run')
    assert p.is_visible('#ht-data') and p.is_hidden('#class-show')
    p.click('[data-ht-step="10"]')
    p.click('[data-ht-step="60"]')
    assert p.text_content('#ht-clock') == 'じかん 60びょう' and p.is_hidden('[data-ht-step="10"]')
    print('PASS class mode without hide')
    ctx.close()

    # 2本をくらべると、両方の時間を画面・研究ノート・バックアップに残す。
    ctx = b.new_context(reduced_motion='reduce', viewport={'width': 320, 'height': 640})
    p = ctx.new_page()
    p.goto(URL)
    p.click('#sw-heat')
    p.click('[data-ht-material="wood"]')
    p.click('#ht-compare-box summary')
    p.click('[data-ht-compare="copper"]')
    p.click('[data-ht-guess="0"]')
    p.click('#ht-run')
    p.click('[data-ht-step="180"]')
    result, table = p.text_content('#ht-result'), p.text_content('#ht-rows')
    assert '木の ぼう（A とどかず' in result and '銅の ぼう（A ' in result and 'びょう' in result, result
    assert '木の ぼう' in table and '銅の ぼう' in table and 'とどかず' in table and 'びょう' in table, table
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
    record = stored(p, HEAT)['records'][0]
    assert record['times'] == [None, None, None] and record['compareTimes'][0] is not None, record
    p.locator('button', has_text='研究ノート').first.click()
    notes = p.text_content('#heat-notes')
    assert '（木）' in notes and '（銅）' in notes, notes
    with p.expect_download() as download:
        p.click('[data-action="export"]') if p.locator('[data-action="export"]').count() else p.locator('button', has_text='JSONバックアップ').click()
    saved = json.load(open(download.value.path()))
    assert saved['heatrod']['records'][0]['compareTimes'] == record['compareTimes']
    print('PASS comparison keeps both rods')
    ctx.close()

    # 2Dと3Dで同じ入力から同じ記録になる。
    results = []
    for flat in (False, True):
        ctx = b.new_context(reduced_motion='reduce')
        p = ctx.new_page()
        if flat:
            p.add_init_script(NO_WEBGL)
        p.goto(URL)
        open_heat(p)
        p.click('[data-ht-material="aluminum"]')
        p.click('[data-ht-guess="1"]')
        p.click('#ht-run')
        p.click('[data-ht-step="180"]')
        r = stored(p, HEAT)['records'][0]
        results.append([r['conditions'], r['sensors'], r['times']])
        ctx.close()
    assert results[0] == results[1], results
    print('PASS 3D and 2D give the same record', results[0][2])

    # 途中で3Dが使えなくなったら、2Dに切り替えて操作を続けられる。
    ctx = b.new_context(reduced_motion='reduce')
    p = ctx.new_page()
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto(URL)
    open_heat(p)
    p.evaluate("document.querySelector('.ht-art canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()")
    p.wait_for_function("document.querySelector('#ht-kind').textContent === '2D'")
    p.click('[data-ht-move="2"][data-step="1"]')
    assert p.text_content('#ht-pos2') == '9cm' and p.locator('.ht-art rect').count() > 80 and not errors, errors
    print('PASS context loss falls back to 2D')
    ctx.close()

    ctx = b.new_context(viewport={'width': 1024, 'height': 768}, reduced_motion='reduce')
    # 4. 授業用URLを作る側とQR
    p2 = ctx.new_page()
    p2.goto(URL)
    open_heat(p2)
    p2.click('.ht-adult summary')
    p2.click('.ht-adult .class-maker summary')
    url = p2.input_value('.ht-adult textarea')
    assert url.endswith('#class=heatrod&material=copper&heat=end&tilt=flat&hide=1'), url
    p2.click('.class-maker >> text=QRコードを表示')
    assert p2.locator('dialog.class-qr svg').count() == 1
    print('PASS teacher URL and QR')
    ctx.close()
    b.close()
