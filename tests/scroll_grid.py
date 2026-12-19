"""Check every grid cell, including offscreen rows, before and after changing modes."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory="public")) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch()
    page = browser.new_page(reduced_motion="reduce")
    base = f"http://127.0.0.1:{server.server_port}"
    page.route("**/*", lambda route: route.continue_() if route.request.url.startswith(base) else route.abort())
    failures = []
    for lang in ("", "pt/"):
        page.goto(base + "/" + lang + "scroll/")
        count = page.locator(".clip").count()
        assert count >= 18
        assert page.locator("#piece-1 h2").inner_text()=="Email Builder"
        assert "PEGE" in page.locator("#piece-2 h2").inner_text()
        assert "4Play" in page.locator("#piece-3 h2").inner_text()
        page.locator("#gridMode").click()
        for width in (320, 390, 768, 900, 901, 1024, 1440, 1920):
            page.set_viewport_size({"width": width, "height": 850})
            page.wait_for_timeout(300)
            result = page.locator("#stream").evaluate("""stream => {
                const cells = [...stream.children], cols = innerWidth <= 900 ? 2 : 3;
                const rects = cells.map(el => el.getBoundingClientRect());
                const failures = [];
                if (stream.scrollWidth > stream.clientWidth + 1) failures.push("horizontal overflow");
                cells.forEach((cell,i) => {
                    const r = rects[i];
                    if (r.width < 1 || r.height < 1 ||
                        (i % cols && rects[i-1].right + 5 > r.left) ||
                        (i >= cols && rects[i-cols].bottom + 5 > r.top)) failures.push(i);
                    for (const el of cell.querySelectorAll(".stage,button,img")) {
                        const box = el.getBoundingClientRect();
                        if (box.left < r.left-1 || box.right > r.right+1 ||
                            box.top < r.top-1 || box.bottom > r.bottom+1) failures.push(i);
                    }
                });
                return {count: cells.length, failures, bounds:rects.slice(0,4).map(r=>[r.x,r.y,r.width,r.height])};
            }""")
            print(lang, width, result)
            if result["failures"]: failures.append((lang,width))
            if width in (390, 1440) and not lang:
                page.wait_for_timeout(400)
                page.screenshot(path=f"grid-{width}.jpg", quality=82)
            page.locator("#piece-8 .art").click()
            page.wait_for_selector("#main:not(.mosaic) #piece-8.current")
            page.locator("#gridMode").click()
        for width,height in [(320,640),(390,844),(430,932),(844,390),(1440,900)]:
            page.set_viewport_size({"width":width,"height":height})
            page.wait_for_timeout(350)
            page.locator("#feedMode").click()
            page.keyboard.press("Home")
            page.wait_for_timeout(250)
            if not lang and width==390:page.screenshot(path="grid-feed.jpg")
            page.locator("#videoMode").click()
            page.wait_for_timeout(300)
            assert page.locator(".scroll-piece:visible").count()==count
            assert page.locator(".still:visible").count()==0
            if not lang and width==390:page.screenshot(path="grid-video.jpg")
            page.keyboard.press("ArrowDown")
            page.wait_for_timeout(250)
            assert page.locator("#counter").inner_text()==f"02 / {count}", page.url
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            page.locator("#gridMode").click()
    assert not failures,failures
    browser.close()
    server.shutdown()
