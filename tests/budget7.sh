#!/bin/bash
set -eu
# Usage: bash tests/budget7.sh <scratch> <fresh-results> <candidate-html> full
# Supply b4.html, b5.html and b6.html as described in docs/reports/beta-7/replay.md.
T=$1;V=$2;G=$3;kind=$4
test ! -e "$V"
export OPENBLAS_NUM_THREADS=1
mkdir -p "$V";date -u;uname -sm;grep -m1 'model name' /proc/cpuinfo;cat /sys/fs/cgroup/cpu.max;chromium --version
measure(){
 local mode=$1 base=$2 name=$3;shift 3
 date -u
 taskset -c "${CPUSET:-0-3}" python tests/cost$mode.py "$base" "$G" "$V/$name" --confirm "$@" >"$V/$name.txt" 2>&1
 local exitcode=0
 python tests/pairs6.py "$base" "$G" "$V/$name" >"$V/$name.summary" 2>&1 || exitcode=$?
 echo $name $exitcode
 grep '%' "$V/$name.summary"
}
if [ "$kind" = old ];then
 measure 5 $T/b4.html debt opening
 measure 6 $G switch --switch opening town raid
elif [ "$kind" = full ];then
 measure 5 $T/b4.html debt royale opening
 for ref in b5 b6;do
   measure 5 $T/$ref.html $ref-silent
   measure 6 $T/$ref.html $ref-on opening town raid
 done
 measure 6 $G switch --switch opening town raid
 measure 5 $T/b4.html debt-check opening
 measure 6 $G switch-check --switch town raid
fi
date -u
