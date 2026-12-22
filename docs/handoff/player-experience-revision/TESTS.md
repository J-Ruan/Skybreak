# 专项修订 · 测试与交付

[任务书](README.md) · [四项修改意见](FIXES.md) · [重点复查](focus.csv) · [全部 178 项](checklist.csv) · [旧包复算输出](baseline/before.txt) · [包内校验值](SHA256SUMS)

## 1　先跑原件

在完整历史的 J-Ruan/test1 仓库执行。使用 Bash、Git、Python 3.10+、Playwright、Chromium、FFmpeg、中文字体和原回归依赖。关闭 Python 优化。下载交接包后比对[交接索引](https://github.com/J-Ruan/test1/blob/main/docs/handoff/README.md)的 ZIP 指纹，解压后在包根运行 `sha256sum -c SHA256SUMS`。完整游戏、历史帧和旧计分器由仓库提供。

~~~bash
git fetch origin main develop review --tags
BASE=fc32eadb8772e94201e0b420321cd8ff11a1c18d
GAME=2ce317c6350e26aac1a32d943ebfeeae138b5e6a
git merge-base --is-ancestor "$BASE" origin/review
git log --oneline "$BASE"..origin/review
git diff --stat "$BASE" origin/review -- src assets build.py dist
git diff --exit-code "$GAME" "$BASE" -- src assets build.py dist
T=$(mktemp -d)
git worktree add --detach "$T/original" "$BASE"
git worktree add -b fix/player-experience-revision "$T/work" origin/review
cd "$T/work"
HEAD0=$(git rev-parse HEAD)
git merge --no-edit origin/develop
git diff --exit-code "$HEAD0" HEAD -- src assets build.py dist
D=docs/handoff/player-experience-revision
R=docs/reports/player-experience-revision
(cd "$D" && sha256sum -c SHA256SUMS)
(
  cd "$T/original"
  (cd dist && sha256sum -c "$T/work/$D/baseline/game.sha256")
  python tests/verify.py
  python build.py
  git diff --exit-code -- dist
  python -B "$T/work/$D/gate.py" before
)
python "$D/probe.py" "$T/original/dist/Skybreak.html" "$T/old-ui"
~~~

逐条核对结果。若分支名已被占用另选新名。若祖先检查失败或 develop 已含其他游戏改动，先查明版本，只合并任务资料，核实原游戏树不变。保留 README 的评审历史与交接入口。后继已修复的点在旧包做负对照，最新后继验证，无须回退。禁止强制重置。

**预期两个负对照均退出 1。** `before` 对旧包原始帧双复算须返回 38 组、8 组超线、四表 141 / 13 / 24、玩家样本 0。`probe.py` 先暂停游戏帧循环检查 52 尺寸几何，另启正常时钟从 UI 触控实点，市场购入两件物资。应复现两处转身误触、两种短屏各三张主卡不足 44 px、两项重复估值。核对 [原记录](baseline/probe.json) 的事件与详情，编号和少量像素可变。缺控件或超时退出 2，不能当成成功复现。

## 2　修订和回归

在 `$T/work` 首次初始化。新脚本复用旧检查逻辑并写入独立目录，拒绝覆盖已有表。若已有修订工作，接续现有材料。原 `docs/reports/player-experience/`、任务书、失败证据与计分器保持不变。

~~~bash
python -B "$D/gate.py" init
~~~

在 src 和 assets 修改，使用 `python build.py` 重建，核实差异后才更新 dist/SHA256SUMS。首包、诊断及迭代输出放在不同的新目录。以下为最终包的最小入口，保留原[完整路径与规则](https://github.com/J-Ruan/test1/blob/main/docs/handoff/player-experience/TESTS.md)和[上版兼容性记录](https://github.com/J-Ruan/test1/blob/fc32eadb8772e94201e0b420321cd8ff11a1c18d/docs/reports/player-experience/regression.md)。若旧工具硬编码上次报告目录、表格结果或模式步骤，使用单独适配器，提交差异并证明原断言等价。不得覆盖旧档、预填通过或改弱检查。

~~~bash
python "$D/probe.py" dist/Skybreak.html "$R/probe"
python -B "$D/gate.py" ui
python tests/experience_first.py "$R/first"
python tests/experience_risk.py "$R/risk"
python tests/experience_batch.py "$R/stock"
for size in 320x568 360x800 390x844 568x320 844x390 768x1024 1280x720 1366x768 1920x1080; do
  python tests/experience_paths.py "$R/paths/$size" "$size" touch dist/Skybreak.html
done
python tests/experience_paths.py "$R/mouse" 1366x768 mouse dist/Skybreak.html
python tests/experience_paths.py "$R/keyboard" 1366x768 keyboard dist/Skybreak.html
~~~

每条单记退出码和日志，循环不能以最后一条成功抵消前面的错误。热区抽测须配合真人或浏览器实际按放、旋转和穿透检查。若内部选择器变化，保留同样的可见动作、五点、开窗内容、金额和日志字段，附适配前后差异。脚本抽测只覆盖部分控件。另验六模式自然结束、主动退出、再战、旧档迁移、并发写入、待结算重试和失败恢复。

## 3　性能与长时运行

按 [F1、F2](FIXES.md) 及[原性能规范](https://github.com/J-Ruan/test1/blob/main/docs/handoff/player-experience/PERFORMANCE.md)在独立机器串行采集同一最终包。以下在仓库根执行，沿用上文变量。先检查可用 CPU，按实际分配固定同一组核心。示例为 0–3。报告目录必须没有同名产物。

~~~bash
G=dist/Skybreak.html
git show db843c7:dist/Skybreak.html > "$T/b4.html"
git show 987162c:dist/Skybreak.html > "$T/b5.html"
git show 3cde495:dist/Skybreak.html > "$T/b6.html"
export CPUSET=0-3 OPENBLAS_NUM_THREADS=1
bash tests/matrix7r.sh "$T" "$R/matrix" "$G"
cat "$R/matrix/status"
bash docs/handoff/beta-7-final/complete38.sh "$T" "$R/matrix" "$G"
python docs/handoff/beta-7-final/budget38.py "$R/matrix/cost" "$G" > "$R/final.csv"
python tests/recount7f.py "$R" "$R/recount.json"
python -B "$D/gate.py" budget
~~~

首轮采集退出 1 时检查每条状态，仍须补全确认。缺失、重复或无效数据先排除。不修改原预算脚本。机器、浏览器、CPU 集、画质、难度、输入和种子固定。流畅 480×270 同步读回，旧新、新旧、旧新三对，固定 114 对、228 条不同序列、34,200 帧，扣除预热后 27,360 帧。新失败首批若无确认再取三对。两套复算必须均为 0。预算只适用于同条件对照，另做正常画质、真实时钟和真机测试。

- 响应采集沿用 `tests/experience_response.py` 常规与 `--rapid`，分别对 39487e0、2b9e511、2ce317c，旧新交错，另交 `--trace` 和 `--free`。旧驱动按新旧侧决定是否点练习，2ce317c 两侧均需显式选练习，须按实际可见控件适配，不能让旧侧进入正式局。保留事件、输入等待、主线程和屏幕时间线及 [配对差值原表](baseline/response.csv) 同口径结果。
- 长测保留三场结算与十次切场，开关声各两批 60、普通与编辑各 90、落地实弹 60、去重编辑 150、去重对照和透明度编辑各 300，另跑真实大厅 60 次。返回时音频、排队、路径、无线电、旧对局、池外角色和失联输入归零，无错误或重复结算。
- 沿用 [内存取样](baseline/memory.csv)，比较 60 至 300 轮每 30 轮的 GC 后持有链、代码、DOM、音频、GPU 资源及进程驻留。原生类别净增 28,755 / 27,608 B，长动画帧记录达 200。需分清浏览器缓冲、工具持有和游戏对象，重启对照并延长仍增长的样本。无显存遥测或无上界证据继续待补，不预判泄漏。

## 4　外测和版本签收

| 项目 | 要求 |
| --- | --- |
| UX-33、34 | 至少 5 名未接触游戏或原型的玩家，每人只看一次，三类玩法意图全覆盖。不给模式名、不培训。至少 80% 在 5,000 ms 内首次点对。记录错点和未操作。同一批逐一解释免费、混合、练习的自有风险、当下扣款和带回收益，全部答对。匿名原话写入新报告 blind.csv。 |
| UX-40 | 实体手机和独显 PC 冷机、连续运行 20 分钟后，十人开局、集镇进屋、港区雨战按设备各三次。留原生帧、设备、画质、热状态。验证原生缩放、系统大字与亮暗雨景，文字 ≥4.5∶1、关键图标 ≥3∶1。 |
| UX-41 | 手机外放、耳机及 PC 耳机分测。真人每输出 54 题，左右和门各 ≥10/12、距离和四枪各 ≥9/12、双响 6 题另列。按[外测规程](https://github.com/J-Ruan/test1/blob/fc32eadb8772e94201e0b420321cd8ff11a1c18d/docs/reports/player-experience/external.md)先答再揭晓。断网解压真实 file 协议直开、购买、备份、同路径重启、迁移、坏档和恢复。路由模拟不抵直开，云机受限时保留报错。 |

四表 B7、B7R、B7F、UX 分别为 74、28、32、44 行。随包的两个 CSV 索引只作导航。使用新建四表记录状态、具体结果、设备、实测游戏完整提交、HTML SHA-256、已提交的报告内非空证据相对路径和未完项责任及复验办法。原件校准项按受测版本填写，终验用冻结版本。提交游戏及证据后，在另一份干净检出运行以下命令。

~~~bash
D=docs/handoff/player-experience-revision
(cd dist && sha256sum -c SHA256SUMS)
python tests/verify.py
python build.py
git diff --exit-code -- dist
python tests/verify.py
python tests/test_file9.py dist/Skybreak.zip
python tests/test_file9.py dist/Skybreak.zip --local
python -B "$D/gate.py" budget
python -B "$D/gate.py" people
python -B "$D/gate.py" ui
python -B "$D/gate.py" check
~~~

**新 gate 的边界**　0 为所选检查通过，1 为失败或待补，2 为格式、文件、版本或运行无效。before 是旧包负对照。check 验证四表、旧报告、终包差异、原始预算、盲测记录和专项界面输出。它不能判断所有响应、内存、截图、原声、真人身份及自然结局的真实性。须另交证据审计和隔离反例，至少覆盖缺批、错 SHA、重复帧、误触、重复估值、非真机冒充、漏项和旧证据复用。开发自测与负责人复测分栏。

交 1920×1080、844×390、568×320、320×568 同场景前后图与带输入和原声的连续实录，补两处误触和两处短屏的修后图。报告含三条试玩路径、时间码、限制及回退说明。ZIP 根目录只有同字节 Skybreak.html。终包变化须重新绑定同版证据并重验。推送前复查远端，无覆盖地合入后继并复验，仅快进 review。按固定游戏提交从 GitHub 下载双包，复核哈希、解压和独立复建。仍有未过项就明确保留未签收。
