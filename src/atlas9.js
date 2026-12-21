// Each deployment owns one spatial index. Layout, collision, radar and routing
// consume the same metre coordinates. The old harbour stays parked, unchanged.
const point9=(x,z,y=0)=>new V(x,y,z);
function atlas9(m){
  const old={edge,north,south,walls,bins},wide=m.wide;
  edge=wide?320:65;north=wide?-320:-52.5;south=-north;walls=[];bins=new Map();navVersion++;
  scene=new T.Scene();
  const lit=environment.lit,sky=[lit.sky,lit.sun,lit.hemi],owned=new Set(),chunks=new Map(),paint=[],paths=[],doors=[],poi=[],rotors=[];
  scene.environment=harborScene.environment;scene.fog=harborScene.fog.clone();
  scene.add(...sky);impacts.move(scene);
  lit.uniforms.gridPower.value=1;
  const w=m.world={rooms:[],wide,edge,north,paths,doors,poi,rotors,parts:[],lots:[],walls,draw,close,action,own,sign,box,solid,road,strip,stair,crate,door};
  function own(o){owned.add(o);return o}
  function close(){
    harborScene.add(...sky);impacts.move(harborScene);
    for(const o of owned)o.dispose();
    ({edge,north,south,walls,bins}=old);navVersion++
  }
  function box(x,y,z,a,h,d,t,rx=0,ry=0,rz=0,n=0){
    const span=wide?80:100,key=floor(x/span)+','+floor(z/span);
    if(!chunks.has(key))chunks.set(key,[]);
    chunks.get(key).push([x,y,z,a,h,d,t,rx,ry,rz,n])
  }
  function solid(x,z,a,d,h,t,lo=0,extra={}){
    const b={x,z,w:a/2,d:d/2,h,lo,...extra};
    walls.push(b);indexBox(b);
    if(t!=null)box(x,(lo+h)/2,z,a,h-lo,d,t);
    return b
  }
  function door(x,z){
    const b=solid(x,z,2.6,.22,3,null),mesh=portArt.batch('gate9',f=>{
      f(0,1.48,0,2.57,2.96,.2,0x085362);
      for(const i of [-1,1])f(i,1.48,.01,.08,2.8,.23,0xd8cfba);
      for(let i=0;i<6;i++)f(0,.22+i*.46,0,1.65,.04,.25,0x78c5c2);
    });
    b.shutter=true;scene.add(mesh);mesh.position.set(x,0,z);doors.push({b,mesh})
  }
  function action(d){
    const b=d.b;
    if(b.off&&(m.players.some(u=>!u.dead&&overlaps(b,u.pos,.66))||fleet.cars.some(v=>overlaps(b,v,3))))return notice('门下有障碍');
    b.off=!b.off;navVersion++;Sound.spot('gate',point9(b.x,b.z+Math.sign(p.eye.z-b.z)*.29,1.3),'shunt',.53,b.off?1.06:.85);notice(b.off?'卷门开启':'卷门关闭')
  }
  function strip(x,z,a,d,t=0xece8d1,y=.002){paint.push([x,y,z,a,d,t])}
  function road(x,z,a,d){
    paths.push([x,z,a,d]);
    const v=a<d;
    for(let i=-max(a,d)/2+3;i<max(a,d)/2-1;i+=6)strip(x+(v?0:i),z+(v?i:0),v?.16:2.65,v?2.65:.16,0xffc653);
    for(const dir of [-1,1])strip(x+(v?dir*(a/2-.5):0),z+(v?0:dir*(d/2-.5)),v?.12:a,v?d:.12)
  }
  function sign(x,y,z,title,color='#04606b',size=5,angle=0){
    const map=own(canvasMap(768,160,a=>{
      a.fillStyle=color;a.fillRect(0,0,768,160);a.fillStyle='#eff6ed';a.fillRect(0,149,768,6);
      a.font='bold 80px sans-serif';a.textAlign='center';a.fillText(title,384,106,735)
    }));
    const o=new T.Mesh(own(new T.PlaneGeometry(size,size/4.8)),own(new T.MeshBasicMaterial({map})));
    o.position.set(x,y,z);o.rotation.y=angle;scene.add(o);return o
  }
  function stair(x,z,k=1,a=4,n=20){
    for(let i=0;i<n;i++){
      solid(x,z+k*i*.43,a,.43,(i+1)*.2,i%2?0x738084:0x93938d,0,{step:true});
      box(x,i*.2+.159,z+k*(i*.43-.216),a+.024,.066,.024,i%5===0?0xedb559:0xc6caba);
      for(const side of [-1,1])box(x+side*a*.5,i*.2+.08,z+k*i*.43,.042,.145,.41,0x344856)
    }
  }
  function crate(x,z,h=1.52,c=0xb36938,a=2.8,d=2){
    solid(x,z,a,d,h,c);
    for(const i of [-1,1]){
      box(x+i*a*.35,h/2,z,.11,h+.025,d+.045,0x36424a);
      box(x,h*.5,z+i*d*.51,a*.51,.12,.025,0xf3d8ac)
    }
    box(x,h+.015,z,a*.48,.03,d*.86,0x45505a)
  }
  if(wide)islands9(w);else terminal9(w);
  // Bake contact shadows and surfaces onto one uninterrupted receiving plane.
  const res=2048,k=res/(2*edge);
  const base=own(canvasMap(res,res,c=>{
    c.scale(k,k);c.translate(edge,edge);
    c.fillStyle=wide?'#777c51':'#989997';c.fillRect(-edge,-edge,2*edge,2*edge);
    if(wide){
      for(let i=0;i<3500;i++){
        const x=portRand(412,i)*640-320,z=portRand(715,i)*640-320,r=6+portRand(38,i)*29;
        const shade=c.createRadialGradient(x,z,0,x,z,r);
        shade.addColorStop(0,i%3?'#45573979':'#ceab7784');shade.addColorStop(1,'#7f864e00');
        c.fillStyle=shade;c.fillRect(x-r,z-r,2*r,2*r)
      }
      c.fillStyle='#286071';c.fillRect(150,-320,60,640);c.fillStyle='#ad996e';c.fillRect(150,-6,60,12);
    }else{
      c.fillStyle='#4b5554';for(let i=-65;i<65;i+=3.25){c.fillRect(i,-54,.026,108);c.fillRect(-65,i,130,.026)}
    }
    if(wide){
      // Gravel aprons and packed trails lead to the actual entrances.
      for(const r of w.rooms){
        const {x,z}=r;
        c.fillStyle='#5443386a';c.fillRect(x-8.64,z-6.92,17.28,13.84);
        for(const k of [-1,1])for(let i=0;i<105;i++){
          c.fillStyle=i%4?'#b191627a':'#6e625595';
          c.fillRect(x+portRand(x,i)*4-2,z+k*(6+portRand(z,i)*7),.38+portRand(53,i),.72)
        }
      }
      for(const [x,z,a,d] of paths){
        for(let i=4;i>0;i--){
          c.fillStyle=['','#887c69b6','#b39e7b7d','#96795554','#7b613f43'][i];
          c.fillRect(x-a*.5-i*.69,z-d*.5-i*.69,a+1.38*i,d+1.38*i)
        }
      }
    }
    for(const [x,z,a,d] of paths){
      c.fillStyle='#424c54';c.fillRect(x-a/2,z-d/2,a,d);
      if(!wide)continue;
      const vertical=a<d;
      c.save();c.translate(x,z);if(vertical)c.rotate(PI/2);
      const len=max(a,d),width=min(a,d);
      for(const side of [-1,1]){
        for(const lane of [1.8,3.24]){
          c.fillStyle='#1525313b';c.fillRect(-len/2,side*lane-.32,len,.64)
        }
        for(let i=0;i<len*6;i++){
          const r=portRand(342,i)*1.7;
          c.fillStyle=i%3?'#aa936076':'#44474095';
          c.fillRect(len*(portRand(733,i)-.5),side*(width*.5+r-.44),.3+portRand(955,i)*.55,.4)
        }
      }
      c.restore()
    }
    for(const b of walls){
      if(b.sea||b.step||doors.some(d=>d.b===b))continue;
      if(b.lo>2){
        if(b.w>1.2&&b.d>1.2){
          for(const v of [.3,.7,1.18]){
            c.fillStyle='#07112229';
            c.fillRect(b.x-b.w+b.lo*.26-v,b.z-b.d+b.lo*.36-v,b.w*2+2*v,b.d*2+2*v)
          }
        }
        continue
      }
      if(b.pine){
        c.save();c.translate(b.x,b.z);c.rotate(-.49);
        const g=c.createRadialGradient(0,b.h*.75,0,0,b.h*.75,b.h);
        g.addColorStop(0,'#0b1719bb');g.addColorStop(1,'#0b191b00');c.fillStyle=g;
        c.scale(.6,1);c.fillRect(-b.h,-b.h*.25,2*b.h,2*b.h);c.restore();continue
      }
      c.fillStyle='#14233725';
      for(const l of [.12,.36,.68])c.fillRect(b.x-b.w-l,b.z-b.d-l,2*(b.w+l),2*(b.d+l));
      c.fillStyle='#0e1b3063';
      const x=b.x-b.w,z=b.z-b.d,dx=b.h*.51,dz=b.h*.77;
      c.beginPath();c.moveTo(x,z);c.lineTo(x+2*b.w,z);c.lineTo(x+2*b.w+dx,z+dz);c.lineTo(x+2*b.w+dx,z+2*b.d+dz);c.lineTo(x+dx,z+2*b.d+dz);c.lineTo(x,z+2*b.d);c.fill()
    }
  }));
  base.anisotropy=low?2:8;
  base.colorSpace=T.NoColorSpace;
  // R = roofing, G = paved footprint. Filter in map space, not screen space.
  const cover=own(canvasMap(1024,1024,c=>{
    c.scale(512/edge,512/edge);c.translate(edge,edge);
    c.fillStyle='black';c.fillRect(-edge,-edge,edge*2,edge*2);
    c.fillStyle='#0f0';
    for(const [x,z,a,d] of paths)c.fillRect(x-a/2,z-d/2,a,d);
    c.globalCompositeOperation='lighter';c.fillStyle='red';
    for(const b of walls)if(b.lo>=2&&b.w>.8&&b.d>.8)c.fillRect(b.x-b.w,b.z-b.d,2*b.w,2*b.d);
    if(!wide)c.fillRect(-14,-20,28,40)
  }));
  cover.colorSpace=T.NoColorSpace;cover.anisotropy=1;
  const finish=atlasFinish(lit,wide,base,cover),mat=own(finish.ground);
  own(finish.paint);
  w.cover=cover;
  const ground=new T.Mesh(own(wide?roomSurface(w):new T.PlaneGeometry(edge*2,edge*2)),mat);
  w.ground=ground;ground.rotation.x=-PI/2;scene.add(ground);
  if(wide)sceneryObjects(()=>{
    for(const r of w.rooms){
      const name='house-details';
      const fixtures=portArt.batch(name,emit=>{for(const a of r.fittings)emit(...a)},finish.paint,true);
      portArt.forget(name);own(fixtures.geometry);scene.add(fixtures);
      r.filter=portIndexFilter(fixtures.geometry,fixtures.material);
      r.fittings=null;r.fixtures=fixtures;fixtures.renderOrder=-1
    }
    ground.renderOrder=2
  });
  const lines=roadPaint('route9',paint);own(lines.geometry);own(lines.material);scene.add(lines);
  // Keep collision/navigation complete. Upload a sector only on first approach
  // or sight, including airborne and spectator views. Rotated boxes fit inside
  // their half-diagonals. A margin prewarms the neighbouring sector at turns.
  const pending=[],frustum=new T.Frustum(),vp=new T.Matrix4();
  for(const [key,data] of chunks){
    const bounds=new T.Box3();
    for(const [x,y,z,a,h,d] of data){
      const r=hypot(a,h,d)*.5+8;
      bounds.expandByPoint(new V(x-r,y-r,z-r));
      bounds.expandByPoint(new V(x+r,y+r,z+r))
    }
    pending.push({key,data,bounds})
  }
  chunks.clear();
  w.nav=routes9(w);
  const sectors=[];
  function draw(){
    let aperture=null;
    const mainOnly=pref.quality==='low';
    if(wide||pending.length||mainOnly)frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    if(wide){
      const eye=camera.position;
      const water=pref.quality!=='low'&&abs(eye.x-180)<66&&eye.y<23;
      // Both door apertures are conservative in the single-view path too.
      // Keep every sector for water mirrors, roofs and thresholds.
      if(!water&&eye.y>.18&&eye.y<3.27){
        const room=w.rooms.find(r=>abs(eye.x-r.x)<7.42&&abs(eye.z-r.z)<5.46);
        if(room)aperture=roomAperture(room,eye)
      }
      for(const fn of w.compact)fn(frustum,water,aperture);
      // The small fittings have no tactical volume. Keep them through
      // zoom, and use hysteresis at the transition to the building shell.
      const zoom=max(1,67/camera.fov);
      for(const r of w.rooms){
        const dist=hypot(eye.x-r.x,eye.y-2,eye.z-r.z);
        r.inRange=dist<zoom*(r.inRange!==false?120:108);
        r.fixtures.visible=r.inRange&&(!aperture||aperture(r.x,r.z,10))
        if(r.fixtures.visible)r.filter(mainOnly?frustum:null)
      }
    }
    if(pending.length){
      for(let i=pending.length-1;i>=0;i--){
        const {key,data,bounds}=pending[i];
        if(bounds.distanceToPoint(camera.position)>55&&!frustum.intersectsBox(bounds))continue;
        const mesh=portArt.batch('layout'+key,f=>{for(const a of data)f(...a)},finish.paint,true);
        if(wide)mesh.renderOrder=-2;
        mesh.geometry.computeBoundingBox();
        sectors.push({mesh,box:mesh.geometry.boundingBox,filter:portIndexFilter(mesh.geometry,mesh.material)})
        mesh.layers.disable(1);own(mesh.geometry);portArt.forget('layout'+key);scene.add(mesh);pending.splice(i,1)
      }
    }
    lit.sky.position.copy(camera.position);lit.uniforms.clock.value=s.time;climate.paint();fleet.draw();portDamage.draw();
    for(const d of doors)d.mesh.position.y=d.b.off?3:0;
    for(const {mesh,box,filter} of sectors){
      const {min:a,max:b}=box;
      mesh.visible=!aperture||aperture((a.x+b.x)/2,(a.z+b.z)/2,max(b.x-a.x,b.z-a.z)*.5);
      // Mirrors and shadow views must see the entire original sector.
      // Hidden sectors need no index upload. On re-entry the last
      // submitted mask is compared against the current frustum.
      if(mesh.visible)filter(mainOnly?frustum:null)
    }
    w.verge?.(aperture,mainOnly?frustum:null);
    for(const o of rotors)if(range(camera.position,o.position)<170)o.rotation.z=s.time*.69;

  }
  return w
}

// Conservative walk grid, with no diagonal corner cuts. Static cell masks are
// baked once. Doors, glass and vehicle hulls are overlaid before a route query.
function routes9(w){
  const scale=w.wide?2:1,X=floor(edge/scale),Z=floor(south/scale),N=X*2+1,size=N*(2*Z+1);
  const at=o=>round(o.x/scale)+X+(round(o.z/scale)+Z)*N;
  const pt=i=>point9((i%N-X)*scale,(floor(i/N)-Z)*scale);
  const solid=new Uint8Array(size),mask=new Uint8Array(size),g=new Float32Array(size),prev=new Int32Array(size),seen=new Int32Array(size);
  let rev=0,stamp=-1;
  function cover(b,a){
    if(b.off||b.lo>=1.92||b.h<=0)return;
    const pad=w.wide?1.17:.55;
    const x0=max(0,X+ceil((b.x-b.w-pad)/scale)),x1=min(2*X,X+floor((b.x+b.w+pad)/scale));
    for(let z=max(0,Z+ceil((b.z-b.d-pad)/scale));z<=min(2*Z,Z+floor((b.z+b.d+pad)/scale));z++)
      a.fill(1,z*N+x0,z*N+x1+1)
  }
  const mobile=new Set(w.doors.map(d=>d.b));
  for(const b of walls)if(!mobile.has(b))cover(b,solid);
  for(let i=0;i<size;i++)if(i<N||i>=size-N||i%N===0||i%N===N-1)solid[i]=1;
  function sync(){
    if(navVersion===stamp&&(!s.driver||stampTime===s.time))return;
    stampTime=s.time;stamp=navVersion;mask.set(solid);
    for(const b of mobile)cover(b,mask);
    // Glass can shatter while its frame and sill still block a walker.
    for(const b of portDamage.obstacles)cover(b,mask);
    for(const v of fleet.cars)cover(v.boxes[0],mask)
  }
  let stampTime;
  function next(o,clear=0){
    const base=at({x:clamp(o.x,-edge+scale,edge-scale),z:clamp(o.z,north+scale,south-scale)});
    for(let l=0;l<=50;l++)for(let j=-l;j<=l;j++)for(let i=-l;i<=l;i++){
      if(abs(i)!==l&&abs(j)!==l)continue;
      const h=base+i+j*N;
      if(mask[h]||mask[h]===undefined||abs(h%N-base%N)>l)continue;
      if(clear&&[N,-N,-1,1].some(n=>mask[h+n]))continue;
      return h
    }
  }
  // A shut door or a parked vehicle may leave a small target component.
  // Every legal diagonal also has a two-step cardinal path. A complete
  // reverse flood can therefore prove disconnection without changing A*
  // tie breaks. When the scratch queue fills, let A* finish normally.
  const pocket=w.wide?new Int32Array(size):null,queue=new Int32Array(64);
  function isolated(end){
    let tail=1;
    queue[0]=end;pocket[end]=rev;
    for(let i=0;i<tail;i++){
      const at=queue[i];
      if(abs(seen[at])===rev)return false;
      for(const j of [at-1,at+1,at-N,at+N]){
        if(mask[j]||pocket[j]===rev)continue;
        if(tail===queue.length)return false;
        pocket[j]=rev;queue[tail++]=j
      }
    }
    return true
  }
  function path(a,b){
    sync();const start=next(a),end=next(b);
    if(start==null||end==null)return [];
    const heap=[],dist=[],tx=end%N,tz=floor(end/N);rev++;
    function add(id,c,parent){
      seen[id]=rev;prev[id]=parent;g[id]=c;
      const dx=abs(tx-id%N),dz=abs(tz-floor(id/N)),v=c+1.09*(max(dx,dz)+.414*min(dx,dz));
      let i=heap.length;
      while(i){const j=(i-1)>>1;if(dist[j]<=v)break;heap[i]=heap[j];dist[i]=dist[j];i=j}
      heap[i]=id;dist[i]=v
    }
    add(start,0,-1);
    let expanded=0;
    while(heap.length){
      const id=heap[0],last=heap.pop(),v=dist.pop();
      if(heap.length){
        let i=0;
        while(i*2+1<heap.length){
          let j=2*i+1;if(j+1<heap.length&&dist[j+1]<dist[j])j++;
          if(dist[j]>=v)break;
          heap[i]=heap[j];dist[i]=dist[j];i=j
        }
        heap[i]=last;dist[i]=v
      }
      if(id===end){
        const arr=[];let d=0;
        for(let j=end;j!==start;j=prev[j]){if(j-prev[j]!==d)arr.push(pt(j));d=j-prev[j]}
        if(!arr.length)arr.push(pt(end));return arr.reverse()
      }
      if(seen[id]===-rev)continue;
      seen[id]=-rev;
      if(pocket&&++expanded===64&&isolated(end))return [];
      for(const x of [-1,0,1])for(const z of [-N,0,N]){
        const j=id+x+z;
        if(!x&&!z||mask[j]||mask[id+x]||mask[id+z]||seen[j]===-rev)continue;
        const cost=g[id]+(x&&z?1.414:1);
        if(seen[j]!==rev||cost<g[j])add(j,cost,id)
      }
    }
    return []
  }
  return {path,scale,nearest(o,clear=0){sync();const q=next(o,clear);return q!=null?pt(q):null},invalidate(){stamp=-1}}
}
