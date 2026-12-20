// Run against the actual r160 buffer classes. No WebGL context required.
const assert=require('node:assert/strict'),fs=require('node:fs');
const T=require('../src/three.min.js'),V=T.Vector3;
const {min,max}=Math;
const path=require('node:path');
const source=fs.readFileSync(path.resolve(__dirname,'../src/world.js'),'utf8');
const expr=source.slice(source.indexOf('function portIndexFilter('),source.indexOf('function city('));
const make=Function('T','V','min','max',expr+';return portIndexFilter')(T,V,min,max);
let seed=677522;
function rand(){return (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2**32}
const results=[];
for(const step of [36,108]){
 const geometry=new T.BufferGeometry(),shape=new T.BoxGeometry(1,1,1),positions=[],indices=[];
 for(let i=0;i<185;i++){
   const x=rand()*60-30,y=rand()*8,z=rand()*60-30;
   const p=shape.attributes.position,start=positions.length/3;
   for(let j=0;j<p.count;j++)positions.push(x+p.getX(j),y+p.getY(j),z+p.getZ(j));
   for(const index of shape.index.array)indices.push(start+index)
 }
 // A short final run and re-used vertex values both occur in scene batches.
 indices.length-=9;
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.setIndex(indices);
 const gpu=geometry.index.array.slice(),boxes=[],pt=new V(),filter=make(geometry,step);
 for(let i=0;i<indices.length;i+=step){
   const points=indices.slice(i,i+step).map(k=>pt.fromBufferAttribute(geometry.attributes.position,k).clone());
   boxes.push(new T.Box3().setFromPoints(points).expandByScalar(.05))
 }
 let version=geometry.index.version,bytes=0,uploads=0,skipped=0;
 for(let frame=0;frame<=640;frame++){
   const x=rand()*50-25,z=rand()*50-25;
   const a=new T.PerspectiveCamera(36+rand()*52,1.67,.05,220);
   a.position.set(x,1.72,z);
   a.rotation.set(rand()*.4-.2,frame*.045,0,'YXZ');
   a.updateMatrixWorld();
   const f=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse));
   const frustum=frame%37===0||frame===640?null:frame%53===0?{intersectsBox:()=>false}:f;
   filter(frustum);
   const expected=frustum?indices.filter((_,j)=>frustum.intersectsBox(boxes[Math.floor(j/step)])):indices;
   const n=Math.min(indices.length,geometry.drawRange.count);
   assert.equal(n,expected.length);
   assert.deepEqual([...geometry.index.array.slice(0,n)],expected);
   assert(geometry.index.updateRanges.length<=1);
   if(frame%5!==0){skipped++;continue}
   if(version!==geometry.index.version){
     for(const {start,count} of geometry.index.updateRanges){
       assert(count>0&&start>=0&&start+count<=indices.length);
       gpu.set(geometry.index.array.subarray(start,start+count),start);
       bytes+=gpu.BYTES_PER_ELEMENT*count;uploads++
     }
     geometry.index.clearUpdateRanges();version=geometry.index.version
   }
   assert.deepEqual([...gpu.slice(0,n)],expected)
 }
 results.push({step,frames:641,skipped,uploads,bytes});
 geometry.dispose();shape.dispose()
}
console.log(JSON.stringify(results))
