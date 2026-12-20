# Beta 5 收尾复核

接手时 review 是 987162c，游戏树等于 266d64e。工作分支合入 develop 78990e4 后游戏零差异。见 [接手、任务包 17 项校验和原实验重建](old/start.txt)、[实际下载](old/get.txt)。开发方原判 73 通过，负责人复核将 B5-28 调整为失败。历史 B5-69 群岛和开局 P95 增量分别 +16.01% 和 +10.92%，负责人另测 +14.29% 和 −7.64%。隔离实验的 +10.93% 和 −5.57% 不属于发布包。

## 功能修订 b31c92f

以 [任务书 B 段](../../handoff/beta-6/TESTS.md) 的命令在下载原件和重建修订件分别取证。均为断网 Chromium 受控输入。两版的 boundary、sidearm 和 closing5 断言均通过，含 16 次接管、15 组副武器、同刻事件和背包。详见 [原始目录](old/) 和 [修订目录](rules/)。下列新增压力项单列。

- F1 [原门口](old/doors.json) 的空门 24/24、遗物 0/24，改后[两组各 24/24](rules/doors.json)。瞄门优先，低头看箱，G 循环，B 打开物品选择。F 只作用于当前目标。留存[改前](old/doors/remains.jpg)和[改后](rules/doors/remains.jpg)。另跑 `python tests/edges6.py 新目录`，[键盘和模拟触摸](rules/edgesOk/edges.json) 均验证持续按键、G、B、余物、差甲、空枪、满包、角色和车辆防夹。调试时第一次挡门用的角色仍在空投，被模拟移走，已改成落地角色。治疗中断场景也从只设焦点更正为包含相邻威胁记忆。
- F2 [原件](old/stress.json) 4 秒治疗后缓存 16.328 kg、实重 15.128、系数 0.95。[修订](rules/stress.json) 两者都是 15.128，系数 1。药品、耗弹、移弹和掉落都调用称重，跨档更新行程，独立于选枪。edges 的 weight 含跨 16、24、32 kg 和同档，实际 50 ms 位移按 4.48 m/s 乘新系数检查。堆叠 64 组复跑。
- F3 同一对 stress 的 moving 从真、假、真、假变成真、真、假、假。发声时冻结雨衰、范围和遮挡位图，保留 4 米量化、按生命和序号消费、0.66 秒与 128 条上限。edges 的 heard 在发声后反转雨和门，移动发声者再扫描两次，检查旧坐标与唯一消费。
- F4 本机新跑原下载版，`taskset -c 0-3 python tests/cost5.py b4.html b5.html 新目录 --confirm royale opening`，[三对逐帧](old/frames/) 得 32 人群岛 P50 +4.09%、P95 +11.76%，十人开局 −7.19%、−8.27%。前者超限。按 `python tests/profile6.py rules.html 新目录 royale opening` 记录[强制等待逐绘制诊断](rules/profile/)，会放大开销，仅用来定位工作量，不作帧率结论。

## 性能修订 3eb2c20

逐绘制诊断的第 80 帧可见 498 个树枝实例，每个只有两个三角形。新路径把原矩阵和色值作为不可变的逐顶点输入，仍由同一着色器计算，按原顺序更新可见索引。接触阴影、特效和其他实例共用脏区合并，未提交前保留变化并集。港区大网格按 36 而非 108 个索引剔除视锥外图元。反射沿用完整集合。没有关阴影或缩短视距。

- 第一次合批漏传 Three 的片元颜色定义，[19 机位检查](perf/rejected.json) 在群岛首个机位出现 17897 个不同像素，已否决。补上后 `python tests/clip5.py 新目录 rules.html` 的[低高低各机位](perf/pixels/pixels.json) 全部零差异。
- `python tests/pixels6.py 新目录 rules.html perf.html royale opening` 继承 active5。剔除域变细后，原三角形数相等断言换为不增加，保留完整颜色、模拟和调用数检查。[300 帧](perf/active/) 一致。32 人的 ARRAY_BUFFER 上传总量从 28443896 降至 1908880 字节，十人从 10646624 降至 2221856。群岛三角形总数相同，开局从 27691250 到 27481142。新树枝索引走 ELEMENT_ARRAY_BUFFER，上述数字不代表总线总量。
- 同命令替换 b5.html 为 perf.html，[原始帧](perf/frames/) 和[复算](perf/summary.txt)。群岛 P50 −11.90%、P95 −15.24%，开局 −3.91%、−8.35%。群岛第三对 71.6 → 85 ms 单对超标，取三对增幅中位后两场均通过。开局轨迹字段相同，群岛与 Beta 4 首帧起就有差异，原 Beta 5 已有此差异，不能将其视为两条相同战局。相同功能下另以上述 300 帧逐一核对。诊断和逐帧截图采集没有与计时并跑。复算用 `python tests/pairs6.py b4.html perf.html docs/reports/beta-6/perf/frames`，两份输入分别取 db843c7、3eb2c20 的 dist/Skybreak.html。

## 含声音的优化候选

最终游戏 afe97e0 重跑同一口径，使用不同于上面 3eb2c20 的新目录。[收尾复验](qa/fixes/status.txt) 七项退出码全为零。原下载件与实验隔离，历史 B5-28 和 B5-69 的失败不撤销。

[与 Beta 4 的六对](cost/debt.summary) 中，32 人 P50 −16.50%、P95 +4.14%，十人 P50 −5.76%、P95 −18.90%，均在中位数阈值内。两个场景各有一对超出。与 Beta 5 的八个静音场景和三个同开声场景也达标。同一修订从关声到开声在集镇进屋和雨战超预算，另见 [B6-61](PERFORMANCE.md)。该项不并入历史修复结论。
