#!/bin/bash
# One directory per immutable release. The original gates decide failures.
# No previous controller writes to its historical report directory.
set -eu
T=$(realpath "$1")
GAME=$2
G=dist/Skybreak.html
R=docs/reports/afterstorm
D=docs/handoff/afterstorm
F=docs/handoff/beta-7-final
M=$R/matrix
export OPENBLAS_NUM_THREADS=1 CPUSET=0-3 PYTHONDONTWRITEBYTECODE=1
test "$(git rev-parse "$GAME")" = "$GAME"
git diff --exit-code "$GAME" -- src assets dist build.py
git show "$GAME:dist/Skybreak.html" |cmp - "$G"
test ! -e "$R/final.csv"
test ! -e "$M"
test ! -e "$R/status"
mkdir -p "$R/logs"
for ref in db843c7:b4 987162c:b5 3cde495:b6 39487e0:394 2b9e511:Skybreak 2ce317c:px 11b3e82:download;do
 dest="$T/${ref#*:}.html"
 if test ! -f "$dest";then git show "${ref%:*}:dist/Skybreak.html">"$dest";fi
 git show "${ref%:*}:dist/Skybreak.html"|cmp - "$dest"
done
{
 echo "$GAME";date -u;uname -sm;chromium --version;python --version;lscpu;taskset -cp $$;cat /sys/fs/cgroup/cpu.max
 sha256sum "$T"/{b4,b5,b6,394,Skybreak,px,download}.html "$G"
 git ls-files -co --exclude-standard tests docs/handoff/afterstorm |grep -E '\.(py|js|sh|html)$|^tests/storm_browser/chromium$'|sort|xargs sha256sum
} >"$R/host.txt"
run(){
 local tag="$1" rc=0;shift
 git diff --exit-code "$GAME" -- src assets dist build.py
 { date -u;echo "$tag";cat /sys/fs/cgroup/cpu.stat; } >>"$R/times.txt"
 bash tests/storm_run.sh "$tag" logs "冻结版，首次采集或独立复算" "$@" || rc=$?
 echo "$tag $rc"|tee -a "$R/status"
 if [[ $rc -gt 1 && $tag =~ ^(matrix|complete|budget)$ ]];then exit "$rc";fi
}
run matrix bash tests/matrix7r.sh "$T" "$M" "$G"
cat "$M/status"
run complete bash "$F/complete38.sh" "$T" "$M" "$G"
run budget bash -c 'python "$1/budget38.py" "$2/cost" "$3" > "$4/final.csv"' _ "$F" "$M" "$G" "$R"
run independent bash -c 'python docs/handoff/beta-7-revision/budget.py "$1/cost" "$2" > "$3/independent.csv"' _ "$M" "$G" "$R"
run compare cmp "$R/final.csv" "$R/independent.csv"
if test -e "$M/budget.log";then cp "$M/budget.log" "$M/budget.txt";fi
run gate-budget python -B "$D/gate.py" budget
for ref in 394 Skybreak px;do
 for path in raf rapid;do
  opts=()
  if [[ $path == rapid ]];then opts+=(--rapid);fi
  run "$ref-$path" python tests/revision_response.py "$R/native/$ref/response/$path" "$T/$ref.html" "$G" "${opts[@]}"
 done
 run "$ref-stats" python tests/extract7f.py "$R/native/$ref" "$R/native/$ref/table" native
done
run tap python "$D/startup.py" "$T/px.html" "$G" "$R/first-click"
run gate-response python -B "$D/gate.py" response
run trace python tests/revision_response.py "$R/native/trace" "$T/px.html" "$G" --trace --rapid --pilot
run free python tests/revision_response.py "$R/native/free" "$T/px.html" "$G" --free --trace
run probe python docs/handoff/player-experience-revision/probe.py "$G" "$R/probe"
run gate-ui python -B "$D/gate.py" ui
run edges python tests/revision_edges.py "$R/edges"
run upgrade python tests/revision_ledger.py "$R/upgrade" "$T/download.html"
run first python tests/experience_first.py "$R/first"
run risk python tests/experience_risk.py "$R/risk"
run stock python tests/experience_batch.py "$R/stock"
for size in 320x568 360x800 390x844 568x320 844x390 768x1024 1280x720 1366x768 1920x1080;do
 run "touch-$size" python tests/experience_paths.py "$R/paths/$size" "$size" touch "$G"
done
for kind in mouse keyboard;do run "$kind" python tests/experience_paths.py "$R/$kind" 1366x768 "$kind" "$G";done
run heap-run bash tests/replay7r.sh "$T" "$R/heap" heap
run bounded python tests/bounded7r.py "$R/bounded" on "$G" edit
run fireheap python tests/fireheap7r.py "$R/fireheap" on "$G"
for name in plain edit;do run "$name" python tests/revision_endurance.py "$R/$name" on "$G" "$name" 360;done
run suite-run bash tests/storm_serial.sh tests/regression7.sh "$R/suite"
run ui-run bash tests/storm_serial.sh tests/replay7r.sh "$T" "$R/ui" ui
run pixel python tests/storm_pixels.py "$T/download.html" "$G" "$R/pixels"
git diff --exit-code "$GAME" -- src assets dist build.py
date -u
