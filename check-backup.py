"""Transfer real JSON downloads between isolated Chromium storage contexts."""
import json, os, sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=['--no-sandbox', '--disable-gpu'])
    errors = []

    def device():
        p = browser.new_page(service_workers='block', reduced_motion='reduce')
        p.on('pageerror', lambda e: errors.append(e))
        p.goto(sys.argv[1], timeout=90000)
        return p

    def export(p):
        with p.expect_download() as download:
            p.click('#export')
        return download.value.path().read_bytes()

    def experiment(p, tab):
        p.click('#sw-' + tab)
        p.locator('#bx-pin').press('Enter')
        p.click('#bx-run')
        p.click('#notebook')

    def raw(p):
        return p.evaluate('localStorage.getItem(BenchLog.KEY)')

    broken = device()
    broken.evaluate("localStorage.setItem(BenchLog.KEY,'{')")
    broken.reload()
    assert '自動保存を停止' in broken.inner_text('#bench-warning')
    broken.click('#notebook')
    empty = export(broken)
    assert not {'bench', 'benchAdded'}.intersection(json.loads(empty))
    broken.click('#home')
    experiment(broken, 'weather')
    patch = export(broken)
    assert 'bench' not in json.loads(patch)
    new_rows = json.loads(patch)['benchAdded']['records']
    assert len(new_rows) == 1 and new_rows[0]['experimentId'] == 'condensation'
    assert raw(broken) == '{'

    healthy = device()
    experiment(healthy, 'chemistry')
    original = json.loads(raw(healthy))['records']
    assert len(original) == 1 and original[0]['experimentId'] == 'circuit'
    prompts = []

    def confirm(dialog):
        prompts.append(dialog.message)
        dialog.accept()

    healthy.on('dialog', confirm)

    def restore(content, message):
        previous = len(prompts)
        healthy.set_input_files('#file', {'name':'journal.json', 'mimeType':'application/json', 'buffer':content})
        healthy.wait_for_function("document.getElementById('toast').textContent.includes('復元しました')")
        assert len(prompts) == previous + 1 and message in prompts[-1]
        healthy.reload()
        healthy.click('#notebook')

    restore(empty, '実験台の記録はそのまま')
    assert json.loads(raw(healthy))['records'] == original
    for _ in range(2):
        restore(patch, '重複を除いて追加')
        assert json.loads(raw(healthy))['records'] == original + new_rows
        assert healthy.locator('#bench-notes article').count() == 2
    full = export(healthy)
    assert json.loads(full)['bench']['records'] == original + new_rows
    assert 'benchAdded' not in json.loads(full)
    broken.set_input_files('#file', {'name':'full.json', 'mimeType':'application/json', 'buffer':full})
    broken.wait_for_function("document.getElementById('toast').textContent.includes('復元できません')")
    assert raw(broken) == '{'
    assert not errors, errors
    print('PASS unreadable source, empty export, additive restore twice, preserved local and damaged records')
    browser.close()
