# 版本记录

## v0.1.1 · 暗流

[正式版](https://github.com/J-Ruan/Skybreak/releases/tag/v0.1.1) · [游戏提交 2965126](https://github.com/J-Ruan/Skybreak/commit/29651260845a776f770b28a19504637bf4237969) · [校验值](dist/SHA256SUMS)

- **黑潮港**　保留「进入游戏」封面，更新大厅水面、云雾和雨景。黑潮撤离按昼夜与天气变化。市场、仓库、军械库等局外界面加入圆角玻璃控件和轻微水纹反馈。
- **干员**　细化面部、发束、服装和背包，调整持枪、站姿与背负动作。
- **中文语音**　重新制作 60 条普通话录音，覆盖指挥台、小队、干员和经典五波击杀播报。紧急任务指令优先，静音时保留关键字幕。
- **声音设置**　大厅播放《余晖》，战斗默认使用《暗流》。两首均由游戏原曲分轨重混。可分别调整按键、自己和他人的脚步、风雨及配乐，也能临时选取本地战斗配乐。

[语音与音乐验收](docs/development/voice-master.md) · [移动混音验收](docs/development/quiet-harbor.md) · [新版大厅实机](docs/design/undertow/lobby.jpg)

Linux Chromium 断网环境通过六种玩法和历史档案导入测试。独立构建与测试文件一致。未覆盖实体手机、其他浏览器及不同耳机。
## Skybreak-v0.1.0 · 风暴初霁

[正式版](https://github.com/J-Ruan/Skybreak/releases/tag/Skybreak-v0.1.0) · [游戏提交 4e408a1e](https://github.com/J-Ruan/Skybreak/tree/4e408a1e3d3558084d28f02ce58ea46132b8c21b) · [校验值](https://github.com/J-Ruan/Skybreak/blob/Skybreak-v0.1.0/dist/SHA256SUMS)

- 基地、干员、军械库、仓库、市场、档案、出发准备共用雨后港区的视觉设计。大厅保留三大主模式，靶场独立，创意工坊包含爆破与大逃杀。
- 从 Beta 2 起陆续更新射击反馈、战术 AI、路线、战场音频、触控布局与操作引导。
- 已知待优化项包括人物面部与织物、夜港暗部、部分主按钮的可见性和开包响应。历史快速复测中，首次按背包到第二个动画帧的中位值在一组对照里从 209.0 ms 增至 475.1 ms。完整战斗性能与实体设备体验仍待验证。
- [美术评审与精修顺序](docs/design/afterstorm/README.md) · [原始测试范围和限制](https://github.com/J-Ruan/Skybreak/blob/a00ab2884007a74c9c2cdd10c466a7fad793f9f2/docs/reports/afterstorm/progress.md)

## 仓库整理

统一下载、源码、构建与验收入口。历史材料按提交归档，清除工作目录里的重复证据和过期任务包。保留原有可玩文件、素材和存档格式。此项整理沿用 v0.1.0，无新游戏版本。

[早期版本和开发档案](docs/archive/README.md) · [旧提交号对照表](docs/archive/commits.tsv)
