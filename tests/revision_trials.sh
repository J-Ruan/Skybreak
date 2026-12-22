#!/bin/bash
# Separate folders and inputs. These are diagnostic only.
set -eu
T=$1/isolated
R=docs/reports/player-experience-revision/trials
mkdir "$R"
G=dist/Skybreak.html
run(){
 local name=$1 rc=0;shift
 { date -u;printf '%q ' "$@";echo; } >>"$R/commands"
 taskset -c "${CPUSET:-0-3}" "$@" > "$R/$name.txt" 2>&1 || rc=$?
 echo "$name $rc"|tee -a "$R/status"
}
run builds python tests/revision_trials.py "$T" "$R"
A="$T/cold/dist/Skybreak.html"
B="$T/nodes/dist/Skybreak.html"
run pixel python tests/revision_bay.py "$G" "$A" "$R/pixel"
run before-boot python tests/experience_start.py "$G" "$R/before-boot.json"
run after-boot python tests/experience_start.py "$A" "$R/after-boot.json"
run cold-response python tests/revision_response.py "$R/cold-response" "$1/px.html" "$A" --trace --pilot
run voice python tests/voices7r.py "$R/voice" "$B"
run channels python tests/inspect7r.py "$G" "$B" "$R/channels" opening town raid
run channels-reverse python tests/inspect7r.py "$B" "$G" "$R/channels-reverse" raid town opening
