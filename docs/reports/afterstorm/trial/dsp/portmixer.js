// One persistent output for the positional bus. Every event still owns its
// sample rate, gain, pan, delay, changing low-pass and release. No network
// or timers. Unavailable AudioWorklet leaves the original Web Audio chain.
function harborDSP(){
  const alpha=1/(2*Math.pow(10,-1/20)),slew=Math.exp(-1/(.017*sampleRate));
  class Pier extends AudioWorkletProcessor{
    constructor(){
      super();
      this.live=new Map();
      this.port.onmessage=({data:q})=>{
        switch(q[0]){
          case 'bank':
            this.bank=q[1];this.port.postMessage('ready');break;
          case 'add':{
            const [,id,key,at,rate,pan,hz,amp]=q,b=this.bank[key];
            if(!b)return;
            const frame=at*sampleRate;
            this.live.set(id,{id,pcm:b.pcm,at:frame,f:0,started:false,step:b.rate*rate/sampleRate,
              pan,hz,amp,toPan:pan,toHz:hz,toAmp:amp,x1:0,x2:0,y1:0,y2:0});
            break
          }
          case 'stop':this.live.delete(q[1]);break;
          case 'pose':
            for(let i=1;i<q.length;i+=4){
              const v=this.live.get(q[i]);if(!v)continue;
              v.toPan=q[i+1];v.toHz=q[i+2];v.toAmp=q[i+3]
            }
        }
      }
    }
    process(inputs,outputs){
      if(!this.live.size)return true;
      const [L,R]=outputs[0],n=L.length;
      for(const v of this.live.values()){
        if(v.at>=currentFrame+n)continue;
        let i=0;
        if(!v.started){
          i=Math.max(0,Math.ceil(v.at-currentFrame));
          if(i>=n)continue;
          v.f=Math.max(0,i+currentFrame-v.at)*v.step;
          v.started=true
        }
        const data=v.pcm;
        let {f,x1,x2,y1,y2,hz,amp,pan}=v;
        const {step,toAmp,toHz,toPan}=v;
        let a0=0,b0=0,a1=0,a2=0,left=0,right=0;
        let oldFreq=-1,oldPan=-3;
        // Web Audio lowpass uses Q in dB. Normalise the RBJ coefficients
        // per sample on moving sources. The two feedforward ends coincide.
        for(;i<n&&f<data.length;i++,f+=step){
          if(oldFreq!==hz){
            oldFreq=hz;
            const theta=hz*(Math.PI*2/sampleRate),c=Math.cos(theta),a=Math.sin(theta)*alpha;
            a0=1/(1+a);b0=(1-c)*.5*a0;a1=-2*c*a0;a2=(1-a)*a0
          }
          if(oldPan!==pan){
            oldPan=pan;
            const theta=(pan+1)*(Math.PI*.25);
            left=Math.cos(theta);right=Math.sin(theta)
          }
          const j=f|0,x=data[j]+((j+1<data.length?data[j+1]:0)-data[j])*(f-j);
          const y=b0*(x+2*x1+x2)-a1*y1-a2*y2;
          L[i]+=y*amp*left;R[i]+=y*amp*right;
          y2=y1;y1=y;x2=x1;x1=x;
          if(pan!==toPan)pan=toPan+(pan-toPan)*slew;
          if(hz!==toHz)hz=toHz+(hz-toHz)*slew;
          if(amp!==toAmp)amp=toAmp+(amp-toAmp)*slew
        }
        if(f>=data.length){
          this.live.delete(v.id);this.port.postMessage(v.id)
        }else{
          v.f=f;v.x1=x1;v.x2=x2;v.y1=y1;v.y2=y2;
          v.pan=pan;v.hz=hz;v.amp=amp
        }
      }
      return true
    }
  }
  registerProcessor('skybreak-field',Pier)
}
async function portMixer(ctx,bank,fx,done,failed){
  const url=URL.createObjectURL(new Blob(['(',harborDSP.toString(),')()'],{type:'text/javascript'}));
  try{await ctx.audioWorklet.addModule(url)}finally{URL.revokeObjectURL(url)}
  const node=new AudioWorkletNode(ctx,'skybreak-field',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2]});
  const table={},transfer=[];
  for(const [id,b] of Object.entries(bank)){
    if(id.startsWith('call')||b.numberOfChannels!==1)continue;
    const pcm=b.getChannelData(0).slice();
    table[id]={pcm,rate:b.sampleRate};transfer.push(pcm.buffer)
  }
  return new Promise((resolve,reject)=>{
    node.onprocessorerror=()=>{node.disconnect();failed();reject(Error('audio processor failed'))};
    node.port.onmessage=e=>{
      if(e.data==='ready'){node.connect(fx);resolve(node)}
      else done(e.data)
    };
    node.port.postMessage(['bank',table],transfer)
  })
}
