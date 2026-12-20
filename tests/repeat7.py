"""Native continuous training, practice abandonment and same-mode re-preparation."""
from pathlib import Path
s=Path('tests/live7.py').read_text()
key=" if mode=='ledger':"
assert s.count(key)==1
s=s.replace(key,""" if mode=='repeat':
  def ledger():
   return js("()=>{const d=manifest.data;return [d.coins,d.stock,d.kit,d.insured,d.book.xp,d.book.serial,d.book.story,!!d.flight,!!d.active]}")
  data['accounts']=[ledger()]
  act('mode-defuse');act('warmup');t.wait_for_function("state==='play'")
  act('pause');act('menu');t.wait_for_function("state==='menu'")
  data['accounts'].append(ledger());act('start')
  for i in range(2):
   t.fill('#seed9','43');act('trial9-10');t.wait_for_function("state==='play'")
   act('pause');act('quit9');t.wait_for_function("panel==='debrief'")
   data['accounts'].append(ledger())
   act('prepare7' if i==0 else 'menu')
  assert all(q==data['accounts'][0] for q in data['accounts'])
 elif mode=='ledger':""")
exec(compile(s,'tests/live7.py','exec'))
