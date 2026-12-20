# 游戏回归和复验边界

本轮使用 afe97e0 的发布件。各组的 start.txt 保留 HTML 和 ZIP 指纹。旧包开发方的报告、负责人抽测、我对 987162c 的复现、独立修订和本轮包分开保存，详见 [第五轮收尾](FIXES.md)。以下输入由浏览器自动化执行。死亡、撤离和失败保留真实游戏判定，不据此估计真人胜率。数字均来自本次运行。

## 规则和任务

- [修订复查](qa/fixes/) 保留 boundary、sidearm、closing、doors、stress、edges、mix。closing 记录 16 次接管、6 组同刻、16 组压力、15 组副武器、9 组背包、4 组转移和触摸干预。原 mix 的 quiet 窗内有微量尾音，左右 RMS 0.000088 / 0.000081，包含关闭瞬间，不能替代全静音后 150 ms 的稳态测量。新的调度没有跨射手的旧 cue，旧脚本拦截的调用列表为空，实际发声见 [音轨和波形](AUDIO.md)。
- [战术判定](qa/tactics/log/summary.txt) 在一个文件中先打印交接时历史基线，再打印 97fa487f 开头的新包。本轮五组靶场损血 0、0、1、2、4，空站成功 48/48，对抗解除 26/48，短时多人空站拥挤超 1 秒为 0，单挑临界开始后 1 秒内任务阵亡 0。[额外随机网格](qa/tactics/log/grid4.txt)、[威胁边界](qa/tactics/log/edge4.txt) 与 [双站及人机规则](qa/tactics/log/rules4.txt) 分列。无人输入的八场爆破共 44 小局，24 次部署，11 次部署时两方 AI 仍有存活。另见 [主动操作与模拟触摸](qa/tactics/active4/)。
- [点位](qa/maps/matrix/) 为种子 41、73、79、219、5903、8321，各跑 16 和 32 人。804 个点的复访和可达性结果见[汇总](qa/maps/log/matrix5.txt)。[双路线](qa/maps/routes/) 和 [视线、车辆与互斥边界](qa/maps/bounds/) 分开。32 次主动局和三版同随机流对照、首个分歧及阵亡原因见 [输入隔离](AUDIO.md)。
- [黑潮港常规 12 条](qa/port/log/port5.txt) 和 [电力站 3 条](qa/port/log/power.txt) 全部完成撤离，保留账本、负重、任务物和出口记录。电力站三条分别用种子 63、70、56。另有 [条件不足和取消](data/field/contract.json)，不得将跳转时钟的录音当作完整路线。
- [双档晴雨](qa/port/weather/) 含 24 张实机图，流畅、高画质各覆盖晴雨六机位。结合 [34 条射线和返厅](qa/port/log/surfaces5.txt)、[19 机位和 300 帧](AUDIO.md) 检查可见性。录制和带读回验证的耗时不用于判定帧预算。

## 设备、文件与真人补验

1. 本机缺少真人听者。按 [听辨卷](data/blind/) 的匿名空表和 [采集说明](AUDIO.md) 分设备记答案。四组分别计算正确数和混淆矩阵，保留听不清，另记同刻第二个威胁。不用脚本替代真人。
2. 无实体手机。需实测外放与耳机，记录机型、浏览器、横竖持握、触控暂停和恢复、射击时听感、连续进退及温控。390 × 844 和 844 × 390 只是浏览器视口。
3. 无独显主机。需用耳机复查声音方向、换输出设备和峰值感受，测十人交火及 32 人进屋的真实帧耗并注明分辨率、驱动、帧上限和温度。软件读回不替代此项。
4. [本地直开报错](qa/archive/log/local.txt) 为 ERR_BLOCKED_BY_ADMINISTRATOR。未绕过策略。需在允许本地文件的设备解压根目录 HTML，断网直接打开，进入基地、练习、退场、刷新并核对旧档。自动化另有 [内存路由](qa/archive/log/test_file9.txt) 的断网通过记录，其页面源为 https://package.test/。

## 入口、动作与存档

最终回归分 [原功能](qa/archive/status.txt)、[战术](qa/tactics/status.txt)、[地图](qa/maps/status.txt)、[港区](qa/port/status.txt) 和 [收尾](qa/fixes/status.txt) 五组。[总日志](qa/lastreg.txt) 共 42 个命令，41 个退出码为 0。唯一非零项是前述 file 协议受限。每条命令和输出保留于对应 log 目录，部分脚本内部还会打印原基线的报告。

- [动作对照](qa/archive/log/compare.txt) 使用仓库已有的 skybreak-beta-1-5 历史标签。15 把武器 × 2 套配置 × 2 种装填 × 401 个采样，24,060 个姿势相符。另有 [八个角色与手腕](qa/archive/log/articulation.txt)、[射击和方向](qa/archive/log/)。
- [原入口和救援](qa/archive/log/test_entry8.txt) 覆盖 1366 × 768、390 × 844、844 × 390 和 1600 × 900，含触摸模拟、双标签、额度不足、接口重试与两次重载。[六模式两轮和十次装备界面](qa/archive/log/modes.txt) 完成，另有 [原包运行测试](qa/archive/log/test_game.txt)。
- [匿名旧档](qa/archive/log/test_upgrade_b15.txt) 复验仓库、装备、保险、货币、进度、工坊、方案及订单，结算序号只增加一次。自动分辨率的 60 和 16 ms 为脚本注入的时间差，不能作为本机帧耗。另见 [八名干员](qa/archive/assets4.json)、[资产守卫](qa/archive/guard4.json)。未接触玩家实际存档。
