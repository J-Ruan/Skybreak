# 《破空行动 Beta 4 · 战术 AI》评审报告

[**下载 ZIP**](https://github.com/J-Ruan/test1/raw/687d89f06c3ccf7dc7de9a5607f5d9941538fab9/dist/Skybreak.zip) · [**下载 HTML**](https://github.com/J-Ruan/test1/raw/687d89f06c3ccf7dc7de9a5607f5d9941538fab9/dist/Skybreak.html) · [主对照片](https://github.com/J-Ruan/test1/raw/687d89f06c3ccf7dc7de9a5607f5d9941538fab9/docs/reports/beta-4/film/comparison.mp4) · [补充片](https://github.com/J-Ruan/test1/raw/687d89f06c3ccf7dc7de9a5607f5d9941538fab9/docs/reports/beta-4/film/situations.mp4)

[70 项验收表](checklist.csv) · [战术 AI 与失败局面](TACTICS.md) · [审片与关键帧](FILM.md) · [性能](PERF.md) · [复验命令与测试边界](REPRO.md) · [回下载记录](download.txt)

## 评审范围

此分支供试玩和独立复核。保留正式版 [Beta 2 经典换弹](https://github.com/J-Ruan/test1/releases/tag/skybreak-beta-2)。在评审分支快进提交，未发布 Release，未推送 main、develop 或历史标签。运行时无需服务器。解压后用浏览器打开 Skybreak.html，原头盔封面点击「进入游戏」。本环境的本地协议限制见下文。

**自检 67 项通过，3 项待补验。** P0 通过 44 项，P1 通过 23 项。首版十人开局三轮 P95 增幅中位为 +13.00%，修正后四个主场景和附加开局均满足预算。[修正前后的实测](PERF.md) 包含完整帧表与全帧像素校验。P2 的实体手机、独显和本地协议仍待验证。 以下为开发侧自检，不代替所有者验收。

### 优先试玩

1. 训练靶场用 AA12，25 米薄木、防具靶，头盔 3、防弹衣 5、甲板 1。Tab 查看接触、有效、完全吸收及脱靶。随机散布会影响实际结果，固定样本见 [B3-22](range/README.md)。
2. 爆破练习用种子 41 先攻或 43 先守，B 可跳过整备。用 4 / 5 改点、6 固守、7 跟随。G 放下装置。长按 F 再松手，观察小队提示和后继进度。死亡后空格换观战。
3. 团队竞技观察队友换弹时其他人的移动和火线。大逃杀留意落地搜物、被迫转移和车辆声音，分别支持 16 和 32 人。

## 主要结果

| 项目 | Beta 3 同机复跑 | Beta 4 同机复跑 |
|---|---:|---:|
| 薄木防具靶损血 / 分组脱靶 | 0 / 1 | 0 / 0，完全吸收 1 发 |
| 五组损血 | 0、0、1、2、4 | 0、0、1、2、4 |
| 无人干扰解除 | 48/48 | 48/48 |
| 近点空场多人重合超过 1 秒 | 16/16 | 0/16 |
| 近点 1v1 有敌开工后 1 秒内阵亡 | 8/8 | 0/8 |
| 双方有 AI 的受控局面解除 | 20/48 | 25/48 |
| 无输入 8 场练习 | 50 回合，2 次解除 | 45 回合，5 次解除 |

以上为受控初态或脚本驱动的仿真，未将旧报告数据挪作新测。详见 [三类基线原始复跑](before/)、[全量复测](final/)、[逐局对抗表](cases.csv)、[分层](strata.txt)。[既有回归](regression/status.txt) 的 14 个脚本通过，另测本地协议受阻。保留射击探针、七种材质、低墙、受击方向、八项旧档字段、重复结算、十轮军械库和 24,060 个经典动作样本。构建未修改原始游戏资源、枪械和伤害表、经典换弹、正式资产结构与经济规则。

### 风险和未测

- 原 48 个对抗样本的成功解除全都在交火结束后开始，近点 3v3 由 8 降到 7，远点 3v3 仍是 1/8。另测有威胁的最后合法窗口和操作中死亡接替。无人输入和简单脚本的玩家侧胜率低，真实难度和沟通体验仍需人工审查。
- 声音线索可能因时间戳重合或被更新事件替代而漏采。P90 和 M249 保留经典手套局部相交风险。[本版换弹录像](film/reload.mp4)。
- 无实体手机、独立显卡及真人实听。未验证真机横竖屏、硬件十人交火、声音延迟和长局手感。托管 Chromium 直接访问 file:// 被管理策略拦截，原 ZIP 解压、离线内存路由启动、跳伞和刷新已通过。详见 [直开失败](regression/local.txt) 和 [断网复验](regression/test_file9.txt)。

## 版本、校验和回退

| 用途 | 提交 | 内容 |
|---|---|---|
| 原件 | [2e6f6ef](https://github.com/J-Ruan/test1/commit/2e6f6efdd6e4961a6f7fffb7e0f381059376fa1f) | [原件和任务包校验](before/verify.txt)，原游戏 1afca10 |
| 合入资料 | [4d9b672](https://github.com/J-Ruan/test1/commit/4d9b672d1cebdbcbc806045a75f6b1b9be2137ec) | 独立 feature/beta4-tactics 合入 develop 的 a1d74a6，保留游戏字节 |
| 独立靶场修订 | [c7e0c4a](https://github.com/J-Ruan/test1/commit/c7e0c4a0a7ca177572cfb03c6ce6bb4dfc1ed68d) | [修订哈希](range/SHA256SUMS)，可单独检出 |
| 首个试玩 | [23aed21](https://github.com/J-Ruan/test1/commit/23aed216dd18d6aad7259c4ab25e1d57ee3d9870) | [六模式及爆破快速检查](quick/) |
| 战术逻辑完成 | [a8a1c56](https://github.com/J-Ruan/test1/commit/a8a1c56b1b623b2a1c2c4e4cac7ac80bf4ff001d) | [开局超支记录](initial-cost/) |
| 首轮审片 | [958b213](https://github.com/J-Ruan/test1/commit/958b21372fdd49989cc87142f6a3792eef2d12a7) | 战术逻辑版录像及受控记录 |
| 最终受测游戏 | [ddffd41](https://github.com/J-Ruan/test1/commit/ddffd419f43dcfe1a3016885b43180f116a699b4) | 港区视锥剔除，[独立副本重建零差异](final/build.txt) |
| 固定下载及审片 | [687d89f](https://github.com/J-Ruan/test1/commit/687d89f06c3ccf7dc7de9a5607f5d9941538fab9) | 本版重新采集候选镜头，回取 ZIP、HTML 和 5 个 MP4 均与本地一致 |

后续报告提交只补测试与证据。复查某阶段请在独立副本检出对应提交。旧包和中间修订不会覆盖正式分支。

| 文件 | 字节 | SHA-256 |
|---|---:|---|
| Skybreak.html | 12,143,737 | `ae4f46ae5f4f18f435fe5d2adf84313d144367de820e06bdf6b135807d6b758b` |
| Skybreak.zip | 7,917,703 | `7a75d6c0809d969e908376109cfd0fd25cac3ef58d7e83ac23ac6790755371b4` |

ZIP 根目录仅一份同字节 HTML。[构建清单](../../../dist/SHA256SUMS)
