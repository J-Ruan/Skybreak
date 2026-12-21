#!/usr/bin/env bash
# After the queue. Capture diagnostic timelines separately. Never overwrite a run.
set -euo pipefail
T=$1
V=docs/reports/player-experience
P=$V/more
G=dist/Skybreak.html
D=docs/handoff/beta-7-final
mkdir "$P"
git show 395748d:dist/Skybreak.html >"$T/legacy.html"
sha256sum "$G" "$T"/{Skybreak,legacy}.html >"$P/inputs"
run(){
 local id=$1 rc=0;shift
 { date -u;printf '%q ' "$@";echo; } >>"$P/commands"
 "$@" >"$P/$id.txt" 2>&1 || rc=$?
 echo "$id $rc"|tee -a "$P/status"
}
run diag taskset -c "${CPUSET:-0-3}" python tests/inspect7r.py "$G" "$G" "$P/breakdown" --switch opening town raid royale
run keys python tests/experience_keys.py "$P/keys" "$G"
run gallery python tests/experience_return.py "$P/gallery"
run ui python tests/experience_ui.py "$P/windows"
run views python tests/experience_views.py "$V/views" after "$G"
run risk python tests/experience_risk.py "$P/risk"
run stock python tests/experience_stock.py "$P/stock"
run games python tests/experience_results.py "$P/games"
for size in 320x568 360x800 390x844 568x320 844x390 768x1024 1280x720 1366x768 1920x1080;do
 kind=touch;case $size in 1280*)kind=keyboard;;1366*|1920*)kind=mouse;;esac
 run "$size" python tests/experience_paths.py "$P/$size" "$size" "$kind" "$G"
done
run draw python tests/draw7f.py "$G" "$P/draw"
{
 run radar python "$D/radar.py" "$P/radar" "$G"
 run edge python "$D/edge.py" "$P/edge" "$G"
 run centers python tests/centers7f.py "$P/centers" "$G"
 run guards python tests/guards7r.py "$P/guards"
 run inherit python tests/inherit7r.py "$P/inherit" "$T/legacy.html"
 run press python tests/press7r.py "$P/press" "$G"
 run short python tests/short7.py "$P/short"
 run lease python tests/lease7r.py "$P/lease" "$G"
} &
one=$!
{
 run archive python tests/archive7f.py "$P/archive" "$G"
 run controls python tests/controls7f.py "$P/controls" "$G"
 run fade python tests/fade7f.py "$P/fade" "$G"
 run fingers python tests/fingers7f.py "$P/fingers"
 run options python tests/options7f.py "$P/options"
 run probe python docs/handoff/beta-7-revision/probe.py "$G" "$P/probe" --check
 run zoom python tests/zoom7r.py "$P/zoom"
 run contrast python tests/contrast7r.py "$P/contrast"
} &
two=$!
wait "$one";wait "$two"
for name in guards press edge;do
 run mapped-$name python tests/experience_adapt.py "$name" "$P/mapped-$name" "$G"
done
run mapped-probe python tests/experience_adapt.py probe "$G" "$P/mapped-probe" --check
run mapped-short python tests/experience_adapt.py short "$P/mapped-short" "$G"
sha256sum -c "$P/inputs"
date -u >>"$P/commands"
