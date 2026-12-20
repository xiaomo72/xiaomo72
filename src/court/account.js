// The server assigns the serial. No equipment, money or collector state is
// imported from a preview. Only an unconfirmed request is kept for retry.
const CourtAccount=(()=>{
 let user='',profile=null,loaded=false,active=null,refreshing,processing;
 const current=()=>Cloud.getSession().loggedIn?Cloud.getSession().username:'';
 const key=u=>'whale.court.pending.'+encodeURIComponent(u);
 const cache=new Map();
 function status(){
   if(user!==current())return {};
   return profile||{};
 }
 function pending(u){
   if(cache.has(u))return cache.get(u);
   try{const val=JSON.parse(localStorage.getItem(key(u)));if(val?.run&&typeof val.run==='string')return val;}catch{}
   return null;
 }
 function store(u,record){
   cache.set(u,record);
   try{if(record)localStorage.setItem(key(u),JSON.stringify(record));else localStorage.removeItem(key(u))}catch{}
 }
 function remember(u,p){
   if(!u||current()!==u)return;
   user=u;profile=p;loaded=true;
   const field=document.getElementById('courtSaveHint');
   if(field)field.textContent=p.edition?'潮冠留影 · 编号 '+String(p.edition).padStart(2,'0'):(p.remaining?'珍藏编号余 '+p.remaining+' / 10':'珍藏编号已领完');
 }
 async function refresh(force=false){
   const u=current();
   if(!u){user='';profile=null;loaded=false;active=null;return;}
   if(u===user&&loaded&&!force)return;
   if(refreshing?.u===u)return refreshing.task;
   const task=Cloud.court('status').then(v=>{if(!active)remember(u,v)}).catch(()=>{}).finally(()=>{if(refreshing?.task===task)refreshing=null;});
   refreshing={u,task};return task;
 }
 function show(run,txt){
   const el=document.getElementById('courtReceipt');
   if(el?.dataset.run===run)el.textContent=txt;
 }
 async function retry(){
   const u=current(),p=pending(u);
   if(!u||!p)return;
   if(processing){
     await processing;
     if(pending(u)&&pending(u)!==p)return retry();
     if(!pending(u))return;
   }
   const job=(async()=>{
     try{
       let v=await Cloud.court('defeat',{run:p.run});
       if(current()!==u)return;
       remember(u,v);
       if(p.memorial||p.charm){
         v=await Cloud.court('finish',p);
         if(current()!==u)return;
         remember(u,v);
         show(p.run,[p.memorial?(v.edition?'潮冠留影 · 编号 '+String(v.edition).padStart(2,'0')+' 已在收藏室展出':'珍藏编号已领完'):null,p.charm&&v.charm?'已获得暮潮回响':null].filter(Boolean).join('　'));
       }
       if(pending(u)?.run===p.run&&!!pending(u)?.seconds===!!p.seconds)store(u,null);
     }catch(e){
       if(e.status===410){if(pending(u)?.run===p.run)store(u,null);show(p.run,e.message);}
       else show(p.run,'王廷奖励待确认 · 云档同步后重试');
     }
   })();
   processing=job;try{await job}finally{if(processing===job)processing=null;}
 }
 async function begin(raids){
   const u=current();if(!u)throw Error('请登录后挑战王廷');
   if(refreshing)await refreshing.task;
   await retry();
   if(current()!==u||pending(u))throw Error('上一局奖励待确认，请先同步云档');
   const v=await Cloud.court('start',{revision:Cloud.getSession().lastSyncAt,raids});
   if(current()!==u||!/^[a-f0-9-]{36}$/.test(v.run))throw Error('请重新确认账号');
   remember(u,v);active={user:u,run:v.run};return v.run;
 }
 function defeat(){
   if(!active||active.user!==current())return;
   const {user,run}=active;
   profile={...profile,red:true};store(user,{run});void retry();
 }
 function finish(res){
   const a=active;active=null;
   if(!a||a.user!==current())return;
   if(res.success&&res.bossKilled&&(res.queenMemorial||res.queenAdornment)){
     store(a.user,{run:a.run,memorial:!!res.queenMemorial,charm:!!res.queenAdornment,seconds:res.timeUsed});
     return a.run;
   }
   return null;
 }
 if(window===window.top)window.addEventListener('online',()=>void retry());
 return {refresh,status,begin,defeat,finish,retry};
})();
