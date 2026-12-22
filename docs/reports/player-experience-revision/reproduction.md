# 复验和报告结构

本次实测锁定 11b3e82dbaeb763d2fe33b6a2c5fcf59daaf521f。原件 fc32ead 的游戏等于 2ce317c。独立评审时用包含本报告的完整历史检出，避免在玩家日常浏览器档案中测试。不要在当前报告上重跑写入命令。

## 只读复算

在仓库根执行。Linux 需要 Git、Python、Chromium、Playwright、中文字体、FFmpeg 和既有回归依赖。关闭 Python 优化。各命令单记退出码，已知门禁返回 1 仍继续余下复核。

~~~bash
D=docs/handoff/player-experience-revision
R=docs/reports/player-experience-revision
G=11b3e82dbaeb763d2fe33b6a2c5fcf59daaf521f
git diff --exit-code "$G" HEAD -- src assets dist build.py
git diff --exit-code fc32ead HEAD -- docs/reports/player-experience docs/handoff/player-experience
(cd "$D" && sha256sum -c SHA256SUMS)
(cd dist && sha256sum -c SHA256SUMS && unzip -p Skybreak.zip | cmp - Skybreak.html)
python -B "$D/gate.py" budget
python -B "$D/gate.py" ui
python -B "$D/gate.py" people
python -B "$D/gate.py" check
python -B tests/revision_audit.py --negative
~~~

独立复建、路由模拟与直开可以在干净副本使用 bash tests/revision_clean.sh 传入尚不存在的外部输出目录。第二参数 quick 时省略已完成的解包运行。audit 复用同游戏树的干净构建与解包，仍验证原件指纹及源码树一致性。各结果看 status，脚本最后一条命令成功不能代表全部通过。门禁的 1 表示不满足，2 表示材料或执行无效。证据一致性仅判记录自洽。

## 确须重新采集时

原件部分见[接手记录](before/)及[复现说明](../../handoff/player-experience-revision/TESTS.md)。冻结版重新采集应在外部新副本中进行。写入路径使用固定相对目录，可只把既有报告移动到该副本外备查。以下仅用于空白临时副本。当前保留的四表、视频、失败记录都不应被替换。

~~~bash
base=$(mktemp -d)
git clone --no-local . "$base/replay"
cd "$base/replay"
R=docs/reports/player-experience-revision
mv "$R" "$base/kept"
mkdir "$R"
cp -r "$base/kept/before" "$R/"
export CPUSET=0-3 OPENBLAS_NUM_THREADS=1
G=11b3e82dbaeb763d2fe33b6a2c5fcf59daaf521f
bash tests/revision_run.sh "$base" "$G" >"$base/capture.log" 2>&1
python tests/revision_groups.py
python tests/revision_streaks.py
python tests/revision_latency.py
~~~

- 依次检查 [矩阵状态](matrix/status)、[逐项返回值](status)、[附加测试](control/status)及各自子目录。主控用 git diff 反复核对冻结游戏。真实采集期间调整了后续队列以去重，部分旧入口补测先于五场插桩执行。新脚本在空副本按顺序执行同样的测量，已跑过的原始记录没有拷贝成第二轮。
- 原 38 组计分器与独立复算均未修改。额外确认仅在新增失败首批没有确认时需要。仪器、顺序、旧新两侧及轨迹追查见[性能](performance.md)。[试验](trials/)是由实际构建复制到外部目录应用补丁，不可作为冻结版结果。
- [补测调度](../../../tests/revision_follow.sh)复用旧控制器，分离输出目录。原始时钟模式在[操作驱动](../../../tests/revision_response.py)里仅对新界面明确展开练习，另加固定触点与诊断。旧入口的失败原因及重放映射见[回归](regression.md)。[原始队列](queue.txt)和逐项日志保留。
- 证据表按原行号填写。汇总用 python tests/revision_index.py 从四表按编号连接，不从历史结论自动判定。缺条件的项目由外测人员按[外测](external.md)补证。独立评审状态与开发方结果分栏。

## 采集中断与恢复

本次实测在去掉未来的重复项时直接编辑了正在由 Bash 读取的分段脚本。八段录制完成后，执行位置落到附加用例，先完成了交易 15 项、HUD 4 项、前后警告和旧入口重放 6 项，再在分支结束处遇到意外的双分号。外层记录 film 2，保留原样。它不是录制成功的退出码。各段的独立记录见 [32 条视频子命令](film/status)、[交易等](extras/status)、[HUD](overlay/status)、[警告](control/warnings/status)和[重放](replay/status)。以实际文件指纹、终点、输入、声轨和逐片解码判定视频，保留组错误。外层调度继续进行未开始的独立插桩与界面验证，跳过已有输出，不回填原退出码。后续调度已改为按阶段复制脚本并在启动前单独语法检查。
