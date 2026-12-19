"""Side by side chronological cuts. Both frames are unmodified captures, sound is the right side."""
from rig8 import root
from pathlib import Path
import subprocess,json
out=root.parent/'test-output'/'film'
left,right=[json.loads((out/(name+'.json')).read_text()) for name in ['before','after']]
assert left['takes']==right['takes'] and left['frames']==right['frames']
print('PASS identical gameplay traces',len(right['frames']))
for index,(key,start,end) in enumerate([('akm',0,76),('arsenal',76,199)]):
 frames=end-start
 inputs=[]
 for channel in ['before','after']:
  inputs+=['-framerate','20','-start_number',str(start),'-i',str(out/channel/'%03d.jpg')]
 # All labels sit outside the game viewports.
 labels="drawtext=fontfile=/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc:fontsize=18:fontcolor=white:y=8:"
 graph="[0:v][1:v]hstack,pad=1280:394:0:34:color=0x06151f,"+labels+"x=18:text='BETA 2   /   CLASSIC',"+labels+"x=658:text='BETA 3   /   FEEDBACK'"
 if index:graph+=","+labels+"x=970:text='受控复现   右侧受击 + 坠落':enable='gte(t,4.55)'"
 graph+='[v]'
 subprocess.run(['ffmpeg','-v','error','-y',*inputs,'-f','s16le','-ar','24000','-ac','1','-ss',str(start/20),'-t',str(frames/20),'-i',str(out/'after/sound.raw'),'-filter_complex',graph,'-map','[v]','-map','2:a','-frames:v',str(frames),'-c:v','libx264','-threads','2','-crf','20','-preset','fast','-pix_fmt','yuv420p','-c:a','aac','-b:a','80k','-movflags','+faststart',str(out/(key+'.mp4'))],check=True)
