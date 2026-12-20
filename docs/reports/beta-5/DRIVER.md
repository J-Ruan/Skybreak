# 首次绘制与动态缓冲专项复测

**未合入试玩包。** 群岛的三对 P95 增幅中位为 +10.93%，超过 10% 上限。十人开局为 −5.57%，在预算内。动态顶点写入量虽有下降，群岛增量调用次数上升，慢帧也没有稳定消失。保留 [266d64e 下载包与原验收](https://github.com/J-Ruan/test1/tree/c4f596d25cebed7aab8479fbff46276d5b410c08/docs/reports/beta-5)，[B5-69](checklist.csv) 仍计失败。此处六对计时独立于该包的 18 对主矩阵和 3 对额外爆破。本实验只跑两个场景，不计入正式八场景通过数。

[复核程序](../../../tests/drivercheck5.py) · [隔离副本差异](data/driver/trial.diff.txt) · [下载包计时](COST.md) · [原始数据](data/driver)

这一组独立实验使用 266d64e 的源码，在隔离副本里提前提交群岛的弹着和灯具材质，随后恢复原视口、实例数并执行正常清屏。另将接触阴影和弹着特效的顶点更新限制在本次绘制实际使用的范围。首帧成本一并记录。未更改武器、人物、人数、AI、取景、材质、视距与时限。

原始 HTML 为 ae4f46ae5f4f18f435fe5d2adf84313d144367de820e06bdf6b135807d6b758b ，已提交的试玩包为 7df8138ba20c4332a9e4d2c2e4f6d32e9f60d8d0b18d0fa0139e0fa3fc8400e4 ，本次试验 HTML 为 1f04071c4e65710b787c26478204dc5d104d5cc04855fe5245f610bb546feb0f 。三个版本按 SHA-256 区分。

## 画面与写入量

[实际上传追踪](../../../tests/active5.py) 在计时之外执行。每组从首帧开始，读回 480 × 270 的完整 WebGL 颜色缓冲。另绘的 HUD 和声音不在此项。每行依次为顶点增量上传字节数、上传次数、绘制、三角形、游戏时间、发数、存活和颜色缓冲 SHA-256。只拦截 ARRAY_BUFFER 的 bufferSubData，区别于[静态索引](STREAM.md)。

|场景|试玩包字节|实验字节|减少|首帧绘制次数|画面与战况一致|
|---|---:|---:|---:|---:|---:|
|[32 人群岛](data/driver/active/royale.json)|28,443,896|27,197,224|4.38%|78 → 83|150 / 150|
|[十人开局](data/driver/active/opening.json)|10,646,624|2,193,352|79.40%|204 → 204|150 / 150|

群岛[着色程序追踪](data/driver/state.json) 首帧即提交 22 个程序，全程计数为 22。后 149 帧以及十人开局全程，绘制与三角形数也和试玩包相等。

原先要求传输字节与增量调用次数均不增加。[群岛首次运行](data/driver/initial.txt)未满足，调用由 1500 增至 1516。首帧预先分配了部分原本稍后才分配的缓冲，后续对已分配缓冲的写入计入增量更新。保留此项失败，另行采集十人开局，游戏和计时脚本未变。见[补采记录](data/driver/additional.txt)。复验时脚本保留相同判据，打印结果以便继续采集第二场。

## 与原版重新配对

使用同机 Chromium 和 SwiftShader，固定四个逻辑核，低档 480 × 270。每轮预热 30 帧，统计后 120 帧。旧件仍是 db843c7。[顺序](data/driver/order.txt)为旧新、新旧、旧新。[CPU 计数](data/driver/cpu.txt)涵盖整个容器。表内单位均为毫秒。

|场景|旧中位|新中位|增幅|旧 P95|新 P95|增幅|新首帧|新最慢有效帧|
|---|---:|---:|---:|---:|---:|---:|---:|---:|
|[32 人群岛 0](data/driver/cost/royale-0.json)|62.00|63.45|+2.34%|75.6|100.0|+32.28%|2290.0|567.6|
|[32 人群岛 1](data/driver/cost/royale-1.json)|64.30|62.05|-3.50%|91.7|97.1|+5.89%|1786.0|120.4|
|[32 人群岛 2](data/driver/cost/royale-2.json)|60.65|64.30|+6.02%|91.5|101.5|+10.93%|2058.1|149.6|
|32 人群岛 增幅中位|—|—|+2.34%|—|—|+10.93%|—|超限|
|[十人开局 0](data/driver/cost/opening-0.json)|132.35|127.35|-3.78%|221.8|157.2|-29.13%|2292.1|259.7|
|[十人开局 1](data/driver/cost/opening-1.json)|127.10|123.95|-2.48%|157.9|149.1|-5.57%|2392.8|211.0|
|[十人开局 2](data/driver/cost/opening-2.json)|135.10|218.45|+61.70%|263.2|335.0|+27.28%|2441.5|565.7|
|十人开局 增幅中位|—|—|-2.48%|—|—|-5.57%|—|达标|

十人开局的第三对，原版中位数为 135.10 ms，实验版为 218.45 ms，P95 从 263.2 ms 升至 335.0 ms。三对增幅的中位值达标，不能由此推断稳定提速。

## 群岛的重复慢帧

以下是预热结束后按 1 起算的帧耗中位。对应两个批次的第 26、50、72 帧，不是超限判据。第 26、72 帧曾观察到首用着色程序，第 50 帧尚未确定原因。两个批次处于不同时间段，驱动及调度变化无法排除。

|版本|第一帧含预热|预热 30 帧合计|有效帧 26|有效帧 50|有效帧 72|
|---|---:|---:|---:|---:|---:|
|266d64e|2010.3|4347.4|104.6|94.2|87.8|
|实验|2058.1|4517.8|78.0|107.6|98.4|

快速连续开火时，实验版群岛第 0 对的第 50 个有效帧为 567.6 ms，其中模拟 16.8 ms，绘制至读回 550.8 ms。观察到同一位置第 49 帧到第 50 帧的绘制次数从 29 减至 28，三角形数由 36,539 减至 36,037。这个峰值没有对应的新着色程序。无法仅凭同步读回数据区分驱动、浏览器和主机调度的耗时。后续在独显上应采集 GPU 时间戳和主线程跟踪，再决定是否值得在首帧增加绘制。

## 复现

只核对归档时运行 `python tests/drivercheck5.py`。它会在临时目录还原实验 HTML，校验脚本记录和 300 帧指纹并重算增幅。复核记录成功不表示性能合格。需要重新计时时采用下面的完整步骤。

在本评审工作树根目录运行以下命令。补丁只应用到 test-output 的临时副本。使用相同版本的 Chromium、SwiftShader 和 CPU 配额。校验独立副本构建后的哈希再计时。

```bash
set -eu
D=docs/reports/beta-5/data/driver
mkdir -p test-output
T=$(mktemp -d test-output/driver5-XXXXXX)
git archive 266d64e build.py src assets dist | tar -x -C "$T"
git show db843c7:dist/Skybreak.html > "$T/base.html"
mv "$T/dist/Skybreak.html" "$T/control.html"
patch --quiet -p1 -d "$T" < "$D/trial.diff.txt"
(cd "$T" && python build.py && sha256sum dist/Skybreak.html)
python tests/programs5.py "$T/programs.json" "$T/dist/Skybreak.html" --pixels
python tests/active5.py "$T/traffic" "$T/control.html" "$T/dist/Skybreak.html" royale opening
taskset -c 0-3 python tests/cost5.py "$T/base.html" "$T/dist/Skybreak.html" "$T/cost" --confirm royale opening
python tests/budget5.py "$T/base.html" "$T/dist/Skybreak.html" "$T/cost"
```
