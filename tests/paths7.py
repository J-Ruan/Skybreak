"""Player entry and abandonment via UI. Anonymous profile. No simulated victories."""
from rig8 import rig,root
from pathlib import Path
import sys,hashlib,json
out=Path(sys.argv[1]);out.mkdir(parents=True)
html=Path(sys.argv[2]) if len(sys.argv)>2 else root/'Skybreak.html'
data={'html':hashlib.sha256(html.read_bytes()).hexdigest(),'runs':[]}
with rig((844,390),True,html) as (t,js,_):
 t.set_default_timeout(20000)
 def tap(k):t.locator('[data-do="'+k+'"]:visible').first.tap()
 def assets():
  return js("""()=>{const {coins,stock,kit,insured,inbox,operator,book,flight,active}=manifest.data;return {
    coins,stock,kit,insured,inbox,operator,story:book.story,xp:book.xp,reports:book.reports.map(r=>[r.id,r.serial,r.result]),
    active:active?.id||null,flight:flight?.id||null}}""")
 for mode,trial in [('raid',True),('defuse',True),('royale',True),('range',True),('team',False),('classic',False),('raid',False),('defuse',False),('royale',False)]:
  tag=mode+('-trial' if trial else '-regular')
  tap('mode-'+mode);before=assets();tap('start')
  print('preparing',tag,flush=True)
  row=dict(mode=mode,trial=trial,before=before)
  if mode=='raid':
   t.fill('#seed','73' if trial else '')
   row['load']=t.inner_text('#content .load7')
   t.screenshot(path=out/(tag+'-plan.jpg'),quality=93)
   tap('launchRaid')
  if mode=='team':tap('fight')
  if mode in ['defuse','royale']:
   if trial:t.fill('#seed9','43')
   tap(('trial' if trial else 'deploy')+'9-'+('10' if mode=='defuse' else '16'))
  t.wait_for_function("state==='play'")
  js("()=>{advance8(20);render(.03)}")
  row['launch']=assets()
  row['combat']=js("""()=>({mode:s.mode,trial:!!s.run.practice,kg:G.kg,tier:G.tier,drag:G.drag,
    slots:Object.entries(G.slots||{}).map(([k,v])=>[k,v?.key,v?.hp,v?.rounds]),mixer:Sound.stats()})""")
  t.screenshot(path=out/(tag+'-combat.jpg'),quality=93)
  if mode=='raid':
   assert ('复试' in row['load'])==trial and f"{row['combat']['kg']:.2f} / 40" in row['load']
   t.tap('#packKey');t.screenshot(path=out/(tag+'-pouch.jpg'))
   t.keyboard.press('Escape');t.wait_for_function("state==='play'")
  tap('pause')
  t.screenshot(path=out/(tag+'-pause.jpg'))
  if mode in ('defuse','royale'):tap('quit9')
  else:tap('menu')
  if mode=='raid':
   assert js("panel==='abandon'")
   tap('continue');tap('pause');tap('menu');tap('abandonRun')
  if js('modal.open'):
   row['result']=t.inner_text('#content');t.screenshot(path=out/(tag+'-result.jpg'))
   tap('menu')
  t.wait_for_function("state==='menu'&&!modal.open")
  row['after']=assets()
  row['home']=js("[Sound.subtitle(),input.use||false,heldPointers.size,!!s.match,!!manifest.data.flight,!!manifest.data.active]")
  data['runs'].append(row)
  (out/'runs.json').write_text(json.dumps(data,ensure_ascii=False))
  print(tag,row['home'],[k for k in before if before[k]!=row['after'][k]],flush=True)
  assert not any(row['home']) and row['combat']['mode']==mode and row['combat']['trial']==trial
  if trial:assert before==row['after']
  else:
   a=row['after']['reports'];assert len(a)==len(before['reports'])+1 and len(set(q[0] for q in a))==len(a)
