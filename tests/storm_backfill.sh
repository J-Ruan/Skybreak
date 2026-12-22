#!/bin/bash
# Resume only missing functional outputs, with separate failed attempt logs.
set -eu
R=docs/reports/afterstorm
G=dist/Skybreak.html
T=$1
test ! -e "$R/repair/status"
git show 32820bd3:dist/Skybreak.html|cmp - "$G"
job(){
 local key=$1 rc=0;shift
 bash tests/storm_run.sh "$key" repair '原进程中断，单独接续未完成的功能样本' "$@" || rc=$?
 echo "$key $rc"|tee -a "$R/repair/status"
}
for wh in 360x800 390x844; do
 p=$R/paths/$wh
 test ! -e "$p/runs.json"
 mv "$p" "$T/failed-paths-$wh"
 job "$wh" python tests/experience_paths.py "$p" "$wh" touch "$G"
done
job twins python tests/storm_twins.py "$R/repair/twins" "$T/download.html"
job footsteps python tests/field6.py "$R/repair/field" walk trajectory thin
for tag in live lifetime heap unlock;do
 if grep -q "^$tag [1-9]" "$R/suite/status" || { [[ "$tag" == heap ]] && grep -q '"state": "suspended"' "$R/suite/heap/heap.json"; };then
  case $tag in
   live) job live python tests/twins6.py "$R/repair/live" --live ;;
   lifetime) job lifetime python tests/lifetime6.py "$R/repair/lifetime" ;;
   heap) job heap python tests/heap6.py "$R/repair/heap" ;;
   unlock) job unlock python tests/warm6.py "$R/repair/unlock" ;;
  esac
 fi
done
if ! grep -q '^output 0' "$R/ui/status";then
 job output python tests/output6.py "$R/repair/output"
fi
job tables python tests/storm_audio_report.py
job bounds python tests/storm_lasttab.py "$R/repair/lock"
test ! -e "$R/heap/plain/heap.json"
mv "$R/heap/plain" "$T/failed-plain"
job plain python tests/extend7r.py "$R/heap/plain" on "$G" plain

job package bash tests/storm_independent.sh "$T"
