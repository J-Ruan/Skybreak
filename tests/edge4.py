"""Extra lifecycle, objective cue, door, weather and economy probes on the actual build."""
from rig8 import rig,root
from pathlib import Path
import json,hashlib,sys
out=Path(sys.argv[1]);out.mkdir(exist_ok=True,parents=True)
with rig((640,360)) as (page,js,_):
 js(Path(__file__).with_name('fixtures4.js').read_text())
 data={'html':hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest()}
 def test(name,code):
  data[name]=js("()=>{closeModal();state='play';"+code+"}")
  print('PASS',name,flush=True)
  (out/'edge.json').write_text(json.dumps(data,ensure_ascii=False,indent=1))
 test('cue',"""
 const cases=[];
 for(const site of [0,1])for(const manual of [false,true]){
   const m=boot4(43),b=signal4(m,site,27);
   keep4(m,[m.me,m.players[5],m.players[6]]);
   place4(m.me,b.pos.clone().add(point9(0,1)),PI);
   place4(m.players[5],b.pos.clone().add(point9(0,-7)),PI);
   place4(m.players[6],b.pos.clone().add(point9(0,-26)),PI);
   input.use=manual;step4(1);
   check4(!!m.players[5].checkSignal===manual&&!m.players[6].checkSignal,'radius');
   step4(12);
   const a=m.players[5];check4(!a.focus,'not granted sight');
   cases.push({site,manual,log:log4,role:a.assignment,goal:a.goal?.toArray()})
 }
 return cases
 """)
 test('drop',"""
 const m=boot4(41);kill4(m.me);step4(1);
 const owner=m.bomb.lock?.id;check4(m.bomb.state==='drop'&&owner===0,'death drop');
 for(let i=0;i<600&&!m.bomb.owner;i++)step4(1);
 check4(m.bomb.owner?.id,'replacement');
 return {owner,pickup:m.bomb.owner.id,log:log4}
 """)
 test('expiry',"""
 const m=defense4(1,2,26,true);step4(1);
 m.command(0);step4(25);
 check4(m.bomb.lead?.assignment==='disarm','urgent');
 const urgent=[m.radio,m.bomb.lead.assignment];
 const a=boot4(43),v=a.players[1];
 a.command(2);step4(1110);check4(!a.order,'expires');
 return {urgent,after:v.assignment,radio:a.radio}
 """)
 test('budget',"""
 resetGame('defuse',{practice:true,seed:41,n:10});const m=s.match;
 const cash=[m.me.cash];check4(m.deadline===15&&!m.buy(1)&&m.buy(8),'budget');
 cash.push(m.me.cash);check4(m.buy(14)&&m.me.cash===800,'refund');
 step4(1500);check4(m.live&&abs(m.deadline-s.time-90)<1e-6&&!m.buy(8),'timers');
 const snapshots=[];
 while(!m.ends){
   if(m.phase==='buy')m.skip();
   if(m.live){
     const side=m.round%2;
     for(const v of m.players)if(v.side===side)kill4(v);
     step4(1);snapshots.push([m.round,m.attack,...m.score,m.me.cash,m.me.loss,m.history.at(-1)]);
   }else step4(1)
 }
 check4(m.round===10&&m.result==='平局'&&m.score[0]===5&&m.score[1]===5,'tie');
 return {cash,snapshots,result:m.result}
 """)
 test('visibility',"""
 const results=[];
 for(const weather of [0,5,7]){
   resetGame('raid',{id:uniqueId(),seed:49,load:[],practice:true,contract:2,weather});
   advance8(50);
   results.push([weather,s.climate.visibility,climate.sight(point9(5,-6,1.7),point9(5,49,1.7),62),enemies.map(e=>[e.ai?.visible,e.ai?.mode])]);
 }
 check4(results[1][2]<results[0][2]&&results[2][2]<results[0][2],'visibility');
 return results
 """)
 test('paths',"""
 const rows=[];
 for(const site of [0,1]){
   const m=defense4(site,2,27,true),u=m.players[1];
   place4(u,m.bomb.pos.clone().add(point9(0,-5)));
   input.use=true;p.ground=false;p.pos.y=2.5;step4(1);
   check4(!m.bomb.task,'air');
   input.use=false;step4(4);place4(m.me,m.bomb.pos.clone().add(point9(0,-1)));
   p.ground=true;input.use=input.fire=true;step4(1);check4(!m.bomb.task,'fire');
   input.fire=false;p.reload=.5;step4(1);check4(!m.bomb.task,'reload');
   input.use=false;
   const b=m.bomb,d=m.world.solid(b.pos.x,b.pos.z-.5,2,.15,2.8);
   p.reload=0;input.use=true;step4(1);check4(!b.task,'blocked');
   d.off=true;navVersion++;step4(1);check4(b.task?.u===m.me,'clear');
   rows.push({site,log:log4})
 }
 return rows
 """)
 # Real frame and forced-GC samples separate the cache from transient JS allocation.
 cdp=page.context.new_cdp_session(page)
 mem=[]
 for i in range(8):
  rec=js("""seed=>{const m=boot4(seed);step4(30);render(.016);leaveField();const d=display.info.memory;
  return [d.geometries,d.textures,display.info.programs.length,enemies.length,flights.length,document.querySelectorAll('#commands9').length]}""",301+i)
  cdp.send('HeapProfiler.collectGarbage')
  mem.append(rec+[cdp.send('Runtime.getHeapUsage')['usedSize']])
 data['shortGc']=mem
 (out/'edge.json').write_text(json.dumps(data,ensure_ascii=False,indent=1))
 print(mem)
