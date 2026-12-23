# 历史输入兼容记录

原失败与旧入口见[接手记录](../../afterstorm-32820bd3/regression.md)，原断言文件不动。在[本版入口适配器](../../../../tests/afterstorm_legacy.py)中预先映射下列动作。运行 [six.sh](six.sh) 和 [seven.sh](seven.sh) 时保留每条命令、退出码和历史脚本的报告。旧包装脚本退出成功不代表每一个子项成功。

| 原动作 | 本版可见路径与原检查 |
|---|---|
| 六张卡直接进入 | [原有适配器](../../../../tests/experience_legacy.py)检查三个主入口、靶场、创意工坊内的爆破和大逃杀。保留模式切换、战场等待与退出。 |
| 经典与竞技的旧按钮 | 从当前选项和配置页进入，仍检查登记、装配和战斗状态。 |
| 键盘输入后读取已隐藏的 F 按钮 | [active7](../../../../tests/active7.py) 和 [relay7](../../../../tests/relay7.py) 在真实触屏手势后量坐标。检查空手势无残留并保留接管、提示和背包断言。 |
| 解压直接点大逃杀 | [解压适配器](../../../../tests/experience_file.py)经创意工坊、练习、编号框进入，保留空档、跳伞、刷新与同源检查。共享[离线路由](../logs/zip-route.txt)和[本地文件](../logs/zip-local.txt)的实际退出码。 |


[上版出现的两个错误](../../afterstorm-399bceb6/regression.md)独立回归。保留禁用 WebGL 2 和实际进入存档的断言，并增加七页和纯存档救援。离线测试保留所有原先游戏断言，[核对实际唯一音频线程](../../../../tests/afterstorm_offline.py)的对象 URL、脚本格式、生成器、传输内容和请求种类。除本页创建的这一条脚本外，任何请求仍作为错误。

### 现行操作替代项

旧选择器的失败与实测保留在[上次回归](../../afterstorm-8e904d85/regression.md)。当前包直接从对应可见入口执行，避免先跑旧定位再重复操作。

- 仓库和市场用 [screens](../../../../tests/afterstorm_screens.py) 检查各尺寸物品及展开的整备区，交易脚本 [deals](../../../../tests/afterstorm_deals.py) 只在需要时进入整备页，保留原断言。
- 原 UI 队列中的 screens、keyboard、options、paths、train、goals 和 state 分别见 replay/screens7、more/keys、more/options、paths 与键鼠路线、extras/train、replay/goals7、control/state。离线试听加 [128 样本时钟保护](../../../../tests/afterstorm_preview.py)，另有浏览器实时输出核对。
- edge、press、short、probe 直接使用原队列已有的 more/mapped-* 对应操作。clip5 和 ZIP 路线共用同包首次原件。所有旧入口脚本保持原样。
