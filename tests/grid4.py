"""Enrich the handoff grid with read-only transitions and alternate starts."""
from rig8 import rig,root
from pathlib import Path
import json,sys,hashlib
sys.path.insert(0,str(root.parent/'docs/handoff/beta-4'))
from retake import SCENARIO
out=Path(sys.argv[1])
out.mkdir(exist_ok=True,parents=True)
trace="""const log=[],frames=[];
  m.audit=(event,u,...args)=>log.push([ms(),event,u?.id,u?.life,u?.assignment,u?.source,u?.confirmed,
    u&&[u.pos.x,u.pos.z],u?.memory&&[u.memory.x,u.memory.z],...args]);
  """
watch="""const current=b.task;
    const who=current?.u,ammo=who?.mag;
    m.step(.01);
    if(current&&current===b.task&&(who.dead||!who.hold||who.mag<ammo||!who.pos.equals(current.origin)))throw Error('illegal interaction');
    if(k%25===0)frames.push([ms(),...active.filter(u=>!u.dead).map(u=>[u.id,+u.pos.x.toFixed(2),+u.pos.z.toFixed(2),+u.actor.facing.toFixed(2),u.assignment,u.focus?.id,u.hold,u.mag])]);
    if(m.disarm||m.plant)throw Error('player credited');
    const mark="""
scenario=SCENARIO.replace('let holder=',trace+'let holder=').replace('m.step(.01);\n    const mark=',watch).replace('return {seed,','return {log,frames,seed,')
extra=scenario.replace('m.gun(u,2)','m.gun(u,site?4:0)').replace('[0,-7,8]','[2,-9,7]').replace('[3,-8,9]','[4,-6,11]').replace('?-19:-8','?-21:-10')
with rig((640,360)) as (_,js,_):
 js("pref.mute=true;front.hidden=true;overlay.hidden=false;state='play'")
 for kind,seeds,code in [('trace',[41,43,73,79],scenario),('extra',[211,269,307,383],extra)]:
  cases=[]
  for seed in seeds:
   for site in (0,1):
    for n in [1,2,3]:
     for seconds,clear in [(35,False),(10,False),(35,True),(10,True)]:
      row=js(code,[seed,site,n,seconds,clear])
      cases.append(row)
   print(kind,seed,len(cases),flush=True)
  (out/(kind+'.json')).write_text(json.dumps({'html':hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest(),'cases':cases},separators=(',',':')))
