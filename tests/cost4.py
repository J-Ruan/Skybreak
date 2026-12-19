"""Same device pair. Explicit immutable artifacts, fresh output. Low, fixed tick, real GL readback."""
from rig8 import rig
from pathlib import Path
import sys,statistics,json,hashlib
base,trial,out=map(Path,sys.argv[1:4])
out.mkdir(parents=True)
args=sys.argv[4:]
extra='--supplement' in args
if extra:args.remove('--supplement')
modes=args or ['range','team','defuse','royale','opening']
def run(path,mode):
 with rig((480,270),source=path,auto=False) as (page,js,_):
  page.add_init_script("let rng=41;Math.random=()=>((rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296);")
  page.reload();page.keyboard.press('Enter');page.wait_for_selector('#introGate',state='detached')
  meta=js("""async mode=>{
   pref.mute=true;pref.quality='low';pref.shake=pref.assist=false;
   await manifest.refresh();await prepare();resize();front.hidden=true;overlay.hidden=false;state='play';
   resetGame(mode==='opening'?'team':mode,{id:4,cfg:{},mod:false,practice:true,n:mode==='royale'?32:10,seed:41});
   const m=s.match,t=s.team,roster=m?.players||t?.players;
   if(s.lab)s.lab.infinite=true;
   if(t&&mode!=='opening')advance8(400);
   if(m&&!m.wide){
    m.skip();m.step(.01);
    const b=m.bomb,pad=m.world.pads[0];
    Object.assign(b,{state:'armed',site:0,owner:null,task:null});b.pos.copy(pad);
    Object.assign(m,{phase:'signal',armed:true,deadline:s.time+35,beep:s.time});
    for(const u of roster){
      const attack=u.side===m.attack;
      const at=m.world.nav.nearest(point9(pad.x+((u.id%5)-2)*6,pad.z+(attack?9:-19)),1);
      u.pos.copy(at);u.actor.pos.copy(at);u.actor.pos.y+=1.22;u.actor.base=0;u.actor.facing=attack?PI:0;
      if(!u.id){p.eye.copy(at);p.eye.y+=1.72;p.yaw=attack?0:PI}
    }
   }
   // All 32 are active from the first measured frame, including distant planners.
   // Inject starts only. No changes to inventory, damage, behaviour or circle.
   if(m?.wide){
     for(const u of roster){
       const q=m.world.nav.nearest(u.id?u.land:point9(-70,-45),1);
       u.air=0;u.actor.hidden=false;u.pos.copy(q);u.actor.pos.copy(q);u.actor.pos.y+=1.22;u.actor.base=q.y
     }
     p.eye.copy(p.pos);p.eye.y+=1.72;p.pitch=-.04;p.ground=true
   }
   let ai=0,paths=0,shots=0;
   function timed(fn){return function(...args){const a=performance.now(),r=fn.apply(this,args);ai+=performance.now()-a;return r}}
   if(m){think9=timed(think9);if(m.coordinate)m.coordinate=timed(m.coordinate)}
   if(t)teamThink=timed(teamThink);
   const counted=(o,k)=>{const fn=o[k];o[k]=function(...args){paths++;return fn.apply(this,args)}};
   if(m)counted(m.world.nav,'path');
   if(t)for(const g of new Set(enemies.map(e=>e.ai.nav)))counted(g,'search');
   const push=flights.push;flights.push=function(f){if(f.shot.attack?.id)shots++;return push.call(this,f)};
   const gl=display.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info'),pixel=new Uint8Array(4);
   const info=display.info;info.autoReset=false;
   const pools=scene.children.filter(o=>o.geometry?.attributes.atTile);
   input.fire=true;input.aim=true;p.shot=true;
   window.batch4=()=>Array.from({length:10},()=>{
    info.reset();ai=0;paths=0;const start=performance.now();
    advance8(3);render(.03);
    gl.readPixels(10,10,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
    const elapsed=performance.now()-start;
    if(gl.getError()||gl.isContextLost()||state!=='play'||pref.quality!=='low')throw Error('GL');
    return [+elapsed.toFixed(3),+ai.toFixed(3),paths,info.render.calls,effects.length+pools.reduce((n,o)=>n+(o.visible?o.geometry.instanceCount:0),0),
      info.memory.geometries,info.memory.textures,info.programs.length,s.bullets,flights.length,roster?.reduce((n,u)=>n+u.damage,0)??s.lab.total,shots,roster?.filter(u=>!u.dead).length||1,
      performance.memory?.usedJSHeapSize,p.pos.toArray(),p.yaw]
   });
   return {browser:navigator.userAgent,renderer:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
    quality:pref.quality,width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,players:roster?.length||1,
    start:roster?.map(u=>[u.id,u.dead,(u.pos||u.actor.pos).toArray(),u.weapon]),clock:s.time}
  }""",mode)
  rows=[]
  for _ in range(15):rows.extend(js('batch4()'))
  data=rows[30:];ms=sorted(r[0] for r in data)
  meta.update(html=hashlib.sha256(path.read_bytes()).hexdigest(),median=statistics.median(ms),p95=ms[113],
    ai=sum(r[1] for r in data)/120,paths=sum(r[2] for r in data),peaks=[max(r[i] for r in data) for i in range(3,14)],rows=rows)
  print(mode,path.name,meta['median'],meta['p95'],meta['ai'],meta['paths'],rows[-1][8:13],flush=True)
  return meta
for mode in modes:
 for i in range(int(extra),3):
  pair={}
  order=[('before',base),('after',trial)]
  for k,p in (order[::-1] if i==1 else order):
   print(mode,i,k,flush=True);pair[k]=run(p,mode)
   (out/f'{mode}-{i}.json').write_text(json.dumps(pair))
  a,b=pair.values()
  assert all(a[k]==b[k] for k in ('quality','players','width','height','renderer','browser'))
  if i==0 and b['median']<=a['median']*1.05 and b['p95']<=a['p95']*1.10:break
