# 新旧画面对照与有声实机

Chromium 156 软件渲染，模拟触摸与键盘，页面离线路由。旧件 2ce317c，候选 11b3e82。每条 MP4 都从封面到返厅，保留输入、原始画面时间和 Web Audio 总线输出。浏览器录屏并非实体拍摄。按原时序对齐音频，输出为 20 fps，画面稀疏处保持上一帧。没有插入宣传图或倍速。视频帧数不能作为游戏帧率。因画面采集和编码负载，耗时只用于定位，不计入响应预算。

## 连续操作

单位为片内秒，前后分别从实际事件定位。出发为打开清单，射击标记在松开开火后。两版均经创意工坊进入爆破。

|尺寸|视频|基地|仓库|指南|爆破|出发|进入对局|射击|返厅|
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
|1920x1080|[改前](film/before-1920x1080.mp4) · [事件](film/before-1920x1080-map.json)|10.27|34.89|39.47|46.09|50.34|58.56|61.04|72.90|
|1920x1080|[候选](film/after-1920x1080.mp4) · [事件](film/after-1920x1080-map.json)|7.98|17.81|20.71|23.35|26.09|35.19|37.59|48.72|
|844x390|[改前](film/before-844x390.mp4) · [事件](film/before-844x390-map.json)|6.06|34.54|41.45|48.60|57.67|72.25|74.91|89.56|
|844x390|[候选](film/after-844x390.mp4) · [事件](film/after-844x390-map.json)|8.11|16.66|19.08|21.33|23.52|33.62|35.70|42.45|
|568x320|[改前](film/before-568x320.mp4) · [事件](film/before-568x320-map.json)|5.53|16.19|20.52|23.63|26.75|32.97|34.84|39.96|
|568x320|[候选](film/after-568x320.mp4) · [事件](film/after-568x320-map.json)|6.64|11.34|13.27|15.26|16.96|23.70|25.57|30.60|
|320x568|[改前](film/before-320x568.mp4) · [事件](film/before-320x568-map.json)|5.46|14.48|17.04|19.53|22.60|28.08|29.86|34.64|
|320x568|[候选](film/after-320x568.mp4) · [事件](film/after-320x568-map.json)|6.54|13.96|16.08|18.51|20.47|25.95|28.05|33.22|

[解码与指纹](media.csv) · [全部命令](film/commands) · [运行状态](film/status) · [静音警告](control/warnings/)

## 同尺寸同场景

每侧使用固定时钟、匿名档、相同流畅档和低动态偏好，实机截取，不用原型。

### 1920x1080

|页面|2ce317c|11b3e82|
|---|---|---|
|竞技大厅|![旧版竞技大厅](before/views/1920-team.jpg)|![候选竞技大厅](views/1920-team.jpg)|
|出发清单|![旧版出发清单](before/views/1920-raid.jpg)|![候选出发清单](views/1920-raid.jpg)|
|仓库|![旧版仓库](before/views/1920-store.jpg)|![候选仓库](views/1920-store.jpg)|
|指南|![旧版指南](before/views/1920-guide.jpg)|![候选指南](views/1920-guide.jpg)|
|爆破|![旧版爆破](before/views/1920-defuse.jpg)|![候选爆破](views/1920-defuse.jpg)|

### 844x390

|页面|2ce317c|11b3e82|
|---|---|---|
|竞技大厅|![旧版竞技大厅](before/views/844-team.jpg)|![候选竞技大厅](views/844-team.jpg)|
|出发清单|![旧版出发清单](before/views/844-raid.jpg)|![候选出发清单](views/844-raid.jpg)|
|仓库|![旧版仓库](before/views/844-store.jpg)|![候选仓库](views/844-store.jpg)|
|指南|![旧版指南](before/views/844-guide.jpg)|![候选指南](views/844-guide.jpg)|
|爆破|![旧版爆破](before/views/844-defuse.jpg)|![候选爆破](views/844-defuse.jpg)|

### 568x320

|页面|2ce317c|11b3e82|
|---|---|---|
|竞技大厅|![旧版竞技大厅](before/views/568-team.jpg)|![候选竞技大厅](views/568-team.jpg)|
|出发清单|![旧版出发清单](before/views/568-raid.jpg)|![候选出发清单](views/568-raid.jpg)|
|仓库|![旧版仓库](before/views/568-store.jpg)|![候选仓库](views/568-store.jpg)|
|指南|![旧版指南](before/views/568-guide.jpg)|![候选指南](views/568-guide.jpg)|
|爆破|![旧版爆破](before/views/568-defuse.jpg)|![候选爆破](views/568-defuse.jpg)|

### 320x568

|页面|2ce317c|11b3e82|
|---|---|---|
|竞技大厅|![旧版竞技大厅](before/views/320-team.jpg)|![候选竞技大厅](views/320-team.jpg)|
|出发清单|![旧版出发清单](before/views/320-raid.jpg)|![候选出发清单](views/320-raid.jpg)|
|仓库|![旧版仓库](before/views/320-store.jpg)|![候选仓库](views/320-store.jpg)|
|指南|![旧版指南](before/views/320-guide.jpg)|![候选指南](views/320-guide.jpg)|
|爆破|![旧版爆破](before/views/320-defuse.jpg)|![候选爆破](views/320-defuse.jpg)|
