"""Controlled practice probes. Run from the Beta 4+ checkout. Writes a NEW JSON only.
The fixtures set initial conditions. F, pickup, clock, rules and outcomes use the game.
"""
import argparse
import hashlib
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path.cwd() / "tests"))
from rig8 import rig, root

SETUP = """()=>{
  pref.mute=true;front.hidden=true;overlay.hidden=false;state='play';
  window.stock5=()=>{
    const m=s.match, q=window.case5;
    const spare=reserveOf('light'), crate=reserveOf('light',q.items);
    return {spare,crate,total:spare+crate,slots:G.bag.filter(Boolean).length,
            kg:+G.kg.toFixed(4),actual:+burden().toFixed(4),notice:s.msg}
  };
  window.prep5=(free)=>{
    resetGame('royale',{practice:true,n:16,seed:41,weather:0});
    const m=s.match,u=m.me,q=window.case5=m.sites[0];
    u.air=0;u.actor.hidden=false;p.ground=true;
    place4(u,q.pos.clone().add(point9(.4,.5)));
    q.items=[makeItem('light',24)];
    for(let i=0;i<G.bag.length;i++)G.bag[i]=makeItem('dot');
    G.bag[0]=makeItem('light',catalog.light.stack-3);
    if(free)G.bag[G.bag.length-1]=null;
    refreshGear();
    if(burden()+itemCost(q.items[0])>=40||!canEdit())throw Error('invalid cargo');
    return stock5()
  };
  window.relay5=(site,left)=>{
    const m=defense4(site,1,left,true),b=m.bomb;
    place4(m.players[1],b.pos.clone().add(point9(.5,0)));
    step4(400);
    if(b.task?.u.id!==1)throw Error('missing teammate progress');
    return [b.task.u.id,round((b.task.end-s.time)*1000),round((m.deadline-s.time)*1000)]
  };
  window.listen5=offset=>{
    const m=boot4(41),d=m.world.doors[0].b,u=m.players[5];
    keep4(m,[m.me,u]);
    place4(m.me,point9(d.x,d.z-2.5));place4(u,point9(d.x,d.z+2.5),PI);
    sense9(m,u,()=>.5);
    if(u.focus)throw Error('door is open');
    s.time+=offset/1000;
    m.noise(p.pos,32);
    const pulse=m.me.pulse;
    s.time+=.20-offset/1000;sense9(m,u,()=>.5);
    return {offsetMs:offset,kind:pulse?.kind,heard:u.source,focus:u.focus?.id??null,at:u.memory?.toArray()??null}
  };
}"""


def run():
    out = {"html": hashlib.sha256((root / "Skybreak.html").read_bytes()).hexdigest(),
           "cargo": [], "relay": []}
    with rig((800, 450)) as (page, js, _):
        js(Path("tests/fixtures4.js").read_text(encoding="utf-8"))
        js(SETUP)
        assets = js("[manifest.data.coins,manifest.data.book.serial]")
        for free in [False, True]:
            before = js("prep5", free)
            page.keyboard.down("f")
            js("step4(1)")
            pressed = js("[input.use,s.match.used,s.match.near===case5]")
            page.keyboard.up("f")
            js("step4(1)")
            assert all(pressed), pressed
            out["cargo"].append(dict(free=free,before=before,after=js("stock5()")))
        for site in [0, 1]:
            for left, press in [(6,False), (6,True), (9,True), (12,True)]:
                old = js("([site,left])=>relay5(site,left)", [site,left])
                if press:
                    page.keyboard.down("f")
                js("step4(1)")
                actor = js("s.match.bomb.task?.u.id??null")
                js("for(let i=0;i<900&&s.match.live;i++)step4(1)")
                if press:
                    page.keyboard.up("f")
                row = js("()=>({why:s.match.history[0]?.[2],credit:s.match.disarm})")
                out["relay"].append(dict(site="AB"[site],prior=old,pressed=press,actor=actor,**row))
        out["listen"] = [js("listen5", n) for n in (0,10)]
        assert js("[manifest.data.coins,manifest.data.book.serial]")==assets
    return out


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--out", required=True, type=Path)
    ap.add_argument("--check", action="store_true", help="require corrected behaviour")
    args = ap.parse_args()
    if args.out.exists():
        ap.error("choose a new output path")
    result = run()
    args.out.parent.mkdir(exist_ok=True,parents=True)
    with args.out.open("x",encoding="utf-8") as stream:
        json.dump(result,stream,indent=1,ensure_ascii=False)
        stream.write("\n")
    print(json.dumps(result,ensure_ascii=False))
    if args.check:
        errors = []
        for r in result["cargo"]:
            a,b=r["before"],r["after"]
            if a["total"]!=b["total"] or abs(b["kg"]-b["actual"])>.001 or (r["free"] and b["crate"]):
                errors.append("cargo")
        for r in result["relay"]:
            expected = int(r["pressed"] and r["prior"][2]>5000)
            if r["why"]!=4 or r["actor"]!=1-expected or r["credit"]!=expected:
                errors.append("relay "+r["site"]+" "+str(r["prior"]))
        if any(r["heard"]!="shot" or r["focus"] is not None for r in result["listen"]):
            errors.append("listen")
        if errors:
            raise SystemExit(str(errors))
