# 《破空行动》玩家体验重构 · 专项修订任务书

**本轮只修四项。** 保留现有大厅设计，解决战斗卡顿、操作响应退步、按钮误触和重复估值。继续七轮规划，暂不扩充玩法。交付目标为可复验的 `review` 候选。正式版仍为 Beta 2。

[交给开发会话](START.txt) · [完整交接包 ZIP](https://github.com/J-Ruan/test1/raw/refs/heads/main/docs/handoff/Skybreak-Player-Experience-Revision-Kit.zip) · [四页独立评审](Review.pdf) · [逐项修改意见](FIXES.md) · [验收与命令](TESTS.md) · [39 条重点复查](focus.csv) · [178 项验收索引](checklist.csv)

## 1　从正确版本接手

| 对象 | 要做的事 |
| --- | --- |
| [评审线 fc32ead](https://github.com/J-Ruan/test1/tree/fc32eadb8772e94201e0b420321cd8ff11a1c18d) | 拉取最新 review。确认含该提交，先检查后继改动，保留所有报告和失败样本。开发从最新后继开始。 |
| [实测游戏 2ce317c](https://github.com/J-Ruan/test1/tree/2ce317c6350e26aac1a32d943ebfeeae138b5e6a) | 对照 [HTML](https://github.com/J-Ruan/test1/raw/2ce317c6350e26aac1a32d943ebfeeae138b5e6a/dist/Skybreak.html)、[ZIP](https://github.com/J-Ruan/test1/raw/2ce317c6350e26aac1a32d943ebfeeae138b5e6a/dist/Skybreak.zip) 和 [SHA-256](baseline/game.sha256)。该游戏与派发时 review 的源码、资源、构建脚本和发行包一致。 |
| main 与 develop | 仅取本轮交接资料和索引。使用独立工作树，合入前后比对游戏文件。禁止用 Beta 2 覆盖评审线。 |
| 评审依据 | 阅读 [负责人复核](https://github.com/J-Ruan/test1/blob/main/docs/reports/player-experience-lead/README.md)、[开发者原报告](https://github.com/J-Ruan/test1/tree/fc32eadb8772e94201e0b420321cd8ff11a1c18d/docs/reports/player-experience) 和[原交互规格](https://github.com/J-Ruan/test1/blob/main/docs/handoff/player-experience/DESIGN.md)。本次更新接手点、反例、报告路径和验收入口，保留原表与既有约束。 |

## 2　完成标准

| 顺序 | 交给玩家的结果 | 验收重点 |
| --- | --- | --- |
| F1 · P0 战斗 | 进集镇、雨战交火、桥面及群岛落地、十人开局保持画质与音效 | 逐一解释 8 个超线批次。固定 38 组及所有新增确认分别满足 P50 增幅 ≤5%、P95 增幅 ≤10%。 |
| F2 · P1 响应 | 切回撤离就能点准备，首开背包迅速响应 | 解决快速切换、背包冷开和最长任务的三对持续退步。保住启动、设置和首声的改善。 |
| F3 · P0 触控 | 点工坊任何位置都只打开工坊，竖屏主卡易点 | 52 个窗口实测，重点复核 640×560、600×560、320×530、320×512。主卡至少 44×44 CSS px，误触为零。 |
| F4 · P1 物资 | 一眼分清物品估值和真正扣款 | 单件详情只报一次估值。73 发重型弹和一瓶饮料合计 714，未投保实扣 0。取消、放回、练习与正式结算核账。 |

**交付顺序**　先保存旧包反例和测量基线。优先处理 F1 和 F3，分提交修复 F2、F4。提供首个可玩修订包、试用路线和已知问题。全部改动完成后冻结同一份游戏，重跑整套验收，提交最终包和证据。性能测试独占机器串行运行。

## 3　已有体验必须保住

- 原头盔封面和「进入游戏」。实时 3D 基地，八人、14 把主枪和 K9，经典换弹 0.20 / 0.62 / 0.87。保留六种模式、地图、AI、天气、驾驶、破坏、声场、字幕、无 WebGL2 救援和原画质。
- 三张大卡依次为黑潮撤离、团队竞技、经典五波，首屏同见。靶场单列，角落工坊只放爆破和大逃杀。当前模式只给一个主操作。竞技和五波不出现撤离整备与任务。指南默认回答当前问题。
- 三个独立新档从可操作大厅到各自可战斗状态最多两次主动操作，均须验证实际开火。靶场一次，工坊内两款默认正式局从大厅起各最多三次。旧档偏好、主线、领取、保险、背包、市场、存档恢复与所有资产保留。
- 保留左右手、横竖布局、全局和逐键透明度、撤销、三指操作和键鼠路径。禁止通过静态替身、隐藏功能、降画质、减 AI、减声部、禁用天气或改变玩法来换取数字达标。

## 4　交付和签收

按 [TESTS.md](TESTS.md) 在 `docs/reports/player-experience-revision/` 新建报告。旧四表开发自测为 141 通过、13 失败、24 待补验。负责人另要求重开 UX-29 和 UX-30。39 条重点复查都属于原 178 项，保留原编号，不加轮次。

交源码、可玩的单文件 HTML、同版 ZIP、复建记录、截图、有声实录、原始测量、四表、玩家匿名答卷、限制和回退说明。开发结果仅正常快进 `review`。不得改 main、develop、正式下载、历史标签或发布 Release。

**任一失败、缺证、错版或待补验，均标「评审候选，未签收」。** 暂无外测条件就列明责任与复验方法，继续完成其余修复。自动检查通过后仍由负责人独立复核，项目所有者决定发布。
