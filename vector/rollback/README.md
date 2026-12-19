# Beta 2 经典换弹复验

[下载 ZIP](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/Skybreak.zip) · [下载 HTML](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/Skybreak.html) · [SHA-256](SHA256SUMS)

本次基于 [Beta 2 收尾版](https://github.com/J-Ruan/test1/commit/3b5ff033a76db7648e5a9b443634c8991467f115)，换弹参考 [Beta 1.5](https://github.com/J-Ruan/test1/commit/d641b7247828a8c7834f0b44cebdcfe50d960e12)。保留新枪模，移除逐枪编排的手指动作、翻盖和额外的转腕。第一人称沿用旧手套和腕部原点，持枪与换弹之间不切模型。第三人称沿用旧版取匣与离匣曲线，按现有枪模对齐弹匣座，P90 从顶部退出。

## [靶场换弹实录 · 49.8 秒](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/rollback/range/reload.mp4)

[游戏提交 2237572](https://github.com/J-Ruan/test1/commit/22375721da0e7f1d73ac839111668ab44514f7dd) · [逐帧记录](range/takes.json) · [录制日志](logs/film.log) · [校验结果](logs/verify.log)

离线 Chromium 打开发布 HTML，在靶场逐枪设置空仓，由游戏自动开始换弹。第 5 帧按 R 时动作已经开始。每把枪从第一个采样帧连续录到完成后，枪与枪之间切换。640 × 360 流畅档，WebGL 与 HUD 合成，无声，每帧推进 5 次 10 毫秒的模拟，按 20 帧每秒编码。视频用于观察动作，不能用来估计设备帧率。

视频已完整解码 996 帧。各段记录的枪号、帧数、进度、弹量和待上膛状态通过检查，空仓换弹在 62% 装匣，87% 完成上膛。帧号从 0 开始。

| 枪械 | 起点（秒） | 帧号 | 实机截图 |
| --- | ---: | ---: | --- |
| AKM | 0.00 | 0–54 | [起始](range/02-ready.jpg) · [取匣](range/02-reload.jpg) |
| P90 | 2.75 | 55–115 | [起始](range/00-ready.jpg) · [取匣](range/00-reload.jpg) |
| M249 | 5.80 | 116–212 | [起始](range/04-ready.jpg) · [取匣](range/04-reload.jpg) |
| M24 | 10.65 | 213–274 | [起始](range/10-ready.jpg) · [取匣](range/10-reload.jpg) |
| K9 | 13.75 | 275–310 | [起始](range/14-ready.jpg) · [取匣](range/14-reload.jpg) |
| AUG | 15.55 | 311–359 | [起始](range/01-ready.jpg) · [取匣](range/01-reload.jpg) |
| SCAR-L | 18.00 | 360–406 | [起始](range/03-ready.jpg) · [取匣](range/03-reload.jpg) |
| ARX | 20.35 | 407–457 | [起始](range/05-ready.jpg) · [取匣](range/05-reload.jpg) |
| ACE32 | 22.90 | 458–509 | [起始](range/06-ready.jpg) · [取匣](range/06-reload.jpg) |
| AA12 | 25.50 | 510–576 | [起始](range/07-ready.jpg) · [取匣](range/07-reload.jpg) |
| Uzi | 28.85 | 577–615 | [起始](range/08-ready.jpg) · [取匣](range/08-reload.jpg) |
| AMR | 30.80 | 616–692 | [起始](range/09-ready.jpg) · [取匣](range/09-reload.jpg) |
| M338 | 34.65 | 693–793 | [起始](range/11-ready.jpg) · [取匣](range/11-reload.jpg) |
| PKM | 39.70 | 794–902 | [起始](range/12-ready.jpg) · [取匣](range/12-reload.jpg) |
| MG3 | 45.15 | 903–995 | [起始](range/13-ready.jpg) · [取匣](range/13-reload.jpg) |

## 本次复验

| 项目 | 结果与范围 |
| --- | --- |
| [第一人称姿势](logs/matrices.log) | 通过。用两个版本各自的 HTML 在离线 Chromium 中采样。15 把枪 × 默认及兼容改装 × 空仓与非空仓 × 401 个进度点，共 24,060 组。枪身、弹匣、双手和腕部等节点的世界变换矩阵均与参考版一致。 |
| [弹药与弹道](logs/states.log) | 通过。[逐枪数据](states/) 与参考版配对，检查换弹、切枪中断、续接和射击轨迹。 |
| [第三人称](logs/field.log) | 通过。检查八种角色、双腕、距离切换、动作时点、死亡及独立供弹。 |
| [随机序列](logs/random.log) | 通过。检查大厅模型、改装、八套装束和巡逻等。 |
| [发行包](logs/file.log) | 通过。ZIP 只包含一个与发布 HTML 逐字节相同的文件。离线 Chromium 用内存路由载入解压内容，以正常帧循环进入大厅、大逃杀练习、跳伞、暂停、返回和刷新。 |

矩阵相同并不代表新旧枪模的每个像素相同。旧手套在个别角度可能与新枪模或配件相交。本次未穷举穿模、重跑六模式全流程或重测室内性能，未测试实体设备双击打开、手机或 Safari。上版 fin 目录的接触和计时结果只适用于上版。

## 复验命令

在含参考提交的仓库中进入 vector 目录。需要 Python、Playwright、Chromium 和 FFmpeg。

```sh
python build.py
sha256sum -c rollback/SHA256SUMS
python rollback/compare.py
python beta2/states.py /tmp/skybreak-states
python beta2/articulation.py
python beta2/cursors.py
python test_file9.py
python rollback/verify.py
python rollback/range_film.py /tmp/skybreak-film
```
