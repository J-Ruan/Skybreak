# Beta 1.5 交接

[报告](REPORT.md) · [性能预算及逐轮原始数据](PERF.md) · [逐项清单](checklist.csv) · [双档审片](VISUAL.md) · [完整游戏](../Skybreak.html)

## 接手顺序

1. 从 skybreak-beta-1-5-review 评审分支最新提交创建工作分支，先确认 5b856f8 是祖先，保留之后的资料和修正。main 用于交接资料。ac77596 是 Beta 1 评审提交，08654d3 是测试 9 性能锚点。请保留完整历史，旧套件及性能对照需要从 Git 读取发布包。
2. 在新副本进入 vector，按下方命令核验，再查看本轮未达预算项。旧测试可能回写早期证据，所有回归与采集都应使用独立副本和新输出路径。历史验证器会先检查自己的发布哈希，不要用新版清单覆盖它。
3. 本轮到评审为止。下一步先补硬件、真实触屏、双击本地文件和性能风险。通过后再规划 Beta 2 枪械、人物。未启动联网。若要调整实际开口、掩体或更换碰撞尺寸，需单开地图与玩法评审。

```sh
git merge-base --is-ancestor 5b856f8 HEAD
cd vector
python beta15/verify.py --package
python build.py
sha256sum -c beta15/SHA256SUMS
python beta15/verify.py --package
python beta15/verify.py --out ../fresh-core core
python beta15/verify.py --out ../fresh-time timing
python beta15/stats.py ../fresh-time/perf_b15.log
python test_file9.py --local
```

需要 Python 3、FFmpeg 的 libwebp 与 libx264、ffprobe、Playwright、系统 Chromium 和 Pillow。游戏本身只需 WebGL2 浏览器。单脚本复查可运行 `python beta15/verify.py --out ../single reflection_b15 floor_b15 stream_b15`。整套默认串行，性能测试独占机器，避免并发重渲染干扰尾延迟。脚本退出 0 仅说明采集和断言成功，性能判定另看 stats.py。

## 改动入口和易错点

- [engine.js](../engine.js) 每帧只向 [surfaces.js](../surfaces.js) 传当前活动场景。换图时灯光和天空会迁移。反射、投影均需用当前场景。离屏目标切换必须保留原 cube face、mip、覆盖材质、天空及读取者先前的可见性。高档 12 需检查 draw 后 GL 错误和实际渲染的 scene。错误 JPEG 仍可正常导出。
- [islands9.js](../islands9.js) 从 hut 登记房屋用途和中心。[neighborhood.js](../neighborhood.js) 按墙轴切开原地表，区间内独立顶点携带常量 room15。[radiance.js](../radiance.js) 处理木板、地砖、水泥与雨膜。增加旋转房屋或不规则轮廓时需扩展分区，不能直接套用目前的轴对齐 16 × 12 米内区。层高、射线与走板由旧规则决定。
- 装饰用 portRand。本轮发现只让分布确定仍不足以保持战斗回放。Three r160 的 UUID 也会调用 Math.random。[build.py](../build.py) 仅为 Three 建立局部 Math，sceneryObjects 对新建饰物的同步构造临时使用独立序列，结束后恢复。避免包裹异步函数、生成 AI 或产生掉落的代码。保留 [随机序列检查](../test_stream_b15.py) 和原版剧情实走。新增材质要接入 own/close、检查 WebGLProgram 数和离场回收，别只看场景子节点。
- [districts.js](../districts.js)、[world.js](../world.js) 与 [fleet.js](../fleet.js) 将港区构件合入既有批次。木箱字模依附可破坏网格。楼梯井孔位与原通道一致。变更布局时要同步检查地表开孔、可破坏物和寻路。重点看 04 灯下暗面、13 卷门内阀门、地下维修和 C 撤离。
- [effects.js](../effects.js) 用单条动态线段缓冲显示轮胎飞溅，受速度、湿度与顶棚约束。[climate.js](../climate.js) 只改显示和离场清理。雨线需检查上下两层和室外对照。保留原听觉、制动、视距、档案协议与任务结算。

## 证据和复测

[同机位脚本](qa/) 需显式指定 `--before beta15/before`。运行 `python beta15/check_media.py` 可在隔离副本重建滑杆包并检查视频帧数。录制建议逐场启动新页面，用 `python beta15/record.py --route town` 验证模拟路线，再用 `python beta15/record.py town` 在副本重录。录像时钟不代表设备帧率。

在实体机上至少复核独显和核显、Android 与 iOS 的实际画布尺寸、切档后 AA、温升、掉帧时间及内存。特别留意桥头高速横转、湿面高光、近岸远景交界、背街百叶和枪口遮挡。保存新日志和帧图，不要把 SwiftShader 时长直接换算成玩家 FPS。若成本过高，先复查离屏重复提交、材质分支和不可见像素，不应缩短战术视距或减少实体。

## 群岛成本回归

版本 4825803 的流畅离机在全图实例合批时将视锥外物体一并提交。最终版在 atlas9.draw 中按主相机筛选，海峡启用镜像时恢复全集。compactLandscape 对每批保存原矩阵、颜色、已提交索引并复用数组。变动实例上界时更新球半径，并运行 test_culling_b15.py。若后续把这些物件加入其他投影层，需同时考虑投影相机可见性。房间小件依相机距离分级，核对望远镜缩放、门口近景与滞回区间。

## 仍需解决的预算项

高档优先复测港区对测试 9 的 +16.70% 和暴雨室内对 Beta 1 的 +10.84%。两个中位值分别高于建议上限 1.70 和 0.84 个百分点。桥面高档实时镜像的中位增量为 +30.47%，应保留海峡反射并单独优化倒影视锥与分辨率。建议对照 PERF.md 的相同条件复拍、复测，不将未验证的手机与硬件成本预设为达标。
