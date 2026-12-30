"""python check-grade4.py URL [screenshot directory]"""
import os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

url = sys.argv[1]
sizes = [(320,568),(390,844),(768,1024),(1024,768),(1366,768),(1440,900)]
def shot(name):
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), name
    if len(sys.argv)>2:
        page.screenshot(path=Path(sys.argv[2])/(name+'.png'))

def predict(air):
    for i in range(3 if air else 2):
        page.locator(f'[data-choice=guess{i}]').nth(0 if air else 1).click()

with sync_playwright() as pw:
    for gl in [False,True]:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox','--enable-unsafe-swiftshader' if gl else '--disable-webgl'])
        page=browser.new_page(service_workers='block',reduced_motion='reduce')
        cdp=page.context.new_cdp_session(page)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.set_default_timeout(25000)
        for width,height in sizes:
            page.set_viewport_size(dict(width=width,height=height))
            for lab,params in [('compression','medium=air&force=3&lock=medium,force'),('melting','ice=200&fire=low&lock=ice,fire')]:
                air=lab=='compression'
                name=f"{lab}-{width}x{height}-{'3D' if gl else '2D'}"
                print(name,flush=True)
                page.goto(url+'?'+name+'#class='+lab+'&'+params+'&hide=1')
                page.wait_for_selector('#jr-run')
                assert page.inner_text('#jr-kind')==('3D' if gl else '2D')
                assert page.locator('button[data-choice]:disabled').count()==(5 if air else 4)
                assert page.is_disabled('#jr-run')
                predict(air)
                page.click('#jr-run')
                page.wait_for_timeout(200)
                assert page.is_visible('#class-show')
                assert page.evaluate("""()=>{const b=document.querySelector('#class-show'),r=b.getBoundingClientRect();return r.top>=0 && r.bottom<=innerHeight && document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===b}""")
                assert not page.is_visible('#jr-reflect')
                nodes=cdp.send('Accessibility.getFullAXTree')['nodes']
                labels=' '.join(n.get('name',{}).get('value','') for n in nodes if not n.get('ignored'))
                assert '結果を見る' in labels
                for word in ['kPa','kJ','10 mL','押したとき','100℃','氷と水','湯気']:
                    assert word not in page.inner_text('body') and word not in labels,word
                shot(name+'-hidden')
                page.click('#class-show')
                if air:
                    page.wait_for_function("document.querySelector('#jr-reading').textContent.includes('放した後')")
                else:
                    page.click('#jr-next')
                    assert page.is_visible('#jr-graph')
                page.locator('.jr-stage').evaluate("el=>el.scrollIntoView({block:'start'})")
                shot(name+'-result')
                page.locator('[data-choice=rule]').first.click()
                page.fill('#jr-reflect textarea','観察 <メモ>')
                page.click('#jr-save')
                assert '記録しました' in page.inner_text('#jr-saved'),page.inner_text('#jr-saved')
                if gl and width==390:
                    page.evaluate("document.querySelector('#jr-canvas').dispatchEvent(new Event('webglcontextlost',{cancelable:true}))")
                    page.wait_for_function("document.querySelector('#jr-kind').textContent==='2D'")
                    assert page.locator('.jr-flat').first.is_visible()
                page.locator('[data-choice=guess0]').last.click()
                assert not page.is_visible('#jr-reflect') and not page.is_visible('#jr-graph')
        assert not errors,errors
        browser.close()
