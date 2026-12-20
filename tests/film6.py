"""Identical scripted starts, game HUD over WebGL, 8 game ticks per recorded frame.
No dubbed effects. Lossless stereo is delivered separately from the mux."""
from listen6 import session,save,pcm,root
from pathlib import Path
import base64,sys,json,subprocess
out,base=map(Path,sys.argv[1:3])
lengths={'cross':23,'fallback':22,'gate':34,'stairs':36,'drive':38,'signal':62,'exit':126}
focus=sys.argv[4:] or list(lengths)
lengths.update(passage=68,sun=38)
for key,html in [('after',root/'Skybreak.html'),('before',base)]:
 if sys.argv[3] not in (key,'both'):continue
 dest=out/key;dest.mkdir(exist_ok=False,parents=True)
 with session(html,(640,360)) as (page,js):
  js(Path('tests/pilot5.js').read_text())
  js("""length=>{
    const canvas=document.createElement('canvas'),a=canvas.getContext('2d');
    canvas.width=W;canvas.height=H;
    const ac=listen6(length*.08);
    const pause=Array.from({length},(_,i)=>ac.suspend(i*.08));
    const done=ac.startRendering();
    window.beginFilm=async()=>{
      await pause[0];window.index6=0
    };
    window.nextFilm=async([name,k])=>{
      if(index6){await ac.resume();await pause[index6]}
      if(!k){
        if(name==='signal'){
          const m=attack4(0);p.ground=true;
          p.yaw=0;p.pitch=-.35
        }else if(name==='exit'){
          fresh5('raid',{id:uniqueId(),seed:3,contract:1,load:[],weather:2});
          const q=s.raid.pads[0];
          p.pos.copy(q.pos);p.eye.copy(p.pos);p.eye.y+=1.72;p.ground=true;p.pitch=-.18;
          p.yaw=atan2(-p.pos.x,p.pos.z+72)
        }else{
          const m=fresh5('royale',{seed:['gate','passage'].includes(name)?73:41,n:16,weather:name==='drive'?2:0});
          const [me,u,v]=m.players,b=m.world.doors[1].b;
          // Disposable encounters. Keep normal damage, senses and input.
          for(const q of [me,u,v]){q.air=0;q.actor.hidden=false}
          keep4(m,[me,u,v]);
          place4(v,point9(-260,112));place4(u,point9(30,238));
          if(name==='cross'){
            let found=false;
            outer:for(let z=40;z>=-80;z-=4)for(let x=-80;x<=76;x+=6){
              place4(me,point9(x,z),PI);place4(u,point9(x-7,z-3),1.2);place4(v,point9(x+8,z-3),-1.2);
              if(sight9(m,u,me)&&sight9(m,v,me)&&ceiling(me.pos,1)===Infinity){found=true;break outer}
            }
            if(!found)throw Error('cross');
            for(const unit of [u,v]){
              const id=unit===u?2:7;
              m.gun(unit,id);unit.slots.main=makeItem('w'+id);
              unit.sense=0;unit.fireAt=.61
            }
          }
          if(name==='fallback'){
            place4(me,point9(-68,38),PI);place4(u,point9(-68,31));place4(v,point9(-68.7,30));
            const empty=makeItem('w7');empty.rounds=0;v.slots.main=empty;
            kill4(v);if(!m.take(u,m.sites.at(-1)))throw Error('remains');
            u.sense=0;u.fireAt=.52
          }
          if(name==='gate'||name==='passage'){
            place4(me,point9(b.x,b.z+1.65),PI);
            place4(u,point9(b.x,b.z+.65));kill4(u)
          }
          if(name==='stairs'){
            place4(me,point9(b.x+5,b.z+10),PI);p.pitch=.21
          }
          if(name==='drive'||name==='sun'){
            const car=fleet.cars[0];
            Object.assign(car,{x:222,z:110,yaw:-PI/2});fleet.publish(car);
            place4(me,fleet.transform(car,-1.62))
          }
          p.ground=true
        }
        pref.mute=false;Sound.set(.85,0,.85)
      }
      if(name==='signal')input.use=k>=3&&k<43;
      if(name==='exit')input.use=k===7;
      if(name==='gate'){input.use=k===5||k===9;input.forward=k>=13&&k<32}
      if(name==='passage'){
        input.use=k===6||k===45;
        input.forward=k>=12&&k<20;
        if(k>=27&&k<39)p.yaw=PI*(k-26)/12;
        input.fire=k===25||k===51;p.shot=input.fire
      }
      if(name==='stairs'){input.forward=k<31;if(k===18)p.pitch=.05}
      if(name==='drive'||name==='sun'){
        input.board=k<=5;input.forward=k>=7&&k<32;input.hand=k>=32;
        if(k===16)fleet.action('cam')
      }
      if(name==='cross'){input.aim=k>=3&&k<18;input.fire=k===10;p.shot=input.fire}
      const index=index6++,clock=ac.currentTime;
      if(state==='play')advance8(8);
      Sound.tick(.08,state==='play',s.wave||1,p.move||0,!!p.dash,(p.hp||0)/100);
      render(.08);a.drawImage(cv,0,0,W,H);a.drawImage(hud,0,0,W,H);
      const gl=display.getContext(),m=s.match;
      if(gl.getError()||gl.isContextLost())throw Error('gl');
      return [{name,k,index,clock,state,t:s.time,pos:p.pos.toArray(),eye:camera.position.toArray(),hp:p.hp,ammo:p.ammo[p.mode],
       fire:p.shot,use:input.use,gun:p.mode,rounds:s.bullets,door:m?.world.doors[1]?.b.off,bot:m?.players[1]?.weapon,botMag:m?.players[1]?.mag,
       task:m?.bomb?.state,holding:s.raid?.progress,exit:s.raid?.receipt?.reason,voice:Sound.subtitle?.(),car:s.driver?.speed,slip:s.driver?.slip,view:s.driver?.cam,rain:s.climate.rain},
       canvas.toDataURL('image/jpeg',.93).split(',')[1]]
    };
    window.endFilm=async()=>{await ac.resume();window.audio6=await done;return {hz:48000,events:events6,stats:Sound.stats?.()}}
  }""",sum(lengths[k] for k in focus))
  js('beginFilm()')
  frames=[]
  for name in focus:
   for k in range(lengths[name]):
    row,pic=js('nextFilm',[name,k])
    (dest/('%04d.jpg'%len(frames))).write_bytes(base64.b64decode(pic))
    frames.append(row)
   print(key,frames[-1],flush=True)
   (dest/'log.json').write_text(json.dumps(frames,ensure_ascii=False))
   if name=='exit':page.screenshot(path=dest/'result.jpg',quality=90)
  data=js('endFilm()')
  data['frames']=frames
  save(dest/'master',data,pcm(js),html)
 subprocess.run(['ffmpeg','-loglevel','error','-framerate','25/2','-i',str(dest/'%04d.jpg'),'-i',str(dest/'master.flac'),'-c:v','libx264','-threads','2','-preset','fast','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',str(dest/(key+'.mp4'))],check=True)
