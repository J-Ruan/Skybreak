# 冻结包回归与断点

[完整游戏指纹](suite/game.txt) · [交接树与历史校准](lineage.txt) · [运行索引](runs.tsv) · [入口原测](status) · [性能门槛](performance.md) · [资源](memory.md)

数据来自游戏 32820bd31eccc39fd6a4dd654d34a6e83dbf68fa。以前版本的探针、机位、时间线和首包按各自 HTML 单独识别。[版本核验程序](../../../tests/storm_lineage.py)逐文件比对上轮留存的历史反例及原提交对象。未把这些反例算作本轮实测。各批外层脚本的退出码仅表示调度状态。看项目结果时以内部状态、断言和原件为准。

## 入口和资产

- [三个新档](logs/first.txt)从可操作大厅经两次主动操作进入黑潮、经典或团队，再各开一枪，币余额均为 10000。早期 [切片](early/slice/flight.json)只用来展示首次交付范围。
- [工坊与五点](probe/probe.json)和[断点](edges/edges.json)通过。触控游戏路径与[鼠标](mouse/runs.json)、[键盘](keyboard/runs.json)均保存逐局报告及资产差分。360×800 [初次崩溃](logs/touch-360x800.txt)，390×844 [初次线程不足](logs/touch-390x844.txt)。模拟触控不计实体设备。
- [两件混合带入](risk/ledger.json)和[旧临时档升级](upgrade/ledger.json)实际购买 73 发重型弹和饮料。两项分别显示 584、130，合计 714，未投保实扣保费 0，练习不消耗，正式放弃后重开余额 9123。[最初两瓶同名场景](logs/upgrade.txt)保存截图时无法创建线程，升级场景已有完整事件。[两件批售](stock/report.json)各 78，到账 156，重开 9862。
- [存档守卫](suite/archive/log/guard4.txt)、[八人资产](suite/archive/log/assets4.txt)、[从旧档导入、重开、收据重放和缩放](suite/archive/log/test_upgrade_b15.txt)均完成。测试均为临时档。
- [原封面](suite/archive/log/intro4.txt)、[屏幕受击方向](suite/archive/log/directions.txt)、[15 枪开火](suite/archive/log/firecheck.txt)、[战报统计](suite/archive/log/feedback_checks.txt)、[掩体](suite/archive/log/feedback_wall.txt)、[无 WebGL 救援](suite/archive/log/feedback_controls.txt)、[手腕与人物动作](suite/archive/log/articulation.txt)通过。[经典换弹比对](suite/archive/log/compare.txt)覆盖 15 枪 × 两配置 × 两种换弹 × 401 点，24,060 个姿态一致。

## 战场

[地图](suite/maps/status.txt) · [港区](suite/port/status.txt) · [爆破](suite/tactics/status.txt) · [规则](suite/fixes/status.txt) · [档案及旧入口](suite/archive/status.txt)

- 爆破[汇总](suite/tactics/log/summary.txt)首段是旧参考，第二段 dc87473d 才是本版。五组靶场损血 0、0、1、2、4。受控回防 96 局面中，无敌方 48 次解除，交火下 26/48。另存[八场整局](suite/tactics/rounds.json)，这些整局设定 idle，只看规则。主动输入另列。
- [原边界](suite/fixes/boundary.json)、[回退手枪](suite/fixes/sidearm.json)、[有无遗物卷门](suite/fixes/log/doors.txt)各组断言通过。门各开 24/24。[压力组](suite/fixes/stress.json)含负重消耗、交互与转移。[地图边界](suite/maps/bounds/bounds.json)实测至收据重放，第二页打开时浏览器崩溃，[原错误](suite/maps/log/bounds5.txt)保留。
- [港区](suite/port/log/port5.txt)、[电力](suite/port/log/power.txt)、[多档天气与表面](suite/port/log/surfaces5.txt)按原命令运行。未减少人数、改变场景或缩短交火。

## 原命令和替代验证的边界

| 失败入口 | 记录与处理 |
| --- | --- |
| [active4](suite/tactics/log/active4.txt)、[closing5](suite/fixes/log/closing.txt) | 键盘后触控条隐藏，旧驱动读空坐标。用 active7 和 relay7 先切换触控，再验证接管、背包和指针。原 [edges6](suite/fixes/log/edges.txt) 本次是浏览器崩溃，不能归入选择器错误 |
| [feedback_edges](suite/archive/log/feedback_edges.txt) | 冻结帧驱动等整个场景构建超时。按真实首屏分别等大厅就绪及战场准备 |
| [test_entry8](suite/archive/log/test_entry8.txt) | 原断言等六张主卡。现版核三主卡、独立靶场和工坊展开的两种玩法 |
| [test_game](suite/archive/log/test_game.txt)、[modes](suite/archive/log/modes.txt) | 旧 arcade 和 fight 控件已迁移。保留原脚本错误，另从当前控件进入六模式 |
| [test_file9](suite/archive/log/test_file9.txt)、[直开](suite/archive/log/local.txt) | 前者无法在主卡直接选择大逃杀，改走工坊并展开练习编号。后者导航即被浏览器策略禁止，不能靠改入口解决 |

## 环境与证据复用

Linux 容器进程数紧张。性能采集按同一配置串行。重试仅用于没有有效结果的功能项，保留初始退出码。功能补采的 [启动器](../../../tests/storm_lean/chromium)把浏览器网络服务与主进程合并，在 Playwright 已有无沙箱标志的环境省去备用进程。FFmpeg 限制滤镜工作线程。不更改 WebGL、音频、画质、玩法、测量阈值或时间源。功能补采的时延与步进时钟不能作为正式计时成绩。

## 声音

[枪声与枪口配件](suite/salvo.txt)、[射线](suite/rays.txt)、[事件](suite/events.txt)、[连续性](suite/continuity.txt)和[焦点与重叠](suite/focus.txt)保留原测。以 5 米作参考，30 米 K9、AKM、AA12、M24 分别下降 8.88、8.77、8.66、8.59 dB。36 和 38 米两侧的距离变化通过原数值断言。[数据与几何试听](suite/space6/) · [计算输出](suite/space6.txt)

[54 题盲听音轨](suite/blind/trials.flac)和[空白答卷](suite/blind/listening.csv)仅供测试人员发放。不得将生成题目视为已通过听辨。先收卷再由实施人员揭晓。外测条件见[说明](external.md)。

[首次输出采集](suite/output.txt)在等待页面时进程崩溃。[脚步组](suite/field.txt)在 walk 写入 FLAC 时系统无法创建工作线程，保留未完成的文件。此前的房间、隐蔽移动、特殊事件、安全区、合约和电台分组各自有原始事件与音轨。

首次有声模拟的[原始错误](suite/live.txt)显示音频设备或 WebAudio 渲染器报错，第一组时钟为 0，未达到有效发声要求。[三局加十次切场](suite/lifetime.txt)首次试验在第 1 次返厅时音频时钟仍为 0。不能把无活动声部当作成功清理。这两个失败与[独立实弹 60 次](fireheap/heap.json)分别记账。

## 原脚本统计

首次[全套调度](logs/suite-run.txt)的五个子目录和[根状态](suite/status)共 57 项，40 项退出 0，17 项异常。其中音频 7 项包括输出、脚步、不同音量模拟、切场、[堆记录](suite/heap.txt)、[解锁](suite/unlock.txt)和缺少默认输出原件导致的[表格汇总错误](suite/report.txt)。36 次堆试验的音频上下文挂起，不能当作有效有声长测。

[界面调度](ui/status)共 27 项，10 项退出 0，17 项异常。为减少进程数试用的 Chromium 启动参数导致最初八项在创建页面时失败。去掉 no-zygote 和 disable-crashpad-for-testing 后继续，旧目标引导在执行中崩溃。五次卷门操作存在设备报错、线程不足或崩溃。输出等待超时。[固定机位像素断言失败](ui/pixels.txt)见[画质核查](performance.md)。旧状态控制器依赖 showStock，后续以可见入口检验。

[按住和释放](ui/hold.txt)、[四场主动操作及触控切换](ui/active.txt)、[接管、负重与 K9](ui/relay.txt)、[警告优先级](ui/priority.txt)、[语音和静音](ui/radio.txt)、[十二种移动监听](ui/hearing.txt)、[卷门](ui/doors.txt)、[重量压力](ui/stress.txt)、[试听](ui/audition.txt)、[声音事件对照](ui/voices.txt)十项单列。功能补采和录像使用浏览器进程内的图形服务以留出音频、截图和编码线程，保持实际 WebGL 和 Web Audio。未把这些条件应用到战斗和启动计分。

## 四种尺寸的角色与枪械

[1600×900](crew/1600x900/audit.json)逐一切换八名干员及 14 枪，检查 39 个控件。[320×568](crew/320x568/audit.json)、[568×320](crew/568x320/audit.json)和[844×390](crew/844x390/audit.json)分别抽查两名、三枪及 22 个控件。中心和四边实际命中，共 525 个点。四次都验证了双指起点、拉近和转动。检查的是当时可见的控件，不能据此认定所有方向和动效均无遮挡。第一组截图中的章节编号已经变化，但例如[桌面第六章](crew/1600x900/chapter-6.jpg)截在绘制完成之前，不能用这张图证明新模型显示成功。

[演练](drill/actions.json)按实际交互逐人进入靶场并开火，均为临时档、金币 10000、没有正式局登记。八人均各打 7 发。0、1、5 号记录技能使用，2、3、4、6 号只记录 preview。猎鹰没有取得可测距目标，不能宣称本项已经验证其技能命中。[市场与预报](retail/steps.json)的第二条独立路线购买 P90 后金币为 8531，离开检视、档案和出发准备均未生成额外扣费。

[四档图形恢复](restore/result.json)检查首帧、横竖切换、港区、强制丢失恢复和回厅。自动、高画质、超清完成五步，流畅档旋转后浏览器崩溃，[总断言失败](control/restore.txt)。[七个尺寸的短屏取景试验](isolation/headroom/views/flight.json)属于另一个 HTML，不能当作 32820bd3 的无重叠证明。

## 动作、声音与浏览器限制

- [开局](rays/opening.json)、[集镇](rays/town.json)、[港区](rays/raid.json)、[桥面](rays/bridge.json)、[爆破](rays/defuse.json)、[靶场](rays/range.json)、[群岛](rays/royale.json)每处 20,000 支受控射线，按[原断言](../../../tests/revision_rays.py)核对材质相交路径，合计 140,000。它们检验查询，并不等同于真人听辨。[步行、轨迹和薄壁](repair/field/)为脚步任务的单独恢复记录。
- [混音内核](transfer/transfer.json)在 44.1 和 48 kHz 下以 12 组静态和动态信号对照，最小信噪比 99.04 dB，残差峰值上界 0.00000539。[试听左右与静音](control/balance.txt)另看实际声道。测试信号不混入游戏实录。[12 次返厅](repair/lifetime/lifetime.json)和[36 次堆记录](repair/heap/heap.json)均保留内部音频状态。
- [左右手命中](repair/targets.txt)、[双指和释放](repair/fingers.txt)、[驾驶退出](repair/drive.txt)、[360×800](paths/360x800/runs.json)、[390×844](paths/390x844/runs.json)均通过。[跨标签占用](repair/lock/bounds.json)第二页在原档占用时失败、释放后成功。
- [第一次八项启动](ui/status)都在新建浏览器页面时终止。接续版[逐项退出码](repair/status)保留旧命令定位失效的部分。[模式按钮](repair/screens.txt)、[键盘顺序](repair/keyboard.txt)、[布局编辑](repair/options.txt)、[旧场景编号](repair/paths.txt)、[爆破入口](repair/train.txt)未全部通过。新版的爆破和求生须先进入工坊，编号要选择练习并打开指定场景。三张主卡不会通过左右键直接切到工坊或靶场。
- 本机 Chromium 接近进程配额。计分脚本不合并 GPU 进程。部分功能与媒体脚本合并网络或图形进程，保留同一游戏、图形 API、声音与分辨率设置，详见[入口](../../../tests/storm_run.sh)与[命令记录](runs.tsv)。此类记录只用于操作和诊断。捕获崩溃、操作错误、脚本超时、未完成记录和游戏断言分别保留。
- [洁净检出](package/revision)中[检查状态](package/status)前五项为 0，包括复建后与 dist 逐字节比较。旧版脚本等待大厅不存在的求生入口，[旧驱动](package/old-driver.txt)超时。适配后的离线拦截路线[首次标签崩溃](package/route.txt)。[旧版直开](package/old-local.txt)与[适配直开](package/local.txt)均在文件导航时被 Chromium 管理策略拒绝。没有绕过策略或把离线域名填成文件直开。
