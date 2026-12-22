"""Diagnostic only. Split GL submission / readback and measure sound graph calls.
Uses cost5 inputs and the three actual mixer states. Process time includes
work outside the timed loop, including browser IPC. No budget decisions.
"""
import sys,hashlib,json,statistics
from pathlib import Path
from rig8 import rig
src,out=map(Path,sys.argv[1:3])
out.mkdir(parents=True,exist_ok=False)
def timed(browser):
 samples={}
 ids=browser.send('SystemInfo.getProcessInfo')['processInfo']
 for path in (p for row in ids for p in Path('/proc',str(row['id']),'task').glob('*/stat')):
  try:
   line=path.read_text()
   pid,name=line.split(' (',1);name,fields=name.rsplit(') ',1)
   fields=fields.split()
   samples[pid]=(name,int(fields[11])+int(fields[12]))
  except OSError:pass
 return samples
setup=Path('tests/cost5.py').read_text().split('meta=js("""')[1].split('}""",mode)')[0]
setup=setup.replace('async mode=>','async ([mode,mix])=>').replace('pref.mute=true;',"""pref.mute=mix!==2;
   const on=mix===2;
   Sound.set(on?.85:0,on?.48:0,on?.85:0);
   if(mix){Sound.unlock();await real6.resume()}""")
setup=setup.replace("advance8(3);const sim=", """let params=0,created=0;events=0;
    advance8(3);Sound.tick(.03,true,s.wave||1,p.move||0,!!p.dash,(p.hp||0)/100);const sim=""")
setup=setup.replace('const gl=display.getContext()',"""let events=0,mark=0,paramsN=0,orders=0,bytes=0;
   const glide=AudioParam.prototype.setTargetAtTime;
   AudioParam.prototype.setTargetAtTime=function(...a){paramsN++;return glide.apply(this,a)};
   let audioMs=0;
   for(const key of Object.keys(Sound))if(typeof Sound[key]==='function'){
    const fn=Sound[key];
    Sound[key]=function(...a){const t=performance.now();events++;try{return fn.apply(this,a)}finally{audioMs+=performance.now()-t}}
   }
   const gl=display.getContext()""")
setup=setup.replace('const info=display.info;',"""for(const k of ['bufferData','bufferSubData','texImage2D','texSubImage2D','compileShader','linkProgram']){
    const f=gl[k];gl[k]=function(...args){
     if(k==='compileShader'||k==='linkProgram')orders++;
     else bytes+=args[2]?.byteLength||args[1]?.byteLength||args.at(-1)?.byteLength||0;
     return f.apply(this,args)
    }
   }
   const info=display.info;""").replace('info.reset();','info.reset();audioMs=paramsN=orders=bytes=0;')
setup=setup.replace('render(.03);','render(.03);const submit=performance.now()-start;')
setup=setup.replace('info.render.triangles]', 'info.render.triangles,submit-sim,elapsed-submit,audioMs,paramsN,orders,bytes,events,Sound.stats().live,Sound.stats().clock]')
for level in [0,1,2]:
 with rig((480,270),source=src,auto=False) as (page,js,_):
  page.add_init_script("""window.NativeAC=window.AudioContext;
   window.AudioContext=function(){return window.real6=new window.NativeAC()};
   let rng=41;Math.random=()=>((rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296);""")
  page.reload();page.keyboard.press('Enter');page.wait_for_selector('#introGate',state='detached')
  meta=js(setup+"}",['town',level])
  browser=page.context.browser.new_browser_cdp_session();before=timed(browser);rows=[]
  for _ in range(15):rows.extend(js('batch4()'))
  after=timed(browser);cpu={}
  for k,(name,n) in after.items():
   if k in before and n>before[k][1] and any(z in name.lower() for z in ('chrome','chromium','thread','swift','audio','render','worker','compositor','webrtc')):
    cpu[name]=cpu.get(name,0)+n-before[k][1]
  stats={k:round(statistics.mean(r[i] for r in rows[30:]),3) for i,k in [(0,'frame'),(16,'sim'),(19,'submit'),(20,'glWait'),(21,'audioCalls'),(22,'targets'),(23,'compile'),(24,'bufferBytes'),(26,'live')]}
  meta.update(rows=rows,clockTicks=cpu,sound=js('Sound.stats()'),mean=stats,sha256=hashlib.sha256(src.read_bytes()).hexdigest())
  (out/f'mix-{level}.json').write_text(json.dumps(meta))
  print(level,stats,sorted(cpu.items(),key=lambda p:-p[1])[:9],flush=True)
