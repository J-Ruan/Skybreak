"""One instrumented pair per scene. Timing is diagnostic, never merged into the gate.
Uses the unchanged trace7 instrumenter, adding CDP counters per 10 frames."""
from pathlib import Path
exec(Path('tests/trace7.py').read_text().split('exec(compile(src,')[0])
replace('const info=display.info;',"""
   const count={},targets=new WeakMap();
   const add=(name,n=1)=>count[name]=(count[name]||0)+n;
   function wrap(obj,name,record){
     const orig=obj[name];
     obj[name]=function(...args){record.apply(this,args);return orig.apply(this,args)}
   }
   for(const name of ['createBiquadFilter','createGain','createStereoPanner','createBufferSource'])
     wrap(BaseAudioContext.prototype,name,()=>add(name));
   wrap(AudioParam.prototype,'setTargetAtTime',function(x,t,d){
     add('glides');
     const old=targets.get(this);
     if(old&&x===old[0]&&d===old[1])add('repeat');
     targets.set(this,[x,d])
   });
   wrap(AudioParam.prototype,'cancelScheduledValues',function(){targets.delete(this)});
   const dom=new MutationObserver(()=>{});
   dom.observe(document.body,{subtree:true,childList:true,attributes:true});
   for(const k of ['drawElements','drawElementsInstanced']){
     wrap(gl,k,(type,n,fmt,offset,total=1)=>{
       add(k);add('indices',n*total);count.largest=Math.max(count.largest||0,n*total)
     })
   }
   const info=display.info;""")
replace('info.reset();vbo','for(const k in count)delete count[k];info.reset();vbo')
replace('stats:Sound.stats()', 'stats:Sound.stats(),extra:{...count,dom:dom.takeRecords().map(r=>[r.target.id||r.target.tagName,r.attributeName||r.type])}')
replace("  for _ in range(15):rows.extend(js('batch4()'))","""  cli=page.context.new_cdp_session(page)
  cli.send('Performance.enable')
  def record():
   return {x['name']:x['value'] for x in cli.send('Performance.getMetrics')['metrics'] if x['name'] in ('LayoutCount','RecalcStyleCount','LayoutDuration','RecalcStyleDuration','JSHeapUsedSize','Nodes','TaskDuration','ScriptDuration')}
  meta['cdp']=[record()]
  for _ in range(15):
   rows.extend(js('batch4()'))
   meta['cdp'].append(record())""")
exec(compile(src,'tests/cost5.py','exec'))
