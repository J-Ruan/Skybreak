# 《破空行动》全局美术重构 · 风暴初霁开发任务书

**目标是让玩家从头盔封面进入一座真实运转的黑潮港基地，看到喜欢的干员，立即知道怎么开始，并且第一下就能操作。** 按项目所有者选定的七张图，尽最大可能还原最终实机质感。启动响应、战斗流畅度与还原度分别验收。任意一项失败都需修订。

[交给开发会话](START.txt) · [下载整包](https://github.com/J-Ruan/test1/raw/refs/heads/main/docs/handoff/Skybreak-Afterstorm-Kit.zip) · [七页 PDF](Skybreak-Afterstorm.pdf) · [离线交互原型](https://github.com/J-Ruan/test1/raw/refs/heads/main/docs/handoff/afterstorm/Skybreak-Afterstorm.html) · [原设计说明](DESIGN.md) · [美术执行与比稿](ART.md) · [性能](PERFORMANCE.md) · [验收命令](TESTS.md)

![风暴初霁基地视觉目标，概念图](art/01-lobby.jpg)

| 干员 | 军械库 | 基地仓库 |
| --- | --- | --- |
| [![干员概念](art/02-operator.jpg)](art/02-operator.jpg) | [![军械库概念](art/03-armory.jpg)](art/03-armory.jpg) | [![仓库概念](art/04-store.jpg)](art/04-store.jpg) |
| **港区市场** | **云港档案** | **黑潮撤离出发准备** |
| [![市场概念](art/05-market.jpg)](art/05-market.jpg) | [![档案概念](art/06-archive.jpg)](art/06-archive.jpg) | [![出发概念](art/07-raid.jpg)](art/07-raid.jpg) |

**以上均为概念图。** 下载 HTML 后用浏览器打开，点击页签或按左右方向键翻页，C 切换现版与概念，F 放大，其他六页可看纯场景。画面内按钮为示意。图上单页没有展示的功能仍须完整保留。七张图和原型随包可离线查阅，游戏源码、历史数据与原验收工具由完整 Git 仓库提供。

## 接手与边界

- 仓库 [J-Ruan/test1](https://github.com/J-Ruan/test1)。派发时 [review 的交付记录 197d790](https://github.com/J-Ruan/test1/tree/197d790b6ee67ea5afeda2ba804a344058275cdb/docs/reports/player-experience-revision) 对应 [游戏 11b3e82](https://github.com/J-Ruan/test1/tree/11b3e82dbaeb763d2fe33b6a2c5fcf59daaf521f)。[双包指纹](baseline/game.sha256) · [负责人评审 PDF](Review.pdf) · [复核说明](https://github.com/J-Ruan/test1/blob/main/docs/reports/afterstorm-lead/README.md)。查最新后继，以含派发点的最新 review 实际源码继续。独立工作树合入 develop 的交接资料，核对游戏树不变。禁止从正式版倒退开发。
- 继续单机优化，维持七轮规划。沿用原项目架构、构建与离线单 HTML，修改 src、assets 后再构建。当前正式版仍为 Beta 2。本任务不增加联网、付费或新模式，不重写存档，不单独改 dist。
- 先读 AGENTS.md、docs/development/README.md、上面全部材料、[上一轮专项](https://github.com/J-Ruan/test1/tree/main/docs/handoff/player-experience-revision)及[玩家体验原规格](https://github.com/J-Ruan/test1/tree/main/docs/handoff/player-experience)。对旧命令，本轮替换接手点、写入目录与执行顺序。保留原断言、预算、历史反例和未验项。

## 交付次序

| 阶段 | 交给玩家的结果 | 进入下一步的依据 |
| --- | --- | --- |
| 1　先处理两个阻塞问题 | 新档第一下就能出发。集镇、开局、雨战和桥面稳定 | 用随包工具复算原数据。对 F1 六批和 F2 启动、首击做定向实测。记录瓶颈、具体改动、前后量值与等价证据。先消除退步，避免在卡顿路径叠加重资源 |
| 2　可试玩首包 | 原「进入游戏」→ 新基地 → 雷霆检视 → P90 → 免费出发并开火 → 返厅 | 先让三个代表场景在真实渲染器跑通。交 review 可玩包、同机位原帧、正常操作路径和未完成清单。复查最慢的场景、首击和返厅，发现明显退步先修。首包不用全量终验 |
| 3　全局完成 | 八位干员、全部枪械、仓库、市场、档案、出发页与局内外其余界面统一 | 完成 [逐页规范](ART.md) 与新旧功能映射，七页逐页对照。补全真实场景动效、声音、触控、键鼠、短屏、异常与低配置验证。每个改动只跑影响到的检查 |
| 4　冻结验收 | 同一份游戏、完整证据、可复现的结论 | 集成后先做短测。有明确阻塞先修，再冻结。按 [TESTS.md](TESTS.md) 对冻结字节全量验一次，原始记录由多项共享。失败逐项定位，保留反例。代码有变化须在最终版本补齐全部同版验收 |

## 不可牺牲的体验

1. 保留原头盔封面、原字样与「进入游戏」，进入前不写档、不出声、不提前开局。保留 3D 基地、真实干员骨骼、武器与全部交互。拒绝截图贴底、预录循环代替实时交互、假按钮、降画质、隐藏功能、降低 AI 或删减声场。
2. 首屏三大卡依次为黑潮撤离、团队竞技、经典五波。靶场独立，角落创意工坊仅含爆破和大逃杀。无多余说明堆叠。保留上次主模式、追踪任务和完整导航。三种主玩法新档从可操作大厅至可战斗各最多两次主动操作，靶场一次，工坊两款默认正式各最多三次。都要实测开火。
3. 全部地图、室内外、掩体、天气、载具、破坏、敌我 AI、技能、武器改装、十四主枪与 K9、经典换弹 0.20 / 0.62 / 0.87、六模式独立规则、档案成长、仓储交易、保险、练习隔离和资产原样保留。无 WebGL2 救援、键鼠、左右手、横竖布局、全局及逐键透明度、撤销、三指、减动态、字幕和静音仍有效。
4. 旧档升级、备份导入导出、崩溃与待结算恢复必须保护真实资产。只用临时档做破坏性试验。美术图里的等级、物价、库存、天气和任务进度是示例，实机必须读真实状态。

## 签收与授权

[原 178 项对照](inherited.csv) 加 [18 项专项](checklist.csv)，五张表共 196 行。多行可引用同一实测，一行也不能默认为通过。最终证据放 `docs/reports/afterstorm/`。旧报告只读。自动化零失败是必要条件，另由负责人独立比稿、复测和审查设备、真人、音画与账本。任何失败、缺证、待补或版本不符均标 **评审候选，未签收**。能独立完成的修复不得因缺外测搁置。

只允许正常快进 review 并更新该分支试玩入口，保留历史和回退点。禁止改 main、develop、正式下载、标签和 Release。正式发布由项目所有者另决。
