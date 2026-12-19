"""Compare the complete GL color buffer with the pre-culling game on the same browser."""
import hashlib,json,sys,subprocess
from pathlib import Path
from rig8 import rig,root
out=Path(sys.argv[1])
out.mkdir(parents=True)
old=out/'previous.html'
old.write_bytes(subprocess.check_output(['git','show','a8a1c56:dist/Skybreak.html']))
def sample(path):
    with rig((480,270),source=path,auto=False) as (page,js,_):
        page.add_init_script("let rng=41;Math.random=()=>((rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296)")
        page.reload()
        page.keyboard.press('Enter')
        page.wait_for_selector('#introGate',state='detached')
        data=js("""async()=>{
          pref.mute=true;pref.quality='low';pref.shake=pref.assist=false;
          await manifest.refresh();await prepare();resize();front.hidden=true;overlay.hidden=false;state='play';
          resetGame('team',{id:4,cfg:{},mod:false,practice:true,n:10,seed:41});
          const gl=display.getContext(),stats=display.info,results=[];
          stats.autoReset=false;advance8(180);
          for(let i=0;i<16;i++){
            const tier=['high','low','ultra','auto'][i-12]||'low';
            if(tier!==pref.quality){pref.quality=tier;resize()}
            p.yaw=i*PI/6;p.pitch=[0,-.12,.17][i%3];
            input.aim=i%2===0;advance8(12);
            stats.reset();render(.12);
            const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,buf=new Uint8Array(w*h*4);
            gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,buf);
            if(gl.getError()||gl.isContextLost()||!buf.some(v=>v))throw Error('readback');
            const hash=await crypto.subtle.digest('SHA-256',buf);
            results.push({tier,w,h,eye:p.eye.toArray(),yaw:p.yaw,aim:p.aim,triangles:stats.render.triangles,
              hash:Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')})
          }
          return results
        }""")
        return {'html':hashlib.sha256(path.read_bytes()).hexdigest(),'frames':data}
pair={'before':sample(old),'after':sample(root/'Skybreak.html')}
(out/'compare.json').write_text(json.dumps(pair,indent=2)+'\n')
reduced=0
for i,(a,b) in enumerate(zip(pair['before']['frames'],pair['after']['frames'])):
    print(i,a['tier'],a['triangles'],b['triangles'],a['hash']==b['hash'])
    assert all(a[k]==b[k] for k in a if k!='triangles'),(a,b)
    assert b['triangles']<=a['triangles']
    if a['tier'] in ['high','ultra']:assert b['triangles']==a['triangles']
    reduced+=int(b['triangles']<a['triangles'])
assert reduced>=10
