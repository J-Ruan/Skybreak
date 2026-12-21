# 破空行动 Beta 7 修订版

**当前评审候选，完整复验进行中。** [下载 ZIP](https://github.com/J-Ruan/test1/raw/39487e0da6eaf412411429d23108229edbfbeebf/dist/Skybreak.zip) · [HTML](https://github.com/J-Ruan/test1/raw/39487e0da6eaf412411429d23108229edbfbeebf/dist/Skybreak.html) · [游戏源码](https://github.com/J-Ruan/test1/tree/39487e0da6eaf412411429d23108229edbfbeebf/src) · [指纹](https://github.com/J-Ruan/test1/blob/39487e0da6eaf412411429d23108229edbfbeebf/dist/SHA256SUMS)

[界面、操控与声画核对](controls.md) · [组别与退出码](ui/status) · [完整下载记录](package/get3.txt)
[前后录像与操作时间表](film/README.md) · [38 组帧耗](performance.md) · [原生响应](response.md) · [复测脚本](replay.md)
主操作与静音警告已修复。步战雷达避让暂停及地图键，竖屏行动提示避开两侧按钮。已完成原件六组预算复测、静态批次背面剔除和重复音频调度优化。本版 38 组帧耗 31 组通过，7 组超线。常规和快速两组均可进入种子框，进基地有一次耗时 19.27 秒。长时返厅和历史套件复核中，真机与真人听辨待外测。

[下载原件与失败复测](original/) · [修订中的反例](iteration/) · [修后探针](smoke/probe/result.json) · [九条短屏进退](smoke/short/runs.json) · [触控与雷达](smoke/guards/) · [旧档读入](smoke/inherit/) · [浏览器缩放](smoke/zoom/) · [对比度取样](smoke/contrast/) · [干净重建](package/clean.txt)
**首包存档。** [ZIP 下载](https://github.com/J-Ruan/test1/raw/d51bd9e159be75d86fd48b9b46cc732b7c1cd206/dist/Skybreak.zip) · [单文件 HTML](https://github.com/J-Ruan/test1/raw/d51bd9e159be75d86fd48b9b46cc732b7c1cd206/dist/Skybreak.html) · [游戏源码](https://github.com/J-Ruan/test1/tree/d51bd9e159be75d86fd48b9b46cc732b7c1cd206/src) · [文件校验值](https://github.com/J-Ruan/test1/blob/d51bd9e159be75d86fd48b9b46cc732b7c1cd206/dist/SHA256SUMS)

## 三条试玩路线

1. 在 844×390 触屏进入设置，开总静音。编辑布局，把开火拖到横屏中央偏上的警告区，换弹拖到旁边。应有撤回原因。保存后用爆破练习检查装置倒计时。最后五秒可以点普通命令，警告应留在按键之间。固定局面用下方脚本。
2. 再把开火键往底边工具条拖，保存并重开。能从中心重新拖动。在空白处合法移动后保存，进「先练枪」在实际位置开火和换弹，检查 P90 弹量。左右手与横竖屏分别查看。恢复只影响当前方向。
3. 在 568×320 从「进入游戏」到基地，选经典五波，右下角直接点「开始行动」。上面的配置可独立滑动，其他模式的准备与风险确认仍按原规则。

先从档案导出备份。建议将 HTML 解压到独立目录，另用测试档案。需要回退时用 [395748d 旧包](https://github.com/J-Ruan/test1/raw/395748d90ad9a26ba9a3ebc52d17bee7eeed69b7/dist/Skybreak.zip) 与同版备份，详见 [恢复指引](../beta-7/guide.md)。正式版仍为 Beta 2。

## 首包对照

[接手记录](original/start.txt) · [原件](original/before/result.json) · [修补包](patch/probe2/result.json) · [交接脚本](../../handoff/beta-7-revision/probe.py)

|同机、同尺寸|395748d 下载原件|d51bd9e 修补包|
|---|---|---|
|静音自定义按键|![旧警告](original/before/custom.png)|![修订警告](patch/probe2/custom.png)|
|保存后重开|![旧编辑器](original/before/reopen.png)|![修订编辑器](patch/probe2/reopen.png)|
|实际弹药|![旧弹量](original/before/range.png)|![修订弹量](patch/probe2/range.png)|
|短横屏首屏|![旧入口](original/before/classic.png)|![修订入口](patch/probe2/classic.png)|

固定时钟布置爆破现场。基地、工具栏重开和靶场使用浏览器原生循环。设备为 Chromium 156、SwiftShader、浏览器模拟触控。交接脚本七项通过。初次连续短屏测试在团队竞技等待开战时 [超时](first/short.txt)，[另测](first/tap.txt) 先将确认键滚入视野，再点实际中心，团队与经典均开局。首包未完成最终矩阵、长时返厅、缩放与对比度、真人听辨、实体手机、独显和文件直开，仍保留上轮超预算记录。

## 连续切换时的存档竞争

修订过程的 93a7f3b 保留 [首次七项快检](first/probe/result.json) 和 [五键编辑](first/options/)。短屏的 [第二次尝试](first/recheck.txt) 仍停在错误页。补采 [报错](first/verbose.txt) 确认正式爆破有「档案被占用」，并非确认键缺失。将本页保存偏好和部署申请刻意放在同一轮执行，[修前](first/lease/race.json) 12 次均未拿到锁。不能据此推算正常操作的失败概率。

d51bd9e 在本页偏好写入后再申请原有跨页锁。没有跳过占用检查、修改费用或自动重试出击。[修后](patch/lease/race.json) 同样 12 次均拿到并释放，资产和战报数不变。[短屏完整进退](patch/short/runs.json) 覆盖六模式九条路径，逐条实点首屏主行动。四条练习不影响资产，五条正式主动退出各新增一份战报。[五点与滚动](patch/short/entry.json) · [执行状态](patch/status) · [源码](../../../tests/short7.py) · [竞争复现](../../../tests/lease7r.py)。一次在构建完成前启动采集的文件缺失报错也已保留。

## 按压时的边界修订

[0c8f5c9 的全量界面检查](interim/screens.txt) 中，568×320 的「干员」宽度在松开时短暂降至约 31.85 px，低于 32 px。见[当帧坐标](interim/568-roles.json)、[画面](interim/568-roles.jpg)、[其他组退出码](interim/status)和[该版回下载](interim/package/get2.txt)。[补做连续触摸](press-old/press.json) 还记录到基地和编辑器开火键在过渡中缩小。39487e0 改为按压时亮度反馈，保留按钮尺寸。复测[按下至松开七个采样点](press-new/press.json)，四个按钮均通过。原 0c8f5c9 的[基础检查另存](interim/smoke/)。
