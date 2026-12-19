"""Count actual draw calls on the first retained high-rain frame, outside timing."""
import ast,hashlib,json,subprocess,sys,tempfile
from collections import Counter
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from rig8 import rig,root

# Reuse the exact measurement scene and Math.random initialization. Reading
# the two literal expressions avoids invoking the timing CLI on import.
tree=ast.parse((root/'beta2/perf.py').read_text())
init=next(ast.literal_eval(n.value) for n in tree.body if isinstance(n,ast.Assign)
          and getattr(n.targets[0],'id','')=='init')
seed=next(ast.literal_eval(n.args[0]) for n in ast.walk(tree) if isinstance(n,ast.Call)
          and getattr(n.func,'attr','')=='add_init_script')
measure="""()=>{
 const world=s.match.world, stats=display.info, saved=display.renderBufferDirect;
 const models=new Set();
 for(const e of enemies)e.model?.traverse(o=>models.add(o));
 const furniture=new Set((world.rooms||[]).map(o=>o.fixtures));
 const draws=[];
 display.renderBufferDirect=function(cam,sc,geometry,material,o,group){
   const n=stats.render.calls,t=stats.render.triangles;
   const result=saved.apply(this,arguments);
   const layer=sc===rig.scene?'hands':sc===scene?'world':'aux';
   const detail=models.has(o)?'actor':furniture.has(o)?'fixtures':o===world.ground?'ground':
     o===world.plates?'plates':o.name||o.type;
   if(stats.render.calls>n)draws.push([layer,detail,material.type,stats.render.calls-n,stats.render.triangles-t]);
   return result;
 };
 try {
   const frame=sampleB(false);
   return [frame.slice(3),draws];
 }finally{display.renderBufferDirect=saved}
}"""
with tempfile.TemporaryDirectory() as temp:
 for ref in ['ac77596','d641b72','candidate']:
  source=root/'Skybreak.html'
  if ref!='candidate':
   source=Path(temp)/(ref+'.html')
   source.write_bytes(subprocess.check_output(['git','show',ref+':vector/Skybreak.html'],cwd=root))
  print(ref,hashlib.sha256(source.read_bytes()).hexdigest(),flush=True)
  with rig((640,360),source=source,auto=False) as (page,js,_):
   page.context.add_init_script(seed)
   page.reload()
   page.keyboard.press('Enter')
   page.wait_for_selector('#introGate',state='detached')
   print(js(init,'high'))
   js('stageB','room')
   for _ in range(60):js('sampleB(false)')
   frame,rows=js(measure)
   print('frame',frame)
   print('draws',json.dumps(rows,separators=(',',':')))
   total=Counter()
   for layer,name,material,n,tris in rows:
    key=layer if layer!='world' else name
    total[key]+=n
   print('by category',total,flush=True)
   assert sum(total.values())==frame[0] and sum(r[-1] for r in rows)==frame[1]
print('PASS all draws and triangles accounted for')
