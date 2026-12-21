#!/usr/bin/env bash
set -euo pipefail
T=$1
mkdir "$T"
R=docs/reports/player-experience/diagnostic
git show 2b9e511:dist/Skybreak.html > "$T/Skybreak.html"
python tests/experience_isolate.py "$T"
git show d39dfcd:dist/Skybreak.html >"$T/candidate.html"
patch -o "$T/dev.html" "$T/candidate.html" < "$R/dev.patch"
for k in c d;do patch -o "$T/$k.html" "$T/candidate.html" < "$R/$k.patch";done
for k in depth gun;do patch -o "$T/$k.html" "$T/dev.html" < "$R/$k.patch";done
sha256sum "$T"/*.html
if [[ ${2:-} == check ]];then exit;fi
taskset -c "${CPUSET:-0-3}" python tests/experience_layers.py "$T/Skybreak.html" "$T/layers" town royale opening raid range
for k in depth gun;do
 taskset -c "${CPUSET:-0-3}" python tests/inspect7r.py "$T/dev.html" "$T/$k.html" "$T/$k" town opening royale raid
done
