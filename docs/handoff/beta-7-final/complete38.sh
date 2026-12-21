#!/usr/bin/env bash
# Run after matrix7r.sh in the same environment. This adds only the four
# missing historical confirmations. It never replaces an existing batch.
set -eu
T=$1
V=$2
G=$3
: "${CPUSET:?set CPUSET to the same cores used for matrix7r.sh}"
export OPENBLAS_NUM_THREADS=1
test -s "$V/inputs"
sha256sum -c "$V/inputs"
test ! -e "$V/complete38.txt"
exec > "$V/complete38.txt" 2>&1
extra_scene(){
  local group=$1 scene=$2 script=$3 base=$4
  local dir="$V/cost/$group-extra"
  if compgen -G "$dir/$scene-*.json" > /dev/null; then
    for index in 0 1 2; do test -s "$dir/$scene-$index.json"; done
    echo "already measured: $group $scene"
    return
  fi
  date -u
  taskset -c "$CPUSET" python "tests/cost$script.py" "$base" "$G" "$dir" --confirm "$scene"
}
extra_scene b5-silent defuse 5 "$T/b5.html"
extra_scene b6-on raid 6 "$T/b6.html"
extra_scene b6-silent bridge 5 "$T/b6.html"
extra_scene b6-silent royale 5 "$T/b6.html"
sha256sum -c "$V/inputs"
date -u
