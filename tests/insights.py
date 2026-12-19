from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b = pw.chromium.launch()
    page = b.new_page(viewport={"width":375,"height":812})
    def route(r):
        url=r.request.url
        if not url.startswith("https://victorvk.com/"):
            return r.abort()
        path=Path("public")/url.split("victorvk.com/")[1].split("?")[0]
        if path.is_dir():path=path/"index.html"
        if path.is_file():return r.fulfill(path=path)
        r.abort()
    page.route("**/*",route)
    page.set_default_timeout(4500)
    page.goto("https://victorvk.com/pt/?utm_source=linkedin&email=secret")
    assert page.evaluate("!window.gtag")
    page.click("#vk-no")
    assert page.evaluate("!window.gtag")
    page.click("#vk-options")
    page.click("#vk-yes")
    assert page.evaluate("!window.fbq && !window.clarity")
    assert page.evaluate("dataLayer[2][2].page_location")== "https://victorvk.com/pt/?utm_source=linkedin"
    page.locator('[data-ev=cv_download]').first.dispatch_event("click")
    assert page.evaluate("dataLayer.filter(e=>e[1]==='cv_download').length")==1
    page.goto("https://victorvk.com/work/email/")
    assert page.evaluate("!!window.clarity && !!window.fbq")
    assert page.evaluate("fbq.queue.some(e=>e[0]==='init' && e[1]==='1504773261255432')")
    assert page.evaluate("fbq.queue.filter(e=>e[1]==='PageView').length===1 && fbq.queue.some(e=>e[1]==='ViewContent')")
    page.evaluate("""() => {
        const a=document.querySelector('[data-ev="contact_click"]')
        a.addEventListener('click',e=>e.preventDefault(),{once:true})
        a.click()
    }""")
    assert page.evaluate("fbq.queue.filter(e=>e[1]==='ContactClick').length===1")
    assert page.locator('script[src="https://www.clarity.ms/tag/zvm5j7za88"]').count()==1
    assert page.evaluate("dataLayer.some(e=>e[1]==='project_view'&&e[2].project_id==='email')")
    page.goto("https://victorvk.com/scroll/")
    page.wait_for_function("dataLayer.some(e=>e[1]==='gallery_view')")
    page.click("#vk-options")
    with page.expect_navigation():
        page.click("#vk-no")
    assert page.evaluate("!window.gtag")
    assert page.evaluate("!window.clarity")
    page.click("#vk-options")
    page.click("#vk-essential")
    assert page.evaluate("!window.gtag && !window.fbq && !window.clarity")
    page.add_init_script("Object.defineProperty(navigator,'globalPrivacyControl',{get:()=>true})")
    page.goto("https://victorvk.com/")
    page.click("#vk-options")
    page.click("#vk-yes")
    assert page.evaluate("!window.fbq && !!window.gtag")
    for lang in ("pt/", ""):
        page.goto("https://victorvk.com/"+lang)
        for width in (320,375,430,1440):
            page.set_viewport_size({"width":width,"height":780})
            page.click("#vk-options")
            panel=page.locator("#vk-privacy")
            assert panel.locator("input,#vk-save").count()==0
            assert panel.locator(".vk-actions button").count()==3
            assert panel.evaluate("p=>p.scrollWidth<=p.clientWidth && p.clientHeight<165")
            assert not page.is_visible("#vk-info")
            page.click("#vk-more")
            assert page.is_visible("#vk-info")
            assert panel.evaluate("p=>p.scrollWidth<=p.clientWidth")
            page.click("#vk-more")
            assert not page.is_visible("#vk-info")
            page.click("#vk-yes")
    b.close()
