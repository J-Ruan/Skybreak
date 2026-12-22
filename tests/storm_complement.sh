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
if grep -q 'Target crashed' "$R/package/route.txt" && ! test -e "$R/repair/extracted.txt";then
 bash tests/storm_run.sh extracted repair '干净检出适配路线崩溃，核验同版 ZIP 与原断言后单独接续' bash -ec 'git show 32820bd3:dist/Skybreak.zip|cmp - dist/Skybreak.zip; git diff --exit-code d83c15e6 -- tests/experience_file.py tests/test_file9.py; python tests/experience_file.py dist/Skybreak.zip' || echo 'check offline'
fi
if grep -q 'Target crashed' "$R/control/bolt.txt" && ! test -e "$R/repair/bolt.txt";then
 bash tests/storm_run.sh bolt repair '中断操作时标签崩溃，使用合并进程继续验证 M24 真实触发' python tests/storm_bolt.py dist/Skybreak.html "$R/repair/bolt" || echo 'check bolt'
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
if grep -q "can't start new thread" "$R/repair/twins.txt" && ! test -e "$R/repair/stock-synchronous.txt";then
 bash tests/storm_run.sh stock-synchronous repair '只改截图写盘方式，恢复两件实物测试' python tests/storm_twins_save.py "$R/repair/stocksync" "$T/download.html" || echo 'check twins'
fi
if grep -q 'Target crashed' "$R/repair/gate4.txt" && ! test -e "$R/repair/gate4-missing.txt";then
 bash tests/storm_run.sh gate4-missing repair '第四现场浏览器中途崩溃，只恢复这一条未完路径' python tests/relay7.py edges6 "$R/repair/gate4-missing" || echo 'check fourth run'
fi
if ! test -e "$R/repair/recover/status";then
 mkdir -p "$R/repair/recover"
 part(){
  local k=$1 rc=0;shift
  bash tests/storm_run.sh "resume-$k" repair '只接续未回传的声音样本，原始事件与断言不变' "$@" || rc=$?
  echo "$k $rc"|tee -a "$R/repair/recover/status"
 }
 part live python tests/storm_audio_resume.py live
 part output python tests/storm_audio_resume.py output
 part unlock python tests/warm6.py "$R/repair/recover/unlock"
 if grep -q '^output 0' "$R/repair/recover/status";then
  part tables python tests/storm_audio_report.py
 fi
fi
if grep -q 'AudioContext encountered' "$R/control/process.txt" && ! test -e "$R/control/sampler.txt";then
 if bash tests/storm_run.sh sampler control '声音进程诊断，保留成功的关闭侧，主队列退出后接续其余状态' python tests/storm_process_resume.py "$R/process";then
  bash tests/storm_run.sh process-table control '复算采样，保留首次缺项错误' bash -c 'python tests/experience_process_check.py "$1/process" >"$1/process-full.csv"' _ "$R" || echo 'check process table'
 fi
fi
if ! test -e "$R/isolation/lab-build.txt";then
 bash tests/storm_fieldlab.sh "$T"
fi

if grep -q 'Target crashed' "$R/more/diag.txt" && ! test -e "$R/control/instrument.txt";then
 bash tests/storm_run.sh instrument control '接续绘制和同步采样，保留既有开局关闭侧，诊断不计分' python tests/storm_inspect_resume.py dist/Skybreak.html dist/Skybreak.html "$R/repair/trace" --switch opening town raid royale bridge || echo 'review trace'
fi
