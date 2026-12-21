"""Replay the 844 x 390 touch regression in three circular-radar modes.
From a review checkout run: python path/to/radar.py NEW_OUTPUT HTML
Exit 0 = these six cases clear, 1 = hit overlap, 2 = invalid run.
"""
import argparse
import hashlib
import json
from pathlib import Path
import sys
import traceback

sys.path.insert(0, str(Path("tests").resolve()))
from rig8 import rig

# Use the rendered circle and Canvas transform rather than the layout's
# claimed safe area. rig8 uses deviceScaleFactor=1. Ignore rectangular maps.
DRAW = """mode => {
  front.hidden=true;overlay.hidden=false;state='play';pref.mute=true;
  resetGame(mode,{practice:true,n:10,id:4,load:[],contract:0,seed:41,weather:0,cfg:{},mod:false});
  advance8(20);render(.02);
  const clips=[], oldClip=ctx.clip, oldArc=ctx.arc, oldBegin=ctx.beginPath;
  let circle;
  ctx.beginPath=function(){circle=null;return oldBegin.apply(this,arguments)};
  ctx.arc=function(x,y,r,a,b){
    if(Math.abs(b-a)>6.28){
      const m=this.getTransform(), c=m.transformPoint({x,y});
      circle={x:c.x,y:c.y,radius:r*Math.hypot(m.a,m.b)};
    }
    return oldArc.apply(this,arguments)
  };
  ctx.clip=function(){
    if(circle)clips.push(circle);
    return oldClip.apply(this,arguments)
  };
  try{drawHUD()}finally{delete ctx.clip;delete ctx.arc;delete ctx.beginPath}
  const box=ctx.canvas.getBoundingClientRect();
  const sx=box.width/ctx.canvas.width, sy=box.height/ctx.canvas.height;
  for(const clip of clips){
    clip.x=box.left+clip.x*sx;clip.y=box.top+clip.y*sy;clip.radius*=sx;
    const {x,y,radius:r}=clip, under={};
    let total=0;
    if(Math.abs(sx-sy)>.001 || !(r>0 && r<150) ||
       x<r || y<r || x+r>innerWidth || y+r>innerHeight)throw Error('invalid radar bounds');
    for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
      if(i*i+j*j>r*r)continue;
      total++;
      const hit=document.elementFromPoint(x+i,y+j);
      if(!hit)throw Error('invalid hit sample');
      const e=hit.closest('button,#pad,[role=button],[data-touch]');
      if(e){
        const name=e.dataset.do||e.dataset.touch||e.id||e.tagName;
        under[name]=(under[name]||0)+1;
      }
    }
    Object.assign(clip,{total,under});
  }
  return {clips,mode:s.mode,state,bar:overlay.dataset.control,hand:pref.layout7.landscape.hand}
}"""


def check(dest, game):
    dest.mkdir(parents=True, exist_ok=False)
    digest = hashlib.sha256(game.read_bytes()).hexdigest()
    rows, failures = [], []
    for hand in ("left", "right"):
        with rig((844, 390), True, game) as (t, js, _):
            t.tap("[data-do=settings]")
            t.tap("[data-do=layout]")
            if hand == "left":
                t.tap("[data-edit=hand]")
            t.tap("[data-edit=save]")
            t.tap("[data-do=back]")
            for mode in ("classic", "team", "raid"):
                row = js(DRAW, mode)
                row["sha"] = digest
                rows.append(row)
                name = hand + "-" + mode
                t.screenshot(path=dest / (name + ".png"))
                (dest / "rows.json").write_text(json.dumps(rows, indent=2), encoding="utf8")
                if [row[k] for k in ("hand","mode","state","bar")] != [hand,mode,"play","walk"]:
                    raise ValueError(f"{name}: wrong scene or preset")
                if len(row["clips"]) != 1 or not row["clips"][0]["total"]:
                    raise ValueError(f"{name}: need exactly one observable radar")
                circle = row["clips"][0]
                print(name, circle, flush=True)
                if circle["under"]:
                    failures.append(name)
                js("()=>{home();document.body.classList.add('touch')}")
    print("Overlaps:", failures)
    return int(bool(failures))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("game", type=Path)
    args = parser.parse_args()
    try:
        sys.exit(check(args.output, args.game))
    except Exception:
        traceback.print_exc()
        sys.exit(2)
