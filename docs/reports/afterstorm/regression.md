# 历史回归与游戏路径 · 8e904d85

[试玩和版本](README.md) · [操作路线](routes.csv) · [适配说明](compat/README.md) · [采集顺序](runs.tsv) · [性能失败项](performance.md)

## 历史脚本

[汇总](suite/status)和五个子目录合计 57 项，56 项退出 0。唯一未通过的是受设备管理策略阻止的 [file 导航](logs/zip-local.txt)，沿用同次执行的[失败记录](suite/archive/log/local.txt)。外层 suite-run 的退出码仅说明执行完成。

- [归档入口](suite/archive/status.txt)中，[旧版渲染路径](suite/archive/log/feedback_edges.txt)和[离线加载](suite/archive/log/test_game.txt)均已通过。[独立 WebGL 1 检查](web1/views.json)覆盖七页、开火与返厅。旧离线脚本拒绝所有请求，适配器只容许该页面实际创建并读取脚本内容的单条音频 Worker 内存请求。服务器请求仍会令测试失败。[旧包阻塞记录](../afterstorm-399bceb6/regression.md)保留。
- [地图四项](suite/maps/status.txt)中，群岛 16 人与 32 人共 12 组，独立启动的初始状态和进入前状态可重复。[804 个检查点](suite/maps/matrix/)的失败列表全部为空。[生存 32 条](suite/maps/survival/)中 16 条走到结局，2 胜 14 败。32 条转移快照都有发射记录，31 条具有指定开火时点的记录。[32 人深入路线 1002](suite/maps/survival/32-6-1.json)在转移时已阵亡，记录为 K9，32 发，保留这个失败对局。旧脚本部分未取得的数值写成 NaN，使用脚本读取原件。
- [路线](suite/maps/routes/routes.json)共 24 条，起步方向与绕行分别检查，末端均无剩余节点，两项阻挡均为假。[并发](suite/maps/bounds/bounds.json)检查第二页取得占用的结果依次为假、真。[黑潮港](suite/port/status.txt)有高炮与供电路径、气象和地表检查。[竞技、爆破与训练](suite/tactics/status.txt)保留实际回合、射击、接管、导航和清场状态。
- [规则](suite/fixes/status.txt)覆盖转移、门口交互、治疗、移动和射击。有无遗物各 24 次开门，治疗后恢复到 15.128 kg。[15 把枪的装填比对](suite/archive/log/compare.txt)两种配置、两种换弹、401 个时点，共 24,060 项姿势一致。[五名干员能力确认](deploy/actions.json)另有实操数据，八人演练入口见[演练记录](drill/actions.json)。
- [音频与模拟](suite/live.txt)在实声、静音、无声卡模拟和压力条件下事件及结局摘要相同。[混音统计](suite/report.txt)的默认、最大、单声道、实时样本峰值依次为 −1.36、−1.289、−1.22 和 −3.67 dBFS。[36 轮短测](suite/heap.txt)末轮无活动声部。音频文件和事件序列不能代替真人听辨。
