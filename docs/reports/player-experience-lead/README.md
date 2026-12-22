# 玩家体验重构 · 负责人独立复核

**保留大厅，专项退修。** 评审 [fc32ead](https://github.com/J-Ruan/test1/tree/fc32eadb8772e94201e0b420321cd8ff11a1c18d) 对应游戏 [2ce317c](https://github.com/J-Ruan/test1/tree/2ce317c6350e26aac1a32d943ebfeeae138b5e6a)。正式版仍为 Beta 2。下列结论只针对该候选。

[四页图文评审](../../handoff/player-experience-revision/Review.pdf) · [修订任务书](../../handoff/player-experience-revision/README.md) · [开发者原报告](https://github.com/J-Ruan/test1/tree/fc32eadb8772e94201e0b420321cd8ff11a1c18d/docs/reports/player-experience) · [38 组对照](../../handoff/player-experience-revision/baseline/groups.csv) · [复现方法](../../handoff/player-experience-revision/TESTS.md)

## 独立操作与核账

从 GitHub 回读 HTML 与 ZIP，独立复建相同。云端 Chromium 在三个全新档使用真实浏览器时钟，三个主玩法各两次操作后都能射击。另用受控时钟实测六模式九条进退路径，含主动退出，未独立重打所有自然结局。1366×768 默认展开页面的非空白字符，竞技大厅由 382 减至 152，免费出发由 562 减至 126，指南由 1,628 减至 90。天气和状态可能略有差异。

用 Beta 7 匿名档先从市场购买 73 发重型弹和 1 瓶饮料。升级后保留余额 9,123、实物、交易和团队竞技偏好。未投保估值 714，实扣 0。取消调整仍为 714，练习退出无变化，正式放弃只结算一次。另一个档在离线测试来源重启浏览器仍能读取。云机策略拦截真实 file 直开，该项待补。

原 19 尺寸大厅抽查通过。扩测 33 个窗口后在 640×560、600×560 的工坊右缘实点触发转身。320×530、320×512 主卡高度不足。重型弹与饮料均重复估值。开发方自评通过的 UX-30、UX-29 一并重开。详见[截图与复现步骤](../../handoff/player-experience-revision/FIXES.md)。

## 原始证据复算

- 旧四表开发自测 141 通过、13 失败、24 待补。检查项有交叉。执行[双复算与旧表检查](../../handoff/player-experience-revision/baseline/before.txt)，38 组中 8 组超线，较 Beta 7 的 5 组多 3 组。数据来自开发方已提交的原始帧，未在手机或独显上重采。
- 常规进基地中位数约 7.92 → 4.61 秒。快速切换至准备点击、首开背包和最长任务连续变慢。点击间隔包含驱动等待，需按[原事件数据](../../handoff/player-experience-revision/baseline/response.csv)拆分。
- 复核原始 1,230 轮记录和另列的三场十切，未见遗留对局。浏览器持有及显存长期上界未证实。新玩家盲测仍为零样本。真机冷热、听辨、系统大字和断网恢复均待补验。

修订后由项目负责人按相同游戏指纹再评审，不进入下一轮或发布流程。
