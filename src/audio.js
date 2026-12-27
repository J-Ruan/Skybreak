// SKYBREAK • original 170 BPM score in D minor, generated entirely in Web Audio.
(() => {
  'use strict';
  const { PI, sin, floor, exp, tanh, min, max, abs } = Math;
  const tau = 2 * PI, step = 15 / 170, sr = 24000;
  const unit = x => max(0, min(1, x));
  let rng = 51997;
  const random = () => (rng = Math.imul(rng, 1664525) + 1013904223 >>> 0) / 2147483648 - 1;
  const tri = x => 4 * abs(x - floor(x + .5)) - 1;
  const saw = x => 2 * (x - floor(x)) - 1;
  const bank = Object.create(null);
  let ctx, master, fx, score, detail, drum, low, mid, high, wide, left, right;
  let lobbyLevel=0,buttonFx;
  let fxLevel = .78, musicLevel = .66, active = false;
  let wind, rush, danger, lungs, nextBeat = 0, nextBreath = 0, foot = 0;
  let sprint=0, fatigue=0, hold=0, effort=0;
  let transport = 0, position = 0, previousWave = 1;
  const last = Object.create(null), space = [];
  function gain(parent, level = 1) {
    const node = ctx.createGain();
    node.gain.value = level;
    node.connect(parent);
    return node;
  }
  function pan(parent, x) {
    if (!ctx.createStereoPanner || x === 0) return parent;
    const node = ctx.createStereoPanner();
    node.pan.value = x;
    node.connect(parent);
    return node;
  }
  function filter(parent, mode, cutoff, q = .61) {
    const node = ctx.createBiquadFilter();
    node.type = mode;
    node.frequency.value = cutoff;
    node.Q.value = q;
    node.connect(parent);
    return node;
  }
  // Setting an identical exponential target with the same time constant
  // continues exactly the existing curve. Explicit cancellation invalidates it.
  const targets=new WeakMap();
  function cancelGlide(param){
    targets.delete(param);param.cancelScheduledValues(ctx.currentTime)
  }
  function glide(param, v, duration = .035) {
    v=Math.fround(v); // AudioParam targets are Web IDL float.
    const last=targets.get(param);
    if(last&&last.value===v&&last.duration===duration)return;
    if(last){last.value=v;last.duration=duration}
    else targets.set(param,{value:v,duration});
    param.setTargetAtTime(v, ctx.currentTime, duration);
  }
  // Reusable mono buffers keep even a crowd of effects independent of render FPS.
  // Begin decoding without a playback context. An early gesture resumes
  // the device immediately but leaves the pending generator on its worker.
  const mono=n=>ctx?ctx.createBuffer(1,n,sr):new AudioBuffer({numberOfChannels:1,length:n,sampleRate:sr});
  function* samples(){
    instruments();
    yield;
    yield* effects();
    yield;
    weatherBank()
  }
  let cursor,warming=false,producer,primed=false,device;
  function completeBank(){
    primed=true;
    if(device)unlock()
  }
  // Reuse the actual generators. PCM and the terminal PRNG state must travel
  // together so the first acoustic event uses exactly the same stream.
  function inWorker(){
    if(!window.Worker||!window.Blob||!URL.createObjectURL)return false;
    const code=[
      "'use strict';const {PI,sin,floor,exp,tanh,min,max,abs}=Math;",
      'const tau=2*PI,step=15/170,sr='+sr+',reports='+JSON.stringify(reports)+';',
      'let rng='+rng+';const bank={},random='+random+',tri='+tri+',saw='+saw+',unit='+unit+';',
      'const mono=n=>{const a=new Float32Array(n);return {getChannelData:()=>a}};',
      unpack16,samples,make,instruments,effects,arsenal,resonator,foley,weatherBank,
      'for(const phase of samples()){}',
      'const pcm={};for(const k in bank)pcm[k]=bank[k].getChannelData(0);',
      'postMessage([rng,pcm],Object.values(pcm).map(v=>v.buffer));'
    ].join('\n');
    const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
    try{producer=new Worker(url)}finally{URL.revokeObjectURL(url)}
    const task=producer;
    task.onerror=()=>{
      task.terminate();
      if(task!==producer)return;
      producer=null;warmSlices()
    };
    task.onmessage=({data:[seed,pcm]})=>{
      task.terminate();
      if(task!==producer||ctx)return;
      producer=null;
      try{
        const staged={};
        for(const key in pcm){
          const buffer=mono(pcm[key].length);
          buffer.getChannelData(0).set(pcm[key]);staged[key]=buffer
        }
        Object.assign(bank,staged);rng=seed
      }catch{warmSlices();return}
      completeBank()
    };
    return true
  }
  function warm(){
    if(ctx||warming||!window.AudioBuffer)return;
    warming=true;
    try{if(inWorker())return}catch{}
    warmSlices()
  }
  function warmSlices(){
    cursor??=samples();
    const run=()=>{
      const end=performance.now()+6;
      while(!ctx&&!cursor.next().done){
        if(performance.now()>=end){setTimeout(run,0);return}
      }
      completeBank()
    };
    setTimeout(run,0)
  }
  function make(id, duration, voice) {
    const size = Math.ceil(sr * duration);
    const b = bank[id] = mono(size);
    const data = b.getChannelData(0);
    for (let i = 0; i < size; i++)
      data[i] = voice(i / sr) * min(1, i / 13, (size - i) / 108);
  }
  function instruments() {
    let old = 0;
    make('drum', .276, t => .94 * exp(-15*t) * tanh(1.72*sin(tau*(54*t+2.4*(1-exp(-60*t))))) + .23*random()*exp(-270*t));
    make('clap', .24, t => .68*exp(-27*t)*sin(tau*(192*t+.9*(1-exp(-65*t)))) + random()*(.65*exp(-19*t)+.28*exp(-220*abs(t-.01))));
    make('snap', .087, t => exp(-49*t)*(.37*random()+.54*sin(tau*443*t)));
    make('hat', .18, t => {
      const x = random(), y = x - old;
      old = x;
      return .48*y*exp(-27*t);
    });
    make('cym', .87, t => {
      const x = random(), y = x - old;
      old = x;
      return (.36*y+.13*sin(tau*5437*t)*tri(3143*t))*exp(-5*t);
    });
    make('bass', 1.07, t => {
      const p = 55*t+.059*(1-exp(-63*t)), over = sin(tau*1.77*t);
      return unit(t*155)*exp(-1.47*t)*tanh(1.23*sin(tau*p)+.24*sin(tau*2*p)
        +(.17+.26*exp(-4*t))*(tri(p*2.017)+tri(p*2*.989)+.4*saw(p*3+.18*over)));
    });
    make('grit', .8, t => {
      const x = t*55;
      return unit(126*t)*exp(-2.7*t)*tanh(sin(tau*2*x)+.85*tri(x*1.984)+.61*tri(x*2.031)+.4*tri(x*4+.23*sin(33*t)));
    });
    make('chord', 2.48, t => {
      const x = 220*t;
      return unit(24*t)*exp(-.96*t)*(.43*sin(tau*x)+.26*tri(x*1.99)+.24*tri(x*2.014)+.08*tri(x*3));
    });
    make('key', .82, t => {
      const x = 440*t*tau;
      return unit(266*t)*exp(-6.2*t)*(.73*sin(x+.56*exp(-14*t)*sin(2*x))+.23*sin(x*2.006));
    });
    make('lead', 1.1, t => {
      const p = t*440+.019*sin(29*t);
      return unit(t*124)*exp(-2.1*t)*(.4*sin(tau*p)+.31*tri(p*1.006)+.28*tri(p*.995)+.15*tri(p*2.01));
    });
  }
  // Low punch in Hz, bark formant, crack brightness, decay in seconds,
  // exposed action pitch, mix gain and distance send. Indexed like the armory.
  const reports = [
    [146, 860, 3270,.034,1.27,.45,.21], // P90
    [112, 530, 2840,.047,1.13,.54,.32], // AUG
    [ 81, 316, 1920,.064, .88,.60,.42], // AKM
    [ 99, 626, 2210,.052,1.01,.56,.35], // SCAR-L
    [ 90, 442, 3150,.056, .98,.54,.37], // M249
    [119, 708, 2390,.042,1.15,.52,.31], // ARX
    [ 87, 507, 1640,.059, .92,.58,.39], // ACE32
    [ 67, 258, 1410,.081, .69,.65,.47], // AA12
    [171, 694, 3800,.028,1.36,.44,.18], // Uzi
    [ 48, 224, 2260,.132, .57,.74,.72], // AMR
    [ 71, 362, 3520,.085, .75,.69,.59], // M24
    [ 58, 291, 2470,.087, .67,.62,.48], // M338
    [ 75, 389, 2060,.067, .82,.57,.4 ], // PKM
    [ 94, 579, 3610,.044,1.08,.47,.31], // MG3
    [125, 547, 1940,.043, .94,.34,.48], // perimeter rifle
    [ 44, 183,  940,.151, .52,.63,.84], // tracked cannon
    [169, 927, 3210,.026,1.42,.39,.14]  // K9
  ];
  // Constant-energy resonators turn a noise impulse into a damped shell or
  // body resonance. All filter passes are baked once when unlocking audio.
  function resonator(hz,q) {
    const w=tau*hz/sr, a=sin(w)/(2*q), m=1/(1+a);
    const feed=Math.sqrt(a*m), c=2*Math.cos(w)*m, d=(a-1)*m;
    let x1=0,x2=0,y1=0,y2=0;
    return x=>{
      const y=feed*(x-x2)+c*y1+d*y2;
      x2=x1;x1=x;y2=y1;y1=y;
      return y;
    };
  }
  function* arsenal() {
    for(const [id,[bass,bark,crack,decay,pitch]] of reports.entries()){
      // Two independent takes keep consecutive reports from phase-locking.
      for(let take=0;take<2;take++){
        const low=resonator(bass,1.35), mid=resonator(bark,1.07);
        const edge=resonator(crack,.8), ring=resonator(1270*pitch,5);
        const bounce=.016+take*.004+.002*random();
        // The receiver rings after the initial impulse. Small closed bolts
        // have a short high body, belt guns a staggered second resonance.
        const belt=[4,11,12,13].includes(id),long=id===9||id===10;
        const body=resonator(bark*(belt?.54:long?.82:id===16?2.1:1.66),belt?4.5:2.96);
        const vent=resonator(crack*(id===7?.57:1.18),1.86);
        const lock=id===10||id===15 ? 1 : .039/pitch;
        const wide=id===7; // broader rip for the shotgun
        const snap=wide?.023:.01;
        make('report'+id+'-'+take,decay*4.5+.06,t=>{
          const n=random(), l=low(n), m=mid(n), h=edge(n);
          const wave=tau*(t*bass+.37*(1-exp(-255*t)));
          const punch=(.83*sin(wave)+.77*l)*exp(-t/decay);
          const bark=(.94*m+.54*n)*exp(-1.43*t/decay);
          const crack=(h*1.26+.65*n)*exp(-t/snap);
          const slap=t<bounce?0:(.38*m+.22*h)*exp(-61*(t-bounce));
          const bolt=ring(n)*.29*exp(-113*abs(t-lock));
          const gas=vent(n)*(wide?.78:long?.45:.3)*exp(-(wide?45:128)*abs(t-(wide?.014:.004)));
          const box=body(n)*exp(-abs(t-(belt?.039:long?.022:.009))/(decay*.51));
          const tail=long?.38*sin(wave*.72)*exp(-.68*t/decay):0;
          return .94*tanh(punch+bark+crack+slap+bolt+gas+box*(belt?.66:.42)+tail);
        });
      }
      yield;
    }
    // Off-axis early returns from the containers, then a diffuse outdoor tail.
    for(let side=0;side<2;side++){
      const wall=resonator(624+side*62,1),rumble=resonator(148,1.7);
      const early=.048+.016*side,late=.157-.036*side;
      make('return'+side,1.15,t=>{
        const n=random(), body=.55*wall(n)+.68*rumble(n)+.23*n;
        const a=max(0,t-early), b=max(0,t-late);
        const echo=.55*unit(a*530)*exp(-42*a)+.25*unit(b*320)*exp(-32*b);
        return tanh(body*(echo+.43*unit(t*11)*exp(-5.8*t)));
      });
    }
    make('brass',.39,t=>{
      const ping=at=>at<0?0:exp(-34*at)*(.57*sin(tau*3220*at)+.38*sin(tau*5094*at)+random()*exp(-300*at));
      return tanh(ping(t)+.58*ping(t-.134)+.3*ping(t-.212)+.17*ping(t-.258));
    });
    const slide=resonator(1230,1.8),steel=resonator(2860,7.2);
    make('metal',.165,t=>{
      const n=random(), resonance=.42*steel(n)+.74*slide(n)+.25*n;
      const impact=exp(-66*t)+.65*exp(-183*abs(t-.021));
      return tanh(resonance*impact+.44*sin(tau*271*t)*exp(-42*t));
    });
    const scrape=resonator(767,1.8), cloth=resonator(195,1);
    make('slide',.21,t=>{
      const n=random(), x=sin(PI*t/.21);
      return tanh(x*x*(.5*cloth(n)+.47*scrape(n)+.15*n));
    });
    make('links',.38,t=>{
      const chink=exp(-.35*(1+sin(t*154))*14);
      return tanh(chink*exp(-5*t)*(steel(random())+.32*random()));
    });
  }
  // Each bootfall has an initial heel contact, a softer toe and a surface
  // response. Alternate takes so the repeats don't sound like a metronome.
  function foley() {
    for(let i=0;i<2;i++) {
      const heel=resonator(125+i*14,1.23), grit=resonator(2180,.83);
      const plate=resonator(338+i*21,6), ring=resonator(1240+i*37,8);
      const sole=resonator(535,.95), water=resonator(1730,1.12);
      const toe=.051+.018*i;
      make('boot'+i,.24,t=>{
        const n=random(), step=exp(-28*t)+.63*exp(-52*abs(t-toe));
        return tanh((heel(n)+.59*sole(n)+.3*n)*step);
      });
      make('bootDry'+i,.25,t=>{
        const n=grit(random()), p=random();
        const grains=p>.88?p:.12;
        return tanh(n*grains*(exp(-21*t)+.76*exp(-24*abs(t-toe))));
      });
      make('bootMetal'+i,.43,t=>{
        const n=random();
        const report=.47*plate(n)+.26*ring(n)+.17*n;
        return tanh(report*(exp(-15*t)+.5*exp(-28*abs(t-toe)))+
          .27*sin(tau*(219+i*13)*t)*exp(-10*t));
      });
      let drop=0, phase=0, pitch=0;
      make('bootWet'+i,.43,t=>{
        if(random()>.993) {drop=.34;pitch=660+random()*415}
        drop*=.993;pitch+=1.84;phase+=pitch*tau/sr;
        const splash=.77*water(random())+.33*random();
        return tanh(splash*(.53*exp(-19*t)+exp(-21*abs(t-toe)))+
          sin(phase)*drop*exp(-6*t));
      });
    }
    const web=resonator(625,1.24), fiber=resonator(2360,.82);
    make('cloth',.345,t=>{
      const rub=.55*web(random())+.28*fiber(random());
      return tanh(rub*(.84*exp(-20*abs(t-.081))+.51*exp(-21*abs(t-.19))));
    });
    const gravel=resonator(337,1), scrub=resonator(1310,1);
    make('skid',.72,t=>{
      const r=.57*gravel(random())+.45*scrub(random())+.26*random();
      return tanh(r*(1+.17*sin(84*t))*unit(51*t)*unit((.72-t)*5)*exp(-1.26*t));
    });
    // Inhale and exhale have different formants and rounded attacks.
    const chest=resonator(305,1.88), throat=resonator(694,2.4);
    const nose=resonator(1320,2.06), mouth=resonator(2390,2);
    make('inhale',.51,t=>{
      const v=.38*throat(random())+.51*nose(random())+.25*mouth(random());
      return tanh(v*sin(PI*t/.51)*(.83+.09*sin(56*t)));
    });
    make('exhale',.72,t=>{
      const v=.52*chest(random())+.51*throat(random())+.17*nose(random());
      const air=unit(t*13)*exp(-3.5*t)*unit((.72-t)*7);
      return tanh(v*air*(1+.11*sin(84*t)));
    });
    const arc=resonator(618,1.5), slip=resonator(2850,1.6);
    make('whiz',.31,t=>{
      const pressure=exp(-33*abs(t-.106)), air=arc(random())+.38*slip(random());
      return tanh(pressure*(air+.36*sin(tau*(1960*t-3290*t*t))));
    });
    make('crack',.26,t=>{
      const snap=exp(-106*t)+.72*exp(-180*abs(t-.016));
      const splinters=random()>.982?1:.09;
      return tanh(2*random()*snap+.82*slip(random())*splinters*exp(-13*t));
    });
    const vent=resonator(2760,.77), hiss=resonator(4550,1.2);
    make('hiss',2.32,t=>{
      const gas=.49*vent(random())+.32*hiss(random())+.14*random();
      return gas*unit(t*21)*unit(2.32-t)*(.74+.07*sin(37*t));
    });
    const boom=resonator(61,1.66), rubble=resonator(248,1.29);
    make('detonate',1.73,t=>{
      const rumble=1.56*boom(random())+.91*rubble(random());
      const transient=exp(-34*t)+.63*exp(-46*abs(t-.059));
      return tanh(rumble*exp(-5*t)+random()*(1.87*transient+.31*exp(-7*t)));
    });
  }
  let radio,operatorCall,output,voice,clarity,voiceLevel=.85,preset='field';
  const pending=new Set();
  let combatUntil=0,stepUntil=0;
  function focus(kind){
    const now=ctx.currentTime;
    if(kind==='combat')combatUntil=now+4.8;
    if(kind==='step'){
      stepUntil=now+.48;
      if(active&&mixLevel)mixScore(now,1,false)
    }
  }
  // Each line has a private envelope. A priority call can fade out the
  // interrupted line without fading the replacement or cutting its first word.
  const talking=new Set();
  function endSpeech(src){
    if(!talking.delete(src))return false;
    if(!talking.size)glide(clarity.gain,0,.15);
    return true
  }
  function speechNode(buffer,at,level=1){
    const src=ctx.createBufferSource(),amp=gain(voice,0),g=amp.gain;
    src.buffer=buffer;src.connect(amp);
    g.setValueAtTime(0,at);
    g.linearRampToValueAtTime(level,at+.009);
    g.setValueAtTime(level,at+buffer.duration-.02);
    g.linearRampToValueAtTime(0,at+buffer.duration);
    talking.add(src);glide(clarity.gain,-3.8,.013);
    src.addEventListener('ended',()=>{
      endSpeech(src);src.disconnect();amp.disconnect()
    },{once:true});
    src.fade=()=>{
      if(!endSpeech(src))return;
      const now=ctx.currentTime;
      if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(now);
      else {const current=g.value;g.cancelScheduledValues(now);g.setValueAtTime(current,now)}
      g.linearRampToValueAtTime(0,now+.014);src.stop(now+.016)
    };
    src.start(at);
    return src
  }
  function dispatchLine(buffer,at){
    hush();
    const source=speechNode(buffer,at,.87);
    if(active)mixScore(ctx.currentTime,1,false);
    return source
  }
  const field=battleMixer(()=>({ctx,fx,voice,fxLevel,voiceLevel,bank,focus,dispatchLine}),reports);
  function stopNotes(channel){
    for(const src of pending)if(!channel||src.channel===channel){
      pending.delete(src);src.stop();src.disconnect()
    }
  }
  function hush(){
    radio?.fade();radio=null;operatorCall?.fade();operatorCall=null
  }
  function speak(i){
    if(!usable()||!voiceLevel)return;
    hush();
    operatorCall=speechNode(bank['call'+i],ctx.currentTime+.025,i===8?.53:.95)
  }
  function* effects() {
    const calls=['gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBgX99fH+CgYKDgoB/gIGAf318foGCgYCBgoGAgIB/gH9+f4CAgoOCf4CCgn59fn+AgH5/goOAfn+BgYKAfn+BgICCgHx8f35+gYODg4ODgICAfX+BgIKCfnx/gYGAgIGAgH9+f4KBgIKCgH5+fXx/g4OAf3+BhIJ/gIGCgX9/f4CAf3+AgIGBf318foGBgYODgH9/gYB/fnx9gYKBgIGCgoCAgH+Af35/gICBg4OAf4KCf319f4CAfn6ChIF+f4GBgYF+foGAgIGAfXx+fn6AgoODg4OBgIB+foGAgYJ/fH6BgYB/gICAf35+goGAgYKBfn59fH6DhIF/f4CDg39/gIKCgH9/gICAf4CBgX99fH+BgYKDgoB+gIGAf318foGCgYCBgoKAgIB/gH9+f4CAgoOCf4CCgn59fn+AgH5/g4OAfn+BgYKAfn+BgICCgHx8f35+gYODg4ODgICAfX+BgIKCfnx/gYGAgIGAgH9+f4KBgIKCgH5+fXx/g4OAf3+BhIJ/gIGCgX9/f4CBgYB+fH2AgYGCg4F/foCBf399fH+CgoGAgYKBgIB/gIB+foCAgIKDgX+Ag4F9fX6AgH9+gIODf36AgYGCgH2AgX+AgX97fX9+foKDg4ODgoCAf32AgYCCgX18gIGAf4CBgIB/foCCgIGCgoB+fn18gYSDgH+AgoSBf4CBgoF/f4CBgX59fH+CgYKDgoB+gIGAf318foGCgYCBgoKAgIB/gH9+f4CAgoOCf4CCgn59fn+AgH5/g4OAfn+BgYKAfn+BgICCgHx8f35+gYODg4ODgICAfX+BgIKCfnx/gYGAgIGAgH9+f4KBgIKCgH5+fXx/g4OAf3+BhIJ/gIGCgX9/gIB/fHyAgYGCg4F/foCBf399fH+CgoGAgYKBgIB/gIB+foCAgIKDgX+Ag4F9fX6AgH9+gIODf36AgYGCgH2AgX+AgX97fX9+foKDg4ODgoCAf32AgYCCgX18gIGAf4CBgIB/foCCgIGCgoB+fn18gYSDgH+AgoSBf4CBgoCAgoJ/fn9+f4KCfn1+gIGAfn2AhIOAfoCBgYF/fXx+gIGCgoGAgYGAf4CAf39/foCBgoKBfn1+gIGBgYCBgYCAf35/gYGAgIGAf3+AgYGCgYGAf319gIF/f3+AgICBgYGCgoF/fn9/f3+AgICAgICAgYGCgYB/f4B/f4CBgoB+f39/goOAfn6AgYF/fn+DhIB+f4GBgYB9fH2AgYKCgoGBgYB/gIB/f39+f4GCgoF/fX6AgYGBgIGBgICAfn+BgoCAgYF/f4CBgYGBgYF/fn1/gYB/f4CAgIGBgYKCgX9+fn9/f4CAgICAgICBgYGBgH9/gIB/gYJ/fn9/f4KDgH5/gIGAf36AhIN/foCBgYF/fXx+gIGCgoGAgYF/f4CAf39/foCBgoKBfn1+gYGBgICBgYCAf35/gYGAgIGAf3+AgYGCgYGAf319gIF/f3+AgICBgYGCgoF/fn9/f3+AgICAgICAgYGCgYB/f4CBgH5/f36Ag4F/fn+BgX9+f4KEgX5+gYGBgH58fX+BgoKCgYGBgH+AgH9/f35/gYKCgYB9foCBgYGAgYGAgIB/foCCgYCBgX9/gIGBgYKBgYB+fX6BgH9/gICAgYGBgoKCgH5+f39/f4CAgICAgIGBgYGAf3+AgYB+f39/gYOAfn6AgYF/fn+DhIB+f4GBgYB+fH2AgYKCgYGBgYB/gIB/f39+f4GCgoF/fX6AgYCAgYGBgICAf3+AgYGAgYF/f4CAgYKCgYGAfn5/gYB/f4CAgIGBgYKCgH9/f4B/f4CAgICAf4CBgYGBgIB/f4CAf4CCgYB+fn+BgH9+gIOCf3+AgYKBgH59f4CAgYGBgICAgICAgICAf3+AgIGCgX59f4GBgH9/gYOBf39/gYGBf35+f4CBgYKBgYGBgH9/f4CAf3+AgYGBgH9/gIGBgICAgYCAgH9/gIGBgIGBgH+AgICBgYGBgX99foCBgH9/gICBgYGBgoKBf35/f39/gICAgICAgYGBgYGAgYWHioqFfnh1dHh8fHp3dHN2fYSJjIuHhYSEhoaEf3t4d3Z3dnZ3eXyBhoqNkJKRlJ2orqydg2hWUVhlbm1mX1xjdYmZoaKclJCNioeDfnhzbmpnaGx0fomPkY+LioyQk5KNg3hwbW5ydnh4eHl8g4yTlpaRiYJ9enl5d3NvbGptc3uCiIuMi4uMjY2Lh4J9eXVzcXBxc3Z7gYaKj5KTlp+oq6eahG1eWl5nbmxmYWBnd4mWnZ6ZlJCNi4iEfnl0b2tpaW10foaLjYyKio2QkpGLgnlzcHF0d3h4eHl9g4qQk5OPiYN/fHt6eHVybm1vdHuBhomJiYmKi4uKh4J+end1dHNzdXd7gISIjI+QkpqhpaKYhXFkX2JqcG9pZWNpd4aTmpuXko+NioiEf3p1cW1ra250fYWKjIuKiYuOkJCLg3t1cnJ1d3h4eHl8gYeMkJGPi4eCf3x6eHZ0cnBwcnZ7gYaJi4uKioqKiYeCfXl2dXR0dXV3en2Ch4uOkJGSlpyfnZWEcmVfYWlvcG1pZ2x3hpKZmpeSjouJhoJ+eXVyb2xsb3R8hIqNjYuJio2Pj4uEfHVycXR3eHl5enyAhoyPkZCMiIN/fHp4dnVzcXBydXqAhYmLi4qKioqJh4R/enZ1dHR1dXd5fICFio2QkZCTmZ6emYt4aGBgZm5xb2toanOBjpeamJOPjImGg397dnNwbWxuc3qDiYyNi4mJjI6PjIZ+d3Jxc3Z4eXl6fH+DiY2QkI+Lh4J+e3l3dXRycXFydnuAhoqMjIuKiYmIh4N+eXZ0dHV1dnd5fH+EiY2QkZCPk5icm5SFcmVfYWhwc3Bsam14hpGYmpeRjYqHhIF9eXVyb25ucHZ9houOjYuJiYyOjYqDe3VxcXR3eXp6e32BhYqOkJCOioWBfXp4dnVzcnFydHh9goeLjIyLiomJiIWBfXh1dHR1dnd4en2BhoqOkJGQj5SZm5mQgG5iX2JrcnNvbGpve4mUmZqVkIyJhoOAfHh0cW9ubnJ4gIeMjo2KiYqMjY2IgXlzcXJ1eHl6e3x+goaKjpCPjYqFgX17eHZ1c3JxcnR4fIGFiYuMjIuKiIeFgn56dnR0dHZ3eHl8f4KHi46QkY+NkJWZmZKDcWReYWpydXJubG95hpKYmZaQi4iFgoB8eXVzcG9vcnd/h4yOjYqIiIqMjImCenRycnV4ent8fH6BhYmJiIeGhYSEg4KAfnx6enp6ent7e3t8foCBg4OEhISEhISEg4OCgYCAgICAf39/f4CAgYOGiYmHhYOBgH9+fXt6eXd3d3l6e3t8fX+AgoOEhYWFhYWFhISDgoB/f35+fX19fX1+fn+AgIGCgoKCgoKCgoKBgYGCgoF/f35+fX19fX18fH19fn9/f3+AgIGCg4ODg4KCgYGBgYGAgH9/f3+AgIGBgYGCgoKEiIuKiIWDgX9/fXt5eHd1dXZ3eXp7fH1/gYOEhYaGhoaFhYWEg4KAf35+fX18fH19fX5/gICBgoKCg4ODg4OCgoGBgYOCgX9+fn19fX19fHx8fH1+f39/gICAgYKCg4ODg4KBgYGBgICAgH9+f3+AgYGBgYKCgoKFiYyLiIaDgX9+fXt5eHZ1dHV3eHl7fH1/gYOEhYaHh4aGhYWEg4KAf35+fXx8fHx9fX5/gIGBgoKDg4ODg4OCgoGBgIGCgoB/fn19fX19fHx8fHx9fn9/gICAgIGCg4ODg4KCgYGBgICAgH9/fn+AgIGBgYGCg4KDhouNi4iFgoB/fnx6eHd1dHN1d3h5e3x9f4KEhYaHh4eGhoaFhIOCgH5+fX18fHx8fX1+f4CBgoKCg4ODg4ODgoKBgX99gH9+gH1+gX2Afn6BfYGAgIF/gn6AgX9/f4B/f4GAgIGBf3+Cf4CCgIGAgIGCf4GCfYKAf4J+gIB+gYB/gH+BgX6AgH+CgICCgYGAgn+AgoGBf4CAf36AgX+AgIF+gIJ/gIKBgICCf35/gIB+hH5+gn6BgH6CgICBgIF/f4KAgH5/gn6Af36CfoGAgYF/gn6AgX9/f4B/f4GAgIGBf3+Cf4CCgIGAgIGCf4GCfYKAf4J+gIB+gYB/gH+BgX6AgX+CgICCgYGAgn+AgoGBf4CAf36AgX+AgIF+gIJ/gIKBgICCf35/gX9+hH59g36BgH6CgICBgIF/f4KAgH5/gn6Af36CfoGAgYF/gn6AgX9/f4B/f4GAgIGBf3+Cf4CCgIGAgIGCf4GCfYKAf4J+gIB+gYB/gH+BgX6AgX6CgICCgYGAgn+AgoGBf4CAf36Bgn+AgIF+gIJ/gIKBgICCfn5/gX99hH59g36BgH6CgH+BgIB8hIN5hoF/gHyEfn2CfYF/f4KAgX+Bf3+BgH9/gH9/gYGAgYGAfoKAf4KAgICAgYKAf4N+gYJ+gn9/gX6AgH+Af4CBfn+BfoGBgIKBgX+BgH+CgYF/f4B/fn+Cf4CAgX5/g39/goKAgIKAfn+AgX2DgXyDf4CBfYKBf4GAgHx/goGBf4SAf39/gn6Af36BfoGAgYB/gn6AgX9/f4B/f4GAgIGBf3+Cf4CCf4GAgIGCf4GCfYKAf4J+gIB+gYB/gH6BgX6AgX6CgICCgYF/gn9/goGBf4CAfn6Bgn+AgIF+gIJ+gIKBgICCfn5/gX99hH59g36CgH6CgICBgIB8gYKBgICEf4B/gIF9gX5/gX6BgIJ/gIF+gYB/f3+Af4CBgICBgX+Agn6BgYCBf4CBgn+CgX6Df4CBfoF/foF/gIB/goB+gYB/goCBgoGAgIJ/gIKBgH+Af35+goF/gICAfYGBfoGCgX+Bgn1/f4F+f4R8f4J+gn5/g3+AgYB/fIJ+foZ8foV7gIR8hIJ6g4F9gn9+hH9+g31+g35/hX99hH99hH9+g3+Af36BgH+Bgn2Ag32Bg3uEgXqGfn2Ef4CCf4CAf4F/gYJ8gYN9gIN9foV9foN+gIF+gYGAgX9/hIB9g39/gICAf4GCf36CgHyDgX2DfX+GfnyFfnyFf36HfH2Ge4CHeYCFeYKDe4aAeYWAfIN+f4V9f4N8f4R9gIZ9foV9f4V9gIN+gH9+gYB/goF8goJ8hIF7hn18h3x/g36Bgn6Af4CAf4KAfIOCfYGCfIGEfICCfYGAf4GAgYF+gIR9foN+gICAgH+Cgn5/gn99hH9+gnyChXx/hXx+hn2BhnqBiH15g4R9foJ/foGAfoCBf3+AgH+AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAf3+AgICAgICAgICAgICBgYCAgICAgICAf39/gICAf4CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAf4CAf4CAf39/f3+AgICAgICBgICBgYGBgYGBgX+AgH+AgICAgH+AgICBgYGBgYF/f4CAf3+Af3+AgIB/gIGBgYGBgICAgH+AgH9/f4CAf3+AgICAgICAgIGAgICAgYCAgICAgICAgICAgICAgICAgICAgICAgYGAgICAf3+AgH+Af39/f39/gICAgICBgYCAgYGBgYGBgYB/gIB/gICAgIB/gICAgYGBgYGAf3+AgH+AgH9/gICAgICBgYGBgYCAgICAf39/f4CAf3+AgH+AgICAgICAgICAgYGAgYCAgICAgICAgICAgICAgICAgICAgYGAgICAf3+AgH+AgH9/f3+AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYCBgYGAgICAgICAgICAgICAgICAgICAgYCAgICAf4CAf4CAf39/f3+AgICAgICBgICBgYGBgYGBgICAgICAgICAgH+AgICBgYGBgYF/gIGCg4OFhoWEgoF/e3l3dnV1dnh7fX6AgoKCgYGBgoKDhIWGhoWFg4F/fnx6eHh4dnV3e3+CiZalrK6wr6STgnVnWVFRVFlfZm10en2AhYuPk5mdn52ZlIyDeXFraGdoa3F2eX2BhIaIi42PkZGRj4yHgnx3c29ub3J2en6ChYeHh4aFhIKCgoGAgH99e3l3dnR0dXd6foGEh4qLi4yLiYeGhIF+fHl2cnFydXd9iJagpKeppJiKf3RoYF1eYWVpbXJ3eHp9g4aKkJaam5mVkImAeXNvbW1ucnZ4e36AgoOFh4qMjo+PjYqGgX14dXNzdHd6fYCDhISDg4KBgICBgYGBgYF/fXt5eHd3eHp8f4KEhoeIiIiHhoWEgoB+fHp2dHV3eHyEkZqfoqShmIuAd2xjYGBjZmtvc3h6e32ChYiNk5eYl5SPiYJ6dHFvbm9ydnl8foGCg4SGiYuMjY2MioaCfXp2dHR2eHp9gIGBgYGCgoKDg4KBf3x6eXl6fICEhoeHhoJ/fXx7fH6AgYGAfnx7enl7foGFiIuRmqCfnJmSg3JnYVtZXWVtdXyCh4uOj5CUlZKNiYR7cmxqamxyeH+GiouMjY2KiYmIhYF+enVxcHBzeH2Ch4uMi4yMioeFhYJ+enh0cW9vcHJ3e4CFio6QkZKQjIiDfnh0cnBwcnR3eX2Ag4aIiYqLi4qJiImOlJWSkIyBcmdiXl1hanR+hYmMjo6LiYqMioeEgXtzbmxsb3V8hIuPkJCOjIiEgoJ/fHt5dnNyc3Z6f4WJjY+OjYyJhYF/fnp3dnRycXFydHh9gYaMkJKSko+KhH55dHJxcXN1eHp8f4GDhoiJi4yLioiHipGUkpCPiHpsZWFdXmVveIGHi42PjYqJi4uHhYN+d3BubW5yeYCHjZCQj46KhoOCgH17eXd0c3N1eH2Dh4yOjo6Ni4aCgH16d3V0cnFxcnR4fIGHjZGUlJOPiYJ8d3NxcHJ0dnh6fH6Bg4aIi42NjYyKjJGUk5COiHttZWBdXWRtd4CHi46Qj4yLjIuHhIJ9dnBtbG1xeH+GjZCQkI+Mh4SDgX16eXZzcnJ0eH2Dh4yPkJCOi4eDf3t4dXNycXBxcnV5foSKkJSWlZKNhn95dHFwcHJ1d3l7fX+ChIeKjY+Pjo2OkpWTj42He21kYF1cYmx1f4aLj5GRjoyNjIiEgX12b2xsbXB3foWMkJGQkI2JhYSCfnp4dnNxcXN3fIKHi4+SkY+MiIR/end0cnFvb3BydnqAh42SlZaUkIqCfHdzcXFydHV3eXp9f4KFiYyPkJGQk5eYlI+MhHVoYV5bXGRtd4CHjJCSkpCPj42IhIB6c2xqamxxeH+HjZCRkZCNiYaFgn56eHRxb3Bzd32CiIyNioySko2Kh4J8eHV0c3FwcXR1dnp8fn+Bg4aHiIiIiIeHhoSCgH58enh1dHZ6fYGHkJ2ln5iYkomEgXx1a2JdX2JjaG9ydXqBiZGXmZqYk4+Ni4eCfHZwbGtscHN1d3p+goiNkZKSkI2LiYeEgHx4d3p5dnZ2dnZ4fICCg4OFh4iIh4WBfXp5eHd3dnd4eXyAg4WGh4iIh4aDg4SEhIaJk5uWjYuHf3p5eHVvaGRmam1xeHt8foOIj5OUlJGMh4WEgn97d3Jwb3J2enx+f4KEiIyPj46LiIWDgoB+e3h2eHx+fHx8fHx+gYSFhIODg4ODgn98eHZ1dnd4eXp8foGFiImKiomIhoOAf4CAgIKHkZqWjo2Jgn59e3hxaWVmamxvdXl5e4CGjZKUlJGNiYeGhYF9eHNwcHJ1eXt8foCDh4uOj46LiIaFg4F/fHh2dnp/f318fHx9f4OFhYOBgYKCgoF+enZ0dXZ4eXp7fX+ChomKi4qJh4WBf3+Af4CCiJSclY6OiYF+fXt3b2dkZmlrcHZ4eXuAh46TlJSSjYmHh4WBfXhzcG9xdXl7fH2Ag4eLjo+Oi4iGhYSCf3x4dnV3fYF/fX18fX+DhoaEgYCBgoKBf3t2dHN1d3l6e3x+gYWJi4uLioiGg39+f39/gISOmpqRj42Ff359enRrZGRnaWxyd3h5fYSLkZSVlJCLiIiHg396dXFvcHN3ent8foGFiY2Pj42Kh4aEg4F+end1dXqAgH58fHx9gYWHhYOBgYKCgoF9eXVzdHZ4eXp7fX+Dh4qLjIuJh4WBfn+Af3+CiJWdlo+PiYF+fXx3b2ZjZWhqb3V3eHuAh46TlZWSjomIiIWBfXdycG9xdXh6e31/g4eLjo+Oi4iGhYSCf3x4d3p/fnl4eXl4e4CCgYGDhYWFhoaEgX9+fXt5eXh3d3h6e3x9gIKDhIaFhIWHh4eHiIiMlZqTi4mHgXx9fnhvamlqamxxdHR0d3yBhoqNjoyKioyMi4mGgn16ent7enl5eHh6fYCCgoKCg4SFhoaFhIKBgYWKiIB8fHp4en5+e3l5e31+gYKBf35/gICAgH9+fX5/gICAgYGAgIGAf36BgoGDhYaLlp6Zj46OiIGCg35za2lpaGhscG9ucHZ8goeMjo2MjI+QkI6Lh4J9fH18e3l3dXV2eXx+f4CAgYKFh4iIhoWEg4OJjoqAfHt5dnl8fHd0dnl7foKDgX9/gIKEhIOBf31+f4CAf35+fX1/f359f4CAgYWHipKen5WPkI2FgoSBd2xnaGdmaG1ubG1yeYCFio6Pjo2PkZKQjYqFf3x8fHt4dnV0dHZ6fX9/gIGChIeJiYiGhYSDhIWEgoB/fn5+fn59fHt7e3x8fHx8fHx9fX5+f39/f4CBgoKCgoKDg4OEhISDg4ODg4ODgoKCgYGBgYCAgH9/f39/fn5+fn5+fn5+fn5+fn5+fn9/f39/gICAgIGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYCAgICAgICAf39/f39/f39/f39/f39/f39/f3+AgICAgICAgICBgYGBgYGBgYGBgYGBgYGBgYGAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIB/f39/f39/f39/gICAgICAgICAgICAgICAgYGBgYGBgYGAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIB/gICAgICAgICAgICAgICAgIGBgYGBgYGBgYGBgYGBgYCAgICAgICAgICAgH9/f39/f39/f39/f39/f39/f3+AgICAgICAgIGBgYGBgYGBgYGBgYGBgYGBgICAgICAgICAgICAgICAgICAgICAgICAgIB/f39/f39/f39/gICAgICAgICAgIGBgYGBgYGBgYGBgYGBgYGBgYCAgICAgICAgH9/f39/f39/f39/f39/f39/f39/f4CAgICAgIGDg4KCgoKBgYGAgICAf39/f39/gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA', 'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAf4KEg4KAf35+fn+Bg4F+f4CAfX6AgYB+foCAgICCg4J/fn9+fX6Bg4OBf4CBgoGCg4F+fn5/fnx6e32Ag4eIh4SAf35+fX19fHt7fYGGh4aEgX58foCBg4OCgoF/fXx8fHx+f4CAgYKEhoaFgoB8eXp8foCCg4WEgoGDg4B9fHx8fH2BhYSBgYKBfXx+gH99fYCBgICDhYSAfn59fH2Ag4OBgICCgoKDg4F+fX1+fnt6e32AhIeIiISAfn59fX19fHx7fYGGh4aEgX58foCBg4ODgoF/fXx8fHx9f4CAgYKEhoeFgoB8eXl7foCBg4WFhIODgX58fHx8fYCCgoGCgoB+fn9/fn1+gIB/gYOEg4CAf318foGCgoB/gYKCgoODgH5+fn58enp8foKGiIiGgn9+fn19fX18e3x/hIeHhYN/fH1/gYKDg4KCgH58fHx8fX5/gIGBg4WHhoSBfnt5en1/gYKEhoaDgYGAfnx7fn9+fYCDgn9/gYKAfn+Af35+gYOCgICBf35/gYOCgH+AgYGBg4OBf39/f316ent9gISHiIeDgH9/fn19fXx7e36Ch4eFhIF9fH+BgoOCgoKAfn18fHx9fn+AgYGDhYaGhIJ/fHl6fH+BgoSGhoOBgYF+fHx+fnx9gIKBf4GCgn9+f4B/fn+Bg4F/gIB/foCCgoF/f4GBgYGDgoB/f4B/fHp6fH6ChYeHhIF/f39+fn59fHt8f4SGhYSCf31/gYGCg4KBgH9+fHx8fX5/gIGBgoOFhYSCgH58e3x+gIGDhoWDgoGAfn5/f359fn9/f4GBgX9+f4CBgYGCgoB/f39/f4CBgH9/gIKDgoKBgH9/gIGBf359fX5/gYKCgYB/f4CAgIGBgH9+f3+AgIGBgIGCg4OCgYGBgH18fHx7fH+BgoKCg4KBgYGBgH58fX1+f4KFhoSCgICAf4CAgH9+fn+Af35+foCCg4SFg4F/f39+fn5+fn19f4OFhIOCf31+gIGCgoGBgH99fX19fX5/gICBgoOFhYSCgH57e3x+gYWLkJGQjYV5bWRfXV5mdIORnaWopJqNfnBkXVteZW56h5Obn5+clYp+dG5raWltdH2ImrPFxbiokXNWRkJGUF9vfIaNkZSaoKKgnJKBbl5WU1dicH+MlpydnJmXk42HfXJoYFxeZHB9ipaeoJ6ZlI+Jg3x1a2JbWl1lcYGRnqaopZ6ShXhtZF9eYGZueISQmqCioJqPgndtaGVmaW93gIqZqbKwqJyJc2BVUFJZZHB7hIuRlpyfn52WinprYFpZXmh0gYyVmpubmZWQioJ4bmZhX2NqdYGNlpydm5eSjIV/eHFqY2BhZm55hpKcoaKfmI6Cd21mYmFjaXF7hpGan5+cloyBdm5pZ2dqcHeAiZWjrKylm4t4ZVpUVFpkcHqDi5CVmp2dmpWLfW5jXVtfZ3N/ipOYmpqYlZCKgnpwaWNiZGt1gIuUmpyalpGLhX94cm1pZmZpcHiCi5OZm5qWkImAd29oZWRnbXV/iZKZnZyYkYh+dW1paGltcnmBiZKdp6umnI9+a11VVFhhbXmDi5GVmJubmJSMgXNnYF1eZXB8h5GYmpqYlI+Kg3x0bGdkZWlyfIeRmJual5GLhX96dHBsampscHd/h46SlZaTj4qEfndwbGloa3F5goqSl5mYk42FfXVua2pscHV7g4qRmKGnpJyQgXBgWFZZYGx4g4uRlJaYmJaSjIN3a2NfYGVueoWPlpmZl5OOiYN9dm9qZ2dqcXqEjpWZmZaRi4R+eXZycG5vcXV6gIaKjo6NioeEgX99e3l2dHN0dnqAhouOkI+NiIN+enZzcnJ1eHyAhYqOkZabnJeOg3dpX1xeY2x3goqPkZKRkZCNiYR9c2tmZmhveIKLkZWWlJCMh4N+enVwbWxtcXiAiI+UlZSQi4WAe3h2dXRzdHd7foOGiYqJhoOBf35+fn9/fXt6eHl7foKFiImJiIaDgH17eXd3eHp9f4KGiYyPlJmYkol/c2dgYGNpcnyFio6Pjo6PjouIg3tya2hobHN8hYyRlJOQjYmGgn56dXFubW90eoKJkJOTkY2IhH97eHZ0c3R2eHyChoqLioiEf3t4eHl8foGDhIKBf35+f4CBgYGBgYGBgICAgH99fH1+f4CChIaHipCVlY+JgHRqZGNmbHR9hIiLi4qLjIyLiYV9dG5ram10fISLj5GQjouJhoOAfHdzcG5vc3qBiI6SkpCMiISAfHp3dnZ3d3d3eX2CiIyOjoyIhYF8d3NxcXR5fYGDhIWHiYqJiIaDgH16d3V1dnh8f4KEhYWHiYySl5mVjIF1bGdnaW1xd3t/gYKEhYiNkpSSjYV9dXFvb3F0eX2Ag4SEhYaJjI+PjIeAeXVycnN2en6Bg4SEhISGiIqLi4iDfHdzcXJ2en+DhIWEgoKCg4KBgH59fX1+fn+AgYODg4GAfn5+fn9/f4CAgICAgICAgYKFipCUlI+HfHRubW9ydHd5e31+fn+ChoyQkY+Jgnx3dXV2d3l8foCAgYCBhIeLjY2KhX96eHZ3eHt9f4CBgICAgoSHiYuLiYR9eHNyc3d7gIOFhYOCgYGCg4KAfnt5ent9f4KEhoaGhIF+fX19fn5+fn5+fn+AgYKDhIaIi5GVlI+Ge3Jta21vcnV4e36AgYKEiI2QkY6Jgnt2dHN0dXh7foCCgoKDhYiMjo2JhH55dnV1d3p8f4GCgoKCg4WHiYmIhYJ/fXx8e3l4eHl6fH5/gYKDhIWFhIKBgICAf39+fn19fn+AgYGCgoKCgoODgoF+fXx8fX5/gYSJkJOTj4Z9eHh6fHt2cGxtc3uChYSCgYKHi42MiIJ+fHx9fXx7eXl6fH+Bg4WGhoaFhYSEg4KAfnx7ent9fn5/f4CBg4WHh4aEg4GAf358e3p6ent8fX1+gIGDg4OCgoGBgYGBgYB/fn5+f3+AgICAgICBgoKCgH59fX1+gIGDiI6TlZKKgHl2d3p7eHJsa293f4WGhIKChYmNjYqEf3x7fHx8e3p5enx+gYOFhoaGhoWEhIOCgH58enp7fH1+f3+AgYKEhoeHhYOBgIB/fnx6eHh6fH5/f39/gYOEhIOCgH9/gICAf39+fn+AgIGBgYGBgYGCgoGAf318fHx9f4GEiY+Vl5SLgXl2d3p6d3BqaW12f4WGhIKChYqOjouFgHx7e3x7enl4eXt9gIOFhoeHhoaFhISCgX58enl6e31+fn9/gYKFh4eGhIKAgIGBgX99enl5enx8fXx8fH5/gYOEhISDg4ODg4OCgYCAf39+fn5+fn5+fn9/gICAgIGBg4SFhoiJiYiGg4F/fn59fHl3dnZ3eXp7fHx9foCChIWFhYWFhISEg4KBgH9+fX19fn5+fn5+f4GCgoODgoKCgoKCgoGBgICAf39/fn5+fn5+f4CBgYGAgH+AgICAgH9/fn5+fn9/gICAgIB/gICBgYGBgYCAgIGBgYGBgICAgIGBgIB/f3+AgoOEhoeIiIaEgYB/f359e3l3dnd5ent7e3x9f4GDhISFhISEhISDg4KBgH5+fX5+fn5+fn5/gIGCgoKCgoKCgoKCgYGAgICAf39+fn5+f4CAgYCAf39/f39/f39/f39+fn5/gIGBgYCAgICBgYKBgYB/gICBgYGAgH+AgIGBgYCAf4CAgoOEhoiJiYiFgoB/f35+e3h2dXZ4ent7e3t8foGDhIWFhYWEhISEg4KBgH59fX1+fn5+fn5/gIGCg4OCgoKCgoKCgYCAgICAf39+fn5/f39+fn9/f39/f3+AgICAgICAgYGBgYGBgYGBgYGBgYGBgICAgICAgICAgICAgH9/f3+AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAf39/gICAgIGBgIB/gICBgICAgICAgICAgIB/f3+AgYGBgYCAgICAgYB/f39/gICAgH9/gICAgYGAgICAgYGAgIB/gICAgICAgH9/f4CBgoGBgICAgIGBgH9/f4CBgYCAgH+AgICAgICAgICAgICAf4CAgICAgICAgH9/f4CBgYGAgICAgIGBgICAgICAgIGAgICAgICAf4CAgIB/f39/f3+AgIB/f3+Ag4SDgYCAf39/f39+fXx9gIKDg4KAgH9/f4B/fXx8fX5/fn19fX19f4CBg4OCgYSFgoB+enp/ipyqopGMjYaBhoZ8cWZbW2Rqa29ycHF4gYuVm5qWkpCPkJCMhX50bWtucHJzc3J0eH+HjpGQj46MjY6NioV/eXZ4enh2dXNxc3d7gIODg4WIi46PjYmFgX17enh2dHNyc3V3en2AgYOFh4mLjYuJiIaCfnp2dHd/jp6djoiMiYSIi4R6cGViaG1ub3BvbXJ6g4yUlZKQj4+RkpCLhHx0cHJzdHRzcXF0eoCHi4yMi4uMjo+NiYR+enh4en17dnNzdHd8gYODgoGChouOjouFgH58fHx7eHRycnR4fH5/gICAg4aJi4yJhYOEg4B9eXR0eoWZpJqNjYyFhIqJgHZqYGFoa2xvcG5vdn6HkpeWk5GPkJKSjoiBd3BvcXJzc3JxcnZ8hIuNjo2MjI2PjoyHgXt3dXV0c3V3eXp7foCCg4WIiIeIiIaEg4KAfn17enh4d3h5ent8fn+AgoSGh4eIiIeGhYOCgH99fHx7ent7fHx+gYKEhoiIiIqKiIWFhIF+fXx6eHZ2dnV1d3h6e31/gYOEhoeHh4aGhoWDg4KAf35+fX19fX1+fn5/f4CAgYGBgYKCgoGBgYGCg4OCgoKBf35/fXx8fHt6e3t7fH1+f4CAgYOEhIWFhYSDg4OCgYCAfn18e3p6e3t7fH5/gIKDhIWHiYqKi4uJh4eGgn9+fHl2dnZ1dHR1d3h5fH+AgoSGh4iIiIiHhYOCgX99fHx7enp7fH1+f4GCg4SEhYWFhYSDgoGAf318e3t7fH19fn+BgoKDg4ODgoKBgIB/f39+fn9/f3+AgICAgICAgIB/f39/f39/f4CAgICAgYGBgYGBgYGBgYGBgYGBgYGAgICAgICAgICAf39/f39/f39/f39/f39/f4CAgICAgICAgICAgICAgICAgYGBgYGBgYCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYCAgICAgICAgIB/f39/f39/f39/f39/f4CAgICAgICAgICAgICAgIGBgYGBgYCAgICAgICAgICAgICAgICAgICAf39+fn9/gIOJjIiEg4aIhH54c25scHZ5ent+gYSHiomFf3t7fH5+f4GDhIWGh4SBfnt4dnd6foCCipmsubSklIV1aWVjXFZSVF1re4mVm5qZmJiWkYl9cGZhYWdvdnyCiI2TmZyblo2DenNvbWxtbnB2fYaOlJeWk46Ig355dG9sbG5zeX6DiIuOkJCPjIeCfn5+enV1eHx+fn5/fn2Ag4SCf318fHt8fHp4d3p+goWIi42Mi4mHgn14dHJwcXV6f4OKl6aysaWWiXtuaGVgWldYX2t5h5KZmpmYl5WQiH5zaWNiZ251e4GHjZKXmpqVjoR7dHBtbW1ucXZ8hIySlZWTj4mEf3p1cW5tb3N4fYKHio2PkI+MiIWDgHt1dHZ5eXh5e3t9goaIhoSCgX9+fXt4dXR3e3+ChoqMjYyLiYV/e3dzcXJ1eXyAiJSirKqfk4h7cWxpY11aXGNue4eRlpeXl5aUj4d9c2plZWlvdXuBhoyRlpmYk4yEe3Vxb25ub3J2fYSLkZSUkY2JhH96dnFvbnB0eX2ChoqMjo+Pj42IgHt4eHd0cnFyc3h/hYiJiYmIh4WCfnh0cnR2eX2BhYmLjI2MiIR/e3d0dHZ4eX6HlKGmoZePhXp0cWxlX11fZ3J9h4+Tk5SVlZOOhnxya2dpbXJ3fICGi5CVl5aRioJ7dnNxcG9wc3h+hYyQkpGPi4eDf3p2cnBwcnZ6foKGiYyNj5GQi4N+fHt4dHFwb3B2fYOGh4mKiomIhYB6dXR0dnh7f4OGiYuMi4iFgX15d3Z4eHp+h5Sgo5yTjIJ5dXJsZmFfYmp1f4iPkZGTlJSRjIR7cmtpa290eHyBhouQlZaUjoiAenZzcnFxcXR5gIaMkJGPjYqGgn56dnNxcXR3e3+FjpSUko2Fe3Rwbm9zeH2DiYyNjImDfnp3dXZ5e3+ChYaGhoSCf318e3x9fn+Af3+BgoKCgX99foOGiY+XmpSKgHNnYmVsdoONkI+Mh4J+fHp5eHZ0c3Z6gIaLjY2Jg314dXR3e3+Dh4iIiIeFhIOBf318e3t9f4KEhoeFg4B9e3t7fH+BgYB/f4CBgoGBgH18fH6AgYOCgH59fHx+gYOEhIOBf318e3x9f4GDhIOCgX9+fn5+fn59fYCGio6VnJySh3tsYV9kbXmHkJKRjYeBfXp5eHZ0cnN2e4KJjY+NiYJ7dnR0d3uAhIiJiYiHhYSCgH58e3p7fYCDhYeHhYKAfXt7e36BgoB/fn1+gIKCgoF/fX1+f4GCgX9+fHx8f4KDhYWEgX99e3p7fX+Bg4SEg4F+fn5+fn59fH2Ch4uQmJ6bkIR3aF9fZm99ipGTkIyGgH16eHd1c3Fzd32Eio6PjYeAeXVzdHh9gYWIiYmIh4WEgoB+fHt6e32Ag4aHh4WCf3x7e3x/gYF/fn19foGCgoKBfn19foCBgoB/fXx7fYCChIWFg4F+fHt6e31/goSEhIKAfn5+fn5+fXx+g4mNkpqfmY2Bc2VeYGdygI2Sk5CLhH98eXh3dHJxdHh+hoyPj4yGfnh0c3R5foKGiYqJiIaFg4J/fXt6enx+gYSHiIaEgX58ent7fH+Cg4GAf35/gYGBgH98fH1/gYOEgoB+fHt7foGDhYWEgX99fHt8fX+Bg4ODgoB+fn5+fn5+fH2Ch4yQmJ+bkIR3aF5fZW99ipKTkYyGgHx6eHd1cnFzd32Ei4+PjYeAeXVzdHd9gYWJiomIh4WEgoB+fHp6e32BhIaIh4WCf3x6ent8foKDgYB/f3+AgYGAf317fH6Bg4SDgX58e3t9gIOEhYSCgH58e3x9foGDg4OCgX9+fn5+f358fICGi4+Wnp2Th3trX11jbHmHkZOSjYeBfXp4d3VzcXJ2e4KJjpCOiYJ7dXNzdnuAhYiKiomHhoSDgX58e3p6fYCDhoiHhYN/fXt6e3x9gIGDg4ODgoF/fXt6enp6fH6AgoOEhYSEg4GAfn59fX5/gIGCg4ODg4KBgH9+fn1+fn9/f39+f4GDhIOEh4uNi4iFgXx3dXR0dnl+goWHh4aEgoB+e3l5ent7e3t7fH1/gYOEhYaHhoWDgH59fH1+gIKDhIWFhISDgoKBgYCAf359fHx9fn5+f4CBgYCAf358fHt7fH1/gYKDhISEg4KAf35+fn5/gICBgoODg4KCgYB/fn1+fn5+fn5+f4GEhISEiIyOjIiFgXt2dHN0dXl+goWHiIaEgoB+e3l5eXp7e3t7fH1/gYOFhoeHhoWDgH58fH1+gIKEhYWFhYSDgoKBgYB/f359fHx9f39+fn5+f4CBgICAf35+f39/fn5+fX1+fn9/f4CAgIGBgoGBgoKCgoGBgYCAgIGAgIB/gH+AgYGCgYOGiIiFhIaIh4WFhIKAfXx7ent6eHd3eHl5eXt8fX19fn5+f39/gIGCgoGBgoODg4SEg4OCgoKCg4OEhYWDgYKEhIOCgoF/fn19fH1+fn18fH19fn5/f359fX5/f35+fn5+fn5/gICAgYGCgoKCgoKCg4KCgoGBgICBgYCAf39/f4GBgYGChYiJh4SGiIiGhYWDgX99e3p6enl3dnd4eXl5e3x9fX1+fn5/f4CBgoKCgYKCg4OEhISDg4KCgoODhISFhIKCg4WEgoKBgH59fXx8fX59fHt8fX1+fn9+fX19fn9+fn5+fn1+f3+AgIGBgYKCg4KCgoODgoKBgYCAgIGAgIB/f36AgYGCgYOHiYmFhYeJiIWFhYKAfXx6eXp5d3Z2eHh4eHp8fH19fX5+f39/gIGCgoGCgoODhISEhIOCgoKDg4SEhYWDgoKFhYOCgoF/fX19e3t7e3t6e3x8fH1+fn5/gICAgYGBgYGBgYGCgoGBgYGBgYGBgYGAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA', 'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYGBgYGBgYGBgYCAgICAgICAf39/f39/f39/f39/f39/f3+AgICAgICAgICAgICAgICAgICAgIGBgYGBgYGBgYGBgYGBgYCAgICAgICAf39/f39/f39/f39/f4CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBgYGBgYGBgYGBgYCAgICAgIB/f39/f39/f39/f39/f39/gICAgICAgICAgICAgICAgICAgICAgICBgYGBgYGBgYGBgYGBgICAgICAgIB/f39/f39/f39/f39/gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBgYGBgYGAgICAgICAgICAgICAgH9/f39/gICAf4CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYGBgYGBgYGBgYGBgYGAgICAgIB/f39/f39/f39/f39/f39/f3+AgICAgICAgICAgICAgICAgICAgIGBgYGBgYGCg4GAgYF/fX5/fXx+fX5+fH6Af36AgoOCg4SFhISDgoCAgIB/foCBf3+Bf39/f3+Af35/fn19fX1+f3+Ag4mSlZKQj4uGhoaDfHVwbmxsbW9vbm5yd3uAhYiKiouOkZGPjYuHgn9+fXp4dnV1dXh6fX5/goSGiI6QiYSGhH99fn14dnV2eHZ3fH18fYGFhoeJi4uJiIeFg4KAf317fXx6fHx7fH19foB/gIGAgICAgYKBgYOGjpSTj46MhoOEg353cW5tbG1vcXBwcXZ7f4OHioqKjI6Qjo2Lh4N/fn18eXh2dnZ4en1+f4GDhYeHiIiHg4KDf35/fHt6eHh7enl8f4CAgoSGh4eHhYSEhIOCgYGBfn5/fXx8fHx8fHx9fXx9fn6AgYGDhoyUl5ORkIuGhIWBenNubGtrbG5vbm9zeH2BhoqLi4yOkJCOjIqFgX59fHp3dnV1dnh7fX+AgoWHiYyQkpKPioaBenVzcW9tbm9xdXl+g4eJiYqKiYeEgn98eXd3eHp7fH+BgIKEhIOEhYaIiZKotKugnJB6aWFfYWNiYWFkZmVse4qTmqGin5qSi4aDgXt1c29oZWZrcnqCiY6RkpGQkJCOjIiDfXZxbW1uc3l/g4WGhoeGhoeIh4SBfnt4d3d4eXl5eXl6enx9gIGDhIWHiIiHh4aEgoF/e3l5eXt9hJanpp+cl4d4cG1sbWxoZWVlY2Zxf4iPl5ubmJOOioiHg316dnBqaWtwdXyDiIuMjIuMjo6Ni4iCfHdzcnN1eHp9gYODg4WHiIiHh4SAfHl3eHl6e3x9fHp6e31+gIKDgoGBgoOEhIWGhIKBf316ent9f4KNoKafmpiNfXNubGxsamdlZ2dmbXqFjJSZmpmVkIuIh4R/endzbGlrbnN6gIaKjIyMjI2OjYuJhH95dXJxcnV3en1/gIKEh4mMj4+Ni4eDfXl2dHJycnN0d3p9gISGh4iIiIaFg4B+e3p6ent8fH5/f4CCgoKDhIWGh46ep6GZlYx8b2lmZ2loZ2dpa2pwfIiPlpudmpaQioWDgHx3dXJsaWpudHqBiIyPj46Ojo6MioeDfXhzcG9wc3Z5fH+BgYKEh4qMjpCPjoqGgn15dnRzcnJycnJzdXh8gYWKjY+Qj42LiIWDgX9+fHt5d3Z2d3h7foCDhIaGhoaGhoaHh4eHhYOAfnx5eHh5enp7fHx9fn+AgoOEhISEg4KBgH9/fn59fXx8fHx9fX+AgYKDhISEhISEg4ODgoKAf35+fX19fX5+f39/gICBgoOFhYaFhYSCgX99fHp5eHd3d3h5en1/gYSGiImJiIeGhIKAf359fX18fHx8fX6AgYODhISEhIODg4KCgoODg4GAf358fHx8fX1+fn9/f4CAgIGBgICAgIB/f35+fn5+fn5+fn+AgIGBgoKCg4KCgoKCgoGBgYB/f39+fn5/f4CAgICBgYGCg4SEhISDgoGAf318enl4eHh4eHl7fX+ChIaIiYmIh4WEgoB+fXx8fHx8fH1+f4CCg4SFhYWEhIODgoKCgoOCgYB/fn18fHx9fX5/f4CAgICBgYGAgIB/f39+fn5+fn1+fn5/f4CBgYKCg4ODg4KCgoKBgYGAgH9/fn5+fn9/gICAgYGBgYGBgYGBgYGBgYCAgICAgH9/f39/f39/f39/f39/f3+AgICAgICAgYGBgYGBgYGBgYGBgYGBgYGBgYCAgICAgICAgICAgICAgICAgICAgICAf4CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIB/f39/f39/f39/f3+AgICAgICAgICAgYGBgYGBgYGBgYGBgYGBgYGAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYGBgICAgICAgICAgIB/f39/f39/f39/f4CAgICAgICAgICBgYGBgYGBgYGBgYGBgYGBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBg4SEhYiJh4SCf3t3dHN0dnZ3eXt7e31/goSFhoeHhoSDg4SEhIOBgH58enl6ent9fn5/gIOMnqejoaKZh3pybGppZ2VmZ2JdYWpyeoaRmZ2dmpeUko+Mi4mCenJrZmRlaXB3fICDhoiKjZGVl5aTj4iBe3VycXFxcXJydHd6foWNkpSVk4+Jg398e3p4dnRyb21ucHR5foOGiYqKi42Oj5CPjIiDfXh0c3Fxc3R1dnl9iZqioaOlnI2DfHZzcGxqaWdgXGBnbXSAi5OYmJiXlpWSkZGOh393b2lmZmluc3h6fYGDhoqPk5aXlZGMhn96d3Z0c3N0dHR2en6BhIeJiYiGhYSEg4KBgH16d3V0dHV3eXx+gIKFh4mLjIyMi4iFgoB8enh3dnZ3eoaTlZOWl4+Efnt5eHZ0cnJuZ2Vpb3J5gomOkJCPj4+OjY2Oi4V/eHNvbW5xdXl7fH6AgYOHi4+RkI+Lh4J+e3l5eHh6fX59fX5+fHt8fn+AgoOEhYWDgoF/fXt8fH19fn+AgICAgICAgH+AgICAgICAgH99fX5/gIWQmJqeo6KZj4Z6bWNdWVlfZWpxeoGDhoiJiYmJioyOj4+PjouGgXt2cW5sbG5yd3yBhoqMjY2LiYeEg4KBgoGBgYGBf317enl4d3l7fH6AgoKCgoGAgH9/f4CBgoKCgoGAf318fHx8fX5/gICAgYGAf359foCBhY+YmpygoZmOhXtuZF5bWl9lanF6gIOGiImJiYqKjI2Ojo6NioaAe3Zybm1tb3N3fIGGioyMjIuJh4WDgoGBgYGBgICAfn18enl4d3h5enx+gYKEhISEhIOCgoODg4ODgoF/fXt6eHd3eHp9f4KFh4iIh4aFgoB+fX5/gIOFiIqMjIuJhoJ9eXVxbm1ub3J2eX2BhYeIiYmJiIeGhYWEhIOBgH58enh3dnd4en2AgoWHiYmJiIeFhIKAfn18fH5/f4CBgYB+fXt6eXl5enx+f4GDhIWFhYWFhYSDgoGAfn18enp6ent8fn+Bg4SFhYWEg4KAgICBgYOFh4mLjIyLiYaBfHhzb21rbG1wdHh9goWIioyMi4qJh4aFhIOCgH58enl3dnZ2eHp9gIOGiImKioqIhoSCgH59e3p6e3x9f4CBgoKBgH59fHt7e3x+f4CBgoKCgoKCgoODg4KCgYB+fXx7e3t8fX+AgoOEhISDg4F/fn5+gIGDhomMjo+OjYuGgXx2cW1qaWpsb3R4fYKGiIuMjIuLiomIhoWEg4F+fHp3dnR0dXd5fICDhomKi4uKiYeFg4F/fXx7enl6e3x9f4GCg4SDgYB/fn18fX5+f39/fn59e3t9f4GEhoiJiIWCf3x7ent8foGDhISDgX58e3t8gIWOl5+ioZyTh3hqX1lZXWRtd4GJjY2Lh4OAfn1+gYWHh4eFgn97eXh4en2Ag4WGhoWDgoGAgICAgYKCgoGAf39/fn5+f4CAgIGBgoGBgIB/f3+AgIGAf35+fXx7fH1+f4CAgICAfn5/gIKDhYaGhYOBfnx7e3t9f4GDhISDgX99fHx9gIWMlZyfn5qShnlsYVtaXmVueIGIjIyLh4OAfn1+gYSGh4aEgn98enl5e36AgoSFhoWDgoGAgICAgYGCgYCAf39/fn5/f4CAgIGBgoGAfn19fX1+gIKEhoaFg4B+fHp4eHp8foCBgoGAf318fX+Bg4aIiIeFgn57enl5e36Bg4WFhIKAfXt7fYCFjpedoJ6Zj4N2aV9aW2BncXuEio2NioaCf319foGFh4eGhIF+e3l4eXt+gYOFhoaFg4KAgH+AgIGCgoKBgIB/f35+fn9/gICBgoOCgH57e3x+gIKDg4GAfn19f4GCg4OCgH9+fn+AgoODgoB/fn5+gIGCgoKBf35+fn+AgYKCgYB/fn5/gIGCgoGAf35+f4CBgYGBgH9/f3+AgYGBgYCAf39/gICBgYGAgH9/f4CAgYGBgIB/f39/gICBgYCAgH9/gICAgYGAgIB/f4CAgIGBgICAgICAgICAgYCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAf39/gIGAf3+BgX9+f4GBgICCg4KCgoKCgX9+f358ent+gH99foKEg4GBgYODg4KBgH+BgoF+fYCEh4mIhYSGiIeDfnp5e3t3dHNzdXh6enp8f4SIiYaEhomKiYR/fn+Afnp2dXd6enl6fICEhYaGh4mKiomHhYSDgoB+fHp5ent7eXl7fn9+fX+Cg4OEhoaFhYWFhIJ/fn59enh5fH59fH6Cg4KBgYKEhISDgoGAgoOBfn6BhYeIhoODhoeGgnx5enx6d3RzdHd5enp7fYCGiYiFhIeKioeDfn5/f315dnZ4enp5en2ChYaGhoiJioqIhoSDg4J/fHp6fHt6eXp7fHt9f4GBgoSGhoWFhYWFgoB/f3x6ent9fXt8f4KCgICBg4SEg4KBgIKDg4B+gISHiIiFg4WHh4R/enh7e3h1c3N1eHp6ent/g4iJh4SFiYqJhYB9foB+end1dnl6enl8gIOFhoaHiIqKiYeFhIOCgH17e3t7enp6e3p6fH+AgIGEhoaFhYWGhIKAgH57enp8fn17fICDgoB/gYOEhIOCgYCCg4J/foGFiImHhIOFh4aDfXl5e3t3dHNzdnl6enp8gIWJiYaEhomKiIR/fX9/fXl2dXd6enl6fIGEhoaGh4mKiomHhYSDgX98fHt7enp7enl5e3+Af4GDhYaGhYWFhIKBgX98ent9fn17fICCgoB/gIKEhIOCgYCCg4J/foGFiImIhIOFh4eDfXl4e3t3dHNzdnl6enp8gIWJiYaEhomKiIR/fX9/fXl2dXd6enl6fIGEhoaGh4mKiomHhYOCgH9+fHp6e3t6eHh7fn9/gIKEhYWFhoWDgYKCf3t6fH5/fXt+gYKAf3+BgoODgoGAgYODgX5/g4eJiYeEhIeHhYB7eHp7eXVzc3R3eXp6e36Ch4qIhYWIioqHgX5+f397d3V2eHp6eXt+goWGhoeIioqJiIWDgoKCf3x6e3x7eXh5fH1+gIGCg4SFhoaDgYKCgH18fX9/fXx+gYKAf3+AgoKCgYGAgIKDgX+AhIeJiYeEhYeIhYB7eHl7eHVzcnR3eXp6e36Ch4qIhYWIioqHgn5+f397d3V2eHp6eXt+goWGhoiQl5iWlZCIfnZxbmxpZ2dpam1ze4OJjY+QkY+NjIuJhX95dHBubW5xdXp+gYePlZmerLu7rqCUhXVoYF1cV1FRWF9mcH2Ij5SXmp2fnZqVj4R6cm5qaGdnaGxwdXyGjpOXmpuZlpOPioR8dW9qZ2dpbXF3fYWLkJSWlpSQi4aBfHdyb2xra2xvdHl9gYWIi42OkJCPi4aCfnp3dHN1dXZ3fIGGipKhrKmhmpGGfHRvbGhgWltfY2hxe4OIi4+UmJqZmJWOhX54dHFubGtsbXB0e4OJjZGUlZSTkY+LhX54c29sbG1wc3d8goeMj5GSkY6KhYF9eXVzcW9vcHJ1eX2AhIaIiouMjYyKhoJ+e3l2dXZ3eHl7gISIjJaipqKblIuBeHJubGdhXV9jZ212f4WJjZCUl5iXlZGKgnt3c3BubWxtcHN3foWKjpKUlJORj42Ig3x3cm9tbW9xdXl9g4iMj5GSkI2JhYB8eHVycW9vcHJ2en6BhIeJiouMjIuJhoJ+e3h2dXV2eHl7f4SIi5KepqOclY2DenRvbWljXl9jZ2x0fYSJjI+Tl5iXlZKMhHx4dHFvbWxtb3J2fYSJjZGTlJORj42JhH54c3BtbW9xdHh8gYaLjpGTko+LhoJ9eXZzcW9ub3F0eH2BhIeJi4yMjIuKiIN/e3h2dHR1d3h6fYGGio2VoaahmpOLgXhybmtoYV5gZWlvd4CGio6RlJeYlpSQiYF6dnNwbmxsbnBzeH+Gi4+SlJSSkY+Mh4F7dnJvbW1vcnZ5foOIjI+Rk5KPi4aBfHh0cXBvbm9ydXl9goaJi4yNjYyLiYeDf3p3dXRzc3Z4en2BhoqNkpylpJ2WjoR6c25raWRfX2NnbHR9hYqOkJOXmJeUkYyEfHdzcG5tbG1wc3d9hIqOkZSVk5GPjYmEfXhzb21sbnF0eHyAhYiMj5GSkpCMiIN9eHRxcG9vcHJ0dnl8gISIi42OjYuIhYKAfn18fHx8e3p4d3d5fH6CiJGZnqGjoZiNgndrYl5eYGRpbnR4en2BhYiOlJmcm5mTi4J4cWxqaWxwdXl8f4GDhIeKjZCSk5GNh4B6dHBub3F0eHyAg4aHiYqKioqJh4WCfnt4dXNycnJ0d3p9gYSGiIiIhoWEg4ODg4OCgX99e3h3dnh6fX+EjJOYnJ+fmZCHfXJpY2FiZGhscnZ5e3+DhouQlZmamJSOhn11cG1rbG90d3t+gIKEhomLjpCRkI2Ig313c3BwcXR3e36BhIaIiYqLi4qIhoN/fHh2dHNyc3R2eXx/goSGiIiIh4aEg4KBgYGAf359e3p4eHl7foCEi5OYnJ+fmZCGfHFnYmBhZGhtc3d6fH+DhoqQlZmamJSOhXx0b2xqbHB0eHt/gYKEhomLjpCRkI2Ign13cnBwcXR4e3+ChIWHiYqLi4uKh4SAfHh1c3Fyc3R2eXx+gYOGh4iJiIeGhIKBgH9/fn59fHt6eXl7fX+Bho6VmZ2gn5eNg3htZGBfYWVqb3V5e32BhIeMkpaZmpiTjIN5cm1ramxxdXl9gIKDhIeJjI6QkZCMh4F7dXFvb3F1eXyAhYiJioqIhoOAfnx6eXl5eXl7fH+BhIeJiomIhYJ+e3l4eHl7fX+BgoOCgoGAf4CBgYKEhYiNkJCQjod/eG5oZmZob3h/h46RkpCMh4J+enl4eXp7fH5+fn+AgYOFhoeIh4WDgH17eXh4enx/goSFhoaFhIOBgH9+fn+AgICAfn17enp7fH6Bg4SFhYOCgH9+fn9/gICAf39+fn5/gIGCg4ODgoB+fHt7fH1/goWIj5WWlpWPhXxxZ2JhYWdxeoOMkZSTkIuGgn16eXh5eXp7fHx9foCChYeJioqIhoJ/e3h3dnh5fICDhYaHhoWEg4GAf35+f3+AgH9+fXt6ent9f4GDhIWEg4GAf35+f3+AgICAf35+fn+AgYKDg4OCgH58e3p7fX+BhYiOlJeWlpGHfnNoYmFgZG53gIqRlJSSjYiDfnp5eHh5eXp8fH1+gIKEh4iKiomGg4B8eXd2d3l7f4KEhoeHhoWDgYB/fn5+f4CAf359fHp6e31/gYOEhYWDgoB/fn5/f4CAgIB/fn5+f4CBgoODg4KBfnx7ent8foGEh4yTl5eWk4qAdmpiYF9ia3V+iJCUlZOPiYR/e3l4eHl5ent8fH1/gYSGiIqKioeEgX15d3Z3eHt+gYSGh4eGhYSCgH9/foB+fX1+fn9+fn9/f4CAgICAgICAgYGAgICBgYCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYGAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA', 'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGBgICAf4CAgYGAf3+AgICAgICAgICAgICAgYCAgYCAgICAgIB/f3+AgYGAgICAgICAgH9/gICAgIGBgIB/f4CAgYGAgH+AgYGAf35/gIGBgYB/f4CAgYGAfn5/gIGCgYGBgYCAgICBgYGAgICAfn5/fn+BgYB/gIKDgoGAfn5/gYOCf31+f3+AgYCAgICAgICAgoKBgYKBf3+AgYB/fn5+gIKBgICAgICAgYB/f39/gIGCgoB/f3+AgYKCgX9+gIOGiIeEf3x7fH5/f317ent8fX18e3p7fX5+fn1+gISIi4uJh4WEg4OCf3p1cnJ2e4GFiI2Zp7CwpJB7bWxyeHhvX1FNU2BueoCDhYmQlpqampmYlpKKfnNramxwc3Fta210fomQk5OSkpKRkIyIg4B8d3JtamtxeX+CgX58foSLkJGPioWCgYB9eXVycHFxcnJzdnuCio+SkY+NjY6OjIZ+dnFwcnZ6fH2Dj52lpJqKe3N2foOAdmdbWF5pc3p9fX6DiY+Sk5OUlZWSioB3cnF0eHh0b21vdX6Gi4yMjIyNjo2Lh4SCf3t3cnF0en5+fXx9gIWJiYaDgH5+fn17eXd2dXZ4en6AgoOEhomNjoyIhYKBgH15d3V1dnp9gYeUpK6qmoqAfoKEfW1dVlddZGpucnd+hImQmKCinpaNhoWGhH1zamVmam9zdnp+goWKj5WYmJOMhoODgn54cGxrcHZ7fX1+gISIi4yLiYaDgH58enh2dHJydHd7foGDhYiLjo+Oi4iGhIF9eXZ1dHV4en2FkaCnoZSIgYKGhn5uYVxeYmhsb3J3fYKHjpadnpqTi4eHiIV9dGxpam1xdHZ6fYCEiI6TlpWRi4aFhYN/eHJucHV6fHt7e36DhoiHhoWEg4F/fXx7eXh3dnh6fX+AgoSHiYqJh4aFhIF+e3p5enx9foKLmKKfk4Z+fYGEgHNmYGBlam9ydXl+goaLkpmcmZKKhYSGhX92bmtrb3N2eHt+gYSHjJGUlJCKhYODgn96dHFydXh6e3p7fYKHiomHhoWEhIOAfHl3dnd4eHh4en2Ag4WFhoeIiouJhoF+fX6AgoOKlpmLgYWKh4J9dnBraWpvcW9tb3N7hYyOj46NkJOSjomEfXl4eHZzcHBxdXp/goWGiIuOkI+NiYWDgX98eXZ2d3d2eHt+f4CChIaIiIeGhIKAf316eHZ2dnd4eXt9f4KFh4iHh4iIiIiGgX16ent9gIOKmJyPhIiNi4aAeHFrZ2hsbmxqa3B4g4uOj4+PkpaVkYyGf3p4eHVxbm1uc3h9gYOGiIyPkZGPi4iFg4B9enZyc3d6eXl5e32Bg4eKiIaGh4eHhYF9e3h3d3d2dHR3eXx/gYOEhomLi4qHhYODgoF/enZ0dXl9gYWPnqKVi4+Tj4iBd29oY2NnaGZlZ213g4uQkpOUl5qZlI+IgHp3dnJua2prcHV6f4OGiY2RlJSSjoqHhIF+eXVxb3BxdHZ4e3+ChoqNjo6Ni4iFg4B+e3l2dXR1dnd5enx9foCChYeIiYqKiomHhYOBf3x6eXl5eXl6e31/gYKEhYaHh4eGhYSCgH99fHp6enp6e31+gIGDhIWFhoaFhYSDgn99fHp5eXl5ent8fX+Bg4SFhYWEg4KBgH9/fn19fn5/gIGCgoODg4SEhIOCgoGAgIB/fn18fHx8fX5/gIGBgoKDg4ODgoB/fn19fX19fX5+f4CBgoODg4ODgoKBgYB/fn19fX19fX5+f4CBgYKDg4ODg4OCgoGBgH9/fn5+fn5/f4GBgoOFhYOBf359fX19fH18fH1+gIGCgoF/fn18fX5/f4CBg4SGhoeHh4aEg4KBgH99fHt7e3t8fX5/gIGCg4SFhYWEg4KBgH9+fXx8fHx8fX5/gICBgoKCg4OCgoGAgH9+fn19fHx9fX5+f4CBgYKDg4ODg4OCgoGBgH9/f35+fn9/f4CAgYOFh4eFgoB+fXx7e3t7e3p7fH+BgoKCgX9+fX1+f4CAgYKEhYaHh4eGhYOCgoGAfn18e3t7fHx9f4CBgoOEhIWFhIOCgYB/fn19fHx8fH1+f3+AgYGCgoKCgoKBgIB/fn59fX19fX1+fn+AgIGCgoODg4ODgoKBgYCAf39/f39/f3+AgYSGiIaDgX99fHx8fHx7e3p7foCBgoKAf318fH1+f4CBgoSGh4eIiIeGhIKCgX9+fHt7e3t7fH1+gIGCg4SFhYWFhIOBgH9+fXx8fHx8fH1+f4CBgoKDg4OCgoGBgH9+fn18fHx8fX1+f3+AgYKDg4ODg4ODgoKBgIB/f35+fn5/gICAgYGBgYGBgYGBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgH9/gICAf39/f4CAgIGCgoGAgYF/fn9/f4CCgoKBgH58fH1/gIKEhIODgoB/gIGAgIB/f35+fn+BgYGAgH9+fX1+f4GDhISEg4B+fX1+f4CAgYB/foCBgYKEhIOBfn19fn5/gIB/f39/f4CCgoCAgH9+f3+AgYKDgoGAf35+f39/gICAgICAgYKCgYKCgX5+f39/gYKCgYF/fXx8fn+Bg4SEg4OBf4CBgICAgH9+fn5+gIGBgYCAf318fn+AgoSEhISBf319fX5/gIGBf35/gYGCg4SEgn9+fX1+f4CAf35/f3+AgYKBgIB/f35/f4CCg4KBgoSEgoKDhYSCgoKAfXt5d3Z1dHR3enx+goWHh4eHhoWDgoGAgIB/f358enl4d3d3eHh7gYSKl6asrLGzqZmMf21dVE9NUVlgZnF7gISIi4yNj5CSk5SUk5GOiYJ7dW9qZ2dpbHJ4foSKjo+QkI6LiYaEg4KCgYCAf317eXh3dnZ3enx9gIGDg4OCgYGBgICBgoKCgoGAf359fHt8fH1+f4CAgIGBgIB+fn+Bg4iUnJ6gpaOYjYN3aV9ZVldeZGpye4KEh4qKioqLi42Oj4+PjYqFf3l0cGxrbG5zeH2DiIuNjo2MiYeEg4GBgYGBgYGBf318enh3dnZ3eXp9f4KDhIWFhYWEhISEhISDgoB+fHp4d3d3eXt9gIOFh4eHh4aEgoB/f4CBg4WIioyNjIqHg355dHBta2ttcHN4fIGFiIqLi4qJiIeGhYSDgoGAfnt6eHZ2dnd5fH+ChYiJiouKiIeFgoB/fXt7fX5+f4CAf359e3p5eXl6fH6AgoOFhYaGhoaFhIOCgH59e3p5eXl6e31/gYKEhYWFhISCgYCAgIGChIeJi42NjIuIg356dXBta2prbnF1en+Eh4qMjIyLiomHhoWEgoF/fXt5d3Z1dXZ5e36ChYeJi4uLiYiGhIF/fXx6enp7fX+AgYKCgX9+fHt6ent8fX+AgYKDg4ODg4ODg4OCgYB/fXx7e3p7fH5/gYOEhYWEhIOBf35+f4CChIeKjY+Qj42KhX96dW9raWhpbG90eX6Dh4qMjY2Mi4qJiIaFhIKAfnt5dnV0dHV3en2BhIeJi4yLiomHhYKAfnx7enl5ent8fn+Bg4SEg4GAf318fH19fn9/f359fHt7fYCChYeJiYiFgX57enp6fH+Bg4SEg4B+e3p6fYGIkZuipKKbkYN0ZltWWF1lb3qEi42NioaCf359f4KFh4iHhIF+enh4eXt+gYOFhoaFg4KAgICAgYGCgoGAf39/fn5+fn+AgIGBgYGAgICAgIGBgoGAf359fHt6e31+f4CAgICAfn5+gIKDhYaHhoOBfnx6ent8foGDhISEgn99fHt9gIWNlp2hoJuShnlrYFpZXWRteIGJjY2Lh4OAfn1+gYSGh4aFgn98eXh5e32Ag4SGhoWDgoGAgICAgYKCgYGAf39/fn5/f4CAgIGBgoKAfn19fX1+gIKEhoaFg4B+fHl4eHp8foCCgoGAf318fX+Bg4aIiYeFgn57eXl5e36Bg4WFhIKAfXt7fICGjpeeoZ+ZkIN2aF5ZWl9ncHuEi42NioaCf319foGFh4eHhYJ+e3l4eXt+gYOFhoaFg4KAgH+AgIGCgoKBgIB/f35+fn9/gICBgoOCgH17e3x+gIKDg4GAfn19f4GCg4OCgH9+fn+AgoODgoB/fn5+gIGCgoKBf35+fn+BgoKCgYB/fn5/gIGCgoGAf35+f4CBgYGBgH9/f3+AgYGBgYCAf39/gICBgYGAgH9/f4CAgYGBgIB/f3+AgICBgYCAgH9/gICAgYGAgIB/f4CAgIGBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAf36AgYB/f4CBgH5+gIGAgIGCgoKCgoKCf35/f3x6e31/gH5+gYSEgoCBgoODg4GAf4CCgX99f4OHiYiFhIWIiIV/enl7e3h1c3N1eHl6ent+g4iJhoSGiYqJhoB+f4B+e3d1dnl6enl7f4OFhoaHiIqKiYeFhIOCgX58enl7e3p5eXt9fn19gIKCg4WGhoWFhYWEgH5/fnt5eXt9fXx8gIODgYCCg4SEhIOBgIGDgn99f4OGiIiFg4SHh4R/enl7e3h1c3N1eHp6ent+g4iJhoSFiIqJhYB9foB+e3d1d3l7enl8gIOFhoaHiIqKiYeFhIOCgX57eXp7e3p5enx9fH1/gYGChIaGhYWFhYWCf39/fHp5en19fHt+goOBgIGDhISEg4KBgYODgH5/g4aIiIaDhIeHhYB7eHp7eXZzc3V3enp6e36Ch4mHhIWIioqGgX5+f398eHV2eXp6eXt+goWGhoeIiYqJiIaEg4OBfnt7e3t6enp7enp8f4CAgYOGhoaFhYWFgoCAf3x6enx9fXt7f4KCgH+AgoSEg4KBgIKDg4B+gISHiYiFg4WHh4R/enh7e3h1c3N1eHp6ent/g4iJh4SGiYqJhYB9foB+end1dnl6enl7gIOFhoaHiIqKiYeFhIOCf318fHt6ent7enl7foCAgIKFhoaFhYWFg4GBgH16enx+fnt7f4KCgH+AgoOEg4KBgIKDg4B+gISHiYiFg4WHh4R+eXh6e3h0c3N1eHp6ent/g4iJh4SGiYqJhYB9fn9+end1dnl6enl7f4OFhoaHiIqKiYeFg4KBgX98enp7e3l4eXx+fn+Bg4OEhYaGhYKBgoF+e3t+f358fICCgX9/gIGCg4KBgICCg4KAfoGFiIqIhYSGiIeDfXl4e3p3dHJzdXh6enp8gIWJiYaFh4qLiYR/fX9/fXl2dXd5enl6fICEhoaGh4mKiomHhYOCgYB+e3p6fHt5d3l8fn6AgYODhIWGhoSCgoKAfXt8fn9+fH2BgoF/f4CCgoOCgYCAgoOCf3+DhomJiISEhoiGgXx4eXt5dnNyc3Z5enp7fYGGiYmFhYeKioiDfn5/f3x4dXV4enp5en2BhYaGh46WmJaVkoqAeHJvbWpnZ2lqbHJ5gYiMjpCRkI2Mi4mGgXp1cW5tbnB0eX2AhY2UmJynuLyxo5iJeGtiXlxZUlBWXWRteoaOk5aZnZ+em5eRh3x0b2tpZ2doa29zeoOMkpaZm5qXk5CMhn53cGtoZmhrcHV7g4qPk5aWlZGMh4J9eHNvbWtqa25zeHyAhIeKjI6QkI+MiIN/e3d0c3R1dXd6gIWJkJ6rq6OclIl+dnBtaWJbWl5iZm54gYeLjpOYmpqYlpCIf3l1cm9sa2ttb3N5gYiMkJSWlZOSkIyHgHp0cG1sbW9ydnuAhouOkZKRjouGgn56dnNxb25vcXR4fICDhoiJi4yNjIqHg398eXd2dnd4eHt/g4eLlKGno5yVjIJ5c29saGFdX2NnbHV+hImMkJSXmJeVkouDfHd0cW5tbG1vcnd9hIqOkZSUk5GQjYmDfXhzb21tbnF0eH2Ch4uPkZKRjoqFgX15dXNxb29wcnV5fYGEh4mKi4yMjIqHgn97eXZ1dXZ4eXt+g4eLkZylpJ2Wj4V8dXBtamRfX2Jma3N8g4iMj5KWmJeVko2Ffnh1cm9tbG1vcXV7goiNkJOUk5GQjoqFf3l0cG5tbnF0d3uAhYqOkJKSkIyIg356dnNxcG5vcHN3fICEhomKi4yMjIuIhYB8eXd1dHR2eHl8gIWJjJOepqOclY2DenNubGljXl9kaG11foWKjZCTl5iXlJGLg3x3c3FubWxtcHN3fYSKjpGUlJORj4yIg314c29tbW9xdXh9goeLjpGTko+Mh4J9eXVycG9ub3F0d3yBhYiKjI2NjIuKiISAe3h2dHNzdXh6fICFiY2QmaOln5eQh310b2tqZWBeYmZrcnuDiY2Qk5aYl5WSjYZ+eHRxb21sbW9ydXuCiY2Qk5WUkpCNioV/eXRwbWxtcHN3e3+EiIuOkZKSkI2JhH96dXJwb29wcXN2eHt/g4eKjY6NjImGg4B+fXx8fHx7enl4d3l7foGGjpedoKOim5CFem5kX15fY2htcnd6fICEh4ySmJucmpWNhHtzbWppa290eHt+gYKEhomNj5KTkY6Jgnx2cW9vcHN3e3+ChYeIiYqKiomHhYN/fHl2dHJycnR2eX2Ag4aIiIiHhoSDg4ODg4KBgH57eXd2d3p8f4OKkZebnp+bkol/dWtkYWFjZ2twdXh7foKFiY+UmJqZlZCIf3dxbWtrbnN2en2AgoOFiIuNkJGQjoqEfnl0cXBxc3d6foGEhoeJioqKiYiGg4B9end1c3NzdHZ4e36BhIaIiIiHhoSDgoGBgYGAf318enl4eXt9f4OKkpebnp+bkoh+dGpjYGFjZ2xxdnl7f4KGiY+UmJqZlY+HfnZwbWtrb3N3en6BgoOFiIuNkJGQjomEfnhzcHBxc3d6foGEhoeJiouLiomHhIB8eXZ0cnJzdHZ4e36BhIaIiIiHhoWDgoKBgYCAfn17enh4eXt9f4OKkpebnqCbkoh/dGljYGFjZ2xxdnl7f4KFiY+UmJqZlZCHfnZwbGtrbnN3en6BgoOFiIuNkJGRjoqEfnhzcG9xc3d6foKGiIqKioiGg4B9e3l4eHh5enx+gIOFiImJiYeEgX57eXh4eXt+gIGDg4OCgYB/f4CAgYOEhoyQkJCPioJ7cWlnZmZsdX2FjJCRkY2Ig397eXh5ent8fX5+f4CBgoSFh4iIhoSBfnt5eHh5e36Bg4WGhoWEg4GAf35+f4CAgIB/fXx6enp8foCDhIWFhIKBf35+f3+AgIB/f35+fn+AgYKDg4OCgX99e3t7fH6BhIeNlJaWlZGHfnRpY2FhZW54gIqQk5SRjYiDfnt5eHl5enp8fHx+gIKEhoiKiomGg4B8eXd2d3l7f4KEhoeHhoWDgYB/fn9/gIB/fn17enl6e32AgoSFhoWDgYB+fn5+f4CAf39/fn5/gIGCg4ODg4F/fXt6ent9f4OGipGXl5aVjYN5bmRhYGFoc3yFjpOUlJCLhYF8eXh4eXl6e3x8fX+Bg4WIiYqKiIWCfnp4dnZ4en2Ag4WHh4aFhIKBgH9+fn9/gIB/fn17enp7fX+Bg4WFhYOBgH5+fn9/gIGBgH9+fn5+f4CCg4ODgoF/fHt6enx9gISHi5KXl5aUjIJ4bWNgX2Foc3yFjpOVlJCLhoF8eXh4eHl5e3x8fX+Bg4aIiYqKiIWCfnp3dnZ4en2Ag4aHh4eGhIKBgH9+f399fX1+fn5+f39/gICAgICAgICBgYGAgIGBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYGAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYGAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIA=', 'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAf39/f39/f4CAgICBgYGBgICAgICAgICAf39/f4CAgICBgYGBgICAf39/f3+AgIGDhYeIiImIhoOAfXl2c3FxcnR2en2Bg4WHiIiIiIiIiIeGhYJ/fHl2dHNzdXh8goeLjpCQjouGf3l1cW9ucHR4fYGGiYuMi4qJh4WDgYB/fn18e3t6eXl5ent9f4GEhoeIiIiGhIKAfnx7e3t8fX5/gICAgIB/gICAgoOEhomLjIyMi4iEf3p2cW1sa21vc3d8gYWIiYuLi4qKiYmJh4aDgHx4dHJwcHJ1eoCGjJCTlJKOiYJ7dXBta21xd32DipCTk5GNiIF6dXFvbnF1en+EiYyNjImFgHx4dXR1eHyAhYqNjo2MiIN/enZzcXJzdnp/h4+VmJyfnpmSjIV6cGlkYF1eYmdscnh+g4iLjY6QkZCQkZGQjo2Lh4F8d3JtaWdnaGtwdn2Dio+TlpeVk5CNiISAfXt5eXl5enp5eHd2dHJyc3V3e4GGi4+TlZWTkIuGgHt2c3FxcnR3en1/gYODg4KBgICAgIGChIiNkpSWmZmVj4mCeW9mYV5bXGBmbHN7goiOkpOUlJORjo2MioiGhYJ+endzb2xqamptcXZ9hIqQlJeZmJWSjomDfnt4dnV1dnd4eHh4d3Z1dXZ4e36DiI2Qk5SUko6JhH54dHFwcHF0d3p9gIOEhISDgoGBgIGBg4aLkJKVmJiVj4mCem9nYl5cXWFnbXV8hIqPkpOTk5KPjYuKiYaFhIJ/e3h0cG1ramttcXd9g4qPlJeYl5WRjYiDfnt3c29ubWxtcXd/h5CXmpmUjIB1a2RiZWx2gIqSlZWRjIZ/end1dnd4e31/gIGEhoiKi46Xo6aemJKCZ1RPTU5YbICPnaWlnpWIenFubGtweHx7fYCBgYSLkJKUkoyDeW9mY2dtdYOQmJqal46EfHZycHJ1eH2DhoaGh4WBfn59fHx/gICAgH57enp6e3+DhYeJiYaCf3t4d3d5e36Bg4WGh4WEhIOCgYCDjJealpWThG9iXFhWX29+i5ednZiPhHp0cnFxd31+fX6Af36BiIuOkY+Kg3tyamlscXiEj5WWlpKKgXt2c3N1eHyChoaDg4J+ent+f4GFh4aDf3p1c3N1eYCIi42PjYaAe3d0c3Z6fYGFhoeGhYOCgoKCg4mVm5iUkol1ZF1aWF1re4iUm52Zkod8dXNycXV7fn19f39+gIaLjpGRjIZ+dWxoam91gIyUlpaUjYR9d3RzdXh7goaFg4KBfHh6fYCDh4qJhYB5c3FxcneAiIyPkI6HgHt3c3N2en6ChYeGhYSCgYGCgoWNmJyXk5CDb2FcWllhcYCMl5yblo6EeXRzcnJ3fX59fX9+foGHjI+RkIuDe3JqaGtweIOPlZaWkouCe3Z0c3Z5fYOFhIGBf3t5fYGDhoiJhoB6dXFwcnZ9hYyPkI+Kg3x3dHJ0eHyAhIeHhoSDgoGBgoSMmJyXk5CDb2BcWllhcYGNl52blo6DeXNycnJ3fn99fX9+fYGHjI+RkIuDe3JqaGtxeIOPlZaWkouBe3Zzc3Z6f4OEg4F/fHp7f4OGiIqJg3x3cm9vdHqCio+RkIyGfnh0cnN2e4GFh4iHhYOBf3+BhpKbnJeUjXpmXFlXWmh5iJScn5qSiH10cXFydHuAgH5+f319g4mNkJKPiYB3bmhobXN8iZKWl5WQhn54dHJ0d3t+f4KEhYaIiIaDf3t3dXV2eX2ChoiJh4N/e3h3eHt/goSFhYWDgX9/f318e3t8fH+GkZ6rraKVhm1XUFFVYnOAipGSkJCOjY2NiH92bWRhZW15h5OanZqTi4J6dnRzc3R0dXd6gIiPlJeVj4Z9dXFvcXV7gIKEg4GAgIKFiIiHg355dnR1d3t+f4CBgYOFh4mKiYeCfHZycXF0eX+FiY2Rl5+nppqOgGlVT1BVYnSDj5iamJWQi4iFf3dxamRkaXF9i5adn5yUi4B3cW5ub3F0eHyAhoySlZaTjYR7cm1sbnJ5gIaJi4uIhoOBgH9+e3l3dnd5fYGFhoaEgn9+f4CBgoKCgH16eXp6fH+ChYaGh4uRmqGckoh5ZFhXWWBwf4mRlZKPjIiGhoR/eXRtaGpvd4KOlpqZlIyDe3VycnN1d3l7fYGGi4+Sko6Hf3hxbm9yeH6Eh4qMi4qIhYF9eXZ0c3R2e4CFio2Ni4eBe3Z0c3Z6foGEhoeHhYSDgn99e3l5eXqBipajp5+WinVhWVhbZHJ9hYyNjIyNjI6PioN7cWhlZ213g46VmJeSi4R+enh3dnZ1dHZ4fYSLkZSTj4iAeXNwcXR4fICDhYeJi4uLiYR+d3JubXF2fYSKjo+Oi4aAe3d0c3R2en2BhIiKi4qIhYF8eHV0dXd8hY+cp6edlIZxYFtZXGZye4SKjI2PkJCRj4mAeG5mZGdueISOlZiWkYyFf3t4dnVzcnN1eX+GjZKVk46Hf3hzcXFzd3t+gYSGiYuMjY2KhH11bmpqbnV+hoyQkZCNiYR+enVxbm5wdXuDipCUlJGLhH53cW5ucXV5gYuWo6ypn5WEbVxWVFdjcHuGjpGTlZSTko6GfHNpYmFlbXmGkZibmpWOhn95dXJxcHBxdXqBiZCVl5WPh393cW5ucXd8fn+Bg4SHjI+Qj4uEfnhzcnN0dnh5en2BhYmMjYuJhYF9e3l4eHl6e31/gYKDg4ODg4ODgoKCgICDiJCQi4qIfHJ1eHR0eHh2dHV4fYKGio2MiIWFhIKBgoF9enh3d3l8f4KDgoKDg4SFh4aFg4F/fX19fX5+fX19fX5/gIB/f4CAgYGCgYGBgYKCgoKBgYGBgYGBgYCAgICAgIB/f39/f39/f39/f39/f39/f39/gICAgICAgICAgICAgIGBgYGBgYGBgYGBgYGBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBg4F+foCBgYGAf3+BgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgH+AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYB/f4CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYB/f4CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBgH9/gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgH9/gICAf4CAgIB/f4CBgICBgoKBgYGCgX9/f399fHx+gH9+f4KDg4GAgYKDgoKBgH+AgoF+foCEhoeGhIOFh4aDfnt7fHx5dnV2d3p7e3t8f4OHh4WEhYiJh4R/fn+Afnt4d3l7e3p7fYCDhYWFhoeIiIeGhIOBgYB/fHt7fHx6eXp9fn6AgYKDg4SFhYOBgYKAfXx9fn9+fH6AgoF/f4CBgoKCgYCAgoOCf3+ChYeIh4SDhYeFgn15ent6d3V0dXd5e3t7fYCFiIiFhIaIiYeDf35/f316d3d4ent6e32BhIWFhoeIiYmHhYOCg4KAfXx8fHp5ent8fH6AgYGCg4SFhIKBgoF+fX5/gH99f4GCgH9/gIGCgYGAf4CCgoF/gIOGiImHhISHh4WBfHl6e3l2dHR1d3l6ent+goaIh4WFh4mJhoJ+fn9/fHh2d3l6enp7foKEhYWGh4mJiIaEhISCgH59fHt6ent7e3x+gIGBgYKEhIOCgoF/fn6AgYB+foGDgX9+f4GBgYGAf3+BgoJ/foGFiImIhYSGiIeDfnp5e3t3dHNzdnh6enp8f4SIiYaEhomKiISAfn+Afnp3dnd6enp6fICEhYaGh4iJiIeGhYSCgYB/fHl5e3x7enx+f4CAgYKDgoGCgoB+foCCgX9+gYODgH5/gIGBgYB/foCCgn9+gIWIiomGhIaIiIV/enl7e3h0c3N1d3l6ent+g4iJh4WGiYqJhoF+f4B+e3d1d3l6enl7f4OFhoaHiImIiIeGg4KCgX97eXp8fHp7fH5/gICBgoGAgYKBfn1/goOBfoCDhIKAf3+BgYGAf35+gIKBfn6ChomKiIWFh4mHgn15eXt6dnNyc3Z4eXl6fICGiYiFhYeKioiDf35/f315dnZ4enp5en2BhIiQmJmUjomDfnl2dnRwa2psbnJ4fYKEhYWHioyNjo2Ign16eHZ1dnl6enyCiY2To7W4raKXinxxaWVjXVRRV11jbHeCiY6RlZqenpuYkol/d3JvbGpoaGtucnmCio+Ul5mYlpORjYeAeHJtaWhpbXN7gYOGiYqKi4yMi4iDfnt3dHR0dHNyc3V4e4CEiYuKiYmJiIaFhIOBfXx+gICDjp2hm5SOhn12cnFxbGRgZGdqcHiAhIaIi5CTlJOSj4iBe3l2dHJxcHFydXmAhoqNkJKRj46NioaBe3Zyb25wc3h/g4SGh4aGhoeHhoSAfHp4dnZ4eHh3d3l7foGEiImHhoWFhIOCgoKBfn6Ag4OGkZ+jnJWOhnx1cG9vamJfY2dqcHmBhoiKjZGVlZSSj4d/end1c3Fvb3FydXqBh4uOkZOSkI6NioaAenVxbm1vcnV7goaHiYqJiYiIh4WBfXl3dXR1dnZ3d3h7fYCEh4qKiYeGhYSCgICAfnx9f4KDh5ShoZqUjYV8dXFxb2liYGRna3J6gYWIio2SlZWUko6Gf3p3dXNxcHBxc3V7goiLjpGSkY+OjYqFf3p1cW9ucHN3fYKGh4mKiYmIh4aDgHx5d3V0dXZ3eHl6fH+BhIeJioiHhYSDgX9/f358fH+Bg4aPnaOel5GJgHhzcG9rZGBiZmludn6Eh4mMkZSWlZOQioJ8eHZzcW9vcHF0eH+Fio2QkpKRj46MiIJ8d3Nwbm5xdHh9g4eKi4yMioiGhIJ/e3h1dHNzdXd4eXt9gIOFiIqLioiGhIKAfXx9fHt6fYCChIuZo6GalI2Ee3VxcG1mYGBkZ2tzfIKGiYuQlJaWlJKNhX55d3Ryb25vcHJ2fIOIjI+Sk5GQj42JhH55dHFubnBydnuChomMjY2KiIWDgX9+fXt4dXNxcXF0eH2BhYeIh4aFhISFhoiJiIaCfnl1cnN0dnuFkZuhpqiil4uAc2dgXl9jZ2tvc3V2eX2Ch4+XnZ+empOJf3ZvbGprb3R3en1/gIGDhoqOkpSUkYyFfndyb25wc3l/hIeIiYeEgYB/gIGCg4OBfXl1cnFydnp/g4aHhoSBf39/goWIiouJhoF7dnNzdHd+iJSboKOjm4+Eem9mYmJlaGtvcnV1dnp+g4mRmJydm5aOhHtzb21sbnN3eXt9fn+Ag4eMj5KTko6IgXt1cW9wc3Z8goWHiIiFg4GAgIGCg4OCf3t3dHJydHh8gYWHh4WDgH9/gIOGiYqKh4R+eXVzdHZ5gYyWnKCioJeMgndtZmNjZmlscHN1dnd7gIWLk5mcnJmTi4J5cm9tbXB0d3p8fX+AgYSJjZCSk5GMhoB5dHFwcXR4fYOGh4iHhYKBgICBgoODgX56d3RycnV5foKFh4aFgoB/f4GDh4mKiYaCfXh0dHV3e4OOl5ygop6UiX91a2VjZGdqbXF0dXZ4fYGGjZSanJuXkYl/d3FubW5xdXh6fH5/gIKFiY2QkpKQi4R+eHNwcHJ1eH2Bg4WGhYSDgoGBgYGAf318e3p6e36AgoWGhoaEgoF/fn19fX5+fn5+fX19fn+Bg4aIjJKXlpWTioB2a2JfX2FqdX6IkJWWlJCKhH96d3Z3eHl6e319foCChIaIioqKh4SBfXl3dXZ4en6BhIaIiIeFhIKAgIB/f39+fHt5eHl6fH6Bg4WGhoaFhIKAf318e3t7fH1/gYKDhISDg4GAfn18fHx9f4GEiI+Vl5eWj4V7b2VhX19mcXqEjZOVlJGLhoB8eXh4eXp6fHx8fX6AgoSHiYqKiYaDf3t4dnZ3eXyAg4WHh4eGhIKBgIGAgH9+fHt5eHh5e32Ag4WGh4eGhYOBf318e3p7e31/gIKDhISEg4GAfn18fH1+f4GEiI+Vl5eWj4V7b2RgXl9mcXqEjpOVlZGLhoB8eXh4eXp6fH18fX6AgoSHiYqKiYaDf3t4dnZ3eXyAg4aHh4eGhIKAgICAgH9/fXx6eXh5e31/goSFhoaFhIOBgH59fHt7fH1+f4GCg4ODg4KBf358fHx9fn+ChYqSl5eYlY2CeGtiX15gaXN9h5CUlpSQioR/e3h4eHl6enx8fH1/gIOFiIqLioiFgn56d3Z2d3p9gYSGh4eHhYSCgICBf319fX5+fn5+fn5/f39/f4CBgYGAgIGBgYGBgYCAgYCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYGAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYGAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBgYCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA', 'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYOGhICBhIOAfn16eHh3d3p7fH1/gYSGiIiJiYiHhoWDgH59e3p5eXl6e3t9f4CCg4SFhYWFhYSDgoF/fn18fHx8fHx9fn+AgYKCg4OEg4ODgoGBgH9+fn59fX1+fn9/gICBgYKCgoKCgoGBgICAf39/fn5+fn9/f4CAgIGBgYGBgYGBgYCAgIB/f39/f39/gICAgYWKh4GChoWAfnx4dnV0dHd5eXt+gYWIiouLi4qJiIaFiIqGfnl5dnNydHZ2dnd4e3+DhYWFhoWDg4SFg4B+fX19foCBgoODg4SFhYSBgH59fHt7e3x7enp8gIKEhYiToaKRgoOFfXR1endvaWhtdHyBgoWJioeGi4+NhX14dHFxc3Z4enp5e4GIjY+Qj4uGg4KBgH58eXh4en2ChoeGhoiIh4eIiIN9eHVzc3N0dXZ3eHp9goWGhoaHhoSEhYSCf319fX5/gIGCgoODhIWEgoB/fn18e3x8e3p6fICChIWJlqOfi4GEhHt0d3p2bmlqb3d+gYKFiYmGh4yPi4N8d3NxcnV3eXp6eX2DiY2PkI6KhYKCgYB+e3l4eXt/g4aHhoaIh4N/f4F/fHt8fHp5enx9fX19fn9/gICAgYGBgICBgYGBgYKDg4OEhYOBgICAf39+fX19fX18foCBgYCAgYmWmYp8f4iEeHaAhH1zcXh9fn6Bg4F+foCAf4CDgXt3en9/fX2AgX58f4OEg4OEg4GAgoSEgoGCgoGAgYGBgYCAgICAg4aFgH1+gH99fX9/fHp8fn59fX5/f35/gICBgICAgYGBgoKDg4OEhIOCgIB/f39+fX19fX18foCBgYCAgYmWmYp8f4iEeHaAhH1zcXh9fn6Bg4F+foCAf4CDgXt3en9/fX2AgX58f4OEg4ODg4GAgoSEgoGCgoGAgYGBgYCAgICAgYWHhH58foB+fX5/fnt6fH5/fn5+fn9/f4CAgYGAf4CBgYGBgoODg4SFhIKAgIB/f359fX19fXx9gIGBgICAhpOaj359h4d7dX2EgHVwdn1+foCDgn59gIF/gIOCfHd5foB+fX+Bf3x+goSDg4ODgoCBg4SDgYKCgYCAgYKBgICAgICBgYKFhoJ8fH+AfXx+f317e31/f35+fn5/f3+AgIGAgH+AgYGBgYODg4OEhYOBgICAf39+fX19fX18foCBgYCAgYmWmYp8f4iEeHaAhH1ycXh9fn6Bg4F+foCAf4CDgXt3en+AfX2AgX58f4OEg4OEg4GAgoSEgoGCgoGAgYGBgYCAgICAgYGAgICBgYGBgICAf35+fn5+fX18fHx8fX1+fn5/gH9+gIGBgIKCgYGDg4KBgoODgYKCgYCAgIB/fn5+f3+AgIGFiIeEhIeIh4WFhIOBf317e3t6eHh5eXl5ent8fX1+fn5/f39/gIGCgoKCgoKDg4ODg4OCgYGCgoKCgoKCgoKCgoKCgoKBgYCAf39+fn5+fn5+fXx8fX19fX19fX19fX5/f4CAgIF/gIGCgYGDgoGBg4OBgYKDgoGCgoGAgICAfn5+fn9/gICChoiGhIWHiIeFhYSCgH58e3x7eXh4eXl5eXp7fX19fn5+f39/gIGCgoKCgoKDg4ODg4OCgoGBgoKCgoKCgoKCgoKCgoKCgYGAf359fn9+fX1+f35+fn59fn5+fn5+fn5+fn5+f4CAgIGBf4CBgoGBgoGAgYOCgYGCg4GBgoGAgICAgH5+fn5/f4CBg4eIhoSFiIiGhYWEgoB+fHt8e3l3eHl5eXl6fH19fX5+f39/f4CBgoKCgoKCg4ODg4ODgoKBgoKCgoKCgoKCgoKCgoKCgoGAgH9+fn19fHx9fX19fn5+f39/f39/gICAgICAgICAgICAgIGBgYGBgYGBgYGBgICAgICAgICAgICAgICAgICAgICAgICAgICBgYKCgoODg4ODg4OCgoGBgH9/fn19fHx8fHt7e3x8fX1+fn9/gICBgYKCgoKDg4KCgoKBgYGBgYGAgICAgIGBgYGBgYCAgICAgICAf3+AgICAgICAgICAgIB/f39/fn5+fn5+fn5+f39/f4CAgIGBgYGBgYGBgYGBgYGBgYGBgYGBgICAgICAgICAgICBgYGBgoKCgoODg4KCgoGBgH9/fn19fHx8fHx7fHx8fX1+fn9/gICBgYKCgoKCgoKCgoKBgYGBgYCAgICAgIGBgYGBgYGAgICAgICAgICAgICAgICAgICAf39/fn5+fn5+fn5+fn5/f3+AgICAgYGBgYGBgYGBgYGBgYGBgYGBgYGAgICAgICAgH+AgIGBgYKCgoKCg4ODgoKBgYCAf35+fXx8fHx8e3x8fH19fn5/f4CAgYGCgoKCgoKCgoKCgYGBgYGBgICAgICBgYGBgYGBgYCAgICAgICAgICBgICAgICAf39/f35+fn5+fn5+fn5+f39/gICAgYGBgYGBgYGBgYGBgYGBgYGBgYGAgICAgICAgH9/gICBgYGCgoKCgoODgoKCgYGAf39+fn18fHx8fHt8fHx9fX5+f3+AgIGBgoKCgoKCgoKCgoGBgYGBgYCAgICAgYGBgYGBgIGAf4B/f4GEfX+EfoB9f4J7gX5+gX2BgIGAgIF+gYB/f4B/f4CBgICBgX6Agn6BgYCBf4CBgn+CgX2DfoCBfoF/foF/f4B+goB9gYB/gn+BgoGAgIJ+gYKBgH6Af35+goF/gICAfYKCfoGDgX+Bgn1/f4F+f4V8f4J+g35/g3+AgYB/e4J/fYN/gYCAgoCFf4CFf4F+f4J8gX5+gX2BgIF/gIF+gYB/fn+Af4CBgICBgX6Agn6BgX+Bf4CBgn+CgX2DfoCBfoF/foF/f4B+goB9gYB/gn+BgoGAgIJ+gIKBgH6Af35+goF/gICAfYKCfoGDgX+Bgn1/f4F+f4V8f4J+g35/g3+AgYB/e4J/fYN/gYCChnyDhH6BfYGBfIJ9f4B+goCBf4GAfoGAf36Af3+AgYCBgYF+gYF+goGAgX+BgoF/g39/g36CgH6Bfn+Bf4B/f4J/foF/gIJ/goGBgIGCfoGBgYB/gH9+foKAgICBf32DgH6CgoF/goF9f3+BfYGDe4GAf4N9gIJ/gYCAfX2DfX+Cf4KEfoKEf4J8gIJ8gX5/gX2CgIGAgIF+gYB/fn9/f4CBgICBgX6Agn6BgYCBf4CBgn+CgX2DfoCBfoF/foF/f4B+goB9gYB/gn+BgoGAgIJ+gYKBgH6Af35+goF/gICAfYKCfoGDgX+Bgn1/f4F+f4V8f4J+g35/g3+AgYB/e4N/fYKBhXyChX6AfoGAfYJ+f4B/gYCBf4GAfoF/f36Af3+AgYCBgYF+gYF+goGAgX+BgoF/g39/g36CgH6Bfn+Bf4B/f4J/foF/gIJ/goGBgIGCfoGBgYB/gH9+foKAgICBf32DgH6CgoF/goF9f3+BfYGDe4KAf4N9gIJ/gYCAfX2DfH+HeoCFeoGDfIWAeoSBfYJ/f4R+f4N9f4N9gIZ9foV9f4V9gIN+gH9+gYB/goF8goJ8hIF7hn18h3x/g36Bgn6Af4CAf4KAfIOCfYGCfIGEfICCfYGAf4GAgYF+gIR9foN+gICAgH+Cgn5/gn99hH9+gnyChnx/hXt+hn2BhnmChneEhHiEgXuHfXqGf32DfYCEfICCe4GDfIKFe4GFe4KEe4KCfoF+f4J/f4N/fYR/fYV+fod6gIV6goJ9goF+gX+AgH+Df32EgH2CgXyDgnuCgX6Cf3+BgIGAfoGEfICCfoCAgICAgoF+gIJ9f4R9gIF8hIN6goR6gYR8hIR7goF7g4B8hIJ7gn9+hHx+hH5/g31/gn+AgYGBfoKAfoKAfoGBfn6Bf4CBgIF+gIN9goJ8hX58hn1/g3+AgX+Af4GAf4OAfIOBfYGCfIGDfICCfoGAf4GAgYB+gIR9foN+gICAgH+Cgn5/gn59hH9+gnyChXx/hXt+hX2Ah3p/h3mBhHmEg3eEgXyEfn2Gfn2FfH6Efn6FgH2DgH2DgH6Cf4B/fYGAf4GBfn+Dfn+EfIGEeYSBe4OAf4J/gIB/gX+Ag31/hH5/g399hX99g39/gn6BgYCBgH6DgnyCgX6Bf4B/gIKAfoGBfIGDfIJ/fYaBe4SBeoSCe4CCgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIKDg4F/fn5+fn+Bg4F+f4CAfX2AgYB+f4GBgICCg4J/fn9+fX6Bg4OBgICCgoGCg4F+fn5/fnx6e32AhIeIh4SAf35+fX19fHt7fYGGh4aEgX58foCBg4OCgoF/fXx8fHx+f4CAgYKEhoaFgoB8eXp8foCBg4WFhYOCgH59fHt8foGAgIKDgX9+gIB/fn5/f3+AgoSDgYCAfn1+gYKCgH+AgoKCg4OBf35+fn16ent9gYWIiIeDgH9+fn19fXx7e36ChoeFhIF9fH6AgYODgoKAf318fHx8fn+AgIGChIaGhIKAfHp6fH6AgoOFhoSCgYB/fXx8foB+foGDgn9/gYF/fn+Af35/gYOCgICBf31/gYKCgH+AgYGBg4OBf35/f316ent9gYWHiIeDgH9+fn19fXx7e36Ch4eFhIF9fH+BgoODgoKAfn18fHx9fn+AgYGDhYaGhIJ/fHl6fH+BgoSHhoOBgoF+fH1+fXx9gIGAgIKDgn9/gH9+fn+CgYCAgIB/gIKDgoB/f4GBgYKDgX9/gIB9e3p7fYGEh4iGg4B/f35+fX18e3t+g4aHhYOAfX1/gYKDgoKBgH58fHx8fX5/gIGBg4WGhoSBfnt5e31/gYOGhoOCgoF/fX5+fHt8f4B/gIODgoCAgH9+foCBgH9/gH9/gYODgoB+f4CAgYKCgH9/gIB9e3p7fYGFh4iGgoB/f35+fX17e3t+g4eGhYOAfX1/gYKDgoKBgH58fHx8fX5/gIGCg4WGhoOBfnt5e32AgoWGhIOCgX9/gH58fHx9fH6BhISCgYGAfn5/gYF+fn9/foCDhYSCf3+AgICBgoF/fn+Af3x7e31/g4aHh4SBf39+fn59fHt7fICFhoWEgn59foCCg4OCgoB/fXt7fHx+f4CBgYKEhoaFgoB8eXp8foKIkZOLg353cXF2fIGDgHx5dnN1e4CEh4eGhYOBgYKBfnt5d3h4en+DhYmMjo2KhX99g4qYr7mqmotsSz9BSFlwgI6bnJONjImGh4aCfHJoYmRqdIKToKShmo6BdG1qbHF2en2AgYKGi4+TlJGKgnhycXFvcnh9gISIioyKhoKAfHh1dHJxcnV7goqPlJWSioF5c3FxdHh8foGEhoiKi4qMkZSZpKWWh3tmUUxQVmV3hI+am5SPjYmDgX55dG5oZ2x0fYmVnqCclIp+dG1qbHB0eH2ChIeLj5KTkYyFfXRubnF1eX2AgoWFhomMi4iDfnhybm1vc3d9hIqOkZGQjIZ/eHRycXJ1eXyAhYqNj4+NiomKipKbloqCdmJWVVlicoGLlZqVjYmFgH19e3l2cW1uc3qCjZecm5WNgndva2tvdXp+g4aHiYuNjo6MhoB5cWxtcXZ+iI2NioeDf3+AgoSCfXhzb25wd36Gi46OjYqFgoB+e3h2dXZ2eH2BhYqOkJCNh4F9fYCHlZyWjod1YllZXWl5g4yUk4uFg4GAgoOCgHpzbm9yeIKNlpmWkIh9dW9ucnd8f4KEg4KEhomMjIqGgHhybm9zeoKIjZCPiYJ8eXh6fYGDgX13dHR1eoCHi4uJhIB9e3x/goKBfnp5eHl9goaKjY2KhYB7eHuBiZejoZaMfmhZV1picH2FjZGMh4aHhoeIhoJ7c2tpbHN8iJOZmZSNhHt0cnN2enx9f39+gIWJjZCPi4V9dW9ucHR7goiLi4mHhoWDgH59enh3d3l7fH6BhIWFhYSBfnt6enx/gYOEg4B9fHx+gIOFhYSCgYB+fn5/g4mNlqGglYyBbl5YWV1odX6IkZGOjY2LiIeDfnhxa2ltcnqEj5eZlpKKgXl0cnJ1d3h7foCChouOkI+MhoB4cm9vcnd9goaJiomIh4aFhYSAenVxb3F1fYWLjYyJhYB7eXl5enp7fH1+gYSHiYiHhIJ/fHp6eXp9gIOEhYWEhoqOlqGglYt+allTVVtpeYSPl5aQjYuHhIOAfHdxa2lscnuGkpqcmZOJf3Vwbm9zd3p9gIKEh4uOkZCMhn92b2xtcHZ9hImMjIqIhYSEhYSBfnl0cG9xdn2Fi4+QjomDfXl2dXd5fH+AgoKCgoKDg4ODgoB/fXx7fH1/f4CBgYGCgoKDhIaLkpeXk42DdmpiX2FncHqEjI+PjouHg4B/fn17enp5eXl8gISHiouKh4SAfXx6ent9fn5/gIGCgoOEhYSDgoF/fXx8fH1+f4CAgIGBgoSGh4WCf3t3dXV4fYGFiImIhIF9e3p6e35/gYGCgoGBgICAgYGAf39+fn5/gYGBgIB/f3+AgIGDhYqRmJmWkYh6bWNeX2RrdYCJjo+PjYmFgoB/fnx6eXl4eHt+goaJi4uJhoJ/fXt6e3x9fn5/gIGCg4SFhYSDgoB+fHx8fH1/gICBgYKDhIaGhIF+end2d3p+goaIiIaDgH17ent8foCBgoKCgYGAgICAgIB/f39+f4CBgYGAgH9/f4CAgYOGjJOZmZaQhXhqYV1fZGx3goqOj4+MiISBgH99e3p5eHh4e3+Dh4mLi4mFgn98e3p7fH1+fn+AgYKDhIWFhIOBgH58fHx8fX+AgYGCg4WFhYOAfXl3dnh8f4OGh4eFgn98e3p7fX+AgYKCgoKBgYCAgIB/fn5+f4CBgoGBgH9/f3+AgYKEiY+Xm5mUjH9wZF5cYGdxfIeNj5COi4aDgH9+fHp5eXh4en2ChYmLjIqHg4B9e3p6e3x9fn+AgYKDhIWFhIOCgH59fHx8fX5/gYKFhoaEgX57eHd4e3+ChYaGhIF/fHt7fH1/gYGCgoKCgYCAgIB/f35+fn9/gYKCgoCAf35/f4CBg4eMlJual5CFd2lfXF5kbHeDi4+Qj42IhIGAf317eXl4d3h7f4SHioyLiYWBfnx6ent8fX5/gIGCgoOFhYWEg4F/fXx7fH1+fn5/f4CAgYGBgYGBgYGBgYGAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGBgYGAgYB/f3+AgICBgYGBgH9+fn5/gIGCgoKCgYCAgICAgICAf39/f3+AgYGAgIB+fn5/gIGCg4ODgoB/fn5+f4CAgYB/f4CBgYKDg4KAf35+fn9/gIB/f39/f4CBgYCAgH9/f3+AgYKCgYGAf35+f4CAgICAgICAgIKCgoGCgoB+fn9/gIGCgoGAf318fX+AgoOEg4OCgH+AgYCAgIB/f39+f4CBgYCAgH59fX5/gYKDg4ODgH99fX5/gICBgX9/gIGBgoOEg4F/fn1+fn+AgH9/f39/gIGCgYCAf39/f4CAgoKCgYB/fn5/gICAgICAgICAgYKCgYGCgH5+f39/gYKCgYB/fXx9foCBg4SDg4KAf4CBgICAgH9/fn5+gIGBgYCAf319fn+AgoOEg4OBf359fX+AgIGBgH9/gYGBg4SDgX9+fX5+f4CAf39/f3+AgYKBgIB/f39/gICBg4KBgYKBg4mKhoeIhX15d3NxcHFzdnp8f4SIiIiKi4mHhYJ+e3l3dnd4eXx/gICChIWHiYqKiISAf3x5f5mupJiemn1nZ2Zlamtqa2tnYGR0gomToaSel5CLhoODgX99d21nZmdrc32GjY+PjoyMjIyOj4yFf3dxbGtuc3h9gYWKiYeJjY2JiIV/eXJvbm9zdnqAgoKCg4WFhoiIh4SBfXt6eXp8f39+f39/gIKEhoeEg4KAfYafq56YnpR4aGhlZWlqamxtaGNqeoSKlqGinJaPiYWCgX9+e3VsaGhpbXZ/iI2Pj42MjIuLjY2Jg312cG1tcHR4fICBgoWJjY6QkpKMhH54cW1rbG9zdnh8gIKEh4uMjY2Lh4N/e3l4eHh5e3x7e31/gYWHiYqJhYKBf36KoaWXlZiJb2dpZ2ltbW5vbmhmcH+HjZignZeRi4aCgYF/fnpzbGlqbHF6g4qOjo6LioqKi42Mh4F7dXBub3J2en5/gIGBgIKGio2PkZKQi4aAfHdzcHBxcnJydHZ3eX2Ch4uOj5COi4iEgoB/fn18e3l3dXZ3eXyAhIaIiIiGhYWEhIODg4aLjYqIiYV+eXd1dHR0dHZ3dnR1eHp7foKGiIqKiomIh4WFhYWDgoF/fXt6enp7fH1+f4CAgIGBgoKDg4SDg4KCgYCAf39/f39/fn5+fn+AgoODhYeIh4aEgX15dnV1dXZ3eXt8fX6Bg4aIiYqKiIaDgX9+fX19fXx7enp7fH6BhIaHh4eGhISCgYGAgYWLjoyLi4d/end1dHR0dXZ3dXNzdXd5fIGGiIqKioqJh4aGhoaFg4KAfXt5eXl6e3x9f39/f4CBgYKDhISEhIOCgYCAf39/f39+fn5+fn5/gIGDhISFh4iIhoSCfnp2dHR0dHZ4ent8foCDhYiKi4uJh4SCgH59fXx8fHt6enp7fYCDhoeIiIaFhIOCgYGBg4qPjYuMiYJ6d3V0c3N0dXZ1c3J0d3h7gIWIiouLiomIhoaGhoWEgoB+e3l4eXp7fH1+f39/gICBgoOEhIWEg4KBgYB/f39/f35+fn59fn+Bg4OEhoiJiIaEgX14dXR0dHV2eHp7fH6BhIaJiouLiYaDgX9+fX19fXx6eXl6e36BhIaHiIiGhYSDgYGBgYWNkI2MjIh/eXZ0c3NzdHV2dHFydHZ4fIGGiYuMi4uJiIaGh4eFg4J/fXp4eHl5e3x9f39/f4CBgYKDhIWFhIOCgYCAf39/f39/f39/f39/f4CAgICAgICAgICAgICAgICAf39/f4CAgICAgICAgICAgIGBgYGBgYGBgYGBgYGBgYGBgYCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAf39/f39/f39/f3+AgICAgICAgICAgICAgYGBgYGBgYGBgYGBgYCAgICAgICAgIB/f39/f39/f39/gICAgICAgICAgICAgIGBgYGBgYGBgYGBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBg4SEhYiJh4SCf3t3dHN0dnZ3eXt8fH2AgoSFh4eHhoSDg4SDg4OBf317eXl6ent9fn5/gYONn6mloqOah3lxa2loZmRlZmFcYGpyeoaSmp6dm5iVk4+MjImCeXFqZWNkaXB3fICDhoiKjZGVl5eUj4iBenVycXFxcXJycnR2e4CGi5CUlpWTkpGNiIR/eXJsaGZnaGpvdXp9gIWIi46QkpOSj4uIhIB9enh1dHJxcXN1dnp+goWJjJOgqqahoZqLfHNsaGVjYWJkYmBjbHV8h5Kanp+cmpeUkIuIhX93cGpmZGRobnV7gIOIi42Pk5aXlpOPiYJ7dXFwb25vcHFydHd6foOKkJWYm5uYlI2Gf3hxbGloaWptcHR4fH+ChYiLjY6QkI+OjIiFgX14dHFvbm9wc3Z5fH+EiIuSnKKipKeil46Ed2pgWlZXXGFmbnd+goeLjY6PkJGRkpGQjouHgnx3cm5raWptcXZ8goeLjo+Pj4yKh4WDgoGAf359e3l3dXR0dHd7f4OHi46OjYuJhYJ+e3l4d3d3eHl6e3t8fX+AgoOFhoiIiIiHhYOAfnt5eHd3eHl6enx/gYSKk5manaGelY2Ge29nYV1dYWVpcHh9gYSHiYqLjI2Oj4+PjoyJhH96dnFubW1vcnd7gIWJi4yMjIqIhoSDgoKBgYB/fXt5d3Z2d3l8f4KFiImJiIaEgX98e3p5eXp7fX5/gYKCg4OCgoGBgICAgICAgYGCgoKBgYB+fX18fHx8foCChIeKjI2OjYyKh4J+enVyb21tbnBzdnp+goWIiouLi4qKiYiGhYOBf3x6eHd2dXZ3eXx/gYSGiImJiYiHhYSCgH99fHt6ent8fn+AgYKDgoGAf359fX19fn5/f4CAgICBgYKCg4ODgoKAf359fHx8fX5/gIKCg4OCgYF/fn1+f4CChIeKjI6OjYyJhH97dnFubGtsbnF1eX6ChYiKi4uLiomIh4aFhIKAfnt5d3V1dXZ4en2Ag4aIioqKioiHhYOBf318e3p5enp7fX+BgoOEhIOCgX9+fXx8fH19fX5+f3+AgIGCg4SEhIOCgYB/fX18fX1+f4CBgoKCgYCAfn19fX+Bg4aJjI6QkI+MiYR+eXRvbGppa21xdXp/g4aJi4yMjIuKiYiHhYSCgH16eHZ0dHR1d3p9gYSHiYuLi4qJh4WDgX99fHp6eXl4eXt9f4OGh4iHhYJ+e3l4eHl7fX+BgoKDg4SEhYSEgoF/fXt6e3t9foCCg4ODgoB+fXx9fn+BhYiPmJybm5aKfnFiW1lZXmp2gYyVmJmVj4mCfXh2dnd4eXp8fHx+gIKEh4mLjIuIhIB7d3V0dXd7f4OGiImIh4WDgYB/fn1+f4CAf359fHx9foCBgoOCgoB+fXx8fH1+gICBgoKDg4ODgoGAf359fH1+f4CBgoKCgYB/fXx8fH5/gYSHi5OampqYkIR4al5bWVtkcHuGkZeZmJOMhoB6d3Z2d3h5e3x9fX+Bg4aIioyLiYaCfnl2dHV2eXyBhIeIiYiGhYKAf359fn5/gH9+fn18fH5/gIKDg4KBf359fHx9fn+AgYGCg4ODg4KCgX9+fX19fX5/gYGCgoKBf359fHx9f4CDhYiOlpqZmZSJfnJkXVtaX2p2gIyUmJiVj4mDfXh2dnd4eXp8fX1+gIKEh4mLi4qIhIB8eHV1dXd7f4KFiIiIh4WDgYB/fn1+f4CAgH5+fXx7fX+AgoOEg4KAfn18fHx9f4CBgoKDg4ODgoKBgH5+fX1+fn+AgYGBgYGAf318fH1+gIKEh4yUmZmZloyBdmheXFteaHN+iZKXmJaRioR+eXd2d3h5enx9fX6AgYOGiIqLi4iFgX15dnV1d3p+goWHiIiHhoSCgH9+fX5/f4B9en6Af35+f4B/gICAgICAgYGAgICBgYCAgYGAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYGAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAf4CBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAf4CBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA', 'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAf4CAgICAgH+AgICBgICAf4CBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBgICAgICAgICAgIB/gICAgICAgICAf4CAgICAgICAgICAgICAgICAgICAf4CAgIGAgIB/gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgH+AgICAgICAgIB/gICAgICAgICAgICAgH+AgICAgIB/gICAgYCAgH+AgYCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIB/gICAgICAgICAf4CAgICAgICAgICAgICAgICAgICAf4CAgIGAgIB/gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIB/gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBgICAgICAgICAgIB/gICAgICAgICAf4CAgICAgICAgICAgICAgICAgICAf4CAgIGAgIB/gICAgICAgICAgICBg32BgHuCf4CAgIB+g4J+g4CAgYCBgIGAgoF/gIB8gIGAgX6Dfn+Be4KBgoSBgYF9gIF8g35+g3uDgYCBfoB9gIGCf4GCfX9/foCCgIGAhH5+hHuBg3+BgYKBgICDfoGAfYF9gIB+goKAf4J+f39/gn6CfIGGfoKBf39+f4CAg4B+f4GAfYJ8f4J/gICAfoCEgIGCgIGAgYCCgICCf3+AfX2Cf4F+gIJ8g31+g4CEgoCCf32CfX+De4N+foR/gn6Afn6BgYF/g39+f35/gYGAgIGDe4OAfIOAgIGBgoB/goF/gnyAf32BfoCCgX+BgX2AfoF/gIF8hoF/g39/f3+AgIKDfoB/fn98gYCAgn9+gYKBgIKAgYCBf4KBf4N/f4F+fIGAgX9/g3yCf3yDgIODgIKAfIF/fYN8gYF8hH+Cf39/fYGBgX+CgX1/f36BgYCBgIR8gIJ7goJ/gYGCgX+Bgn6Cfn6BfYF/f4KBgICCfYB+gIF+gnuEhH6DgH9/foCAgYN+foN6f4F+gn+BfoCFfoGDf4KAgYCBgICBgH+AfnyCf4F/gIJ8gn19g4CDgoCCf3yCfn6De4N+foR/gn6Afn6AgYB/g39+f35/gYGAgIKDe4OAfISAgIGBgoB/goF/gnyAf32BfoCCgX+BgX2AfoF/gIF8hoF/g39/f3+AgIKCe4CAfYJ+gn9/hX+AhH6CgH+Cf4J/gYJ9gIB6gYF/gX2Dfn+DeoKCgYSBgYJ8gIF7g35+hHuEgICBfoB9gIGBf4GBfn9/foCCgIGAg35+hHyBg3+AgYKBgICDf4GAfYF9gIB+goKAf4J+f39/gn6CfICGfoKBf39+f4CAgX1/gn6AgIB/gISAgIN+goCAgIGBf4KAf4B/fIGAgIB+g3yBf3uDgIODgIGAfIF/fYN8gYF8hX+Cf39/foCBgX+CgX1/f36BgYCBgYR8gIJ7goF/gYGCgX+Bgn6Cfn6BfYF/f4KBgICCfYB+gIF+gnuEhH6DgH9/f4CAfn+CfoGAf3+Bg3+CgYCBf4F/gn+Cgn+AgH1+gn+BfoKAfYN7gIKBhIGBgn1+gnyBgXyEfIGCf4J+gX1/gYGAgIJ+fn9+f4KAgYCDgXyEfX6Ef4CBgYGAf4OAgIF8gX5+gX6BgoF/goB+gH6CfoF+fod/gYJ/gH5/gHx8gYOBfoCGhH+CgYCCf3t9fX9+f4WGhH6ChoJ+gIaEf3x9fnx6fHx+fn2DgICDgYODgoWBfH5+f359gYB+gICBf35/goGBgIOFgYOFg4B/fn59fX9+f4B+gIKCf4CAfn6BgH+Cg4GBgYB/f3+AgYB/fX5/f4GBfnx/hYJ+gISGf4GCf4GBe3x9fn9+g4eEf4CGhH9/hYWBfHx+fHp8fH5/fIKCf4OBg4SChYN8fn5+f32AgX5/gIGAfn6CgoGAgYWCgoWEgX9+fn59f35/gH9/gYKAgIF+fYCAf4GDgoGBgH9/f3+BgX99fX5/gIF9gYJ+gYKFgYGCf4KCe3t9foB9g4eFf4CGhH9+hYWBfXx+fXp8fH5/fIKCf4OBgoSChIJ9fn5+f32AgH5/gIB/fn+CgoGBgoSCgoSDgH9+fn5+f35/gH9/gYKAgIF/f4GBgIKDgYGAgH5/f3+BgH9+fn9/gH9/gn+AgYSCgYJ/gIF+fH5/gH6AhISAf4OEgn+ChYF+fn58e3x+fn+Ag4N+g4OBgYKFhH58fn59fH5/f35/goCAgIGDgoKDgX+AgYF/f4B/fn+AgH9/gIGBgYCCg4CCg4KAf3+Afn9/foB/foCCgX+Af35/gX9/goKCgYGAf4B/f4B/fn5+f4SOjoF7f4CDioh6cnR1dXp9d3V6foKKkI6JiYeCg4N7cWtrbXJ6fHyBh4qKi4qFgH+CjJ2qsayVfX+LhndrWklOX2drdHh1fZCbn6OgkoiIiISAdmdfY210eX1+foSPmJualYqCgoJ+enRrZ2tzeX+Eh4qNj5OWlpCGfXdzcG1qZ2drcnqDio+TlZaVko2HfnRsamprbG5yeYCGiYuNjIuMkJiiqKmfh3d6f3dsZFdQWmlwdn+BgIqXm52dloiBf357d29lY2t0e4CEhoaLk5eXlIyCfHt6d3Vwa2tyeoCGiImOk5KRkY6IgXt1cG5saWltcnd/houQlZaWk4+Ignx0bGloamxwdXuDiYyNj4+MiouOlJufnI15dHx8dG5mW1xpc3d+g4CCjZSWl5WLgH5+fXt3b2lrdHyBhIWEhouRkpGNhHx6e3p4dnJvcnqAhIiIhoeOk5KMhYB9fXx3c29tbXF3e3+ChYiNkpSSjoiBfXp2cGtpa291e4CFi42Njo6Lh4OCho+XnJiIeHmCgXp0aV5hbXN2fH15fomQk5aTiYGCg4KBe3FrbnZ8f4GBf4KJj5CQjIN+f4B+fXlzcHR6f4KFg4KEiIyRkId/fn+Af3t0b29xdHl9fn+ChouQkpCLhoF+fXp0bWtscXZ8gIOIi4yMjIqFgYGEjZadnI58eYOEfXZsX11pcHN5fHl7hpCTl5aNhIOEhIJ9cmprc3l8f4B+gIeOkZGPh4B/gYB9enRvcXd8gIODgoOIi4yMi4mDfn1+fnx4c3F0dnl8fX6AhIiKjY2LiIWBfnt5dG9tb3N4fYCDiIyNjIuIg399f4aQmJ2XhnuCiYR7dGZdY21wc3h4dn6LkZSYlIqFh4eFgnluam51eXt9fXyBipCSkY2FgYODgH14cW9zeXyAgYCAhIeGhoeGhoaEgX9/gH59e3p6fH19fHt8foCBgYGCg4SFhIODgoKBgIB/f39+fn5+fn9/gICAgIGCgoKCgoKCgoGBgICAf4CAf39/fn9/gICAf39/gIGCgYCAgICBgYGAf39/gICAf39/f4CAgIB/gICAgYGAgICAgICAgH9/gIGBgICAgIGBgH9/gIGCgX9+fn+AgH99fX6AgYGBgICBgoKBgICAgICAgICAgICAgIGBgYCAgICBgYGAgICAgICAf4CAgICAf3+AgIGAgH+AgIGBgYCAgICAgICAf39/gICAf39/f4CAgICAgICAgICAgICAgICAf39/gICBgYGAgICBgoKBgH9/gYKCgH59fX+AgH59fX6AgYKBgICBgYKCgYCAgICAgIGAf39/gIGBgYB/f4CBgoGAgICAgIGAgICAgICAgICAgICAgICAgICBgICAgICAgICAgICAgICAgH+AgICAgICAgICAgICAgICAgICAgH+AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYKCgYB+fn+AgIB/f39/gICBgoKCgYGBgH9/f39/fn59fX5/gYGBgYKDg4KBgICAgYGAgICAgH9+fn9/gICAgIGAgIGCg4KAfn5+fn5+fX1+f4GCgoKBgH9/gIGBgYB/f4CAgYKDhIaIiouJhoJ+e3p5eHd2dnd4eXh4en2BhIaFhYWHiIiGhYOCgYB/f39+fn5+fn59fn+AgICAf3+AgYKCgYGCgoGAf39/gICAgICAgIB/f3+AgICAgYGAgICBgoOCf359fn5+fn1+f4CBgoKCgYB/f4CBgYCAf3+AgYKCg4WHiYuKiIWBfXt5eXd2dnZ3d3d3eXyAg4SEhIaIiYiHhYSDgoGAgH9+fX19fXx9fX9/gIB/f4GCg4OCgoODgoGAf35/gIB/f4CAgIB/f4CAgIGBgYGAgIGCg4KAfn1+fn5+fX1+gIGCgoKBgH9/gIGBgIB/f4CAgYKDhIaIiouJhoJ+e3p5eHd2dnZ1dXd6fYCBgoSGiYmJiIeGhYOCgoB/fn18fHx7fH1+f39/f4CBgoODgoODg4KBf35+f39/f39/gIB/f3+AgIGBgYGBgICBgoOBf359fn5+fn1+foCBgoKCgYB/gICBgYCAf3+AgYKCg4WHiYuKiIWBfXt5eXd2dnZ3eHl6ent9gYWJiomHhISEhIN/enZ1d3t+f39/gISHioqIg4B+fn5+fHh0cnJ0eH2BhYiOmKq8wbmlh2xcWl5kZWBaW2Nxgo6UlJKRkZKRjIV9eHRzc3N0dXh9goaIiouLiomHhIKAfXt5eHd4enx/gYKDhYaIi4yLiIJ8d3RycnR2eHp8foGFiYuLiIWCgICAf316eXl8f4GCgYCAgYOFhIJ/e3h3eHl7foCDiJKisLOsmoJuZGNobGpkX2BodYKMj4+Ojo6QjoqEfnp3dnZ1dnd6fYGEhoiJiYiIhoSCgH58e3l5ent9f4CBgoSFiIqKiISAfXx8fHt5dnR0dnuAg4WFhYWHiImGgn56eXp8fHx7e32AhIeHhYOBgYKCgX97d3V1d3l8f4KFipOhrbCpmIJuZWRoa2plYWJqdoOMj4+Ojo6PjYmDfnl3dnV1dnd6foKEhoiJiYiHhoSCgH58enl5ent9f4GCg4SFh4mJh4N+enl6fH5+fHl3d3l9gYODgoGBg4WHiIeEgoGAgYGBgH58e3t8fX5+fn1+f4GCg4ODgoKCgoKCgYGAf35+f3+AgIGBgoSFhoaGhIF/fn19fXx7enl5ent8fn9/gICBgoKDg4ODg4OCgoGAgH9/f39/f39/f4CAgIGBgYGBgoKCgYGAgICAgH9/f35+fn+AgICBgICAgICBgYGAgH9/f4CAgIB/f39/gICBgICAgICAgYGBgICAgICBgYGBgICAf4B/f39/f39/gICBgYKDhIWGh4eHhoSCf318e3t6enl4eHl6e31+f4CBgoODhISEhISDg4KBgH9/f35+fn5+fn9/gICBgYGBgoKCgoKCgYCAgIB/f35+fn5+fn+AgIGBgICAgIGBgYGAf39/gICBgYB/fn5/gIGBgICAgICBgYGBgICAgIGBgYGAgH9/f4B/f39/f39/gIGBgoOEhYaIiIiHhIF+fHt7e3p5eHd3eHp8fX+AgYGCg4SEhYWEhIODgoGAf39+fn5+fn5+f3+AgYGBgYKCgoODgoGAgICAgH9/fn59fn5/gICBgH9/gICBgoGAf39/gIGBgYB/fn5/gIGBgIB/f4CBgYGBgIB/gIGBgYGAgH9/f4CAf39/f39/gIGBgoOEhYaIiYiHhIF+fHt7e3p5eHd2d3l7fX+AgYGCg4SEhYWEhIODgoGAf35+fn5+fn5+f3+AgYGBgYKCg4ODgoGAgICAgH9/fn19fn+AgIB/f39/gIGCgYB/f3+AgYKBgH9+f4CAgYGAf39/gIGBgYCAf4CAgYKBgYCAgICAgIB/f39/f3+AgYKDhIWGh4mJiIaDgH17e3t6eXh3dnZ4enx+f4CBgoOEhIWFhYSEg4KBgH9/fn5+fn5+fn5/gICBgYGBgoKDg4OCgYCAgIB/f35+fX5/f4CAf35+f4CBgoGAf3+AgYKCgYB/fn+AgYGBgH9/f4CAgYCAf3+AgYGCgYGAgICAgICAf39/f39/gIGCg4SFhoiJiYiGgn98e3t6enl3dnZ2eHp9fn+AgYKDhIWFhYWEhIOCgYB/f35+fn5+fn5+f4CBgYGBgoKDg4OCgYGAgICAf39+foB/f3+AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGAgICAgH9/f3+AgIGCgYCAf3+AgICAgICAgIGAf4CAgICBgYCBgYCAgYF/fYGBfn+AgH6AgYCAgYB/gICBgYGAgICAf4CAgICAgICCgX+AgH9+f3+AgYKBgYKBf39+fn5/gIGBgoKCgYGBgoKCgoKBgYB/fn59fHx8enp7fX5/gIGCg4OCgoKCgoKDgoCAf35/gICAgICAgYGAf3+AgICBgYCBgYCAgYF/fYGBfX+AgH6AgYCBgYF/gICBgYGAgICAf4CAgICBgIGCgX9/gH9+f3+AgYKBgYKBf35+fn5/gIGBgoKCgYGBgoKCgoKBgYB/fn59fHx8enp8fX1+gIGCg4KCgoKCgoODgYB/fn+AgICAgICAgYB/f4CAgICBgICBgH+BgYB9f4J+foCAfn+BgICBgYCAgICBgYGAgIB/gICAgIGAgIKBf3+Af35/f4CBgoKBgoGAf35+fn+AgYGBgoKCgYGCgoKCgoGBgH9/fn19fHx7enp6ent8f4GDhoiJiomIhoOAfXt6eXl5ent8fX19fX5+f4GChIaHiIiHhoWDgX99fHp5eXl5ent9gYaLkJSZm5mVj4mAeHFsaWdnaWxwc3V4enx9foGDhomNkJKTkpCNiYR+enZzcnJzdnh7fYCBgoODg4SEhYaHiIiIh4WDgH57eXd3d3h6fH5/gIB/fn59fX1+gIKEhYaGhYSDgoF/f35+f39/f39/f35+fX18fHx9fn+Bg4eNkZSYmpmVkImBeXFrZ2ZlZ2pucnV4e31/gIKEh4qNj5KTkpCNiYR/enZzcXBydHd6fX+Bg4SEhYWGhoeIiIiIh4WDgH57eXd3d3h5e3x+f39/fn5+fn+AgYOFhoaGhoWDgoGAf35+fn19fn5+fn5+fX19fX1+f4CChouQk5eampaRioN6c2xoZmZnam5ydXh7fX+AgYOGiYyPkZKSkY6KhYB7dnNxcHF0dnl8f4GDhISEhYWGh4iIiYiHhoOBfnx6eHh4eHh5eXp7fH1/gIKDhIWFhYWEhIOCgYGAgIB+fXx8fHx9fn+AgICAgICBgYKDhIaIjZKTkZCOiIB5dXFubW9ydXZ2d3d3eHuAhIiKjY2Kh4SDgYB/f39/fXx8fHt8foGDhIWEg4KAgIGDhIODg4F+fX19fX5/gH9+fn59fHx9fn+AgICAgH9/gIGBgoODgoGBgYCBgIB/f39+f39+fn9/f35/f4CAgYOEhoqQlJOSkY2FfXdzb21ucHN1dXZ2d3Z4fIKGiYyNjImGhIKBgH9/gH59fHx7e3x/goSEhYSCgYCAgoSEg4OCgH19fX19foB/f39+fXx8fX5/gICAgYCAgICBgYKCgoKCgYGBgH9/f39+f39/f39/fn5+f4CBgoOEhoqQlJOSkY2FfXdzb21tcHN1dXZ2d3Z4fIKGiYyNjImGhIKBgH9/gH59fHx7e3x/goSEhYSCgYCBgoSEg4OCgH19fX19fn9/f359fHx8fX1/gICBgYGAgIGBgoKCgoKCgYGBf39+fn5/f39/f39/fn5/gICBg4SGiY+TlJOSj4h/eXRwbW1vcnV1dXZ3dnd7gYWIi42NioeEg4GAf3+Af318fHt7fH+Cg4SFhIOBgICCg4SDg4OAfn19fX1+f39/fn19fHx8fX+AgIGBgYGBgYGCgoKCgoKBgoB/fn5+fn9/f39/f35+fn+AgYKEhYeMkpSTkpGMg3t2cm5tbnB0dXV2dnd3eX6Dh4qNjoyJhoOCgYB/f39+fHx7e3t9gIOEhIWEgoGAgYOEg4ODgn99fX19fX5/f359fXx8fH1+f4CBgYGBgYGBgoKCgoKCgoKAf35+fn5/f39/f39+fn5/gIGDhIaIjZOUk5KQioF6dXFubW5xdHV1dnd2d3p/hIiLjY2LiIWDgoGAf39/fXx8e3t7foGDhIWFg4KAgIGDhIODg4F+fX19fH1/f39+fX18fHx+f4CBgYKCgoGBgoKCgoKCgoKAf35+fX5+f39/f39+fn5/gIGDhIaIjZOUk5KQioF6dXFubW5xdHV1dnd2d3p/hIiLjY2LiIWDgoGAf39/fXx7e3t7foGDhIWFg4KAgIGDhIODg4F/foGFhYKAf3+AgH57eXd3d3d4d3d3eHp9f4CBgoSHiImKiYiGhYSDgX58enh3enx6fYyepp2QjZSamI5/dXNxbWhlY2BdX2RsdHh4fISOlZeXl5iZmJONiYSAe3d1c3BubW9zdnh5fH+DiIqLi4yPkY+LiYiHhYOAfXt6d3V0dHRzcnJ0d3l6e32AgoSFh4iIiIiJiIeGg4F/fn17eXh4dnZ5fX1/ipymopWPlJmZkYN4c3JtaGVjYF5fY2pyeHl7g4yUl5eXmJiYlI+KhYB8eHVzcW5tbnF1d3l7foKHiouLjI6QkIyKiIiGg399e3p3dXN0dHNyc3V3ent8foCDhIaHiIiIiIiHh4WDgH9+fXt6eHh3dnl9fn6GlqKil4+Rl5iShnp1c3BrZ2VjYGBkanF3eXuBipGVlpaWl5eUj4qGgX15dnRycG5ucXV3eXt+gYaJiouLjY+PjYqIh4aDgH17enl3dXR1dXV0dXd6e31+gIGDhIWGh4eGhoaGhYSCgH59fXx6enl5eHp+f3+HlaGglY6QlZaRhXp1c3BraGZkYmJla3N4enyBipGVlZWVlpaTjomFgX15dnRycG9vcnV4eXt+goaJiouLjY+PjImHhoWDf317enl3dXV2dnV1dnh6fH1+gIKDhIWGhoaGhoaFhYOBgH5+fXx7enp5eHt+f3+HlKCflY2PlJWQhXp1c3BsaWdlY2NmbHN4enyBipGUlZWVlZWTjomFgX15dnVzcG9vcnZ4ent+goaJiouLjI6OjImHhoWDf3x7enl4dnV2d3d3d3h6fH1/gIGCg4SFhYWFhISEhIOCgH9+fX18e3t7enp9gICBipignJGMj5STjIF3dHNva2hnZWNkaG51ent9hIySlJSUlJWUkYyHhH97eHZ0cnBvcHN3eXp8f4OHiYqKi42OjYqIhoWEgX58enp5eHd2dnd4eXl6e31+f4GBgoODhISEhIODg4OCgoF/fn5+fX18fHx7fH+BgIWRnZ+WjYyRk5CGe3VzcW1qaGdlZGZsc3l7fICIj5OUlJSUlJKOiYWBfXl3dXNxcHBydnl6fH6BhYiKiouMjY6MiYeFhYSBfHh1dXd4d3Vzc3d8f4GBgIGDhoiJiIeFhIKBgH99e3l3d3d4ent8fX5/gYOFiIuMjIuNkpqemo+FfXp8fHduZmFhZWpucXN2e3+Fi5GWmJeSjoyLi4mDfHRvb3Byc3NzdHd7gYaKjY6Ojo2NjYyJhYB7eHZ2d3h4dnV2en+DhISCg4WHiIeEgX9+fn18e3p5eHl6e3x9fn+BgoOEhoaGhYSCgYGBgoOCgYKGj5aXj4eBf4GEgXpxa2lqbXBxcXJ1eHyBh42QkY+MiouNjYqEfXh2d3h4d3Z0dXh7f4OGh4eHiImKi4qIhIB9fHx8fX18enl5fH+CgoB+foCDhIOBfn19fn9/fn19fX1+f39/f3+AgIGBgoKCgYB/f3+Bg4SEhIWLk5ubk4qDgIGDgHduZ2VmaW1ub3F0eH2DipCUlZKPjY6PjoqDe3ZzdHV1dHNyc3d7gISIiYqKi4uNjYyJhIB9e3p6enl5eHh3eHl7fYCDhIWFhISFhoaFgn97eXh5e31/f39/gYOFhoaEgn99fHx8fHx9f4CChIWJkZyioZiHdGlnbHJ1c21pa3N+iI6OjImIiIeFgX17eXh3dnZ4fIGFh4eGhYWHiIeFgX17e3x9fX1+foCCg4OEhIeKioiEf3p4eHd2dXR0dnp+gYSGh4mLi4qHg357enp7e3t6eXt+gYSGhYSCgYCAgH9+fn5/gIGChImUnqKdkH1uaGtxd3Zxa2lueIOLjYyJiIeHhoN/fHt6eXd3d3p+g4aHhoSEhYeHhoN/fHt8fX5+fn5/gYKDg4SFiIqJhYF8eXp6eXd1c3N3fICDhIWGiIqLioeCfnt6ent7enp6fH6ChIWFhIOCgYB/fn59fn+AgYKDiJKdop+UgnFoaW91dnJsaWx1gImNjYqIh4eGhIB9e3p5d3Z2eX2ChYeGhYSFh4iHhIB9e3x9fX5+fn+BgoODg4SHiod+eHV3fIGEg398e31/goKBgH5+f4GCgYGAf4CAgYGBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA'];
    calls.forEach((str,i)=>{
      const raw=atob(str);
      make('radio'+i,raw.length/12000,t=>{
        const x=t*12000,j=floor(x),a=raw.charCodeAt(j),b=raw.charCodeAt(min(j+1,raw.length-1));
        return (a+(b-a)*(x-j)-128)/128
      })
    });
    [/*COMMS*/].forEach((str,i)=>{
      // Native 24 kHz mono, signed little-endian PCM. Unpack once per bank.
      const raw=unpack16(str),clip=bank['call'+i]=mono(raw.length);
      const samples=clip.getChannelData(0);
      for(let j=0;j<samples.length;j++)samples[j]=raw[j]/32768
    });
    yield;
    yield* arsenal();
    yield;
    foley();
    yield;

    // A distant mooring bell, air through a vent, and a damped relay.
    // Same buffer on every public-channel loop. No scheduling across pauses.
    make('mooring',1.38,t=>{
      const wind=sin(1831*t+2*sin(223*t))*.3+sin(2802*t+sin(913*t))*.21;
      const u=max(0,t-.15);
      const bell=.57*sin(tau*366*u)*exp(-3.8*u)+.28*sin(tau*737*u)*exp(-5.1*u)
        +.13*sin(tau*1109*u)*exp(-8*u)+.07*sin(tau*1783*u)*exp(-10*u);
      return bell*min(1,180*u)+wind*.13*sin(PI*t/1.38)**2
    });
    make('relay',.14,t=>exp(-39*t)*(.68*sin(tau*(196*t+.94*(1-exp(-76*t))))+.19*sin(3268*t)));
    make('air', 1.33, random);
    make('beacon', .57, t => .81*exp(-8.7*t)*sin(tau*660*t+.23*sin(tau*1320*t)*exp(-16*t)));
    make('pulse', .163, t => {
      const x = tau*(212*t+15.2*(1-exp(-76*t)));
      return exp(-27*t)*(.57*sin(x+.64*sin(x*1.995))+.36*sin(x*.5)+.18*random()*exp(-62*t));
    });
    make('arc', .49, t => {
      const x = tau*(65*t+31*(1-exp(-23*t)));
      return .68*exp(-8*t)*tanh(sin(x)+.78*sin(x*1.52)+.45*sin(x*2.02)) + .22*exp(-18*t)*random();
    });
    make('enemy', .26, t => .67*exp(-14*t)*sin(tau*(281*t+4.21*(1-exp(-45*t)))+.7*sin(4621*t)));
    make('hit', .12, t => exp(-43*t)*(.67*random()+.53*tri(t*906)+.25*sin(tau*1380*t)));
    make('hurt', .33, t => exp(-14*t)*tanh(.71*random()+1.1*tri(117*t+.64*exp(-33*t))+.46*tri(166*t)));
    make('halo', .64, t => {
      const x = tau*(315*t-3*(1-exp(-32*t)));
      return exp(-5.8*t)*(.52*sin(x)+.32*sin(x*1.501)+.12*sin(x*3));
    });
    make('blast', .58, t => exp(-8*t)*(.67*random()+.58*sin(tau*(57*t+3.2*(1-exp(-19*t))))));
    make('step', .145, t => exp(-38*t)*(.59*random()+.55*sin(tau*(95*t+.69*(1-exp(-61*t))))));
    let air = 0;
    make('sweep', .42, t => {
      const a = unit(21*t)*exp(-10*t);
      air += (.45*exp(-7*t)+.085)*(random()-air);
      return a*(air*2+.31*sin(tau*(73*t+2.86*(1-exp(-33*t)))));
    });
    make('up', .36, t => unit(t*58)*exp(-12*t)*(.49*random()+.48*sin(tau*(158*t+625*t*t))));
    make('heart', .21, t => exp(-22*t)*sin(tau*(63*t+.39*(1-exp(-28*t)))));
  }
  const usable=()=>ctx&&!document.hidden&&(ctx.state==='running'||ctx.startRendering);
  const levels=new WeakMap();
  function note(out, id, at, level, rate = 1, length = 0) {
    const src = ctx.createBufferSource();
    src.channel=[left,right,drum,low,mid,high,wide].includes(out)?'score':'fx';
    if(pending.size>=96){
      const old=pending.values().next().value;
      old.stop();old.disconnect();pending.delete(old)
    }
    pending.add(src);
    src.buffer = bank[id];
    src.playbackRate.value = rate;
    // Only simultaneous constant-gain notes with identical routing can
    // share a bus. Keep a distinct scheduled source for every note.
    let buses,slot;
    if(!length){
      buses=levels.get(out);
      if(!buses){buses=new Map();levels.set(out,buses)}
      slot=buses.get(level);
      if(!slot){slot={node:gain(out,level),users:0};buses.set(level,slot)}
      slot.users++
    }
    const env=slot?slot.node:gain(out,level);
    src.addEventListener('ended',()=>{
      pending.delete(src);src.disconnect();
      if(slot&&--slot.users)return;
      if(buses)buses.delete(level);
      env.disconnect()
    },{once:true});
    src.connect(env);
    src.start(at);
    if (length) {
      const end = at + min(length, src.buffer.duration/rate);
      env.gain.setValueAtTime(level, end - min(length*.32, .097));
      env.gain.linearRampToValueAtTime(0, end);
      src.stop(end);
    }
    return src;
  }
  function breeze(hz, q, speed) {
    const vol = gain(fx, 0), band = filter(vol,'bandpass',hz,q);
    const src = ctx.createBufferSource();
    src.buffer = bank.air;
    src.loop = true;
    src.playbackRate.value = speed;
    src.connect(band);
    src.start();
    return {level:vol.gain, freq:band.frequency};
  }
  let rain8,tyre,motor,rev;
  const clips=new Set();
  function weather(id,level=.45,rate=1){
    if(['drop8','plink8','plop8','thunder'].includes(id))level*=pref.ambience;
    if(!level||!usable()||!fxLevel||clips.size>=(id==='drop8'||id==='plink8'||id==='plop8'?3:9)||!bank[id])return;
    const clip=note(space[6],id,ctx.currentTime,level,rate);
    clips.add(clip);clip.onended=()=>clips.delete(clip)
  }
  function quiet(keepText=false,keepBed=false){
    stopPreview();stopLobby();
    if(!keepBed||!pref.pauseBed){stopScore(!keepText);active=false}
    combatUntil=stepUntil=0;
    if(keepText){field.cut();field.silenceRadio()}else field.reset();
    stopNotes();hush();effort=0;exertion();
    for(const k of Object.keys(last))delete last[k];
    nextBeat=nextBreath=0;
    if(ctx){
      for(const param of [wind.level,rush.level,danger.gain,lungs.gain]){
        cancelGlide(param);glide(param,0,.01)
      }
    }
    for(const a of clips)a.stop();
    clips.clear();
    if(rain8)for(const level of [rain8.level,tyre.level,rev])glide(level,0,.025)
  }
  function soundscape(){
    rain8=breeze(3500,.44,1.35);tyre=breeze(478,.72,1.67);
    const vol=gain(fx,0);rev=vol.gain;
    motor=ctx.createOscillator();motor.type='sawtooth';
    motor.connect(filter(vol,'lowpass',240));motor.start();
  }
  function weatherBank(){
    let rumble=0;
    make('thunder',2.9,t=>exp(-1.33*t)*((rumble=rumble*.956+random()*.22)+.24*sin(tau*46*t+sin(32*t))));
    make('drop8',.08,t=>exp(-72*t)*random());
    make('plink8',.14,t=>exp(-47*t)*(.38*random()+.68*sin(t*14660)+.31*sin(t*8420)));
    make('plop8',.12,t=>exp(-37*t)*(.23*random()+sin(t*(2380+17500*t))));
    make('glass',.58,t=>exp(-9*t)*(random()*.49+.3*sin(t*15311)+.28*sin(t*9911))+exp(-5*t)*sin(t*22324)*.19);
    make('shunt',.35,t=>exp(-17*t)*(.7*random()+sin(400*t+sin(t*240))));
    make('rattle',.26,t=>exp(-24*t)*(.64*random()+.4*sin(t*4190)));
    make('wood8',.23,t=>exp(-28*t)*(sin(t*825)+.72*random()))
  }
  const pauseGain=()=>state==='paused'?pref.pauseBed:1;
  function mixPort(playing){
    const w=playing&&s.climate,car=playing&&state==='play'&&s.driver;
    const duck=talking.size?.32:ctx.currentTime<stepUntil?.54:(s.callTime>0||s.msgT>0||field.subtitle())?.48:1;
    const speed=car?abs(car.speed):0;
    const metal=car?.kind===1||w&&w.indoor>.5;
    glide(rain8.freq,metal?620:w?850+1600*(1-w.indoor):850,.22);
    glide(rain8.level,w?pauseGain()*pref.ambience*duck*w.rain*(.19-.13*w.indoor):0,.09);
    glide(tyre.freq,w?550+1300*w.wet*(1-w.indoor):400);
    glide(tyre.level,car?duck*speed*(.007+.013*w.wet+abs(car.slip)*.009):0);
    glide(rev,car&&car.hp?duck*(.064+.006*speed)*(car.cam?1.17:.88):0,.08);
    glide(motor.frequency,car?(car.kind?32:44)+6*speed+12*abs(car.throttle):38,.093)
  }
  function unlock() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) {
      try { device??=soundtrack.context(AC) } catch { return }
      if(!primed&&window.AudioBuffer){
        if(device.state==='suspended'&&!device.startRendering)device.resume().catch(()=>{});
        warm();
        return
      }
      ctx=device;device=null;
      master = ctx.createDynamicsCompressor();
      master.knee.value = 10;
      master.threshold.value = preset==='night'?-23:-12;
      master.ratio.value = preset==='night'?8:5;
      master.attack.value = .003;
      master.release.value = .15;
      // The compressor can miss a transient when several enemies fire on the
      // same frame. Keep a linear mix up to .68, then round only those peaks.
      const ceiling=ctx.createWaveShaper();
      ceiling.curve=Float32Array.from({length:2049},(_,i)=>{
        const x=(i-1024)/1024*1.6;
        return abs(x)<.68?x:Math.sign(x)*(.68+.19*tanh((abs(x)-.68)/.19));
      });
      output=gain(ctx.destination,+(!!(fxLevel||musicLevel||voiceLevel||lobbyLevel)&&!document.hidden));
      ceiling.connect(output);
      // Keep the intelligibility band and soften the rough upper edge of
      // low-rate radio clips. No pitch processing or spatial FX on dialogue.
      const air=filter(master,'highshelf',5400);
      air.gain.value=-1.45;
      const edge=filter(air,'peaking',3450,1.05);
      edge.gain.value=-1.6;
      voice=gain(filter(edge,'highpass',82,.71),voiceLevel);
      master.connect(gain(ceiling,.86/1.6));
      // Leave the low end and spatial panning intact while making space
      // for Mandarin consonants in a loud firefight.
      clarity=filter(master,'peaking',2350,.86);
      fx = gain(clarity,fxLevel);
      buttonFx=filter(fx,'lowpass',1120,.64);
      const cloud = filter(fx,'lowpass',6250);
      for (let i=0;i<=12;i++) space.push(pan(cloud,(i-6)*.147));
      score = gain(master,0);
      soundtrack.bind(ctx,score);
      detail=gain(score,.14);
      drum = filter(score,'lowpass',8650);
      low = filter(score,'lowpass',1450);
      mid = pan(filter(detail,'lowpass',4200),-.14);
      high = pan(detail,.23);
      left = pan(detail,-.49);
      right = pan(detail,.51);
      wide = filter(mid,'lowpass',4850);
      const delay = ctx.createDelay(.6);
      delay.delayTime.value = step*3;
      wide.connect(delay);
      delay.connect(filter(gain(right,.24),'lowpass',2900));
      if(!primed){
        cursor??=samples();
        while(!cursor.next().done){}
      }
      // Soften the recorded attack and trim long splash/plate tails once,
      // before the exact same buffers are sent to the WASM mixer.
      for(const [key,buffer] of Object.entries(bank)){
        if(!key.startsWith('boot'))continue;
        const pcm=buffer.getChannelData(0),surface=key.length>5;
        for(let i=0;i<pcm.length;i++){
          const t=i/buffer.sampleRate;
          pcm[i]*=min(1,t/(surface?.006:.011))*unit(((surface?.21:.24)-t)/.12)
        }
      }
      soundscape();
      wind = breeze(485,.63,1);
      rush = breeze(718,.87,.763);
      danger = gain(fx,0);
      lungs = gain(space[6],0);
      field.prepareBus();
    }
    if(ctx.state==='suspended'&&!ctx.startRendering){
      try{ctx.resume().catch(()=>{})}catch{}
    }
  }

  // Root, chord voicing and melody tones. A 32-bar arrangement shifts to
  // denser percussion, pulsing layers and harmonised leads over five waves.
  const harmony = [
    [38,[53,57,60,64],[74,76,77,81,84,86]],
    [34,[53,57,60,62],[70,72,74,77,81,84]],
    [29,[53,57,60,67],[69,72,77,79,81,84]],
    [36,[52,55,60,62],[72,74,76,79,81,84]],
    [31,[53,55,58,62],[70,74,77,79,82,86]],
    [33,[52,55,61,64],[69,73,76,79,81,85]]
  ];
  const themes = [
    [[0,3,5],[6,2,3],[10,1,1.7],[12,0,3.3]],
    [[2,1,2.5],[5,2,3.7],[9,4,4.4],[14,3,1.9]],
    [[0,0,4.8],[6,3,2.9],[9,2,2],[12,4,1.7],[14,5,1.8]],
    [[0,3,6],[7,2,2],[10,0,4]]
  ];
  const grooves = [
    [[0,0,5.5],[6,12,2.7],[10,0,3.7],[14,7,1.7]],
    [[0,0,2.6],[3,7,1.9],[6,0,4.5],[11,12,1.8],[14,7,1.8]],
    [[0,0,6.2],[7,7,1.9],[10,12,2.6],[13,0,2.8]]
  ];
  const kicks = [[0,10],[0,7,10],[0,3,10],[0,9,11]];
  function sequence(n,t,wave) {
    const i = n%16, bar = floor(n/16)%32, part = floor(bar/8);
    const section = part===2 ? [4,1,0,3,4,1,3,5] : [0,1,2,3,0,1,4,5];
    const [root, voicing, tones] = harmony[section[bar%8]];
    const fill = bar%8===7 && i>=12;
    const lift = wave>=4 || part===3;
    const solo = part===2 && bar<18 && wave<5;
    function play(out,id,vol,semi,len,delay=0) {
      note(out,id,t+delay,vol,2**(semi/12),len*step);
    }
    if (kicks[bar%4].includes(i) && (!solo || i===0) || (wave===5 && i===14 && bar%2))
      note(drum,'drum',t,.47);
    if (i===4 || i===12) {
      note(drum,'clap',t,.34);
      note(high,'snap',t+.008,.13,.91);
    }
    if (i===7 || (i===15 && bar%2) || (i===2 && wave>1) || fill)
      note(drum,'snap',t+.007,fill?.155:.086,fill? 1.17-(i-12)*.146 : .95);
    if (i%2===0 || (wave>=2 && i%4===3) || lift && bar%2)
      note(i%4===2?high:left,'hat',t+(i%2?.009:0),i%4===2?.128:i%2?.051:.076,i===14?.8:1.1,i===14?.15:.065);
    if (!i && bar%4===0) note(high,'cym',t,.147);
    for (const [hit,semi,length] of grooves[bar%3]) if (hit===i) {
      play(low,'bass',.36,root+semi-33,length);
      if (wave>=3 && !solo) play(low,'grit',lift?.133:.088,root+semi-33,length*.92);
    }
    if (i===0 || (i===10 && wave>=2 && !solo))
      voicing.forEach((m,j)=>play(j%2?right:left,'chord',i?.064:.11,m-57,i?4.2:10.4,j*.006));
    if ((i%4===2 || (wave>=2 && i%4===0)) && !fill && !solo)
      play(wide,'key',.105,voicing[(floor(i/2)+bar)%4]+12-69,2.75);
    if (wave>=3 || bar%4<2)
      for (const [hit,idx,length] of themes[(bar+part)%4]) if (hit===i) {
        play(wide,'lead',lift?.184:.153,tones[idx]-69,length);
        if (wave===5) play(high,'lead',.098,tones[idx]-81,length);
      }
    if (wave===5 && (i===6 || i===14))
      play(drum,'clap',.119,-7,2.5);
  }
  function set(f,m,v=f,d='field',lobby=0){
    if(audition)stopPreview();
    lobbyLevel=unit(lobby);
    fxLevel=unit(f);musicLevel=unit(m);voiceLevel=unit(v);preset=d;
    if(!ctx)return;
    if(!lobbyLevel)stopLobby();
    if(!fxLevel){field.cut();stopNotes('fx');clips.clear()}
    if(!musicLevel||pref.scoreMode==='off')stopScore();
    if(!voiceLevel){hush();field.silenceRadio()}
    if(!(fxLevel||musicLevel||voiceLevel||lobbyLevel))quiet(true);
    const adjust=(param,value)=>{
      cancelGlide(param);
      glide(param,value,.008)
    };
    adjust(master.threshold,preset==='night'?-23:-12);
    adjust(master.ratio,preset==='night'?8:5);
    adjust(fx.gain,fxLevel);adjust(voice.gain,voiceLevel);
    adjust(output.gain,+(!!(fxLevel||musicLevel||voiceLevel||lobbyLevel)&&!document.hidden))
  }
  function visibility(){
    if(document.hidden)quiet(true);
    if(output)glide(output.gain,+(!!(fxLevel||musicLevel||voiceLevel||lobbyLevel)&&!document.hidden),.006)
  }
  // Movement can advance in several simulation steps per displayed frame.
  // Sample the last values once in tick, and time breaths on the audio clock.
  function exertion(speed=0,stamina=100,held=0){
    sprint=unit(speed);
    fatigue=unit(1-stamina*.01);
    hold=unit(held);
  }
  // This is the existing soundtrack's isolated accompaniment. Decode only
  // after entry. The frame loop owns playback so a late decode cannot start
  // a song over a deployment, a hidden tab or a settings audition.
  let lobbyBuffer,lobbySource,lobbyGain,loadingBed=false,bedOffset=0,bedStarted=0;
  function stopLobby(){
    if(!lobbySource)return;
    const now=ctx.currentTime,source=lobbySource,amp=lobbyGain;
    bedOffset=(bedOffset+now-bedStarted)%lobbyBuffer.duration;
    glide(amp.gain,0,.035);
    source.onended=()=>{source.disconnect();amp.disconnect()};
    source.stop(now+.18);lobbySource=lobbyGain=null
  }
  function mixLobby(){
    if(!lobbyLevel||state!=='menu'||active||!front.classList.contains('live')||front.inert){
      stopLobby();return
    }
    if(!lobbyBuffer){
      if(!loadingBed){
        loadingBed=true;
        const data=atob('/*HARBOR_SCORE*/'),bytes=new Uint8Array(data.length);
        for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i);
        ctx.decodeAudioData(bytes.buffer,buffer=>{lobbyBuffer=buffer},()=>console.warn('大厅配乐解码失败'))
      }
      return
    }
    if(!lobbySource){
      lobbySource=ctx.createBufferSource();
      lobbySource.buffer=lobbyBuffer;lobbySource.loop=true;
      lobbyGain=gain(master,0);lobbySource.connect(lobbyGain);
      bedStarted=ctx.currentTime;lobbySource.start(bedStarted,bedOffset)
    }
    const level=audition?0:lobbyLevel*(talking.size?.2:1);
    glide(lobbyGain.gain,level,level<lobbyLevel?.018:.55)
  }
  // Wind remains opt-in.

  function pier(now){
    const level=state==='menu'&&fxLevel&&!audition&&front.classList.contains('live')?pref.hub:0;
    glide(wind.level,level*(talking.size?.009:.029),level?.34:.065);
    if(level)glide(wind.freq,215+35*sin(now*.32),.4)
  }
  // Separate transport for the pre-mixed combat track. Decoding never
  // triggers playback. Only the current frame can start or resume a loop.
  let actionBuffer,actionSource,actionOffset=0,actionStart=0,actionLoading=false,actionFailed=false;
  function prepareAction(){
    if(actionLoading||actionFailed||actionBuffer||!musicLevel||pref.scoreMode==='off'||
       pref.scoreMix!=='undertow'||soundtrack.custom()||ctx.startRendering)return;
    actionLoading=true;
    const data=atob('/*ACTION_SCORE*/'),bytes=new Uint8Array(data.length);
    for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i);
    ctx.decodeAudioData(bytes.buffer,buffer=>{
      actionLoading=false;actionBuffer=buffer
    },()=>{
      actionLoading=false;actionFailed=true;
      console.warn('暗流解码失败，使用原曲')
    })
  }
  function actionLoop(play,reset=false){
    if(play&&!actionSource){
      actionSource=ctx.createBufferSource();
      actionSource.buffer=actionBuffer;actionSource.loop=true;
      actionSource.connect(score);
      actionStart=ctx.currentTime;actionSource.start(actionStart,actionOffset)
    }else if(!play&&actionSource){
      actionOffset=(actionOffset+ctx.currentTime-actionStart)%actionBuffer.duration;
      actionSource.stop();actionSource.disconnect();actionSource=null
    }
    if(reset)actionOffset=0
  }
  let mixLevel=0,restAt=0;
  function stopScore(reset=false){
    mixLevel=restAt=0;actionLoop(false,reset);
    if(reset)soundtrack.rewind();else soundtrack.sync(false);
    stopNotes('score');
    if(score)glide(score.gain,0,.012)
  }
  function mixScore(now,health,testing){
    const full=pref.scoreMode==='full',combat=now<combatUntil||!!s.raid?.holding;
    const listen=s.mode==='raid'||s.mode==='defuse'||s.mode==='royale';
    let bed=1;
    if(!full&&!testing){
      if(s.mode==='range')bed=0;
      else if(!combat)bed=listen?0:.39
    }
    if(!musicLevel||pref.scoreMode==='off')bed=0;
    const foreground=testing?1:talking.size?.12:now<stepUntil?.25:health<.28?.38:1;
    // Rebalance existing stems. The original transport, score and tempo stay intact.
    glide(detail.gain,full?1:.14,.12);
    const level=bed*foreground*musicLevel*(testing?1:pauseGain());
    if(level!==mixLevel){
      glide(score.gain,level,level>mixLevel?.28:!bed?.22:.027);
      mixLevel=level;
      restAt=level?0:now+1.2
    }
    const audible=!!level||now<restAt;
    soundtrack.sync(audible);
    const builtin=audible&&!soundtrack.custom();
    const remix=builtin&&pref.scoreMix==='undertow'&&!actionFailed&&!ctx.startRendering;
    actionLoop(!!(remix&&actionBuffer));
    return builtin&&!remix
  }
  function tick(dt, playing, wave, move, run, health) {
    if(document.hidden)return;field.update();if(!usable())return;
    const paused=state==='paused'&&!!pref.pauseBed;
    mixPort(playing||paused);
    const now = ctx.currentTime;
    if(audition?.music&&(playing||now>=audition.until))stopPreview();
    const testing=!!audition?.music;
    if(paused&&!testing)playing=true;
    const w = testing?4:max(1,min(5,floor(wave||1))), v = unit(move || 0);
    if (!testing&&(active !== !!playing || previousWave!==w)) {
      if (playing) {
        if (w===1 && previousWave>1 || w===5 && previousWave!==5) position=0;
        transport = now+.03-position*step;
      }
      previousWave=w;
      active=!!playing;
      if (!active) {
        stopScore();
        glide(wind.level,0);
        glide(rush.level,0);
        glide(danger.gain,0);
        glide(lungs.gain,0);
        nextBreath=0;effort=0;exertion();
      }
    }
    mixLobby();prepareAction();
    if(!active){
      pier(now);
      if(!testing)return
    }
    const builtin=mixScore(now,health,testing);
    // Schedule in the audio clock domain; drop missed beats after a long frame.
    position=max(position, Math.ceil((now-.028-transport)/step));
    while (transport+position*step<now+.19) {
      if (builtin) sequence(position,max(now+.002,transport+position*step),w);
      position++;
    }
    if (testing||!fxLevel) return;
    const shelter=1-.81*(s.climate?.indoor||0);
    const exposure=shelter*(.4+.6*(s.climate?.wind??.45));
    const airFocus=talking.size?.38:now<stepUntil?.56:1-.43*hold;
    glide(wind.level,pauseGain()*pref.ambience*exposure*(.07+.024*sin(now*.84))*airFocus,.16);
    glide(wind.freq,185+shelter*(225+107*sin(now*.47)),.16);
    if(paused)return;
    glide(rush.level,v*pref.ownSteps*(run?.078:.034+.041*sprint),.1);
    glide(rush.freq,690+420*v,.105);
    const target=unit(.59*sprint+.83*fatigue);
    effort+=(target-effort)*(1-exp(-dt*(target>effort?2.3:.67)));
    glide(lungs.gain,(.025+.116*effort)*(1-hold),.08);
    if(effort>.04&&hold<.2&&now>=nextBreath){
      const rate=.71+.52*effort+.047*random();
      note(lungs,'inhale',now,.78,rate);
      note(lungs,'exhale',now+.55/rate,1,rate);
      nextBreath=now+(1.82-.45*effort)/rate;
    }
    const risk=max(unit((.37-health)/.25),fatigue*.46);
    glide(danger.gain,risk*.22,.106);
    if (risk>0 && now>nextBeat) {
      note(danger,'heart',now,1);
      note(danger,'heart',now+.143,.68,1.17);
      nextBeat=now+.86-.24*risk;
    }
  }

  // Pan only the immediate effects. The score, HUD and breeze retain a
  // consistent stereo image while the camera moves.
  const cooldown = {pulse:.04, hit:.052, critical:.064, enemy:.093, damage:.129,
    bootMetal:.108,bootDry:.108,bootWet:.108,cloth:.15,vault:.25,slide:.24,gasp:.55,
    impact:.069,whiz:.135,crack:.093,ping:.22,alert:.45,smoke:.46,grenade:.12,
    burst:.111, kill:.071, empty:.161, land:.15, dash:.197, click:.085, shield:.111};
  function cue(id, direction=0, mode=0, shotEvent=null,source=null) {
    if(musicLevel&&usable()&&(shotEvent||id==='damage'||id==='kill'))focus('combat');
    if(shotEvent)return field.fire(shotEvent,source,s.match?.me||s.team?.me,true);
    const speech=id.startsWith('radio');
    if(!usable()||!(speech?voiceLevel:fxLevel))return;
    const t=ctx.currentTime;
    if(['reload','switch','melee'].includes(id))field.releaseBolt();
    if (t-last[id]<(cooldown[id]||.038)) return;
    last[id]=t;
    const bus=space[Math.round(6+6*max(-1,min(1,direction)))];
    const shot=(sample,volume,rate=1,delay=0,len=0)=>note(bus,sample,t+delay,volume,rate,len);
    const chime=(notes,vol=.18,gap=.068)=>{
      notes.forEach((m,i)=>shot('beacon',vol,440/660*2**((m-69)/12),gap*i));
    };
    // Compatibility for legacy positional cues without an attack object.
    if(id.startsWith('gun')||id==='enemyRifle'||id==='enemyTank'){
      const n=id==='enemyRifle'?14:id==='enemyTank'?15:id==='gun14'?16:Number(id.slice(3));
      if(reports[n])shot('report'+n+'-0',reports[n][5]);
      return
    }
    if(speech){
      if(!pref.killVoice||field.subtitle()||talking.size)return;
      if(pref.killStyle==='streak'&&id==='radio1')return;
      const legacy=pref.killStyle==='english';
      radio=speechNode(legacy?bank[id]:field.warningClip(id),t+.075,legacy?.78:.81);
      if(active)mixScore(t,1,false);
      return
    }
    const pitch=(reports[mode===14?16:mode]||reports[0])[4];
    const belt=mode===4||mode===11||mode===12||mode===13;
    switch(id){
      case 'bootMetal':case 'bootDry':case 'bootWet':{
        foot^=1;
        const stepBus=direction?bus:space[foot?5:7];
        const power=.8+.37*sprint, rate=(foot?.96:1.04)+.07*random();
        note(stepBus,'boot'+foot,t,.21*power*pref.ownSteps,rate);
        note(stepBus,id+foot,t+.012,.075*pref.ownSteps*power,rate);
        if(sprint>.45)note(stepBus,'cloth',t+.04,.072*pref.ownSteps,1.45+.11*random());
        break
      }
      case 'cloth': shot('cloth',.23,.92+.21*random());break;
      case 'slide':
        shot('boot0',.23*pref.ownSteps,.89);shot('skid',.24*pref.ownSteps,1+.08*random());
        shot('cloth',.28,.86,.096);shot('links',.105,.91,.23);break;
      case 'vault':
        shot('boot1',.24*pref.ownSteps,.82);shot('cloth',.26*pref.ownSteps,.86,.035);
        shot('slide',.22,1.38,.15);shot('metal',.09,.93,.258);break;
      case 'gasp':
        shot('inhale',.29,1.58);shot('exhale',.34,1.09,.31);
        nextBreath=t+1.12;break;
      case 'inspect':
        shot('cloth',.23,1.27);shot('metal',.18,pitch*1.11,.12);
        shot('slide',.21,pitch,.32);shot('metal',.16,pitch*.78,.51);break;
      case 'melee':
        shot('cloth',.37,1.42);shot('whiz',.26,.77);shot('slide',.25,1.09,.071);break;
      case 'impact':
        shot('boot1',.52,.73);shot('metal',.36,.83+.13*random());
        shot('crack',.2,.71,.012);break;
      case 'confirmPad': if(!talking.size&&t>=stepUntil)shot('relay',.16,1.08);break;
      case 'ping': chime([86,93],.17,.068);shot('snap',.16,1.54);break;
      case 'crack':
        shot('crack',.47,.97+.15*random());shot('brass',.12,1.28,.029);
        shot('links',.15,1.64,.037);break;
      case 'whiz':{
        const rate=.98+.23*random();
        shot('whiz',.46,rate);shot('crack',.18,1.86,.09/rate);
        note(space[direction<0?8:4],'return1',t+.055,.14,1.54);break;
      }
      case 'alert': chime([83,78,83],.18,.116);break;
      case 'resupply':
        shot('step',.28,.71);shot('metal',.31,.84,.073);
        shot('links',.21,1.3,.127);chime([74,81,86],.13,.076);break;
      case 'mode':shot('metal',.26,1.63);shot('snap',.16,1.87,.044);break;
      case 'bandage':
        shot('cloth',.33,.78);break;
      case 'throw':shot('metal',.21,1.48);shot('cloth',.3,1.22,.08);break;
      case 'bounce':shot('metal',.27,.73);shot('boot0',.21,1.21,.014);break;
      case 'smoke':
        shot('crack',.33,.62);shot('boot1',.31,.59);
        shot('hiss',.24,.94,.086);break;
      case 'grenade':
        shot('detonate',.72,1+.069*random());shot('crack',.43,.95);
        note(space[1],'return0',t+.025,.55,.74);
        note(space[11],'return1',t+.081,.51,.81);
        shot('bootDry1',.26,.72,.27);break;
      case 'insert':
        shot('slide',.3,pitch*1.3);shot('step',.35,pitch*.94,.064);
        shot('metal',.44,pitch,.091);
        if(belt)shot('links',.24,pitch,.128);
        break;
      case 'rack':
        shot('metal',.23,pitch*1.36);shot('slide',.31,pitch*1.43);
        shot('metal',.46,pitch*1.07,.116/pitch);break;
      case 'ricochet':shot('brass',.13,.48+.2*random());break;

      case 'dock': chime([74,69],.081,.24);shot('halo',.09,.48,.37);break;
      case 'click':
        // A short, damped excerpt of the existing latch. No tonal tail.
        if(pref.uiClick)note(buttonFx,'metal',t,.11*pref.uiClick,.86,.049);
        break;
      case 'start': shot('sweep',.29);chime([62,69,74,77]);break;
      case 'wave': shot('halo',.27,.69);chime([62,69,74],.133);break;
      case 'clear': chime([69,72,77,81],.187,.091);break;
      case 'pulse': shot('pulse',.315,1+.047*random());break;
      case 'arc': shot('arc',.36);shot('blast',.225,.93);shot('halo',.139,.53,.033);break;
      case 'empty': shot('snap',.132,.68);break;
      case 'reload':shot('cloth',.23,pitch);break;
      case 'eject':
        shot('metal',.28,pitch*1.45);shot('slide',.38,pitch,.046);
        if(belt)shot('links',.19,pitch,.092);
        break;
      case 'switch': shot('slide',.27,1.23);shot('metal',.24,pitch*1.14,.179);break;
      case 'dash': shot('sweep',.395,.94);shot('halo',.13,.74);break;
      case 'jump': shot('up',.21,.95);break;
      case 'land': shot('step',.21*pref.ownSteps,.77);break;
      case 'hit': shot('hit',.182,1+.07*random());break;
      case 'critical': shot('hit',.215,1.2);chime([81,86],.128,.049);break;
      case 'kill': shot('halo',.228,1.05);chime([74,81],.117,.036);break;
      case 'burst': shot('blast',.37,.9+.08*random());shot('arc',.145,.6);break;
      case 'enemy': shot('enemy',.19,1+.07*random());break;
      case 'damage': shot('hurt',.37);shot('heart',.268,1.3);break;
      case 'shield': shot('halo',.29,1.28);break;
      case 'heal': chime([65,69,72,77],.164,.054);break;
      case 'upgrade': shot('up',.23);chime([62,69,74,81],.198,.071);break;
      case 'victory': shot('cym',.197);chime([62,65,69,72,74,77,81,86],.25,.106);break;
      case 'lose': shot('blast',.27,.61);chime([65,64,60,57,50],.192,.154);break;
    }
  }
  // Preview through the same voice filters and master ceiling as the match.
  let audition,previewId=0;
  function stopPreview(){
    previewId++;
    if(!audition)return;
    const label=$('#audition');if(label)label.textContent='试听已结束';
    const {source,footsteps,music,position:saved,transport:clock}=audition;
    audition=null;
    if(music){stopScore(true);position=saved;transport=clock;return}
    if(footsteps){
      for(const node of footsteps){node.onended=null;node.stop()}
      return
    }
    source.onended=null;source.fade()
  }
  async function preview(which){
    stopPreview();
    const voiceTest=['voice','operator','squad','kill'].includes(which),music=which==='music',token=previewId;
    if(!(music?musicLevel:voiceTest?voiceLevel:fxLevel))return '当前已静音或对应音量为零';
    if(which==='button'&&!pref.uiClick)return '按键反馈已关闭';
    if(music&&soundtrack.busy())return '配乐正在读取，请稍后试听';
    if(music&&pref.scoreMode==='off')return '请先开启战斗配乐';
    if((which==='voice'||which==='squad')&&!manifest.data.book.gear.notify)return '档案中已关闭任务播报';
    unlock();
    try{
      if(ctx?.state==='suspended')await ctx.resume();
      if(token!==previewId||!usable())return '音频设备不可用';
      if(which==='button'){cue('click');return '按键反馈'}
      if(music){
        audition={music:true,until:ctx.currentTime+12,position,transport};
        position=0;transport=ctx.currentTime+.03;
        prepareAction();mixScore(ctx.currentTime,1,true);
        return '试听交火配乐 · 12 秒'
      }
      if(voiceTest){
        hush();
        const id=manifest.data.operator,legacy=pref.killStyle==='english';
        const [buffer,label,level]=which==='operator'?
          [bank['call'+(manifest.data.book.gear.voice.includes(id)?id+9:id)],operators[id][0]+' · 干员对白',.95]:
          which==='kill'?[legacy?bank.radio2:field.warningClip('radio2'),'击杀试听 · 双杀',legacy?.78:.81]:
          which==='squad'?[field.warningClip('task'),'目标到手，准备撤离。',.87]:
          [field.warningClip(),'最后五秒！',.87];
        const source=speechNode(buffer,ctx.currentTime+.02,level);
        audition={source};
        source.onended=()=>{if(audition?.source===source)stopPreview()};
        return label
      }
      const local=which==='self',mix=footMix(local);
      if(!mix.volume)return '当前脚步音量为零';
      if(!local&&!ctx.createStereoPanner)return '此设备不支持立体声定位';
      const footsteps=[],side=local?fx:pan(fx,which==='left'?-.87:.87);
      const tone=filter(side,'lowpass',mix.cutoff,-1);
      const volume=mix.volume*(local?1:.65);
      for(let i=0;i<2;i++){
        const t=ctx.currentTime+.075+i*.32,rate=.91+.055*i;
        footsteps.push(note(tone,'boot'+i,t,mix.sole*volume,rate),
          note(tone,'bootDry'+i,t+.012,mix.surface*volume,rate))
      }
      audition={footsteps};
      footsteps.at(-1).addEventListener('ended',()=>{
        tone.disconnect();if(!local)side.disconnect();
        if(audition?.footsteps===footsteps){audition=null;$('#audition')?.replaceChildren('试听已结束')}
      },{once:true});
      return local?'自己脚步':which==='left'?'左侧脚步':'右侧脚步'
    }catch{stopPreview();return '无法试听，请检查浏览器音频权限'}
  }
  window.Sound = {...field,warm,preview,stopPreview,audition:()=>!!audition,visibility,stats:()=>({...field.stats(),mix:{level:mixLevel,remix:!!actionSource,ready:!!actionBuffer,clarity:targets.get(clarity?.gain)?.value||0,lobby:targets.get(lobbyGain?.gain)?.value||0,wind:targets.get(wind?.level)?.value||0,rain:targets.get(rain8?.level)?.value||0,voices:talking.size,local:soundtrack.running()},pending:pending.size,buffers:Object.keys(bank).length}),quiet,weather,portNodes:()=>rain8?9+clips.size:0,hush,speak,unlock,set,tick,cue,exertion};
})();
