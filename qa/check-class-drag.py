"""Check a locked 3D bob and a mix of fixed and movable conditions."""

import os, sys, math
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b = pw.chromium.launch(
        executable_path=os.getenv("CHROMIUM"), args=["--enable-unsafe-swiftshader"]
    )
    p = b.new_page(
        service_workers="block",
        viewport={"width": 390, "height": 844},
        reduced_motion="reduce",
    )
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.goto(
        sys.argv[1]
        + "#class=pendulum&length=40&angle=10&mass=100&lock=angle,mass&hide=1"
    )
    p.click("#sw-angle")
    p.click("#sw-zoom")
    assert p.locator("#sw-model").is_visible()
    r = p.locator("#sw-model").bounding_box()
    unit = max(90 / r["width"], 60 / r["height"])

    def point(a):
        t = math.radians(a)
        return (
            r["x"] + r["width"] / 2 + 40 * math.sin(t) / unit,
            r["y"] + r["height"] / 2 + (40 * math.cos(t) - 22) / unit,
        )

    p.mouse.move(*point(10))
    p.mouse.down()
    p.mouse.move(*point(0), steps=6)
    p.mouse.up()
    assert "10°" in p.inner_text("#sw-size1")
    p.click("#sw-length")
    p.locator("#sw-value").press("ArrowRight")
    assert "60 cm" in p.inner_text("#sw-size1")
    p.goto(sys.argv[1] + "?rgb#class=rgb&red=1&lock=red&hide=1")
    assert p.inner_text("#bx-kind") == "3D"

    def drag(i):
        grip = p.locator(".bx-grip").nth(i)
        grip.scroll_into_view_if_needed()
        before = grip.bounding_box()
        r = p.locator("#bx-stage").bounding_box()
        p.mouse.move(
            before["x"] + before["width"] / 2, before["y"] + before["height"] / 2
        )
        p.mouse.down()
        p.mouse.move(
            r["x"] + r["width"] * (0.1 if i == 0 else 0.5),
            r["y"] + r["height"] * 0.5,
            steps=6,
        )
        p.mouse.up()
        return before != grip.bounding_box()

    assert not drag(0)
    assert drag(1)
    p.locator("#bx-colors button").first.click()
    p.click("#bx-run")
    assert not p.is_visible("#bx-result")
    p.click("#class-show")
    assert "黄" in p.inner_text("#bx-result")
    p.locator("#bx-colors button").last.click()
    assert not p.is_visible("#bx-result") and not p.is_visible("#bx-record")
    p.click("#class-exit")
    p.wait_for_selector("header")
    p.goto(sys.argv[1] + "?invalid#class=rgb&red=9")
    assert p.is_visible("header") and "授業用URL" in p.inner_text("#toast")
    assert not errors, errors
    print("PASS partial locks, 3D, prediction reset, exit and invalid URL")
    b.close()
