// Mist Ridge. Main island, tidal strait and lighthouse service island.
function islands9(w){
  const {solid,box,sign,door,stair,road,strip,crate,own}=w,steel=0x324953,bone=0xd3cfb7,clay=0xb15233,moss=0x516151;
  w.poi.push(['山顶气象台',-138,-170,'高'],['悬桥集镇',76,-144,'高'],['干船坞',-212,94,'高'],['风电场',-24,186,'中'],
    ['盐田',38,48,'中'],['林间营地',-166,188,'低'],['隧道口',-218,-66,'中'],['灯塔副岛',262,50,'高']);
  w.lots.push([0,-245,-74,0],[1,-245,87,PI],[1,108,-163,0],[0,108,36,PI],[0,-126,222,PI/2],[1,-126,-220,PI/2],[0,233,-111,PI],[1,-25,222,PI/2]);
  road(-70,-222,350,12);road(-70,222,350,12);road(-245,0,12,456);road(105,0,12,456);
  road(-72,-66,342,11);road(-72,122,342,12);road(-68,0,10,432);
  road(234,0,11,232);
  for(const k of [-1,1]){
    road(170,k*110,120,12);
    for(const dir of [-1,1]){
      solid(180,k*110+dir*5.8,61,.5,1.16,steel);
      for(let i=0;i<11;i++)box(151+i*5.8,1.19,k*110+dir*5.8,.38,.17,.54,0xffde71);
      for(const x of [153,207]){
        solid(x,k*110+dir*6.3,2,1.5,23,clay);box(x,18,k*110,1.86,2,12,bone);
        for(let i=1;i<9;i++){
          const dx=i*2.9*(x===153?1:-1);
          box(x+dx/2,11,k*110+dir*6.3,.18,hypot(19,dx),.18,bone,0,0,Math.atan(dx/19))
        }
      }
    }
    for(let i=-2;i<=2;i++)box(180+i*12,.27,k*4,1.3,.54,.9,0xad9773,0,i);
    for(const [z,d] of [[55,98],[218,204]])solid(180,k*z,60,d,2.25,null,0,{sea:true});
    for(let i=-318;i<320;i+=15){
      const h=3+portRand(15,i)*11;
      box(i,h/2-2,k*330,16,h,18,0x465253,.24,0,i*.008,7);
      box(k*331,h/2-3,i,18,h,18,0x584f41,.18,0,i*.009,7)
    }
  }
  // Narrow shallow channel and wave glints, with true gaps for both bridges.
  const sea=own(new T.MeshStandardMaterial({color:0x125267,roughness:.23,metalness:.53}));
  w.water=[];
  for(const k of [-1,1])for(const [z,d] of [[55,98],[218,204]]){
    const v=new T.Mesh(own(new T.PlaneGeometry(60,d,20,50)),sea);v.rotation.x=-PI/2;v.position.set(180,.08,k*z);w.water.push(v);scene.add(v)
  }
  // Walkable terraced summit and two independent ascents.
  for(let j=0;j<4;j++){
    const x=-138,z=-170,len=50-j*4;
    solid(x,z,len,len,1.6*(j+1),j%2?0x7f8069:0x777263,1.6*j);
    for(const k of [-1,1])for(let i=0;i<8;i++)solid(x+k*6,z+k*(28-j*2-i*.43),5,.43,1.6*j+.2*(i+1),bone,1.6*j,{step:true})
  }
  solid(-138,-170,8,8,14,steel,6.4);
  box(-138,14,-170,12,1.1,12,bone,0,0,0,14);
  const dome=new T.Mesh(own(new T.IcosahedronGeometry(6.6,2)),own(new T.MeshStandardMaterial({color:bone,flatShading:true})));
  scene.add(dome);dome.position.set(-138,17,-170);
  for(let i=0;i<3;i++)box(-153,13,-178+i*4,.34,15,.34,clay);
  function hut(x,z,t,upper){
    for(const k of [-1,1]){
      solid(x+k*8,z,.44,13,4,t);solid(x+k*4.67,z+6,6.6,.45,4,t);
      solid(x+k*5.24,z-6,5.45,.45,4,t);
      solid(x+k*5,z,3,1,1.12,steel);
      for(let i=-2;i<=2;i++)box(x+k*8.26,2,z+2.45*i,.12,3.84,.2,steel)
    }
    for(const k of [-1,1]){
      box(x+5*k,2.25,z+6.26,3.85,1.7,.12,0x223946);
      for(let j=-1;j<=1;j++)box(x+5*k+j,2.25,z+6.34,.095,1.74,.11,0x9ea39b);
      box(x+5*k,1.41,z+6.32,4.01,.1,.21,bone);
      box(x+5*k,3.18,z+6.32,4.01,.1,.21,bone);
      for(let i=-2;i<=2;i++)box(x+k*7.6,.81+i*.21,z+6.26,.19,.1,.19,clay);
      box(x+k*7.9,2.36,z+6.33,.16,4.72,.16,steel);
    }
    box(x,4.25,z+6.54,16.76,.44,.34,t);
    for(let j=0;j<7;j++)box(x-6+j*2,4.03,z,.12,.12,12.6,steel);
    if(!upper){
      box(x+5,4.58,z-4,3,1.1,2.4,0x727875);
      for(let j=0;j<6;j++)box(x+5,4.26+j*.13,z-2.77,2.64,.08,.1,steel)
    }
    door(x,z+6);solid(x,z,16.8,13.4,4,bone,3.6,{floor:true});
    box(x,3.56,z+6.52,16,.31,.31,steel);box(x,3.55,z-6,6,.12,.2,0xffe89a);
    if(upper){
      for(const k of [-1,1]){
        stair(x+k*5,z+k*15,-k);
        solid(x+k*8,z,.42,12,7.6,t,4);
        solid(x,z+k*6,5,.42,5.26,t,4);
        solid(x,z+k*6,5,.42,7.72,t,6.38)
      }
      solid(x,z,17,14,8,steel,7.66);solid(x,z,2.3,3,5.33,clay,4)
    }
  }
  for(let i=0;i<w.poi.length;i++){
    const [name,x,z]=w.poi[i],u=x+(i===7?-9:i===2?-4:0),v=z+(i===0?37:21);
    hut(u,v,i%2?clay:0x4b7777,[1,2,7].includes(i));
    sign(u,3.02,v+6.83,'0'+(i+1)+'　/　'+name,'#124354',7);
    for(const k of [-1,1]){
      crate(x+16*k,v+5,1.6,k===1?clay:steel,3.8);
      w.parts.push([1,u+k*6,v-9],[4,u+k*12,v+1])
    }
    w.parts.push([3,u+9,v+7],[0,u-10,v-6]);
    if(i!==0)w.parts.push([2,u,v-12])
  }
  for(const x of [35,70])for(const z of [-189,-155])hut(x,z,x===35?0x466769:bone,z===-189);
  // Slipway and hull cradles.
  for(let i=-2;i<=2;i++){
    solid(-211+i*7,87,1,16,1.34,steel);
    for(const k of [-1,1])box(-211+i*7,2.47,87+k*6,1.2,4,1.3,clay,k*.52)
  }
  for(const x of [-225,-194]){
    solid(x,82,2,2,20,clay);box(x,19,87,1.28,1.52,32,0xe6a33c);box(x,15,99,.09,8,.09,steel)
  }
  box(-209.5,18,82,32,1.1,1.2,clay);
  for(const x of [-52,-10,46]){
    solid(x,170,3.4,3.4,31,bone);box(x,31,170,4,3.6,5,steel);
    const fan=portArt.batch('blade9',b=>{
      for(let i=0;i<3;i++){
        const a=tau*i/3;
        b(-sin(a)*8,cos(a)*8,0,1.7,16,.49,bone,0,0,a);
        b(-sin(a)*16,cos(a)*16,0,1.27,1.88,.43,clay,0,0,a)
      }
      b(0,0,0,2.8,1,2.8,bone,PI/2,0,0,12)
    });fan.position.set(x,31,173);scene.add(fan);w.rotors.push(fan)
  }
  for(let i=-2;i<=2;i++){
    solid(37+i*14,30,1,33,1.04,0xb5b295);
    for(let j=-1;j<=1;j++)box(43+i*14,.024,30+j*10,11,.048,9,0x729d97);
    crate(-166+i*9,183+i%2*5,1.43,moss,4,4)
  }
  // Cut through the western ridge. The road and side footpaths remain clear.
  for(const k of [-1,1]){
    solid(-175,-66+15*k,77,15,13,moss);
    for(let i=0;i<11;i++)box(-210+i*7,9,-66+k*18,11,16,15,0x6a7059,.35,0,i*.067,7);
    for(let i=0;i<8;i++)box(-210+i*10,6.42,-66+k*5,3,.2,.39,0xf6d677)
  }
  solid(-175,-66,78,15,15,0x535959,6.6);
  sign(-135.8,8,-66,'M 06　雾脊隧道','#98632d',10,PI/2);
  for(let j=0;j<7;j++)solid(266,36,7,7,5*(j+1),j%2?bone:clay,j*5);
  box(266,35,36,11,.6,11,steel,0,0,0,18);box(266,37,36,5,4,5,0xffdc78,0,0,0,16);box(266,39,36,9,.6,9,steel,0,0,0,16);
  // Cylinder decks and ladder rungs above the lighthouse access.
  for(let i=0;i<42;i++)box(266,.52+i*.79,39.64,1.01,.08,.24,steel);
  for(const k of [-1,1])box(266+k*.56,16.9,39.68,.11,33.85,.15,steel);
  for(let i=0;i<14;i++)box(266+cos(i*tau/14)*4.8,35.42,36+sin(i*tau/14)*4.8,.13,1.43,.13,bone);
  const woods=[];
  for(let i=0;i<1600;i++){
    const x=portRand(420,i)*618-309,z=portRand(541,i)*618-309;
    if(x>141&&x<218||w.paths.some(([a,b,d,e])=>abs(x-a)<d/2+2&&abs(z-b)<e/2+2))continue;
    if(w.poi.some(([,a,b])=>hypot(x-a,z-b)<36)||nearby({x,z}).some(b=>overlaps(b,{x,z},1)))continue;
    const h=3+portRand(632,i)*8;
    if(i%4===0){solid(x,z,3.2,2.8,h*.34,null);box(x,h*.13,z,3.65,h*.44,3.5,0x6b6961,.2,i,.14,6);continue}
    solid(x,z,.58,.58,h*.6,null,0,{pine:true});woods.push([x,z,h])
  }
  function forest(geometry,color,k,q){
    const o=new T.InstancedMesh(own(geometry),own(new T.MeshStandardMaterial({color,flatShading:true})),woods.length);
    woods.forEach(([x,z,h],i)=>{
      o.setMatrixAt(i,new T.Matrix4().makeScale(k*h,h*q,k*h).setPosition(x,h*(k>.1?.72:.25),z));
      o.setColorAt(i,new T.Color().setScalar(.63+.6*portRand(163,i)))
    });scene.add(o);own(o)
  }
  forest(new T.CylinderGeometry(.31,.5,1,5),0x644734,.092,.55);
  // Several intersecting, independently rotated boughs per tree, one draw call.
  const needles=own(canvasMap(384,512,c=>{
    let v=0;const chance=()=>portRand(7123,v++);
    function twig(x,y,a,l,d){
      const endX=x+cos(a)*l,endY=y+sin(a)*l;
      c.strokeStyle=d>1?'#263933':d?'#364e3b':chance()<.47?'#48634b':'#628052';
      c.lineWidth=d===2?4.1:d?2.7:1.7;
      c.beginPath();c.moveTo(x,y);c.lineTo(endX,endY);c.stroke();
      if(!d)return;
      for(let i=1;i<12;i++){
        const t=i/12,k=(i%2?1:-1);
        twig(mix(x,endX,t),mix(y,endY,t),a+k*(.19+chance()*.73),max(4,l*(.52-.36*t)*(.68+chance()*.53)),d-1)
      }
    }
    c.fillStyle='#3a3022';c.fillRect(189,38,6,474);
    for(let i=0;i<95;i++){
      const q=i/95,l=(37+130*(1-q))*(.49+.51*chance()),a=(.41-q*.88)+(chance()-.5)*.54;
      twig(192,417-393*q,i%2?PI-a:a,l,2)
    }
  }));
  const canopy=new T.InstancedMesh(own(new T.PlaneGeometry()),own(new T.MeshLambertMaterial({map:needles,alphaTest:.28,side:T.DoubleSide})),woods.length*3);
  const tm=new T.Matrix4(),size=new V();
  woods.forEach(([x,z,h],i)=>{
    for(let j=0;j<3;j++){
      tm.makeRotationY(i*1.42+j*PI/3).scale(size.set(h*.76,h,1)).setPosition(x,h*.58,z);
      canopy.setMatrixAt(i*3+j,tm);
      canopy.setColorAt(i*3+j,new T.Color().setRGB(.65+portRand(1,i)*.65,.62+portRand(2,i)*.46,.74))
    }
  });
  scene.add(canopy);own(canopy);
  // Irregular offshore silhouettes frame the playable coast.
  const stone=own(new T.MeshStandardMaterial({color:0x555e60,roughness:1,flatShading:true}));
  const rock=own(new T.IcosahedronGeometry(1,1));
  const shore=own(new T.InstancedMesh(rock,stone,84));
  for(let r=0;r<84;r++){
    const a=tau*r/84,dist=415+portRand(1,r)*33;
    shore.setMatrixAt(r,tm.makeRotationY(a*3).scale(size.set(36,22+57*portRand(3,r),34)).setPosition(cos(a)*dist,-10,sin(a)*dist))
  }
  scene.add(shore);
  for(let i=0;i<380;i++){
    const x=portRand(13,i)*90-50,z=portRand(17,i)*19+160;
    for(let j=0;j<3;j++)box(x,.46,z,.08,.7+j*.19,.12,0x969453,0,i,j*.54-.5)
  }
}
