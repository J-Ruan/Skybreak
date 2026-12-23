# 历史输入兼容记录

原失败与旧入口见[接手记录](../../afterstorm-32820bd3/regression.md)，原断言文件不动。在[本版入口适配器](../../../../tests/afterstorm_legacy.py)中预先映射下列动作。运行 [six.sh](six.sh) 和 [seven.sh](seven.sh) 时保留每条命令、退出码和历史脚本的报告。旧包装脚本退出成功不代表每一个子项成功。

| 原动作 | 本版可见路径与原检查 |
|---|---|
| 六张卡直接进入 | [原有适配器](../../../../tests/experience_legacy.py)检查三个主入口、靶场、创意工坊内的爆破和大逃杀。保留模式切换、战场等待与退出。 |
| 经典与竞技的旧按钮 | 从当前选项和配置页进入，仍检查登记、装配和战斗状态。 |
| 键盘输入后读取已隐藏的 F 按钮 | [active7](../../../../tests/active7.py) 和 [relay7](../../../../tests/relay7.py) 在真实触屏手势后量坐标。检查空手势无残留并保留接管、提示和背包断言。 |
| 解压直接点大逃杀 | [解压适配器](../../../../tests/experience_file.py)经创意工坊、练习、编号框进入，保留空档、跳伞、刷新与同源检查。共享[离线路由](../logs/zip-route.txt)和[本地文件](../logs/zip-local.txt)的实际退出码。 |

### 调度中断

2026-12-23 04:15 UTC 的 more 组最后一条 free 已记 0。此时修改下一组入口使仍在使用原文件的 Bash 从过时偏移读取尾部，报 `s/storm_serial.sh: No such file or directory`，组外层退出 127。实际子项与各自退出码见 [status](../status)。检查 [trace](../logs/trace.txt)、[free](../logs/free.txt) 和[两者分段](../latency.csv)完整，没重测。组内 random 原断言失败另保留，[三成品复验](../logs/random-final.txt)单列，随后 suite 从新脚本入口正常启动。
