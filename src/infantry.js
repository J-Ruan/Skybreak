// Cloudport assault team. Articulated skeletons use cached loadout meshes and procedural gait.
(()=>{
  const T=THREE, {sin,cos,abs,min,max,PI,sqrt}=Math;
  const V=(...p)=>new T.Vector3(...p), M=()=>new T.Matrix4(), up=V(0,1,0);
  const canvas=[0x6d6b56,0], ash=[0x484a41,0], slate=[0x3a4247,0], tarp=[0x868065,0],
    web=[0x525443,0], body=[0x232b32,0], leather=[0x312f2b,.15], rubber=[0x13191e,.18],
    iron=[0x30373b,.67], paint=[0x626657,.52], steel=[0xa4a296,.95],
    glass=[0x101821,1], hot=[0xfb2209,2], core=[0xffb765,2], patch=[0xe75322,.27];
  const plate=[0x8b795f,.53],rescueTan=[0xaf9c77,.43],rescue=[0xe1e3db,.28],teal=[0x10a896,.24],
    copper=[0xb89140,.84],amber=[0xe98022,.27],point=[0x522c1c,.83],leaf=[0x545539,0],moss=[0x383f27,0],reed=[0x969062,0];
  const crimson=[0xab1822,.07],wine=[0x671622,.15],gold=[0xffbf51,.68],guard=[0x444e60,.46],
    wire=[0x85bcc4,.6],beacon=[0x3fe5ff,1.7];
  let resource;
  function batch(build,tier=0){
    const xyz=[],index=[],detail=[],normal=[],material=[],shade=[],p=V(),n=V(),c=new T.Color();
    let frame=M();
    function local(x,y,z,rx,ry,rz,draw){
      const prev=frame;
      frame=frame.clone().multiply(M().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z));
      draw();frame=prev
    }
    function mesh(geom,coat,x=0,y=0,z=0,sx=1,sy=1,sz=1){
      const P=geom.attributes.position,N=geom.attributes.normal,start=xyz.length/3;
      c.setHex(coat[0]);
      const size=V(sx,sy,sz),offset=V(x,y,z);
      for(let i=0;i<P.count;i++){
        p.fromBufferAttribute(P,i).multiply(size).add(offset).applyMatrix4(frame);
        n.fromBufferAttribute(N,i).divide(size).transformDirection(frame);
        xyz.push(p.x,p.y,p.z); normal.push(n.x,n.y,n.z);
        material.push(c.r,c.g,c.b,coat[1]);shade.push(1)
      }
      for(const k of geom.index.array)index.push(k+start)
    }
    const ball=new T.SphereGeometry(1,tier?8:12,tier===2?4:tier?6:8),block=new T.BoxGeometry();
    function pad(m,x,y,z,a,b,d){mesh(ball,m,x,y,z,a,b,d)}
    // Loft horizontal cross sections. The exponent controls squareness.
    function loft(m,profiles,k=.85,count=16,wrinkle=0,pleat=null){
      if(tier)count=Math.min(count,tier===1?10:6);
      const pos=[],idx=[],pow=x=>Math.sign(x)*abs(x)**k;
      for(let j=0;j<profiles.length;j++){
        const [y,w,d,x=0,z=0]=profiles[j];
        for(let i=0;i<count;i++){
          const a=2*PI*i/count,b=j*1.347,fold=sin(a*3+b)+.5*cos(a*6-b*1.4);
          const factor=1+wrinkle*fold+(pleat?pleat(a,y,j):0);
          pos.push(x+w*pow(sin(a))*factor,y+wrinkle*.107*cos(a*2+b),z+d*pow(cos(a))*factor);
          const q=j*count+i,r=j*count+(i+1)%count;
          if(j)idx.push(q-count,r-count,q,q,r-count,r);
          if(i>0&&i<count-1){
            if(!j)idx.push(0,r,q);
            if(j===profiles.length-1)idx.push(j*count,q,r)
          }
        }
      }
      // Skip alternate cloth rings only at full length. The near and far
      // index buffers share all positions, lighting and surface normals.
      if(pleat){
        const coarse=[],start=xyz.length/3;
        for(let j=0;j<profiles.length-1;j+=2){
          const a=start+j*count,b=start+Math.min(j+2,profiles.length-1)*count;
          for(let i=0;i<count;i+=2){
            const k=(i+2)%count;
            coarse.push(a+i,a+k,b+i,b+i,a+k,b+k);
            if(i&&i<count-2){
              if(!j)coarse.push(a,a+k,a+i);
              if(j>=profiles.length-3)coarse.push(b,b+i,b+k)
            }
          }
        }
        detail.push([index.length,idx.length,coarse])
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
      mesh(geo,m)
    }
    function box(m,x,y,z,w,h,d,b=0){
      if(tier&&Math.max(w,h,d)<(tier===2?.076:.036))return;
      if(!b||tier){mesh(block,m,x,y,z,w,h,d);return}
      const a=w/2,t=h/2,l=d/2;
      b=min(a*.84,t*.84,l*.84,b);
      loft(m,[[y-t,a-b,l-b,x,z],[y-t+b,a,l,x,z],[y+t-b,a,l,x,z],[y+t,a-b,l-b,x,z]],.27,12)
    }
    function cyl(m,x,y,z,r,len,axis='z',n=12){
      if(tier&&r<(tier===2?.032:.015)&&len<.084)return;
      const g=new T.CylinderGeometry(r,r,len,tier?6:n);
      if(axis==='z')g.rotateX(PI/2);
      if(axis==='x')g.rotateZ(PI/2);
      mesh(g,m,x,y,z)
    }
    function hose(m,r,...pts){
      if(tier&&r<(tier===2?.021:.01))return;
      mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),pts.length*(tier?1:3),r,tier?4:6),m)
    }
    function along(a,b,draw){
      const v=V(...b).sub(V(...a)),len=v.length(),prev=frame;
      frame=frame.clone().multiply(M().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(up,v.normalize())).setPosition(...a));
      draw(len);frame=prev
    }
    function sleeve(a,b,r){
      along(a,b,L=>{
        loft(canvas,[-.12,.04,.21,.33,.39,.45,.63,.72,.78,.87,1,1.12].map((f,i)=>{
          const w=r*[.58,1,1.05,1,.93,1.03,.95,.81,.94,.87,.81,.45][i];
          return [L*f,w,w*.96]
        }),.86,14,.053);
        cyl(web,0,L*.84,0,r*.907,.037,'y')
      })
    }
    build({local,loft,box,cyl,pad,hose,sleeve,along});
    // Voxel density estimates ambient occlusion around folds, pockets and fittings.
    const bounds=new T.Box3().setFromArray(xyz),density=50;
    const size=bounds.getSize(V()).multiplyScalar(density).ceil().addScalar(12),w=size.x,wh=w*size.y;
    const field=new Float32Array(wh*size.z),tmp=new Float32Array(field.length);
    // Keep the precise original JS double samples and operation order.
    // Flat scratch avoids tens of thousands of Vector3s on a cold outfit.
    const q=new Float64Array(xyz.length);
    for(let i=0;i<q.length;i+=3){
      q[i]=(xyz[i]-bounds.min.x)*density+6;
      q[i+1]=(xyz[i+1]-bounds.min.y)*density+6;
      q[i+2]=(xyz[i+2]-bounds.min.z)*density+6
    }
    for(let i=0;i<index.length;i+=3){
      const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3;
      const x=q[a],y=q[a+1],z=q[a+2];
      const u=q[b]-x,v=q[b+1]-y,r=q[b+2]-z;
      const U=q[c]-x,VY=q[c+1]-y,R=q[c+2]-z;
      const steps=Math.ceil(max(Math.sqrt(u*u+v*v+r*r),Math.sqrt(U*U+VY*VY+R*R),1));
      for(let j=0;j<=steps;j++)for(let l=0;l<=steps-j;l++){
        const t=j/steps,f=l/steps;
        field[(x+u*t+U*f|0)+(y+v*t+VY*f|0)*w+(z+r*t+R*f|0)*wh]=1
      }
    }
    for(const d of [1,w,wh]){
      for(let i=d;i<field.length-d;i++)tmp[i]=.5*field[i]+.25*(field[i-d]+field[i+d]);
      for(let i=d;i<field.length-d;i++)field[i]=.5*tmp[i]+.25*(tmp[i-d]+tmp[i+d])
    }
    for(let i=0;i<q.length;i+=3){
      const offset=(q[i]+normal[i]*1.57|0)+(q[i+1]+normal[i+1]*1.57|0)*w+(q[i+2]+normal[i+2]*1.57|0)*wh;
      shade[i/3]=max(.18,min(1,1.13-1.55*field[offset]))
    }
    const g=new T.BufferGeometry();
    for(const [key,items,len] of [['position',xyz,3],['normal',normal,3],['finish',material,4],['ao',shade,1]])
      g.setAttribute(key,new T.Float32BufferAttribute(items,len));
    g.setIndex(index);g.computeBoundingSphere();
    if(detail.length){
      const far=new T.BufferGeometry();let cursor=0,ix=[];
      for(const [at,n,replacement] of detail){
        for(;cursor<at;cursor++)ix.push(index[cursor]);
        for(const k of replacement)ix.push(k);cursor=at+n
      }
      far.setIndex(ix.concat(index.slice(cursor)));
      far.attributes={...g.attributes};far.boundingSphere=g.boundingSphere;
      g.userData.far=far
    }
    return g
  }
  function torso({local,loft,box,cyl,hose,pad},role){
    // Canted tactical vest and angled cut plate. The shoulder pocket is
    // farther back on the trigger side to make room for the stock.
    local(0,0,-.041,.12,-.25,0,()=>{
      loft(slate,[[-.34,.203,.134],[-.24,.218,.141],[-.186,.196,.131],[-.08,.225,.154],[.053,.239,.167],[.204,.26,.155],[.27,.227,.117],[.323,.121,.095]],.79,20,.041);
      loft(ash,[[-.157,.213,.177],[-.133,.234,.19],[.02,.245,.195],[.164,.221,.182],[.25,.177,.156],[.26,.157,.132]],.45,16);
      for(let k=-1;k<=1;k++){
        const x=k*.12;
        box(rubber,x,-.032,.199,.101,.182,.061,.01);
        box(canvas,x,-.066,.215,.113,.157,.081,.012);
        box(web,x,-.037,.254,.118,.046,.017,.006);
        hose(ash,.007,[x-.026,-.013,.262],[x-.028,.06,.199],[x+.013,.053,.188]);
        box(web,x,-.061,.264,.021,.097,.009);
        box(iron,x,-.068,.27,.03,.033,.011);
        box(tarp,x,-.068,.278,.018,.014,.006);
        box(tarp,x,.072,.198,.105,.022,.008);
        box(slate,x,-.215,.164,.112,.079,.074,.009);
        box(web,x,-.192,.198,.093,.03,.017)
      }
      for(const k of [-1,1]){
        hose(canvas,.039,[k*.154,.173,.155],[k*.179,.28,.099],[k*.175,.301,-.043],[k*.15,.16,-.14]);
        box(rubber,k*.171,.222,.14,.079,.06,.052,.009);
        box(paint,k*.171,.221,.167,.061,.032,.015);
        box(ash,k*.227,-.162,.065,.082,.136,.137,.014);
        box(tarp,k*.227,-.122,.075,.088,.025,.14);
        box(canvas,k*.161,.09,-.187,.115,.31,.151,.028)
      }
      box(iron,0,-.207,.213,.08,.048,.024,.007);
      box(ash,0,.044,-.204,.289,.404,.176,.035);
      for(let i=0;i<6;i++)box(web,0,-.073+.048*i,-.286,.265,.026,.02);
      box(tarp,0,.148,.19,.213,.092,.018,.007);
      box(body,0,.148,.205,.195,.072,.017);
      for(let k=-1;k<=1;k++)local(k*.044,.148,.218,0,0,-.34,()=>box(patch,0,0,0,.027,.047,.006));
      cyl(rubber,.234,.316,-.228,.007,.404,'y');
      box(iron,.234,.171,-.228,.059,.119,.073,.012)
    });
    // Role kits are geometric silhouettes, with a common red IFF light.
    local(0,0,-.041,.12,-.25,0,()=>{
      if(role==='scout'){
        box(slate,.15,.099,-.293,.217,.42,.17,.029);
        for(let j=-1;j<2;j++){
          const x=.127+.081*j,h=.583-j*.082;
          cyl(iron,x,.212,-.316,.023,.33,'y');
          cyl(wire,x,h*.53,-.316,.009,h,'y');
          cyl(beacon,x,h,-.316,.017,.068,'y')
        }
        for(const k of [-1,1]){
          hose(wire,.025,[k*.142,.14,.21],[k*.183,.267,.105],[k*.183,.311,-.027],[k*.15,.168,-.181]);
          box(rubber,k*.121,.071,.254,.103,.173,.092,.014);
          cyl(steel,k*.121,.108,.312,.042,.048);
          cyl(glass,k*.121,.108,.336,.032,.019);
          cyl(beacon,k*.121,.108,.348,.015,.009)
        }
      }
      if(role==='engineer'){
        box(amber,0,.03,-.313,.431,.471,.222,.033);
        box(body,0,.036,-.414,.369,.322,.059,.013);
        for(let j=0;j<6;j++)box(steel,0,-.09+j*.048,-.443,.341,.018,.014);
        for(const k of [-1,1]){
          const x=k*.227;
          local(x,.194,-.282,0,0,-k*.236,()=>{
            cyl(iron,0,0,0,.087,.44,'y');cyl(amber,0,.024,0,.091,.231,'y');
            cyl(slate,0,.249,0,.061,.073,'y');cyl(steel,0,.284,0,.045,.034,'y')
          });
          hose(amber,.039,[x,.087,.128],[x,.288,.107],[x,.32,-.038],[x,.139,-.218]);
          hose(rubber,.014,[x,-.07,.142],[x,.174,.167],[x,.353,.058],[x,.42,-.226],[x*1.159,.5,-.257]);
          box(amber,k*.124,.087,.211,.147,.125,.036,.011);
          for(let j=-1;j<2;j++)local(k*.124+j*.041,.09,.238,0,0,-.44,()=>box(body,0,0,0,.019,.083,.013))
        }
      }
      if(role==='commander'){
        for(const k of [-1,1]){
          box(crimson,k*.16,.226,.173,.098,.135,.041,.011);
          for(let j=-1;j<=1;j++)box(gold,k*.16,.22+j*.027,.196,.064,.013,.01);
          local(k*.182,.258,-.091,0,0,-k*.122,()=>{
            box(wine,0,0,0,.157,.125,.349,.027);
            box(gold,0,.058,0,.15,.019,.355,.006)
          });
          hose(gold,.011,[k*.203,.293,.089],[k*.219,.23,.169],[k*.158,.037,.235],[k*.036,.064,.238])
        }
        box(crimson,0,.147,.23,.183,.096,.034,.009);
        for(let k=0;k<3;k++)local((k-1)*.054,.147,.257,0,0,.79,()=>box(gold,0,0,0,.033,.033,.016))
      }
      if(role==='heavy'){
        loft(iron,[[-.199,.258,.15],[-.142,.258,.16],[.122,.27,.158],[.26,.226,.147],[.309,.17,.14]],.52,16);
        for(const side of [-1,1]){
          local(side*.121,.152,.205,0,side*.09,side*.114,()=>{
            box(body,0,0,0,.226,.192,.046,.016);
            box(plate,0,0,.024,.218,.182,.046,.023);
            for(let i=-1;i<2;i++)box(ash,0,i*.034,.047,.151,.016,.008,.003);
            for(const k of [-1,1])cyl(steel,k*.077,.066,.044,.009,.007)
          });
          local(side*.19,.263,.045,.13,side*.15,-side*.22,()=>{
            box(iron,0,0,0,.123,.248,.326,.036);
            box(rescueTan,side*.017,.04,0,.116,.141,.34,.019);
            box(rubber,side*.016,.071,0,.119,.019,.343)
          });
          box(ash,side*.24,-.122,.025,.156,.252,.168,.029);
          box(slate,side*.24,-.112,.114,.166,.111,.035,.008);
          box(tarp,side*.24,-.132,.129,.156,.032,.012)
        }
        box(rubber,0,.063,-.255,.422,.453,.233,.029);
        box(plate,0,.135,-.353,.399,.236,.073,.017);
        for(let i=0;i<4;i++)box(iron,0,.06+i*.045,-.392,.36,.028,.029);
        for(let i=0;i<13;i++){
          const x=.218-.034*i,y=.215-i*.022;
          local(x,y,.271+.026*sin(i*.31),0,0,-.4,()=>{
            cyl(copper,0,0,0,.015,.114,'y',8);
            cyl(iron,0,-.012,0,.016,.038,'y',8);
            pad(point,0,.062,0,.011,.026,.011)
          })
        }
      }else if(role==='medic'){
        box(rescue,0,.033,-.341,.417,.481,.151,.04);
        box(teal,0,.114,-.429,.382,.195,.046,.011);
        crossMark(box,0,.118,-.461,.168,rescue);
        box(slate,0,-.062,-.418,.373,.084,.035,.007);
        for(const k of [-1,1]){
          box(teal,k*.215,.084,-.322,.063,.157,.173,.014);
          cyl(steel,k*.199,.054,-.336,.059,.48,'y');
          cyl(iron,k*.199,.294,-.336,.043,.031,'y');
          cyl(teal,k*.199,.177,-.336,.062,.121,'y');
          hose(rescue,.045,[k*.141,.146,.186],[k*.164,.28,.128],[k*.168,.308,.014],[k*.158,.201,-.172]);
          local(k*.122,.114,.209,0,0,k*.22,()=>{
            box(rescue,0,0,0,.073,.24,.05,.014);
            box(teal,0,-.045,.027,.075,.037,.019)
          })
        }
        box(teal,0,.134,.228,.14,.128,.042,.015);
        crossMark(box,0,.134,.254,.092,rescue)
      }else if(role==='sniper'){
        pad(leaf,0,.222,-.032,.355,.13,.281);
        for(let j=0;j<45;j++){
          const a=j*2*PI/45,l=.109+.107*(1+sin(j*5))+.186*max(0,-cos(a));
          const x=.312*sin(a),z=.263*cos(a);
          local(x,.302,z,.124*cos(a),a,.131*sin(a),()=>{
            box(j%4===3?moss:j%2?leaf:reed,0,-l/2,.018,.07,l,.021,.008)
          })
        }
        for(let i=0;i<5;i++){
          const a=i*.055-.12;
          cyl(body,a,-.16,-.333,.031,.38,'y');
          cyl(leaf,a,-.089,-.333,.033,.216,'y')
        }
      }else{
        // Antenna and comms cable for patrol leaders.
        hose(rubber,.012,[.198,.251,-.11],[.252,.225,.111],[.23,.043,.189],[.164,-.014,.219]);
        box(iron,.182,.119,.212,.072,.119,.045,.016);
        for(let j=0;j<4;j++)box(tarp,.182,.114+j*.013,.237,.052,.007,.006);
        box(amber,.184,.092,.236,.036,.008,.006)
      }
    })
  }
  function crossMark(box,x,y,z,d,mat){
    box(mat,x,y,z,d*.37,d,.008);box(mat,x,y,z,d,d*.37,.009)
  }
  function hipGear({pad,loft,box}){
    pad(ash,0,-.012,0,.233,.127,.174);
    loft(web,[[-.026,.217,.153],[.008,.228,.158],[.045,.223,.153]],.65,14);
    for(let j=-1;j<=1;j++)box(iron,j*.057,.024,.155,.038,.052,.018,.008)
  }
  function helmet({loft,pad,box,cyl,hose,local},role){
    // Armoured mandible, fabric hood, optical bridge, comms headset.
    local(0,0,0,0,0,0,()=>{
      loft(body,[[-.233,.106,.103,0,-.046],[-.179,.118,.116,0,-.013],[-.149,.098,.117,0,.029],[-.102,.123,.147,0,.023],[.008,.14,.162],[.139,.138,.148],[.211,.076,.096]],.84,18,.019);
      for(let i=0;i<3;i++)local(0,-.206+i*.029,-.04,.23,0,.091*(i-1),()=>pad(slate,0,0,0,.143,.054,.147));
      loft(iron,[[-.148,.046,.032,0,.113],[-.104,.088,.044,0,.126],[-.041,.069,.045,0,.143],[.007,.026,.027,0,.16]],.58,12);
      for(let i=0;i<4;i++)box(rubber,0,-.116+i*.019,.171+i*.005,.074,.01,.01);
      loft(rubber,[[.065,.166,.191],[.099,.176,.212],[.125,.168,.203]],.74,20);
      loft(paint,[[.101,.184,.216],[.135,.186,.206],[.179,.173,.185],[.219,.136,.159],[.245,.097,.115],[.253,.05,.083]],.8,20);
      for(const k of [-1,1]){
        cyl(iron,k*.154,.012,-.011,.093,.061,'x');
        cyl(rubber,k*.183,.008,-.011,.079,.025,'x');
        cyl(paint,k*.201,.009,-.011,.058,.017,'x');
        for(let i=0;i<3;i++)box(iron,k*.211,.01+i*.017,-.01,.006,.006,.071);
        cyl(iron,k*.214,-.016,-.011,.012,.01,'x');
        box(iron,k*.173,.122,-.027,.038,.044,.184,.008);
        for(let i=0;i<4;i++)box(rubber,k*.192,.127,-.087+i*.039,.01,.018,.021);
        hose(ash,.013,[k*.178,.006,-.095],[k*.189,.088,-.132],[k*.126,.172,-.151],[k*.061,.182,-.162]);
        hose(iron,.009,[k*.144,-.021,.02],[k*.117,-.076,.121],[k*.065,-.114,.147]);
        local(.069*k,.028,.148,0,.21*k,.076*k,()=>{
          box(rubber,0,0,0,.147,.098,.069,.017);
          box(iron,0,.001,.023,.133,.077,.051,.015);
          box(glass,0,.001,.044,.12,.064,.025,.011);
          box(hot,0,.006,.057,.104,.028,.007,.003);
          box(steel,-.008,.025,.058,.083,.003,.003);
          box(rubber,.036*k,.001,.063,.005,.036,.003);
          box(core,-.009,.012,.061,.057,.005,.001)
        });
        // Stowed night optics with inset lenses.
        if(role!=='rifle')continue;
        cyl(rubber,.048*k,.213,.181,.042,.127);
        cyl(iron,.048*k,.213,.228,.049,.032);
        cyl(glass,.048*k,.213,.247,.037,.012);
        cyl(steel,.048*k-.012,.223,.255,.008,.002)
      }
      if(role==='rifle')box(iron,0,.148,.212,.087,.108,.047,.011);
      if(role==='rifle')box(rubber,0,.161,.231,.057,.069,.023);
      hose(rubber,.008,[.184,-.012,.029],[.141,-.101,.14],[.062,-.11,.187]);
      pad(iron,.061,-.111,.187,.034,.019,.019)
    });
    if(role==='scout'){
      loft(slate,[[.088,.184,.216],[.119,.192,.232],[.233,.163,.181],[.272,.104,.115]],.66,16);
      for(const k of [-1,1]){
        box(wire,k*.177,.048,.028,.053,.21,.124,.021);
        local(k*.052,.131,.214,0,k*.218,0,()=>{
          cyl(rubber,0,0,.024,.06,.162);
          cyl(iron,0,0,.088,.069,.033);
          cyl(glass,0,0,.114,.054,.017);
          cyl(beacon,0,0,.128,.033,.017);
          cyl(rescue,0,0,.135,.017,.009)
        })
      }
    }
    if(role==='commander'){
      local(.018,.151,0,0,0,.226,()=>{
        loft(wine,[[-.061,.18,.217],[-.014,.203,.229],[.031,.222,.236],[.096,.214,.194,.015],[.145,.131,.132,.044]],.82,20,.044);
        loft(crimson,[[-.01,.197,.229],[.039,.229,.243],[.107,.211,.21,.025],[.155,.109,.13,.028]],.83,20,.031);
        box(wine,-.074,.058,.228,.111,.107,.018,.008);
        local(-.074,.058,.24,0,0,.78,()=>box(gold,0,0,0,.058,.058,.012,.005))
      });
      box(gold,0,-.116,.178,.089,.017,.01)
    }
    if(role==='engineer'||role==='shield'){
      const rim=role==='engineer'?amber:guard;
      loft(rim,[[.071,.187,.227],[.128,.207,.239],[.19,.197,.227],[.243,.149,.181],[.271,.082,.113]],.66,18);
      box(iron,0,.088,.232,.354,.051,.078,.014);
      box(rim,0,.131,.244,.367,.052,.051,.016);
      for(const k of [-1,1]){
        box(rim,k*.156,.017,.204,.071,.178,.049,.014);
        box(glass,k*.165,.032,.226,.014,.082,.018);
        cyl(iron,k*.097,-.096,.17,.061,.077);
        cyl(body,k*.097,-.096,.214,.05,.018);
        cyl(rim,k*.097,-.096,.219,.035,.018);
        cyl(iron,k*.097,-.096,.228,.026,.007)
      }
    }
    if(role==='heavy'){
      loft(body,[[.041,.197,.225],[.106,.216,.232],[.161,.204,.234],[.236,.164,.179],[.282,.107,.147]],.65,16);
      loft(plate,[[.099,.202,.24],[.141,.216,.246],[.19,.193,.235],[.237,.161,.204],[.284,.101,.151],[.299,.064,.118]],.53,16);
      box(slate,0,.095,.245,.329,.034,.031,.008);
      box(iron,0,-.077,.177,.209,.128,.077,.019);
      for(let i=0;i<5;i++)box(rubber,0,-.109+i*.017,.217,.164,.009,.008);
      for(const k of [-1,1]){
        local(k*.147,-.032,.164,0,k*.41,k*.29,()=>{
          box(plate,0,0,0,.094,.159,.073,.019);
          cyl(iron,0,.05,.039,.021,.018);
          cyl(amber,0,.05,.049,.009,.004)
        });
        box(patch,k*.114,.159,.231,.045,.073,.017,.005);
        box(rescueTan,k*.198,.012,-.005,.085,.176,.216,.019)
      }
    }
    if(role==='medic'){
      loft(rescue,[[.076,.182,.214],[.122,.197,.225],[.191,.183,.209],[.246,.149,.159],[.266,.098,.123]],.72,20);
      loft(teal,[[.094,.199,.232],[.132,.204,.233],[.151,.201,.233]],.72,20);
      box(teal,0,.179,.219,.149,.14,.032,.014);
      crossMark(box,0,.178,.239,.107,rescue);
      for(const k of [-1,1]){
        cyl(teal,k*.209,.008,-.011,.073,.022,'x');
        box(rescue,k*.221,.009,-.011,.01,.082,.026);
        box(rescue,k*.221,.009,-.011,.01,.024,.078)
      }
    }
    if(role==='sniper'){
      loft(leaf,[[.051,.192,.244],[.138,.218,.251],[.199,.187,.228],[.256,.152,.184],[.285,.084,.119]],.77,20,.044);
      for(let j=0;j<27;j++){
        const a=j*2*PI/27;
        if(cos(a)>.64)continue;
        local(.199*sin(a),.086,.229*cos(a),-.24,a,.13*sin(j),()=>{
          const h=.241+.133*cos(4*j)+.052;
          box(j%4===3?moss:j%2?leaf:reed,0,-h/2,0,.091,h,.037,.007)
        })
      }
      for(let j=0;j<13;j++){
        const a=(j/13-.5)*2.3;
        local(.19*sin(a),.204,.235*cos(a),.21,a,.35,()=>{
          pad(j%2?moss:reed,0,.021,0,.036,.074,.026)
        })
      }
      box(leaf,0,-.086,.178,.187,.136,.041,.019);
      for(let i=0;i<4;i++)box(moss,0,-.122+i*.023,.201,.162,.013,.009);
      cyl(iron,.089,.045,.194,.06,.092);cyl(glass,.089,.045,.244,.053,.01);
      cyl(hot,.089,.045,.253,.024,.007);
    }
  }
  function riotShield({loft,box,local,cyl,hose}){
    const mat=guard;
    loft(body,[[-.709,.302,.041],[-.659,.373,.054],[.219,.373,.054],[.319,.307,.055],[.386,.261,.051]],.34,12);
    box(mat,0,-.211,.054,.712,.865,.051,.032);
    box(guard,0,.299,.058,.582,.134,.052,.026);
    box(slate,0,.177,.089,.625,.164,.055,.017);
    box(rubber,0,.177,.122,.491,.122,.039,.011);
    box(glass,0,.177,.144,.434,.062,.017,.003);
    box(wire,0,.203,.156,.417,.007,.008);
    for(const k of [-1,1]){
      local(k*.336,-.216,.054,0,-k*.36,0,()=>{
        box(iron,0,0,0,.104,.893,.087,.016);
        box(mat,k*.039,0,.042,.041,.826,.033,.007);
        for(let j=0;j<5;j++)cyl(steel,0,-.363+j*.184,.043,.013,.013);
        box(amber,0,.264,.054,.046,.15,.018,.004)
      });
      hose(iron,.018,[.174*k,-.221,-.047],[.174*k,-.219,-.136],[.174*k,.057,-.136],[.174*k,.073,-.047]);
      for(let i=0;i<3;i++)local(k*.093,-.216-.079*i,.089,0,0,k*.478,()=>box(i===0?rescue:steel,0,0,0,.211,.026,.011));
      box(iron,k*.234,-.547,.087,.116,.094,.019,.008);
      for(let j=0;j<3;j++)box(slate,k*.234,-.577+j*.028,.098,.083,.011,.009)
    }
    for(let i=0;i<9;i++)local((i-4)*.055,-.026,.091,0,0,-.358,()=>box(i%2?amber:rubber,0,0,0,.048,.092,.012));
    box(iron,0,-.62,.09,.367,.046,.012)
  }
  function upperArm({sleeve,pad,box,cyl,local},role){
    const heavy=role==='heavy',medic=role==='medic',sniper=role==='sniper';
    sleeve([0,0,0],[0,-.347,0],heavy?.119:.103);
    pad(ash,.01,-.021,0,.117,.123,.109);
    const cover=heavy?plate:medic?rescue:sniper?leaf:
      role==='commander'?crimson:role==='engineer'?amber:role==='scout'?wire:role==='shield'?guard:paint;
    local(.066,-.074,0,0,0,.136,()=>{
      box(body,0,0,0,.104,.196,.211,.027);
      box(cover,.025,.012,0,.103,.187,.219,.031);
      box(heavy?amber:medic?teal:sniper?moss:role==='commander'?gold:patch,.078,.023,0,.012,.055,.191,.004);
      for(const k of [-1,1])cyl(steel,.077,.056,.076*k,.009,.011,'x');
      if(medic){
        box(teal,.085,.023,0,.009,.123,.117);
        box(rescue,.093,.023,0,.008,.097,.032);
        box(rescue,.094,.023,0,.008,.032,.097)
      }
      if(heavy){
        box(plate,.029,-.112,0,.131,.118,.189,.021);
        for(const k of [-1,1])box(iron,.097,-.112+.027*k,0,.009,.018,.143)
      }
    });
    pad(slate,0,-.329,0,.089,.082,.086)
  }
  function lowerArm({sleeve,box,pad,cyl},role){
    sleeve([0,0,0],[0,-.361,0],role==='heavy'?.105:.086);
    pad(body,.012,-.02,0,.092,.108,.089);
    box(role==='heavy'?plate:paint,.056,-.078,0,.095,.164,.133,.028);
    for(let j=0;j<3;j++)box(ash,.105,-.095+j*.031,0,.01,.012,.094);
    cyl(body,0,-.298,0,.077,.089,'y');
    cyl(role==='medic'?teal:slate,0,-.317,0,.078,.029,'y')
  }
  function palm({pad,box}){
    pad(leather,0,0,0,.069,.076,.09);
    for(let i=0;i<4;i++){
      pad(body,-.043,.044-.028*i,.045,.047,.018,.054);
      box(rubber,.044,.045-.028*i,.023,.046,.017,.058,.005)
    }
    pad(body,-.025,.057,-.053,.039,.029,.063);
    sceneryObjects(()=>{
      box(ash,.058,.004,-.011,.026,.093,.064,.008);
      for(let j=0;j<3;j++)box(iron,.072,.035-j*.032,.008,.013,.023,.045,.004)
    })
  }
  function carbine({box,pad,cyl,hose,local},role){
    box(rubber,0,-.018,.111,.084,.107,.255,.015);
    box(iron,0,0,.307,.087,.123,.282,.012);
    box(iron,0,-.097,.235,.065,.154,.073,.009);
    box(iron,0,.008,.579,.091,.093,.33,.016);
    for(let i=0;i<10;i++){
      box(rubber,0,.058,.341+i*.038,.083,.018,.025);
      box(rubber,0,.008,.47+i*.027,.096,.037,.016)
    }
    cyl(iron,0,.009,.802,.023,.193);
    cyl(rubber,0,.009,.901,.036,.173);
    cyl(iron,0,.009,.988,.034,.012);
    cyl(rubber,0,.009,.996,.022,.006);
    cyl(iron,0,.116,.25,.057,.152);
    cyl(glass,0,.116,.329,.046,.013);
    cyl(hot,.01,.118,.337,.016,.004);
    box(iron,0,.082,.666,.023,.081,.035);
    box(iron,.059,.032,.681,.049,.051,.148,.006);
    cyl(hot,.058,.032,.756,.017,.005);
    if(role==='heavy'){
      box(iron,0,0,.434,.126,.146,.481,.03);
      box(ash,0,.077,.431,.137,.033,.44,.009);
      for(let i=0;i<9;i++)box(plate,0,0,.531+i*.028,.125,.113,.016);
      cyl(iron,0,.009,.947,.036,.421);
      cyl(rubber,0,.009,1.141,.049,.119);
      cyl(steel,0,.009,1.191,.051,.01);
      cyl(body,0,.009,1.203,.029,.014);
      for(const k of [-1,1])local(k*.053,-.079,.81,0,0,0,()=>{
        cyl(body,0,0,0,.019,.313);
        cyl(plate,0,0,.146,.031,.064)
      })
    }
    if(role==='sniper'){
      cyl(iron,0,.124,.351,.058,.417);
      cyl(moss,0,.124,.518,.074,.168);
      cyl(rubber,0,.124,.593,.077,.028);
      cyl(glass,0,.124,.61,.065,.017);
      cyl(hot,0,.124,.627,.031,.017);
      cyl(slate,0,.196,.344,.039,.056,'y');
      cyl(iron,0,.009,1.161,.024,.401);
      cyl(moss,0,.009,1.316,.043,.206);
      cyl(body,0,.009,1.417,.024,.011);
      for(let i=0;i<7;i++)cyl(i%2?reed:leaf,0,.009,.75+i*.038,.036,.032);
      for(let i=0;i<6;i++)box(i%2?reed:moss,0,.021,.44+i*.049,.102,.102,.023,.006)
    }
    if(role==='medic'){
      box(teal,0,.014,.487,.095,.076,.162,.009);
      for(let i=0;i<4;i++)box(slate,0,.017,.429+i*.037,.098,.037,.024);
      box(rescue,0,.012,.651,.1,.079,.142,.008)
    }
    for(const k of [-1,1])for(let j=0;j<4;j++)
      cyl(steel,k*.045,-.02,.203+j*.061,.007,.006,'x',6)
  }
  function magazine({box,cyl,local},role){
    if(role==='heavy'){
      box(ash,0,-.096,0,.154,.189,.163,.019);
      box(rubber,0,-.177,0,.163,.03,.17,.007);
      for(let i=0;i<7;i++)local(-.072-.036*sin(i*.432),.047-i*.016,0,.02,0,-.44+i*.14,()=>{
        cyl(copper,0,0,0,.012,.129)
      })
    }else{
      local(0,-.069,0,-.174,0,0,()=>{
        box(slate,0,0,0,.07,.177,.106,.009);
        for(let j=0;j<3;j++)box(iron,0,0,.037*(j-1),.074,.148,.014);
        box(body,0,-.084,0,.078,.029,.115,.009)
      })
    }
  }
  function thigh({loft,pad,box,cyl}){
    loft(canvas,[[-.556,.06,.067],[-.49,.102,.119],[-.456,.099,.1],[-.391,.113,.114],[-.357,.097,.112],[-.313,.116,.119],[-.241,.132,.134],[-.136,.134,.153],[.016,.117,.131],[.07,.074,.074]],.9,14,.043);
    for(const y of [-.256,-.116])loft(web,[[y-.017,.138,.15],[y+.018,.138,.148]],.87,14);
    box(paint,.098,-.116,.103,.054,.044,.026,.006);
    box(iron,.098,-.116,.118,.029,.023,.008);
    box(ash,.11,-.193,.042,.094,.201,.164,.019);
    box(web,.116,-.139,.061,.094,.087,.163,.014);
    box(slate,.159,-.169,.074,.012,.07,.034);
    pad(slate,0,-.502,.019,.116,.105,.123)
  }
  function shin({loft,pad,box,cyl}){
    loft(ash,[[-.498,.063,.072],[-.39,.093,.091],[-.331,.105,.112],[-.301,.088,.103],[-.251,.097,.103],[-.181,.102,.11],[-.114,.096,.11],[-.032,.093,.098],[.066,.084,.086]],.91,14,.06);
    pad(rubber,0,-.02,.088,.106,.126,.063);
    box(paint,0,-.023,.123,.172,.193,.072,.032);
    for(let i=0;i<3;i++)box(ash,0,-.063+.041*i,.158,.116,.012,.007);
    for(const k of [-1,1])for(const j of [-1,1])cyl(iron,.065*k,.061*j-.024,.152,.008,.012);
    cyl(rubber,0,-.129,0,.107,.042,'y');
    cyl(leather,0,-.39,0,.099,.138,'y');
    for(let i=0;i<4;i++){
      box(ash,0,-.427+i*.029,.095,.081,.009,.012);
      for(const k of [-1,1])cyl(steel,.043*k,-.427+i*.029,.093,.006,.009)
    }
  }
  function boot({loft,pad,box}){
    loft(leather,[[-.103,.097,.17,0,.059],[-.042,.101,.174,0,.055],[-.008,.095,.149,0,.029],[.057,.092,.094],[.122,.086,.089]],.6,12);
    box(rubber,0,-.113,.063,.207,.045,.353,.018);
    pad(ash,0,-.056,.174,.094,.05,.067);
    for(let j=0;j<6;j++)box(body,0,-.136,-.074+.055*j,.198,.015,.039)
  }
  function materials(){
    const data=new Uint8Array(256*256*4);
    let seed=2327;
    const rand=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
    for(let i=0;i<data.length;i+=4){
      const x=(i>>2)&255,y=i>>10;
      data[i]=255*rand();
      data[i+1]=((x+y)%4<2?105:148)+(rand()-.5)*97;
      data[i+2]=255*(rand()>.986?1:0);
      data[i+3]=255
    }
    const grain=new T.DataTexture(data,256,256);
    grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.generateMipmaps=true;grain.minFilter=T.LinearMipMapLinearFilter;grain.magFilter=T.LinearFilter;grain.needsUpdate=true;
    return {grain}
  }
  function armor(grain,role){
    const tint={commander:0x9c9191,engineer:0xffd596,shield:0xb9d3e7,scout:0x98d7e6,sniper:0xd4e58b,medic:0xc9ffff,heavy:0xf9d1bb};
    return new T.ShaderMaterial({
      uniforms:{roleTint:{value:new T.Color(tint[role]||0xffffff)},wear:{value:grain},warning:{value:0},flash:{value:0}},
      vertexShader:`
        attribute vec4 finish;
        attribute float ao;
        varying vec3 N,P,U;
        varying vec4 F;
        varying float shadow;
        void main(){
          vec4 wp=modelMatrix*vec4(position,1.);
          P=wp.xyz;N=mat3(modelMatrix)*normal;F=finish;U=position;shadow=ao;
          gl_Position=projectionMatrix*viewMatrix*wp;
        }`,
      fragmentShader:`
        uniform sampler2D wear;
        uniform vec3 roleTint;
        uniform float warning,flash;
        varying vec3 N,P,U;
        varying vec4 F;
        varying float shadow;
        void main(){
          vec3 v=cameraPosition-P;
          float dist=length(v);v=normalize(v);
          vec3 n=normalize(N),sun=normalize(vec3(-.58,.44,-.81));
          vec2 st=U.xy+U.z*vec2(.59,.64);
          vec3 tex=texture2D(wear,st*2.).rgb;
          float pattern=texture2D(wear,floor(st*102.)/2290.).r;
          float stain=texture2D(wear,st*.083).r;
          float weave=1.-step(.1,F.w),metal=min(F.w,1.);
          float edge=pow(1.-max(0.,dot(n,v)),3.);
          float top=max(.0,dot(n,sun)),spec=max(0.,dot(reflect(-v,n),sun));
          vec3 warm=vec3(1.,.71,.48);
          vec3 grain=F.rgb*(.74+.49*tex.r+.14*stain);
          grain*=mix(vec3(1.),roleTint,weave*.84);
          grain*=1.+weave*((tex.g-.5)*.69+(step(.53,pattern)-.5)*.56+(stain-.5)*.39);
          grain+=vec3(tex.b*.25*metal);
          vec3 c=grain*(vec3(.57,.68,.83)+n.y*.42+warm*top*1.52);
          c+=mix(vec3(.17,.27,.34),warm*.46,top)*edge*(.18+metal)*(.39+.93*tex.r);
          c+=warm*pow(spec,6.+57.*metal)*(.042+.86*metal);
          c*=shadow*(.67+.33*shadow);
          c+=edge*vec3(.035,.051,.063)*(.52+metal);
          c+=vec3(1.,.26,.1)*flash*.59;
          if(F.w>1.5)c=F.rgb*(1.48+warning*3.);
          c=mix(c,vec3(.36,.43,.49),1.-exp(-.00014*dist*dist));
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }`
    })
  }
  // A tier is shared between every instance of the same uniform. Keep
  // the complete skeleton at every distance, downsample only its surfaces.
  const reductions=new WeakMap();
  function reduced(geometry,tier){
    const entry=reductions.get(geometry);
    if(!entry||!tier)return geometry;
    return entry[tier]||=sceneryObjects(()=>batch(entry.draw,tier))
  }
  function uniform(draw){
    const g=batch(draw);reductions.set(g,{draw});return g
  }
  const kits=new Map(),clamp=(v,a=0,b=1)=>min(b,max(a,v));
  const extend=v=>{v=clamp(v);return v*v*(3-2*v)};
  function loadout(role){
    if(!kits.has(role)){
      const result={};
      for(const build of [torso,helmet,carbine,magazine,upperArm,lowerArm])
        result[build.name]=uniform(tools=>build(tools,role));
      if(role==='shield')result.shield=uniform(riotShield);
      kits.set(role,result)
    }
    return kits.get(role)
  }
  // Rigid meshes attached to skeletal pivots share buffers and move without
  // vertex skinning. The shadow projection sees the same bone transforms.
  window.makeInfantry=(role='rifle',operator=-1)=>{
    if(!['rifle','medic','heavy','sniper','shield','commander','engineer','scout'].includes(role))role='rifle';
    resource ||= materials();
    // The operator has tailored garments. Build the field meshes once,
    // only when a field actor actually needs them.
    if(operator<0&&!resource.hips)Object.assign(resource,{
      hips:uniform(hipGear),palm:uniform(palm),thigh:uniform(thigh),shin:uniform(shin),boot:uniform(boot)
    });
    // The lobby mounts the real carry model. Only a field actor needs
    // the AI carbine and base fatigues. The riot shield is still issued.
    const rig=operator<0||role==='shield'?loadout(role):null;
    const root=new T.Group(),mat=armor(resource.grain,role);
    const bone=(name,parent,x=0,y=0,z=0)=>{
      const j=new T.Bone();j.name=name;parent.add(j);j.position.set(x,y,z);return j
    };
    const garment=[];
    function part(parent,shape,side=1){
      const m=new T.Mesh(shape,mat);parent.add(m);m.scale.x=side;
      if(operator<0&&shape!==rig.carbine&&shape!==rig.magazine)garment.push([m,shape])
    }
    const heavy=role==='heavy',sniper=role==='sniper';
    const pelvis=bone('pelvis',root),spine=bone('spine',pelvis),chest=bone('chest',spine,0,.266,.042);
    const head=bone('head',chest),gun=bone('stock',chest),mag=bone('magazine',gun);
    const muzzle=bone('muzzle',gun,0,.009,sniper?1.43:heavy?1.21:1.012);
    if(operator<0)part(pelvis,resource.hips);
    if(operator<0){part(chest,rig.torso);part(head,rig.helmet)}
    if(operator<0){part(gun,rig.carbine);part(mag,rig.magazine)}
    const shield=role==='shield'?bone('riot shield',chest):null;
    if(shield)part(shield,rig.shield);
    const legs=[],arms=[];
    for(const k of [-1,1]){
      const side=k===1?'.L':'.R';
      const hip=bone('hip'+side,pelvis,.114*k,0,0);
      const knee=bone('knee'+side,hip,0,-.5,0);
      const ankle=bone('ankle'+side,knee,0,-.486,0);
      if(operator<0){part(hip,resource.thigh,k);part(knee,resource.shin);part(ankle,resource.boot)}
      legs.push({hip,knee,ankle,k});
      const shoulder=bone('shoulder'+side,chest,(heavy?.28:.254)*k,.223,-.009+.062*k);
      const elbow=bone('elbow'+side,shoulder,0,-.347,0);
      const wrist=bone('wrist'+side,elbow,0,-.361,0);
      if(operator<0){part(shoulder,rig.upperArm,k);part(elbow,rig.lowerArm,k);part(wrist,resource.palm,k)}
      arms.push({shoulder,elbow,wrist,k})
    }
    const baseGun=gun.children.find(n=>n.isMesh);
    const field=operator<0?sceneryObjects(()=>fieldArms.attach(T,batch,role,gun,mag,muzzle,baseGun,mat,tier=>{
      for(const [mesh,shape] of garment)mesh.geometry=reduced(shape,tier)
    })):null;
    if(field)root.userData.field=field.info;
    let carry=null,animateFace,pack;
    if(operator>=0){
      pack=bone('ruck',chest);
      fitUniform(root,operator,batch,part,mat);
      animateFace=portraits.create(head,operator);
      mag.visible=false;
      const cloth=mat.uniforms.roleTint.value;
      cloth.setHex([0xd9c3ab,0x73aed3,0xeeffff,0x91a2be,0xda7856,0x253044,0xfbc97c,0xdedfa0][operator]);
      root.userData.mount=(copy,id,cfg)=>{
        if(carry)gun.remove(carry.copy);
        const size=[.66,.63,.64,.65,.6,.65,.64,.63,.67,.59,.62,.59,.59,.59,.66][id];
        const support=[.38,.54,.58,.56,.69,.55,.56,.67,.422,.69,.66,.72,.74,.72,.07][id];
        const z=id===14?.06:.016;
        copy.rotation.set(0,PI,0);copy.position.set(0,0,z);copy.scale.setScalar(size);gun.add(copy);
        carry={copy,id,cfg,right:V(-.018,-.187*size,z-.054*size),left:V(.03,-(cfg.grip?.209:id===14?.213:.119)*size,z+size*support)};
        const wrap=!!cfg.grip||id===14;
        root.getObjectByName('cradle').visible=!wrap;
        root.getObjectByName('grasp').visible=wrap;
        root.userData.hold=carry
      }
    }
    const lens=new T.Sprite(new T.SpriteMaterial({map:glyph,blending:T.AdditiveBlending,transparent:true,depthWrite:false,color:0xff2b06}));
    head.add(lens);lens.position.set(0,.034,.228);
    const blast=new T.Sprite(lens.material.clone());blast.material.color.set(0xff972c);muzzle.add(blast);
    const Q=()=>new T.Quaternion(),down=V(0,-1,0),dir=V(),pole=V(),target=V(),bend=V(),axis=V(),q=Q(),q2=Q();
    // Solve each forearm against its weapon-space hand anchor. Elbows fold
    // outwards and down, also during the magazine hand-off.
    function reach(arm,pull,run){
      const {shoulder,elbow,wrist,k}=arm;
      if(carry)target.copy(k<0?carry.right:carry.left);
      else if(field)target.copy(k<0?field.info.right:field.info.left);
      else if(k<0)target.set(-.023,-.087,.232);
      else target.set(.023+(.021+mag.position.x)*pull,-.066+(mag.position.y-.028)*pull,.59+(mag.position.z-.59)*pull);
      target.applyQuaternion(gun.quaternion).add(gun.position);
      if(k>0&&shield?.visible)target.set(.174,-.083,-.136).applyQuaternion(shield.quaternion).add(shield.position);
      dir.subVectors(target,shoulder.position);
      const d=clamp(dir.length(),.054,.706);
      dir.normalize();pole.set(k*(.61+.12*run),-1,.046);
      pole.addScaledVector(dir,-pole.dot(dir)).normalize();
      const length=(.347*.347-.361*.361+d*d)/(2*d);
      bend.copy(dir).multiplyScalar(length).addScaledVector(pole,sqrt(max(0,.347*.347-length*length)));
      axis.copy(bend).normalize();
      shoulder.quaternion.setFromUnitVectors(down,axis);
      q.setFromUnitVectors(down,dir.multiplyScalar(d).sub(bend).normalize());
      elbow.quaternion.copy(shoulder.quaternion).invert().multiply(q);
      wrist.quaternion.copy(q).invert().multiply(gun.quaternion);
      if(k>0)wrist.rotation.z-=pull*.32;
    }
    let last=-1,prev=0,energy=0,gait=0,gaitPhase=0,ammo;
    const cloth=mat.uniforms.roleTint.value,original=cloth.clone();
    let side=-1;
    root.userData.role=role;
    Object.defineProperties(root.userData,{head:{value:head},chest:{value:chest},muzzle:{value:muzzle}});
    root.userData.update=(t,charge=0,hit=0,hp=1,stride=0,state={})=>{
      // The same soldier can later return from the pool in a different mode.
      const next=state.player?.side??-1;
      if(next!==side){
        side=next;
        if(side<0)cloth.copy(original);
        else if(side)cloth.setRGB(1.72,.51,.34);
        else cloth.setRGB(.34,1.27,1.68);
        lens.material.color.set(side===0?0x36ebff:0xff2b06)
      }
      const recycle=t<last||stride<gaitPhase;
      if(recycle){energy=0;prev=0;gait=0}
      const changed=state.player&&field&&state.player.weapon!==field.info.id;
      const dt=min(.12,max(.001,t-last)),shot=!recycle&&!changed&&!state.reload&&(state.ammo!==undefined?state.ammo<ammo:charge<prev&&prev>.75);
      if(changed)energy=0;
      ammo=state.ammo;
      last=t;prev=charge;energy=shot?1:max(0,energy-12*dt);
      // The operation controller stores 2.33 stride units per metre.
      const metres=state.player?.stats?stride/2.33:stride;
      const cycle=3.52*metres;
      gait+=(clamp((stride-gaitPhase)/dt*.37)-gait)*min(1,dt*10);
      gaitPhase=stride;
      const death=clamp(state.fall||0),fall=extend((death-.09)/.91);
      const crouch=clamp(state.crouch||0)*(1-fall);
      const lean=clamp(state.lean||0,-1,1)*(1-fall),aim=clamp(state.aimPitch||0,-.86,.97);
      const ready=clamp(state.alert??1),run=(state.sprint?1:0)*gait*(1-fall);
      const dead=hp<=0||death>0||state.player?.dead;
      if(dead)energy=0;
      const u=state.player;
      const reload=dead?0:clamp(u?.stats&&u.reload?1-(u.reload-s.time)/u.stats.load:state.reload||0);
      const lower=extend(reload/.21)*(1-extend((reload-.69)/.3));
      const pull=extend((reload-.03)/.19)*(1-extend((reload-.58)/.25));
      const detach=extend((reload-.22)/.16)*(1-extend((reload-.42)/.18));

      const walk=gait*(1-fall);
      const bob=((.022+.016*run)*cos(2*cycle)-.039)*walk;
      const sway=sin(cycle)*walk;
      // Move the centre of mass over the supporting boot. A held transfer,
      // a quick scan and the slower return run independently of respiration.
      const idle=carry&&!pref.reduced?1:0;
      const phase=t*(1.43+.058*(operator%4))+operator*1.19;
      const inhale=idle?sin(phase)-.16*sin(phase*2):0;
      const shift=idle?Math.tanh(1.64*sin(t*.67+operator)+.31*sin(t*1.46)):0;
      const check=idle?max(0,cos(t*.52+operator*1.36))**6:0;
      const weight=carry?.048*shift+.006*inhale:0;
      const x=.032*sway+.064*fall+weight;
      const y=-.268+(carry?.016+.011*shift*shift+.003*inhale:0)+bob-.454*crouch-.817*fall;
      const z=-.048-.246*crouch-.382*fall;
      pelvis.position.set(x,y,z);
      // Leg IK: feet stay on the deck while the pelvis sinks behind cover.
      for(const {k,hip,knee,ankle} of legs){
        const arc=k*sin(cycle);
        const dz=k*.154*(1-walk)+arc*walk*(.309+.085*run-.064*crouch)+.024+.213*crouch+.81*fall;
        const lift=max(0,k*cos(cycle))*(.192+.088*run)*walk;
        const dy=y+1.182-lift;
        const lateral=k*.118-weight,vertical=carry?Math.hypot(dy,lateral):dy;
        const d=clamp(Math.hypot(vertical,dz),.016,.9859);
        const bend=Math.acos(clamp((d*d+.25-.486*.486)/d,-1,1)),tilt=Math.atan2(dz,vertical);
        const shin=Math.acos(clamp((d*d+.486*.486-.25)/(.972*d),-1,1));
        hip.rotation.set(-tilt-bend,0,carry?Math.atan2(lateral,dy):k*(.074+.091*crouch+.17*fall),'ZXY');
        knee.rotation.set(bend+shin,0,0);
        q2.copy(hip.quaternion).multiply(knee.quaternion).invert();
        q.setFromEuler(axisEuler.set(.9*lift-1.24*fall,k*.14,k*.31*fall));
        ankle.quaternion.copy(q2).multiply(q)
      }
      const step=.026*sway,scan=(1-ready)*(.35*sin(t*.87)+.14*sin(t*2.1));
      const breath=carry?.008*inhale:.006*sin(t*3);
      const pitch=.155*crouch+.125*run-aim*.27-.105*hit-1.477*fall;
      spine.rotation.set(pitch,.036*sway+scan*.39,-.335*lean-.04*sway-.084*fall,'YXZ');
      chest.position.set(.047*lean,.266+breath,.042-.065*energy-.064*hit);
      chest.rotation.set(-.079*energy,.024*walk*sin(cycle+.241),-.049*hit);
      head.position.set(-.064+.029*run,.503+.016*lower,.09-.024*energy);
      head.rotation.set(.06-.58*aim-.117*run+.38*lower+.28*hit+.25*fall,
        .057+clamp(state.lookYaw||0,-.92,.92)+scan+.093*lower,-.11+.132*lean+.11*hit);
      gun.position.set(-.174+.044*run,.337-.067*lower-.04*run-.143*(1-ready)-.195*fall,.138-.087*energy+.067*lower);
      gun.rotation.set(-.024-.73*aim+.176*(1-ready)+.214*run+.285*lower-.12*energy+step+1.467*fall-.155*crouch,
        .124+.494*run+.298*lower+.28*fall,.089*run+.681*lower-.51*fall);
      if(shield){
        shield.visible=state.guardHp!==0;
        const lowered=extend((death-.19)/.56);
        shield.position.set(.109+.489*lowered,-.008+.018*sin(cycle)*walk-.253*fall,.609-.05*run-.678*fall);
        shield.rotation.set(-.05-.063*fall-.144*crouch,.032+.29*sin(Math.PI*lowered),-.064*lean+.244*fall);
        if(shield.visible){gun.position.x-=.18;gun.position.y+=.056;gun.rotation.y=.058+.042*lower}
      }

      if(state.ai&&!dead&&!carry){
        const tuck=clamp((Math.max(state.ai.duckUntil||0,state.ai.stunUntil||0)-(state.age||0))*4);
        const treat=clamp((state.aid||0)*7)*(1-lower);
        const runBank=state.ai.mode==='flank'?run*.105*(state.ai.wing||1):0;
        spine.rotation.x+=.24*tuck+.33*treat;
        spine.rotation.z+=runBank;
        head.rotation.x+=.25*tuck+.21*treat;
        gun.rotation.x+=.36*tuck+.56*treat;
        gun.rotation.z-=.27*tuck+.48*treat;
        gun.position.y-=.085*tuck+.12*treat
      }
      if(carry){
        const a=state.inspect||0,m=state.depart||0;
        const counter=idle*sin(t*.68+operator-.49),lag=idle*sin(phase-.57);
        const sweep=idle*sin(t*.56+operator+.76);
        const look=[.15,.235,.16,.12,.14,.22,.18,.1][operator]*sweep;
        const settle=idle*max(0,sin(t*.86+operator-.56))**8*(1-a)*(1-m);
        spine.rotation.set(.034-.025*inhale+.049*a-.047*check,
          -.24+.087*counter-.17*a+.116*check,-.053*shift+.022*counter-.06*m,'YXZ');
        chest.position.x=.016*counter;
        chest.position.z+=.007*inhale+.017*a;
        chest.rotation.set(.031-.022*lag-.045*a,.035*sweep+.062*check,-.057+.038*lag+.051*a);
        head.position.set(-.013,.478+.002*lag,.042+.008*a);
        head.rotation.set(-.028+.022*lag+.292*a+.092*settle-.04*check,
          .232+look-.06*counter-.138*a+.177*check,-.006+.06*a+.036*shift-.024*lag);
        animateFace(t,a,m);
        // Shoulder blades move before the forearms solve to the two grip points.
        for(const {shoulder,k} of arms){
          shoulder.position.y=.22+.009*lag+.021*a+.014*settle+k*(.008*counter-.012);
          shoulder.position.z=-.007+.055*k+.022*a+.012*inhale;
        }
        pack.rotation.set(.012*counter-.018*lag,-.027*counter,.022*shift-.018*lag);
        pack.position.y=-.004*lag;
        const small=carry.id===14;
        gun.position.set((small?-.073:-.097)+.022*counter-.031*a,
          .052+.011*lag+.136*a+.121*m+.046*settle,
          (small?.485:.35)+.009*counter+.035*a-.017*settle);
        gun.rotation.set(.53-.315*a-.35*m-.085*settle+.032*lag,
          small?.56:1.53-.24*m+.071*counter+.083*a,
          -.305+.274*a-.036*lag+.084*settle,'ZXY');
        for(const {shoulder,k} of arms){
          dir.copy(k<0?carry.right:carry.left).applyQuaternion(gun.quaternion).add(gun.position).sub(shoulder.position);
          const span=dir.length();
          if(span>.698)gun.position.addScaledVector(dir,(.698-span)/span)
        }
        if(state.salute){
          const tilt=a*(.17+.05*cos(t*2+operator));
          spine.rotation.y+=tilt;gun.rotation.z+=tilt;gun.rotation.y+=tilt*.7;
          head.rotation.y-=tilt*.62;head.rotation.z-=tilt*.42
        }
        lens.visible=false
      }else if(field){
        const distance=state.pos&&camera?state.pos.distanceTo(camera.position)*(camera.fov/67):0;
        field.update(state,distance,reload,pull,detach,energy,dt,dead);
        // Shoulder contact first. Bring the fore-end inward only when a
        // long stock, a bank or a reload would exceed the forearm span.
        if(!shield?.visible){
          const small=field.info.id===14;
          gun.position.z+=small?.077:0;
          gun.position.x+=small?.062:0;
          const shoulder=arms[1].shoulder.position;
          dir.copy(field.info.left).applyQuaternion(gun.quaternion).add(gun.position).sub(shoulder);
          const reach=dir.length();
          if(reach>.697)gun.position.addScaledVector(dir,(.697-reach)/reach)
        }
      }
      for(const arm of arms)reach(arm,pull,run);
      lens.scale.set(.39+charge*.37,.136+charge*.32,1);lens.material.opacity=(.46+.48*charge)*(1-fall);
      blast.visible=energy>0;blast.scale.setScalar(.87*energy);
      mat.uniforms.warning.value=charge;mat.uniforms.flash.value=hit
    };
    const axisEuler=new T.Euler();
    root.userData.update(0);
    return root
  }
})();
