"""Same clock and same actions in four presentations. End-to-end seeded survival."""
from listen6 import session,save
from pathlib import Path
import sys,json,hashlib
out=Path(sys.argv[1]);out.mkdir(parents=True)
sources=Path('tests/survive5.js').read_text()
# Keep all normal pilot steering. Add just observers on fire, routes,
# damage and transfers, and a stress-only parallel sound of real shots.
source=sources.replace('  const stamp=',"""  pref.mute=which6==='mute';
  const stamp=""").replace("if(['seek'", """if(['path','clue','heard','inspect','death','acquire','blocked','lost'].includes(e))
      trace6.push([s.time,e,a.id,a.life,a.weapon,a.hp,a.drag,a.pos.toArray(),...args]);
    if(['seek'""")
ref=None
for mode in ['audio','mute','none','pressure']:
 with session() as (page,js):
  if '--live' in sys.argv:js('()=>{window.AudioContext=window.native6}')
  js(Path('tests/pilot5.js').read_text())
  js("""mode=>{
    window.which6=mode;
    if(mode!=='none'){
      if(window.AudioContext){Sound.set(.85,0,.85);Sound.unlock()}else listen6(2);if(mode==='mute')Sound.set(0,0,0)
    }
    window.trace6=[];
    const push=flights.push;
    flights.push=function(f){
       const a=f.shot.attack;
       trace6.push([s.time,'launch',a?.id,a?.life,f.shot.mode,f.vel.toArray(),f.pos.toArray()]);
       if(mode==='pressure'&&f.tracer){
         for(let j=0;j<8;j++)Sound.fire({...f.shot},f.pos,a)
       }
       return push.call(this,f)
    };
    const strike=rounds;
    rounds=function(dt){
      const before=flights.length;
      strike(dt);
      if(flights.length!==before)trace6.push([s.time,'resolve',before,flights.length,s.match.players.map(u=>[u.id,u.hp,u.damage,u.weapon,u.mag,u.kg])])
    }
  }""",mode)
  result=js(source,[1,16,True,43,True])
  result['trace6']=js('trace6')
  result=json.loads(json.dumps(result),parse_constant=str)
  assert result['ending'] and any(x[1]=='launch' for x in result['trace6'])
  record=dict(mode=mode,stats=js('Sound.stats()'),size=len(result['trace6']),digest=hashlib.sha256(json.dumps(result,sort_keys=True).encode()).hexdigest())
  if ref is None:ref=result;record['simulation']=result
  else:
   record['delta']=[k for k in ref if result.get(k)!=ref[k]]
   if record['delta']:record['simulation']=result
  save(out/mode,record)
  print(mode,record['digest'],record['stats'],flush=True)
  assert result==ref
