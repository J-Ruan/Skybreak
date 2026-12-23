// Feed two production modules identical banks and changes. Compare the actual
// stereo Float32 words and completion IDs at every quantum, including ramps.
const assert = require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process');
const versions = [cp.execFileSync('git',['show','32820bd3:assets/mix.wasm']),fs.readFileSync('assets/mix.wasm')];
function run(bytes,hz,motion) {
  const m = new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports;
  const length=384000, base=m.init(hz,Math.exp(-1/(.017*hz)));
  const pcm=new Float32Array(m.memory.buffer,base,length);
  for(let i=0;i<length;i++) pcm[i]=.018*Math.sin(i*.17)*Math.cos(i*.0103);
  const slots=Array.from({length:64},(_,i)=>m.add(i+1,0,length-i*4750,i*301.25,.53+i*.005,i/32-1,380+235*i,.54));
  assert(slots.every(Boolean));
  const L=new Uint32Array(m.memory.buffer,m.channels(),1024),R=new Uint32Array(m.memory.buffer,m.channels()+4096,1024);
  const audio=new Uint32Array(2*hz*4),ids=[],n=128;
  const start=performance.now();
  for(let f=0;f+n<=audio.length/2;f+=n){
    if(motion&&f%(n*12)===0)for(let i=0;i<64;i++)m.pose(slots[i],.92*Math.sin(f*.0001+i),6800-5900*Math.cos(i+f*.00082),.4+.39*Math.sin(f*.0002));
    const count=m.render(f,n);
    ids.push(...new Uint32Array(m.memory.buffer,m.events(),count));
    audio.set(L.subarray(0,n),2*f);audio.set(R.subarray(0,n),2*f+n);
  }
  return {audio,ids,cost:performance.now()-start}
}
for(let i=0;i<6;i++)for(const hz of [44100])for(const motion of [false,true]){
  const [a,b]=i%2?versions.slice().reverse().map(bytes=>run(bytes,hz,motion)).reverse():versions.map(bytes=>run(bytes,hz,motion));
  assert(a.ids.length>0);
  assert.deepEqual(a.ids,b.ids);assert.deepEqual(a.audio,b.audio);
  console.log(i,hz,motion,a.cost,b.cost);
}
