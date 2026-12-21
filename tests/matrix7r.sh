#!/bin/bash
# Run in a fresh directory on the same isolated machine.
set -eu
T=$1;V=$2;G=$3;D=docs/handoff/beta-7-revision
export OPENBLAS_NUM_THREADS=1 CPUSET=${CPUSET:-0-3}
mkdir "$V"
sha256sum "$G" "$T"/{b4,b5,b6}.html > "$V/inputs"
run(){
 local name=$1 rc=0;shift
 date -u >>"$V/time"
 "$@" >"$V/$name.txt" 2>&1 || rc=$?
 echo "$name $rc" | tee -a "$V/status"
 if [[ $rc -gt 1 ]];then exit "$rc";fi
}
run full bash tests/budget7.sh "$T" "$V/cost" "$G" full
run confirm bash tests/confirm7.sh "$T" "$V/cost" "$G"
repeat_scene(){
 local group=$1 scene=$2 kind=$3 base=$4 dir="$V/cost/$1-extra"
 shift 4
 if [[ ! -f "$dir/$scene-0.json" ]];then
  run "$group-$scene" taskset -c "$CPUSET" python "tests/cost$kind.py" "$base" "$G" "$dir" --confirm "$@" "$scene"
 fi
 run "$group-$scene.summary" python tests/pairs6.py "$base" "$G" "$dir"
}
repeat_scene b5-on opening 6 "$T/b5.html"
repeat_scene b5-silent raid 5 "$T/b5.html"
repeat_scene b6-silent town 5 "$T/b6.html"
repeat_scene switch opening 6 "$G" --switch
rc=0
python "$D/budget.py" "$V/cost" "$G" > "$V/final.csv" 2> "$V/budget.log" || rc=$?
echo "budget $rc"|tee -a "$V/status"
date -u >>"$V/time"
sha256sum -c "$V/inputs"
exit "$rc"
