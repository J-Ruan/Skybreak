"""Run from review + the brief. 0 scoped checks clean, 1 open, 2 invalid."""
import argparse
import csv
from hashlib import sha256
import importlib.util
import json
from pathlib import Path
import shutil
import subprocess
import sys
import response

HERE = Path(__file__).resolve().parent
PIN = "197d790b6ee67ea5afeda2ba804a344058275cdb"
HANDOFF = Path("docs/handoff/afterstorm")
PREVIOUS = HANDOFF.parent / "player-experience-revision"
REPORT = Path("docs/reports/afterstorm")
HISTORY = REPORT.parent / "player-experience-revision"
ART = ("afterstorm","ART",18,7)
require = response.require


def module(name, file):
    spec=importlib.util.spec_from_file_location(name,file)
    obj=importlib.util.module_from_spec(spec)
    spec.loader.exec_module(obj)
    return obj


def baseline(ux,prev,game):
    require(game==response.fingerprint(PIN),"use the pinned game in a clean checkout")
    ux.git("diff","--quiet",PIN,"--","src","assets","build.py","dist")
    require((HISTORY/"final.csv").read_bytes()==(HERE/"baseline/budget.csv").read_bytes(),"changed matrix")
    require(prev.main("check")==1,"expected open prior gate")
    require(response.check(HISTORY,game,True)==1,"expected slower first action")
    print("Reference only: 6 frame overruns, native entry and first click OPEN")
    return 1


def visuals(art):
    source=art.read(HERE/"visual.csv")
    actual=art.read(REPORT/"visual.csv")
    require(len(actual)==len(source)==8 and actual[0]==source[0],"seven visual pages required")
    tracked=set(subprocess.check_output(["git","ls-tree","-rz","--name-only","HEAD",str(REPORT)]).decode().split("\0"))
    incomplete=False
    for row,original in zip(actual[1:],source[1:]):
        require(len(row)==11 and row[:3]==original[:3],"visual page mismatch")
        require(all(x in {"通过","失败","待补验"} for x in row[3:8]) and row[8].strip(),"grade all five axes and document deviations")
        require(not row[10].strip(),"leave independent review blank")
        for rel in row[9].split("；"):
            f=REPORT/rel
            require(f.as_posix() in tracked and f.is_file() and not f.is_symlink()
                    and f.resolve().is_relative_to(REPORT.resolve()) and f.stat().st_size, "missing visual evidence: "+rel)
        incomplete |= row[3:8]!=["通过"]*5
    print("7 pages x 5 criteria", "OPEN" if incomplete else "developer self-check clean")
    return int(incomplete)


def main(action):
    require(sys.flags.optimize==0,"disable Python optimization")
    gate=PREVIOUS/"gate.py"
    require(sha256(gate.read_bytes()).hexdigest()=="aee9ba4367a3b53cdb3f1a46eb0853c738cc70a3524225c8dbb9260d6ddabd17","changed revision gate")
    prev=module("revision_gate",gate)
    ux=prev.legacy()
    ux.git("merge-base","--is-ancestor",PIN,"HEAD")
    ux.git("diff","--quiet",PIN,"HEAD","--",str(PREVIOUS),str(HISTORY))
    ux.git("diff","--quiet","HEAD","--",str(PREVIOUS),str(HISTORY))
    game=ux.digest(ux.GAME)
    if action=="before":
        return baseline(ux,prev,game)
    require(HERE==HANDOFF.resolve(),"use merged handoff at repo root")
    require(ux.digest(HERE/"blind.csv")==ux.digest(PREVIOUS/"blind.csv"),"blind template")
    ux.REPORT=REPORT
    art=module("art_tables",Path("docs/handoff/beta-7-final/tables.py"))
    art.REPORT=REPORT
    art.SETS=(ART,)
    if action=="init":
        files=["B7","B7R","B7F","UX","ART","blind","visual"]
        require(not any((REPORT/(n+".csv")).exists() for n in files),"existing sheets: continue, do not reinitialize")
        require(ux.sheets("init")==0 and art.main("init")==0,"template error")
        shutil.copyfile(HERE/"blind.csv",REPORT/"blind.csv")
        shutil.copyfile(HERE/"visual.csv",REPORT/"visual.csv")
        return 0
    require(game!=response.fingerprint(PIN),"unchanged game, use before")
    def ui():
        return prev.ui(json.loads((REPORT/"probe/probe.json").read_bytes()),game)
    parts={"ui":ui,"people":lambda:ux.usability(REPORT/"blind.csv"),
           "budget":lambda:ux.budget(REPORT),"response":lambda:response.check(REPORT,game)}
    if action in parts:
        return parts[action]()
    ux.git("diff","--quiet","HEAD","--","src","assets","build.py","dist",str(HANDOFF))
    require(not ux.git("ls-files","--others","--exclude-standard","--","src","assets","dist"),"untracked inputs")
    require(ux.git("ls-files","--error-unmatch",str(REPORT/"probe/probe.json")),"untracked probe")
    out=ux.sheets("check") | art.main("check") | visuals(art)
    for row in art.read(REPORT/"ART.csv")[1:]:
        require(row[7]!="不适用" and row[11]==game,"wrong ART status or hash: "+row[0])
    for name,run in parts.items():
        print(name,flush=True)
        out |= run()
    print("OPEN" if out else "Machine checks clean. Human review required.")
    return out


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("action",choices=["before","init","ui","people","budget","response","check"])
    try:
        sys.exit(main(p.parse_args().action))
    except (AssertionError,ValueError,OSError,IndexError,KeyError,TypeError,csv.Error,subprocess.CalledProcessError) as err:
        print("INVALID:",err,file=sys.stderr)
        sys.exit(2)
