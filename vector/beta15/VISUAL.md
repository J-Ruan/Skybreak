# 环境审片 · Beta 1.5

[下载离线滑杆对照](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-1-5-review/vector/beta15/review.zip)　[实录与测试](REPORT.md)　[原图与相机](after/)　[基线](before/)　[匹配记录](logs/pairs.log)

解压审片包后打开 review.html，默认从 09 住宅开始。拖动分隔线，或按 1 看旧版、按 2 看新版。下表点档位打开并列图，左侧为 ac77596，右侧为 5b856f8。建议接着看 12、04、08、15 和 13。

## 同机复拍

全程用离线 Chromium 和交接包的 [四个脚本](qa/)，两版各 16 处 × 2 档。固定种子 41、960 × 540 视口，流畅缓冲 960 × 540，高档 1113 × 626。逐组核对 HTML 与原图 SHA、气候、机位、旋转、时间、FOV 和尺寸。保留原始 JPEG、views.json 和工具拼图，未加滤镜。固定图从游戏画布导出，无 HUD。录像保留 HUD。截图与录像均未替换游戏资产。

|机位|流畅|高画质|两档逐图观察|
|---|---|---|---|
|01 东侧|[对照](pairs/core-low-01-east.jpg)|[对照](pairs/core-high-01-east.jpg)|后斗增加固定带、锁扣和边角件。黄白分道和拾取提示仍能辨认。|
|02 西侧|[对照](pairs/core-low-02-west.jpg)|[对照](pairs/core-high-02-west.jpg)|木箱新增运输模板字和菱形贴纸，右侧是贴墙的巷道灯。近看灯壳仍偏方。|
|03 暴雨|[对照](pairs/core-low-03-rain.jpg)|[对照](pairs/core-high-03-rain.jpg)|两档均有积水和车体固定带。高档可见暗部反射，低档保留雨膜、环境色和标线。|
|04 夜雷|[对照](pairs/core-low-04-night.jpg)|[对照](pairs/core-high-04-night.jpg)|暖光从右壁落到路面，木箱左侧仍暗。远处不锈钢轮廓在雨雾里有所衰减。|
|05 售票厅|[对照](pairs/core-low-05-hall.jpg)|[对照](pairs/core-high-05-hall.jpg)|保留既有顶棚灯带、时刻表、橙色楼梯墙和地坪。作为回归参照。|
|06 B 换乘厅|[对照](pairs/core-low-06-b.jpg)|[对照](pairs/core-high-06-b.jpg)|两档的 B 导向、包柱、砖缝和掩体位置与基线一致。|
|07 集镇正面|[对照](pairs/core-low-07-town.jpg)|[对照](pairs/core-high-07-town.jpg)|楼上实墙用封板，楼下有百叶、外露线管与电箱。右前遮挡来自旧碰撞石，改成两块有棱面的岩体。|
|08 双桥|[对照](pairs/core-low-08-bridge.jpg)|[对照](pairs/core-high-08-bridge.jpg)|路肩草带向岸边过渡，右侧山体有峰线和坡脚。高档出现桥塔和树线的水中倒影，流畅保留浅岸。|
|09 住宅|[对照](pairs/extra-low-09-workshop.jpg)|[对照](pairs/extra-high-09-workshop.jpg)|首层草地替换为错缝木地板，踢脚、收音机、挂画和顶灯可辨。柜下连贯，外门仍看得见草地。|
|10 公路|[对照](pairs/extra-low-10-road.jpg)|[对照](pairs/extra-high-10-road.jpg)|路肩由浅砂砾过渡到低草。右侧岩石和树冠打破重复，中心线、摩托和远景天际线保留。|
|11 风电场|[对照](pairs/extra-low-11-fan.jpg)|[对照](pairs/extra-high-11-fan.jpg)|左侧蓝色实墙玻璃换为封闭百叶，风机底部增加检修带和编号，沿线有压痕。|
|12 桥面|[对照](pairs/extra-low-12-bridge.jpg)|[对照](pairs/extra-high-12-bridge.jpg)|补齐桥索落点和锚块。右图高档可见对岸反射与水色过渡，左图高档两帧均有 1282，不能视为一次有效渲染。|
|13 厂房|[对照](pairs/extra-low-13-port.jpg)|[对照](pairs/extra-high-13-port.jpg)|橙红手轮、蓝色引压管、检修标和另一侧机组可以对应。保留卷门与中间通路。|
|14 雨岸|[对照](pairs/extra-low-14-shore.jpg)|[对照](pairs/extra-high-14-shore.jpg)|前景浅水白沫和礁石，与雾后的灯塔、桥索和远峰形成层次。流畅档水面较平。|
|15 背街|[对照](pairs/extra-low-15-town.jpg)|[对照](pairs/extra-high-15-town.jpg)|百叶、门号、墙裙、门槛土路和墙角草丛替代重复的蓝窗和连续绿地。远处山脊的岩纹减弱，局部轮廓仍偏规则。|
|16 售票窗|[对照](pairs/extra-low-16-hall.jpg)|[对照](pairs/extra-high-16-hall.jpg)|窗台、终端、灯带和地面分界保留，作为室内色温和开口回归参照。|

## 补拍路线

[原始位置与哈希](walk/views.json)　[运行日志](logs/walk.log)

流畅档，同一组内天气外的机位、时间固定。群岛取晴天与暴雨，港区取晴天与夜雷。住宅、机电维护、干货仓库使用同一组建筑函数。二楼沿用原走板。三处额外室内和岸线、货运通道、维修间、撤离点用于排查固定镜头外的细节与遮挡。

|地点|白天|雨天或夜雷|
|---|---|---|
|07外立面|[晴](walk/front-0.jpg)|[雨](walk/front-2.jpg)|
|09住宅|[晴](walk/home-0.jpg)|[雨](walk/home-2.jpg)|
|11风场|[晴](walk/wind-0.jpg)|[雨](walk/wind-2.jpg)|
|15背街|[晴](walk/alley-0.jpg)|[雨](walk/alley-2.jpg)|
|风电维护间|[晴](walk/service-0.jpg)|[雨](walk/service-2.jpg)|
|干船坞仓库|[晴](walk/cargo-0.jpg)|[雨](walk/cargo-2.jpg)|
|西侧瓷砖房|[晴](walk/tile-0.jpg)|[雨](walk/tile-2.jpg)|
|集镇二层|[晴](walk/upstairs-0.jpg)|[雨](walk/upstairs-2.jpg)|
|桥头浅岸|[晴](walk/coast-0.jpg)|[雨](walk/coast-2.jpg)|
|货运编号|[晴](walk/containers-0.jpg)|[雨](walk/containers-7.jpg)|
|机组和阀门|[晴](walk/pump-0.jpg)|[雨](walk/pump-7.jpg)|
|地下维修间|[晴](walk/tools-0.jpg)|[雨](walk/tools-7.jpg)|
|生产区入口|[晴](walk/approach-0.jpg)|[雨](walk/approach-7.jpg)|
|车库通道|[晴](walk/dock-0.jpg)|[雨](walk/dock-7.jpg)|
|C撤离点|[晴](walk/exit-0.jpg)|[雨](walk/exit-7.jpg)|

## 复核

从 vector 运行，分别将 BASE、NEW 设置为固定旧版和本版的 vector 目录，使用新的输出文件夹。旧版 extra-high 需追加 --diagnose 并检查退出状态。只有旧版 12 的已知反馈循环可以作为复现样本保留。复核仓库已有图片可只运行最后两行。

```sh
for q in low high
do
  python beta15/qa/core.py "$BASE" "../old/core-$q" --quality "$q"
  python beta15/qa/extra.py "$BASE" "../old/extra-$q" --quality "$q" --diagnose
  python beta15/qa/core.py "$NEW" "../new/core-$q" --quality "$q"
  python beta15/qa/extra.py "$NEW" "../new/extra-$q" --quality "$q"
done
python beta15/qa/pairs.py ../new ../comparison --before ../old
python beta15/qa/pairs.py beta15/after ../recheck --before beta15/before
python beta15/check_media.py
```

check_media.py 会在本地重新打包审片 ZIP、从包中读取图片，在断网路由逐对解码并测试键盘和错误提示，再核验补拍及实录。只检查不带视频的部分可加 --review-only。复拍 walk 时在新副本先移走已归档的 walk 目录，脚本会拒绝覆盖。
## 连续实录 · 7 段共 93 秒

[输入与录制脚本](record.py)　[解码帧数、大小和哈希](logs/check-video.log)

Linux x86-64，Xeon Platinum 8573C，4 核配额、32 GiB 内存上限，Chromium 156 与 SwiftShader。全程使用发布版、离线内存路由和现有 HUD。脚本固定 100 Hz 模拟时钟，每 10 个模拟步绘制一次，合成游戏与 HUD 画布，按顺序编码为无声 H.264，800 × 450、10 帧/秒。桥面高档源缓冲 927 × 522，其他片段 800 × 450。高档实录从流畅启动后切档，抗锯齿上下文沿用启动档位。四档原生启动与性能比较另测。录制帧率由时钟指定，不代表实机实时性能。未补帧、调色或拼接片段。

|下载|时长|档位与场景|初始条件和操作|日志|
|---|---:|---|---|---|
|[集镇出入](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-1-5-review/vector/beta15/town.mp4)|20.7 秒|流畅，晴|种子 41，预置门外 (76, −114.88)。交互开门，走入、蹲瞄、出后门，绕围栏上外梯到二层，走另一侧梯离开。|[轨迹](logs/video-town.log)|
|[双桥转向](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-1-5-review/vector/beta15/bridge.mp4)|10.4 秒|高，晴|种子 41，预置车在 (127, 110)。从车内切到第三人称，两次侧看海峡再回车内。|[轨迹](logs/video-bridge.log)|
|[雨中同路](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-1-5-review/vector/beta15/bank.mp4)|10.4 秒|流畅，暴雨|同车位与转向输入。湿地制动仍按原规则，停车点与晴天有差距。此对比同时改变天气与档位。|[轨迹](logs/video-bank.log)|
|[跳伞到风电场](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-1-5-review/vector/beta15/wind.mp4)|31.1 秒|流畅，晴|种子 22，机上预推进 11.4 秒，目标 (−124, 222)。离机俯瞰、降落上车，经过林缘，停车下车近看风机。|[轨迹](logs/video-wind.log)|
|[港区交火与穿行](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-1-5-review/vector/beta15/port.mp4)|10.1 秒|流畅，夜雷|撤离练习局种子 41，车旁 (42.19, 12.62)，在 (40, −11) 增设一名原版守卫。步行、蹲瞄，实弹击破围栏并与守卫交火，上车穿过缺口。|[轨迹](logs/video-port.log)|
|[遮挡专项](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-1-5-review/vector/beta15/cover.mp4)|4.0 秒|流畅，夜雷|同相机 (−24, −2.1)，同一守卫固定在 (−24, −8)。第 18 帧调用原破坏接口以隔离遮挡因素。射线从阻断变为直通。|[轨迹](logs/video-cover.log)|
|[撤离标识](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-1-5-review/vector/beta15/extract.mp4)|6.3 秒|流畅，夜雷|撤离练习局，预置于 (2, −144.85)，走进 C 点并回看。检查标记与照明。正式结算另见剧情回归。|[轨迹](logs/video-extract.log)|

每个轨迹文件按顺序记录时钟、位置 xyz、偏航俯仰、生命、输入阶段、姿势、瞄准、累计出弹、门状态、空降、驾驶视角与速度、破坏、守卫生命和闪电。首次路线调试发现后门外有围栏，调整了脚本的绕行与制动点，地图碰撞保持原样。
