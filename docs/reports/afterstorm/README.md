# 破空行动 · 风暴初霁

**评审候选，未签收**　[单文件 HTML](https://github.com/J-Ruan/test1/raw/8e904d85c03e78c43d2b3d958aa722ac4db8dbdc/dist/Skybreak.html) · [离线 ZIP](https://github.com/J-Ruan/test1/raw/8e904d85c03e78c43d2b3d958aa722ac4db8dbdc/dist/Skybreak.zip) · [源码](https://github.com/J-Ruan/test1/tree/8e904d85c03e78c43d2b3d958aa722ac4db8dbdc/src) · [校验值](https://github.com/J-Ruan/test1/blob/8e904d85c03e78c43d2b3d958aa722ac4db8dbdc/dist/SHA256SUMS)

## 兼容修订 8e904d85

本轮冻结后独立采集，未复用上个游戏包的验收结论。[接续版实测与中断原因](../afterstorm-399bceb6/regression.md) · [三版历史与接手说明](../afterstorm-399bceb6/README.md) · [运行索引](runs.tsv) · [执行状态](status) · [交付文件摘要](../../../dist/SHA256SUMS)

### 三条试玩路线

1. 原封面进入游戏 → 干员 → 雷霆 → 检视 → 确认并返回。军械库选 P90，旋转并装备。市场先取消购买，再购急救包。回仓库查看实物，到档案查看第一章。
2. 黑潮撤离 → 准备出发 → 练习局，填 73，切换晴天和夜间雷暴，开始练习。按 J 开火，按 P 暂停，退出并确认，回基地。正式出发会结算自有物资。
3. 团队竞技选配置开战，退出后选经典五波。靶场可直接练枪，角落创意工坊保留爆破和大逃杀。试试竖屏干员技能下的能力演练。

### 数据与回退

请先在仓库账单中导出备份。用独立浏览器资料测试，不覆盖旧 HTML。回退时关闭运行页，取 [接手包](https://github.com/J-Ruan/test1/raw/32820bd31eccc39fd6a4dd654d34a6e83dbf68fa/dist/Skybreak.zip) 或 [原包](https://github.com/J-Ruan/test1/raw/11b3e82dbaeb763d2fe33b6a2c5fcf59daaf521f/dist/Skybreak.zip)，按原路径打开，确认仓库、档案、币和待结算。浏览器可能隔离不同本地文件的存储。

新增几何与材质均在[源码](../../../src/)中生成，未加入第三方运行依赖。保留[项目许可](../../../LICENSE.md)、[原始资源](../../../assets/)、[Three.js](../../../assets/THREE-LICENSE.txt)、[Russo](../../../assets/russo-license.txt)及[语音许可](../../../assets/comms/KOKORO-LICENSE.txt)，按 [build.py](../../../build.py) 构建，概念图仅供设计对照。



## 开发复核

[兼容说明](compat/README.md) · [现场项目](external.md)

[初修反例与配对测量](development/README.md)记录 WebGL 1 编译问题、几何缓冲颜色越界的修正和机库装配的额外开销。

### 版本与复建

游戏 [8e904d85c03e78c43d2b3d958aa722ac4db8dbdc](https://github.com/J-Ruan/test1/commit/8e904d85c03e78c43d2b3d958aa722ac4db8dbdc)　[提交链及指纹](lineage.txt) · [GitHub 双包下载](freeze/remote.txt) · [干净工作树构建](freeze/clean.txt) · [环境](host.txt)。两份下载各与仓库及重建文件完全相同。仅快进 review。

[五段移动交火](pixels/)与[逐场结论](logs/pixel.txt)核对十人开局、集镇、桥面、港区雨战与群岛，共 750 帧轨迹及 100 次完整 RGBA 回读。对照为重构前 11b3e82，五个差异列表均为空。此检查不判定帧耗。

[原始状态](status)按实际采集子项记录。矩阵采集成功不代表性能达标。以下表格分项更新，自测和独立复核分列。

[Beta 7](B7.csv) · [修订](B7R.csv) · [最终修订](B7F.csv) · [玩家体验](UX.csv) · [全局美术](ART.csv) · [视觉比稿](visual.csv) · [真人答卷](blind.csv)

### 低版本图形与首击

[原生 WebGL 1 场景状态](web1/views.json) · [机库](web1/base.jpg) · [档案](web1/files.jpg) · [预报](web1/port.jpg) · [开火](web1/range.jpg) · [返厅](web1/returned.jpg) · [无扩展时仍可管理存档](web1/rescue.jpg)。禁用 WebGL 2 时实际渲染七个界面，换到堡垒，入靶场开火后退出。均未记录 GL 错误，余额为 10,000。再禁用标准导数扩展时直接试验仓库备份入口。

自动画质全新档，按旧新、新旧、旧新三对独立浏览器启动。对照 2ce317c，按[原判据](../../handoff/afterstorm/response.py)复算，四项通过。[六份记录](first-click/) · [原始判词](first-click/summary.txt)

| 动作 | 原中位毫秒 | 本版中位毫秒 |
|---|---:|---:|
| 进入 → 基地可点 | 2875.7 | 3154.1 |
| 准备 → 清单出现 | 558.7 | 198.4 |
| 进入 → 清单出现 | 6442.5 | 5000.5 |
| 准备 → 免费出发可点 | 2697.0 | 460.6 |

基地可点中位多 278.4 毫秒，三对中有一对更快，未触发全对同向退步。清单出现的中位改善 360.3 毫秒。这一组不替代流畅档下 72 项操作比较。

[52 个尺寸与三组工坊点击](probe/probe.json)及[界面复算](logs/gate-ui.txt)通过。最小竖屏[演练实际触摸](scroll/scroll.json)和[19 个质量切换机位](clips/pixels.json)通过。[音频传递](dsp/transfer.json)和[M24 打断](bolt/result.json)只验证信号和调度，听感另核。

解压 ZIP 后，[隔离离线地址](logs/zip-route.txt)实际进入基地、跳伞并刷新成功。受管理 Chromium 拦截了 [file 路径导航](logs/zip-local.txt)，本地文件未获执行，结果保持待补。

### 七页实机对照

[四种尺寸实录与三枪试射](film.md) · [七页比稿](visual.csv) · [63 组对照定位](proof/positions.json) · [本地对照工具](compare.html)

[基地](film/after-1920x1080/01.jpg) · [干员](film/after-1920x1080/02.jpg) · [军械库](film/after-1920x1080/03.jpg) · [仓库](film/after-1920x1080/04.jpg) · [市场](film/after-1920x1080/05.jpg) · [档案](film/after-1920x1080/06.jpg) · [预报](film/after-1920x1080/07.jpg) · [实战](film/after-1920x1080/08.jpg)

同一练习编号 73 下的[晴天](film/after-844x390/07-clear.jpg)和[夜间雷暴](film/after-844x390/07.jpg)可对照水面、桥、港机、雨线与照明。[小屏竖向](film/after-320x568/02.jpg)演练按钮位于履历之前。[矮屏横向](film/after-568x320/01.jpg)盔顶与任务、靶场入口分离。

仍能看出脸部细节、机舱暗部、布料、桌面照片和水面亮纹与目标图的差距。录像由浏览器合成器与游戏输出总线同步录制。最大相邻采集间隔见分辨率表，录像不能计量真实屏幕帧率。

### 输入、账本和图形恢复

- [空档三条主路线](first/)从基地到入局各两次操作，实际开火，余额均为 10,000。[边界点击](edges/edges.json)跨 70 个窗口状态检查。
- [混合带入](risk/ledger.json)的 73 发重型弹计 584，饮料 130，合计 714，未投保。正式带入前后和结算后均为 9,123，刷新没有发生二次扣款。[旧档升级](upgrade/ledger.json)核对物品标识和归属。[同名批售](stock/report.json)先取消再确认，余额 9,862，刷新保持。
- [声音样本](pcm/)按 111 项分别比对参考、后台线程、回退和中断恢复，摘要相同。[头盔避让](headroom/checks.json)在六个视角计算旋翼和头部投影。[图形上下文](restore/result.json)在流畅、自动、高、极高四档做横竖翻转、预报、强制丢失、恢复和回厅，最大绘制缓冲达 2880×1620，通过恢复断言。

### 六模式入口和返厅

[99 条路线与账本差分](routes.csv) · [九尺寸触控](paths/) · [鼠标](mouse/runs.json) · [键盘](keyboard/runs.json)

按受控时钟逐条操作，三类主模式、训练靶场、工坊两种模式各有可验证动作。靶场一步，爆破和大逃杀正式各三步。三种次级入口返厅均没有覆盖上次主模式。普通路线验证射击，爆破验证打开与退出购买，大逃杀验证跳伞。44 次练习或靶场前后资产快照相同，55 次正式各新增一份战报，返厅检查均无残留。这组以主动退出结束。自然结束和长时连续游玩各有独立测试。

### 检视、换装和场景物件

[1600×900](crew/1600x900/audit.json)检查 39 个操作位置，逐个切换 8 名干员、14 把武器。[320×568](crew/320x568/audit.json)、[568×320](crew/568x320/audit.json)、[844×390](crew/844x390/audit.json)各 22 个操作位置。合计 105 处，检查中心与四边内缩位置。另有[八人能力演练入口](drill/actions.json)、[仓库购买及港口](retail/steps.json)和[六章道具](clues/checks.json)。这些浏览器内记录可核对行为和实际模型变化，评价动作自然度还需观看实录。

### 性能未过

[完整性能报告](performance.md) · [逐批判定](final.csv) · [分阶段操作](events.csv) · [背包首次输入等待](input-waits.csv)

战斗 28/44 组达标，含 6 个新确认组。三版原生操作 68/72 项达标。单独的新档首击四项达标。十人开局两批仍超线，首次背包显示和主线程最长任务各有两组同向退步。两项总验收均失败。退步明细、同序帧、三对独立毫秒数和未归因的部分均保留在报告内。

### 历史回归

[回归记录与细分结果](regression.md)。历史脚本 56/57 通过。上个包的 WebGL 1 和音频线程兼容问题均已修复并复验。剩余一项是受管理浏览器阻止本地导航。

### 停用这份构建

回归发现[矮屏商人页遮挡](replay/screens7/568-shop.jpg)，见[问题及复核](regression.md)和[中止点](suspend.txt)。保留[60 次大厅往返](memory.md)、性能失败与已完成证据。其余耐久验证交给修订包，不将本包的通过项转记到新包。
