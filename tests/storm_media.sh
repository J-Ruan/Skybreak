#!/bin/bash
# One acquisition per size/build, with checkpoints in scratch. Reuse only
# complete, matching sessions. Keep earlier failed recordings and commands.
set -euo pipefail
T=$(realpath "$1"); V=docs/reports/afterstorm/film
G=dist/Skybreak.html
mkdir -p "$V"
if [[ $# == 1 ]];then set -- "$T" 568x320 320x568 844x390 1920x1080 inspect;fi
for size in "${@:2}";do
 modes="before after";driver=storm_film
 if [[ $size == inspect ]];then modes=inspect;size=1280x720;driver=storm_inspect;fi
 for tag in $modes; do
  key=$tag-$size
  src=$G
  if [[ "$tag" == before ]]; then
    src=$T/download.html
    git show 11b3e82:dist/Skybreak.html | cmp - "$src"
  fi
  D=$T/$key
  run(){
    local label=$1;shift
    bash tests/storm_run.sh "$key-$label" film '同路线原声与合成帧，一次采集' "$@"
  }
  if ! test -f "$D/tap.flac";then run live python "tests/$driver.py" "$D" "$src" "$tag" "$size";fi
  python - "$D" "$src" <<'PY'
from pathlib import Path
import hashlib,sys,json
D=Path(sys.argv[1])
d=json.loads((D/'live.json').read_bytes())
assert not d['errors'] and d['html']==hashlib.sha256(Path(sys.argv[2]).read_bytes()).hexdigest()
assert '09' in d['views']
sys.path.insert(0,'tests')
from storm_origin import validate
validate(d,D.name.startswith('inspect-'))
assert len(d['frames'])>20 and d['chunks']>1
PY
  if ! test -e "$D/mapped.json";then run map python tests/storm_map.py "$D";fi
  if ! test -e "$V/$key.mp4";then run mux python tests/mux7f.py "$D" "$V/$key.mp4";fi
  if ! test -e "$V/$key-test.txt";then run test ffprobe -v error -show_entries stream=codec_name,codec_type,width,height,duration,nb_frames "$V/$key.mp4"; fi
  if ! test -e "$V/$key-volume.txt";then run volume ffmpeg -nostdin -hide_banner -i "$V/$key.mp4" -vn -af volumedetect -f null -;fi
  cp -n "$D/live.json" "$V/$key.json"
  cp -n "$D/mapped.json" "$V/$key-clock.json"
  if ! test -d "$V/$key";then cp -r "$D/images" "$V/$key";fi
 done
done
