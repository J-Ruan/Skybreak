"""Real lobby, offline. Select through the roster. Freeze only the clock for photos."""
from enter8 import enter8
from pathlib import Path
from shutil import which
from sys import argv
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parent
folder=root/'phase7'/'portrait'
folder.mkdir(exist_ok=True,parents=True)
url='https://portrait.test/base'
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 page=b.new_page(offline=True,viewport=dict(width=1600,height=900),has_touch=True)
 page.set_default_timeout(120000)
 page.route(url,lambda r:r.fulfill(content_type='text/html;charset=utf-8',body=(root/'Skybreak.html').read_bytes()))
 page.on('request',lambda r:errors.append(r.url[:100]) if r.url!=url else None)
 page.on('console',lambda m:errors.append(m.text[:400]) if m.type=='error' else None)
 page.on('pageerror',lambda m:errors.append(m.stack[:500]))
 page.add_init_script("""(()=>{
   const next=requestAnimationFrame.bind(window);
   requestAnimationFrame=f=>f.name==='loop'&&document.querySelector('#front.live')?0:next(f)
 })()""")
 js=page.evaluate
 page.goto(url);enter8(page)
 page.wait_for_selector('#front.live')
 def snap(name):
  if '--capture' in argv:page.screenshot(path=folder/(name+'.jpg'),quality=96)
  print(name,flush=True)
 js("""()=>{
   pref.quality='high';resize();
   display.info.autoReset=false;
   window.actorPhoto=async (i,yaw,z,inspect=0,time=2.54)=>{
     const room=lobby.view,w=primaryGun(),a=room.show(i,w,bench.read(w),[]);
     await portraits.ready();
     for(const map of portraits.maps.values())if(!map.image?.width)throw Error('map');
     const head=a.userData.head;
     const [skin,right,left,brow,lashes]=head.children.filter(m=>m.name);
     const blink=3.62+i*.093-i*.43+.078;
     const pose=t=>a.userData.update(t,0,0,1,0,{inspect});
     pose(blink);
     if(skin.morphTargetInfluences[0]<.99||lashes.morphTargetInfluences[0]<.99)throw Error('blink');
     const old=right.quaternion.clone(),b=brow.morphTargetInfluences[0];
     pose(blink+.63);
     if(skin.morphTargetInfluences[0]!==0||!right.quaternion.angleTo(old)||b===brow.morphTargetInfluences[0]||right===left)throw Error('gaze');
     a.userData.setClose(true);
     const chest=a.userData.chest.children.find(p=>p.geometry?.userData.far);
     const near=chest.geometry;
     a.userData.setClose(false);
     const far=chest.geometry;
     if(far.index.count>=near.index.count||far.attributes.position!==near.attributes.position)throw Error('LOD');
     display.info.reset();
     room.paint(time,yaw,z,inspect,0);
     const x=head.getWorldPosition(new THREE.Vector3()).project(room.cam);
     if(Math.abs(x.x)>.8||Math.abs(x.y)>.96)throw Error('out of frame '+x.toArray());
     return [skin.geometry.index.count/3,near.index.count/3,far.index.count/3,display.info.render.calls,display.info.render.triangles]
   }
 }""")
 js('actorPhoto(0,-.13,0)')
 snap('base')
 page.click('[data-base=roles]')
 for i,yaw in enumerate([-.23,.34,-.07,.36,-.32,-.27,.37,-.21]):
  page.click('[data-base=role'+str(i)+']')
  page.wait_for_function('manifest.data.operator==='+str(i))
  print('face/chest near/far/calls/triangles',js('actorPhoto(%d,%s,1.76)'%(i,yaw)))
  snap('role'+str(i))
  if i==0:
   js('actorPhoto(0,.19,1.76,0,.078)')
   snap('blink')
  if i==1:
   js('actorPhoto(1,.41,1.42)')
   snap('drone')
  if i==4:
   js('actorPhoto(4,.54,.65,1)')
   snap('inspect')
  if i==6:
   js('actorPhoto(6,2.58,.24)')
   snap('frame')
 print('PASS all 8 rigs, materials, animation channels, shared LOD buffers')
 page.click('[data-base=role0]')
 page.wait_for_function('manifest.data.operator===0')
 js('pref.reduced=true;pref.quality="auto";window.clock6=performance.now()+5000')
 for w,h in [(1366,768),(844,390),(390,844)]:
  page.set_viewport_size(dict(width=w,height=h))
  js('resize()')
  assert js("""()=>{
   const p=$('#pose').getBoundingClientRect(),r=$('#recruit').getBoundingClientRect();
   return p.left>=0&&p.right<=innerWidth&&(p.bottom<=r.top||p.right<=r.left)
  }"""),('roster overlaps camera controls',w)
  for k in ['reset','portrait','turn','reset']:
   page.tap('#pose [data-base='+k+']')
   distance,yaw=js("""()=>{
    display.getContext().finish();
    lobby.frame(clock6+=500);
    return [lobby.view.cam.position.z,lobby.view.actor.rotation.y]
   }""")
   print(w,k,distance,yaw,flush=True)
   if k=='portrait':
    assert distance<1.6 and abs(yaw+.23)<.001
    snap('touch'+str(w))
   if k=='reset':assert distance>4
   if k=='turn':assert yaw>1.3
 assert not errors,errors
 print('PASS offline camera controls and touch targets')
 b.close()
