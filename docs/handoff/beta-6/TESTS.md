# Beta 6 · 复测、试听与证据规范

[任务书](README.md) · [修订单](FIXES.md) · [验收表](checklist.csv) · [原件指纹](baseline/game.sha256)

## A　正确接手

需要 Python 3、Playwright、Chromium、支持 WebP 的 FFmpeg、Git 与中文字体。所有实验用隔离浏览器和匿名档案。先检查当前工作，不能覆盖未提交内容。下列例子假设目录和分支尚未占用，远端关系仍和派发时相同。

```sh
git status --short --branch
git fetch origin main:refs/remotes/origin/main develop:refs/remotes/origin/develop review:refs/remotes/origin/review
git fetch origin tag skybreak-beta-1 tag skybreak-beta-1-5
git log -6 --oneline origin/review
git merge-base --is-ancestor 987162c0a69b46d9ea33c7f862aa54385ca9b800 origin/review
git diff --stat 987162c origin/review
git diff --stat origin/review...origin/develop
git worktree add -b feature/beta6-audio ../skybreak-beta6 origin/review
cd ../skybreak-beta6
python tests/verify.py
git merge --no-edit origin/develop
git diff --exit-code origin/review HEAD -- src assets build.py tests dist
D=docs/handoff/beta-6
(cd "$D" && sha256sum -c SHA256SUMS)
(cd dist && sha256sum -c ../docs/handoff/beta-6/baseline/game.sha256)
```

先读差异再合并。发现新游戏代码时先在独立副本复原 987162c 结果，再对后继版本单独核验。保留最新修复与实测版本。不要改历史脚本或旧件校验值来消除差异。只有任务包时，回到相同候选仓库根目录使用解压后的脚本，旧测试与游戏仍取自仓库。

## B　原包实测与新包断言

```sh
set -e
mkdir -p test-output
T=$(mktemp -d test-output/b6-XXXXXX)
A=docs/handoff/beta-5
D=docs/handoff/beta-6
git show db843c7e35faf0baba6c2f1ec8efecb7c388d06a:dist/Skybreak.html > "$T/b4.html"
git show 987162c0a69b46d9ea33c7f862aa54385ca9b800:dist/Skybreak.html > "$T/b5.html"
python tests/review5.py
python tests/budget5.py "$T/b4.html" "$T/b5.html" docs/reports/beta-5/cost > "$T/cost5.md"
python "$A/boundary.py" --out "$T/boundary.json" --check
python "$A/sidearm.py" --out "$T/sidearm.json" --check
python tests/closing5.py "$T/closing"
python "$D/stress.py" --out "$T/stress.json"
python "$D/doors.py" --out "$T/doors.json" --screens "$T/doors"
python "$D/mix.py" --out "$T/audio"
```

`review5.py`、旧帧表及原包字节比较只用于历史包。新包先 build、verify，另建目录重跑其余项目并新增断言。探针返回零仅说明完成采集或脚本内有限断言通过。必须按下表复核实际结果。

|数据|旧件行为|修订版必须满足|
|---|---|---|
|boundary、sidearm、closing|原 R1–R4 已通过，含双站 16 个边界、15 枪、六组声音、转移与触控|原断言及事件明细均通过，补真实遗物后开火、提示和个人信用|
|[doors](baseline/doors.json)|空门 24/24，遗物 0/24|与 [F1](FIXES.md) 一致。若新增显式切换键，另交键鼠与触控的真实输入适配测试，不得只写内部已选对象|
|[stress](baseline/stress.json)|64 组堆叠守恒。治疗后缓存 16.328、实重 15.128。移动监听依次为真、假、真、假|原 64 组无退化。缓存等于实重，速度系数回到 1。移动监听为真、真、假、假。有效事件一次消费，过载保持有界|
|[mix](baseline/mix.json)|15 枪交替共用两份主采样。左右同时开火只剩先触发者，38 米截止|有正确声源身份、枪型、非突断距离曲线和双侧实际输出。以新音频事件和真实波形交叉证明|

stress 以固定 10 ms 步进布置接收者位置，起始声源在量化网格点，观察 550 ms 后是否听见。doors 的伤亡由脚本触发，拾取、门和按键处理来自游戏。mix 使用 Chromium 的双声道 OfflineAudioContext，保留原游戏合成、总线、压缩与限幅。它布置合法射线并调用 think9，检查是否确实生成弹道，不推进后续命中。每段相隔 0.8 秒，采样率 48 kHz，RMS 为前 200 ms 线性均方根。notes 记录临时缓冲序号、帧长及播放速率，序号不是枪号。此法不覆盖扬声器、设备时延或真人听辨。

[四秒原声](baseline/mix.wav) 的 0.0、0.8、1.6、2.4、3.2 秒分别是左 AKM、右 AA12、同刻左先、同刻右先和关闭音效。用舒适音量听，禁止逐段归一化后推断衰减。闭音前有微量尾音。两次采集的 JSON 一致，384000 个交错 PCM 数值仅 3 个相差 1 个量化单位，复测以实际波形和事件匹配为准。新版本若改变事件接口或引入真实延迟，保留原文件，另交等价采集器、绝对时间对齐和首个变化原因。

## C　复现同一场交火

1. 每条记录包含版本、游戏哈希、种子、射手及生命、真实枪号与附件、发射及弹着时间、听者与声源位置、遮挡、音频调度时间、声部和丢弃理由。同步记录无压缩实际输出。不得仅用调用次数、ID 不同或手工拼接声效证明混音有效。
2. **15 枪**　每枪第一人称、友方和敌方各跑单发及合法连续节奏，至少三次相同输入重复。记录弹匣、枪口事件、弹道、机械层与尾音。无自动模式按合法单发。MG3 两档、AA12 九弹丸、M24、K9、消音和无枪口对照。换弹分别在 0.20、0.62、0.87 节点前后中断。检查死亡、换枪及在途弹。至少对四把特征枪保存完整波形及频带分析。
3. **空间**　K9、AKM、AA12、M24 分别测 5、15、30、37.9、38、38.1、45、60 米，团队加 35.9、36、36.1 米。孤立事件可布置合规射手，实际 AI 超出感知范围不得强制射击，须另用源事件回放注明。每点五次，固定方位与增益，报告扣除底噪后的事件能量。5 至 30 米中位应下降至少 6 dB，近中远可辨，原截止前后相邻点不得骤降超过 3 dB 或突然丢掉全部主枪响。静默底噪单列，不以除零证明改善。
4. **方位和遮挡**　同一枪同距离测前后左右及四斜向、旋转 90/180 度、第一人称与观战切换、上层与楼下。左右主能量方向正确，转身后相应翻转。左右各一名射手，同刻与相差 10/40 ms，各交换发射顺序。双方直接声都须可测，禁用把单侧复制到双声道的方法。检查单声道折叠。
5. **几何**　同机位测开闭卷门、整窗与碎窗、木隔板、实墙、楼板、楼梯开口和动态掩体。比较直达声与 2–8 kHz 能量。等距实墙高频应比无遮挡低至少 6 dB，开口恢复趋势正确，遮挡刷新在 150 ms 内响应并平滑过渡。控制声源位置与环境，避免把声源远离当成遮挡。远处房间不得穿墙实时追踪。天气音量和 AI 雨衰分开测试。
6. **流程**　六模式实跑。爆破双站十人、团队十人开局、群岛 16/32 人集镇与桥头、黑潮港多层与条件撤离、训练靶场、经典特殊单位。检查脚步材质、换弹、拾取与治疗、门窗、车辆、雨、缩圈、近失、护甲、播报与结算。测试关键播报前后 100 ms 出现相反状态、连按命令、同帧死亡、退出重进、静音切换。过期信息不得重播。
7. **可比波形**　输出同增益双声道 PCM 或无损格式、时间码和采集链。至少有一组通过正常 AudioContext 运行并采集主输出，检查实时调度与离线结果差异。记录默认/最大音量的峰值、RMS、通道能量、同时声部峰值和回收原因。默认最大混音峰值不超过 −1 dBFS，无非有限数、硬削波或逐次变响。全静音后 150 ms 至恢复前的稳态峰值低于 −70 dBFS，不得有新报告音。音效、音乐、语音独立调节的互扰单列。
8. **实际听辨**　用 [试听记录模板](listening.csv) 给可用的真人听者做隐藏答案的随机试次。左右各 6 次，近中远各 4 次，开关门各 6 次，K9、AKM、AA12、M24 各 3 次，另测双侧同时发声与听不清。每项仅改变目标变量。记录听者匿名编号、设备、输出模式、混淆矩阵与原始答案。建议左右与门各至少 10/12，远近及四枪各至少 9/12，未达标追查。缺真人留待补验，绝不能用模型、频谱或脚本填真人答案。手机外放、独显主机耳机和 file:// 分列。

上述数值是第六轮工程验收目标。无需购买设备或上传玩家语音。听感意见、波形与规则判定分开记录。

## D　游戏回归与性能

- 保留前五轮脚本和基线。按 `docs/handoff/beta-5/TESTS.md` 第 3 至 5 节复跑核心项，含 96 例、八局、16 个新增压力局、15 枪 24060 姿势、匿名旧档、四尺寸封面、六模式两轮和控制救援。额外执行 `tests/matrix5.py` 的 41、73、79、219、5903、8321 双人数共 804 个点位，`tests/survive5.py` 的 32 次主动落地与 16 局结算、`routes5.py`、`port5.py` 默认及 --power、`bounds5.py`。详见 [旧版执行说明](https://github.com/J-Ruan/test1/blob/987162c0a69b46d9ea33c7f862aa54385ca9b800/docs/reports/beta-5/RETEST.md)。轨迹变化要定位首次分歧。地图样本不得变成硬编码分支。
- 对同一修订包固定游戏与浏览器随机流，对比真实声音、全静音、无声卡和声部压力四次。相同输入的射击、弹着、伤害、AI 线索、路线、资产与胜负应一致。F1–F3 有意修订前后另列可解释差异。禁止通过降低渲染、分辨率、人数、寻路或听觉范围来换指标。
- **F4 归还旧预算**　单独运行固定输入、同机同档位。用历史 `tests/cost5.py` 对照 Beta 4 和最终版的 royale、opening。再以 Beta 5 为基线复核八场景。开局及上述两处固定三对，运行顺序旧新、新旧、旧新。30 帧预热，120 帧计时。取每对 P50 与第 114 个排序值的 P95 相对增幅，再取三对增幅中位。P50 不超过 +5%，P95 不超过 +10%。其余场景先一对，有一项超出补两对。记录启动和首次声库准备成本，不能并入预热消失。保留超标行。
- **声音增量另测**　旧 cost5 使用静音。新增实际解锁并播放的等价基准，锁定同一脚本、混音量、浏览器与帧数，记录实际音频时钟是否推进。至少测十人密集开火、32 人进屋、港区雨战。按同等预算比较 Beta 5 开声与最终版开声，另报最终版开关声差值。连续三场与十次进退场后统计节点、听者、在播队列、解码缓存、内存及首次启声延迟。无持续积累、长尾卡死或跨局声音。
- **旧采样复验示例**　Linux 上选实际可用 CPU 编号。下列命令适用于允许 0–3 的机器，切勿与其他浏览器回归或编码并跑。为每一组选择全新输出目录。

```sh
taskset -c 0-3 python tests/cost5.py "$T/b4.html" dist/Skybreak.html "$T/debt" --confirm royale opening
taskset -c 0-3 python tests/cost5.py "$T/b5.html" dist/Skybreak.html "$T/final" --confirm defuse royale raid opening
taskset -c 0-3 python tests/cost5.py "$T/b5.html" dist/Skybreak.html "$T/final" town bridge range team
python tests/budget5.py "$T/b5.html" dist/Skybreak.html "$T/final" > "$T/comparison.md"
```

budget5 的固定说明文字沿用历史版本，最终报告按实际哈希和命令注明比较对象。软件渲染数据只用于相对评估。保留每帧原始行、输入事件、首个差异及失败录像。实体独显与手机记录声音、操作、帧耗和温控。另运行 `python tests/test_file9.py --local` 检查解压直开，受策略限制时不得绕过或将断网路由当成本地通过。

## E　回读与提交

在候选副本中先原包 verify，再 build，提交后在干净副本验证 `git diff --exit-code -- dist`、`python tests/verify.py`、`(cd dist && sha256sum -c SHA256SUMS)`、`python tests/test_game.py` 与 `python tests/test_file9.py`。ZIP 根只含同一 HTML。核对断网、离开与刷新。旧档不可清空或强迁移。

在 `docs/reports/beta-6/` 交付摘要、修订、实测命令、版本指纹、验收表副本、前后无损音频、带 HUD 与声音的交火实录和时间码。至少展示两侧同响、跨门换层、K9 回退、门口遗物、雨天车辆与撤离播报。视频编码帧率和真人设备帧耗分开。提供首包、完整游戏提交和材料补交提交。保留历史任务原件。仅向 review 快进推送，回读 SHA 并从固定链接重新下载、解压和比对。未验项说明原因、影响与补验步骤。
