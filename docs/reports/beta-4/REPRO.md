# 复验和证据边界

## 游戏与构建

本报告所在评审提交的游戏树与 [ddffd41](https://github.com/J-Ruan/test1/commit/ddffd419f43dcfe1a3016885b43180f116a699b4) 相同。不要从正式版开始。使用 Python 3、Playwright、Chromium、FFmpeg（libwebp、libx264、drawtext）和 Noto Sans CJK。旧档和换弹对照需要本地已有 skybreak-beta-1、skybreak-beta-1-5 标签。原始任务书和三份基线保留在 [beta-4](../../handoff/beta-4/TESTS.md)。

在干净的评审副本根目录运行。浏览器使用临时档案，常规测试在断网的内存 HTTPS 页面载入原件。所有涉及时限的控制样本仿真步长为 10 ms。图形帧耗另外以 performance.now 和同步读回衡量。下列命令的输出目录与报告分离。

```sh
set -e
D=docs/handoff/beta-4
mkdir -p test-output
T=$(mktemp -d test-output/recheck-XXXXXX)
git show 2e6f6ef:dist/Skybreak.html > "$T/base.html"
python tests/verify.py
python build.py
git diff --exit-code -- dist
python tests/verify.py
(cd "$D" && sha256sum -c SHA256SUMS)
python "$D/range_check.py" --expect after --out "$T/range.json"
python "$D/retake.py" --out "$T/retake.json"
python "$D/rounds.py" --out "$T/rounds.json"
python "$D/summarize.py" "$T"
python docs/handoff/beta-3/probe.py --out "$T/shooting.json" --compare docs/handoff/beta-3/baseline.json
python tests/lab4.py "$T/lab"
python tests/grid4.py "$T"
python tests/active4.py "$T/active"
python tests/active4.py "$T/paired" --paired
for test in rules4 matches4 edge4
do
  python "tests/$test.py" "$T"
done
for test in guard4 assets4 intro4
do
  python "tests/$test.py" "$T/$test.json"
done
for test in directions firecheck feedback_checks feedback_wall feedback_controls feedback_edges feedback_gallery test_file9 test_entry8 test_game articulation modes test_upgrade_b15 compare
do
  python "tests/$test.py" > "$T/$test.txt" 2>&1
done
python tests/clip4.py "$T/clip"
python tests/cost4.py "$T/base.html" dist/Skybreak.html "$T/cost" opening team range defuse royale
if [ ! -f "$T/cost/opening-1.json" ]; then
  python tests/cost4.py "$T/base.html" dist/Skybreak.html "$T/extra-cost" opening --supplement
  cp "$T"/extra-cost/opening-*.json "$T/cost/"
fi
python tests/summary4.py "$T/cost"
```

端到端帧耗需在其他回归全部结束后单独运行。附加十人开局固定测三对。clip4 要求本地带有旧游戏 a8a1c56 的历史，测量修正前后同机位整帧像素哈希。运行 `python tests/summary4.py docs/reports/beta-4/initial-cost` 可重算修正前的超限。

本地文件协议另行运行 `python tests/test_file9.py --local`。托管 Chromium 返回 ERR_BLOCKED_BY_ADMINISTRATOR，失败发生在打开文件时，未执行页面代码。未修改浏览器策略。[原始日志](regression/local.txt)。从 ZIP 解压后在断网内存路由启动的检查通过。

旧版复跑使用资料合并点 4d9b672，遵照任务书第 1 节的 before 命令。在该点三个 JSON 与交接包逐字节一致。中间提交 c7e0c4a 可以独立检出验证 B3-22。[脚本目录](../../../tests/) 中原 14 个回归未改断言。Intro4 额外记录四尺寸的首 500 ms 音频调用，较长的 15 秒检查由 test_entry8 完成。方向和手势测试均使用真实游戏 HUD 或事件入口，触控仅模拟。

## 读数据

- [trace.json](final/trace.json) 复用只读的 retake.SCENARIO，插入只读事件接收器、每步操作不变量检查和每 250 ms 的位置快照。去掉这两种附加记录后与原脚本的 96 条结果完全相同。根目录运行 `python tests/report4.py docs/reports/beta-4` 可重算 [对抗表](cases.csv) 与 [分层统计](strata.txt)。
- log 列依次为相对毫秒、事件、角色、生命序号、任务、来源、上次确认的游戏秒、己方位置、记忆位置、事件附加值。route 给出 ETA、计入状态的代价和剩余秒，handoff 为上一人、ETA、余秒，acquire 为目标与最早开火时间，path 为目标 x/z、路径长度（节点数）、导航版本，death 为原因和来源 ID。frames 每行是毫秒及存活角色的 ID、x、z、朝向、任务、焦点、是否操作、余弹。默认未装采样器，不写档。
- [rules](final/rules.json) 的路径失败场景临时插入围挡并重建导航，其余射线检查使用地图原门。lastWindow 先在实际射线上建立相同目视，再比较剩余 11、5.16、5 秒。受控声音在上次感知后 10 ms 发出。最初把声音注入在扫描完成的同一时间戳，未被下一次采样拾取。实际相同时间戳的声音仍可能遗漏。
- [matches](final/matches.json) 的大逃杀先自然推进 54 秒，再隔离治疗、逼圈、车声。首次噪声探针沿用对局结束时的死亡和声源状态，无法保证发声者存活。复验把玩家设为已着陆存活，清旧脉冲，使用真实车辆对象和噪声入口，未跑完整驾驶路线。撤离使用空出发清单，接应段单独推进真实交互与结算。经典五波使用受控生成、清场和升级，未声称自然通关。
- [active](final/active.json) 的四场为完整练习赛。脚本只用自身位置和公开点，自动行走与间歇开火，不主动瞄头，不能代表玩家水平。另测站点 F 交接、唯一幸存者、键鼠及合成触摸。测试时没有真人参与。默认主动样本只固定比赛种子，不保证不同运行得到相同比分。`--paired` 用同一套脚本比较港区剔除前后的 HTML，另在浏览器初始化时给两版相同的随机序列，只测整局，不复用触摸片。
- [assets](final/assets.json) 的买卖与干员切换在账本副本中执行。额外对称性检查各方移出同一角色位，仅看人数相等时的结果偏向。默认八场、性能采样和游戏本身保持原人数。该附加样本不并入默认统计。

## 重录

```sh
python tests/film4.py "$T/film"
python tests/film4.py "$T/more" extra before after
python tests/encode4.py "$T/encoded" "$T" main more
```

需先运行 active4 生成手机镜头。编码器读取最近一次变动 dist/Skybreak.html 的提交缩写，核验两侧原始记录绑定的游戏指纹。编码脚本只并排放入原帧并补标题栏，标题固定对应上述两版。每段初始化、按键和单次干预均在 [film4.py](../../../tests/film4.py) 和 [fixtures4.js](../../../tests/fixtures4.js) 中。更多细节见 [审片页](FILM.md)。

## 离线核对已提交证据

在完整评审副本运行 `python tests/review4.py`，再运行 `python tests/summary4.py docs/reports/beta-4/cost`。前者比对原始 70 条验收要求、相对路径、旧版复跑、候选包、录像索引、七份回下载指纹、画面哈希、整局配对和各场景采样规模。后者根据逐帧原始数据重算中位数、P95 和开销。核对指纹不会自动判定画面质量或玩家体验。
