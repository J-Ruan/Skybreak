"""Use the pinned UX checks in a separate revision directory.
0 selected checks clean, 1 open items, 2 missing data or inconsistent inputs.
Run at repository root from the review lineage with this brief merged.
"""
import argparse
import csv
from hashlib import sha256
import importlib.util
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys

HERE = Path(__file__).resolve().parent
PREVIOUS = Path("docs/handoff/player-experience/gate.py")
REVIEW = "fc32eadb8772e94201e0b420321cd8ff11a1c18d"
NEW = Path("docs/reports/player-experience-revision")
OLD = Path("docs/reports/player-experience")
PIN = "6bbb7eef6cae9f24f43fe04940f15e3800a0d5b95fdf948b0a235ee4b490455b"


def require(test, detail):
    if not test:
        raise ValueError(detail)


def legacy():
    require(sha256(PREVIOUS.read_bytes()).hexdigest()==PIN, "unexpected UX gate")
    spec=importlib.util.spec_from_file_location("ux_gate", PREVIOUS)
    ux=importlib.util.module_from_spec(spec)
    spec.loader.exec_module(ux)
    ux.git("merge-base","--is-ancestor",REVIEW,"HEAD")
    ux.git("diff","--quiet",REVIEW,"HEAD","--",str(OLD),"docs/handoff/player-experience")
    ux.git("diff","--quiet","HEAD","--",str(OLD),"docs/handoff/player-experience")
    for path,value in ux.PINS.items():
        require(ux.digest(path)==value, "original changed: "+str(path))
    require(ux.digest(HERE/"blind.csv")==ux.digest(PREVIOUS.with_name("blind.csv")), "blind header")
    return ux


def ui(record, game):
    require(record["html"]==game and record["browser"] and not record["errors"],"probe version/errors")
    with (HERE/"baseline/sizes.csv").open(encoding="utf-8-sig") as f:
        sizes=[(int(x),int(y)) for x,y,_ in list(csv.reader(f))[1:]]
    require(len(set(sizes))==52 and [(w,h) for w,h,_ in record["geometry"]]==sizes,"52 viewports")
    core={"mode-raid","mode-team","mode-classic","creative","start","warmup"}
    ok=not record["issues"]
    for w,h,rows in record["geometry"]:
        ids=[r["id"] for r in rows]
        require(all(ids.count(key)==1 for key in core),"incomplete lobby")
        for r in rows:
            require(len(r["hits"])==5, "hit samples")
            limit=44 if r["id"] in core-{"creative"} else 32
            ok &= (all(v is True for v in r["hits"]) and r["ok"] is True and
                   min(r["w"],r["h"])>=limit and min(r["x"],r["y"])>=0 and
                   r["x"]+r["w"]<=w+.01 and r["y"]+r["h"]<=h+.01)
    expected={(w,h,k) for w,h in [(640,560),(600,560),(640,360)]
              for k in ("center","right","left","top","bottom")}
    require(len(record["taps"])==15 and {tuple(r[:3]) for r in record["taps"]}==expected,
            "missing workshop touch")
    for w,h,k,box,events,opened,passed in record["taps"]:
        x,y,a,b=[box[t] for t in ("x","y","width","height")]
        dx,dy={"right":(a-3,b/2),"center":(a/2,b/2),"left":(3,b/2),
               "top":(a/2,3),"bottom":(a/2,b-3)}[k]
        ok &= (passed is True and opened is True and len(events)==1 and
               events[0][0]=="creative" and events[0][3] is True and
               abs(events[0][1]-x-dx)<=1 and abs(events[0][2]-y-dy)<=1)
    require([r[0] for r in record["items"]]==["重型弹","能量饮料"],"items")
    for (name,text,passed),price in zip(record["items"],["584","130"]):
        ok &= (passed is True and name in text and text.count("估值")==1 and
               re.findall(r"估值\s*([0-9]+)",text)==[price])
    ok &= all(k in record["risk"] for k in ("714","实扣保费 0","确认带入并出发"))
    print("UI probe", "clean" if ok else "OPEN")
    return int(not ok)


def main(action):
    ux=legacy()
    previous=(HERE/"baseline/game.sha256").read_text().split()[0]
    sha=ux.digest(ux.GAME)
    if action=="before":
        require(sha==previous, "run before in original review checkout")
        require((OLD/"final.csv").read_bytes()==(HERE/"baseline/budget.csv").read_bytes(),"budget drift")
        require(ux.sheets("check")==1 and ux.budget(OLD)==1 and ux.usability(OLD/"blind.csv")==1,
                "expected previous failed checks")
        print("Original negative control reproduced: 8 overruns, review OPEN")
        return 1
    ux.REPORT=NEW
    if action=="init":
        require(not (NEW/"blind.csv").exists(), "refusing to overwrite blind.csv")
        rc=ux.sheets("init")
        shutil.copyfile(HERE/"blind.csv",NEW/"blind.csv")
        return rc
    if action=="people":
        return ux.usability(NEW/"blind.csv")
    if action=="budget":
        return ux.budget(NEW)
    if action=="ui":
        return ui(json.loads((NEW/"probe/probe.json").read_bytes()),sha)
    require(sha!=previous, "unchanged game")
    rc=ux.sheets("check")
    rc |= ux.budget(NEW)
    rc |= ux.usability(NEW/"blind.csv")
    path=NEW/"probe/probe.json"
    ux.git("ls-files","--error-unmatch",str(path))
    rc |= ui(json.loads(path.read_bytes()),sha)
    print("OPEN" if rc else "Automated checks clean. Independent review required.")
    return rc


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action",choices=["before","init","people","budget","ui","check"])
    args=parser.parse_args()
    try:
        sys.exit(main(args.action))
    except (ValueError,KeyError,IndexError,TypeError,OSError,csv.Error,subprocess.CalledProcessError) as e:
        print("INVALID:",e,file=sys.stderr)
        sys.exit(2)
