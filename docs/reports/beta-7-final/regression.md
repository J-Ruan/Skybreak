# 候选 2b9e511 的玩法、音频和兼容性

[构建指纹](suite/game.txt) · [总日志](suite-run.txt) · [听觉与生命周期](suite/status) · [历史功能](suite/archive/status.txt) · [地图](suite/maps/status.txt) · [港区](suite/port/status.txt) · [战术](suite/tactics/status.txt) · [边界](suite/fixes/status.txt)

本版独立重跑 57 条命令，53 条退出 0，4 条失败。外层脚本继续收集结果。原始文字错误均保留，文本日志去行尾空白。部分旧脚本直接序列化了非有限数字，导出 suite 时使用 [strict5.py](../../../tests/strict5.py) 仅把这些哨兵改为同名字符串，并解析核对。预算帧文件保持原样。这里的脚本均在匿名档操作，旧提交与当前运行分开。

## 四条原始失败

|原命令|观察|复验入口|
|---|---|---|
|[active4](suite/tactics/log/active4.txt)|键盘操作后直接取触摸按钮位置，空矩形触发类型错误|[active7](ui/active/active.json)先真实触摸，检查旧指针释放，再接管两站|
|[closing](suite/fixes/log/closing.txt)|键盘切换后尝试按住已收起的 F，未能触发触摸|[relay](ui/relay/proof.json)恢复触摸后按同样的时间点接管，检查执行者、信用和同刻声源|
|[edges](suite/fixes/log/edges.txt)|找不到可见的 KeyG，触摸超时|[替换取点代码](../../../tests/relay7.py)先真触摸恢复，测目标和 44 px 尺寸，再触 KeyG、KeyB。[第 1 次](ui/gate1/edges.json) · [2](ui/gate2/edges.json) · [3](ui/gate3/edges.json) · [4](ui/gate4/edges.json) · [5](ui/gate5/edges.json)|
|[本地文件](suite/archive/log/local.txt)|受管 Chromium 首次导航报 ERR_BLOCKED_BY_ADMINISTRATOR|[解压重试](package/local.txt)也被策略阻止。[离线路由](suite/archive/log/test_file9.txt)通过。真实解压直开保留待补验|

## 已继承的游戏

- [进入前检查](suite/archive/log/intro4.txt)、[进入与恢复](suite/archive/log/test_entry8.txt)、[游戏主流程](suite/archive/log/test_game.txt)、[六模式](suite/archive/log/modes.txt)、[历史存档](suite/archive/log/test_upgrade_b15.txt)均通过。[换弹对照](suite/archive/log/compare.txt)逐把比对 15 枪、两套配置、两种换弹各 401 个采样点，24,060 个姿态相符。
- [五组靶场与战术复算](suite/tactics/log/summary.txt)中，第二个 HTML 指纹 3e63b990 开头为本次游戏。五组损血为 0、0、1、2、4。96 个受控局面中无攻方组 48/48 解除，有攻方组 26/48 解除。[八局 44 回合](suite/tactics/rounds.json)是无玩家输入的 AI 观察，主动交互另见上表和[触摸复验](controls.md)。[容量和临界接手](suite/fixes/boundary.json)与 [K9 退路](suite/fixes/sidearm.json)继续保留。
- [地标矩阵](suite/maps/log/matrix5.txt)、[跨区](suite/maps/log/routes5.txt)、[边缘](suite/maps/log/bounds5.txt)和[生存路径](suite/maps/log/survive5.txt)分开记录。群岛 16 个完整脚本结果为 2 胜 14 负。[三合约](suite/port/log/port5.txt)12 条、[供电路线](suite/port/log/power.txt)3 条均撤离成功。这些固定场景不能用于推断玩家胜率。
- [三场自然结算与十次切换](suite/lifetime/lifetime.json)前三局均为战败，切场后检查对象与资源。[另外 36 轮](suite/heap.txt)保留独立，长期编辑与实弹见[十批返厅](memory.md)。

## 听觉与资产

- [武器发射](suite/guns.csv)涵盖玩家 216、友方 189、敌方 189 发。[衰减](suite/distance.csv)在 5→30 米扣底后，K9 为 8.875、AKM 为 8.770、AA12 为 8.662、M24 为 8.592 dB。左右双响调序差 0.567 dB，见[同算法三版测量的末组](balance.json)及[当前波形](suite/fixes/mix/mix.wav)。[环境与脚步](suite/field/) · [声像和遮挡](suite/space6/) · [连续交火](suite/continuity/)。
- [四组轨迹](suite/live.txt)在正常、有意静音、无设备和压力条件下摘要一致，均以 c7502a4b 开头。[混音](suite/levels.csv)默认 −1.360、最大 −1.289、单声道 −1.220 dBFS，静音稳态峰值为 0，压力下峰值 64 声部，结束后活声部和排队为 0。另测实时总线峰值 −3.67 dBFS。实际外放、耳机和真人题目按[外测方案](external.md)单列。
- [历史清点](package/history.json)只读查询 13 个标签、4 个已有 Release。标签及 main 和 Beta 3 到 Beta 6 共 18 份归档与各自 HTML 一致。[命令输出](package/archive.txt)和[版本表](history/versions.md)可供回退时核对。

## 界面与表现等价性

[原 27 条](ui/status)中 26 条通过，旧 [options7](ui/options.txt) 仍把透明度当成一次点击轮换，直接转去点击尺寸。新面板拦住了底层输入，该命令在原超时内失败。[适配脚本](../../../tests/options7f.py)将两处旧轮换替换为点开、End 调到上限、完成，并补上不透明度 0.4 的保存断言。[第一次适配](iterations/options/first.py)在异步保存完成前读取布局，得到空对象，重开时已读到左手和合法位置。[原错](extra/options.txt)保留。第二次在两处保存后等待布局对话框实际关闭，沿用原 13 秒超时。关闭只发生在保存成功后，失败保持弹窗。确认保存、刷新后数据一致。[复测](options-recheck/options.txt) · [退出码](options-recheck/status)。其它选项、取消、键位、资产、试听和极端值断言保留。

- 上表 active、relay 和五次 gate 均通过。[门前有无物品](ui/doors.json)各 24/24，[移动听觉](ui/hearing.json) 12 组，[背包压力与负重](ui/stress.json)独立记录。旧脚本报错仍记在原命令，不将等价复跑计入原通过数。
- [基地出击](ui/paths/runs.json)、[持有与中断](ui/hold/series.json)、[键盘焦点](ui/keyboard.txt)、[驾驶与死亡观战](ui/state/cases.json)取自真实页面输入与受控状态。可回放[界面状态短片](ui/state/states.mp4)，受控片段用于复核事件顺序。
- [十九机位](ui/pixels/pixels.json)的两版 HTML、视角、画质、缓冲尺寸、提交量和像素指纹分列。六个高画质、十三个流畅画质样本的世界颜色缓冲差异均为 0。界面层有意改变，另用图像与实际触点验收。
- [原声事件对比](ui/voices/delta.json)两侧各 1,482 个事件，操作和事件一致，PCM 相减 RMS 为 −57.881 dBFS，残差峰值 0.031599。峰值分别 0.85045350 和 0.85045356。没有宣称波形完全相同。[原件 FLAC](ui/voices/old.flac) · [本版 FLAC](ui/voices/new.flac) · [生成步骤](../../../tests/voices7r.py)。固定音频时钟下调用游戏内声场的受控样本，与[实时游玩录音](film.md)分别保存。
