# 重复指针修补 · 阶段复验

原件指本轮第一组长测候选 d39dfcd。[双击出发](original/policy.txt)时游戏已请求 Pointer Lock，转盘收到重复按下并请求 setPointerCapture，浏览器抛出 InvalidStateError。两件各自独立的测试都复现。账本已经按原规则单次扣费。另有两处驱动错误同步保留。买下后锁定再解锁会写入 locked=false，不能直接与从未加锁的对象逐字段比较。黑潮结束页编号为 debrief，原测试误用了五波结果页编号。

[修补](https://github.com/J-Ruan/test1/commit/697b6947d02f4d9539629313dc1fba89fe5a0bcb)将载入中整个基地设为不可交互，失败后恢复。转盘仅接受菜单中未锁定的按下，在丢失捕获时释放该指针，忽略未登记的抬起。没有改武器、保险、掉落或结算。第一次复建后仍对照上一版清单，按预期得到[校验不匹配](old-manifest.txt)，更新独立清单后检查通过。仅供此项复验，[本次哈希](hashes)与旧版全套测量分列。

使用 Python、Chromium 156、SwiftShader、Linux、模拟时钟。逐一执行 python tests/experience_deals.py 新输出目录 policy、block、death。输入经过真实市场和购买确认，用 tick 加速到自然阵亡，未注入资产或强改伤害。[三次状态](status)均为 0。

- [主动退出](policy/accounts.json)与[自然阵亡](death/accounts.json)各用一份新档购买 AKM，保存预设，卸下，补齐，再投保、双击带入。购买价 1718，余额 8282，正式出发时扣 230，余额 8052。点击两次仍只有一笔保费和一份战报。主动放弃没有返还。自然阵亡后按原物 ID 取回空枪身，保单编号和理赔一致，刷新不重复扣费。
- [保护锁与试枪](block/accounts.json)验证锁定物不能选择，解锁实物后用副本射击，回到调整页保留待选，解锁后的物品、流水、余额、成长及计划相同。
