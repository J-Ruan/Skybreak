// Only the fixed simulation clock changes visibility, grip, storm timing and receipts.
// Independent streams: a scalar hash per namespace, no Math.random or lootRoll.
function portRand(seed,i){
  let n=Math.imul(seed^i,0x45d9f3b);
  n=Math.imul(n^(n>>>16),0x45d9f3b);
  return ((n^(n>>>16))>>>0)/4294967296
}
const climate=(()=>{
  const skies=['晴','阴','暴雨','雷暴','浓雾'],times=['白昼','黄昏','夜间'];
  const presets=[[0,0],[0,1],[0,2],[1,0],[1,4],[2,4],[2,0],[2,3],[2,2],[0,4],[1,1]];
  const names=presets.map(([t,w])=>times[t]+' · '+skies[w]);
  const sequences=[[0,1,2],[3,4,5],[7,8,6]];
  const titles=['阵线过港 · 湿地制动变长','海雾入夜 · 远距识别下降','夜雷渐息 · 开灯易暴露'];
  const trend=seed=>floor(portRand(seed,8123)*3);
  const label=i=>i<names.length?names[i]:titles[i-names.length];
  const options=()=>[...names,...titles].map((a,i)=>'<option value="'+i+'">'+a+'</option>').join('');
  function sample(id){
    const [t,w]=presets[id];
    return {time:t,rain:w===2?.9:w===3?1:0,fog:w===4?1:w===2||w===3?.39:w===1?.12:0,
      cloud:[0,.78,.94,1,.66][w],day:[1,.68,.15][t],wind:[.11,.3,.76,1,.17][w],storm:w===3?1:0}
  }
  function reset(seed,choice){
    const classic=s.mode==='classic';
    const ids=classic?(s.advance?[3,10,2,4,7]:[3,1,9,2,6]):s.team?[3]:s.lab&&!s.lab.yard?[0]:
      choice>=0&&choice<names.length?[choice]:sequences[choice>=names.length?choice-names.length:trend(seed)];
    s.climate={seed,ids,index:-1,classic,start:s.time,flash:0,thunder:Infinity,next:s.time+3,indoor:0,wet:0};
    step(0)
  }
  function roof(at){
    if(at.y<-.15)return true;
    return nearby(at).some(b=>!b.off&&!b.car&&b.lo>at.y+.01&&overlaps(b,at,0))
  }
  // The same shallow patches drive the shader, low splashes and the local rain bed.
  const pool=(x,z)=>sin(x*1.34+z*.27)+sin(z*1.81-x*.36)>1.16;
  function drops(c){
    if(c.rain<.1||s.time<(c.dropAt||0))return;
    const i=floor(s.time*100);
    c.dropAt=s.time+.094+portRand(313,i)*.15;
    const x=p.pos.x+portRand(127,i)*3-1.5,z=p.pos.z+portRand(733,i)*3-1.5;
    let top=0,metal=false;
    for(const b of nearby({x,z}))if(!b.off&&b.h>top&&abs(x-b.x)<b.w&&abs(z-b.z)<b.d){
      top=b.h;metal=!!b.car||b.material==='steel'||b.weigh
    }
    const id=metal?'plink8':!top&&c.wet>.5&&pool(x,z)?'plop8':'drop8';
    Sound.weather(id,c.rain*(1-.82*c.indoor)*(s.msgT||s.callTime?.022:.053),.76+.51*portRand(513,i))
  }
  function step(dt){
    const c=s.climate;
    const t=s.time-c.start,idx=min(c.ids.length-1,c.classic?max(0,s.wave-1):floor((t+.00001)/(s.mode==='royale'?172:24)));
    if(c.index!==idx){
      c.transition=s.time;c.from=c.index<0?null:{...c.values};
      c.index=idx;c.id=c.ids[idx];c.target=sample(c.id);
      const log=s.run.port;
      if(!idx)c.wet=c.target.rain;
      if(log.weather.length<12)log.weather.push([c.id,round(s.time*1000)]);
      if(idx){sortie.trace(5);notice('天气转为 '+names[c.id])}
    }
    const f=clamp((s.time-c.transition)/11),k=f*f*(3-2*f);
    c.values||={};
    for(const key in c.target)c.values[key]=c[key]=mix(c.from?.[key]??c.target[key],c.target[key],k);
    c.wet=clamp(c.wet+dt*(c.rain*.09-(1-c.rain)*.015));
    c.indoor=damp(c.indoor,roof(p.eye)||s.driver?.kind===1?1:0,5,dt);
    c.night=clamp((c.time-1));c.noise=c.rain*(1-c.indoor*.82);
    c.visibility=(1-.5*c.fog-.067*c.rain)*(1-.24*c.night);
    c.gust=c.wind*(.85+.15*sin(s.time*.83));
    drops(c);
    c.flash=max(0,c.flash-2.8*dt);
    if(c.storm>.7&&s.time>=c.next){
      const n=portRand(c.seed,4701+floor(s.time));
      c.next=s.time+9+n*8;c.thunder=s.time+.52+n*2.25;
      c.flash=pref.flash==='off'?0:pref.flash==='strong'&&!pref.reduced?1:.29
    }
    if(s.time>=c.thunder){Sound.weather('thunder',1-.55*c.indoor);c.thunder=Infinity}
  }
  function sight(from,to,base=51){
    const c=s.climate;
    if(!c||s.team||s.lab&&!s.lab.yard)return base;
    const lamps=c.night&&portDamage.lit(to);
    const inside=indoors(from)&&indoors(to)&&range(from,to)<24;
    const beam=(to===p.eye||to===p.pos)&&(s.driver?.lights||railOn()==='lamp');
    return base*min(1,(inside?mix(c.visibility,1,.66):c.visibility)+(lamps?.14:0)+(beam?.22:0))
  }
  function paint(){
    const c=s.climate,lit=environment.lit,u=lit.uniforms;
    const fog=c.fog*(1-.49*c.indoor),night=c.night,cloud=c.cloud;
    lit.axis.set(-.58,.44+.52*clamp(1-c.time)-.24*night,-.81).normalize();
    lit.sun.position.copy(lit.axis);lit.sun.intensity=3.35*(.1+.9*c.day)*(1-.85*cloud)+c.flash*1.9;
    lit.sun.color.set(0xffd49f).lerp(new T.Color(0xc6e1ff),max(cloud,abs(c.time-1)));
    // c.indoor already follows a 100 Hz damped response. Keep the
    // weather and gameplay exposure independent of the render cadence.
    const outage=s.raid?.tide?.events.find(e=>e.id===2&&!e.over);
    const gain=(1+c.indoor*(.13+.08*night))*(outage?1-.54*clamp(1-range(p.pos,outage.pos)/22):1);
    u.exposureB.value=gain;
    lit.hemi.intensity=(1.38+.41*cloud-.64*night+c.flash*.77)*gain;
    lit.hemi.groundColor.set(0x826b55).lerp(new T.Color(0x414e65),night);
    lit.sun.color.lerp(new T.Color(0xffeac7),.54*clamp(1-c.time)*(1-cloud));
    lit.hemi.color.set(0xc0dfff).lerp(new T.Color(0x82b4de),night);
    scene.fog.density=s.mode==='royale'?.0023+fog*.013+c.rain*.001:.009+fog*.051+c.rain*.003;
    scene.fog.color.set(0x9baab2).lerp(new T.Color(0x23364d),night);
    u.frontWeather.value.set(cloud,fog,night,c.flash);
    u.rainFilm.value=c.wet;u.noon.value=clamp(1-c.time);
    u.cabin.value=c.indoor;
    const v=s.driver;
    if(v?.lights){
      const at=fleet.transform(v,0,-v.d,.8);
      u.beam8.value.set(at.x,at.z,v.sn,-v.c);u.lampAxis.value.set(0,0,0)
    }else u.beam8.value.set(0,0,0,0);
    const plates=s.match?.world.plates||(!s.match&&lit.plates);
    if(plates)plates.material.color.setRGB(.72-.37*night,.75-.34*night,.74-.29*night);
    vfx.spray(c);
    rain(c)
  }
  // Cache the columns, not their heights. A moving roof or door can change a height
  // inside the same cell. Test the whole wind-slanted segment against the footprint.
  let lines,arr;
  const binsRain=new Map();
  function rain(c){
    if(!lines){
      arr=new Float32Array(1800*6);
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.BufferAttribute(arr,3).setUsage(T.DynamicDrawUsage));
      lines=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xd1edff,transparent:true,depthWrite:false}));
      lines.frustumCulled=false;scene.add(lines)
    }
    if(lines.parent!==scene)scene.add(lines);
    lines.visible=c.rain>.01;
    if(!lines.visible)return;
    const n=pref.quality==='low'?640:1740,t=s.time,eye=camera.position;
    lines.material.opacity=c.rain*(.32-.12*c.indoor-.071*c.night);
    if(binsRain.size>540)binsRain.clear();
    let j=0;
    for(let i=0;i<n;i++){
      const x=eye.x+((portRand(713,i)*20+t*c.gust*3.5)%20-10),
        z=eye.z+portRand(917,i)*20-10,y=eye.y+8-(portRand(316,i)*11+17*t)%11;
      if(y<0)continue;
      const key=cellId(x,z);
      let list=binsRain.get(key);
      if(!list){list=nearby({x,z});binsRain.set(key,list)}
      let top=0,steel=false;
      for(const b of list)if(!b.off&&b.h>top&&abs(x-b.x)<b.w+.105&&abs(z-b.z)<b.d+.035){
        top=b.h;steel=!!b.car||b.material==='steel'
      }
      if(y<top)continue;
      const len=.24+.26*portRand(111,i);
      arr[j++]=x;arr[j++]=y;arr[j++]=z;
      if(y-top<len){
        const water=!top&&c.wet>.5&&pool(x,z);
        arr[j-2]=top+.026;arr[j++]=x+(water?.2:.078)*sin(i*3);
        arr[j++]=top+(water?.03:steel?.13:.08);arr[j++]=z+.06*cos(i)
      }else{arr[j++]=x+len*.21*c.gust;arr[j++]=y-len;arr[j++]=z+.023}
    }
    lines.geometry.setDrawRange(0,j/3);lines.geometry.attributes.position.needsUpdate=true
  }
  function clear(){vfx?.detach();environment?.lit?.contacts.clear();binsRain.clear();if(lines)lines.visible=false;lines?.removeFromParent();s.climate=null}
  return {label,names,options,trend,titles,reset,step,sight,paint,clear,roof,sequences}
})();
