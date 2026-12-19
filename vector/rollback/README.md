# Beta 2 经典换弹复验

[下载 ZIP](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/Skybreak.zip) · [下载 HTML](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/Skybreak.html) · [SHA-256](SHA256SUMS)

本次基于 [Beta 2 收尾版](https://github.com/J-Ruan/test1/commit/3b5ff033a76db7648e5a9b443634c8991467f115)，换弹参考 [Beta 1.5](https://github.com/J-Ruan/test1/commit/d641b7247828a8c7834f0b44cebdcfe50d960e12)。保留新枪模，移除逐枪编排的手指动作、翻盖和额外的转腕。第一人称沿用旧手套和腕部原点，持枪与换弹之间不切模型。第三人称沿用旧版取匣与离匣曲线，按现有枪模对齐弹匣座，P90 从顶部退出。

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
```
