"""Force the first frame to predate the measurement origin."""
import os, sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=['--disable-gpu'])
    page = browser.new_page(service_workers='block', reduced_motion='reduce')
    page.goto(sys.argv[1])
    counts = page.evaluate("""()=>{
        const get = key => document.getElementById('sw-'+key);
        let frame;
        window.requestAnimationFrame = fn => { frame = fn; return 1 };
        get('pin').dispatchEvent(new Event('input'));
        const early = performance.now()-1;
        get('run').click();
        frame(early);
        return [get('count0').textContent,get('count1').textContent];
    }""")
    print(counts)
    assert counts == ['0 / 10往復']*2
    browser.close()
