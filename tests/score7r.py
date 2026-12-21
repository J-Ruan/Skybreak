"""Aggregate a completed anonymous 54-trial sheet. Never populate answers."""
import argparse
from collections import Counter
import csv
from hashlib import sha256
import json
from pathlib import Path


def read_csv(path):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.reader(stream))[1:]


def score(folder, form, game):
    ref = read_csv(folder / "listening.csv")
    key = read_csv(folder / "key.csv")
    responses = read_csv(form)
    digest = sha256(game.read_bytes()).hexdigest()
    groups = {"左右": 10, "距离": 9, "门状态": 10, "四枪": 9, "同刻两侧": None}
    if not len(ref) == len(key) == len(responses) == 54:
        raise ValueError("缺少试次，请按原始顺序提交一位听者一组完整答卷")
    runs = set()
    matrices = {k: {} for k in groups}
    for i, (row, expected, truth) in enumerate(zip(responses, ref, key), 1):
        if (len(row) != len(expected) or row[:3] != expected[:3] or row[2] != digest
                or row[5] != expected[5] or truth[0] != str(i)):
            raise ValueError(f"第 {i} 行版本、题序、片段或列数有误")
        group, listener, gear, guess, confidence = (row[j].strip() for j in (1, 3, 4, 6, 7))
        if not listener or not gear or not guess or confidence not in ("1","2","3","4","5"):
            raise ValueError(f"第 {i} 行缺匿名编号、设备、回答或有效把握度")
        runs.add((listener, gear))
        matrices[group].setdefault(truth[1], Counter())[guess] += 1
    if len(runs) != 1:
        raise ValueError("不同听者或不同输出设备请分表记录")
    report = {"html": digest, "sheet": sha256(form.read_bytes()).hexdigest(), "groups": {}}
    for name, threshold in groups.items():
        matrix = matrices[name]
        n = sum(sum(row.values()) for row in matrix.values())
        if n != (6 if threshold is None else 12):
            raise ValueError("分组试次数不符")
        if any(set(row) - set(matrix) - {"听不清"} for row in matrix.values()):
            raise ValueError(f"{name} 组含非选项回答")
        hits = sum(counts[answer] for answer, counts in matrix.items())
        report["groups"][name] = dict(matrix=matrix, total=n, hits=hits,
            unclear=sum(row["听不清"] for row in matrix.values()), target=threshold,
            met=hits >= threshold if threshold is not None else None)
    return report


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("folder", type=Path)
    ap.add_argument("form", type=Path)
    ap.add_argument("--game", type=Path, default=Path("dist/Skybreak.html"))
    args = ap.parse_args()
    try:
        print(json.dumps(score(args.folder, args.form, args.game), ensure_ascii=False, indent=2))
    except (ValueError, KeyError, OSError, IndexError) as exc:
        ap.error(str(exc))
