# 复验与交接

在完整历史的 skybreak-beta-2-review 分支最新提交执行。下列相对命令均从 vector 运行。浏览器复验使用 Python 3、Playwright、Chromium、NumPy、FFmpeg 与 ffprobe。构建游戏只读取仓库中的资源，不需要语音模型。

## 先核对交付

```sh
git merge-base --is-ancestor d641b7247828a8c7834f0b44cebdcfe50d960e12 HEAD
git merge-base --is-ancestor bb0337a0b06236cc343efb98abcc86df88754398 HEAD
python fin/verify.py
python build.py
python fin/verify.py --package
```

第一步校验发布文件、解压字节和归档证据，重算状态、手部、岩石、影片和计时。它不启动浏览器。旧的 beta2/verify.py 和 beta2/audit.py 仍绑定原包。如需核验首次评审，应在 bb0337a 的独立工作树中执行它们。

## 从干净目录重跑

用新建的临时目录保留同一源码的两个独立副本。旧片及旧版全枪系定点图来自首次评审归档，通过 SHA-256 核实 HTML 来源。材料目录如已存在，采集脚本会拒绝覆盖。以下命令避免修改已提交的原始证据。

```sh
tmp=$(mktemp -d)
git worktree add --detach "$tmp/old" bb0337a
git worktree add --detach "$tmp/repro" HEAD
cd "$tmp/repro/vector"
base="$tmp/old/vector"
mkdir -p "$tmp/evidence"
e="$tmp/evidence"
python -u fin/contact.py "$base" "$e/before.json" > "$e/before.log"
python -u fin/contact.py . "$e/after.json" > "$e/after.log"
python -u fin/trigger.py "$base" > "$e/trigger.log"
python -u fin/voice.py "$base" "$e/audio" > "$e/voice.log"
python -u fin/rock.py "$e/rock" > "$e/rock.log"
python -u fin/aperture.py > "$e/aperture.log"
python -u beta2/cursors.py > "$e/cursors.log"
python -u beta2/states.py "$e/states" > "$e/states.log"
python -u beta2/upgrade.py > "$e/upgrade.log"
python -u beta2/modes.py > "$e/modes.log"
python -u fin/verify.py --jobs 2 --out "$e/core" floor_b15 culling_b15 climate_b15 rounds9 upgrade_b15 range gear honors7 reflection_b15 mobile9 lines9 entry8 save9 file9 game bay
python -u test_file9.py --local
```

本地文件导航需设备允许 file 协议。通过 Playwright 离线拦截执行 ZIP 解压字节的 file9 测试与直接打开文件是两个独立结果。

## 复录

```sh
for q in high low; do
  python -u fin/capture.py "$base" "$e/before-$q" --quality "$q"
  python -u fin/capture.py . "$e/after-$q" --quality "$q"
done
python -u beta2/gallery.py "$e/gallery" .
python -u beta2/movie.py . fin/media/film 2 0 4 10
python -u fin/reel.py
python -u fin/scene.py "$base"
python fin/pack.py
python fin/viewer_test.py
```

影片和打包脚本在临时工作树覆盖影片与审片包。画面对照的高画质用独立启用 MSAA 的上下文，连续换弹使用流畅档。影片用固定步长，录制所需墙钟时间随机器而变。语音对照通过游戏 Web Audio 调度到 OfflineAudioContext，麦克风与系统扬声器不参与。

## 单独计时

退出其他采集与测试后运行下列命令。专门核对室内暴雨高画质。不要把 --probe 快速诊断写入正式日志。

```sh
python -u fin/perf.py --high room > "$e/timing.log"
python fin/stats.py "$e/timing.log"
```

每个参照单独启动两页。每轮各 60 次预热、300 次配对测量，三轮轮换先后次序。每帧步进 10 毫秒模拟并同步读回 1 个像素。每条 DATA 依次存两组数组，数组字段从 0 起。

| 序号 | 字段 |
| --- | --- |
| 0–2 | 总耗时、更新与提交、同步读回，单位毫秒 |
| 3–7 | 调用、三角形、几何、纹理、浏览器报告的 JS 堆 MiB |
| 8–13 | 存活人数、游戏时间、玩家三轴、天气编号 |
| 14–16 | 画布宽高、相机 x |
| 17–24 | 相机 y、z，旋转三轴，视场角，湿度，抗锯齿开关 |

两页的字段 8 至 24 必须逐帧相等。P95 取每轮排序后第 285 帧。相对首次 Beta 2 的门槛为中位 +5%、P95 +10%，使用各轮中位数的比值。相对 Beta 1 沿用原始历史预算 +10%、+15%，先算每轮成对比值，再取三个增幅的中位数。场景或设备改变后应重测双方。

## 下次接手

从本分支最新已核验的提交向前开发。弹匣与手部的姿态定义在 handling.js，掌壳、指关节与袖口在 viewmodel.js。增加弹匣配件时同时更新 contact.py 的独立外形模型，检查扩容比例和托底位置。群岛房屋的门宽、实墙与顶板是 roomAperture 的前提。新添可透视窗、破墙或可拆屋顶时，应先给该建筑关闭剔除并扩充开口测试。岩石若继续改切面，应先复跑 87 号的掠顶线与四向扫描。枪械数值、存档与联网不在本次改动范围内。
