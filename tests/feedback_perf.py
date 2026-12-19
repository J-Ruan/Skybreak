"""Two low preset scenes. End each full WebGL frame with one synchronous pixel read."""
from rig8 import rig,root
from pathlib import Path
import json,hashlib,subprocess,statistics,math,sys,tempfile
out=root.parent/'test-output'
out.mkdir(exist_ok=True)
def measure(html,mode):
 with rig((480,270),source=html,auto=False) as (page,js,_):
  page.add_init_script("let x3=41;Math.random=()=>((x3=Math.imul(1664525,x3)+1013904223>>>0)/4294967296);")
  page.reload();page.keyboard.press('Enter');page.wait_for_selector('#introGate',state='detached')
  meta=js("""async mode=>{
   pref.mute=true;pref.quality='low';pref.shake=pref.assist=false;
   await manifest.refresh();await prepare();resize();
   front.hidden=true;overlay.hidden=false;state='play';
   resetGame(mode,{id:4,cfg:{},mod:false,practice:true,seed:41});
   if(s.lab)s.lab.infinite=true;
   if(s.team)advance8(400);
   let bots=0;const push=flights.push;flights.push=function(f){if(f.shot.attack?.id)bots++;return push.call(this,f)};
   const gl=display.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info'),pixel=new Uint8Array(4);
   const info=display.info;info.autoReset=false;
   const pools=scene.children.filter(o=>o.geometry?.attributes.atTile);
   if(pools.length!==4)throw Error('pool census '+pools.length);
   input.fire=true;input.aim=true;p.shot=true;
   window.batch3=()=>Array.from({length:10},()=>{
    info.reset();const start=performance.now();
    advance8(3);render(.03);
    gl.readPixels(10,10,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
    const elapsed=performance.now()-start;
    if(gl.getError()||gl.isContextLost()||state!=='play')throw Error('GL');
    return [elapsed,info.render.calls,effects.length+pools.reduce((n,o)=>n+(o.visible?o.geometry.instanceCount:0),0),
      info.memory.geometries,info.memory.textures,s.bullets,flights.length,s.team?.players.reduce((n,u)=>n+u.damage,0)??s.lab.total,bots]
   });
   return {browser:navigator.userAgent,renderer:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
    quality:pref.quality,width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,players:s.team?.players.length||1}
  }""",mode)
  rows=[]
  for i in range(15):rows.extend(js("batch3()"))
  ms=sorted(r[0] for r in rows[30:])
  meta.update(html=hashlib.sha256(html.read_bytes()).hexdigest(),median=statistics.median(ms),p95=ms[113],
    calls=statistics.median(r[1] for r in rows[30:]),peak=max(r[2] for r in rows[30:]),rows=rows)
  assert rows[-1][5]>rows[30][5]
  print(mode,meta['median'],meta['p95'],meta['calls'],meta['peak'],rows[-1],flush=True)
  return meta
with tempfile.TemporaryDirectory() as tmp:
 old=Path(tmp)/'before.html'
 old.write_bytes(subprocess.check_output(['git','show','53aa1e5:dist/Skybreak.html'],cwd=root))
 for mode in sys.argv[1:] or ['range','team']:
  for i in range(3):
   path=out/f'{mode}-{i}.json'
   if path.exists():pair=json.loads(path.read_text())
   else:
    pair={}
    order=[('before',old),('after',root/'Skybreak.html')]
    for key,html in (order[::-1] if i==1 else order):
     print(mode,i,key,flush=True);pair[key]=measure(html,mode)
    path.write_text(json.dumps(pair))
   if i==0 and all(pair['after'][k]<=pair['before'][k]*r for k,r in [('median',1.05),('p95',1.10)]):break
