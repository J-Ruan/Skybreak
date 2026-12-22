#!/usr/bin/env bash
# Preserve the original serial controller. Additional run labels and separate
# output directories for the revision. Never reuse a result from another run.
set -euo pipefail
T=$1
mkdir -p "$T"
git show 2ce317c:dist/Skybreak.html >"$T/px.html"
git show 2b9e511:dist/Skybreak.html >"$T/Skybreak.html"
sed -e 's@docs/reports/player-experience$@docs/reports/player-experience-revision@' \
    -e 's@docs/handoff/player-experience/gate.py@docs/handoff/player-experience-revision/gate.py@' \
    -e 's@tests/experience_response.py@tests/revision_response.py@g' \
    -e 's@tests/endurance7f.py@tests/revision_endurance.py@' \
    -e 's/for b in 394 Skybreak;/for b in 394 Skybreak px;/' \
    -e 's/{b4,b5,b6,Skybreak}/{b4,b5,b6,Skybreak,px}/' \
    -e '/^run gate-budget/i run recount python tests/recount7f.py "$V" "$V/recount.json"' \
    -e '/^run free /a run fixed taskset -c "$CPUSET" python tests/revision_response.py "$V/native/fixed" "$T/px.html" "$G" --fixed --trace --rapid --pilot\nrun regular taskset -c "$CPUSET" python tests/revision_response.py "$V/native/regular" "$T/px.html" "$G" --trace --pilot' \
    tests/experience_queue.sh | bash -s -- "$T"
