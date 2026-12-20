"""Separate GL diagnostic. Force a completion per draw on three frames only. Not usable for FPS."""
from rig8 import rig
from pathlib import Path
import sys,json,hashlib
source,out=map(Path,sys.argv[1:3])
out.mkdir(parents=True)
setup=Path('tests/cost5.py').read_text().split('meta=js("""')[1].split('   let ai=')[0]+"""
 const gl=display.getContext(),info=display.info,pixel=new Uint8Array(4),calls=display.renderBufferDirect,rows=[];
 let group=null,idx=0,vert=0;
 const put=gl.bufferSubData;
 gl.bufferSubData=function(kind,start,src,off=0,len=0){
   const n=(len||src.length-off)*src.BYTES_PER_ELEMENT;
   if(kind===gl.ARRAY_BUFFER)vert+=n;else idx+=n;
   return put.apply(this,arguments)
 };
 const flush=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
 display.renderBufferDirect=function(cam,world,g,mat,obj){
   if(!group)return calls.apply(this,arguments);
   flush();
   const b=info.render.triangles,t=performance.now();
   calls.apply(this,arguments);flush();
   const ms=performance.now()-t,program=display.properties.get(mat).currentProgram;
   group.push([world===rig.scene?'rig':'world',obj.name||g.type,program?.id,info.render.triangles-b,+ms.toFixed(2),g.attributes.position.count,obj.isInstancedMesh?obj.count:0])
 };
 input.fire=input.aim=p.shot=true;info.autoReset=false;
 window.inspect6=()=>Array.from({length:10},()=>{
    const i=rows.length+1;
    idx=vert=0;info.reset();group=[35,80,102].includes(i)?[]:null;
    const start=performance.now();advance8(3);const sim=performance.now()-start;
    render(.03);flush();
    if(gl.getError())throw Error('GL');
    const item={i,ms:performance.now()-start,sim,idx,vert,tri:info.render.triangles,draws:info.render.calls,programs:info.programs.length,heap:performance.memory?.usedJSHeapSize,group};
    rows.push(item);return item
 })
}"""
for mode in sys.argv[3:]:
 with rig((480,270),source=source,auto=False) as (page,js,_):
  page.add_init_script("let rng=41;Math.random=()=>((rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296);")
  page.reload();page.keyboard.press('Enter');page.wait_for_selector('#introGate',state='detached')
  js(setup,mode)
  rows=[]
  for _ in range(15):
   rows.extend(js('inspect6()'))
   for row in rows[-10:]:
    if row['group']:print(mode,row['i'],sorted(row['group'],key=lambda a:-a[4])[:7],flush=True)
  (out/(mode+'.json')).write_text(json.dumps(dict(html=hashlib.sha256(source.read_bytes()).hexdigest(),rows=rows)))
