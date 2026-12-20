"""Isolated source replay on the real map. No command is sent to an out-of-range AI."""
from listen6 import session,save,pcm,levels
import sys,numpy as np,json
from pathlib import Path
out=Path(sys.argv[1]);out.mkdir(parents=True)
def band(a):
 spec=np.fft.rfft(a,axis=0)/len(a)
 hz=np.fft.rfftfreq(len(a),1/48000)
 return [float(np.sum(abs(spec[(hz>=lo)&(hz<hi)])**2)) for lo,hi in [(20,200),(200,2000),(2000,8000)]]
def delta(a,b):
 return 10*np.log10(a/b)
def collect(label,scenes):
 with session() as (_,js):
  data=js("""async cases=>{
   resetGame('royale',{practice:true,n:32,seed:73,weather:0});
   const m=s.match,[me,u,v]=m.players;
   for(const a of [me,u,v]){a.air=0;a.actor.hidden=false}
   const d=m.world.doors[1],r=m.world.rooms.find(q=>q.upper);
   const samples=new Map();
   const ac=listen6((cases.length+2)*.8);
   // Snapshot legit weapon configurations once, replay only the emission.
   for(const id of [2,7,10,14]){m.gun(u,id);samples.set(id,{mode:id,gun:u.stats,attack:attackOf(u)})}
   return await slots6(cases.length,.8,i=>{
     const [tag,id=2,distance=8,angle=90,yaw=0]=cases[i];
     s.time=ac.currentTime;me.dead=false;p.yaw=yaw*PI/180;
     const a=angle*PI/180;
     let at=point9(-46,23,24),to=at.clone().add(new V(sin(a),0,-cos(a)).multiplyScalar(distance));
     if(tag==='observer'){
       me.dead=true;m.observe=v.id;place4(v,point9(at.x,at.z,at.y-1.65),0)
     }
     if(tag.startsWith('door')){
       const b=d.b;
       if(!!b.off!==tag.endsWith('open'))m.world.action(d);
       at=point9(b.x,b.z+1.6,1.4);to=point9(b.x,b.z-1.6,1.4)
     }
     if(tag==='wall'||tag==='clear'){
       const b=d.b,x=b.x+(tag==='wall'?3:0);
       at=point9(x,b.z+1.6,1.4);to=point9(x,b.z-1.6,1.4)
     }
     if(['above','below','stair'].includes(tag)){
       const x=r.x+4,z=r.z+(tag==='stair'?6.96:2);
       at=point9(x,z,1.53);to=point9(x,z,5.53);
       if(tag==='below')[at,to]=[to,at]
       if(tag==='stair'){at=point9(r.x+5,r.z+12,3.1);to=point9(r.x+5,r.z+8.8,5.5)}
     }
     if(tag.includes('part')){
       const o=portDamage.list.find(item=>item.type===distance);
       if(tag.endsWith('off'))portDamage.hit(o,180);
       at=o.pos.clone();at.z+=1.5;to=o.pos.clone();to.z-=1.5
     }
     p.eye.copy(at);
     // Door motor/breakup is a different event. Let only the isolated
     // source reach this measurement, after applying the real world change.
     Sound.quiet();
     function replay(mode,source,actor){
       const shot={...samples.get(mode)};
       Sound.fire(shot,source,actor);Sound.fire(shot,source,actor)
     }
     if(tag==='double'){
       const left=at.clone();left.x-=8;
       const right=at.clone();right.x+=8;
       replay(yaw?7:2,yaw?right:left,yaw?v:u);
       s.time+=distance/1000;
       replay(yaw?2:7,yaw?left:right,yaw?u:v)
     }else if(tag!=='silence')replay(id,to,u);
     return {tag,id,distance,angle,yaw}
   })
  }""",scenes)
  a=pcm(js)
 events=data['events']
 for ix,q in enumerate(data['actions']):
  start=round(q['clock']*48000)
  seg=a[start:start+9600]
  q.update(levels(seg),bands=band(seg))
  q['energy']=sum(t*t for t in q['rms'])
  q['paths']=[x for x in events[q['first']:data['actions'][ix+1]['first'] if ix+1<len(scenes) else None] if x['type']=='path']
 save(out/label,data,a)
 print(label,data['levels'],flush=True)
 return data['actions']
if 'distance' in sys.argv or len(sys.argv)==2:
 for i in [14,2,7,10]:
  ds=[5,15,30,35.9,36,36.1,37.9,38,38.1,45,60]
  cases=collect('distance'+str(i),[['silence']]+[['distance',i,d] for d in ds for k in range(5)])
  noise=cases[0]['energy']
  y=np.array([np.median([q['energy'] for q in cases if q['distance']==d])-noise for d in ds])
  print(i,noise,delta(y[0],y),flush=True)
  assert min(y)>0 and delta(y[0],y[2])>=6
  assert max(abs(delta(y[j],y[j+1])) for j in (3,4,6,7))<=3
if 'geometry' in sys.argv or len(sys.argv)==2:
 cases=collect('geometry',[['bearing',2,8,k] for k in range(0,360,45)]+[['turn',2,8,90,y] for y in [90,180]]+
  [['observer']]+[[k] for k in ['door-closed','door-open','wall','clear','above','below','stair']]+
  [['part-'+k,2,i] for i in range(3) for k in ('on','off')]+[['double',2,dt,90,reverse] for dt in [0,10,40] for reverse in [0,1]]+[['solo-left',2,8,270],['solo-right',7,8,90]])
 for j,q in enumerate(cases):
  print(j,q['tag'],q['distance'],[(p['kind'],round(p['pan'],2)) for p in q['paths']],q['rms'],q['bands'][2])
 assert all((cases[j]['rms'][1]>cases[j]['rms'][0])==(j<4) for j in [1,2,3,5,6,7,9,10])
 for j in range(24,30):
  assert len(cases[j]['paths'])==2 and min(cases[j]['rms'])>.005 and cases[j]['mono']>.01
 for i,j in [(11,12),(13,14),(15,17),(18,19),(20,21),(22,23)]:
  loss=delta(cases[j]['bands'][2],cases[i]['bands'][2]);print(i,j,loss)
  assert loss>(6 if i==13 else 0)
 for j in range(24,30):
  assert cases[j]['rms'][0]>cases[31]['rms'][0]*2 and cases[j]['rms'][1]>cases[30]['rms'][1]*2
