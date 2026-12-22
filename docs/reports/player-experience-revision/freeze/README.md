# 冻结条件

[冻结提交](game) · [构建](build.txt) · [发布工件](../../../../dist/SHA256SUMS) · [原响应表复算](comparison.txt) · [历史索引](prior.txt)

在 11b3e82 提交后对比 src、assets、build.py 及 dist，使用从固定游戏提交 2ce317c 下载的原件作图像对照。以下为预检，不替代正式串行采样。OLD 指向该原件，R 为本次专项报告根目录，以下从仓库根执行，复测时改用空输出目录。

```sh
python tests/verify.py
python tests/revision_metrics.py --historical
python -B docs/handoff/player-experience-revision/probe.py dist/Skybreak.html "$R/freeze/probe"
python -B tests/revision_bay.py "$OLD" dist/Skybreak.html "$R/freeze/bay"
```
