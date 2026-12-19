"""Fresh cover per mode, two full menu round trips, then ten locker visits."""
from pathlib import Path
import sys,hashlib,json
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from rig9 import rig,root,enter,click
print(hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest(),flush=True)
for mode in sys.argv[1:] or ['classic','team','raid','range','defuse','royale']:
 with rig((960,540),auto=False) as (page,js,_):
  enter(page)
  for run in range(2):
   click(page,'mode-'+mode)
   page.click('#start')
   if mode in ('team','raid','defuse','royale'):
    click(page,dict(team='fight',raid='launchRaid',defuse='trial9-10',royale='trial9-16')[mode])
   page.wait_for_function("state==='play'")
   if mode=='royale':
    page.keyboard.press('Space')
    js('advance8(1500)')
   if mode=='defuse':js('s.match.skip()')
   js("advance8(45)")
   assert js("state==='play'&&s.mode===%r"%mode)
   before=js('s.bullets')
   page.keyboard.press('j')
   data=js("""()=>{
     advance8(10);render(.016);
     return [s.bullets,p.mode,p.ammo[p.mode],s.time,display.getContext().getError(),display.info.render.calls]
   }""")
   print(mode,run,before,data,flush=True)
   assert data[0]>before and not data[4] and data[5]>0
   page.keyboard.press('p')
   page.wait_for_function("state==='paused'")
   if mode in ('defuse','royale'):click(page,'quit9')
   page.click('#modal [data-do=menu]')
   if mode=='raid':
    click(page,'abandonRun');page.click('#modal [data-do=menu]')
   assert js("state==='menu'&&!manifest.data.active&&!s.match&&!modal.open")
  print('PASS',mode,flush=True)
with rig((960,540),auto=False) as (page,js,_):
 enter(page)
 rows=[]
 for i in range(10):
  page.click('#rackLaunch')
  page.locator('#rack [data-id="4"]').click()
  js("""async()=>{
   await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);
   display.getContext().finish()
  }""")
  rec=js("()=>{const d=display.info;return [d.memory.geometries,d.memory.textures,d.programs.length,d.render.calls,d.render.triangles,display.getContext().getError()]}")
  print('locker',i,rec,flush=True)
  assert not rec[-1] and rec[3]>0 and rec[4]>0
  page.keyboard.press('Escape');page.wait_for_selector('#rack',state='hidden')
  rows.append(rec)
 assert rows[-1][:3]==rows[4][:3]
 print('PASS ten locker cycles')
