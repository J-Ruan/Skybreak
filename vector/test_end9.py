"""Passive full run, plus terminal-zone fixtures with the actual damage path."""
from rig9 import *
with rig((1366,768)) as (t,js,snap):
 js("pref.mute=true;front.hidden=true;overlay.hidden=false;state='play';resetGame('royale',{n:32,seed:8});window.m9=s.match;advance8(59500)")
 print('duel',js('[s.time,m9.stage,m9.circle,m9.events.slice(-3),m9.alive().map(u=>u.id)]'),flush=True)
 assert js('m9.me.dead&&m9.alive().length===2&&m9.stage>=4')
 js('m9.follow();tick(.01)')
 shot(t,'final')
 js('m9.follow(true);tick(.01)')
 shot(t,'final-alt')
 js('advance8(500)')
 assert js('m9.ends&&m9.alive().length===1')
 print('end',js('[s.time,m9.events.at(-1),m9.report()]'),flush=True)
 print('ties',js("""()=>{
  home();state='play';resetGame('royale',{n:16,seed:9});const m=s.match;
  advance8(5800);
  if(m.players.some(u=>u.air)||m.me.dead)throw Error('landing');
  const v=fleet.cars[0];p.pos.set(v.x+2.1,0,v.z);p.eye.copy(p.pos);p.eye.y+=1.72;p.ground=true;
  if(!fleet.enter(v))throw Error('driver');
  m.stage=6;m.phase='terminal';m.dps=20;m.next={x:0,z:0,r:0};
  Object.assign(m.circle,{x:p.pos.x+6,z:p.pos.z,r:6});
  m.rules(.01);
  if(p.hp!==100)throw Error('edge');
  m.circle.r=0;
  m.rules(.1);
  if(p.hp!==98||!s.driver)throw Error('health '+p.hp);
  const two=m.alive().slice(0,2);
  for(const u of m.alive())if(!two.includes(u))m.hit(u,null,999,'圈外',null,'圈外');
  m.rules(.01);
  if(m.alive().length!==2)throw Error('roster');
  for(const u of two)u.hp=.1;
  m.rules(.01);
  if(m.result!=='平局'||m.alive().length||s.driver||two.some(u=>u.rank!==1))throw Error('tie '+m.result);
  return [m.result,two.map(u=>u.rank),m.events.slice(-2)]
 }"""))
 print('PASS')
