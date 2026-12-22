"""Keep all inherit7r assertions, wait on the UI transaction instead of a timer."""
from pathlib import Path
p=Path('tests/inherit7r.py')
s=p.read_text()
token="edit('save');js('manifest.flush()')"
assert s.count(token)==3
s=s.replace(' def archive():', ''' def save_and_wait():
  start=archive()['rev']
  edit('save')
  early=js("()=>[document.querySelector('#layout7').open,document.querySelector('#layout7').inert,archive.parse(localStorage.getItem(manifest.key)).rev]")
  t.wait_for_selector('#layout7',state='hidden')
  js('manifest.flush()')
  final=archive()['rev']
  report.setdefault('writeSteps',[]).append(dict(start=start,afterTap=early,committed=final))
  print('save',start,early,final,flush=True)
  assert final>start
 def archive():''').replace(token,'save_and_wait()')
exec(compile(s,str(p)+' (wait on save completion)','exec'))
