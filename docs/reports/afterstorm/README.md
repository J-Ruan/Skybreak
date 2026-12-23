# 破空行动 · 风暴初霁

**快速交付 · 仅供评审**　[单文件 HTML](https://github.com/J-Ruan/test1/raw/4e408a1e3d3558084d28f02ce58ea46132b8c21b/dist/Skybreak.html) · [离线 ZIP](https://github.com/J-Ruan/test1/raw/4e408a1e3d3558084d28f02ce58ea46132b8c21b/dist/Skybreak.zip) · [源码](https://github.com/J-Ruan/test1/tree/4e408a1e3d3558084d28f02ce58ea46132b8c21b/src) · [校验值](https://github.com/J-Ruan/test1/blob/4e408a1e3d3558084d28f02ce58ea46132b8c21b/dist/SHA256SUMS)

**[快速核验结果](freeze/quick.txt)　[实机截图及录像](film.md)　[接手记录与未覆盖项](progress.md)**

六模式共 99 条路线，包含 44 条练习或靶场和 55 条正式。旧档导入、首击和矮屏市场已核查。默认新档点击准备到清单写入中位从 953 降到 257 毫秒。另一条快速路线首次开背包仍有退步。未经全量性能签收。

## 交互修订 4e408a1e

[上一包的矮屏失败与实测](../afterstorm-8e904d85/README.md)。本轮冻结后独立采集，未复用上个游戏包的验收结论。[接续版实测与中断原因](../afterstorm-399bceb6/regression.md) · [三版历史与接手说明](../afterstorm-399bceb6/README.md) · [运行索引](runs.tsv) · [执行状态](status) · [交付文件摘要](../../../dist/SHA256SUMS)

### 三条试玩路线

1. 原封面进入游戏 → 干员 → 雷霆 → 检视 → 确认并返回。军械库选 P90，旋转并装备。市场先取消购买，再购急救包。回仓库查看实物，到档案查看第一章。
2. 黑潮撤离 → 准备出发 → 练习局，填 73，切换晴天和夜间雷暴，开始练习。按 J 开火，按 P 暂停，退出并确认，回基地。正式出发会结算自有物资。
3. 团队竞技选配置开战，退出后选经典五波。靶场可直接练枪，角落创意工坊保留爆破和大逃杀。试试竖屏干员技能下的能力演练。

### 数据与回退

请先在仓库账单中导出备份。用独立浏览器资料测试，不覆盖旧 HTML。回退时关闭运行页，取 [接手包](https://github.com/J-Ruan/test1/raw/32820bd31eccc39fd6a4dd654d34a6e83dbf68fa/dist/Skybreak.zip) 或 [原包](https://github.com/J-Ruan/test1/raw/11b3e82dbaeb763d2fe33b6a2c5fcf59daaf521f/dist/Skybreak.zip)，按原路径打开，确认仓库、档案、币和待结算。浏览器可能隔离不同本地文件的存储。

新增几何与材质均在[源码](../../../src/)中生成，未加入第三方运行依赖。保留[项目许可](../../../LICENSE.md)、[原始资源](../../../assets/)、[Three.js](../../../assets/THREE-LICENSE.txt)、[Russo](../../../assets/russo-license.txt)及[语音许可](../../../assets/comms/KOKORO-LICENSE.txt)，按 [build.py](../../../build.py) 构建，概念图仅供设计对照。

### 本轮修订

已修正矮屏商人页的重叠和机库着色器同步等待。见[六尺寸预检](../afterstorm-8e904d85/repair/screen-fix/)和[改动前的定位](../afterstorm-8e904d85/performance.md)。仅将 4e408a1e 的正式采集用于本轮计分。按快速交付要求，原有战斗计时矩阵和循环长测取消。未取得的真人与设备结果见[外部验证清单](external.md)。

[GitHub 固定提交回下载](freeze/remote.txt)与[洁净重建](freeze/clean.txt)均逐字节一致。HTML SHA-256 为 `70cda098e1992c17f8cf0f4ea672ed02ea5c32eeda5af208f766dc7b3e327f62`。ZIP 根目录仅含相同的 Skybreak.html。

### 游戏内画面

[实机原图与五段有声操作](film.md) · [概念图、重构前和两版实机对照](compare.html) · [逐页差异](visual.csv) · [回归记录](regression.md)

![基地](film/after-1920x1080/01.jpg)

四个窗口均从头盔封面走到开火和返厅。另录制干员、枪械、实物和页面检视。桌面和矮屏的商人详情均已让出商品列表区域，竖屏保留订购入口。人物近景的肤质、仓库材料的细节和水面反光仍与设计图有差异。录像反映当前软件渲染环境，不能代替独显、手机和真人听辨。
