(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const dialog=$('courtNews'),lobby=$('lobbyView'),wire=$('wireOpen'),pause=$('wirePlay'),deck=$('deckNews');
 const art=$('newsArt'),poster=$('newsPoster'),lead=$('wireText');
 const tabs=Array.from(dialog.querySelectorAll('[role=tab]'));
 const sections=tabs.map(tab=>$(tab.getAttribute('aria-controls')));
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const readKey='whale.court.news.seen',version='20261221.court',pauseKey='whale.court.news.quiet';
 const read=k=>{try{return window.localStorage.getItem(k)}catch{return null}};
 const write=(k,v)=>{try{window.localStorage.setItem(k,v)}catch{}};
 let paused=read(pauseKey)==='1',rotation=0,timer,loaded=false,won=false,returnFocus=null,lastArtFocus=null;
 const lines=['珊瑚王廷 · 潮冠一令，四卫归来','女王首胜 · 额外保底一件大红','限定珍宝 · 放进安全箱也须成功撤离'];
 function badges(unread){
  for(const el of [wire,deck]){
   el.querySelector('.cnDot').hidden=!unread;
   el.setAttribute('aria-label',(unread?'未读公告':'游戏公告')+(el===wire?'，'+lead.textContent:''));
  }
 }
 let unread=read(readKey)!==version;
 function headline(){
  const text=rotation===1&&won?'王匣珍宝 · 潮冠留影与暮潮回响':lines[rotation];
  if(lead.textContent!==text){
   lead.textContent=text;
   if(!motion.matches&&lead.animate)lead.animate([{opacity:.2,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:240});
  }
  badges(unread);
 }
 function canRun(){
  return !paused&&!motion.matches&&!document.hidden&&!dialog.open&&!lobby.matches('.hidden,.museum-active,.courtLanding')&&!document.querySelector('dialog[open],#helpModal:not(.hidden)')&&!wire.matches(':focus-visible')&&!pause.matches(':focus-visible');
 }
 function schedule(){
  clearTimeout(timer);
  if(!canRun())return;
  timer=setTimeout(()=>{if(canRun()){rotation=(rotation+1)%tabs.length;headline();schedule()}},8000);
 }
 function sync(){
  pause.hidden=motion.matches;
  const label=paused?'继续公告轮播':'暂停公告轮播';
  pause.dataset.pause=paused?'1':'0';pause.setAttribute('aria-label',label);pause.title=label;
  if(!lobby.matches('.hidden,.museum-active,.courtLanding')){
   won=CourtRewards.status().red;headline();
  }
  schedule();
 }
 pause.addEventListener('click',()=>{paused=!paused;write(pauseKey,paused?'1':'0');sync()});
 const observer=new MutationObserver(sync);
 observer.observe(lobby,{attributes:true,attributeFilter:['class']});
 for(const other of document.querySelectorAll('dialog:not(#courtNews)'))observer.observe(other,{attributes:true,attributeFilter:['open']});
 if($('helpModal'))observer.observe($('helpModal'),{attributes:true,attributeFilter:['class']});
 for(const el of [wire,pause]){el.addEventListener('focus',schedule);el.addEventListener('blur',schedule)}
 document.addEventListener('visibilitychange',schedule);
 window.addEventListener('pagehide',()=>clearTimeout(timer));
 window.addEventListener('pageshow',sync);
 window.addEventListener('storage',e=>{if(e.key===readKey)unread=e.newValue!==version;if(e.key===pauseKey)paused=e.newValue==='1';if(e.key===readKey||e.key===pauseKey)sync()});
 motion.addEventListener?.('change',sync);
 function paint(){
  if(loaded)return;
  loaded=true;
  poster.src=poster.dataset.poster;poster.removeAttribute('data-poster');
  for(const [id,name,color] of [['shark','锚牙鲨卫','#c1d7ff'],['lion','绯针狮鱼','#ffa89c'],['clam','珠盾砗磲','#ffdd92'],['eel','蓝弧电鳗','#85eedc']]){
   const face=document.createElement('figure'),im=new Image(),caption=document.createElement('figcaption');
   im.alt='';im.draggable=false;CourtArt.portraitInto(im,id);
   face.style.setProperty('--tint',color);face.style.setProperty('--halo',color+'28');caption.textContent=name;
   face.append(im,caption);$('newsGuards').append(face);
  }
  const ctx=$('newsVault').getContext('2d');
  if(ctx){
   ctx.save();ctx.scale(1.4,1.4);CourtVault.draw(ctx,{courtVault:'tide_queen',x:71,y:96},.7,false,false);ctx.restore();
  }
  $('newsRelic').innerHTML=QueenEdition.art();
  $('newsCharm').innerHTML=CourtAdornment.picture();
 }
 function choose(index,focus){
  tabs.forEach((tab,i)=>{
   const on=index===i;
   tab.tabIndex=on?0:-1;tab.setAttribute('aria-selected',String(on));sections[i].hidden=!on;
  });
  sections[index].scrollTop=0;moreBelow();
  if(focus)tabs[index].focus({preventScroll:true});
 }
 tabs.forEach((tab,i)=>{
  tab.addEventListener('click',()=>choose(i,false));
  tab.addEventListener('keydown',e=>{
   const index={ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1}[e.key];
   if(Number.isInteger(index)){e.preventDefault();choose(index,true)}
  });
 });
 function moreBelow(){
  const pane=sections.find(el=>!el.hidden);
  if(pane&&dialog.open)dialog.toggleAttribute('data-more',pane.scrollHeight-pane.scrollTop-pane.clientHeight>20);
 }
 for(const pane of sections)pane.addEventListener('scroll',moreBelow,{passive:true});
 if(typeof ResizeObserver!=='undefined'){
  const ro=new ResizeObserver(moreBelow);
  sections.forEach(p=>{ro.observe(p);ro.observe(p.firstElementChild)});
 }
 let previousScroll=[];
 function full(on){
  if(on){
   previousScroll=sections.map(section=>section.scrollTop);
   lastArtFocus=document.activeElement===art?art:$('newsView');
  }
  dialog.toggleAttribute('data-full',on);
  art.setAttribute('aria-label',on?'返回公告':'查看完整海报');
  if(!on){sections.forEach((section,i)=>{if(!section.hidden)section.scrollTop=previousScroll[i]||0});moreBelow()}
  (on?art:lastArtFocus||art).focus({preventScroll:true});
 }
 function open(from,i){
  if(dialog.open||lobby.classList.contains('hidden')||RaidEngine.isRunning()||RaidEngine.isSettling())return;
  clearTimeout(timer);returnFocus=from;
  paint();
  won=CourtRewards.status().red;$('newsWon').hidden=!won;
  $('newsFirst').textContent=won?'首胜奖励只结算一次。再次击败女王，王匣仍有常规战利品。':'首次击败女王，王匣额外保底一件大红。每个账号仅一次。';
  $('newsGo').querySelector('span').textContent=from===deck?'返回王廷':'前往王廷';
  choose(i,false);dialog.showModal();moreBelow();tabs[i].focus({preventScroll:true});
  if(unread){unread=false;write(readKey,version);badges(false)}
 }
 wire.addEventListener('click',()=>open(wire,rotation));
 deck.addEventListener('click',()=>open(deck,0));
 $('newsView').addEventListener('click',()=>full(true));
 art.addEventListener('click',()=>full(!dialog.hasAttribute('data-full')));
 $('newsClose').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 dialog.addEventListener('cancel',e=>{if(dialog.hasAttribute('data-full')){e.preventDefault();full(false)}});
 dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  dialog.removeAttribute('data-full');art.setAttribute('aria-label','查看完整海报');
  if(returnFocus&&returnFocus.isConnected&&returnFocus.getClientRects().length)returnFocus.focus({preventScroll:true});
  returnFocus=null;schedule();
 });
 $('newsGo').addEventListener('click',()=>{
  const fromDeck=returnFocus===deck;
  returnFocus=null;dialog.close();
  if(!fromDeck)PearlEcho.deck();
  $('deepTideEntryBtn').focus({preventScroll:true});
 });
 sync();
})();
