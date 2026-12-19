"""Unmodified 5v5 practice rounds, idle player, no accelerated buy or injected deaths.
Run from a review checkout. Do not interpret this as a skilled human playthrough.
"""
from pathlib import Path
import sys
import argparse
import hashlib
import json

sys.path.insert(0, str(Path.cwd() / "tests"))
from rig8 import rig, root

MATCH = r"""seed=>{
  front.hidden=true;overlay.hidden=false;state='play';pref.mute=true;
  resetGame('defuse',{practice:true,n:10,seed});
  const m=s.match, rows=[];
  if(!m.practice||m.players.length!==10)throw Error('practice setup');
  let row;
  function snapshot(){
    return [m.attack,1-m.attack].map(k=>m.players.filter(u=>u.id&&u.side===k&&!u.dead).length)
  }
  for(let i=0;i<150000&&!m.ends;i++){
    if(m.round!==rows.length){
      row={round:m.round,attack:m.attack,carrier:m.bomb.owner?.id,site:null,atPlant:null,starts:[]};
      rows.push(row)
    }
    const prev=m.bomb.task;
    m.step(.01);
    if(m.armed&&row.atPlant===null){
      row.atPlant=snapshot();row.site='AB'[m.bomb.site];row.plantBy=prev?.u.id
    }
    if(m.armed&&m.bomb.task&&m.bomb.task!==prev){
      row.starts.push([m.bomb.task.u.id,Math.round((m.deadline-s.time)*1000),...snapshot()])
    }
    if(m.history.length===row.round&&!row.result){
      row.result=m.history.at(-1).slice(0,4);row.end=snapshot()
    }
  }
  if(!m.ends||rows.some(r=>!r.result)||m.history.length!==rows.length||manifest.data.active)throw Error('unfinished');
  return {seed,result:m.result,score:m.score,rows}
}"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--seeds", type=int, nargs="+", default=[41, 43, 73, 79, 83, 97, 101, 113])
    args = parser.parse_args()
    if args.out.exists():
        parser.error("choose a new output path")
    runs = []
    with rig((640, 360)) as (page, js, _):
        before = js("[manifest.data.coins,manifest.data.book.serial]")
        for seed in args.seeds:
            r = js(MATCH, seed)
            runs.append(r)
            print(seed, r["score"], [x["result"][2] for x in r["rows"]], flush=True)
        assert before == js("[manifest.data.coins,manifest.data.book.serial]")
    data = {"html": hashlib.sha256((root / "Skybreak.html").read_bytes()).hexdigest(),
            "idle": True, "matches": runs}
    args.out.parent.mkdir(parents=True, exist_ok=True)
    with args.out.open("x", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write("\n")


if __name__ == "__main__":
    main()
