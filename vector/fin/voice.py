"""Schedule all 17 real Sound.speak events against a WebAudio offline clock."""
from pathlib import Path
import sys,hashlib,base64,subprocess,struct
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from rig8 import rig,root
import numpy as np
old,out=map(Path,sys.argv[1:])
out.mkdir(parents=True,exist_ok=True)
tracks=[]
for label,src in [('before',old/'Skybreak.html'),('after',root/'Skybreak.html')]:
 print(label,hashlib.sha256(src.read_bytes()).hexdigest())
 with rig((800,450),auto=False,source=src) as (page,js,_):
  page.context.add_init_script("""(()=>{
    window.nowVoice=0;
    window.AudioContext=class extends OfflineAudioContext{
      constructor(){super(2,24000*85,24000);window.mixVoice=this}
      get currentTime(){return nowVoice}
      resume(){return Promise.resolve()}
      createBufferSource(){
        const src=super.createBufferSource(),stop=src.stop.bind(src);
        src.stop=(t=nowVoice)=>stop(t);window.lastVoice=src;return src
      }
    }
  })()""")
  page.reload()
  page.keyboard.press('Enter')
  page.wait_for_selector('#introGate',state='detached')
  table,raw=js("""async()=>{
    Sound.unlock();Sound.set(1,0);const cuts=[];
    for(let i=0;i<17;i++){
      Sound.speak(i);
      const b=lastVoice.buffer;
      cuts.push([Math.round(nowVoice*24000),b.length,lastVoice.playbackRate.value]);
      nowVoice+=b.duration+.26
    }
    const mix=await mixVoice.startRendering(),data=mix.getChannelData(0),pcm=new Int16Array(Math.ceil(nowVoice*24000));
    for(let j=0;j<pcm.length;j++)pcm[j]=Math.round(32767*data[j]);
    let raw='';const bytes=new Uint8Array(pcm.buffer);
    for(let j=0;j<bytes.length;j+=8192)raw+=String.fromCharCode(...bytes.subarray(j,j+8192));
    return [cuts,btoa(raw)]
  }""")
  data=np.frombuffer(base64.b64decode(raw),dtype='<i2')
  clips=[]
  for i,(start,length,rate) in enumerate(table):
   clip=data[start:start+length+5400]
   x=clip.astype(float)/32768
   assert rate==1 and .01<abs(x).max()<.999 and np.std(x)>.005
   if label=='after':assert 2*length==(root/'comms'/f'{i}.s16').stat().st_size
   spectra=abs(np.fft.rfft(x))**2
   print(label,i,length,round(np.std(x),5),round(abs(x).max(),5),round(100*spectra[len(spectra)//2:].sum()/spectra.sum(),4))
   clips.append(clip)
  tracks.append(clips)
  subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar','24000','-i','pipe:0','-c:a','aac','-b:a','112k',out/(label+'.m4a')],input=data.tobytes(),check=True)
pair=np.concatenate([track[i] for i in [0,1,8,11,16] for track in tracks])
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar','24000','-i','pipe:0',out/'compare.wav'],input=pair.tobytes(),check=True)
print('PASS original graph, dialogue, rate and loudness')
