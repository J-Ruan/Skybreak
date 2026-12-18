// Tidegate interchange. South coach forecourt → transfer concourse → north quay.
function terminal9(w){
  const {box,solid,sign,strip,road,stair,crate,door}=w;
  const ivory=0xe5e4d5,ink=0x223947,teal=0x037980,rust=0xd45a26,glass=0x3f727c;
  w.pads=[point9(-32,-6),point9(32,-6)];
  w.starts=[1,-1].map(k=>[-8,-4,0,4,8].map((x,i)=>point9(x,k*(46-i%2*2))));
  w.poi.push(['行李坪 A',-32,-6],['换乘厅 B',32,-6],['售票',0,10],['检修廊',51,3],['步桥',0,-14]);
  w.parts.push([0,-39,4],[0,-41.12,4],[1,-24,-12],[1,-28,8],[2,45,5],[1,21,-16],[1,26,8],[1,1,2],[3,48,8],[3,-25,9]);
  for(const k of [-1,1]){
    solid(k*64.8,0,.45,105,1.26,ink);solid(0,k*52.25,130,.5,1.3,ink);
    road(k*56,0,9,102);
    for(let i=-46;i<=46;i+=12){
      solid(61*k,i,.32,.32,7.4,ink);box(60*k,7.29,i,2,.2,.41,ivory);
      for(let j=-1;j<=1;j++)box(69*k,2.3+j*.82,i,8,.7,10,j===1?rust:teal)
    }
    for(let i=-62;i<=62;i+=12){
      const h=6+13*portRand(74,i*k);box(i,h/2,k*69,10,h,11,0x53636a);
      for(let j=3;j<h;j+=3)box(i,j,k*63.42,9,.82,.2,0x24434f)
    }
    // Wind baffles prevent spawn-to-spawn sightlines.
    for(const f of [-1,1]){
      const x=13*f,z=k*36;solid(x,z,14,1.45,3.32,ivory);box(x,2.54,z,14.2,.38,1.57,teal);
      for(let i=-2;i<=2;i++)box(x+i*2.6,1.13,z,1.93,1.8,1.54,glass);
      crate(32*f,k*31,2.44,ink,5,3);crate(46*f,k*26,1.35,rust,4.8,2);
      sign(x,2.64,z+.82*k,f<0?'‹  A   行李托运':'换乘大厅   B  ›',f<0?'#056c75':'#b54817',6.4,k>0?0:PI)
    }
    solid(0,31*k,11.5,2,4.6,ink);box(0,3.9,31*k,12,.41,2.23,ivory);
    sign(0,2.32,32.03*k,'潮门　/　GATE 09','#153546',9,k>0?0:PI);
    for(const x of [-24,24]){
      solid(x,k*28,1.2,14,5.7,ink);box(x,4.9,k*28,1.3,14*.044,14.1,ivory)
    }
    for(let i=-6;i<=6;i++)strip(i*.83,38*k,.43,3);
    // White segmented vault with exposed ribs and longitudinal steel ties.
    for(let i=-9;i<=9;i++){
      const a=i*.114,x=17*sin(a),y=2.6+11*cos(a);
      box(x,y,k*10,2.25,.29,20.04,i%4===0?0x96c1c5:ivory,0,0,-a*.8);
      for(const z of [2,18])box(x,y-.39,k*z,2.15,.45,.42,ink,0,0,-a*.8)
    }
    for(const f of [-1,1]){
      solid(k*14,f*18,.92,.92,8.72,ink);solid(k*14,f*2,.92,.92,8.72,ink);
      box(k*14,8.18,f*10,.96,.54,18,teal)
    }
    for(const z of [-3,13])crate(9*k,z,1.32,teal,3,2.3)
  }
  solid(0,11,8,5,3.92,teal);box(0,2.17,11,8.1,1.59,5.13,ink);box(0,4.1,11,10,.38,6.6,ivory);
  for(let i=-3;i<=3;i+=2)box(i,1,13.72,.74,2,.55,0x3a5054);
  sign(0,3.38,13.58,'01　售票　TICKETS','#08434e',6);
  solid(0,-14,32,5,4,ink,3.58,{floor:true});
  for(const k of [-1,1]){
    stair(18*k,-3.12,-1);stair(18*k,-24.88,1);
    solid(18*k,-14,4,5,4,ivory,3.65,{floor:true});
    for(let j=-14;j<=14;j+=7)solid(j,-14+2.36*k,4.5,.23,j===0?6.35:5.22,teal,4);
    solid(8*k,-14,.9,4.7,3.58,ink);
    box(0,3.25,-14+2.36*k,17,.45,.35,0xf5cd6e);
    strip(0,-14+1.6*k,39,.1,0xffcc58,4.002)
  }
  for(const [i,v] of w.pads.entries()){
    const t=i?rust:teal;
    for(const k of [-1,1]){
      strip(v.x+4.6*k,v.z,.24,9,t);strip(v.x,v.z+4.5*k,9.4,.25,t);
      for(let j=-4;j<=4;j++)strip(v.x+j,v.z+5*k,.44,.34,ivory)
    }
    sign(v.x,3.65,-16.8,i?'B　换乘厅':'A　行李坪',i?'#bd4b13':'#007477',8);
    solid(v.x,-17,10,.36,4.85,ink);crate(v.x+6,-11,1.9,t);crate(v.x-6,1,1.21,t)
  }
  // Service information, platform lighting, ticket validators and luggage carts.
  const board=w.own(canvasMap(768,320,a=>{
    a.fillStyle='#0b1a20';a.fillRect(0,0,768,320);
    a.fillStyle='#28bdae';a.fillRect(0,0,768,68);a.fillStyle='#fff';
    a.font='bold 37px sans-serif';a.fillText('出发   DEPARTURES            09  /  潮门',24,48);
    for(const [i,row] of ['08   云港东   CLOUDPORT      12:28   A','11   雾脊     MIST RIDGE        14:16   B','17   黑潮港   BLACK TIDE        17:10   A'].entries()){
      a.fillStyle=i===1?'#152e35':'#0b1a20';a.fillRect(0,73+80*i,768,76);
      a.fillStyle=i===1?'#ffae4c':'#c0e8de';a.font='bold 33px monospace';a.fillText(row,22,124+i*80)
    }
  }));
  const schedule=new T.Mesh(w.own(new T.PlaneGeometry(6.6,2.75)),w.own(new T.MeshBasicMaterial({map:board})));
  schedule.position.set(0,5.82,12.18);scene.add(schedule);box(0,5.82,12,6.86,2.98,.32,ink);
  for(const k of [-1,1]){
    box(3*k,5,12,.15,2,.21,ink);
    for(const j of [-1,1]){
      const x=k*14,z=j*18;
      for(let i=0;i<4;i++)box(x,i*.3+.23,z,.99,.11,.99,i%2?ink:0xedbe59);
      box(x,5.25,z,1,.6,1,teal);
      box(x,7.19,z,1.02,.15,1.02,ivory);
      box(10*k,10.42,10*j,.31,.35,17.6,ink);
      for(let i=0;i<6;i++)box(10*k,10.2,j*(3+i*2.8),.22,.09,2.35,0xfff3cc)
    }
    for(const j of [-3,-1,1,3]){
      box(j,1.61,11+2.92*k,.45,.64,.2,ink);
      box(j,1.61,11+3.03*k,.32,.41,.032,0x48d2d5);
      for(let i=0;i<3;i++)box(j,1.59+i*.061,11+3.05*k,.19,.027,.021,ivory)
    }
    for(let i=0;i<8;i++){
      const z=-31+i*9;
      box(62*k,.56,z,.42,1.12,.42,steel,0,0,0,8);
      box(62*k,.94,z,.44,.12,.44,0xfdb34c,0,0,0,8)
    }
    for(const z of [-8,12]){
      box(-46,3.59,z+k*1.71,10,.51,.12,teal);
      for(const x of [-50,-42])box(x,2.56,z,.51,.6,.51,ivory)
    }
  }
  for(let j=0;j<4;j++){
    const x=-35+j*2.1;
    box(x,1.67,4,.37,.14,.09,ink);
    for(let k of [-1,1])box(x+.49*k,1.57,4,.061,.08,.84,0xdda04a)
  }
  // B: asymmetric approaches, roll shutter, break-out service panel and underpass.
  solid(34,-6,29,24,6.3,ivory,5.87);
  for(const [x,z,a,d] of [[20,-7,1,11],[48,-4,1,10],[44,-17,8,1],[23,5,6,.4],[35,5,14,.4],[47.6,5,2.3,.4]])solid(x,z,a,d,5.87,rust);
  door(27,5);sign(35,3.82,5.23,'B　换乘　TRANSFER','#b44211',10);
  for(const x of [24,32,40,46])box(x,5.73,-6,.19,.21,18,0xffdea2);
  for(let z=-10;z<=2;z+=4)solid(41,z,2,.46,1.17,ink);
  solid(48,14,17,9,3.6,ink,3.19);solid(50,14,.73,9,3.2,rust);crate(44,17,1.3);
  // Recessed windows above the validator consoles, aluminium sill and returns.
  for(const k of [-1,1]){
    for(let i=-3;i<=3;i+=2){
      box(i,2.33,11+k*2.58,1.74,1.09,.065,0x3f727c);
      box(i,2.34,11+k*2.62,.062,1.14,.06,ivory);
      box(i,2.89,11+k*2.63,1.82,.06,.1,0xffdea2);
      box(i,1.42,11+k*2.64,1.8,.11,.29,ivory)
    }
    box(k*4.06,1.61,11,.13,2.82,4.92,0x223946);
    for(let i=-2;i<=2;i++)box(k*4.14,1.6,11+i,.08,2.84,.064,teal);
    box(0,3.88,11+k*3.19,9.83,.085,.14,0xffdea2);
    // Structural collars, suspended conduit and passenger wayfinding.
    for(const z of [-18,-2,2,18]){
      box(14*k,.14,z,1.15,.28,1.15,0x59666b);
      box(14*k,5.19,z,1.04,.13,1.04,ivory)
    }
    for(let i=0;i<3;i++)box(k*(6.4+i*.31),11.46,0,.11,.12,36,i===1?teal:ink);
    box(9*k,1.07,13,2.92,.19,2.34,ivory);
    for(let i=0;i<3;i++)box(9*k+(i-1)*.82,.57,14.16,.71,.48,.054,ink)
  }
  for(const x of [-4,4])box(x,6.25,1.88,.095,5.3,.11,ink);
  box(0,6.38,1.88,8.26,1.41,.25,ink);
  sign(0,6.38,2.026,'‹  A    行李    /    换乘    B  ›','#163746',6.42);
  for(const x of [24,32,40,46]){
    box(x,5.83,-6,.52,.072,18.4,ink);
    for(let i=0;i<6;i++)box(x,5.63,1.5-i*3,.26,.075,.17,ink)
  }
  for(const z of [-15,-9,-3,3]){
    box(34,5.84,z,28.86,.049,.19,0x788484);
    for(const x of [21,47])box(x,5.69,z,.92,.28,.51,ink)
  }
  for(const [x,z,d,k] of [[20,-7,11,1],[48,-4,10,-1]]){
    box(x+k*.52,.29,z,.089,.58,d,ink);
    box(x+k*.52,4.71,z,.09,.28,d,ivory);
    for(let i=-2;i<=2;i++)box(x+k*.54,2.67,z+i*2,.12,5.22,.116,0x894022)
  }
  box(32,1.69,-16.78,9.87,.15,.08,rust);
  for(let j=-3;j<=3;j++){
    box(32+j*1.27,1,-16.78,1.17,1.05,.066,0x3f727c);
    box(32+j*1.27,.47,-16.71,1.21,.078,.18,ivory)
  }
  for(const x of [29.1,34.9])box(x,4.21,-10,.081,3.32,.08,ink);
  box(32,4.28,-10,6.25,1.19,.21,ink);
  sign(32,4.28,-9.87,'B  /  02    快线   EXPRESS','#223743',5.48);
  // Fit seat shells to the four existing narrow partitions, clear of the aisle.
  for(let z=-10;z<=2;z+=4)for(let k=-1;k<=1;k++){
    box(41+k*.49,.83,z,.91,.62,.49,0x196b77);
    box(41+k*.49,.47,z,.93,.14,.58,0xd69b58);
    box(41+k*.49,.28,z,.14,.4,.51,steel)
  }
  // A: exposed baggage belt and open-sided bus shelters.
  for(const z of [-8,12]){
    solid(-46,z,10,3.8,4.23,ivory,3.89);
    for(const x of [-50,-42])solid(x,z,.4,.4,4,teal)
  }
  solid(-32,4,10,2,1,ink);
  for(let j=0;j<30;j++)box(-36.8+j*.33,1.03,4,.28,1.95,.28,0x758585,PI/2,0,0,6);
  for(let i=0;i<4;i++)box(-35+i*2.1,1.37,4,1.2,.49,.92,[teal,ink,rust,0xb48e5d][i],0,i*.37);
  for(let i=-2;i<=2;i++){
    const x=-36+i*2.5;solid(x,19,1.48,2,1.24,teal);
    box(x,1.77,19,.29,1.17,.74,ivory)
  }
  for(const z of [-25,22])for(const x of [-39,39])crate(x,z,2.3,0x475b63,3.2,4);
  for(const x of [-5,5])for(const z of [-5,5])solid(x,z,.45,.45,8,ink)
}
