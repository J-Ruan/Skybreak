# Beta 5 收尾复核

接手时 review 是 987162c，游戏树等于 266d64e。工作分支合入 develop 78990e4 后游戏零差异。见 [接手、任务包 17 项校验和原实验重建](old/start.txt)、[实际下载](old/get.txt)。开发方原判 73 通过，负责人复核将 B5-28 调整为失败。历史 B5-69 群岛和开局 P95 增量分别 +16.01% 和 +10.92%，负责人另测 +14.29% 和 −7.64%。隔离实验的 +10.93% 和 −5.57% 不属于发布包。

## 功能修订 b31c92f

以 [任务书 B 段](../../handoff/beta-6/TESTS.md) 的命令在下载原件和重建修订件分别取证。均为断网 Chromium 受控输入。两版的 boundary、sidearm 和 closing5 断言均通过，含 16 次接管、15 组副武器、同刻事件和背包。详见 [原始目录](old/) 和 [修订目录](rules/)。下列新增压力项单列。

- F1 [原门口](old/doors.json) 的空门 24/24、遗物 0/24，改后[两组各 24/24](rules/doors.json)。瞄门优先，低头看箱，G 循环，B 打开物品选择。F 只作用于当前目标。留存[改前](old/doors/remains.jpg)和[改后](rules/doors/remains.jpg)。另跑 `python tests/edges6.py 新目录`，[键盘和模拟触摸](rules/edgesOk/edges.json) 均验证持续按键、G、B、余物、差甲、空枪、满包、角色和车辆防夹。调试时第一次挡门用的角色仍在空投，被模拟移走，已改成落地角色。治疗中断场景也从只设焦点更正为包含相邻威胁记忆。
- F2 [原件](old/stress.json) 4 秒治疗后缓存 16.328 kg、实重 15.128、系数 0.95。[修订](rules/stress.json) 两者都是 15.128，系数 1。药品、耗弹、移弹和掉落都调用称重，跨档更新行程，独立于选枪。edges 的 weight 含跨 16、24、32 kg 和同档，实际 50 ms 位移按 4.48 m/s 乘新系数检查。堆叠 64 组复跑。
- F3 同一对 stress 的 moving 从真、假、真、假变成真、真、假、假。发声时冻结雨衰、范围和遮挡位图，保留 4 米量化、按生命和序号消费、0.66 秒与 128 条上限。edges 的 heard 在发声后反转雨和门，移动发声者再扫描两次，检查旧坐标与唯一消费。
- F4 本机新跑原下载版，`taskset -c 0-3 python tests/cost5.py b4.html b5.html 新目录 --confirm royale opening`，[三对逐帧](old/frames/) 得 32 人群岛 P50 +4.09%、P95 +11.76%，十人开局 −7.19%、−8.27%。前者超限。按 `python tests/profile6.py rules.html 新目录 royale opening` 记录[强制等待逐绘制诊断](rules/profile/)，会放大开销，仅用来定位工作量，不作帧率结论。
