#!/usr/bin/env bash
# Use the archived scripts and assertions. Redirect all writers to new paths.
set -euo pipefail
T=$1
V=docs/reports/player-experience-revision
G=dist/Skybreak.html
P=$V/control
export OPENBLAS_NUM_THREADS=1 CPUSET=${CPUSET:-0-3}
pin=$(sha256sum "$G" |cut -d' ' -f1)
git show 395748d:dist/Skybreak.html >"$T/legacy.html"
git show 2ce317c:dist/Skybreak.html|cmp - "$T/px.html"
run(){
 local id=$1 rc=0;shift
 { date -u;printf '%q ' "$@";echo; } >>"$P/cmd"
 "$@" >"$P/$id.txt" 2>&1 || rc=$?
 echo "$id $rc"|tee -a "$P/status"
}
adapt(){
 local name=$1;shift
 sed -e "s@docs/reports/player-experience@$V@g" "$@" "tests/experience_${name}.sh" | bash -s -- "$T"
}
case $2 in
 focus)
  mkdir "$P"
  run trials bash tests/revision_trials.sh "$T"
  run probe python docs/handoff/player-experience-revision/probe.py "$G" "$V/probe"
  run ui python -B docs/handoff/player-experience-revision/gate.py ui
  run edges python -B tests/revision_edges.py "$V/edges"
  run upgrade python tests/revision_ledger.py "$V/upgrade" "$T/legacy.html"
  run rays python tests/revision_rays.py "$V/rays"
  run first python tests/experience_first.py "$V/first"
  run risk python tests/experience_risk.py "$V/risk"
  run stock python tests/experience_batch.py "$V/stock"
  for size in 320x568 360x800 390x844 568x320 844x390 768x1024 1280x720 1366x768 1920x1080;do
   run "touch-$size" python tests/experience_paths.py "$V/paths/$size" "$size" touch "$G"
  done
  for kind in mouse keyboard;do
   run "$kind" python tests/experience_paths.py "$V/$kind" 1366x768 "$kind" "$G"
  done
  ;;
 analysis)
  run process taskset -c "$CPUSET" python tests/revision_process.py "$V/process" "$G" "$pin"
  python tests/experience_process_check.py "$V/process" >"$V/process.csv"
  run draw taskset -c "$CPUSET" python tests/revision_draw.py "$G" "$V/draw" town raid opening bridge royale
  run pair python tests/revision_pixels.py "$T/px.html" "$G" "$V/pixels"
  run bay-frame python tests/revision_bay.py "$T/px.html" "$G" "$V/bay-frame"
  cold="$T/isolated/cold/dist/Skybreak.html"
  run cold-raf taskset -c "$CPUSET" python tests/revision_response.py "$V/trials/response/raf" "$T/px.html" "$cold"
  run cold-rapid taskset -c "$CPUSET" python tests/revision_response.py "$V/trials/response/rapid" "$T/px.html" "$cold" --rapid
  run cold-stats python tests/extract7f.py "$V/trials" "$V/trials/table" native
  ;;
 film)
  run old-views python tests/experience_views.py "$V/before/views" after "$T/px.html"
  adapt media -e 's@"$T/Skybreak.html"@"$T/px.html"@g' -e 's@"$src" "$tag" "$size"@"$src" after "$size"@'
  ;;
 controls)
  run old-live python tests/revision_live.py "$T/px.html" "$V/before/live"
  run new-live python tests/revision_live.py "$G" "$V/live"
  run state python tests/experience_state.py "$P/state" --film
  run held python tests/experience_coach.py "$P/held" 2
  run clicks python tests/experience_clicks.py "$P/clicks1"
  run weather python tests/experience_weather.py "$P/weather1"
  run owners python tests/experience_owners.py "$P/owners" --retain
  run dispose python tests/experience_owners.py "$P/dispose"
  run versions python tests/experience_versions.py "$P/versions.csv"
  run history python tests/history7.py "$V/history"
  for c in mass slot stacks fee;do run "$c" python tests/experience_bounds.py "$V/bounds/$c" "$c";done
  for kind in plain edit;do run "extended-$kind" python tests/revision_endurance.py "$V/extended-$kind" on "$G" "$kind" 360;done
  run memory python tests/revision_memory.py
  run balance python docs/handoff/beta-7/measure.py "$V/suite/fixes/mix/mix.wav"
  if test -s "$P/balance.txt";then cp "$P/balance.txt" "$V/balance.json";fi
  ;;
 legacy)
  # Reuse matching input type and size, plus prior package and account runs.
  # The report/auditor points to the original evidence, no copied samples.
  adapt follow -e '/^run risk /d' -e 's/^for size in .*;do$/for size in 1280x720 1920x1080;do/' -e 's/--switch opening town raid royale/--switch opening town raid royale bridge/' -e 's/^run views python tests\/experience_views.py/run views python tests\/revision_views.py/'
  if [[ ! -d "$V/extras" ]]; then
    adapt extras -e '/^run local /d' -e '/^run offline /d'
  adapt overlay
  adapt warning -e 's/2b9e511/2ce317c/g;s@/Skybreak.html;git@/px.html;git@'
  bash tests/experience_replay.sh "$V/replay" feedback_edges test_game test_entry8 modes goals7 screens7
  else
    for path in extras/status overlay/status replay/status control/warnings;do test -e "$V/$path";done
    echo 'extras, overlay, warning and replay measured in previous stage'
  fi
  ;;
 *) exit 2;;
esac
test "$(sha256sum "$G"|cut -d' ' -f1)" = "$pin"
