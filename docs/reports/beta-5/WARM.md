# 32 人群岛转向卡顿 · 1143f86

[本次游戏改动](https://github.com/J-Ruan/test1/commit/1143f86cf9d0535ba1a34c3ec4d724e8e5806537) · [上版 14 对数据](https://github.com/J-Ruan/test1/blob/095735ca0e04017cf665919bd253d685f02d56ac/docs/reports/beta-5/COST.md) · [本次全场景](https://github.com/J-Ruan/test1/blob/3bc47a887339f481ab85d059c222491f9cf54d86/docs/reports/beta-5/COST.md) · [复验命令](https://github.com/J-Ruan/test1/blob/3bc47a887339f481ab85d059c222491f9cf54d86/docs/reports/beta-5/RETEST.md)

## 定位与处理

538f08c 的 32 人群岛样本中，三次最慢帧都出现在预热后的第 34 帧，耗时 158.0、170.9、175.3 ms。三次都伴随气象台穹顶的材质首次进入绘制队列。第 26 和 72 帧还观察到弹着特效与发光部件的着色器首次使用。[逐帧诊断](RENDER.md) 记录了触发条件。

本次只在群岛的初次绘制准备材质。弹着特效和发光部件沿用游戏里的原对象、灯光、雾和环境贴图。气象台穹顶在场景初次绘制时提交一次，即使位于镜头外也交由 GPU 裁剪。首次绘制后恢复常规视锥检查。不开火、不生成假弹痕、不推进游戏时钟。规则、布点、数值、人数、伤害、模型、画质和导航都未调整。代码没有按场景种子、测试帧号或启动来源分支。

## 画面和战况

[修订前 150 帧](data/warm/before.json) · [修订后 150 帧](data/warm/after.json) · [独立跟踪脚本](../../../tests/programs5.py)

两版使用相同游戏内时间步，在每一帧读回完整 WebGL RGBA 缓冲。150 幅各不相同的画面逐帧匹配，尺寸、游戏时间、开火数和存活人数均相同。首帧到最后一帧，着色器程序计数从先前的 19 → 20 → 21 → 22 改为稳定的 22。预编译后仍然在需要显示时才绘制弹着特效和发光部件。独立检查不参与下面的耗时采样，也不检查另绘的二维 HUD 或扬声器音频。

## 性能代价

三对性能测试分别使用独立浏览器，顺序为旧新、新旧、旧新。每次保留 30 帧预热和 120 帧有效数据。表中第 34 帧使用有效帧编号，首帧则是预热开始的第一帧。时间单位为毫秒。

|顺序|版本|首帧|30 帧合计|有效第 34 帧|中位|P95|最慢有效帧|
|---|---|---:|---:|---:|---:|---:|---:|
|[0](https://github.com/J-Ruan/test1/blob/3bc47a887339f481ab85d059c222491f9cf54d86/docs/reports/beta-5/cost/royale-0.json)|db843c7|1863.2|4239.0|58.8|56.90|81.0|105.2|
|[0](https://github.com/J-Ruan/test1/blob/3bc47a887339f481ab85d059c222491f9cf54d86/docs/reports/beta-5/cost/royale-0.json)|1143f86|1747.0|3932.7|58.3|55.15|69.0|115.9|
|[1](https://github.com/J-Ruan/test1/blob/3bc47a887339f481ab85d059c222491f9cf54d86/docs/reports/beta-5/cost/royale-1.json)|db843c7|1701.8|4101.5|57.3|55.45|66.1|125.7|
|[1](https://github.com/J-Ruan/test1/blob/3bc47a887339f481ab85d059c222491f9cf54d86/docs/reports/beta-5/cost/royale-1.json)|1143f86|2182.6|5195.2|56.2|56.40|87.8|108.9|
|[2](https://github.com/J-Ruan/test1/blob/3bc47a887339f481ab85d059c222491f9cf54d86/docs/reports/beta-5/cost/royale-2.json)|db843c7|1786.9|4174.7|47.5|57.90|88.7|120.9|
|[2](https://github.com/J-Ruan/test1/blob/3bc47a887339f481ab85d059c222491f9cf54d86/docs/reports/beta-5/cost/royale-2.json)|1143f86|1711.8|3970.2|57.2|59.20|83.3|123.4|

三对相对增幅的中位为 +1.71% 和 −6.09%，均在预算内。仍有波动。第二对 P95 为 66.1 → 87.8 ms，首帧达到 2182.6 ms。预热总时长中位约为旧件 4175 ms、新件 3970 ms。预热会把部分开销移到初次绘制，不能仅据第 34 帧判断整体加载速度。以上仅为 Linux 上 Chromium SwiftShader 的同步读回对照，未在手机或独显上验证。

## 复跑范围

[脚本结果](data/warm/status.txt) · [边界](data/warm/boundary.json) · [切换副枪](data/warm/sidearm.json) · [六模式循环](data/warm/modes.txt) · [跨模式决策](data/warm/matches.json) · [经典换弹](data/warm/compare.txt) · [回基地清理](https://github.com/J-Ruan/test1/blob/3bc47a887339f481ab85d059c222491f9cf54d86/docs/reports/beta-5/STABILITY.md) · [实录](https://github.com/J-Ruan/test1/blob/3bc47a887339f481ab85d059c222491f9cf54d86/docs/reports/beta-5/FILM.md)

[触控与救援](data/warm/controls.txt) 使用脚本发送横屏和竖屏触控并检查静音、辅助与无 WebGL 的仓库入口。[强制 WebGL 1](https://github.com/J-Ruan/test1/blob/3bc47a887339f481ab85d059c222491f9cf54d86/docs/reports/beta-5/data/fallback.json) 单列。断网内存路由与本地协议分别见 [offline](data/warm/offline.txt) 和 [local](data/warm/local.txt)。上一版的主动局、双路线、账本及受控矩阵仍按原版号验收。

[室内外晴雨原图](https://github.com/J-Ruan/test1/tree/3bc47a887339f481ab85d059c222491f9cf54d86/docs/reports/beta-5/views) 包含高画质六个机位各两种天气，以及两张流畅档桥面。两次录制的 14 张 JPEG 文件与 [538f08c 原图](https://github.com/J-Ruan/test1/tree/095735ca0e04017cf665919bd253d685f02d56ac/docs/reports/beta-5/views) 逐字节相同。主动局的细微朝向差异见 [审片说明](https://github.com/J-Ruan/test1/blob/3bc47a887339f481ab85d059c222491f9cf54d86/docs/reports/beta-5/FILM.md)。

[19 次高低画质切换核对](data/warm/pixels.json) 的参照版本是 a79515d，覆盖群岛、黑潮港和爆破。各机位颜色缓冲相同。群岛首张流畅画面为 105420 个三角形，比静态修订版增加了穹顶的 180 个三角形。该次强制提交只发生在穹顶首次绘制，之后恢复原视锥判定。该额外提交保留在采样中。

## 测量暂停和恢复

靶场首对完成后开始第二对，尚未保存任何一侧的记录时按要求暂停。恢复时再次核对包哈希，重跑第二对全部两侧，再按顺序采集第三对和团队竞技。旧件与候选每对相邻运行，保留跨时段波动，见[完整顺序](https://github.com/J-Ruan/test1/blob/3bc47a887339f481ab85d059c222491f9cf54d86/docs/reports/beta-5/cost/order.txt)。靶场首对 P95 超限。三对中位按统一门槛判定，不能用其中最快一对代替。

## 三次修订与相对预算

各列均为该版本在各自批次里相对 Beta 4 的帧耗时中位增幅 / P95 增幅。不同批次受主机负载影响，跨列相减不能当作直接提速比例。判定门槛为 +5% / +10%。保留超限时的三对结果及其原始帧。

|场景|[玩法版 a79515d](https://github.com/J-Ruan/test1/blob/a69cd6c9678baf0e8b7b4052470dd4a8bf935f5e/docs/reports/beta-5/COST.md)|[静态修订 538f08c](https://github.com/J-Ruan/test1/blob/095735ca0e04017cf665919bd253d685f02d56ac/docs/reports/beta-5/COST.md)|[预热版 1143f86](https://github.com/J-Ruan/test1/blob/3bc47a887339f481ab85d059c222491f9cf54d86/docs/reports/beta-5/COST.md)|
|---|---|---|---|
|靶场|-0.42% / -11.00%|-2.52% / -6.68%|+0.00% / +7.55%|
|团队|+0.24% / -10.89%|-4.77% / -14.49%|-7.37% / -8.18%|
|爆破|-0.58% / +1.85%|-4.31% / +4.60%|+0.23% / +17.07% 超限|
|32 人群岛|-1.75% / +13.57% 超限|+1.10% / +18.78% 超限|+1.71% / -6.09%|
|十人开局|+8.75% / +0.71% 超限|-3.89% / -5.80%|-3.58% / -3.60%|
|32 人穿楼|-0.41% / -0.26%|+0.83% / +4.34%|-10.10% / -32.50%|
|驾车过桥|+3.59% / +4.30%|-3.21% / +0.51%|-0.39% / -14.74%|
|港区多层|+5.53% / +6.52% 超限|-4.46% / -17.89%|-4.15% / -10.41%|
