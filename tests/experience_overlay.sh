#!/usr/bin/env bash
set -eu
P=docs/reports/player-experience/overlay
G=dist/Skybreak.html
mkdir "$P"
export OPENBLAS_NUM_THREADS=1
for k in hud plates aliases impact;do
 rc=0
 date -u >>"$P/commands"
 echo python "tests/${k}7f.py" "$P/$k" "$G" >>"$P/commands"
 python "tests/${k}7f.py" "$P/$k" "$G" >"$P/$k.txt" 2>&1||rc=$?
 echo "$k $rc"|tee -a "$P/status"
done
