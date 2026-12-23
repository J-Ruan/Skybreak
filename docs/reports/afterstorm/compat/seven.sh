#!/bin/bash
# Isolate the game package, keep every failed command, never tune timing here.
set -eu
V=$1
test ! -e "$V"
mkdir -p "$V"
export OPENBLAS_NUM_THREADS=1
sha256sum dist/Skybreak.* >"$V/game.txt"
run(){
 local label=$1 rc=0;shift
 local log="$V/$label.txt"
 printf '%q ' python "$@" >"$log";printf '\n' >>"$log"
 python "$@" >>"$log" 2>&1 || rc=$?
 echo "$label $rc"|tee -a "$V/status"
}
old(){
 bash docs/reports/afterstorm/compat/six.sh "$V/$1" "$1" >"$V/$1.txt" 2>&1
 echo "end $1";grep -v ' 0$' "$V/$1/status.txt" || :
}
(
 old maps;old port
 run rays tests/rays6.py "$V/rays"
 run events tests/events6.py "$V/events"
 run access tests/access6.py "$V/access"
 run output tests/output6.py "$V/output"
) &
maps=$!
(
 old tactics;old fixes
 run salvo tests/salvo6.py "$V/salvo"
 run continuity tests/continuity6.py "$V/continuity"
 run field tests/field6.py "$V/field"
 run focus tests/focus6.py "$V/focus"
) &
ai=$!
(
 old archive
 run space6 tests/space6.py "$V/space6"
 run blind tests/blind6.py "$V/space6" "$V/blind"
 run live tests/twins6.py "$V/live" --live
 run lifetime tests/lifetime6.py "$V/lifetime"
 run heap tests/heap6.py "$V/heap"
) &
ar=$!
wait "$ai";wait "$ar";wait "$maps"
run unlock tests/warm6.py "$V/unlock"
run report tests/report6.py "$V" dist/Skybreak.html
sha256sum --check "$V/game.txt"
