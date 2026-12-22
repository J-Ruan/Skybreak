"""Full browser loop on the short portrait and crowded workshop pairs. Separate from the held layout."""
import sys,hashlib,json
from pathlib import Path
from rig8 import which,sync_playwright
file,out=map(Path,sys.argv[1:3])
out.mkdir(parents=True)
record=dict(html=hashlib.sha256(file.read_bytes()).hexdigest(),windows=[],errors=[])
with sync_playwright()as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 u='https://resize.test/'
 t=b.new_page(has_touch=True,offline=True,viewport={'width':640,'height':560})
 t.set_default_timeout(60000);t.route(u,lambda r:r.fulfill(body=file.read_bytes(),content_type='text/html;charset=utf-8'))
 t.on('pageerror',lambda e:record['errors'].append(e.stack))
 t.goto(u);t.tap('#enterGame');t.wait_for_selector('#front.live')
 js=t.evaluate
 for w,h in [(640,560),(600,560),(320,530),(320,512),(568,320),(844,390),(844,551),(1366,768)]:
  t.set_viewport_size(dict(width=w,height=h))
  js('async()=>{for(let i=0;i<6;i++)await new Promise(requestAnimationFrame)}')
  row=js("""()=>[lobby.view.actor.id,lobby.view.cam.aspect,display.getContext().getError(),
     display.getContext().drawingBufferWidth,display.getContext().drawingBufferHeight,
     ...Array.from(document.querySelectorAll('#modes button')).map(b=>b.getBoundingClientRect().height)]""")
  assert row[2]==0
  record['windows'].append([w,h,row]);print(w,h,row,flush=True)
  t.screenshot(path=out/f'{w}x{h}.jpg',quality=94)
 for key in ['turn','inspect','portrait','reset']:
  t.tap('#pose [data-base="'+key+'"]');js('async()=>{for(let i=0;i<6;i++)await new Promise(requestAnimationFrame)}')
  t.screenshot(path=out/(key+'.jpg'),quality=94)
  assert js("display.getContext().getError()===0")
 b.close()
(out/'live.json').write_text(json.dumps(record))
assert not record['errors']
