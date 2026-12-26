"""Verify face geometry and all 66 lines against the built offline browser payload."""
import base64
import json
import math
import re
import struct
import subprocess
from pathlib import Path

root = Path(__file__).resolve().parents[1]
assets = root / 'assets'
data = json.loads((assets / 'dispatch/script.json').read_text())
html = (root / 'dist/Skybreak.html').read_text()
assert len(data) == 66
assert {f'echo{i}' for i in range(1,7)} <= data.keys()
assert {f'call{i}' for i in range(17)} | {f'radio{i}' for i in range(7)} <= data.keys()
assert {p.stem for p in (assets/'dispatch/pcm').glob('*.s16')} == {
    key for key in data if not key.startswith('call')
}
operator_lines = re.findall(r"'([^']+[。！])','[a-z]+'", (root/'src/operators.js').read_text())
assert operator_lines == [data[f'call{i}'][0] for i in range(8)]
# Exercise the shipped JS on the actual clips, preserving keys and order.
decoder=re.search(r'<script>\s*(// Independent 256-sample blocks[\s\S]*?)</script>',html)[1]
calls=html.split('].forEach((str,i)=>{',1)[0].rsplit('[',1)[-1]
clips=json.loads('['+calls.replace("'",'"')+']')
dispatch=json.loads(html.split('const dispatch=',1)[1].split(',speechRate=',1)[0])
assert len(clips)==17 and len(dispatch)==49
packed={f'call{i}':v for i,v in enumerate(clips)}
for key,(caption,size,encoded) in dispatch.items():
    assert caption==data[key][0] and size*2==(assets/'dispatch/pcm'/f'{key}.s16').stat().st_size
    packed[key]=encoded
packed['faces']=html.split("let source='",1)[1].split("',buffer;",1)[0]
js=decoder+'''
const packed=JSON.parse(require('fs').readFileSync(0,'utf8'));
for(const k in packed)packed[k]=Buffer.from(unpack16(packed[k]).buffer).toString('base64');
process.stdout.write(JSON.stringify(packed));
'''
decoded=json.loads(subprocess.check_output(['node','-e',js],input=json.dumps(packed).encode()))
assert base64.b64decode(decoded.pop('faces'))==(assets/'cast/faces.buf').read_bytes()
for key, (text, speaker, speed) in data.items():
    assert text and 0 <= speaker < 103 and .8 < speed < 1.4
    source = (assets/'comms'/f'{key[4:]}.s16' if key.startswith('call')
              else assets/'dispatch/pcm'/f'{key}.s16')
    raw = source.read_bytes()
    assert len(raw) % 2 == 0 and 12000 < len(raw) < 288000, key
    samples = struct.unpack(f'<{len(raw)//2}h', raw)
    assert max(map(abs, samples)) < .85 * 32768 and samples[0] == samples[-1] == 0, key
    assert math.sqrt(sum(x*x for x in samples)/len(samples)) > .06 * 32768, key
    assert base64.b64decode(decoded[key]) == raw, key
    if not key.startswith('call'):
        assert text in html
for track in ('undertow', 'afterglow'):
    assert base64.b64encode((assets/'harbor'/f'{track}.mp3').read_bytes()).decode() in html
print('PASS face geometry, 66 speech assets, captions, peaks, fades and two embedded music tracks')
