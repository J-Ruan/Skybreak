# Beta 7 修订验收与复跑

[任务书](README.md) · [复现与修改意见](FIXES.md) · [修订验收表](checklist.csv) · [包内校验值](SHA256SUMS) · [原验收矩阵](https://github.com/J-Ruan/test1/blob/main/docs/handoff/beta-7/TESTS.md)

## 1　取件与隔离

使用完整 Git 历史、Python 3.10+、Playwright、PATH 内的 Chromium、中文字体、NumPy、FFmpeg、curl、unzip 和独立匿名档案。以下为 Linux / Bash 示例。从已有仓库根目录开始，分段执行，保留每段退出码。路径、分支名若占用请改成空闲名称。绝不覆盖其他会话的工作。

```sh
git status --short --branch
git remote get-url origin
git fetch --no-tags origin main:refs/remotes/origin/main develop:refs/remotes/origin/develop review:refs/remotes/origin/review
git fetch origin tag skybreak-beta-1 tag skybreak-beta-1-5
BASE=69872311c9625097066e63b7e9d63c7c188106e0
git merge-base --is-ancestor "$BASE" origin/review
git log -6 --oneline origin/review
git diff --stat "$BASE" origin/review
git diff --stat origin/review...origin/develop
T=$(mktemp -d)
echo "$T"
git worktree add --detach "$T/original" "$BASE"
git worktree add -b fix/beta7-revision "$T/work" origin/review
cd "$T/work"
git merge --no-edit origin/develop
git diff --exit-code origin/review HEAD -- src assets build.py dist tests
D=docs/handoff/beta-7-revision
G=dist/Skybreak.html
(cd "$D" && sha256sum -c SHA256SUMS)
curl -fLsS --retry 2 https://github.com/J-Ruan/test1/raw/refs/heads/main/docs/handoff/Skybreak-Beta7-Revision-Kit.zip -o "$T/kit.zip"
unzip -q "$T/kit.zip" -d "$T/kit"
(cd "$T/kit" && sha256sum -c SHA256SUMS)
diff -qr "$D" "$T/kit"
for name in Skybreak.html Skybreak.zip
do
  curl -fLsS --retry 2 "https://github.com/J-Ruan/test1/raw/$BASE/dist/$name" -o "$T/$name"
done
(cd "$T" && sha256sum -c kit/baseline/game.sha256)
cmp "$T/Skybreak.html" "$T/original/dist/Skybreak.html"
cmp "$T/Skybreak.zip" "$T/original/dist/Skybreak.zip"
(cd "$T/original" && python tests/verify.py && python tests/audit7.py && python build.py && git diff --exit-code -- dist)
```

上游有新提交时先判断改变了游戏还是资料。若分支已分叉或合入涉及游戏，先查差异，必要时单独读取资料。固定原件、实际起点、最后交付件分别记 SHA。上述 `audit7.py` 锁定历史构建，只在固定副本中用。核查原件通过再重建。后继若已有修复，按同一反例重放，避免回退或重复修改。

## 2　三个界面问题的快速对照

```sh
(cd "$T/original" && python "$T/kit/probe.py" "$T/Skybreak.html" "$T/before")
cat "$T/before/result.json"
# 修订并用 build.py 重建后，在 work 根目录执行。每次采用新的输出路径。
V=$(mktemp -d)
echo "$V"
python "$D/probe.py" "$G" "$V/after" --check
```

`probe.py` 产生八张 PNG 和 result.json。原件预期 `default / fire / noPageErrors` 为真，`custom / editor / ammo / start` 为假，见[实测输出](baseline/probe.json)。默认只采集，`--check` 将任一未达条件报告为退出 1。修订后七项都应为真。若脚本中止、无输出或出现异常，记录为测试失败并排查，不能当作复现成功。

- 爆破用 rig8 固定时钟和 fixtures4 布置现场。按键经真实触摸拖放。基地、编辑器和靶场用自然页面循环。脚本读取 Canvas 实际绘字范围和按钮矩形，测中心与四边内缩 3 px，并在生效的开火键上实点。它只检查这些状态和代表性按钮，几何相交还要用画面确认。可见文字移到 DOM、绘制方式或选择器变动时保留原脚本，另交等价断言、映射和新旧对照，缺文字不能算通过。
- 再用自然循环操作。默认、原冲突点、合法近邻、旧版保存后导入各做一轮。覆盖 320×568、360×800、390×844、568×320、844×390、768×1024、1280×720、1366×768、1920×1080，左右手与横竖互转。两组问题横屏尺寸补键尺寸 90/100/115%、字幕 1/1.2/1.4、透明度两端、简洁 HUD、系统栏及非对称安全区。逐项留样，交叉测最大组合。原生桌面缩放 125% / 150% 和系统字号另测。
- 主行动、开火、瞄准、互动、危险确认及关闭实际可用区至少 44×44 CSS px，其他至少 32×32。五点均命中并实际操作。验证短屏选模式后首屏、滚动至末项、返回与键盘焦点。记录枪弹、资产、撤销前后设置、触控序号及取消后的状态。普通文字与固定底板目标 ≥ 4.5∶1，关键图标 ≥ 3∶1。三维背景取最不利的亮暗帧测量，保留取色位置及合成后颜色。
- 复验既有功能。以下为快检，覆盖之外的项按[原复跑说明](https://github.com/J-Ruan/test1/blob/69872311c9625097066e63b7e9d63c7c188106e0/docs/reports/beta-7/replay.md)执行。核对回归套件的分组 status 和失败原始记录。保留历史脚本的版本限制、超时与等价复跑依据。

```sh
python docs/handoff/beta-7/priority.py "$V/priority.json" --check
python tests/radio7.py "$V/radio" "$G" --check
python docs/handoff/beta-7/hearing.py "$V/hearing.json"
python docs/handoff/beta-6/doors.py --out "$V/doors.json"
python docs/handoff/beta-6/stress.py --out "$V/stress.json"
for n in drive fingers targets options screens train paths keyboard audition hold active
do
  python "tests/${n}7.py" "$V/$n" || echo "FAIL $n" >> "$V/failures.txt"
done
python tests/output6.py "$V/output"
bash tests/regression7.sh "$V/suite"
```

## 3　R4 性能与稳定性

优先调查 B7-25 至 27。下表为 [2389280 的历史三对增幅](baseline/budget-2389280.csv)，百分比按 P50 / P95 排列。两批分开判。**同一对比中任一批超线即保留失败，禁止跨版本或跨批择优。**

| 对比 | 场景 | 首批 | 独立确认 |
| --- | --- | --- | --- |
| B5 开声 → 候选开声 | 十人开局 | +3.94 / +24.94 | +4.34 / +11.70 |
| 同版关声 → 开声 | 集镇 | +5.27 / +6.39 | +11.38 / −5.51 |
| 同版关声 → 开声 | 雨战 | +3.17 / +5.90 | +3.97 / +39.41 |
| 同版关声 → 开声 | 十人开局 | +4.91 / +10.17 | +4.95 / +7.12 |
| B5 静音 → 候选静音 | 港区 | −0.44 / +17.54 | −1.57 / −0.91 |
| B6 静音 → 候选静音 | 集镇 | +3.70 / +12.14 | −0.79 / −5.66 |

395748d 的[独立复测](baseline/switch-summary.txt)只测了同包开关声集镇、雨战。先量 395748d 在旧失败点的表现，再定位问题。结合 trace7 比较渲染提交、同步等待、音频事件和回收、布局重排。追踪首帧、慢帧、时钟、天气、实际声部与画面。诊断插桩单列。没有证据时保持原因未定。

**最终版完整复跑。** 同机、同浏览器与 CPU 绑定，串行，480×270 流畅，同种子、同步读回。每景三对按旧新、新旧、旧新运行，每侧 30 帧预热、120 帧有效。P50 是中位，P95 取排序后第 114 值。每对先算相对增幅，每组三对再取中位，P50 ≤ +5% 且 P95 ≤ +10%。列绝对毫秒、最慢帧和轨迹差异。群岛对 B4 存在轨迹差异，不能据此推断同轨加速。原生帧率需另测。

```sh
git show db843c7:dist/Skybreak.html > "$T/b4.html"
git show 987162c:dist/Skybreak.html > "$T/b5.html"
git show 3cde495:dist/Skybreak.html > "$T/b6.html"
git show 2389280:dist/Skybreak.html > "$T/matrix.html"
# 老矩阵应返回 1，出现 34 组、8 组超线
python "$D/budget.py" "$T/original/docs/reports/beta-7/cost" "$T/matrix.html" > "$V/prior.csv"
# 按机器实际可用 CPU 调整，保持各批一致
export OPENBLAS_NUM_THREADS=1 CPUSET=0-3
bash tests/budget7.sh "$T" "$V/cost" "$G" full > "$V/full.txt" 2>&1
bash tests/confirm7.sh "$T" "$V/cost" "$G" > "$V/confirm.txt" 2>&1
```

`full` 固定跑 30 组，`confirm7.sh` 只补当次首批失败中尚未安排的确认。以下补齐历史上有冲突的另四组，已完成的不重复。检查前两份日志和退出码，遇不完整采集请另开目录重测、保留旧输出。

```sh
repeat_scene() {
  local group=$1 scene=$2 kind=$3 base=$4 dir="$V/cost/$1-extra"
  shift 4
  if [ ! -f "$dir/$scene-0.json" ]; then
    taskset -c "$CPUSET" python "tests/cost$kind.py" "$base" "$G" "$dir" --confirm "$@" "$scene" > "$V/$group-$scene.txt" 2>&1 || return 2
  fi
  python tests/pairs6.py "$base" "$G" "$dir" > "$V/$group-$scene.summary" 2>&1
}
repeat_scene b5-on opening 6 "$T/b5.html"
repeat_scene b5-silent raid 5 "$T/b5.html"
repeat_scene b6-silent town 5 "$T/b6.html"
repeat_scene switch opening 6 "$G" --switch
python "$D/budget.py" "$V/cost" "$G" > "$V/final.csv"
```

`pairs6.py` 遇超线返回 1，记下结果，继续其余独立组。包内 [budget.py](budget.py) 按原始 JSON 检查取样顺序、批次、哈希、尺寸、声音时钟、雨量、帧数与分位。退出 0 表示所需预算组通过，1 表示实测超线，2 表示数据缺失或不一致。工具只读原始文件，保留 JSON 写入顺序。跨机器、重复使用旧样本和玩法等价性仍需人工复核。每批按原样归档。

**B7-28 与 64。** 另跑至少三场完整对局、十次切场。开声和关声各两批独立 60 次返厅，第 6、12、24、36、48、60 次及延长阶段核对 GC 后堆、编译代码、缓存池、对局可达引用、DOM、监听器、纹理、声部、队列。另做反复打开与不打开编辑器的对照。池外对局对象无逐局滞留，声部和队列回零。若净增长持续，延长同种子观察并定位持有链。未证明稳定则保留待补验，勿仅凭堆差值断言泄漏。不得上传浏览器原始内存快照。

```sh
for batch in 1 2
do
  for sound in on off
  do
    python tests/heap7.py "$V/$sound$batch" "$sound" "$G"
  done
done
python tests/raf7.py "$V/raf" "$T/Skybreak.html" "$G"
```

`raf7` 同机三对，冷暖分列。复查首屏、设置、首次发声、选择模式到种子框、部署与背包，快速切换时记录实际分发和焦点。保留超时、长任务与事件至第二次 RAF 的近似值。另测真机操作响应。

## 4　R5 与最终交付

- B7-65 从最终版重新生成 54 题，匿名真人先作答再揭晓。左右、开关门各 12 题建议 ≥10 对，距离、枪型各 12 题建议 ≥9 对，双响 6 题单列。保留原答和混淆矩阵。复验默认与最大压力混音峰值 ≤ −1 dBFS、静音稳态 < −70 dBFS 和左右调序差 ≤ 3 dB。
- B7-66/67 分列实体手机与独显，记录系统、浏览器、画质、分辨率、外放及耳机、热机前后帧耗、三指操作、十人开局、集镇与雨战。不可用模拟替代。B7-68 在允许本地协议的设备上解压直开、重开、导出、导入。受管设备阻止时留原错，不绕过策略。
- 在干净副本运行下列命令。先独立比较构建，再生成最终指纹。提交修订游戏后将报告、已填表、原始记录与等价重测另行提交。每次推送前重新取 review 并确认是快进，回读远端提交及按游戏 SHA 下载的 HTML、ZIP，核实两份 SHA-256、ZIP 单文件、源码重建、报告链接。正式下载、标签和 Release 均不改。

```sh
python tests/verify.py
python build.py
git diff --exit-code -- dist
python tests/verify.py
python tests/test_file9.py dist/Skybreak.zip
python tests/test_file9.py dist/Skybreak.zip --local
```
