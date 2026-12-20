#!/bin/bash
# A second, separately named three-pair run for every other initial failure.
# Never overwrite the gate, and never substitute this result for the first one.
set -eu
T=$1;V=$2;G=$3
export OPENBLAS_NUM_THREADS=1
for group in debt b5-silent b5-on b6-silent b6-on switch;do
 test -f "$V/$group.summary"
 scenes=()
 while read -r name count p50 p95 verdict;do
  if [[ $count != 3 || $verdict != FAIL ]];then continue;fi
  case "$group/$name" in
   debt/opening|switch/town|switch/raid) continue;;
  esac
  scenes+=("$name")
 done < "$V/$group.summary"
 if [[ ${#scenes[@]} -eq 0 ]];then continue;fi
 mode=5;extra=()
 case "$group" in
  debt)base="$T/b4.html";;
  b?-silent) base="$T/${group%-silent}.html";;
  b?-on)base="$T/${group%-on}.html";mode=6;;
  switch)base="$G";mode=6;extra=(--switch);;
 esac
 name=$group-extra
 test ! -e "$V/$name";date -u
 taskset -c "${CPUSET:-0-3}" python "tests/cost$mode.py" "$base" "$G" "$V/$name" --confirm "${extra[@]}" "${scenes[@]}" >"$V/$name.txt" 2>&1
 rc=0
 python tests/pairs6.py "$base" "$G" "$V/$name" >"$V/$name.summary" 2>&1 || rc=$?
 echo "$name $rc"
 grep '%' "$V/$name.summary"
done
date -u
