/* True inventory IDs, fixed display positions. This preview never invents ownership. */
const RoomSlots=(()=>{
  const wings=[
    {id:'reef',name:'浅潮陈列',tag:'白至紫',short:'01',x:19,accent:'#7ce9da'},
    {id:'gold',name:'金辉展台',tag:'大金',short:'02',x:50,accent:'#f5cf8f'},
    {id:'crown',name:'深渊珍藏',tag:'大红 · 幻彩',short:'03',x:81,accent:'#ffb4cd'}
  ];
  const points=[[14,60],[25,60],[43.2,66],[56.7,66],[75.6,68.4],[86.5,68.4]];
  const COST=1000000,MAX=16,BASE=6;
  const extras=s=>Array.isArray(s?.roomExtraWings)?s.roomExtraWings.filter(i=>Number.isInteger(i)&&i>=0&&i<3).slice(0,MAX-BASE):[];
  const zones=s=>[0,0,1,1,2,2,...extras(s)];
  const wing=(s,slot)=>zones(s)[slot];
  const count=s=>zones(s).length;
  const wingSlots=(s,n)=>zones(s).flatMap((w,i)=>w===n?[i]:[]);
  function extension(s,n){
    if(![0,1,2].includes(n))return {issue:'请选择一个展区。'};
    if(count(s)>=MAX)return {issue:'已达到 16 个展位的上限。'};
    if(!Number.isSafeInteger(s?.money)||s.money<COST)return {issue:'金币不足 100 万。'};
    return {next:[...extras(s),n],slot:count(s),money:s.money-COST};
  }
  const category=r=>r==='legend'?1:r==='mythic'||r==='prismatic'?2:0;
  function known(s){return (Array.isArray(s?.stash)?s.stash:[]).filter(x=>x&&typeof x.uid==='string'&&LOOT_BY_ID[x.id]);}
  function fits(it,slot,s){return Number.isInteger(slot)&&slot>=0&&slot<count(s)&&!!it&&category(LOOT_BY_ID[it.id]?.rarity)===wing(s,slot);}
  function resolve(s){
    const kept=known(s).filter(x=>x.exhibited===true).slice(0,count(s));
    const list=Array.isArray(s?.roomLayout)?s.roomLayout:[];
    const used=new Set(),byId=new Map(kept.map(x=>[x.uid,x]));
    const slots=Array.from({length:count(s)},(_,i)=>{
      const it=byId.get(list[i]);if(!it||used.has(it.uid))return null;
      used.add(it.uid);return it;
    });
    for(const it of kept){
      if(used.has(it.uid))continue;
      const n=slots.findIndex((x,i)=>!x&&fits(it,i,s));
      const fallback=n>=0?n:slots.indexOf(null);
      if(fallback>=0){slots[fallback]=it;used.add(it.uid);}
    }
    return slots;
  }
  function move(s,slot,uid){
    const slots=resolve(s);
    if(!Number.isInteger(slot)||slot<0||slot>=count(s))return {issue:'无效展位。'};
    const old=slots[slot];
    if(uid===null){
      if(!old)return {issue:'展位已经空了。'};
      slots[slot]=null;
    }else{
      const copies=known(s).filter(x=>x.uid===uid);
      const fresh=copies.length===1?copies[0]:null;
      if(!fresh||!fits(fresh,slot,s))return {issue:'只能摆放自己拥有且品阶符合的实物。'};
      if(old===fresh)return {issue:'这件藏品已经在这里。'};
      const prev=slots.indexOf(fresh);
      if(prev===-1&&fresh.exhibited===true)return {issue:'这件藏品正在其他展位展示。'};
      if(prev!==-1)slots[prev]=old&&fits(old,prev,s)?old:null;
      slots[slot]=fresh;
    }
    return {slots};
  }
  return {wings,points,category,fits,known,resolve,move,wing,wingSlots,count,extension,COST,MAX};
})();

/* Scenic view and non-spatial list share the same slots and original artwork. */
const RoomView=(()=>{
  let focus=-1,style='view',light='blue',pointer=null,shownHint=false;
  const levels=[0,0,0];
  let targetView=null;
  const names={common:'普通',uncommon:'进阶',rare:'稀有',epic:'史诗',legend:'大金',mythic:'大红',prismatic:'幻彩'};
  const $=id=>document.getElementById(id);
  const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const price=n=>Number(n||0).toLocaleString('zh-CN');
  const shades=['blue','amber','night'];
  const lightName={blue:'潮蓝',amber:'暖金',night:'夜潜'};
  function setLight(next){
    if(shades.includes(next))light=next;
    const root=$('roomStage');if(root)root.dataset.light=light;
    const btn=$('roomLight');if(btn)btn.textContent='灯光 · '+lightName[light];
    try{localStorage.setItem('whale.collectionRoom.light',light);}catch{}
  }
  function filterGrade(def){return names[def?.rarity]||'藏品';}
  function handleSlot(it,i,bridge,scene,s,visual=i){
    const [x,y]=RoomSlots.points[visual]||[0,0],def=it&&LOOT_BY_ID[it.id],wing=RoomSlots.wings[RoomSlots.wing(s,i)];
    const badge=def?filterGrade(def):wing.tag;
    const serial=it?.edition&&/^\d{1,2}$/.test(String(it.edition))?' · 编号 '+String(it.edition).padStart(2,'0'):'';
    const title=def?def.name+serial:'空展位';
    return '<button type="button" class="room-slot '+(scene?'room-slot-inglass':'room-slot-inlist')+' '+(def?'is-full grade-'+esc(def.rarity):'is-empty')+
      '" data-mu="room-slot" data-slot="'+i+'" data-visual="'+visual+'" style="--x:'+x+'%;--y:'+y+'%;--tone:'+wing.accent+'" aria-label="'+esc('展位 '+(i+1)+'，'+title+'，'+badge)+'">'+
      '<span class="room-slot-art">'+(def?bridge.art(it,'museum'):'<span class="room-plus" aria-hidden="true">＋</span>')+'</span>'+
      '<span class="room-slot-label"><small>'+esc(badge)+(i>=6?' · '+String(i+1).padStart(2,'0'):'')+'</small><b>'+esc(title)+'</b>'+(scene?'':'<span>'+ (def?price(it.value)+' 金币':'挑选仓库实物')+'</span>')+'</span></button>';
  }
  function view(s,bridge){
    const slots=RoomSlots.resolve(s),cnt=slots.filter(Boolean).length;
    const by=RoomSlots.wings.map((_,i)=>RoomSlots.wingSlots(s,i));
    const layerControls=by.map((ids,k)=>ids.length<=2?'':'<div class="room-level-group"><small>'+RoomSlots.wings[k].name+'</small>'+Array.from({length:Math.ceil(ids.length/2)},(_,j)=>'<button type="button" data-mu="room-layer" data-pos="'+k+'" data-layer="'+j+'" aria-label="'+RoomSlots.wings[k].name+'第'+(j+1)+'排" aria-pressed="'+(levels[k]===j)+'">'+(j+1)+'</button>').join('')+'</div>').join('');
    const sceneSlots=by.flatMap((ids,k)=>ids.slice(2*levels[k],2*levels[k]+2).map((i,j)=>handleSlot(slots[i],i,bridge,true,s,k*2+j))).join('');
    const expansion=slots.length>=RoomSlots.MAX?'已达 16 位':'+ 扩建 · 100 万';
    const nav=RoomSlots.wings.map((w,i)=>'<button type="button" data-mu="room-focus" data-pos="'+i+'" aria-pressed="'+(focus===i)+'"><i style="--tone:'+w.accent+'"></i><span>'+w.name+'</span><small>'+w.tag+'</small></button>').join('');
    const counts=slots.reduce((sum,x)=>sum+(Number(x?.value)||0),0);
    const panels=RoomSlots.wings.map((w,i)=>'<section aria-label="'+w.name+'" class="room-list-wing" style="--tone:'+w.accent+'"><header><strong>'+w.name+'</strong><small>'+w.tag+'</small></header><div>'+by[i].map(j=>handleSlot(slots[j],j,bridge,false,s)).join('')+'</div></section>').join('');
    return '<div class="room-shell" data-format="'+style+'"><div class="room-utility"><div class="room-tally"><strong>'+cnt+' / '+slots.length+'</strong><span>展出 · '+price(counts)+' 金币</span></div><div class="room-tools"><button type="button" data-mu="room-light" id="roomLight" '+(style==='view'?'':'hidden')+'>灯光 · '+lightName[light]+'</button><button type="button" data-mu="room-style">'+(style==='view'?'切换平面':'回到展厅')+'</button></div></div>'+
    (style==='view'?'<section class="room-stage" id="roomStage" data-light="'+light+'" aria-label="深海收藏室全景，可横向切换展区"><div class="room-world" id="roomWorld"><div class="room-scene" aria-hidden="true"></div><div class="room-dye" aria-hidden="true"></div>'+sceneSlots+'</div><button type="button" data-mu="room-focus" data-pos="-1" class="room-overview" aria-pressed="'+(focus<0)+'">全景</button><div class="room-caption" id="roomCaption"></div></section><nav class="room-nav" id="roomNav" aria-label="切换展区">'+nav+'</nav>'+(layerControls?'<div class="room-levels" aria-label="切换每个展区的陈列排">'+layerControls+'</div>':''):'<div class="room-board">'+panels+'</div>')+
    '<div class="room-bottom"><span>金币 · ' +price(s.money)+'</span><div class="room-bottom-actions"><button type="button" data-mu="room-expand" '+(slots.length>=RoomSlots.MAX?'disabled':'')+'>'+expansion+'</button><button type="button" data-mu="room-pick-any">＋ 上架</button>'+(bridge.share?'<button type="button" data-mu="share">分享</button>':'')+'</div></div></div>';
  }
  function camera(next,animate=true){
    if(Number.isInteger(next)&&next>=-1&&next<3)focus=next;
    const stage=$('roomStage'),world=$('roomWorld');if(!world||!stage)return;
    const w=stage.clientWidth, h=stage.clientHeight;
    if(!w||!h)return;
    const ratio=1942/809, naturalW=Math.min(w,h*ratio);
    const scale=focus<0?Math.max(Math.min(w/naturalW,1.17),Math.min(h/(naturalW/ratio),1.32)):w<620?2.28:1.59;
    const width=naturalW*scale,height=width/ratio;
    const center=focus<0?50:RoomSlots.wings[focus].x;
    const offset=width<=w?(w-width)/2:Math.max(w-width,Math.min(0,w/2-width*center/100));
    const top=height<=h?(h-height)/2:Math.max(h-height,Math.min(0,h*.54-height*.57));
    world.classList.toggle('room-no-transition',!animate);
    world.style.cssText='width:'+width+'px;height:'+height+'px;transform:translate3d('+offset+'px,'+top+'px,0)';
    for(const b of $('roomNav')?.querySelectorAll('button')||[])b.setAttribute('aria-pressed',String(+b.dataset.pos===focus));
    stage.querySelector('.room-overview')?.setAttribute('aria-pressed',String(focus<0));
    const ctx=$('roomCaption');
    if(ctx)ctx.textContent=focus<0?'左右滑动或点展区近看':RoomSlots.wings[focus].name+' · '+RoomSlots.wings[focus].tag;
    for(const btn of world.querySelectorAll('[data-slot]')){
      const p=RoomSlots.points[+btn.dataset.visual]||[50,50],x=offset+p[0]*width/100;
      btn.tabIndex=x>35&&x<w-35?0:-1;
    }
  }
  function attach(){
    try{const saved=localStorage.getItem('whale.collectionRoom.light');if(shades.includes(saved))light=saved;}catch{}
    const stage=$('roomStage');if(!stage)return;
    if(targetView!==null){focus=targetView;targetView=null;shownHint=true;}
    if(!shownHint&&stage.clientWidth<570&&focus===-1){focus=1;shownHint=true;}
    camera(focus,false);requestAnimationFrame(()=>camera(focus,false));
    stage.addEventListener('pointerdown',e=>{
      if(e.target.closest('button'))return;
      pointer={x:e.clientX,y:e.clientY};
      try{stage.setPointerCapture(e.pointerId);}catch{}
    });
    stage.addEventListener('pointerup',e=>{
      if(!pointer)return;
      const delta=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer=null;
      if(Math.abs(delta)>38&&Math.abs(delta)>Math.abs(dy)*1.4)step(delta<0?1:-1);
    });
    stage.addEventListener('pointercancel',()=>{pointer=null});
    if(!attach.listening){
      attach.listening=true;
      addEventListener('resize',()=>camera(focus,false));
      document.addEventListener('keydown',e=>{
        if(!$('roomStage')||$('museumScreen')?.classList.contains('hidden')||document.querySelector('dialog[open]'))return;
        if(['ArrowLeft','ArrowRight','a','d'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'||e.key==='a'?-1:1);}
      });
    }
  }
  function step(n){camera(focus<0?n<0?0:2:Math.max(0,Math.min(2,focus+n)));}
  function cycleLight(){setLight(shades[(shades.indexOf(light)+1)%shades.length]);}
  function toggle(){style=style==='view'?'flat':'view';}
  function changeLayer(s,n,j){
    if(![0,1,2].includes(n)||!Number.isInteger(j)||j<0||j>=Math.ceil(RoomSlots.wingSlots(s,n).length/2))return;
    levels[n]=j;targetView=n;
  }
  function reveal(s,slot){
    const n=RoomSlots.wing(s,slot);
    if(n===undefined)return;
    changeLayer(s,n,Math.floor(RoomSlots.wingSlots(s,n).indexOf(slot)/2));
  }
  return {view,attach,camera,toggle,cycleLight,names,changeLayer,reveal};
})();
