// Partition the original ground at the exact wall axes. Each cell carries
// flat room metadata. Shared edges have identical positions, no overlay.
function roomSurface(w){
  const {rooms,edge}=w;
  const cuts=(axis,half)=>[...new Set([-edge,edge,...rooms.flatMap(r=>[r[axis]-half,r[axis]+half])])].sort((a,b)=>a-b);
  const X=cuts('x',8),Z=cuts('z',6),vertices=[],uv=[],room=[],indices=[];
  for(let i=1;i<X.length;i++)for(let j=1;j<Z.length;j++){
    const x=(X[i]+X[i-1])*.5,z=(Z[j]+Z[j-1])*.5;
    const r=rooms.find(o=>abs(x-o.x)<8&&abs(z-o.z)<6);
    const k=vertices.length/3;
    for(const b of [Z[j-1],Z[j]])for(const a of [X[i-1],X[i]]){
      vertices.push(a,-b,0);uv.push(.5+a/(2*edge),.5-b/(2*edge));room.push(r?.x||0,r?.z||0,r?.kind||0)
    }
    indices.push(k,k+2,k+1,k+1,k+2,k+3)
  }
  const g=new T.BufferGeometry();
  for(const [name,arr,n] of [['position',vertices,3],['uv',uv,2],['room15',room,3]])
    g.setAttribute(name,new T.Float32BufferAttribute(arr,n));
  g.setIndex(indices);return g
}

// A shared sheet for enamel address plates, interior fittings and work orders.
// Planes face out from an existing solid. No signs in windows or walk paths.
function plaqueBatch(own,draw){
  const pos=[],uv=[],idx=[];
  const map=own(canvasMap(2048,1024,c=>{
    function panel(id,x,y,z,w,h,a=0){
      const u=(id%4)*.25,v=1-floor(id/4)*.25,k=pos.length/3;
      for(const b of [-1,1])for(const s of [-1,1]){
        pos.push(x+cos(a)*s*w*.5,y+b*h*.5,z-sin(a)*s*w*.5);
        uv.push(u+.125+s*.124,v-.125+b*.123)
      }
      idx.push(k,k+1,k+2,k+2,k+1,k+3)
    }
    function cell(i,fn){c.save();c.translate(i%4*512,floor(i/4)*256);fn(c);c.restore()}
    draw(cell,panel)
  }));
  map.anisotropy=2;
  const g=own(new T.BufferGeometry());
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
  const material=own(new T.MeshBasicMaterial({map,color:0xd8ddda}));
  const mesh=new T.Mesh(g,material);scene.add(mesh);return mesh
}
function furnish(w){
  const {box}=w,ink=0x233c43,ivory=0xe0d3b9,oak=0x81462e,amber=0xf4ac35;
  w.plates=plaqueBatch(w.own,(cell,panel)=>{
    for(let i=0;i<12;i++)cell(i,c=>{
      const kind=w.rooms[i].kind;
      c.fillStyle=['','#246063','#32506a','#934129'][kind];c.fillRect(0,0,512,256);
      c.fillStyle='#efc16a';c.fillRect(0,212,512,14);c.fillRect(26,30,9,152);
      c.font='bold 114px sans-serif';c.fillStyle='#fff9de';c.fillText(String(i+1).padStart(2,'0'),54,150);
      c.font='bold 58px sans-serif';c.fillText(['','HOME','M / E','CARGO'][kind],244,113,238);
      c.font='bold 29px sans-serif';c.fillText(['','RESIDENCE','SERVICE','DRY STORE'][kind],247,161)
    });
    cell(12,c=>{
      c.fillStyle='#643c2a';c.fillRect(0,0,512,256);c.fillStyle='#f0dfba';c.fillRect(12,12,488,232);
      c.fillStyle='#97bcc0';c.fillRect(23,23,466,210);c.fillStyle='#ffdda3';c.beginPath();c.arc(345,78,44,0,tau);c.fill();
      for(let j=0;j<3;j++){
        c.fillStyle=['#5c8490','#315364','#203e46'][j];c.beginPath();c.moveTo(23,233);
        for(let k=0;k<=30;k++)c.lineTo(23+466*k/30,121+j*33+sin(k*.6+j*3)*24+portRand(737,k)*19);
        c.lineTo(489,233);c.fill()
      }
    });
    cell(13,c=>{
      c.fillStyle='#2a393d';c.fillRect(0,0,512,256);c.fillStyle='#121b1c';
      for(let x=6;x<512;x+=15)for(let y=6;y<256;y+=15)c.fillRect(x,y,4,4);
      for(let j=0;j<9;j++){
        c.fillStyle='#c5c7b9';const x=j*53+39;c.fillRect(x-5,61,10,144-j*3);
        c.strokeStyle=c.fillStyle;c.lineWidth=11;c.beginPath();c.arc(x,53,16,-.88,4.01);c.stroke();
        c.fillStyle=j%2?'#da6532':'#e8aa3a';c.fillRect(x-9,124,18,84-j*3)
      }
    });
    cell(14,c=>{
      c.fillStyle='#e6ac46';c.fillRect(0,0,512,256);c.fillStyle='#172e31';c.font='bold 94px sans-serif';c.fillText('SWL  5 T',25,117);
      c.font='bold 45px sans-serif';c.fillText('LIFT   /   KEEP CLEAR',23,182,465);
      for(let j=0;j<12;j++){c.save();c.translate(45*j,210);c.rotate(.53);c.fillRect(0,0,22,65);c.restore()}
    });
    for(const [i,{x,z,kind,upper}] of w.rooms.entries()){
      const trim=kind===1?oak:kind===2?0x1e6972:0x994a28;
      panel(i,x+3.82,2.33,z-6.252,1.78,.89,PI);
      panel(i,x-2.19,2.03,z+6.268,1.19,.595);
      for(const k of [-1,1]){
        // Worktop, skirting, ceiling battens and trim around both entrances.
        box(x+7.74*k,.18,z,.076,.36,11.58,ink);
        box(x+7.73*k,1.16,z,.083,.086,11.58,trim);
        box(x+4.6*k,.17,z+5.74,6.42,.34,.08,ink);
        box(x+5.17*k,.17,z-5.74,5.18,.34,.08,ink);
        box(x+2.58*k,1.74,z-5.79,.13,3.48,.17,trim);
        box(x+3*k,3.49,z,1.06,.19,4.1,ink);
        box(x+3*k,3.375,z,.75,.052,3.83,0xffebbb);
        if(k>0)for(let j=-2;j<=2;j++)box(x,3.55,z+j*2.36,15.62,.084,.085,trim);
        box(x+5*k,2.16,z-5.735,4.5,2.12,.083,kind===1?0xdac3a1:0x425453);
        box(x+5*k,1.13,z-5.63,4.6,.13,.32,trim);
        panel(kind+11,x+5*k,2.2,z-5.677,3.33,1.666);
        // Existing counter is the only free-standing solid. Dress its faces.
        box(x+5*k,.22,z+.564,2.87,.14,.052,ink);
        if(kind===1){
          for(let n=0;n<3;n++){
            box(x+4.03*k,.43+n*.226,z+.56,.82,.143,.051,oak);
            for(const j of [-1,1])box(x+4.03*k+j*.15,.452+n*.226,z+.598,.2,.097,.064,n===1?ivory:ink)
          }
          // Books on the side shelf and a small radio on the counter.
          box(x+7.61*k,1.45,z,.31,.09,3.68,oak);
          for(let n=0;n<9;n++){
            const h=.31+.22*portRand(381+i,n);
            box(x+7.61*k,1.495+h*.5,z-1.44+.21*n,.27,h,.186,[oak,ink,ivory,0x416869][n%4])
          }
          box(x+5.8*k,1.302,z,.61,.314,.31,oak);
          box(x+5.8*k,1.303,z+.16,.54,.26,.026,ink);
          for(const j of [-1,1])box(x+5.8*k+.164*j,1.3,z+.181,.179,.034,.179,ivory,PI/2,0,0,10)
        }else{
          box(x+k*7.64,2.15,z,.289,1.78,2.54,0x536971);
          for(let j=-2;j<=2;j++){
            box(x+k*7.486,2.23,z+j*.44,.057,.66,.29,ink);
            box(x+k*7.44,2.19,z+j*.44,.07,.32,.162,amber)
          }
          for(const j of [-1,1])box(x+k*7.66,2.3,z+j*1.48,.11,2.5,.11,amber);
          panel(14,x+5*k,.65,z+.59,1.12,.56)
        }
        // Exterior downpipes, head flashing, lintels and switchgear on solid walls.
        box(x+k*7.69,1.84,z-6.35,.159,3.68,.159,ink,0,0,0,7);
        box(x+5.18*k,.39,z-6.267,5.3,.78,.077,ink);
        for(let j=0;j<4;j++)box(x+k*(4.7+.55*j),2,z-6.273,.053,3.5,.067,trim);
        if(upper){
          box(x+7.75*k,.2+4,z,.07,.4,11.74,ink);
          box(x+k*1.99,7.56,z,.42,.16,5.5,0xffebbb)
        }
      }
      box(x,3.74,z-6.65,16.46,.2,.86,ink);
      box(x-5,2.26,z-6.455,2.42,1.4,.34,0x677a76);
      for(let j=0;j<5;j++)box(x-5,1.91+j*.145,z-6.644,1.83,.072,.054,ink);
      box(x-5,2.75,z-6.645,1.87,.089,.051,amber)
    }
  })
}
