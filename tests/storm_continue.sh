#!/usr/bin/env bash
# Checkpoint after a crashed renderer in the second opening pair.
# The original full.txt, cost/b6-on.txt, status, budget.log and opening-0
# remain untouched. Only new child jobs get a new output file.
set -euo pipefail
T=$(realpath "$1")
GAME=$2
G=dist/Skybreak.html
R=docs/reports/afterstorm
D=docs/handoff/afterstorm
F=docs/handoff/beta-7-final
M=$R/matrix
V=$M/cost
export GIT_CONFIG_COUNT=2 GIT_CONFIG_KEY_0=core.preloadindex GIT_CONFIG_VALUE_0=false GIT_CONFIG_KEY_1=index.threads GIT_CONFIG_VALUE_1=1
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1 CPUSET=0-3 PYTHONDONTWRITEBYTECODE=1
git diff --exit-code "$GAME" -- src assets dist build.py
sha256sum -c "$M/inputs"
test ! -e "$R/final.csv"
test -s "$V/b6-on/opening-0.json"
test ! -e "$V/b6-on/opening-1.json"
test ! -e "$V/b6-on/opening-2.json"
test ! -e "$R/resume"
mkdir "$R/resume"
job(){
 local key=$1 rc=0;shift
 bash tests/storm_run.sh "$key" resume '原驱动只接续缺项，首对与崩溃日志保留' "$@" || rc=$?
 echo "$key $rc"|tee -a "$R/resume/status"
 if [[ $key == *-summary ]];then test "$rc" -le 1;else test "$rc" = 0;fi
}
sha256sum "$V"/*/*.json > "$R/resume/prior.sha256"
job b6-remain python tests/cost6.py "$T/b6.html" "$G" "$V/b6-on" --supplement --confirm opening
job b6-town-raid python tests/cost6.py "$T/b6.html" "$G" "$V/b6-on" --confirm town raid
job live python tests/cost6.py "$G" "$G" "$V/switch" --confirm --switch opening town raid
job old python tests/cost5.py "$T/b4.html" "$G" "$V/debt-check" --confirm opening
job live-check python tests/cost6.py "$G" "$G" "$V/switch-check" --confirm --switch town raid
for group in b6-on switch debt-check switch-check;do
 base="$G"
 if [[ "$group" == b6-on ]];then base="$T/b6.html";fi
 if [[ "$group" == debt-check ]];then base="$T/b4.html";fi
 job "$group-summary" python tests/pairs6.py "$base" "$G" "$V/$group"
done
for item in town opening;do
 if grep -E "^$item 3 .* FAIL$" "$R/resume/b6-on-summary.txt";then
  job "extra-$item" python tests/cost6.py "$T/b6.html" "$G" "$V/b6-on-extra" --confirm "$item"
 fi
done
sha256sum -c "$R/resume/prior.sha256" >"$R/resume/retained.txt"
# Resume original acceptance commands, including all four named confirmations.
source <(sed -n '/^run(){/,/^}/p; /^run complete /,$p' tests/storm_final.sh)
source <(sed -n '/^for k in matrix events/,$p' tests/storm_queue.sh)
