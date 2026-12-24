# 《破空行动》SKYBREAK · 项目负责人交接书

> 当前发布基线为 [v0.1.1 · 暗流](https://github.com/J-Ruan/Skybreak/releases/tag/v0.1.1)。美术、声音与干员精修已随本版交付。请先看[更新记录](../../../CHANGELOG.md)和[构建与验证](../../development/README.md)。下文保留 v0.1.0 交接时的快照。

**接任时的第一件事是确认玩家下载到的版本，以及下一次工作应从哪份源码开始。** 交接时唯一正式版为 [Skybreak-v0.1.0 · 风暴初霁](https://github.com/J-Ruan/Skybreak/releases/tag/Skybreak-v0.1.0)。上一项工作是整理仓库。美术精修已评审、尚未实施，等待项目所有者安排。

[给新会话的启动词](START.txt) · [工程与存档](ENGINEERING.md) · [独立评审与交付](REVIEW.md) · [七页美术评审](../../design/afterstorm/README.md) · [原始资料索引](../../archive/README.md)

## 1　接任时按这个顺序读

| 需要做的判断 | 先看哪里 | 读完应能回答 |
| --- | --- | --- |
| 当前版本和职责 | 本页、[协作约定](../../../AGENTS.md)、[更新记录](../../../CHANGELOG.md) | 谁决定发布，哪些工作已完成，哪些只是建议 |
| 构建与排障 | [工程交接](ENGINEERING.md)、[构建方法](../../development/README.md)、[源码地图](../../development/modules.md) | 从哪个函数开始查，怎样保护旧档，如何复现交付包 |
| 体验与美术 | [七组概念与实机](../../design/afterstorm/README.md) | 哪些设计已获认可，手机版与近景还缺什么 |
| 评审与发布 | [负责人操作手册](REVIEW.md) | 怎样独立核实，何时能下结论，怎样更新 GitHub |
| 历史追踪 | [分类档案](../../archive/README.md) | 去哪里找特定轮次的任务书、源码、复测数据和旧标签 |

首次接任只需按上表阅读当前资料。[历史目录中的旧负责人交接书](https://github.com/J-Ruan/Skybreak/tree/a00ab2884007a74c9c2cdd10c466a7fad793f9f2/docs/handoff/lead)记录到风暴初霁任务派发时，当时的正式版仍为 Beta 2。接任请以本目录为准。只在查具体问题时进入历史目录。网页版 Codex 可能只有浅克隆，无法访问上一会话的文件、聊天、浏览器或登录状态。本交接不依赖那些资源。

## 2　区分四个版本位置

仓库为 [J-Ruan/Skybreak](https://github.com/J-Ruan/Skybreak)，公开，GitHub ID 为 `1494618357`，默认分支为 `main`。旧名 `J-Ruan/test1` 可能出现在早期文档。

| 对象 | 固定位置 | 含义 |
| --- | --- | --- |
| 对玩家发放的游戏 | [4e408a1e](https://github.com/J-Ruan/Skybreak/commit/4e408a1e3d3558084d28f02ce58ea46132b8c21b) | `Skybreak-v0.1.0` 原标签。下载 [ZIP](https://github.com/J-Ruan/Skybreak/raw/refs/tags/Skybreak-v0.1.0/dist/Skybreak.zip) 或 [HTML](https://github.com/J-Ruan/Skybreak/raw/refs/tags/Skybreak-v0.1.0/dist/Skybreak.html) |
| 当次验收材料 | [a00ab288](https://github.com/J-Ruan/Skybreak/tree/a00ab2884007a74c9c2cdd10c466a7fad793f9f2/docs/reports/afterstorm) | 比游戏提交多 8 次提交，含当时的测试与报告。报告写作时尚未发布，之后才创建 Release |
| 整理后的源码 | [c8aa85ba](https://github.com/J-Ruan/Skybreak/tree/c8aa85ba3ff52390d01de9a62349f1285929d06d) | 整理完成时三个分支共同指向这里。`src`、`assets`、`tools`、`build.py`、`dist` 与正式版一致。该快照有 215 个文件，约 49.07 MiB |
| 当前工作线 | [main](https://github.com/J-Ruan/Skybreak/tree/main) · [develop](https://github.com/J-Ruan/Skybreak/tree/develop) · [review](https://github.com/J-Ruan/Skybreak/tree/review) | 分别服务玩家、开发、候选验收。本文档提交会推进分支，实际工作时再查远端 |

整理时移除了四条旧 Release 记录，保留 14 个 Git 标签及原始提交。旧报告、录像、交接压缩包仍可按固定提交找回。Git 完整历史约 2.7 GiB，GitHub 在 v0.1.0 标签下自动打包的源码也含大量旧证据。日常优先浅克隆，或使用发布说明中的精简源码。**旧版源码树里没有这份新交接书。**

### 接任核查命令

在已有仓库根目录执行。以下操作不会切分支、重建游戏或写档。若没有检出仓库，先按[开发说明](../../development/README.md)浅克隆，避免在已有目录上覆盖。

```sh
git status --short --branch
git rev-parse HEAD
git log -1 --format='%h %cs %s'
git ls-remote --symref origin HEAD refs/heads/main refs/heads/develop refs/heads/review refs/tags/Skybreak-v0.1.0
gh api repos/J-Ruan/Skybreak --jq '[.id,.full_name,.default_branch]'
gh release list --repo J-Ruan/Skybreak --limit 10
python tests/verify.py
```

没有 `gh` 时直接核对 [Releases](https://github.com/J-Ruan/Skybreak/releases) 和远端引用。只有源码 ZIP 时可在解压根目录运行校验，但无法从中判断分支最新进度。历史标签不在本地时，按[存档测试说明](../../development/README.md)按需取回。遇到未提交改动先隔离，勿覆盖他人的进行中工作。

**v0.1.0 固定 SHA-256**　下列值来自正式成品，与整理后两份文件再次比对一致。未来版本应分别记录自己的值。

```text
70cda098e1992c17f8cf0f4ea672ed02ea5c32eeda5af208f766dc7b3e327f62  Skybreak.html
339bc745fc48185889c62b05f5f1c7e885172f2798e46e7af857c2b888e1b9bc  Skybreak.zip
```

`tests/verify.py` 只验证本地清单、文件与压缩包内部一致。独立评审还要对照发布标签或上面固定的摘要。只要出现更新的候选，先比较实际游戏文件，再判断旧结论能否沿用。

## 3　负责人怎么工作

项目所有者决定方向、取舍和是否发布。负责人承担规划、技术和美术判断、开发、验收与版本管理。项目有时由另一会话开发，有时由负责人直接实现。按当前委托切换角色，记录谁实际做过哪些验证。

| 收到的请求 | 应交付什么 |
| --- | --- |
| “接手，先看看” | 当时的远端版本和差异、核查结果、风险、下一步建议。没有改动授权时保持只读 |
| “做完了，你看看” | 锁定候选和上轮问题，自己复现并看截图或听原声，给出是否通过、仍有何影响及证据 |
| “制作并上传任务书” | 明确起点、复现、保留项、范围、完成标准和目标分支。上传后给可以打开的路径和提交号 |
| “直接开发” | 从指定版本继续做，保留架构。先复现，再改动、构建、实测、修复、交付。自测要标明执行者 |
| “发布到 Release” | 核对授权版本、下载文件和已知问题，更新玩家入口，回读远端并重新下载验证。具体流程见[交付手册](REVIEW.md) |

用中文，先告诉项目所有者能否玩、能否交付和最重要的问题，再给可核对的例子。实机图应直接展示并注明版本与画质。时间紧时先交可试玩成果，说明剩余风险。回答进度时给已跑完的项目、正在跑的环节和阻塞原因。不要凭耗时猜测进展或随意给完成时间。

## 4　产品沿革与必须保留的体验

这是原创单人战术 FPS。离线游玩、快速进入和真实交互是核心。多人规则由本地 AI 参与。早期十阶段构想后来取消了第十阶段联网，后续优化按七轮推进。玩家体验重构和风暴初霁是后来单独委托的专项。没有已批准的 Beta 8、联网任务或下一版命名。

| 时期 | 为什么会有今天的设计 |
| --- | --- |
| 测试 1–2 | 单机射击、移动、敌人和基础作战奠定玩法。初始“进入游戏”封面是明确保留项 |
| 测试 3 / 3.5 | 黑潮港扩为大型室内外战区，加入动态掩体。玩家反馈地图空、找不到敌人，随后加强交战引导、区域联系和路线价值。扩图要验证玩家何时遇敌、为何移动 |
| 测试 4–5 | 枪械改装、护甲、图标背包和物资进入实战。撤离、竞技与靶场分开，借用、战利品、正式和练习的经济后果各不相同 |
| 测试 6–7 | 实时基地、八名干员、仓库、市场、成长和存档成形。人物曾因粗糙被退回，近景自然度必须单独检查 |
| 测试 8–9 | 恢复封面，天气、可驾驶载具和场景破坏联动。地面白线问题有历史复现。爆破与大逃杀带来潮门枢纽和雾脊群岛 |
| Beta 1 / 1.5 / 2 | 改进渲染、场景与室内细节、枪械与人物，最终保留经典换弹节奏。旧项目位于 `vector/` |
| Beta 3–7 | 依次优化射击反馈、战术 AI、地图玩法、战场听觉、界面与操控。第七轮另有修订和最终修订，重视触屏可达性、左右手布局及按键透明度 |
| 玩家体验重构及修订 | 玩家亲测后要求删减冗余文字，突出三主模式。靶场独立，爆破、大逃杀收进创意工坊。专项修订关注工坊误触、短屏、重复估值与性能 |
| 风暴初霁 | 统一雨后港区的视觉语言，保留实时场景。曾中断开发，后续从已有成果接手、修订并快速验收。正式发布为 v0.1.0，仍有美术和性能缺口 |

历史细节见[开发档案](../../archive/README.md)与[原优化路线](https://github.com/J-Ruan/Skybreak/blob/skybreak-handoff-beta-2/handoff/Skybreak-Beta1-Handoff.md)。旧文档中的仓库名、分支、发布授权、测试时长和下一轮安排以当时为限。

## 5　下一步建议，等所有者选择

- **优先打磨商人与干员。** 市场是七页中偏差最大的一页。先做可旋转、可近看的小范围对比，验证眼神、面部、针织物、表情和柜台光线。检查共用人物系统会影响的其他角色。
- **保留大厅构图与枪械优势。** 改进机身玻璃、湿地和远景层次。夜港从可辨的灯源与倒影入手。仓库、市场、档案恢复醒目的主操作。完整意见和原图见[七页对照](../../design/afterstorm/README.md)。
- **同时守住响应和画质。** 背包首次打开存在已测退步，战斗帧耗尚缺最终结论。优先查与本次改动相关的路径，按[复现方法](REVIEW.md)做小样。不要通过减少功能、冻结人物或降低默认分辨率换取结果。

首次接任报告可以只写四段，依次说明当前玩家版和工作基线、本人实际核查、未解决的问题、最值得先做的一项及理由。若已收到具体执行任务，完成核查后直接进入工作。
