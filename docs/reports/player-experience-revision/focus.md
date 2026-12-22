# 工坊、短屏与带入账单

本页比较 [2ce317c 原件](before/README.md) 与冻结版 11b3e82。使用 Chromium 156，临时浏览器数据，全程无真实玩家资产。两份随包探针分别得到 [12 条问题](before/probe/probe.json) 和 [0 条问题](probe/probe.json)。[冻结版界面门禁](control/ui.txt)返回 0。脚本覆盖的窗口和触点通过，系统大字和实体触控仍需独立复核。

## 误触与短屏

|窗口|原件|修订|实点与尺寸|
|---|---|---|---|
|640×560|[右侧触发转身](before/probe/lobby-640x560.jpg)|[修订后](probe/lobby-640x560.jpg)|中心及各边向内 3 px 都只开工坊|
|600×560|[右侧触发转身](before/probe/lobby-600x560.jpg)|[修订后](probe/lobby-600x560.jpg)|同上，只有爆破与大逃杀两个选项|
|320×530|[三卡高度 42.765625](before/live/320x530.jpg)|[三卡高度 44](live/320x530.jpg)|宽 294.40625 CSS px|
|320×512|[三卡高度 39.703125](before/live/320x512.jpg)|[三卡高度 44](live/320x512.jpg)|宽 294.40625 CSS px|

- [原脚本](../../../docs/handoff/player-experience-revision/probe.py)先暂停帧循环检测 52 种几何，另开正常时钟实点 15 次。两次错点各有命中抽样与实际事件两条记录，另有六张卡和两个价格问题。
- [扩展脚本](../../../tests/revision_edges.py)暂停游戏时钟，浏览器仍处理真实输入序列。[70 个布局样本](edges/edges.json)含 549、550、551 高度、旋转与模拟非对称安全区。350 次实际触摸全部只向 creative 派发可信按下、松开、点击各一次。28 次转身、检视、近看、复位从可见按钮或「更多」进入。连续变更尺寸 94 次核对位置和命中，未将几何扫描计作实际点按。
- 三个独立新档使用[真实帧循环](control/first.txt)，从可操作大厅到战场均两次主动输入，随后每档实际开火一次。[撤离](first/raid.json) · [竞技](first/team.json) · [五波](first/classic.json)。[九种触控尺寸](paths/)、[鼠标](mouse/runs.json)和[键盘](keyboard/runs.json)各自走六种模式的九条正式及练习路径。受控模拟与玩家首见测试分开计数。

## 单件详情和结算

|通过市场买入|原件|冻结版|
|---|---|---|
|73 发重型弹，1.61 kg|[重复](before/probe/item-0.jpg)|[估值 584](probe/item-0.jpg)|
|1 瓶饮料，0.32 kg|[重复](before/probe/item-1.jpg)|[估值 130](probe/item-1.jpg)|

单价、数量、身份和总账计算保留，仅去掉详情在 itemLabel 之外的第二份估值。详情可见编号，未展开时隐藏。[短横屏](risk/568.jpg) · [购买及带入全账](risk/ledger.json) · [逐步摘要](control/risk.txt)。

1. 新档从 10000 买完剩 9123。勾选两件预览[估值 714、实扣 0](risk/mixed.jpg)，操作为「确认带入并出发」。[放回饮料](risk/withoutDrink.jpg)剩 584，[取消](risk/cancel.jpg)回到 714，[全部放回](risk/reset.jpg)恢复免费。
2. 练习后库存仍有原编号两件，金币保持 9123。正式带入后仓库移走这两件，主动放弃一次，重开没有再次扣费。保险另验，不将估值当作支付。
3. [旧档实测](upgrade/ledger.json)用 395748d 写入后切换到冻结版，核对两个物品编号、选择、偏好、退出和重开。另用同名两瓶拆分到不同编号，分别选取，再放回一瓶，正式带入、放弃后另一瓶仍在库，余额 9706。[迁移操作](control/upgrade.txt) · [拖动、合并和批量交易](stock/report.json)。

本机使用浏览器独立来源和匿名数据。真实断网解压直开、备份跨路径迁移与坏档恢复按[外测规程](external.md)另验。

## 正常时钟复查

[原件](before/live/live.json)和[修订](live/live.json)均在 8 个窗口开启 WebGL，跨方向连续调整大小，各等六次实际动画帧。640×560、600×560、320×530、320×512 使用与原件相同机位。两个短屏三卡实测均为 44 px。另在大窗口分别点[转身](live/turn.jpg)、[检视](live/inspect.jpg)、[近看](live/portrait.jpg)与[复位](live/reset.jpg)。两侧均无页面错误和 GL 错误。

相关入口的专项检查见 [19 种窗口](more/windows/points.json)、[真实大厅 60 轮](more/gallery/rounds.json)、[自然结局八局](more/games/results.json)、[布局迁移补测](migration/recheck.txt)。首版旧布局测试读取时写入未完成，保留[过早读取样本](more/inherit/record.json)。同一操作等编辑器关闭后再读，版本从 4 到 5，合法瞄准位置未丢失。

## 交易边界

[超重](bounds/mass/purchases.json)、[同槽主枪](bounds/slot/purchases.json)、[多栈](bounds/stacks/purchases.json)和[保费不足](bounds/fee/purchases.json)都先通过实际购买造出边界，再检查阻止出发、修正和取消。余额仅 50 时，自带一件估值 1520、报价保费 230，不能出发。放回后费用回零，取消后余额仍为 50。[投保和预设](extras/policy/accounts.json)和[自然出局](extras/death/accounts.json)分别记录主动放弃与出局后的正式结算。
