"""Measure repeated user-gesture unlocks on a normal context outside GL timing.
This is JS call latency and context state, not speaker or ear latency."""
import sys,json
from pathlib import Path
from hashlib import sha256
from listen6 import session,root
out=Path(sys.argv[1])
out.mkdir(parents=True)
samples=[]
for n in range(3):
    with session() as (page,js):
        js("""()=>{
          resetGame('range',{id:2,seed:41,practice:true,cfg:{}});
          window.AudioContext=function(){return window.live6=new native6()};
          window.unlocked6=[];
          addEventListener('keydown',()=>{
            const start=performance.now(),prior=!!Sound.stats().state;
            Sound.unlock();
            const stop=performance.now();
            unlocked6.push({prior,call:stop-start,context:live6.state,
             hz:live6.sampleRate,base:live6.baseLatency,clock:live6.currentTime,
             out:live6.outputLatency,stats:Sound.stats()})
          },{capture:true})
        }""")
        for i in range(4):
            page.keyboard.press('F8')
            page.wait_for_function('live6.state==="running"')
            page.wait_for_timeout(120)
        rows=js("unlocked6")
        print(n,[v['call'] for v in rows],flush=True)
        samples.append(rows)
        assert [v['prior'] for v in rows]==[False,True,True,True]
        assert len({v['stats']['buffers'] for v in rows})==1
        assert rows[-1]['clock']>rows[0]['clock']
data={'html':sha256((root/'Skybreak.html').read_bytes()).hexdigest(),'attempts':samples}
(out/'warm.json').write_text(json.dumps(data,ensure_ascii=False,indent=1))
