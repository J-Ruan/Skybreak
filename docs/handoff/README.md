# 开发交接

当前基线为 **Beta 2 经典换弹版**。后续版本尚未发布。本次风暴初霁从已含玩家体验专项修订候选的 `review` 接续，合入 `develop` 任务资料。先看 [协作约定](../../AGENTS.md)、[构建步骤](../development/README.md) 和 [已知问题](../reports/README.md)。

## 接任项目负责人

[交接书](lead/README.md) · [启动提示词](lead/START.txt) · [独立复核](../reports/beta-3-lead-check.md) · [负责人初次交接快照 ZIP](Skybreak-Lead-Kit.zip)

接任时先查最新 `review` 和候选报告。下方任务书用于开发执行和评审对照，已有候选时从对应版本继续。

## 当前任务 · 全局美术重构 · 风暴初霁

[**风暴初霁开发任务书**](afterstorm/README.md) · [交给开发会话](afterstorm/START.txt) · [七张概念图](afterstorm/art/) · [交互原型](https://github.com/J-Ruan/test1/raw/refs/heads/main/docs/handoff/afterstorm/Skybreak-Afterstorm.html) · [设计说明](afterstorm/DESIGN.md) · [下载完整交接包 ZIP](https://github.com/J-Ruan/test1/raw/refs/heads/main/docs/handoff/Skybreak-Afterstorm-Kit.zip)

[七页 PDF](afterstorm/Skybreak-Afterstorm.pdf) · [逐页比稿](afterstorm/ART.md) · [负责人核查](../reports/afterstorm-lead/README.md) · [性能退修](afterstorm/PERFORMANCE.md) · [196 项验收方法](afterstorm/TESTS.md) · [包内校验值](afterstorm/SHA256SUMS)

接续含 197d790 的最新 review，原件 11b3e82。保留七轮规划，先解决两项性能问题，再对照七图完成真实可玩场景和全局界面。只写新报告 docs/reports/afterstorm/，冻结前定向验证，终版同版验收。

交接包 SHA-256　`395b6bbc0b588db4f1f903b41e0cc344319ee636fc83cdaaa5ccb305b62f65f2`

## 上次任务存档 · 玩家体验重构专项修订

[**专项修订任务书**](player-experience-revision/README.md) · [开发执行提示词](player-experience-revision/START.txt) · [修改意见与复现截图](player-experience-revision/FIXES.md) · [独立评审 PDF](player-experience-revision/Review.pdf) · [下载完整交接包 ZIP](https://github.com/J-Ruan/test1/raw/refs/heads/main/docs/handoff/Skybreak-Player-Experience-Revision-Kit.zip)

[复核摘要](../reports/player-experience-lead/README.md) · [39 条重点复查](player-experience-revision/focus.csv) · [178 项索引](player-experience-revision/checklist.csv) · [验收步骤](player-experience-revision/TESTS.md) · [包内校验值](player-experience-revision/SHA256SUMS)

接续包含 fc32ead 的最新 review，受测游戏 2ce317c。保留大厅、玩法与资产，优先解决 8 批帧耗超线和工坊误触，复验操作响应、物资详情、稳定性与外测。新报告写入 docs/reports/player-experience-revision/。

交接包 SHA-256　`c098b0b3b65651de9a6f25e7d99a2c5343174bb83e24e5f293d0419d80e51208`

## 上次任务存档 · 玩家体验重构

[**玩家体验重构任务书**](player-experience/README.md) · [开发执行提示词](player-experience/START.txt) · [下载交互原型](https://github.com/J-Ruan/test1/raw/refs/heads/main/docs/handoff/player-experience/Skybreak-Lobby.html) · [设计提案 PDF](player-experience/Skybreak-UX.pdf) · [44 项验收表](player-experience/checklist.csv) · [完整交接包 ZIP](https://github.com/J-Ruan/test1/raw/refs/heads/main/docs/handoff/Skybreak-Player-Experience-Kit.zip)

[负责人复核](../reports/beta-7-final-lead/README.md) · [界面规格](player-experience/DESIGN.md) · [性能要求](player-experience/PERFORMANCE.md) · [测试命令与签收](player-experience/TESTS.md) · [复现基线](player-experience/baseline/) · [包内指纹](player-experience/SHA256SUMS)

接续包含 6b98ca0 的最新 review，实测游戏 2b9e511。三个主模式、独立靶场和角落创意工坊，缩短开局路径，明确资产风险。保留原三表，另验首见盲测、整套帧耗、启动响应和返厅稳定性。仅交 review 候选，未签收。

交接包 SHA-256　`3fab8da71fa48a28fad0ee79cfea6aa140da63d04b96ea0ca307d7714cc87cd7`

## 上次任务存档 · Beta 7 最终修订版

[任务书](beta-7-final/README.md) · [开发执行提示词](beta-7-final/START.txt) · [修改意见](beta-7-final/FIXES.md) · [验收与命令](beta-7-final/TESTS.md) · [32 项清单](beta-7-final/checklist.csv) · [反例及基线](beta-7-final/baseline/) · [下载最终修订交接包](https://github.com/J-Ruan/test1/raw/refs/heads/main/docs/handoff/Skybreak-Beta7-Final-Kit.zip)

先读[负责人复核](../reports/beta-7-revision-lead/README.md)。从含 4f31709 的最新 review 接手，受审游戏为 39487e0。修好左右手 HUD 与短屏布局，增加全局及逐键透明度，完成 38 组性能与新增确认、长时及实机补验、干净检出审计。保留原 74 项和修订 28 项。仅交 review 候选。

交接包 SHA-256　`c81337ae16b560e70303ef63d4c9b528523b4473d678d5cd7f873c95fa06fb06`

## 上次任务存档 · Beta 7 修订版

[任务书](beta-7-revision/README.md) · [执行提示词](beta-7-revision/START.txt) · [修改意见](beta-7-revision/FIXES.md) · [28 项验收](beta-7-revision/checklist.csv) · [复验方法](beta-7-revision/TESTS.md) · [原始样本](beta-7-revision/baseline/) · [下载修订交接包](https://github.com/J-Ruan/test1/raw/refs/heads/main/docs/handoff/Skybreak-Beta7-Revision-Kit.zip)

先读[第七轮独立评审](../reports/beta-7-lead/README.md)，从含 6987231 的最新 review 接手。实际游戏 395748d。修订按键遮挡、编辑冲突和短屏入口，完成性能与设备补验。原 74 项继续适用。仅交 review 候选。

交接包 SHA-256　`67ef86b40af2e54913f9f08c99bada8d8484caa27687a2f6d249c84fcf2fad7a`

## 原任务存档 · Beta 7 界面与操控

[开发任务书](beta-7/README.md) · [修改意见](beta-7/FIXES.md) · [执行提示词](beta-7/START.txt) · [74 项验收表](beta-7/checklist.csv) · [验收方法](beta-7/TESTS.md) · [实测基线](beta-7/baseline/) · [交接包 ZIP](Skybreak-Beta7-Kit.zip)

从含 3cde495 的最新 review 继续。先读[第六轮复核](../reports/beta-6-lead/README.md)，处理紧急字幕抢占、十人开局和声音增量、返厅内存，再做入口、基地、操作与发布前整理。只交 review 候选。

## 前轮资料 · Beta 6 战场听觉

[任务书](beta-6/README.md) · [修改意见](beta-6/FIXES.md) · [启动提示](beta-6/START.txt) · [71 项验收表](beta-6/checklist.csv) · [测试与试听](beta-6/TESTS.md) · [实测基线](beta-6/baseline/) · [下载交接包 ZIP](https://github.com/J-Ruan/test1/raw/refs/heads/main/docs/handoff/Skybreak-Beta6-Kit.zip)

先读[第五轮独立复核](../reports/beta-5-lead/README.md)。从含 987162c 的最新 review 接手。先处理 F1 至 F4，再完成声音系统。本轮保留历史四项复现，交接包附 48 条卷门记录、64 组堆叠、移动听觉与双声道输出。

## 上轮资料 · Beta 5 地图与玩法

[任务书](beta-5/README.md) · [四项修改意见](beta-5/FIXES.md) · [执行提示词](beta-5/START.txt) · [77 项验收表](beta-5/checklist.csv) · [实验与指标](beta-5/TESTS.md) · [基线](beta-5/baseline/) · [下载交接包 ZIP](https://github.com/J-Ruan/test1/raw/refs/heads/main/docs/handoff/Skybreak-Beta5-Kit.zip)

[第四轮独立复核](../reports/beta-4-lead/README.md)判定 64 项通过、3 项失败、3 项待补验，另有一项满包缺陷。接手包含 db843c7 的最新 review，先做四项修订，再做群岛与港区。保留所有历史记录。

## 较早资料 · Beta 4 战术 AI 与 Beta 3 收尾

[任务书](beta-4/README.md) · [开发执行提示词](beta-4/START.txt) · [70 项验收表](beta-4/checklist.csv) · [实验与指标](beta-4/TESTS.md) · [基线](beta-4/baseline/) · [下载交接包 ZIP](https://github.com/J-Ruan/test1/raw/refs/heads/main/docs/handoff/Skybreak-Beta4-Kit.zip)

先读[负责人复核](../reports/beta-3-closeout.md)。起点为 `review` 的 `2e6f6ef` 或保留该候选的后续提交。B3-22 先单独修订，B3-57 继续补验，随后完成战术 AI。包内包括靶场、受控回防和完整对局三套样本，游戏与原测试套件从仓库取。

## 较早资料 · Beta 3 射击反馈

[任务书](beta-3/README.md) · [开发执行提示词](beta-3/START.txt) · [59 项验收表](beta-3/checklist.csv) · [靶场采样](beta-3/probe.py) · [基线数据](beta-3/baseline.json) · [交接包 ZIP](Skybreak-Beta3-Kit.zip)

已有[修订候选及评审资料](https://github.com/J-Ruan/test1/tree/2e6f6efdd6e4961a6f7fffb7e0f381059376fa1f/docs/reports/beta-3)。保留此处原始要求与对照基线，勿重复派发。

## 历史交接

下方是已归档的任务说明，保留当时的范围与判断。旧提交号可查[新旧对照表](../changelog/commits.tsv)。历史交接包和任务书内的路径、分支及验收步骤只对应原阶段，不能覆盖上方当前基线。

[浏览完整交接资料](https://github.com/J-Ruan/test1/tree/skybreak-handoff-beta-2/handoff)


| 阶段 | 任务书 | 下载 |
| --- | --- | --- |
| Beta 2 | [在线阅读](https://github.com/J-Ruan/test1/blob/skybreak-handoff-beta-2/handoff/Skybreak-Beta2-Handoff.md) | [交接包](https://github.com/J-Ruan/test1/raw/refs/tags/skybreak-handoff-beta-2/handoff/Skybreak-Beta2-Kit.zip) |
| Beta 1.5 | [在线阅读](https://github.com/J-Ruan/test1/blob/skybreak-handoff-beta-2/handoff/Skybreak-Beta1.5-Handoff.md) | [交接包](https://github.com/J-Ruan/test1/raw/refs/tags/skybreak-handoff-beta-2/handoff/Skybreak-Beta1.5-Kit.zip) |
| Beta 1 | [在线阅读](https://github.com/J-Ruan/test1/blob/skybreak-handoff-beta-2/handoff/Skybreak-Beta1-Handoff.md) | [交接包](https://github.com/J-Ruan/test1/raw/refs/tags/skybreak-handoff-beta-2/handoff/Skybreak-Beta1-Kit.zip) |
| 测试 9 | [在线阅读](https://github.com/J-Ruan/test1/blob/skybreak-handoff-beta-2/handoff/Skybreak-Phase9-Handoff.md) | [交接包](https://github.com/J-Ruan/test1/raw/refs/tags/skybreak-handoff-beta-2/handoff/Skybreak-Phase9-Kit.zip) |
| 测试 8 | [在线阅读](https://github.com/J-Ruan/test1/blob/skybreak-handoff-beta-2/handoff/Skybreak-Phase8-Handoff.md) | [交接包](https://github.com/J-Ruan/test1/raw/refs/tags/skybreak-handoff-beta-2/handoff/Skybreak-Phase8-Kit.zip) |
| 测试 7 | [在线阅读](https://github.com/J-Ruan/test1/blob/skybreak-handoff-beta-2/handoff/Skybreak-Phase7-Handoff.md) | [交接包](https://github.com/J-Ruan/test1/raw/refs/tags/skybreak-handoff-beta-2/handoff/Skybreak-Phase7-Kit.zip) |
| 测试 6 | 收录在 ZIP 内 | [交接包](https://github.com/J-Ruan/test1/raw/refs/tags/skybreak-handoff-beta-2/handoff/Skybreak-Phase6-Kit.zip) |
