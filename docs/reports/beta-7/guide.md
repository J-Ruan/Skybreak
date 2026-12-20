# 试玩、备份和历史版本

[返回评审页](README.md) · [仓库正式说明](https://github.com/J-Ruan/test1/tree/main) · [版本原始清单与完整 SHA-256](history.json)

## 第一次打开

1. 电脑上用近期支持 WebGL 2 和 Web Audio 的浏览器。下载 ZIP 后解压到单独的目录，保留文件名 Skybreak.html。也可直接下载 HTML，两种方式内容相同。校验时用系统 SHA-256 工具读取下载文件，与对应提交的 dist/SHA256SUMS 比较。
2. 双击解压出来的 HTML。游戏内的贴图、语音和脚本均在单文件里。若策略禁止本地网页，改在允许该协议的设备验证。无独显可先用自动或流畅。先调低系统音量，轻触或点击「进入游戏」，也可按 Enter 或空格。
3. 先在基地「先练枪」试射，暂停返厅。关闭提示后能从操作指南再开。看模式比较，区分练习和有损失的正式出战。练习不赚取正式奖励。黑潮撤离先看借用、自备和负重，正式开局后放弃也会按规则结算。

|动作|键鼠|触控|
|---|---|---|
|页面选择与返回|Tab、方向键、Enter、Esc|点击、滑动、返回|
|移动、转向、射击、瞄准|WASD、鼠标、左右键|摇杆、空白区拖动、开火和瞄准键|
|互动、切换目标、背包、地图|F、G、B、M，留意模式提示|跟随场景提示，靠近门板先看目标名|
|恢复、快速治疗、技能|R、K、U|换弹、治疗和技能键|
|乘车、下车、换视角|靠近后按住 O，上车后按 O 离开，T 换视角|靠近后使用上下车提示|
|暂停|P 或 Esc|暂停键|

横竖屏可以分别保存布局。重叠会提示撤回，拖到边界会限制范围。设置中分别检查音效、语音和静音，再试左右脚步、播报和字幕大小。危险方向还需留意 HUD，不要依赖外放的左右声道。触控模拟无法确认手机温度、手指遮挡或耳机延时。

## 换版本前与回退

先结清正在进行的对局，关闭其他标签页。在档案的本机完整档案页选择「导出完整档案」，另存 JSON、原游戏和对应校验值。保存只在当前浏览器生效，切换浏览器、隐私模式、路径或文件协议都可能隔离原记录。不要向仓库提交个人备份。

恢复时先保存当前状态，用「校验与恢复」选择同一版本的已知良好备份，比对装备、余额和生涯后再确定。恢复会替换档案并回滚备份之后的记录。在途快照不可导入。回退时退出候选，换回原 HTML 和原路径，使用该版备份。旧版读新档未经保证。历史试玩建议隔离浏览器配置。

## 已核对的历史入口

本次只读查询得到 13 个标签和 4 个 Release，均未提供上传附件。下表的下载来自对应提交的实际仓库文件。历史目录只用于追溯。交接标签单列。对照使用 git 对象核验每个 ZIP 内的 HTML，逐文件完整哈希与 Release 记录见 [原始清单](history.json)。使用 [history7.py](../../../tests/history7.py) 可更新只读核验。后续评审版本与正式版分别列出。

|标识|提交|单文件|下载包|Release|
|---|---|---|---|---|
|main 正式 Beta 2|[4278b5c](https://github.com/J-Ruan/test1/commit/4278b5cba6ad0766e3fb4ba006fa4d8a19002bc5)|[HTML](https://github.com/J-Ruan/test1/raw/4278b5cba6ad0766e3fb4ba006fa4d8a19002bc5/dist/Skybreak.html)|[ZIP](https://github.com/J-Ruan/test1/raw/4278b5cba6ad0766e3fb4ba006fa4d8a19002bc5/dist/Skybreak.zip)|无|
|Beta 6 评审|[3cde495](https://github.com/J-Ruan/test1/commit/3cde4952dd7bd0c3f186496744ddf5cad5331904)|[HTML](https://github.com/J-Ruan/test1/raw/3cde4952dd7bd0c3f186496744ddf5cad5331904/dist/Skybreak.html)|[ZIP](https://github.com/J-Ruan/test1/raw/3cde4952dd7bd0c3f186496744ddf5cad5331904/dist/Skybreak.zip)|无|
|Beta 5 评审|[987162c](https://github.com/J-Ruan/test1/commit/987162c0a69b46d9ea33c7f862aa54385ca9b800)|[HTML](https://github.com/J-Ruan/test1/raw/987162c0a69b46d9ea33c7f862aa54385ca9b800/dist/Skybreak.html)|[ZIP](https://github.com/J-Ruan/test1/raw/987162c0a69b46d9ea33c7f862aa54385ca9b800/dist/Skybreak.zip)|无|
|Beta 4 评审|[db843c7](https://github.com/J-Ruan/test1/commit/db843c7e35faf0baba6c2f1ec8efecb7c388d06a)|[HTML](https://github.com/J-Ruan/test1/raw/db843c7e35faf0baba6c2f1ec8efecb7c388d06a/dist/Skybreak.html)|[ZIP](https://github.com/J-Ruan/test1/raw/db843c7e35faf0baba6c2f1ec8efecb7c388d06a/dist/Skybreak.zip)|无|
|Beta 3 评审|[2e6f6ef](https://github.com/J-Ruan/test1/commit/2e6f6efdd6e4961a6f7fffb7e0f381059376fa1f)|[HTML](https://github.com/J-Ruan/test1/raw/2e6f6efdd6e4961a6f7fffb7e0f381059376fa1f/dist/Skybreak.html)|[ZIP](https://github.com/J-Ruan/test1/raw/2e6f6efdd6e4961a6f7fffb7e0f381059376fa1f/dist/Skybreak.zip)|无|
|skybreak-beta-1|[af0ad12](https://github.com/J-Ruan/test1/commit/af0ad12eec01a61124dac563fccb4cce5c139f5a)|[HTML](https://github.com/J-Ruan/test1/raw/af0ad12eec01a61124dac563fccb4cce5c139f5a/vector/Skybreak.html)|[ZIP](https://github.com/J-Ruan/test1/raw/af0ad12eec01a61124dac563fccb4cce5c139f5a/vector/Skybreak.zip)|无|
|skybreak-beta-1-5|[d431824](https://github.com/J-Ruan/test1/commit/d431824bc981975e90b5abc7b16db95399abd2f8)|[HTML](https://github.com/J-Ruan/test1/raw/d431824bc981975e90b5abc7b16db95399abd2f8/vector/Skybreak.html)|[ZIP](https://github.com/J-Ruan/test1/raw/d431824bc981975e90b5abc7b16db95399abd2f8/vector/Skybreak.zip)|无|
|skybreak-beta-2|[5bc9a5a](https://github.com/J-Ruan/test1/commit/5bc9a5a44d885a922ceac9debc46fffcb99b8064)|[HTML](https://github.com/J-Ruan/test1/raw/5bc9a5a44d885a922ceac9debc46fffcb99b8064/vector/Skybreak.html)|[ZIP](https://github.com/J-Ruan/test1/raw/5bc9a5a44d885a922ceac9debc46fffcb99b8064/vector/Skybreak.zip)|[记录](https://github.com/J-Ruan/test1/releases/tag/skybreak-beta-2)|
|skybreak-handoff-beta-2|[4eabd08](https://github.com/J-Ruan/test1/commit/4eabd089a3a9a870c7ecb99d7b5805230626eb7b)|[HTML](https://github.com/J-Ruan/test1/raw/4eabd089a3a9a870c7ecb99d7b5805230626eb7b/vector/Skybreak.html)|[ZIP](https://github.com/J-Ruan/test1/raw/4eabd089a3a9a870c7ecb99d7b5805230626eb7b/vector/Skybreak.zip)|无|
|skybreak-test-1-2|[5065f87](https://github.com/J-Ruan/test1/commit/5065f875bdf3d2a1c52884ef83ac1150bb755ada)|[HTML](https://github.com/J-Ruan/test1/raw/5065f875bdf3d2a1c52884ef83ac1150bb755ada/vector/Skybreak.html)|[ZIP](https://github.com/J-Ruan/test1/raw/5065f875bdf3d2a1c52884ef83ac1150bb755ada/vector/Skybreak.zip)|[记录](https://github.com/J-Ruan/test1/releases/tag/skybreak-test-1-2)|
|skybreak-test-3|[a297f53](https://github.com/J-Ruan/test1/commit/a297f53adb3e880c62fe2feb064138ebb89795c4)|[HTML](https://github.com/J-Ruan/test1/raw/a297f53adb3e880c62fe2feb064138ebb89795c4/vector/Skybreak.html)|[ZIP](https://github.com/J-Ruan/test1/raw/a297f53adb3e880c62fe2feb064138ebb89795c4/vector/Skybreak.zip)|[记录](https://github.com/J-Ruan/test1/releases/tag/skybreak-test-3)|
|skybreak-test-3-5|[7b8e78b](https://github.com/J-Ruan/test1/commit/7b8e78b66d9d0a3d427d947de1d4b205d3fd68be)|[HTML](https://github.com/J-Ruan/test1/raw/7b8e78b66d9d0a3d427d947de1d4b205d3fd68be/vector/Skybreak.html)|[ZIP](https://github.com/J-Ruan/test1/raw/7b8e78b66d9d0a3d427d947de1d4b205d3fd68be/vector/Skybreak.zip)|[记录](https://github.com/J-Ruan/test1/releases/tag/skybreak-test-3-5)|
|skybreak-test-4|[88657aa](https://github.com/J-Ruan/test1/commit/88657aaad2be5b12fb84a70789dcc8384c8dd02a)|[HTML](https://github.com/J-Ruan/test1/raw/88657aaad2be5b12fb84a70789dcc8384c8dd02a/vector/Skybreak.html)|[ZIP](https://github.com/J-Ruan/test1/raw/88657aaad2be5b12fb84a70789dcc8384c8dd02a/vector/Skybreak.zip)|无|
|skybreak-test-5|[51dc89e](https://github.com/J-Ruan/test1/commit/51dc89e96147cbf58aac7a4ae34f980b23691343)|[HTML](https://github.com/J-Ruan/test1/raw/51dc89e96147cbf58aac7a4ae34f980b23691343/vector/Skybreak.html)|[ZIP](https://github.com/J-Ruan/test1/raw/51dc89e96147cbf58aac7a4ae34f980b23691343/vector/Skybreak.zip)|无|
|skybreak-test-6|[91f167c](https://github.com/J-Ruan/test1/commit/91f167c7f267fb16cee89998701abb59db33240c)|[HTML](https://github.com/J-Ruan/test1/raw/91f167c7f267fb16cee89998701abb59db33240c/vector/Skybreak.html)|[ZIP](https://github.com/J-Ruan/test1/raw/91f167c7f267fb16cee89998701abb59db33240c/vector/Skybreak.zip)|无|
|skybreak-test-7|[b7154a3](https://github.com/J-Ruan/test1/commit/b7154a3615a64c32074f41d151b73929087a3501)|[HTML](https://github.com/J-Ruan/test1/raw/b7154a3615a64c32074f41d151b73929087a3501/vector/Skybreak.html)|[ZIP](https://github.com/J-Ruan/test1/raw/b7154a3615a64c32074f41d151b73929087a3501/vector/Skybreak.zip)|无|
|skybreak-test-8|[2ef517c](https://github.com/J-Ruan/test1/commit/2ef517cb4b954b34be8ec9de4798f325ca026fd4)|[HTML](https://github.com/J-Ruan/test1/raw/2ef517cb4b954b34be8ec9de4798f325ca026fd4/vector/Skybreak.html)|[ZIP](https://github.com/J-Ruan/test1/raw/2ef517cb4b954b34be8ec9de4798f325ca026fd4/vector/Skybreak.zip)|无|
|skybreak-test-9|[56148d3](https://github.com/J-Ruan/test1/commit/56148d3e2c772e86c6a7718c664d00441d3a526c)|[HTML](https://github.com/J-Ruan/test1/raw/56148d3e2c772e86c6a7718c664d00441d3a526c/vector/Skybreak.html)|[ZIP](https://github.com/J-Ruan/test1/raw/56148d3e2c772e86c6a7718c664d00441d3a526c/vector/Skybreak.zip)|无|
