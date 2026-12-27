# 开发与验证

发布基线为 [v0.1.1 · 暗流](../../CHANGELOG.md)。[源码地图](modules.md) 按系统列出文件。开发从 `develop` 开始，在 `review` 核验，正式入口由 `main` 维护。保留原有脚本路径与构建顺序。

## 取得精简工作目录

日常开发可用浅克隆省去历史视频和原始测试数据的下载。

```sh
git clone --branch develop --depth=1 https://github.com/J-Ruan/Skybreak.git Skybreak
cd Skybreak
```

使用 Python 3、带 libwebp 的 FFmpeg。日常构建直接使用已处理的资源，不必重新生成角色或音频。构建前先核对检出包，防止把本地修改误作原版。运行以下操作会重建 `dist/`。

```sh
python tests/verify.py
python build.py
python tests/verify.py
git diff --exit-code -- dist
```

一致性验证适用于同版复现。不同环境的编码器可能产生不同输出。若有差异，先核对依赖和内容，勿直接覆盖正式校验表。

## 浏览器测试

测试使用 Python Playwright 和 PATH 中的 `chromium`。资源解码核对另需 Node.js 18+，逐像素对照另需 Pillow。测试在隔离的临时浏览器中进行。无需玩家档案，勿将私人备份放到仓库中。

| 场景 | 命令 | 检查项 |
| --- | --- | --- |
| 构建产物 | `python tests/verify.py` | 两份 SHA-256、ZIP 文件列表与 HTML 字节 |
| 冷启动与动画 | `python tests/first_light.py --deploy` | 仅回环地址，真实时钟，记录首屏、动画、长任务与练习局出战。加 `--fallback` 检查禁用 Worker 的情况 |
| 大厅画面对照 | `python tests/first_light_pixels.py test-output/v7-base.html` | 先从 `65a4e12` 导出基线 HTML，对比三种固定视角的颜色缓冲，见[性能专项](../design/first-light.md) |
| 断网启动 | `python tests/zip_launch.py` | 解压、离线内存路由、封面、大厅、大逃杀跳伞、返回与刷新 |
| 机库与港区 | `python tests/quay.py` | 离线检查八名干员近景和背包、站姿与握点、封面及局外鼠标水纹、六种尺寸的市场、买卖、仓库、档案、14 把主武器取景、昼夜天气及闪电设置。加 `--capture` 在 `test-output/riverwatch/` 保存本地截图 |
| 小屏大厅与天气 | `python tests/quay.py --touch` | 模拟触控，核对横竖屏靶场及出发按钮的可点击区域，逐项切换 14 个天气选项 |
| 无损资源与配音 | `python tests/voice_assets.py` | [暗流与中文语音](voice-master.md)、66 个片段、台词、峰值、首尾和音乐内嵌 |
| 声音 | `python tests/mix.py` | [大厅配乐与脚步](quiet-harbor.md)、静音、试听、动态混音、脚步与播报优先级、字幕、断网本地选曲与损坏文件回退 |
| 六种玩法 | `python tests/modes.py` | 分别进入、射击、渲染、暂停、返回、检查残留对局。可追加单个模式名 |
| 雾线 · 实战 | `python tests/veil.py` | 夜港零开火回收、复盘、三种投掷物与存档隔离 |
| 雾线 · 规则 | `python tests/veil_rules.py` | 反弹预判、声诱与震荡、掩体、评级、波次和模式边界 |
| 雾线 · 触屏 | `python tests/veil_touch.py` | 投掷、取消、回收、退出与竖屏入口。三项均可加 `--capture` |
| 猎网 · 实战 | `python tests/hunt.py` | 三场演习开火通关、回放、重试、失败、超时、存档隔离 |
| 猎网 · 小队 | `python tests/hunt_ai.py` | 无线电、干扰、遗忘、让出枪线、压制、救治、狙击锁定 |
| 猎网 · 触屏 | `python tests/hunt_touch.py` | 触控进入、暂停、横竖屏复盘和返回。三项可加 `--capture` |
| 交火 · 枪械 | `python tests/crossfire.py` | 15 把武器、换弹中断、开镜、动作、擦身、破甲与头部命中 |
| 交火 · 触屏 | `python tests/crossfire_ui.py` | 触屏输入、偏好保存、贴墙开火、材质和翻越。两项均支持 `--capture` |
| 原首页旧档 | `python tests/save_upgrade.py` | Beta 2 读取匿名样例，同源切换新版、刷新、新环境导入，核对资产和进度 |
| 历史兼容 | `python tests/test_upgrade_b15.py` | Beta 1 导出、当前版本导入、一次结算、刷新后防重。附加 `--density` 检查动态分辨率 |
| 撤离专项 | `python tests/revision_ledger.py test-output/ledger path/to/old.html` | 需要空输出目录和旧版 HTML，覆盖采购、估值、练习与正式结算 |

存档测试需要历史标签。浅克隆只获取对应的游戏对象即可。

```sh
git fetch --depth=1 --filter=blob:none origin tag skybreak-beta-1 tag skybreak-beta-2
python tests/save_upgrade.py
python tests/test_upgrade_b15.py
```

撤离专项使用 `11b3e82dbaeb763d2fe33b6a2c5fcf59daaf521f` 的 `dist/Skybreak.html`。可在完整历史中导出为测试输入。输出目录每次请用新名称。

```sh
mkdir -p test-output
git show 11b3e82dbaeb763d2fe33b6a2c5fcf59daaf521f:dist/Skybreak.html > test-output/old.html
python tests/revision_ledger.py test-output/ledger-01 test-output/old.html
```

`tests/zip_launch.py --local` 需要浏览器允许 `file://`。默认断网路由不验证本地文件访问策略。六模式采用固定步长，不用于帧率结论。自动化不覆盖所有实体设备。

## 维护资料

- [第七轮试玩版《雾线》](../design/veil.md) 记录港区战术投掷物、雾线回收与复盘操作。
- [第六轮试玩版《猎网》](../design/hunt.md) 记录港区小队协作、三场实战演习与战术复盘。
- [第五轮试玩版《交火》](../design/crossfire.md) 记录操作、测试场景、验证结果和已知限制。

- [美术优化](../design/afterstorm/README.md) 保留原图、实机对照、精修意见和复核方式。
- [历史资料](../archive/README.md) 依照当时提交检索。旧版任务书、脚本、全量日志、视频和测量原件均可追溯。
- 新测试输出暂存 `test-output/`。关键信息包括候选提交、游戏摘要、环境、结果、失败和未测范围。

## 第十轮「清晰行动」测试分支

[功能与限制](../design/clear-action.md) · [重建说明](../design/harbor-recovery.md)

浏览器检查需要 Python Playwright 和 chromium。存档迁移脚本额外依赖 skybreak-beta-2 标签，源码压缩包本身不含 Git 历史。

```sh
mkdir -p test-output
python tests/clarity.py
python tests/clarity_limits.py
python tests/harbor9.py
python tests/modes.py
python tests/mix.py
python tests/save_upgrade.py
python tests/zip_launch.py
```
