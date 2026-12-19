# Beta 3 负责人独立抽查记录

**两个候选均通过下列有限检查，完整验收待定。** 本记录服务于[负责人交接](../handoff/lead/README.md)。以受测提交和文件哈希为准。新提交需要核实差异，不能直接沿用此结论。

| 受测提交 | HTML SHA-256 | ZIP SHA-256 |
| --- | --- | --- |
| [正式基线 32b56ea](https://github.com/J-Ruan/test1/tree/32b56ea1ed6aa90c5aa64182b21acf0b38bd7012) | `2d96634d7449136f62ca452125c38c3b84af7e50a6010d62923508e2d50e759a` | `0a2f41eef53984836f44bb6f5f5480af10bbb160759ea7a71d6784b64f055593` |
| [首包 1b2bd7e](https://github.com/J-Ruan/test1/tree/1b2bd7ec7a9f694280e5da69fc3a8745cc993cea) | `af22480e755e299b3ec3f8f4344be70b713dc7df37cf7b9fbf5a6978efa3aa42` | `dabf4bf0763fb83069850473f88df6b310bdf5dc09a44cf849e12dd0869bf62f` |
| [修订 1afca10](https://github.com/J-Ruan/test1/tree/1afca10440bb242953826d541fab40a7744e7f54) | `b0faba4d803ce741fde014b9e9e0cd08d35b6a5e77237365377ee452d2113772` | `5695dd237599247dc7729362c5860270bd15ac57b2dd860e0b3adcef3139d324` |

## 实际执行

在独立检出目录运行仓库脚本。正式基线通过 `python tests/verify.py`。两份候选先校验原件，再运行 `python build.py`、检查 `git diff --exit-code -- dist` 并重新校验，均通过。候选的浏览器检查使用 Python Playwright 和本机无头 Chromium。修订版第一次启动被沙箱拦截，允许本机离线浏览器运行后复跑通过。

| 检查 | 结论和范围 |
| --- | --- |
| [固定输入脚本](../handoff/beta-3/probe.py) 对 [Beta 2 基线](../handoff/beta-3/baseline.json) | 两包均通过。靶场 10 米，种子 41，10 ms 步进，关闭辅助和晃动。15 把枪含 MG3 双射速共 16 组。独立输出各自与对应提交的 `docs/reports/beta-3/after.json` 逐字节一致。修订版的 `preview.json` 仍指向首包，切勿混用 |
| AKM 受控射击 | 无遮挡、木板、钢板后的靶子分别损失 48、23、0。依次记录 `cloth`、`wood + cloth`、`steel`，钢板无命中标记。只证明该组物体和参数 |
| [方向脚本](https://github.com/J-Ruan/test1/blob/1afca10440bb242953826d541fab40a7744e7f54/tests/directions.py) | 两包均通过。靶场右侧受击血量 95、弧角 +π/2，700 ms 后弧消失，坠落血量 75、类别为坠落且无旧弧。靶场、团队、爆破、大逃杀均检查两种初始朝向、八向命中、转身 90°、多向重叠及无来源伤害，按模式检查重生或观战。读取实际画弧调用，补足旧脚本 `legacy_arc` 无法识别新弧的缺口 |
| [四枪脚本](https://github.com/J-Ruan/test1/blob/1afca10440bb242953826d541fab40a7744e7f54/tests/firecheck.py) | 仅修订版运行 `python tests/firecheck.py 2 0 4 10`。AKM、P90、M249、M24 分别打出 3、10、16、2 发，弹药消耗、开火计数、靶场发数和枪声事件数一致，急停后准星间距缩小。脚本静音，仅验证事件，不能据此评价听感 |

[交接包](../handoff/Skybreak-Lead-Kit.zip) 的 `evidence/` 按提交保存本次固定输入 JSON 和测试日志。复现命令在[交接书第 3 节](../handoff/lead/README.md)。[开发方报告](https://github.com/J-Ruan/test1/blob/1afca10440bb242953826d541fab40a7744e7f54/docs/reports/beta-3/README.md)应与独立抽查分别看待。

## 接任时先补什么

[首包到修订版的差异](https://github.com/J-Ruan/test1/compare/1b2bd7ec7a9f694280e5da69fc3a8745cc993cea...1afca10440bb242953826d541fab40a7744e7f54)涉及 `p.eye`、`viewBob` 与坠落文案。上面固定输入关闭了晃动，无法证明开启时行为一致。建议固定脚本、姿态、种子与镜头，切换晃动，在移动、落地、侧身贴低墙时比较弹着、AI 视线、拾取射线和准星。检查普通与简洁 HUD 各只出一条坠落警示，隐藏数字时无伤害数值泄露。

本次未进行全枪连续操作、六模式完整回归、真人试玩与声音审听、玩家旧档迁移、真机触控、性能对照或逐帧审片。接任者先查后续提交，再对照 [59 项验收表](../handoff/beta-3/checklist.csv) 补缺。P90、M249 的经典手套相交仍为已知风险。
