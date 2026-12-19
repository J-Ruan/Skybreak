"""Unmodified game frames at 10 simulation Hz. Source and input logs accompany the encodes."""
from rig8 import rig,root
import sys,base64,hashlib,json,subprocess
from pathlib import Path
sys.path.insert(0,str(root.parent/'docs/handoff/beta-4'))
from retake import SCENARIO
out=Path(sys.argv[1]);out.mkdir(exist_ok=True,parents=True)
old=out/'base.html'
old.write_bytes(subprocess.check_output(['git','show','2e6f6ef:dist/Skybreak.html'],cwd=root))
grid=SCENARIO.split('  const start=')[0]+'m.observe=defend.find(v=>v.side===0)?.id||0;return m.attack}'
shots=[
 ('duel',16,"("+grid+")([41,0,1,10,false])",{}),
 ('relay',35,'defense4(1,3,20);s.match.observe=2',{13:'kill4(s.match.players[1])'}),
 ('orders',38,'attack4(0)',{0:'5+',1:'5-',4:'4+',5:'4-',6:'f+',36:'f-',37:'d+'}),
 ('team',32,"""resetGame('team',{id:2,practice:true,seed:41});{
   const t=s.team,q=t.players[1].actor,e=t.players[2].actor;
   p.pos.copy(q.pos);p.pos.y=q.base;p.pos.x-=3;p.yaw=PI/2;
   q.ammo=0;q.reload=.001;e.pos.copy(q.pos).add(point9(1,-1));
   q.memory=e.memory=q.pos.clone().add(point9(12,2));q.expire=e.expire=s.time+2
 }""",{}),
 ('gate',25,"""boot4(41);{const m=s.match;keep4(m,[m.me,m.players[5]]);
 place4(m.me,point9(27,8.5),PI);place4(m.players[5],point9(27,1),0)}""",
  {6:'s.match.world.action(s.match.world.doors[0])',12:'s.match.world.action(s.match.world.doors[0])'}),
 ('control',35,"defense4(0,3,22,true)",{0:'f+',10:'f-',24:'f+',32:'f-',33:'a+'}),
 ('hands',38,"resetGame('range',{id:0,cfg:{},seed:41,practice:true});advance8(65);p.shot=true;advance8(15);", {0:'r+',1:'r-'}),
 ('belt',58,"resetGame('range',{id:4,cfg:{},seed:41,practice:true});advance8(65);p.shot=true;advance8(15);", {0:'r+',1:'r-'})]
if 'extra' in sys.argv:
 shots=[
  ('screen',23,"""boot4(41);{const m=s.match;keep4(m,[m.me,m.players[5]]);
    const a=portDamage.list.find(x=>x.type===1);
    place4(m.me,point9(a.x,a.z+3.5),PI);place4(m.players[5],point9(a.x,a.z-4),0)}""",
    {8:"portDamage.hit(portDamage.list.find(x=>x.type===1),10000)"}),
  ('track',28,"""resetGame('team',{id:2,practice:true,seed:41});{
   const t=s.team,a=t.players[1].actor,v=t.players[5].actor,nav=a.ai.nav;
   const q=nav.nearest(point9(-30,-6),0,4);
   let b,h;
   outer:for(let x=-23;x<-8;x++)for(let z=-14;z<10;z++){
     const u=nav.nearest(point9(x,z),0,2),eye=q.clone().add(point9(0,0,1.22));
     if(!u||!clearLine(eye,u.clone().add(point9(0,0,1.22))))continue;
     for(const k of [4,-4,6,-6]){
       const o=nav.nearest(point9(x,z+k),0,2);
       if(o&&!clearLine(eye,o.clone().add(point9(0,0,1.22)))){b=u;h=o;break outer}
     }
   }
   if(!b)throw Error('team occlusion setup');
   for(const u of t.players)if(![0,1,5].includes(u.id)){u.dead=true;u.wait=5;u.actor.hp=0;u.actor.hidden=true;u.actor.model.visible=false}
   window.at4=(e,o)=>{e.base=o.y;e.pos.copy(o);e.pos.y+=1.22};
   window.hide4=()=>at4(v,h);
   at4(a,q);at4(v,b);a.facing=atan2(b.x-q.x,b.z-q.z);
   p.pos.copy(q).add(point9(-3,0));p.yaw=atan2(q.x-p.pos.x,p.pos.z-q.z)
  }""",{3:'hide4()'}),
  ('aidA',38,"attack4(0);s.match.drop(s.match.me);place4(s.match.players[1],p.pos.clone().add(point9(1,0)));p.yaw=PI/2",{}),
  ('aidB',38,"attack4(1);s.match.drop(s.match.me);place4(s.match.players[1],p.pos.clone().add(point9(1,0)));p.yaw=PI/2",{}),
  ('silentL',18,"""boot4();{const m=s.match;keep4(m,[m.me,m.players[1],m.players[5]]);
  place4(m.me,point9(27,11),PI);place4(m.players[1],point9(27,8),PI);place4(m.players[5],point9(27,2))}""",
  {2:"place4(s.match.players[5],point9(26.4,2))"}),
  ('silentR',18,"""boot4();{const m=s.match;keep4(m,[m.me,m.players[1],m.players[5]]);
  place4(m.me,point9(27,11),PI);place4(m.players[1],point9(27,8),PI);place4(m.players[5],point9(27,2))}""",
  {2:"place4(s.match.players[5],point9(27.6,2))"})]
for side,path in [('before',old),('after',root/'Skybreak.html')]:
 if len(sys.argv)>2 and side not in sys.argv[2:]:continue
 dst=out/side;dst.mkdir(exist_ok=True)
 with rig((640,360),source=path,auto=False) as (t,js,_):
  t.add_init_script('let rng4=41;Math.random=()=>((rng4=Math.imul(1664525,rng4)+1013904223>>>0)/4294967296)')
  t.reload();t.keyboard.press('Enter');t.wait_for_selector('#introGate',state='detached')
  js("async()=>{pref.mute=true;pref.quality='low';pref.shake=false;await manifest.refresh();await prepare();resize();front.hidden=true;overlay.hidden=false;state='play'}")
  js(Path(__file__).with_name('fixtures4.js').read_text())
  js("""()=>{
   const c=document.createElement('canvas'),a=c.getContext('2d');c.width=W;c.height=H;
   window.photo4=()=>{
     advance8(10);render(.1);
     a.drawImage(cv,0,0,W,H);a.drawImage(hud,0,0,W,H);
     if(display.getContext().getError()||state!=='play')throw Error('capture');
     const m=s.match,t=s.team,b=m?.bomb;
     return [s.time,p.pos.toArray(),p.reload,m?.observe,b?.task?.u.id,b?.state,m?.order?.id,m?.history[0]?.[2],
      (m||t)?.players.filter(v=>!v.dead).map(u=>[u.id,u.actor.pos.toArray(),u.hp,u.assignment||u.actor.ai?.intent,u.actor.ai?.support,u.mag??u.actor.ammo,u.actor.target?.player.id,u.actor.memory?.toArray()]),
      c.toDataURL('image/jpeg',.92).split(',')[1]]
   }
  }""")
  data={'html':hashlib.sha256(path.read_bytes()).hexdigest(),'shots':{}}
  for name,n,init,keys in shots:
   if side=='before' and name in ['hands','belt']:continue
   print(side,name,flush=True)
   js('()=>{'+init+'}')
   rows=[];data['shots'][name]={'events':keys,'frames':rows}
   for i in range(n):
    event=keys.get(i)
    if event:
     if event.endswith('+'):t.keyboard.down(event[0])
     elif event.endswith('-'):t.keyboard.up(event[0])
     else:js(event)
    frame=js('photo4()')
    (dst/f'{name}{i:03}.jpg').write_bytes(base64.b64decode(frame.pop()))
    rows.append(frame)
   for key in ['f','d','a','r']:t.keyboard.up(key)
   (dst/'index.json').write_text(json.dumps(data,ensure_ascii=False))
