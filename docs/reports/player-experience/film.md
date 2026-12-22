# 新旧画面对照与有声实机

Chromium 156 软件渲染，模拟触摸与键盘，页面离线路由。旧件 2b9e511，候选 2ce317c。每条 MP4 都从封面到返厅，保留输入、原始画面时间和 Web Audio 总线输出。浏览器录屏并非实体拍摄。按原时序对齐音频，输出为 20 fps，画面稀疏处保持上一帧。没有插入宣传图或倍速。视频帧数不能作为游戏帧率。因画面采集和编码负载，耗时只用于定位，不计入响应预算。

## 连续操作

单位为片内秒，前后分别从实际事件定位。出发为打开清单，射击标记在松开开火后。旧版从常驻入口打开爆破，新版由创意工坊进入。

|尺寸|视频|基地|仓库|指南|爆破|出发|进入对局|射击|返厅|
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
|1920x1080|[改前](film/before-1920x1080.mp4) · [事件](film/before-1920x1080-map.json)|12.18|49.63|57.66|68.95|88.68|95.65|97.66|108.21|
|1920x1080|[候选](film/after-1920x1080.mp4) · [事件](film/after-1920x1080-map.json)|5.84|24.69|28.63|32.30|36.08|43.53|45.48|55.09|
|844x390|[改前](film/before-844x390.mp4) · [事件](film/before-844x390-map.json)|8.72|26.80|33.30|38.64|50.31|55.81|57.71|64.06|
|844x390|[候选](film/after-844x390.mp4) · [事件](film/after-844x390-map.json)|5.61|16.64|19.45|22.48|25.48|32.23|34.59|41.21|
|568x320|[改前](film/before-568x320.mp4) · [事件](film/before-568x320-map.json)|8.39|19.32|23.08|27.01|35.90|40.56|42.36|47.16|
|568x320|[候选](film/after-568x320.mp4) · [事件](film/after-568x320-map.json)|5.30|13.51|16.31|18.62|21.67|27.53|29.43|34.05|
|320x568|[改前](film/before-320x568.mp4) · [事件](film/before-320x568-map.json)|6.67|16.40|19.54|22.37|29.99|34.23|36.06|40.78|
|320x568|[候选](film/after-320x568.mp4) · [事件](film/after-320x568-map.json)|5.06|12.55|15.05|17.59|20.13|25.37|27.14|31.45|

[解码与指纹](media.csv) · [全部命令](film/commands) · [运行状态](film/status) · [静音警告](control/warnings/)

## 同尺寸同场景

每侧使用固定时钟、匿名档、相同流畅档和低动态偏好，实机截取，不用原型。

### 1920x1080

|页面|2b9e511|2ce317c|
|---|---|---|
|竞技大厅|![旧版竞技大厅](before/views/1920-team.jpg)|![候选竞技大厅](views/1920-team.jpg)|
|出发清单|![旧版出发清单](before/views/1920-raid.jpg)|![候选出发清单](views/1920-raid.jpg)|
|仓库|![旧版仓库](before/views/1920-store.jpg)|![候选仓库](views/1920-store.jpg)|
|指南|![旧版指南](before/views/1920-guide.jpg)|![候选指南](views/1920-guide.jpg)|
|爆破|![旧版爆破](before/views/1920-defuse.jpg)|![候选爆破](views/1920-defuse.jpg)|

### 844x390

|页面|2b9e511|2ce317c|
|---|---|---|
|竞技大厅|![旧版竞技大厅](before/views/844-team.jpg)|![候选竞技大厅](views/844-team.jpg)|
|出发清单|![旧版出发清单](before/views/844-raid.jpg)|![候选出发清单](views/844-raid.jpg)|
|仓库|![旧版仓库](before/views/844-store.jpg)|![候选仓库](views/844-store.jpg)|
|指南|![旧版指南](before/views/844-guide.jpg)|![候选指南](views/844-guide.jpg)|
|爆破|![旧版爆破](before/views/844-defuse.jpg)|![候选爆破](views/844-defuse.jpg)|

### 568x320

|页面|2b9e511|2ce317c|
|---|---|---|
|竞技大厅|![旧版竞技大厅](before/views/568-team.jpg)|![候选竞技大厅](views/568-team.jpg)|
|出发清单|![旧版出发清单](before/views/568-raid.jpg)|![候选出发清单](views/568-raid.jpg)|
|仓库|![旧版仓库](before/views/568-store.jpg)|![候选仓库](views/568-store.jpg)|
|指南|![旧版指南](before/views/568-guide.jpg)|![候选指南](views/568-guide.jpg)|
|爆破|![旧版爆破](before/views/568-defuse.jpg)|![候选爆破](views/568-defuse.jpg)|

### 320x568

|页面|2b9e511|2ce317c|
|---|---|---|
|竞技大厅|![旧版竞技大厅](before/views/320-team.jpg)|![候选竞技大厅](views/320-team.jpg)|
|出发清单|![旧版出发清单](before/views/320-raid.jpg)|![候选出发清单](views/320-raid.jpg)|
|仓库|![旧版仓库](before/views/320-store.jpg)|![候选仓库](views/320-store.jpg)|
|指南|![旧版指南](before/views/320-guide.jpg)|![候选指南](views/320-guide.jpg)|
|爆破|![旧版爆破](before/views/320-defuse.jpg)|![候选爆破](views/320-defuse.jpg)|
