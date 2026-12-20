"""Measure real game AI fire and the Web Audio master offline. Run at checkout root."""
import argparse,base64,hashlib,json,sys,wave
from pathlib import Path
sys.path.insert(0,str(Path.cwd()/"tests"))
from rig8 import rig,root

CASES="""async()=>{
  pref.mute=false;front.hidden=true;overlay.hidden=false;state='play';
  resetGame('royale',{practice:true,n:16,seed:41,weather:0});
  const m=s.match,u=m.players[1],v=m.players[2],me=m.me;
  keep4(m,[u,v,me]);
  for(const a of [me,u,v]){a.air=0;a.actor.hidden=false}
  let xy;
  outer:for(let z=-240;z<=240;z+=10)for(let x=-230;x<=50;x+=15){
    const loc=point9(x,z);
    if(ceiling(loc,1)!==Infinity)continue;
    place4(me,loc);
    place4(u,point9(x-45,z));place4(v,point9(x+45,z));
    if(sight9(m,u,me)&&sight9(m,v,me)){xy=[x,z];break outer}
  }
  if(!xy)throw Error('no clear lane');
  const [x,z]=xy;p.yaw=0;
  const scenarios=[
    ...Array.from({length:15},(_,i)=>['gun'+i,[[i,-8]]]),
    ...[5,15,30,37.9,38,38.1,42].map(d=>['distance'+d,[[2,-d]]]),
    ['left',[[2,-8]]],['right',[[7,8]]],['bothLR',[[2,-8],[7,8]]],
    ['bothRL',[[7,8],[2,-8]]],['quiet',[[2,-8]]]
  ];
  const hz=48000,step=38400;
  const ac=new OfflineAudioContext(2,step*(scenarios.length+1),hz);
  window.AudioContext=function(){return ac};
  Sound.set(.8,0);Sound.unlock();
  const notes=[],calls=[],rows=[];
  const start=AudioBufferSourceNode.prototype.start,orig=Sound.cue;
  const ids=new Map();
  AudioBufferSourceNode.prototype.start=function(...args){
    if(this.context===ac&&this.buffer&&!this.loop){
      if(!ids.has(this.buffer))ids.set(this.buffer,ids.size);
      notes.push([ids.get(this.buffer),this.buffer.length,+(this.playbackRate.value).toFixed(4)])
    }
    return start.apply(this,args)
  };
  Sound.cue=(id,dir=0,...rest)=>{calls.push([id,+dir.toFixed(3)]);return orig(id,dir,...rest)};
  const pauses=scenarios.map((_,i)=>ac.suspend((i+1)*step/hz));
  const rendered=ac.startRendering();
  for(let i=0;i<scenarios.length;i++){
    await pauses[i];
    const [name,group]=scenarios[i];
    if(name==='quiet')Sound.set(0,0);
    const shots=[];
    notes.length=0;calls.length=0;
    for(const [j,[id,dx]] of group.entries()){
      const a=j?v:u;
      const other=j?u:v;other.dead=true;a.dead=false;
      m.gun(a,id);
      a.slots[id===14?'side':'main']=makeItem('w'+id);
      place4(a,point9(x+dx,z),dx>0?-PI/2:PI/2);
      Object.assign(a,{focus:null,memory:null,fireAt:0,expire:0,sense:0,hold:0,heal:0,plan:Infinity,path:[],version:navVersion});
      sense9(m,a,()=>.5);
      s.time+=.66;
      const count=flights.length;
      think9(m,a,.05);
      if(flights.length===count||flights.at(-1).shot.mode!==id)throw Error('no shot '+name+' '+id);
      shots.push([id,dx,flights.length-count,a.pulse.kind]);
    }
    rows.push({name,shots,calls:calls.slice(),notes:notes.slice()});
    await ac.resume()
  }
  const b=await rendered,L=b.getChannelData(0),R=b.getChannelData(1);
  for(const [i,r] of rows.entries()){
    const start=(i+1)*step,end=start+9600;
    const rms=c=>+Math.sqrt(c.subarray(start,end).reduce((a,v)=>a+v*v,0)/(end-start)).toFixed(6);
    r.rms=[rms(L),rms(R)]
  }
  const samples=new Int16Array(step*2*5);
  for(let i=0;i<samples.length/2;i++){
    const at=step*(scenarios.length-4)+i;
    samples[2*i]=Math.round(L[at]*32767);samples[2*i+1]=Math.round(R[at]*32767)
  }
  let raw='',bytes=new Uint8Array(samples.buffer);
  for(let i=0;i<bytes.length;i+=16384)raw+=String.fromCharCode(...bytes.subarray(i,i+16384));
  return {xy,hz,rows,pcm:btoa(raw)}
}"""

def run():
    with rig((640,360),auto=False) as (page,js,_):
        page.add_init_script("window.AudioContext=window.webkitAudioContext=undefined")
        page.reload()
        page.keyboard.press('Enter')
        page.wait_for_selector('#introGate',state='detached')
        js("async()=>{await manifest.refresh();pref.quality='low';await prepare();resize()}")
        js(Path('tests/fixtures4.js').read_text())
        data=js(CASES)
        data["html"]=hashlib.sha256((root/"Skybreak.html").read_bytes()).hexdigest()
        return data

if __name__=="__main__":
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--out",type=Path,required=True)
    args=ap.parse_args()
    args.out.mkdir(parents=True,exist_ok=False)
    data=run()
    pcm=base64.b64decode(data.pop("pcm"))
    with wave.open(str(args.out/"mix.wav"),"wb") as w:
        w.setparams((2,2,data["hz"],0,"NONE","NONE"))
        w.writeframes(pcm)
    (args.out/"mix.json").write_text(json.dumps(data,indent=1)+"\n")
    for r in data['rows']:
        print(r["name"],r["calls"],r["notes"][:1],r["rms"])
