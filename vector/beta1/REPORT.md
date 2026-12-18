# 破空行动 Beta 1 · 第一轮画面与渲染评审

[下载 ZIP](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-1-review/vector/Skybreak.zip) · [单 HTML](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-1-review/vector/Skybreak.html) · [对照包](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-1-review/vector/beta1/review.zip) · [画质与机位表](VISUAL.md) · [性能表](PERF.md) · [复测和下轮交接](NEXT.md)

本轮冻结玩法，从评审分支 `skybreak-test-9-review` 的 `08654d30ce49a6be4084cf73af757104eebd2af1` 继承。[任务书](https://github.com/J-Ruan/test1/blob/main/handoff/Skybreak-Beta1-Handoff.md) 与交接包来自 main。校验交接包清单和测试 9 发布包后，新建独立分支。游戏提交 [9a4eb26](https://github.com/J-Ruan/test1/commit/9a4eb261206e642ece323e158ef43f4c4eea331b)，后续补测及文档不改变游戏字节。构建保留数值版本 9 和原档案键，页面标题独立显示「破空行动 Beta 1」。未修改封面资产、六模式规则、角色与武器定义、存档和结算程序。

## 先看实机

![原版入口](cover.jpg)

每张图左边是测试 9，右边是 Beta 1。全套低、高档 16 对和四档原图的下载、机位及绘制尺寸见 [逐图说明](VISUAL.md)。

![晴天试驾场](pairs-low/01-east.jpg)
![木箱与墙面](pairs-low/02-west.jpg)
![雨天](pairs-low/03-rain.jpg)
![夜雷](pairs-low/04-night.jpg)
![售票厅](pairs-low/05-hall.jpg)
![换乘厅](pairs-low/06-b.jpg)
![集镇](pairs-low/07-town.jpg)
![双桥](pairs-low/08-bridge.jpg)

另查 [蹲姿瞄准](foundry.jpg)、[撤离点](extract.jpg)、[靶场](range.jpg)、[团队交火](team.jpg)、[五波首领](boss.jpg)、[32 人夜雷驾驶](storm32.jpg)。采用摆位或预置波次，含 HUD。[动作记录](logs/matrix_b1.log) 中首版团竞镜头贴墙，另换开阔位置[复拍射击](logs/team-repeat.log)。不把预置波次计为完整通关。

## 连续录像

全部来自交付 HTML 的实际画布，Linux Chromium 156 / SwiftShader，流畅，静音 10 Hz，固定模拟时钟，FFmpeg H.264，无插帧。带 HUD 的三段均用键鼠事件和每帧十个 0.01 秒模拟步，使用预设开局与机位，不表示实时设备帧率。[录制脚本](record.py) · [流信息](logs/media)

| 录像 | 实际范围 |
|---|---|
| [标线对照](lines.mp4) | [原轨迹复拍](lines.py)，左测试 9，右 Beta 1，640×360 各一幅。东、西各 10 秒，相同平移俯仰、冻结世界、不叠 HUD。[轨迹](logs/lines) |
| [雨夜驾驶](drive.mp4) | 960×540，7.7 秒，试驾场上车后前进、切跟车、转向、倒车、车灯与闪电。[日志](logs/record-drive) |
| [换乘厅进出与交火](hall.mp4) | 960×540，7.8 秒，预开卷门并放置一名原有对手。初次[被箱体挡住](logs/hall-obstructed)，把起点移至门前后重新录制。进入屋檐、开镜射击 12 发、退出。室内因子从 0 到接近 1 再到 0.000005。[日志](logs/record-hall) |
| [离机到集镇](town.mp4) | 960×540，16.6 秒，16 人，种子 41，从航线第 24.4 秒开始，预设集镇标点，空格离机，自动开伞，落地前往住宅。[日志](logs/record-town) |
| [动态接触阴影](contacts.mp4) | 640×360，9 秒，三个独立 3 秒固定相机夹具，不叠 HUD。卷门开闭、调用实际伤害接口破坏围栏、车辆驶离。保留残骸，逐帧核对接触批次成员。[脚本](motion.py) · [日志](logs/motion) |

## 白线复测

960×540，流畅，无 MSAA，FOV 67°，24 位深度。保留 test_lines9 原断言。分别绘制目标标线开与关，按颜色通道绝对差求等效白像素；抖动为上下各一像素内共 17 次。参照仍来自测试 8 旧几何的 8×8 子采样。拍摄对照则使用测试 9 和 Beta 1。两种基线用途不同。

| 检查 | 测试 9 | Beta 1 | 建议线 |
|---|---:|---:|---:|
| E12 均值 / 变异系数 | 1.4001 / 1.35% | 1.3931 / 1.25% | ≤ 3% 且无零帧 |
| E12 对照均值偏差 | +0.40% | −0.10% | 绝对值 ≤ 10% |
| W4 / W1 零帧 | 0 / 17 | 0 / 17 | 0 / 17 |
| E12 静止 120 帧 | 0% | 0% | ≤ 0.5% |
| E10 均值 / 变异系数 | 1.3250 / 8.90% | 1.5174 / 2.85% | ≤ 9%，争取 ≤ 5% |

[修改前原始序列](logs/before-lines9) · [中间失败样本](logs/first-materials) · [最终读回](logs/render_b1.log)。初版 E10 波动达 12.17%，原因在标线下方的停机坪 H 横条与竖条。把三块相交面改为同一地面上的像素覆盖并集，保留上方凸起标记的轮廓、侧面、修剪和深度测试。W4 另有玻璃底座接触阴影干扰，修正批次顺序后波动从 9.42% 降至 1.10%。E10 对比度均值高于旧版，改善的是稳定性。定量结论限于上述位置，四档其他视角用 [矩阵记录](logs/regression/surfaces9.log) 检查，不外推至所有设备。

## 回归与范围

从独立干净副本重建，发布字节与 [清单](SHA256SUMS) 一致。HTML 为 10,382,551 字节，ZIP 为 6,641,147 字节，解压后仅 Skybreak.html，与发布 HTML 逐字节相同。较测试 9 分别增加 817,582 和 609,713 字节，主要来自内嵌磨损纹理。

**历史 65 组通过**，38 + 11 + 16。[首轮](logs/regression/first.tsv) 在后台并发负载下 64 组通过，game 在点击经典模式后[超过 30 秒等待上限](logs/regression/game-timeout.log)。原脚本未改动，单独调用验证器[补跑](logs/regression/retest.tsv)通过，[对局日志](logs/regression/game.log)以 Offline bundle verified 结束。[汇总索引](logs/regression/status.tsv) 取同名脚本最后一次结果，[完整日志](logs/regression/) 保留首轮和补测。没有删除旧断言。历史 perf8 / perf9 的分支和样本数与本轮预算不同，不用于判定 Beta 1 的性能。

| 证据 | 验证范围 |
|---|---|
| [入口](logs/regression/entry8.log)、[救援](logs/regression/resilience.log)、[触控](logs/regression/mobile9.log) | 点击、双击、Enter、空格、触摸、刷新、首次进入前无写入和指针锁、无 WebGL 救援、390×844 和 844×390 双指、1366×768 桌面 |
| [存档](logs/regression/save9.log)、[测试 9 导入](logs/compat_b1.log) | 1920×1080 冷启动、隔离环境导入旧版实际导出的匿名档，核对库存、金币、保险、装备、成长、预设和工坊，刷新重进。100 场收据夹具和重复结算、双页互斥、断写恢复 |
| [路线](logs/regression/routes9.log)、[交互](logs/regression/places9.log)、[破坏](logs/regression/damage8.log)、[车辆](logs/regression/tyres9.log) | 20 条初始攻防路线及 A↔B、遮挡、导航、轮胎与制动。7 条窗边、门、楼梯、屋顶和桥栏射线与原版完全一致，群岛 1656 个碰撞条目不变 |
| [正式比赛](logs/regression/field9.log)、[爆破](logs/regression/rounds9.log)、[群岛](logs/regression/mist9.log)、[自然终局](logs/regression/end9.log) | 真实输入与模拟推进，爆破 20 个种子，16 / 32 人各 30 场自然对局。原有模式另见 [团队](logs/regression/team.log)、[撤离](logs/regression/extraction.log)、[靶场](logs/regression/range.log)、[五波](logs/regression/fronts.log) |
| [离线路由](logs/regression/file9.log)、[本地协议](logs/local.log) | ZIP 解压字节在断网 Chromium 的内存路由通过原生帧、封面、基地、离机、退出与刷新。直接导航 file:// 遭 ERR_BLOCKED_BY_ADMINISTRATOR，未能验证双击本地文件 |
| [门内外与切图](logs/render_b1.log)、[画质和附加机位](logs/matrix_b1.log)、[全渲染循环](logs/residency_b1.log) | 曝光、卷门、围栏、行驶、横竖屏、自动档、GL 错误与 120 次逐次绘制。资源、性能及未达标项见 [性能表](PERF.md) |

## 评审限制

本次可验证的是 Chromium 软件渲染、离线路由、自动化输入和特定机位。没有独显或真机手机数据，没有验证 Safari、Firefox、1080p 稳定 60 FPS 或手机 30 FPS。固定相机录像是诊断工具；本轮未进行真人盲测、整张地图每个材质边沿的连续扫描或所有场景全时段实战。静态建筑仍有重复结构，室内反射遮罩、陡坡阴影、透明材质边缘和远景 LOD 有进一步改进空间。下一步见 [交接说明](NEXT.md)。

## 性能判定

[14 组交替采样和资源数据](PERF.md) 包括两档各 7 个场景，异常场景各 3 轮。保留每版每轮 60 帧预热后 300 帧，合计 10,800 个有效同步读回样本。港区以外的 12 组中位和 P95 均降低。流畅档售票厅交火中位下降 55.3%，32 人雨夜驾驶下降 17.0%。港区是主要例外。流畅档三轮中位增幅的中位数为 8.6%，超过 5% 建议线；高画质中位增幅约 14.1%，首轮 P95 超支。离线、功能和白线结果不能代替目标设备性能验收。[逐项检查表](checklist.csv)
