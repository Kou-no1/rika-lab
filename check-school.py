"""python check-school.py http://127.0.0.1:8080/"""
import json
import os
import sys
from playwright.sync_api import sync_playwright

# 条件と予想。比較には同じ場面の記録を使う。
cases = {
    'magnet': [({}, 0), ({'item': 1}, 0), ({'item': 2}, 1),
               ({'scene': 1, 'right': 1}, 1), ({'scene': 2, 'paper': 1}, 1), ({'scene': 3}, 0)],
    'windrubber': [({}, 0), ({'wind': 1}, 1), ({'scene': 1}, 0), ({'scene': 1, 'stretch': 2}, 2)],
    'weight': [({}, 1), ({'shape': 2}, 1), ({'scene': 1}, 2), ({'scene': 1, 'block': 2}, 2)],
    'combustion': [({'vent': 2}, 1), ({'scene': 1, 'gas': 1}, 1),
                   ({'scene': 1, 'gas': 2}, 2), ({'scene': 2}, 1)],
    'metalsolution': [({}, 0), ({'liquid': 1}, 1), ({'liquid': 1, 'metal': 1}, 0),
                      ({'scene': 1, 'test': 1}, 0)],
}
sizes = [(320,568),(390,844),(768,1024),(1024,768),(1366,768),(1440,900)]
url = sys.argv[1]
errors = []
# 進行を手動で制御。アプリのボタンと描画はそのまま通す。
clock = """()=>{
  const queue=new Map();let token=0
  window.requestAnimationFrame=cb=>{queue.set(++token,cb);return token}
  window.cancelAnimationFrame=id=>queue.delete(id)
  window.advance=(ms=2000)=>{
    const batch=[...queue.values()];queue.clear()
    for(const cb of batch)cb(performance.now()+ms)
  }
}"""
def click(selector):
    page.eval_on_selector(selector, "el=>{if(el.disabled)throw Error('disabled '+el.outerHTML);el.click()}")
def choice(key, value):
    click(f'[data-choice="{key}"][data-index="{value}"]')
def finish():
    page.evaluate('advance()')
    if not page.is_visible('#jr-reflect') and not page.is_visible('#class-show'):
        click('#jr-run')
        page.evaluate('advance()')
def fits():
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), (lab, page.viewport_size)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    page=browser.new_page(service_workers='block',reduced_motion='reduce')
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('dialog',lambda d:d.accept())
    page.add_init_script("""const original=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='webgl2'?null:original.call(this,k,...a)}""")
    page.goto(url)
    click('#portal-grade')
    for grade,number in [(3,3),(6,2)]:
        click(f'[data-grade="g{grade}"]')
        assert page.locator('[data-school]:not([data-info])').count()==number
    click('#home')
    page.evaluate(clock)
    count=0
    for lab, trials in cases.items():
        click('[data-room-filter=all]')
        click(f'[data-school="{lab}"]:not([data-info])')
        assert page.inner_text('#jr-kind')=='2D'
        click('.jr-adult summary')
        page.wait_for_selector('.class-maker summary')
        click('.class-maker summary')
        page.wait_for_selector('.class-maker textarea')
        click('.class-maker input[value=scene]')
        link = page.input_value('.class-maker textarea')
        assert '#class='+lab in link and 'lock=scene' in link and 'hide=1' in link
        click('.jr-adult summary')
        for params,guess in trials:
            for k,v in params.items():
                choice(k,v)
            choice('guess',guess)
            click('#jr-run')
            finish()
            assert 'よそうどおり' in page.inner_text('#jr-reading'), (lab,params)
            choice('rule',0)
            page.eval_on_selector('#jr-reflect textarea',"""el=>{el.value='自分のことば <メモ>';el.dispatchEvent(new Event('input'))}""")
            click('#jr-save')
            count+=1
            click('#jr-run')
            page.evaluate('advance(300)')
            click('#pause')
            click('#pause')
            finish()
            assert page.input_value('#jr-reflect textarea')=='自分のことば <メモ>'
            assert page.is_disabled('#jr-save')
            assert page.get_attribute('[data-choice=rule][data-index="0"]','aria-pressed')=='true'
        assert page.text_content('.jr-missions ol').count('✓')==3,(lab,page.text_content('.jr-missions ol'),errors)
        click('#home')
    assert '15 / 99' in page.inner_text('#bench-stats').replace('\n',' ')
    click('#notebook')
    assert page.locator('.jr-record').count()==count
    with page.expect_download() as d:
        click('#export')
    path=d.value.path()
    data=json.loads(path.read_bytes())
    for lab in cases:
        assert len(data[lab+'School']['records'])==len(cases[lab])
    click('[data-remove-jr]')
    assert page.locator('.jr-record').count()==count-1
    page.reload()
    for _ in range(2):
        click('#notebook')
        page.set_input_files('#file',path)
        page.wait_for_function("document.querySelector('#toast').textContent.includes('復元しました')")
        page.reload()
        click('#notebook')
        assert page.locator('.jr-record').count()==count
    print('PASS notebook, backup, restore twice, 15 missions',count)
    for lab in cases:
        link=page.evaluate("""id=>{
          const conditions=SchoolModel.defaults(id)
          return ClassMode.build(LabCore,{id,conditions,lock:Object.keys(conditions),hide:true})
        }""",lab)
        page.goto('about:blank')
        page.goto(url+link)
        page.wait_for_selector('#class-retry')
        page.evaluate(clock)
        assert page.locator('.fields button:enabled').count()==0
        for w,h in sizes:
            page.set_viewport_size({'width':w,'height':h})
            click('#class-retry')
            fits()
            before=page.inner_html('.jr-stage svg')
            choice('guess',0)
            click('#jr-run')
            finish()
            page.evaluate('advance()')
            fits()
            assert page.inner_html('.jr-stage svg')==before
            assert not page.is_visible('#jr-reflect')
            assert page.inner_text('#jr-reading')=='みんなでたしかめよう。'
            assert page.eval_on_selector('#class-show','b=>b.getBoundingClientRect().bottom<=innerHeight && b.getBoundingClientRect().top>=0')
            click('#class-show')
            assert page.is_visible('#jr-reflect')
            fits()
            choice('guess',1)
            assert not page.is_visible('#jr-reflect')
            assert page.inner_html('.jr-stage svg')==before
        print('PASS class',lab)
    for lab,scene in [('magnet',3),('combustion',2),('metalsolution',1)]:
        page.goto('about:blank')
        page.goto(url+f'#class={lab}&scene={scene}&hide=1')
        page.wait_for_selector('#class-retry')
        page.evaluate(clock)
        before=page.inner_html('.jr-stage svg')
        choice('guess',0)
        click('#jr-run')
        page.evaluate('advance()')
        assert not page.is_visible('#class-show') and not page.is_visible('#jr-reflect')
        assert page.inner_html('.jr-stage svg')==before
        click('#jr-run')
        page.evaluate('advance()')
        assert page.is_visible('#class-show') and page.inner_html('.jr-stage svg')==before
        click('#class-show')
        assert page.is_visible('#jr-reflect')
    page.close()
    page=browser.new_page(service_workers='block',viewport={'width':390,'height':844})
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url)
    for lab in cases:
        click('[data-room-filter=all]')
        click(f'[data-school="{lab}"]:not([data-info])')
        assert page.inner_text('#jr-kind')=='3D'
        choice('guess',0)
        handle=page.locator('.handle')
        handle.scroll_into_view_if_needed()
        r=handle.bounding_box()
        x,y=r['x']+r['width']/2,r['y']+r['height']/2
        page.mouse.move(x,y)
        page.mouse.down()
        page.mouse.move(x+50,y+50,steps=3)
        page.mouse.up()
        page.wait_for_selector('#jr-reflect')
        fits()
        if lab=='metalsolution':
            page.eval_on_selector('.jr-stage canvas',"""el=>el.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()""")
            page.wait_for_function("document.querySelector('#jr-kind').textContent==='2D'")
            assert page.is_visible('.jr-flat')
        click('#home')
    assert not errors,errors
    print('PASS 3D drag and context loss')
    browser.close()
