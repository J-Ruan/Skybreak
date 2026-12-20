"""Exercise actual player triggers and tactical minds. Flights are measured at launch,
then cleared between events. Impacts and game outcomes belong to separate runs."""
from listen6 import session,save,levels
from pathlib import Path
import sys,numpy as np,base64
out=Path(sys.argv[1]);out.mkdir(parents=True)
for role in sys.argv[2:] or ['player','friend','enemy']:
 with session() as (_,js):
  data=js("""async role=>{
   const m=boot4(41),me=m.me,u=m.players[1],v=m.players[5];
   keep4(m,[me,u,v]);pref.mute=false;
   let lane;
   outer:for(let z=-44;z<=44;z+=2)for(let x=-42;x<=42;x+=4){
      place4(me,point9(x,z));place4(u,point9(x-8,z),PI/2);place4(v,point9(x+8,z),-PI/2);
      if(sight9(m,u,v)&&sight9(m,v,me)&&sight9(m,u,me)){lane=[x,z];break outer}
   }
   if(!lane)throw Error('lane');
   const cases=[];
   for(let repeat=0;repeat<3;repeat++){
     for(let id=0;id<15;id++)for(const count of [1,3])cases.push({id,count,repeat});
     if(role==='player')cases.push({id:13,count:9,rapid:true,repeat});
     for(const muzzle of ['suppress','brake','hider'])cases.push({id:2,count:1,muzzle,repeat})
   }
   const local=role==='player',who=local?me:role==='friend'?u:v;
   const interval=128/24000,ac=listen6(cases.length*2.1+8,24000);
   let wait=ac.suspend(0.24),t=.24;
   const output=ac.startRendering();
   const advance=async gap=>{
     t+=gap;const next=ac.suspend(t);await ac.resume();await next
   };
   await wait;
   let end=0;
   for(const q of cases){
     s.time=t+1;
     const {id,count,rapid,muzzle}=q;
     m.gun(who,id,muzzle?{muzzle}:{});
     if(local){
       Object.assign(p,{pitch:0,yaw:0,delay:0,swap:0,wall:0,kick:0,finger:0,chain:0,heat:0,burst:0,ground:true});
       if(rapid)burstMode()
     }else{
       Object.assign(who,{fireAt:0,focus:null,memory:null,expire:0,sense:0,hold:0,heal:0,plan:Infinity,path:[],version:navVersion});
       who.actor.facing=who===u?PI/2:-PI/2;
       s.time-=.6;sense9(m,who,()=>.5);s.time+=.6;
       if(!who.focus)throw Error('not legal')
     }
     q.steps=[];
     const read=()=>local?p.ammo[id]:who.mag;
     for(let j=0;j<count;j++){
       const before=read(),first=events6.length;
       flights.length=0;
       if(local){
         p.shot=true;trigger(.01,0)
       }else think9(m,who,.01);
       const shot=flights[0]?.shot;
       if(!shot||shot.mode!==id||flights.length!==guns[id].pellets||flights.some(f=>f.shot!==shot)||read()!==before-1)throw Error('ammo '+JSON.stringify([q,j,before,read(),flights.length,p.mode,p.delay]));
       const next=local?p.delay:who.fireAt-s.time;
       q.steps.push({time:s.time,clock:ac.currentTime,before,after:read(),first,next,origin:flights[0].out.toArray(),speed:flights[0].vel.length(),pellets:flights.length,attack:shot.attack});
       if(j<count-1){
         const gap=local?ceil(next*100)*.01:ceil(next*20)*.05;
         await advance(gap);s.time=t+1;
         if(local)p.delay=max(0,p.delay-gap)
       }
     }
     await advance(1.03);end=ac.currentTime
   }
   await ac.resume();window.audio6=await output;
   return {role,lane,cases,events:events6,hz:ac.sampleRate,end,stats:Sound.stats()}
  }""",role)
  end=int(data['end']*data['hz'])
  # Preserve one complete cycle, including silence between actions. Other
  # repeats store levels measured directly on the same continuous master.
  data['peaks']=js("""cases=>cases.map(q=>q.steps.map(({clock})=>{
    const out=[];
    for(let k=0;k<2;k++){
      const a=audio6.getChannelData(k),start=Math.round(clock*audio6.sampleRate),b=a.subarray(start,start+1400);
      out.push(Math.sqrt(b.reduce((s,v)=>s+v*v,0)/b.length))
    }
    return out
  }))""",data['cases'])
  end0=round(next(q['steps'][0]['clock'] for q in data['cases'] if q['repeat']==1)*data['hz'])
  audio=np.concatenate([np.frombuffer(base64.b64decode(js(f"float6({i},{min(96000,end0-i)})")),'<f4').reshape(-1,2) for i in range(0,end0,96000)])
  save(out/role,data,audio)
  events=data['events']
  shots=[v for v in events if v.get('kind')=='shot' and v['type']=='event']
  assert len(shots)==sum(q['count'] for q in data['cases'])
  for ev in shots:
   layers=[e for e in events if e['id']==ev['id'] and e['type']=='voice']
   assert sum(e['name'].startswith('report') for e in layers)==1 and any(e['name'].startswith('return') for e in layers) and any(e['name']=='metal' for e in layers),(ev,layers)
  assert all(max(pair)>.0003 for group in data['peaks'] for pair in group)
  assert {ev['weapon'] for ev in shots}==set(range(15))
  assert {ev['cfg'].get('muzzle') for ev in shots if ev['weapon']==2}=={None,'suppress','brake','hider'}
  if role=='player':assert len({round(ev['rpm']) for ev in shots if ev['weapon']==13})==2
  print(role,len(shots),len(data['cases']),data['stats'],flush=True)
