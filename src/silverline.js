// The field, dispatch, archive and receipts share one source of story text.
// Chapter completion still comes exclusively from missions.finish and career.apply.
const silverline=(()=>{
  const files=[null,
    {contact:1,title:'十二秒海风',next:'指挥中心 L2，追查公共频道的改写记录。',
     close:'同一声船钟响了四次。有人把三秒的海风，放了四遍。'},
    {contact:5,title:'十九，已接收',lead:'幽灵从重复的船钟里分出一条检修频道。去指挥中心，取回两个频道的原始记录。',
     clue:'公共频道的船钟在循环，检修线上却有四组不同的脉冲。',field:'公共线是海风。看下面那条脉冲。',
     close:'我只敢给他们十二秒。再久一点，监听站就能找到发报的位置。',fact:'检修回执的最后一行写着“19，已接收”。那是银线医疗转运名单上的床号。',
     retry:'在终端 4 米内累计下载 12 秒，带着终端数据撤离。',next:'废弃医院 L1，核对十九床的病历。'},
    {contact:2,title:'空床点名',lead:'十九床在失联当晚办过转运，医院却没有出院记录。白鸮请你去西侧病区查一枚信标。',
     clue:'病床已搬空。倒挂的十九号牌下，信标仍在回应。',field:'我把信标留给了特工。去找救援箱。',
     close:'那晚我拿空床的信标点名。每亮一次，就有一个人上了船。',fact:'特工把两份航图塞在救援箱夹层。两图上同一座引航灯，位置却差了一个海湾。',
     retry:'先查病历，再核对西侧信标，最后带出本局银线救援箱。',next:'军事基地，找出是谁改了灯位。'},
    {contact:7,title:'礁石上的灯',lead:'两份航图只有灯位不同。军事基地的指挥官随身携带着更换灯标的调令。',
     clue:'揭开调令的坐标贴纸，底下还有一对旧坐标。',field:'我守过那座灯塔。那盏灯只照得见礁石。',
     close:'把船往那盏假灯上引，就是把整支船队送进封锁区。',fact:'调令背面夹着监听站的截报。“机组识别假灯，关闭应答。外湾迫降，全员离机。”',
     retry:'亲自击败指定指挥官，取回他掉落的调令凭证并撤离。',next:'仓运站，把电池送到真正的引航灯。'},
    {contact:6,title:'外湾来电',lead:'真灯已断电。把带有白十字的备用电池送过两处检查点，给外湾一个回港信号。',
     clue:'车上的蓄电池喷着白十字，批号和 HX-17 的货板一致。',field:'认准白十字。离车别超过九米。',
     close:'灯亮了。外湾有人拿手电，朝我们回了三下。',fact:'交接单后附着特工的回执。“已与失联机组汇合。船队在外湾等塔台放行。”',
     retry:'步行跟车，保持 9 米以内。交接完成后，自己也要撤离。',next:'港区电台，用经典战术守住五波，向船队放行。'},
    {contact:2,title:'银线归港',lead:'外湾船队已经看见真灯。接通港区电台，把机组的记录送回塔台，守到最后一盏灯亮起。',
     clue:'电台接通了。每守过一波，塔台就收到一段航路。',field:'我守着接收机。等最后一盏灯。',
     close:'十九床，收到。今天交班，有人来接了。',fact:'第五盏灯亮起。失联机组和特工随船队抵港。第一位报到的，是十九床。',
     retry:'在经典战术中接通电台，亲自击败第五波主宰并通关。'}
  ];
  const label=(f,id)=>operators[f.contact][0]+(id===f.contact?' · 我':'');
  const delivered=(f,id)=>label(f,id)+'　“'+f.close+'”'+(f.fact?'<br>'+f.fact:'');
  function note(n,b,brief=false){
    if(n===1)return induction.log(b);
    if(n>b.story+1||!files[n])return '';
    const f=files[n],done=n<=b.story,seen=done||b.fieldNotes?.includes(n);
    const body=done&&!brief?delivered(f,manifest.data.operator):f.lead;
    return '<div class="silverNote"><small>银线　 /　'+(done&&!brief?f.title:'行动缘起')+'</small><p>'+body+'</p>'+
      (seen&&!brief?'<details><summary>现场速记 · '+operators[f.contact][0]+'</summary><p>'+f.clue+'<br>'+label(f,manifest.data.operator)+'　“'+f.field+'”</p></details>':'')+'</div>'
  }
  function record(m){
    if(m.observed)return;
    m.observed=true;
    if(manifest.data.book.story<m.chapter&&!manifest.data.book.fieldNotes?.includes(m.chapter))m.captionUntil=s.time+6
  }
  function caption(m){
    if(!(s.time<m.captionUntil)||s.surge||s.msgT||s.raid?.holding||p.pain||s.banner||s.clear||Sound.subtitle()||s.raid?.left<15||devices.some(q=>q.kind==='grenade'&&q.obj.position.distanceTo(p.eye)<8.8))return '';
    const f=files[m.chapter];
    return label(f,s.run.operator)+'　'+f.field
  }
  function report(r,history=false){
    const n=r?.chapter,f=files[n];
    if(!Number.isInteger(n)||!f||r.excluded||r.practice||r.mode!==(n===6?'classic':'raid'))return '';
    if(n===1&&!history)return induction.report(r);
    if(n===1)return '<p class="hxNote">'+(r.storyDone?delivered(f,r.operator):r.hxSeen?'现场速记 · 货板红漆下露出半个“医”字。':'尚未核实 HX-17。')+'</p>';
    const title=r.storyDone?f.title:r.storyStop==='cart'?'运输车损毁':r.success?(n===6?'守住港区，电报未交付':'安全撤离，主线未交付'):r.observed?'现场速记已保留':'行动未完成';
    const why={radio:'电台没有接通。',boss:'需要亲自击败第五波主宰。',escort:'运输车尚未完成交接。',order:'本局未亲自击败指挥官。',cart:'运输车未能抵达交接点。',item:'本局任务物证未随身带出。'};
    const lamps=r.storyDone&&n===6?'<div aria-label="五盏引航灯全部点亮" class="arrival">'+('<i></i>'.repeat(5))+'</div>':'';
    const body=r.storyDone?delivered(f,r.operator)+(f.next?'<br>下一站 · '+f.next:'<br>双轨记录已归档，可对照公开与检修频道。'):
      (r.observed?f.clue+'<br>':'')+(why[r.storyStop]||'')+f.retry;
    if(history)return '<div class="silverNote"><small>'+title+'</small><p>'+body+'</p></div>';
    const next=r.storyDone?n+1:n;
    return '<article class="signalCard">'+lamps+'<small>云港档案　 /　0'+n+'　'+career.stories[n-1][0]+'</small><h3>'+title+'</h3><p>'+body+'</p></article>'+
      (next===7?btn('silver:tracks','对照十二秒 · 回看双轨记录',true):
       next===6?btn('silver:final','终章简报 · 经典战术五波',true):
       btn('silver:go:'+next,(r.storyDone?'下一章 · ':'重新整备 · ')+career.stories[next-1][0],true))
  }
  function action(k){
    if(k==='silver:tracks'){
      if(manifest.data.book.story<2)return true;
      const inSeason=!!$('.files7[data-tab="8"]');
      if(state!=='menu')home();
      sheet('summary','静默十二秒',tracks(manifest.data.book.story===6)+btn(inSeason?'d7:open:8':'d7:open:1',inSeason?'返回赛季':'返回云港档案')+btn('menu','返回基地'));
      return true
    }
    if(/^silver:go:[2-5]$/.test(k)){
      home();return dossier.action('d7:start:'+k.at(-1))
    }
    if(k!=='silver:final')return false;
    if(manifest.data.book.story>=5){
      if(state!=='menu')home();
      sheet('summary','夺回云港',note(6,manifest.data.book,true)+
        '<p>经典五波 · 战术模式　/　无需仓库装备</p><p>先去港区接通电台，再击败第五波主宰并通关。每通过一波，塔台会亮起一盏灯。</p>'+
        btn('d7:start:6','开始终章 · 经典战术',true)+btn('menu','稍后再来'))
    }
    return true
  }
  function tracks(finale){
    // Text tracks are unlocked by the story itself, never by reading a report.
    const band=(id,title)=>'<button type="button" data-track="'+id+'" aria-pressed="'+(id===0)+'">'+title+'</button>';
    const words=[['海风，远处一声船钟。','海风，远处一声船钟。','海风，远处一声船钟。','海风，远处一声船钟。'],
      ['白鸮　七床，已登船。','白鸮　十二床，带氧气。','夜刃　还有三秒。十九床？','特工　十九，已接收。']];
    if(!finale)words[1]=['脉冲 01　／　来源隐藏','脉冲 02　／　来源隐藏','脉冲 03　／　来源隐藏','回执　十九，已接收。'];
    const scope=i=>{
      const wave=Array.from({length:128},(_,n)=>{
        const u=n%32,j=floor(n/32);
        const h=i?(u>4&&u<26&&u%[6,4,3,5][j]<2?10+5*j:2):(2+23*exp(-u/11)*abs(cos(u*1.3)));
        return 'M'+(n*4+2)+' '+(30-h)+'v'+(2*h)
      }).join('');
      return '<svg aria-hidden="true" viewBox="0 0 512 60"><path d="'+wave+'" stroke="currentColor" stroke-width="2.6"/></svg>'
    };
    const rows=words.map((group,i)=>'<div class="trackText" '+(i?'hidden':'')+'>'+scope(i)+group.map((line,j)=>
      '<div><time>00:0'+3*j+'</time><span>'+line+'</span></div>').join('')+'</div>').join('');
    return '<section class="logTracks"><small>'+(finale?'银线归港':'终端数据')+'　 /　HX-17　·　00:12</small><div class="switchTrack">'+band(0,'公开频道')+band(1,'检修频道')+'</div>'+rows+'<p>同一段十二秒，两个频道。切换频道对照字幕。</p></section>'
  }
  document.addEventListener('click',e=>{
    const link=e.target.closest('.logTracks [data-track]');
    if(!link)return;
    const page=link.closest('.logTracks');
    page.querySelectorAll('[data-track]').forEach(b=>b.setAttribute('aria-pressed',b===link));
    page.querySelectorAll('.trackText').forEach((a,i)=>a.hidden=i!==+link.dataset.track)
  });
  return {note,record,caption,report,action}
})();
