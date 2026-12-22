# 专项原件负对照

[工作树与远端](start) · [合入记录](merge) · [交接包](check) · [固定双包](download.txt) · [命令日志](old.log) · [实点](probe/probe.json)

按[复现规程](../../../handoff/player-experience-revision/TESTS.md)第一节执行。GitHub main 的 ZIP 与 Git 文件逐字节一致，解压后逐项验证通过。下载 2ce317c 的 HTML 和 ZIP，核对指纹和单根同字节。fc32ead 没有后继，独立检出重建无差异。合入资料后再比 2ce317c 源码、资源、构建和包，无变化。

两个预期退出 1 均重现。原帧复算 38 批中 8 批超线，四表 141 通过、13 失败、24 待补验，无玩家答卷。重新启动浏览器实点工坊，两处右缘触发转身。另测得 6 个不足 44 像素的主卡，市场实购两件详情都重复显示估值。原帧属于上次开发自测，本次的独立复算和新采页面不能代替终验。

## 原件重新采样

下列命令在原件工作树依次运行，Q 指向本目录，使用 Chromium 156，SwiftShader，CPU 0–3，OPENBLAS_NUM_THREADS=1。[退出码](status) · [进程](process.csv) · [分项](instrument.txt) · [快速路径](rapid.txt)。均属单组诊断，未代入正式计分。

```sh
G=dist/Skybreak.html
taskset -c 0-3 python tests/experience_process.py "$Q/process"
taskset -c 0-3 python tests/inspect7r.py "$G" "$G" "$Q/instrument" --switch town raid opening bridge royale
taskset -c 0-3 python tests/experience_response.py "$Q/rapid" "$G" "$G" --pilot --trace --rapid
python tests/experience_process_check.py "$Q/process"
```
