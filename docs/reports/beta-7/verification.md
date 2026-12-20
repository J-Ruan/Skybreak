# 版本、现场和开发自检

[评审入口](README.md) · [录像](film/) · [复验步骤与失败映射](replay.md) · [历史版本与离线说明](guide.md)

## 从哪一份游戏开始

从 origin/review 的 3cde495 继承游戏，实际修订 afe97e0。拉取时没有后继。合并 develop 4278b5c 后工作树 340d253 的 src、assets、dist、build.py 和 tests 与候选零差异。下载 main 交接包逐项校验并与目录比较，再取固定评审 HTML 与 ZIP，重建旧件零差异。[原始记录](baseline/start.txt)包括提交、指纹和浏览器版本。[原开发自测](../beta-6/)与[负责人复核](../beta-6-lead/)分列。两项未合入实验没有作为本轮可下载基线。

|里程碑|范围|记录|
|---|---|---|
|[bc99c01](https://github.com/J-Ruan/test1/commit/bc99c01)|字幕独立仲裁，修正 HUD 遮挡|[逻辑与原失败](repairs/logic/) · [修正后](repairs/a1hud/)|
|[7ae5e73](https://github.com/J-Ruan/test1/commit/7ae5e73)|音频资源回收、路径缓存和低档视锥剔除|[中间件图像和行为对照](repairs/render/)|
|[015a024](https://github.com/J-Ruan/test1/commit/015a024)|加入弱引用和可复用模型池计数|[改前](baseline/refs/) · [最终](memory.csv)|
|[93b9612](https://github.com/J-Ruan/test1/commit/93b9612)|小屏、基地、模式比较、免费训练首包|[首包验证](first/get1.txt) · [迭代失败](iterations/)|
|[2389280](https://github.com/J-Ruan/test1/commit/2389280)|整套回归受测游戏，包含触控、焦点、设置、出战和结算|[独立重建](rebuild.txt) · [回下载](get2.txt)|

## 声音与画面

- 旧件可在无设备、关闭语音、静音、关闭通知、临时关声五条路径挤走「最后五秒！」。[旧件](baseline/priority.json) 只有正常播放保留。[新版](quick/priority.json) 六组均保留。字幕按游戏时间和优先级单独更新，语音开关只切音频，关键提示在常规 HUD 后绘制。换场、解除和引爆按真实事件结束。A/B 站、50/100/500 ms、有声及静音共 12 组，读回画布绘字，另做两站实键解除。[现场](ui/radio7/) · [受控录像](film/)
- 以音频上下文时钟识别已播放完且结束回调迟到的声源，留两个渲染块的余量。同一事件只复用等偏移的声像节点，滤波与增益独立。射线临时向量不进入缓存。仅对低档第一人称模型做保守视锥剔除，保留可见几何。中间版 300 帧颜色与玩法对照单列，2389280 的 [19 个完整颜色缓冲](deep/clip/pixels.json) 的低高切换均零像素差。[港区双档 24 张实景](suite/port/weather/)覆盖晴雨、近远和室内外。
- [15 枪三种身份](suite/guns.csv) 记录玩家 216、友军 189、敌人 189 次开火，包含配置、射击与事件。四枪 5→30 米扣底后衰减 8.59–8.88 dB。[距离原值](suite/distance.csv) · [空间与遮挡](suite/geometry.csv) · [原声](suite/space6/) · [门墙、任务、脚步](suite/field/)。
- 双响换序左右差变化 [0.567 dB](quick/balance.json)。默认、最大和单声道压力峰值分别为 −1.360、−1.289 和 −1.220 dBFS，正常上下文采样为 −3.670 dBFS。稳定静音峰值为零。三组离线声部峰值 64，结束归零。[峰值表](suite/levels.csv) · [混音输出](suite/output/) · [双响连续性](suite/continuity/)。
- [有声、静音、无设备、压力四份同输入记录](suite/live.txt)的轨迹摘要相同。试听复用实际脚步、语音和输出总线，左右反向，设置静音后不会创建试听声源。首次测试捕获了切换时压缩器输出尾段，保留整段峰值。重测在切换后 20 ms 至段末为零。[原始输出](deep/audition/) · [复测](deep/relisten/) · [设置操作](ui/options7/)。

## 界面与输入

|场景|上轮|本轮|操作|
|---|---|---|---|
|320×568|[基地](baseline/ui/320-base.jpg)|[基地](quick/ui/320-base.jpg)|[命中及边缘](ui/screens7/320-base.json)|
|390×844|[基地](baseline/ui/390-base.jpg)|[基地](quick/ui/390-base.jpg)|[设置](ui/screens7/390-settings.jpg)|
|844×390|[基地](baseline/ui/844-base.jpg)|[基地](quick/ui/844-base.jpg)|[弹层](ui/screens7/844-compare.jpg)|
|1366×768|[基地](baseline/ui/1366-base.jpg)|[基地](quick/ui/1366-base.jpg)|[整备](ui/paths7/raid-regular-plan.jpg)|

- 小屏拆分导航和资源行。主行动旁说明区域和损失，保留实时基地、角色转身、检视、近看和复位。任务数据使用生涯章节，满仓、在途或待领取时优先显示处理入口。[受控新档、中途、完成、满仓](deep/goals/) · [六次免费靶场](ui/train7.txt)。控制样本只用于触发状态，未计作真人完成任务。
- [六模式九条进退路径](ui/paths7/runs.json)由基地依次进入。靶场、港区复试、爆破和群岛练习退出前后资产无差分。五条正式路径各新增一份报告，记录当前版本的退出裁决。黑潮港共享负重和配装计算，标记借用、保险、实际耐久和风险，保留退出二次确认。连续退出并非九次获胜。
- 14 种 CSS 视口共 [154 个页面状态](layouts.csv)，3,330 个有效控件、16,650 个中心和边缘点，检测集合内零漏点。另查六种触屏尺寸双手预设的[战斗按键](deep/targets/)。额外尺寸包括模拟安全区、根字号和缩放等效宽度，未操作浏览器原生缩放。固定底板五类按钮的 [文字对比](colors.csv)以纯黑与纯白衬底核对渐变端点，下限 7.00。未推断所有三维动态背景达标。
- 归一化记录五键位置，横竖独立，提供镜像、透明度、大小、撤销和恢复。重叠撤回，越界和非法旧值回退。左右各 20 次三指同时移动、转向和开火。[输入序列](ui/recheck/inputs.json) · [首次未收到取消事件](ui/fingers7.txt)。键盘 148 步覆盖入口、设置、模式、爆破、暂停、继续和返回。[焦点记录](ui/keyboard.txt)。
- 冷启动四种输入和连击、在途恢复、配额和双页竞争见 [入口测试](suite/archive/log/test_entry8.txt)。[旧档恢复](suite/archive/log/test_upgrade_b15.txt)、[缺失声音偏好和拒绝音频](suite/access/)、[物品与干员](suite/archive/assets4.json)、[经典换弹断点](suite/archive/guard4.json)。重新解压离线刷新已通过。[真实 file 协议](suite/archive/log/local.txt)被浏览器策略拦截，因此没有直开成功结论。

## 规则和稳定性

- [物资守恒](suite/fixes/boundary.json)、[15 组副武器](suite/fixes/sidearm.json)、[双站临界接替和同刻听觉](deep/relay/proof.json)及 [移动听者 12 组](quick/hearing.json)。空门和带遗物各 24/24。治疗后 15.128 kg，速度系数 1。[重量与门前状态](quick/stress.json)。五轮 F/G/B 经浏览器实际坐标输入，[最后一轮](deep/gate5/edges.json)包含满包、切换和防夹。[另五轮](deep/keys/series.json)覆盖治疗、登车、解除、接应中断和撤离成功。
- 爆破 [96 个布置场景与八场无输入对局](suite/tactics/log/summary.txt)单列。当前 48 个空站成功 48 个，48 个对抗局面解除 26 个。另有 [四场有输入练习](deep/active/active.json)。[群岛](suite/maps/log/survive5.txt) 16 次持续操作到终局，3 胜 13 负。[港区](suite/port/log/port5.txt) 24 条路线撤离成功。保留失败、死亡和未跑到终局的独立走位样本。不能拿这些样本推算真人胜率。
- [三局群岛与十次切换](suite/lifetime/)和 [36 次旧口径](suite/heap/)之外，独立开声、关声各两批 60 次。每次强制 GC，仅留类型聚合和匿名弱引用。四组采样点分别为第 6、12、24、36、48、60 次。每个检查点 DOM 为 978，监听 242，纹理 5，几何 12，程序 6，返厅声部和队列为零。离场的对局、世界、导航、玩家、角色与命令栏未被继续持有。每批检测到复用的 2 个模型，均在 31 个模型的既有池内。开声的四个常驻音源数量不随局数变化。
- [内存计数](memory.csv)中第 48→60 次 GC 后总堆仍增加 684–51,428 字节，减去快照 code 类别后为 624–3,312 字节。这是两次不同采样的近似拆分，只支持本样本内增速放缓、已跟踪对象有界的判断。没有证明总堆完全停止增长。原始记录见 [开声一](deep/on1/heap.json)、[关声一](deep/off1/heap.json)、[开声二](deep/on2/heap.json)、[关声二](deep/off2/heap.json)。

## 出战、再练与触控复查

[同一受控档案](deep/state/cases.json)里，从 [借用](deep/state/loan.jpg) 到 [装配 AKM 和耐久为 12 的自有甲](deep/state/equipped.jpg)，重量 9.41 → 14.93 kg，保险预览 210，余额仍为 10000。实际购买并 [安装瞄具](deep/state/modified.jpg) 后变为 15.02 kg、9480。补齐库存至 [满仓](deep/state/full.jpg) 后再 [卖出](deep/state/sold.jpg)，库存 60 → 59，余额 9654。每次绘制前后比较整个档案，预览本身未写入。该组使用受控物品和真实交易函数，另有 [触屏账本录像](film/ledger/ledger.mp4)。

简洁 HUD 静音、字幕 1.4 倍且开启底板时，[明亮 A 站](deep/state/warning0.jpg) 和 [雨夜 B 站](deep/state/warning8.jpg) 都保留「最后五秒！」。在 [同时按住移动、转向和开火](deep/state/held.jpg) 后触发阵亡，[观战](deep/state/death.jpg) 时持有数从 3 变为 0。独立 [连续再练](film/repeat/repeat.mp4) 在同一浏览器档案经过训练、十人爆破练习、原模式整备、第二次练习及返厅。四份账目相同。两次均为主动结束练习。

初版 [驾驶画面](deep/state/drive.jpg) 中「离车」挡住计时中央，「地图」遮住小地图右上角。按钮功能切换正确，视觉遮挡和暂停边缘误触已在 [395748d 复验](driving/) 中修正。
