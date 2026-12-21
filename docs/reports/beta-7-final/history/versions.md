# 版本与原始失败索引

- [Beta 7 首轮 6987231](https://github.com/J-Ruan/test1/tree/69872311c9625097066e63b7e9d63c7c188106e0/docs/reports/beta-7) 内保留了 [A1、U1、听觉与开关声原始基线](https://github.com/J-Ruan/test1/tree/69872311c9625097066e63b7e9d63c7c188106e0/docs/reports/beta-7/baseline) 及[生命周期](https://github.com/J-Ruan/test1/blob/69872311c9625097066e63b7e9d63c7c188106e0/docs/reports/beta-7/memory.csv)。声音优先级、调度与第一人称提交、主页分别落在 bc99c01、7ae5e73、93b9612。首轮游戏为 395748d。
- [修订版接手原错误](https://github.com/J-Ruan/test1/blob/4f3170981501a77365906f3593b863271de339e7/docs/reports/beta-7-revision/original/before/result.json) 用 395748d。补丁 d51bd9e 后又更新为 39487e0。先前的 2389280 性能样本不代表这两个版本。旧报告与两个日志的复算映射见[勘误](README.md)。
- 本轮从 4f31709 的游戏继承，合入 4995726 对应资料，见[原始接手](../before/integration.txt)。先在 39487e0 的实际下载件复现，保存[退出码](../before/status)。c343ae0 为触控首包，2b9e511 为本轮矩阵和长期测试对象。游戏入口与原件指纹见[版本表](versions.csv)。主线与历史下载保留原状。
- 远端只更新 review。原有发布入口保留在仓库首页和 [Beta 7 的下载说明](https://github.com/J-Ruan/test1/blob/69872311c9625097066e63b7e9d63c7c188106e0/docs/reports/beta-7/guide.md)。每次使用单独目录与匿名测试档，恢复前先下载当前档案，保留原路径和浏览器配置。旧游戏无法解释单键覆盖，不要在仅存的玩家档上做回退试验。
