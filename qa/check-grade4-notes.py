"""Actions in the ordinary lab, six missions and a round-trip via the notebook."""
from playwright.sync_api import sync_playwright
import os, sys, json

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=['--disable-webgl','--no-sandbox'])
    p = b.new_page(reduced_motion='reduce',service_workers='block')
    errors=[]
    p.on('pageerror', lambda e:errors.append(str(e)))
    p.on('dialog', lambda dialog:dialog.accept())
    p.goto(sys.argv[1])
    p.set_default_timeout(40000)
    def choose(field,index):
        p.locator(f'[data-choice={field}][data-index="{index}"]').evaluate('e=>e.click()')

    def save(rule):
        choose('rule',rule)
        p.fill('#jr-reflect textarea','比べた <記録>')
        p.click('#jr-save')
        assert '記録しました' in p.inner_text('#jr-saved'),p.inner_text('#jr-saved')

    for lab in ['compression','melting']:
        p.locator(f'[data-start={lab}]').evaluate('el=>el.click()')
        p.wait_for_selector('.jr-stage')
        p.click('.jr-adult summary')
        p.click('.jr-adult .class-maker summary')
        p.locator('.class-maker textarea:visible').wait_for()
        assert 'mode=grade4' in p.input_value('.class-maker textarea:visible')
        if lab=='compression':
            for medium in [0,1]:
                choose('medium',medium)
                for i in range(3):
                    choose('guess'+str(i),medium if i!=1 else 0)
                p.locator('#jr-grip').scroll_into_view_if_needed()
                box=p.locator('#jr-grip').bounding_box()
                x,y=box['x']+20,box['y']+15
                p.mouse.move(x,y)
                p.mouse.down()
                p.mouse.move(x,y+140,steps=5)
                assert ('20 mL' if medium else '10 mL') in p.inner_text('#jr-reading')
                p.mouse.up()
                assert '放した後 20 mL' in p.inner_text('#jr-reading')
                p.press('#jr-grip','ArrowDown')
                assert p.is_enabled('#jr-release')
                p.press('#jr-grip','ArrowUp')
                save(1)
        else:
            for n,(ice,fire,t) in enumerate([(0,0,180),(0,0,800),(0,1,400),(1,1,815)]):
                choose('ice',ice)
                choose('fire',fire)
                choose('guess0',1)
                choose('guess1',1)
                p.click('#jr-fire')
                p.eval_on_selector('#jr-time',"(e,t)=>{e.value=t;e.dispatchEvent(new Event('input'))}",t)
                if n>=2:
                    p.select_option('#jr-overlay',index=1)
                    assert p.locator('#jr-graph polyline').count()==2
                save(0)
    assert '6 / 99' in p.inner_text('#bench-stats').replace('\n',' '),p.inner_text('#bench-stats')
    p.click('#notebook')
    assert p.locator('.jr-record').count()==6
    assert '比べた <記録>' in p.locator('.jr-record').first.inner_text()
    with p.expect_download() as dl:
        p.click('#export')
    backup=json.loads(dl.value.path().read_bytes())
    assert len(backup['compressionGrade4']['records'])==2
    assert len(backup['meltingGrade4']['records'])==4
    p.locator('[data-remove-jr]').first.click()
    assert p.locator('.jr-record').count()==5
    for _ in range(2):
        p.set_input_files('#file',dl.value.path())
        p.wait_for_function("document.querySelector('#toast').textContent.includes('復元しました')")
        p.reload()
        p.click('#notebook')
        assert p.locator('.jr-record').count()==6
    assert not errors,errors
    print('PASS grade4 actions, comparison, notebook, missions and restore')
    b.close()
