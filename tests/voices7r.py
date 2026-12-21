"""Check pre/post audio routing with an identical offline clock and all weapon IDs.
Keep floating point residuals and source events. No normalisation."""
from pathlib import Path
import sys,json,numpy as np
from listen6 import session,root,pcm,save,levels
out=Path(sys.argv[1]);out.mkdir(parents=True)
info={}
for tag,path in [('old',Path(sys.argv[2])),('new',root/'Skybreak.html')]:
 with session(path) as (t,js):
  result=js("""async()=>{
    resetGame('royale',{practice:true,n:32,seed:41,weather:2});
    const m=s.match;listen6(6,48000,.85,.48,.85);
    p.eye.set(-60,20,0);p.yaw=0;
    for(const u of m.players)m.gun(u,u.id%15);
    return slots6(54,.1,i=>{
      s.time=ac6.currentTime;
      if(i===42)Sound.set(0,0,0);
      if(i===46)Sound.set(.85,.48,.85,'night');
      if(i===53){Sound.quiet();return {}}
      Sound.tick(.03,true,3,1,true,.21);
      const fire=(u,local)=>{
        const pos=p.eye.clone();pos.x+=(u.id%2?1:-1)*(u.id+2);
        Sound.fire({gun:u.stats,mode:u.weapon,attack:attackOf(u)},pos,u,local)
      };
      if(i<30||i>=46)fire(m.players[i%15],true);
      else if(i%3===0)for(let j=31;j>=0;j--)fire(m.players[j],j===0);
      if(i===9||i===37||i===49)Sound.say('close','zone',8);
      return {voices:Sound.stats().live}
    })
  }""")
  audio=pcm(js)
  save(out/tag,result,audio,path)
  if tag=='old':old=result;reference=audio
  else:
   residual=audio.astype(float)-reference
   info=dict(sameEvents=old['events']==result['events'],eventCount=[len(x['events']) for x in [old,result]],
    sameActions=old['actions']==result['actions'],residual=levels(residual),rmsDb=20*np.log10(max(1e-14,np.sqrt((residual**2).mean()))),
    before=old['levels'],after=result['levels'])
   (out/'delta.json').write_text(json.dumps(info))
print(info)
assert info['sameEvents'] and info['sameActions']
