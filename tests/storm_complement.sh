#!/bin/bash
# Run only after the main queue has finished, never during timed pairs.
set -eu
T=$(realpath "$1")
R=docs/reports/afterstorm
GAME=32820bd31eccc39fd6a4dd654d34a6e83dbf68fa
git diff --exit-code "$GAME" -- src assets dist build.py
test -s "$T/inspect-1280x720/tap.flac"
test -s "$R/film/origin-first.txt"
if ! test -f "$R/film/inspect-1280x720.json";then
 bash tests/storm_media.sh "$T" inspect || echo 'inspect processing incomplete'
fi
if ! test -e "$R/logs/decode.txt" && test -f "$R/film/inspect-1280x720.json";then
 bash tests/storm_run.sh decode logs '同次采集九段解码，逐项验证恢复改装页的事件来源' python tests/storm_decode.py "$GAME" || echo 'check media'
fi
if ! test -e "$R/repair/overlays.txt";then
 bash tests/storm_run.sh overlays repair '仅检查独立比稿页及参考图，非游戏帧' python tests/storm_proof.py "$R/overprint" || echo 'check overlays'
fi
git diff --exit-code "$GAME" -- src assets dist build.py
if ! test -e "$R/repair/clues.txt";then
 bash tests/storm_run.sh clues repair '首组只等到切换场景，补验六章画面在实际提交后的状态' python tests/storm_clues.py "$R/repair/clues" dist/Skybreak.html 1280x720 || echo 'check clues'
fi
if ! test -e "$R/repair/restore-missing.txt";then
 bash tests/storm_run.sh restore-missing repair '低档标签崩溃，仅补中断的档位，原始落盘保留' python tests/storm_loss.py "$R/repair/restore" dist/Skybreak.html || echo 'check context'
fi
