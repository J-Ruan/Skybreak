// Port traffic. Civilian lift freighters bank together above the outer loop.
// Local -Z is the bow. Sections are in metres, in the same frame as the deck.
(() => {
  window.makeAirTraffic=function(scene){
    const T=THREE, {sin,cos,PI,max,min,abs}=Math;
    const hull={p:[],c:[]},lights={p:[],c:[]};
    const paint=0xe4e2d5,steel=0x607482,rim=0x9babb0,carbon=0x1b2633,
        seal=0x273840,glass=0x10283a,orange=0xe3781c,slate=0x445963;
    let batch=hull;
    const rgb=new T.Color();
    function tri(a,b,c,color){
      batch.p.push(...a,...b,...c);rgb.set(color);
      for(let i=0;i<3;i++)batch.c.push(rgb.r,rgb.g,rgb.b)
    }
    function quad(a,b,c,d,color){tri(a,b,c,color);tri(a,c,d,color)}
    function join(a,b,colors){
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length;
        quad(a[i],a[j],b[j],b[i],typeof colors==='number'?colors:colors[i])
      }
    }
    function cap(a,color){
      for(let i=1;i<a.length-1;i++)tri(a[0],a[i],a[i+1],color)
    }
    function loft(rows,start,end){
      let last;
      for(const [z,x,y,w,h,c] of rows){
        const ring=[[-.7,1],[.7,1],[1,.46],[1,-.58],[.66,-1],[-.66,-1],[-1,-.58],[-1,.46]]
          .map(([u,v])=>[x+u*w,y+v*h,z]);
        if(last)join(last,ring,c);else cap(ring,start);
        last=ring
      }
      cap(last,end)
    }
    function plate(poly,dx,dy,dz,c,edges=slate){
      const back=poly.map(([x,y,z])=>[x+dx,y+dy,z+dz]);
      cap(poly,c);cap(back,c);join(poly,back,edges)
    }
    function slab(x,y,z,w,h,d,c){
      plate([[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],0,0,d,c,c)
    }
    const livery=[paint,paint,rim,slate,seal,slate,rim,paint];
    const cabin=[glass,glass,carbon,slate,seal,slate,carbon,glass];
    loft([
      [-6.7,0,-.08,.45,.19],
      [-6.3,0,-.06,.94,.49,livery],
      [-5.8,0,.04,1.23,.68,livery],
      [-4.4,0,.26,1.48,1.11,cabin],
      [-4.25,0,.27,1.5,1.12,paint],
      [-3.15,0,.32,1.62,1.22,livery],
      [-2.91,0,.32,1.61,1.19,seal],
      [-1.6,0,.44,1.58,1.06,livery],
      [2.9,0,.59,1.48,.83,livery],
      [4.45,0,.62,1.22,.68,steel],
      [5.84,0,.68,.68,.32,slate]
    ],steel,seal);
    // Underslung modular cargo and thermal spine.
    loft([[-3.2,0,-.69,1.2,.33],[-2.4,0,-.83,1.31,.76,slate],
          [2.7,0,-.83,1.31,.76,steel],[3.65,0,-.6,1,.33,seal]],seal,carbon);
    loft([[-2.8,0,1.5,.6,.09],[-1.9,0,1.51,.66,.27,rim],
      [2.9,0,1.45,.6,.21,slate],[4.6,0,1.2,.32,.1,rim]],carbon,slate);
    for(let i=0;i<7;i++)slab(-.55,1.65,-1.8+i*.46,1.1,.12,.17,carbon);
    for(let i=0;i<4;i++)slab(-1.39,-1.62,-2.48+i*1.69,2.78,1.32,.16,seal);
    function radial(x,y,z,r){
      return Array.from({length:16},(_,i)=>{
        const a=PI*i/8;return [x+r*cos(a),y+r*sin(a),z]
      })
    }
    for(const side of [-1,1]){
      const x=side*4.74;
      // Pane dividers, pod fasteners, sweep and cant of the mainplane.
      plate([[.18*side,.67,-5.89],[.38*side,.67,-5.89],[.57*side,1.42,-4.33],[.41*side,1.42,-4.33]],0,-.06,0,paint);
      plate([[1.1*side,.28,-5.94],[1.24*side,.28,-5.94],[1.43*side,.99,-4.36],[1.28*side,.99,-4.36]],0,-.09,0,rim);
      plate([[1.31*side,.85,-2.36],[5.06*side,.26,-.5],[5.06*side,.26,2.61],[1.31*side,.85,2.89]],0,-.48,0,steel,rim);
      plate([[1.48*side,.97,-1.71],[4.34*side,.44,-.41],[4.34*side,.44,1.12],[1.48*side,.97,1.77]],0,-.21,0,paint);
      plate([[1.27*side,-.63,-1.43],[4.61*side,-.51,-.04],[4.61*side,-.5,.59],[1.27*side,-.6,-.68]],0,-.23,0,slate);
      // Twin outward-canted fins and projecting stabilisers.
      plate([[.87*side,1.12,1.96],[1.98*side,3.43,4.89],[1.96*side,3.4,6.01],[.84*side,.84,5.3]],side*.18,0,0,slate,rim);
      plate([[1.79*side,3.02,4.31],[1.98*side,3.45,4.88],[1.98*side,3.45,6.04],[1.79*side,3.02,5.93]],side*.215,0,0,orange,orange);
      plate([[.8*side,.85,3.46],[3.8*side,1.26,5.57],[3.8*side,1.26,6.12],[.8*side,.85,5.4]],0,-.18,0,steel,rim);
      slab(1.37*side-.06,-.93,-2.35,.12,.41,4.91,orange);
      // Stepped ceramic cowls, recessed fan and exhaust aperture.
      let last=radial(x,0,-1.66,.29);cap(last,carbon);
      for(const [z,r,c] of [[-1.71,.82,seal],[-2.13,.91,carbon],[-2.16,1.0,rim],
         [-1.82,1.13,paint],[-1.18,1.19,paint],[-1.06,1.18,seal],[-.64,1.18,orange],
         [1.1,1.11,steel],[1.3,1.1,seal],[2.26,.97,paint],[2.41,.94,slate],
         [2.69,.86,carbon],[2.91,.87,steel],[3.24,.79,slate],[3.24,.67,seal],[3.12,.57,carbon]]){
        const ring=radial(x,0,z,r);join(last,ring,c);last=ring
      }
      for(let i=0;i<12;i++){
        const a=i*PI/6;
        const polar=(r,z,da)=>[x+r*cos(a+da),r*sin(a+da),z];
        quad(polar(.19,-1.87,0),polar(.85,-1.81,.46),polar(.86,-1.82,.69),polar(.21,-1.97,.33),steel);
        quad(polar(.926,2.5,0),polar(.926,2.5,.35),polar(.825,3.17,.33),polar(.825,3.17,0),rim)
      }
      for(let j=0;j<3;j++)slab(x+side*1.07-.075,-.3,-.4+j*.4,.15,.6,.19,seal);
      slab(x-.44,-1.22,-1.28,.88,.26,2.26,carbon);
      slab(x-.35,-1.27,-.93,.7,.15,1.57,slate);
      batch=lights;
      cap(last,0x3cceff);
      cap(radial(x,0,3.18,.46),0xebffff);
      slab(x-.24,-1.28,-.84,.48,.04,1.32,0x54cfed);
      slab(1.56*side-.03,.62,-3.86,.06,.11,.48,0xaff5ff);
      slab(1.0*side-.14,-.31,-6.3,.28,.13,.3,0xfff4cb);
      batch=hull
    }
    function mesh({p,c},material){
      const geom=new T.BufferGeometry();
      geom.setAttribute('position',new T.Float32BufferAttribute(p,3));
      geom.setAttribute('color',new T.Float32BufferAttribute(c,3));
      geom.computeVertexNormals();
      return new T.Mesh(geom,material)
    }
    const body=mesh(hull,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.38,metalness:.44,envMapIntensity:.69}));
    const markers=mesh(lights,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false}));
    body.add(markers);
    // Each vapour ribbon follows the real orbit of its own nozzle.
    const knots=16, trailMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false});
    trailMat.forceSinglePass=true;
    function wake(length){
      const g=new T.BufferGeometry(),colors=[],idx=[];
      const verts=new T.BufferAttribute(new Float32Array(length*4*(knots+1)*3*3),3);
      verts.setUsage(T.DynamicDrawUsage);
      for(let row=0;row<4*length;row++){
        for(let i=0;i<=knots;i++){
          const k=colors.length/4,r=i/knots;
          for(let j=0;j<3;j++)colors.push(.24+.53*r,.76,1,j!==1?0:
            (i===0?.91:i===1?.67:i===2?.37:.31*(1-r)**2));
          if(i<knots)for(let j=k;j<k+2;j++)idx.push(j,j+1,j+3,j+1,j+4,j+3)
        }
      }
      g.setAttribute('position',verts);g.setAttribute('color',new T.Float32BufferAttribute(colors,4));g.setIndex(idx);
      const m=new T.Mesh(g,trailMat);m.frustumCulled=false;scene.add(m);
      return verts
    }
    const wing=[[.401,59,19.3,1,.054],[.654,55,30,.63,.054],[.852,59,34,.59,.054],[3.2,52,27,.74,.054]];
    const verts=wake(wing.length);
    const fleet=wing.map(([phase,r,h,k,rate],idx)=>{
      const model=body.clone();model.scale.setScalar(k);scene.add(model);
      return {phase,r,h,k,rate,model,offset:idx*4}
    });
    const frame=new T.Matrix4(),xyz=new T.Vector3(),rot=new T.Euler(0,0,0,'YXZ');
    function orient(craft,t){
      const {phase,rate,h,r}=craft,a=phase-rate*t;
      // Climb to clear the two outer towers before crossing their perimeter.
      const u=max(0,min(1,(abs(sin(a))-.284)/.35));
      const lift=max(0,33-h);
      xyz.set(r*sin(a),max(h,23)+.55*sin(t*.35+phase)+u*u*(3-2*u)*lift,-r*cos(a));
      const pitch=-lift*6*u*(1-u)*cos(a)*Math.sign(sin(a))/(.35*r);
      // Crosswind correction keeps the double tails offset in silhouette.
      rot.set(Math.atan(pitch)*.49,PI/2-a+.162*cos(a),-.2+.042*sin(t*.26+phase));
      frame.makeRotationFromEuler(rot);frame.setPosition(xyz)
    }
    const pt=new T.Vector3();
    function update(time){
      for(const craft of fleet){
        const {k,model,offset}=craft;
        orient(craft,time);model.position.copy(xyz);model.rotation.copy(rot);
        for(let i=0;i<=knots;i++){
          const r=i/knots;
          orient(craft,time-r*4.85*k);
          const span=(i===0?.81:i===1?.5:i===2?.21:.14+.34*r)*k;
          for(let s=0;s<2;s++)for(let j=0;j<2;j++)for(let d=0;d<3;d++){
            const w=(d-1)*span;
            pt.set((s?1:-1)*4.74*k+(j?w:0),j?0:w,3.2*k).applyMatrix4(frame);
            verts.setXYZ(((offset+s*2+j)*(knots+1)+i)*3+d,pt.x,pt.y,pt.z)
          }
        }
      }
      verts.needsUpdate=true
    }
    update(0);return update
  }
})();
