# 破空行动 · 风暴初霁接续记录

[下载离线 ZIP](https://github.com/J-Ruan/test1/raw/bfce82dcf496a1ad3de5defd41d256bf82633280/dist/Skybreak.zip) · [下载单文件 HTML](https://github.com/J-Ruan/test1/raw/bfce82dcf496a1ad3de5defd41d256bf82633280/dist/Skybreak.html) · [源码](https://github.com/J-Ruan/test1/tree/bfce82dcf496a1ad3de5defd41d256bf82633280/src) · [校验值](https://github.com/J-Ruan/test1/blob/bfce82dcf496a1ad3de5defd41d256bf82633280/dist/SHA256SUMS)

游戏提交 `bfce82dcf496a1ad3de5defd41d256bf82633280`，仅在 review 评审。**未签收**。正式下载及历史版本不变。新包与前包的记录按 HTML 校验值分开。

## 接手核查

接手点 [6ba30ed0](https://github.com/J-Ruan/test1/tree/6ba30ed0256bf0d3b775fcc071629edfb44ecd55)。[32820bd3 的原始报告、录像和失败样本](../afterstorm-32820bd3/)整体保留。后八次提交未继续修改游戏。已有七页真实 3D、原封面、三主入口、出发、交易和回厅。原游戏重建的 HTML 和 ZIP 与仓库一致。尚有 [7/40 战斗帧耗超线、默认首击退步、轨迹和像素不一致](../afterstorm-32820bd3/performance.md)、[短屏遮挡、材质和构图差距](../afterstorm-32820bd3/visual.csv)。五份共 196 项的验收结果未交齐。旧版进程资源不足的失败保留，取证程序的失败和游戏缺陷分别判读。

## 本版变化

- 将加载人物贴图时 Three 的对象标识生成隔离到装饰随机流。枪械轮廓保留 5 毫米近切面。训练场只剔除整件在视锥外的实例，远山在反射时恢复完整索引。未改弹道、AI 或准星辅助。
- 预生成音效可在独立线程完成，成组提交音频数据与随机状态。早到的输入仍能同步解锁。首帧出现长时间图形等待后，优先调度输入，导航、拖动和检视可随时打断。出发清单等待仓库写锁时暂停提交新机库帧。
- 缩短声音遮挡查询，保留车辆局部坐标判定、墙体最近命中和独立的 64 个声部。保留原 WASM 内核。
- 按实际热区取景，调整救援机旋翼、驾驶舱与机库地面。增加盔沿橙带、眼部反光、军械柜灯、红色医疗包、商人针织帽和柜台接触阴影、档案纸质相片与记录仪磨损、码头水面和雨窗折射。清单、章节和预报仍由原来的数据控制。

## 体验与回退

进入游戏 → 干员 → 雷霆 → 检视 → 确认返回。到军械库旋转 P90 并装备。市场内先取消购买再选择急救包，回仓库确认入库。到云港档案看主线第一章。黑潮撤离 → 准备出发 → 练习局，填编号 73，切晴天和夜间雷暴后出发，按 J 开火。按 P 暂停，退出并确认，返回基地。

请在独立浏览器档案试玩。备份后关闭所有运行页，另取 [接手包](https://github.com/J-Ruan/test1/raw/32820bd31eccc39fd6a4dd654d34a6e83dbf68fa/dist/Skybreak.zip) 或 [重构前原件](https://github.com/J-Ruan/test1/raw/11b3e82dbaeb763d2fe33b6a2c5fcf59daaf521f/dist/Skybreak.zip)，核对仓库、余额、档案及待结算。浏览器可能隔离不同本地文件的存储。

同版验收正在进行。前版和开发试验的成绩不计入本包。真人、实体设备、耳机及外放需独立复核。

## 同版复验

[测试机](host.txt) · [版本](matrix/environment.json) · [GitHub 回读](freeze/remote.txt) · [独立工作树复建](freeze/clean.txt) · [运行记录](runs.tsv) · [实机外测条件](external.md)

- [默认空档第一次点击](first-click/summary.txt)使用原评审工具复算三对，单位为毫秒。进入至基地可点 3440.1 → 2510.1，按准备至清单 DOM 587.0 → 170.8，进入至清单 DOM 6661.7 → 4533.1，按准备到免费出发可点 2742.9 → 387.5。DOM 时间不代表显示器已经呈现。完整响应与战斗帧耗另判。
- [工坊实点、52 个窗口和估值](probe/probe.json)通过[原门槛](logs/gate-ui.txt)。[三个地图高低画质往返](clips/pixels.json)对照 2b9e511，19 个完整画面均为零差异。
- [混音传递](logs/dsp.txt)和 [M24 首发后近战打断](bolt/result.json)通过。首次执行脚本两参数反序，未启动游戏，保留[失败日志](logs/bolt.txt)。已调整顺序，后续记录为 bolt-fixed。
- 录像仅用来查布局、交互和声音时间线。计时时单独串行跑浏览器。非计时的动画读回使用已归档且指纹一致的 11b3e82 原侧，不复制任何旧耗时作为新成绩。

## 实机画面

[连续有声实录与时间码](film.md) · [三组参考与本包逐页切换](compare.html) · [逐项差距](visual.csv) · [开发沿革与旧例校验](lineage.txt)

![接续版基地，1920×1080 自动画质实机原帧](film/after-1920x1080/01.jpg)

| [干员](film/after-1920x1080/02.jpg) | [军械库](film/after-1920x1080/03.jpg) | [仓库](film/after-1920x1080/04.jpg) |
|---|---|---|
| ![](film/after-844x390/02.jpg) | ![](film/after-844x390/03.jpg) | ![](film/after-844x390/04.jpg) |
| [市场](film/after-1920x1080/05.jpg) | [档案](film/after-1920x1080/06.jpg) | [出发](film/after-1920x1080/07.jpg) |
| ![](film/after-844x390/05.jpg) | ![](film/after-844x390/06.jpg) | ![](film/after-844x390/07.jpg) |

### 另外两条试玩路线

1. 进入游戏 → 团队竞技 → 选择配置开战 → 开火 → 暂停退出 → 回基地选经典五波。两场使用各自的装备，核对仓库未扣实物。
2. 大厅 → 训练靶场 → 试射并返回 → 创意工坊 → 爆破或大逃杀 → 选练习 → 返回。确认原封面、靶场独立入口和三个主玩法都保留。

本次新增几何、雨窗、材质和光照用[源码](../../../src/)程序生成。未增加外部运行时资源。保留[项目许可](../../../LICENSE.md)、[原始资源](../../../assets/)、[Three.js](../../../assets/THREE-LICENSE.txt)、[Russo](../../../assets/russo-license.txt)与[语音许可](../../../assets/comms/KOKORO-LICENSE.txt)。按 [build.py](../../../build.py) 内嵌资源重建。概念图仅在比稿器里读取。
