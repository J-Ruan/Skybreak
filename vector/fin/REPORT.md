# 破空行动 Beta 2 · 收尾复验

[下载 ZIP](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/Skybreak.zip) · [下载 HTML](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/Skybreak.html) · [离线审片](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/fin/review.zip) · [逐枪对照](VISUAL.md) · [性能](STATS.md) · [复验与交接](REPRO.md)

## 发布范围

从 [Beta 2 首次评审 bb0337a](https://github.com/J-Ruan/test1/commit/bb0337a0b06236cc343efb98abcc86df88754398) 向前提交。[本次游戏包 95280a1](https://github.com/J-Ruan/test1/commit/95280a122eaf45c06fae1e3996fb41bae215f6ce) 之后的提交只补审片、测试和说明。保留原「进入游戏」封面、六模式、存档结构与战术逻辑，未加入联网。此前 beta2/ 中的结果仍属于首次评审。

| 文件 | 字节 | SHA-256 |
| --- | ---: | --- |
| Skybreak.html | 12,134,830 | 56e503a3c42382669f0476240c6f408d1c236ba38cdda2f596b02e08f2da6c6c |
| Skybreak.zip | 7,914,257 | 66c692a75ced11712f159b2a1bb0572fc4a072b40de3b1cd9c3006cdb84860bf |

本轮替换了 17 句人声，ZIP 较前版增加 1,249,167 字节。ZIP 根目录只有 Skybreak.html。两次构建与解压字节比对通过。录屏和采样均在浏览器内运行游戏，输入及时间由自动化控制。录制帧率不代表硬件帧率。

## 换弹与持枪

[逐项测量](VISUAL.md) · [双画面连续对照](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/fin/media/reload.mp4)

双手重新建模，左手根据弹匣、弹箱或弹鼓调整手腕、拇指与指节，右手在重装时松开扳机，拉栓时跟随枪机。52 条默认与兼容扩容的空仓、非空仓曲线共 20,852 个姿势。旧版 11,633 个姿势有左手或袖口顶点进入弹匣主体测试体，新版 0 个。AKM 的右手另测 101 个姿势，主握把内部测试体未见相交。

[状态和弹道](logs/states.log) 与 [逐枪压缩原始数据](states) 覆盖 15 把枪的普通、战术、改装和中断路径，K9 走副槽。与 d641b72 的同输入结果逐项一致，包括入匣与上膛时点、弹药、切换、背包及弹道。另核对了 [随机序列](logs/cursors.log)，构造、改装、装扮和巡逻样本都一致。

## 大厅语音

[五组先旧后新](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/fin/media/compare.wav) · [新版全 17 句](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/fin/media/after.m4a) · [生成参数](logs/dialogue.log) · [播放测量](logs/voice.log) · [来源](../comms/README.md)

改用 9 个普通话合成音色，在构建前生成 24 kHz、16 位单声道 PCM。原来的 12 kHz、8 位语音和电台滤波叠加后辅音发硬。新音频去除直流、保留尾音、加短淡入淡出，走居中的音效总线，仍受静音与音量控制。浏览器只需解码内嵌数据。台词和触发条件不变。全部 17 句以原速播放，在游戏 Web Audio 图离线输出中非静音且无削顶，峰值最高 0.73032。音质改善属听感判断，未做真人配音或外部听众盲评。

## 群岛岩石

[连续同机位侧移](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/fin/media/87.mp4) · [扫描记录](logs/rock.log) · [首轮边角失败](logs/first-rim.log) · [完整射线与绕行](rock)

| 87 号修订前 | 修订后 |
| --- | --- |
| ![旧](rock/before-87.jpg) | ![新](rock/after-87.jpg) |

87 号石高 1.725763 米，原站姿视线高度 1.72 米。旧的低斜顶让近平面从该射线下方掠过，实际弹道仍在原盒体处停下。本轮只修改可见网格与生成贴图。两层岩床的上缘连续，最外棱线与原战术体对齐，裂缝和氧化薄层烘进原尺寸贴图。坐标 (123.656025, 1.72, 302.376205) 向负 Z 实投，停点均为 2.600000 米。前后首个可见面分别为 3.808717 米和 2.600847 米。

| 检查项 | 原 Beta 2 重跑 | 修订版 |
| --- | ---: | ---: |
| 261 块、四方向、两眼高，每方向 45 条间距 0.1 米的射线，排除其他物体先挡住的样本 | 92,474 | 92,474 |
| 见石穿弹 / 空隙挡弹 | 0 / 0 | 0 / 0 |
| 同时命中两种表面的样本 | 49,944 | 49,944 |
| 深度绝对误差中位 | 9.67 cm | 1.33 cm |
| P95 | 112.65 cm | 5.62 cm |
| 最大 | 217.38 cm | 10.14 cm |

47、229、259 号原空隙可见且可穿，87 号原实心遮挡停弹。四个机位各 160 个移动采样点前后相同。采样不覆盖所有斜射角与所有高度。四周更接近战术轮廓，近看棱线比旧版更直，接缝与斜切面仍有有限深度差。

## 室内高画质暴雨

[同机位转身](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/fin/media/room.mp4) · [像素对照](logs/aperture.log) · [首次差异](logs/aperture-first.log) · [正式逐帧计时](logs/timing.log) · [统计表](STATS.md)

非流畅档的群岛相机进入封闭底层后，以眼点和两道实际门框构造保守可见范围。门关闭仍按开放处理。只跳过与房屋和两道扩展视线范围都不相交的静态批次。临近门槛、上层、反射视域和流畅档沿用原路径。人物、天气、交互、碰撞、AI 和弹道不参与这项剔除。保持分辨率、抗锯齿、阴影、关键距离和天气参数。

首次对照有 1 个像素差异，隔离到树冠批次的实例重排。保留树冠原顺序后，12 栋房屋 × 7 个门、视角和高度组合，在固定时刻、隐藏第一人称覆盖层的高画质 MSAA 场景中 84 对颜色缓冲逐像素相同。60 对触发门框判定，24 对走原路径，48 对减少了三角形提交。此项在同一修订版内对照开关，避免新旧手套和岩石差异干扰判断。

**室内暴雨高画质两组预算均通过。** 采用 Chromium 156、Linux、ANGLE Vulkan SwiftShader、640×360 原生画布、MSAA 开启、群岛 32 人、种子 41。每对同时运行两个互相独立的离线页面，按帧交替先后次序。计时期间不并行运行录像或其他游戏测试。两组各三轮，共 3,600 个正式样本，另有 720 个预热样本。整组用时约 31 分钟。

| 当次同机参照 | 中位耗时变化 | P95 变化 | 允许上限 | 判定 |
| --- | ---: | ---: | --- | --- |
| 修订前 Beta 2，bb0337a | −9.88% | −8.81% | +5% / +10% | 通过 |
| 原历史预算参照 Beta 1，ac77596 | +2.20% | +2.89% | +10% / +15% | 通过 |

首次评审的 +12.37% 只描述当时超支。表中两组对照都重新测量。历史口径对三轮的成对增幅取中位，因此 P95 百分比不可直接由汇总表的两个毫秒数相除得到。[统计方法](REPRO.md) · [旧包同帧](timing-photos/bb0337a-room-high-0.jpg) · [修订同帧](timing-photos/bb0337a-room-high-1.jpg)

修订前后调用中位 86 → 74，三角形 108,016 → 86,444，纹理仍为 14，浏览器报告 JS 堆 62.80 → 64.78 MiB。相对 Beta 1，仍多 11 次调用和 2 张纹理。峰值没有全面下降，第二轮对照修订前 Beta 2 的最慢帧为 646.1 → 762.6 毫秒。相对预算通过不能推断实体显卡帧率，软件渲染同步读回占了绝大部分耗时。

## 本轮专项验收

| 项目 | 实测范围 | 结果 |
| --- | --- | --- |
| 双手与弹匣 | 15 枪、52 条换弹曲线、20,852 个姿势 | 主体采样通过 |
| 右手主握把 | AKM 101 个姿势 | 内部体采样通过 |
| 同机位前后截图 | 4 把代表枪 × 6 动作 × 2 档 × 2 版，新拍 96 张 | [机位和状态一致](logs/after-high.log) |
| 全枪系画面 | 15 枪 × 15 个定点，修订版重拍，旧版用原始归档 | [225 条状态一致](logs/gallery.log) |
| 连续换弹 | 4 段旧片配新录，合计 58.7 秒、1,174 帧 | [帧与事件一致](logs/reel.log) |
| 连续转身和侧移 | 2 场景 × 72 帧，前后全部重录 | [参数一致](logs/scene.log) |
| 大厅 | 17 句离线输出、8 人选人和 1 句广播实播 | [通过](logs/core/bay.log) |
| 岩石 | 四向、两高度、四条实投和移动 | [通过](logs/rock.log) |
| 遮挡与性能 | 84 组像素、6 轮同机配对 | [通过](STATS.md) |
| 六模式 | 各 2 次从封面或菜单进入，开火、暂停、退出，另进出军械库 10 次 | [通过](logs/modes.log) |
| 存档 | Beta 1.5 导出导入、单次结算与刷新 | [通过](logs/upgrade.log) |
| 游戏包 | 离线环境加载 ZIP 中的单 HTML，实际绘制、菜单、刷新 | [通过](logs/core/file9.log) |
| 本地 file 协议 | 托管 Chromium 的管理员策略拒绝本地导航 | [被拦截，未验证](logs/local.log) |
| 审片 ZIP | 3 段视频、单帧前进、2 组图像切换、390 像素视口 | [通过](logs/viewer.log) |

## 继承回归

这次从原测试库按改动范围选取 16 项，在独立工作树上全部重跑。其余旧套件及其他性能机位未在本次重跑。以下每项均为本轮通过，退出码和原始输出见 [状态表](logs/core/status.tsv)。

| 范围 | 本轮运行日志 |
| --- | --- |
| 封面与启动 | [进入游戏](logs/core/entry8.log) · [单文件](logs/core/file9.log) · [综合流程](logs/core/game.log) |
| 语音、装备、靶场 | [大厅](logs/core/bay.log) · [解锁](logs/core/honors7.log) · [装备](logs/core/gear.log) · [靶场](logs/core/range.log) |
| 群岛渲染 | [室内地面](logs/core/floor_b15.log) · [实例和反射回退](logs/core/culling_b15.log) · [反射反馈](logs/core/reflection_b15.log) · [天气](logs/core/climate_b15.log) · [白线](logs/core/lines9.log) |
| 比赛和保存 | [回合](logs/core/rounds9.log) · [存档](logs/core/save9.log) · [旧版升级和注入帧时间的动态分辨率响应](logs/core/upgrade_b15.log) · [模拟触控](logs/core/mobile9.log) |

## 已知边界

- P90 取顶置匣时前臂会短暂挡住部分枪身。机枪抬盖时手臂横过画面。没有把这些帧剪掉。测量不能排除所有附件与指节之间的细小交叠。
- 岩石边缘更直，最坏采样误差仍有 10.14 厘米。87 号的 0.85 毫米只适用于指定复现线。
- 大厅仍为合成普通话。语气和个别重音保留合成感，未做真人听感盲评。
- 未验证实体显卡、真机手机、其他浏览器或系统扬声器。软件渲染仍慢，有个别长帧。不能将固定时钟影片的帧率或模拟触控当作这些设备的实测。
- 审片 ZIP 为 98,255,779 字节，SHA-256 为 `8bd2afcd4086a204e19a91d43224aa6f6b6796844f8a5a9dc78e7a1b6d80bd8a`。其中有全枪系流畅档与样枪高画质对照。样枪流畅档的额外 48 张定点图单独保存在仓库。
