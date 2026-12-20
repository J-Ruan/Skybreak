"""Upgrade and UI/denied-context checks. No local data or permissions are used."""
from listen6 import rig,init,save
from pathlib import Path
import sys
out=Path(sys.argv[1]);out.mkdir(parents=True)
with rig((844,390),touch=True,auto=False) as (t,js,_):
 t.add_init_script(init)
 t.reload()
 t.keyboard.press('Enter');t.wait_for_selector('#introGate',state='detached')
 js("async()=>{await manifest.refresh();pref.quality='low';await prepare();resize()}")
 data=js("""()=>{
   const d=structuredClone(manifest.data);
   delete d.settings.voice;delete d.settings.dynamics;
   Object.assign(d.settings,{fx:.35,music:.25,mute:true});
   localStorage.setItem('skybreak.manifest.3',JSON.stringify(d));
   return {profile:d.profileId,before:Sound.stats()}
 }""")
 def enter():
  t.reload();t.keyboard.press('Enter');t.wait_for_selector('#introGate',state='detached')
  js("async()=>{await manifest.refresh();pref.quality='low';await prepare();resize()}")
  return js('[pref.fx,pref.music,pref.voice,pref.mute,pref.dynamics,manifest.data.profileId]')
 data['inherited']=enter()
 js("openScreen('settings')")
 for k,v in [('fx',.6),('voice',.2),('music',.05),('dynamics','night')]:
  t.locator('[data-opt='+k+']').evaluate("(o,v)=>{o.value=v;o.dispatchEvent(new Event('input',{bubbles:true}))}",v)
 data['adjusted']=js("[pref.fx,pref.music,pref.voice,pref.mute,pref.dynamics,manifest.data.profileId]")
 t.screenshot(path=out/'settings.jpg',quality=92)
 data['reload']=enter()
 data['rejected']=js("""()=>{
    window.AudioContext=function(){throw new Error('denied')};
    Sound.unlock();pref.mute=false;sync();
    state='play';front.hidden=true;overlay.hidden=false;
    resetGame('range',{practice:true,id:2,cfg:{},seed:41});
    advance8(90);p.shot=true;advance8(12);render(.016);
    return {fired:s.bullets,stats:Sound.stats(),hash:JSON.parse(localStorage.getItem('skybreak.manifest.3')).profileId,mode:s.mode}
 }""")
 save(out/'compat',data);print(data)
 assert data['inherited']==[.35,.25,.35,True,'field',data['profile']]
 assert data['reload']==data['adjusted']==[.6,.05,.2,True,'night',data['profile']]
 assert data['rejected']['fired']==1 and data['rejected']['hash']==data['profile']
