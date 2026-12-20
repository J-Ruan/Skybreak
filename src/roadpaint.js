// Project the *volume* of a raised road stud onto its top plane. At grazing
// angles the leading face can cover more pixels than the top. Integrate both,
// including fractional edge pixels. The padded quad never writes depth.
function roadPaint(name,rects){
  const xyz=[],local=[],shape=[],color=[],tint=new T.Color();
  for(const [x,y,z,w,d,c,h=0,angle=0,sill=0] of rects){
    const u=cos(angle),v=sin(angle);
    tint.set(c);
    const pad=min(2.4,.26+abs(h)*44);
    for(const i of [0,1,2,0,2,3]){
      const a=(i<2?-1:1)*(w/2+pad),b=(i===0||i===3?-1:1)*(d/2+pad);
      xyz.push(x+a*u-b*v,y,z+a*v+b*u);
      local.push(a,b,u,v);shape.push(w/2,d/2,h,sill);color.push(tint.r,tint.g,tint.b)
    }
  }
  const geometry=new T.BufferGeometry();
  for(const [key,arr,stride] of [['position',xyz,3],['paintUV',local,4],['paintShape',shape,4],['tint',color,3]])
    geometry.setAttribute(key,new T.Float32BufferAttribute(arr,stride));
  const material=new T.ShaderMaterial({
    extensions:{derivatives:true},
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-.5,polygonOffsetUnits:-1,fog:true,
    uniforms:T.UniformsUtils.clone(T.UniformsLib.fog),
    vertexShader:`
      #include <fog_pars_vertex>
      attribute vec4 paintUV;
      attribute vec4 paintShape;attribute vec3 tint;
      varying vec2 uvM,extent,shift;
      varying vec3 pigment;varying float trim;
      void main(){
        vec4 mvPosition=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mvPosition;
        uvM=paintUV.xy;
        vec2 view=cameraPosition.xz-position.xz;
        vec2 along=vec2(dot(view,paintUV.zw),dot(view,vec2(-paintUV.w,paintUV.z)));
        shift=clamp(along*paintShape.z/max(.18,cameraPosition.y-position.y),-1.1,1.1);
        extent=paintShape.xy;
        pigment=tint;trim=paintShape.w;
        #include <fog_vertex>
      }`,
    fragmentShader:`
      #include <fog_pars_fragment>
      varying vec2 uvM,extent,shift;
      varying vec3 pigment;varying float trim;
      void main(){
        vec2 dx=dFdx(uvM),dy=dFdy(uvM);
        vec2 size=max(vec2(.00001),sqrt(dx*dx+dy*dy));
        vec2 lo=uvM-size*.5,hi=lo+size;
        vec2 a=max(-extent+min(shift,0.),lo);
        vec2 b=min( extent+max(shift,0.),hi);
        // The glass sill masks the middle of the raised strip. Resolve its
        // exposed lip analytically, before the regular scene depth test.
        if(trim>0.){
          if(shift.y<0.)b.y=min(b.y,-trim);
          else a.y=max(a.y,trim);
        }
        vec2 overlap=clamp((b-a)/size,0.,1.);
        float alpha=overlap.x*overlap.y;
        if(alpha<.001)discard;
        gl_FragColor=vec4(pigment,alpha);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  });
  const mesh=new T.Mesh(geometry,material);mesh.name=name;
  return mesh
}
