"""Continuous Chromium compositor + the actual destination bus. Real clock, no phase injection."""
from pathlib import Path
from rig8 import sync_playwright,which,root
import base64,hashlib,json,sys,subprocess
out=Path(sys.argv[1]);out.mkdir(parents=True)
src=Path(sys.argv[2]) if len(sys.argv)>2 else root/'Skybreak.html'
mode=sys.argv[3]
w,h=(320,568) if mode=='cold' else (844,390)
data={'html':hashlib.sha256(src.read_bytes()).hexdigest(),'viewport':[w,h],'actions':[],'frames':[],'errors':[]}
url='https://base.test/Skybreak.html'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 context=b.new_context(offline=True,has_touch=True,viewport=dict(width=w,height=h))
 context.route(url,lambda r:r.fulfill(content_type='text/html;charset=utf-8',body=src.read_bytes()))
 context.add_init_script("""(()=>{
  const Native=window.AudioContext;
  window.tapes=[];window.AudioContext=function(){
    const ac=window.real7=new Native({sampleRate:48000});
    const tap=window.monitor7=ac.createScriptProcessor(2048,2,2);
    tap.onaudioprocess=e=>{
      let a=e.inputBuffer.getChannelData(0),b=e.inputBuffer.getChannelData(1),bytes=new Uint8Array(16384),q=new Float32Array(bytes.buffer);
      for(let i=0;i<2048;i++){q[2*i]=a[i];q[2*i+1]=b[i]}
      if(!tapes.length)window.first7=performance.timeOrigin+performance.now()-2048/48;
      tapes.push(btoa(String.fromCharCode(...bytes)))
    };
    tap.connect(ac.destination);
    const link=AudioNode.prototype.connect;
    AudioNode.prototype.connect=function(target){
      if(target===ac.destination){link.call(this,tap);AudioNode.prototype.connect=link}
      return link.apply(this,arguments)
    };return ac
  }
 })()""")
 t=context.new_page();js=t.evaluate;t.set_default_timeout(90000)
 t.on('pageerror',lambda e:data['errors'].append(e.stack))
 c=context.new_cdp_session(t)
 def frame(e):
  c.send('Page.screencastFrameAck',{'sessionId':e['sessionId']})
  i=len(data['frames']);data['frames'].append(e['metadata']['timestamp'])
  (out/f'{i:05}.jpg').write_bytes(base64.b64decode(e['data']))
 c.on('Page.screencastFrame',frame)
 t.goto(url);t.wait_for_selector('#enterGame')
 c.send('Page.startScreencast',dict(format='jpeg',quality=90,everyNthFrame=1))
 def note(k):
  t.wait_for_timeout(420)
  q=js("[Date.now(),state,panel,menuMode,s.mode,s.bullets,Sound.stats().clock,Sound.subtitle()]")
  print(k,q,len(data['frames']),flush=True)
  data['actions'].append([k,*q])
  (out/'live.json').write_text(json.dumps(data,ensure_ascii=False))
 def tap(q):
  el=t.locator(q+':visible').first
  el.tap();note(q)
 def act(k):tap('[data-do="'+k+'"]')
 note('cover');tap('#enterGame')
 t.wait_for_selector('#front.live');t.wait_for_selector('#introGate',state='detached')
 note('base')
 if mode=='ledger':
  tap('[data-base=store]');tap('[data-stock=journal]');t.keyboard.press('Escape');note('back')
  tap('[data-stock=close]');act('mode-raid');act('start')
  t.locator('#risk7').scroll_into_view_if_needed();note('risk')
  t.fill('#seed','73');t.locator('#risk7').scroll_into_view_if_needed();note('practice')
  act('launchRaid');t.wait_for_function("state==='play'")
  tap('#packKey');t.keyboard.press('Escape');note('back')
  act('pause');act('menu');act('abandonRun');act('menu')
 else:
  act('mode-defuse');act('warmup');t.wait_for_function("state==='play'")
  note('ready')
  def triple(hand):
   def pt(sel):
    r=t.locator(sel).bounding_box()
    return [r['x']+r['width']/2,r['y']+r['height']/2]
   x,y=pt('#pad');f=pt('[data-touch=fire]')
   def send(kind,pairs):
    c.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=[dict(id=i+1,x=x,y=y)for i,(x,y)in enumerate(pairs)]))
   points=[[x,y-25],[w*.5,h*.48],f]
   for i in (1,2,3):send('Start',points[:i])
   for j in range(6):
    points[1][0]+=4
    send('Move',points);t.wait_for_timeout(55)
   send('Cancel',[]);note(hand+'-cancel')
   assert js('!input.fire&&!input.y&&!heldPointers.size')
  if mode=='cold':
   t.locator('[data-touch=fire]').tap(timeout=40000);note('shot')
  else:
   triple('right');act('pause');act('settings');act('layout');tap('[data-edit=hand]');tap('[data-edit=save]')
   act('back');act('continue');triple('left')
  act('pause');act('menu')
 t.wait_for_function("state==='menu'");note('home')
 t.wait_for_timeout(520);c.send('Page.stopScreencast')
 start,n=js('()=>{monitor7.disconnect();monitor7.onaudioprocess=null;return [first7,tapes.length]}')
 data['audioStart']=start;data['chunks']=n
 with (out/'tap.f32').open('wb') as f:
  for i in range(0,n,120):
   for s in js('i=>tapes.slice(i,i+120)',i):f.write(base64.b64decode(s))
 b.close()
(out/'live.json').write_text(json.dumps(data,ensure_ascii=False))
assert not data['errors']
times=data['frames']
delay=round(start-times[0]*1000)
assert delay>=0
(out/'time.ffconcat').write_text('ffconcat version 1.0\n'+''.join(f"file {i:05}.jpg\nduration {max(.001,u-t):.6f}\n" for i,(t,u) in enumerate(zip(times,times[1:]+[times[-1]+.15]))))
def ff(*args):
 subprocess.run(['ffmpeg','-loglevel','error','-nostdin',*args],cwd=out,check=True)
ff('-f','f32le','-ar','48000','-ac','2','-i','tap.f32','-sample_fmt','s32','tap.flac')
ff('-safe','0','-i','time.ffconcat','-i','tap.flac','-af','adelay='+str(delay)+':all=1,apad','-shortest','-c:v','libx264','-threads','2','-pix_fmt','yuv420p','-vf','fps=20','-preset','fast','-crf','19','-c:a','aac','-b:a','192k','-movflags','+faststart',mode+'.mp4')
