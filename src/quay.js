// Painted distance and animated water behind the existing, posed 3D operator.
// UV coordinates belong to the plate, so ship lights never drift off the pier.
function quayBackdrop(){
  const photo=$('#quayPlate').naturalWidth?$('#quayPlate'):$('#cover');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const map=new T.Texture(photo);
  map.generateMipmaps=true;map.needsUpdate=true;
  const u={
    homecoming:{value:false},photo:{value:map},clock:{value:0},crop:{value:new T.Vector4()},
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
      uniform bool polish,homecoming;
      uniform vec4 crop;
      float light(vec2 delta,vec2 falloff){
        vec2 d=delta*falloff;
        return 1./(1.+dot(d,d));
      }
      float rand2(vec2 p){
        vec3 r=fract(p.xyx*vec3(.103,.114,.097));
        r+=dot(r,r.yzx+22.8);
        return fract((r.x+r.z)*r.y);
      }
      float haze(vec2 p){
        vec2 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(rand2(q),rand2(q+vec2(1.,0.)),f.x),
                   mix(rand2(q+vec2(0.,1.)),rand2(q+1.),f.x),f.y);
      }
      float shower(vec2 p,float t){
        p.x-=p.y*.123;
        vec2 q=p*vec2(109.,8.)+vec2(0.,t*7.);
        q.y+=rand2(vec2(floor(q.x),1.));
        float k=rand2(floor(q));
        vec2 d=abs(fract(q)-vec2(.1+.8*k,.5));
        return smoothstep(.48,.88,k)*(1.-smoothstep(.005,.083,d.x))*(1.-smoothstep(.0,.153,d.y));
      }
      float drop(vec2 p,float t){
        vec2 q=p*vec2(34.,98.);
        float k=rand2(floor(q));
        float age=fract(t*1.63+k*12.);
        float dist=length(fract(q)-.5+.19*sin(vec2(27.,91.)*k));
        return (1.-smoothstep(.0,.055,abs(dist-.36*age)))*(1.-age)*smoothstep(.28,.75,k);
      }
      void main(){
        vec2 uv=st*crop.xy+crop.zw;
        float t=clock;
        // Roof, helicopter, rotors, bridge towers and floor remain rigid.
        float x=uv.x,y=uv.y;
        float opening=smoothstep(.226,.248,x)*(1.-smoothstep(.817,.846,x))*
          smoothstep(.415,.428,y)*(1.-smoothstep(.842,.89,y));
        float sky=opening*smoothstep(.34,.38,x)*smoothstep(.643,.735,y);
        float sea=opening*smoothstep(.424,.43,y)*(1.-smoothstep(.476,.489,y));
        // Keep the texture lookup outside divergent branches so derivatives
        // and mip selection are unchanged at the edge of the channel.
        float river=0.,crest=0.,swell=0.;
        if(sea>0.){
          river=sin(y*765.+sin(x*33.+t)*2.2+t*2.5);
          crest=sin(y*1202.-t*2.65+sin(x*164.-t*1.7)+x*84.);
          swell=sin(x*63.-t*1.66+y*138.+river);
          uv+=sea*vec2(.0028*river+.0014*swell,.0013*crest+.001*river);
        }
        bool fogArea=opening>0. && y>.45;
        float vapor=0.;
        if(fogArea){
          vapor=haze(vec2(13.*x-.088*t,y*24.+.042*t));
          uv+=sky*vec2(.008*sin(.24*t+.8*vapor),.003*(vapor-.5));
        }
        vec3 c;
        if(focus>.02){
          // Four taps at coarse mip levels give the close-up its short focus.
          vec2 stepUV=focus*vec2(.0032,.0057);
          vec3 soft=(texture2D(photo,uv+stepUV,2.65).rgb+texture2D(photo,uv-stepUV,2.65).rgb+
                     texture2D(photo,uv+stepUV*vec2(-1.,1.),2.65).rgb+
                     texture2D(photo,uv+stepUV*vec2(1.,-1.),2.65).rgb)*.25;
          c=mix(texture2D(photo,uv).rgb,soft*vec3(.52,.62,.74),focus);
        }else c=texture2D(photo,uv).rgb;
        float clear=1.-.91*focus;
        if(fogArea){
          float mist=haze(vec2(x*8.-t*.066,y*39.+vapor));
          float bank=opening*(1.-smoothstep(.0,.112,abs(y-.563-.018*vapor)));
          c=mix(c,vec3(.67,.72,.77),bank*(.026+.22*mist*mist)*clear);
          c+=sky*(.38*mist+.26*vapor-.29)*vec3(.18,.19,.22)*clear;
        }
        if(sea>0.){
          float warmth=exp(-abs(x-.525)*16.);
          c+=sea*(river*.18+crest*.17+swell*.12)*(.4+warmth)*vec3(.65,.48,.29)*clear;
          c+=sea*pow(max(0.,river*crest),4.)*(warmth+.14)*vec3(.51,.34,.16)*clear;
        }
        // A three-boat convoy in the channel, with broken reflections in the swell.
        if(homecoming && sea>.0){
          for(int i=0;i<3;i++){
            float k=float(i);
            float leg=fract(t*.009+.37+k*.185);
            vec2 d=vec2(x-(.307+.378*leg),y-(.469-.006*k));
            float f=smoothstep(.0,.12,leg)*(1.-smoothstep(.88,1.,leg))*clear;
            float hull=(1.-smoothstep(.010,.012,abs(d.x)))*(1.-smoothstep(.001,.003,abs(d.y)));
            float bridge=(1.-smoothstep(.003,.004,abs(d.x+.002)))*(1.-smoothstep(.002,.003,abs(d.y-.003)));
            c=mix(c,vec3(.06,.115,.159),max(bridge,hull)*f);
            float glow=light(d-vec2(-.002,.006),vec2(690.,410.));
            float beam=light(d-vec2(.008,.002),vec2(870.,440.));
            float trail=light(vec2(d.x+.0017*river,d.y+.008),vec2(330.,80.))*(1.-smoothstep(-.003,.0,d.y));
            c+=f*(vec3(1.,.73,.32)*(glow*1.8+trail*(.42+.28*crest))+
              vec3(.25,1.,.83)*beam*1.6);
          }
        }
        float gust=.68+.26*sin(t*.59);
        float wet=opening*(1.-smoothstep(.72,.85,y))*(1.-smoothstep(.612,.68,y)*(1.-smoothstep(.23,.36,x)));
        if(wet>.0)c+=vec3(.57,.75,.9)*wet*clear*gust*(.42*shower(uv,t)+.22*shower(uv*1.52,t*1.33));
        float deck=smoothstep(.243,.28,x)*smoothstep(.31,.362,y)*(1.-smoothstep(.401,.424,y));
        if(deck>.0)c+=deck*clear*drop(uv,t)*vec3(.23,.19,.15);
        float glow=light(uv-vec2(.526,.629),vec2(9.4,16.));
        c+=glow*vec3(.105,.041,.004)*(.75+.25*sin(.71*t))*(1.-focus);
        float beacon=light(uv-vec2(.131,.457),vec2(78.,140.));
        c+=beacon*vec3(.48,.21,.025)*(.4+.5*sin(t*3.6))*(1.-focus);
        if(polish && st.y<.35){
          float wave=sin(uv.y*679.+sin(365.*uv.x+.3*t))+sin(uv.y*277.+.24*t);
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
    const still=pref.reduced||reduce.matches;
    const pan=still?0:.007*sin(yaw+.13);
    const scale=1.024+.138*close;
    const w=min(1,aspect)/scale,h=min(1,1/aspect)/scale;
    u.crop.value.set(w,h,(1-w)*(W/H<.9?.414:.16)+pan,(1-h)*.54-.026*close);
    u.clock.value=still?0:t;u.homecoming.value=manifest.data.book.story===6;
    u.shift.value=shift;
    u.focus.value=close
  }}
}
