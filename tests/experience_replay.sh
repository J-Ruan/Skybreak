#!/usr/bin/env bash
set -eu
P=$1
mkdir "$P"
mkdir -p test-output
sha256sum dist/Skybreak.* > "$P/inputs"
for k in "${@:2}";do
 rc=0
 a=()
 if [[ $k == screens7 || $k == goals7 ]];then a+=("$P/$k");fi
 date -u >> "$P/commands"
 echo python tests/experience_legacy.py "$k" "${a[@]}" >>"$P/commands"
 python tests/experience_legacy.py "$k" "${a[@]}" >"$P/$k.txt" 2>&1||rc=$?
 echo "$k $rc"|tee -a "$P/status"
done
sha256sum -c "$P/inputs"
