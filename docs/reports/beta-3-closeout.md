# Beta 3 复核结论与 Beta 4 开发起点

**Beta 3 可试玩，完整验收仍待修订。** 按项目所有者决定，将 B3-22 最后修订、B3-57 补验与 Beta 4 战术 AI 合在[第四轮任务书](../handoff/beta-4/README.md)内，先修再开发。正式下载继续使用 [Beta 2 经典换弹版](https://github.com/J-Ruan/test1/releases/tag/skybreak-beta-2)。本次仅发布开发任务资料。

## 核查对象

[上一任抽查](beta-3-lead-check.md)所指修订游戏为 [1afca10](https://github.com/J-Ruan/test1/commit/1afca10440bb242953826d541fab40a7744e7f54)。后续 [421267a](https://github.com/J-Ruan/test1/commit/421267a7cbc982bb44832f1480a3a41b3c27bdea) 补交审片、验收表与原始计时，[2e6f6ef](https://github.com/J-Ruan/test1/tree/2e6f6efdd6e4961a6f7fffb7e0f381059376fa1f) 补查低墙及六模式。游戏与构建入口仍相同，[HTML 和 ZIP 校验值](../handoff/beta-4/baseline/game.sha256)与修订包一致。

[开发方验收表](https://github.com/J-Ruan/test1/blob/2e6f6efdd6e4961a6f7fffb7e0f381059376fa1f/docs/reports/beta-3/checklist.csv)自评 58 项通过、1 项未测。负责人独立复核为 **57 项通过、1 项失败、1 项待补验**。12 项 P0 在已测条件下通过。

- **直接复跑**　校验原件和重建、16 组射击配置、三种遮挡、双 HUD 方向、低墙开关晃动、六模式重进、匿名旧档与重复结算、24,060 个经典姿势、触屏模拟和救援路径。原受击后坠落误报已修复。P90 与 M249 旧手套相交风险仍在。
- **独立发现 B3-22**　25 米 AA12 穿薄木命中防具靶，胸部 2 点全部吸收。总表命中 1/1，分组脱靶 1，页尾脱靶 0。[实拍](../handoff/beta-4/baseline/range-tab.jpg) · [五组对照](../handoff/beta-4/baseline/range.json) · [计数入口](https://github.com/J-Ruan/test1/blob/2e6f6efdd6e4961a6f7fffb7e0f381059376fa1f/src/range.js#L200-L260)。建议保留有效伤害统计，明确接触、全吸收与真实脱靶。
- **复算与审片**　对照开发方两段视频和 199 对记录，战斗七字段及 27 个枪声触发时点一致。按[开发方计时原表](https://github.com/J-Ruan/test1/blob/2e6f6efdd6e4961a6f7fffb7e0f381059376fa1f/docs/reports/beta-3/PERF.md)复算，十人团队帧耗中位数 +0.81%，P95 +8.66%。环境为 480 × 270 流畅档 SwiftShader。只有相对参考价值。
- **待补验**　实体手机与独立显卡均未验证。断网浏览器加载 ZIP 中原始 HTML 已通过，直接 `file://` 打开受浏览器策略阻止，实听、长局和全地图边界待查。

## 负责人追加的战术 AI 基线

用同一受审 HTML 各跑两遍靶场、受控回防和整场流程。三份输出分别逐字节一致。受控场景设定初始人数、站位、武器和剩余时间，后续由游戏内 AI 和规则推进。整场样本采用原有练习对局，玩家占一席且无输入。

| 样本 | 观察 |
| --- | --- |
| [8 场 50 回合](../handoff/beta-4/baseline/rounds.json) | 19 次部署中只有 3 次双方仍有 AI，16 次已无防守 AI。共 2 次解除。玩家开局持有装置 10 回合 |
| [96 个受控局面](../handoff/beta-4/baseline/retake.json) | 无人干扰 48/48 合法解除，双方活跃 20/48 解除。近点余 10 秒的 1v1 有 8/8 在开始解除后 1 秒内阵亡。无干扰多人近点有 16/16 多人同时在交互半径内超过 1 秒 |

当前 `defuse.js` 的目标分派在最后 11 秒将所有守方指向装置，交互又直接寻找第一个满足条件者。实测支持优先排查操作意愿、分工与接替。不能从这组初始布局推断所有场景的难度，也不能把旧版 122 回合与本组直接合并。

[复现与指标](../handoff/beta-4/TESTS.md) · [70 项验收表](../handoff/beta-4/checklist.csv) · [开发提示词](../handoff/beta-4/START.txt)
