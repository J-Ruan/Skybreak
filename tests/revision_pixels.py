"""Offline full-size GL readback hashes, sampled around slow frames. Not a timed comparison."""
import json,sys,hashlib
from pathlib import Path
a,b,dest=map(Path,sys.argv[1:4])
src=Path('tests/cost5.py').read_text()
def edit(old,new):
 global src
 assert src.count(old)==1,old
 src=src.replace(old,new)
assert src.count('range(int(extra),3)')==2
src=src.replace('range(int(extra),3)','range(1)')
edit("mode==='raid'?0:undefined","mode==='raid'?2:undefined")
edit('const info=display.info;',"""let frame=-1,linked=0;
   const link=gl.linkProgram.bind(gl);
   gl.linkProgram=program=>{linked++;link(program)};
   const info=display.info;""")
edit('info.reset();ai=0;', 'linked=0;frame++;info.reset();ai=0;')
edit('const elapsed=performance.now()-start;',"""const elapsed=performance.now()-start;
    let raw='';
    if([1,30,60,90,99,100,101,102,103,108,109,110,111,112,134,135,136,137,138,149].includes(frame)){
      const rgba=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
      gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
      for(let i=0;i<rgba.length;i+=10000)raw+=String.fromCharCode(...rgba.subarray(i,i+10000));
    }
 """)
edit('info.render.triangles]', 'info.render.triangles,linked,s.climate?.rain||0,btoa(raw)]')
edit('  data=rows[30:]',"""  import base64
  for row in rows:
   rgba=base64.b64decode(row.pop())
   if rgba:assert len(rgba)==480*270*4
   row.append(hashlib.sha256(rgba).hexdigest() if rgba else None)
  data=rows[30:]""")
sys.argv[4:]=sys.argv[4:] or ['town','opening','raid','bridge','royale']
exec(compile(src,'tests/cost5.py (separate image probe)','exec'))
fail=[]
for f in sorted(dest.glob('*-0.json')):
 data=json.loads(f.read_bytes())
 x,y=[v['rows'] for v in data.values()]
 assert all(m[8:13]+m[14:16]+m[20:21]==n[8:13]+n[14:16]+n[20:21] for m,n in zip(x,y))
 assert sum(bool(m[-1]) for m in x)==20
 bad=[i for i,(m,n) in enumerate(zip(x,y)) if m[-1]!=n[-1]]
 print(f.name,'different readbacks',bad)
 if bad:fail.append(f.name)
assert not fail,fail
