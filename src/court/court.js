const CourtMedia=/*__COURT_MEDIA__*/;
const CourtCritters=(()=>{
const tau=Math.PI*2, ink='#172740', shapes=new Map(), clamp=(x,b=0,t=1)=>Math.max(b,Math.min(t,x));
// A canvas filter runs separately on every fill and stroke of a vector enemy.
// Brighten this fixed palette once, including gradient stops. Keep source alpha.
const lit=new Map();
let flashing=false;
function tint(col){
 if(!flashing||typeof col!=='string'||col[0]!=='#')return col;
 if(!lit.has(col)){
  const rgb=col.slice(1,7).replace(/../g,hex=>Math.min(255,Math.round(parseInt(hex,16)*1.18)).toString(16).padStart(2,'0'));
  lit.set(col,'#'+rgb+col.slice(7));
 }
 return lit.get(col);
}
function shape(c,d,fill,stroke=ink,w=2.3){
let p=shapes.get(d);if(!p){p=new Path2D(d);shapes.set(d,p);}
c.lineJoin='round';c.lineCap='round';c.lineWidth=w;
if(fill){c.fillStyle=tint(fill);c.fill(p);}
if(stroke){c.strokeStyle=tint(stroke);c.stroke(p);}
}
function o(c,x,y,rx,ry,f,s,w=2){
c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);
if(f){c.fillStyle=tint(f);c.fill();}
if(s){c.strokeStyle=tint(s);c.lineWidth=w;c.stroke();}
}
function line(c,x,y,X,Y,col,w=2){
c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=tint(col);c.lineWidth=w;c.stroke();
}
function grad(c,y,a,b,z){const l=c.createLinearGradient(0,y,0,a);l.addColorStop(0,tint(b));l.addColorStop(1,tint(z));return l;}
function joint(c,x,y,a,s,draw){
c.save();c.translate(x,y);c.rotate(a);c.scale(s,1);draw();c.restore();
}
function spark(c,x,y,col){
c.fillStyle=tint(col);c.beginPath();c.moveTo(x,y-6);c.quadraticCurveTo(x+1.6,y-1.7,x+6,y);c.quadraticCurveTo(x+1.5,y+1.7,x,y+6);
c.quadraticCurveTo(x-1.7,y+1.7,x-6,y);c.quadraticCurveTo(x-1.6,y-1.7,x,y-6);c.fill();
}
function glassEye(c,x,y,r,blink,look=1){
o(c,x,y,r+1.6,r*.98,'#5e284e',ink,1.65);
if(blink<.08){line(c,x-r+2,y,x+r-1,y-.2,'#411f39',2);return;}
o(c,x,y,r,r*.91*blink,'#fff1cb');
o(c,x+r*.32*look,y,r*.46,r*.63*blink,'#284b66');
o(c,x+r*.38*look,y,r*.31,r*.49*blink,'#15283d');
o(c,x+r*.19*look,y-r*.30*blink,r*.18,r*.17,'#ffffff');
}
function shrimp(c,e,t,k,cast,speed){
const prep=cast?.key?.startsWith('shrimp')?k:0, dart=e.tideMove?.key==='dart',
recover=e.tideMove?.key==='spring', gait=Math.sin(t*(speed>18?16:5)+(e.seed||0));
o(c,-3,14,33,11,'#10294270');
const lean=dart?.19:-prep*.28;
c.translate(0,dart?-5:Math.abs(gait)*-1.5);c.rotate(lean);
c.save();c.translate(-12,11);c.rotate((dart?-.28:prep*.63)+gait*.055);
const shell=grad(c,-25,21,'#ffb04f','#bf4f47');
shape(c,'M-27 1 Q-29-3-24-16 Q-17-27-2-24 Q17-22 14-6 Q10 14-8 17 Q-22 19-27 1Z',shell);
shape(c,'M-22-13 Q-9-17 2-7 Q6-2 5 3 M-26-5 Q-18-11-8-4 Q-3 0-2 9 M-25 5 Q-19-2-13 4 Q-8 10-11 16',null,'#a64b49',1.8);
shape(c,'M-26 7 Q-39 3-53 6 L-46 16 L-51 20 Q-39 24-24 15 L-14 17 L-18 6Z','#f48a44');
shape(c,'M-47 8 Q-35 8-25 12 M-45 17 Q-35 18-27 14',null,'#ffcc72',1.65);
for(let j=0;j<4;j++)joint(c,-7-j*4,3+j*2,.2+Math.cos(j+t*11)*.24,1,()=>{
shape(c,'M-4 1 Q-6 6-2 9 L5 10 M-2 8 L0 14',null,'#fcb871',1.45);
});
c.restore();
shape(c,'M-10-33 Q-18-24-28-26 L-25-16 L-40-12 L-28-3 Q-14-8-6-17Z','#356c79');
shape(c,'M6-26 Q18-28 25-19 L21-13 14-13Z','#c65348');
const h=dart?4:prep?-3*prep:0;
c.save();c.translate(h,-27);
shape(c,'M-16 0 Q-19-15-9-23 Q6-32 17-17 Q25-13 23-3 L26 1 L17 6 Q13 16-1 15 Q-15 12-16 0Z',grad(c,-26,16,'#ffb65a','#e16748'));
shape(c,'M-14-17 Q-10-28 4-29 Q18-28 21-18 L18-11 Q4-13-11-7 L-15-9Z','#da6042');
shape(c,'M-12-19 Q-2-26 11-23 M-11-13 Q2-19 17-16',null,'#ffd480',1.8);
shape(c,'M14-13 Q25-14 30-9 L24-8 15-7Z','#f38d43',ink,1.7);
joint(c,9,-20,-.19-prep*.2+gait*.045,1,()=>{
shape(c,'M0 0 Q22-28 46-22 Q54-20 59-25 M-4 1 Q9-31 29-35 Q44-39 48-32',null,'#48293e',3.2);
shape(c,'M0 0 Q22-28 46-22 Q54-20 59-25 M-4 1 Q9-31 29-35 Q44-39 48-32',null,'#ffc98b',1.3);
});
const blink=Math.sin(t*1.9+(e.seed||0))>.982?.04:1;
glassEye(c,6,-3,6.7,blink);glassEye(c,17,-6,5,blink);
shape(c,'M7 5 Q13 8 18 4',null,'#7b3844',1.65);
c.restore();
const gx=dart?28:recover?14:12-prep*19,gy=dart?-9:-11+prep*1.5,
aim=Math.atan2(Math.sin(e.angle||0),Math.abs(Math.cos(e.angle||0)))*.52+.05-prep*.24;
c.beginPath();c.moveTo(-3,-20);c.quadraticCurveTo(4,-16,gx,gy);c.strokeStyle=tint(ink);c.lineWidth=9;c.stroke();
c.strokeStyle=tint('#f58b54');c.lineWidth=5.5;c.stroke();
joint(c,gx,gy,aim,1,()=>{
line(c,-28,0,37,0,ink,5.3);line(c,-28,-.7,37,-.7,'#97bbaa',2.5);
shape(c,'M34-3 L43-3 49-11 64 0 49 11 43 3 34 3Z','#74dfd0');
shape(c,'M49-9 L62 0 48 2 45-1Z','#d7fff6',null);
line(c,40,-4,40,4,'#e5b067',3.1);
o(c,0,0,5.2,4.5,'#ffac64',ink,1.8);line(c,2,-1.4,4,1.4,'#b96345',1);
});
if(dart)for(let j=0;j<3;j++)line(c,-32-j*9,3+j*4,-52-j*9,2+j*4,'#aff9e79c',1.6);
}
function claw(c,curl,blue){
const body=blue?'#776ede':'#6c72cf',shine=blue?'#a7bbff':'#9dcafb';
shape(c,'M-4 6 Q-10-5-4-14 Q6-23 16-17 L21-6 15 5 Q8 12-4 6Z',body);
shape(c,'M-1-13 Q8-19 15-15',null,shine,2);
joint(c,16,-8,-.48-curl*.48,1,()=>{
shape(c,'M-2 1 Q3-14 11-16 Q21-18 27-9 L15-8 9 1 14 9 Q4 10-2 1Z',grad(c,-17,9,'#f5a779','#9a5589'));
shape(c,'M8-12 Q17-16 23-11',null,'#ffcd9b',1.8);
});
joint(c,14,4,.18+curl*.43,1,()=>{
shape(c,'M-6-3 Q3-8 16-5 L25-7 Q21 1 13 5 Q3 7-6-3Z','#a15d96');
});
}
function crab(c,e,t,k,cast,speed){
const step=t*(speed>12?13:4.3)+(e.seed||0),open=e.tideOpen>0;
const attack=cast?.key||'',grip=attack==='crabGrip'||attack==='crabPin',quake=attack==='crabQuake',wind=grip?k:attack?k*.8:0;
o(c,0,14,47,15,'#10294278');
for(let side of [-1,1])for(let leg=0;leg<3;leg++)joint(c,side*(17+leg*4),4+leg*6,side*(.06+Math.sin(step+leg*2+side)*.12),side,()=>{
shape(c,'M2-7 Q11-12 22-6 L35 3 26 8 16 2 9 7 Z','#5d5fb5',ink,2);
shape(c,'M26 4 Q34 2 40 9 L43 14 34 14 26 10Z','#7085d8',ink,2);
shape(c,'M14-6 23-4 31 1',null,'#a0b9fa',1.55);
});
for(let side of [-1,1])joint(c,side*(34+(!open&&wind?wind*4:0)),-11-(quake?16*wind:2*Math.sin(step+side)),side*(open?.20:wind*(grip?-.64:-.46)-.08),side,()=>claw(c,open?.69:grip?.86*wind:.25+wind*.4,side>0));
c.translate(0,open?3:Math.cos(step)*1.25);c.rotate(open?-.065:Math.sin(step)*.018);
shape(c,'M-37 5 Q-38-17-20-26 Q0-37 20-26 Q38-17 37 5 Q21 26 0 23 Q-21 26-37 5Z',
grad(c,-32,22,'#9f9cf9','#4d5ba8'),ink,3);
shape(c,'M-34-2 Q-28-22-19-26 Q1-34 19-26 Q28-22 34-2 L23 6 Q14-2 0 1 Q-13-2-23 6 Z',
grad(c,-29,8,'#b2c9ff','#666cca'));
shape(c,'M-28-8 Q-16-21 0-23 Q16-21 28-8 M-33-3 Q-27-1-25 1 M25 1 Q27-1 33-3',null,'#d1e1ff',1.7);
shape(c,'M-24 4 Q-15-4 0-1 Q15-4 24 4 L20 11 Q1 25-20 11Z',open?'#efba8a':'#594b95',ink,1.9);
shape(c,'M-18 12 Q0 21 18 12 M-14 16 Q0 22 14 16',null,open?'#ffedbc':'#a49ce0',1.4);
for(let side of [-1,1]){
line(c,side*12,-6,side*10,-17,ink,5);line(c,side*12,-6,side*10,-17,'#caa1d9',2.2);
glassEye(c,side*10,-15,5.4,Math.cos(t*1.75+(e.seed||0))>.98?.05:1,.75);
shape(c,side===1?'M7-21 L14-19':'M-7-21 L-14-19',null,'#4f386e',2);
}
shape(c,'M-4-4 Q0-2 4-4 M-6 2 Q0 5 6 2',null,'#493365',1.58);
joint(c,0,-26,0,1,()=>{
shape(c,'M-6 1 L0-7 6 1 0 7Z','#253d7a','#d8c5a1',1.9);
spark(c,0,0,open?'#fff2b7':'#96eefa');
});
if(open)for(const n of [-1,1])spark(c,n*29,9,'#c3ffe2');
}
function draw(c,e,t){
c.save();
const sp=Math.hypot(e.vx||0,e.vy||0),cast=e.cast,k=cast?clamp(1-cast.remaining/cast.duration):0;
c.scale(Math.cos(e.angle||0)<-.06?-1:1,1);
flashing=e.hitFlash>0;
if(e.typeId==='tide_shrimp'){c.scale(.93,.93);shrimp(c,e,t,k,cast,sp);}
else{c.scale(.97,.97);crab(c,e,t,k,cast,sp);}
c.restore();
}
return {draw};
})();
const DeepTide = (() => {
const id='deep_tide', W=2910, H=2210;
const rooms=[
[170,234,494,333,'断帆沉船','wreck',['bottom','right'],1,4],
[1680,248,435,297,'粉珊瑚回廊','coral',['left','bottom'],1,4],
[820,497,680,560,'潮冠贝殿','palace',['top','bottom','left','right'],1,4],
[225,1190,463,315,'巨贝珠库','shell',['top','right','bottom'],2,3],
[1685,1200,426,323,'冷泉化石礁','fossil',['top','left','bottom'],1,3]
];
const cover=[
[194,756,177,55,'coral'],[445,708,70,115,'reef'],[630,846,136,45,'reef'],
[305,984,132,78,'reef'],[575,1095,142,46,'coral'],[759,1260,67,117,'reef'],
[908,1431,135,53,'reef'],[1295,1424,144,55,'coral'],
[987,1265,62,43,'reef'],[1266,1212,106,57,'reef'],[1442,1285,87,119,'reef'],
[1608,778,153,48,'coral'],[1780,906,51,168,'reef'],[1967,752,118,55,'reef'],
[1925,1104,134,38,'coral'],[1508,972,82,127,'reef'],
[1308,307,112,51,'reef'],[961,270,73,83,'coral'],
[989,640,62,62,'pillar'],[1270,640,62,62,'pillar'],[990,899,62,62,'pillar'],[1270,899,62,62,'pillar'],[1735,1262,40,40,'fossil'],[2005,1262,40,40,'fossil'],[1960,1448,40,40,'fossil'],[321,405,71,45,'wreck']
];
const homes=[
['tide_shrimp',1128,1480],['tide_crab',1470,1408],['tide_shrimp',819,1130],
['tide_shrimp',546,1342],['tide_crab',398,1235],['tide_shrimp',391,859],
['tide_crab',595,679],['tide_shrimp',456,405],['tide_crab',269,346],
['tide_shrimp',1871,1328],['tide_crab',2014,1360],['tide_shrimp',1629,924],
['tide_crab',1884,802],['tide_shrimp',1883,414],['tide_crab',2013,363],
['tide_shrimp',1427,420],['tide_shrimp',1128,919],['tide_crab',1110,618],
['tide_shrimp',738,565]
];

const phaseNames=['静潮试探','涡心号令','王庭逆潮'];
const move={pillarWeave:['镜柱断潮 · 一拍',.95,'#ffb18a'],pillarReturn:['镜柱断潮 · 二拍',.79,'#f6a7ea'],echoRing:['潮镜回环',.88,'#ff9bcb'],crownSeal:['王冠反潮',.70,'#acf4fb'],huntPearl:['王珠追击',.65,'#ff9da0'],crabPin:['蟹将举钳',.77,'#ffbc8e'],shrimpFlank:['虾兵侧刺',.60,'#ff8d70'],breakPearl:['碎盾珠鸣',1.05,'#ffdc87'],prism:['潮镜初绽',.96,'#b2b4ff'],mirror:['引影潮刃',.80,'#bdeaff'],needle:['三叉潮刃',.84,'#99ebfa'],wave2:['回潮反打',.79,'#ffb7cd'],shrimpReprise:['回枪再刺',.48,'#ff9e69'],crabQuake:['蟹钳碎浪震',.88,'#ffd18f'],tail:['紫尾横扫',.92,'#ff92b9'],tailBack:['反向扫尾',.70,'#ffad7b'],
current:['海珠逆漩',1.02,'#d6a1ff'],wave0:['逆潮浪墙',1.06,'#ff9b95'],
wave1:['逆潮再起',.83,'#ffbe84'],shrimp:['绷尾突刺',.64,'#ffd08f'],
crabTap:['钳震',.82,'#ffc48f'],crabGrip:['双钳合拢',.94,'#ffad83']};
const arena={x:850,y:527,w:620,h:500,cx:1160,cy:777};
const moveList=[['tail','needle','mirror','tailBack','prism'],['current','breakPearl','mirror','prism','pillarWeave','breakPearl'],['pillarWeave','wave0','breakPearl','prism','pillarWeave','current','mirror']];
function waveLayout(variant,tick,player){
const a=arena, vert=(tick+variant)%2===1, box=vert?a.w:a.h;
const opts=vert?[{c:1120,r:53},{c:1170,r:54},{c:1394,r:50},{c:925,r:52}]:
[{c:751,r:52},{c:805,r:51},{c:575,r:47},{c:982,r:44}];
const rel=vert?player.x:player.y;
const optsSorted=opts.slice().sort((a,b)=>Math.abs(a.c-rel)-Math.abs(b.c-rel));
const idx=variant!==0&&Math.abs(optsSorted[1].c-rel)<169?1:0;
const lane=optsSorted[Math.min(idx,optsSorted.length-1)];
const min=vert?a.x:a.y, lo=Math.max(0,lane.c-lane.r-min),hi=Math.min(box,lane.c+lane.r-min);
const rect=(i,n)=>vert?{shape:'rect',x:a.x+i,y:a.y,w:n,h:a.h}:{shape:'rect',x:a.x,y:a.y+i,w:a.w,h:n};
return {vert,dir:(tick+variant)%4<2?1:-1,gap:rect(lo,hi-lo),zones:[rect(0,lo),rect(hi,box-hi)].filter(z=>z.w>1&&z.h>1)};
}
const streams=[
{x:1116,y:1535,toX:1116,toY:1292,phase:0,color:'#8cf1db'},
{x:726,y:816,toX:773,toY:605,phase:2.4,color:'#f9b1a5'},
{x:1635,y:688,toX:1547,toY:711,phase:4.8,color:'#a2ddff'}
];
const streamCycle=7.5;
const streamBeat=(z,t)=>(t+z.phase)%streamCycle;
function streamVector(p,t){
for(const z of streams){
const beat=streamBeat(z,t);if(beat<1.05||beat>=4.55)continue;
const dx=z.toX-z.x,dy=z.toY-z.y,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len;
const rx=p.x-z.x,ry=p.y-z.y,along=rx*ux+ry*uy,off=Math.abs(ry*ux-rx*uy);
if(along<0||along>len||off>=37)continue;
const strength=106*(1-off/52)*Math.max(.24,Math.min(1,along/32,(len-along)/32,(beat-1.05)*6,(4.55-beat)*6));
return {x:ux*strength,y:uy*strength};
}
return null;
}
const seamX=[1020,1160,1301],seamY=[671,777,930];
function pillarLayout(vert,p){
const a=arena,choices=vert?seamX:seamY,pos=vert?p.x:p.y;
const center=choices.reduce((s,k)=>Math.abs(k-pos)<Math.abs(s-pos)?k:s);
const half=47;
return {vert,center,zone:vert?{shape:'rect',x:center-half,y:a.y,w:half*2,h:a.h}:{shape:'rect',x:a.x,y:center-half,w:a.w,h:half*2}};
}
function flowFloor(c,t,cam,vw,vh){
for(const z of streams){
if(Math.abs((z.x+z.toX)/2-cam.x)>vw/2+150||Math.abs((z.y+z.toY)/2-cam.y)>vh/2+180)continue;
const elapsed=streamBeat(z,t),active=elapsed>=1.05&&elapsed<4.55;
const dx=z.toX-z.x,dy=z.toY-z.y,len=Math.hypot(dx,dy);
c.save();c.translate(z.x,z.y);c.rotate(Math.atan2(dy,dx));
const gradient=c.createLinearGradient(0,-38,0,38);
gradient.addColorStop(0,'#163b5400');gradient.addColorStop(.5,active?z.color+'48':z.color+'1a');gradient.addColorStop(1,'#163b5400');
c.fillStyle=gradient;c.fillRect(0,-38,len,76);
c.globalAlpha=active?.62:elapsed<1.05?.34+.16*Math.sin(elapsed*11):.23;
c.strokeStyle=z.color;c.lineWidth=2.3;
const frame=active?elapsed*117:0;
for(let j=0;j<Math.floor(len/24);j++){
const x=(frame+j*24)%len;
if(x<11||x>len-11)continue;
c.beginPath();c.moveTo(x-11,-18);c.quadraticCurveTo(x+3,-10,x+9,0);c.quadraticCurveTo(x+3,10,x-11,18);c.stroke();
}
c.globalAlpha=.83;
for(const x of [0,len]){
c.beginPath();c.ellipse(x,0,10,31,0,0,Math.PI*2);c.fillStyle='#142c44';c.fill();c.stroke();
for(const y of [-16,0,16]){c.beginPath();c.moveTo(x-5,y);c.lineTo(x+5,y);c.stroke();}
}
c.restore();
}
}
const cache=new Map(), tau=Math.PI*2, clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const rng=(i)=>{let x=Math.sin(i*137.9+31.23)*43758.5453;return x-Math.floor(x);};
function path(ctx,d,fill,stroke='#142a49',width=2){
let p=cache.get(d);
if(!p){
p=new Path2D(d);
if(cache.size>3000)cache.clear();
cache.set(d,p);
}
if(fill){ctx.fillStyle=fill;ctx.fill(p);}
if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke(p);}
}
function ellipse(c,x,y,a,b,fill,stroke=null,w=1){c.beginPath();c.ellipse(x,y,a,b,0,0,tau);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke();}}
function line(c,x1,y1,x2,y2,z,w){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.lineWidth=w;c.strokeStyle=z;c.lineCap='round';c.stroke();}
function diamond(c,x,y,z,fill='#aafff3'){path(c,'M0 -10 7 0 0 10 -7 0Z',fill,'#e4d193',1.7);}
function arch(c,x,y,size,color){
c.save();c.translate(x,y);c.scale(size,size);
path(c,'M-49 15 Q-48 -35 0 -58 Q48 -35 49 15 L37 15 Q33 -18 0 -36 Q-33 -18 -37 15Z',color,'#143a56',2.8);
for(let i=-2;i<=2;i++)ellipse(c,i*14,-42+Math.abs(i)*9,2.2,2.2,'#b2f8ec');
c.restore();
}
const reefQuiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
function reef(c,x,y,s,col,t=0){
c.save();c.translate(x,y);c.scale(s,s);
if(!reefQuiet&&!document.body.classList.contains('perf-low')){
 c.save();c.lineCap='round';
 for(let j=0;j<3;j++){
  const drive=Math.sin(t*1.23+.018*x+j*.53),base=-5+j*6,tx=base+drive*6-4,ty=-31-7*Math.sin(j*4+x);
  c.beginPath();c.moveTo(base,12);c.bezierCurveTo(base+3,-7,tx-6+drive,-16,tx,ty);
  c.strokeStyle='#202850';c.lineWidth=4;c.stroke();c.strokeStyle=col;c.lineWidth=2.35;c.stroke();
  ellipse(c,tx,ty,1.9,2.5,'#ffd5a6','#583756',.72);
 }
 c.restore();
}
path(c,'M0 16 Q-4 0 -23 -4 L-24 -11 -9 -9 -11 -24 -4 -26 2 -9 9 -17 11 -31 18 -31 17 -21 27 -25 31 -18 18 -9 13 0 27 -6 29 1 13 9 10 16Z',col,'#292b57',2.5);
line(c,-16,-7,2,4,'#ffb0b0aa',1.4); line(c,5,5,15,-15,'#ffcfcc90',1.4);
c.restore();
}
function seabed(c,m,cam,vw,vh){
c.save();
const g=c.createLinearGradient(0,160,W,H);
g.addColorStop(0,'#103453');g.addColorStop(.38,'#21516a');g.addColorStop(.74,'#2a596b');g.addColorStop(1,'#164057');
c.fillStyle=g;c.fillRect(0,0,m.W,m.H);

const road='M1158 1850 C1130 1635 1191 1457 1162 1265 S1130 969 1160 771 S1090 458 1158 160 M160 820 C392 897 558 800 793 781 S1180 780 1470 780 S1950 869 2250 836 M235 1472 C520 1490 737 1580 1158 1511 S1883 1518 2190 1463';
path(c,road,null,'#0e385378',120);path(c,road,null,'#7ca96a35',104);
path(c,road,null,'#93d1b121',86);
for(let iy=Math.max(1,Math.floor((cam.y-vh/2-90)/52));iy<Math.min(Math.ceil(H/52),(cam.y+vh/2+100)/52);iy++){
for(let ix=Math.max(1,Math.floor((cam.x-vw/2-80)/88));ix<Math.min(Math.ceil(W/88),(cam.x+vw/2+100)/88);ix++){
const k=iy*41+ix,x=ix*88+rng(k)*30,y=iy*52+rng(k+40)*26,l=17+Math.round(rng(k+9)*33);
c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l/2,y-9,x+l,y-2);c.strokeStyle=ix%4?'#aad4b623':'#bfe7e33a';c.lineWidth=1.3;c.stroke();
if(ix%4===0&&iy%3===0)ellipse(c,x+12,y+11,4,2,'#bab4a04d');
}
}
c.restore();
CourtArt.texture(c,cam.x-vw/2,cam.y-vh/2,vw,vh);
}

// Keep one padded view of the static bed per map, never an entire high-DPI
// world. Water, coral, room lighting and combat markers still animate above it.
const beds=new WeakMap();
// Share wall and floor surfaces across adjacent mobile resolution steps.
function artScale(c){
 const scale=Math.abs(c.getTransform().a);
 return scale<=1.25?1.25:scale<=1.5?1.5:2;
}
function floor(c,m,t,cam,vw,vh){
 const {a:d,e,f}=c.getTransform(),w=c.canvas.width,h=c.canvas.height;
 const left=Math.round(-e),top=Math.round(-f),pad=112;
 if((w+pad*2)*(h+pad*2)>2600000){
   seabed(c,m,cam,vw,vh);
 }else{
   let bed=beds.get(m);
   if(!bed){bed={cv:document.createElement('canvas')};beds.set(m,bed)}
   const {cv}=bed;
   // A resolution drop does not change the field of view. Reuse a
   // higher-resolution bed while it still covers the visible area.
   const ratio=bed.scale/d;
   if(!(ratio>=1&&left*ratio>=bed.x&&top*ratio>=bed.y&&
       (left+w)*ratio<=bed.x+cv.width&&(top+h)*ratio<=bed.y+cv.height)){
     // Keep the gradient's dither pattern aligned when extending the cache.
     const x=Math.round(left/8)*8-pad,y=Math.round(top/8)*8-pad,dx=bed.x-x,dy=bed.y-y;
     const scroll=bed.scale===d&&cv.width===w+2*pad&&cv.height===h+2*pad&&
                  Math.abs(dx)<cv.width&&Math.abs(dy)<cv.height;
     if(cv.width!==w+2*pad)cv.width=w+2*pad;
     if(cv.height!==h+2*pad)cv.height=h+2*pad;
     const g=cv.getContext('2d');
     g.save();
     if(scroll){
       // Shift whole pixels without blending, then only repaint exposed strips.
       g.globalCompositeOperation='copy';g.drawImage(cv,dx,dy);
       g.globalCompositeOperation='source-over';
       g.beginPath();g.rect(0,0,cv.width,cv.height);g.rect(dx,dy,cv.width,cv.height);g.clip('evenodd');
     }
     g.clearRect(0,0,cv.width,cv.height);
     g.setTransform(d,0,0,d,-x,-y);
     seabed(g,m,{x:(x+cv.width/2)/d,y:(y+cv.height/2)/d},(cv.width+4)/d,(cv.height+4)/d);
     g.restore();bed.x=x;bed.y=y;bed.scale=d;
   }
   if(bed.scale===d){
     c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(cv,bed.x-left,bed.y-top);c.restore();
   }else{
     const p=bed.scale;
     c.drawImage(cv,bed.x/p,bed.y/p,cv.width/p,cv.height/p);
   }
 }
 c.save();
 const cull=(x,y,p)=>Math.abs(x-cam.x)<vw/2+p&&Math.abs(y-cam.y)<vh/2+p;
const light=c.createLinearGradient(0,0,500,830);
light.addColorStop(0,'#b6ffe750');light.addColorStop(.8,'#97fff10d');light.addColorStop(1,'#97fff100');
for(let i=0;i<7;i++){
const x=180+i*339+26*Math.sin(.39*t+i), shift=200+60*Math.sin(i*4), end=670+i*56;
c.beginPath();c.moveTo(x-16,0);c.lineTo(x+18,0);c.lineTo(x+shift+90,end);c.lineTo(x+shift-95,end);c.closePath();c.fillStyle=light;c.fill();
}
c.strokeStyle='#aaffdd32';c.lineWidth=2.2;
for(let i=0;i<48;i++){
const x=rng(111+i)*W,y=rng(333+i)*H;
if(!cull(x,y,70))continue;
const dx=10*Math.sin(t*.72+i),dy=7*Math.cos(t*.62+i);
c.beginPath();c.moveTo(x+dx-18,y+dy);c.bezierCurveTo(x+dx-10,y+dy-7,x+dx+14,y+dy+9,x+dx+23,y+dy-2);c.stroke();
}
const land=[
[157,155,2,'#f47a95'],[728,253,1.7,'#cd86c8'],[1947,158,1.85,'#e4829a'],[2157,313,1.7,'#f88695'],
[377,636,1.4,'#a7a0d9'],[2060,697,2,'#e582af'],[656,993,1.5,'#da90b6'],[350,1102,1.8,'#cf7aab'],
[294,1622,2.2,'#ce7ab7'],[644,1642,1.65,'#f49f9c'],[954,1640,1.55,'#cb73aa'],[1351,1660,1.7,'#e398af'],
[1692,1610,1.85,'#ca94d3'],[2139,1710,1.8,'#f9a493'],[73,1425,1.6,'#d278ba'],[2180,980,1.85,'#bd81d3']
];
for(const [x,y,s,col] of land){if(cull(x,y,135)){ellipse(c,x,y+15,s*23,s*8,'#13263d70');reef(c,x,y,s,col,t);}}
c.restore();
}
function roomFloor(c,r){
const x=r.x,y=r.y,w=r.w,h=r.h,dx=x+w/2,dy=y+h/2;
c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
const colors={wreck:['#3e6068','#73918b'],palace:['#314776','#72a7ad'],shell:['#4e5876','#a7afcb'],
coral:['#3a637a','#d48aa6'],resonance:['#374a69','#dcc7ff'],observatory:['#294b68','#a8dcec'],fossil:['#365d6b','#9cbab1']};
const [bg,hl]=colors[r.tideKind]||colors.palace;
c.fillStyle=bg;c.fillRect(x,y,w,h);
c.strokeStyle=hl+'56';c.lineWidth=2;c.strokeRect(x+17,y+17,w-34,h-34);
if(r.tideKind==='wreck'){
c.save();c.translate(dx,dy);c.scale(w/464,h/306);
path(c,'M-245 0 Q-174 -148 7 -146 Q163 -140 240 0 Q160 131 4 141 Q-172 144 -245 0Z','#685b59','#263844',10);
for(let j=-115;j<124;j+=21)line(c,-229,j,218,j,'#ad8e7270',2);
path(c,'M-191 -39 Q-68 -108 2 -76 Q74 -65 154 -96 M-164 83 Q-5 109 150 68',null,'#d1bb8579',4);
path(c,'M-122 -6 Q-65 -10 -23 -45 Q4 -22 33 -52 L21 28 Q-37 28 -122 31Z','#bd907f7f','#d4af8d65',2);
for(let i=-2;i<=2;i++)line(c,i*74,-105,i*74,104,'#403a3888',3);
ellipse(c,-78,28,20,20,'#554340','#ccac75',4);
c.restore();
}else if(r.tideKind==='palace'){
ellipse(c,dx,dy,w*.36,h*.38,'#234564','#8ae1dd75',3);
ellipse(c,dx,dy,w*.28,h*.31,'#386483','#b293cc88',5);
ellipse(c,dx,dy,w*.245,h*.264,null,'#91d6d9aa',1.7);
c.save();c.translate(dx,dy);c.scale(2.1,2.1);
path(c,'M-48 37 Q-32 -40 0 -55 Q32 -40 48 37 Q7 57 -48 37Z','#6179a7aa','#d1dcff88',2.2);
for(let i=-3;i<=3;i++)line(c,0,46,i*10,-23+Math.abs(i)*12,'#abc1e289',2.6);
path(c,'M0 -12 10 7 0 23 -10 7Z','#caffee','#8066ad',2);
c.restore();
for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
c.save();c.translate(dx+Math.cos(a)*w*.325,dy+Math.sin(a)*h*.35);c.rotate(a);diamond(c,0,0,1);c.restore();
}
}else if(r.tideKind==='shell'){
c.save();c.translate(dx,dy);c.scale(w/410,h/290);
path(c,'M-148 45 Q-152 1 -124 -33 Q-99 -103 -57 -100 Q-41 -136 0 -131 Q51 -132 66 -101 Q114 -101 136 -40 Q165 3 152 45 Q70 99 0 107 Q-82 101 -148 45Z','#9c8eac80','#dacbe590',3);
for(let i=-4;i<=4;i++)line(c,0,88,i*34,-111+Math.abs(i)*29,'#d5b5cfaa',3);
ellipse(c,0,6,27,22,'#f9f4f48c','#eceefe',2.4);c.restore();
}else if(r.tideKind==='fossil'){
c.save();c.translate(dx,dy);c.rotate(-.32);
for(let i=-4;i<=4;i++){ellipse(c,i*26,0,16,10,'#b1b2948c');path(c,'M0 0 Q-21 -16 -19 -44 M0 0 Q22 17 24 42',null,'#d1c9a681',4);c.translate(11,0);}
c.restore();
}else if(r.tideKind==='resonance'||r.tideKind==='observatory'){
for(let i=0;i<4;i++)ellipse(c,dx,dy,62+i*38,30+i*17,null,hl+'55',2);
for(const [ox,oy] of [[-w*.4,-h*.35],[w*.4,-h*.35],[-w*.4,h*.34],[w*.4,h*.34]])diamond(c,dx+ox,dy+oy,1,hl);
}else{
for(let i=0;i<6;i++){const xx=x+41+i*(w-82)/5;reef(c,xx,y+36,1.1,i%2?'#ca7098':'#b986bf');reef(c,xx,y+h-31,.95,i%2?'#b584ba':'#ed9d99');}
path(c,'M'+(x+28)+' '+dy+' Q'+dx+' '+(dy-83)+' '+(x+w-28)+' '+dy,null,'#d9b3c089',3);
}
c.restore();
}
const masonry=new WeakMap();
function wall(c,w){
 const d=artScale(c);
 let stone=masonry.get(w);
 if(!stone||stone.d!==d){
   const cv=document.createElement('canvas');
   cv.width=Math.ceil((w.w+10)*d);cv.height=Math.ceil((w.h+14)*d);
   const g=cv.getContext('2d');g.setTransform(d,0,0,d,(4-w.x)*d,(4-w.y)*d);
   wallArt(g,w);
   stone={cv,d};masonry.set(w,stone);
 }
 const {cv}=stone;
 c.drawImage(cv,w.x-4,w.y-4,cv.width/d,cv.height/d);
}
function wallArt(c,w){
c.save();c.translate(w.x,w.y);
const x=w.w,y=w.h,k=w.tideKind||'rim';
const col={wreck:['#594b4f','#a28873','#503d43'],reef:['#3c6b72','#6d9290','#438a78'],
coral:['#705b83','#a687ad','#9a6a9e'],shell:['#697681','#b8b0c8','#938dab'],
palace:['#406990','#90b5c7','#5878a8'],pillar:['#507c91','#b0c7cf','#759aa6'],
fossil:['#597780','#9ba486','#76a089'],resonance:['#5b5689','#b995cb','#6e6896'],observatory:['#406e89','#9cb9d3','#527e9f'],rim:['#143850','#397487','#2a5671']}[k];
c.fillStyle='#0b233dcc';c.fillRect(4,8,x,y);
const g=c.createLinearGradient(0,0,0,Math.max(1,y));g.addColorStop(0,col[1]);g.addColorStop(.29,col[0]);g.addColorStop(1,col[2]);
c.fillStyle=g;c.strokeStyle='#142c47';c.lineWidth=2.8;
c.beginPath();c.roundRect(0,0,x,y,Math.min(13,x*.25,y*.25));c.fill();c.stroke();c.save();c.clip();
const horiz=x>=y, len=horiz?x:y;
for(let i=15;i<len-6;i+=k==='wreck'?32:k==='rim'?62:36){
if(horiz){line(c,i,3,i-5,y-5,col[0],2.3);ellipse(c,i+8,8,6,2.3,'#c8eddd48');}
else{line(c,3,i,x-4,i-4,col[0],2.4);ellipse(c,8,i-9,4,2,'#c8eddd47');}
}
if(k==='pillar'){
const r=Math.min(x,y)*.3;ellipse(c,x/2,y/2,r,r*.8,'#6d85a3','#d5dedf',2);
c.translate(x/2,y/2);diamond(c,0,0,1,'#74e4e4');
}
if(k==='reef'||k==='coral'||k==='fossil'){
for(let i=20;i<len-8;i+=45){const a=horiz?i:x*.52,b=horiz?y*.54:i;reef(c,a,b,.45,k==='coral'?'#d58baf':'#6cad9b');}
}
c.restore();c.restore();
}
function kelp(c,b,t,isUnder=false,inside=false){
c.save();c.translate(b.x,b.y);
if(isUnder){ellipse(c,0,5,b.r*.94,b.r*.70,'#104c547f');ellipse(c,0,4,b.r*.73,b.r*.38,'#205d55aa');c.restore();return;}
c.globalAlpha=inside?.38:.96;
for(let i=0;i<13;i++){
const x=(rng(i+5)-.5)*b.r*1.5,y=(rng(i+12)-.4)*b.r*.55,h=b.r*(.65+rng(i+27)*.55);
c.save();c.translate(x,y);c.rotate((rng(i+37)-.5)*.92+Math.sin(t*1.76+b.phase+i*.6)*(.12+(b.rustle||0)*.2));
c.scale(h/47,h/47);
path(c,'M0 10 Q-12 -3 -9 -15 T-14 -35 Q-4 -31 0 -20 Q11 -43 3 -52 Q21 -39 10 -26 Q19 -25 20 -37 Q29 -18 15 -9 Q11 1 0 10Z',
['#257e68','#3da17b','#6cb382','#277b77','#44a38e'][i%5],'#153e4d',1.6);
path(c,'M0 4 Q3 -13 9 -29',null,'#adf4b887',1);c.restore();
}
if(inside){c.globalAlpha=.70;c.setLineDash([7,5]);ellipse(c,0,0,b.r,b.r,null,'#a0f9de',1.5);}
c.restore();
}
function opal(c,x,y,r,t){
ellipse(c,x,y,r,r,'#78ddd37f','#a7fff9',1.5);
ellipse(c,x-2,y-3,r*.28,r*.21,'#e5fffadd');
c.save();c.translate(x,y);c.rotate(t);c.setLineDash([4,5]);ellipse(c,0,0,r+4,r+4,null,'#b1fdff9f',1.3);c.restore();
}
function drift(c,t,cam,vw,vh){
c.save();
for(let i=0;i<42;i++){
const x=rng(i+480)*W+5*Math.sin(t+i),y=(rng(i+670)*H-t*(9+(i%7)*6))%H;
const py=y<0?y+H:y;
if(Math.abs(x-cam.x)>vw/2+28||Math.abs(py-cam.y)>vh/2+28)continue;
const a=1.7+rng(i+243)*4.3;c.globalAlpha=.34+i%5*.1;
ellipse(c,x,py,a,a,null,'#b1f7e2',1.1);ellipse(c,x-a*.29,py-a*.31,a*.16,a*.16,'#edffee');
}
c.restore();
}
const urls={}, sprites={};
if(typeof Image==='function')for(const [k,url] of Object.entries(urls)){
if(!url)continue;const i=new Image();i.src=url;sprites[k]=i;
}
const heights={queen:173,shrimp:101,crab:82};
function barY(e){
if(e.typeId==='tide_queen')return -113;
return e.typeId==='tide_shrimp'?-81:-61;
}
function sprite(c,e,t){
const tag=e.typeId.slice(5),im=sprites[tag];
if(!im?.complete||!im.naturalWidth)return false;
const cast=e.cast, key=cast?.key||e.tideMove?.key||'';
const k=cast?1-cast.remaining/cast.duration:0;
const queen=tag==='queen', shrimp=tag==='shrimp', active=queen&&e.tideAwake;
const speed=Math.hypot(e.vx||0,e.vy||0), withMotion=speed>15;
const dir=e.angle||0, mirror=Math.cos(dir)<-.12?-1:1;
const h=heights[tag],w=im.naturalWidth*h/im.naturalHeight;
const lifted=queen?Math.sin(t*2.8+e.seed)*3.2:0;
const jump=shrimp&&key==='dart'?-8:0;
const lean=key==='dart'?.22:cast?.key?.startsWith('shrimp')?-.25*k:key.startsWith('tail')?-.22*k:tag==='crab'&&key.startsWith('crab')?-.12*k:withMotion?Math.sin(t*(shrimp?14:11))*.043:0;
c.save();
if(queen){
const glow=c.createRadialGradient(0,3,11,0,3,72);
glow.addColorStop(0,active?'#c58cff37':'#85e6e630');glow.addColorStop(1,'#a5a0ff00');
c.beginPath();c.ellipse(0,4,72,49,0,0,tau);c.fillStyle=glow;c.fill();
ellipse(c,0,12,50,25,'#1b2d4862',active?'#d8abf595':'#a5ede55e',2);
c.save();c.rotate(t*.26);c.setLineDash([6,13]);ellipse(c,0,6,54,32,null,'#c2dfff70',1.35);c.restore();
}else ellipse(c,0,13,shrimp?23:39,11,'#071f4670');
if(key==='dart'){
const v=Math.cos(dir),u=Math.sin(dir);
for(let i=1;i<=3;i++){c.globalAlpha=.16/i;line(c,-v*(i*12+13),-u*i*12,-v*(i*30+20),-u*(i*30+10),'#a5fff5',i+2);}
c.globalAlpha=1;
}
c.save();
c.translate(0,lifted+jump+(e.tideOpen?5:0));c.scale(mirror,1);
c.rotate(lean);
const f=1+Math.sin(t*(withMotion?10:4)+e.seed)*(queen?.012:.022);
c.scale(f,2-f);
c.imageSmoothingEnabled=true;
if(queen){c.shadowColor=active?'#9a63dd88':'#a8d6f13f';c.shadowBlur=active?14:10;}
if(e.hitFlash>0)c.filter='brightness(1.30) saturate(.78)';
const anchor=queen?-.57:shrimp?-.71:-.66;
c.drawImage(im,-w*.51,h*anchor,w,h);
c.restore();
if(queen&&(key.startsWith('tail')||key==='current'||key.startsWith('wave')||key==='needle')){
const xx=Math.cos(dir), yy=Math.sin(dir);
if(key.startsWith('tail')){
c.save();c.rotate(dir+.6);c.globalAlpha=.50+.25*Math.sin(t*22);
c.beginPath();c.ellipse(0,10,63+k*12,36+k*10,0,-.88,.92);c.strokeStyle='#f9bbff';c.lineWidth=3;c.stroke();c.restore();
}else{
const x=xx*(54+17*k),y=yy*40-41;opal(c,x,y,7+8*k,t*4.8);
}
}
if(e.tideOpen>0){c.save();c.setLineDash([4,4]);ellipse(c,0,10,32,15,null,'#a6ffdf',2.2);c.restore();}
c.restore();return true;
}
function bell(c,z,t,ratio){
c.save();c.translate(z.x,z.y);
const ring=ratio>0?'#a6ffd2':'#91ecdf';
const g=c.createRadialGradient(0,0,12,0,0,z.radius);g.addColorStop(0,'#6bc5b858');g.addColorStop(1,'#7fcce51a');
ellipse(c,0,0,z.radius,z.radius,g,ring,2.5);
c.save();c.rotate(t*.19);c.setLineDash([8,12]);ellipse(c,0,0,z.radius-9,z.radius-9,null,'#e1fff58f',1.9);c.restore();
ellipse(c,0,18,33,10,'#102b4099');
c.translate(0,Math.sin(t*3)*2.5);
path(c,'M-18 12 -21 -2 Q-20 -20 -13 -25 L13 -25 Q20 -20 21 -2 L17 12Z','#567c83','#11364f',2.3);
path(c,'M-16 -4 Q-12 -17 0 -18 Q12 -17 16 -4 L16 3 -16 3Z','#76decc','#d0dd9b',2);
path(c,'M-9 11 9 11 12 24 -12 24Z','#486970','#b6c8ab',1.7);
line(c,0,-47,0,-25,'#9bcfbc',2.6);ellipse(c,0,-33,3,3,'#c2ffe6');
c.translate(0,-Math.sin(t*3)*2.5);
c.font='bold 15px sans-serif';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#0f2942';c.fillStyle='#e4fff2';
const name='唯一撤离 · '+z.name;c.strokeText(name,0,z.radius+17);c.fillText(name,0,z.radius+17);
if(ratio>0){c.beginPath();c.arc(0,0,z.radius+6,-Math.PI/2,-Math.PI/2+tau*ratio);c.lineWidth=6;c.strokeStyle='#8effb1';c.stroke();}
c.restore();
}
function draw(c,e,t){
if((e.typeId==='tide_shrimp'||e.typeId==='tide_crab')&&typeof CourtCritters!=='undefined'){CourtCritters.draw(c,e,t);return;}
if(sprite(c,e,t))return;
const tau=Math.PI*2,p=e.cast?1-e.cast.remaining/e.cast.duration:0, atk=e.cast?.key||e.tideMove?.key||'';
const boss=e.typeId==='tide_queen', shrimp=e.typeId==='tide_shrimp', flip=Math.cos(e.angle||0)<0?-1:1;
const flash=e.hitFlash>0,swing=e.tideFx>0?1-(e.tideFx/.38):0;
c.save();
c.scale(flip,1);c.lineJoin='round';c.lineCap='round';
if(boss){
const tailPush=atk.startsWith('tail')?(-.42*Math.sin(p*Math.PI/2)):e.tideFx>0?Math.sin(swing*Math.PI)*.56:Math.sin(t*3+e.seed)*.12;
c.translate(0,-11);c.scale(1.01,1.01);
c.save();c.translate(-8,11);c.rotate(tailPush);
path(c,'M14 -2 Q24 9 18 24 Q5 52 -29 44 Q-51 39 -40 22 Q-35 10 -17 6 L-10 -2Z','#418df0','#152441',2.8);
path(c,'M14 12 Q8 37 -27 37 Q-43 34 -38 26 Q-16 25 -6 9Z','#49c6df',null);
path(c,'M-31 23 Q-50 20 -55 5 Q-64 -7 -61 -16 Q-43 -18 -34 0 Q-31 -15 -17 -17 Q-16 8 -31 23Z','#b850cb','#341851',2.6);
path(c,'M-31 18 Q-48 9 -59 -11 M-30 18 Q-25 2 -19 -11',null,'#ffc0f3a0',1.8);
for(let i=0;i<4;i++)path(c,'M '+(-23+i*7)+' '+(30-i*2)+' q5 5 9 0',null,'#91e3ffb0',1.1);
if(atk.startsWith('tail')||e.tideFx>0){
c.globalAlpha=.54+.35*Math.sin(t*16);ellipse(c,-48,-6,4,4,'#fff6bf');ellipse(c,-48,-6,7,7,null,'#ffc982',1.6);
}
c.restore();
path(c,'M-8 -54 Q-29 -56 -35 -37 Q-40 -23 -49 -18 Q-39 -13 -32 -20 Q-38 -6 -47 -5 Q-35 2 -23 -6 Q-25 2 -16 5 Q-14 -3 -8 -5 Q19 -4 25 -19 Q33 -21 27 -36 Q20 -55 -8 -54Z','#7945bf','#242151',2.7);
path(c,'M-23 -43 Q-47 -19 -35 -18 Q-30 -29 -21 -30 M-22 -32 Q-24 -13 -36 -10 M22 -39 Q30 -29 25 -22',null,'#c986f1',2.5);
path(c,'M-12 -24 Q1 -26 11 -18 Q13 -9 14 -1 L6 11 -11 10 Q-8 1 -13 -7 L-17 -14Z','#f2bdab','#352443',2.2);
path(c,'M-19 -20 Q-24 -19 -28 -14 L-35 -10 -26 -10 -34 -1 -22 -4 -15 -13Z','#c7b5ef','#433473',1.7);
path(c,'M12 -19 18 -20 26 -16 21 -14 27 -8 17 -9 12 -13Z','#c7b5ef','#433473',1.7);
const arm=atk==='current'?Math.sin(p*Math.PI)*-7:atk.startsWith('wave')?-5:0;
path(c,'M12 -17 Q21 -14 23 -8 L31 '+(-15+arm)+' L36 '+(-17+arm)+' 38 '+(-13+arm)+' Q31 -3 24 -1 Q19 -1 15 -8Z','#f5c1ad','#492a48',1.8);
path(c,'M-16 -17 Q-23 -9 -24 -3 L-31 5 -29 8 Q-23 4 -18 -1 L-11 -10Z','#f5c1ad','#492a48',1.8);
path(c,'M-13 -13 Q-9 -19 -3 -14 Q4 -17 10 -14 L13 -8 Q7 -2 0 -6 Q-8 -3 -13 -7Z',flash?'#fff':'#9a52cd','#e6bb68',1.7);
path(c,'M-10 4 Q-1 9 11 4 L14 8 14 11 Q2 13 -12 9Z','#636bd3','#e2b477',1.6);
c.save();c.translate(0,-10);c.scale(.55,.55);diamond(c,0,0,1,'#84f8ed');c.restore();
path(c,'M-16 -40 Q-8 -48 7 -45 Q17 -43 18 -33 Q16 -24 8 -22 Q0 -22 -4 -24 Q-14 -27 -16 -40Z','#f5c4b4','#39264d',2);
path(c,'M-18 -37 Q-20 -48 -9 -51 Q3 -56 13 -48 L17 -39 12 -36 Q6 -37 4 -44 Q0 -37 -7 -35 L-8 -40 Q-10 -37 -18 -37Z','#8742ba','#392456',1.5);
path(c,'M-17 -45 L-20 -52 -26 -52 -26 -57 -20 -56 -16 -48 -16 -58 -11 -56 -10 -50 -3 -55 -2 -68 3 -62 5 -64 7 -54 13 -51 16 -58 20 -57 17 -49 23 -53 25 -50 20 -46 L8 -48 -3 -50Z','#efb66e','#45234d',1.8);
path(c,'M-5 -51 0 -60 6 -52 1 -47Z','#84ffef','#a7715f',1.1);
path(c,'M-12 -34 Q-6 -38 -2 -33 Q-7 -31 -12 -34Z','#9af7ea','#372448',1.35);
path(c,'M3 -33 Q9 -37 13 -33 Q8 -30 3 -33Z','#9af7ea','#372448',1.35);
ellipse(c,-6,-34,1.55,2,'#16455c');ellipse(c,8,-33,1.55,2,'#16455c');
path(c,'M-2 -26 Q2 -25 4 -27',null,'#944c73',1.3);
ellipse(c,-17,-44,4.3,4.3,'#f18fbd','#793886',1.2);
c.save();c.translate(14,-25);c.scale(.32,.40);diamond(c,0,0,1,'#6fe8f2');c.restore();
opal(c,42,-25+arm,atk==='current'?9+5*p:6.6,t*2.8);
}else if(shrimp){
const bend=atk==='shrimp'?p*6:2*Math.sin(t*12+e.seed);
c.save();c.rotate(-bend*.12);c.translate(-11,8);
path(c,'M9 -9 Q-9 -8 -17 10 Q-20 19 -11 20 Q-25 25 -22 35 Q-9 34 -3 24 Q4 34 14 32 Q15 24 2 17 Q12 2 9 -9Z',flash?'#fff':'#f57d5a','#683748',2.6);
path(c,'M-14 5 -5 11 M-17 12 -9 16 M-12 21 -5 20',null,'#ffcca1',2.2);c.restore();
path(c,'M-9 3 -13 12 -8 17 5 12 7 4 Q13 -4 8 -8 L-8 -8Z',flash?'#fff':'#ed7b62','#62334b',2.3);
path(c,'M-8 -5 -13 1 -12 6 -5 5 -4 0Z','#7bcac5','#e3c48b',1.5);
path(c,'M-14 -12 Q-14 -30 1 -28 Q13 -27 20 -16 L13 -14 Q11 0 -3 -2 Q-12 -4 -14 -12Z','#f58965','#68344c',2.3);
path(c,'M-13 -12 Q-8 -21 3 -19 Q13 -18 15 -14 Q14 -5 6 -4 Q-8 -2 -13 -12Z','#f8d2b7',null);
path(c,'M-10 -25 Q-18 -38 -31 -36 Q-33 -29 -28 -26 M-5 -27 Q-9 -47 -25 -48 Q-32 -51 -35 -44',null,'#fca075',2.3);
path(c,'M-3 -17 6 -14 M8 -16 14 -19',null,'#4b354b',1.7);
ellipse(c,2,-13,1.8,3.2,'#263c52');ellipse(c,10,-15,1.35,2.15,'#263c52');
path(c,'M3 -7 Q7 -7 10 -9',null,'#6f4e60',1.1);
c.save();c.translate(9,-4);c.rotate(atk==='shrimp'?.11-p*.49:-.69);
line(c,-17,14,32,-13,'#34496c',4.8);line(c,-17,14,33,-14,'#96e0df',2.2);
path(c,'M23 -11 43 -20 35 -6 25 -5Z','#92f8ef','#274867',1.6);
path(c,'M25 -9 41 -18 33 -10Z','#e3fff8',null);
ellipse(c,5,1,3.8,3.3,'#f4886a','#683748',1.4);ellipse(c,14,-6,3.8,3.3,'#f4886a','#683748',1.4);
c.restore();
}else{
const gait=e.tideOpen>0?0:Math.sin(t*13+e.seed),raise=atk.startsWith('crab')?p*16:3;
for(const dir of [-1,1])for(let i=0;i<3;i++){
c.save();c.scale(dir,1);c.translate(0,i*6);
path(c,'M19 1 Q26 -2 '+(35+gait*(i%2?3:-3))+' 6 L37 12 32 12 27 7 20 10Z','#5862a7','#273454',1.7);c.restore();
}
path(c,'M-27 -7 Q-29 -21 -16 -27 L-13 -36 -7 -30 Q5 -33 13 -27 L19 -30 22 -19 Q29 -15 27 -5 Q21 18 0 19 Q-20 17 -27 -7Z',flash?'#fff':'#515aab','#252f54',2.5);
path(c,'M-22 -15 Q-13 -24 -5 -21 L0 -25 8 -20 Q21 -22 23 -11 Q20 2 0 8 Q-16 4 -22 -15Z',e.tideOpen>0?'#8c629f':'#727dcc','#e7bd73',1.6);
path(c,'M-16 -10 Q-10 -14 -5 -7 Q-10 -1 -16 -7Z','#ffcc72','#3f3159',1.5);
path(c,'M4 -7 Q9 -14 16 -10 Q15 -2 4 -7Z','#ffcc72','#3f3159',1.5);
ellipse(c,-10,-8,2.3,3,'#344168');ellipse(c,10,-8,2.3,3,'#344168');
path(c,'M-6 3 Q0 -2 7 3',null,'#2f305d',1.8);
for(const side of [-1,1]){
c.save();c.scale(side,1);c.translate(26,7-(side===1?raise:raise*.45)+(e.tideOpen>0?5:0));c.rotate(side*.16);
path(c,'M-2 5 Q-9 -2 -5 -11 Q3 -22 18 -21 Q27 -13 17 -7 L11 -7 Q18 -1 17 6 Q4 11 -2 5Z','#6576c2','#2a315d',2);
path(c,'M20 -21 Q26 -15 18 -10 L11 -9 14 -13 10 -16 12 -17 8 -20Z','#f0a389','#8b526d',1.5);
path(c,'M1 -10 Q2 -16 12 -18',null,'#e9b685',2);c.restore();
}
c.save();c.translate(0,-22);c.scale(.56,.56);diamond(c,0,0,1,'#78e6ed');c.restore();
}
c.restore();
}
function danger(c,cs,k,impact){
if(!cs.wave&&!cs.pillar&&cs.key!=='current')return false;
c.save();
if(cs.pillar){
const z=cs.zones[0],isV=cs.pillar.vert,mid=cs.pillar.center;
const g=c.createLinearGradient(z.x,z.y,z.x+(isV?z.w:0),z.y+(isV?0:z.h));
g.addColorStop(0,cs.color+'18');g.addColorStop(.5,cs.color+(impact?'b0':'69'));g.addColorStop(1,cs.color+'18');
c.fillStyle=g;c.fillRect(z.x,z.y,z.w,z.h);
c.strokeStyle=cs.color;c.lineWidth=impact?4:2.8;c.strokeRect(z.x,z.y,z.w,z.h);
c.setLineDash(impact?[]:[5,10]);c.lineDashOffset=-k*32;
if(isV)line(c,mid,z.y,mid,z.y+z.h,'#fff0e3',impact?6:2.5);
else line(c,z.x,mid,z.x+z.w,mid,'#fff0e3',impact?6:2.5);
c.setLineDash([]);
for(const [x,y] of (isV?[[mid,z.y+14],[mid,z.y+z.h-14]]:[[z.x+14,mid],[z.x+z.w-14,mid]]))opal(c,x,y,impact?11:6+3*k,k*6);
}else if(cs.wave){
const {gap,vert,dir}=cs.wave;
for(const z of cs.zones){
c.globalAlpha=impact?.50:.13+.13*k;c.fillStyle=cs.color;c.fillRect(z.x,z.y,z.w,z.h);
c.globalAlpha=.94;c.strokeStyle=cs.color;c.lineWidth=2.3;c.strokeRect(z.x,z.y,z.w,z.h);
const u=dir===1?k:1-k;
const g=vert?z.y+z.h*u:z.x+z.w*u;
if(vert){line(c,z.x,g,z.x+z.w,g,'#ffddce',4.5);}
else{line(c,g,z.y,g,z.y+z.h,'#ffddce',4.5);}
}
if(!impact){
c.globalAlpha=.63;c.fillStyle='#72e5c93e';c.fillRect(gap.x,gap.y,gap.w,gap.h);
c.strokeStyle='#b7ffdc';c.lineWidth=2.8;c.setLineDash([8,9]);c.strokeRect(gap.x,gap.y,gap.w,gap.h);c.setLineDash([]);
c.textAlign='center';c.font='bold 17px sans-serif';c.fillStyle='#e7ffeb';c.globalAlpha=.92;
for(let j=2;j<=2;j++){
const x=gap.x+gap.w*(vert?.5:j/4),y=gap.y+gap.h*(vert?j/4:.5);
c.fillText('◆',x,y);
}
}
}else{
const zone=cs.zones[0];if(!zone){c.restore();return true;}
c.translate(zone.x,zone.y);
ellipse(c,0,0,zone.r,zone.r,impact?'#d6a1ff60':'#d6a1ff28','#dab4ff',2.8);
for(let i=0;i<4;i++){
c.save();c.rotate(i*Math.PI/2-k*4);
c.beginPath();c.moveTo(zone.r*.92,0);c.quadraticCurveTo(zone.r*.83,zone.r*.54,zone.r*.38,zone.r*.31);
c.lineWidth=impact?5:2.5;c.strokeStyle='#fbddff';c.stroke();c.restore();
}
opal(c,0,0,16+k*11,k*6);
}
c.restore();return true;
}
return {id,W,H,rooms,cover,homes,arena,phaseNames,move,moveList,waveLayout,pillarLayout,streams,streamVector,flowFloor,floor,artScale,roomFloor,wall,kelp,drift,draw,danger,arch,opal,bell,barY};
})();
const CourtAnnex=(()=>{
const rooms=[
[385,1878,570,282,'潮音藏室','resonance',['top','right'],0,0],
[2420,650,405,458,'鲸影观测廊','observatory',['left','bottom'],0,0]
];
const cover=[
[215,1825,143,48,'reef'],[388,1788,137,42,'coral'],[859,1768,143,42,'reef'],
[557,2114,219,22,'shell'],[1070,1980,41,128,'reef'],[1325,2045,186,43,'reef'],
[1690,1900,330,160,'rim'],[2125,1920,260,162,'rim'],[2500,1880,410,330,'rim'],
[2328,602,155,43,'fossil'],[2317,999,62,106,'reef'],[2300,1240,158,48,'coral'],
[2499,1276,44,145,'reef'],[2721,1190,110,55,'fossil'],[2590,1432,180,50,'reef'],
[2370,89,540,380,'rim'],[2510,503,122,41,'reef'],[2800,549,69,54,'coral']
];
const nodes=[
{id:'low',x:502,y:1980,pip:1,color:'#a9ffe4'},
{id:'mid',x:669,y:2040,pip:2,color:'#d8baff'},
{id:'high',x:837,y:1978,pip:3,color:'#f9e2a2'},
{id:'lens',x:2619,y:975,pip:0,color:'#a4e6ff'}
];
const sequence=['low','mid','high'];
const perch={x:2619,y:854,r:45};
const ready=s=>!!(s.mapDef.deepTide&&!s.ended);
const mk=()=>({step:0,lens:false,revealUntil:0,breath:0,heard:false,seen:false,last:'',flashUntil:0});
function nearby(s,canSee){
if(!ready(s))return null;
let best=null,d=62;
for(const n of nodes){
const r=Math.hypot(n.x-s.player.x,n.y-s.player.y);
if(r<d&&canSee(s.player.x,s.player.y,n.x,n.y,s.map.walls)){best=n;d=r;}
}
return best;
}
function interact(s,n,cb){
if(!ready(s)||!n||!nodes.includes(n))return false;
const a=s.annex||=mk();
if(s.time<a.flashUntil-.3)return true;
a.last=n.id;a.flashUntil=s.time+.55;
if(n.id==='lens'){
if(a.lens)return true;
a.lens=true;cb.note?.(2);cb.toast?.('旧观测镜亮了。','info',1500);return true;
}
cb.note?.(n.pip-1);
if(a.heard)return true;
if(sequence[a.step]===n.id)a.step++;
else a.step=n.id===sequence[0]?1:0;
if(a.step===3){a.heard=true;cb.note?.(3);cb.toast?.('彩蛋 · 潮音藏室','good',2000);}
return true;
}
function tick(s,dt,cb){
if(!ready(s)||!s.annex?.lens||s.annex.seen)return;
const a=s.annex,p=s.player;
a.breath=Math.hypot(p.x-perch.x,p.y-perch.y)<=perch.r&&Math.hypot(p.vx,p.vy)<24?a.breath+dt:0;
if(a.breath>=1.25){
a.seen=true;a.revealUntil=s.time+8;
cb.note?.(0);cb.toast?.('彩蛋 · 窗外有鲸影','good',2000);
}
}
const tau=2*Math.PI;
function ring(c,x,y,rx,ry,fill,stroke,width=2){
c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);
if(fill){c.fillStyle=fill;c.fill();}
if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
}
function road(c,points,colors){
const p=new Path2D(points);c.lineJoin='round';c.lineCap='round';
for(const [stroke,w] of colors){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p);}
}
function whale(c,x,y,scale,tail,fill){
c.save();c.translate(x,y);c.scale(scale,scale);
const p=new Path2D('M-156 6 Q-129 -63 -47 -52 Q21 -49 73 -23 Q118 -4 143 -11 Q146 -29 165 -39 Q168 -12 159 4 Q179 10 184 34 Q162 32 146 15 Q112 29 68 24 Q30 58 -31 62 Q-23 43 -10 34 Q-93 39 -137 25 Q-155 18 -156 6Z');
c.fillStyle=fill;c.fill(p);c.strokeStyle='#befaff80';c.lineWidth=3;c.stroke(p);
c.fillStyle='#c6fff9';ring(c,-119,4,2.8,2.8,'#b7ecfa');ring(c,-92,25,32,5,null,'#a4e2ec55',2);
c.beginPath();c.moveTo(75,15);c.quadraticCurveTo(123,28,163,12+tail);c.strokeStyle='#cdfcf544';c.stroke();
c.restore();
}
function draw(c,s,left,top,right,bottom){
if(!ready(s))return;
const vis=(x,y,p)=>x+p>left&&x-p<right&&y+p>top&&y-p<bottom;
const a=s.annex||{},t=s.time;
c.save();
if(vis(690,1857,400))road(c,'M696 1558 Q680 1640 670 1736 T670 1892',['#06566d55','#8cc9b138'].map((x,i)=>[x,92-i*24]));
if(vis(2308,892,360))road(c,'M2050 867 Q2160 890 2282 876 T2467 879',[['#132e619a',105],['#99cce437',72]]);
if(vis(666,1998,330)){
ring(c,669,2007,207,96,null,'#c7b8e56d',3);
ring(c,669,2007,195,86,null,'#927ae26d',1.7);
for(let i=0;i<5;i++)ring(c,548+i*61,2084,2+i*.9,2+i*.9,'#e1cde199');
if(a.heard){
for(let j=0;j<8;j++){
const z=(t*.53+j/8)*tau,x=665+156*Math.cos(z),y=2016+57*Math.sin(z);
c.save();c.translate(x,y);if(Math.sin(z)<0)c.scale(-1,1);
c.fillStyle=['#d2fff1','#8fe4ff','#f0bdff'][j%3];c.globalAlpha=.73;
c.fill(new Path2D('M-20 0 Q-7 -12 11 -3 L22 -10 19 0 22 9 10 4 Q-5 13 -20 0Z'));
c.restore();
}
}
}
if(vis(2620,822,320)){
c.save();
c.beginPath();c.roundRect(2452,680,342,129,55);c.clip();
const g=c.createLinearGradient(0,680,0,810);g.addColorStop(0,'#171c47');g.addColorStop(1,a.lens?'#438f9b':'#26456c');c.fillStyle=g;c.fillRect(2452,677,342,134);
for(let i=0;i<5;i++)road(c,`M${2480+i*57} 677l68 137`,[[a.lens?'#acfff430':'#b3ddff18',23]]);
if(a.revealUntil>t){const k=1-(a.revealUntil-t)/8;c.globalAlpha=Math.min(1,k*9,(1-k)*9);whale(c,2805-k*360,744+5*Math.sin(k*4),.86,12*Math.sin(k*8),'#11294d');}
c.restore();c.strokeStyle='#a5e0e6';c.lineWidth=5;c.stroke(new Path2D('M2477 807 Q2451 802 2452 753 Q2450 678 2523 679 H2725 Q2800 678 2793 749 Q2793 805 2770 807Z'));
for(let j=0;j<3;j++)ring(c,2498+j*117,807,11,6,'#5eb483','#bdfeef');
ring(c,perch.x,perch.y,perch.r,perch.r*.61,'#badbef15',a.lens?'#9eedffa8':'#7f9ab565',2.3);
if(a.breath>0&&!a.seen){c.beginPath();c.arc(perch.x,perch.y,36,-Math.PI/2,-Math.PI/2+tau*Math.min(1,a.breath/1.25));c.strokeStyle='#aaf8e9';c.lineWidth=3;c.stroke();}
}
for(const n of nodes){
if(!vis(n.x,n.y,85))continue;
const lit=(a.last===n.id&&a.flashUntil>t)||sequence.indexOf(n.id)>=0&&sequence.indexOf(n.id)<(a.step||0)||n.id==='lens'&&a.lens;
ring(c,n.x,n.y+10,25,13,'#163047',n.color,2);
ring(c,n.x,n.y-2,lit?23:19,lit?16:13,lit?n.color:'#446080',n.color,2.7);
for(let j=0;j<n.pip;j++)ring(c,n.x+(j-(n.pip-1)/2)*7,n.y-2,2.05,2.05,lit?'#25456a':n.color);
if(n.id==='lens')ring(c,n.x,n.y-2,8,7,lit?'#376da1':'#537796','#e3f7ff');
if(a.last===n.id&&a.flashUntil>t){const q=1-(a.flashUntil-t)/.55;ring(c,n.x,n.y+5,23+q*46,12+q*29,null,n.color+'7e',2);}
}
c.restore();
}
return Object.freeze({rooms,cover,nodes,perch,nearby,interact,tick,draw});
})();
const TideCourt=(()=>{
const role={
tide_shark:{tag:'shark',name:'锚牙鲨卫',attr:'钢',color:'#fcb47b',x:510,y:370,zone:[170,234,494,333],range:460},
tide_lion:{tag:'lion',name:'绯针狮鱼',attr:'毒',color:'#fa8db7',x:1910,y:389,zone:[1680,248,435,297],range:395},
tide_clam:{tag:'clam',name:'珠盾砗磲',attr:'光',color:'#ffdb91',x:499,y:1411,zone:[225,1190,463,315],range:318},
tide_eel:{tag:'eel',name:'蓝弧电鳗',attr:'雷',color:'#80f7ef',x:1883,y:1403,zone:[1685,1200,426,323],range:429}
};
const posts=[[1755,1282],[2025,1282],[1980,1468]];
const palacePosts=[[1020,671],[1301,671],[1301,930],[1021,930]];
function activePosts(e){return e?.courtAid?.phase==='joined'?palacePosts:posts}
const type=e=>role[e.typeId], group=e=>e&&e.typeId;
const dir=(x,y)=>Math.atan2(y,x),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),tp=(x,y)=>[x,y];
const dis=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const lane=(x,y,ang,len,width)=>({shape:'line',x,y,ang,len,width});
const fan=(x,y,ang,r,half)=>({shape:'fan',x,y,ang,r,half});
const roomed=(cfg,p,pad=34)=>{const [x,y,w,h]=cfg.zone;return p.x>x-pad&&p.x<x+w+pad&&p.y>y-pad&&p.y<y+h+pad;};
function trace(e,ang,walls,circle,len=350){
let d=8;for(;d<=len;d+=8)if(circle(e.x+Math.cos(ang)*d,e.y+Math.sin(ang)*d,e.radius+1,walls))return Math.max(0,d-8);
return len;
}
function choose(e,p,walls,sight,circle){
const r=type(e),a=dir(p.x-e.x,p.y-e.y),next=e.courtQueue||'';
e.courtQueue='';
const idx=next?(e.courtBeat||1)-1:e.courtBeat||0;
if(!next)e.courtBeat=idx+1;
const make=(key,label,secs,zones,props={})=>({key,label,duration:secs,remaining:secs,tide:true,court:true,ox:e.x,oy:e.y,ang:a,color:r.color,zones,...props});
const disc=(x,y,r,inner=0)=>({shape:'disc',x,y,r,inner});
if(r.tag==='shark'){
const run=trace(e,a,walls,circle,383);
if(next==='steelPin')return make('steelPin','回锚追刺',.59,[lane(e.x,e.y,a,269,26)],{power:1.48});
if(next==='steelCross')return make('steelCross','回锚横扫',.57,[fan(e.x,e.y,a,172,1.08)],{power:1.11});
if(!next&&idx%4===1&&run>=62)
return make('steelFeint','鲨卫假冲',.44,[],{ghost:lane(e.x,e.y,a,run,23),queue:'steelReal'});
if(run<40||(!next&&idx%4===2))return make('steelBite','锚柄反挑',.65,[fan(e.x,e.y,a,143,.89)],{power:1.05});
return make('steelRush',next?'真冲锁定':'锚牙冲锋',next?.64:.79,[lane(e.x,e.y,a,run,25)],{run,blocked:run<383});
}
if(r.tag==='lion'){
if(next==='venomBloom'||idx%3===1&&!next){
const dx=(p.vx||0)*.29,dy=(p.vy||0)*.29;
const point=[p.x,p.y],p2=[p.x+Math.cos(a)*72+dx,p.y+Math.sin(a)*72+dy];
const centers=[point,p2].filter(([x,y])=>sight(e.x,e.y,x,y,walls));
return make(next?'venomBloom':'venomPods',next?'中毒追花':'毒花落点',next?.59:.64,centers.map(([x,y])=>disc(x,y,39)),{pods:centers});
}
const side=(idx+(next?1:0))%2?1:-1,off=[-76,0,76],ix=side===1?2:0;
const makeLine=(shift,len,width)=>lane(e.x-Math.sin(a)*shift,e.y+Math.cos(a)*shift,a,len,width);
const zones=off.filter((_,i)=>i!==ix).map(x=>makeLine(x,next?321:356,next?24:22));
return make(next?'venomReprise':'venomFan',next?'回身再针':'毒针分道',next?.58:.74,zones,
{safe:makeLine(off[ix],344,18),dot:true,queue:!next&&idx%3===2?'venomReprise':'',power:next?.82:1});
}
if(r.tag==='clam'){
if(next==='pearlRing')return make('pearlRing','回光震环',.69,[disc(e.x,e.y,173,74)],{power:1.41});
if(next==='pearlReflect'){
const ang=e.courtCounterAngle??a;
return make('pearlReflect','珠盾反弹',.62,[lane(e.x,e.y,ang,316,26)],{ang,color:'#ffe3a7',power:1.26});
}
if((idx%4===1||(e.courtFrontStacks||0)>=3)&&!next)
{e.courtFrontStacks=0;return make('pearlMirror','举壳待反',.77,[],{lock:a,reflect:true,halo:1,color:'#fff396'});}
if(idx%4===3&&!next){
return make('pearlTwin','双珠合线',.79,
[-44,44].map(off=>lane(e.x-Math.sin(a)*off,e.y+Math.cos(a)*off,a,286,22)),
{lock:a,safe:lane(e.x,e.y,a,245,16),power:1.12});
}
return make('pearlClamp','双贝聚光',.84,[fan(e.x,e.y,a,235,.93)],{lock:a});
}
if(next==='voltGround')return make('voltGround','跳雷接地',.71,[disc(p.x,p.y,80)],{power:1.48,color:'#c9faff'});
const nodes=activePosts(e);
const sorted=nodes.map(([x,y],i)=>({x,y,i,d:Math.hypot(e.x-x,e.y-y)})).sort((a,b)=>a.d-b.d);
const [first,...rest]=sorted;
rest.sort((a,b)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(p.x-b.x,p.y-b.y));
if(!next&&idx%3===2){
const second=rest[0];
return make('voltCoil','礁柱放雷',.82,[disc(first.x,first.y,106,30),disc(second.x,second.y,93,28)],
{points:[[e.x,e.y],[first.x,first.y],[second.x,second.y]],conductive:true,palace:nodes===palacePosts,power:1.12});
}
const prev=e.courtPosts||[], from=next&&prev.length&&nodes[prev[1]]?nodes[prev[1]]:[first.x,first.y];
const second=next?rest.find(p=>!prev.includes(p.i))||rest.at(-1):rest[0];
const pts=next?[from,[second.x,second.y]]:[[e.x,e.y],[first.x,first.y],[second.x,second.y]];
const zones=pts.slice(0,-1).map(([x,y],i)=>{
const [nx,ny]=pts[i+1];return lane(x,y,dir(nx-x,ny-y),Math.hypot(nx-x,ny-y),next?24:20);
});
return make(next?'voltLeap':'voltChain',next?'断链跳雷':'双柱传导',next?.67:.89,zones,
{points:pts,posts:[first.i,second.i],conductive:true,queue:!next&&idx%3===1?'voltLeap':'',power:next?1.19:1});
}
function damageMult(e,p,now,announce=()=>{}){
const r=type(e);if(!r)return null;
if(e.courtOpen>0)return r.tag==='clam'?1.42:r.tag==='shark'?1.60:1.16;
if(r.tag==='clam'){
const front=Math.cos(dir(p.x-e.x,p.y-e.y)-(e.cast?.lock??e.angle))>-.10;
if(!front){e.courtOpen=Math.max(e.courtOpen||0,1.19);e.courtFrontStacks=0;e.courtQueue='';if(e.cast?.reflect)e.cast=null;announce('珠盾裂开');return 1.12;}
if(!e.cast?.reflect&&now-(e.courtFrontAt??-999)>.25){
e.courtFrontStacks=now-(e.courtFrontAt??-999)<1.65?(e.courtFrontStacks||0)+1:1;e.courtFrontAt=now;
}
if(e.cast?.reflect&&!e.cast.countered){
e.cast.countered=true;e.courtQueue='pearlReflect';e.courtCounterAngle=dir(p.x-e.x,p.y-e.y);
e.cast.remaining=Math.min(e.cast.remaining,.19);announce('弹反锁定');
}
if(now-(e.lastShield??-999)>.57){e.lastShield=now;announce('合壳');}
return .22;
}
return r.tag==='shark'?.81:1;
}
const rite={
tide_shark:{word:'护甲',desc:'女王受到的伤害少 22%',factor:.78},
tide_lion:{word:'强袭',desc:'女王招式伤害提高 20%',factor:1.2},
tide_clam:{word:'回生',desc:'女王每秒恢复最大生命的 0.5%',factor:.005},
tide_eel:{word:'疾潮',desc:'女王招式间隔缩短 25%',factor:.75}
};
return {role,rite,posts,activePosts,type,trace,choose,damageMult,roomed,clamp,dis};
})();
const CourtInk=(()=>{
const arc={queen:[103,67,131],shark:[73,88,117],lion:[126,67,100],clam:[92,103,107],eel:[66,103,126]};
const cache=new Map(), urls=new Map();
const ew=(x,l,h)=>Math.max(l,Math.min(h,x));
const mix=(a,b,t)=>a+(b-a)*t;
const luma=(r,g,b)=>.2126*r+.7152*g+.0722*b;
const off=[[1,0],[-1,0],[0,1],[0,-1],[2,2],[2,-2],[-2,2],[-2,-2],[4,0],[-4,0],[0,4],[0,-4],[5,5],[5,-5],[-5,5],[-5,-5],[8,0],[-8,0],[0,8],[0,-8]];
function material(im,tag){
const w=im.naturalWidth,h=im.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;
const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);
const inF=x.getImageData(0,0,w,h),outF=x.createImageData(w,h),src=inF.data,dst=outF.data;
dst.set(src);const base=arc[tag]||arc.queen,bY=luma(...base),n=src.length;
const shade=new Float32Array(n>>2);
for(let j=0;j<n;j+=4)shade[j>>2]=luma(src[j],src[j+1],src[j+2]);
const v=off.map(([a,b])=>[a,b,Math.hypot(a,b),1/(1+Math.hypot(a,b))]);
for(let y=0;y<h;y++)for(let z=0;z<w;z++){
const j=(y*w+z)*4,a=src[j+3],k=shade[j>>2];
if(a<4||k>77)continue;
let ss=0,R=0,G=0,B=0,nearest=10;
for(const [dx,dy,d,q] of v){
const xx=z+dx, yy=y+dy;
if(xx<0||yy<0||xx>=w||yy>=h){nearest=Math.min(nearest,d);continue;}
const i=(yy*w+xx)*4,b=src[i+3],Y=shade[i>>2];
if(b<95){nearest=Math.min(nearest,d);continue;}
if(b<175||Y<k+20||Y<63)continue;
const s=q*Math.min(1,(Y-k-18)*.022);
ss+=s;R+=s*src[i];G+=s*src[i+1];B+=s*src[i+2];
}
if(a<140)nearest=Math.min(nearest,1.10);
const edge=ew((7-nearest)/6,0,1),mask=ew((77-k)/47,0,1);
if(!ss&&!edge)continue;
const nr=ss?R/ss:base[0],ng=ss?G/ss:base[1],nb=ss?B/ss:base[2],yN=luma(nr,ng,nb);
const tone=ew(Math.min(99,yN*.59+12),48,98);
const chroma=ew(ss*.39,0,.68);
const strength=mask*(.44+.56*edge)*(.78+.22*ew(ss,0,1));
const gain= k<18&&edge<.15?.66:1;
dst[j ]=ew(mix(src[j ],tone*(mix(base[0]/bY,nr/Math.max(1,yN),chroma)),strength*gain),0,255);
dst[j+1]=ew(mix(src[j+1],tone*(mix(base[1]/bY,ng/Math.max(1,yN),chroma)),strength*gain),0,255);
dst[j+2]=ew(mix(src[j+2],tone*(mix(base[2]/bY,nb/Math.max(1,yN),chroma)),strength*gain),0,255);
if(nearest<3&&k<63)dst[j+3]=a*(1-.25*mask*ew((3-nearest)/2.1,0,1));
}
x.putImageData(outF,0,0);return c;
}
function frame(im,k,tag){
if(cache.has(k))return cache.get(k);
if(!im?.complete||!im.naturalWidth)return im;
try{const c=material(im,tag);cache.set(k,c);return c;}catch{cache.set(k,im);return im;}
}
function portrait(node,im,k,tag,orig){
if(!node||!im)return;
node.dataset.courtInk=k;
function bind(){
if(node.dataset.courtInk!==k)return;
const c=frame(im,k,tag);
if(c!==im&&c?.toDataURL){
if(!urls.has(k))urls.set(k,c.toDataURL('image/webp',.94));
node.src=urls.get(k);
}else node.src=orig;
}
if(im.complete&&im.naturalWidth)bind();
else{node.src=orig;im.addEventListener('load',bind,{once:true});}
}
return {frame,portrait};
})();
const CourtVault=(()=>{
const defs=Object.freeze({
tide_queen:{name:'潮冠王匣',badge:'♛',accent:'#f7dfa2',light:'#dcfaff',dim:'#9384c4',edge:'#554878',w:126,h:95},
tide_shark:{name:'锚牙铁匣',badge:'⚓',accent:'#ffd08d',light:'#f9ead1',dim:'#6c9aaa',edge:'#385676',w:80,h:64},
tide_lion:{name:'绯针珊匣',badge:'✺',accent:'#ffabba',light:'#ffd8a8',dim:'#bc637c',edge:'#723f6b',w:78,h:72},
tide_clam:{name:'珠盾贝匣',badge:'❋',accent:'#fff2bc',light:'#fcfff7',dim:'#91c6bc',edge:'#4a777e',w:86,h:60},
tide_eel:{name:'蓝弧导流匣',badge:'ϟ',accent:'#8ef8ed',light:'#ddfff8',dim:'#4baccf',edge:'#28567b',w:86,h:54},
});
const meta=c=>defs[c?.courtVault];
const paths=new Map(),tau=Math.PI*2;
function shape(c,d,fill,stroke,width=2){
if(!paths.has(d))paths.set(d,new Path2D(d));
const p=paths.get(d);
if(fill){c.fillStyle=fill;c.fill(p);}
if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}
}
const ell=(c,x,y,rx,ry,fill,stroke,w=1.6)=>{
c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);
if(fill){c.fillStyle=fill;c.fill();}
if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}
};
function grad(c,y,yy,stops){
const g=c.createLinearGradient(-22,y,22,yy);for(const [p,k] of stops)g.addColorStop(p,k);return g;
}
function pearl(c,x,y,r,a,b,z){
const g=c.createRadialGradient(x-r*.3,y-r*.43,1,x,y,r);
g.addColorStop(0,'#fffbed');g.addColorStop(.44,a);g.addColorStop(.82,b);g.addColorStop(1,z);
ell(c,x,y,r,r*.94,g,z,1.65);ell(c,x-r*.28,y-r*.25,r*.26,r*.18,'#fffdf5bf');
}
const glyph=(c,k,x=0,y=0)=>{
c.save();c.translate(x,y);
if(k==='queen'){
shape(c,'M-19 8 -23 -11 -11 -4 0 -18 11 -4 23 -11 19 8Q0 17 -19 8Z','#d0a671','#593f70');
shape(c,'M-18 2 -19 -5 -10 1 0 -8 10 1 19 -5 17 2Q0 10 -18 2Z','#fff0b7');
pearl(c,0,-1,5.3,'#e2fff7','#76cbbc','#6781a1');
}else if(k==='shark'){
shape(c,'M-11 -6Q-13 3 -5 14L-4 3 4 3 5 14Q13 3 11 -6Z','#f6ecd3','#685b63',1.4);
shape(c,'M0-9V6M-6-3H6M-7 2Q-4 12 0 12Q4 12 7 2',null,'#8e5d51',1.9);
ell(c,0,-9,2.7,2.7,null,'#a37260',1.6);
}else if(k==='lion'){
for(const dx of [-8,0,8]){shape(c,'M'+(dx-3)+' 8Q'+(dx-8)+' 2 '+dx+' -10Q'+(dx+8)+' 2 '+(dx+3)+' 8Z','#ffe2a4','#a75474',1.4);}
}else if(k==='clam'){
pearl(c,0,0,10,'#f5fff0','#99ded5','#61978e');
}else{
shape(c,'M3-14-9 2H-1L-4 14 11-3H2Z','#effff5','#4ca7c8',1.5);
}
c.restore();
};
function draw(c,obj,t,near,empty){
const d=meta(obj);if(!d)return false;
const k=obj.courtVault.slice(5),open=!!obj.searched,live=!empty;
c.save();c.translate(obj.x,obj.y);c.scale(d.w/100,d.h/80);c.lineJoin='round';c.lineCap='round';
ell(c,1,13,49,17,'#0e21468f');
if(live){
const g=c.createRadialGradient(0,8,5,0,8,49);
g.addColorStop(0,d.accent+'70');g.addColorStop(1,d.accent+'00');ell(c,0,8,50,20,g);
if(near){c.save();c.setLineDash([5,4]);c.lineDashOffset=-8*t;ell(c,0,11,49,15,null,'#fff3be',2);c.restore();}
}
c.globalAlpha=empty?.57:1;
c.translate(0,-17);
const lid=grad(c,-42,12,[[0,d.light],[.41,d.accent],[.83,d.dim],[1,d.edge]]);
const side=grad(c,-6,34,[[0,d.dim],[.55,d.edge],[1,'#233d56']]);
const rim=grad(c,-22,40,[[0,'#ffefd1'],[.54,d.accent],[1,d.edge]]);
if(k==='queen'){
shape(c,'M-46 1-37 28Q0 42 37 28L46 1 24-8-24-8Z',side,'#443970',2.2);
shape(c,'M-47-1C-56-15-44-28-31-28C-30-45-12-46 0-40C12-46 30-45 31-28C44-28 56-15 47-1Q29 15 0 18Q-29 15-47-1Z',lid,'#95718a',2.55);
for(const v of [-30,-20,-10,0,10,20,30]){
shape(c,'M'+v+' '+(-39+Math.abs(v)*.49)+'Q'+(v*1.04)+' -8 '+(v*.36)+' 12',null,'#fdf3ccbd',2.25);
}
shape(c,'M-45 3Q-18 22 0 20Q18 22 45 3L42 12Q15 32 0 26Q-15 32-42 12Z',rim,'#a67983',1.75);
shape(c,'M-33 24Q0 37 33 24',null,'#ab91b4',2.3);
pearl(c,0,13,14,'#e3fff9','#83d7de','#615d9b');glyph(c,k,0,-39);
for(const x of [-30,30])pearl(c,x,13,4,'#e0fff3','#6ebdb8','#686b9e');
}else if(k==='shark'){
shape(c,'M-47-1-36 28-26 33H26L36 28 47-1 27-12H-27Z',side,d.edge,2.3);
shape(c,'M-47-2-35-29-23-37H23L35-29 47-2 31 7H-31Z',lid,'#527186',2.25);
shape(c,'M-36-27-26-20H26L36-27M-39 5-28 14H28L39 5',null,'#f9d2a1',2.6);
for(const s of [-1,1]){
shape(c,'M'+(s*35)+' -29 '+(s*24)+' -22 '+(s*32)+' 3 '+(s*25)+' 29 '+(s*35)+' 27 '+(s*43)+' 1Z',rim,'#6d7890',1.6);
ell(c,s*32,17,3,3,'#f6dba6','#695c62',1.3);
}
ell(c,0,3,15,14,'#849ba4','#f1c28a',2.7);glyph(c,k,0,3);
}else if(k==='lion'){
shape(c,'M-47-8Q-48 12-29 29L0 35 29 29Q48 12 47-8L32-16-32-16Z',side,d.edge,2.3);
shape(c,'M-45 4-50-23-37-19-35-39-24-28-19-47-8-31 0-51 8-31 19-47 24-28 35-39 37-19 50-23 45 4 29 18 0 22-29 18Z',lid,'#995b7d',2);
for(const x of [-35,-22,-11,0,11,22,35])shape(c,'M'+x+' '+(-44+.57*Math.abs(x))+'Q'+(x*.92)+' -11 '+(x*.44)+' 14',null,'#ffe1a6',1.75);
shape(c,'M-43 7Q-20 20 0 19Q20 20 43 7L38 18Q0 38-38 18Z',rim,'#b77b80',1.4);
ell(c,0,11,19,16,'#b86587','#f9d6a2',2.2);glyph(c,k,0,10);
}else if(k==='clam'){
shape(c,'M-48 2Q-44 17-29 26Q0 39 29 26Q44 17 48 2L26-4-26-4Z',side,d.edge,2.2);
shape(c,'M-48 1Q-55-11-41-20Q-43-32-28-31Q-22-45-9-38Q0-48 9-38Q22-45 28-31Q43-32 41-20Q55-11 48 1Q36 17 0 22Q-36 17-48 1Z',lid,'#8da599',2.2);
for(const x of [-37,-25,-13,0,13,25,37]){
shape(c,'M'+x+' '+(-37+.4*Math.abs(x))+'Q'+(x*.92)+' -6 '+(x*.43)+' 14',null,'#fff8d6',2.3);
}
shape(c,'M-47 4Q-21 27 0 23Q21 27 47 4L41 13Q0 42-41 13Z',rim,'#739d95',1.4);
ell(c,0,20,14,11,'#a7c9ab','#e9eac0',2.4);glyph(c,k,0,17);
}else{
shape(c,'M-50-4-41-24Q-36-33-27-33H27Q36-33 41-24L50-4 46 16 32 28H-32L-46 16Z',side,d.edge,2.35);
shape(c,'M-46-6-34-29Q0-37 34-29L46-6 38 8H-38Z',lid,'#407d95',2.15);
shape(c,'M-28-13Q0-23 28-13L25 8Q0 17-25 8Z','#277f9d','#a5ffeb',2);
shape(c,'M-21 1Q-6-6 8 0T24-2',null,'#81e4ef',2.3);
for(const s of [-1,1]){
ell(c,s*36,-2,7.5,25,null,'#94adc1',6);
ell(c,s*37,-2,3.6,21,null,'#cefcee',2.6);
for(const y of [10,-13])ell(c,s*43,y,2.8,2.8,'#f0ffff','#568b94',1.15);
}
ell(c,0,4,15,17,'#376b93','#a6fdec',2.55);glyph(c,k,0,4);
}
if(open){
ell(c,0,28,14,6,'#244358','#cad9b9',1.65);
shape(c,'M-5 29-1 32 6 25',null,'#cefbd1',2.4);
}
if(live&&!open){
const s=2.8+1.6*(.5+.5*Math.sin(t*5+obj.x));
c.save();c.translate(33,-28);c.scale(s,s);
shape(c,'M0-2 .5-.5 2 0 .5.5 0 2-.5.5-2 0-.5-.5Z','#fff8d7');c.restore();
}
c.restore();return true;
}
return {defs,meta,draw};
})();
const QueenCel=(()=>{
const packed={"frame":{"x":17.7,"y":19.9,"w":64.6,"h":64.6},"tail":{"origin":[45.26,65.75],"cut":"M34.8 70.02Q38.05 68.38 40.78 67.14Q44.13 65.9 47.42 64.92Q50.05 64.62 51.91 66.37Q52.83 67.71 52.78 68.79Q54.69 67.04 56.8 65.18Q58.96 63.89 61.18 62.19L75.24 58.07L80.39 64.56L81.99 84.5L33.31 85.32Z","part":"M34.29 69.35Q37.69 67.65 40.68 66.57Q44.08 65.18 47.32 64.25Q50.41 64 52.37 65.9Q53.25 67.14 53.25 68.22Q55.25 66.42 57.11 64.62Q59.27 63.38 61.49 61.58L76.27 57.61L80.91 64.36L82.82 84.96L32.79 86.05Z"},"hold":{"origin":[55.2,53.33],"cut":"M55.46 47.51C54.79 44.47 56.39 42.41 59.07 42.15C61.64 41.85 63.6 43.7 63.96 45.3Q64.84 46.02 64.89 47.51Q64.58 50.19 62.42 52.2Q61.33 53.28 60.72 53.64L59.12 55.03L57.83 54.62L56.85 53.85L55.98 54.42L54.53 52.92Q56.44 52.1 56.95 50.6Q55.82 49.06 55.46 47.51Z","part":"M54.89 47.51C54.02 44.37 56.03 41.74 59.07 41.54C61.85 41.38 64.22 43.13 64.63 45.09Q65.4 45.97 65.56 47.67Q65.09 50.45 62.93 52.51Q61.69 53.69 61.13 54.16L59.22 55.75L57.42 55.39L56.44 54.67L55.77 55.24L53.86 52.66Q55.92 51.27 56.39 50.5Q55.46 49.06 54.89 47.51Z"},"eyes":[{"color":"#f4bfaa","ink":"#573047","width":0.56,"cover":"M44.54 39.32Q45.98 38.19 47.63 38.65Q49.23 38.81 50.26 39.68Q49.64 40.92 47.89 41.38Q45.98 41.43 45 40.4Z","lash":"M44.95 39.78Q46.81 40.71 49.48 39.84"},{"color":"#f3c4ae","ink":"#563149","width":0.55,"cover":"M52.42 39.06Q52.47 37.78 53.76 37.26Q54.69 36.85 55.2 37.31Q55.05 39.06 53.86 39.89Q52.83 40.09 52.42 39.06Z","lash":"M52.78 38.96Q53.66 39.42 54.74 38.03"}],"pearl":{"x":59.68,"y":46.43,"r":4.12},"url":CourtMedia[0]};
function picture(k,serial){
if(!packed)return '';
const {url,frame,tail,hold,eyes,pearl}=packed;
const at=(layer)=>layer.origin.join('px ')+'px';
const use=(clip)=>'<use href="#'+k+'sprite" clip-path="url(#'+k+clip+')" />';
const numerals=['M.7 .2Q0 .35 0 1.5T.7 2.8Q1.4 2.68 1.4 1.5T.7 .2Z','M.26 .75L.82 .23V2.8M.31 2.8H1.32','M.07 .74Q.3 .15 .8 .23Q1.5 .33 1.35 1Q1.28 1.42 .15 2.75H1.42','M.12 .43Q.48 .12 .89 .23Q1.61 .46 1.16 1.13L.68 1.46Q1.47 1.42 1.39 2.12Q1.25 3 .12 2.6','M1.09 .22L.11 1.94H1.47M1.09 1.2V2.8','M1.37 .24H.24L.15 1.46Q1.45 .94 1.42 2.08Q1.36 3 .1 2.61','M1.25 .29Q.23 .29 .09 1.71Q-.02 2.8 .77 2.8Q1.46 2.76 1.41 2.03Q1.35 1.18 .18 1.7','M.06 .24H1.42L.49 2.8','M.74 .22Q.02 .19 .12 .8Q.2 1.13 .74 1.42Q1.55 1.74 1.42 2.33Q1.31 2.85 .7 2.8Q-.04 2.77 .05 2.16Q.16 1.73 .74 1.42Q1.29 1.17 1.38 .74Q1.46 .2 .74 .22Z','M.19 2.72Q1.23 2.69 1.38 1.28Q1.48 .19 .68 .22Q-.06 .27 .03 1Q.13 1.83 1.31 1.32'];
const ink=serial&&/^(0[1-9]|10)$/.test(serial)?'<path class="lqc-etch" d="'+numerals[Number(serial[0])]+'"/><path class="lqc-etch" transform="translate(2.03 -.08)" d="'+numerals[Number(serial[1])]+'"/>':'';
const kf=k+'lens';
const crisp='<g transform="translate('+pearl.x+' '+pearl.y+') scale('+(pearl.r/2.3)+')"><defs><clipPath id="'+kf+'"><circle r="2.14" cy=".04"/></clipPath><linearGradient id="'+kf+'g" x2="20%" y2="100%"><stop stop-color="#226878"/><stop offset=".62" stop-color="#225475"/><stop offset="1" stop-color="#575481"/></linearGradient></defs><g clip-path="url(#'+kf+')">'+(ink?'<text class="lqc-number" opacity="0">'+serial+'</text><g class="lqc-cut" transform="translate(-1.73 -1.25)" style="stroke:url(#'+kf+'g)">'+ink+'</g>':'')+'<path class="lqc-refract" d="M-2.6 .96Q-.44 -.73 2.75 -.78M-2.6 1.23Q-.53 -.22 2.75 -.4"/><path d="M-1.85 -.91Q-1.58 -1.57 -.76 -1.7" stroke="#dbfff3" stroke-opacity=".52" stroke-width=".15" fill="none"/></g></g>';
return '<defs><image id="'+k+'sprite" x="'+frame.x+'" y="'+frame.y+'" width="'+frame.w+'" height="'+frame.h+'" href="'+url+'" />'+
'<clipPath id="'+k+'clear"><path clip-rule="evenodd" d="M-4-4H104V104H-4Z '+tail.cut+' '+hold.cut+'" /></clipPath>'+
'<clipPath id="'+k+'tails"><path d="'+tail.part+'" /></clipPath>'+
'<clipPath id="'+k+'holds"><path d="'+hold.part+'" /></clipPath></defs>'+
'<g class="lqc-tail" data-queen-layer="tail" style="transform-origin:'+at(tail)+'">'+use('tails')+'</g>'+
use('clear')+
'<clipPath id="'+k+'armor"><path d="M45.2 49.7Q45.5 48.8 47.2 48.4Q49 48.1 50.8 49.4Q52.8 47.9 54.9 48.3Q56.1 48.9 55.8 50.8Q54.8 52.3 53.1 52.5L51.5 52.6Q49 54 46.7 52.9Q44.9 51.7 45.2 49.7Z"/></clipPath><g clip-path="url(#'+k+'armor)"><g class="lqc-armor" data-queen-layer="armor">'+use('clear')+'</g></g>'+
'<g class="lqc-hold" data-queen-layer="holding" style="transform-origin:'+at(hold)+'">'+use('holds')+'<g data-queen-layer="orb">'+crisp+'</g></g>'+
'<g class="lqc-lids" data-queen-layer="lids">'+eyes.map(e=>'<path fill="'+e.color+'" d="'+e.cover+'"/><path d="'+e.lash+'" fill="none" stroke="'+(e.ink||'#543255')+'" stroke-width="'+(e.width||.64)+'" stroke-linecap="round"/>').join('')+'</g>';
}
return {picture};
})();
const QueenEdition=(()=>{
const id='tide_queen_memento',limit=10,value=10000;
let artSeq=0;
const format=n=>Number.isInteger(n)&&n>=1&&n<=limit?String(n).padStart(2,'0'):'';
const is=it=>it?.id===id;
const tag=n=>'qc-memorial-'+String(n).padStart(2,'0');
const label=n=>format(n)?'编号 '+format(n):'';
const serialFor=it=>is(it)&&format(it.edition)&&it.uid===tag(it.edition)?format(it.edition):'';
function numberName(it){const n=label(it?.edition);return is(it)&&n?it.name+' · '+n:it?.name||'';}
function serialBadge(it){const n=is(it)?label(it.edition):'';return n?'<span class="qc-serial">'+n+'</span>':'';}
function make(serial){
 return {...LOOT_BY_ID[id],uid:serial?tag(serial):'qc-pending',edition:serial||null,
   revealed:!!serial,revealProgress:serial?1:0,exhibited:!!serial};
}
function forDisplay(n){return format(n)?make(n):null;}
function owned(){return forDisplay(CourtAccount.status().edition);}
let offerRun=null;
function offer(run){
 const profile=CourtAccount.status();
 if(profile.edition||!profile.remaining)return null;
 offerRun=run;return make(null);
}
function settle(run,items,success){
 const valid=success&&offerRun===run&&items.some(it=>is(it)&&it.uid==='qc-pending');
 offerRun=null;return !!valid;
}
function art(locked=false,editionSerial=''){
const serial=/^(?:0[1-9]|10)$/.test(editionSerial)?editionSerial:'';
const k='qcn'+(++artSeq);
const rim='M50 88C41 89 22 81 10 63C3 52 3 42 11 38C7 29 14 21 23 23C21 13 31 8 39 15C42 5 58 5 61 15C69 8 79 13 77 23C86 21 93 29 89 38C97 42 97 52 90 63C78 81 59 89 50 88Z';
const glass='M50 87C34 85 16 74 15 55C13 36 21 24 34 21Q50 14 66 21C79 24 87 36 85 55C84 74 66 85 50 87Z';
return `<svg viewBox="0 0 100 100" aria-hidden="true" data-art="queen-shell-relief" data-lq-state="idle"${locked?' style="filter:grayscale(1);opacity:.54"':''}>
   <defs>
    <linearGradient id="${k}red" x1=".15" y1="0" x2=".79" y2="1"><stop stop-color="#ec8179"/><stop offset=".23" stop-color="#b7495c"/><stop offset=".61" stop-color="#8a2448"/><stop offset="1" stop-color="#451d3b"/></linearGradient>
    <linearGradient id="${k}gold" x1=".13" y1="0" x2=".69" y2="1"><stop stop-color="#ffe7ae"/><stop offset=".31" stop-color="#d29b6b"/><stop offset=".7" stop-color="#814550"/><stop offset="1" stop-color="#f0c48b"/></linearGradient>
    <radialGradient id="${k}glass" cx=".42" cy=".28" r=".84"><stop stop-color="#7d648c"/><stop offset=".44" stop-color="#4e436f"/><stop offset=".79" stop-color="#232c58"/><stop offset="1" stop-color="#1b2448"/></radialGradient>
    <radialGradient id="${k}pearl" cx=".32" cy=".27" r=".79"><stop stop-color="#f8fff0"/><stop offset=".26" stop-color="#c9f9e4"/><stop offset=".59" stop-color="#77d0d7"/><stop offset="1" stop-color="#446692"/></radialGradient>
    <clipPath id="${k}rim"><path d="${rim}"/></clipPath><clipPath id="${k}cameo"><path d="${glass}"/></clipPath>
   </defs>
   <ellipse cx="50" cy="93" rx="38" ry="5.5" fill="#26203b" fill-opacity=".34"/>
   <path d="${rim}" transform="translate(0 3.2)" fill="#562038" stroke="#442640" stroke-width="2"/>
   <path d="${rim}" fill="url(#${k}red)" stroke="url(#${k}gold)" stroke-width="1.8"/>
   <g clip-path="url(#${k}rim)" fill="none" stroke-linecap="round">
    <path d="M50 88Q18 63 4 45M50 88Q22 63 14 31M50 88Q24 61 25 18M50 88Q35 52 39 11M50 88Q53 49 50 8M50 88Q65 52 61 11M50 88Q76 61 75 18M50 88Q78 63 86 31M50 88Q82 63 96 45" stroke="#4f2445" stroke-width="2.3" opacity=".48"/>
    <path d="M50 87Q20 64 6 48M50 87Q25 63 17 31M50 87Q28 61 29 18M50 87Q39 53 43 12M50 87Q56 49 54 10M50 87Q69 53 64 14M50 87Q79 62 78 24M50 87Q80 64 89 33M50 87Q83 66 94 50" stroke="#f6ab98" stroke-width="1.45" opacity=".63"/>
    <path d="M13 45q8 21 24 28m-26-39q3-6 11-5m6-9q4-4 10-1m5-5q7-5 14 0m8 6q7-1 10 4m5 8q5-2 9 5m1 9q-2 16-12 22" stroke="#ffe6b3" stroke-width=".82" opacity=".65"/>
   </g>
   <path d="${glass}" transform="translate(0 1.3)" fill="#451e38" stroke="#63223b" stroke-width="2.3"/>
   <path d="${glass}" fill="url(#${k}glass)" stroke="url(#${k}gold)" stroke-width="1.6"/>
   <g clip-path="url(#${k}cameo)">
    <path d="M16 65V47Q19 29 34 26M83 64V47Q81 30 67 26M21 68V52Q23 40 29 37M78 69V53Q76 40 71 37" fill="none" stroke="#9babd7" stroke-opacity=".37" stroke-width="1.02"/>
    <path d="M17 73Q35 65 77 65M25 77Q45 70 76 69M36 81Q56 76 72 75" fill="none" stroke="#94bcbf" stroke-opacity=".29" stroke-width=".72"/>
    <path d="M22 45Q38 16 67 23L59 26Q36 29 23 49Z" fill="#d6c7f1" opacity=".13"/>
    <g fill="#bdf6f0" opacity=".55"><circle cx="26.1" cy="38" r="1.22"/><circle cx="29.5" cy="31.7" r=".8"/><circle cx="77.2" cy="57.4" r="1.29"/><circle cx="73.5" cy="63.1" r=".63"/><circle cx="24.5" cy="63.2" r="1.1"/></g>
    ${QueenCel.picture(k,serial)}
   </g>
   <path d="M13 60Q22 76 42 81M87 60Q77 76 58 81" fill="none" stroke="#fbc298" stroke-width="1.05" opacity=".65" stroke-linecap="round"/>
   <path d="M34 82Q50 86 66 82L69 88Q70 91 65 92Q50 96 35 92Q30 91 31 88Z" fill="#792744" stroke="url(#${k}gold)" stroke-width="1.22"/>
   <path d="M36 87Q43 90 50 87Q57 84 64 88M38 90Q45 92 51 90Q57 88 62 90" fill="none" stroke="#efbf91" stroke-width=".72" stroke-linecap="round"/>
   <path d="M50 83l2.3 2.1L50 87l-2.3-1.9Z" fill="#aeece0"/>
  </svg>`;
}
function picture(it,mode){
const locked=mode==='locked',preview=['inspect','showcase'].includes(mode);
const num=serialFor(it),n=num?'编号 '+num:'',caption=n?' · '+n:'',inside=art(locked,num);
if(preview)return '<button type="button" class="loot-pic pic-'+mode+' qc-edition" aria-label="放大查看潮冠留影'+caption+'" onclick="App.inspectArt(\''+id+'\','+value+','+(n?it.edition:0)+')">'+inside+'</button>';
return '<span class="loot-pic pic-'+mode+' qc-edition" role="img" aria-label="'+(locked?'未发现':'潮冠留影'+caption)+'">'+inside+'</span>';
}
const motions=new WeakMap();
const acting=root=>root?.querySelector?.('[data-art="queen-shell-relief"]');
function stopMotion(root){
const el=acting(root);if(!el)return;
const token=motions.get(el);if(token)clearTimeout(token);
motions.delete(el);el.dataset.lqState='idle';
}
function replay(root,run=true){
const el=acting(root);if(!el)return;
stopMotion(root);
if(document.body.classList.contains('perf-low')||matchMedia('(prefers-reduced-motion: reduce)').matches){
el.dataset.lqState='still';return;
}
if(!run||document.hidden)return;
el.getBoundingClientRect();el.dataset.lqState='playing';
const timer=setTimeout(()=>{if(motions.get(el)===timer){motions.delete(el);el.dataset.lqState='idle';}},3420);
motions.set(el,timer);
}

return {id,limit,value,is,format,label,numberName,serialBadge,serialFor,offer,settle,art,picture,replay,stopMotion,owned,forDisplay};
})();
const CourtAdornment=(()=>{
const queen='dusk_tide_echo',corn='corn_charm',id='court_dusk_echo_proof',name='暮潮回响';
const effect='每局一次，护盾被打破并溢伤时，抵消 40% 溢伤，最多 30 点。';
let artSeq=0,press=null;
const is=it=>it?.id===id;
const read=()=>({queen:CourtAccount.status().charm===true});
function apply(s,worn){
 const real=worn===queen&&read().queen||worn===corn&&s.cornCharmOwned===true?worn:null;
 s.equipped={...s.equipped,accessoryId:real,cornCharm:real===corn};return s;
}
function make(s,e,remote,chest){
if(!CourtRewards.full(s,remote)||!s?.mapDef?.deepTide||!s.bossKilled||e?.typeId!=='tide_queen'||e.hp>0||chest?.courtVault!=='tide_queen'||!s.raidSeed||s.adornmentProof||read()?.queen)return null;
const proof={id,name,icon:'◈',rarity:'epic',value:0,uid:'dusk-charm_'+e.id,revealed:false,revealProgress:0};
s.adornmentProof=proof;return proof;
}
function settle(s,items,success){
const proof=s.adornmentProof;s.adornmentProof=null;
if(!success||!CourtRewards.full(s)||!s.mapDef.deepTide||!s.bossKilled||!proof||!items.includes(proof)||read()?.queen)return false;
return true;
}
function raidSlot(cfg){
if('accessoryId' in cfg){
if(cfg.accessoryId===queen&&read()?.queen)return queen;
return cfg.accessoryId===corn&&cfg.cornCharm===true?corn:null;
}
return cfg.cornCharm===true?corn:null;
}
function buffer(s,broke,hpDamage){
if(s.accessoryId!==queen||s.adornmentSpent||!broke||hpDamage<=0)return 0;
const prevented=Math.min(30,Math.round(hpDamage*.4));
if(prevented>0)s.adornmentSpent=true;
return prevented;
}
function picture(mode='thumb'){
const k='qd'+(++artSeq);
return '<span class="loot-pic dusk-charm pic-'+mode+'" role="img" aria-label="'+name+'"><svg viewBox="0 0 88 88" aria-hidden="true"><defs><linearGradient id="'+k+'g" x2=".85" y2="1"><stop stop-color="#fff2b8"/><stop offset=".5" stop-color="#a56e62"/><stop offset="1" stop-color="#ffc88d"/></linearGradient><radialGradient id="'+k+'p" cx=".32" cy=".26" r=".85"><stop stop-color="#f4ffef"/><stop offset=".34" stop-color="#9af1da"/><stop offset=".65" stop-color="#549aab"/><stop offset="1" stop-color="#464779"/></radialGradient></defs><rect width="88" height="88" rx="16" fill="#252544"/><circle cx="44" cy="42" r="34" fill="#333755" stroke="#85739b" stroke-width="1"/><circle cx="45" cy="13" r="5" fill="none" stroke="url(#'+k+'g)" stroke-width="3.5"/><path d="M35 18Q32 37 48 46Q58 51 73 38Q72 60 59 71Q47 77 33 70Q18 62 17 46Q16 29 35 18Z" fill="url(#'+k+'g)" stroke="#ffe1ac" stroke-width="1.2"/><path d="M30 27Q27 45 42 52Q53 59 67 49Q63 63 52 68Q34 73 24 55Q20 42 30 27Z" fill="#403759" stroke="#7c5d80" stroke-width="1.2"/><path d="M28 51Q38 58 48 56M32 59Q42 64 55 60" fill="none" stroke="#a6d8d3" stroke-width="1.7" stroke-linecap="round"/><path d="M51 19Q55 30 65 36Q59 43 51 47Q41 41 36 33Q44 29 51 19Z" fill="url(#'+k+'p)" stroke="#e1fff1" stroke-width="1.6"/><path d="M51 24l3 8 6 4-9 6-9-7 7-4Z" fill="#f0fff4" fill-opacity=".24"/><path d="M18 26l2 5 5 2-5 2-2 5-2-5-5-2 5-2ZM69 19l1.4 3.6L74 24l-3.6 1.4L69 29l-1.4-3.6L64 24l3.6-1.4Z" fill="#fff0ba"/><path d="M44 72v5l4 4 4-4v-5" fill="url(#'+k+'p)" stroke="#dfcaa6" stroke-width="1"/></svg></span>';
}
function endHold(e){
if(!press||e&&(press.el!==e.currentTarget||press.id!==e.pointerId))return;
clearTimeout(press.timer);press.el.classList.remove('hold-armed');press=null;
}
function beginHold(e,uid){
if(e.button!==0||!e.isPrimary||!RaidEngine.isRunning())return;
e.preventDefault();endHold();
const el=e.currentTarget;el.setPointerCapture(e.pointerId);el.classList.add('hold-armed');
const id=e.pointerId,x=e.clientX,y=e.clientY;
press={el,id,x,y,timer:setTimeout(()=>{const ready=press?.el===el&&press.id===id&&el.isConnected;endHold();if(ready)RaidEngine.dropItem(uid,false,true)},600)};
}
function moveHold(e){if(press&&press.id===e.pointerId&&Math.hypot(press.x-e.clientX,press.y-e.clientY)>15)endHold(e);}
function keyDrop(e,uid){if(!e.detail&&RaidEngine.isRunning()&&window.confirm('丢弃尚未登记的暮潮回响？'))RaidEngine.dropItem(uid,false,true);}
return {queen,corn,id,name,effect,is,apply,make,settle,raidSlot,buffer,picture,beginHold,moveHold,endHold,keyDrop};
})();
const CourtRewards=(()=>{
const guardIds=new Set(['tide_shark','tide_lion','tide_clam','tide_eel']);
const epicFactor=1.75;
function status(){const p=CourtAccount.status();return {red:!!p.red,memorial:!!p.edition||p.remaining===0};}
function full(state,remote=false){
 return state?.mapDef?.id==='deep_tide'&&!state.mapDef.online&&!state.online&&!state.arena&&!remote;
}
function bump(w){
 const add=Math.min(w.common, w.epic*(epicFactor-1));
 w.common-=add;w.epic+=add;return w;
}
function weights(base,tier,d,monster){
 const boost=Math.max(-.5,tier+(d.tierBoost||0)),r=d.rarityMult||1;
 const w={
 common:Math.max(12,base.common-boost*4.5),
 uncommon:Math.max(10,base.uncommon-boost*1.4),
 rare:Math.max(6,base.rare+boost*2.5),
 epic:Math.max(1.8,(base.epic+boost*1.9)*(.88+.12*r)),
 legend:Math.max(.22,(base.legend+boost*.72)*r)*.65,
 mythic:Math.max(.03,(base.mythic+boost*.16)*r)*.45
 };
 if(monster){w.legend*=.60;w.mythic*=.45;}
 return w;
}
return Object.freeze({guardIds,epicFactor,weights,bump,full,status});
})();

const {CourtStrike,CourtGuardEight,QueenRaidEight,CourtVisuals}=(()=>{
const scene={};let softwareOnly=false,limited=false,lag=0;const software=new WeakMap();const stages=new WeakMap();let dirty=false;
const collection={};
const PI=Math.PI,TAU=2*PI,{sin,cos,abs,min,max,sqrt}=Math;
const sat=x=>max(0,min(1,x)),ease=x=>(x=sat(x),x*x*(3-2*x)),mix=(a,b,t)=>a+(b-a)*t;
function disk(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function ellipse(c,x,y,w,h,col,rot=0){c.beginPath();c.ellipse(x,y,w,h,rot,0,TAU);c.fillStyle=col;c.fill()}
function path(c,d,col,width=0){let p=typeof d=='string'?new Path2D(d):d;if(width){c.lineWidth=width;c.strokeStyle=col;c.stroke(p)}else{c.fillStyle=col;c.fill(p)}}
function gradient(c,x,y,u,v,...cols){let g=c.createLinearGradient(x,y,u,v);cols.forEach((color,i)=>g.addColorStop(i/(cols.length-1),color));return g}
function glow(c,x,y,r,col,a=1){if(r<=0||a<=0)return;let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');let alpha=c.globalAlpha;c.globalAlpha*=sat(a);disk(c,x,y,r,g);c.globalAlpha=alpha}
const sparkle=new Path2D('M0 -1Q.08 -.14 .73 0Q.09 .09 0 1Q-.1 .08 -.73 0Q-.1 -.13 0 -1Z');
function star(c,x,y,r,col,angle=0){if(r<=0)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);path(c,sparkle,col);c.restore()}
function arc(c,x,y,r,a,b,col,w=1){c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
const Choreo=(()=>{
// Local cel coordinates. The original sheets use different framing for wind-up, lateral and rear attacks.
const pearls=[[220,100],[215,100],[206.5,98.5],[205,96],[104,96],[109,96],[111,97],[104,100],
 [194,111],[259,100],[205,160],[205,102],[263,85],[203,146],[201,104],[201,104],[205,104],[205,104]];
const crest=[[164,44],[164,44],[162,42],[161,42],[161,42],[155,43],[155,43],[154,45],
 [159,46],[159,47],[158,46],[154,40],[143,45],[153,40],[166,48],[166,48],[162,46],[162,46]];
const eyes=[
 [[156.3,83.6,6.65,3.95,1],[181,83.6,6.65,3.95,-1]],
 [[162.2,83.6,7.25,4,1],[182.7,83.6,3.85,3.9,-1]],
 [[169.7,80.8,5.7,3.9,1]],[],[],[],
 [[147.4,80.2,5.55,3.9,-1]],[[154.5,83.5,7,4,-1],[134.5,83.6,3.8,3.7,1]],
 [[159.5,88.1,7.55,4,1],[180.2,87.6,3.7,4,-1]],
 [[160,89.3,7.65,4.3,1],[180.7,88.4,3.85,4,-1]],
 [[158.5,87,7.55,4.1,1],[179.5,87,3.75,4,-1]],[],[],[],
 [[171.6,82.3,6.4,3.9,1],[187.5,82.3,2.6,3.6,-1]],[[171.6,82.3,6.4,3.9,1],[187.5,82.3,2.6,3.6,-1]],[],[]
];
const guardEyes={
 shark:[[115,83,5,3,1],[129,83,4,3,-1]],lion:[[122,76.7,4.15,2.9,1],[137,76.7,4,2.9,-1]],
 clam:[[111,72,6,3.65,1],[131.6,72,6,3.6,-1]],eel:[[108.4,65,5.65,3.4,1],[126,65,4.9,3.25,-1]]};
const palm={
 shark:[[81,102],[79,102],[106,103],[161,103],[157,105],[158,105],[111,106],[63,106],[58,116],[194,131],[167,167],[64,110],[195,120],[168,164],[145,58],[147,60]],
 lion:[[170,70],[171,78],[173,78],[169,79],[63,77],[71,79],[63,80],[60,84],[94,90],[183,69],[153,112],[149,83],[178,70],[155,103],[172,96],[166,104]],
 clam:[[177,85],[178,86],[165,89],[163,87],[57,88],[64,87],[73,90],[64,92],[151,117],[180,86],[171,86],[160,98],[180,76],[166,85],[144,128],[148,118]],
 eel:[[117,111],[149,106],[162,103],[161,104],[76,102],[68,103],[73,105],[75,107],[139,112],[171,110],[150,128],[152,100],[170,95],[161,118],[149,119],[159,113]]
};
const smooth=(a,b,x)=>ease((x-a)/(b-a)),clamp=(x,a,b)=>min(b,max(a,x));
function make(tag,i,slot,t,r,asset){
 const queen=tag==='queen',idx=slot<0?i:slot+8,z=queen?320:234;
 const orb=queen?pearls[idx]:palm[tag][idx],back=slot<0?i>=3&&i<=5:queen?slot>=8||slot>=3&&slot<6:slot===7||slot>=3&&slot<6;
 const side=slot>=0?1:i>=4?-1:1;
 const phase=queen?scene.ph:0,amp=queen?scene.special:min(.86,.64*r.p+.20*r.fire);
 return {t,tag,i,idx,slot,r,z,orb,back,side,phase,amp,queen,asset,focus:scene.focus};
}
// Project a point using the same two triangles as the body. This keeps small drawn details on moving joints.
function at(m,x,y,z){
 if(!m)return [x,y];
 const u=sat(x/z)*36,v=sat(y/z)*40,l=min(35,u|0),k=min(39,v|0);
 let a=u-l,b=v-k,j=(k*37+l)*2,o=2;
 if(a+b>1){j+=76;o=-2;a=1-a;b=1-b}
 const d=m.dp;
 return [(d[j]*(1-a-b)+d[j+o]*a+d[j+o*37]*b)*z,(d[j+1]*(1-a-b)+d[j+o+1]*a+d[j+o*37+1]*b)*z];
}
// Articulated distal joints, all angles in radians. No facial or torso size animation.
function bind(m,p){
 const {t,r,slot,tag,side:s,amp,i,phase,orb,z}=p;
 const d=m.dp,V=m.uv,a=r.a,run=r.m;
 d.set(V);
 if(slot>=0)return;
 const wave=sin(a-1.12),follow=sin(a-.52),cross=sin(t*1.61-.19);
 const hinge=(cx,cy,angle)=>[cx,cy,cos(angle)-1,sin(angle)];
 const bones=[];
 const spin=(x,y,b,w)=>{
   const u=x-b[0],v=y-b[1];return [w*(u*b[2]-v*b[3]),w*(u*b[3]+v*b[2])]
 };
 if(tag==='queen'){
  const phone=s*min(1,phase);
  // Source fish tail curves towards the long side of the hair. Its root is below the gold belt.
  bones.push(hinge(.50,.567,s*(.054+.036*run+.007*phase)*sin(a-.1)),
             hinge(.505+.035*s,.685,s*(.083+.039*run+.014*phase)*sin(a-1.22)),
             hinge(.505,.786,s*((.119+.072*run+.021*phase)*sin(a-2.22)-r.finTurn*.018+r.hit*.053)),
             hinge(.50-.073*s,.811,.076*s*sin(a-2.94)));
  bones.push(hinge(.5-.028*s,.218,-s*(.034*cross+.014*phase+.026*run+.038*r.spin)),
             hinge(.5-.092*s,.318,-s*(.073*sin(t*1.57-.98)+.020*phase+.029*r.spin-.036*r.hit)));
  const elbow=orb[0]/z-s*.04;
  bones.push(hinge(elbow,orb[1]/z+.121,-s*(.041*sin(a-.82)+.075*amp+.085*r.hand)),
             hinge(.50-s*.088,.42,s*(.052*sin(a-1.56)+.057*amp-.044*r.hand)));
 }else if(tag==='shark'){
  const left=orb[0]<117?-1:1;
  bones.push(hinge(orb[0]/z,.53,left*(.019*wave+.026*run+.048*amp)),
             hinge(.5,.69,.056*follow));
 }else if(tag==='lion'){
  bones.push(hinge(.5,.371,-s*(.026*sin(a-.35)+.063*amp)),hinge(.5,.528,s*(.044*wave+.024*run)));
 }else if(tag==='clam'){
  bones.push(hinge(.5,.722,.011*sin(a)+.026*amp),hinge(orb[0]/z-.062*s,orb[1]/z+.105,-s*(.047*wave+.09*amp)));
 }else{
  bones.push(hinge(.5,.60,s*(.08+.033*run)*sin(a)),
             hinge(.452,.73,s*(.101+.031*run)*sin(a-1.34)),
             hinge(.524,.804,-s*(.062*sin(a-2.68)+amp*.041)));
 }
 for(let j=0;j<V.length;j+=2){
  const x=V[j],y=V[j+1],u=x-.5,F=s*u,B=-F;
  let ax=0,ay=0;
  function add(n,w){if(w<=0)return;const [X,Y]=spin(x+ax,y+ay,bones[n],w);ax+=X;ay+=Y}
  if(tag==='queen'){
   if(y>.57){
    add(0,smooth(.57,.666,y));add(1,smooth(.668,.78,y));add(2,smooth(.69,.806,y));
    add(3,smooth(.70,.8,y)*smooth(.025,.161,B));
    const end=smooth(.66,.92,y);ax+=r.trailX*.015*end;ay+=r.trailY*.009*end;
 ax+=end*(r.fin*.010+s*r.hit*.007+r.spin*.008);
 ay+=end*end*(.008*r.fin-.009*r.event);
   }
   const safe=smooth(.102,.18,B)*smooth(.155,.264,y)*(1-smooth(.365,.485,y));
   add(4,safe);add(5,smooth(.286,.414,y)*safe);
   ax+=s*safe*(.0062*sin(t*1.91-7*y)-.004*run);
   ay+=safe*(.004*cos(t*1.67-5*y)-.008*phase);
 const tips=safe*smooth(.224,.424,y);
 ax+=tips*(s*.0085*sin(a*.92-9*y)-.008*r.spin-.005*r.fin);
 ay+=tips*(.006*cos(a*1.1-7*y)-.003*r.event);
   const palm=smooth(.112,.14,F)*(1-smooth(.436,.49,y))*smooth(.21,.26,y);
   add(6,palm);
 // Translate wrist and pearl as a pair to protect the grip.
 ay-=palm*(.011*r.hand+.0035*sin(a-.62));
   const wrist=smooth(.092,.175,B)*smooth(.404,.514,y)*(1-smooth(.563,.61,y));add(7,wrist);
  }else if(tag==='shark'){
   const left=orb[0]<117?-1:1;
   const lever=smooth(.063,.16,left*u)*smooth(.337,.432,y);
   add(0,lever);
   const tip=smooth(.09,.216,-left*u)*smooth(.56,.70,y);
   add(1,tip);
  }else if(tag==='lion'){
   const fan=smooth(.09,.22,B)*(1-smooth(.499,.645,y));
   add(0,fan);
   ax-=s*fan*(.016*amp+.005*sin(2.35*t-10*y));
   ay+=fan*(.006*sin(2*t-8.5*y)-.011*amp);
   const silk=smooth(.608,.81,y)*smooth(.04,.183,abs(u));
   add(1,silk);ax+=silk*.009*sin(2.26*t-12*y);
  }else if(tag==='clam'){
   const edge=smooth(.56,.657,y)*(1-smooth(.758,.891,y));
   ay+=edge*(.006*sin(a-.72)+.018*amp);
   ax+=edge*u*(.014*sin(a)+.039*amp);
   add(1,smooth(.145,.221,F)*(1-smooth(.48,.55,y))*smooth(.23,.31,y));
  }else{
   add(0,smooth(.599,.72,y));add(1,smooth(.706,.85,y));add(2,smooth(.72,.867,y));
   const tip=smooth(.087,.205,abs(u))*smooth(.302,.391,y)*(1-smooth(.53,.625,y));
   ax+=Math.sign(u)*tip*(.011*sin(a-10*y)+amp*.023);
   ay+=tip*(.011*cos(a-10*y)-.015*amp);
  }
  d[j]+=ax;d[j+1]+=ay;
 }
 // Weight limit is global, so a strongly bent fin will not pull an adjacent vertex back on its own.
 let strength=1;
 for(let j=0;j<m.inds.length;j+=3){
  const u=m.inds[j]*2,v=m.inds[j+1]*2,w=m.inds[j+2]*2;
  const diffX=36*Math.hypot((d[v]-d[u])-(V[v]-V[u]),(d[v+1]-d[u+1])-(V[v+1]-V[u+1]));
  const diffY=40*Math.hypot((d[w]-d[u])-(V[w]-V[u]),(d[w+1]-d[u+1])-(V[w+1]-V[u+1]));
  strength=min(strength,.46/max(.001,diffX,diffY));
 }
 if(strength<1)for(let j=0;j<V.length;j++)d[j]=mix(V[j],d[j],strength);
}
// Keep the native image sampling where no joint is active. The taper ends well inside the opaque silhouette.
function preserve(c,p,L,Y,h){
 const {tag,asset:A,i}=p;
 if(!A.native){
  const n=A.detail.width;
  const [l,r,b]=({queen:[.402,.597,.516],shark:[.436,.603,.495],eel:[.412,.584,.506],clam:[.412,.609,.49],lion:[.432,.607,.49]})[tag];
  const x=Math.floor(l*n),w=Math.ceil((r-l)*n),height=Math.ceil(b*n);
  const cv=document.createElement('canvas');cv.width=w;cv.height=height;
  const g=cv.getContext('2d',{willReadFrequently:true}),mask=g.createLinearGradient(0,0,w,0),end=g.createLinearGradient(0,0,0,height);
  mask.addColorStop(0,'transparent');mask.addColorStop(.13,'black');mask.addColorStop(.87,'black');mask.addColorStop(1,'transparent');
  end.addColorStop(.84,'black');end.addColorStop(1,'transparent');
  g.drawImage(A.detail,-x,0);g.globalCompositeOperation='destination-in';
  g.fillStyle=mask;g.fillRect(0,0,w,height);g.fillStyle=end;g.fillRect(0,0,w,height);
  A.native={cv,x:x/n,w:w/n,height:height/n};
 }
 const tile=A.native;
 c.drawImage(tile.cv,L+tile.x*h,Y,h*tile.w,h*tile.height);
}
// These are small eyelid cels in the source palette. At rest the eye is always the original illustration.
let eyeSampler;
function eyePixels(source,x,y,w,h){
 if(source.getContext)return source.getContext('2d').getImageData(x,y,w,h).data;
 // Read only the eyelid crop. Leave the unmodified sprite on the fast image path.
 if(!eyeSampler){
   const cv=document.createElement('canvas');cv.width=80;cv.height=60;
   eyeSampler=cv.getContext('2d',{willReadFrequently:true});
 }
 eyeSampler.clearRect(0,0,w,h);
 eyeSampler.drawImage(source,x,y,w,h,0,0,w,h);
 return eyeSampler.getImageData(0,0,w,h).data;
}
function expression(c,p,map){
 const {queen,idx,tag,focus,t,phase,asset,slot,z}=p;
 if(slot>=0)return;
 const set=queen?eyes[idx]:idx===0?guardEyes[tag]:null;
 if(!set?.length)return;
 const clock=(t+.32+(queen?0:(p.r.idle*1.29)%5.97))%6.73;
 let close=max(smooth(2.41,2.506,clock)*smooth(2.631,2.526,clock),smooth(6.11,6.18,clock)*smooth(6.319,6.207,clock),queen?max(focus,p.r.rest?.66:0,p.r.event<0?-.76*p.r.event:0):0);
 const light=queen?smooth(.62,2,phase)*(1-close):0;
 if(close<.025&&light<.012)return;
 // The far eye is narrower in 3/4 view. Never draw over the nose bridge or the hair.
 for(let [U,V,rx,ry,d] of set){
  const [X,Y]=map(U,V);
  c.save();c.translate(X,Y);c.scale(d,1);
  const far=rx<4.4&&queen;
  if(light>0){
    // Only transfer hue to painted turquoise pixels. Iris outline, eyelash and whites are untouched.
    if(!asset.iris)asset.iris=new Map();
    if(!asset.iris.has(U)){
     const n=asset.detail.width,chip=document.createElement('canvas');chip.width=chip.height=60;
     const g=chip.getContext('2d',{willReadFrequently:true}),img=g.createImageData(60,60);
     const x0=Math.round(U*n/z)-30,y0=Math.round(V*n/z)-30;
     const patch=eyePixels(asset.detail,x0,y0,60,60);
     for(let j=0;j<60;j++)for(let i=0;i<60;i++){
      const q=(j*60+i)*4,a=q,src=patch;
      const u=src[a],v=src[a+1],b=src[a+2];
      if(Math.abs(i-30)*z/n>rx||Math.abs(j-30)*z/n>ry+.4)continue;
      const w=smooth(3,27,min(v,b)-u)*smooth(33,92,v);
      img.data[q]=min(255,v*1.23+37);img.data[q+1]=v*.891+18;img.data[q+2]=u*.77+13;img.data[q+3]=255*w;
     }
     g.putImageData(img,0,0);
     asset.iris.set(U,{chip,x:x0*z/n-U,y:y0*z/n-V,w:60*z/n});
    }
    const s=asset.iris.get(U);c.save();c.scale(d,1);c.globalAlpha=light;c.drawImage(s.chip,s.x,s.y,s.w,s.w);c.restore();
  }
  if(close>.025){
    // Small feathered patch at source resolution so lid edges have the same softness as the surrounding face.
    // All coordinates point inwards, starting from the outer corner of the eye.
    const lvl=Math.max(1,Math.round(close*14)),cache=asset.covers??=new Map(),id=U+':'+lvl;
    let tile=cache.get(id);
    if(!tile){
     const q=lvl/14,n=asset.detail.width,tileW=80,tileH=54,x0=Math.round(U*n/z)-40,y0=Math.round(V*n/z)-27;
     const src=eyePixels(asset.detail,x0,y0,tileW,tileH);
     const patch=document.createElement('canvas');patch.width=tileW;patch.height=tileH;
     const g=patch.getContext('2d',{willReadFrequently:true}),img=g.createImageData(tileW,tileH);
     const tone={
       queen:[[212,132,119],[255,196,163],[255,205,173],[71,28,44]],
       shark:[[166,152,195],[210,195,232],[221,205,241],[47,32,70]],
       lion:[[216,130,91],[253,193,161],[255,198,169],[75,27,29]],
       clam:[[175,87,50],[226,141,76],[239,155,85],[59,21,20]],
       eel:[[175,140,203],[226,195,237],[234,204,247],[39,19,58]]
     }[tag];
     // The mask is zero outside |u| < 1.85, |v| < 3. Include a pixel for antialiasing.
     const dx=Math.ceil(rx*n/z*1.85)+1,dy=Math.ceil(ry*n/z*3)+1;
     const cx=U*n/z-x0,cy=V*n/z-y0;
     const left=Math.max(0,Math.floor(cx-dx)),right=Math.min(tileW,Math.ceil(cx+dx));
     const top=Math.max(0,Math.floor(cy-dy)),bottom=Math.min(tileH,Math.ceil(cy+dy));
     for(let j=top;j<bottom;j++)for(let k=left;k<right;k++){
       const pos=(j*tileW+k)*4;
       let rgb=[0,0,0],alpha=0;
       for(let a=0;a<2;a++)for(let b=0;b<2;b++){
        const u=((x0+k+(a+.5)/2)*z/n-U)/rx*d,v=((y0+j+(b+.5)/2)*z/n-V)/ry;
        const f=(u+.085)/1.18,outline=abs(f);
        // Almond shape with extra room below the painted lid. Preserve the brow, the bridge and the outer lashes.
        const g1=v-.386*u+.123*u*u;
        const radius=Math.hypot(f,g1/1.05);
        const R=src[pos],G=src[pos+1],B=src[pos+2];
        const rim=tag==='queen'?smooth(9,37,B-G)*smooth(-1,27,R-G):
                  tag==='lion'?smooth(52,122,R-G)*smooth(129,72,G):0;
        const outside=smooth(.64,1.16,-u)*smooth(.02,.73,-v);
        const tint=(tag==='queen'||tag==='clam'||tag==='lion')?smooth(0,20,Math.max(B,G)-R):0;
        const dist=Math.hypot(f,g1/(g1>0?1.18:1.02));
        const body=max(1-smooth(.84,1.36,dist),tint*(1-smooth(1.14,1.53,dist)))*(1-smooth(1.02,1.49,outline));
        const edge=body*(1-.75*rim*smooth(.86,1.3,radius))*(1-.54*outside);
        if(edge<.001)continue;
        const upper=-.86+.42*u+.19*u*u,shut=.565+.106*u-.44*u*u;
        const yt=mix(upper,shut,q);
        const wing=1-smooth(.67,1.1,abs(u+.07));
        const ink=(1-smooth(.048,.315,abs(v-yt)/(.39+.71*wing)))*smooth(-1.25,-.94,u)*smooth(1.09,.75,u);
        const skin=max(smooth(yt+.26,yt-.04,v),smooth(.61,.96,q));
        const mask=edge*max(skin,ink)*smooth(.015,.24,q);
        const shadow=.72*smooth(-.07,-1.24,g1)+.24*smooth(.51,1.14,-u);
        for(let h=0;h<3;h++){
         const base=mix(mix(tone[1][h],tone[2][h],smooth(.06,1.13,v)),tone[0][h],shadow);
         rgb[h]+=mix(base,tone[3][h],ink)*mask;
        }
        alpha+=mask;
       }
       if(alpha<.001)continue;
       for(let h=0;h<3;h++)img.data[pos+h]=rgb[h]/alpha;
       img.data[pos+3]=255*alpha/4;
     }
     g.putImageData(img,0,0);
     tile={patch,x:x0*z/n-U,y:y0*z/n-V,w:tileW*z/n,h:tileH*z/n};cache.set(id,tile);
    }
    c.save();c.scale(d,1);c.drawImage(tile.patch,tile.x,tile.y,tile.w,tile.h);c.restore();
  }
  c.restore()
 }
}
// The spines share a shoulder socket. The web is one continuous scalloped
// outline, with the long tips responding a little later than the base.
function wings(c,t,k,s,quiet){
 const beat=quiet?0:sin(t*2.6-.26),give=quiet?0:sin(t*2.6-1.32);
 const open=clamp(s,0,1),charge=sat(k);
 const low=limited||document.body.classList.contains('perf-low');
 for(let d=-1;d<=1;d+=2){
  c.save();c.scale(d,1);
  c.translate(4,6);c.rotate(.034*beat-.105*charge);
  const bend=(quiet?0:3.2*sin(t*2.6+d*.16))+2*charge;
  const crownY=-58-9*open+4.1*give-4*charge;
  const tip=115+6*open+bend,mid=111+bend*.8,foot=88+give*3;
  const fin=new Path2D();
  fin.moveTo(7,6);fin.bezierCurveTo(34,-18,76,-55,tip,crownY);
  fin.bezierCurveTo(tip-13,crownY+14,tip-21,-23,mid,-17+give);
  fin.quadraticCurveTo(mid-21,1,104-2*give,20+give);
  fin.quadraticCurveTo(foot-5,28,foot,49+give*2);
  fin.quadraticCurveTo(68,47,57,63+give*2);
  fin.bezierCurveTo(36,52,11,45,7,6);
  path(c,fin,gradient(c,34,-7,111,11,'#43265dda','#743a8dd9','#b34c95cc','#dc6994a1','#ffd990ca'));
  path(c,fin,'#381e55',3.25);path(c,fin,'#efa271',1.52);
  const points=[[tip,crownY],[mid,-17+give],[104-2*give,20+give],[foot,49+give*2],[57,63+give*2]];
  c.save();c.clip(fin);
  if(!low){
   const gleam=gradient(c,83,-64,72,47,'#ffe28a9e','#ff91891c','#b2caff10','#6452b688');
   c.fillStyle=gleam;c.fillRect(0,-90,145,176);
  }
  for(let i=0;i<points.length;i++){
   const [x,y]=points[i];
   const b=new Path2D();b.moveTo(9,10);b.quadraticCurveTo(55+5*give,14+(y-12)*.81,x,y);
   path(c,b,'#54244f',3);path(c,b,i===0?'#ffedae':'#ffb879',1.45);
   if(!low&&i<4){
    const [xx,yy]=points[i+1];
    c.beginPath();c.moveTo(28,15);c.quadraticCurveTo(53,(y+yy)*.31,xx*.48+x*.48,(y+yy)*.50);
    c.strokeStyle='#ffd7cd75';c.lineWidth=.86;c.stroke();
   }
  }
  c.restore();
  const rim=new Path2D();rim.moveTo(7,6);rim.bezierCurveTo(34,-18,76,-55,tip,crownY);
  path(c,rim,'#ffe4a2',1.9);
  for(let i=0;i<4;i++){
   const [x,y]=points[i],r=i===0?3.15:2.45;
   disk(c,x,y,r+1.1,'#522646');disk(c,x,y,r,'#ffb966');disk(c,x-.55,y-1,r*.64,'#fff9cc');
   if(!low){
    const a=.75+.25*cos(t*2.8-2*i);
    const X=x*.83+1,Y=y*.82+4;
    ellipse(c,X,Y,2.45,4.8,'#542558',i*.39+.56);
    ellipse(c,X,Y,1.46,3.45,'#86ede4',i*.39+.56);
    if(a>.88)star(c,x,y,(a-.88)*36,'#fff7be');
   }
  }
  c.restore();
 }
}
function jewel(c,x,y,phase,heat,turn,t){
 if(phase<=.06)return;
 c.save();c.translate(x,y);c.lineJoin='round';c.lineCap='round';
 c.globalAlpha*=sat(phase)*.94;
 const final=sat(phase-1);
 const shape='M0 -6 L5 -.5 0 4.8 -5 -.5Z';
 path(c,shape,'#542444',2.9);path(c,shape,'#ffce66',1.45);
 path(c,shape,final>.44?'#d23370':'#1698ac');path(c,'M-3 -.8 L-.4 -4.5 1.5 -1.8 -1 .6Z',final>.44?'#ffac9e':'#bffff0');
 if(final>0){
  c.globalAlpha*=final;
  const crack='M-10 1 L-5 -1 -3 1 -.8 -.3 .9 2.4 3 -.4 5.1 -.1 7 -2.7 10 -1.2';
  path(c,crack,'#4e1b44',2.1);path(c,crack,'#fff5c4',.85+.29*heat);
  glow(c,.5,.7,8+2*heat,'#ffd873',.18+.17*heat);
  star(c,2,-1.2,1.6+1.4*cos(t*2.2)+2*heat,'#fffbce',turn*.3);
 }
 c.restore();
}

function under(c,m,p,L,Y,h){
 const {t,phase,r,z,tag,queen,side:s,amp}=p;
 c.save();c.translate(L,Y);c.scale(h/z,h/z);
 const map=(x,y)=>at(m,x,y,z);
 if(queen&&phase>.28){
  c.save();c.translate(...map(160,127));const amount=smooth(.28,2,phase);c.globalAlpha*=min(1,amount*1.42);
  const profile=[1,.89,.58,.86,1,.86,.58,.89][p.i];// Fold the mantle toward the back during contact, freeing room for the fin.
  const sweep=scene.fold||0;
  c.scale(profile*(.62+.38*amount)*(1-.38*sweep),(.65+.35*amount)*(.94-.14*sweep));
  wings(c,r.motion?t:0,amp+r.p,amount,!r.motion);c.restore();
 }
 c.restore();
}
function over(c,m,p,L,Y,h){
 const {t,phase,tag,z,idx,orb,queen,back,side:s,amp,r}=p,map=(x,y)=>at(m,x,y,z);
 c.save();c.translate(L,Y);c.scale(h/z,h/z);c.lineJoin='round';c.lineCap='round';
 expression(c,p,map);
 if(queen){
   const [x,y]=map(...crest[idx]);
if(!back)jewel(c,x,y,phase,Math.max(r.fire,r.p),r.spin,t);
   const flicker=Math.pow(.5+.5*cos(t*2.15),5);
   star(c,x-.4,y-1.1,(2.1+phase)*flicker,'#fff6c3',.16);
   if(phase>.025){
     c.save();c.globalAlpha=sat(phase);
     glow(c,x,y-15,12,phase>1.5?'#fff397':'#64fffd',.41);
     star(c,x,y-24+1.3*sin(t*1.45),3.1+phase,'#ffefbb');c.restore();
   }
 }
 let [px,py]=map(...orb),rear=idx>=3&&idx<=5;
 const glowColor=queen?phase>1.5?'#ffde8e':'#aff9ff':({eel:'#6cffee',shark:'#ffd16b',lion:'#ff8e5b',clam:'#ffc0e9'})[tag];
 const heat=max(amp,r.p,r.fire);
 if(queen||tag==='clam'){
  let radius=queen?11:11.5;
  if(idx<8||!back){
   glow(c,px,py,radius*(1.46+.65*heat),glowColor,.16+.24*heat+.06*sin(t*2));
   star(c,px-3.2,py-4.3,2.3+.91*sin(t*2.6), '#fffef5',t*.35);
   arc(c,px,py,radius*.82,.65,1.86,'#c1ffffbd',.77);
   if(heat>.03){
    c.globalAlpha=heat;
    for(let i=0;i<3;i++){
     let u=t*2.94+i*TAU/3;
     arc(c,px,py,radius+4+2*heat,u,u+1.5,glowColor,1);
     star(c,px+cos(u)*(radius+6),py+sin(u)*(radius+6),2.35,'#fff9cd')
    }c.globalAlpha=1;
   }
  }
 }else if(tag==='eel'){
  if(!back){
   glow(c,px,py,14+15*heat,glowColor,.46+.25*heat);
   if(heat>.025||sin(t*4.15)>.8)for(let j=0;j<2;j++){
    let x=px+4*j,y=py-6;
    c.beginPath();c.moveTo(x,y);
    for(let f=1;f<8;f++)c.lineTo(x+(j?-1:1)*f*(1+heat*1.64)+sin(f*14+t*31)*2.55,y-f*(.64+heat*2.95)+cos(t*27+f)*1.7);
    c.strokeStyle='#bcffff';c.lineWidth=1.13;c.stroke()
   }
  }
 }else{
  if(heat>0)glow(c,px,py,9+14*heat,glowColor,.66*heat);
  star(c,px,py,max(0,sin(t*2.7)*2.9)+heat*2.7,'#fff6be',.35)
 }

 c.restore();
}
return {make,bind,under,over,preserve};
})();

// Sprite sampler. Work at rest in local UVs so contour detail cannot shimmer as the actor rotates.
// Preserve the authored silhouette and palette. Nothing depends on a face/eye template.
const CourtSampler=(()=>{
 const scale=n=>n>=480?2:3;
 const texels=new Map();
 let workspace=null;
 function buffers(n){
   if(workspace&&workspace.N>=n&&workspace.size>=n*scale(n))return workspace;
   const N=n,size=N*N,s=scale(n);
   return workspace={N,size:n*s,planes:new Float32Array(size*4),rows:new Float32Array(size*4*s),
    lum:new Float32Array(size),photo:new Uint8ClampedArray(size*4*s*s),energy:new Uint16Array(size*s*s)};
 }
 function resolve(A){
  const n=A.n,factor=scale(n),N=n*factor,src=A.pixels,{planes:rgba,rows,lum,photo:p,energy:E}=buffers(n);
  const count=n*n,hi=N*N;
  let l=n-1,r=0,t=n-1,b=0;
  for(let j=0;j<count;j++){
   const k=j*4;
   lum[j]=(src[k]*.25+src[k+1]*.57+src[k+2]*.18);
   if(!src[k+3])continue;
   const x=j%n,y=(j/n)|0;
   if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y;
  }
  l=Math.max(0,l-3);r=Math.min(n-1,r+3);t=Math.max(0,t-3);b=Math.min(n-1,b+3);
  rgba.fill(0,0,count*4);rows.fill(0,0,count*12);
  p.fill(0,0,hi*4);E.fill(0,0,hi);
  // Bound compensation for the source low pass by local light and dark values.
  // Use premultiplied alpha for the reconstruction, including hair tips and weapon tips.
  for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){
   const i=y*n+x,k=i*4,a=src[k+3];if(!a)continue;
   let bias=0;
   if(a>247&&x&&y&&x<n-1&&y<n-1&&src[k-1]>235&&src[k+7]>235&&src[k-n*4+3]>235&&src[k+n*4+3]>235){
    const v=lum[i],u=lum[i-n],d=lum[i+n],w=lum[i-1],e=lum[i+1];
    const diag=lum[i-n-1]+lum[i-n+1]+lum[i+n-1]+lum[i+n+1];
    const diff=(v*12-2*(u+d+w+e)-diag)/16;
    const peak=Math.max(u,d,w,e,v),floor=Math.min(u,d,w,e,v);
    const detail=Math.min(1,Math.max(0,(peak-floor-6)/32));
    bias=detail*Math.max(-18,floor-v-6,Math.min(14,peak-v+4,diff*.71));
   }
   const alpha=a/255;
   rgba[k]=(src[k]+bias)*alpha;rgba[k+1]=(src[k+1]+bias)*alpha;rgba[k+2]=(src[k+2]+bias)*alpha;rgba[k+3]=a;
  }
  // Use the Catmull-Rom kernel at +/- 1/4 texel for the larger source frames.
  if(factor===2){
   for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){
    const j=(y*n+x)*4,offset=2*j;
    for(let h=0;h<4;h++){
     const k=j+h,w=x?rgba[k-4]:0,e=x+1<n?rgba[k+4]:0,v=rgba[k];
     rows[offset+h]=(111*v+29*w-9*e-3*(x>1?rgba[k-8]:0))/128;
     rows[offset+4+h]=(111*v+29*e-9*w-3*(x+2<n?rgba[k+8]:0))/128;
    }
   }
   const Y=N*4;
   for(let y=t;y<=b;y++)for(let x=l*2;x<=r*2+1;x++){
    const j=y*Y+4*x,off=y*Y*2+4*x;
    for(let h=0;h<4;h++){
     const k=j+h,w=y?rows[k-Y]:0,e=y+1<n?rows[k+Y]:0,v=rows[k];
     p[off+h]=(111*v+29*w-9*e-3*(y>1?rows[k-2*Y]:0))/128;
     p[off+Y+h]=(111*v+29*e-9*w-3*(y+2<n?rows[k+2*Y]:0))/128;
    }
   }
  }else{
  // Separable cardinal cubic. A pixel centre lands exactly on the middle of each group of three.
  for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){
   const j=(y*n+x)*4,offset=(y*N+3*x)*4;
   for(let h=0;h<4;h++){
    const k=j+h,w=x?rgba[k-4]:0,e=x+1<n?rgba[k+4]:0,v=rgba[k];
    rows[offset+h]=(21*v+9*w-2*e-(x>1?rgba[k-8]:0))/27;
    rows[offset+4+h]=v;
    rows[offset+8+h]=(21*v+9*e-2*w-(x+2<n?rgba[k+8]:0))/27;
   }
  }
  const Y=N*4;
  for(let y=t;y<=b;y++)for(let x=l*3;x<=r*3+2;x++){
   const j=y*Y+4*x,off=y*Y*3+4*x;
   for(let h=0;h<4;h++){
    const k=j+h,w=y?rows[k-Y]:0,e=y+1<n?rows[k+Y]:0,v=rows[k];
    p[off+h]=(21*v+9*w-2*e-(y>1?rows[k-2*Y]:0))/27;
    p[off+Y+h]=v;
    p[off+2*Y+h]=(21*v+9*e-2*w-(y+2<n?rows[k+2*Y]:0))/27;
   }
  }
  }
  // Tighten an edge in its normal direction, leave smooth skin, shadows and gradients alone.
  for(let j=0;j<hi;j++){
   const k=j*4;
   E[j]=p[k]*2+p[k+1]*5+p[k+2];
  }
  const out=new Uint8ClampedArray(hi*4);
  for(let y=factor*t;y<factor*(b+1);y++)for(let x=l*factor;x<factor*(r+1);x++){
    const j=y*N+x,k=j*4,a=p[k+3];if(!a)continue;
    if(a<254){
     const f=255/a;
     out[k]=p[k]*f;out[k+1]=p[k+1]*f;out[k+2]=p[k+2]*f;
     out[k+3]=a+a*(1-a/255)*(2*a/255-1)*1.19;continue;
    }
    let v=0,h=0,w=0;
    if(y>2&&y<N-3&&x>2&&x<N-3){
     const m=E[j+1+N]-E[j-1-N],n=E[j+1-N]-E[j-1+N];
     const gx=(E[j+1]-E[j-1])*.56+.22*(m+n),gy=(E[j+N]-E[j-N])*.56+.22*(m-n);
     const ax=Math.abs(gx),ay=Math.abs(gy),g=ax+ay;
     if(g>48){
      const dx=ax<.42*ay?0:gx>0?1:-1,dy=ay<.42*ax?0:gy>0?1:-1;
      const step=(dx&&dy?2:factor)*(dx+dy*N),along=dy-dx*N;
      const low=E[j-step],high=E[j+step],level=E[j];
      if(high-low>125&&level>low&&level<high&&p[(j-step)*4+3]>240&&p[(j+step)*4+3]>240){
       const q=(level-low)/(high-low),boost=Math.min(1,(g-48)/137);
       const s=boost*(high-low)*q*(1-q)*(2*q-1)*(factor===2?.153:.186);
       v=Math.min(25,Math.max(-27,s));
       h=along*4;
       w=.235*Math.max(0,1-3*Math.abs(E[j+along]+E[j-along]-2*level)/(high-low));
      }
     }
    }
    out[k]=p[k]+v+w*(p[k+h]+p[k-h]-2*p[k]);
    out[k+1]=p[k+1]+v+w*(p[k+1+h]+p[k+1-h]-2*p[k+1]);
    out[k+2]=p[k+2]+v+w*(p[k+2+h]+p[k+2-h]-2*p[k+2]);
    out[k+3]=a;
  }
  return out;
 }
 function install(a,rgba,N,hi){
   const cv=document.createElement('canvas');cv.width=cv.height=N;
   const ctx=cv.getContext('2d',{willReadFrequently:true});
   ctx.putImageData(new ImageData(rgba,N,N),0,0);
   a.detail=cv;a.sharp=hi;a.native=a.iris=a.covers=null;
   a.hi=CourtTideModel.backend()==='cpu'?rgba:null;
   texels.delete(a);texels.set(a,1);
   if(texels.size>9){
    const old=texels.keys().next().value;texels.delete(old);
    old.detail=old.native=old.hi=old.iris=old.covers=null;old.sharp=false;
   }
 }
 function assign(a,out){install(a,out,a.n*scale(a.n),true)}
 let worker=null,busy=null,timer,unsupported=typeof Worker!=='function';
 let upcoming=[],needed=[];
 function end(){
  clearTimeout(timer);worker?.terminate();worker=busy=null;
 }
 function fail(){
  end();unsupported=true;upcoming=[];needed=[];dirty=true;
 }
 function send(){
  if(busy||unsupported)return;
  clearTimeout(timer);
  let job;
  while(needed.length||upcoming.length){
   job=needed.shift()||upcoming.shift();
   if(!job.sharp)break;
   job=null;
  }
  if(!job){timer=setTimeout(end,6500);return}
  try{
   if(!worker){
    const body='const scale='+scale.toString()+';let workspace=null;'+buffers.toString()+'\n'+resolve.toString()+
     '\nonmessage=e=>{const out=resolve(e.data);postMessage(out,[out.buffer])}';
    const url=URL.createObjectURL(new Blob([body],{type:'text/javascript'}));
    try{worker=new Worker(url)}finally{URL.revokeObjectURL(url)}
    worker.onmessage=e=>{
     if(e.target!==worker||!busy)return;
     const preview=busy.detail&&!busy.sharp;
     if(!busy.sharp)assign(busy,e.data);
     if(preview)dirty=true;
     busy=null;send()
    };
    worker.onerror=fail;
   }
   busy=job;worker.postMessage({n:busy.n,pixels:busy.pixels});
  }catch{fail()}
 }
 function prepare(a){
   if(a.detail){texels.delete(a);texels.set(a,1);if(a.sharp)return}
    if(unsupported){if(!a.detail)install(a,a.pixels,a.n,false);return;}

   if(!a.detail)install(a,a.pixels,a.n,false);
   if(a!==busy&&!needed.includes(a)){
    needed.unshift(a);
    if(needed.length>6)needed.pop();
    send();
   }
 }
 function preheat(items){
   if(unsupported)return;
   upcoming=items.filter(a=>!a.sharp&&a!==busy&&!needed.includes(a));
   send()
 }
 return {prepare,scale,preheat};
})();
const CourtFrameOwner=(()=>{
 const role=new WeakMap();
 function image(tag,url){const im=new Image();role.set(im,tag);(collection[tag]??=[]).push(im);im.src=url;return im}
 function own(tag,im){return !!im&&role.get(im)===tag}
 function ready(tag,im){return own(tag,im)&&im.complete&&im.naturalWidth>0}
 return Object.freeze({image,own,ready});
})();
/* Queen's shell upper lip. Each profile is keyed to the exact cel that owns it.
   The trim is a render-time material layer: no alpha/motion/silhouette changes. */
const CourtStrike=(()=>{
const source={"queen":[CourtMedia[1],CourtMedia[2],CourtMedia[3],CourtMedia[4],CourtMedia[5],CourtMedia[6]],"shark":[CourtMedia[7],CourtMedia[8],CourtMedia[9],CourtMedia[10],CourtMedia[11],CourtMedia[12]],"lion":[CourtMedia[13],CourtMedia[14],CourtMedia[15],CourtMedia[16],CourtMedia[17],CourtMedia[18]],"clam":[CourtMedia[19],CourtMedia[20],CourtMedia[21],CourtMedia[22],CourtMedia[23],CourtMedia[24]],"eel":[CourtMedia[25],CourtMedia[26],CourtMedia[27],CourtMedia[28],CourtMedia[29],CourtMedia[30]]},bank={},live=new WeakMap(),motion=new WeakMap();
const tau=2*Math.PI, clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), S=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const styles={
 queen:{hold:.16,settle:.335,lean:9,reach:15,roll:.11,dx:[2,4,0,3,7,2],dy:[-1,0,-2,0,0,-1]},
 shark:{hold:.195,settle:.37,lean:10,reach:19,roll:.121,dx:[3,9,4,3,8,4],dy:[2,1,0,2,1,0]},
 lion:{hold:.123,settle:.30,lean:5,reach:9,roll:.079,dx:[4,5,3,3,4,3],dy:[1,1,0,2,1,0]},
 clam:{hold:.18,settle:.34,lean:4,reach:6,roll:.040,dx:[0,-4,-3,0,1,0],dy:[-1,-1,0,-2,-1,0]},
 eel:{hold:.13,settle:.36,lean:6,reach:12,roll:.087,dx:[1,4,0,0,3,0],dy:[0,-1,0,0,-1,0]}
};
for(const [tag,row] of Object.entries(source))bank[tag]=row.map(url=>CourtFrameOwner.image(tag,url));

const bluff=k=>k==='steelFeint'||k==='pearlMirror';
const sharkLift=[CourtMedia[31], CourtMedia[32]].map(src=>CourtFrameOwner.image('shark',src));
const guardPrep=Object.fromEntries(Object.entries({"lion": [CourtMedia[33], CourtMedia[34]], "clam": [CourtMedia[35], CourtMedia[36]], "eel": [CourtMedia[37], CourtMedia[38]]}).map(([tag,urls])=>[tag,urls.map(src=>CourtFrameOwner.image(tag,src))]));
const guardBeats={
 lion:{threshold:.22,load:.54,reach:11,delay:.078,swim:-3.5,fold:.18},
 clam:{threshold:.16,load:.65,reach:5,delay:.113,swim:3.7,fold:.27},
 eel:{threshold:.19,load:.72,reach:9,delay:.108,swim:-5.6,fold:.23}
};
const sharkRead=(key)=>key==='steelFeint'?'feint':key==='steelRush'?'rush':'';
function clear(e){live.delete(e);motion.delete(e);}
function note(e,c,time){
 if(!e||!c||!Number.isFinite(time)||!/^tide_(queen|shark|lion|clam|eel)$/.test(e.typeId||''))return;
 live.set(e,{role:e.typeId,at:time,key:c.key,aim:c.ang,source:c,fake:bluff(c.key)});
}
function pick(tag,e,time,cast,view,p){
 const row=bank[tag],sty=styles[tag];if(!row||e.typeId!=='tide_'+tag)return null;
 const memo=live.get(e),last=memo?.role===e.typeId?memo:null,age=last?time-last.at:Infinity,charged=!!e.courtCharge;
 if(tag==='queen'&&e.hp!==0&&!e.retired&&!(e.stunTimer>0)){
   // Authored reach cels: show the raised pearl before impact; a failed lock still has a settling hand.
   const lock=cast?.key==='breakPearl',spent=!cast&&last?.key==='breakPearl'&&age>=0&&age<.46;
   if((lock&&p>=.10)||spent){
     const part=spent?(age<.125?1:2):(p<.67?0:1);
     const idx=(view>=3&&view<=5?3:0)+part,im=row[idx];
     if(CourtFrameOwner.ready(tag,im))return {im,idx,part,flip:view>=5?-1:1,key:'breakPearl',age};
   }
  const prime=cast?.key==='prism'&&!(e.courtOpen>0),done=!cast&&last?.key==='prism'&&age>=0,
    broken=done&&!!last.source?.counter&&e.courtOpen>0&&age<1.33,
    pass=done&&!last.source?.counter&&age<.48&&!(e.courtOpen>0);
  if(prime||broken||pass){
   const rear=view>=3&&view<=5,part=prime?(p<.52?0:1):broken?2:(age<.22?1:2);
   const idx=(rear?3:0)+part,im=row[idx];
   if(CourtFrameOwner.ready('queen',im))return {im,idx,part,flip:[5,6,7].includes(view)?-1:1,key:'prism',age,
    prism:{mode:prime?'charge':broken?'broken':'pass',p:prime?p:broken?clamp(1-e.courtOpen/1.22,0,1):clamp(age/.48,0,1),age:prime?0:age}};
  }
 }
 let part=-1,key='';
 const active=last&&age>=0&&(age<=sty.hold+sty.settle||charged)&&(!cast||(p<.125&&!(tag==='shark'&&last.key!==cast.key&&(sharkRead(last.key)||sharkRead(cast.key)))));
 if(active){part=last.fake?2:age<=sty.hold||charged?1:2;key=last.key;}
 else if(cast&&p>=(tag==='shark'&&cast.key==='steelRush'?.075:.105)){part=0;key=cast.key;}
 if(part<0)return null;
 const rear=view>=3&&view<=5,flip=([5,6,7].includes(view)?-1:1);
 const read=tag==='shark'?sharkRead(key):'';
 const lifted=read==='feint'&&!!cast&&part===0;
 const idx=(rear?3:0)+(lifted?2:part);
 const cue=guardBeats[tag], loaded=!!(cue&&cast&&part===0&&p>=cue.threshold);
 const lift=lifted?sharkLift[rear?1:0]:loaded?guardPrep[tag]?.[rear?1:0]:null;
 const im=CourtFrameOwner.ready(tag,lift)?lift:row[idx];
 if(!CourtFrameOwner.ready(tag,im))return null;
 return {im,part,idx,flip,key,age,read,lifted,loaded};
}
function thrustAt(tag,age,charge=false){
 const d=styles[tag];
 if(charge)return .78;
 if(age<0||age>d.hold+d.settle)return 0;
 const crest=guardBeats[tag]?.delay??.048;
 return age<crest?S(age/crest):1-S((age-crest)/(d.hold+d.settle-crest));
}
function gait(tag,e,t,cast,yaw,p,draw){
 const d=styles[tag],memo=live.get(e),last=memo?.role===e.typeId?memo:null,age=last?t-last.at:Infinity;
 let f=motion.get(e);if(!f||t<f.t){f={t,x:0,y:0,r:0,anchX:0,anchY:0,m:0};motion.set(e,f);}
 const dt=clamp(t-f.t,0,.047);f.t=t;
 const active=last&&age>=0&&(!cast||cast===last.source||(p<.125&&!(tag==='shark'&&last.key!==cast.key&&(sharkRead(last.key)||sharkRead(cast.key)))));
 const strikeKey=active?last.key:cast?.key||'';
 const aiming=active&&Number.isFinite(last.aim)?last.aim:yaw;
 const held=e.courtCharge&&strikeKey==='steelRush';
 const push=(active&&!last.fake)?thrustAt(tag,age,held):0;
 const cue=guardBeats[tag];
 const prep=cast?(cue?S((p-.03)/cue.load):S(p/.82)):0;
 const soft=cue&&active&&age>=d.hold?S((age-d.hold)/cue.fold)*(1-S((age-d.hold-cue.fold*.62)/Math.max(.09,d.settle-cue.fold*.62))):0;
 const tail=/^tail/.test(strikeKey), offset=strikeKey==='tailBack'?-1:1;
 const stepX=Math.cos(aiming),stepY=Math.sin(aiming);
 const far=/^wave/.test(strikeKey)||strikeKey==='current';
 const read=tag==='shark'?sharkRead(strikeKey):'';
 const lift=read==='feint'&&cast?S((p-.06)/.27)*(1-S((p-.64)/.36)):0;
 const load=read==='rush'&&cast?S((p-.04)/.61):0;
 const thrust=read==='feint'?1.4*lift:read==='rush'?(held?4.8:14*push)-11.5*load:
  (cue?.reach??d.reach)*(far?.68:1)*push-d.lean*prep*(bluff(strikeKey)?.61:1)-(cue?2.9*soft:0);
 const x=stepX*thrust+(tail?-stepY*offset*push*4:0);
 const y=stepY*thrust*.54+(read==='feint'?-4.0*lift:read==='rush'?4.7*load:prep*(cue?.swim??(tag==='shark'?3.5:1.7)))-push*(tag==='clam'?1:3.4)+(cue?soft*cue.swim*.26:0);
 const roll=stepX*d.roll*(read==='feint'?-.25*lift:read==='rush'?.39*push-.45*load:push-prep*.56)+(tail?offset*.054*push:0);
 const ix=draw?((draw.lifted||draw.loaded)?0:d.dx[draw.idx])*draw.flip:0,iy=draw?((draw.lifted||draw.loaded)?0:d.dy[draw.idx]):0;
 const follow=1-Math.exp(-dt*(push>f.m?28:15)),settle=1-Math.exp(-dt*24);
 f.x+=(x-f.x)*follow;f.y+=(y-f.y)*follow;f.r+=(roll-f.r)*follow;f.m+=(push-f.m)*follow;
 f.anchX+=(ix-f.anchX)*settle;f.anchY+=(iy-f.anchY)*settle;
 return reduced?{x:0,y:0,roll:0,ox:0,oy:0,pulse:0,tail:0,dir:0}:
  {x:f.x,y:f.y,roll:f.r,ox:f.anchX,oy:f.anchY,pulse:f.m,tail:tail?offset*f.m:0,dir:stepX};
}
function lastRelease(e,time){
 const n=live.get(e);if(!n||n.role!==e.typeId||!Number.isFinite(time))return null;
 const age=time-n.at;return age>=0&&age<.54?{key:n.key,age,aim:n.aim,cast:n.source}:null;
}
return Object.freeze({note,pick,gait,thrustAt,clear,lastRelease});
})();

const CourtBodyFlow=(()=>{
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches, states=new WeakMap();
const shape={
 queen:[.363,.569,1.04,.57,1.37],shark:[.436,.663,.70,.48,1.40],
 lion:[.414,.636,.95,.65,1.70],clam:[.424,.631,.63,.38,1.22],
 eel:[.403,.623,.98,.68,1.52],
};
const cap=(x,a,b)=>Math.min(b,Math.max(a,x)), smooth=x=>x*x*(3-2*x), angle=x=>Math.atan2(Math.sin(x),Math.cos(x));
const zero={torso:0,dx:0,bob:0,roll:0,head:0,hips:0,tail:0};
function sample(e,tag,t,yaw,speed,wind,release,view){
 if(reduced)return zero;
 let f=states.get(e);
 if(!f||t<f.t||t-f.t>.30){f={t,yaw,release,vel:speed,phase:e.seed||0,lift:0,v:0,pitch:0,drift:0,bank:0,weight:0};states.set(e,f);}
 const [, ,spring,drag,freq]=shape[tag],dt=cap(t-f.t,0,.065);
 if(dt>0){
  const accel=cap(speed-f.vel,-105,105),turn=cap(angle(yaw-f.yaw)/dt,-7.8,7.8)/60;
  f.v+=spring*(Math.max(0,release-f.release)*180+cap(accel,-58,58)*.29);
  f.vel=speed;f.release=release;f.t=t;f.yaw=yaw;
  const m=cap(speed/113,0,1);
  f.weight+=(m-f.weight)*(1-Math.exp(-7*dt));
  f.phase+=(freq+f.weight*(tag==='shark'?8.3:7.1))*dt;
  const roll=cap(turn*.98*drag+Math.cos(yaw)*(.055*m+.07*release-.044*wind),-.079,.079);
  f.bank+=(roll-f.bank)*(1-Math.exp(-11*dt));
  f.pitch+=((-f.bank*.60+Math.cos(f.phase-.51)*m*.037)-f.pitch)*(1-Math.exp(-11*dt));
  f.drift+=(-turn*13*drag-f.drift)*(1-Math.exp(-10*dt));
  const steps=Math.max(1,Math.ceil(dt/.007)),h=dt/steps;
  for(let n=0;n<steps;n++){f.v+=(-300*f.lift-11.7*f.v)*h;f.lift+=f.v*h;}
 }
 const a=f.phase,m=f.weight,rear=view>=3&&view<=5?.57:1;
 const follow=(.95+spring*1.45)*m*Math.sin(a*1.13-1.20);
 return {torso:cap(rear*(.51*Math.sin(a-.75)+follow+f.lift+.89*release-.58*wind),-6.3,7.5),
   dx:f.drift,bob:Math.sin(a)*(.60+m*(tag==='shark'?3.25:2.55))+f.lift*.27,roll:f.bank+Math.sin(a-.6)*m*.024,
   head:f.pitch,hips:Math.sin(a-1.07)*m*.97,tail:Math.sin(a-1.78)*m*2.25};
}
return {sample};})();
const CourtTideModel=(()=>{
 const S=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)}, cap=(v,a,b)=>v<a?a:v>b?b:v;
 const profiles={queen:[2.05,1.23],shark:[1.57,.8],lion:[1.83,1.18],clam:[1.34,.76],eel:[2.18,1.24]};
 const sourceCache=new WeakMap(),actors=new WeakMap(), truth={reference:false,inside:false};
 const red=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const side=[1,1,1,1,-1,-1,-1,-1];
 let gpu=null,gpuTried=false,ctxLost=false;
 // Fixed, disjoint top-left rectangles. Four clear texels of border around every cell.
 const lane=Object.freeze({
  queen:[4,4,768],shark:[780,4,384],lion:[1172,4,384],clam:[780,396,384],eel:[1172,396,384]
 });
 const stage=()=>truth.inside?1:0, cpuTiles=new Map();
 let mode='auto';
 function rowOf(fallen){return fallen?2:stage()}
 function cpuTile(size,tag){
  const slot=tag;let v=cpuTiles.get(slot);if(v&&v.cv.width===size)return v;
  const cv=document.createElement('canvas');cv.width=cv.height=size;
  v={cv,g:cv.getContext('2d',{willReadFrequently:true})};cpuTiles.set(slot,v);return v;
 }
 function decode(im,tag){
  let asset=sourceCache.get(im);
  if(!asset){
   const n=im.naturalWidth,cv=document.createElement('canvas');cv.width=cv.height=n;
   const g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);
   const pixels=g.getImageData(0,0,n,n).data;
   asset={n,tag,pixels};sourceCache.set(im,asset);
  }

  return asset;
 }
 function surface(im,tag){const a=decode(im,tag);CourtSampler.prepare(a);return a}
 const directImages=new WeakMap();
 function direct(im){
   let img=directImages.get(im);
   if(!img){img={detail:im};directImages.set(im,img)}
   return img;
 }
 function warm(list){
   CourtSampler.preheat(list.map(([tag,n])=>decode(collection[tag][n],tag)));
 }
 function mesh(asset){
  const prop='net';if(asset[prop])return asset[prop];
  const X=Array.from({length:37},(_,j)=>j/36);
  const Y=Array.from({length:41},(_,j)=>j/40);
  if(X.at(-1)!==1)X.push(1);if(Y.at(-1)!==1)Y.push(1);
  const N=X.length,M=Y.length,nn=asset.n,src=asset.pixels;
  let verts=[],inds=[];
  for(const y of Y)for(const x of X)verts.push(x,y);
  for(let j=0;j<M-1;j++)for(let i=0;i<N-1;i++){
    const x=X[i],y=Y[j],x2=X[i+1],y2=Y[j+1],a=j*N+i,b=a+1,d=a+N,cc=d+1;
    const l=Math.max(0,Math.floor(x*nn)-2),r=Math.min(nn-1,Math.ceil(x2*nn)+2),t=Math.max(0,Math.floor(y*nn)-2),bt=Math.min(nn-1,Math.ceil(y2*nn)+2);
    let yes=false;for(let yy=t;!yes&&yy<=bt;yy++)for(let xx=l;xx<=r;xx++)if(src[(yy*nn+xx)*4+3]>8){yes=true;break;}
    if(yes)inds.push(a,b,d,b,cc,d);
  }
  return asset[prop]={uv:new Float32Array(verts),dp:new Float32Array(verts.length),inds:new Uint16Array(inds)};
 }
 function gpuInit(){
  if(limited)return null;  if(gpuTried)return gpu;gpuTried=true;
  try{
   const cv=document.createElement('canvas');cv.width=1560;cv.height=784;
   const opt={failIfMajorPerformanceCaveat:true,alpha:true,antialias:false,depth:false,stencil:false,desynchronized:false,premultipliedAlpha:true,preserveDrawingBuffer:true};
   const gl=cv.getContext('webgl',opt);if(!gl||gl.drawingBufferWidth!==cv.width||gl.drawingBufferHeight!==cv.height)return null;
   // Software GL makes each mesh copy compete with the 2D map. Keep both on the same 2D backend.
   const info=gl.getExtension('WEBGL_debug_renderer_info');
   if(info && /swiftshader|llvmpipe|software rasterizer|softpipe|lavapipe/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))){
     softwareOnly=true;gl.getExtension('WEBGL_lose_context')?.loseContext();return null;
   }

   cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ctxLost=true;dirty=true});
   cv.addEventListener('webglcontextrestored',()=>{ctxLost=false;gpu=null;gpuTried=false;dirty=true});
   const sh=(k,s)=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error('shader');return o};
   const pr=gl.createProgram();
   gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 at;attribute vec2 uv;varying vec2 st;void main(){st=uv;gl_Position=vec4((at.x-.5)*1.68,(.5-at.y)*1.68,0.,1.);}'));
   gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,'precision highp float;varying vec2 st;uniform sampler2D tex;void main(){gl_FragColor=texture2D(tex,st);}'));
   gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;
   gl.useProgram(pr);const p=gl.getAttribLocation(pr,'at'),u=gl.getAttribLocation(pr,'uv');
   gl.enableVertexAttribArray(p);gl.enableVertexAttribArray(u);
   const buf=gl.createBuffer(),ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);
   gl.vertexAttribPointer(p,2,gl.FLOAT,false,16,0);gl.vertexAttribPointer(u,2,gl.FLOAT,false,16,8);
   gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
   gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.enable(gl.SCISSOR_TEST);gl.clearColor(0,0,0,0);
   gpu={cv,gl,buf,ib,pr,tex:new Map()};return gpu;
  }catch{return null;}
 }
 function rig(tag,e,t,idx,flip,speed,prep,push,p,loaded,yaw){
  let st=actors.get(e);const profile=profiles[tag];
  if(!st||t<st.t||st.tag!==tag){st={t,tag,phase:(e.seed||0)+.15,load:prep,thrust:push};actors.set(e,st);}
  const dt=cap(t-st.t,0,.09);st.t=t;
  // Smoothed velocity difference, not a looping wobble: at rest all five settle to neutral.
  const vx=cap(Number(e.vx)||0,-320,320),vy=cap(Number(e.vy)||0,-320,320);
  if(!Number.isFinite(st.dragX)){st.dragX=vx;st.dragY=vy;st.trailX=0;st.trailY=0;}
  const aFast=1-Math.exp(-14*dt),aDrag=1-Math.exp(-5.2*dt);
  st.trailX+=(cap((st.dragX-vx)/130,-1,1)-st.trailX)*aFast;
  st.trailY+=(cap((st.dragY-vy)/130,-1,1)-st.trailY)*aFast;
  st.dragX+=(vx-st.dragX)*aDrag;st.dragY+=(vy-st.dragY)*aDrag;
  const moving=cap(speed/125,0,1);const nervous=tag==='queen'?cap(e.tidePhase||0,0,2):0;
 st.swim=(st.swim??moving)+(moving-(st.swim??moving))*(1-Math.exp(-dt*9));
 st.phase+=dt*profile[0]*(1+1.05*st.swim+.19*nervous);
  st.load+=(prep-st.load)*(1-Math.exp(-dt*12));st.thrust+=(push-st.thrust)*(1-Math.exp(-dt*17));
   if(tag==='queen'&&Number.isFinite(yaw)){
    if(!Number.isFinite(st.tailYaw)){st.tailYaw=yaw;st.turnLag=0;}
    const d=Math.atan2(Math.sin(yaw-st.tailYaw),Math.cos(yaw-st.tailYaw));
    if(dt>0){const rate=cap(d/dt,-5,5);st.turnLag+=(rate-st.turnLag)*(1-Math.exp(-7*dt));st.tailYaw=yaw;}
   }
  const a=st.phase,osc=Math.sin(a),lag=Math.sin(a-.82),wave=Math.sin(a*1.23-1.12),f=idx>=3&&idx<=5;
  // Authored contact cels expose right/right-rear; the world-facing flip is applied by the caller.
  const facing=loaded?1:side[idx],stroke=cap(st.thrust,0,1),anticip=cap(st.load,0,1);
  return {a,osc,lag,wave,facing,finTurn:(st.turnLag||0)*flip,trailX:st.trailX*flip,trailY:st.trailY,rear:f,p:anticip,fire:stroke,m:st.swim,flip,motion:red?0:1,faceGate:loaded?.41:1};
 }
 function glDraw(asset,m,c,L,Y,h,row){
  const g=gpuInit();if(!g||ctxLost)return false;
  const {gl,cv}=g;let tex=g.tex.get(asset);
  if(tex&&asset.gpuSharp!==asset.sharp){gl.deleteTexture(tex);g.tex.delete(asset);tex=null}
  if(tex){g.tex.delete(asset);g.tex.set(asset,tex)}
  asset.gpuSharp=asset.sharp;
  if(!tex){tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,asset.detail);
   g.tex.set(asset,tex);if(g.tex.size>12){const first=g.tex.keys().next().value;gl.deleteTexture(g.tex.get(first));g.tex.delete(first);}
  }else gl.bindTexture(gl.TEXTURE_2D,tex);
  m.pairs??=new Float32Array(m.uv.length*2);
  for(let u=0,j=0;u<m.uv.length;u+=2){m.pairs[j++]=m.dp[u];m.pairs[j++]=m.dp[u+1];m.pairs[j++]=m.uv[u];m.pairs[j++]=m.uv[u+1];}
  gl.bufferData(gl.ARRAY_BUFFER,m.pairs,gl.STREAM_DRAW);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.inds,gl.STREAM_DRAW);
  const [sx,sy,capacity]=lane[asset.tag],M=c.getTransform(),want=h*Math.hypot(M.a,M.b)/.84;
  const dim=Math.max(192,Math.min(capacity,Math.ceil(want/128)*128));
  // WebGL uses a bottom-left origin. Clear the complete cell even after a view change.
  gl.scissor(sx,cv.height-sy-capacity,capacity,capacity);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.viewport(sx,cv.height-sy-dim,dim,dim);
  gl.drawElements(gl.TRIANGLES,m.inds.length,gl.UNSIGNED_SHORT,0);
  if(gl.isContextLost())return false;
  expanded(c,cv,L,Y,h,dim,sx,sy);return true;
 }
 function expanded(c,cv,L,Y,h,dim=cv.width,sx=0,sy=0){
  const w=h/.84;c.drawImage(cv,sx,sy,dim,dim,L+(h-w)*.5,Y+(h-w)*.5,w,w);
 }
 // Scan-convert the same triangle rig if WebGL creation fails or the context is lost.
 function cpuDraw(asset,m,out,L,Y,h,row){
  const M=out.getTransform(),want=h*Math.hypot(M.a,M.b)/.84;
  const tile=cpuTile(want<187?192:want<255?256:want<360?368:want<465?480:want<575?576:704,asset.tag),{cv,g}=tile,sz=cv.width,n=asset.detail.width;
  const src=asset.hi??=asset.detail.getContext('2d',{willReadFrequently:true}).getImageData(0,0,n,n).data,uv=m.uv,pt=m.dp;
  const frame=tile.frame??=g.createImageData(sz,sz),pixels=frame.data;pixels.fill(0);
  const s=sz*.84,pad=sz*.08-.5;
  for(let i=0;i<m.inds.length;i+=3){
   const a=m.inds[i]*2,b=m.inds[i+1]*2,d=m.inds[i+2]*2;
   const x=pt[a]*s+pad,y=pt[a+1]*s+pad,bx=(pt[b]-pt[a])*s,by=(pt[b+1]-pt[a+1])*s,dx=(pt[d]-pt[a])*s,dy=(pt[d+1]-pt[a+1])*s;
   const den=bx*dy-by*dx;if(den<=0)continue;
   const l=Math.max(0,Math.ceil(x+Math.min(0,bx,dx))),r=Math.min(sz-1,Math.floor(x+Math.max(0,bx,dx))),
    t=Math.max(0,Math.ceil(y+Math.min(0,by,dy))),bot=Math.min(sz-1,Math.floor(y+Math.max(0,by,dy)));
   const ux=uv[a]*n-.5,uy=uv[a+1]*n-.5,b0=(uv[b]-uv[a])*n,b1=(uv[b+1]-uv[a+1])*n,d0=(uv[d]-uv[a])*n,d1=(uv[d+1]-uv[a+1])*n;
   for(let yy=t;yy<=bot;yy++)for(let xx=l;xx<=r;xx++){
    const p=((xx-x)*dy-(yy-y)*dx)/den,q=(bx*(yy-y)-by*(xx-x))/den;
    if(p<-.00001||q<-.00001||p+q>1.00001)continue;
    const X=cap(ux+b0*p+d0*q,0,n-1.001),Y=cap(uy+b1*p+d1*q,0,n-1.001),u=X|0,v=Y|0,F=X-u,G=Y-v;
    const z=(v*n+u)*4,k=z+4*n,j=(yy*sz+xx)*4;
    const w0=(1-F)*(1-G)*src[z+3],w1=F*(1-G)*src[z+7],w2=(1-F)*G*src[k+3],w3=F*G*src[k+7],A=w0+w1+w2+w3;
    if(A<1)continue;pixels[j+3]=A;
    for(let f=0;f<3;f++)pixels[j+f]=(src[z+f]*w0+src[z+4+f]*w1+src[k+f]*w2+src[k+4+f]*w3)/A;
   }
  }
  g.putImageData(frame,0,0);expanded(out,cv,L,Y,h);
 }
 function paint(c,im,tag,L,Y,h,e,t,idx,flip,speed,wind,fire,p,contact=false,slot=-1,yaw=0,last=null,fallen=false,flow=null){
  if(!lane[tag]||e.typeId&&e.typeId!=='tide_'+tag||!CourtFrameOwner.ready(tag,im))return false;
  const r=rig(tag,e,t,idx,flip,speed,wind,fire,p,contact,yaw);
  const main=tag==='queen', phase=main?cap(e.tidePhase||0,0,2):0;
  const old=stages.get(e);const shown=old&&t>=old.time?old.ph+cap(phase-old.ph,-3*(t-old.time),3*(t-old.time)):phase;
  stages.set(e,{ph:shown,time:t});
  scene.ph=shown;scene.fold=main&&slot>=6?Math.max(fire,wind)*.64:0;
  scene.special=main&&e.cast&&/^(current|wave|crown|pillar|prism|echoRing)/.test(e.cast.key)?Math.min(1,wind*.67):0;
  scene.focus=scene.special*(1-Math.min(1,fire));scene.gx=.22*sin(t*1.7)+.14*sin(t*.65);scene.gy=.25*sin(t*1.36);
  if(red||fallen)r.motion=0;
 const impactAge=t-(e.surgeAt??-10),eventAge=t-(e.royalBeat?.at??-10);
 r.rest=main&&e.courtLeash?.healing;
 r.idle=Number(e.seed)||0;
 r.momentum=flow;
 r.hit=r.motion&&impactAge>=0&&impactAge<.3?Math.sin(impactAge*17)*Math.exp(-11*impactAge)*(e.surgePower||.45):0;
 r.event=main&&r.motion&&eventAge>=0&&eventAge<.78?Math.sin(Math.PI*eventAge/.78)*(e.royalBeat.kind==='loss'?-1:1):0;
 r.spin=cap((r.finTurn||0)*.19,-1,1);
 r.hand=r.motion?cap(r.p*.80-r.fire*.72+r.event*.95+.23*r.hit,-1,1):0;
 r.tilt=flow&&r.motion?cap(flow.head,-.068,.068):0;
 r.fin=r.motion&&flow?cap(flow.tail*.34+flow.hips*.29,-1,1):0;
 r.body=r.motion&&flow?cap(flow.torso,-5,5):0;

  const economize=limited||document.body.classList.contains('perf-low');
  const flat=slot>=0||fallen||red||limited||(economize&&!main);
  // During sustained lag, use the original cels. Bypass pixel readback,
  // sharpening and mesh generation while retaining gaze, motion and effects.
  const asset=flat&&economize?direct(im):surface(im,tag);
  const m=flat?null:mesh(asset),plan=Choreo.make(tag,idx,slot,t,r,asset);
  // Keep facial proportions, joints, necklaces and the bodice together, including during a turn.
  c.save();
  const float=tag==='queen'||tag==='eel',free=slot<0,breath=sin(t*1.86+.12*sin(t*1.52));
  const tilt=!r.motion?0:free?((float?.014:.006)*sin(t*1.46-.92)+.008*scene.gx-.22*r.tilt+plan.side*scene.special*(tag==='shark'?.011:.018)):0;
  const px=L+.5*h,py=Y+(float?.54:.78)*h;
  const rise=r.motion&&free&&float?h*(.0038*breath-.003*scene.gy):0;
  const weight=main?1:.66;
 c.translate(px,py+rise+weight*(.46*r.body-3.6*r.event+1.6*r.hit));
 c.rotate(tilt+(r.motion?weight*(.012*r.event*plan.side+.009*r.hit-.08*r.tilt):0));c.translate(-px,-py);
// Keep movement and attack timing at the simulation rate. Only the finer idle mesh is sampled less often.
  if(!fallen)WinterCombat.royalUnder(c,tag,L,Y,h,idx,r.motion?r.tilt:0);
  if(flat){
    Choreo.under(c,m,plan,L,Y,h);
    c.drawImage(asset.detail,L,Y,h,h);
  }else{
    const hardware=!limited&&gpuInit()&&!ctxLost;
    if(hardware){
      Choreo.bind(m,plan);Choreo.under(c,m,plan,L,Y,h);
      if(!glDraw(asset,m,c,L,Y,h,0))cpuDraw(asset,m,c,L,Y,h,0);
    }else{
      const M=c.getTransform(),span=h*Math.hypot(M.a,M.b)/.84;
      let tile=software.get(e);
      if(!tile){tile={cv:document.createElement('canvas')};tile.ctx=tile.cv.getContext('2d',{willReadFrequently:true});software.set(e,tile)}
      const hz=e===queen?20:economize?18:main?24:16;
      const sz=Math.max(144,Math.min(economize?464:704,Math.ceil(span/24)*24));
      if (tile.cv.width!==sz||tile.cv.height!==sz||tile.im!==asset.detail||t<tile.t||t-tile.t>=.97/hz){
        tile.im=asset.detail;tile.t=t;
        if(tile.cv.width!==sz||tile.cv.height!==sz)tile.cv.width=tile.cv.height=sz;
        else tile.ctx.clearRect(0,0,sz,sz);
        Choreo.bind(m,plan);
        if(!tile.dp)tile.dp=new Float32Array(m.dp.length);
        tile.dp.set(m.dp);
        cpuDraw(asset,m,tile.ctx,.08*sz,.08*sz,.84*sz,0);
      }else m.dp.set(tile.dp);
      Choreo.under(c,m,plan,L,Y,h);
      expanded(c,tile.cv,L,Y,h);
    }
    Choreo.preserve(c,plan,L,Y,h);
  }

  Choreo.over(c,m,plan,L,Y,h);
  if(!fallen)WinterCombat.royal(c,tag,L,Y,h,idx,r.motion?r.tilt:0);
  c.restore();
  return true;
 }
 return {paint,warm,begin(){truth.inside=true},end(){truth.inside=false},backend:()=>gpu&&!ctxLost?'gl':'cpu'};
})();
const QueenRaidEight=(()=>{
const frames=[CourtMedia[39],CourtMedia[40],CourtMedia[41],CourtMedia[42],CourtMedia[43],CourtMedia[44],CourtMedia[45],CourtMedia[46]],images=frames.map(url=>CourtFrameOwner.image("queen",url));
const pose=new WeakMap(), tau=2*Math.PI, step=tau/8, cap=(v,a,b)=>Math.min(b,Math.max(a,v)), wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const height=278, top=-227;
const colors={tail:'#f790db',tailBack:'#ffc19a',needle:'#a7f1ff',mirror:'#c2f4ff',prism:'#d8acff',echoRing:'#f6adf7',current:'#cfb4ff',breakPearl:'#ffdea0',crownSeal:'#bcf9ff',huntPearl:'#ff9fb5',pillarWeave:'#ffc1a1',pillarReturn:'#f6a7ea',wave0:'#ffa8b1',wave1:'#ffc299',wave2:'#ffafd1'};
const pearl=[[.70,.30],[.73,.30],[.77,.30],[.68,.30],[.31,.30],[.24,.30],[.25,.30],[.27,.30]];
const ease=v=>v*v*(3-2*v);

const sweepArt=[CourtMedia[47],CourtMedia[48],CourtMedia[49],CourtMedia[50]].map(url=>CourtFrameOwner.image('queen',url));

const curve=x=>ease(cap(x,0,1)), sweep=k=>k==='tail'||k==='tailBack';
const castFamily=key=>sweep(key)?'tail':/^(wave|pillar)/.test(key)||key==='echoRing'||key==='current'?'surge':'pearl';
function score(key,k,age){
 const family=castFamily(key),dir=key==='tailBack'?-1:1, wind=curve((k-.045)/.61);
 // All impact beats originate in the combat clock, never by guessing from a disappearing cast.
 const impulse=age<0?0:curve(age/.078)*(1-curve((age-.078)/.335)),
   relax=age<0?0:Math.sin(Math.PI*cap((age-.145)/.34,0,1)),
   follow=age<0?wind:Math.exp(-age*9), recovery=age>=0?1-curve((age-.16)/.29):0;
 if(key==='breakPearl'){
   // A measured gathering gesture, fixed presentation, then a short downward seal and a weighted return.
   // The contact frame starts at the exact last preparation position (no snap on discharge).
   const lift=age<0?curve((k-.03)/.54):1-curve(age/.17);
   const press=age<0?0:curve(age/.115)*(1-curve((age-.115)/.32));
   const tip=age<0?curve((k-.18)/.61):1-curve(age/.24);
   return {family,dir:1,roll:-.038*lift+.062*press,side:-2.6*lift+4.1*press,rise:-5.7*lift+3.2*press,
      tip:-5*tip+4*press,wind,impulse:press,follow:tip,recovery};
 }
 if(family==='tail'){
   const squeeze=(age<0?wind:0),coil=age<0?wind:Math.exp(-age*19),
     lash=(age<0?0:curve(age/.064)*(1-curve((age-.09)/.31)));
   return {family,dir,roll:dir*(.098*coil-.125*lash+.027*relax),side:dir*(-4.6*coil+10.6*lash-2.9*relax),
     rise:3.0*squeeze-3.7*lash,tip:dir*(-13*coil+18*lash-3.7*relax),wind,impulse,follow,recovery};
 }
 if(family==='surge'){
  const high=age<0?wind:Math.exp(-age*8);
  return {family,dir:1,roll:0,side:0,rise:-8.2*high+5.8*impulse-1.8*relax,tip:4.2*follow-4.3*impulse,wind,impulse,follow,recovery};
 }
 return {family,dir:1,roll:-.031*wind+.047*impulse,side:-2.5*wind+6.3*impulse,rise:-2.0*wind-1.3*impulse,tip:-2.5*wind+3.7*impulse,wind,impulse,follow,recovery};
}
function draw(c,e,t,yaw,cast,k,speed){
 if(e.typeId!=='tide_queen')return false;
 const allowed=e.hp!==0&&!(e.stunTimer>0)&&!e.retired, active=allowed&&!(e.courtOpen>0)?cast:null;
 const recent=allowed?CourtStrike.lastRelease(e,t):null;const end=recent&&(!(e.courtOpen>0)||recent.key==='breakPearl')?recent:null;
 const prev=end&&(!active||active===end.cast||k<.09)&&end.age<.5?end:null;
 const key=prev?prev.key:active?.key||'',age=prev?prev.age:-1;
 const p=!prev&&active?cap(k,0,1):0,beat=score(key,p,age);
 let f=pose.get(e);
 if(!f||t<f.t){f={t,yaw,sector:Math.round((Math.PI/2-yaw)/step),clock:e.seed||0};pose.set(e,f)}
 const dt=cap(t-f.t,0,.055);f.t=t;
 // Lock the bearing through contact. On release, camera or player movement must not flip the swing to its other side.
 const target=(prev&&age<.155&&Number.isFinite(prev.aim))?prev.aim:yaw;
 const delta=wrap(target-f.yaw),da=Math.sign(delta)*Math.min(Math.abs(delta)*(1-Math.exp(-dt*19)),dt*9.8);
 f.yaw+=da;
 const bankGoal=cap(da/Math.max(dt,.001)*.007,-.042,.042);
 f.bank=(f.bank||0)+(bankGoal-(f.bank||0))*(1-Math.exp(-dt*12));
 const a=(Math.PI/2-f.yaw)/step,w=wrap((a-f.sector)*step);
 if(Math.abs(w)>step*(Math.abs(delta)>.37?.57:.69))f.sector+=Math.sign(w);
 const idx=((f.sector%8)+8)%8, chosen=allowed?CourtStrike.pick('queen',e,t,active,idx,p):null;
 const attack=e.courtOpen>0&&chosen?.prism?.mode!=='broken'&&chosen?.key!=='breakPearl'?null:chosen,mirror=attack?.prism;
 let im=CourtFrameOwner.ready('queen',attack?.im)?attack.im:images[idx],primary=false,sweepCel=-1,vIdx=idx,fallBack=false;
 if(beat.family==='tail'&&((age<0&&p>=.20)||(age>=0&&age<=.24))&&sweepArt.length===4){
   const n=(idx>=3&&idx<=5?2:0)+(key==='tailBack'?(age<0?1:0):(age<0?0:1)),frame=sweepArt[n];
   if(CourtFrameOwner.ready('queen',frame)){im=frame;primary=true;sweepCel=n;}
 }
 if(!CourtFrameOwner.ready('queen',im)){im=images[0];vIdx=0;fallBack=true;}
 if(!CourtFrameOwner.ready('queen',im))return false;
 const accel=cap(speed/95,0,1);f.clock+=dt*(2.35+accel*6);
 const af=(!prev&&active)?curve(p/.76):0;
 const refined=allowed?CourtStrike.gait('queen',e,t,active,f.yaw,p,attack):{x:0,y:0,ox:0,oy:0,roll:0};
 const follow=CourtBodyFlow.sample(e,'queen',t,f.yaw,speed,af,age>=0?beat.recovery:0,idx);
 const frontFlip=idx>=5?-1:1, mx=key&&!reduced?1:0,side=beat.side*frontFlip*mx;
 const idleBob=reduced?0:Math.sin(t*2.2+(e.seed||0))*.38;
 // Damped stop. Keep the shell spring separate from travel.
 const brake=cap(((f.prevSpeed??accel)-accel),0,1);
 f.prevSpeed=accel;
 f.settle=reduced?0:Math.min(1,(f.settle||0)*Math.exp(-dt*7)+brake);
 f.drift=reduced?0:((f.drift||0)+(accel-(f.drift||0))*(1-Math.exp(-dt*8)));
 c.save();c.translate(refined.x*.38+(primary?0:refined.ox)+follow.dx+side+(reduced?0:beat.tip*frontFlip*.155),idleBob+refined.y*.32+(primary?0:refined.oy)+follow.bob*(.22+.28*f.drift)+beat.rise*mx+2.5*f.settle);
 c.rotate((reduced?0:f.bank)+follow.roll+refined.roll*.34+beat.roll*frontFlip*mx*.78);
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";
 const x=-height*.5,z=top,flip=fallBack?1:primary?frontFlip:attack?.flip||1;
 if(mirror){
  const m=mirror.p,heavy=mirror.mode==='broken',hold=mirror.mode==='charge',release=mirror.mode==='pass',
   kick=heavy?Math.sin(Math.PI*Math.min(1,m/.95))*(1-.36*m):release?Math.sin(Math.PI*m):0;
  c.translate(reduced?0:flip*(heavy?-6.5:release?3.1:0)*kick,reduced?0:heavy?5.5*kick:hold?-1.8*ease(m):-.7*kick);
  if(!reduced)c.rotate(flip*(heavy?-.057*kick:hold?-.020*ease(m):.025*kick));
 }
 c.save();if(flip<0)c.scale(-1,1);
 const pad=primary?15*height/310:0;
 CourtTideModel.paint(c,im,'queen',x-pad,z-pad,height+2*pad,e,t,vIdx,flip,speed,af,beat.impulse,p,primary||!!attack,fallBack?-1:primary?6+sweepCel:attack?.idx??-1,f.yaw,prev,false,follow);
 if(key==='breakPearl'&&attack&&!fallBack&&!reduced){
   const anchor=[[.68,.316],[.808,.308],[.636,.37],[.697,.274],[.822,.28],[.66,.357]][attack.idx];
   if(anchor){const power=age<0?curve((p-.25)/.48):1-curve(age/.24),r=7+7*(1-power);
    c.save();c.translate(x+height*anchor[0],z+height*anchor[1]);c.strokeStyle='#ffdda3';c.lineWidth=1.5;c.lineCap='round';c.globalAlpha*=power*.84;
    for(let a=0;a<4;a++){const u=.78+a*Math.PI/2;c.beginPath();c.moveTo(Math.cos(u)*r,Math.sin(u)*r);c.lineTo(Math.cos(u)*(r+3.5),Math.sin(u)*(r+3.5));c.stroke();}
    c.restore();}
  }
  if(mirror&&!fallBack){
  // Tiny hand-anchored arcs/light splinters. Existing queen cels supply all actual body pixels.
  const points=[[.68,.316],[.808,.308],[.636,.37],[.697,.274],[.822,.28],[.66,.357]];
  const [u,v]=points[attack.idx],x0=x+u*height,y0=z+v*height;
  c.save();c.translate(x0,y0);
  const m=mirror.p,b=mirror.mode==='broken',age=mirror.age,rel=mirror.mode==='pass';
  c.lineCap='round';c.lineWidth=1.45;
  if(b){
   const k=Math.min(1,age/.43);c.globalAlpha*=.80*(1-k);c.strokeStyle='#affff0';
   for(let j=0;j<4;j++){const a=j*1.44-2.6,R=13+(reduced?0:11*k);
    c.save();c.translate(Math.cos(a)*R,Math.sin(a)*R+3*k*k);c.rotate(a+.53);
    c.beginPath();c.moveTo(-3.4,0);c.lineTo(-.4,-1.7);c.lineTo(3.3,.5);c.lineTo(-.5,1.6);c.closePath();c.stroke();c.restore();}
  }else{
   const k=rel?Math.max(0,1-age/.32):ease(m);c.globalAlpha*=.75*k;c.strokeStyle='#d9fbff';
   for(let j=0;j<3;j++){const a=j*Math.PI*2/3+(reduced?0:.54*k);c.beginPath();c.arc(0,0,12.7+(rel?3.6*m:2.7*(1-k)),a,a+.84);c.stroke();}
  }c.restore();
 }
 c.restore();
 if(age>=0&&age<.45&&beat.family==='tail'&&!reduced){
  const a=age/.45,head=curve(a*1.64),fade=curve(a*6)*(1-curve((a-.36)/.64));
  c.save();c.scale(frontFlip*beat.dir,1);c.lineCap='round';
  for(let j=0;j<2;j++){
   c.save();c.globalAlpha*=fade*(j?.38:.65);c.strokeStyle=j?'#75cbf6':'#c0fff7';c.lineWidth=j?1.3:2.4;
   c.beginPath();c.ellipse(0,-38,103+j*11,50+4*j,-.16,2.65-head*2.7,2.68-curve((a-.17)*1.23)*2.35);c.stroke();c.restore();
  }
  c.restore();
 }
 if(active&&!attack&&beat.family==='pearl'&&p>.07&&!reduced){
  const [px,py]=pearl[idx],cx=x+height*px,cy=z+height*py,load=beat.wind,r=5+9*load;
  c.save();c.globalAlpha=.37*load;c.strokeStyle=colors[key]||'#bdf0fc';c.lineWidth=1.5;
  c.beginPath();c.arc(cx,cy,r,t*3,t*3+Math.PI*1.3);c.stroke();c.restore();
 }
 c.restore();return true;
}
return Object.freeze({draw,height});
})();

const CourtGuardEight=(()=>{
const urls={"shark":[CourtMedia[51],CourtMedia[52],CourtMedia[53],CourtMedia[54],CourtMedia[55],CourtMedia[56],CourtMedia[57],CourtMedia[58]],"lion":[CourtMedia[59],CourtMedia[60],CourtMedia[61],CourtMedia[62],CourtMedia[63],CourtMedia[64],CourtMedia[65],CourtMedia[66]],"clam":[CourtMedia[67],CourtMedia[68],CourtMedia[69],CourtMedia[70],CourtMedia[71],CourtMedia[72],CourtMedia[73],CourtMedia[74]],"eel":[CourtMedia[75],CourtMedia[76],CourtMedia[77],CourtMedia[78],CourtMedia[79],CourtMedia[80],CourtMedia[81],CourtMedia[82]]}, frames={};
const dpr=Math.min(2,devicePixelRatio||1), reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
for(const [tag,array] of Object.entries(urls))frames[tag]=array.map(src=>CourtFrameOwner.image(tag,src));
const TAU=2*Math.PI, step=TAU/8, wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)), clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), ease=u=>u*u*(3-2*u);
const look=['正面','右前','右侧','右后','背面','左后','左侧','左前'], names={queen:'潮冠人鱼女王',shark:'锚牙鲨卫',lion:'绯针狮鱼',clam:'珠盾砗磲',eel:'蓝弧电鳗'};
const details={
shark:{h:154,y:-138,color:'#ffc797',hint:'假冲抬锚收手 · 真冲拖锚压低',prop:[[.30,.68],[.31,.66],[.30,.69],[.32,.67],[.64,.69],[.66,.67],[.68,.69],[.68,.66]]},
lion:{h:147,y:-132,color:'#ffaeae',hint:'张开背鳍 → 出针 → 把珊瑚收回',prop:[[.69,.38],[.72,.38],[.74,.37],[.73,.39],[.36,.41],[.30,.39],[.26,.37],[.29,.37]]},
clam:{h:149,y:-132,color:'#ffe9ae',hint:'抱珠收身 → 推珠 → 放松贝壳',prop:[[.68,.40],[.71,.41],[.73,.40],[.71,.40],[.34,.42],[.31,.39],[.27,.40],[.30,.41]]},
eel:{h:151,y:-135,color:'#98f8e8',hint:'盘尾合掌 → 通电 → 尾巴松开',prop:[[.57,.46],[.64,.46],[.69,.47],[.68,.46],[.56,.46],[.34,.46],[.31,.47],[.35,.46]]}
};
const states=new WeakMap();
function at(tag,idx=0){return urls[tag]?.[idx]||null}
function box(tag){return details[tag]||null;}
function draw(c,tag,e,t,track,cast,k,speed){
 const row=frames[tag], d=details[tag];if(!row||e.typeId!=='tide_'+tag)return false;
 const requested=track.yaw;
 let f=states.get(e);if(!f||t<f.t){f={t,yaw:requested,i:Math.round((Math.PI/2-requested)/step),clock:(e.seed||0)};states.set(e,f)}
 const dt=clamp(t-f.t,0,.054);f.t=t;
 const diff=wrap(requested-f.yaw);
 f.yaw+=clamp(diff*(1-Math.exp(-24*dt)),-10.8*dt,10.8*dt);
 const offset=wrap(Math.PI/2-f.yaw-f.i*step);
 if(Math.abs(offset)>step*(Math.abs(diff)>.32?.58:.69))f.i+=Math.sign(offset);
 const poseAllowed=!(e.courtOpen>0)&&!(e.stunTimer>0)&&!e.retired&&e.hp!==0;
 const i=(f.i%8+8)%8, attack=poseAllowed?CourtStrike.pick(tag,e,t,cast,i,k):null;
 const img=CourtFrameOwner.ready(tag,attack?.im)?attack.im:CourtFrameOwner.ready(tag,row[i])?row[i]:row[0],h=d.h,L=-h/2,Y=d.y;
 if(!CourtFrameOwner.ready(tag,img))return false;
 const speed01=clamp(speed/(tag==='shark'?165:125),0,1);
 f.clock+=dt*(3.0+speed01*7.4);
 const wind=clamp(track.wind||0,0,1),fire=clamp(track.release||0,0,1);
 const blade=e.courtOpen>0?0:(cast?ease(clamp((k-.12)/.70,0,1)):fire);
 const z=tag==='eel'?Math.sin(f.clock)*2.4:tag==='clam'?Math.sin(f.clock*.68)*1.6:Math.sin(f.clock)*speed01*.85;
 const shake=tag==='clam'&&t-(e.lastShield??-10)<.24?1-clamp((t-e.lastShield)/.24,0,1):0;
 const wet=tag==='eel'||tag==='lion';
 const follow=CourtBodyFlow.sample(e,tag,t,f.yaw,speed,wind,fire,i);
 c.save();c.translate(follow.dx,reduced?0:tag==='eel'?z+follow.bob:follow.bob*(tag==='clam'?.23:.58));
 const refined=poseAllowed?CourtStrike.gait(tag,e,t,cast,f.yaw,k,attack):{x:0,y:0,ox:0,oy:0,roll:0,pulse:0};
 c.translate(refined.x+refined.ox,(refined.y+refined.oy)*(tag==='eel'?1:.41));
 const response=refined.roll*.84;
 c.translate(0,3);c.rotate(reduced?0:clamp((track.roll||0)+response+(tag==='eel'?-.028:tag==='shark'?.026:.013)*Math.sin(f.clock),-.15,.15)+follow.roll);c.translate(0,-3);
 c.imageSmoothingEnabled=true;
 c.save();if(attack?.flip===-1)c.scale(-1,1);
 const slot=attack?(attack.lifted||attack.loaded?6+(i>=3&&i<=5?1:0):attack.idx):-1;
 CourtTideModel.paint(c,img,tag,L,Y,h,e,t,i,attack?.flip||1,speed,wind,Math.max(refined.pulse,fire),k,!!attack,slot,f.yaw,poseAllowed?CourtStrike.lastRelease(e,t):null,false,follow);
 c.restore();
 if(tag==='shark'&&attack?.read==='rush'&&cast&&attack.part===0&&k>.24&&!reduced){
  const power=ease(clamp((k-.24)/.42,0,1)), flicker=.72+.28*Math.sin(t*23);
  const hx=attack.flip*(L+h*.192),hy=Y+h*.796;
  c.save();c.translate(hx,hy);c.globalAlpha=power*.67*flicker;c.strokeStyle='#ffcf83';c.lineCap='round';c.lineWidth=1.45;
  c.beginPath();c.moveTo(0,0);c.lineTo(-7*attack.flip,-4);c.moveTo(-4*attack.flip,1);c.lineTo(-10*attack.flip,-1);c.stroke();c.restore();
 }
 if(shake>0&&e.courtOpen<=0){
  c.save();c.strokeStyle=d.color;c.globalAlpha=.60*shake;c.lineWidth=2;
  c.beginPath();c.ellipse(0,-16,37+10*(1-shake),18+7*(1-shake),0,0,TAU);c.stroke();c.restore();
 }
 if(poseAllowed&&blade>.025&&!attack){
  const [px,py]=d.prop[i], ox=L+h*px,oy=Y+h*py;
  c.save();c.translate(ox,oy);c.strokeStyle=d.color;c.lineWidth=1.5;c.lineCap='round';
  c.globalAlpha=clamp(blade*.48+wind*.18,0,.65);
  if(tag==='shark'){
   c.rotate(f.yaw);c.beginPath();c.arc(0,0,6+13*blade,-1.20,1.24);c.stroke();
  }else if(tag==='lion'){
   c.rotate(f.yaw);for(let l=-1;l<=1;l++){c.beginPath();c.moveTo(2,l*4);c.lineTo(5+12*blade,l*(5+4*blade));c.stroke()}
  }else if(tag==='clam'){
   c.beginPath();c.arc(0,0,5+8*blade,0,TAU);c.stroke();
   if(cast?.key==='pearlReflect'||cast?.key==='pearlClamp'){
    const k=5+blade*7;c.globalAlpha*=.65;c.beginPath();c.ellipse(-ox,6-oy,35+k,13+k*.28,0,0,TAU);c.stroke();
   }
  }else{
   const x=7+13*blade;c.beginPath();c.moveTo(-x*.6,3);c.lineTo(-x*.25,-4);c.lineTo(1,1);c.lineTo(x*.41,-5);c.lineTo(x*.78,2);c.stroke();
  }
  c.restore();
 }
 c.restore();return true;
}
function fallen(c,tag,e,life){
 const im=frames[tag]?.[((Math.round((Math.PI/2-(e.angle||0))/step)%8)+8)%8],d=details[tag];
 if(!CourtFrameOwner.ready(tag,im)||!d||e.typeId!=='tide_'+tag)return false;
 const fall=ease(clamp(life/.46,0,1));
 c.save();c.translate(0,(-.13+.14*fall)*d.h);c.rotate((Math.cos(e.angle||0)<0?-1:1)*fall*(tag==='clam'?.55:1.21));
 c.globalAlpha*=1-.29*fall;CourtTideModel.paint(c,im,tag,-d.h*.5,-d.h*.66,d.h,e,life,((Math.round((Math.PI/2-(e.angle||0))/step)%8)+8)%8,1,0,0,0,0,true,-1,e.angle||0,null,true);c.restore();return true;
}
return {draw,fallen,box};})();
// The hall and the court use the same idle poses. Skip all rendering while a screen covers the hall.
const queen={typeId:'tide_queen',seed:.16,hp:1,tidePhase:0,vx:0,vy:0};
let animation=0;
const front=(tag,i=0)=>collection[tag]?.[(tag==='queen'?6:8)+i];
function lobby(){
  const el=document.getElementById('throne'), picture=document.getElementById('qLead');
  if (!el||!picture||animation) return;
  const home=document.getElementById('echoHome'), parent=document.getElementById('lobbyView');
  const actor=front('queen'), opt=matchMedia('(prefers-reduced-motion: reduce)');
  if(!actor.complete||!actor.naturalWidth){actor.addEventListener('load',lobby,{once:true});return}
  if(opt.matches){picture.style.visibility='visible';el.hidden=true;return}
  const c=el.getContext('2d',{alpha:true});
  let prev=-1, physical=0, cssSize=0;
  function measure(){
    const area=el.parentElement;
    cssSize=Math.floor(Math.min(area.clientWidth*.99,area.clientHeight*.98));
    physical=Math.ceil(Math.min(896,cssSize*Math.min(2.75,Math.max(1.25,devicePixelRatio||1))));
  }
  measure();
  const resize=new ResizeObserver(measure);resize.observe(el.parentElement);
  function tick(ms){
    animation=0;
    if(home.classList.contains('hidden')||parent.classList.contains('hidden')||opt.matches){
      resize.disconnect();el.hidden=true;picture.style.visibility='visible';return;
    }
    animation=requestAnimationFrame(tick);
    if (document.hidden||physical<2||document.querySelector('dialog[open],#helpModal:not(.hidden)'))return;
    if (prev>=0&&ms-prev<(CourtTideModel.backend()==='cpu'?52:39))return;
    prev=ms;
    if(el.width!==physical||el.height!==physical){
      el.width=el.height=physical;el.style.width=el.style.height=cssSize+'px';
    }
    const unit=physical*.887/QueenRaidEight.height;
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,physical,physical);
    c.setTransform(unit,0,0,unit,physical*.5,physical*.777);
    c.imageSmoothingQuality='high';
    if(QueenRaidEight.draw(c,queen,ms*.001,Math.PI/2,null,0,0)){
      el.hidden=false;picture.style.visibility='hidden';
    }
  }
  animation=requestAnimationFrame(tick);
}
const idle=Object.keys(collection).map(t=>[t,t==='queen'?6:8]);
Promise.all(idle.map(([t,i])=>collection[t][i].decode())).then(()=>CourtTideModel.warm(idle)).catch(()=>{});
let stableFor=0,trialAfter=5;
return {CourtStrike, QueenRaidEight, CourtGuardEight:{...CourtGuardEight,at:(tag,i=0)=>front(tag,i)?.src},CourtVisuals:{
 lobby,throttled:()=>limited,software:()=>softwareOnly,
 reset(){limited=false;lag=stableFor=0;trialAfter=5},
 cadence(dt){
   if(dt<=0||document.hidden||dt>.45)return;
   if(limited){
     stableFor=dt<.026?stableFor+dt:Math.max(0,stableFor-.10);
     if(stableFor>=trialAfter){limited=false;lag=stableFor=0;trialAfter=Math.min(30,trialAfter*2)}
     return;
   }
   // Ignore isolated stalls. Two very long frames or sustained misses
   // of a 30 Hz budget enable the cheaper path, with a slow recovery.
   if(dt>.04)lag+=dt>.09?4:dt>.055?3:2;
   else if(dt<.027)lag=Math.max(0,lag-2);
   else lag=Math.max(0,lag-.45);
   if(lag>=8){limited=true;stableFor=lag=0}
 }}};
})();

/* 王廷 · 潮纹石作。所有地标都是纯绘制，不创建障碍或可领取物品。 */
const CourtStonework=(()=>{
 const TAU=Math.PI*2, tiles=new Map(), paths=new Map(), reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function path(c,d,fill,stroke,w=1){let p=paths.get(d);if(!p){p=new Path2D(d);if(paths.size<260)paths.set(d,p)}if(fill){c.fillStyle=fill;c.fill(p)}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}}
 function ellipse(c,x,y,rx,ry,fill,stroke,w=1){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
 function line(c,d,col,w=1){path(c,d,null,col,w)}
 function sandShell(c){
   path(c,'M0 19 Q-18 17 -23 -1 Q-24 -8 -17 -8 Q-15 -16 -9 -14 Q-5 -21 0 -18 Q6 -21 10 -14 Q16 -16 18 -8 Q25 -8 23 0 Q18 16 0 19Z','#777b88','#2a4056',2);
   for(let j=-3;j<=3;j++){c.save();c.rotate(j*.236);line(c,'M0 13 Q-3 2 0 -14','#c4aa9c',1.7);c.restore()}
   ellipse(c,0,11,4,3,'#e6d7bb','#79768b');
 }
 function emblem(c,kind,x,y,s,alpha=1){
   c.save();c.translate(x,y);c.scale(s,s);c.globalAlpha*=alpha;c.lineCap='round';c.lineJoin='round';
   if(kind==='wreck'){
     ellipse(c,0,0,21,17,'#4c5556','#a59476',2);ellipse(c,0,0,15,12,null,'#827c67',1);
     line(c,'M0 -10 L0 14 M-6 -4 L6 -4 M-14 3 Q-12 13 0 15 Q12 12 14 3 M-14 3 L-8 7 M14 3 L8 7','#c8a572',2.5);ellipse(c,0,-11,3,3,null,'#bd9970',2);
   }else if(kind==='coral'){
     const rays=['M-2 16 C-10 1 -16 -6 -24 -10','M-2 16 C-14 -5 -13 -13 -16 -18','M-1 16 Q-7 0 -5 -23','M0 17 Q4 -7 10 -22','M1 16 Q12 -1 21 -14','M2 17 Q18 9 26 0'];
     path(c,'M-1 17 Q-18 -1 -24 -10 L-16 -18 -5 -23 10 -22 21 -14 26 0 Q18 11 1 18Z','#8c596d','#6d586d',1.5);
     for(let i=0;i<rays.length;i++)line(c,rays[i],i%2?'#d9a09a':'#c58b90',1.65);
   }else if(kind==='shell'){sandShell(c)}
   else if(kind==='fossil'){
     path(c,'M-25 4 Q-21 -9 -9 -10 C4 -10 9 -1 10 3 Q13 10 22 7 L26 2 Q25 15 15 15 Q6 15 0 5 C-7 -5 -13 -5 -18 0 L-13 0 -20 6Z','#8eb7ae','#446b73',1);
     line(c,'M-8 -9 Q-9 -17 -5 -20 Q0 -14 4 -11 L-2 -3','#93c8b5',1.6);ellipse(c,-18,-2,1.3,1.3,'#294656');
   }else if(kind==='resonance'){
     for(let i=-1;i<2;i++){c.save();c.translate(12*i,Math.abs(i)*3);line(c,'M-4 -7 Q-4 -15 0 -15 Q4 -15 4 -7 L4 6 Q4 11 0 11 Q-4 11 -4 6Z','#b4a6cc',2);c.restore()}
   }else{ellipse(c,0,0,20,12,null,'#87b4c5',1.7);c.rotate(-.55);ellipse(c,0,0,21,7,null,'#8f9ebf',1.65);ellipse(c,0,0,3.5,3.5,'#c2d5d0')}
   c.restore();
 }
 function medallion(c){
   ellipse(c,0,0,221,170,'#294b65','#728697',3.5);ellipse(c,0,0,209,159,null,'#526e83',6);
   c.save();c.scale(1,.766);
   for(let i=0;i<16;i++){c.save();c.rotate(i*TAU/16);
     path(c,'M-37 -183 Q-17 -169 0 -163 Q17 -170 37 -183 L32 -195 Q14 -190 0 -180 Q-16 -191 -34 -195Z',i%2?'#477185':'#4d7481','#6b8890',1);
     path(c,'M0 -201 L3.2 -195 0 -189 -3.2 -195Z',i%4?'#8ca3a1':'#cab39a');c.restore()}
   c.restore();
   ellipse(c,0,0,155,114,'#32556c','#718799',2);ellipse(c,0,0,147,107,null,'#547687',1.6);
   c.save();c.translate(0,5);c.scale(2.1,1.65);
   path(c,'M-40 16 Q-45 5 -49 -14 Q-34 -14 -24 0 Q-22 -20 -23 -31 Q-10 -23 0 -5 Q11 -24 21 -31 Q21 -14 22 0 Q32 -13 49 -17 Q43 5 38 17 Q0 33 -40 16Z','#63798b','#a8a7a2',1.6);
   line(c,'M-39 13 Q0 28 39 13 M-47 -13 Q-33 -7 -29 10 M21 -27 Q11 -12 8 8 M-21 -27 Q-11 -13 -6 8 M47 -14 Q35 -6 29 9','#91a8ab',1.25);
   path(c,'M0 -9 L7 2 0 11 -6 2Z','#9bc5bc','#586f84',1.3);
   c.restore();
 }
 function floorDecor(c,r){
   const k=r.tideKind,w=r.w,h=r.h;c.save();c.translate(r.x,r.y);c.beginPath();c.rect(5,5,w-10,h-10);c.clip();
   if(k==='palace'){
     const g=c.createLinearGradient(0,0,w*.46,h);g.addColorStop(0,'#29475e');g.addColorStop(.45,'#406879');g.addColorStop(1,'#2b475e');
     c.fillStyle=g;c.fillRect(0,0,w,h);c.lineCap='round';
     for(let j=0;j<12;j++)for(let i=-1;i<11;i++){let x=i*74+(j%2)*37,y=j*49;
       c.fillStyle=(i+j)%3===0?'#89afa509':'#132e4907';c.fillRect(x+1,y+1,72,47);c.strokeStyle='#173c502e';c.lineWidth=1;c.strokeRect(x,y,74,49)}
     c.strokeStyle='#719696';c.lineWidth=1.8;c.strokeRect(19,19,w-38,h-38);c.strokeStyle='#516e80';c.strokeRect(24,24,w-48,h-48);
     for(const [x,y,sx,sy] of [[30,30,1,1],[w-30,30,-1,1],[30,h-30,1,-1],[w-30,h-30,-1,-1]]){c.save();c.translate(x,y);c.scale(sx,sy);
       line(c,'M0 69 V17 Q0 0 17 0 H91 M6 61 V19 Q6 7 20 7 H61','#91a59b',1.4);path(c,'M13 14 Q24 26 39 26 Q29 15 13 14Z','#6a8c8b');c.restore()}
     c.save();c.translate(w*.5,h*.5);medallion(c);c.restore();
     ['wreck','coral','shell','fossil'].forEach((kind,i)=>{const x=i%2?w-74:74,y=i<2?78:h-78;ellipse(c,x,y,31,22,'#355469','#789198',1.4);emblem(c,kind,x,y,.78,.83)});
   }else {
     const x=w*.19,y=h*.25;c.save();c.translate(x,y);ellipse(c,0,0,42,26,'#253c5140','#99aba14a',1.7);c.restore();emblem(c,k,x,y,1.1,.58);
   }
   c.restore();
 }
 function plate(c,r){
   const d=DeepTide.artScale(c),key=[r.x,r.y,r.w,r.h,r.tideKind,d].join('/');
   let cv=tiles.get(key);
   if(!cv){cv=document.createElement('canvas');cv.width=Math.ceil(r.w*d);cv.height=Math.ceil(r.h*d);const g=cv.getContext('2d',{willReadFrequently:true});g.setTransform(d,0,0,d,-r.x*d,-r.y*d);
    if(r.tideKind!=='palace'){DeepTide.roomFloor(g,r);CourtArt.room(g,r)}floorDecor(g,r);if(tiles.size>=12)tiles.delete(tiles.keys().next().value);tiles.set(key,cv)}
   c.drawImage(cv,r.x,r.y,r.w,r.h);
 }
 let pillarTile;
 function pillar(c,w,t){
   if(!pillarTile){
     const tile=document.createElement('canvas');tile.width=140;tile.height=140;
     const g=tile.getContext('2d');g.setTransform(2,0,0,2,6,6);drawPillar(g);pillarTile=tile;
   }
   c.save();c.translate(w.x,w.y);c.scale(w.w/62,w.h/62);
   c.drawImage(pillarTile,-3,-3,70,70);
   if(!reduced){c.globalAlpha*=.13+.09*Math.sin(t*1.5+w.x*.013);path(c,'M19 16 L29 8 26 17 21 21Z','#ebf6e3')}
   c.restore();
 }
 function drawPillar(c){
   path(c,'M1 18 L10 9 48 7 59 15 64 47 53 61 13 63 2 54Z','#122b468a');
   path(c,'M1 17 L12 6 47 6 60 16 60 47 49 58 13 58 1 49Z','#466477','#203b52',2);
   path(c,'M1 39 L13 46 49 46 60 35 60 47 49 58 13 58 1 49Z','#30485e');line(c,'M2 47 L13 54 49 54 58 46','#7b8991',1.5);
   path(c,'M4 15 L14 5 46 5 57 14 57 34 47 44 14 44 4 35Z','#7797a1','#48687b',1.6);
   path(c,'M10 16 L17 10 43 10 51 17 50 29 42 36 18 36 10 30Z','#506e83','#adc2bf',1.4);
   path(c,'M17 16 L31 4 44 15 41 27 31 33 19 26Z','#67a4b4','#324f70',1.6);
   path(c,'M17 16 L31 4 29 18 19 26Z','#add6ce');path(c,'M31 4 L44 15 29 18Z','#8cc9cb');path(c,'M29 18 L44 15 41 27 31 33Z','#5c86a8');
   line(c,'M28 8 L21 15 M13 40 L17 43 26 43 M36 42 L45 42 50 37','#bcb597',1.4);
 }
 function label(c,r){
   const k=r.tideKind;c.save();c.translate(r.x+41,r.y+45);c.font='600 14px "PingFang SC","Microsoft YaHei",sans-serif';c.textAlign='left';c.textBaseline='middle';c.lineWidth=2.5;
   c.strokeStyle='#193748dc';c.strokeText(r.label,0,0);c.fillStyle=k==='palace'?'#e1d2ad':'#c4dad5';c.fillText(r.label,0,0);c.restore();
 }
 function courtShell(c,o,t,near,empty){
  if(empty)return true;
  c.save();c.translate(o.x,o.y+2);c.lineJoin='round';c.lineCap='round';
  ellipse(c,1,9,17,5.6,'#0a1d37a8');
  if(near){
   const v=reduced?0:Math.sin(t*4.1);
   ellipse(c,0,2,23+v,18+v,'#f9d57425','#ffdd83',2);
   line(c,'M-6 -21 L0 -17 6 -21','#ffe29d',2.7);
  }
  path(c,'M-15 2 Q-22 -4 -15 -8 Q-15 -14 -9 -13 Q-6 -19 0 -15 Q6 -19 9 -13 Q15 -14 15 -8 Q22 -4 15 2 L6 10 H-6Z','#56b2b1','#152e49',2.6);
  line(c,'M-14 -7 Q-11 -7 -7 0 M-8 -12 L-4 -4 M0 -14 V-5 M8 -12 L4 -4 M14 -7 Q11 -7 7 0','#a0ecdc',1.65);
  path(c,'M-16 2 Q0 -8 16 2 Q13 11 0 11 Q-13 11 -16 2Z','#21566e','#1a324b',1.8);
  ellipse(c,0,-.7,6.9,6.8,'#deb371','#69496a',1.35);
  ellipse(c,0,-2,6.1,5.4,'#ffe7a5');
  ellipse(c,-1.7,-3.6,2.4,2.2,'#fffdea');
  path(c,'M-16 1 Q0 10 16 1 Q13 11 4 11 L0 13 -4 11 Q-13 11 -16 1Z','#338187','#172f45',1.8);
  line(c,'M-14 3 Q0 9 14 3','#a2e9cd',1.7);
  path(c,'M0 4 L3 7 0 11 -3 7Z','#ffdc91');
  if(!o.searched){
   const a=reduced?1:.72+.28*Math.cos(t*3.6+o.x*.016);
   c.globalAlpha*=a;
   path(c,'M12 -18 L13.4 -13.5 17 -12 13.4 -10.5 12 -6 10.6 -10.5 7 -12 10.6 -13.5Z','#fff3bd','#725773',.8);
  }
  c.restore();return true;
 }
 function container(c,o,t,near,empty){
  if(o.type==='deathbox')return courtShell(c,o,t,near,empty);
  const key=o.type,bay={crate:['#7a6251','#b59a76','#ddc58f'],gunbox:['#3d6682','#7396a6','#b8be9a'],medbox:['#995d74','#bf8594','#f5dbcb'],safe:['#355e73','#5c91a5','#b5ded9']}[key];if(!bay)return false;
  c.save();c.translate(o.x,o.y);c.lineJoin='round';c.lineCap='round';
  const def=CONTAINER_TYPES[key],w=def.w/2,h=def.h/2;
  if(near&&!empty){const g=reduced?1:.88+.12*Math.sin(t*5);c.globalAlpha*=g;ellipse(c,0,h*.65,w+5,8,null,key==='safe'?'#91e8ee':'#e8d297',2.15)}
  c.globalAlpha=empty?.58:1;ellipse(c,2,h*.61,w*.94,h*.29,'#142b427c');
  c.scale(def.w/54,def.h/43);
  path(c,'M-24 -6 L-16 -15 16 -15 25 -6 25 10 18 15 -17 15 -24 10Z',bay[0],'#243b4e',2.2);
  path(c,'M-23 -6 Q-21 -15 -14 -17 L14 -17 Q21 -16 24 -6 L18 0 -18 0Z',bay[1],'#344d58',1.45);
  path(c,'M-24 -4 L-17 1 18 1 24 -4 24 0 18 5 -17 5 -24 1Z','#2b4356');line(c,'M-17 12 H16 L22 8','#b4bb9b',1.1);
  if(key==='crate'){line(c,'M-12 -13 L-16 -5 -12 -2 V11 M14 -13 L18 -5 13 -1 V11',bay[2],2.65);path(c,'M-4 -2 H4 V5 L0 8 -4 5Z','#bb9661','#344653',1);}
  if(key==='gunbox'){line(c,'M-16 -12 L-19 -6 -15 -3 M15 -12 L19 -6 16 -3 M-13 8 H-7 M7 8 H13',bay[2],1.6);path(c,'M-5 -3 H5 V3 L0 6 -5 3Z','#d1b971','#344653',1);}
  if(key==='medbox'){path(c,'M-2.5 -11 H2.5 V-7 H7 V-3 H2.5 V1 H-2.5 V-3 H-7 V-7 H-2.5Z','#ffeadc');line(c,'M-17 7 H-11 M11 7 H17','#e2afae',1.9);}
  if(key==='safe'){ellipse(c,0,0,9.4,8.2,'#304f61',bay[2],1.65);ellipse(c,0,0,6,5.25,null,'#9db8b4',1);line(c,'M-4 2 L4 -2 M-3 -3 L3 3','#bedccf',1.55);ellipse(c,16,-10,1.8,1.7,empty?'#70808c':o.searched?'#83d7ab':'#f0c985')}
  if(empty){line(c,'M-14 -7 Q0 -10 13 -8','#314659',2.1)}c.restore();return true;
 }
 return {plate,pillar,label,container};
})();

const CourtArt=(()=>{
const bank=(function(){const urls={"native-queen-t0.webp":CourtMedia[83],"native-queen-t3.webp":CourtMedia[84],"native-queen-t6.webp":CourtMedia[85],"native-queen-t9.webp":CourtMedia[86],"native-queen-a3.webp":CourtMedia[87],"native-queen-a6.webp":CourtMedia[88],"native-queen-a9.webp":CourtMedia[89],"native-queen-L0.webp":CourtMedia[90],"native-queen-L1.webp":CourtMedia[91],"native-queen-R0.webp":CourtMedia[92],"native-queen-R1.webp":CourtMedia[93],"native-queen-U0.webp":CourtMedia[94],"native-queen-U1.webp":CourtMedia[95],"native-queen-D0.webp":CourtMedia[96],"native-queen-D1.webp":CourtMedia[97],"native-queen-s0.webp":CourtMedia[98],"native-queen-s3.webp":CourtMedia[99],"native-queen-s6.webp":CourtMedia[100],"native-queen-s9.webp":CourtMedia[101],"native-queen-h3.webp":CourtMedia[102],"native-queen-F1.webp":CourtMedia[103],"native-queen-G1.webp":CourtMedia[104],"native-queen-F2.webp":CourtMedia[105],"native-queen-G2.webp":CourtMedia[106],"native-queen-F3.webp":CourtMedia[107],"native-queen-F4.webp":CourtMedia[108],"native-shark-t0.webp":CourtMedia[109],"native-shark-t3.webp":CourtMedia[110],"native-shark-a0.webp":CourtMedia[111],"native-shark-a3.webp":CourtMedia[112],"native-shark-a6.webp":CourtMedia[113],"native-shark-a9.webp":CourtMedia[114],"native-shark-d0.webp":CourtMedia[115],"native-shark-d3.webp":CourtMedia[116],"native-shark-d6.webp":CourtMedia[117],"native-shark-d9.webp":CourtMedia[118],"bearing-shark-Yside.webp":CourtMedia[119],"bearing-shark-Yback3.webp":CourtMedia[120],"bearing-shark-Yback.webp":CourtMedia[121],"native-lion-t0.webp":CourtMedia[122],"native-lion-t3.webp":CourtMedia[123],"native-lion-a0.webp":CourtMedia[124],"native-lion-a3.webp":CourtMedia[125],"native-lion-a6.webp":CourtMedia[126],"native-lion-a9.webp":CourtMedia[127],"native-lion-d0.webp":CourtMedia[128],"native-lion-d3.webp":CourtMedia[129],"native-lion-d6.webp":CourtMedia[130],"native-lion-d9.webp":CourtMedia[131],"bearing-lion-Yside.webp":CourtMedia[132],"bearing-lion-Yback3.webp":CourtMedia[133],"bearing-lion-Yback.webp":CourtMedia[134],"native-clam-t0.webp":CourtMedia[135],"native-clam-t3.webp":CourtMedia[136],"native-clam-a0.webp":CourtMedia[137],"native-clam-a3.webp":CourtMedia[138],"native-clam-a6.webp":CourtMedia[139],"native-clam-a9.webp":CourtMedia[140],"native-clam-d0.webp":CourtMedia[141],"native-clam-d3.webp":CourtMedia[142],"native-clam-d6.webp":CourtMedia[143],"native-clam-d9.webp":CourtMedia[144],"bearing-clam-Yside.webp":CourtMedia[145],"bearing-clam-Yback3.webp":CourtMedia[146],"bearing-clam-Yback.webp":CourtMedia[147],"native-eel-t0.webp":CourtMedia[148],"native-eel-t3.webp":CourtMedia[149],"native-eel-a0.webp":CourtMedia[150],"native-eel-a3.webp":CourtMedia[151],"native-eel-a6.webp":CourtMedia[152],"native-eel-a9.webp":CourtMedia[153],"native-eel-d0.webp":CourtMedia[154],"native-eel-d3.webp":CourtMedia[155],"native-eel-d6.webp":CourtMedia[156],"native-eel-d9.webp":CourtMedia[157],"bearing-eel-Yside.webp":CourtMedia[158],"bearing-eel-Yback3.webp":CourtMedia[159],"bearing-eel-Yback.webp":CourtMedia[160]},a={"queen":{"t0":{"name":"native-queen-t0.webp","rect":[-0.35287199999999996,-0.9937199999999999,0.813228,1.00386],"anchors":{"focus":[0.237276,-0.687492],"hip":[-0.018251999999999997,-0.338676],"tail":[0.33462,-0.23119199999999998]}},"t3":{"name":"native-queen-t3.webp","rect":[-0.37923599999999996,-0.9937199999999999,0.813228,1.0018319999999998],"anchors":{"focus":[0.22916399999999998,-0.6814079999999999],"hip":[-0.038532,-0.35692799999999997],"tail":[0.33056399999999997,-0.24336]}},"t6":{"name":"native-queen-t6.webp","rect":[-0.42385199999999995,-0.9937199999999999,0.8274239999999999,1.0018319999999998],"anchors":{"focus":[0.188604,-0.64896],"hip":[-0.046644,-0.346788],"tail":[0.33462,-0.23524799999999998]}},"t9":{"name":"native-queen-t9.webp","rect":[-0.39343199999999995,-0.9896639999999999,0.8477039999999999,1.0018319999999998],"anchors":{"focus":[0.22713599999999998,-0.6611279999999999],"hip":[-0.008112,-0.31839599999999996],"tail":[0.358956,-0.22713599999999998]}},"a0":{"name":"native-queen-t0.webp","rect":[-0.35287199999999996,-0.9937199999999999,0.813228,1.00386],"anchors":{"focus":[0.237276,-0.687492],"hip":[-0.018251999999999997,-0.338676],"tail":[0.33462,-0.23119199999999998]}},"a3":{"name":"native-queen-a3.webp","rect":[-0.42790799999999996,-0.9896639999999999,0.693576,1.0018319999999998],"anchors":{"focus":[0.068952,-0.624624],"hip":[0.09126,-0.3549],"tail":[-0.22307999999999997,-0.17846399999999998]}},"a6":{"name":"native-queen-a6.webp","rect":[-0.417768,-0.9856079999999999,1.014,0.9977759999999999],"anchors":{"focus":[0.26566799999999996,-0.748332],"hip":[-0.09937199999999999,-0.332592],"tail":[0.464412,-0.216996]}},"a9":{"name":"native-queen-a9.webp","rect":[-0.43196399999999996,-1.014,0.9693839999999999,1.022112],"anchors":{"focus":[0.23321999999999998,-0.7341359999999999],"hip":[-0.016224,-0.336648],"tail":[0.42385199999999995,-0.27377999999999997]}},"L0":{"name":"native-queen-L0.webp","rect":[-0.25466,-0.99724,0.79608,1.00152],"anchors":{"focus":[-0.1819,-0.65484],"hip":[0.00642,-0.30816],"tail":[0.37664,-0.16691999999999999]}},"L1":{"name":"native-queen-L1.webp","rect":[-0.27306,-0.9901200000000001,0.81696,0.9945600000000001],"anchors":{"focus":[-0.20202,-0.61494],"hip":[-0.01776,-0.30414],"tail":[0.40626,-0.14874]}},"R0":{"name":"native-queen-R0.webp","rect":[-0.506464,-1.0001600000000002,0.7533120000000001,0.995904],"anchors":{"focus":[0.17875200000000002,-0.6894720000000001],"hip":[-0.019152000000000002,-0.336224],"tail":[-0.38091200000000003,-0.236208]}},"R1":{"name":"native-queen-R1.webp","rect":[-0.5238880000000001,-0.9885920000000001,0.8110400000000001,0.9820160000000002],"anchors":{"focus":[0.21920000000000003,-0.6641760000000001],"hip":[0.013152000000000002,-0.33318400000000004],"tail":[-0.39236800000000005,-0.18851200000000004]}},"U0":{"name":"native-queen-U0.webp","rect":[-0.315392,-0.9871359999999999,0.612352,0.9932799999999999],"anchors":{"focus":[0.231424,-0.710656],"hip":[-0.002048,-0.366592],"tail":[0.008192,-0.137216]}},"U1":{"name":"native-queen-U1.webp","rect":[-0.317616,-1.020036,0.60062,1.020036],"anchors":{"focus":[0.221924,-0.734996],"hip":[0.002036,-0.39091200000000004],"tail":[0.026468000000000002,-0.103836]}},"D0":{"name":"native-queen-D0.webp","rect":[-0.59392,-0.9256800000000001,0.94424,0.88856],"anchors":{"focus":[0.27144,-0.46864],"hip":[-0.03712,-0.23664],"tail":[-0.47096,-0.36656]}},"D1":{"name":"native-queen-D1.webp","rect":[-0.7103599999999999,-0.9251199999999998,1.0856,0.8991599999999998],"anchors":{"focus":[0.30443999999999993,-0.4625599999999999],"hip":[-0.004719999999999999,-0.19351999999999997],"tail":[-0.5829199999999999,-0.29263999999999996]}},"s0":{"name":"native-queen-s0.webp","rect":[-0.35287199999999996,-0.9937199999999999,0.813228,1.00386],"anchors":{"focus":[0.237276,-0.687492],"hip":[-0.018251999999999997,-0.338676],"tail":[0.33462,-0.23119199999999998]}},"s3":{"name":"native-queen-s3.webp","rect":[-0.37923599999999996,-0.9937199999999999,0.813228,1.0018319999999998],"anchors":{"focus":[0.22916399999999998,-0.6814079999999999],"hip":[-0.038532,-0.35692799999999997],"tail":[0.33056399999999997,-0.24336]}},"s6":{"name":"native-queen-s6.webp","rect":[-0.3923648664122137,-1.001965,0.9232114503816793,1.007],"anchors":{"focus":[0.2825027038167938,-0.6595849999999999],"hip":[0,-0.365541],"tail":[0.3748238488549617,-0.21247700000000003]}},"s9":{"name":"native-queen-s9.webp","rect":[-0.37923599999999996,-0.9937199999999999,0.813228,1.0018319999999998],"anchors":{"focus":[0.22916399999999998,-0.6814079999999999],"hip":[-0.038532,-0.35692799999999997],"tail":[0.33056399999999997,-0.24336]}},"h3":{"name":"native-queen-h3.webp","rect":[-0.381264,-0.94302,0.746304,0.957216],"anchors":{"focus":[0.034476,-0.529308],"hip":[-0.079092,-0.290004],"tail":[0.24944399999999997,-0.168324]}},"F1":{"name":"native-queen-F1.webp","rect":[0,0,1,1],"anchors":{},"cel":{"origin":[211,501],"crown":[195,17],"head":[213,127],"neck":[212,184],"pearl":[271,287],"thumb":[275,298],"gripW":[308,304],"gripS":[286,233],"gripEl":[333,264],"freeS":[147,246],"freeEl":[103,304],"freeW":[82,353],"hip":[219,338],"tailTip":[550,418],"coil":[275,501],"fingerEnds":[[7,378],[10,390],[38,384],[56,400]],"broadShoulders":[[145,236],[286,237]],"waistEdges":[[174,296],[244,312]],"hips":[[134,362],[323,363]],"width":574,"height":511,"sx":0.556,"xOffset":0,"yOffset":0,"roll":0}},"G1":{"name":"native-queen-G1.webp","rect":[0,0,1,1],"anchors":{},"cel":{"origin":[348,778],"crown":[224,18],"head":[292,245],"neck":[332,308],"pearl":[468,440],"thumb":[467,457],"gripW":[527,477],"gripS":[448,315],"gripEl":[553,364],"freeS":[241,390],"freeEl":[185,478],"freeW":[128,563],"hip":[385,540],"tailTip":[785,672],"coil":[363,770],"fingerEnds":[[9,600],[10,620],[41,627],[88,638]],"broadShoulders":[[252,360],[446,326]],"waistEdges":[[293,467],[421,498]],"hips":[[236,563],[558,576]],"width":816,"height":780,"sx":0.346,"xOffset":0,"yOffset":0,"roll":0}},"F2":{"name":"native-queen-F2.webp","rect":[0,0,1,1],"anchors":{},"cel":{"origin":[237,485],"crown":[135,14],"head":[148,179],"neck":[180,215],"pearl":[283,296],"thumb":[280,318],"gripW":[326,320],"gripS":[281,206],"gripEl":[331,256],"freeS":[142,257],"freeEl":[109,340],"freeW":[75,401],"hip":[259,345],"tailTip":[559,415],"coil":[281,484],"fingerEnds":[[7,437],[20,449],[33,444],[66,452]],"broadShoulders":[[136,244],[279,215]],"waistEdges":[[182,312],[259,330]],"hips":[[162,356],[376,367]],"width":577,"height":495,"sx":0.55,"xOffset":0,"yOffset":0,"roll":0}},"G2":{"name":"native-queen-G2.webp","rect":[0,0,1,1],"anchors":{},"cel":{"origin":[357,752],"crown":[200,12],"head":[220,293],"neck":[266,359],"pearl":[439,469],"thumb":[433,495],"gripW":[510,501],"gripS":[397,348],"gripEl":[534,392],"freeS":[194,419],"freeEl":[152,551],"freeW":[99,655],"hip":[381,546],"tailTip":[828,673],"coil":[369,747],"fingerEnds":[[9,716],[19,726],[44,723],[103,732]],"broadShoulders":[[195,392],[393,347]],"waistEdges":[[260,480],[382,531]],"hips":[[206,584],[531,592]],"width":853,"height":765,"sx":0.333,"xOffset":0,"yOffset":0,"roll":0}},"F3":{"name":"native-queen-F3.webp","rect":[0,0,1,1],"anchors":{},"cel":{"origin":[249,466],"crown":[127,18],"head":[136,196],"neck":[179,231],"pearl":[290,286],"thumb":[283,306],"gripW":[332,313],"gripS":[263,210],"gripEl":[341,236],"freeS":[137,241],"freeEl":[111,347],"freeW":[71,430],"hip":[270,351],"tailTip":[601,417],"coil":[259,465],"palm":[70,452],"fingerEnds":[[4,458],[15,463],[34,465],[53,466],[115,455]],"broadShoulders":[[135,238],[262,214]],"waistEdges":[[159,318],[266,338]],"hips":[[140,368],[376,385]],"width":623,"height":480,"sx":0.548,"xOffset":0,"yOffset":0,"roll":0}},"F4":{"name":"native-queen-F4.webp","rect":[0,0,1,1],"anchors":{},"cel":{"origin":[279,471],"crown":[142,18],"head":[189,162],"neck":[205,216],"pearl":[299,303],"thumb":[289,326],"gripW":[345,324],"gripS":[279,235],"gripEl":[351,262],"freeS":[135,254],"freeEl":[101,351],"freeW":[65,433],"hip":[270,358],"tailTip":[607,411],"coil":[266,470],"palm":[65,457],"fingerEnds":[[5,461],[14,464],[36,465],[55,467],[121,459]],"broadShoulders":[[134,251],[283,232]],"waistEdges":[[161,323],[256,346]],"hips":[[136,381],[370,388]],"width":639,"height":483,"sx":0.543,"xOffset":0,"yOffset":0,"roll":0}}},"shark":{"t0":{"name":"native-shark-t0.webp","rect":[-0.34,-0.976,0.7,0.996],"anchors":{"anchor_tip":[-0.3098958333333333,-0.1328125],"grip":[-0.19270833333333334,-0.4322916666666667]}},"t3":{"name":"native-shark-t3.webp","rect":[-0.408,-1.012,0.668,1.04],"anchors":{"anchor_tip":[-0.17664,-0.09108],"grip":[-0.13523999999999997,-0.40571999999999997]}},"a0":{"name":"native-shark-a0.webp","rect":[-0.34,-0.976,0.7,0.996],"anchors":{"anchor_tip":[-0.3098958333333333,-0.1328125],"grip":[-0.19270833333333334,-0.4322916666666667]}},"a3":{"name":"native-shark-a3.webp","rect":[-0.444,-0.924,0.856,0.944],"anchors":{"anchor_tip":[-0.2864583333333333,-0.13020833333333334],"grip":[-0.15364583333333334,-0.4401041666666667]}},"a6":{"name":"native-shark-a6.webp","rect":[-0.364,-0.94,0.852,0.96],"anchors":{"anchor_tip":[0.3802083333333333,-0.7109375],"grip":[0.15885416666666666,-0.5963541666666666]}},"a9":{"name":"native-shark-a9.webp","rect":[-0.28,-0.952,0.64,0.972],"anchors":{"anchor_tip":[-0.013020833333333334,-0.09375],"grip":[-0.08333333333333333,-0.3515625]}},"d0":{"name":"native-shark-d0.webp","rect":[-0.34,-0.976,0.7,0.996],"anchors":{"anchor_tip":[-0.3098958333333333,-0.1328125],"grip":[-0.19270833333333334,-0.4322916666666667]}},"d3":{"name":"native-shark-d3.webp","rect":[-0.552,-0.92,0.888,0.94],"anchors":{"contact":[-0.40528000000000003,-0.0408],"focus":[-0.29648,-0.39440000000000003],"anchor_tip":[-0.40528000000000003,-0.0408],"grip":[-0.29648,-0.39440000000000003]}},"d6":{"name":"native-shark-d6.webp","rect":[-0.432,-0.804,0.884,0.82],"anchors":{"contact":[0.09792000000000001,-0.029920000000000002],"focus":[0.20400000000000001,-0.30192],"anchor_tip":[0.09792000000000001,-0.029920000000000002],"grip":[0.20400000000000001,-0.30192]}},"d9":{"name":"native-shark-d9.webp","rect":[-0.412,-0.78,0.924,0.8],"anchors":{"contact":[-0.22576000000000002,-0.029920000000000002],"focus":[-0.07344,-0.12240000000000001],"anchor_tip":[-0.22576000000000002,-0.029920000000000002],"grip":[-0.07344,-0.12240000000000001]}},"Yside":{"name":"bearing-shark-Yside.webp","rect":[-0.308,-0.968,0.512,0.984],"anchors":{"anchor_tip":[-0.13020833333333334,-0.1015625],"grip":[-0.09375,-0.4322916666666667]}},"Yback3":{"name":"bearing-shark-Yback3.webp","rect":[-0.396,-1.012,0.772,1.04],"anchors":{"anchor_tip":[0.22632,-0.09383999999999999],"grip":[0.12419999999999999,-0.36432]}},"Yback":{"name":"bearing-shark-Yback.webp","rect":[-0.34,-0.964,0.676,0.984],"anchors":{"anchor_tip":[0.18229166666666666,-0.10416666666666667],"grip":[0.17708333333333334,-0.3619791666666667]}}},"lion":{"t0":{"name":"native-lion-t0.webp","rect":[-0.356,-0.996,0.692,1.012],"anchors":{"focus":[0.2421875,-0.7291666666666666]}},"t3":{"name":"native-lion-t3.webp","rect":[-0.396,-1.028,0.696,1.06],"anchors":{"focus":[0.23736,-0.76176]}},"a0":{"name":"native-lion-a0.webp","rect":[-0.356,-0.996,0.692,1.012],"anchors":{"focus":[0.2421875,-0.7291666666666666]}},"a3":{"name":"native-lion-a3.webp","rect":[-0.308,-0.992,0.596,1.012],"anchors":{"focus":[0.22395833333333334,-0.7682291666666666]}},"a6":{"name":"native-lion-a6.webp","rect":[-0.424,-0.984,0.948,1.004],"anchors":{"focus":[0.4635416666666667,-0.8463541666666666]}},"a9":{"name":"native-lion-a9.webp","rect":[-0.272,-0.992,0.66,1.012],"anchors":{"focus":[0.328125,-0.6276041666666666]}},"d0":{"name":"native-lion-d0.webp","rect":[-0.356,-0.996,0.692,1.012],"anchors":{"focus":[0.2421875,-0.7291666666666666]}},"d3":{"name":"native-lion-d3.webp","rect":[-0.408,-0.944,0.704,0.968],"anchors":{"contact":[-0.11152000000000001,-0.0408],"focus":[0.22032000000000002,-0.68]}},"d6":{"name":"native-lion-d6.webp","rect":[-0.532,-0.776,0.86,0.8],"anchors":{"contact":[-0.23664000000000002,-0.03536],"focus":[0.18768,-0.52224]}},"d9":{"name":"native-lion-d9.webp","rect":[-0.504,-0.772,0.944,0.796],"anchors":{"contact":[-0.22304000000000002,-0.03808],"focus":[0.027200000000000002,-0.62016]}},"Yside":{"name":"bearing-lion-Yside.webp","rect":[-0.344,-0.988,0.6,1.008],"anchors":{"focus":[0.19270833333333334,-0.7369791666666666]}},"Yback3":{"name":"bearing-lion-Yback3.webp","rect":[-0.384,-1.028,0.712,1.044],"anchors":{"focus":[0.25944,-0.70656]}},"Yback":{"name":"bearing-lion-Yback.webp","rect":[-0.348,-0.992,0.66,1.012],"anchors":{"focus":[-0.2630208333333333,-0.7630208333333334]}}},"clam":{"t0":{"name":"native-clam-t0.webp","rect":[-0.416,-0.948,0.816,0.968],"anchors":{"focus":[0.2630208333333333,-0.7109375]}},"t3":{"name":"native-clam-t3.webp","rect":[-0.416,-1,0.788,1.024],"anchors":{"focus":[0.25668,-0.72864]}},"a0":{"name":"native-clam-a0.webp","rect":[-0.416,-0.948,0.816,0.968],"anchors":{"focus":[0.2630208333333333,-0.7109375]}},"a3":{"name":"native-clam-a3.webp","rect":[-0.424,-0.92,0.844,0.936],"anchors":{"focus":[0.22395833333333334,-0.8411458333333334]}},"a6":{"name":"native-clam-a6.webp","rect":[-0.392,-0.908,0.768,0.928],"anchors":{"focus":[0.17447916666666666,-0.6927083333333334]}},"a9":{"name":"native-clam-a9.webp","rect":[-0.42,-0.916,0.824,0.932],"anchors":{"focus":[0.25,-0.6692708333333334]}},"d0":{"name":"native-clam-d0.webp","rect":[-0.416,-0.948,0.816,0.968],"anchors":{"focus":[0.2630208333333333,-0.7109375]}},"d3":{"name":"native-clam-d3.webp","rect":[-0.432,-0.916,0.784,0.936],"anchors":{"contact":[0.027200000000000002,-0.029920000000000002],"focus":[0.0952,-0.6528]}},"d6":{"name":"native-clam-d6.webp","rect":[-0.464,-0.764,0.836,0.776],"anchors":{"contact":[0.15504,-0.03808],"focus":[0.26112,-0.39984000000000003]}},"d9":{"name":"native-clam-d9.webp","rect":[-0.456,-0.756,0.92,0.772],"anchors":{"contact":[0.01904,-0.029920000000000002],"focus":[0.13328,-0.54672]}},"Yside":{"name":"bearing-clam-Yside.webp","rect":[-0.4,-0.944,0.728,0.96],"anchors":{"focus":[0.15364583333333334,-0.6875]}},"Yback3":{"name":"bearing-clam-Yback3.webp","rect":[-0.412,-1,0.76,1.024],"anchors":{"focus":[0.19871999999999998,-0.7203599999999999]}},"Yback":{"name":"bearing-clam-Yback.webp","rect":[-0.392,-0.928,0.812,0.948],"anchors":{"focus":[-0.23177083333333334,-0.7135416666666666]}}},"eel":{"t0":{"name":"native-eel-t0.webp","rect":[-0.36,-0.952,0.704,0.972],"anchors":{"focus":[0.22916666666666666,-0.5859375],"coil":[0.11979166666666667,-0.0859375]}},"t3":{"name":"native-eel-t3.webp","rect":[-0.324,-0.988,0.704,1.024],"anchors":{"focus":[0.30635999999999997,-0.6320399999999999],"coil":[0.19871999999999998,-0.09935999999999999]}},"a0":{"name":"native-eel-a0.webp","rect":[-0.36,-0.952,0.704,0.972],"anchors":{"focus":[0.22916666666666666,-0.5859375],"coil":[0.11979166666666667,-0.0859375]}},"a3":{"name":"native-eel-a3.webp","rect":[-0.376,-0.928,0.66,0.948],"anchors":{"focus":[0.20833333333333334,-0.5286458333333334],"coil":[0.10677083333333333,-0.08854166666666667]}},"a6":{"name":"native-eel-a6.webp","rect":[-0.468,-0.936,0.872,0.952],"anchors":{"focus":[0.3463541666666667,-0.765625],"focus2":[0.23697916666666666,-0.5390625],"coil":[0.2265625,-0.09895833333333333]}},"a9":{"name":"native-eel-a9.webp","rect":[-0.388,-0.968,0.752,0.988],"anchors":{"focus":[0.19010416666666666,-0.6067708333333334],"coil":[0.23958333333333334,-0.08333333333333333]}},"d0":{"name":"native-eel-d0.webp","rect":[-0.36,-0.952,0.704,0.972],"anchors":{"focus":[0.22916666666666666,-0.5859375],"coil":[0.11979166666666667,-0.0859375]}},"d3":{"name":"native-eel-d3.webp","rect":[-0.468,-0.872,0.88,0.892],"anchors":{"contact":[0.03536,-0.03264],"focus":[0.15776,-0.5630400000000001]}},"d6":{"name":"native-eel-d6.webp","rect":[-0.356,-0.704,0.888,0.72],"anchors":{"contact":[0.21760000000000002,-0.03536],"focus":[0.25296,-0.11968000000000001]}},"d9":{"name":"native-eel-d9.webp","rect":[-0.44,-0.664,0.88,0.684],"anchors":{"contact":[-0.1632,-0.027200000000000002],"focus":[0.28832,-0.27744]}},"Yside":{"name":"bearing-eel-Yside.webp","rect":[-0.372,-0.952,0.664,0.972],"anchors":{"focus":[0.1953125,-0.5807291666666666],"coil":[0.16927083333333334,-0.059895833333333336]}},"Yback3":{"name":"bearing-eel-Yback3.webp","rect":[-0.328,-0.992,0.712,1.032],"anchors":{"focus":[0.20976,-0.6430799999999999],"coil":[0.20148,-0.0828]}},"Yback":{"name":"bearing-eel-Yback.webp","rect":[-0.364,-0.96,0.712,0.98],"anchors":{"focus":[-0.2109375,-0.5911458333333334],"coil":[-0.22395833333333334,-0.028645833333333332]}}}};for(const s of Object.values(a))for(const v of Object.values(s))v.url=urls[v.name];return a;})(), images=new Map(), tau=Math.PI*2;
if(typeof Image==='function')for(const [tag,atlas] of Object.entries(bank))for(const v of Object.values(atlas))if(!images.has(v.name)){
// The old atlas is only a fallback. Filtering every cel in idle callbacks
// can block input when the decoder and the raid are both busy.
const im=new Image();im.src=v.url;images.set(v.name,im);
}
const H={queen:202,shark:133,lion:130,clam:127,eel:136};
const bars={queen:-241,shark:-149,lion:-144,clam:-144,eel:-147};
const get=e=>e.typeId.replace(/^tide_/,'');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), P=(p,arr)=>arr[Math.min(arr.length-1,Math.floor(clamp(p,0,.999)*arr.length))];
function bar(e){return bars[get(e)];}
const shaded=new Map();
function surface(im,key,light,flip){
const id=key+':'+light+':'+flip;
if(shaded.has(id))return shaded.get(id);
if(shaded.size>=72)shaded.delete(shaded.keys().next().value);
const tile=document.createElement('canvas'),w=tile.width=im.width,h=tile.height=im.height;
const out=tile.getContext('2d',{willReadFrequently:true});
out.drawImage(im,0,0);
out.globalCompositeOperation='source-atop';
const from=flip<0?w:0,edge=out.createLinearGradient(from,0,w-from,h);
edge.addColorStop(0,light===2?'#b2e6f446':light===1?'#a6d8ee36':'#a1beeb25');
edge.addColorStop(.39,light===2?'#9cdaef20':'#91b5d61e');
edge.addColorStop(.66,'#243c5b20');
edge.addColorStop(1,light===0?'#12284476':'#13284365');
out.fillStyle=edge;out.fillRect(0,0,w,h);
return shaded.set(id,tile).get(id);
}
function plain(c,tag,key,height,flip=1,tilt=0,y=0,light=null){
const f=bank[tag]?.[key]||bank[tag]?.t0;if(!f)return false;
const original=images.get(f.name);if(!original?.complete||!original.naturalWidth)return false;
const base=CourtInk.frame(original,f.name,tag);
const im=light===null?base:surface(base,f.name,light,flip);
c.save();c.translate(0,y);c.scale(flip,1);c.rotate(tilt);
c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
WinterCombat.royalUnder(c,tag,-height*.5,-height*.78,height,flip<0?6:0,tilt);
if(f.cel){
const a=f.cel,g=a.sx*height/289, p=a.origin;
c.drawImage(im,-p[0]*g,-p[1]*g,a.width*g,a.height*g);
}else{
const [x,z,w,h]=f.rect,dy=h*height,dx=dy*original.naturalWidth/original.naturalHeight;
c.drawImage(im,x*height+(w*height-dx)*.5,z*height,dx,dy);
}
WinterCombat.royal(c,tag,-height*.5,-height*.78,height,flip<0?6:0);
c.restore();return true;
}
const faceState=new WeakMap(), angular=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const rates={queen:13,shark:14,lion:15,clam:12,eel:16};
const magic=new Set(['current','breakPearl','crownSeal','huntPearl','prism','echoRing','mirror','pillarWeave','pillarReturn']);
const spokes=[
['R0','Yside',1],['D0','t0',1],['D0','t0',1],['D0','t0',-1],
['L0','Yside',-1],['U0','Yback3',-1],['U0','Yback',1],['U0','Yback3',1]
];
function aimFor(e,cast,moving){
if(e.courtCharge&&Number.isFinite(e.courtCharge.a))return e.courtCharge.a;
if(cast?.points?.length>1){
const [a,b]=cast.points,pt=Math.hypot(a[0]-e.x,a[1]-e.y)<55?b:a;
if(Math.hypot(pt[0]-e.x,pt[1]-e.y)>10)return Math.atan2(pt[1]-e.y,pt[0]-e.x);
}
if(Number.isFinite(cast?.ang))return cast.ang;
if(e.courtAid?.phase==='joined'&&e.courtAwake&&Number.isFinite(e.angle))return e.angle;
if(moving)return Math.atan2(e.vy||0,e.vx||0);
if(e.tideAwake||e.courtAwake||e.courtAid)return e.angle||0;
return null;
}
function bearing(e,t,tag,cast,moving){
let f=faceState.get(e);
if(!f||t<f.time){f={yaw:t>0&&(cast||e.courtAwake||e.tideAwake||e.courtAid)?(aimFor(e,cast,moving)??Math.PI*.5):Math.PI*.5,time:t,hold:0,aim:null,lastCast:null};faceState.set(e,f);}
const dt=clamp(t-f.time,0,.055);f.time=t;
if(cast){if(cast!==f.lastCast||cast.key==='breakPearl'&&cast.remaining>.22){f.aim=aimFor(e,cast,false);f.lastCast=cast;}f.hold=t+.16;}
else f.lastCast=null;
const ideal=cast?f.aim:e.courtCharge?e.courtCharge.a:t<f.hold?f.aim:aimFor(e,null,moving);
if(Number.isFinite(ideal)){
let d=angular(f.yaw,ideal);if(Math.abs(Math.abs(d)-Math.PI)<1e-7)d=Math.PI;
const rate=rates[tag]*(cast||e.courtCharge?1: .73);
const curve=1-Math.exp(-dt*(cast||e.courtCharge?36:23));
if(!cast&&Math.abs(d)<.014)d=0;
f.yaw+=clamp(curve*d,-rate*dt,rate*dt);
}
return f.yaw;
}
function characterPose(e,tag,yaw,k,cast,drive,moving,t){
const f=faceState.get(e),v=(yaw/tau*8+800)%8;
const near=Math.round(v)%8;
if(f.sector==null||Math.abs(angular(f.sector*tau/8,yaw))>tau/8*.64)f.sector=near;
const i=f.sector,queen=tag==='queen';
const [q,g,sign]=spokes[i];
const idle=queen?q:g,flip=queen?1:sign;
if(i===0||i===4||i===1||i===3){
const flank=i===4||i===3?-1:1;
if(drive){
const key=queen&&(cast?.wave||magic.has(cast?.key))?'s':'a';
if((i===0||i===4||k>=.25)&&k<.93){
const frame=k<.19?0:k<.42?3:k<.71?6:9;
return {key:key+frame,flip:flank};
}
}
if(!queen&&tag==='clam'&&e.courtOpen>0&&(i===0||i===4))return {key:'t0',flip:flank};
}
const step=moving&&Math.sin(t*6.4+(e.seed||0))>.34;
const key=step&&!drive?(queen?idle[0]+'1':idle==='t0'?'t3':idle):idle;
return {key,flip};
}
const guardTracks=new WeakMap();
const limits={shark:[.14,.065,8.0],lion:[.18,.052,5.5],clam:[.22,.036,3.5],eel:[.17,.061,6.0]};
const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v);};
function guardMotion(e,tag,t,yaw,pose,cast,k,drive,go){
let f=guardTracks.get(e);
if(!f||t<f.t){f={t,yaw,ended:-100,shift:0,weight:0,flank:1};guardTracks.set(e,f);}
const old=f.t,dt=clamp(t-old,0,.08),turnRate=dt>0?angular(yaw,f.yaw)/dt:0;
f.t=t;f.yaw=yaw;
const [recover,tilt,reach]=limits[tag];
const sector=faceState.get(e).sector;
const flank=sector===4||sector===3||sector===5?-1:sector===2||sector===6?f.flank:1;
if(sector%4!==2)f.flank=flank;
const identity=cast||e.courtCharge||null;
if(drive){
if(identity!==f.identity&&!(e.courtCharge&&!cast)){
f.strikeAngle=yaw;f.ended=-100;
}
f.identity=identity;f.k=k;f.lastActive=t;f.sector=sector;f.flankHold=flank;
f.strikeAngle=yaw;f.charge=!!e.courtCharge;
} else if(f.identity){
if((f.k>=.79||f.charge)&&t-f.lastActive<.14){f.ended=t;}else f.ended=-100;
f.identity=null;f.charge=false;
}
const fallingOff=!drive&&t-f.ended<recover, r=fallingOff?clamp((t-f.ended)/recover,0,1):1;
const yawFrame=fallingOff?f.strikeAngle:yaw;
const visibleSector=fallingOff?f.sector:sector, isRear=visibleSector>=5;
const sign=fallingOff?f.flankHold:flank;
const idle=isRear?(visibleSector===6?'Yback':'Yback3'):visibleSector===0||visibleSector===4?'Yside':'t0';
const phase=drive?(e.courtCharge?1:k):fallingOff?1-r:0;
const low=drive&&phase<.77?Math.sin(Math.PI*clamp((phase-.06)/.77,0,1)):0;
const release=drive?smooth((phase-.61)/.39):fallingOff?1-smooth(r):0;
let frame=idle;
if(drive||fallingOff){
if(!isRear){
if(fallingOff)frame=r<.25?'a6':r<.86?'a9':idle;
else if(phase>=.86)frame='a6';else if(phase>=.47)frame='a3';
else if(!cast&&e.courtCharge)frame='a6';
}
}else if(go&&idle==='t0'){frame=pose.key==='t3'?'t3':'t0';}
const move=go&&!drive&&!fallingOff, clock=t*(tag==='eel'?5.1:6.4)+(e.seed||0);
const settle=(move&&tag!=='eel')?-.80*Math.abs(Math.sin(clock)):0;
const planX=Math.cos(yawFrame)*reach*(release-.31*low);
const planY=Math.sin(yawFrame)*reach*(release-.31*low)*.32;
const lead=Math.sin(yawFrame)*(-.020*clamp(turnRate,-5,5));
const bank=clamp(lead+Math.cos(yawFrame)*tilt*(release-.4*low),-.095,.095);
const a=dt?1-Math.exp(-22*dt):1;
f.shift+=(planX-f.shift)*a;f.weight+=(bank-f.weight)*a;
return {key:frame,flip:(visibleSector===6?1:sign),dx:f.shift,dy:planY+settle,roll:f.weight,yaw:yawFrame,release,wind:low};
}
const radius={queen:54,shark:29,lion:28,clam:36,eel:33};
function floorShadow(c,e,t){
const tag=get(e),r=radius[tag];if(!r)return;
const moving=Math.hypot(e.vx||0,e.vy||0)>15,swim=tag==='queen'||tag==='eel';
const royal=tag==='queen',bearing=royal?(faceState.get(e)?.yaw??e.angle??1.57):0;
const tally=royal&&e.cast?.key==='breakPearl'?Math.min(1,(1-e.cast.remaining/e.cast.duration)*1.8):0;
c.save();c.translate(e.x+(royal?4-3*Math.cos(bearing):swim?9:4),e.y+(swim?8:4));
if(royal){c.globalAlpha*=1-.11*tally;c.scale(.90+.12*Math.abs(Math.cos(bearing))+.045*tally,1);}
c.rotate(royal?.10+.06*Math.sin(2*bearing):.19);
c.scale(1,swim?.30:.25);
const g=c.createRadialGradient(0,0,r*.12,2,0,r);
g.addColorStop(0,swim?'#091a2f8f':'#09182ccc');g.addColorStop(.49,'#091c3257');g.addColorStop(1,'#091a2f00');
c.fillStyle=g;c.beginPath();c.arc(0,0,r,tau,0,true);c.fill();c.restore();
if(swim&&moving){
const angle=Math.atan2(e.vy||0,e.vx||0);
c.save();c.translate(e.x,e.y+4);c.rotate(angle);
for(let j=0;j<2;j++){
const k=(t*1.1+j*.5)%1;
c.globalAlpha=(1-k)*.38;
c.strokeStyle='#a5d9f7';c.lineWidth=1.3;
c.beginPath();c.moveTo(-9-29*k,-12-7*k);c.quadraticCurveTo(-24-25*k,0,-9-29*k,12+7*k);c.stroke();
}
c.restore();
}
}
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
function shell(c,e,t){
 const pulse=still?0:Math.sin(t*3.2);
 c.save();c.translate(0,-52);
 const width=72+pulse*1.3, height=86+pulse*1.1;
 c.lineWidth=2.2;c.lineCap='round';
 const film=c.createRadialGradient(0,-6,22,0,-2,height);
 film.addColorStop(0,'#9dfcff00');film.addColorStop(.68,'#6ef4ff06');film.addColorStop(1,'#9fe5ff49');
 c.beginPath();c.ellipse(0,0,width,height,0,0,tau);c.fillStyle=film;c.fill();
 c.strokeStyle='#74dce994';c.stroke();
 for(let i=0;i<5;i++){
  const a=i*tau/5+.6+(still?0:t*.46);
  c.beginPath();c.ellipse(0,0,width,height,0,a,a+.55);c.strokeStyle='#c4fbff';c.lineWidth=1.6;c.stroke();
  c.save();c.translate(Math.cos(a)*width,Math.sin(a)*height);c.rotate(a);
  c.beginPath();c.moveTo(-3.8,0);c.lineTo(0,-5);c.lineTo(3.8,0);c.lineTo(0,5);c.closePath();
  c.fillStyle='#ffe5aa';c.fill();c.lineWidth=1;c.strokeStyle='#5f5279';c.stroke();c.restore();
 }
 c.restore();
}
function recoil(c,e,t,tag){
 if(still)return;
 const age=t-(e.surgeAt??-5),weight=tag==='queen'?1.8:tag==='clam'?1.25:3.2;
 if(age>=0&&age<.27){
  const hit=age/.27,load=Math.sin(hit*Math.PI*2.1)*Math.exp(-3.35*hit)*e.surgePower;
  const m=weight*load*(e.cast?.royal?.44:1);
  c.translate(m*Math.cos(e.surgeAngle),m*Math.sin(e.surgeAngle)*.74);
  c.rotate(-.0042*m*Math.cos(e.surgeAngle));
 }
 const k=(t-(e.raisedAt??-8))/.62;
 if(k>=0&&k<1){
  c.translate(0,10*Math.exp(-4*k)*Math.cos(k*6.3));
  c.rotate(.024*Math.sin(Math.PI*k));
 }
}
function contact(c,e,t,tag){
 const age=t-(e.surgeAt??-5),heroic=tag==='queen';
 if(age<0||age>.21||!e.hp||still)return;
 const u=age/.21,theta=e.surgeAngle+Math.PI;
 const R=heroic?38:27;
 c.save();c.translate(Math.cos(theta)*R*.83,(heroic?-65:-36)+Math.sin(theta)*R*.45);
 c.globalAlpha*=Math.pow(1-u,1.24);c.rotate(theta);
 const size=(heroic?8:6)*(.76+e.surgePower*.53);
 for(let j=0;j<5;j++){
  c.save();c.rotate((j-2)*.75);c.translate((j%2?6:4)+u*(14+j%3*6),0);
  const length=(1-u*.63)*(j%2?size:size*.8);
  c.fillStyle=j%2?'#fff4c9':e.courtCrown?.active?'#8aeeff':'#ffb587';
  c.beginPath();c.moveTo(0,-1.5);c.lineTo(length,0);c.lineTo(0,1.5);c.lineTo(-length*.28,0);c.closePath();c.fill();c.restore();
 }
 c.fillStyle='#fffacb';c.beginPath();c.arc(0,0,(1-u)*size*.55,0,tau);c.fill();c.restore();
}
function actor(c,e,t){
const tag=get(e),h=H[tag];if(!h)return false;
const ca=e.cast,cl=ca?.key||'',speed=Math.hypot(e.vx||0,e.vy||0),go=speed>15;
const turn=bearing(e,t,tag,ca,go),x=Math.cos(turn),y=Math.sin(turn),seed=e.seed||0;
const drive=!!(ca||e.courtCharge),k=ca?clamp(1-ca.remaining/ca.duration,0,1):e.courtCharge?.left!=null?clamp(1-e.courtCharge.left/.61,0,.999):0;
const pose=characterPose(e,tag,turn,k,ca,drive,go,t);
const guard=tag!=='queen'?guardMotion(e,tag,t,turn,pose,ca,k,drive,go):null;
const load=drive?Math.sin(Math.PI*clamp((k-.06)/.94,0,1)):0;
c.save();
const ground=tag==='queen'?[49,15]:tag==='clam'?[34,12]:[27,9];
c.beginPath();c.ellipse(0,6,ground[0],ground[1],0,0,tau);
if(e.courtOpen>0){c.strokeStyle='#a9f6d2';c.lineWidth=1.7;c.setLineDash([5,5]);c.stroke();c.setLineDash([]);}
if(tag==='queen'&&e.courtCrown?.active&&!e.courtOpen){
shell(c,e,t);

}
if(e.courtAid){
const a=e.courtAid, marching=a.phase==='march';
c.save();c.beginPath();c.ellipse(0,10,41,20,0,0,tau);
c.strokeStyle=a.phase==='joined'?'#ffae89cc':'#ffd695fa';c.lineWidth=2.25;
if(a.phase!=='joined'){c.setLineDash([5,5]);c.lineDashOffset=-t*32;}
c.stroke();c.restore();
if(marching){
c.save();c.translate(0,15);c.rotate(turn);
for(let j=0;j<3;j++){
const lag=(t*38+j*14)%42,d=-30-lag;
c.strokeStyle='#fad6a2';c.globalAlpha=.62-lag*.011;c.lineWidth=2.1;
c.beginPath();c.moveTo(d-3,-8);c.lineTo(d+8,0);c.lineTo(d-3,8);c.stroke();
}
c.restore();
}
}
const clock=t*(go?6.4:3.3)+seed;
const float=tag==='eel', breath=tag==='queen'?0:(float?(go?2:1.25):.38)*Math.sin(clock);
const press=load*(tag==='clam'?2:tag==='queen'?7:5);
c.save();c.translate(guard?guard.dx:x*press,8+breath+(guard?guard.dy:y*press*.36));
recoil(c,e,t,tag);
const light=e.x<1015?1:e.x<1320?2:0;
const wanted=guard||pose;
const newGuard=guard&&CourtGuardEight.draw(c,tag,e,t,guard,ca,k,speed);

const newQueen=tag==='queen'&&QueenRaidEight.draw(c,e,t,turn,ca,k,speed);
let ok=newGuard||newQueen||plain(c,tag,wanted.key,h,wanted.flip,wanted.roll||0,0,light);
if(!ok&&wanted.key!=='t0')ok=plain(c,tag,'t0',h,wanted.flip,wanted.roll||0,0,light);
if(ok&&!newGuard&&guard&&(guard.wind>.24||guard.release>.04)&&!(e.courtOpen>0)){
const props=bank[tag]?.[wanted.key]?.anchors;
const p=tag==='shark'?(props?.anchor_tip||props?.grip):props?.focus;
if(p){
const [ax,ay]=p.map(v=>v*h);
const alpha=.18*guard.wind+.46*guard.release;
const tint={shark:'#ffdcaa',lion:'#ff9fc5',clam:'#ffdea1',eel:'#8cf5eb'}[tag];
c.save();c.scale(wanted.flip,1);c.rotate(wanted.roll);
c.translate(ax,ay);c.globalAlpha=alpha;
c.strokeStyle=tint;c.lineWidth=1.4;
if(tag==='shark'){c.beginPath();c.moveTo(-9,0);c.quadraticCurveTo(0,6,9,0);c.stroke();}
if(tag==='lion'){c.beginPath();c.moveTo(-2,6);c.quadraticCurveTo(4,2,2,-7);c.stroke();}
if(tag==='clam'){c.beginPath();c.ellipse(0,0,8+5*guard.release,5+3*guard.release,0,0,tau);c.stroke();}
if(tag==='eel'){c.beginPath();c.moveTo(-7,2);c.lineTo(-2,-5);c.lineTo(2,0);c.lineTo(6,-4);c.stroke();}
c.restore();
}
}
if(ok&&!guard&&!newQueen&&drive&&k>.17&&e.courtOpen<=0){
const tint={queen:'#bce9ff',shark:'#ffd5a6',lion:'#ffc2d9',clam:'#ffedac',eel:'#9dfff5'}[tag];
const z=cl==='steelRush'?25:tag==='queen'?42:28,high=tag==='shark'?43:tag==='clam'?56:68;
const reach=tag==='eel'?22:14;
c.save();c.translate(x*z,-high+y*11);c.rotate(turn);
c.globalAlpha=.24+.51*load;c.strokeStyle=tint;c.lineWidth=1.35;
c.beginPath();c.arc(3,0,reach*load+3,-1.0,1.0);c.stroke();
c.beginPath();c.moveTo(6,-5);c.lineTo(10+16*load,0);c.lineTo(6,5);c.stroke();
c.restore();
}
if(ok)contact(c,e,t,tag);
c.restore();
c.restore();return ok;
}
function fallen(c,f,t){
const tag=get(f),h=H[tag];if(!h)return;
const life=t-f.time,k=clamp(life/3.9,0,.999);
if(life>18)return;
c.save();c.translate(f.x,f.y);c.globalAlpha=life>14?clamp((18-life)/4,0,1):1;
const key=tag==='queen'?P(k,['F1','G1','F2','G2','F3','F4']):P(clamp(life/2.35,0,.999),['d0','d3','d6','d9']);
if(!CourtGuardEight.fallen(c,tag,f,life))plain(c,tag,key,h,tag==='queen'?1:Math.cos(f.angle)<0?-1:1,0,14);c.restore();
}
function line(c,x,y,X,Y,style,w){c.strokeStyle=style;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();}
function ring(c,x,y,r,color,px=1,dash=[]){c.save();c.strokeStyle=color;c.lineWidth=px;c.setLineDash(dash);c.beginPath();c.arc(x,y,r,0,tau);c.stroke();c.restore();}
function capsule(c,z,col,stroke,k){
c.save();c.translate(z.x,z.y);c.rotate(z.ang);
c.fillStyle=col;c.strokeStyle=stroke;c.lineWidth=2;
c.beginPath();c.roundRect(0,-z.width,z.len,z.width*2,Math.min(z.width,7));c.fill();c.stroke();
c.setLineDash([9,5]);line(c,9,0,z.len-8,0,stroke,1.1);c.setLineDash([]);
if(k>.50){
const x=Math.max(4,z.len-6),sz=6;
line(c,x-sz,-sz,x,0,stroke,2);line(c,x,0,x-sz,sz,stroke,2);
}
c.restore();
}
function danger(c,d,k,impact){
c.save();c.globalAlpha=impact?.76:.57+.35*k;

for(const z of d.zones){
if(z.shape==='line')capsule(c,z,d.color+(impact?'9b':'3d'),d.color,k);
if(z.shape==='fan'){
c.beginPath();c.moveTo(z.x,z.y);c.arc(z.x,z.y,z.r,z.ang-z.half,z.ang+z.half);c.closePath();
c.fillStyle=d.color+(impact?'85':'42');c.strokeStyle=d.color;c.lineWidth=2.4;c.fill();c.stroke();
}
}
for(const z of d.zones)if(z.shape==='disc'){
c.beginPath();c.arc(z.x,z.y,z.r,0,tau);
if(z.inner){c.moveTo(z.x+z.inner,z.y);c.arc(z.x,z.y,z.inner,0,tau,true);}
c.fillStyle=d.color+(impact?'85':'37');c.fill();c.strokeStyle=d.color;c.lineWidth=2.25;c.stroke();
if(!impact){ring(c,z.x,z.y,z.r*(.38+.62*k),d.color,1.1,[4,4]);
if(d.key==='prism'){ring(c,z.x,z.y,z.r*(1-.68*k),d.remaining<=.19?'#fff4b5':'#e4d5ff',3);if(d.remaining<=.19)ring(c,z.x,z.y,z.r+3,'#ffeaa6',2);}if(d.key==='echoRing'){ring(c,z.x,z.y,z.inner,'#96ffe4',3,[8,4]);ring(c,z.x,z.y,z.inner+(z.r-z.inner)*k,'#ffd5df',2.8);}

}
}
if(d.ghost&&!impact){
const z=d.ghost;c.save();c.translate(z.x,z.y);c.rotate(z.ang);
c.setLineDash([7,8]);c.strokeStyle='#e3ecf4b3';c.lineWidth=2;c.strokeRect(0,-z.width,z.len,z.width*2);
c.restore();

}
if(d.halo&&!impact){
ring(c,d.ox,d.oy,52+7*k,'#fff19f',3,[4,4]);ring(c,d.ox,d.oy,45+6*k,'#ffdc82',1.2);

}
if(d.key==='breakPearl'&&Number.isFinite(d.lockX)){
 const x=d.lockX,y=d.lockY+3,cover=d.lockCover,hot=!cover&&!impact&&d.remaining<=.18;
 const col=cover?'#9de9e5':impact&&!d.lockHit?'#baf3d7':hot?'#fff6c3':'#ffd579';
 c.save();c.translate(x,y);c.scale(1,.78);c.lineCap='round';
 // A contracting outer seal lands on the fixed inner gold ticks exactly at release.
 const r=impact?43:39+18*(1-k),turn=.58*(1-k),R=39;
 for(let j=0;j<4;j++){
  const a=j*Math.PI/2+.17,arc=.80;
  c.strokeStyle='#192e48';c.lineWidth=5;c.beginPath();c.arc(0,0,r,a+turn,a+turn+arc);c.stroke();
  c.strokeStyle=col;c.lineWidth=hot?3.4:2.35;c.stroke();
  c.beginPath();c.moveTo(Math.cos(a+.4)*(R-3),Math.sin(a+.4)*(R-3));c.lineTo(Math.cos(a+.4)*(R+3),Math.sin(a+.4)*(R+3));c.stroke();
 }
 c.restore();
}
if(d.safe&&!impact){const z=d.safe;capsule(c,z,'#85e88744','#94ffdc',1);
}
if(d.points)for(const [x,y] of d.points.slice(d.key==='voltLeap'?0:1)){
ring(c,x,y,20+8*k,'#b6fff4',2,[4,3]);
}
if(d.key==='steelRush'&&d.blocked&&!impact){
const z=d.zones[0],x=z.x+Math.cos(z.ang)*z.len,y=z.y+Math.sin(z.ang)*z.len;
ring(c,x,y,18,'#ffdb9d',2,[5,4]);
}
c.restore();return true;
}
function poisons(c,pools,t,l,u,r,b){
c.save();c.textAlign='center';c.font='800 13px sans-serif';
for(const o of pools){
if(o.x+57<l||o.x-57>r||o.y+57<u||o.y-57>b)continue;
const ready=t>=o.arm, q=ready?1:clamp(1-(o.arm-t)/.72,0,1);
c.beginPath();c.arc(o.x,o.y,51,0,tau);c.fillStyle=ready?'#df68bc58':'#f4a4db30';c.fill();
ring(c,o.x,o.y,51,ready?'#ffa5ce':'#ffbce9',2,ready?[]:[6,5]);
ring(c,o.x,o.y,9+39*q,'#fff1f485',1.6,[4,5]);
for(let j=0;j<5;j++){
const a=t*1.7+j*tau/5,x=o.x+25*Math.cos(a),y=o.y+25*Math.sin(a);
ring(c,x,y,2+2.7*q,'#ffe0f1ac',1.2);
}

}
c.restore();
}
let sand=null;
function seeded(n){const x=Math.sin(n*127.17+49.99)*43758.5;return x-Math.floor(x);}
function tile(){
if(sand||typeof document==='undefined')return sand;
sand=document.createElement('canvas');sand.width=sand.height=480;
const c=sand.getContext('2d',{willReadFrequently:true});
for(let i=0;i<950;i++){
const x=seeded(i*3)*480,y=seeded(i*3+1)*480,q=seeded(i*3+2);
c.fillStyle=q>.53?'#9adab42b':'#143a6630';
c.fillRect(x,y,.7+q*1.5,.55+q);
}
for(let i=0;i<45;i++){
const x=seeded(i*9)*480,y=seeded(i*9+5)*480;
c.beginPath();c.ellipse(x,y,7+seeded(i*8)*21,2+seeded(i*8+3)*5,-.31,0,tau);
c.fillStyle=i%3?'#6adead18':'#7bbcd329';c.fill();
}
for(let i=0;i<60;i++){
const x=seeded(i*7+4)*480,y=seeded(i*7+3)*480;
c.beginPath();c.moveTo(x-9,y);c.quadraticCurveTo(x,y-5,x+11,y+1);c.lineWidth=.7;c.strokeStyle='#b7f1dc30';c.stroke();
}
return sand;
}
function texture(c,x,y,w,h){
const t=tile();if(!t)return;
c.save();c.globalAlpha=.65;
for(let xx=Math.floor(x/480)*480;xx<x+w;xx+=480)for(let yy=Math.floor(y/480)*480;yy<y+h;yy+=480)c.drawImage(t,xx,yy);
c.restore();
}
function room(c,r){
c.save();c.beginPath();c.rect(r.x,r.y,r.w,r.h);c.clip();
texture(c,r.x,r.y,r.w,r.h);
const g=c.createLinearGradient(r.x,r.y,r.x,r.y+r.h);
g.addColorStop(0,'#0b294ba9');g.addColorStop(.22,'#14436009');g.addColorStop(.74,'#09585c02');g.addColorStop(1,'#15355889');
c.fillStyle=g;c.fillRect(r.x,r.y,r.w,r.h);
for(let i=0;i<14;i++){
const x=r.x+25+(r.w-50)*seeded(i+98),y=r.y+19+(r.h-38)*seeded(i+44);
if(r.tideKind==='wreck'){line(c,x-6,y,x+5,y-2,'#e2bc814e',2.2);}
else if(r.tideKind==='coral'||r.tideKind==='shell'){ring(c,x,y,2+seeded(i*3)*5,'#f1c6eb87',1);}
else{line(c,x-4,y,x+4,y,'#a5e9de59',1.1);}
}
if(r.tideKind==='palace')for(const [x,y] of [[r.x+38,r.y+38],[r.x+r.w-38,r.y+38],[r.x+38,r.y+r.h-38],[r.x+r.w-38,r.y+r.h-38]]){
ring(c,x,y,14,'#80b6d8',2);ring(c,x,y,21,'#dda9e977',1,[3,4]);
}
c.restore();
}
function livePosts(s){
const e=s.enemies.find(e=>e.typeId==='tide_eel'&&e.hp>0&&!(e.stunTimer>0)&&e.cast?.conductive&&e.cast.remaining>0);
if(!e)return {indices:[],charge:0};
const d=e.cast, ends=d.points?.slice(d.key==='voltLeap'?0:1)||[];
const nodes=TideCourt.activePosts(e),indices=nodes.flatMap(([x,y],i)=>ends.some(([xx,yy])=>Math.hypot(xx-x,yy-y)<1)?[i]:[]);
return {nodes,indices,charge:Math.min(1,Math.max(0,1-d.remaining/d.duration))};
}
function postFloor(c,cam,w,h,s){
const {nodes=TideCourt.posts,indices:lit,charge}=livePosts(s);
for(let i=0;i<nodes.length;i++){
const [x,y]=nodes[i];if(nodes!==TideCourt.posts&&!lit.includes(i))continue;
if(Math.abs(x-cam.x)>w*.5+55||Math.abs(y-cam.y)>h*.5+55)continue;
const active=lit.includes(i),a=active?.80+.18*charge:.28;
c.save();c.globalAlpha=a;
ring(c,x,y,27,active?'#a1fff4':'#90dfcf',active?3:1.35,[6,5]);
ring(c,x,y,35,active?'#8cf3e2':'#77cabc',1.1,[3,8]);
if(active){
 const glow=c.createRadialGradient(x,y,3,x,y,49);
 glow.addColorStop(0,'#caffed75');glow.addColorStop(.53,'#48e9c859');glow.addColorStop(1,'#48e9c800');
 c.fillStyle=glow;c.fillRect(x-49,y-49,98,98);
 ring(c,x,y,25,'#d7fff4',2.1);
 for(let j=0;j<4;j++){
  const ang=j*Math.PI*.5, r=38;
  line(c,x+29*Math.cos(ang),y+29*Math.sin(ang),x+r*Math.cos(ang),y+r*Math.sin(ang),'#b6ffee',1.9);
 }
}
c.restore();
}
}
function cinema(c,key,h){
const a=bank.queen[key]?.cel;
if(!a||!plain(c,'queen',key,h))return null;
const g=a.sx*h/289;
return {pearl:[(a.pearl[0]-a.origin[0])*g,(a.pearl[1]-a.origin[1])*g],
head:[(a.head[0]-a.origin[0])*g,(a.head[1]-a.origin[1])*g]};
}
function classicGuard(c,e,t,a){
const i=(Math.round(a/(Math.PI*.25))%8+8)%8,[,key,flip]=spokes[i];
plain(c,'shark',e.cast?(e.cast.remaining<.2?'a6':'a3'):key,202,flip);
}
return {classicGuard,poisons,actor,bar,floorShadow,fallen,cinema,danger,prepareSand:tile,texture,room,postFloor,livePosts,portrait:(tag,key='t0')=>bank[tag]?.[key]?.url,
portraitInto(node,tag,key='t0'){const fresh=CourtGuardEight.at(tag);if(node&&fresh){node.src=fresh;return;}const f=bank[tag]?.[key]||bank[tag]?.t0;if(f)CourtInk.portrait(node,images.get(f.name),f.name,tag,f.url);}};
})();
const CourtFinale=(()=>{
const $=id=>document.getElementById(id), urls=[CourtMedia[161],"/court/scene-0.webp","/court/scene-1.webp",CourtMedia[162],"/court/scene-2.webp","/court/scene-3.webp"];
const stills=[];
function preload(){if(stills.length)return;for(const url of urls){const im=new Image();im.src=url;stills.push(im);}}
document.addEventListener('court-preload',preload);

const captions=['女王在贝壳王座上俯视来人。','女王失衡，一手伸向地面。','女王撑地稳住身形。','裂珠映出汐鲸和三位同伴。','女王收珠入怀。','女王抱紧裂珠回望。'];
const durations=[3000,2100,2400,2400,2600,3000];
let active=false, clock=0, seq=0;
function start(inRaid) {
 preload();const d=$('courtFinale'),paper=$('finaleStill');
 if(!inRaid||!d||d.open||active||!paper)return false;
 const token=++seq;
 active=true;
 const showing=()=>d.open&&token===seq;
 d.dataset.mode='raid';d.dataset.kind='defeat';d.dataset.frame='loading';
 paper.hidden=true;d.setAttribute('aria-label','裂珠');
 d.onclose=()=>{
   if(d.open||token!==seq)return;
   ++seq;clearTimeout(clock);active=false;
   paper.hidden=true;paper.removeAttribute('src');Music.afterFilm();
 };
 function frame(i){
   if(!showing())return;
   if(i>=stills.length){d.close();return}
   if(!stills[i]?.naturalWidth){frame(i+1);return}
   d.dataset.frame=String(i);paper.src=stills[i].src;paper.alt=captions[i];paper.hidden=false;
   clock=setTimeout(()=>frame(i+1),durations[i]);
 }
 d.showModal();$('finaleSkip').focus();Music.finale('defeat');
 clock=setTimeout(()=>{if(showing())frame(1)},2400);
 Promise.allSettled(stills.slice(1).map(im=>im.decode())).then(()=>{
   if(!showing()||d.dataset.frame!=='loading')return;
   clearTimeout(clock);frame(1);
 });
 return true;
}
document.addEventListener('keydown',e=>{const gear=$('courtQuickSettings');if(e.key==='Escape'&&gear?.open){gear.open=false;gear.querySelector('summary')?.focus();}});
return {start,endRaid(){if(active&&$('courtFinale')?.open)$('courtFinale').close()},inRaid:()=>active&&!!$('courtFinale')?.open};
})();

const PearlEcho=(()=>{
const $=id=>document.getElementById(id),pi=Math.PI,ta=2*pi,roles=Object.entries(TideCourt.role),short=['鲨卫','狮鱼','砗磲','电鳗'];
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),color=['#99f5f1','#d4b2ff','#ffaacf'];
const ink='#14203f';
const char=t=>t==='shark'?'钢':t==='lion'?'毒':t==='clam'?'光':'雷';
let quiet=false;
const fixed=(el,v)=>{if(el&&el.textContent!==v)el.textContent=v;};
function deck(){
const home=$('echoHome');if(!home)return;
document.dispatchEvent(new Event('court-preload'));CourtAccount.refresh(true);home.classList.remove('hidden');$('toastWrap').replaceChildren();
$('lobbyView').classList.add('courtLanding');
home.scrollTop=0;CourtArt.portraitInto($('qLead'),'queen');CourtVisuals.lobby();
if(typeof requestIdleCallback==='function')requestIdleCallback(()=>{if(!home.classList.contains('hidden'))CourtArt.prepareSand()});
const claimed=CourtRewards.status().red;
fixed($('deepTideEntryBtn'),Cloud.getSession().loggedIn?'开始下潜　›':'登录后下潜　›');
fixed($('courtSaveHint'),Cloud.getSession().loggedIn?'战备 10–14 · 单人':'登录后可挑战');
fixed(home.querySelector('.echoBrief strong'),claimed?'撤离提示':'首胜奖励');
fixed($('firstCatch'),claimed?'编号藏品和专属饰品须成功撤离才能获得':'王匣额外保底一件大红，带出后入库');

warning();
}
function warning(){
const el=$('echoWarning');if(!el)return;
const on=App.warningsOn();
el.setAttribute('aria-pressed',String(on));fixed(el,on?'攻击预警开 · 随机掉落 ×'+WARNING_DROP_RATE:'攻击预警关 · 正常掉落');
}
function start(){if(!RaidEngine.isRunning())App.enterDeepTide();}
function setup(){
if(!$('echoHome'))return;
quiet=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
for(const [i,[id,r]] of roles.entries()){
const row=document.createElement('figure');row.className='echo-castface';row.style.setProperty('--tint',r.color);
row.innerHTML='<span><img alt=""></span><b>'+short[i]+'</b>';
CourtArt.portraitInto(row.querySelector('img'),r.tag);
$('echoGuardList').append(row);
}
menu();
}
window.addEventListener('DOMContentLoaded',setup);
function menu(){$('echoHome').classList.add('hidden');$('lobbyView').classList.remove('courtLanding');}

function readout(s,b,inHall,leashDelay=3){
const alive=b?.hp>0&&!s.ended,leash=b?.courtLeash;
const recovering=alive&&!!leash?.healing,grace=alive&&!inHall&&!recovering&&leash?.outside>0?Math.max(0,leashDelay-leash.outside):null;
const active=inHall&&alive&&b.tideAwake&&!recovering;
const guards=roles.map(([id])=>s.enemies.find(e=>e.typeId===id&&e.hp>0));
const order=guards.map(e=>!e?'破':e.courtAid?.phase==='joined'?'战':e.courtAid?'援':'守');
const hue=color[b?.tidePhase||0],p=s.player,c=b?.cast;
const pressing=active&&c?.key==='prism'&&c.remaining<=.19&&p.dashCd<=0&&c.canCounter;
const deadline=active&&(b.courtOpen>0||c);
const progress=!deadline?0:b.courtOpen>0?Math.min(1,b.courtOpen/1.22):clamp(1-c.remaining/c.duration,0,1);
const rem=(p.courtShieldLockUntil||0)-s.time;
const hazard=rem>0?'碎盾 '+rem.toFixed(1)+'s':p.courtVenom>0?'中毒':'';
const hint=recovering?'脱战回血':grace!==null?'离殿 '+grace.toFixed(1)+'s':hazard;

const rite=s.courtRite,seconds=rite&&b?.hp>0&&!s.ended?Math.max(0,rite.next-s.time):null;
const castFlash=seconds!==null&&s.time-rite.last<1.10;
const boosts=guards.reduce((sum,e)=>sum+(e&&b?.hp>0?1:0),0);
return {order,seconds,castFlash,recovering,grace,boosts,revived:rite?.revived||0,restored:rite?.restored||0,queenAlive:b?.hp>0,
active:!!active,hue,stage:b?.tidePhase||0,percent:b?.hp>0?Math.ceil(100*b.hp/b.maxHp):0,
hint,progress,light:b?.courtOpen>0||!!c?.counter,pressing,exiting:!!s.activeExtractZone};
}
function present(m){
const root=$('echoPanel');if(!root)return;
root.classList.toggle('quiet',!m.active);root.classList.toggle('hidden',m.exiting||(!m.active&&m.seconds===null&&!m.hint));
root.classList.toggle('royalHeal',m.recovering);
root.style.setProperty('--echo-hue',m.light?'#9effc5':m.hue);
fixed($('echoBoss'),DeepTide.phaseNames[m.stage]+'  '+m.percent+'%');
$('echoHealth').style.transform='scaleX('+m.percent/100+')';
fixed($('echoCast'),m.hint);
$('echoTiming').style.transform='scaleX('+m.progress+')';
$('echoCast').classList.toggle('opening',m.light||m.recovering);$('dashBtn').classList.toggle('goldFlash',!!m.pressing);

const rite=$('echoRite'),link=$('echoLinks'),beat=$('echoBeat'),bar=$('echoRiteBar');
root.classList.toggle('riteLive',m.seconds!==null);
root.classList.toggle('ritePulse',m.castFlash);
root.classList.toggle('riteSoon',m.seconds!==null&&m.seconds<2);
fixed(link,'增益 '+m.boosts+'/4');
fixed(beat,m.castFlash?(m.revived||m.restored?'复活 '+m.revived+' · 回满 '+m.restored:'已回生 · 四域满血'):m.seconds!==null?'潮冠回生 '+m.seconds.toFixed(1)+'s':'交战后每 10 秒回生');
bar.style.transform='scaleX('+(m.seconds===null?0:1-m.seconds/10)+')';
for(let i=0;i<4;i++){
const el=$('eg'+i),t=m.order[i],id=roles[i][0],g=TideCourt.rite[id];
el.dataset.state=t;el.classList.toggle('boostOff',!m.queenAlive||t==='破');
el.style.setProperty('--link',roles[i][1].color);el.title=short[i]+' · '+t;
fixed(el,m.seconds===null?short[i]+t:short[i]+g.word+(t==='破'?' ×':''));
}
}
const oval=(c,x,y,w,h,fill,stroke,px=1)=>{
c.beginPath();c.ellipse(x,y,w,h,0,0,ta);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=px;c.stroke();}
};
const shine=(c,x,y,r,col)=>{c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x+r*.1,y-r*.13,x+r*.78,y);c.quadraticCurveTo(x+r*.1,y+r*.13,x,y+r);c.quadraticCurveTo(x-r*.1,y+r*.13,x-r*.78,y);c.quadraticCurveTo(x-r*.1,y-r*.13,x,y-r);c.fillStyle=col;c.fill();};
const beams={};
let ringPlate;
function seal(c,hue){
 const d=DeepTide.artScale(c);
 if(!ringPlate||ringPlate.hue!==hue||ringPlate.d!==d){
   const cv=document.createElement('canvas');cv.width=664*d;cv.height=544*d;
   const g=cv.getContext('2d');g.setTransform(d,0,0,d,-828*d,-505*d);
   drawSeal(g,hue);
   ringPlate={hue,d,cv};
 }
 c.drawImage(ringPlate.cv,828,505,664,544);
}
function drawSeal(c,hue){
c.save();c.beginPath();c.rect(828,505,664,544);c.clip();
const glow=c.createRadialGradient(1160,740,20,1160,777,364);glow.addColorStop(0,hue+'22');glow.addColorStop(.62,'#112b5038');glow.addColorStop(1,'#080f3892');
c.fillStyle=glow;c.fillRect(828,505,664,544);
c.translate(1160,777);c.scale(1,.83);
for(const radius of [117,128,203,207,247,254])oval(c,0,0,radius,radius,null,radius===247?hue+'94':'#edd39e67',radius===247?2.4:1.1);
for(let i=0;i<24;i++){
c.save();c.rotate(i*ta/24);
c.beginPath();c.moveTo(0,-246);c.quadraticCurveTo(20,-215,26,-201);c.quadraticCurveTo(5,-213,0,-226);c.quadraticCurveTo(-5,-213,-26,-201);c.quadraticCurveTo(-20,-215,0,-246);c.closePath();
c.fillStyle=i%3?'#c4aaef23':'#8fe9f53d';c.fill();c.strokeStyle='#e1d8a15e';c.lineWidth=1.25;c.stroke();
if(i%3===0){shine(c,0,-217,9,'#efffc8bc');}
if(i%2===0){c.beginPath();c.moveTo(0,-128);c.quadraticCurveTo(-37,-171,0,-198);c.quadraticCurveTo(37,-171,0,-128);c.strokeStyle=hue+'53';c.stroke();}c.restore();
}
c.restore();
}
function floor(c,s,w,h,low){
const t=quiet?0:s.time,cam=s.camera,visible=(x,y,p)=>Math.abs(cam.x-x)<w/2+p&&Math.abs(cam.y-y)<h/2+p;
const q=s.enemies.find(e=>e.typeId==='tide_queen'&&e.hp>0),hue=q?color[q.tidePhase||0]:'#aeffd6';
c.save();
if(Math.abs(cam.x-1160)<w/2+340&&Math.abs(cam.y-777)<h/2+280){
seal(c,hue);
for(let i=0;i<4;i++){
const x=i%2?1418:902,y=i<2?577:976,cfg=roles[i][1],e=s.enemies.find(a=>a.typeId===roles[i][0]&&a.hp>0);
const col=e?cfg.color:'#617696';c.save();c.translate(x,y);c.rotate(.785);
c.fillStyle='#102e51b0';c.strokeStyle=col;c.lineWidth=2;c.fillRect(-15,-15,30,30);c.strokeRect(-15,-15,30,30);c.restore();
if(e)shine(c,x,y,9+(e.courtAid?Math.sin(t*7)*3:0),col);else{c.beginPath();c.moveTo(x-7,y+6);c.lineTo(x+8,y-8);c.strokeStyle='#b6c1d1';c.stroke();}
}
}
if(!low){
const x0=Math.max(0,cam.x-w*.5),y0=Math.max(0,cam.y-h*.5),x1=Math.min(s.map.W,cam.x+w*.5),y1=Math.min(s.map.H,cam.y+h*.5);
for(let n=Math.floor((x0-.24*y1)/236);n<=Math.ceil((x1-.24*y0)/236);n++){
const x=n*236+32*Math.sin(t*.46+n*6.1)+y0*.24,offset=(y1-y0)*.24;
const g=c.createLinearGradient(x,y0,x+offset,y1);g.addColorStop(0,'#affffa20');g.addColorStop(1,'#ddfffa02');
for(let i=0;i<2;i++){const start=x+i*48,ww=i===0?29:6;
c.beginPath();c.moveTo(start,y0);c.lineTo(start+ww,y0);c.lineTo(start+offset+ww*1.7,y1);c.lineTo(start+offset,y1);c.closePath();c.fillStyle=g;c.fill();}
}
for(let k=0;k<9;k++){
const xx=(((k*583+t*(11+k))%2600)+2600)%2600-135,yy=205+189*k+42*Math.sin(t*.36+k*2);
if(!visible(xx,yy,120))continue;
const dx=xx-s.player.x,dy=yy-s.player.y,alarm=quiet?0:clamp((159-Math.hypot(dx,dy))/119,0,1);
const inCourt=xx>832&&xx<1488&&yy>512&&yy<1040;
if(inCourt&&s.courtRite&&!s.bossKilled)continue;
for(let j=0;j<4;j++){
 const fin=Math.sin(t*(6.5+alarm*4)+k+j*.84),jump=alarm*(j%2?1:-1);
 const x=xx-j*25+alarm*(17+j*2.2),y=yy+Math.sin(t*.86+j)*10+((j%2)*2-1)*j*6+jump*(23+j*4);
 c.save();c.translate(x,y);c.rotate(-.11+.14*Math.cos(t*.86+j)+jump*.32);
 const d=.77+.12*((k+j)%3);c.scale(d,d);c.globalAlpha=.56;
 c.beginPath();c.moveTo(-6,-1);c.quadraticCurveTo(-12,-4+fin,-15,-5+fin*2);
 c.quadraticCurveTo(-13,fin,-15,5+fin);c.lineTo(-6,1);c.closePath();
 c.fillStyle=k%2?'#c28491':'#4eacb7';c.fill();c.strokeStyle='#10354d';c.lineWidth=1.15;c.stroke();
 c.beginPath();c.moveTo(12,0);c.bezierCurveTo(9,-6,2,-6,-8,-1);c.quadraticCurveTo(1,8,12,0);c.closePath();
 c.fillStyle=k%2?'#ecb97f':'#699eb5';c.fill();c.stroke();
 c.beginPath();c.moveTo(-4,0);c.quadraticCurveTo(1,-3,5,-2);c.strokeStyle='#b2f7e9';c.lineWidth=1.25;c.stroke();
 oval(c,7,-.8,1,1,'#112b44');c.restore();

}
}
for(let j=0;j<18;j++){
const x=cam.x-w*.5+((j*129.121+Math.cos(t*.3+j)*6)%w+w)%w,y=cam.y-h*.5+((j*141.53-t*10)%h+h)%h;
if(x>0&&y>0&&x<2320&&y<1870)shine(c,x,y,2+2*Math.cos(t*1.3+j),'#c6fff99d');
}
}
c.restore();
}
function focus(c,s,z){
const q=s.enemies.find(e=>e.typeId==='tide_queen'&&e.hp>0);if(!q)return;
const p=s.player,t=s.time,cast=q.cast,S=s.courtReflection;
if(q.courtLeash?.healing&&Math.abs(q.x-p.x)<650&&Math.abs(q.y-p.y)<640){
c.save();
const phase=quiet?.6:t*1.3%1;
c.globalAlpha=.85-phase*.48;
oval(c,q.x,q.y+11,56+phase*36,15+phase*12,null,'#a3ffdf',2.4);
for(let i=0;i<3;i++){
const a=i*ta/3+t*.85;
shine(c,q.x+64*Math.cos(a),q.y-28-12*Math.sin(a)-42*phase,6,'#d6ffe1');
}
c.restore();
}
if(s.courtRite&&Math.abs(q.x-p.x)<670&&Math.abs(q.y-p.y)<660){
const stamp=t-s.courtRite.last,soon=s.courtRite.next-t<2;
c.save();
for(const [i,[id,g]] of roles.entries()){
if(!s.enemies.some(e=>e.typeId===id&&e.hp>0))continue;
const a=pi*(.23+.5*i)+(quiet?0:.09*Math.sin(t*1.45));
const x=q.x+Math.cos(a)*82,y=q.y+Math.sin(a)*24-13;
c.globalAlpha=.9;shine(c,x,y,soon?9:6,g.color);
}
if(stamp<.85){
c.globalAlpha=1-stamp/.85;
const k=1+stamp*1.5;
oval(c,q.x,q.y-18,57*k,34*k,null,'#dbbbff',3);
oval(c,q.x,q.y-18,45*k,26*k,null,'#b5fff6',1.25);
}
c.restore();
}
if(S&&t-S.at<.55){
const k=clamp((t-S.at)/.42,0,1),hx=(S.x+S.toX)/2+74,hy=(S.y+S.toY)/2-65;
c.save();c.globalAlpha=1-clamp((t-S.at-.27)/.28,0,1);c.lineCap='round';c.beginPath();c.moveTo(S.x,S.y);c.quadraticCurveTo(hx,hy,S.toX,S.toY);c.strokeStyle='#65f6da9c';c.lineWidth=6;c.stroke();c.strokeStyle='#defef8';c.lineWidth=2;c.stroke();
shine(c,(1-k)*(1-k)*S.x+2*k*(1-k)*hx+k*k*S.toX,(1-k)*(1-k)*S.y+2*k*(1-k)*hy+k*k*S.toY,16,'#fff7bd');c.restore();
}
if(!cast||!q.tideAwake||Math.abs(q.x-p.x)>660||Math.abs(q.y-p.y)>610)return;
c.save();c.translate(p.x,p.y+11);
if(cast.wave){
const g=cast.wave.gap,v=cast.wave.vert,d=v?g.x+g.w*.5-p.x:g.y+g.h*.5-p.y;
if(Math.abs(d)>(v?g.w:g.h)/2-3){
c.rotate(v?d<0?pi:0:d<0?-pi/2:pi/2);
c.lineWidth=3/z;c.strokeStyle='#133d47';c.fillStyle='#9dffd7';c.lineJoin='round';
c.beginPath();c.moveTo(30,-8);c.lineTo(45,0);c.lineTo(30,8);c.lineTo(35,0);c.closePath();c.stroke();c.fill();
}else oval(c,0,0,27,13,null,'#95ffd7',3);
}
if(cast.key==='prism'&&cast.canCounter){
const ready=cast.remaining<=.19&&p.dashCd<=0;
c.strokeStyle='#0c1a42';c.lineWidth=6/z;c.beginPath();c.arc(0,0,30,-pi/2,ta*(1-cast.remaining/cast.duration)-pi/2);c.stroke();
c.strokeStyle=ready?'#ffe699':'#bdeaff';c.lineWidth=3/z;c.stroke();if(ready){shine(c,0,30,10,'#ffe997');}
}
c.restore();
}
function routes(c,s,sx,sy){
c.save();c.lineWidth=1.35;
for(let i=0;i<4;i++){
const [id,cfg]=roles[i],e=s.enemies.find(e=>e.hp>0&&e.typeId===id);if(!e)continue;
if(!e.courtAid)oval(c,cfg.x*sx,cfg.y*sy,3.5,3.5,cfg.color,'#1c2545',1.4);
}
c.restore();
}
return {deck,start,menu,floor,focus,routes,readout,present,warning};
})();
