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
job bounds python tests/storm_lasttab.py "$R/repair/lock"
test ! -e "$R/heap/plain/heap.json"
mv "$R/heap/plain" "$T/failed-plain"
job plain python tests/extend7r.py "$R/heap/plain" on "$G" plain

job package bash tests/storm_independent.sh "$T"
