# 《破空行动》Beta 7 修订版 · 项目负责人独立复核

**旧三例可关闭。当前可试玩，暂缓正式发布。** 保持七轮规划，在本轮修复左手与短屏布局、超预算场景、长时稳定及设备验证、证据完整性。按项目所有者新要求，在同一触控布局中增加透明度细调。

[四页图文报告](Review.pdf) · [受审提交 4f31709](https://github.com/J-Ruan/test1/tree/4f3170981501a77365906f3593b863271de339e7/docs/reports/beta-7-revision) · [游戏 39487e0](https://github.com/J-Ruan/test1/tree/39487e0da6eaf412411429d23108229edbfbeebf) · [最终修订任务书](../../handoff/beta-7-final/README.md) · [32 项验收](../../handoff/beta-7-final/checklist.csv) · [开发提示词](../../handoff/beta-7-final/START.txt)

## 与开发报告的差别

原开发自检称修订表 17 项通过、4 项失败、7 项待补验，原 74 项为 63 / 3 / 8。这是开发方当时的判定。负责人认可原三处具体修复，**退回 B7R-28 的交付通过结论**，扩大 B7R-05、12、13、14 的 HUD 验证。不同模式的绘制位置有差异，驾驶和爆破通过不能推及全部步战。原表不改分，不将抽查换算成新的全表通过率。

## 独立复测的范围

| 检查 | 结果及依据 |
| --- | --- |
| 下载件与入口 | [原件、重建和校验](checks/package.txt)相符，[离线解压进入及刷新](checks/offline.txt)通过。受管环境的[文件直开](checks/direct.txt)受限 |
| 原三例 | [原探针](checks/probe.json) 7/7。静音最后五秒、底边工具栏和 P90 弹药、经典短屏主入口可用。另测[警告](checks/priority.json)、[九条短屏路径](checks/runs.json)及[保存与出击竞争](checks/race.json)。正式路径为主动退出，不能代替自然完局 |
| 输入与画质 | [多指](checks/inputs.json)、[驾驶](checks/matrix.json)复验通过。抽查 [19 个世界画面](checks/pixels.json)与[1,482 个音频事件](checks/voices.txt)，世界缓冲与事件一致。HUD 可读性及真人听感另判 |
| 新反例 | 844×390 左手经典、团队、撤离，雷达内各 2,146 / 3,366 点触发按钮命中。经典实点圆心会暂停。旧版也能复现。另见[竖屏与短屏实例](../../handoff/beta-7-final/FIXES.md) |
| 性能 | [原始帧重算](../../handoff/beta-7-final/baseline/performance.csv)共 38 组、114 对，7 组超预算。另采[同包集镇三对](../../handoff/beta-7-final/baseline/pairs.txt)为 +5.11% / −7.83%，独立记账。未据此推断所有慢帧来自声音 |
| 长时与冷启动 | [独立复算](../../handoff/beta-7-final/baseline/audit-independent.json)使用开发方返厅与长任务记录。部分池与队列稳定，150 次观察仍有小幅增长。一次冷开到基地检测 19.27 秒。须进一步定位 |
| 证据链 | [干净检出中断](../../handoff/beta-7-final/baseline/audit.txt)，两份日志未跟踪，16 条修订记录错填指纹。实际游戏文件校验无误 |

![左手预设触控热区与圆形雷达重叠](../../handoff/beta-7-final/baseline/844-left.png)

评审使用 Chromium 156、SwiftShader、离线环境和模拟触控。固定时钟与原生循环分列。没有真实手机、独显和真人听辨结论。详见[复验说明](../../handoff/beta-7-final/TESTS.md)、[样本](../../handoff/beta-7-final/baseline/)和[本页资料校验值](SHA256SUMS)。正式下载仍为 Beta 2 经典换弹版。
