# 驾车时的计时、小地图和按键

[评审页](../README.md) · [修正的游戏提交](https://github.com/J-Ruan/test1/commit/395748d90ad9a26ba9a3ebc52d17bee7eeed69b7) · [受控录像](states.mp4) · [修前录像](../film/states/states.mp4) · [测试脚本](../../../../tests/drive7.py)

在初次静音分段录制的第 5 秒发现「离车」压着缩圈倒计时，「地图」遮住雷达。大屏左手预设还有地图键与暂停键的边缘命中冲突。保留原图和缩小范围过程。下列横屏图均取 844×390，使用 Chromium 156 的触控模拟、流畅、种子 41、16 人大逃杀，在同一车位进入驾驶。

|2389280 初次采集|首次修正仍遮挡|395748d 复验|
|---|---|---|
|![原布局](../deep/state/drive.jpg)|![中间布局](attempt.jpg)|![修正](drive.jpg)|

仅改触控驾驶时的 CSS。把驾驶的暂停、地图和离车集中到右侧，保留底部方向与油门。解除横屏旧指令栏的宽度限制，窄于 360 CSS px 时将暂停下移。小地图、计时和圈向提示沿用原位。下车恢复步行布局。

[重建](rebuild.txt)重新导出 git 中的构建输入、执行 build.py、verify.py 及校验清单。对 2389280 的 HTML 只替换一份内联 briefing.css，结果与 395748d 的 HTML 逐字节相同。脚本、图像、声音和存档逻辑未改。首次改 CSS 后在更新指纹前运行 verify 得到 `Digest mismatch: Skybreak.html`，重新生成指纹并独立重建后通过。

## 同一测试覆盖三版

320×568、360×800、390×844、568×320、844×390、768×1024、1280×720、1366×768、1920×1080。右手默认边距，左手模拟左 10、右 12、上 18、下 12 px 安全区。每种尺寸两次，检查各可见按钮与绘制仪表是否相交、是否在安全区内且宽高至少 44，以及中心和距四边 3 px 处共五点的浏览器命中。结果包括每次旋转后位置与真实 CSS 像素大小。每版末尾实际触控离车一次，均返回步行且无持有触点。未模拟实体设备传感器和触摸延迟。

|版本与原始数据|出现异常的布局|漏点|观察|
|---|---:|---:|---|
|[原件 2389280](car-old/matrix.json)|18 / 18|4 / 900|[原始失败](car-old.txt)|
|[首次修改 76622f5，HTML 指纹前缀](car-new/matrix.json)|6 / 18|0 / 900|[320 宽暂停仍碰计时，短横屏地图仍碰雷达](car-new.txt)|
|[395748d](car-final/matrix.json)|0 / 18|0 / 900|[180 个按钮实例](car-matrix.txt) · [320 左手](car-final/320-left.jpg) · [568 右手](car-final/568-right.jpg)|

[脚本退出码](car-checks.status) · [六种警告冲突](car-priority.json) · [左右手各 20 次三指](car-fingers/inputs.json) · [十个状态](cases.json) · [ZIP 断网冷启、跳伞、退出及刷新](car-offline.txt) · [本地协议原错](car-local.txt)

[前一版报告推送](pushF.txt) · [前一版包、源码、旧录像回读](getF.txt) · [驾驶修订推送](pushG.txt) · [修订包、源样式和脚本回读](getG.txt)

## 复验

使用评审工作树和新的输出目录。第一条测试对旧版会报告失败并返回 1。临时中间布局未单独发布。两段录像均是静音固定时钟，实际状态从第 0 秒至第 9 秒每秒一段，详见 [录像索引](../film/)。

```sh
T=$(mktemp -d)
git show 2389280:dist/Skybreak.html > "$T/old.html"
python tests/drive7.py "$T/before" "$T/old.html" || echo "recorded previous exit $?"
python tests/drive7.py "$T/after"
python tests/state7.py "$T/driver" --film
python docs/handoff/beta-7/priority.py "$T/priority.json" --check
python tests/fingers7.py "$T/controls"
python tests/test_file9.py
python tests/test_file9.py --local
```

同包雨战补测在其他测试结束后串行执行。用 [下载件](getG.txt) 与工作树文件先做字节比较。结果单列在 [性能报告](../performance.md)。

```sh
export OPENBLAS_NUM_THREADS=1
G=dist/Skybreak.html
taskset -c 0-3 python tests/cost6.py "$G" "$G" "$T/rain-final" --switch --confirm raid
python tests/pairs6.py "$G" "$G" "$T/rain-final"
```
