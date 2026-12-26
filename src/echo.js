// A device emits a simulation event once, independently of audio, captions and rendering.
// All cue state belongs to the mission. No timers, listeners or save data survive a run.
const echo=(()=>{
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function busy(includePad=true){
    return !!(input.fire||p.shot||p.pain||s.surge||s.banner||s.clear||includePad&&s.raid?.holding||
      s.raid?.left<15||s.lastDischarge&&s.time-s.lastDischarge.time<.8||
      shots.some(q=>q.pos.distanceToSquared(p.eye)<144)||
      devices.some(q=>q.kind==='grenade'&&q.obj.position.distanceToSquared(p.eye)<78))
  }
  function begin(m,q,investigate=true){
    if(m.linked)return;
    m.linked=true;
    const hot=busy()||enemies.some(e=>e.ai?.visible&&e.alert>.75&&range(e.pos,q.pos)<20);
    if(investigate&&!hot)groundAI.noise(q.pos,12,true);
    m.segment=-1;
    notice('终端在线 · 在同层 4 米内保持连通',2)
  }
  function pauseReason(q){
    if(s.driver||s.board)return '下车并站稳';
    if(!p.ground)return '落地后继续';
    if(abs(p.pos.y-q.floor)>=.7)return '返回 L2';
    if(range(p.pos,q.pos)>=4)return '回到 4 米内';
    return accessible(q,4)?'':'绕开遮挡'
  }
  function sample(m,q){
    const part=min(3,floor((m.download+1e-6)/3));
    if(m.segment===part)return;
    m.segment=part;
    if(!busy()&&!Sound.subtitle())Sound.spot('publicLoop',q.pos,'mooring',.22,1,null,32);
    if(part===1&&m.firstLook)m.voiceFrom=s.time+.18
  }
  function speak(m){
    if(m.voiceFrom==null||s.time<m.voiceFrom)return;
    const interrupted=busy()||m.failed||m.chapter===2&&(m.wait||!m.active);
    if(m.spoken){
      if(interrupted)Sound.stopRadio('echo');
      if(!Sound.subtitle('echo'))delete m.voiceFrom;
      return
    }
    if(s.time-m.voiceFrom>5.5){delete m.voiceFrom;return}
    if(interrupted||Sound.subtitle()||s.msgT||pouch.open)return;
    m.spoken=true;
    Sound.say('echo'+m.chapter,'echo',1)
  }
  function segments(ui,x,y,w,t,count,color){
    const width=w/count;
    for(let i=0;i<count;i++){
      ui.box(x+i*width,y,width-3,4,'#466170');
      const fill=clamp(t*count-i);
      if(fill>0)ui.box(x+i*width,y,(width-3)*fill,4,color)
    }
  }
  // Two faces share a single authored texture. Time only changes uniforms.
  function terminal(g,add){
    add(0,1.12,0,1.02,.62,.31,0x162734);
    add(0,1.45,0,1.08,.05,.38,0x374658);
    for(const side of [-1,1]){
      add(side*.506,1.12,0,.037,.61,.37,0x384a51);
      for(let k=0;k<3;k++)add(side*.508,.89+.055*k,0,.041,.02,.38,0xd48845)
    }
    const face=canvasMap(1024,560,a=>{
      const bg=a.createLinearGradient(0,0,0,560);
      bg.addColorStop(0,'#10364b');bg.addColorStop(1,'#05121e');
      a.fillStyle=bg;a.fillRect(0,0,1024,560);
      a.fillStyle='#0c222f';a.fillRect(0,0,1024,89);
      a.fillStyle='#c9f6f5';a.font='700 48px sans-serif';
      a.fillText('HX-17   /   L2',32,62);
      a.font='700 41px sans-serif';a.fillText('00 : 12',475,60);
      a.fillStyle='#99ffdf';a.fillText('RX   19',820,60);
      for(let j=0;j<2;j++){
        const y=197+j*214;
        a.fillStyle='#376073';
        for(let i=0;i<33;i++)a.fillRect(220+i*24,y-92,i%8?1:3,182);
        for(let k=-2;k<=2;k++)a.fillRect(220,y+k*40,768,1);
        a.fillStyle=a.strokeStyle=j?'#69ffe1':'#ffc371';
        a.font='900 60px sans-serif';a.fillText(j?'检修':'公开',36,y+12);
        a.font='bold 29px monospace';a.fillText(j?'CH / 02':'CH / 01',41,y+56);
        a.beginPath();a.lineWidth=7;a.lineJoin='round';
        for(let x=0;x<768;x++){
          const u=x%192,part=floor(x/192);
          const v=j?(u>22&&u<161?(22+part*15)*Math.sign(sin((u-22)*(.105+.025*part))):0):
            (11+64*exp(-u/64))*sin(.39*u);
          a.lineTo(220+x,y+v)
        }
        a.stroke()
      }
      for(let i=0;i<4;i++){a.fillStyle='#83f7dc';a.fillRect(220+192*i,520,183,12)}
    });
    const uniforms=g.userData.scope={screenMap:{value:face},progress:{value:0},paused:{value:0}};
    const mat=new T.ShaderMaterial({uniforms,toneMapped:false,
      vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec2 st;
        uniform sampler2D screenMap;
        uniform float progress,paused;
        void main(){
          vec3 col=texture2D(screenMap,st).rgb;
          float dx=st.x-(.21484375+.75*progress);
          if(st.y<.84&&st.x>.209){
            col*=1.-.90*smoothstep(.0,.004,dx);
            col+=mix(vec3(.68,1.,.96),vec3(1.,.3,.03),paused)*(1.-smoothstep(.002,.006,abs(dx)));
          }
          if(st.y>.84&&st.x>.77&&progress<1.)col=vec3(.005,.016,.028);
          gl_FragColor=vec4(col,1.);
          #include <colorspace_fragment>
        }`});
    const plane=new T.PlaneGeometry(.96,.525);
    for(const side of [-1,1]){
      const screen=new T.Mesh(plane,mat);
      screen.position.set(0,1.125,.18*side);screen.rotation.y=side<0?PI:0;g.add(screen)
    }
  }
  function harborBeacon(){
    const g=new T.Group(),steel=new T.MeshStandardMaterial({color:0x3a4f52,metalness:.35});
    function shaft(r1,r2,height,y,mat){
      const mesh=new T.Mesh(new T.CylinderGeometry(r1,r2,height,12),mat);
      mesh.position.y=y;g.add(mesh);return mesh
    }
    shaft(.17,.57,12.3,2.65,steel);
    shaft(.77,.46,.46,8.7,steel);
    g.userData.lens=shaft(.54,.54,1.1,9.45,new T.MeshBasicMaterial());
    shaft(.15,.83,.62,10.26,steel);
    const halo=canvasMap(96,96,a=>{
      const color=a.createRadialGradient(48,48,0,48,48,48);
      color.addColorStop(0,'#ffffff');color.addColorStop(.2,'#ffe2a8ab');color.addColorStop(1,'#ffae4100');
      a.fillStyle=color;a.fillRect(0,0,96,96)
    });
    const corona=g.userData.corona=new T.Sprite(new T.SpriteMaterial({map:halo,transparent:true,
      depthWrite:false,blending:T.AdditiveBlending}));
    corona.position.set(0,9.46,0);corona.scale.set(4.7,4.7,1);g.add(corona);
    g.position.set(-3,3.5,27);
    return g
  }
  const replying=m=>m.passed&&(pref.reduced||reduce.matches||s.time-m.arrived>=3||(s.time-m.arrived)%1<.48);
  function signal(g,m){
    const on=replying(m);
    g.userData.lens.material.color.set(on?0xfff5bd:0x3a4649);
    g.userData.corona.visible=on
  }
  function fixture(g,key){
    const box=new T.BoxGeometry();
    function lamp(x,y,z,w,h,d){
      const o=new T.Mesh(box,new T.MeshBasicMaterial());
      o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o
    }
    if(key==='chart'||key==='black'||key==='signal'){
      const chart=key==='chart';
      g.userData.strip=lamp(0,chart?1.397:.779,0,chart?.64:key==='signal'?.31:.43,.045,chart?.225:.18)
    }
    if(key==='truck'){
      g.userData.tail=[-1,1].map(side=>lamp(.39*side,.41,-.85,.23,.073,.047));
      g.userData.turn=[-1,1].map(side=>lamp(.487*side,1.054,-.63,.07,.071,.22));
      g.userData.relay=lamp(.42,1.68,-.79,.093,.11,.09)
    }
  }
  function paint(g,q,m){
    const d=g.userData;
    if(d.scope){
      d.scope.progress.value=m.download/12;d.scope.paused.value=+!!m.wait
    }
    if(d.strip){
      const lit=q.id==='black'?m.hxSeen:m.stage>=(q.id==='chart'?1:2);
      d.strip.material.color.set(lit?0xffda86:0x468087)
    }
    if(q===m.cart){
      const hit=s.time-m.hitAt<.55,stop=m.failed||m.wait||m.passed;
      const next=m.nodes[1]?.pos||m.nodes[0]?.pos;
      const turn=next?(next.x-q.pos.x)*cos(m.angle||0)-(next.z-q.pos.z)*sin(m.angle||0):0;
      d.tail.forEach((lamp,i)=>{
        lamp.material.color.set(hit?0xff6e3a:stop?0xff3222:0x5b1915);
        d.turn[i].material.color.set(!stop&&m.active&&turn*(2*i-1)>.12?0xffb533:0x65402a)
      });
      const reply=replying(m);
      d.relay.material.color.set(m.failed?0x322832:hit?0xff392a:m.passed?reply?0x96ffeb:0x124041:0xffc35c);
      if(m.passed){
        d.relay.scale.setScalar(reply?.15:.085)
      }else d.relay.scale.set(.093,.11,.09)
    }
  }
  return {begin,sample,speak,busy,pauseReason,segments,terminal,fixture,paint,harborBeacon,signal}
})();
