# 回归与控制方式

本轮结论对应冻结游戏 11b3e82。下表沿用上轮分组以便逐项对照。测试用独立匿名数据。实际部署和触摸由浏览器发出。大部分测试通过 rig8 固定模拟时钟，8 次自然结局由原 tick 推进，不能代表真人胜率。战备快照、追踪章节、受击、警告和地图特定状态用受控样本。[三新档](first/)、[时延](native/)、[解包运行](package/)和[录屏](film.md)另用浏览器原生帧。数据只回答各自断言，真机和玩家见[外测](external.md)。

[批次及命令](times.txt) · [队列](queue.txt) · [追加命令](more/commands) · [交易与稳定性命令](extras/commands) · [界面重放](replay/commands) · [HUD](overlay/commands) · [输入补测](control/cmd)

## 原样结果和等价路径

[原库批次](suite-run.txt)总计 57 项，原样 48 过、9 报错。状态拆成[港区](suite/port/status.txt)、[地图](suite/maps/status.txt)、[战术](suite/tactics/status.txt)、[规则](suite/fixes/status.txt)、[旧档与枪械](suite/archive/status.txt)、[声音](suite/status)。[入口界面](ui/status)原样 20/27。[追加](more/status)含 4 项旧入口错误和 1 项保存时序错误。[重放](replay/status)六个程序通过。下列映射保留报错，不把原脚本改记为通过。

|原样未过项目|原因及实际重放|
|---|---|
|[active4](suite/tactics/log/active4.txt)、[closing5](suite/fixes/log/closing.txt)、[edges6](suite/fixes/log/edges.txt)|键盘后不能直接读取隐藏触摸栏。active7 和 relay7 先注入屏幕操作再重新读取命中点，检查无射击、互动和旧指针。[四局及 40 个输入](ui/active/active.json)、[接替与物资](ui/relay/proof.json)、[五轮切换](ui/status)|
|[feedback_edges](suite/archive/log/feedback_edges.txt)|旧测试冻结主循环却等待整个战场建好。现在基地先实绘，等人物就绪后再显式执行测试场景准备，保留反馈断言。[重放](replay/feedback_edges.txt)|
|[test_entry8](suite/archive/log/test_entry8.txt)|六入口分为三张主卡、靶场与工坊内两个选项。逐项点击，保留双页、存储失败、重试和恢复。[重放](replay/test_entry8.txt)|
|[test_game](suite/archive/log/test_game.txt)、[modes](suite/archive/log/modes.txt)|先展开五波配置，返回主按钮。竞技无需二次 fight。工坊练习显式选择，靶场用 warmup。[游戏](replay/test_game.txt)、[六模式各两轮和十次军械库](replay/modes.txt)|
|[test_file9](suite/archive/log/test_file9.txt)、[local](suite/archive/log/local.txt)|练习编号现在要先打开工坊，选择大逃杀和练习，展开编号。实际断网路由验证通过，file 导航被策略阻止。[独立检出与原错](package/)|
|[paths](ui/paths.txt)、[train](ui/train.txt)|正式局没有 seed，工坊不覆盖主选择。九路线分别按新控件发出真实输入，记录步骤、局内动作与资产差分。[实际步骤](paths/568x320/runs.json)、[新老档各三次靶场](extras/train/archive.json)|
|[goals](ui/goals.txt)、[screens](ui/screens.txt)|旧跳过按钮与常驻六入口已调整。追踪、领取、满仓、待接收与可关闭指南按实测状态核对。实际展开预设、扩容与指南再测子控件。[目标](replay/goals7/cases.json)、[14 窗口 242 个页面状态](replay/screens7/)、[结果](replay/screens7.txt)|
|[keyboard](ui/keyboard.txt)、[options](ui/options.txt)|用三个主卡方向键、工坊二级、Esc 焦点和编号输入代替六卡遍历。透明度改用原生滑块。[148 次键盘操作](more/keys/nav.json)、[设置](more/options/options.json)|
|[state](ui/state.txt)|旧 showStock 已不存在。保持原受控装备，展开 uxGear 并从出发确认区读保费。[快照](control/state/cases.json)|
|[edge](more/edge.txt)、[press](more/press.txt)、[probe](more/probe.txt)、[short](more/short.txt)|窄屏从更多进入设置，选择可见角色入口，读取现有布局与主操作。原始探针只改控制路径，九路线另做真实出战。[迁移后](more/mapped-edge/result.json) · [按放](more/mapped-press/press.json) · [七项](more/mapped-probe/result.json) · [九次](more/mapped-short/runs.json)|

教学用例使用[跨模拟步持有输入](control/held/timeline.json)，与上轮先按后立刻抬起导致未生效的用例分开。检查搜索、背包、地图和接应。详细结果见[输入](control/status)、[交易](extras/status)与[HUD](overlay/status)。

## 按主张取证

- 触控模拟 320×568、360×800、390×844、568×320、844×390、768×1024，键盘 1280×720，鼠标 1366×768、1920×1080。每尺寸九条共 81 条。五条正式主动退出各多一份战报，三练习及靶场比较资产子集零差。另有[八次自然结局](more/games/results.json)，含原厂 AKM 和阵亡重生 P90 改装选择，蓝图内容受当前账号限制。
- [19 窗口](more/windows/points.json)和[混合带入](risk/ledger.json)用五点几何检测。[另测真实按放](control/clicks1/data.json)为 19 个窗口准备出发与关闭各 5 次，以及 844×390 五个危险确认位置，合计 195。每次检查 pointerdown、pointerup 和 click 的目标与 isTrusted。其余控件用实际路线与几何扫描交叉检查，未穷举每个按钮的每个触点。战场另有[驾驶 900 点](ui/drive/matrix.json)、[三指](more/fingers/shots.json)、[雷达](more/centers/centers.json)。
- [真实市场两件 714](risk/ledger.json)和[同名饮料](more/stock/steps.json)经过 UI 购买，另做[批售与合堆](stock/report.json)。[预设及投保](extras/policy/accounts.json)主动放弃不赔，[自然出局](extras/death/accounts.json)另核保险返还。仓库扩容和坏档恢复见[备份](extras/backup/accounts.json)，练习空编号和非法编号见[三模式](extras/choice/actions.json)。
- [天气](control/weather1/samples.json)从正式三合约确认奖励，再进练习实测夜间雷暴。追踪主线用内存样本只查锁定提示，不计真实任务推进。
- 复跑附加项用 python tests/experience_clicks.py、experience_weather.py、experience_batch.py，各自传新输出目录。[命中](control/status)、[天气](control/status)、[库存](control/status)均有命令和退出码。原脚本及计分器保持不变。

## 同版复用

按输入方式和尺寸匹配已存证据，六个触控窗口直接使用 [paths](paths/) 的对应子目录，1366×768 直接使用[鼠标](mouse/runs.json)。另取 1280×720 键盘和 1920×1080 鼠标。九个触控尺寸与 1366×768 的鼠标键盘合计 99 条，新增两种组合 18 条，以上只按唯一记录计数。568×320 补测还验证每次点按前中心、边界、滚动位置，单列这些新增断言。市场两件交易、两种解包路径、正式矩阵和三版响应也各只取原始一次。新增进程诊断、材料读回、仪器与真实时间测试各有不同测量对象。

## 声音与控制

[动态电平](suite/levels.csv)默认、最大、单声道和实战峰值分别 −1.36、−1.289、−1.22、−3.67 dBFS，静音峰值为 0。[与 2b9e511 的动作及声音](ui/voices/delta.json)1482 个事件和动作次序一致，波形残差约 −60.97 dB。保留声轨供复听。自动计量无法裁定听感。[54 题](suite/blind/listening.csv)只有题目与空答卷，真人外放和耳机另验。

原件与冻结版的[静音警告](control/warnings/)单独使用 2ce317c 和 11b3e82，两侧不再引用较早的 UI。HUD、底板、别名及控件响应见[四组结果](overlay/status)。[交易及实际动作](extras/status)单列备份、预设、超重、锁定、双击、自然出局、指南、八名干员、编号与群岛。自动用例使用临时档，模拟时钟和浏览器启动分开。

## 布局旧档保存时序

本轮新增一条[原驱动失败](more/inherit.txt)。旧件 395748d 写入横屏开火、换弹与瞄准位置，竖屏左手。[原始记录](more/inherit/record.json)在导入后已识别两处冲突，点保存后立即读取仍是第 4 版，尚含三个原位置。检查 src/input.js 的 close 和 src/ledger.js 的 saveLayout，布局提交独立取得写锁。flush 只处理普通偏好，不能保证这一事务已经提交。

[补测驱动](../../../tests/revision_inherit.py)仍运行原文件中的所有断言，只在点保存后读取对话框状态、等待关闭并额外断言存档版本前进。无固定延时。[时序](migration/recheck.txt)第三次保存按下后编辑器仍打开且处于不可操作状态，持久档为 4，关闭后为 5。[重载记录](migration/retest/record.json)显示竖屏配置保留，横屏保留合法瞄准，开火和换弹冲突已修。重开、坏值规范化、未来版本只读和其余资产检查通过。原失败不改写。

复验时用 git show 395748d:dist/Skybreak.html 导出至外部路径，然后运行 python tests/revision_inherit.py 新输出目录 旧件路径 dist/Skybreak.html。仅在新匿名浏览器上下文运行。
