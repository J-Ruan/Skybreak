# 射击反馈审片

**左侧为整理后的 Beta 2，右侧为 Beta 3 修订包。** 两侧均为流畅档，固定种子 41，关闭辅助与晃动，保持 HUD。右侧使用新加的靶场选项隐藏伤害数字。

[下载 AKM 对照 · 3.80 秒](https://github.com/J-Ruan/test1/raw/refs/heads/review/docs/reports/beta-3/film/akm.mp4) · [下载三枪与受击对照 · 6.15 秒](https://github.com/J-Ruan/test1/raw/refs/heads/review/docs/reports/beta-3/film/arsenal.mp4)

| 短片 | 时间（秒） | 检查点 |
| --- | --- | --- |
| AKM | 0–2 | 右移、反向、停稳、开镜，按住 J 连发三枪并松开 |
| AKM | 2–2.90 / 2.90–3.80 | 同距木板 23 HP，钢板 0 HP |
| 三枪 | 0–1.25 / 1.25–2.85 | P90 对防具靶连射，M249 持续射击，观察吸收与击杀 |
| 三枪 | 2.85–4.55 | M24 单发，退镜观察栓动 |
| 三枪 | 4.55–6.15 | **受控复现**。调用游戏受击和坠落函数，间隔 700 ms。两版均 100 → 95 → 75 HP |

各测试段内连续录制，换枪、掩体或目标时切段重置。脚本用训练靶场、键盘输入与瞄准控制，按 10 ms 步进，每 50 ms 抓一帧 WebGL 与 HUD。标题位于画面外。两段均为 1280 × 394、20 帧/秒、H.264 + AAC。音轨来自右侧游戏自身音效图，使用 OfflineAudioContext 按同一模拟时钟离线混音，未接入话筒或外部素材。音轨不用于评价设备音频延迟。固定时间步不代表渲染速度。

[原版记录](film/before.json) · [修订版记录](film/after.json) · [录制脚本](../../../tests/feedback_media.py) · [并排编码](../../../tests/feedback_encode.py)

199 对画面的开镜进度、累计发数、余弹、命中发数、累计损血、玩家生命和剩余俯仰回正量逐帧一致。events 为时间和音效或材质名。两段事件共用同一时间轴，第二段从 3.80 秒起算。

| 核对点 | Beta 2 | Beta 3 |
| --- | --- | --- |
| 点射 | ![旧点射](images/before-025.jpg) | ![新点射](images/after-025.jpg) |
| 木板 | ![旧木板](images/before-049.jpg) | ![新木板](images/after-049.jpg) |
| 钢板 | ![旧钢板](images/before-067.jpg) | ![新钢板](images/after-067.jpg) |
| 右侧中弹 | ![旧中弹](images/before-172.jpg) | ![新中弹](images/after-172.jpg) |
| 随后坠落 | ![旧误报](images/before-187.jpg) | ![新坠落](images/after-187.jpg) |
| P90 取匣 | ![旧 P90](images/before-0.jpg) | ![新 P90](images/after-0.jpg) |
| M249 取匣 | ![旧 M249](images/before-4.jpg) | ![新 M249](images/after-4.jpg) |

## 材质与目标

| 钢板 | 薄木 | 织物 |
| --- | --- | --- |
| ![钢](images/steel.jpg) | ![木](images/wood.jpg) | ![织物](images/cloth.jpg) |
| 室内夜间混凝土 | 雨天甲板 | 玻璃破碎 |
| ![暗室](images/concrete.jpg) | ![雨天](images/deck.jpg) | ![玻璃](images/glass.jpg) |
| 吸收 | 破甲 | 弱点击杀 |
| ![吸收](images/armor.jpg) | ![破甲](images/break.jpg) | ![击杀](images/kill.jpg) |

[低血量](images/low.jpg) · [单独弱点](images/weak.jpg) · [室外夜景](images/night.jpg) · [横屏触控](images/touch-844.jpg) · [竖屏触控](images/touch-390.jpg) · [材质接触记录](data/gallery.txt)

## 靶场报告

![靶场分组对照](images/report.jpg)
