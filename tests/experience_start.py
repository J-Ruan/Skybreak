"""Cold presentation attribution only. No timings imported into paired scores."""
from pathlib import Path
from rig8 import sync_playwright,which
import sys,json,hashlib
source=Path(sys.argv[1])
dest=Path(sys.argv[2]);assert not dest.exists()
url='https://boot.test/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 t=b.new_page(offline=True,viewport=dict(width=844,height=390),has_touch=True)
 t.route(url,lambda r:r.fulfill(content_type='text/html;charset=utf-8',body=source.read_bytes()))
 t.on('pageerror',lambda e:print('ERROR',e,flush=True))
 t.goto(url);t.wait_for_selector('#enterGame')
 t.evaluate("""()=>{
  pref.quality='low';
  const d=window.bootRecord={entries:[],raf:[],tasks:[]};
  new PerformanceObserver(a=>a.getEntries().forEach(e=>d.tasks.push([e.startTime,e.duration]))).observe({type:'longtask'});
  const except=new Set(['paint','show','createRig','lighting','buildBay','makeHangar','city']);
  function trace(f,label,wrap=x=>x){
    return function(...a){
      const i=[label,performance.now()],v=f.apply(this,a);i.push(performance.now());
      if(i[2]-i[1]>4||except.has(label))d.entries.push(i);
      if(v instanceof Promise)v.then(()=>i.push(performance.now()));
      return wrap(v)
    }
  }
  for(const k of ['clientWaitSync','getProgramParameter','getShaderParameter','texImage2D','texSubImage2D','drawElements','drawArrays','linkProgram','getUniformLocation','checkFramebufferStatus']){
    const p=WebGL2RenderingContext.prototype;p[k]=trace(p[k],k)
  }
  createRig=trace(createRig,'createRig');lighting=trace(lighting,'lighting');
  buildBay=trace(buildBay,'buildBay');city=trace(city,'city');
  makeHangar=trace(makeHangar,'makeHangar',r=>{
   r.paint=trace(r.paint,'paint');r.show=trace(r.show,'show');return r
  });
  const frame=()=>{d.raf.push([performance.now(),!!display,!!rig,front.classList.contains('live'),live,display?.info.render.triangles,display?.info.render.calls]);
    if(d.raf.filter(r=>r[3]).length<10)requestAnimationFrame(frame)};
  requestAnimationFrame(frame)
 }""")
 t.tap('#enterGame')
 t.wait_for_function('bootRecord.raf.filter(v=>v[3]).length===10',timeout=90000)
 d=t.evaluate('bootRecord')
 d['html']=hashlib.sha256(source.read_bytes()).hexdigest()
 dest.write_text(json.dumps(d))
 print(d['raf'][-11:]);print(sorted(d['entries'],key=lambda v:v[1]-v[2])[:15])
 b.close()
