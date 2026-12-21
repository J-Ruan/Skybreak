"""Isolated program-variant experiment. No gate samples, no modified distribution."""
from pathlib import Path
import subprocess,tempfile,sys,json,hashlib
dst=Path(sys.argv[1])
source=subprocess.check_output(['git','show','d39dfcd:dist/Skybreak.html'])
current=b'glow.visible=near<18;glow.intensity=3+13*s.climate.night'
stable=b'glow.visible=lamps.length>0;glow.intensity=near<18?3+13*s.climate.night:0'
assert source.count(current)==1
# Use the standard fixed-clock approach, add frame-by-frame shader program and light counts.
with tempfile.TemporaryDirectory() as td:
 base=Path(td)/'original.html';base.write_bytes(source)
 alt=Path(td)/'stable.html';alt.write_bytes(source.replace(current,stable))
 sys.argv=[sys.argv[0],str(base),str(alt),str(dst),'town']
 src=Path('tests/cost5.py').read_text().replace('range(int(extra),3)','range(1)')
 def edit(old,new):
  global src
  assert src.count(old)==1
  src=src.replace(old,new)
 edit('const info=display.info;',"""let frame=-1,linked=0;
   const link=gl.linkProgram.bind(gl);
   gl.linkProgram=program=>{linked++;link(program)};
   const info=display.info;""")
 edit('info.reset();ai=0;', 'linked=0;frame++;info.reset();ai=0;')
 edit('const elapsed=performance.now()-start;',"""const elapsed=performance.now()-start;
    const lights=[];scene.traverse(o=>{if(o.isPointLight)lights.push([o.visible,o.intensity,...o.position.toArray()])});
    let raw='';
    if([1,30,85,105,107,108,109,110,111,112,113,120,140,149].includes(frame)){
      const rgba=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
      gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
      for(let i=0;i<rgba.length;i+=10000)raw+=String.fromCharCode(...rgba.subarray(i,i+10000));
    }
 """)
 edit('info.render.triangles]', 'info.render.triangles,linked,lights,btoa(raw)]')
 edit('  data=rows[30:]',"""  import base64
  for row in rows:
   rgba=base64.b64decode(row.pop())
   if rgba:assert len(rgba)==480*270*4
   row.append(hashlib.sha256(rgba).hexdigest() if rgba else None)
  data=rows[30:]""")
 exec(compile(src,'tests/cost5.py (isolated shader probe)','exec'))
 data=json.loads((dst/'town-0.json').read_bytes())
 for k,v in data.items():
  print(k,v['html'],[(i,r[0],r[7],r[19],r[20])for i,r in enumerate(v['rows']) if r[19] or 109<=i<=112])
 old,new=[v['rows'] for v in data.values()]
 assert all(a[8:13]+a[14:16]==b[8:13]+b[14:16]for a,b in zip(old,new))
 print('identical trajectory, differing frames',[i for i,(a,b) in enumerate(zip(old,new)) if a[-1]!=b[-1]])
 assert all(a[-1]==b[-1] for a,b in zip(old,new))
