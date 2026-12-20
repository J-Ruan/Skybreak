"""Capture the unmodified browser destination. Fixture setup is outside measured intervals."""
from pathlib import Path
from contextlib import contextmanager
from hashlib import sha256
import json,sys,base64,subprocess
import numpy as np
from rig8 import rig,root
init="""let rng=41;Math.random=()=>((rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296);
window.native6=window.AudioContext;window.AudioContext=window.webkitAudioContext=undefined"""
@contextmanager
def session(source=root/'Skybreak.html',size=(640,360)):
 with rig(size,auto=False,source=source) as (page,js,_):
  page.add_init_script(init)
  page.reload();page.keyboard.press('Enter');page.wait_for_selector('#introGate',state='detached')
  js("async()=>{await manifest.refresh();pref.quality='low';pref.assist=pref.shake=false;await prepare();resize()}")
  js(Path('tests/fixtures4.js').read_text())
  js("""()=>{
    pref.mute=false;front.hidden=true;overlay.hidden=false;state='play';
    window.listen6=(seconds,hz=48000,fx=.85,music=0,voice=.85,mono=false)=>{
      const ac=window.ac6=new OfflineAudioContext(2,Math.ceil(hz*seconds),hz);
      if(mono)ac.createStereoPanner=undefined;
      window.AudioContext=function(){return ac};
      window.events6=[];
      Sound.set(fx,music,voice);Sound.unlock();
      Sound.audit?.(a=>events6.push(a));
      window.float6=(offset,n)=>{
        const pcm=new Float32Array(n*2);
        for(let k=0;k<2;k++){
          const ch=audio6.getChannelData(k);
          for(let i=0;i<n;i++)pcm[2*i+k]=ch[offset+i]
        }
        const bytes=new Uint8Array(pcm.buffer);
        let str='';for(let i=0;i<bytes.length;i+=16384)str+=String.fromCharCode(...bytes.subarray(i,i+16384));
        return btoa(str)
      };
      return ac
    };
    window.slots6=async(n,seconds,action)=>{
      const points=Array.from({length:n},(_,i)=>ac6.suspend((i+1)*seconds));
      const output=ac6.startRendering(),actions=[];
      for(let i=0;i<n;i++){
        await points[i];
        const clock=ac6.currentTime,first=events6.length;
        actions.push({clock,first,...action(i)});
        await ac6.resume()
      }
      window.audio6=await output;
      return {actions,events:events6,stats:Sound.stats?.(),hz:audio6.sampleRate}
    }
  }""")
  yield page,js

def pcm(js):
 n=js("audio6.length")
 blocks=[]
 for start in range(0,n,96000):
  b=js(f"float6({start},{min(n-start,96000)})")
  blocks.append(np.frombuffer(base64.b64decode(b),'<f4').reshape(-1,2))
 samples=np.concatenate(blocks)
 assert np.isfinite(samples).all()
 return samples
def levels(a):
 return dict(peak=float(abs(a).max()),rms=np.sqrt(np.mean(np.square(a,dtype=float),axis=0)).tolist(),mono=float(np.sqrt(np.mean(a.mean(axis=1)**2))))
def save(path,data,samples=None,source=root/'Skybreak.html'):
 data['html']=sha256(source.read_bytes()).hexdigest()
 if samples is not None:
  data['levels']=levels(samples)
  subprocess.run(['ffmpeg','-v','error','-nostdin','-f','f32le','-ar',str(data['hz']),'-ac','2','-i','pipe:0','-c:a','flac','-sample_fmt','s32',str(path.with_suffix('.flac'))],input=samples.astype('<f4').tobytes(),check=True)
 path.with_suffix('.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'),allow_nan=False)+'\n')
def audition(out,source):
 with session(source) as (page,js):
  data=js("""async()=>{
    resetGame('royale',{practice:true,n:16,seed:41,weather:0});
    const m=s.match,[me,u,v]=m.players;keep4(m,[me,u,v]);
    for(const a of [me,u,v]){a.air=0;a.actor.hidden=false}
    let xy;
    outer:for(let z=-240;z<=240;z+=10)for(let x=-230;x<=50;x+=15){
      const loc=point9(x,z);
      if(ceiling(loc,1)!==Infinity)continue;
      place4(me,loc);place4(u,point9(x-45,z));place4(v,point9(x+45,z));
      if(sight9(m,u,me)&&sight9(m,v,me)){xy=[x,z];break outer}
    }
    const [x,z]=xy;p.yaw=0;
    const takes=[[[14,-6]],[[2,8]],[[7,-8]],[[10,9]],[[13,-8]],[[2,-8],[7,8]],[[2,-5]],[[2,-38]],[[2,-42]]];
    listen6(15.6);
    const result=await slots6(11,1.2,i=>{
      if(i===9){
        const m=attack4(0);pref.mute=false;p.ground=true;
        if(m.bomb.owner!==m.me)throw Error('owner');
        input.use=true;step4(1);
        return {task:m.bomb.state}
      }
      if(i===10){
        step4(300);input.use=false;
        if(!s.match.armed)throw Error('not deployed');
        return {task:s.match.bomb.state}
      }
      const group=takes[i],shots=[];
      s.time=(i+1)*1.2;
      for(const [j,[id,dx]] of group.entries()){
        const a=j?v:u,other=j?u:v;other.dead=true;a.dead=false;
        m.gun(a,id);a.slots[id===14?'side':'main']=makeItem('w'+id);
        place4(a,point9(x+dx,z),dx>0?-PI/2:PI/2);
        Object.assign(a,{focus:null,memory:null,fireAt:0,expire:0,sense:0,hold:0,heal:0,plan:Infinity,path:[],version:navVersion});
        const start=s.time;s.time-=.6;sense9(m,a,()=>.5);s.time=start;
        const before=flights.length;think9(m,a,.05);
        if(flights.length-before!==guns[id].pellets||flights.at(-1).shot.mode!==id)throw Error('shot '+id);
        shots.push([id,dx,flights.length-before]);
      }
      return {shots,time:s.time}
    });
    return {...result,xy}
  }""")
  a=pcm(js)
  save(out,data,a,source)
  print(out,data['levels'],[e['key'] for e in data['events'] if e['type']=='dispatch'],flush=True)
  if data['stats']:
   assert any(e.get('key')=='armA' and e['type']=='dispatch' for e in data['events'])
   assert all(abs(a[i*57600:i*57600+9600]).max(axis=0).min()>.0001 for i in range(1,10))
if __name__=='__main__':
 audition(Path(sys.argv[1]),Path(sys.argv[2]) if len(sys.argv)>2 else root/'Skybreak.html')
