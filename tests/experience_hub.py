"""Real controls and anonymous ledger on the shipped candidate."""
import sys,json,hashlib
from pathlib import Path
from rig8 import rig,root
dest=Path(sys.argv[1]);dest.mkdir(parents=True)
case=sys.argv[2]
data={'sha':hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest(),'actions':[]}
def log(name,payload):
 print(name,str(payload)[:125],flush=True)
 data['actions'].append([name,payload])
 (dest/'actions.json').write_text(json.dumps(data,ensure_ascii=False))
with rig((1280,720),False) as (t,js,_):
 t.set_default_timeout(25000)
 def click(q):t.locator(q+':visible').first.click()
 def do(k):click('[data-do="'+k+'"]')
 def base(k):click('[data-base="'+k+'"]')
 def shot(k):t.screenshot(path=dest/(k+'.jpg'),quality=89)
 def esc():t.keyboard.press('Escape')
 if case=='guide':
  do('guide')
  for k in ('raid','classic','team','defuse','range','royale'):
   t.locator('#fieldGuide summary',has_text='六种模式对照').click()
   do('help-'+k)
   for control in ('touch','mouse'):
    do('help-'+control)
    info=js("""()=>{const a=$('#fieldGuide');return [a.firstChild.textContent,a.querySelector('button[aria-pressed=true]').dataset.do,
     a.querySelectorAll('details[open]').length,a.querySelector('details[open] p').innerText]}""")
    log(k,info)
    assert info[0]==js('k=>modeList[k][0]',k) and info[1]=='help-'+control and info[2]==1 and info[3]
  t.locator('#fieldGuide summary',has_text='完整规则').click()
  full=js("Array.from(document.querySelectorAll('#fieldGuide>details')).at(-1).innerText")
  assert len(full)>500
  log('full',full)
  prev=js('pref.coach');do('help-tips');assert js('pref.coach')!=prev
  do('help-tips');assert js('pref.coach')==prev
  esc();log('close',js('[menuMode,modal.open,document.activeElement.dataset.do]'))
  assert js("!modal.open&&menuMode==='raid'")
 elif case=='roles':
  def step():
   js('lobby.frame(performance.now()+1000)')
   t.wait_for_timeout(170)
  def record(name):
   x=js("""()=>{const {actor:a,cam}=lobby.view;return {index:manifest.data.operator,id:a.id,name:$('#identity h2').textContent,
    rotation:a.rotation.y,camera:cam.position.toArray(),gun:a.userData.hold.copy.matrixWorld.elements,
    chest:a.getObjectByName('chest').matrixWorld.elements,triangles:display.info.render.triangles,error:display.getContext().getError()}}""")
   log(name,x);shot(name)
   assert x['triangles'] and not x['error']
   return x
  base('roles');ids=set()
  for i in range(8):
   base('role'+str(i))
   t.wait_for_function("i=>manifest.data.operator===i&&$('#identity h2').textContent===operators[i][0]",arg=i)
   for _ in range(3):step()
   d=record('role'+str(i));ids.add(d['id'])
  assert len(ids)==8
  click('#recruit [data-base=base]')
  last=d
  for k in ['turn','inspect','portrait','reset']:
   click('#pose [data-base='+k+']')
   for _ in range(3):step()
   now=record(k)
   assert now['gun']!=last['gun']
   if k=='turn':assert abs(now['rotation']-last['rotation'])>.05
   if k=='portrait':assert now['camera']!=last['camera']
   last=now
 elif case=='choice':
  for mode in ('raid','defuse','royale'):
   if mode=='raid':do('start')
   else:do('creative');do('mode-'+mode)
   box='#seed' if mode=='raid' else '#seed9'
   start={'raid':'launchRaid','defuse':'trial9-10','royale':'trial9-32'}[mode]
   t.wait_for_selector('#modal footer button')
   assert not t.locator(box).count()
   do('practice')
   if mode=='royale':do('people-32')
   click('.scenario summary')
   t.wait_for_function('id=>document.activeElement===document.querySelector(id)',arg=box)
   for bad in ('a52','9999999999'):
    t.fill(box,bad);do(start)
    alert=t.locator('.scenario [role=alert]').inner_text()
    log(mode+'-'+bad,alert)
    assert alert and js("state==='menu'&&!manifest.data.active&&!manifest.data.flight")
   t.fill(box,'000042');do('official')
   assert not t.locator(box).count() and not js('dispatchUI.practice')
   do('practice');assert t.input_value(box)==''
   log(mode+'-cleared',t.inner_text('#modal footer'));shot(mode)
   esc()
   if mode!='raid':esc()
   assert js("!modal.open&&menuMode==='raid'")
 elif case=='royale':
  do('creative');do('mode-royale');do('practice');do('people-32')
  t.select_option('#front9','2')
  do('trial9-32');t.wait_for_function("state==='play'",timeout=120000)
  t.keyboard.press('Space');js("advance8(30);render(.016)")
  r=js("[s.match.players.length,s.match.me.air,s.match.practice,s.run.practice,s.climate?.rain,s.match.seed,manifest.data.active]")
  log(case,r);shot('sky')
  assert r[:4]==[32,2,True,True] and not r[-1]
 else:raise ValueError(case)
