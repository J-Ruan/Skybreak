# 同路径前后实录

[操作时间表](marks.csv) · [音视频流](streams.json) · [含失败的退出码](status) · [静音复现](../../../../tests/warning7r.py) · [原生录屏](../../../../tests/live7r.py) · [点击追踪](../../../../tests/swipe7r.py)

修前为评审下载的 395748d。修后为 39487e0。浏览器模拟触控，未使用外部游戏素材或宣传画面。点击表格打开录像，GitHub 不提供内嵌预览时可从文件页下载。

|场景|修前|修后|建议查看的时点|
|---|---|---|---|
|844×390 爆破 A 站|[静音](before-warning/warning.mp4)|[静音](after-warning/warning.mp4)|约 0.50 秒警告出现，1.20 秒取消，2.00 秒重新按下，2.30 秒松开|
|844×390 编辑和靶场|[有声](before-bottom/aligned.mp4)|[有声](after-bottom/aligned.mp4)|修前约 32、42 秒，修后约 40、52 秒，检查开火与换弹读数|
|568×320 经典五波|[有声](before-retap/aligned.mp4)|[有声](after-retap/aligned.mp4)|修前约 15、24、33 秒，修后约 14、19 秒，选定后看到的第一屏和点击结果|
|修订版不同局面|[固定现场](../ui/state/states.mp4)|[原生一次直接开局](after-classic/aligned.mp4)|状态布置看 [cases.json](../ui/state/cases.json)，直接开局看 [mapped.json](after-classic/mapped.json)|

## 静音爆破

布置倒计时剩 5.55 秒的十人现场。浏览器真实触摸事件，固定时钟每 100 ms 采一帧完整画面，10 fps，未配音。与交接静帧的 4.95 秒初态分列。原件触发警告重叠断言，[原指针](before-warning/events.json) 与 [修后指针](after-warning/events.json) 可对照。修后跨越五秒时移动、转向、开火三指保持。取消后射击数停在 8，再次开火后为 11，松开后不再增长。

## 实时录制

靶场与小横屏走原封面及原生循环。Chromium 合成器记录实际画面，保留帧时刻、操作、状态与错误。主输出总线并联采集 48 kHz 双声道，保存未经归一化的 FLAC，按 [timeline7](../../../../tests/timeline7.py) 映射录制时钟，视频用 H.264 和 AAC。时间为动作后的观测点近似值。云端软件渲染下会卡顿。没有用视频帧数估算设备帧率。

- [旧件经典首次超时](before-classic.txt) 持续等待 90 秒，未生成完整视频。保留[实录时序](before-classic/live.json)与[按钮抬高](before-classic/00120.jpg)、[回弹](before-classic/00133.jpg)、[仍在基地](before-classic/00440.jpg)的原帧。补录追加捕获阶段监听，保留重试。旧件第一次按下与松开均指向 start，滚动从 110 变成 50，按钮上沿从约 173.56 移到 233.56，click 落在 lower，难度从 1 变为 0。第二次点击才开局。[修前事件](before-retap/live.json) · [修后事件](after-retap/live.json)。本版滚动保持 0，按钮上沿 234，点击一次开局，未触发难度操作。
- 靶场两边各点射一次，弹量 50、49、49、取匣时 0、装填后 50。原件弹量行与 fire 相交，修后无相交。修订版重开后另录了从中心拖动、撤销和取消。[原件读数](before-bottom/live.json) · [本版读数](after-bottom/live.json) · [原件无损](before-bottom/tap.flac) · [本版无损](after-bottom/tap.flac)。
