"""Red / green check using the same observations on two packaged builds."""
import json,sys
data={a['case']:a['observed'] for a in map(json.loads,open(sys.argv[1]))}
for k,v in dict(entry=data['startup-seven']['button'],daily=not data['dailyPrevious']['accepted'],
                classic=not data['classicSearch']['cumulative'],limit=all(x['earned']==(x['time']<=180) for x in data['challenge'])).items():
 print(k,'PASS' if v else 'FAIL')
assert data['startup-seven']['button'] and not data['dailyPrevious']['accepted'] and not data['classicSearch']['cumulative'] and all(x['earned']==(x['time']<=180) for x in data['challenge'])
