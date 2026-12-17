/* Archive presentation. Ownership and sharing use the existing cabinet and account flows. */
const Museum=(()=>{
 const $=id=>document.getElementById(id);
 const shown=new Map(),scrolls=new Map(),names={common:'普通',uncommon:'进阶',rare:'稀有',epic:'史诗',legend:'大金',mythic:'大红',prismatic:'幻彩'};
 let mode='index',filter='all',current,bridge,detail=null,logged=false,index=0,returnKey='';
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
 const owned=id=>stash().filter(it=>it.id===id);
 const history=id=>!!current?.discovered?.includes(id)||owned(id).length>0;
 const caption=(it,def)=>def.name;
 const group=def=>ids[def.id]?'event':def.rarity;
 const stamp=def=>ids[def.id]||names[def.rarity]||'藏品';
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
  const extra=ids[def.id];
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
   '<b>'+esc(hidden?'？？？极秘藏品':caption(it,def))+'</b><span class="mu-money">'+money(it?.value??def.value)+' 金币</span></button>';
 }
 function catalog(){
  const rank=x=>marks[x.rarity]?1:ids[x.id]?2:3;
  const defs=[...LOOT_ITEMS].sort((a,b)=>rank(a)-rank(b)||(RARITY_ORDER[b.rarity]||0)-(RARITY_ORDER[a.rarity]||0)||b.value-a.value);
  const matching=defs.filter(d=>filter==='event'?!!ids[d.id]:filter==='owned'?owned(d.id).length>0:marks[filter]?d.rarity===filter:true);
  const list=matching;
  const title={all:'藏品图鉴',event:'活动与兑换',owned:'现在拥有',prismatic:'幻彩藏品',mythic:'大红藏品',legend:'大金藏品'}[filter];
  const gradeNav=filter==='all'||marks[filter]?gradeStrip():'';
  const head='<div class="mu-section-title"><h2>'+title+'</h2><small>'+matching.length+' 种 · 点图看详情</small></div>';
  if(!matching.length)return head+'<div class="mu-emptiness"><mark>◇</mark><h2>'+ (filter==='owned'?'这里还没有实物':'此分类暂时空着') +'</h2><p>成功带出的藏品会在这里出现。</p><button type="button" class="mu-secondary" data-mu="filter" data-filter="all">查看全部藏品</button></div>';
  return gradeNav+head+'<div class="mu-grid">'+list.map(d=>{
   const copies=owned(d.id);
   return card(d,copies[0]);
  }).join('')+'</div>';
 }
 function shelves(){
  const placed=Cabinet.placed(current);
  return '<div class="mu-case-head"><div><h2>六格展柜</h2><small>只有仓库实物可以上架。</small></div><button type="button" class="mu-primary" data-mu="pick">挑选藏品</button></div><div class="mu-case-grid">'+
   Array.from({length:6},(_,i)=>placed[i]&&LOOT_BY_ID[placed[i].id]?card(LOOT_BY_ID[placed[i].id],placed[i]):
   '<button type="button" class="mu-case-empty" data-mu="pick" aria-label="空展位 '+(i+1)+'，挑选藏品"><mark>＋</mark>空展位 '+String(i+1).padStart(2,'0')+'</button>').join('')+'</div>'+
   '<p class="mu-note">点展品查看大图或取回。取回后，实物回到仓库。</p>'+
   (bridge.share?'<button type="button" class="mu-secondary" data-mu="share">复制展柜链接</button><p class="mu-note">登录并同步后，好友可通过链接参观。</p>':'');
 }
 function draw(){
  const pane=$('muContent');if(!pane||!current)return;
  shown.clear();
  $('muArchiveCount').textContent=LOOT_ITEMS.filter(x=>history(x.id)).length+'/'+LOOT_ITEMS.length;
  $('muCaseCount').textContent=Cabinet.placed(current).length+'/6';
  for(const b of $('muModes').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
  for(const b of $('muFilters').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.filter===filter));
  $('muFilters').hidden=mode==='case';
  pane.innerHTML=mode==='case'?shelves():catalog();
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
  const opt=copies.length>1?'<label class="mu-note" for="muCopy">选择实物</label><select id="muCopy" aria-label="选择实物">'+copies.map((x,i)=>'<option value="'+i+'" '+(x===it?'selected':'')+'>'+esc(caption(x,def)+(x.exhibited?' · 展柜':' · 仓库')+(x.edition?'':' '+(i+1)))+'</option>').join('')+'</select>':'';
  const action=it?'<button type="button" class="mu-primary" data-mu="exhibit">'+(it.exhibited?'取回仓库':'摆进展柜')+'</button>':'<p class="mu-note">尚无可上架的实物。</p>';
  const fx= MuseumFX.names[def.id];
  const fxButton=fx?'<button type="button" class="mf-replay" data-mu="replay" title="重看藏品特效">重看 · '+fx+'</button>':'';
  $('muDetail').dataset.rarity=def.rarity;
  $('muDetailBody').innerHTML='<div class="mu-detail-image'+(fx?' mf-vivid':'')+'">'+MuseumFX.art(bridge.art(it||def,hidden?'locked':'large'),def.id)+'</div><div><div>'+chip(def)+' <span class="mu-status '+(it?'owned':'')+'">'+label(def,it)+'</span></div>'+
   '<h2 id="muDetailTitle">'+esc(hidden?'？？？极秘藏品':caption(it,def))+'</h2>'+(ids[def.id]?'<span class="mu-actual">实际稀有度：'+names[def.rarity]+'</span>':'')+'<span class="mu-money">'+money(it?.value??def.value)+' 金币</span>'+
   '<p class="mu-desc">'+esc(hidden?'成功带出后查看详情。':def.desc.replace(/^【[^】]*】\s*/,''))+'</p>'+
   (lore(def)?'<p class="mu-desc">'+esc(lore(def))+'</p>':'')+'<div class="mu-actions">'+opt+action+fxButton+'</div><p id="muNotice" class="mu-alert" role="status"></p></div>';
  MuseumFX.show($('muDetail'),def.id);
  $('muCopy')?.addEventListener('change',e=>{detail.uid=copies[Number(e.target.value)]?.uid;describe();$('muCopy')?.focus();});
 }
 function command(event){
  const b=event.target.closest('[data-mu]');if(!b||!current)return;
  switch(b.dataset.mu){
   case 'back':hide();bridge.back();break;
   case 'stash':hide();bridge.toStash();break;
   case 'view':switchTo(b.dataset.mode);break;
   case 'filter':switchTo('index',b.dataset.filter);break;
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
    if(!it.exhibited&&Cabinet.placed(current).length>=6){$('muNotice').textContent='六格展柜已满，先取回一件。';return;}
    const old=it.exhibited;
    if(bridge.exhibit(it.uid,!old)!==true){$('muNotice').textContent='没有更改展柜。';return;}
    describe();$('muNotice').textContent=old?'已取回仓库。':'已摆进展柜。';break;
   }
  }
 }
 function show(save,api){
  const root=$('museumScreen');if(!root)return;
  remember();const entering=root.classList.contains('hidden');
  current=save;bridge=api;root.classList.remove('hidden');$('lobbyView').classList.add('museum-active');
  if(!logged){
   root.addEventListener('click',command);
   $('muDetail').addEventListener('close',()=>{
    MuseumFX.stop();detail=null;
    Array.from(root.querySelectorAll('[data-item]')).find(x=>x.dataset.item===returnKey)?.focus({preventScroll:true});
   });
   logged=true;
  }
  draw();
  if(entering)root.querySelector('[data-mu=back]')?.focus({preventScroll:true});
 }
 function hide(){
  const el=$('museumScreen');if(!el||el.classList.contains('hidden'))return;
  remember();if($('muDetail').open)$('muDetail').close();el.classList.add('hidden');
  $('lobbyView').classList.remove('museum-active');
 }
 return {show,hide};
})();

