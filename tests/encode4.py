"""Place paired unaltered frames under captions. No interpolation or synthetic imagery."""
from pathlib import Path
import subprocess,sys,shutil,json,hashlib
out=Path(sys.argv[1]);out.mkdir(exist_ok=True,parents=True)
root=Path(sys.argv[2])
game_revision=subprocess.check_output(['git','log','-1','--format=%H','--','dist/Skybreak.html'],text=True).strip()[:7]
font='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
def encode(name,videos,cap,width=640,fps=10):
 args=[];filters=''
 for x in videos:args+=['-framerate',str(fps),'-i',str(x)]
 if len(videos)>1:filters='hstack=inputs=2,'
 filters+=f'pad=iw:ih+48:0:48:color=0x091725'
 for i,c in enumerate(cap):
  filters+=f",drawtext=fontfile={font}:text='{c}':x={i*width+18}:y=13:fontsize=21:fontcolor="+('0x69f0dd' if i or len(videos)==1 else '0xffbc78')
 subprocess.run(['ffmpeg','-v','error','-filter_complex_threads','1','-y',*args,'-filter_complex',filters,'-c:v','libx264','-preset','fast','-threads','2','-pix_fmt','yuv420p','-crf','18','-movflags','+faststart',str(out/(name+'.mp4'))],check=True)
def pair(key,names):
 base=root/key
 for side in ['before','after']:
  commit='2e6f6ef' if side=='before' else game_revision
  digest=hashlib.sha256(subprocess.check_output(['git','show',commit+':dist/Skybreak.html'])).hexdigest()
  assert digest==json.loads((base/side/'index.json').read_text())['html'],commit
  shutil.copyfile(base/side/'index.json',out/(key+'-'+side+'.json'))
 for name,caption in names.items():
  encode(name,[base/k/(name+'%03d.jpg') for k in ['before','after']],
   ['B3   /   2e6f6ef       '+caption,f'B4   /   {game_revision}       '+caption])
def join(name,names):
 manifest=root/(name+'.txt')
 manifest.write_text(''.join("file '"+str((out/(k+'.mp4')).resolve())+"'\n" for k in names))
 subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',str(manifest),'-c','copy','-movflags','+faststart',str(out/(name+'.mp4'))],check=True)
 for k in names:(out/(k+'.mp4')).unlink()
if 'main' in sys.argv:
 pair('film',dict(duel='01    A 点交火    /    1 对 1',relay='02    B 点警戒    /    执行者倒下',orders='03    改令与部署    /    B 转 A',control='04    玩家接管    /    松开 F 后再按',gate='05    卷门开合    /    视线中断',team='06    团队竞技    /    换弹接应'))
 join('comparison',['duel','relay','orders','control','gate','team'])
 for k,label in [('hands','P90'),('belt','M249')]:
  encode(k,[root/'film/after'/(k+'%03d.jpg')],[f'B4   /   {game_revision}     经典换弹    /    '+label])
 join('reload',['hands','belt'])
 for w in [844,390]:
  encode('touch'+str(w),[root/'active'/('touch'+str(w)+'-%02d.jpg')],['B4    /    模拟触控    F 松手与接替'],fps='20/3')
 for key,i in [('duel',11),('control',28),('relay',19),('orders',16),('team',20)]:
  for side in ['before','after']:
   shutil.copy(root/'film'/side/f'{key}{i:03}.jpg',out/f'{key}-{side}.jpg')
if 'more' in sys.argv:
 pair('more',dict(screen='07    木掩体受损',track='08    团队竞技    /    失去视野',aidA='09    交接部署    /    A',aidB='10    交接部署    /    B',silentL='11    隔门静默    /    左移',silentR='12    隔门静默    /    右移'))
 join('situations',['screen','track','aidA','aidB','silentL','silentR'])
