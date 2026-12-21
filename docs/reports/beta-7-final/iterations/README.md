# 试制版本与失败样本

此处与正式计时目录分开。调试可同时跑多个浏览器，仅用于比较分布、绘制量和功能，不参与预算裁决。

- 首批触控试制的错误见 [旧布局扫描](one-guards-data.json)、[预览断言](one-fade.txt)、[第二版绘制](stage2-hud.json)。正式首包的 [六项结果](../first/status) 增补 [旧档导入](../first/inherit/record.json) 和 [版面取证](../first/edge/result.json)。[下载回验](../first/read1.txt)。
- [原件六景诊断](trace.txt) 在同一受审 HTML 上开关声音，命令为 `python tests/inspect7r.py 原件 原件 cost-before --switch opening town raid bridge defuse royale`。每景一对。详见 [分段数据](cost-before/) 和 [固定机位的提交数](draw.txt)。GPU 同步阻塞显著，渲染及读回时间包含排队等待。光看主线程物理步长会误判瓶颈。
- [第四稿](draft4/status) 使用 0.001 的面距余量，[五个港区机位有像素误差](draft4/pixels.txt)。用 `patch -p1 <docs/reports/beta-7-final/iterations/to-draft4.patch` 在临时副本还原当时的 HTML，核 [原指纹](draft4/hash.txt)，不运行构建。以该文件跑 `python tests/planes7f.py 文件 空目录`，对第一人称单面刚体做 [16 档隔离](planes/planes.json)。改用 0.05，保留近切线的三角面。[下一稿 19 个机位](pixels5/pixels.json) 全部一致。诊断版与后续 HUD 修订的字节不同。
- [旧提示](hud6-320.jpg) 显示仅核按键热区仍会漏过字幕压字。[行间重叠复算](overlaps.txt) 发现 8 处。新增每对可见字框、按键和视口边缘断言，短竖屏警告字幕上移，大视口间距按文字尺寸缩放。命令为 `python overlaps.py 包含hud.json的目录`，原数据见 [hud6.json](hud6.json)。
- [首轮对比度](plates6.txt) 未测完。经典模式强制自己的天气、技能键不出现，且取粗图标的中心会误把白色字芯当成背景。[初测数据](initial-plates.json) 含气候编号和坐标。修订为在撤离实战中取不透明字芯紧邻笔画边缘的样点，保留相邻描边颜色和当前气候。[复测](plates7.txt) 中室内不显示搜索键，按实际可见次数计。该测量只代表采样位置，系统大字、真人和设备不能用这些图代签。
- [控件脚本首轮](control-setup/status) 中圆心与存档通过，按压脚本误把 NodeList 当成普通数组，[原报错](control-setup/controls.txt)保留。改用 Array.from 后记录到 [CSS 按压态](css-press/controls.txt)仍在前次释放后短暂生效，导致基准误取。复测在每个新样本开始前检查非按压、非 :active，触摸后仍逐次检查按下、释放和取消。[独立 42 组回放](press-recheck/controls/controls.json)与[返回码](press-recheck/rc)对应同一候选。未调整游戏样式或延长触发时限。
- [录制首轮校验](mux/first.txt)发现 FFmpeg 对重复的结尾帧又延长了一段静止画面。重新按[采集结束时刻](mux/endpoints.txt)封装至下一帧，保留全部原声和动作。[原时间表摘要](mux/initial-tracks.csv)中两列峰值为空，原因是 Chromium 156 使用线程名和 ThreadControllerImpl::RunTask。用实际名称重读同一批原始时间线，结果见[修订摘要](../analysis/interactive.csv)。
