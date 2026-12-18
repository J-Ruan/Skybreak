"""20 night drives through dossier, warehouse and report on one live renderer."""
from enter8 import enter8
from test_bundle import root,sync_playwright,which
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 t=b.new_page(offline=True,viewport=dict(width=844,height=390),has_touch=True)
 errors=[]
 t.on('pageerror',lambda e:errors.append(e.stack))
 t.on('console',lambda e:errors.append(e.text[:200]) if e.type=='error' else None)
 url='https://cycles.test/local'
 t.route(url,lambda r:r.fulfill(content_type='text/html; charset=utf-8',body=(root/'Skybreak.html').read_bytes()))
 t.add_init_script("""(()=>{
  const f=requestAnimationFrame.bind(window);requestAnimationFrame=cb=>cb.name==='loop'?0:f(cb);
  const add=EventTarget.prototype.addEventListener,remove=EventTarget.prototype.removeEventListener;
  const regs=new Map();
  const targets=['window','document','canvas'];
  EventTarget.prototype.addEventListener=function(type,cb,opts){
    const x=this===window?0:this===document?1:this instanceof HTMLCanvasElement?2:-1;
    if(x>=0&&!opts?.once)regs.set(cb,targets[x]+'.'+type);
    return add.apply(this,arguments)
  };
  EventTarget.prototype.removeEventListener=function(type,cb){regs.delete(cb);return remove.apply(this,arguments)};
  let voices=0,started=0;
  const play=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){
    voices++;started++;this.addEventListener('ended',()=>voices--,{once:true});return play.apply(this,args)
  };
  window.gauges7=()=>[regs.size,voices,started]
 })()""")
 t.goto(url);enter8(t)
 js=t.evaluate
 js("""async()=>{
   await manifest.refresh();
   await manifest.update(manifest.data.rev,d=>{d.book.track=1;d.settings.reduced=true;d.settings.quality='low';return d});
   pref.quality='low';pref.reduced=true;
   await prepare();resize();lobby.frame(performance.now()+400);await portraits.ready();lobby.frame(performance.now()+2000);
   window.gl7=display;window.runCycle=async i=>{
     await dossier.open(1);dossier.close();await depot.open();depot.back();
     await outfit();await start('raid',{id:uniqueId(),load:[],seed:0,contract:0});
     if(state!=='play'||!manifest.data.flight)throw Error('failed start');
     tick(.01);const id=s.run.id;
     climate.reset(0,7);p.pos.set(-3.81,0,10.71);p.eye.set(-3.81,1.72,10.71);
     if(!fleet.enter(fleet.cars[0]))throw Error('failed ride');
     input.forward=true;
     for(let n=0;n<75;n++)tick(.01);
     portDamage.hit(portDamage.list[0],888);
     render(.016);
     settleRaid(i%2?'超时':'阵亡');
     const r=manifest.data.book.reports[0];
     if(r.id!==id||r.serial!==i+1||!r.failure||r.port.boards!==1||r.port.metres<1||!r.port.breaks.some(Boolean))throw Error('no result');
     home();await dossier.open(6);dossier.action('d7:detail:'+r.serial);
     if(!document.querySelector('.paper7').textContent.includes('交战数据'))throw Error('no report');
     dossier.close();lobby.update();lobby.view.paint(2.1,-.1,0,0,0);
     if(gl7!==display||manifest.held||s.mission||s.raid||s.driver||fleet.cars.length||portDamage.events.length||modal.open||state!=='menu')throw Error('leak');
     return [display.info.memory.geometries,display.info.memory.textures,scene.children.length,lobby.view.bay.children.length,...gauges7()]
   }
 }""")
 t.tap('[data-base=archive]');t.tap('[data-do="d7:close"]')
 for i in range(20):
  a=js('runCycle('+str(i)+')')
  if i==5:stable=a[:5]
  if i>5:assert a[:5]==stable,(a,stable)
  print(i+1,'geometry textures field hangar listeners voices started',a,flush=True)
  if i in [5,19]:
   t.wait_for_timeout(2800)
   n=js('gauges7()')
   print('after sounds ended',n,flush=True)
   if i==5:idle=n[1]
   else:assert n[1]<=idle and n[2]>5
 assert not errors,errors
 print('PASS single renderer, 20 formal records, stable warm resources')
 b.close()
