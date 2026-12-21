"""Create or check 74 + 28 + 32 result sheets from a review checkout.
Status 0 = structurally valid and all marked passed, 1 = open findings,
2 = malformed or incomplete. This is not a semantic or release audit.
"""
import argparse
import csv
import hashlib
from functools import lru_cache
from pathlib import Path
import re
import subprocess
import sys
from collections import Counter

ROOT = Path("docs/handoff")
REPORT = Path("docs/reports/beta-7-final")
SETS = (("beta-7", "B7", 74, 6), ("beta-7-revision", "B7R", 28, 7),
        ("beta-7-final", "B7F", 32, 7))
GAME = "dist/Skybreak.html"
TAIL = "状态 结果或缺口 设备及环境 游戏提交 HTML_SHA256 证据路径 未完项责任及复验".split()


def read(path):
    with path.open(encoding="utf-8-sig", newline="") as f:
        return list(csv.reader(f, strict=True))


def columns(folder, prefix, count, n):
    src = read(ROOT / folder / "checklist.csv")
    if [r[0] for r in src[1:]] != [f"{prefix}-{i:02}" for i in range(1, count+1)]:
        raise ValueError(f"wrong source IDs: {folder}")
    return [src[0][:n]+TAIL] + [r[:n]+["待补验"]+[""]*6 for r in src[1:]]


def git(*args):
    return subprocess.check_output(["git", *args])


@lru_cache(None)
def version(commit):
    if not re.fullmatch("[0-9a-f]{40}", commit):
        raise ValueError("expected full lowercase game commit")
    git("merge-base", "--is-ancestor", commit, "HEAD")
    return hashlib.sha256(git("show", commit+":"+GAME)).hexdigest()


def check(row, n, final_sha, tracked):
    state, result, device, commit, sha, paths, follow = row[n:]
    if state not in {"通过", "失败", "待补验", "不适用"}:
        raise ValueError("unknown state")
    if not result.strip() or not device.strip() or not paths.strip():
        raise ValueError("missing result, platform or evidence")
    if state != "通过" and follow.strip() in {"", "-", "—"}:
        raise ValueError("explain the open item and assign follow-up")
    if version(commit) != sha:
        raise ValueError("HTML_SHA256 differs from Git")
    if row[0].startswith("B7F-") and row[0] not in ("B7F-01", "B7F-02") and sha != final_sha:
        raise ValueError("wrong final game")
    for path in paths.split("；"):
        f = REPORT / path
        if f.as_posix() not in tracked or not f.is_file() or f.is_symlink() or not f.stat().st_size:
            raise ValueError(f"uncommitted, missing or empty evidence: {path}")
        if not f.resolve().is_relative_to(REPORT.resolve()):
            raise ValueError("outside report")


def main(action):
    if action == "init":
        REPORT.mkdir(parents=True, exist_ok=True)
        if any((REPORT / (k+".csv")).exists() for _, k, _, _ in SETS):
            raise ValueError("refusing to overwrite existing sheets")
        for folder, key, count, n in SETS:
            with (REPORT / (key+".csv")).open("x", encoding="utf-8-sig", newline="") as f:
                csv.writer(f, lineterminator="\n").writerows(columns(folder, key, count, n))
        return 0
    git("diff", "--quiet", "HEAD", "--", str(REPORT), GAME)
    tracked = set(git("ls-tree", "-rz", "--name-only", "HEAD", str(REPORT)).decode().split("\0"))
    final_sha = hashlib.sha256(Path(GAME).read_bytes()).hexdigest()
    counts = Counter()
    for folder, key, count, n in SETS:
        expected = columns(folder, key, count, n)
        path = REPORT / (key+".csv")
        actual = read(path)
        if (str(path) not in tracked or len(actual) != count+1 or actual[0] != expected[0]):
            raise ValueError(f"uncommitted sheet, wrong header or count: {key}")
        for row, spec in zip(actual[1:], expected[1:]):
            if len(row) != n+7 or row[:n] != spec[:n]:
                raise ValueError(f"{spec[0]}: changed requirement, order or column count")
            try:
                check(row, n, final_sha, tracked)
            except (ValueError, subprocess.CalledProcessError) as exc:
                raise ValueError(f"{spec[0]}: {exc}") from exc
            counts[row[n]] += 1
    print(dict(counts))
    return int(counts["通过"] != sum(s[2] for s in SETS))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("action", choices=["init", "check"])
    try:
        sys.exit(main(p.parse_args().action))
    except (ValueError, csv.Error, OSError, IndexError, subprocess.CalledProcessError) as exc:
        p.error(str(exc))
