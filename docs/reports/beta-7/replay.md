# 复验方法

所有路径从仓库根运行。重跑全套回归可用独立工作树 `git worktree add --detach ../b7-matrix 87045b4`，进入该目录执行下文命令。这一提交含测试脚本和 2389280 的游戏。当前 review 最新包 395748d 的 [驾驶、输入与下载复验](driving/) 直接在评审工作树中执行。仅在隔离的匿名浏览器中操作，若设备有限，按下列顺序分批运行。不要同时测性能或录制。脚本不会使用个人档案。

## 先复算已有证据

在当前评审版本的完整 Git 仓库中运行 `python tests/verify.py` 和 [`python tests/audit7.py`](../../../tests/audit7.py)。后者只读取本地 Git 对象、下载包和报告。它核对内联样式替换、各批 HTML 指纹、各组三对的原始帧统计、按键命中、警告和验收表证据路径。退出成功表示证据一致。超预算仍按输出和验收表判定失败。没有完整历史时，先按任务书获取对应对象。

## 基线和快速检查

需要 Python 3、NumPy、Playwright、可在 PATH 中调用的 Chromium、中文字体、FFmpeg、Git。运行 [任务书原命令](../../handoff/beta-7/TESTS.md) 前先核实分支是否已推进。复验本提交时固定旧件，不要把当前 review 当上轮。

```sh
T=$(mktemp -d)
echo "$T"
D=docs/handoff/beta-7
G=dist/Skybreak.html
git diff --exit-code 2389280 HEAD -- src assets dist build.py
git show db843c7:dist/Skybreak.html > "$T/b4.html"
git show 987162c:dist/Skybreak.html > "$T/b5.html"
git show 3cde495:dist/Skybreak.html > "$T/b6.html"
python build.py
python tests/verify.py
git diff --exit-code -- dist
(cd dist && sha256sum -c SHA256SUMS)
unzip -Z1 dist/Skybreak.zip
unzip -p dist/Skybreak.zip | cmp - "$G"
(cd "$D" && sha256sum -c SHA256SUMS)
python "$D/priority.py" "$T/strict.json" --check
python "$D/hearing.py" "$T/hearing.json"
python "$D/layout.py" "$T/ui"
python docs/handoff/beta-6/doors.py --out "$T/doors.json"
python docs/handoff/beta-6/stress.py --out "$T/stress.json"
python docs/handoff/beta-6/mix.py --out "$T/mix"
python "$D/measure.py" docs/handoff/beta-6/baseline/mix.wav "$D/baseline/mix.wav" "$T/mix/mix.wav"
```

六组旧件只在包含旧游戏的独立工作树重放。探针默认读取当前 dist。原始版本与无声卡控制实验在 [baseline](baseline/)，候选在 [quick](quick/)。布局探针会在设置对话框打开后继续测底层按钮，底层不能接收点击是正确的。只统计顶层操作的脚本为 screens7。

## 操作、音频和历史套件

```sh
export OPENBLAS_NUM_THREADS=1
for name in train paths options keyboard fingers screens goals targets hold active audition; do
  python "tests/${name}7.py" "$T/$name"
done
python tests/radio7.py "$T/radio" "$G" --check
bash tests/regression7.sh "$T/suite"
python tests/test_game.py
python tests/relay7.py closing5 "$T/relay"
for n in 1 2 3 4 5; do
  python tests/relay7.py edges6 "$T/gate$n"
done
python tests/clip5.py "$T/pixels" "$T/b6.html"
for n in 1 2; do
  for sound in on off; do
    python tests/heap7.py "$T/$sound$n" "$sound" "$G"
  done
done
```

regression7 逐条保留退出码。核对五个子目录的 status.txt 及 suite/status，不能只看最后进程。test_file9 的本地协议检查若受策略限制应保留错误。请勿放开安全策略。普通离线检查用浏览器内拦截固定地址返回原始 HTML，禁止联网。历史输出中无穷大哨兵用 strict5 转成同名字串，去掉文本行尾空格，数值与失败回溯保留。

|旧件检查|本次观察与等价复测|
|---|---|
|[active4](suite/tactics/log/active4.txt)|第一站键盘操作消隐触控键后直接找第二站 F，得到空位置。[active7](deep/active.txt) 增加一次真实触屏手势，确认无开火或互动残留，保留双站裁决。|
|[closing5](suite/fixes/log/closing.txt)|同一输入方式切换问题。[relay7](deep/relay.txt) 在触控组恢复触屏后再量键，临界时刻和信用归属断言未改。|
|[edges6](suite/fixes/log/edges.txt)|原脚本及 edges2 至 edges5 混用键盘和触控，未先切换输入方式。[第一次补测](deep/retry1.txt) 中 Playwright 仍报告画布拦截。以 getBoundingClientRect 和 elementFromPoint 核对 [实际落点](deep/targets/)，然后用浏览器触摸坐标点 KeyG 和 KeyB。保留 F 持有、防夹、背包和重量断言，连续五轮。|
|[test_game](suite/archive/log/test_game.txt)|并发时经典模式点击已送达，等待导航超过默认 30 秒。负载降低后原脚本原超时 [复跑](deep/again.txt)。初次超时保留。|
|[多指](ui/fingers7.txt)|首次在浏览器送达取消前检查。复测只等指针消息，再推进下一组模拟步，保留原开火、位移和松开断言。|
|[持有交互](deep/hold.txt)|首次在固定时钟两个步之间按下并释放 F，游戏未读到，接应未启动。改为按下跨过四步后松开，测试离圈中断与再次接应 [五轮](deep/keys.txt)。|
|[试听](deep/audition.txt)|原读数包含静音切换时上一声的输出尾段。保留整段峰值，另报前 20 ms 与稳态。检查静音没有新声源和战术事件，见 [复测](deep/relisten/audition.json)。|

## 审片与计时

```sh
for scene in cold multi ledger; do
  python tests/live7.py "$T/$scene" "$G" "$scene"
  python tests/timeline7.py "$T/$scene"
done
python tests/film7.py "$T/film" "$T/b6.html" both muteA voiceB passage bag exit
python tests/raf7.py "$T/raf" "$T/b6.html" "$G"
python tests/trace7.py "$T/b6.html" "$G" "$T/trace" opening town raid
bash tests/budget7.sh "$T" "$T/cost" "$G" full
bash tests/confirm7.sh "$T" "$T/cost" "$G"
```

同机采集使用 Linux x86_64，Chromium 156.0.8078.79，Intel Xeon Platinum 8573C，CPU 配额 4 核。计时进程绑定 0–3。若本机允许的核不同，在命令前指定 CPUSET 并另报机器。不同环境数据分列。cost5、cost6 与 pairs6 保持原样。另一次带计数的 trace7 只作定位。输入到第二个 RAF 是页面绘制机会的近似值，不能当作物理屏幕延时。盲听只供受试者用耳机或外放匿名作答，先听 [题目](suite/blind/trials.flac) 并填 [空表](suite/blind/listening.csv)，最后才打开 key.csv。

包内计数汇总可复制整个报告目录，在副本上执行 `python tests/summarize7.py 报告副本路径`。身份与版本查询用 [history7.py](../../../tests/history7.py)，仅这项需要 GitHub 网络。

同包的重复准备与受控状态补充用以下命令。首次原生帧尝试的脚本固定在 [4253583](https://github.com/J-Ruan/test1/blob/4253583/tests/raf7.py)。重测记录每次点击前的矩形及其后实际收到的事件，模式切换后额外记录七个 RAF，若首次进入未成功会保留状态。

```sh
python tests/state7.py "$T/state"
python tests/state7.py "$T/statefilm" --film
python tests/repeat7.py "$T/repeat" "$G" repeat
python tests/timeline7.py "$T/repeat"
```
