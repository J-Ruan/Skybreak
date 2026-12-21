"""Decode each actual track and check capture clocks. Write derived records outside film/."""
from pathlib import Path
import subprocess as sp,hashlib,json,csv,sys,math,array
R=Path('docs/reports/player-experience')
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
def read(f):return json.loads(f.read_bytes())
P=Path(sys.argv[1])
game=sys.argv[2]
def dist(g):return hashlib.sha256(sp.check_output(['git','show',g+':dist/Skybreak.html'])).hexdigest()
lines=['# 新旧画面对照与有声实机','','Chromium 156 软件渲染，模拟触摸与键盘，页面离线路由。旧件 2b9e511，候选 '+game[:7]+'。每条 MP4 都从封面到返厅，保留输入、原始画面时间和 Web Audio 总线输出。浏览器录屏并非实体拍摄。按原时序对齐音频，输出为 20 fps，画面稀疏处保持上一帧。没有插入宣传图或倍速。视频帧数不能作为游戏帧率。因画面采集和编码负载，耗时只用于定位，不计入响应预算。','',
'## 连续操作','','单位为片内秒，前后分别从实际事件定位。出发为打开清单，射击标记在松开开火后。旧版从常驻入口打开爆破，新版由创意工坊进入。','',
'|尺寸|视频|基地|仓库|指南|爆破|出发|进入对局|射击|返厅|','|---|---|---:|---:|---:|---:|---:|---:|---:|---:|']
rows=[['录屏','文件SHA256','游戏SHA256','画面帧数','原始采样帧数','视频秒','音频秒','解码绝对峰值','对局片段绝对峰值','开火发数','浏览器报错']]
for size in ['1920x1080','844x390','568x320','320x568']:
 w,h=map(int,size.split('x'))
 for tag,rev in [('before','2b9e511'),('after',game)]:
  k=tag+'-'+size
  a=read(P/(k+'.json'));b=read(P/(k+'-map.json'));f=P/(k+'.mp4')
  assert a['html']==dist(rev) and a['viewport']==[w,h] and not a['errors']
  moments=dict(b['actions']);events=dict((r[0],r[1:])for r in a['actions'])
  assert all(math.isfinite(x) and x>=0 for x in moments.values())
  assert events['home'][1]=='menu' and events['combat'][1]=='play'
  assert events['shot'][5]>events['combat'][5]
  fmt=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(f)]))
  streams={q['codec_type']:q for q in fmt['streams']}
  v=streams['video'];audio=streams['audio']
  assert (v['width'],v['height'],audio['channels'])==(w,h,2)
  vt=float(v['duration']);at=float(audio['duration'])
  assert abs(vt-at)<.11 and abs(vt-b['duration'])<.11
  sp.run(['ffmpeg','-v','error','-xerror','-threads','2','-i',str(f),'-map','0:v','-f','null','-'],check=True)
  pcm=array.array('h',sp.check_output(['ffmpeg','-v','error','-xerror','-i',str(f),'-map','0:a','-ar','24000','-f','s16le','-']))
  peak=lambda data:max(abs(min(data)),abs(max(data)))
  start=int(moments['combat']*48000);end=int(moments['[data-do="pause"]']*48000)
  assert peak(pcm[start:end])>0 and len(pcm)>end
  rows.append([k,sha(f),a['html'],v['nb_frames'],len(a['frames']),vt,at,peak(pcm),peak(pcm[start:end]),events['shot'][5],len(a['errors'])])
  marks=[moments[x]for x in ['base','[data-base=store]','[data-do="guide"]','[data-do="mode-defuse"]','[data-do="start"]','combat','shot','home']]
  assert marks==sorted(marks) and marks[-1]<=vt+.11
  title='改前' if tag=='before' else '候选'
  lines.append('|'+size+'|['+title+'](film/'+f.name+') · [事件](film/'+k+'-map.json)|'+'|'.join('%.2f'%x for x in marks)+'|')
  print(k,'seconds',vt,'shot counter',events['shot'][5],'peak',rows[-1][-3],flush=True)
if len(sys.argv)>3 and sys.argv[3]=='--decode':sys.exit()
assert P==R/'film' and dist(game)==sha(Path('dist/Skybreak.html'))
lines+=['','[解码与指纹](media.csv) · [全部命令](film/commands) · [运行状态](film/status) · [静音警告](control/warnings/)','','## 同尺寸同场景','','每侧使用固定时钟、匿名档、相同流畅档和低动态偏好，实机截取，不用原型。','']
for size in ['1920x1080','844x390','568x320','320x568']:
 lines+=['### '+size,'','|页面|2b9e511|'+game[:7]+'|','|---|---|---|']
 for name,title in [('team','竞技大厅'),('raid','出发清单'),('store','仓库'),('guide','指南'),('defuse','爆破')]:
  file=size.split('x')[0]+'-'+name+'.jpg'
  assert all((R/folder/file).stat().st_size>0 for folder in ['before/views','views'])
  lines.append('|'+title+'|![旧版'+title+'](before/views/'+file+')|![候选'+title+'](views/'+file+')|')
 lines.append('')
with (R/'media.csv').open('x',encoding='utf-8-sig',newline='')as f:csv.writer(f,lineterminator='\n').writerows(rows)
with (R/'film.md').open('x')as f:f.write('\n'.join(lines))
