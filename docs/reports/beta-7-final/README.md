# 破空行动 · Beta 7 最终修订

**Beta 7 最终修订 · 评审候选，38 批中 5 批超线，未签收**

[ZIP](https://github.com/J-Ruan/test1/raw/2b9e511e79ecdfb41669bf12a12dba7f8c433ed6/dist/Skybreak.zip) · [单文件 HTML](https://github.com/J-Ruan/test1/raw/2b9e511e79ecdfb41669bf12a12dba7f8c433ed6/dist/Skybreak.html) · [源码](https://github.com/J-Ruan/test1/tree/2b9e511e79ecdfb41669bf12a12dba7f8c433ed6/src) · [校验值](https://github.com/J-Ruan/test1/blob/2b9e511e79ecdfb41669bf12a12dba7f8c433ed6/dist/SHA256SUMS)

[逐批帧耗、绝对毫秒与失败诊断](performance.md) · [冷暖响应](analysis/response.csv) · [各动作配对](analysis/paired.csv) · [触控候选回下载](visual/read2.txt)

游戏提交 `2b9e511e79ecdfb41669bf12a12dba7f8c433ed6`。短竖屏字幕与交互提示已分行，世界标记让开按键并画回原位置。[九尺寸双手绘制与热区](visual/hud7/hud.json) · [撤离场景 54 帧合成测量](visual/plates8/plates.json) · [性能与 HUD 调试](iterations/README.md) · [历史补证](history/README.md)

**触控首包 · 评审候选，未签收**

[ZIP](https://github.com/J-Ruan/test1/raw/c343ae0b7b2818fabf75c1c9a4fcf1fa3d4fe1e7/dist/Skybreak.zip) · [单文件 HTML](https://github.com/J-Ruan/test1/raw/c343ae0b7b2818fabf75c1c9a4fcf1fa3d4fe1e7/dist/Skybreak.html) · [源码](https://github.com/J-Ruan/test1/tree/c343ae0b7b2818fabf75c1c9a4fcf1fa3d4fe1e7/src) · [校验值](https://github.com/J-Ruan/test1/blob/c343ae0b7b2818fabf75c1c9a4fcf1fa3d4fe1e7/dist/SHA256SUMS)

游戏提交 `c343ae0b7b2818fabf75c1c9a4fcf1fa3d4fe1e7`。请先在云港档案导出备份。将 ZIP 解压到独立目录，打开 Skybreak.html。回退请用[受审原件](https://github.com/J-Ruan/test1/raw/39487e0da6eaf412411429d23108229edbfbeebf/dist/Skybreak.zip)，保留原文件及存档路径。旧版只识别全局不透明度。

## 三条试玩路线

1. 844×390 触屏打开设置 → 触控布局，切左手并保存。进经典五波、团队竞技和黑潮撤离。点雷达圆心，再分别点暂停和更多。换右手复查。原件每组左手圆内 3,366 点中 2,146 点打到按键，首包两手共六组均为 0。[原扫描](before/radar/rows.json) · [首包](first/radar/rows.json)
2. 打开「透明度」，全部设为 37%，开火 55%，互动 0%，再把全部改成 20%。点撤销，切到开火点「跟随全部」。点返回布局，保存后重进。旋转设备看另一套独立配置。0% 不透明，数值越大越淡。[预览](first/fade/follow.png) · [保存、撤销及失败重试](first/fade/fade.json)
3. 关声后进爆破，留意解除进度、最后五秒警告和弹量。568×320 再选经典五波，检查首屏行动按钮、得分与任务。320×568 竖屏核对重量和搜索提示。[七项回放](first/probe/result.json) · [38 组布局](first/guards/data.json)

| 同机实拍 | 受审原件 | 首包 |
| --- | --- | --- |
|经典左手|![原雷达](before/radar/left-classic.png)|![新雷达](first/radar/left-classic.png)|
|团队左手|![原团队](before/radar/left-team.png)|![新团队](first/radar/left-team.png)|
|撤离左手|![原撤离](before/radar/left-raid.png)|![新撤离](first/radar/left-raid.png)|

## 当前范围

模拟触屏、固定游戏时钟、实际 Chromium WebGL 渲染。前后同输入同机位，背景动画可能不同。首包快检见[退出码](first/status)及[双指纹](first/inputs)。旧 HTML 和 ZIP 先按固定提交下载，[完整接手记录](before/integration.txt)与[原件失败](before/status)分列。独立目录运行交接包的 radar.py，前轮 probe.py 加 --check，以及 tests/guards7r.py、tests/fade7f.py，均用各自版本的 dist。

[试制记录](iterations/)保留早期 CSS 缓动造成的预览偏差、辅助键占用合法拖点和靶场读数冲突。第二次透明度测试的微调在「开火」目标上操作，微调到全局相同数值仍算独立设置。脚本已明确点击恢复跟随并复验。

尚需补查动态投影标记、完整模式切换和真机。性能七处历史超线仍按失败处理，长时稳定、系统字号、独显、盲听和本地直开未签收。首包不作为终版性能证据。所有分支保留历史下载。
