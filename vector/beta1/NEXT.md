# 破空行动 Beta 1 交接

本轮从测试 9 评审提交 `08654d30ce49a6be4084cf73af757104eebd2af1` 继承。游戏源码及发布包锁定在 `9a4eb261206e642ece323e158ef43f4c4eea331b`，此后评审分支补齐实机证据、测试和文档。继续开发时从评审分支最新提交拉新分支，保留这里的历史。先检查 [报告](REPORT.md)、[性能](PERF.md)、[渲染路径](VISUAL.md)、[原玩法交接](../HANDOFF.md) 和 [旧档处理](../phase7/SAVES.md)。

## 重建与复测

从仓库根目录进入 vector。Python 3、FFmpeg（含 libwebp、libx264）、Playwright、系统 chromium、Pillow。保留 Git 历史，准备独立的输出目录。部分历史测试会写入旧版实景路径，建议在干净的临时副本中运行并检查变更。自动化用隔离浏览器档案，绝不导入真实玩家档案。

```sh
cd vector
git merge-base --is-ancestor 08654d3 HEAD
python build.py
python beta1/verify.py --package
python beta1/capture.py . ../new-low
python beta1/capture.py . ../new-high --quality high
python beta1/compare.py beta1/before-low ../new-low --out ../pairs-low
python beta1/compare.py beta1/before-high ../new-high --out ../pairs-high
python beta1/negative.py
python beta1/verify.py --out ../beta1-results
```

完整验证耗时长。只测专项可在验证器参数最后附上 `compat_b1 render_b1 matrix_b1 residency_b1`。性能另用 `python -u test_perf_b1.py > ../perf.log`，完成后 `python beta1/bench.py ../perf.log`。同机避免同时跑其他渲染负载。要直接验证本地打开，可在允许文件导航的设备运行 `python test_file9.py --local`，再断网双击 ZIP 解压出的 HTML 测鼠标锁定、音频和刷新。不要为通过本项关闭浏览器安全策略。

重新录制使用 `python beta1/record.py`、`python beta1/motion.py` 和 `python beta1/lines.py`，会更新对应 MP4，保留原件。测试 9 的旧清单在 phase9/，仅对旧版有效。修改发布物后要重新校验，并明确新的基线和截图版本。构建脚本的数值版本和存档键维持不变。

## 下一轮顺序

1. 先复核本轮遗留风险。独显及集显各做 1080p 自动档长跑，安卓和 iOS 真机测流畅档、旋转、切后台与热降频。录制硬件、浏览器、MSAA、绘制尺寸、帧时间分布，另测任务管理器 GPU 占用。检查岸边反射开关、坡道轮胎、夜间闪电、透明玻璃和窗边遮挡。地面标线要保留原遮挡与 8×8 对照。
2. Beta 2 只进入枪械与人物视觉。先固定靶场和相同视角的手部参考。检查 infantry.js 普通角色武器轮廓、viewmodel.js 及配件锚点，逐把核对 14 把主武器和 K9、换弹阶段、抛壳、左右肩、镜内外和三档距离，保留 8 名干员识别特征。不要改弹道、装填时钟、命中体或玩家库存结构。
3. 射击反馈、AI 回防、群岛点位物资与音频继续留待各自轮次。保持单机、原封面、六模式、离线备份和无 WebGL 救援，不做联机。
