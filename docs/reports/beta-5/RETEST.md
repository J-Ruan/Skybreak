# 如何复验 Beta 5

在完整检出的本次 review 上运行，先准备 [开发依赖](../../development/README.md) 及旧档回归所用的两个历史标签。全部浏览器测试在临时档案运行。游戏主样本为 a79515d，静态绘制为 538f08c，最终材质预热为 1143f86。第四轮对照基线从 db843c7 提取，最后一次寻路修订另与 5f68415 比较，当前游戏从 dist 加载。快速校验只读随包记录，不替代重新运行对局。

```bash
set -eu
R=docs/reports/beta-5
D=docs/handoff/beta-5
mkdir -p test-output
T=$(mktemp -d test-output/again5-XXXXXX)
git show db843c7e35faf0baba6c2f1ec8efecb7c388d06a:dist/Skybreak.html >"$T/before.html"
python tests/verify.py
python tests/review5.py
python build.py
git diff --exit-code -- dist
python tests/verify.py
(cd dist && sha256sum -c SHA256SUMS)
python tests/test_file9.py
python "$D/boundary.py" --out "$T/boundary.json" --check
python "$D/sidearm.py" --out "$T/sidearm.json" --check
python tests/closing5.py "$T/close"
python tests/paired5.py "$T/paired" "$T/before.html"
```

按[原方法](../../handoff/beta-5/TESTS.md)第 3 节依次复跑历史脚本与补充回归。原件失败见 [before](before/verify.txt)，独立修复见 [fix](fix/README.md)。旧件 review4.py、summary4.py 绑定历史材料，应在 db843c7 工作树执行。修订包用 review5.py、budget5.py。历史 survey 只认前 40 地标箱，当前用 matrix5 按区域、房间、楼层和点位核对。按 F 的连续输入与逐点设起点的实验分开。

## 版本边界

主样本与脚本输出使用各自真实哈希。旧记录可在 a69cd6c 的独立工作树复核。以下命令从当前工作树核对主样本及渲染前后颜色缓冲。直接执行之后的专项脚本将采集当前版本的新数据，不会改写既有证据。

```bash
git show a79515d1334197b15a7d2b81a7dffe594d262d9a:dist/Skybreak.html >"$T/logic.html"
python tests/clip5.py "$T/pixels" "$T/logic.html"
git show 538f08cfdab88518eee10c7c937612db2ad00f86:dist/Skybreak.html >"$T/render.html"
python tests/programs5.py "$T/prior.json" "$T/render.html" --pixels
python tests/programs5.py "$T/final.json" dist/Skybreak.html --pixels
python tests/records5.py "$R/data" "$T/logic.html" >"$T/archive.md"
cmp "$T/archive.md" "$R/RUNS.md"
```

## 专项脚本

```bash
mkdir -p "$T/data"
python tests/matrix5.py "$T/data/generated"
python tests/survive5.py "$T/data/survive"
python tests/survive5.py "$T/data/extra" --retry
for offset in 1101 1201
do
  python tests/survive5.py "$T/data/repeat-$offset" --pairs "$offset"
done
for offset in 1301 1401
do
  python tests/survive5.py "$T/data/cross-$offset" --crosscheck "$offset"
done
python tests/routes5.py "$T/roads"
cp "$T/roads/routes.json" "$T/data"
python tests/window5.py "$T/data/window.json"
python tests/summary5.py "$T/data"
python tests/records5.py "$T/data" >"$T/RUNS.md"
python tests/map5.py "$T"
python tests/bounds5.py "$T/bounds"
python tests/contact5.py "$T/contact"
python tests/interrupt5.py "$T/decisions.json"
python tests/port5.py "$T/port"
python tests/port5.py "$T/power" --power
python tests/surfaces5.py "$T/views"
python tests/fallback5.py "$T/fallback.json"
python tests/rays5.py "$T/rays.json"
python tests/lifetime5.py "$T/life"
python tests/lifetime5.py "$T/withsound" --audio
python tests/paths5.py "$T/paths" "$T/before.html"
git show 5f68415cd54069e070599b441463516150e84c15:dist/Skybreak.html >"$T/preflight.html"
python tests/paths5.py "$T/paths-final" "$T/preflight.html"
node tests/route_equivalence5.js >"$T/waypoint.json"
```

导出供浏览器和其他 JSON 读取器复核时，使用 `python tests/strict5.py "$T/data" "$T/close/proof.json"`。仅为 JavaScript 未初始化输入、空任务剩余时间等产生的 NaN、Infinity 和 -Infinity 加字符串引号。有限数值、键名、帧数和时间戳保留原文。原件和历史失败样本仍按原始 Python 记录保存。最终包轨迹、规则、边界和影片日志均已执行此转换。

## 性能与录制

在没有其他浏览器采样任务时单独运行。cost5 在同一目录分批写入，禁止覆盖已有样本，超出中位或 P95 预算时自动补第二和第三对。opening 固定三对。budget5 检查 HTML、浏览器、人数、机位、起点与有效帧。群岛三对先在独立副本实跑。其 HTML 和 ZIP 在工作树重新构建后逐字节相同。随后在功能验证结束后跑港区和十人开局各三对。余下五项按 town、bridge、defuse、range、team 顺序和首对门槛运行。每个包使用新浏览器，复跑按下列顺序指定。实际墙钟时间取决于设备与后台负载。

```bash
python tests/cost5.py "$T/before.html" dist/Skybreak.html "$T/cost" --confirm royale
python tests/cost5.py "$T/before.html" dist/Skybreak.html "$T/cost" --confirm raid opening
python tests/cost5.py "$T/before.html" dist/Skybreak.html "$T/cost" town bridge defuse range team
python tests/budget5.py "$T/before.html" dist/Skybreak.html "$T/cost" >"$T/COST.md"
python tests/film5.py "$T/film" "$T/before.html"
python tests/details5.py "$T/details" "$T/before.html"
python tests/transit5.py "$T/transit"
```

如需重编前后对照，在临时工作树执行 `python tests/encode5.py "$T/film" "$T/details" "$T/encode"`。该脚本会在所在项目的报告目录写入成片和时间线。检查字体、ffprobe 片长和帧数，不用重新编码替换实测帧。另运行 `python tests/test_file9.py --local` 独立检查文件协议。受限机器上的实际报错见 [直开记录](data/warm/local.txt)。
