from playwright.sync_api import sync_playwright
import http.server,threading,os
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
os.chdir('public')
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=srv.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(srv.server_port)
with sync_playwright() as p:
 b=p.chromium.launch()
 page=b.new_page(reduced_motion='reduce')
 page.route("**/*",lambda route:route.continue_() if route.request.url.startswith(base) else route.abort())
 errors=[]
 page.on("pageerror",lambda e:(print("JS error",e),errors.append(str(e))))
 for lang in ['','pt/']:
  page.goto(base+'/'+lang+'scroll/')
  page.wait_for_timeout(350)
  assert page.locator('article').count()==56
  assert page.locator('article.clip').count()==18
  for w in [320,390,768,980,1024,1440]:
   page.set_viewport_size({'width':w,'height':850})
   page.wait_for_timeout(130)
   print('width',w, page.evaluate('document.documentElement.scrollWidth-innerWidth'),page.locator('.nav .wrap').evaluate('e=>e.scrollWidth-e.clientWidth'))
   if w in (390,1440):page.screenshot(path=f'../qa{w}.jpg',quality=82)
  page.locator('#piece-1 button').click()
  page.locator("#zoom").wait_for(state="visible",timeout=3000)
  page.keyboard.press('Escape')
  page.locator('#gridMode').click()
  page.wait_for_timeout(500)
  page.screenshot(path='../qa-grid.jpg',quality=80)
  page.locator('#piece-3 button').click()
  assert page.url.endswith('#piece-3'),page.url
  page.locator('#piece-3 button').click()
  assert page.locator('iframe').count()==1
  page.locator('#nextPiece').click()
  page.wait_for_timeout(300)
  assert page.locator('iframe').count()==0
  assert page.url.endswith('#piece-4'),page.url
  page.keyboard.press('ArrowDown')
  page.wait_for_timeout(200)
  assert page.url.endswith('#piece-5'),page.url
  page.set_viewport_size({'width':390,'height':850})
  page.wait_for_timeout(300)
  page.locator('#gridMode').click()
  page.wait_for_timeout(450)
  page.screenshot(path='../qa-grid-mobile.jpg',quality=80)
  page.locator('#piece-3 button').click()
  page.wait_for_timeout(300)
  page.screenshot(path='../qa-video.jpg',quality=80)
  page.get_by_role("button",name="Feed").click()
  page.mouse.move(170,310)
  page.mouse.wheel(0,680)
  page.wait_for_timeout(900)
  print('wheel',page.url)
  page.goto(base+'/'+lang+'scroll/#piece-21')
  page.wait_for_timeout(400)
  assert page.url.endswith('#piece-21'),page.url
  print('language URL',page.locator('#lang-en').get_attribute('href'))
 print('errors',errors)
 assert not errors
 b.close()
srv.shutdown()
