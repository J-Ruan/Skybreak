#!/usr/bin/env bash
set -eu
V=docs/reports/afterstorm
P=$V/extras
mkdir "$P"
G=dist/Skybreak.html
export OPENBLAS_NUM_THREADS=1
sha256sum dist/Skybreak.* >"$P/inputs"
run(){
 local id=$1 rc=0;shift
 { date -u;printf '%q ' "$@";echo; } >>"$P/commands"
 "$@" >"$P/$id.txt" 2>&1 || rc=$?
 echo "$id $rc"|tee -a "$P/status"
}
run holders python tests/retainers7f.py "$P/holders" on "$G" edit 150
run cover python tests/experience_cover.py "$P/cover"
run train python tests/experience_train.py "$P/train"
for c in backup policy safe block duel death;do run "$c" python tests/experience_deals.py "$P/$c" "$c";done
for c in guide roles choice royale;do run "$c" python tests/experience_hub.py "$P/$c" "$c";done
sha256sum -c "$P/inputs"
