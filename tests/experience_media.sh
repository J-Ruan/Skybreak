#!/usr/bin/env bash
# Retain the native page's timeline, controller events and raw audio.
set -euo pipefail
T=$1
P=docs/reports/player-experience/film
mkdir "$P"
run(){
 local id=$1 rc=0;shift
 { date -u;printf '%q ' "$@";echo; } >>"$P/commands"
 "$@" >"$P/$id.txt" 2>&1 || rc=$?
 echo "$id $rc"|tee -a "$P/status"
}
for size in 844x390 568x320 320x568 1920x1080;do
 for tag in before after;do
  id=$tag-$size;dir="$T/$id"
  src=dist/Skybreak.html;if [[ $tag == before ]];then src="$T/Skybreak.html";fi
  if [[ $id == before-844x390 && -f "$T/before-844/tap.flac" ]];then dir="$T/before-844"
  else run "$id" python tests/experience_film.py "$dir" "$src" "$tag" "$size";fi
  if test -s "$dir/live.json";then
   if test ! -s "$dir/mapped.json";then run "$id-clock" python tests/timeline7.py "$dir";fi
   run "$id-remux" python tests/mux7f.py "$dir" "$P/$id.mp4"
   cp "$dir/live.json" "$P/$id.json"
   if test -s "$dir/mapped.json";then cp "$dir/mapped.json" "$P/$id-map.json";fi
   run "$id-check" ffprobe -v error -show_entries 'stream=codec_name,codec_type,width,height,duration,nb_frames' "$P/$id.mp4"
  fi
 done
done
