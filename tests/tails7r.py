"""Inspect the actual seven slowest frames per run. Read only, after budget.py."""
from pathlib import Path
import csv
import json
from statistics import median
import sys


def tails(folder):
    # Output order independent of filesystem enumeration. Keep within-pair order.
    yield ["批次","场景","对","侧","总时长序位","含预热帧号","总ms","模拟ms","绘制及等待ms",
           "AI计时ms","绘制次数","三角","在途","存活","声钟","降水","模拟减当次中位ms","绘制及等待减当次中位ms"]
    for file in sorted(folder.glob("*/*-*.json")):
        scene, pair = file.stem.rsplit("-", 1)
        data = json.loads(file.read_text())
        if set(data) != {"before", "after"}:
            raise ValueError(f"incomplete {file}")
        for side, sample in data.items():
            valid = sample["rows"][30:]
            if len(valid) != 120:
                raise ValueError(f"frame count {file}")
            sim = median(row[16] for row in valid)
            render = median(row[17] for row in valid)
            ordered = sorted(enumerate(valid, 31), key=lambda p: p[1][0])
            if ordered[113][1][0] != sample["p95"] or ordered[-1][1][0] != sample["worst"]:
                raise ValueError(f"quantile mismatch {file}")
            for rank, (frame, row) in enumerate(ordered[113:], 114):
                yield [file.parent.name, scene, pair, side, rank, frame, row[0],
                       round(row[16],3), round(row[17],3), row[1], row[3], row[18],
                       row[9], row[12], *(row[19:21] or ["",""]),
                       round(row[16]-sim,3), round(row[17]-render,3)]


if __name__=="__main__":
    with Path(sys.argv[2]).open("x", encoding="utf-8-sig", newline="") as output:
        csv.writer(output, lineterminator="\n").writerows(tails(Path(sys.argv[1])))
