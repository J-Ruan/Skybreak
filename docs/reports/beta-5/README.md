# Beta 5 · 地图与玩法评审

当前游戏 [5f68415](https://github.com/J-Ruan/test1/commit/5f68415cd54069e070599b441463516150e84c15) · [审片与对照](FILM.md) · [地图及实走路线](islands.svg) · [双档原始数据](data/summary.json) · [回下载校验](remote.txt)

[固定 ZIP](https://github.com/J-Ruan/test1/raw/5f68415cd54069e070599b441463516150e84c15/dist/Skybreak.zip) · [固定 HTML](https://github.com/J-Ruan/test1/raw/5f68415cd54069e070599b441463516150e84c15/dist/Skybreak.html) · [源码](https://github.com/J-Ruan/test1/tree/5f68415cd54069e070599b441463516150e84c15/src)

[四项修订与实测](TACTICS.md) · [八地标与路线](MAP.md) · [连续输入逐局记录](RUNS.md) · [黑潮港三合约](PORT.md) · [室内外晴雨原图](views) · [离线回归](data/review)

第一批证据已回读。性能和补充验证在进行，验收结论随后补齐。

## 首个试玩包 1b66c28

[下载 ZIP](https://github.com/J-Ruan/test1/raw/1b66c28807457691c71dc68acba957914d4d5fb5/dist/Skybreak.zip) · [离线 HTML](https://github.com/J-Ruan/test1/raw/1b66c28807457691c71dc68acba957914d4d5fb5/dist/Skybreak.html) · [首包指纹](preview/SHA256SUMS) · [第四轮独立修订 38ea32a](fix/README.md)

**三分钟路线**　点击「进入游戏」。大逃杀练习输入 73，M 看集镇橙点，飞机靠近时按空格。西南枪架 F 快取，向东至卷门，F 打开，穿屋取医疗和护甲。从北门离开，沿西梯上二层或绕东侧去北桥。B 可保留主枪，G 切近箱。另试西南林间营地的治疗线。黑潮撤离选银线救援、输入 3，M 比较直取与补给转条件站。医院拿标记任务品，常开口 F 后守住八秒。

[快速复查](preview/play2.log) 为受控初始站位后的两段行走、开门、取物与爬梯，以及无位置干预的港区输入，医院任务物资带出，46.81 秒撤离。另有 [16/32 开局与跨模式](preview/matches.json)。均为 Chromium 脚本。首包供体验，尚缺跨区掩护、全部分布、主动对局、实机媒体、性能和完整验收。

**生成预登记**　八处标准入口为地图橙点。以该地标所有箱为一局判断是否有指定物品。预定气象台相对营地出现更多远射枪（9、10），集镇相对风场更多近战枪（0、7、8），船坞相对盐田更多机枪（4、11、12、13），盐田相对巡检岗更多医疗箱 case。高阶计单件 v4、v5 或 h3。高风险室内保证至少 3 级身甲，无固定高阶全套。八地标同时测试两种人数，由标点伞降至统一入口，快取绕侧院，深搜经正门取物再从北门撤出，射击后向就近道路转移。
