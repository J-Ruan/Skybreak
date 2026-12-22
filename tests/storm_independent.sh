#!/bin/bash
# The disposable worktree and run logs live outside the candidate repository.
set -eu
T=$(realpath "$1")
V=docs/reports/afterstorm/package
test ! -e "$V"
test ! -e "$T/clean-game"
git diff --exit-code 32820bd3 HEAD -- src assets build.py dist
git -c checkout.workers=1 worktree add --detach --quiet "$T/clean-game" HEAD
(cd "$T/clean-game";bash tests/storm_clean.sh "$T/clean-evidence" package)
cp -r "$T/clean-evidence" "$V"
