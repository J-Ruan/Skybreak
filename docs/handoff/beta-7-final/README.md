# 《破空行动》Beta 7 最终修订版任务书

**完成第七轮收尾。** 左手玩家能看清雷达、读懂任务，能把开火键调淡而保留清晰的互动键。十人交火、集镇与桥面驾驶不再超出预算。反复进退不积累对局资源。验收者用下载件和干净仓库能得到同样的结论。

[交给开发会话](START.txt) · [修改意见与图片](FIXES.md) · [验收方法与命令](TESTS.md) · [32 项验收表](checklist.csv) · [基线](baseline/) · [负责人复核](https://github.com/J-Ruan/test1/blob/main/docs/reports/beta-7-revision-lead/README.md) · [交接包 ZIP](https://github.com/J-Ruan/test1/raw/refs/heads/main/docs/handoff/Skybreak-Beta7-Final-Kit.zip)

## 01　锁定接手版本

| 对象 | 接手办法 |
| --- | --- |
| [review · 4f31709](https://github.com/J-Ruan/test1/tree/4f3170981501a77365906f3593b863271de339e7) | 派发时最新评审提交，含[开发报告与原始数据](https://github.com/J-Ruan/test1/tree/4f3170981501a77365906f3593b863271de339e7/docs/reports/beta-7-revision)。从包含它的最新 review 开工，先核对后继变更 |
| [游戏 · 39487e0](https://github.com/J-Ruan/test1/tree/39487e0da6eaf412411429d23108229edbfbeebf) | 负责人实测的[单文件](https://github.com/J-Ruan/test1/raw/39487e0da6eaf412411429d23108229edbfbeebf/dist/Skybreak.html)和[离线包](https://github.com/J-Ruan/test1/raw/39487e0da6eaf412411429d23108229edbfbeebf/dist/Skybreak.zip)，按[两份 SHA-256](baseline/game.sha256)核验。旧 395748d 仅供回放 |
| main 与 develop | 读取本次任务资料。两分支游戏仍为 Beta 2 经典换弹版，切勿覆盖 review 游戏 |

先读 AGENTS.md、docs/development/README.md、[第七轮原任务](https://github.com/J-Ruan/test1/blob/main/docs/handoff/beta-7/README.md)及[上次修订](https://github.com/J-Ruan/test1/blob/main/docs/handoff/beta-7-revision/README.md)。[原 74 项](https://github.com/J-Ruan/test1/blob/main/docs/handoff/beta-7/checklist.csv)与[修订 28 项](https://github.com/J-Ruan/test1/blob/main/docs/handoff/beta-7-revision/checklist.csv)仍有效。本次更新起点、收尾范围、补验方法和报告位置。保留所有旧表、原始失败样本和历史提交。**不开 Beta 8。**

## 02　交付顺序

| 工作 | 玩家体验与判定 | 验收编号 |
| --- | --- | --- |
| 接手与留证 | 下载、独立重建，旧探针七项应绿。复现左手误触、七组超线及历史审计缺件 | B7F-01 至 02 |
| F1　触控与 HUD | 修好圆形雷达、方图及短屏读数，排除两手预设和自定义冲突。增加全局和逐键透明度，**即使按键最淡也不得与雷达重叠** | B7F-03 至 13 |
| F2　性能 | 先找到主要开销，再用最终游戏重测完整矩阵。每批 P50 增幅 ≤ +5%、P95 增幅 ≤ +10%，保留全部失败和确认批 | B7F-14 至 18 |
| F3　长时运行与实机 | 解释返厅增长和冷启动长尾，核实真机、独显、真人听辨、系统大字和本地文件。可在首包阶段安排设备，最终证据对应终版 | B7F-19 至 26，另见 13 |
| F4　交付审计 | 提供两份缺件的可追溯补证，校正 16 行，原始表不动。干净检出、逐项证据、下载和重建都可复核 | B7F-27 至 32 |

**先交可玩包。** F1 核心功能通过后，向 review 提交可试玩修补包与指纹，附三条操作路线、同机前后图和未过项。随后单独提交性能和稳定性改动，便于回退。发现问题继续在本轮修补。改变游戏字节后，更新受影响的功能证据并重测整套终版预算和稳定性，旧批不得移作新包结果。

**终版交付。** 在 `docs/reports/beta-7-final/` 新建 README、三张结果表和审计入口。列出游戏与证据提交、HTML 和 ZIP、源码、原画与有声实录、时间码、原始帧、运行命令及退出码、已知问题、存档备份和回退路线。按[测试说明](TESTS.md)在干净副本复验，最后从 GitHub 回下载。大型素材按仓库约定另存，未经授权不建 Release。

## 03　签收规则

- 对原 74、上次 28、本次 32 个编号分别作答。编号有交叉，允许共用同一有效证据，不把行数当作独立实验次数。全部从「待补验」开始。直接受改动影响的项目需终版实测。历史事实可引用固定提交及等价依据，标明受测版本。
- P0 失败立即退修，P1 未过留在第七轮继续修，P2 为实机与外部补验。**四项工作、透明度和所需补验全部通过后才能申请终验。** 任一未过、未证实、证据错版或互相矛盾，保留「评审候选，未签收」。系统受限时写明原错、补验环境、负责人和步骤，继续独立工作。不得用「不适用」消除缺设备、超时或失败项。
- 开发方提交自验结论，负责人独立复测后决定是否建议通过。仅允许正常快进 `review`。不得强推、重写历史、替换 main 或 develop、变动标签或发布 Release。正式发布由项目所有者另行决定。

## 04　保留项

原头盔封面和「进入游戏」、点击前不写档不锁鼠不出声、实时 3D 基地、八名干员、六模式和免费训练、仓库交易、经济成长、旧存档及无 WebGL2 救援全部保留。保留 14 把主武器与 K9、经典换弹 0.20 / 0.62 / 0.87、改装、战术 AI、地图、载具、天气、破坏、战场声场和播报规则。保持画质、帧内工作量及玩法公平性。禁止以减少对手或声部、隐藏信息、缩小热区、改变随机流、降低渲染质量或放宽测试换取通过。

沿用 `src/`、`assets/` 与 `python build.py`。离线单文件，ZIP 根目录只含同一份 Skybreak.html。不要手改 dist。只用隔离的匿名测试档案，不收集玩家资料。
