# Beta 7 复验、门槛和证据

[开发任务书](README.md) · [修改意见](FIXES.md) · [逐项验收](checklist.csv) · [交接指纹](SHA256SUMS)

## 1　建立可比基线

使用隔离目录、匿名档案、Python 3、Playwright、Chromium、中文字体、NumPy 和 FFmpeg。检查工作区和远端提交。以下命令假定分支和目录未占用。实际后继发生变化时先列差异，保护他人提交。固定版本用 git show 取历史文件，不能拿后续版本覆盖旧基线。

```sh
git status --short --branch
git fetch origin main:refs/remotes/origin/main develop:refs/remotes/origin/develop review:refs/remotes/origin/review
git fetch origin tag skybreak-beta-1 tag skybreak-beta-1-5
git log -6 --oneline origin/review
git merge-base --is-ancestor 3cde4952dd7bd0c3f186496744ddf5cad5331904 origin/review
git diff --stat 3cde495 origin/review
git diff --stat origin/review...origin/develop
git worktree add -b feature/beta7-ui ../skybreak-beta7 origin/review
cd ../skybreak-beta7
git merge --no-edit origin/develop
git diff --exit-code origin/review HEAD -- src assets build.py dist tests
D=docs/handoff/beta-7
(cd "$D" && sha256sum -c SHA256SUMS)
T=$(mktemp -d)
echo "$T"
git show db843c7:dist/Skybreak.html > "$T/b4.html"
git show 987162c:dist/Skybreak.html > "$T/b5.html"
git show 3cde495:dist/Skybreak.html > "$T/b6.html"
curl -fLsS --retry 2 https://github.com/J-Ruan/test1/raw/refs/heads/main/docs/handoff/Skybreak-Beta7-Kit.zip -o "$T/kit.zip"
unzip -q "$T/kit.zip" -d "$T/kit"
(cd "$T/kit" && sha256sum -c SHA256SUMS)
diff -qr "$D" "$T/kit"
for name in Skybreak.html Skybreak.zip
do
  curl -fLsS --retry 2 "https://github.com/J-Ruan/test1/raw/$(cat "$D/baseline/review.txt")/dist/$name" -o "$T/$name"
done
sha=$(realpath "$D/baseline/game.sha256")
(cd "$T" && sha256sum -c "$sha")
cmp "$T/b6.html" "$T/Skybreak.html"
unzip -p "$T/Skybreak.zip" Skybreak.html | cmp - "$T/b6.html"
python tests/verify.py
python build.py
git diff --exit-code -- dist
```

核对基线与原下载一致后，先跑旧件，再对每个修订和最终候选使用新输出目录。对实际发生变化的后继版本另立一列。提交号、游戏 SHA、设备、浏览器版本、输入脚本、档位、分辨率和失败尝试随结果保存。下列脚本均在含完整候选的根目录运行。若从 ZIP 使用探针，可将 D 指向解压后的目录。

## 2　六项快速复核

```sh
V=$(mktemp -d)
echo "$V"
python "$D/priority.py" "$V/priority.json"
python "$D/hearing.py" "$V/hearing.json"
python "$D/layout.py" "$V/ui"
python docs/handoff/beta-6/doors.py --out "$V/doors.json"
python docs/handoff/beta-6/stress.py --out "$V/stress.json"
python docs/handoff/beta-6/mix.py --out "$V/mix"
python "$D/measure.py" docs/handoff/beta-6/baseline/mix.wav "$D/baseline/mix.wav" "$V/mix/mix.wav" > "$V/balance.json"
```

- **字幕**　priority 通过真实爆破规则生成最后五秒警告。固定模拟时钟下比较六组，受控布置 A 站装置与 100 ms 间隔。旧样本只有 normal 保留，改后执行 `python "$D/priority.py" "$V/strict.json" --check` 须六组保留。再用正常 AudioContext 和真实按键，补两个站点、50/100/500 ms、警告结束、同主题更新、真实解除或引爆、退出重进。无设备情形不应启用 AudioContext。截取渲染后的 HUD 与事件，不能只查内存。
- **AI**　hearing 是 31 号听者、非网格源、雨量切换、半径两边各 0.1 米及恰好边界的 12 组控制实验。仅收到发声时有效的粗坐标，每组至多一次。配合原 doors、stress、edges6、closing5、boundary、sidearm 和 retake 覆盖开门、物资、重量、接管与换枪原样本。开关声和抢占不会改变模拟结果。
- **布局**　layout 通过真实封面按钮进入，基地出现后停止主循环再取样。取四种尺寸初始截图与 getBoundingClientRect、中心命中。弹窗出现后底层按钮不应可点，只核对顶层有效控件。脚本仅作定位，补真实运行、点击坐标、边缘与滚动验证。若改 DOM，保留旧探针并提供等价映射。
- **实际输出**　mix 的左 AKM、右 AA12、左先、右先、静音每段 0.8 秒。measure 读取每段起始 200 ms 的双声道 PCM，比较左右 RMS 的分贝差。目标为左右方向正确、两次双声道均保留、调换顺序的差值 ≤ 3 dB。静音稳态单列。输出无归一化，试听先调低系统音量。

## 3　界面与输入验收矩阵

**尺寸与状态**　320×568、360×800、390×844、568×320、844×390、768×1024、1280×720、1366×768、1920×1080。桌面增加 125% 与 150% 缩放。覆盖安全区、窄高、超宽、系统字号变化、低动态、简洁 HUD 和横竖互转。至少对 320、390、844、1366 四种尺寸保存同机同场景对照与命中记录。触控模拟、绘制断言、真人实机分列。

|任务|最少样本|判定|
|---|---|---|
|冷开和回流|新档、旧档、未结算档、只读存储，四种输入和双击|封面与历史版同图同字，进入一次，无早写档，六模式都可达|
|训练路径|新老档各三次，键盘单独一轮|从基地最多两次主动点击，退出不扣账，回到此前选择|
|模式确认|六模式逐一进局、退出、结算，各有返回或重试|地图、风险和实际规则一致，练习无库存或奖励变化，不能绕过弃局代价|
|撤离资产|借用、自备、满仓、余额不足、双击、跨页竞争、失败恢复|同存档依次对比物品 ID、数量、耐久、余额、保险、任务和唯一结算号|
|导航与弹层|主要页面在九组尺寸逐页遍历|按钮在可见区域内且无遮挡，滚动可到末项，返回位置及焦点正确，底层无响应|
|射击并用|三指移动、转向和射击各 20 次，左右手各一轮|记录 pointerId、按下、抬起、取消、开火次数和相机变化，零粘连、零穿透|
|持有型交互|门口 F/G/B、爆破接管、治疗、撤离、登车各 5 次|完成、松开和中断结果正确，跨场景无旧输入和字幕|
|编辑布局|拖拽抵边、重叠、取消、保存、旋转、极端旧值、重载|开火等关键操作可用，横竖独立，恢复单类默认不改资产与其他偏好|
|无障碍|键盘全程、焦点绕行、无声与有声、字幕大小、亮暗天气|危险可由文字判断，字幕无裁切，预览不修改战斗、存档、队列或输出开关|

触屏主行动、开火、瞄准、互动、危险确认与关闭的有效区域至少 44×44 CSS px，其他可点击操作至少 32×32，避免相邻命中区相交。限空间时可拆页、折叠或使用可达滚动区。以可实际点中的区域计，检查中心和距四边内缩 3 px 的点。画面像素做参考，禁止只给透明大框而相互覆盖。基地、商店、背包、枪械、档案、设置、暂停与结算均做完整操作，截图不能代替点击。普通文本对固定底板对比度目标 ≥ 4.5:1，关键图标 ≥ 3:1，三维背景用最不利截图核对。

## 4　声音、性能与稳定性

使用 [第六轮原复测说明](https://github.com/J-Ruan/test1/blob/3cde4952dd7bd0c3f186496744ddf5cad5331904/docs/reports/beta-6/RETEST.md) 的 fixtures 和音频录制方法。跑完 fixes、tactics、archive、maps、port 五组，保留每组 status 及未通过项。重跑 salvo6、space6、events6、output6、field6、continuity6、focus6、access6、twins6 --live、warm6、lifetime6、heap6。保留原脚本及失败行，界面改名时另附新旧元素映射和测试修订原因。对齐弹道、伤害、换弹断点、随机流和结算。旧数据表的版本断言不可改成无条件通过。

1. 默认和最大压力峰值 ≤ −1 dBFS，静音稳定后 < −70 dBFS，有限采样、无长尾残音。核对主声关联、射击位置、门墙与载具变化。四枪 5→30 米能量至少衰减 6 dB，36 和 38 米附近相邻 0.1 米无超过 3 dB 跳变。0/10/40 ms 双侧与调换顺序、同枪连射、32 人压力、64 声部预算及清理，须保留关键威胁。交实际 AudioContext 输出和同增益无损片段，不能只交日志。
2. 重新从最终游戏出 54 题随机盲听，左右与开关门各 12 题建议至少 10 对，近中远和四枪各 12 题建议至少 9 对，双侧 6 题单列。先匿名作答，交原表和混淆矩阵，允许听不清。参照上轮 [听辨表](https://github.com/J-Ruan/test1/blob/3cde4952dd7bd0c3f186496744ddf5cad5331904/docs/handoff/beta-6/listening.csv)。不以频谱代答。
3. 性能单独串行。固定浏览器、CPU、分辨率 480×270、流畅、种子、模拟步长和同步读回。每对 30 帧预热加 120 帧有效，P95 取排序后第 114 值。逐对计算候选相对基线的增幅，取三对增幅中位，顺序旧新、新旧、旧新。P50 ≤ +5%，P95 ≤ +10%。记录首帧、首次解锁、冷暖准备、可交互时间、时钟、雨量和最慢帧。不能用游戏进程不同的两条轨迹声称行为等价。

```sh
export OPENBLAS_NUM_THREADS=1
G=dist/Skybreak.html
python tests/cost5.py "$T/b4.html" "$G" "$V/debt" --confirm royale opening
python tests/pairs6.py "$T/b4.html" "$G" "$V/debt"
for base in b5 b6
do
  python tests/cost5.py "$T/$base.html" "$G" "$V/$base-silent" --confirm
  python tests/pairs6.py "$T/$base.html" "$G" "$V/$base-silent"
  python tests/cost6.py "$T/$base.html" "$G" "$V/$base-on" --confirm opening town raid
  python tests/pairs6.py "$T/$base.html" "$G" "$V/$base-on"
done
python tests/cost6.py "$G" "$G" "$V/switch" --switch --confirm opening town raid
python tests/pairs6.py "$G" "$G" "$V/switch"
```

pairs6 超标返回 1，每组保留退出码，继续完成其他独立组。另测真实 RAF 下基地、背包、设置、操作响应和入场，记录每项至少 3 轮，列出首屏与输入到绘制延时、长帧、DOM 节点和相同档位对照。手机和独显另列原生数据、温控与帧耗。

4. 至少三个完整对局、十次切场和两批独立 60 次返厅。相同种子、固定停留，在第 6、12、24、36、48、60 次及必要的延长批次，采样可达引用、GC 后堆、编译代码、DOM、事件监听、音频对象、纹理和队列。对照关闭声音及不打开新面板，分离原因。场景对象不得逐局滞留，声部和队列清零。若持续正增长要给持有链、修复和再测，缺关键数据标待补验。

## 5　交付

- 报告放 `docs/reports/beta-7/`，复制验收表填写。标明通过、失败、待补验或有依据的不适用。P0 失败阻断验收，P1 未过保留修订，P2 缺设备写明影响、补验步骤。可以提交不合格候选供复查，不得宣称全通过。
- 实录至少包含小屏完整冷开、训练到返厅、左右手多指与中断、整备和账本、静音爆破与开声对照、过门拾取及雨战撤离。保留时间码、音频采集点、原图、原始数据及失败例。录制帧率与实际性能分开。
- `python tests/verify.py`、重建零差异、ZIP 根只含同一 HTML，断网冷开刷新、存档导入导出。`python tests/test_file9.py` 与 `python tests/test_file9.py --local` 分列。受策略限制时留错误，不绕过。以允许 file 协议的真实设备补验。
- 分开记录原件、早期试玩、修订和最后游戏提交。只快进 review，回读远端 SHA、实际下载并再验 HTML、ZIP、源码和报告。临时文件、私有存档、个人标识和凭据均不得上传。历史下载说明放在本轮报告，主入口、正式包和 Release 保持原状。
