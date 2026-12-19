"""Playwright keyboard and mouse, uncut DOM canvas + HUD, game's Web Audio graph on same clock."""
import base64,hashlib,json,sys,subprocess,tempfile
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from rig8 import rig,root
def record(src,out,i,dry=False):
 with rig((800,450),source=src,auto=False) as (page,js,_), tempfile.TemporaryDirectory() as tmp:
  tmp=Path(tmp)
  page.context.add_init_script("""(()=>{
    let n=41;Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
    window.clock=0;
    window.AudioContext=class extends OfflineAudioContext {
      constructor(){super(2,24000*32,24000);window.track=this}
      get currentTime(){return window.clock/100}
      resume(){return Promise.resolve()}
    }
  })()""")
  page.reload();page.keyboard.press('Enter');page.wait_for_selector('#introGate',state='detached')
  js("""async i=>{
   await manifest.refresh();pref.quality='low';await prepare();resize();
   front.hidden=true;overlay.hidden=false;state='play';resetInput();Sound.unlock();
   window.events2=[];const cue=Sound.cue;
   Sound.cue=(...args)=>{events2.push([clock,...args]);return cue(...args)};
   resetGame('range',{seed:41,practice:true,id:i,cfg:{}});
   Object.assign(s.lab,{id:i,cfg:{},distance:10,type:0,drill:0,cover:0,infinite:false});resetLab();
   G.slots.side=makeItem('w14');refreshGear();p.ammo[i]=i===10?2:4;
   const c=document.createElement('canvas');c.width=W;c.height=H;
   const pen=c.getContext('2d');
   window.frame2=draw=>{
     for(let k=0;k<5;k++){clock++;tick(.01)}
     Sound.exertion(p.sprint,p.stamina??100,p.breath||0);
     Sound.tick(.05,true,s.wave||1,p.move||0,!!p.dash,(p.hp||0)/100);
     let image;
     if(draw){
       render(.05);pen.drawImage(cv,0,0,W,H);pen.drawImage(hud,0,0,W,H);
       if(display.getContext().getError()||state!=='play')throw Error('interrupted');
       image=c.toDataURL('image/jpeg',.94).split(',')[1]
     }
     return [clock,p.mode,p.ammo[p.mode],p.reload,p.empty,p.aim,p.swap,s.bullets,p.chamber[p.mode],image]
   }
  }""",i)
  page.mouse.move(400,225)
  rows=[]
  def step(n=1):
   for j in range(n):
    r=js('a=>frame2(a)',not dry)
    data=r.pop()
    if data:(tmp/('%04d.jpg'%len(rows))).write_bytes(base64.b64decode(data))
    rows.append(r)
    if len(rows)%40==0:print(i,r,flush=True)
  def wait(expr):
   for _ in range(135):
    if js(expr):return
    step()
   raise AssertionError([expr,rows[-1]])
  def shoot():
   page.mouse.click(400,225);step(2)
  key=page.keyboard.press
  step(12);shoot();step(6);page.mouse.down(button='right');step(11)
  wait('!p.delay');shoot();step(3);page.mouse.up(button='right')
  if i!=10:
   page.mouse.down();wait('!p.ammo[p.mode]');page.mouse.up()
  wait('p.reload>0');wait('!p.reload');step(7)
  shoot();wait('!p.delay');key('r');wait('p.reload>0');wait('!p.reload');step(5)
  shoot();wait('!p.delay');key('r');wait('p.reload>.31');key('3');wait('p.mode===14&&!p.swap');step(5)
  key('1');wait(f'p.mode==={i}&&!p.swap');wait('!p.reload&&p.ammo[p.mode]===p.mag[p.mode]');step(9)
  assert max(r[5] for r in rows)>.96 and all(any(r[4]==b and r[3]>.88 for r in rows) for b in (True,False))
  audio=js("""async()=>{
    const b=await track.startRendering(),buf=new Int16Array(clock*480);
    for(let k=0;k<2;k++){
      const a=b.getChannelData(k);
      for(let j=0;j<buf.length/2;j++)buf[2*j+k]=32767*Math.min(1,Math.max(-1,a[j]))
    }
    const v=new Uint8Array(buf.buffer);let t='';
    for(let i=0;i<v.length;i+=8192)t+=String.fromCharCode(...v.subarray(i,i+8192));
    return btoa(t)
  }""")
  raw=base64.b64decode(audio);assert len(set(raw))>24
  if not dry:
   (tmp/'pcm').write_bytes(raw)
   out.mkdir(exist_ok=True,parents=True)
   (out/f'{i:02d}.json').write_text(json.dumps(dict(sha256=hashlib.sha256(src.read_bytes()).hexdigest(),frames=rows,cues=js('events2'))))
   subprocess.run(['ffmpeg','-v','error','-y','-framerate','20','-i',str(tmp/'%04d.jpg'),'-f','s16le','-ar','24000','-ac','2','-i',str(tmp/'pcm'),'-pix_fmt','yuv420p','-c:v','libx264','-preset','fast','-crf','16','-c:a','aac','-movflags','+faststart',str(out/f'{i:02d}.mp4')],check=True)
  print('PASS',i,len(rows),len(raw),flush=True)
if __name__=='__main__':
 for i in map(int,sys.argv[3:]):record(Path(sys.argv[1])/'Skybreak.html',Path(sys.argv[2]),i,'dry'==sys.argv[2])
