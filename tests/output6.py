"""Browser AudioContext main tap (not a microphone) plus clock-controlled mix stress."""
from listen6 import init,session,rig,save,levels,pcm
import sys,base64,json,numpy as np
from pathlib import Path
out=Path(sys.argv[1]);out.mkdir(parents=True)
# Tap the last node which really connects to the device. Output of the
# recorder is zero, so there is only one audible feed to the destination.
with rig((640,360),auto=False) as (page,js,_):
 page.add_init_script("window.native6=window.AudioContext;"+init)
 page.reload()
 assert js("!Sound.stats().state")
 page.keyboard.press('Enter');page.wait_for_selector('#introGate',state='detached')
 js("async()=>{await manifest.refresh();pref.quality='low';await prepare();resize()}")
 js("""()=>{
    window.events6=[];window.tapes=[];window.AudioContext=function(){
      const ac=window.real=new native6({sampleRate:48000});
      const tap=ac.createScriptProcessor(1024,2,2);
      const connect=AudioNode.prototype.connect;
      tap.onaudioprocess=e=>{
        const a=e.inputBuffer,b=new Float32Array(2048);
        for(let k=0;k<2;k++){
          const c=a.getChannelData(k);
          for(let i=0;i<1024;i++)b[2*i+k]=c[i]
        }
        tapes.push(b)
      };
      connect.call(tap,ac.destination);
      AudioNode.prototype.connect=function(target){
        if(target===ac.destination){connect.call(this,tap);AudioNode.prototype.connect=connect}
        return connect.apply(this,arguments)
      };
      return ac
    };
    pref.mute=false;front.hidden=true;overlay.hidden=false;state='play';
    resetGame('range',{id:2,seed:41,practice:true,cfg:{}});
    addEventListener('keydown',()=>{
      const t=performance.now();Sound.set(.85,0,.85);Sound.unlock();
      window.unlockTime=performance.now()-t;Sound.audit(e=>events6.push(e))
    },{once:true})
 }""")
 page.keyboard.press('Shift')
 page.wait_for_function("real.state==='running'&&tapes.length>3")
 data=js("""async()=>{
   const marks=[];
   const at=key=>marks.push({key,clock:real.currentTime,offset:tapes.length*1024,wall:performance.now(),stats:Sound.stats()});
   const sleep=ms=>new Promise(done=>setTimeout(done,ms));
   at('player');p.shot=true;advance8(3);await sleep(440);
   at('voice');Sound.set(0,0,1);Sound.speak(1);await sleep(400);
   at('music');Sound.set(0,1,0);
   for(let i=0;i<12;i++){Sound.tick(.05,true,2,0,false,1);await sleep(50)}
   at('mute');Sound.set(0,0,0);Sound.speak(1);Sound.cue('damage');Sound.say('hold','order',5);
   p.shot=true;advance8(12);await sleep(660);
   at('resume');Sound.set(1,0,0);Sound.cue('ping');await sleep(360);
   at('suspend');await real.suspend();Sound.cue('reload');Sound.speak(3);Sound.weather('thunder');
   const pending=Sound.stats();await sleep(70);await real.resume();
   await sleep(300);at('end');await real.suspend();
   return {events:events6,marks,pending,hz:real.sampleRate,base:real.baseLatency,unlockTime,blocks:tapes.length}
 }""")
 chunks=[]
 for i in range(0,data['blocks'],70):
  b=js("""i=>{
     let s='';for(const b of tapes.slice(i,i+70))s+=String.fromCharCode(...new Uint8Array(b.buffer));return btoa(s)
  }""",i)
  chunks.append(np.frombuffer(base64.b64decode(b),'<f4').reshape(-1,2))
 a=np.concatenate(chunks)
 for m,n in zip(data['marks'],data['marks'][1:]):
  block=a[m['offset']+int(data['hz']*(.15 if m['key']=='mute' else .055)):n['offset']]
  if len(block):m.update(levels(block))
 save(out/'live',data,a)
 print('live',data['unlockTime'],[(v['key'],v.get('peak')) for v in data['marks']],flush=True)
 assert len(data['events']) and data['levels']['peak']<10**(-1/20)
 assert all(data['marks'][j]['peak']>.0003 for j in (0,1,2,4))
 assert data['marks'][3]['peak']<10**(-70/20)
for label,fx,music,voice in [('default',.85,.48,.85),('max',1,1,1),('mono',.85,.48,.85)]:
 with session() as (_,js):
  data=js("""async ([fx,music,voice,mono])=>{
    resetGame('royale',{practice:true,n:32,seed:41,weather:2});
    const m=s.match;listen6(5.6,48000,fx,music,voice,mono);
    p.eye.set(-60,20,0);p.yaw=0;
    for(const u of m.players)m.gun(u,u.id%15);
    return await slots6(13,.4,i=>{
      s.time=ac6.currentTime;
      if(i===4)Sound.set(0,0,0);
      if(i===7)Sound.set(fx,music,voice,'night');
      if(i===10){Sound.quiet();return {end:true}}
      if(i===11||i===12)return {};
      Sound.tick(.03,true,3,1,true,.21);
      for(let j=31;j>=0;j--){
        const u=m.players[j];
        const pos=p.eye.clone();pos.x+=(j%2?1:-1)*(j+2);
        Sound.fire({gun:u.stats,mode:u.weapon,attack:attackOf(u)},pos,u,j===0)
      }
      if(i===2||i===5||i===9){Sound.say('close','zone',8);Sound.cue('damage')}
      return {state:Sound.stats()}
    })
  }""",[fx,music,voice,label=='mono'])
  a=pcm(js)
  data['steady']=levels(a[int(2.15*48000):int(3.2*48000)])
  save(out/label,data,a)
  print(label,data['levels'],data['steady'],data['stats'],flush=True)
  assert data['levels']['peak']<=10**(-1/20) and data['steady']['peak']<10**(-70/20)
  assert data['stats']['peak']==64 and data['stats']['live']==data['stats']['queued']==0
  assert all(sum(e['type']=='voice' and e['name'].startswith('report') and e['id']==q['id'] for e in data['events'])==1
    for q in data['events'] if q['type']=='event' and q['kind']=='shot' and q['actor']<3 and not 1.99<q['clock']<3.2)
