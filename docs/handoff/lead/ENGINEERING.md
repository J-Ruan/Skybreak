# 工程交接 · 从界面追到真实状态

[负责人交接](README.md) · [完整模块表](../../development/modules.md) · [构建与测试](../../development/README.md) · [独立评审](REVIEW.md)

本文按 v0.1.0 的代码编写。先定位函数，再读周边调用。用 GitHub 搜索文件名时请确认所选分支，旧标签中的 `vector/` 是另一套目录布局。

## 1　工程怎样变成一个离线游戏

- [build.py](../../../build.py) 读取 [page.html](../../../src/page.html)，按明确的顺序拼接 CSS 和经典脚本，并嵌入 Three.js、字体、纹理、人物几何、语音与混音模块。共享变量依赖脚本装配顺序。新增文件要接入构建。仅放进 `src/` 不会自动加载。`src/test_*.js` 是辅助脚本。
- 当前成品是 `dist/Skybreak.html`。ZIP 根目录只有这一个同名 HTML。不要手工修改打包产物、改名后丢掉旧路径说明或引入必须联网的资源。脚本中的内部 `version=9`、存档模式版本与发行名 v0.1.0 有不同用途。
- `tools/` 用于重新制作素材，常规开发无需运行。修改 [mix.c](../../../src/mix.c) 时单独检查对应的 `assets/mix.wasm`，普通构建只读取现成的二进制。外部素材按 [LICENSE.md](../../../LICENSE.md) 和各目录的来源声明处理。原创部分尚未另行指定开源许可。
- 当次交接用 Python 3.12.14、FFmpeg 7.1.5 在独立副本重建成功。环境中有 Chromium 156、Python Playwright 1.62.0。它们是可复现参考，其他环境先检查 `ffmpeg -encoders` 是否包含 libwebp，以及 `chromium` 是否在 PATH 上。

### 一次安全的同版重建

先用 `git status --short` 核对改动。以下命令只重建已提交的 HEAD，适用于核查基线。检查尚未提交的功能时应改用包含相应改动的独立副本。

```sh
set -eu
python tests/verify.py
scratch=$(mktemp -d)
git archive HEAD > "$scratch/base.tar"
tar -xf "$scratch/base.tar" -C "$scratch"
python "$scratch/tests/verify.py"
python "$scratch/build.py"
python "$scratch/tests/verify.py"
cmp "$scratch/dist/Skybreak.html" dist/Skybreak.html
cmp "$scratch/dist/Skybreak.zip" dist/Skybreak.zip
```

同版若不一致，保留原包，检查资源、FFmpeg 编码器、ZIP 内文件名和构建环境。对已批准改变的游戏，先理解差异和验证行为，再更新候选清单。不能用新生成的清单证明它与旧版相同。

## 2　启动、交互、渲染和退出

| 入口 | 实际路径 | 常见故障与检查 |
| --- | --- | --- |
| 头盔封面 | [controls.js](../../../src/controls.js) 的 `showCover()`、`#introGate`、`#enterGame` | 保留原图和橙色按钮，点击、Enter、空格都应只触发一次。空闲预热允许解码，不应提前开局、播放、落档或锁鼠标 |
| 进基地 | [engine.js](../../../src/engine.js) 的 `prepareBay()`、`buildBay()` → [lobby.js](../../../src/lobby.js) 的 `frame()` | 先建立基地，战场可稍后加载。区分界面已经显示、按钮可点击、实际 3D 已呈现三个时点。推荐 WebGL 2，保留已有降级处理和存档救援 |
| 模式与准备 | [modes.js](../../../src/modes.js) 的 `syncMode()`、[dispatch.js](../../../src/dispatch.js) 的 `dispatchUI`、`controls.js` 的 `act()` | 三主卡、独立靶场与创意工坊要能按实体按钮操作。选中、预览、确认购买和正式扣除分开测 |
| 进入战斗 | `controls.js` 中的 `start()` → `prepare()` → `lobby.depart()` → `resetGame()` → 首次 `render()` | 正式出击按模式登记。失败检查资源、跨标签锁和写入状态，确认能退回基地再次进入 |
| 每帧 | `controls.js` 的 `loop()`，`engine.js` 的 `tick()`、`render()`、`resize()` | 菜单走 `harborRooms.update()` 和 `presentBase()`。普通战斗分步推进，`s.match` 使用不同时间路径。自动画质会调渲染密度，不能把固定时钟等同真实帧率 |
| 暂停与回厅 | `pause()`、`proceed()`、`home()`、`leaveField()`、`harborRooms.release()` | 核对 `state`、`panel`、弹层、锁、相机、旧场景和持续输入。关菜单后不能继续开火、自动移动或留下上一局物件 |

调试时先看 `state` 与 `panel`。`s` 是对局，`p` 是玩家，`G` 是战术装备，`pref` 是偏好，`manifest.data` 是当前载入的档案。浏览器里直接改这些量只能用来缩小问题范围，不能代替最终原生输入验收。

## 3　六种模式的差别

[formats.js](../../../src/formats.js) 列出地图、人员、规则和结果类型。[sortie.js](../../../src/sortie.js) 管理一局的事实与结算材料。键位会随模式重新解释。

| 模式 / ID | 玩家入口与玩法 | 关键代码与检查 |
| --- | --- | --- |
| 黑潮撤离 `raid` | 主卡 → 准备 → 练习或正式。黑潮港，10 分钟 | [raid.js](../../../src/raid.js)、[pouch.js](../../../src/pouch.js)、[ledger.js](../../../src/ledger.js)。检查借用与自有、投保、安全箱、撤出和中断 |
| 团队竞技 `team` | 主卡。离线 5 对 5，6 分钟，先得 40 分 | [arena.js](../../../src/arena.js)。独立配置、友军识别、重生保护、战报、旧弹丸归属 |
| 经典五波 `classic` | 主卡。选择推进或驻守，完成五波 | [missions.js](../../../src/missions.js)、[engine.js](../../../src/engine.js)。波次、首领、当局装备和退出重开 |
| 训练靶场 `range` | 独立入口或干员能力演练 | [range.js](../../../src/range.js)、[abilities.js](../../../src/abilities.js)。自由试装和练枪，不能消耗仓库实物 |
| 爆破 `defuse` | 创意工坊 → 潮门枢纽。离线 5 对 5 | [defuse.js](../../../src/defuse.js)、[operation.js](../../../src/operation.js)。购买、换边、部署与解除、中断和观战 |
| 大逃杀 `royale` | 创意工坊 → 雾脊群岛。16 / 32 人 | [royale.js](../../../src/royale.js)、[supply.js](../../../src/supply.js)、[islands9.js](../../../src/islands9.js)。跳伞、落点、物资、圈与名次 |

爆破和大逃杀还共用 [radio9.js](../../../src/radio9.js) 的按键、指令、背包、地图和 HUD。手填种子要检查练习标记。游戏生成了练习数据不代表可以计入正式档案。

## 4　资产与存档，优先级最高

用户的实际记录保留在浏览器中。GitHub 只保留格式代码、游戏和匿名样例。仓库改名不能替用户迁移存档。换浏览器、来源或本地 HTML 路径时，先结束行动，再从原版「仓库 → 账单 / 备份 → 导出完整档案」导出 JSON。在新版同处预览，核对后恢复。导入会替换当前进度，先另存当前档。

1. **格式和恢复。** [profile.js](../../../src/profile.js) 的 `archive.pack/parse/check/hydrate` 负责导出、解析、验证和应用。[ledger.js](../../../src/ledger.js) 的 `manifest` 处理持久化。当前键 `skybreak.manifest.3`，兼容 `.2`、`.1`。旧版备份、上份记录和替换前快照用途各异。保留只读错误和救援路径。损坏、未来版本、在途记录均要验证拒绝逻辑。
2. **防并发。** 旧新版本共用以 `skybreak.manifest.1` 命名的 Web Lock。`acquire()` 会先等已安排的偏好写入。无跨页锁时可能只用临时存储。看到余额正常仍要查 `manifest.memory`、`manifest.blocked`、存储状态和刷新结果。禁止用清空浏览器或真实旧档解决迁移问题。
3. **所有权。** [depot.js](../../../src/depot.js) 与 [depot-ui.js](../../../src/depot-ui.js) 负责交易与界面。出发选中的是预览。正式撤离在首次调用 `render()` 返回后才由 `manifest.begin()` 以物品 `pid` 和对局 ID 登记 `flight`，移出出战物并扣保费。相同物品可以有不同 ID，测试分堆、锁定、拖放和按件选择。
4. **结算。** 撤离按 `flight` 结算，另外四种正式战斗走 `active` 与 `enter/complete`。靶场、撤离练习、工坊练习不应写正式收益或战报。查胜败、主动放弃、超时、刷新、关闭再进、重复回执。核对余额、枪械配件、保险返还与战报序号，正式对局只记一次。
5. **跨日。** [career.js](../../../src/career.js) 的 `rollDay()` 可能合法更换每日任务。整理时匿名样例正好跨日，测试改为先让旧版完成正常刷新再导出。对比同一时点的数据，不可粗暴排除整份成长对象。物品顺序字段是 `order`。

## 5　战斗、声音与操作

- **枪械。** 14 把主武器与 K9。先读 [ballistics.js](../../../src/ballistics.js) 的 `reload/tickMagazine/shoot`，再看 [viewmodel.js](../../../src/viewmodel.js)、[handling.js](../../../src/handling.js) 和 [gear.js](../../../src/gear.js)。经典换弹的 0.20、0.62、0.87 是归一化进度，依次涉及卸匣、装匣、空仓拉栓。检查余弹回收失败、中途换枪、空仓不能抢先开火、动作与声音同步。
- **地图与 AI。** 黑潮港查 `world/harbor/streets/ground`，地形交互看 `breakables/fleet/climate`。工坊关卡检查 `atlas9` 的坐标、碰撞、雷达与寻路一致性。检查敌人是否有可通行路线和时间接近目标。单看击杀数、解除次数或空跑对局无法判断战术表现。
- **音频。** [audio.js](../../../src/audio.js) 管理声音系统，[battleaudio.js](../../../src/battleaudio.js) 管理战场混音和语音，[portmixer.js](../../../src/portmixer.js) 涉及 Worklet 和回退。`dispatch.js` 管出发界面。战场播报素材在 `assets/dispatch/`。检查近远、方向、隔墙、多人交火、静音提示与恢复。
- **触控。** [input.js](../../../src/input.js) 的 `touchPlan` 使用安全区域内归一化坐标，布局按横竖屏保存。验证左右手、五个常用键的单独调整与透明度、三指同时移动瞄准射击、转屏和暂停后的释放，以及雷达和静音警告是否被挡。

## 6　七个界面从哪里改

先看[实机与目标图](../../design/afterstorm/README.md)，解压当前源码后打开该目录的 `compare.html` 可以放大和拖动对照。不要单独搬走 HTML，它引用相邻图片目录。

| 页面 | 优先定位 | 修改时的联动风险 |
| --- | --- | --- |
| 基地 | [hangar.js](../../../src/hangar.js)、[studio.js](../../../src/studio.js)、`lobby.frame` | 雨地反射、逆光与人物遮挡。保留三主卡、旋转、近看和武器检视 |
| 干员 | [portraits.js](../../../src/portraits.js)、`operators.js`、`wardrobe.js`、`assets/cast` | 眼睛独立转动，眼睑与睫毛有形变。八人都要看，不仅检查默认的雷霆 |
| 军械库 | [locker.js](../../../src/locker.js)、`arsenal.js`、`workbench.js` | 武器展示与实际装备、改装、第一人称模型互相核对 |
| 仓库 | [harborrooms.js](../../../src/harborrooms.js) 的 `supply/medicine`，以及 `depot-ui.js` | 选中物与图标一致。不能伪造库存填满画面，备份和危险操作要保留 |
| 港区市场 | `harborrooms.js` 的 `build/trader` | 商人也调用 `portraits.create`。先分清照明、镜头、角色与共享着色器的问题，购买仍须预览确认 |
| 云港档案 | `harborrooms.js` 的 `chart`、`dossier.js`、`career.js` | 道具、任务进度、可领奖励和主操作同步，空奖励不抢视线 |
| 出发准备 | `harborrooms.js` 的 `approach`、`dispatch.js`、`portui.js`、`climate.js` | 港区预报要与实际部署、练习场景一致。练习覆盖不得持久化到正式局 |

四个附属场景共用实时渲染资源，通过 `harborRooms.update/frame/release` 管理切换。不要为每页再开常驻渲染循环，释放时检查共用贴图。装饰变化注意 [neighborhood.js](../../../src/neighborhood.js) 的 `sceneryObjects` 与构建器对 Three.js 随机数的处理。新增美术不能意外推进战斗、巡逻或声音随机序列。
