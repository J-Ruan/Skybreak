# 《破空行动测试7》验收记录

[下载 ZIP](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-test-7-review/vector/Skybreak.zip) · [单文件](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-test-7-review/vector/Skybreak.html) · [校验值](SHA256SUMS) · [保档指南](SAVES.md) · [计分与成就表](RULES.md) · [开发说明](../HANDOFF.md)

## 玩家路线实测

这组图来自一次断网 Chromium 中的完整流程。[原始运行记录](logs/final/story7.log) · [脚本](../test_story7.py) · [匿名合成旧档](test6.json)

1. 使用测试 6 的 V2 仓库，两把 SCAR-L 分别有 17 发和 30 发。第二把有红点和锁，第一把的四倍镜有收藏。旧游戏和新版读取同一组实物，[迁移前](before.jpg)与[迁移后](after.jpg)按实物字段比较。
2. [基地提示已迁移](migration.jpg)。在干员页选择白鸮，使用真实交易接口收藏第一把枪、穿戴、投保。在[主线页接取并追踪](tracking.jpg)。手填 333 进入复试后放弃，经验与战报为零，余额仍为 8,158 币。
3. 从界面重新整备，种子留空。仅在测试层控制抽签得到 0。开出发箱，移动到 HX-17，发出真实 F 键按下与松开事件。再去 Z13 拾取急救包，前往 L4，随后去 C 雷达站。全程使用 10 毫秒模拟步、原有导航和角色输入。人物没有传送，击败与撤离由游戏自身判定。
4. 截图对应的这一局耗时 58.19 秒，三个搜索来源是 Start0、Z13 和 L4。治疗 1 次，撤离时生命 95。第一把 SCAR-L 剩 6 发，另一把仍是 30 发。实物增加 235，钱包扣保费 240 至 7,918，综合 −5。战斗和搜索 139 XP、成功 100 XP，合计 239。领取「回声」再加 100 XP，达到 Lv.2。不同渲染节奏可能改变交火过程，断言检查搜索清单、有效治疗、余弹一致与成功带出。
5. [领取并装备徽章](badge.jpg)后[回到基地](awarded.jpg)。导出档案后重载，换全新浏览器上下文和站点，先[预览](preview.jpg)取消，确认未写入。再次选择文件并恢复，连重启两次，逐字段比较，仅接收端 rev 允许变化。已领入口消失，[第二章可出发](restored.jpg)。

![第一章查验货板](hx17.jpg)

| 首屏明细 | 历史战报 |
|---|---|
| [![结算](earnings.jpg)](earnings.jpg) | [![战报](report.jpg)](report.jpg) |

[失败回执与重试条件](retry.jpg)取自独立章节测试。上述截图都由浏览器直接保存。测试时暂停了实时帧循环以控制拍摄时间，业务事件来自实际游戏或下方明确说明的测试输入。

本批次的测试结果按独立脚本统计。[最终清单](logs/final/status.tsv)取各脚本对最终包的运行结果。阶段性开发失败另列。机库、UI 与任务截图还使用了 [单独的拍摄运行](logs/captures/)。

## 如何复跑

环境为 Linux x86_64，Python 3.12.14、Playwright 1.62.0、系统 Chromium 156.0.8078.79、FFmpeg 7.1.5（含 libwebp）。请使用完整 Git 仓库，浅克隆需包含测试 5 和 6 的对象。可在仓库根目录执行以下命令。

```bash
cd vector
git cat-file -e 421f845:vector/Skybreak.html
git cat-file -e d42a7f5:vector/Skybreak.html
python phase7/verify.py --package
python phase7/verify.py
```

验证器逐一运行 29 个原有脚本和 9 个新增脚本，日志写入临时目录。只跑新增项用 `python phase7/verify.py --new`。独立重建用 `python build.py`，该命令会改写本地游戏包，请在核对下载文件之后单独执行。ZIP 的条目时间可能变化，重建后应另核对解压内容。

- [原版 29 项退出码](logs/before/status.tsv) · [原版运行输出](logs/before/) · [最终 38 项退出码](logs/final/status.tsv) · [本次运行输出](logs/final/)
- [交接任务书](../../handoff/Skybreak-Phase7-Handoff.md) · [基线复现观测](logs/before/probe6.jsonl) · [预期失败断言](logs/failures/review6.log) · [修复后结果](logs/final/review7.log)
- 最终游戏包对应 [23bd644](https://github.com/J-Ruan/test1/commit/23bd644)，在单独导出的源码目录重建，独立 HTML、ZIP 内的 HTML 和提交的 HTML 逐字节相同。自动化脚本、样例与截图不在游戏包中。

测试 6 从远端最新 d42a7f5 开始，确认包含固定评审版 71d8001，原版 ZIP 和独立重建的内容均已复核。原上传文件的 SHA-256 如下。

```text
14c8d0cfed8caa2f83dc3088ec20970d3cc4a72433b285ddd3e156fac6d42937  Skybreak.html
b18bacfa1c0e18a4e1dfd4aa5799d40a8bf228d563ac20153c4c4482f15da88d  Skybreak.zip
```

## 新增自动化覆盖范围

| 脚本与运行输出 | 受控输入与核对结果 |
|---|---|
| [review7](../test_review7.py) · [日志](logs/final/review7.log) | 复现原审查。零出击九次撤离、零出击 99 次技能均由具体字段校验拒绝，测试重新生成校验值。收藏随原枪返还。旧账例物资 1,630 → 1,630，钱包 8,158 → 7,918，综合 −240。中断技能计一次。 |
| [profile7](../test_profile7.py) · [日志](logs/final/profile7.log) | 隔离站点迁移 V2，满仓 120 格、3 件待领加 1 件安全箱、工坊、设置、经典最佳和团队记录。坏主档和未来版本只读。13 个异常输入，领取和导入断写、序列化失败、重试、双标签竞争、恢复上一份完整备份。 |
| [continuity7](../test_continuity7.py) · [日志](logs/final/continuity7.log) | 解压离线包，锁枪阻止出战。收藏配件拆装、投保空枪身进入满仓待领、换档、腾位领取。断写后按原收据重试。冷却中连按、重复检查点、重载两次，技能只增一次，中断无成长。 |
| [story7](../test_story7.py) · [日志](logs/final/story7.log) | 上述第一章端到端路线、重复领取隔离、跨浏览器上下文恢复。 |
| [missions7](../test_missions7.py) · [日志](logs/final/missions7.log) | 对 0–9 十个种子检查前五章目标及常开出口的导航路径。注入正式部署参数，不把手填复试改成正式局。再用定位夹具分章触发失败和重试，验证脱离终端暂停、病历先后、旧凭证失败、车队停等、遇袭毁损、交接、电台、第五波首领和通关。暗线验证无钥匙失败、只消费一次、死亡丢件、跨局编号去重与实验室回执。 |
| [progress7](../test_progress7.py) · [日志](logs/final/progress7.log) | 规则夹具复算 4 淘汰、450 伤害、3 箱的 164 XP 与 33 熟练度。覆盖跨级、满级、K9、14 枪、八干员、8 种每日、月末午夜、昨日领取、回拨、跳日和 18 项成就前后状态。固定输入比较新号与满级号的移动、散布、护甲、扣血和复活。模拟同一射击多命中、切枪、友伤、过量伤害、助攻、同帧击败和死亡。通过正式终局函数验证零发、经典胜负及团队胜负平。 |
| [ui7](../test_ui7.py) · [日志](logs/final/ui7.log) | 同源读取旧 HTML 和新 HTML，比较迁移前后实物。四视口逐一触摸八个档案页签，检查溢出，手机市场明细、确认、取消与返回列表。 |
| [honors7](../test_honors7.py) · [日志](logs/final/honors7.log) | 用独立高等级档逐个试听 8 段语音，对比实际启动的音频时长。通过界面装备角色标识、检视、迷彩和铭牌，检查两侧安装位置、腕部握点、预设报价、商人购买和恢复默认。 |
| [cycles7](../test_cycles7.py) · [日志](logs/final/cycles7.log) | 同一渲染器依次打开基地、档案、仓库，正式出发后交替触发阵亡和超时，逐一打开当局战报。20 轮均有唯一已提交战报。 |

**压力结果。** 1,000 局为 500 次撤离结算和 500 次团队结算，搭配 100 个合成每日全勤领取周期。写满 40 条流水与 30 条战报后，在另一个活动局中提交第一张过期收据，被拒绝且主档字节未变。钱包 18,158 币，经验封顶 26,100，原枪与挂件仍按原 pid 归属，领取标记未被裁剪。压力档导出 25,066 字节。该夹具使用短战报和合成日期，结果只代表此输入规模。

## 既有回归与修复过程

- [账户](logs/final/account.log)、[恢复](logs/final/restore.log)、[故障](logs/final/faults.log)、[韧性](logs/final/resilience.log)、[实战经济](logs/final/voyage.log)覆盖 V1、旧版互锁、无 WebGL 导出、读回不符、过期报价、重复交易、保险、折损和入库。 [资产](logs/final/assets.log)覆盖无锁、存储禁用与双页竞争。
- [撤离](logs/final/extraction.log)、[多轮](logs/final/runs.log)、[委托](logs/final/contracts.log)、[团队](logs/final/team.log)、[靶场](logs/final/range.log)、[干员](logs/final/operators.log)与[被动](logs/final/passives.log)保留实战、弹药、护甲、射击、触发与模式隔离的原业务断言。
- 升级资产键后，assets 与 resilience 的故障注入指向 v3。restore 在非空档替换时执行第二次确认。portraits 的拍摄目录改为 phase7。hangar 的循环中加入档案和战报页。原 29 项先在未改动的隔离目录执行。
- 开发中保留了部分失败记录。[页面初始化](logs/failures/first-load.log)修正了档案 UI 的依赖顺序。[满仓](logs/failures/overflow.log)补齐没有现场射击数据时的统计默认值。[手机仓库返回](logs/failures/back.log)区分了返回列表与关闭整个仓库。[首领夹具](logs/failures/target.log)改用原游戏的主宰代码 x。另修复存储断写时过早轮换上一份有效备份、近距离 HUD 遮挡与枪身名牌埋入机匣。日志保留测试输出，行尾空白已清理。

## 实机画面与资源

[近景同机位对照](portrait/) · [装备页面](honors.jpg) · [满级标识与外观](insignia.jpg) · [横屏明细](item844.jpg) · [竖屏确认](confirm390.jpg)

| 低画质与触摸布局 | 基地 | 档案 |
|---|---|---|
| 1600 × 900 | [基地](base1600.jpg) | [主线](archive1600.jpg) |
| 1366 × 768 | [基地](base1366.jpg) | [主线](archive1366.jpg) |
| 844 × 390 | [基地](base844.jpg) | [主线](archive844.jpg) |
| 390 × 844 | [基地](base390.jpg) | [主线](archive390.jpg) |

20 次正式循环中，几何体 212、纹理 40、战场根节点子对象 206、机库子对象 42、全局及画布监听回调 16，预热后计数稳定。第 6 次和第 20 次等待音效结束后，音频源均回到 2 个。另有[旧机库跨模式循环](logs/final/hangar.log)的独立统计。


## 同环境帧耗时与边界

[测试 6 原始记录](logs/before/bay.log) · [开发中多任务并行时的测量](logs/captures/busy-bay.log) · [测试 7 最终复测](logs/final/bay.log)

| 同一云端 Chromium，1600 × 900 | 测试 6 | 测试 7 | 每帧渲染调用 | 三角形 |
|---|---:|---:|---:|---:|
| 首次显示 3D 机库 | 11,045 ms | 6,485 ms | — | — |
| 自动 | 942 ms | 731 ms | 152 | 147,918 |
| 流畅 | 723 ms | 443 ms | 152 | 147,918 |
| 高清 | 1,550 ms | 1,634 ms | 275 | 194,166 |

帧耗时为各档预热后 5 帧同步 readPixels 的中位数。并行截图与多个 Chromium 进程占用软件渲染资源时，开发版自动和高清档曾升到 1,070 和 2,238 ms。检查到调用、三角形、几何体和纹理计数均没有增长。停止其他测试进程后再次单独运行，最终高清相对基准增加约 5.4%，其余两档下降。单轮冷启动与少量帧样本会受调度、缓存等影响，不据此推算玩家设备的 FPS。

**测试 6 基线 29/29 通过。测试 7 保留的 29 项和新增的 9 项均通过，无跳过项。**正式包在受控断网环境运行。云端 Chromium 对直接打开 file:// 返回 ERR_BLOCKED_BY_ADMINISTRATOR，测试随后以离线拦截方式原样提供解压的 HTML。没有验证该策略下的本地文件启动、实体手机、独显或全部浏览器权限组合。横竖屏来自触摸仿真，章节 2 至 6 的验证使用定位和事件夹具，不代表真人完整跑过六章。
