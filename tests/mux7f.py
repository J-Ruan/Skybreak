"""Use timeline7's original frame map and audio. Limit the final held frame to the capture endpoint."""
import subprocess,sys,json,math
from pathlib import Path
source=Path(sys.argv[1]);dest=Path(sys.argv[2]).resolve()
data=json.loads((source/'mapped.json').read_bytes())
assert not dest.exists() and data['duration']>0
# ffconcat duplicates the last image as an end marker. Some FFmpeg releases
# extrapolate it a second time, beyond both the tap and the mapped interval.
end=math.ceil(data['duration']*20)/20
subprocess.run(['ffmpeg','-loglevel','error','-nostdin','-safe','0','-i','mapped.ffconcat','-i','tap.flac',
 '-af','adelay='+str(round(data['start']*1000))+':all=1,apad','-t',str(end),'-c:v','libx264','-threads','2',
 '-pix_fmt','yuv420p','-vf','fps=20','-preset','veryfast','-crf','18','-c:a','aac','-b:a','192k',
 '-movflags','+faststart',str(dest)],cwd=source,check=True)
print(source.name,data['duration'],end)
