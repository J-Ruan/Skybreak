# 独立检出与文件运行

[检出提交](revision)在 11b3e82 之后仅追加说明和证据，游戏树未变化。见[命令](commands)、[退出码](status)和[下载双包](../freeze/remote.txt)。运行 tests/revision_clean.sh 到打包与浏览器段。首次将部分脚本管道传给 Bash，构建后后续命令读取不全，[提前中止](first/abort.txt)。用独立脚本文件完整重测这一段。

- [压缩包及校验值](package.txt)、[构建前](verify-input.txt)、[构建](build.txt)和[构建后](verify-output.txt)均返回 0。git diff --exit-code -- dist 返回 0，标准输出为空。根目录唯一 Skybreak.html 与同版 HTML 字节一致。
- [原驱动](old-driver.txt)等了 120 秒，试图直接点大逃杀。当前入口在工坊内。[适配器](../../../../tests/experience_file.py)只改点入工坊、选择练习和展开输入编号的动作，继续执行原始跳伞、结算和重新载入检查。[解压后的断网浏览器路由](route.txt)通过。
- [原驱动本地直开](old-local.txt)和[当前驱动本地直开](local.txt)均在导航 file URL 时遇到 ERR_BLOCKED_BY_ADMINISTRATOR。这是未验证。保留[真实设备步骤](../external.md)，不能由离线路由替代。
