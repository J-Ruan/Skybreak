"""Use recorded DOM clocks, never infer hardware latency. No new browser runs."""
import csv
import hashlib
import json
from pathlib import Path
from statistics import median

root = Path('docs/reports/afterstorm')
game = hashlib.sha256(Path('dist/Skybreak.html').read_bytes()).hexdigest()
with (root/'events.csv').open(encoding='utf-8-sig') as stream:
    events = {tuple(row[:3]): row[3:9] for row in list(csv.reader(stream))[1:]}
assert len(events) == 72
table = [['参考', '输入', '样本', '打开', '事件至捕获', '捕获至一帧', '一至二帧', '事件至二帧',
          '分发前长任务重叠毫秒', '最长任务起点距进入', '最长任务毫秒', 'HTML']]
for ref, key in [('39487e0','394'), ('2ce317c','px'), ('2b9e511','Skybreak')]:
    for speed in ('raf', 'rapid'):
        for side, offset in [('before', 0), ('after', 3)]:
            cold = []
            for i in range(3):
                name = f'{side}-{i}'
                data = json.loads((root/'native'/key/'response'/speed/(name+'.json')).read_bytes())
                assert (data['html'] == game) == (side == 'after')
                clicks = [e[2] for e in data['events'] if e[:2] == ['click', 'enterGame']]
                assert len(clicks) == 1
                start, length = max(data['tasks'], key=lambda pair: pair[1])
                assert length == float(events[ref,speed,'最长任务'][offset+i])
                presses = [e for e in data['events'] if e[:2] == ['keydown', 'b']]
                assert len(presses) == 2
                for heat, event in zip(['冷','暖'], presses):
                    t, capture, first, second = event[2:6]
                    assert t <= capture <= first <= second
                    total = second-t
                    assert abs(total - float(events[ref,speed,'背包'+heat+'两帧'][offset+i])) < .051
                    overlap = sum(max(0,min(capture,a+b)-max(t,a)) for a,b in data['tasks'])
                    values = [capture-t, first-capture, second-first, total, overlap, start-clicks[0], length]
                    table.append([ref,speed,name,heat,*values,data['html']])
                    if heat == '冷':
                        cold.append(values)
            print(ref,speed,side,*[round(median(col),1) for col in zip(*cold)])
assert len(table) == 73
with (root/'input-waits.csv').open('x', encoding='utf-8-sig', newline='') as stream:
    csv.writer(stream,lineterminator='\n').writerows(table)
