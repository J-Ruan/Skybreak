"""Human-readable per-run log. Keep original and supplemental trials in different tables."""
from pathlib import Path
from collections import Counter
import hashlib,json,sys,re
d=Path(sys.argv[1]);root=Path(__file__).resolve().parents[1]
html=hashlib.sha256((Path(sys.argv[2]) if len(sys.argv)>2 else root/'dist/Skybreak.html').read_bytes()).hexdigest()
print("""# 连续输入逐局记录

落地即在预先标出的起步架按 F，首枪就绪按按下与抬起两个 10 ms 仿真步计，均为 0.02 秒，不推断真人搜枪速度。首遇是控制器在 50 米内首次看清并尝试瞄准目标的局内秒数，可能晚于首段。发数含试射。件数合计来自每次拾取结果提示，含合堆，护甲为深搜后耐久。耗时从着陆到转移段结束。余秒按到首缩的时间计算。HP、重量、弹匣和备弹均在转移段末采集。距离和时间含交战停留。

深搜跟到结算。快取在首段完成或中断时结束，终局列留空。行走有步数上限，射击时停步会消耗这段预算，不能把超步等同于角色死亡。每行链接至完整轨迹。""")
for name,title in [('survive','预定主样本'),('extra','第一批配对补跑'),('repeat-1101','第二批配对补跑'),('repeat-1201','第三批配对补跑'),('cross-1301','灯塔及盐田复跑一'),('cross-1401','灯塔及盐田复跑二')]:
 files=sorted((d/name).glob('*.json'))
 if not files:continue
 print(f'\n## {title}\n')
 print('|人数 / 地标 / 种子|搜索|落地 / 首遇|件数|甲|HP|kg|匣 + 备|发|米 / 秒|余秒|转移段|终局 / 名次 / 原因|\n|'+'---|'*13)
 c=Counter()
 for p in files:
  a=json.loads(p.read_text());assert a['html']==html
  n=a['n'];loc=['气象台','集镇','船坞','风场','盐田','营地','隧道口','灯塔'][a['i']]
  t=a['transfer'];first=a['first'];start=a['land']['time'];h=a.get('deepLoot',{})
  items=sum(int(m[1]) for q in a['controls'] if q[0]=='result' and (m:=re.match(r'拾取 (\d+) 件',q[1] or '')))
  status='到达' if a['moved'] else '阵亡' if t['hp']<=0 else '超步'
  c[status]+=1
  end=(a['ending']+' / '+str(a['rank'])+' / '+(a.get('reason') or '—')) if a['full'] else '—'
  print(f"""|[{n} / {loc} / {a['seed']}](data/{name}/{p.name})|{'深' if a['deep'] else '快'}|{start} / {a.get('firstContact',['—'])[0]}|{items}|{h.get('armor','—')}|{t['hp']:g}|{t['kg']:.1f}|{t['mag']} + {t['stock']}|{t['shots']}|{t['dist']:.1f} / {t['time']-start:.2f}|{(94 if n==16 else 145)-t['time']:.2f}|{status}|{end}|""")
 print('\n共',len(files),'次。','，'.join(k+' '+str(v) for k,v in c.items())+'。')
