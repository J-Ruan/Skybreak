// Close-range flight kit. All dimensions in metres relative to the IK joints.
// The pattern follows the bone, including under the reflection camera.
function fitUniform(root,id,batch,part,mat){
  mat.extensions.derivatives=true;
  mat.fragmentShader=`
    uniform sampler2D wear;
    varying vec3 N,P,U;
    varying vec4 F;
    varying float shadow;
    void main(){
      vec3 v=normalize(cameraPosition-P),n=normalize(N);
      vec3 key=normalize(vec3(-.62,.82,.76)),sun=normalize(vec3(.67,.39,-.89));
      vec3 cool=normalize(vec3(-.84,.58,-.29));
      float keyLight=max(0.,dot(n,key)),rim=max(0.,dot(n,sun)),fill=max(0.,dot(n,cool));
      float edge=pow(clamp(1.-dot(n,v),0.,1.),3.);
      float gloss=clamp(F.w,0.,1.);
      vec2 p=U.xy+U.z*vec2(.738,-.64);
      vec3 grit=texture2D(wear,p*2.5).rgb;
      float span=fwidth(p.x)+fwidth(p.y);
      // Band-limit the diagonal twill. Soften the noise on coated metal.
      float textile=cos(3300.*(p.x+p.y))*cos(2260.*(p.y-p.x))*(1.-smoothstep(.0003,.002,span));
      vec3 surface=F.rgb*(.921+.165*grit.r+.065*textile*(1.-gloss));
      if(F.w<.01){
        float pigment=texture2D(wear,p*.11).r+.26*texture2D(wear,p*.39).g;
        float dye=texture2D(wear,floor(p*117.)*.0013).r;
        float edgeDye=pigment+.25*(dye-.5);
        float pattern=smoothstep(.46,.505,edgeDye)-.61*smoothstep(.664,.7,edgeDye);
        surface*=mix(vec3(.55,.61,.63),vec3(1.23,1.19,1.12),pattern);
        surface+=vec3(.037,.027,.015)*smoothstep(.72,.749,edgeDye);
      }
      vec3 warm=vec3(1.,.6,.31),blue=vec3(.38,.76,1.);
      vec3 bounce=vec3(.27,.349,.43)*(.9+.52*n.y);
      // Softer cloth sheen at grazing angles, a tighter secondary highlight
      // on the face shield, the radio housings and anodised latches.
      float weave=1.-smoothstep(.04,.37,gloss);
      // Twill threads on cloth and a larger ripstop grid on the load carrier.
      vec2 twill=vec2(p.x+.29*p.y,p.y-.29*p.x);
      vec2 warp=abs(fract(twill*112.)-.5);
      float grid=(1.-smoothstep(.035,.12,min(warp.x,warp.y)))*(1.-smoothstep(.001,.005,span));
      float lint=(1.-smoothstep(.0004,.0026,span))*sin(1774.*twill.x)*sin(1248.*twill.y);
      float canvas=weave*(.15*lint-.126*grid+.31*(grit.g-.51));
      // The diagonal nylon twill breaks up before a thread is subpixel.
      float stitching=sin(twill.x*740.+floor(twill.y*240.)*1.4);
      canvas+=.12*weave*stitching*(1.-smoothstep(.00055,.0023,span));
      float oxide=smoothstep(.57,.78,grit.b)*smoothstep(.24,.72,gloss);
      surface+=oxide*edge*vec3(.17,.19,.19);
      n=normalize(n+vec3(grit.g-.49,grit.r-.5,grit.b-.5)*(.095+.12*weave));
      // Supple twill on the sleeves and a heavier, bound nylon on the pack.
      float shell=weave*smoothstep(.012,.04,F.w);
      vec2 web=fract(vec2(twill.x*68.,twill.y*124.));
      float yarn=(1.-smoothstep(.00065,.004,span))*cos(web.x*6.283)*sin(web.y*6.283);
      canvas+=shell*(.085*yarn-.06*grid);
      surface*=1.+canvas;
      float halfSun=max(0.,dot(n,normalize(sun+v)));
      float halfSky=max(0.,dot(n,normalize(cool+v)));
      // Creased fabric and rubbed corners retain distinct highlight widths.
      float fiber=sin(122.*twill.x+12.*grit.g)*cos(81.*p.y);
      surface*=1.+.067*weave*fiber;
      gloss=clamp(gloss+canvas*.34+.058*(grit.r-.5),0.,1.);
      vec3 c=surface*(bounce+vec3(1.,.92,.8)*keyLight*.89+2.68*warm*rim+.59*blue*fill);
      float shine=14.+124.*gloss;
      vec3 reflected=reflect(-v,n);
      c+=vec3(.95,.88,.78)*pow(max(dot(key,reflected),0.),shine)*(.027+.49*gloss);
      c+=(warm*pow(max(dot(sun,reflected),0.),shine)+blue*pow(max(dot(cool,reflected),0.),shine))*(.13+.73*gloss);
      c+=edge*(blue*(.055+.19*fill)+warm*rim*.61)*(.37+gloss);
      vec3 sheen=mix(sqrt(surface),vec3(.75,.77,.81),.23);
      c+=weave*sheen*(edge*.28*(.5+fill)+.114*pow(halfSky,8.)+
                       warm*(.38*pow(halfSun,12.)+.15*rim));
      c+=surface*weave*(.23*fill+.19*keyLight+.16*max(n.y,0.));
      c+=vec3(.83,.91,1.)*gloss*gloss*.38*pow(max(reflected.y,0.),54.);
      c+=grit.b*gloss*vec3(.12);
      // The roof flags the key. Warm bounce grazes exposed weave and
      // machined edges, with a foot-to-chest ambient occlusion gradient.
      c+=edge*warm*rim*(.25+gloss*.66);
      float piping=pow(edge,.71)*pow(max(dot(n,normalize(vec3(.94,.07,-.35))),0.),2.);
      c+=warm*piping*(.39+.36*gloss);
      c*=1.+.21*canvas;
      c*=shadow*(.49+.51*shadow)*(.75+.25*smoothstep(.18,1.39,P.y));
      if(F.w>1.5)c=F.rgb*1.32;
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`;
  const [base,rig,trim]=[
    [0x46504a,0x857156,0xe88933],[0x374d5a,0x273542,0x57b4be],
    [0x415659,0xc8c9bb,0xdc4431],[0x414955,0x465969,0x849bbe],
    [0x695247,0x493f38,0xc94022],[0x222733,0x1c202c,0x80559f],
    [0x50575a,0x816044,0xecaa37],[0x464a3d,0x72735a,0xadb477]
  ][id],slim=[1,2,5].includes(id),heavy=id===3||id===4;
  const fabric=[base,0],vest=[rig,.04],tape=[rig,.16],accent=[trim,.29],
    dark=[0x171c20,.19],thread=[0xaca28b,.07],leather=[0x312e2b,.24],
    lining=[0x262b2b,.05],alloy=[0x7a8180,.81],bolt=[0x343b3e,.63],light=[0x98ffff,1.9];
  const kit=new Map(),lod=[];
  tailor(id,(name,build)=>kit.set(name,build));
  const add=(name,f)=>{
    const joint=root.getObjectByName(name);
    const near=batch(tools=>{
      f(tools);kit.get(name)?.(tools);
      sceneryObjects(()=>finishGarment(name,tools))
    });
    part(joint,near);
    if(near.userData.far)lod.push([joint.children.at(-1),near,near.userData.far])
  };
  root.userData.setClose=close=>{
    for(const [mesh,near,far] of lod)mesh.geometry=close?near:far
  };
  const sides=[-1,1];
  // Stitch the extras into the same batches and keep faces and ability
  // equipment intact. Reinforcement shapes follow the individual pattern.
  function finishGarment(name,{local,loft,box,cyl,hose}){
    const k=name.endsWith('.L')?1:-1;
    const steel=[0x697378,.66],binding=[0x242728,.11];
    if(name==='head'){
      const optic=[id===4?0x874a26:0x184453,.98];
      // Helmet carriage, hinged lens, locking nut, tether and wear strips.
      if(id===0||heavy){
        local(0,.068,.132,-.35,0,0,()=>{
          box(bolt,0,.011,.019,.047,.043,.019,.004);
          box(binding,0,.011,.03,.041,.035,.01,.004);
          for(const k of sides){
            cyl(alloy,k*.023,.007,.026,.006,.011,'x',14);
            box(tape,k*.02,.024,.03,.004,.023,.007,.001)
          }
          for(const [z,r,d,m] of [[.036,.018,.01,steel],[.043,.016,.012,binding],[.05,.014,.005,alloy],[.053,.012,.004,dark],[.056,.009,.004,optic]])
            cyl(m,0,.015,z,r,d,'z',32);
          for(let j=0;j<16;j++){
            const a=j*Math.PI/8;
            box(steel,.015*Math.sin(a),.015+.015*Math.cos(a),.048,.0016,.0016,.006)
          }
          cyl(light,-.003,.019,.058,.0015,.001,'z',9);
          box(accent,0,-.009,.036,.021,.003,.004)
        });
        for(const k of sides){
          hose(binding,.0032,[k*.024,.082,.128],[k*.046,.074,.122],[k*.087,.068,.082],[k*.114,.042,.021]);
          hose(alloy,.0015,[k*.024,.085,.13],[k*.045,.077,.124],[k*.087,.071,.084],[k*.114,.045,.023]);
          local(k*.065,.074,.104,-.41,k*.57,0,()=>{
            box(lining,0,0,0,.042,.024,.008,.002);
            box(vest,0,0,.005,.037,.018,.003);
            for(let j=0;j<4;j++)box(j===3?accent:binding,(j-1.5)*.008,0,.008,.004,.014,.003)
          });
          // Chin webbing, sliding keeper and dual stitching.
          local(k*.064,-.097,.057,.02,k*.94,-k*.68,()=>{
            box(leather,0,0,.006,.021,.064,.007,.002);
            box(steel,0,.01,.011,.023,.023,.006,.002);
            box(lining,0,.01,.015,.016,.015,.003);
            box(tape,0,.01,.017,.015,.005,.004);
            for(const a of sides)for(let j=0;j<5;j++)box(thread,.007*a,-.028+.005*j,.01,.001,.0028,.001)
          })
        }
      }
      if(id===3)for(const k of sides)local(.058*k,-.082,.114,0,k*.7,0,()=>{
        for(let j=0;j<16;j++){
          const a=j*Math.PI/8;
          cyl(j%4?bolt:alloy,.026*Math.sin(a),.026*Math.cos(a),.029,.0023,.009,'z',8)
        }
      });
      if(id===7)for(let j=0;j<24;j++)cyl(j%6?steel:accent,.036+.028*Math.sin(j*.262),.028*Math.cos(j*.262),.168,.0019,.008,'z',7);
      if(id!==3){
        const side=id===2||id===7?-1:1;
        local(.035*side,-.084,.134,0,side*.39,0,()=>{
          for(let j=-4;j<=4;j++)for(let a=-1;a<=1;a++)
            cyl(binding,j*.0035,a*.0034,.0127,.0012,.0018,'z',6);
          box(accent,.015*side,.001,.01,.0024,.008,.003)
        })
      }
      for(const side of sides){
        if(id===5&&side<0)continue;
        const span=id===2?.115:.097;
        local(side*span,-.019,-.015,.12,0,0,()=>{
          cyl(binding,side*.022,0,0,.048,.013,'x',18);
          cyl(steel,side*.03,0,0,.042,.004,'x',18);
          for(const h of [-1,1])cyl(alloy,.035*side,.029*h,.026,.004,.008,'x',8);
          hose(tape,.005,[.018*side,.049,-.004],[.04*side,.038,-.017],[.041*side,.029,-.026])
        });
        if(id===0||heavy){
          const x=(heavy?.122:.116)*side;
          hose(lining,.007,[x,.026,.021],[x*.96,.021,.066],[x*.73,.023,.103],[x*.36,.024,.128]);
          local(.064*side,.034,.111,-.07,side*.56,0,()=>{
            box(bolt,0,0,0,.041,.033,.017,.006);
            box(accent,0,.004,.011,.032,.009,.005);
            for(const a of sides)cyl(alloy,.011*a,-.006,.011,.003,.007,'z',8)
          })
        }
        if(id===6)local(side*.045,.073,.099,-.58,side*.29,0,()=>{
          box([0xde9840,.89],0,.019,.026,.064,.004,.003);
          for(const d of sides)cyl(alloy,d*.036,-.017,.024,.003,.005)
        })
      }
      if(id===7)cyl(bolt,.036,0,.164,.033,.006,'z',20);
      if(id===3)for(const a of sides)cyl(steel,a*.033,-.106,.135,.006,.009)
    }
    if(name==='chest'){
      // A throat guard, radio channel markers, sewn edges, and strap loops.
      for(const k of sides){
        const pts=[[.002*k,.282,.15],[.061*k,.296,.142],[.113*k,.306,.091],[.137*k,.311,.008],[.102*k,.319,-.061]];
        hose(tape,.004,...pts);
        hose(thread,.0013,...pts.map(([x,y,z])=>[x,y+.004,z+.002]));
        local(k*.132,.247,.15,-.57,k*.19,.11*k,()=>{
          box(lining,0,0,0,.039,.079,.029,.004);
          box(tape,0,0,.015,.032,.073,.006,.002);
          for(let i=0;i<6;i++)box(i===4?accent:binding,0,.026-.01*i,.02,.03,.004,.003);
          for(const a of sides)cyl(steel,.016*a,-.025,.018,.0036,.006,'z',10)
        });
        local(k*.156,.207,.202,-.41,0,k*.08,()=>{
          box(binding,0,0,.015,.047,.062,.013,.004);
          box(steel,0,0,.024,.037,.041,.008,.003);
          box(lining,0,0,.028,.029,.031,.005,.002);
          box(tape,0,.002,.031,.026,.019,.006,.002);
          box(accent,0,-.012,.032,.024,.005,.005);
          for(const a of sides)cyl(alloy,.02*a,.019,.022,.0023,.006,'z',10)
        });
        for(let j=-4;j<=4;j++)box(thread,.102*k,.183+j*.005,.211,.001,.0027,.001)
      }
      hose(binding,.004,[-.144,.227,.18],[-.194,.239,.18],[-.21,.202,.144],[-.209,.12,.161],[-.178,.093,.201]);
      box(steel,-.157,.125,.224,.048,.024,.012,.004);
      box(binding,-.157,.125,.232,.045,.018,.005,.002);
      for(let i=0;i<4;i++)box(i===0?light:accent,-.17+i*.008,.125,.235,.003,.006+.002*i,.002);
      // Strap binding, release tabs, overlapping fasteners and ID tape.
      for(const side of sides){
        const x=side*.157;
        local(x,.20,.182,-.37,0,side*.08,()=>{
          for(const sign of sides){
            box(thread,.031*sign,.007,.012,.002,.103,.002);
            box(steel,.025*sign,-.005,.03,.007,.042,.009,.002)
          }
          box(tape,0,-.036,.026,.046,.021,.013,.003);
          box(accent,0,-.038,.034,.028,.006,.003)
        });
        hose(vest,.011,[x,.112,.194],[x+.036*side,.21,.156],[x+.025*side,.295,.067],[x,.311,-.02]);
        for(let j=0;j<3;j++)box(tape,side*.082,.109-j*.032,.21,.075,.015,.006)
      }
      const x=[.04,-.079,.063,-.058,.053,-.073,.059,-.055][id];
      local(x,.121,.213,.01,0,heavy?-.05:.074,()=>{
        box(binding,0,0,0,.069,.039,.012,.004);
        for(let j=0;j<3;j++)box(j===0?accent:steel,-.012+j*.008,.009-j*.009,.007,.034,.004,.003)
      })
    }
    if(name.startsWith('shoulder')){
      const r=slim?.08:heavy?.102:.092;
      local(k*r*.47,.007,.012,0,k*.36,k*-.22,()=>{
        loft(lining,[[-.109,r*.76,r*.91],[-.063,r*.84,r*1.12],[.021,r*.87,r],[.072,r*.61,r*.79],[.087,r*.17,r*.22]],.81,28);
        loft(heavy?steel:vest,[[-.074,r*.83,r*1.15],[-.031,r*.87,r*1.16],[.044,r*.79,r*.98],[.078,r*.58,r*.71],[.093,r*.13,r*.29]],.81,32);
        for(const a of sides){
          hose(tape,.0035,[a*r*.59,-.055,r*.87],[a*r*.61,.017,r*.81],[a*r*.44,.064,r*.54],[a*r*.21,.086,r*.28]);
          cyl(steel,a*.022,.012,r*1.066,.006,.012,'z',16);
          cyl(binding,a*.022,.012,r*1.076,.0038,.013,'z',8)
        }
        for(let i=0;i<3;i++)box(i===0?accent:tape,0,.043+i*.006,r*(1.-i*.043),.043-i*.006,.003,.006);
        for(const sign of sides)cyl(alloy,.043*sign,-.046,r*1.04,.006,.013,'z',8);
        box(binding,0,-.033,r*1.15,.061,.032,.011,.004);
        for(const side of sides){
          hose(binding,.0026,[side*.048,-.063,.091],[side*.058,-.015,.089],[side*.054,.028,.079],[side*.045,.056,.06]);
          for(let j=0;j<4;j++)box(thread,side*.027,-.044+j*.006,r*1.15+.006,.001,.003,.001)
        }
        for(let j=0;j<1+id%3;j++)box(accent,0,-.025-.008*j,r*1.21,.041,.005,.005)
      })
    }
    if(name.startsWith('wrist')){
      for(let j=0;j<3;j++)box(bolt,.056*k,.023-j*.023,.048,.012,.014,.024,.003);
      box(tape,k*.053,-.011,-.006,.009,.043,.021,.004)
    }
    if(name.startsWith('knee')){
      for(const side of sides){
        box(binding,.058*side,-.027,.103,.024,.082,.017,.006);
        box(tape,.057*side,-.036,.115,.014,.039,.006)
      }
      box(vest,0,.025,.118,.066,.019,.008,.003);
      box(accent,0,.026,.123,.037,.005,.003)
    }
    if(name.startsWith('ankle')){
      for(const side of sides)for(let i=0;i<6;i++)local(side*.063,-.096,-.055+.041*i,0,.31*side,0,()=>box(binding,0,0,0,.04,.033,.025));
      box(dark,0,-.056,.203,.095,.031,.033,.008);
      box(vest,0,-.08,.22,.074,.008,.005)
    }
  }
  // Cut on the bias. Diagonal compression ridges break up the section
  // profile, tapering back to the seam at each end of a sleeve.
  function drape(loft,color,rows,amount=.07,step=.053,seed=id,shape=.87){
    const rings=[];
    for(let j=1;j<rows.length;j++){
      const a=rows[j-1],b=rows[j],n=Math.ceil((b[0]-a[0])/.009);
      for(let i=0;i<n;i++)rings.push([0,1,2,3,4].map(q=>(a[q]||0)*(1-i/n)+(b[q]||0)*i/n))
    }
    rings.push(rows.at(-1));
    loft(color,rings,shape,32,0,(a,y,j)=>{
      const b=y*6.283/step+seed,warp=Math.sin(2*a+seed+b*.14)*2.16+Math.cos(3*a-b*.063);
      const crease=Math.sin(b+warp),slack=.6+.4*Math.sin(a*3+b*.22);
      return amount*.98*Math.min(1,j*.23,(rings.length-1-j)*.23)*
        (.32*Math.sin(a*5+Math.sin(b*.19))+.19*Math.sin(9*a+warp)
           +slack*(.63*crease-1.14*Math.pow(.5-.5*crease,5)+.28*Math.sin(2.3*b+2*warp)))
    })
  }
  add('head',({cyl,pad,box,loft,local,hose})=>{
    // The inner neck seal follows the jaw, the outer scarf the shoulders.
    local(0,-.117,-.021,.37,0,0,()=>{
      drape(loft,lining,[[-.054,.081,.074],[-.025,.088,.081],[.008,.078,.073],
        [.023,.074,.067],[.027,.068,.061]],.046,.021,id,.95)
    });
    // High-cut shell, front shoe, side accessory rails and keeper cord.
    if(id===0||heavy){
      const size=heavy?.12:.114;
      local(0,.012,-.013,-.104,0,0,()=>{
        loft(dark,[[.003,size-.011,.132],[.02,size,.146],[.025,size,.145]],.92,48);
        loft(vest,[[.016,size,.145],[.032,size+.002,.147],[.062,size-.005,.137],[.088,size-.018,.12],
          [.112,.078,.092],[.13,.051,.062],[.136,.016,.026],[.137,.003,.004]],.98,52);
        loft(bolt,[[.015,size+.001,.146],[.019,size+.003,.148],[.022,size+.001,.147]],.92,48);
        for(const k of sides){
          const x=k*size;
          box(dark,x,.041,-.012,.018,.034,.156,.008);
          for(let j=0;j<12;j++)box(bolt,x+k*.01,.041,.046-j*.011,.008,.023,.007,.002);
          for(const z of [.05,-.07])cyl(alloy,x+k*.014,.041,z,.005,.004,'x');
          hose(dark,.003,[k*.026,.051,.143],[k*.073,.051,.119],[k*.104,.053,.076],[x,.051,.05]);
          // Rescue orange retroreflective trim on the two curved cheek rails.
          if(id===0)sceneryObjects(()=>{
            const rail=[[.031,.061,.139],[.061,.061,.123],[.089,.061,.091],[.105,.061,.057]];
            for(const dy of [-.005,0,.005])hose(accent,.0037,...rail.map(([x,y,z])=>[k*x,y+dy,z]));
            for(const [x,y,z] of rail.slice(1))box(thread,k*x,y+.007,z+.002,.004,.002,.004)
          });
          hose(tape,.005,[k*.03,.025,.144],[k*.038,.096,.111],[k*.04,.128,.047],[k*.036,.13,-.052],[k*.032,.094,-.111],[k*.031,.034,-.141]);
          for(let i=0;i<3;i++)box(accent,k*.067,.037-i*.006,.127,.023,.003,.004);
          cyl(bolt,x+.006*k,.042,-.016,.019,.036,'x',24);
          cyl(accent,x+.023*k,.042,-.016,.013,.004,'x',24)
        }
        local(0,.055,.141,-.35,0,0,()=>{
          box(dark,0,0,0,.065,.071,.019,.009);box(bolt,0,.002,.011,.051,.063,.013,.006);
          box(dark,0,0,.018,.03,.043,.006);box(alloy,0,-.011,.023,.03,.005,.006);
          for(const k of sides)for(const l of sides)cyl(alloy,k*.021,l*.023,.019,.0028,.003);
          for(let i=0;i<4;i++)box(bolt,0,.004+i*.004,.022,.023,.002,.003)
        });
        box(dark,0,.041,-.141,.11,.051,.029,.01);
        for(let i=0;i<6;i++)box(tape,0,.06-i*.007,-.156,.081,.004,.004)
      })
    }
    const headband=!heavy&&id!==0&&id!==5;
    if(headband){
      const r=id===2?.117:.097,h=id===7?.147:id===6?.143:.138;
      for(const z of [-.041,-.016]){
        const path=Array.from({length:13},(_,i)=>[r*Math.cos(i*Math.PI/12),.009+(h-.009)*Math.sin(i*Math.PI/12),z]);
        hose(lining,.008,...path);
        hose(bolt,.003,...path.map(([x,y,z])=>[x*1.06,y*1.05,z]))
      }
    }
    for(const k of sides){
      if(id===5&&k===-1)continue;
      const x=k*(id===2?.115:.097);
      local(x,-.019,-.015,.12,0,0,()=>{
        pad(lining,0,0,0,.02,.059,.047);
        box(dark,.009*k,0,0,.031,.091,.079,.016);
        cyl(vest,.024*k,0,0,.039,.022,'x',24);
        cyl(bolt,.036*k,0,0,.031,.008,'x',24);
        cyl(dark,.041*k,0,0,.025,.006,'x',24);
        for(let i=-2;i<=2;i++)box(i===2?accent:bolt,.045*k,i*.007,0,.004,.003,.038);
        for(const s of sides){
          hose(alloy,.002,[.013*k,.057,0],[.023*k,.042,.028*s],[.03*k,.007,.035*s]);
          cyl(alloy,.03*k,.006,.034*s,.005,.009,'x')
        }
        if(id===0||heavy)hose(lining,.009,[0,0,.023],[-k*.022,-.049,.062],[-k*.048,-.091,.093],[-k*.098,-.127,.111])
      })
    }
    if(id===0||id===4)pad(lining,0,-.129,.086,.042,.013,.027);
    if(id!==3){
      const k=id===2||id===7?-1:1;
      hose(bolt,.0038,[.123*k,-.05,0],[.109*k,-.071,.053],[.077*k,-.084,.107],[.039*k,-.085,.136]);
      local(.035*k,-.084,.134,0,k*.39,0,()=>{
        pad(lining,0,0,0,.021,.011,.012);
        for(let j=-2;j<=2;j++)box(bolt,j*.005,0,.011,.002,.012,.002)
      })
    }
    if(id===3){
      loft(dark,[[-.145,.033,.034,0,.073],[-.131,.064,.055,0,.073],[-.092,.085,.06,0,.079],[-.049,.075,.054,0,.08],[-.018,.026,.031,0,.096]],.74,28);
      for(const k of sides)local(.058*k,-.082,.114,0,k*.7,0,()=>{
        for(const [z,r,l,m] of [[0,.038,.019,bolt],[.015,.031,.018,vest],[.026,.027,.009,dark],[.033,.019,.006,bolt]])
          cyl(m,0,0,z,r,l,'z',24);
        for(let i=-2;i<=2;i++)box(dark,0,i*.005,.037,.023,.003,.003)
      });
      for(let j=0;j<7;j++)box(bolt,0,-.06-j*.008,.14,.062,.004,.011)
    }
    if(id===7){
      box(bolt,.076,.012,.073,.013,.014,.134);
      box(bolt,.065,.008,.136,.042,.013,.021);
      for(const [z,r,d,m] of [[.116,.025,.014,lining],[.139,.029,.038,vest],[.158,.031,.012,bolt],[.167,.026,.01,dark],[.173,.022,.002,[0x154953,.92]]])
        cyl(m,.036,0,z,r,d,'z',32);
      cyl(light,.03,.006,.174,.003,.001)
    }
    if(id===6){
      for(const k of sides)local(k*.045,.073,.099,-.58,k*.29,0,()=>{
        box(dark,0,0,0,.087,.067,.026,.012);
        box(accent,0,0,.014,.086,.064,.011,.006);
        box([0x4e3320,.91],0,0,.019,.077,.054,.011,.005);
        hose(dark,.011,[k*.039,0,0],[k*.057,-.019,-.023],[k*.074,-.053,-.068])
      })
    }
  });
  // Shoulder straps and webbing continue across the flanks onto the frame.
  const width=slim?.185:heavy?.233:.212;
  function pouch({box,hose,cyl},m,w,h){
    const t=w*.47;
    box(lining,0,.011,0,w*.87,h,.046,.01);
    box(m,0,0,.006,w,h,.066,.012);
    for(const k of sides){
      box(lining,t*k,-h*.135,.038,.006,h*.6,.005,.001);
      box(thread,t*k,-h*.135,.041,.0012,h*.57,.001);
      box(thread,.088*w*k,h*.245,.05,.0012,h*.154,.001)
    }
    box(leather,0,h*.045,.041,w*.33,h*.16,.006,.002);
    box(alloy,0,h*.08,.046,w*.304,.018,.006,.003);
    box(dark,0,h*.08,.05,w*.207,.008,.002);
    box(tape,0,h*.32,.035,w*1.02,h*.37,.018,.007);
    box(lining,0,h*.19,.046,w*.26,h*.3,.006,.002);
    cyl(bolt,0,h*.12,.05,.005,.005);
    hose(lining,.0016,[-t,h*.27,.043],[-t,.157*h,.044],[0,h*.14,.044],[t,h*.157,.044],[t,h*.27,.043]);
    for(let j=0;j<2;j++)box(tape,0,-h*(.14+j*.214),.039,w,.016,.006,.002)
  }
  add('chest',tools=>{
    const {box,pad,hose,cyl,local,loft}=tools;
    drape(loft,fabric,[[-.3,.147,.114],[-.245,width*.88,.121],[-.179,width*.81,.12],[-.117,width*.89,.132],[.029,width,.146],
      [.166,width*1.06,.145],[.228,width*1.09,.137],[.267,width,.116],[.304,.132,.099],[.327,.105,.09]],.054,.061);
    // Under-collar follows the torso and overlaps the lower head in turns.
    drape(loft,lining,[[.321,.082,.076,-.008,.007],[.371,.077,.069,-.011,.01],
      [.399,.067,.065,-.011,.005],[.439,.072,.059,-.011,-.007]],.065,.027,id,.96);
    const scarf=id===7||id===5;
    drape(loft,scarf?fabric:lining,[[.236,.12,.109,0,.016],[.281,.145,.133,0,.012],[.309,.138,.128,0,.014],
      [.332,.11,.105,0,.011],[.347,.103,.095,0,.012],[scarf?.391:.36,.102,.088,0,.011]],.086,.036,id,.97);
    for(let i=0;i<3;i++){
      const r=.136-.009*i;
      local(0,.29+.02*i,.011,-.108,.04,.113*Math.cos(i*3),()=>{
        loft(i%2?lining:fabric,[[-.016,r-.013,r-.02],[.001,r,r-.01],[.012,r-.005,r-.016],[.015,r-.012,r-.026]],.94,40,.021)
      })
    }
    loft(lining,[[-.194,width*.91,.151],[-.16,width+.003,.17],[.103,width+.004,.166],[.192,width-.02,.155],[.25,.152,.144]],.48,32);
    loft(vest,[[-.174,width-.018,.174],[-.159,width,.184],[.065,width,.184],[.127,width-.014,.183],[.228,.153,.175],[.24,.143,.17]],.34,36);
    box(lining,0,.062,.174,.268,.36,.036,.024);
    box(vest,0,.065,.186,.261,.348,.024,.011);
    for(let row=0;row<7;row++){
      const y=.209-row*.042;
      box(tape,0,y,.199,.251,.024,.005,.002);
      for(let j=-3;j<=3;j++)box(lining,j*.036,y,.202,.002,.023,.002)
    }
    for(const k of sides){
      const x=k*.157;
      hose(vest,.036,[x,.078,.142],[x,.189,.151],[x,.265,.106],[x,.291,.016],[x,.274,-.081],[x,.19,-.205]);
      hose(tape,.014,[x,.12,.177],[x,.195,.178],[x,.274,.115],[x,.317,.019],[x,.294,-.086],[x,.212,-.205]);
      local(x,.202,.18,-.37,0,k*.08,()=>{
        box(dark,0,0,0,.072,.111,.019,.006);
        box(vest,0,.007,.009,.06,.108,.008,.004);
        box(lining,0,.003,.015,.042,.108,.006);
        box(bolt,0,-.006,.022,.053,.045,.015,.006);
        box(dark,0,-.006,.031,.036,.037,.004);
        box(accent,0,.004,.035,.03,.009,.004);
        for(let j=0;j<3;j++)box(tape,0,.025+j*.012,.021,.048,.008,.006);
        for(const s of sides)cyl(alloy,.022*s,-.006,.031,.003,.003)
      });
      for(let j=0;j<4;j++)box(tape,k*width,.062-j*.059,-.009,.016,.029,.26,.007);
      local(k*(width+.017),-.033,.018,0,k*1.32,0,()=>pouch(tools,vest,.103,.171));
      // Communications lead, over-shoulder cable guide and press-to-talk switch.
      if(k===-1){
        hose(dark,.005,[x,.014,.188],[x-.033,.096,.195],[x-.018,.236,.175],[x-.02,.311,.061],[x-.015,.275,-.086]);
        box(dark,x,.093,.196,.072,.091,.052,.012);
        box(bolt,x,.096,.22,.058,.079,.012,.004);
        for(let j=0;j<6;j++)box(dark,x,.073+.008*j,.227,.046,.004,.005);
        cyl(accent,x+.019,.126,.229,.004,.003)
      }else{
        box(vest,x,.062,.19,.061,.11,.037,.008);
        for(const s of sides){
          cyl(dark,x+.012*s,.083,.212,.01,.107,'y');
          cyl(id===2?[0xc92d20,.23]:accent,x+.012*s,.132,.212,.011,.011,'y')
        }
        box(lining,x,.062,.217,.06,.028,.014,.004)
      }
    }
    for(let i=-1;i<=1;i++)local(.098*i,-.067,.207,0,.1*i,0,()=>pouch(tools,vest,.092,.174));
    box(lining,0,.184,.205,.212,.066,.008,.003)
  });
  const tapeMap=canvasMap(512,128,c=>{
    c.fillStyle='#151c21';c.fillRect(0,0,512,128);
    c.strokeStyle='#66665b';c.setLineDash([5,6]);c.lineWidth=3;c.strokeRect(6,6,500,116);
    c.fillStyle='#'+trim.toString(16).padStart(6,'0');c.fillRect(17,17,100,94);
    c.textAlign='center';c.font='68px Russo, sans-serif';c.fillStyle='#141a1a';c.fillText('0'+(id+1),67,89,87);
    c.fillStyle='#efe6cb';c.font='60px Russo, sans-serif';
    c.fillText(['THUNDER','GHOST','MEDIC','BASTION','VOLCANO','NIGHT','MECH','FALCON'][id],310,85,328);
    c.fillStyle='#0003';for(let y=0;y<128;y+=4)c.fillRect(0,y,512,2)
  });
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(.203,.054),new THREE.MeshStandardMaterial({map:tapeMap,roughness:.82}));
  sign.position.set(0,.184,.211);root.getObjectByName('chest').add(sign);

  add('ruck',()=>{});
  if(id!==7){
    const label=new THREE.Mesh(new THREE.PlaneGeometry(.196,.05),sign.material);
    label.rotation.y=Math.PI;label.position.set(0,id===2?.009:id===5?.113:.121,id===2?-.501:-.468);
    root.getObjectByName('ruck').add(label)
  }
  add('pelvis',tools=>{
    const {box,cyl,local,loft}=tools;
    drape(loft,fabric,[[-.123,.119,.074],[-.066,width,.121],[.037,width,.14],[.094,width-.018,.126]],.04);
    loft(lining,[[.005,width+.009,.155,0,.019],[.076,width+.009,.155,0,.019]],.53,32);
    box(bolt,0,.037,.179,.115,.063,.026,.009);
    box(dark,0,.037,.194,.091,.046,.008,.005);
    box(alloy,0,.036,.199,.038,.012,.004);
    for(const k of sides){
      box(vest,k*.103,.04,.161,.033,.086,.031,.008);
      local(k*(width+.005),.004,.063,0,k*1.21,0,()=>pouch(tools,lining,.093,.127));
      local(k*.111,.016,-.141,0,k*3.33,0,()=>pouch(tools,vest,.151,.131))
    }
  });
  for(const k of sides){
    const side=k===1?'.L':'.R';
    const r=slim?.079:heavy?.099:.091;
    add('shoulder'+side,({loft,box,hose,local})=>{
      drape(loft,fabric,[[-.371,.057,.05],[-.321,r*.74,r*.75],[-.266,r*.8,r*.81],[-.213,r*.94,r*.92],
        [-.155,r,r],[-.061,r*1.03,r*1.08],[.001,r*1.04,r],[.05,r*.91,r*.85],[.079,r*.62,r*.55],[.09,.011,.012]],.069,.062,k+id);
      hose(tape,.003,[k*.032,.081,0],[k*.039,.045,.074],[k*.035,-.116,r],[k*.033,-.225,r*.84],[.021*k,-.308,r*.72]);
      hose(lining,.0026,[k*.051,.05,.052],[k*.058,-.06,r*.9],[k*.051,-.144,r*.84],[k*.05,-.23,r*.75]);
      for(let j=0;j<14;j++)box(thread,k*.049,-.066-j*.009,r*(.91-j*.011),.0015,.005,.002);
      local(k*r*.89,-.198,0,0,k*1.55,0,()=>{
        box(fabric,0,0,0,.125,.143,.033,.014);
        box(tape,0,.043,.018,.117,.046,.009,.004);
        box(lining,0,-.019,.017,.082,.059,.007);
        if(id===2){
          box(accent,0,-.019,.022,.039,.013,.003);
          box(accent,0,-.019,.022,.013,.039,.003)
        }else for(let j=0;j<2;j++)for(const s of sides)local(.013*s,-.01-j*.015,.021,0,0,-s*.43,()=>box(accent,0,0,0,.031,.008,.004))
      })
    });
    add('elbow'+side,({loft,pad,box,cyl})=>{
      const c=r*.83;
      drape(loft,fabric,[[-.335,.05,.05],[-.295,.055,.054],[-.26,.06,.057],[-.212,c*.86,c*.9],
        [-.136,c,c],[-.06,c*1.06,c],[.001,c*.97,c*.95],[.041,.053,.053],[.065,.012,.012]],.076,.05,2*k+id);
      pad(lining,0,-.02,-.048,.067,.095,.042);
      pad(bolt,0,-.016,-.072,.055,.079,.027);
      cyl(lining,0,-.306,0,.055,.061,'y',24);cyl(tape,0,-.298,0,.056,.032,'y',24);
      box(dark,k*.052,-.299,0,.018,.041,.051,.005);
      if(k>0){
        cyl(bolt,.062,-.3,0,.029,.013,'x',24);
        cyl(dark,.07,-.3,0,.024,.006,'x',24);
        for(let i=0;i<3;i++)box(i===0?accent:alloy,.074,-.309+.009*i,0,.003,.003,.022-.004*i)
      }
    });
    // A long gun without a vertical grip rests across the palm. The other
    // pose wraps the fingers under a forward grip or the pistol grip.
    for(const rest of k>0?[true,false]:[false]){
      add('wrist'+side,({pad,box,hose,local})=>{
        pad(lining,.01*k,0,-.004,.048,.047,.052);
        pad(leather,.016*k,.011,.029,.032,.056,.061);
        if(rest)pad(dark,-.025,-.006,.036,.048,.027,.055);
        for(let j=0;j<4;j++){
          const y=.048-j*.025,z=.003+j*.024;
          const finger=rest?
            [[.026,-.003,z],[.013,.023,z],[-.004,.048,z],[-.034,.051,z]]:
            [[k*.029,y,.054],[k*.018,y,.079],[-k*.009,y,.089],[-k*.046,y,.078],[-k*.052,y,.056]];
          if(!rest&&j===0&&k<0)finger.splice(1,4,[-.026,.054,.079],[-.016,.058,.113],[-.008,.054,.139]);
          hose(lining,j===3?.011:.012,...finger);
          pad(dark,...finger.at(-1),.012,.011,.012);
          pad(tape,...finger[0],.015,.014,.015);
          pad(leather,...finger[1],.013,.013,.013)
        }
        const thumb=rest?[[-.019,-.004,-.008],[-.057,.011,.001],[-.07,.042,.024],[-.068,.061,.046]]:
          [[0,.035,0],[-.035*k,.041,.011],[-.065*k,.03,.036],[-.059*k,.021,.063]];
        hose(leather,.016,...thumb);pad(lining,...thumb.at(-1),.016,.016,.016);
        local(.044*k,.005,.022,0,k*1.57,0,()=>{
          box(lining,0,0,0,.069,.083,.017,.008);
          for(let j=0;j<3;j++)box(j===2?vest:leather,0,.023-j*.023,.008,.053,.019,.008,.004)
        })
      });
      if(k>0)root.getObjectByName('wrist.L').children.at(-1).name=rest?'cradle':'grasp'
    }
    add('hip'+side,tools=>{
      const {local,loft,hose,cyl}=tools,w=slim?.099:.11;
      drape(loft,fabric,[[-.539,.056,.061],[-.477,.079,.08],[-.389,.088,.087],[-.325,.092,.093],
        [-.179,w,w+.003],[-.087,w+.004,w+.016],[.003,w,w],[.053,w*.79,w*.74]],.066,.078,3*k+id);
      hose(tape,.003,[k*.052,-.063,.109],[k*.045,-.262,.089],[k*.047,-.37,.076],[k*.036,-.461,.07]);
      for(const [y,t] of [[-.154,w+.006],[-.302,.102]])cyl(lining,0,y,0,t,.035,'y',28);
      local(k*w,-.234,.009,0,k*1.32,0,()=>pouch(tools,vest,.143,.186))
    });
    add('knee'+side,({box,cyl,loft,pad})=>{
      drape(loft,fabric,[[-.413,.059,.059],[-.338,.074,.074],[-.278,.075,.08,0,-.012],[-.208,.083,.082,0,-.015],
        [-.147,.079,.081],[-.077,.076,.078],[.006,.081,.076],[.04,.064,.071],[.062,.05,.058]],.071,.056,5*k+id);
      pad(lining,0,-.016,.054,.084,.124,.06);
      for(const y of [-.101,.031])cyl(lining,0,y,0,.082,.032,'y',28);
      loft(bolt,[[-.117,.034,.016,0,.087],[-.084,.066,.028,0,.086],[-.038,.075,.036,0,.085],
        [.027,.067,.039,0,.079],[.064,.042,.022,0,.073],[.07,.035,.016,0,.071]],.58,24);
      for(let j=0;j<3;j++)box(dark,0,-.036-j*.017,.121-j*.002,.083-j*.009,.006,.007,.003);
      for(const s of sides)for(let j=0;j<2;j++)cyl(alloy,.054*s,.017-.086*j,.106,.004,.01)
    });
    add('ankle'+side,({box,loft,hose,cyl})=>{
      loft(dark,[[-.107,.074,.15,0,.056],[-.1,.081,.163,0,.059],[-.077,.08,.162,0,.06],[-.068,.079,.16,0,.061]],.5,28);
      for(let j=0;j<11;j++)box(lining,0,-.111,-.083+j*.028,.136,.016,.016,.004);
      loft(leather,[[-.078,.079,.161,0,.061],[-.052,.078,.158,0,.058],[-.027,.076,.145,0,.052],
        [-.009,.073,.118,0,.027],[.031,.069,.089,0,.003],[.084,.069,.081],[.138,.07,.073],[.158,.068,.069]],.7,28);
      cyl(lining,0,.132,0,.077,.038,'y',26);
      for(const s of sides){
        hose(lining,.004,[s*.075,-.069,.123],[s*.062,-.023,.072],[s*.042,.052,.062],[s*.046,.116,.059]);
        for(let j=0;j<6;j++){
          const y=-.031+.022*j,z=.077+.056*Math.exp(-j*.61);
          cyl(bolt,s*.036,y,z-.006,.006,.02);
          hose(tape,.003,[s*.036,y,z],[0,y+.01,z+.007],[-s*.036,y+.021,.077+.056*Math.exp(-(j+1)*.61)])
        }
      }
    })
  }
}
