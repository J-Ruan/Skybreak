#!/usr/bin/env bash
# Start in the complete repository. Output and clone must be new, absolute paths outside it.
set -euo pipefail
rev=${1:?full commit}
target=${2:?new clone}
results=${3:?new results folder}
[[ "$rev" =~ ^[0-9a-f]{40}$ && "$target" == /* && "$results" == /* ]]
mkdir "$results"
exec >"$results/clean.txt" 2>&1
set -x
git clone --shared -nq . "$target"
cd "$target"
git checkout -q --detach "$rev"
test "$(git rev-parse HEAD)" = "$rev"
git merge-base --is-ancestor 4f3170981501a77365906f3593b863271de339e7 HEAD
git diff --exit-code 2b9e511e79ecdfb41669bf12a12dba7f8c433ed6 -- src assets build.py dist
test -z "$(git status --porcelain)"
(cd dist && sha256sum -c SHA256SUMS && unzip -Z1 Skybreak.zip && unzip -p Skybreak.zip |cmp - Skybreak.html)
python tests/verify.py
python build.py
git diff --exit-code -- dist
python tests/verify.py
python tests/test_file9.py dist/Skybreak.zip
rc=0
python tests/test_file9.py dist/Skybreak.zip --local >"$results/local.txt" 2>&1 || rc=$?
echo "file scheme exit $rc" |tee -a "$results/local.txt"
git diff --exit-code
test -z "$(git status --porcelain)"
echo "PASS reproducible build and offline routed load"
