"""Package the local viewer with unmodified JPEGs and uncut comparisons."""
from zipfile import ZipFile, ZipInfo
from pathlib import Path
here=Path(__file__).resolve().parent
html=(here/'review.html').read_text().replace('../beta2/media/gallery/','old/')
# The 48 duplicate low-preset sample views are on GitHub. The viewer
# already carries the complete 450-frame low-preset comparison.
html=html.replace('<option value="low">样枪 · 流畅</option>','')
with ZipFile(here/'review.zip','w') as z:
 def put(name,data):z.writestr(ZipInfo(name),data)
 put('review.html',html.encode())
 for file in sorted((here.parent/'beta2/media/gallery').glob('*.jpg')):
  put('old/'+file.name,file.read_bytes())
 for file in sorted((here/'media').rglob('*.jpg')):
  if not file.parent.name.endswith('-low'):put(str(file.relative_to(here)),file.read_bytes())
 for f in ['room.mp4','87.mp4','reload.mp4','before.m4a','after.m4a','compare.wav']:
  put('media/'+f,(here/'media'/f).read_bytes())
print('Viewer',len(z.namelist()),(here/'review.zip').stat().st_size)
