from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import threading, os, sys

root = sys.argv[1]  # Path to a clean v0.41.0 checkout


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kw):
        super().__init__(*args, directory=root, **kw)

    def log_message(self, *a):
        pass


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
    assert "v0.41.0" in p.content()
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
    assert "v0.42.0" in p.content() and state() == before
    print("updated", state()[0])
    p.context.set_offline(True)
    p.reload()
    assert state() == before and "v0.42.0" in p.content()
    p.click("#notebook")
    assert p.locator("#bench-notes article").count() == 2
    p.click("#home")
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
    print("PASS offline class", len(urls))
    b.close()
