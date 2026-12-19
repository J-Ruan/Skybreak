# 破空行动协作约定

- 从 [开发说明](docs/development/README.md) 和 [当前交接](docs/handoff/README.md) 开始。确认任务指向的提交和分支，保护现有未提交改动。
- `main` 提供已发布的游戏。日常改动从 `develop` 开始，评审使用 `review`。需要临时分支时使用 `feature/简短名称` 或 `fix/简短名称`。发布后用标签标记版本。
- 在 `src/` 和 `assets/` 修改游戏，运行 `python build.py`。保持 HTML 无外部依赖，ZIP 根目录只含同一份 HTML。不要单独修改打包文件。
- 用 `python tests/verify.py` 校验已发布的包，按改动范围补测。列出实际执行的检查、失败及未测项。涉及存档、封面或运行方式时检查旧档恢复、进入游戏和本地启动。
- 任务说明进 `docs/handoff/`，摘要进 `docs/reports/`，发行记录进 `docs/changelog/`。大型录像和审片包使用 Releases。首页只指向当前发行版。
- 历史版本使用标签。旧任务书中的提交号按 [提交对照表](docs/changelog/commits.tsv) 换算。不要直接按照历史文档中的发布指令覆盖当前版本。
