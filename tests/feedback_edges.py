"""Cover startup without WebGL2 and isolated low-HP, mouse and discharge gates."""
from rig8 import rig,root
with rig((800,450),auto=False) as (t,js,_):
 t.add_init_script("""const get=HTMLCanvasElement.prototype.getContext;
 HTMLCanvasElement.prototype.getContext=function(k,...args){return k==='webgl2'?null:get.call(this,k,...args)}""")
 t.reload();t.click('#enterGame');t.wait_for_selector('#introGate',state='detached')
 js('pref.quality="low";lobby.frame(999)')
 t.wait_for_function("live||document.querySelector('#dock [data-base=store]')")
 print('Without WebGL2',js("live?display.getContext().getParameter(display.getContext().VERSION):document.querySelector('#dock').innerText"))
 t.click('#storageLink')
 assert js('modal.open')
 print('PASS storage reachable')
with rig((800,450)) as (t,js,_):
 js("""()=>{
   pref.mute=true;front.hidden=true;overlay.hidden=false;state='play';
   resetGame('range',{id:2,cfg:{},seed:41,practice:true});advance8(75);
   p.safe=0;hurt(78,p.pos.clone().add(new V(4,0,0)));render(.016)
 }""")
 assert js("p.hp===22&&s.bearings.length===1")
 t.screenshot(path=root.parent/'test-output/low.jpg')
 print('PASS low health',js('[p.hp,s.bearings[0].angle]'))
 t.mouse.move(425,215);t.mouse.down(button='right');js('advance8(60)')
 assert js("p.aim>.95")
 t.mouse.click(425,215);t.mouse.up(button='right');js('advance8(15);render(.016)')
 assert js('s.bullets===1&&p.ammo[p.mode]===29')
 print('PASS mouse')
 t.keyboard.press('p');assert js("state==='paused'")
 t.keyboard.press('p');t.wait_for_function("state==='play'")
 js('advance8(30);render(.016)')
 assert js("s.bullets===1&&p.ammo[p.mode]===29")
 print('PASS no repeat on pause/resume')
