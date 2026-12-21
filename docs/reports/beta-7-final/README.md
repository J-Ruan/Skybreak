# 破空行动 · Beta 7 最终修订

**Beta 7 最终修订 · 评审候选，38 批中 5 批超线，未签收**

[ZIP](https://github.com/J-Ruan/test1/raw/2b9e511e79ecdfb41669bf12a12dba7f8c433ed6/dist/Skybreak.zip) · [单文件 HTML](https://github.com/J-Ruan/test1/raw/2b9e511e79ecdfb41669bf12a12dba7f8c433ed6/dist/Skybreak.html) · [源码](https://github.com/J-Ruan/test1/tree/2b9e511e79ecdfb41669bf12a12dba7f8c433ed6/src) · [校验值](https://github.com/J-Ruan/test1/blob/2b9e511e79ecdfb41669bf12a12dba7f8c433ed6/dist/SHA256SUMS)

[前后录像与原声](film.md) · [操作与 HUD](controls.md) · [逐批性能](performance.md) · [响应时间](response.md) · [返厅及实弹](memory.md) · [历史玩法](regression.md) · [逐项重放](replay.md) · [历史勘误](history/README.md) · [外测](external.md)

游戏固定为 `2b9e511e79ecdfb41669bf12a12dba7f8c433ed6`。将 ZIP 解压到独立目录，打开 Skybreak.html。保留原头盔封面，点「进入游戏」到实时基地，进入游戏设置中的「触控布局」。本机可验证断网路由，受管浏览器禁止 file 导航，本地文件协议仍需另验。

|验收范围|通过|失败|待补验|失败项|
|---|---:|---:|---:|---|
|[第七轮 74 项](B7.csv)|64|3|7|26、27、64|
|[上次修订 28 项](B7R.csv)|18|4|6|18、19、20、22|
|[本次 32 项](B7F.csv)|22|4|6|15、16、17、22|

三表有交叉，不能把行数相加当成独立实验次数。当前仅供评审。未申请终验，未更改正式版本。没有把硬件缺失、脚本异常或未解决的慢帧记为通过。

## 三条试玩路线

1. **左手雷达**。844×390 横屏，触控布局切左手并保存，依次玩经典五波、团队竞技和黑潮撤离。轻点右上雷达圆心，检查游戏仍在战斗。点左上「更多」再收起，点暂停并继续。换右手复查。[原件扫描](before/radar/rows.json)每组左手在 3,366 个点中误中 2,146 个，[候选两手六组](extra/radar/rows.json)均为 0。
2. **逐键透明度**。将全部调到 37%、开火 55%、互动 0%，再把全部改为 20%。观察明暗预览和各键。点撤销，选开火再点「跟随全部」。保存、重开后互动保持不透明，其余为 37%。旋转查看独立配置。0% 最实，60% 最淡。[编辑预览](extra/fade/follow.png) · [实战按住](extra/controls/fire-down.png) · [取消及导入](extra/archive/archive.json)。
3. **静音与短屏**。关声后进爆破，留意解除进度和最后五秒字幕，移动、转向和开火并用，再中止射击。568×320 选经典，检查「开始行动」无需滚动。320×568 进入撤离查看重量和搜索提示。[静音片](extra/after-warning/warning.mp4) · [七个旧信号](extra/probe/result.json) · [热区与文字](visual/hud7/hud.json)。

|同机固定输入|受审 39487e0|候选 2b9e511|
|---|---|---|
|经典五波左手|![经典原件](before/radar/left-classic.png)|![经典候选](extra/radar/left-classic.png)|
|团队竞技左手|![团队原件](before/radar/left-team.png)|![团队候选](extra/radar/left-team.png)|
|黑潮撤离左手|![撤离原件](before/radar/left-raid.png)|![撤离候选](extra/radar/left-raid.png)|

## 修订与限制

- **触控**。按手型规划仪表及按钮，圆图、方图、提示字框和世界标记分开校验，短屏字幕及交互提示分行。只调整触控底板透明度，独立五键可恢复跟随，沿用原偏好存储与并发保护。九视区、两手与战场状态共 270 组。系统字号和真机安全区仍待验。
- **渲染与声音**。静态批次按视锥更新索引，第一人称仅过滤安全背面，保留切线附近的面。共享不需要独立包络的增益节点，减少逐声部临时分配。固定机位世界画面一致，声音事件相同，PCM 有非零差异。原 7 批超线中 5 批本次达标，仍有集镇首批及十人确认失败，另有集镇确认、雨战首批与静音群岛确认超线。38 批共 114 对，两侧共 34,200 帧，按未舍入值逐批判定。**33 批通过，5 批失败**。
- **状态与响应**。十批 1,230 次返厅未见旧对局和池外模型残留，60 次落地实弹共 120 发。浏览器 Performance 持有的长任务记录增长仍待长时补证。首轮常规进入、设置首声与冷响应、快速暖设置共四项三对都慢，追加时间线显示常规进入后的中心可点时间仍三对都慢。真机、独显、真人听辨、系统最大字号及 file 直开未验。
- **可追溯性**。补证两份遗漏日志，按实际历史提交纠正 16 行指纹，保留原资料、出错记录及[试制迭代](iterations/README.md)。[交接校验](before/integration.txt) · [历史原错](history/failure.txt) · [脚本](../../../tests/audit7final.py) · [证据校验](SHA256SUMS) · [干净检出和六个反例](audit/README.md)。

## 版本与记录

|用途|固定版本|
|---|---|
|接手与原件复现|[原评审 4f31709](https://github.com/J-Ruan/test1/tree/4f3170981501a77365906f3593b863271de339e7) · [合入资料](before/versions.txt) · [原失败](before/status)|
|触控首包|[下载比对](first/read1.txt) · [快检](first/status)|
|本次候选|[下载比对](visual/read2.txt) · [干净复建](package/clean.txt) · [双指纹](../../../dist/SHA256SUMS)|
|分段证据|[帧矩阵](https://github.com/J-Ruan/test1/commit/23ec7e092f6417f844dbc39a6607df4eb7430b2d) · [延长至 300 次](https://github.com/J-Ruan/test1/commit/9fe0a23d686f6219c212e00b52c1c4fc5b95eeda) · [57 条回归](https://github.com/J-Ruan/test1/commit/3817737fd8c558559b06343b92422b0149cfa25c) · [实录及时间线](https://github.com/J-Ruan/test1/commit/59b7a8b9d49655ea4ee619fc52aeb8a203ea64b4)|
|回退资料|[正式和历史版本](history/versions.md) · [标签与归档](package/history.json)|

## 首包和回退

**触控首包 · 评审候选，未签收**

[ZIP](https://github.com/J-Ruan/test1/raw/c343ae0b7b2818fabf75c1c9a4fcf1fa3d4fe1e7/dist/Skybreak.zip) · [单文件 HTML](https://github.com/J-Ruan/test1/raw/c343ae0b7b2818fabf75c1c9a4fcf1fa3d4fe1e7/dist/Skybreak.html) · [源码](https://github.com/J-Ruan/test1/tree/c343ae0b7b2818fabf75c1c9a4fcf1fa3d4fe1e7/src) · [校验值](https://github.com/J-Ruan/test1/blob/c343ae0b7b2818fabf75c1c9a4fcf1fa3d4fe1e7/dist/SHA256SUMS)

游戏提交 `c343ae0b7b2818fabf75c1c9a4fcf1fa3d4fe1e7`。请先在云港档案导出备份。将 ZIP 解压到独立目录，打开 Skybreak.html。回退请用[受审原件](https://github.com/J-Ruan/test1/raw/39487e0da6eaf412411429d23108229edbfbeebf/dist/Skybreak.zip)，保留原文件及存档路径。旧版只识别全局不透明度。
