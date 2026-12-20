# 破空行动 Beta 6 · 战场听觉

[优化候选 afe97e0](https://github.com/J-Ruan/test1/commit/afe97e0104a4bbba40bc2cdb847e03be380743dc) · [ZIP](https://github.com/J-Ruan/test1/raw/afe97e0104a4bbba40bc2cdb847e03be380743dc/dist/Skybreak.zip) · [HTML](https://github.com/J-Ruan/test1/raw/afe97e0104a4bbba40bc2cdb847e03be380743dc/dist/Skybreak.html) · [4b29385 干净构建](build/clean.txt) · [4b29385 下载核验](build/get2.txt) · [七段带声前后对照](film/)

[声音记录](AUDIO.md) · [设计与事件接入](DESIGN.md) · [复验命令](RETEST.md) · [过门和驾车](film/passage/route.mp4)

## 三分钟试听

建议先调低系统音量。解压后用浏览器打开 Skybreak.html，点橙色「进入游戏」。在设置中分别调整语音、音效与音乐，先用标准动态范围。练习局不计入成长。

1. 前 90 秒进大逃杀，填种子 73，选白昼晴天、16 人练习。按 M 在悬桥集镇南侧道路标记落点，航线接近时按空格，落地后面向卷门按 F。先在室外用 K9 点射，再走进屋里关门、走动、转身。附近有交火时开关门听频谱变化。门口有遗物可低头选箱或 G 切换，B 选择保留主枪。地图中的交火与物资取决于行动轨迹。
2. 后 90 秒进爆破，填种子 41，选十人练习。用 B 打开购买面板并跳过整备，按 4 集合 A、7 跟随。听两侧枪声，转身再判断方向。携带干扰器时进入站区，松开开火、站稳长按 F 三秒。部署完成后再听站点确认。切换开关不会影响 AI 的听觉。若没有遇到对应武器，可在靶场 B 试装或使用下方定点录音。

## 首包

此处为先行试听。对照录音使用 Chromium 双声道 OfflineAudioContext，48 kHz，保留原音量、滤波、压缩和限幅。采用隔离练习脚本，依次布置合法射线并由 AI 的 think9 发射，分段布置不推进弹着。切换到爆破时用真实规则完成部署，省去部分等待。文件没有分段增益处理。

- [原包四秒](old/audio/mix.wav) 和 [首包四秒](first/mix.wav) 按交接脚本，0、0.8、1.6、2.4、3.2 秒为左 AKM、右 AA12、左先双响、右先双响、关音效。旧探针在一次音频暂停内为两个 AI 各推进 0.66 秒模拟，另用相同模拟时刻的录音验证。
- [五枪和爆破](first/route.flac) 与[发声明细](first/route.json)。1.2 秒 K9，2.4 秒 AKM，3.6 秒 AA12，4.8 秒 M24，6 秒 MG3，7.2 秒左右同刻，8.4、9.6、10.8 秒为 5、38、42 米的 AKM，12 和 13.2 秒转入爆破部署和确认。
- [上轮收尾](FIXES.md)。完整回归、声部压力、场景录像、开声成本和最终逐项表随后补交。真人盲听、手机、独显和本地文件协议均不能用受控波形代替。

首包游戏提交 [904a2dd](https://github.com/J-Ruan/test1/commit/904a2dddda5a350fd64c6861c2a90e316d9d3420)，[ZIP](https://github.com/J-Ruan/test1/raw/904a2dddda5a350fd64c6861c2a90e316d9d3420/dist/Skybreak.zip) · [HTML](https://github.com/J-Ruan/test1/raw/904a2dddda5a350fd64c6861c2a90e316d9d3420/dist/Skybreak.html) · [SHA-256](first/SHA256SUMS)。复验使用 `python tests/guard4.py 输出.json`、交接包 mix.py 和 `python tests/listen6.py 输出前缀`。枪声改从实际射击对象进入混音器，旧探针中的 AI 通用 cue 调用列因此为空，另见 route.json 的事件和声部。

首包扩展测量的[楼梯对照](first/rejected-stair.json)失败。垂直射线从台阶下穿过实心楼梯，记录显示 concrete，不能作为开口样本。后续沿楼梯坡向重新布置等长路径。
