# SKYBREAK · 破空行动

**第十轮「清晰行动」测试版**　｜　单人战术射击　·　六种玩法　·　离线 HTML

[**下载游戏 ZIP（12.94 MiB）**](https://github.com/J-Ruan/Skybreak/raw/a23c0e49b404648b67a8cdbba9e35c8ea2c63d4d/dist/Skybreak.zip)　·　[单文件 HTML](https://github.com/J-Ruan/Skybreak/raw/a23c0e49b404648b67a8cdbba9e35c8ea2c63d4d/dist/Skybreak.html)　·　[功能与验证说明](docs/design/clear-action.md)　·　[校验值](dist/SHA256SUMS)

解压后用支持 WebGL 2 的浏览器打开 `Skybreak.html`。本轮基于[第八、九轮重建版](docs/design/harbor-recovery.md)，原第九轮存档兼容性尚未验证。请先导出旧档，在独立文件夹中试用。[正式版 v0.1.1](https://github.com/J-Ruan/Skybreak/releases/tag/v0.1.1) 仍可单独下载。

## 这次可以试什么

- 在「游戏设置 → HUD 与辅助」调整仪表大小、配色和透明度，切换沉浸模式。在「操控」中设置快捷键和各倍率灵敏度。
- 在黑潮撤离的「出发准备」恢复上局配装、保存三套预设或自动补给。需要花费港币时，确认报价后才会扣款。
- 在仓库拖动两把枪比较参数。战后查看本局收获，选择快速再战或重新整备。

![暗流 · 黑潮港基地实机画面](docs/design/undertow/lobby.jpg)

## 选择行动

| 黑潮撤离 | 团队竞技 | 经典五波 |
| --- | --- | --- |
| ![撤离](assets/routes/raid.jpg) | ![竞技](assets/routes/team.jpg) | ![五波](assets/routes/wave.jpg) |
| 搜索物资，选择路线，带着战利品撤出港区。 | 和 AI 队友并肩作战，先拿到 40 分。 | 推进或坚守，迎战五波敌人。 |

**训练靶场** 可自由试装、练枪。**创意工坊** 收录潮门枢纽的爆破模式和雾脊群岛的大逃杀。

## 保留进度

存档保存在当前设备的浏览器里。换文件路径、浏览器或设备前，请先结束对局，在旧版「仓库 → 账单 / 备份 → 导出完整档案」保存 JSON。在新版本的同一页面选择文件，核对资产后确认恢复。确认进度正常前请保留旧文件和备份。

<details>
<summary>开发、设计与版本档案</summary>

[负责人交接](docs/handoff/lead/README.md) · [新会话启动词](docs/handoff/lead/START.txt) · [构建与验证](docs/development/README.md) · [源码地图](docs/development/modules.md) · [七页美术评审和精修建议](docs/design/afterstorm/README.md) · [版本记录](CHANGELOG.md) · [历史资料索引](docs/archive/README.md) · [素材许可](LICENSE.md)

</details>
