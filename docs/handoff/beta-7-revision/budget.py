"""Recalculate Beta 7's raw cost5/6 pairs in a review checkout. No timings run here.
Exit 0 for all budgets met, 1 for measured overruns, 2 for invalid/incomplete data.
"""
from hashlib import sha256
from pathlib import Path
from statistics import median
import argparse
import csv
import json
import math
import subprocess
import sys


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def summarize(folder, scene, old_sha, new_sha, audio):
    files = [folder / f"{scene}-{i}.json" for i in range(3)]
    require(set(files) == set(folder.glob(scene+"-*.json")), "need exactly -0,-1,-2")
    deltas, divergent = [], 0
    for i, path in enumerate(files):
        pair = json.loads(path.read_bytes())
        sides = pair["before"], pair["after"]
        require(list(pair) == (["after","before"] if i == 1 else ["before","after"]), "capture order")
        for k in ("browser","renderer","quality","width","height","players","guards","spawn","clock"):
            require(sides[0][k] == sides[1][k], k)
        costs = []
        for side, digest, audible in zip(sides,(old_sha,new_sha),audio):
            require(side["html"] == digest, "wrong HTML")
            require((side["width"],side["height"],side["quality"]) == (480,270,"low"), "settings")
            rows = side["rows"]
            require(len(rows)==150 and side.get("audible") is audible, "length or audio flag")
            require(all(len(r)==(19 if audible is None else 21) for r in rows), "frame schema")
            if audible:
                require(rows[-1][19]>rows[0][19], "audio clock")
                # Beta 5 had no Sound.stats(). The capture script also checks real6.state.
                b5 = "7df8138ba20c4332a9e4d2c2e4f6d32e9f60d8d0b18d0fa0139e0fa3fc8400e4"
                if side is not sides[0] or digest != b5 or side["afterSound"] is not None:
                    require(side["afterSound"]["state"]=="running", "audio state")
            if audible is not None and scene=="raid":
                require(max(r[20] for r in rows)>.5, "rain")
            ms = sorted(r[0] for r in rows[30:])
            require(all(math.isfinite(x) and x>0 for x in ms), "invalid frame")
            costs.append([median(ms),ms[113]])
            require(costs[-1]==[side["median"],side["p95"]], "cached quantiles")
        divergent += any(a[8:13]+a[14:16]!=b[8:13]+b[14:16]
                         for a,b in zip(sides[0]["rows"],sides[1]["rows"]))
        deltas.append([100*(y/x-1) for x,y in zip(*costs)])
    p50,p95 = map(median,zip(*deltas))
    return p50,p95,divergent


def run(cost, game):
    require(cost.is_dir(), f"missing directory {cost}")
    new = sha256(game.read_bytes()).hexdigest()
    print("HTML",new,file=sys.stderr)
    refs = {"debt":"db843c7","b5":"987162c","b6":"3cde495"}
    hashes = {k:sha256(subprocess.check_output(["git","show",v+":dist/Skybreak.html"])).hexdigest()
              for k,v in refs.items()}
    hashes["switch"] = new
    baseline = Path(__file__).with_name("baseline")/"budget-2389280.csv"
    with baseline.open(encoding="utf-8-sig") as f:
        rows = list(csv.reader(f))
    expected = {(r[0],r[1]) for r in rows[1:]}
    require(len(expected)==34, "reference matrix")
    primary = {x for x in expected if not x[0].endswith(("-check","-extra"))}
    confirmed = {(g.removesuffix("-check").removesuffix("-extra"),s)
                 for g,s in expected if (g,s) not in primary}
    found = {(f.parent.name,f.stem.rsplit("-",1)[0]) for f in cost.glob("*/*-*.json")}
    problems, failed = [], []
    writer = csv.writer(sys.stdout,lineterminator="\n")
    writer.writerow(rows[0])
    for group,scene in sorted(expected|found):
        core = group.removesuffix("-check").removesuffix("-extra")
        try:
            require((core,scene) in primary and group in (core,core+"-check",core+"-extra"), "unexpected case")
            audio = (False,True) if core=="switch" else ((True,True) if core.endswith("-on") else (None,None))
            p,q,d = summarize(cost/group,scene,hashes[core.split("-")[0]],new,audio)
            ok = p<=5 and q<=10
            writer.writerow([group,scene,3,f"{p:.4f}",f"{q:.4f}",d,"通过" if ok else "失败"])
            if not ok:
                failed.append((group,scene))
                if group==core and (group,scene) not in confirmed and (core+"-extra",scene) not in found:
                    problems.append((core+"-extra",scene,"missing confirmation"))
        except (ValueError,KeyError,IndexError,TypeError,OSError) as e:
            problems.append((group,scene,str(e)))
    print("over budget",len(failed),failed,file=sys.stderr)
    if problems:
        print("missing or invalid",problems,file=sys.stderr)
        return 2
    return int(bool(failed))


if __name__=="__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cost",type=Path)
    parser.add_argument("game",type=Path)
    args = parser.parse_args()
    try:
        sys.exit(run(args.cost,args.game))
    except (ValueError,OSError,subprocess.CalledProcessError) as exc:
        print(str(exc),file=sys.stderr)
        sys.exit(2)
