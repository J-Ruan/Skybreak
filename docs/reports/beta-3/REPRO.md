# Beta 3 复验方法

在仓库根目录运行。使用 Python 3、Playwright Python、系统 Chromium、支持 libwebp 与 libx264 的 FFmpeg 及 Noto CJK 字体。保留整理后的 Git 历史和两个旧版标签。旧标签只供测试脚本取参考包。各次测试分开保存 test-output，避免把不同版本的样本混在一起。构建时不要并发读写 dist。

```sh
git fetch origin tag skybreak-beta-1 tag skybreak-beta-1-5
python tests/verify.py
python build.py
python tests/verify.py
python docs/handoff/beta-3/probe.py --out test-output/recheck.json --compare docs/handoff/beta-3/baseline.json
python tests/directions.py
python tests/feedback_checks.py
python tests/firecheck.py
python tests/feedback_controls.py
python tests/feedback_edges.py
python tests/feedback_wall.py
python tests/feedback_gallery.py
python tests/test_file9.py
python tests/test_entry8.py
python tests/test_game.py
python tests/articulation.py
python tests/modes.py
python tests/test_upgrade_b15.py
python tests/compare.py
python tests/feedback_media.py
python tests/feedback_encode.py
python tests/feedback_perf.py
```

基线采样可在独立目录执行以下命令。32b56ea 的游戏文件与 53aa1e5 无差异，包含任务书和探针。

```sh
mkdir -p /tmp/skybreak-reference
git archive 32b56ea | tar -x -C /tmp/skybreak-reference
python docs/handoff/beta-3/probe.py --root /tmp/skybreak-reference --out test-output/reference.json --compare docs/handoff/beta-3/baseline.json
```

## 数据解释

- [基线](before.json) 与手册 baseline.json 字节一致。[首包](preview.json) 和 [修订包](after.json) 均保留七位小数。模拟步长 10 ms。legacy_arc 只认旧弧的半径和角度，候选为空是预期。新测试拦截真实 canvas.arc 及当前变换矩阵，将弧中心转换成屏幕角。记录项为动作、血量、角度数组（弧度）和无方向警示。八方向分别以 0 和 2.8 rad 为初始角，转向再测。死亡和重生通过受控伤害与模式自身重生函数复现。
- [专项数据](data/checks.json) 的 range 共 40 组。每组同一把枪、距离、靶型和配件，横移发射一枪，停稳再发一枪。points 为目标局部坐标（米），first 只收首发实中点。人形、横移和防具靶用 AKM，双重靶用 M24。motion 行依次为动作、水平速度（m/s）、移动系数、散布系数、开口（半高 400 HUD 单位）、落地系数、姿态。targets.aa 依次为弹丸、发射、余弹、有效发数、损血、实中点数、确认目标数。pair 为发数命中、总损血、目标数。
- cadence 以同一 100 Hz 仿真驱动 30、60、120 Hz 的枪模和 HUD 更新，固定松火压枪输入，比较七位小数。每组为呈现频率、开火所在 tick 和最终状态。状态依次为枪数、余弹、命中、损血、弹着、俯仰、偏航及两轴剩余回正。visualSwitches 对照流畅关晃动与高画质开晃动。机制测试数 M24 与 AMR 拉柄旋转的上升沿。均非显示器或鼠标延迟实测。
- [逐枪输入](data/firecheck.txt) 使用 Playwright 按下和松开 J、Y 和 D。逐枪行含 ID、RPM、实际发数、靶场发数、余弹、音效调用的仿真时间与名称、剩余俯仰回正量、实中点数。音效调用不等于扬声器实际播放。stop 行为移动系数、散布和准星开口。WebGL 取样检查绘图错误。
- [材质检查](data/gallery.txt) 操作靶场状态和固定相机，通过游戏真实发射和扫掠选取表面。破甲样例将靶衣剩余耐久设为 2。港区三组为受控视角与气候，日志含材质、接触位置、是否允许贴花、室内判定、雨量、日照、破碎状态、可见贴花批数与机位。录像和静帧均使用游戏画面，图像未重绘。
- 性能每行依次为毫秒、全帧绘制调用、活动 effects 数与可见命中特效实例数之和、几何体、纹理、玩家累计发数、当前飞行弹数、靶场或双方总伤害、机器人累计弹丸数。峰值不含枪模烟壳等独立池。每版重启 Chromium，低档 480×270、原厂 M249、固定种子 41。每帧包含 3 次 10 ms 步进、WebGL、HUD 与同步读取一个像素，性能值为实测耗时。团队在正常 10 人阵容推进 4 秒后开始。每场景丢弃前 30 帧，测 120 帧。P95 取排序第 114 项。首轮触及增幅门限才加两对，第二对反序。脚本会复用目录内已有计时文件，换包请使用干净的 test-output。
