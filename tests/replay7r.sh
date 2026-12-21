#!/bin/bash
# Fresh output per run, including failed browser attempts. Never run with timing gates.
set -eu
T=$1;V=$2;kind=$3;G=dist/Skybreak.html;D=docs/handoff/beta-7-revision
export OPENBLAS_NUM_THREADS=1
mkdir "$V"
sha256sum dist/Skybreak.* > "$V/inputs"
run(){
 local label=$1 rc=0;shift
 local log="$V/$label.txt"
 date -u > "$log";printf '%q ' "$@" >> "$log";printf '\n' >>"$log"
 "$@" >>"$log" 2>&1 || rc=$?
 date -u >> "$log"
 echo "$label $rc"|tee -a "$V/status"
}
test7(){
 for name in "$@";do run "$name" python "tests/${name}7.py" "$V/$name";done
}
case "$kind" in
 smoke)
  (run guards python tests/guards7r.py "$V/guards"
   run contrast python tests/contrast7r.py "$V/contrast"
   run inherit python tests/inherit7r.py "$V/inherit" "$T/Skybreak.html") &
  one=$!
  (run zoom python tests/zoom7r.py "$V/zoom";run probe python "$D/probe.py" "$G" "$V/probe" --check
   run short python tests/short7.py "$V/short";run lock python tests/lease7r.py "$V/lock" "$G") &
  two=$!
  wait "$one";wait "$two";;
 ui)
  (test7 screens targets keyboard options fingers drive) &
  one=$!
  (test7 paths train goals hold active
   run relay python tests/relay7.py closing5 "$V/relay"
   for k in 1 2 3 4 5;do run "gate$k" python tests/relay7.py edges6 "$V/gate$k";done) &
  two=$!
  (run priority python docs/handoff/beta-7/priority.py "$V/priority.json" --check
   run radio python tests/radio7.py "$V/radio" "$G" --check
   run hearing python docs/handoff/beta-7/hearing.py "$V/hearing.json"
   run doors python docs/handoff/beta-6/doors.py --out "$V/doors.json"
   run stress python docs/handoff/beta-6/stress.py --out "$V/stress.json"
   test7 audition
   run output python tests/output6.py "$V/output"
   run pixels python tests/clip5.py "$V/pixels" "$T/Skybreak.html"
   run voices python tests/voices7r.py "$V/voices" "$T/Skybreak.html"
   run state python tests/state7.py "$V/state" --film) &
  three=$!
  wait "$one";wait "$two";wait "$three";;
 film)
  for tag in before after;do
   src=$G;if [[ $tag == before ]];then src=$T/Skybreak.html;fi
   run "$tag-warning" python tests/warning7r.py "$V/$tag-warning" "$src"
   for name in classic bottom;do
    id=$tag-$name
    run "$id" python tests/live7r.py "$V/$id" "$src" "$name"
    if test -f "$V/$id/tap.flac";then run "$id-map" python tests/timeline7.py "$V/$id";fi
   done
  done;;
 raf)
  run raf python tests/raf7.py "$V/raf" "$T/Skybreak.html" "$G"
  run rapid python tests/respond7r.py "$V/rapid" "$T/Skybreak.html" "$G";;
 heap)
  for n in 1 2;do
   for sound in on off;do
    run "$sound$n" python tests/heap7.py "$V/$sound$n" "$sound" "$G"
   done
  done
  for tag in plain edit;do run "$tag" python tests/extend7r.py "$V/$tag" on "$G" "$tag";done;;
esac
sha256sum -c "$V/inputs"
