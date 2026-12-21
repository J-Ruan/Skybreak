#!/usr/bin/env bash
# Run against a committed build with nothing else using the GPU/CPU.
set -euo pipefail
T=$1
V=docs/reports/player-experience
D=docs/handoff/beta-7-final
G=dist/Skybreak.html
M=$V/matrix
export CPUSET=${CPUSET:-0-3} OPENBLAS_NUM_THREADS=1
test ! -e "$M" && test ! -e "$V/final.csv" && test ! -e "$V/status" || exit 2
git diff --exit-code HEAD -- src assets build.py dist
git show db843c7:dist/Skybreak.html >"$T/b4.html"
git show 987162c:dist/Skybreak.html >"$T/b5.html"
git show 3cde495:dist/Skybreak.html >"$T/b6.html"
git show 39487e0:dist/Skybreak.html >"$T/394.html"
git show 2b9e511:dist/Skybreak.html|cmp - "$T/Skybreak.html"
log(){
 date -u
 cat /sys/fs/cgroup/cpu.stat
 for f in /sys/class/thermal/thermal_zone*/temp; do if [[ -r $f ]]; then cat "$f";else echo "thermal sensor unavailable";fi;done
}
run(){
 local tag=$1 rc=0;shift
 { log;printf '%q ' "$@";echo; } >>"$V/times.txt"
 "$@" >"$V/$tag.txt" 2>&1||rc=$?
 echo "$tag $rc"|tee -a "$V/status"
 log >>"$V/times.txt"
}
{
 git rev-parse HEAD
 uname -a
 chromium --version
 lscpu
 taskset -cp $$
 cat /sys/fs/cgroup/cpu.max
 echo "CPUSET $CPUSET"
 sha256sum "$G" "$T"/{b4,b5,b6,Skybreak}.html
} >"$V/host.txt"
(cd dist && sha256sum -c SHA256SUMS)
run gate bash tests/matrix7r.sh "$T" "$M" "$G"
run complete38 bash "$D/complete38.sh" "$T" "$M" "$G"
rc=0;python "$D/budget38.py" "$M/cost" "$G" >"$V/final.csv" 2>"$V/budget.txt"||rc=$?
echo "budget $rc"|tee -a "$V/status"
rc=0;python docs/handoff/beta-7-revision/budget.py "$M/cost" "$G" >"$V/independent.csv" 2>"$V/independent.txt"||rc=$?
echo "shared $rc"|tee -a "$V/status"
rc=0;cmp "$V/final.csv" "$V/independent.csv"||rc=$?
echo "compare $rc"|tee -a "$V/status"
if [[ -f "$M/budget.log" ]];then cp "$M/budget.log" "$M/budget.txt";fi
run gate-budget python docs/handoff/player-experience/gate.py budget
for b in 394 Skybreak;do
  for speed in raf rapid;do
    a=();if [[ $speed == rapid ]];then a+=(--rapid);fi
    run "$b-$speed" taskset -c "$CPUSET" python tests/experience_response.py "$V/native/$b/response/$speed" "$T/$b.html" "$G" "${a[@]}"
  done
  run "$b-stats" python tests/extract7f.py "$V/native/$b" "$V/native/$b/table" native
done
run trace taskset -c "$CPUSET" python tests/experience_response.py "$V/native/trace" "$T/Skybreak.html" "$G" --trace --rapid --pilot
run free taskset -c "$CPUSET" python tests/experience_response.py "$V/native/free" "$T/Skybreak.html" "$G" --free --trace
run heap-run bash tests/replay7r.sh "$T" "$V/heap" heap
run bounded python tests/bounded7r.py "$V/bounded" on "$G" edit
run fireheap python tests/fireheap7r.py "$V/fireheap" on "$G"
for name in plain edit;do run "$name" python tests/endurance7f.py "$V/$name" on "$G" "$name" 300;done
run suite-run bash tests/regression7.sh "$V/suite"
run ui-run bash tests/replay7r.sh "$T" "$V/ui" ui
(cd dist && sha256sum -c SHA256SUMS)
log >>"$V/times.txt"
