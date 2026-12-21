// Local geometry batches share buffers across rounds. No use of the city's static bake.
const portArt=(()=>{
  const cache=new Map(),opaque=new T.MeshStandardMaterial({vertexColors:true,roughness:.64,metalness:.24});
  const light=new T.MeshBasicMaterial({vertexColors:true});
  const pane=new T.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.43,shininess:97,depthWrite:false});
  // Object-space paint grain stays attached to the vehicle. Use existing offline
  // texture atlases and a bevel over the last few millimetres of each panel.
  const film={value:0},clock={value:0};
  opaque.onBeforeCompile=shader=>{
    shader.uniforms.wearB=environment.lit.uniforms.wearB;
    shader.uniforms.enamel=environment.lit.uniforms.dust;
    shader.uniforms.seamMap=environment.lit.uniforms.hull;
    shader.uniforms.film=film;
    shader.vertexShader='attribute vec3 panel8; varying vec3 stamp8,part8;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n stamp8=position;part8=panel8;');
    shader.fragmentShader='uniform sampler2D enamel,seamMap,wearB; uniform float film; varying vec3 stamp8,part8;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 tile8=vec2(stamp8.x+.71*stamp8.z,stamp8.y+.36*stamp8.z);
      float flake8=texture2D(enamel,tile8*.64).r;
      float rub8=texture2D(seamMap,tile8*.24).r;
      bool timber8=vColor.r>.22&&vColor.r<.72&&vColor.g>.082&&vColor.b<.19&&vColor.g>2.*vColor.b&&vColor.r<3.48*vColor.g;
      bool rubber8=max(max(vColor.r,vColor.g),vColor.b)<.041;
      vec3 wash8=texture2D(wearB,tile8*(timber8?vec2(.67,.37):vec2(.44))).rgb;
      float seam8=(1.-smoothstep(.001,.008,min(part8.x,part8.y)))*part8.z;
      diffuseColor.rgb*=clamp(.17+1.43*flake8+.57*rub8,.23,1.47)*(.62+.38*smoothstep(.12,1.12,stamp8.y));
      if(timber8)diffuseColor.rgb*=.11+wash8.g*1.75;
      else if(!rubber8)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.196,.063,.019),smoothstep(.64,.84,wash8.b)*smoothstep(.44,.59,flake8)*.62);
      diffuseColor.rgb+=seam8*(.04+.14*flake8)+vec3(.12,.09,.075)*smoothstep(.59,.74,flake8);
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=rubber8?.92:timber8?.81:clamp(.46+.59*(flake8-.4)+.26*(wash8.r-.5)-film*.15,.21,.88);
    `).replace('#include <metalnessmap_fragment>',`
      #include <metalnessmap_fragment>
      metalnessFactor=rubber8||timber8?.015:.42;
    `)
  };
  pane.onBeforeCompile=shader=>{
    shader.uniforms.film=film;shader.uniforms.clock8=clock;
    shader.vertexShader='varying vec3 glass8;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n glass8=position;');
    shader.fragmentShader='varying vec3 glass8;uniform float film,clock8;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 uv8=glass8.xy*vec2(68.,43.);
      uv8.y+=clock8*.86*sin(floor(uv8.x)*.487);
      float rand8=fract(87.21*sin(dot(floor(uv8),vec2(51.62,31.63))));
      float dew8=(1.-smoothstep(.12,.24,length(fract(uv8)-.5)))*step(.65,rand8)*film;
      float edge=1.-abs(dot(normalize(vViewPosition),normalize(vNormal)));
      diffuseColor.a=.22+.51*dew8+.33*edge*edge;
      diffuseColor.rgb+=vec3(.22,.39,.55)*edge;
      diffuseColor.rgb+=.52*dew8;
    `)
  };
  const cube=new T.BoxGeometry(),rounds=new Map();
  function batch(key,build,material=opaque,indexed=material===opaque){
    if(!cache.has(key)){
      const P=[],N=[],C=[],B=[],indices=[],point=new V(),axis=new V(),tint=new T.Color(),m=new T.Matrix4();
      function part(x,y,z,w,h,d,color,rx=0,ry=0,rz=0,n=0){
        if(n&&!rounds.has(n))rounds.set(n,new T.CylinderGeometry(.5,.5,1,n));
        const g=n?rounds.get(n):cube;
        m.makeRotationFromEuler(new T.Euler(rx,ry,rz));tint.set(color);
        const scale=new V(w,h,d);
        // Static sector meshes own their index buffers. Share vertices
        // only within the same source primitive, preserving UV/normal seams.
        if(indexed){
          const start=P.length/3;
          for(const k of g.index.array)indices.push(start+k)
        }
        const count=indexed?g.attributes.position.count:g.index.count;
        for(let i=0;i<count;i++){
          const k=indexed?i:g.index.array[i];
          axis.fromBufferAttribute(g.attributes.normal,k);
          const uv=g.attributes.uv;
          B.push(uv.getX(k)*(axis.x?d:w),uv.getY(k)*(axis.y?d:h),n?0:1);
          point.fromBufferAttribute(g.attributes.position,k).multiply(scale).applyMatrix4(m);
          axis.fromBufferAttribute(g.attributes.normal,k).transformDirection(m);
          P.push(point.x+x,point.y+y,point.z+z);N.push(axis.x,axis.y,axis.z);C.push(tint.r,tint.g,tint.b)
        }
      }
      build(part);
      const geo=new T.BufferGeometry();
      for(const [a,v] of [['position',P],['normal',N],['color',C],['panel8',B]])geo.setAttribute(a,new T.Float32BufferAttribute(v,3));
      if(indexed)geo.setIndex(indices);
      cache.set(key,geo)
    }
    const mesh=new T.Mesh(cache.get(key),material);
    if(material===opaque)mesh.layers.enable(1);
    return mesh
  }
  return {forget:key=>cache.delete(key),batch,light,pane,film,clock}
})();

// Shape ownership is symmetric: register / reindex / remove. Keep old bins clean,
// including when the driver has crossed more than one grid boundary.
const portIndex=(()=>{
  const revisions=new Map();
  function unlink(b){
    for(const key of b.keys8||[]){
      const list=bins.get(key),i=list.indexOf(b);
      if(i>=0)list.splice(i,1)
    }
    b.keys8=null
  }
  function invalidate(b){
    for(const k of b.keys8||[])revisions.set(k,(revisions.get(k)||0)+1)
  }
  function put(b){
    if(!b.keys8)walls.push(b);
    const x0=floor((b.x-b.w-4)/8),x1=floor((b.x+b.w+4)/8),z0=floor((b.z-b.d-4)/8),z1=floor((b.z+b.d+4)/8);
    if(b.x0===x0&&b.x1===x1&&b.z0===z0&&b.z1===z1&&b.keys8)return;
    invalidate(b);unlink(b);Object.assign(b,{x0,x1,z0,z1,keys8:[]});
    indexBox(b);
    for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++)b.keys8.push(x+1024*z);
    invalidate(b)
  }
  function remove(b){
    invalidate(b);unlink(b);
    const i=walls.indexOf(b);if(i>=0)walls.splice(i,1)
  }
  return {revisions,invalidate,put,remove}
})();

const portDamage=(()=>{
  const labels=['玻璃','木材','围栏','灯箱','油桶'];
  const materials=['glass','wood','steel','steel','steel'];
  const list=[],events=[],boxes=[],lamps=[],blasts=[];
  const {batch,light,pane}=portArt;
  let root,glow,beacons;
  // Ground-level service bays. Separate low glass, planks and heavy pallets.
  // Place road barriers across a lane with a bypass on one side.
  const points=[
    [0,-26,7],[1,-22,5],[2,-24,-5],[3,-27,-7],[4,-26,-12],[1,-24,1,1],
    [0,31,3,1],[1,33,-5],[2,40,-7],[3,46,-5],[4,51,1],
    [0,-8,-28],[1,-13,-29],[2,-20,-40],[3,-25,-40],[4,-33,-40],
    [0,10,-56,1],[1,6,-56,1],[2,19,-51],[3,24,-55],[4,25,-53],
    [0,35,-73],[1,46,-70],[2,40,-63],[3,37,-66],[4,48,-65],
    [0,-35,-90,1],[1,-44,-89],[2,-20,-101],[3,-24,-111],[4,-20,-118],
    [0,0,-122],[1,9,-121],[2,19,-117],[3,22,-112],[4,24,-115],
    [1,-15,20,1],[0,8,21],[3,14,21],[4,26,21],[2,33,19],
    [1,-53,-29],[0,-52,-35],[3,-55,-28],[4,-54,-31],[2,-55,-48],
    [4,-18.6,-118]
  ];
  function model(o){
    const k=o.type,a=o.alt,tag='break'+k+Number(a),w=o.width,h=o.height;
    const g=o.group=new T.Group();g.position.set(o.x,0,o.z);root.add(g);
    const steel8=0x42535b,edge8=0xb4b4a4;
    if(k===0||k===2)g.add(batch(tag+'frame',b=>{
      for(const d of [-1,1]){
        b(d*(w/2+.06),h*.5,0,.12,h+.08,.2,steel8);
        b(d*(w/2+.06),.09,0,.28,.18,.32,edge8);
        for(let i=0;i<3;i++)b(d*(w/2+.06),1.05+i*.22,0,.13,.1,.218,0xffb535)
      }
      if(!k){
        b(0,h+.065,0,w+.18,.13,.24,steel8);
        b(0,o.lo*.5,0,w,o.lo,.22,0x51616a);
        b(0,o.lo-.035,0,w,.065,.31,edge8);
        for(let i=-3;i<=3;i++)b(i*.26,o.lo*.5,0,.033,o.lo,.235,0x313e46)
      }
    }));
    o.solid=batch(tag,b=>{
      if(!k){
        b(0,(o.lo+h)/2,0,w,h-o.lo,.044,0x73c9df);
        for(let i=0;i<2;i++)b(-.47+i*.1,(o.lo+h)/2,0,.025,h-o.lo,.047,0xb1e9ff,0,0,-.29)
      }else if(k===1){
        const d=a?.13:.98;
        for(let i=0;i<7;i++)b(w*(i-3)/7,h/2,0,w/7-.009,h,d,[0x986139,0xbe894e,0x976b42][i%3]);
        for(const y of [.1,h-.1])b(0,y,0,w,.157,d+.11,0xd3a76e);
        for(const r of [-1,1]){
          b(r*w*.33,h/2,0,.058,h+.02,d+.12,steel8);
          for(const y of [.12,h-.12])b(r*w*.33,y,0,.034,.034,d+.135,edge8)
        }
        b(0,h*.54,0,w*1.13,.109,d+.04,0x855435,0,0,.46);
        // Shipping stencils are children of the destructible solid.
        for(const s of [-1,1]){
          b(0,h*.758,s*(d*.5+.023),.64,.216,.047,0xc9b183);
          for(let n=0;n<9;n++)b(-.23+.056*n,h*.764,s*(d*.5+.052),n%3?.014:.038,.124,.017,slate);
          for(const j of [-1,1])b(j*w*.27,h*.32,s*(d*.5+.015),.146,.18,.048,0xefce76,0,0,.78)
        }
      }else if(k===2){
        for(let i=0;i<15;i++)b((i-7)*w/15,h/2,0,w/15-.014,h,.076,i%2?0x42727a:0x365862);
        for(let y of [.23,1.18,h-.095])b(0,y,0,w,.135,.162,edge8);
        for(let i=-5;i<=5;i++)b(i*.225,1.18,0,.117,.158,.176,i%2?0xe7802b:slate,0,0,-.37)
      }else if(k===3){
        b(0,1.28,0,.15,2.56,.16,steel8);b(0,.67,0,.48,1.17,.4,0x236175);
        b(0,2.5,0,1.08,.28,.39,slate);
        for(let i=0;i<6;i++)b(0,.76+i*.055,0,.34,.027,.42,slate);
        b(0,.48,0,.21,.21,.41,yellow,0,0,PI/4)
      }else{
        b(0,.6,0,.89,1.19,.89,0xb03116,0,0,0,18);
        for(const y of [.05,.36,.85,1.17])b(0,y,0,.926,.055,.926,slate,0,0,0,18);
        b(0,.62,0,.9,.37,.9,0xe47212,0,0,0,18);
        b(0,.62,0,.27,.27,.92,0xffdf80,0,0,PI/4);
        b(0,.62,0,.14,.14,.934,slate,0,0,PI/4);
        b(.22,1.21,0,.155,.071,.155,slate,0,0,0,10)
      }
    },k===0?pane:undefined);g.add(o.solid);
    o.damage=batch(tag+'crack',b=>{
      for(let i=0;i<9;i++){
        const t=i*.7;
        b(.19*cos(t),o.lo+(h-o.lo)*.53+.19*sin(t),0,.39,.017,o.depth+.012,k===0?0xecfcff:0x32241c,0,0,t)
      }
    });g.add(o.damage);
    o.ruin=batch(tag+'ruin',b=>{
      if(k===2)b(0,.022,.55,w,.034,1.31,0x404e56);
      for(let i=0;i<9;i++)b(.54*cos(i*4),.036,sin(i)*.32,k===0?.085:.35,.046,.083,k===0?0x86c7e1:k===1?0x895332:slate,0,i);
      if(k===4)b(0,.018,0,1.7,.029,1.7,0x1e1a18,0,0,0,16)
    });g.add(o.ruin);
    if(k>=3){
      o.lamp=batch(tag+'bulb',b=>k===3?b(0,2.46,0,.93,.212,.42,0xffe3a1):b(0,.62,0,.93,.084,.93,0xff3504,0,0,0,16),light);
      g.add(o.lamp);
      if(k===3){
        g.add(batch('backup',b=>b(0,.075,0,.51,.082,.44,0x20d8dc),light));lamps.push(o)
      }
    }
  }
  function sync(o){
    const dead=o.state===2;
    o.solid.visible=!dead;o.damage.visible=o.state===1;o.ruin.visible=dead;
    o.box.off=dead;
    if(o.lamp)o.lamp.visible=o.type===3?!dead&&!unpowered():!dead&&o.state===1
  }
  function add([type,x,z,flag=0],i){
    const alt=!!flag,width=[2,alt?1.98:1.33,2.64,.5,.9][type],depth=[.05,alt?.23:1.09,.17,.44,.9][type];
    const lo=!type?(alt?1.38:.79):0,height=[2.65,alt?1.68:1.17,1.81,2.68,1.22][type];
    const hp=[26,alt?43:105,77,39,55][type];
    const o={id:'P'+i,type,x,z,alt,lo,width,height,depth,material:materials[type],floor:0,hp,max:hp,state:0,pos:new V(x,(lo+height)/2,z)};
    function solid(x,w,lo,h,d,part=null){
      const b={x,z,w,d,lo,h,part,material:o.material,dynamic:!!part};
      portIndex.put(b);boxes.push(b);return b
    }
    o.box=solid(x,width/2,lo,height,depth/2,o);
    if(type===0||type===2){
      for(const sign of [-1,1])solid(x+sign*(width/2+.06),.06,0,height,.1);
      if(!type){solid(x,width/2,0,lo,.11);solid(x,width/2,height,height+.13,.12)}
    }
    list.push(o);model(o);sync(o)
  }
  function clear(){
    if(root){root.removeFromParent();root=null;navVersion++}
    boxes.forEach(portIndex.remove);list.length=boxes.length=events.length=lamps.length=blasts.length=0
  }
  function reset(){
    clear();if(s.lab&&!s.lab.yard)return;
    root=new T.Group();scene.add(root);
    if(s.match)s.match.world.parts.forEach(add);
    else if(s.team)[[1,-21,-12],[1,21,-12],[1,-22,12],[1,22,12]].forEach(add);
    else points.forEach(add);
    if(s.lab)for(let j=0;j<3;j++){
      const i=list.length;add([1,-33+j*2,19],i);
      const o=list[i];o.state=j;o.hp=j?[0,51,0][j]:o.max;sync(o)
    }
    if(!s.team&&!s.match){
      beacons=batch('apron8',b=>{
        for(const r of [-1,1])for(let z=-16;z<=20;z+=6){
          b(r*8.45,.062,z,.175,.099,.34,r<0?0x3bebfb:0xff973d)
        }
      },light);root.add(beacons)
    }
    glow||=new T.PointLight(0xffcd7a,12,8,2);root.add(glow);
    navVersion++
  }
  function record(id,type,at,cause,actor){
    if(!s.run||s.freeze||events.some(q=>q.id===id))return;
    events.push({run:s.run.id,id,cause,actor,time:round(s.time*1000),type});
    s.run.port.breaks[type]++;s.run.port.sources[['shot','ram','chain','environment'].indexOf(cause)]++;
    if(events.length<=24)sortie.trace(6,at)
  }
  function shatter(o,cause,actor){
    if(o.state===2)return;
    o.state=2;sync(o);navVersion++;portIndex.invalidate(o.box);
    record(o.id,o.type,o.pos,cause,actor);
    if(effects.length<160)splinters(o.pos,[0xacf0fb,0xb26b3f,0x95a8aa,0xffde42,0x443633][o.type],9,4);
    Sound.spot('break',o.pos,['glass','wood8','shunt','rattle','shunt'][o.type],.73);
    groundNoise(o.pos,21)
  }
  function hit(o,damage,cause='shot',actor='player',depth=0){
    if(!o||o.state===2||o.fuse)return;
    o.hp=max(0,o.hp-damage);o.state=1;sync(o);
    if(o.hp)Sound.spot('debris',o.pos,['glass','wood8','rattle','rattle','shunt'][o.type],.35,1.3);groundNoise(o.pos,14);
    if(!o.hp){
      if(o.type===4){
        o.fuse=s.time+.81;blasts.push({o,cause,actor,depth});
        if(range(p.pos,o.pos)<8)notice('燃料泄漏 · 立即远离！',.82)
      }else shatter(o,cause,actor)
    }
  }
  function blast(at,radius,force,actor,depth){
    const power=to=>{
      const d=at.distanceTo(to);
      if(abs(at.y-to.y)>3.15||d>=radius)return 0;
      const h=materialHit(at,to.clone().sub(at).normalize(),d);
      if(h&&!(h.wall.part?.pos===to||h.wall.car?.center===to))return 0;
      return force*(1-d/radius)
    };
    for(const o of list)if(o.state!==2&&depth<3){
      const n=power(o.pos);if(n>0)hit(o,n,depth?'chain':'environment',actor,depth+1)
    }
    for(const v of fleet.cars){const n=power(v.center);if(n)fleet.hurtCar(v,n)}
    if(!depth)return; // original grenade handler applies its own personnel damage
    const n=power(p.eye);if(n)hurt(n*.74,at,'爆炸');
    for(const e of enemies.slice()){
      const v=power(e.pos);if(!v||e.dummy||e.safe)continue;
      strike(e,v,false,true,null,actor==='player'?'blast':'world')
    }
  }
  function tick(){
    for(let i=0,n=0;i<blasts.length&&n<2;){
      const {o,cause,actor,depth}=blasts[i];
      o.lamp.visible=sin(s.time*26)>0;
      if(s.time<o.fuse){i++;continue}
      blasts.splice(i,1);n++;shatter(o,cause,actor);
      nova(o.pos,0xff6e21,2.4,.5);Sound.cue('grenade',pan(o.pos));blast(o.pos,6.4,175,actor,depth+1)
    }
  }
  const lit=at=>!unpowered()&&lamps.some(o=>o.state!==2&&at.distanceToSquared(o.pos)<43&&lineOfFire(at,new V(o.x,2.55,o.z+.32)));
  function draw(){
    if(!root)return;
    portArt.film.value=s.climate.wet;portArt.clock.value=s.time;
    let near=Infinity;
    for(const o of list){
      o.group.visible=range(o.pos,camera.position)<(s.climate.fog>.7?43:75);
      if(o.type!==3)continue;
      sync(o);
      const d=range(o.pos,camera.position);
      if(d<near&&o.lamp.visible){near=d;glow.position.set(o.x,2.47,o.z+.41)}
    }
    if(beacons)beacons.visible=s.climate.night>.12||s.climate.rain>.35;
    const spot=environment.lit.uniforms.service8.value;
    if(near<18)spot.copy(glow.position);else spot.set(0,-100,0);
    // Removing the last point light makes Three link another variant of
    // every lit material when we cross the service light radius.
    // Keep one slot on maps with lamps. Outside its range it contributes zero.
    glow.visible=lamps.length>0;
    glow.intensity=near<18?3+13*s.climate.night:0
  }
  function impact(b,n,at,actor){
    if(b.part)hit(b.part,n,'shot',actor);
    if(b.car)fleet.hurtCar(b.car,n,at,b.glass,actor)
  }
  return {impact,list,obstacles:boxes,events,labels,reset,clear,hit,tick,draw,record,blast,lit}
})();
