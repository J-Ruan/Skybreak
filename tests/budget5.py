"""Validate paired frames against actual release bytes. Order each pair by version, never by speed."""
from pathlib import Path
from statistics import median
import json,hashlib,sys
base,game,archives=map(Path,sys.argv[1:4])
expected=[hashlib.sha256(p.read_bytes()).hexdigest() for p in (base,game)]
print('# 同机帧耗与包体\n')
print('基线和候选 SHA-256 分别为','、'.join(expected),'。两份 HTML 大小分别为',base.stat().st_size,'与',game.stat().st_size,'字节。')
print('每次在隔离浏览器中执行 30 帧预热和 120 帧有效采样。每帧模拟三个 10 ms 步，绘制后同步读回像素。总时长中位数和第 114 个顺序统计量作为 P95，均以毫秒计。相对增幅超过 5% 或 10% 时补两对，十人开局固定三对。本轮另对曾经超限的爆破、群岛和港区多层固定三对。三对取各自相对增幅中位。\n')
print('主矩阵的 CPU 设置、默认调度下的补充爆破测试和适用范围见[复核说明](STREAM.md)。\n')
print('|场景|对数|中位增幅|P95 增幅|结论|\n|---|---|---|---|---|')
detail=[];meta=None
for mode,name in zip(['range','team','defuse','royale','opening','town','bridge','raid'],['靶场','团队','爆破','32 人群岛','十人开局','32 人穿楼','驾车过桥','港区多层']):
 ratios=[]
 for f in sorted(archives.glob(mode+'-*.json')):
  x=json.loads(f.read_text())
  if set(x)!={'before','after'}:continue
  a,b=x['before'],x['after']
  for key in ['quality','width','height','players','browser','renderer','guards','spawn','clock']:
   assert a[key]==b[key],(mode,key,a[key],b[key])
  for v,w in zip(a['start'] or [],b['start'] or []):
   assert v[:2]==w[:2] and v[3]==w[3]
   if v[2]!=w[2]:
    assert mode in ['town','bridge','royale'] and v[0]==31 and v[2]==[234,0,72] and w[2]==[232,0,70]
  meta=b
  for j,v in enumerate([a,b]):
   assert v['html']==expected[j] and len(v['rows'])==150
   rows=v['rows'][30:];ordered=sorted(t[0] for t in rows)
   assert v['median']==median(ordered) and v['p95']==ordered[113] and v['worst']==ordered[-1]
   title='新' if j else '旧'
   detail.append(f"|[{name} {f.stem[-1]}](cost/{f.name})|{title}|{v['median']:.2f}|{v['p95']:.2f}|{v['worst']:.1f}|{v['sim']:.2f} / {v['render']:.2f}|{v['ai']:.3f} / {v['pathPeak']}|{median(r[3] for r in rows):g} / {v['peaks'][0]}|{v['triangles']}|{v['peaks'][2]} / {v['peaks'][3]}|{v['peaks'][10]/1048576:.1f}|{v['buildTime']:.0f} / {v['startTime']:.0f}|")
  ratios.append([100*(b[k]/a[k]-1) for k in ['median','p95']])
 if not ratios:print(f'|{name}|0|—|—|待测|');continue
 x,y=map(median,zip(*ratios))
 more=mode in ('opening','raid','royale','defuse') or ratios[0][0]>5 or ratios[0][1]>10
 flag='待复测' if more and len(ratios)<3 else '超预算' if x>5 or y>10 else '通过'
 print(f'|{name}|{len(ratios)}|{x:+.2f}%|{y:+.2f}%|{flag}|')
if meta:
 print('\n',meta['browser'],meta['renderer'],meta['quality'],meta['width'],'×',meta['height'],'。软件 WebGL，仅作同机相对比较。\n')
print('场景以 tests/cost4.py 的同步方法为基础。群岛在地面公共道路设置 32 人，避免使用已变化的空降点。同一组期望落点交给各版导航求最近可走位置，唯一不同的是 31 号从 (234,72) 移至 (232,70)。玩家机位和其余 30 名对手相同。穿楼打开同一扇门再向前，过桥用真实车体入座，港区在指挥中心二层 (5,4,−106) 与 8 名守卫同场，固定方向射击 50 发，不以命中数判断成绩。人员、原画质档位和时间步长保持。无独显或实体手机数据。\n')
print('|场景|包|中位|P95|最慢|模拟 / 渲染中位|AI 均值 / 寻路峰值|绘制中位 / 峰值|三角峰值|几何 / 纹理峰值|堆峰值 MiB|准备 / 开局 ms|\n|---|---|---|---|---|---|---|---|---|---|---|---|')
print('\n'.join(detail))
print('\n准备为进入后初始化与资源准备，开局为 resetGame 用时。堆是浏览器公开估值。渲染列包括等待 GPU 读回的耗时。AI 计时只包裹群岛与爆破思考及团队思考，港区计入模拟。单人场景的存活列为默认 1，港区守卫数另见 guards。每个 JSON 的 rows 依次记录总耗时、AI 时间、寻路次数、绘制、效果数、几何、纹理、程序、发数、在途弹、伤害或命中、AI 发射计数、存活、堆字节、位置、朝向、模拟、渲染和三角数。')
print('\n## 复测与限制\n')
print('[原始顺序](cost/order.txt)。序号 0 和 2 为旧件先跑，1 为候选先跑。以下给出逐对相对增幅。单对结果受环境负载影响，不能据此推断稳定提速。\n')
print('|场景|序号|中位增幅|P95 增幅|首对触发复测|\n|---|---|---|---|---|')
for f in sorted(archives.glob('*.json')):
 d=json.loads(f.read_text())
 if 'before' not in d or 'after' not in d:continue
 a,b=d['before'],d['after']
 x,y=[100*(b[k]/a[k]-1) for k in ['median','p95']]
 name,i=f.stem.split('-')
 why='固定三对' if name in ('opening','raid','royale','defuse') else ('是' if (x>5 or y>10) else '否')
 print(f"|{name}|{i}|{x:+.2f}%|{y:+.2f}%|{why if i=='0' else '—'}|")
print('\n过桥场景下两版车辆均从 x=146 沿 z=109.71 到 x=187.65。定长测试只覆盖上桥至桥中。晴雨完整回程和弃车路线见 [路线实测](MAP.md)，寻路及机位对照见 [专项复核](REPAIR.md)。设备体验需要另测。')
