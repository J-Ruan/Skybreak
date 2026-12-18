from rig8 import rig
from collections import Counter
import json
with rig() as (_,js,snap):
 js("pref.mute=true")
 print('verdict',js("""()=>{
 const table=[[0,0,0,10,10,9.999,5],[0,1,1,10,11,9.999,-1],[0,1,1,10,10,10,0],[1,0,1,10,9,10,null],[1,0,1,10,11,9.999,4],[1,0,1,10,11,10,3],[1,0,0,10,10,10,2],[0,0,1,10,10,10,1]];
 for(let a of table){let v=a.pop();if(verdict9(...a)!==v)throw Error(a)}
 return table.length
 }"""))
 stats=Counter()
 for seed in range(20):
  r=js("""seed=>{
    state='play';resetGame('defuse',{seed});
    const m=s.match,b=m.bomb,first=m.attack;
    if(m.buy(9)||!m.buy(8)||m.me.cash!==100||!m.buy(14)||m.me.cash!==800)throw Error('shop');
    if(m.hit(m.me,null,200,'腿部',null,'环境')||m.me.dead)throw Error('safe');
    for(let i=0;i<150000&&!m.ends;i++){
      if(m.me===m.bomb.owner&&m.live)m.drop(m.me);
      // Alternate passive player and an early casualty fixture for autonomous AI.
      if(seed%2&&m.live&&!m.me.dead&&s.time-m.go>=2)m.hit(m.me,null,150,'胸部',null,'坠落');
      tick(.01);
      if(m.bodies.length!==10||m.players.some(u=>u.life!==m.round))throw Error('life')
    }
    if(!m.ends||m.history.length>10||m.history.some(([a],i)=>a!==(first^+(i>=4&&i<8||i===9))))throw Error('sides');
    const data=[seed,m.result,m.history,m.events];home();return data
  }""",seed)
  print(json.dumps(r,ensure_ascii=False),flush=True)
  for a,b,c,sec,*_ in r[2]:
   stats.update({'rounds':1,'attack':int(a==b),'seconds':sec,'why'+str(c):1})
 print('summary',stats,flush=True)
 assert stats['why3']+stats['why4'] and stats['why4'] and stats['why2']
 print('PASS')
