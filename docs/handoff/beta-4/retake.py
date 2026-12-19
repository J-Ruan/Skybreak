"""Read-only B4 benchmark. Run from the review checkout, with an unused --out path.
Inject only the starting situation of a practice round. No replacement AI, damage,
pathfinding, clock rules or verdict. Timings are simulated, never real frame rates.
"""
import argparse
import hashlib
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path.cwd() / "tests"))
from rig8 import rig, root

SCENARIO = r"""([seed,site,n,seconds,clear])=>{
  resetGame('defuse',{practice:true,seed,n:10});
  const m=s.match, w=m.world, b=m.bomb;
  m.skip(); m.step(.01);
  if(!m.practice||!m.live||m.armed||m.players.length!==10)throw Error('practice setup');
  const pick=(side,k)=>m.players.filter(u=>u.id&&u.side===side).slice(0,k);
  const attack=pick(m.attack,clear?0:n), defend=pick(1-m.attack,n);
  const active=[...attack,...defend], pad=w.pads[site], sign=site?1:-1;
  for(const u of m.players){
    if(active.includes(u))continue;
    u.dead=u.actor.hidden=true; u.hp=u.actor.hp=0;
    if(u.id)u.actor.model.visible=u.actor.shadow.visible=false
  }
  // The long approach starts north of the solid wall. Both sides use the same
  // factory AKM; decisions, observation and movement from here are the game's.
  function place(u,dx,dz){
    const p0=w.nav.nearest(point9(pad.x+sign*dx,pad.z+dz),1);
    if(!p0)throw Error('invalid fixture');
    u.pos.copy(p0);u.actor.pos.copy(u.pos);u.actor.pos.y+=1.22;u.actor.base=u.pos.y;
    u.actor.facing=atan2(pad.x-u.pos.x,pad.z-u.pos.z);
    m.gun(u,2);
  }
  attack.forEach((u,i)=>place(u,[3,-8,9][i],[5,3,-4][i]));
  defend.forEach((u,i)=>place(u,[0,-7,8][i],seconds===35?-19:-8));
  Object.assign(b,{state:'armed',site,owner:null,task:null});b.pos.copy(pad);
  Object.assign(m,{phase:'signal',armed:true,deadline:s.time+seconds,beep:s.time});
  const start=s.time, ms=()=>Math.round(1000*(s.time-start)), marks=[];
  const sides=()=>[attack,defend].map(team=>team.filter(u=>!u.dead).length);
  const position=u=>[u.id,+u.pos.x.toFixed(2),+u.pos.z.toFixed(2)];
  const initial=active.map(position);
  if(new Set(initial.map(p=>p.slice(1).join('/'))).size!==active.length)throw Error('overlap');
  const near=new Set(),seen=new Set(),dead=new Set(),fired=new Set();
  const previous=new Map(active.map(u=>[u.id,u.mag]));
  let holder=null, peak=0, stacked=0;
  for(let k=0;k<seconds*100+5&&m.live;k++){
    m.step(.01);
    const mark=(event,u,...extra)=>marks.push([ms(),event,u.id,...extra]);
    for(const u of active){
      if(previous.get(u.id)>u.mag&&!fired.has(u)){fired.add(u);mark('shot',u)}
      previous.set(u.id,u.mag);
      if(u.dead){if(!dead.has(u)){mark('death',u);dead.add(u)}continue}
      if(u.focus&&!seen.has(u)){seen.add(u);mark('focus',u,u.focus.id)}
      if(defend.includes(u)&&u.pos.distanceTo(b.pos)<2.16&&!near.has(u)){
        near.add(u);mark('near',u,...sides())
      }
    }
    const crowd=defend.filter(u=>!u.dead&&u.pos.distanceTo(b.pos)<2.16).length;
    peak=Math.max(peak,crowd);
    if(crowd>1)stacked+=10;
    const now=b.task?.u||null;
    if(now!==holder){
      if(holder)mark(m.live?'interrupt':'end',holder,holder.dead?'dead':'alive',...sides());
      if(now)mark('start',now,...sides());
      holder=now
    }
  }
  const why=m.history[0]?.[2];
  if(m.live||m.history.length!==1||![2,3,4].includes(why))throw Error('unresolved');
  return {seed,site:'AB'[site],seconds,attackingSide:m.attack,aliveAtStart:[attack.length,n],
    initial,marks,peak,stackedMs:stacked,elapsedMs:ms(),aliveAtEnd:sides(),why}
}"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", required=True, type=Path)
    parser.add_argument("--seeds", nargs="+", type=int, default=[41, 43, 73, 79])
    args = parser.parse_args()
    if args.out.exists():
        parser.error("choose a new output file")
    rows = []
    with rig((640, 360)) as (page, js, _):
        js("pref.mute=true;front.hidden=true;overlay.hidden=false;state='play'")
        for seed in args.seeds:
            for site in range(2):
                for n in (1, 2, 3):
                    for seconds, clear in [(35, False), (10, False), (35, True), (10, True)]:
                        r = js(SCENARIO, [seed, site, n, seconds, clear])
                        rows.append(r)
                        print(seed, r["site"], r["aliveAtStart"], seconds,
                              "why", r["why"], "stacked ms", r["stackedMs"], flush=True)
    output = {"html": hashlib.sha256((root / "Skybreak.html").read_bytes()).hexdigest(),
              "tickMs": 10, "cases": rows}
    args.out.parent.mkdir(parents=True, exist_ok=True)
    with args.out.open("x", encoding="utf-8") as f:
        json.dump(output, f, ensure_ascii=False, indent=1)
        f.write("\n")


if __name__ == "__main__":
    main()
