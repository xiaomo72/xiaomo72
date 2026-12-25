/* Brief aquarium scenes, confined to a decorative lobby gutter. */
const SeaFauna=(()=>{
 const $=s=>document.querySelector(s),clamp=x=>Math.max(0,Math.min(1,x)),
  ease=x=>{x=clamp(x);return x*x*(3-2*x);};
 const decks=[['追逐','小丑鱼','魔鬼鱼'],['灯笼鱼','月光水母','暮潮鲨鱼']];
 const p=(c,d,fill,stroke='',width=1)=>{const q=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(q);}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(q);}};
 const eye=(c,x,y,r,k)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=k;c.fill();};
 const arc=(c,x,y,r,k,w=.75)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle=k;c.lineWidth=w;c.stroke();};
 // The outfit is painted in each original animal's local coordinates. This is not a second fish layer.
 const isHoliday=()=>document.documentElement.classList.contains('snowtide');
 const isFei=()=>document.documentElement.dataset.whaleTheme==='feiyue';
 const motifInk='#472637',motifGold='#f3cd8f';
 function wingSeal(c,x,y,s,t=0){
  c.save();c.translate(x,y);c.scale(s,s*(.96+.04*Math.sin(t*7)));
  p(c,'M0 0Q-2-5-6-5Q-6-1-1 1Q-5 2-4 4Q-1 5 0 2Q1 5 4 4Q5 2 1 1Q6-1 6-5Q2-5 0 0Z','#c75561',motifGold,.62);
  p(c,'M-4-3L-1 0M4-3L1 0M0-1V2',null,'#ffe2ab',.55);c.restore();
 }
 function feiFish(c,t,kind){
  const pal={clown:['#fff1cf','#a53549','#ec8c84'],gold:['#e8ad5c','#895441','#ffe5ae'],silver:['#67a29b','#355362','#d9e8cb'],lantern:['#785269','#4c2945','#ffa58f']}[kind]||['#fff1cf','#a53549','#ec8c84'];
  const [body,fin,light]=pal;
  c.save();c.translate(-8,0);c.rotate(Math.sin(t*15)*.4);
  p(c,'M1 0Q-6-1-10-6Q-12-4-8 0Q-12 5-10 6Q-6 4 1 0Z',fin,motifInk,.85);
  p(c,'M-8-3L-2 0L-8 3',null,light,.62);c.restore();
  p(c,'M-6-2Q-5-8 3-7L6-3M-3 4Q0 8 5 4',fin,motifInk,.75);
  p(c,'M-10 0Q-5-6 3-5Q10-5 13 0Q10 5 3 5Q-5 6-10 0Z',body,motifInk,.9);
  p(c,'M-7 0Q-4-4 1-4Q3-2-1 .3Q-3 3-6 2Z M3-4Q6-4 8-2Q7-.2 4-.5Z M0 2Q4 .8 6 2Q5 4 3 4Z',fin);
  p(c,'M-7-1Q-5-3-2-3 M-2 4Q3 5 8 3',null,light,.71);
  if(kind==='lantern'){p(c,'M6-4Q9-10 14-8',null,motifGold,.72);p(c,'M12-8L14-10L16-8L14-5Z',light,motifInk,.52);}
  eye(c,9,-.65,1.15,motifInk);eye(c,9.3,-1,.36,'#fff7df');
 }
 function feiRay(c,t){
  const f=Math.sin(t*8.5)*3.2;
  c.save();c.translate(-6,2);c.rotate(Math.sin(t*6)*.18);
  p(c,'M3-1Q-9 3-17 .2Q-23-2-28 2',null,'#b77570',1.15);
  p(c,'M-27 1L-30 0L-29 3Z','#eab982');c.restore();
  p(c,`M-8 0Q-12-5-18 ${-10-f}Q-7-13 3-7Q9-7 14-2L17 0L13 2Q8 9 0 6Q-9 13-15 ${8+f}L-7 3Z`,'#973c54',motifInk,1.1);
  p(c,`M-14 ${-9-f}Q-6-10 1-4M-12 ${7+f}Q-5 7 3 3`,null,motifGold,1);
  p(c,'M-7 .4Q0-1 12 1Q5 6-1 4Z','#edb5a0');
  eye(c,10,-1.7,1,motifInk);eye(c,10.2,-2,.33,'#ffe9c8');
 }
 function feiJelly(c,t){
  for(let i=-1;i<=1;i++)p(c,`M${i*4} 2Q${i*4+Math.sin(t*5+i)*3} 7 ${i*4} 10t1 3`,null,i?'#be7182':motifGold,.85);
  p(c,'M-9 1Q-7-3-5-5Q0-11 5-5Q8-3 9 1Q4 5 0 3Q-5 5-9 1Z','#be5c70',motifInk,.82);
  p(c,'M-7 1Q0 4 7 1M-4-3Q-2-6 0-6M2-4Q5-2 5 0',null,'#ffdaa4',.65);
  eye(c,-2,-.5,.66,motifInk);eye(c,2,-.5,.66,motifInk);
 }
 const hollyRed=['#b62b41','#f08f87','#622f38'],firGreen=['#27735b','#87bb95','#18503e'];
 const cream='#fff2db',creamShade='#dac9ad',gold='#ffce66',ink='#2e3433';
 function fishCap(c,x,y,s,hue=0,tilt=0){
   c.save();c.translate(x,y);c.rotate(tilt);c.scale(s,s);
   const coat=hue?firGreen:hollyRed;
   p(c,'M-5.7.1Q-4.9-3.9-2.2-4.9Q.2-6.5 3.1-5.4Q6.5-4.4 6.7 .3L4.5 1.3Z',coat[0],ink,.74);
   p(c,'M-2.3-4.9Q-5.7-4.9-8.3-1.7Q-7.9-.2-6.4.6Q-5.1-1.5-2-1.9Z',coat[0],ink,.74);
   p(c,'M-.5-4.85Q1.7-5.55 3.9-4',null,coat[1],.65);
   p(c,'M-5.7-.4Q-.1-1.4 6-.6L6.5 .65L5.7 1.45Q2 1.05-1.2 1.5Q-4.4 1.8-5.8 1.45L-6.3 .7Z',cream,ink,.68);
   p(c,'M-5.8 1.45Q-2.5 1.8.5 1.6Q3.8 1.5 5.9 1.1',null,'#c8ac93',.53);
   eye(c,-8,-1.1,1.27,ink);eye(c,-8,-1.1,.9,cream);
   c.restore();
 }
 function fishScarf(c,x,y,s,hue=0,bend=0){
   c.save();c.translate(x,y);c.scale(s,s);
   const col=hue?firGreen:hollyRed;
   p(c,'M0-3Q2-2 3.2 1.4L-2 '+(6+bend)+'-6 '+(5+bend)+'-1 1Z',col[0],ink,.85);
   p(c,'M-1-4Q1-4 3-2L2.8 2.7Q1 4.2-.7 3L-1.8 .3Z',col[0],ink,.85);
   p(c,'M-.2-3Q1 0 .7 2.4M-4 '+(4+bend)+'l2 .5',null,cream,1.05);
   c.restore();
 }
 function fishBell(c,x,y,s){
   c.save();c.translate(x,y);c.scale(s,s);
   p(c,'M-2-2Q0-4 2-2L3 1L4 2.6H-4L-3 1Z',gold,ink,.8);
   p(c,'M-1.5-1.7L-2.3 .7',null,'#fff2ae',.85);
   eye(c,0,2.9,1.1,'#cf8443');c.restore();
 }
 function laneGreeting(){
   const ss=Math.min(isFei()?1.29:1.04,(H-2)/25),yy=H*.53;
   paintFish(c,W*.18,yy,ss*.88,0,'clown');
   paintFish(c,W*.36,yy+2,ss*.68,.65,'gold');
   ray(c,W*.59,yy-1,ss*.83,.42,-1);
   paintFish(c,W*.80,yy+2,ss*.75,1.5,'silver',-1);
 }

 function paintFish(c,x,y,s,t,kind,dir=1){
  c.save();c.translate(x,y);c.scale(s*dir,s);c.rotate(.08*Math.sin(t*9));c.lineJoin='round';c.lineCap='round';
  if(isFei()){feiFish(c,t,kind);c.restore();return;}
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
  if(isHoliday()){
   if(kind==='gold'){fishScarf(c,-3,0,.89,1,Math.sin(t*8)*.7);fishBell(c,1,4,.82);}
   else if(kind==='lantern'){fishScarf(c,-2,0,.78,0,Math.sin(t*8)*.8);fishBell(c,1,4,.74);}
   else{fishCap(c,.5,-4.65,.77,0,.06);if(kind==='clown')fishScarf(c,-2,0,.74,0,Math.sin(t*8)*.75);}
  }
  eye(c,8,-1.2,1.05,'#203956');eye(c,8.35,-1.55,.33,'#fffbe5');c.restore();
 }
 function shark(c,x,y,s,t,hammer,open){
  c.save();c.translate(x,y);c.rotate(Math.sin(t*(hammer?6.8:7.7))*.09);c.scale(s,s);c.lineJoin='round';
  const red=isFei(),rim=red?'#492938':hammer?'#304d78':'#265e79',back=red?(hammer?'#62567b':'#854357'):hammer?'#7492b7':'#4b91a9';
  c.save();c.translate(-17,0);c.rotate(Math.sin(t*(hammer?13:17))*(hammer?.44:.32));
  p(c,hammer?'M0 0Q-6-1-10-8L-10 0-11 7Q-5 4 0 0Z':'M0 0Q-5-2-8-9Q-10-5-8 0Q-11 3-10 7Q-4 5 0 0Z',back,rim,.8);c.restore();
  p(c,'M-5-3Q-5-9-10-12Q0-11 4-4M-3 3Q-7 8-3 9L6 5',back,rim,.9);
  p(c,hammer?'M-20 0Q-7-6 6-5L12-4 17-7 21-6 21 4 15 4 12 2Q5 7-4 5Z':
   'M-20 0Q-12-3-3-5Q10-8 22-2Q24 0 20 3Q9 9-3 5Q-9 4-20 0Z',back,rim,1.05);
  p(c,hammer?'M-15 1Q1 5 14-1L20-1v3l-6 0Q3 7-5 4Z':'M-15 1Q4 5 21-1L20 2Q9 8-4 4Z','#d7eef1');
  p(c,'M6-1q-1.6 1.4-.4 3M4-.8q-1.2 1.3-.4 2.6',null,rim,.65);
  if(red){p(c,'M-13-1Q-5-7 7-4M-3-5L-6-9',null,motifGold,.74);wingSeal(c,2,1,.58,t);}
  eye(c,hammer?18:16,-2.1,1.08,'#233951');
  if(open&&!hammer)p(c,'M15 .4Q20-.7 23 .1L20 3.8Q17 4.3 15 .4Z','#264768');
  else p(c,hammer?'M17 .7q2.6 1 3.4-.6':'M17 .7q2.8 .9 4.5-.4',null,rim,.78);
  if(isHoliday()){
   if(hammer){fishScarf(c,3,1,1.24,1,Math.sin(t*7));fishBell(c,5,5,1.15);}
   else{fishCap(c,9.8,-5.9,1,0,.16);fishScarf(c,3,1,1.15,0,Math.sin(t*6));}
  }
  c.restore();
 }
 function ray(c,x,y,s,t,dir){
  c.save();c.translate(x,y);c.scale(s*dir,s);c.rotate(Math.sin(t*4)*.19);c.lineJoin='round';
  if(isFei()){feiRay(c,t);c.restore();return;}
  const f=Math.sin(t*9)*3.4;
  c.save();c.translate(-7,2);c.rotate(Math.sin(t*7)*.26);p(c,'M1-1Q-8 3-16 0Q-22-1-26 3',null,'#557d96',1.25);c.restore();
  p(c,'M-9 0Q-7-5-13 '+(-9-f)+'Q-5-11 4-7Q10-6 14-2L17-4 16 0 17 3 13 2Q8 9-2 8Q-7 '+(10+f)+'-13 '+(8+f)+'L-6 2Z','#8b9ccc','#446e8e',.95);
  p(c,'M-9 0Q0-1 13 1Q7 6-2 5Z','#cff1e7');
  if(isHoliday()){fishCap(c,2.2,-6.5,.84,0,.14);fishBell(c,7,4,.78);}
  eye(c,11,-2.1,.8,'#26395f');c.restore();
 }
 function jelly(c,x,y,s,t){
  c.save();c.translate(x,y);const b=Math.sin(t*5);c.scale(s*(1+b*.07),s*(1-b*.12));
  if(isFei()){feiJelly(c,t);c.restore();return;}
  for(let j=-1;j<=1;j++)p(c,'M'+(j*3)+' 2Q'+(j*4+2*b)+' 7 '+(j*3)+' 9t1 5',null,'#bbabed',1);
  p(c,'M-8 1c0-11 16-11 16 0q-2 3-4 1Q2 5 0 2q-2 4-4 0Q-7 4-8 1Z','#b0abed','#e6e5fc',.8);
  p(c,'M-5-1q1-4 5-4',null,'#f8edff',.9);if(isHoliday()){fishScarf(c,0,2,.52,0,Math.sin(t*5)*1.8);fishBell(c,1,6,.69);}c.restore();
 }
 let layer,cv,c,W=0,H=0,D=1,next=0,raf=0,scene='',start=0,paintTime=0,previous='',rotation=[],theme=null,season=null,tint=null,stillMedia,seen=false;
 const night=()=>document.documentElement.classList.contains('moonsea');
 const still=()=>document.body.classList.contains('perf-low')||stillMedia.matches;
 function inFrame(){const r=layer.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth}
 function usable(){
  const l=$('#lobbyView'),d=$('[data-tab=deploy].active');
  return !document.hidden&&l&&!l.classList.contains('hidden')&&!l.classList.contains('museum-active')&&
   d&&!$('.fei-palace-shell[open]')&&!$('#feiBulletin')?.open&&!$('#settingsDialog')?.open&&!$('#onlineDialog')?.open&&(isFei()?inFrame():seen);
 }
 function size(){
  const w=cv.clientWidth,h=cv.clientHeight;if(w<1||h<1)return;
  const dp=Math.min(devicePixelRatio||1,1.5);
  if(w!==W||h!==H||dp!==D){W=w;H=h;D=dp;cv.width=Math.round(w*D);cv.height=Math.round(h*D);}
 }
 const empty=()=>{if(c){c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H);}};
 // Each school crosses at its own speed. Its loop seam is fully outside the canvas.
 const rubyKinds=['clown','gold','silver','ray','lantern','jelly'];
 let rubyStart=0,rubyPaint=0;
 function rubyDraw(elapsed,t,low){
  empty();
  const margin=54,span=W+margin*2,h=H*.5;
  const n=Math.max(5,Math.min(12,Math.round(W/92)+2));
  const scale=Math.min(1.22,Math.max(.69,H/38));
  for(let i=0;i<n;i++){
   const far=i%2===1,dir=far?-1:1,kind=rubyKinds[i%rubyKinds.length];
   const speed=(far?28:41)+((i*7)%13);
   const phase=((i+.38)*span/n+elapsed*speed)%span;
   const x=dir>0?phase-margin:W+margin-phase;
   const base=h+(far?-.105:.11)*H;
   const s=scale*(kind==='ray'?.82:kind==='jelly'?.7:far?.66:.86);
   const y=base+Math.sin(elapsed*(1.7+i%3*.18)+i*1.4)*Math.min(H*.105,3.4);
   const fin=elapsed+i*.94;
   if(x<-37||x>W+37)continue;
   c.save();c.globalAlpha=far?.79:.97;
   if(!low&&kind!=='jelly'&&x>0&&x<W){
    c.save();c.globalAlpha=.34;
    for(let j=0;j<2;j++){const bx=x-dir*(19+6*j)*s,by=y-(2+3*j)*s;
     arc(c,bx,by,(.73+.19*j)*s,'#fff0d1',.68);
    }
    c.restore();
   }
   if(kind==='ray')ray(c,x,y,s,fin,dir);
   else if(kind==='jelly')jelly(c,x,y-2,s,fin);
   else paintFish(c,x,y,s,fin,kind,dir);
   c.restore();
  }
 }
 function rubyTick(t){
  raf=0;
  if(!isFei()||!usable()||stillMedia.matches){sync();return;}
  const low=document.body.classList.contains('perf-low');
  if(t-rubyPaint>=(low?82:32)){size();rubyDraw(Math.max(0,t-rubyStart)/1000,t,low);rubyPaint=t;}
  raf=requestAnimationFrame(rubyTick);
 }
 function draw(name,u,sec){
  empty();const s=(isHoliday()||isFei())?Math.min(1.4,(H-2)/23):Math.min(1.02,(H-2)/19)*(W<430?.91:1),cy=H*.53;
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
   const pathX=u=>-40+(W+82)*u, x=pathX(u);
   const rayY=(i,t)=>cy+(i?4:-1)+2*Math.sin(t*2+i);
   // Shallow fin wakes sit behind both rays. Sample where each swimming ray
   // actually was, so the bubbles drift up as the two animals cross.
   // This animated pass is never entered in low-power/reduced-motion mode.
   if(isHoliday()){
    c.save();c.lineCap='round';
    for(let i=0;i<2;i++){
     const dir=i?-1:1,k=s*(i?.79:1),offset=i?.68:0;
     for(let j=0;j<3;j++){
      const age=.13+j*.087;
      if(sec<age)continue;
      const tt=sec-age, X0=pathX(u*tt/sec);
      const phase=Math.sin((tt+offset)*9);
      const X=(i?W-X0+45:X0)-dir*(12+j*1.7)*k;
      const Y=rayY(i,tt)+(2+phase*1.9)*k-j*1.4;
      if(X<1||X>W-1||Y<2||Y>H-2)continue;
      c.globalAlpha=[.58,.41,.26][j];c.strokeStyle=i?'#b9dadd':'#cfe4e1';
      c.lineWidth=(j===0?.85:.64)*k;
      c.beginPath();c.moveTo(X-dir*(5+j)*k,Y+.7*k);
      c.quadraticCurveTo(X-dir*2*k,Y-1.25*k,X,Y);c.stroke();
      if(j===1)arc(c,X-dir*2*k,Y-1.45*k,.58*k,'#e3e9d4',.53*k);
     }
    }
    c.restore();
   }
   for(let i=0;i<2;i++)ray(c,i?W-x+45:x,rayY(i,sec),s*(i?.79:1),sec+i*.68,i?-1:1);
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
  const pool=tint?['小丑鱼','魔鬼鱼','灯笼鱼','月光水母','暮潮鲨鱼']:decks[theme?1:0];if(!rotation.length){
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
  raf=0;if(isFei()||!usable()||still()||theme!==night()){sync();return;}
  const time=Math.max(0,(t-start)/1000),len=scene.includes('鲨')||scene==='追逐'?5.3:4.5;
  if(time>=len){empty();if(season||tint)laneGreeting();scene='';layer.dataset.fauna='idle';layer.dataset.scene='';queue((season||tint)?1800+Math.random()*1300:8300+Math.random()*6500);return;}
  if(t-paintTime>=33){size();draw(scene,time/len,time);paintTime=t;}
  raf=requestAnimationFrame(tick);
 }
 function sync(){
  if(!layer)return;size();
  if(theme!==night()||season!==isHoliday()||tint!==isFei()){cancel();rotation=[];previous='';theme=night();season=isHoliday();tint=isFei();}
  if(!usable()){cancel();empty();layer.dataset.fauna='paused';layer.dataset.scene='';layer.dataset.feiActor='still';return;}
  layer.dataset.feiActor=isFei()&&!still()?'live':'still';
  if(isFei()){
   if(stillMedia.matches){cancel();empty();laneGreeting();layer.dataset.fauna='still';layer.dataset.scene='';return;}
   layer.dataset.fauna='playing';layer.dataset.scene='绯月鱼群';
   if(!raf){
    clearTimeout(next);next=0;
    rubyStart=performance.now();rubyPaint=rubyStart;
    rubyDraw(0,rubyStart,document.body.classList.contains('perf-low'));raf=requestAnimationFrame(rubyTick);
   }
   return;
  }
  if(still()){
   cancel();empty();layer.dataset.fauna='still';layer.dataset.scene='';
   if(season||tint)laneGreeting();
   else if(theme)jelly(c,W*.20,H*.50,.53,0);
   else paintFish(c,W*.20,H*.50,.58,0,'clown');
   return;
  }
  if(!raf&&!next){empty();if(season||tint)laneGreeting();layer.dataset.fauna='idle';layer.dataset.scene='';queue((season||tint)?(previous?1700:1150):(previous?3700:2350));}
 }
 function init(){
  layer=$('#seaFaunaLane');cv=layer?.querySelector('canvas');c=cv?.getContext('2d');if(!c)return;
  stillMedia=matchMedia('(prefers-reduced-motion: reduce)');stillMedia.addEventListener?.('change',sync);
  document.addEventListener('visibilitychange',sync);addEventListener('pagehide',cancel);
  addEventListener('scroll',()=>{if(isFei()&&!raf&&!next)sync()},{capture:true,passive:true});
  addEventListener('season-change',sync);
  const io=new IntersectionObserver(([e])=>{seen=e.isIntersecting;sync();});io.observe(layer);
  const rs=new ResizeObserver(sync);rs.observe(layer);
  const mo=new MutationObserver(sync);
  for(const e of [document.body,document.documentElement,$('#lobbyView'),$('[data-tab=deploy]'),$('#settingsDialog'),$('#onlineDialog'),$('#feiBulletin')]){
   if(e)mo.observe(e,{attributes:true,attributeFilter:['class','open','data-whale-theme']});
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
   if(isHoliday()){
    const r=def.radius;if(kind==='crab'){fishCap(g,-r*.18,-r*.53,r*.057,1);fishBell(g,r*.33,r*.21,r*.064);}
    else if(kind==='boss'){fishCap(g,r*.24,-r*.57,r*.061);fishScarf(g,r*.37,r*.16,r*.067,0,Math.sin(t*6));}
   }
   g.restore();
  }
  function header(g,w,h,t,dark){
   const color=isHoliday()?'#ede4b3':dark?'#a7b4ff':'#7bf8de';
   g.globalAlpha=isHoliday()?.83:.68;
   for(let i=0;i<9;i++){
    const x=(i*49+w*.08+t*(11+i%3)*2.1)%(w+50)-25;
    const y=isHoliday()?19+(i%3)*8+Math.sin(t*1.8+i)*2:5+(i%3)*5+Math.sin(t*1.8+i)*2;
    paintFish(g,x,y,isHoliday()?(i%3===0?.77:.54):(i%3===0?.49:.37),t+i,dark?(i%3?'silver':'lantern'):(i%3?'silver':'clown'));
   }
   g.globalAlpha=.67;
   const progress=phase(t,24,8);
   ray(g,w+36-(w+72)*progress,Math.min(h-11,isHoliday()?28:18)+4*Math.sin(t*.9),isHoliday()?.63:.46,t,-1);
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
