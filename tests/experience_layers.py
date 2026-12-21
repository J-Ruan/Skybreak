"""Separate, deliberately synchronized attribution. Do not use as a budget run."""
from pathlib import Path
from rig8 import rig
import json,sys,hashlib
src=Path(sys.argv[1]);folder=Path(sys.argv[2]);folder.mkdir(parents=True)
base=Path('tests/cost5.py').read_text().split('meta=js("""')[1].split('   let ai=')[0]+'''
 const gl=display.getContext(),info=display.info,px=new Uint8Array(4);
 const renderPart=display.render.bind(display);
 info.autoReset=false;
 let trace,parts;
 display.render=(root,cam)=>{
  const calls=info.render.calls,tris=info.render.triangles;
  parts={};
  root.traverseVisible(o=>{
   if(!o.isMesh)return;
   const g=o.geometry,m=o.material,a=g.index||g.attributes.position;
   if(!a)return;
   const n=Math.min(g.drawRange.count,a.count)*(o.count||1)/3;
   const k=[m.type,m.side,m.transparent,o.isSkinnedMesh?'skin':o.isInstancedMesh?'inst':g.index?'idx':'raw',g.attributes.position.usage].join(':');
   const r=parts[k]||=[0,0,0];r[0]++;r[1]+=n;r[2]=Math.max(r[2],n);
  })
  const a=performance.now();
  renderPart(root,cam);const b=performance.now();
  gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
  trace.push({pass:root===rig.scene?'gun':root===scene?'world':'other',draw:b-a,wait:performance.now()-b,calls:info.render.calls-calls,tris:info.render.triangles-tris,parts})
 };
 window.layer=()=>{
  trace=[];info.reset();advance8(3);render(.03);return trace
 }
}'''
with rig((480,270),source=src,auto=False) as (p,js,_):
 p.add_init_script("let rng=41;Math.random=()=>((rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296);")
 for mode in sys.argv[3:]:
  p.reload();p.keyboard.press('Enter');p.wait_for_selector('#introGate',state='detached')
  js(base,mode)
  rows=[js('layer()') for _ in range(18)]
  print(mode,rows[-1],flush=True)
  (folder/(mode+'.json')).write_text(json.dumps(dict(html=hashlib.sha256(src.read_bytes()).hexdigest(),rows=rows)))
