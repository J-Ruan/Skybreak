"""Feed both construction and first paint to the held-clock driver."""
from pathlib import Path
s=Path('tests/experience_views.py').read_text()
a="ev('()=>{pref.mute=true;pref.reduced=true}');home()"
assert s.count(a)==1
s=s.replace(a,a+""";p.wait_for_function("()=>{lobby.frame(performance.now()+1200);return front.classList.contains('live')}")""")
exec(compile(s,'tests/experience_views.py','exec'))
