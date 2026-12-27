// The base is part of the manifest. Successful raids award building materials once.
const homeport=(()=>{
  const perks=['每级额外修复一件','每级增加一份急救包','解密任务，每级追加 2 建材','每级增加 30 格','首次入藏时每级奖励 1 建材','每级解锁一段回忆','每级额外奖励 1 事件建材','每级多显示 5 场行动'];
  const rooms=['武器工作台','医疗室','情报中心','仓库','陈列室','休息室','无线电台','战绩墙'];
  const notes=['武器与改装方案保存在军械库。消耗 1 建材可修复一件未锁定的受损防具。','用 1 建材制作一份急救包。','解码失联信号后，带回任一件收藏品，解锁机长的最后留言。','升级后增加 30 格，最多 120 格。','带回的藏品自动登记，售出后仍可查看拓本。','听听当班干员对这座港口的回忆。','选定一个事件，下一次正式撤离必定出现。','查看最近的战报与竞争者动向。'];
  const lines=['那条航线，我闭着眼也能飞。可那天有人把灯关了。','我在十九床旁守了一夜。醒来的第一个问题是，飞机降落了吗？','雷声里有一段规律的敲击。有人在用应急频道。','他们把撤离点标在跑道尽头。那地方我熟。','那枚硬币上还有一道弹痕，是我替他挡的。','航灯亮了三次。第四次，是有人在回答。','我在货箱里找到一张没寄出的明信片。','黑潮港从来没有真正安静过。'];
  const fresh=()=>({supply:0,finds:0,levels:Array(8).fill(0),radio:-1,secret:false});
  const read=d=>d.harbor||fresh();
  function validate(d){
    const h=d.harbor;if(h===undefined)return;
    if(!h||![h.supply,h.finds,h.radio].every(Number.isSafeInteger)||h.supply<0||h.finds<0||h.finds>127||h.radio< -1||h.radio>7||typeof h.secret!=='boolean'||!Array.isArray(h.levels)||h.levels.length!==8||h.levels.some(v=>![0,1,2].includes(v)))throw Error('归港记录异常')
  }
  function settle(d,r,items){
    const t=s.raid?.id===r.id&&s.raid.tide;if(!t)return;
    const h=d.harbor??=fresh(),old=h.finds;
    if(r.success){
      for(const o of items)if(o.key.startsWith('relic'))h.finds|=1<<Number(o.key.slice(5))
    }
    const supply=r.success?1+min(5,items.filter(o=>o.owner==='find').length):0;
    const bounty=r.success?t.done*(1+h.levels[6])+(h.finds!==old?h.levels[4]:0):0,secret=!!(r.success&&!h.secret&&h.levels[2]&&items.some(o=>o.key.startsWith('relic')));
    h.supply+=supply+bounty+(secret?2+2*h.levels[2]:0);h.secret||=secret;
    r.tide={supply,bounty,secret:secret?2+2*h.levels[2]:0,newFinds:h.finds^old,escaped:t.escaped,done:t.done};
  }
  const art=i=>'<span class="relic9" aria-hidden="true">'+['◷','▣','▤','◉','⚿','◈','✧'][i]+'</span>';
  const summary=r=>r?.tide?'<p class="tide9">暗流　事件完成 '+r.tide.done+'　竞争者撤离 '+r.tide.escaped+'　建材 +'+(r.tide.supply+r.tide.bounty+r.tide.secret)+'</p>':'';
  let room=4,busy=false;
  const button=(k,label)=>'<button data-do="port9-'+k+'">'+label+'</button>';
  function show(note=''){
    const d=manifest.data,h=read(d),lv=h.levels[room];
    const body=[
      button('weapon','军械库 ›')+button('fix','修复防具 · 1'),
      button('aid','制作急救包 · 1')+button('depot','整理药品 ›'),
      '<p>'+(h.secret?'机长留言　「记录器里有两架飞机的呼号。有人替我们飞完了最后一程。」':lv?'隐秘任务 · 带回一件藏品 / 奖励 '+(2+2*lv)+' 建材':'升级设施以解密新任务')+'</p>',
      button('depot','进入仓库 · '+d.stock.length+' / '+d.capacity),
      '<div class="relicGrid">'+relics.map(([n,line],i)=>'<article class="'+(h.finds>>i&1?'found':'')+'">'+art(i)+'<b>'+n+'</b><p>'+(h.finds>>i&1?line:'黑潮港 · 未发现')+'</p></article>').join('')+'</div>',
      '<p>'+operators[d.operator][0]+'　/　'+d.stats[d.operator].runs+' 次出勤</p>'+button('talk','交谈'),
      '<div class="frequency9">'+undertow.names.map((n,i)=>button('tune'+i,(h.radio===i?'✓ ':'')+n)).join('')+button('tune-1','恢复随机')+'</div>',
      d.book.reports.slice(0,5+5*lv).map(r=>'<p>'+escapeText(r.result)+'　/　'+r.kills+' 击败　·　'+clockText(r.duration)+'</p>'+summary(r)).join('')||'<p>暂无战报</p>'
    ][room];
    sheet('homeport','归港　/　基地设施','<section class="harbor9"><header>SKYBREAK　·　09　　 建材 '+h.supply+'　/　图鉴 '+relics.filter((_,i)=>h.finds>>i&1).length+' / 7</header><nav>'+
      rooms.map((n,i)=>'<button data-do="port9-room'+i+'" aria-pressed="'+(room===i)+'">'+n+' <small>Lv.'+(1+h.levels[i])+'</small></button>').join('')+
      '</nav><h3>'+rooms[room]+'</h3><p>'+notes[room]+'　'+perks[room]+'</p>'+body+'<p role="status">'+escapeText(note)+'</p><footer>'+
      (lv<2&&(room!==3||d.capacity<120)?button('build','升级 · '+(lv+1)*2+' 建材'):'')+btn('menu','返回基地')+'</footer></section>')
  }
  async function action(k){
    if(state!=='menu'||busy)return;
    if(k.startsWith('room')){room=+k.at(-1);show();return}
    if(k==='talk'){Sound.speak(manifest.data.operator);show(lines[manifest.data.operator]+['',' 后来我收到一封没有邮戳的信。',' 后来我收到一封没有邮戳的信。信里只有一把旧城区钥匙。'][read(manifest.data).levels[5]]);return}
    if(k==='depot'){home();depot.open(false,room===1?5:0);return}
    if(k==='weapon'){home();$('#rackLaunch').click();return}
    busy=true;
    try{
      await manifest.update(manifest.data.rev,d=>{
        const h=d.harbor??=fresh();
        if(k.startsWith('tune')){h.radio=+k.slice(4);return d}
        const price=k==='build'?(h.levels[room]+1)*2:1;
        if(h.supply<price)throw Error('建材不足，正式撤离可获得建材');
        if(k==='build'&&h.levels[room]<2){
          if(room===3){if(d.capacity>=120)throw Error('已达容量上限');d.capacity+=30}
          h.levels[room]++
        }else if(k==='aid'){
          if(d.stock.length>=d.capacity)throw Error('请先腾出一格');d.stock.push(mint('aid',1+h.levels[1]))
        }else if(k==='fix'){
          const batch=d.stock.filter(o=>!o.locked&&def(o).max&&o.hp<def(o).max).slice(0,1+h.levels[0]);
          if(!batch.length)throw Error('没有需要修理的未锁定防具');for(const o of batch)o.hp=def(o).max
        }else throw Error('设施已满级');
        h.supply-=price;return d
      });
      if(panel==='homeport')show('已保存')
    }catch(e){if(panel==='homeport')show(e.message)}finally{busy=false}
  }
  return {show,action,validate,settle,art,summary}
})();
