"""Fixed clock for reproducible offline simulation and WebGL captures."""
from pathlib import Path
from contextlib import contextmanager
from shutil import which
from playwright.sync_api import sync_playwright
import sys
root=Path(__file__).resolve().parents[1]/'dist'
out=root.parent/'test-output'/'phase8'
if '--capture' in sys.argv:out.mkdir(parents=True,exist_ok=True)
@contextmanager
def rig(size=(1366,768),touch=False,source=None,auto=True):
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=which("chromium"))
  c=browser.new_context(offline=True,has_touch=touch,viewport=dict(zip(('width','height'),size)))
  url='https://storm.test/'
  c.route(url,lambda r:r.fulfill(content_type='text/html;charset=utf-8',body=(source or root/'Skybreak.html').read_bytes()))
  c.add_init_script("""const frame8=requestAnimationFrame.bind(window);requestAnimationFrame=f=>f.name==='loop'?0:frame8(f);
   window.advance8=(n,fn=tick)=>{for(let i=0;i<n;i++)fn(.01)}""")
  t=c.new_page();js=t.evaluate;t.set_default_timeout(60000)
  errors=[]
  t.on('pageerror',lambda e:errors.append(e.stack))
  t.on('console',lambda e:errors.append(e.text[:1100]) if e.type=='error' else None)
  try:
   t.goto(url)
   if auto:
    if t.locator('#enterGame').count():
     t.keyboard.press('Enter');t.wait_for_selector('#introGate',state='detached')
    assert js("manifest.refresh()")
    js("async()=>{pref.quality='low';await prepare();resize()}")
   def snap(name,draw=True):
    if draw:js("render(.016)")
    if '--capture' in sys.argv:t.screenshot(path=out/(name+'.jpg'),quality=92)
   yield t,js,snap
  finally:
   browser.close()
   if errors:print(errors[:3],flush=True)
  assert not errors,errors[:3]
