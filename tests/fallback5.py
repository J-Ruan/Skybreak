"""Force WebGL1 only. The both-APIs-disabled case remains in feedback_controls.py."""
from rig8 import rig,root
from pathlib import Path
import hashlib,json,sys
source=Path(sys.argv[2]) if len(sys.argv)>2 else root/'Skybreak.html'
with rig((640,360),source=source,auto=False) as (page,js,_):
 page.add_init_script("""const context=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(id,...args){
   return id==='webgl2'?null:context.call(this,id,...args)
  }""")
 page.reload();page.click('#enterGame');page.wait_for_selector('#introGate',state='detached')
 js("async()=>{await manifest.refresh();pref.quality='low';await prepare();resize()}")
 js(Path('tests/pilot5.js').read_text())
 data={'html':hashlib.sha256(source.read_bytes()).hexdigest()}
 for mode in ['royale','raid','team']:
  row=js("""mode=>{
    fresh5(mode,{seed:41,n:16,id:5,contract:1,load:[]});
    advance8(5);render(.03);
    const gl=display.getContext();
    const r=[gl.getParameter(gl.VERSION),gl.getError(),gl.isContextLost(),state,display.info.render.calls];
    home();return r
  }""",mode)
  print(mode,row,flush=True)
  data[mode]=row
  Path(sys.argv[1]).write_text(json.dumps(data,indent=1))
  assert 'WebGL 1.0' in row[0] and row[1:4]==[0,False,'play'] and row[4]>0
