// Player presentation only. No actor is followed after it emits a sound.
// In particular, this layer never feeds line of sight, patrols or RNG.
// Shared by the spatial mixer and the settings audition. These controls
// never change the movement noise radius used by the simulation.
function footMix(local){
  return local
    ? {volume:pref.ownSteps,sole:.21,surface:.105,cutoff:1550}
    : {volume:pref.nearSteps,sole:.43,surface:.20,cutoff:4700}
}
function battleMixer(engine,reports){
  const dispatch=/*DISPATCH6*/,speechRate=24000;
  const active=new Set(),recent=new Map(),voices=new Map(),events=new WeakMap();
  const skipped=Object.create(null),takes=new Uint8Array(17);
  let serial=0,peak=0,anchor,previous,playing,caption,steps=new WeakMap(),queue=[],walk=new WeakMap();
  let witness=null;
  const serials=new WeakMap();let anonymous=0;
  function audit(fn){witness=fn}
  function log(type,ev,data){
    if(witness)witness({type,id:ev.id,time:s.time,clock:engine().ctx?.currentTime,...data})
  }
  function reason(ev,why){
    skipped[why]=(skipped[why]||0)+1;
    log('discard',ev,{why})
  }
  function online(ctx){
    return ctx&&(ctx.state==='running'||typeof ctx.startRendering==='function')&&!document.hidden
  }
  function listener(){
    const m=s.match,u=m?.me.dead&&m.players[m.observe];
    if(u&&!u.dead)return {at:new V(u.actor.pos.x,u.actor.base+1.65,u.actor.pos.z),yaw:-PI-u.actor.facing,observer:u.id};
    if(s.driver&&camera)return {at:camera.position.clone(),yaw:-camera.rotation.y};
    return {at:p.eye.clone(),yaw:p.yaw}
  }
  function event(kind,at,u,info){
    const ev={id:++serial,kind,mode:s.mode,time:s.time,source:at.clone(),actor:u?.actorId??u?.id??0,life:u?.life??0,...info};
    if(u&&u.id==null){
      if(!serials.has(u))serials.set(u,'unit-'+(++anonymous));
      ev.actor=serials.get(u)
    }
    if(witness)log('event',ev,{...ev,seed:s.match?.seed,source:at.toArray()});
    return ev
  }
  // Step through the existing padded 8 m bins. Never treat a floor
  // touching the emitter, or the struck face itself, as another wall.
  // Scratch is owned by this synchronous grid walk. Event positions and
  // path cache entries must never reference it.
  let scratch;
  function ray(a,b){
    scratch??={dir:a.clone(),origin:a.clone()};
    const dir=scratch.dir.subVectors(b,a),d=dir.length();
    if(d<.12)return null;
    dir.multiplyScalar(1/d);
    const o=scratch.origin.copy(a).addScaledVector(dir,.043);
    // indexBox includes a 4 m guard around each 8 m cell. Use the full
    // guaranteed segment, stopping just inside that guard. Only the audio
    // query uses this traversal. Lab geometry is already one flat list.
    const ax=abs(dir.x),az=abs(dir.z);
    const ix=1/(dir.x||1e-8),iy=1/(dir.y||1e-8),iz=1/(dir.z||1e-8);
    for(let remain=d-.086;remain>0;){
      let step=remain;
      if(!s.lab){
        if(ax>1e-8){
          const x=o.x-floor(o.x/8)*8;
          step=min(step,((dir.x>0?8-x:x)+3.999)/ax)
        }
        if(az>1e-8){
          const z=o.z-floor(o.z/8)*8;
          step=min(step,((dir.z>0?8-z:z)+3.999)/az)
        }
      }
      // Occlusion uses material only, never a hit normal or exit wound.
      const candidates=s.lab?nearby(o):bins.get(cellId(o.x,o.z));
      const wall=candidates?.length&&acousticWall(o,dir,step,candidates,ix,iy,iz);
      if(wall)return wall.car?'car':wall.floor?'floor':wall.shutter?'shutter':
        s.match&&!wall.material?'concrete':wall.part?wall.material:wall.dynamic?'armor':wall.material||'steel';
      remain-=step;
      if(remain>0)o.addScaledVector(dir,step)
    }
    return null
  }
  // Lateral samples and the ray walker have disjoint scratch vectors.
  // Neither the event nor any retained route ever refers to them.
  let edgeA,edgeB,lateral;
  const damp={shutter:.79,glass:.31,wood:.55,car:.72,steel:.89,armor:.89,floor:.98,deck:.94,concrete:1};
  function path(ev,ear){
    const at=ear.at,o=ev.source;
    const key=ev.routeKey??=ev.actor+':'+ev.kind;
    const old=recent.get(key);
    if(old&&old.rev===navVersion&&s.time-old.time<.056&&s.time>=old.time&&
       at.distanceToSquared(old.at)<.04&&o.distanceToSquared(old.o)<.04)return old;
    const d=at.distanceTo(o);
    const room=ear.indoor??=indoors(at),inside=ev.local?room:indoors(o);
    let kind=null,loss=0,open=0;
    if(!ev.local&&d>.12){
      life.queries++;kind=ray(at,o);
      loss=kind?(damp[kind]??.83):0;
      if(d<55||kind){
        // Short lateral apertures on both sides soften grazing intersections.
        if(!lateral){lateral=new V();edgeA=new V();edgeB=new V()}
        const offset=lateral.set(o.z-at.z,0,at.x-o.x);
        if(offset.lengthSq()<.001)offset.x=1;
        offset.setLength(.37);
        for(const k of [-1,1]){
          const other=ray(edgeA.copy(at).addScaledVector(offset,k),edgeB.copy(o).addScaledVector(offset,k));
          if(!other)open++;
          loss+=other?(damp[other]??.83)*.21:0
        }
        loss-=kind?(damp[kind]??.83)*.42:0
      }
    }
    const space=at.y<-.25?'tunnel':room?(s.match?'room':'hall'):
      inside?'doorway':s.match?.wide?'field':'street';
    const data={o,at,rev:navVersion,time:s.time,kind,loss,open,space};
    if(recent.size>=96)recent.delete(recent.keys().next().value);
    recent.set(key,data);
    return data
  }
  function placement(ev,ear,route){
    const x=ev.source.x-ear.at.x,y=ev.source.y-ear.at.y,z=ev.source.z-ear.at.z;
    const d=ev.local?0:sqrt(x*x+y*y+z*z);
    const {loss,space,kind}=route;
    const dx=ear.dx??=cos(ear.yaw),dz=ear.dz??=sin(ear.yaw);
    const side=d?clamp((dx*x+dz*z)/d,-1,1):0;
    const back=d?clamp((dx*z-dz*x)/d):0;
    const up=d?clamp(y/d,-1,1):0;
    const wet=s.climate?.rain||0;
    let cutoff=clamp((ev.quiet?4400:13300)*exp(-2.84*loss-.74*back+.31*up-.32*abs(up)-.011*d-.13*wet),370,15600);
    if(ev.stepCutoff)cutoff=min(cutoff,ev.stepCutoff);
    const gain=(1-.18*back)*(1-.13*abs(up))*exp(-1.42*loss-.002*d*wet)/(1+d/(ev.quiet?5:9));
    return {d,pan:side*(.94-.21*loss),up,back,loss,kind,space,cutoff,gain}
  }
  // Long frames can delay ended callbacks. A completed voice must not
  // spend the live voice budget or compete with a later attack. Use only
  // the audio clock and the actual, constant playbackRate of these sources.
  const life={created:0,ended:0,retired:0,cut:0,panSaved:0,queries:0};
  // Listener-local sounds never change pan. One output per active offset
  // retains each source's own filter, envelope, scheduling and priority.
  const localStereo=new Map();
  let firstEnd=Infinity,bus=null,ticket=0;
  const dispatched=new Map();
  async function prepareBus(){
    const {ctx,fx,bank}=engine();
    if(!ctx.audioWorklet||!ctx.createStereoPanner||typeof AudioWorkletNode!=='function'||ctx.startRendering||bus)return;
    const done=id=>{const v=dispatched.get(id);if(v)release(v,'ended')};
    try{
      bus=await portMixer(ctx,bank,fx,done,()=>{
        bus=null;
        for(const v of dispatched.values())release(v,'cut')
      })
    }catch(e){console.warn('保留原生音效节点',e)}
  }
  // A report, its reflections and mechanism (or the two layers of a
  // footstep) share one synchronous dispatch. Keep all stop/add commands
  // in their original order, even when the 64th slot is being replaced.
  let commands=null;
  function send(cmd){
    if(commands)commands.push(cmd);
    else bus?.port.postMessage(cmd)
  }
  function together(fn){
    if(!bus||commands)return fn();
    commands=['group'];
    try{return fn()}
    finally{
      const done=commands;commands=null;
      if(done.length>1)bus.port.postMessage(done)
    }
  }
  function release(v,how){
    if(!active.delete(v))return false;
    life[how]++;
    if(v.ticket){
      if(how!=='ended')send(['stop',v.ticket]);
      dispatched.delete(v.ticket);
      return true
    }
    v.src.onended=null;
    if(how==='cut')v.src.stop();
    v.src.disconnect();v.filter.disconnect();v.vol.disconnect();
    if(v.stereo&&!--v.stereo.refs){
      v.stereo.pan.disconnect();
      if(v.ev.local)localStereo.delete(v.offset);
      if(v.ev.stereo===v.stereo)v.ev.stereo=null
    }
    return true
  }
  function retire(now){
    if(now<firstEnd)return;
    firstEnd=Infinity;
    for(const v of active){
      if(now>=v.end)release(v,'retired');
      else firstEnd=min(firstEnd,v.end)
    }
  }
  function kill(v,why){
    if(release(v,'cut')&&why)reason(v.ev,why)
  }
  function schedule(t,now){
    if(anchor==null||t<previous||now-anchor-t>.04||anchor+t-now>.14)anchor=now+.003-t;
    previous=t;
    return max(now,anchor+t)
  }
  function point(v,pos){
    const {pan,cutoff,gain}=pos;
    const ctx=v.src.context;
    const channel=v.stereo;
    if(channel){
      const value=Math.fround(clamp(pan+v.offset,-1,1));
      if(channel.value!==value){
        if(channel.value==null)channel.pan.pan.value=value;
        else channel.pan.pan.setTargetAtTime(value,v.src.context.currentTime,.017);
        channel.value=value
      }
    }
    const hz=Math.fround(min(cutoff*v.brightness,ctx.sampleRate*.48)),amplitude=Math.fround(v.level*gain);
    if(hz!==v.frequency){
      if(v.set)v.filter.frequency.setTargetAtTime(hz,ctx.currentTime,.017);
      else v.filter.frequency.value=hz;
      v.frequency=hz
    }
    if(amplitude!==v.amplitude){
      if(v.set)v.vol.gain.setTargetAtTime(amplitude,ctx.currentTime,.017);
      else v.vol.gain.value=amplitude;
      v.amplitude=amplitude
    }
    v.set=true
  }
  function voice(e,ev,pos,name,priority,level,rate=1,delay=0,offset=0,brightness=1){
    const {ctx,bank,fx}=e;
    if(!bank[name]||level<=0)return;
    retire(ctx.currentTime);
    const rank=priority-pos.d*.28;
    if(active.size>=64){
      let victim;
      for(const a of active)if(!victim||a.rank<victim.rank)victim=a;
      if(victim.rank>=rank){reason(ev,'capacity-'+name);return}
      kill(victim,'replace-'+victim.name)
    }
    if(!ev.local&&(ev.kind==='step'||ev.kind==='land')&&
       (name==='boot0'||name==='boot1')&&pos.d<12&&level*pos.gain>.078)e.focus('step');
    if(bus&&bank[name].numberOfChannels===1&&!name.startsWith('call')){
      const at=ev.when+delay;
      const hz=Math.fround(min(pos.cutoff*brightness,ctx.sampleRate*.48));
      const pan=Math.fround(clamp(pos.pan+offset,-1,1)),amplitude=Math.fround(level*pos.gain);
      const v={ticket:++ticket,ev,name,rank,level,offset,brightness,at,pan,frequency:hz,amplitude};
      const when=max(at,ctx.currentTime),pitch=Math.fround(rate);
      v.end=when+bank[name].duration/pitch+256/ctx.sampleRate;
      firstEnd=min(firstEnd,v.end);active.add(v);dispatched.set(v.ticket,v);
      peak=max(peak,active.size);life.created++;
      send(['add',v.ticket,name,when,pitch,pan,hz,amplitude]);
      if(witness)log('voice',ev,{at,name,level,rate,rank,active:active.size});
      return
    }
    const src=ctx.createBufferSource(),vol=ctx.createGain();
    const filter=ctx.createBiquadFilter();
    // Original bank voices are all mono. Keep this chain one channel
    // until stereo placement, including when an input has just disconnected.
    for(const node of [filter,vol]){
      node.channelCount=1;node.channelCountMode='explicit'
    }
    filter.type='lowpass';filter.Q.value=-1;
    src.buffer=bank[name];src.playbackRate.value=rate;
    src.connect(filter);filter.connect(vol);
    // A footfall's layers can share the same stereo output. No sharing
    // of filters or envelopes. Moving emitters keep independent outputs.
    let stereo=ev.local?localStereo.get(offset):ev.stereo;
    if(stereo&&stereo.offset===offset)life.panSaved++;
    else if(ctx.createStereoPanner){
      stereo={offset,pan:ctx.createStereoPanner(),refs:0};
      stereo.pan.connect(fx);
      if(ev.local)localStereo.set(offset,stereo);
      else if(!ev.stereo)ev.stereo=stereo
    }else stereo=null;
    if(stereo){vol.connect(stereo.pan);stereo.refs++}else vol.connect(fx);
    const at=ev.when+delay;
    const v={ev,name,rank,level,offset,brightness,src,stereo,vol,filter,at};
    point(v,pos);active.add(v);peak=max(peak,active.size);life.created++;
    src.onended=()=>release(v,'ended');
    src.start(at);
    // Leave two render quanta for the audio thread. Never truncate the
    // scheduled tail of a slow, delayed or pitch-shifted source.
    v.end=max(at,ctx.currentTime)+src.buffer.duration/src.playbackRate.value+256/ctx.sampleRate;
    firstEnd=min(firstEnd,v.end);
    log('voice',ev,{at,name,level,rate,rank,active:active.size})
  }
  function start(ev){
    const e=engine();
    if(!e.fxLevel||!online(e.ctx)){if(witness)reason(ev,!e.fxLevel?'muted':'unavailable');return}
    const ear=listener();
    ev.when=schedule(ev.time,e.ctx.currentTime);
    ev.route=path(ev,ear);
    const pos=placement(ev,ear,ev.route);
    if(witness)log('path',ev,{...pos,ear:ear.at.toArray(),yaw:ear.yaw,observer:ear.observer,at:ev.when});
    return {e,pos}
  }
  function fire(shot,at,u,local=false,special){
    if(events.has(shot)||!witness&&(!engine().ctx||!engine().fxLevel))return;
    const gun=shot.gun,mode=shot.mode,i=special??(mode===14?16:mode),cfg={...gun?.cfg};
    const ev=event('shot',at,u,{local,weapon:mode,index:i,cfg,ammo:local?p.ammo[mode]:u?.mag??u?.actor?.ammo,
      rapid:local&&mode===13&&p.rapid,rpm:local&&p.cycle?60/p.cycle:gun?.rpm,pellets:gun?.pellets||1,quiet:cfg.muzzle==='suppress'});
    events.set(shot,ev);
    const state=start(ev);
    if(!state)return;
    together(()=>{
      const {e,pos}=state,[,,,,pitch,gain,send]=reports[i],d=pos.d;
      const take=takes[i]^=1;
      const level=gain*(ev.quiet?.38:cfg.muzzle==='brake'?1.09:1);
      const rate=(ev.quiet?.81:cfg.muzzle==='brake'?1.055:cfg.muzzle==='hider'?.965:1)*(take?1.013:.987);
      const play=(...args)=>voice(e,ev,pos,...args);
      play('report'+i+'-'+take,local?110:92,level,rate);
      const response={field:[.087,.41,.92],street:[.034,.68,1.06],tunnel:[.026,1.18,.73],
        hall:[.046,1.02,.87],room:[.014,.93,1.32],doorway:[.028,.72,.98]}[pos.space];
      const [delay,reflection,tone]=response;
      const tail=send*reflection*(ev.quiet?.18:1)*(.61+.46*min(d/34,1));
      play('return'+take,31,tail,tone*(.82+.18*pitch),delay,take?.38:-.38,.65);
      if(d<20)play('return'+(1-take),18,tail*.61,tone*.89,delay+.034,take?-.48:.48,.61);
      if(i===14||i===15||d>24)return;
      const close=local?1:.59/(1+d/9);
      if(i===10){
        play('metal',54,.34*close,.93,.39,.22);
        play('slide',47,.26*close,.84,.53,.18);
        play('metal',53,.29*close,1.14,.63,.22)
      }else{
        play('metal',54,.21*close,1.24*pitch,.024/pitch,.16);
        if([4,11,12,13].includes(i))play('links',28,close*.117,ev.rapid?1.28:pitch,.058,-.2)
      }
      if(local)play(i===7?'step':'brass',17,i===7?.16:.092,i===7?1.24:.64+pitch*.32,i===10?.69:.28+.033*take,i===0?.04:.58)
    })
  }
  function spot(kind,source,id,gain,rate=1,u=null,priority=61,local=false){
    if(!witness&&(!engine().fxLevel||!engine().ctx))return;
    const ev=event(kind,source,u,{local,sample:id});
    const state=start(ev);
    if(state)voice(state.e,ev,state.pos,id,priority,gain,rate)
  }
  function step(at,u,velocity,quiet=false,local=false,land=false){
    const mix=footMix(local);
    if(!mix.volume||!witness&&(!engine().fxLevel||!engine().ctx))return;
    const room=indoors(at),floor=at.y;
    const type=!room&&s.climate?.wet>.32?'bootWet':
      floor<-.01||floor>.15&&!room||!s.match&&sectorAt(at)===sectors[8]?'bootMetal':'bootDry';
    const o=at.clone();o.y+=.14;
    const grass=s.match?.wide&&!room&&!s.match.world.paths.some(([x,z,w,d])=>abs(at.x-x)<w/2&&abs(at.z-z)<d/2);
    const ev=event(land?'land':'step',o,u,{local,surface:grass?'grass':type,velocity,quiet});
    ev.stepCutoff=mix.cutoff;
    const info=start(ev);
    if(!info)return;
    const {e,pos}=info;
    // Each walker alternates independently, including in a crowd.
    const walker=local?p:u||step,sequence=steps.get(walker)||0;
    steps.set(walker,1-sequence);
    const power=mix.volume*(quiet?.34:1)*clamp(velocity/5,.48,1.18)*(land?1.38:1);
    const rate=(quiet?.80:.90)+.055*sequence+.018*Math.sin(s.time*8.3),side=local?(sequence?.07:-.07):0;
    const texture=grass?1.08:type==='bootWet'?.65:type==='bootMetal'?.74:1;
    together(()=>{
      voice(e,ev,pos,'boot'+sequence,65,power*mix.sole,rate,0,side);
      voice(e,ev,pos,grass?'cloth':type+sequence,58,power*mix.surface*texture,grass?rate*1.38:rate,.012,side);
      if(floor>.2&&room)voice(e,ev,pos,'wood8',45,power*.064,.72,.026);
    })
  }
  function stride(u,from,to,dt){
    const moved=range(from,to);
    if(moved<.001||moved>dt*12||!engine().fxLevel&&!witness)return;
    const distance=(walk.get(u)||0)+moved;
    if(distance>=1.61)step(to,u,moved/dt);
    walk.set(u,distance%1.61)
  }
  function contact(f,from,dir,len,body,cover){
    const ev=events.get(f.shot);
    if(!ev)return;
    const at=body||cover?from.clone().addScaledVector(dir,len):null;
    if(body||cover){
      if(witness)log('contact',ev,{at:at.toArray(),kind:body?body.zone:cover.kind,through:f.power<1});
      if(!body&&!ev.strike&&!cover.wall.part){
        ev.strike=true;
        const sample={wood:'wood8',glass:'glass',deck:'plink8',steel:'metal',concrete:'boot1',armor:'rattle'}[cover.kind]||'hit';
        spot('impact',at,sample,.35,cover.kind==='concrete'?.86:1,{id:ev.actor,life:ev.life},57)
      }
    }
    if(ev.local||ev.pass||!engine().fxLevel||body&&(body.target===s.match?.me.actor||body.target===s.team?.proxy))return;
    const ear=listener().at,dist=ear.clone().sub(from).dot(dir);
    if(dist<0||dist>len)return;
    const q=from.clone().addScaledVector(dir,dist),gap=q.distanceTo(ear);
    if(gap>=1.38||ray(ear,q))return;
    ev.pass=true;spot('pass',q,'whiz',.47-.16*gap,1,{id:ev.actor,life:ev.life},102)
  }
  // One dispatch channel. Topic replacement also cancels clips which
  // were scheduled but not started. No catch-up queue after a pause.
  const history=new Map();
  function clip(key,ctx){
    if(!voices.has(key)){
      const [,n,encoded]=dispatch[key],raw=atob(encoded);
      const buffer=ctx.createBuffer(1,n,speechRate),a=buffer.getChannelData(0);
      for(let i=0;i<n;i++){
        const value=raw.charCodeAt(2*i)|(raw.charCodeAt(2*i+1)<<8);
        a[i]=(value<<16)/2147483648
      }
      voices.set(key,buffer)
    }
    return voices.get(key)
  }
  // Radio state belongs to the match. Audio nodes can disappear at any
  // moment (mute, suspension, missing device) without revoking a message.
  function silenceRadio(){
    if(playing){
      const {node,ev}=playing;
      playing=null;node.onended=null;node.fade();
      reason(ev,'silenced')
    }
    for(const q of queue)q.audible=false
  }
  function stopRadio(topic){
    queue=topic?queue.filter(q=>q.topic!==topic):[];
    if(!topic||caption?.topic===topic)caption=null;
    if(playing&&(!topic||playing.topic===topic)){
      const {node,ev}=playing;
      playing=null;node.onended=null;node.fade();
      reason(ev,'superseded')
    }
  }
  function enabled(e){
    return !!(e.voiceLevel&&online(e.ctx)&&manifest.data.book.gear.notify)
  }
  function begin(q,e){
    const {ctx}=e;
    const [line,samples]=dispatch[q.key];
    caption={text:line,topic:q.topic,priority:q.priority,key:q.key,until:s.time+max(1.8,samples/speechRate+.12)};
    if(!q.audible||!enabled(e))return;
    const at=ctx.currentTime+(q.priority>=8?.01:.055);
    const node=e.dispatchLine(clip(q.key,ctx),at);
    playing={...q,node};
    node.onended=()=>{if(playing?.node===node)playing=null};
    log('dispatch',q.ev,{key:q.key,line,topic:q.topic,at})
  }
  function advanceRadio(e){
    if(playing&&!enabled(e))silenceRadio();
    if(caption&&caption.until<=s.time){
      caption=null;
      if(playing)silenceRadio()
    }
    for(let i=queue.length-1;i>=0;i--){
      const q=queue[i];
      if(q.until<=s.time||q.clock<=(e.ctx?.currentTime||0)){
        reason(q.ev,'expired');queue.splice(i,1)
      }
    }
    if(!caption&&queue.length)begin(queue.shift(),e)
  }
  function say(key,topic,priority=4){
    if(!Object.hasOwn(dispatch,key))return;
    const e=engine();
    advanceRadio(e);
    if((history.get(key)??-10)>s.time-.85&&(caption?.key===key||queue.some(q=>q.key===key)))return;
    history.set(key,s.time);
    const ev=event('radio',p.eye,null,{key,topic,priority});
    const q={ev,key,topic,priority,until:s.time+1.35,clock:(e.ctx?.currentTime||0)+1.35,audible:enabled(e)};
    // A replacement on the same topic revokes the old state. Another
    // topic can only preempt at equal or higher priority.
    stopRadio(topic);
    if(caption&&caption.priority>priority){
      queue.push(q);queue.sort((a,b)=>b.priority-a.priority);
      if(queue.length>3)reason(queue.pop().ev,'radio-budget');
      return
    }
    if(caption)stopRadio(caption.topic);
    begin(q,e)
  }
  function releaseBolt(){
    // Bus voices have a ticket rather than an AudioBufferSourceNode.
    // Both paths schedule on the context which owns this mix.
    if(!active.size)return;
    const now=engine().ctx.currentTime;
    for(const v of active)if(v.ev.local&&v.ev.weapon===10&&v.at>now&&
       ['metal','slide','brass'].includes(v.name))kill(v,'action-interrupted')
  }
  function stopSpot(kind){
    for(const v of active)if(v.ev.kind===kind)kill(v,'stop')
  }
  function cut(){
    for(const v of active)kill(v,'stop');
    firstEnd=Infinity;anchor=previous=null;recent.clear();walk=new WeakMap()
  }
  function reset(){cut();stopRadio();history.clear();steps=new WeakMap();takes.fill(0)}
  function update(){
    const e=engine(),ctx=e.ctx;
    if(caption||queue.length)advanceRadio(e);
    if(!online(ctx)){if(active.size)cut();return}
    const clock=ctx.currentTime;
    if(clock>=firstEnd)together(()=>retire(clock));
    if(!active.size)return;
    let ear;
    const now=ctx.currentTime;
    let far=3,poses;
    for(const v of active){
      const ev=v.ev;
      if(ev.local)continue;
      // No param work if the audio clock has not left this render quantum.
      if(ev.frame===now&&v.lastPoint===now)continue;
      v.lastPoint=now;
      if(ev.frame!==now){
        ear??=listener();
        ev.frame=now;
        if(ev.route.rev!==navVersion||ev.route.time<=s.time-.06&&
           (ev.source.distanceToSquared(ear.at)<900||far-->0))ev.route=path(ev,ear);
        ev.current=placement(ev,ear,ev.route);
        if(witness&&ev.lastKind!==ev.current.kind){
          ev.lastKind=ev.current.kind;
          log('refresh',ev,{...ev.current,ear:ear.at.toArray(),yaw:ear.yaw})
        }
      }
      if(!v.ticket){point(v,ev.current);continue}
      const pos=ev.current;
      const pan=Math.fround(clamp(pos.pan+v.offset,-1,1));
      const hz=Math.fround(min(pos.cutoff*v.brightness,ctx.sampleRate*.48));
      const amp=Math.fround(v.level*pos.gain);
      if(v.pan!==pan||v.frequency!==hz||v.amplitude!==amp){
        (poses??=['pose']).push(v.ticket,pan,hz,amp);
        v.pan=pan;v.frequency=hz;v.amplitude=amp
      }
    }
    if(poses)bus.port.postMessage(poses)
  }
  function stats(){
    const e=engine();
    return {worklet:!!bus,dispatched:dispatched.size,state:e.ctx?.state,clock:e.ctx?.currentTime,live:active.size,peak,paths:recent.size,
      life:{...life},cache:voices.size,queued:queue.length,radio:playing?.key||null,skipped:{...skipped}}
  }
  return {prepareBus,warningClip:(key='last')=>clip(key,engine().ctx),releaseBolt,fire,spot,stopSpot,step,stride,contact,update,say,stopRadio,silenceRadio,cut,reset,stats,audit,
    subtitle:topic=>caption&&caption.until>s.time&&(!topic||topic===caption.topic)?caption.text:'',
    script:key=>dispatch[key]?.[0]||'',
    urgent:()=>!!(caption&&caption.until>s.time&&caption.priority>=8)}
}
