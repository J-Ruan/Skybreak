#!/bin/bash
# Post-freeze feedback on deterministic renders and real interactions.
# Each ID has one acquisition. A failed case stays in the ledger.
set -euo pipefail
T=$(realpath "$1"); R=docs/reports/afterstorm; G=dist/Skybreak.html
exec 9>"$T/afterstorm.lock"
flock -n 9
run(){
 local key=$1 rc=0; shift
 if grep -q "^$key " "$R/status";then return;fi
 if test -e "$R/suspend.txt";then exit 125;fi
 git diff --exit-code 4e408a1e -- src assets build.py dist
 test ! -e "$R/logs/$key.txt"
 bash tests/storm_run.sh "$key" logs 同版专项复核 "$@" || rc=$?
 echo "$key $rc"|tee -a "$R/status"
}
case "${2:-core}" in
preflight)
 run pixel python tests/afterstorm_pixels.py "$T/download.html" "$G" "$R/pixels"
 ;;
start)
 run web1 python tests/afterstorm_webgl.py "$R/web1" "$G"
 run firstclick python docs/handoff/afterstorm/startup.py "$T/px.html" "$G" "$R/first-click"
 run drill-scroll python tests/afterstorm_scroll.py "$R/scroll" "$G" 320x568
 run probe python docs/handoff/player-experience-revision/probe.py "$G" "$R/probe"
 run gate-ui python docs/handoff/afterstorm/gate.py ui
 run clips python tests/clip5.py "$R/clips" "$T/Skybreak.html"
 run zip-route python tests/experience_file.py dist/Skybreak.zip
 run zip-local python tests/experience_file.py dist/Skybreak.zip --local
 run dsp python tests/storm_transfer.py "$G" "$R/dsp"
 run bolt python tests/storm_bolt.py "$G" "$R/bolt"
 ;;
core)
 run pixel python tests/afterstorm_pixels.py "$T/download.html" "$G" "$R/pixels"
 run drill-scroll python tests/afterstorm_scroll.py "$R/scroll" "$G" 320x568
 run overlays python tests/afterstorm_proof.py "$R/proof"
 run pcm python tests/afterstorm_pcm.py "$R/pcm"
 run first python tests/experience_first.py "$R/first"
 run upgrade python tests/revision_ledger.py "$R/upgrade" "$T/download.html"
 run risk python tests/experience_risk.py "$R/risk"
 run stock python tests/experience_batch.py "$R/stock"
 run edges python tests/revision_edges.py "$R/edges"
 run headroom python tests/storm_lighting.py "$R/headroom" "$G" 1280x720
 run restore python tests/storm_context.py "$R/restore" "$G"
 ;;
more)
 for size in 1600x900 320x568 568x320 844x390; do
  run "crew-$size" env STORM_COMPACT=1 python tests/storm_geometry.py "$R/crew/$size" "$G" "$size"
 done
 run drill env STORM_COMPACT=1 python tests/storm_drill.py "$R/drill" "$G" 1280x720
 run retail env STORM_COMPACT=1 python tests/storm_room.py "$R/retail" "$G" 1366x768
 run clues env STORM_COMPACT=1 python tests/storm_clues.py "$R/clues" "$G" 1280x720
 run trace python tests/revision_response.py "$R/native/trace" "$T/px.html" "$G" --trace --rapid --pilot
 run free python tests/revision_response.py "$R/native/free" "$T/px.html" "$G" --trace --free
 ;;
suite)
 if ! test -f "$T/incoming.html";then git show 32820bd3:dist/Skybreak.html > "$T/incoming.html";fi
 run random-final python tests/afterstorm_rng.py "$R/random-final" "$T/download.html" "$T/incoming.html"
 run deploy env STORM_COMPACT=1 python tests/afterstorm_deploy.py "$R/deploy" "$G" 1280x720
 if ! test -f "$R/compat/seven.sh";then python tests/afterstorm_legacy.py;fi
 run suite-run bash tests/storm_serial.sh "$R/compat/seven.sh" "$R/suite"
 if grep -qx "clips 0" "$R/status" && test -s "$R/clips/pixels.json";then
  # Identical command and binaries. Keep its result with a link to the original log.
  sed -e 's|run pixels python tests/clip5.py .*|run pixels cat docs/reports/afterstorm/logs/clips.txt|' \
      -e 's/test7 screens targets keyboard options fingers drive/test7 targets fingers drive/' \
      -e 's/test7 paths train goals hold active/test7 hold active/' \
      -e 's@^   test7 audition$@   run audition python tests/afterstorm_preview.py "$V/audition" offline@' \
      -e 's/^   run state python .*--film)/   :)/' tests/replay7r.sh > "$R/ui-adapt.sh"
  run ui-run bash tests/storm_serial.sh "$R/ui-adapt.sh" "$T" "$R/ui" ui
 else
  run ui-run bash tests/storm_serial.sh tests/replay7r.sh "$T" "$R/ui" ui
 fi
 ;;
*) exit 2;;
esac
