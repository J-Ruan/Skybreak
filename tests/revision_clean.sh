#!/usr/bin/env bash
# Execute in a clean, full-history checkout. Output must be outside the checkout.
set -euo pipefail
V=$1
D=docs/handoff/player-experience-revision
R=docs/reports/player-experience-revision
mkdir "$V"
test -z "$(git status --porcelain)"
git rev-parse HEAD >"$V/revision"
run(){
 local id=$1 rc=0;shift
 { date -u;printf '%q ' "$@";echo; } >>"$V/commands"
 "$@" >"$V/$id.txt" 2>&1 || rc=$?
 echo "$id $rc"|tee -a "$V/status"
}
run package bash -ec 'cd dist && sha256sum -c SHA256SUMS && unzip -p Skybreak.zip|cmp - Skybreak.html'
if [[ ${2:-all} == audit ]];then
 run unchanged git diff --exit-code 11b3e82dbaeb763d2fe33b6a2c5fcf59daaf521f HEAD -- src assets build.py dist
else
 run verify-input python tests/verify.py
 run build python build.py
 run compare git diff --exit-code -- dist
 run verify-output python tests/verify.py
fi
if [[ ${2:-all} == all ]];then
 run old-driver python tests/test_file9.py dist/Skybreak.zip
 run old-local python tests/test_file9.py dist/Skybreak.zip --local
 run route python tests/experience_file.py dist/Skybreak.zip
 run local python tests/experience_file.py dist/Skybreak.zip --local
fi
run budget python -B "$D/gate.py" budget
run people python -B "$D/gate.py" people
run ui python -B "$D/gate.py" ui
run verdict python -B "$D/gate.py" check
run consistency python tests/revision_audit.py --negative
git status --short --branch >"$V/working-tree.txt"
test -z "$(git status --porcelain)"
cat "$V"/{verdict,consistency}.txt
