# 破空行动 Beta 7 · 界面与操控

**首轮试玩，仍在修订。** 正式版仍为 Beta 2。建议先在旧游戏的云港档案导出备份，用独立目录解压。更换路径可能看不到原浏览器存档。

[首包 ZIP](https://github.com/J-Ruan/test1/raw/93b9612d76aa1a66ef28ba89acb13145612bfa8c/dist/Skybreak.zip) · [离线 HTML](https://github.com/J-Ruan/test1/raw/93b9612d76aa1a66ef28ba89acb13145612bfa8c/dist/Skybreak.html) · [源代码](https://github.com/J-Ruan/test1/tree/93b9612d76aa1a66ef28ba89acb13145612bfa8c/src) · [校验值](https://github.com/J-Ruan/test1/blob/93b9612d76aa1a66ef28ba89acb13145612bfa8c/dist/SHA256SUMS)

1. 选择爆破模式，在整备页输入 43，选 10 人练习。防守局等装置启动，在最后五秒按 4 集合。也可先用设置关掉语音或总静音，再做一次。普通命令不应顶掉警告。按 F 保持静止满五秒可解除。手动对局的部署位置和时间会变化。固定局面用 [双站实键脚本](../../../tests/radio7.py) 和 [六组探针](first/strict.json)。
2. 窄屏轻触「进入游戏」，试点上排六项，再回基地选爆破，点「先练枪」。射击后暂停返回，仍选爆破。[首包两次训练](first/train.txt)均无库存、余额和生涯差分。提示可关闭，从操作指南重开。

[原件](baseline/) · [消息逻辑](repairs/logic/) · [移开血量遮挡](repairs/a1hud/) · [视锥裁剪与音频](repairs/render/) · [早期布局](first/ui/320-base.jpg)

原件同版集镇开声 P50 +9.07%、P95 +18.63%，**超预算**。修订版完整性能尚待测量。首包保留设置页小屏返回键边缘问题，触控编辑、试听、结算、全量回归、设备及听辨均未完成验收。first 下的 ui、screens.txt、build.txt 为首包前一次布局探测，保留旧失败行。
