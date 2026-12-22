// One persistent output for the 64-slot spatial bus. Independent voices,
// unchanged sample bank, delays, pitch, stereo placement and room response.
// Devices without the Worklet, WASM or Blob facilities keep Web Audio nodes.
function harborDSP(){
  class Pier extends AudioWorkletProcessor{
    constructor(){
      super();
      const slots=new Map();this.slots=slots;
      const command=q=>{
        switch(q[0]){
          case 'bank':{
            const engine=this.engine=new WebAssembly.Instance(q[2]).exports;
            const buffer=engine.memory.buffer,at=engine.init(sampleRate,Math.exp(-1/(.017*sampleRate)));
            const table=this.table=q[1];
            let cursor=0;
            for(const b of Object.values(table)){
              new Float32Array(buffer,at+cursor*4,b.pcm.length).set(b.pcm);
              b.start=cursor;b.size=b.pcm.length;cursor+=b.size+1;b.pcm=null
            }
            this.events=new Uint32Array(buffer,engine.events(),64);
            this.left=new Float32Array(buffer,engine.channels(),1024);
            this.right=new Float32Array(buffer,engine.channels()+4096,1024);
            this.port.postMessage('ready');break
          }
          case 'add':{
            const [,id,key,at,rate,pan,hz,amp]=q,b=this.table[key];
            const slot=this.engine.add(id,b.start,b.size,at*sampleRate,b.rate*rate/sampleRate,pan,hz,amp);
            if(!slot)throw Error('Spatial bus capacity');
            slots.set(id,slot);break
          }
          case 'stop':this.engine.stop(slots.get(q[1]));slots.delete(q[1]);break;
          case 'pose':
            for(let i=1;i<q.length;i+=4)this.engine.pose(slots.get(q[i]),q[i+1],q[i+2],q[i+3]);
            break
        }
      };
      this.port.onmessage=({data:q})=>{
        if(q[0]==='group'){
          for(let i=1;i<q.length;i++)command(q[i])
        }else command(q)
      }
    }
    process(inputs,outputs){
      if(!this.slots.size)return true;
      const L=outputs[0][0],R=outputs[0][1],n=L.length;
      const done=this.engine.render(currentFrame,n);
      if(done<0)throw Error('Unexpected audio block size');
      // Reuse the two exact windows for the device's render quantum.
      if(this.size!==n){
        this.size=n;this.l=this.left.subarray(0,n);this.r=this.right.subarray(0,n)
      }
      L.set(this.l);R.set(this.r)
      for(let i=0;i<done;i++){
        const id=this.events[i];this.slots.delete(id);this.port.postMessage(id)
      }
      return true
    }
  }
  registerProcessor('skybreak-field',Pier)
}
const compilePortMix=()=>WebAssembly.compile(Uint8Array.from(atob('/*PORT_MIX*/'),c=>c.charCodeAt(0)));
async function portMixer(ctx,bank,fx,done,failed){
  const url=URL.createObjectURL(new Blob(['(',harborDSP.toString(),')()'],{type:'text/javascript'}));
  let module;
  try{
    [module]=await Promise.all([compilePortMix(),ctx.audioWorklet.addModule(url)])
  }finally{URL.revokeObjectURL(url)}
  const table={},transfer=[];
  let length=0;
  for(const [id,b] of Object.entries(bank)){
    if(id.startsWith('call')||b.numberOfChannels!==1)continue;
    const pcm=b.getChannelData(0).slice();length+=pcm.length+1;
    table[id]={pcm,rate:b.sampleRate};transfer.push(pcm.buffer)
  }
  if(length>2097152)throw Error('Sound bank exceeds mixer storage');
  const node=new AudioWorkletNode(ctx,'skybreak-field',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2]});
  return new Promise((resolve,reject)=>{
    node.onprocessorerror=()=>{node.disconnect();failed();reject(Error('audio processor failed'))};
    node.port.onmessage=e=>{
      if(e.data==='ready'){node.connect(fx);resolve(node)}
      else done(e.data)
    };
    node.port.postMessage(['bank',table,module],transfer)
  })
}
