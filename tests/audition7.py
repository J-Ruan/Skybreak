"""Real graph with offline clock. Stereo feet, radio, mute and cancel. No normalization."""
from listen6 import session,save,pcm,levels
from pathlib import Path
import sys
out=Path(sys.argv[1]);out.mkdir(parents=True)
with session() as (t,js):
 data=js("""async()=>{
   const ac=listen6(7.2);
   const seq=['left','right','voice','muted','stop'];
   const pa=seq.map((_,i)=>ac.suspend(i*1.2+.1));
   const done=ac.startRendering();
   const rows=[];
   for(const [i,k] of seq.entries()){
     await pa[i];
     if(k==='muted')Sound.set(0,0,0);else Sound.set(.85,0,.85);
     const trigger=ac.currentTime;
     const label=Sound.preview(i<2?k:'voice');
     await ac.resume();
     const text=await label;
     if(k==='stop')Sound.stopPreview();
     rows.push({k,text,trigger,time:ac.currentTime,live:Sound.audition(),stats:Sound.stats()})
   }
   window.audio6=await done;
   return {hz:48000,rows,events:events6}
 }""")
 a=pcm(js)
 rows=data['rows']
 for i,r in enumerate(rows):
  r['output']=levels(a[i*57600+4800:(i+1)*57600+4800])
  # Keep the entire window, including the quantized suspend point and
  # compressor lookahead. Report first 20 ms and steady output separately.
  start=round(r['trigger']*48000)
  r['transition']=levels(a[start:start+960])
  r['steady']=levels(a[start+960:(i+1)*57600+4800])
  print(r['k'],r['text'],r['output'])
 save(out/'audition',data,a)
 assert not data['events']
 for i in [0,1]:
  e=rows[i]['output']['rms'];assert e[i]>5*e[1-i]>0
 assert rows[2]['output']['peak']>.01
 assert not rows[3]['live'] and '静音' in rows[3]['text']
 assert all(r['steady']['peak']<.00032 for r in rows[3:])
