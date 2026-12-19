"""Describe Beta 4 spawn layouts, never infer walkability from coordinates.
Run at checkout root. Update the adapter separately if the candidate schema changes.
"""
import argparse
import hashlib
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path.cwd() / "tests"))
from rig8 import rig, root

ISLANDS = """([seed,n])=>{
  resetGame('royale',{practice:true,n,seed,weather:0});
  const m=s.match,w=m.world,qs=m.sites;
  const bins=items=>items.reduce((a,k)=>(a[k]=(a[k]||0)+1,a),{});
  const close=[],roomHits=w.rooms.map(r=>qs.filter(q=>
    Math.abs(q.pos.x-r.x)<8&&Math.abs(q.pos.z-r.z)<6).map(q=>qs.indexOf(q)));
  qs.forEach(({pos},i)=>qs.slice(0,i).forEach(({pos:b},j)=>{
    const d=pos.distanceTo(b);
    if(d<2.9)close.push([j,i,+d.toFixed(3)])
  }));
  return {seed:m.seed,n:m.n,count:qs.length,
    unique:new Set(qs.map(q=>q.pos.toArray().join(','))).size,close,
    roles:bins(qs.map(q=>q.items.map(o=>def(o).kind).join('/'))),
    full:qs.filter(q=>q.items.length===7&&q.items.some(o=>o.key==='aid')&&
        q.items.some(o=>o.key==='light'&&o.n===24)).length,
    highIndices:qs.flatMap((q,i)=>q.items.some(o=>o.key==='v4')?[i]:[]),
    roomHits,upperRooms:w.rooms.flatMap((r,i)=>r.upper?[i]:[]),
    landing: m.players.slice(1).map(u=>qs.findIndex(q=>q.pos.distanceTo(u.land)<.001))}
}"""
PORT = """seed=>{
  resetGame('raid',{id:uniqueId(),seed,load:[],practice:true,contract:seed%3,weather:0});
  const r=s.raid;
  return {seed:r.seed,drop,contract:r.contract,goal:r.goal.name,local:r.local.id,
    priority:r.gold.id,exit:r.pads[0].name,route:Math.round(r.pads[0].route),
    alt:r.pads[1].name,need:r.pads[1].need.id}
}"""


def run():
    with rig((640, 360)) as (_, js, __):
        js("pref.mute=true;front.hidden=true;overlay.hidden=false;state='play'")
        data = {"html": hashlib.sha256((root / "Skybreak.html").read_bytes()).hexdigest()}
        data["islands"] = [js(ISLANDS, [seed, n]) for seed in (41, 43, 73, 79, 219)
                           for n in (16, 32)]
        data["poi"] = js("s.match.world.poi")
        data["port"] = [js(PORT, seed) for seed in range(7)]
        return data


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--out", type=Path, required=True)
    target = ap.parse_args().out
    if target.exists():
        ap.error("choose a new output path")
    data = run()
    target.parent.mkdir(parents=True, exist_ok=True)
    with target.open("x", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write("\n")
    for row in data["islands"]:
        print(*[row[k] for k in ("seed","n","count","unique","full","close","roles")])
    print("port", len(data["port"]))
