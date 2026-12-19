"""Every weapon, one uncut empty reload in the range. No sound, 5 ticks per frame."""
import base64,hashlib,json,subprocess,sys,tempfile
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from rig8 import root,rig
out=Path(sys.argv[1]);out.mkdir(exist_ok=True,parents=True)
meta={'sha256':hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest(),'fps':20,'takes':[]}
with tempfile.TemporaryDirectory() as tmp,rig((640,360)) as (page,js,_):
 js("""()=>{
  pref.mute=true;pref.shake=false;front.hidden=true;overlay.hidden=false;state='play';
  resetGame('range',{seed:41,practice:true,id:2,cfg:{}});
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  canvas.width=W;canvas.height=H;
  window.armForTake=id=>{
    resetInput();Object.assign(s.lab,{id:id===14?2:id,cfg:{},distance:10,cover:0,drill:0,type:0,infinite:false});
    resetLab();G.slots.side=makeItem('w14');if(id===14)selectSlot('side');
    refreshGear();advance8(75);
    if(p.mode!==id||p.swap||p.reload)throw Error('slot '+id);
    activeGun().rounds=p.ammo[id]=0;
    return guns[id].name
  };
  window.nextFrame=()=>{
    advance8(5);render(.05);ctx.drawImage(cv,0,0,W,H);ctx.drawImage(hud,0,0,W,H);
    const gl=display.getContext();
    if(gl.getError()||gl.isContextLost()||state!=='play')throw Error('GL or range');
    return [p.mode,p.reload,p.ammo[p.mode],!!p.chamber[p.mode],canvas.toDataURL('image/jpeg',.95).split(',')[1]]
  }
 }""")
 frame=0
 for i in [2,0,4,10,14,1,3,5,6,7,8,9,11,12,13]:
  take={'name':js('armForTake',i),'first':frame,'frames':[]}
  done=0
  for j in range(160):
   if j==4:page.keyboard.press('r')
   row=js('nextFrame()')
   image=base64.b64decode(row.pop())
   assert row[0]==i and len(image)>5000
   (Path(tmp)/f'{frame:04d}.jpg').write_bytes(image)
   if (not j or len(take['frames']) and take['frames'][-1][1]<.36<=row[1]):
    (out/f'{i:02d}-{"reload" if j else "ready"}.jpg').write_bytes(image)
   take['frames'].append(row)
   frame+=1
   if j>=4 and not row[1]:
    done+=1
    if done==5:break
  assert done==5 and row[2]>0 and not row[3] and any(r[1]>.62 and r[3] for r in take['frames']),take['name']
  meta['takes'].append(take)
  print(i,take['name'],take['first'],frame-1,flush=True)
 subprocess.run(['ffmpeg','-v','error','-y','-framerate','20','-i',str(Path(tmp)/'%04d.jpg'),'-pix_fmt','yuv420p','-c:v','libx264','-preset','fast','-crf','16','-movflags','+faststart',out/'reload.mp4'],check=True)
 (out/'takes.json').write_text(json.dumps(meta,separators=(',',':')))
 print('PASS',frame,'frames')
