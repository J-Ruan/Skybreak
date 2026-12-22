#!/bin/bash
# Recovery of unfinished measurements. Never replaces a completed side.
set -euo pipefail
source <(sed '/^test ! -e "\$V\/b6-on\/opening-1.json"/,$d' tests/storm_continue.sh)
n=0
job(){
 local k=$1 rc=0;shift
 if [[ $k == *-summary ]];then
   bash tests/storm_run.sh "$k" resume "补齐后按原断言复算" "$@" || rc=$?
   echo "$k $rc"|tee -a "$R/resume/status"
   test "$rc" -le 1
   return
 fi
 local driver=$2
 shift 2
 driver=${driver#tests/cost}
 for n in 1 2 3;do
   rc=0
   bash tests/storm_run.sh "$k-$n" resume "缺侧接续，原 cost$driver 函数与顺序，已写回的侧不再启动" python tests/storm_missing.py "${driver%.py}" "$@" || rc=$?
   echo "$k-$n $rc"|tee -a "$R/resume/status"
   if [[ $rc == 0 ]];then return;fi
   grep -qE 'Target crashed|Resource temporarily unavailable|AudioContext encountered an error' "$R/resume/$k-$n.txt" || return "$rc"
   sleep 7
 done
 return "$rc"
}
python tests/pairs6.py "$T/b6.html" "$G" "$V/b6-on" >"$R/resume/opening-pairs.txt" || test $? = 1
source <(sed -n '/^job b6-town-raid /,/^sha256sum -c "\$R\/resume\/prior.sha256"/p' tests/storm_continue.sh)
# Also preserve failed scenes from the original complete38 driver in case of a crash.
source <(sed -n '/^run(){/,/^}/p; /^run complete /,$p' tests/storm_final.sh)
source <(sed -n '/^for k in matrix events/,$p' tests/storm_queue.sh)
