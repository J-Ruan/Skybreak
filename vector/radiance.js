// Single reusable contact batch. Never project a screen-space halo through walls.
// x,z are on the receiver, u,v are in the local frame of the moving occluder.
function contactBatch(){
  const buffer=new Float32Array(256*6*6),geo=new T.BufferGeometry(),owners=new Set();
  const attr=new T.InterleavedBuffer(buffer,6).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',new T.InterleavedBufferAttribute(attr,3,0));
  geo.setAttribute('ao',new T.InterleavedBufferAttribute(attr,3,3));
  const mesh=new T.Mesh(geo,new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`attribute vec3 ao;varying vec3 edge;
      void main(){edge=ao;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 edge;
      void main(){
        vec2 uv=abs(edge.xy);
        float d=max(uv.x,uv.y)+.21*dot(uv,uv);
        gl_FragColor=vec4(.018,.035,.063,edge.z*(1.-smoothstep(.35,1.,d)));
      }`
  }));
  mesh.frustumCulled=false;mesh.renderOrder=1;mesh.name='dynamic-contact';
  let i;
  function stamp(owner,x,y,z,w,d,a,c=1,sn=0){
    const dist=hypot(x-camera.position.x,z-camera.position.z);
    if(dist>=34||i+36>buffer.length)return;
    owners.add(owner);
    a*=clamp((34-dist)*.14);
    for(const k of [0,1,2,2,1,3]){
      const u=k&1?1:-1,v=k&2?1:-1;
      buffer[i++]=x+c*w*u-sn*d*v;buffer[i++]=y+.013;buffer[i++]=z+sn*w*u+c*d*v;
      buffer[i++]=u;buffer[i++]=v;buffer[i++]=a
    }
  }
  function clear(){mesh.removeFromParent();owners.clear()}
  function sync(){
    if(mesh.parent!==scene)scene.add(mesh);
    i=0;owners.clear();
    for(const v of fleet.cars){
      stamp(v,v.x,v.y,v.z,v.w*1.57,v.d*1.47,.72,v.c,v.sn);
      for(const {pivot} of v.wheels){
        const a=fleet.transform(v,pivot.position.x,pivot.position.z);
        stamp(v,a.x,v.y,a.z,.37,.55,.86,v.c,v.sn)
      }
    }
    for(const o of portDamage.list)if(!o.box.off&&o.group.visible)
      stamp(o,o.x,0,o.z,o.width*.72+.23,o.depth*.7+.41,.67);
    if(s.match)for(const d of s.match.world.doors)if(!d.b.off)stamp(d,d.b.x,0,d.b.z,1.96,.53,.68);
    mesh.visible=i>0;geo.setDrawRange(0,i/6);attr.needsUpdate=true
  }
  return {sync,clear,has:o=>owners.has(o)}
}
