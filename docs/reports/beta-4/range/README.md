# B3-22 · 靶场修订

[旧 Tab](../../../handoff/beta-4/baseline/range-tab.jpg) → [修订 Tab](tab.jpg) · [旧版复跑](../before/range.json) · [修订五例](range.json) · [附加样本](lab.json) · [射击守恒](shooting.json) · [包指纹](SHA256SUMS)

三组旧版实验与交接包逐字节相同。修订只改 range.js。按发射瞬间分组，每颗命中弹丸只记一次，穿双靶记两个点。先记接触，有损血时将本发从全吸收转为有效。在途无接触不计入命中率分母，已接触显示当前均值，待所有弹丸落定才可保存。总图和分图分别截取最近 160 和 80 点。

五组损血 0、0、1、2、4。首组胸部吸收 2，首发偏移 11.7 cm。额外受控 17 m 薄木混合九丸有三个接触，损血 2、1、0，只记一发有效。另验首发真空枪、100 m 在途、双靶、170 发累计和两份对照隔离。根目录运行 `python tests/lab4.py test-output/lab`，另按任务书运行 range_check.py 与第三轮 probe.py。截图为 Chromium 软件渲染，窄屏用视口模拟。
