import json,collections,itertools,sys
rows=json.load(open(sys.argv[1]+'/hud.json'))["rows"]
errors=collections.Counter()
for r in rows:
 for a,b in itertools.combinations(r['texts'],2):
  if min(a[3],b[3])-max(a[1],b[1])>0 and min(a[4],b[4])-max(a[2],b[2])>0:errors[(r['mode'],r['phase'],a[0],b[0])]+=1
print(len(rows),len(errors),sum(errors.values()))
for k,n in errors.most_common(26): print(n,*k)
