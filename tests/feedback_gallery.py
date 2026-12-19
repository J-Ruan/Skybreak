"""Controlled inspection of actual round contacts, not a playthrough."""
from rig8 import rig,root
import base64,json
out=root.parent/'test-output'/'gallery'
out.mkdir(exist_ok=True,parents=True)
with rig((800,450)) as (page,js,_):
 js("""()=>{
   pref.mute=true;pref.shake=pref.assist=false;front.hidden=true;overlay.hidden=false;state='play';
   const photo=document.createElement('canvas'),a=photo.getContext('2d');
   photo.width=W;photo.height=H;
   window.snap3=()=>{
     render(.017);a.drawImage(cv,0,0,W,H);a.drawImage(hud,0,0,W,H);
     if(display.getContext().getError())throw Error('gl');
     return photo.toDataURL('image/jpeg',.94).split(',')[1]
   };
   window.events3=[];
   window.logContacts=()=>{
    const hit=impacts.hit;
    impacts.hit=function(o,n,m,k,stamp){events3.push([m,o.toArray(),stamp]);return hit.call(this,o,n,m,k,stamp)}
   }
   resetGame('range',{practice:true,seed:41,id:2,cfg:{}});logContacts()
 }""")
 def save(k):
  (out/(k+'.jpg')).write_bytes(base64.b64decode(js('snap3()')))
 for key,cover,kind in [('steel',2,0),('wood',1,0),('cloth',0,0),('armor',0,3),('break',0,3),('weak',0,0),('kill',0,0)]:
  row=js("""([key,cover,type])=>{
   Object.assign(s.lab,{cover,type,cleanHUD:true,id:key==='kill'?10:2});resetLab();
   if(key==='break')enemies[0].gear.body.hp=2;
   advance8(65);input.aim=true;advance8(60);events3.length=0;
   if(key==='weak'||key==='kill')p.pitch=0;
   p.shot=true;advance8(9);
   return [events3,s.crit,s.fatal,s.confirmation?.broken,s.lab.total]
  }""",[key,cover,kind])
  print(key,row,flush=True);save(key)
  if key in ['wood','steel','cloth','armor']:assert row[0][0][0]==key
  if key=='break':assert row[3]
  if key=='weak':assert row[1]
  if key=='kill':assert row[2]
 # Static test camera selected with the same swept material query as live rounds.
 js("""()=>{
   resetGame('classic',{seed:41,practice:true});logContacts();
   window.contact3=(kind)=>{
    const candidates=[];
    for(const b of walls){
      if(b.off||b.car||b.material!==kind&&kind!=='deck'||kind==='deck'&&(!b.floor||b.h!==0))continue;
      for(const side of [-1,1])for(const along of [true,false]){
        const origin=new V(b.x+(along?0:side*(b.w+3)),min(b.h-.2,(b.lo||0)+1.5),b.z+(along?side*(b.d+3):0));
        const dir=new V(along?0:-side,0,along?-side:0);
        if(kind==='deck'){origin.set(2,1.7,12);dir.set(.1,-.68,-1).normalize()}
        const h=materialHit(origin,dir,4,null);
        if(origin.y<1||origin.y>6||!h||h.kind!==kind||h.distance<1.9||abs(origin.x)>58||abs(origin.z)>140||kind==='concrete'&&!indoors(origin))continue;
        if(kind==='glass'&&!h.wall.part)continue;
        candidates.push([origin,dir,indoors(origin),h.wall]);
        if(kind==='deck'||candidates.length>50)break
      }
    }
    const pick=candidates.find(c=>c[2]===(kind==='concrete'))||candidates[0];
    if(!pick)return [false,Array.from(new Set(walls.map(b=>b.material)))];
    const [o,d,inside,wall]=pick;
    s.climate.ids=[kind==='concrete'?6:kind==='deck'?2:0];s.climate.classic=false;s.climate.index=-1;climate.step(.01);
    impacts.clear();events3.length=0;flights.length=0;
    p.eye.copy(o);p.pos.copy(o);p.pos.y-=1.72;p.yaw=atan2(d.x,-d.z);p.pitch=Math.asin(d.y);
    p.aim=1;p.wall=0;p.swayX=p.swayY=0;p.heat=0;shoot();
    for(let i=0;i<11;i++){rounds(.01);impacts.tick(.01)}
    p.aim=0;
    const marks=scene.children.filter(q=>q.geometry?.attributes.atTile&&q.renderOrder===1&&q.visible);
    return [true,events3,inside,s.climate.rain,s.climate.day,!!wall.off,marks.length,o.toArray()]
   }
 }""")
 for key in ['glass','concrete','deck']:
  row=js('contact3',key);print(key,row,flush=True)
  if row[0]:save(key)
