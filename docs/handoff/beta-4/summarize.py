"""Summarise the pinned practice fixtures or compare output from the same grid.
Outputs measurements, not a gameplay sign-off. No third-party dependency.
"""
import argparse
from collections import Counter
from pathlib import Path
import json

BASE = Path(__file__).resolve().parent / "baseline"


def last_second_death(row):
    # Count cases once even if a substitute also died. Alive enemy at task start.
    return any(start[1] == "start" and start[3] > 0
               and any(e[1] == "death" and e[2] == start[2] and 0 <= e[0]-start[0] <= 1000
                       for e in row["marks"]) for start in row["marks"])


def read(folder):
    files = [json.loads((folder / (f+".json")).read_text(encoding="utf-8"))
             for f in ["range", "retake", "rounds"]]
    if len(set(f["html"] for f in files)) != 1:
        raise ValueError("mixed HTML hashes")
    shots, controlled, idle = files
    if len(shots["cases"]) != 5 or controlled["tickMs"] != 10 or idle["idle"] is not True:
        raise ValueError("incomplete or changed fixture")
    cases = controlled["cases"]
    if len(cases) != 96 or len(idle["matches"]) != 8:
        raise ValueError("use the default 96 cases and 8 matches")
    print("HTML", controlled["html"])
    print("range: HP losses", [r["loss"] for r in shots["cases"]])
    print("seconds  A:D  n  near  start  started-with-opponent  died-within-1s  stacked>1s  disarmed")
    for seconds in (35, 10):
        for n in (1, 2, 3):
            for a in (n, 0):
                group = [r for r in cases if r["seconds"] == seconds and r["aliveAtStart"] == [a,n]]
                if len(group) != 8:
                    raise ValueError("missing cases")
                print(seconds, f"{a}:{n}", len(group),
                      sum(any(t[1] == "near" for t in r["marks"]) for r in group),
                      sum(any(t[1] == "start" for t in r["marks"]) for r in group),
                      sum(any(t[1] == "start" and t[3] for t in r["marks"]) for r in group),
                      sum(map(last_second_death, group)), sum(r["stackedMs"] > 1000 for r in group),
                      sum(r["why"] == 4 for r in group))
    r = [x for match in idle["matches"] for x in match["rows"]]
    if any(not m["rows"] or not m["result"] for m in idle["matches"]):
        raise ValueError("unfinished match")
    plants = [x for x in r if x["atPlant"] is not None]
    print("idle rounds", len(r), "verdict", sorted(Counter(x["result"][2] for x in r).items()))
    print("plants", len(plants), "both AI sides alive", sum(all(x["atPlant"]) for x in plants),
          "no defender AI", sum(x["atPlant"][1] == 0 for x in plants))
    print("idle player starts with device", sum(x["carrier"] == 0 for x in r))
    print("empty successes / 48", sum(x["why"] == 4 and x["aliveAtStart"][0] == 0 for x in cases))
    print("empty short multi stacked > 1s / 16",
          sum(x["seconds"] == 10 and x["aliveAtStart"] in ([0,2],[0,3])
              and x["stackedMs"] > 1000 for x in cases))
    print("short 1v1 task deaths within 1s / 8",
          sum(x["seconds"] == 10 and x["aliveAtStart"] == [1,1] and last_second_death(x) for x in cases))
    print("contested disarms / 48", sum(x["why"] == 4 and x["aliveAtStart"][0] > 0 for x in cases))
    return ([(x["seed"], x["site"], x["seconds"], x["attackingSide"], x["aliveAtStart"], x["initial"])
             for x in cases], [m["seed"] for m in idle["matches"]], [s["label"] for s in shots["cases"]])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", nargs="?", type=Path)
    args = parser.parse_args()
    reference = read(BASE)
    if args.folder and reference != read(args.folder):
        raise SystemExit("Different starts, seeds or case order. Diagnose before comparing.")
