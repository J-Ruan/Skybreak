"""A fresh pane per direction, a crest with both endpoints in air and stair-boundary controls."""
from pathlib import Path
import hashlib,sys,json
from rig8 import root,rig
output=Path(sys.argv[1])
with rig((640,360)) as (t,js,_):
 for k in ['fixtures4','pilot5']:js(Path('tests/'+k+'.js').read_text())
 d={'html':hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest(),'pairs':[]}
 for reverse in [False,True]:
  x=js("""reverse=>{
   const m=fresh5('royale',{seed:41,n:16}),rows=[];
   function probe(name,a,b){
     if(reverse)[a,b]=[b,a];
     const dir=b.clone().sub(a),len=dir.length();dir.normalize();
     const hit=materialHit(a,dir,len),los=freeRay(a,dir,len);
     const shot={mode:2,gun:derive(2,{}),attack:attackOf(m.me),damage:1};
     const f={pos:a.clone(),out:a,vel:dir.clone().multiplyScalar(weaponSpec[2].speed),d:0,power:1,shot,tracer:false};
     flights.push(f);
     while(flights.includes(f)&&f.d<len)rounds(.0005);
     rows.push({name,a:a.toArray(),b:b.toArray(),len,los,material:hit?.kind,target:hit?.distance,
        travel:f.d,point:f.pos.toArray(),continued:flights.includes(f),energy:f.power});
     flights.length=0
   }
   const o=portDamage.list.find(v=>v.type===0);
   const pane=(name,y)=>probe(name,point9(o.x,o.z-1.7,y),point9(o.x,o.z+1.7,y));
   pane('fresh',1.7);pane('revisit',1.7);pane('sill',.52);
   probe('crest',point9(-138,-140,1.5),point9(-138,-156,7.75));
   for(const h of [.39,.4,.41])probe('step '+h,point9(81,-106,h),point9(81,-111,2.6));
   return rows
  }""",reverse)
  d['pairs'].append(x)
  print(reverse,[(r['name'],r.get('material'),round(r['los'],3),round(r['travel'],3)) for r in x])
 output.write_text(json.dumps(d,indent=1))
