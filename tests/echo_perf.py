"""Short, fixed-view WebGL comparison. Times include a synchronous pixel readback."""
import sys
from pathlib import Path
from statistics import median
from watchroom import rig, enter, deploy

def sample(source):
    with rig((960,540),auto=False,source=source) as (page,js,_):
        enter(page)
        js(deploy,[5,2])
        js("""()=>{p.safe=600;s.raid.reserve=0;window.face=q=>{
          p.pos.copy(q.pos);p.pos.y=q.floor??q.pos.y;p.pos.z+=1.6;p.ground=true;
          p.vel.set(0,0,0);p.yaw=0;p.pitch=q.floor==null?-.58:-.37;advance8(6);
          input.use=true;advance8(125);input.use=false
        }}""")
        for target,check in [('s.mission.objects[0]','s.mission.active'),('s.raid.pads[0]','s.raid.holding')]:
            js('face('+target+')')
            assert js('!!'+check)
            draw="""n=>{const gl=display.getContext(),pixel=new Uint8Array(4),values=[];
              for(let i=0;i<n;i++){
                advance8(4);const begin=performance.now();render(.016);
                gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
                values.push(performance.now()-begin)
              }
              return values}"""
            js(draw,4)
            times=[js(draw,7) for _ in range(3)]
            all_ms=sorted(sum(times,[]))
            print(target,'median',round(median(all_ms),2),'p95',round(all_ms[-2],2),
                  'batches',[round(median(x),1) for x in times],flush=True)

if __name__=='__main__':
    sample(Path(sys.argv[1]) if len(sys.argv)>1 else None)
