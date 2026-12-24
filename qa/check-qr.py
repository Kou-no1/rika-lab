from playwright.sync_api import sync_playwright
from PIL import Image
from io import BytesIO
import zxingcpp, os, sys

with sync_playwright() as w:
    b = w.chromium.launch(
        executable_path=os.getenv("CHROMIUM"), args=["--disable-webgl"]
    )
    p = b.new_page(service_workers="block")
    p.set_default_timeout(12000)
    p.on("pageerror", lambda e: print(e))
    p.goto(sys.argv[1] + "?student=private")
    for i, (width, height) in enumerate([(390, 844), (844, 390), (1180, 820)]):
        p.set_viewport_size(dict(width=width, height=height))
        p.click("#sw-labs")
        p.click("[data-lab3=buoyancy]")
        p.locator("#sw-bench>details>summary").click()
        p.locator("#sw-bench .class-maker>summary").click()
        p.locator("#sw-bench .class-maker fieldset input").first.wait_for(state="visible")
        for el in p.locator("#sw-bench .class-maker fieldset input").all():
            el.check()
        url = p.locator("#sw-bench textarea").input_value()
        assert "private" not in url and "lock=" in url
        p.get_by_text("QRコードを表示", exact=True).click()
        svg = p.locator(".class-qr svg")
        assert svg.bounding_box()["width"] >= min(width, height) / 2
        image = Image.open(BytesIO(svg.screenshot()))
        result = zxingcpp.read_barcode(image)
        assert result and result.text == url == p.locator(".class-qr p").inner_text()
        print("decoded", width, svg.bounding_box()["width"], url)
        p.reload()
    b.close()
