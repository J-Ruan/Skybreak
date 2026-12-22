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
