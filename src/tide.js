// Forecast UVs are registered to the two matching cameras. The moving
// water stops at the pier, the vessel, the foreground rail and the far bank.
function forecastPlate(root,label){
  const night=label.includes('夜间'),dusk=label.includes('黄昏');
  const image=$(night?'#quayNight':'#quayDay');
  if(!image?.naturalWidth)return;
  const storm=label.includes('雷暴'),rain=storm||label.includes('暴雨');
  const mist=label.includes('浓雾'),overcast=label.includes('阴');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const plate=new T.Texture(image);
  plate.needsUpdate=true;
  const u={
    plate:{value:plate},clock:{value:0},frame:{value:new T.Vector4()},
    sky:{value:new T.Vector4(night?1:0,dusk?1:0,rain?1:0,mist?1:0)},
    clouds:{value:rain?.97:overcast?.85:mist?.74:0},flash:{value:0}
  };
  const material=new T.ShaderMaterial({
    depthTest:false,depthWrite:false,toneMapped:false,uniforms:u,
    vertexShader:`varying vec2 screen;
      void main(){screen=uv;gl_Position=vec4(position.xy,1.,1.);}`,
    fragmentShader:`
      varying vec2 screen;
      uniform sampler2D plate;
      uniform float clock,clouds,flash;
      uniform vec4 frame,sky;
      float hash(vec2 p){
        vec3 q=fract(p.xyx*vec3(.121,.097,.163));
        q+=dot(q,q.zxy+31.19);
        return fract((q.x+q.y)*q.z);
      }
      float lantern(vec2 p,vec2 src,float size){
        vec2 d=(p-src)*vec2(1.77778,1.)/size;
        return 1./(1.+dot(d,d));
      }
      float rainStreak(vec2 p,float speed){
        p.x+=.19*p.y;
        p.y-=speed*clock;
        vec2 d=p*vec2(53.,9.);
        d.y+=hash(vec2(floor(d.x),speed));
        vec2 f=fract(d);
        float seed=hash(floor(d));
        float w=abs(f.x-.9*seed-.05);
        return (1.-smoothstep(.001,.042,w))*(1.-smoothstep(.0,.22,abs(f.y-.45)))*step(.45,seed);
      }
      void main(){
        vec2 p=vec2(screen.x,1.-screen.y)*frame.xy+frame.zw;
        float t=clock,x=p.x,y=p.y;
        float night=sky.x,dusk=sky.y,rain=sky.z,mist=sky.w;
        float pier=.431-.32*(y-.54);
        float water=smoothstep(.542,.555,y)*smoothstep(pier,pier+.009,x)
          *(1.-smoothstep(.71,.744,x)*(1.-smoothstep(.61,.625,y)))
          *smoothstep(.018,.033,x-(y-.74)*1.29);
        float a=sin(y*605.-t*2.42+sin(x*66.+t*.55)*2.1);
        float b=sin(x*185.+y*1061.+t*2.57+1.5*sin(y*94.+t));
        vec2 uv=vec2(x,1.-y)+water*vec2(.0014*a+.001*b,.00091*b+.00046*a);
        vec3 c=texture2D(plate,uv).rgb;
        float l=dot(c,vec3(.25,.61,.14));
        float sun=lantern(p,vec2(.405,.112),.35);
        if(night<.5){
          vec3 grey=mix(vec3(l),c,.48)*vec3(.72,.805,.9);
          c=mix(c,grey,clouds);
          c=mix(c,c*vec3(.81,.54,.41)+vec3(.44,.167,.023)*sun*(.31+l),dusk);
          c*=1.-rain*.28;
        }else{
          c*=vec3(.89,.945,1.)*(1.-.086*rain);
          float led=lantern(p,vec2(.233,.015),.005)+lantern(p,vec2(.614,.175),.004)
            +lantern(p,vec2(.037,.09),.004)+lantern(p,vec2(.343,.35),.004);
          c+=vec3(1.,.106,.035)*led*(.16+.76*pow(.5+.5*sin(3.71*t),5.));
          c+=vec3(.17,.078,.021)*lantern(p,vec2(.203,.215),.04)*(.73+.27*sin(t*.7));
        }
        c+=water*(.14*a+.13*b)*c*smoothstep(.18,.69,l);
        float haze=1.-smoothstep(.14,.43,abs(y-.424));
        float bank=.68+.11*sin(18.*x+11.*y+t*.19)+.12*sin(25.*y+7.*x-t*.22);
        float distant=smoothstep(.2,.64,x);
        c=mix(c,mix(vec3(.71,.78,.83),vec3(.246,.32,.407),night),
          mist*(.17+bank*haze*(.51+.44*distant))+.052*rain*haze);
        if(rain>.5){
          vec2 s=vec2(x*1.778,y);
          float drops=rainStreak(s,.94)+.73*rainStreak(s*1.72,1.26);
          c+=drops*vec3(.124,.17,.211)*(.67+.25*night+flash);
        }
        c+=flash*vec3(.54,.71,.99)*(.12+.78*sun+.29*water+.3*l);
        c*=1.-.37*dot(screen-.5,screen-.5);
        gl_FragColor=vec4(c,1.);
      }`
  });
  const mesh=new T.Mesh(new T.PlaneGeometry(2,2),material);
  mesh.name='Blacktide • forecast';mesh.frustumCulled=false;
  material.userData.plate=plate;
  root.add(mesh);
  return (t,reduced)=>{
    const still=reduced||reduce.matches;
    const ratio=(W/H)/(image.naturalWidth/image.naturalHeight);
    const w=min(1,ratio),h=min(1,1/ratio);
    u.frame.value.set(w,h,(1-w)*.246,(1-h)*.45);
    u.clock.value=still?1.91:t;
    const phase=(t+1.47)%10.6;
    const strength=still||!storm||pref.flash==='off'?0:pref.flash==='strong'?1:.29;
    u.flash.value=strength*(.28*Math.exp(-((phase-4)**2)*52)+.16*Math.exp(-((phase-4.36)**2)*82));
  }
}
