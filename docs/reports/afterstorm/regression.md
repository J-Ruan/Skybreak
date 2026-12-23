# 历史回归与游戏路径 · 8e904d85

[试玩和版本](README.md) · [操作路线](routes.csv) · [适配说明](compat/README.md) · [采集顺序](runs.tsv) · [性能失败项](performance.md)

## 历史脚本

[汇总](suite/status)和五个子目录合计 57 项，56 项退出 0。唯一未通过的是受设备管理策略阻止的 [file 导航](logs/zip-local.txt)，沿用同次执行的[失败记录](suite/archive/log/local.txt)。外层 suite-run 的退出码仅说明执行完成。

- [归档入口](suite/archive/status.txt)中，[旧版渲染路径](suite/archive/log/feedback_edges.txt)和[离线加载](suite/archive/log/test_game.txt)均已通过。[独立 WebGL 1 检查](web1/views.json)覆盖七页、开火与返厅。旧离线脚本拒绝所有请求，适配器只容许该页面实际创建并读取脚本内容的单条音频 Worker 内存请求。服务器请求仍会令测试失败。[旧包阻塞记录](../afterstorm-399bceb6/regression.md)保留。
- [地图四项](suite/maps/status.txt)中，群岛 16 人与 32 人共 12 组，独立启动的初始状态和进入前状态可重复。[804 个检查点](suite/maps/matrix/)的失败列表全部为空。[生存 32 条](suite/maps/survival/)中 16 条走到结局，2 胜 14 败。32 条转移快照都有发射记录，31 条具有指定开火时点的记录。[32 人深入路线 1002](suite/maps/survival/32-6-1.json)在转移时已阵亡，记录为 K9，32 发，保留这个失败对局。旧脚本部分未取得的数值写成 NaN，使用脚本读取原件。
- [路线](suite/maps/routes/routes.json)共 24 条，起步方向与绕行分别检查，末端均无剩余节点，两项阻挡均为假。[并发](suite/maps/bounds/bounds.json)检查第二页取得占用的结果依次为假、真。[黑潮港](suite/port/status.txt)有高炮与供电路径、气象和地表检查。[竞技、爆破与训练](suite/tactics/status.txt)保留实际回合、射击、接管、导航和清场状态。
- [规则](suite/fixes/status.txt)覆盖转移、门口交互、治疗、移动和射击。有无遗物各 24 次开门，治疗后恢复到 15.128 kg。[15 把枪的装填比对](suite/archive/log/compare.txt)两种配置、两种换弹、401 个时点，共 24,060 项姿势一致。[五名干员能力确认](deploy/actions.json)另有实操数据，八人演练入口见[演练记录](drill/actions.json)。
- [音频与模拟](suite/live.txt)在实声、静音、无声卡模拟和压力条件下事件及结局摘要相同。[混音统计](suite/report.txt)的默认、最大、单声道、实时样本峰值依次为 −1.36、−1.289、−1.22 和 −3.67 dBFS。[36 轮短测](suite/heap.txt)末轮无活动声部。音频文件和事件序列不能代替真人听辨。

## 旧界面脚本

[原始 28 项](ui/status)中 20 项成功，8 项保留失败。[左右手](ui/fingers/inputs.json)各 20 次三指，核对移动、转向、开火、松开和取消。[驾驶](ui/drive/matrix.json)18 组 900 个命中点零错误，退出无滞留指针。[最后五秒](ui/priority.json)六项严格检查、[A/B 站](ui/radio/radio.json)十二组和[移动听觉](ui/hearing.json)十二组均通过。[音频比较](ui/voices.txt)两侧 1482 项事件与动作相同，残差峰值小于 0.000001。

原始报错涉及旧[六卡入口](ui/screens.txt)、[方向键顺序](ui/keyboard.txt)、[透明度按键循环](ui/options.txt)、[默认编号框](ui/paths.txt)、[训练回访](ui/train.txt)、[跳过热身](ui/goals.txt)及[旧仓库函数](ui/state.txt)。这些路径的原始失败与当前入口适配结果分开核对。

[离线试听](ui/audition/audition.json)是第八项。左右脚步成功，语音窗口峰值为零。时间线显示发起语音时为 2.501 秒，异步调用结束时已经到 3.701 秒，紧接着执行静音。保留[原始波形](ui/audition/audition.flac)和首次失败，另测真实播放时钟及离线调度。

[键盘适配](more/keys/nav.json)通过 147 个键序步骤。三张主卡切换、工坊进出、练习编号录入、靶场、爆破、暂停、设置、返回与弹窗焦点均走实际按键。[资产路线](routes.csv)另有 11 套正式、练习与靶场记录，练习显式选择后填写编号，正式没有编号框。

## 当前界面和连续游玩

[本组退出码](more/status)记录 31 项，27 项退出成功，保留 4 个旧定位报错。原有四条分别在[底部热区](more/mapped-edge/result.json)、[操作位置](more/mapped-press/press.json)、[矮屏入口](more/mapped-short/entry.json)和[七项检查](more/mapped-probe/result.json)用当前入口再次核对，通过原检查。[适配代码](../../../tests/experience_adapt.py)说明哪些动作发生变化。

- [八场自然结局](more/games/results.json)用受控时钟推进游戏，团队、经典、撤离、爆破练习、群岛练习、撤离练习、正式爆破和正式群岛都实际发射。五场正式局战报流水由 0 到 5，三场练习流水保持 3。含撤离阵亡和练习超时，未强制获胜。[靶场与其他路线](routes.csv)另测主动退出。训练没有胜负结算。
- [雷达像素](more/radar/rows.json)和[实点圆心](more/centers/centers.json)覆盖左右手、三个模式。点圆心无动作，再点暂停、继续都有效。[P90](more/mapped-probe/range.png)显示 50 发、连发，弹量文字未命中热区，中心发射 1 发。拖到冲突位置时按当前编辑器规则撤回，保留[冲突图](more/mapped-probe/conflict.png)和[重开](more/mapped-probe/reopen.png)，该位置未写入存档。
- [透明度](more/fade/fade.json)验证 0 到 60%、全局和逐键覆盖、恢复跟随、单次撤销及重开，还测试了写入失败与另一标签占用。[选项](more/options/options.json)沿用旧版的试听、设置、冲突及拖动检查，改为在调整透明度后关闭滑块面板再操作尺寸。原报错见 [ui/options.txt](ui/options.txt)。[导入恢复](more/archive/archive.json)验证两个方向、损坏导入及取消，恢复前后资产摘要一致。[42 组实战输入](more/controls/controls.json)和[三指记录](more/fingers/shots.json)另计。
- [同名物资](more/stock/steps.json)鼠标、键盘、触屏各自完成两份饮料的独立操作，锁定时不显示丢弃，确认框核对名称、数量和编号。取消不变，确认只移除指定编号，刷新均余一件和 9706。

## 矮屏商人页拦截与历史补证

- [568×320 原图](replay/screens7/568-shop.jpg) · [命中原表](replay/screens7/568-shop.json)。进入港务商人后，矮屏规则把未选中的商品列表设成块级显示，挡住商人区。14 项边缘命中失败，保留[原退出码](replay/status)。不再对这个包开始耐久验证。
- 桌面仓库入口另有旧脚本未展开「整备与预设」的问题。[路由改动](../../../tests/afterstorm_deals.py)只在目标不可见时点击真实入口。[保费余额不足](post/fee/)和[保险](post/policy/)各自核对余额与装备，[死亡与重载](post/death/)检查单次入账和 230 保费。[损坏备份](post/backup/)和[安全箱](post/safe/)覆盖恢复和扩大至三格后的拒绝。五项原断言均通过，旧失败保留在 [control](control/status) 和 [extras](extras/status)。
- [控制层](overlay/status)遍历 270 组战场界面，另含 54 组底板、别名与 0、37、60 透明度。获取此前工作树中缺失的历史对象后，[历史核查](post/history/history.json)通过，未移动远端标签。
- [试听复核](post/preview-offline.txt)在离线图的每个触发点后加入一个量子检查。原过程在恢复时跨过整段播放，后一个静音动作可能先于取样执行。新检查仍断言每路波形、事件与开关，增加了触发时钟上限。[原样失败](ui/audition.txt)保留。此处没有真人听辨结论。

- [实时输出](post/live-2/audio.json)在触屏浏览器里记录到一次可信点击、一个 1.238 秒声源，62 个采样窗口的最大峰值 0.5184，无战术事件。第一次监测器与页面全局 samples 同名，保留[失败记录](post/preview-live.txt)。改用显式 window.samples，未改游戏。
- [临时修复包](repair/screen-fix/)将矮屏商品布局限制在物品页，原 14 处不再遮挡。六尺寸 108 组界面扫描 2,117 个可用控件、10,585 次命中，零错误。[原页](replay/screens7/568-shop.jpg) · [新页](repair/screen-fix/568-shop.jpg) · [切回物品](repair/screen-fix/568-shop-items.jpg)。以上三个截图用可控时钟，左侧实景见正常时钟的[七页记录](film.md)。修复包成绩只作定位，不填入本包的通过行。
