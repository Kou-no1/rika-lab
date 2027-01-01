"""python check-grade4-review.py URL [output directory]"""
from io import BytesIO
from pathlib import Path
from PIL import Image
import os
import sys
from playwright.sync_api import sync_playwright

BASE = sys.argv[1]
errors = []
failures = []


def check(ok, what):
    if not ok:
        failures.append(what)
        print("FAIL", what, flush=True)


def click(selector):
    p.locator(selector).first.evaluate("el=>el.click()")


def choose(key, index=0):
    click(f'[data-choice={key}][data-index="{index}"]')


def predict(air=False):
    for i in range(3 if air else 2):
        choose('guess'+str(i))


def write():
    choose('rule', 1)
    p.fill('#jr-reflect textarea', 'わかったこと')


def retained():
    return (p.input_value('#jr-reflect textarea') == 'わかったこと' and
            p.get_attribute('[data-choice=rule][data-index="1"]','aria-pressed') == 'true')


def cleared():
    return (not p.input_value('#jr-reflect textarea') and
            not p.locator('[data-choice=rule][aria-pressed=true]').count())


def scrub(t):
    p.eval_on_selector('#jr-time',"(e,t)=>{e.value=t;e.dispatchEvent(new Event('input'))}",t)


def submerged_pixels(mass):
    # Compare the visible ice with the gap beside it, below the waterline.
    # This reads the rendered scene even when the underlying SVG is hidden.
    shot=Image.open(BytesIO(p.locator('.jr-stage').screenshot())).convert('RGB')
    y=round((202-(64 if mass==100 else 116)+9)*shot.height/260)
    def red(x):
        return shot.getpixel((round(x*shot.width/360),y))[0]
    return red(134) > red(151)+25


def geometry(wet):
    # The same drawing coordinates feed the SVG and the WebGL scene.
    return p.evaluate("""wet=>{
        const [base,coil,water,...ice]=document.querySelectorAll('.jr-flat rect');
        const top=water.y.baseVal.value;
        const boxes=ice.map(el=>el.getBBox());
        const first=Math.min(...boxes.map(b=>b.y));
        const bottom=Math.max(...boxes.map(b=>b.y+b.height));
        return boxes.length>0 && first>=51 && bottom<=202.01 &&
          boxes.every(b=>b.x>=81 && b.x+b.width<=238) &&
          (wet ? first<top && top-first<=boxes[0].height*0.2 : Math.abs(bottom-202)<0.01);
    }""", wet)


with sync_playwright() as pw:
    for gl in (False, True):
        kind='3D' if gl else '2D'
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),
            args=['--no-sandbox','--enable-unsafe-swiftshader' if gl else '--disable-webgl'])
        p=b.new_page(viewport=dict(width=390,height=844),service_workers='block',reduced_motion='reduce')
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto(BASE)
        if not gl:
            for lab,title in [('melting','水のすがたと温度'),('compression','空気と水の圧し縮め')]:
                for action in ['real','learn']:
                    click(f'[data-{action}={lab}]')
                    check(title in p.inner_text('#main h1'),lab+' '+action)
                    click('#home')
            click('[data-start=compression]')
            predict(True)
            click('#jr-hold')
            click('#jr-release')
            write()
            click('#jr-hold')
            click('#jr-release')
            check(retained(),'air repeat')
            write()
            choose('medium',0)
            choose('guess0',0)
            check(retained(),'reselect same values')
            click('#jr-save')
            click('#jr-save')
            check(p.evaluate('Junior.stores.compression.state.records.length')==1,'air duplicate')
            click('#jr-hold')
            click('#jr-release')
            check(retained() and p.is_disabled('#jr-save'),'saved repeat')
            grip=p.locator('#jr-grip')
            grip.scroll_into_view_if_needed()
            box=grip.bounding_box()
            p.mouse.move(box['x']+20,box['y']+15)
            p.mouse.down()
            p.mouse.move(box['x']+20,box['y']+160,steps=4)
            p.mouse.up()
            check(cleared(),'force drag')
            write()
            choose('guess0',1)
            check(cleared(),'prediction')
            click('#home')
        click('[data-start=melting]')
        assert p.inner_text('#jr-kind')==kind
        predict()
        click('#jr-run')
        click('#jr-pause')
        write()
        click('#jr-pause')
        click('#jr-pause')
        check(retained(),kind+' resume')
        write()
        click('#jr-save')
        click('#jr-save')
        check(p.evaluate('Junior.stores.melting.state.records.length')==1,kind+' duplicate')
        check(p.is_visible('#jr-fire'),kind+' restart after saving')
        click('#jr-fire')
        scrub(188)
        check(retained(),kind+' saved words after restart')
        choose('ice',1)
        check(cleared(),kind+' mass')
        for width,height in [(390,844),(1366,768)]:
            p.set_viewport_size(dict(width=width,height=height))
            for mass in (100,200):
                choose('ice',int(mass==200))
                predict()
                click('#jr-run')
                scrub(0)
                assert geometry(False)
                name=f'{mass}g-{kind}-{width}x{height}'
                for t in [22,354,188]:
                    scrub(t*mass/100)
                    check(geometry(True),name+' t='+str(t))
                assert '氷と水' in p.inner_text('#jr-reading')
                p.locator('.jr').evaluate("e=>e.scrollIntoView({block:'start',behavior:'instant'})")
                p.wait_for_timeout(250)
                check(submerged_pixels(mass),name+' rendered ice')
                if len(sys.argv)>2:
                    p.screenshot(path=Path(sys.argv[2])/(name+'.png'))
        p.goto(BASE+'?retry#class=melting&hide=1')
        predict()
        click('#jr-run')
        click('#class-show')
        scrub(188)
        write()
        click('#class-retry')
        check(cleared() and p.is_disabled('#jr-run'),kind+' retry')
        b.close()
assert not errors, errors
assert not failures, failures
print('PASS reflection, save, names, ice geometry and melt views')
