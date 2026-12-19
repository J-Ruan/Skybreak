# 构建与测试

构建依赖 Python 3 和支持 libwebp 的 FFmpeg。浏览器回归另需 Playwright 的 Python 包及 PATH 中的 Chromium。日常开发不需要下载模型或重新生成素材。

在仓库根目录运行以下命令。构建会覆盖 `dist` 中的游戏文件。首次校验用来确认检出的原件完整，第二次用于验证能否复现。

```sh
(cd dist && sha256sum -c SHA256SUMS)
python build.py
python tests/verify.py
python tests/test_file9.py
```

| 内容 | 位置 |
| --- | --- |
| 页面、样式、游戏逻辑与渲染 | [src](../../src) |
| 地图图像、纹理、人物、语音和许可 | [assets](../../assets) |
| 离线包、单文件与发布校验值 | [dist](../../dist) |
| 自动化与匿名存档样例 | [tests](../../tests) |
| 可选的图标、脸部和语音生成器 | [tools](../../tools) |

## 回归

```sh
python tests/test_entry8.py
python tests/test_game.py
python tests/modes.py
python tests/articulation.py
python tests/test_upgrade_b15.py
python tests/compare.py
```

- `test_file9.py` 在离线 Chromium 中通过内存路由加载解压版。`--local` 另测本地文件协议，部分托管浏览器会禁止它。
- `modes.py` 检查六种模式的进出、开火以及军械库循环。可追加 `range` 等参数单测一个模式。
- `test_upgrade_b15.py` 与 `compare.py` 分别从 `skybreak-beta-1`、`skybreak-beta-1-5` 标签读取旧游戏。浅克隆缺少基线时先执行 `git fetch origin tag skybreak-beta-1 tag skybreak-beta-1-5`。
- `compare.py` 锁定经典换弹版的动作矩阵。以后有意修改动作时先记录新旧差异，再单独审核基准变化。
- 旧阶段全部测试脚本与原始证据见[版本目录](../changelog/README.md)。历史脚本中的旧提交号和 `vector/` 路径只适用于原目录布局。请在独立副本中按对照表适配旧引用。

开发时改 `src` 和 `assets`，用 `build.py` 重建。确认修改符合预期后再为新发行版执行 `(cd dist && sha256sum Skybreak.html Skybreak.zip > SHA256SUMS)`，提交前复验。不要用刚更新的校验值代替与旧版的比对。
