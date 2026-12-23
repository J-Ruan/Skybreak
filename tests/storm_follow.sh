#!/bin/bash
# After the frame/latency gates. Isolate heavy trials. Keep previous reports
# read-only, using their drivers with the same checks on the pinned HTML.
set -euo pipefail
T=$(realpath "$1")
GAME=$2
V=docs/reports/afterstorm
G=dist/Skybreak.html
P=$V/control
mkdir -p "$P"
export CPUSET=0-3 OPENBLAS_NUM_THREADS=1 PYTHONDONTWRITEBYTECODE=1
git show "$GAME:dist/Skybreak.html"|cmp - "$G"
git show 11b3e82:dist/Skybreak.html|cmp - "$T/download.html"
pin=$(sha256sum "$G"|cut -d' ' -f1)
run(){
 local tag=$1 rc=0;shift
 git diff --exit-code "$GAME" -- src assets build.py dist
 test ! -e "$P/$tag.txt"
 bash tests/storm_run.sh "$tag" control '补充专项，复用对应路径与旧命令' "$@" || rc=$?
 echo "$tag $rc"|tee -a "$P/status"
}
adapt(){
 local name=$1;shift
 local file="$P/$name.sh"
 sed -e "s@docs/reports/player-experience@$V@g" "$@" "tests/experience_${name}.sh" >"$file"
 run "$name" bash tests/storm_serial.sh "$file" "$T"
}
case ${3:?group} in
 diagnostics)
  run random python tests/storm_rng.py "$V/random" "$T/download.html"
  run seam python tests/storm_seam.py "$V/seam" "$T/Skybreak.html"
  if [[ -s "$T/preempt.html" ]];then
   STORM_PROBE="$T/preempt.html" bash tests/storm_run.sh preempt isolation 'F2 只测世界构建分片，未并入游戏，默认首击单对' python docs/handoff/afterstorm/startup.py "$T/px.html" "$T/preempt.html" "$V/isolation/first" --pilot || echo "review preempt"
  fi
  if [[ -s "$T/depth.html" ]];then
   STORM_PROBE="$T/depth.html" bash tests/storm_run.sh depth isolation 'F1 靶场静态深度预绘，孤立读回，未并入游戏' python tests/storm_depth_check.py "$G" "$T/depth.html" "$V/isolation/range" range || echo "review depth"
  fi
  bash tests/storm_backfill.sh "$T" || echo "review incomplete recovery"
  run process python tests/revision_process.py "$V/process" "$G" "$pin"
  run counts bash -c 'python tests/experience_process_check.py "$1/process" >"$1/process.csv"' _ "$V"
  run draw python tests/revision_draw.py "$G" "$V/draw" town raid opening bridge royale
  run rays python tests/revision_rays.py "$V/rays"
  run bolt python tests/storm_bolt.py "$G" "$V/bolt"
  run dsp python tests/storm_transfer.py "$G" "$V/transfer"
  run owners python tests/experience_owners.py "$P/owners" --retain
  run dispose python tests/experience_owners.py "$P/dispose"
  run balance python docs/handoff/beta-7/measure.py "$V/suite/fixes/mix/mix.wav"
  run memory python tests/storm_memory.py
  ;;
 art)
  for size in 1600x900 320x568 568x320 844x390; do
   run "crew-$size" python tests/storm_geometry.py "$V/crew/$size" "$G" "$size"
  done
  run headroom env STORM_COMPACT=1 python tests/storm_headroom.py "$V/isolation/headroom" "$T/clearance.html"
  run restore python tests/storm_context.py "$V/restore" "$G"
  run drill python tests/storm_drill.py "$V/drill" "$G" 1280x720
  run retail python tests/storm_room.py "$V/retail" "$G" 1366x768
  ;;
 regression)
  run state python tests/experience_state.py "$P/state" --film
  run held python tests/experience_coach.py "$P/held" 2
  run clicks python tests/experience_clicks.py "$P/clicks1"
  run weather python tests/experience_weather.py "$P/weather1"
  run versions python tests/experience_versions.py "$P/versions.csv"
  run history python tests/history7.py "$V/history"
  for c in mass slot stacks;do run "$c" python tests/experience_bounds.py "$V/bounds/$c" "$c";done
  run fee python tests/afterstorm_deals.py "$V/bounds/fee" fee
  # This queue runs the legacy routes before the uninterrupted endurance group.
  # Defer only derived heap tables until all ten original histories exist.
  deferred=()
  if [[ $(git rev-parse "$GAME") == 4e408a1e3d3558084d28f02ce58ea46132b8c21b ]];then
    deferred=(-e '/^run heap-analysis /d' -e '/^run owners /d')
  fi
  adapt extras -e 's@tests/experience_deals.py@tests/afterstorm_deals.py@' -e '/^run local /d' -e '/^run offline /d' "${deferred[@]}"
  adapt overlay
  adapt warning -e 's/2b9e511/11b3e82/g;s@/Skybreak.html;git@/download.html;git@'
  legacy=(feedback_edges test_game test_entry8 modes)
  if [[ $(git rev-parse "$GAME") == 4e408a1e3d3558084d28f02ce58ea46132b8c21b && -s "$V/compat/six.sh" ]];then
    legacy=()
    for k in feedback_edges test_game test_entry8 modes;do
      if ! grep -q "^$k " "$V/suite/archive/status.txt";then legacy+=("$k");fi
    done
  fi
  run replay bash tests/experience_replay.sh "$V/replay" "${legacy[@]}" goals7
  run screens python tests/afterstorm_screens.py "$V/replay/screens7" "$G"
  ;;
 paths)
  extra=()
  if [[ $(git rev-parse "$GAME") == 4e408a1e3d3558084d28f02ce58ea46132b8c21b ]];then
    extra=(-e 's@tests/experience_results.py@tests/afterstorm_results.py@')
  fi
  adapt follow "${extra[@]}" -e '/^ run edge /d' -e '/^ run short /d' -e '/^ run press /d' -e '/^ run probe /d'  -e '/^run keys /i export STORM_COMPACT=1' -e '/^run gallery /i unset STORM_COMPACT' \
    -e '/^run ui /i export STORM_COMPACT=1' -e '/^run risk /d' -e 's/^for size in .*;do$/for size in 1280x720 1920x1080;do/' \
    -e 's/--switch opening town raid royale/--switch opening town raid royale bridge/' \
    -e 's@tests/experience_return.py@tests/storm_laps.py@' \
    -e 's@tests/experience_views.py@tests/revision_views.py@'
  ;;
 *) exit 2;;
esac
git diff --exit-code "$GAME" -- src assets build.py dist
