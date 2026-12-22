"""Check pinning, input, stage order, A/V duration, and actual decodability.
Generate links to the unretouched captures made in the same sessions.
"""
from pathlib import Path
import hashlib,csv,json,sys,array,subprocess as sp,math
R=Path('docs/reports/afterstorm')
P=R/'film'
game=sys.argv[1]
def sha(b):return hashlib.sha256(b).hexdigest()
def pin(g):return sha(sp.check_output(['git','show',g+':dist/Skybreak.html']))
def read(k):return json.loads((P/(k+'.json')).read_bytes())
old=pin('11b3e82')
new=pin(game)
assert new==sha(Path('dist/Skybreak.html').read_bytes())
sizes=['1920x1080','844x390','568x320','320x568']
sections=['基地','干员','军械库','仓库','市场','档案','出发']
concepts=['lobby','operator','armory','store','market','archive','raid']
title='|尺寸|连续原声|基地|干员|枪械|市场|入库|档案|雷暴|进入实战|开火后|返厅|'
lines=['# 从头盔到黑潮港','','在 Linux 的 Chromium 156、SwiftShader 和默认自动画质下，使用触控模拟和键盘。每段使用新档，输入、实际画面及 Web Audio 输出同次采集。浏览器录屏有采集开销。按观测到的音频时钟映射画面，以 20 fps 封装。画面稀疏处保持上一帧，不用视频帧率推断游戏性能。','','按时间顺序先取消枪械购买，再购药、核对库存，进入练习编号 73。时间单位为片内秒，记录标记在截图前，暂停与回厅之间走实际退出确认。天气菜单使用浏览器选择命令，单列非可信 input。其余操作核对浏览器分发记录。检视段试射返回时游戏自动恢复改装页，三次内部点击不计玩家输入。见[首次检查失败](film/origin-first.txt)、[事件](film/inspect-1280x720.json)和[来源核对](../../../tests/storm_origin.py)。','',title,'|---|---|'+'---:|'*10]
rows=[['录制','视频SHA256','游戏SHA256','视频帧','采集帧','视频秒','声音秒','解码绝对峰值','战斗段绝对峰值','射击数','页面异常','最大采样帧间隔秒','间隔开始秒']]
def verify(k,size,version):
 a=read(k);b=read(k+'-clock');f=P/(k+'.mp4')
 w,h=map(int,size.split('x'))
 assert a['html']==version and a['viewport']==[w,h] and not a['errors']
 assert len(a['frames'])==len(b['frames'])>20 and a['chunks']>1
 assert sorted(b['order'])==list(range(len(a['frames'])))
 from storm_origin import validate
 validate(a,k.startswith('inspect-'))
 moments=dict(b['actions'])
 assert all(math.isfinite(v) and v>=0 for v in moments.values())
 assert all(v['gl']==0 and (P/k/(key+'.jpg')).stat().st_size for key,v in a['views'].items())
 events={r[0]:r for r in a['actions']}
 assert events['home'][2]=='menu' and events['09'][2]=='menu'
 if k.startswith('inspect'):
  begin,end='fitted0','shoot10'
  shots=sum(a['views']['shoot'+str(i)]['shots'] for i in [0,4,10])
  assert shots>=3 and a['views']['quiet']['reduced'] and a['views']['mute']['mute']
 else:
  assert events['combat'][2]=='play' and a['views']['08']['actual']==73
  shots=events['08'][6]-events['combat'][6]
  assert shots>0
  begin,end='combat','08'
  marks=[moments[key] for key in '01 02 03 05 04 06 07 combat 08 09'.split()]
  assert marks==sorted(marks) and marks[-1]<b['duration']+.11
  label='改前' if k.startswith('before') else '候选'
  lines.append('|'+size+'|['+label+'](film/'+k+'.mp4) · [时钟](film/'+k+'-clock.json) · [事件](film/'+k+'.json)|'+'|'.join('%.2f'%x for x in marks)+'|')
 streams=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(f)]))['streams']
 v,s=[next(o for o in streams if o['codec_type']==t) for t in ['video','audio']]
 vt,at=float(v['duration']),float(s['duration'])
 assert (v['width'],v['height'],s['channels'])==(w,h,2)
 assert abs(vt-at)<.11 and abs(vt-b['duration'])<.11
 sp.run(['ffmpeg','-nostdin','-v','error','-xerror','-threads','2','-i',str(f),'-map','0:v','-f','null','-'],check=True)
 pcm=array.array('h',sp.check_output(['ffmpeg','-nostdin','-v','error','-xerror','-i',str(f),'-map','0:a','-ar','24000','-f','s16le','-']))
 peak=lambda p:max(abs(min(p)),abs(max(p)))
 segment=pcm[int(moments[begin]*48000):int(moments[end]*48000)]
 assert peak(segment)>0
 worst=max((r-l,l) for l,r in zip(b['frames'],b['frames'][1:]))
 rows.append([k,sha(f.read_bytes()),version,v['nb_frames'],len(a['frames']),vt,at,peak(pcm),peak(segment),shots,len(a['errors']),*worst])
 print(k,vt,shots,'peak',peak(segment),'longest sample gap',worst,flush=True)
for size in sizes:
 for tag,v in [('before',old),('after',new)]:verify(tag+'-'+size,size,v)
verify('inspect-1280x720','1280x720',new)
lines+=['','[附加操作实录](film/inspect-1280x720.mp4) · [逐次配置](film/inspect-1280x720.json) · [采样最大间隔、解码及校验](media.csv) · [执行记录](runs.tsv)','','附片记录拖动、近看、减动态前后、静音以及 P90、M249 和 M24 装配与实弹试用。音轨峰值用于排查空轨，不能替代主观听辨。']
for size in sizes:
 lines+=['','## '+size,'','实机原帧取自同一操作路线。概念图只用于比稿，横竖构图、场景时间和动画相位可能不同。','','|页面|旧版 11b3e82|概念目标|候选 '+game[:8]+'|','|---|---|---|---|']
 for i,name in enumerate(sections,1):
  idx='%02d'%i
  concept='../../handoff/afterstorm/art/'+idx+'-'+concepts[i-1]+'.jpg'
  lines.append('|'+name+'|![旧](film/before-'+size+'/'+idx+'.jpg)|![概念]('+concept+')|![实机](film/after-'+size+'/'+idx+'.jpg)|')
 for key,name in [('04-empty','空仓'),('07-clear','晴天'),('08','实弹'),('09','返厅')]:
  lines.append('|'+name+'|![旧](film/before-'+size+'/'+key+'.jpg)|—|![实机](film/after-'+size+'/'+key+'.jpg)|')
with (R/'media.csv').open('x',encoding='utf-8-sig',newline='') as f:csv.writer(f,lineterminator='\n').writerows(rows)
with (R/'film.md').open('x') as f:f.write('\n'.join(lines)+'\n')
