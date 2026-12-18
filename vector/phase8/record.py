"""Continuous 8 s drive from the default yard spawn. 12.5 fps fixed clock, silent."""
import sys,subprocess,tempfile
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from rig8 import rig,out
with tempfile.TemporaryDirectory() as folder:
 frames=Path(folder)
 with rig((960,540)) as (t,js,snap):
  js("resetGame('range',{yard:true,vehicle:0,weather:2});proceed()")
  keys=t.keyboard
  for i in range(100):
   if i==6:keys.down('o')
   if i==13:keys.up('o')
   if i==16:keys.press('n')
   if i==20:keys.down('w')
   if i==34:keys.press('t')
   if i==54:
    keys.up('w')
    keys.down('Space')
   if i==79:
    keys.up('Space')
    keys.press('o')
   js('advance8(8);render(.08)')
   t.screenshot(path=frames/f'{i:03}.jpg',quality=91)
   if i%10==9:print(i+1,js('[s.time,s.driver?.speed,s.run.port.metres,s.run.port.breaks]'),flush=True)
  assert js('!s.driver&&s.run.port.metres>20&&s.run.port.breaks[1]&&s.run.port.breaks[2]&&fleet.cars[0].hp===180')
 subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','25/2','-i',str(frames/'%03d.jpg'),
     '-c:v','libx264','-threads','2','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',str(out/'storm-run.mp4')],check=True)
