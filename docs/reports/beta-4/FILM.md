# 审片索引

[主对照](film/comparison.mp4) · [增补对照](film/situations.mp4) · [经典换弹](film/reload.mp4) · [模拟横屏](film/touch844.mp4) · [模拟竖屏](film/touch390.mp4)

左右为原件 2e6f6ef 与候选 ddffd41。Chromium 156，流畅，640×360。每个镜头为游戏内连续 10 ms 步进，每十步读取真实 WebGL 和 HUD 画布，10 fps 编码。使用游戏视角和观战，未加调试坐标。顶栏只标版本和场景。无声，无补帧，无真人输入，没有用录像估算硬件帧率。下列初始站位、单次死亡和掩体干预是受控条件。

| 主片起点 | 内容和输入 | 旧版 | 候选 |
|---|---|---|---|
| 0.0 s | A 点种子 41，10 秒 1v1，攻方观战。旧版 1.10 秒开始解除，守方 1.33 秒倒下。新版继续交火，双方 1.36 秒同时倒下。保留失败 | [帧](film/duel-before.jpg) | [帧](film/duel-after.jpg) |
| 1.6 s | B 点 43，观战守方 2，三名守方无人干扰。1.3 秒注入执行者 1 阵亡。看队友方向和接替后的进度 | [帧](film/relay-before.jpg) | [帧](film/relay-after.jpg) |
| 5.1 s | A 点 41，玩家视角。数字 5 改 4，长按 F 部署，再开始右移 | [帧](film/orders-before.jpg) | [帧](film/orders-after.jpg) |
| 8.9 s | A 点 43，玩家 F 松手、队友开始、玩家再次按 F 后移开 | [帧](film/control-before.jpg) | [帧](film/control-after.jpg) |
| 12.4 s | B 点 41，0.6 秒开启卷门，1.2 秒关闭。配套 [射线、路径和反应](final/rules.json) | | |
| 14.9 s | 团队 41，给同伴 1 设置空仓和已知交火点，观察 2 号接应 | [帧](film/team-before.jpg) | [帧](film/team-after.jpg) |

增补片依次为薄木受损（0.8 秒调用真实破坏接口）、团队竞技短暂露身后转移至遮挡位（0.3 秒放置目标）、A 与 B 玩家放下后由 AI 拾取和部署、卷门后静默左右换位。团队片为可见性检查，仅留三名活动者。测试用种子均为 41。静默片段角色随后自由移动，严格同观测配对看 [hiddenPair](final/rules.json)。[主片旧帧记录](film/film-before.json) · [新帧记录](film/film-after.json) · [增补旧记录](film/more-before.json) · [新记录](film/more-after.json)

换弹片为 P90 与 M249 各一次非空仓换弹。手套与弹匣仍有局部重叠风险，未改手势。[横竖屏](final/active.json)使用 844×390 和 390×844 模拟触控，浏览器每 150 ms 仿真时间截一帧，按 20/3 fps 编码，保留 DOM 操作键。A/B 部署后移动另见 [A](final/plant0.jpg) 和 [B](final/plant1.jpg)。
