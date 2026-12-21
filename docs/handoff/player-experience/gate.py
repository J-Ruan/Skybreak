"""Run from the game repository root. No historical report is modified.
0 clean for the chosen checks, 1 open/failed, 2 missing or inconsistent data.
"""
import argparse
import csv
from hashlib import sha256
import importlib.util
import json
from pathlib import Path
import subprocess
import sys
import tempfile

HERE = Path(__file__).resolve().parent
ROOT = Path("docs/handoff")
OLD = ROOT / "beta-7-final"
REPORT = Path("docs/reports/player-experience")
ORIGINAL = Path("docs/reports/beta-7-final")
GAME = Path("dist/Skybreak.html")
BASE = "6b98ca07873b25f1b2404b73d60994e226ab52dc"
PINS = {
    ROOT/"beta-7/checklist.csv": "add845a8514f8aeb0939e3d4c9f5a4562691507fe51f605c2fccd054f40db5c6",
    ROOT/"beta-7-revision/checklist.csv": "31a8cc854c612e27e5a23ff21a81f6e6fe308b00e19d2466075ed459ef714ea8",
    OLD/"checklist.csv": "370e95f135d8635ad03b9b9235a170f717b444897195065f1eac61c0bd2e7d4b",
    OLD/"tables.py": "984c4aa4023569f0ca6df3cb49a5ffb58f8a1f9fe32bd600e8028768b5a27ed6",
    OLD/"budget38.py": "c345a137788b40b90f632aec2f0808d15069bd8ec8a21b9d1cc6922798f6f0d3",
    Path("tests/recount7f.py"): "7bea5daa33aee72db6deafdd4df1dd8df8668e833cde1488f84563b88fff4a9b",
    HERE/"checklist.csv": "18452d6ba6eed3bb6a0ca2874eeecc930fa128d5f6d3992b98840ae13759a4b9",
}


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def git(*args):
    return subprocess.check_output(["git", *args])


def budget(folder):
    """Compare the two independent algorithms on committed or staged raw data."""
    cost = folder / "matrix/cost"
    run = subprocess.run([sys.executable, OLD/"budget38.py", cost, GAME],
                         stdout=subprocess.PIPE)
    require(run.returncode in (0, 1) and run.stdout == (folder/"final.csv").read_bytes(),
            "budget38 output is invalid or differs from final.csv")
    with tempfile.TemporaryDirectory() as tmp:
        out = Path(tmp)/"recount.json"
        other = subprocess.run([sys.executable, "tests/recount7f.py", folder, out])
        require(other.returncode == run.returncode and out.is_file(), "inconsistent recount")
        data = json.loads(out.read_bytes())
    require(data["game"] == digest(GAME) and bool(data["failed"]) == bool(run.returncode),
            "game or verdict mismatch")
    if folder == ORIGINAL:
        require(run.returncode == 1 and run.stdout == (HERE/"baseline/budget.csv").read_bytes(),
                "expected the five original overruns")
        print("original negative control reproduced (expected exit 1)")
    return run.returncode


def usability(path):
    with path.open(encoding="utf-8-sig", newline="") as f:
        rows = list(csv.reader(f, strict=True))
    template = (HERE/"blind.csv").read_text(encoding="utf-8-sig").strip().split(",")
    require(rows and rows[0] == template, "blind.csv columns")
    modes = {"黑潮撤离", "团队竞技", "经典五波"}
    ids, seen = set(), set()
    hits, risks = 0, 0
    game = digest(GAME)
    for r in rows[1:]:
        require(len(r) == len(template) and all(x.strip() for x in r), "incomplete blind record")
        user, sha, device, mode, first, ms, *answers = r
        require(sha == game and user.strip() not in ids and mode in modes, "blind identity/game/target")
        require(first in modes | {"其他", "未操作"}, "first action")
        require(ms == "-" if first == "未操作" else ms.isascii() and ms.isdigit(), "time")
        ids.add(user.strip())
        seen.add(mode)
        hits += first == mode and int(ms) <= 5000
        flags = answers[1::2]
        require(len(flags) == 3 and set(flags) <= {"通过", "失败"}, "risk grading")
        risks += flags.count("通过")
    n = len(ids)
    print("first action", hits, "/", n, "risk cases", risks, "/", 3*n)
    return int(n < 5 or seen != modes or hits*5 < n*4 or risks != 3*n)


def sheets(action):
    spec = importlib.util.spec_from_file_location("b7f_tables", OLD/"tables.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    module.REPORT = REPORT
    module.SETS += (("player-experience", "UX", 44, 7),)
    require(digest(ROOT/"player-experience/checklist.csv") == PINS[HERE/"checklist.csv"],
            "install the unmodified brief under docs/handoff/player-experience")
    if action == "init":
        return module.main(action)
    git("diff", "--exit-code", "--quiet", BASE, "HEAD", "--", str(ORIGINAL))
    git("diff", "--exit-code", "--quiet", "HEAD", "--", str(REPORT), "dist")
    require(not git("ls-files", "--others", "--", str(REPORT)), "untracked report files")
    rc = module.main("check")
    final = digest(GAME)
    require(final != (HERE/"baseline/game.sha256").read_text().split()[0], "unchanged baseline HTML")
    for _, name, _, n in module.SETS:
        for r in module.read(REPORT/(name+".csv"))[1:]:
            require(r[n] != "不适用", "open items must stay explicit: "+r[0])
            if name == "UX" and r[0] not in ("UX-01", "UX-02", "UX-03"):
                require(r[n+4] == final, "wrong final HTML: "+r[0])
    return rc


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("action", choices=("before", "init", "budget", "people", "check"))
    args = p.parse_args()
    git("merge-base", "--is-ancestor", BASE, "HEAD")
    for path, value in PINS.items():
        require(digest(path) == value, "unexpected version of "+str(path))
    if args.action == "before":
        return budget(ORIGINAL)
    if args.action == "init":
        return sheets("init")
    if args.action == "budget":
        return budget(REPORT)
    if args.action == "people":
        return usability(REPORT/"blind.csv")
    rc = sheets("check")
    rc |= budget(REPORT)
    rc |= usability(REPORT/"blind.csv")
    print("OPEN" if rc else "automated checks clean, manual review required")
    return rc


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (ValueError, OSError, csv.Error, IndexError, KeyError, subprocess.CalledProcessError) as e:
        print("INVALID:", e, file=sys.stderr)
        sys.exit(2)
