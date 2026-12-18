/* Brief aquarium scenes, confined to a decorative lobby gutter. */
const SeaFauna=(()=>{
 const $=s=>document.querySelector(s),clamp=x=>Math.max(0,Math.min(1,x)),
  ease=x=>{x=clamp(x);return x*x*(3-2*x);};
 const decks=[['追逐','小丑鱼','魔鬼鱼'],['灯笼鱼','月光水母','暮潮鲨鱼']];
 const p=(c,d,fill,stroke='',width=1)=>{const q=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(q);}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(q);}};
 const eye=(c,x,y,r,k)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=k;c.fill();};
 const arc=(c,x,y,r,k,w=.75)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle=k;c.lineWidth=w;c.stroke();};
 function paintFish(c,x,y,s,t,kind,dir=1){
  c.save();c.translate(x,y);c.scale(s*dir,s);c.rotate(.08*Math.sin(t*9));c.lineJoin='round';c.lineCap='round';
  const pal=kind==='clown'?['#ef9840','#f6bf65','#764656']:kind==='lantern'?['#626bb4','#9c7ec2','#293d74']:kind==='gold'?['#edbd50','#f4d693','#67867d']:['#83d8d2','#baf0e1','#2b7685'];
  c.save();c.translate(-8,0);c.rotate(Math.sin(t*16)*.43);
  p(c,'M0 0Q-4-1-8-5L-7 0-8 5Q-4 3 0 0Z',pal[1],pal[2],.8);c.restore();
  p(c,'M-6-3Q-2-8 3-5L7-2M-4 4Q-2 7 3 5',pal[1],pal[2],.8);
  p(c,'M-10 0Q-2-6 5-4Q10-3 12 0Q9 5 4 5Q-3 6-10 0Z',pal[0],pal[2],.9);
  if(kind==='clown')p(c,'M-5-3q-1 3 1 6H-2Q-3 0-2-4ZM3-4Q2 0 5 5L7 4Q5 0 6-4Z','#fff0cd');
  else p(c,'M-7 1q6 3 14 0Q4 5 0 4Z',pal[1]);
  if(kind==='lantern'){
   p(c,'M6-3q4-6 8-5',null,'#dfd1ad',.8);arc(c,15,-8,2.2,'#f5ce8877',1.5);eye(c,15,-8,1.6,'#ffe696');
  }
  eye(c,8,-1.2,1.05,'#203956');eye(c,8.35,-1.55,.33,'#fffbe5');c.restore();
 }
 function shark(c,x,y,s,t,hammer,open){
  c.save();c.translate(x,y);c.rotate(Math.sin(t*(hammer?6.8:7.7))*.09);c.scale(s,s);c.lineJoin='round';
  const rim=hammer?'#304d78':'#265e79',back=hammer?'#7492b7':'#4b91a9';
  c.save();c.translate(-17,0);c.rotate(Math.sin(t*(hammer?13:17))*(hammer?.44:.32));
  p(c,hammer?'M0 0Q-6-1-10-8L-10 0-11 7Q-5 4 0 0Z':'M0 0Q-5-2-8-9Q-10-5-8 0Q-11 3-10 7Q-4 5 0 0Z',back,rim,.8);c.restore();
  p(c,'M-5-3Q-5-9-10-12Q0-11 4-4M-3 3Q-7 8-3 9L6 5',back,rim,.9);
  p(c,hammer?'M-20 0Q-7-6 6-5L12-4 17-7 21-6 21 4 15 4 12 2Q5 7-4 5Z':
   'M-20 0Q-12-3-3-5Q10-8 22-2Q24 0 20 3Q9 9-3 5Q-9 4-20 0Z',back,rim,1.05);
  p(c,hammer?'M-15 1Q1 5 14-1L20-1v3l-6 0Q3 7-5 4Z':'M-15 1Q4 5 21-1L20 2Q9 8-4 4Z','#d7eef1');
  p(c,'M6-1q-1.6 1.4-.4 3M4-.8q-1.2 1.3-.4 2.6',null,rim,.65);
  eye(c,hammer?18:16,-2.1,1.08,'#233951');
  if(open&&!hammer)p(c,'M15 .4Q20-.7 23 .1L20 3.8Q17 4.3 15 .4Z','#264768');
  else p(c,hammer?'M17 .7q2.6 1 3.4-.6':'M17 .7q2.8 .9 4.5-.4',null,rim,.78);
  c.restore();
 }
 function ray(c,x,y,s,t,dir){
  c.save();c.translate(x,y);c.scale(s*dir,s);c.rotate(Math.sin(t*4)*.19);c.lineJoin='round';
  const f=Math.sin(t*9)*3.4;
  c.save();c.translate(-7,2);c.rotate(Math.sin(t*7)*.26);p(c,'M1-1Q-8 3-16 0Q-22-1-26 3',null,'#557d96',1.25);c.restore();
  p(c,'M-9 0Q-7-5-13 '+(-9-f)+'Q-5-11 4-7Q10-6 14-2L17-4 16 0 17 3 13 2Q8 9-2 8Q-7 '+(10+f)+'-13 '+(8+f)+'L-6 2Z','#8b9ccc','#446e8e',.95);
  p(c,'M-9 0Q0-1 13 1Q7 6-2 5Z','#cff1e7');eye(c,11,-2.1,.8,'#26395f');c.restore();
 }
 function jelly(c,x,y,s,t){
  c.save();c.translate(x,y);const b=Math.sin(t*5);c.scale(s*(1+b*.07),s*(1-b*.12));
  for(let j=-1;j<=1;j++)p(c,'M'+(j*3)+' 2Q'+(j*4+2*b)+' 7 '+(j*3)+' 9t1 5',null,'#bbabed',1);
  p(c,'M-8 1c0-11 16-11 16 0q-2 3-4 1Q2 5 0 2q-2 4-4 0Q-7 4-8 1Z','#b0abed','#e6e5fc',.8);
  p(c,'M-5-1q1-4 5-4',null,'#f8edff',.9);c.restore();
 }
 let layer,cv,c,W=0,H=0,D=1,next=0,raf=0,scene='',start=0,paintTime=0,previous='',rotation=[],theme=null,stillMedia,seen=false;
 const night=()=>document.documentElement.classList.contains('moonsea');
 const still=()=>document.body.classList.contains('perf-low')||stillMedia.matches;
 function usable(){
  const l=$('#lobbyView'),d=$('[data-tab=deploy].active');
  return !document.hidden&&l&&!l.classList.contains('hidden')&&!l.classList.contains('museum-active')&&
   d&&!$('#settingsDialog')?.open&&!$('#onlineDialog')?.open&&seen;
 }
 function size(){
  const w=layer.clientWidth,h=layer.clientHeight;if(w<1||h<1)return;
  const dp=Math.min(devicePixelRatio||1,1.5);
  if(w!==W||h!==H||dp!==D){W=w;H=h;D=dp;cv.width=Math.round(w*D);cv.height=Math.round(h*D);}
 }
 const empty=()=>{if(c){c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H);}};
 function draw(name,u,sec){
  empty();const s=Math.min(1.02,(H-2)/19)*(W<430?.91:1),cy=H*.53;
  if(name==='追逐'||name==='暮潮鲨鱼'){
   const front=-48+(W+154)*u,back=front-50*s,y=cy+1.5*Math.sin(sec*1.9),dark=name==='暮潮鲨鱼';
   const chase=ease((u-.31)/.40);
   for(let i=1;i<=4;i++){
    const x=front+55+i*16+chase*(15+i*8),d=(i%2?1:-1)*(2.4+i*.85)*chase;
    paintFish(c,x,Math.max(4,Math.min(H-4,cy+d+2*Math.sin(i+sec*4))),s*.48,sec+i,dark?'lantern':'silver');
   }
   if(u<.629){
    const x=front+22*s+Math.max(0,100*(.629-u));
    paintFish(c,x,y-.2,s*.56,sec+(u>.40?u*3:0),dark?'lantern':'gold');
   }else if(u<.787){
    const a=(u-.629)/.158,x=-48+(W+154)*.629+25*s;
    c.save();c.globalAlpha=(1-a)*.84;
    for(let i=0;i<4;i++)arc(c,x+(i-1.4)*3+i*a*1.7,cy-2-a*(3+i*3),.9+a*(i%2+1.5),dark?'#e0d6ff':'#e8fffa');
    c.restore();
   }
   shark(c,back,cy-1.7,s*.77,sec+.55,true,false);
   shark(c,front,y+1.5,s*.91,sec,false,u>.49&&u<.632);
  }else if(name==='小丑鱼'||name==='灯笼鱼'){
   const x=-54+(W+115)*u, type=name==='灯笼鱼'?'lantern':'clown';
   for(let i=0;i<5;i++)paintFish(c,x-i*(18+4*Math.sin(sec+i)),cy+(i%2?4:-3)+2.8*Math.sin(sec*2.8+i/2),s*(.74-i*.06),sec+i/4,type);
  }else if(name==='魔鬼鱼'){
   const x=-40+(W+82)*u;
   for(let i=0;i<2;i++)ray(c,i?W-x+45:x,cy+(i?4:-1)+2*Math.sin(sec*2+i),s*(i?.79:1),sec+i*.68,i?-1:1);
  }else{
   for(let i=0;i<4;i++){
    const x=W+35-u*(W+82)+i*31;
    jelly(c,x,cy+(i%2?3:-1)+1.8*Math.sin(sec*2+i),s*(.76-i*.10),sec+i*.47);
   }
  }
 }
 function cancel(){
  clearTimeout(next);cancelAnimationFrame(raf);next=0;raf=0;scene='';
 }
 function choose(){
  const pool=decks[theme?1:0];if(!rotation.length){
   rotation=pool.slice();
   if(previous){for(let i=rotation.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[rotation[k],rotation[i]]=[rotation[i],rotation[k]];}
    if(rotation[0]===previous)rotation.push(rotation.shift());}
  }
  return rotation.shift();
 }
 function queue(ms){clearTimeout(next);next=setTimeout(begin,ms);}
 function begin(){
  next=0;if(!usable()||still()){sync();return;}
  scene=choose();previous=scene;start=performance.now();paintTime=-100;
  layer.dataset.scene=scene;layer.dataset.fauna='playing';
  raf=requestAnimationFrame(tick);
 }
 function tick(t){
  raf=0;if(!usable()||still()||theme!==night()){sync();return;}
  const time=Math.max(0,(t-start)/1000),len=scene.includes('鲨')||scene==='追逐'?5.3:4.5;
  if(time>=len){empty();scene='';layer.dataset.fauna='idle';layer.dataset.scene='';queue(8300+Math.random()*6500);return;}
  if(t-paintTime>=33){size();draw(scene,time/len,time);paintTime=t;}
  raf=requestAnimationFrame(tick);
 }
 function sync(){
  if(!layer)return;size();
  if(theme!==night()){cancel();rotation=[];previous='';theme=night();}
  if(!usable()){cancel();empty();layer.dataset.fauna='paused';layer.dataset.scene='';return;}
  if(still()){
   cancel();empty();layer.dataset.fauna='still';layer.dataset.scene='';
   if(theme)jelly(c,W*.20,H*.50,.53,0);
   else paintFish(c,W*.20,H*.50,.58,0,'clown');
   return;
  }
  if(!raf&&!next){empty();layer.dataset.fauna='idle';layer.dataset.scene='';queue(previous?3700:2350);}
 }
 function init(){
  layer=$('#seaFaunaLane');cv=layer?.querySelector('canvas');c=cv?.getContext('2d');if(!c)return;
  stillMedia=matchMedia('(prefers-reduced-motion: reduce)');stillMedia.addEventListener?.('change',sync);
  document.addEventListener('visibilitychange',sync);addEventListener('pagehide',cancel);
  const io=new IntersectionObserver(([e])=>{seen=e.isIntersecting;sync();});io.observe(layer);
  const rs=new ResizeObserver(sync);rs.observe(layer);
  const mo=new MutationObserver(sync);
  for(const e of [document.body,document.documentElement,$('#lobbyView'),$('[data-tab=deploy]'),$('#settingsDialog'),$('#onlineDialog')]){
   if(e)mo.observe(e,{attributes:true,attributeFilter:['class','open']});
  }
  sync();
 }
 // Small marine encounters in the mast, on both margins and along the seabed.
 // The combat art is rendered without health bars, attacks or simulation.
 function marginAquarium(){
  const lobby=$('#lobbyView'),nodes=['#oceanTopLife','#oceanSideLife','#oceanFloorLife'].map(sel=>$(sel)).filter(Boolean);
  if(!lobby||!nodes.length)return;
  const areas=nodes.map(n=>({n,g:n.getContext('2d'),w:0,h:0,d:1,visible:true}));
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const phase=(t,len,shift=0)=>((t+shift)%len)/len;
  function creature(g,kind,x,y,scale,t,dir=1,angle=0){
   const def=ENEMY_TYPES[kind];
   if(!def)return;
   g.save();g.translate(x,y);g.scale(scale*dir,scale);
   Art.drawEnemy(g,{typeId:kind,x:0,y:0,radius:def.radius,angle,seed:.8,ambient:true,isBoss:kind==='boss',hp:def.hp,maxHp:def.hp},t);
   g.restore();
  }
  function header(g,w,h,t,dark){
   const color=dark?'#a7b4ff':'#7bf8de';
   g.globalAlpha=.68;
   for(let i=0;i<9;i++){
    const x=(i*49+w*.08+t*(11+i%3)*2.1)%(w+50)-25;
    const y=5+(i%3)*5+Math.sin(t*1.8+i)*2;
    paintFish(g,x,y,i%3===0?.49:.37,t+i,dark?(i%3?'silver':'lantern'):(i%3?'silver':'clown'));
   }
   g.globalAlpha=.67;
   const progress=phase(t,24,8);
   ray(g,w+36-(w+72)*progress,Math.min(h-10,18)+4*Math.sin(t*.9),.46,t,-1);
   for(let i=0;i<10;i++){
    const x=(30+i*99+t*3)%w,y=h-3-phase(t,5,i*.47)*(h-2);
    arc(g,x,y,1.3+i%3*.6,color,.6);
   }
  }
  function margins(g,w,h,t,dark){
   const f=w<480?12:w<900?17:29;
   const glow=dark?'#c4d3ff':'#f2ffff';
   const small=w<480?.43:.62,water=dark?'#7188cb':'#3d9c98';
   const emerging=phase(t,26,4);
   g.globalAlpha=dark?.29:.23;
   creature(g,'boss',w+91-(w+182)*emerging,h*.64+24*Math.sin(t*.58),1.09,t,-1,-.12);
   g.globalAlpha=.80;
   for(const sign of [1,-1]){
    const x=sign===1?f*.52:w-f*.52;
    for(let i=0;i<7;i++){
     const y=h-phase(t,12,i*1.7+(sign<0?3:0))*(h+12);
     arc(g,x+Math.sin(t+i)*f*.28,y,1.15+i%3*.75,glow,.8);
    }
    const y=90+(h-165)*(1-phase(t,19,sign<0?9:3));
    jelly(g,x+Math.sin(t*.64)*f*.16,y,small,t);
    for(let i=0;i<3;i++){
     const yy=155+phase(t,16,sign<0?10:0)*(h-109)-i*17;
     g.save();g.translate(x,yy);g.rotate(sign*Math.PI*.47);paintFish(g,0,0,small*.66,t+i,'lantern');g.restore();
    }
    g.globalAlpha=.55;
    for(let i=0;i<4;i++){
     const k=x+sign*(i-1)*f*.19;
     p(g,`M${k} ${h}Q${k+sign*13+Math.sin(t*1.4+i)*7} ${h-26-i*6} ${k+sign*5} ${h-50-i*10}`,null,water,1.2+i*.2);
    }
    g.globalAlpha=.80;
   }
  }
  function floor(g,w,h,t,dark){
   g.globalAlpha=.66;
   const x=-50+(w+100)*phase(t,23,8);
   creature(g,'boss',x,h*.47+Math.sin(t*.85)*2.4,.33,t);
   for(let i=0;i<4;i++)paintFish(g,x+45+i*18,h*.34+i%2*6,.48,t+i,dark?'lantern':'silver');
   g.globalAlpha=.92;
   for(let i=0;i<2;i++){
    const x2=(i?w*.79:w*.25)+Math.sin(t*.88+i*3)*Math.min(w*.12,51);
    creature(g,'crab',x2,h*.80,.27,t+i,Math.cos(t*.88+i*3)>0?1:-1);
   }
   g.globalAlpha=.73;
   const y=h-4;
   p(g,`M0 ${y}Q${w*.24} ${y-8} ${w*.49} ${y-2}T${w} ${y-3}`,null,dark?'#9e94c6':'#e6edc1',1.35);
   for(let i=0;i<8;i++){
    const x3=(i*93+w*.13)%w,tip=x3+Math.sin(t*1.3+i)*5;
    p(g,`M${x3} ${h}Q${x3-5} ${h-13} ${tip} ${h-21}M${x3} ${h}Q${x3+9} ${h-12} ${x3+9} ${h-15}`,null,dark?'#7672ac':'#508b78',1.6);
    arc(g,x3+5+Math.sin(t+i)*2,h-phase(t,5,i*.65)*(h-3),1.5,dark?'#b6ccff':'#edffff',.7);
   }
  }
  let job=0,frame=0;
  const stillMode=()=>reduce.matches||document.body.classList.contains('perf-low');
  const active=()=>!document.hidden&&!lobby.classList.contains('hidden')&&!lobby.classList.contains('museum-active')&&
    !$('#settingsDialog')?.open&&!$('#heroPickModal:not(.hidden)');
  const painters=[header,margins,floor];
  function drawAll(t){
   areas.forEach((area,i)=>{
    const {n,g}=area;if(!g||!area.visible)return;
    const w=n.clientWidth,h=n.clientHeight;
    if(!w||!h)return;
    const d=Math.min(1.35,devicePixelRatio||1,Math.sqrt(950000/(w*h)));
    if(w!==area.w||h!==area.h||d!==area.d){
     area.w=w;area.h=h;area.d=d;n.width=Math.max(1,Math.round(w*d));n.height=Math.max(1,Math.round(h*d));
    }
    g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
    g.save();painters[i](g,w,h,t,night());g.restore();
   });
  }
  function next(){
   job=0;if(!active()||stillMode()){sync();return;}
   frame+=.056;drawAll(frame);
   job=setTimeout(next,56);
  }
  function sync(){
   if(!active()){clearTimeout(job);job=0;lobby.dataset.oceanMotion='paused';return;}
   if(stillMode()){clearTimeout(job);job=0;drawAll(2.8);lobby.dataset.oceanMotion='still';return;}
   lobby.dataset.oceanMotion='playing';
   drawAll(frame);if(!job)job=setTimeout(next,56);
  }
  reduce.addEventListener?.('change',sync);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',()=>{clearTimeout(job);job=0;});
  const io=new IntersectionObserver(entries=>{
   for(const e of entries){const a=areas.find(k=>k.n===e.target);if(a)a.visible=e.isIntersecting;}
   sync();
  });
  const rs=new ResizeObserver(sync), mo=new MutationObserver(sync);
  for(const area of areas){io.observe(area.n);rs.observe(area.n);}
  for(const target of [lobby,document.body,document.documentElement,$('#settingsDialog'),$('#heroPickModal')])
   if(target)mo.observe(target,{attributes:true,attributeFilter:['class','open']});
  sync();
 }
 addEventListener('DOMContentLoaded',()=>{init();marginAquarium();});
 return {};
})();
