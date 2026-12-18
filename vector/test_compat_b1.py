"""Restore a real test-9 export in a fresh profile, then compare sightlines."""
from rig8 import *
from subprocess import check_output
from tempfile import TemporaryDirectory
import json
def inspect(t,js):
 return js("""()=>{
  pref.mute=true;front.hidden=true;overlay.hidden=false;state='play';
  resetGame('royale',{seed:41,n:32,practice:true,weather:7});
  const rays=[
   ['window',[81,2,-114],[81,2,-120]],
   ['door',[76,1,-114],[76,1,-120]],
   ['upper opening',[76,5.85,-114],[76,5.85,-120]],
   ['roof',[76,10,-123],[76,6,-123]],
   ['stairs',[81,1,-108],[81,1,-116]],
   ['bridge side',[180,.7,110],[180,.7,117]],
   ['over rail',[180,1.7,110],[180,1.7,117]]
  ].map(([name,a,b])=>[name,lineOfFire(new V(...a),new V(...b))]);
  const count=walls.length;
  home();return [rays,count]
 }""")
with TemporaryDirectory() as tmp:
 path=Path(tmp)/'test9.html'
 path.write_bytes(check_output(['git','show','08654d3:vector/Skybreak.html'],cwd=root))
 with rig((1366,768),source=path) as (t,js,_):
  archive9=js("""async x=>{
    const old=manifest.preview(x);
    await manifest.restore(old,manifest.data.rev);
    return archive.pack(manifest.data)
  }""",(root/'phase9/test8.json').read_text())
  rays=inspect(t,js)
 with rig((1920,1080),auto=False) as (t,js,_):
  assert js('front.inert&&!live&&!localStorage.length')
  t.screenshot(path=root/'beta1/cover.jpg',quality=92)
  t.click('#enterGame');t.wait_for_selector('#introGate',state='detached')
  js("async()=>{await manifest.refresh();pref.quality='low';await prepare();resize()}")
  js('async x=>{await manifest.restore(manifest.preview(x),manifest.data.rev)}',archive9)
  for k in ('stock','coins','kit','insured','book','plans','workshop'):
   assert js('k=>manifest.data[k]',k)==json.loads(archive9)[k],k
  print('PASS 9 restore',js('manifest.data.stock.length'))
  actual=inspect(t,js)
  print('rays/count',rays,actual)
  assert actual==rays and [v for k,v in rays[0]]==[False,False,True,False,False,False,True]
  print('PASS rays')
  t.reload();assert js('front.inert&&!live&&!document.pointerLockElement')
  t.keyboard.press('Enter');t.wait_for_selector('#introGate',state='detached')
  assert js("async()=>{await manifest.refresh();return manifest.data.coins}")==json.loads(archive9)['coins']
  print('PASS offline reload')
