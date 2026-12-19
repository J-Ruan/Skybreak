# Beta 2　回归结果

在独立完整克隆中测试 [2f6de87](https://github.com/J-Ruan/test1/commit/2f6de873cd8739b57411dc1d766713ac406afa7e) 的发布 HTML。Linux x86_64、Chromium 156、SwiftShader。参见[本次执行记录](logs/core.log)、[分项清单](checklist.csv)、[方法和命令](REPRO.md)、[性能](PERF.md)。下表的通过限于脚本实际断言范围。

## 发布候选专项

| 检查 | 结果 | 核验依据 |
| --- | --- | --- |
| 离线包 | 通过 | [独立构建](logs/rebuild-game.log)，[ZIP 解出原字节，断网环境内存加载并刷新](logs/core/file9.log)，两文件 SHA-256 与 [清单](SHA256SUMS) 一致 |
| file 协议 | 失败 | [test_file9.py --local](logs/local.log) 在导航时被托管策略 ERR_BLOCKED_BY_ADMINISTRATOR 拦截，游戏脚本尚未执行。实体设备双击另列未测 |
| 桌面显卡、实体手机、磁盘双击 | 未测 | 未取得相应实体环境。横竖屏和触控通过浏览器模拟 |
| 入口与输入 | 通过 | [原封面、按键、点击、旋转和恢复](logs/core/entry8.log)，[触控](logs/core/mobile9.log)，[鼠标和键盘录像](VISUAL.md)，[无 WebGL 导出](logs/core/resilience.log) |
| 存档 | 通过 | [d641b72 导出、恢复、结算一次与刷新](logs/upgrade.log)，[备份](logs/core/restore.log)，[旧档和画质自动升降](logs/core/upgrade_b15.log) |
| 六模式 | 通过 | [逐模式日志](logs/modes.log)，黑潮撤离、团队竞技、训练靶场、经典五波、爆破模式和大逃杀，每种从独立首屏开始，进入、实弹、暂停和菜单退出两轮。大逃杀跳伞后推进时钟，爆破跳过准备，黑潮走放弃撤离 |
| 群岛 | 通过 | [岩石扫描和贴边](rock/measure.log)，[1,656 个障碍、74 处补给和 3 条路线](logs/core/scenery_b15.log)，[12 栋房屋](logs/core/floor_b15.log)，[桥面反射和异常清理](logs/core/reflection_b15.log)，[剔除还原](logs/core/culling_b15.log) |
| 通行及地表 | 通过 | [爆破起点至包点 20 条和包点互通 2 条](logs/core/routes9.log)，[驾驶](logs/core/drive8.log)，[轮胎](logs/core/tyres9.log)，[白线移动采样](logs/core/lines9.log) |
| 武器 | 通过 | [15 枪原版与候选逐序列对照](logs/states.log)，[六个中断点原始数据](logs/states)，[射击、持枪和检视](media/gallery)，[军械库与局内抽查](media/stage) |
| 人物 | 通过 | [双腕与活动件](logs/articulation.log)，[战场录像状态](logs/field.log)，[机库与第三人称](logs/people3.log)，[动作对照及局限](VISUAL.md) |
| 随机序列 | 通过 | [从机库至战场按阶段对照](logs/cursors.log)，[剧情路线](logs/core/story7.log) |
| 重复释放 | 通过 | [六模式各 20 次渲染启动](logs/core/residency_b1.log)，最后三轮每次回到菜单为 290 个几何、36 张纹理、42 个着色器程序。[军械库开关 10 次](logs/modes.log)，每次 74 个几何、30 张纹理、23 个程序、15 次绘制、48,988 个三角形，GL 错误码 0 |

干员本人在机库没有受击死亡和实弹换弹流程，这 16 格按不适用记录。实战敌人与队友单独核验。角色专项采用受控姿态和 AI 对战，不能穷尽每一个骨骼组合。四枪录像的原声来自游戏音频事件和原有音频图，另外 11 把仅检查事件与动作，未逐一听审。

## 审片包

[首次离线审片检查](logs/preliminary/player.log) 发现压缩包里有 30 张旧版持枪与换弹照片没有页面入口。增加「战场持枪」页后[复测](logs/player.log)通过。367 个成员包含一份页面和页面可达的全部 366 个资源。以 1366 与 390 像素宽度检查八个页签和两版视频的同步播放、暂停与步进。两种宽度都在桌面 Chromium 中模拟，页面从离线 ZIP 内存映射加载。另用 ffprobe 逐帧解码 11 段发布视频，检查四枪两侧画面帧数、原游戏音频事件和时间轴，解码校验 537 张非空照片。这里的照片总数包含离线页以外的额外证据。

## 过程失败及复测

[初版](logs/preliminary/core.log) 曾有 [game 点击超时](logs/preliminary/game.log) 和 [story7 过早阵亡](logs/preliminary/story7.log)。前者在最终完整回归中成功，后者经追踪和修正美术节点的随机源后，与基线的固定剧情撤离结果一致，详见[报告](REPORT.md)。两次旧失败均保留。当前包只统计下列重新执行的记录。

## 继承的回归套件

运行 `python -u beta2/verify.py --jobs 2 --out /tmp/finalcore core`。共 76 项通过。在运行前后均核验发布包。两个历史哈希锁定的性能入口由 [perf.py](perf.py) 新建配对，未改写旧脚本。下列 perf8、perf9 的通过指旧版采样流程可运行，预算按本次专门计时判定。

| 程序 | 退出码 | 结果 | 日志 |
| --- | --- | --- | --- |
| [test_fronts.py](../test_fronts.py) | 0 | 通过 | [查看](logs/core/fronts.log) |
| [test_runs.py](../test_runs.py) | 0 | 通过 | [查看](logs/core/runs.log) |
| [test_profile7.py](../test_profile7.py) | 0 | 通过 | [查看](logs/core/profile7.log) |
| [test_port.py](../test_port.py) | 0 | 通过 | [查看](logs/core/port.log) |
| [test_extraction.py](../test_extraction.py) | 0 | 通过 | [查看](logs/core/extraction.log) |
| [test_hangar.py](../test_hangar.py) | 0 | 通过 | [查看](logs/core/hangar.log) |
| [test_voyage.py](../test_voyage.py) | 0 | 通过 | [查看](logs/core/voyage.log) |
| [test_cycles7.py](../test_cycles7.py) | 0 | 通过 | [查看](logs/core/cycles7.log) |
| [test_portraits.py](../test_portraits.py) | 0 | 通过 | [查看](logs/core/portraits.log) |
| [test_team.py](../test_team.py) | 0 | 通过 | [查看](logs/core/team.log) |
| [test_game.py](../test_game.py) | 0 | 通过 | [查看](logs/core/game.log) |
| [test_cast.py](../test_cast.py) | 0 | 通过 | [查看](logs/core/cast.log) |
| [test_gear.py](../test_gear.py) | 0 | 通过 | [查看](logs/core/gear.log) |
| [test_ui7.py](../test_ui7.py) | 0 | 通过 | [查看](logs/core/ui7.log) |
| [test_resilience.py](../test_resilience.py) | 0 | 通过 | [查看](logs/core/resilience.log) |
| [test_story7.py](../test_story7.py) | 0 | 通过 | [查看](logs/core/story7.log) |
| [test_account.py](../test_account.py) | 0 | 通过 | [查看](logs/core/account.log) |
| [test_review7.py](../test_review7.py) | 0 | 通过 | [查看](logs/core/review7.log) |
| [test_operators.py](../test_operators.py) | 0 | 通过 | [查看](logs/core/operators.log) |
| [test_faults.py](../test_faults.py) | 0 | 通过 | [查看](logs/core/faults.log) |
| [test_icons.py](../test_icons.py) | 0 | 通过 | [查看](logs/core/icons.log) |
| [test_assets.py](../test_assets.py) | 0 | 通过 | [查看](logs/core/assets.log) |
| [test_passives.py](../test_passives.py) | 0 | 通过 | [查看](logs/core/passives.log) |
| [test_restore.py](../test_restore.py) | 0 | 通过 | [查看](logs/core/restore.log) |
| [test_touch.py](../test_touch.py) | 0 | 通过 | [查看](logs/core/touch.log) |
| [test_missions7.py](../test_missions7.py) | 0 | 通过 | [查看](logs/core/missions7.log) |
| [test_range.py](../test_range.py) | 0 | 通过 | [查看](logs/core/range.log) |
| [test_progress7.py](../test_progress7.py) | 0 | 通过 | [查看](logs/core/progress7.log) |
| [test_contracts.py](../test_contracts.py) | 0 | 通过 | [查看](logs/core/contracts.log) |
| [test_modes.py](../test_modes.py) | 0 | 通过 | [查看](logs/core/modes.log) |
| [test_honors7.py](../test_honors7.py) | 0 | 通过 | [查看](logs/core/honors7.log) |
| [test_seeds.py](../test_seeds.py) | 0 | 通过 | [查看](logs/core/seeds.log) |
| [test_continuity7.py](../test_continuity7.py) | 0 | 通过 | [查看](logs/core/continuity7.log) |
| [test_balance.py](../test_balance.py) | 0 | 通过 | [查看](logs/core/balance.log) |
| [test_audit.py](../test_audit.py) | 0 | 通过 | [查看](logs/core/audit.log) |
| [test_loot.py](../test_loot.py) | 0 | 通过 | [查看](logs/core/loot.log) |
| [test_hold.py](../test_hold.py) | 0 | 通过 | [查看](logs/core/hold.log) |
| [test_review8.py](../test_review8.py) | 0 | 通过 | [查看](logs/core/review8.log) |
| [test_entry8.py](../test_entry8.py) | 0 | 通过 | [查看](logs/core/entry8.log) |
| [test_climate8.py](../test_climate8.py) | 0 | 通过 | [查看](logs/core/climate8.log) |
| [test_drive8.py](../test_drive8.py) | 0 | 通过 | [查看](logs/core/drive8.log) |
| [test_damage8.py](../test_damage8.py) | 0 | 通过 | [查看](logs/core/damage8.log) |
| [test_vehicle8.py](../test_vehicle8.py) | 0 | 通过 | [查看](logs/core/vehicle8.log) |
| [test_journey8.py](../test_journey8.py) | 0 | 通过 | [查看](logs/core/journey8.log) |
| [test_forecast8.py](../test_forecast8.py) | 0 | 通过 | [查看](logs/core/forecast8.log) |
| [test_transfer8.py](../test_transfer8.py) | 0 | 通过 | [查看](logs/core/transfer8.log) |
| [test_cycles8.py](../test_cycles8.py) | 0 | 通过 | [查看](logs/core/cycles8.log) |
| [test_descent9.py](../test_descent9.py) | 0 | 通过 | [查看](logs/core/descent9.log) |
| [test_file9.py](../test_file9.py) | 0 | 通过 | [查看](logs/core/file9.log) |
| [test_account9.py](../test_account9.py) | 0 | 通过 | [查看](logs/core/account9.log) |
| [test_lines9.py](../test_lines9.py) | 0 | 通过 | [查看](logs/core/lines9.log) |
| [test_tyres9.py](../test_tyres9.py) | 0 | 通过 | [查看](logs/core/tyres9.log) |
| [test_rounds9.py](../test_rounds9.py) | 0 | 通过 | [查看](logs/core/rounds9.log) |
| [test_mist9.py](../test_mist9.py) | 0 | 通过 | [查看](logs/core/mist9.log) |
| [test_save9.py](../test_save9.py) | 0 | 通过 | [查看](logs/core/save9.log) |
| [test_places9.py](../test_places9.py) | 0 | 通过 | [查看](logs/core/places9.log) |
| [test_field9.py](../test_field9.py) | 0 | 通过 | [查看](logs/core/field9.log) |
| [test_cycles9.py](../test_cycles9.py) | 0 | 通过 | [查看](logs/core/cycles9.log) |
| [test_mobile9.py](../test_mobile9.py) | 0 | 通过 | [查看](logs/core/mobile9.log) |
| [test_surfaces9.py](../test_surfaces9.py) | 0 | 通过 | [查看](logs/core/surfaces9.log) |
| [test_end9.py](../test_end9.py) | 0 | 通过 | [查看](logs/core/end9.log) |
| [test_routes9.py](../test_routes9.py) | 0 | 通过 | [查看](logs/core/routes9.log) |
| [test_residency_b1.py](../test_residency_b1.py) | 0 | 通过 | [查看](logs/core/residency_b1.log) |
| [test_matrix_b1.py](../test_matrix_b1.py) | 0 | 通过 | [查看](logs/core/matrix_b1.log) |
| [test_compat_b1.py](../test_compat_b1.py) | 0 | 通过 | [查看](logs/core/compat_b1.log) |
| [test_render_b1.py](../test_render_b1.py) | 0 | 通过 | [查看](logs/core/render_b1.log) |
| [test_floor_b15.py](../test_floor_b15.py) | 0 | 通过 | [查看](logs/core/floor_b15.log) |
| [test_reflection_b15.py](../test_reflection_b15.py) | 0 | 通过 | [查看](logs/core/reflection_b15.log) |
| [test_scenery_b15.py](../test_scenery_b15.py) | 0 | 通过 | [查看](logs/core/scenery_b15.log) |
| [test_climate_b15.py](../test_climate_b15.py) | 0 | 通过 | [查看](logs/core/climate_b15.log) |
| [test_upgrade_b15.py](../test_upgrade_b15.py) | 0 | 通过 | [查看](logs/core/upgrade_b15.log) |
| [test_stream_b15.py](../test_stream_b15.py) | 0 | 通过 | [查看](logs/core/stream_b15.log) |
| [test_culling_b15.py](../test_culling_b15.py) | 0 | 通过 | [查看](logs/core/culling_b15.log) |
| [test_bay.py](../test_bay.py) | 0 | 通过 | [查看](logs/core/bay.log) |
| [test_perf8.py](../test_perf8.py) | 0 | 通过 | [查看](logs/core/perf8.log) |
| [test_perf9.py](../test_perf9.py) | 0 | 通过 | [查看](logs/core/perf9.log) |
