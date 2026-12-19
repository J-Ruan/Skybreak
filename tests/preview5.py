from rig8 import rig
from pathlib import Path
with rig((660,360)) as (t,js,_):
 for k in ['fixtures4','pilot5']:js(Path('tests/'+k+'.js').read_text())
 for i,n in [(1,32),(5,16)]:
  print(js('([i,n])=>room5(i,n)',[i,n]),flush=True)
 print(js("""()=>{fresh5('raid',{id:uniqueId(),seed:3,load:[],contract:1});const r=s.raid;
 const plan=raidMap();return [plan,[...['goal','resupply','off'].map(k=>{r.navigate=k;raidGuide();return [town.target,town.route.length]})]]}"""),flush=True)
 walk=Path('src/test_raid_walk.js').read_text()
 print(js(walk,dict(goal='goal',limit=75,fire=True,jog=True)),flush=True)
 print(js('()=>[panel,G.focus?.id,G.focus?.items.map(o=>o.key)]'))
 if js("panel==='pouch'"):
  print(js("""()=>{for(const o of G.focus.items.slice())if(o.task)transact('n'+o.uid,'take',true);closePack();return hasTask()}"""))
  print(js(walk,dict(goal='normal',limit=120,jog=True)))
