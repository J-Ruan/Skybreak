# 帧耗预算与长尾

**性能未通过。** 2b9e511 在 38 批中有 5 批超线。两组同包首批失败都有固定确认，未出现需要第 39 组的新场景。上轮未通过的七批中有五批本次通过，仍有两批未过，另有三批从通过转为失败。以下按批完整列出。

[逐批裁定](final.csv) · [交接脚本输出](budget.txt) · [第二份共享算法的 CSV](independent.csv) · [独立计算结果](recount.json) · [退出码](analysis/phase-status) · [首批与确认原帧](matrix/cost/) · [明细](analysis/pairs.csv) · [最慢七帧](analysis/tails.csv) · [历史复算](before/old.csv)

同一台 [Linux Xeon 8573C](host.txt) 的 Chromium 156，SwiftShader，CPU 0–3，cgroup 配额四核。温度传感器不可用，[时段与限流](analysis/elapsed.txt)保留 cgroup 原始累计值。480×270、流畅、同步回读，逐侧 30 帧预热和 120 帧有效，旧新、新旧、旧新。114 对，228 条不重复序列，共 34,200 帧，27,360 帧计分。采集串行，不同时录像或打包。首轮 [34 组](matrix/final.csv) 之后 [另补四组](matrix/complete38.txt)。交接的两条预算命令均退出 1，比较两个文件的 cmp 退出 0。第三条 [recount7f.py](../../../tests/recount7f.py) 不调用前两条，逐一从 JSON 读取，验证顺序、指纹、环境、实际时钟、降雨、轨迹和帧序列后独立复算，亦[退出 1](recount.rc)。

表中绝对毫秒为各侧三次中位数。增幅先逐对计算，再取三对中位数，不能用两列绝对值相除代替。P50 取中间两个数的均值，P95 取第 114 个数，判定用未舍入值，两项上限分别为 +5% 和 +10%。峰值取三次新侧有效帧中最长的一帧。历史列只写受审旧件 39487e0 的结果。switch 左列为同一文件的静音，右列为开声。

|批次|场景|历史增幅 % P50 / P95|本次 P50 ms|本次 P95 ms|本次增幅 % P50 / P95|峰值 ms|判定|
|---|---|---:|---:|---:|---:|---:|---|
|[b5-on](matrix/cost/b5-on/opening-0.json)|opening|-3.99 / -7.14|139.70 → 126.35|198.20 → 176.00|-9.65 / -2.83|379.9|通过|
|[b5-on](matrix/cost/b5-on/raid-0.json)|raid|-9.06 / -21.50|136.00 → 130.50|180.20 → 190.60|-4.04 / +5.77|269.6|通过|
|[b5-on](matrix/cost/b5-on/town-0.json)|town|-15.01 / -10.92|110.75 → 87.50|317.10 → 123.60|-22.12 / -61.02|722.8|通过|
|[b5-on-extra](matrix/cost/b5-on-extra/opening-0.json)|opening|-3.05 / +28.83|162.10 → 149.80|202.50 → 210.10|-7.59 / +3.46|286.5|通过|
|[b5-silent](matrix/cost/b5-silent/bridge-0.json)|bridge|-7.92 / -18.87|122.60 → 119.25|173.00 → 171.50|-2.98 / -0.87|262.9|通过|
|[b5-silent](matrix/cost/b5-silent/defuse-0.json)|defuse|+2.25 / +11.55|53.50 → 52.05|70.80 → 65.80|-4.21 / -7.06|127|通过|
|[b5-silent](matrix/cost/b5-silent/opening-0.json)|opening|-4.51 / -2.68|141.55 → 127.90|190.20 → 179.40|-9.64 / -11.89|439.5|通过|
|[b5-silent](matrix/cost/b5-silent/raid-0.json)|raid|-0.54 / -10.15|128.50 → 122.70|185.70 → 181.80|-4.96 / -2.10|385.1|通过|
|[b5-silent](matrix/cost/b5-silent/range-0.json)|range|-1.05 / -9.19|140.45 → 150.70|204.80 → 235.10|+2.35 / +1.07|801.8|通过|
|[b5-silent](matrix/cost/b5-silent/royale-0.json)|royale|-21.27 / -13.00|69.00 → 53.55|114.50 → 91.90|-22.39 / -19.74|189.9|通过|
|[b5-silent](matrix/cost/b5-silent/team-0.json)|team|-6.12 / -10.51|135.85 → 121.75|204.20 → 191.70|-8.78 / -9.10|467.4|通过|
|[b5-silent](matrix/cost/b5-silent/town-0.json)|town|-16.32 / -12.57|117.05 → 83.15|178.50 → 137.70|-30.59 / -22.86|806.3|通过|
|[b5-silent-extra](matrix/cost/b5-silent-extra/defuse-0.json)|defuse|-1.04 / -9.15|59.45 → 53.50|111.00 → 70.20|-9.00 / -32.70|145.4|通过|
|[b5-silent-extra](matrix/cost/b5-silent-extra/raid-0.json)|raid|-2.61 / -8.53|150.50 → 138.55|253.90 → 196.50|-6.95 / -22.61|532.8|通过|
|[b6-on](matrix/cost/b6-on/opening-0.json)|opening|-10.81 / -13.61|155.10 → 136.75|232.70 → 187.20|-11.83 / -13.41|307.8|通过|
|[b6-on](matrix/cost/b6-on/raid-0.json)|raid|-4.38 / +11.44|148.40 → 140.90|210.00 → 187.50|-5.05 / -4.41|266.5|通过|
|[b6-on](matrix/cost/b6-on/town-0.json)|town|-2.38 / -9.55|105.25 → 97.95|169.40 → 134.00|-7.84 / -22.00|718.9|通过|
|[b6-on-extra](matrix/cost/b6-on-extra/raid-0.json)|raid|-1.43 / +6.93|151.10 → 138.60|206.70 → 187.40|-7.35 / -0.34|304.6|通过|
|[b6-silent](matrix/cost/b6-silent/bridge-0.json)|bridge|+2.76 / +30.65|117.10 → 115.50|168.50 → 175.30|-1.37 / -12.99|253.1|通过|
|[b6-silent](matrix/cost/b6-silent/defuse-0.json)|defuse|-1.31 / +3.51|58.25 → 51.75|113.30 → 75.90|-10.82 / -33.01|156.4|通过|
|[b6-silent](matrix/cost/b6-silent/opening-0.json)|opening|-5.11 / +6.39|141.00 → 125.15|208.50 → 174.80|-11.37 / -16.16|500.9|通过|
|[b6-silent](matrix/cost/b6-silent/raid-0.json)|raid|-2.94 / -2.53|139.05 → 132.40|242.90 → 204.40|-6.05 / -18.11|510.3|通过|
|[b6-silent](matrix/cost/b6-silent/range-0.json)|range|-0.47 / -1.81|132.05 → 122.95|170.00 → 152.20|-5.34 / -10.47|271.8|通过|
|[b6-silent](matrix/cost/b6-silent/royale-0.json)|royale|+5.64 / +9.21|55.25 → 52.95|92.10 → 83.80|-4.16 / -6.70|181.2|通过|
|[b6-silent](matrix/cost/b6-silent/team-0.json)|team|-6.14 / -8.82|129.40 → 115.60|174.40 → 157.30|-10.94 / -9.56|252.3|通过|
|[b6-silent](matrix/cost/b6-silent/town-0.json)|town|-4.40 / -5.77|87.45 → 81.75|125.20 → 108.90|-7.83 / -18.61|699.9|通过|
|[b6-silent-extra](matrix/cost/b6-silent-extra/bridge-0.json)|bridge|-2.05 / -12.36|129.05 → 127.15|198.80 → 194.50|+1.43 / -2.16|448.2|通过|
|[b6-silent-extra](matrix/cost/b6-silent-extra/royale-0.json)|royale|-2.79 / -6.83|57.50 → 56.25|87.20 → 96.90|-0.36 / +10.74|165.7|**失败**|
|[b6-silent-extra](matrix/cost/b6-silent-extra/town-0.json)|town|-0.18 / -5.55|96.90 → 89.65|152.40 → 129.00|-9.53 / -2.20|629.3|通过|
|[debt](matrix/cost/debt/opening-0.json)|opening|-13.42 / -13.43|151.30 → 136.50|196.00 → 221.40|-13.05 / +7.04|499.2|通过|
|[debt](matrix/cost/debt/royale-0.json)|royale|-19.11 / -38.90|70.05 → 54.55|129.20 → 89.20|-22.13 / -31.97|192|通过|
|[debt-check](matrix/cost/debt-check/opening-0.json)|opening|-8.72 / +1.66|160.40 → 146.80|242.40 → 261.90|-7.29 / +6.77|535|通过|
|[switch](matrix/cost/switch/opening-0.json)|opening|+4.76 / -12.27|144.30 → 142.30|265.90 → 203.50|-1.39 / -17.71|382.2|通过|
|[switch](matrix/cost/switch/raid-0.json)|raid|+4.32 / +3.36|138.35 → 147.00|189.90 → 219.40|+5.46 / +4.73|431.2|**失败**|
|[switch](matrix/cost/switch/town-0.json)|town|+8.31 / +11.62|89.90 → 99.80|135.20 → 162.90|+11.01 / +1.64|765.8|**失败**|
|[switch-check](matrix/cost/switch-check/raid-0.json)|raid|+4.42 / -20.79|150.40 → 147.05|421.60 → 214.70|-2.23 / -37.82|504.8|通过|
|[switch-check](matrix/cost/switch-check/town-0.json)|town|-13.38 / -9.22|95.00 → 105.35|149.20 → 228.00|+12.40 / +16.45|891.6|**失败**|
|[switch-extra](matrix/cost/switch-extra/opening-0.json)|opening|+5.71 / +3.18|137.45 → 143.05|200.50 → 234.60|+6.06 / +17.01|342.1|**失败**|

## 如何复算

在包含历史的仓库根目录运行，均以终版 dist 为目标。最后一条在新目录导出明细，路径可更换。数据结构中 slow 和 neighbors 各列依次为从 0 起含预热的帧号、总毫秒、模拟、绘制及等待、AI、寻路次数、绘制次数、三角面和动态实例计数。模拟、AI、声音计时有嵌套，不能相加。

~~~sh
R=docs/reports/beta-7-final
python docs/handoff/beta-7-final/budget38.py "$R/matrix/cost" dist/Skybreak.html
python docs/handoff/beta-7-revision/budget.py "$R/matrix/cost" dist/Skybreak.html
python tests/recount7f.py "$R"
python tests/extract7f.py "$R" /tmp/skybreak-recount timing native
~~~

## 改动及定位

- **开局与桥面**。原件逐物件[提交记录](iterations/draw/)的十人开局为 204 次绘制，桥面为 101 次。保留场景物体，静态不透明批次用可更新的索引区间。第一人称仅对单面刚体在相机局部空间检查几何面，边缘多留 0.05，双面、反射相机及非完整绘制区间跳过。保留[边界试错](iterations/README.md)。同包开声十人确认批仍未过。最慢三帧模拟分别为 9.4、15.0、2.5 ms，绘制与读回分别为 330.8、298.2、339.6 ms。
- **群岛与爆破**。可见房间的固定室内件按视锥更新索引，遮挡时避免无效上传。门洞只在安全眼高的单视图使用。爆破对 B5 首批与确认过线问题未复现。B6 群岛确认批最慢三帧分别 126.3、165.7、144.2 ms，其中绘制加等待占 125.5、165.2、142.0 ms。P50 有改善，P95 仍超标，不能只据此归结为主机波动。
- **开关声**。相同输出、同增益、无包络的并发音符共享增益节点，保留每个声源与调度。监听方向改为标量计算，去除逐声部临时向量及参数闭包。保持动态声像、频率、更新、容量、声强及天气。港区同包首批关声和开声模拟中位约 1.4 → 2.6 ms，绘制及等待 136.9 → 143.8 ms。雨战读回包含调度竞争，不能把这段差值都归因于音频函数。
- **集镇**。同包开声两批模拟中位 1.7 → 3.3 与 1.6 → 3.9 ms，绘制及等待 88.55 → 94.95 和 92.30 → 101.10 ms，二者均增加。六次开声最慢都在第 110 帧，程序计数从 22 增为 28。例见[首批第三对](matrix/cost/switch/town-2.json)，关声 681.8 ms、开声 715.0 ms，其中模拟只占 0.9 和 1.2 ms。原件[独立插桩](iterations/cost-before/town-0.json)同一帧也出现 705.9 和 736.6 ms 的峰值，开声侧提交 345.1 ms、等待 390.3 ms。首次使用着色器是排查线索，一次峰值无法解释 P50。尚不能将渲染器、声音线程和调度竞争精确分摊。
- **轨迹**。B4 群岛 3 对从第 0 帧起朝向就有差异。例如[第一对](matrix/cost/debt/royale-0.json)同为 32 人、位置相同，朝向 1.570497876 与 1.571883259，后续伤害与在途弹也不同，单列为历史对照，不推断同轨加速。其余 111 对逐帧的射击、伤害、在途、存活、位置和朝向字段一致。实际设备及真人感受仍须另验。

## 六景复查

[相同构图的提交与三角面](extra/draw.txt) · [原件](iterations/draw.txt) · [原件与候选的插桩明细](analysis/instrumented.csv) · [终版分段原始记录](extra/breakdown/)。这些单对开关声诊断不加入正式批。十人、桥面、港区、集镇、爆破、群岛各自提交次数不变，十人为 204，桥面为 101，集镇为 85。十人三角面 148432 → 119503，集镇 71134 → 54417。[19 机位](ui/pixels/pixels.json)核对了世界画面等价。

集镇开声第 110 帧 559.2 ms 中，模拟 5.3 ms、绘制提交 199.4 ms、同步等待 354.5 ms。关声同帧 533.2 ms。该场开声的模拟、提交、等待中位分别为 3.8、5.25、75.85 ms，声场自身中位 2.0 ms。声部峰值 64，120 个有效帧内有 870 个滤波器和 675 个声像器创建。桥面、爆破、港区开声的等待中位为 112.9、47.45、111.2 ms。十人最慢帧 371.9 ms，等待 363.6 ms。后续若继续调整，需要在不改变事件时间、空间化和画质的约束下分别隔离声源创建与渲染排队，再重采所有终版数据。现有样本不足以证明所有超线都有同一个原因。
