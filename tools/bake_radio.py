"""Optional offline bake. Input is the same Apache-2.0 Kokoro bundle as assets/comms."""
import hashlib,sys,json
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfilt,resample_poly
import sherpa_onnx as onnx
folder=Path(sys.argv[1]).resolve()
out=Path(sys.argv[2]) if len(sys.argv)>2 else Path('assets/dispatch')
out.mkdir(parents=True,exist_ok=True)
def path(f):return str(folder/f)
cfg=onnx.OfflineTtsKokoroModelConfig(model=path('model.onnx'),voices=path('voices.bin'),tokens=path('tokens.txt'),data_dir=path('espeak-ng-data'),lexicon=path('lexicon-zh.txt'),lang='zh')
engine=onnx.OfflineTts(onnx.OfflineTtsConfig(model=onnx.OfflineTtsModelConfig(kokoro=cfg,num_threads=2)))
# Channel lead (tower), ground response (operator)
lines=dict(armA='甲站，信号已部署。',armB='乙站，信号已部署。',safe='信号已解除。',lost='信号生效。',last='最后五秒！',protect='来不及接手，掩护队友！',plant='正在部署。',cut='正在解除。',hold='守住这里。',follow='跟我来。',toA='甲站集合。',toB='乙站集合。',priority='优先处理装置。',drop='干扰器已掉落。',route='安全区已更新。',close='安全区收缩，转移！',air='空投即将到达。',team='小队就位，出发。',point='赛点，稳住！',lead='我方领先。',behind='敌方领先。',draw='比分追平。',overtime='加时，首杀决胜。',raid='合约生效，查看撤离点。',task='目标到手，准备撤离。',wait='接应启动，坚守八秒！',cancel='接应中断。',blocked='出口关闭，检查条件。',open='备用撤离点开放。',escape='撤离成功。',soon='只剩十五秒！',minute='还剩一分钟。',three='还剩三分钟。',tie='任务优先。',attack='进攻，护送干扰器。',defend='防守，守住两站。')
records={}
with (out/'radio.mu').open('wb') as f:
 for key,line in lines.items():
  sid=64 if key in {'plant','cut','hold','follow','toA','toB','priority','protect','team','task'} else 7
  clip=engine.generate(line,sid=sid,speed=1.13 if sid==7 else 1.12)
  assert clip.sample_rate==24000
  x=sosfilt(butter(2,95,fs=24000,btype='highpass',output='sos'),clip.samples)
  audible=np.where(abs(x)>.002)[0]
  x=resample_poly(x[max(0,audible[0]-520):audible[-1]+1660],2,3)
  x[:100]*=np.linspace(0,1,100);x[-240:]*=np.linspace(1,0,240)
  x*=min(.135/np.sqrt(np.mean(x*x)),.87/np.max(abs(x)))
  records[key]=[line,f.tell(),len(x),sid]
  buf=np.rint(np.sign(x)*127*np.log1p(255*abs(x))/np.log(256)).astype(np.int8).tobytes()
  print(key,line,sid,len(x),hashlib.sha256(buf).hexdigest(),flush=True);f.write(buf)
(out/'radio.json').write_text(json.dumps(records,ensure_ascii=False,indent=1)+'\n')
