"""B3-22. Real tick, read-only contact logging, front-end Tab and comparison snapshots."""
from rig8 import rig,root
import hashlib,json,sys
from pathlib import Path
out=Path(sys.argv[1])
out.mkdir(exist_ok=True,parents=True)
with rig((1280,720),auto=False) as (page,js,_):
 page.add_init_script("window.rs=41;Math.random=()=>((rs=Math.imul(1664525,rs)+1013904223>>>0)/4294967296)")
 page.reload();page.keyboard.press('Enter');page.wait_for_selector('#introGate',state='detached')
 js("""async()=>{
   pref.mute=true;pref.quality='low';pref.shake=pref.assist=false;
   await manifest.refresh();await prepare();resize();
   front.hidden=true;overlay.hidden=false;state='play';resetGame('range',{practice:true,seed:41,id:7,cfg:{}});
   const hit=labHit;
   labHit=(...args)=>{const x=hit(...args);contacts4.push(s.lab.last);return x};
   window.prep4=(id=7,distance=25,type=3,cover=1)=>{
    Object.assign(s.lab,{id,cfg:{},distance,type,helmet:3,vest:5,plate:1,cover,noAssist:true});
    s.time=0;resetLab();advance8(70);input.aim=true;advance8(65);rs=63;window.contacts4=[]
   };
   window.fire4=(steps=75)=>{p.shot=true;advance8(steps)};
   prep4();fire4(37);render(.016)
 }""")
 result={'html':hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest()}
 def snap(name):
  page.screenshot(path=out/(name+'.jpg'),quality=85)
 def tab(name):
  page.keyboard.press('Tab');page.wait_for_selector('#modal[data-screen=lab]')
  snap(name)
  result[name]=js("()=>({ui:content.innerText,record:labRecord(),contacts:contacts4,ammo:p.ammo[p.mode]})")
  page.keyboard.press('Tab')
  return result[name]['record']
 r=tab('tab')
 assert r['absorbed']==1 and r['contacts']==1 and r['effective']==r['misses']==0
 for size in [(844,390),(390,844)]:
  page.set_viewport_size(dict(zip(('width','height'),size)))
  js('resize();s.lab.cleanHUD=innerWidth<innerHeight;render(.016)')
  snap('hud'+str(size[0]));tab('tab'+str(size[0]))
 page.set_viewport_size({'width':1280,'height':720})
 js('resize();s.lab.cleanHUD=false;prep4(10,10,5,0);fire4();render(.016)')
 r=tab('dual')
 assert r['shots']==r['pellets']==r['hits']==1 and r['contacts']==len(r['marks'])==2
 js("prep4(2,10,0,0);p.yaw=PI/2;fire4(120)")
 assert tab('miss')['misses']==1
 js("p.yaw=0;p.pitch=-Math.atan(.44/10);fire4()")
 r=tab('second')
 assert r['shots']==2 and r['hits']==r['misses']==1 and not r['groups'][0]['first']
 js("prep4(10,100,0,0);fire4(1)")
 r=tab('flying')
 assert r['pending']==1 and r['misses']==0
 js('advance8(110)')
 r=tab('landed')
 assert not r['pending'] and r['hits']+r['misses']==1
 result['mixed']=js("""()=>{
   for(const cover of [1,0])for(let d=5;d<=25;d++)for(let i=1;i<=15;i++){
    prep4(7,d,3,cover);rs=i;fire4();
    if(contacts4.some(q=>q.loss)&&contacts4.some(q=>!q.loss&&q.absorbed))
     return {d,i,cover,contacts:contacts4,record:labRecord(),ammo:p.ammo[7],sent:guns[7].pellets}
   }
 }""")
 m=result['mixed'];print('mixed',m,flush=True)
 assert m and m['sent']==9 and m['ammo']==19 and m['record']['effective']==m['record']['shots']==1 and m['record']['absorbed']==0
 result['overflow']=js("""()=>{
   prep4(2,5,0,0);s.lab.infinite=true;
   for(let i=0;i<170;i++){p.yaw=0;p.pitch=-.09;fire4(110)}
   const r=labRecord();labPanel();labAction('labSample');const old=JSON.stringify(s.lab.samples);
   labAction('target3');labAction('distance3');
   if(s.lab.groups.size||s.lab.shots||JSON.stringify(s.lab.samples)!==old)throw Error('isolation');
   for(let i=0;i<2;i++){closeModal();state='play';fire4();labPanel();labAction('labSample')}
   if(s.lab.samples.length!==2)throw Error('two retained');
   labAction('labClear');if(s.lab.samples.length)throw Error('clear');
   return [r.shots,r.hits,r.contacts,r.marks.length,r.groups[0].points.length]
 }""")
 print(result['overflow'])
 assert result['overflow']==[170,170,170,160,80]
 (out/'lab.json').write_text(json.dumps(result,ensure_ascii=False,indent=1))
