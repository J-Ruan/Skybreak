# 破空行动 · 玩家体验重构

**评审候选，未签收。** 本次开发自测有 13 项失败，24 项待补验。主要阻塞是软件渲染 8 批超线和操作响应退步。当前包未通过性能门槛，请勿作为正式版分发。

[下载 ZIP](https://github.com/J-Ruan/test1/raw/2ce317c6350e26aac1a32d943ebfeeae138b5e6a/dist/Skybreak.zip) · [下载 HTML](https://github.com/J-Ruan/test1/raw/2ce317c6350e26aac1a32d943ebfeeae138b5e6a/dist/Skybreak.html) · [完整游戏源码](https://github.com/J-Ruan/test1/tree/2ce317c6350e26aac1a32d943ebfeeae138b5e6a) · [四尺寸新旧实录、时间码和原图](film.md) · [直接看 844×390 有声录屏](https://github.com/J-Ruan/test1/raw/e5bd39b12fa09f608477b02242e1f09eca7c116b/docs/reports/player-experience/film/after-844x390.mp4)

## 试玩三条路线

1. 打开解压的 Skybreak.html，点「进入游戏」。新档默认黑潮撤离，点「准备出发」再点「免费出发」。想体验物资风险时，先在市场买重型弹 73 发与一瓶能量饮料，在清单点调整并带入。面板估值 714，未投保时实扣 0。**正式局放弃会失去带入物**。试用请选练习，留空编号也不结算。
2. 选择团队竞技，点枪名确认配置，再开始竞技。阵亡后切换武器看重生结果。回到大厅选经典五波，检查难度和部署，再挑战五波。也可一步进入训练靶场。
3. 从角落「创意工坊」选爆破或大逃杀，分别尝试默认正式与练习。大逃杀可选 32 人练习、指定天气与离机。回厅应保留此前主模式。

切换候选前先在仓库账单导出备份。临时匿名档试玩，注意浏览器会按来源隔离文件存储。回退时另解压原件并使用旧版兼容备份，详见[设备、恢复和回退](external.md)。

## 开发自测与独立评审

|范围|通过|失败|待补验|负责人独立复测|
|---|---:|---:|---:|---|
|[原 74 项](B7.csv)|65|3|6|待评审|
|[修订 28 项](B7R.csv)|18|4|6|待评审|
|[收尾 32 项](B7F.csv)|22|4|6|待评审|
|[本轮 44 项](UX.csv)|36|2|6|待评审|
|合计|141|13|24|未签收|

各表共享实测数据，不将重叠行视为独立测量。独立检出由开发方执行，项目负责人尚未签署。开发过程中[第一轮证据审计](audit/consistency.txt)时 B7F-30、UX-43 尚待审计，所以为 139 / 13 / 26。该轮验证 178 行、350 个路径、81 条输入路线和 228 条序列，拒绝了假哈希、调换列、旧版、缺件、伪通过、漏确认、错分、复用序列、空答卷与错误首击。问卷边界注入只在临时目录中，未混入正式答卷。

[完整四表的独立检出](audit-final/revision)再次复建，核查[全部断言和十类反例](audit-final/consistency.txt)。[逐项退出码](audit-final/status)显示构建和一致性为 0，预算、真人和[总验收](audit-final/verdict.txt)均为 1。没有使用审计通过替代体验签收。

### 仍未通过

- [性能逐对数据](performance.md) · [分段和线程](pressure/) · [全部帧](matrix/cost/) · [原生交互](native/) · [复算](analysis/recount.txt)。固定 27+11 批，每批独立判断，30 过、8 失败。全部首批失败均有对应确认。B5 静音雨战确认、B6 静音桥面和群岛首批超时。同包开声对静音的集镇与雨战各两批及十人开局确认超线。集镇路灯切换时程序重链已经消除，但开声持续开销尚未完全定位，UX-35 待补验。
- 两个基准各 6 对原生交互。接手时的四处响应退步三对均改善。相对 2b9e511，常规首开背包、最长任务和快速切回黑潮至准备点击仍三对一致变慢。练习编号完整路径另外增加两次显式操作。[24 次运行与差值](milestone.md)。
- [连续运行](memory.md)中 1230 轮受控退出无旧局与池外积累，另测真实大厅 60 次。原生类别净增和 GPU 驻留上限待补证。
- [外测](external.md)缺新玩家首见与风险理解、真人两种输出听辨、真机手机、独显冷热、最大系统字号和完整可读性。已有浏览器原生 125%/150% 和场景取色。当前实例的 file 协议被管理策略阻止。[断网解包](package/)的离线路由可运行。[玩家表](blind.csv)只有表头，另有[54 题素材](suite/blind/)。

## 版本与证据

- 核对 [Git 交接和合入前后游戏树](before/calibrate.txt)、[母包和 19 个成员校验](before/kit.txt)、[原型两类输入](before/prototype.txt)、[原型交互](before/proto-retry.txt)和[原型画面](before/prototype-views/)。交互稿仅作设计参考。实际大厅使用实时 3D 人物与枪械。
- [原件](https://github.com/J-Ruan/test1/tree/2b9e511e79ecdfb41669bf12a12dba7f8c433ed6)取自评审线 6b98ca0，合入资料后为 3bb2dc5。[原帧复算](before/gate.txt)重现指定 5 组超线，[原配对](before/paired.csv)反映四项响应差，[旧界面](before/interface.txt)与[雷达](before/radar.txt)另测。原件复算没有当作本轮重新采帧。
- [首包](early/)接入三张主卡、训练与工坊分流。06b218a 分开基地和战场构建，d39dfcd 改仓库、任务、指南和释放指针。[旧包失败和 40 组数据](archive/d39dfcd/performance.md)和[前次长测](archive/d39dfcd/memory.md)只供追溯。697b694 修复重复出发输入，47c5258 稳定灯槽，a07149a 扩大指南热区，[单因素试验及未采用方案](diagnostic/)保留。
- 本包固定游戏 **2ce317c6350e26aac1a32d943ebfeeae138b5e6a**，两件 [SHA-256](download.txt)。[回下载](film-delivery.txt)、[独立复建](package/status)、[历史标签](history/history.json)、[固定游戏入口](history/pinned.csv)分别留证。日志中的 534d564 是开始整套采集时的报告提交，游戏树同一字节。仅向 review 快进提交。
- [旧脚本报错、等价路径和覆盖限制](regression.md) · [运行顺序](queue.txt) · [原始状态](status) · [世界像素](ui/pixels/pixels.json) · [声场差值](ui/voices/delta.json)。游戏模式、八名干员、15 枪、经典换弹、画质和资产机制保留。PCM 有微小差异。
- 在完整历史独立检出运行 `bash tests/experience_clean.sh 仓库外新目录`，含旧入口、file、现行入口、重建、gate.py 和证据反例。查看目录内 status 和每个命令的日志，脚本收集错误后继续。budget、people、check 返回 1 表示超线或缺实测，2 表示资料无效。不要再次 init。原始采样回放使用[任务规范](../../handoff/player-experience/TESTS.md)，在新测量副本的空输出目录执行，保留已有报告。

## 开镜后教学修补

a07149a [受控反例](archive/a07149a/control/reason/timeline.json)使用练习场景 2，先交战后搜索并取物。第 14.08 秒，已远离物资，瞄准过渡余量为 4.86 × 10⁻⁸⁹，提示仍被判定为开镜。2ce317c 仅调整教学提示的遮让条件，真实瞄准输入、开镜开关及仍高于 1% 的动画都继续避让。未修改瞄准动画、扩散和枪弹命中。

[新包逐帧文字与状态](control/held/timeline.json)记录了长按搜索、拾取、B、关闭与重开教学、M、接应、离圈中断。使用固定时钟与普通行动脚本接近目标，键盘和鼠标实际操作。读取 HUD 向画布提交的文字。[第一次复测](control/lesson.txt)在两次模拟更新间按下并松开 F，未触发接应。按住跨越更新后，[倒计时](control/held/hold.jpg)与[取消](control/held/cancel.jpg)均可见。

## 当前实测入口

- [三个新档实际开火](first/)使用页面原生时钟。三个存档相互隔离。
- [负重](bounds/mass/purchases.json)、[叠数](bounds/stacks/purchases.json)、[保费](bounds/fee/purchases.json)、[同部位](bounds/slot/purchases.json)只用匿名新档和原市场。使用受控时钟，从购买到拒绝、减重和取消都核资产。选 M249 买 1650 发步枪弹，超重 3.75 公斤，减一叠仍超 1.20 公斤，再减一叠通过。保费例余额 50、报价 230，放回枪改用免费借用后可继续。14 叠改为 13 叠后确认成功。
- [战备快照](control/state/cases.json)与[控件变化](control/state/states.mp4)使用受控模拟及测试物品，不计作市场购买。[原件](control/warnings/before/warning.mp4)与[候选](control/warnings/after/warning.mp4)是有意静音的最后五秒对照，采样时钟固定。另有[真实触点与逐帧字幕](control/warnings/after/events.json)。这两组仅用于诊断。

[冻结版 38 批、响应与剩余问题](milestone.md)。2ce317c 的集镇第 110 帧尖峰已消除，整套 38 批有 8 批失败，原生响应尚有退步。保留全部超线样本。

[追加的九次进程诊断](diagnostic/process.md)与[远端完整四表回验](network.txt)对应同一游戏。回验记录指向 3c518b9。此次补充只增加诊断和记录，四表结论不变。
