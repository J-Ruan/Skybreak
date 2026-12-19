# 接手 Beta 2 评审

本轮停在条件评审。游戏内容冻结于 [2f6de87](https://github.com/J-Ruan/test1/commit/2f6de873cd8739b57411dc1d766713ac406afa7e)。交接时保留该提交之后的录像、脚本、报告与修复，从评审分支的最新已核验提交继续。旧版的 main 与历史评审分支均保留。

## 取回和核对

在完整克隆中执行以下命令，工作树已有修改时使用新副本。第一次验证按已发布字节执行，之后才重建。

```bash
git fetch origin refs/heads/skybreak-beta-2-review
git merge-base --is-ancestor d641b7247828a8c7834f0b44cebdcfe50d960e12 FETCH_HEAD
git merge-base --is-ancestor 2f6de873cd8739b57411dc1d766713ac406afa7e FETCH_HEAD
git log -n 6 --oneline FETCH_HEAD
git worktree add --detach ../skybreak-verify FETCH_HEAD
cd ../skybreak-verify/vector
python beta2/verify.py
python build.py
python beta2/verify.py --package
```

[复现指南](REPRO.md) 给出旧版工作树、独立输出、浏览器、录像和性能命令。先查 [246 项清单](checklist.csv) 与 [资源和预算](PERF.md)，再看 [同机位和连续动作](VISUAL.md)。原始录像与姿态记录保存在 media 下，离线审片包只带审片页实际引用的文件。新实验另建目录和验证入口，旧版锁定的脚本与哈希清单继续保留。

## 会影响游戏正确性的细节

1. islands9.js 的玄武岩仍由两个实例覆盖一个旧碰撞盒。固定种子 41，按空间坐标找 47、229、259、87。保留四向同批有效样本和排除点。优先检查 87 的岩顶斜射、贴边、上下坡和弹痕深度。若调整可见外形，复跑 rock.py、scenery_b15、routes9、floor_b15、culling_b15 和 reflection_b15。变更通行空间需要独立评审。
2. handling.js 与 viewmodel.js 只读射击、换弹和切枪进度。0.20、0.62、0.87、切枪 0.50 和切回 0.77 的结算由原逻辑处理。留意扩容后左手的局部缩放、顶部弹匣与镜座间距、供弹盖翻起时的链节、M24 最后一发和 K9 切回。使用 states.py 对照两侧的压缩明细。
3. fieldarms.js 使用独立的活动件状态和共用的几何。arena.js 和 operation.js 的换弹时间单位不同。换档前后检查同一个角色的枪型和进度，盾兵保留左手握盾，死亡时停掉换弹。机库与战场分别校验。不能直接去掉旧节点的初始化或随意改变克隆顺序，Three.js 生成 UUID 也可能改变随机序列。请同时运行 cursors.py、test_story7.py 和战场录像。
4. 保留先点按封面再读档进局的时序。旧档恢复、无 WebGL2 导出、档案备份和结算幂等可在 upgrade.py、test_resilience.py 和 test_restore.py 复查。保留单文件无外链构建。

## 待实机确认

室内雨景对 Beta 1 的中位预算仍超出 2.37 个百分点。请优先参考 [draws.py 的单帧拆分](PERF.md)，保留原版成对口径、首帧和长尾数据，不将本次计时当作下一版成绩。

优先在桌面独显、集显和实体手机上断网解压，复核双击、横竖屏触控、切后台再恢复、内存压力和音画同步，记录浏览器、设备、驱动和实际画布。用同一台设备分别跑基线和候选，不把软件渲染结果换算为硬件帧率。另需近距离连续检查指腹与弹匣交界、第三人称枪托贴肩、移动落脚、狭窄掩体下的枪口遮挡，以及普通机库动作之外各兵种实际支持的姿势。未经新任务授权不开展后续阶段。
