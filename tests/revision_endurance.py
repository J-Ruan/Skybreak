"""Original B7F controller with RSS and anonymous CDP type-chain extras.
RSS includes shared pages, not VRAM. Each invocation launches fresh Chromium."""
from pathlib import Path
import sys
def rss(session):
 out=[]
 for p in session.send('SystemInfo.getProcessInfo')['processInfo']:
  try:kb=int(Path('/proc/'+str(p['id'])+'/status').read_text().split('VmRSS:')[1].split()[0])
  except (OSError,IndexError):kb=None
  out.append([p['type'],kb])
 return out
source=Path('tests/retainers7f.py').read_text()
exec(source[:source.index('script=Path(')])
program=Path('tests/endurance7f.py').read_text().split('exec(compile(key+suffix,')[0]
limit_requested=int(sys.argv[-1])
if limit_requested>300:sys.argv[-1]='300'
exec(compile(program,'tests/endurance7f.py','exec'))
if limit_requested>300:
 assert limit_requested%30==0
 inject('range(300)','range('+str(limit_requested)+')')
 inject('270,300','270,300,'+','.join(map(str,range(330,limit_requested+1,30))))
inject(' c=page.context.new_cdp_session(page)',""" c=page.context.new_cdp_session(page)
 process=page.context.browser.new_browser_cdp_session()""")
inject("    data['rows'].append(row)","""    if (i+1)%30==0:
     row['residentKiB']=rss(process)
     if i>=59:row['holders']=owners(c)
    data['rows'].append(row)""")
exec(compile(key+suffix,'tests/bounded7r.py','exec'))
