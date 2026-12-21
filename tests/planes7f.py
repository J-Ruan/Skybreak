"""Isolate a rigid panel's depth/back-face sensitivity. No changes to release files."""
from pathlib import Path
from rig8 import rig
import sys,hashlib,json
p=Path(sys.argv[1]);out=Path(sys.argv[2]);out.mkdir()
body=p.read_text()
start=body.index('function clipPanels(node)')
end=body.index('  function mesh(parent',start)
copy=body[start:end]
key="if(cam!==camera||material!==lite"
assert copy.count(key)==1
copy=copy.replace(key,"if(window.testGap<0||cam!==camera||material!==lite")
n=copy.index('planes[k+3]<-');m=copy.index(')continue',n)
copy=copy[:n]+'planes[k+3]<-window.testGap'+copy[m:]
source=body[:start]+copy+body[end:]
setup=Path('tests/cost5.py').read_text().split('meta=js("""')[1].split('   let ai=')[0]+"""
 advance8(3);render(.03);
 const gl=display.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,info=display.info;
 info.autoReset=false;
 const results=[];
 let raw;
 for(const gap of [-1,.001,.005,.01,.02,.03,.04,.05,.075,.1,.15,.2,.3,.5,1,8]){
  window.testGap=gap;
  info.reset();display.clear();display.render(rig.scene,rig.camera);
  const pix=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pix);
  if(!raw)raw=pix;
  let diff=0,examples=[];
  for(let i=0;i<raw.length;i+=4){
    let delta=0;for(let j=0;j<4;j++)delta+=Math.abs(raw[i+j]-pix[i+j]);
    if(delta){diff++;if(examples.length<4)examples.push([i/4%w,h-1-Math.floor(i/4/w),delta])}
  }
  results.push({gap,diff,examples,count:info.render.triangles})
 }
 return results
}"""
result=dict(html=hashlib.sha256(p.read_bytes()).hexdigest(),tests={})
with rig((480,270),source=p,auto=False) as (t,js,_):
 t.route(t.url,lambda r:r.fulfill(content_type='text/html;charset=utf-8',body=source))
 t.add_init_script("let rng=41;Math.random=()=>((rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296);")
 for mode in ['raid','royale','defuse','opening']:
  t.reload();t.keyboard.press('Enter');t.wait_for_selector('#introGate',state='detached')
  rows=js(setup,mode);result['tests'][mode]=rows
  print(mode,[(x['gap'],x['count'],x['diff'])for x in rows],flush=True)
  (out/'planes.json').write_text(json.dumps(result))
