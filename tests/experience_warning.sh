#!/usr/bin/env bash
set -eu
V=docs/reports/player-experience/control
P=$V/warnings
mkdir "$P"
PYTHONPATH=tests python -c 'import audit7final; audit7final.history()' >"$P/errata.txt"
for pair in before after;do
  src=dist/Skybreak.html
  if [[ $pair == before ]];then src=$1/Skybreak.html;git show 2b9e511:dist/Skybreak.html |cmp - "$src";fi
  date -u >>"$P/commands"
  echo python tests/warning7r.py "$P/$pair" "$src" >>"$P/commands"
  rc=0
  python tests/warning7r.py "$P/$pair" "$src" >"$P/$pair.txt" 2>&1 ||rc=$?
  echo "$pair $rc" |tee -a "$P/status"
done
