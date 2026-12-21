# Beta 7 最终修订 · 玩家体验重构前复核

**评审候选，未签收。** 派发时 [review 6b98ca0](https://github.com/J-Ruan/test1/tree/6b98ca07873b25f1b2404b73d60994e226ab52dc) 的实际游戏仍是 [2b9e511](https://github.com/J-Ruan/test1/tree/2b9e511e79ecdfb41669bf12a12dba7f8c433ed6)。正式下载维持 Beta 2。[下一阶段任务书](../../handoff/player-experience/README.md) · [交互规格](../../handoff/player-experience/DESIGN.md) · [性能要求](../../handoff/player-experience/PERFORMANCE.md) · [开发方原始证据](https://github.com/J-Ruan/test1/tree/6b98ca07873b25f1b2404b73d60994e226ab52dc/docs/reports/beta-7-final)

## 本次复核边界

| 证据来源 | 观察 | 决定 |
| --- | --- | --- |
| 玩家亲测的五张截图 | 竞技已选中，左侧仍催促撤离整备。出发主操作掉出首屏，永久丢弃显眼。仓库常驻空预设，指南混合设备，爆破准备先给出大量按键 | 三主模式、独立靶场和角落工坊。出发常显风险及主按钮，危险操作移出，帮助按情境出现 |
| 负责人对原包的检查 | 核对游戏树和[双指纹](../../handoff/player-experience/baseline/game.sha256)，独立工作树重建 dist 无差异。1920×1080 匿名档，团队竞技下原基地 35 个有尺寸按钮，指南 1,628 个非空白字符。新档免费出发按钮顶部约在 y=996，玩家档案内容更多，不能按空档高度设计 | [旧页采样](../../handoff/player-experience/baseline/interface.txt)用于前后对照，盲测和真实对局另验 |
| 负责人雷达复测 | [844×390 三模式两手](../../handoff/player-experience/baseline/radar.json)，每例 3,366 个采样点未检出操作键覆盖 | 保留已修结果，继续覆盖方图、短屏和自定义布局。此结果不能代替真机点击 |
| 原始性能帧复算 | 两个计算实现均退出 1。[114 对数据](../../handoff/player-experience/baseline/budget.csv)中 38 组有 5 组超线，分别为 B6 静音群岛确认、同包雨战首批、集镇首批和确认、十人开局确认 | 复算开发方原始帧，没有在本次派发时重新跑一套性能采集。终版逐组全跑，任何一组失败留在评审 |
| 开发方原生响应及返厅记录 | [常规和快速分组](../../handoff/player-experience/baseline/response.csv)中四项未插桩指标三对一致变慢。快速进基地最慢约 18.73 秒。长时测试未证明游戏泄漏，浏览器记录仍有增长 | 复测实际可交互时点、持有者和增长上界，保留响应失败和返厅待补验 |
| 负责人制作的设计样稿 | [原型测试](../../handoff/player-experience/baseline/prototype.txt)覆盖 19 种窗口及鼠标和模拟触摸主要路径 | 仅作交互参考。真人首见、风险理解、独显、手机、原生大字、真人听辨及 file 直开均未在这次派发中代签 |

## 旧表未关项

按开发方原表列示，未重新签核其余通过项。旧表与新表有交叉，不累加成独立故障数。

| 表 | 失败 | 待补验 |
| --- | --- | --- |
| B7 | 26、27、64 | 28、45、55、65 至 68 |
| B7R | 18、19、20、22 | 13、21、23 至 26 |
| B7F | 15、16、17、22 | 13、20、23 至 26 |

同包开声的集镇两批均超线，优先做分段定位。新一轮不能以界面精简抵扣性能或资产安全。本次发布的是交接资料，未改动游戏和玩家存档。
