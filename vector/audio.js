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
  let ctx, master, fx, score, drum, low, mid, high, wide, left, right;
  let fxLevel = .78, musicLevel = .66, active = false;
  let wind, rush, danger, nextBeat = 0, nextFoot = 0, foot = 0;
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
  function glide(param, v, duration = .035) {
    param.setTargetAtTime(v, ctx.currentTime, duration);
  }
  // Reusable mono buffers keep even a crowd of effects independent of render FPS.
  function make(id, duration, voice) {
    const size = Math.ceil(sr * duration);
    const b = bank[id] = ctx.createBuffer(1, size, sr);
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
  function effects() {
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
  function note(out, id, at, level, rate = 1, length = 0) {
    const src = ctx.createBufferSource();
    src.buffer = bank[id];
    src.playbackRate.value = rate;
    const env = gain(out, level);
    src.connect(env);
    src.start(at);
    if (length) {
      const end = at + min(length, src.buffer.duration/rate);
      env.gain.setValueAtTime(level, end - min(length*.32, .097));
      env.gain.linearRampToValueAtTime(0, end);
      src.stop(end);
    }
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
  function unlock() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) {
      ctx = new AC();
      master = ctx.createDynamicsCompressor();
      master.knee.value = 10;
      master.threshold.value = -12;
      master.ratio.value = 5;
      master.attack.value = .003;
      master.release.value = .15;
      master.connect(gain(ctx.destination,.86));
      fx = gain(master,fxLevel);
      const cloud = filter(fx,'lowpass',6250);
      for (let i=0;i<=12;i++) space.push(pan(cloud,(i-6)*.147));
      score = gain(master,0);
      drum = filter(score,'lowpass',8650);
      low = filter(score,'lowpass',1450);
      mid = pan(filter(score,'lowpass',4200),-.14);
      high = pan(score,.23);
      left = pan(score,-.49);
      right = pan(score,.51);
      wide = filter(mid,'lowpass',4850);
      const delay = ctx.createDelay(.6);
      delay.delayTime.value = step*3;
      wide.connect(delay);
      delay.connect(filter(gain(right,.24),'lowpass',2900));
      instruments(); effects();
      wind = breeze(485,.63,1);
      rush = breeze(718,.87,.763);
      danger = gain(fx,0);
    }
    if (ctx.state !== 'running') ctx.resume().catch(()=>{});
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
  function set(f, m) {
    fxLevel = unit(f);
    musicLevel = unit(m);
    if (!ctx) return;
    glide(fx.gain, fxLevel,.018);
    glide(score.gain,active ? musicLevel : 0,.025);
  }
  function tick(dt, playing, wave, move, run, health) {
    if (!ctx) return;
    const now = ctx.currentTime;
    const w = max(1,min(5,floor(wave||1))), v = unit(move || 0);
    if (active !== !!playing || previousWave!==w) {
      if (playing) {
        if (w===1 && previousWave>1 || w===5 && previousWave!==5) position=0;
        transport = now+.03-position*step;
      }
      previousWave=w;
      active=!!playing;
      glide(score.gain,active ? musicLevel : 0,.035);
      if (!active) {
        glide(wind.level,0);
        glide(rush.level,0);
        glide(danger.gain,0);
      }
    }
    if (!active) return;
    // Schedule in the audio clock domain; drop missed beats after a long frame.
    position=max(position, Math.ceil((now-.028-transport)/step));
    while (transport+position*step<now+.19) {
      if (musicLevel>.0001) sequence(position,max(now+.002,transport+position*step),w);
      position++;
    }
    if (!fxLevel) return;
    glide(wind.level,.07+.024*sin(now*.84),.16);
    glide(wind.freq,410+107*sin(now*.47),.16);
    glide(rush.level,v*(run?.134:.072),.078);
    glide(rush.freq,690+420*v,.105);
    if (v>.28 && now>nextFoot) {
      note(space[foot?5:7],'step',now,run?.154:.133,foot?.88:1.08);
      foot^=1;
      nextFoot=now+(run?.248:.36)/max(.62,v);
    }
    const risk=unit((.37-health)/.25);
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
    burst:.111, kill:.071, empty:.161, land:.15, dash:.197, click:.041, shield:.111};
  function cue(id, direction=0) {
    if (!ctx || !fxLevel) return;
    const t=ctx.currentTime;
    if (t-last[id]<(cooldown[id]||.038)) return;
    last[id]=t;
    const bus=space[Math.round(6+6*max(-1,min(1,direction)))];
    const shot=(sample,volume,rate=1,delay=0,len=0)=>note(bus,sample,t+delay,volume,rate,len);
    const chime=(notes,vol=.18,gap=.068)=>{
      notes.forEach((m,i)=>shot('beacon',vol,440/660*2**((m-69)/12),gap*i));
    };
    switch(id){
      case 'click': chime([76],.105); break;
      case 'start': shot('sweep',.29);chime([62,69,74,77]);break;
      case 'wave': shot('halo',.27,.69);chime([62,69,74],.133);break;
      case 'clear': chime([69,72,77,81],.187,.091);break;
      case 'pulse': shot('pulse',.315,1+.047*random());break;
      case 'arc': shot('arc',.36);shot('blast',.225,.93);shot('halo',.139,.53,.033);break;
      case 'empty': shot('snap',.132,.68);break;
      case 'reload': shot('sweep',.237,1.24);chime([65,69,74],.106,.108);break;
      case 'switch': shot('up',.129,1.54);shot('snap',.144,1.52,.093);break;
      case 'dash': shot('sweep',.395,.94);shot('halo',.13,.74);break;
      case 'jump': shot('up',.21,.95);break;
      case 'land': shot('step',.32,.77);break;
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
  window.Sound = {unlock,set,tick,cue};
})();
