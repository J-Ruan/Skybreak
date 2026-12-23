# 实战回归 · 399bceb6

[评审首页](README.md) · [玩法路径](routes.csv) · [原始命令](runs.tsv) · [入口变更与复用](compat/README.md) · [性能判定](performance.md)

本页只记这份冻结包。历史驱动保留原判定和原始失败。外层退出成功可能只表示脚本执行完。每项还要看子命令、实际数组和游戏状态。电脑上的 Chromium 使用软件绘制，允许测试中的受控时钟、种子和状态准备，这类路径不计真人盲测或实体设备表现。

## 群岛与港区

- [四个入口](suite/maps/status.txt)执行完成。[群岛](suite/maps/matrix/)的 16 人及 32 人档共十二种组合，独立重复的初始状态一致。804 处出生、通行、视线、交互与返回检查，失败列表均为空。
- [生存路线](suite/maps/survival/) 16 人、32 人各 16 条，覆盖浅搜与深入两种路线。完整走到结局的 16 条中一胜十五败。全部 32 条路线的 transfer.shots 均大于 0。32 人档深入路线种子 43、219、1002 在指定开火动作前已阵亡，缺 fired 快照，分别实际发射了 19、30、32 发。9 条未完成转移的路线均有 K9 击倒记录。不能据此宣称全程无阻或者玩法平衡。
- [路线](suite/maps/routes/routes.json) 各 12 条直接和绕行路径，共 24 条，末端剩余节点均为 0，两项阻挡检测均为假。[边界、视线、载具和物品](suite/maps/bounds/bounds.json)另测两页并发，首页占用时第二页未获锁，释放后取得。接手时该脚本的[中断](../afterstorm-32820bd3/suite/maps/log/bounds5.txt)没有覆盖。

## 本包停止条件

- [禁用 WebGL 2](suite/archive/log/feedback_edges.txt) 仍可到达存档管理，但编译器拒绝了使用 fwidth 的材质。库存能打开不能证明 3D 场景完好。机库、甲板、预报、皮肤、发丝都须检查导数扩展和不支持时的救援路径。这个问题足以阻止签收，保留[停测记录](suspend.txt)。
- [原离线断言](suite/archive/log/test_game.txt)在 14 枪快捷键通过后报 blob:null。新引入本地音频合成线程。修订版须以实际创建的 Worker、脚本内容和对象 URL 一一对应，任何其他请求或外部依赖仍失败。
- [本地 file 导航](logs/zip-local.txt)受管理策略阻止。[临时隔离地址](logs/zip-route.txt)通过，两种结论分列。

## 其他已测内容

[港区](suite/port/status.txt)涵盖撤离、供电、返厅与 34 条射线，另查流畅与高档的两种天气。[爆破](suite/tactics/log/summary.txt)的 48 次空场均完成，48 次争夺中有 26 次成功解除。[经典换弹](suite/archive/log/compare.txt)比对 15 枪 × 2 配置 × 2 种换弹 × 401 采样，共 24,060 个姿态一致。

[规则子项](suite/fixes/status.txt)核对转移、副武器、门、治疗和移动。门口有无遗物各 24 次开门，全部成功。治疗后归到 15.128 kg。[演算记录](suite/live.txt)四路开声、静音、不建音频和额外火力条件下，事件及结局摘要相同，不等于扬声器实测。[枪声与队友](suite/status)各项按子记录判定。

### 采集边界

本组 57 项中 54 项退出 0，3 项在上面分列。36 轮[短时堆检查](suite/heap.txt)结束时活动声部为 0。不能把此项当作 360 轮长测。外层 suite-run 完成后调度器读到 suspend.txt，在开始 ui-run 前停止，组返回 125。ui-adapt.sh 是准备好的脚本，没有生成本包成绩。
