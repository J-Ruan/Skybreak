"""Resolve the pre-UX selectors through existing adapters. Reuse recorded
archive load results, including the real local-policy failure. Never mark
a reused failure as successful or copy a historic result into a new run."""
from pathlib import Path
import sys,subprocess,hashlib
r=Path('docs/reports/afterstorm')
assert subprocess.check_output(['git','show','8e904d85:dist/Skybreak.html'])==Path('dist/Skybreak.html').read_bytes()
def change(s,old,new):
 assert s.count(old)==1,old
 return s.replace(old,new)
def main():
 src=Path('tests/regression6.sh').read_text()
 marker='    printf \'%q \' python'
 src=change(src,marker,'''    case "$name" in
      test_game) set -- tests/afterstorm_offline.py;;
      feedback_edges|test_entry8|modes) set -- tests/experience_legacy.py "$name";;
      local|test_file9)
        id=zip-route; if [[ "$name" == local ]];then id=zip-local;fi
        saved=docs/reports/afterstorm
        code=$(awk -v k="$id" '$1==k{print $2}' "$saved/status")
        [[ $code =~ ^[0-9]+$ ]] && test -s "$saved/logs/$id.txt" || exit 2
        printf 'Shared capture %s/logs/%s.txt, exit %s\\n' "$saved" "$id" "$code" > "$row"
        echo "$name $code" |tee -a "$V/status.txt"
        return;;
      active4) set -- tests/active7.py "$V/$name";;
      closing) set -- tests/relay7.py closing5 "$V/$name";;
      edges) set -- tests/relay7.py edges6 "$V/$name";;
    esac
'''+marker)
 for fname,body in [('six.sh',src),('seven.sh',change(Path('tests/regression7.sh').read_text(),'bash tests/regression6.sh','bash '+str(r/'compat/six.sh')))]:
  (r/'compat').mkdir(exist_ok=True)
  path=r/'compat'/fname
  with path.open('x') as f:f.write(body)
  subprocess.run(['bash','-n',path],check=True)
if __name__=='__main__':main()
