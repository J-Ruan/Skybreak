"""Observe audio starts, locks and writes before the first trusted gesture."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from shutil import which
import json,sys
out=Path(sys.argv[1])
html=Path('dist/Skybreak.html').read_bytes()
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=which('chromium'))
 rows=[]
 for wh in [(1366,768),(390,844),(844,390),(1600,900)]:
  page=browser.new_page(offline=True,viewport=dict(zip(('width','height'),wh)))
  page.add_init_script("""window.log4=[];
    for(const [owner,k] of [[HTMLMediaElement.prototype,'play'],[AudioScheduledSourceNode.prototype,'start'],
     [Storage.prototype,'setItem'],[Element.prototype,'requestPointerLock'],[speechSynthesis,'speak']]){
      const fn=owner[k];owner[k]=function(...args){log4.push(k);return fn.apply(this,args)}
    }""")
  url='https://preflight.test/'
  page.route(url,lambda r:r.fulfill(content_type='text/html;charset=utf-8',body=html))
  page.goto(url);page.wait_for_selector('#enterGame');page.wait_for_timeout(500)
  r=page.evaluate('[innerWidth,innerHeight,log4,live,state,localStorage.length,!!document.pointerLockElement]')
  assert r[2:]==[[],False,'menu',0,False],r
  rows.append(r);page.close()
 print(rows);out.write_text(json.dumps(rows));browser.close()
