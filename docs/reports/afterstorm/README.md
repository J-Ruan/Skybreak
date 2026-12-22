# 风暴初霁 · 评审候选，未签收

## 当前修订候选 32820bd3

[离线 ZIP](https://github.com/J-Ruan/test1/raw/32820bd31eccc39fd6a4dd654d34a6e83dbf68fa/dist/Skybreak.zip) · [单文件 HTML](https://github.com/J-Ruan/test1/raw/32820bd31eccc39fd6a4dd654d34a6e83dbf68fa/dist/Skybreak.html) · [完整源码](https://github.com/J-Ruan/test1/tree/32820bd31eccc39fd6a4dd654d34a6e83dbf68fa) · [构建校验](freeze/local.txt) · [七页操作与渲染](engineering.md) · [实测回归](regression.md) · [返厅长测](memory.md) · [原始运行索引](runs.tsv)

本包修复 M24 开枪后中断动作时的异常，调整出发页绘制与空间混音，恢复图形上下文时重新生成环境反射。以下旧包只用作对照。开发试验包含超线、驱动超时、设备错误和未采用的黑屏实验。[同版战斗和响应](performance.md)未通过，40 组中 7 组超线，默认首击至面板 DOM 仍慢。其余复验和独立比稿进行中。没有真人及实体设备签收。请按下方三条路线试用，勿将临时档覆盖到自己的正式档。

### 同路线实机

[七页比稿工具](compare.html)在仓库本地副本内打开。参考图与原帧分开读取。窗口变化时按画幅缩放，切到 0 或 100 可直接看原图。八段有声录像使用 Chromium 的呈现帧和游戏音频，未插入宣传图。软件渲染慢帧、场景加载与录屏间隔均保留。网页预览视频如有大小限制，请点 Download raw file。

| 画幅 | 改前 11b3e82 | 评审 32820bd3 | 同次采集原图 |
|---|---|---|---|
| 1920x1080 | [实录](film/before-1920x1080.mp4) | [实录](film/after-1920x1080.mp4) | [七页与出发返厅](film/after-1920x1080/) |
| 844x390 | [实录](film/before-844x390.mp4) | [实录](film/after-844x390.mp4) | [七页与出发返厅](film/after-844x390/) |
| 568x320 | [实录](film/before-568x320.mp4) | [实录](film/after-568x320.mp4) | [七页与出发返厅](film/after-568x320/) |
| 320x568 | [实录](film/before-320x568.mp4) | [实录](film/after-320x568.mp4) | [七页与出发返厅](film/after-320x568/) |

[帧耗历次分组](history-cost.md) · [同输入回放](pixels/) · [实体设备和真人复验办法](external.md) · [逐页差异](visual.csv) · [短屏、随机序列、切面与性能隔离试验](isolation/)

**回退**　导出备份，完全退出当前文件，从独立目录启用[接手原件](https://github.com/J-Ruan/test1/raw/11b3e82dbaeb763d2fe33b6a2c5fcf59daaf521f/dist/Skybreak.zip)。如浏览器隔离不同目录的存储，先在临时用户配置下验证导入并核对账本与待结算，再切换。不并行运行多个版本。

## 七页初测包 · [38 组实测及修订原因](b912ef1b/frozen.md)

[游戏 b912ef1b](https://github.com/J-Ruan/test1/tree/b912ef1be3479f0553952b4a008d129f021ebe0d)　[下载 ZIP](https://github.com/J-Ruan/test1/raw/b912ef1be3479f0553952b4a008d129f021ebe0d/dist/Skybreak.zip)　[下载 HTML](https://github.com/J-Ruan/test1/raw/b912ef1be3479f0553952b4a008d129f021ebe0d/dist/Skybreak.html)　[校验值](https://github.com/J-Ruan/test1/blob/b912ef1be3479f0553952b4a008d129f021ebe0d/dist/SHA256SUMS)　[开发试验与反例](trial/)　[运行索引](runs.tsv)

- 从橙色「进入游戏」开始，用手指转动干员，进入干员页检视，再到军械库切换主枪、旋转和缩放。
- 用临时档打开市场，预览枪械后取消，购买一份医疗品，再到仓库核对。打开档案，依次查看六章桌面线索。
- 选黑潮撤离，点准备出发，改为练习局，展开指定场景，填 73，切换晴天与夜间雷暴，观察港口和预报，再出发开火。正式局会按正常规则结算，请先备份存档。

冻结只锁定受测字节。首包、开发试验与冻结验收分列。实体设备与真人仍须独立复核。需要回退时先导出存档，另取[前版原件](https://github.com/J-Ruan/test1/raw/11b3e82dbaeb763d2fe33b6a2c5fcf59daaf521f/dist/Skybreak.zip)，不要混用两个页面同时写档。

## 首包

固定游戏 [fc0a9898](https://github.com/J-Ruan/test1/tree/fc0a98980dd4cae3a645e040171c4c424edc58ad)　[ZIP](https://github.com/J-Ruan/test1/raw/fc0a98980dd4cae3a645e040171c4c424edc58ad/dist/Skybreak.zip)　[HTML](https://github.com/J-Ruan/test1/raw/fc0a98980dd4cae3a645e040171c4c424edc58ad/dist/Skybreak.html)　[校验](https://github.com/J-Ruan/test1/blob/fc0a98980dd4cae3a645e040171c4c424edc58ad/dist/SHA256SUMS)

在新浏览器档案中点「进入游戏」，可拖转角色。点干员检视雷霆，确认返回后到军械库选 P90，再回基地。点准备出发，保持免费包，出发后按 J 开火。P 暂停，退出并确认放弃，回到基地。免费包默认正式入局，练手请选择练习。旧档建议先导出备份。

1600×900 自动档，无页面替换，无图像合成。以下是 Chromium 软件渲染实机截图。动作随时间变化，旧版和首包均为同一导航、角色和枪械，构图随新机位改变。

| 页面 | 11b3e82 | 首包 |
| --- | --- | --- |
| 基地 | ![](early/before/01.jpg) | ![](early/slice/01.jpg) |
| 雷霆 | ![](early/before/02.jpg) | ![](early/slice/02.jpg) |
| P90 | ![](early/before/03.jpg) | ![](early/slice/03.jpg) |

[原件](early/before/flight.json) · [操作时间与 WebGL](early/slice/flight.json) · [检视](early/slice/02-inspect.jpg) · [选择装备](early/slice/07.jpg) · [开火](early/slice/08.jpg) · [返厅](early/slice/09.jpg) · [试验及失败](trial/) · [采集索引](runs.tsv)

机库使用程序建模、湿地面着色、灯光、反射和真实骨骼。枪架读取原枪模与装配。早期旋翼与脸重叠，调整桨盘及握枪姿势后仍需检查各角度。仓库、市场、云港档案、出发页与其余页面尚未集成。定向开关声试验集镇和十人开局仍有超线。新档单对准备点击至面板从 635.2 降到 200.2 ms，但至可点从 656.7 升到 939.6 ms，不能判合格。全矩阵、原生响应、长测、196 项、实体设备、盲测及独立比稿均未签收。回退请使用 [原受审包](https://github.com/J-Ruan/test1/raw/11b3e82dbaeb763d2fe33b6a2c5fcf59daaf521f/dist/Skybreak.zip)，在独立档案验证备份。
