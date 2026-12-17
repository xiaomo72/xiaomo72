// Three map-local networks for single-player. All coordinates and timings are deterministic.
const MapEvents=(()=>{
 const period=12,lead=3.6,speed=250,railHalf=48,trainDamage=115;
 const DEFS=[{half:53,h:22,offset:0},{half:46,h:22,offset:109},{half:46,h:22,offset:214}];
 const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
 const near=(a,b,r)=>Math.hypot(a.x-b.x,a.y-b.y)<=r;
 function create(id,m,online){
  if(online)return null;
  const x=m.W/2,y=m.H/2;
  if(id==='frost_dock')return {id,type:'train',items:[
   {type:'train',name:'南线',short:'南',axis:'x',lo:x-337,hi:x+(m.W>=3000?358:604),fixed:m.H-159,offset:0,dir:1},
   {type:'train',name:'北线',short:'北',axis:'x',lo:x-(m.W>=3000?389:402),hi:x+598,fixed:196,offset:4,dir:-1},
   {type:'train',name:'东线',short:'东',axis:'x',lo:x+470,hi:m.W-60,fixed:y+423,offset:8,dir:1},
   // Separate maintenance track. The last usable sleeper is 86 px before the east junction.
   {type:'train',name:'南北竖线',short:'竖',axis:'y',lo:520,hi:y+337,fixed:x+618,offset:2,dir:1,alternate:true}
  ]};
  if(id==='shallow_station')return {id,type:'pump',items:[
   {type:'pump',name:'南岸阀',axis:'x',port:{x:m.spawn.x+113,y:m.spawn.y+24},from:m.spawn.x+132,to:m.W-360,fixed:m.H-120,tone:'#a6efda'},
   {type:'pump',name:'西湾阀',axis:'y',port:{x:620,y:m.H-556},from:455,to:m.H-532,fixed:620,tone:'#c9f0be'},
   {type:'pump',name:'东翼阀',axis:'y',port:{x:m.W-640,y:527},from:500,to:m.H-458,fixed:m.W-640,tone:'#b9dfff'}
  ].map(v=>({...v,until:0,ready:0}))};
  if(id==='abyss_ruins')return {id,type:'gate',ready:0,channel:null,items:[
   {type:'gate',mark:'A',tone:'#b7e1c5',ports:[{x:m.spawn.x+112,y:m.spawn.y-3,name:'古鲸门'},{x:x+386,y:y+331,name:'星廊门'}]},
   {type:'gate',mark:'B',tone:'#d6c6ff',ports:[{x:285,y:y+30,name:'西碑林'},{x:x-673,y:315,name:'西星室'}]},
   {type:'gate',mark:'C',tone:'#eed0a7',ports:[{x:x+500,y:540,name:'北镜坛'},{x:m.W-650,y:m.H-590,name:'东海晶'}]}
  ]};
  return null;
 }
 function phase(line,t){
  const pass=Math.floor((t-line.offset)/period),age=t-line.offset-pass*period;
  const duration=(line.hi-line.lo+336)/speed;
  if(age<duration)return {kind:'run',pass,age,next:duration-age};
  if(age>=period-lead)return {kind:'warning',pass:pass+1,age,next:period-age};
  return {kind:'idle',pass,age,next:period-lead-age};
 }
 const heading=(q,pass)=>q.dir*(q.alternate&&Math.abs(pass%2)===1?-1:1);
 const along=(q,p)=>q.axis==='y'?p.y:p.x;
 const cross=(q,p)=>q.axis==='y'?p.x:p.y;
 const point=(q,u,v=q.fixed)=>q.axis==='y'?{x:v,y:u}:{x:u,y:v};
 const way=(q,pass)=>q.axis==='y'?(heading(q,pass)>0?'南下':'北上'):(heading(q,pass)>0?'东行':'西行');
 function cars(line,t){
  const z=phase(line,t);if(z.kind!=='run')return [];
  const dir=heading(line,z.pass), head=(dir>0?line.lo:line.hi)+dir*(-74+speed*z.age);
  return DEFS.map((d,i)=>{
   const a=head-dir*d.offset;return {...d,...point(line,a),a,axis:line.axis,dir,i,from:Math.max(line.lo,a-d.half),to:Math.min(line.hi,a+d.half)};
  }).filter(d=>d.to>d.from);
 }
 function boost(f,t,p,mx,my){
  if(f?.type!=='pump')return [1,1];
  let bx=1,by=1;
  for(const a of f.items){
   if(t>=a.until)continue;
   const h=a.axis==='x',along=h?p.x:p.y,across=h?p.y:p.x;
   if(along>=a.from&&along<=a.to&&Math.abs(across-a.fixed)<=31){if(h)bx=1.46;else by=1.46;}
  }
  return [bx,by];
 }
 function action(f,t,p){
  if(f?.type==='pump'){
   const i=f.items.findIndex(a=>t>=a.ready&&near(p,a.port,77));
   if(i>=0)return {text:'开启'+f.items[i].name,i};
  }
  if(f?.type==='gate'&&!f.channel&&t>=f.ready){
   for(const [i,v] of f.items.entries()){const k=v.ports.findIndex(y=>near(p,y,68));if(k>=0)return {i,k,text:'前往 '+v.ports[1-k].name+' · '+v.mark};}
  }
  return null;
 }
 function use(f,t,p,api){
  const a=action(f,t,p);if(!a)return false;
  if(f.type==='pump'){
   const v=f.items[a.i];v.until=t+14;v.ready=t+23;api.beep();api.notice(v.name+'开启：沿亮起的步道双向提速。');
  }else{
   f.channel={i:a.i,k:a.k,done:t+1.8};api.beep();api.notice('正在前往'+f.items[a.i].ports[1-a.k].name+'，留在门内。');
  }
  return true;
 }
 function lineDistance(q,p){const z=along(q,p);return Math.hypot(Math.max(0,q.lo-z,z-q.hi),cross(q,p)-q.fixed);}
 function tick(f,t,dt,p,api){
  if(f?.type==='train'){
   for(const q of f.items){
    const z=phase(q,t);
    if(z.kind==='warning'&&lineDistance(q,p)<410){
     const beat=Math.ceil(z.next),key=z.pass+':'+beat;
     if(key!==q.signal){q.signal=key;if(beat===4||beat===2)api.beep();}
    }
    if(z.kind!=='run'||q.hit===z.pass||p.dashTimer>0||p.invulnTimer>0)continue;
    const old=phase(q,t-dt),s=old.pass===z.pass&&old.kind==='run'?speed*dt:0;
    for(const c of cars(q,t)){
     const low=Math.max(q.lo,c.from-(c.dir>0?s:0)),high=Math.min(q.hi,c.to+(c.dir<0?s:0));
     const a=along(q,p),d=cross(q,p)-q.fixed;
     const du=Math.max(low-a,a-high,0),dv=Math.max(Math.abs(d)-c.h,0);
     if(du*du+dv*dv>p.radius*p.radius)continue;
     q.hit=z.pass;api.hurt(trainDamage);
     if(p.hp>0){const n=(d<0?-1:1)*66;if(q.axis==='y')api.push(n,0);else api.push(0,n);}
     api.notice('撞上'+q.name+'货列！退到黄线外。',true);return;
    }
   }
  }else if(f?.type==='gate'&&f.channel){
   const v=f.channel,points=f.items[v.i].ports,origin=points[v.k],target=points[1-v.k];
   if(!near(p,origin,71)){f.channel=null;api.notice('已经离开门内，传送取消。');}
   else if(t>=v.done){
    f.channel=null;if(!api.teleport(target)){api.notice('终点被挡住，请走原路。',true);return;}
    f.ready=t+18;api.beep();api.notice('已抵达：'+target.name);
   }
  }
 }
 function hud(f,t,p){
  if(!f)return null;
  let line='',warn=false;
  if(f.type==='train'){
   const closest=f.items.reduce((a,b)=>lineDistance(a,p)<lineDistance(b,p)?a:b);
   const z=phase(closest,t);
   warn=lineDistance(closest,p)<265&&z.kind!=='idle';
   if(lineDistance(closest,p)<290){
    const confirm=closest.axis==='y'?way(closest,z.pass)+'货列':closest.name+'货列';
    line=z.kind==='warning'?confirm+' '+Math.ceil(z.next)+' 秒到 · 黄线外避让':z.kind==='run'?confirm+'通过 · 黄线外避让':closest.name+'空档 · 可过轨';
   }else line='货轨 '+[f.items[1],f.items[2],f.items[0],f.items[3]].map(a=>a.short+(phase(a,t).kind==='run'?'行':phase(a,t).kind==='warning'?'警':'空')).join(' · ');
  }else if(f.type==='pump'){
   const active=f.items.filter(v=>t<v.until);
   const nearValve=f.items.find(v=>near(p,v.port,138));
   if(active.length)line=active.map(v=>v.name+' '+Math.ceil(v.until-t)+'秒').join(' · ');
   else if(nearValve&&t<nearValve.ready)line=nearValve.name+'复位 '+Math.ceil(nearValve.ready-t)+' 秒';
   else if(t<8)line='三处导流阀：南岸 · 西湾 · 东翼';
  }else{
   if(f.channel){const v=f.channel;line='前往'+f.items[v.i].ports[1-v.k].name+' '+Math.max(0,v.done-t).toFixed(1)+' 秒';}
   else if(t<f.ready&&f.items.some(v=>v.ports.some(a=>near(p,a,145))))line='潮汐门冷却 '+Math.ceil(f.ready-t)+' 秒';
   else if(t<8)line='三对双向潮汐门 · A / B / C';
  }
  return {line,warn,button:action(f,t,p)?.text||''};
 }
 function box(c,x,y,w,h,r,f,s){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.lineWidth=2;c.stroke();}}
 function disk(c,x,y,r,f,s,l=2){c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(f){c.fillStyle=f;c.fill();}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke();}}
 function ln(c,x,y,j,k,f,w=2){c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(j,k);c.stroke();}
 function tag(c,text,x,y,w){box(c,x-w/2,y-9,w,19,6,'#1e3850','#99cec6');c.fillStyle='#f1ffff';c.font='bold 12px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y+1);}
 function ground(c,f,t,q){
  if(!f)return;c.save();
  if(f.type==='train'){
   const vert=f.axis==='y',nearMin=vert?q.l:q.t,nearMax=vert?q.r:q.b;
   if(f.fixed+100>nearMin&&f.fixed-100<nearMax){
    const z=phase(f,t),x=Math.max(f.lo,vert?q.t:q.l),end=Math.min(f.hi,vert?q.b:q.r);
    if(end>x){
     // Work in local rail space, then rotate only this ground stencil.
     if(vert){c.translate(f.fixed,0);c.rotate(Math.PI/2);}else c.translate(0,f.fixed);
     c.fillStyle=z.kind==='idle'?'#87604c23':z.kind==='warning'?'#f6a25c69':'#ef774955';
     c.fillRect(x,-railHalf,end-x,railHalf*2);
     for(const j of [-railHalf,railHalf]){
      c.setLineDash([13,10]);c.lineDashOffset=z.kind==='warning'?-t*14:0;
      ln(c,x,j,end,j,z.kind==='idle'?'#ffcf81':'#ffe1a3',z.kind==='idle'?2.3:3.5);c.setLineDash([]);
     }
     for(let j=f.lo+24;j<f.hi-8;j+=145){
      if(j<x-40||j>end+40)continue;
      for(const dy of [-43,43])disk(c,j,dy,4,z.kind==='idle'?'#efd090':'#ff9c5b','#453d58',1.7);
     }
     // Terminal signals: both sides, train approaching indicated regardless of world direction.
     if(vert)for(const u of [f.lo+4,f.hi-4]){
      ln(c,u,-36,u,36,'#d9b78e',3);
      for(const v of [-31,31])disk(c,u,v,5,z.kind==='idle'?'#9ed5b1':'#ff9b72','#344559',2);
     }
    }
   }
  }else if(f.type==='pump'){
   const h=f.axis==='x',active=t<f.until,p=f.fixed;
   const a=Math.max(f.from,h?q.l:q.t),b=Math.min(f.to,h?q.r:q.b);
   if(b>a&&p>(h?q.t:q.l)-35&&p<(h?q.b:q.r)+35){
    c.fillStyle=active?'#49d5c653':'#4a9c9c35';
    if(h)c.fillRect(a,p-29,b-a,58);else c.fillRect(p-29,a,58,b-a);
    for(const side of [-29,29])if(h)ln(c,a,p+side,b,p+side,active?f.tone:'#579ca1',active?3:2);
    else ln(c,p+side,a,p+side,b,active?f.tone:'#579ca1',active?3:2);
    for(let x=f.from+22;x<f.to-12;x+=57)if(x>a-25&&x<b+25){
     const sh=active?(t*31%18):0,col=active?f.tone:'#549391';
     for(const side of [-1,1]){
      const j=x+side*(sh+5),y=p+side*8;
      if(h){ln(c,j-side*7,y-4,j,y,col);ln(c,j,y,j-side*7,y+4,col);}
      else {ln(c,y-4,j-side*7,y,j,col);ln(c,y,j,y+4,j-side*7,col);}
     }
    }
   }
   const {x,y}=f.port;
   if(x>q.l-32&&x<q.r+32&&y>q.t-32&&y<q.b+32){
    disk(c,x,y,21,'#32687a',f.tone,3);disk(c,x,y,15,active?'#73d1bb':'#61948f','#274a61');
    for(let a=0;a<6;a++){const j=a*Math.PI/3;ln(c,x+Math.cos(j)*4,y+Math.sin(j)*4,x+Math.cos(j)*14,y+Math.sin(j)*14,'#e7f6cf',2.6);}
    disk(c,x,y,4,'#f4dca3');
   }
  }else if(f.type==='gate'){
   for(const [k,s] of f.ports.entries()){
    if(s.x<q.l-100||s.x>q.r+100||s.y<q.t-100||s.y>q.b+100)continue;
    const active=f.channel?.index===k;
    disk(c,s.x,s.y,46,'#1939589c',active?'#e9d7a6':f.tone,3);disk(c,s.x,s.y,36,null,'#b69b80',2);
    for(let n=0;n<8;n++){const a=n*Math.PI/4;ln(c,s.x+Math.cos(a)*36,s.y+Math.sin(a)*36,s.x+Math.cos(a)*44,s.y+Math.sin(a)*44,'#a5c6ac');}
    c.save();c.translate(s.x,s.y);c.rotate(Math.PI/4);
    box(c,-15,-15,30,30,5,active?'#cea675':'#517e91','#bfdec3');c.restore();
    if(active){c.beginPath();c.arc(s.x,s.y,53,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(1-(f.channel.done-t)/1.8,0,1));c.strokeStyle='#fce7ad';c.lineWidth=4;c.stroke();}
    
   }
  }
  c.restore();
 }
 function objects(c,f,t,q){
  if(!f||f.type!=='train')return;
  const vert=f.axis==='y',nmin=vert?q.l:q.t,nmax=vert?q.r:q.b;
  if(f.fixed<nmin-38||f.fixed>nmax+38)return;
  const min=vert?q.t:q.l,max=vert?q.b:q.r;
  const list=cars(f,t);if(!list.length)return;
  c.save();
  if(vert){c.translate(f.fixed,0);c.rotate(Math.PI/2);}else c.translate(0,f.fixed);
  c.beginPath();c.rect(f.lo,-32,f.hi-f.lo,64);c.clip();
  for(const d of list.reverse()){
   const {a,half,h,i,dir}=d;if(a+half<min||a-half>max)continue;
   c.save();c.translate(a,0);if(dir<0)c.rotate(Math.PI);
   box(c,-half+2,-h+5,half*2,2*h,7,'#25374791');
   box(c,-half,-h,half*2,2*h,7,i===0?'#c88553':i===1?'#67889c':'#758b85','#2e465b');
   box(c,-half+5,-h+4,half*2-10,11,3,i===0?'#edb377':'#b2c5c4');
   for(const j of [-22,22]){box(c,j-5,h-4,10,5,2,'#242c3e');box(c,j-5,-h-1,10,5,2,'#293745');}
   if(i===0){
    box(c,9,-13,25,25,7,'#345469','#f0c798');
    // Headlamps are at the actual leading tip. Reverse passes rotate the full model and its collision.
    for(const y of [-9,8])disk(c,half-7,y,3.5,'#ffe8a7','#5f4d50',1.4);
    box(c,-32,-10,19,20,5,'#78594b','#dfad80');ln(c,-42,12,33,12,'#f6ce8d',2.6);
   }else for(let j=-33;j<=33;j+=11)ln(c,j,-8,j,14,'#334f6099',2.4);
   c.restore();
  }
  c.restore();
 }
 function minimap(c,f,t,sx,sy){
  c.save();
  for(const a of f.items){
   if(f.type==='train'){
    const z=phase(a,t),from=point(a,a.lo),to=point(a,a.hi);
    ln(c,from.x*sx,from.y*sy,to.x*sx,to.y*sy,z.kind==='idle'?'#dcb778':'#ff9e55',2.4);
    const h=cars(a,t)[0];if(h){const p=point(a,clamp(h.a,a.lo,a.hi));disk(c,p.x*sx,p.y*sy,2.6,'#fff1bb','#654b60',1);}
   }else if(f.type==='pump'){
    if(t<a.until){if(a.axis==='x')ln(c,a.from*sx,a.fixed*sy,a.to*sx,a.fixed*sy,a.tone,2);else ln(c,a.fixed*sx,a.from*sy,a.fixed*sx,a.to*sy,a.tone,2);}
    disk(c,a.port.x*sx,a.port.y*sy,3,a.tone,'#2d5e78',1.3);
   }else for(const s of a.ports)disk(c,s.x*sx,s.y*sy,3,a.tone,'#4f5b83',1.3);
  }c.restore();
 }
 function labels(f){
  if(!f)return [];
  if(f.type==='train')return f.items.flatMap(a=>a.axis==='y'?
   [{x:a.fixed+83,y:a.lo+33,t:'南北竖线 · 北端',kind:'rail'},{x:a.fixed+83,y:a.hi-32,t:'南北竖线 · 南端',kind:'rail'},{x:a.fixed+100,y:(a.lo+a.hi)/2,t:'南北竖线 · 两侧避让',kind:'rail'}]:
   [a.lo+34,a.hi-34].map(x=>({x,y:a.fixed-63,t:a.name+'货轨',kind:'rail'})).concat([{x:(a.lo+a.hi)/2,y:a.fixed+64,t:a.name+' · 黄线外避让',kind:'rail'}]));
  if(f.type==='pump')return f.items.map(a=>({x:a.port.x,y:a.port.y+31,t:a.name,kind:'pump'}));
  return f.items.flatMap(a=>a.ports.map((p,k)=>({x:p.x,y:p.y+61,t:a.mark+' '+p.name+' → '+a.ports[1-k].name,kind:'gate'})));
 }
 return {create,use,action,tick,hud,phase,cars,boost,labels,minimap,trainDamage,
  ground(c,f,t,q){for(const [i,v] of f.items.entries())ground(c,f.type==='gate'?{...v,channel:f.channel?.i===i?{index:f.channel.k,done:f.channel.done}:(f.remoteChannels||[]).find(x=>x.i===i)||null}:v,t,q);},
  objects(c,f,t,q){if(f.type==='train')for(const v of f.items)objects(c,v,t,q);}
 };
})();
