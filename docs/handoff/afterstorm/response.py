"""Read archived or newly collected native events. Does not run the game."""
import csv
from hashlib import sha256
import json
import math
from pathlib import Path
from statistics import median
import subprocess

BASE = Path(__file__).resolve().parent / "baseline"
LABELS = "进基地 首声调用 设置冷两帧 设置暖两帧 切黑潮到下一次准备点击 切黑潮后两帧 点击准备至出发页检测 点击准备至练习编号录入 部署至实战 背包冷两帧 背包暖两帧 最长任务".split()
REFS = [("2b9e511","Skybreak"), ("39487e0","394"), ("2ce317c","px")]


def require(ok, msg):
    if not ok:
        raise ValueError(msg)


def fingerprint(ref):
    return sha256(subprocess.check_output(["git","show",ref+":dist/Skybreak.html"])).hexdigest()


def events(d, practice, speed):
    marks = {r[0]:r for r in d["marks"]}
    require(marks["base"][6]=="low" and marks["home"][4]=="menu" and "resume1" in marks,
            "incomplete native route")
    require(sum(k.startswith("edit") for k in marks)==(3 if speed=="rapid" else 1), speed)
    def hits(k):
        return [e for e in d["events"] if e[0] in ("click","keydown") and e[1]==k]
    def at(k,i=0):
        return hits(k)[i][2]
    def raf(k,i=0):
        return hits(k)[i][5]-at(k,i)
    for k in ("enterGame","mode-raid","start","launchRaid","abandonRun"):
        require(len(hits(k))==1, "missing or duplicate "+k)
    if practice:
        require(len(hits("practice"))==1 and at("practice")<d["scenarioAt"]<=marks["plan"][1],
                "missing practice path")
    out = [marks["base"][1]-at("enterGame"),d["starts"][0][0]-at("settings"),
           raf("settings"),raf("settings",1),at("start")-at("mode-raid"),raf("mode-raid"),
           d["outfitAt"]-at("start"),marks["plan"][1]-at("start"),
           marks["ready"][1]-at("launchRaid"),raf("b"),raf("b",1),
           max((a[1] for a in d["tasks"]),default=0)]
    require(all(math.isfinite(x) and x>=0 for x in out), "bad event clock")
    return out


def first(rows, old, game, archived=False):
    series = {"old":[],"new":[]}
    browsers = set()
    require(len(rows)==6, "first: six records required")
    for i in range(3):
        for side,pin in (("old",old),("new",game)):
            d, = [d for d in rows if (d["idx"],d["version"])==(i,side)]
            require(d["html"]==pin and not d["errors"] and d["quality"]=="auto","first: version or quality")
            times = [d[k] for k in ("tap","click","live","hit","tapStart","clickStart","plan")]
            require(all(math.isfinite(t) and t>0 for t in times) and times==sorted(times),"first: clock")
            values=[d["hit"]-d["tap"],d["plan"]-d["tapStart"],d["plan"]-d["tap"]]
            if not archived:
                require(d["counts"]==[1,1] and d["delay"]==0 and d["pilot"] is False,
                        "first: pilot, delayed test or duplicate click")
                require(d["ready"]>=d["plan"] and math.isfinite(d["ready"]), "first: missing ready")
                browsers.add(d["browser"])
                values.append(d["ready"]-d["tapStart"])
            series[side].append(values)
    require(archived or len(browsers)==1, "first: browser mismatch")
    failed=False
    for name,x,y in zip(["enter→hit","start→DOM","enter→DOM","start→ready"],
                        zip(*series["old"]),zip(*series["new"])):
        slow=all(b>a for a,b in zip(x,y))
        regression=name=="start→DOM" and median(y)>median(x)
        blocked=name!="enter→DOM" and max(y)>=10000
        fail=slow or regression or blocked
        print(name, round(median(x),1), "→", round(median(y),1), "ms", "OPEN" if fail else "")
        failed |= fail
    return int(failed)


def check(folder, game, archived=False):
    seen, browsers, records, bad = set(), set(), [], []
    base=folder/"native"
    for ref,tag in REFS:
        pin=fingerprint(ref)
        for speed in ("raf","rapid"):
            samples=[]
            for side in ("before","after"):
                for i in range(3):
                    path=base/tag/"response"/speed/f"{side}-{i}.json"
                    d=json.loads(path.read_bytes())
                    require(d["html"]==(pin if side=="before" else game),f"wrong HTML: {path}")
                    key=sha256(json.dumps([d["marks"],d["events"],d["frames"]]).encode()).digest()
                    require(key not in seen,f"duplicate event sequence: {path}")
                    seen.add(key)
                    browsers.add(d["browser"])
                    samples.append(events(d,side=="after" or tag=="px",speed))
            for k,values in zip(LABELS,zip(*samples)):
                diff=[b-a for a,b in zip(values,values[3:])]
                slow=min(diff)>0
                if slow or (k not in ("点击准备至练习编号录入",) and max(values[3:])>=10000):
                    bad.append((ref,speed,k))
                records.append([ref,speed,k,*[round(v,1) for v in (*values,*diff)],slow])
    require(len(browsers)==1 and len(records)==72,"browser or count")
    print("36 runs, 72 response rows, open:",bad)
    if archived:
        with (BASE/"response.csv").open(encoding="utf-8-sig") as f:
            orig=list(csv.reader(f))[1:]
        require(orig==[list(map(str,r)) for r in records],"archived raw timing mismatch")
        require(bad==[("2ce317c",s,"进基地") for s in ("raf","rapid")],"unexpected original failures")
        rows=json.loads((BASE/"readiness.json").read_bytes())
    else:
        for r in records:
            print(*r)
        rows=[json.loads((folder/"first-click"/f"{side}-{i}.json").read_bytes())
              for i in range(3) for side in ("old","new")]
    return int(bool(bad)) | first(rows,fingerprint("2ce317c"),game,archived)
