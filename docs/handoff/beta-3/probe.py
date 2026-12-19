"""Beta 3 handoff. Controlled simulation of the published game, not a frame timer."""
import argparse
import hashlib
import json
from pathlib import Path
import sys

cli = argparse.ArgumentParser(description=__doc__)
cli.add_argument("--root", type=Path, default=Path.cwd())
cli.add_argument("--out", type=Path, required=True)
cli.add_argument("--compare", type=Path)
args = cli.parse_args()
root = args.root.resolve()
if args.out.exists():
    cli.error("Use a new output path to preserve previous evidence.")
sys.path.insert(0, str(root / "tests"))
from rig8 import rig

html = root / "dist" / "Skybreak.html"
data = {"html_sha256": hashlib.sha256(html.read_bytes()).hexdigest(),
        "seed": 41, "step_ms": 10, "distance_m": 10, "cases": []}
with rig((960, 540), source=html, auto=False) as (page, js, _):
    # world.js captures Math.random when loaded. Install the test stream first.
    page.add_init_script("""let probeState=41;
        window.seedProbe=n=>{probeState=n};
        Math.random=()=>((probeState=Math.imul(1664525,probeState)+1013904223>>>0)/4294967296);""")
    page.reload()
    page.keyboard.press("Enter")
    page.wait_for_selector("#introGate", state="detached")
    data["browser"] = js("navigator.userAgent")
    js("""async()=>{
        pref.mute=true;pref.assist=false;pref.shake=false;pref.quality='low';
        await manifest.refresh();await prepare();resize();
        front.hidden=true;overlay.hidden=false;state='play';
        resetGame('range',{practice:true,seed:41,id:2,cfg:{}});
        window.setupProbe=(id,rapid)=>{
          Object.assign(s.lab,{id:id===14?2:id,cfg:{},type:0,distance:10,cover:0,
            drill:0,training:false,infinite:false,noAssist:true});
          resetLab();
          if(id===14){G.slots.side=makeItem('w14',1,{});selectSlot('side')}
          advance8(70);
          if(id===13){activeGun().rapid=rapid;refreshGear()}
          if(p.mode!==id||p.swap||p.ammo[id]!==p.mag[id])throw Error('loadout '+id);
        };
        window.caseProbe=([id,rapid])=>{
          setupProbe(id,rapid);
          const ms=condition=>{
            for(let t=0;t<=1500;t+=10){
              if(condition())return t;
              advance8(1)
            }
            throw Error('timeout '+id)
          };
          input.right=true;advance8(40);input.right=false;
          const speed=Math.hypot(p.vel.x,p.vel.z);
          if(speed<1)throw Error('failed strafe');
          const stop=ms(()=>Math.hypot(p.vel.x,p.vel.z)<=speed*.1);
          setupProbe(id,rapid);
          input.aim=true;
          const ads=ms(()=>p.aim>=.95);
          advance8(50);seedProbe(41);
          const base=p.pitch,mag=p.ammo[id],traces=[],push=flights.push;
          flights.push=function(...fs){
            for(const f of fs)traces.push(f.vel.toArray());
            return push.apply(this,fs)
          };
          try{p.shot=true;advance8(1)}finally{delete flights.push}
          if(s.lab.shots!==1||p.ammo[id]!==mag-1||traces.length!==guns[id].pellets)
            throw Error('shot accounting '+id);
          const rise=p.pitch-base,initial=p.returnPitch;
          const back=ms(()=>Math.abs(p.returnPitch)<=Math.abs(initial)*.1);
          advance8(20);
          const l=s.lab;
          return {id,name:guns[id].name,rpm:dialRPM(wield()),stop_ms:stop,ads95_ms:ads,
            return90_ms:back,pitch_delta_rad:rise,velocities:traces,ammo_used:mag-p.ammo[id],
            shots:l.shots,hits:l.hits,pellet_hits:l.pellets,hp_loss:l.total,marks_m:l.marks}
        }
    }""")
    for i in range(15):
        for rapid in ([False, True] if i == 13 else [False]):
            row = js("x=>caseProbe(x)", [i, rapid])
            data["cases"].append(row)
            print(row["name"], row["rpm"], row["stop_ms"], row["ads95_ms"],
                  row["return90_ms"], row["hits"], flush=True)
    data["cover"] = js("""()=>[0,1,2].map(cover=>{
      setupProbe(2,false);
      s.lab.cover=cover;resetLab();advance8(70);
      input.aim=true;advance8(75);seedProbe(41);
      const fx=[],original=impacts.hit;
      impacts.hit=function(...args){fx.push(args[2]);return original.apply(this,args)};
      try{p.shot=true;advance8(12)}finally{impacts.hit=original}
      const l=s.lab;
      return {cover,shots:l.shots,hits:l.hits,hp_loss:l.total,marks_m:l.marks,
        effects:fx,marker:s.marker>0,penetration:s.penTime>0}
    })""")
    print("AKM cover", data["cover"])
    # Observe the classic HUD pattern only. A new renderer must be inspected separately.
    data["legacy_arc"] = js("""()=>{
      setupProbe(2,false);p.safe=0;
      const arc=ctx.arc, frames=[];
      ctx.arc=function(x,y,r,start,end,...extra){
        if(r===101&&start===-2&&end===-1.14){
          const m=this.getTransform();frames.push(Math.atan2(m.b,m.a))
        }
        return arc.call(this,x,y,r,start,end,...extra)
      };
      const observe=()=>{
        frames.length=0;drawHUD();return {hp:p.hp,pain:p.pain,angles_rad:[...frames]}
      };
      try{
        hurt(5,p.pos.clone().add(new V(5,0,0)));
        const right=observe();advance8(70);
        const rested=observe();playerLanding(12);
        return {right,rested,fall:observe()}
      }finally{ctx.arc=arc}
    }""")
    print("legacy arc", data["legacy_arc"])

def normalize(x):
    if isinstance(x, float):
        return round(x, 7)
    if isinstance(x, list):
        return [normalize(i) for i in x]
    if isinstance(x, dict):
        return {k: normalize(v) for k, v in x.items()}
    return x

data = normalize(data)
args.out.parent.mkdir(exist_ok=True, parents=True)
with args.out.open("x", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2, allow_nan=False)
    f.write("\n")
if args.compare:
    before = json.loads(args.compare.read_text(encoding="utf-8"))
    if len(before["cases"]) != len(data["cases"]):
        raise SystemExit("Case count changed")
    changed = []
    for a, b in zip(before["cases"], data["cases"]):
        keys = sorted(k for k in a.keys() | b.keys() if a.get(k) != b.get(k))
        if keys:
            changed.append((a["name"], a["rpm"], keys))
    if len(before["cover"]) != len(data["cover"]):
        raise SystemExit("Cover case count changed")
    for a, b in zip(before["cover"], data["cover"]):
        keys = [k for k in ("cover", "shots", "hits", "hp_loss", "marks_m") if a[k] != b[k]]
        if keys:
            changed.append(("AKM cover", a["cover"], keys))
    if changed:
        raise SystemExit("Review changed gameplay fields: " + repr(changed))
    print("PASS matching simulation cases. Check the HUD, visuals and controls separately.")
