# 从封面到战斗的实录

|内容|受审 39487e0|候选 2b9e511|
|---|---|---|
|经典五波有声连续实录|[MP4](extra/before/aligned.mp4) · [总线 FLAC](extra/before/tap.flac)|[MP4](extra/after/aligned.mp4) · [总线 FLAC](extra/after/tap.flac)|
|页面动作与画面时间|[游戏日志](extra/before/live.json) · [时间码](extra/before/mapped.json)|[游戏日志](extra/after/live.json) · [时间码](extra/after/mapped.json)|
|静音爆破固定步进|[MP4](extra/before-warning/warning.mp4) · [事件](extra/before-warning/events.json)|[MP4](extra/after-warning/warning.mp4) · [事件](extra/after-warning/events.json)|
|同一取景的雷达|![圆心原位置](stills/before-00148.jpg)|![新位置](stills/after-00156.jpg)|
|点圆心|![原件误暂停](stills/before-00147.jpg)|![继续战斗](stills/after-00156.jpg)|

## 看哪一段

时间为游戏状态采样在成片中的近似秒数。受浏览器合成帧率及记录间隔影响，动作可能先出现在前几帧。

|操作|原件秒|候选秒|
|---|---:|---:|
|实时基地|9.9|9.6|
|布局改左手、调透明度|18.3–19.3|16.4–19.7|
|经典步行|38.7|36.9|
|触摸实际圆心|40.4，进入暂停，需继续|38.8，保持战斗|
|打开及收起更多|46.4–51.0|45.0–49.6|
|单发、换弹、主动暂停|54.2、60.1、64.6|51.7、57.7、62.1|

原版点一次旧透明度控件，新版选择全部 37%、[开火 55%](stills/after-00099.jpg)、[互动 0%](stills/after-00100.jpg)。两边按当帧实际雷达中心触摸，原位置约为 (49.14, 47.88)，新版约为 (787.28, 38.76)。中心都未发射或展开更多。原版触发暂停，新版保持 play。静音片按游戏内 10 Hz 步进播放 28 帧，检查按住三指、移动射击、字幕热区、取消和再次按下，原片本身无声。

[候选爆破准备、热身、再练和返厅](extra/repeat/aligned.mp4) · [原声](extra/repeat/tap.flac) · [现场日志](extra/repeat/live.json) · [映射](extra/repeat/mapped.json)。24.9 秒热身，39.2 秒练习，42.3 秒回准备，44.3 秒再次练习，49.4 秒返厅。

## 实录环境

[录制](../../../tests/live7f.py)使用 Chromium 844×390 的实时动画循环，记录浏览器连续提供的合成帧与同场 AudioContext 立体声总线。原件 277 帧，新版 228 帧，再练 194 帧。保留原输出采样率 48 kHz 的 FLAC，总线起声前的封面静默包含在成片中。按[同场时钟标记](../../../tests/timeline7.py)映射画面呈现时间，H.264 以 20 fps 封装并保留长帧，音轨 AAC。未添加音乐、旁白、补帧或后期音效。浏览器可能漏抓画面，合成录制与软件渲染会降低流畅度，不能用成片帧率替代性能测试。

拍摄中使用自动触屏。静音警告采用[受控脚本](../../../tests/warning7r.py)，与原生循环的三段实录分开。单帧为浏览器原始帧文件，外放和耳机实听未测。[解码与内容核对](analysis/media.txt)。
