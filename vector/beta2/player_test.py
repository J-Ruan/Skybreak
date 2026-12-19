"""Serve the review archive in memory inside an offline Chromium context."""
from pathlib import Path
from zipfile import ZipFile
from shutil import which
from playwright.sync_api import sync_playwright
import mimetypes
with ZipFile(Path(__file__).resolve().with_name('review.zip')) as archive,sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 page=b.new_page(offline=True,viewport={'width':1366,'height':768})
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('console',lambda m:errors.append(m.text[:240]) if m.type=='error' else None)
 base='https://review.test/'
 def fulfill(route):
  file=route.request.url[len(base):]
  data=archive.read(file)
  start=route.request.headers.get('range')
  headers={'Accept-Ranges':'bytes'}
  if start:
   a=int(start.split('=')[1].split('-')[0]);n=len(data)
   headers['Content-Range']=f'bytes {a}-{n-1}/{n}';data=data[a:]
  route.fulfill(status=206 if start else 200,content_type=mimetypes.guess_type(file)[0],headers=headers,body=data)
 page.route(base+'**',fulfill)
 page.goto(base+'review.html')
 assets=page.evaluate("""()=>{
  const paths=new Set();
  for(const [title,options,get] of pages){
   const visit=(args=[])=>{
    if(args.length===options.length){for(const [,path] of get(args))paths.add(path);return}
    for(const k of Object.keys(options[args.length][1]))visit([...args,k])
   };
   visit()
  }
  return [...paths]
 }""")
 assert set(assets)==set(archive.namelist())-{'review.html'},set(assets)^set(archive.namelist())
 print('linked',len(assets))
 for width in [1366,390]:
  page.set_viewport_size({'width':width,'height':780})
  for i in range(page.locator('nav button').count()):
   page.locator('nav button').nth(i).click()
   page.click('#next')
   page.wait_for_function("""()=>[...document.querySelectorAll('img,video')].every(o=>o.naturalWidth||o.videoWidth)""")
   assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),(width,i)
   if i==1:
    page.get_by_text('同步播放',exact=True).click()
    page.wait_for_function("()=>[...document.querySelectorAll('video')].every(v=>v.currentTime>.2)")
    page.get_by_text('暂停',exact=True).click()
    page.get_by_text('后一帧',exact=True).click()
    page.wait_for_function("()=>[...document.querySelectorAll('video')].every(v=>v.paused&&!v.seeking)")
   print(width,i,page.locator('figure').count(),flush=True)
 b.close()
 assert not errors,errors[:2]
print('PASS review navigation, media and paired transport')
