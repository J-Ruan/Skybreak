"""Alternating pairs, one 10ms simulation tick and a synchronous pixel read."""
import subprocess,sys,json,statistics,math,hashlib
from pathlib import Path
import base64
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from rig8 import rig,root
# ac77596 is the full review, not the Test 9 reference in test_perf_b1.
refs={'bb0337a':'0e515fb84a0b87fd9444f5298a34107d64b81486df960860b0b64a2c6cbbe471',
      'd641b72':'f49b620a6a5885a3e663a23fca2488024c3b332b9b18e56fc1c053c6df2a009f',
      'ac77596':'7e52bc6b0f713db0fcc0d5301113341be50afc41b537c538145a2a3f02c5d121',
      '08654d3':'c8f0c43b297dfc3f298287332914eacde57357e7856730fb00518ff41cc45f95'}
release=hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest()
assert release==(root/'fin/SHA256SUMS').read_text().split()[0]
stages=['port','room','bridge','range','hall','lobby']
# Reproduce the report with a fresh immutable MSAA context per case.
selected=[tag for tag in stages if tag in sys.argv] or stages
qualities=[q for q in ('low','high') if '--'+q in sys.argv] or ['low','high']
if '--case' not in sys.argv:
 for q in qualities:
  for tag in selected:
   cases=['bb0337a']
   if q=='high' and tag in ['room','port']:cases.append('08654d3' if tag=='port' else 'ac77596')
   for ref in cases:
    if '--debt' in sys.argv and ref=='d641b72':continue
    subprocess.run([sys.executable,'-u',__file__,'--case',ref,'--'+q,tag]+(['--probe'] if '--probe' in sys.argv else []),check=True)
 print('PASS requested cases');sys.exit(0)
ref=sys.argv[sys.argv.index('--case')+1]
init="""async q=>{
 await manifest.refresh();pref.mute=true;pref.shake=false;pref.quality=q;await prepare();resize();
 const gl=display.getContext(),buf=new Uint8Array(4),ext=gl.getExtension('WEBGL_debug_renderer_info');
 display.info.autoReset=false;
 let bay=null;
 window.stageB=async tag=>{
  if(tag==='lobby'){
    syncB();frameB=0;
    if(!bay)bay=makeHangar();
    bay.show(0,2,{},kitOf(manifest.data));await portraits.ready();return
  }
  if(state==='play')home();
  resetInput();front.hidden=true;overlay.hidden=false;state='play';pref.primary=3;
  syncB();frameB=0;lock=null;
  const mode=tag==='range'?'range':tag==='port'?'raid':tag==='hall'?'defuse':'royale';
  resetGame(mode,{n:tag.endsWith('16')?16:32,seed:['room','bridge'].includes(tag)?41:14,practice:true,weather:tag==='drive'?7:tag==='room'?2:0,load:[],id:tag==='range'?2:uniqueId()});
  const m=s.match;
  const pose=(x,z)=>{p.pos.set(x,0,z);p.eye.set(x,1.72,z);p.ground=true;p.vel.set(0,0,0);p.pitch=-.13;p.yaw=0};
  if(tag==='range'){Object.assign(s.lab,{id:2,distance:10,cfg:{}});resetLab();input.aim=true;advance8(70)}
  else if(tag==='port'){p.yaw=0;p.pitch=-.14;input.forward=true}
  else if(tag==='hall'){
    m.skip();tick(.01);pose(9,24);p.yaw=-.34;input.fire=true;
    const u=m.players.find(a=>a.side!==m.me.side);
    u.pos.set(6,0,15);u.actor.pos.set(6,1.22,15);
  }else{
    m.jump(m.me);advance8(tag.startsWith('jump')?400:1500);
    if(tag==='bridge'||tag==='room'){
     lock=()=>{if(tag==='bridge'){pose(159,109);p.pitch=-.16}
       else{pose(76,-119);p.yaw=-.72;p.pitch=-.08}
       p.swayX=p.swayY=p.aim=0;camera.fov=67};
     lock();
    }
  }
 };
 let frameB=0,lock;
 window.sampleB=snap=>{
  display.info.reset();const a=performance.now();
  syncB(++frameB);
  if(bay)bay.paint(2.54+frameB*.01,-.08+.36*sin(frameB*.008),1.22,0,0);
  else{
    if(s.mode==='defuse'&&frameB%30===1)p.shot=true;
    advance8(1);if(lock)lock();render(.01)
  }
  const b=performance.now();
  gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buf);
  const end=performance.now(),d=display.info;
  if(gl.getError()||gl.isContextLost()||!bay&&state!=='play')throw Error(state);
  if(snap)window.photo=cv.toDataURL('image/jpeg',.96).split(',')[1];
  if(bay)return [end-a,b-a,end-b,d.render.calls,d.render.triangles,d.memory.geometries,d.memory.textures,performance.memory?.usedJSHeapSize/1048576||0,1,frameB*.01,0,0,0,0,cv.width,cv.height,...bay.cam.position.toArray(),bay.cam.rotation.x,bay.cam.rotation.y,bay.cam.rotation.z,bay.cam.fov,0,+gl.getContextAttributes().antialias].map(n=>round(n*100)/100);
  return [end-a,b-a,end-b,d.render.calls,d.render.triangles,d.memory.geometries,d.memory.textures,performance.memory?.usedJSHeapSize/1048576||0,s.match?.alive().length??enemies.length,s.time,...p.pos.toArray(),s.climate.id,cv.width,cv.height,...camera.position.toArray(),camera.rotation.x,camera.rotation.y,camera.rotation.z,camera.fov,s.climate.wet,gl.getContextAttributes().antialias?1:0].map(n=>round(n*100)/100)
 };
 return [navigator.userAgent,ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),cv.width,cv.height,gl.getContextAttributes().antialias]
}"""
old=subprocess.check_output(['git','show',ref+':vector/Skybreak.html'],cwd=root)
digest=hashlib.sha256(old).hexdigest()
assert digest==refs.get(ref,release)
print('COMPARE',ref,digest,release,flush=True)
probe='--probe' in sys.argv
with rig((640,360),auto=False) as (t,js,_):
 # Both pages capture Math.random when the bundle loads. Reset its
 # shared legacy stream as well as using the game's existing simulation seed.
 t.context.add_init_script('let nB=14;window.syncB=(i=0)=>{nB=(Math.imul(i,2654435761)^14)>>>0};Math.random=()=>((nB=Math.imul(nB,1664525)+1013904223)>>>0)/4294967296')
 t.reload()
 b=t.context.new_page()
 b.route('https://old.test/',lambda r:r.fulfill(content_type='text/html;charset=utf-8',body=old))
 b.goto('https://old.test/')
 pages=[b,t]
 for page in pages:
  page.keyboard.press('Enter');page.wait_for_selector('#introGate',state='detached')
 for q in ['low','high']:
  if '--low' in sys.argv and q!='low' or '--high' in sys.argv and q!='high':continue
  info=[page.evaluate(init,q) for page in pages]
  assert info[0]==info[1] and info[0][2:4]==[640,360]
  print(q,info[0],hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest(),flush=True)
  for tag in stages:
   if any(k in sys.argv for k in stages) and tag not in sys.argv:continue
   for page in pages:page.evaluate('stageB',tag)
   warm,samples=(9,27) if probe else (60,300)
   for trial in range(3):
    if trial:
     for page in pages:page.evaluate('stageB',tag)
    rows=[[],[]]
    for i in range(warm+samples):
     for j in ((i+trial)%2,1-(i+trial)%2):
      snap=trial==0 and i==(6 if probe else 190)
      a=pages[j].evaluate('sampleB',snap)
      if snap:
       folder=Path('fin/timing-photos');folder.mkdir(exist_ok=True)
       (folder/f'{ref}-{tag}-{q}-{j}.jpg').write_bytes(base64.b64decode(pages[j].evaluate('photo')))
      if i>=warm:rows[j].append(a)
    results=[]
    for data in rows:
     times=sorted(r[0] for r in data)
     results.append([statistics.median(times),times[math.ceil(samples*.95)-1],max(times),*[statistics.median(x) for x in list(zip(*data))[3:9]]])
    print('DATA',q,tag,trial,json.dumps(rows,separators=(',',':')),flush=True)
    print('SUMMARY',q,tag,trial,results,flush=True)
    meta=[page.evaluate('[s.bullets,s.driver?.lights,s.match?.stage,s.match?.me.air]') for page in pages]
    print('END',q,tag,meta,flush=True)
    if tag=='hall' and not probe:assert all(a[0]>0 for a in meta)
    assert all(x[8:]==y[8:] for x,y in zip(*rows)),(tag,next((x,y) for x,y in zip(*rows) if x[8:]!=y[8:]))
    if tag=='bridge':
     assert [page.evaluate("environment.lit.deckUniforms.useMirror.value") for page in pages]==[q=='high']*2
    if probe:break
print('PASS')
