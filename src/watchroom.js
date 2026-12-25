// The season is an index over existing proof and a small set of unique journals.
// Only the dossier writer can change the tracked specialist or prepare a loadout.
const watchroom=(()=>{
  const jobs=[
    ['穿过封锁',0,'从圈外突进至开放的接应圈，再从同一处撤离。','船舱的门一共只开了四十三厘米。最后一个孩子出来时还抱着书包。我接过来，才知道里面装的是九个人的证件。'],
    ['先看一眼',2,'用侦察机标出主线互动点 25 米内的敌人。趁标记有效、目标存活时完成互动。推荐在第二章 L2 终端附近起飞。','我以为桥下有四条船。可第四声钟响的时候，背景里那只海鸥也叫了第四次。'],
    ['接班的人',3,'在急救信标覆盖下核对病历，或用信标实际治疗自己。病历台附近满血也可部署。核验特工信标，再带出银线救援箱。','十九床每晚要留一盏灯。我走时病床已经空了，还是回头替他拧亮了床头灯。'],
    ['这面朝海',0,'在圈外架设盾板，让它在接应倒计时内挡住敌方射击。保持本次接应直到撤离。','闸门拆下来的钢板上有一行粉笔字，写着“这面朝海”。我把它焊在盾板背面，站在岸上也能看见。'],
    ['留出通道',5,'用离岸支援命中护送检查点的伏兵，自己避开这次爆炸。护送至交接。','领航时，我用掌心盖住图上的炮位。露出来那条细线就是能走的水道。今晚我要让它一直空着。'],
    ['无声回执',2,'在静默脉冲有效时完成 L2 终端接入。下载可以稍后完成，带出终端数据。','按下发报键前，我把名单上的名字都删了，只留床号。十一秒过去，耳机里终于传来一个“九”。'],
    ['临时哨位',5,'把炮台架在能看清伏兵的空地，别让集装箱挡住射线。让它命中检查点的伏兵，护送至交接。','炮台最后一枚轴承取自一辆旧轮椅。交班后我找了一枚新的，把轮椅推回了医院门口。'],
    ['灯下识人',4,'用单眼测距标记指定指挥官，亲自击败同一目标，带出调令凭证。','那张贴纸刚好遮住一块礁石。我在塔上守了六年，退潮时它像一头睡着的鲸。']
  ];
  const chapter=(b,i)=>i===1&&b.track===3?3:jobs[i][1];
  const places=['港区卸货点','指挥中心 L2','废弃医院 L1','军事基地','仓运站','港区电台'];
  const objects=['HX-17 记录仪','检修频道','十九号床牌','双层调令','白十字电池','塔台回执'];
  const side=[
    ['冷链舱单','货物栏只写了“灯具”。温控记录却写着 2 至 8 度。白鸮在页边画了一只药箱。'],
    ['寄存联','检修钥匙在商业街寄存了整整一夜。收据上有一小块干了的白漆。'],
    ['调度底单','运输车的回程一栏留着空白。司机在背面补了一行字，“我等最后一班船。”'],
    ['实验室日志','备用电源只够维持一台冷柜。值班员关掉了顶灯，把电留给了冷柜里的转运药箱。']
  ];
  const paths=[
    'M29 5 12 27h11l-5 16 19-24H26z',
    'M4 24Q24 1 44 24Q24 47 4 24ZM31 24a7 7 0 1 1-14 0 7 7 0 1 1 14 0',
    'M18 7h12v11h11v12H30v11H18V30H7V18h11z',
    'M24 5 40 11v13q-2 11-16 19Q10 35 8 24V11zM15 20h18M15 26h18',
    'M6 35 17 12l7 14 6-11 12 20zM10 41h28M24 6v7',
    'M7 24h8l4-13 7 26 6-19 3 6h7M6 41 42 7',
    'M8 39h32M16 39l5-13M32 39l-5-13M9 15h20v11H9zM29 18h13v4H29M17 15V8',
    'M24 4v12M24 32v12M4 24h12M32 24h12M39 24a15 15 0 1 1-30 0 15 15 0 1 1 30 0M23 24h2'
  ];
  const stamp=i=>'<svg class="insignia" aria-hidden="true" viewBox="0 0 48 48"><path d="'+paths[i]+'"/></svg>';
  const earned=(b,i)=>!!b.journals?.includes(i);
  const open=(b,i)=>i<6?i<b.story:i<9?b.secret.docs.includes(i-5):i===9?b.secret.lab:earned(b,i-10);
  const seen=(b,i)=>i===0?b.hxSeen:i<6&&b.fieldNotes?.includes(i+1);
  const location=i=>i<6?places[i]:i===9?'冷链实验室':'东闸 B1';
  const control=(k,t,on=false)=>'<button class="d7b'+(on?' live':'')+'" data-do="d7:'+k+'">'+t+'</button>';
  const frame=(i,txt)=>'<span class="watchMedal">'+stamp(i)+txt+'</span>';
  const names=['回声','断链','归航'];
  const total=b=>b.story+b.secret.docs.length+Number(b.secret.lab)+(b.journals?.length||0);
  let sheet=0,group=0,act=0,compare=-1,details=false;
  const current=b=>min(2,floor(b.story/2));
  function reset(b){
    group=0;act=current(b);sheet=min(5,b.story);compare=-1;details=false
  }
  function route(k,n,b){
    if(k==='journal'){sheet=10+n;group=2;compare=-1;details=true}
    else if(k==='index'){group=n;sheet=[min(5,b.story),6,10+(b.watch??manifest.data.operator)][group];compare=-1;details=true}
    else if(k==='leaf'){sheet=n;details=true}
    else if(k==='pair'){compare=compare===n?-1:n}
    else if(k==='act'){act=n;details=false}
    else if(k==='shelf'){details=false}
    else if(k==='collect'){reset(b)}
    else return false;
    return true
  }
  function overview(b){
    return '<button class="seasonEntry" data-do="d7:collect"><span>第一季　 /　静默十二秒</span><b>'+
      (b.story===6?'银线归港':'第'+['一','二','三'][current(b)]+'幕 · '+names[current(b)])+
      '</b><span>图鉴 '+total(b)+' / 18　　干员手记 '+(b.journals?.length||0)+' / 8　 ›</span></button>'
  }
  function chart(){
    return '<svg class="lampChart" viewBox="0 0 360 122" role="img" aria-label="从外湾至黑潮港，银线绕过假灯所在的礁区">'+
      '<path fill="#275069" stroke="#54839a" d="M0 0H360V24L329 25 319 16 284 31 262 18 209 46 180 34 159 8 95 24 61 16 0 32ZM0 74L47 108 126 99 151 111 201 80 228 96 265 89 360 113V122H0Z"/>'+
      '<path d="M31 64 206 40 331 67" stroke="#fc8663" stroke-dasharray="5 6" fill="none"/>'+
      '<path d="m198 32 16 16m-16 0 16-16" stroke="#ff9267" stroke-width="4"/>'+
      '<path d="M31 64Q115 99 201 64T331 67" stroke="#6ef3db" stroke-width="3" fill="none"/>'+
      '<g fill="#ffce86" stroke="none"><circle cx="31" cy="64" r="4"/><circle cx="331" cy="67" r="4"/></g>'+
      '<g font-size="13" fill="#e5fffb" stroke="none"><text x="12" y="53">外湾</text><text x="211" y="28">假灯</text><text x="289" y="89">黑潮港</text><text x="105" y="67">银线</text></g></svg>'
  }
  function stage(b){
    const end=act*2+2,done=b.story>=end,cur=current(b),n=b.story+1;
    const title=['重复的船钟','两份航图','船队归港'][act];
    const text=done?['将两个频段对齐。公开线上重复的三秒海风，遮住了检修线上的四次回执。','旧坐标把船引向礁区。对照特工留下的两份航图，银线从假灯南侧穿过。','五盏灯全部亮起。回到基地，江面上能看见返港船队的灯。'][act]:
      act>cur?'完成前一幕，再到这里查看新的线索。':['黑潮港收到失联机组的呼叫。沿着货板编号，去找这十二秒里被盖住的声音。','查清十九床的去向，核对银线转运队最后使用的灯位。','把备用电池护送到真灯，再用港区电台为船队放行。'][act];
    return '<div class="seasonBoard"><div class="watchStage"><small>第一季　 /　离线永久保留</small><h2>静默十二秒</h2>'+
      '<div class="actSteps">'+names.map((v,i)=>control('act:'+i,'0'+(i+1)+'　'+v+'　'+(b.story>i*2+1?'✓':i>cur?'未开启':(b.story%2)+' / 2'),i===act)).join('')+'</div></div>'+
      '<div class="actText"><small>0'+(end-1)+' — 0'+end+'　 /　'+title+'</small><p>'+text+'</p>'+
      (done?(act===1?chart():btn('silver:tracks',act===0?'对照频段　›':'回看双轨结局　›')):'')+
      (n<=6&&act===cur?control('brief:'+n,'下一章 · '+career.stories[n-1][0]+'　›',true):'')+
      (done?(act<2?control('act:'+(act+1),'查看下一幕　›'):encore(b)):'')+'</div></div>'
  }
  function entry(i,b){
    const owned=open(b,i);
    if(i<6)return '<small>主线物证　 /　'+location(i)+'</small><h3>'+objects[i]+'</h3>'+
      (owned||seen(b,i)?silverline.note(i+1,b):'<p>尚未发现。'+(i>b.story?'先交付前一章。':career.stories[i][1])+'</p>')+
      control('brief:'+(i+1),'查看章节　›');
    if(i<10)return '<small>地下档案　 /　'+location(i)+'</small><h3>'+side[i-6][0]+'</h3><p>'+
      (owned?side[i-6][1]:b.secret.vault?(i===9?'带回三份货运档案，进入实验室后携带日志安全撤离。':'前往东闸 B1，找到货运档案 0'+(i-5)+' 并安全撤离。'):'在正式黑潮撤离中找到商业街寄存处的检修钥匙，前往东闸 B1。')+'</p>'+
      control('go:raid','黑潮撤离 · 整备');
    const id=i-10,[name,,how,body]=jobs[id],n=chapter(b,id);
    return '<small>'+operators[id][0]+'　 /　'+operators[id][1]+'　·　'+operators[id][2]+'</small><h3>'+frame(id,name)+'</h3>'+
      (owned?'<p class="journalText">“'+body+'”</p><span class="earned">纪念章已归档</span>':'')+
      '<p>'+how+'</p><p class="fine">同一局正式黑潮撤离中达成并安全离港。'+(n?(id===1?'建议追踪第 ':'追踪第 ')+n+' 章。':'无需指定章节。')+'</p>'+
      (owned?(b.journals.length>1?control('pair:'+id,compare===id?'取消并排':'选作对照页'):''):
        control('watch:'+id,b.watch===id?'取消追踪':'追踪专长',b.watch===id)+
        (n>b.story+1?control('brief:'+(b.story+1),'先推进主线　›'):control('equipWatch:'+id,'换用'+operators[id][0]+(n?' · 第 '+n+' 章':'')+' · 整备',true)))
  }
  function render(d){
    const b=d.book,ids=group===2?Array.from({length:8},(_,i)=>10+i):group===1?[6,7,8,9,0,1,2,3,4,5]:[0,1,2,3,4,5];
    const listing=ids.map(i=>{
      const name=i<6?objects[i]:i<10?side[i-6][0]:operators[i-10][0];
      const state=open(b,i)?'已核实':seen(b,i)?'速记':i>9&&b.watch===i-10?'追踪中':'待查';
      const lead=group===2?stamp(i-10):group===1?location(i):'0'+(i+1);
      return control('leaf:'+i,'<span>'+lead+'</span><b>'+name+'</b><em>'+state+'</em>',i===sheet)
    }).join('');
    const pair=compare>=0&&group===2&&sheet!==compare+10&&earned(b,compare)&&open(b,sheet);
    return '<div class="watchRoom">'+(details?control('shelf','‹　返回三幕航程'):stage(b))+
      '<div class="indexHead"><h3>收藏图鉴　'+total(b)+' / 18</h3><div>'+['故事','地点','干员'].map((t,i)=>control('index:'+i,t,group===i)).join('')+'</div></div>'+
      (compare>=0?'<p>值班室　/　已选 '+operators[compare][0]+'。再选择一位已解锁的干员并排阅读。 '+control('pair:'+compare,'取消对照')+'</p>':'')+
      '<div class="cabinet"><div class="leafList">'+listing+'</div><div class="reading'+(pair?' pair':'')+'">'+
      (pair?'<article>'+entry(10+compare,b)+'</article>':'')+'<article>'+entry(sheet,b)+'</article></div></div></div>'
  }
  function bind(){
    const hero=$('.watchStage');
    if(hero){
      const photo=$('#quayNight').cloneNode(false);
      photo.removeAttribute('id');photo.hidden=false;photo.alt='';hero.prepend(photo)
    }
    const chosen=$('.leafList .live');
    if(chosen){
      const list=chosen.parentElement;
      list.scrollTop=max(0,chosen.offsetTop-list.clientHeight/3)
    }
  }
  function update(d,k,id){
    const b=d.book;
    if(!Number.isInteger(id)||!jobs[id]||earned(b,id))throw Error('请重新选择专长');
    if(k==='watch'&&b.watch===id){delete b.watch;return}
    b.watch=id;
    if(k==='equipWatch'){
      const n=chapter(b,id);
      if(n>b.story+1)throw Error('前章尚未交付');
      if(n)b.track=n;
      d.operator=id
    }
  }
  function crew(b,i){
    return '<p>'+control('journal:'+i,frame(i,(earned(b,i)?'纪念章 · ':'专长 · ')+jobs[i][0]),earned(b,i))+'</p>'
  }
  function encore(b){
    const i=b.watch??jobs.findIndex((_,k)=>!earned(b,k));
    if(i>=0)return control('journal:'+i,'解锁手记 · '+operators[i][0]+' / '+jobs[i][0]+'　›');
    return total(b)<18?control('index:1','寻找地下档案　›'):control('index:2','值班室 · 对照手记　›')
  }
  function related(b,n){
    const list=[[0,3],[5,1],[2,1],[7],[4,6,3],[]][n-1];
    const pick=list.find(i=>!earned(b,i));
    return pick===undefined?'':control('journal:'+pick,'同行专长 · '+operators[pick][0]+' / '+jobs[pick][0])
  }
  function briefing(d,live=false){
    const b=d.book,i=b.watch;
    if(i==null)return '';
    const [title,,how]=jobs[i],n=chapter(b,i),reason=i!==d.operator?'需切换为'+operators[i][0]:i===1?([1,2,3,5].includes(b.track)?'':'建议追踪第 2 章'):n&&n!==b.track?'需追踪第 '+n+' 章':'';
    const state=reason||(live&&sortie.ready()?(n&&i!==1?'技能条件已满足 · 完成任务并撤离':'技能条件已满足 · 保持接应并撤离'):'需在同一局安全撤离');
    return '<div class="silverNote"><small>专长　/　'+operators[i][0]+'　·　'+title+'</small><p>'+how+'<br>'+state+'</p></div>'
  }
  function news(r,history=false){
    if(!r||r.excluded||r.practice)return '';
    const i=r.operator;
    const intro=r.newJournal?frame(i,'新手记　/　'+operators[i][0]+' · '+jobs[i][0]):
      r.specialty?'专长重温 · '+jobs[i][0]:r.skillMet?'技能条件已满足，仍需同局完成指定目标并撤离。':'';
    const stage=r.actUnlocked?'第'+['','一','二','三'][r.actUnlocked]+'幕归档 · '+['','双频对照','灯位航图','银线归港'][r.actUnlocked]:'';
    if(!stage&&!intro)return '';
    const jump=r.newJournal?'d7:readNote:'+i:'d7:open:8';
    return '<div class="watchNews">'+[stage,intro].filter(Boolean).join('<br>')+
      (history?'':btn(jump,r.newJournal?'阅读手记　›':'查看赛季　›'))+'</div>'
  }
  return {reset,route,overview,render,bind,update,crew,related,encore,briefing,news}
})();
