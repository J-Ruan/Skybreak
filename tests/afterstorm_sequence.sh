#!/bin/bash
# From the root of the pinned build. Never skip a missing measurement or rerun a completed failure.
set -euo pipefail
T=$(realpath "$1")
# Keep the chronological output under scratch. A restart uses exactly the
# same scratch directory and checks the immutable HTML before continuing.
touch "$T/queue.out"
exec >>"$T/queue.out" 2>&1
exec 8>"$T/sequence.lock"
flock -n 8
R=docs/reports/afterstorm
G=dist/Skybreak.html
export OPENBLAS_NUM_THREADS=1 PYTHONDONTWRITEBYTECODE=1
PIN=$(git log -1 --format=%H -- dist/Skybreak.html)
git diff --exit-code "$PIN" -- src assets dist build.py
test -z "$(git diff --name-only --cached)"
test -f "$R/ART.csv"
mkdir -p "$T"
echo $$ > "$T/batch.pid"
for pair in 11b3e82:download 2ce317c:px 39487e0:394 2b9e511:Skybreak db843c7:b4 987162c:b5 3cde495:b6 32820bd3:incoming;do
 f="$T/${pair#*:}.html"
 if ! test -e "$f";then git show "${pair%:*}:dist/Skybreak.html" >"$f";fi
 git show "${pair%:*}:dist/Skybreak.html" | cmp - "$f"
done
for key in core pixel start media controls paths more response frames suite maps history longplay; do
 if grep -q "^$key finished " "$T/queue.out";then continue;fi
 if test -e "$R/suspend.txt";then exit 125;fi
 echo "$key start $(date -u)"
 rc=0
 case "$key" in
  core) bash tests/afterstorm_checks.sh "$T" preflight >>"$T/core.out" 2>&1 || rc=$?;;
  pixel) grep -qx 'pixel 0' "$R/status" || exit 25;;
  start|more|suite) bash tests/afterstorm_checks.sh "$T" "$key" >>"$T/$key.out" 2>&1 || rc=$?;;
  controls) bash tests/afterstorm_checks.sh "$T" core >>"$T/$key.out" 2>&1 || rc=$?;;
  maps|history) group=paths; if [[ $key == history ]];then group=regression;fi; bash tests/storm_follow.sh "$T" "$PIN" "$group" >>"$T/$key.out" 2>&1 || rc=$?;;
  *) python tests/afterstorm_recheck.py "$T" "$key" >>"$T/$key.out" 2>&1 || rc=$?;;
 esac
 echo "$key finished $rc $(date -u)"
 if [[ $key == start ]];then grep -qx 'web1 0' "$R/status" || exit 24;fi
 if [[ $key == media && $rc == 0 ]];then python tests/afterstorm_gallery.py >"$T/film-table.out";fi
 if [[ $key == paths && $rc == 0 ]];then python tests/afterstorm_routes.py >"$T/routes.out";fi
 if [[ $key == frames && $rc == 0 ]];then
   python tests/storm_recount.py matrix >"$T/recount.out"
   python tests/afterstorm_totals.py >"$T/totals.out"
 fi
done
