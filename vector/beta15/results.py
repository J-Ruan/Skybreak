"""Audit nonempty first attempts and retries, produce a link per suite."""
from pathlib import Path
import sys,re
from verify import all_suites,old,new,extra,beta,added
here=Path(__file__).resolve().parent
logs=here/'logs'
def status(group):
    table={}
    for line in (logs/group/'status.tsv').read_text().splitlines():
        name,code,result=line.split()
        p=logs/group/(name+'.log')
        text=p.read_text()
        assert name in all_suites and name not in table
        passed=code=='0' and text.strip() and not re.search(r'\b(SKIP|FAIL|Uncaught|Traceback)\b',text)
        assert (result=='PASS')==bool(passed),p
        table[name]=(result,f'[{result} · {code}]({p.relative_to(here)})')
    return table

def audit():
    first={}
    for g in ('core','timing'):
        rows=status(g)
        assert not first.keys()&rows.keys()
        first.update(rows)
    assert set(first)==set(all_suites),sorted(set(first)^set(all_suites))
    groups=sorted(p.parent.name for p in logs.glob('retry*/status.tsv'))
    repeats=[status(g) for g in groups]
    header='|组别|脚本|首次 · 退出码|'+''.join(f'{g} · 退出码|' for g in groups)+'最终|'
    detail=[header,'|'+'---|'*(4+len(groups))]
    failed=[]
    for name in all_suites:
        category=next(tag for items,tag in zip((old,new,extra,beta,added),('早期','测试 8','测试 9','Beta 1','Beta 1.5')) if name in items)
        state,link=first[name]
        line=[category,f'[{name}](../test_{name}.py)',link]
        for rep in repeats:
            state,link=rep.get(name,(state,'—'))
            line.append(link)
        detail.append('|'+'|'.join(line+[state])+'|')
        if state!='PASS':failed.append(name)
    print('# 逐项退出状态\n')
    print(f'构建 SHA-256 `{(here/"SHA256SUMS").read_text().split()[0]}`\n')
    print('首轮共',len(all_suites),'组，首轮通过',sum(v[0]=='PASS' for v in first.values()),'组，最终通过',len(first)-len(failed),'组。')
    print('表格中的 PASS 表示脚本通过。预算单列在 [性能报告](PERF.md)。直接 file 协议和真机抽查单列在 [测试报告](REPORT.md)。开发中止的旧构建不并入本表。\n')
    print(*detail,sep='\n')
    if failed:print('\n仍有异常的脚本为','、'.join(failed),file=sys.stdout)
    return failed
if __name__=='__main__':
    if audit():sys.exit(1)
