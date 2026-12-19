"""Empty primary acquired from loot with a valid firing opportunity. Run at repo root."""
from pathlib import Path
import argparse
import hashlib
import json
import sys
sys.path.insert(0, str(Path.cwd() / "tests"))
from rig8 import rig, root

CASE = """id=>{
  pref.mute=true;front.hidden=true;overlay.hidden=false;state='play';
  resetGame('royale',{practice:true,n:16,seed:41,weather:0});
  const m=s.match,q=m.sites[0],u=m.players[1],v=m.me;
  keep4(m,[u,v]);
  for(const o of [u,v]){o.air=0;o.actor.hidden=false}
  place4(u,q.pos.clone().add(point9(.4,.5)));
  place4(v,q.pos.clone().add(point9(.4,3)));
  u.sense=0;u.lod=0;sense9(m,u,()=>.5);
  if(u.focus!==v)throw Error("sight");
  s.time+=.7;
  if(id!==14){
    const gun=makeItem('w'+id);gun.rounds=0;q.items=[gun];
    m.take(u,q)
  }
  const start=u.slots.side.rounds,h=flights.length;
  for(let i=0;i<25&&flights.length===h;i++){think9(m,u,.01);s.time+=.01}
  const shots=flights.slice(h);
  return {id,debit:start-u.slots.side.rounds,weapon:u.weapon,flights:shots.length,
    mode:shots[0]?.shot.mode,gunId:shots[0]?.shot.gun.id,pellets:shots[0]?.shot.gun.pellets,expected:u.stats.pellets}
}"""

if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--check", action="store_true")
    args = ap.parse_args()
    if args.out.exists():
        ap.error("choose a new output path")
    data = {"html": hashlib.sha256((root / "Skybreak.html").read_bytes()).hexdigest()}
    with rig((640,360)) as (_,js,__):
        js(Path("tests/fixtures4.js").read_text(encoding="utf-8"))
        data["cases"] = [js(CASE,i) for i in (14,7,9)]
    args.out.parent.mkdir(parents=True,exist_ok=True)
    with args.out.open("x",encoding="utf-8") as f:
        json.dump(data,f,indent=1)
        f.write("\n")
    print(data)
    if args.check:
        for row in data["cases"]:
            assert row["debit"] == row["flights"] == row.get("pellets") == row["expected"] == 1 and row["weapon"] == row.get("mode") == row.get("gunId") == 14, row
