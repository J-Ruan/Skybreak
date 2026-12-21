# Beta 7 最终修订 · 验收方法

[任务书](README.md) · [修改意见](FIXES.md) · [32 项清单](checklist.csv) · [包内校验](SHA256SUMS) · [上次实验方法](https://github.com/J-Ruan/test1/blob/4f3170981501a77365906f3593b863271de339e7/docs/reports/beta-7-revision/replay.md)

## 1　接手与原件复现

Linux / Bash 示例。使用完整 Git 历史、Python 3.10+、Playwright、Chromium、中文字体、NumPy、FFmpeg、curl、unzip。隔离匿名档案，保留每条命令和退出码。分段运行，预期失败也留原始输出。若已有同名分支或输出目录，换新路径。先看远端是否已有更新，分叉或涉及游戏时先核对差异。

~~~sh
git status --short --branch
git fetch --no-tags origin main:refs/remotes/origin/main develop:refs/remotes/origin/develop review:refs/remotes/origin/review
git fetch origin tag skybreak-beta-1 tag skybreak-beta-1-5
BASE=4f3170981501a77365906f3593b863271de339e7
git merge-base --is-ancestor "$BASE" origin/review
git diff --stat "$BASE" origin/review
git diff --stat origin/review...origin/develop
T=$(mktemp -d)
V=$(mktemp -d)
echo "$T $V"
git worktree add --detach "$T/original" "$BASE"
git worktree add -b fix/beta7-final "$T/work" origin/review
cd "$T/work"
git merge --no-edit origin/develop
git diff --exit-code origin/review HEAD -- src assets build.py dist tests
D=docs/handoff/beta-7-final
G=dist/Skybreak.html
curl -fsSL --retry 2 https://github.com/J-Ruan/test1/raw/refs/heads/main/docs/handoff/Skybreak-Beta7-Final-Kit.zip -o "$T/kit.zip"
sha256sum "$T/kit.zip"
unzip -q "$T/kit.zip" -d "$T/kit"
(cd "$T/kit" && sha256sum -c SHA256SUMS)
diff -qr "$D" "$T/kit"
for f in Skybreak.html Skybreak.zip
do
  curl -fsSL --retry 2 "https://github.com/J-Ruan/test1/raw/$BASE/dist/$f" -o "$T/$f"
  cmp "$T/$f" "$T/original/dist/$f"
done
(cd "$T" && sha256sum -c kit/baseline/game.sha256)
(cd "$T/original" && python tests/verify.py && python build.py && git diff --exit-code -- dist)
~~~

对照 [main 交接索引](https://github.com/J-Ruan/test1/blob/main/docs/handoff/README.md) 的 ZIP 指纹。下载受限时可从同一固定提交的 Git 对象取件核查，记录交付渠道差别。在隔离原件目录跑下列对照。请勿启用 Python 的 `-O` 优化，保留断言检查。若基线复现不符，先查版本、视区、字体与环境。

~~~sh
cd "$T/original"
python docs/handoff/beta-7-revision/probe.py "$T/Skybreak.html" "$V/probe-before" --check
python "$T/kit/radar.py" "$V/radar-before" "$T/Skybreak.html"
python "$T/kit/edge.py" "$V/edge-before" "$T/Skybreak.html"
python "$T/kit/inspect_results.py" "$V/old.json"
python "$T/kit/budget38.py" docs/reports/beta-7-revision/cost "$T/Skybreak.html" > "$V/old.csv"
cmp "$V/old.csv" "$T/kit/baseline/performance.csv"
python tests/pairs6.py "$T/Skybreak.html" "$T/Skybreak.html" "$T/kit/baseline/paired"
python tests/audit7r.py
cd "$T/work"
~~~

| 原版动作 | 预期 |
| --- | --- |
| probe.py | 退出 0，原七个信号通过 |
| radar.py | 退出 1，左手三项误触，右手全清。退出 2 或缺圆数据表示采集无效 |
| edge.py | 仅取证，查看 result.json 中 afterTap 和 hits 及实际截图。实点暂停即复现。文字需人工检查 |
| inspect_results.py | 仅适用于原件。复算 114 对、返厅、原生长任务与两套旧清单。见[结果](baseline/audit-independent.json) |
| budget38.py 与 pairs6.py | 各退出 1，前者为 38 组中七组超线，后者只复算负责人另采的集镇三对 |
| audit7r.py | 原件预期因 original/merge.log 缺失中断。保存原错，终版审计另建 |

## 2　触控、按键透明度与体验回归

以下从工作树根目录复测最终构建。使用带完整历史的检出，浅克隆先补齐历史。旧冲突导入用 395748d 真实写入，其他新旧对比用 39487e0。旧脚本对元素、数据结构或场景有版本假设，若失配要保留原错、逐断言说明映射并用等价脚本重跑。不可让测试对空结果通过。

~~~sh
git show 395748d:dist/Skybreak.html > "$T/legacy.html"
python build.py
python "$D/radar.py" "$V/radar" "$G"
python "$D/edge.py" "$V/edge" "$G"
python docs/handoff/beta-7-revision/probe.py "$G" "$V/probe" --check
python tests/guards7r.py "$V/guards"
python tests/inherit7r.py "$V/inherit" "$T/legacy.html"
python tests/short7.py "$V/short"
python tests/lease7r.py "$V/lease" "$G"
python tests/zoom7r.py "$V/zoom"
python tests/contrast7r.py "$V/contrast"
bash tests/replay7r.sh "$T" "$V/ui" ui
bash tests/regression7.sh "$V/suite"
cat "$V"/{ui,suite}/status "$V"/suite/*/status.txt
~~~

**补写自动化与真实操作。** 上列旧脚本没有覆盖新透明度控件、所有 HUD 分支及实机。必须另交以下操作的可执行回归、关键帧及实测记录。

1. 九尺寸为 320×568、360×800、390×844、568×320、844×390、768×1024、1280×720、1366×768、1920×1080。按六模式、两手、横竖和实际状态列矩阵。圆图、方图、训练、驾驶、跳伞、落地、观战分开。三种问题尺寸加默认、最大组合与自定义，键尺寸 90/100/115%，字幕 1/1.2/1.4，普通与简洁 HUD，两种底板，系统栏及非对称安全区。核验进出状态、切换输入、旋转和重开后第一帧及稳定帧。
2. 按实际 Canvas 变换测圆及矩形，检查圆边、裁切和文字。按 1 CSS px 扫描可操作热区，加几何相交、中心实点、邻键正向触摸及同帧画面。圆形工具只覆盖 844×390 三模式两手。若绘法改变另交等价采样。不得用布局计划框替代绘制结果。主行动、开火、瞄准、互动、危险确认和关闭实用热区 ≥44×44 CSS px，其余 ≥32×32。中心和四边内缩 3 px 均命中，按下和松开期间也有效。
3. 运行 [FIXES.md 的逐键示例](FIXES.md)。全局与五键分别验 0、1、10、37、55、59、60%，检查输出合成、预览、按下、松开、冷却、长按和取消。拖动跨 30 格再一次撤销，试键盘与手指微调、无效输入、快速切换目标、离开未保存、重启、横竖互转和断网回读。记录预览与实际 alpha、矩形、命中、发射数、资产及存档差分。触摸滑杆不能导致误拖键或开火。灰色占位示意不能充当实战预览。
4. 对照 0%、37%、60% 三组实战，热区和命中时序不变。两手各至少 20 次移动、转向、开火并用，覆盖抬起、第三指取消、失焦、死亡、驾驶上下车、菜单和重进。复测驾驶 18 组 900 点、旧保存冲突、同页偏好保存与出击竞争 12 次及跨页真实竞争。
5. 重放 844×390 的 (394,115)、(450,115)、(425,360)，保留最后五秒 A/B 两点 50/100/500 ms 及六组抢占和十二组双站验证。重开编辑器后有效位置可再次拖动，P90 开火、停火、换弹与读数一致。568×320 进入经典首屏无需滚动，六模式九路径中四条练习资产不变、五条正式主动退出各一次战报。另验自然结算。
6. 系统默认与最大字号，原生浏览器 125% 和 150% 缩放。亮日、暗室、雨夜旋转镜头，透明度两端及中间值都测。保留合成后的字芯、图标和相邻底色坐标，按相对亮度取最差比值。普通文字 ≥4.5∶1、关键图标 ≥3∶1。默认字体模拟不能代替系统设置。
7. 保留原 74 项及上次 28 项。复查门前遗物有无各 24 次、治疗后 15.128 kg、移动听觉 12 组、交接和切枪、15 枪动作及视听事件、原画质与世界缓冲。相同输入下 AI、弹道、伤害、胜负与账目等价。相同增益测默认和最大压力混音峰值 ≤ −1 dBFS、静音稳态 < −70 dBFS、左右调序差 ≤ 3 dB，四枪 5 至 30 米衰减 ≥ 6 dB。旧实录及单帧截图不能代替本版交互。

## 3　性能硬门槛

独占同一机器、CPU 集、浏览器和渲染器，固定种子、流畅画质、480×270、同步读回。禁并发录屏、打包或其他测试。记录机型、系统、温度或限频、可用核与时间。每组三对按旧新、新旧、旧新，单侧 30 帧预热加 120 帧有效。P50 取中位数，P95 取有序第 114 个值。每对分别计算 100 × (新 / 旧 − 1)，再按指标取三对中位数，用未舍入值判定。

| 基线 | 首批 | 必须另跑的确认 |
| --- | --- | --- |
| B4 静音 | 群岛、十人 | 十人 |
| B5、B6 静音 | 各八景 | B5 港区、爆破，B6 集镇、桥面、群岛 |
| B5、B6 开声 | 各十人、集镇、港区雨战 | B5 十人，B6 港区雨战 |
| 最终 HTML 同包关声与开声 | 十人、集镇、港区雨战 | 三景全部 |

27 组首批，11 组固定确认。每组 P50 ≤ +5% **且** P95 ≤ +10%。任何新增首批超线也独立确认，保留失败。列出绝对毫秒、最长帧、前后轨迹、音频时钟及雨量。群岛对 B4 历史轨迹有差异，单列分析。原始数据未经删帧、去极值、重排或跨批汇总。每次优化后给新构建新目录，禁止原样重跑择优。软件渲染对比与真实设备表现分列。

~~~sh
git show db843c7:dist/Skybreak.html > "$T/b4.html"
git show 987162c:dist/Skybreak.html > "$T/b5.html"
git show 3cde495:dist/Skybreak.html > "$T/b6.html"
export CPUSET=0-3 OPENBLAS_NUM_THREADS=1
M="$V/matrix"
bash tests/matrix7r.sh "$T" "$M" "$G"
cat "$M/status"
bash "$D/complete38.sh" "$T" "$M" "$G"
python "$D/budget38.py" "$M/cost" "$G" > "$V/final.csv" 2> "$V/budget.txt"
python docs/handoff/beta-7-revision/budget.py "$M/cost" "$G" > "$V/independent.csv"
cmp "$V/final.csv" "$V/independent.csv"
~~~

CPUSET 按实际机器调整。用无空格的绝对临时路径，保持各步使用同一终版。分段记录退出码。matrix7r.sh 固定覆盖 34 组并按当次失败补组。首轮预算返回 1 仍应完成独立确认。先查各采集状态，数据损坏或中断须保留原件另测。complete38.sh 仅补四个未固定的历史确认，不覆盖已有批。最终以补齐后的 final.csv 为准，保留 matrix 目录内早期结果。budget38.py 调用原 budget.py，再检查 38 个指定组、重复序列和环境。两条命令共享算法，另交一份从原始帧独立推导的复算，参考 inspect_results.py 的计算部分。0 为达标，1 为超线，2 为数据或检查异常。禁止将最后 cmp 的退出码当成预算结论。

## 4　长时、原生响应与外部补验

~~~sh
bash tests/replay7r.sh "$T" "$V/heap" heap
python tests/bounded7r.py "$V/bounded" on "$G" edit
python tests/fireheap7r.py "$V/fireheap" on "$G"
bash tests/replay7r.sh "$T" "$V/response" raf
cat "$V"/{heap,response}/status
~~~

- 三场完整对局与十次切场见 regression7.sh 中 lifetime6。四批 60 次为开关声各两批，另有打开与不打开编辑器各 90 次。至少在第 6、12、24、36、48、60 次及延长阶段核对 GC 后堆、代码、浏览器记录、弱引用、缓存、DOM、监听器、纹理、对象池和音频。补充同种子 150 次编辑和等长无编辑对照。原 bounded7r.py 只接受 edit，需另交同等去重的对照脚本和透明度操作分支。
- 返厅后无旧对局、失联控件、活指针、池外模型、待结算项或 WebGL 错误。允许有容量上限且可解释的常驻资源。战场 live、queued、pending、paths、radio 逐轮归零。落地实弹 60 次每轮退出前均有真实发射、在播声部和推进的时钟。无声的空降实验仅作失败对照。采集匿名类别和持有链，不上传原始堆快照。
- 比较第 60、90、120、150 次后各段。对象数与释放路径均须有界。若扣除可证实的编译与采样开销后仍持续增加，按同种子延长至至少 300 次，找出持有者、修复后再跑。不得将简单相减当作精确泄漏量。原因未明仍待补验。
- 原生循环常规与快速各三对，每对用 39487e0 对最终游戏，分列冷暖。测进入、首声、设置、编辑、经典切黑潮、种子框、部署、背包。保留点击到实际分发、第二次 RAF、首个可操作时点与长任务。一次点击正确到达、焦点正确，零超时和重复扣费。若复现 10 秒级长任务或三个配对同一阶段均变慢，标记异常，补录主线程与 GPU 时间线，排除自动化等待并复测，未解释不签收。
- 实体手机外放与耳机、独显 PC 耳机各测冷机与连续运行 20 分钟后，三景各三次。记录硬件与实际 GPU、系统、浏览器、画质、分辨率、DPR、刷新率、输入和音频输出。十人开局、集镇进屋、雨战分别交原生帧序列、分位和长任务。手机补验横竖、两手三指、刘海、系统栏及 F1 全部关键例，独显补键鼠和缩放。录屏与计时分开。
- 用终版生成盲听素材，听者先答再揭晓。舒适安全音量，每人每输出独立 54 题，保留原答、题序、把握度及混淆矩阵。「听不清」计入分母。左右与开关门各 ≥10/12，距离与四枪各 ≥9/12，双响 6 题单列。原建议值本次作为验收线。用 tests/score7r.py 计分，并逐组读 met。详见[外测操作](https://github.com/J-Ruan/test1/blob/4f3170981501a77365906f3593b863271de339e7/docs/reports/beta-7-revision/external.md)，须换成终版素材。
- 在允许本地文件的设备断网解压、直开、从原路径重开、导出并在隔离档案再导入，核对资产和两方向设置。受管策略阻止时保留原错，不绕过。内存路由、离线缓存和浏览器模拟均不能抵扣真机或真人项目。

## 5　审计、打包与回读

1. 只在新报告下写勘误。用 `git diff --exit-code 3c7ebb6^1 3c7ebb6 -- src assets build.py dist tests` 核对原合并。用第 1 节原件复算补预算日志。记录复核时间、父提交、stdout、stderr、退出码与原引用。保留原审计及真实错误，在隔离副本用显式映射重放全部历史检查。16 个字段逐行列原值、实际提交、指纹和补证。
2. 首次执行 `python "$D/tables.py" init`，只在工作树中新建 `docs/reports/beta-7-final/{B7,B7R,B7F}.csv`，拒绝覆盖。使用三张原表的固定要求列，加统一结果列。写小写 40 位游戏提交及 64 位 HTML SHA-256，正文记录其他对照版。证据填相对报告目录的具体非空已提交文件，多个路径用全角「；」隔开，外链另用索引文件列出固定提交与摘要。待补验也填目标版本、限制证据、所需环境和责任。F 表除接手两项均绑定终版。
3. 提交后在全新克隆的固定 review 提交执行以下检查。另交 `tests/audit7final.py` 作为本次审计入口，结合受测版本、文件清单、三表、全部相对链接、关键原始输出与预算逐行验证。检查 Git 已跟踪和新克隆可见。目录存在、列非空或测试进程正常退出都不足以判通过。元数据与游戏达标分开输出。
4. 在隔离副本做故障注入。删证据副本、用路径代替哈希、换成格式合法的错误哈希、拿掉一组确认、复用帧序列、把失败批改写为通过，各自应被相应检查明确拦下。真实原件作反例，保留逐次输出。避免只因工作树变脏而失败，需证明检查识别具体问题。
5. 新报告包含三条试玩路线（左手雷达、逐键透明度、静音爆破与短屏）、实机前后对比、原声、已知限制与回退方法。保护旧资料。报告和原始证据提交晚于游戏，按游戏提交固定下载，不要求文档自引未来哈希。

~~~sh
(cd dist && sha256sum -c SHA256SUMS)
python tests/verify.py
python build.py
git diff --exit-code -- dist
python tests/verify.py
python tests/test_file9.py dist/Skybreak.zip
python tests/test_file9.py dist/Skybreak.zip --local
python docs/handoff/beta-7-final/tables.py check
python tests/audit7final.py
~~~

tables.py 仅核三表结构、提交和 HTML 哈希、证据文件与填写状态。退出 0 表示结构通过且全部标为通过，1 表示仍有未过项，2 表示无效。终验须再核查实际证据与原始测量。不得用表格验证器替代独立审计。

快进 review 前重新 fetch 并确认祖先关系。提交首包、终版游戏、证据分别标记。回读远端引用，按推送后固定提交在干净副本复建，另下载 HTML 与 ZIP，逐字节比对 Git 原件及解压内容，核验三表和每个入口。新游戏字节触发相应终版复测。回读结论在后续资料提交或交付消息记录。保留 main、develop、正式下载、历史资料、标签和 Release。
