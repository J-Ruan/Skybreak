"""Direct draw versus isolated optimization. Use identical time, aim, loadout, GL size and poses."""
from rig8 import rig
from pathlib import Path
import hashlib,base64,sys,json
old,new,out=map(Path,sys.argv[1:])
out.mkdir(parents=True)
allrows=[]
for file in (old,new):
 with rig((844,390),True,file) as (t,js,_):
  js("""async()=>{
   let rng=41;Math.random=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296);
   portraits.preload(manifest.data.operator);await portraits.ready();
   lobby.frame(performance.now()+2000)
  }""")
  t.wait_for_function("()=>{lobby.frame(performance.now()+2300);return !!lobby.view?.actor}")
  rows=[]
  for i in range(26):
   data=js("""i=>{
    const gl=display.getContext(),info=display.info,H=lobby.view;
    const a=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
    const start=performance.now();
    info.autoReset=false;info.reset();
    H.paint(i*.11,i<10?-.13:i<14?.8:-.23,i<14?0:i<17?1.76:0,i<18?0:.34,0);
    gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,a);
    const end=performance.now();
    let raw='';for(let k=0;k<a.length;k+=10000)raw+=String.fromCharCode(...a.subarray(k,k+10000));
    return [i,end-start,info.render.calls,info.render.triangles,gl.getError(),H.cam.projectionMatrix.elements,btoa(raw)]
   }""",i)
   raw=base64.b64decode(data.pop());assert data[4]==0 and len(raw)==844*390*4
   data.append(hashlib.sha256(raw).hexdigest());rows.append(data)
   print(*data[:5],data[-1][:10],flush=True)
  allrows.append(rows)
  (out/('new.json' if file==new else 'old.json')).write_text(json.dumps(dict(html=hashlib.sha256(file.read_bytes()).hexdigest(),rows=rows)))
different=[a[0] for a,b in zip(*allrows)if a[5:]!=b[5:]]
print('different',different)
assert not different
