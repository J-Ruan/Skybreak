# 破空行动 · 风暴初霁

**评审候选，未签收**　[单文件 HTML](https://github.com/J-Ruan/test1/raw/399bceb6a0d3e8e846c3ec6dc6d57ed1e57fcf21/dist/Skybreak.html) · [离线 ZIP](https://github.com/J-Ruan/test1/raw/399bceb6a0d3e8e846c3ec6dc6d57ed1e57fcf21/dist/Skybreak.zip) · [源码](https://github.com/J-Ruan/test1/tree/399bceb6a0d3e8e846c3ec6dc6d57ed1e57fcf21/src) · [校验值](https://github.com/J-Ruan/test1/blob/399bceb6a0d3e8e846c3ec6dc6d57ed1e57fcf21/dist/SHA256SUMS)
**[性能复核](performance.md)**　战斗帧耗 30/40 组通过，原生响应 69/72 项通过。默认新档首击与画面回放通过，仍有性能退步和未完项。


## 交接与处置

| 版本 | 实际交付与发现 |
|---|---|
| [重构前 11b3e82](../player-experience-revision/) | 固定对照。以 197d790 交接，已有七轮玩法和玩家体验修订。 |
| [接手 6ba30ed0，游戏 32820bd3](../afterstorm-32820bd3/) | 已有七处 3D 和可玩双包。七个战斗批次超线，默认首击慢，人物贴图预热影响战斗轨迹，短屏出现遮挡。交付缺五份结果表。完整保留原记录。 |
| [接续初版 bfce82dc](../afterstorm-bfce82dc/) | 完成预热分流、射线优化、机位与材质细化，五条路线轨迹一致，19 个静态机位通过。[动态回放](../afterstorm-bfce82dc/logs/pixel.txt)中十个采样画面有差异，停测并留档。[320 竖屏演练键](../afterstorm-bfce82dc/scroll/scroll.json)要上滑 31 像素才完整。 |
| 399bceb6 | 第一人称渲染与 11b3e82 源文件完全一致，保留 5 厘米几何余量。竖屏优先显示演练，人物故事和统计可滚动查阅。新一轮证据独立绑定这一版。 |

[前一份工程记录](../afterstorm-bfce82dc/README.md) · [技术试验和反例](../afterstorm-bfce82dc/continuation/) · [外测范围](external.md)

### 三条试玩路线

1. 原封面进入游戏 → 干员 → 雷霆 → 检视 → 确认并返回。军械库选 P90，旋转并装备。市场先取消购买，再购急救包。回仓库查看实物，到档案查看第一章。
2. 黑潮撤离 → 准备出发 → 练习局，填 73，切换晴天和夜间雷暴，开始练习。按 J 开火，按 P 暂停，退出并确认，回基地。正式出发会结算自有物资。
3. 团队竞技选配置开战，退出后选经典五波。靶场可直接练枪，角落创意工坊保留爆破和大逃杀。试试竖屏干员技能下的能力演练。

### 数据与回退

请先在仓库账单中导出备份。用独立浏览器资料测试，不覆盖旧 HTML。回退时关闭运行页，取 [接手包](https://github.com/J-Ruan/test1/raw/32820bd31eccc39fd6a4dd654d34a6e83dbf68fa/dist/Skybreak.zip) 或 [原包](https://github.com/J-Ruan/test1/raw/11b3e82dbaeb763d2fe33b6a2c5fcf59daaf521f/dist/Skybreak.zip)，按原路径打开，确认仓库、档案、币和待结算。浏览器可能隔离不同本地文件的存储。

新增几何与材质均在[源码](../../../src/)中生成，未加入第三方运行依赖。保留[项目许可](../../../LICENSE.md)、[原始资源](../../../assets/)、[Three.js](../../../assets/THREE-LICENSE.txt)、[Russo](../../../assets/russo-license.txt)及[语音许可](../../../assets/comms/KOKORO-LICENSE.txt)，按 [build.py](../../../build.py) 构建，概念图仅供设计对照。

[游戏树与回退点](lineage.txt) · [运行索引](runs.tsv) · [轨迹和画面原始数据](pixels/) · [复验结果](logs/pixel.txt)

移动交火的五条路线各有 150 帧。逐帧对照轨迹，逐景检查 20 次完整 RGBA 回读，100 张全部同指纹。对照侧是已留存的 11b3e82 原样本，候选侧全部重采，无容差。本检查不计时，战斗性能另测。

## 新档与触控

[回读](freeze/remote.txt) · [复建](freeze/clean.txt) · [默认新档原件](first-click/) · [三对复算](first-click/summary.txt) · [触摸事件](scroll/scroll.json)

同机 Chromium 软件绘制，默认空档各启动三次，按旧新、新旧、旧新交错执行。进入游戏到基地按钮可点的中位数慢 502.8 毫秒，三对中后两对较慢。准备到弹出清单及准备到可点三对均没有连续退步，默认首击判定通过。DOM 检测不能证明物理屏显延迟。完整原生路径另计。

| 时间段，毫秒 | 2ce317c | 399bceb6 |
|---|---:|---:|
| 进入 → 基地按钮可点 | 2614.7 | 3117.5 |
| 按准备 → 清单出现 | 705.1 | 187.7 |
| 进入 → 清单出现 | 5587.0 | 4765.1 |
| 按准备 → 免费出发可点 | 2442.4 | 545.4 |

320×568 演练键从滚动 31 像素才能完整命中，变为无需滚动即可命中中心和四边。以真实触控分发事件直接点击按钮坐标，核对一次触发、选中雷霆、技能训练、无正式出击或资产变更。

| 接续初版 | 本版首屏 | 轻点后 |
|---|---|---|
| ![](../afterstorm-bfce82dc/scroll/before.jpg) | ![](scroll/before.jpg) | ![](scroll/range.jpg) |
## 实机画面

[连续有声实录与时间码](film.md) · [三组参考与本包逐页切换](compare.html) · [逐项差距](visual.csv) · [开发沿革与旧例校验](lineage.txt)

![接续版基地，1920×1080 自动画质实机原帧](film/after-1920x1080/01.jpg)

| [干员](film/after-1920x1080/02.jpg) | [军械库](film/after-1920x1080/03.jpg) | [仓库](film/after-1920x1080/04.jpg) |
|---|---|---|
| ![](film/after-844x390/02.jpg) | ![](film/after-844x390/03.jpg) | ![](film/after-844x390/04.jpg) |
| [市场](film/after-1920x1080/05.jpg) | [档案](film/after-1920x1080/06.jpg) | [出发](film/after-1920x1080/07.jpg) |
| ![](film/after-844x390/05.jpg) | ![](film/after-844x390/06.jpg) | ![](film/after-844x390/07.jpg) |

## 验收记录

[界面探针](probe/probe.json) · [19 个画质切换机位](clips/pixels.json) · [声音传递](dsp/transfer.json) · [枪声打断](bolt/result.json) · [执行结果](status) · [环境和对照版本](matrix/environment.json)

五张表分别记录 [Beta 7](B7.csv)、[修订](B7R.csv)、[最终修订](B7F.csv)、[玩家体验](UX.csv)和[全局美术](ART.csv)。按实测进度更新，保留原编号。对应证据没有齐备的条目保留待补验。外测由[现场记录](external.md)单独判定，未填任何模拟答卷。

## 操作与账本

- [三个新档](first/)分别两步进入黑潮、经典、团队并开火。未自动部署。每个临时档开火后余额仍为 10,000。
- [旧档和同名实物](upgrade/ledger.json)保留完整物品 ID，练习不扣物资。正式带入放弃后重开币余额 9,123。[混合带入](risk/ledger.json)显示重型弹 584、饮料 130、合计 714 与实扣 0。放回改为 584，取消恢复。另一个临时档[批售和重开](stock/report.json)余额 9,862。
- [三枪试射](film.md)核对装备 ID、实际配件和 J 开火后的发数，保留三次工坊程序恢复页签事件。音频 111 个缓冲的[原版、线程、回退和中断路径](pcm/)逐一吻合，包括随后使用的随机状态。
- [切换测试](proof/positions.json)核对 63 组构图显示、原始尺寸及图片加载，proof 目录的半透明叠层只供对齐参考。实机原帧在 film 目录。

## 跨输入路径

[99 条操作与账本](routes.csv)覆盖 9 组[模拟触摸尺寸](paths/)和 1366×768 的[鼠标](mouse/runs.json)、[键盘](keyboard/runs.json)。同一套 9 路径进入真实游戏，在受控模拟时钟下主动退出。44 条练习的资产前后一致，55 条正式各增一份战报。全部返厅无残留。此组爆破走购买，大逃杀走跳伞，其他四模式实测开火。主动退出与自然结局分别检查。

[六机位旋翼投影](headroom/checks.json)每处转 360 个角度，未记录盔部相交。[四档上下文丢失和恢复](restore/result.json)覆盖低、自动、高、极高，逐档查进入、转屏、港区、恢复与返回，20 个观察点均无 WebGL 错误。

## 额外核对

- [1600×900](crew/1600x900/audit.json)、[320×568](crew/320x568/audit.json)、[568×320](crew/568x320/audit.json)、[844×390](crew/844x390/audit.json) 合计 105 处控件的 525 个中心和边缘探针通过。桌面实际选中八人、十四把主枪及六章。[章节实物](clues/checks.json)与[仓库选物、市场和预报](retail/steps.json)分别留档。
- [八次能力演练](drill/actions.json)逐人检查检视、复位、开火、按 U 和退出。三人直接启用，四人待确认部署。猎鹰开火后第一次测距未命中有效目标。八次人物和技能编号均匹配，币 10,000，正式出击均未登记。
- [旧定位脚本](logs/random.txt)假定人物纹理还没隔离，改前断言不适用于已修复版本，未启动浏览器。改用[同一观测逻辑对照三份成品](random-final/results.json)。集镇起跑时原版、接手版、本包累计抽取随机数 16,467、16,507、16,467 次。前十次记录后为 16,964、17,004、16,964。原版与本包的状态、动作与坐标一致。基地激活时预热次序有变化，未要求菜单中间状态一致。
- [五项单独补测](deploy/actions.json)只补首次未确认的技能。对未击倒的靶子按 U，猎鹰标记了 10 米处的目标，标记位置与靶子一致。其余四人分别按 U 预览并再次按 U 确认，检查次数扣一、模型加入场景以及生效时间。[医疗信标](deploy/used-2.jpg)、[盾板](deploy/used-3.jpg) 240 耐久、[离岸支援](deploy/used-4.jpg)已开始倒计时、[炮台](deploy/used-6.jpg)剩 23 发。每次返厅检查临时档未登记、仓库无新增、余额未变。

## 后续发现

[历史功能复测](regression.md)发现只提供 WebGL 1 时部分物体的片元着色器编译报错。该项阻断本包，完整保留已经采集的原生时延、帧耗、逐页影像和子命令。剩余长测改在修订版执行，未采集的项目不记通过。
