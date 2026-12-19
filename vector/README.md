# 破空行动 Beta 2 · 经典换弹

**[下载游戏 ZIP](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/Skybreak.zip)**　[下载离线单文件 HTML](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/Skybreak.html)　[15 把枪换弹实录 · 49.8 秒](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/rollback/range/reload.mp4)　[源码](https://github.com/J-Ruan/test1/tree/skybreak-beta-2-review/vector)　[校验与复验](rollback/README.md)

解压 ZIP 或直接下载 HTML，用支持 WebGL2 的浏览器打开 Skybreak.html，点击橙色「进入游戏」。在训练靶场打几发，按 R 试换弹。

14 把主武器和 K9 恢复 Beta 1.5 的简单取匣、装匣和空仓上膛动作。持枪和换弹共用原版手套。保留 Beta 2 枪械外观、配件、普通话大厅语音、室内渲染和岩石修正。六种模式、换弹时长、弹药规则和存档格式不变。

| AKM 取匣 | M249 取匣 | K9 取匣 |
| --- | --- | --- |
| ![AKM](rollback/range/02-reload.jpg) | ![M249](rollback/range/04-reload.jpg) | ![K9](rollback/range/14-reload.jpg) |

---

## 破空行动 Beta 2 · 收尾修订版归档（3b5ff03）

本节的手套、录像和验收数据均对应回退前的版本。

**[下载游戏 ZIP](https://github.com/J-Ruan/test1/raw/3b5ff033a76db7648e5a9b443634c8991467f115/vector/Skybreak.zip)**　[下载离线单文件 HTML](https://github.com/J-Ruan/test1/raw/3b5ff033a76db7648e5a9b443634c8991467f115/vector/Skybreak.html)　[源码](https://github.com/J-Ruan/test1/tree/3b5ff033a76db7648e5a9b443634c8991467f115/vector)　[文件校验](fin/SHA256SUMS)

解压后用支持 WebGL2 的浏览器打开 Skybreak.html，点击橙色「进入游戏」。保留原存档与六种模式。GitHub 文件预览不运行游戏。

这次重做了掌背、虎口、指节和护具。换弯匣时手指先张开，再沿弹匣弧度合拢。机枪换弹改为托底。大厅 17 句改用离线合成普通话，去掉原来的电台滤波。[五组新旧试听](https://github.com/J-Ruan/test1/raw/3b5ff033a76db7648e5a9b443634c8991467f115/vector/fin/media/compare.wav) 每组先旧后新，另有 [新版全部台词](https://github.com/J-Ruan/test1/raw/3b5ff033a76db7648e5a9b443634c8991467f115/vector/fin/media/after.m4a)。

**[下载离线审片包](https://github.com/J-Ruan/test1/raw/3b5ff033a76db7648e5a9b443634c8991467f115/vector/fin/review.zip)**　[换弹双画面](https://github.com/J-Ruan/test1/raw/3b5ff033a76db7648e5a9b443634c8991467f115/vector/fin/media/reload.mp4) · [87 号岩石侧移](https://github.com/J-Ruan/test1/raw/3b5ff033a76db7648e5a9b443634c8991467f115/vector/fin/media/87.mp4) · [室内暴雨转身](https://github.com/J-Ruan/test1/raw/3b5ff033a76db7648e5a9b443634c8991467f115/vector/fin/media/room.mp4)

解压审片包后打开 review.html。左侧为首次评审版，右侧为修订版。可逐帧播放、切换枪械和姿势，也可试听大厅对白。

| AKM 空仓换弹 · 首次评审 | 本次修订 |
| --- | --- |
| ![原版](fin/media/before-high/02-dry-out.jpg) | ![新手套](fin/media/after-high/02-dry-out.jpg) |

[AKM 连续实录](https://github.com/J-Ruan/test1/raw/3b5ff033a76db7648e5a9b443634c8991467f115/vector/fin/media/film/02.mp4) · [87 号岩石和弹道复测](fin/logs/rock.log) · [双门可见性检查](fin/logs/aperture.log) · [手部接触数据](fin/logs/after-contact.log)

| 旧版 Beta 2 | 本次修订 |
| --- | --- |
| ![原岩石](fin/rock/before-87.jpg) | ![修订岩石](fin/rock/after-87.jpg) |

87 号岩石的原弹道停点不变，正面指定射线的可见面误差从 1.209 米收至 0.85 毫米。高画质室内只剔除墙后不可见的部分静态物件。在同机软件渲染测试中，中位帧耗较修订前下降 **9.88%**，相对 Beta 1 的增幅为 **2.20%**，通过原 10% 预算。16 项专项回归均通过。个人设备帧率和本机双击仍待实测。

[完整报告与验收表](fin/REPORT.md) · [逐枪对照](fin/VISUAL.md) · [性能与资源](fin/STATS.md) · [原始计时](fin/logs/timing.log) · [复验与交接](fin/REPRO.md)

下方首次评审成绩只适用于旧包。

---

## 破空行动 Beta 2 · 首次评审归档

**[下载游戏 ZIP](https://github.com/J-Ruan/test1/raw/bb0337a0b06236cc343efb98abcc86df88754398/vector/Skybreak.zip)**　[下载单文件 HTML](https://github.com/J-Ruan/test1/raw/bb0337a0b06236cc343efb98abcc86df88754398/vector/Skybreak.html)　[查阅源码](https://github.com/J-Ruan/test1/tree/bb0337a0b06236cc343efb98abcc86df88754398/vector)　[Beta 1.5 回退包](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-1-5-review/vector/Skybreak.zip)

下载 ZIP 并解压，在支持 WebGL2 的浏览器中打开 Skybreak.html。点击橙色「进入游戏」或按 Enter、空格进入基地。游戏不需要服务器或联网。换版本前先导出档案，浏览器可能会按本地路径隔离存档。

这次评审覆盖群岛岩石遮挡、14 把主武器与 K9、第一人称双手、八名干员服装，以及实战敌友的持枪、换弹和距离分级。保留原来的封面、六模式、枪械数值和存档。87 号位可见岩脊与停弹深度仍有差距。验证环境使用 SwiftShader，实体显卡、手机与断网双击尚未验证。

[AKM 实录](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/beta2/media/film/02.mp4) · [P90](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/beta2/media/film/00.mp4) · [M249](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/beta2/media/film/04.mp4) · [M24](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/beta2/media/film/10.mp4) · [团队竞技跟拍](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/beta2/media/team.mp4) · [双人换弹](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/beta2/media/duo.mp4) · [近中远往返](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/beta2/media/distance.mp4)

| AKM 换弹 · Beta 1.5 | 同一机位 · Beta 2 |
| --- | --- |
| ![原版](beta2/media/before-high/02-dry-out.jpg) | ![候选](beta2/media/after-high/02-dry-out.jpg) |

**[下载离线审片室](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/beta2/review.zip)** · [逐枪、逐人对照](beta2/VISUAL.md) · [完整评审报告](beta2/REPORT.md) · [246 项验收表](beta2/checklist.csv) · [回归记录](beta2/RESULTS.md) · [同机性能和预算](beta2/PERF.md) · [复验命令](beta2/REPRO.md) · [包校验值](beta2/SHA256SUMS) · [交接](beta2/NEXT.md)

审片包解压后打开 review.html，可同步播放、慢放和逐帧对照。四枪使用浏览器键鼠输入，画面与原声按同一模拟时钟采集。人物演示含布置机位的 AI 交火和受控动作。完整历史克隆后，在 vector 目录运行 `python beta2/verify.py` 核验包与证据。

本轮按**条件评审**交付。76 项继承回归通过，12 组相对 Beta 1.5 的建议性能预算全部通过。历史对照中，港区高画质通过，室内暴雨高画质相对 Beta 1 中位帧耗增加 12.37%，超出 10% 目标。托管浏览器拦截 file 协议，解压后离线内存加载通过。

---

## 历史版本与下载

# 破空行动 Beta 1.5

**[下载游戏 ZIP](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-1-5-review/vector/Skybreak.zip)**　[单文件 HTML](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-1-5-review/vector/Skybreak.html)　[完整源码](https://github.com/J-Ruan/test1/archive/refs/heads/skybreak-beta-1-5-review.zip)　[Beta 1 回退包](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-1-review/vector/Skybreak.zip)

解压后，用支持 WebGL2 的浏览器打开 Skybreak.html。点击橙色「进入游戏」或按 Enter、空格进入基地。运行无需服务器或联网。换版本前建议先导出档案。浏览器可能按文件路径隔离存档，换路径后可在档案中预览并恢复。

这一版修复群岛高画质镜面反馈循环和首层草地穿入房间的问题。新增住宅、机电维护与仓储陈设，精修桥岸、路肩和远山，调整港区地面、作业区细节与雨夜照明。保留六种模式、战术规则与成长。流畅档通过建议预算。高画质港区和室内暴雨两项中位耗时超出建议值。测试环境为软件渲染，实体 GPU、手机及直接打开本地文件尚未验证。

[评审报告](beta15/REPORT.md)　[逐项清单](beta15/checklist.csv)　[回归记录](beta15/RESULTS.md)　[性能与未达项](beta15/PERF.md)　[校验值](beta15/SHA256SUMS)　[下一轮交接](beta15/NEXT.md)

[下载 32 组原图滑杆对照](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-1-5-review/vector/beta15/review.zip) · [逐图说明与晴雨走查](beta15/VISUAL.md) · [集镇出入](beta15/town.mp4) · [过桥转向](beta15/bridge.mp4) · [港区雨夜](beta15/port.mp4) · [跳伞到风场](beta15/wind.mp4)

![悬桥集镇首层 · 左 Beta 1，右 Beta 1.5](beta15/pairs/extra-high-09-workshop.jpg)

![桥面同机位 · 左图记录旧版 1282，右图为修复后高档实机](beta15/pairs/extra-high-12-bridge.jpg)

---

## 历史版本与下载

# 破空行动 Beta 1

**[下载游戏 ZIP](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-1-review/vector/Skybreak.zip)**　[单文件 HTML](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-1-review/vector/Skybreak.html)　[完整源码](https://github.com/J-Ruan/test1/archive/refs/heads/skybreak-beta-1-review.zip)　[测试 9 回退包](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-test-9-review/vector/Skybreak.zip)

解压后用支持 WebGL2 的浏览器打开 Skybreak.html，点橙色「进入游戏」。游戏无需服务器。建议先导出旧版完整档案并保留原件。不同文件路径可能对应不同的本机存储，换路径后请在档案中预览再恢复。

[八机位离线对照工具](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-1-review/vector/beta1/review.zip)　[优化与测试](vector/beta1/REPORT.md)　[画质对照](vector/beta1/VISUAL.md)　[性能](vector/beta1/PERF.md)　[校验值](vector/beta1/SHA256SUMS)　[开发交接](vector/beta1/NEXT.md)

[白线对照](vector/beta1/lines.mp4) · [雨夜驾驶](vector/beta1/drive.mp4) · [换乘厅交火](vector/beta1/hall.mp4) · [跳伞到集镇](vector/beta1/town.mp4) · [动态阴影](vector/beta1/contacts.mp4)

![换乘厅 · 左测试 9，右 Beta 1](vector/beta1/pairs-high/06-b.jpg)

## 历史版本与使用说明

# 《破空行动测试9》 · 双线行动

**[下载离线游戏 ZIP](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-test-9-review/vector/Skybreak.zip)**　[直接下载 HTML](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-test-9-review/vector/Skybreak.html)　[完整源码 ZIP](https://github.com/J-Ruan/test1/archive/refs/heads/skybreak-test-9-review.zip)　[SHA-256](vector/phase9/SHA256SUMS)　[测试 8 原版](https://github.com/J-Ruan/test1/tree/skybreak-test-8-review)

解压后用支持 WebGL2 的浏览器打开 Skybreak.html，点击橙色「进入游戏」。第一次换文件位置或换浏览器，先在旧版基地的档案里导出备份，保留旧文件，再到新版预览导入。离线存档取决于浏览器和文件路径。

[白线同轨实录 · 左 8 右 9](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-test-9-review/vector/phase9/lines.mp4)　[爆破实录](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-test-9-review/vector/phase9/defuse.mp4)　[离机至落地](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-test-9-review/vector/phase9/royale.mp4)　[实测数据与截图](vector/phase9/TESTS.md)

![六模式基地](vector/phase9/base.jpg)

## 五分钟体验 · 断讯行动

1. 在基地点「爆破模式」，进入潮门枢纽。选练习，种子填 `0`。B 打开整备，800 点可以买 Uzi，点「跳过整备」。
2. 进攻时按 4 集合 A，沿左外侧行李坪推进。持有干扰器时站进 A 区，保持静止长按 F 三秒。部署后找掩体看住装置，防守方还有 35 秒可以解除。按 G 可以交给队友。
3. 下一轮改走售票大厅，从两侧楼梯跨步桥换点，或走检修通道进 B。防守时听报警赶到装置旁，长按 F 五秒。阵亡后按空格切队友。第四轮结束换边，正式局打完查看逐轮战报。

![售票厅](vector/phase9/ticket.jpg)

## 五分钟体验 · 最后一人

1. 在「大逃杀」选 16 人练习，按 M 看航线，点一下地图标记雾脊隧道。航线自西向东，起飞约 5 秒按空格，WASD 修正滑翔，低空自动开伞。
2. 在物资箱旁按 F 搜集，按 B 检查重量与弹药。向公路转移，长按 O 上车，T 换视角，N 切灯。速度低于 3 km/h 时按 O 下车。雨天留出更长的刹车距离。
3. 看地图上的预告圈和方向箭头，决定是否追空投。走桥还是浅滩取决于敌方火力。圈外持续掉血，开车也一样。阵亡后可切换观战，或按 Enter 以当前名次结算。想要更长的战局可选 32 人正式局。

![双桥与灯塔](vector/phase9/bridges.jpg)

练习、指定种子与放弃不增加正式成长。两种新模式都是本地 AI 对战。购买点和搜集物资仅在本场有效。[操作指南](vector/README.md) · [开发交接](vector/HANDOFF.md)

---

# 《破空行动测试8》 · 风暴港

**[下载游戏 ZIP](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-test-8-review/vector/Skybreak.zip)**　[下载单文件 HTML](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-test-8-review/vector/Skybreak.html)　[下载完整源码](https://github.com/J-Ruan/test1/archive/refs/heads/skybreak-test-8-review.zip)　[校验值](vector/phase8/SHA256SUMS)

[连续驾驶实录](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-test-8-review/vector/phase8/storm-run.mp4) · [实机截图与回归记录](vector/phase8/TESTS.md) · [操作与天气](vector/README.md) · [开发交接](vector/HANDOFF.md) · [测试 7 原版](https://github.com/J-Ruan/test1/tree/skybreak-test-7-review)

## 破空行动 · 第九阶段开发交接

**[下载第九阶段交接包（ZIP，1.77 MB）](https://github.com/J-Ruan/test1/raw/refs/heads/main/handoff/Skybreak-Phase9-Kit.zip)**　[在线阅读任务书与测试 8 修改意见](handoff/Skybreak-Phase9-Handoff.md)　[白线闪烁测试曲线](handoff/Skybreak-Phase9-Lines.svg)

第九阶段开发 **爆破模式、大逃杀和两张原创新地图**。请从 [测试 8 风暴港源码](https://github.com/J-Ruan/test1/tree/skybreak-test-8-review/vector) 接手，评审基线为 [`10f641c`](https://github.com/J-Ruan/test1/commit/10f641cc02dc3751f4dd70bfe0eb0a6a9ea9314e)。保留原版「进入游戏」封面与现有存档。

**优先修复地图地面白线闪烁。** 解压后打开 `Skybreak-Review-8.html` 查看四组实测曲线与实机图。包内附新 Codex 提示词、49 组原始回归记录、档案页补测和白线复现脚本。实验补丁在部分位置出现回退，仅供诊断。

---

![原版头盔和进入游戏按钮](vector/phase8/entry1366.jpg)

解压后用支持 WebGL 的现代浏览器打开 **Skybreak.html**。点击 **进入游戏**，或按 Enter / 空格到 3D 基地。模型、声音、字体与贴图随游戏提供，可全程离线。

**先备份，再升级。** 在测试 7 结束当前行动，进入「档案 → 存档」下载完整档案，另外保留旧 HTML，关闭旧页面。沿用原浏览器配置和路径，或用「校验与恢复」预览后导入。浏览器可能按路径隔离存储。旧版和新版若共用同一存储区，请只用新版读写。档案只存在本机，导入会整份替换，无法合并两次进度。[测试 5 / 6 迁移与损坏档救援](vector/phase7/SAVES.md)

### 五分钟体验路线

1. **第 1 分钟**　在基地进「训练靶场」，按 B 选「风暴港 · 试驾」。触屏可直接点「港区试驾」。这里可以免费重来。
2. **第 2 分钟**　雨中长按 O 登上巡逻车，按 N 开灯。沿标线按住 W，撞开木板与围栏。按 T 看车尾。过缺口松油门、按住空格刹停，再按 O 下车，从缺口步行返回。
3. **第 3 分钟**　按 B 选「皮卡起点」，驶过稍微隆起的地磅。复位，切换晴天再试一次，比较同一速度下的制动距离。雷暴与浓雾也可以直接选。
4. **第 4–5 分钟**　从试驾设置回基地，选「黑潮撤离」查看天气预报。新档可在「档案 → 主线」追踪「失联运输机」。带免费装备，种子留空进入正式局。按 M 导航，靠近 HX-17 长按 F 拿记录仪。留意小地图上的 V。抵达常开出口后下车步行进圈，按 F 守住 8 秒。战报可展开查看天气、里程、破坏和收入。遇到交火时可多留时间，本局上限 10 分钟。

| 雾中港区 | 夜间驾驶 | 破开通道 |
|---|---|---|
| ![雾](vector/phase8/fog.jpg) | ![夜间驾驶](vector/phase8/truck8.jpg) | ![缺口](vector/phase8/gap.jpg) |

---

## 历史发布与交接原文

# 《破空行动测试7》 · 云港档案

**[下载离线 ZIP](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-test-7-review/vector/Skybreak.zip)**　[下载单文件 HTML](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-test-7-review/vector/Skybreak.html)　[源码 ZIP](https://github.com/J-Ruan/test1/archive/refs/heads/skybreak-test-7-review.zip)　[SHA-256](vector/phase7/SHA256SUMS)

[保留旧档和换机](vector/phase7/SAVES.md) · [计分与奖励](vector/phase7/RULES.md) · [实机截图与测试记录](vector/phase7/TESTS.md) · [近景对照](vector/phase7/portrait/) · [开发说明](vector/HANDOFF.md) · [返回测试 6](https://github.com/J-Ruan/test1/tree/skybreak-test-6-review)

从测试 6 最新验收版继续。解压后打开 **Skybreak.html**，使用支持 WebGL 的现代浏览器。游戏、字库、音频与模型均内置。单机离线运行，旧版本仍可在下方下载。

**已经有存档？** 先在旧版仓库备份并关闭旧版。用原浏览器、同一用户配置和原路径打开新版可自动迁移。不同路径可能隔离记录。测试 6 导出的资产文件缺少旧设置、工坊和团队成绩，想保留全部内容请先看[迁移步骤](vector/phase7/SAVES.md)。

## 破空行动 · 第八阶段开发交接

**[下载第八阶段交接包（ZIP，8.86 MB）](https://github.com/J-Ruan/test1/raw/refs/heads/main/handoff/Skybreak-Phase8-Kit.zip)**　[在线阅读任务书与测试 7 修改意见](handoff/Skybreak-Phase8-Handoff.md)　[查看“进入游戏”封面](handoff/Skybreak-Phase8-Intro.jpg)

第八阶段开发 **动态天气、可驾驶载具与场景破坏**。请从 [测试 7 云港档案源码](https://github.com/J-Ruan/test1/tree/skybreak-test-7-review/vector) 接手，评审基线为 [`94dcac0`](https://github.com/J-Ruan/test1/commit/94dcac08c7d3afbcc5f30ddbe61f36761df8cdc7)。完整包附新 Codex 提示词、图文复核、38 项回归日志和独立复现脚本。

**保留开始页面**　解压后打开 `intro/Skybreak-Entry-Demo.html`，点击「进入游戏」进入现有 3D 基地。示例使用测试 7 加封面补丁，建议在独立浏览器配置中试用。第八阶段玩法尚待开发。

## 五分钟看见第一次成长

1. 在「基地 → 档案 → 主线」接取「失联运输机」。选白鸮或其他干员，点「整备」。第一次可以免费包出发。**让种子栏保持空白**，手填种子只会复试。
2. 按 M 选主线导航，沿路线到港区卸货点，靠近 HX-17 按住 F 约 1.2 秒。背包里应出现「记录仪」。触屏可按住交互键。
3. 到常开撤离点，进入绿圈按 F 后守住 8 秒。战报会列出本局 XP、开过的箱子、物资与保费。被击败可重试本章。
4. 打开档案，领取「回声」和 100 XP，佩戴徽章。返回基地看名牌，再打开「港口核心」。想快速检查换机，可从「档案 → 存档」导出整档，在另一个浏览器的空白档中预览并恢复。

![取回 HX-17 记录仪时的第一人称实机画面](vector/phase7/hx17.jpg)

六章主线以外，可做每日任务、找地下密室、练 14 把主武器与八位干员，或在离线 5 对 5 中升段。等级奖励只开放外观、动作、可用游戏币补齐的预设和新挑战。所有费用均为本机游戏币。

---


## 历史版本 · 破空行动测试6 · 港区基地

**[下载测试 6 离线 ZIP](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-test-6-review/vector/Skybreak.zip)**　[单文件 HTML](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-test-6-review/vector/Skybreak.html)　[源码](vector/)　[八人实机近景和复测](vector/phase6/portrait/)

这是 `skybreak-test-6-review` 独立验收版。解压后用支持 WebGL 的现代浏览器打开 `Skybreak.html`。无需安装或联网。老玩家请先看[清单迁移步骤](vector/README.md#换版本前保留资产)，再更换文件。

## 破空行动 · 第七阶段开发交接

**[下载第七阶段交接包（ZIP，3.85 MB）](https://github.com/J-Ruan/test1/raw/refs/heads/main/handoff/Skybreak-Phase7-Kit.zip)**　[在线阅读任务书与修改意见](handoff/Skybreak-Phase7-Handoff.md)

本期开发 **等级、任务、成就与完整本地存档**。请从 [测试 6 干员近景版源码](https://github.com/J-Ruan/test1/tree/skybreak-test-6-review/vector) 接手，评审基线为 [`71d8001`](https://github.com/J-Ruan/test1/commit/71d80017d79ade3a05d111fde0c0f7c80b2bc265)。交接包包含给新 Codex 的提示词、测试 6 图文审查、29 个脚本的复测日志与额外复现脚本。

---

**干员模型更新**　点「干员」选择角色，再点画面下方「近看」。拖动可查看脸部、耳机、背架和枪械，点「检视」看握枪动作，点「复位」回到初始机位。八人沿用原来的技能、装备和资产。

![雷霆在机库内的实时近景](vector/phase6/portrait/role0.jpg)

[八人近景](vector/phase6/portrait/) · [全身和基地](vector/phase6/portrait/base.jpg) · [测试 6 首版对照](vector/phase6/TESTS.md)

- 拖动干员转身，滚轮或双指推近。选「干员 → 白鸮 → 进入能力演练」，按两次 **U** 放下急救信标，观察血量变化。
- 在「仓库」查实物短编号。到「市场」补弹、买配件，再试装或投保。「黑潮撤离」的正式局会改变仓库，手填种子只用于复试。
- 经典五波、黑潮撤离、离线 5 对 5 和训练靶场都能从基地进入。交易只使用本机虚拟币。

[上手说明](vector/README.md) · [开发交接](vector/HANDOFF.md) · [下载该分支全部源码](https://github.com/J-Ruan/test1/archive/refs/heads/skybreak-test-6-review.zip) · [测试 5 历史版](https://github.com/J-Ruan/test1/tree/skybreak-test-5-review)

---

## 破空行动 · 第六阶段开发交接

**[下载完整交接包（ZIP，1.5 MB）](https://github.com/J-Ruan/test1/raw/refs/heads/main/handoff/Skybreak-Phase6-Kit.zip)**

包含第六阶段任务书、测试 5 图文审查报告、复测脚本和原始日志。开发请从 [skybreak-test-5-review 分支](https://github.com/J-Ruan/test1/tree/skybreak-test-5-review/vector) 接手，基准提交为 `421f845`。

---

# SKYBREAK · 破空行动测试5 · 黑潮撤离

**[下载测试 5 离线 ZIP](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-test-5-review/vector/Skybreak.zip)**　[下载单文件 HTML](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-test-5-review/vector/Skybreak.html)　[源码](https://github.com/J-Ruan/test1/tree/skybreak-test-5-review/vector)　[实测报告与截图](vector/phase5/TESTS.md)

测试 5 验收版位于 `skybreak-test-5-review` 分支。解压 ZIP 后用支持 WebGL 的浏览器打开 `Skybreak.html`，即可离线游玩。下载新版本后请保留同一浏览器配置和文件路径，以便继续使用本地带出清单。

- **黑潮撤离**　搜集物资，启动设施，守住接应圈 8 秒。成功撤离后可以在下一局重新带入战利品。
- **团队竞技**　离线 5 对 5，先得 40 分或在 6 分钟结束时领先即可获胜。
- **训练靶场**　从工坊带草案入场，试射 15 把武器，比较两套改装的弹着与换弹时间。
- **经典五波**　保留推进、驻守、战术和街机规则。

首次体验可以选「黑潮撤离」，输入种子 **3**，使用免费包出发。按 **M** 选择「航单 / 改装枪」，下到指挥中心二楼搜金柜，再前往 A 货运通道。进入绿圈后按 **F** 发起接应。

[操作说明与复试路线](https://github.com/J-Ruan/test1/blob/skybreak-test-5-review/vector/README.md) · [开发交接](https://github.com/J-Ruan/test1/blob/skybreak-test-5-review/vector/HANDOFF.md) · [测试 4 验收版](https://github.com/J-Ruan/test1/tree/skybreak-test-4-review/vector)

![测试 5 主菜单](vector/phase5/menu.jpg)

---

# SKYBREAK · 破空行动测试3.5 · 黑潮港重构

**[下载 3.5 离线 ZIP](https://github.com/J-Ruan/test1/raw/refs/tags/skybreak-test-3-5/vector/Skybreak.zip)**　[单文件 HTML](https://github.com/J-Ruan/test1/raw/refs/tags/skybreak-test-3-5/vector/Skybreak.html)　[实机短片](https://github.com/J-Ruan/test1/raw/refs/tags/skybreak-test-3-5/vector/rebuild/Tide35.mp4)　[GitHub Release](https://github.com/J-Ruan/test1/releases/tag/skybreak-test-3-5)

解压后用支持 WebGL 的浏览器打开 `Skybreak.html`。第一次游玩直接点 **开始行动**，跟随青色箭头和地面光点进圈，守住 1.65 秒。第三波瞄准红色中继开火，也可以去发电站断电。按 **M** 选设施导航，靠近终端按 **L**，闸门和挡板用 **G**。手机在暂停菜单打开战区图，靠近后点动作提示。

![中央广场攻坚](vector/rebuild/relay.jpg)

[操作与五波路线](vector/README.md) · [战区图](vector/rebuild/chart.jpg) · [开发交接和测试](vector/HANDOFF.md)

## 旧版测试3 · 黑潮港

**[下载测试3 ZIP](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-test-3/vector/Skybreak.zip)**　[单文件 HTML](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-test-3/vector/Skybreak.html)　[实机演示 MP4](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-test-3/vector/harbor/BlackTide.mp4)

解压后用支持 WebGL 的浏览器打开 `Skybreak.html`。选「黑潮港」→「09 工业厂房」→「开始行动」。按 **G** 升起西闸，向东走到黄色挡板旁再按 **G**，按 **C** 蹲下换弹。手机点屏幕提示。按 **M** 或暂停查看战区图。

![从指挥中心俯瞰中央广场和港区](vector/harbor/vista.jpg)

[15 区路线、操作和实机截图](vector/README.md) · [开发交接及验收](vector/HANDOFF.md)

## 旧版测试 1–2

**[🎮 下载破空行动测试1-2 ZIP](https://github.com/J-Ruan/test1/raw/refs/heads/main/vector/releases/破空行动测试1-2.zip)** · [单文件 HTML](https://github.com/J-Ruan/test1/raw/refs/heads/main/vector/releases/破空行动测试1-2.html) · [实机演示 MP4](https://github.com/J-Ruan/test1/raw/refs/heads/main/vector/releases/破空行动测试1-2.mp4) · [下载版本对比页](https://github.com/J-Ruan/test1/raw/refs/heads/main/vector/Skybreak-Compare.html) · [操作指南](vector/README.md) · [源码](vector/)

解压后用支持 WebGL 的 Chrome、Edge 或 Firefox 打开 `Skybreak.html`，即可离线游玩。手机建议横屏。

在雨后的云港甲板迎战五波空地混编部队。14 把枪支持局内换装，16 种敌人包括盾牌兵、医疗兵、机械猎犬和武装直升机。打开「军械库 → 敌情档案」可以旋转模型，查看出场波次和应对提示。

**战术模式**默认开启。按住 Shift 疾跑，跑起来按 C 滑铲。Q / E 左右探头，R 换弹，B 选枪，靠近黄色弹药箱按住 F 补给。需要二段跳、瞬间冲刺和无限备弹时，在主菜单选择**街机模式**。两种模式分开计分。

画质默认为自动，设置中选择「高清」或「超清」可以开启实时倒影。建议开启浏览器硬件加速。

![破空行动实机画面](vector/gameplay.jpg)

[全部枪械](vector/catalog.jpg) · [16 种敌人](vector/opponents.jpg) · [敌情档案](vector/intel.jpg) · [空地交火](vector/contact.jpg) · [首领战](vector/boss.jpg)
