const Diva=(()=>{
 const images=['SPRITE_0','SPRITE_1'].map(src=>{const i=new Image();i.src=src;return i});
 const tau=Math.PI*2,mint='#69ffda',gold='#ffdd98',colors=[mint,'#93dfff',gold,'#aaffdc',gold];
 function ring(c,x,y,r,color,w=1,a=0,b=tau){
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.arc(x,y,r,a,b);c.stroke()
 }
 function star(c,x,y,r,color){
  c.save();c.translate(x,y);c.beginPath();c.moveTo(0,-r);
  for(let n=0;n<4;n++){c.quadraticCurveTo(0,0,r,0);c.rotate(Math.PI/2)}
  c.fillStyle=color;c.fill();c.restore()
 }
 function trail(c,i=0,t){
  c.save();c.lineCap='round';const col=colors[i];
  if(!(typeof document!=='undefined'&&document.body?.classList.contains('perf-low'))){c.shadowBlur=6;c.shadowColor=col;}
  if(i===3){ring(c,-21,0,26,col,5,-1,1);ring(c,-21,0,30,'#fff',1,-.87,.87)}
  else if(i===2){ring(c,0,0,12,gold,2);star(c,0,0,16,'#fff');ring(c,-7,0,16,mint,2,-1,1)}
  else if(i===1){for(let j=0;j<3;j++)ring(c,-j*6,0,6+j*2,col,2,-1.1,1.1)}
  else {ring(c,0,0,8,col,2);star(c,0,0,7,'#fff');c.fillStyle=col;c.font='bold 13px serif';c.fillText('♪',-20,-2)}
  c.restore()
 }
 // Separate pivots for the head, headphones, hair locks, skirt, tail and paired limbs.
 const paths=new Map();
 function shape(c,d,f,l='#09232c',w=1.6){
  let p=paths.get(d);if(!p){p=new Path2D(d);paths.set(d,p)}
  if(f){c.fillStyle=f;c.fill(p)}if(l){c.strokeStyle=l;c.lineWidth=w;c.stroke(p)}
 }
 function grad(c,x,y,u,v,...a){const g=c.createLinearGradient(x,y,u,v);a.forEach((s,j)=>g.addColorStop(j/(a.length-1),s));return g}
 function dot(c,x,y,r,f){c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
 function line(c,x,y,u,v,color,w){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 function part(c,x,y,r=0){c.save();c.translate(x,y);c.rotate(r)}
 // Coordinates are registered against the supplied hand-drawn pose sheets.
 const poses=[
  // hip, foot baseline, eye line, skirt hem, near & far hip joints
  [289,261,501,265,98,295,90,'M0 0H512V248H351Q337 283 290 274L244 259L240 311H0Z',-23,13],
  [186,251,483,182,96,206,91,'M0 0H338V250H240Q220 284 150 254L142 314H0Z',-19,15],
  [535,251,483,532,96,556,91,'M338 0H684V257L572 261L505 268L490 313H338Z',-19,15],
  [878,259,480,910,107,935,102,'M685 0H1132V224L951 230L906 270L874 292L825 270L812 327H685Z',-25,19],
  [1321,250,477,1361,104,1384,106,'M1134 0H1536V231L1378 234L1366 260L1325 270L1262 237L1250 315H1134Z',-17,15],
  [164,257,467,168,109,191,109,'M0 0H337V251L218 258Q189 288 122 254L112 319H0Z',-21,21],
  [484,256,470,514,116,535,114,'M337 0H683L681 199L658 242V255L536 265Q500 292 439 257L430 342H337Z',-23,22],
  [829,278,468,869,145,891,143,'M683 0H1127V199L1092 242V254L898 254L855 300L772 275L750 341H658V242L681 199Z',-24,23],
  [1282,275,469,1357,150,1381,151,'M1127 0H1536V252L1362 256L1315 301L1235 279L1208 352H1092V242L1127 199Z',-22,23]
 ];
 // The atlases themselves are never edited. Cache only small transparent iris stencils.
 const freeIris=[
  [266,98,295,90],[255,99,284,91],[251,99,279,91],
  [302,97,330,90],[304,100,330,94],[348,121,375,117]
 ];
 const irisPatchCache=new Map();
 function irisPatch(atlas,frame,side,flipped){
  const image=images[atlas],tint=typeof StarEyes==='undefined'?null:StarEyes.palette('diva',side,flipped);
  if(!tint||!image.naturalWidth||typeof document==='undefined')return null;
  const name=[atlas,frame,side,flipped?1:0].join(':');
  if(irisPatchCache.has(name))return irisPatchCache.get(name);
  let ox=0,oy=0,cx,cy;
  if(atlas===0){
   const v=freeIris[frame];if(!v)return null;
   ox=frame%3*512;oy=frame>=3?512:0;cx=v[side*2];cy=v[side*2+1];
  }else{
   const v=poses[frame];if(!v)return null;
   oy=frame>=5?512:0;cx=v[3+side*2];cy=v[4+side*2]+(side===1?1:0);
  }
  // Match the painted iris aperture, not a flat wash: keep sclera, ink, split fringe and neutral highlights.
  const hx=side?6:7, hy=8, x=ox+cx-hx,y=oy+cy-hy,w=hx*2+1,h=hy*2+1;
  const stamp=document.createElement('canvas');stamp.width=w;stamp.height=h;
  const c=stamp.getContext('2d',{willReadFrequently:true});
  c.drawImage(image,x,y,w,h,0,0,w,h);
  const rgb=c.getImageData(0,0,w,h),out=rgb.data,tone=StarEyes.shades(tint);
  for(let py=0;py<h;py++)for(let px=0;px<w;px++){
   const i=(py*w+px)*4,r=out[i],g=out[i+1],b=out[i+2];
   const dx=(px-hx)/(hx-.15),dy=(py-hy+.5)/(hy-.25),edge=dx*dx+dy*dy;
   const green=g-r,teal=b-r,ink=.22*r+.65*g+.13*b;
   if(out[i+3]<235||green<13||teal<5||ink<38||edge>=1){out[i+3]=0;continue;}
   const a=Math.min(1,(1-edge)*4,green/24,.13+(ink-28)/80);
   const v=tone(ink/255);out[i]=v[0];out[i+1]=v[1];out[i+2]=v[2];out[i+3]=Math.round(a*235);
  }
  c.putImageData(rgb,0,0);
  const result={stamp,x,y,w,h};irisPatchCache.set(name,result);return result;
 }
 function paintSource(c,atlas,frame,flip,sx,sy,sw,sh,dx,dy,dw,dh){
  Ink38.paint(c,images[atlas],sx,sy,sw,sh,dx,dy,dw,dh);
  for(let side=0;side<2;side++){
   const p=irisPatch(atlas,frame,side,flip);if(!p)continue;
   const x=Math.max(sx,p.x),y=Math.max(sy,p.y),r=Math.min(sx+sw,p.x+p.w),b=Math.min(sy+sh,p.y+p.h);
   if(r<=x||b<=y)continue;
   c.drawImage(p.stamp,x-p.x,y-p.y,r-x,b-y,dx+(x-sx)*dw/sw,dy+(y-sy)*dh/sh,(r-x)*dw/sw,(b-y)*dh/sh);
  }
 }
 const borders=[
 'M0 0H337V512H0Z','M337 0H683L681 199L658 242V512H337Z',
 'M683 0H1127V199L1092 242V512H658V242L681 199Z','M1127 0H1536V512H1092V242L1127 199Z'
 ];
 function mask(c,s){if(!paths.has(s))paths.set(s,new Path2D(s));c.clip(paths.get(s))}
 function stride(c,t,side,x,height,intensity){
  const phase=t*11.5+(side<0?Math.PI:0),swing=Math.cos(phase),lift=Math.max(0,-Math.sin(phase));
  const ankleX=x*.36+91*swing*intensity-14-33*lift*lift,ankleY=height-49-lift*71*intensity,
        dx=ankleX-x,dy=ankleY,d=Math.hypot(dx,dy),r=100,
        bend=Math.sqrt(Math.max(0,r*r-d*d*.25)),kx=x+dx*.5+bend*dy/d,ky=dy*.5-bend*dx/d;
  const outline='#0c1d2a',shade=side>0?'#242733':'#393c4f';
  part(c,x,0,-Math.atan2(kx-x,ky));c.scale(1,Math.hypot(kx-x,ky)/106);
  shape(c,'M-22 -8L22 -8L18 48H-17Z','#ffd9bc',outline,2.6);
  shape(c,'M-19 31Q0 25 20 30Q17 73 13 105Q1 121 -13 106Z',grad(c,-16,0,17,0,'#242631',shade,'#242636'),outline,2.5);
  shape(c,'M-19 30Q0 23 20 29L19 36Q-1 30 -18 37Z',mint,outline,1.7);
  shape(c,'M-15 41Q-12 75 -10 96L-10 42Z','#cfefff38',null);c.restore();
  dot(c,kx,ky,14.7,outline);dot(c,kx,ky,12.6,shade);
  part(c,kx,ky,-Math.atan2(ankleX-kx,ankleY-ky));c.scale(1,Math.hypot(ankleX-kx,ankleY-ky)/106);
  shape(c,'M-13 -2Q-17 19 -16 40L-10 102L10 102Q8 56 13 26L13 -2',grad(c,-16,0,12,0,'#292939',shade,'#20212d'),outline,2.6);
  shape(c,'M-11 11Q-14 40 -7 90L-7 27Z','#ffffff25',null);c.restore();
  dot(c,kx,ky,11,shade);
  part(c,ankleX,ankleY,.89*lift-.12*swing);
  shape(c,'M-13 -6Q-5 0 12 -6Q12 17 29 22C44 27 38 47 24 48L2 45L-6 32L-9 43H-16Z',grad(c,-15,0,26,30,'#454657','#121626','#353547'),outline,2.7);
  shape(c,'M-15 15L-8 19Q5 41 36 33L35 43Q9 51 -5 34L-9 27L-9 42L-16 41Z',mint,outline,2);
  shape(c,'M-13 -8Q1 -2 12 -8L13 0Q0 6 -13 0Z','#464853',outline,1.6);star(c,9,9,6,gold);c.restore()
 }
 function eyes(c,x,y,r,shut){
   part(c,x,y,r);
   if(shut){
    shape(c,'M-10 -5Q0 -9 8 -6L8 4Q-2 10 -10 5Z','#ffe7d4',null);
    shape(c,'M-11 -1Q-2 5 8 -1L6 1',null,'#271d32',2.45)
   }else star(c,1,-1,2.3,'#ffffff');
   c.restore()
 }
 function aura(c,t,run,cast){
   c.save();c.lineCap='round';
   for(let k=0;k<3;k++){
    const a=t*1.25+k*tau/3;
    part(c,0,337);c.scale(1,.17);ring(c,0,0,87+8*k,k===1?gold:mint,2,a,a+1.46);c.restore();
    star(c,95*Math.cos(a),337+16*Math.sin(a),4,gold)
   }
   for(let k=0;k<12;k++){
    const q=(k*.618+t*.33)%1,x=Math.sin(k*12.14+t*.9)*(83+q*34)-run*q*65,y=323-280*q;
    c.globalAlpha=Math.sin(q*Math.PI)*.85;
    if(k%3===0){part(c,x,y,Math.sin(t+k)*.23);c.fillStyle=k%2?gold:mint;c.font='bold 16px serif';c.fillText('♪',0,0);c.restore()}
    else star(c,x,y,3+Math.sin(t*5+k)*2,k%2?'#fff':mint)
   }
   // Equalizer in the left margin.
   c.globalAlpha=.78;
   for(let k=0;k<7;k++){
    const h=4+6*(1+Math.sin(t*5+k*1.4));
    for(let sign of [-1,1])line(c,sign*(142-k*4),202-h*.7,sign*(142-k*4),202+h*.7,k===3?gold:mint,1.5)
   }
   if(cast<.85){
    c.globalAlpha=Math.sin(Math.PI*cast/.85);
    for(let j of [-1,1]){
      part(c,j*15,120,j*.13);c.scale(j,1);
      for(let k=0;k<5;k++){
       part(c,0,0,k*.24);
       shape(c,'M0 17Q71 -69 146 -59Q110 9 0 17',grad(c,0,0,148,0,'#2efbd255','#c1fffee0','#ffedac70'),'#fff6bc',1);c.restore()
      }c.restore()
    }
   }c.restore()
 }
 // Running rig. Hip origin, positive X is the direction of travel.
 function runArm(c,sx,sy,x,y,back){
  const dx=x-sx,dy=y-sy,d=Math.max(1,Math.hypot(dx,dy));
  const bend=Math.sqrt(Math.max(0,62*62-d*d*.25));
  const ex=(sx+x)*.5-dy/d*bend,ey=(sy+y)*.5+dx/d*bend;
  const skin=back?'#eebd9f':'#ffe0c9',edge='#091e26';
  part(c,sx,sy,Math.atan2(ey-sy,ex-sx));
  c.scale(Math.hypot(ex-sx,ey-sy)/64,1);
  shape(c,'M1 -14C-17 -14 -17 14 1 14L64 11 64 -12Z',skin,edge,2.4);
  shape(c,'M15 -15L64 -13L66 12L15 14Z','#30354a',edge,2);
  shape(c,'M15 -14H24V14H15Z',mint,edge,1.4);c.restore();
  part(c,ex,ey,Math.atan2(y-ey,x-ex));c.scale(Math.hypot(x-ex,y-ey)/64,1);
  shape(c,'M-4 -13Q14 -15 55 -24Q66 0 55 24Q17 11 -4 13Q-18 0 -4 -13Z',grad(c,0,-18,0,21,'#4a4e5c','#242636','#171b29'),edge,2.5);
  shape(c,'M48 -22L56 -24Q65 1 55 24L47 21Q55 2 48 -22',mint,edge,1.6);
  for(let j=0;j<3;j++)line(c,22+j*7,-7,20+j*7,j*3+1,'#60e7b5',3);
  shape(c,'M55 -8L68 -11Q77 -12 79 -5L78 5Q73 12 56 8Z',skin,edge,2);
  for(let k=-1;k<2;k++)line(c,70,k*4,77,k*4,'#a86d61',1);c.restore()
 }
 function runner(c,t,i,age,run,accent,aim,flip=false){
   const sheet=images[1];if(!sheet.naturalWidth)return;
   const a=11.5*t,step=Math.cos(a),sweep=Math.sin(a),lift=Math.cos(a*2);
   const hit=i<0?0:Math.sin(Math.PI*Math.min(1,Math.max(0,age/DIVA_GEAR[i].fireRate)));
   const height=213+8*lift,dx=-21+5*sweep,dy=338-height*.70;
   part(c,dx,dy);c.scale(.70,.70);
   function draw(path){c.save();mask(c,path);paintSource(c,1,8,flip,1104,512,432,512,0,0,432,512);c.restore()}
   // Trailing curl and separate forelock, drawn from the supplied side pose.
   part(c,0,-11,.16+.17*Math.sin(a-.8));
   c.translate(-174,-272);
   draw('M13 228H107L121 243L110 269L139 292L116 346L79 357L22 351Z');
   c.restore();
   stride(c,t,1,10,height,run);stride(c,t,-1,-12,height,run);
   const tilt=.05*sweep+.045*hit;
   c.rotate(tilt);
   const bob=3*step,neck=52+bob,lean=.04*step;
   part(c,neck,-111,.12+.066*Math.sin(a-.74));
   c.translate(-237,-161);
   draw('M22 46H235L229 156L184 188L128 208L99 211L84 220L102 227L98 240L22 260Z');
   shape(c,'M206 139Q172 190 94 204Q70 204 85 186Q33 228 100 244Q144 254 206 139',grad(c,160,161,110,244,'#0b6c58','#0e936d','#49d497'),null);
   shape(c,'M188 161Q155 213 92 219Q113 229 146 209Q133 219 123 228Q181 207 188 161','#08624e',null);
   shape(c,'M150 192Q47 227 83 184Q34 239 150 192','#8ff1ba',null);
   c.restore();
   let front=[55+77*step,-48-45*step],back=[55-77*step,-48+45*step],angle=0;
   // The two hands share the same rigid grip transform on the lyre and staff.
   let gx=100+step*8+hit*26,gy=-51+6*sweep-hit*26;
   if(i===1||i===2){
    if(i===2)gx-=13;
    angle=i===1?.10*step-.20*hit:-.40+.12*step+.30*hit;
    const l=i===1?30:51;
    front=[gx-l*Math.cos(angle),gy-l*Math.sin(angle)];
    back=[gx+l*Math.cos(angle),gy+l*Math.sin(angle)];
   }else if(i===0||i===3){
    front=i===3?[108+step*16+hit*40,-35-12*step-hit*31]:[99+step*18+hit*43,-58-17*step-hit*20];
    angle=i===3?-.22+.2*step+hit*1.15:-.45+.18*step+hit*.35;
   }
   runArm(c,56-bob,-79,...back,true);
   part(c,0,0,lean);
   c.translate(-184,-273);
   draw('M119 263L133 242L177 221L197 205L207 176L241 166L238 207L215 242L247 265Q209 316 150 287L122 273Z');
   // Neck, jaw and collar share the torso transform throughout the stride.
   shape(c,'M214 174Q229 167 243 180L238 204L215 224L203 213Z',grad(c,214,176,230,207,'#818fa3','#e8eff1','#9eaabc'),null);
   shape(c,'M223 157Q229 174 220 179Q229 189 240 187L249 172L246 159',grad(c,232,169,231,186,'#c77f6d','#f7b995','#ffe2cc'),'#302736',1.6);
   shape(c,'M218 176Q227 182 241 184L239 193L230 189L223 194Z','#35415a','#132839',1.5);
   shape(c,'M219 177Q230 184 241 184L240 187Q228 186 219 180Z',mint,null);
   shape(c,'M238 189Q237 201 218 220L224 224Q242 207 244 192Z',mint,'#122735',1.4);
   part(c,235,169,.022*Math.sin(a+.4)+aim*.04);
   c.translate(-235,-170);
   draw('M165 53H312L310 146L290 145L280 136L269 139L266 165L252 169L239 170L222 170L214 160L163 154Z');
   shape(c,'M266 123Q286 128 278 155Q275 140 266 137L267 145Q257 136 262 129Z',grad(c,257,128,281,144,'#149d74','#08725d','#055048'),null);
   // Profile follows the stride rather than the viewer.
   shape(c,'M239 141L254 146L265 151L268 143L274 144L276 151L281 158Q282 160 277 161Q276 174 268 176Q255 175 242 168Z','#ffead8',null);
   shape(c,'M275 150Q276 154 281 158Q282 160 277 161Q276 174 268 176Q255 175 244 169',null,'#352432',1.65);
   shape(c,'M241 139Q247 155 259 151Q252 157 241 151Q250 163 252 166Q239 164 235 146Z','#159e74','#18423d',1.3);
   shape(c,'M249 119Q251 140 268 145L266 135L276 145Q271 129 257 119Q266 130 265 135Q256 131 249 119Z',grad(c,250,121,265,145,'#1eae80','#0e8b67'),null);
   if(t%3.2>.096){
    shape(c,'M253 146L270 146Q269 160 257 157Z','#fff',null);
    const eye=typeof StarEyes==='undefined'?null:StarEyes.palette('diva',0,flip);
    dot(c,264,151,6,eye?.rim||'#083632');dot(c,265,153,4,eye?.main||'#11ba89');dot(c,267,150,2,eye?.glint||'white');
    shape(c,'M250 141L255 149Q262 146 270 148L270 145L257 144Z','#17232c',null)
   }else shape(c,'M255 150Q262 153 269 149Q264 156 255 150Z','#352432',null);
   shape(c,'M272 167L276 167',null,'#854242',1.6);
   shape(c,'M238 155Q239 172 263 167',null,'#282739',2.1);
   dot(c,263,167,2.7,'#1f2836');dot(c,230,150,10,'#12263a');ring(c,230,150,7,mint,2);star(c,230,150,5,'#fff');
   star(c,207,128,8,'#fff7bd');c.restore();c.restore();
   if(i>=0){
     part(c,i===1||i===2?gx:front[0],i===1||i===2?gy:front[1],angle);
     if(i===0){
       line(c,0,4,16,-18,'#10273c',9);c.translate(-276,-148);
       mask(c,'M280 135L286 112L335 83L321 134L309 145Z');c.drawImage(sheet,0,512,338,512,0,0,338,512)
     }else if(i===1){
       c.translate(-626,-163);mask(c,'M589 179L618 121L635 121L667 181L668 194L584 194Z');c.drawImage(sheet,339,512,345,512,339,0,345,512);
     }else if(i===2){
       line(c,-88,0,109,0,'#102133',13);line(c,-88,-2,109,-2,'#65b6aa',5);
       star(c,-88,0,15,mint);c.translate(-947,-194);mask(c,'M1030 150H1125V239H1028Z');c.drawImage(sheet,984,512,143,257,984,0,143,257)
     }else{
       line(c,-8,0,32,0,'#142338',9);c.translate(-333,-201);
       draw('M350 182L368 178L366 136L432 142V224L351 224Z')
     }
     c.restore()
   }
   runArm(c,37*Math.cos(lean)+82*Math.sin(lean),-82*Math.cos(lean)+37*Math.sin(lean),...front,false);
   if(i===1||i===2){dot(c,...back,9,'#ffe0c8');line(c,back[0]-4,back[1],back[0]-3,back[1]+6,'#bb7e63',1.4)}
   if(hit>.1)star(c,(i===2?gx+124:i===1?gx:front[0]+42),i===2?gy-17:front[1]-16,(accent?28:18)*hit,colors[i]);
   c.restore()
 }


 const replies=['嘘，下一首偷偷唱给你听。','被你发现啦！我刚刚在练副歌。','喵？耳返里怎么有你的声音！','再听一遍？这次跟我一起唱吧。'];
 let mood=-1,since=-20;
 function react(){
  mood=(mood+1)%replies.length;since=performance.now()/1000;
  return replies[mood]
 }
 function expression(c,t,age,m,flip=false){
  const active=age>=0&&age<2.45,shut=t%3.9<.115&&!active;
  if(!active)m=-1;
  const pink=active&&m!==2;
  for(const side of [-1,1]){
   const x=side<0?265:295,y=side<0?98:90;
   part(c,x,y,side<0?-.10:-.33);
   if(shut||m===1||m===0&&side<0||m===3){
    // Follow the fringe and hairline separately on each side.
    c.restore();c.save();
    const left=side<0;
    shape(c,left?'M251 94.4Q255 89.7 262 90.6L269 94Q278 99 272 105Q268 108 258 105Q254 103 251 94.4Z':'M285 90Q288 81 299 79.6L302.7 79.6Q303 93 298 95Q284 100 285 90Z',
       grad(c,0,y-8,0,y+8,'#f2ccb3','#ffe3cd','#ffe2cd'),null);
    c.translate(left?262:294,left?98:89);c.rotate(left?-.11:-.34);
    c.scale(left?1.14:1.02,1);
    shape(c,shut||m===3?'M-7 -.7Q0 3 7 -1Q1 6.3 -7 -.7Z':'M-7.2 1Q-.4 -4.7 7 .7Q0 -.95 -7.2 1Z','#462638',null)
   }else if(m===2){
    const eye=typeof StarEyes==='undefined'?null:StarEyes.palette('diva',side<0?0:1,flip);
    dot(c,0,0,6.8,eye?.rim||'#123d3c');dot(c,0,2,4.8,eye?.main||'#18ba82');star(c,0,0,4.5,eye?.glint||'#fff8ad')
   }else star(c,1.3*Math.sin(t*1.8),-1,2.8,'white');
   c.restore();
   if(pink){
    part(c,x-1,y+8,-.23);c.scale(1,.56);
    const blush=c.createRadialGradient(0,0,0,0,0,8);
    blush.addColorStop(0,'#fc878995');blush.addColorStop(1,'#fc878900');dot(c,0,0,8,blush);c.restore()
   }
  }
  if(!active)return;
  part(c,283,114,-.23);
  const lip=c.createRadialGradient(0,-1,0,0,-1,5);
  lip.addColorStop(0,'#ffe4d1');lip.addColorStop(.6,'#ffe4d1');lip.addColorStop(1,'#ffe4d100');
  dot(c,0,-1,5,lip);c.scale(.83,.83);
  if(m===2||m===3){
   c.scale(1,m===3?1+.29*Math.sin(12*t):1);dot(c,0,.3,m===2?3.4:5,'#802c40');dot(c,0,2.2,m===2?1.8:2.8,'#ff99a1')
  }else if(m===1)shape(c,'M-7 -2Q0 1 7 -2Q1 11 -7 -2Z','#fa8493','#67283b',1.2);
  else shape(c,'M-6 0Q-3 4 0 0Q3 4 6 0',null,'#6d3041',1.6);
  c.restore()
 }
 function lobbyTail(c,t,age,k){
   // Root at the sacrum, in body coordinates. The distal curl sways behind the hair.
   const flick=k*Math.sin(age*7)*Math.exp(-age*1.5);
   part(c,288,256,-.046*Math.sin(t*2.15)-.095*flick);
   c.translate(-288,-256);
   c.translate(288,256);c.transform(1,0,-.08*Math.sin(2.15*t-.7)-.14*flick,1,0,0);c.translate(-288,-256);
   c.lineJoin='round';
   shape(c,'M285 246C322 254 369 264 380 226C386 205 370 191 375 170Q378 149 404 147Q396 153 402 163C421 183 429 212 412 244C390 285 330 284 285 266Z',grad(c,372,165,391,268,'#9ff4c9','#3acf99','#05796b','#075055'),'#092b31',2.6);
   shape(c,'M377 184Q371 154 401 149Q394 155 401 164Q420 186 418 207Q414 193 405 188Q414 201 408 217Q403 194 391 188L394 200Q380 190 377 184Z',grad(c,380,159,411,205,'#fffdef','#ffe9c8','#ffcfad'),null);
   shape(c,'M419 211Q415 249 377 262Q392 253 396 244L385 249Q410 231 411 211L413 222Z','#80ecb9',null);
   shape(c,'M381 230Q386 216 380 194Q388 211 389 217L390 209Q392 228 373 243Z','#036858',null);
   c.restore()
 }
 function closeup(c,t,age,m){
   if(!images[0].naturalWidth)return;
   const k=Math.max(0,Math.min(1,age*6,(2.45-age)*3));
   const tilt=(.028*Math.sin(t*2.2)+k*[-.16,.09,-.075,.12][Math.max(0,m)]);
   const lift=k*([3,8,12,5][Math.max(0,m)]+Math.sin(age*11)*3);
   c.save();c.scale(400/250,400/250);
   part(c,125,137);ring(c,0,0,104,'#fff0bf91',1);
   for(let j=0;j<8;j++){const a=t*.23+j*tau/8;star(c,104*Math.cos(a),104*Math.sin(a),j%2?4:7,gold)}c.restore();
   part(c,106+2*Math.sin(t*1.6),143-lift+Math.sin(t*2.7)*2,tilt);
   c.scale(.89,.89);
   c.translate(-277,-134);
   lobbyTail(c,t,age,k);
   c.save();mask(c,'M128 126L210 125L237 145L214 319H123Z');
   c.translate(214,142);c.rotate(.04*Math.sin(t*2.45));c.translate(-214,-142);
   paintSource(c,0,0,false,0,0,512,512,0,0,512,512);c.restore();
   c.save();mask(c,'M130 0H425V254H353L322 276L309 335H212L211 195L233 142L205 127L114 129Z');
   paintSource(c,0,0,false,0,0,512,512,0,0,512,512);c.restore();
   expression(c,t,age,m);
   part(c,220,85,.15*Math.sin(3.6*t)+k*.31*Math.sin(age*7));
   line(c,0,0,0,27,'#f8d7a0',1);star(c,0,28,5+Math.sin(t*5)*.9,gold);c.restore();
   ring(c,317,94,9,mint,1.3,t*3,t*3+4.8);
   star(c,221,81,6+Math.sin(t*4)*2,'#fffbd4');
   c.restore();

   if(k>0){
    c.globalAlpha=k;
    for(let j=0;j<4;j++){
     const x=(j%2?213:34)+6*Math.sin(t*4+j),y=143-((age*43+j*41)%119);
     part(c,x,y,.22*Math.sin(t*3+j));
     if(m===0)shape(c,'M0 9C-22 -5 -4 -15 0 -6C4 -15 22 -5 0 9Z','#ff9eb1','#fff5cd',1.3);
     if(m===1)star(c,0,0,8+4*Math.sin(j+t*6),gold);
     if(m===2||m===3){c.fillStyle=j%2?gold:mint;c.font='bold 23px serif';c.fillText(m===2?(j%2?'!':'?'):'♫',-6,0)}
     c.restore()
    }
   }
   c.restore()
 }


 function rig(c,t,i,age,cast,run=0,accent=false,aim=0,flip=false,gait=t){
   const skill=cast>=0&&cast<.8,free=i<0||skill,a=skill?cast:age;
   const duration=free?.8:DIVA_GEAR[i].fireRate;
   const u=Math.min(1,Math.max(0,a/duration)),act=a>=0&&u<1;
   const frame=!act?0:a<.09?0:a<.195?1:a<.337?2:a<.46?3:a<.58?4:5;
   const fire=!free&&act&&u>.075&&u<.74,ix=free?0:i+1+(fire?4:0);
   const img=images[free?0:1];if(!img.naturalWidth)return;
   const [hx,hy,floor,lx,ly,rx,ry,hem,near,far]=poses[ix];
   const shifting=free&&frame>0,walking=run>.12&&!shifting;
   const breath=Math.sin(t*2.65),step=Math.sin(t*11.5),beat=act?Math.sin(Math.PI*u):0;
   aura(c,t,run,cast);
   c.save();c.lineJoin=c.lineCap='round';
   if(walking && images[1].naturalWidth){
     runner(c,gait,i,age,run,accent,aim,flip);c.restore();return
   }
   c.translate(0,339);const scale=free?.654:.687;c.scale(scale,scale);
   if(shifting){
     const x=frame%3*512,y=frame>=3?512:0;
     c.translate(-288,-501);paintSource(c,0,frame,flip,x,y,512,512,0,0,512,512);
     if(a<.51){
       const [X,Y]=[[277,224],[286,234],[150,88],[189,72],[436,89],[381,333]][frame];
       ring(c,X,Y,21,skill?gold:mint,4);star(c,X,Y,18,'white')
     }
     c.restore();return
   }
   const bounce=0;
   c.translate(-hx,-floor+bounce);
   const top=free?0:fire?512:0,clip=free?'M0 0H512V512H0Z':fire?borders[i]:['M0 0H336V512H0Z','M338 0H684V512H338Z','M685 0H1134V512H685Z','M1135 0H1536V512H1135Z'][i];
   const paint=()=>paintSource(c,free?0:1,ix,flip,0,top,img.naturalWidth,512,0,0,img.naturalWidth,512);
   {
     c.save();mask(c,clip);
     c.beginPath();c.rect(0,hy+1,1536,512);c.clip();
     if(free){
       c.save();mask(c,'M0 0H339L323 279L315 301L305 346L304 371H512V512H0Z');paint();c.restore();
       c.translate(322,278);c.rotate(-.045+.074*Math.sin(t*2.35));c.translate(-322,-278);
       mask(c,'M338 269L323 276L315 304L306 340V373H425V253H355Z')
     }
     paint();c.restore()
   }
   // Shoulder motion pivots at the waist. Head, collar and holding hands share the same cel.
   c.translate(hx,hy);c.rotate(.021*Math.sin(t*1.85)+run*.059+beat*(i===3?.065:-.029)+aim*.025);
   c.translate(-hx,-hy+breath*1.6);
   // Curl tips lift after a step. Clip at the hair edge, never across the face.
   const curl=free&&!fire;
   if(curl){
     c.save();c.translate(228,166);c.rotate(.017*Math.sin(t*2.6-.55)+.028*run);c.translate(-228,-166);
     mask(c,'M110 145L172 142L211 129L232 177L218 191L214 251L232 272L235 320H110Z');
     paint();c.restore()
   }
   c.save();mask(c,clip);
   c.beginPath();c.rect(0,0,1536,hy+9);c.clip()
   if(curl)mask(c,'M0 0H512V512H231L230 274L212 252L214 187L231 177L208 132L164 150L0 156Z');
   paint();c.restore();
   const shut=((t+1.2)%3.73)<.115;
   if(free){expression(c,t,t-since,mood,flip)}else{eyes(c,lx,ly,0,shut);eyes(c,rx,ry,-.12,shut)}
   star(c,lx-42,ly-17,5+Math.sin(t*4)*2,gold);
   if(!free){
     const [x,y]=(fire?[[303,124],[627,164],[1072,192],[1493,178]]:[[238,135],[559,240],[1074,137],[1225,70]])[i];
     part(c,x,y,t*(fire?6:1.6));
     c.globalAlpha=fire?.96:.64;
     const r=[16,28,29,21][i]+breath*3;
     for(let j=0;j<3;j++){c.rotate(tau/3);star(c,r,0,fire?8:4,colors[i]);ring(c,0,0,r,colors[i],1.6,.14,1.43)}
     if(fire){
      star(c,0,0,(accent?36:19)*beat,'#fff');
      for(let j=0;j<8;j++){
        c.rotate(tau/8);
        const w=r+beat*21;
        line(c,w,0,w+7+(j%2)*10,0,j%2?colors[i]:gold,1.9)
      }
    }c.restore()
   }else{
     ring(c,318,94,11,mint,2,t*2,t*2+4);star(c,316,94,6+breath*3,gold)
   }
   c.restore()
 }

 function chord(c,x,y,r,f){
  part(c,x,y);c.globalAlpha=f;
  ring(c,0,0,r,gold,3);ring(c,0,0,r*.88,mint,1.5);
  for(let j=0;j<8;j++){
   c.rotate(tau/8);star(c,r,0,9,'#fff');ring(c,r*.54,0,r*.32,'#ffd795',1.7);
   c.fillStyle=gold;c.font='bold 15px serif';c.fillText('♪',r*.67,2)
  }c.restore()
 }
 function echo(c,x,y,r,t,left,f){
  part(c,x,y);c.lineCap='round';
  for(let j=0;j<left;j++){
   const a=t*13+j*Math.PI,rad=r*(j?1:Math.max(.14,f)),col=j?'#ffdfad':'#8eefff';
   ring(c,0,0,rad,col,2,a-1.9,a);
   part(c,Math.cos(a)*rad,Math.sin(a)*rad,-.25);
   dot(c,0,0,10,'#392e69');ring(c,0,0,10,col,1.4);
   c.fillStyle=col;c.font='bold 16px serif';c.fillText('♪',-5,5);c.restore()
  }
  star(c,0,0,13*(1-f),gold);c.restore()
 }
 function note(c,b,t){
  const i=b.solo,k=b.accent,col=b.returning?gold:colors[i];c.save();c.lineCap='round';
  if(b.path?.length){
   let prev=b.path[0];
   b.path.forEach(([x,y],j)=>{
    c.globalAlpha=(j+1)*.08;line(c,...prev,x,y,col,(j+1)*(k?.98:.5));prev=[x,y]
   });
   line(c,...prev,b.x,b.y,col,4);c.globalAlpha=1
  }
  c.translate(b.x,b.y);c.rotate(Math.atan2(b.vy,b.vx));
  if(i===0){
   c.scale(1,1+.12*Math.sin(t*29));
   shape(c,'M-7 0Q2 -13 14 0Q3 11 -7 1L-16 7L-14 0L-16 -7Z',mint,'#086474');
   dot(c,7,-1,2,'#09273a');line(c,1,-5,2,-12,'#035661',2);line(c,2,-12,7,-10,gold,3)
   for(let j=0;j<3;j++)ring(c,-16-j*6,Math.sin(t*15+j)*3,1.5+j*.55,'#80fff9',1);
  }else if(i===1&&k){
   c.rotate(t*6);dot(c,0,0,12,'#363471');ring(c,0,0,11,'#79fcff',2);
   shape(c,'M0 -14L13 8H-13Z','#685ee4','#e3ffff',1.6);
   for(let a=0;a<3;a++){star(c,0,-14,6,a?mint:gold);c.rotate(tau/3)}
   star(c,0,0,7,'white')
  }else if(i===3){
   if(i===3&&k){
      c.rotate(t*18);
      ring(c,0,0,23,col,1.15,-1.3,2.3);
      for(let j=0;j<3;j++)star(c,19*Math.cos(j*2.09),19*Math.sin(j*2.09),4,col)
   }
   c.scale(k?1.28:.84,k?1.28:.84);
   shape(c,'M-13 -27Q28 0 -13 27Q9 0 -13 -27Z',col,'#10445a',1.7);
   shape(c,'M-13 -27Q24 0 -13 27',null,'white',2);star(c,6,0,9,gold);
   if(k){ring(c,-23,0,36,col,2,-.84,.84);star(c,-12,25,6,'#fff')}
  }else if(i===2){
   c.rotate(t*7);if(k)c.scale(1.6,1.6);
   if(k){ring(c,0,0,16,'#fff6bb',1.5);ring(c,0,0,19,mint,1,-1,2)}
   dot(c,0,0,10,'#603827');ring(c,0,0,9,gold,2);star(c,0,0,8,'#fff');
   for(let j=0;j<3;j++){c.rotate(tau/3);star(c,11,0,4,mint)}
  }else{
   c.rotate(-.28);dot(c,-2,2,5,'#233873');dot(c,-2,2,3,col);
   line(c,2,2,2,-10,'#233873',4);line(c,2,2,2,-10,col,2);line(c,2,-10,8,-7,col,3);star(c,-7,-4,4,'white')
  }
  c.restore()
 }
 function demo(c,t,i,age,cast){
  const w=DIVA_GEAR[i];if(!w||cast<1.5)return;
  const period=w.period||3,interval=Math.max(.37,w.fireRate);
  for(let j=0;j<period;j++){
   const accent=period===j+1&&i!==0,p=(age-j*interval-.06)/(accent?.85:.52);
   if(p<0||p>=1)continue;
   if(i===1&&accent&&p>.29){
     const f=(p-.29)/.71;echo(c,321,115,42,t,f<.5?2:1,1-(f*2)%1);continue
   }
   if(i===2&&accent&&p>.29){chord(c,348,155,78*Math.min(1,(p-.29)*2),1.35-p*1.3);continue}
   c.save();c.globalAlpha=Math.min(1,4*(1-p));
   for(let m=0;m<(i===1&&!accent?3:1);m++){
    const point=q=>i===0?[286+90*q,111+42*Math.sin(q*4+j*2)*q]:
     i===1?[273+(accent?160:105)*q,127+(m-1)*(accent?0:57)*q]:
     i===2?[345+40*q,160-20*q]:
     [312+(accent?68*Math.sin(q*Math.PI):66*q),139+28*Math.sin(q*5)];
    const [x,y]=point(p),[a,b]=point(p+.01);
    note(c,{solo:i,accent,returning:i===3&&p>.5,x,y,vx:a-x,vy:b-y,path:Array.from({length:7},(_,l)=>point(Math.max(0,p-(7-l)*.025)))},t)
   }c.restore()
  }
 }

 function portrait(){animate();return '<canvas width="400" height="400" class="whale-svg" style="width:100%;height:100%" data-singer></canvas>'}
 let next=0,lastLobby=0;
 function lobby(t){
  const canvases=document.querySelectorAll('canvas[data-singer]');
  if(!canvases.length){next=0;return}
  next=requestAnimationFrame(lobby);
  if(document.hidden||document.getElementById('diva')?.open||!document.getElementById('raidView')?.classList.contains('hidden'))return;
  const low=document.body?.classList.contains('perf-low');
  if(t-lastLobby<(low?64:32))return;
  lastLobby=t;
  for(const el of canvases){
   if(!el.offsetWidth)continue;
   const c=el.getContext('2d');c.clearRect(0,0,400,400);
   if(TideActors.images.solo?.naturalWidth){
     if(el.updated41!==since&&since>0){el.updated41=since;el.tap40=true}
     TideActors.portrait41(c,'diva',t*.001,400,400);continue
   }
   if(el.closest('#mascotStage')){closeup(c,t*.001,t*.001-since,mood);continue}
   part(c,200,38);
   dot(c,0,151,150,'#04474e');ring(c,0,151,145,gold,3);
   rig(c,t*.001,-1,10,10);c.restore()
  }
 }
 function animate(){if(!next)next=requestAnimationFrame(lobby)}
 function player(c,p,t){
  c.save();c.translate(p.x,p.y);
  c.save();c.scale(1,.32);ring(c,0,64,19,'#19314766',7);ring(c,0,64,18,mint,2);c.restore();
  if(p.shield>0)ring(c,0,-5,30,'#72ffff80',1.4);
  const cast=t-(p.soloAt??-10),age=t-(p.noteAt??-10);
  if(cast<1.2){
    c.save();c.globalAlpha=Math.sin(Math.PI*cast/1.2);
    for(let j=0;j<5;j++){
      c.beginPath();c.moveTo(-70,17+j*3);c.bezierCurveTo(-15,-45,22,47,70,-25+j*3);
      c.strokeStyle=j===2?'#ffec9a':mint;c.lineWidth=1;c.stroke()
    }c.restore();
    c.save();c.globalAlpha=1-cast/1.2;
    for(let j=0;j<6;j++){let a=j*tau/6+t*3,r=26+cast*45;star(c,r*Math.cos(a),r*Math.sin(a),8,gold)}
    ring(c,0,0,25+cast*45,gold,2);c.restore()
  }
  if(p.hurtFlash>0){ring(c,0,-5,27,'#ff6477',3)}
  if(p.reloadTimer>0){
   c.fillStyle='#0f172a';c.fillRect(-20,-52,40,6);
   c.fillStyle=mint;c.fillRect(-19,-51,38*(1-p.reloadTimer/p.weapon.reloadTime),4)
  }
  const i=p.weapon?.solo??-1;
  const walking=Math.hypot(p.vx,p.vy)>18;
  const attacking=age<(p.weapon?.fireRate??.3)||cast<.8;
  if(walking&&!attacking){
    if(Math.abs(p.vx)>23)p.divaLeft=p.vx<0
  }else if(attacking&&Math.abs(Math.cos(p.angle))>.16||p.divaLeft==null)p.divaLeft=Math.cos(p.angle)<0;
  if(p.divaLeft)c.scale(-1,1);
  if(p.weapon?.period){
   const n=p.weapon.period;
   for(let j=0;j<n;j++){
    const dx=(j-(n-1)*.5)*7;
    dot(c,dx,28,3,'#062638');dot(c,dx,28,2,j<(p.beat||0)?gold:'#658898')
   }
  }
  const delta=Math.min(.07,Math.max(0,t-(p.divaTick??t)));p.divaTick=t;
  const dist39=Math.hypot(p.x-(p.dx39??p.x),p.y-(p.dy39??p.y));
  p.dx39=p.x;p.dy39=p.y;
  const speed39=p.viewer39?Math.hypot(p.vx,p.vy):delta>0?Math.min(235,dist39/delta):0;
  const stride=Math.min(1,speed39/155);
  if(!p.dashTimer)p.gait39=(p.gait39||0)+speed39*delta/155;
  p.divaStep=(p.divaStep??stride)+(stride-(p.divaStep??stride))*(1-Math.exp(-delta*19));
  const lift=p.dashTimer>0?Math.sin(Math.PI*Math.min(1,p.dashTimer/.22))*3.1:0;
  if(p.reloadTimer>0){
    const q=Math.sin(Math.PI*Math.min(1,p.reloadTimer/(p.weapon.reloadTime||1)));
    c.rotate(-q*.072);c.translate(-1.6*q,q*1.2)
  }
  if(TideActors.images.solo?.naturalWidth&&TideActors.images.strike?.naturalWidth){
    const m=p.dashTimer>0?'dash':walking?'run':p.reloadTimer>0?'load':attacking||age<.41?'fire':'idle';
    c.translate(0,21-lift*.36);
    const ok=TideActors.extra(c,'diva',walking?p.gait39:t,62,m,m==='dash'?.22-p.dashTimer:m==='load'?1-p.reloadTimer/(p.weapon.reloadTime||1):cast<.8?cast:age,cast<.8?0:i);
    if(ok){
     if(walking&&(attacking||age<.24)&&!p.reloadTimer&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const u=Math.min(1,Math.max(0,Math.min(age,cast)/.28));
      c.globalAlpha*=1-u;ring(c,22,-38,3+9*u,mint,1.25);star(c,24+12*u,-40-9*u,4,gold)
     }
     c.restore();return
    }c.translate(0,-21+lift*.36)
  }
  c.translate(-Math.max(0,1-age/.1)*1.1,-44-lift);c.scale(.20,.20);
  rig(c,t,i,i<0?age*4:age,cast,p.divaStep,p.beat===p.weapon?.period,Math.sin(p.angle),!!p.divaLeft,p.gait39);
  c.restore()
 }
 function fish(mode){return App.collectiblePicture(LOOT_BY_ID.songfish,mode)}
 function stage(c,t,i,age,cast,run){
  const a=cast<1.5?cast:age,skill=cast<1.5;
  c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,400,376);
  c.save();c.translate(200,183);c.lineCap='round';
  ring(c,0,0,154,'#c7fff326');ring(c,0,0,144,'#ffdf8f70');
  for(let j=0;j<120;j++){
   const u=j*tau/120+.045*t,v=147+(j%5?3:10);
   c.beginPath();c.moveTo(146*Math.cos(u),146*Math.sin(u));c.lineTo(v*Math.cos(u),v*Math.sin(u));c.strokeStyle=j%5?'#8effdd55':gold;c.stroke()
  }
  for(let j=0;j<8;j++){
   const u=j*tau/8+.045*t;star(c,154*Math.cos(u),154*Math.sin(u),j%2?5:10,gold)
  }
  for(let j=0;j<45;j++){
   const y=184-(j*87+t*(11+j%10))%350,x=Math.sin(j*14)*192;
   ring(c,x,y,1+j%4,'#97fce745');star(c,x-2,y-2,2,mint)
  }
  if(run>.02){
   c.save();c.globalAlpha=run*.75;
   for(let k=0;k<15;k++){
    const x=380-(t*350+k*97)%430,y=257+k*6;
    line(c,x,y,x+19+k,y,'#83ffdd88',1.8)
   }c.restore()
  }
  c.scale(1,.16);
  for(let j=0;j<4;j++)ring(c,0,997,56+(t*25+23*j)%95,'#72ffdb80',2);
  c.restore();
  const w=DIVA_GEAR[i],interval=w?Math.max(.37,w.fireRate):1,beat=w?Math.max(0,Math.min(Math.floor(age/interval),(w.period||3)-1)):0;
  c.save();c.translate(194,8);c.scale(.986,.986);
  c.translate(0,334);
  const sec=age-interval*beat,playing=w&&sec<interval||skill;
  if(!TideActors.extra(c,'diva',t,308,playing?run>.2?'strafe':'fire':run>.2?'run':'idle',skill?cast:sec,skill?0:i)){
   c.translate(0,-334);rig(c,t,i,w?(age-interval*beat)*w.fireRate/interval:age,cast,run,w&&w.period===beat+1)
  }
  c.restore();demo(c,t,i,age,cast);
  if(w?.period)for(let j=0;j<w.period;j++){
    const x=200+(j-(w.period-1)*.5)*16;
    dot(c,x,359,5,'#031f26');dot(c,x,359,3.6,j<=beat&&age<interval*w.period+.65?gold:'#5c938f')
  }
  const f=a-(skill||i<0?.51:.04);
  if(f>=0&&f<.95){
   const col=skill?gold:colors[Math.max(0,i)],p=f/.95;
   c.save();c.globalAlpha=1-p*p;c.shadowColor=col;c.shadowBlur=8;
   if(skill){
    for(let j=0;j<5;j++){
     c.beginPath();c.moveTo(0,290+j*6);
     c.bezierCurveTo(90,370-p*150,300,135-p*40,400,211+j*6);
     c.strokeStyle=j===2?gold:mint;c.lineWidth=1.2;c.stroke()
    }
    for(let j=0;j<6;j++){
     const u=j*tau/6+p,r=52+155*p;c.save();c.translate(200+r*Math.cos(u),180+r*Math.sin(u));
     c.fillStyle=gold;c.font='bold 28px serif';c.fillText('♫',-12,6);star(c,8,-15,9,mint);c.restore()
    }
    ring(c,200,180,45+190*p,col,2)
   }else if(i<0){
    note(c,{solo:0,x:266+92*p,y:74+154*p*p,vx:1,vy:2*p},t)
   }
   c.restore()
  }
  for(let j=0;j<2;j++){
   c.save();c.translate(j?329:47,175+13*Math.sin(t*1.7+j*4));c.rotate(j?.18:-.22);c.fillStyle=j?gold:mint;c.font='26px serif';c.fillText(j?'♪':'♫',0,0);c.restore()
  }
 }

 let raf;
 function open(n,s,buy){
  const d=document.getElementById('diva'),items=[SKIN_BY_ID.diva,...DIVA_GEAR];
  cancelAnimationFrame(raf);
  d.innerHTML=`<div class="dvShell"><section class="dvScene">
   <div class="dvHead"><span>✧ 首款限定 · 星猫</span><button data-act="zoom">看全身</button><button data-act="exit">返回大厅　×</button></div>
   <div class="dvTitle">潮频歌姬</div><div class="dvSub">T I D A L　 D I V A</div>
   <canvas width="800" height="752" id="dvStage"></canvas>
   <div id="dvQuote"></div>
   </section><section class="dvShop"><div class="dvAssets"><b>限定活动</b><span id="dvMoney"></span><span id="dvFish"></span></div>
   <div class="dvTabs">${items.map((o,i)=>`<button data-n="${i}"><span>${['♛','♪','♫','✧','☾'][i]}</span>${['限定装','波讯','连音','共鸣杖','潮牙'][i]}</button>`).join('')}</div>
   <div id="dvDetails"></div>
   <div class="dvHelp">${fish('thumb')}<span><b>歌姬鱼干</b>　蓝色藏品 · ¥1,000<br>随机格 ${s.warnings?'4.98%（已开预警）':'16.6%'} · 展出中的鱼干不参与兑换。<br>每箱首次拾取鱼干有 2% 概率唤醒小猫之神，击败得 66 个。<br><b id="dvEnd"></b></span></div>
   </section></div>`;
  const q=id=>d.querySelector('#dv'+id),c=q('Stage').getContext('2d');
  d.querySelector('[data-act="zoom"]').textContent='高清立绘';
  function play(){q('Quote').textContent='轻触星猫，听听她的回应 ♪'}
  let live;
  function refresh(){
   live=divaActive();
   q('End').textContent=live?'12 月 18 日（周五）16:00 截止 · 北京时间':divaStatus()+' · 已拥有的装备仍可使用';
   const o=items[n],count=s.stash.filter(x=>!x.exhibited&&x.id==='songfish').length,
    has=(n?s.ownedWeapons:s.ownedSkins).includes(o.id),wear=s.equipped.skinId==='diva',eq=n?s.equipped.weaponId===o.id:wear;
   q('Money').textContent='¥ '+s.money.toLocaleString('en-US');q('Fish').textContent='鱼干 × '+count;
   d.querySelectorAll('[data-n]').forEach((el,i)=>el.setAttribute('aria-pressed',n===i));
   q('Details').innerHTML=`<div class="dvItem"><strong>${o.name}</strong><span>${n?'星猫专属 · 6 阶':'限定皮肤'}</span></div>
   <div class="dvDesc">${n?o.desc.split(' · ').slice(1).join(' · ')+'　伤害 '+o.damage+(o.pellets>1?' × 3':''):'穿戴后可使用四款专属装备，换装时自动卸下。'}</div>
   <div class="dvActions">${!live&&!has?'<button disabled>'+divaStatus()+'</button>':!s.ownedHeroes.includes('gemini')?'<button data-act="hero">前往解锁星猫 ›</button>':n&&!wear?`<button data-n="0">${s.ownedSkins.includes('diva')?'先穿戴潮频歌姬':'先解锁限定皮肤'} ›</button>`:has?`<button data-act="equip" ${eq?'disabled':''}>${eq?'✓ 已穿戴':'立即装备'}</button>`:`<button data-act="cash" ${s.money<o.price?'disabled':''}>直购　¥${o.price.toLocaleString('en-US')}</button><button data-act="fish" ${count<o.fish?'disabled':''}>兑换　${o.fish} 鱼干</button>`}</div>`;
   if(n&&!wear)q('Details').querySelector('.dvDesc').textContent=o.desc.split(' · ')[1]+'　200万 / 100 鱼干';
  }
  d.onclick=e=>{
   const el=e.target.closest('button');
   if(!el){
    if(e.target===q('Stage')){
      c.canvas.tap40=true;q('Quote').textContent='「 '+react()+' 」'
    }
    return
  }
   if(el.dataset.n!==undefined){n=+el.dataset.n;refresh();play(false);return}
   const a=el.dataset.act;
   if(a==='zoom'){App.previewSkin('diva');return}
   if(a==='exit'){d.close();return}

   buy(n,a);if(d.open){refresh();play(false)}
  };
  refresh();play();
  if(!d.open)d.showModal();d.scrollTop=0;
  function draw(ms){
    if(!d.open)return;if(live!==divaActive())refresh();
    c.clearRect(0,0,800,752);c.save();c.translate(0,120);
    TideActors.portrait41(c,'diva',ms/1000,800,575);c.restore();raf=requestAnimationFrame(draw)
  }
  raf=requestAnimationFrame(draw)
 }
 function catGod(c,e,t){
   const ink='#382028',cream='#fff0d4',gold='#ffc86a',red='#bd3725',skin='#ffddbf';
   const draw=(d,f,w=1.6)=>shape(c,d,f,ink,w);
   part(c,0,0);c.lineJoin=c.lineCap='round';
   ring(c,0,2,36,e.enraged?'#ff6f45':'#f5ba59',1.3);
   for(let j=0;j<8;j++){
     const a=t*(e.enraged?1.4:.55)+j*tau/8;
     star(c,36*Math.cos(a),2+36*Math.sin(a),j%2?2:4,gold)
   }
   for(const side of [-1,1]){
     part(c,side*9,31,side*.17);draw('M-7 -8H7V7Q1 12 -8 7Z','#26202a');
     line(c,-5,7,5,7,cream,2);c.restore()
   }
   draw('M-14 6Q-31 10 -33 26L-24 32L-18 25L-20 37Q-3 32 19 37L17 25L28 31L34 17L14 5Z',red);
   draw('M-17 7L-12 32L12 32L17 7Z','#30212a');
   shape(c,'M-9 9H9L6 30H-6Z',cream,gold,1);
   line(c,-15,12,-10,31,gold,1.8);line(c,15,12,10,31,gold,1.8);
   dot(c,0,18,5,gold);dot(c,0,18,3.7,red);star(c,0,18,3,cream);
   WinterCombat.catCape(c,e,t);
   for(const x of [-25,25]){dot(c,x,18,6,ink);dot(c,x,18,4.7,skin)}
   part(c,-26,12,.2*Math.sin(t*4));line(c,0,0,0,16,gold,1.6);
   draw('M-5 8L0 4L5 8V17L0 20L-5 17Z',red,1);star(c,0,12,4,gold);line(c,0,20,0,26,red,3);c.restore();
   part(c,0,-9,.065*Math.sin(t*3)-.08);
   for(const side of [-1,1]){
     c.save();c.scale(side,1);draw('M10 -18Q20 -29 28 -32Q32 -19 26 -4Z',cream);
     shape(c,'M18 -17L26 -26L25 -12Z','#eb9280',null);c.restore()
   }
   draw('M-26 -6Q-29 -26 0 -26Q29 -26 25 -2Q25 19 0 20Q-26 19 -26 -6Z',skin);
   draw('M-24 12L-32 6L-28 4L-35 0Q-27 -3 -27 -12Q-25 -25 -7 -27Q-9 -34 -3 -36Q-4 -30 2 -28Q23 -29 27 -13Q27 -4 34 -3L29 1L33 6L24 12L21 -7L15 -13L16 -6Q9 -8 4 -15L1 -4L-5 -11L-12 -4L-13 -11L-22 -3Z',e.hitFlash>0?'white':grad(c,0,-26,0,8,'#fffefa','#fff0d7','#dfbca7'));
   shape(c,'M-12 -24Q-2 -27 -6 -14Q-4 -22 -12 -24','#d2a588',null);
   line(c,-7,6,7,6,ink,2);
   for(const side of [-1,1]){
     part(c,side*12,0,side*-.19);
     dot(c,0,0,6,ink);dot(c,0,0,4.9,e.enraged?'#ff4921':'#aa3124');
     c.save();c.globalAlpha=.84;draw('M-10 4Q0 0 10 4Q10 14 0 13Q-10 13 -10 4Z','#432c29');c.restore();
     star(c,0,0,4.6,'#fffbdc');line(c,-6,6,-3,5,'#bd9680',1.1);c.restore()
   }
   draw('M-3 11Q0 12 3 11Q0 18 -3 11Z','#f28169',.9);
   WinterCombat.cat(c);
   c.restore();
   part(c,24,20,.26+.1*Math.sin(t*4)-(e.cast?.remaining? .47:0));
   for(let j=-1;j<=1;j++){
     part(c,0,0,j*.53);shape(c,'M-6 0V-18H6V0Z',j?'#35212a':cream,gold,1.2);
     star(c,0,-11,4,j?gold:red);c.restore()
   }
   dot(c,-3,0,4,skin);c.restore();c.restore()
 }
 return {catGod,react,open,player,trail,portrait,fish,chord,note,rig,echo}
})();

