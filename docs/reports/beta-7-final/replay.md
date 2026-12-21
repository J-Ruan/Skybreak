# 在完整历史的干净副本复核

从已推送的固定证据提交开始。不使用浅克隆，不开 Python -O。所有游戏测试都运行 Chromium，使用隔离匿名数据。需要 Bash、Python、Playwright、系统 Chromium、NumPy、Pillow、中文字体、FFmpeg、Git、curl 和 unzip。避免在玩家档案里重放操作。脚本选用新目录，预算批次不得覆盖。

## 先核对版本与交接

[原命令和下载比对](before/integration.txt) · [版本](before/versions.txt) · [原件对照命令](before/commands) · [各自退出码](before/status) · [首包](first/status) · [游戏指纹](history/versions.csv)。交接资料来自 4995726，合并提交 7f271f9。包指纹为 c81337ae16b560e70303ef63d4c9b528523b4473d678d5cd7f873c95fa06fb06。包内逐件核验，内容与工作树一致。原件与两份下载对照通过，先保留旧失败，再修改源码。

~~~sh
set -eu
T=$(mktemp -d)
D=docs/handoff/beta-7-final
R=docs/reports/beta-7-final
G=dist/Skybreak.html
REV=$(git rev-parse HEAD)
git merge-base --is-ancestor 4f3170981501a77365906f3593b863271de339e7 HEAD
git diff --exit-code 4f31709 7f271f9 -- src assets build.py dist tests
git diff --exit-code 2b9e511 HEAD -- src assets build.py dist
git show 4995726:docs/handoff/Skybreak-Beta7-Final-Kit.zip >"$T/kit.zip"
sha256sum "$T/kit.zip"
unzip -q "$T/kit.zip" -d "$T/kit"
(cd "$T/kit" && sha256sum -c SHA256SUMS)
diff -qr "$D" "$T/kit"
git show 4f31709:dist/Skybreak.html >"$T/Skybreak.html"
git show 4f31709:dist/Skybreak.zip >"$T/Skybreak.zip"
(cd "$T" && sha256sum -c kit/baseline/game.sha256)
git show 395748d:dist/Skybreak.html >"$T/legacy.html"
git show db843c7:dist/Skybreak.html >"$T/b4.html"
git show 987162c:dist/Skybreak.html >"$T/b5.html"
git show 3cde495:dist/Skybreak.html >"$T/b6.html"
git show c343ae0:dist/Skybreak.html >"$T/first.html"
python tests/history7f.py "$T/old-audit"
~~~

用交接[原件步骤](../../handoff/beta-7-final/TESTS.md)在 4f31709 另开干净副本，切勿直接在本版跑旧审计。历史复算脚本先在真实原件重放错误，按[两项可追溯映射](history/README.md)补齐后重跑。当前游戏审计用下文新入口。

## 再做采集或只读复算

本次采集用时数小时。在本机采用 CPU 0–3 做预算，必须先检查核号、配额及渲染器，避免同时打包、录屏或执行其它测试。以 [CPU 与游戏信息](host.txt)、[执行时间和限频](times.txt)、[实际退出码](status)为准。脚本记录各阶段失败后继续，不能用最外层退出码签收。首包对照要在首包对应检出使用其 dist。HUD 取证和实际触摸分开，归属命令以终版为例。

~~~sh
export OPENBLAS_NUM_THREADS=1 CPUSET=0-3
python tests/hud7f.py "$T/hud" "$G"
python tests/plates7f.py "$T/plates" "$G"
python tests/aliases7f.py "$T/aliases" "$G"
python tests/impact7f.py "$T/impact" "$G"
bash tests/queue7f.sh "$T" "$T/run"
cat "$T/run/status" "$T/run/matrix/status"
cat "$T/run/suite/status" "$T/run/suite/"*/status.txt "$T/run/ui/status"
python tests/retainers7f.py "$T/holders" on "$G" edit 150
bash tests/follow7f.sh "$T" "$T/run/extra"
cat "$T/run/extra/status"
~~~

最后一个 150 是给去重器的配置参数，持有链脚本明确只运行 12 次。原 150 次与两组 300 次均由 queue7f.sh 分别采集。follow7f.sh 顺序运行带诊断的原生响应、实录、绘制分解，再做交互复验。[追加命令](extra/commands)按实测路径记录。[独立步骤状态](extra/status)和[最终版本复核](extra-run.txt)保留适配前的失败。若仅核查既有帧，无需重采。另开不启用 set -e 的终端或先 set +e，以下命令分别执行。原始 38 批预算、共享算法和独立复算预期各返回 1。任何命令的 2、数据缺失或格式异常均应追查。

~~~sh
python "$D/budget38.py" "$R/matrix/cost" "$G" > "$T/checked.csv"
python docs/handoff/beta-7-revision/budget.py "$R/matrix/cost" "$G" > "$T/shared.csv"
python tests/recount7f.py "$R" "$T/recount.json"
cmp "$T/checked.csv" "$R/final.csv"
cmp "$T/shared.csv" "$R/final.csv"
python tests/owners7f.py "$R" "$T/classes.csv"
python tests/extract7f.py "$R" "$T/metrics"
python tests/timing7f.py "$R/extra" "$T/metrics"
~~~

## 干净检出与传输

~~~sh
bash tests/checkout7f.sh "$REV" "$T/clean" "$T/build"
cat "$T/build/clean.txt" "$T/build/local.txt"
cd "$T/clean"
(cd docs/reports/beta-7-final && sha256sum -c SHA256SUMS)
python docs/handoff/beta-7-final/tables.py check
python tests/audit7final.py
python tests/audit7final.py --negative
bash tests/retrieve7f.sh "$REV" "$T/download"
~~~

三表检查 1 表示仍有未过项目。独立审计返回 0 只表示元数据、文件、实测和结论一致，实际签收状态见 release assessment。负例将在独立副本依次删除证据、把路径填到指纹列、填合法长度的伪指纹、删确认样本、复用帧、改写失败批。每次都需返回 2 并报出相应错误。清单仅排除自引用和后续 audit 目录。首轮 cmp 成功无输出的文件由状态表及空字节指纹单独核对。

[候选干净复建](package/clean.txt)含校验、构建、逐字节比对、离线路由刷新与工作区检查。[真实 file 协议日志](package/local.txt)单独留错。远端只正常快进 review，传输检查按固定提交下载并逐个与 Git 对象比较，最后检查 ZIP 唯一成员并解压逐字节比对。以交付消息中的证据提交运行整套命令，保留早期版本下载不变。

补充的两项历史只读核对和双响分析可单独复跑，前一项需要访问 GitHub。

~~~sh
python tests/history7.py "$T/history"
python docs/handoff/beta-7/measure.py docs/handoff/beta-6/baseline/mix.wav docs/handoff/beta-7/baseline/mix.wav "$R/suite/fixes/mix/mix.wav"
~~~

录制时先运行 timeline7.py。部分 FFmpeg 版本外推最后一帧，首次时长校验失败，故另用 [mux7f.py](../../../tests/mux7f.py) 按实际末时刻向上取齐到 20 fps 的下一帧。保留原采集的所有 JPEG、mapped.ffconcat 和 FLAC 到重封装完成。原始采集目录仅供本机工作。提交的有声成片名为 aligned.mp4。用[逐流解码检查](../../../tests/footage7f.py)验证帧序、声轨采样数、时长及操作，另保留静音对照。

~~~sh
for k in before after repeat
do
  python tests/mux7f.py "$T/run/extra/$k" "$T/$k.mp4"
done
python tests/footage7f.py "$R/extra"
~~~

旧 options7.py 和首轮适配都留有失败记录。要重放首轮适配，可在工作树根目录用下列两条独立命令。前者预期可能在异步提交前读取，取决于调度。后者等成功关闭，使用原脚本限时。follow7f.sh 再次运行会采用仓库内的后者。本次实测的初次输出和独立复测分别保存。

~~~sh
PYTHONPATH=tests python "$R/iterations/options/first.py" "$T/first-options"
python tests/options7f.py "$T/repeated-options"
~~~
