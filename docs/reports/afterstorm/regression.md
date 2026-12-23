# 回归与游戏路径 · 4e408a1e

[试玩和版本](README.md) · [适配说明](compat/README.md) · [采集顺序](runs.tsv) · [各任务退出码](status)

## 入场与显示

- [默认新档三对](first-click/)从封面真实点击进入，准备出发可命中后尽早点击。相对 2ce317c，进入到可点中位 3131.1 → 3069.4 毫秒，准备到清单写入 952.8 → 256.5，进入到清单 7227.2 → 5346.4，准备到按钮就绪 3256.0 → 661.2。最后一对进基地变慢 252 毫秒，三对首击均变快。按任务书[四项通过](first-click/summary.txt)。这些是浏览器控制点，不能等同屏幕出光时间。
- [首屏矩形](probe/probe.json)和[界面复算](logs/gate-ui.txt)通过。[320×568 的能力演练](scroll/scroll.json)在滚动前已显示，96×44 的按钮五点命中，实际进入靶场。已验证[WebGL 1 的各页及实战返回](logs/web1.txt)和缺少必要扩展的存档救援。
- [五景](logs/pixel.txt)逐帧轨迹和一百帧完整像素回读与 11b3e82 相同。[画质切换](clips/pixels.json)另以 2b9e511 的 19 个样本检查。所有比较均保留原时钟和采样条件。
- [解压断网](logs/zip-route.txt)成功进入、跳伞和刷新。直接用 file:// 打开时受管理的 Chromium 在执行脚本前给出 [ERR_BLOCKED_BY_ADMINISTRATOR](logs/zip-local.txt)，这项仍缺本地浏览器验证。
