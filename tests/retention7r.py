"""Verify the sampled weak references, and export per-type changes without heap dumps."""
import csv
import hashlib
import json
from pathlib import Path
import sys


def inspect(folder, game):
    yield ["组别", "返厅次数", "堆B", "编译代码B", "堆减代码B", "后备存储B", "DOM", "监听器",
           "音频节点", "缓冲数", "纹理", "几何", "程序", "池容量", "样本指向模型数", "池外",
           "采样弱引用条目", "WeakRef对象", "WeakRef自身B", "长帧记录数", "长帧记录自身B", "原生分类自身B"]
    for name in ["on1","off1","on2","off2","plain","edit"]:
        doc = json.loads((folder/name/"heap.json").read_bytes())
        assert doc["html"] == game and doc["audio"] == (not name.startswith("off"))
        assert doc.get("editor",False) == (name == "edit")
        assert len(doc["rows"]) == (90 if "editor" in doc else 60)
        for i,row in enumerate(doc["rows"],1):
            h = row["home"]
            mixer,ref = h["mixer"],row["retained"]
            assert i == row["cycle"] and h["state"] == "menu" and not h["errors"]
            assert not any(mixer[key] for key in ["live","radio","paths","pending","queued"])
            assert not h["commands"] and not h["live"]
            assert ref["outside"] == 0 and ref["unique"] <= ref["pool"]
            assert not any(v for k,v in ref.items() if k not in {"unique","pool","outside","model"}), (name,i,ref)
            if "heap" not in row:
                continue
            census = row["heap"]
            used,code = row["memory"]["usedSize"],census["code"][1]
            yield [name,i,used,code,used-code,row["memory"]["backingStorageSize"],
                   row["dom"]["nodes"],row["dom"]["jsEventListeners"],h["audio"],mixer.get("buffers"),
                   h["textures"],h["geo"],h["programs"],ref["pool"],ref["unique"],ref["outside"],
                   len(ref.get("model",[])), *census.get("object WeakRef",[0,0]),
                   *census.get("native PerformanceLongAnimationFrameTiming",[0,0]),
                   census.get("native",[0,0])[1]]


if __name__=="__main__":
    digest = hashlib.sha256(Path("dist/Skybreak.html").read_bytes()).hexdigest()
    rows = list(inspect(Path(sys.argv[1]), digest))
    with open(sys.argv[2],"x",encoding="utf-8-sig",newline="") as file:
        csv.writer(file,lineterminator="\n").writerows(rows)
