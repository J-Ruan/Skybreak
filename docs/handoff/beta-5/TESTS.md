# Beta 5 · 复现与验收

[任务书](README.md) · [修订要求](FIXES.md) · [逐项验收表](checklist.csv) · [负责人复核](https://github.com/J-Ruan/test1/tree/main/docs/reports/beta-4-lead)

## 1　冻结原件并验证任务包

Linux 示例，需要 Git、Python 3、Playwright、Chromium、支持 libwebp 的 FFmpeg 与中文字体。使用空闲的工作目录和临时浏览器档案。交接包只含资料、探针与测量数据，游戏和旧测试来自仓库。先检查已有工作，已有本轮分支时不要覆盖它。若远端只取到一个分支，显式获取对应引用。

```sh
git status --short --branch
git fetch origin main:refs/remotes/origin/main develop:refs/remotes/origin/develop review:refs/remotes/origin/review
git fetch origin tag skybreak-beta-1 tag skybreak-beta-1-5
git log -6 --oneline origin/review
git merge-base --is-ancestor db843c7e35faf0baba6c2f1ec8efecb7c388d06a origin/review
git diff --stat db843c7 origin/review
git diff --stat origin/review...origin/develop
git worktree add -b feature/beta5-routes ../skybreak-beta5 origin/review
cd ../skybreak-beta5
python tests/verify.py
git merge --no-edit origin/develop
git diff --exit-code origin/review HEAD -- src assets dist build.py tests
D=docs/handoff/beta-5
(cd "$D" && sha256sum -c SHA256SUMS)
(cd dist && sha256sum -c ../docs/handoff/beta-5/baseline/game.sha256)
```

以上针对发任务时的分支关系。如果 review 已推进，先在独立目录复原 db843c7 的样本，再在最新候选上记录版本差异。若 develop 带游戏改动，先核实来源并单独合并任务资料，保留最新已验证功能。禁止用正式版覆盖候选。遇到旧哈希不符须记录差异和原因，禁止为通过校验替换任务包原件。

## 2　实际复现与修复断言

在候选根目录操作。新探针引用本仓库的 tests/rig8.py 和 tests/fixtures4.js，使用原 dist。每次输出到不同目录，不能覆盖基线。**原件记录模式**如下。

```sh
set -e
D=docs/handoff/beta-5
mkdir -p test-output
T=$(mktemp -d test-output/b5-XXXXXX)
cp dist/Skybreak.html "$T/before.html"
for name in boundary sidearm survey
do
  python "$D/$name.py" --out "$T/$name.json"
  cmp "$D/baseline/$name.json" "$T/$name.json"
done
python tests/review4.py
python tests/summary4.py docs/reports/beta-4/cost
```

受测 db843c7 下三份 JSON 各两次相同。跨平台出现差异时先看首个字段、HTML 哈希和初值。`review4.py` 和 `summary4.py` 绑定第四轮归档哈希，仅用于核对旧件。草稿修复和最终包均用下列**修正模式**，先构建再跑。全新输出目录另建。

```sh
python build.py
python tests/verify.py
U=$(mktemp -d test-output/fixed-XXXXXX)
python "$D/boundary.py" --out "$U/boundary.json" --check
python "$D/sidearm.py" --out "$U/sidearm.json" --check
```

|探针|旧件加 --check 时应看到|修订后|
|---|---|---|
|boundary|cargo、A/B 各 2 条 relay、listen，返回非零|物资守恒、实重同步。双站四类情形均 why=4，信用只给合法接管者。两次合法枪声均产生模糊记忆且无视觉锁定|
|sidearm|AA12 样本首先报错，完整 JSON 另含空 AMR 串枪|三组均只扣一发，模式和枪械 ID 均为 14，K9 的一条弹道|
|survey|只记录，不做新玩法通过判定|原始数组适配只用于旧版。新增独立采集器，按稳定点位 ID 与实际功能统计新版|

探针只覆盖部分不变量。补 [四项修订](FIXES.md) 列出的所有边界测试。若重构使初始布置失效，保留旧脚本，提交新适配器、字段映射及旧包等价证明。禁止修改预期来抹平错误。声音队列还要检查事件只消费一次。切枪要记录弹道和弹伤来源并验证真实遗物链。保留一例玩家主动拒换。

## 3　既有功能回归

以下覆盖负责人复跑的主要路径。启用错误检查并单独保留每个脚本的标准输出和退出码。首次失败保留对应 JSON、种子、输入和画面，修完另建目录复跑。

```sh
A=docs/handoff/beta-4
V=$(mktemp -d test-output/regression-XXXXXX)
python "$A/range_check.py" --expect after --out "$V/range.json"
python "$A/retake.py" --out "$V/retake.json"
python "$A/rounds.py" --out "$V/rounds.json"
python "$A/summarize.py" "$V"
python docs/handoff/beta-3/probe.py --out "$V/shooting.json" --compare docs/handoff/beta-3/baseline.json
python tests/grid4.py "$V"
python tests/active4.py "$V/active"
python tests/lab4.py "$V/lab"
for t in rules4 edge4 matches4
do
  python "tests/$t.py" "$V"
done
for t in guard4 assets4 intro4
do
  python "tests/$t.py" "$V/$t.json"
done
for t in directions firecheck feedback_checks feedback_wall feedback_controls feedback_edges test_file9 test_entry8 test_game articulation modes test_upgrade_b15 compare
do
  python "tests/$t.py" > "$V/$t.txt" 2>&1 || { cat "$V/$t.txt" && exit 1; }
done
```

- 对照 [原始四组数据](baseline/)。对比实际数值与口径，HTML 哈希必随构建改变。AA12 五组损血 0/0/1/2/4，薄木全吸收接触一次，零有效零脱靶。15 枪姿势 24060，换弹 0.20/0.62/0.87 续接，MG3 两档、K9 副槽和低墙视线不得回退。
- 96 例中空点 48/48，短窗口多人拥挤超过一秒最多 2/16，短 1v1 有敌开工后一秒内死亡最多 4/8。报告每组开工、接敌、换人、成功、失败原因。禁止以全员停工过关。八场整局分层，四场主动输入分攻守两站，锁住场景及浏览器随机流另做同输入对照。不设必胜率。
- **新增至少 16 例**　A/B × 1v2 与 2v3（攻比守）× 有遮挡与无遮挡 × 有余量与最后窗口。保留攻方存活时开始操作、队友真实压制、接替者重读条和放弃无望操作的证据。若全部先清敌，补一个合理射线布置展示掩护，保留初次失败样本。不得免伤、冻结敌人或改时间。
- 旧测试可能依赖原箱数组、地标坐标、武器类型。先跑原版并保存失败，再补运行于两版的语义等价测试。不能把代码结构不同直接归为通过。独立档案验证训练、练习、阵亡、退出、导入导出、恢复、二次结算、跨标签页。禁止读写真实玩家档案。

## 4　地图数据和实跑矩阵

### A　生成与可达性

1. 公共种子 41、43、73、79、219 加连续 1001–1025，各取 16 和 32 人，**60 局生成**。另留 4 个未参与调参的盲测种子，首次冻结候选后选定并公开。相同种子重复两遍，倒序探索、开关背包和切画质。比较稳定 ID、位置、楼层、枪型、配件、弹匣、余量、装备等阶。另列航线、天气与圈，禁止物资流推进这些随机源。不得重复计入盲测。
2. 初始可拾取点按容器或同一交互组计数。空投、遗物、玩家丢弃另列。枪 + 匹配备弹 + 身甲 + 头盔 + 任一医疗同组称为全套。对同一房间大量相邻点另按站在同处无需移动即可全部拿取合并复算，禁止拆箱刷指标。两口径全图全套率均 **≤20%**。同一类别多放一件、换颜色或换排序仍算同一功能。
3. 每个地标每个种子具有至少一条不依赖空投或杀敌的起步线。标准入口由地标图预先标定，不能按种子挑最近点。正常负重徒步，沿可行路径 45 米内可拿到可射主武器及匹配弹源，另有可达治疗或防护。对每处主楼和四栋附楼验证进出与实际收益。有上层的建筑必须能登上、搜索、下楼。高价值点 100% 有合法站位和回程。全部点无悬空、插墙、隔层取物、唯一入口被堵或不可切换重叠箱。
4. 每地标汇总基础、医疗、防护、近战、中距和远射的出现场次、数量、可用性和匹配弹药。事先定义每处偏好和高阶表。至少四类功能，至少四组预先指定的地标对在目标功能出现率上相差 **≥20 个百分点**，分人数列出，不允许事后挑最大差。若主武器均有保障，按枪型或升级种类比较。高风险组每处可得高阶装备均值须高于低风险组，并报告各组中位和尾部，单列固定保底。
5. 每个点保存可交互三维位置、视线、地面支持与导航路径。用玩家碰撞体实走并触发 F，单纯离中心近、导航返回非空或工具瞬移不算完成。密集处专测 73、79 和随机近邻。采集失败时不跳过，列出失败 ID。采样使用独立临时档案。

### B　主动搜索与转移

- **32 次连续输入**　8 地标 × 两档人数 × 快取或深搜，分别由跳伞开始，一对内用同样种子、起点和初始航线。可选可达航线，先冻结落点和计划。走完搜索、拿取、开火、离开和一次转移。开局无敌对照可另做，不计入主动局。每次记录落地至首把可用主武器时间、首轮交火、搜索件数、有效升级、血甲、负重、剩余弹药、路程、进圈余秒、死亡和原因。展示深搜至少 6/8 地标能取得快取线没有的实际作用，同时显示时间或暴露代价。
- **16 场完整对局**　每档八场，覆盖各地标，至少各四场有主动瞄准、开火、受伤或治疗与转移。可复用上述连续输入后续。按死亡、观战、终局分列，确认名次、收圈、结算和重开。不能将游戏内 60 场无人输入统计或 60 份布点快照充作试玩。场景布置、模拟输入、真人操作和无输入分列。录像至少保留一场早死和一场有效转移。
- **三组双路线与副岛回程**　同起终点、装备、天气、圈阶段和速度，各跑 3 次，固定两个可站立敌方观察位，以实际视线每 100 ms 记录可受击时间和最长连续暴露。至少三组中，隐蔽线相对快线暴露时间中位少 ≥20%，快线耗时中位少 ≥10%。零分母不算改善。公开观察位和交战录像。补晴雨、早晚进圈、车辆换乘、下车受阻、载具受损后的步行退路。副岛有真实可用返回窗口，不能以缩短圈伤或隐形桥达成。
- **可破坏物和视线**　每条重点线前后从双方射击。复核群岛凸岩、坡顶、门框、玻璃、薄板、台阶、楼板、掩体破坏前后和车身遮挡。按既有穿透规则分开判定，低墙晃动开关一致。出现人物能穿、子弹能穿、AI 能看的不一致时附机位与材质记录。高低画质均要走查地面白线、远景和遮挡剔除。
- **AI 信息边界**　同样的可见历史，仅互换遮挡箱内物品，发现前搜索意图与路线不应随秘密内容改变。再移走物品、切断路线、投放合法声源、收圈，并比较下一次有效观察后的反应。注入不同容器数组顺序但保持 ID。检查 16/32 人无人落海、无目标索引越界、无传送进屋、无无限重选、无隐形共享。报告尝试、成功、放弃、卡住和死亡的分母及原因。

### C　黑潮港

- 固定 seed 0–6 对照七部署。走查三合约、四优先箱与三种条件站，补 7、14、21、28、56 及未覆盖组合。以实际抽取结果核对覆盖，不能用 seed 数推断覆盖。
- 三合约 × 直达或绕行 × 轻重装备各一组，共 **12 次主动路线**。包含真实开启条件出口和常规撤离，至少各合约有一条成功撤离。失败样本保留，复测另列。报告路程、被发现次数、治疗与弹药成本、负重分档、出口状态、撤离时间和净带出。再测误入关闭口、放弃优先箱、任务物资掉落或满包、失败与恢复。展示目标改变时引导确实更新。
- 保存匿名前后账本差量，列出任务、借用、保险、带出、遗失和货币流。用隔离档案检验成功、失败、退出、恢复和重复结算，练习与大逃杀的物品不入库。不得展示真实玩家备份。

## 5　性能与包体验收

- 在同机同浏览器顺序运行旧件与最终件。复用 `tests/cost4.py` 的场景与同步读回方法，另建第五轮汇总器校验实际哈希。保留靶场、团队、爆破、32 人群岛及十人开局，新增 32 人集镇穿楼、载具过桥和黑潮港多层战斗。固定视角、时长、人数、画质、分辨率和种子，不能让初始角色站在新墙内。旧版坐标失效时给出两版等价取景图。
- 每场景 30 帧预热 + 120 有效帧，记中位、P95、最慢帧、CPU 与渲染、寻路峰值、绘制次数、三角形、几何与纹理、JS 堆。中位增幅 >5% 或 P95 >10% 补两对反向顺序，三对增幅中位仍超限须修复并重测。十人开局固定三对。连续三局加十次退回基地，无持续累积的网格、监听、声音、未清理状态或物资引用。单列加载时间、包体变化和卡顿。软件 WebGL 只判相对开销，编码帧率不能冒充设备帧率。
- P2 延续真机债务。手机横竖屏实际移动开火、换枪、选箱、进屋与触控接管，独显电脑十人交火和 32 人转移的帧耗、听感与手感。另运行 `python tests/test_file9.py --local` 验证解压直开，受策略阻止时记录错误并保留待验。离线内存路由单独报告。
- 原件先 verify。提交构建产物后在干净副本复核以下步骤，更新 `docs/reports/beta-5/`，保留历史资料。交付表复制自任务 CSV，原版不动。填写有效提交、HTML 哈希、设备、结果、原因和可定位证据。获准更新的开发目标只有 review。提交前 fetch 并保留新进展，快进推送，回读 SHA，检查固定链接 ZIP、HTML 与源码重建相同。保留候选首包和最终包的指纹。

```sh
python tests/verify.py
python build.py
git diff --exit-code -- dist
python tests/verify.py
(cd dist && sha256sum -c SHA256SUMS)
python tests/test_game.py
python tests/test_file9.py
```

## 6　审片与交付清单

至少四组同机位前后对照，保留 HUD、声音采集条件、输入方式及版本。建议拍双站接管与 K9 首枪、集镇快取和深搜、船坞撤出与副岛圈压、黑潮港合约和满包取舍。新布局不允许同机位时标定同一入口、相同视角和意图。另交高画质室内外原图、模拟触控与一次失败录像。给出每段时间码和该看什么。脚本布置与连续真实输入分别标识。无硬件如实写明。

报告目录提供首个可玩提交、最终游戏提交、资料补交提交、下载校验、三分钟路线指引、地图变化图、决策与失败轨迹、性能原始数据、逐项结论和未验清单。只提交必要证据，勿把本机缓存、完整浏览器档案、真实存档或大批中间帧加入仓库。
