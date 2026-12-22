"""Summarise complete development pairs without promoting them to acceptance evidence."""
import sys,json,statistics
from pathlib import Path
for test in sys.argv[1:]:
 files=sorted(Path(test).glob('*-0.json'))
 for path in files:
  pairs=[json.loads(path.with_name(path.name.replace('-0.json',f'-{i}.json')).read_bytes()) for i in range(3)]
  print(path.parent.name,path.stem[:-2])
  for key in ['median','p95','sim','render']:
   delta=[100*(p['after'][key]/p['before'][key]-1) for p in pairs]
   avg=statistics.median(delta)
   print(key,*(round(x,3) for x in delta),'median %',round(avg,4),'OPEN' if avg>{'median':5,'p95':10}.get(key,1e6) else '')
