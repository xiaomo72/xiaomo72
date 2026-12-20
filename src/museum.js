/* Archive presentation. Ownership and sharing use the existing cabinet and account flows. */
const Museum=(()=>{
 const $=id=>document.getElementById(id);
 const shown=new Map(),scrolls=new Map(),names={common:'普通',uncommon:'进阶',rare:'稀有',epic:'史诗',legend:'大金',mythic:'大红',prismatic:'幻彩'};
 let mode='case',filter='all',current,bridge,detail=null,logged=false,index=0,returnKey='';
 const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const money=n=>Number(n||0).toLocaleString('zh-CN');
 const ids={corn_cob:'活动材料',songfish:'限时活动'};
 // Grade symbols and identity always come from the catalog rarity, never limited/event flags.
 const marks={
  prismatic:'<path d="M10 2 18 8 10 18 2 8Z"/><path d="m2 8 8 2 8-2M10 2v8l-4 3m4-3 4 3"/>',
  mythic:'<path d="M10 2c.5 4.4 6.6 6 6.6 10a6.6 6.6 0 0 1-13.2 0c0-2.6 1.3-4.6 3-6 .2 1.7.7 2.4 1.4 2.7C9 6.9 10 4.5 10 2Z"/><path d="M10 10.7c1.2 1.6 2.3 2.6 2.3 3.8a2.3 2.3 0 0 1-4.6 0c0-1.1.9-2.1 2.3-3.8Z"/>',
  legend:'<path d="m10 4 1.6 3 3.1.5-2.4 2.1.6 3.4-2.9-1.7-2.9 1.7.6-3.4-2.4-2.1 3.1-.5Z"/><path d="M4 11c-.2 3 2 5 5 5.5M16 11c.2 3-2 5-5 5.5M3 13l2-.7m-1 2.8L6 14m11-1-2-.7m1 2.8-2-1.1"/>'
 };
 const gradeOrder=['prismatic','mythic','legend'];
 const symbol=r=>marks[r]?'<svg viewBox="0 0 20 20" aria-hidden="true" class="mu-grade-mark" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">'+marks[r]+'</svg>':'';
 const key=()=>mode==='case'?'case':filter;
 const stash=()=>Array.isArray(current?.stash)?current.stash:[];
 const owned=id=>id===QueenEdition.id?[QueenEdition.owned()].filter(Boolean):stash().filter(it=>it.id===id);
 const history=id=>!!current?.discovered?.includes(id)||owned(id).length>0;
const caption=(it,def)=>QueenEdition.is(it)?QueenEdition.numberName(it):def.name;
const group=def=>def.limitedEdition?'limited':ids[def.id]?'event':def.rarity;
const stamp=def=>def.limitedEdition?'限量编号':ids[def.id]||names[def.rarity]||'藏品';
 const label=(def,it,extra='')=>it?(it.exhibited?'展在柜中':'已拥有'):history(def.id)?'已收录 · 未持有':'未收录';
 function remember(){
  const el=$('muScroll'),root=$('museumScreen');
  if(el&&root&&!root.classList.contains('hidden'))scrolls.set(key(),el.scrollTop);
 }
 function entry(def,it){
  const k='m'+(++index);
  shown.set(k,{def,it});
  return k;
 }
 const tier=def=>esc(group(def));
 const chip=def=>{
const extra=def.limitedEdition||ids[def.id];
  if(marks[def.rarity])return '<span class="mu-chip '+esc(def.rarity)+'">'+symbol(def.rarity)+names[def.rarity]+'</span>'+
   (extra?'<span class="mu-chip '+tier(def)+'">'+esc(stamp(def))+'</span>':'');
  return '<span class="mu-chip '+tier(def)+'">'+esc(stamp(def))+'</span>';
 };
 const gradeStrip=()=>'<nav class="mu-grade-strip" aria-label="按稀有度筛选">'+gradeOrder.map(r=>
  '<button type="button" class="grade-'+r+'" data-mu="filter" data-filter="'+r+'" aria-label="只看'+names[r]+'" aria-pressed="'+(filter===r)+'">'+symbol(r)+names[r]+'</button>').join('')+'</nav>';
 function card(def,it=null){
  const k=entry(def,it),found=history(def.id),hidden=def.id==='open_weights'&&!found;
  const status=label(def,it);
  return '<button class="mu-card tier-'+tier(def)+' grade-'+esc(def.rarity)+(found?'':' unfound')+'" type="button" data-mu="item" data-key="'+k+'" data-item="'+esc(def.id)+'" data-rarity="'+esc(def.rarity)+'" aria-label="'+esc((hidden?'未收录的极秘藏品':caption(it,def))+'，'+(names[def.rarity]||'藏品')+'，'+status)+'">'+
   '<span class="mu-meta">'+chip(def)+'<span class="mu-status '+(it?'owned':'')+'">'+esc(status)+'</span></span>'+
   '<span class="mu-art">'+bridge.art(it||def,hidden?'locked':'museum')+'</span>'+
'<b>'+esc(hidden?'？？？极秘藏品':def.name)+'</b>'+QueenEdition.serialBadge(it)+'<span class="mu-money">'+money(it?.value??def.value)+' 金币</span></button>';
}
function feature(def){
const it=owned(def.id)[0],k=entry(def,it);
return '<button type="button" class="mu-feature" data-rarity="'+esc(def.rarity)+'" data-mu="item" data-key="'+k+'" data-item="'+def.id+'" aria-label="'+esc(caption(it,def)+'，'+label(def,it))+'">'+
'<span class="mu-place">'+bridge.art(it||def,'museum')+'</span>'+
'<span class="mu-copy">'+chip(def)+' <span class="mu-status '+(it?'owned':'')+'">'+label(def,it)+'</span><b>'+esc(def.name)+'</b>'+
'<p><strong>10,000</strong> 金币</p><p>'+ (it?QueenEdition.serialBadge(it):'发行编号 01 至 10')+'</p></span><span class="mu-arrow" aria-hidden="true">›</span></button>';
 }
 function catalog(){
const rank=x=>x.limitedEdition?0:marks[x.rarity]?1:ids[x.id]?2:3;
  const defs=[LOOT_BY_ID.tide_queen_memento,...LOOT_ITEMS].sort((a,b)=>rank(a)-rank(b)||(RARITY_ORDER[b.rarity]||0)-(RARITY_ORDER[a.rarity]||0)||b.value-a.value);
const matching=defs.filter(d=>filter==='limited'?d.limitedEdition:filter==='event'?!!ids[d.id]:filter==='owned'?owned(d.id).length>0:marks[filter]?d.rarity===filter:true);
const front=LOOT_BY_ID[QueenEdition.id],lead=filter==='all'&&front?feature(front):'';
const list=matching.filter(d=>!lead||d.id!==front.id);
const title={all:'藏品图鉴',limited:'限量发行',event:'活动与兑换',owned:'现在拥有',prismatic:'幻彩藏品',mythic:'大红藏品',legend:'大金藏品'}[filter];
  const gradeNav=filter==='all'||marks[filter]?gradeStrip():'';
  const head='<div class="mu-section-title"><h2>'+title+'</h2><small>'+matching.length+' 种 · 点图看详情</small></div>';
  if(!matching.length)return head+'<div class="mu-emptiness"><mark>◇</mark><h2>'+ (filter==='owned'?'这里还没有实物':'此分类暂时空着') +'</h2><p>成功带出的藏品会在这里出现。</p><button type="button" class="mu-secondary" data-mu="filter" data-filter="all">查看全部藏品</button></div>';
return gradeNav+lead+head+'<div class="mu-grid">'+list.map(d=>{
   const copies=owned(d.id);
return filter==='owned'&&d.limitedEdition?copies.map(it=>card(d,it)).join(''):card(d,copies[0]);
  }).join('')+'</div>';
 }
 let roomBuying=false;
 let roomTarget=-1,roomFilter=-1,roomReturn=-1,pickItems=[];
 function chooseRoom(slot=-1){
   roomTarget=Number.isInteger(slot)&&slot>=0&&slot<RoomSlots.count(current)?slot:-1;
   roomReturn=roomTarget;
   roomFilter=roomTarget>=0?RoomSlots.wing(current,roomTarget):-1;
   if($('muDetail').open)$('muDetail').close();
   paintRoomPicker();
   if(!$('roomPicker').open)$('roomPicker').showModal();
 }
 function paintRoomPicker(){
   const slots=RoomSlots.resolve(current),target=slots[roomTarget];
   const matches=RoomSlots.known(current).filter(it=>it!==target&&(roomFilter<0||RoomSlots.category(LOOT_BY_ID[it.id].rarity)===roomFilter));
   pickItems=matches.sort((a,b)=>Number(!!a.exhibited)-Number(!!b.exhibited)||b.value-a.value);
   const w=RoomSlots.wings[roomFilter];
   const filters=roomTarget<0?'<nav class="room-pick-tabs" aria-label="筛选可上架的藏品">'+
     [{name:'全部'},...RoomSlots.wings].map((x,i)=>'<button type="button" data-mu="room-filter" data-pos="'+(i-1)+'" aria-pressed="'+(roomFilter===i-1)+'">'+x.name+'</button>').join('')+'</nav>':'';
   $('roomPickerBody').innerHTML='<header class="room-pick-title"><div><h2 id="roomPickerTitle">'+(roomTarget<0?'挑选藏品':(target?'更换藏品':'摆进展位'))+
    '</h2><p>'+(roomTarget<0?'优先放入同品阶的空位。':('展位 '+String(roomTarget+1).padStart(2,'0')+' · '+w.name+' · '+w.tag))+'</p></div><button type="button" data-mu="room-pick-close" aria-label="关闭挑选">关闭</button></header>'+
    filters+'<div class="room-options">'+(pickItems.length?pickItems.map((it,j)=>{
     const def=LOOT_BY_ID[it.id],idx=slots.indexOf(it);
     return '<button type="button" class="room-choice" data-mu="room-assign" data-pos="'+j+'">'+bridge.art(it,'thumb')+
      '<span><b>'+esc(def.name)+'</b><small>'+esc(RoomView.names[def.rarity]||'藏品')+' · '+money(it.value)+' 金币</small></span><em>'+(idx<0?'仓库':'展位 '+String(idx+1).padStart(2,'0'))+'</em></button>';
    }).join(''):'<p class="room-empty-msg">仓库里暂时没有符合的实物。</p>')+'</div>';
   $('roomAlert').textContent='';
 }
 function placeAt(n,uid){
   const issue=bridge.place(n,uid);
   if(issue){
     const note=$('roomPicker').open?$('roomAlert'):$('muNotice');
     if(note)note.textContent=issue;
     return false;
   }
   return true;
 }
 function paintExpand(){
   const count=RoomSlots.count(current),loggedIn=bridge.isLoggedIn();
   const ready=loggedIn&&(bridge.hasPending()||count<RoomSlots.MAX&&current.money>=RoomSlots.COST);
   $('roomExpandBody').innerHTML='<header class="room-pick-title"><div><h2 id="roomExpandTitle">扩建收藏室</h2><p>已开放 '+count+' / 16 位 · 金币 '+money(current.money)+'</p></div><button type="button" class="room-expand-close" data-mu="room-expand-close">关闭</button></header>'+
     '<div class="room-expand-options">'+RoomSlots.order.map(i=>{const w=RoomSlots.wings[i];return '<section style="--tone:'+w.accent+'"><div><strong>'+w.name+'</strong><small>'+w.tag+' · '+RoomSlots.wingSlots(current,i).length+' 位</small></div><button type="button" data-mu="room-buy" data-pos="'+i+'" aria-label="'+w.name+'：花费100万加一个展位" '+(ready?'':'disabled')+'>100 万 / ＋1 位</button></section>';}).join('')+'</div>';
   $('roomExpandNote').textContent=!loggedIn?'请先登录，扩建才会保存到账号。':ready?'':count>=RoomSlots.MAX?'已达到十六个展位的上限。':'金币不足 100 万。';
 }
 function openRoomItem(n){
   const it=RoomSlots.resolve(current)[n];
   if(!it){chooseRoom(n);return;}
   const def=LOOT_BY_ID[it.id];if(!def)return;
   roomReturn=n;returnKey=def.id;detail={def,uid:it.uid,slot:n};describe();
   $('muDetail').showModal();MuseumFX.show($('muDetail'),def.id,true);
 }
 function draw(){
  const pane=$('muContent');if(!pane||!current)return;
  shown.clear();
  $('muArchiveCount').textContent=(LOOT_ITEMS.filter(x=>history(x.id)).length+Number(!!QueenEdition.owned()))+'/'+(LOOT_ITEMS.length+1);
  $('muCaseCount').textContent=RoomSlots.resolve(current).filter(Boolean).length+'/'+RoomSlots.count(current);
  for(const b of $('muModes').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
  for(const b of $('muFilters').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.filter===filter));
  $('muFilters').hidden=mode==='case';
  $('museumScreen').dataset.roomMode=mode;
  pane.innerHTML=mode==='case'?RoomView.view(current,bridge)+(QueenEdition.owned()?feature(LOOT_BY_ID[QueenEdition.id]):''):catalog();
  if(mode==='case')RoomView.attach();
  $('muScroll').scrollTop=scrolls.get(key())||0;
 }
 function switchTo(v,f=filter){remember();mode=v;filter=f;draw();}
 function lore(def){
  if(def.id==='songfish')return '潮频歌姬的限时活动兑换道具。'+(divaActive()?'活动发放按原规则运行。':'本轮活动已结束，已带出的实物仍可收藏。');
  if(def.id==='corn_cob')return '糯玉米掉落的兑换材料，不设全服编号。';
  if(def.relic)return '原生宝箱、精英或首领箱独立判定。单件基础概率 0.0001%，预警开启后为 '+(0.0001*WARNING_DROP_RATE).toFixed(5)+'%。';
  return '';
 }
 function describe(){
  if(!detail)return;
  const {def}=detail,copies=owned(def.id);
  const it=copies.find(x=>x.uid===detail.uid)||copies[0];
  detail.uid=it?.uid;
  const hidden=def.id==='open_weights'&&!history(def.id);
const info=def.limitedEdition?'<p class="mu-edition">'+(it?QueenEdition.serialBadge(it):'<b>发行编号 01 至 10</b><br>当前未持有')+'<br>成功撤离后在收藏室专柜展出。</p>':'';
  const opt=copies.length>1?'<label class="mu-note" for="muCopy">选择实物</label><select id="muCopy" aria-label="选择实物">'+copies.map((x,i)=>'<option value="'+i+'" '+(x===it?'selected':'')+'>'+esc(caption(x,def)+(x.exhibited?' · 展柜':' · 仓库')+(x.edition?'':' '+(i+1)))+'</option>').join('')+'</select>':'';
  const change=Number.isInteger(detail.slot)?'<button type="button" class="mu-secondary" data-mu="room-swap">换一件</button>':'';
  const action=def.limitedEdition?'':it?'<button type="button" class="mu-primary" data-mu="exhibit">'+(it.exhibited?'取回仓库':'摆进展柜')+'</button>':'<p class="mu-note">尚无可上架的实物。</p>';
  const fx= MuseumFX.names[def.id];
  const fxButton=fx?'<button type="button" class="mf-replay" data-mu="replay" title="重看藏品特效">重看 · '+fx+'</button>':'';
  $('muDetail').dataset.rarity=def.rarity;
  $('muDetailBody').innerHTML='<div class="mu-detail-image'+(fx?' mf-vivid':'')+'">'+MuseumFX.art(bridge.art(it||def,hidden?'locked':'large'),def.id)+'</div><div><div>'+chip(def)+' <span class="mu-status '+(it?'owned':'')+'">'+label(def,it)+'</span></div>'+
   '<h2 id="muDetailTitle">'+esc(hidden?'？？？极秘藏品':caption(it,def))+'</h2>'+(def.limitedEdition||ids[def.id]?'<span class="mu-actual">实际稀有度：'+names[def.rarity]+'</span>':'')+'<span class="mu-money">'+money(it?.value??def.value)+' 金币</span>'+
   '<p class="mu-desc">'+esc(hidden?'成功带出后查看详情。':def.desc.replace(/^【[^】]*】\s*/,''))+'</p>'+info+
   (lore(def)?'<p class="mu-desc">'+esc(lore(def))+'</p>':'')+'<div class="mu-actions">'+opt+action+change+fxButton+'</div><p id="muNotice" class="mu-alert" role="status"></p></div>';
  MuseumFX.show($('muDetail'),def.id);
if(def.limitedEdition)QueenEdition.replay($('muDetail'));
  $('muCopy')?.addEventListener('change',e=>{detail.uid=copies[Number(e.target.value)]?.uid;describe();$('muCopy')?.focus();});
 }
 async function command(event){
  const b=event.target.closest('[data-mu]');if(!b||!current)return;
  switch(b.dataset.mu){
   case 'back':hide();bridge.back();break;
   case 'stash':hide();bridge.toStash();break;
   case 'view':switchTo(b.dataset.mode);break;
   case 'filter':switchTo('index',b.dataset.filter);break;
   case 'room-slot':openRoomItem(+b.dataset.slot);break;
   case 'room-expand':paintExpand();$('roomExpand').showModal();break;
   case 'room-expand-close':if(!roomBuying)$('roomExpand').close();break;
   case 'room-buy':{
     const n=+b.dataset.pos;
     if(roomBuying)return;
     if(!bridge.isLoggedIn()){$('roomExpandNote').textContent='请先登录。';return;}
     const quote=RoomSlots.extension(current,n);
     if(quote.issue&&!bridge.hasPending()){$('roomExpandNote').textContent=quote.issue;return;}
     roomBuying=true;
     for(const button of $('roomExpand').querySelectorAll('button'))button.disabled=true;
     $('roomExpandNote').textContent='正在确认扩建…';
     let result;
     try{result=await bridge.expand(n);}
     catch(e){result={issue:e.message};}
     finally{roomBuying=false;}
     if(result.issue){paintExpand();$('roomExpandNote').textContent=result.issue;return;}
     roomReturn=result.slot;
     $('roomExpand').close();
     RoomView.reveal(current,result.slot);draw();
     const added=$('muContent').querySelector('[data-slot="'+result.slot+'"]');
     (added?.closest('.room-stage')||added)?.scrollIntoView({block:'nearest'});
     added?.focus({preventScroll:true});
     break;
   }
   case 'room-style':RoomView.toggle();draw();$('muContent').querySelector('[data-mu=room-style]')?.focus();break;
   case 'room-focus':RoomView.camera(+b.dataset.pos);break;
   case 'room-light':RoomView.cycleLight();break;
   case 'room-pick-any':chooseRoom();break;
   case 'room-pick-close':$('roomPicker').close();break;
   case 'room-filter':roomFilter=+b.dataset.pos;paintRoomPicker();$('roomPicker').querySelector('[aria-pressed=true]')?.focus();break;
   case 'room-swap':chooseRoom(detail?.slot);break;
   case 'room-assign':{
     const it=pickItems[+b.dataset.pos];if(!it)return;
     const slots=RoomSlots.resolve(current);let n=roomTarget;
     if(n<0){n=slots.findIndex((x,i)=>!x&&RoomSlots.fits(it,i,current));
       if(n<0){$('roomAlert').textContent='这一类展位已满。点要换的展品，再选「换一件」。';return;}
       if(it.exhibited){$('roomAlert').textContent='这件已经展出。点目标展位即可移动。';return;}
     }
     if(placeAt(n,it.uid)){roomReturn=n;$('roomPicker').close();RoomView.reveal(current,n);draw();}
     break;
   }
   case 'pick':switchTo('index','owned');break;
   case 'share':bridge.share?.();break;
   case 'close':$('muDetail').close();break;
   case 'replay':if(detail)MuseumFX.show($('muDetail'),detail.def.id,true);break;
   case 'item':{
    const r=shown.get(b.dataset.key);if(!r)return;
    returnKey=r.def.id;detail={def:r.def,uid:r.it?.uid};describe();
    $('muDetail').showModal();MuseumFX.show($('muDetail'),r.def.id,true);break;
   }
   case 'exhibit':{
    const it=owned(detail?.def.id).find(x=>x.uid===detail?.uid);if(!it)return;
    const slots=RoomSlots.resolve(current),old=it.exhibited===true;
    const n=old?slots.indexOf(it):slots.findIndex((x,i)=>!x&&RoomSlots.fits(it,i,current));
    if(n<0){$('muNotice').textContent='对应展区已满，请从展厅选一个展位替换。';return;}
    if(!placeAt(n,old?null:it.uid))return;
    describe();$('muNotice').textContent=old?'已取回仓库。':'已摆进展厅。';break;
   }
  }
 }
 function show(save,api){
  const root=$('museumScreen');if(!root)return;
  remember();const entering=root.classList.contains('hidden');
  current=save;bridge=api;root.classList.remove('hidden');$('lobbyView').classList.add('museum-active');
  if(!logged){
   root.addEventListener('click',command);
   $('roomPicker').addEventListener('close',()=>focusRoom());
   $('roomExpand').addEventListener('cancel',e=>{if(roomBuying)e.preventDefault();});
   function focusRoom(){
     if(root.classList.contains('hidden')||$('roomPicker').open)return;
     if(roomReturn>=0){
       const target=root.querySelector('[data-slot="'+roomReturn+'"]');if(target){target.focus({preventScroll:true});return;}
     }
     root.querySelector('[data-mu=room-pick-any]')?.focus({preventScroll:true});
   }
   $('muDetail').addEventListener('close',()=>{
    MuseumFX.stop();detail=null;
    if(mode==='case'){focusRoom();return;}
    Array.from(root.querySelectorAll('[data-item]')).find(x=>x.dataset.item===returnKey)?.focus({preventScroll:true});
   });
   logged=true;
  }
  draw();
  if(entering){mode='case';draw();}
  if(entering)root.querySelector('[data-mu=back]')?.focus({preventScroll:true});
 }
 function hide(){
  const el=$('museumScreen');if(!el||el.classList.contains('hidden'))return;
  remember();el.classList.add('hidden');if($('muDetail').open)$('muDetail').close();if($('roomPicker').open)$('roomPicker').close();if($('roomExpand').open)$('roomExpand').close();
  $('lobbyView').classList.remove('museum-active');
 }
 return {show,hide};
})();
