"""Audit local report links, match captures and offline viewer to release bytes."""
import json,re,csv,zipfile,hashlib
from pathlib import Path
b=Path(__file__).resolve().parent
for f in b.glob('*.md'):
 for name in re.findall(r'\]\(([^)]+)\)',f.read_text()):
  assert name.startswith('https://') or (b/name).exists(),(f,name)
for q in ('low','auto','high','ultra'):
 f=b/('after-'+q)
 obj=json.loads((f/'views.json').read_text())
 assert obj['html_sha256']==hashlib.sha256((b.parent/'Skybreak.html').read_bytes()).hexdigest()
 assert len(obj['views'])==8
 for v in obj['views']:assert hashlib.sha256((f/(v['tag']+'.jpg')).read_bytes()).hexdigest()==v['sha256']
with zipfile.ZipFile(b/'review.zip') as a:
 assert len(a.namelist())==55
 for name in a.namelist():assert a.read(name)==(b/name).read_bytes()
for row in list(csv.reader((b/'checklist.csv').open()))[1:]:assert len(row)==9 and (b/row[7]).is_file(),row
print('PASS evidence, review archive, checklist')
