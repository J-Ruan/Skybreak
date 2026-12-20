# Beta 5 · 地图与玩法评审

当前游戏 [1143f86](https://github.com/J-Ruan/test1/commit/1143f86cf9d0535ba1a34c3ec4d724e8e5806537) · [审片与对照](FILM.md) · [地图及实走路线](islands.svg) · [玩法包双档数据](data/summary.json) · [回下载校验](remote.txt)

[固定 ZIP](https://github.com/J-Ruan/test1/raw/1143f86cf9d0535ba1a34c3ec4d724e8e5806537/dist/Skybreak.zip) · [固定 HTML](https://github.com/J-Ruan/test1/raw/1143f86cf9d0535ba1a34c3ec4d724e8e5806537/dist/Skybreak.html) · [源码](https://github.com/J-Ruan/test1/tree/1143f86cf9d0535ba1a34c3ec4d724e8e5806537/src)

[四项修订与实测](TACTICS.md) · [八地标与路线](MAP.md) · [连续输入逐局记录](RUNS.md) · [黑潮港三合约](PORT.md) · [室内外晴雨原图](views) · [离线回归](data/review)

[逐项验收](checklist.csv) · [性能和原始帧](COST.md) · [连续清场与堆占用](STABILITY.md) · [复跑命令](RETEST.md) · [干净构建](clean.txt)

**群岛帧耗修订**　[预热前后 150 帧、首帧耗时与复跑](WARM.md) · [静态场景逐像素检查](RENDER.md) · [前一版未过预算的逐项表](https://github.com/J-Ruan/test1/blob/095735ca0e04017cf665919bd253d685f02d56ac/docs/reports/beta-5/checklist.csv)

下载、四段影片、双档原图、最终同机性能、两组连续清场、六模式复跑和离线检查绑定 1143f86。a79515d 的布点、主动局、战术矩阵、港区收据与档案等保留原提交和哈希。之后两次游戏改动均为绘制修订。各项实际受测版本见逐项表。测试采用 Linux Chromium 和 SwiftShader，主动局使用脚本输入。实体手机、独显和本地文件协议直开待验。

[进圈折返与四场对照](ROTATION.md) · [过桥寻路和 WebGL 1](REPAIR.md) · [玩法包记录](data/final) · [静态绘制修订记录](data/render) · [最终包记录](data/warm) · [审片时间码](FILM.md)

[四段实录的固定提交](https://github.com/J-Ruan/test1/commit/6c6a502261e1d2fd2e4db44c75c0f7e30c410a3d) 已从 GitHub 逐一回下载并核对 SHA-256。

本次 77 项中，73 项通过，1 项失败，3 项待补验。B5-69 中的爆破仍超预算。共 18 对，逐项比率和原始帧见 [同机复测](COST.md)。每一对的波动见表末。

## 如何试玩

先解压 ZIP，打开 Skybreak.html，点原来的橙色「进入游戏」。升级前建议在基地仓库的账单页导出自己的备份。测试档案均为临时匿名档。

1. 大逃杀练习选 16 人，输入 73。M 在悬桥集镇橙点标记，空格离机。落在楼外先按 F 拿主枪，留意 HUD 的弹匣、备弹和换下的枪。B 可选择只收补给，G 切换近箱。原地再按 F 不会自动换回刚扔下的枪。
2. 向东走到正门，F 开门。红柜补药，北门撤出，从外梯上楼找防护。对比直冲桥头与走设备廊，留意掩体空隙。换 32 人或换去营地，观察交火机会和装备差别。灯塔出发要为回程留时间。
3. 黑潮撤离选银线救援，输入 3。按 M 看部署、负重、直取和先补给路线。医院一层带走标记物，尝试直接撤离或切断通讯转雷达站，进入接应区按 F 守满 8 秒。高负重时比较放弃航单后省下的时间。地图上可以关闭引导。

## 版本与结论依据

|节点|可复查内容|
|---|---|
|[db843c7](https://github.com/J-Ruan/test1/commit/db843c7e35faf0baba6c2f1ec8efecb7c388d06a) → [cd57cb7](https://github.com/J-Ruan/test1/commit/cd57cb79f070cfcdd822a98185d156fcb9672604)|接手 review 并合入 develop 资料，保持 ddffd41 游戏树。[三分支、包哈希与旧探针实测](before/verify.txt)|
|[38ea32a](https://github.com/J-Ruan/test1/commit/38ea32a427624bf7b4ac21e6adac65b80bab788f)|独立修复满包增弹、临界接管、切副枪旧参数、同刻漏听。修正前后样本分开存档|
|[1b66c28](https://github.com/J-Ruan/test1/commit/1b66c28807457691c71dc68acba957914d4d5fb5)|首个提前试玩包、三分钟路线和预登记。链接见本页末尾|
|[163eadd](https://github.com/J-Ruan/test1/commit/163eadd8b18d403da8101a72fbdbe8459b97fdb2)|补全跨区掩护、室内装置和落点分布，发现碎窗残留碰撞导致 AI 重复卡住|
|[5f68415](https://github.com/J-Ruan/test1/commit/5f68415cd54069e070599b441463516150e84c15)|导航纳入破窗后仍然存在的窗台和立柱。第一版完整候选，追加 WebGL 1 检查发现错误|
|[1148f2d](https://github.com/J-Ruan/test1/commit/1148f2dca8eeae0295969b1351b09db1fd306a9a) · [f2094ae](https://github.com/J-Ruan/test1/commit/f2094aeb0171731eaf73d5e436041594f1eb5219)|实机影片、布点、逐局输入、材质记录与回归。另见 6b7d8dd 的上一包归档|
|[6b7d8dd](https://github.com/J-Ruan/test1/tree/6b7d8ddb6306119025bbd5cb6ed8e8ff7ed7c0ff/docs/reports/beta-5)|5f68415 全部旧表、首轮性能和 WebGL 1 失败记录。不能作为最终性能|
|[f7f4041](https://github.com/J-Ruan/test1/commit/f7f40417c03578586f4bf712d5be5afa0f11ed7b) · [d8cc235](https://github.com/J-Ruan/test1/tree/d8cc235546016f73333fd6a5e53b6f054f6902f3/docs/reports/beta-5/film)|修复过桥无路查询和旧版 WebGL。该版本 [32 次输入](data/trials/pre-rotation) 中 16 场打到结算，2 胜 14 负。另一个已归档的 5f68415 补测目录为 data/recheck|
|[a79515d](https://github.com/J-Ruan/test1/commit/a79515d1334197b15a7d2b81a7dffe594d262d9a) · [624c247](https://github.com/J-Ruan/test1/commit/624c247220e1f0b39e31d9cb70799f79854a97fa)|修复进入公告圈后回头找同一箱的行为，先提供可玩包和固定下载。最终主样本重新采集|
|[a69cd6c](https://github.com/J-Ruan/test1/tree/a69cd6c9678baf0e8b7b4052470dd4a8bf935f5e/docs/reports/beta-5)|a79515d 的完整回归与首批性能。群岛、十人开局、港区多层预算失败均保留|
|[538f08c](https://github.com/J-Ruan/test1/commit/538f08cfdab88518eee10c7c937612db2ad00f86)|静态建筑剔除与顶点复用。19 个受控画面逐像素一致，重新构建、录影与测量|
|[095735c](https://github.com/J-Ruan/test1/tree/095735ca0e04017cf665919bd253d685f02d56ac/docs/reports/beta-5)|538f08c 回归和 14 对性能原始帧，群岛 P95 超预算|
|[1143f86](https://github.com/J-Ruan/test1/commit/1143f86cf9d0535ba1a34c3ec4d724e8e5806537)|提前准备群岛三种材质。修订前后完整 150 帧颜色缓冲相同|
|[53d2118](https://github.com/J-Ruan/test1/commit/53d211806786a6f1b6a207ffb15f03616d1591a1)|更新下载入口和提交逐帧指纹|

HTML 12,164,971 字节，比原件多 21,234 字节。ZIP 7,926,024 字节，比原件多 8,321 字节。固定游戏提交已从 GitHub 下载 HTML 与 ZIP，解压后逐字节比对。源树 git archive 干净重建也相同。

```text
d936954d7516913c12bb4c9f01cf5b654b6d57b15b98468eacd03ec2f061dd6c  Skybreak.html
d42bfeaecd3452a06fe6919ca9d8b090da3e727405fcb7cbb10fd5d057fc87f6  Skybreak.zip
```

## 玩法与证据边界

- **群岛**　以固定地址生成供给，保留 34 处野外点。八地标有各自的枪型或医疗倾向。公开 60 局加 8 局盲样，逐点设起点再实走 4,556 次。主动首轮 32 次全部抢到枪并开火，24 次到预定转移点，7 次阵亡，1 次停步接敌超出控制器路段时限。16 场深搜继续至结算，1 胜 15 负。暴露减少是固定观察位的视线时间缩短，不推算真人胜率。
- **AI**　用公开风险、航线与个人偏好安排落点，未见容器不查内容，按近距核验、当前装备、已知威胁和公告圈打断搜索。见 [反序清空对照](data/bounds.json) 与 [首个卡窗样本](data/trials/stall.json)。实战占用、射击和消耗由游戏计算。持续受阻计数只覆盖检测器触发的情况。
- **黑潮港**　加入与当前部署、任务物、条件站和背包同步的路线选择。任务奖励和经济规则未变。12 条轻重装脚本路线全部带任务品撤离，6 次常开、6 次条件。三合约经电力站另补 3 次，均成功。练习收益不入库。中途恢复、放弃、保险、溢出和重复结算另用受控账本实测。
- **玩法包回归**　[核心脚本退出码](data/core/status.txt)、[分阶段回归](data/review/more.txt)、[六模式各两轮和十次仓库循环](data/review/modes.txt)、[经典换弹 24,060 个姿势](data/review/compare.txt)、[旧档](data/review/test_upgrade_b15.txt)。五组靶场损血仍为 0/0/1/2/4。低墙、八方向、原入口、基地、装备和静音等另留单项记录。结果区分历史资料、受控布置、脚本输入实跑、无输入模拟和设备待验，无真人操作或听感评分。
- **画面与物理**　[晴雨室内外](views) 和 [正反向射击](views/surfaces.json) 使用受控场景。关门挡弹，开门畅通。玻璃先穿过并破碎，木板首发停弹，拆除后射线通过。台阶 0.40 米水平射线恰在踏面边界，首交约 2.645 米，有重力的 AKM 弹丸先碰前一阶，约 2.22 米。反向起点贴入结构且距离为零的两条记录不算有效反向证据。上层晴天浅色楼板偏亮。桥面本次取样未见原地面白线闪烁，未覆盖所有视角和驱动。

## 复测记录

- [上一包点击超时](data/trials/pre-rotation/arcade-timeout.txt) 发生在并行运行多个浏览器时。点击街机按钮后等待页面响应超过 30 秒。[原版脚本单独复跑](data/trials/pre-rotation/arcade-alone.txt) 与 [玩法包功能回归](data/review/test_game.txt) 和 [最终包复跑](data/warm/game.txt) 分开列出。没有修改超时上限。
- [原版代码与本次差异](https://github.com/J-Ruan/test1/compare/db843c7e35faf0baba6c2f1ec8efecb7c388d06a...1143f86cf9d0535ba1a34c3ec4d724e8e5806537) 包括合入任务资料、四项修订、地标与转移、港区路线、导航窗台、着色器兼容、无路检查、圈边行为、静态渲染和群岛材质预热。历史试玩链接仍指向各自原提交。

## 独立待验

|项目|本次状态与复验方式|
|---|---|
|B5-71 实体手机|缺设备。实际横竖屏跑集镇开门、切箱、保枪和瞄射，双站余 5 秒及 8 秒长按触控，录下提示、触控与外放音效|
|B5-72 独显|缺设备。记录显卡、驱动、分辨率和档位，跑十人开局与 32 人过桥，比较稳定帧时间和尾部，另请真人检查方位听感及操作|
|B5-73 本地协议|从 ZIP 提取后 Chromium 导航 file:// 被策略 [ERR_BLOCKED_BY_ADMINISTRATOR](data/warm/local.txt) 拦截。请在允许本地文件的浏览器断网打开，入局跳伞并刷新。[离线内存路由](data/warm/offline.txt) 运行和刷新成功，单列结果|

## 首个试玩包 1b66c28

[下载 ZIP](https://github.com/J-Ruan/test1/raw/1b66c28807457691c71dc68acba957914d4d5fb5/dist/Skybreak.zip) · [离线 HTML](https://github.com/J-Ruan/test1/raw/1b66c28807457691c71dc68acba957914d4d5fb5/dist/Skybreak.html) · [首包指纹](preview/SHA256SUMS) · [第四轮独立修订 38ea32a](fix/README.md)

**三分钟路线**　点击「进入游戏」。大逃杀练习输入 73，M 看集镇橙点，飞机靠近时按空格。西南枪架 F 快取，向东至卷门，F 打开，穿屋取医疗和护甲。从北门离开，沿西梯上二层或绕东侧去北桥。B 可保留主枪，G 切近箱。另试西南林间营地的治疗线。黑潮撤离选银线救援、输入 3，M 比较直取与补给转条件站。医院拿标记任务品，常开口 F 后守住八秒。

[快速复查](preview/play2.log) 为受控初始站位后的两段行走、开门、取物与爬梯，以及无位置干预的港区输入，医院任务物资带出，46.81 秒撤离。另有 [16/32 开局与跨模式](preview/matches.json)。均为 Chromium 脚本。首包供体验，尚缺跨区掩护、全部分布、主动对局、实机媒体、性能和完整验收。

**生成预登记**　八处标准入口为地图橙点。以该地标所有箱为一局判断是否有指定物品。预定气象台相对营地出现更多远射枪（9、10），集镇相对风场更多近战枪（0、7、8），船坞相对盐田更多机枪（4、11、12、13），盐田相对巡检岗更多医疗箱 case。高阶计单件 v4、v5 或 h3。高风险室内保证至少 3 级身甲，无固定高阶全套。八地标同时测试两种人数，由标点伞降至统一入口，快取绕侧院，深搜经正门取物再从北门撤出，射击后向就近道路转移。
