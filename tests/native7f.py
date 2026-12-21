"""Extra native regular and rapid runs with trace. Keep aggregate timings, not trace payload or snapshots.
CDP host spans include browser automation waiting. Renderer dispatch and next two
animation frames are on the page's clock. Sampling is observational, never a gate replacement.
"""
from pathlib import Path
from time import monotonic
from collections import Counter
import json,sys
def init_trace(page):
 c=page.context.new_cdp_session(page)
 threads={};events=[];done=[]
 def receive(batch):
  for e in batch['value']:
   key=(e.get('pid'),e.get('tid'));name=e.get('name')
   if name=='thread_name':threads[key]=e.get('args',{}).get('name','unnamed')
   if e.get('ph')=='X' and (e.get('dur',0)>=5000 or name in ('EventDispatch','FireAnimationFrame','UpdateLayerTree','RasterTask','GPUTask')):
    events.append([key,name,round(e['ts']/1000,3),round(e['dur']/1000,3)])
 c.on('Tracing.dataCollected',receive)
 c.on('Tracing.tracingComplete',lambda e:done.append(True))
 c.send('Tracing.start',dict(categories='devtools.timeline,blink.user_timing,cc,gpu,viz,toplevel,disabled-by-default-devtools.timeline.frame',transferMode='ReportEvents'))
 def end(dest):
  c.send('Tracing.end')
  for _ in range(300):
   if done:break
   page.wait_for_timeout(100)
  summary=Counter(threads.get(key,'unknown') for key,*_ in events)
  rows=[[threads.get(key,'unknown'),name,when,ms] for key,name,when,ms in events if ms>=5 or name in ('EventDispatch','FireAnimationFrame','GPUTask')]
  dest.with_suffix('.trace.json').write_text(json.dumps(dict(complete=bool(done),threadCounts=summary,events=rows),ensure_ascii=False))
  assert done and rows
 return end
prefix=Path('tests/respond7r.py').read_text().split("exec(compile(src")[0]
exec(compile(prefix,'tests/respond7r.py','exec'))
if '--regular' in sys.argv:
 src=Path('tests/raf7.py').read_text()
inject("   t.goto(url);", """   finish_trace=init_trace(t)
   t.add_init_script('''()=>{
     const list=window.ready7=[],first=window.inputs7=[];
     const watch=()=>{
      const now=performance.now(),one=s=>document.querySelector(s),dom=s=>one(s)?.getBoundingClientRect().width>0;
      let stage='loading',focus=document.activeElement?.id||'';
      try{
       stage=dom('#enterGame')?'cover':dom('#layout7[open]')?'editor':dom('#seed')?'outfit':
        panel==='settings'?'settings':pouch.open?'pack':state==='play'?'play':document.querySelector('#front.live')?'base':state;
      }catch{}
      if(list.at(-1)?.[1]!==stage)list.push([now,stage,focus]);
      const probe=one(stage==='base'?'[data-do=settings]':stage==='outfit'?'#seed':stage==='cover'?'#enterGame':'#noProbe');
      if(probe&&!probe.disabled&&!probe.closest('[inert]')){
       const b=probe.getBoundingClientRect(),target=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
       const rec=list.at(-1);
       if(!rec[3]&&b.width>0&&probe.contains(target))rec.push(now)
      }
      requestAnimationFrame(watch)
     };
     requestAnimationFrame(watch);
     addEventListener('focusin',e=>first.push([performance.now(),e.target.id,e.target.dataset.do,e.target.dataset.edit]),true)
   }'''.replace('()=>{','(()=>{',1)+')()')
   host=[]
   def timed(name,fn):
    start=monotonic();a=js("performance.now()")
    fn()
    z=js("performance.now()");host.append([name,(monotonic()-start)*1000,a,z])
   t.goto(url);""")
inject('    target.tap()',"""    timed(k,target.tap)""")
inject("   t.tap('#enterGame');","   timed('enter',lambda:t.tap('#enterGame'));")
inject("   t.fill('#seed','73',timeout=20000);", """   timed('seed',lambda:t.fill('#seed','73',timeout=20000));
   assert js("document.activeElement.id==='seed' && $('#seed').value==='73'")
   """)
inject("    t.keyboard.press('b');","    timed('pack',lambda:t.keyboard.press('b'));")
inject('    x=js(\'mark7\',label)',"""    x=js('mark7',label)
    x.update(host=host,stage=js('ready7'),focus=js('inputs7'),now=js("performance.now()"))""")
inject('   b.close()',"""   finish_trace(dest)
   assert sum(name=='start' for name,*_ in host)==1
   b.close()""")
exec(compile(src,'tests/raf7.py','exec'))
