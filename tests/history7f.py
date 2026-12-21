"""Recompute two missing records on immutable history. No writes to historical report trees."""
import csv,hashlib,sys,subprocess,tempfile,datetime,shutil
from pathlib import Path
old=Path('docs/reports/beta-7-revision')
base='4f3170981501a77365906f3593b863271de339e7'
def git(*args):return subprocess.check_output(['git',*args])
def sha(b):return hashlib.sha256(b).hexdigest()
def errata():
 rows=[['编号','原指纹栏（保留原文）','受测提交','HTML_SHA256','原证据栏','复算或复核依据']]
 table=git('show',base+':'+str(old/'checklist.csv')).decode('utf-8-sig')
 for i,row in enumerate(list(csv.reader(table.splitlines()))[1:],1):
  rev='395748d' if i<=2 else 'd51bd9e' if i==27 else '39487e0'
  digest=sha(git('show',rev+':dist/Skybreak.html'))
  if i in (1,28) or 3<=i<=16:
   assert '/' in row[10] and digest not in row[10]
   rows.append([row[0],row[10],git('rev-parse',rev).decode().strip(),digest,row[11],
    'merge.txt，接手原件。另见受审版下载核对' if i==1 else 'mapped.txt 与 budget.txt' if i==28 else 'mapped.txt 及原证据栏，对应受审版'])
  else:assert rev in row[10] and digest in row[10],row[0]
 assert len(rows)==17
 return rows
def run(out):
 out.mkdir(parents=True)
 with (out/'corrections.csv').open('w',encoding='utf-8-sig',newline='') as h:csv.writer(h,lineterminator='\n').writerows(errata())
 with tempfile.TemporaryDirectory() as tmp:
  p=Path(tmp)/'original'
  subprocess.run(['git','clone','--shared','-nq','.',p],check=True)
  subprocess.run(['git','checkout','-q','--detach',base],cwd=p,check=True)
  def record(name,cmd,rc,needle='',note=''):
   proc=subprocess.run(cmd,cwd=p,capture_output=True,text=True)
   msg='\n'.join([str(datetime.datetime.now(datetime.timezone.utc)),base,note,' '.join(cmd),'stdout',proc.stdout,'stderr',proc.stderr,'exit '+str(proc.returncode)])
   (out/(name+'.txt')).write_text('\n'.join(line.rstrip()for line in msg.splitlines())+'\n')
   print(name,proc.returncode)
   assert proc.returncode==rc and needle in msg,(name,msg[-300:])
   return proc.stdout
  audit=['python','tests/audit7r.py']
  record('failure',audit,1,'AssertionError: original/merge.log')
  M='3c7ebb6'
  record('merge',['git','diff','--exit-code',M+'^1',M,'--','src','assets','build.py','dist','tests'],0,
    note='original/merge.log · original/README.md 与 crosswalk.csv。重验，非原日志。\n'+git('rev-list','--parents','-1',M).decode())
  command=['python','docs/handoff/beta-7-revision/budget.py',str(old/'cost'),'dist/Skybreak.html']
  csvout=record('budget',command,1,'over budget 7','matrix/budget.log · performance.md。重验，非原日志。')
  assert csvout==(p/old/'final.csv').read_text()
  note='Explicit replacement map for missing evidence only\n'
  for dest,src in [('original/merge.log','merge.txt'),('matrix/budget.log','budget.txt')]:
   assert not (p/old/dest).exists()
   shutil.copyfile(out/src,p/old/dest)
   note+=dest+' <- '+src+' '+sha((out/src).read_bytes())+'\n'
  record('mapped',audit,0,'Budget exit 1',note)
  subprocess.run(['git','diff','--exit-code'],cwd=p,check=True)
if __name__=='__main__':run(Path(sys.argv[1]))
