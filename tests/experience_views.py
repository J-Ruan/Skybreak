"""Same-size offline UI captures. Never send prototype data to the game."""
from pathlib import Path
from rig8 import rig
from sys import argv
dest=Path(argv[1]);dest.mkdir(exist_ok=True,parents=True)
def snap(name):
 print(w,h,name,p.locator('#modal' if p.locator('#modal').is_visible() else '#front').evaluate("""e=>[e.innerText.replace(/\\s+/g,'').length,e.scrollHeight,e.clientHeight,[...e.querySelectorAll('button')].filter(b=>b.offsetWidth&&b.offsetHeight).length]"""),flush=True)
 p.screenshot(path=dest/f'{w}-{name}.jpg',quality=90)
if argv[2]=='prototype':
 from playwright.sync_api import sync_playwright
 from shutil import which
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=which('chromium'))
  p=b.new_page(offline=True,has_touch=True)
  u='https://prototype.test/'
  p.route(u,lambda r:r.fulfill(body=Path(argv[3]).read_bytes(),content_type='text/html;charset=utf-8'));p.goto(u)
  for w,h,acts in [(1280,720,'mode1 mode2 mode0'),(320,568,'go load pick0 pick1 saveLoad'),(568,320,'load basic prev raidType1'),(844,390,'exit workshop extra3'),(844,390,'exit guide touch1')]:
   p.set_viewport_size(dict(width=w,height=h))
   for a in acts.split():p.locator(f'[data-act="{a}"]:visible').first.tap()
   p.screenshot(path=dest/(str(w)+acts.split()[-1]+'.jpg'))
   print(w,acts,p.locator('body').inner_text()[-160:],flush=True)
  b.close()
else:
 for w,h in [(1920,1080),(844,390),(568,320),(320,568)]:
  with rig((w,h),w<950,Path(argv[3])) as (p,ev,_):
   p.set_default_timeout(8500)
   def tap(q):
    if w<950:p.tap(q)
    else:p.click(q)
   def close():p.keyboard.press('Escape')
   def home():ev('()=>{lobby.frame(performance.now()+1000);lobby.update()}')
   ev('()=>{pref.mute=true;pref.reduced=true}');home()
   tap('[data-do=mode-team]');home();snap('team')
   if not p.locator('[data-do=guide]').first.is_visible():tap('[data-do=extras]')
   tap('[data-do=guide]:visible');snap('guide');close()
   tap('[data-base=store]');p.wait_for_selector('.depot');snap('store');close()
   if argv[2]=='before':tap('[data-do=mode-defuse]');tap('#start')
   else:tap('[data-do=creative]');tap('[data-do=mode-defuse]')
   snap('defuse');close()
   if argv[2]!='before':close()
   tap('[data-do=mode-raid]');tap('#start');p.wait_for_selector('[data-do=launchRaid]');snap('raid')
