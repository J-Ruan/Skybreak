# 《破空行动》玩家体验重构 · 开发任务书

**让第一次进大厅的人在 5 秒内找到想玩的模式，出发前说得清自己会损失什么。** 同一候选还要解决 Beta 7 的帧耗、启动响应和长时返厅问题。本阶段沿用七轮规划，不另设 Beta 8。只交评审候选，正式版仍为 Beta 2。

[交给开发会话](START.txt) · [下载完整交接包](https://github.com/J-Ruan/test1/raw/refs/heads/main/docs/handoff/Skybreak-Player-Experience-Kit.zip) · [原型 HTML](https://github.com/J-Ruan/test1/raw/refs/heads/main/docs/handoff/player-experience/Skybreak-Lobby.html) · [四页设计提案 PDF](Skybreak-UX.pdf) · [44 项验收表](checklist.csv)

![真实游戏取景制作的交互原型。右侧三张主卡，训练独立，左下角进入创意工坊](lobby.jpg)

## 01　先核对工作对象

| 对象 | 开工要求 |
| --- | --- |
| [review · 6b98ca0](https://github.com/J-Ruan/test1/tree/6b98ca07873b25f1b2404b73d60994e226ab52dc) | 派发时的评审提交。拉取最新 review，确认含此提交，核对后续变化。从它的最新后继开工，保留历史报告和全部失败样本 |
| [游戏 · 2b9e511](https://github.com/J-Ruan/test1/tree/2b9e511e79ecdfb41669bf12a12dba7f8c433ed6) | [原 HTML](https://github.com/J-Ruan/test1/raw/2b9e511e79ecdfb41669bf12a12dba7f8c433ed6/dist/Skybreak.html) · [原 ZIP](https://github.com/J-Ruan/test1/raw/2b9e511e79ecdfb41669bf12a12dba7f8c433ed6/dist/Skybreak.zip) · [校验值](baseline/game.sha256)。本轮复现和前后对照锚点，与上述 review 的游戏内容相同 |
| main、develop | 提取本次任务资料，核对路径差异后合入。不得拿正式版游戏覆盖候选。原版、工作树、证据目录分离 |
| [设计原型](Skybreak-Lobby.html) | 下载后离线打开，体验切模式、撤离调整、放回、练习、工坊、指南。内含实机取景、3 名示例干员和 4 件示例物品，止于出发预览。正式实现连接原有实时场景、输入、资产、战斗和结算，不打包原型或仿造数据 |

先读仓库 AGENTS.md、docs/development/README.md、[负责人复核摘要](https://github.com/J-Ruan/test1/blob/main/docs/reports/beta-7-final-lead/README.md)和[上一候选的报告](https://github.com/J-Ruan/test1/tree/6b98ca07873b25f1b2404b73d60994e226ab52dc/docs/reports/beta-7-final)。再按[交互规格](DESIGN.md)、[性能硬门槛](PERFORMANCE.md)、[测试与交付](TESTS.md)执行。

## 02　按这个顺序交付

| 顺序 | 实际交付 | 对应验收 |
| --- | --- | --- |
| 先复现 | 固定原件和匿名档，核对 5 组超线、4 项响应退步、返厅疑点及五类界面问题。先做性能归因，后续优化独立提交 | UX-01 至 03、35 |
| 先交可玩的主流程 | 从原封面进实时大厅，六模式全部能玩。先打通免费出发、带入确认、练习零扣费和返回。提供首包、同机场景录像、操作路线和已知未过项 | UX-04 至 21 |
| 完善其余页面 | 仓库、设置、指南、实战提示、结算同步精简，补齐键鼠触屏、短屏和旧档。用实际候选验证首次体验 | UX-22 至 34 |
| 冻结游戏字节 | 完成性能修改和视觉回归。对同一终版重测整套预算、响应、连续运行、玩家盲测及外测。任一相关修订后重新绑定、复验 | UX-35 至 41 |
| 独立复核 | 交源码、离线 HTML、游戏 ZIP、对比图、有声录像、原始测量及四张结果表。全新检出后复建、回读、复算 | UX-42 至 44 |

优化可以提前做。首包不得等同终版，所有终验数据必须指向实测游戏。无设备时先推进可独立完成的工作，明确缺口。

## 03　保留、变更与签收

- 保留头盔封面和「进入游戏」、实时 3D 基地、8 名干员、14 把主枪和 K9、经典换弹 0.20 / 0.62 / 0.87、六模式、地图、天气、驾驶、破坏、AI、声场、字幕、无 WebGL2 救援、经济和所有存档。保持左右手、横竖布局、透明度、撤销及无障碍能力。离线单机，不做联网、用户投稿或新货币。
- 本任务更新大厅层级、进入路径、练习分流和常驻文案。新流程替代旧界面步骤，保留原功能与安全约束。旧的「先练枪」并入单独的训练入口。旧脚本依赖的六张并排卡、竞技二次确认及常驻种子框，按[等价映射](TESTS.md)换成真实操作。其他要求沿用 [B7](https://github.com/J-Ruan/test1/tree/main/docs/handoff/beta-7)、[B7R](https://github.com/J-Ruan/test1/tree/main/docs/handoff/beta-7-revision)、[B7F](https://github.com/J-Ruan/test1/tree/main/docs/handoff/beta-7-final)。如图稿省略功能，以本任务书、资产规则和验收条件为准。
- **原 74＋28＋32 项与本次 44 项逐行回答。** 合计 178 个编号，可共用有效证据，不把重叠条目计成独立实验。P0 立即退修，P1 本阶段修完，P2 需外部条件。任何失败、未实测、证据错版或无法重现均保留「评审候选，未签收」。自动检查为必要条件，项目负责人独立复测后再建议签收。
- 开发结果在 docs/reports/player-experience/ 新建。仅正常快进 review，不改正式下载、main、develop、历史标签或 Release。项目所有者另行决定发布。
