"""Numerical check of the real Worklet and native graph at a common sample clock.
Test tone is diagnostic, not a recording of gameplay. Test rising and falling cutoffs.
"""
from rig8 import rig
from pathlib import Path
import json,sys,hashlib
source,out=map(Path,sys.argv[1:3])
out.mkdir(parents=True,exist_ok=False)
with rig((560,320),auto=False,source=source) as (page,js,_):
 result=js("""async()=>{
 const rows=[];
 for(const hz of [44100,48000]){
  for(const [freq,pitch,pan,moving] of [[379,.85,-1,false],[1496,1.013,-.79,false],[10481,1.32,.8,false],[13300,1.,0,false],[3210,1.093,-.27,true],[542,1.,.4,true]]){
   const ac=new OfflineAudioContext(4,hz,hz),dest=ac.createChannelMerger(4);
   const combine=(node,slot)=>{
    const splitter=ac.createChannelSplitter(2);node.connect(splitter);
    splitter.connect(dest,0,slot);splitter.connect(dest,1,slot+1)
   };
   dest.connect(ac.destination);
   const pcm=new Float32Array(12000);let x=171;
   for(let i=0;i<pcm.length;i++)pcm[i]=((x=Math.imul(x,1664525)+1013904223>>>0)/2**32-.5)*.56*Math.sin(Math.PI*i/pcm.length)**2;
   const b=ac.createBuffer(1,pcm.length,24000);b.copyToChannel(pcm,0);
   const a=ac.createBufferSource(),panNode=ac.createStereoPanner(),f=ac.createBiquadFilter(),g=ac.createGain(),at=1024/hz;
   a.buffer=b;a.playbackRate.value=pitch;f.type='lowpass';f.Q.value=-1;f.frequency.value=freq;
   panNode.pan.value=pan;g.gain.value=.79;a.connect(f);f.connect(g);g.connect(panNode);combine(panNode,0);a.start(at);
   // OfflineAudioContext runs ahead of the UI MessagePort. Feed the
   // same messages synchronously at the exact quantum under comparison.
   const source=harborDSP.toString()
     .replace('constructor(){','constructor({processorOptions:ops}){')
     .replace('const slots=new Map();','this.test=ops;const slots=new Map();')
     .replace('if(!this.slots.size)return true;',`
       if(currentFrame===0)for(const data of this.test.base)this.port.onmessage({data});
       if(currentFrame===8192&&this.test.move)this.port.onmessage({data:this.test.move});
       if(!this.slots.size)return true;`);
   const file=URL.createObjectURL(new Blob(['(',source,')()'],{type:'text/javascript'}));
   await ac.audioWorklet.addModule(file);URL.revokeObjectURL(file);
   const base=[['bank',{tone:{pcm,rate:24000}},await compilePortMix()],['add',1,'tone',at,Math.fround(pitch),pan,freq,.79]];
   const move=moving?['pose',1,.71,5904,.37]:null;
   const wp=new AudioWorkletNode(ac,'skybreak-field',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2],processorOptions:{base,move}});
   combine(wp,2);
   if(moving){
    const change=8192/hz;
    f.frequency.setTargetAtTime(5904,change,.017);panNode.pan.setTargetAtTime(.71,change,.017);g.gain.setTargetAtTime(.37,change,.017);
   }
   const buf=await ac.startRendering();
   let power=0,error=0,peak=0,reference=0,out=0;
   const score=[0,0],ref=[0,0];
   for(let j=0;j<2;j++){
    const v=buf.getChannelData(j),w=buf.getChannelData(j+2);
    for(let k=0;k<hz;k++){
     const e=w[k]-v[k];
     power+=v[k]**2;error+=e*e;peak=Math.max(peak,Math.abs(e));
     score[j]+=w[k]**2;ref[j]+=v[k]**2
    }
   }
   rows.push({hz,freq,pitch,pan,moving,ref,score,peak,snr:10*Math.log10(power/Math.max(1e-20,error))})
  }
 }
 return rows
}""")
 (out/'transfer.json').write_text(json.dumps(dict(sha=hashlib.sha256(source.read_bytes()).hexdigest(),rows=result),indent=1))
 for row in result:print(row['hz'],row['freq'],row['moving'],row['snr'],row['peak'])
 assert all(sum(r['score'])>0 and r['snr']>50 for r in result)
