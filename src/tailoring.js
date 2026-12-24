// Headquarters-only portrait work. Keep the low mesh for the full figure.
// All dimensions in these sculpting and grooming guides are centimetres.
const closePortrait=(()=>{
  const T=THREE,{abs,min,max,exp,sin,cos,sqrt}=Math;
  function sculpt(g,id){
    const p=g.attributes.position;
    const [arch,hollow,jaw,chin]=[
      [.31,.22,.43,.32],[.23,.21,-.16,.22],[.22,.09,-.09,.16],[.32,.18,.47,.4],
      [.38,.31,.27,.33],[.28,.26,-.13,.24],[.27,.24,.18,.35],[.38,.32,.29,.43]
    ][id];
    // The orbital ring, eyelashes and eye pivots stay in their fitted position.
    for(let i=0;i<p.count;i++){
      const x=100*p.getX(i),y=100*p.getY(i),z=100*p.getZ(i),u=abs(x),side=x<0?-1:1;
      if(z<.4||y>3.6||y<-15||u>10)continue;
      const f=(a,b,w,h)=>exp(-(((u-a)/w)**2+((y-b)/h)**2));
      const front=min(1,(z-.4)*.29);
      const lower=front*min(1,max(0,(-y-1.1)*.6))*min(1,max(0,(15+y)*.49));
      const cheek=f(5.23,-3.42,2.1,1.65),angle=f(6.28,-8.34,2.1,2.64);
      const socket=f(5.31,-6.34,1.65,1.81),tip=f(0,-11.05,3.25,1.71);
      const nose=f(.23,-4.05,1.18,.92),bridge=f(.23,-2.85,.79,2.06);
      const wing=f(1.44,-4.8,.51,.49),fold=f(2.07-.53*(y+5.25),-6.1,.46,1.67);
      const plane=lower*(cheek*arch-hollow*socket+chin*tip+.111*bridge+.108*nose-.084*fold+.062*wing
        -.12*f(0,-9.11,2.21,.51)-.088*f(.03,-6.08,.31,.69)+.073*f(.52,-6.19,.28,.76));
      const brow=front*max(0,min(1,(y-1.15)*2))*f(2.3,1.72,2.4,.54);
      const dx=lower*side*(cheek*.14+angle*jaw-.13*socket+.052*tip);
      p.setXYZ(i,(x+dx)/100,(y+lower*(.19*tip-.117*angle+.081*f(2.48,-7.6,.55,.45)*side))/100,(z+plane+.076*brow)/100)
    }
    g.computeVertexNormals()
  }

  // A shared curved edge midpoint for each triangle pair. Average all UV,
  // occlusion and expression deltas at the same weights to keep the eyelids fitted.
  function refine(base){
    const indices=base.index.array,normal=base.attributes.normal.array;
    const attributes=['position','uv','color'];
    const data=[...attributes.map(n=>base.attributes[n]),...base.morphAttributes.position];
    const total=base.attributes.position.count,limit=total+indices.length;
    const arrays=data.map(a=>{
      const copy=new a.array.constructor(limit*a.itemSize);copy.set(a.array);return copy
    });
    const shared=new Map(),faces=new Uint16Array(indices.length*4),v=arrays[0];
    let count=total;
    function edge(a,b){
      const key=a<b?a*total+b:b*total+a;
      let m=shared.get(key);if(m!==undefined)return m;
      m=count++;shared.set(key,m);
      for(let j=0;j<data.length;j++){
        const n=data[j].itemSize,x=arrays[j];
        for(let k=0;k<n;k++)x[m*n+k]=(x[a*n+k]+x[b*n+k])*.5
      }
      const i=3*a,j=3*b,d=3*m;
      const x=v[j]-v[i],y=v[j+1]-v[i+1],z=v[j+2]-v[i+2];
      const da=x*normal[i]+y*normal[i+1]+z*normal[i+2],db=x*normal[j]+y*normal[j+1]+z*normal[j+2];
      // Smaller displacements at short lid edges and hard creases.
      const weight=Math.min(.121,.00063/(abs(da)+abs(db)+.0001))*Math.min(1,Math.max(0,(-v[d+1]-.01)*74));
      for(let k=0;k<3;k++)v[d+k]+=weight*(db*normal[j+k]-da*normal[i+k]);
      return m
    }
    for(let i=0;i<indices.length;i+=3){
      const a=indices[i],b=indices[i+1],c=indices[i+2],ab=edge(a,b),bc=edge(b,c),ca=edge(c,a);
      faces.set([a,ab,ca,ab,b,bc,ca,bc,c,ab,bc,ca],i*4)
    }
    const g=new T.BufferGeometry();
    g.setIndex(new T.BufferAttribute(faces,1));g.morphTargetsRelative=true;
    g.morphAttributes.position=[];
    data.forEach((a,k)=>{
      const field=new T.BufferAttribute(arrays[k].slice(0,count*a.itemSize),a.itemSize,a.normalized);
      if(k<3)g.setAttribute(attributes[k],field);else g.morphAttributes.position.push(field)
    });
    g.computeVertexNormals();return g
  }

  // Coherent locks follow cubic guides, with fine individual taper, breakup
  // and tip motion. One indexed batch per head, no per-strand scene nodes.
  function groom(id){
    const pos=[],shade=[],tangent=[],tex=[],tri=[];
    let seed=8921+id*31;
    function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
    const hair=[0x291e1a,0x472a20,0x785b57,0x382921,0x201a18,0x382329,0x5c3926,0x352e28][id];
    const pigment=new T.Color(hair),grey=new T.Color(0x847e71);
    const v=new T.Vector3(),d=new T.Vector3(),side=new T.Vector3(),n=new T.Vector3();
    const strandColour=new T.Color();
    function lock(a,b,c,e,width,num,flex=.48){
      const steps=12;
      const curve=new T.CubicBezierCurve3(...[a,b,c,e].map(q=>new T.Vector3(...q)));
      const axis=new T.Vector3(e[1]-a[1],a[0]-e[0],0).normalize();
      for(let i=0;i<num;i++){
        const u=(i+rnd())/num*2-1;
        const loose=i%9===0;
        const alpha=(loose?.43:.81)*(id===7?.72:id===1?.81:1);
        const length=.79+.22*rnd()+(loose?.14:0),gain=(.58+1.19*rnd())*(loose?1.24:1);
        const bow=.36*(1-u*u)+rnd()*.23,phase=rnd()*6.28,drift=(rnd()-.56)*(loose?1.04:.4);
        const thickness=(.031+rnd()*.031)*(loose?.65:1);
        strandColour.copy(pigment);
        if(id===7&&rnd()<.18)strandColour.lerp(grey,.12+rnd()*.32);
        strandColour.multiplyScalar(gain);
        for(let j=0;j<=steps;j++){
          const t=j/steps,f=t*length,arch=sin(t*3.14159);
          curve.getPoint(f,v);
          curve.getTangent(min(.998,f),d);
          const lateral=width*u*(.46+.46*arch+.32*t)+drift*t+.053*sin(9*t+phase);
          v.addScaledVector(axis,lateral);
          v.z+=arch*bow+.072*sin(phase+4*t);
          n.set(v.x,v.y*.66,v.z+.8).normalize();
          side.crossVectors(d,n).normalize();
          const w=thickness*(.33+.67*arch)*(1-.93*t*t*t);
          const base=pos.length/3;
          for(const k of [-1,1]){
            pos.push((v.x+k*w*side.x)/100,(v.y+k*w*side.y)/100,(v.z+k*w*side.z)/100);
            tangent.push(d.x,d.y,d.z);
            shade.push(strandColour.r,strandColour.g,strandColour.b,alpha);
            tex.push(k,t,phase,flex)
          }
          if(j)tri.push(base-2,base-1,base,base,base-1,base+1)
        }
      }
    }
    if(id===1||id===7){
      for(const k of [-1,1]){
        // Guides follow sections across the actual hair shells, including
        // the rolled quiff. Avoid intersecting the brow or the headset.
        const quiff=id===7;
        for(let i=0;i<11;i++){
          const x=.59*i,h=x*x;
          const rootY=7.62-.05*h+.21*cos(x*3+k);
          const rootZ=9.23-.054*h;
          if(quiff)lock([k*x,rootY,rootZ],[k*(x-.28),10.7-.018*h,11.41-.052*h],
              [k*(x+.48),14.5-.084*h,5.68-.02*h],[k*x,14.1-.085*h,-.41],.48,25,.16);
          else lock([k*x,rootY,rootZ],[k*(x+.05),9.84-.062*h,8.86-.052*h],
              [k*(x+.16),13.39-.09*h,4.82-.038*h],[k*x,13.31-.084*h,-.38],.55,27,.16)
        }
        lock([k*5.51,7.72,6.83],[k*6.91,6.74,6.92],[k*7.55,2.92,5.43],[k*7.83,-.69,4.13],.44,28,.24);
        lock([k*6.2,6.24,6.57],[k*6.94,5.56,6.19],[k*7.67,3.64,5.55],[k*7.59,-.12,4.44],.19,9,.4)
      }
      if(id===1){
        lock([2.3,9.7,8.19],[1.6,8.4,11.3],[-4,8.2,10.9],[-6.45,2.7,8.72],.55,25,.66);
        lock([-4.4,8.53,8.41],[-6.13,7.8,10.15],[-5.34,3.37,10.65],[-6.59,1.98,8.81],.135,7,.8)
      }
    }else if(id===2||id===5){
      const bob=id===2;
      for(let i=0;i<8;i++){
        const q=i/7;
        lock([3.13-q*4,11.65+.96*q,6.33],
          [1.52-7.76*q,8.65,13.86-q*.83],[-3.05-7.26*q,3.1-q*2.7,13.92-3.51*q],
          [-5.88-3.95*q,(bob?-7.6:-1.33)-q*(bob?3.3:1.52),9.18-3*q],
          .95,28,.81)
      }
      lock([3.13,10.61,7.44],[3.03,6.5,12.64],[-.05,3.64,12.46],[-3.86,bob?-4.19:-.35,11.58],.56,22,.77);
      lock([3.93,10.52,6.97],[5.29,8.4,9.78],[7.82,4.7,8.49],[8.39,bob?-9.71:-2.84,6.97],1.14,48,.69);
      lock([3.29,9.39,8.63],[4.85,7.5,10.64],[7.32,4.09,9.87],[6.41,bob?-7.81:-1.43,8.26],.37,13,.81);
      lock([2.4,9.44,8.9],[2.21,6.72,11.62],[1,3.36,12.82],[-1.75,bob?-2.6:.06,11.48],.17,6,.84)
    }else if(id===6){
      for(let k=-1;k<=1;k+=2){
        lock([1.5*k,12,7.84],[3.75*k,10.13,11.92],[6.21*k,7.11,11.7],[7.47*k,1.21,8.29],1.12,39);
        lock([.64*k,11.98,8.25],[.43*k,10.36,11.43],[2.49*k,4.92,12.49],[4.49*k,1.55,10.06],1.52,43);
        lock([2.73*k,11.9,7.38],[8.89*k,9.64,8.18],[9.23*k,7.37,5.26],[8.1*k,1.31,5.53],1.01,31)
      }
    }
    // Uncovered temple hairs, including the three helmeted operators.
    for(const k of [-1,1])lock([7.28*k,4.41,4.89],[7.55*k,2.29,4.62],[7.91*k,.13,4.42],[7.64*k,-2.42,4.2],.52,29,.18);
    const g=new T.BufferGeometry();
    g.setIndex(tri);
    for(const [key,data,stride] of [['position',pos,3],['flow',tangent,3],['dye',shade,4],['lock',tex,4]])g.setAttribute(key,new T.Float32BufferAttribute(data,stride));
    const mat=new T.ShaderMaterial({
      side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{pulse:{value:0}},
      vertexShader:`attribute vec3 flow;attribute vec4 dye,lock;uniform float pulse;
        varying vec3 dir,n;varying vec4 tone;varying vec2 strand;
        void main(){
          vec3 p=position;
          p.x+=lock.w*lock.y*lock.y*.0022*sin(pulse*2.2+lock.z*.21+p.x*12.);
          dir=normalize(normalMatrix*flow);
          n=normalize(normalMatrix*normalize(position+vec3(0.,0.,.012)));
          strand=lock.xy;tone=dye;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
      fragmentShader:`varying vec3 dir,n;varying vec4 tone;varying vec2 strand;
        void main(){
          vec3 t=normalize(dir),v=normalize(n);
          vec3 L=normalize(vec3(-.6,.75,.61)),rim=normalize(vec3(.83,.41,-.43));
          float gloss=dot(t,normalize(L+vec3(0.,0.,1.)))+.13;
          float sweep=exp(-gloss*gloss*21.);
          float sun=max(0.,dot(v,rim));
          vec3 c=tone.rgb*(.43+.87*max(0.,dot(L,v))+.4*strand.y);
          c+=vec3(.26,.19,.155)*sweep*(.19+tone.r);
          c+=sun*sun*vec3(1.,.47,.17)*1.34;
          gl_FragColor=vec4(c,tone.a*(1.-.77*abs(strand.x))*smoothstep(.0,.17,strand.y));
          #include <colorspace_fragment>
        }`
    });
    mat.forceSinglePass=true;
    const mesh=new T.Mesh(g,mat);mesh.renderOrder=4;mesh.name='groom';return mesh
  }
  return {sculpt,refine,groom}
})();
