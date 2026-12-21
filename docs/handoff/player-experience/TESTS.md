# 玩家体验重构 · 复现、验收与交付

[主任务](README.md) · [界面规格](DESIGN.md) · [性能复测](PERFORMANCE.md) · [验收表](checklist.csv) · [匿名答卷模板](blind.csv) · [文件指纹](SHA256SUMS)

## 1　先用原件校准

从完整 Git 历史、无个人资产的单独工作树开始。需要 Bash、Python 3.10+、Playwright、Chromium、FFmpeg、中文字体、NumPy、unzip。不使用 Python 的 -O。以下在仓库根目录分段执行，保留命令、错误与退出码，同名输出换新路径。先检查后继改动和原有工作区，遇分叉先保护原件。核对仓库为 J-Ruan/test1。

~~~bash
git status --short --branch
git fetch --no-tags origin main:refs/remotes/origin/main develop:refs/remotes/origin/develop review:refs/remotes/origin/review
git fetch origin tag skybreak-beta-1 tag skybreak-beta-1-5
BASE=6b98ca07873b25f1b2404b73d60994e226ab52dc
ORIG=2b9e511e79ecdfb41669bf12a12dba7f8c433ed6
git merge-base --is-ancestor "$BASE" origin/review
git diff --stat "$BASE" origin/review
git diff --stat origin/review...origin/develop
T=$(mktemp -d)
git worktree add --detach "$T/base" "$BASE"
git worktree add -b feature/player-experience "$T/work" origin/review
cd "$T/work"
git merge --no-edit origin/develop
git diff --exit-code origin/review HEAD -- src assets tests dist build.py
D=docs/handoff/player-experience
KIT=docs/handoff/Skybreak-Player-Experience-Kit.zip
git show "origin/main:$KIT" > "$T/kit.zip"
sha256sum "$T/kit.zip"
unzip -q "$T/kit.zip" -d "$T/kit"
(cd "$T/kit" && sha256sum -c SHA256SUMS)
diff -qr "$D" "$T/kit"
git diff --exit-code "$ORIG" "$BASE" -- src assets build.py dist
cd "$T/base"
(cd dist && sha256sum -c "$T/kit/baseline/game.sha256")
python tests/verify.py
python build.py
git diff --exit-code -- dist
python "$T/kit/gate.py" before
~~~

**before 在原件的预期退出码是 1**，应列出指定五批失败。退出 2 表示版本、数据或计分异常。指纹和母包 SHA-256 以 [main 索引](https://github.com/J-Ruan/test1/blob/main/docs/handoff/README.md)为准。另从主任务固定链接下载原游戏两件比对 Git 字节。受限时记录实际渠道、错误和待补项。以下在同一 shell 继续。

~~~bash
python "$T/kit/baseline/inspect_ui.py" > "$T/interface.txt"
python docs/handoff/beta-7-final/radar.py "$T/radar" dist/Skybreak.html
python "$T/kit/prototype.py"
cd "$T/work"
python "$D/gate.py" init
~~~

- [旧版界面记录](baseline/interface.txt)测 1920×1080 的匿名新档。团队竞技选中时，原基地 35 个有尺寸的按钮，左侧仍出现撤离任务。指南 1,628 个非空白字符，内容高 2,601、可见 994 CSS px。出发清单高 1,105、可见 1,037，天气等会改变字数。按钮数量与字数用于前后对照，不能靠隐藏功能、缩小字体或删除风险提示达标。旧探针依赖旧选择器，限原件使用。
- [雷达基线](baseline/radar.json)为 844×390 三模式、两手共六例，原件应退出 0。新游戏另测圆心、相邻真按键和其它 HUD。原型脚本只检查离线交互稿，19 尺寸及鼠标、模拟触摸两条路径应退出 0。[结果](baseline/prototype.txt)不能抵扣真实游戏测试。
- init 在 docs/reports/player-experience/ 新建 B7.csv、B7R.csv、B7F.csv、UX.csv。共 178 行，初始均待补验，拒绝覆盖已有表。遇到已有提交先读进度，禁止重新初始化抹掉结论。

## 2　界面和实战矩阵

**计步起点**为正常新档可操作的大厅，已过「进入游戏」，无待恢复异常，使用合法默认配置。终点为对应实际对局能移动、射击或完成该模式当前有效输入。每次主动点按、触摸或键盘激活算一步，包含二次确认。不得隐藏加载、强制先滚动、自动代点或写内存跳关。封面到大厅另计响应。

| 场景 | 实际动作和上限 | 观察点 |
| --- | --- | --- |
| 新档黑潮撤离 | 准备出发 → 免费出发，≤2 | 正式借用、零自带，能搜、接应和撤离 |
| 新档团队竞技、经典五波 | 各自点卡 → 开始竞技或挑战五波，≤2 | 使用可见配置，计分、重生或实际推进和首领 |
| 新老档训练 | 训练靶场，1 次 | 能打靶，退出不消耗资产，恢复原选择 |
| 爆破、大逃杀 | 创意工坊 → 模式 → 默认开始，≤3 | 爆破真实攻防，大逃杀实际离机。另测 32 人和练习 |
| 回访和自选 | 从其他模式切回撤离可多一次选卡。自选配置、异常恢复与练习另列 | 不绕过确认，不拿异常路径解释默认路径超步 |

1. **19 个窗口**。1920×1080、1440×900、1366×768、1280×720、1180×820、1024×768、768×1024、915×412、854×480、844×390、812×375、740×360、667×375、640×360、568×320、390×844、375×667、360×800、320×568。逐个检查三张卡、训练、工坊、切换与操作、免费和混合风险区。未自动滚动前截图并采样。关闭后再看焦点与滚动。
2. **全路径九尺寸**。320×568、360×800、390×844、568×320、844×390、768×1024、1280×720、1366×768、1920×1080。六模式进入、正式五条和练习四条，左右手、旋转重进、键盘 Tab / 方向键 / Esc、混合输入、系统栏与非对称安全区。靶场计入四条练习，其余为撤离、爆破、大逃杀。主动退出与自然结束分开，五条正式退出每条应只生成一份战报，练习正式资产差分为零。取真实流水和录屏。
3. **命中及画质**。主按钮、开火、瞄准、互动、关闭和危险确认 ≥44×44 CSS px，其余 ≥32×32。中心和四边内缩 3 px 真实按下松开。首帧和稳定帧都检查，验证最后一项可滚到并退出。圆图、方图、驾驶、观战、跳伞和落地按绘制几何及 1 CSS px 热区扫描。复测 844×390 的 (394,115)、(450,115)、(425,360)，驾驶 18 组 900 点，两手各至少 20 次三指并用。亮日、暗室、雨夜，对比普通文字 ≥4.5∶1、关键图标 ≥3∶1。系统默认和最大字号各验原生 125% 与 150% 缩放。普通与简洁 HUD、字幕 1/1.2/1.4、两底板、尺寸 90/100/115%、透明度全局和五键独立 0/1/10/37/55/59/60%，按 B7F 原方法验合成和实际输入。
4. **资产与异常**。新档、旧档、两件 714 混合、两瓶同名、投保、预设、满仓、超重、只读、损坏导入、待恢复和双标签竞争。选中、取消、返回、确认、刷新与重试逐步核验 PID、数量、弹药、配件、耐久、钱、保费、唯一流水、任务和经验。控制台改账、静态弹窗或跳过交易不算实测。
5. **既有能力**。原库用例、音频、地图、枪械和经济回归沿用[原 B7F 验收](https://github.com/J-Ruan/test1/blob/49957265a0f2c6d7545398f92fa2176174938507/docs/handoff/beta-7-final/TESTS.md)和[上次实际回放步骤](https://github.com/J-Ruan/test1/blob/6b98ca07873b25f1b2404b73d60994e226ab52dc/docs/reports/beta-7-final/replay.md)。不得修改已归档原表、计分器、基线或旧报告。新建 tests 下的界面驱动及断言，附命令和退出码。

| 旧脚本假设 | 终版必须保留的等价验证 |
| --- | --- |
| 六张模式卡都用 mode-* 再按 start | 三主卡与主操作、独立训练、角落工坊再选。保留六模式九路径的账目和可操作性断言 |
| 竞技进入后再按 fight | 默认一击进入比赛。另走换枪、改装、阵亡重生，核真实生效配置 |
| 撤离页必有 #seed | 正式无输入框。练习显式展开后焦点一次到达，空值也为练习，原生响应脚本分步记录 |
| 常驻任务、先练枪、旧指南段落 | 切到相关模式或详情真实操作。可直接进靶场，可查全部规则。验证错误不会被隐藏 |

旧脚本先原样保留报错，逐断言写出新选择器和等价路径。禁止空匹配通过、删断言、加隐形按钮骗测试或以原型录屏冒充游戏。实机音画和玩家体验另验。

## 3　真人首次体验

邀请至少 5 名此前未玩过、未看过原型的玩家。每人一次独立首见，不给演示、提示或培训。预先分配三种玩法意图，三种都有人测。示例为「搜物资带回来」「和队友一起抢分」「抵挡五波敌人」。先说意图，再展示可操作大厅，以这一帧为零，计到首次点击、触控或键盘激活。指派撤离时点默认主按钮或选中正确卡都算。若第一次误点或无操作，后续找对仍保留首次失败。首见成功人数至少占全部参与者 80%，成功时限 ≤5000 ms。

同一批每人再看三种出发页，顺序轮换。出发前用自己的话回答「会损失哪些自有物资、现在扣多少钱、能否带回战利品」。仅借用的正式局无自带风险、无保费、撤出可带回合规物资。混合例用无保险的 714 组合，存在自带物损失风险、入场扣款为零、成功可带回。练习不扣不带回。对照同版本真实交易，每人三例全部答对。原答有误就修改并用新一批复验，旧失败保留。

复制 [blind.csv](blind.csv) 到新报告，匿名编号唯一，不收姓名、联系方式、真实存档。每行一人，填终版 HTML 的小写 SHA-256、设备、指定模式、首次操作归属（主模式中文名、其他或未操作）、非负整数毫秒（未操作填 -）、三段去标识原答和各自通过或失败。另附事件时戳、分配表和判分依据。无参与者时仅留表头，写待补验。脚本核数量和比例，负责人核原答、首次操作和实测账本，禁止用开发者演示、自动化或模型回答替代。

## 4　终版验证与报告

执行 [PERFORMANCE.md](PERFORMANCE.md) 全部复测。外测按[设备与听辨规范](https://github.com/J-Ruan/test1/blob/6b98ca07873b25f1b2404b73d60994e226ab52dc/docs/reports/beta-7-final/external.md)重新用终版生成素材。各人各输出 54 题独立先答再揭晓，听不清计入分母。左右、门分别 ≥10/12，距离、枪型分别 ≥9/12，同刻双向 6 题另列。耳机与外放、真实文件协议、实体手机、独显及原生字号各自给证据。受限时记录实际错误、所需设备、责任和补验步骤。

1. 仅改 src、assets 等源文件，用 python build.py 构建。从独立复建和旧包对比确认修改后再更新 dist/SHA256SUMS，提交游戏，固定 40 位游戏提交和两个 SHA-256。ZIP 根目录只有同版 Skybreak.html。游戏、实验、报告分提交，旧日志不重写。
2. 在 docs/reports/player-experience/ 写 README.md 索引、四表、匿名答卷、原始测量、复算和命令。表中完整填写状态、结果、环境、受测游戏提交、对应 HTML_SHA256、报告内已提交的非空证据文件相对路径。多文件用全角分号分隔。外部大文件另留固定索引及指纹。未过项写下一责任与复验。三态只用通过、失败、待补验。历史事实可引用固定旧件，受影响的功能须终版实测。UX-04 至 44 和 B7F-03 至 32 必须绑定终版。
3. 交 1920×1080、844×390、568×320、320×568 的五类页面同机场景前后图和带输入、有原声的连续录像。列三条试玩路线、时间码、已知风险和回退步骤。无真机就明确标注模拟环境。交开发者自测与负责人独立复测两栏。
4. 从另一份全新检出执行下列命令。gate.py check 还要求原报告无改、最终包不同于旧包、原始帧与 final.csv 一致。脚本通过不代表截图、账本和答卷已人工复核。开发方另交自动化和证据审计，逐行验证链接、实测版本、引用及原始断言。隔离副本分别注入假指纹、漏确认组、重用帧、伪通过、缺件、空答卷和首次误点，确认每个问题由对应检查拦下。

~~~bash
D=docs/handoff/player-experience
(cd dist && sha256sum -c SHA256SUMS)
python tests/verify.py
python build.py
git diff --exit-code -- dist
python tests/verify.py
python tests/test_file9.py dist/Skybreak.zip
python tests/test_file9.py dist/Skybreak.zip --local
python "$D/gate.py" budget
python "$D/gate.py" people
python "$D/gate.py" check
~~~

以上逐条记录。budget 与 people 可在报告提交前单验。check 须在游戏、证据与四表都已提交后执行。退出 0 只表示对应自动检查通过，1 表示实测不合格或有待补验，2 表示资料无效或不全。缺真机、无真人、证据缺失均不得签收。首次执行 init 不会判定结果。

5. 交付前重新核对远端，只将候选正常快进 review。按固定游戏提交从 GitHub 回读 HTML、ZIP，比较 Git 原件和解压内容。在干净副本复核源码、版本、四表、预算及证据。远端新增工作先合并复核，禁止强推、覆盖他人成果或为追求全绿删除历史报告。交付消息列出实测、失败、待补项和真实下载地址。不得替项目所有者发布。
