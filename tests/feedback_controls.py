"""Playwright synthetic touch and no-WebGL recovery. Offline origin, disposable profile."""
from rig8 import rig,root
with rig((844,390),touch=True,auto=False) as (t,js,_):
 t.tap('#enterGame');t.wait_for_selector('#introGate',state='detached')
 js("""async()=>{
   pref.quality='low';pref.mute=true;sync();await manifest.refresh();await prepare();resize();
   front.hidden=true;overlay.hidden=false;state='play';resetGame('range',{practice:true,seed:41,id:2,cfg:{}});
   document.body.classList.add('touch');advance8(70);drawHUD()
 }""")
 for w,h in [(844,390),(390,844)]:
  t.set_viewport_size(dict(width=w,height=h));js('resize();resetLab();advance8(68);drawHUD()')
  t.tap('[data-touch=aim]');js('advance8(50)')
  assert js('p.aim>.95')
  t.tap('[data-touch=fire]');js('advance8(20);render(.02)')
  assert js('s.lab.shots===1&&p.ammo[2]===29&&pref.mute')
  print('PASS simulated touch ADS/fire, muted',w,h,js('[W,H,s.lab.hits]'))
  t.screenshot(path=root.parent/'test-output'/f'touch-{w}.jpg')
 angles=js("""()=>[false,true].map(enabled=>{
  resetLab();advance8(68);p.yaw=.012;input.fire=true;pref.assist=enabled;s.lab.noAssist=false;
  aimHelp(.01);return p.yaw
 })""")
 assert angles[0]==.012 and angles[1]<angles[0],angles
 print('PASS assist gate',angles)
with rig((800,450),auto=False) as (t,js,_):
 t.add_init_script("""const original=HTMLCanvasElement.prototype.getContext;
 HTMLCanvasElement.prototype.getContext=function(key,...rest){
   return key.startsWith('webgl')?null:original.call(this,key,...rest)
 }""")
 t.reload();t.click('#enterGame');t.wait_for_selector('#introGate',state='detached')
 js('lobby.frame(999)');t.wait_for_selector('#dock [data-base=store]',state='attached')
 assert js('!live&&document.querySelector("#dock").innerText.includes("档案救援")')
 t.click('#dock [data-base=store]');assert js('modal.open')
 print('PASS neither WebGL2 nor WebGL1, rescue',js("content.innerText.slice(0,55)"))
