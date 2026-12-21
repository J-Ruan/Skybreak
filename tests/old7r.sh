#!/bin/bash
# Downloaded driving build only. Six matched comparisons, separate from final gates.
set -eu
T=$1;V=$2;G="$T/Skybreak.html"
export OPENBLAS_NUM_THREADS=1
test ! -e "$V";mkdir -p "$V"
date -u;uname -sm;grep -m1 'model name' /proc/cpuinfo;cat /sys/fs/cgroup/cpu.max;chromium --version
measure(){
 local mode=$1 base=$2 name=$3;shift 3
 local code=0
 taskset -c "${CPUSET:-0-3}" python tests/cost"$mode".py "$base" "$G" "$V/$name" --confirm "$@" >"$V/$name.txt" 2>&1 || code=$?
 echo "collect $name $code"
 if [[ $code != 0 ]];then return;fi
 python tests/pairs6.py "$base" "$G" "$V/$name" >"$V/$name.summary" 2>&1 || code=$?
 echo "pairs $name $code"
 grep '%' "$V/$name.summary" || true
 date -u
}
measure 6 "$T/b5.html" b5-on opening
measure 6 "$G" switch --switch opening town raid
measure 5 "$T/b5.html" b5-silent raid
measure 5 "$T/b6.html" b6-silent town
