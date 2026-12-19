"""Real WebGL/HUD + original game sound graph rendered on the same 10 ms clock."""
from rig8 import rig, root
from pathlib import Path
import base64,json,hashlib,subprocess,sys
out=root.parent/'test-output'/'film'
out.mkdir(exist_ok=True,parents=True)
old=out/'before.html'
old.write_bytes(subprocess.check_output(['git','show','53aa1e5:dist/Skybreak.html'],cwd=root))
# One continuous take per row. Starting ammo, target type and cover are reset between takes.
takes=[('akm',2,0,0,40),('wood',2,1,0,18),('steel',2,2,0,18),
       ('p90',0,0,3,25),('belt',4,0,0,32),('bolt',10,0,0,34),('fall',2,0,0,32)]
for name,path in [('before',old),('after',root/'Skybreak.html')]:
 if len(sys.argv)>1 and name not in sys.argv:continue
 dst=out/name;dst.mkdir(exist_ok=True)
 with rig((640,360),source=path,auto=False) as (page,js,_):
  page.add_init_script("""let seed3=41; Math.random=()=>((seed3=Math.imul(1664525,seed3)+1013904223>>>0)/4294967296);
   window.clock3=0;
   window.AudioContext=function(){
     const ac=window.mix3=new OfflineAudioContext(1,24000*11,24000);
     return new Proxy(ac,{get:(o,k)=>{
       if(k==='currentTime')return clock3;
       if(k==='state')return 'running';
       const v=o[k];return typeof v==='function'?v.bind(o):v
     }})
   }""")
  page.reload();page.keyboard.press('Enter');page.wait_for_selector('#introGate',state='detached')
  js("""async()=>{
   pref.assist=pref.shake=false;pref.mute=false;pref.quality='low';
   await manifest.refresh();await prepare();resize();Sound.set(.85,0);Sound.unlock();
   front.hidden=true;overlay.hidden=false;state='play';resetGame('range',{practice:true,seed:41,id:2,cfg:{}});
   const cv3=document.createElement('canvas'),a=cv3.getContext('2d');
   cv3.width=W;cv3.height=H;
   const cue=Sound.cue,hit=impacts.hit;
   window.log3=[];
   Sound.cue=function(id,...rest){log3.push([clock3,id]);return cue(id,...rest)};
   impacts.hit=function(...args){log3.push([clock3,args[2]]);return hit(...args)};
   window.setup3=([id,cover,type])=>{
    resetInput();Object.assign(s.lab,{id,cover,type,cfg:{},distance:10,noAssist:true,cleanHUD:true});
    resetLab();advance8(75);seed3=41;
   };
   window.frame3=(f)=>{
     for(let j=0;j<5;j++){clock3=(f*5+j)/100;advance8(1)}
     render(.05);
     a.drawImage(cv,0,0,W,H);a.drawImage(hud,0,0,W,H);
     if(display.getContext().getError()||state!=='play')throw Error('frame');
     return [p.aim,s.bullets,p.ammo[p.mode],s.lab.hits,s.lab.total,p.hp,p.returnPitch,cv3.toDataURL('image/jpeg',.93).split(',')[1]]
   };
   window.sound3=async()=>{
    const mix=(await mix3.startRendering()).getChannelData(0),pcm=new Int16Array(mix.length);
    for(let i=0;i<mix.length;i++)pcm[i]=clamp(mix[i],-1,1)*32767;
    let str='';for(const x of new Uint8Array(pcm.buffer))str+=String.fromCharCode(x);
    return btoa(str)
   }
  }""")
  data={'html':hashlib.sha256(path.read_bytes()).hexdigest(),'frames':[],'takes':{}}
  for key,id,cover,kind,count in takes:
   js('setup3',[id,cover,kind]);frame=len(data['frames']);data['takes'][key]=frame
   for j in range(count):
    if key=='akm':
     if j==0:page.keyboard.down('d')
     if j==5:page.keyboard.up('d');page.keyboard.down('a')
     if j==10:page.keyboard.up('a')
    if key=='fall':
     if j==2:js('p.safe=0;hurt(5,p.pos.clone().add(new V(5,0,0)))')
     if j==16:js('playerLanding(12)')
    else:
     if j==(16 if key=='akm' else 1):js('input.aim=true')
     if j==(23 if key=='akm' else 8):page.keyboard.down('j')
     if j==dict(akm=28,p90=19,belt=24).get(key,9):page.keyboard.up('j')
     if j==(35 if key=='akm' else 11 if key=='bolt' else 99):js('input.aim=false')
    row=js('frame3',frame+j)
    (dst/f'{frame+j:03d}.jpg').write_bytes(base64.b64decode(row.pop()))
    data['frames'].append(row)
   print(name,key,frame,row,flush=True)
  data['events']=js('log3')
  (out/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False))
  (dst/'sound.raw').write_bytes(base64.b64decode(js('sound3()')))
  for i in [0,4]:
   js("setup3",[i,0,0]);js("activeGun().rounds=p.ammo[p.mode]=0")
   for index in range(95):
    r=js('frame3',index)
    if js("p.reload>=.36"):
     (out/f'{name}-{i}.jpg').write_bytes(base64.b64decode(r[-1]));break
