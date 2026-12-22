#!/bin/bash
# Usage: bash tests/revision_run.sh EMPTY_PARENT FULL_GAME_SHA
# All timings are serial. Commands record their own exit codes including failures.
set -eu
parent=$1
game=$2
test "$(git rev-parse "$game")" = "$game"
git diff --exit-code "$game" -- src assets build.py dist
T=$parent/measure
test ! -e "$T"
echo $$ > "$parent/queue-pid"
R=docs/reports/player-experience-revision
run(){
 local tag=$1 rc=0;shift
 date -u
 "$@" || rc=$?
 echo "$tag $rc" | tee -a "$parent/maintenance"
 git diff --exit-code "$game" -- src assets build.py dist
}
run budgetAndResponse bash tests/revision_queue.sh "$T"
# Keep each stage's script input immutable even if a later stage is edited.
for mode in focus analysis film legacy controls;do
 cp tests/revision_follow.sh "$parent/$mode-stage.sh"
 bash -n "$parent/$mode-stage.sh"
 run "$mode" bash "$parent/$mode-stage.sh" "$T" "$mode"
done
run decode python tests/revision_media.py "$R/film" "$game"
run timing python tests/extract7f.py "$R" "$R/analysis" timing
run response python tests/revision_metrics.py
run analysisTables python tests/revision_analysis.py "$R/analysis"
date -u
echo '!END!'
