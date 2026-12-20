"""Diagnose first visible use of materials during an island match, apart from the timed runs."""
from pathlib import Path
import hashlib, json, sys
from rig8 import rig
out, source = map(Path, sys.argv[1:3])
setup = Path(__file__).with_name('cost5.py').read_text().split('meta=js("""')[1].split('   let ai=')[0]
setup += """
   const gl=display.getContext(),pixel=new Uint8Array(4),seen=new Set();
   const direct=display.renderBufferDirect;
   let first=null;
   display.renderBufferDirect=function(...args){
     const result=direct.apply(this,args);
     const [cam,world,g,mat,obj]=args,program=display.properties.get(mat).currentProgram;
     if(program&&!seen.has(program)){
       const chain=[];
       for(let o=obj;o;o=o.parent)chain.push(o.name||o.type);
       seen.add(program);
       first.push({program:program.id,chain,attributes:Object.keys(g.attributes),
         geometry:g.type,material:mat.type,shader:mat.vertexShader?.trim().slice(0,110),
         vertices:g.attributes.position.count,transparent:mat.transparent,world:world===scene});
     }
     return result
   };
   input.fire=input.aim=p.shot=true;
   const W5=gl.drawingBufferWidth,H5=gl.drawingBufferHeight;
   window.tracePrograms=async verify=>Promise.all(Array.from({length:10},async()=>{

     first=[];
     advance8(3);
     render(.03);
     const raw=verify?new Uint8Array(W5*H5*4):pixel;
     if(verify)gl.readPixels(0,0,W5,H5,gl.RGBA,gl.UNSIGNED_BYTE,raw);
     else gl.readPixels(10,10,1,1,gl.RGBA,gl.UNSIGNED_BYTE,raw);
     if(gl.getError()||gl.isContextLost()||state!=='play')throw Error('GL');
     const row={time:s.time,programs:display.info.programs.length,first,bullets:s.bullets,live:m.alive().length}
     if(verify){
       const digest=await crypto.subtle.digest('SHA-256',raw);
       row.rgba=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
       row.size=[W5,H5]
     }
     return row
   }))
 }"""
with rig((480,270),source=source,auto=False) as (page,js,_):
 page.add_init_script("let rng=41;Math.random=()=>((rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296);")
 page.reload()
 page.keyboard.press('Enter')
 page.wait_for_selector('#introGate',state='detached')
 js(setup,'royale')
 rows=[]
 for _ in range(15): rows.extend(js('tracePrograms','--pixels' in sys.argv))
 out.write_text(json.dumps(dict(html=hashlib.sha256(source.read_bytes()).hexdigest(),rows=rows),indent=1))
 for i,row in enumerate(rows[30:],1):
  if row['first']:print(i,row['first'])
