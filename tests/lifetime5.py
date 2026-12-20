"""Three complete games then ten deploy/return cycles in ONE anonymous browser."""
from pathlib import Path
from rig8 import rig,root
import json,sys,hashlib
out=Path(sys.argv[1]);out.mkdir(parents=True)
with rig((640,360)) as (t,js,_):
 for k in ['fixtures4','pilot5']:js(Path('tests/'+k+'.js').read_text())
 data={'html':hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest(),'returns':[]}
 session=t.context.new_cdp_session(t)
 full=Path('tests/survive5.js').read_text()
 js("""()=>{window.sample5=()=>{
    const mem=display.info.memory;
    return {geometries:mem.geometries,textures:mem.textures,programs:display.info.programs.length,
     meshes:scene.children.length,audio:Sound.portNodes(),commands:$$('#commands9').length,
     projectiles:flights.length,sites:sites.length,match:!!s.match,focus:!!G.focus,
     nav:town.route.length,enemies:enemies.length,gl:display.getContext().getError(),state}
 }}""")
 audio='--audio' in sys.argv
 for i in range(13):
  if audio and i==3:js("Sound.unlock();Sound.set(.45,0)")
  if i<3:
   d=js(full,[i,16,True,[41,43,73][i],True])
   trial={k:d[k] for k in ['seed','rank','ending','alive','end']}
   assert d['ending']
  else:
   trial=js("""i=>{
     const m=fresh5('royale',{n:32,seed:41,weather:i%3});pref.mute=false;
     input.jump=true;advance8(12);input.jump=false;advance8(100);
     Sound.cue('ping');render(.016);
     return {seed:41,players:m.players.length,air:m.me.air}
   }""",i)
  if audio and i>=3:js("Sound.set(.45,0);Sound.weather('thunder')")
  trial['active']=js("sample5()")
  js("home()")
  t.wait_for_timeout(650)
  session.send('HeapProfiler.collectGarbage')
  trial['home']=js("sample5()")
  trial['dom']=session.send('Memory.getDOMCounters')
  trial['memory']=session.send('Runtime.getHeapUsage')
  data['returns'].append(trial)
  print(i,trial.get('ending'),trial['dom'],trial['home']['audio'],trial['memory']['usedSize'],flush=True)
  (out/'lifetime.json').write_text(json.dumps(data,ensure_ascii=False,indent=1))
  h=trial['home']
  if audio and i>=3:assert trial['active']['audio']>9 and h['audio']==9,trial
  assert h['state']=='menu' and not any(h[k] for k in ['gl','commands','projectiles','sites','match','focus','nav','enemies'])
