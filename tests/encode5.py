"""Side by side, single frame-rate presentation of the two native HUD canvases."""
from pathlib import Path
import json,sys,hashlib,shutil,subprocess
from rig8 import root
a,b,tmp=map(Path,sys.argv[1:4]);out=root.parent/'docs/reports/beta-5/film';out.mkdir(parents=True,exist_ok=True)
tmp.mkdir(parents=True,exist_ok=True)
for folder,log in [(a,'log'),(b,'data')]:
 for tag,sha in [('before','ae4f46ae'),('after',hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest())]:
  file=folder/tag/(log+'.json')
  assert json.loads(file.read_text())['html'].startswith(sha)
  shutil.copyfile(file,out/(tag+'-'+file.name))
font='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
def render(name,files,caption):
 inputs=[]
 for f in files:inputs+=['-framerate','5','-i',str(f)]
 fx=('hstack=inputs=2,' if len(files)==2 else '')+'pad=iw:ih+44:0:44:color=0x0a1b24'
 for i,c in enumerate(caption):
  fx+=f",drawtext=fontfile={font}:text='{c}':x={i*640+16}:y=11:fontsize=21:fontcolor="+('0x83f8d5' if i or len(files)==1 else '0xffb96c')
 subprocess.run(['ffmpeg','-v','error','-y','-filter_complex_threads','1',*inputs,'-filter_complex',fx,'-c:v','libx264','-pix_fmt','yuv420p','-crf','17','-preset','fast','-threads','2','-movflags','+faststart',str(tmp/(name+'.mp4'))],check=True)
def join(title,names):
 file=tmp/(title+'.txt')
 file.write_text(''.join("file '"+str((tmp/(k+'.mp4')).resolve())+"'\n" for k in names))
 subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',str(file),'-c','copy','-movflags','+faststart',str(out/(title+'.mp4'))],check=True)
groups={'signalA':'A 站临界接管','signalB':'B 站触控接管','debit':'遗物空枪 · K9 首发','town':'集镇穿楼','dock':'船坞掩护带','port':'医院合约 · 导航'}
for key,title in groups.items():
 folder=b if key=='debit' else a
 render(key,[folder/k/(key+'%03d.jpg') for k in ['before','after']],['Beta 4   db843c7   /   '+title,'Beta 5   a79515d   /   '+title])
join('comparison',groups)
for key,name in [('move','风场转移'),('loss','隧道口阵亡'),('climb','观战 · 二层取物')]:
 render(key,[(a if key!='climb' else b)/'after'/(key+'%03d.jpg')],['Beta 5    /    '+name+'    ·    脚本控制'])
join('action',['move','loss','climb'])
render('crossing',[b/'after'/(k+'%03d.jpg') for k in ['low','high']],['Beta 5    /    晴天 · 流畅','Beta 5    /    暴雨 · 高画质'])
shutil.copyfile(tmp/'crossing.mp4',out/'crossing.mp4')
for tag in ['before','after']:
 for name in ['town000.jpg','town012.jpg','dock008.jpg','port008.jpg','touch.png']:
  shutil.copyfile(a/tag/name,out/(tag+'-'+name))
for f in (b/'after').glob('seal*.jpg'):shutil.copyfile(f,out/f.name)
