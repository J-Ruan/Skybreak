# 静态绘制修订 · 538f08c

[游戏提交](https://github.com/J-Ruan/test1/commit/538f08cfdab88518eee10c7c937612db2ad00f86) · [触发修订的 20 对对照](https://github.com/J-Ruan/test1/blob/a69cd6c9678baf0e8b7b4052470dd4a8bf935f5e/docs/reports/beta-5/COST.md) · [本次同机结果](https://github.com/J-Ruan/test1/blob/095735ca0e04017cf665919bd253d685f02d56ac/docs/reports/beta-5/COST.md) · [复测方法](https://github.com/J-Ruan/test1/blob/095735ca0e04017cf665919bd253d685f02d56ac/docs/reports/beta-5/RETEST.md)

上一包 a79515d 的十人开局和港区多层中位增幅分别为 8.75% 和 5.53%，32 人群岛 P95 增幅 13.57%。本次改动集中于 atlas9.js、breakables.js、districts.js 和 world.js。玩家与 AI 仍使用完整墙体、导航和射击场景。没有改变时间步、视距、画质、伤害或人数。

## 可见范围和复用

- 港区固定建筑和地图分区按原顺序将索引分为连续小段。每段最多 36 个索引，覆盖完整三角形。由所有顶点计算边界，向外留 5 厘米余量。只有整段都在相机视锥外才跳过。原有其他大型批次保持原步长。没有按房间中心判断建筑是否可见。
- 流畅档使用单视图裁剪。切换到需要反射或阴影的画质时恢复完整索引，避免主视角外的几何在第二个相机里消失。移动部件不套用固定建筑包围盒。
- 分区烘焙沿用几何源的顶点索引，同一基础图元内复用相同属性，保留不同面法线和贴图接缝。显示集合不变时不重复上传索引。

[原始像素核对](data/render/pixels.json) 用 [clip5.py](../../../tests/clip5.py) 逐像素比较 a79515d 与 538f08c。固定视角和时钟，分别在港区 7 帧、群岛 7 帧和爆破 5 帧中从流畅切到高画质再切回。记录实际绘制尺寸、相机、完整 WebGL 颜色缓冲哈希和逐帧差异。19 帧全部相同。该检查不包含另绘在二维画布上的 HUD，也不能覆盖每一条移动轨迹。

|视角|修订前三角数|修订后三角数|不同像素|
|---|---:|---:|---:|
|港区二层 raid-0|171114|133142|0|
|群岛道路 royale-0|110244|105240|0|
|爆破站点 defuse-0|92382|78914|0|
|港区室外高画质 raid-3|589268|589268|0|

## 群岛逐帧核对

有效帧从 1 起编号，预热末帧只用作比较起点。表中列出每次程序计数变化时的帧号、计数与耗时。读回占时已包含在渲染项，不能由程序计数直接断定着色器编译是卡顿原因。

|顺序|版本|程序数发生变化的帧 / 数量 / ms|最长帧编号|最长帧 ms|该帧模拟 / 渲染 ms|模拟 P95|渲染 P95|
|---|---|---|---|---|---|---|---|
|0|原件|无|49|147.3|0.6 / 146.7|2.9|69.7|
|0|候选|26 / 20 / 83.5、34 / 21 / 158.0、72 / 22 / 92.0|34|158.0|0.9 / 157.1|3.4|81.1|
|1|候选|26 / 20 / 91.1、34 / 21 / 170.9、72 / 22 / 89.8|34|170.9|0.9 / 170.0|4.5|89.6|
|1|原件|无|15|78.0|1.4 / 76.6|2.9|68.1|
|2|原件|无|46|124.8|0.5 / 124.3|3.5|84.9|
|2|候选|26 / 20 / 124.3、34 / 21 / 175.3、72 / 22 / 87.1|34|175.3|7.4 / 167.9|4.3|85.1|

[独立追踪](data/render/programs.json) 在相同 150 帧设置上记录实际提交到 WebGL 的材质。第 26 帧新增使用 atTile 的实例弹着特效，第 34 帧新增气象台的 540 顶点二十面体穹顶材质，第 72 帧新增使用 panel8 属性的顶点色基础材质。追踪使用 [programs5.py](../../../tests/programs5.py)，独立于计时进程。第一次与其他功能脚本并行采集的[副本](data/render/witness.json)和第二次单独采集的记录完全相同。第 34 帧在三对中最突出，需关注视野转动时第一次绘制的开销。

## 复验范围

- [四项边界与接管](data/render/boundary.json) · [遗物换枪](data/render/sidearm.json) · [装备和模式](data/render/game.txt) · [六模式循环](data/render/modes.txt) · [跨模式决策](data/render/matches.json) · [档案与资产](data/render/assets.json) · [经典换弹](data/render/compare.txt)
- [横竖模拟触控与无图形救援](data/render/controls.txt) · [强制使用 WebGL 1](https://github.com/J-Ruan/test1/blob/095735ca0e04017cf665919bd253d685f02d56ac/docs/reports/beta-5/data/fallback.json) · [高低档材质与遮挡](https://github.com/J-Ruan/test1/blob/095735ca0e04017cf665919bd253d685f02d56ac/docs/reports/beta-5/views/surfaces.json) · [过桥导航](data/render/paths/after.json) · [两组清场](https://github.com/J-Ruan/test1/blob/095735ca0e04017cf665919bd253d685f02d56ac/docs/reports/beta-5/STABILITY.md)
- [退出码](data/render/status.txt) 中 local 单独记录。[从 ZIP 解压后直开](data/render/local.txt) 遭到浏览器策略拦截，尚未验证成功。[断网内存路由](data/render/offline.txt) 使用同一 ZIP 的内容，验证原封面、基地、练习跳伞、暂停退出和刷新。
- [玩法样本](RUNS.md) 来自 a79515d，包含 68 份布点、主动局、转移和双路线。三合约收据、战术矩阵、低墙和五组靶场仍保留原始版本。没有把它们改标成 538f08c 的新样本。受控拍摄与主动转移见[时间码](https://github.com/J-Ruan/test1/blob/095735ca0e04017cf665919bd253d685f02d56ac/docs/reports/beta-5/FILM.md)。没有实体手机或独立显卡测试。

## 计时批次

第一批已保存港区多层、32 人群岛和十人开局各三对。第二批初次启动时输出目录已存在，脚本在创建目录处退出，尚未开始新场景。[原始运行顺序](https://github.com/J-Ruan/test1/blob/095735ca0e04017cf665919bd253d685f02d56ac/docs/reports/beta-5/cost/order.txt) 保留错误。调整收集器后只允许追加尚未存在的场景编号，不能覆盖旧样本。两批之间进行了功能复跑和材质追踪。帧耗采集均为单独进程，没有并行跑其他游戏对局。
