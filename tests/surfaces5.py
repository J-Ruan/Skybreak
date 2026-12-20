"""Controlled material shots, directed visibility, render sweeps and repeated teardown."""
from rig8 import rig,root
from pathlib import Path
import json,sys,hashlib
out=Path(sys.argv[1]);out.mkdir(parents=True)
with rig((960,540),touch=False) as (page,js,_):
 for k in ['fixtures4','pilot5']:js(Path('tests/'+k+'.js').read_text())
 data={'html':hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest()}
 def save():
  (out/'surfaces.json').write_text(json.dumps(data,ensure_ascii=False))
 data['materials']=js("""()=>{
   const m=fresh5('royale',{n:32,seed:41}),w=m.world,rows=[];
   keep4(m,[m.me,m.players[1]]);
   const at=(x,z,y=1.38)=>point9(x,z,y);
   function probe(kind,a,b){
    const v=b.clone().sub(a),d=v.length();v.normalize();
    const hit=materialHit(a,v,d),sight=freeRay(a,v,d);
    const shot={mode:2,gun:derive(2,{}),attack:attackOf(m.me),damage:1};
    const f={pos:a.clone(),out:a,vel:v.clone().multiplyScalar(weaponSpec[2].speed),d:0,power:1,shot,tracer:false};
    flights.push(f);
    for(let i=0;i<36&&flights.includes(f)&&f.d<d;i++)rounds(.002);
    rows.push({kind,a:a.toArray(),b:b.toArray(),material:hit?.kind,ray:hit?.distance??d,sight,flight:f.d,power:f.power,continued:flights.includes(f)});
    flights.length=0
   }
   function pair(kind,a,b){probe(kind,a,b);probe(kind,b,a)}
   const r=w.rooms[1];
   pair('closed',at(76,-114),at(76,-121));w.action(w.doors[1]);pair('open',at(76,-114),at(76,-121));
   pair('frame',at(78,-114),at(78,-121));pair('floor',at(79,-121,1.3),at(79,-121,5.5));
   pair('counter',at(81,-121,.8),at(81,-126,.8));pair('step',at(81,-106,.4),at(81,-114,.4));
   pair('summit',at(-138,-142),at(-138,-150));
   pair('town',at(118,-115),at(118,-96));pair('dock',at(-199,141),at(-213,141));pair('wind',at(35,114),at(22,114));
   const rocks=w.walls.filter(b=>b.w===1.6&&b.d===1.4&&b.h>1&&b.h<4);
   const rock=rocks[87]||rocks[0];pair('basalt',at(rock.x-4,rock.z,.7),at(rock.x+4,rock.z,.7));
   const car=fleet.cars[0];pair('hull',fleet.transform(car,-3,0,.68),fleet.transform(car,3,0,.68));
   for(const type of [0,1]){
    const o=portDamage.list.find(o=>o.type===type),a=at(o.x,o.z-1.7,type?.77:1.34),b=at(o.x,o.z+1.7,a.y);
    const hp=o.hp;pair(o.material,a,b);if(!o.box.off)portDamage.hit(o,200);
    pair(o.material+' destroyed',a,b);rows.push({removed:o.id,hp,off:o.box.off})
   }
   return rows
 }""")
 save();print('rays',len(data['materials']),flush=True)
 data['cycles']=[]
 js("""()=>{window.cycle5=(i)=>{
   const m=fresh5('royale',{n:32,seed:41}),gl=display.getContext();
   keep4(m,[m.me,m.players[1]]);m.me.air=0;p.ground=true;place4(m.me,point9(76,-113),PI);
   step4(10);render(.016);
   const memory=()=>[display.info.memory.geometries,display.info.memory.textures,display.info.programs.length,performance.memory?.usedJSHeapSize];
   const active=memory(),bars=$$('#commands9').length;home();
   return [i,active,bars,memory(),m.sounds.length,$$('#commands9').length,sites.length,!!s.match,!!G.focus,gl.getError()]
 }}""")
 for i in range(13):
  data['cycles'].append(js('i=>cycle5(i)',i));save()
 print('returned',data['cycles'][-1],flush=True)
 for quality in ['low','high']:
  page.set_viewport_size({'width':960 if quality=='low' else 1280,'height':540 if quality=='low' else 720})
  for weather in [0,2]:
   js("""([quality,weather])=>{
     pref.quality=quality;resize();
     const m=fresh5('royale',{seed:73,n:32,weather});
     keep4(m,[m.me,m.players[1]]);m.me.air=0;p.ground=true;
     window.view5=(v)=>{
       place4(m.me,point9(v[0],v[1],v[2]),PI-v[3]);p.pitch=v[4];step4(2);render(.016);
       return [p.pos.toArray(),p.yaw,p.pitch,s.climate.rain,display.getContext().getError()]
     }
   }""",[quality,weather])
   for title,args in {'outside':[71,-111,0,.68,-.08],'inside':[76,-120,0,.37,-.32],'upper':[81,-118.5,4,-.38,-.43],'bridge':[143,-110,0,1.57,-.12],'camp':[-169,190,0,.35,-.19],'dock':[-200,132,0,-1.14,-.11]}.items():
    key=f'{quality}-{weather}-{title}'
    data[key]=js('v=>view5(v)',args)
    assert data[key][-1]==0, (key,data[key])
    page.screenshot(path=out/(key+'.jpg'),quality=96)
   save();print(quality,weather,flush=True)
