#!/bin/bash
# One supplementary diagnostic pass, with derived heap reports after longplay.
set -euo pipefail
R=docs/reports/afterstorm
G=dist/Skybreak.html
sha=bb20c5b3d65d99e6f8c0e16010c5abf053f1b533847e42b5cb2db1ae7752ca28
test "$sha" = "$(sha256sum "$G" | cut -d' ' -f1)"
git diff --exit-code 8e904d85 -- src assets build.py dist
run(){
 local id=$1 rc=0;shift
 if test -f "$R/post/status" && grep -q "^$id " "$R/post/status";then return;fi
 test ! -f "$R/post/$id.txt"
 bash tests/storm_run.sh "$id" post '同包补充分解，独立于性能判分' "$@" || rc=$?
 echo "$id $rc"|tee -a "$R/post/status"
}
case "${1:-}" in
 memory)
   for row in heap bounded fireheap plain edit;do grep -qx "$row 0" "$R/status";done
   run memory python tests/storm_memory.py
   run heap-analysis python tests/extract7f.py "$R" "$R/heapTables" heaps
   run owners python tests/afterstorm_owners.py "$R" "$R/heapTables/classes.csv";;
 accounts)
   for case in fee backup safe policy death;do
     run "kit-$case" python tests/afterstorm_deals.py "$R/post/$case" "$case"
   done;;
 voice)
   run preview-live python tests/afterstorm_preview.py "$R/post/live" live
   run preview-offline python tests/afterstorm_preview.py "$R/post/offline" offline;;
 diagnosis)
   run process python tests/revision_process.py "$R/process" "$G" "$sha"
   if grep -qx 'process 0' "$R/post/status";then
     run process-counts bash -c 'python tests/experience_process_check.py "$1/process" >"$1/process.csv"' _ "$R"
   fi
   run retained python tests/experience_owners.py "$R/post/retained" --retain
   run dispose python tests/experience_owners.py "$R/post/dispose";;
 visits)
   run laps python tests/storm_lap_table.py
   run balance python docs/handoff/beta-7/measure.py "$R/suite/fixes/mix/mix.wav";;
 *) echo 'usage: afterstorm_post.sh visits|accounts|voice|diagnosis|memory' >&2;exit 2;;
esac
