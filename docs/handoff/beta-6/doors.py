"""Use keyboard events on the current HTML. No edits to game items or input handlers."""
from pathlib import Path
import hashlib,argparse,sys,json
sys.path.insert(0,str(Path.cwd()/"tests"))
from rig8 import rig,root

def run(snap):
    result={"html":hashlib.sha256((root/"Skybreak.html").read_bytes()).hexdigest(),"cases":[]}
    with rig((960,540)) as (page,js,_):
        js(Path("tests/fixtures4.js").read_text())
        js("""()=>{
          pref.mute=true;front.hidden=true;overlay.hidden=false;state='play';
          window.doorState6=()=>{
            const m=s.match,d=m.world.doors[window.i6],q=window.q6;
            return {door:m.door===d,near:!!q&&q===m.near,open:!!d.b.off,used:m.used,
              items:q?.items.map(o=>[o.key,o.n]),notice:s.msg}
          }
        }""")
        for n in (16,32):
            for occupied in (False,True):
                size=js("""n=>{
                  resetGame('royale',{n,seed:73,practice:true,weather:0});
                  const m=s.match;m.me.air=0;m.me.actor.hidden=false;p.ground=true;
                  return m.world.doors.length
                }""",n)
                for i in range(size):
                    before=js("""([i,occupied])=>{
                      window.i6=i;window.q6=null;
                      const m=s.match,d=m.world.doors[i],b=d.b;
                      place4(m.me,point9(b.x,b.z+1.65),Math.PI);
                      p.yaw=0;p.pitch=-.21;
                      if(occupied){
                        const u=m.players[i+1];u.air=0;u.actor.hidden=false;
                        place4(u,point9(b.x,b.z+.65));kill4(u);
                        window.q6=m.sites.at(-1)
                      }
                      m.check=0;step4(1);return doorState6()
                    }""",[i,occupied])
                    assert before["door"] and not before["open"],before
                    hits=[]
                    for j in range(3 if occupied else 1):
                        page.keyboard.down("f")
                        js("step4(1)")
                        hits.append(js('doorState6()'))
                        page.keyboard.up("f")
                        js("step4(2)")
                        if hits[-1]['open']:break
                    result["cases"].append(dict(n=n,occupied=occupied,door=i,before=before,presses=hits))
                    if snap and n==16 and i==1:
                        js("render(.016)")
                        page.screenshot(path=str(snap/("remains.jpg" if occupied else "clear.jpg")),quality=91)
    return result

if __name__=="__main__":
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--out",type=Path,required=True)
    ap.add_argument("--screens",type=Path)
    args=ap.parse_args()
    if args.out.exists():ap.error("choose a new path")
    if args.screens:args.screens.mkdir(parents=True,exist_ok=False)
    result=run(args.screens)
    args.out.parent.mkdir(parents=True,exist_ok=True)
    with args.out.open('x') as f:json.dump(result,f,ensure_ascii=False,indent=1)
    for b in (False,True):
        cases=[r for r in result['cases'] if r['occupied']==b]
        print('occupied',b,'opened',sum(r['presses'][-1]['open'] for r in cases),'/',len(cases))
