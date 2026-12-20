# 七段对照 · 戴耳机时先调低音量

|版本|有声录像|无损双声道|逐帧及事件|
|---|---|---|---|
|Beta 5 实际下载版 987162c|[改前](before/before.mp4)|[FLAC](before/master.flac)|[帧表](before/master.json)|
|Beta 6 优化候选 afe97e0|[本次重录](final/final.mp4)|[FLAC](final/master.flac)|[帧表和声部](final/master.json)|
|Beta 6 早期完整候选 4b29385|[改后](after/after.mp4)|[FLAC](after/master.flac)|[帧表和声部](after/master.json)|

|开始秒|画面、可听点及边界|改前|改后|
|---|---|---|---|
|0.00|开始瞄准，0.64 秒两个 AI 同时开火。新包事件 2 为左 AKM，3 为右 AA12，命中多丸仍只有一次枪口。玩家很快阵亡转观战|[6](before/0006.jpg)|[6](after/0006.jpg)|
|1.84|AI 接收空主枪遗物，2.32 秒首发 K9。保留真实受击和死亡|[28](before/0028.jpg)|[28](after/0028.jpg)|
|3.60|遗物在门前，4.00、4.32 秒各按一次 F。旧包未打开，改后门先开再关。随后顶着闭门走|[51](before/0051.jpg) / [58](before/0058.jpg)|[51](after/0051.jpg) / [58](after/0058.jpg)|
|6.32|独立楼梯起点，连续步行从 0 至 4 米。与上一段之间重置了起点|[105](before/0105.jpg)|[105](after/0105.jpg)|
|9.20|雨量 0.9，登车、加速、10.48 秒切视角、手刹|[140](before/0140.jpg)|[140](after/0140.jpg)|
|12.24|爆破，12.48 秒开始长按 F，15.44 秒判定 A 站部署成功|[202](before/0202.jpg)|[202](after/0202.jpg)|
|17.20|黑潮港雨战撤离，17.76 秒启动接应，25.68 秒成功结算|[300](before/0300.jpg) / [结算](before/result.jpg)|[300](after/0300.jpg) / [结算](after/result.jpg)|

表内「改后」逐帧图为 4b29385。优化后重新录制同一脚本，341 张 JPEG 及结算截图与 4b29385 逐字节相同，全部声音事件和声部记录相同，帧表保留所有原字段并增加滑移和视角。原始浮点峰值 0.68332。[最新轨道核验](final/streams.json) · [最新实机图](final/)。

## 采集边界

使用 [film6.py](../../../../tests/film6.py) 调用原离线 HTML，匿名练习。以相同脚本切换七个短场景，每段内部连续记录。脚本布置初始位置、武器、伤亡与参战者，部分场景仅保留三名角色。开火由 AI 决策，交互、步行、登车、部署及撤离走游戏输入和结算。这里不测满员帧耗。改前版本没有新审计接口，其帧表中没有声部条目。时间为帧首，声部按浏览器音频时钟另记。相同布置不保证不同版本每个弹着点相同。

Chromium 软件 WebGL，流畅档，640 × 360。每帧 8 次 10 ms，合成游戏原画布与 HUD，菜单和结算 DOM 另附截图。帧率 12.5，341 帧共 27.28 秒。原混音图接 OfflineAudioContext，音效与新包语音 0.85，背景音乐 0。无配音、无响度归一化。48 kHz 立体声 FLAC 为主证，MP4 为 H.264 / AAC 审片副本。[改前轨道](before/streams.json)和[改后轨道](after/streams.json)均核对时长。两版 PCM 浮点峰值 0.641、0.683。另有正常 AudioContext 的实时主输出记录。此处不能推断真实机器 FPS、扬声器或端到端延迟。

复现时从仓库根目录运行以下命令，输出目录须为空。

```sh
git show 987162c:dist/Skybreak.html > /tmp/b5.html
python tests/film6.py test-output/new-film /tmp/b5.html both
```

## afe97e0 连续进屋和晴雨驾驶

[有声视频](passage/route.mp4) · [无损双声道](passage/master.flac) · [帧表与事件](passage/master.json) · [轨道](passage/streams.json)

144 帧共 11.52 秒，采集条件同上。0 至 5.44 秒是一次连续操作，0.48 秒面对遗物按 F 开门，2 秒和 4.08 秒分别用 K9 射击，途中进屋转身，3.60 秒关门。5.44 秒和 8.48 秒分别重置为晴天与雨量 0.9 的驾车场景，6.72 秒和 9.76 秒切换视角，随后手刹。

`python tests/film6.py test-output/passage /tmp/b5.html after passage sun drive`
