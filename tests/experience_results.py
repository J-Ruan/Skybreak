"""Active entry and natural outcomes on the fixed simulation clock. No forced damage or expiry."""
from rig8 import rig,root
from pathlib import Path
import json,sys,hashlib
out=Path(sys.argv[1]);out.mkdir(parents=True)
file=root/'Skybreak.html'
record={'html':hashlib.sha256(file.read_bytes()).hexdigest(),'rows':[]}
def save():
 (out/'results.json').write_text(json.dumps(record,ensure_ascii=False))
with rig((844,390),True,file) as (t,js,_):
 t.set_default_timeout(30000)
 def do(key):t.locator('[data-do="'+key+'"]:visible').first.tap()
 def base():
  return js("""()=>{const {book,stock,kit,insured,history,coins,flight,active}=manifest.data;
   return {coins,stock,kit,insured,history,flight,active,serial:book.serial,xp:book.xp,
    reports:book.reports.map(r=>[r.id,r.serial,r.mode,r.result,r.xp])}}""")
 def snap(name):t.screenshot(path=out/(name+'.jpg'),quality=86)
 def weapon():
  return js("()=>{let u=s.team.me;return [u.life,u.dead,u.weapon,u.cfg,G.slots.main.key,G.slots.main.rounds,u.mod]}")
 cases=sys.argv[2:] or ['team','classic','raid','defuse-test','royale-test','raid-test','defuse','royale']
 for tag in cases:
  mode=tag.split('-')[0];trial=tag.endswith('-test')
  print('enter',tag,flush=True)
  row={'tag':tag,'initial':base(),'timeline':[]}
  record['rows'].append(row);save()
  if mode in ('defuse','royale'):
   do('creative');do('mode-'+mode)
   if trial:do('practice')
   do(('trial' if trial else 'deploy')+'9-'+('10' if mode=='defuse' else '16'))
  else:
   do('mode-'+mode)
   if mode=='team':
    old=js('[teamChoice,teamMod]')
    do('configure');do('arenaGun2');do('arenaMods');do('menu')
    assert js('[teamChoice,teamMod]')==old
    do('configure');do('arenaGun2')
    if js('chosenMod'):do('arenaMods')
    do('fight');assert js("teamChoice===2&&!teamMod") and 'AKM' in t.inner_text('#ruleSummary')
   if mode=='classic':
    do('configure');do('tactical');do('hold');do('difficulty-2');do('back')
   do('start')
   if mode=='raid':
    if trial:do('practice')
    do('launchRaid')
  t.wait_for_function("state==='play'")
  row['launch']=base()
  assert js('s.mode')==mode and js('!!s.run.practice')==trial
  if mode=='team':
   row['first']=weapon()
   assert row['first'][2]==2 and row['first'][3]=={} and row['first'][4]=='w2'
  if mode=='classic':
   row['settings']=js('[s.tactical,s.advance,s.level]')
   assert row['settings']==[True,False,2]
  if mode=='royale':t.tap('[data-key=KeyF]')
  elif mode=='defuse':t.tap('[data-key=KeyB]');assert js("panel==='shop9'");do('continue')
  else:t.tap('[data-touch=fire]')
  js("render(.016)");snap(tag+'-start')
  while True:
   rec=js("""()=>{for(let i=0;i<400&&state==='play';i++){
    tick(.01);
    if(s.team?.me.dead&&s.team.me.life===1)break
   }
   return [s.time,state,panel,s.bullets,s.kills,p.hp,s.team?.me.life,s.team?.me.dead,s.match?.phase,s.match?.alive,s.run?.id]}""")
   row['timeline'].append(rec)
   if len(row['timeline'])%10==1:print(tag,rec[:9],flush=True);save()
   if rec[1]!='play':break
   if rec[0]>1500 or len(row['timeline'])>475:raise RuntimeError('simulation bound')
   if mode=='team' and rec[7] and rec[6]==1:
    js("render(.016)");t.keyboard.press('b')
    assert js("panel==='respawn'")
    do('arenaGun0')
    if not js('chosenMod'):do('arenaMods')
    do('fight')
    js("()=>{for(let i=0;i<530&&s.team.me.dead&&state==='play';i++)tick(.01)}")
    row['respawn']=weapon();save()
    assert row['respawn'][2]==0 and row['respawn'][4]=='w0' and row['respawn'][6] and row['respawn'][3]==js("bench.read(0)")
  row['result']=t.inner_text('#modal');row['end']=base()
  snap(tag+'-end');save();print(tag,'outcome',rec,row['result'][:80],flush=True)
  assert rec[2] in ['victory','lost','debrief']
  a,b=row['initial'],row['end']
  assert not b['active'] and not b['flight']
  if trial:assert a==b and '练习' in row['result']
  else:
   assert b['serial']==a['serial']+1 and b['reports'][0][0] not in [x[0] for x in a['reports']]
   assert len(set(x[0] for x in b['reports']))==len(b['reports'])
  if mode=='raid':
   do('outfit');t.wait_for_selector('[data-do=launchRaid]')
   assert js('dispatchUI.practice')==trial
   do('back')
  elif mode in ['defuse','royale']:
   do('prepare7');assert js('dispatchUI.practice')==trial;do('back');do('back')
  else:do('menu')
  t.wait_for_function("state==='menu'&&!modal.open")
  row['return']=js('[heldPointers.size,!!input.fire,!!input.use,!!manifest.data.active,!!manifest.data.flight]')
  save();assert not any(row['return']) and base()==b
print('completed',len(cases))
