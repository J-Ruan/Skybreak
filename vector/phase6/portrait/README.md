# 《破空行动测试6 · 港区基地》干员近景更新

[下载离线 ZIP](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-test-6-review/vector/Skybreak.zip) · [单文件 HTML](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-test-6-review/vector/Skybreak.html) · [源码和存档说明](../../README.md) · [校验值](../SHA256SUMS) · [测试日志](logs/)

进入「干员」，选人，点底部「近看」。拖动旋转，滚轮或双指变焦，点「检视」观察抬枪和视线。按「复位」回到默认机位。选择干员会写入当前人选。

![机库里的雷霆](role0.jpg)

## 八人实机画面

来自当前 HTML 在断网 Chromium 的 WebGL 画面。通过名册选择干员，测试固定时间和机位，截图保留原界面。近景沿用基地的灯光、武器、材料和骨骼。点击图片查看原尺寸。

| 雷霆 · 下颏带、头盔导轨 | 幽灵 · 脸部涂装、马尾 |
|---|---|
| [![雷霆](role0.jpg)](role0.jpg) | [![幽灵](role1.jpg)](role1.jpg) |
| **白鸮 · 短发、通话麦克风** | **堡垒 · 双滤罐面罩** |
| [![白鸮](role2.jpg)](role2.jpg) | [![堡垒](role3.jpg)](role3.jpg) |
| **火山 · 重型盔甲、弹箱** | **夜刃 · 侧分发束、单耳通信** |
| [![火山](role4.jpg)](role4.jpg) | [![夜刃](role5.jpg)](role5.jpg) |
| **机械师 · 翻起的护目镜** | **猎鹰 · 单眼测距镜** |
| [![机械师](role6.jpg)](role6.jpg) | [![猎鹰](role7.jpg)](role7.jpg) |

[首版全身](../base.jpg) → [当前全身](base.jpg) · [首版雷霆](../operator0.jpg) → [当前雷霆](role0.jpg) · [眨眼瞬间](blink.jpg) · [幽灵肩挂微型机](drone.jpg) · [火山检视](inspect.jpg) · [机械师背架](frame.jpg)

[1366 × 768](touch1366.jpg) · [844 × 390](touch844.jpg) · [390 × 844](touch390.jpg)

## 改动和边界

- 继承测试 5 的 `421f845` 和测试 6 首版 `bb161740a81315eb73894bc0de167dcb71ba2246`。只更新独立验收分支。保留原账本、武器、技能、模式和战场敌兵。
- 用 [MakeHuman CC0 基础数据](../../cast/NOTICE.txt)重新拟合八套头型、五官、发型、眉毛与睫毛。每张脸的皮肤网格有 8,564 到 8,776 个三角形，眼睛和毛发单独计算。近景能看到肤色变化、胡茬、虹膜反光和局部涂装。左右眼有各自的旋转中心，眼睑、睫毛同步闭合，眉弓和面颊随表情变化。
- 衣褶、肩带、胸牌、手套分指、膝甲、鞋带和背架随骨骼转动。左手按枪械与握把切换托持姿势，双臂仍跟随实际枪械锚点。衣料远近两套索引共用顶点，角色按需生成并缓存。参阅[交接说明](../../HANDOFF.md)。
- 头部使用可变形网格，衣物和手指采用预设形状及关节驱动。没有逐根毛发或布料物理模拟，也没有逐音素口型。极端检视角度的发束、头带、衣领和手指仍可能穿插。专属头具属于角色造型，实际穿戴等级由胸前标识和清单反映。

## 回归

- [近景](logs/portraits.log)对八人分别检查贴图解码、眨眼、眉部变化、独立眼球、远近网格、取景和网络请求。三种屏幕实点「近看」「转身」「复位」。竖屏名单首行和镜头按钮已分开，回归会检查控件边界。
- [武器与动作](logs/operators.log)覆盖 8 人、15 把枪及兼容瞄具共 816 组，分别测待机与检视。另对 312 组枪械与握把组合采样 17 个时刻，包括出发，共测 10,608 个腕部位置。最大锚点误差低于 0.001 毫米，左踝相对起始点最大变化 4.67 毫米以内。锚点通过不代表每根手指都经过碰撞测试。
- [八人演练与收场](logs/operators.log)和[被动能力对照](logs/passives.log)均通过。[资产](logs/account.log)包含 1,500 次混合操作，698 次成交或变更、802 次按规则拒绝。另验[跨版本恢复](logs/restore.log)、[故障处理](logs/faults.log)与[双标签、无 WebGL 回退](logs/resilience.log)。
- [撤离至交易](logs/voyage.log)包含 21 次复试、14 次条件撤离、受击撤出、交易、改枪、再部署和保险返还。使用临时浏览器档案，未接触玩家个人清单。
- [机库循环](logs/hangar.log)在同一页面完成 20 次仓库、市场、四模式往返。第 1、6、10、20 次返回 960 × 540 机库的采样相同，均为 154 次调用、139,988 个三角形、308 个几何体和 105 张纹理。此处已经浏览八位干员并进入过战场，缓存规模高于首版。[四模式独立循环](logs/modes.log)另跑 10 轮。
- [离线包校验](logs/cast.log)核对 8 套头部资源、索引、纹理、来源声明和 ZIP 内外 HTML 一致性。利用构建缓存在另一个目录[重新烘焙](logs/sculpts.log)，网格、布局和 19 张贴图逐字节相同。
- [经典推进](logs/fronts.log)并发测试时一次点击等待超过 Playwright 的 30 秒，单独运行原脚本后通过 90 项检查及两次五波推进。早期近景脚本在远景网格中查找近景标记，改为先切换近景再读取，复跑通过。测试期间调整了发丝明暗、特写构图和竖屏按钮间距。常规回归跨这些小改动执行，定稿后重跑了近景、动作、机库、包校验和性能脚本。

## 环境与性能

测试使用 Linux Chromium、Playwright、SwiftShader 和隔离档案。用离线页面内容或路由在内存中返回本地文件。未覆盖浏览器直接双击本地文件的权限差异、独立显卡、实体手机、长时间温升和所有动作组合的视觉穿插。计时包含同步 GPU 回读，只适合在同一环境比较。

[独立计时](logs/bay.log)中，1600 × 900 页面 DOM 就绪 1.14 秒，首次可信点击 5.75 秒，页面响应确认 6.02 秒，首次观察到 3D 机库 6.02 秒。首版对应的 3D 机库读数为 3.87 秒。本版增加了贴图解码、服装生成与着色器编译。八句选择语音和基地广播均播放了独立非静音缓冲。

| 1600 × 900 机库 | 首版中位数 | 当前中位数 | 当前绘制调用 | 当前三角形 | 几何体 / 纹理 |
|---|---:|---:|---:|---:|---:|
| 自动 | 657 ms | 710 ms | 152 | 147,918 | 56 / 24 |
| 流畅 | 383 ms | 416 ms | 152 | 147,918 | 56 / 24 |
| 高清含实时倒影 | 1,546 ms | 1,516 ms | 275 | 194,166 | 56 / 25 |

每档热身后采五帧。短测存在波动，高清档读数接近首版。自动和流畅档实测耗时增加。首次加载时机库首页会先显示封面。电脑建议启用硬件加速。

## 复现

源码提交为 `0446962ede54f44539c78a9020dc95b8106ae06b`。[各脚本退出码](logs/results.txt)以最后一次执行为准。需要 Python、FFmpeg、Playwright、Chromium 和仓库历史中的测试 5 提交。构建不需要下载角色资源。重新打包会改变 ZIP 条目时间，使用随交付版本提供的 [SHA-256](../SHA256SUMS) 核对下载文件。

```bash
cd vector
python build.py
python test_cast.py
python test_portraits.py --capture
for suite in operators passives hangar account restore faults resilience voyage game gear icons touch port fronts assets extraction runs team contracts balance audit range hold seeds loot modes
do
  python "test_${suite}.py" || exit 1
done
python test_bay.py
sha256sum Skybreak.html Skybreak.zip
git diff --check
```
