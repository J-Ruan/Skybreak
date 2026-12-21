# 仓库节点持有者

阶段包 d39dfcd 的首次 60 轮往返，仓库、指南和工坊各记录一次弱引用。末次回收后仍可访问 60 个对象，DOM 节点计数从 1,171 增至 15,867。对 2ce317c 用相同驱动做单变量排查。

1. [原写法](owners/rounds.json)重复四次。为三类页面的根节点记分类，堆快照只在内存中做非弱边最短路径遍历。4 个仍持有的对象均是 depot，直接上级均为 (Global handles)。未发现指南或工坊对象。只看此路径无法区分应用或外部持有者。
2. 在仓库可见性检查后，对 wait_for_selector 的返回值调用 dispose()，其余输入、检查点、游戏和浏览器一致。[第二批](dispose/rounds.json)四轮后可达数 0，标记存活数 0，12 个弱引用均已失效。没有移除游戏对象或修改游戏回收策略。该现象符合 Playwright 页面上下文仍持有 ElementHandle 的解释。不能外推到所有浏览器内存。
3. 复现旧驱动用 python tests/experience_owners.py 新目录 --retain，复核改进用 python tests/experience_owners.py 另一目录。原始命令记录中第一次未带 --retain，当时尚未加入释放和此开关。对照只用于持有分析，不作时延评估。完整 60 轮使用显式释放版 tests/experience_return.py。堆快照不落盘。
