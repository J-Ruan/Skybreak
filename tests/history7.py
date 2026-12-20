"""Read-only release inventory. Inspect the files at the tag, including historical
project layout. Network required only when collecting this report.
"""
from pathlib import Path
from subprocess import check_output
from hashlib import sha256
import sys,json,zipfile,io
out=Path(sys.argv[1]);out.mkdir(parents=True)
def read(*args):return check_output(args)
def git(*args):return read('git',*args)
base='https://github.com/J-Ruan/test1'
tags=git('ls-remote','--tags','origin').decode()
api=json.loads(read('curl','--retry','2','-fsSL','https://api.github.com/repos/J-Ruan/test1/releases?per_page=100'))
releases={a['tag_name']:{'url':a['html_url'],'published_at':a['published_at'],'assets':[(x['name'],x['browser_download_url']) for x in a['assets']]} for a in api}
refs={k[10:]:h for h,k in (s.split() for s in tags.splitlines()) if not k.endswith('^{}')}
versions={}
def record(name,h):
 paths=git('ls-tree','-r','--name-only',h).decode().splitlines()
 path=next((f for f in ['dist/Skybreak.html','vector/Skybreak.html','Skybreak.html'] if f in paths),None)
 v={'hash':h,'path':path,'release':releases.get(name)}
 if path:
  body=git('show',h+':'+path)
  v['html']=sha256(body).hexdigest()
  pkg=path[:-4]+'zip'
  if pkg in paths:
   buf=git('show',h+':'+pkg)
   v['zip']=sha256(buf).hexdigest()
   with zipfile.ZipFile(io.BytesIO(buf)) as z:
    v['files']=z.namelist()
    v['same']=any(z.read(k)==body for k in z.namelist() if k.endswith('.html'))
 versions[name]=v
 print(name,h[:9],path,v.get('same'),flush=True)
for k,h in refs.items():record(k,h)
for k,h in [('main',git('rev-parse','origin/main').decode().strip()),('Beta 3','2e6f6ef'),('Beta 4','db843c7'),('Beta 5','987162c'),('Beta 6','3cde495')]:
 record(k,git('rev-parse',h).decode().strip())
(out/'history.json').write_text(json.dumps({'tags':refs,'releases':releases,'artifacts':versions},ensure_ascii=False,indent=2)+'\n')
