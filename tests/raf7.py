"""Unthrottled requestAnimationFrame. Two animation frames after DOM event are a paint opportunity, not GPU completion."""
from rig8 import sync_playwright,which
from pathlib import Path
import hashlib,sys,json
out=Path(sys.argv[1]);out.mkdir(parents=True)
url='https://base.test/'
paths=[Path(v) for v in sys.argv[2:4]]
with sync_playwright() as pw:
 for i in range(3):
  for n in ([1,0] if i==1 else [0,1]):
   src=paths[n];body=src.read_bytes()
   dest=out/(('after' if n else 'before')+'-'+str(i)+'.json')
   b=pw.chromium.launch(executable_path=which('chromium'))
   t=b.new_page(offline=True,viewport=dict(width=844,height=390),has_touch=True)
   js=t.evaluate;t.set_default_timeout(90000)
   t.route(url,lambda r:r.fulfill(content_type='text/html;charset=utf-8',body=body))
   t.add_init_script("""(()=>{
    let r=41;Math.random=()=>((r=Math.imul(1664525,r)+1013904223>>>0)/4294967296);
    const now=()=>performance.now();
    const f=window.survey7={frames:[],tasks:[],events:[],marks:[],starts:[]};
    const frame=()=>{f.frames.push(now());requestAnimationFrame(frame)};
    requestAnimationFrame(frame);
    new PerformanceObserver(a=>a.getEntries().forEach(e=>f.tasks.push([e.startTime,e.duration]))).observe({type:'longtask'});
    for(const name of ['pointerdown','click','keydown']){
      addEventListener(name,e=>{
        const row=[name,e.key||e.target.closest('button')?.dataset?.do||e.target.id,e.timeStamp,now()];
        f.events.push(row);requestAnimationFrame(()=>{row.push(now());requestAnimationFrame(()=>row.push(now()))})
      },true)
    }
    const start=AudioScheduledSourceNode.prototype.start;
    AudioScheduledSourceNode.prototype.start=function(...xs){
      if(f.starts.length<6)f.starts.push([now(),this.context.currentTime,xs[0]]);
      return start.apply(this,xs)
    };
    window.mark7=async label=>{
      const t=now();for(let j=0;j<7;j++)await new Promise(requestAnimationFrame);
      f.marks.push([label,t,now(),document.querySelectorAll('*').length,state,panel,pref.quality,Sound.stats().clock]);
      f.paint=performance.getEntriesByType('paint').map(p=>[p.name,p.startTime]);
      return f
    }
   })()""")
   def mark(label):
    x=js('mark7',label)
    print(dest.stem,x['marks'][-1],flush=True)
    dest.write_text(json.dumps({**x,'browser':b.version,'html':hashlib.sha256(body).hexdigest()},ensure_ascii=False))
   def act(k):t.locator('[data-do="'+k+'"]:visible').first.tap()
   t.goto(url);t.wait_for_selector('#enterGame')
   js("pref.quality='low'");mark('cover')
   t.tap('#enterGame');t.wait_for_selector('#front.live');t.wait_for_selector('#introGate',state='detached')
   js("()=>{pref.quality='low';resize()}");mark('base')
   for j in range(2):
    act('settings');t.wait_for_function("panel==='settings'");mark('settings'+str(j))
    t.keyboard.press('Escape');t.wait_for_function("!modal.open");mark('back'+str(j))
   act('mode-raid');act('start');t.fill('#seed','73');mark('plan')
   act('launchRaid');t.wait_for_function("state==='play'");mark('ready')
   for j in range(2):
    t.keyboard.press('b');t.wait_for_function("pouch.open");mark('pack'+str(j))
    t.keyboard.press('Escape');t.wait_for_function("!pouch.open");mark('resume'+str(j))
   b.close()
