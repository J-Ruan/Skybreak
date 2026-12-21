"""Exercise shipped DOM with trusted mouse/touch and keyboard input. No forced clicks."""
from pathlib import Path
import hashlib,json,sys
from rig8 import rig,root
out=Path(sys.argv[1]);out.mkdir(parents=True)
source=root/'Skybreak.html'
sizes=[(1920,1080),(1440,900),(1366,768),(1280,720),(1180,820),(1024,768),(768,1024),(915,412),(854,480),(844,390),(812,375),(740,360),(667,375),(640,360),(568,320),(390,844),(375,667),(360,800),(320,568)]
if len(sys.argv)>2:sizes=[a for a in sizes if str(a[0]) in sys.argv[2:]]
data={'html':hashlib.sha256(source.read_bytes()).hexdigest(),'rows':[],'issues':[]}
def record(k,q):
 sample=js("""q=>[...document.querySelectorAll(q)].map(e=>{
 const {x,y,width:w,height:h}=e.getBoundingClientRect();
 const hits=[[w/2,h/2],[3,h/2],[w-3,h/2],[w/2,3],[w/2,h-3]].map(([i,j])=>e.contains(document.elementFromPoint(x+i,y+j)));
 const min=e.matches('#start,.leaveUI,footer button')?44:32;
 return [e.dataset.do||e.dataset.base||e.id||e.innerText,x,y,w,h,hits,w>=min&&h>=min&&x>=0&&y>=0&&x+w<=innerWidth+.1&&y+h<=innerHeight+.1&&hits.every(Boolean)]
 })""",q)
 assert sample
 data['rows'].append([w,h,k,sample])
 for row in sample:
  if not row[-1]:data['issues'].append([w,k,row]);print('miss',w,k,row,flush=True)
 (out/'points.json').write_text(json.dumps(data,ensure_ascii=False))
def action(k):
 e=t.locator('[data-do="'+k+'"]:visible').first
 if touch:e.tap()
 else:e.click()
def snap(name):t.screenshot(path=out/f'{w}-{name}.jpg',quality=88)
for touch in (False,True):
 group=[(a,b) for a,b in sizes if (a<950)==touch]
 if not group:continue
 with rig(group[0],touch,auto=False) as (t,js,_):
  t.on('pageerror',lambda e:print(e,flush=True))
  t.set_default_timeout(8000)
  assert js('localStorage.length===0')
  t.click('#enterGame');t.wait_for_selector('#introGate',state='detached')
  assert js('manifest.refresh()')
  for w,h in group:
   t.set_viewport_size({'width':w,'height':h});t.wait_for_timeout(120)
   print(w,h,js('[menuMode,state]'),flush=True);snap('home')
   record('nav','#navigation>button,#modes button,#creative,#dispatch header button,#start,#ruleSummary')
   for mode in ('team','classic','raid'):
    action('mode-'+mode)
    assert js("menuMode") == mode
    assert js("document.querySelectorAll('#modes button[aria-pressed=true]').length===1")
    record(mode,'#ruleSummary,#start,#modes button')
    if mode!='raid':assert '整备出发' not in t.inner_text('#front')
   action('start');t.wait_for_selector('[data-do=launchRaid]')
   snap('free');assert '免费出发' in t.inner_text('#modal') and not t.locator('#seed').count()
   record('free','#modal footer button,#modal .leaveUI')
   action('practice');assert t.locator('#seed').count()
   t.click('.scenario summary');t.fill('#seed','1xx')
   action('launchRaid');assert js("state==='menu'&&panel==='outfit'") and t.inner_text('[role=alert]:visible')
   action('official');assert not t.locator('#seed').count()
   action('back')
   action('creative');action('mode-royale');action('practice');action('people-32');record('royale','#modal footer button,.leaveUI')
   t.keyboard.press('Escape');assert js('panel')=='creative';t.keyboard.press('Escape')
   assert js("!modal.open&&menuMode==='raid'")
assert not data['issues'],len(data['issues'])
