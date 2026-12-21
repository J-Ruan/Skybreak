# 独立检出的包验证

[检出提交](revision)为交付过程中的 1ed722b，游戏字节对应 2ce317c。完整历史的独立共享对象检出中，执行 `bash tests/experience_clean.sh 仓库外空输出路径`。[逐项退出码](status)及[实际命令](commands)保留所有中途失败。

- [发行包](package.txt)、[构建前](verify-input.txt)、[构建](build.txt)、构建后 Git 差异和[构建后](verify-output.txt)均为 0。差异文件为空。ZIP 根只含一个同字节 Skybreak.html。
- 原先的大逃杀入口已迁到创意工坊。[原脚本](old-driver.txt)在基地找不到尚未打开的二级按钮，120 秒超时。[新路径](route.txt)按「创意工坊 → 大逃杀 → 练习 → 展开场景 → 编号 8 → 16 人」完成离机、暂停、退出和刷新。使用离线浏览器、临时目录内实际解压的游戏字节，唯一首页由 Playwright 响应，保留网络、报错、恢复封面及练习不带入断言。
- [原直开](old-local.txt)和[改入口后的直开](local.txt)都在导航到 file 协议时被此实例 Chromium 管理策略阻止。页面脚本尚未执行。真实直开仍需[另机复验](../external.md)。
- 这次在收集完 178 行证据前就做了包验证。同机[预算](budget.txt)为 1。[问卷](people.txt)、[总闸](verdict.txt)和[独立检查](consistency.txt)当时均缺输入，不是最终审计。带完整表的独立检出另列结果。
