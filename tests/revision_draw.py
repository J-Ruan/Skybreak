"""Separate diagnostic. Forced readbacks per draw serialize GPU work. Never score."""
from rig8 import rig
from pathlib import Path
import json,hashlib,sys
source=Path(sys.argv[1])
out=Path(sys.argv[2]);out.mkdir(parents=True)
code=Path('tests/cost5.py').read_text().split('meta=js("""')[1].split('}""",mode)')[0]+'}'
def edit(a,b):
 global code
 assert code.count(a)==1,a
 code=code.replace(a,b)
edit("mode==='raid'?0:undefined","mode==='raid'?2:undefined")
edit("const info=display.info;", """const info=display.info;
   let it=-1,tracing=false;
   const fence=()=>gl.readPixels(4,4,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
   const draw=display.renderBufferDirect,renderScene=display.render;
   window.costs=[];let part;
   display.render=function(group,...args){
      part=group===rig.scene?'gun':'world';return renderScene.call(this,group,...args)
   };
   display.renderBufferDirect=function(c,s,g,m,o,...args){
    if(!tracing)return draw.call(this,c,s,g,m,o,...args);
    const tris=info.render.triangles,calls=info.render.calls;
    const a=performance.now();draw.call(this,c,s,g,m,o,...args);const b=performance.now();
    fence();const z=performance.now();
    const id=m.fragmentShader?.split('void main').at(-1)?.slice(0,70);
    costs.push([it,part,o.name,o.renderOrder,info.render.triangles-tris,info.render.calls-calls,b-a,z-b,m.type,m.id,id])
   };""")
edit("info.reset();ai=0;", """it++;tracing=[39,82,101,110,136].includes(it);
    info.reset();ai=0;""")
with rig((480,270),source=source,auto=False) as (t,js,_):
 t.add_init_script("let rng=41;Math.random=()=>((rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296);")
 for scene in sys.argv[3:]:
  t.reload();t.keyboard.press('Enter');t.wait_for_selector('#introGate',state='detached')
  data=js(code,scene);data['html']=hashlib.sha256(source.read_bytes()).hexdigest()
  for i in range(14):js('batch4()')
  data['draws']=js('costs')
  (out/(scene+'.json')).write_text(json.dumps(data))
  assert data['draws']
  totals={}
  for f,part,name,order,tris,n,sub,wait,ty,k,key in data['draws']:
   label=(part,ty,k,key)
   totals[label]=totals.get(label,0)+(sub+wait)/5
  print(scene,sorted(totals.items(),key=lambda r:-r[1])[:7],flush=True)
