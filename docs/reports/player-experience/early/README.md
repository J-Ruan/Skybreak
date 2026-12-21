# 玩家体验重构 · 主流程首包

**评审候选，未签收。** 受测游戏 caf94f827a0ea005c1ccede4651f449f5e770dd4。保留历史包，正式版仍为 Beta 2。

[ZIP](https://github.com/J-Ruan/test1/raw/caf94f827a0ea005c1ccede4651f449f5e770dd4/dist/Skybreak.zip) · [单 HTML](https://github.com/J-Ruan/test1/raw/caf94f827a0ea005c1ccede4651f449f5e770dd4/dist/Skybreak.html) · [源码](https://github.com/J-Ruan/test1/tree/caf94f827a0ea005c1ccede4651f449f5e770dd4/src) · [指纹](https://github.com/J-Ruan/test1/blob/caf94f827a0ea005c1ccede4651f449f5e770dd4/dist/SHA256SUMS)

![实时基地选择团队竞技](team.jpg)

用独立浏览器资料体验，先在仓库的账单页导出备份。解压后打开 Skybreak.html，点击「进入游戏」。评审前如需回退，可独立解压[上次受审包](https://github.com/J-Ruan/test1/raw/2b9e511e79ecdfb41669bf12a12dba7f8c433ed6/dist/Skybreak.zip)，保留原档，按需导入自己的备份。

1. 新档选「准备出发」，核对借用品和保费后免费出发。有自带物时，点调整试试放回和取消。要保留物资请选择练习，留空编号也可练习。正式局放弃会真实损失自带物。
2. 选团队竞技，点枪名切换武器，再开始竞技。回基地选择经典五波，点调整选择规则。训练靶场可从基地一步进入。
3. 点创意工坊，选择爆破或大逃杀。切练习并指定编号，或退回正式。关掉二级窗口再返回，原主模式应保留。

[市场实买和出战账本](risk/ledger.json) · [小屏截图](risk/320.jpg) · [旧版录像](../before/before.mp4)。Linux Chromium 软件渲染、断网拦截、本地匿名档、模拟触摸。运行 python tests/experience_risk.py 新目录，核查真实物品标识和存档。购买后余额 9123，带入估值 714，放回饮料剩 584，取消恢复，全部放回确认恢复免费。练习无扣减。正式带入后放弃，重开两件均已损失、余额仍为 9123。

首包仍在测九条路线。保留驱动错误。path1 在射击后核重导致偏差，改为入局即时核重。path2 在键鼠转触控时暂停被画布拦截，增加触摸接管时解除鼠标锁定。path3 在飞机上找步行跳跃按钮，改点实际「离机」。首包不含后续性能、仓库与帮助收尾。其余验收、真人与设备测试未完成。所有旧结论仅用于对照。

## 首包追加复验

[远端回读](first-delivery.txt)同时核对固定游戏提交、下载和解压内容。更正前述进度，[第四次脚本](path4.txt)已在首包执行完[六模式九条路线](paths.json)。五个正式局主动放弃均多一条战报，四个练习或靶场路线逐项比较受检状态不变。测试使用真实 UI 输入和受控模拟时钟，未将主动退出当作自然结束。终版另测。首包只用于追踪阶段交付。
