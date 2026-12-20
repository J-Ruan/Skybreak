# 开关声超支的两个隔离实验

**两件均未合入下载版。** 采用同一台机器、同一声音脚本、相同的 30 + 120 帧，先后单独执行。以 afe97e0 为基底，各自的关声和开声均使用本行的同一个 HTML，记录不同进程的三对增幅中位。两份补丁互相独立。每份都已在独立源码副本从根目录 build.py 重新构建，输出与测量件逐字节相同，见 [指纹与构建](proof.txt)。

|版本|集镇 P50 / P95|港区雨战 P50 / P95|跟踪文件|
|---|---:|---:|---|
|实际下载 afe97e0|+12.29% / +27.31%|+6.27% / +49.17%|[正式测量](../cost/switch.summary)|
|[sweep](sweep.patch)|+3.76% / +25.60%|+3.87% / −2.53%|[记录](sweep/) · [复算](sweep.summary)|
|[shared](shared.patch)|+9.31% / +3.34%|+6.63% / +20.99%|[记录](shared/) · [复算](shared.summary)|

- 浏览器在同一任务批量推进多帧时，部分音源已经播放完毕，主线程可能还没收到 ended。第一件用音频时钟、缓冲长度和实际播放倍率推算结束时间，再留两个 128 帧量子。在接纳新声音或刷新路径前清理已到期对象。新逻辑不能用模拟时钟判断一个仍在播放的源。该件港区中位数达标，集镇 P95 超标。
- 第二件包含第一件，另外让同一事件的相同声像、亮度和空间增益层共用滤波和声像。每个源有独立时间、音量系数与抢占级别。最后一层结束才断开公共通路。集镇 P50 超出，港区两项均超出。先缩放再滤波和分别滤波再求和，遇到动态参数和被抢占时还需检查衔接波形。
- 这两件只验证工程假设，均未做全部音质及跨设备回归。采样之间调度波动较大，不能把差值完全归因于单项改动，不能合并两份实验各自较好的分位数。后续建议在实体独显上分开抓音频渲染线程、主线程、GPU 等待与 GC，并在相同场景比较原生逐帧和同步读回两种驱动。

从评审仓库根目录用全新临时目录复验。预算超出时 pairs6 退出码为 1。

```sh
set -eu
base="$PWD"
out=$(mktemp -d)
for name in sweep shared
do
  mkdir "$out/$name"
  git archive afe97e0 src assets build.py | tar -x -C "$out/$name"
  git -C "$out/$name" apply "$base/docs/reports/beta-6/experiments/$name.patch"
  (cd "$out/$name" && python build.py)
  h="$out/$name/dist/Skybreak.html"
  taskset -c 0-3 python tests/cost6.py "$h" "$h" "$out/frames-$name" --confirm --switch town raid
  python tests/pairs6.py "$h" "$h" "$out/frames-$name" || echo "复算返回非零 $name"
done
```
