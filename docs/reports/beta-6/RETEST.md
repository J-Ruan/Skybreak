# 重跑说明

使用仓库根目录和匿名浏览器上下文。脚本依据仓库内的 Playwright、Chromium、Python 3、NumPy、FFmpeg 与中文字体环境。测量使用 Linux 软件渲染。运行时解压游戏只需支持 WebGL 的浏览器。源素材已经内联，不需要在线语音或重制模型。

## 版本与归档

从包含本报告的评审提交取测试脚本。游戏文件与 afe97e0 相同。所有路径都使用新目录，禁止复用已采集的目录。构建不会替换基线指纹。用 Bash 从根目录运行。

```sh
set -eu
mkdir -p test-output
T=$(mktemp -d test-output/retest6-XXXXXX)
export OPENBLAS_NUM_THREADS=1
for item in b4:db843c7 b5:987162c rules:b31c92f perf:3eb2c20 first:904a2dd full:4b29385 revised:afe97e0
do
  git show "${item#*:}:dist/Skybreak.html" > "$T/${item%:*}.html"
done
D=docs/handoff/beta-6
(cd "$D" && sha256sum -c SHA256SUMS)
python tests/verify.py
python build.py
git diff --exit-code -- dist
python tests/verify.py
(cd dist && sha256sum -c SHA256SUMS)
cmp "$T/revised.html" dist/Skybreak.html
python tests/test_game.py
python tests/test_file9.py
```

本地协议另运行 `python tests/test_file9.py --local`。遇到策略拦截应留存错误。本轮没有尝试绕过。本地服务器、内存路由与此项分开。早期收尾的历史下载、指纹和原探针见 [FIXES](FIXES.md)。旧包脚本 review5 和历史预算表只对 987162c 的游戏有效。

## 游戏与声音

```sh
V=$T/current
mkdir "$V"
for group in fixes tactics archive maps port
do
  bash tests/regression6.sh "$V/$group" "$group"
  cat "$V/$group/status.txt"
done
python tests/paired6.py "$V/lock-b5" "$T/b5.html" --lock
python tests/paired6.py "$V/lock-rules" "$T/rules.html" --lock
python tests/paired6.py "$V/lock-revised" "$T/revised.html" --lock
python tests/deltas6.py "$V/lock-revised" "$V/lock-b5" "$V/lock-rules" > "$V/lock-diff.json"
python tests/access6.py "$V/access"
python tests/salvo6.py "$V/salvo"
python tests/space6.py "$V/space6"
python tests/events6.py "$V/events"
python tests/output6.py "$V/output"
python tests/warm6.py "$V/unlock"
python tests/twins6.py "$V/live" --live
python tests/lifetime6.py "$V/lifetime"
python tests/rays6.py "$V/traversal"
python tests/field6.py "$V/field"
python tests/continuity6.py "$V/continuity"
python tests/focus6.py "$V/focus"
python tests/heap6.py "$V/heap"
python tests/blind6.py "$V/space6" "$V/blind"
python tests/report6.py "$V" "$T/revised.html"
python tests/clip5.py "$V/views" "$T/full.html"
python tests/visible6.py "$V/visible" "$T/full.html" "$T/revised.html" town royale
python tests/film6.py "$V/film" "$T/b5.html" both
python tests/film6.py "$V/more" "$T/b5.html" after passage sun drive
```

regression6 逐条记退出码，便于 file 协议被禁时继续收集其他失败。看各目录 status.txt，不能只看总脚本退出。受控场景用 fixture 调起真实游戏逻辑。field6 可以加单项名 space、hidden、special、zone、contract、relay、walk、trajectory。salvo6 只测发射，清掉前一个样本的在途弹。events6、film6、field6 和整局控制另测在途结果。space6 的远距离用已捕获的合法配置重放声源，不命令越界 AI 开火。旧脚本中 NaN、Infinity 表示未按下、无期限等哨兵。归档先复制，再对副本用 `python tests/strict5.py 目录` 给这些标记加引号。声音浮点样本必须全部有限。

## 相对开销

单独运行，不能与其他浏览器、录制或编码工作重叠。这里使用本机允许的 CPU 0–3。30 帧预热，120 帧采样，每对逐帧保留。P95 取排序第 114 值，P50 取中位，汇总取每对增量的中位。P50 上限 +5%，P95 上限 +10%。首对超过阈值的场景自动补足三对。单独运行 pairs6 时任一场景超预算会返回非零。

```sh
taskset -c 0-3 python tests/cost6.py "$T/b5.html" "$T/revised.html" "$V/on" --confirm town opening raid
taskset -c 0-3 python tests/cost5.py "$T/b4.html" "$T/revised.html" "$V/debt" --confirm royale opening
taskset -c 0-3 python tests/cost5.py "$T/b5.html" "$T/revised.html" "$V/final" --confirm defuse royale raid opening
taskset -c 0-3 python tests/cost5.py "$T/b5.html" "$T/revised.html" "$V/final" town bridge range team
taskset -c 0-3 python tests/cost6.py "$T/revised.html" "$T/revised.html" "$V/switch" --switch town opening raid
python tests/budget5.py "$T/b5.html" "$T/revised.html" "$V/final" > "$V/budget.md"
for pair in b5:on b4:debt b5:final revised:switch
do
  python tests/pairs6.py "$T/${pair%:*}.html" "$T/revised.html" "$V/${pair#*:}" || echo "超限或校验失败 $pair"
done
```

cost6 复用 cost5 固定输入、视口和读回。港区改成雨天。每帧推进三个 10 ms 游戏步后调用声音更新。每行末尾新增两列为真实 AudioContext 时间和雨量。模拟开销在第 17 列，渲染和同步等待为第 18 列。同步读回、软件 GPU、批处理和操作系统调度使这些数值不适合换算玩家帧率。budget5 内部的历史注释与当前版本名不同，按传入文件的 SHA-256 解读。

另可运行 `python tests/lifetime6.py "$V/extended" --extended`，把 32 人进退从 10 次追加至 30 次。采集目录中的纯文本末尾空格和空行在入库前统一清理。
