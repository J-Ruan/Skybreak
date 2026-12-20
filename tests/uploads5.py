"""Full-buffer equivalence and actual WebGL element-buffer traffic. Outside the performance runs."""
import json,sys,hashlib
from pathlib import Path
from rig8 import rig
out,prev,trial=map(Path,sys.argv[1:4])
out.mkdir(parents=True)
setup=Path('tests/cost5.py').read_text().split('meta=js("""')[1].split('   let ai=')[0]+"""
 const gl=display.getContext(),put=gl.bufferSubData,info=display.info;
 info.autoReset=false;
 let bytes,calls;
 gl.bufferSubData=function(target,start,src,offset=0,length=0){
    if(target===gl.ELEMENT_ARRAY_BUFFER){
      bytes+=length?length*src.BYTES_PER_ELEMENT:src.byteLength-offset*src.BYTES_PER_ELEMENT;
      calls++
    }
    return put.apply(this,arguments)
 };
 input.fire=input.aim=p.shot=true;
 window.traceUploads=()=>Promise.all(Array.from({length:10},async()=>{
    bytes=calls=0;info.reset();
    advance8(3);render(.03);
    const raw=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
    gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,raw);
    if(gl.getError()||gl.isContextLost()||state!=='play')throw Error('GL');
    const line=[bytes,calls,info.render.calls,info.render.triangles,s.time,s.bullets,m.alive().length];
    const digest=await crypto.subtle.digest('SHA-256',raw);
    return [...line,Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')]
 }))
}"""
for mode in sys.argv[4:] or ['defuse','royale']:
 data={}
 for tag,path in [('before',prev),('after',trial)]:
  with rig((480,270),source=path,auto=False) as (page,js,_):
   page.add_init_script("let rng=41;Math.random=()=>((rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296);")
   page.reload();page.keyboard.press('Enter');page.wait_for_selector('#introGate',state='detached')
   js(setup,mode)
   rows=[]
   for _ in range(15):rows.extend(js('traceUploads()'))
   assert len(rows)==150 and len(set(x[-1] for x in rows))>100
   data[tag]=dict(html=hashlib.sha256(path.read_bytes()).hexdigest(),rows=rows,
                  bytes=sum(x[0] for x in rows),calls=sum(x[1] for x in rows))
   (out/f'{mode}.json').write_text(json.dumps(data))
   print(mode,tag,data[tag]['bytes'],data[tag]['calls'],flush=True)
 a,b=data.values()
 assert all(p[2:]==q[2:] for p,q in zip(a['rows'],b['rows']))
 assert b['bytes']<=a['bytes'] and b['calls']<=a['calls']
