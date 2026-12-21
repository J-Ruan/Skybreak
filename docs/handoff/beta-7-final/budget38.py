"""Validate all 38 named timing groups, including extra confirmations.
Run at review checkout root. Outputs the original budget.py CSV unchanged.
Exit 0 = within budget, 1 = measured overrun, 2 = invalid or missing data.
"""
import argparse
import csv
import hashlib
import io
import json
from pathlib import Path
import subprocess
import sys

HERE = Path(__file__).resolve().parent
BUDGET = Path("docs/handoff/beta-7-revision/budget.py")
ORIGINAL = "3eb95849cd0f8568933344a61e09dbdc91839543088df2abf1de75bd494234e2"


def check(cost, game):
    if hashlib.sha256(BUDGET.read_bytes()).hexdigest() != ORIGINAL:
        raise ValueError("restore the pinned B7R budget.py")
    with (HERE / "baseline/performance.csv").open(encoding="utf-8-sig") as f:
        required = {tuple(row[:2]) for row in list(csv.reader(f))[1:]}
    if len(required) != 38:
        raise ValueError("reference matrix damaged")
    proc = subprocess.run([sys.executable, BUDGET, cost, game], stdout=subprocess.PIPE)
    if proc.returncode not in (0, 1):
        raise ValueError("B7R check incomplete")
    rows = list(csv.reader(io.StringIO(proc.stdout.decode("utf8"))))[1:]
    present = {tuple(row[:2]) for row in rows}
    if required - present:
        raise ValueError(f"missing confirmations: {sorted(required-present)}")
    sequences, hosts = set(), set()
    for group, scene in sorted(present):
        for i in range(3):
            raw = json.loads((cost / group / f"{scene}-{i}.json").read_bytes())
            for tag in ("before", "after"):
                side = raw[tag]
                hosts.add((side["browser"], side["renderer"]))
                digest = hashlib.sha256(json.dumps(side["rows"]).encode()).digest()
                if digest in sequences:
                    raise ValueError(f"reused frame series: {group}/{scene}-{i} {tag}")
                sequences.add(digest)
    if len(hosts) != 1:
        raise ValueError("browser or renderer changed between groups")
    print(len(present), "groups,", len(sequences), "distinct series", file=sys.stderr)
    sys.stdout.buffer.write(proc.stdout)
    return proc.returncode


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cost", type=Path)
    parser.add_argument("game", type=Path)
    args = parser.parse_args()
    try:
        sys.exit(check(args.cost, args.game))
    except (ValueError, KeyError, IndexError, TypeError, OSError) as exc:
        parser.error(str(exc))
