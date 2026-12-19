# 双手、枪械与逐帧画面

[返回报告](REPORT.md) · [下载离线审片页](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/fin/review.zip) · [连续双画面对照](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/fin/media/reload.mp4)

## 手套与动作

- 用从腕部到指根的连续掌壳替换分离的掌垫。虎口、拇指指腹、四指长度、指节护块、护腕与走线分别建模。拇指向外展开，四指围绕各自指根弯曲。指垫、缝线和法线跟随指节，皮面与橡胶护垫共用原枪械材质系统。
- 抬手时先让出机匣和瞄具空间，握紧时在弹匣局部坐标系内跟随移动件的角度与装配比例。P90 从上方取匣，AKM 等跟随弹匣弧度，机枪和 AA12 转腕托底。机枪开盖和引导弹链时，肘部向供弹侧外让。M24 的右手随拉栓抬腕，切换与换弹过程中食指离开扳机。
- 动作层读取枪械状态。存弹、扣弹、入匣、待上膛、续接、投射物与命中继续由原系统处理。几何和材质只在建模阶段分配，改变指姿时更新已有顶点和法线。新增细节沿用美术随机流，避免移动原战斗随机序列。

## 弹匣相交检查

[测量脚本](contact.py) · [旧版数据](logs/before-contact.json) · [修订数据](logs/after-contact.json)

通过实际靶场装备路径选择枪械。默认与可用扩容配置各测空仓、非空仓两条换弹曲线，归一化进度从 0 到 1 每次增加 0.0025。每条 401 个姿势，共 52 条。每帧把左手、指节、拇指与衣袖的顶点变换到当帧弹匣空间，用曲线挤出体、长方体或圆柱近似弹匣主体。下表列出至少一个顶点进入主体的姿势数，正深度表示进入内部。单位为武器模型局部坐标，与世界米制无换算关系。

网格测量覆盖主体内陷。未对每个倒角、铆钉、弹链、附件、换弹路径采样点之间的连续时间或相邻手指执行全三角形求交。旧版与新版网格顶点数不同，不将顶点数当作故障率。原始 JSON 键依次为枪号、扩容开关、空仓开关。每行记录进度百分数和四个节点的最大有符号深度、超过 0.001 的顶点数。下表相交判据采用更严格的正深度。

| 枪械 | 姿势数 | 旧版相交 | 修订相交 | 旧最大深度 | 修订最大深度 | 对照 |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| P90 | 1604 | 1040 | 0 | 0.041000 | -0.001348 | [原姿势](../beta2/media/gallery/00-empty.jpg) · [新姿势](media/gallery/00-empty.jpg) · [上膛](media/gallery/00-rack.jpg) |
| AUG | 1604 | 810 | 0 | 0.022587 | -0.003197 | [原姿势](../beta2/media/gallery/01-empty.jpg) · [新姿势](media/gallery/01-empty.jpg) · [上膛](media/gallery/01-rack.jpg) |
| AKM | 1604 | 844 | 0 | 0.049022 | -0.001473 | [原姿势](../beta2/media/gallery/02-empty.jpg) · [新姿势](media/gallery/02-empty.jpg) · [上膛](media/gallery/02-rack.jpg) |
| SCAR-L | 1604 | 842 | 0 | 0.045022 | -0.001975 | [原姿势](../beta2/media/gallery/03-empty.jpg) · [新姿势](media/gallery/03-empty.jpg) · [上膛](media/gallery/03-rack.jpg) |
| M249 | 802 | 555 | 0 | 0.128405 | -0.001885 | [原姿势](../beta2/media/gallery/04-empty.jpg) · [新姿势](media/gallery/04-empty.jpg) · [上膛](media/gallery/04-rack.jpg) |
| ARX | 1604 | 842 | 0 | 0.045022 | -0.000420 | [原姿势](../beta2/media/gallery/05-empty.jpg) · [新姿势](media/gallery/05-empty.jpg) · [上膛](media/gallery/05-rack.jpg) |
| ACE32 | 1604 | 838 | 0 | 0.045022 | -0.001246 | [原姿势](../beta2/media/gallery/06-empty.jpg) · [新姿势](media/gallery/06-empty.jpg) · [上膛](media/gallery/06-rack.jpg) |
| AA12 | 1604 | 1023 | 0 | 0.084216 | -0.002397 | [原姿势](../beta2/media/gallery/07-empty.jpg) · [新姿势](media/gallery/07-empty.jpg) · [上膛](media/gallery/07-rack.jpg) |
| Uzi | 1604 | 807 | 0 | 0.028219 | -0.005192 | [原姿势](../beta2/media/gallery/08-empty.jpg) · [新姿势](media/gallery/08-empty.jpg) · [上膛](media/gallery/08-rack.jpg) |
| AMR | 1604 | 844 | 0 | 0.041921 | -0.004132 | [原姿势](../beta2/media/gallery/09-empty.jpg) · [新姿势](media/gallery/09-empty.jpg) · [上膛](media/gallery/09-rack.jpg) |
| M24 | 1604 | 840 | 0 | 0.035130 | -0.002654 | [原姿势](../beta2/media/gallery/10-empty.jpg) · [新姿势](media/gallery/10-empty.jpg) · [上膛](media/gallery/10-rack.jpg) |
| M338 | 802 | 547 | 0 | 0.135957 | -0.000501 | [原姿势](../beta2/media/gallery/11-empty.jpg) · [新姿势](media/gallery/11-empty.jpg) · [上膛](media/gallery/11-rack.jpg) |
| PKM | 802 | 406 | 0 | 0.138773 | -0.001897 | [原姿势](../beta2/media/gallery/12-empty.jpg) · [新姿势](media/gallery/12-empty.jpg) · [上膛](media/gallery/12-rack.jpg) |
| MG3 | 802 | 567 | 0 | 0.127966 | -0.000572 | [原姿势](../beta2/media/gallery/13-empty.jpg) · [新姿势](media/gallery/13-empty.jpg) · [上膛](media/gallery/13-rack.jpg) |
| K9 | 1604 | 828 | 0 | 0.019989 | -0.004060 | [原姿势](../beta2/media/gallery/14-empty.jpg) · [新姿势](media/gallery/14-empty.jpg) · [上膛](media/gallery/14-rack.jpg) |

## 扳机手补测

[独立测量](trigger.py) · [101 个姿势](logs/trigger.log)

用 AKM 在五把步枪共用的主握把截面上补测右手。对照体取握把侧面轮廓的内半空间交集，不含倒角、护圈与扳机。每次重放取 101 个空仓姿势。右手顶点最大有符号深度从 +0.045322 变为 −0.002673，测试中未进入该内部体。其余独立握把没有用此模板外推。

## 同机位样枪

两版均重新建立上下文并在准备渲染器前设置画质。前后各 24 个高画质与 24 个流畅档定点姿势。每组包括腰射、瞄准、非空仓、取匣、入匣、上膛。下表展示部分高画质帧。可在离线审片页切换其余姿势。

| 动作 | Beta 2 首次评审 | 本次修订 |
| --- | --- | --- |
| AKM 取匣 | ![旧版](media/before-high/02-dry-out.jpg) | ![修订](media/after-high/02-dry-out.jpg) |
| AKM 复位 | ![旧版](media/before-high/02-dry-seat.jpg) | ![修订](media/after-high/02-dry-seat.jpg) |
| AKM 上膛 | ![旧版](media/before-high/02-dry-end.jpg) | ![修订](media/after-high/02-dry-end.jpg) |
| P90 取匣 | ![旧版](media/before-high/00-dry-out.jpg) | ![修订](media/after-high/00-dry-out.jpg) |
| P90 复位 | ![旧版](media/before-high/00-dry-seat.jpg) | ![修订](media/after-high/00-dry-seat.jpg) |
| P90 上膛 | ![旧版](media/before-high/00-dry-end.jpg) | ![修订](media/after-high/00-dry-end.jpg) |
| M249 取匣 | ![旧版](media/before-high/04-dry-out.jpg) | ![修订](media/after-high/04-dry-out.jpg) |
| M249 复位 | ![旧版](media/before-high/04-dry-seat.jpg) | ![修订](media/after-high/04-dry-seat.jpg) |
| M249 上膛 | ![旧版](media/before-high/04-dry-end.jpg) | ![修订](media/after-high/04-dry-end.jpg) |
| M24 取匣 | ![旧版](media/before-high/10-dry-out.jpg) | ![修订](media/after-high/10-dry-out.jpg) |
| M24 复位 | ![旧版](media/before-high/10-dry-seat.jpg) | ![修订](media/after-high/10-dry-seat.jpg) |
| M24 上膛 | ![旧版](media/before-high/10-dry-end.jpg) | ![修订](media/after-high/10-dry-end.jpg) |

[高画质旧](media/before-high) · [高画质新](media/after-high) · [流畅旧](media/before-low) · [流畅新](media/after-low) · [全部 225 张新姿势](media/gallery)

## 连续实录

四段新片由游戏键鼠输入连续驱动，保留射击、瞄准、空仓和非空仓、切枪中断及续接。使用原 Web Audio 事件，以 10 毫秒固定步长更新，每 5 步采一帧游戏画布与 HUD。左侧采用首次评审归档的对应原片，右侧为本次新录，音轨为右侧。生成横排对照前逐项核对两边的帧状态和声音事件。横排只用于同时审片，帧率不能当作设备性能。下方各新片可单独下载。

- AKM　[旧片](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/beta2/media/film/02.mp4) · [新片](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/fin/media/film/02.mp4) · [帧和事件](media/film/02.json)
- P90　[旧片](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/beta2/media/film/00.mp4) · [新片](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/fin/media/film/00.mp4) · [帧和事件](media/film/00.json)
- M249　[旧片](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/beta2/media/film/04.mp4) · [新片](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/fin/media/film/04.mp4) · [帧和事件](media/film/04.json)
- M24　[旧片](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/beta2/media/film/10.mp4) · [新片](https://github.com/J-Ruan/test1/raw/refs/heads/skybreak-beta-2-review/vector/fin/media/film/10.mp4) · [帧和事件](media/film/10.json)
