// Lens coating colour changes with view angle. Reticle stays on the HUD ray.
window.attachOptic=function(id,{g,sy},tools){
  if([2,8,12,13].includes(id))return;
  const {T,kit,canvas,label,mesh,ink,steel,smoke,dark,black,titan,silver,sand,brass,olive}=tools;
  const {PI,cos,sin}=Math,ax=[0,0,PI/2],up=[0,0,0];
  const {box,ring,band,bolt,finish}=kit(g);
  const sn=id===9||id===10,lit=id===3||id===7||id===4;
  const coat=id===3?sand:id===1?olive:id===9?titan:id===11?sand:smoke;
  const blackened=[0x272a2c,.64,.39,.46];
  const base=sn?.121:sy-.116;
  const radius=sn?.078:id===0?.059:id===11?.073:.067;
  const back=sn?.342:id===1?.194:id===11?.146:.092;
  function lens(r,z,front=false){
    const shade=new T.ShaderMaterial({
      transparent:true,depthWrite:false,uniforms:{darken:{value:sn?1:0}},
      vertexShader:`varying vec2 p;varying vec3 eye;
        void main(){p=uv*2.-1.;eye=normalize(cameraPosition-(modelMatrix*vec4(position,1.)).xyz);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 p; varying vec3 eye;uniform float darken;
      void main(){
        float r=length(p);
        vec2 q=p+eye.xy*1.7;
        float stripe=pow(max(0.,1.-abs(dot(q,vec2(.51,.86))-.43)),8.);
        float b=1.-smoothstep(0.,.64,length(q+vec2(.22,.46)));
        vec3 c=mix(vec3(.006,.03,.046),vec3(.086,.23,.28),smoothstep(-.3,1.,q.y));
        c+=stripe*vec3(.37,.29,.17)+b*vec3(.05,.004,.082);
        c+=vec3(.44,.25,.12)*smoothstep(.88,1.,r)*smoothstep(.1,.85,p.x+p.y);
        gl_FragColor=vec4(c,max(darken,clamp(.11+length(eye.xy)*1.44+r*r*r*.27,.13,.94)));
        #include <colorspace_fragment>
      }`
    });
    const obj=mesh(g,new T.CircleGeometry(r,48),shade,0,sy,z);
    if(front)obj.rotation.y=PI
  }
  const mark=(x,y,z,w,h,rot,text,sub)=>{
    const {ctx:c,map}=canvas(512,126);
    c.fillStyle='#cdcfc9';c.font='bold 70px monospace';c.fillText(text,1,62,498);
    c.font='bold 40px monospace';c.fillText(sub,2,113,504);
    label(g,x,y,z,w,h,rot,map)
  };
  const l=sn?.374:lit?.173:.146;
  box(0,base+.01,0,.157,.025,l,blackened,.005);
  for(const side of [-1,1]){
    box(side*.067,base,0,.034,.039,l,ink,.007);
    for(const z of [-l*.34,l*.34])bolt(side*.085,base+.005,z,.011);
  }
  if(lit){
    // Rectangular holographic window with a double-walled hood and keypad.
    const w=.095;
    box(0,sy-.091,.012,.202,.05,.195,ink,.009);
    for(let k of [-1,1]){
      box(k*w,sy-.012,.01,.018,.16,.125,coat,.007);
      box(k*.082,sy+.066,.01,.021,.047,.125,coat,.009,[0,0,k*.77]);
      box(k*.087,sy-.004,-.012,.011,.138,.073,black,.004);
      box(k*.088,sy-.036,.034,.009,.072,.056,blackened,.004);
      bolt(k*.105,sy-.043,.032,.012);
      ring(.036*k,sy-.086,.114,.019,.012,blackened);
      box(.036*k,sy-.086,.122,.017,.002,.001,silver,.0004);
      if(k>0)box(.036,sy-.086,.122,.002,.017,.001,silver,.0004)
    }
    box(0,sy+.082,.01,.151,.019,.125,coat,.006);
    box(0,sy+.071,.004,.146,.008,.071,ink);
    ring(-.108,sy-.012,-.021,.024,.018,titan,ax);
    bolt(-.118,sy-.012,-.021,.017);
    box(0,sy-.06,-.131,.151,.086,.115,blackened,.014);
    lens(.077,.025);
    mark(0,sy-.09,.111,.032,.009,[0,0,0],'H-01','REFLEX')
  }else{
    const front=sn?-.432:id===1?-.253:-back;
    const outer=radius+.019;
    const mid=sn?.052:outer;
    ring(0,sy,(front+back)/2,mid,back-front,blackened,undefined,36,mid-.009);
    for(const k of [-1,1]){
      const z=k*(sn?.134:.045);
      box(0,base+.04,z,.14,.057,.05,ink,.009);
      ring(0,sy,z,mid+.009,.048,coat,undefined,32,mid-.002);
      for(const x of [-1,1]){
        box(x*(mid+.003),sy,z,.023,.022,.045,coat,.006);
        bolt(x*(mid+.004),sy+.011,z,.007,'y')
      }
    }
    if(sn){
      ring(0,sy,-.293,.103,.28,powder(),undefined,40,.05);
      ring(0,sy,-.355,.119,.158,ink,undefined,40,.102);
      ring(0,sy,.255,.092,.173,ink,undefined,40,.052);
      for(let i=0;i<12;i++)band(0,sy,-.42+i*.006,.119,.002,black);
      for(let j=0;j<36;j++){
        const a=j*PI/18;
        box(.093*sin(a),sy+.093*cos(a),.226,.01,.009,.067,titan,.002,[0,0,-a])
      }
      for(let j=0;j<15;j++){
        const a=(j-7)*.224;
        box(.094*sin(a),sy+.094*cos(a),.283,.003,.002,j%3?.012:.022,silver,.0006,[0,0,-a])
      }
      band(0,sy,.314,.093,.002,brass);
      box(-.087,sy+.054,.226,.034,.081,.035,ink,.008,[0,0,.97]);
      ring(0,sy+.088,0,.06,.088,ink,up);
      ring(0,sy+.12,0,.063,.025,titan,up);
      for(let i=0;i<30;i++){
        const a=i*PI/15;
        box(.061*sin(a),sy+.095,.061*cos(a),.003,i%5?.014:.026,.002,silver,.0004,[0,a,0])
      }
      mark(0,sy+.08,.062,.057,.013,[0,0,0],'0   1   2','◀  MIL   ▶')
    }else{
      ring(0,sy+.095,0,.03,.041,titan,up);
      band(0,sy+.114,0,.03,.003,ink,[PI/2,0,0]);
      if(id===1){
        box(0,sy-.088,-.159,.082,.093,.047,olive,.008,[.31,0,0]);
        ring(0,sy,-.198,.097,.123,olive,undefined,32,.081)
      }
    }
    for(const end of [front,back]){
      const s=end>0?1:-1,r=sn&&s<0?.118:outer;
      ring(0,sy,end,r,.036,black,undefined,40,r-.021);
      band(0,sy,end+s*.014,r-.021,.002,brass);
      band(0,sy,end+s*.018,r-.006,.002,titan);
      lens(r-.019,end+s*.008,s<0)
    }
    const knob=sn?.091:outer+.016;
    ring(-knob,sy,0,.037,.058,smoke,ax);
    ring(-knob-.027,sy,0,.039,.021,ink,ax);
    for(let j=0;j<26;j++){
      const a=j*PI/13;
      box(-knob-.027,sy+.039*cos(a),.039*sin(a),.021,.004,.004,titan,.001,[a,0,0])
    }
    bolt(-knob-.039,sy,0,.019);
    mark(0,base+.028,l/2+.002,.078,.018,[0,0,0],sn?'MR • 8':'RDS  02','A-0378 / 24')
  }
  function powder(){return [0x252a2e,.72,.41,.4]}
  finish()
};
