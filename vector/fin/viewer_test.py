"""Exercise the ZIP viewer with offline browser requests fulfilled from the archive."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which
from zipfile import ZipFile
import mimetypes
url='https://screen.test/'
with ZipFile(Path(__file__).with_name('review.zip')) as archive,sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 p=b.new_page(offline=True,viewport={'width':1366,'height':768})
 errors=[]
 p.set_default_timeout(90000)
 p.on('pageerror',lambda e:errors.append(str(e)))
 def request(route):
  name=route.request.url[len(url):]
  if name=='favicon.ico':return route.fulfill(status=204)
  assert name in archive.namelist(),name
  buf=archive.read(name)
  mime=mimetypes.guess_type(name)[0]
  if mime=='text/html':mime+='; charset=utf-8'
  if 'range' in route.request.headers:
   at=int(route.request.headers['range'].split('=')[1].split('-')[0])
   end=min(at+524288,len(buf))
   return route.fulfill(status=206,headers={'accept-ranges':'bytes','content-range':f'bytes {at}-{end-1}/{len(buf)}'},body=buf[at:end],content_type=mime)
  route.fulfill(body=buf,content_type=mime)
 p.route(url+'**',request)
 p.goto(url+'review.html',wait_until='domcontentloaded')
 print('codec',p.evaluate('document.querySelector("video").canPlayType("video/mp4")'))
 for j,length in enumerate([58.7,3.6,3.6]):
  if j:p.locator('#clips button').nth(j).click()
  p.wait_for_function("v=>Math.abs(document.querySelector('video').duration-v)<.1",arg=length)
  p.click('#next')
  p.wait_for_function("document.querySelector('video').currentTime>0")
  print('PASS clip',j,length,flush=True)
 for q in ['gallery','high']:
  p.select_option('#quality',q)
  p.select_option('#gun','14' if q=='gallery' else '4')
  p.select_option('#pose','rack' if q=='gallery' else 'dry-seat')
  p.evaluate('Promise.all(Array.from(document.images,i=>i.decode()))')
  assert p.evaluate('Array.from(document.images).every(i=>i.naturalWidth>=800)')
  print('PASS pair',q,flush=True)
 p.set_viewport_size({'width':390,'height':844})
 assert p.evaluate('document.body.scrollWidth<=window.innerWidth') and not errors,errors
 print('PASS viewer')
 b.close()
