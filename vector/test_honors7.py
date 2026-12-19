"""Unlocked fixture confined to this fresh browser. Real wardrobe, camera, audio and depot UI."""
from enter8 import enter8
from test_bundle import root,which,sync_playwright
from sys import argv
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 url='https://unlocked.test/local'
 c=b.new_context(offline=True,viewport=dict(width=1600,height=900))
 c.route(url,lambda r:r.fulfill(content_type="text/html;charset=utf-8",body=(root/'Skybreak.html').read_bytes()))
 c.add_init_script("""const raf=requestAnimationFrame.bind(window);requestAnimationFrame=f=>f.name==='loop'?0:raf(f);
  const play7=AudioBufferSourceNode.prototype.start;
  window.lines7=[];
  AudioBufferSourceNode.prototype.start=function(...args){lines7.push(this.buffer?.duration);return play7.apply(this,args)}""")
 t=c.new_page();errors=[]
 t.on('pageerror',lambda e:errors.append(e.stack))
 js=t.evaluate
 t.goto(url);enter8(t)
 def snap(name):
  if '--capture' in argv:t.screenshot(path=root/'phase7'/(name+'.jpg'),quality=94)
 def trigger(action):
  t.locator('#modal [data-do="d7:'+action+'"]').first.click()
 def wait(v):t.wait_for_function(v)
 def write(action):
  r=js("manifest.data.rev");trigger(action);wait('manifest.data.rev>'+str(r))
 js("""async()=>{
   await manifest.refresh();await prepare();
   await manifest.update(manifest.data.rev,d=>{
     const b=d.book;
     b.story=6;b.xp=career.threshold(30);
     b.crew.forEach(o=>o.xp=600);
     career.weapons.slice(0,14).forEach(k=>b.arms[k].xp=900);
     d.operator=2;d.settings.primary=3;
     const w=mint('w3',1);d.stock.push(w);d.kit=[w.pid];
     career.claim(d,'all');return d
   });
   lobby.frame(performance.now()+500);await portraits.ready();lobby.frame(performance.now()+1500);lobby.update()
 }""")
 t.click('[data-base=archive]')
 write('frame');trigger('tab:1');write('wear:badge:c1');write('wear:title:c6')
 trigger('tab:5')
 for i in range(8):
  js("lines7.length=0")
  trigger('listen:'+str(i))
  duration=(root/'comms'/f'{i+9}.s16').stat().st_size/(2*24000)
  assert js("lines7.some(n=>Math.abs(n-"+str(duration)+")<.002)"),(i,js('lines7'))
 for k in ['voice','pose','mark']:write(k+':2')
 trigger('tab:4');trigger('gun:3')
 for k in ['plan','paint:6','plate:3','freight']:write(k)
 snap('honors')
 assert js("manifest.data.stock.length===1&&quoteDeal({op:'blueprint',pid:manifest.data.kit[0]}).delta<0")
 trigger('close')
 print('PASS eight new voice buffers and loadout actions, preset requires purchases, empty entitlement gives no items',flush=True)
 print(js("""async()=>{
   const room=lobby.view;
   const a=room.show(2,3,{},kitOf(manifest.data));
   await portraits.ready();
   if(!a.userData.patch.visible||!a.userData.hold.copy.children.some(n=>n.isGroup&&n.visible&&n.children.length===2))throw Error('patch or plate');
   const error=window.grip7=()=>{
     let v=0;
     for(const [side,point] of [['.L',a.userData.hold.left],['.R',a.userData.hold.right]]){
       const target=a.getObjectByName('stock').localToWorld(point.clone()),actual=a.getObjectByName('wrist'+side).getWorldPosition(new V());
       v=max(v,actual.distanceTo(target))
     }
     return v
   };
   let worst=0;
   for(let i=0;i<14;i++){
     room.show(2,i,{});
     const arm=rig.customize(i,{}),body=arm.body.map(n=>new T.Mesh(n.geometry,n.material));
     const plates=arm.badges.get(arm.plate);
     for(const m of plates.children){
       const d=Math.sign(m.position.x);
       const ray=new T.Raycaster(new V(.25*d,m.position.y,m.position.z),new V(-d,0,0));
       const hit=ray.intersectObjects(body,false)[0];
       const clear=hit&&abs(m.position.x)-abs(hit.point.x);
       if(!hit||clear<.0001||clear>.005)throw Error('receiver '+i+' / '+clear)
     }
     for(const inspect of [0,.25,.7,1]){
       a.userData.update(3,0,0,1,0,{inspect,salute:true});
       a.updateMatrixWorld(true);worst=max(worst,error())
     }
   }
   if(worst>.012)throw Error('grip '+worst);
   lobby.update();room.show(2,3,{});room.paint(3.25,.14,.58,.61,0);
   return ['PASS decorated inspection max wrist error',worst,career.finish(3,{}),career.plate(3)]
 }"""),flush=True)
 snap('insignia')
 t.click('[data-base=shop]')
 for k in ['coat','confirm','supply','confirm']:
  t.click('[data-stock="'+k+'"]')
 wait("manifest.data.book.claims.shop&&manifest.data.stock.length>=4")
 t.click('[data-stock=close]')
 t.click('[data-base=archive]');write('reset')
 assert js("manifest.data.book.claims.shop&&!career.plate(3)&&!career.finish(3,{})")
 trigger('close')
 print('PASS market real quote and reset, unlock retained')
 assert not errors,errors
 b.close()
