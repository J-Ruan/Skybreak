"""Recalculate index traffic and the supplementary three defuse pairs with default CPU affinity."""
from pathlib import Path
import json,sys,statistics,hashlib

def read(path):
    return json.loads(path.read_text())

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def summary(archives,old,game):
    totals=[]
    for i in range(3):
        path=archives/f'defuse-{i}.json'
        v=read(path)
        a,b=v['before'],v['after']
        assert a['html']==old and b['html']==game
        assert all(a[k]==b[k] for k in ('width','height','browser','renderer','quality','spawn','clock','start','players'))
        assert a['players']==10 and a['quality']=='low'
        for x in (a,b):
            assert len(x['rows'])==150
            ms=sorted(r[0] for r in x['rows'][30:])
            assert x['median']==statistics.median(ms) and x['p95']==ms[113]
        totals.append([100*(b[k]/a[k]-1) for k in ('median','p95')])
        print(f"|[{i}](data/stream/default/{path.name})|{a['median']:.2f}|{b['median']:.2f}|{totals[-1][0]:+.2f}%|{a['p95']:.1f}|{b['p95']:.1f}|{totals[-1][1]:+.2f}%|")
    return tuple(map(statistics.median,zip(*totals)))

if __name__=='__main__':
    old,prior,game,root=map(Path,sys.argv[1:5])
    print('# 可见几何索引的分段上传 · 266d64e\n')
    print('[游戏改动](https://github.com/J-Ruan/test1/commit/266d64e4e2101246c6586de314c9ea9928bed10f) · [修订前的 18 对性能结果](https://github.com/J-Ruan/test1/blob/3bc47a887339f481ab85d059c222491f9cf54d86/docs/reports/beta-5/COST.md) · [修订后全场景](COST.md) · [复验](RETEST.md)\n')
    print('1143f86 的爆破回防帧耗时中位增幅为 0.23%，P95 增幅为 17.07%。两版观测到的模拟耗时接近，较大波动集中在提交绘制到同步读回之间。这个时间段包含驱动和进程调度等待，无法仅凭它判明原因。\n')
    print('此前视锥内的静态几何只要发生变化，整份索引就可能重新上传。现在沿用第一处变化之前的有效索引，比较后续内容，只上传有差异的首尾之间。缩短绘制范围但内容不变时无需上传。网格连续隐藏期间合并尚未提交的修改，切换至完整索引时覆盖全表。没有调整视锥判定、顶点、着色、模型、角色数量、碰撞或 AI。\n')
    print('## 绘制一致性和写入量\n')
    print('使用 [uploads5.py](../../../tests/uploads5.py) 单独拦截 WebGL 的元素数组缓冲区 bufferSubData 调用，统计实际请求写入的字节数。只计增量上传，不含首次分配、其他缓冲、贴图和帧读回。下表对比 1143f86 和 266d64e。每场 150 帧，包含开头 30 帧。\n')
    print('|场景|改前字节|改后字节|减少|调用次数|相同帧|\n|---|---:|---:|---:|---|---:|')
    for mode,name in [('defuse','爆破'),('royale','群岛')]:
        data=read(root/f'traffic/{mode}.json')
        a,b=data['before'],data['after']
        assert a['html']==digest(prior) and b['html']==digest(game)
        for row in (a,b):
            assert len(row['rows'])==150
            assert row['bytes']==sum(q[0] for q in row['rows'])
            assert row['calls']==sum(q[1] for q in row['rows'])
        identical=sum(x[2:]==y[2:] for x,y in zip(a['rows'],b['rows']))
        assert identical==150 and b['bytes']<a['bytes']
        print(f"|[{name}](data/stream/traffic/{mode}.json)|{a['bytes']:,}|{b['bytes']:,}|{100*(1-b['bytes']/a['bytes']):.2f}%|{a['calls']} → {b['calls']}|{identical}|")
    print('\n每行依次为字节、更新次数、绘制次数、三角形、游戏时间、发射数、存活数、WebGL 颜色缓冲 SHA-256。后六项逐帧相同。另有 [19 个高低画质机位](data/stream/pixels.json) 与 a79515d 的对照，以及 [索引测试](data/stream/index.json)。后者通过 Three.js 缓冲对象模拟两种分组长度和延迟提交，在 CPU 上执行，共 1282 次，不计入实机性能。\n')
    print('## 爆破回防的额外复测\n')
    print('主矩阵在同一台主机上按四核配额给两版的采集进程设置相同的 CPU 亲和性。容器允许使用 5 个逻辑核，配额为每 100 毫秒 400 毫秒 CPU 时间。[采集前后计数](data/stream/quota.txt) 包括整个容器。为了核对之前的超限，另对原件与最终版使用默认调度固定三对，顺序为旧新、新旧、旧新。[原始顺序](data/stream/default-order.txt) 与主矩阵分开。均为软件 WebGL，时间单位为毫秒。\n')
    print('|轮次|旧中位|新中位|增幅|旧 P95|新 P95|增幅|\n|---|---:|---:|---:|---:|---:|---:|')
    x,y=summary(root/'default',digest(old),digest(game))
    result='超预算' if x>5 or y>10 else '通过'
    print(f'\n默认调度的三对增幅中位分别为 {x:+.2f}% 和 {y:+.2f}%，判定为{result}。主矩阵与附加复测均保留，任一组超限都列入 B5-69。索引字节减少不等于整帧耗时同比下降。未在实体手机或独显验证。')
