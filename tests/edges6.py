"""Held F/G, touch, burden crossings, pulse snapshot. Controlled anonymous fixtures."""
import json,hashlib,sys
from pathlib import Path
from rig8 import rig,root
out=Path(sys.argv[1])
out.mkdir(parents=True)
data={'html':hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest()}
def save():
 (out/'edges.json').write_text(json.dumps(data,ensure_ascii=False,indent=1))
with rig((844,390),touch=True) as (page,js,_):
 js(Path('tests/fixtures4.js').read_text())
 js("""()=>{
  window.log4=[];pref.mute=true;pref.shake=false;front.hidden=true;overlay.hidden=false;state='play';
  document.body.classList.add('touch');
  window.room6=()=>{
    resetGame('royale',{practice:true,n:32,seed:73,weather:0});
    const m=s.match,d=m.world.doors[1],b=d.b;
    keep4(m,[m.me,m.players[1],m.players[2]]);
    for(const u of m.players.slice(0,2)){u.air=0;u.actor.hidden=false}
    place4(m.me,point9(b.x,b.z+1.65),PI);p.ground=true;
    place4(m.players[1],point9(b.x,b.z+.65));kill4(m.players[1]);
    window.d6=d;window.q6=m.sites.at(-1);
    m.check=0;step4(1);render(.016)
  };
  window.read6=()=>{
   const m=s.match;
   return {time:s.time,open:!!d6.b.off,target:m.near?.kind||(m.door?'gate':'none'),bag:reserveOf('light'),
   items:q6.items.map(o=>[o.key,o.n]),msg:s.msg,pitch:p.pitch,kg:G.kg}
  }
 }""")
 cdp=page.context.new_cdp_session(page)
 def touch(down):
  box=page.locator('#commands9 [data-key=KeyF]').bounding_box()
  cdp.send('Input.dispatchTouchEvent',dict(type='touchStart' if down else 'touchEnd',touchPoints=[dict(x=box['x']+11,y=box['y']+10)] if down else []))
 if '--unit' in sys.argv:js('room6()')
 for method in ([] if '--unit' in sys.argv else ['keyboard','touch']):
  js('room6()')
  rows=data[method]=[]
  def state(tag):
   r=js('read6()');rows.append([tag,r]);save();return r
  def press():
   if method=='touch':touch(True)
   else:page.keyboard.down('f')
   js('step4(7)')
   a=state('held')
   if method=='touch':touch(False)
   else:page.keyboard.up('f')
   js('step4(2)')
   return a
  def cycle():
   if method=='touch':page.locator('#commands9 [data-key=KeyG]').tap()
   else:page.keyboard.press('g')
   js('step4(1)')
  start=state('start')
  assert start['target']=='gate'
  cycle()
  assert state('G')['target']=='遗物'
  r=press()
  assert not r['open'] and r['bag']==start['bag']+12
  r=press()
  assert r['open'] and r['items']==[['w14',1]]
  js("s.match.players[2].air=0;place4(s.match.players[2],point9(d6.b.x,d6.b.z))")
  assert press()['open']
  js("place4(s.match.players[2],point9(0,0,136));Object.assign(fleet.cars[0],{x:d6.b.x,z:d6.b.z})")
  assert press()['open']
  js("Object.assign(fleet.cars[0],{x:140,z:110})")
  assert not press()['open']
  js("p.pitch=-1.05;step4(1)")
  assert state('look down')['target']=='遗物'
  assert not press()['open']
  js("""()=>{G.slots.body=makeItem('v5');G.slots.main=makeItem('w2');
   const empty=makeItem('w0');empty.rounds=0;
   q6.items.push(makeItem('v1'),empty,makeItem('aid'));refreshGear();step4(1)}""")
  page.keyboard.press('b')
  page.locator('[data-do=keep9]').click()
  assert js("G.slots.main.key==='w2'&&G.slots.body.key==='v5'&&q6.items.some(o=>o.key==='w0')&&G.bag.some(o=>o?.key==='aid')")
  state('keep')
  js("""()=>{G.bag.fill(null);for(let i=0;i<18;i++)G.bag[i]=makeItem('dot');
   q6.items=q6.items.filter(o=>!o.mods);q6.items.push(makeItem('aid'));refreshGear();step4(2)}""")
  assert not press()['open']
  cycle()
  assert press()['open']
  js('render(.016)')
  page.screenshot(path=str(out/(method+'.jpg')),quality=92)
 save()
 data['weight']=js("""()=>{
  const m=s.match,u=m.players[1],rows=[];
  u.dead=false;u.air=0;u.actor.hidden=false;u.actor.hp=u.hp=100;
  for(const cut of [16,24,32,12]){
   u.slots={side:makeItem('w14')};u.bag=Array(18).fill(null);
   u.mag=u.slots.side.rounds=2;u.weapon=14;u.stock=0;u.stats=derive(14,{});
   u.bag[0]=makeItem('case');
   let extra=round((cut+.5-burden('kg',u.bag,u.slots))/.017);
   for(let i=1;extra>0;i++){const n=min(150,extra);u.bag[i]=makeItem('rifle',n);extra-=n}
   m.weigh(u);u.plan=u.checkRoute=222;u.zoneEta=10;
   const read=()=>[u.kg,burden('kg',u.bag,u.slots),u.drag,u.weapon,u.mag,u.zoneEta,u.plan,u.checkRoute];
   const before=read();
   u.hp=u.actor.hp=30;u.heal=s.time+.2;u.healing=0;u.focus=m.me;u.memory=u.pos.clone();u.expire=s.time+3;
   m.goal(u,()=>.5);check4(!u.heal&&u.kg===before[0],'cancel');
   u.focus=u.memory=null;u.expire=0;u.heal=s.time;u.healing=0;u.plan=u.checkRoute=222;
   m.rules(.01);const after=read();
   const orig=point9(-68,-20);
   place4(u,orig);u.plan=u.sense=Infinity;u.focus=u.memory=null;u.version=navVersion;u.urgent=false;u.hold=0;
   u.path=[point9(-68,-10)];think9(m,u,.05);
   rows.push({cut,before,after,distance:range(u.pos,orig)})
  }
  return rows
 }""")
 save()
 for r in data['weight']:
  a,b=r['before'],r['after']
  assert a[0]==a[1] and b[0]==b[1] and a[3:5]==b[3:5] and abs(r['distance']-.05*4.48*b[2])<1e-6,r
  if r['cut']>12:assert a[2]<b[2] and b[-2:]==[0,0] and b[5]<10,r
 data['heard']=js("""()=>{
  const rows=[];
  for(const rain of [0,1])for(const open of [false,true]){
   const m=boot4(),d=m.world.doors[0],u=m.players[5],b=d.b;
   keep4(m,[u,m.me]);place4(m.me,point9(b.x,b.z-2));place4(u,point9(b.x,b.z+2),0);
   if(open)m.world.action(d);
   s.climate.rain=rain;
   sound9(m,m.me,m.me.pos,5,'step');
   const a=m.me.pulse;
   m.world.action(d);s.climate.rain=1-rain;place4(m.me,point9(-50,45));
   s.time+=.55;u.sense=0;sense9(m,u,()=>0);u.sense=0;sense9(m,u,()=>0);
   rows.push({rain,open,emit:a.pos.toArray(),stored:u.memory?.toArray(),muffle:!!a.muffled,heard:log4.filter(x=>x[1]==='heard').length})
  }
  return rows
 }""")
 save()
 for r in data['heard']:
  assert r['heard']==1-r['rain'] and (r['rain'] or (r['emit']==r['stored'] and r['open']!=r['muffle'])),r
 print('PASS gate, selection, held input, blockers, equipment, burden, motion, rain and shutter snapshots')
