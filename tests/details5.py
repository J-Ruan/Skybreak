"""Controlled game footage. Both sides use the same setup, optics and time base."""
from rig8 import rig,root
from pathlib import Path
import base64,hashlib,json,sys
out=Path(sys.argv[1]);out.mkdir(parents=True)
for label,html in [('before',Path(sys.argv[2])),('after',root/'Skybreak.html')]:
 with rig((640,360),source=html) as (t,js,_):
  for k in ['fixtures4','pilot5']:js(Path('tests/'+k+'.js').read_text())
  dest=out/label;dest.mkdir()
  data={'html':hashlib.sha256(html.read_bytes()).hexdigest()}
  js("""()=>{
    const c=document.createElement('canvas'),a=c.getContext('2d');c.width=W;c.height=H;
    window.capture5=()=>{
      render(.2);a.drawImage(cv,0,0,W,H);a.drawImage(hud,0,0,W,H);
      const m=s.match,u=m.players[1];
      if(display.getContext().getError())throw Error('GL');
      return [[s.time,p.pos.toArray(),p.hp,u.pos.toArray(),u.weapon,u.mag,u.intent,u.slots.body?.hp,m.near?.label,s.climate.rain],c.toDataURL('image/jpeg',.94).split(',')[1]]
    }
  }""")
  def snap(name):
   row,raw=js('capture5()');track=data.setdefault(name,[])
   (dest/(name+f'{len(track):03d}.jpg')).write_bytes(base64.b64decode(raw));track.append(row)
  js("""()=>{
    const m=fresh5('royale',{seed:41,n:16}),u=m.players[1],v=m.players[2];
    keep4(m,[u,v,m.me]);
    for(const o of [m.me,u,v]){o.air=0;o.actor.hidden=false}
    place4(m.me,point9(-68,43),PI);place4(u,point9(-68,31));place4(v,point9(-68,30));p.ground=true;
    v.slots.main=makeItem('w7');v.slots.main.rounds=0;kill4(v);
    const q=m.sites.at(-1);
    sense9(m,u,()=>.5);s.time+=.7;
    if(!u.focus||!m.take(u,q))throw Error('remains');
    const add=flights.push;window.debitLog5=[];
    flights.push=function(f){debitLog5.push([s.time,f.shot.mode,f.shot.gun.id,f.vel.length()]);return add.call(this,f)}
  }""")
  snap('debit')
  for j in range(7):
   js('step4(20)');snap('debit')
  data['shots']=js('debitLog5')
  print(label,len(data['shots']),data['shots'][:1],flush=True)
  if label=='after':
   js("""()=>{
    const m=fresh5('royale',{seed:41,n:16}),u=m.players[1],r=m.world.rooms[1];
    keep4(m,[m.me,u,m.players[2]]);
    m.me.air=u.air=0;u.actor.hidden=false;
    place4(u,r.entry);m.take(u,m.sites.find(q=>q.zone===1&&q.slot===0));
    place4(u,point9(r.x+5,r.z+17),PI);place4(m.me,point9(-68,8));kill4(m.me);m.observe=1;
    window.audit5=[];m.audit=(e,a,...v)=>{if(a.id===1)audit5.push([s.time,e,...v])}
   }""")
   for k in range(33):
    js('step4(20)');snap('climb')
   data['ai']=js('audit5');print(data['ai'][:6],flush=True)
   js("""()=>{
    const m=fresh5('royale',{seed:41,n:16}),q=m.sites[0];
    keep4(m,[m.me,m.players[1]]);m.me.air=0;p.ground=true;
    place4(m.me,q.pos.clone().add(point9(0,2.4)),PI);p.pitch=-.47;
    G.slots.main=makeItem('w2');G.active='main';refreshGear();step4(2)
   }""")
   snap('seal')
   js("key9('KeyB');action9('keep9');step4(2)");snap('seal')
   js("step4(2);s.match.take(s.match.players[1],s.match.sites[0])") # Out of reach must fail.
   js("()=>{const m=s.match,u=m.players[1];u.air=0;place4(u,m.sites[0].pos.clone().add(point9(-1,0)));m.take(u,m.sites[0]);step4(15)}")
   snap('seal')
   for q,weather in [('low',0),('high',2)]:
    js("""([quality,weather])=>{
      pref.quality=quality;resize();const m=fresh5('royale',{n:16,seed:41,weather});
      keep4(m,[m.me,m.players[1]]);m.me.air=0;p.ground=true;place4(m.me,point9(138,-110),PI/2);p.pitch=-.11;input.forward=true
    }""",[q,weather])
    for i in range(14):js('step4(20)');snap(q)
  (dest/'data.json').write_text(json.dumps(data,ensure_ascii=False))
