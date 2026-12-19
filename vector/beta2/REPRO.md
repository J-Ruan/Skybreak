# 离线复验

在评审分支完整历史的干净副本里执行。运行游戏只需支持 WebGL2 的浏览器。核验脚本使用 Python 3、Pillow、FFmpeg 和 ffprobe。重新采集还需要 Playwright 和 PATH 上的 Chromium。建议在独立副本运行旧套件，部分脚本会写回历史目录。

```bash
git clone -b skybreak-beta-2-review https://github.com/J-Ruan/test1.git beta2-review
cd beta2-review/vector
python beta2/verify.py
python build.py
python beta2/verify.py --package
```

第一条核验会检查两个游戏文件、ZIP 内部成员和逐字节一致性，核对证据 SHA-256，解码录像帧数与时长，检查图片、机位、弹道和验收表，重算性能汇总。它不需要运行完整计时。审片包解压后打开 review.html。查看单枪完整 15 个状态可用 [全枪目录](media/gallery)。附加的审片页测试使用断网的浏览器进程，以内存提供 ZIP 原件。

```bash
python beta2/player_test.py
python test_file9.py
python test_file9.py --local
```

最后一个命令走本地文件协议。托管 Chromium 的访问策略可能拦截它。用真实设备核验时，解压后断网双击 HTML，检查第一屏、进入、开火、暂停、退回和刷新。导出存档后再换路径或浏览器，文件路径可能影响 origin 和存档可见性。

## 重新采集

以下命令按 Bash 编写，工作目录均为 vector。为旧版创建独立工作树，禁止写入旧提交的发布文件。指定一个尚不存在的输出目录。状态脚本和岩石脚本自行从 Git 读取旧包。拍摄脚本必须读取已构建的文件。

```bash
D=$(mktemp -d)
git worktree add --detach "$D/base" d641b7247828a8c7834f0b44cebdcfe50d960e12
OLD="$D/base/vector"
(cd "$OLD" && python beta15/verify.py --package && python build.py && python beta15/verify.py --package)
python beta2/rock.py "$D/rock"
python beta2/states.py "$D/states"
python beta2/articulation.py
python beta2/cursors.py
python beta2/upgrade.py
python beta2/weather.py "$D/weather"
python beta2/modes.py
python beta2/capture.py "$OLD" "$D/before-low"
python beta2/capture.py . "$D/after-low"
python beta2/capture.py "$OLD" "$D/before-high" --quality high
python beta2/capture.py . "$D/after-high" --quality high
python beta2/movie.py "$OLD" "$D/old-film" 2 0 4 10
python beta2/movie.py . "$D/film" 2 0 4 10
python beta2/gallery.py "$D/gallery" .
python beta2/stage.py "$D/stage" . {0..14}
python beta2/people.py "$OLD" "$D/old-people"
python beta2/people.py . "$D/people"
python beta2/field.py "$D"
python -u beta2/verify.py --jobs 2 --out "$D/core" core
python -u beta2/perf.py > "$D/timing.log"
python beta2/stats.py "$D/timing.log"
python -u beta2/draws.py > "$D/draws.log"
```

计时独占机器运行。拍摄脚本不同时运行。可用 `python beta2/perf.py --case d641b72 --high bridge` 单独复查。带 `--probe` 的短测试只作调试。计时截图写至当前目录 timing-photos。正式归档时将其复制到 beta2/timing-photos，并在整理媒体后用 `python beta2/pack_review.py` 构建离线包。归档版清单已固定，个人重采数据单独保存。

## 版本边界

- `beta2/capture.py` 与任务包同名脚本 SHA-256 均为 `0413f6625bcf54ba990fb6b75a7e26e8e73aa9eb99a6bb3cbe0399d9a4719f56`。沿用脚本先准备流畅上下文、再切画质的流程，高档使用原来的分辨率补偿。计时则每组重新创建相应画质的上下文。
- `verify.py` 从 Beta 1.5 的套件列表继承，当前包通过 beta2/SHA256SUMS 锁定。原锁定其他版本的 perf_b1 和 perf_b15 由本次成对计时替代。旧验证器和旧清单均保留。历史版本原始附件可在相应提交核验。
- `states.py` 对照原有切枪和结算路径。每把的 JSON 压缩文件含默认与合法改装、普通与战术路径和两次实弹序列。K9 只在战术副槽验证。log 行依次为节点、当前枪、被测枪余弹、备弹、待上膛、空仓路径、换弹进度、切换进度、开火资格代理、背包、槽位和援助弹。代理由状态推算，换弹中另实际调用 trigger 断言不可开火。实弹列表含射向、位置、速度、出口、射速和靶场命中汇总。
- `articulation.py` 用实战骨架分别驱动 15 枪、两种配置和跨档往返。腕骨误差度量骨骼相对挂点的位移，不能检测手指和网格的每一处相交。另检查八类默认配枪、不同个体的独立供弹变换、死亡停机和两种时间单位。
- `movie.py` 记录每个 10 ms 模拟步的原游戏音频事件，每 5 步取一张画面。JSON 的 frames 依次为步数、当前枪、弹量、换弹进度、空仓、瞄准、切换、已射和待上膛。音轨是原 Web Audio 图按相同模拟时钟离线渲染后编码的 AAC。没有另配音效。视频帧率是采样率。
- `field.py` 的 team 是布置初始双方和空弹匣后的 AI 交战。相机跟随仅在 render 时生效。distance 是大逃杀内的受控移动与换弹演示，机位从近推远再回到近景。duo 是敌友同屏的受控近景。三段均无声。每条人物记录依次含玩家号、武器号、可见性、弹数、逻辑进度、步幅、面向、生命、倒地、画面武器号、显示层级、画面换弹进度及 X 和 Z。
