// Painted distance and animated water behind the existing, posed 3D operator.
// UV coordinates belong to the plate, so ship lights never drift off the pier.
function quayBackdrop(){
  const photo=$('#quayPlate');
  if(!photo.naturalWidth)return null;
  const map=new T.Texture(photo);
  map.generateMipmaps=true;map.needsUpdate=true;
  const u={
    photo:{value:map},clock:{value:0},crop:{value:new T.Vector4()},
    focus:{value:0},mirror:{value:null},polish:{value:false},shift:{value:0}
  };
  const plane=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:u,depthWrite:false,depthTest:false,toneMapped:false,
    vertexShader:`varying vec2 st;
      void main(){st=uv;gl_Position=vec4(position.xy,1.,1.);}`,
    fragmentShader:`
      varying vec2 st;
      uniform sampler2D photo,mirror;
      uniform float clock,focus,shift;
      uniform bool polish;
      uniform vec4 crop;
      float light(vec2 delta,vec2 falloff){
        vec2 d=delta*falloff;
        return 1./(1.+dot(d,d));
      }
      void main(){
        vec2 uv=st*crop.xy+crop.zw;
        float t=clock;
        vec3 c;
        if(focus>.02){
          // Four taps at coarse mip levels give the close-up its short focus.
          vec2 stepUV=focus*vec2(.0032,.0057);
          vec3 soft=(texture2D(photo,uv+stepUV,2.65).rgb+texture2D(photo,uv-stepUV,2.65).rgb+
                     texture2D(photo,uv+stepUV*vec2(-1.,1.),2.65).rgb+
                     texture2D(photo,uv+stepUV*vec2(1.,-1.),2.65).rgb)*.25;
          c=mix(texture2D(photo,uv).rgb,soft*vec3(.52,.62,.74),focus);
        }else c=texture2D(photo,uv).rgb;
        float sea=smoothstep(.42,.439,uv.y)*(1.-smoothstep(.479,.494,uv.y))
          *smoothstep(.225,.28,uv.x)*(1.-smoothstep(.785,.838,uv.x));
        float shimmer=sin(uv.y*611.+t*1.94+sin(uv.x*101.+t*.73))*sin(uv.x*349.+uv.y*87.-t*.92);
        c+=sea*shimmer*vec3(.158,.105,.047)*c.r;
        float glow=light(uv-vec2(.526,.629),vec2(9.4,16.));
        c+=glow*vec3(.105,.041,.004)*(.75+.25*sin(.71*t))*(1.-focus);
        float beacon=light(uv-vec2(.131,.457),vec2(78.,140.));
        c+=beacon*vec3(.48,.21,.025)*(.4+.5*sin(t*3.6))*(1.-focus);
        if(polish && st.y<.35){
          float wave=sin(uv.y*679.+sin(365.*uv.x))+sin(uv.y*277.);
          vec2 p=vec2(st.x+wave*.002,1.-st.y+2.*shift+wave*.009);
          vec4 refl=texture2D(mirror,p);
          float amount=(1.-smoothstep(.04,.31,st.y))*refl.a*clamp(.48+wave*.09,.1,.72);
          c=mix(c,sqrt(max(refl.rgb,vec3(0.)))*.77,amount);
        }
        c*=1.-.41*dot(st-.5,st-.5);
        gl_FragColor=vec4(c,1.);
      }`
  }));
  plane.name='Blacktide • west apron';
  plane.frustumCulled=false;plane.renderOrder=-1000;
  return {plane,u,frame(t,zoom,yaw,shift){
    const aspect=(W/H)/(photo.naturalWidth/photo.naturalHeight);
    const close=clamp((zoom-.08)/.96);
    const pan=pref.reduced?0:.007*sin(yaw+.13);
    const scale=1.024+.138*close;
    const w=min(1,aspect)/scale,h=min(1,1/aspect)/scale;
    u.crop.value.set(w,h,(1-w)*(W/H<.9?.414:.16)+pan,(1-h)*.54-.026*close);
    u.clock.value=pref.reduced?0:t;
    u.shift.value=shift;
    u.focus.value=close
  }}
}
