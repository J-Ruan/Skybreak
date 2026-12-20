"""Instrument one pair separately. Diagnostic only; see cost5/6 for uninstrumented gates."""
from pathlib import Path
exec(Path('tests/cost6.py').read_text().split('exec(compile(')[0])
replace('const info=display.info;',"""let vbo=0,ibo=0,calls=0,stream=0,ms=0;
   for(const k of ['bufferData','bufferSubData']){
     const raw=gl[k];
     gl[k]=function(target,...args){
       const [buf,start,len]=k==='bufferData'?[args[0],args[2],args[3]]:args.slice(1);
       const n=typeof buf==='number'?buf:len?len*buf.BYTES_PER_ELEMENT:buf.byteLength-(start||0)*buf.BYTES_PER_ELEMENT;
       if(target===gl.ELEMENT_ARRAY_BUFFER)ibo+=n;else vbo+=n;calls++;
       return raw.apply(this,arguments)
     }
   }
   for(const k of ['fire','step','spot','stride','contact','tick','say','cue','weather']){
     const fn=Sound[k];
     Sound[k]=function(...args){
       stream++;
       const t=performance.now(),result=fn.apply(this,args);
       ms+=performance.now()-t;return result
     }
   }
   const info=display.info;""")
replace('info.reset();ai=0;', 'info.reset();vbo=ibo=calls=stream=ms=0;ai=0;')
replace('render(.03);','render(.03);const draw=performance.now()-start-sim;')
replace('s.climate?.rain||0]', 's.climate?.rain||0,{vbo,ibo,calls,stream,ms,draw,wait:elapsed-sim-draw,stats:Sound.stats()}]')
src=src.replace('range(int(extra),3)','range(1)')
exec(compile(src,'tests/cost5.py','exec'))
