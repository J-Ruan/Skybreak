"""Derive displayed values from completed runs. Keep primary timing and instrumentation separate."""
import csv,json,hashlib
from pathlib import Path
from statistics import median
R=Path('docs/reports/player-experience')
sha=hashlib.sha256(Path('dist/Skybreak.html').read_bytes()).hexdigest()
def table(name):
 with (R/name).open(encoding='utf-8-sig',newline='')as stream:
  return list(csv.reader(stream))[1:]
def read(name):return json.loads((R/name).read_bytes())
def span(values):
 v=list(values);return f'{min(v):g} 至 {max(v):g}'
def ms(a,b):return a+' → '+b
def percent(v):return f'{float(v):+.4f}'
def per(a):return ' / '.join(map(percent,a[3:5]))
groups=table('final.csv')
pairs=table('analysis/pairs.csv')
failed=[r for r in groups if r[-1]=='失败']
ns=len(groups)
assert ns>=38 and len(pairs)==6*ns and groups==table('independent.csv')
check=read('analysis/recount.json')
assert len(check['failed'])==len(failed) and check['series']==6*ns
assert (R/'analysis/status').read_text().strip()=='recount '+str(int(bool(failed)))
g={tuple(r[:2]):r for r in groups}
out=['# 独占帧耗与原生响应','','受测游戏 2ce317c，HTML SHA-256 为 '+sha+'。Linux、Chromium 156、SwiftShader，固定 CPU 0–3，四核配额，无可读热传感器。软件渲染不代表独显或手机。环境、采集时间和命令在 [host](host.txt)、[times](times.txt)、[顺序](matrix/time)、[状态](status)及[各轮](matrix/status)。','','## 帧耗','','[原始 JSON](matrix/cost/) · [全批表](final.csv) · [同源交叉检查](independent.csv) · [独立重算](analysis/recount.txt) · [交接检查](gate-budget.txt) · [逐对绝对值](analysis/pairs.csv) · [尾部帧](analysis/tails.csv) · [最慢帧和集镇第 110 帧前后两帧](windows/neighbors.csv)。','',
 f'27 首批、11 固定确认、{ns-38} 额外确认，{ns*3} 对、{ns*6} 条不同序列，含预热共 {ns*900:,} 帧，计分 {ns*720:,} 帧。**{ns-len(failed)} 通过，{len(failed)} 失败**。同机 480×270、流畅、同步读回。每侧 30 帧预热、120 帧计分，三对按旧新、新旧、旧新。每对取第 60 与 61 个均值作 P50，第 114 个作 P95。取三对增幅各自中位数，以未舍入的 +5% 和 +10% 为上线。首批及各确认独立判定。','',
 '### 所有超线批','','|组|场景|P50 增幅 %|P95 增幅 %|','|---|---|---:|---:|']
for a in failed:out.append('|'+a[0]+'|'+a[1]+'|'+percent(a[3])+'|'+percent(a[4])+'|')
out+=['','### 原五项拆解','','原件为 2b9e511，原表来自[原件校准](before/gate.txt)。下表以正式采样记录为准。前后列单位 ms。每个场景列出所有三对，编号从 0 起。每侧最慢帧按总耗时及其中的模拟、绘制加同步等待定位。旧有 B4 群岛朝向分歧和其余场景首个差异位置另见[逐对表](analysis/pairs.csv)末列。','']
for group,scene,title,note in [
 ('b6-silent-extra','royale','B6 静音群岛确认','32 人落地可见集。拆分批次实验未同时改善中位和尾部，保留原粒度。整批视锥外先判断再跳过逐组计算，重入时恢复索引。反射、投影保留全量。'),
 ('switch','raid','同包港区雨战首批','持续雨声、遮挡路径及同帧发声竞争。回收声像及增益节点的隔离样本恶化尾部，没有采用。保留声部和声场刷新，复用射线临时向量，减少同值参数调度。雨量、音频时钟随原始帧保留。'),
 ('switch','town','同包集镇首批','追查开门与镜面提交。独立试验显示深度预绘在其他两景有负面效果，未采用。缩小索引脏区，保持原枪模保护距离和遮挡输入。'),
 ('switch-check','town','同包集镇确认','跟踪 110 帧路灯退出范围，d39dfcd 旧路径重新链接 6 个程序。改为保留灯槽并在范围外置零，独立对照链接 0，14 帧像素相同。另列正式样本的双侧 110 帧。'),
 ('switch-extra','opening','同包十人开局确认','保留人数、交火及音源，分阶段准备样本、首次 3D 资源及场景，减少重复 Web Audio 参数提交。启动、提交、同步读回及浏览器调度会共同影响结果。')]:
 a=g[group,scene]
 out+=['#### '+title+' · '+a[-1],'',f'{group}/{scene}，P50 / P95 增幅 {per(a)} %。'+note,'',
 '|对|P50|P95|旧侧最慢帧及总 / 模拟 / 绘制等待|新侧最慢帧及总 / 模拟 / 绘制等待|','|---|---|---|---|---|']
 for i in range(3):
  p,q=sorted([x for x in pairs if tuple(x[:2])==(group,scene) and int(x[2])==i],key=lambda x:x[3]=='after')
  def peak(r):return '#'+r[10]+'　'+' / '.join([r[9],r[11],r[12]])
  out.append(f'|{i}|{ms(p[7],q[7])}|{ms(p[8],q[8])}|{peak(p)}|{peak(q)}|')
 if scene=='town':
  values=[]
  for i in range(3):
   pair=read(f'matrix/cost/{group}/{scene}-{i}.json')
   values.append(ms(*[str(pair[tag]['rows'][110][0])for tag in ['before','after']]))
  out+=['','第 110 帧三对分别为 '+'、'.join(values)+' ms。']
 out.append('')
out+=['修订在 06b218a、d39dfcd、47c5258 等提交，见[单变量试验和拒用方案](diagnostic/)。[插桩统计](profiles/instrumented.csv)和[插桩尾帧](profiles/neighbors.csv)来自另开八侧，专门拆分图形提交、等待和声音更新，不并入正式计时。正式采样中长尾与声音的相关性不能证明因果。','','## 原生操作响应','','[相对 39487e0](native/394/table/paired.csv) · [相对 2b9e511](native/Skybreak/table/paired.csv) · [练习路径额外点击和焦点](windows/outfit.csv) · [新档免费](native/free/) · [额外线程跟踪](native/trace/)。','',
 '每个基准常规、快速各三对，共 24 次。新上下文，交替次序。以下为新减旧的差值，单位 ms，正值较慢。以输入事件、Web Audio 调用、第二个浏览器帧或驱动检测点为界，不能等同显示器出光或耳机发声。快速路径三进三出编辑器，战斗阶段两侧都按 P 后触控返厅。','','|基准|路径|原四项及其它三对均慢的阶段|差值 1 / 2 / 3|三对均慢|','|---|---|---|---|---|']
for base,name in [('394','39487e0'),('Skybreak','2b9e511')]:
 rows=table(f'native/{base}/table/paired.csv')
 assert len(rows)==20
 for path,key,*x in rows:
  quick=path.endswith('rapid')
  if x[-1]=='True' or (quick and key=='设置暖RAFms')or(not quick and key in ['进入至基地ms','设置至首声调用ms','设置冷RAFms']):
   out.append('|'+name+'|'+path.split('/')[-1]+'|'+key+'|'+' / '.join(x[:3])+'|'+('是' if x[-1]=='True'else '否')+'|')
out+=['','候选从准备到编号多点「练习局」和展开一次，完整步骤保留，不能把新增步骤当成相同输入框的单次绘制。跟踪和免费样本分开。']
for name in ['raf','rapid']:
 rows=[v for v in table('windows/outfit.csv') if v[0]=='Skybreak' and v[1]==name and v[2].startswith('after')]
 assert len(rows)==3 and all(v[8:10]==['1','1'] and v[-1]==sha for v in rows)
 out+=['',name+' 候选三次准备到清单检测 '+span(float(r[3])for r in rows)+' ms，到编号填写完毕 '+span(float(r[7])for r in rows)+' ms。准备和部署均各一次。']
with (R/'performance.md').open('x')as f:f.write('\n'.join(out).replace('为上线','为上限')+'\n')
