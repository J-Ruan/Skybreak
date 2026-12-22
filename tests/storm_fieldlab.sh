#!/bin/bash
# Distinct investigation only. Never overwrite the scored install or the saved originals.
set -eu
R=docs/reports/afterstorm
T=$(realpath "$1")
L=$R/isolation
DIR="$T/flightdeck"
G="$DIR/dist/Skybreak.html"
test ! -e "$DIR"
bash tests/storm_run.sh lab-build isolation '复建四项隔离修订，不更新被冻结的文件' python tests/storm_lab.py "$DIR" random/atlas.patch isolation/tangent.patch isolation/fit.patch isolation/wind.patch
cp "$DIR/lab.json" "$L/components.json"
export STORM_PROBE="$G"
measure(){
 local k=$1 scope=$2 reason=$3 rc=0;shift 3
 bash tests/storm_run.sh "$k" "$scope" "$reason" "$@" || rc=$?
 echo "$scope/$k $rc"|tee -a "$L/observations"
}
measure dial control '新机位与旋翼盘包络，试验版两个气象和三枪灯带' env STORM_COMPACT=1 python tests/storm_lighting.py "$L/wind" "$G" 1600x900
measure match control '旧侧五路全复用，单独重采隔离后的新侧并逐帧精确比较' python tests/storm_readbacks.py "$T/download.html" "$G" "$L/replay"
measure signal isolation '拆分首击音频解锁、触控分发和绘制，不计分' python tests/storm_trace.py dist/Skybreak.html "$G"
git diff --exit-code 32820bd3 HEAD -- src assets build.py dist
