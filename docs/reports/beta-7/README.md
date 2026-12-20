# 破空行动 Beta 7 · 界面与操控

[自检与前后图](verification.md) · [复验脚本](replay.md) · [有声实录和时间码](film/) · [操作指南与历史下载](guide.md) · [六项复核](quick/) · [独立重建](rebuild.txt) · [回下载](get2.txt)

## 界面与操控候选 2389280

[试玩 ZIP](https://github.com/J-Ruan/test1/raw/2389280b9308414b728fea53e1b1a9e0b94e2cf3/dist/Skybreak.zip) · [离线 HTML](https://github.com/J-Ruan/test1/raw/2389280b9308414b728fea53e1b1a9e0b94e2cf3/dist/Skybreak.html) · [源码](https://github.com/J-Ruan/test1/tree/2389280b9308414b728fea53e1b1a9e0b94e2cf3/src) · [SHA-256](../../../dist/SHA256SUMS)

正式版仍为 Beta 2。先导出存档并另存旧 HTML。解压后打开 Skybreak.html，低音量开始。用独立浏览器档案体验可以隔离旧档。

- 在设置里试听左右脚步和警告，再切静音核对。进入触控布局，试着把开火拖到瞄准上，再切左手、保存、旋转。横竖屏分别记忆。
- 在基地比较模式，从「先练枪」进入免费靶场。试着移动、转向同时开火，再暂停回厅。键盘用 Tab 和方向键选择，Enter 确定，Esc 返回。
- 选择黑潮港，核对借用或自备、负重和风险。先用练习退出核对存档，再决定是否投入正式装备。正式出战有损失风险。

[九条进退路径](ui/paths7.txt) · [布局](ui/screens7/) · [触控复测](ui/recheck/) · [键盘](ui/keyboard.txt) · [历史失败](iterations/) · [消息验证](ui/radio7/)

自动化触控复测左右各 20 轮。首次测试 [右手取消失败](ui/fingers7.txt)，读取时仅收到按下。复测等待浏览器分发取消事件，随即检查下一模拟步。保留两份日志。设备、直开和真人听辨待验。两批共 240 次返厅和旧套件已经复跑。[原始失败与等价操作](replay.md)一并保留。帧耗正在单独测量。

## 首包记录

**首轮试玩，仍在修订。** 正式版仍为 Beta 2。建议先在旧游戏的云港档案导出备份，用独立目录解压。更换路径可能看不到原浏览器存档。

[首包 ZIP](https://github.com/J-Ruan/test1/raw/93b9612d76aa1a66ef28ba89acb13145612bfa8c/dist/Skybreak.zip) · [离线 HTML](https://github.com/J-Ruan/test1/raw/93b9612d76aa1a66ef28ba89acb13145612bfa8c/dist/Skybreak.html) · [源代码](https://github.com/J-Ruan/test1/tree/93b9612d76aa1a66ef28ba89acb13145612bfa8c/src) · [校验值](https://github.com/J-Ruan/test1/blob/93b9612d76aa1a66ef28ba89acb13145612bfa8c/dist/SHA256SUMS)

1. 选择爆破模式，在整备页输入 43，选 10 人练习。防守局等装置启动，在最后五秒按 4 集合。也可先用设置关掉语音或总静音，再做一次。普通命令不应顶掉警告。按 F 保持静止满五秒可解除。手动对局的部署位置和时间会变化。固定局面用 [双站实键脚本](../../../tests/radio7.py) 和 [六组探针](first/strict.json)。
2. 窄屏轻触「进入游戏」，试点上排六项，再回基地选爆破，点「先练枪」。射击后暂停返回，仍选爆破。[首包两次训练](first/train.txt)均无库存、余额和生涯差分。提示可关闭，从操作指南重开。

[原件](baseline/) · [消息逻辑](repairs/logic/) · [移开血量遮挡](repairs/a1hud/) · [视锥裁剪与音频](repairs/render/) · [早期布局](first/ui/320-base.jpg)

原件同版集镇开声 P50 +9.07%、P95 +18.63%，**超预算**。修订版完整性能尚待测量。首包保留设置页小屏返回键边缘问题，触控编辑、试听、结算、全量回归、设备及听辨均未完成验收。first 下的 ui、screens.txt、build.txt 为首包前一次布局探测，保留旧失败行。
