"""Losslessly quote the non-finite JS probe sentinels when exporting to standard JSON."""
from pathlib import Path
import json,re,sys
def strict(path):
    raw=path.read_text()
    if not re.search(r'NaN|Infinity',raw):
        return
    # Keep the original number spelling and spacing. Skip quoted values.
    def quote(m):
        return json.dumps(m[1]) if m[1] else m[0]
    fixed=re.sub(r'"(?:[^"\\]|\\.)*"|(?<!\w)(-?Infinity|NaN)(?!\w)',quote,raw)
    def invalid(token):
        raise ValueError(token)
    assert json.loads(fixed,parse_constant=invalid)==json.loads(raw,parse_constant=str)
    if fixed!=raw:
        path.write_text(fixed)
if __name__=='__main__':
    for arg in map(Path,sys.argv[1:]):
        for path in arg.rglob('*.json') if arg.is_dir() else [arg]:
            strict(path)
