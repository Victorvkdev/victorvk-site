from playwright.sync_api import sync_playwright
from pathlib import Path
import http.server,threading,os
os.chdir('public')
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=srv.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(srv.server_port)
with sync_playwright() as p:
 b=p.chromium.launch(args=['--disable-gpu'])
 pg=b.new_page(reduced_motion='reduce')
 pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
 errors=set()
 pg.on('pageerror',lambda e:errors.add(str(e)))
 for path in ['/','/pt/','/games/','/pt/games/','/lab/','/work/infatec/','/work/email/','/work/machick-2/','/pt/work/crm/','/work/krowlect/','/work/pagol/','/pt/work/4play/','/design-system/']:
  pg.goto(base+path,wait_until='domcontentloaded')
  print(path,pg.locator('h1').first.inner_text()[:70],pg.locator('.gallery img').count(),flush=True)
  for w in [320,375,390,430,768,1024,1280,1440,1920]:
   pg.set_viewport_size({'width':w,'height':900})
   diff=pg.evaluate('document.documentElement.scrollWidth-innerWidth')
   if diff>1: print('overflow',path,w,diff,pg.evaluate("Array.from(document.querySelectorAll('main *')).filter(e=>e.getBoundingClientRect().right>innerWidth+2).slice(0,5).map(x=>x.tagName+'.'+x.className)"))
   if path in ['/','/pt/','/games/'] and w in [390,1440]:
    pg.wait_for_timeout(550)
    pg.screenshot(path='../vk'+path.replace('/','')+str(w)+'.jpg',quality=68)
  if path=='/':
   pg.set_viewport_size({'width':1440,'height':980})
   pg.locator('#work').scroll_into_view_if_needed()
   pg.wait_for_timeout(400)
   pg.screenshot(path='../vkwork.jpg',quality=72)
 print('errors',errors)
 b.close()
srv.shutdown()
