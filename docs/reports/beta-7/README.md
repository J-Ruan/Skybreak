# 破空行动 Beta 7 · 界面与操控

**评审候选，尚未通过全部验收。** B7-25、26、27 的开声、开关声及静音对照均有超预算批次。实体手机、独显、真人听辨和文件直开尚无通过结论。

**当前可下载游戏为 395748d。** [下载 ZIP](https://github.com/J-Ruan/test1/raw/395748d90ad9a26ba9a3ebc52d17bee7eeed69b7/dist/Skybreak.zip) · [离线 HTML](https://github.com/J-Ruan/test1/raw/395748d90ad9a26ba9a3ebc52d17bee7eeed69b7/dist/Skybreak.html) · [源码](https://github.com/J-Ruan/test1/tree/395748d90ad9a26ba9a3ebc52d17bee7eeed69b7/src) · [校验值](../../../dist/SHA256SUMS) · [下载回读](driving/getG.txt)

[驾驶复验](driving/)修正了触屏驾车时计时、雷达和按键的遮挡。九种尺寸、左右手共 18 组，900 个命中点全部通过。与 2389280 相比仅触控驾驶样式有变化，已验证 HTML 可由一处 CSS 替换完整还原。本次重测范围及版本逐行列出，完整回归和 102 对帧耗仍归 2389280，未将旧数据标成新下载包的实测。另取 395748d 的 GitHub 实际下载件补测 [同包雨战三对](driving/rain-final.summary)，P50 +4.27%、P95 +8.90%。该组在预算内，原超限结论保留。

**本轮 74 项自检有 63 项通过、3 项失败、8 项待补验。** 41 项 P0 功能检查通过。2389280 的 34 组性能样本中 26 组在预算内，8 组超线，包含独立确认批。集镇开关声确认批 P50 增加 11.38%，雨战 P95 增加 39.41%。十人开声对 Beta 5 两批 P95 都超线。首批未过、复测回到预算的样本也保留失败。

- B7-28、45、55、64 仍需确认长时间返厅后的堆平台期、原生桌面缩放与系统字号、动态图标及文字对比度、高负载下的响应。首次原生帧采集在种子框超时，另一次两版共六轮跑完，候选最长任务 3.384 秒。
- B7-65 至 68 缺真人匿名盲听、实体手机、独显和本地文件直开。Chromium 策略阻止 file 协议。断网刷新和解包校验通过。触控由浏览器模拟，性能来自云端软件渲染。

[74 项验收表](checklist.csv) · [性能与失败](performance.md) · [所有三对结果](budget.csv) · [原始帧](cost/)

[自检与前后图](verification.md) · [复验脚本](replay.md) · [有声实录和时间码](film/) · [操作指南与历史下载](guide.md) · [六项复核](quick/) · [独立重建](rebuild.txt) · [回下载](get2.txt)

## 小屏对照与试玩入口

|上轮下载包，320×568|本轮完整回归包，320×568|
|---|---|
|![原基地](baseline/ui/320-base.jpg)|![本轮基地](ui/screens7/320-base.jpg)|

- **入口与基地**　保留原「进入游戏」和实时 3D 场景。窄屏把设置与状态移到第二行，六项导航保留文字。下方可 [对比模式](ui/screens7/320-compare.jpg)，也能直接免费训练。训练结束仍选中之前的模式。
- **出战与结算**　从 [仓库账本](ui/screens7/844-ledger.jpg) 核对装备和费用，在 [正式整备](ui/paths7/raid-regular-plan.jpg) 比较风险。另有 [练习背包](ui/paths7/raid-trial-pouch.jpg)、[正式结算](ui/paths7/raid-regular-result.jpg) 和 [爆破练习结算](ui/paths7/defuse-trial-result.jpg)。
- **触控与键盘**　[编辑器](ui/options7/edit.jpg) 可移动开火、瞄准、换弹、互动、技能。左右手、大小和透明度可预览，横竖屏分别保存。键盘有焦点环和分层退出。[操作表](guide.md) 包含旧档备份与恢复。
- **声音与提示**　[设置](ui/options7/sample.jpg) 可试听左右脚步与播报。关闭语音不清除仍在生效的危险提示。对照 [原版最后五秒](film/before/0005.jpg) 和 [修订版同一帧](film/after/0005.jpg)。

## 完整矩阵受测版 2389280 和通用试玩路线

[试玩 ZIP](https://github.com/J-Ruan/test1/raw/2389280b9308414b728fea53e1b1a9e0b94e2cf3/dist/Skybreak.zip) · [离线 HTML](https://github.com/J-Ruan/test1/raw/2389280b9308414b728fea53e1b1a9e0b94e2cf3/dist/Skybreak.html) · [源码](https://github.com/J-Ruan/test1/tree/2389280b9308414b728fea53e1b1a9e0b94e2cf3/src) · [SHA-256](https://github.com/J-Ruan/test1/blob/2389280b9308414b728fea53e1b1a9e0b94e2cf3/dist/SHA256SUMS)

正式版仍为 Beta 2。先导出存档并另存旧 HTML。解压后打开 Skybreak.html，低音量开始。用独立浏览器档案体验可以隔离旧档。

- 在设置里试听左右脚步和警告，再切静音核对。进入触控布局，试着把开火拖到瞄准上，再切左手、保存、旋转。横竖屏分别记忆。
- 在基地比较模式，从「先练枪」进入免费靶场。试着移动、转向同时开火，再暂停回厅。键盘用 Tab 和方向键选择，Enter 确定，Esc 返回。
- 选择黑潮港，核对借用或自备、负重和风险。先用练习退出核对存档，再决定是否投入正式装备。正式出战有损失风险。

[九条进退路径](ui/paths7.txt) · [布局](ui/screens7/) · [触控复测](ui/recheck/) · [键盘](ui/keyboard.txt) · [历史失败](iterations/) · [消息验证](ui/radio7/)

自动化触控复测左右各 20 轮。首次测试 [右手取消失败](ui/fingers7.txt)，读取时仅收到按下。复测等待浏览器分发取消事件，随即检查下一模拟步。保留两份日志。设备、直开和真人听辨待验。两批共 240 次返厅和旧套件已经复跑。[原始失败与等价操作](replay.md)一并保留。正式帧耗和独立确认均已完成。

## 首包记录

**首轮试玩，仍在修订。** 正式版仍为 Beta 2。建议先在旧游戏的云港档案导出备份，用独立目录解压。更换路径可能看不到原浏览器存档。

[首包 ZIP](https://github.com/J-Ruan/test1/raw/93b9612d76aa1a66ef28ba89acb13145612bfa8c/dist/Skybreak.zip) · [离线 HTML](https://github.com/J-Ruan/test1/raw/93b9612d76aa1a66ef28ba89acb13145612bfa8c/dist/Skybreak.html) · [源代码](https://github.com/J-Ruan/test1/tree/93b9612d76aa1a66ef28ba89acb13145612bfa8c/src) · [校验值](https://github.com/J-Ruan/test1/blob/93b9612d76aa1a66ef28ba89acb13145612bfa8c/dist/SHA256SUMS)

1. 选择爆破模式，在整备页输入 43，选 10 人练习。防守局等装置启动，在最后五秒按 4 集合。也可先用设置关掉语音或总静音，再做一次。普通命令不应顶掉警告。按 F 保持静止满五秒可解除。手动对局的部署位置和时间会变化。固定局面用 [双站实键脚本](../../../tests/radio7.py) 和 [六组探针](first/strict.json)。
2. 窄屏轻触「进入游戏」，试点上排六项，再回基地选爆破，点「先练枪」。射击后暂停返回，仍选爆破。[首包两次训练](first/train.txt)均无库存、余额和生涯差分。提示可关闭，从操作指南重开。

[原件](baseline/) · [消息逻辑](repairs/logic/) · [移开血量遮挡](repairs/a1hud/) · [视锥裁剪与音频](repairs/render/) · [早期布局](first/ui/320-base.jpg)

原件同版集镇开声 P50 +9.07%、P95 +18.63%，**超预算**。修订版完整性能尚待测量。首包保留设置页小屏返回键边缘问题，触控编辑、试听、结算、全量回归、设备及听辨均未完成验收。first 下的 ui、screens.txt、build.txt 为首包前一次布局探测，保留旧失败行。
