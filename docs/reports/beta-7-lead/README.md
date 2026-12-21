# 《破空行动》Beta 7 负责人独立评审

**可继续试玩，退回本轮修订，暂缓正式发布。** 小屏导航和紧急警告的优先级有明确进步。自定义按键的位置仍能影响战斗信息与再次编辑。短屏主行动难发现。原有性能问题仍需最终版完整对照。

[四页图文评审 PDF](Review.pdf) · [修订任务书](../../handoff/beta-7-revision/README.md) · [交互问题对照](../../handoff/beta-7-revision/FIXES.md) · [28 项验收表](../../handoff/beta-7-revision/checklist.csv) · [开发执行提示词](../../handoff/beta-7-revision/START.txt)

## 判定依据

受审 [review 6987231](https://github.com/J-Ruan/test1/tree/69872311c9625097066e63b7e9d63c7c188106e0)，实际 [游戏 395748d](https://github.com/J-Ruan/test1/tree/395748d90ad9a26ba9a3ebc52d17bee7eeed69b7)。[原件指纹](../../handoff/beta-7-revision/baseline/game.sha256)对应 GitHub 下载的 HTML 和 ZIP，包内唯一 HTML 及源码重建一致。实测环境为 Chromium 156、SwiftShader、离线页面及浏览器模拟触控。正式版为 Beta 2。

[开发方 74 项自检](https://github.com/J-Ruan/test1/blob/69872311c9625097066e63b7e9d63c7c188106e0/docs/reports/beta-7/checklist.csv)记录 63 通过、3 失败、8 待补验。负责人本次独立抽测并复算原始数据，未逐条重跑 74 项。原始数字留作开发方历史记录。以下为修订要求，不用抽测结果推算新的总通过数。

| 项目 | 负责人判断 | 依据 |
| --- | --- | --- |
| B7-51、58 | 退回修订 | 编辑器允许冲突，静音警告可被挡住，含火力键的旧布局可导致再次拖动困难 |
| B7-41、46、52 | 扩大复测 | 增加自定义布局、重要信息可见性、边缘命中、跨设备旧设置 |
| B7-30、31、34、45 | 短屏改进 | 导航已有改善。568×320 选经典五波，开始按钮滚动前五点全失，滚动后五点全中 |
| B7-25、26、27 | 原失败保留 | 原矩阵 8 组超预算，新下载包仅局部复测 |
| B7-28、45、55、64 | 仍需补证 | 返厅后堆平台期、原生缩放与字号、最不利动态对比度、高负载输入 |
| B7-65 至 68 | 待补验 | 真人匿名听辨、实体手机、独显、本地文件协议 |

## 直接复现的交互问题

| 默认布局 | 编辑并保存后 |
| --- | --- |
| ![倒计时依然可读](../../handoff/beta-7-revision/baseline/alert/default.jpg) | ![开火与换弹键压住紧急文字](../../handoff/beta-7-revision/baseline/alert/moved.jpg) |

在同一份下载件上追加运行[复现脚本](../../handoff/beta-7-revision/probe.py)。[结果 JSON](../../handoff/beta-7-revision/baseline/probe.json)显示警告内容未变，绘制文字区与两键相交。第二例重开后中心命中透明度，五点仅上侧仍在目标上，靶场实际发射一发但弹药行被遮挡。短屏第三例上滑后可用。原包严格模式返回 1 符合复现预期。脚本通过编辑器拖动，只有爆破战况由固定时钟布置。修订后还需实际长按和连续画面确认。

## 已有改进与测试边界

- [空门及遗物对照](checks/doors.json)各 24 次通过。[重量样本](checks/stress.json)治疗后 15.128 kg，移动系数 1。[听觉边界](checks/hearing.json)12 项符合预期。
- [警告优先级](../../handoff/beta-7-revision/baseline/priority.json)六项及[双站十二组](checks/radio.json)通过。默认与最大压力混音峰值约 −1.36 和 −1.29 dBFS。[输出记录](checks/output.txt) · [主输出采样](checks/live.flac) · [采样描述](checks/live.json)。耳机试听请从低音量开始。数值与采样不能证明真人能正确辨别。
- [三指操作](checks/inputs.json)左右手各 20 轮，[驾驶](checks/matrix.json)18 组共 900 个点通过。[进退与账目](checks/runs.json)覆盖六模式九条路径，四条练习资产不变，五条正式主动退出各新增一次战报。自然完成整局、全部资产组合仍按原要求验收。
- 普通离线加载与刷新通过。管理策略返回 `ERR_BLOCKED_BY_ADMINISTRATOR`，真实 `file://` 直开需在允许的设备补测。未使用实体手机或独显，未组织真人盲听。

## 性能与长期运行

[旧构建 2389280 的 102 对原始帧](https://github.com/J-Ruan/test1/tree/69872311c9625097066e63b7e9d63c7c188106e0/docs/reports/beta-7/cost)已独立复算。34 组中 26 组达标，8 组超线。十人开声对 Beta 5 两批 P95 分别增加 24.94% 和 11.70%。同包集镇确认批 P50 增加 11.38%，雨战确认批 P95 增加 39.41%。[完整分组](../../handoff/beta-7-revision/baseline/budget-2389280.csv) · [复算记录](checks/recalculated.json)

| 395748d 同包关声到开声，三对增幅中位 | P50 | P95 |
| --- | ---: | ---: |
| 负责人复测集镇 | +1.62% | +8.16% |
| 负责人复测雨战 | +0.38% | +1.04% |
| 开发方补测雨战 | +4.27% | +8.90% |

[本次六对原始帧](../../handoff/beta-7-revision/baseline/switch/) · [逐对摘要](../../handoff/beta-7-revision/baseline/switch-summary.txt)。采集为 480×270 流畅档、固定模拟和同步读回。驾驶布局补丁后两景的相对增幅在预算内，不能外推完整矩阵或物理设备帧率。

[旧版四批各 60 次返厅](https://github.com/J-Ruan/test1/blob/69872311c9625097066e63b7e9d63c7c188106e0/docs/reports/beta-7/memory.csv)末段声部和队列归零，[堆仍有小幅增长](../../handoff/beta-7-revision/baseline/heap-summary.txt)。目前既不能确认长期稳定，也没有充分证据定性为泄漏。复测时区分代码、缓存和实际被持有的对局对象。
