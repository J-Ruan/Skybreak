"""Produce an index from the game traces and the original synchronized frame clocks."""
from pathlib import Path
import hashlib,json,subprocess,re
from storm_origin import validate
R=Path('docs/reports/afterstorm')
A=R.parent/'afterstorm-32820bd3'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
game=sha(Path('dist/Skybreak.html'))
assert game=='bb20c5b3d65d99e6f8c0e16010c5abf053f1b533847e42b5cb2db1ae7752ca28'
def clock(t):return f'{int(t//60):02}:{t%60:05.2f}'
def load(p):return json.loads(p.read_bytes())
report=['# 风暴初霁 · 实机录像','','[七页对照器](compare.html)在仓库副本内打开，可比较三组参考和四个窗口。页面按钮是查看原帧的工具。以下录像取自离线 Chromium 的实际合成器，使用程序采集的操作和游戏输出总线。摄录及软件渲染有额外开销。时间按 AudioContext 校准并以 20 帧每秒封装，重复帧不代表新增渲染。表列时间对应动作记录，页面捕获可晚于按下。','','## 从封面到返厅','','沿统一路线进入基地、检视雷霆、旋转 P90、查看空仓、取消 P90 订单、购买急救包、查看实物及档案，预报由晴转雷暴，按 73 号练习开火再退出。交接包已附旧片，按原始路径引用。','','|分辨率|重构前|接手时|本版|按键与场景|校时时间线|原始合成帧|音轨峰值 dB|最长相邻采集间隔与位置|','|---|---|---|---|---|---|---:|---:|---|']
labels='基地 干员 军械库 仓库 市场 档案 出发 实战 返回'.split()
sets=['1920x1080','844x390','568x320','320x568']
rows=['|窗口|'+'|'.join(labels)+'|','|---|'+'---|'*9]
hashes=[]
for size in sets+['1280x720']:
 inspect=size=='1280x720'
 key=('inspect-' if inspect else 'after-')+size
 p=R/'film'
 if not (p/(key+'-volume.txt')).exists():continue
 d=load(p/(key+'.json'));m=load(p/(key+'-clock.json'))
 assert d['html']==game and len(d['frames'])==len(m['frames'])>20 and not d['errors']
 assert all(v['gl']==0 for v in d['views'].values()) and d['chunks']>1 and d['inputs']
 validate(d,inspect)
 v=p/(key+'.mp4')
 streams=json.loads(subprocess.check_output(['ffprobe','-v','error','-of','json','-show_streams',v]))['streams']
 assert [e['codec_name']for e in streams]==['h264','aac']
 assert all(abs(float(e['duration'])-m['duration'])<.12 for e in streams)
 assert [streams[0]['width'],streams[0]['height']]==d['viewport']
 peak=float(re.search(r'max_volume: ([-.0-9]+) dB',(p/(key+'-volume.txt')).read_text())[1])
 assert -80<peak<=0
 hashes.append(sha(v)+'  '+str(v.relative_to(R)))
 stamps=dict(m['actions'])
 gap,start=max((b-a,a)for a,b in zip(m['frames'],m['frames'][1:]))
 video=f'[{clock(m["duration"])}](film/{key}.mp4)'
 link=f'[原始记录](film/{key}.json) | [时钟](film/{key}-clock.json)'
 if inspect:
  extra=['','## 检视与配件试射','',video+' | '+link+'', '', '旋转干员、近看、复位、减动态、静音与恢复。三把枪均在工坊修改配件并进入训练场实际射击。每次从暂停回到工坊时，程序会自动恢复工坊页签，原始输入中保留三条非用户点击。','']
  for i,name in zip([0,4,10],['P90','M249','M24']):
   k='shoot'+str(i); shot=d['views'][k]
   extra.append(f'- [{name}](film/{key}/{k}.jpg)　{clock(stamps[k])}，实际发射 {shot["shots"]} 发，槽位 {shot["id"]}。')
  report+=['','## 截图与录像定位','']+rows+extra
 else:
  report.append(f'|{size}|[11b3e82](../{A.name}/film/before-{size}.mp4)|[32820bd3](../{A.name}/film/after-{size}.mp4)|{video}|{link}|{len(d["frames"])}|{peak}|{gap:.2f} 秒，{clock(start)}|')
  cols=[size]
  for n in range(1,10):
   k=f'{n:02}'
   assert (p/key/(k+'.jpg')).stat().st_size>1000
   cols.append(f'[{clock(stamps[k])}](film/{key}/{k}.jpg)')
  rows.append('|'+'|'.join(cols)+'|')
if len(hashes)<5:
 report+=['','## 已入库画面','']+rows+['','其余采集尚未列入本表。']
(R/'film.md').write_text('\n'.join(report)+'\n')
(R/'film/SHA256SUMS').write_text('\n'.join(hashes)+'\n')
print(len(hashes),'checked recordings')
