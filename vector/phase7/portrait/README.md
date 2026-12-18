# 近景检查 · 测试 6 与测试 7

使用同一个 Three.js 机库、同一套干员骨骼和原始头部资产。相机、姿态采样时间、视口 1600 × 900 与高清档位由 [test_portraits.py](../../test_portraits.py) 固定。下面两列都是对应版本运行中的画面。点击图片可查看原始尺寸。

| 检查项 | 测试 6 | 测试 7 |
|---|---|---|
| 幽灵 · 发际线与眼神光 | [![旧幽灵](../../phase6/portrait/role1.jpg)](../../phase6/portrait/role1.jpg) | [![新幽灵](role1.jpg)](role1.jpg) |
| 白鸮 · 眼前发片边缘 | [![旧白鸮](../../phase6/portrait/role2.jpg)](../../phase6/portrait/role2.jpg) | [![新白鸮](role2.jpg)](role2.jpg) |
| 机械师 · 耳机、麦杆与面颊 | [![旧机械师](../../phase6/portrait/role6.jpg)](../../phase6/portrait/role6.jpg) | [![新机械师](role6.jpg)](role6.jpg) |

发片边缘使用连续透明度，保留原来的发丝细节。眼睛增加第二个微小反光点，耳机内缘附近的皮肤补了柔和阴影。原模型的轮廓和额前斜刘海仍能看出发片结构。测试覆盖抬枪、转身、眨眼和握点，无法排除任意角度下的细小穿插。

[雷霆](role0.jpg) · [幽灵](role1.jpg) · [白鸮](role2.jpg) · [堡垒](role3.jpg) · [火山](role4.jpg) · [夜刃](role5.jpg) · [机械师](role6.jpg) · [猎鹰](role7.jpg)

[眨眼](blink.jpg) · [抬枪](inspect.jpg) · [无人机背架](drone.jpg) · [背部](frame.jpg) · [横屏近看](touch844.jpg) · [竖屏近看](touch390.jpg) · [低画质全身](../base390.jpg)

[满级外观验收图](../insignia.jpg) 使用独立浏览器中的合成满级档，验证实机显示、姿态与武器涂装。正式空白档从 Lv.1 开始。[检视与涂装测试](../../test_honors7.py) 对每把主武器两侧铭牌中心发射检测射线，并在四种抬枪姿态下测量手腕到握点距离。
