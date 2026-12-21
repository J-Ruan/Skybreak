# 界面、输入和声画核对

受测游戏 [39487e0](https://github.com/J-Ruan/test1/commit/39487e0da6eaf412411429d23108229edbfbeebf)。[指纹](package/inputs) · [复验分组](ui/status) · [修订快检](smoke/status) · [旧件同机对照](original/)。Linux Chromium 156、SwiftShader，独立离线档案。触控为 Chromium 实际事件，硬件为云端 CPU。固定现场由 rig8 驱动，真实页面循环和受控时钟分列。

## 核心反例

|现场|旧件|本版|
|---|---|---|
|静音 A 站最后五秒|![旧警告](original/before/custom.png)|![新警告](smoke/probe/custom.png)|
|底边保存并重开|![旧编辑](original/before/reopen.png)|![新编辑](smoke/probe/reopen.png)|
|P90 实弹|![旧靶场](original/before/range.png)|![新靶场](smoke/probe/range.png)|
|568×320 经典五波|![旧入口](original/before/classic.png)|![新入口](smoke/probe/classic.png)|

[旧件原始结果](original/before/result.json) · [本版七项](smoke/probe/result.json) · [相同脚本](../../handoff/beta-7-revision/probe.py)。A 站种子 43，剩 4.95 秒推进 0.01 秒，拖动开火和换弹到 (394,115)、(450,115)。另走自然页面从底边 (425,360) 保存、重开、进靶场，核对文字与按键真实边界。底层三维场景可能随时间变化。

- 在 [输入布局](../../../src/input.js) 里统一用安全区局部坐标。字幕、计时、雷达、准星、互动、接应、血量、弹药与编辑工具条提前占位。标签不会因无线电突然出现而位移。布局随安全区、方向、编辑、角色状态和场景改变重算。步战小地图在暂停键对侧，紧凑横屏把地图及背包键分列，驾驶保留原专用布局。编辑阶段提示冲突来源，非法移动恢复原位。失效旧键仅在预览和运行时回退，确认保存才写回。
- [五键实拖、键盘微调、撤销与 38 组检查](smoke/guards/data.json) 包含九种尺寸、左右手以及两个问题横屏的 90%、100%、115% 尺寸、字幕三档、透明度两端和非对称安全区组合。每个可见键测中心与四边内缩 3 px，再比对编辑和实战中心。包含最大组合，未穷举每一个排列。[旧件写入再读入](smoke/inherit/record.json) 同源切换游戏，重走预览、导入、取消、旋转、保存重开、畸形值和未来只读档案。核对合法位置、另一方向、装备、资产与设置。
- [短屏九条进退](smoke/short/runs.json) 用真实点击进入六模式，受控时钟。四条练习、五条正式主动退出，正式每次增加一条战报。选项区单独滚动，主按钮固定，保留模式与滚动提示。[首屏几何](smoke/short/entry.json) · [常规横屏](ui/paths/runs.json) · [键盘](ui/keyboard.txt) · [首次训练](ui/train.txt) · [实时基地与故障分流](ui/goals/)。[同页存档竞争](smoke/lock/race.json) 只等待同页写入结束，跨标签仍走原排他锁。
- [154 个页面状态](layouts.csv) 的 3330 个可操作目标共 16650 个采样点，没有失效。按键按下后保留热区，亮度反馈取代缩小。[状态读数](ui/screens/) · [按压七个时点](press-new/press.json)。[多指](ui/fingers/inputs.json) 分左右手各 20 轮，检查移动、视角、发射、松开与取消，另查旋转、失焦、暂停。[驾驶](ui/drive/matrix.json) 共 18 组 900 点，退出后无遗留指针。
- [优先级六组](ui/priority.json) 与 [A、B 双站十二组](ui/radio/radio.json) 覆盖有声、静音和 50、100、500 ms 的普通命令，另查解除、爆炸、死亡与切场。以真实音频上下文检查有声组，比赛状态仍由脚本布置。[简洁 HUD 和状态](ui/state/) · [接应中断与恢复](ui/hold/)。
- [48 次门前交互](ui/doors.json)、[12 组移动听觉](ui/hearing.json)、[治疗重量](ui/stress.json) 中，治疗消耗后从 16.328 降到 15.128 kg，与实际清点一致。[接管与同刻听觉](ui/relay/proof.json)、[双站接管](ui/active/)、[第五次边界复测](ui/gate5/edges.json) 补足旧脚本的键鼠转触屏路径。

## 缩放与可读性

[浏览器原生缩放](smoke/zoom/zoom.json) 使用空白 Chromium 配置，物理窗口 1440×960。内容宽度 1440、1152、960 CSS px，设备像素比 1、1.25、1.5，visualViewport.scale 均为 1。另把浏览器默认字体从 16 调到 24 px，读取 medium 及根字号验证。检查封面、经典入口、编辑栏和 Esc 还原焦点。尚缺操作系统全局大字号、真实手机安全区和屏幕阅读器实测。

[取色记录](smoke/contrast/pixels.json) 及[未加工的 PNG](smoke/contrast/) 来自 844×390 静音 A 站，三档字幕、两种底板、五个视角。记录实际文字边界，字芯和左侧橙色标识选取接近实色的像素，底板从上下边缘内缩区域取相对亮度最高的像素。按线性化 sRGB 相对亮度加 0.05 计算比值。30 帧最低文字 12.965∶1，标识 8.478∶1。另见[固定界面底板两端合成值](colors.csv)。这些是指定画面的亮暗取样，不能推及每个天气、透视层和图标。

## 声画与裁决

[19 帧 WebGL 逐像素](ui/pixels/pixels.json) 比较下载原件与本版，覆盖港区、群岛和爆破，流畅到高再切回流畅，含换向。核对视角、画幅和 RGBA，变化像素为零。此项只比较游戏世界，HUD 另用截图验收。静态批次仅在原先允许视锥筛选的主视图剔除明确背向相机的单面不透明三角形。保留近边界、退化面、原三角顺序、镜头恢复、反射和高档完整列表。无碰撞或随机流写入。

[原件](ui/voices/old.flac) 与 [本版](ui/voices/new.flac) 用 48 kHz 双声道离线时钟采集。15 种武器与 32 人压力序列，[1482 条事件、操作状态一致](ui/voices/delta.json)。同声像的本地发声仅共用输出声像器，保留每个音源、滤波、包络和优先级。相同指数目标和时间常数跳过重复提交，取消自动化时清除缓存。波形差值均方根约 −60.96 dBFS，不能称为逐样点一致。

[实际 AudioContext 总线](ui/output/live.json) · [默认](ui/output/default.json) · [最大](ui/output/max.json) · [单声道兼容](ui/output/mono.json)。三组受控输出峰值依次为 −1.36、−1.29、−1.22 dBFS，峰值声部 64，静音稳态均测到零采样幅度。在线时钟总线峰值 −3.67 dBFS，浏览器内部采样未经过耳机、扬声器或麦克风。[试听与游戏事件隔离](ui/audition/audition.json)。
