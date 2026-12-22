"""Inventory fixed game links from README on top of tests/history7.py."""
import csv,sys,subprocess,re,zipfile,hashlib,io
from pathlib import Path
dest=Path(sys.argv[1])
def git(*args):return subprocess.check_output(['git',*args])
def sha(x):return hashlib.sha256(x).hexdigest()
revisions=list(dict.fromkeys(re.findall(r'github.com/J-Ruan/test1/raw/([a-f0-9]{40})/dist/Skybreak\.(?:zip|html)',Path('README.md').read_text())))
assert len(revisions)>=10
with dest.open('x',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f,lineterminator='\n')
 w.writerow(['Git','HTML SHA256','ZIP SHA256','ZIP contents','same HTML'])
 for r in revisions:
  page=git('show',r+':dist/Skybreak.html');pkg=git('show',r+':dist/Skybreak.zip')
  with zipfile.ZipFile(io.BytesIO(pkg)) as z:
   assert z.read('Skybreak.html')==page and z.testzip() is None
   w.writerow([r,sha(page),sha(pkg),','.join(z.namelist()),'yes'])
print(len(revisions),'pinned Git packages')
