#!/usr/bin/env bash
# Run AFTER the serial queue. Independent receipts preserve errors and original filenames.
set -eu
T=$1;P=$2;G=dist/Skybreak.html;D=docs/handoff/beta-7-final
mkdir "$P"
sha256sum "$G" "$T"/{Skybreak,legacy}.html >"$P/inputs"
run(){
 local id=$1 rc=0;shift
 { date -u;printf '%q ' "$@";echo; } >>"$P/commands"
 "$@" >"$P/$id.txt" 2>&1 || rc=$?
 echo "$id $rc"|tee -a "$P/status"
}
run native python tests/native7f.py "$P/native" "$T/Skybreak.html" "$G"
run regular python tests/native7f.py "$P/regular" "$T/Skybreak.html" "$G" --regular
for tag in before after;do
 src=$G;if [[ $tag == before ]];then src=$T/Skybreak.html;fi
 run "$tag" python tests/live7f.py "$P/$tag" "$src" "$tag"
 if test -f "$P/$tag/tap.flac";then run "$tag-sync" python tests/timeline7.py "$P/$tag";fi
 run "$tag-warning" python tests/warning7r.py "$P/$tag-warning" "$src"
done
run repeat python tests/repeat7.py "$P/repeat" "$G" repeat
if test -f "$P/repeat/tap.flac";then run repeat-sync python tests/timeline7.py "$P/repeat";fi
run draw python tests/draw7f.py "$G" "$P/draw"
run breakdown taskset -c "${CPUSET:-0-3}" python tests/inspect7r.py "$G" "$G" "$P/breakdown" --switch opening town raid bridge defuse royale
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
sha256sum -c "$P/inputs"
date -u >>"$P/commands"
