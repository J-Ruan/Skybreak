# 破空行动 · 玩家体验重构

**评审候选，未签收。** [可玩首包、路线与已知限制](early/) · [原件校准](before/) · [隔离实验](diagnostic/)

原始帧双算重现 5 组失败，常规和快速三对结果重现四项同向变慢。隔离实验单独记录，不作预算判定。终版预算、四张表、稳定性与外测仍在补验。

[新包回读](archive/a07149a/download.txt) · [前一版性能与失败](archive/d39dfcd/performance.md) · [前一版受控返厅](archive/d39dfcd/memory.md)。目录 archive/d39dfcd 归档旧件原始日志，命令和输入字段保留当时工作树路径。此目录不能作为新版实测。


## 开镜后教学修补

a07149a [受控反例](archive/a07149a/control/reason/timeline.json)使用练习场景 2，先交战后搜索并取物。第 14.08 秒，已远离物资，瞄准过渡余量为 4.86 × 10⁻⁸⁹，提示仍被判定为开镜。2ce317c 仅调整教学提示的遮让条件，真实瞄准输入、开镜开关及仍高于 1% 的动画都继续避让。未修改瞄准动画、扩散和枪弹命中。

[新包逐帧文字与状态](control/held/timeline.json)记录了长按搜索、拾取、B、关闭与重开教学、M、接应、离圈中断。使用固定时钟与普通行动脚本接近目标，键盘和鼠标实际操作。读取 HUD 向画布提交的文字。[第一次复测](control/lesson.txt)在两次模拟更新间按下并松开 F，未触发接应。按住跨越更新后，[倒计时](control/held/hold.jpg)与[取消](control/held/cancel.jpg)均可见。

## 当前实测入口

- [三个新档实际开火](first/)使用页面原生时钟。三个存档相互隔离。
- [负重](bounds/mass/purchases.json)、[叠数](bounds/stacks/purchases.json)、[保费](bounds/fee/purchases.json)、[同部位](bounds/slot/purchases.json)只用匿名新档和原市场。使用受控时钟，从购买到拒绝、减重和取消都核资产。选 M249 买 1650 发步枪弹，超重 3.75 公斤，减一叠仍超 1.20 公斤，再减一叠通过。保费例余额 50、报价 230，放回枪改用免费借用后可继续。14 叠改为 13 叠后确认成功。
- [战备快照](control/state/cases.json)与[控件变化](control/state/states.mp4)使用受控模拟及测试物品，不计作市场购买。[原件](control/warnings/before/warning.mp4)与[候选](control/warnings/after/warning.mp4)是有意静音的最后五秒对照，采样时钟固定。另有[真实触点与逐帧字幕](control/warnings/after/events.json)。这两组仅用于诊断。

[冻结版 38 批、响应与剩余问题](milestone.md)。2ce317c 的集镇第 110 帧尖峰已消除，整套 38 批有 8 批失败，原生响应尚有退步。保留全部超线样本。
