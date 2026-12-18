"""All modes, actually render on every visit, including the middle cycles."""
from rig8 import *
import json
with rig((640,360),touch=True) as (t,js,_):
 js("""()=>{
  pref.mute=true;
  window.visitB=(mode)=>{
   front.hidden=true;overlay.hidden=false;state='play';
   resetGame(mode,{seed:11,practice:true,n:16,load:[],id:mode==='raid'?uniqueId():3,weather:7,yard:mode==='range'});
   advance8(2);render(.01);
   const {memory,programs}=display.info;
   const measure=()=>[memory.geometries,memory.textures,programs.length];
   const active=measure();home();
   if(s.match||s.climate||fleet.cars.length||display.getContext().getError())throw Error(mode);
   return [active,measure()]
  }
 }""")
 records=[]
 for j in range(20):
  record={mode:js('visitB',mode) for mode in ('royale','raid','defuse','team','classic','range')}
  print(j,json.dumps(record),flush=True)
  records.append(record)
 for mode in record:
  for k in [0,1]:
   for i,initial in enumerate(records[5][mode][k]):
    last=[row[mode][k][i] for row in records[-5:]]
    assert max(last)<=initial+3 and not all(b>a for a,b in zip(last,last[1:])),(mode,k,i,initial,last)
 print('PASS 120 rendered starts')
