"""Capture cold cover, base and settings without forcing layout or changing preferences."""
import sys,json,hashlib
from pathlib import Path
sys.path.insert(0,'tests')
from rig8 import root,sync_playwright,which
out=Path(sys.argv[1]);out.mkdir(parents=True)
for w,h in [(390,844),(844,390),(1366,768),(320,568)]:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=which("chromium"))
  c=b.new_context(offline=True,has_touch=w<1000,viewport=dict(width=w,height=h))
  url='https://base.test/Skybreak.html'
  c.route(url,lambda r:r.fulfill(content_type='text/html;charset=utf-8',body=(root/'Skybreak.html').read_bytes()))
  c.add_init_script('''const frame=requestAnimationFrame.bind(window);
    requestAnimationFrame=f=>f.name==='loop'&&document.querySelector('#front.live')?0:frame(f)''')
  t=c.new_page();t.set_default_timeout(90000);js=t.evaluate;t.goto(url)
  def take(name):
   t.wait_for_timeout(550)
   p=out/(str(w)+'-'+name)
   t.screenshot(path=p.with_suffix('.jpg'),quality=91)
   boxes=js("""()=>Array.from(document.querySelectorAll('button,input,select,a')).flatMap(e=>{
    const {x,y,width:w,height:h}=e.getBoundingClientRect(),s=getComputedStyle(e);
    if(!w||!h||s.visibility==='hidden'||e.closest('[hidden],[inert]'))return [];
    const pt=document.elementFromPoint(x+w/2,y+h/2);
    return [{name:e.getAttribute('aria-label')||e.dataset.do||e.dataset.base||e.dataset.opt||e.innerText.slice(0,30),
      x,y,w,h,hit:e.contains(pt),other:pt?.outerHTML.slice(0,85)}]
   })""")
   p.with_suffix('.json').write_text(json.dumps(dict(html=hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest(),size=[w,h],boxes=boxes),ensure_ascii=False,indent=1))
   print(p.name,len(boxes),'miss',[(b['name'],round(b['y'])) for b in boxes if not b['hit']][:12],'under32',sum(min(b['w'],b['h'])<32 for b in boxes),flush=True)
  take('cover')
  if w<1000:t.tap('#enterGame')
  else:t.keyboard.press('Enter')
  t.wait_for_selector('#front.live',state='attached')
  t.wait_for_selector('#introGate',state='detached')
  take('base')
  if t.locator('[data-do=settings]:visible').count():
   t.locator('[data-do=settings]:visible').first.click(timeout=6000)
   take('settings')
  b.close()
