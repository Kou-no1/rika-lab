from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import threading, os, sys

root = sys.argv[1]  # Path to a clean v0.42.0 checkout


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kw):
        super().__init__(*args, directory=root, **kw)

    def log_message(self, *a):
        pass

    def send_head(self):
        # チェックアウトの日時が新版より新しいと304になり、更新を調べられない。
        del self.headers["If-Modified-Since"]
        return super().send_head()


ThreadingHTTPServer.request_queue_size = 64
server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as w:
    b = w.chromium.launch(
        executable_path=os.getenv("CHROMIUM"), args=["--no-sandbox", "--disable-webgl"]
    )
    p = b.new_context(
        reduced_motion="reduce", viewport={"width": 1180, "height": 820}
    ).new_page()
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.set_default_timeout(90000)
    p.goto("http://127.0.0.1:%d/" % server.server_port)
    p.wait_for_function("!!navigator.serviceWorker.controller")
    assert (sys.argv[2] if len(sys.argv)>2 else "v0.42.0") in p.content()
    p.evaluate("""()=>{
 const click=id=>document.getElementById(id).click();click('sw-spring')
 for(const n of [50,100]){
 document.querySelector('[data-sp-m="'+n+'"]').click()
 document.getElementById('sp-pin').dispatchEvent(new Event('input'));click('sp-run')
 }
 }""")

    def state():
        return p.evaluate(
            "()=>[document.querySelector('#bench-stats').textContent,localStorage.getItem(BenchLog.KEY)]"
        )

    before = state()
    print(before[0])
    assert "spring-double" in before[1]
    root = os.getcwd()
    p.evaluate("""async()=>{const r=await navigator.serviceWorker.ready;
 const changed=new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',()=>resolve(true),{once:true}));
 await r.update(); return changed}""")
    p.reload()
    assert "v0.45.0" in p.content() and state()[1] == before[1]
    print("updated", state()[0])
    p.context.set_offline(True)
    # set_offlineだけではService Workerの通信が残ることがあるため、配信も止める。
    server.shutdown()
    server.server_close()
    p.reload()
    assert state()[1] == before[1] and "v0.45.0" in p.content()
    p.click("#notebook")
    assert p.locator("#bench-notes article").count() == 2
    p.click("#home")
    p.click("#sw-heat")
    p.click('[data-ht-guess="0"]')
    p.click("#ht-run")
    p.click('[data-ht-step="180"]')
    assert p.evaluate("JSON.parse(localStorage.getItem(HeatLog.KEY)).records.length") == 1
    assert p.evaluate("localStorage.getItem(BenchLog.KEY)") == before[1]
    home = p.url.split("#")[0]
    p.goto("about:blank")
    p.goto(home + "#class=heatrod&material=copper&heat=end&tilt=flat&hide=1")
    p.locator(".ht-stage").first.wait_for()
    p.click("#class-exit")
    p.locator("#home").wait_for()
    urls = p.evaluate(
        "()=>LabCore.ids.map(id=>location.href.split('#')[0]+ClassMode.build(LabCore,{id,conditions:ClassMode.defaults(LabCore,id),lock:Object.keys(ClassMode.defaults(LabCore,id)),hide:true}))"
    )
    for url in urls:
        q = p.context.new_page()
        q.on("pageerror", lambda e: errors.append(str(e)))
        q.goto(url)
        assert q.locator("#class-retry").is_visible(), url
        assert q.evaluate("localStorage.getItem(BenchLog.KEY)") == before[1]
        q.close()
    assert len(urls) == 29 and not errors, errors
    for lab in ['compression','melting']:
        q = p.context.new_page()
        q.on("pageerror", lambda e: errors.append(str(e)))
        q.goto(home + '#class=' + lab + '&mode=grade4&hide=1')
        q.wait_for_selector('#jr-run')
        assert q.evaluate("localStorage.getItem(BenchLog.KEY)") == before[1]
        q.close()
    assert not errors, errors
    for lab in ["magnet","windrubber","weight","combustion","metalsolution"]:
        q = p.context.new_page()
        q.goto(home + "#class=" + lab + "&hide=1")
        q.wait_for_selector(".school #jr-run")
        q.close()
    print("PASS offline class", len(urls), "and both grade 4 activities")
    b.close()
