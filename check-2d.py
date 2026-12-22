"""Check the rendered SVG, including when an active WebGL context is lost."""
import os
import sys

from playwright.sync_api import sync_playwright


def inspect_svg(page, prefix):
    return page.locator(f'#{prefix}-flat').evaluate("""svg => {
        const {width, height} = svg.getBoundingClientRect();
        return {display: getComputedStyle(svg).display, width, height,
                hidden: svg.hasAttribute('hidden'), shapes: svg.childElementCount};
    }""")


failures = []
with sync_playwright() as pw:
    for mode in ('no-webgl2', 'context-lost'):
        args = ['--no-sandbox', '--enable-unsafe-swiftshader']
        if mode == 'no-webgl2':
            args.append('--disable-webgl2')
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=args)
        page = browser.new_page(viewport={'width': 390, 'height': 844},
                                service_workers='block', reduced_motion='reduce')
        page.on('pageerror', lambda error: failures.append(str(error)))
        page.goto(sys.argv[1], timeout=90000)
        if mode == 'no-webgl2':
            assert page.evaluate("document.createElement('canvas').getContext('webgl2') === null")
        for tab, prefix in [('lever', 'lv'), ('spring', 'sp')]:
            page.click(f'#sw-{tab}')
            kind = page.locator(f'#{prefix}-kind')
            if mode == 'context-lost':
                assert kind.inner_text() == '3D'
                canvas = page.locator(f'#{prefix}-canvas')
                assert canvas.is_visible() and not page.locator(f'#{prefix}-flat').is_visible()
                canvas.evaluate("""canvas => {
                    canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext();
                }""")
                page.wait_for_function("id => document.getElementById(id).textContent === '2D'",
                                       arg=f'{prefix}-kind')
            assert kind.inner_text() == '2D'
            svg = inspect_svg(page, prefix)
            print(mode, tab, svg, flush=True)
            if (svg['hidden'] or svg['display'] == 'none' or svg['width'] <= 0
                    or svg['height'] <= 0 or not svg['shapes']):
                failures.append((mode, tab, svg))
        browser.close()

assert not failures, failures
print('PASS 2D lever and spring visible without WebGL2 and after context loss')
