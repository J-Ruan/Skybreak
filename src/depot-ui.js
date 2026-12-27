const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const money=v=>v.toLocaleString('en-US');
const depot=(()=>{
  let market=false,filter=0,sort=0,search='',selected='',moving='',batch=new Set(),message='',page=0,scroll=0,qty=1;
  let restoreRev=0,replacing=false,partial='',restoringLocal=false;
  const count=d=>d.stock.length+d.inbox.length+d.returns.length;
  const describe=d=>count(d)+' 件 · '+d.coins+' 币 · Lv.'+career.level(d.book.xp)+' · 交付 '+d.book.story+' 章 · 战报 '+d.book.reports.length+' 局';
  function preview(src,local=false){
    const a=archive.parse(src);
    if((a.version===1||a.version===2)&&!manifest.blocked&&(db().migrated||count(db())||db().history.length||db().book.serial||db().book.xp))throw Error('旧档仅可迁入空白新档');
    partial=a.version<3?'旧资产档缺少设置、工坊、团队记录与成长。保留此设备的设置、工坊与团队记录。':'';
    if(a.version>3)throw Error('未来版本只读，保留原文件');
    restoreRev=db().rev;restoringLocal=local;replacing=false;
    restore=local?manifest.check(a):manifest.preview(src);
    if(restore.flight||restore.active)throw Error('在途快照不可导入');
    draw()
  }
  let quote=null,restore=null,busy=false,lastPick='',lastTap=0,readOnly=false,failed=[],drag=null,focusGun='';
  const shops=['购买枪械','配件','弹药与防具','医疗','出售'],bins=['全部','枪械','防具','配件','弹药','医疗','收藏品','★','待接收'];
  const button=(k,label,on=false)=>'<button data-stock="'+k+'"'+(on?' class="on"':'')+'>'+label+'</button>';
  const db=()=>manifest.data,shop=()=>market&&filter<4;
  const owned=()=>db().stock.concat(db().inbox);
  const equip=o=>db().kit.includes(o.pid);
  const gun=()=>db().stock.find(o=>o.pid===focusGun&&o.mods)||kitOf(db()).find(o=>o.mods)||db().stock.find(o=>o.mods);
  const gunId=()=>gun()?def(gun()).gun:primaryGun();
  const config=()=>gun()?configOf(gun()):bench.read(gunId());
  const target=()=>shop()?(catalog[selected]?{key:selected,n:1}:null):owned().find(o=>o.pid===selected);
  const match=v=>v.kind==='mod'?compatible(gunId(),v.key):v.kind==='ammo'?v.key===caliber(gunId()):true;
  const brief=o=>o.mods?o.rounds+' 发　改 '+Object.keys(o.mods).length:def(o).max?o.hp+'/'+def(o).max:'×'+o.n;
  function items(){
    const list=shop()?Object.values(catalog).filter(v=>v.gun!==14&&['gun','mod','ammo head body plate','med'][filter].split(' ').includes(v.kind)).map(v=>({key:v.key,n:1})):
      market?owned():filter===8?db().inbox:db().stock.filter(o=>!filter||filter===7&&o.favorite||['','gun','head body plate','mod','ammo','med','trade',''][filter].split(' ').includes(def(o).kind));
    const terms=search.trim().toLowerCase().split(/\s+/);
    let out=search?list.filter(o=>{
      const v=def(o),hay=[v.name,o.pid,o.key,v.kind,grades[v.grade],o.locked?'锁定':'',equip(o)?'出战':'',
        v.kind==='gun'?catalog[caliber(v.gun)].name:'',...Object.values(o.mods||{}).map(a=>def(a).name),
        o.pid?clarity.rarity(o):''].join(' ').toLowerCase();
      return terms.every(q=>hay.includes(q))
    }):list;
    if(!market&&sort===5)out=out.filter(clarity.rarity);
    if(!market&&sort===6)out=out.filter(o=>!o.locked&&!equip(o));
    if(!market&&sort===7)out=out.filter(equip);
    if(!market&&sort===8)out=out.filter(o=>o.locked);
    if(sort===1){
      const rank=new Map((db().order||[]).map((id,i)=>[id,i]));
      out.sort((a,b)=>(rank.get(b.pid)??-1)-(rank.get(a.pid)??-1))
    }
    if(sort===2)out.sort((a,b)=>itemCost(b,'value')-itemCost(a,'value'));
    if(sort===3)out.sort((a,b)=>(a.hp??999)-(b.hp??999));
    if(sort===4)out=out.filter(o=>match(def(o)));
    return out
  }
  function grid(){
    const list=items();
    return list.map(o=>{
      const v=def(o),id=o.pid||o.key,price=shop()?listing(db(),o.key):null;
      const protectedItem=o.locked||equip(o);
      const state=price?!match(v)?'不适配':price.left===0?'售罄':'':o.locked?'锁定':equip(o)?'出战':db().inbox.includes(o)?'待领':o.favorite?'★':'';
      return '<button draggable="'+(!price&&!market&&filter!==8)+'" class="tile grade'+v.grade+(!market&&clarity.rarity(o)?' treasure10':'')+(selected===id?' active':'')+'" data-stock="pick:'+id+'">'+
        '<small>'+['•','Ⅱ','◆','✦'][v.grade]+' '+grades[v.grade]+'　'+state+'</small>'+itemPicture(o.key)+'<b>'+v.name+'</b><span>'+
        (price?'◈ '+money(price.cost):market?brief(o)+'　'+(protectedItem?'保护':'+'+cashOut(o)):brief(o))+'</span>'+
        (!price&&!protectedItem?'<em data-mark="'+id+'">'+(batch.has(id)?'✓':'')+'</em>':'')+'</button>'
    }).join('')+(!list.length?'<p>暂无匹配物品<br>可用免费包前往黑潮港搜集，或从市场购买。</p>':'')+
      (!market&&!filter&&!search&&!sort?'<div class="emptyBin"></div>'.repeat(db().capacity-list.length):'')
  }
  function kitPanel(){
    const d=db(),kit=kitOf(d),plan=carryPlan(kit);
    return (market?'<h3>港务商人 · Lv.'+career.rank(d.book)+'</h3><p>声望 '+d.book.story+'　交付 2 / 5 章晋级</p><div class="actions">'+
      (career.rank(d.book)>=2?button('supply','医疗 · 维修 · 5 级防护 ›'):'Lv.2 补给组')+
      (d.book.claims.shop?'已拥有港务黄':career.rank(d.book)>=3?button('coat','港务黄　◈ 1,200 ›'):'Lv.3 港务黄')+'</div>':'')+'<h3>出战整备 <small>'+plan.kg.toFixed(2)+' / 40 kg</small></h3><p>借用 · '+guns[primaryGun()].name+' + K9<br>自有估值 '+estimate(kit)+'　保费 '+kit.filter(o=>d.insured.includes(o.pid)).reduce((v,o)=>v+premium(o),0)+'</p>'+
      kit.map(o=>button('locate:'+o.pid,itemPicture(o.key)+'<span>'+def(o).name+' '+(d.insured.includes(o.pid)?'保':'')+'<br>'+brief(o)+'</span>')).join('')+
      '<div class="actions">'+button('basic','免费基础包')+button('outfit','准备出发',true)+'</div><details class="stockOptions" '+(d.plans.some(a=>a?.length)||d.recent?.length?'open':'')+'><summary>'+(d.plans.some(a=>a?.length)||d.recent?.length?'整备预设':'保存当前配装')+'</summary>'+
      [...d.plans,d.recent].map((plan,i)=>'<div class="actions">'+button('fill:'+i,(i===3?'上次':'0'+(i+1))+' · 补齐')+(i<3?button('save:'+i,'存')+button('delete:'+i,'清空'):'')+'</div><p>'+
      (plan?.length?plan.map(t=>{
        const a=d.stock.find(o=>o.pid===t.pid)||d.stock.find(o=>o.key===t.key&&!o.locked);
        const missing=Object.values(t.cfg||{}).filter(k=>!Object.values(a?.mods||{}).some(m=>m.key===k)&&!d.stock.some(o=>o.key===k&&!o.locked));
        return catalog[t.key].name+' '+(a?.locked?'锁定':!a&&catalog[t.key].kind==='trade'?'暂不可买':!a||a.n<t.n?'缺 '+(t.n-(a?.n||0)): '已有')+missing.map(k=>' · 缺'+catalog[k].name).join('')
      }).join('<br>'):'未记录')+'</p>').join('')+
      '</details><details class="stockOptions"><summary>扩容与安全箱</summary><div class="actions">'+(d.capacity<120?button('expand','扩仓 +30'):'')+(d.safeSize<3?button('safe','安全箱 +1'):'')+'</div><p>安全箱 '+d.safeSize+' 格</p></details>'
  }
  function detail(){
    const d=db(),o=target();
    if(!o)return '<h3>物品详情</h3><p>选中物品查看用途和操作。</p><details class="stockOptions"><summary>如何整理？</summary><p>双击穿戴。拖动，或点「移位」再选另一件以交换或合堆。点右上角或详情中的批选按钮，可批量出售。</p></details>';
    const v=def(o),id=v.gun,has=owned().filter(a=>a.key===v.key).reduce((t,a)=>t+a.n,0);
    let text='<h3>'+v.name+' <small>'+grades[v.grade]+'</small></h3>'+itemPicture(v.key)+
      '<p>'+(o.pid?escapeText(itemLabel(o)):'持有 '+has+' · 参考估值 '+v.value)+'<br>'+itemCost(o).toFixed(3)+' kg　每格 '+v.stack+' 件'+(o.sealed?'　未解密':'')+'</p>';
    if(o.pid)text+='<details class="stockOptions"><summary>物品编号</summary><input aria-label="物品编号" readonly value="'+o.pid+'" data-copy></details>';
    const count=(initial)=>'<label>数量 <input type="number" id="quantity" min="1" max="999" step="1" value="'+initial+'"></label>';
    if(v.kind==='gun')text+='<p>'+catalog[caliber(id)].name+'　弹容 '+derive(id,o.mods?configOf(o):{}).mag+(o.mods?'':' · 裸枪无弹')+'</p><div class="actions">'+button('try','靶场试用')+button('model','枪械改装')+button('ammo','适配弹药')+'</div>';
    if(v.kind==='med')text+='<p>'+v.seconds+' 秒速用 · 恢复 '+v.amount+' · 上限 '+(v.limit||'装备耐久')+'<br>出战已选 '+kitOf(d).filter(a=>a.key===o.key).reduce((t,a)=>t+a.n,0)+' · 距满叠差 '+(v.stack-has%v.stack)%v.stack+'</p>';
    if(v.kind==='mod'){
      const a=derive(gunId(),config()),b=derive(gunId(),{...config(),[v.slot]:v.key});
      text+='<p>'+sockets[v.slot]+' · '+v.tip+'<br>'+a.name+(match(v)?'　适配<br>弹容 '+a.mag+' → '+b.mag+'　装填 '+a.load.toFixed(2)+' → '+b.load.toFixed(2)+' s<br>举枪 ×'+a.ads.toFixed(2)+' → '+b.ads.toFixed(2)+'　后坐 '+a.kick.toFixed(2)+' → '+b.kick.toFixed(2):'　不支持该接口、弹匣或倍率')+'</p>'
    }
    if(shop()){
      const a=listing(d,v.key);
      const card='<div class="sale"><div><b>'+v.name+'</b>　单价 ◈ '+money(a.cost)+'　库存 '+(isFinite(a.left)?a.left:'充足')+'</div>'+
        count(qty)+'<p id="subtotal" role="status"></p><div class="actions">'+button('buy','预览购买',true)+(filter===2?button('armor','去维修'):'')+'</div></div>';
      return card+'<div class="stockSpecs">'+text+'</div>'
    }
    const box=d.inbox.includes(o),equipped=equip(o);
    text+='<div class="actions">'+(!box?button('star',o.favorite?'★ 已收藏':'☆ 收藏')+(!equipped?button('lock',o.locked?'解锁':'锁定'):''):'');
    if(o.locked)return text+'</div><p>保护锁已开启</p>';
    if(box)text+=button('claim','领取到仓库',true);
    else{
      text+=button('equip',equipped?'卸下':'加入出战',true);
      if(insurable(o)&&equipped)text+=button('policy',d.insured.includes(o.pid)?'取消保险':'投保 ◈ '+premium(o));
      if(['head','body'].includes(v.kind)&&o.hp<v.max)text+=button('repair','维修');
      if(o.mods){
        text+=button('load','装满')+button('unload','退弹')+button('blueprint','补齐改装缺件')+button('accessory','购买配件');
        for(const [k,m] of Object.entries(o.mods))text+='</div><p>'+sockets[k]+'　'+def(m).name+' '+shortId(m)+' · '+def(m).value+'</p><div class="actions">'+button('remove:'+k,'拆卸')+d.stock.filter(w=>w.mods&&w!==o&&!w.locked&&compatible(def(w).gun,m.key)).map(w=>button('fit:'+k+':'+w.pid,'转至 '+shortId(w))).join('')
      }
      if(v.kind==='mod'&&!equipped)text+=d.stock.filter(w=>w.mods&&!w.locked&&compatible(def(w).gun,v.key)).map(w=>button('fit::'+w.pid,'安装至 '+def(w).name+shortId(w))).join('');
      if(!equipped)text+=button('move',moving?'取消移位':'移位 / 合堆')+(o.n>1?button('split','拆分'):'')
    }
    if(!equipped)text+=button('mark:'+o.pid,batch.has(o.pid)?'取消批选':'加入批选')+'</div><p>整件回收 ◈ '+cashOut(o)+'</p>'+(o.n>1?count(qty):'')+'<div class="actions">'+button('sell','出售预览')+'</div><details class="stockOptions danger"><summary>危险操作</summary><p>丢弃没有收入，无法撤销。请先核对上方数量。</p>'+button('trash','永久丢弃')+'</details><div>';
    return text+'</div>'
  }
  function review(){
    if(!quote&&!restore)return '';
    const q=quote,d=restore;
    return '<div class="veil"><article><h3>'+(q?q.label:replacing?'最后确认 · 替换整份档案？':'核对两份档案')+'</h3>'+
      (q?(q.c.op==='trash'?'<strong>将永久移除以下物品。没有收入，无法撤销。</strong>':'')+q.lines.map(l=>'<p>'+escapeText(l)+'</p>').join('')+'<p>净占格 '+signed(q.space)+'　出战 '+q.kg.toFixed(2)+' kg<br>余额 '+money(db().coins)+' → '+money(q.coins)+'</p><strong>◈ '+signed(q.delta)+'</strong>'+
      (q.c.op==='sell'?'<label><input id="keep" type="checkbox" '+(q.c.keep?'checked':'')+'> 保留枪上附件及余弹</label>':''):
      '<p>本机　'+describe(db())+'<br>导入　'+describe(d)+'</p><p>'+partial+'恢复会回退此后的记录。完整替换前自动保存上份原件。</p>'+button('download','先下载本机备份'))+
      '<div class="actions">'+button('cancel','取消')+button(replacing&&d?'replace':'confirm',d?replacing?'确认覆盖':'继续恢复':'确认'+q.label,true)+'</div></article></div>'
  }
  document.addEventListener('focusin',e=>{if(e.target.matches?.('[data-copy]'))e.target.select()});
  // Presentation only. The quote, wallet and inventory always come from
  // the ledger. A preview, a rejected operation or a retry has no receipt.
  let counterNote='',receipt='';
  function merchant(){
    const m=document.createElement('div');
    m.className='traderArt';m.classList.toggle('still',!!pref.reduced);
    const item=target(),name=item?def(item).name:'';
    const line=quote?'核对一下清单，确认后再结账。':receipt||counterNote||
      (filter===4?'要出手的货，拿来看看。':name?name+'？先验货，再决定。':'码头刚到一批货，慢慢挑。');
    m.innerHTML='<div class="harborRain"></div><div class="lamplight"></div>'+
      '<div class="counterCaption"><small>港务商人</small><b>港区市场</b>'+
      '<span>'+escapeText(line)+'</span></div>';
    if(receipt){
      m.classList.add('signed');
      const stamp=document.createElement('em');
      stamp.textContent='已成交';
      m.querySelector('.counterCaption').append(stamp)
    }
    else if(quote)m.classList.add('check');
    else if(counterNote)m.classList.add('react');
    m.setAttribute('aria-hidden','true');
    $('.depot').prepend(m);
    counterNote=receipt=''
  }
  function draw(reset=false){
    const open=reset?[]:Array.from($$('.depot .stockOptions[open]:not(.danger)'),e=>e.firstChild.textContent);
    const expanded=$('.depot')?.classList.contains('showKit');
    if(reset)scroll=0;
    const d=db(),tabs=market?shops:bins;
    const pick=target();
    sheet('depot','', '<div class="depot" data-shop="'+(market?'yes':'no')+'" data-item="'+(pick?.key||'')+(pick?.mods?':'+pick.pid+':'+JSON.stringify(configOf(pick)).replaceAll('&','&amp;').replaceAll('"','&quot;'):'')+'" data-page="'+page+'"><header><strong>'+(market?'港区市场':'基地仓库')+'</strong>'+
      button('switch',market?'去仓库':'去市场')+button('tools',market?'港务商人':'整备与预设')+button('journal','账单 / 备份')+button('refresh','刷新')+'<b>◈ '+money(d.coins)+'　▦ '+d.stock.length+'/'+d.capacity+'</b>'+button('close','返回 ×')+'</header>'+
      '<nav class="mobileBins">'+['物品',market?'港务商人':'出战','详情'].map((a,i)=>button('tab:'+i,a,page===i)).join('')+'</nav>'+
      '<aside>'+kitPanel()+'</aside><section><nav>'+tabs.map((a,i)=>i===8&&!d.inbox.length&&filter!==8?'':button('filter:'+i,a+(i===8&&d.inbox.length?' '+d.inbox.length:''),filter===i)).join('')+
      '</nav><nav><input type="search" placeholder="搜索 · 口径或配件" id="find" value="'+escapeText(search)+'"><select id="sort">'+['格位','时间 ↓','价值 ↓','耐久 ↑','适配 '+guns[gunId()].name,...(market?[]:['高价值','可用闲置','已出战','已锁定'])].map((s,i)=>'<option '+(i===sort?'selected':'')+'>'+s+'</option>').join('')+'</select>'+
      (!market?button('sort','整理'):'')+(batch.size?button('batch','批售 '+batch.size,true)+button('clear','取消'):'')+'</nav>'+
      '<p class="statusLine">'+escapeText(message||(readOnly?'只读 · 请刷新或在账单页备份':manifest.memory?'临时存储 · 离开前请导出备份':moving?'请选择目标格 · 再点原物取消':market?'正式撤出、死亡或超时后更新报价。':'总估值 '+money(manifest.value(d))+(d.inbox.length?'　待接收 '+d.inbox.length:'')))+'</p><div id="tiles">'+grid()+'</div></section>'+
      '<aside>'+((readOnly||manifest.memory)?'<p role="alert">'+(readOnly?'只读 · 请刷新或在账单页备份':'临时存储 · 离开前请导出备份')+'</p>':'')+detail()+'</aside>'+review()+'</div>');
    if(market)merchant();
    for(const el of $$('.depot .stockOptions'))if(open.includes(el.firstChild.textContent))el.open=true;
    if(expanded&&!reset)$('.depot').classList.add('showKit');
    $('.depot [data-stock=tools]').setAttribute('aria-expanded',String(!!expanded&&!reset));
    $('#tiles').scrollTop=scroll;subtotal();
    if(quote||restore){
      for(const n of $$('.depot>:not(.veil)'))n.inert=true;
      $('#content [data-stock=cancel]').focus()
    }
  }
  function subtotal(){
    if(!$('#subtotal'))return;
    try{
      const n=+$('#quantity').value,q=quoteDeal({op:'buy',key:selected,n});
      $('#subtotal').textContent='合计 '+(-q.delta)+' · 占 '+q.space+' 格 · 新增 '+(catalog[selected].kg*n).toFixed(2)+' kg · 购买后余额 ◈ '+money(db().coins+q.delta)
    }catch(err){$('#subtotal').textContent=err.message}
  }
  function journal(){
    sheet('journal','资产记录　/　'+db().rev,'<p>'+escapeText(manifest.status())+'</p><div class="actions">'+button('download','导出完整档案')+button('old','导出旧档')+button('raw','下载原记录')+button('previous','上份可用备份')+button('rollback','恢复替换前备份')+button('return','返回')+'</div><p>切换文件路径或浏览器前请下载完整档案。仅保存在本机，不会云同步。导入前可取消，恢复整份快照会回滚历史</p><input id="importFile" type="file" accept=".json"><p id="fileError"></p>'+
      failed.map(l=>'<p>失败 · '+escapeText(l)+'</p>').join('')+db().history.map(l=>'<p>批 '+l.epoch+'　#'+escapeText(l.id.slice(-8))+'　'+escapeText(l.label)+' ×'+l.n+'<br>◈ '+signed(l.delta)+'　余额 '+l.coins+'</p>').join(''))
  }
  function locate(id){
    selected=id;market=false;filter=db().inbox.some(o=>o.pid===id)?8:0;search='';sort=0;page=2;qty=target()?.n||1
  }
  async function open(trade=false,tab=0,id='',resume=false){
    lastPick='';if(!resume){market=trade;filter=tab;search='';sort=0;selected=id||(trade&&!tab?'w0':'');page=id?2:0;batch.clear();qty=1;scroll=0}
    message=moving='';quote=restore=null;
    readOnly=!await manifest.refresh();if(readOnly)message='另一标签占用或记录未保存 · 只读，请刷新';
    if(!resume&&!selected&&!market)selected=items()[0]?.pid||'';
    draw()
  }
  function backStore(){
    if(quote||restore||moving){if(market&&quote)counterNote='这单先放下，再看看别的。';quote=restore=null;moving='';draw()}
    else if(panel==='journal')draw();
    else if(page&&getComputedStyle($('.mobileBins')).display!=='none'){page=0;draw()}
    else{home();$('#storageLink')?.focus()}
  }
  async function action(str){
    const [op,x,y]=str.split(':'),o=target();
    if(busy)return;
    if($('#tiles'))scroll=$('#tiles').scrollTop;
    if(quote||restore){
      if(!['confirm','replace','download','cancel'].includes(op))return
    }
    message='';Sound.unlock();Sound.cue('click');
    let c={op,pid:o?.pid},focus=false;
    try{
      busy=true;
      if(op==='close')return home();
      if(op==='cancel')return backStore();
      if(op==='return')return draw();
      if(op==='journal')return journal();
      if(op==='previous'||op==='rollback'){
        const src=localStorage.getItem(op==='previous'?manifest.priorKey:manifest.key+'.rollback');
        if(!src)throw Error('没有可用备份');
        return preview(src,true)
      }
      if(['download','old','raw'].includes(op)){
        const data=op==='download'?manifest.blocked?manifest.originalFile():archive.pack(db()):op==='raw'?manifest.originalFile():localStorage.getItem('skybreak.manifest.2')||localStorage.getItem('skybreak.manifest.1.backup')||localStorage.getItem('skybreak.manifest.1');
        if(!data)throw Error('没有旧版记录');
        const a=document.createElement('a');a.download='Skybreak-'+op+'-'+Date.now()+'.json';
        a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return
      }
      if(op==='refresh')return await open(false,0,'',true);
      if(op==='switch')return await open(!market);
      if(op==='armor')return await open(false,2);
      if(op==='outfit'){closeModal();modeAction('mode-raid');return await outfit()}
      if(op==='ammo'||op==='accessory'){
        if(o?.pid)focusGun=o.pid;
        await open(true,op==='ammo'?2:1,op==='ammo'?caliber(o?def(o).gun:gunId()):'');sort=4;return draw()
      }
      if(op==='tools'){
        const d=$('.depot');
        const visible=d.classList.toggle('showKit');
        const control=d.querySelector('[data-stock=tools]');
        control.setAttribute('aria-expanded',String(visible));
        if(visible)d.querySelector('aside button')?.focus();else control.focus();
        return
      }
      if(op==='tab'){page=+x;return draw()}
      if(op==='filter'){filter=+x;selected=moving=search='';qty=1;sort=0;return draw(true)}
      if(op==='clear'){batch.clear();return draw()}
      if(op==='mark'){if(batch.has(x))batch.delete(x);else batch.add(x);return draw()}
      if(op==='locate'){locate(x);return draw(true)}
      if(op==='pick'&&!moving){
        const now=performance.now();
        if(!shop()&&lastPick===x&&now-lastTap<380&&selected===x){
          lastPick='';c={op:'equip',pid:x}
        }else{
          lastTap=now;lastPick=selected=x;page=2;qty=target()?.n||1;
          if(shop()&&target()){
            const v=def(target());
            const pitch={gun:'可以先去靶场试试手感。',med:'别忘了留点急救物资。',mod:'先核对一下配件接口。',ammo:'口径要和枪对得上。'};
            counterNote=v.name+' · '+(pitch[v.kind]||'看好规格再下单。')
          }
          if(target()?.mods)focusGun=x;
          return draw()
        }
      }
      if(op==='move')page=0;
      if(op==='move'||(op==='pick'&&x===moving)){moving=moving?'':o.pid;return draw()}
      if(op==='pick'&&moving||op==='drop'){c={op:'move',pid:moving||y,to:x};moving=''}

      if(op==='model'||op==='try'){
        const cfg=o.mods?configOf(o):{},id=def(o).gun;
        if(op==='try')return start('range',{id,cfg,storeReturn:true});
        $('#rack').addEventListener('close',()=>{if(state==='menu')open(false,0,'',true)},{once:true});
        return locker.resume({id,cfg,socket:'sight'})
      }
      if(readOnly&&!restore)throw Error('只读状态，请先刷新');
      if(op==='confirm'||op==='replace'){
        if(restore){
          if(!replacing&&(count(db())||db().rev>1||manifest.blocked)){replacing=true;return draw()}
          if(replacing&&op!=='replace')return;
          await manifest.restore(restore,restoreRev);restore=null;readOnly=false
        }else{
          await confirmDeal(quote);
          if(market&&['buy','sell'].includes(quote.c.op))
            receipt=(quote.c.op==='buy'?'货已入库':'已收货')+'　◈ '+signed(quote.delta)
        }
        quote=null;batch.clear();message='已确认 · '+manifest.status()
      }else{
        if(['buy','split','sell','trash'].includes(op))Object.assign(c,{key:o.key,n:qty});
        if(['fill','save','delete'].includes(op))c.slot=+x;
        if(op==='load')c.n=999;
        if(op==='remove'||op==='fit')Object.assign(c,{slot:x,to:y});
        if(op==='batch')c={op:'sell',ids:[...batch]};
        const q=quoteDeal(c);
        if(['sell','buy','trash','repair','policy','expand','safe','fill','save','delete','blueprint','basic','coat','supply'].includes(c.op))quote=q;
        else{await confirmDeal(q);batch.clear();message=q.label+' · 已完成'}
      }
      if(!quote&&!target()){selected='';page=0}
      if(!quote&&target()?.pid)qty=min(qty||1,target().n)
    }catch(err){
      message=err.message;failed.unshift(op+' · '+message);failed.length=min(10,failed.length);
      quote=restore=null;page=0;
      if(panel==='journal'){$('#fileError').textContent=message;return}
    }finally{busy=false}
    draw()
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-stock]');
    if(b)action(e.target.dataset.mark?'mark:'+e.target.dataset.mark:b.dataset.stock)
  });

  document.addEventListener('dragstart',e=>{const a=e.target.closest('.tile');if(a){drag=a.dataset.stock.slice(5);e.dataTransfer.setData('text/plain',drag)}});
  function hideCompare(){$('#compare10')?.remove()}
  document.addEventListener('dragover',e=>{
    if(!drag||panel!=='depot')return;
    const tile=e.target.closest('.tile');
    if(!tile){hideCompare();return}
    e.preventDefault();
    const id=tile.dataset.stock.slice(5);
    if(id===drag){hideCompare();return}
    const find=key=>db().stock.find(o=>o.pid===key);
    let el=$('#compare10');
    if(!el){el=document.createElement('div');el.id='compare10';modal.append(el)}
    if(el.dataset.over!==id){
      el.dataset.over=id;el.innerHTML=turnaround.compare(find(drag),find(id))
    }
    el.style.left=clamp(e.clientX>innerWidth/2?e.clientX-354:e.clientX+18,6,innerWidth-340)+'px';
    el.style.top=clamp(e.clientY-110,8,innerHeight-275)+'px'
  });
  document.addEventListener('drop',e=>{hideCompare();const a=e.target.closest('.tile');if(drag&&a){e.preventDefault();action('drop:'+a.dataset.stock.slice(5)+':'+drag)}drag=null});
  document.addEventListener('dragend',()=>{drag=null;hideCompare()});
  document.addEventListener('input',e=>{
    if(e.target.id==='find'){search=e.target.value;$('#tiles').innerHTML=grid()}
    if(e.target.id==='quantity'){qty=e.target.valueAsNumber;subtotal()}
  });
  document.addEventListener('change',async e=>{
    if(e.target.id==='sort'){sort=e.target.selectedIndex;draw(true)}
    if(e.target.id==='keep'){
      try{quote=quoteDeal({...quote.c,keep:e.target.checked});draw()}catch(err){message=err.message;quote=null;page=0;draw()}
    }
    if(e.target.id==='importFile'&&e.target.files.length){
      try{
        if(e.target.files[0].size>archive.limit)throw Error('档案超过 2 MiB');
        const source=await e.target.files[0].text();
        if(panel!=='journal')return;
        preview(source)
      }catch(err){$('#fileError').textContent='未导入 · '+err.message}
    }
  });
  return {open,back:backStore}
})();
