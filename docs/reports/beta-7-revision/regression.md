# 功能、音频和历史兼容回归

游戏为 [39487e0](https://github.com/J-Ruan/test1/tree/39487e0da6eaf412411429d23108229edbfbeebf)，[双指纹](suite/game.txt)，Linux Chromium 156、SwiftShader。使用隔离的匿名档案。原始固定步进、主动输入和自然页面循环按路径分列。脚本自动输入不能代替真人评价。

## 套件运行结果

[全程日志](suite.txt) · [顶层 15 条](suite/status) · [历史入口 17 条](suite/archive/status.txt) · [规则 7 条](suite/fixes/status.txt) · [战术 11 条](suite/tactics/status.txt) · [群岛 4 条](suite/maps/status.txt) · [港区 3 条](suite/port/status.txt)

57 条命令中 53 条退出 0，4 条原命令失败。回归外层脚本继续执行，不以其退出码代替各子项。以下为四条原始失败和本版处理。没有覆盖原结果或放宽战术判定。另有[界面 27 条](ui/status)、[修订专项 7 条](smoke/status)。历史探针的非有限数值由 [strict5](../../../tests/strict5.py) 引为字符串以保存有效 JSON，未处理预算原始帧。文字日志去行尾空白。

|原始失败|问题|独立核对|
|---|---|---|
|[active4](suite/tactics/log/active4.txt)|先用键盘再直接取互动触控键矩形，收起时返回空|[active7](ui/active.txt) 用真实触屏手势恢复输入，确认无旧指针，再走两站接管。[画面与结果](ui/active/)|
|[closing5](suite/fixes/log/closing.txt)|混合输入同样在触控键收起后读取中心|[relay7](../../../tests/relay7.py) 只补切换与取点，临界时限、执行者、信用、同刻声源等断言保留。[证据](ui/relay/proof.json)|
|[edges6](suite/fixes/log/edges.txt)|直接触摸隐藏的 KeyG 超时|真触摸恢复后逐次核对 KeyG 和 KeyB 中心、元素和 44 px，再派发事件。五轮 [1](ui/gate1/edges.json) · [2](ui/gate2/edges.json) · [3](ui/gate3/edges.json) · [4](ui/gate4/edges.json) · [5](ui/gate5/edges.json) 通过。[另录连续操作](film/gate/actions.mp4)|
|[真实 file 协议](suite/archive/log/local.txt)|受管浏览器在首次导航阻止|独立解压也保留[原错](package/local.txt)，[离线路由通过](suite/archive/log/test_file9.txt)。按[外部复验](external.md)在允许的设备复测，保留待补验。|

## 保留的游戏与战术规则

- [封面](suite/archive/log/intro4.txt)、[四种进入方式与恢复](suite/archive/log/test_entry8.txt)、[主流程](suite/archive/log/test_game.txt)、[六模式](suite/archive/log/modes.txt)、[旧版升级](suite/archive/log/test_upgrade_b15.txt)、[经典换弹](suite/archive/log/compare.txt) 全部在本版运行。15 枪、两种配置、两种换弹各 401 个姿态，共 24,060 个样本相符。[同页偏好存储](smoke/lock/race.json) 和跨页排他锁分开验证。保留资产与恢复行为，不对真实玩家档案做试验。
- [五组靶场、96 个局面和八场整局](suite/tactics/log/summary.txt) 开头为历史对照，第二个 HTML 指纹 58251b3b… 才是本次。损血 0、0、1、2、4。无攻方 48/48 成功，受控有攻方解除 26/48。[八场](suite/tactics/rounds.json) 共 44 回合，玩家不输入，只监看战术结果。[玩家主动触控](ui/active/) 分列。[射击模拟](suite/tactics/log/shooting.txt) 延续原对照。原 [满包及接管](suite/fixes/boundary.json) 仍守恒 201 发，[K9 退路](suite/fixes/sidearm.json) 核对武器和弹丸。门口 48 组、移动听觉 12 组、治疗重量与混合输入见[专项记录](controls.md)。
- [群岛地标](suite/maps/log/matrix5.txt) 16/32 人各六个种子，[跨区](suite/maps/log/routes5.txt) 和 [边界](suite/maps/log/bounds5.txt) 分列。[生存](suite/maps/log/survive5.txt) 保留局部和完整轨迹，16 个完整结果含 2 胜 14 负。脚本通过指约束成立，不要求每局获胜。[三合约主路径](suite/port/log/port5.txt) 12 条与[电力路线](suite/port/log/power.txt) 3 条均撤离，受控种子搭配轻重装和是否搜索目标。不能推算真人胜率。[晴雨与反射](suite/port/weather/) 双档 24 张，另有[完整颜色读回](ui/pixels/pixels.json)。
- [原生连续操作](film/repeat/aligned.mp4) 从选择爆破到快速靶场、返回、爆破练习、重新整备、再次练习、退出返厅。[实录时序](film/repeat/live.json)。正式出战单独走[九条进退](smoke/short/runs.json)，对比开始前、出战中、返厅后的账目、弹窗和交互状态。四条练习未动资产，五条正式各增加一条唯一战报，包含撤离损失确认。

## 声音

- [15 枪事件](suite/guns.csv) 覆盖玩家 216、友军 189、敌人 189 发，保留[原声](suite/salvo/)、[空间与材质](suite/space6/)、[环境](suite/field/)、[连续交火](suite/continuity/)。[四枪 5→30 米](suite/distance.csv) 扣底后衰减为 K9 8.88、AKM 8.77、AA12 8.66、M24 8.59 dB，表内另有 36、38 米边界采样。双响调序差 0.567 dB，见[三版同算法测量](balance.json)的最后一项及[候选波形](suite/fixes/mix/mix.wav)。
- [正常、静音、无音频设备、压力](suite/live.txt) 同输入的轨迹摘要均为 c7502a4b…。[压力输出](suite/levels.csv) 默认 −1.360、最大 −1.289、单声道 −1.220 dBFS。受控混音静音稳态采样为零，峰值 64 声部，结束声部和队列归零。正常 AudioContext 内部采样 −3.67 dBFS。另有[实战试听隔离](ui/audition/)和[无声警告](ui/radio/)。
- 已用本版生成 [54 题听辨音轨](suite/blind/trials.flac) 和[空答卷](suite/blind/listening.csv)。校验表格解析器会拒收空表、保留「听不清」分母。没有真人答卷、物理声卡、扬声器或耳机测量。详见[外测说明](external.md)。

## 版本核对

使用 [history7](../../../tests/history7.py) 只读查询 13 个标签和 4 个已有 Release，当前查询返回的 Release 均无附件。标签与接手时相同。逐项从 Git 读取 13 份标签历史、main 和四个后续评审候选，18 份历史记录中的归档 HTML 与同提交 HTML 均相符，没有将历史游戏算作本次新包。见 [版本与指纹](package/history.json)、[远端标签](package/tags.txt)、[恢复说明](../beta-7/guide.md)。正式版仍是 Beta 2。
