# 破空行动 Beta 2 · 实机审片

**[下载离线审片室](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/beta2/review.zip)** · [回到报告](REPORT.md) · [拍摄方法](REPRO.md)

解压后打开 review.html。四枪视频可同步、慢放和逐帧检查。同步播放保留候选版音轨。下表直接打开原始文件，GitHub 在部分浏览器会触发下载。

## 四枪原速实录

800 × 450、20 帧每秒，键鼠自动操作，保留 HUD，短弹匣起拍，连续执行腰射、瞄准、打空、部分换弹、中断、切副枪和切回。游戏音频按模拟时钟离线采集。

| 武器 | Beta 1.5 | Beta 2 | 逐帧状态与声音事件 |
| --- | --- | --- | --- |
| AKM | [原片](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/beta2/media/old-film/02.mp4) | [原片](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/beta2/media/film/02.mp4) | [前](media/old-film/02.json) / [后](media/film/02.json) |
| P90 | [原片](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/beta2/media/old-film/00.mp4) | [原片](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/beta2/media/film/00.mp4) | [前](media/old-film/00.json) / [后](media/film/00.json) |
| M249 | [原片](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/beta2/media/old-film/04.mp4) | [原片](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/beta2/media/film/04.mp4) | [前](media/old-film/04.json) / [后](media/film/04.json) |
| M24 | [原片](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/beta2/media/old-film/10.mp4) | [原片](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/beta2/media/film/10.mp4) | [前](media/old-film/10.json) / [后](media/film/10.json) |

## 同姿态抽帧

交接脚本的靶场相机，眼位 (0, 1.72, 10)，靶距 10 米，种子 41。下列图片选取空仓约 36% 的高画质状态。流畅内部 960 × 540，高画质内部 1113 × 626，均合成到 960 × 540。

| 枪型 | Beta 1.5 | Beta 2 |
| --- | --- | --- |
| AKM | ![AKM before](media/before-high/02-dry-out.jpg) | ![AKM after](media/after-high/02-dry-out.jpg) |
| P90 | ![P90 before](media/before-high/00-dry-out.jpg) | ![P90 after](media/after-high/00-dry-out.jpg) |
| M249 | ![M249 before](media/before-high/04-dry-out.jpg) | ![M249 after](media/after-high/04-dry-out.jpg) |
| M24 | ![M24 before](media/before-high/10-dry-out.jpg) | ![M24 after](media/after-high/10-dry-out.jpg) |

### 流畅

| 武器 | 腰射 | 瞄准 | 部分 | 拆出 | 装入 | 上膛 |
| --- | --- | --- | --- | --- | --- | --- |
| AKM | [前](media/before-low/02-hip.jpg) / [后](media/after-low/02-hip.jpg) | [前](media/before-low/02-ads.jpg) / [后](media/after-low/02-ads.jpg) | [前](media/before-low/02-partial.jpg) / [后](media/after-low/02-partial.jpg) | [前](media/before-low/02-dry-out.jpg) / [后](media/after-low/02-dry-out.jpg) | [前](media/before-low/02-dry-seat.jpg) / [后](media/after-low/02-dry-seat.jpg) | [前](media/before-low/02-dry-end.jpg) / [后](media/after-low/02-dry-end.jpg) |
| P90 | [前](media/before-low/00-hip.jpg) / [后](media/after-low/00-hip.jpg) | [前](media/before-low/00-ads.jpg) / [后](media/after-low/00-ads.jpg) | [前](media/before-low/00-partial.jpg) / [后](media/after-low/00-partial.jpg) | [前](media/before-low/00-dry-out.jpg) / [后](media/after-low/00-dry-out.jpg) | [前](media/before-low/00-dry-seat.jpg) / [后](media/after-low/00-dry-seat.jpg) | [前](media/before-low/00-dry-end.jpg) / [后](media/after-low/00-dry-end.jpg) |
| M249 | [前](media/before-low/04-hip.jpg) / [后](media/after-low/04-hip.jpg) | [前](media/before-low/04-ads.jpg) / [后](media/after-low/04-ads.jpg) | [前](media/before-low/04-partial.jpg) / [后](media/after-low/04-partial.jpg) | [前](media/before-low/04-dry-out.jpg) / [后](media/after-low/04-dry-out.jpg) | [前](media/before-low/04-dry-seat.jpg) / [后](media/after-low/04-dry-seat.jpg) | [前](media/before-low/04-dry-end.jpg) / [后](media/after-low/04-dry-end.jpg) |
| M24 | [前](media/before-low/10-hip.jpg) / [后](media/after-low/10-hip.jpg) | [前](media/before-low/10-ads.jpg) / [后](media/after-low/10-ads.jpg) | [前](media/before-low/10-partial.jpg) / [后](media/after-low/10-partial.jpg) | [前](media/before-low/10-dry-out.jpg) / [后](media/after-low/10-dry-out.jpg) | [前](media/before-low/10-dry-seat.jpg) / [后](media/after-low/10-dry-seat.jpg) | [前](media/before-low/10-dry-end.jpg) / [后](media/after-low/10-dry-end.jpg) |

### 高画质

| 武器 | 腰射 | 瞄准 | 部分 | 拆出 | 装入 | 上膛 |
| --- | --- | --- | --- | --- | --- | --- |
| AKM | [前](media/before-high/02-hip.jpg) / [后](media/after-high/02-hip.jpg) | [前](media/before-high/02-ads.jpg) / [后](media/after-high/02-ads.jpg) | [前](media/before-high/02-partial.jpg) / [后](media/after-high/02-partial.jpg) | [前](media/before-high/02-dry-out.jpg) / [后](media/after-high/02-dry-out.jpg) | [前](media/before-high/02-dry-seat.jpg) / [后](media/after-high/02-dry-seat.jpg) | [前](media/before-high/02-dry-end.jpg) / [后](media/after-high/02-dry-end.jpg) |
| P90 | [前](media/before-high/00-hip.jpg) / [后](media/after-high/00-hip.jpg) | [前](media/before-high/00-ads.jpg) / [后](media/after-high/00-ads.jpg) | [前](media/before-high/00-partial.jpg) / [后](media/after-high/00-partial.jpg) | [前](media/before-high/00-dry-out.jpg) / [后](media/after-high/00-dry-out.jpg) | [前](media/before-high/00-dry-seat.jpg) / [后](media/after-high/00-dry-seat.jpg) | [前](media/before-high/00-dry-end.jpg) / [后](media/after-high/00-dry-end.jpg) |
| M249 | [前](media/before-high/04-hip.jpg) / [后](media/after-high/04-hip.jpg) | [前](media/before-high/04-ads.jpg) / [后](media/after-high/04-ads.jpg) | [前](media/before-high/04-partial.jpg) / [后](media/after-high/04-partial.jpg) | [前](media/before-high/04-dry-out.jpg) / [后](media/after-high/04-dry-out.jpg) | [前](media/before-high/04-dry-seat.jpg) / [后](media/after-high/04-dry-seat.jpg) | [前](media/before-high/04-dry-end.jpg) / [后](media/after-high/04-dry-end.jpg) |
| M24 | [前](media/before-high/10-hip.jpg) / [后](media/after-high/10-hip.jpg) | [前](media/before-high/10-ads.jpg) / [后](media/after-high/10-ads.jpg) | [前](media/before-high/10-partial.jpg) / [后](media/after-high/10-partial.jpg) | [前](media/before-high/10-dry-out.jpg) / [后](media/after-high/10-dry-out.jpg) | [前](media/before-high/10-dry-seat.jpg) / [后](media/after-high/10-dry-seat.jpg) | [前](media/before-high/10-dry-end.jpg) / [后](media/after-high/10-dry-end.jpg) |

## 逐枪核对

第一人称画面取自真实靶场，动作由测试时钟推进。第三人称前后图使用团队竞技的同一人形和镜头，依次配置 15 把武器。换弹取 35% 状态。个别参考图中切枪时的旧版后坐姿态也保留。风险列记录可见遮挡和仍需留意的贴合区域。

| 枪型 | 结构和运动 | 检视 | 战场握持 | 战场换弹 | 观察余项 |
| --- | --- | --- | --- | --- | --- |
| 00 P90 | 半透明顶匣先沿镜座下方抽出，再上提。空匣不显示弹列 | [原装](media/gallery/00-inspect.jpg) / [改装](media/gallery/00-kit.jpg) | [前](media/old-people/00-field.jpg) / [后](media/people/00-field.jpg) | [前](media/old-people/00-load.jpg) / [后](media/people/00-load.jpg) | 顶匣后沿接近前臂，第三人称镜座简化 |
| 01 AUG | 后置弹匣独立横移，前握把与侧拉柄分工 | [原装](media/gallery/01-inspect.jpg) / [改装](media/gallery/01-kit.jpg) | [前](media/old-people/01-field.jpg) / [后](media/people/01-field.jpg) | [前](media/old-people/01-load.jpg) / [后](media/people/01-load.jpg) | 视角斜切时枪托会挡住一部分握匣手 |
| 02 AKM | 冲压钢、木护木和托部沿长轴起纹。弧匣以前卡笋为轴倾转 | [原装](media/gallery/02-inspect.jpg) / [改装](media/gallery/02-kit.jpg) | [前](media/old-people/02-field.jpg) / [后](media/people/02-field.jpg) | [前](media/old-people/02-load.jpg) / [后](media/people/02-load.jpg) | 弧匣后缘与指腹贴得较紧 |
| 03 SCAR-L | 浅色上下机匣、铰链、横向握柄与回程 | [原装](media/gallery/03-inspect.jpg) / [改装](media/gallery/03-kit.jpg) | [前](media/old-people/03-field.jpg) / [后](media/people/03-field.jpg) | [前](media/old-people/03-load.jpg) / [后](media/people/03-load.jpg) | 折叠托铰链为静态构件 |
| 04 M249 | 上盖绕前缘翻起，弹箱拆出、折链、复位，空仓隐去链节 | [原装](media/gallery/04-inspect.jpg) / [改装](media/gallery/04-kit.jpg) | [前](media/old-people/04-field.jpg) / [后](media/people/04-field.jpg) | [前](media/old-people/04-load.jpg) / [后](media/people/04-load.jpg) | 上盖开启时遮住少量弹链 |
| 05 ARX | 圆壳、散热孔、双侧选择杆和较直的弹匣路径 | [原装](media/gallery/05-inspect.jpg) / [改装](media/gallery/05-kit.jpg) | [前](media/old-people/05-field.jpg) / [后](media/people/05-field.jpg) | [前](media/old-people/05-load.jpg) / [后](media/people/05-load.jpg) | 散热孔内凹以深色内壁近似 |
| 06 ACE32 | 导轨、现代托、弧形聚合物匣和侧拉柄 | [原装](media/gallery/06-inspect.jpg) / [改装](media/gallery/06-kit.jpg) | [前](media/old-people/06-field.jpg) / [后](media/people/06-field.jpg) | [前](media/old-people/06-load.jpg) / [后](media/people/06-load.jpg) | 大弧匣下沿在竖屏可能出画 |
| 07 AA12 | 鼓面包胶承重点，手掌从外缘托鼓。九枚弹丸共用一次射击动作 | [原装](media/gallery/07-inspect.jpg) / [改装](media/gallery/07-kit.jpg) | [前](media/old-people/07-field.jpg) / [后](media/people/07-field.jpg) | [前](media/old-people/07-load.jpg) / [后](media/people/07-load.jpg) | 鼓缘遮住部分指尖 |
| 08 Uzi | 机匣顶部拉柄独立，取匣手向握把下绕行 | [原装](media/gallery/08-inspect.jpg) / [改装](media/gallery/08-kit.jpg) | [前](media/old-people/08-field.jpg) / [后](media/people/08-field.jpg) | [前](media/old-people/08-load.jpg) / [后](media/people/08-load.jpg) | 握把底部主副手外壳相距很近 |
| 09 AMR | 重型机匣、制退器和半自动后退复进，保留原镜内遮罩 | [原装](media/gallery/09-inspect.jpg) / [改装](media/gallery/09-kit.jpg) | [前](media/old-people/09-field.jpg) / [后](media/people/09-field.jpg) | [前](media/old-people/09-load.jpg) / [后](media/people/09-load.jpg) | 复进柄沿用部分原轮廓 |
| 10 M24 | 厚镜筒、托腮垫、开口和栓柄，主手随栓抬起、后拉及复握 | [原装](media/gallery/10-inspect.jpg) / [改装](media/gallery/10-kit.jpg) | [前](media/old-people/10-field.jpg) / [后](media/people/10-field.jpg) | [前](media/old-people/10-load.jpg) / [后](media/people/10-load.jpg) | 大镜遮住拉栓初段的指尖 |
| 11 M338 | 长枪身和较大弹箱，卸箱比 M249 更深 | [原装](media/gallery/11-inspect.jpg) / [改装](media/gallery/11-kit.jpg) | [前](media/old-people/11-field.jpg) / [后](media/people/11-field.jpg) | [前](media/old-people/11-load.jpg) / [后](media/people/11-load.jpg) | 最低点接近画面下沿 |
| 12 PKM | 骨架托、右侧进链，支撑手从箱底切入 | [原装](media/gallery/12-inspect.jpg) / [改装](media/gallery/12-kit.jpg) | [前](media/old-people/12-field.jpg) / [后](media/people/12-field.jpg) | [前](media/old-people/12-load.jpg) / [后](media/people/12-load.jpg) | 进链端在背侧，第一人称不易看到 |
| 13 MG3 | 开孔护套、偏置圆载具，按原双射速驱动供弹 | [原装](media/gallery/13-inspect.jpg) / [改装](media/gallery/13-kit.jpg) | [前](media/old-people/13-field.jpg) / [后](media/people/13-field.jpg) | [前](media/old-people/13-load.jpg) / [后](media/people/13-load.jpg) | 第三人称链节与盖合批，不能逐节分离 |
| 14 K9 | 副槽双手握持，套筒防滑纹、空仓后定、回位 | [原装](media/gallery/14-inspect.jpg) / [改装](media/gallery/14-kit.jpg) | [前](media/old-people/14-field.jpg) / [后](media/people/14-field.jpg) | [前](media/old-people/14-load.jpg) / [后](media/people/14-load.jpg) | 叠握时食指根部被主手遮住 |

### 靶场动作原图

| 枪型 | 持枪 | 射击 | 换弹 | 移动和换枪 | 局内和军械库 |
| --- | --- | --- | --- | --- | --- |
| P90 | [腰射](media/gallery/00-hip.jpg) · [瞄准](media/gallery/00-ads.jpg) · [改瞄](media/gallery/00-mod-ads.jpg) | [发射](media/gallery/00-shot.jpg) · [循环](media/gallery/00-cycle.jpg) | [部分](media/gallery/00-partial.jpg) · [空仓](media/gallery/00-empty.jpg) · [上膛](media/gallery/00-rack.jpg) | [切出](media/gallery/00-out.jpg) · [切回](media/gallery/00-in.jpg) · [左探](media/gallery/00-leanL.jpg) · [右探](media/gallery/00-leanR.jpg) · [贴墙](media/gallery/00-wall.jpg) | [正](media/stage/00-inspect.jpg) / [反](media/stage/00-reverse.jpg) · [库](media/stage/00-rack.jpg) |
| AUG | [腰射](media/gallery/01-hip.jpg) · [瞄准](media/gallery/01-ads.jpg) · [改瞄](media/gallery/01-mod-ads.jpg) | [发射](media/gallery/01-shot.jpg) · [循环](media/gallery/01-cycle.jpg) | [部分](media/gallery/01-partial.jpg) · [空仓](media/gallery/01-empty.jpg) · [上膛](media/gallery/01-rack.jpg) | [切出](media/gallery/01-out.jpg) · [切回](media/gallery/01-in.jpg) · [左探](media/gallery/01-leanL.jpg) · [右探](media/gallery/01-leanR.jpg) · [贴墙](media/gallery/01-wall.jpg) | [正](media/stage/01-inspect.jpg) / [反](media/stage/01-reverse.jpg) · [库](media/stage/01-rack.jpg) |
| AKM | [腰射](media/gallery/02-hip.jpg) · [瞄准](media/gallery/02-ads.jpg) · [改瞄](media/gallery/02-mod-ads.jpg) | [发射](media/gallery/02-shot.jpg) · [循环](media/gallery/02-cycle.jpg) | [部分](media/gallery/02-partial.jpg) · [空仓](media/gallery/02-empty.jpg) · [上膛](media/gallery/02-rack.jpg) | [切出](media/gallery/02-out.jpg) · [切回](media/gallery/02-in.jpg) · [左探](media/gallery/02-leanL.jpg) · [右探](media/gallery/02-leanR.jpg) · [贴墙](media/gallery/02-wall.jpg) | [正](media/stage/02-inspect.jpg) / [反](media/stage/02-reverse.jpg) · [库](media/stage/02-rack.jpg) |
| SCAR-L | [腰射](media/gallery/03-hip.jpg) · [瞄准](media/gallery/03-ads.jpg) · [改瞄](media/gallery/03-mod-ads.jpg) | [发射](media/gallery/03-shot.jpg) · [循环](media/gallery/03-cycle.jpg) | [部分](media/gallery/03-partial.jpg) · [空仓](media/gallery/03-empty.jpg) · [上膛](media/gallery/03-rack.jpg) | [切出](media/gallery/03-out.jpg) · [切回](media/gallery/03-in.jpg) · [左探](media/gallery/03-leanL.jpg) · [右探](media/gallery/03-leanR.jpg) · [贴墙](media/gallery/03-wall.jpg) | [正](media/stage/03-inspect.jpg) / [反](media/stage/03-reverse.jpg) · [库](media/stage/03-rack.jpg) |
| M249 | [腰射](media/gallery/04-hip.jpg) · [瞄准](media/gallery/04-ads.jpg) · [改瞄](media/gallery/04-mod-ads.jpg) | [发射](media/gallery/04-shot.jpg) · [循环](media/gallery/04-cycle.jpg) | [部分](media/gallery/04-partial.jpg) · [空仓](media/gallery/04-empty.jpg) · [上膛](media/gallery/04-rack.jpg) | [切出](media/gallery/04-out.jpg) · [切回](media/gallery/04-in.jpg) · [左探](media/gallery/04-leanL.jpg) · [右探](media/gallery/04-leanR.jpg) · [贴墙](media/gallery/04-wall.jpg) | [正](media/stage/04-inspect.jpg) / [反](media/stage/04-reverse.jpg) · [库](media/stage/04-rack.jpg) |
| ARX | [腰射](media/gallery/05-hip.jpg) · [瞄准](media/gallery/05-ads.jpg) · [改瞄](media/gallery/05-mod-ads.jpg) | [发射](media/gallery/05-shot.jpg) · [循环](media/gallery/05-cycle.jpg) | [部分](media/gallery/05-partial.jpg) · [空仓](media/gallery/05-empty.jpg) · [上膛](media/gallery/05-rack.jpg) | [切出](media/gallery/05-out.jpg) · [切回](media/gallery/05-in.jpg) · [左探](media/gallery/05-leanL.jpg) · [右探](media/gallery/05-leanR.jpg) · [贴墙](media/gallery/05-wall.jpg) | [正](media/stage/05-inspect.jpg) / [反](media/stage/05-reverse.jpg) · [库](media/stage/05-rack.jpg) |
| ACE32 | [腰射](media/gallery/06-hip.jpg) · [瞄准](media/gallery/06-ads.jpg) · [改瞄](media/gallery/06-mod-ads.jpg) | [发射](media/gallery/06-shot.jpg) · [循环](media/gallery/06-cycle.jpg) | [部分](media/gallery/06-partial.jpg) · [空仓](media/gallery/06-empty.jpg) · [上膛](media/gallery/06-rack.jpg) | [切出](media/gallery/06-out.jpg) · [切回](media/gallery/06-in.jpg) · [左探](media/gallery/06-leanL.jpg) · [右探](media/gallery/06-leanR.jpg) · [贴墙](media/gallery/06-wall.jpg) | [正](media/stage/06-inspect.jpg) / [反](media/stage/06-reverse.jpg) · [库](media/stage/06-rack.jpg) |
| AA12 | [腰射](media/gallery/07-hip.jpg) · [瞄准](media/gallery/07-ads.jpg) · [改瞄](media/gallery/07-mod-ads.jpg) | [发射](media/gallery/07-shot.jpg) · [循环](media/gallery/07-cycle.jpg) | [部分](media/gallery/07-partial.jpg) · [空仓](media/gallery/07-empty.jpg) · [上膛](media/gallery/07-rack.jpg) | [切出](media/gallery/07-out.jpg) · [切回](media/gallery/07-in.jpg) · [左探](media/gallery/07-leanL.jpg) · [右探](media/gallery/07-leanR.jpg) · [贴墙](media/gallery/07-wall.jpg) | [正](media/stage/07-inspect.jpg) / [反](media/stage/07-reverse.jpg) · [库](media/stage/07-rack.jpg) |
| Uzi | [腰射](media/gallery/08-hip.jpg) · [瞄准](media/gallery/08-ads.jpg) · [改瞄](media/gallery/08-mod-ads.jpg) | [发射](media/gallery/08-shot.jpg) · [循环](media/gallery/08-cycle.jpg) | [部分](media/gallery/08-partial.jpg) · [空仓](media/gallery/08-empty.jpg) · [上膛](media/gallery/08-rack.jpg) | [切出](media/gallery/08-out.jpg) · [切回](media/gallery/08-in.jpg) · [左探](media/gallery/08-leanL.jpg) · [右探](media/gallery/08-leanR.jpg) · [贴墙](media/gallery/08-wall.jpg) | [正](media/stage/08-inspect.jpg) / [反](media/stage/08-reverse.jpg) · [库](media/stage/08-rack.jpg) |
| AMR | [腰射](media/gallery/09-hip.jpg) · [瞄准](media/gallery/09-ads.jpg) · [改瞄](media/gallery/09-mod-ads.jpg) | [发射](media/gallery/09-shot.jpg) · [循环](media/gallery/09-cycle.jpg) | [部分](media/gallery/09-partial.jpg) · [空仓](media/gallery/09-empty.jpg) · [上膛](media/gallery/09-rack.jpg) | [切出](media/gallery/09-out.jpg) · [切回](media/gallery/09-in.jpg) · [左探](media/gallery/09-leanL.jpg) · [右探](media/gallery/09-leanR.jpg) · [贴墙](media/gallery/09-wall.jpg) | [正](media/stage/09-inspect.jpg) / [反](media/stage/09-reverse.jpg) · [库](media/stage/09-rack.jpg) |
| M24 | [腰射](media/gallery/10-hip.jpg) · [瞄准](media/gallery/10-ads.jpg) · [改瞄](media/gallery/10-mod-ads.jpg) | [发射](media/gallery/10-shot.jpg) · [循环](media/gallery/10-cycle.jpg) | [部分](media/gallery/10-partial.jpg) · [空仓](media/gallery/10-empty.jpg) · [上膛](media/gallery/10-rack.jpg) | [切出](media/gallery/10-out.jpg) · [切回](media/gallery/10-in.jpg) · [左探](media/gallery/10-leanL.jpg) · [右探](media/gallery/10-leanR.jpg) · [贴墙](media/gallery/10-wall.jpg) | [正](media/stage/10-inspect.jpg) / [反](media/stage/10-reverse.jpg) · [库](media/stage/10-rack.jpg) |
| M338 | [腰射](media/gallery/11-hip.jpg) · [瞄准](media/gallery/11-ads.jpg) · [改瞄](media/gallery/11-mod-ads.jpg) | [发射](media/gallery/11-shot.jpg) · [循环](media/gallery/11-cycle.jpg) | [部分](media/gallery/11-partial.jpg) · [空仓](media/gallery/11-empty.jpg) · [上膛](media/gallery/11-rack.jpg) | [切出](media/gallery/11-out.jpg) · [切回](media/gallery/11-in.jpg) · [左探](media/gallery/11-leanL.jpg) · [右探](media/gallery/11-leanR.jpg) · [贴墙](media/gallery/11-wall.jpg) | [正](media/stage/11-inspect.jpg) / [反](media/stage/11-reverse.jpg) · [库](media/stage/11-rack.jpg) |
| PKM | [腰射](media/gallery/12-hip.jpg) · [瞄准](media/gallery/12-ads.jpg) · [改瞄](media/gallery/12-mod-ads.jpg) | [发射](media/gallery/12-shot.jpg) · [循环](media/gallery/12-cycle.jpg) | [部分](media/gallery/12-partial.jpg) · [空仓](media/gallery/12-empty.jpg) · [上膛](media/gallery/12-rack.jpg) | [切出](media/gallery/12-out.jpg) · [切回](media/gallery/12-in.jpg) · [左探](media/gallery/12-leanL.jpg) · [右探](media/gallery/12-leanR.jpg) · [贴墙](media/gallery/12-wall.jpg) | [正](media/stage/12-inspect.jpg) / [反](media/stage/12-reverse.jpg) · [库](media/stage/12-rack.jpg) |
| MG3 | [腰射](media/gallery/13-hip.jpg) · [瞄准](media/gallery/13-ads.jpg) · [改瞄](media/gallery/13-mod-ads.jpg) | [发射](media/gallery/13-shot.jpg) · [循环](media/gallery/13-cycle.jpg) | [部分](media/gallery/13-partial.jpg) · [空仓](media/gallery/13-empty.jpg) · [上膛](media/gallery/13-rack.jpg) | [切出](media/gallery/13-out.jpg) · [切回](media/gallery/13-in.jpg) · [左探](media/gallery/13-leanL.jpg) · [右探](media/gallery/13-leanR.jpg) · [贴墙](media/gallery/13-wall.jpg) | [正](media/stage/13-inspect.jpg) / [反](media/stage/13-reverse.jpg) · [库](media/stage/13-rack.jpg) |
| K9 | [腰射](media/gallery/14-hip.jpg) · [瞄准](media/gallery/14-ads.jpg) · [改瞄](media/gallery/14-mod-ads.jpg) | [发射](media/gallery/14-shot.jpg) · [循环](media/gallery/14-cycle.jpg) | [部分](media/gallery/14-partial.jpg) · [空仓](media/gallery/14-empty.jpg) · [上膛](media/gallery/14-rack.jpg) | [切出](media/gallery/14-out.jpg) · [切回](media/gallery/14-in.jpg) · [左探](media/gallery/14-leanL.jpg) · [右探](media/gallery/14-leanR.jpg) · [贴墙](media/gallery/14-wall.jpg) | [正](media/stage/14-inspect.jpg) / [反](media/stage/14-reverse.jpg) · 副槽 |

## 八名干员

按原肖像保留身份、发型与技能装备。逐人使用同一机库机位和枪械。指关节、护膝和靴底的细节在全身构图里分辨率有限。以下为候选版近景渲染计数，包含机库背景和枪械。

| 身份 | 配枪 | 可见层次 | 近景 | 全身 | 调用 / 三角形 |
| --- | --- | --- | --- | --- | --- |
| 雷霆 | AKM | 前沿锁扣、橙色单杠肩甲、头盔包边 | [前](media/old-people/00-near.jpg) / [后](media/people/00-near.jpg) | [前](media/old-people/00-full.jpg) / [后](media/people/00-full.jpg) | 135 / 136,384 |
| 幽灵 | P90 | 侦察机保留，轻型肩甲和青色扣带 | [前](media/old-people/01-near.jpg) / [后](media/people/01-near.jpg) | [前](media/old-people/01-full.jpg) / [后](media/people/01-full.jpg) | 139 / 158,436 |
| 白鸮 | AUG | 浅色医疗胸挂、红色笔帽与护臂识别条 | [前](media/old-people/02-near.jpg) / [后](media/people/02-near.jpg) | [前](media/old-people/02-full.jpg) / [后](media/people/02-full.jpg) | 138 / 143,102 |
| 堡垒 | M249 | 加厚头盔、硬甲肩片、呼吸面罩紧固件 | [前](media/old-people/03-near.jpg) / [后](media/people/03-near.jpg) | [前](media/old-people/03-full.jpg) / [后](media/people/03-full.jpg) | 141 / 169,328 |
| 火山 | M338 | 暖色重装护肩、扣带和耳机边缘 | [前](media/old-people/04-near.jpg) / [后](media/people/04-near.jpg) | [前](media/old-people/04-full.jpg) / [后](media/people/04-full.jpg) | 142 / 179,960 |
| 夜刃 | Uzi | 单侧通讯、紫色识别条、轻型软甲 | [前](media/old-people/05-near.jpg) / [后](media/people/05-near.jpg) | [前](media/old-people/05-full.jpg) / [后](media/people/05-full.jpg) | 134 / 128,074 |
| 机械师 | ARX | 护目镜边缘反光、机械臂与黄色织带 | [前](media/old-people/06-near.jpg) / [后](media/people/06-near.jpg) | [前](media/old-people/06-full.jpg) / [后](media/people/06-full.jpg) | 138 / 148,902 |
| 猎鹰 | M24 | 单眼测距镜套圈、分层围巾和护具 | [前](media/old-people/07-near.jpg) / [后](media/people/07-near.jpg) | [前](media/old-people/07-full.jpg) / [后](media/people/07-full.jpg) | 139 / 166,252 |

## 实战骨架

[团队竞技跟拍](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/beta2/media/team.mp4) · [每帧角色状态](media/team.json) · [群岛近中远往返](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/beta2/media/distance.mp4) · [换档记录](media/distance.json)

[双人供弹近景](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/beta2/media/duo.mp4) · [受控动作记录](media/duo.json)

三段无声演示均为 12.5 帧每秒。团队竞技布置出生点和余弹后让 AI 自行移动、转身、射击和倒地。另用同一竞技场布置 P90 和 M249 近距离同时换弹，脚本控制姿态和进度。群岛中控制两名角色及相机，检查同一人持枪和换弹期间跨档，最后回到近处。大厅干员、战场角色和第一人称双手各走原有显示入口。

## 其余场景

[岩块四例前后与命中日志](REPORT.md) · [港区、室内、桥面、靶场、多人、大厅的配对图](timing-photos) · [逐帧计时](PERF.md)

### 四把样枪的天气抽查

[高画质 12 张原图](media/weather) · [记录](logs/weather.log)

训练场港区的晴天门口、室内厂房和雷暴夜景使用同一套武器几何与材质。门外取 (40, −57)，室内取 (40, −65)，用游戏屋顶查询确认室内外。机匣边缘在暗处仍能和木护木、弹链及镜筒区分。第一人称仍有独立照明，雨夜武器受环境明暗影响比场景小。
