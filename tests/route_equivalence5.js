// Pure grid check. Compare every waypoint for the same mask, with and without
// the disconnected-component preflight. No graphics or game state are mocked in
// the separate Playwright trace in paths5.py.
const fs=require("node:fs"), {execFileSync}=require("node:child_process"),assert=require("node:assert/strict");
const root=__dirname+'/..', base='5f68415cd54069e070599b441463516150e84c15';
const old=execFileSync('git',['show',base+':src/atlas9.js'],{cwd:root,encoding:'utf8'});
const fresh=fs.readFileSync(root+'/src/atlas9.js','utf8');
let seed=4789;
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
const p=(x,z,y=0)=>({x,y,z}),clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
function compile(src){
 const code=src.slice(src.indexOf('function routes9('));
 return new Function('walls','w','portDamage','point9','clamp',`
 const {abs,ceil,min,max,round,floor}=Math,edge=56,south=56,north=-56,navVersion=1;
 const s={driver:false},fleet={cars:[]};
 ${code}
 return routes9(w);`)
}
const flavors=[compile(old),compile(fresh)];
let runs=0,empty=0,through=0;
for(let i=0;i<48;i++){
 const walls=[],box=(x,z,w,d)=>({x,z,w,d,h:4,lo:0});
 // Pockets of several sizes, including regions larger than the scratch queue.
 const r=4+2*(i%8);
 for(const side of [-1,1]){
   walls.push(box(side*r,0,.1,r),box(0,side*r,r,.1));
 }
 for(let j=0;j<50;j++){
  const x=rand(53)*2-52,z=rand(53)*2-52;
  if(Math.max(Math.abs(x),Math.abs(z))>r+4)walls.push(box(x,z,.1+rand(3),.1+rand(3)));
 }
 const door=walls.pop(),world={wide:true,doors:[{b:door}]};
 const masks=flavors.map(fn=>fn([...walls,door],world,{obstacles:[]},p,clamp));
 for(let j=0;j<18;j++){
   if(j===9){door.off=true;for(const g of masks)g.invalidate()}
   const a=p(rand(53)*2-52,rand(53)*2-52),b=j%3?p(rand(53)*2-52,rand(53)*2-52):p(0,0);
   const [u,v]=masks.map(g=>g.path(a,b));
   assert.deepEqual(u,v);
   runs++;if(u.length)through++;else empty++
 }
}
assert(empty&&through);
console.log(JSON.stringify({base,seed:4789,layouts:48,runs,empty,through,allWaypointsIdentical:true}));
