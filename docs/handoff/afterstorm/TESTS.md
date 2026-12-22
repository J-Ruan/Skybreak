# 执行手册 · 一份终包，一套原始证据

[返回任务书](README.md) · [逐页要求](ART.md) · [性能口径](PERFORMANCE.md) · [原 178 项](inherited.csv) · [本次 18 项](checklist.csv) · [七页比稿](visual.csv)

## 1　接手只校准一次

使用完整 Git 历史、Bash、Python 3.10+、Playwright、Chromium、FFmpeg、中文字体、NumPy、unzip 和原回归依赖。禁用 Python 优化。先下载交接包，按 [main 索引](https://github.com/J-Ruan/test1/blob/main/docs/handoff/README.md) 核对 ZIP 指纹，解压到独立目录，包根执行 `sha256sum -c SHA256SUMS`。任务书目录内还原相同指纹。以下从仓库根分段执行，保留同一 shell 的变量，留意每条退出码。

~~~bash
git fetch origin main develop review --tags
BASE=197d790b6ee67ea5afeda2ba804a344058275cdb
OLD=11b3e82dbaeb763d2fe33b6a2c5fcf59daaf521f
git merge-base --is-ancestor "$BASE" origin/review
git log --oneline "$BASE"..origin/review
git diff --stat "$BASE" origin/review -- src assets build.py dist tests
git diff --exit-code "$OLD" "$BASE" -- src assets build.py dist
T=$(mktemp -d "$PWD/../afterstorm.XXXXXXXX")
git worktree add --detach "$T/original" "$BASE"
git worktree add -b feature/afterstorm "$T/work" origin/review
cd "$T/work"
POINT=$(git rev-parse HEAD)
git merge --no-edit origin/develop
git diff --exit-code "$POINT" HEAD -- src assets build.py dist
D=docs/handoff/afterstorm
P=docs/handoff/player-experience-revision
R=docs/reports/afterstorm
G=dist/Skybreak.html
(cd "$D" && sha256sum -c SHA256SUMS)
(
  set -e
  cd "$T/original"
  (cd dist && sha256sum -c "$T/work/$D/baseline/game.sha256")
  python tests/verify.py
  python build.py
  git diff --exit-code -- dist
  rc=0
  python -B "$T/work/$D/gate.py" before || rc=$?
  test "$rc" -eq 1
)
~~~

固定原件还要从 [HTML](https://github.com/J-Ruan/test1/raw/11b3e82dbaeb763d2fe33b6a2c5fcf59daaf521f/dist/Skybreak.html) 与 [ZIP](https://github.com/J-Ruan/test1/raw/11b3e82dbaeb763d2fe33b6a2c5fcf59daaf521f/dist/Skybreak.zip) 回读并比对。若分支同名，换未占用名。若已有本次工作，保留未提交改动并接续，不重复初始化。祖先或游戏树不符先查后继。合并时保留 review 游戏、历史记录与新增资料，别把正式游戏带入评审线。

**before 预期退出 1**，须匹配 [基准输出](baseline/before.txt)。38 组中六组超线、UI 已通过、原生两条进基地退步和新档首击退步。只读复算原始证据，不再采 38 组旧版。更早原件的校准可引用固定提交已有记录并验指纹，要求实际重现的旧脚本按历史版本执行。0 或 2 都要检查基线。新工作树中只执行一次 `python -B "$D/gate.py" init`，生成 B7、B7R、B7F、UX、ART 五表，另带 visual 和 blind 两个附件。已存在任何一张即拒绝覆盖。

## 2　迭代只测影响范围

| 改动 | 先跑最小实验 | 何时扩大 |
| --- | --- | --- |
| 进基地、模型或材质预热 | 新档首击一对，另看进基地、进战和返厅。三连切页看失效 | 有因果证据后对慢路径跑三对，再加入候选。切勿等六秒才计时 |
| 战斗性能 | 单个场景三对，先集镇与十人开局，另补雨战及桥面 | 共享路径改动才扩大到邻近场景。六批各留处置结果 |
| 布局与字阶 | 修改页的一横一竖、按钮边缘和返回焦点 | 共用布局变更再查极短屏、连续跨断点和 52 尺寸 |
| 资产和状态 | 临时档一条成功、一条取消、一条失败恢复 | 共用经济逻辑受影响再加并发、同名实物和三种风险 |
| 仅说明、表格、截图索引 | 重验链接、哈希、证据格式与受影响断言 | 游戏和测量条件相同时无需再采战斗帧或录视频 |

~~~bash
git show 2ce317c:dist/Skybreak.html > "$T/px.html"
git show 39487e0:dist/Skybreak.html > "$T/394.html"
git show 2b9e511:dist/Skybreak.html > "$T/Skybreak.html"
git show db843c7:dist/Skybreak.html > "$T/b4.html"
git show 987162c:dist/Skybreak.html > "$T/b5.html"
git show 3cde495:dist/Skybreak.html > "$T/b6.html"
taskset -cp $$
# 按本机实际分配选择，下例为 0 至 3
export CPUSET=0-3 OPENBLAS_NUM_THREADS=1
EXP=$(mktemp -d "$T/trial.XXXXXXXX")
taskset -c "$CPUSET" python "$D/startup.py" "$T/px.html" "$G" "$EXP/first" --pilot
# 仅在排查集镇时执行此例，其他场景按原脚本选择
taskset -c "$CPUSET" python tests/cost6.py "$G" "$G" "$EXP/switch" --switch town
~~~

不要直接执行 `tests/revision_run.sh`、`revision_queue.sh` 或 `experience_queue.sh`。它们使用历史报告目录并可能重复采集。沿用各子命令和断言，按本轮目录执行。诊断数据放独立试验路径，保留关键失败及改前改后。旧脚本若引用移位按钮，先列出动作、原断言、新入口，在独立适配器走可见控件，不删断言、不直接注入成功状态。选择器保持兼容时优先原脚本。若测试发现错误，先看最后成功步骤、日志和版本，必须给出新证据或新假设才开下一次耗时实验。

**节省重复工作。** 一个运行索引记任务、完整游戏提交、HTML 指纹、脚本与配置指纹、设备、种子、路径、时间、状态、证据位置和重跑原因。一个结果可供多行引用。输入和版本相同且原始证据完整时复用，截图和时间码从一段连续录像提取。长测按同协议共用检查点。中断后检查完整性，只补缺失或无效样本，旧失败必须保留，不能挑批。证据工具故障先在副本复核现有数据。首包、纯诊断、最终验收分目录。游戏字节变化后不得沿用旧终包成绩。

## 3　冻结后串行执行

**先冻结再计时。** 在源码中实现后 `python build.py`，查明变化再更新 `dist/SHA256SUMS`。执行 `python tests/verify.py`，提交源码、素材许可和双包，用完整游戏提交锁定 `G`。全量阶段不要边改边测。冻结后每条只跑一次，记录退出码与日志。若游戏修订，旧成果归档，新冻结包重新做同版全量。单纯补报告不触发全量。

### 战斗与响应

独占同一台机器，不能同时跑录像、编译或其他实验。沿用第 2 节的 T、CPUSET 与历史输入。空输出目录起步。先检查各子项的状态。即使预算显示超线也应完成确认，缺证不能算过。

~~~bash
test ! -e "$R/matrix" && test ! -e "$R/final.csv"
bash tests/matrix7r.sh "$T" "$R/matrix" "$G"
cat "$R/matrix/status"
bash docs/handoff/beta-7-final/complete38.sh "$T" "$R/matrix" "$G"
python docs/handoff/beta-7-final/budget38.py "$R/matrix/cost" "$G" > "$R/final.csv"
python -B "$D/gate.py" budget
~~~

matrix7r 首轮或计分返回 1，保留样本，确认各采集子命令完整，按原规则完成固定与新增确认。异常退出先诊断。完整矩阵交由 gate 内两种算法复算，无需再跑采集。以下普通与快速路径沿用已适配练习控件的 revision_response.py。另录诊断和免费路径，不混入计时结果。

~~~bash
for ref in 394 Skybreak px; do
  for path in raf rapid; do
    opts=()
    if [[ "$path" == rapid ]]; then opts+=(--rapid); fi
    taskset -c "$CPUSET" python tests/revision_response.py "$R/native/$ref/response/$path" "$T/$ref.html" "$G" "${opts[@]}" || break 2
  done
done
taskset -c "$CPUSET" python "$D/startup.py" "$T/px.html" "$G" "$R/first-click"
python -B "$D/gate.py" response
taskset -c "$CPUSET" python tests/revision_response.py "$R/native/trace" "$T/px.html" "$G" --trace --rapid --pilot
taskset -c "$CPUSET" python tests/revision_response.py "$R/native/free" "$T/px.html" "$G" --trace --free
~~~

**工具边界**　startup 默认只测到免费出发可命中，不会创建正式对局。`--settled` 或 `--pilot` 仅供诊断。response 从原生三组对照各两种路径复算 72 行，另校验默认首击三对。禁止同样本重复、错版本或拿延后样本代替。驱动等待、呈现、声音及卡顿原因仍须独立录像和时间线确认。完整判据见 [性能](PERFORMANCE.md)。

### 功能与资产

~~~bash
python "$P/probe.py" "$G" "$R/probe"
python -B "$D/gate.py" ui
python tests/experience_first.py "$R/first"
python tests/experience_risk.py "$R/risk"
python tests/experience_batch.py "$R/stock"
for size in 320x568 360x800 390x844 568x320 844x390 768x1024 1280x720 1366x768 1920x1080; do
  python tests/experience_paths.py "$R/paths/$size" "$size" touch "$G" || break
done
python tests/experience_paths.py "$R/mouse" 1366x768 mouse "$G"
python tests/experience_paths.py "$R/keyboard" 1366x768 keyboard "$G"
~~~

以上为主要入口。依据 [专项回归规程](https://github.com/J-Ruan/test1/blob/main/docs/handoff/player-experience-revision/TESTS.md)、[旧命令兼容记录](https://github.com/J-Ruan/test1/blob/197d790b6ee67ea5afeda2ba804a344058275cdb/docs/reports/player-experience-revision/regression.md) 与 [长测规程](PERFORMANCE.md) 完成余项。循环中断单独记录失败，修复后按索引接续。六种模式都验证入口、实战开火、自然结算、主动退出、再战及返厅。保留地图、AI、载具、破坏、天气、枪械、换弹、声场、字幕和操作回归。旧版已验证的两项修复列为常规回归，原故障未出现时不重复调查。

- 上轮 `probe.py` 检查 [52 个窗口](https://github.com/J-Ruan/test1/blob/main/docs/handoff/player-experience-revision/baseline/sizes.csv) 及三尺寸工坊实点。新七页补横竖检查。主卡、靶场与主要热区 ≥44×44 CSS px，其他 ≥32×32。中心和四边内缩 3 px 均正确，只触发一次。复查 640×560、600×560 的工坊和 320×512、320×530 的主卡，连续跨断点、旋转、安全区和系统大字。雷达无遮挡，三指、驾驶、键盘、透明度和撤销可复用旧路径。
- 上版临时档购入 73 发重型弹和 1 瓶能量饮料后升版。单件分别只显示一次 584 和 130。合计估值 714，未投保实扣保费 0。放回饮料变 584，取消恢复 714。核对同名不同 ID、旧档升级、保险、免费、混合、练习退出与正式退出、并发、断写、刷新、待结算重试和坏档救援。记录资产归属、币、经验、序列和交易差分。
- 七页逐页填写 visual.csv，五项分别填写「通过」「失败」「待补验」。差异和证据路径必填，负责人栏留空。至少供 1920×1080、844×390、568×320、320×568 同路线前后图和含输入与原声的连续实录。留失败、最差帧及时间码，真实运行中抓帧。不用概念图、精修图或单独演示程序冒充实机。

## 4　外测和最终检查

- 未见过游戏和原型的新玩家至少 5 人，每人一次，覆盖三个主模式意图。不提示模式名。至少 80% 在 5 秒内首次点对。同批每人均须正确说明免费、混合、练习三例的自有风险、即时扣款和收益。匿名原话、设备、用时和错点填 blind.csv，不以模拟或团队成员代答。
- 实体手机、独显 PC 冷机及连续运行 20 分钟后，各测十人开局、集镇进屋、港区雨战每景三次，记录帧耗、热状态和正常画质。亮暗雨景文字对比度 ≥4.5∶1、关键图标 ≥3∶1。手机外放、手机耳机、PC 耳机每输出 54 题，左右、门各 ≥10/12，距离、四枪各 ≥9/12，双响 6 题另列。按 [外测口径](https://github.com/J-Ruan/test1/blob/197d790b6ee67ea5afeda2ba804a344058275cdb/docs/reports/player-experience-revision/external.md) 先答后揭晓。实测断网解压 file 协议直开、购买、导出、同路径重启、迁移及坏档恢复。环境受限记真实原因、责任与复验步骤，继续其他项。
- 五表原编号和断言不改。每行须附状态、结果或缺口、设备、实际游戏完整提交、HTML SHA-256、报告目录内非空已提交相对路径。多路径用中文分号分隔。未完项另填责任和办法。不准不适用或预填通过。历史原件校准填实际受测版本，终版成绩须绑定冻结包。把重要日志存为受版本控制的文本。用独立副本验证缺批、错 SHA、重复样本、假触控、重复估值、假首击、漏图和无效证据能被拦截，保留审计局限。

在完整提交后另取干净副本执行。`check` 调用原有四表、帧耗、盲测、误触与估值检查，增加 ART 表、逐页记录和原始事件复算。0 仅表示所检自动项通过，1 仍有未过，2 是输入、版本、工具或格式异常。脚本不能验证图片真实度、真人身份、临场反应、硬件、自然结局或全部操作，须人工复核。

~~~bash
(cd dist && sha256sum -c SHA256SUMS)
python tests/verify.py
python build.py
git diff --exit-code -- dist
python tests/verify.py
python tests/test_file9.py dist/Skybreak.zip
python tests/test_file9.py dist/Skybreak.zip --local
python -B docs/handoff/afterstorm/gate.py check
~~~

交可玩 HTML、根目录仅含同字节 Skybreak.html 的 ZIP、源码、资源许可、七页比稿、原始测量、表格、有声实录、已知限制、三条试玩路线和回退步骤。报告记首包、冻结包、证据提交及完整校验值，区分开发自测和负责人复验。只快进 review，先确认无新后继。固定提交回下载双包并复建。若遇分叉先核实新工作，禁止强推、删历史或覆盖失败记录。任一项未清保持「评审候选，未签收」。
