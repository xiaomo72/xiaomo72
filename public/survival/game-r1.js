
const diagrams=["./media/port-log-a-r1.webp", "./media/port-log-b-r1.webp"];
const INK='#191b35', SK='#ffd6ad', SH='#dc8c84', WHT='#fff1d2', ICE='#9bf2ef', GOLD='#ffcc78', TOX='#e5f77b', ALARM='#ff856f';
const pal=[
 ['#1a2949','#31589a','#527fc0','#90cbe9','#eef9dc','#6ce6f1'],
 ['#4b3a69','#8677a5','#c2b4e0','#ede0f1','#fcf2e7','#d1a4fb'],
 ['#442f62','#775298','#a875c7','#de9cd9','#e4c4ff','#ffda80'],
 ['#622e48','#9c4e45','#d57c4e','#ffa963','#ffdb9a','#ffa776']];
let b, originX=0,originY=0;
function R(x,y,w,h,c){if(w<=0||h<=0)return;b.fillStyle=c;b.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function L(x,y,X,Y,c,w=1){const n=Math.max(1,Math.abs(X-x),Math.abs(Y-y));for(let i=0;i<=n;i++)R(x+(X-x)*i/n,y+(Y-y)*i/n,w,w,c)}
function P(c,...v){let a=[];for(let i=0;i<v.length;i+=2)a.push([v[i],v[i+1]]);let y0=Math.ceil(Math.min(...a.map(p=>p[1]))),y1=Math.ceil(Math.max(...a.map(p=>p[1])));for(let y=y0;y<y1;y++){let z=[];for(let i=0,j=a.length-1;i<a.length;j=i++){const A=a[i],B=a[j],h=y+.5;if((A[1]>h)!=(B[1]>h))z.push(A[0]+(B[0]-A[0])*(h-A[1])/(B[1]-A[1]));}z.sort((a,b)=>a-b);for(let i=1;i<z.length;i+=2){let u=Math.ceil(z[i-1]-.5),v=Math.ceil(z[i]-.5);R(u,y,v-u,1,c)}}}
function O(c,...v){P(c,...v);for(let i=0;i<v.length;i+=2){let j=(i+2)%v.length;L(v[i],v[i+1],v[j],v[j+1],INK)}}
function E(x,y,rx,ry,c){for(let j=-ry;j<=ry;j++){let h=Math.round(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry))));R(x-h,y+j,h*2+1,1,c)}}
function path(c,w,a){for(let i=2;i<a.length;i+=2)L(a[i-2],a[i-1],a[i],a[i+1],c,w)}
function star(x,y,c,n=2){R(x-n,y,n*2+1,1,c);R(x,y-n,1,n*2+1,c)}
// Additional marine enemies: art and combat use a shared cue shape.
const NEW_MOBS={
 4:{name:'碎冠海胆',hp:6,speed:41,r:8,range:108,wind:.62,cool:1.45,shadow:12,tip:'散射棘刺，留在地板上。看见青色圆圈，别往圈里走。'},
 5:{name:'偏灯鮟鱇',hp:6,speed:46,r:8,range:148,wind:.72,cool:1.55,shadow:15,tip:'亮灯锁定直线。看到黄光，向侧面躲，或利用机组挡住。'},
 6:{name:'断臂海星',hp:5,speed:54,r:8,range:48,wind:.48,cool:1.18,shadow:15,tip:'断臂带起紫色扇扫。退开或从背面绕过去。'},
 7:{name:'鼓棘河豚',hp:8,speed:43,r:8,range:46,wind:.82,cool:1.42,shadow:13,tip:'会鼓胀，白金圆圈充满后炸开。离圈或用掩体挡，不必近身硬打。'},
 8:{name:'裂墨章鱼',hp:6,speed:48,r:8,range:106,wind:.72,cool:1.65,shadow:14,tip:'锁定你脚下的位置留下墨圈；墨只减速不遮眼，开闸可冲走水里的墨。'},
 9:{name:'护潮盾贝',hp:10,speed:38,r:9,range:104,wind:.74,cool:1.95,shadow:15,tip:'张壳发出珍珠庇护波，给附近友军套上吸收护盾；优先集火击破。'},
 10:{name:'潜袭矛鱿',hp:6,speed:59,r:7,range:136,wind:.58,cool:1.38,shadow:12,tip:'亮起绯青标枪轨迹后高速二段突刺；横向闪避可轻松触发极限闪避反打。'},
 11:{name:'铁锚重钳虾',hp:14,speed:36,r:11,range:72,wind:.75,cool:1.78,shadow:18,tip:'重装小队长，高举铁锚砸地引发十字裂纹震波；向斜角走位或极限闪避反击。'}
};
const WAVE_MIX=[{}, {3:4,8:7}, {4:4,6:10,7:8,9:9,11:4,13:10,14:7,16:4}, {5:4,8:6,10:9,12:8,14:10,16:11,17:9,19:6,21:7,22:5,23:10}, {3:4,6:9,7:6,10:7,13:10,15:11,18:8,20:4,22:9,24:6,26:10,27:11,29:5,31:8}];
const ELITE_AFFIXES={
 volt:{tag:'⚡雷涌',col:'#6ce8ff',glow:'#32b8ff',hp:1.65,spd:1.06,cool:.94,desc:'击破时引发延迟雷环，注意撤离青圈。'},
 armor:{tag:'🛡铁壳',col:'#ffd57a',glow:'#f0ad4e',hp:1.45,spd:.96,cool:1,shield:.68,desc:'自带高额吸收护盾，破盾瞬间触发硬直与暴击窗口。'},
 frenzy:{tag:'🔥狂潮',col:'#ff7e7a',glow:'#ff4d5a',hp:1.5,spd:1.24,cool:.78,desc:'高速高攻频狂暴异变，移速快且带猩红残影。'},
 frost:{tag:'❄霜核',col:'#a8f6ff',glow:'#68d8f8',hp:1.6,spd:1,cool:.95,desc:'死后留下短时低温冰环，踩入减速。'}
};
const ELITE_KEYS=['volt','armor','frenzy','frost'];
function spawnKind(w,a){
 const old=w===1?[0,0,0,2,0,1,0,3,1,2,0,1][a%12]:[0,2,1,0,3,0,2,1,3,0,1,2][(a+w)%12];
 return WAVE_MIX[w][a%[0,12,18,25,33][w]]??old
}
function mutantArt(id,step,pose,act,age){
 const f=step*PI/4,beat=Math.sin(f),wind=pose===2&&act===1,hit=pose===2&&act===2;
 b.save();b.translate(pose===3?-2:0,age?age:0);
 if(age)b.scale(1-age*.11,1-age*.14);
 if(id===4){
  const cy=-11+Math.round(beat),r=wind?19:hit?14:16;
  for(let i=0;i<12;i++){
   const a=i*TA/12+f*.075,rr=r+(i%3===0?3:0),s=Math.cos(a),c=Math.sin(a);
   O(i%3===0?'#abd3a6':'#54786c',s*8-c*2,cy+c*6+s*2,s*rr,cy+c*rr*.70,s*8+c*2,cy+c*6-s*2);
   if(i%3===0)R(s*rr,cy+c*rr*.70,2,2,wind?'#efffd2':'#b0dac9');
  }
  O('#315859',-13,cy-3,-9,cy-9,-4,cy-11,4,cy-11,10,cy-8,13,cy-3,11,cy+4,5,cy+8,-6,cy+8,-11,cy+4);
  P('#649765',-10,cy-5,-5,cy-9,4,cy-9,8,cy-6,4,cy-4,-5,cy-3);
  path('#d0bc94',1,[-3,cy-10,-1,cy-6,-4,cy-4,0,cy-1,-2,cy+2]);
  for(const d of [-6,4]){R(d,cy,4,4,INK);R(d+1,cy+1,2,2,wind?WHT:'#bbdf9e')}
  R(-3,cy+5,7,1,'#213f4a');R(5,cy+4,4,2,'#90a47d')
 }else if(id===5){
  anglerRedraw(step,pose,act)
 }else if(id===6){
  seaStarRedraw(step,pose,act)
 }else if(id===7)pufferInk(beat,wind,hit);
 else if(id===8)octopusInk(f,wind,hit);
 else if(id===9)clamInk(beat,wind,hit);
 else if(id===10)squidInk(f,wind,hit);
 else anchorInk(beat,wind,hit);
 b.restore()
}
// Three-quarter sprites use chunky texture clusters and restrained highlights at actual play scale.
function anglerRedraw(step,pose,act){
 const f=step*PI/4,wave=Math.sin(f),swing=Math.cos(f),wind=pose===2&&act===1,hit=pose===2&&act===2;
 const z=Math.round(wave*.9)-(wind?1:0),dy=wind?-3:hit?4:Math.round(wave*.6);
 const tx=Math.round(2.7*swing),reach=wind?1:hit?6:0;
 // Far tail and underside predate body, so the belly occludes their joints.
 O('#25354d',-14,-9+z,-23,-12+tx,-28,-17+tx,-27,-8+tx,-31,-6+tx,-25,-1+tx,-18,-4+z);
 P('#355668',-22,-11+tx,-28,-16+tx,-27,-9+tx,-21,-7+tx,-17,-6+z);
 L(-26,-9+tx,-21,-9+Math.round(tx*.5),'#587c7a');
 R(-26,-7+tx,2,1,'#a18176');R(-24,-6+tx,2,1,'#735877');
 O('#334563',-14,-17+z,-12,-21+z,-9,-25+z,-5,-26+z,-5,-22+z,-1,-26+z,3,-22+z,3,-18+z);
 L(-11,-21+z,-7,-23+z,'#628d87');L(-5,-22+z,-2,-22+z,'#57747a');
 O('#23334b',-20,-9+z,-18,-4+z,-11,-1+z,-3,1+z,7,1+z,16,-3+z,20,-9+z,18,-14+z,0,-17+z,-14,-15+z);
 // Bulbous near cheek, creased gill, worn scales and irregular fleshy lips.
 O('#3e626d',-23,-13+z,-19,-18+z,-13,-23+z,-7,-25+z,3,-25+z,11,-23+z,17,-19+z,22,-16+z,24+reach*.5,-12+z,21,-7+z,15,-2+z,7,0+z,-3,-1+z,-13,-5+z,-20,-8+z);
 P('#557982',-22,-13+z,-17,-18+z,-12,-22+z,-6,-24+z,2,-24+z,11,-22+z,16,-18+z,10,-16+z,4,-17+z,-2,-13+z,-9,-13+z,-16,-10+z);
 P('#769c96',-19,-15+z,-15,-19+z,-9,-22+z,-4,-23+z,1,-23+z,4,-22+z,0,-20+z,-6,-20+z,-12,-17+z,-16,-15+z);
 P('#55706e',-16,-8+z,-8,-11+z,-5,-9+z,0,-10+z,5,-8+z,9,-5+z,6,-2+z,-4,-2+z,-10,-4+z);
 P('#637e78',-11,-7+z,-6,-8+z,-2,-7+z,3,-8+z,6,-5+z,4,-4+z,-3,-4+z,-8,-5+z);
 // Scales read as hard clusters rather than a noisy texture filter.
 for(const [x,y,c,l] of [[-17,-16,'#87a59a',3],[-14,-15,'#63968d',4],[-11,-17,'#7da099',2],[-13,-20,'#8ba293',3],[-2,-23,'#90a699',3],[3,-22,'#718f9b',2],[9,-21,'#698f8d',3],[-16,-11,'#4e7984',3],[-10,-13,'#6a8c83',3],[-14,-7,'#344e62',4],[-8,-4,'#426676',3],[1,-6,'#728d83',3],[7,-18,'#748f87',2]])R(x,y+z,l,1,c);
 path('#253a50',2,[-9,-19+z,-11,-16+z,-11,-12+z,-8,-9+z]);
 path('#79958a',1,[-7,-18+z,-9,-15+z,-9,-12+z,-7,-10+z]);
 path('#87637d',1,[-20,-12+z,-16,-13+z,-14,-11+z,-13,-12+z]);R(-18,-12+z,2,1,'#ae8b88');
 // Fins sit on the near side of the cheek. Two values create an actual plane.
 const fin=Math.round(1.8*wave)+(wind?-2:hit?2:0);
 O('#374e64',-7,-10+z,-12,-7+z,-16,-4+z+fin,-14,0+z+fin,-7,-2+z+fin,-3,-5+z,-4,-9+z);
 P('#608483',-12,-5+z+fin,-13,-2+z+fin,-8,-3+z+fin,-5,-6+z,-5,-8+z);
 L(-11,-5+z+fin,-8,-5+z+fin,'#8ba092');
 // Far rim, inset mouth and near jaw. Separate jaw flexes but never stretches the head.
 O('#34404f',8,-12+z,13,-14+z,19,-14+z,23+reach*.5,-12+z,22+reach*.6,-9+z,20+reach*.58,-6+z+dy,15,-3+z+dy,9,-5+z+dy,7,-8+z);
 P('#172632',9,-10+z,14,-12+z,21+reach*.55,-12+z,21+reach*.55,-9+z,19,-7+z+dy,15,-5+z+dy,10,-6+z+dy);
 path('#8e6f77',1,[9,-7+z+dy,13,-5+z+dy,17,-5+z+dy,20+reach*.58,-7+z+dy]);
 P('#66807b',10,-6+z+dy,15,-4+z+dy,19,-5+z+dy,17,-2+z+dy,14,-2+z+dy,9,-4+z+dy);
 for(const [x,h] of [[12,2],[15,3],[18,2],[21,1]]){R(x+(x>17?reach*.44:0),-11+z,h===1?1:2,1,'#ccba9d');R(x+1+(x>17?reach*.42:0),-10+z,1,h,'#e8d7ba')}
 R(14,-6+z+dy,1,2,'#9ea58b');R(17,-6+z+dy,1,1,'#c6bd9a');
 O('#3a485a',6,-17+z,10,-19+z,14,-18+z,15,-15+z,13,-12+z,8,-12+z,6,-14+z);
 R(8,-16+z,5,3,'#263448');R(9,-16+z,3,2,wind?'#f6db96':'#beaa7f');R(10,-16+z,1,1,'#f5e7b9');R(19,-16+z,2,1,'#789082');
 // Lantern bends from one fixed base: cold stalk, muted lamp until wind-up.
 const lx=wind?21:hit?29:20+Math.round(swing*2), ly=wind?-35:hit?-24:-30+Math.round(1.6*wave);
 path('#26334b',3,[5,-23+z,8,-29+z,lx-7,ly-4,lx-2,ly-4,lx,ly-1]);
 path('#6f8f84',1,[5,-24+z,9,-29+z,lx-7,ly-4,lx-2,ly-4,lx,ly-1]);
 R(lx-4,ly-4,2,1,'#9da392');
 if(wind||hit){E(lx,ly,wind?6:5,wind?4:3,'#735b52');R(lx-1,ly-5,1,11,'#d4b981');R(lx-7,ly,15,1,'#c99d6e')}
 O('#d2ad76',lx-3,ly-2,lx-1,ly-3,lx+2,ly-3,lx+3,ly-1,lx+2,ly+2,lx-2,ly+2,lx-3,ly+1);
 R(lx-1,ly-2,3,2,wind?'#fff5c2':'#e9d7a5');R(lx,ly,2,1,hit?'#fff3b4':'#a89170')
}
function seaStarRedraw(step,pose,act){
 const f=step*PI/4,t=Math.sin(f),u=Math.cos(f),wind=pose===2&&act===1,hit=pose===2&&act===2;
 const c=-11+Math.round(t*.7),h=hit?4:wind?-2:0;
 // The far rays are foreshortened; nearer arms show a deep plum side face.
 const arms=[
  {v:[-7,c-3,-14,c-11,-14,c-18+Math.round(t*2)+h,-10,c-22+Math.round(t*2)+h,-7,c-16,-2,c-9,4,c-6],d:3,p:'#8e6981',hi:'#be8790',q:[-10,c-17]},
  {v:[3,c-6,10,c-12,16,c-13+Math.round(u*2),20,c-11+Math.round(u*2),17,c-8,20,c-6,12,c-4,8,c+1],d:3,p:'#a76e84',hi:'#cc9597',q:[15,c-9]},
  {v:[-8,c-6,-15,c-5,-23,c-3+Math.round(t*2),-25,c+1+Math.round(t*2),-21,c+4,-14,c+3,-6,c+5,-2,c+1],d:3,p:'#a77685',hi:'#d29b9c',q:[-19,c+1]},
  {v:[-9,c+1,-16,c+5,-21-(hit?5:0),c+11+Math.round(u*2)+h,-21-(hit?5:0),c+14+Math.round(u*2)+h,-15,c+14+Math.round(u*2),-10,c+9,-3,c+7,1,c+2],d:4,p:'#b67b8b',hi:'#e1a79f',q:[-16,c+10]},
  {v:[3,c+1,12,c+5,18+(hit?3:0),c+8+Math.round(t*2)+h,22+(hit?5:0),c+13+Math.round(t*2)+h,20,c+15,14,c+14,8,c+11,1,c+6],d:4,p:'#a97181',hi:'#d69d98',q:[15,c+10]}
 ];
 function below(v,d){return v.map((x,i)=>i%2?x+d:x)}
 for(const a of arms)O('#34344d',...below(a.v,a.d));
 for(const a of arms){
  O(a.p,...a.v);
  const [x,y]=a.q;
  P(a.hi,x-3,y,x+1,y-3,x+4,y-2,x+3,y+1,x-1,y+2);
  R(x-1,y,2,1,'#edc5aa');R(x+2,y+1,1,1,'#6b5476');
  R(x-3,y+2,2,1,'#755875');
 }
 // The torn star-point has a chipped, dark contour instead of the fifth smooth tip.
 path('#594860',1,[13,c-12,16,c-10,15,c-8,17,c-7]);R(17,c-9,2,1,'#ddaaa2');
 O('#885e79',-10,c-4,-5,c-10,4,c-10,11,c-6,12,c,8,c+7,2,c+10,-5,c+8,-11,c+3);
 P('#ca8e94',-9,c-3,-5,c-8,2,c-9,7,c-6,8,c-3,3,c-1,-3,c,-7,c+2);
 P('#ae778b',-8,c+2,-5,c+1,1,c+2,7,c,10,c-2,10,c+3,7,c+6,0,c+8,-5,c+6);
 P('#e1a39d',-7,c-3,-4,c-6,-1,c-6,4,c-4,1,c-2,-4,c-1);R(-4,c-6,2,1,'#edc2ab');R(4,c-6,2,1,'#e8b2a1');
 path('#654a6c',2,[-8,c-4,-5,c-4,-4,c-2,-1,c-1,0,c+1,3,c+2,4,c+5]);
 path(wind?'#e8b9eb':'#a67ea6',1,[-8,c-4,-5,c-3,-4,c-2,-1,c-1,0,c+1,3,c+2]);
 R(-3,c+1,3,2,'#402e52');R(-2,c+1,1,1,wind?'#f4e8d2':'#ba9d95');
 R(3,c+1,3,2,'#543855');R(4,c+1,1,1,'#dbb99e');
 for(const [x,y,a] of [[-8,-1,'#d59c97'],[-7,3,'#795d7b'],[-3,5,'#d5989e'],[0,6,'#c99094'],[8,-2,'#e6b3aa'],[7,3,'#8c6784'],[-4,-8,'#edbcac'],[3,-6,'#d7aaa1'],[-13,2,'#715977'],[13,-2,'#c9989e']])R(x,c+y,2,1,a);
 if(wind){R(-3,c+4,1,2,'#dfb4df');R(3,c+5,2,1,'#d9aed8')}
}

function pufferInk(v,wind,hit){
 const y=-12+Math.round(v),w=wind?19:hit?12:15,h=wind?13:hit?8:11;
 O('#756d66',-w+3,y-3,-w-6,y-6+v,-w-7,y+3+v,-w-2,y+6,-w+5,y+3);
 P('#ae9477',-w-6,y-4+v,-w-2,y-2,-w+2,y,-w-4,y+4+v);
 O('#756b6a',-w,y-3,-w+4,y-h+3,-9,y-h,-2,y-h-2,8,y-h+1,w-4,y-h+3,w,y-4,w+2,y+1,w-2,y+6,7,y+h,-4,y+h,-w+5,y+7);
 P('#a58d71',-w+1,y-3,-w+5,y-h+2,-8,y-h+1,-1,y-h-1,8,y-h+2,w-3,y-h+5,w-1,y-1,8,y+1,0,y,-10,y+2);
 P('#c3aa84',-w+6,y-4,-9,y-h+3,-1,y-h+1,6,y-h+3,8,y-5,1,y-4,-7,y-2);
 P('#c8b998',-13,y+3,-8,y+1,0,y+2,8,y+1,w-3,y+3,w-4,y+6,6,y+h-1,-4,y+h-1,-w+6,y+7);
 P('#e0cfa6',-8,y+4,-2,y+3,5,y+4,10,y+3,11,y+5,6,y+7,-1,y+7,-7,y+6);
 for(const [x,z] of [[-.69,-.52],[-.48,-.82],[-.18,-.6],[.11,-.88],[.47,-.58],[-.83,-.06],[-.57,.23],[-.19,.15],[.24,.18],[.57,.13]]){
  const X=x*w,Y=y+z*h;R(X,Y,2,1,'#65596c');R(X+1,Y-1,2,1,'#dec095');
 }
 for(let i=0;i<8;i++){
  const a=-PI+i*PI/4,dx=Math.cos(a),dy=Math.sin(a),x=dx*(w-3),z=y+dy*(h-1),l=wind?7:hit?2:4;
  O(wind?'#ede1b0':'#b5a682',x-dy,z+dx,x+dx*l,z+dy*l,x+dy,z-dx)
 }
 marineEye(w-8,y-4,wind?'#fff1b1':'#dcc38e');R(w-2,y+1,4,2,'#655666');R(w-1,y+1,2,1,'#f0d1a2');
}
function octopusInk(f,wind,hit){
 const v=Math.sin(f),p=Math.cos(f),y=-17+Math.round(v*.85)-(wind?2:0)+Number(hit);
 for(let i=0;i<8;i++){
  const x=-11+i*3.4,d=i<4?-1:1,n=wind?13:hit?21:17,xx=x+d*(3+n*Math.abs(i-3.5)/4),yy=y+13+1.75*Math.sin(f+i*.83);
  const arm=[x,y+5,x+d*3,y+8,xx,yy,xx+d*2,yy-3,xx+d*4,yy-2];
  path('#26344b',4,arm);path(i%2?'#79658d':'#686789',2,arm);
  R(xx-d,yy-1,2,1,'#bd8b9f');R(xx+d*3,yy-3,2,1,'#a890ad');
 }
 O('#464767',-14,y+4,-11,y-6,-7,y-13,0,y-15,7,y-13,12,y-8,15,y-2,13,y+5,9,y+9,1,y+11,-8,y+10,-13,y+7);
 O('#776689',-14,y-1,-11,y-8,-6,y-13,0,y-14,7,y-12,10,y-9,13,y-4,13,y+3,8,y+6,1,y+7,-8,y+6,-12,y+4);
 P('#a28eab',-12,y-3,-9,y-9,-4,y-12,1,y-13,6,y-11,7,y-7,2,y-7,-3,y-5,-7,y-3);
 P('#c2a6b9',-7,y-8,-3,y-11,1,y-12,4,y-10,0,y-9,-3,y-7);
 P('#655a83',-11,y+2,-6,y+1,-2,y+2,3,y+1,8,y+1,10,y+4,5,y+7,-1,y+8,-7,y+6);
 path('#523c65',2,[-5,y-12,-3,y-9,-6,y-7,-2,y-4,-2,y-2]);R(-3,y-7,2,1,'#b59ab8');
 marineEye(-5,y+1,wind?'#f8dcb0':'#c9b38d');marineEye(6,y,wind?'#f8dcb0':'#c9b38d');
 E(1,y+5,wind?6:4,3,'#443451');R(0,y+3,3,1,wind?'#daadd8':'#9277a1');
 if(hit){R(1,y+6,3,2,'#b5a4de');star(5,y+8,'#c1a8dc',2)}
}
function clamInk(v,wind,hit){
 const y=-10+Math.round(v*.7),open=wind?6:hit?9:2;
 // Bottom heavy bronze-slate valve
 O('#2d4354',-14,y+2,-11,y+8,-4,y+10,5,y+10,12,y+7,14,y+2,10,y-1,-10,y-1);
 P('#496b78',-12,y+2,-9,y+6,-3,y+8,4,y+8,10,y+5,11,y+2,-8,y+1);
 for(let i=-8;i<=8;i+=4)L(i,y+2,i*1.15,y+7,'#2a3f4e');
 // Glowing mantle & giant pearl core revealed as valves part
 if(open>2){
  P('#243044',-11,y+1,-9,y-open+2,9,y-open+2,11,y+1);
  P('#7f4c68',-9,y+1,-7,y-open+4,7,y-open+4,9,y+1);
  const py=y-Math.round(open*.42);
  E(0,py,wind?6:5,wind?5:4,wind?'#ffd978':'#e5c88e');
  E(-1,py-1,3,2,'#fff6d2');
  R(-2,py-2,2,1,WHT);
  if(wind||hit){star(0,py,'#fff4b8',hit?5:3);R(-10,py,2,1,'#ffd978');R(9,py,2,1,'#ffd978')}
 }
 // Top ribbed armored valve with barnacles & gold seam
 const ty=y-open;
 O('#354f5e',-15,ty+1,-12,ty-6,-6,ty-11,0,ty-12,7,ty-11,13,ty-6,15,ty+1,11,ty+3,-11,ty+3);
 P('#597f85',-12,ty,-9,ty-6,-4,ty-9,2,ty-10,8,ty-8,11,ty-4,9,ty,-9,ty);
 P('#8eb3a7',-8,ty-5,-4,ty-9,2,ty-9,6,ty-6,2,ty-4,-5,ty-3);
 for(let i=-9;i<=9;i+=4){L(i*.7,ty-9,i,ty+1,'#29414e');R(i,ty+1,2,1,'#d4b682')}
 barnacle(-9,ty-4,2,'#c7b793');barnacle(7,ty-6,2,'#b7a889');
 // Peering glowing eyes inside the shell gap
 R(-6,y-1,2,2,wind?'#fff6b8':'#9bf2ef');R(5,y-1,2,2,wind?'#fff6b8':'#9bf2ef');
}
function squidInk(f,wind,hit){
 const v=Math.sin(f),y=-12+Math.round(v*.9),stretch=hit?4:wind?-3:0;
 // Twin trailing spear tentacles + thruster glow
 for(const k of [-1,1]){
  const tail=[-12-stretch,y+k*3,-19-stretch,y+k*(5+v*2),-26-stretch,y+k*(2-v*2)];
  path('#1e2c44',3,tail);path(hit?'#7ef8ff':'#c46d96',1.5,tail);
  R(-26-stretch,y+k*(2-v*2),2,1,hit?'#e8ffff':'#ff9ec2');
 }
 if(hit){E(-15,y,5,3,'#6cf4ff');R(-18,y-1,4,2,WHT)}
 // Swept arrow fins
 O('#2a4566',-4,y-4,-11,y-12+v,-16,y-9+v,-11,y-3);
 O('#2a4566',-4,y+4,-11,y+12-v,-16,y+9-v,-11,y+3);
 P('#5f99b8',-6,y-5,-11,y-10+v,-13,y-8+v,-9,y-4);
 P('#5f99b8',-6,y+5,-11,y+10-v,-13,y+8-v,-9,y+4);
 // Sleek torpedo mantle pointing right
 O('#243854',-12-stretch,y-3,-5,y-7,5,y-7,15+stretch,y-2,19+stretch,y,15+stretch,y+2,5,y+7,-5,y+7,-12-stretch,y+3);
 P('#3e688c',-9,y-3,-4,y-6,6,y-5,14+stretch,y-1,14+stretch,y+1,5,y+5,-6,y+5);
 P('#84c8dc',-4,y-4,4,y-4,12+stretch,y-1,6,y-1,-4,y-2);
 // Bioluminescent stripe + spear tip
 L(-5,y,13+stretch,y,wind?'#ff869e':hit?'#a8ffff':'#7ae8e2',2);
 R(16+stretch,y-1,3,2,wind?'#fff0b5':'#e0ffff');
 // Fierce glowing eye
 R(4,y-4,4,3,'#1a2238');R(5,y-3,2,2,wind?'#ff6e88':'#ffe58a');R(6,y-3,1,1,WHT);
}
function anchorInk(v,wind,hit){
 const y=-15+Math.round(v*.8)-(wind?3:0)+(hit?2:0);
 // Heavy riveted bronze-iron carapace (1.35x hulking mini-boss silhouette)
 for(const k of [-1,1]){
  const lx=k*12,ly=y+8+Math.round((k>0?v:-v)*2);
  path('#1b2738',4,[k*6,y+3,lx,ly,k*17,y+12]);
  path('#6f5e68',2,[k*6,y+3,lx,ly,k*17,y+12]);
 }
 // Tail plates
 O('#2c3a4c',-18,y+2,-24,y+6,-21,y+12,-13,y+11,-10,y+5);
 P('#59707d',-17,y+3,-21,y+6,-19,y+10,-13,y+9);
 // Bulky shoulder & iron carapace
 O('#233245',-15,y-6,-9,y-14,0,y-16,10,y-13,16,y-5,15,y+6,7,y+10,-6,y+10,-14,y+5);
 P('#4d6473',-13,y-5,-7,y-12,1,y-14,9,y-11,13,y-4,12,y+4,5,y+7,-5,y+7,-12,y+3);
 P('#7b9399',-9,y-8,-3,y-13,3,y-12,8,y-8,3,y-5,-6,y-5);
 // Copper armor trim + rivets
 L(-11,y-4,11,y-4,'#c99c6b',2);
 for(const rx of [-8,-2,4,9])R(rx,y-5,2,2,'#ffe3a6');
 // Fierce visor eyes
 R(3,y-1,5,3,'#1a2234');R(4,y,3,2,wind?'#ff6852':'#ffd27a');R(5,y,1,1,WHT);
 // Giant rusted ship anchor raised on wind-up, slammed forward on hit!
 const ax=wind?8:hit?22:15,ay=wind?y-20:hit?y+4:y-8;
 path('#242b38',5,[9,y-3,ax,ay]);path('#9a6d56',2,[9,y-3,ax,ay]);
 // Anchor crossbar & curved flukes
 L(ax-6,ay-5,ax+6,ay-5,'#c79e72',2);
 path('#242b38',4,[ax,ay-7,ax,ay+9]);path('#7e8e94',2,[ax,ay-7,ax,ay+9]);
 path('#242b38',4,[ax-8,ay+5,ax,ay+10,ax+8,ay+5]);
 path(wind?'#ffae66':'#a8b6b4',2,[ax-8,ay+5,ax,ay+10,ax+8,ay+5]);
 if(wind||hit){star(ax,ay+8,wind?'#ffd87a':'#ff8a5c',wind?4:5)}
}
const SPINE_R=12,SPINE_LIFE=2.12,BEAM_HALF=8,SWEEP_R=52,SWEEP_A=.91,PUFFER_R=49,INK_R=30;
let inkBeds=[];
function inkSpeed(){
 const inInk=inkBeds.some(q=>q.t>0&&dist(q,p)<=INK_R&&sight(q,p,1));
 const inFrost=eliteHazards.some(h=>h.kind==='frost'&&h.t>0&&dist(h,p)<=h.r);
 return inInk||inFrost?.74:1
}
function tickInk(dt){
 for(const q of inkBeds){
  q.t-=dt;if(q.t>0&&gstate===2&&flooded(q.x,q.y)){q.t=0;ring(q.x,q.y,ICE,24,.24)}
 }
 inkBeds=inkBeds.filter(q=>q.t>0)
}
function circleCue(x,y,r,progress,col,shade,live=false){
 cx.save();cx.fillStyle=shade;cx.strokeStyle=col;cx.lineWidth=live?2:1.4;cx.beginPath();cx.arc(x,y,r,0,TA);cx.fill();
 if(!live)cx.setLineDash([3,3]);cx.stroke();cx.setLineDash([]);
 if(progress>=0){cx.beginPath();cx.arc(x,y,r-3,-PI*.5,-PI*.5+TA*bound(progress,0,1));cx.stroke()}
 cx.restore()
}
function drawInkPatch(q){
 cx.save();cx.globalAlpha=Math.min(1,q.t*2.2);circleCue(q.x,q.y,INK_R,-1,'#c2a8ee','#6148873b',true);
 for(let j=0;j<9;j++){
  const a=j*TA/9+q.t*.32,r=9+3*(j%6),x=q.x+Math.cos(a)*r,y=q.y+Math.sin(a)*r*.71;
  R(x,y,3,1,j%3?'#b5a3dc':'#e0cbdc')
 }cx.restore()
}

function railLength(o,a,wanted,r){
 const ax=Math.cos(a),ay=Math.sin(a);
 let l=0;
 for(let n=3;n<=wanted;n+=3){
  if(isBlock(o.x+ax*n,o.y+ay*n,r))break;
  l=n;
 }
 return l
}
function bodyCastLength(m,o,a,wanted,r){
 const dx=Math.cos(a),dy=Math.sin(a);let ok=0;
 for(let k=2;k<=wanted;k+=2){const x=o.x+dx*k,y=o.y+dy*k;
 if(isBlock(x,y,r)||!railHullClear(o.x,o.y,x,y,r,!contactDeck(m)))break;ok=k}
 return ok
}
function prepMutant(m,target){
 m.ang=Math.atan2(m.ly,m.lx);
 if(m.k===4){
  m.attack='spines';
  const d=bound(dist(m,target),31,91);
  m.spots=[-.37,0,.37].map(k=>{
   const a=m.ang+k,len=railLength(m,a,d,SPINE_R-2);
   return len<20?null:{x:m.x+Math.cos(a)*len,y:m.y+Math.sin(a)*len}
  }).filter(Boolean);
 }else if(m.k===5){
  m.attack='lure';m.len=railLength(m,m.ang,165,3);Sound.cue('alert')
 }else if(m.k===6)m.attack='starSweep';
 else if(m.k===7){m.attack='puffBurst';Sound.cue('puffWarn')}
 else if(m.k===9){
  m.attack='aegisPulse';
  m.aegisTargets=foes.filter(o=>o!==m&&o.hp>0&&!o.boss&&!o.neutral&&domainEngaged(o)&&dist(m,o)<=98).sort((a,b)=>dist(m,a)-dist(m,b)).slice(0,pressure>=1?3:2);
  Sound.cue('pick');
 }else if(m.k===10){
  m.attack='squidDart';
  m.len=railLength(m,m.ang,126,m.r+1);
  Sound.cue('alert');
 }else if(m.k===11){
  m.attack='crossQuake';
  m.quakeLen=72;
  Sound.cue('kingHammer');
 }else{
  m.attack='inkDrop';const limit=railLength(m,m.ang,Math.min(99,dist(m,target)),3);
  m.ink={x:m.x+Math.cos(m.ang)*limit,y:m.y+Math.sin(m.ang)*limit};Sound.cue('inkWarn')
 }
}
function hitBeam(m,q){
 const dx=q.x-m.x,dy=q.y-m.y,ax=Math.cos(m.ang),ay=Math.sin(m.ang);
 const along=dx*ax+dy*ay;
 return along>=0&&along<=m.len&&Math.abs(dy*ax-dx*ay)<=BEAM_HALF&&sight(m,q,1)
}
function hitSweep(m,q){
 const d=dist(m,q),a=Math.atan2(q.y-m.y,q.x-m.x);
 return d<=SWEEP_R&&(d<1||Math.cos(a-m.ang)>=Math.cos(SWEEP_A))&&sight(m,q,1)
}
function castMutant(m){
 if(m.k===4){
  for(const q of m.spots){spineBeds.push({...q,time:SPINE_LIFE,origin:damageFrom(m,'棘刺地雷')});ring(q.x,q.y,'#95dfbd',SPINE_R,.26)}
  if(spineBeds.length>18)spineBeds.splice(0,spineBeds.length-18);
 }else if(m.k===7){
  fx.push({type:'puffBurst',x:m.x,y:m.y,t:.36,max:.36});Sound.cue('puffPop');
  if(dist(m,p)<=PUFFER_R+3&&sight(m,p,1))wounded(16*(m.elite?1.2:1),'',damageFrom(m,'鼓棘爆发'))
 }else if(m.k===8){
  if(m.ink&&!isBlock(m.ink.x,m.ink.y,2)){
   inkBeds.push({...m.ink,t:2.45});if(inkBeds.length>5)inkBeds.shift();
   Sound.cue('inkPop');ring(m.ink.x,m.ink.y,'#cbb3eb',INK_R,.28)
  }
 }else if(m.k===9){
  ring(m.x,m.y,'#ffd978',88,.42);Sound.cue('up');
  const allies=(m.aegisTargets||[]).filter(o=>o.hp>0&&dist(m,o)<=112);
  const shAmt=3+Math.min(3,Math.floor(pressure/2))+(difficulty==='hard'?1:0);
  if(allies.length){
   for(const o of allies){
    o.eshield=Math.min(Math.max(4,Math.round(o.max*.85)),(o.eshield||0)+shAmt);
    o.eshieldMax=Math.max(o.eshieldMax||0,o.eshield);
    ring(o.x,o.y,'#ffe496',18,.34);
    popNum(o.x,o.y-18,'🛡 +'+shAmt,'#ffe699',false);
   }
  }else{
   m.eshield=Math.min(Math.round(m.max*.85),(m.eshield||0)+shAmt);
   m.eshieldMax=Math.max(m.eshieldMax||0,m.eshield);
   popNum(m.x,m.y-18,'🛡 自护','#ffe699',false);
  }
 }else if(m.k===10){
  const len=Math.max(24,m.len||100),ax=Math.cos(m.ang),ay=Math.sin(m.ang);
  m.dart={ax,ay,rem:len,spd:difficulty==='hard'?355:325,hitDone:false,seg:pressure>=2?3:2};
  Sound.cue('dash');puff(m.x,m.y-8,'#7ef8ff',7);
 }else if(m.k===11){
  const qLen=m.quakeLen||72;
  fx.push({type:'crossQuake',x:m.x,y:m.y,len:qLen,t:.34,max:.34});
  addShake(3.6,.20);addDecal(m.x,m.y,'scorch',18);Sound.cue('kingHit');
  puff(m.x,m.y-4,'#ffc978',14);
  const dx=Math.abs(p.x-m.x),dy=Math.abs(p.y-m.y);
  const inCross=(dx<=14&&dy<=qLen)||(dy<=14&&dx<=qLen)||dist(m,p)<=28;
  if(inCross&&sight(m,p,1))wounded(18*(m.elite?1.2:1),'',damageFrom(m,'铁锚震波'));
 }else{
  fx.push({x:m.x,y:m.y,ang:m.ang,len:m.len,type:m.attack,t:.24,max:.24});
  if(m.k===5?hitBeam(m,p):deckMeleeClear(m,p)&&hitSweep(m,p))wounded((m.k===5?15:12)*(m.elite?1.2:1),'',damageFrom(m,m.k===5?'偏灯光束':'扇形扫击'))
 }
}
function tickSpines(dt){
 for(const q of spineBeds){
  q.time-=dt;
  if(q.time>0&&gstate===2&&flooded(q.x,q.y)){q.time=0;ring(q.x,q.y,ICE,SPINE_R,.24);continue}
  if(q.time>0&&p.hp>0&&inv<=0&&dist(p,q)<=SPINE_R&&sight(q,p,1)){q.time=0;wounded(8,'',q.origin)}
 }
 spineBeds=spineBeds.filter(q=>q.time>0)
}
function spineMarker(q,v,armed){
 cx.save();cx.strokeStyle=armed?'#bbefcf':'#a5f4d1';cx.fillStyle=armed?'#79c5a33a':'#83dfbe47';cx.lineWidth=armed?1.5:1;
 cx.beginPath();cx.arc(q.x,q.y,SPINE_R,0,TA);cx.fill();
 if(!armed)cx.setLineDash([2.2,2.2]);cx.stroke();cx.setLineDash([]);
 if(armed){
  for(const [x,y,r] of [[0,-5,6],[-5,1,5],[6,3,4]]){
   const u=q.x+x,h=q.y+y;
   O('#558976',u-3,h+3,u,h-r,u+2,h+3);L(u,h-r+1,u+1,h,'#b4eebd')
  }
 }else{cx.beginPath();cx.arc(q.x,q.y,SPINE_R,-PI/2,-PI/2+TA*v);cx.stroke()}
 cx.restore()
}
function mutantCue(q,v,live=false){
 if(q.attack==='puffBurst'||q.type==='puffBurst'){
  circleCue(q.x,q.y,PUFFER_R,live?-1:v,'#f9e7ad',live?'#f1ca614a':'#c5a25224',live);return
 }
 if(q.attack==='inkDrop'){
  const a=q.ink;if(a)circleCue(a.x,a.y,INK_R,v,'#d9b5f1','#8e65b735');return
 }
 if(q.attack==='aegisPulse'){
  circleCue(q.x,q.y,88,v,'#ffd978','#ffd9781f',live);
  if(q.aegisTargets?.length){
   cx.save();cx.strokeStyle='#ffe594';cx.lineWidth=1.4;cx.setLineDash([3,3]);
   for(const o of q.aegisTargets)if(o.hp>0){cx.beginPath();cx.moveTo(q.x,q.y-6);cx.lineTo(o.x,o.y-6);cx.stroke()}
   cx.restore();
  }
  return
 }
 if(q.attack==='squidDart'){
  cx.save();cx.translate(q.x,q.y);cx.rotate(q.ang);
  cx.fillStyle='#ff6b8a26';cx.fillRect(0,-6,q.len||90,12);
  cx.strokeStyle='#ff8ea8';cx.lineWidth=1.2;cx.setLineDash([5,3]);
  cx.beginPath();cx.moveTo(0,0);cx.lineTo(q.len||90,0);cx.stroke();cx.setLineDash([]);
  cx.fillStyle='#9efcff';cx.fillRect(0,-1,(q.len||90)*v,2);
  const tip=q.len||90;cx.fillStyle='#ffd6e0';cx.beginPath();cx.moveTo(tip+4,0);cx.lineTo(tip-3,-4);cx.lineTo(tip-3,4);cx.closePath();cx.fill();
  cx.restore();return
 }
 if(q.attack==='crossQuake'||q.type==='crossQuake'){
  const L0=q.quakeLen||q.len||72;
  cx.save();cx.translate(q.x,q.y);
  cx.fillStyle=live?'#ffaa5c88':'#ff9a5228';
  cx.fillRect(-L0,-11,L0*2,22);cx.fillRect(-11,-L0,22,L0*2);
  cx.strokeStyle=live?'#fff0b5':'#ffc87a';cx.lineWidth=live?2:1.2;
  if(!live)cx.setLineDash([4,3]);
  cx.strokeRect(-L0,-11,L0*2,22);cx.strokeRect(-11,-L0,22,L0*2);
  cx.setLineDash([]);
  cx.fillStyle=live?'#fff4c2':'#ffd885';
  const fillL=Math.max(4,L0*(live?1:v));
  cx.fillRect(-fillL,-2,fillL*2,4);cx.fillRect(-2,-fillL,4,fillL*2);
  cx.restore();return
 }
 cx.save();cx.translate(q.x,q.y);
 cx.rotate(q.ang);cx.lineWidth=live?1.8:1.1;
 if(q.attack==='lure'||q.type==='lure'){
  cx.fillStyle=live?'#ffda7d98':'#ffce5e36';cx.strokeStyle=live?'#fff5c5':'#ffdc8a';
  cx.fillRect(0,-BEAM_HALF,q.len,BEAM_HALF*2);
  if(!live)cx.setLineDash([4,4]);cx.strokeRect(.5,-BEAM_HALF,q.len,BEAM_HALF*2);
  cx.setLineDash([]);cx.fillStyle=live?'#fff6ca':'#ffdd90';
  cx.fillRect(0,live?-2:-.5,Math.max(0,q.len*v),live?4:1)
 }else{
  cx.fillStyle=live?'#e89af187':'#d18ee746';cx.strokeStyle=live?'#ffe0fa':'#f7aff6';
  cx.beginPath();cx.moveTo(0,0);cx.arc(0,0,SWEEP_R,-SWEEP_A,SWEEP_A);cx.closePath();cx.fill();
  if(!live)cx.setLineDash([3,3]);cx.stroke();cx.setLineDash([]);
  if(!live){cx.beginPath();cx.arc(0,0,SWEEP_R,-SWEEP_A,-SWEEP_A+2*SWEEP_A*v);cx.stroke()}
 }
 cx.restore()
}
function newFoeGuide(){
 const host=$('newFoes');
 for(const i of [4,5,6,7,8,9,10,11]){
  const info=NEW_MOBS[i],row=document.createElement('article'),pic=canvas(76,48),label=document.createElement('div');
  const g=pic.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(sprite('m',i,0,2,1,0,0),-1,-18,80,78);
  const title=document.createElement('strong'),desc=document.createElement('p');
  title.textContent=info.name;desc.textContent=info.tip;label.append(title,desc);row.append(pic,label);host.append(row)
 }
}

const imgs=new Map;
function sprite(cat,id,dir,step,pose,act,t){const key=[cat,id,dir,step,pose,act,t].join(':');if(imgs.has(key)){const hit=imgs.get(key);imgs.delete(key);imgs.set(key,hit);return hit}let can=document.createElement('canvas');can.width=160;can.height=156;let old=b;b=can.getContext('2d');b.imageSmoothingEnabled=false;b.scale(2,2);b.translate(39,61);b.scale(dir===3||dir===4||dir===5?-1:1,1);if(id>=4)mutantArt(id,step,pose,act,t);else marineInk(id,step,pose,act,t);b=old;if(imgs.size>=246)imgs.delete(imgs.keys().next().value);imgs.set(key,can);return can}

// Reef silhouettes are rasterized at one game pixel. Light falls on the top-left plane;
// undersides share the cold slate ink used by the later three creatures.
function marineEye(x,y,tint='#caddaf',wide=false){
 R(x-2,y-2,wide?7:6,5,'#242d44');R(x-1,y-1,wide?5:4,3,'#597d7e');
 R(x,y-1,wide?4:3,2,tint);R(x+1,y-1,2,1,'#f4efcf');R(x+2,y+1,1,1,'#abc09f')
}
function scaleInk(x,y,c='#81a297',dark='#415d68'){
 R(x,y,3,1,c);R(x+2,y+1,2,1,dark)
}
function barnacle(x,y,r=2,tint='#c0ae8c'){
 O('#726d76',x-r-1,y+1,x-r,y-1,x-1,y-r-1,x+r-1,y-r,x+r+1,y,x+r-1,y+2,x-r,y+3);
 P(tint,x-r,y-1,x-1,y-r,x+r-1,y-r,x+r,y+1,x+1,y+2,x-r,y+1);
 R(x-1,y-1,2,2,'#5a5e6b');R(x-1,y-2,2,1,'#d6c5a8')
}
function sardineInk(w,v,wind,hit){
 const y=-12+Math.round(w*.85)-(wind?1:0),tail=Math.round(v*2.5)-Number(wind),jaw=wind?-1:hit?4:Math.round(w*.8);
 const h=hit?4:wind?-1:0;
 // Bifurcated tail and the far fins make the shoaling fish readable from the map camera.
 O('#42616b',-14,y-3,-21,y-4+tail,-27,y-8+tail,-25,y-2+tail,-28,y+2+tail,-28,y+7+tail,-21,y+5+tail,-14,y+2);
 P('#71918b',-26,y-7+tail,-21,y-4+tail,-19,y-1+tail,-23,y-1+tail,-25,y+2+tail,-23,y+3+tail,-27,y+6+tail);
 path('#98aa93',1,[-26,y-6+tail,-24,y-4+tail,-20,y-2+tail]);
 O('#3d6177',-11,y-5,-8,y-12,-5,y-15,-4,y-10,0,y-10,2,y-6,6,y-3);
 P('#739899',-8,y-10,-5,y-13,-5,y-8,0,y-8,1,y-6,-8,y-6);
 O('#3f6370',-19,y-1,-13,y-7,-7,y-9,3,y-9,10,y-7,16+h*.5,y-4,18+h,y,13+h,y+3,7,y+5,-3,y+6,-13,y+4);
 P('#729998',-16,y-3,-11,y-7,-6,y-8,3,y-8,9,y-6,8,y-4,2,y-5,-1,y-3,-9,y-2,-13,y);
 P('#91aaa0',-12,y-5,-8,y-7,1,y-7,4,y-6,2,y-5,-4,y-5,-7,y-3);
 P('#5b8083',-16,y+1,-9,y-1,-5,y+1,1,y+1,8,y-1,12,y+1,7,y+4,-3,y+5,-12,y+3);
 P('#94a58d',-8,y+2,2,y+2,7,y,10,y+1,8,y+3,1,y+4,-6,y+4);
 for(const [x,j,c] of [[-13,-3,'#90a996'],[-10,-1,'#9bb29d'],[-6,-3,'#b5bc9c'],[-9,2,'#688c83'],[-3,-1,'#97ab94']])scaleInk(x,y+j,c);
 path('#826b77',1,[-13,y+1,-11,y+3,-8,y+3]);R(-13,y+2,2,1,'#c28b84');
 path('#303d55',2,[-.5,y-7,-3,y-4,-3,y-1,0,y+2]);path('#749695',1,[.5,y-6,-1,y-4,-1,y-1,1,y+1]);
 O('#4e727a',-5,y-1,-9,y+2,-10,y+5+Math.round(w*2),-6,y+7+Math.round(w*2),-2,y+5,0,y+1);
 P('#88a29a',-6,y+1,-8,y+4+Math.round(w),-6,y+5+Math.round(w),-3,y+4,-2,y+2);
 // Near jaw opens on release rather than scaling the head.
 O('#5c767b',7,y-2,13+h*.6,y-2,17+h,y,16+h,y+2+jaw,12+h*.25,y+4+jaw,6,y+2+jaw);
 P('#283c4b',8,y,16+h,y,15+h,y+1+jaw,12,y+2+jaw,8,y+1+jaw);
 R(12+h*.6,y,2,1,wind?'#efe3b6':'#c8b69d');
 if(jaw>1){R(14+h*.45,y,1,2,'#e5cdab');L(9,y+4,15+h*.4,y+4,'#b58d8a')}
 marineEye(7+Math.round(h*.32),y-5,wind?'#f6d792':'#c9dcae')
}
function crabPincer(x,y,s,gape,back=false){
 b.save();b.translate(x,y);b.scale(s,1);
 const skin=back?'#596274':'#886e81',top=back?'#77858a':'#b88787',rim='#dfab92';
 O('#465063',-7,1,-8,-3,-5,-7,0,-10,7,-9,10,-5,11,1,7,7,2,8,-3,6);
 O(skin,-7,-1,-5,-6,0,-9,5,-10,11,-7-gape,9,-3-gape,6,-2,3,0,5,2,9,1+gape,12,2+gape,10,5+gape,6,7,1,7,-4,4);
 P(top,-5,-3,-3,-6,1,-8,6,-8-gape,9,-7-gape,7,-4-gape,3,-2,-1,-1,-4,1);
 P(rim,-2,-5,1,-7,7,-7-gape,9,-6-gape,6,-5-gape,1,-4);
 P('#65707b',-4,1,-1,1,2,3,6,3,9,2+gape,9,4+gape,5,6,0,5);
 path('#514c62',1,[-4,-3,-2,-1,-3,1,1,3,0,5]);R(0,4,2,1,'#a78791');
 b.restore()
}
function crabInk(w,v,wind,hit){
 const cy=-12+Math.round(v*.7)+(wind?-1:hit?1:0),small=Math.round(w);
 const ink='#28354d',shell='#896b7b',slope='#ab858b',edge='#d29e94';
 // Two pairs of dusty feet alternate width and contact. Put the far row under the body.
 for(const side of [-1,1])for(let i=0;i<4;i++){
  const lift=Math.round((i%2?w:-w)*1.65*side),run=i*3;
  const x=side*(9+run),top=cy-3+i*1.5,far=side<0;
  const a=[side*(5+run*.55),top,x,top+2,side*(15+run),cy+4+i*.7+lift,side*(13+run),cy+9+i*.6+Math.min(0,lift)];
  path(ink,3,a);path(far?'#666c84':'#846b83',2,a);
  R(side*(15+run),cy+4+i*.7+lift,2,1,far?'#819799':'#aa858b')
 }
 // Back claw and shoulder overlap body; front claw still swings from the same hinge.
 const l=-16-(hit?3:0),ly=cy-6-(wind?6:0)+small;
 path(ink,6,[-6,cy,-12,cy-5,l,ly]);
 path('#777a8b',3,[-7,cy-1,-12,cy-6,l,ly-1]);
 crabPincer(l,ly,-1,wind?2:hit?-1:0,true);
 O('#434b64',-14,cy-4,-11,cy-11,-3,cy-15,7,cy-14,15,cy-9,17,cy-3,14,cy+4,7,cy+8,-3,cy+9,-11,cy+6,-15,cy+2);
 O(shell,-15,cy-5,-11,cy-11,-4,cy-15,4,cy-15,12,cy-12,16,cy-7,17,cy-2,12,cy+2,6,cy+4,-5,cy+5,-12,cy+1,-16,cy-1);
 P(slope,-13,cy-5,-10,cy-10,-4,cy-14,3,cy-14,10,cy-12,13,cy-9,7,cy-7,2,cy-6,-4,cy-5,-8,cy-2);
 P('#c69a9a',-10,cy-8,-5,cy-12,1,cy-13,8,cy-11,7,cy-10,0,cy-10,-4,cy-9);
 P('#8d7584',-10,cy-1,-5,cy-2,1,cy-2,7,cy-4,12,cy-5,14,cy-3,11,cy,3,cy+3,-5,cy+4);
 path('#584a64',2,[-7,cy-12,-4,cy-9,-6,cy-7,-1,cy-5,0,cy-3]);
 path('#c7a795',1,[-7,cy-12,-4,cy-9,-5,cy-7,-1,cy-5]);
 barnacle(-8,cy-5,2);barnacle(6,cy-9,2);barnacle(10,cy-7,1);
 R(11,cy-11,2,1,edge);R(2,cy-12,3,1,edge);R(-11,cy-8,2,1,'#93a09b');
 R(-5,cy+4,4,2,'#3b4058');R(3,cy+3,5,2,'#394259');
 marineEye(-6,cy+2,wind?'#efd495':'#bfd1ac');marineEye(5,cy+1,wind?'#efd495':'#bccfae');
 const rx=17+(hit?6:0)-(wind?2:0),ry=cy-1+(hit?3:0)-(wind?12:0)-small;
 path(ink,7,[8,cy+1,13,cy+2,rx,ry]);path('#9e7f87',4,[9,cy,14,cy+1,rx,ry-1]);
 hairlineLimb(rx,ry,'#b59b9b');
 crabPincer(rx,ry,1,wind?4:hit?-1:0)
}
function hairlineLimb(x,y,c){R(x-3,y-1,3,1,c);R(x-2,y+1,2,1,'#595b71')}
function shrimpInk(w,v,wind,hit){
 const y=-11+Math.round(w*.9),z=Math.round(v*1.6);
 const h=wind?-3:hit?2:0,body=wind?-1:hit?2:0;
 for(let i=0;i<5;i++){
  const x=-9+4.1*i,j=(i%2?1:-1)*z;
  const a=[x,y-2-i*.55,x-1,y+3,x+1+j,y+7,x-3+j,y+9];
  path('#252e46',2,a);path(i%2?'#7b8790':'#a08087',1,a);
  R(x-1+j,y+8,2,1,'#c4a499')
 }
 const tail=wind?-3:hit?1:Math.round(w*2);
 O('#456575',-12,y-2,-20,y-2+tail,-25,y-6+tail,-30,y-7+tail,-29,y-2+tail,-32,y+2+tail,-27,y+4+tail,-24,y+3+tail,-23,y+7+tail,-18,y+7+tail,-13,y+2);
 P('#7a9b93',-27,y-6+tail,-25,y-4+tail,-21,y-2+tail,-19,y-1+tail,-24,y+2+tail,-28,y+2+tail,-29,y+1+tail,-26,y-1+tail);
 L(-27,y+2+tail,-21,y+1+tail,'#acc0a0');R(-23,y+4+tail,2,1,'#aa8890');
 for(let i=0;i<5;i++){
  const x=-19+4.4*i,y2=y+3-i*2+(i<2?tail*.58:h*.33);
  O(i%2?'#667785':'#5a7682',x-3,y2-4,x+1,y2-7,x+5,y2-5,x+6,y2-1,x+2,y2+3,x-2,y2+2);
  P(i%2?'#9a858f':'#89a39b',x-2,y2-4,x+1,y2-6,x+4,y2-5,x+4,y2-2,x+1,y2-2,x-2,y2);
  R(x,y2-5,3,1,i%2?'#c0a59d':'#b8bba2');
  R(x+1,y2+1,2,1,'#465a70')
 }
 O('#657a89',-6+body,y-8,-2+body,y-14+h,5+body,y-18+h,12+body,y-17+h,16+body,y-13+h,14+body,y-8+h,8+body,y-5+h,2+body,y-1, -4+body,y-3);
 P('#8ba49b',-4+body,y-8,0+body,y-13+h,6+body,y-17+h,11+body,y-16+h,13+body,y-13+h,7+body,y-11+h,4+body,y-7+h,-2+body,y-5);
 P('#a9af9b',2+body,y-14+h,6+body,y-16+h,10+body,y-15+h,8+body,y-13+h,4+body,y-12+h);
 path('#997983',1,[-3+body,y-8,0+body,y-8,2+body,y-6,4+body,y-5,5+body,y-3]);
 for(const [X,Y] of [[0,-12],[2,-9],[6,-8]])scaleInk(X+body,y+Y+h,'#a3b6a0');
 const ox=11+body,oy=y-15+h;
 path('#293549',2,[ox,oy,ox+4,oy-7,ox+11+(wind?-1:3),oy-9+z,ox+14+(wind?-2:2),oy-7+z]);
 path('#c5a78f',1,[ox,oy-1,ox+4,oy-7,ox+11+(wind?-1:3),oy-9+z,ox+14+(wind?-2:2),oy-7+z]);
 path('#536777',1,[8+body,y-16+h,9+body,y-23+h,16+body,y-28+z+h,20+body,y-28+z+h]);
 R(19+body,y-28+z+h,3,1,'#d3ba99');
 marineEye(10+body,y-13+h,wind?'#f1d38c':'#c5d3b1');
 path('#6b6276',2,[0,y-3,7,y-1,12,y-4,14,y-7+h]);L(8,y-2,12,y-4,'#ac9a96');
 // Folded elbow becomes a straight hammer-claw at the same engine recovery phase.
 const x=wind?9:hit?25:16,g=wind?y-12:y-4+z;
 path('#25324c',5,[3+body,y-7,wind?1:11,wind?y-1:y+1,x,g]);
 path('#a37483',3,[3+body,y-8,wind?2:11,wind?y-2:y,x,g-1]);
 O('#b19397',x-5,g-1,x-3,g-5,x+2,g-7,x+7,g-6,x+9,g-4,x+7,g-1,x+3,g+1,x+4,g+3,x,g+5,x-4,g+3);
 P('#d1b3a0',x-3,g-2,x-1,g-5,x+4,g-6,x+7,g-5,x+5,g-3,x+1,g-2);
 P('#907783',x-3,g,x+1,g,x+5,g-1,x+6,g,x+2,g+2,x+3,g+3,x,g+4,x-2,g+3);
 R(x+3,g-5,3,1,'#efd1ad')
}
function jellyInk(w,v,wind,hit){
 const y=-13+Math.round(w*.85)+(wind?-1:hit?2:0),d=wind?-3:hit?3:0,p=Math.round(v*2);
 // This species swims bell-down. Far tendrils rise and curve left/right when it fires.
 for(let i=0;i<7;i++){
  const a=-12+i*4,j=(i%2?p:-p),y0=y+3-i*.38;
  const bend=(i-3)*(hit?1.55:wind?.19:.71),l=wind?(i%3)*2:hit?(7-i)*.38:(i%4)*2.65;
  const v0=[a,y0,a+j+1,y0-7,a+5+j+bend,y0-12,a+3-j+2*bend,y0-19-l,
   a+7+j+3*bend,y0-24-l,a+3-j+3*bend,y0-27-l];
  path('#2d3953',3,v0);
  path(i%2?'#9b7c9f':'#6e97a7',1,v0);
  const x2=a+7+j+3*bend,y2=y0-24-l;
  R(x2,y2,2,1,i%2?'#bba2bc':'#a0c2bf');R(a+3-j+3*bend,y0-27-l,2,1,i%2?'#c3a7c4':'#b8cfc4');
 }
 // Bell rim is concave and hangs just above the shadow; these short fringe strands are nearest.
 for(let i=0;i<4;i++){
  const a=-10+i*6,j=i%2?p:-p;
  path('#485872',2,[a,y+3,a+j,y+8,a+j-2,y+11]);R(a+j-2,y+10,2,1,'#8999ae')
 }
 O('#4a526f',-16-d,y+6,-14-d,y+2,-8,y+3,0,y+4,8,y+4,14+d,y+3,17+d,y+8,14+d,y+12,10,y+11,5,y+14,0,y+12,-6,y+14,-10,y+11,-14-d,y+12);
 P('#706683',-13-d,y+8,-9,y+7,-3,y+8,4,y+9,8,y+7,13+d,y+7,15+d,y+9,11,y+10,6,y+12,1,y+11,-5,y+12,-9,y+10);
 O('#786f91',-17-d,y+6,-13-d,y, -9,y-4,-2,y-6,4,y-6,10,y-3,15+d,y+2,17+d,y+7,11,y+9,6,y+8,2,y+10,-3,y+8,-8,y+9,-13-d,y+7);
 P('#a495b1',-14-d,y+4,-12-d,y+1,-8,y-3,-2,y-5,4,y-5,9,y-2,12+d,y+1,8,y+2,4,y,0,y+1,-5,y+1,-9,y+3);
 P('#c2acc1',-9,y-1,-6,y-3,-1,y-4,3,y-4,6,y-2,2,y-1,-1,y-2,-5,y-1);
 P('#9f87aa',-12-d,y+4,-8,y+3,-4,y+4,1,y+3,5,y+4,10,y+2,14+d,y+5,11,y+7,5,y+7,1,y+8,-3,y+7,-7,y+8,-11,y+6);
 path('#5d597d',1,[-5,y-3,-3,y,-5,y+2,-3,y+5,-2,y+6]);R(-5,y-1,2,1,'#b49ab6');
 for(const [x,j,c] of [[-9,2,'#c4b1c1'],[-4,-2,'#dfc0c9'],[3,-3,'#c7afbf'],[-8,5,'#aa8baa'],[8,3,'#af99bc'],[12,5,'#b39ab2']])scaleInk(x,y+j,c,'#786e95');
 for(const a of [-11,-4,3,10])R(a,y+9-(a%3),3,1,'#b59bbb');
 O(wind?'#d9b499':'#a99cb6',-4,y+1,-1,y-1,4,y-1,7,y+2,5,y+6,1,y+8,-3,y+6,-5,y+3);
 P(wind?'#ffe6aa':'#d6c6c5',-3,y+1,0,y,4,y+1,5,y+3,3,y+5,-1,y+5,-3,y+4);
 R(0,y+1,3,2,wind?'#fff4bf':'#ead9ce');R(1,y+1,1,1,'#fff7df');
 if(wind){star(1,y+2,'#fff3b3',3);R(7,y+2,2,1,'#dbb7ca')}
 if(hit){R(-8,y+6,3,1,'#ecd2d9');R(10,y+5,3,1,'#ecd2d9')}
}
let marineScratch=null;
function marineInk(id,step,pose,act,age){
 const f=step*PI/4,w=Math.sin(f),v=Math.cos(f),wind=pose===2&&act===1,hit=pose===2&&act===2;
 const old=b;
 // Use a 1× pixel cel and nearest-neighbor scaling; fractional glyph scaling must not blend ink.
 if(!marineScratch)marineScratch=canvas(80,78);
 const layer=marineScratch.getContext('2d');layer.imageSmoothingEnabled=false;layer.clearRect(0,0,80,78);
 layer.save();layer.translate(39,61);b=layer;
 if(pose===3)b.translate(id===1?-1:-2,0);
 if(id===0)sardineInk(w,v,wind,hit);
 else if(id===1)crabInk(w,v,wind,hit);
 else if(id===2)shrimpInk(w,v,wind,hit);
 else jellyInk(w,v,wind,hit);
 layer.restore();b=old;
 const baseX=id===0?.85:id===1?.87:id===2?.83:.92;
 const baseY=id===0?.98:id===1?.97:id===2?.95:.96;
 const sx=baseX*(1-age*.10),sy=baseY*(1-age*.15);
 b.imageSmoothingEnabled=false;b.drawImage(marineScratch,-Math.round(39*sx),Math.round(age*1.5-61*sy),Math.round(80*sx),Math.round(78*sy));
}

// Crab King is a separate native-size (1×) creature, not a rescaled crab cel.
// Ground stays at (56,62); six staggered limbs, separate shield/tine chain and paired movable gills.
const kingCels=new Map;
const KINK='#142734',KDEEP='#2b4053',KSLATE='#435e6d',KTEAL='#538381',KCOLD='#7f9b91',KBONE='#c3ad87';
function kingFoot(x,y,jx,jy,tx,ty,lift,near){
 const mid=near?'#6c7e83':'#475c70',ridge=near?'#a39882':'#6a7d83';
 O(KDEEP,x-3,y-1,x+3,y-3,jx+3,jy-2,jx+4,jy+2,tx+1,ty-lift+1,tx-3,ty-lift+2,jx-3,jy+3,x-3,y+3);
 P(mid,x-3,y-1,x+2,y-2,jx+2,jy-1,jx+1,jy+2,x+1,y+3);
 P(mid,jx-2,jy+1,jx+2,jy+1,tx+1,ty-lift,tx-2,ty-lift+1);
 path(ridge,1,[x,y-1,jx-1,jy-1,tx-1,ty-lift]);
 R(jx-2,jy+2,3,1,near?'#847b74':'#576175');
}
function kingHinge(x,y,X,Y,big,behind=false){
 const dx=X-x,dy=Y-y,d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d,s=big?4.7:3.25;
 const off=(a,k)=>[a[0]+nx*k,a[1]+ny*k];
 const joint=[Math.round(x+dx*.48),Math.round(y+dy*.52+2)],to=[X,Y],from=[x,y];
 O(KDEEP,...off(from,-s),...off(joint,-s*1.12),...off(to,-s*.69),...off(to,s*.68),...off(joint,s*1.09),...off(from,s));
 path(behind?'#5e7981':'#77938b',Math.round(s*.92),[x-2,y-1,joint[0]-1,joint[1]-1,X,Y-1]);
 E(joint[0],joint[1],big?4:3,big?3:2,behind?KSLATE:'#546871');
 R(joint[0]-2,joint[1]-2,3,1,behind?KTEAL:KBONE)
}
function kingHook(x,y,gape,front){
 b.save();b.translate(x,y);
 const tip=gape>=3?'#eed5a3':KBONE;
 O(KSLATE,6,-4,0,-7,-6,-7,-11,-4-gape,-13,1-gape,-11,4-gape,-8,0-gape,-4,0,-4,3,-8,6+gape,-12,5+gape,-10,9+gape,-6,11+gape,-1,8,4,5,7,1);
 P(KCOLD,5,-4,0,-6,-6,-6,-10,-3-gape,-12,0-gape,-9,0-gape,-6,-1,0,0);
 P(tip,-11,0-gape,-9,-2-gape,-6,-2-gape,-5,-1,-9,0-gape,-11,2-gape);
 P(front?'#96a18a':'#798e87',4,2,0,5,-6,9+gape,-9,8+gape,-10,6+gape,-6,6+gape,-2,3);
 R(-2,-4,3,1,'#b7b294');R(-5,4,2,1,'#a19078');R(2,3,2,2,'#424f67');
 b.restore()
}
function kingShield(x,y,gape,raised,phase){
 b.save();b.translate(x,y);
 const low=gape>1?1:0;
 O('#4f6c79',-10,-6,-5,-12+raised,3,-14+raised,12,-10+raised,17,-5,18,2+low,13,9+low,6,13,0,11,-4,8,-9,7,-13,2);
 P('#af9b7e',-9,-6,-4,-11+raised,3,-13+raised,11,-9+raised,15,-5,10,-2,6,-3,1,0,-4,1,-9,-1);
 P('#74958b',-7,-5,-2,-9+raised,4,-11+raised,10,-8+raised,11,-5,5,-5,0,-2,-5,-1);
 P(KTEAL,-9,1,-4,2,1,0,4,2,9,0,11,4,9,8,4,9,-1,8,-4,5,-8,5);
 P('#92968a',12,-8+raised,17,-5,17,0,15,3+gape,12,3,11,0,13,-3);
 O('#b6a489',8,3,12,3,15,1+gape,17,0,18,3+gape,13,9+gape,7,12,4,10);
 P('#dcc39a',8,4,12,4,15,2+gape,17,2+gape,15,5+gape,11,7+gape,7,7);
 path('#48566a',1,[3,-9+raised,1,-6,2,-4,-1,-2,-3,1,-1,3,-4,5]);
 P('#b8b194',-7,-4,-4,-7,0,-8,-2,-6,-6,-4);
 R(4,-5,4,1,'#b1a98b');R(7,-6,3,1,'#aac0a2');R(2,6,3,1,'#6e9291');R(10,5,2,1,'#e4c59c');R(-8,1,2,1,'#a2ab91');
 barnacle(-5,-6,2,'#b6ae8c');barnacle(-2,-8,1,'#a4a88b');
 if(phase){R(0,-4,2,1,'#ff9e74');R(-2,-1,2,1,'#cb765e')}
 b.restore()
}
function kingGill(x,y,side,fan,open,phase,glow){
 b.save();b.translate(x,y);b.scale(side,1);
 const y2=fan?-3:0,glo=phase?'#dc815e':'#6fa3a3';
 O('#455f71',-6,6,-8,0,-10,-8+y2,-7,-12+y2,-2,-13+y2,2,-10+y2,5,-1,5,5);
 P('#8e9c91',-7,-8+y2,-6,-11+y2,-2,-12+y2,1,-10+y2,-2,-7+y2,-6,-6+y2);
 P('#555a6d',-7,-5+y2,-2,-7+y2,3,-2,2,4,-4,5);
 R(-6,-10+y2,4,1,open||fan?glow:'#c5b68e');
 R(-5,-8+y2,3,1,open||fan?glo:'#708c8e');
 R(-6,-5+y2,4,1,fan||phase?glo:'#6a9490');R(-4,-3,4,1,'#7d9e94');
 b.restore()
}
function kingValveCel(step,kind,beat,open,phase,hurt,dead,cut=false){
 const foot=step*PI/4,crawl=kind===0,brace=kind===1,ram=kind===2,raise=kind===3,slam=kind===4,wake=kind===5,release=kind===6;
 const push=ram?7:brace?(cut?-6:-2):0,drop=dead?Math.min(5,dead*2):0;
 const bodyX=push+Number(hurt)*-1,roof=-21+drop+(raise?-4:slam?4:ram?2:brace?(cut?2:1):wake?-1:crawl?Math.round(Math.sin(foot)):0);
 const shellOpen=open>0,rush=phase>0,fan=wake||release;
 const x=bodyX,y=roof,split=shellOpen?(open*2+1):rush?2:0;
 const inner=shellOpen?'#e8f4aa':rush?'#f29374':'#8cc9b3',dim=shellOpen?'#a4b484':rush?'#a3555d':'#577c82';
 const hookX=x-26-(raise?4:slam?3:wake?1:0),hookY=y+(raise?-9-beat*2:slam?20:wake?-4:ram?7:4);
 const shieldX=x+22+(ram?6:raise?2:slam?2:brace?beat:0),shieldY=y+(raise?-7-beat*2:slam?18:brace?(cut?2+beat:5):wake?4:ram?6:5);
 // Far band of three walking feet. Only distal contacts cycle, never the whole sprite.
 for(let i=0;i<3;i++){
  const dx= i*9-13, w=crawl?Math.sin(foot+i*1.87):0;
  kingFoot(x+dx,y-3,-18+i*11+(ram?-4:0),y-6+i*.6,-29+i*10+Math.round(w*3)-(ram?4:0),y+4+i,Math.max(0,Math.round(-w*2)),false)
 }
 kingHinge(x-12,y+1,hookX,hookY,false,true);kingHook(hookX,hookY,(raise||wake)?3:slam?0:2,false);
 // Horseshoe hull: flat underside, broad upper plate, twin rear siphons, no crown.
 O('#394e61',x-26,y-4,x-23,y-12,x-12,y-19,x+4,y-20,x+18,y-16,x+26,y-9,x+26,y+3,x+20,y+11,x+8,y+15,x-9,y+14,x-20,y+8,x-28,y+1);
 P('#566677',x-26,y-2,x-18,y+2,x-10,y+5,x+2,y+6,x+12,y+3,x+22,y,x+25,y+3,x+18,y+10,x+8,y+14,x-8,y+13,x-18,y+8);
 P('#70818a',x-24,y+1,x-15,y+3,x-12,y+6,x-20,y+5);
 path('#354556',1,[x-21,y+5,x-13,y+9,x-8,y+12,x+7,y+13,x+16,y+9,x+22,y+6]);
 kingGill(x-12-split,y-13-Number(rush)*2,-1,fan,shellOpen,rush,inner);
 kingGill(x+6+split,y-14-Number(rush)*2,1,fan,shellOpen,rush,inner);
 // The armor actually parts along an offset spine. A silhouette opens, not just a color swap.
 if(shellOpen||rush){
  O('#35444b',x-9,y-12,x-3,y-17,x+1,y-15,x+6,y-11,x+9,y-5,x+7,y+4,x+1,y+10,x-6,y+6,x-10,y-2);
  O(dim,x-8,y-7,x-4,y-11,x,y-10,x+5,y-6,x+6,y+1,x+1,y+7,x-4,y+5,x-6,y+1);
  P(inner,x-5,y-7,x-1,y-9,x+3,y-6,x+4,y-1,x+1,y+4,x-2,y+3,x-4,y);
  path(shellOpen?'#fdffe1':'#fbc39d',1,[x-4,y-6,x-2,y-7,x+1,y-5,x+1,y-3]);
  R(x,y,2,1,'#eaeee0')
 }
 b.save();b.translate(-split,-Math.max(0,split-2));
 O('#617d82',x-24,y-7,x-20,y-13,x-11,y-18,x-5,y-19,x-2,y-15,x-3,y-9,x-5,y-5,x-2,y,x-8,y+6,x-16,y+5,x-23,y+1,x-27,y-3);
 P('#91a496',x-24,y-8,x-19,y-13,x-11,y-17,x-6,y-18,x-4,y-15,x-9,y-13,x-14,y-12,x-17,y-9,x-22,y-5);
 P('#a2a58c',x-24,y-7,x-19,y-11,x-13,y-13,x-7,y-15,x-11,y-12,x-17,y-8,x-22,y-5);
 P('#547784',x-25,y-4,x-22,y-6,x-17,y-6,x-13,y-4,x-10,y-4,x-5,y-6,x-5,y-3,x-3,y,x-8,y+5,x-16,y+4,x-23,y);
 path('#354e60',1,[x-14,y-16,x-12,y-13,x-16,y-10,x-15,y-7,x-12,y-4,x-14,y-1]);
 path('#5b7a80',1,[x-22,y-4,x-19,y,x-13,y+1,x-10,y+4]);
 R(x-19,y-10,4,1,'#cac1a2');R(x-8,y-12,3,1,'#b6b295');R(x-20,y-7,2,1,'#a5b298');
 barnacle(x-18,y-7,2,'#bcac86');barnacle(x-21,y-5,1,'#a1a68d');
 if(rush){R(x-16,y-9,2,1,'#ba7d70');R(x-14,y-8,2,1,'#d19077')}
 b.restore();
 b.save();b.translate(split,-Number(rush)*2);
 O('#6b8b88',x-3,y-16,x+1,y-19,x+10,y-19,x+19,y-15,x+25,y-9,x+26,y-3,x+22,y+4,x+17,y+7,x+7,y+6,x+4,y+3,x+7,y-2,x+1,y-7);
 P('#9ba991',x-2,y-16,x+2,y-18,x+9,y-18,x+15,y-16,x+20,y-12,x+17,y-11,x+11,y-13,x+4,y-14,x+1,y-12);
 P('#517c81',x+5,y-9,x+10,y-11,x+18,y-9,x+23,y-8,x+25,y-3,x+20,y+3,x+16,y+6,x+7,y+5,x+6,y+2,x+9,y-3);
 path('#3a5b69',1,[x+2,y-15,x+9,y-14,x+12,y-10,x+15,y-8,x+19,y-7,x+22,y-4]);
 if(!rush)path('#9da68e',1,[x+13,y-13,x+16,y-11,x+19,y-11,x+22,y-8]);
 else path('#d38a74',1,[x+15,y-13,x+14,y-10,x+17,y-7,x+15,y-5,x+18,y-3]);
 for(const [u,v,h] of [[3,-15,2],[7,-14,3],[16,-8,2],[11,-5,3],[12,1,3],[18,0,2],[22,-4,2]]){R(x+u,y+v,h,1,'#94a893');R(x+u,y+v+1,2,1,'#526e79')}
 barnacle(x+10,y-11,2,'#bcaf8c');barnacle(x+13,y-12,1,'#a9a28a');
 b.restore();
 // Eyes hide underneath the prow rather than projecting on stalks like the small crab.
 O('#263949',x-14,y+3,x-8,y+1,x-2,y+4,x+4,y+3,x+12,y+1,x+18,y+4,x+14,y+9,x+6,y+11,x-4,y+11,x-11,y+8);
 path('#948b7d',1,[x-13,y+4,x-7,y+3,x-2,y+5,x+5,y+4,x+12,y+2,x+16,y+3]);
 const eye=rush?'#ffbc85':brace||raise?'#ffdaa0':'#c3e3b9';
 R(x-11,y+5,5,2,eye);R(x-7,y+6,2,1,eye);R(x+7,y+5,6,2,eye);R(x+6,y+6,2,1,eye);
 R(x-10,y+5,2,1,'#f8ebcb');R(x+8,y+5,2,1,'#f8ebcb');
 P('#5f5a69',x-4,y+7,x+1,y+6,x+5,y+7,x+3,y+10,x-3,y+10);
 R(x-3,y+9,2,1,'#a49579');R(x+2,y+8,2,1,'#a49579');
 // Near row fans backwards from shared anatomy instead of cycling like four mirrored crab legs.
 for(let i=0;i<3;i++){
  const w=crawl?Math.sin(foot+i*1.87+PI):0,f= Math.round(w*5),lift=Math.max(0,Math.round(w*3));
  kingFoot(x-15+i*9,y+7,-23+i*11+(ram?-4:0),y+15-i,-34+i*15+f-(ram?4:0),2+i-(ram?1:0),lift,true)
 }
 kingHinge(x+16,y+3,shieldX,shieldY,true);
 kingShield(shieldX,shieldY,raise?3:slam?0:wake?1:ram?0:1,raise?-2:0,rush);
 if(fan){for(const side of [-1,1]){const X=x+(side<0?-12:6)+side*(split+1);R(X-1,y-25-(beat||0),3,1,inner);R(X,y-28-(beat||0),1,2,'#bdedd3')}}
}
function kingVisual(m){
 const t=m.time||0,step=Math.floor((m.kingStride||0)*.78)%8;
 let kind=0,beat=0;
 if(m.hp>0&&m.stage===1){
  kind=m.attack==='ram'?1:m.attack==='wake'?5:3;
  beat=Math.min(3,Math.floor((1-bound(t/m.warn,0,1))*4))
 }else if(m.hp>0&&m.stage===2){
  if(m.shell>1.1){kind=7;}
  else if(m.plan?.type==='ram'){kind=2;beat=Math.min(3,Math.floor(Math.max(0,(m.plan.travel||.32)-t)*12))}
  else if(m.attack==='hammer'&&t>.56){kind=4;beat=1}
  else if(m.plan?.type==='wake'){kind=6;beat=Math.min(3,(m.plan.wave*4)|0)}
  else{kind=7;beat=0}
 }
 const open=m.shell>0?(m.shell>.30?2:1):0,phase=Number(m.hp<=m.max*.48&&m.hp>0);
 const left=(m.stage&&Math.abs(m.lx)>=.24)?m.lx<0:m.artDir===4;
 const dead=m.hp<=0?bound(1+Math.floor((.46-m.dead)*7),1,3):0;
 return {step,kind,beat,open,phase,left,dead,cut:!!m.plan?.flank,hurt:m.hit>0&&!m.stage};
}
function bossSprite(v){
 const {step,kind,beat,open,phase,left,dead,hurt,cut}=v,key=[kind===0&&!dead?step:0,kind,beat,open,phase,Number(left),dead,Number(hurt),Number(!!cut)].join(':');
 if(kingCels.has(key))return kingCels.get(key);
 const out=canvas(112,84),old=b;b=out.getContext('2d');b.imageSmoothingEnabled=false;b.translate(56,62);
 if(left)b.scale(-1,1);
 try{kingValveCel(kind===0&&!dead?step:0,kind,beat,open,phase,hurt,dead,cut)}finally{b=old}
 if(kingCels.size>=174)kingCels.delete(kingCels.keys().next().value);
 kingCels.set(key,out);return out
}



const reefCels=new Map();
function reefArt(m){
 const ray=m.bossKind==='ray',phase=m.hp>0&&m.hp/m.max<=.48,left=m.artDir===4||m.artDir==null&&m.dir===4,
 time=Math.floor(m.anim*1.3)%8,beat=m.stage===1?Math.min(4,(5*(1-bound(m.time/m.warn,0,1)))|0):0,
 act=m.hp<=0?'end':m.stage===1?(m.plan?.flank?m.attack+'Cut':m.attack):m.stage===2?(m.plan?.duration?m.attack+'Hit':'lag'):'float',
 key=[Number(ray),Number(left),Number(phase),time,beat,act].join(':');
 if(reefCels.has(key))return reefCels.get(key);
 const c=canvas(160,99),old=b;b=c.getContext('2d');b.translate(80,75);if(left)b.scale(-1,1);
 try{if(ray)rayCel(time,act,beat,phase);else eelCel(time,act,beat,phase)}
 finally{b=old}
 if(reefCels.size>=138)reefCels.delete(reefCels.keys().next().value);
 reefCels.set(key,c);return c
}
function rayCel(t,act,beat,rush){
 const wave=Math.sin(t*PI/4),prep=act==='rails'||act==='railsCut',cut=act==='railsCut',fold=act==='waveRing',flash=act==='railsHit'||act==='waveRingHit',release=act==='lag',
  w=prep?(cut?-12-beat:-7-beat):fold?8-beat:flash?10:release?3:Math.round(4*wave),y=-27+(act==='end'?7:fold?-3:flash?2:0),cold=rush?'#b8acff':'#97c4cf';
 // Fleshy taper into a separate whip tail at the back, not a "fish with bigger fins".
 let wh=Math.round(Math.sin(t*PI/4+.7)*5);
 O('#514c73',-17,y-5,-27,y-10,-38,y-17,-54,y-13+wh,-59,y-9+wh,-54,y-16+wh,-40,y-21,-28,y-17,-16,y-11);
 path('#9997b5',1,[-17,y-10,-28,y-15,-41,y-20,-54,y-15+wh,-57,y-11+wh]);
 R(-44,y-18,3,2,'#57526a');R(-34,y-15,3,1,'#abb8c4');
 // Far wing blade high and thin. Near blade fans low across the screen with notched ends.
 O('#52647f',-18,y-2,-20,y-12,-14,y-20,-7,y-25-w,5,y-32-w,3,y-23-w,12,y-22-w,16,y-18,14,y-10,20,y-5,12,y-2);
 P('#8497a8',-17,y-10,-13,y-19,-5,y-25-w,3,y-30-w,0,y-22-w,8,y-21-w,10,y-17,-1,y-15);
 path('#b9b3ca',1,[-10,y-18,-4,y-24-w,3,y-29-w,1,y-23-w,7,y-23-w]);
 P('#647b90',-12,y-9,0,y-15,8,y-17,11,y-15,14,y-9,7,y-5,-5,y-5);
 O('#67788d',-23,y-3,-17,y-11,-7,y-15,9,y-17,24,y-14,35,y-8,43,y-2,39,y+3,33,y+4,25,y+7,18,y+9,10,y+13,4,y+23+w,-7,y+27+w,-29,y+27+w,-23,y+20+w,-36,y+24+w,-33,y+14+w,-28,y+8,-23,y+4);
 P('#414d68',-25,y+3,-15,y+5,-12,y+12,-19,y+16+w,-25,y+20+w,-23,y+22+w,-8,y+22+w,1,y+21+w,5,y+12,12,y+8,28,y+5,36,y+2,40,y+1,38,y+4,32,y+5,25,y+8,18,y+10,10,y+14,4,y+22+w,-6,y+27+w,-27,y+26+w,-22,y+20+w,-35,y+23+w,-32,y+14+w,-28,y+8);
 P('#8da0af',-22,y-3,-15,y-10,-5,y-13,10,y-15,24,y-13,34,y-8,41,y-2,34,y-3,27,y-5,15,y-3,9,y,4,y+3,-5,y+5,-10,y+10,-21,y+14+w,-31,y+20+w,-30,y+14+w,-25,y+7);
 P('#9eb0be',-12,y-9,-6,y-12,8,y-14,18,y-13,23,y-10,18,y-10,9,y-11,0,y-9,-9,y-7);
 P('#697d96',-10,y+5,0,y+4,9,y+1,12,y+2,6,y+7,1,y+13,-6,y+20+w,-12,y+22+w,-21,y+20+w,-18,y+16+w);
 path('#596d89',1,[-22,y-2,-19,y+2,-21,y+7,-19,y+10,-23,y+15+w,-30,y+18+w]);
 path('#a8a8b8',1,[-24,y+5,-27,y+11,-30,y+17+w,-33,y+20+w]);
 path('#b1b0c5',1,[-17,y+10,-12,y+6,-7,y+5,-1,y+2,5,y+1,9,y-1]);
 path('#52657f',1,[8,y+3,11,y+4,17,y+1,21,y+2,24,y,28,y,32,y-3]);
 // Pair of cap-like electric organs that visibly brighten when earthed into an attack.
 const hue=flash?'#fff7ff':(prep||fold)?'#eee2ff':cold;
 for(const tx of [-12,7]){
  const ty=y+(tx<0?-2:-8);
  O('#405269',tx-5,ty+2,tx-4,ty-2,tx-1,ty-4,tx+3,ty-4,tx+6,ty-1,tx+3,ty+2,tx,ty+4,tx-4,ty+3);
  P(hue,tx-3,ty-2,tx,ty-3,tx+3,ty-3,tx+4,ty-1,tx+2,ty+1,tx-2,ty+2);
  R(tx-1,ty-2,3,1,'#edf1e3');
  if(flash||(prep||fold)&&beat>1){star(tx,ty-4,hue,3);R(tx+5,ty-6,2,1,'#fff0e7')}
 }
 for(const [X,Y] of [[-13,-7],[-9,-9],[-16,5],[-11,7],[19,-7],[21,-9],[25,-7],[14,-11],[5,6],[2,9],[-2,10],[2,13]]){
  const v=Y>7&&X<0?Math.round(w*.36):0;R(X,y+Y+v,2,1,'#bac1c4');R(X+1,y+Y+1+v,1,1,'#617d8a')
 }
 // Set-back eye slits; keep the leading head ungilded so warnings stay readable.
 P('#3e4b67',26,y-3,31,y-6,35,y-4,36,y-2,32,y,28,y+2);
 R(29,y-3,5,2,rush?'#e7bcff':'#deefd4');R(32,y-3,2,1,'#fbf9dc');
 path('#303d57',1,[31,y+2,35,y+1,39,y+1]);
}
function eelCel(t,act,beat,hot){
 let f=t*PI/4,wind=act==='zig'||act==='zigCut',cut=act==='zigCut',rush=act==='zigHit',tail=act==='tail',tailHit=act==='tailHit',live=act==='lag',
  y0=-19+(act==='end'?6:wind?-2:tail?-1:tailHit?1:0),amp=wind?(cut?6+beat*.5:3+beat*.4):rush?4:tailHit?19:tail?12:live?4:7.5;
 const sr=hot?'#d4af74':'#a6b6a2',sh=hot?'#936b70':'#557d7e',bright=hot?'#ffd182':'#c2d1b4';
 // Elliptical sections have separate widths and sequential curvature: an anguilliform rig, no giant crab joints.
 const points=[];
 for(let i=0;i<=10;i++){
  const v=i/10,xx=25-i*8.0,curve=Math.sin(f-i*.56+Number(tail)*.8+Number(tailHit)*2)*amp*(.25+v*.9);
  points.push([Math.round(xx+(wind?8*(1-v):rush?9*(1-v):tailHit?-i*.7:tail?-i*.5:0)),Math.round(y0+2*i*.18+curve+(tailHit?-v*10:tail?-v*7:cut?v*5:0)),Math.round(10*(1-v*.76))]);
 }
 function part(A,B,w){
  const dx=B[0]-A[0],dy=B[1]-A[1],d=Math.hypot(dx,dy)||1,X=-dy/d,Y=dx/d;
  return [A[0]+X*w,A[1]+Y*w,B[0]+X*w,B[1]+Y*w,B[0]-X*w,B[1]-Y*w,A[0]-X*w,A[1]-Y*w]
 }
 // Fanned tail: thinner lower lobe on the trail; distinct notches on the squared long lobe.
 const [tx,ty]=points[10];
 O('#496b78',tx+5,ty-2,tx-1,ty-6,tx-10,ty-9,tx-12,ty-7,tx-9,ty-3,tx-14,ty-1,tx-11,ty+5,tx-6,ty+3,tx-5,ty+1,tx+3,ty+2);
 P('#7c9a8e',tx+3,ty-1,tx-1,ty-4,tx-9,ty-7,tx-10,ty-6,tx-6,ty-2,tx-12,ty,tx-10,ty+3,tx-6,ty+2);
 path('#a5a99c',1,[tx-10,ty-7,tx-5,ty-4,tx,ty-1]);
 for(let i=9;i>=1;i--){
  const a=points[i],z=points[i+1],x=a[0],y=a[1],k=a[2];
  const outline=part(a,z,k*.76);
  O(i%2?'#425c68':'#4b6470',...outline);
  P(i%2?'#648e86':'#5e7e81',x+3,y-k*.58,x-2,y-k*.79,z[0]-1,z[1]-z[2]*.44,z[0]+2,z[1]+1,x-1,y+3,x+3,y);
  P(i%2?sr:'#8caa99',x+1,y-k*.67,x-3,y-k*.75,z[0]+1,z[1]-z[2]*.40,z[0]+4,z[1]-z[2]*.26,x,y-k*.25);
  // Exposed plates and notches alternate so the black skeletal line has a real pixel silhouette.
  if(i>1&&i<9){
    const tip=Math.max(3,8-i)+(tail||tailHit?3:0);
    O(sh,x+3,y-k-1,x,y-k-tip,x-4,y-k-tip-1,x-5,y-k+1,x-3,y-k+3);
    P(sr,x+1,y-k-1,x,y-k-tip,x-3,y-k-tip,x-4,y-k+1);
    R(x-3,y-k+1,2,1,'#bbc0a0');
    path('#273a50',1,[x+1,y-2,x-2,y+1,x-1,y+3,x-4,y+4]);
    if(i<7){R(x-1,y-2,2,1,bright);R(x,y+3,2,1,'#92887c')}
  }
 }
 const [h,y]=points[0],open=wind?2+beat:rush?6:tail?1:0,
  head=hot?'#807c77':'#668488',jaw=hot?'#b39a7f':'#9bada1';
 // Long angular skull with hinge and exposed inner teeth, not the head of another creature.
 O('#3e5e6e',h-14,y-6,h-11,y-12,h-5,y-15,h+4,y-15,h+13,y-11,h+19,y-8,h+22,y-3,h+19,y+3,h+15,y+4+open,h+13,y+8+open,h+5,y+11+open,h-2,y+7,h-12,y+4);
 P(head,h-12,y-5,h-9,y-11,h-4,y-14,h+4,y-14,h+13,y-10,h+19,y-7,h+21,y-3,h+15,y-2,h+9,y-4,h+3,y-3,h-2,y-1,h-9,y);
 P(jaw,h-8,y-10,h-5,y-13,h+4,y-13,h+12,y-10,h+16,y-8,h+11,y-7,h+6,y-9,h-1,y-9,h-4,y-6,h-9,y-4);
 P('#1c3448',h+1,y+1,h+7,y-1,h+13,y-3,h+18,y-1,h+19,y+2,h+16,y+4+open,h+13,y+6+open,h+6,y+5+open,h+2,y+3);
 P('#6f7e83',h-3,y+2,h+3,y+4,h+6,y+7+open,h+12,y+7+open,h+16,y+4+open,h+18,y+2+open,h+16,y+7+open,h+12,y+9+open,h+5,y+10+open,h-2,y+6);
 for(const [i,v] of [[7,1],[10,0],[13,-1],[16,0]]){
  R(h+i,y+v,1,i<14?2:1,'#f2e5c3');R(h+i-1,y+v+6+open,1,1,'#c4c1a7')
 }
 O('#30475b',h+2,y-6,h+4,y-9,h+9,y-9,h+11,y-6,h+8,y-4,h+3,y-4);
 R(h+5,y-7,4,2,wind||hot?'#ffd88b':'#c4efd5');R(h+7,y-7,2,1,'#fcf5d6');
 for(const q of [[-11,-7],[-13,-4],[-9,-4],[-6,-5],[-4,-2],[0,-11],[13,-6],[14,-8]])R(h+q[0],y+q[1],2,1,'#a4b29f');
 if(wind&&beat>=2){star(h+9,y-7,'#e6eac5',3);R(h+18,y-5,2,1,'#c5f3dc')}
}




const CORN_CARDINALS=[[1,0],[0,1],[-1,0],[0,-1]];
function cornCardinal(dx,dy){
 return Math.abs(dx)>Math.abs(dy)?(dx>=0?0:2):(dy>=0?1:3)
}
function cornLookOf(m){
 if(!m)return null;
 if(!m.clook){
  const a=p&&p.hp>0?{x:p.x-m.x,y:p.y-m.y}:{x:0,y:1};
  m.clook={celSide:a.x<0?-1:1,turnShow:0,turnIntoFront:false,dir:cornCardinal(a.x,a.y),candidate:-1,dwell:0,x:m.x,y:m.y,stride:0,walk:false,stop:0,moveFor:0,lock:'',hit:0,freezeTurn:0,ix:0,iy:0};
 }
 return m.clook
}
function cornLookOnHit(m,why){
 const s=cornLookOf(m);
 // A rapid stream of bullets can't hold her in the old heading forever.
 if(s.hit<=0)s.freezeTurn=.108;
 s.hit=.38;
 const dx=m.x-p.x,dy=m.y-p.y,k=Math.hypot(dx,dy);
 s.ix=k>.01?dx/k:0;s.iy=k>.01?dy/k:0;
 if(why==='gate'||why==='corn-return'){s.ix=0;s.iy=0}
}
function cornLookTick(m,target,dt){
 const s=cornLookOf(m),dx=m.x-s.x,dy=m.y-s.y,len=Math.hypot(dx,dy);
 s.x=m.x;s.y=m.y;s.hit=Math.max(0,s.hit-dt);s.freezeTurn=Math.max(0,s.freezeTurn-dt);s.turnShow=Math.max(0,(s.turnShow||0)-dt);
 if(m.intro<=0&&m.openFace>0)m.openFace=Math.max(0,m.openFace-dt);
 const canWalk=m.intro<=0&&m.stage===0, moved=len>Math.max(.038,dt*3);
 if(canWalk&&moved){
  s.moveFor+=dt;s.stop=0;
  if(s.moveFor>.021){s.walk=true;s.stride=(s.stride+len)%26.4}
 }else if(!canWalk){
  s.walk=false;s.moveFor=0;s.stop=0;s.stride=0
 }else{
  s.stop+=dt;s.moveFor=0;
  if(s.stop>.069){s.walk=false;s.stride=0}
 }
 let wind='',locked=false;
 if(m.intro>0){locked=false}
 else if(m.stage===1){
  wind=(m.plan?.type||m.attack)+':'+(m.round||0);
  locked=!!(m.plan||m.attack);
  if(locked&&s.lock!==wind){
   const a=m.cornArtAim;
   if(a){s.dir=!(a[0]||a[1])?s.dir:cornCardinal(a[0],a[1]);s.candidate=-1;s.dwell=0}
   s.lock=wind
  }
 }else if(m.stage===2){
  // When the strike is active never let orbiting shots rotate the silhouette.
  locked=!!m.plan||m.time>Math.min(.16,(m.recoverTime||.6)*.36)
 }
 if(!m.stage)s.lock='';
 if(!locked&&s.freezeTurn<=0&&m.hp>0){
  const tx=target.x-m.x,want=Math.abs(tx)>12?(tx<0?-1:1):0;
  if(!want||want===s.celSide){s.celCandidate=0;s.celDwell=0}
  else{
   if(s.celCandidate!==want){s.celCandidate=want;s.celDwell=0}
   s.celDwell+=dt;
   if(s.celDwell>=.102){s.celSide=want;s.celCandidate=0;s.celDwell=0}
  }
 }else {s.celCandidate=0;s.celDwell=0}
 if(locked||s.freezeTurn>0||m.hp<=0){s.candidate=-1;s.dwell=0;return}
 const tx=target.x-m.x,ty=target.y-m.y,r=Math.hypot(tx,ty);
 if(r<Math.max(15,m.r*.91)){s.candidate=-1;s.dwell=0;return}
 const want=cornCardinal(tx,ty),A=CORN_CARDINALS[want],B=CORN_CARDINALS[s.dir];
 const advantage=(tx*(A[0]-B[0])+ty*(A[1]-B[1]))/r;
 if(want===s.dir||advantage<.165){s.candidate=-1;s.dwell=0;return}
 if(s.candidate!==want){s.candidate=want;s.dwell=0}
 s.dwell+=dt;
 if(s.dwell>=(m.intro>0?.075:.087)){
  if((want===1)!==(s.dir===1)&&m.intro<=0&&!m.stage){s.turnShow=.115;s.turnIntoFront=want===1}
  s.dir=want;s.candidate=-1;s.dwell=0
 }
}
function cornParachute(x,y,phase,fold=false){
 const w=fold?Math.max(14,34-16*phase):35+2.5*Math.sin(phase*TA),s=fold?phase*7:0;
 const old=b;b=cx;
 // Glowing silk cords connecting to the triple-dome dark-violet umbrella
 path('#5a3966',1,[x-w*.95,y+7,x-14,y+39-s,x,y+56-s,x+14,y+39-s,x+w*.95,y+7]);
 path('#d894c8',1,[x-w*.55,y+5,x-7,y+40-s,x,y+56-s,x+7,y+40-s,x+w*.55,y+5]);
 // Triple-dome gothic purple canopy matching corn-entrance CG
 cx.save();
 cx.fillStyle='#2b173c';
 for(const [ox,oy,rx,ry] of [[-w*.56,y+1-s*.4,w*.50,12],[w*.56,y+1-s*.4,w*.50,12],[0,y-4-s,w*.58,15]]){
  cx.beginPath();cx.ellipse(x+ox,oy,rx,ry,0,PI,TA);cx.closePath();cx.fill();
 }
 cx.fillStyle='#5f2e78';
 for(const [ox,oy,rx,ry] of [[-w*.56,y+1-s*.4,w*.44,10],[w*.56,y+1-s*.4,w*.44,10],[0,y-4-s,w*.52,13]]){
  cx.beginPath();cx.ellipse(x+ox,oy,rx,ry,0,PI,TA);cx.closePath();cx.fill();
 }
 cx.fillStyle='#8c4ba6';
 cx.beginPath();cx.ellipse(x,y-5-s,w*.32,9,0,PI,TA);cx.closePath();cx.fill();
 // Luminous violet-gold umbrella ribs & scalloped lace rim
 cx.strokeStyle='#e8a8ff';cx.lineWidth=1.1;
 for(const ox of [-w*.56,0,w*.56]){
  cx.beginPath();cx.moveTo(x+ox,y-14-s*.7);cx.lineTo(x+ox*.9,y+4-s*.2);cx.stroke();
 }
 for(let i=-4;i<=4;i++){
  const lx=x+i*(w*.23),ly=y+3+(i%2?2:0)-s*.2;
  R(lx-2,ly,4,2,i%2?'#f4b8e6':'#9e5bc2');
 }
 // Floating dark-purple ribbons & crown glint
 const sway=Math.sin(phase*TA*1.5)*4;
 path('#b86be0',1.5,[x-w*.92,y+6,x-w*.98+sway,y+15,x-w*.90-sway*.5,y+23]);
 path('#b86be0',1.5,[x+w*.92,y+6,x+w*.98-sway,y+15,x+w*.90+sway*.5,y+23]);
 star(x,y-17-s,'#ffd2ff',2);
 cx.restore();
 b=old
}


// Two optional rooms attached to formal patrol by visible doors. The main patrol stays paused.
const AREA_D={
 root:{id:'root',map:'浅水沉殿',port:'西泵站西侧',title:'沉殿断根',x:70,y:320,ink:'#a4e5b2',fill:'#275050',edge:'#586d60',hp:280,mobs:['攀苔根虾','扎地藤苞','沉钟壳卫','幽灯盲鳗'],walls:[[393,206,39,40],[668,206,39,40],[394,363,35,40],[670,363,35,40]]},
 corn:{id:'corn',map:'紫伞货场',port:'外港灯塔南侧',title:'朱月收伞',x:1494,y:233,ink:'#e3bef2',fill:'#433451',edge:'#7a5c71',hp:310,mobs:['碎伞玉米仔','撒粒伞囊','卷索搬运仔','补伞小章'],walls:[[390,212,44,27],[656,214,49,25],[400,371,40,33],[661,379,40,29]]}
};
function domainBossHp(id,isRush=false){
 const base=AREA_D[id]?.hp||280;
 const hm=(difficulty==='hard'?1.30:1)*(1+pressure*.25)*(1+heatLevel()*.065)*(heatOn('hBoss')?1.40:1)*(isRush?1.34:1);
 return Math.round(base*hm);
}
const AREA_B=[305,137,760,476],AREA_KEY='undertow-domain-merits-v1';
let areaRun=null,areaScene=null,areaArchive=areaRead(),areaSaved=true;
// Optional domains are dry annexes on the same world coordinates and update loop.
const PATROL_H=600,DOMAIN_LIP=557,DOMAIN_PERMIT='undertow-patrol-domains-v2';
const DOMAIN_WORLDS={
 root:{id:'root',dx:-200,dy:520,west:223,east:277,entry:'西泵站南侧升桥'},
 corn:{id:'corn',dx:777,dy:520,west:1420,east:1474,entry:'外港防波堤南端高桥'}
};
// Two bespoke visual / collision kits, drawn at native world pixels. Practice stages retain their old geometry.
// A genuine high deck across the west pool, and one movable cargo stack.
const WEST_WALK={id:'vault-west-viaduct',l:318,u:274,r:426,v:307,rise:11};
const YARD_LEVER={x:674,y:175};
const YARD_RAIL={top:246,bottom:298};
let yardSlot=0,yardMove=null;
function sideStageDeck(){
 const d=DOMAIN_WORLDS.root,q=WEST_WALK,l=q.l+d.dx,r=q.r+d.dx,u=q.u+d.dy,v=q.v+d.dy;
 return makeRaised(q.id,[[l,u,r,v]],[PORT(0,l,u,v,1,15),PORT(0,r,u,v,-1,15)],'stone',q.rise)
}
function sameVaultDeck(x,y){
 return bridgeAt(x,y)?.id===WEST_WALK.id;
}
function splitVaultWater(){
 const d=DOMAIN_WORLDS.root,b=WEST_WALK,R=[b.l+d.dx,b.u+d.dy,b.r+d.dx,b.v+d.dy];
 return SCENE_DEEP.flatMap(([l,u,r,v])=>{
  const a=Math.max(l,R[0]),t=Math.max(u,R[1]),c=Math.min(r,R[2]),h=Math.min(v,R[3]);
  if(a>=c||t>=h)return [[l,u,r,v]];
  return [[l,u,r,t],[l,h,r,v],[l,t,a,h],[c,t,r,h]].filter(([x,y,z,k])=>x<z&&y<k)
 });
}
function yardStack(){
 return DOMAIN_PROPS.corn.find(o=>o.k==='stack')
}
function yardStackRect(slot=yardSlot){
 const [x,y,w,h]=yardStack().r;
 return [x,slot?DOMAIN_WORLDS.corn.dy+YARD_RAIL.top:y,w,h];
}
function yardSolids(){
 return DOMAIN_PROPS.corn.flatMap(q=>q.k==='stack'?(yardMove?.lifted?[]:[yardStackRect()]):[q.r])
}
function yardControls(reset=false){
 // Invalidate collision and radar together. Nothing new is stored on disk.
 if(reset){yardMove=null;yardSlot=0}
 domainSolids.splice(0,domainSolids.length,...domainWalls(DOMAIN_WORLDS.root),...yardSolids());
 flows.clear();flow=null;navT=0;radarBaseVersion++;radarCached=null;
}
function yardLeverSpot(){
 const q=DOMAIN_WORLDS.corn;
 return {x:q.dx+YARD_LEVER.x,y:q.dy+YARD_LEVER.y}
}
function yardNearLever(){
 if(mode!=='play'||!domainEnabled()||p.hp<=0||domainAt(p.x,p.y)?.id!=='corn')return false;
 const pos=yardLeverSpot();
 return dist(p,pos)<29&&sight(p,pos,1)
}
function yardSetLever(){
 if(!yardNearLever()||yardMove)return false;
 yardMove={from:yardSlot,to:1-yardSlot,age:0,lower:0,lifted:false,wait:false};
 Sound.cue('pick');note(yardSlot?'吊箱回移 · 前往南装卸点':'吊箱北移 · 打开南侧直道',1.45);
 return true
}
function yardOccupied(r){
 const [x,y,w,h]=r;
 const hit=m=>{
  const R=(m===p?5:m.r||7)+3;
  return m.hp>0&&m.x+R>x&&m.x-R<x+w&&m.y+R>y&&m.y-R<y+h;
 };
 return hit(p)||foes.some(hit);
}
function yardTransfer(dt){
 const q=yardMove;if(!q||!domainEnabled())return;
 q.age=Math.min(.92,q.age+dt);
 if(!q.lifted&&q.age>=.22){q.lifted=true;yardControls();Sound.cue('cornClick')}
 if(q.age<.92)return;
 const target=yardStackRect(q.to);
 if(yardOccupied(target)){
  if(!q.wait){q.wait=true;note('落位处有人 · 吊箱悬停',1.2)}
  q.lower=Math.max(0,q.lower-dt*4.3);
  return
 }
 q.wait=false;q.lower=Math.min(1,q.lower+dt*3.0);
 if(q.lower<1)return;
 yardSlot=q.to;yardMove=null;yardControls();
 const [x,y,w,h]=target;ring(x+w*.5,y+h,GOLD,22,.30);puff(x+w/2,y+h-5,'#b0a09a',8);Sound.cue('cornLand');
 note(yardSlot?'货箱落在北位 · 南道通行':'货箱回到南位 · 北道通行',1.33)
}
function yardLeverHud(){
 const el=$('yardLever'),valid=yardNearLever();
 el.hidden=!valid;el.disabled=!valid||!!yardMove;
 if(valid)setText(el,yardMove?(yardMove.wait?'吊箱悬停':'吊箱移动中'):yardSlot?'吊箱回位 · Z':'吊箱北移 · Z')
}
function routeStageGround(q){
 if(q.id==='root'){
  const a=WEST_WALK;
  for(const [x,sg] of [[a.l+1,1],[a.r-1,-1]]){
   for(const y of [a.u+2,a.v-2]){R(x-2,y-5,5,8,'#243943');R(x-2,y-5,5,2,'#c6b382');}
   dockArrow(x-4*sg,(a.u+a.v)/2,sg,0,'#d5c18c',7);
  }
  // Ramp mouths are the yellow-edged breaks; the darker horizontal shadows are under-deck water.
  dockLabel('#e0cda4',a.r-32,a.v+22,'高架石径',9);
  return
 }
 for(const y of [YARD_RAIL.top,YARD_RAIL.bottom]){
  const x=676,w=59,h=29;
  R(x-1,y-1,w+2,h+2,'#4b5253');
  for(const u of [x,x+w])for(const [v,s] of [[y,1],[y+h,-1]]){
   R(u-4,v-1,9,2,'#e3b77e');R(u-1,v-3*s,2,7,'#e3b77e');
  }
  dockLabel('#bfb493',x-15,y+h+10,y===YARD_RAIL.top?'北位':'南位',8)
 }
 for(let y=YARD_RAIL.top-7;y<=YARD_RAIL.bottom+36;y+=7){
  R(704,y,1,4,'#9e8d77');R(709,y,1,4,'#9e8d77');R(700,y+1,14,1,'#7e766c');
 }
}
function yardLiftInk(q,T){
 const [x,y,w,h]=yardStackRect(),job=yardMove;
 let Y=y,z=0;
 if(job){
  const from=yardStackRect(job.from)[1],to=yardStackRect(job.to)[1],u=bound((job.age-.22)/.70,0,1);
  Y=from+(to-from)*u*u*(3-2*u);z=job.age<.22?Math.round(job.age/.22*31):31*(1-job.lower)
 }
 const moveY=Y-q.dy,localX=x-q.dx+Math.round(w*.5);
 // Fixed overhead rail, simple hoist chain and the bolt-on control box by the bridge.
 b.save();b.translate(q.dx,q.dy);
 for(const X of [localX-8,localX+8]){
  path('#2c3b48',3,[X,141,X,321]);
  L(X,141,X,321,'#9b9280');
  for(let a=151;a<=319;a+=19){R(X-3,a,7,2,'#ac9881');}
 }
 P('#394957',688,145,721,145,727,152,685,152);R(690,143,30,2,'#c1ac8f');
 const {x:K,y:L0}=YARD_LEVER;
 panel(K-6,L0-8,13,10,'#a09870','#425b5d',5);
 R(K-4,L0-12,3,7,'#61716b');path('#c89568',2,[K,L0-12,K+(job?3:yardSlot?-5:5),L0-18]);
 R(K+(job?3:yardSlot?-5:5)-1,L0-19,3,3,job?'#fff1a0':'#fdc288');
 R(K-5,L0+4,10,1,'#b1cebb');
 if(!job||job.lifted){
  const over=moveY-15,rope=over-37-z;
  R(localX-9,over-1,18,4,'#3c484e');R(localX-7,over-1,14,2,'#dfbd88');
  for(const j of [-1,1])path('#ddb68c',1,[localX+j*6,over,localX+j*15,rope+8,localX+j*18,rope+9]);
  if(job&&job.wait)star(localX,over-5,'#ffd793',2);
 }
 b.restore()
}
function yardCrateAtFrame(arr){
 const q=DOMAIN_WORLDS.corn,o=yardStack(),job=yardMove,[x,y,w,h]=yardStackRect();
 if(!job){
  arr.push({y:y+h,fn:()=>yardProp({...o,r:[x,y,w,h]})});return;
 }
 const source=yardStackRect(job.from)[1],dest=yardStackRect(job.to)[1],
  u=bound((job.age-.22)/.70,0,1),wy=source+(dest-source)*u*u*(3-2*u),
  z=job.age<.22?Math.round(job.age/.22*31):31*(1-job.lower);
 if(!worksNear(x+w/2,wy-30,w+24,83))return;
 arr.push({y:wy+h,fn:()=>{
  E(x+w*.51,wy+h+4,w*.66,7,'#29384175');
  b.save();b.translate(0,-Math.round(z));yardProp({...o,r:[x,wy,w,h]});b.restore();
 }})
}

const DOMAIN_STAGE={
 root:{
  props:[
   {k:'archL',r:[391,202,28,31],rise:71},
   {k:'archR',r:[667,195,30,35],rise:73},
   {k:'reliquary',r:[377,374,29,30],rise:26},
   {k:'ruin',r:[634,390,26,28],rise:33},
   {k:'stump',r:[707,254,23,31],rise:32}
  ],
  wet:[[314,234,421,390],[666,341,754,446]],
  deep:[[326,253,373,331],[704,362,739,411]],
  dry:[[376,309,430,333],[660,385,701,412]]
 },
 corn:{
  props:[
   {k:'hoist',r:[403,204,38,29],rise:91},
   {k:'load',r:[365,246,57,25],rise:23},
   {k:'flat',r:[391,337,56,37],rise:24},
   {k:'long',r:[465,390,91,23],rise:24},
   {k:'stack',r:[676,298,59,29],rise:43},
   {k:'load',r:[690,197,40,27],rise:24},
   {k:'flat',r:[600,414,59,24],rise:18}
  ],
  wet:[],deep:[],dry:[]
 }
};
function sceneShift(q,rect){return [rect[0]+q.dx,rect[1]+q.dy,rect[2],rect[3]]}
const DOMAIN_PROPS=Object.fromEntries(Object.values(DOMAIN_WORLDS).map(q=>[q.id,DOMAIN_STAGE[q.id].props.map(ob=>({...ob,r:sceneShift(q,ob.r)}))]));
const rootsWorld=DOMAIN_WORLDS.root;
const SCENE_DEEP=DOMAIN_STAGE.root.deep.map(([l,u,r,d])=>[l+rootsWorld.dx,u+rootsWorld.dy,r+rootsWorld.dx,d+rootsWorld.dy]);
const SCENE_FOOT_DEEP=splitVaultWater();
const SCENE_DEPTH=([l,u,r,d],x,y,n=0)=>x+n>l&&x-n<r&&y+n>u&&y-n<d;
const ROOT_SHALLOWS={domain:true};
function sceneWater(x,y){
 if(!domainEnabled()||x>560||y<740)return null;
 const u=x-rootsWorld.dx,v=y-rootsWorld.dy;
 return DOMAIN_STAGE.root.wet.some(r=>SCENE_DEPTH(r,u,v))&&!DOMAIN_STAGE.root.dry.some(r=>SCENE_DEPTH(r,u,v))?ROOT_SHALLOWS:null;
}
function sceneDepthHit(x,y,r){
 return y>743&&x<570&&domainEnabled()&&SCENE_DEEP.some(q=>SCENE_DEPTH(q,x,y,r));
}
function sceneWetStep(foot=1){
 if(!sceneWater(p.x,p.y)||sameVaultDeck(p.x,p.y)||foot<=.15||t<(p.shallowMark||0))return;
 p.shallowMark=t+.15;
 const x=p.x-(p.run?p.moveX*3:0),y=p.y-(p.run?p.moveY*3:0);
 ring(x,y,'#9ad5c9',9,.22,'sceneRipple');puff(x,y-1,'#9bc9c4',3)
}
function sceneImpact(x,y){
 if(y<627||!domainEnabled())return false;
 const z=domainAt(x,y);
 if(!z)return false;
 const ob=domainWalls(z).find(([l,t,w,h])=>{return x>=l-2&&x<=l+w+2&&y>=t-2&&y<=t+h+2});
 if(!ob)return false;
 puff(x,y-11,z.id==='root'?'#c3bba0':'#ffd38a',5);
 return true
}
function sceneTile(q){
 b.save();b.translate(q.dx,q.dy);
 if(q.id==='root')vaultGround();
 else yardGround();
 routeStageGround(q);
 b.restore()
}
function sceneStoneSlab(x,y,w,h,style=0){
 const tops=['#486365','#53726e','#5c716d','#465c5b'],hi=['#607a74','#67877c','#799085','#61716c'];
 P('#263d48',x-2,y+h-1,x+w,y+h-1,x+w+5,y+h+4,x+2,y+h+4);
 P(tops[style%4],x,y+2,x+4,y,x+w,y+1,x+w-2,y+h-1,x+1,y+h-2);
 L(x+4,y+1,x+w-1,y+2,hi[style%4]);
 if(style%2){path('#365054',1,[x+w*.59,y+1,x+w*.55,y+6,x+w*.62,y+11]);}
 if((w+y+x)%4===0){R(x+5,y+6,6,2,'#5b8070');R(x+5,y+8,4,1,'#647b66')}
}
function vaultGround(){
 // An old crescent apse and dark water forecourt, laid in stone tiers, no recycled dock/room tile.
 P('#23404b',294,163,385,106,625,91,733,105,773,169,777,436,746,485,330,480,291,414);
 P('#385453',301,160,387,119,631,102,732,114,761,167,769,430,739,478,330,471,300,417);
 R(307,144,450,325,'#2c484e');
 for(let row=0,y=145;y<471;y+=19,row++)for(let x=309-(row%2)*9;x<753;x+=36){
  if(x<306)continue;
  sceneStoneSlab(x,y,Math.min(35,756-x),18,Math.floor(hash(x,y)*4))
 }
 // Dark behind the remains of a vaulted back wall above the combat floor.
 P('#223742',321,166,360,130,393,129,418,110,448,110,475,126,491,124,515,103,544,105,564,119,603,108,645,108,680,129,723,121,750,156,747,192,333,194);
 for(const o of [[347,160],[508,147],[648,151],[717,156]]){
  const [x,y]=o;
  P('#283f49',x-16,y+38,x-16,y-2,x-10,y-13,x,y-22,x+10,y-13,x+16,y-2,x+16,y+38);
  path('#54706c',2,[x-15,y+23,x-15,y,x-9,y-11,x,y-19,x+9,y-11,x+15,y,x+15,y+23]);
 }
 // Flooded side galleries: green-blue shallows with dedicated dark drop-offs and sand-slab crossings.
 for(const [i,rect] of DOMAIN_STAGE.root.wet.entries()){
  const [l,u,r,d]=rect;
  P('#76938a',l-1,u+10,l+12,u-4,r-1,u-3,r+4,u+22,r+1,d-6,r-11,d+4,l-2,d+2);
  P('#243d49',l+1,u+11,l+13,u,r-2,u,r,u+21,r,d-5,r-12,d,l,d);
  P('#38626b',l+2,u+15,l+15,u+4,r-3,u+4,r-2,u+25,r-2,d-7,r-12,d-1,l+2,d-1);
  const [x,y,X,Y]=DOMAIN_STAGE.root.deep[i];
  P('#204254',x-3,y+2,x+4,y-3,X-2,y-2,X+4,y+4,X+2,Y-5,X-3,Y+2,x-2,Y);
  R(x,y,X-x,Y-y,'#1a3445');path('#527d7c',2,[x,y+2,x,y,X,y,X,Y-4,X-6,Y]);
  for(let v=u+8;v<d;v+=8)for(let k=0;k<4;k++){
   const a=l+Math.floor(hash(v,k)*((r-l)-12));
   R(a,v,6+k,1,k%2?'#56868a':'#689d97');
   if(a>x+7&&a<X-12&&v>y+5&&v<Y-5)R(a,v+1,6,1,'#294b5a')
  }
 }
 for(const [l,u,r,d] of DOMAIN_STAGE.root.dry){
  P('#293d42',l-4,u+3,r+2,u+3,r+3,d+2,l-3,d+3);
  for(let x=l;x<r;x+=14)sceneStoneSlab(x,u,Math.min(r-x,13),d-u,2)
 }
 // Flood stairs curve into the protected dry theatre with root channels carved in its floor.
 for(let i=0;i<5;i++){
  const l=465+i*13,r=661-i*13,y=353+i*7;
  P(i%2?'#4d6a65':'#59756c',l,y,l+8,y-4,r-8,y-4,r,y,r-7,y+5,l+6,y+5);
  path('#8b9b81',1,[l+6,y-1,r-7,y-1]);L(l+12,y+4,r-11,y+4,'#354c50')
 }
 // Four cracks fan out from the anchor rings beneath the real boss stance.
 const mx=582,my=279;
 E(mx,my+9,89,42,'#273d43');E(mx,my+7,87,38,'#74867a');E(mx,my+5,82,34,'#4e6a62');
 E(mx,my+3,71,27,'#314c51');E(mx,my+1,69,25,'#5e7768');E(mx,my,57,19,'#455d59');
 P('#87947b',mx-28,my+1,mx-9,my-12,mx+25,my-7,mx+30,my+7,mx-6,my+16);
 for(const side of [-1,1])for(const [xx,yy] of [[68,29],[91,5],[42,-31]]){
  const px=mx+side*xx,py=my+yy;
  path('#343c40',7,[mx+side*10,my,px-side*17,py+5,px,py]);
  path('#8d756b',2,[mx+side*12,my-1,px-side*17,py+4,px,py-1]);
  for(let j=0;j<3;j++)R(px-side*j*4-1,py+j%2-3,3,3,j%2?'#7d8973':'#ad8387')
 }
 for(const [x,y] of [[329,202],[344,348],[401,246],[409,440],[705,231],[734,284],[694,439],[663,456],[538,188],[598,197],[338,434]]){
  sceneMoss(x,y)
 }
 const ink='#9cd3b7';
 for(const [x,y] of [[445,174],[469,407],[685,326]]){
  L(x-9,y+2,x+12,y+2,'#344e51',2);R(x-7,y,15,1,ink);R(x-5,y-5,2,8,'#6a8d83');R(x+6,y-5,2,8,'#6a8d83');
 }
 // Bioluminescent crimson spore coral clusters & ancient altar rune inlays
 for(const [cx0,cy0] of [[358,236],[372,386],[714,252],[702,398],[486,184],[634,424]]){
  E(cx0,cy0+2,8,3,'#1b353c');
  for(let k=-2;k<=2;k++){
   const h=5+Math.abs((k*7+cx0)%6);
   path('#4e3c48',1,[cx0+k*3,cy0+1,cx0+k*3.6,cy0-h]);
   R(cx0+k*3.6-1,cy0-h-1,2,2,k%2?'#ff7888':'#8ef4c8');
  }
 }
 // Inscribed emerald altar inner sigil ring
 b.save();b.strokeStyle='#7ee8c266';b.lineWidth=1.2;b.setLineDash([4,4]);
 b.beginPath();b.ellipse(mx,my+1,48,16,0,0,TA);b.stroke();b.setLineDash([]);b.restore();
 dockLabel('#c9d3ae',471,218,'沉殿 · 祭台',10);
}
function sceneMoss(x,y){
 E(x,y,10,4,'#355b5a');
 for(let i=0;i<5;i++){
  const a=x-7+i*4,hh=5+Math.trunc(hash(y,i)*12);
  path('#334b43',3,[a,y,a-1,y-hh/2,a+2,y-hh]);
  path(i%2?'#a7af90':'#759c8a',1,[a,y-2,a-2,y-hh/2,a+1,y-hh]);
  if(i%2)R(a,y-hh,3,2,'#d0a299');
 }
}
function vaultArch(x,y,w,h,side){
 const s=side;
 E(x+w*.5,y+h+4,w*.66,7,'#1f354397');
 // Broken arch voussoirs lean toward the missing crown. Its feet, not the span, are the obstacles.
 b.save();b.translate(x+(s<0?w:0),y);b.scale(s,1);
 P('#213a43',0,h,0,-35,8,-55,22,-67,43,-73,62,-72,73,-67,67,-57,49,-61,31,-54,19,-37,17,-10,25,9,28,h);
 P('#637f7c',2,h-5,3,-34,10,-52,24,-64,45,-69,63,-67,68,-64,65,-60,48,-64,31,-58,19,-47,12,-32,12,h-7);
 path('#8ea296',2,[4,h-5,5,-35,12,-52,25,-62,43,-66,62,-65]);
 path('#3a5255',2,[1,-11,16,-10]);path('#394f53',2,[3,-31,15,-28]);path('#354e53',2,[9,-48,22,-42]);
 path('#3c5556',2,[21,-59,31,-51]);path('#3d5151',2,[39,-67,43,-61]);path('#394f4f',2,[57,-67,57,-61]);
 for(let j=0;j<5;j++){
  const a=j*9+11,v=-46-Math.round(Math.cos(j*.45)*19);
  path('#405c50',2,[a,v,a-2,v+8,a+2,v+13]);R(a-1,v+9,3,2,'#839877');
 }
 panel(1,4,w-3,h-1,'#718678','#3f5b5d',11);
 R(4,8,w-8,2,'#95a48d');
 path('#5e655a',2,[w-11,-11,w-14,1,w-8,11,w-12,h-2]);
 b.restore()
}
function vaultProp(ob){
 const [x,y,w,h]=ob.r;
 if(ob.k==='archL'||ob.k==='archR'){vaultArch(x,y,w,h,ob.k==='archL'?1:-1);return}
 E(x+w*.51,y+h+3,w*.65,6,'#223841a0');
 const z=ob.rise;
 if(ob.k==='reliquary'){
  panel(x,y-z*.48,w,h,'#7b8170','#4a635e',14);
  P('#374d50',x+4,y-7,x+8,y-15,x+w-8,y-16,x+w-4,y-8,x+w-6,y+3,x+7,y+3);
  P('#a99c77',x+w*.5,y-12,x+w*.68,y-6,x+w*.50,y-1,x+w*.30,y-6);
  sceneMoss(x+w-3,y+h-3);return;
 }
 P('#263943',x-1,y+h-2,x-1,y-16,x+4,y-z,x+w-5,y-z+4,x+w,y-6,x+w,y+h-3);
 P('#68817a',x+2,y+h-3,x+2,y-14,x+6,y-z+4,x+w-7,y-z+7,x+w-4,y-6,x+w-3,y+h-4);
 path('#9ca692',2,[x+3,y-12,x+8,y-z+6,x+w-7,y-z+9]);
 path('#405b5b',2,[x+w*.57,y-z+11,x+w*.46,y-5,x+w*.63,y+5,x+w*.49,y+15]);
 sceneMoss(x+5,y+h-4);sceneMoss(x+w-2,y+h-5)
}
function yardGround(){
 // Long dry cargo turn-ins leading to two ways around the staggered stacks.
 P('#283642',293,147,748,126,776,171,768,461,748,482,313,471,294,440);
 P('#516066',300,150,744,133,766,173,760,456,741,472,317,465,302,435);
 R(308,148,447,315,'#51595e');
 for(let u=151,j=0;u<461;u+=24,j++){
  for(let x=310+(j%2)*19;x<748;x+=48){
   R(x,u,Math.min(47,751-x),23,hash(x,u)>.49?'#515d62':'#576168');
   R(x,u,Math.min(46,750-x),1,'#616c70');
   if(hash(u,x)>.80){R(x+5,u+7,12,1,'#707777');R(x+8,u+17,4,2,'#46535a')}
  }
 }
 // Yellow quay turnouts, painted corners, rail hardware and the genuine landing lane.
 P('#4c555f',484,150,636,150,656,226,646,362,606,441,534,442,495,360);
 path('#81908d',2,[485,150,496,356,536,441]);path('#81908d',2,[637,151,656,227,647,363,607,440]);
 for(const q of [[343,180,343,416],[522,151,522,361],[633,151,633,255],[707,337,707,446]]){
  const [x,u,X,v]=q;
  for(let y=u;y<v;y+=8){R(x-10,y,20,3,'#39474d');R(x-8,y+1,16,1,'#62615c');}
  for(const k of [-5,5]){L(x+k,u,X+k,v,'#3c474b',3);L(x+k,u,X+k,v,'#827b6c',1)}
 }
 for(const [x,y] of [[318,156],[648,163],[739,160],[322,444],[727,443],[615,234],[616,354]]){
  R(x,y,24,13,'#677675');R(x+2,y+1,20,1,'#899594');
  for(let k=0;k<5;k++)R(x+4+k*3,y+4,2,6,'#425158')
 }
 for(const [x,y,k] of [[553,179,'A'],[699,224,'B'],[410,427,'C']]){
  dockLabel('#bbbfaa',x,y,k,25);dockLabel('#959f95',x+19,y+5,'货位',9);
  for(const q of [-1,1]){
   L(x-7,y+q*13,x+35,y+q*13,'#957f68');
   R(x-7,y+q*13,7,2,'#d0b180');R(x+28,y+q*13,7,2,'#d0b180')
  }
 }
 for(const [x,y] of [[467,240],[682,264],[473,373],[651,380],[361,310]]){
  for(let k=0;k<3;k++)P('#b29975',x-7,y+k*5,x,y+k*5+4,x+7,y+k*5,x+6,y+k*5-2,x,y+k*5+1,x-6,y+k*5-2)
 }
 for(const [x,y] of [[342,221],[441,315],[733,272],[657,455]]){
  E(x,y,10,4,'#3e4b52');R(x-5,y-2,11,3,'#8a7d69');R(x-4,y-9,4,8,'#a08971');R(x-4,y-9,4,2,'#ecc997');
 }
 // An alternate stripe wraps the small landing stage instead of duplicating the shrine's central stone ring.
 const x=584,y=281;
 path('#e6b887',2,[x-44,y-16,x-44,y-23,x+41,y-23,x+41,y-16]);
 path('#e6b887',2,[x-44,y+18,x-44,y+24,x+41,y+24,x+41,y+18]);
 L(x-12,y+6,x+12,y+6,'#cbb48a');
 for(const k of [-1,1])L(x+12*k,y-5,x+8*k,y+6,'#b89973');
 // Neon violet landing diamond & harbor floodlight puddles + covered purple corn crates
 b.save();b.strokeStyle='#d488f066';b.lineWidth=1.4;
 b.beginPath();b.moveTo(x,y-20);b.lineTo(x+32,y+1);b.lineTo(x,y+21);b.lineTo(x-32,y+1);b.closePath();b.stroke();
 b.restore();
 for(const [px,py,rx,ry] of [[428,236,16,6],[678,342,18,6],[458,418,14,5],[664,196,15,5]]){
  E(px,py,rx,ry,'#293c4d99');E(px-2,py-1,rx*.55,ry*.45,'#9e7ec244');
 }
 for(const [kx,ky] of [[338,162],[728,164],[334,436],[726,438]]){
  R(kx-5,ky-4,10,8,'#2c2238');R(kx-4,ky-3,8,5,'#6b3c82');R(kx-3,ky-2,6,2,'#c788e6');
 }
 dockLabel('#d8c2a2',556,318,'伞降卸货线',10)
}
function yardCrate(x,y,w,h,variant=0,rise=22){
 const cs=[['#897465','#9f8a72','#534d47','#bca184'],['#5e7779','#81958a','#465d62','#b1b597'],['#787177','#927c83','#504e58','#c2a1a0']][variant%3];
 const [base,top,deep,high]=cs;
 panel(x,y-rise,w,h,top,deep,rise);
 R(x+3,y-rise+7,w-6,Math.max(12,h-12),base);
 R(x+2,y-1,w-4,h-3,deep);
 for(let i=6;i<w-5;i+=8){
  R(x+i,y-rise+8,2,h-13,high);
  R(x+i,y+2,2,h-5,base);
 }
 for(const dx of [1,w-5]){
  R(x+dx,y-rise+6,4,h+rise-9,deep);
  R(x+dx+1,y-rise+8,1,h+rise-13,high);
  for(const Y of [y-rise+10,y+h-6])screw(x+dx+2,Y)
 }
 L(x+5,y-rise+5,x+w-4,y-rise+5,high);L(x+5,y+h-3,x+w-6,y+h-3,base);
 R(x+9,y+h-9,15,5,'#bfa479');R(x+11,y+h-8,10,1,'#e9c89a');
 for(let i=10;i<w-11;i+=15)R(x+i,y-rise+4,5,2,high)
}
function yardHoist(x,y,w,h){
 E(x+w*.56,y+h+4,w*.65,7,'#182e3990');
 panel(x,y,w,h,'#8e8580','#4e535a',10);
 hazard(x+4,y+h-8,w-8);
 for(const a of [x+4,x+w-9]){
  P('#293846',a-2,y+h,a-1,y-75,a+7,y-83,a+10,y-76,a+8,y+h);
  R(a+2,y-75,4,y+h-(y-75),'#768c88');R(a+3,y-77,1,82,'#b6aea2');
  R(a+1,y+3,6,9,'#9d9383');
 }
 const m=x+w/2,Y=y-73;
 R(x-4,Y,w+8,10,'#344555');R(x-3,Y+1,w+6,3,'#afab98');
 for(const d of [-1,1])path('#a89579',2,[m+d*12,y-14,m-d*10,y-39,m+d*12,y-61]);
}
function yardProp(q){
 const [x,y,w,h]=q.r;
 if(q.k==='hoist'){yardHoist(x,y,w,h);return}
 E(x+w*.51,y+h+5,w*.62,7,'#1c344194');
 const z=q.k==='long'?0:q.k==='stack'?2:1;
 yardCrate(x,y,w,h,z,q.k==='flat'?14:18);
 if(q.k==='stack'){
  yardCrate(x+5,y-17,w-16,h-6,0,17);
  const t0=x+12;
  L(t0,y-33,t0+11,y-41,'#817e76',2);L(t0+24,y-33,t0+31,y-39,'#c5a387',2);
  R(t0+10,y-43,23,4,'#544d4a');R(t0+12,y-44,18,2,'#af9f8a')
 }
}
function sceneDynamic(T){
 if(!domainEnabled())return;
 const calm=worksQuiet.matches,T0=calm?0:T;
 for(const q of Object.values(DOMAIN_WORLDS)){
  if(camera.y+viewH<q.dy+95||camera.x+viewW<q.dx+295||camera.x>q.dx+781)continue;
  b.save();b.translate(q.dx,q.dy);
  if(q.id==='root'){
   for(const [i,rect] of DOMAIN_STAGE.root.wet.entries()){
    const [l,u,r,d]=rect;
    for(let j=0;j<28;j++){
     const xx=l+4+(j*31+i*17)%(r-l-11),yy=u+6+(j*17)%(d-u-12),p0=(T0*11+j*3.73)%10;
     if(p0<3||!sceneWater(xx+q.dx,yy+q.dy))continue;
     R(xx+(p0|0),yy,5+j%3,1,p0<6?'#689796':'#528287');
    }
   }
   drawDomainAtmosphere('root',T0);
  }else{
   // Parallax is a fixed ground shadow plus a tall diagonal truss and free-swinging cloth.
   const x=427,y=129;
   P('#273e4585',x,y+47,x+5,y+36,x+205,y+18,x+221,y+22,x+214,y+27,x+5,y+52);
   path('#293749',5,[x-8,y+11,x+54,y-13,x+208,y-7,x+229,y+5]);
   path('#314756',5,[x-4,y+22,x+216,y+9,x+229,y+5]);
   path('#b2a593',2,[x-8,y+9,x+54,y-15,x+208,y-8,x+229,y+4]);
   path('#95857a',2,[x-4,y+22,x+57,y-12,x+79,y+17,x+100,y-10,x+123,y+14,x+146,y-9,x+166,y+11,x+188,y-7,x+209,y+10]);
   const trolley=x+140+9*Math.sin(T0*.81),hook=195+3*Math.sin(T0*1.06);
   R(trolley-6,y+7,12,5,'#2e3d4b');R(trolley-4,y+7,8,2,'#bd9b74');
   path('#4a4649',2,[trolley-3,y+12,trolley-3,hook,trolley+5,hook,trolley+5,hook-5]);
   path('#b8a098',1,[trolley-3,y+12,trolley-3,hook,trolley+4,hook]);
   const ox=674,oy=154,swing=Math.sin(T0*1.45)*5;
   path('#292f42',2,[trolley+3,y+12,ox+9,oy+2]);
   P('#705469',ox-19,oy+9,ox-12,oy,ox,oy-4,ox+14,oy,ox+21,oy+8,ox+9,oy+6,ox+swing,oy+12,ox-9,oy+7);
   path('#e2a8bd',1,[ox-17,oy+8,ox-10,oy+1,ox,oy-2,ox+12,oy+1,ox+18,oy+7]);
   path('#b39b8e',1,[ox-16,oy+9,ox+swing,oy+28,ox+17,oy+9]);R(ox+swing-2,oy+27,4,4,'#bd9b77');
   E(ox+swing*.5,oy+59,14,3,'#2c3b4980');
   drawDomainAtmosphere('corn',T0);
  }
  b.restore();if(q.id==='corn')yardLiftInk(q,T0)
 }
}
function drawDomainAtmosphere(id,T0){
 if(worksQuiet.matches)return;
 b.save();
 if(id==='root'){
  // Diagonal sunken-cathedral god rays piercing down into the flooded hall
  b.globalCompositeOperation='lighter';
  for(let i=0;i<4;i++){
   const rx=370+i*108+Math.sin(T0*.35+i)*8;
   const grd=b.createLinearGradient(rx,120,rx-54,430);
   grd.addColorStop(0,'rgba(124,238,216,0.14)');
   grd.addColorStop(0.65,'rgba(82,204,180,0.05)');
   grd.addColorStop(1,'rgba(82,204,180,0)');
   b.fillStyle=grd;
   b.beginPath();b.moveTo(rx-12,118);b.lineTo(rx+22,118);b.lineTo(rx-26,440);b.lineTo(rx-66,440);b.closePath();b.fill();
  }
  b.globalCompositeOperation='source-over';
  // Drifting emerald & crimson bioluminescent spores + water drip ripples
  for(let i=0;i<14;i++){
   const sx=330+((i*73+T0*8)%410),sy=175+((i*53+Math.sin(T0*1.4+i)*14)%270);
   b.globalAlpha=.38+.35*Math.sin(T0*3.2+i*1.7);
   R(sx,sy,2,2,i%3===0?'#ff8698':'#98ffd8');
  }
  for(let i=0;i<3;i++){
   const cyc=(T0*.8+i*.33)%1,rx=358+i*172,ry=220+(i%2)*145;
   b.globalAlpha=(1-cyc)*.42;b.strokeStyle='#9ef4e0';b.lineWidth=1;
   b.beginPath();b.ellipse(rx,ry,3+cyc*13,1.5+cyc*5,0,0,TA);b.stroke();
  }
 }else{
  // Warm harbor spotlight cones sweeping the Purple Umbrella Cargo Yard
  b.globalCompositeOperation='lighter';
  for(const [lx,ly,sw] of [[335,165,1],[732,168,-1]]){
   const ang=(sw>0?.72:2.42)+Math.sin(T0*.75+lx)*.22;
   const gx=lx+Math.cos(ang)*175,gy=ly+Math.sin(ang)*145;
   const grd=b.createLinearGradient(lx,ly,gx,gy);
   grd.addColorStop(0,'rgba(255,214,148,0.16)');
   grd.addColorStop(0.7,'rgba(220,132,248,0.06)');
   grd.addColorStop(1,'rgba(220,132,248,0)');
   b.fillStyle=grd;
   b.beginPath();b.moveTo(lx,ly);b.lineTo(gx-28,gy+18);b.lineTo(gx+28,gy-18);b.closePath();b.fill();
  }
  b.globalCompositeOperation='source-over';
  // Animated marquee lights around the parachute drop pad + drifting violet embers
  const padX=584,padY=281;
  for(let i=0;i<8;i++){
   const lit=Math.floor(T0*6+i)%4===0;
   const lx=padX-42+i*12;
   b.globalAlpha=lit?.95:.35;
   R(lx,padY-24,3,2,lit?'#ffe69c':'#a86ed4');
   R(lx,padY+23,3,2,lit?'#ff96d2':'#a86ed4');
  }
  for(let i=0;i<14;i++){
   const ex=330+((i*61+T0*11)%410),ey=455-((T0*18+i*37)%295);
   b.globalAlpha=.42+.35*Math.sin(T0*4.2+i);
   R(ex,ey,2,2,i%3===0?'#ffb8e8':i%2?'#c482ff':'#ff9466');
  }
 }
 b.restore();
}

// Each domain has a visible reserve echelon. Its members already occupy set posts before combat.
const GUARD_RESERVE={
 root:[[2,607,219,.74],[3,408,339,1.56],[2,665,324,2.47]],
 corn:[[2,528,222,.72],[3,663,343,1.61],[2,552,356,2.46]]
};
const GUARD_SPEC={
 root:[
  {name:'沉钟壳卫',hp:22,speed:52,keep:29,reach:72,cast:.42,rest:.44,rearm:.92,color:'#d8d5a2'},
  {name:'幽灯盲鳗',hp:16,speed:54,keep:71,reach:132,cast:.48,rest:.38,rearm:1.38,color:'#a9e9cc'}
 ],
 corn:[
  {name:'卷索搬运仔',hp:22,speed:54,keep:59,reach:128,cast:.46,rest:.38,rearm:1.18,color:'#f2c287'},
  {name:'补伞小章',hp:15,speed:48,keep:96,reach:88,cast:.42,rest:.38,rearm:2.65,color:'#efb3dc'}
 ]
};
function specialGuard(m){return m.zoneMob&&m.role>=2?GUARD_SPEC[m.domain.id][m.role-2]:null}
function domainReserveSet(s){
 s.queued=[];s.releaseAt=0;s.readyAt=0;s.specialAt=0;
 for(const [role,x,y,offset] of GUARD_RESERVE[s.id]){
  const m=areaMob(role,x+s.zone.dx,y+s.zone.dy,0,s,true);
  if(m){m.reserveOffset=offset;m.reserveReady=false;s.queued.push(m);}
 }
}
function domainReserveTick(s){
 if(!s.queued?.length)return;
 const next=s.queued[0];
 if(next.hp<=0){s.queued.shift();return;}
 const age=t-(s.activationAt||0);
 if(age<next.reserveOffset||t<(s.releaseAt||0))return;
 // No replacement spawn by the player. A close sentry stays put longer, then announces itself and winds up slowly.
 const close=dist(p,next)<43;
 if(close&&age<next.reserveOffset+.64)return;
 s.queued.shift();s.releaseAt=t+.43;
 next.reserveReady=true;next.neutral=false;next.intro=0;next.z=0;
 next.cool=close?1.11:.63+(next.role-2)*.10;next.muster=t+.64;
 const k=s.id==='root'?'puffWarn':'cornClick';
 Sound.cue(k);ring(next.x,next.y,GUARD_SPEC[s.id][next.role-2].color,13,.34);
}
function guardFrontal(m,n,why){
 const q=m.guardCast;
 if(m.domain?.id!=='root'||m.role!==2||m.stage!==1||!q||!['shot','melee','skill','arc','page','vial'].includes(why))return n;
 const a=Math.atan2(p.y-m.y,p.x-m.x);
 if(Math.abs(angGap(q.a,a))>.78)return n;
 m.shellSpark=t+.16;n*=.57;
 return n
}
function guardFindPatch(m){
 if((m.guardPatches||0)>=3)return null;
 let pick=null,cost=Infinity;
 for(const x of foes){
  if(x===m||x.domain!==m.domain||!x.zoneMob||x.neutral||x.hp<=0||x.hp>x.max-1.79||!sight(m,x,2))continue;
  const d=dist(m,x);
  if(d<15||d>78)continue;
  const rank=d+7*x.hp/x.max;
  if(rank<cost){cost=rank;pick=x;}
 }
 return pick
}
function guardRest(m,dt){
 if(m.time>0)return true;
 m.guardCast=null;m.stage=0;
 m.cool=specialGuard(m).rearm;
 return true
}
function guardFinish(m){
 const spec=specialGuard(m),q=m.guardCast,s=m.domain;
 m.stage=2;m.time=spec.rest;
 if(!q)return;
 if(s.id==='root'&&m.role===2){
  const a=Math.atan2(p.y-m.y,p.x-m.x);
  if(domainWatch(m,p)&&dist(m,p)<=q.range&&Math.abs(angGap(q.a,a))<.66&&deckMeleeClear(m,p)&&sight(m,p,2))wounded(10,'',damageFrom(m,'壳卫横扫'));
  Sound.cue('fork');
 }else if(m.role===3&&s.id==='corn'){
  const x=q.target;
  if(x?.hp>0&&!x.neutral&&x.domain===s&&x.zoneMob&&dist(m,x)<83&&sight(m,x,2)){
   const plus=Math.min(2.25,x.max-x.hp);
   if(plus>0){
    x.hp+=plus;x.guardPatchFlash=t+.36;m.guardPatches=(m.guardPatches||0)+1;
    ring(x.x,x.y,'#f1baae',12,.30);
    fx.push({type:'guardPatch',x:m.x,y:m.y-16,x2:x.x,y2:x.y-13,t:.28,max:.28,col:'#efadd5'});
    Sound.cue('cornFlip');
   }
  }
 }else{
  if(domainWatch(m,p)&&pointStroke(m,q.to,p,s.id==='root'?6.2:6.7)&&sight(m,p,1))wounded(s.id==='root'?9:10,'',damageFrom(m,s.id==='root'?'巡线突袭':'卷索冲击'));
  Sound.cue(s.id==='root'?'eelFire':'cornTwang');
 }
}
function guardSpecialStep(m,target,dt){
 if(m.stage===1){if(m.time<=0)guardFinish(m);return true;}
 if(m.stage===2)return guardRest(m,dt);
 const spec=specialGuard(m),s=m.domain,d=dist(m,target),root=s.id==='root';
 if(m.cool<=0&&d<spec.reach&&t>=s.specialAt&&!(s.boss.stage===2&&dist(p,s.boss)<79)){
  const Q=m.role===3&&!root?guardFindPatch(m):target,
   a=Q?Math.atan2(Q.y-m.y,Q.x-m.x):0;
  if(Q&&sight(m,Q,2)){
   const rn=root&&m.role===2?50:root?100:95,L=railLength(m,a,rn,1.75);
   const to={x:m.x+Math.cos(a)*L,y:m.y+Math.sin(a)*L};
   if((m.role===3&&!root||s.id==='root'&&m.role===2||L>=Math.min(28,d*.64))&&domainWatch(m,to)){
    m.angle=a;m.flip=Math.cos(a)<-.19?-1:Math.cos(a)>.19?1:m.flip||1;
    m.guardCast={a,to,target:Q,range:rn};m.stage=1;m.time=spec.cast;s.specialAt=t+.49;
    Sound.cue(root?m.role===3?'inkWarn':'puffWarn':m.role===3?'cornClick':'cornTwang');return true
   }
   if(m.role===3&&!root){
    m.angle=a;m.guardCast={a,target:Q,range:rn};m.stage=1;m.time=spec.cast;s.specialAt=t+.49;
    Sound.cue('cornClick');return true
   }
  }
 }
 const side=m.flank||(m.flank=m.id%2?1:-1);
 let next=target;
 // Approach along a fixed flank rather than stacking directly on top of the original two guards.
 if(d<spec.keep+19&&!root&&m.role===3){
  const a=Math.atan2(m.y-target.y,m.x-target.x)+side*.36;
  const q={x:m.x+Math.cos(a)*38,y:m.y+Math.sin(a)*38};
  if(domainWatch(m,q,12)&&sight(m,q,m.r))next=q;
 }else if(d<spec.keep+43&&(m.role===3||!root)&&d>spec.keep-19){
  const a=Math.atan2(target.y-m.y,target.x-m.x)+side*(d>spec.keep+9?.62:1.14);
  const q={x:m.x+Math.cos(a)*30,y:m.y+Math.sin(a)*30};
  if(domainWatch(m,q,12)&&sight(m,q,m.r))next=q;
 }
 if(next!==target||d>spec.keep||!sight(m,target,1)){
  const u=toward(m,next),speed=dt*spec.speed*(m.slow>0?.55:1);
  const x=m.x,y=m.y;swim(m,u.x*speed,u.y*speed,m.r);if(Math.hypot(m.x-x,m.y-y)>.05){m.flip=u.x<-.21?-1:u.x>.21?1:m.flip||1;m.guardTwist=(m.guardTwist||0)+.135}
 }
 return true
}
function guardStroke(m){
 const q=m.guardCast,s=m.domain,sp=specialGuard(m);if(!q||m.hp<=0)return;
 const live=m.stage===2&&m.time>sp.rest-.13;
 if(!live||!q.to||s.id==='root'&&m.role===2||s.id==='corn'&&m.role===3)return;
 const dir=q.a,X=m.x+Math.cos(dir)*8,Y=m.y+Math.sin(dir)*8;
 const edge=q.to;
 const old=b;b=cx;cx.save();cx.globalAlpha=.92;
 if(s.id==='root'){
  path('#417c8b',5,[X,Y-6,edge.x,edge.y-6]);
  path('#cbefd3',2,[X,Y-6,edge.x,edge.y-6]);star(edge.x,edge.y-6,'#d7efcc',2)
 }else{
  path('#513744',5,[X,Y-5,(X+edge.x)/2,(Y+edge.y)/2-8,edge.x,edge.y-4]);
  path('#ffd59d',2,[X,Y-5,(X+edge.x)/2,(Y+edge.y)/2-8,edge.x,edge.y-4]);
  P('#c6b3b2',edge.x-5,edge.y-5,edge.x+4,edge.y-5,edge.x+1,edge.y,edge.x-4,edge.y+1)
 }
 cx.restore();b=old;
}
function guardPatchArt(q){
 cx.save();cx.globalAlpha=Math.min(1,q.t*8);
 const x=(q.x+q.x2)/2,y=(q.y+q.y2)/2-8;
 path('#6d5b89',3,[q.x,q.y,x,y,q.x2,q.y2]);path(q.col,1,[q.x,q.y,x,y,q.x2,q.y2]);
 star(q.x2,q.y2,'#ffdfbd',3);cx.restore()
}
function drawNewGuard(m){
 const sp=specialGuard(m),root=m.domain.id==='root',X=Math.round(m.x),Y=Math.round(m.y-(m.bridgeZ||0));
 const dir=m.flip||1,move=Math.sin(m.guardTwist||0),gather=m.stage===1?.58+Math.sin(t*19)*.42:0;
 cx.save();if(m.hp<=0)cx.globalAlpha=bound(m.dead*3,0,1);
 E(X,Y+2,m.role===3?15:17,4,'#182d3b9f');
 cx.translate(X,Y);cx.scale(dir,1);
 if(root&&m.role===2){
  // Broad, eroded bivalve with a bell-shaped interior and chunky lateral feet.
  for(const k of [-1,1]){
   path('#283b3c',4,[k*6,-7,k*10,-3,k*15,Math.round(move*2)]);path('#a49676',1,[k*7,-6,k*10,-4,k*14,-1]);
  }
  P('#243a44',-19,-7,-19,-14,-13,-24,-2,-29,9,-25,17,-18,20,-8,15,-4,-13,-4);
  P('#6c8076',-17,-9,-15,-18,-9,-24,0,-26,10,-22,16,-15,17,-9,11,-7,-11,-7);
  for(let j=0;j<5;j++){
   const x=j*6-13;path(j%2?'#98a38a':'#a9ac89',1,[x,-11,x*.62,-18,x*.25,-23]);
  }
  if(m.stage===1){
   P('#b8bdad',10,-6,14,-18,21,-17,24,-10,19,-3,13,-2);
   path('#f6dfa7',1,[14,-17,20,-16,22,-10,18,-4]);R(19,-11,2,5,t<m.shellSpark?'#fff1cc':'#729b8b');
  }else{
   R(4,-15,9,5,'#303e41');R(8,-14,4,2,'#ffd08c');R(10,-14,1,1,WHT);
   path('#566f66',2,[-15,-10,1,-8,12,-10,16,-13]);R(-15,-7,13,3,'#aab18e')
  }
 }else if(root){
  const B=Math.round(move*2),gl=m.stage===1?1+Math.floor(gather*3):1;
  P('#23404c',-22,-7,-18,-12,-13,-10,-8,-17,5,-19,15,-18,21,-14,21,-8,15,-4,3,-6,-5,-5,-11,-2+B,-19,-3+B);
  P('#526f7c',-19,-7,-12,-8,-7,-13,3,-16,14,-15,18,-12,18,-9,13,-7,3,-10,-5,-7,-12,-5+B);
  for(let i=0;i<4;i++){
   const x=-10+6*i;P('#89aab1',x-4,-13,x,-19,x+4,-16,x+2,-12);R(x,-9,2,2,'#adc2b8')
  }
  P('#577d82',1,-6,6,-7,5,-2,0,1,-2,-1);R(12,-14,4,2,'#c6f0bd');R(13,-14,1,1,'#f6ffd1');
  path('#81b4ab',1,[10,-17,12,-24,17,-27,24,-24,27,-21]);E(27,-21,gl+1,gl,'#b3edcd');R(27,-21,2,1,'#fbffe0');
  if(m.stage===1)R(16,-9,6,1,'#98e2c0');
 }else if(m.role===2){
  for(const k of [-1,1]){
   E(k*11,-2,6,4,'#263445');E(k*11,-2,4,3,'#977782');R(k*11+Math.round(move),-3,1,2,'#dcb7a3')
  }
  P('#2c3042',-17,-5,-18,-15,-13,-23,5,-23,16,-17,18,-8,14,-5);
  P('#836767',-15,-7,-15,-14,-11,-21,5,-21,13,-16,15,-8);
  R(-12,-19,19,3,'#f0ba80');R(-13,-9,26,2,'#584754');
  E(2,-13,8,6,'#463f55');E(2,-13,6,4,'#d2a07c');E(2,-13,3,2,'#795d6b');
  L(-5+Math.floor(move),-15,9+Math.floor(move),-11,'#f3c698');
  const reach=m.stage===1?6+Math.floor(gather*8):7;
  path('#2e3449',3,[11,-12,13+reach,-10,14+reach,-4]);
  path('#c2a48e',1,[12,-12,13+reach,-10,15+reach,-5]);R(13+reach,-5,4,2,'#f3c696');
  R(-15,-12,3,2,'#ffedae');
 }else{
  for(const j of [-1,1]){
   path('#3b314c',4,[j*4,-7,j*9,-3,j*14,-4+Math.round(move*2)]);
   path('#d391b3',1,[j*5,-6,j*10,-2,j*14,-4+Math.round(move*2)]);
  }
  P('#3a324b',-13,-7,-14,-13,-10,-21,-2,-24,9,-21,13,-16,13,-8,8,-3,-8,-3);
  P('#a06c96',-11,-8,-11,-14,-7,-20,0,-22,8,-19,11,-14,10,-7,6,-5,-6,-5);
  R(-7,-17,12,2,'#d698b5');R(0,-13,7,4,'#594460');R(2,-12,3,2,'#ffe8cf');
  const o=m.stage===1?-4:0;
  path('#eac096',1,[-11,-18+o,-12,-26+o,-5,-28+o,1,-24+o]);
  P('#5d5166',-17,-21+o,-14,-28+o,-7,-32+o,0,-29+o,5,-22+o,-4,-24+o,-12,-22+o);
  path('#f1b97f',1,[-17,-21+o,-13,-27+o,-6,-30+o,0,-28+o,4,-23+o]);R(-7,-28+o,4,2,'#ffd3a0');
 }
 if(m.hit>.09){R(-1,-16,2,2,'#fff3d1');}
 cx.restore();
 if(m.hp>0&&m.reserveReady&&!m.neutral){
  R(X-10,Y+5,20,2,'#243641');R(X-10,Y+5,Math.max(1,Math.round(20*m.hp/m.max)),1,sp.color);
  if(t<(m.muster||0)||t<(m.guardPatchFlash||0))star(X+9,Y-26,sp.color,2);
 }
}

let domainUnlocked=readDomainPermit(),domainStates={},domainTour=null,domainArtMode=false;
const domainKeyDebt=new Set(),domainPointers=new Set();let domainClickDebt=0;
function readDomainPermit(){
 try{return localStorage.getItem(DOMAIN_PERMIT)==='pressure-4-cleared'}catch{return false}
}
function domainEnabled(){return domainUnlocked&&!trial&&!areaScene}
function worldHeight(){return domainEnabled()?MH:PATROL_H}
function domainBounds(s){
 const q=s?.zone||s;if(!q)return AREA_B;const [l,u,r,d]=AREA_B;
 return [l+q.dx,u+q.dy,r+q.dx,d+q.dy]
}
function domainAt(x,y){
 if(!domainEnabled()||y<AREA_B[1]+520)return null;
 for(const q of Object.values(DOMAIN_WORLDS))if(domainRect(x,y,0,domainBounds(q)))return q;
 return null
}
function domainRect(x,y,r,[l,u,h,d]){return x>=l+r&&x<=h-r&&y>=u+r&&y<=d-r}
function domainFloor(x,y,r=0){
 if(y+r<=DOMAIN_LIP)return true;
 if(!domainEnabled())return false;
 for(const q of Object.values(DOMAIN_WORLDS)){
  const [l,u,h,d]=domainBounds(q);
  if(x>=q.west+r&&x<=q.east-r&&y-r>=DOMAIN_LIP-r*2&&y<=u+r)return true;
  if(domainRect(x,y,r,[l,u,h,d]))return true
 }
 return false
}
function domainWalls(q){return q.id==='corn'?yardSolids():DOMAIN_PROPS[q.id].map(o=>o.r)}
const domainSolids=Object.values(DOMAIN_WORLDS).flatMap(domainWalls);
function worldWalls(a,b){
 return domainEnabled()&&Math.max(a.y,b.y)>630?blocks.concat(domainSolids):blocks
}
function domainLine(a,b,r){
 if(Math.max(a.y,b.y)+r<=DOMAIN_LIP||!domainEnabled())return true;
 const n=Math.max(1,Math.ceil(dist(a,b)/7));
 for(let i=0;i<=n;i++){const k=i/n;if(!domainFloor(a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k,r))return false}
 return true
}
function domainPaintFloor(){
 // Give the open-water gap its own readable shoreline; the camera follows it between annexes.
 for(let y=565;y<MH;y+=11)for(let x=14+((y>>1)%27);x<MW;x+=36){
  const n=hash(x,y);if(n<.32)continue;const a=Math.floor(n*11);
  R(x+a,y,5+Math.floor(n*11),1,n>.83?'#355d68':n>.56?'#284d59':'#21414f');
  if(n>.94)R(x+a+4,y+2,5,1,'#416b72');
 }
 R(24,561,MW-48,3,'#344e56');
 for(let x=44;x<MW-32;x+=77){
  R(x,558,7,21,'#273e4a');R(x+1,558,4,3,'#896e5d');
  R(x-4,579,16,1,'#426367');
 }
 for(const [x,y] of [[599,605],[802,630],[1023,597]]){
  E(x,y+3,15,4,'#244651');E(x,y+1,9,3,'#4a6970');R(x-2,y-10,4,11,'#b98161');R(x-5,y-12,10,4,'#9b8d70');
  R(x-3,y-12,6,1,'#edc58b');R(x-16,y+4,32,1,'#437079');
 }
 for(const q of Object.values(DOMAIN_WORLDS)){
  const d=AREA_D[q.id],mid=(q.west+q.east)*.5,u=AREA_B[1];
  sceneTile(q);
  // Reinforced pier ties into the old map's pavement, and ends at the new annex.
  const Y=u+q.dy;
  R(q.west-5,540,q.east-q.west+10,Y-526,'#293f49');
  R(q.west-3,541,q.east-q.west+6,Y-528,'#587477');
  for(let y=542;y<Y+12;y+=7){
   R(q.west-2,y,q.east-q.west+4,6,y%3?'#556e75':'#617a7b');
   R(q.west,y,2,7,'#b5a483');R(q.east-2,y,2,7,'#b5a483')
  }
  R(q.west+5,Y-2,q.east-q.west-10,2,'#a7aca0');
  dockLabel(d.ink,mid-31,525,d.map,11);
  dockArrow(mid,538,0,1,d.ink,9);
  for(const u0 of [q.west,q.east]){
   R(u0-3,546,7,12,'#263e46');R(u0-2,546,5,3,d.ink);
   R(u0-3,Y+5,7,14,'#2a3c46');R(u0-2,Y+5,5,3,d.ink)
  }
 }
}
function domainDrawProps(arr){
 if(!domainEnabled())return;
 for(const q of Object.values(DOMAIN_WORLDS))for(const o of DOMAIN_PROPS[q.id]){
  if(o.k==='stack')continue;
  const [x,y,w,h]=o.r;
  if(!worksNear(x+w/2,y-o.rise/2,w+18,h+o.rise+14))continue;
  arr.push({y:y+h,fn:()=>q.id==='root'?vaultProp(o):yardProp(o)})
 }
 const q=DOMAIN_WORLDS.corn;if(worksNear(q.dx+706,q.dy+286,48,113))yardCrateAtFrame(arr);
}
function domainStateReset(zone){
 const z=zone.id,d=AREA_D[z],s={id:z,zone,phase:'quiet',backup:false,backupAt:0,boss:null};
 domainStates[z]=s;
 const x=582+zone.dx,y=279+zone.dy;
 const info=BOSS_CARDS[z],bHp=domainBossHp(z,false),m={k:info.id,x,y,r:17,hp:bHp,max:bHp,v:info.pace||40,anim:.18,dir:4,hit:0,freeze:0,at:0,
  stage:0,cool:.78,time:0,lx:0,ly:0,dead:0,id:na++,boss:true,bossKind:z,round:0,slow:0,cohort:0,cohortIndex:0,
  intro:0,z:0,rootFace:-.65,artDir:4,domain:s,neutral:true,bridgeLayer:''};
 if(z==='root'){m.rootLook={yaw:PI/2,oct:2,lastStep:t};m.rootMotion={yaw:PI/2,v:0,angle:4,flipAt:t};}
 s.boss=m;foes.push(m);
 for(const [role,x,y] of [[0,515,280],[1,647,280],[1,531,329],[0,628,327]])areaMob(role,x+zone.dx,y+zone.dy,0,s,true);
 domainReserveSet(s);
 return s
}
function domainSpawnAll(){
 if(!domainEnabled())return;
 areaRun=null;domainStates={};yardControls(true);
 for(const z of Object.values(DOMAIN_WORLDS))domainStateReset(z)
}
function domainClear(){
 areaRun=null;domainStates={};domainTour=null;if(yardSlot||yardMove)yardControls(true);
 if($('domainReveal'))$('domainReveal').hidden=true;
}
function domainWatch(m,p0,r=0){return !!m?.domain&&domainRect(p0.x,p0.y,r,domainBounds(m.domain))}
function domainFoe(m){return !m.domain&&!m.rootOwner?.domain}
function domainEngaged(m){return !m.domain||m.domain.phase==='boss'&&!m.neutral&&domainWatch(m,p)}
function domainHit(m,source,intent,n){
 if(!m.domain)return true;
 const s=m.domain;
 if(mode!=='play'||p.hp<=0||!domainWatch(m,p)||!domainWatch(m,m)||s.phase==='won'||n<=0)return false;
 if(s.phase==='boss')return true;
 if(!m.neutral||s.phase!=='quiet'||!intent||intent!==s.id||!['shot','melee','vial','skill'].includes(source))return false;
 areaRun=s;s.phase='signal';m.neutral=false;s.firstHit=m;
 return true
}
function domainIntent(manual=true){
 const q=manual&&domainAt(p.x,p.y);return q?.id||''
}
function domainLiveCorn(){return areaRun?.id==='corn'&&areaRun?.phase==='boss'||!!(bossRush&&bossRush.stage===3&&mode==='play')}
function domainActivate(s){
 if(s!==areaRun||s.phase!=='signal')return;
 mode='play';document.body.dataset.mode=mode;s.phase='boss';s.activationAt=t;s.specialAt=t+.81;
 for(const m of foes)if(m.domain===s){
  if(m.reserveOffset!=null){m.neutral=true;continue}
  m.neutral=false;m.cool=m.boss?1.00:.84+((m.id*9)%4)*.17;
 }
 if(s.firstHit?.reserveOffset!=null&&s.firstHit.hp>0){
  // The directly struck reserve wakes first, with a visible wind-up and without moving other posts.
  s.queued=s.queued.filter(g=>g!==s.firstHit);s.firstHit.neutral=false;s.firstHit.reserveReady=true;s.firstHit.cool=1.02;s.firstHit.muster=t+.64;
 }
 const m=s.boss;
 if(s.id==='corn'){m.intro=1.31;m.z=54;m.openFace=.46;m.cornStride=0;}
 if(s.id==='root')m.anim=0;
 inv=Math.max(inv,.85);
 note(AREA_D[s.id].map+' · 已惊扰领地',1.50);
}
function domainRetreat(s){
 foes=foes.filter(m=>m.domain!==s&&m.rootOwner?.domain!==s);
 shots=shots.filter(q=>q.domain!==s);
 fx=fx.filter(q=>q.domain!==s);
 areaRun=null;domainStateReset(s.zone);
 note('已离开领地 · 守军回到原位',1.4)
}
function domainVictory(s,m){
 s.phase='won';s.killed=true;
 s.qualified=p.hp>0&&mode==='play'&&domainWatch(m,p)&&domainWatch(m,m);
 s.fresh=s.qualified&&areaRemember(s);
 for(const other of foes)if(other.domain===s&&other!==m){other.hp=0;other.dead=.29;other.stage=0;other.neutral=false;}
 shots=shots.filter(q=>q.domain!==s);
 areaRun=null;syncMerits();
 note(s.fresh?'新成就 · '+AREA_D[s.id].title+(areaSaved?'':'（本设备未保存）'):AREA_D[s.id].map+' · 讨伐完成',2.8);
}
// Never replaces patrol progression: neutral and awakened guards live alongside its waves.
function domainTick(){
 const s=areaRun;if(!s)return false;
 if(s.phase==='signal'){
  // The attack that provoked the area resolves; held or queued follow-ups do not leak through the intro.
  shots=shots.filter(q=>q.intent!==s.id);vials=vials.filter(q=>q.intent!==s.id);
  p.arsenalStrike=null;p.cast=0;mark=null;cleanInput();
  beginBossArcadeIntro(s.id,()=>domainActivate(s));return !!brRun
 }
 if(s.phase!=='boss')return false;
 if(!domainWatch(s.boss,p)){domainRetreat(s);return false;}
 const m=s.boss;
 if(m.hp<=0)return false;
 domainReserveTick(s);
 if(!s.backup&&!s.queued.length&&t>=s.releaseAt+.42&&m.hp<=m.max*.49&&m.stage!==1&&(m.intro??0)<=0){
  s.backup=true;s.backupAt=t;
  areaMob(0,459+s.zone.dx,228+s.zone.dy,.28,s);
  areaMob(1,616+s.zone.dx,363+s.zone.dy,.73,s);
  note(s.id==='root'?'主场支援 · 藤苞扎根':'主场支援 · 双伞入港',1.5)
 }
 return false
}
function domainHUD(){
 const el=$('territoryGate');const d=p&&domainAt(p.x,p.y),s=d&&domainStates[d.id];
 const show=mode==='play'&&!trial&&!!s;
 el.hidden=!show;
 if(show)setText(el,AREA_D[d.id].map+' · '+(s.phase==='quiet'?'中立 · 主动命中才开战':s.phase==='won'?'已讨伐':'守怪 '+foes.filter(m=>m.zoneMob&&m.domain===s&&m.hp>0).length));
}
function domainWaypoint(){
 if(!domainEnabled()||!p||mode!=='play')return;
 if(domainAt(p.x,p.y))return;
 const old=b;b=cx;cx.save();cx.globalAlpha=.93;
 for(const q of Object.values(DOMAIN_WORLDS)){
  const x=(q.west+q.east)/2,y=539;
  if(x<camera.x-50||x>camera.x+viewW+50||y<camera.y||y>camera.y+viewH+54)continue;
  // View-anchored tails are deliberately small; the plank mouth itself is labeled on the map.
  const z=AREA_D[q.id];star(x-21,y,z.ink,2);star(x+21,y,z.ink,2);
 }
 cx.restore();b=old
}
function domainRevealBegin(finish){
 domainUnlocked=true;try{localStorage.setItem(DOMAIN_PERMIT,'pressure-4-cleared')}catch{}
 flows.clear();flow=null;navT=0;rebuildRaisedBridges();paintFloor();radarBaseVersion++;radarCached=null;
 domainSpawnAll();
 const origin={x:camera.x,y:camera.y,w:viewW,h:viewH},center={x:camera.x+viewW/2,y:camera.y+viewH*.51};
 cleanInput();p.arsenalStrike=null;p.cast=0;mode='domainTour';document.body.dataset.mode=mode;
 $('over').hidden=true;$('domainReveal').hidden=false;
 $('domainSkip').focus({preventScroll:true});
 domainTour={time:0,origin,center,finish,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches};
 domainRevealFrame();
}
function domainRevealFocus(which){
 const m=domainStates[which].boss;
 return {x:m.x-(which==='root'?35:7),y:m.y-(which==='root'?29:24)+(which==='corn'&&viewH<245?8:0)}
}
function domainRevealFrame(){
 const s=domainTour;if(!s)return;
 const T=s.time,one=domainRevealFocus('root'),two=domainRevealFocus('corn');
 const pieces=[[0,1.17,s.center,one],[1.17,2.38,one,one],[2.38,4.15,one,two],[4.15,5.37,two,two],[5.37,6.42,two,s.center]];
 const [a,b0,from,to]=pieces.find((q,i)=>T<q[1]||i===pieces.length-1);
 const u=bound((T-a)/(b0-a),0,1),ease=s.reduce?Number(u>=.5):u*u*(3-2*u);
 camera.x=bound(from.x+(to.x-from.x)*ease-viewW/2,0,MW-viewW);
 const shore=a===2.38&&!s.reduce?Math.sin(Math.PI*ease)*198:0;
 camera.y=bound(from.y+(to.y-from.y)*ease-viewH*.51-shore,0,worldHeight()-viewH);
 const tag=T>=.65&&T<2.45?'root':T>=3.76&&T<5.43?'corn':'';
 const el=$('domainReveal');el.dataset.place=tag;
 if(tag&&tag!==s.lastTag)Sound.cue(tag==='root'?'pick':'up');s.lastTag=tag;
 setText($('domainCall'),tag?AREA_D[tag].map:'高压 4 · 领地解锁');
 setText($('domainCaption'),tag?(tag==='root'?'藤根主母 · 西侧高架石径':'糯玉米 · 可换位的吊箱'):'两条南侧高桥现已开放');
}
function domainRevealStep(dt){
 if(!domainTour||document.hidden)return;
 domainTour.time=Math.min(6.42,domainTour.time+dt);
 domainRevealFrame();if(domainTour.time>=6.42)domainRevealStop();
}
function domainRevealStop(){
 const s=domainTour;if(!s)return;
 domainTour=null;$('domainReveal').hidden=true;$('domainSkip').blur();
 camera.x=viewW===s.origin.w?s.origin.x:bound(s.center.x-viewW/2,0,MW-viewW);
 camera.y=viewH===s.origin.h?s.origin.y:bound(s.center.y-viewH*.51,0,worldHeight()-viewH);
 cleanInput();s.finish();cleanInput();
}
window.addEventListener('keydown',e=>{
 if(!domainTour&&!domainKeyDebt.has(e.code))return;brTake(e);
 if(domainTour){domainKeyDebt.add(e.code);if(!e.repeat&&['Escape','Space','Enter','NumpadEnter'].includes(e.code))domainRevealStop();}
},true);
window.addEventListener('keyup',e=>{const held=domainKeyDebt.delete(e.code);if(domainTour||held)brTake(e)},true);
window.addEventListener('pointerdown',e=>{
 if(!domainTour){domainClickDebt=0;return;}domainPointers.add(e.pointerId);brTake(e)
},{capture:true,passive:false});
window.addEventListener('pointermove',e=>{if(domainTour||domainPointers.has(e.pointerId))brTake(e)},{capture:true,passive:false});
window.addEventListener('pointerup',e=>{
 if(!domainTour&&!domainPointers.has(e.pointerId))return;
 const held=domainPointers.delete(e.pointerId);brTake(e);domainClickDebt=performance.now()+650;
 if(domainTour&&held&&e.target.closest?.('#domainSkip'))domainRevealStop()
},{capture:true,passive:false});
window.addEventListener('pointercancel',e=>{if(domainPointers.delete(e.pointerId)||domainTour)brTake(e)},true);
window.addEventListener('click',e=>{
 if(domainTour){brTake(e);if(e.target.closest?.('#domainSkip'))domainRevealStop()}
 else if(domainClickDebt>performance.now()){brTake(e);domainClickDebt=0;}
},true);
window.addEventListener('blur',()=>{domainPointers.clear();domainClickDebt=0;domainKeyDebt.clear();});

function areaRead(){
 const out={};try{const a=JSON.parse(localStorage.getItem(AREA_KEY)||'{}');for(const k of Object.keys(AREA_D)){const q=a?.[k];if(q?.won===true&&Number.isInteger(q.hero)&&q.hero>=0&&q.hero<4)out[k]={won:true,hero:q.hero};}}catch{}return out;
}
function areaInside(o,r=0){return !!o&&domainRect(o.x,o.y,r,domainBounds(areaRun?.zone))}
function areaBlock(x,y,r){return !areaInside({x,y},r)||(areaScene?.walls||domainSolids).some(([a,c,w,h])=>x+r>a&&x-r<a+w&&y+r>c&&y-r<c+h)}
function areaPace(x,y){return areaScene.id==='root'&&(x<365||x>707)&&y>178&&y<428?.78:1;}
function areaJournal(){
 areaArchive={...areaArchive,...areaRead()};
 for(const d of Object.values(AREA_D)){
  const a=areaArchive[d.id],el=$('areaMerit-'+d.id);el.dataset.saved=a?'1':'0';
  setText(el.querySelector('.meritMark'),a?'已解锁':'未解锁');
  setText(el.querySelector('.meritState'),a?'出勤队员 · '+heroes[a.hero][0]:'在对应领地完成讨伐');
 }
}
function areaRemember(s){
 areaArchive={...areaArchive,...areaRead()};if(areaArchive[s.id])return false;
 areaArchive[s.id]={won:true,hero};try{localStorage.setItem(AREA_KEY,JSON.stringify(areaArchive));areaSaved=true;}catch{areaSaved=false;}
 return true;
}
function areaMob(role,x,y,delay,s,peace=false){
 const z=AREA_D[s.id],leaf=z.id==='root';
 if(isBlock(x,y,10))return;
 if(peace)delay=0;
 const hp=role>=2?GUARD_SPEC[s.id][role-2].hp:role?12:9;
 const a={k:0,zoneMob:true,role,x,y,r:10,hp,max:hp,stage:0,time:0,anim:0,dir:0,hit:0,slow:0,
  freeze:0,cool:1.01+delay,dead:0,boss:false,bossKind:'',id:na++,intro:peace?0:leaf?delay:delay+.78,entry:leaf?delay:delay+.78,z:0,domain:s,neutral:peace};
 foes.push(a);return a;
}
function areaAttack(m){
 const leaf=m.domain.id==='root',a=m.angle,x=m.x,y=m.y;
 if(leaf&&m.role){
  for(let i=1;i<=3;i++){
   const X=x+Math.cos(a)*i*20,Y=y+Math.sin(a)*i*20;
   if(sight(m,{x:X,y:Y},2)&&!isBlock(X,Y,4))fx.push({type:'domainBriar',x:X,y:Y,t:.50,max:.50,domain:m.domain});
  }
  const end={x:x+Math.cos(a)*63,y:y+Math.sin(a)*63};
  if(pointStroke(m,end,p,10)&&sight(m,p,2)&&domainWatch(m,p))wounded(13,'',damageFrom(m,'藤刺'));
  Sound.cue('inkWarn');
 }else if(!leaf&&m.role){
  for(const d of [-.30,0,.30]){
   const b=a+d,v=117;shots.push({x,y,vx:Math.cos(b)*v,vy:Math.sin(b)*v,t:.61,k:9,power:10,col:'#eab1ff',seen:new Set(),areaSeed:1,domain:m.domain,origin:damageFrom(m,'撒粒弹幕')});
  }
  Sound.cue('cornPinch');
 }
}
function areaMobStep(m,target,dt){
 if(specialGuard(m)){guardSpecialStep(m,target,dt);return;}
 const leaf=m.domain.id==='root',d=dist(m,target);
 if(m.intro>0){
  m.intro=Math.max(0,m.intro-dt);m.z=leaf?0:Math.min(60,63*m.intro/Math.max(.78,m.entry));
  if(!m.intro){ring(m.x,m.y,AREA_D[m.domain.id].ink,13,.24);Sound.cue(leaf?'puffWarn':'cornLand');}
  return;
 }
 if(m.stage===1){
  if(m.time>0)return;
  m.stage=2;m.time=m.role?.52:.25;m.used=false;
  if(m.role)areaAttack(m);
  else Sound.cue(leaf?'fork':'cornSkip');
 }else if(m.stage===2){
  if(!m.role&&m.time>0){
   const x=m.x,y=m.y,v=leaf?131:156;swim(m,Math.cos(m.angle)*v*dt,Math.sin(m.angle)*v*dt,m.r);
   if(!m.used&&pointStroke({x,y},m,p,12)&&domainWatch(m,p)&&sight(m,p,1)){m.used=true;wounded(leaf?10:12,'',damageFrom(m,leaf?'攀苔突袭':'碎伞冲撞'));}
  }
  if(m.time<=0){m.stage=0;m.cool=m.role?1.52:1.10;}
  return;
 }
 if(m.stage||m.intro)return;
 if(m.cool<=0&&d<(m.role?112:62)&&sight(m,target,2)){
  m.angle=Math.atan2(target.y-m.y,target.x-m.x);m.stage=1;m.time=m.role?.52:.35;
  Sound.cue(leaf?'inkWarn':'cornOops');return;
 }
 const keep=m.role?57:24;
 if(d>keep||!sight(m,target,1)){const u=toward(m,target),v=dt*(m.role?31:49)*(m.slow>0?.55:1);swim(m,u.x*v,u.y*v,m.r);m.flip=u.x<-.13?-1:u.x>.13?1:(m.flip||1)}
}

const areaTiles=new Map();
function areaFloor(d){
 if(areaTiles.has(d.id))return areaTiles.get(d.id);
 const c=canvas(MW,PATROL_H),old=b;b=c.getContext('2d');const [l,u,r,v]=AREA_B,root=d.id==='root';
 R(0,0,MW,PATROL_H,root?'#122628':'#211b31');
 for(let x=230;x<850;x+=32)for(let y=54;y<552;y+=18){
  if(hash(x,y)>.57)R(x,y,14,1,root?'#1c3b3a':'#32283f')
 }
 R(l-11,u-55,r-l+22,405,root?'#254448':'#4a354a');R(l-7,u-51,r-l+14,397,root?'#3c635f':'#806478');
 R(l,u-47,r-l,v-u+49,d.fill);
 for(let y=u-46,i=0;y<v;y+=18,i++)for(let x=l+(i%2)*13;x<r-5;x+=27){
  R(x,y,Math.min(26,r-x),17,hash(x,y)>.62?(root?'#335c58':'#503e5c'):d.fill);
  L(x,y,x+Math.min(25,r-x),y,root?'#51726a':'#65506c',1);
 }
 if(root){
  for(const xx of [l+2,r-56]){
   R(xx,178,53,250,'#294956');
   for(let yy=182;yy<423;yy+=8)for(let i=0;i<4;i++){
    const x=xx+i*11+Math.floor(hash(yy,i)*7);
    R(x,yy,5+(i%2)*3,1,i%2?'#527a78':'#688f86');
   }
   for(const X of [xx,xx+52])R(X,175,2,254,'#7a9380');
  }
  for(const [x,y] of [[478,182],[591,182],[471,402],[594,405]]){
   path('#3a3438',7,[x-11,y+9,x-4,y-5,x+9,y-10,x+24,y-12]);
   path('#846a58',3,[x-11,y+7,x-2,y-4,x+11,y-9,x+24,y-11]);
   for(let k=0;k<3;k++){rootBud(b,x+k*8,y-3-k*2,k===1);R(x-8+k*8,y+1-k*2,2,3,'#779666')}
  }
  for(let j=0;j<5;j++){
   const g=16+j*10;E(530,313,g,Math.round(g*.61),j===4?'#63746b':'#536f62');
   E(530,312,g-2,Math.round((g-2)*.61),d.fill);
  }
  P('#597767',530,297,553,313,530,329,507,313);
  for(const k of [-1,1]){
   const x=530+k*106; E(x,163,41,17,'#203f44');E(x,163,37,13,'#6d8575');E(x,165,26,10,'#426765');
   R(x-37,163,9,30,'#71847b');R(x+28,163,9,30,'#71847b');
   for(const yy of [167,175,183]){R(x-35,yy,5,2,'#8e997d');R(x+30,yy,5,2,'#8e997d');}
  }
  for(const x of [332,352,713,742])for(const y of [229,307,383,423]){
   const col=hash(x,y)>.44?'#b2b580':'#83ac84';
   path('#3c6560',3,[x-7,y+5,x-2,y+1,x+2,y-6]);
   path(col,1,[x-4,y+3,x-1,y,x+2,y-6]);E(x+2,y-7,3,2,'#d49492');
   R(x-7,y+10,12,1,'#638d87');R(x+2,y+13,6,1,'#4f7a7d');
  }
  for(const [x,y] of [[473,249],[587,251],[462,358],[598,358]]){
   P('#4e6e61',x-16,y+2,x,y-7,x+16,y+2,x,y+8);
   path('#8d9878',1,[x-12,y+2,x,y-5,x+12,y+2]);R(x,y+1,2,3,'#c0aa82')
  }
 }else{
  // Landing stripes, loading tracks and muted dock lamps.
  for(const x of [421,641])for(let yy=163;yy<441;yy+=15){R(x,yy,2,8,'#b57f89');R(x-5,yy+1,2,7,'#795f87');}
  for(const y of [174,446])for(let x=329;x<733;x+=16){
   P('#ac7d82',x,y+4,x+4,y,x+8,y,x+4,y+4);
  }
  for(const [x,y] of [[345,171],[717,171],[345,429],[717,429]]){
   E(x,y,17,7,'#372a43');R(x-2,y-18,4,19,'#8e6982');R(x-5,y-21,10,6,'#dda270');R(x-3,y-20,6,2,'#ffcf99');
  }
  for(const ar of [[451,280,608,353],[451,353,608,280]]){
   path('#857197',1,ar);
  }
  for(const [x,y] of [[455,281],[605,281],[455,352],[605,352]]){
   R(x-4,y-3,8,2,'#cea1a3');R(x-1,y-5,2,8,'#c595aa');
  }
  for(const [x,y] of [[344,248],[707,260],[348,360],[704,418]]){
   P('#342c41',x-14,y+6,x-9,y-7,x+11,y-7,x+17,y+6);
   R(x-12,y-7,28,4,'#aa7f86');R(x-12,y,28,4,'#6e5867');
   R(x+4,y-12,6,5,'#a78aab');R(x+3,y-10,8,2,'#dec3a1');
   for(let j=0;j<3;j++)R(x-8+8*j,y+7,4,1,'#ab8392');
  }
  E(531,318,37,21,'#736280');E(531,318,35,19,d.fill);dockLabel('#b58aa1',513,317,'04',16);
 }
 const bannerY=u-27;
 R(457,bannerY-5,148,26,root?'#203b3d':'#362943');R(459,bannerY-4,144,1,d.ink);
 dockLabel(d.ink,473,bannerY+8,d.map,16);
 for(const yy of [u,v]){R(l,yy,r-l,3,d.edge);for(let x=l+7;x<r-3;x+=27)R(x,yy+1,2,2,d.ink);}
 R(l,u,3,v-u,d.edge);R(r-3,u,3,v-u,d.edge);
 b=old;areaTiles.set(d.id,c);return c;
}
function areaProp(q,d){
 const [x,y,w,h]=q,z=d.id==='root';
 const top=z?'#66837a':'#846581',shadow=z?'#304744':'#493951';
 panel(x,y-20,w,h,top,shadow,17);
 R(x+2,y-15,w-4,4,z?'#939e87':'#c28ca4');
 if(z){
  for(let j=0;j<3;j++){path('#4f5448',5,[x+4+j*8,y-9,x+7+j*7,y+5,x+4+j*11,y+h+2]);R(x+5+j*8,y+2,2,6,'#969069')}
 }else{
  R(x+3,y+h-4,w-6,3,'#ba8387');
  R(x+4,y-7,w-8,9,'#634c67');dockLabel('#e0aca8',x+w*.30,y-2,'AIR',7);
 }
}
// Special behavior for formal domain runs. Ordinary trial actors never receive this state.
const FURY_TITLE={root:'根潮封径',corn:'歪伞急降'};
const FURY_EDGE=.38;
function furyTick(m,target,dt){
 const s=areaRun;
 if(!s||s.phase!=='boss'||s.boss!==m||!domainWatch(m,m)||!domainWatch(m,p)||m.hp<=0)return false;
 const I=s.id,root=I==='root';let f=m.areaFury;
 if(!f&&m.hp<=m.max*FURY_EDGE&&m.stage===0&&!m.intro&&s.backup&&t-s.backupAt>=1.12){
  f=m.areaFury={title:FURY_TITLE[I],mark:t,times:1,cast:null,next:t+.76,sign:1};
  m.cool=Math.max(m.cool,.68);
  note(BOSS_CARDS[I].short+' · '+f.title,1.83);
  Sound.cue(root?'kingWake':'cornOops');
 }
 if(!f)return false;
 if(f.cast)return root?furyRootStep(m,f,dt):furyCornStep(m,f,dt);
 if(m.stage||m.intro||m.cool>0||t<f.next||!bossInFrame(m)||!sight(m,target,2))return false;
 const d=dist(m,target);
 if(d<(root?43:23)||d>(root?125:111)){f.next=t+.20;return false;}
 const ok=root?furyRootStart(m,f,target):furyCornStart(m,f,target);
 if(!ok){f.next=t+.34;return false;}
 return true;
}
// Standoff answer is earned by separate, effective ranged hits, not by merely backing up.
function kiteRange(m){
 if(trial||kingTrial||mode!=='play'||!m.boss)return 0;
 if(m.domain)return m.domain.phase==='boss'&&domainWatch(m,p)&&domainWatch(m,m)?149:0;
 if(pressure<5||w!==4||!m.cohort||!domainFloor(p.x,p.y,5))return 0;
 return m.bossKind==='crab'?175:m.bossKind==='ray'?153:m.bossKind==='eel'?118:0
}
function kiteRecordHit(m,source,damage){
 if(source!=='shot'||damage<=0||m.hp<=0||p.hp<=0)return;
 const range=kiteRange(m);
 if(!range||m.intro>0)return;
 const d=dist(m,p),k=m.kiteRead||(m.kiteRead={from:0,last:-99,uses:0,spend:-99,tryAt:0});
 if(d<range+9){k.uses=0;k.last=-99;return}
 if(t<k.spend)return;
 if(t-k.last>1.7||t-k.from>4.8){k.from=t;k.uses=0}
 if(t-k.last>=.19){k.last=t;k.uses++}
}
function kiteReady(m,target){
 const k=m.kiteRead,R=kiteRange(m);
 if(!R||!k||target!==p||m.cohort&&m.shell>.28||k.uses<3||t-k.from<.65||t-k.last>1.60||t<k.spend||t<k.tryAt||m.stage||m.cool>.001||m.freeze>0||m.intro>0||gstateActive())return false;
 const d=dist(m,p);
 return d>=R+6&&d<=(m.domain?(m.bossKind==='corn'?262:269):318)&&sight(m,p,2)
}
function kiteExit(start,ok,reach=43,atLeast=37){
 const home=domainAt(start.x,start.y);
 for(let i=0;i<16;i++){
  const a=i*TA/16,dx=Math.cos(a)*reach,dy=Math.sin(a)*reach,end={...start};
  walk(end,dx,dy);
  if(dist(end,start)>=atLeast&&(!home||domainAt(end.x,end.y)?.id===home.id)&&(!gstateActive()||!flooded(end.x,end.y))&&ok(end))return true
 }
 return false
}
function kiteCommit(m,q,cooldown){
 const k=m.kiteRead;k.uses=0;k.last=-99;k.spend=t+cooldown;k.starts=(k.starts||0)+1;
 q.kite=true;q.mark=q.mark||{x:p.x,y:p.y};q.startAt=t;
}
function startKiteCorn(m){
 const from={x:m.x,y:m.y},lock={x:p.x,y:p.y};
 const A=Math.atan2(lock.y-from.y,lock.x-from.x);
 let to=null;
 for(const [short,side] of [[0,0],[8,0],[10,9],[10,-9],[16,6],[16,-6],[22,0],[23,-12],[23,12]]){
  const p0={x:lock.x-Math.cos(A)*short-Math.sin(A)*side,y:lock.y-Math.sin(A)*short+Math.cos(A)*side};
  const a=Math.atan2(p0.y-from.y,p0.x-from.x),reach=dist(p0,from);
  if(!domainWatch(m,p0,m.r+2)||!sight(from,p0,m.r+1)||isBlock(p0.x,p0.y,m.r+1)||railLength(from,a,reach,m.r+1)<reach-3.1||!deckMeleeClear(p0,p))continue;
  if(kiteExit(lock,z=>dist(p0,z)>32)){to=p0;break}
 }
 // If bullets fit but her whole body cannot, drop a small parachuted pod instead of clipping props.
 const pod=!to;
 if(pod&&(!domainWatch(m,lock,12)||groundBlocked(lock.x,lock.y,5)||!kiteExit(lock,z=>dist(lock,z)>27,35,30)))return false;
 if(pod)to=lock;
 let fake=null;
 for(const side of [-1,1]){
  const z={x:to.x-Math.sin(A)*41*side,y:to.y+Math.cos(A)*41*side};
  if(domainWatch(m,z,11)&&!isBlock(z.x,z.y,8)&&sight(to,z,2)){fake=z;break}
 }
 if(!fake)fake={x:to.x-Math.cos(A)*30,y:to.y-Math.sin(A)*30};
 const up=1.13,q={type:'fury-drop',kitePod:pod,hot:m.hp<=m.max*.48,a:A,from,to,fake,spent:false,land:false,age:0,hit:false,start:.32,impact:up,rest:0,mark:to};
 kiteCommit(m,q,7.1);
 m.kiteCast={cast:q};m.plan=q;m.stage=1;m.warn=m.time=up;m.attack='fury-drop';m.round++;
 cornFaceAt(m,A);Sound.cue('cornCanopy');
 return true
}
function startKiteRoot(m){
 const from={x:m.x,y:m.y,bridgeLayer:m.bridgeLayer},lock={x:p.x,y:p.y},range=dist(from,lock),A=Math.atan2(lock.y-from.y,lock.x-from.x);
 const nodes=rootRoute(from,A,range+14,0).filter(n=>domainWatch(m,n,7));
 const edge=nodes.at(-1);
 if(!edge||dist(edge,lock)>17||groundBlocked(edge.x,edge.y,10)||!deckMeleeClear(m,p))return false;
 const marks=nodes.filter((n,i)=>i%4===0&&dist(n,lock)<46).map((n,i)=>({...n,at:.32+i*.087}));
 if(marks.length<3||!kiteExit(lock,z=>marks.every(f=>dist(f,z)>16)))return false;
 const a=A,up=.91,live=.96,r={a,nodes,marks,anchor:null,cut:false,hit:false,red:false},
  q={type:'surge',fury:true,up,live,down:1.13,hot:false,a,age:0,routes:[r],f:from,cut:0,open:false,result:'',damage:ROOT_MOVES.surge.damage,locked:true,hand:1,visualOct:rootYawOct(a),mark:lock};
 kiteCommit(m,q,7.6);
 m.kiteCast={cast:q};m.rootPlan=q;m.stage=1;m.attack='surge';m.warn=m.time=up;m.round++;
 Sound.cue('kingWake');
 return true
}
function startKitePatrol(m){
 const away=norm(p.x-m.x,p.y-m.y),q=buildCutPlan(m,away.x,away.y,true);
 if(!q)return false;
 const from={x:p.x,y:p.y};
 const lines=q.type==='ram'?[{a:q.source,b:q.to,r:m.r+2}]:q.paths;
 if(!lines.some(o=>pointStroke(o.a,o.b,from,o.r+1)&&sight(o.a,from,2))||
    lines.some(o=>!domainFloor(o.b.x,o.b.y,Math.min(o.r,16)))||
    !kiteExit(from,z=>lines.every(o=>!pointStroke(o.a,o.b,z,o.r+5)||!sight(o.a,z,2))))return false;
 kiteCommit(m,q,7.35);m.plan=q;m.stage=1;m.attack=q.type;m.lx=q.dx;m.ly=q.dy;m.release='';m.follow='';m.cdLabel='';
 m.warn=m.time=markBossOpen(m,1.39);
 if(Math.abs(q.dx)>.24){m.artDir=q.dx<0?4:0;m.sideT=0}
 if(q.type==='ram')m.rush=true;
 Sound.cue(q.type==='ram'?'kingCut':q.type==='rails'?'rayCut':'eelCut');
 return true
}
function kiteStep(m,target,dt){
 const f=m.kiteCast;
 if(f?.cast){
  const q=f.cast;
  if(m.domain?.phase!=='boss'||!domainWatch(m,p)){m.kiteCast=null;m.z=0;return false;}
  const used=m.bossKind==='root'?furyRootStep(m,f,dt):furyCornStep(m,f,dt);
  if(!f.cast)m.kiteCast=null;
  return used
 }
 if(!kiteReady(m,target)||!bossMayOpen(m))return false;
 const ok=m.domain?(m.bossKind==='corn'?startKiteCorn(m):startKiteRoot(m)):startKitePatrol(m);
 if(!ok)m.kiteRead.tryAt=t+.30;
 return ok
}
function drawKiteTell(m){
 const q=m.kiteCast?.cast||m.plan;
 if(!q?.kite||m.hp<=0||m.stage!==1||!q.mark)return;
 const a=q.mark.x,y=q.mark.y;
 const K=bound(1-m.time/(m.warn||q.up||.94),0,1);
 if(a<camera.x-30||a>camera.x+viewW+30||y<camera.y-18||y>camera.y+viewH+20)return;
 const col=m.bossKind==='corn'?'#f7c4f2':m.bossKind==='ray'?'#9eebf2':m.bossKind==='eel'?'#a7dbcf':'#f6d1a0',r=m.bossKind==='corn'?24:17;
 cx.save();cx.strokeStyle=col;cx.globalAlpha=.72;cx.lineWidth=1.2;
 for(let i=0;i<4;i++){
  const at=i*PI/2+PI/4,x=Math.cos(at),v=Math.sin(at),k=r+5*(1-K);
  cx.beginPath();cx.moveTo(a+x*(k+4),y+v*(k+4)*.65);cx.lineTo(a+x*(k-3),y+v*(k-3)*.65);cx.stroke()
 }
 cx.globalAlpha=.48+.36*K;cx.beginPath();cx.ellipse(a,y,r,r*.64,0,-PI/2,-PI/2+TA*K);cx.stroke();
 if(q.kitePod&&K>.27)cornParachute(a,y-17-55*(1-K),K,false);
 cx.restore()
}


function furyRootStart(m,F,target){
 const from={x:m.x,y:m.y},a=Math.atan2(target.y-m.y,target.x-m.x),range=dist(m,target);
 const preferred=m.rootRead?.turn||F.sign;
 const path=(side,index)=>{
  const aa=a+side*(index?.48:.08),bend=side*(index?.075:.045);
  const nodes=rootRoute(from,aa,Math.min(124,Math.max(89,range+18)),bend);
  if(nodes.length<22)return null;
  const points=[];
  for(const k of [3,9,15,21,27,33])if(nodes[k])
   points.push({x:nodes[k].x,y:nodes[k].y,at:(index?.96:.51)+points.length*.076});
  return{a:aa,nodes,marks:points,anchor:null,cut:false,hit:false,red:false};
 };
 let routes=[path(preferred,0),path(preferred,1)];
 if(routes.some(q=>!q))routes=[path(-preferred,0),path(-preferred,1)];
 if(routes.some(q=>!q))return false;
 F.sign=-preferred;
 const q={fury:true,type:'surge',a,f:from,up:.69,live:1.43,down:.82,age:0,routes,damage:16,hot:true,cut:0,open:false,result:'',visualOct:rootYawOct(a),facing:Math.cos(a)<0?-1:1};
 F.cast=q;m.rootPlan=q;m.stage=1;m.time=q.up;m.attack='root-fury';m.round++;
 Sound.cue('kingRam');return true;
}
function furyRootStep(m,F,dt){
 const q=F.cast;
 if(m.rootPlan!==q||!m.stage){F.cast=null;F.next=t+2.2;return false;}
 rootViewTick(m,p,dt);rootMotionTick(m,p,dt);
 m.rootCoreHit=Math.max(0,(m.rootCoreHit||0)-dt);
 if(m.stage===1){
  if(m.time<=0){m.stage=2;m.time=q.live;q.age=0;
   for(const r of q.routes)rootJoinAnchor(m,q,r);
   Sound.cue('cornTwang');
  }return true;
 }
 if(m.stage===2){
  if(q.routes.every(r=>r.cut)){rootSettle(m,q,'cut',1.24,true);return true;}
  const old=q.age;q.age+=dt;
  for(const r of q.routes){
   if(r.cut)continue;
   for(const n of r.marks){
    if(old<n.at&&q.age>=n.at&&n===r.marks[0])Sound.cue('eelFire');
    if(q.routes.some(rr=>rr.hit)||q.age<n.at||old>n.at+.096)continue;
    rootTryWound(m,q,r,n,n,11.6);
   }
  }
  if(m.time<=0){
   const hit=q.routes.some(r=>r.hit);
   rootSettle(m,q,hit?'landed':'whiff',hit?.72:1.02,!hit);
  }
  return true;
 }
 if(m.time<=0){m.stage=0;m.rootPlan=null;m.attack='';m.cool=.44;F.cast=null;F.next=t+3.25;}
 return true;
}
function furyCornStart(m,F,target){
 const a=Math.atan2(target.y-m.y,target.x-m.x),from={x:m.x,y:m.y};
 const to=cornOpenLane(from,a,bound(dist(m,target)+2,31,105),m.r+1);
 if(!to||!cornOnScreen(to.x,to.y,12)||!areaInside(to,18)||!sight(m,to,4))return false;
 let fake=null;
 for(const sign of [F.sign,-F.sign]){
  const g={x:to.x+Math.cos(a+sign*1.57)*39,y:to.y+Math.sin(a+sign*1.57)*39};
  if(!areaBlock(g.x,g.y,10)&&cornOnScreen(g.x,g.y,8)&&sight(to,g,1)){fake=g;break;}
 }
 if(!fake)return false;
 F.sign=-F.sign;
 const q={type:'fury-drop',hot:true,a,from,to,fake,spent:false,land:false,age:0,hit:false,start:.22,impact:.91,rest:0};
 F.cast=q;m.plan=q;m.stage=1;m.time=.91;m.warn=.91;m.attack='fury-drop';m.round++;
 cornFaceAt(m,a);Sound.cue('cornCanopy');return true;
}
function furyCornStep(m,F,dt){
 const q=F.cast;
 if(m.plan!==q||!m.stage){F.cast=null;F.next=t+2.4;return false;}
 if(!q.land){
  q.age+=dt;
  const u=bound((q.age-q.start)/(q.impact-q.start),0,1),e=u*u*(3-2*u);
  const x=q.from.x+(q.to.x-q.from.x)*e,y=q.from.y+(q.to.y-q.from.y)*e;
  if(u>0&&!q.kitePod)swim(m,x-m.x,y-m.y,m.r);
  m.z=q.kitePod?0:43*Math.sin(PI*u);
  if(!q.spent&&q.age>=.36){
   q.spent=true;Sound.cue('cornPinch');puff(q.fake.x,q.fake.y-2,'#efc081',9);
  }
  if(q.age>=q.impact){
   m.z=0;q.land=true;
   const at=q.kitePod?q.mark:m;
   q.hit=inv<=0&&p.dash<=0&&cornSkillHit({deck:!q.kitePod},at,q.kitePod?21:25);
   if(q.hit)wounded(q.kite?(q.kitePod?11:14):22,'corn',damageFrom(m,q.kitePod?'诱饵坠击':'俯冲落地'));
   q.rest=q.kite?(q.hit?.72:1.08):q.hit?.65:.99;m.stage=3;m.time=q.rest;
   cornFxField(m).push({k:'land',x:at.x,y:at.y,age:0,life:.28});
   puff(at.x,at.y-2,'#d59bf3',13);Sound.cue('cornLand');
  }
  return true;
 }
 cornTickSkillFields(m,dt);
 if(m.time<=0){
  F.cast=null;F.next=t+2.70;m.plan=null;m.stage=0;m.attack='';m.cool=.50;
 }
 return true;
}
function furyRootVeins(m,q){
 if(m.stage!==2||!q.fury)return;
 for(const r of q.routes){
  if(r.cut||!r.anchor?.hp)continue;
  const amount=rootCT(q.age,.05,.34),n=Math.max(2,Math.round(r.nodes.length*amount));
  const pts=r.nodes.slice(0,n).map(z=>[z.x,z.y+2]);
  if(pts.length<2)continue;
  path('#382d38',3,pts);path('#a6776a',1,pts);
  const k=Math.min(pts.length-1,Math.floor((q.age*9)%pts.length)),v=pts[k];
  rootDot(cx,'#fcbd88',v[0],v[1]-1,2,1);
 }
}
function furyEmptyChute(x,y,t){
 const w=13+2*Math.sin(t*7.5),c='#e3a37c',Y=Math.round(y);
 path('#cb9d78',1,[x-w,Y,x-5,Y+18,x,Y+24,x+4,Y+18,x+w,Y]);
 P('#423045',x-w-3,Y,x-w+3,Y-8,x,Y-13,x+w-3,Y-8,x+w+3,Y,x+w/2,Y-2,x,Y+2,x-w/2,Y-2);
 P('#875470',x-w,Y-1,x-w/2,Y-8,x,Y-11,x+w/2,Y-8,x+w,Y-1,x,Y);
 path(c,1,[x-w+2,Y-3,x-w/2,Y-8,x,Y-10,x+w/2,Y-8,x+w-2,Y-3]);
 R(x-2,Y+23,4,2,'#b99086');
}
function furyCornArt(m,x,y){
 const q=m.kiteCast?.cast||m.areaFury?.cast;
 if(q?.type!=='fury-drop'||m.hp<=0)return false;
 const s=Math.cos(q.a)<-.20?-1:1,z=m.z||0;
 E(x,y+1,14+Math.min(4,z*.12),3,'#1c2337a0');
 const f=q.land?1-bound(m.time/q.rest,0,1):q.age;
 if(!q.land){
  if(q.age<.44)furyEmptyChute(q.fake.x,q.fake.y-37-50*(1-bound(q.age/.38,0,1)),q.age);
  const tempo=q.kite?q.impact/.91:1,age=q.age/tempo;
  if(age>=.27&&age<.86)cornParachute(x,y-z-73,1-bound(age/.88,0,1),age>.72);
  bossCel(cx,NEW_CORN_BODY,age<.23?4:age<.72?7:5,x,y-z,1,s);
 }else bossCel(cx,NEW_CORN_BODY,f<.34?6:f<.69?2:1,x,y,1,s);
 return true;
}


function areaRadar(){
 const old=b;b=cx;const d=areaScene,W=viewW<350?53:74,H=44,x=viewW-W-7,y=7,[a,k,r,v]=AREA_B;
 R(x,y,W,H,'#182936');R(x+2,y+2,W-4,H-4,d.fill);
 const sx=(W-6)/(r-a),sy=(H-6)/(v-k),point=(q,c)=>R(x+3+(q.x-a)*sx-1,y+3+(q.y-k)*sy-1,3,3,c);
 for(const m of foes)if(m.hp>0&&areaInside(m))point(m,m.boss?'#ffd79d':'#e6908f');
 point(p,'#eaf6ff');b=old;
}
function drawAreaMob(m){
 if(specialGuard(m)){drawNewGuard(m);return;}
 const x=Math.round(m.x),Y=Math.round(m.y),y=Y-Math.round(m.z||0),s=m.flip||1;
 const d=AREA_D[m.domain.id],leaf=d.id==='root',active=m.stage,wind=active===1,w=floorWave(m.anim);
 cx.save();if(m.hp<=0)cx.globalAlpha=bound(m.dead*3,.0,1);
 E(x,Y+2,m.role?14:12,3,'#1a2635ab');cx.translate(x,y);cx.scale(s*1.14,1.14);
 if(leaf&&m.role){
  for(const side of [-1,1]){path('#303b35',3,[0,-3,8*side,-3,11*side,0,14*side,-3]);path('#a1916d',1,[6*side,-3,11*side,0,14*side,-3]);}
  P('#273735',-10,-8,-11,-16,-6,-24,0,-21,7,-24,11,-16,10,-8,5,-2,-5,-2);
  P(wind?'#9fbd78':'#668c6d',-9,-13,-6,-22,0,-19,6,-22,9,-13,6,-5,-4,-5);
  P('#a9b878',-8,-13,-2,-18,5,-16,8,-9,1,-5,-7,-7);
  R(-4,-13,8,3,'#526c4a');R(-2,-12,5,2,wind?'#ffbd92':'#e77e88');
  if(wind)R(-1,-10,3,1,'#f5eaaa');
 }else if(leaf){
  for(const k of [-1,1]){
   path('#293a35',3,[2*k,-5,7*k,-5,9*k,-2+w,12*k,-2+w]);path('#91a680',1,[2*k,-6,7*k,-6,9*k,-3+w,12*k,-3+w]);
  }
  P('#263a3d',-11,-7,-10,-13,-5,-18,1,-19,8,-16,12,-10,9,-6,2,-5);
  P('#609f92',-10,-8,-7,-15,-1,-17,6,-14,9,-9,5,-7);
  path('#a0c18e',2,[-8,-10,-5,-13,2,-14]);P('#688565',-7,-15,-9,-23,0,-19,2,-16);
  P(wind?'#e6d681':'#b0b28c',8,-11,13,-16,19,-13,17,-9,12,-8);
  R(5,-13,2,2,'#ffe5ad');
 }else{
  const stripe=m.role?'#ffc68c':'#d1adeb',base=m.role?'#776177':'#563d67';
  if(m.intro>0){
   for(const j of [-1,1])path('#f2cfa9',1,[j*14,-30,j*10,-19,j*5,-6]);
   P('#292439',-18,-30,-12,-40,0,-43,12,-40,18,-30,9,-29,0,-31,-10,-29);
   P(base,-15,-31,-10,-39,0,-41,11,-39,16,-32,8,-31,0,-33,-8,-31);
   L(-14,-34,13,-34,stripe,1);L(0,-42,0,-34,'#fff0c0',1);
  }
  R(-6,0,4,2,'#30283a');R(3,w-1,5,3,'#30283a');
  P('#251b32',-9,-4,-9,-15,-5,-22,3,-22,9,-17,10,-8,5,-1,-4,0);
  P(base,-7,-5,-7,-15,-4,-20,3,-20,8,-15,8,-6,4,-3,-3,-2);
  R(-5,-18,7,2,stripe);R(-5,-14,8,2,m.role?'#deae80':'#af78b9');
  R(1,-11,5,2,wind?'#ffcca6':'#f9d9ac');R(5,-11,1,1,WHT);
  for(let j=0;j<3;j++)R(-5+j*3,-8,1,1,'#b18eaa');
  if(m.role){E(7,-4,6,4,'#993e71');E(7,-5,4,2,'#eab27d');}
  else{path('#694665',2,[-7,-15,-11,-18,-13,-16,-11,-11]);R(-11,-15,1,4,stripe);}
 }
 if(m.hit>.08)R(0,-16,2,2,'#fff1ca');
 cx.restore();
 if(m.hp>0&&!m.neutral){
  R(x-9,Y+4,18,2,'#213243');R(x-9,Y+4,Math.ceil(18*m.hp/m.max),1,d.ink);
  if(m.intro>.15||wind){cx.save();cx.textAlign='center';cx.font='bold 9px system-ui';cx.fillStyle=d.ink;cx.fillText(d.mobs[m.role],x,y-(m.intro>0&&!leaf?47:27));cx.restore();}
 }
}
function floorWave(n){return Math.floor(n*2)%2;}
function areaBriar(q){
 const k=1-q.t/q.max,h=2+Math.sin(bound(k,0,1)*PI)*14;
 for(const s of [-1,1]){
  path('#3e4546',4,[q.x+s*8,q.y+1,q.x+s*4,q.y-h*.46,q.x+s*2,q.y-h]);
  path('#a5be8c',1,[q.x+s*7,q.y,q.x+s*4,q.y-h*.46,q.x+s*2,q.y-h]);
 }
}

const MW=1620,MH=1040,X0=27,X1=1593,Y0=43,Y1=1017,PORT_Y1=557;
// East of the original dock wall: two mouths, a raised north gantry, and a
// shorter south tidal cut. Old docks and the crane remain at their native coordinates.
const OUTER_EDGE=1240,PUMP_X1=1232;
const OUTER_RAMP=[1248,112,1372,156];
const OUTER_WATER=[
 [1263,46,1354,234],
 [1250,254,1377,419],
 [1250,419,1442,507],
 [1392,419,1546,507],
 [1545,154,1593,521]
];
const OUTER_DEEP=[
 [1272,43,1349,218],
 [1264,259,1367,413],
 [1253,425,1292,458],
 [1300,487,1451,507],
 [1452,485,1543,502],
 [1556,172,1593,518]
];
const OUTER_CURRENT={fx:-1,fy:0,outer:true};
const OUTER_SHELF=[1294,432,1519,475];
const OUTER_GATES=[[1396,76],[1502,79],[1567,112],[1500,275],[1488,387],[1524,526],[1406,535],[1280,532],[1386,354]];
const OUTER_VENTS=[[1293,307],[1328,359],[1344,284],[1274,418],[1314,450],[1381,381],[1428,438],[1534,451],[1553,309],[1547,243],[1431,139],[1379,100]];
const OUTER_WALLS=[[1235,43,12,58],[1235,163,12,305],[1235,529,12,28]];
const OUTER_COVER=[
 [1405,176,66,50], // signal tower, breaks sight between plaza and north bypass
 [1387,265,50,32], // spool racks at the corner of the dry central spine
 [1486,248,46,39], // closed intake housing
 [1456,339,59,39], // long wave wall, alternate angles into the basin
 [1375,357,38,28], // concrete anchor and flanking gap
 [1330,516,38,25], // low cargo stack below the south causeway
 [1504,126,38,25]  // compass relay at outer lookout
];
const OUTER_BLOCK_START=20;
const OUTER_HEAL={x:1497,y:199,kind:'heal',label:'灯塔急救'};
let outerSeen=false;
const inRect=(x,y,q)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3];
function outerWaterAt(x,y){return OUTER_WATER.some(q=>inRect(x,y,q))}
function outerDeepAt(x,y){return OUTER_DEEP.some(q=>inRect(x,y,q))}
function cutOuterDeck(rects){
 const [l,t,r,b]=OUTER_RAMP;
 return rects.flatMap(([x,y,X,Y])=>{
  const a=Math.max(x,l),c=Math.max(y,t),d=Math.min(X,r),e=Math.min(Y,b);
  if(a>=d||c>=e)return [[x,y,X,Y]];
  return [[x,y,X,c],[x,e,X,Y],[x,c,a,e],[d,c,X,e]].filter(q=>q[0]<q[2]&&q[1]<q[3])
 })
}
function outerMarks(){
 // Floor stencil follows the same dry lane and shallow lane that appear on the radar.
 const base='#4a5e62',dry='#536666',warm='#d9b487',stone='#344850';
 R(1232,34,MW-1250,535,stone);
 R(1240,43,X1-1240,514,base);
 for(let row=0,y=45;y<551;y+=15,row++)for(let x=1243+(row%2)*12;x<X1-9;x+=23){
  const v=hash(x,y);
  R(x,y,22,14,v<.24?'#526669':v<.66?'#4c5f63':'#475a60');
  R(x+1,y,20,1,'#647474');
  if(v<.19){R(x+3,y+8,7,1,'#627373');R(x+11,y+7,4,1,'#334851')}
 }
 for(const [l,t,r,d] of OUTER_WATER){
  R(l,t,r-l,d-t,'#28535f');R(l,t,r-l,2,'#537d7c');
  if(l<1545){R(l,t,2,d-t,'#557573');R(r-2,t,2,d-t,'#38616a')}
 }
 for(let i=0;i<166;i++){
  const x=1251+(hash(i,512)*337|0),y=45+(hash(i,192)*504|0),n=i%7+3;
  if(!outerWaterAt(x,y)||!outerWaterAt(x+n,y))continue;
  R(x,y,n,1,i%5===0?'#537c7f':'#3d616e');if(i%7===0)R(x+3,y+5,3,1,'#72938a');
 }
 // Shallow cut: pale stake tops, visible silt ripples, no rail where the player can wade.
 for(const [x,y] of [[1305,467],[1345,456],[1390,454],[1435,454],[1484,449],[1512,443]]){
  const v=hash(x,y);R(x-9,y-8,18,14,v>.62?'#476f70':'#426b70');R(x-8,y-8,13,1,'#6c8a82');
  dockArrow(x,y,1,0,'#86a598',10);
  for(const j of [-10,10]){R(x-5,y+j-3,3,7,'#5d6e68');R(x-5,y+j-3,3,2,'#dec79c')}
 }
 // Paths are stenciled on the floor, not markers for enemies or skills.
 for(let x=1379;x<=1542;x+=22){R(x,110,8,1,'#ac9977');R(x,153,8,1,'#ac9977')}
 for(const [x,y] of [[1390,132],[1435,131],[1540,192],[1539,328],[1514,426]])dockArrow(x,y,0,1,'#a7ae93',9);
 for(const [x,y,w,kind] of [[1255,100,94,'北架桥'],[1257,515,82,'南潮沟'],[1374,86,119,'外港防波堤'],[1462,408,77,'潮沟浅滩']]){
  R(x,y,w,15,'#25434d');R(x+2,y+1,w-4,1,'#718878');R(x+2,y+14,w-4,1,'#ae956e');
  dockLabel(warm,x+7,y+7,kind,kind==='外港防波堤'?12:10);
 }
 for(let i=0;i<61;i++){
  const x=1564+(hash(i,104)*26|0),y=49+(hash(i,19)*493|0),r=2+(i%4);
  R(x,y,r,2,i%2?'#547577':'#4c6a70');
  if(y%5===0)R(x+1,y-1,2,1,'#819489')
 }
 // Dry light-signal plaza has a recognizable compass on the main turn.
 const cx=1431,cy=149;
 E(cx,cy,16,8,'#42575b');E(cx,cy,15,7,'#69766d');E(cx,cy,12,6,'#4b6364');R(cx-13,cy,26,1,'#929d83');
 P('#d0b585',cx,cy-7,cx+5,cy,cx,cy+7,cx-4,cy);
 R(cx-1,cy-1,3,2,'#eed5a1');
 for(const p of OUTER_GATES){
  const [x,y]=p;panel(x-7,y-6,14,10,'#586969','#324b53',2);
  R(x-4,y-4,8,2,'#95d0be');R(x-4,y+1,8,1,'#cead76')
 }
}
function outerWayposts(){
 // Same 2 exits are marked from the old play area, not just from the new side.
 for(const [x,y,name] of [[1162,117,'→ 北架桥'],[1159,505,'→ 南潮沟']]){
  R(x-2,y-6,56,14,'#263b45');R(x-1,y-6,54,1,'#5e7770');
  dockLabel('#e4cb98',x+3,y+1,name,10)
 }
}
function outerCover(x,y,w,h,n){
 const ax=x,top=y-8;
 if(n<OUTER_WALLS.length){
  R(x-1,top,w+4,h+15,'#253641');R(x+2,top+1,w-2,h+12,'#4d635e');
  for(let v=top+4;v<top+h+9;v+=22){
   R(x+2,v,w-3,15,'#6f7b6e');R(x+2,v+13,w-3,1,'#415955');
   R(x+3,v+1,w-6,1,'#8f9379');screw(x+3,v+6)
  }
  R(x+w,top+2,2,h+10,'#987d60');return
 }
 const idx=n-OUTER_WALLS.length;
 if(idx===0){
  // An actual tower silhouette: tapered masonry, copper-and-white bands, and
  // a raised glass cupola. The lower octagonal foundation is the collision body.
  E(x+w*.50,y+h*.70,w*.55,h*.32,'#253b49');E(x+w*.5,y+h*.66,w*.45,h*.28,'#586966');
  O('#5d6662',x+3,y+9,x+16,y-1,x+w-16,y-1,x+w-3,y+9,x+w-4,y+h-10,x+w-15,y+h-4,x+13,y+h-4,x+4,y+h-12);
  P('#838776',x+7,y+10,x+16,y+1,x+w-22,y+2,x+w-18,y+h-12,x+12,y+h-12);
  R(x+16,y+h-10,w-31,3,'#a99575');grate(x+w-23,y+h-17,12,10);
  const m=x+w*.5;
  O('#a9a38a',m-15,y+29,m-11,y-8,m-8,y-19,m+8,y-19,m+11,y-7,m+16,y+29,m+8,y+34,m-9,y+34);
  P('#d0bea1',m-14,y+28,m-10,y-8,m-7,y-19,m+1,y-19,m+1,y+34,m-9,y+34);
  P('#757c75',m+3,y-18,m+8,y-18,m+11,y-5,m+15,y+28,m+8,y+33,m+3,y+33);
  P('#ab6956',m-10,y-4,m+11,y-4,m+12,y+4,m-11,y+4);
  P('#b66f58',m-13,y+13,m+13,y+13,m+15,y+22,m-14,y+22);
  R(m-8,y-3,7,1,'#d49b77');R(m-11,y+14,8,1,'#d79c80');R(m-1,y+20,6,10,'#3c5159');
  R(m,y+21,4,7,'#526a67');R(m+4,y+24,1,2,'#dec486');
  O('#565450',m-13,y-19,m-10,y-26,m+10,y-26,m+13,y-19,m+10,y-14,m-10,y-14);
  O('#486d73',m-10,y-25,m-7,y-29,m+7,y-29,m+10,y-25,m+9,y-17,m-9,y-17);
  R(m-7,y-26,14,5,'#94cabe');R(m-3,y-25,6,3,'#f1e4a6');
  R(m-7,y-25,2,1,'#c4e3bf');R(m+5,y-25,1,6,'#62847d');
  P('#935746',m-13,y-26,m-10,y-31,m-6,y-34,m+6,y-34,m+10,y-31,m+13,y-26);
  R(m-6,y-32,11,1,'#bd936c');R(m-1,y-36,2,4,'#b2a47a');R(m-13,y-26,25,1,'#bda380');
  return
 }
 if(idx===1){
  panel(ax,top,w,h,'#5e7171','#395662',7);grate(x+5,y-6,w-10,h-10);
  for(const p of [x+13,x+w-14]){E(p,y+8,7,6,'#202e43');E(p,y+7,6,5,'#ae9274');E(p,y+7,3,2,'#4a575c')}
  return
 }
 if(idx===2||idx===6){
  panel(x,top,w,h,idx===2?'#546f73':'#71735f','#394e56',8);
  grate(x+6,y-5,w-12,h-12);R(x+8,y+2,w-20,3,'#abc0a8');
  if(idx===2)R(x+w-11,y-1,3,4,'#afdab8');return
 }
 O('#4c6270',x+1,y+2,x+8,top,x+w-12,top+2,x+w,y+3,x+w-6,y+h-2,x+9,y+h-4);
 P('#70868a',x+8,top+2,x+w-14,top+4,x+w-8,y+6,x+6,y+8);
 path('#a5a99a',2,[x+8,top+3,x+w-15,top+5,x+w-8,y+7]);
 hazard(x+6,y+h-13,w-12);
 for(let j=11;j<w-8;j+=16){R(x+j,y+11,1,h-25,'#3d575c');screw(x+j+1,y+11)}
}
function outerMoving(T,gate){
 if(camera.x+viewW<OUTER_EDGE-30)return;
 const r=(gate>0?101:12)*T|0;
 for(let i=0;i<93;i++){
  const x=1248+(i*43+r)%341,y=61+(i*79)%483,l=gate>0?10:4;
  if(x<camera.x-12||x>camera.x+viewW+10||y<camera.y-10||y>camera.y+viewH+10||
     !outerWaterAt(x,y)||!outerWaterAt(x+l,y)||!currentAt(x,y))continue;
  R(x,y,l,1,gate>0?'#a2e2da':'#618e91');
  if(gate>0){R(x+2,y+2,7,1,'#64adae');if(i%4===0)dockArrow(x,y,-1,0,'#b8eadd',7)}
 }
 if(gate<0)for(const x of [1314,1361,1420,1476,1516]){
  dockArrow(x,459,-1,0,'#f1bc7f',9)
 }
}

// Only plinths, closed containers and the machinery building are solid.
// Roof fabric is a separate graphic over a genuinely open through-route.
const SITE_COVER=[
 {key:'column-a',kind:'column',rect:[545,325,12,12],lift:24},
 {key:'column-b',kind:'column',rect:[583,337,12,12],lift:24},
 {key:'cargo-in',kind:'cargo',rect:[1059,104,23,25],lift:17},
 {key:'cargo-out',kind:'cargo',rect:[1121,118,20,20],lift:17},
 {key:'relay-house',kind:'relay',rect:[1459,302,31,20],lift:24}
];
const SITE_START=OUTER_BLOCK_START+OUTER_WALLS.length+OUTER_COVER.length;
const SITE_SHELTERS=[
 {id:'gallery',x:507,y:303,w:103,h:52,roof:18,tone:'#aab19e',body:'#496c70'},
 {id:'loading',x:1038,y:96,w:123,h:55,roof:17,tone:'#d5b494',body:'#796562'}
];

const blocks=[
 [98,91,80,39],[334,103,68,35],[562,90,79,38],[800,100,57,34],
 [87,268,58,37],[257,297,72,40],[383,239,46,30],[624,255,78,40],[793,306,63,36],
 [132,474,66,35],[302,454,76,37],[464,477,56,35],[612,463,82,36],[803,474,68,38],
 [973,103,57,27],[1143,131,38,28],[965,272,88,46],[1105,305,75,49],[974,459,60,27],[1119,479,63,36],
 ...OUTER_WALLS,...OUTER_COVER,...SITE_COVER.map(q=>q.rect.slice())
];
const OLD_GATE_N=8,ORIGINAL_DECK=14,EAST_EDGE=936;
const channels=[{y:169,dir:1,fx:1,fy:0,bridges:[152,443,741]},{y:377,dir:-1,fx:-1,fy:0,bridges:[205,496,751]}];
const channelAt=y=>channels.find(k=>y>=k.y&&y<=k.y+48);
const bridged=(x,q)=>q.bridges.some(a=>x>=a&&x<=a+52);
// Adjacent shoal bands share the same floor geometry for movement, FX, radar and pressure.
const BASIN=[
 [936,169,991,218],[958,218,1188,272],[954,272,1186,354],
 [959,354,1188,377],[936,377,1188,426],[977,426,1163,448]
];
const SOUTH_CURRENT={fx:0,fy:1};
const basinAt=(x,y)=>BASIN.some(([a,c,l,h])=>x>=a&&x<l&&y>=c&&y<h);
function currentAt(x,y){
 if(x>=OUTER_EDGE)return outerWaterAt(x,y)&&!inRect(x,y,OUTER_RAMP)?OUTER_CURRENT:null;
 if(x>=EAST_EDGE)return !craneDeckAt(x,y)&&!EAST_BOARD_SPANS.some(([l,t,r,b])=>x>=l&&x<r&&y>=t&&y<b)&&basinAt(x,y)?SOUTH_CURRENT:null;
 const q=channelAt(y);return q&&!bridged(x,q)?q:null
}
const flooded=(x,y)=>currentAt(x,y)!==null;
// Dry gates stay fixed even though short bridges move between high-pressure laps.
const gates=[[35,155],[919,445],[481,52],[436,548],[35,445],[922,234],[241,52],[738,548],[1036,52],[1215,257],[1215,404],[1078,548]];
// East keeps a continuously wadeable wreck gap. The pale posts trace the best footing.
const EAST_DEPTH=[
 [967,231,1039,270],[964,324,1038,359],[969,360,1025,417],
 [1125,228,1179,274],[1130,364,1181,417]
];
const SHOAL_L=1056,SHOAL_R=1101,SHOAL_TOP=225,SHOAL_BOTTOM=425;
let deepRects=[];
// Optional wave-three field objective. Bridge choice never closes a pre-existing lane.
const CRANE={x:1078,y:383,r:35,clock:16,leash:137,leftGrace:3.2};
const CRANE_LANES={
 west:{name:'西桥',spans:[[987,352,1025,434],[987,352,1062,376]],crew:[[1028,392,1,8],[1159,395,5,8],[1106,431,0,6]]},
 east:{name:'东桥',spans:[[1142,357,1178,434],[1084,357,1178,379]],crew:[[1132,391,1,8],[996,393,5,8],[1051,432,0,6]]}
};
let crane=null;
function craneDeck(){
 return crane?.lane?CRANE_LANES[crane.lane].spans:[]
}
function craneDeckAt(x,y){
 return !!crane?.lane&&CRANE_LANES[crane.lane].spans.some(([l,t,r,b])=>x>=l&&x<=r&&y>=t&&y<=b)
}
function craneCutDepths(rects){
 for(const cut of craneDeck()){
  const [l,t,r,b]=cut;
  rects=rects.flatMap(rect=>{
   const [a,c,d,e]=rect,x=Math.max(l,a),y=Math.max(t,c),X=Math.min(r,d),Y=Math.min(b,e);
   if(x>=X||y>=Y)return [rect];
   return [[a,c,d,y],[a,Y,d,e],[a,y,x,Y],[X,y,d,Y]].filter(q=>q[0]<q[2]&&q[1]<q[3])
  })
 }
 return rects
}
function craneNear(){
 return mode==='play'&&p?.hp>0&&dist(CRANE,p)<=CRANE.r&&sight(p,CRANE,1)
}
function craneAvailable(){
 return mode==='play'&&!trial&&pressure===0&&w===3&&!crane&&
  (sp<remaining||foes.some(m=>m.hp>0&&!m.craneCrew))
}
function craneRefreshDeck(){
 buildDepths();flows.clear();flow=null;navT=0;radarBaseVersion++;radarCached=null
}
function resetCrane(){
 const had=!!crane?.lane;crane=null;
 if(had)craneRefreshDeck();
}
function armCrane(lane){
 if(!CRANE_LANES[lane]||!craneAvailable()||!craneNear())return false;
 const plan=CRANE_LANES[lane];
 if(!canLayRaised(lane,p)){note('先退回吊机，再放下桥板',1.45);return false}
 if(plan.crew.some(([x,y,,r])=>isBlock(x,y,r+1)))return false;
 crane={lane,state:'defend',left:CRANE.clock,away:0,serial:0,integrity:2,laidAt:t,remaining:plan.crew.length,queue:plan.crew.map(([x,y,j,rad],i)=>({x,y,j,rad,wait:[.66,.79,3.30][i]}))};
 craneRefreshDeck();
 note(plan.name+'已铺好 · 击退 3 只靠近吊机的异变生物',2.2);
 Sound.cue('gate');syncCrane();
 return true
}
function failCrane(why){
 if(crane?.state!=='defend')return false;
 crane.state='failed';crane.queue=[];crane.remaining=0;crane.reason=why;
 for(const m of foes)if(m.craneCrew&&m.hp>0){m.hp=0;m.dead=.24;m.stage=0;ring(m.x,m.y,'#9bbfb6',14,.24)}
 note(why+' · 已铺的桥保留',1.8);syncCrane();return true
}
function tickCrane(dt){
 if(crane?.state!=='defend')return;
 if(w!==3){failCrane('已换潮，吊机守备结束');return}
 if(p.hp<=0){failCrane('吊机守备中断');return}
 const d=dist(CRANE,p);
 crane.away=d>CRANE.leash?crane.away+dt:Math.max(0,crane.away-dt*3.5);
 if(crane.away>=CRANE.leftGrace){failCrane('已离开吊机守备区');return}
 crane.left=Math.max(0,crane.left-dt);
 if(crane.left<=0){failCrane('吊机守备超时');return}
 for(const z of crane.queue)z.wait-=dt;
 while(crane.queue.length&&crane.queue[0].wait<=0){
  const {x,y,j,rad}=crane.queue.shift(),keep=rnd;
  enterSpawn({j,boss:false,rad,x,y});
  const m=foes.at(-1);rnd=keep;
  m.craneCrew=true;m.reveal=.82;const role=crane.serial++;m.cool=[.54,.49,.56][role];m.wake=.3;if(role===2){m.craneRunner=true;m.craneWind=0;m.craneRecover=0;}
  ring(x,y,'#90d3d7',13,.35)
 }
 crane.remaining=crane.queue.length+foes.filter(m=>m.craneCrew&&m.hp>0).length;
 if(crane.remaining===0){
  crane.state='ready';Sound.cue('up');note('吊机守住了 · 回来领一次维修补给',1.9)
 }
}
function claimCrane(){
 if(crane?.state!=='ready'||!craneNear()||(p.hp>=100&&chargeStock>=CHARGE_MAX))return false;
 const a=Math.min(22,100-p.hp),b=chargeStock<CHARGE_MAX?1:0;
 p.hp+=a;chargeStock+=b;crane.state='claimed';
 const marks=[a?'生命 +'+a:'',b?'潮压雷 +1':''].filter(Boolean).join('，');
 const q=rnd;Sound.cue('up');ring(CRANE.x,CRANE.y,'#b8efcc',22,.38);rnd=q;
 note('维修补给 · '+marks,1.8);syncCrane();return true
}
function syncCrane(){
 const near=craneNear(),offer=near&&craneAvailable(),defend=mode==='play'&&p?.hp>0&&crane?.state==='defend',ready=near&&crane?.state==='ready';
 const shown=!!(offer||defend||ready);
 $('craneMission').hidden=!shown;
 if(!shown)return;
 $('craneRoutes').hidden=!offer;$('craneClaim').hidden=!ready;$('craneCancel').hidden=!(defend&&near);
 $('craneClaim').disabled=ready&&p.hp>=100&&chargeStock>=CHARGE_MAX;
 const text=offer?'维修吊机 · 任选一侧搭桥':ready?'吊机守住了 · 维修补给':crane.away>.25?
  '离开守备区 · '+Math.ceil(CRANE.leftGrace-crane.away)+' 秒后放弃':
  '守住'+CRANE_LANES[crane.lane].name+' · 剩 '+crane.remaining+' 只 · '+Math.ceil(crane.left)+' 秒 · 缆 '+crane.integrity+'/2';
 setText($('craneStatus'),text);
 if(ready)setText($('craneClaim'),p.hp>=100&&chargeStock>=CHARGE_MAX?'补给已满 · 可以晚点领':'领补给');
}
function drawCraneCrewPips(){
 if(crane?.state!=='defend')return;
 for(const m of foes)if(m.craneCrew&&m.hp>0&&Math.abs(m.x-(camera.x+viewW/2))<=viewW/2+16&&Math.abs(m.y-(camera.y+viewH/2))<=viewH/2+35){
  const y=Math.round(m.y-24),x=Math.round(m.x);
  O(m.craneRunner?'#ff9d8d':'#f3ce88',x,y-3,x+3,y,x,y+3,x-3,y);
  if(m.craneWind>0)R(x-5,y-6,10*m.craneWind/.93,1,'#fbb296');
 }
}

// Bridge level is separate from the water mask. Player/push/dash and routing all use the
// same rail edges; the water and swimming navigation stay connected under the bridges.
let bridgeBoard=[],bridgeWalls=[];
const EAST_BOARD_SPANS=[[1191,172,1227,472],[1141,147,1227,173],[1141,432,1227,455]];
const PORT=(ax,line,low,hi,inside,run=15)=>({ax,line,low,hi,inside,run});
function raisedContains(q,x,y){
 return x>=q.l&&x<q.r&&y>=q.top&&y<q.b&&q.rects.some(([a,c,d,e])=>x>=a&&x<d&&y>=c&&y<e)
}
function makeRaised(id,rects,ports,kind,height){
 const xs=[...new Set(rects.flatMap(q=>[q[0],q[2]]).concat(ports.flatMap(q=>q.ax===0?[q.line]:[q.low,q.hi])))].sort((a,b)=>a-b);
 const ys=[...new Set(rects.flatMap(q=>[q[1],q[3]]).concat(ports.flatMap(q=>q.ax===1?[q.line]:[q.low,q.hi])))].sort((a,b)=>a-b);
 const B={id,kind,rects,ports,height,l:xs[0],r:xs.at(-1),top:ys[0],b:ys.at(-1),edges:[],art:null};
 for(const [ax,main,secondary] of [[0,xs,ys],[1,ys,xs]])for(const line of main)for(let i=0;i<secondary.length-1;i++){
  const low=secondary[i],hi=secondary[i+1],mid=(low+hi)*.5;
  const A=ax===0?raisedContains(B,line-.2,mid):raisedContains(B,mid,line-.2),
        C=ax===0?raisedContains(B,line+.2,mid):raisedContains(B,mid,line+.2);
  if(A===C)continue;
  const open=ports.some(q=>q.ax===ax&&q.line===line&&q.low<=low&&q.hi>=hi);
  const prev=B.edges.at(-1);
  if(prev&&prev.ax===ax&&prev.line===line&&prev.hi===low&&prev.open===open&&prev.toward===(A?-1:1))prev.hi=hi;
  else B.edges.push({ax,line,low,hi,open,toward:A?-1:1});
 }
 return B
}
function fitRaisedLane(q,x){
 // High-pressure shifts move the pumps and bridges independently. Keep a walkable
 // exit strip at both ramp tips so a shifted housing cannot close a new landing.
 function free(a){
  if(a<X0+8||a+52>EAST_EDGE-8)return false;
  for(const X of [a+17,a+26,a+35]){
   for(const y of [q.y-20,q.y-12,q.y-5,q.y+49,q.y+55,q.y+60,q.y+68]){
    if(isBlock(X,y,5))return false
   }
  }
  return true
 }
 if(free(x))return x;
 for(let n=2;n<=62;n+=2){if(free(x+n))return x+n;if(free(x-n))return x-n}
 return x
}
function rebuildRaisedBridges(){
 const list=[];
 for(let j=0;j<channels.length;j++){
  const q=channels[j],top=q.y-13,bot=q.y+61;
  for(let i=0;i<q.bridges.length;i++){
   const x=q.bridges[i];
   list.push(makeRaised('steel-'+j+'-'+i,[[x,top,x+52,bot]],
    [PORT(1,top,x,x+52,1,17),PORT(1,bot,x,x+52,-1,17)],'steel',9))
  }
 }
 list.push(makeRaised('outer-north',[OUTER_RAMP],[PORT(0,1248,112,156,1,16),PORT(0,1372,112,156,-1,16)],'steel',9));
 const dockPorts=[PORT(0,1141,147,173,1,14),PORT(0,1141,432,455,1,14),PORT(1,472,1191,1227,-1,14)];
 // The east crane touches the fixed dry pier. Build them as one raised surface so the
 // shared timber seam has no second rail across the player's path and no vertical jump.
 if(crane?.lane==='east'){
  list.push(makeRaised('crane-east',[...EAST_BOARD_SPANS,...craneDeck()],
   [...dockPorts,PORT(0,1084,357,379,1,14)],'crane',8));
  if(typeof foes!=='undefined')for(const m of foes)if(m.bridgeLayer==='east-pier')m.bridgeLayer='crane-east';
 }else{
  list.push(makeRaised('east-pier',EAST_BOARD_SPANS,dockPorts,'pier',8));
  if(crane?.lane==='west')list.push(makeRaised('crane-west',craneDeck(),
   [PORT(0,1062,352,376,-1,14),PORT(1,434,987,1025,-1,15)],'crane',8))
 }
 if(domainEnabled())for(const q of Object.values(DOMAIN_WORLDS)){
  const top=548,end=AREA_B[1]+q.dy+10,l=q.west,r=q.east;
  list.push(makeRaised('domain-'+q.id,[[l,top,r,end]],[PORT(1,top,l,r,1,17),PORT(1,end,l,r,-1,17)],'steel',10));
 }
 if(domainEnabled())list.push(sideStageDeck());
 const previous=new Map(bridgeBoard.map(q=>[q.id,q]));
 for(const q of list){
  const was=previous.get(q.id);
  if(was&&was.l===q.l&&was.r===q.r&&was.top===q.top&&was.b===q.b)q.art=was.art
 }
 bridgeBoard=list;bridgeWalls=list.flatMap(q=>q.edges.filter(e=>!e.open))
}
function bridgeAt(x,y){
 if(areaScene)return null;
 return bridgeBoard.find(q=>raisedContains(q,x,y))||null
}
function riseOn(q,x,y){
 if(!q)return 0;
 let into=1;
 for(const v of q.ports){
  const a=v.ax===0?x:y,b=v.ax===0?y:x;
  const travel=v.inside*(a-v.line);
  if(b>=v.low&&b<v.hi&&travel>=-.2&&travel<v.run)into=Math.min(into,Math.max(0,travel)/v.run)
 }
 return q.height*into
}
function bridgeHeight(x,y){return riseOn(bridgeAt(x,y),x,y)}
function bridgeOnPath(x,y,X,Y){
 if(areaScene)return true;
 const dx=X-x,dy=Y-y,lowX=Math.min(x,X),hiX=Math.max(x,X),lowY=Math.min(y,Y),hiY=Math.max(y,Y);
 for(const z of bridgeWalls){
  const axial=z.ax===0,lo=axial?lowX:lowY,hi=axial?hiX:hiY;
  if(z.line<lo||z.line>hi||axial&&!dx||!axial&&!dy)continue;
  const a=axial?x:y,b=axial?X:Y;
  if((a<z.line)===(b<z.line))continue;
  const u=axial?y+(z.line-x)*dy/dx:x+(z.line-y)*dx/dy;
  if(u>=z.low-.001&&u<=z.hi+.001)return false;
 }
 return true
}
function baseTide(x,y){
 if(areaScene)return null;
 if(x>=OUTER_EDGE)return outerWaterAt(x,y)?OUTER_CURRENT:null;
 return x>=EAST_EDGE?(basinAt(x,y)?SOUTH_CURRENT:null):channelAt(y)||null
}

// Rail collision uses the actor's footprint, not only its ground point. Dry dock
// footings are solid on both levels; a swimming actor can pass under a wet span,
// but an actor already standing on the top level must use a real ramp to leave.
function railHullClear(x,y,X,Y,r,canSwimUnder=false){
 if(areaScene||!bridgeWalls.length)return true;
 const minX=Math.min(x,X)-r,maxX=Math.max(x,X)+r,minY=Math.min(y,Y)-r,maxY=Math.max(y,Y)+r;
 const sq=r*r-1e-7,dx=X-x,dy=Y-y;
 for(const z of bridgeWalls){
  const v=z.ax===0;
  if(v?(z.line<minX||z.line>maxX||z.hi<minY||z.low>maxY):(z.line<minY||z.line>maxY||z.hi<minX||z.low>maxX))continue;
  // Use rail-local coordinates: a is perpendicular and b parallel to the rail.
  const a=(v?x:y)-z.line,b=v?y:x,A=(v?X:Y)-z.line,B=v?Y:X,da=A-a,db=B-b;
  const over=t=>t<z.low?z.low-t:t>z.hi?t-z.hi:0;
  const d1=a*a+over(b)**2,d2=A*A+over(B)**2;
  let closest=Math.min(d1,d2),near=d2<=d1?B:b;
  const cross=da!==0&&(a<0)!==(A<0),u=cross?b-a*db/da:0,cut=cross&&u>=z.low-.0001&&u<=z.hi+.0001;
  if(cut){closest=0;near=u}
  if(!cut&&dx*dx+dy*dy>.000001){
   const ll=da*da+db*db;
   for(const end of [z.low,z.hi]){
    const f=Math.max(0,Math.min(1,(-a*da+(end-b)*db)/ll)),d=(a+f*da)**2+(b+f*db-end)**2;
    if(d<closest){closest=d;near=end}
   }
  }
  if(!cut&&closest>=sq)continue;
  if(canSwimUnder){
   const at=Math.max(z.low,Math.min(z.hi,near)),wet=v?baseTide(z.line-.6,at)&&baseTide(z.line+.6,at):baseTide(at,z.line-.6)&&baseTide(at,z.line+.6);
   if(wet)continue;
  }
  if(dx===0&&dy===0)return false;
  if(cut||d1>=sq||closest<d1-1e-6||d2<d1-1e-6)return false;
  // If a previous placement/impulse left a hull touching the rail, let it move
  // parallel to it or away instead of permanently pinning it.
 }
 return true;
}
function swimmerSight(a,b,r){return sight(a,b,r)&&railHullClear(a.x,a.y,b.x,b.y,r,!contactDeck(a))}

function underwaterDepth(x,y){
 if(x>=OUTER_EDGE)return outerDeepAt(x,y);
 if(x>=EAST_EDGE)return EAST_DEPTH.some(([l,t,r,b])=>x>=l&&x<r&&y>=t&&y<b);
 const q=channelAt(y);return !!q&&y>=q.y+14&&y<q.y+34
}
function initialSwimDeck(m){
 if(m.bridgeLayer!==undefined)return;
 const at=bridgeAt(m.x,m.y);
 m.bridgeLayer=at&&!baseTide(m.x,m.y)?at.id:'';
 m.bridgeZ=at&&m.bridgeLayer===at.id?riseOn(at,m.x,m.y):0
}
function swimDeckTransition(o,x,y,X,Y){
 if(o.bridgeLayer===undefined)initialSwimDeck(o);
 const A=bridgeAt(x,y),B=bridgeAt(X,Y);
 if(A===B)return;
 o.bridgeLayer=B&&bridgeOnPath(x,y,X,Y)?B.id:'';
}
function actorTide(m){
 initialSwimDeck(m);
 const B=bridgeAt(m.x,m.y);
 return B?(m.bridgeLayer===B.id?null:baseTide(m.x,m.y)):currentAt(m.x,m.y)
}
// Artwork can ease towards the board; combat uses the actual walking/swimming layer.
function contactDeck(o){
 const q=bridgeAt(o.x,o.y);
 return q&&(o===p||o===decoy||o.bridgeLayer===q.id)?q:null
}
function deckMeleeClear(a,other){
 const A=contactDeck(a),B=contactDeck(other);
 if(A===B)return true;
 // A swimmer underneath the deck is not a target on that deck, even at the same x/y.
 if(A&&bridgeAt(other.x,other.y)===A||B&&bridgeAt(a.x,a.y)===B)return false;
 // Shore-to-ramp fighting stays possible through the open ramp; not through its rails.
 return bridgeOnPath(a.x,a.y,other.x,other.y)
}
function deckReach(from,a,length){
 if(!contactDeck(from)||!length)return length;
 const dx=Math.cos(a),dy=Math.sin(a);
 const free=d=>bridgeOnPath(from.x,from.y,from.x+dx*d,from.y+dy*d);
 if(free(length))return length;
 let lo=0,hi=length;
 for(let i=0;i<7;i++){const mid=(lo+hi)*.5;if(free(mid))lo=mid;else hi=mid}
 return lo
}
function onlyDeckContact(m){return !m.boss&&(m.k<=2||m.k===6)}
const rampFields=new WeakMap();
function rampNav(board,r){
 let bucket=rampFields.get(board);
 if(!bucket){bucket=new Map();rampFields.set(board,bucket)}
 if(bucket.has(r))return bucket.get(r);
 const paths=[];
 for(const v of board.ports){
  const middle=(v.low+v.hi)*.5;
  const reach=Math.min((v.hi-v.low)*.20,Math.max(1,(v.hi-v.low)*.5-r-1));
  for(const u of [middle,middle-reach,middle+reach]){
   const pt=d=>v.ax===0?{x:v.line+v.inside*d,y:u}:{x:u,y:v.line+v.inside*d};
   const out=pt(-5),to=pt(Math.min(19,v.run+4));
   if(bridgeAt(out.x,out.y)===board||bridgeAt(to.x,to.y)!==board||
      isBlock(out.x,out.y,r+.1)||isBlock(to.x,to.y,r+.1)||
      !sight(out,to,r+.1)||!railHullClear(out.x,out.y,to.x,to.y,r+.1,false))continue;
   paths.push({out,to})
  }
 }
 const result={paths,field:null};bucket.set(r,result);return result
}
function rampPoint(i){return {x:(i%COL)*10+5,y:Math.floor(i/COL)*10+5}}
function rampGrid(nav,r){
 if(nav.field)return nav.field;
 if(!nav.paths.length)return null;
 const size=COL*ROW,score=new Int16Array(size),next=new Int16Array(size),which=new Int16Array(size),queue=new Int32Array(size);
 let mask=(domainEnabled()&&!nav.paths.some(q=>q.to.y>=DOMAIN_LIP)?flows.get('patrol'+r):flows.get(r))?.mask;
 if(!mask){
  mask=new Uint8Array(size);
  for(let i=0;i<size;i++)mask[i]=!isBlock(i%COL*10+5,Math.floor(i/COL)*10+5,r+.6);
 }
 score.fill(-1);which.fill(-1);next.fill(-1);
 let end=0;
 for(let k=0;k<nav.paths.length;k++){
  const {out}=nav.paths[k],ox=Math.floor(out.x/10),oy=Math.floor(out.y/10);
  // Seed only floor grid cells that really have a clear segment to a ramp mouth.
  for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++){
   const i=ox+dx+(oy+dy)*COL;
   if(!mask[i]||score[i]>=0)continue;
   const spot=rampPoint(i);
   if(!sight(spot,out,r+.1)||!railHullClear(spot.x,spot.y,out.x,out.y,r+.1,true))continue;
   queue[end++]=i;score[i]=0;which[i]=k;
  }
 }
 for(let q=0;q<end;q++){
  const i=queue[q];
  for(const d of safeOffsets){
   const j=i+d;if(!mask[j]||score[j]>=0)continue;
   queue[end++]=j;score[j]=score[i]+1;which[j]=which[i];next[j]=i;
  }
 }
 return nav.field={score,next,which};
}
function headForRamp(m,playerDeck,target){
 if(!playerDeck||contactDeck(m)===playerDeck){m.bridgeLeg=null;return null}
 if(!m.bridgeLeg||m.bridgeLeg.board!==playerDeck)m.bridgeLeg={board:playerDeck,path:null,inside:false};
 const leg=m.bridgeLeg,nav=rampNav(playerDeck,m.r),paths=nav.paths,clear=pt=>swimmerSight(m,pt,Math.max(.1,m.r-.025));
 let path=leg.path;
 if(path&&leg.inside){
  const v=norm(path.to.x-m.x,path.to.y-m.y);v.maxStep=dist(m,path.to);
  if(v.maxStep>.14&&clear(path.to))return v;
  // A push or a closed corner may have moved it sideways. Reapproach the mouth.
  leg.inside=false;leg.path=null;path=null;
 }
 if(path&&!clear(path.out)){leg.path=null;path=null}
 if(!path){
  let best=Infinity;
  for(const q of paths){
   const d=dist(m,q.out)+dist(q.to,target)*.30;
   if(d<best&&clear(q.out)){best=d;path=q}
  }
  if(path)leg.path=path;
 }
 if(path){
  if(dist(m,path.out)<=1.45&&clear(path.to)){
   leg.inside=true;
   const v=norm(path.to.x-m.x,path.to.y-m.y);v.maxStep=dist(m,path.to);return v
  }
  const v=norm(path.out.x-m.x,path.out.y-m.y);v.maxStep=dist(m,path.out);return v
 }
 const f=rampGrid(nav,m.r);if(!f)return null;
 const x=Math.floor(m.x/10),y=Math.floor(m.y/10);let waypoint=null,best=Infinity;
 for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++){
  const i=x+dx+(y+dy)*COL;if(f.score[i]<0||f.score[i]==null)continue;
  const j=f.next[i],now=rampPoint(i);
  const spot=j>=0&&clear(rampPoint(j))?rampPoint(j):now;
  const d=dist(m,spot),cost=f.score[i]+d*.075;
  if(d>.18&&cost<best&&clear(spot)){best=cost;waypoint=spot}
 }
 if(!waypoint)return null;
 const a=norm(waypoint.x-m.x,waypoint.y-m.y);a.maxStep=dist(m,waypoint);return a
}
function deckHidesSwimmer(m){
 if(m.bossKind===CORN_STUDY||contactDeck(m))return false;
 if(bridgeAt(m.x,m.y))return true;
 if(!baseTide(m.x,m.y))return false;
 const size=m.boss?36:15;
 // The bridge face is composited over the body before bridge-top actors are drawn.
 return bridgeBoard.some(q=>q.rects.some(([l,k,r,d])=>m.x+size>l&&m.x-size<r&&m.y+4>k-q.height&&m.y-size*.55<d))
}

function canLayRaised(lane,p){
 const q=CRANE_LANES[lane];
 return !q.spans.some(([a,c,d,e])=>p.x>=a-2&&p.x<=d+2&&p.y>=c-2&&p.y<=e+2)
}
function bridgeArt(q){
 if(q.art)return q.art;
 const sx=q.l-8,sy=q.top-q.height-9,w=q.r-q.l+17,h=q.b-q.top+q.height+23,c=canvas(w,h);
 const old=b;b=c.getContext('2d');b.imageSmoothingEnabled=false;b.translate(-sx,-sy);
 const steel=q.kind==='steel',stone=q.kind==='stone',lift=q.height;
 // An offset shadow, then feet and side girders resting well below the walkable top.
 b.save();
 b.fillStyle='#10252c';b.globalAlpha=.56;
 b.beginPath();
 for(const [x,y,X,Y] of q.rects)b.rect(x+4,y+4,X-x+2,Y-y+4);
 b.fill();b.restore();
 for(const [x,y,X,Y] of q.rects)for(const [u,v] of [[x+7,y+19],[X-7,y+23],[x+7,Y-17],[X-8,Y-18]]){
  if(u<x+5||u>X-5||v<=y||v>=Y||!raisedContains(q,u,v))continue;
  R(u-3,v-6,6,10,steel?'#233848':'#493c3d');R(u-2,v+2,4,3,'#283c45');R(u+1,v-5,1,8,steel?'#52685e':'#897159')
 }
 for(const z of q.edges){
  if(z.open)continue;
  if(z.ax===0){
   const inner=z.line+z.toward*.25;
   for(let n=z.low;n<z.hi;n++){
    const height=riseOn(q,inner,n),side=z.toward>0?z.line-2:z.line+1;
    if(height>1)R(side,n-height,3,Math.max(1,height+2),steel?'#344956':'#544344');
   }
  }else if(z.toward<0){
   for(let n=z.low;n<z.hi;n++){
    const k=riseOn(q,n,z.line-.1);
    R(n,z.line-k-1,1,Math.max(2,k+4),steel?'#344750':'#574747');
    R(n,z.line+2,1,1,steel?'#6f7764':'#7c6552')
   }
  }
 }
 // Cache native game pixels. Quantized geometry gives hard seams and treads, not a scaled texture.
 for(let y=q.top;y<q.b;y++)for(let x=q.l;x<q.r;x++){
  if(!raisedContains(q,x,y))continue;
  const z=riseOn(q,x,y),u=Math.round(y-z);
  const horizontal=q.kind!=='steel'&&q.rects.some(([l,t,r,b])=>x>=l&&x<r&&y>=t&&y<b&&r-l>b-t);
  const grain=horizontal?x:y,seed=horizontal?y:x,local=grain%8;
  let ink=stone?(local===0?'#a2ada1':local>=6?'#526d6e':local%2?'#82958a':'#778e86'):steel?(local===0?'#718c88':local===7?'#3f585d':'#5f7a78'):
   local===0?'#b39671':local===7?'#665c51':'#957d60';
  if((seed+grain*3)%23===0)ink=stone?'#61776d':steel?'#668681':'#a88b6c';
  if(z<lift-.2&&local<2)ink=steel?'#829584':'#bb9c74';
  R(x,u,1,Math.max(1,Math.round(y+1-riseOn(q,x,Math.min(q.b-.01,y+1)))-u),ink)
 }
 for(const z of q.edges){
  if(z.open)continue;
  for(let i=z.low+1;i<z.hi-1;i++){
   const x=z.ax===0?z.line+(z.toward>0?1:-2):i,
    y=z.ax===1?z.line+(z.toward>0?1:-2):i,h=riseOn(q,x,y),yy=Math.round(y-h),
    c=stone?'#c3b083':steel?'#d6ae70':q.kind==='crane'?'#e2b47c':'#c8a87e';
   R(x,yy,z.ax===0?2:1,z.ax===1?2:1,c);
   if(i%15===6&&h>=lift-2){R(x,yy-3,2,4,'#4c5a5b');R(x,yy-3,2,1,'#f0ca92')}
  }
 }
 for(const v of q.ports){
  const a=v.line+2*v.inside,mid=(v.low+v.hi)*.5,
   x=v.ax===0?a:mid,y=v.ax===0?mid:a;
  for(let i=3;i<v.hi-v.low-3;i++){
   const a1=(i%8)<4,c=a1?'#f1d4a2':'#45535d';
   if(v.ax===0){R(a-v.inside,v.low+i-1,2,1,c)}
   else R(v.low+i,a-Math.round(riseOn(q,v.low+i,a))-1,1,2,c)
  }
  for(let j=-7;j<=7;j+=14){
   const px=v.ax===0?x-v.inside*8:x+j,py=v.ax===0?y+j:y-v.inside*8;
   dockArrow(px,py,v.ax===0?v.inside:0,v.ax===1?v.inside:0,'#e8d6a9',7)
  }
  const hi=5+v.run*.48,px=v.ax===0?v.line+hi*v.inside:mid,py=v.ax===0?mid:v.line+hi*v.inside;
  dockArrow(px,py-riseOn(q,px,py),v.ax===0?v.inside:0,v.ax===1?v.inside:0,'#ebd5a0',8)
 }
 b=old;return q.art={c,sx,sy}
}
function drawRaisedBridges(){
 for(const q of bridgeBoard){
  if(q.r+8<camera.x||q.l-8>camera.x+viewW||q.b+10<camera.y||q.top-q.height-12>camera.y+viewH)continue;
  const {c,sx,sy}=bridgeArt(q);cx.drawImage(c,sx,sy)
 }
}
function drawBridgeHero(){
 const z=bridgeHeight(p.x,p.y);
 cx.save();if(z)cx.translate(0,-Math.round(z*2)/2);heroDraw();cx.restore()
}

function buildDepths(){
 rebuildRaisedBridges();const far=deepRects=[...craneCutDepths(EAST_DEPTH.slice()),...cutOuterDeck(OUTER_DEEP)];
 for(const q of channels){
  let left=X0;
  for(const a of [...q.bridges].sort((i,j)=>i-j)){
   if(a>left)far.push([left,q.y+14,a,q.y+34]);
   left=Math.max(left,a+52);
  }
  if(left<EAST_EDGE)far.push([left,q.y+14,EAST_EDGE,q.y+34]);
 }
}
function deepAt(x,y,r=0){
 for(const [l,t,w,h] of deepRects)if(x+r>l&&x-r<w&&y+r>t&&y-r<h)return true;
 return false
}
function depthHit(x,y,r){return !areaScene&&(deepAt(x,y,r)||y>743&&x<570&&domainEnabled()&&SCENE_FOOT_DEEP.some(q=>SCENE_DEPTH(q,x,y,r)))}
function shoalAt(x,y){return inRect(x,y,OUTER_SHELF)||x>=SHOAL_L&&x<=SHOAL_R&&y>=SHOAL_TOP&&y<=SHOAL_BOTTOM}
function groundPace(x,y){if(areaScene)return areaPace(x,y);return sameVaultDeck(x,y)?1:sceneWater(x,y)?.76:!flooded(x,y)?1:shoalAt(x,y)?.77:.61}
function clearDepthLine(a,b,r){
 if(areaScene)return true;
 const dx=b.x-a.x,dy=b.y-a.y;
 for(const [x,y,w,h] of (Math.max(a.y,b.y)>745&&domainEnabled()?deepRects.concat(SCENE_FOOT_DEEP):deepRects)){
  const l=x-r,f=y-r,u=w+r,v=h+r;
  if(Math.max(a.x,b.x)<=l||Math.min(a.x,b.x)>=u||Math.max(a.y,b.y)<=f||Math.min(a.y,b.y)>=v)continue;
  const ax=dx?(l-a.x)/dx:-Infinity,bx=dx?(u-a.x)/dx:Infinity,ay=dy?(f-a.y)/dy:-Infinity,by=dy?(v-a.y)/dy:Infinity;
  if(Math.max(0,Math.min(ax,bx),Math.min(ay,by))<Math.min(1,Math.max(ax,bx),Math.max(ay,by)))return false;
 }
 return true
}
const EAST_PORT_ORDERS=[[3,2,0,1],[0,3,1,2],[0,1,3,2]];
const EAST_STATIONS=[
 {x:1063,y:150,kind:'charge',label:'潮压雷补给'},
 {x:1090,y:512,kind:'heal',label:'急救补给'},OUTER_HEAL
];
const CHARGE_MAX=3,CHARGE_TIME=1.15,CHARGE_RADIUS=52;
let chargeStock=2,chargePad=null,eastStock=[],eastSeen=false,basinAlert=false;
const SALVAGE={x:1080,y:451,r:30,seconds:16};
let salvage=null;
function openSalvage(){
 if(salvage||pressure||trial||w!==2||mode!=='play')return;
 salvage={left:SALVAGE.seconds,state:'open'};
 Sound.cue('pick');
}
function salvageNear(){
 return p.hp>0&&dist(p,SALVAGE)<=SALVAGE.r&&sight(p,SALVAGE,1);
}
function tickSalvage(dt){
 if(salvage?.state!=='open')return;
 salvage.left=Math.max(0,salvage.left-dt);
 if(salvage.left===0)salvage.state='expired';
}
function claimSalvage(kind){
 if(mode!=='play'||trial||salvage?.state!=='open'||salvage.left<=0||!salvageNear())return false;
 let count=Math.min(2,CHARGE_MAX-chargeStock);
 if(kind==='charge'&&count<=0)return false;
 salvage.state='claimed';
 salvage.choice=kind;
 if(kind==='ammo'){
  ammo[1]+=8;ammo[2]+=4;ammo[3]+=4;ammo[6]=Math.min(9,ammo[6]+2);
  note('沉箱已回收 · 武器弹药补给',1.8);
 }else{
  chargeStock+=count;note('沉箱已回收 · 潮压雷 +'+count,1.8);
 }
 Sound.cue('up');ring(SALVAGE.x,SALVAGE.y,GOLD,19,.4);
 syncSalvage();
 return true;
}
function syncSalvage(){
 const active=mode==='play'&&salvage?.state==='open'&&p.hp>0;
 $('dockClaim').hidden=!active;
 if(!active)return;
 const near=salvageNear(),count=Math.min(2,CHARGE_MAX-chargeStock);
 $('dockChoices').hidden=!near;
 $('dockCharges').disabled=count<=0;
 setText($('dockChargeAmount'),count>0?'补 '+count+' 枚':'携带已满');
 setText($('dockClock'),(near?'沉箱 · 二选一':'东船坞 · 可选沉箱 →')+' '+Math.ceil(salvage.left)+' 秒');
}
function drawSalvage(){
 if(salvage?.state!=='open')return;
 const {x,y}=SALVAGE,col='#ffe098',bob=Math.round(Math.sin(t*5)*2);
 E(x,y+2,13,3,'#172939');
 O('#4b5e67',x-12,y-5,x-8,y-12,x+9,y-12,x+12,y-7,x+12,y+1,x-12,y+1);
 R(x-9,y-7,18,6,'#727a62');R(x-10,y-7,2,7,col);R(x+8,y-7,2,7,col);
 R(x-3,y-5,6,3,'#f7c879');R(x-1,y-4,2,2,'#573d30');
 O(col,x-3,y-21+bob,x,y-25+bob,x+4,y-21+bob,x,y-17+bob);
}
function resetEastGear(){
 salvage=null;resetCrane();
 chargeStock=2;chargePad=null;eastStock=EAST_STATIONS.map(q=>({...q,used:false}));eastSeen=basinAlert=outerSeen=false
}
function deployCharge(){
 if(mode!=='play'||p.hp<=0)return;
 if(chargePad){note('已有潮压雷，等它释放',.75);return}
 if(chargeStock<=0){note('潮压雷用完了 · 船坞北岸有补给',1.1);return}
 if(isBlock(p.x,p.y,7)||deepAt(p.x,p.y)){note('这里放不了潮压雷，往安全落脚处挪一点',.85);return}
 meritUse('charge');chargeStock--;chargePad={x:p.x,y:p.y,t:CHARGE_TIME,age:0,surge:false};Sound.cue('pick');
 note('放置潮压雷 · 只伤异变生物',.9)
}
function tickCharge(dt){
 const q=chargePad;if(!q)return;
 q.age+=dt;q.t-=dt;
 if(!q.surge&&q.age>=.34&&gstate===2&&flooded(q.x,q.y)){
  q.surge=true;q.t=Math.min(q.t,.22);Sound.cue('alert')
 }
 if(q.t>0)return;
 chargePad=null;
 Sound.cue('flaskPop');
 addShake(3.8,.22);
 const twin=modCount('chargeTwin'),rad=CHARGE_RADIUS+(twin?16:0);
 fx.push({type:'pressureBurst',x:q.x,y:q.y,t:.42,max:.42,surge:q.surge});
 puff(q.x,q.y-1,q.surge?'#a8f7ed':'#f9d597',12);
 for(const m of foes){
  if(m.hp<=0||!domainEngaged(m)||dist(m,q)>rad||!sight(q,m,2))continue;
  hurt(m,(m.boss?6:q.surge?7:5)*(1+twin*.35),'charge');
  if(m.hp>0&&q.surge){const a=currentAt(q.x,q.y);if(a)pushEnemy(m,a.fx,a.fy,19)}
 }
 for(const c of canisters)if(c.hp>0&&dist(c,q)<=rad+10)hitCanister(c,9);
 if(twin>0){
  setTimeout(()=>{
   if(mode!=='play')return;
   fx.push({type:'pressureBurst',x:q.x,y:q.y,t:.38,max:.38,surge:true});
   addShake(2.8,.16);Sound.cue('flaskPop');
   for(const m of foes){if(m.hp<=0||!domainEngaged(m)||dist(m,q)>rad+10)continue;hurt(m,m.boss?4:5,'charge')}
  },260);
 }
}
function eastPickups(){
 if(trial)return;
 if(!eastSeen&&p.x>=EAST_EDGE){eastSeen=true;note('沉鲸船坞 · 向东可走北架桥或南潮沟',2.45)}
 if(!outerSeen&&p.x>=OUTER_EDGE+11){outerSeen=true;note('外港防波堤 · 北架桥防泄洪，南潮沟较低',2.45)}
 if(p.x>=EAST_EDGE&&gstate===1){
  if(!basinAlert&&flooded(p.x,p.y)){basinAlert=true;note('船坞浅滩将向南泄洪 · 上岸或走木栈道',1.33)}
 }else basinAlert=false;
 for(const box of eastStock){
  if(box.used||dist(p,box)>19||!sight(p,box,1))continue;
  if(box.kind==='charge'&&chargeStock<CHARGE_MAX){
   box.used=true;chargeStock++;note('补给 · 潮压雷 +1',1.4);Sound.cue('up')
  }else if(box.kind==='heal'&&p.hp<100){
   const hp=p.hp;box.used=true;p.hp=Math.min(100,p.hp+24);
   note('补给 · 生命 +'+(p.hp-hp),1.4);Sound.cue('up')
  }
 }
}
function dockPier(x,y,w,h){
 R(x+3,y+3,w+3,h+3,'#203847');R(x,y,w,h,'#282f3e');R(x+2,y+2,w-4,h-4,'#806e58');
 const long=h>w,n=long?h:w;
 for(let z=3;z<n-2;z+=8){
  if(long){R(x+3,y+z,w-6,5,z%3?'#a08766':'#8f795e');R(x+3,y+z,w-6,1,'#baa27a');R(x+4,y+z+3,8+z%9,1,'#786750')}
  else{R(x+z,y+3,5,h-6,z%3?'#a08766':'#967e61');R(x+z,y+3,1,h-6,'#bd9c72')}
 }
 for(const n of [4,(long?w:h)-6]){
  if(long)R(x+n,y+2,2,h-4,'#c7b18a');else R(x+2,y+n,w-4,2,'#c7b18a')
 }
 for(let i=8;i<(long?h:w)-6;i+=26){
  const px=long?x+2:x+i,py=long?y+i:y+2;
  R(px,py,4,6,'#454959');R(px,py,4,2,'#c5a67c');
  if(long){R(px+w-8,py,4,6,'#454959');R(px+w-8,py,4,2,'#c5a67c')}
  else{R(px,py+h-8,4,6,'#454959');R(px,py+h-8,4,2,'#c5a67c')}
 }
}
function dockArrow(x,y,dx,dy,c,size=9){
 const ux=dy,uy=-dx;
 path(c,1.7,[x-ux*size/2,y-uy*size/2,x+dx*size/2,y+dy*size/2,x+ux*size/2,y+uy*size/2])
}
function dockLabel(color,x,y,str,size){
 b.save();b.font='bold '+size+'px "Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif';
 b.fillStyle=color;b.textBaseline='middle';b.fillText(str,x,y);b.restore()
}
function eastDeckInk(){
 // Distinct warm-rust industrial drydock palette (stark contrast vs West Pump's cold teal!)
 R(EAST_EDGE,37,OUTER_EDGE-EAST_EDGE+1,521,'#3a2e34');
 for(let y=43;y<552;y+=13)for(let x=940+(y%3)*3;x<OUTER_EDGE-7;x+=18){
  const u=hash(x,y);
  R(x,y,17,12,u<.27?'#4c3b3d':u<.57?'#574342':'#443539');
  R(x+1,y+1,15,1,'#7a5b52');if(u<.24)R(x+5,y+7,5,1,'#34262b');
 }
 // Rust-orange industrial border stripe marking East Drydock entry
 for(let y=44;y<548;y+=14)R(EAST_EDGE+2,y,3,8,y%28===16?'#d98b52':'#6a483c');
 for(const [l,t,r,d] of BASIN)R(l,t,r-l,d-t,'#254852');
 // Submerged whale-hull keel rib silhouettes in drydock basin
 for(let y=220;y<=400;y+=24){
  R(1058,y,40,3,'#1b3540');R(1062,y-2,32,2,'#3c5e64');
 }
 for(let y=169;y<448;y++){
  const row=BASIN.find(q=>y>=q[1]&&y<q[3]);if(!row)continue;
  // Irregular edge drawn from the real current mask. No invisible shore hazards.
  const [,top,,bot]=row;
  for(let k=0;k<4;k++){
   const [l,,r]=row;
   const strong=k===0?'#a2a991':k===1?'#748e7e':k===2?'#476e6e':'#2f565f';
   if(l>EAST_EDGE)R(l+k,y,1,1,strong);R(r-1-k,y,1,1,strong);
   if(y-top===k||bot-1-y===k){
    for(const x of [l,r-1])for(let j=0;j<r-l;j+=9){
     const n=x===l?j:-j-6,u=x+n;
     if(u>=l&&u+5<r&&!basinAt(u+2,y-top===k?top-1:bot))R(u,y,6,1,strong)
    }
   }
  }
 }
 // Underwater cobbles, keel shadows and silt ribs are static; moving ripples are drawn separately.
 for(let i=0;i<220;i++){
  const x=938+(hash(101,i)*249|0),y=169+(hash(149,i)*279|0),n=3+(i%5);
  if(!basinAt(x,y)||!basinAt(x+n,y))continue;
  R(x,y,n,1,i%4===0?'#577774':i%3===0?'#335961':'#2b5259');
  if(i%9===0&&basinAt(x,y+2))R(x+1,y+2,4,1,'#24424d')
 }
 E(1010,294,33,18,'#203d47');E(1146,330,31,16,'#203d47');
 // Floor bolts are the real hull gap, not a painted bridge. They lie inside the tide cross-section.
 for(let y=245;y<=405;y+=27){
  dockArrow(1078,y,0,1,'#6b9c93',13);
  R(1060,y-4,2,7,'#8ca998');R(1095,y-4,2,7,'#8ca998')
 }
 // Signboards read as part of the dock; no scrolling overlay on combat.
 R(996,69,174,27,'#273945');R(997,70,172,1,'#a48260');R(997,93,172,2,'#5c6c5f');
 dockLabel('#ecd5a3',1010,82,'沉 鲸 船 坞',15);dockLabel('#9cc4af',1122,83,'07-E',10);
 dockLabel('#bce0c6',1032,202,'白标浅滩',11);dockArrow(1080,203,0,1,'#a4cabb',11);
 dockLabel('#e8cd9f',1147,157,'走栈道',11);dockLabel('#efd8a7',1147,443,'走栈道',11);
 dockLabel('#a0b9a7',1056,452,'浅滩出口',10);dockLabel('#9bbdaf',1036,525,'南岸补给',10);
 for(const [x,y,d] of [[956,127,6],[1006,156,5],[1166,183,5],[945,243,6],[1178,284,4],[945,452,5],[1184,482,6],[1187,505,5],[1038,504,4]]){
  for(let i=0;i<d;i++){
   const u=x+i*3-6,h=5+(hash(x,i)*10|0),bend=i%2?3:-3;
   path('#263f49',2,[u,y,u,y-h/2,u+bend,y-h]);
   path(i%2?'#76947b':'#5e8374',1,[u,y-1,u,y-h/2,u+bend,y-h]);
   if(i%3===0)R(u+bend-1,y-h,3,2,'#9a9d72')
  }
 }
}
function wreckTop(x,y,w,h,i){
 const a=x,w1=x+w,y0=y-5,e=y+h+7;
 const bow=i===17, reef=i!==16&&!bow;
 if(reef){
  const v=y+h-3;
  O('#304751',x,y+4,x+9,y+1,x+17,y+4,x+28,y-3,x+w-7,y-1,x+w,y+10,x+w-5,v-1,x+w-15,v+2,x+w-23,v-1,x+12,v+1,x,v-4);
  P('#4d706b',x+4,y+7,x+14,y+4,x+18,y+7,x+31,y,x+w-9,y+2,x+w-4,y+9,x+w-8,v-9,x+15,v-5,x+6,v-11);
  for(let j=0;j<Math.floor(w/8);j++){
   const u=x+4+j*8,v=y+5+(hash(i,j)*16|0),z=8+(hash(j,i)*11|0);
   O(j%3===0?'#617b6c':'#71907a',u-4,v+5,u-4,v-3,u-1,v-z,u+3,v-z-3,u+5,v-5,u+5,v+3);
   R(u-1,v-z+2,2,5,j%3===0?'#a3a889':'#a1b08c');R(u-1,v+1,4,2,'#436967');
   if(j%3===0){path('#8b787e',1,[u+3,v,u+5,v-7,u+9,v-12]);R(u+9,v-13,2,2,'#bf9287')}
  }
  return
 }
 // Both split sections have the same cream rubbing strake and rusty keel. The openings are traversable.
 const v=bow?[a,y0+13,a+13,y0+5,w1-28,y0+3,w1-9,y0+10,w1-1,y0+20,w1-9,y0+33,w1-25,y0+43,a+11,y0+43,a+3,y0+38,a+7,y0+28,a,y0+25]
 :[a+2,y0+12,a+14,y0+3,w1-10,y0+2,w1-3,y0+8,w1-10,y0+17,w1,y0+23,w1-9,y0+30,w1-3,y0+36,w1-13,y0+43,a+13,y0+42,a,y0+31];
 const side=v.map((u,j)=>j%2?u+9:u);
 O('#403e4e',...side);O('#725f60',...v);
 if(bow){
  P('#b99176',a+4,y0+15,a+15,y0+8,w1-31,y0+7,w1-12,y0+13,w1-6,y0+20,w1-24,y0+30,a+11,y0+30);
  path('#f0d6a4',2,[a+12,y0+8,w1-29,y0+7,w1-12,y0+13,w1-6,y0+20,w1-12,y0+30,w1-26,y0+39,a+9,y0+39]);
  O('#617d77',a+27,y0+14,a+37,y0+11,w1-24,y0+13,w1-16,y0+20,w1-25,y0+26,a+30,y0+24);
  R(w1-35,y0+14,12,2,'#b4ada7');R(w1-29,y0+12,2,13,'#8f8e8a');
  E(a+25,y0+25,6,4,'#273e4a');E(a+24,y0+24,4,2,'#8ba6a0')
 }else{
  P('#b78e74',a+5,y0+15,a+17,y0+7,w1-12,y0+6,w1-16,y0+18,w1-8,y0+24,w1-16,y0+29,w1-8,y0+35,w1-17,y0+39,a+15,y0+37,a+4,y0+29);
  path('#efd39b',2,[a+6,y0+14,a+17,y0+8,w1-14,y0+6]);
  path('#eed1a1',2,[a+5,y0+29,a+17,y0+37,w1-18,y0+38]);
  panel(a+17,y0+9,36,17,'#678681','#435966',7);
  R(a+20,y0+14,29,7,'#354d59');for(let j=0;j<4;j++)R(a+21+j*7,y0+15,5,4,'#99b8a7');
  path('#535166',2,[a+29,y0+12,a+33,y0+2,a+45,y0+2]);R(a+42,y0+2,4,2,'#ebbc8b');
  O('#43535d',w1-28,y0+13,w1-18,y0+16,w1-22,y0+21,w1-13,y0+24,w1-22,y0+27,w1-17,y0+35,w1-30,y0+33);
 }
 for(let k=0;k<5;k++){
  const u=a+17+k*(bow?7:11),yy=y0+39+(k%3);
  R(u,yy+2,4,5,'#514a57');R(u+1,yy+2,2,2,'#b4967b');
 }
}
function paintDepths(){
 for(const [x,y,r,d] of deepRects){
  const w=r-x,h=d-y;
  if(w<1||h<1)continue;
  R(x,y,w,h,'#142f47');R(x+1,y+3,w-2,h-6,'#183b53');
  R(x+1,y+h-3,w-2,2,'#25556a');
  for(let i=4;i<w-3;i+=16){
   R(x+i,y+1,8,1,'#60938e');R(x+i+3,y+h-2,8,1,'#518782');
   if(i+10<w){
    const py=y+6+(hash(x,i)*(h-10)|0);
    R(x+i,py,5+i%5,1,'#2e5369');R(x+i+2,py+2,3,1,'#224958');
   }
  }
  if(x>=EAST_EDGE){
   R(x+1,y+2,1,h-4,'#69a29a');R(r-2,y+2,1,h-4,'#5f958f');
   if(w>42)dockLabel('#82afa6',x+9,y+h/2,'深水',10)
  }else if(w>108){
   for(let u=x+47;u<r-32;u+=110){
    const v=y+10;dockArrow(u,v,0,1,'#527e90',10);
    R(u-2,v+3,4,1,'#527e90')
   }
  }
 }
 for(const a of channels)for(const x of a.bridges){
  dockArrow(x+26,a.y-14,0,1,'#eed7a4',11);
  dockArrow(x+26,a.y+63,0,-1,'#eed7a4',11)
 }
}
function paintEastBox(q){
 const {x,y}=q,active=!q.used,c=q.kind==='heal'?'#a9e6d4':'#f4d397';
 E(x,y+1,10,3,'#263b50');O('#335063',x-9,y-5,x-5,y-10,x+6,y-10,x+9,y-6,x+9,y-1,x-9,y-1);
 R(x-7,y-7,14,5,active?'#68877f':'#466772');R(x-3,y-7,6,1,active?c:'#637781');
 if(!active)return;
 if(q.kind==='heal'){R(x-1,y-20,2,8,c);R(x-4,y-17,8,2,c)}
 else{star(x,y-16,c,3);R(x-1,y-18,2,5,WHT)}
}
function drawChargePad(q){
 const progress=bound(1-q.t/CHARGE_TIME,0,1),c=q.surge?'#a5fff1':'#ffd994';
 cx.save();cx.strokeStyle=c;cx.fillStyle=q.surge?'#6beed032':'#ffc27525';cx.lineWidth=1.35;
 cx.beginPath();cx.arc(q.x,q.y,CHARGE_RADIUS,0,TA);cx.fill();
 cx.setLineDash([5,4]);cx.stroke();cx.setLineDash([]);cx.beginPath();cx.arc(q.x,q.y,CHARGE_RADIUS,-PI*.5,-PI*.5+TA*progress);cx.stroke();
 E(q.x,q.y,10,4,'#213e4b');
 O('#846e91',q.x-8,q.y-3,q.x-5,q.y-8,q.x+5,q.y-8,q.x+8,q.y-3,q.x+5,q.y+2,q.x-5,q.y+2);
 E(q.x,q.y-4,4,3,'#1f4457');R(q.x-2,q.y-5,4,3,c);R(q.x-1,q.y-5,1,1,WHT);
 cx.fillStyle=c;cx.font='bold 10px system-ui';cx.textAlign='center';cx.fillText(Math.ceil(q.t*10)/10+'秒',q.x,q.y-13);
 cx.restore()
}
function drawPressureBurst(q){
 const u=1-q.t/q.max,k=Math.min(1,q.t*8),r=9+(CHARGE_RADIUS-9)*u;
 cx.save();cx.globalAlpha=k;cx.lineWidth=2;cx.strokeStyle=q.surge?'#d3fff3':'#ffe6b0';
 cx.beginPath();cx.arc(q.x,q.y,r,0,TA);cx.stroke();cx.lineWidth=.9;cx.beginPath();cx.arc(q.x,q.y,Math.max(2,r-7),0,TA);cx.stroke();
 for(let j=0;j<8;j++){
  const a=j*TA/8+.16,x=q.x+Math.cos(a)*r,y=q.y+Math.sin(a)*r;
  star(x,y,q.surge?'#c6fff9':'#ffe7ba',1)
 }
 cx.restore()
}
function refreshChargeHud(){
 const e=$('chargeBtn');e.disabled=mode!=='play'||p.hp<=0;
 e.dataset.armed=chargePad?'1':'0';
 setText($('chargeCount'),chargePad?'待响':'×'+chargeStock);
 e.setAttribute('aria-label',chargePad?'潮压雷倒计时':'放潮压雷，剩余 '+chargeStock+' 枚，键盘 G')
}

const hash=(a,c)=>{let x=Math.sin(a*19.989+c*71.73)*43758.545;return x-Math.floor(x)};
const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
function panel(x,y,w,h,top,side,depth=7){R(x+3,y+4,w,h+depth,'#142936');R(x,y,w,h+depth,'#192c3b');R(x+1,y+1,w-2,h-1,top);R(x+1,y+h,w-2,depth-1,side);R(x+2,y+2,w-4,1,'#6a9b98');R(x+2,y+3,1,h-4,'#5a8483')}
function label(c,x,y,s,px=9){b.save();b.font='bold '+px+'px monospace';b.fillStyle=c;b.textBaseline='middle';b.fillText(s,x,y);b.restore()}
function screw(x,y){R(x,y,2,2,'#1f3441');R(x,y,1,1,'#8bb2a4')}
function hazard(x,y,w){R(x,y,w,5,'#3b4147');for(let i=0;i<w-5;i+=9)P('#dbb775',x+i,y+4,x+i+3,y,x+i+7,y,x+i+4,y+4)}
function grate(x,y,w,h){R(x,y,w,h,'#243b48');R(x+1,y+1,w-2,h-2,'#425e66');for(let i=0;i<w-4;i+=4)R(x+2+i,y+2,2,h-4,'#1f3442')}
function pumpTop(x,y,w,h,style){let col=['#526777','#4c7378','#537782','#686878','#5f7478'][style||0];panel(x,y-11,w,h,col,'#34555f',11);for(let s of [[3,3],[w-5,3],[3,h-5],[w-5,h-5]])screw(x+s[0],y-11+s[1]);let cy=y-11+Math.floor(h*.5),cx=x+18;
 E(cx,cy,12,10,'#263d4b');E(cx,cy-1,10,8,'#78918d');E(cx,cy-1,8,6,'#233e50');for(let i=0;i<5;i++){let a=i*1.256;P('#719395',cx,cy-1,cx+8*Math.cos(a),cy-1+6*Math.sin(a),cx+5*Math.cos(a+.8),cy-1+4*Math.sin(a+.8));}E(cx,cy-1,2,2,'#b3be9e');
 if(w>54){grate(x+38,y-6,w-43,10);R(x+40,y+8,11,3,'#243c45');R(x+41,y+9,6,1,'#a6e3c0');hazard(x+36,y+h-15,w-42)}
 for(let i=3;i<w-5;i+=8)R(x+i,y+h-7,3,5,'#293e4b');R(x+4,y+h-10,w-8,2,'#839b89');
 let ix=x+18,iy=y-11+Math.floor(h/2);
 if(style===1||style===3){let g=style===1?'#7ee1cd':'#f5bc80';R(x+5,y-9,25,h-4,'#263b4e');R(x+7,y-7,21,h-8,'#385464');R(x+9,y-5,17,h-12,'#183e50');R(x+10,y+2,15,h-19,'#427e83');for(let j=0;j<3;j++)R(x+11+j*3,y+2+j*2,4,2,g);R(x+7,y-7,3,h-7,'#89978d');R(x+24,y-6,2,h-7,'#708d8b');R(x+6,y+h-16,22,4,'#a98a70');R(x+7,y+h-16,20,1,'#ded2a1');R(x+5,y-8,24,3,'#c8a47f');R(x+6,y-9,20,1,'#f0d1a1');}
 if(style===0||style===2||style===4){let metal=['#456672','#a98d79','#b39a76'][style===0?0:style===2?1:2];E(ix,iy,13,10,'#2b3948');E(ix,iy-1,12,9,metal);E(ix,iy-2,10,7,'#293b52');for(let j=0;j<5;j++){let a=.28+j*TA/5;P(style===2?'#c3ad83':'#82a5a1',ix,iy-2,ix+9*Math.cos(a),iy-2+6*Math.sin(a),ix+5*Math.cos(a+.73),iy-2+5*Math.sin(a+.73))}E(ix,iy-2,3,2,'#d4bc8e');R(ix-1,iy-3,2,1,'#fff1bf')}
 if(w>53){let q=x+w-11;R(q-3,y-7,8,8,'#263a48');E(q,y-4,2,2,style===0?'#ffc47d':'#8adaca');R(q-1,y-5,2,1,WHT);R(x+36,y+5,5,3,'#d6a16d');}
 for(let j=0;j<4;j++){let x1=x+5+Math.floor(hash(w,j)*(w-14));R(x1,y+h-8,2,4,'#9b7464');}
 }
const siteCanopies=new Map();
function setPatrolArchitecture(value){
 const on=blocks.length>SITE_START;
 if(on===value)return;
 blocks.splice(SITE_START);
 if(value)blocks.push(...SITE_COVER.map(q=>q.rect.slice()));
 flows.clear();flow=null;navT=0;prime()
}
function siteWetSign(str,x,y,c){
 const W=str.length*9+15;
 R(x,y,W,13,'#29434d');R(x,y+12,W,1,'#829386');R(x+3,y+4,2,5,c);
 dockLabel(c,x+8,y+7,str,9);
}
function siteMarkLane(x,y,X,Y,c,step=16){
 const d=Math.hypot(X-x,Y-y),dx=(X-x)/d,dy=(Y-y)/d;
 for(let u=5;u<d-4;u+=step){
  const px=x+u*dx,py=y+u*dy,dash=4;
  worksLine(c,1,px,py,px+dx*dash,py+dy*dash)
 }
}
function siteGround(){
 if(blocks.length<=SITE_START)return;
 for(const a of SITE_SHELTERS){
  const {x,y,w,h,id}=a,warm=id==='loading';
  R(x,y,w,h,warm?'#586465':'#52686c');R(x+1,y+1,w-2,h-2,warm?'#776b61':'#5e7477');
  for(let k=0,t=y+4;t<y+h-2;t+=6,k++){
   R(x+2,t,w-4,4,k%2?(warm?'#695f59':'#526970'):(warm?'#75685f':'#576f72'));
   if(!warm)for(let p=x+6+(k%2*7);p<x+w-6;p+=13)R(p,t+2,2,1,'#698088')
  }
  // Working entrances have no collision barriers across the walkable mouth.
  siteMarkLane(x-14,y+h-9,x+w+13,y+h-9,warm?'#bda786':'#a1ab8a');
  siteMarkLane(x-11,y+10,x+w+11,y+10,warm?'#a9947e':'#9dad9c');
  for(const U of [x-6,x+w+6]){
   dockArrow(U,y+13,U<x?1:-1,0,warm?'#f0cb9b':'#d6d8a6',8);
   dockArrow(U,y+h-10,U<x?1:-1,0,warm?'#f0cb9b':'#d6d8a6',8);
  }
  if(warm){
   siteWetSign('北岸卸货棚',x+44,y+h+2,'#efd7a7');
   for(let k=0;k<5;k++)R(x+61+k*5,y+h-19,2,8,'#a68a73')
  }else siteWetSign('泵站检修外廊',x+11,y-18,'#dbe1ae');
 }
 // The service pad is dry stone. It joins the existing paths around the light and the
 // white-post tidal cut, without making new dry islands inside the flood.
 const x=1449,y=291,w=54,h=46;
 R(x,y,w,h,'#586b6b');
 for(let j=0;j<4;j++)for(let k=0;k<5;k++){
  R(x+2+k*10,y+2+j*10,9,9,(j+k)%3?'#667974':'#606f6c');R(x+2+k*10,y+2+j*10,8,1,'#7a887a')
 }
 siteMarkLane(1444,292,1444,332,'#b6b291',10);siteMarkLane(1509,293,1509,333,'#b6b291',10);
 siteWetSign('灯塔维护台',1444,321,'#ddd5a9');
 dockArrow(1515,331,0,1,'#aeb49c',10);
 for(const [a,c,str,dir] of [[1391,145,'干岸',1],[1478,398,'潮沟',1],[1367,408,'灯塔',-1]]){
  siteWetSign(str,a,c,str==='潮沟'?'#aecabe':'#ded2aa');dockArrow(a+33,c+7,0,dir,'#b3bcaa',7)
 }
}
function siteArt(x,y,w,h,obj){
 const X=x+w,Y=y+h,i=obj.kind;
 if(i==='column'){
  // The base exactly follows the solid collision footprint.
  R(x,y,w,h,'#293f4c');R(x+1,y+1,w-2,h-2,'#a28e6e');R(x+1,Y-3,w-2,2,'#756956');
  R(x+2,y-17,8,25,'#526e72');R(x+2,y-17,2,25,'#9eb7ad');R(X-4,y-17,2,25,'#324957');
  R(x,y-17,w,4,'#d3b082');R(x+1,y-19,w-2,2,'#dec4a3');R(x+1,Y-5,w-2,2,'#d2b78d');
  for(let k=0;k<3;k++)R(x+3+k*3,y-6,2,2,'#283c48');
  return
 }
 if(i==='cargo'){
  const green=obj.key==='cargo-out',wall=green?'#586f6c':'#76625b',light=green?'#8da69a':'#b38972';
  R(x,y,w,h,'#273b47');R(x+1,y-12,w-2,h+11,wall);
  R(x+1,y-14,w-2,3,'#b7a385');R(x+2,y-11,w-4,h-1,light);
  R(x+3,y-10,w-6,h-5,wall);
  for(let k=0,u=x+3;u<X-1;k++,u+=4){
   R(u,y-10,1,h+7,k%3?'#9b8f7c':'#c2a282');R(u+1,y-10,1,h+7,'#42545b');
  }
  R(x+1,Y-13,w-2,2,'#c7b18d');R(X-7,Y-9,3,4,'#223a48');
  R(x+1,Y-4,w-2,3,green?'#7b8c79':'#a98771');R(x+2,Y-2,w-4,1,'#dcc299');
  return
 }
 R(x,y,w,h,'#243b48');R(x+1,y-10,w-2,h+9,'#7b8880');R(x+4,y-9,w-8,h+6,'#969f8e');
 for(let v=y-3;v<Y-2;v+=4)R(x+2,v,w-4,1,'#596f70');
 // Service house facade and a high, distinctive copper pitched roof.
 P('#253e4e',x,y-8,x+w*.5,y-24,X,y-8,X,y-6,x,y-6);
 P('#9e8b70',x+1,y-8,x+w*.5,y-22,X-1,y-8,X-2,y-7,x+2,y-7);
 P('#c3ad84',x+2,y-8,x+w*.5,y-22,x+w*.5+2,y-20,x+10,y-8);
 for(let u=x+6;u<X-5;u+=5)R(u,y-10,1,2,'#786b61');
 R(x+6,y-3,8,7,'#405b66');R(x+7,y-2,6,4,'#94b8b2');R(x+16,y-3,9,7,'#405b66');R(x+17,y-2,7,4,'#90b2a6');
 R(x+7,y+8,8,10,'#304956');R(x+9,y+10,4,6,'#718881');R(x+19,y+9,6,3,'#dcc28c');R(x+18,y+8,8,1,'#536d70');
 R(x,Y-2,w,2,'#4f6a6e');
}
function siteRoof(s){
 if(siteCanopies.has(s.id))return siteCanopies.get(s.id);
 const roof=canvas(s.w+6,s.h+8),old=b;b=roof.getContext('2d');
 const {w,h,tone,body,id}=s,k=id==='gallery'?10:12;
 // Open central skylight keeps the geometry readable even when the roof is visible.
 R(1,2,w+4,k,body);R(1,h-k+2,w+4,k,body);
 R(1,2,w+4,2,tone);R(1,h+1,w+4,2,tone);
 R(1,k+1,w+4,1,'#2e4b55');R(1,h-k+1,w+4,1,'#293f4d');
 for(let x=4;x<w;x+=7){R(x,5,1,k-5,'#93a69b');R(x,h-k+4,1,k-4,'#798986')}
 for(let x=5;x<w;x+=23){
  R(x,2,1,h,tone);R(x+1,2,1,h,'#304f59');
  R(x-1,3,4,2,'#e1c39c');R(x-1,h-1,4,2,'#e3c6a2')
 }
 b=old;siteCanopies.set(s.id,roof);return roof
}
function siteRoofCover(s){
 const within=(o)=>o&&o.hp>0&&o.x>=s.x-5&&o.x<=s.x+s.w+5&&o.y>=s.y-5&&o.y<=s.y+s.h+10;
 return within(p)||foes.some(within)
}
function drawSiteShelters(){
 if(blocks.length<=SITE_START)return;
 for(const s of SITE_SHELTERS){
  if(!worksNear(s.x+s.w*.5,s.y+s.h*.5,s.w*.5+4,s.h*.5+s.roof+5))continue;
  const covered=siteRoofCover(s);
  b.save();b.globalAlpha=covered?.25:.91;
  b.drawImage(siteRoof(s),s.x-3,s.y-s.roof);b.restore()
 }
}

const floor=canvas(MW,MH);
function paintFloor(){
 const old=b;b=floor.getContext('2d');R(0,0,MW,MH,'#122938');
 for(let j=0;j<941;j++){
  const x=hash(13,j)*MW,y=hash(23,j)*PATROL_H;
  R(x,y,2+hash(6,j)*20,1,j%3?'#24424e':'#284d5e');
  if(j%9===0)R(x+2,y-2,6,1,'#4e787c')
 }
 panel(14,29,MW-28,541,'#495f69','#304452',12);
 for(let y=35,row=0;y<559;y+=16,row++){
  for(let x=21+row%2*16;x<MW-39;x+=32){
   const v=hash(x,y);
   R(x,y,31,15,['#435867','#415764','#465e69','#435c67','#465d66'][Math.floor(v*5)]);
   R(x+1,y,29,1,'#526b74');R(x,y+1,1,13,'#4d656f');
   if(v<.24){R(x+4,y+8,6,1,'#506973');R(x+11,y+7,4,1,'#516974')}
   if(v>.88){R(x+16,y+3,3,1,'#354c59');R(x+12,y+4,2,2,'#3b5261')}
  }
 }
 // Steel skirting, conduits and the two recessed drainage channels use the same palette as the machine.
 for(const y of [35,559]){
  R(20,y-4,MW-42,8,'#263848');R(21,y-3,MW-44,3,'#637b7d');R(22,y-2,MW-46,1,'#92a69b');
  for(let x=23;x<MW-22;x+=36){R(x,y-6,5,12,'#213841');R(x,y-6,4,8,'#48666a');R(x,y-5,4,2,'#b0ae94');if(x%72===23)R(x,y,4,2,'#f3b36e')}
  for(let x=60;x<MW-90;x+=130)grate(x,y<300?48:536,44,10)
 }
 for(let x of [20,X1+1]){
  R(x,31,7,527,'#263947');R(x+2,32,3,524,'#54767a');
  for(let y=38;y<558;y+=23){R(x-1,y,9,4,'#243543');R(x,y+1,7,2,'#76908a');screw(x,y)}
 }
 for(let [x,y,h] of [[44,73,67],[211,111,63],[611,74,96],[405,136,84],[40,331,84],[198,249,76],[466,252,62],[719,315,50],[805,245,54],[277,525,129],[500,453,73],[707,521,109]]){
  path('#263949',6,[x,y,x+h,y,x+h+9,y+9]);path('#976d58',3,[x,y-1,x+h,y-1,x+h+9,y+8]);L(x+1,y-1,x+h-1,y-1,'#cb9f73');
  for(let z=x+5;z<x+h;z+=16){R(z,y-2,3,8,'#233a49');R(z,y-2,2,4,'#688686')}
 }
 for(let [x,y,s] of [[70,145,'A-1'],[510,123,'01'],[862,81,'A-2'],[146,326,'C-1'],[824,275,'C-2'],[82,468,'B-1'],[717,479,'B-2'],[468,277,'07']]){
  label('#748581',x,y,s,s==='07'?24:12);
  for(let k=0;k<4;k++)R(x+k*7,y+15,4,1,'#888977')
 }
 for(let [x,y] of [[43,133],[276,90],[387,139],[738,98],[911,132],[53,247],[347,315],[536,242],[535,497],[740,343],[892,515],[84,519],[408,452],[910,292]]){
  for(let j=0;j<6;j++){
   const n=hash(x,j)*12|0,a=x+j*3;
   path('#243e4c',3,[a,y,a-1,y-4,a+2,y-6-n]);path(j%3?'#6d8e79':'#8b8c6a',1,[a,y-1,a-1,y-4,a+2,y-6-n]);
   if(j%2===0)R(a+2,y-6-n,2,2,'#b8ab72')
  }
 }
 b.save();b.beginPath();b.rect(21,140,EAST_EDGE-21,306);b.clip();
 for(const q of channels){
  const y=q.y;
  for(let x=39;x<X1-13;x+=25){R(x,y-6,11,2,'#ab9572');R(x,y+52,11,2,'#ab9572')}
  R(27,y-2,X1-X0+1,53,'#283a48');R(29,y,X1-30,48,'#214e62');R(29,y,X1-30,11,'#1e414e');R(29,y+39,X1-30,7,'#296070');
  R(29,y+46,X1-30,2,'#669595');
  for(let i=0;i<176;i++){
   const x=33+hash(i,y)*(X1-70)|0,v=y+6+(hash(i,812)*32|0);
   path(i%2?'#285767':'#2e606f',1,[x,v,x+6,v,x+10,v-2,x+18+hash(i,112)*8,v-2]);if(i%6===0)R(x+4,v+4,4,1,'#4a878d')
  }
  for(let x=66;x<X1-30;x+=114){
   let v=y+25;L(x,v,x+5,v-2,'#142f40',2);R(x+6,v-1,3,2,'#142f40');P('#142f40',x-1,v,x-4,v-2,x-4,v+2)
  }
 }
 b.restore();eastDeckInk();
 // Distinct deep-sea violet-slate palette for Outer Breakwater Pier (x >= OUTER_EDGE)
 R(OUTER_EDGE,37,MW-OUTER_EDGE-22,521,'#272d44');
 for(let y=43;y<552;y+=15)for(let x=OUTER_EDGE+6+((y>>1)%2)*8;x<MW-32;x+=26){
  const u=hash(x,y);
  R(x,y,25,14,u<.33?'#2f3752':u<.66?'#363e5c':'#2a3149');
  R(x+1,y+1,23,1,'#4d597e');if(u>.76)R(x+6,y+6,7,1,'#1f2538');
 }
 for(let y=44;y<548;y+=14)R(OUTER_EDGE+1,y,3,8,y%28===16?'#b28cf0':'#4b4570');
 outerMarks();outerWayposts();siteGround();paintDepths();
 for(let [x,y] of gates){
  panel(x-9,y-6,19,11,'#395563','#293b47',2);
  for(let i=0;i<4;i++)R(x-6+i*4,y-3,2,5,'#8eb5a3')
 }
 for(const [x,y,w,h] of blocks.slice(0,ORIGINAL_DECK)){R(x+5,y+3,w,h+4,'#344957');hazard(x,y+h+3,w)}
 domainArtMode=domainEnabled();
 if(domainArtMode)domainPaintFloor();
 b=old
}
function water(c,T,gate){
 const old=b;b=c;if(worksQuiet.matches)T=0;
 for(const q of channels){
  let y=q.y;
  if(y+59<camera.y||y-8>camera.y+viewH)continue;
  for(let i=0;i<88;i++){
   const z=(i*97+Math.floor(T*(gate>0?141:11)))%(PUMP_X1-57),x=q.dir>0?34+z:PUMP_X1-24-z;
   if(x<camera.x-20||x>camera.x+viewW+20||x>=EAST_EDGE-14||bridged(x,q))continue;
   const yy=y+7+(hash(y,i)*31|0);
   R(x,yy,gate>0?14:4,1,gate>0?'#c4fff5':'#669399');
   if(gate>0)R(x-7,yy+1,11,2,'#64becb')
  }
  if(gate){
   for(let x=36;x<X1-8;x+=19){
    if(x<camera.x-14||x>camera.x+viewW+14||x>=EAST_EDGE-10||bridged(x,q)||bridged(x+8,q))continue;
    for(let h of [y+1,y+44])R(x,h,10,2,gate>0?'#94fcdb':'#f19857');
    const a=x+4-5*q.dir;
    for(const z of [y+9,y+39])path(gate>0?'#abfff2':((T*7|0)%2?'#ffe584':'#e38b61'),1.4,[a,z-3,a+5*q.dir,z,a,z+3])
   }
  }
 }
 if(camera.x+viewW>=EAST_EDGE-10){
  const time=Math.floor(T*(gate>0?114:gate<0?19:11));
  for(let i=0;i<(gate>0?62:39);i++){
   const x=938+(i*97%250),y=169+((i*67+time)%279);
   const n=gate>0?11:i%3+2;
   if(x<camera.x-10||x>camera.x+viewW+10||y<camera.y-15||y>camera.y+viewH+15||!basinAt(x,y)||!basinAt(x,y+n))continue;
   R(x,y,1,n,gate>0?'#a2e7d6':'#648c85');
   if(gate>0&&basinAt(x+3,y+2)&&basinAt(x+3,y+n))R(x+2,y+2,2,n-2,'#508f8b')
  }
  if(gate){
   const c=gate>0?'#bdf1da':(Math.floor(T*7)%2?'#f8d898':'#d6a282');
   for(const [l,top,r,bot] of BASIN){
    if(bot<camera.y-12||top>camera.y+viewH+12)continue;
    for(let y=top+7;y<bot;y+=12){
     if(l>EAST_EDGE&&l>=camera.x-6&&l<camera.x+viewW+6)R(l+3,y,2,6,c);
     if(r>=camera.x-6&&r<camera.x+viewW+6)R(r-5,y,2,6,c);
    }
   }
   for(const x of [1007,1078,1151])for(let y=238;y<423;y+=28){
    if(x<camera.x-12||x>camera.x+viewW+12||y<camera.y-8||y>camera.y+viewH+8||!basinAt(x,y))continue;
    if(isBlock(x,y,7)||deepAt(x,y,6))continue;
    dockArrow(x,y,0,1,c,10);
   }
  }
 }
 outerMoving(T,gate);
 for(const [x,y] of (camera.x+viewW>=OUTER_EDGE?gates.concat(OUTER_GATES):gates)){let k=(T*3|0)%2?'#ff9979':'#a66463';R(x-8,y-5,3,2,k);R(x+6,y-5,3,2,k)}
 b=old
}

;const sock=[[[[10.84, -20.7], [8.52, -20.5], [10.41, -20.5], [26.15, -23.28]], [[8.81, -25.25], [9.86, -25.0], [10.27, -25.0], [15.07, -24.25]], [[16.34, -30.3], [15.94, -30.0], [16.91, -30.0], [19.74, -29.1]], [[12.3, -31.31], [11.92, -31.0], [10.22, -31.0], [11.88, -30.07]], [[1.0, -21.21], [1.5, -21.0], [1.0, -21.0], [0.75, -20.37]], [[17.82, -30.3], [25.88, -27.0], [25.04, -27.0], [13.64, -22.2]]], [[[20.88, -19.38], [20.36, -19.19], [20.84, -19.19], [19.16, -29.4]], [[22.24, -28.56], [15.18, -28.28], [15.66, -28.28], [16.94, -27.44]], [[21.32, -32.13], [21.28, -31.82], [22.74, -31.82], [24.5, -30.87]], [[4.94, -46.41], [3.92, -45.95], [3.42, -45.95], [3.86, -44.59]], [[0.5, -28.05], [0.5, -27.77], [1.0, -27.77], [0.25, -26.95]], [[16.32, -8.67], [31.16, -7.73], [21.66, -7.73], [19.46, -6.38]]], [[[16.02, -23.27], [16.31, -23.03], [13.18, -23.03], [20.07, -28.5]], [[13.63, -28.71], [13.1, -28.42], [14.16, -28.42], [16.07, -27.55]], [[11.18, -32.67], [8.73, -32.34], [11.23, -32.34], [13.6, -31.35]], [[1.8, -44.55], [0.65, -44.1], [1.3, -44.1], [-0.25, -42.75]], [[0.5, -23.27], [0.25, -23.03], [-0.25, -23.03], [0.0, -22.33]], [[17.7, -27.22], [28.81, -24.2], [23.07, -24.2], [14.28, -19.8]]], [[[-1.88, -21.38], [-2.14, -21.15], [-2.12, -21.15], [18.41, -25.94]], [[14.08, -29.45], [14.56, -29.14], [16.52, -29.14], [18.68, -28.21]], [[12.1, -32.3], [13.6, -31.96], [12.02, -31.96], [17.2, -30.94]], [[10.3, -31.35], [11.48, -31.02], [10.98, -31.02], [14.76, -30.03]], [[2.95, -23.75], [3.06, -23.5], [3.36, -23.5], [3.83, -22.75]], [[17.84, -28.97], [22.16, -25.62], [23.2, -25.62], [15.64, -20.74]]]];
// Characters use registered drawing frames. The game simulates in original world units;
// the player raster has two texels per world unit, keeping the four costumes legible.
const ASSET_CW=144,ASSET_CH=132,AX0=72,AY0=121;
const charTex=new Image();let playHeroAtlas=null,viewW=320,viewH=245;
// The palette/costume retouch is applied once to the registered atlas. Alpha, pivots,
// face positions, socket coordinates and animation cels never move.
const PLAYER_DYES=[
 [[19,22,53],[28,42,89],[40,66,142],[46,101,190],[72,143,225],[117,187,241]],
 [[53,39,80],[78,58,119],[115,87,165],[157,124,201],[197,165,230],[230,202,244]],
 [[35,22,69],[63,34,111],[102,54,163],[147,76,198],[185,113,223],[219,158,238]],
 [[60,29,43],[107,44,47],[165,62,49],[214,98,56],[241,139,76],[252,183,103]]
];
const PLAYER_INKS=[[17,24,48],[38,30,62],[26,21,49],[36,25,38]];
const TAIL_DYES=[
 [[18,34,64],[28,61,105],[39,97,147],[65,142,184],[105,181,211],[157,211,229]],
 [[52,43,82],[83,65,128],[121,100,174],[162,140,205],[203,176,230],[237,220,245]],
 [[49,24,73],[80,39,119],[117,63,156],[157,95,187],[196,135,214],[224,175,231]]
];
// Centres only guide color selection inside existing iris pixels; no enlarged eyes are drawn.
const PLAYER_IRIS=[
 {0:[[69,61,'blue'],[79,61,'blue']],1:[[72,57,'blue']],4:[[66,59,'blue'],[79,59,'blue']]},
 {0:[[65,59,'lilac'],[75,59,'lilac']],1:[[90,53,'lilac']],4:[[66,59,'lilac'],[78,59,'lilac']]},
 {0:[[65,60,'amber'],[77,59,'violet']],1:[[72,55,'amber']],4:[[65,59,'amber'],[79,59,'violet']]},
 {0:[[71,56,'amber']],1:[],4:[[78,56,'amber']]}
];
const PLAYER_IRIS_COL={
 blue:[[23,45,108],[32,88,172],[61,173,224]],
 lilac:[[52,33,100],[104,66,169],[174,123,224]],
 violet:[[67,34,122],[116,68,189],[185,124,237]],
 amber:[[83,43,38],[158,81,33],[236,159,56]]
};
const BOOK_PLANES=[[78,65,100,88],[75,67,105,88],[76,62,106,85],[82,63,101,85],[54,70,90,91]];
function hueDye(r,g,b,id){
 if(id===0)return b-r>=25&&b-g>=11&&g>=19&&r<135;
 if(id===1)return b-g>=11&&b-r>=3&&b-r<92&&r>=47&&g>=26;
 if(id===2)return r-g>=15&&b-g>=24&&b>r-19;
 return r-g>=39&&g-b>=16&&r-b>=77&&g<184&&b<106
}
function isTailTint(id,r,x,y){
 if(id===0)return y>=79&&(r===4?x>=91:x<=([55,50,53,57][r]||53));
 if(id===1)return y>=82&&(r===4?x>=96:r===3?x>=66&&x<=88:x<=55);
 if(id===2)return y>=76&&(r===0||r===4?x>=90:r===3?x>=61&&x<=85:x<=51);
 return false
}
function dyeStops(p,c,id){
 const val=(p[0]+2*p[1]+p[2])*.25,
  cuts=id===3?[46,67,91,118,151,189]:id===1?[55,79,112,145,179,216]:id===2?[45,73,104,139,176,216]:[38,57,81,111,145,191];
 let j=0;while(j<4&&val>=cuts[j+1])j++;
 const u=bound((val-cuts[j])/(cuts[j+1]-cuts[j]),0,1),v=c[j],w=c[j+1];
 return [v[0]+(w[0]-v[0])*u,v[1]+(w[1]-v[1])*u,v[2]+(w[2]-v[2])*u,val]
}
function polishPixel(r,g,b,x,y,id,row,artCol,rim,nearL,layerEdge){
 const lum=(r+g*2+b)*.25;
 let z0=r,z1=g,z2=b;
 const face=y>=42&&y<=67&&x>=52&&x<=103,
  skin=r>=149&&g>=92&&r-g>=12&&g-b>=4&&r-b<=88,
  white=lum>=172&&Math.max(r,g,b)-Math.min(r,g,b)<58;
 const cloth=y>=73&&y<111,shoe=y>=103;
 if(!skin&&hueDye(r,g,b,id)){
  const tail=isTailTint(id,row,x,y),p=tail?TAIL_DYES[id]:PLAYER_DYES[id];
  const l=nearL>=0&&!face?(nearL-lum)*.18:0;
  const [a,c,d]=dyeStops([r+l,g+l,b+l],p,id);
  const agree=face?.55:tail?.96:cloth?.67:.73;
  z0=r+(a-r)*agree;z1=g+(c-g)*agree;z2=b+(d-b)*agree;
  // Tight material breaks: the dark crease separates the trailing hair from the sleeve,
  // while the top edge of a fin or horn remains a hard, readable cluster.
  if(!face&&y>=45&&y<=107&&layerEdge&&lum>67&&lum<192){
   const q=layerEdge>0?(tail?12:7):-(cloth?8:5);
   z0+=q*(id===3?1:.78);z1+=q;z2+=q*(id===3?.56:1.02)
  }
  if(id===1&&y<=48&&lum>112){
   z0+=1;z1+=6;z2+=9;
  }
  if(rim&&lum>103&&!face&&y<107){const q=id===3?8:tail?8:id===1?7:4;z0+=q*.72;z1+=q;z2+=id===3?q*.4:q*1.05}
  if(cloth&&!rim&&lum<117){z0*=.91;z1*=.92;z2*=.965}
 }else if(!skin&&white&&!face){
  // Retain full whites only on the ruffles' upper edges, instead of pale texture everywhere.
  const top=Math.max(1,Math.min(10,(lum-167)*.17)),warm=id===1?.25:id===3?1:.45;
  if(rim){z0+=top*(.5+warm);z1+=top*.65;z2+=top*(1-warm*.7)}
  else if(y>74){z0-=5;z1-=5;z2-=2}
  if(id===1&&y<=48){z0-=5;z1+=1;z2+=8}
  if(id===0&&lum>=207&&y>=88&&y<=105){z0+=4;z1+=6;z2+=6}
 }
 if(!skin&&lum<55&&(!face||y>62)){
  const ink=PLAYER_INKS[id],m=rim?.44:.16;
  z0=r+(ink[0]-r)*m;z1=g+(ink[1]-g)*m;z2=b+(ink[2]-b)*m;
 }
 if(shoe&&!skin&&lum<113&&lum>49&&!rim){z0*=.87;z1*=.91;z2*=.96}
 // Don't add a brand-new ornament: use the existing brass edge and the dark leather of the book.
 if(id===3&&!skin&&row in BOOK_PLANES){
  const [xl,yt,xh,yb]=BOOK_PLANES[row];
  if(x>=xl&&x<=xh&&y>=yt&&y<=yb){
   if(r>=g+12&&g>=b+22&&r-b>=52&&g-b>r-g*.68&&lum>=64&&lum<=195){
    z0+=24;z1+=16;z2+=5
   }else if(lum>25&&lum<93&&r-b>=1&&r-b<50&&Math.abs(r-g)<33){
    z0-=6;z1-=7;z2+=2
   }
  }
 }
 if(artCol===0&&face&&row in PLAYER_IRIS[id]){
  for(const [cx,cy,kind] of PLAYER_IRIS[id][row]){
   if(Math.abs(cx-x)>2.9||Math.abs(cy-y)>2.65||lum<43||lum>208)continue;
   const amber=kind==='amber',hit=amber?r>=g+19&&g>=b+18&&r-b>=64:kind==='blue'?b>=g+12&&b>=r+40:b>=r+9&&b>=g+19;
   if(!hit)continue;
   const p=PLAYER_IRIS_COL[kind],j=lum<91?0:lum<143?1:2,q=p[j];
   z0=r*.32+q[0]*.68;z1=g*.32+q[1]*.68;z2=b*.32+q[2]*.68;break
  }
 }
 return [z0,z1,z2]
}
function prepareHeroAtlas(){
 const w=charTex.width,h=charTex.height,out=canvas(w,h),g=out.getContext('2d',{willReadFrequently:true});
 g.imageSmoothingEnabled=false;g.drawImage(charTex,0,0);
 const edit=g.getImageData(0,0,w,h),v=edit.data,base=new Uint8ClampedArray(v),pitch=w*4;
 for(let Y=0;Y<h;Y++){
  const id=Math.floor(Y/792),row=Math.floor(Y/132)%6,y=Y%132;
  if(id>3)continue;
  for(let X=0,i=Y*pitch;X<w;X++,i+=4){
   if(base[i+3]<36)continue;
   const r=base[i],sg=base[i+1],bl=base[i+2],x=X%144,col=Math.floor(X/144),e=x>1&&x<142&&y>1&&y<130;
   const rim=e&&(base[i-4+3]<35||base[i-pitch+3]<35);
   let mean=-1,layer=0;
   if(e&&hueDye(r,sg,bl,id)){
    const l=(r+2*sg+bl)*.25;let sum=l,n=1;
    const up=i-pitch,dn=i+pitch,L=(j)=>(base[j]+base[j+1]*2+base[j+2])*.25;
    if(base[up+3]>210&&L(up)<l-23&&!hueDye(base[up],base[up+1],base[up+2],id))layer=1;
    else if(base[dn+3]>210&&L(dn)>l+18&&!hueDye(base[dn],base[dn+1],base[dn+2],id))layer=-1;
    for(let j of [i-4,i+4,i-pitch,i+pitch]){
     if(base[j+3]<180||!hueDye(base[j],base[j+1],base[j+2],id))continue;
     const z=(base[j]+base[j+1]*2+base[j+2])*.25;if(Math.abs(z-l)<23){sum+=z;n++}
    }
    mean=sum/n
   }
   const [a,c,d]=polishPixel(r,sg,bl,x,y,id,row,col,rim,mean,layer);
   v[i]=a;v[i+1]=c;v[i+2]=d
  }
 }
 g.putImageData(edit,0,0);playHeroAtlas=out
}

const projColor=['#8fe9ef','#d3c0ff','#ffe285','#ffa85c'];
const angGap=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
// Motion rig: all close-ups and gameplay use the very same registered artwork.
// All coefficients act on local joints. The entire face is a rigid island; no filtering of adjacent poses.
const TURNROW=[1,0,4,0,1,2,3,2];
const ROOTX=[[69,58,76,77,73],[75,77,80,71,72],[71,59,54,70,71],[72,73,69,70,72]];

const GEAR_LOOK=[
 {role:'角色专武',key:'1',accent:'#8fe9ef',tip:0},
 {role:'贴脸击退',key:'2',accent:'#ffd196',tip:17},
 {role:'长线贯穿',key:'3',accent:'#a5ede7',tip:28},
 {role:'群体跳电',key:'4',accent:'#d1b8ff',tip:24},
 {role:'闪避横扫',key:'5',accent:'#d0efb8',tip:22},
 {role:'迎击断招',key:'6',accent:'#f5cc9c',tip:28},
 {role:'投掷封路',key:'7',accent:'#c9b6ff',tip:5}
];
// Grip centers on the existing hand frames; r3 is the rear view, not a duplicated front pose.
const PALM=[
 [[73,83],[71,77],[91,68],[93,74],[73,84]],
 [[86,82],[90,74],[88,69],[93,79],[72,84]],
 [[76,78],[73,73],[78,70],[91,79],[72,79]],
 [[81,75],[80,70],[80,65],[89,65],[71,76]]
];
// Only the old prop protrusions are removed when something else is held. No hands, heads or costume cuts.
const OUTER_PROP=[
 [[84,108,72,89],[80,100,64,82],[100,113,56,72],[98,110,62,78],null],
 [[94,125,76,91],[98,130,56,79],[99,124,49,73],null,null],
 [[85,108,67,82],[85,111,59,78],[91,110,52,74],null,null],
 [[91,106,65,82],[91,107,58,78],[89,105,53,73],[95,106,52,73],null]
];
function altPropPixels(id,row,src){
 const roi=OUTER_PROP[id][row];if(!roi)return src;
 const result=new Uint32Array(src),[l,r,top,bottom]=roi;
 for(let y=top;y<=bottom;y++)for(let x=l;x<=r;x++){
  // Diagonal edge keeps the wrist attachment and any cuff just behind it.
  if(x>=l+(y>bottom-3?2:0))result[y*144+x]=0
 }
 return result
}
function motionForGear(k,obj,t0){
 const vis=obj.visualGear;if(!vis||vis.k!==k)return {angle:k===4?-.38:k===5?-.08:k===6?-.24:0,body:0,hand:0,lit:0,progress:0};
 const e=Math.max(0,t0-vis.at),sm=(a,b)=>ease01(a,b,e),kick=(a,b,c)=>sm(a,b)*(1-sm(b,c));
 let angle=0,body=0,hand=0,lit=0,slide=0;
 if(k===4){
  angle=-.38-.86*sm(0,.07)+2.23*sm(.065,.146)-1.53*sm(.148,.268)+.16*sm(.253,.343);
  body=-1.7*kick(0,.068,.12)+2.35*kick(.077,.139,.269);hand=-.55*kick(.058,.12,.25)+.88*kick(.139,.203,.315)
 }else if(k===5){
  const wind=ADD_GEAR[5].wind;
  const gather=sm(0,.075)*(1-sm(.075,wind)),extend=sm(.078,wind)*(1-sm(.174,.306));
  const settle=kick(.273,.322,.388);
  angle=-.08-.14*gather+.08*extend-.031*settle;
  body=-4.15*gather+9.3*extend-.75*settle;hand=-.82*gather+.68*extend;
  slide=-1.2*gather+7.15*extend-.45*settle;lit=.75*extend
 }else if(k===6){
  angle=-.24-.96*sm(0,.066)+1.64*sm(.063,.114)-.68*sm(.126,.27);
  body=-1.15*kick(0,.04,.10)+2.25*kick(.068,.115,.24);
  hand=-3.4*kick(0,.065,.125)+1.34*kick(.119,.177,.252)+.46*kick(.203,.264,.347)
 }else{
  const c=k===1?.23:k===2?.20:k===3?.18:.14;
  const kickIn=kick(0,.028,c);
  body=-(k===1?2.08:k===2?1.12:k===3?1.5:.8)*kickIn+(k===2?.95:0)*kick(.057,.109,.218);
  hand=-(k===1?1.34:k===2?.23:.62)*kickIn;
  angle=-(k===1?.16:k===2?.047:k===3?.082:.062)*kickIn;
  lit=1-sm(.028,.125)
 }
 return {angle,body,hand,lit,slide,progress:e}
}
function gearMount(id,actor,q,k,aOverride=null){
 // One frame's measured palm is deformed by the same arm weights as the body.
 const g=motionForGear(k,actor,t),lock=gearCommit(actor,k);
 const wind=k===5?.088:k===4?.076:.071;
 const setA=lock===null?actor.yaw:k<4?lock:actor.yaw+angGap(actor.yaw,lock)*ease01(0,wind,g.progress);
 const tip=tapPoint(id,actor,q),a=aOverride??setA;
 if(k===0||!q.v)return {x:tip.x,y:tip.y,a,mx:tip.x,my:tip.y,lit:g.lit,far:Math.sin(a)<-.39};
 const hand=rigPalm(actor,id,q),tr=actor.gripTrack,equip=equipDip(actor,k);
 const linked=tr&&tr.key===hand.key;
 const x=actor.x+hand.x+(linked?tr.ox:0),y=actor.y+hand.y+(linked?tr.oy:0);
 const blend=bound(Math.cos(a)/.35,-1,1),angle=a+(g.angle+equip*.30)*blend;
 const slide=g.slide||0,axis=Math.cos(angle),vert=Math.sin(angle),dist0=GEAR_LOOK[k].tip+slide;
 return {x,y,a:angle,mx:x+dist0*axis,my:y+dist0*vert,lit:g.lit,slide,far:Math.sin(a)<-.39}
}
// World-scale hard pixels: the same gun, tool or bottle appears in hand, in its icon and in flight.
// Each outline uses the pre-existing muzzle/tip length and center of grip.
const ARM_CLOTH=['#7fa8cd','#b8a2d1','#8f71b9','#c78b67'];
const ARM_SHADE=['#394c71','#665980','#55406f','#865042'];
const PALM_SKIN=['#e5b89d','#ead0bd','#deb1a4','#eab58c'];
function signatureArt(id,bright=false,compact=false){
 const gold=bright?'#fff1c0':'#dfb16d';
 if(id===0){
  // 汐鲸 · 高压环鸣炮 (cover-accurate cyan acoustic cannon with glowing ring emitter)
  O('#234c64',-8,-4,-2,-5,6,-5,10,-3,10,3,6,5,-2,5,-8,3);
  P('#5b9cb8',-7,-3,-2,-4,5,-4,9,-2,9,1,4,2,-4,2,-7,1);
  R(-5,1,6,2,'#1e3654');R(-1,-3,2,6,'#54d9f0');R(3,-3,2,6,bright?'#eaffff':'#7eeeff');
  R(7,-3,2,6,bright?'#ffffff':'#9ef8ff');
  if(!compact){R(-3,-4,4,1,'#d4f6ff');R(8,-1,2,2,'#ffffff')}
 }else if(id===1){
  // 星龙 · 极霜晶枪 (elongated crystalline frost lance matching cover art)
  path('#6f72a8',2.2,[-10,1,4,0]);R(-7,0,5,1,'#d8dcff');
  O('#4a86b8',-1,-2,4,-4,7,-6,11,-2,15,0,11,2,7,6,4,4,-1,2);
  P('#9ce4ff',1,-1,5,-3,8,-4,13,0,8,4,5,3,1,1);
  P('#e8fcff',4,-1,8,-2,13,0,8,1,4,1);
  R(6,-1,4,2,bright?'#ffffff':'#d6f8ff');
 }else if(id===2){
  // 星猫 · 星穹星杖 (violet-gold star-tipped magic staff matching cover art)
  path('#4b3478',2.2,[-9,1,3,0]);R(-6,0,5,1,'#b58cf2');
  O('#5d3d94',2,-5,6,-2,10,-1,6,2,2,5,0,1,-2,-1,0,-2);
  P('#c78cff',3,-3,5,-1,8,0,5,1,3,3,1,0);
  star(4,0,bright?'#fff9d0':'#ffe48c',bright?3:2);
  R(3,-1,2,2,'#ffffff');
 }else{
  // 绯语 · 烈焰魔导典 (open glowing golden spellbook wreathed in amber flame)
  O('#6b3828',-7,-4,-3,-6,4,-5,8,-3,8,4,4,6,-3,5,-7,3);
  P('#42241c',-6,-3,-2,-5,3,-4,6,-3,5,3,2,4,-3,3,-6,2);
  P('#f5c97a',-5,2,-2,4,4,5,7,3,7,2,4,5,-4,4,-6,3);
  path(gold,1,[-4,-3,-2,-4,3,-3]);R(-1,-1,3,1,'#ffe496');R(0,-2,1,3,'#ffe496');
  R(5,-4,2,2,bright?'#fff6cc':'#ffae52');R(7,-5,1,1,'#ffdf8a');
 }
}
function gearArt(k,glow=0,actor=hero){
 if(k===0){signatureArt(actor,!!glow);return}
 if(k===1){
  // Bone ring and four radial vanes: the fan reads by its mouth, not its color.
  O('#595168',-7,-4,-1,-5,4,-4,9,-6,13,-8,16,-7,16,-4,18,-3,18,5,14,8,11,7,7,5,2,3,-7,4);
  P('#ac735f',-6,-3,-1,-4,3,-3,8,-4,12,-6,16,-5,16,1,11,4,2,2,-5,2);
  O('#553d55',11,-5,15,-7,17,-4,17,4,14,7,11,5,9,2,9,-2);
  P('#ebbb84',12,-5,15,-6,16,-4,16,3,15,5,13,6,12,4,13,1,13,-2);
  for(let d=-3;d<=3;d+=2){R(12,d,4,1,glow?'#fdf2b7':'#b58078');R(9,Math.round(d*.7),3,1,'#cd9a81')}
  R(-7,-1,6,2,'#414058');R(2,-4,4,1,'#e8b684');
 }else if(k===2){
  // Twin open rail: a cold negative-space slot separates the rails and the transparent cell.
  O('#334654',-8,-3,-4,-5,2,-5,9,-3,13,-4,25,-3,28,-2,28,2,25,3,14,3,9,5,4,6,-6,4);
  P('#719591',-7,-2,-3,-4,1,-4,8,-2,12,-3,24,-3,27,-2,27,-1,13,-1,10,1,3,3,-6,2);
  path('#bdeddd',1,[11,-2,18,-2,24,-2,27,-1]);path('#82acc0',1,[12,2,21,2,26,1]);
  R(14,0,13,1,'#233c59');R(26,0,2,1,glow?'#f7fff0':'#8fe8d9');
  O('#557981',3,1,5,0,10,1,10,4,7,6,3,5);R(5,2,4,2,'#9dc9c5');R(-5,-3,5,1,'#9cae9f');
 }else if(k===3){
  // Stepped twin electrodes, winding and shoulder yoke create a stocky silhouette.
  O('#58486d',-7,-4,-2,-5,1,-4,7,-7,13,-7,16,-4,18,-5,22,-7,24,-6,24,-4,19,-1,19,1,24,4,24,6,22,7,18,5,16,4,13,7,7,7,1,4,-7,4);
  P('#9781a9',0,-3,7,-6,13,-6,15,-4,15,-1,11,1,7,2,3,0,-1,2);
  for(let i=0;i<3;i++){R(6+i*3,-5,1,10,'#594566');R(7+i*3,-5,1,9,'#dba4cc')}
  R(17,-4,2,7,'#56567d');path('#bea3d0',1,[17,-3,22,-6,23,-5]);path('#cdb9ed',1,[18,3,22,6,23,5]);
  if(glow){path('#f0d7ff',1,[22,-4,20,-1,23,0,21,3]);R(22,0,2,1,'#fff2db')}
 }else if(k===4){
  path('#3e3d52',3.2,[-7,1,3,0]);R(-7,0,3,2,'#937c82');
  O('#ae9072',-1,-3,0,-4,3,-4,4,-2,4,4,2,5,0,4);R(0,-2,2,5,'#e0bb83');
  O('#73ab9c',3,-1,7,-3,13,-3,19,-6,22,-6,21,-3,17,1,13,4,8,5,4,4);
  P('#c7e9c8',4,0,8,-2,13,-2,19,-5,21,-5,18,-2,12,1,8,2,5,3);
  path('#3b7880',1,[6,3,10,2,14,1,18,-2]);R(8,-1,3,1,glow?'#f8ffe8':'#d6ead0');
 }else if(k===5){
  // A proper three-tined silhouette; two bindings stop the grip reading as one thin line.
  path('#333851',3.2,[-9,1,-3,0,20,0]);path('#a38370',1.5,[-8,0,20,0]);
  for(const x of [-5,3,12]){R(x,-1,2,2,'#637581');R(x,-1,1,1,'#a3998a')}
  O('#9b9c8d',14,-2,18,-3,20,-6,24,-7,27,-6,26,-4,24,-4,22,-2,26,-2,28,-1,28,1,26,2,22,2,24,4,27,4,27,6,24,7,20,5,18,3,14,2);
  path('#e8ddae',1,[17,-1,20,-3,22,-5,25,-6]);path('#ecdfb5',1,[20,0,24,0,27,0]);path('#d9cba6',1,[19,2,22,5,26,5]);
  R(18,-1,2,2,glow?'#faffec':'#b2d9cd');R(21,-5,1,1,'#fff2ce');
 }else{
  // Glass weight and cap; the cut at the base remains visible during the full throw arc.
  O('#7d729d',-4,-5,-2,-5,-2,-8,3,-8,4,-4,7,-2,7,4,4,7,-3,7,-6,4,-6,-1);
  P('#b3a0d4',-5,-1,-4,-4,-1,-5,3,-4,5,-1,5,3,2,5,-2,5,-4,3);
  P('#7261a3',-5,2,-2,0,1,0,5,1,6,3,4,6,-2,6,-5,4);
  R(-3,-7,6,1,'#d5a57a');R(-2,-8,5,1,'#f8cc9d');R(-4,-2,2,3,'#e2d0f2');R(1,3,3,1,'#a88ed0');R(2,1,1,1,'#e0beef');
 }
}
function signatureGear(id,q,x,y){
 if(q.r===3||p.cast>.02||p.hp<=0)return;
 const actor={x,y},tip=tapPoint(id,actor,q),a=p.yaw,base=Math.cos(a);
 const s=Math.abs(base)<.22?(q.mir?-1:1):Math.sign(base),v=motionForGear(0,p,t);
 // Idles retain the original weapon silhouette. These anchored components clarify materials
 // on top of the prop, rather than bolting another free-floating weapon to the character.
 const n=id===3?2.5:id===1?3:2.6;
 const ox=Math.round((tip.x-Math.cos(a)*n)*2)/2,oy=Math.round((tip.y-Math.sin(a)*n)*2)/2;
 cx.save();cx.translate(ox,oy);cx.scale(s,1);
 cx.rotate((id===3?.08:.29)*Math.atan2(Math.sin(a),Math.abs(base)+.20));
 cx.translate(id===0?-1:0,id===3?-1:0);
 cx.scale(id===3?.66:id===1?.73:.67,id===3?.72:id===1?.78:.76);
 signatureArt(id,v.lit>.45,true);cx.restore();
}
function supportGrip(m,k){
 if(k!==1&&k!==2&&k!==3&&k!==5)return null;
 const a=m.a,dx=Math.cos(a),dy=Math.sin(a),s=Math.abs(dx)<.14?p.lastSide:Math.sign(dx);
 const along=k===1?6:k===2?9:k===3?7:8,under=k===1?2.0:k===3?2.3:2.6;
 return{x:m.x+along*dx-under*dy*s,y:m.y+along*dy+under*dx*s}
}
function connectHeldArm(id,q,m){
 const S=supportGrip(m,kit);if(!S||m.far||!q.v)return;
 const x=m.x,y=m.y,s=Math.abs(Math.cos(m.a))<.14?p.lastSide:Math.sign(Math.cos(m.a)),dx=S.x-x,dy=S.y-y;
 // A visible supporting sleeve joins the primary hand rather than floating under the barrel.
 const root={x:x-2.2*s,y:y+3.0},bend={x:x+dx*.45-1.3*s,y:y+dy*.55+5.2};
 path('#273449',4,[root.x,root.y,bend.x,bend.y,S.x,S.y+1.0]);
 path(ARM_SHADE[id],2.8,[root.x,root.y,bend.x,bend.y,S.x,S.y+1.0]);
 path(ARM_CLOTH[id],1.35,[root.x,root.y-.7,bend.x,bend.y-.6,S.x,S.y+.4]);
}
function drawWeaponGrip(id,k,m){
 const q=supportGrip(m,k),cloth=ARM_CLOTH[id],skin=PALM_SKIN[id];
 if(q&&!m.far){
  const u=k===1?6:k===2?9:k===3?7:8,d=k===1?2:k===3?2.3:2.6;
  O(ARM_SHADE[id],u-3,d+3,u-2,d,u+1,d-1,u+3,d,u+4,d+2,u+2,d+3);
  P(cloth,u-3,d+2,u-1,d+1,u,d+2,u+1,d+3,u-1,d+3);
  P(skin,u-1,d,u+1,d-1,u+3,d,u+3,d+1,u+1,d+2);
  R(u+1,d,1,1,'#f8e1c6')
 }
 O(ARM_SHADE[id],-3,1,-3,-2,-1,-3,2,-2,3,-1,2,2,-1,3);
 P(cloth,-3,0,-1,-1,0,0,0,2,-2,2);R(0,-1,2,2,skin);R(1,-1,1,1,'#f7ddbf')
}
function refineHeroMotion(v,actor,id,depth,side,env,phase,mirror){
 if(actor.hp<=0)return;
 // Chest and face stay on the same rig. Subtle cuff/hem follow-through has an individual timing.
 const carry=[.86,.76,1.10,.91][id];
 v.bob-=Math.cos(phase*2)*env*(1.55-[.98,1.14,1.28,.88][id]);
 v.hem+=Math.sin(phase-.92)*env*[.59,.73,.46,.81][id];
 if(mode!=='play'&&mode!=='pause'||actor.cast>.03)return;
 if(kit===0&&actor.visualGear?.k===0){
  const age=t-actor.visualGear.at,peak=[.038,.051,.026,.061][id],stop=[.21,.25,.16,.26][id];
  const h=ease01(0,peak,age)*(1-ease01(peak,stop,age));
  v.armX+=(-[1.46,.53,.65,.25][id]*side+[0,1.1,1.25,1.55][id]*side*ease01(.04,.12,age))*h;
  v.armY+=(-[.13,.71,1.32,1.74][id]+depth*.31)*h;
  v.hem+=h*[.24,.69,.22,.89][id];return
 }
 if(kit>=1&&kit<=5){
  v.armY+=(kit===5?.58:.39)*Math.sin(phase-.48)*env*carry;
  const a=actor.visualGear?.k===kit?t-actor.visualGear.at:3;
  if(kit===4){const hang=ease01(.105,.178,a)*(1-ease01(.18,.365,a));v.armY+=1.42*hang;v.hem+=.61*hang}
  else if(kit===5){const recover=ease01(.174,.222,a)*(1-ease01(.222,.39,a));v.armY-=.81*recover}
 }else if(kit===6&&actor.visualGear?.released){
  const age=t-actor.visualGear.at,settle=ease01(.107,.164,age)*(1-ease01(.165,.322,age));
  v.armY+=1.8*settle;v.armX+=1.4*side*settle
 }
}

const HELD_ART_CACHE=new Map();
function cachedGear(k,glow=0,actor=hero){
 const v=glow>.24?1:0,key=[k,v,k===0?actor:0].join('/');
 if(HELD_ART_CACHE.has(key))return HELD_ART_CACHE.get(key);
 const im=canvas(47,29),g=im.getContext('2d'),old=b;
 b=g;g.imageSmoothingEnabled=false;g.translate(11,14);gearArt(k,v,actor);b=old;
 HELD_ART_CACHE.set(key,im);return im
}
function rigPalm(actor,id,q){
 const rig=rigCell(id,q.r),[hx,hy]=PALM[id][q.r],[dx,dy]=sampleDelta(rig,hx,hy,q.v);
 return {x:(hx+dx-rig.root)*(q.mir?-.5:.5),y:(hy+dy-121)*.5,key:[id,q.r,q.mir].join(':')}
}
function trackGrip(dt){
 if(!kit||p.hp<=0||p.cast>.03){p.gripTrack=null;return}
 const q=poseNow();if(!q.v){p.gripTrack=null;return}
 const hand=rigPalm(p,hero,q),prior=p.gripTrack;
 if(!prior){p.gripTrack={...hand,ox:0,oy:0};return}
 let dx=prior.ox,dy=prior.oy;
 if(hand.key!==prior.key){
  dx+=prior.x-hand.x;dy+=prior.y-hand.y;
  const n=Math.hypot(dx,dy);
  if(n>2.1){dx*=2.1/n;dy*=2.1/n}
 }
 const ease=Math.exp(-dt*20);
 p.gripTrack={...hand,ox:dx*ease,oy:dy*ease}
}
function gearReadyText(){
 if(mode!=='play'||p.hp<=0)return '';
 if(kit===4&&p.dashCutUntil>=t)return p.dash>0?'闪切待落地':'闪切就绪';
 if(kit===5&&p.cd<=.16){
  const a=Math.atan2(aim.y,aim.x),dx=Math.cos(a),dy=Math.sin(a);
  for(const m of foes){
   const delay=ADD_GEAR[5].wind+p.cd;
   if(m.hp<=0||m.boss||m.forkLocked||m.freeze>0||m.stage!==1||m.time<=delay||m.time>delay+.34)continue;
   const x=m.x-p.x,y=m.y-p.y,f=x*dx+y*dy;
   if(f>0&&f<=ADD_GEAR[5].reach&&Math.abs(y*dx-x*dy)<=8&&deckMeleeClear(p,m)&&sight(p,m,2))return '手动迎击窗'
  }
 }
 if(kit===6&&p.arsenalStrike?.id===6&&!p.arsenalStrike.done)return '投瓶预备';
 return ''
}
function equipDip(actor,k){
 const q=actor.equipVis;
 if(!q||q.k!==k||actor.visualGear?.k===k)return 0;
 const age=t-q.at;
 return age>=0&&age<.185?ease01(0,.052,age)*(1-ease01(.052,.185,age)):0
}

function renderGearIcon(ctx,k,w=37,h=25){
 const old=b;b=ctx;ctx.save();ctx.clearRect(0,0,w,h);ctx.imageSmoothingEnabled=false;
 const x=k===0||k===6?w*.46:9,y=Math.round(h*.50);
 ctx.drawImage(cachedGear(k,0),Math.round(x)-11,y-14);ctx.restore();b=old
}
function drawHeldModel(k,m){
 if(!k||k===6&&!ammo[6])return;
 const bottleT=k===6&&p.visualGear?.k===6?t-p.visualGear.at:1;
 if(k===6&&p.visualGear?.released&&bottleT<.205)return;
 const reload=k===6&&bottleT>=.205&&bottleT<.345?ease01(.205,.345,bottleT):1;
 const reflect=Math.abs(Math.cos(m.a))<.14?p.lastSide:Math.cos(m.a)<0?-1:1;
 cx.save();cx.translate(Math.round(m.x*2)/2,Math.round(m.y*2)/2);cx.scale(reflect,1);
 cx.rotate(Math.atan2(Math.sin(m.a),Math.cos(m.a)*reflect));
 cx.save();cx.globalAlpha*=.34+.66*reload;cx.translate(m.slide||0,2.2*(1-reload));cx.scale(.65+.35*reload,.65+.35*reload);
 cx.drawImage(cachedGear(k,m.lit),-11,-14);cx.restore();
 drawWeaponGrip(hero,k,m);cx.restore()
}
let priorHudIcon='';
function refreshKitHud(){
 const st=gearStars(kit),starTxt=st?' '+'★'.repeat(st):'';
 setText($('kitLabel'),(kit?items[kit]:traits[hero])+starTxt);
 const button=$('kit'),empty=ammo[kit]<=0,newGear=!!p?.newGearMask;
 setText($('kitAmmo'),gearAmmo(kit));
 const waiting=mode==='play'&&p?.gearRearmAt!=null&&!freshTrigger()&&(assist||activeAim());
 const ready=empty?'弹药已空':waiting?'重按开火':gearReadyText()||(newGear?'新武器入架':'');
 const roleFallback=st>=3?('★ '+GEAR_MAX_TAG[kit]):GEAR_LOOK[kit].role;
 setText($('kitRole'),ready||roleFallback);button.dataset.ready=ready?'1':'0';
 button.dataset.empty=empty?'1':'0';button.dataset.new=newGear?'1':'0';
 button.dataset.max=st>=3?'1':'0';
 $('kit').style.setProperty('--kit-accent',GEAR_LOOK[kit].accent);
 $('kit').disabled=mode!=='play'&&mode!=='arsenal';
 const k=kit+':'+hero,el=$('kitIcon');
 if(k!==priorHudIcon&&el.getContext){renderGearIcon(el.getContext('2d'),kit,37,25);priorHudIcon=k}
}

const TIP=[[[94,79],[90,70],[105,60],[97,59],[73,79]],[[114,83],[116,64],[115,57],[69,73],[73,69]],[[99,74],[100,64],[95,55],[76,73],[73,75]],[[99,69],[100,62],[96,56],[93,58],[86,72]]];
const GARMENT=[1,.87,1.05,1.18],HIP=[90,90,88,90], RIGS=new Map();
const ease01=(a,b,v)=>{let n=bound((v-a)/(b-a),0,1);return n*n*(3-2*n)};
const torig=(d)=>d===3||d===4||d===5;
// Shoe soles measured on the original art, in native texels. Tuples are left
// and right in atlas space, not characters' facing direction or canvas bounds.
const SOLES=[
 [[47,115,94,120],[49,120,71,116],[64,120,90,111],[61,120,91,119],[68,120,77,120]],
 [[63,120,93,113],[72,119,93,114],[77,120,94,110],[57,120,88,120],[68,120,76,120]],
 [[50,120,95,117],[38,120,77,118],[38,120,69,115],[49,120,91,119],[66,120,75,120]],
 [[56,117,88,120],[70,120,79,119],[64,120,73,120],[63,120,78,120],[67,120,75,120]]];
const KNEES=[[91,90,92,93,98],[93,95,96,100,101],[90,92,94,96,96],[96,98,100,99,100]];
const STRIDE=[12.1,11.6,11.45,11.94];
const castSoles=[
 [[46,104],[33,86],[51,96],[46,91],[51,94]],
 [[38,85],[23,77],[51,95],[47,88],[60,87]],
 [[37,81],[32,77],[35,72],[49,90],[55,89]],
 [[43,99],[37,86],[45,80],[68,83],[61,89]]];
const castDepth=[
 [[120,117],[120,112],[120,108],[120,113],[120,118]],
 [[120,114],[120,115],[120,104],[120,117],[120,117]],
 [[120,112],[120,113],[120,111],[120,116],[120,117]],
 [[114,120],[120,120],[120,108],[120,108],[120,116]]
];
const reachTips=[
 [[125,71],[104,69],[112,58],[102,57],[72,88]],
 [[112,66],[108,62],[117,57],[96,26],[72,85]],
 [[112,62],[105,56],[99,48],[73,30],[72,85]],
 [[104,66],[109,61],[108,51],[110,41],[80,84]]
];
function shoeBases(){
 const r=TURNROW[p.dispDir],mir=torig(p.dispDir),m=mir?-1:1,a=SOLES[hero][r],root=ROOTX[hero][r];
 return [0,1].map(j=>{let i=mir?1-j:j;return {x:p.x+m*(a[2*i]-root)*.5,y:p.y+(a[2*i+1]+1-121)*.5};});
}
const copyFoot=b=>({x:b.x,y:b.y,z:0});
function feetInit(){
 const b=shoeBases();p.feet={leg:b.map(copyFoot),support:0,dist:0,from:null,walking:false,rest:null};
}
function feetTick(dt,dx,dy){
 if(!p.feet)feetInit();
 const F=p.feet,B=shoeBases(),D=STRIDE[hero],dd=Math.hypot(dx,dy);
 // A pivot changes the ankle spacing. Plant the nearer foot, lift the other, and avoid a long stretched shin.
 if(F.dir!==undefined&&F.dir!==p.dispDir){
  const e=F.leg.map((a,j)=>Math.hypot(a.x-B[j].x,a.y-B[j].y));
  F.support=e[0]<e[1]?0:1;
  for(let j=0;j<2;j++){
   const k=Math.min(1,(j===F.support?4.8:6.2)/Math.max(.001,e[j]));
   F.leg[j].x=B[j].x+(F.leg[j].x-B[j].x)*k;
   F.leg[j].y=B[j].y+(F.leg[j].y-B[j].y)*k;
   if(j===F.support)F.leg[j].z=0;
  }
  F.walking=false;F.rest=null;
 }
 F.dir=p.dispDir;
 if(dd>.00001){
  const u=dx/dd,v=dy/dd;
  // Start half way through the first stance: don't drag either ankle behind the hips.
  if(!F.walking){F.rest=null;F.dist=D*.48;F.start=F.dist;F.from=copyFoot(F.leg[1-F.support]);F.walking=true;}
  F.dist+=dd;
  if(F.dist>=D){
   const i=1-F.support,extra=F.dist-D;
   F.leg[i]=copyFoot({x:B[i].x+u*(D*.5-extra),y:B[i].y+v*(D*.5-extra)});
   F.support=i;F.dist=extra;F.start=0;F.from=copyFoot(F.leg[1-i]);
  }
  const i=1-F.support,z=Math.min(1,(F.dist-F.start)/(D-F.start)),w=ease01(0,1,z);
  // Stance leg remains at an absolute world coordinate. The swing foot targets
  // the landing spot, and can re-target around corners without swapping both feet.
  const fut=Math.min(D,D*1.5-F.dist),tx=B[i].x+u*fut,ty=B[i].y+v*fut;
  F.leg[i]={x:F.from.x+(tx-F.from.x)*w,y:F.from.y+(ty-F.from.y)*w,
    z:F.from.z*(1-w)+[2.9,2.6,3.2,2.7][hero]*Math.sin(z*PI)**1.5};
  F.leg[F.support].z=0;
  for(let j=0;j<2;j++){
   const f=F.leg[j],y=B[j].y,offset=f.y-f.z-y;
   const lo=-(Math.max(2.6,Math.min(5.1,(121-KNEES[hero][TURNROW[p.dispDir]])*.162)));
   f.y=y+bound(offset,lo,6.75)+f.z;
   f.x=B[j].x+bound(f.x-B[j].x,-8,8)
  }
  return;
 }
 if(F.walking){F.walking=false;F.rest=null;}
 // On stop or pivot take one small settling step at a time. Shots never reset feet.
 if(!F.rest){let e=F.leg.map((v,i)=>Math.hypot(v.x-B[i].x,v.y-B[i].y)+v.z),i=1-F.support;
  if(e[i]<.22)i=1-i;
  if(e[i]<.22)return;
  F.support=1-i;F.rest={i,t:0,src:{...F.leg[i]},T:Math.min(.16,.055+e[i]*.009),lift:Math.min(2.6,e[i]*.22)};
 }
 const A=F.rest,i=A.i;A.t+=dt;const z=Math.min(1,A.t/A.T),w=ease01(0,1,z);
 F.leg[i]={x:A.src.x+(B[i].x-A.src.x)*w,y:A.src.y+(B[i].y-A.src.y)*w,z:A.src.z*(1-w)+A.lift*Math.sin(PI*z)};
 if(z>=1){F.leg[i]=copyFoot(B[i]);F.support=i;F.rest=null;}
}
function feetLocal(q){
 const B=shoeBases(),ss=SOLES[hero][q.r],m=q.mir?-1:1;
 return [0,1].map(i=>{let j=q.mir?1-i:i,a=p.feet.leg[j];return {
  dx:(a.x-B[j].x+p.x-Math.round(p.x*2)/2)*2*m,dy:(a.y-a.z-B[j].y+p.y-Math.round(p.y*2)/2)*2,sole:ss[2*i+1]+1,
  z:a.z,groundY:a.y,point:a};});
}
function splitShoes(id,r,ctx,base){
 const legs=[canvas(144,132),canvas(144,132)],bits=legs.map(can=>can.getContext('2d').createImageData(144,132));
 const a=SOLES[id][r],hip=KNEES[id][r],rad=[10.5,7.0,10.0,7.2][id],w=(a[2]-a[0]),root=(a[0]+a[2])/2;
 const raw=new Uint32Array(base.data.buffer),dst=bits.map(o=>new Uint32Array(o.data.buffer));
 // Follow each contiguous shoe/calf interval upward from its measured toe. A
 // fixed rectangular mask leaves a dangling stripe where a diagonal calf used to be.
 let centers=[a[0],a[2]],half=[6,6];
 for(let y=124;y>=hip;y--){
  const rr=[];let x=0;while(x<144){if(!(raw[y*144+x]>>>24)){x++;continue;}
   let lo=x++,hi=lo;while(x<144&&x-hi<3){if(raw[y*144+x]>>>24)hi=x;x++;}
   rr.push([lo,hi]);}
  let active=[y<=a[1]+1,y<=a[3]+1];
  const nearest=centers.map((c,i)=>{if(!active[i])return null;let ans=null,d=5.2;
    for(const span of rr){let e=Math.max(0,span[0]-c,c-span[1]);if(e<d){ans=span;d=e;}}return ans;});
  const mid=(centers[0]+centers[1])*.5;
  for(let i=0;i<2;i++){
   const span=nearest[i];if(!span)continue;
   let [l,h]=span,width=h-l+1,sep=i===0&&nearest[1]===span||i===1&&nearest[0]===span;
   // Individual detached contours are whole original texels, including their outline.
   if(sep&&width<32){if(i===0)h=Math.floor(mid);else l=Math.floor(mid)+1;}
   else if(width>24||sep){
    l=Math.max(l,Math.round(centers[i]-half[i]));h=Math.min(h,Math.round(centers[i]+half[i]));
    if(sep){if(i===0)h=Math.min(h,Math.floor(mid));else l=Math.max(l,Math.floor(mid)+1);}
   }
   if(h<l)continue;
   for(let xx=l;xx<=h;xx++){const k=y*144+xx;dst[i][k]=raw[k];raw[k]=0;}
   centers[i]+=Math.max(-1.1,Math.min(1.1,(l+h)*.5-centers[i]));
   half[i]=Math.max(3,Math.min(rad+.5,half[i]*.55+(h-l+1)*.25));
  }
 }
 legs.forEach((c,i)=>c.getContext('2d').putImageData(bits[i],0,0));return legs;
}
function paintShoes(ctx,rig,q){
 let order=q.feet[0].groundY<=q.feet[1].groundY?[0,1]:[1,0];
 for(const i of order){
  const F=q.feet[i],hip=rig.knee,sole=F.sole,lock=Math.max(hip+8,sole-9),T=rig.legs[i],k=rig.root;
  // Piecewise scan conversion gives rigid shoe texels from the ankle down,
  // no mirror/texture fade at leg crossings. Top row shares the hip position.
  function row(y){
   let t=Math.max(0,Math.min(1,(y-hip)/(lock-hip)));
   const bend=Math.sin(t*PI)*Math.min(2,F.z*.8)*(i?1:-1);
   // Limit derivative vertically so lifted toes do not invert lower-leg rows.
   return [Math.round(F.dx*t+bend),Math.round(y+Math.max(F.dy,-(lock-hip)*.71)*t)];
  }
  for(let y=hip;y<sole+2;y++){let a=row(y),b=row(y+1),h=b[1]-a[1];if(h<=0)continue;
   ctx.drawImage(T,0,y,144,1,(-k+a[0])/2,(a[1]-121)/2,72,h/2);
  }
 }
}
function groundInk(ctx,feet){
 if(!feet)return;
 let [a,b]=feet.leg,mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
 function oval(x,y,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,2*PI);ctx.fill();}
 oval(mx,my+.6,Math.min(15,5+Math.abs(a.x-b.x)*.40),2.15,'rgba(11,26,38,.19)');
 for(const f of feet.leg){
  const contact=Math.max(0,1-f.z/3.3),x=Math.round(f.x*2)/2,y=Math.round(f.y*2)/2;
  oval(x,y+.2,3.0+f.z*.43,.72+f.z*.18,'rgba(11,23,36,'+(.10+.49*contact)+')');
  if(contact>.90){ctx.fillStyle='rgba(12,26,38,.32)';ctx.fillRect(x-1.5,y-.2,3,1)}
 }
}

function rigCell(id,r){
 const k=id*5+r;if(RIGS.has(k))return RIGS.get(k);
 const cw=144,ch=132,cv0=canvas(cw,ch),ctx=cv0.getContext('2d',{willReadFrequently:true});
 ctx.drawImage(playHeroAtlas||charTex,0,(id*6+r)*ch,cw,ch,0,0,cw,ch);
 const rest=ctx.getImageData(0,0,cw,ch), out=ctx.createImageData(cw,ch),N=cw*ch;
 const legs=splitShoes(id,r,ctx,rest);ctx.clearRect(0,0,cw,ch);const src=new Uint32Array(rest.data.buffer),pix=new Uint32Array(out.data.buffer);
 const root=ROOTX[id][r],hx=[[72,63,78,77,72],[73,76,80,72,72],[74,63,58,71,72],[73,75,72,72,72]][id][r];
 const [tx,ty]=TIP[id][r],hip=HIP[id],weights=new Float32Array(N*7);
 let minX=cw,maxX=0,minY=ch,maxY=0;
 for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const p=y*cw+x,i=p*7;
  if(src[p]>>>24>18){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
  const low=ease01(hip,112,y),across=ease01(root-4,root+4,x)*2-1;
  weights[i]=low;weights[i+1]=across;
  weights[i+2]=(1-ease01(83,111,y));
  const faceBox=(1-ease01(15,24,Math.abs(x-hx)))*(1-ease01(64,72,y));
  const ellipse=(x-tx)**2/(r===4?250:900)+(y-ty)**2/240;
  const weapon=(1-ease01(.10,1.35,ellipse))*(1-faceBox)*(r===3?.48:1);
  weights[i+3]=weapon;
  weights[i+4]=ease01(12,31,Math.abs(x-hx))*ease01(38,75,y)*(1-ease01(93,111,y))*(1-weapon);
  weights[i+5]=ease01(76,91,y)*(1-ease01(100,110,y))*(1-weapon);
  weights[i+6]=(1-ease01(42,108,y))*(1-weapon);
  if(y<68&&Math.abs(x-hx)<=17){weights[i+3]=weights[i+4]=weights[i+5]=0;weights[i+6]=1}
 }
 const obj={root,src,altSrc:altPropPixels(id,r,src),pix,ctx,legs,knee:KNEES[id][r],out,cv0,weights,minX:Math.max(1,minX-16),maxX:Math.min(cw-2,maxX+16),minY:Math.max(1,minY-12),maxY:Math.min(ch-1,maxY+10),tip:TIP[id][r]};
 RIGS.set(k,obj);return obj;
}
function gearCommit(actor,k){
 const g=actor.visualGear;
 if(!g||g.k!==k||t<g.at)return null;
 const age=t-g.at,hold=k===4?.143:k===5?.186:k===6?.155:.052;
 return age<hold?g.a:null
}
function turnP(dt){
 const goal=p.cast>.11?p.castA:(gearCommit(p,kit)??Math.atan2(aim.y,aim.x));
 let err=angGap(p.yaw,goal);if(Math.abs(err)>PI-.025&&p.turnSign)err=Math.abs(err)*p.turnSign;
 const advance=Math.sign(err)*Math.min(Math.abs(err),dt*Math.min(16,4+Math.abs(err)*10));p.yaw=angGap(0,p.yaw+advance);
 if(Math.abs(advance)>.0001)p.turnSign=Math.sign(advance);
 p.steer+=((dt>0?advance/dt:0)-p.steer)*(1-Math.exp(-dt*13));
 const vd=angGap(p.dispDir*PI/4,p.yaw);p.dirHold+=dt;
 const sign=Math.sign(vd);
 const sector=(p.dispDir+sign+8)%8;
 if(Math.abs(vd)>PI/8+.095){
   if(p.candidate!==sector){p.candidate=sector;p.pendingT=0;}
   p.pendingT+=dt;
   if(p.dirHold>=.051&&(Math.abs(vd)>.70||p.pendingT>=.037)){
     p.dispDir=sector;p.candidate=-1;p.dirHold=0;p.pendingT=0;
   }
 }else {p.candidate=-1;p.pendingT=0;}
 if([0,1,7].includes(p.dispDir))p.lastSide=1;else if(torig(p.dispDir))p.lastSide=-1;
}
function poseNow(){
 const dir=p.dispDir,r=TURNROW[dir],mir=torig(dir),m=mir?-1:1,phase=p.gait*TA;
 const stride=Math.sin(phase), swing=Math.cos(phase),env=p.ease;
 const side=Math.cos(p.yaw)*m,depth=Math.sin(p.yaw);
 const remaining=p.death||0,dead=p.hp<=0,fall=dead?ease01(0,.4,.7-remaining):0;
 if(dead&&remaining<.31)return {r:5,c:3,mir:p.lastSide<0,dx:0,dy:0,rot:0};
 // The extended attack cels are grounded stances. The moving cast stays on the stride rig.
 if(!dead&&p.castStand&&p.cast<=.393&&p.cast>=.116){
   const r=TURNROW[p.castSector],m=torig(p.castSector),z=ease01(.12,.36,p.cast);
   return {r,c:3,mir:m,dx:0,dy:0,rot:0,reach:true,power:z}
 }
 const wind=p.cast>0?Math.sin(PI*bound((.48-p.cast)/.135,0,1)):0;
 const arc=p.cast>0?Math.sin(PI*bound((.345-p.cast)/.345,0,1)):0;
 const ouch=p.hit>0?Math.sin(PI*bound((.26-p.hit)/.26,0,1)):0;
 const k=p.armK,breath=Math.sin(p.breath*2.25),footY=p.moveY,footX=p.moveX*m;
 const equipped=mode==='play'||mode==='arsenal'||mode==='pause';
 const ga=equipped&&!dead&&p.cast<=0?motionForGear(kit,p,t):{body:0,hand:0};
 // Stance and support legs are independent of cast, recoil or damage.
 const v={
   walkX:0,walkY:0,
   liftL:0,liftR:0,
   bob:(1.55*Math.cos(phase*2)*env+.72*breath*(1-env)+ouch*1.8+fall*8),
   drift:(swing*.65*env+p.steer*m*.046+footX*env*1.4),
   armX:-side*(k*[4.2,3.1,4.8,2.5][hero]+wind*1.8)+arc*[1,3,3,4][hero]*side+ga.body*side*1.65-(equipped&&kit?equipDip(p,kit)*side*.82:0),
   armY:k*(-.9-depth*.9)-wind*[3,5,2.8,6][hero]+arc*[.9,1.3,-1,1.1][hero]+ga.hand*1.8+ga.body*depth*.85+(equipped?equipDip(p,kit)*1.35:0),
   hair:(Math.sin(phase-.8)*1.56*env+.77*Math.sin(p.breath*2.25-.55)*(1-env)-(p.hairYaw??p.steer)*m*.113-(p.hairWalk??p.moveX)*m*env*[2.1,1.7,1.3,2.24][hero]),
   hem:GARMENT[hero]*(Math.sin(phase-.45)*1.4*env+.36*Math.sin(p.breath*2.25-.95)),
   tilt:fall*6*m+.23*ouch
 };
 refineHeroMotion(v,p,hero,depth,side,env,phase,m);
 const q={r,c:0,mir,dx:0,dy:0,rot:0,v,alt:equipped&&!dead&&kit>0&&p.cast<=0};if(!p.feet)feetInit();q.feet=feetLocal(q);return q;
}
function sampleDelta(rig,x,y,v){
 const i=(bound(Math.round(y),0,131)*144+bound(Math.round(x),0,143))*7,w=rig.weights;
 const l=w[i],s=w[i+1],b=w[i+2],a=w[i+3],h=w[i+4],c=w[i+5],top=w[i+6],q=l*s;
 return [q*v.walkX+b*v.drift+a*v.armX+h*v.hair+c*v.hem+top*v.tilt, q*v.walkY-l*(s<0?v.liftL:v.liftR)+b*v.bob+a*v.armY+.16*c*v.hem];
}
function rigStamp(ctx,id,q,x,y,size){
 const rig=rigCell(id,q.r),v=q.v,{pix,weights:w}=rig,src=q.alt?rig.altSrc:rig.src;
 // Single nearest-source texel. Never blend faces or draw transparent duplicate silhouettes.
 // Eight signed influences, calculated against fixed local anchors rather than the camera.
 const wx=v.walkX,wy=v.walkY,dr=v.drift,bb=v.bob,ax=v.armX,ay=v.armY,ha=v.hair,he=v.hem,ti=v.tilt,l1=v.liftL,l2=v.liftR;
 for(let Y=rig.minY;Y<=rig.maxY;Y++){let pos=Y*144+rig.minX;
   for(let X=rig.minX;X<=rig.maxX;X++,pos++){const i=pos*7,l=w[i],s=w[i+1],b=w[i+2],a=w[i+3],c=w[i+5],t=l*s;
    const xx=Math.round(X-(t*wx+b*dr+a*ax+w[i+4]*ha+c*he+w[i+6]*ti));
    const yy=Math.round(Y-(t*wy-l*(s<0?l1:l2)+b*bb+a*ay+.16*c*he));
    pix[pos]=(xx>=0&&xx<144&&yy>=0&&yy<132)?src[yy*144+xx]:0;
   }
 }
 rig.ctx.putImageData(rig.out,0,0,rig.minX,rig.minY,rig.maxX-rig.minX+1,rig.maxY-rig.minY+1);
 ctx.save();ctx.translate(Math.round(x*2)/2,Math.round(y*2)/2);ctx.scale(q.mir?-size:size,size);
 paintShoes(ctx,rig,q);ctx.drawImage(rig.cv0,-rig.root/2,-121/2,72,66);ctx.restore();
}
function bodyStamp(ctx,id,q,x,y,size=1){
 if(q.v){rigStamp(ctx,id,q,x,y,size);return}
 ctx.save();ctx.translate(Math.round((x+q.dx)*2)/2,Math.round((y+q.dy)*2)/2);if(q.rot)ctx.rotate(q.rot);
 ctx.scale(q.mir?-size:size,size);ctx.drawImage(playHeroAtlas||charTex,q.c*ASSET_CW,(id*6+q.r)*ASSET_CH,ASSET_CW,ASSET_CH,-AX0/2,-AY0/2,ASSET_CW/2,ASSET_CH/2);ctx.restore();
}
function tapPoint(id,p0,q){
 if(q.reach){const [a,b]=reachTips[id][q.r];return {x:p0.x+(a-72)*(q.mir?-.5:.5),y:p0.y+(b-121)*.5}}
 if(q.v){const rig=rigCell(id,q.r),[x,y]=rig.tip,[dx,dy]=sampleDelta(rig,x,y,q.v);return {x:p0.x+(x+dx-rig.root)/2*(q.mir?-1:1),y:p0.y+(y+dy-121)/2};}
 let [x,y]=sock[id][q.r][q.c];if(q.mir)x=-x;
 return {x:p0.x+q.dx+x*Math.cos(q.rot)-y*Math.sin(q.rot),y:p0.y+q.dy+x*Math.sin(q.rot)+y*Math.cos(q.rot)};
}
function heroDraw(){
 const old=b;b=cx;let q=poseNow(),x=p.x,y=p.y;
 if(mode==='play'&&flooded(x,y)){
  const w=(p.run?p.gait:t*.71)%1;
  const k=(w*12|0),a=5+k;
  R(x-a,y+2,3,1,w<.6?'#a8dbce':'#689b95');R(x+a-1,y+2,3,1,'#7db9b1');
  R(x-a+3,y+3,2,1,'#5b9b9a');R(x+a-2,y+3,2,1,'#5b9b9a');
 }
 if(mode==='play'&&(p.bridgeHint>t||p.depthHint>t)){
  const rail=p.bridgeHint>t,text=rail?'从桥头坡口走':'深水不通',w=rail?56:40;
  R(x-w/2,y+11,w,12,'#233d50');dockLabel('#e9dbad',x-w/2+4,y+17,text,8);
 }
 if(q.v)groundInk(cx,p.feet);
 else if(q.reach){
   const soles=castSoles[hero][q.r];
   groundInk(cx,{leg:soles.map((v,j)=>({x:x+(v-72)*(q.mir?-.5:.5),y:y+(castDepth[hero][q.r][j]-120)*.5,z:0}))})
 }else { E(x,y,11,2,'#354855');E(x,y,7,1,'#293e4d'); }
 if(inv>.1&&Math.floor(inv*8)%2===0)R(x-5,y+2,10,1,'#abdcd2');
 if(p.dash>0&&p.trace)for(let i=0;i<p.trace.length;i++){
   const z=p.trace[i];cx.save();cx.globalAlpha=(i+1)*.072*p.dash/.16;bodyStamp(cx,hero,z.pose,z.x,z.y+bridgeHeight(p.x,p.y)-bridgeHeight(z.x,z.y));cx.restore()
 }
 const mount=q.alt?gearMount(hero,p,q,kit):null;
 if(mount?.far)drawHeldModel(kit,mount);
 bodyStamp(cx,hero,q,x,y);
 if(mount&&!mount.far){connectHeldArm(hero,q,mount);drawHeldModel(kit,mount)}
 if(!mount&&q.v&&mode==='play'&&kit===0)signatureGear(hero,q,x,y);
 if(p.hp>0)trinkets(hero,q,x,y,p.breath,p.shotTick>0?p.recoil:0);
 if((mode==='play'||mode==='model')&&p.hp>0){
  const pt=tapPoint(hero,p,q),tm=.18-p.recoil;
  if(mount&&kit===4&&p.dashCutUntil>=t)star(mount.mx,mount.my,'#f9eeb1',3);
  const firing=mode==='play'&&kit<4&&p.visualGear?.k===kit&&!q.reach;
  if((firing||mode==='model')&&tm>=0&&tm<.063&&p.shotTick>0){
   const a=mode==='model'?p.shotA:(p.visualGear?.a??p.shotA),dx=Math.cos(a),dy=Math.sin(a),L0=2+Math.sin(tm/.063*PI)*(kit===1?6:kit===2?8:4);
   const sx=mount?.mx??pt.x,sy=mount?.my??pt.y,col=kit>0?GEAR_LOOK[kit].accent:projColor[hero];
   path(col,kit===1?2:1,[sx,sy,sx+dx*L0,sy+dy*L0]);star(sx+dx*(L0-1),sy+dy*(L0-1),'#fff9dd',kit===3?3:1);
  }
  if(p.cast>.345){let rad=4+(p.cast-.345)*30;cx.strokeStyle=projColor[hero];cx.lineWidth=.75;cx.beginPath();cx.arc(pt.x,pt.y,rad,.6,4.9);cx.stroke();}
  if(false){b=old;return}
  cx.save();cx.translate(0,Math.round(bridgeHeight(x,y)*2)/2);
  if(assist&&p.target?.hp>0&&!activeAim()){const a=p.target;R(a.x-3,a.y+6,7,1,GOLD);R(a.x,a.y+7,1,1,WHT)}
  let tx=x+aim.x*32,ty=y-10+aim.y*32;
  if(kit===6&&ammo[6]){
   const throw0=p.arsenalStrike,locked=throw0?.id===6&&!throw0.done;
   const pos=locked?throw0.target:vialLanding(Math.atan2(aim.y,aim.x));tx=pos.x;ty=pos.y;
   cx.save();cx.strokeStyle=locked?'#feead1':'#e2d1ff';cx.lineWidth=locked?1.2:.72;cx.beginPath();cx.arc(tx,ty,8,0,TA);cx.stroke();cx.restore()
  }
  R(tx-3,ty,2,1,'#e8f1da');R(tx+2,ty,2,1,'#e8f1da');R(tx,ty-3,1,2,'#e8f1da');R(tx,ty+2,1,2,'#e8f1da');cx.restore();
 }
 b=old;
}
// Small costume cues inherit facing, breathing and also the exact articulated weapon socket.
function trinkets(id,q,x,y,T,recoil=0){
 const point=tapPoint(id,{x,y},q),dx=point.x,dy=point.y;
 const s=q.mir?-1:1,cycle=T*2.52;
 if(id===1){
  // The dragon's little companion trails behind, independently of her spear tip.
  const k=(q.r===4||q.r===3?-1:s*-1);
  const ax=Math.round(x+k*(20+Math.sin(cycle*.66)*2)),ay=Math.round(y-40+Math.sin(cycle)*2);
  path('#643e92',2,[ax+k,ay-1,ax+k*5,ay-2,ax+k*5,ay-4,ax+k*3,ay-5]);
  E(ax,ay,4,3,'#331e5e');E(ax,ay-1,3,2,'#b588f3');R(ax-1,ay-4,3,1,'#dba4fe');
  R(ax-k,ay-1,1,2,'#301436');R(ax+k,ay-1,1,1,'#fdf4ff');R(ax-2,ay+2,3,1,'#8f64bc');
  if(Math.cos(cycle*1.4)>.64)star(ax+k*7,ay+4,'#d9beff',1);
 }
 if(q.r===3&&!q.reach)return;
 if(id===3&&q.r!==2&&!q.alt){
  const a=T*2.1,xx=dx+Math.cos(a)*2,yy=dy-5+Math.sin(a)*2;
  path('#cd633e',1,[xx-2,yy+2,xx-1,yy-2,xx+2,yy-3,xx+1,yy+1,xx-2,yy+2]);
  R(xx,yy-1,1,2,'#ffdb79')
 }
 if(!q.alt&&(recoil>.13||Math.sin(T*3.4+id*1.9)>.92||q.reach)){
  star(dx,dy,projColor[id],q.reach?3:2);R(dx,dy,1,1,WHT)
 }
}

function drawHeroEcho(){
 let old=b;b=cx;cx.save();cx.globalAlpha=.42*Math.min(1,decoy.t*4);bodyStamp(cx,2,decoy.pose,decoy.x,decoy.y);cx.restore();b=old;
}
function boltDrawPoint(s,clock){
 const born=s.born===clock,x=born?s.ox:s.x,y=born?s.oy:s.y;
 // Only the drawing starts on the muzzle. Ballistics already advances on this tick.
 const d=born?0:Math.hypot(x-s.ox,y-s.oy),exit=Math.max(0,1-d/48);
 return {x:x+exit*s.hx,y:y-10+exit*s.hy}
}
function drawnBolt(s){
 const u=norm(s.vx,s.vy),{x,y}=boltDrawPoint(s,t),ang=Math.atan2(u.y,u.x);
 if(s.k===1){
  L(x-5*u.x,y-5*u.y,x,y,'#ebb581',1.7);R(x-1,y-1,2,2,'#fff0c4')
 }else if(s.k===2){
  L(x-13*u.x,y-13*u.y,x+4*u.x,y+4*u.y,'#6abac7',2.65);
  L(x-7*u.x,y-7*u.y,x+3*u.x,y+3*u.y,'#c7fff0',1.3);R(x,y,1,1,'#fffcda')
 }else if(s.k===3){
  star(x,y,ICE,4);star(x,y,WHT,2);L(x-7*u.x,y-7*u.y,x,y,"#dc99ff")
 }else if(s.id===3){
  // 绯语 · 炽焰魔导页 (blazing golden tome page wreathed in amber flame)
  const z=t*18,ww=2.4+Math.abs(Math.sin(z))*2.2;
  cx.save();cx.globalAlpha=.38;cx.fillStyle='#ff8833';cx.beginPath();cx.arc(x,y,6.5,0,TA);cx.fill();cx.restore();
  L(x-8*u.x,y-8*u.y,x-2*u.x,y-2*u.y,'#ff7426',2.6);
  O('#ff9d42',x-ww,y-3,x+ww,y-4,x+ww+1,y+1,x-ww+1,y+3);
  L(x-ww+1,y-1,x+ww-1,y-2,'#fff5c4',1.4);
  if(Math.sin(z*1.7)>0)star(x-4*u.x,y-4*u.y,'#ffe58a',1.5);
 }else if(s.id===1){
  // 星龙 · 极霜晶枪 (elongated crystalline ice lance with frost wake)
  const big=s.frostLance?1.35:1;
  L(x-11*big*u.x,y-11*big*u.y,x+2*u.x,y+2*u.y,'#74c8ff',2.2*big);
  P('#a8ecff',x+u.x*7.5*big,y+u.y*7.5*big,x-u.x*2.5*big-u.y*3*big,y-u.y*2.5*big+u.x*3*big,x-u.x*6*big,y-u.y*6*big,x-u.x*2.5*big+u.y*3*big,y-u.y*2.5*big-u.x*3*big);
  L(x-4*big*u.x,y-4*big*u.y,x+6.5*big*u.x,y+6.5*big*u.y,'#ffffff',1.15);
  star(x+3*u.x,y+3*u.y,'#e2fbff',s.frostLance?2.5:1.6);
 }else if(s.id===2){
  // 星猫 · 紫金星穹箭 / 回旋星芒
  if(s.returnable){
   const a=t*19;
   cx.save();cx.globalAlpha=.28;cx.fillStyle='#d98cff';cx.beginPath();cx.arc(x,y,6,0,TA);cx.fill();cx.restore();
   L(x-7*u.x,y-7*u.y,x,y,'#c87cff',2.2);
   for(let i=0;i<4;i++){let v=a+i*PI/2;L(x,y,x+Math.cos(v)*5.2,y+Math.sin(v)*5.2,i%2?'#e29bff':'#ffe894',1.35)}
   star(x,y,'#fffbe6',2);
  }else{
   // Homing violet star bolt (cover-accurate starlight arrow)
   L(x-9*u.x,y-9*u.y,x+1*u.x,y+1*u.y,'#c97eff',2.1);
   L(x-5*u.x,y-5*u.y,x+2*u.x,y+2*u.y,'#ffe999',1.1);
   star(x+1.5*u.x,y+1.5*u.y,'#fff4cf',2.1);
  }
 }else{
  // 汐鲸 · 高压同心声波环 (cover-accurate expanding cyan acoustic rings!)
  const age=Math.min(1,Math.max(0,(t-(s.born||t))*1.9)),rad=(s.megaWave?11:7.5)+age*(s.megaWave?9:5);
  cx.save();cx.translate(x,y);cx.rotate(ang);
  cx.strokeStyle='#6be8ff';cx.lineWidth=s.megaWave?2.3:1.7;
  cx.beginPath();cx.ellipse(0,0,rad*.38,rad,0,0,TA);cx.stroke();
  cx.strokeStyle='#e6ffff';cx.lineWidth=s.megaWave?1.3:1;
  cx.beginPath();cx.ellipse(-3.5,0,rad*.28,rad*.7,0,0,TA);cx.stroke();
  if(s.megaWave){
   cx.strokeStyle='#a5f8ff';cx.globalAlpha=.72;cx.lineWidth=1.1;
   cx.beginPath();cx.ellipse(-7,0,rad*.22,rad*.5,0,0,TA);cx.stroke();
  }
  cx.restore();
  L(x-6*u.x,y-6*u.y,x+3*u.x,y+3*u.y,'#c8ffff',s.megaWave?2.6:1.8);
  R(x+1,y-1,2,2,'#ffffff');
 }
}
function signatureVfx(q){
 const z=1-q.t/q.max;
 cx.save();cx.globalAlpha=Math.min(1,q.t*6);
 for(let j=0;j<6;j++){let a=q.a+(j-2.5)*.23,r=(6+z*(13+j*2)),x=q.x+Math.cos(a)*r,y=q.y+Math.sin(a)*r*.8;
 if(q.style===0){cx.strokeStyle=j%2?'#d8f8e8':'#74d9e6';cx.lineWidth=.8;cx.beginPath();cx.arc(q.x,q.y,5+j*2.3+z*17,q.a-.42,q.a+.42);cx.stroke();}
 else if(q.style===1){P(j%2?'#b9b2f6':'#e2d8ff',x-1,y+2,x+1,y-4-z*2,x+3,y,x+1,y+3);}
 else if(q.style===2){if(j%2)star(x,y,'#f2d38c',2);else R(x,y,2,1,'#cc9df3');}
 else{let v=Math.cos(z*8+j)*2;O(j%2?'#fdc584':'#ef9965',x-2,y-1,x+2,y+v-2,x+3,y+v+1,x-1,y+2);}
 }cx.restore();
}

const $=i=>document.getElementById(i),cv=$('game'),cx=cv.getContext('2d',{alpha:false}),PI=Math.PI,TA=PI*2,dist=(a,c)=>Math.hypot(a.x-c.x,a.y-c.y),bound=(n,a,h)=>Math.min(h,Math.max(a,n)),norm=(x,y)=>{let h=Math.hypot(x,y);return h?{x:x/h,y:y/h}:{x:0,y:0}},dirs=n=>((Math.round(Math.atan2(n.y,n.x)/(PI/4))+8)%8);
const heroes=[['汐鲸','鲸歌聚能炮','近身声浪推潮防身，并向前轰出穿透清弹的高压连环声波炮！'],['星龙','霜枪破潮刺','周身极寒冰环冻结敌群，同时刺出 3 道高穿透极霜冰枪！'],['星猫','星影星阵','留下自动连射星矢的星光分身脱身，并瞬发 3 道追踪星芒箭！'],['绯语','炽环焚潮','刻下黄金炽页引爆敌群，并在周身燃起 3.5 秒烈焰护身火环！']],items=['环鸣器','扇潮器','贯流梭','引雷针','潮钢短刃','珊骨长叉','裂潮投瓶'],enemyNames=['空眼沙丁鱼','裂壳藤壶蟹','拖须螳螂虾','逆浮水母',...Object.values(NEW_MOBS).map(o=>o.name)];
let trial=false,kingTrial=false,trialBoss='crab',trialIndex=0;const seenMutants=new Set();
let mode='menu',hero=0,p,foes=[],gateArrivals=[],spineBeds=[],shots=[],particles=[],fx=[],drops=[],decoy=null,mark=null,t=0,w=1,sp=0,spawnCD=0,remaining=0,kills=0,chain=0,chainTime=0,maxChain=0,score=0,unlock=0,kit=0,ammo=[Infinity,0,0,0,Infinity,Infinity,5],gstate=0,gtime=0,gateKills=0,showT=0,pending=0,rnd=1,camera={x:0,y:0},aim={x:1,y:0},mx=null,mouse=false,locked=false,keys=new Set(),padM={x:0,y:0},padA={x:0,y:0},joyA=false,pid=null,inv=0,waitEnd=0,flow=null,navT=0,na=0,an=0,clock=0,base,background,camW=0,camH=0;

const ADD_GEAR={
 4:{icon:'刃',name:'潮钢短刃',tip:'横扫近身群怪。持短刃闪避，落地后 0.8 秒内的下一刀范围更宽并击退。',cd:.53,reach:54,damage:3,wind:.10,color:'#b5f6de'},
 5:{icon:'叉',name:'珊骨长叉',tip:'窄线刺穿 2 只。手动刺中快蓄力完的普通怪可断招，蟹王免疫。',cd:.62,reach:73,damage:4,wind:.14,color:'#f7cc8e'},
 6:{icon:'瓶',name:'裂潮投瓶',tip:'延时爆炸，留下 1.8 秒减速区。扔在怪群前路比丢到身后更好。',cd:.83,reach:124,damage:3,wind:.11,color:'#c2adff'}
};

let gearTrial=false,vialPools=[];
// Apply displacement in small collision-checked increments; no push through pumps, corners or the map edge.
function pushEnemy(m,dx,dy,length){
 if(m.boss||m.rootAnchor||m.hp<=0)return;
 const dir=norm(dx,dy);
 if(!dir.x&&!dir.y)return;
 const pieces=Math.ceil(length/2),sx=dir.x*length/pieces,sy=dir.y*length/pieces;
 for(let i=0;i<pieces;i++){
  const x=m.x+sx,y=m.y+sy;
  // A knockback uses the same patrol shore as enemy movement; it must not strand a counted enemy under an annex bridge.
  if(!m.domain&&!domainActorWalk(m,x,y,m.r,true)||isBlock(x,y,m.r))break;
  m.x=x;m.y=y
 }
}
function scheduleFanPush(m,s){
 const d=Math.hypot(m.x-s.ox,m.y-s.oy);
 if(m.boss||m.hp<=0||d>57||m.lastFanVolley===s.volley)return;
 m.lastFanVolley=s.volley;m.fanPush={dx:s.vx,dy:s.vy,len:d<29?23:16}
}
function resolveFanPushes(){
 for(const m of foes)if(m.fanPush){
  const q=m.fanPush;m.fanPush=null;pushEnemy(m,q.dx,q.dy,q.len)
 }
}
function forkIntercept(m,byHand){
 if(!byHand||m.boss||m.hp<=0||m.forkLocked||m.freeze>0||m.stage!==1||m.time>.34||m.time<=0)return false;
 // An interrupted target must actually complete its next attack before it can be interrupted again.
 m.forkLocked=true;m.stage=2;m.time=.35;
 ring(m.x,m.y,'#f6d89b',18,.32);puff(m.x,m.y-12,'#ead0a5',6);return true
}
function tickVialPools(dt){
 for(const q of vialPools){
  q.t-=dt;if(q.t<=0)continue;
  if(q.acid){q.tick=(q.tick||0)-dt}
  const doDot=q.acid&&q.tick<=0;
  if(doDot)q.tick=.40;
  for(const m of foes)if(m.hp>0&&domainEngaged(m)&&dist(m,q)<=q.r&&sight(q,m,1)){
   m.slow=Math.max(m.slow,m.boss?.08:.24);
   if(doDot)hurt(m,1.3,'vial');
  }
 }
 vialPools=vialPools.filter(q=>q.t>0)
}
function drawVialPool(q){
 cx.save();cx.fillStyle=q.acid?'rgba(108,214,176,.26)':'rgba(90,117,143,.27)';cx.strokeStyle=q.acid?'#88ffd2':'#9dc9cc';cx.lineWidth=q.acid?1.25:.95;
 cx.globalAlpha=Math.min(1,q.t*3);cx.beginPath();cx.arc(q.x,q.y,q.r,0,TA);cx.fill();cx.setLineDash([2,3]);cx.stroke();cx.setLineDash([]);
 for(let n=0;n<6;n++){const a=n*TA/6+t*.33,r=q.r*(n%2?.72:.48);star(q.x+Math.cos(a)*r,q.y+Math.sin(a)*r,'#b9d8d4',1)}
 cx.restore()
}

const GEAR_ORDER=[0,4,5,6,1,2,3];
const BASE_GEAR=['角色自带武器，无限弹药。','贴近散射，将逼近的小怪推开；远距离只剩零散伤害。×3 解锁。','沿窄道串成一线，后排比首个目标伤害更高。×6 解锁。','首击较弱，敌群扎堆时才有连锁优势。×9，或已有贯流且累计 39 杀解锁。'];
let vials=[],difficulty='normal';
try{if(localStorage.getItem('undertow-difficulty-v2')==='hard')difficulty='hard'}catch{}
function currentDifficultySummary(){
 return difficulty==='hard'?'险潮 · 怪群进场更密，二潮起更耐打。':'标准 · 首潮有缓冲，后三潮更紧。'
}
function applyDifficulty(){
 $('difficultyText').textContent=currentDifficultySummary();
 for(const id of ['normal','hard'])$('diff-'+id).setAttribute('aria-pressed',String(difficulty===id))
}
function chooseDifficulty(value){
 if(mode!=='menu'||!['normal','hard'].includes(value))return;
 difficulty=value;try{localStorage.setItem('undertow-difficulty-v2',value)}catch{}
 applyDifficulty();refreshRecord()
}
function challenge(){
 if(trial&&kingTrial&&trialBoss==='corn')return {spawn:1,speed:1.06,wait:1,harm:1.23,hp:0,boss:0,heal:0};
 if(trial)return {spawn:1,speed:1,wait:1,harm:1,hp:0,boss:0,heal:9};
 const hard=difficulty==='hard',i=w-1,hl=heatLevel();
 const pExtra=pressure>=5?(pressure-4)*.09:0;
 const hHarmExtra=hl>=8?(hl-7)*.052:0;
 return {
  spawn:[1,.86,.78,.72][i]*(hard?.87:1)/(1+hl*.011),
  speed:[1,1.06,1.11,1.15][i]*(hard?1.11:1)*(heatOn('hSpeed')?1.19:1),
  wait:[1,.96,.89,.84][i]*(hard?.84:1)*Math.max(.56,1-pressure*.068)*Math.max(.74,1-hl*.011),
  harm:[1,1.05,1.10,1.15][i]*(hard?1.24:1)*(1+pressure*.062+pExtra)*(1+hl*.055+hHarmExtra)*(bossRush?1.20:1),
  hp:hard&&w>=2?1:0,boss:hard?28:10,heal:Math.max(2,Math.round((hard?5:8)*healMult()))
 }
}
function gearAvailable(id){return Number.isInteger(id)&&id>=0&&id<items.length&&(id>=4||id<=unlock)&&ammo[id]>0}
// A new press, not a timer, makes a deliberate weapon change safe with held fire.
const triggerEpoch={seq:0,canvas:0,space:0,stick:0};
function recordTrigger(input){triggerEpoch[input]=++triggerEpoch.seq}
function freshTrigger(){
 const at=p?.gearRearmAt;if(at==null)return true;
 return (mouse&&triggerEpoch.canvas>at)||(keys.has('Space')&&triggerEpoch.space>at)||
  (joyA&&p.aimOn&&triggerEpoch.stick>at);
}
function selectGear(id,notify=true,manual=true){
 if(!gearAvailable(id))return false;
 if(kit===id)return true;
 if(p?.arsenalStrike&&!p.arsenalStrike.done)p.arsenalStrike=null;
 const was=kit;kit=id;if(p){p.equipVis={k:id,at:t};p.visualGear=null;if(!was||!kit)p.gripTrack=null;p.armK=Math.min(.24,p.armK);p.armV*=.34;p.recoil*=.45}
 if(manual&&p)p.gearRearmAt=triggerEpoch.seq;
 if(!gearTrial&&notify)note(items[kit],.65);
 return true
}
function rotateGear(){
 if(mode!=='play'||p.hp<=0)return;
 const ix=GEAR_ORDER.indexOf(kit);
 for(let n=1;n<=GEAR_ORDER.length;n++){
  const next=GEAR_ORDER[(ix+n)%GEAR_ORDER.length];if(gearAvailable(next)){selectGear(next);return}
 }
}
function gearAmmo(id){
 if(id>0&&id<4&&id>unlock)return '未解锁';
 if(ammo[id]===Infinity)return '∞';return String(ammo[id]||0)
}
function openGear(){
 if(mode!=='play'||p.hp<=0)return;
 cleanInput();mode='arsenal';document.body.dataset.mode=mode;
 $('armory').hidden=false;$('kit').setAttribute('aria-expanded','true');$('armoryHint').textContent='当前装备'+' · '+items[kit];const list=$('armoryList'),fresh=p.newGearMask||0;list.replaceChildren();
 for(const id of GEAR_ORDER){
  const el=document.createElement('button'),face=canvas(37,25),col=document.createElement('span'),top=document.createElement('b'),desc=document.createElement('small'),count=document.createElement('em'),g=ADD_GEAR[id],meta=GEAR_LOOK[id];
  face.setAttribute('aria-hidden','true');renderGearIcon(face.getContext('2d'),id,37,25);
  top.textContent=items[id];desc.textContent=g?.tip??BASE_GEAR[id];
  count.textContent=gearAmmo(id);count.title='键盘 '+meta.key;el.dataset.key=meta.key;el.dataset.new=fresh&(1<<id)?'1':'0';el.style.setProperty('--gear-accent',meta.accent);
  el.disabled=!gearAvailable(id);el.setAttribute('aria-pressed',String(kit===id));col.append(top,desc);el.append(face,col,count);
  if(!el.disabled)el.setAttribute('aria-label',items[id]+'，弹药 '+gearAmmo(id)+'，'+meta.role);el.onclick=()=>{if(selectGear(id,false))closeGear()};list.append(el)
 }
 p.newGearMask=0;$('armoryClose').focus()
}
function closeGear(){
 if(mode!=='arsenal')return;
 mode='play';document.body.dataset.mode=mode;$('armory').hidden=true;$('kit').setAttribute('aria-expanded','false');cleanInput()
}
function vialLanding(a,from=p){
 let wanted=ADD_GEAR[6].reach;
 if(assist&&!activeAim()&&p.target?.hp>0)wanted=bound(dist(p,p.target),14,wanted);
 else if(mx&&mouse&&!locked)wanted=bound(Math.hypot(mx.x+camera.x-p.x,mx.y+camera.y-p.y+10),17,wanted);
 const d=railLength(from,a,wanted,4);
 return {x:from.x+Math.cos(a)*d,y:from.y+Math.sin(a)*d}
}
function aimGap(a,b){return Math.atan2(Math.sin(a-b),Math.cos(a-b))}
function meleeCandidates(from,a,id,empowered=false,intent=''){
 const g=ADD_GEAR[id],dx=Math.cos(a),dy=Math.sin(a);
 return foes.map(m=>{
  if(m.hp<=0||!domainEngaged(m)&&m.domain.id!==intent)return null;
  const x=m.x-from.x,y=m.y-from.y,d=Math.hypot(x,y);
  const along=x*dx+y*dy,side=Math.abs(y*dx-x*dy),ag=Math.abs(aimGap(Math.atan2(y,x),a));
  const inside=id===4?d<=(empowered?64:g.reach)&&(d<2||ag<=(empowered?1.24:.93)):along>=0&&along<=g.reach&&side<=8;
  return inside&&deckMeleeClear(from,m)&&sight(from,m,2)?{m,d}:null;
 }).filter(Boolean).sort((o,q)=>o.d-q.d).slice(0,id===4?(empowered?4:3):2)
}
function attackWithGear(id,a){
 const g=ADD_GEAR[id],empowered=id===4&&p.dashCutUntil>=t;
 p.visualGear={k:id,a,at:t,serial:p.shotTick+1,released:false};
 if(empowered)p.dashCutUntil=0;
 p.cd=g.cd/fireRateMult();p.shotA=a;p.arsenalStrike={id,a,age:0,done:false,serial:p.shotTick+1,empowered,byHand:activeAim(),intent:domainIntent(activeAim()),target:id===6?vialLanding(a):null};
 p.recoil=.155;p.armV=Math.min(54,p.armV+(id===5?46:36));p.shotTick++
}
function updateGearCombat(dt){
 const swing=p.arsenalStrike;
 if(swing){
  const {id,a}=swing,g=ADD_GEAR[id];swing.age+=dt;
  if(!swing.done&&swing.age>=g.wind){
   swing.done=true;meritUse(id);Sound.cue(id===4?'blade':id===5?'fork':'flask');
   if(id===6){
    const target=swing.target,hand=gearMount(hero,p,poseNow(),6,a);ammo[6]--;
    if(p.visualGear?.serial===swing.serial)p.visualGear.released=true;
    vials.push({ox:p.x,oy:p.y,x:target.x,y:target.y,hx:hand.x-p.x,hy:hand.y-(p.y-11)-bridgeHeight(p.x,p.y),launchA:hand.a,born:t,age:0,max:.44,intent:swing.intent});
   }else{
    if(kingTrial&&trialBoss===CORN_STUDY||domainLiveCorn())cornMeleePods(p,a,id,swing.empowered);
    const list=meleeCandidates(p,a,id,swing.empowered,swing.intent);let interrupted=false;
    for(const c of canisters)if(c.hp>0&&dist(c,p)<=g.reach+14&&Math.abs(aimGap(Math.atan2(c.y-p.y,c.x-p.x),a))<=g.arc+.25)hitCanister(c,2);
    for(const cr of crates)if(cr.hp>0&&dist(cr,p)<=g.reach+14&&Math.abs(aimGap(Math.atan2(cr.y-p.y,cr.x-p.x),a))<=g.arc+.25)hitCrate(cr,2);
    for(const fac of facilities)if(fac.cd<=0&&dist(fac,p)<=g.reach+18&&Math.abs(aimGap(Math.atan2(fac.y-p.y,fac.x-p.x),a))<=g.arc+.35)hitFacility(fac,2);
    if(waveEvent?.kind==='smuggler'&&waveEvent.hp>0&&dist(waveEvent,p)<=g.reach+18)hitSmuggler(g.damage+1);
    for(const {m} of list){
     hurt(m,g.damage+(swing.empowered?1:0),'melee',swing.intent);
     if(m.hp<=0||!domainEngaged(m)||brRun)continue;
     if(swing.empowered)pushEnemy(m,m.x-p.x,m.y-p.y,25);
     if(id===5&&forkIntercept(m,swing.byHand)){interrupted=true;addHitstop(.038);addShake(2.4,.14)}
     puff(m.x,m.y-10,g.color,3)
    }
    if(swing.empowered)note('闪切 · 横扫击退',.62);
    if(interrupted)note('长叉 · 迎击断招',.72);
    if(gearStars(id)>=3){
     let deflected=0;
     for(const s of shots){
      if(s.k!==9||s.t<=0)continue;
      if(dist(s,p)<=g.reach+20&&Math.abs(aimGap(Math.atan2(s.y-p.y,s.x-p.x),a))<=g.arc+.52){
       s.k=0;s.id=hero;s.vx=-s.vx*1.65;s.vy=-s.vy*1.65;s.t=.85;s.power=4.5;s.col='#8ef8ff';s.seen=new Set();s.extraPierce=1;s.bounces=1;
       ring(s.x,s.y,'#8ef8ff',16,.24);deflected++;
      }
     }
     if(deflected>0){addHitstop(.028);addShake(2.2,.12);Sound.cue('shBreak');haptic(18);popNum(p.x,p.y-26,'⚡ 弹反 ×'+deflected,'#8ef8ff',true)}
     shots.push({x:p.x+Math.cos(a)*12,y:p.y+Math.sin(a)*12,ox:p.x,oy:p.y,born:t,hx:0,hy:-10,vx:Math.cos(a)*310,vy:Math.sin(a)*310,t:.38,k:0,id:hero,power:2.5,returnable:false,bounces:0,extraPierce:2,col:g.color,volley:p.shotTick,seen:new Set(),intent:swing.intent});
    }
    fx.push(meleeFlash(id,swing,g.color,interrupted))
   }
  }
  if(swing.age>.27)p.arsenalStrike=null
 }
 for(const vial of vials){
  const old=vial.age;vial.age+=dt;if(old>=vial.max||vial.age<vial.max)continue;
  Sound.cue('flaskPop');
  fx.push({type:'vialCloud',x:vial.x,y:vial.y,color:ADD_GEAR[6].color,t:.34,max:.34});
  const maxVial=gearStars(6)>=3;
  vialPools.push({x:vial.x,y:vial.y,r:maxVial?44:35,t:maxVial?3.4:1.8,acid:maxVial,tick:.32});if(vialPools.length>4)vialPools.shift();
  puff(vial.x,vial.y,'#bf9df0',11);
  if(kingTrial&&trialBoss===CORN_STUDY||domainLiveCorn()){
   const corn=activeCorn();
   if(corn?.pranks)for(const k of corn.pranks)if(dist(vial,k)<=29)cornReflect(corn,k,vial)
  }
  for(const m of foes)if(m.hp>0&&dist(m,vial)<=32&&sight(vial,m,1)){
   hurt(m,ADD_GEAR[6].damage,'vial',vial.intent);if(m.hp>0&&domainEngaged(m))m.slow=Math.max(m.slow,m.boss?.34:.88)
  }
 }
 vials=vials.filter(q=>q.age<q.max)
}
function meleeFlash(id,s,color,interrupted){
 const at={x:p.x,y:p.y},a=s.a,hand=gearMount(hero,p,poseNow(),id,a);
 const q={type:id===4?'slash':'thrust',...at,a,color,strong:s.empowered,serial:s.serial,
  tipX:hand.mx,tipY:hand.my,deckLift:bridgeHeight(p.x,p.y),interrupted,t:id===4?.164:.156,max:id===4?.164:.156};
 if(id===5){
  // Keep the glint narrow and finish in the playable reach lane. The actual hit test is untouched.
  q.reach=deckReach(p,a,Math.min(ADD_GEAR[5].reach,railLength(at,a,ADD_GEAR[5].reach+2,2)));
 }else{
  const n=16,reach=s.empowered?64:54,span=s.empowered?1.24:.93;
  q.edge=Array.from({length:n+1},(_,j)=>{
   const b=a-span+2*span*j/n,d=deckReach(p,b,Math.min(reach,railLength(at,b,reach+2,2)));
   return [Math.cos(b),Math.sin(b),d];
  });
 }
 return q
}
function forkTrace(q){
 const ax=Math.cos(q.a),ay=Math.sin(q.a),u=1-q.t/q.max,along=(q.tipX-q.x)*ax+(q.tipY-q.y)*ay;
 if(q.reach<along+4)return null;
 // The front end is projected from the ground lane. The root is literally the fork head.
 const lift=q.tipY-(q.y+ay*along);
 const x0=q.tipX,y0=q.tipY,x1=q.x+ax*q.reach,y1=q.y+ay*q.reach+bound(lift,-30,8)*.57;
 const tight=u>.25?ease01(.25,1,u):0;
 return {x0:x0+(x1-x0)*tight*.37,y0:y0+(y1-y0)*tight*.37,x1,y1}
}
function gearFx(q){
 const u=1-q.t/q.max;
 cx.save();cx.globalAlpha=Math.min(1,q.t*8);cx.strokeStyle=q.color;
 if(q.type==='slash'){
  let span=q.edge||[],lines=[[],[]];
  for(let i=0;i<span.length;i++){
   const [ex,ey,d]=span[i],rim=u<.38?1:.91+.09*(1-u);
   const X=q.x+ex*d*rim,Y=q.y-7+ey*d*rim;
   if(d<11){
    for(const [j,p] of lines.entries()){if(p.length>=4)path(j?'#f8fff1':q.strong?'#ffde99':q.color,j?1:q.strong?3.5:2.4,p);p.length=0}
    continue
   }
   lines[0].push(X,Y);lines[1].push(q.x+ex*Math.max(0,d*rim-4),q.y-7+ey*Math.max(0,d*rim-4));
  }
  for(const [j,p] of lines.entries())if(p.length>=4)path(j?'#f8fff1':q.strong?'#ffde99':q.color,j?1:q.strong?3.5:2.4,p);
  if(u<.30)star(q.tipX,q.tipY,q.color,q.strong?3:2)
 }else if(q.type==='thrust'){
  const e=forkTrace(q);
  if(e){
   const {x0,y0,x1,y1}=e,dx=x1-x0,dy=y1-y0,l=Math.max(.1,Math.hypot(dx,dy)),nx=-dy/l,ny=dx/l;
   const xh=x0+dx*.57,yh=y0+dy*.57,width=(q.interrupted?3.8:2.55)*(1-u*.61),c=q.interrupted?'#fff0b0':q.color;
   P('#ead9a64c',x0,y0,xh+nx*width,yh+ny*width,x1,y1,xh-nx*width,yh-ny*width);
   path(c,1.25,[x0,y0,xh,yh,x1,y1]);
   path('#fff7d9',.82,[x0+dx*.18+nx,y0+dy*.18+ny,xh+nx*width*.6,yh+ny*width*.6,x1,y1]);
   if(u<.40){star(q.tipX,q.tipY,c,2);star(x1,y1,'#fff4ce',q.interrupted?3:1.6)}
  }else if(u<.33&&q.reach>=25){const dx=Math.cos(q.a),dy=Math.sin(q.a);star(q.x+dx*q.reach,q.y-9+dy*q.reach,q.color,1.65)}
 }else{
  cx.translate(q.x,q.y);cx.lineWidth=2;cx.beginPath();cx.arc(0,0,8+24*u,0,TA);cx.stroke();
  for(let i=0;i<8;i++){const a=i*TA/8+u*.38;star(Math.cos(a)*(13+18*u),Math.sin(a)*(13+18*u),q.color,2)}
 }
 cx.restore()
}
function drawVial(v){
 const u=v.born===t?0:bound(v.age/v.max,0,1),x=v.ox+(v.x-v.ox)*u,y=v.oy+(v.y-v.oy)*u,offset=(1-u)*(1-u);
 cx.save();cx.strokeStyle='#c2adff';cx.lineWidth=1;cx.setLineDash([3,3]);
 cx.beginPath();cx.arc(v.x,v.y,32,0,TA);cx.stroke();cx.restore();
 E(x,y,4,2,'#141d33');const h=11+Math.sin(u*PI)*34;
 cx.save();cx.translate(x+(v.hx??0)*offset,y-h+(v.hy??0)*offset);cx.rotate((v.launchA||0)+u*TA*1.1);const k=1-.24*ease01(0,.23,u);cx.scale(k,k);gearArt(6);cx.restore()
}
const traits=['高压环鸣炮','极霜晶枪','星穹星杖','烈焰魔导典'];
let assist=matchMedia('(pointer:coarse)').matches;
function autoTarget(){
 let best=null,low=Infinity;
 const blade=kit===4||kit===5;
 for(const a of foes){
  if(a.hp<=0||a.rootAnchor||!domainEngaged(a)||(a.bossKind==='corn'||a.zoneMob)&&a.intro>0||a.x<camera.x||a.x>camera.x+viewW||a.y<camera.y||a.y>camera.y+viewH)continue;
  const d=dist(a,p);
  if(d>(ADD_GEAR[kit]?.reach??(kit===1?142:kit===2?364:kit===0&&hero===2?156:246)))continue;
  const cost=d-(a===p.target?21:0)-(a.stage===1&&d<64?29:0);
  if(cost>=low||blade&&!deckMeleeClear(p,a)||!sight(p,a,blade?2:1))continue;
  low=cost;best=a
 }
 return best
}
function dodge(){
 if(mode!=='play'||p.hp<=0||p.dodge>0)return;if(p.cast>.11){p.nextDodge=t+.44;return}
 let v=norm(Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))+padM.x,Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'))+padM.y);
 if(!v.x&&!v.y)v={...aim};
 const perfect=isNearDanger();
 Sound.cue(perfect?'pdodge':'dash');if(kit===4)p.dashCutUntil=t+.96;p.dashDir=v;p.dash=.16;p.dodge=2.25*Math.pow(.78,modCount('dodgePro'))*(dailyRun?.rule==='haste'||trainingMode?.62:1);p.trace=[];p.traceClock=0;inv=Math.max(inv,perfect?.44:.26);puff(p.x,p.y,perfect?'#9efcff':projColor[hero],perfect?10:5);
 if(perfect){
  p.scd=Math.max(0,p.scd-(1.5+(modCount('catReturn')>0?1.0:0)));p.pdCrit=3.5;score+=250*(doubleScoreT>0?2:1);if(chain>0)chainTime=Math.max(chainTime,3.0);
  runStats.perfectDodges++;
  addUltCharge(16);haptic(18);
  if(kit>0&&kit!==4&&kit!==5){
   const addA=kit===6?1:3;
   ammo[kit]=Math.min(kit===6?9:99,ammo[kit]+addA);
   popNum(p.x,p.y-34,'⚡ 极限填装 +'+addA,'#ffe694',false);
  }
  addHitstop(.044);addShake(2.2,.14);
  ring(p.x,p.y,'#9efcff',34,.38);ring(p.x,p.y,GOLD,22,.28);
  popNum(p.x,p.y-24,'⚡ 极限闪避!','#9efcff',true);
  if(runStats.perfectDodges>=5)unlockExtraMerit('dodge5');
 }
}
function shotFrom(m,a,speed=98,dmg=8,life=2.29){
 const spdMul=(1+(w-1)*.05+(difficulty==='hard'?.14:0)+Math.min(.32,pressure*.065))*(heatOn('hSpeed')?1.24:1)*(heatLevel()>=6?1.10:1);
 const dMul=(m?.elite?1.2:1)*(m?.boss&&m.hp/m.max<=.48?1.12:1);
 shots.push({x:m.x,y:m.y,vx:Math.cos(a)*speed*spdMul,vy:Math.sin(a)*speed*spdMul,t:life,k:9,power:Math.round(dmg*dMul),col:'#f48c9e',seen:new Set(),origin:damageFrom(m,m.attack==='ring'?'环形弹幕':'弹幕')})
}
function arcJump(m,s){
 let from=m;
 const hops=gearStars(3)>=3?5:3;
 if(hops>3){
  ring(m.x,m.y,'#a6f4ff',44,.32);
  for(const o of foes)if(o!==m&&o.hp>0&&domainEngaged(o)&&dist(o,m)<=44)hurt(o,1.5,'arc');
 }
 for(let i=0;i<hops;i++){
  let target=null,range=98;
  for(let foe of foes){
   if(s.seen.has(foe.id)||foe.hp<=0||!domainEngaged(foe)||dist(foe,from)>range||!sight(from,foe,1))continue;
   range=dist(foe,from);target=foe
  }
  if(!target)break;
  fx.push({type:'link',x:from.x,y:from.y-10,X:target.x,Y:target.y-10,t:.23,max:.23});
  s.seen.add(target.id);hurt(target,i?2:3,'arc');from=target
 }
}
function drawLink(q){
 let v=[q.x,q.y];
 for(let j=1;j<9;j++){const u=j/9;v.push(q.x+(q.X-q.x)*u+Math.sin(j*28+q.t*41)*4,q.y+(q.Y-q.y)*u+Math.sin(j*5+q.t*38)*4)}
 v.push(q.X,q.Y);cx.save();cx.globalAlpha=Math.min(1,q.t*7);
 path('#6f54cf',3,v);path('#cbffff',1,v);star(q.X,q.Y,WHT,3);cx.restore()
}
function scenerySpriteImpact(x,y,s){return s.k!==9&&sceneImpact(x,y)}
function stepShot(s,dt){
 s.t-=dt;
 const hostile=s.k===9;
 
 if(s.returnable){
  if(s.t<.59&&!s.back){s.back=true;s.seen.clear()}
  if(s.back){
   if(dist(p,s)<10){s.t=0;return}
   const dir=norm(p.x-s.x,p.y-s.y);s.vx=dir.x*341;s.vy=dir.y*341
  }
 }
 if(!hostile&&s.homing>0){
  let near=null,bestD=165;
  for(const m of foes){if(m.hp>0&&domainEngaged(m)&&!s.seen.has(m.id)){const d0=dist(s,m);if(d0<bestD){bestD=d0;near=m}}}
  if(near){
   const curA=Math.atan2(s.vy,s.vx),wantA=Math.atan2(near.y-s.y,near.x-s.x),spd=Math.hypot(s.vx,s.vy);
   const diff=Math.atan2(Math.sin(wantA-curA),Math.cos(wantA-curA));
   const nextA=curA+bound(diff,-s.homing*dt,s.homing*dt);
   s.vx=Math.cos(nextA)*spd;s.vy=Math.sin(nextA)*spd;
  }
 }
 if(!hostile&&s.megaWave&&!s.clearedShot){
  for(const q of shots)if(q.k===9&&q.t>0&&(q.x-s.x)**2+(q.y-s.y)**2<=196){q.t=0;s.clearedShot=true;ring(q.x,q.y-6,'#9ef8ff',10,.18);break}
 }
 const n=Math.max(1,Math.ceil(Math.hypot(s.vx,s.vy)*dt/3));
 for(let i=0;i<n&&s.t>0;i++){
  const x=s.x+s.vx*dt/n,y=s.y+s.vy*dt/n;
  if(hostile&&(s.domain?!domainRect(x,y,0,domainBounds(s.domain)):!areaScene&&!domainFloor(x,y,1))){s.t=0;return}
  if(isBlock(x,y,1)){
   if(!scenerySpriteImpact(x,y,s)&&!areaScene)worksTagImpact(x,y,s);
   if(!hostile&&!s.returnable&&(s.bounces||0)>0){
    const bx=isBlock(x,s.y,1),by=isBlock(s.x,y,1);
    if(bx)s.vx=-s.vx;
    if(by||!bx)s.vy=-s.vy;
    s.bounces--;s.didBounce=true;s.seen.clear();
    ring(s.x,s.y-8,'#a8f8ff',8,.18);puff(s.x,s.y-9,'#a8f8ff',3);
    continue;
   }
   if(s.returnable&&!s.back){s.t=.58;return}
   s.t=0;puff(s.x,s.y-9,'#acb0a5',2);return
  }
  s.x=x;s.y=y;
  if(hostile){
   for(const bc of breakCovers)if(bc.hp>0&&x>=bc.x-bc.w/2&&x<=bc.x+bc.w/2&&y>=bc.y-bc.h/2&&y<=bc.y+bc.h/2){hitBreakCover(bc,2);s.t=0;return}
   if(dist(s,p)<8){s.t=0;wounded(s.power||9,s.cornCorn?'corn':'',s.origin)}
   continue
  }
  for(const bc of breakCovers)if(bc.hp>0&&x>=bc.x-bc.w/2&&x<=bc.x+bc.w/2&&y>=bc.y-bc.h/2&&y<=bc.y+bc.h/2){hitBreakCover(bc,1);s.t=0;return}
  for(const c of canisters)if(c.hp>0&&(x-c.x)**2+(y-c.y)**2<=144){hitCanister(c,1);s.t=0;return}
  for(const cr of crates)if(cr.hp>0&&(x-cr.x)**2+(y-cr.y)**2<=169){hitCrate(cr,1);s.t=0;return}
  for(const fac of facilities)if(fac.cd<=0&&!(fac.activeT>0)&&(x-fac.x)**2+(y-fac.y)**2<=225){hitFacility(fac,1);s.t=0;return}
  if(shrine&&!shrine.used&&(x-shrine.x)**2+(y-shrine.y)**2<=256){openShrine();s.t=0;return}
  if(waveEvent?.kind==='smuggler'&&waveEvent.hp>0&&(x-waveEvent.x)**2+(y-waveEvent.y)**2<=225){hitSmuggler(s.power||2);s.t=0;return}
  if((kingTrial&&trialBoss===CORN_STUDY||domainLiveCorn())&&cornShotPods(s))return;
  for(const m of foes){
   const hitPad=s.megaWave?9:s.frostLance?6:4;
   if(m.hp<=0||!domainEngaged(m)&&m.domain.id!==s.intent||s.seen.has(m.id)||(x-m.x)**2+(y-m.y)**2>(m.r+hitPad)**2)continue;
   s.seen.add(m.id);
   let dmg0=s.k===2?Math.min(5,2+s.seen.size):s.k===3?2:s.power;
   if(s.returnable&&s.back&&modCount('catReturn')>0)dmg0*=1.7;
   if(s.didBounce&&hasSynergy('synPrism'))dmg0*=1.35;
   hurt(m,dmg0,s.k===0?'shot':'shot2',s.intent);
   spawnHitSparks(m.x,m.y-9,s.vx,s.vy,s.col,m.elite||m.boss?6:3);
   if(hasSynergy('synVolt')&&!s.voltZapped&&m.hp>0){
    s.voltZapped=true;
    const nb=foes.find(o=>o!==m&&o.hp>0&&domainEngaged(o)&&dist(o,m)<=48);
    if(nb){hurt(nb,3,'facility');fx.push({type:'link',x:m.x,y:m.y-8,X:nb.x,Y:nb.y-8,col:'#8bf6ff',t:.2,max:.2})}
   }
   if(s.k===1&&domainEngaged(m)){
    scheduleFanPush(m,s);
    if(gearStars(1)>=3&&!s.shrapnelDone){
     s.shrapnelDone=true;ring(m.x,m.y,'#ffd87a',28,.22);
     for(const o of foes)if(o!==m&&o.hp>0&&domainEngaged(o)&&dist(o,m)<=28)hurt(o,1.2,'shot2');
    }
   }
   if(s.k===2){
    if(s.seen.size>1){ring(m.x,m.y,'#b5ede7',11,.21);puff(m.x,m.y-7,ICE,3)}
    if(gearStars(2)>=3)spawnArcResidue(m.x,m.y);
   }
   if(s.k===3)arcJump(m,s);
   else if(s.k===0){
    if(s.id===1&&domainEngaged(m)){
     m.slow=1.6;ring(m.x,m.y,projColor[1],s.frostBurst?18:12,.26,'ice');
     if(s.frostBurst&&!s.burstDone){
      s.burstDone=true;puff(m.x,m.y-8,'#c8f4ff',6);
      for(const f of foes)if(f!==m&&f.hp>0&&domainEngaged(f)&&dist(f,m)<=30){hurt(f,1.4,'shot',s.intent);f.slow=Math.max(f.slow||0,1.25)}
     }
     if(modCount('dragonTwin')>0){m.chillCount=(m.chillCount||0)+1;if(m.chillCount>=3){m.chillCount=0;m.freeze=Math.max(m.freeze||0,m.boss?.42:1.45);popNum(m.x,m.y-20,'❄ 冰封!','#9ef8ff',false)}}
    }
    if(s.id===3){
     ring(x,y,'#ffc177',30,.28);
     for(let f of foes)if(f!==m&&f.hp>0&&dist(f,m)<30&&sight(m,f,1))hurt(f,1.08,'page');
     if(modCount('crimsonPyre')>0)spawnPyre(x,y);
     else if(s.miniPyre&&!s.pyreDone){s.pyreDone=true;spawnPyre(x,y,1.25,22,.95)}
    }
    if(s.returnable||s.id===0&&s.seen.size<3+(s.extraPierce||0)||s.id===1&&s.seen.size<2+(s.extraPierce||0))continue
   }
   if((s.extraPierce||0)>0){s.extraPierce--;continue}
   if(s.k!==2){s.t=0;return}
  }
 }
}

const KING_MOVE={ram:'拖钳横冲',hammer:'双钳落印',wake:'夺闸回潮'};
const KING_SCORE_DAMAGE=new Set(['shot','melee','arc','skill','vial','page']);
function kingWetStrips(target){
 const east=target.x>=EAST_EDGE,parts=[],put=(x,y,r,d,L,T,R,D)=>{
  const q=[Math.max(x,L),Math.max(y,T),Math.min(r,R),Math.min(d,D)];
  if(q[2]-q[0]>=3&&q[3]-q[1]>=3)parts.push(q)
 };
 if(target.x>=OUTER_EDGE){for(const b of OUTER_WATER)put(...b,target.x-57,target.y-61,target.x+57,target.y+61);return {parts,dx:-1,dy:0}}
 if(east){
  for(const b of BASIN)put(...b,target.x-57,target.y-61,target.x+57,target.y+61);
  return {parts,dx:0,dy:1}
 }
 const q=channels.slice().sort((a,b)=>Math.abs(a.y+24-target.y)-Math.abs(b.y+24-target.y))[0];
 if(Math.abs(q.y+24-target.y)>70)return {parts,dx:0,dy:0};
 let left=X0;
 for(const a of [...q.bridges].sort((i,j)=>i-j)){
  put(left,q.y,a,q.y+48,target.x-68,q.y,target.x+68,q.y+48);
  left=Math.max(left,a+52)
 }
 put(left,q.y,EAST_EDGE,q.y+48,target.x-68,q.y,target.x+68,q.y+48);
 return {parts,dx:q.dir,dy:0}
}
function kingWetHit(plan,actor){
 return !!flooded(actor.x,actor.y)&&plan.parts.some(([l,t,r,d])=>actor.x>=l&&actor.x<=r&&actor.y>=t&&actor.y<=d)
}
function pointStroke(a,c,o,r){
 const x=c.x-a.x,y=c.y-a.y,d=x*x+y*y,k=d?bound(((o.x-a.x)*x+(o.y-a.y)*y)/d,0,1):0;
 return Math.hypot(a.x+x*k-o.x,a.y+y*k-o.y)<=r
}
function kingPlan(m,target){
 m.rush=m.hp<=m.max*.48;
 const order=m.rush?['ram','hammer','wake','ram']:['ram','wake','hammer'];
 let type=order[(m.round++||0)%order.length];
 const actual=target,range=dist(m,actual);
 if(type==='ram'&&(range>122||!deckMeleeClear(m,actual)))type='hammer';
 if(type==='wake'&&!flooded(actual.x,actual.y)&&range<72)type='hammer';
 target=castLead(actual,type==='hammer'?.18:.13,type==='hammer'?15:10);
 const a=Math.atan2(target.y-m.y,target.x-m.x),dx=Math.cos(a),dy=Math.sin(a),source={x:m.x,y:m.y};
 let plan;
 if(type==='wake'){
  const wet=kingWetStrips(target);if(wet.parts.length)plan={type,...wet};else type='hammer'
 }
 if(type==='ram'){
  const len=bodyCastLength(m,source,a,m.rush?119:107,m.r+.12);
  if(len<25)type='hammer';
  else plan={type,source,dx,dy,len,to:{x:m.x+dx*len,y:m.y+dy*len},progress:0,hit:false};
 }
 if(type==='hammer'){
  const l=railLength(source,a,Math.min(dist(m,target)+2,126),2);
  plan={type,source,x:m.x+dx*l,y:m.y+dy*l,r:m.rush?46:39};
 }
 m.plan=plan;m.attack=type;m.stage=1;m.warn=m.time=markBossOpen(m,type==='wake'?(m.rush?1.00:1.17):type==='ram'?(m.rush?.92:.99):(m.rush?.95:1.04));
 m.lx=dx;m.ly=dy;if(Math.abs(dx)>=.24){m.artDir=dx<0?4:0;m.sideT=0}
 Sound.cue(type==='wake'?'kingWake':type==='ram'?'kingRam':'kingHammer');
}
function openKingShell(m){
 m.shell=Math.max(m.shell||0,2.4);
 if(m.stage){m.stage=2;m.time=.72;m.plan=null;}
 ring(m.x,m.y,'#bdf5d8',33,.45);Sound.cue('kingOpen');
 note('蟹王甲壳破裂',1.2)
}
const KING_SWIM_TIME=.32,KING_WAVE_TIME=.56;
function kingWaveFraction(q,p){
 const k=q.parts.find(([l,t,r,d])=>p.x>=l&&p.x<=r&&p.y>=t&&p.y<=d);
 if(!k||!flooded(p.x,p.y))return -1;
 const [l,t,r,d]=k;return q.dx>0?(p.x-l)/(r-l):q.dx<0?(r-p.x)/(r-l):(p.y-t)/(d-t)
}
function kingStep(m,target,dt){
 if(m.stage===1){
  if(!chaseLead(m,m.plan)){m.stage=2;m.time=.91;m.plan=null;return true}
  if(m.time>0)return true;
  const q=m.plan;m.stage=2;
  if(!q){m.time=.44;return true}
  Sound.cue('kingHit');
  if(q.type==='ram'){m.time=q.travel||KING_SWIM_TIME;return true}
  if(q.type==='wake'){q.wave=0;q.hit=false;m.time=KING_WAVE_TIME;return true}
  m.time=m.rush?.62:.70;
  const at={x:q.x,y:q.y};ring(q.x,q.y,'#f09c7f',q.r,.34);puff(q.x,q.y,GOLD,13);
  if(dist(at,p)<=q.r&&sight(at,p,2))wounded(m.rush?23:21,'',damageFrom(m,'重钳砸击'));
  m.shell=Math.max(m.shell||0,m.rush?.68:.80);m.plan=null;return true
 }
 if(m.stage===2){
  const q=m.plan;
  if(q?.type==='ram'){
   const at={x:m.x,y:m.y};q.progress=Math.min(q.len,q.progress+q.len*dt/(q.travel||KING_SWIM_TIME));
   const tx=q.source.x+q.dx*q.progress,ty=q.source.y+q.dy*q.progress;
   swim(m,tx-m.x,ty-m.y,m.r);
   if(!q.hit&&pointStroke(at,m,p,m.r+2)&&deckMeleeClear(m,p)&&sight(m,p,1)){q.hit=true;wounded(m.rush?23:21,'',damageFrom(m,'横冲'))}
   if(m.time<=0){m.time=q.flank?.90:m.rush?.55:.63;m.shell=Math.max(m.shell||0,q.flank?1.03:.76);m.plan=null}
   return true
  }
  if(q?.type==='wake'){
   const old=q.wave;q.wave=Math.min(1,q.wave+dt/KING_WAVE_TIME);const f=kingWaveFraction(q,p);
   if(!q.hit&&f>=Math.max(0,old-.15)&&f<=q.wave+.03){q.hit=true;wounded(m.rush?21:19,'',damageFrom(m,'潮脉冲击'))}
   if(m.time<=0){m.time=m.rush?.58:.70;m.shell=Math.max(m.shell||0,.84);m.plan=null}
   return true
  }
  if(m.time>0)return true;
  m.stage=0;m.cool=bossRecover(m,m.rush?.53:.72);return true
 }
 if(m.cool<=0&&(m.shell||0)<.28&&!gstateActive()&&bossMayOpen(m)&&bossInFrame(m)&&dist(m,target)<175&&sight(m,target,2)){
  kingPlan(m,target);return true
 }
 return false
}
// No preview zones: this draws the wave itself, in the visible strip that is currently moving.
function kingCastArt(m){
 const q=m.plan;if(m.stage!==2||q?.type!=='wake')return;
 const k=q.wave;for(const [a,t,r,d] of q.parts){
  if(q.dx){const x=q.dx>0?a+(r-a)*k:r-(r-a)*k,l=q.dx>0?Math.max(a,x-(r-a)*.15):x,u=q.dx>0?x:Math.min(r,x+(r-a)*.15);
   R(l,t,u-l,d-t,'#70e1ce9e');L(x,t+2,x,d-2,'#dbfff0',2);
   for(let y=t+7;y<d-3;y+=10)R(x-q.dx*(2+Math.sin(y*2.2)*2),y,2,1,'#ecffe9');
  }else{
   const y=t+(d-t)*k,l=Math.max(t,y-(d-t)*.15);
   R(a,l,r-a,y-l,'#70e1ce9e');L(a+2,y,r-2,y,'#dbfff0',2);
   for(let x=a+7;x<r-2;x+=10)R(x,y-(2+Math.sin(x*2.2)*2),2,1,'#ecffe9')
  }
 }
}
// Trial-only Root Witch. Stroke, silhouette and wink are native 1-world-pixel art.
// Trial bosses read world movement, never the player's controls; neither a dash nor a decoy is led.
function bossReadStride(dt,dx,dy,dashing){
 const s=p.castRead||(p.castRead={x:0,y:0,quiet:0});
 const mag=Math.hypot(dx,dy)/Math.max(dt,.001),usable=!dashing&&mag>12&&mag<166;
 const blend=1-Math.exp(-dt/(usable?.087:.034));
 s.x+=((usable?dx/dt:0)-s.x)*blend;s.y+=((usable?dy/dt:0)-s.y)*blend;
 s.quiet=usable?0:s.quiet+dt;
}
function castLead(target,window,cap){
 if(!target||target!==p||p.dash>0||!p.castRead||p.castRead.quiet>.065)return target;
 const s=p.castRead,len=Math.hypot(s.x,s.y);
 if(len<24)return target;
 const offset=Math.min(cap,len*window),q={x:p.x+s.x*offset/len,y:p.y+s.y*offset/len,bridgeLayer:p.bridgeLayer};
 return groundBlocked(q.x,q.y,6)||!walkSight(p,q,6)||!deckMeleeClear(p,q)?target:q;
}
function trialTurn(before,want,origin,cap,dt,rate){
 const target=origin+bound(angGap(origin,want),-cap,cap);
 return before+bound(angGap(before,target),-rate*dt,rate*dt);
}
function rootCastAlign(m,target,dt){
 const q=m.rootPlan;if(m.stage!==1||!q||q.locked)return;
 const hold=q.type==='sweep'?.155:q.type==='grapple'?.214:.192;
 const lead=castLead(target,q.type==='sweep'?.11:q.type==='grapple'?.19:.24,q.type==='sweep'?11:21);
 if(m.time>hold){
  if(target?.dash>0||!deckMeleeClear(m,target)||!sight(m,target,2))return;
  const a=Math.atan2(lead.y-m.y,lead.x-m.x);
  q.a=trialTurn(q.a,a,q.firstAngle,.53,dt,4.1);q.visualOct=rootYawOct(q.a);
  return;
 }
 q.locked=true;
 const rebuilt=rootPlanRoutes(m,lead,q.type,q.a,q.hot,q.hand);
 if(rebuilt.length)q.routes=rebuilt;else{q.a=q.firstAngle;q.routes=q.firstRoutes;}
 q.visualOct=rootYawOct(q.a);
 const h=Math.cos(q.a);q.facing=h>.18?1:h<-.18?-1:q.facing;
 if(q.type==='grapple'){
  const full=dist(q.f,q.routes[0].nodes.at(-1));q.distance=Math.min(73,Math.max(29,full-18));q.to=rootPoint(q.f,q.a,q.distance);
 }
}
function cornCastAlign(m,q,f,dt){
 if(q.locked||!['sweep','barrage','dive'].includes(q.type))return;
 const d=dist(m,p),delta=q.type==='barrage'?bound((d-10)/154,.10,.27):q.type==='dive'?.17:.105;
 const target=castLead(decoy||p,delta,q.type==='barrage'?24:q.type==='sweep'?11:16);
 if(f<(q.type==='dive'?2.45:2.85)){
  if(target?.dash>0||!sight(m,target,2))return;
  const angle=Math.atan2(target.y-m.y,target.x-m.x);
  q.a=trialTurn(q.a,angle,q.firstAngle,q.type==='sweep'?.52:.48,dt,5.7);
  const x=Math.cos(q.a), y=Math.sin(q.a);m.cornArtAim=[x,y];
  if(Math.abs(x)>.28)q.side=x<0?-1:1;
  if(q.face==='front'&&y<.59||q.face==='side'&&y>.81)q.face=y>.7?'front':'side';
  return;
 }
 q.locked=true;
 if(q.type==='dive'){
  const edge=cornOpenLane(q.from,q.a,bound(dist(q.from,target)+7,28,102),m.r+1);
  if(edge&&cornOnScreen(edge.x,edge.y,13))q.to=edge;else{q.a=q.firstAngle;q.to=q.firstTo;}
 }
 cornFaceAt(m,q.a);
}
// Ease the two segments near the bend, preserving their endpoints and swept world collision.
function cornSoftTurn(q,k){
 const mid=.44,w=.072, lerp=(u,v,a)=>({x:u.x+(v.x-u.x)*a,y:u.y+(v.y-u.y)*a});
 if(k<=mid-w)return lerp(q.from,q.bend,k/mid);
 if(k>=mid+w)return lerp(q.bend,q.to,(k-mid)/(1-mid));
 const A=lerp(q.from,q.bend,(mid-w)/mid),B=lerp(q.bend,q.to,w/(1-mid));
 const part=(k-mid+w)/(2*w);
 return lerp(lerp(A,q.bend,part),lerp(q.bend,B,part),part);
}

const ROOT_WITCH='root',ROOT_MOVES=Object.freeze({
 grapple:{up:.58,live:1.51,down:.62,damage:24},
 sweep:{up:.51,live:.37,down:.74,damage:18},
 surge:{up:.66,live:1.49,down:.72,damage:16}
});
function rootPoint(o,a,d){return{x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d}}
function rootRoute(o,a,len,bend=0){
 const nodes=[];let old=o;
 for(let l=18;l<=len;l+=3){
  const fold=Math.min(1,(l-18)/85),p=rootPoint(o,a+bend*fold,l);
  if(isBlock(p.x,p.y,5)||!sight(old,p,3)||!deckMeleeClear(o,p))break;
  nodes.push(p);old=p;
 }
 return nodes;
}
function rootDir(q,r,k){
 const z=bound(k,0,1)*(r.nodes.length-1),i=z|0,t=z-i,a=r.nodes[i],b=r.nodes[Math.min(i+1,r.nodes.length-1)];
 return{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
}
function rootPlanRoutes(m,target,name,a,hot,hand=m.rootNextSide??-1){
 const f={x:m.x,y:m.y,bridgeLayer:m.bridgeLayer};
 if(!deckMeleeClear(f,target))return [];
 const range=dist(f,target);
 if(name==='sweep'){
  return railLength(f,a,43,4)>=28?[{hit:false,arc:true}]:[];
 }
 if(name==='grapple'){
  const raw=rootRoute(f,a,bound(range+26,68,116),0),nodes=[];
  for(const n of raw){if(isBlock(n.x,n.y,m.r+1))break;nodes.push(n);}
  if(nodes.length<15)return [];
  return [{nodes,a,anchor:null,cut:false,hit:false,cable:true}];
 }
 const first=hand,order=hot?[first,-first,0]:[first,-first];
 const routes=order.map((sign,j)=>{
  const aa=a+sign*(j===0?.045:.35),curve=sign*(j===0?.065:.26),nodes=rootRoute(f,aa,146,curve);
  const marks=[];
  for(const d of [5,12,19,26,33,39])if(nodes[d])marks.push({x:nodes[d].x,y:nodes[d].y,at:(hot?.20:.22)+j*(hot?.62:.68)+marks.length*.085,hit:false});
  return{nodes,a:aa,marks,j,red:sign===0,hit:false};
 }).filter(r=>r.marks.length>=2);
 return routes.length>=2?routes:[];
}
function rootStart(m,name,target){
 const d=ROOT_MOVES[name];if(!d||!deckMeleeClear(m,target))return false;
 const a=Math.atan2(target.y-m.y,target.x-m.x),hot=m.hp<=m.max*.48;
 const routes=rootPlanRoutes(m,target,name,a,hot);
 if(!routes.length)return false;
 const up=d.up*(name==='sweep'?.90:name==='grapple'?.93:.96)*(hot?.92:1),live=name==='surge'&&hot?2.04:d.live;
 m.stage=1;m.attack=name;m.time=up;m.round++;
 const f={x:m.x,y:m.y,bridgeLayer:m.bridgeLayer},q={type:name,a,hot,up,live,down:d.down,age:0,routes,damage:d.damage,f,cut:0,open:false,result:'',at:hot?.76:.81,duration:hot?.38:.43,traveled:0,firstAngle:a,firstRoutes:routes,hand:m.rootNextSide??-1,locked:false};
 if(name==='grapple'){
   const tip=routes[0].nodes.at(-1),full=dist(f,tip);
   q.distance=Math.min(73,Math.max(29,full-18));q.to=rootPoint(f,a,q.distance);q.bow=0;
 }else m.rootNextSide=-(m.rootNextSide??-1);
 m.rootPlan=q;
 m.rootFacing=Math.cos(a)>.15?1:Math.cos(a)<-.15?-1:(m.rootFacing??-1);
 q.facing=m.rootFacing;q.visualOct=rootYawOct(a);
 if(name==='sweep'){q.arcSign=m.rootRead?.turn||1;q.arc=.94;}
 m.rootPrev=name;m.rootDecisionAt=t;
 Sound.cue(name==='grapple'?'kingRam':name==='sweep'?'puffWarn':'kingWake');return true;
}
function rootJoinAnchor(m,q,r){
 if(r.anchor||r.cut)return;
 const o=r.nodes.at(-1);
 const n={k:0,x:o.x,y:o.y,r:10,hp:2,max:2,id:na++,stage:0,time:0,hit:0,dead:0,bridgeLayer:m.bridgeLayer,boss:false,rootAnchor:true,rootOwner:m,rootRoute:r,rootReady:true,domain:m.domain};
 r.anchor=n;foes.push(n);
 Sound.cue('cornTwang');puff(n.x,n.y-1,'#b18d74',6);
}
function rootRemoveAnchors(q){
 if(!q)return;
 for(const r of q.routes)if(r.anchor&&r.anchor.hp>0){r.anchor.hp=0;r.anchor.dead=0;r.anchor.rootReady=false;}
}
function rootCutAnchor(m,n){
 if(m.hp<=0||!m.rootReady||m.rootOwner?.hp<=0)return;
 m.hit=.14;m.hp=Math.max(0,m.hp-n);
 if(m.hp)return;
 const root=m.rootOwner,r=m.rootRoute;
 r.cut=true;r.cutAt=root.rootPlan?.age??0;m.dead=.22;m.rootReady=false;
 if(root.rootPlan)root.rootPlan.cut++;
 puff(m.x,m.y-9,'#dcb17f',10);Sound.cue('cornTwang');
}
function rootTryWound(m,q,r,a,b,w){
 if(r.hit||inv>0||p.dash>0||!deckMeleeClear(m,p))return;
 if(!pointStroke(a,b,p,w)||!sight(a,p,2))return;
 r.hit=true;wounded(q.damage+(q.hot?1:0),ROOT_WITCH,damageFrom(m,({grapple:'藤根缠缚',sweep:'盘根扫击',surge:'根潮突袭'})[q.type]||'根系攻击'));
}
function rootSettle(m,q,result,left,open){
 rootRemoveAnchors(q);
 q.result=result;q.open=open;q.down=left;q.age=0;
 m.stage=3;m.time=left;
 if(open){Sound.cue('puffWarn');puff(m.x,m.y-6,'#d98fb6',8);}
}
function rootGrappleSkinDamage(m,n){
 const open=m.stage===3&&m.rootPlan?.open;
 if(open){m.rootCoreHit=.16;return n*1.86;}
 return n*.65;
}
function rootReadPlayer(m,target,dt){
 const q=m.rootRead||(m.rootRead={x:target.x,y:target.y,turn:0,arcT:0,radial:0,streak:0});
 const x=target.x-m.x,y=target.y-m.y,mag=Math.hypot(x,y)||1;
 const dx=target.x-q.x,dy=target.y-q.y;q.x=target.x;q.y=target.y;
 if(m.stage!==0||!dt)return q;
 const tangent=bound(((x*dy-y*dx)/mag)/dt,-155,155);
 const distance=bound((x*dx+y*dy)/mag/dt,-155,155),now=Math.abs(tangent)>32?Math.sign(tangent):0;
 q.radial+=(distance-q.radial)*Math.min(1,dt*6);
 if(now&&now!==q.turn){q.turn=now;q.arcT=.00;}
 if(now)q.arcT=Math.min(.60,q.arcT+dt);
 else q.arcT=Math.max(0,q.arcT-dt*1.4);
 return q;
}
function rootChoices(m,target,read){
 const d=dist(m,target),flank=read.arcT>.19&&d<76,retreat=read.radial>28&&d<113;
 let pools=[];
 if(d<=67||flank&&d<=70)pools.push({k:'sweep',v:(d<=53?8.3:d<=66?5.4:4.4)+(flank?4.5:0)});
 if(d>=53&&d<=94)pools.push({k:'grapple',v:(d>=67?8.1:5.8)+(retreat?1.5:0)});
 if(d>=86&&d<=149)pools.push({k:'surge',v:d>=118?9.1:d>=104?6.5:3.9});
 for(const o of pools)if(o.k===m.rootPrev)o.v-=d>65&&d<112?2.1:.55;
 return pools.sort((a,b)=>b.v-a.v).map(o=>o.k);
}
function rootSweepContact(m,q,old,k){
 const p0=q.routes[0];
 if(p0.hit||inv>0||p.dash>0||!deckMeleeClear(m,p))return;
 const a=Math.atan2(p.y-m.y,p.x-m.x),g=angGap(a,q.a)*q.arcSign,d=dist(m,p);
 if(d<6||d>71||g<-.94+1.88*old-.19||g>-.94+1.88*k+.22||!sight(m,p,2))return;
 const front=railLength(m,a,72,4);
 if(front+4<d)return;
 p0.hit=true;wounded(q.damage+(q.hot?1:0),ROOT_WITCH,damageFrom(m,({grapple:'藤根缠缚',sweep:'盘根扫击',surge:'根潮突袭'})[q.type]||'根系攻击'));
}
const ROOT_YAW_STEP=Math.PI/4;
const rootWrapYaw=a=>Math.atan2(Math.sin(a),Math.cos(a));
const rootYawOct=a=>((Math.round(a/ROOT_YAW_STEP)%8)+8)%8;
function rootYawAt(m,hero){
 return Math.atan2(hero.y-m.y,hero.x-m.x);
}
function rootViewTick(m,hero,dt){
 const q=m.rootPlan,lock=q&&m.stage!==0;
 const desired=rootYawAt(m,hero);
 let state=m.rootLook;
 if(!state){state={yaw:desired,oct:rootYawOct(desired),lastStep:t-.2};m.rootLook=state;}
 if(lock&&m.stage>=2){
  state.yaw=q.a;state.oct=q.visualOct;return state;
 }
 if(!lock&&Math.hypot(hero.x-m.x,hero.y-m.y)<17)return state;
 const target=lock?q.a:desired,
  delta=rootWrapYaw(target-state.yaw),rate=lock?11.1:8.8;
 state.yaw=rootWrapYaw(state.yaw+Math.sign(delta)*Math.min(Math.abs(delta),rate*dt));
 const gap=rootWrapYaw(state.yaw-state.oct*ROOT_YAW_STEP);
 if(Math.abs(gap)>(lock?Math.PI/8:Math.PI/8+.075)&&t-state.lastStep>=.043){
  state.oct=(state.oct+Math.sign(gap)+8)%8;state.lastStep=t;
 }
 if(lock&&Math.abs(rootWrapYaw(q.a-state.yaw))<.082)state.oct=q.visualOct;
 return state;
}
function rootStrokeAligned(m,hero,d){
 if(d<17||!m.rootLook)return true;
 const diff=Math.abs(rootWrapYaw(rootYawAt(m,hero)-m.rootLook.yaw));
 if(diff<=.43){m.rootAimWait=0;return true;}
 if(!m.rootAimWait)m.rootAimWait=t+.18;
 // No infinite delay if the player never stops circling. The unchanged windup can finish the turn.
 if(t>=m.rootAimWait){m.rootAimWait=0;return true;}
 return false;
}
function rootSeenOct(m){
 const q=m.rootPlan;
 if(q&&m.stage>=2)return q.visualOct;
 return m.rootLook?.oct??rootYawOct(rootYawAt(m,p));
}

const ROOT_MOTION_UNIT=Math.PI/8;
const ROOT_MOTION_LATENCY=.049;
const rootMotionOct=a=>((Math.round(a/ROOT_MOTION_UNIT)%16)+16)%16;
const ROOT_MOTION_SHEET=new Image();
const ROOT_MOTION_CELLS=[];
ROOT_MOTION_SHEET.onload=()=>{
 for(let i=0;i<24;i++){
  const canvas=document.createElement('canvas');canvas.width=144;canvas.height=120;
  const g=canvas.getContext('2d',{alpha:true});
  g.imageSmoothingEnabled=false;
  g.drawImage(ROOT_MOTION_SHEET,(i%6)*144,(i/6|0)*120,144,120,0,0,144,120);
  ROOT_MOTION_CELLS.push(canvas);
 }
};
function rootDrawMotionCell(i){
 const cel=ROOT_MOTION_CELLS[i];
 if(cel)cx.drawImage(cel,-73,-107);
 else cx.drawImage(ROOT_MOTION_SHEET,(i%6)*144,(i/6|0)*120,144,120,-73,-107,144,120);
}
ROOT_MOTION_SHEET.src='./media/root-motion-r1.webp';
// Canonical angles are the existing game artwork. The odd angles are actual newly drawn cels.
const ROOT_MOTION_ART=[
 [1,0,0],[1,1,0],[8,0,0],[0,1,0],[0,0,0],[0,1,1],[8,0,1],[1,1,1],
 [1,0,1],[2,1,1],[2,0,1],[3,1,1],[3,0,0],[3,1,0],[2,0,0],[2,1,0]
];
function rootMotionTick(m,hero,dt){
 const q=m.rootPlan,locked=!!q&&m.stage>0,near=Math.hypot(hero.x-m.x,hero.y-m.y)<17;
 const angle=locked?q.a:rootYawAt(m,hero);
 let s=m.rootMotion;
 if(!s){
  const yaw=m.rootLook?.yaw??angle;
  s=m.rootMotion={yaw,v:0,angle:rootMotionOct(yaw),flipAt:t-.08};
 }
 // Continue the already committed turn instead of snapping at the active-frame boundary.
 if(!locked&&near){s.v=0;return;}
 const delta=rootWrapYaw(angle-s.yaw);
 // Accelerate and brake the look turn; static inputs settle without spring overshoot.
 const maximum=locked?11.7:9.2,ramp=locked?75:59;
 const speed=Math.min(maximum,Math.sqrt(2*ramp*Math.abs(delta)),Math.abs(delta)*(locked?34:27));
 const desired=Math.sign(delta)*speed;
 s.v+=(desired-s.v)*(1-Math.exp(-dt/(locked?.032:ROOT_MOTION_LATENCY)));
 const advance=s.v*dt;
 if(Math.abs(delta)<.012||Math.abs(advance)>=Math.abs(delta)&&delta*advance>0){
  s.yaw=angle;s.v=0;
 }else if(delta*advance>=0)s.yaw=rootWrapYaw(s.yaw+advance);
 const gap=rootWrapYaw(s.yaw-s.angle*ROOT_MOTION_UNIT);
 if(Math.abs(gap)>ROOT_MOTION_UNIT*.5+(locked?0:.024)&&t-s.flipAt>=.022){
  s.angle=(s.angle+Math.sign(gap)+16)%16;s.flipAt=t;
 }
}
function rootMotionCel(m){
 const q=m.rootPlan;
 if(!q)return 'idle';
 if(m.stage===1){
   const f=1-bound(m.time/q.up,0,1);
   return f<.11?'idle':f<.48?'gather':'load';
 }
 if(m.stage===2){
  if(q.fury)return q.age<.46?'load':q.age<.93?'swing':q.age<1.28?'load':'land';
   if(q.type==='grapple')return q.age<q.at-.085?'load':q.age<q.at+q.duration*.70?'swing':'land';
  if(q.type==='sweep')return q.age<q.live*.72?'swing':'land';
  return q.age<.39?'swing':q.age<.62?'land':'load';
 }
 if(m.stage===3){
   const f=1-bound(m.time/q.down,0,1);
   if(q.result==='cut')return f<.32?'cut':f<.60?'land':f<.84?'settle':'idle';
   return f<.40?'land':f<.76?'settle':'idle';
 }
 return 'idle';
}

function rootStep(m,target,dt){
 rootCastAlign(m,target,dt);
 rootViewTick(m,p,dt);
 rootMotionTick(m,p,dt);
 m.rootCoreHit=Math.max(0,(m.rootCoreHit||0)-dt);
 const q=m.rootPlan,read=rootReadPlayer(m,target,dt);
 if(m.stage===1&&q){
  if(m.time<=0){m.stage=2;m.time=q.live;q.age=0;Sound.cue(q.type==='grapple'?'cornTwang':q.type==='sweep'?'kingHit':'eelFire');}
  return true;
 }
 if(m.stage===2&&q){
  const old=q.age;q.age+=dt;
  if(q.type==='grapple'){
   const r=q.routes[0];
   if(q.age>=.21)rootJoinAnchor(m,q,r);
   if(r.cut){rootSettle(m,q,'cut',1.25,true);return true;}
   if(old<q.at&&q.age>=q.at){Sound.cue('kingHit');puff(m.x,m.y+4,'#ae8a67',8);}
   if(q.age>=q.at){
    const k=bound((q.age-q.at)/q.duration,0,1),v=k*k*(3-2*k),wanted=q.distance*v;
    const dx=Math.cos(q.a),dy=Math.sin(q.a),xx=m.x,yy=m.y;
    const length=Math.max(0,wanted-q.traveled);
    const s={x:xx,y:yy};
    if(length>.002)swim(m,dx*length,dy*length,m.r);
    q.traveled+=Math.hypot(m.x-xx,m.y-yy);
    if(k>.10)rootTryWound(m,q,r,s,m,20);
    const stuck=length>1&&Math.hypot(m.x-xx,m.y-yy)<.12;
    if(k>=1||stuck||m.time<=0){
     puff(m.x,m.y+3,'#be8f78',8);
     rootSettle(m,q,r.hit?'landed':'whiff',r.hit?.62:1.12,!r.hit);
    }
   }
   if(m.stage===2&&m.time<=0)rootSettle(m,q,'whiff',1.05,true);
  }else if(q.type==='sweep'){
   rootSweepContact(m,q,bound(old/q.live,0,1),bound(q.age/q.live,0,1));
   if(m.time<=0)rootSettle(m,q,q.routes[0].hit?'landed':'swept-empty',q.routes[0].hit?.64:.81,!q.routes[0].hit);
  }else{
   for(const r of q.routes)for(const n of r.marks){
    if(old<n.at&&q.age>=n.at&&n===r.marks[0])Sound.cue('eelFire');
    if(q.age<n.at||old>n.at+.15||r.hit)continue;
    rootTryWound(m,q,r,n,n,12.4);
   }
   if(m.time<=0)rootSettle(m,q,'planted',.72,false);
  }
  return true;
 }
 if(m.stage===3&&q){
  if(m.time<=0){
   const enraged=m.hp<=m.max*.55;
   if(enraged&&p&&p.hp>0&&sight(m,p,1)){
    const ba=Math.atan2(p.y-m.y,p.x-m.x);
    for(const off of [-.34,-.11,.11,.34])shotFrom(m,ba+off,148,12,2.4);
   }
   m.stage=0;m.time=0;m.rootPlan=null;m.attack='';m.cool=enraged?.22:.32;
  }
  return true;
 }
 const d=dist(m,target),face=norm(target.x-m.x,target.y-m.y);
 m.rootFace=(m.rootFace??-.45)+(bound(face.x,-1,1)-(m.rootFace??-.45))*Math.min(1,dt*8);
 m.rootDown=face.y;
 const seen=sight(m,target,3),close=d<196;
 if(m.cool<=0&&close&&seen&&bossInFrame(m)){
  if(!rootStrokeAligned(m,target,d))return true;
  const order=rootChoices(m,target,read);
  for(const name of order)if(rootStart(m,name,target))return true;
  m.cool=.19;
 }
 if(d>60||!seen){
  const z=toward(m,target),speed=(m.hp/m.max<=.48?31:26)*(m.slow>0?.58:1);
  const n=dist(m,target),step=Math.min(z.maxStep??Infinity,dt*speed);
  const x=m.x,y=m.y;swim(m,z.x*step,z.y*step,m.r);
  m.rootCrawl=(m.rootCrawl||0)+Math.hypot(m.x-x,m.y-y)*.23;
 }
 return true;
}

const ROOT_PAL={
 edge:'#102229',dark:'#263336',darkWarm:'#302a34',bark:'#534c46',barkHi:'#847460',barkLit:'#b29a73',
 moss:'#496050',mossHi:'#7f925c',mossLit:'#a8b574',leafD:'#263e38',leaf:'#466a50',leafHi:'#78935f',
 hairD:'#172b30',hair:'#294747',hairHi:'#456c62',hairLit:'#688e7b',
 skinD:'#62766d',skin:'#9bb3a1',skinHi:'#c4d1ad',red:'#aa465c',redL:'#fc9a8f',gold:'#e5ad56'
};
function rootPoly(g,c,pts){
 g.fillStyle=c;g.beginPath();g.moveTo(Math.round(pts[0][0]),Math.round(pts[0][1]));
 for(let i=1;i<pts.length;i++)g.lineTo(Math.round(pts[i][0]),Math.round(pts[i][1]));
 g.closePath();g.fill()
}
function rootDot(g,c,x,y,w=1,h=w){if(w<=0||h<=0)return;g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function rootShell(g,c,pts){rootPoly(g,ROOT_PAL.edge,pts);const x=pts.reduce((a,b)=>a+b[0],0)/pts.length,y=pts.reduce((a,b)=>a+b[1],0)/pts.length;rootPoly(g,c,pts.map(([a,b])=>[a+(x-a)*.10,b+(y-b)*.13]))}
function rootTrace(a,c,d,e,n=16){let o=[];for(let i=0;i<=n;i++){const t=i/n,r=1-t;o.push([r*r*r*a[0]+3*r*r*t*c[0]+3*r*t*t*d[0]+t*t*t*e[0],r*r*r*a[1]+3*r*r*t*c[1]+3*r*t*t*d[1]+t*t*t*e[1]])}return o}
function rootStroke(g,c,pts,w0,w1,squash=.78,dx=0,dy=0){
 let hi=[],lo=[];for(let j=0;j<pts.length;j++){
  const [x,y]=pts[j],aa=pts[Math.max(0,j-1)],cc=pts[Math.min(j+1,pts.length-1)],vx=cc[0]-aa[0],vy=(cc[1]-aa[1])/squash;
  const w=w0+(w1-w0)*(j/(pts.length-1)),k=Math.hypot(vx,vy)||1,l=-vy*w/k,v=vx*w/k*squash;
  hi.push([x+l+dx,y+v+dy]);lo.push([x-l+dx,y-v+dy])
 }rootPoly(g,c,hi.concat(lo.reverse()))
}
function rootBark(g,pts,w0,w1,kind=0){
 const C=ROOT_PAL;
 rootStroke(g,C.edge,pts,w0+1,w1+1);
 rootStroke(g,kind===1?C.dark:C.darkWarm,pts,w0,w1);
 rootStroke(g,kind===1?C.moss:C.bark,pts,w0*.77,w1*.72,.76,0,-1);
 rootStroke(g,kind===1?C.mossHi:C.barkHi,pts.slice(1,-1),w0*.26,w1*.33,.74,-.25,-w0*.20);
 for(let i=3;i<pts.length-2;i+=4){
  const [x,y]=pts[i];rootDot(g,kind===1?C.mossLit:C.barkLit,x-.8,y-2,2+(i%3===0),1);
  if(w0>5)rootDot(g,kind===1?C.dark:C.darkWarm,x+1,y+1,2,1);
 }
}
function rootBud(g,x,y,hot=false){
 const C=ROOT_PAL;rootDot(g,C.edge,x-2,y-2,5,3);rootDot(g,hot?'#f17175':C.red,x-1,y-2,3,3);rootDot(g,hot?'#ffdbc0':C.redL,x-1,y-2,2,1)
}
function rootLeaf(g,x,y,u,v,wide,color=0){
 const C=ROOT_PAL,P=(a,c)=>[x+u*a-v*c*wide,y+v*a+u*c*wide],hi=color?C.mossLit:C.leafHi;
 const ls=[P(0,0),P(.24,-.85),P(.48,-.71),P(.49,-.96),P(.74,-.61),P(1,0),P(.70,.39),P(.62,.70),P(.34,.66)];
 rootShell(g,color?C.moss:C.leafD,ls);rootPoly(g,hi,[P(.10,0),P(.31,-.59),P(.61,-.58),P(.91,-.06),P(.55,-.23),P(.54,.28),P(.34,.23)]);
 rootStroke(g,color?C.barkLit:C.mossHi,[P(.08,0),P(.48,-.04),P(.91,0)],.57,.38);
}
function rootHorn(g,cx,cy,side){
 const C=ROOT_PAL,pts=[];
 for(let i=0;i<=25;i++){const k=i/25,h=.55*PI+k*TA*.96,s=1-k;pts.push([cx+side*Math.cos(h)*(14*s+2),cy+Math.sin(h)*(11*s+1.1)])}
 rootStroke(g,C.edge,pts,5.1,1.15,.96);
 rootStroke(g,C.bark,pts,4.1,.67,.98);
 rootStroke(g,C.mossHi,pts.slice(1,-1),2.65,.64,1,0,-1);
 for(let i=2;i<17;i+=3){
  const X=pts[i][0],Y=pts[i][1],D=pts[i-1],q=Math.hypot(X-D[0],Y-D[1])||1;
  rootStroke(g,i%2?C.moss:C.barkHi,[[X+(Y-D[1])*3/q,Y-(X-D[0])*3/q],[X-(Y-D[1])*2/q,Y+(X-D[0])*2/q]],.55,.63,1);
  rootDot(g,C.mossLit,X-1,Y-3,2,1)
 }
}
function rootIvyHand(g,sh,el,hand,s,grab,hot,active){
 const C=ROOT_PAL,dx=hand[0]-el[0],dy=hand[1]-el[1],l=Math.hypot(dx,dy)||1,u=dx/l,v=dy/l;
 rootBark(g,rootTrace(sh,el,[el[0]-s*3,el[1]-2],hand),4.8,5.5,1);
 const palm=[hand[0]+1.8*u,hand[1]+1.8*v];
 for(let j=-1;j<=1;j++){
  const L=11+(j===0?4:0),open=grab?2:6;
  const x=palm[0]-v*j*4,y=palm[1]+u*j*4, A=[x+u*L*.58-v*j*open,y+v*L*.58+u*j*open],
   B=[x+u*L+(-v*j)*open*.74,y+v*L+u*j*open*.74],D=[x+u*(L+3)-v*(j*.7+1.1)*2,y+v*(L+3)+u*(j*.7+1.1)*2];
  rootBark(g,rootTrace([x,y],A,B,D,10),j===0?3.55:2.9,.52,1);
  rootDot(g,C.mossLit,A[0],A[1]-1,2,1);
  if(j!==0)rootBud(g,A[0]-v*j,A[1]+u*j-3,hot||active);
 }
 rootShell(g,C.moss,[[hand[0]-5,hand[1]-4],[hand[0]+1,hand[1]-6],[hand[0]+6,hand[1]-1],[hand[0]+4,hand[1]+5],[hand[0]-3,hand[1]+4]]);
 rootDot(g,C.mossHi,hand[0]-2,hand[1]-3,4,1);rootBud(g,el[0]+s*2,el[1]-6,hot);
}
// One complete accepted cartoon cel. No bitmap warp, meshes, angle swaps, stretching, or detached overlay body.
// One complete accepted cartoon cel. No bitmap warp, meshes, angle swaps, stretching, or detached overlay body.
const rootCartoonImg=new Image();
rootCartoonImg.src='./media/root-cartoon-r1.webp';
const rootCT=(v,a,b)=>bound((v-a)/(b-a),0,1);
const rootColor={solid:'#2b1931',wood:'#71454a',dark:'#402538',light:'#a46c59',bone:'#edc08b',leaf:'#8b9437',plum:'#a35cb1',flare:'#f4a7bc'};
function rootPlait(g,pts,power=0){
 if(pts.length<2)return;
 const C=rootColor;
 rootStroke(g,C.solid,pts,3.85,2.55);
 rootStroke(g,C.wood,pts,2.98,1.65);
 rootStroke(g,C.light,pts,1.24,.55,.78,-.3,-.75);
 for(let i=3;i<pts.length;i+=5){
  const {0:x,1:y}=pts[i],j=Math.max(0,i-2),[xx,yy]=pts[j];
  rootPoly(g,power?C.plum:C.leaf,[[x-1,y+1],[x-3,y-3],[x-2+(x-xx)*.28,y-4+(y-yy)*.24],[x+1,y-1]]);
 }
}
function rootThorn(g,o,a,amp,color,mode){
 if(amp<.025)return;
 const k=Math.min(1,amp),h=(mode?20:15)*k,X=o.x,Y=o.y,d=Math.cos(a),e=Math.sin(a);
 const l=1.8+2.3*k;
 rootPoly(g,'#302031',[[X-l-1,Y+2],[X-d*1.5,Y-h*.70],[X+d*5,Y-h-3],[X+d*4+2.6,Y-h*.37],[X+l+1,Y+2]]);
 rootPoly(g,color,[[X-l,Y+1],[X-d*1.5,Y-h*.62],[X+d*5,Y-h-2],[X+d*3+1.8,Y-h*.34],[X+l,Y+1]]);
 rootPoly(g,mode?'#ceb686':'#e8a0c2',[[X+d*4,Y-h-2],[X+d*1.2,Y-h*.49],[X+d*.9-2,Y-h*.43]]);
 if(k>.52)rootDot(g,'#e8c697',X+d*.7-1,Y-3.5,2,1);
}
function rootSurgeBloom(g,n,a,age,amp,red){
 const C=rootColor,k=Math.max(0,amp),x=n.x,y=n.y;
 if(k<.025)return;
 const ux=Math.cos(a),uy=Math.sin(a),vx=-uy,vy=ux;
 g.save();
 g.globalAlpha*=Math.min(1,k*1.95);
 rootPoly(g,'#302039',[[x-10,y+3],[x-6,y-4],[x+2,y-5],[x+10,y-.5],[x+8,y+3],[x-4,y+6]]);
 rootPoly(g,'#75504a',[[x-9,y+3],[x-4,y],[x+3,y-2],[x+7,y+1],[x-1,y+2]]);
 for(const [j,off,rise] of [[0,-6,12],[1,0,20],[2,6,14]]){
  const xx=x+vx*off,yy=y+vy*off*.46,tip=rise*k;
  const bow=(j===1?5.7:3.8)*k,flourish=j===1?ux:-ux*.52;
  const trunk=rootTrace([xx,yy],[xx+flourish*3,yy-tip*.58],[xx+flourish*bow+vx*off*.34,yy-tip*.92],[xx+flourish*(bow+2)+vx*off*.44,yy-tip-1],8);
  rootStroke(g,C.solid,trunk,(j===1?4.6:2.7)*k,.85);
  rootStroke(g,j===1?C.wood:C.dark,trunk,(j===1?3.65:2.0)*k,.60);
  rootStroke(g,j===1?(red?'#bc728d':'#a365aa'):C.light,trunk,1.4*k,.36,.78,-.45,-.63);
  if(k>.53){const [hx,hy]=trunk.at(-1);rootDot(g,j===1?'#e4a7af':'#ba916e',hx-1,hy,2,1);}
 }
 for(let i=0;i<4;i++){
  const turn=a+i*1.57,flight=Math.min(.56,age)*20,v=.32+i*.13;
  const X=x+Math.cos(turn)*flight,Y=y+Math.sin(turn)*flight*.52-Math.sin(v+age*4.5)*4;
  rootDot(g,i%2?'#a89374':'#657d76',X,Y,i===1?3:2,1);
 }
 g.restore();
}
function rootMoundCue(m,x,y){
 const q=m.rootPlan;
 if(!q||m.stage!==1)return;
 const u=rootCT(1-m.time/q.up,0,1),k=Math.pow(u,1.35);
 if(k<.08)return;
 const anchor=q.type==='grapple',lane=Math.cos(q.a)<-.01?-1:1;
 cx.save();cx.globalAlpha*=.20+.80*k;
 if(anchor){
  for(const s of [-1,1]){
   const X=x+s*29,Y=y+2;
   const stems=rootTrace([X,Y],[X+s*7,Y-9*k],[X+s*17,Y-15*k],[X+s*(15+6*k),Y-15*k],8);
   rootStroke(cx,'#291d31',stems,3.5,.8);rootStroke(cx,'#ad7659',stems,2.2,.63,.72,0,-.5);
   rootDot(cx,'#edc584',X+s*(15+6*k)-1,Y-15*k-1,2,2);
  }
 }else{
  const a=[[-4,-34],[-14,-27],[-26,-18]],b=[[11,-28],[.8,-16],[-8,-7]],c=[[21,-28],[19,-15],[10,-5]];
  for(const [j,t] of [a,b,c].entries()){
   const f=Math.max(0,Math.min(1,k*1.6-j*.19));
   if(f<.15)continue;
   const pts=t.map(([dx,dy])=>[x+dx,y+dy]);
   rootStroke(cx,'#6b387b',pts,1.7*f,.75*f);
   for(let i=0;i<pts.length;i++)rootDot(cx,'#d184c9',pts[i][0]-1,pts[i][1]+lane*.35,f>.67?2:1,1);
  }
 }
 cx.restore();
}
// One complete authored frame per state. No pieces or vertex deformations inside the sprite.
const rootEase0=v=>{const k=bound(v,0,1);return k*k*(3-2*k);};
const rootActionAtlas=new Image();
rootActionAtlas.src='./media/root-action-r1.webp';
function rootPoseFrame(m){
 const q=m.rootPlan;if(!q)return -1;
 const u=q.up?bound(1-m.time/q.up,0,1):0;
 if(m.stage===1){
  if(q.type==='grapple')return u<.22?-1:0;
  return u<.28?-1:0;
 }
 if(m.stage===2){
  if(q.type==='grapple'){
   if(q.age<q.at-.16)return 0;
   if(q.age<q.at+q.duration*.72)return 1;
   return 2;
  }
  if(q.type==='sweep')return q.age<q.live*.29?1:2;
  return q.age<.40?1:q.age<.60?2:0;
 }
 if(m.stage===3){
  const f=1-bound(m.time/q.down,0,1);
  if(q.result==='cut')return f<.41?3:f<.77?0:-1;
  if(q.type==='grapple'||q.type==='sweep')return f<.42?2:f<.76?0:-1;
  return f<.57?0:-1;
 }
 return -1;
}
function rootCoreArt(m,X,Y){
 const q=m.rootPlan;if(!q?.open||m.stage!==3)return;
 const f=1-bound(m.time/q.down,0,1),u=rootEase0(f/.15)*(1-rootEase0((f-.74)/.26));
 if(u<.045)return;
 const x=X+4,y=Y-28,w=4+6*u,h=5+9*u,k=m.rootCoreHit>0;
 rootPoly(cx,'#351e37',[[x-w-3,y+2],[x-w-2,y-h*.56],[x-1,y-h-1],[x+w+2,y-h*.47],[x+w+2,y+4],[x+1,y+h*.57],[x-w,y+h*.34]]);
 rootPoly(cx,'#592f59',[[x-w,y],[x-1,y-h],[x+w,y-h*.18],[x+w-2,y+3],[x,y+h*.55],[x-w+2,y+2]]);
 rootPoly(cx,k?'#ffc0b1':'#c56ca7',[[x-w*.64,y-1],[x-1,y-h*.65],[x+w*.68,y-h*.22],[x+w*.46,y+4],[x-1,y+h*.38],[x-w*.59,y+1]]);
 rootPoly(cx,k?'#fff3c9':'#efb5d1',[[x-2,y-2],[x,y-h*.59],[x+4,y-h*.30],[x+2,y+1],[x-1,y+3]]);
 rootPoly(cx,'#ae7657',[[x-10,y+4],[x-8,y-h*.45],[x-3,y-h*.75],[x-6,y-2],[x-6,y+2],[x-9,y+6]]);
 rootPoly(cx,'#9b5e4f',[[x+9,y+5],[x+9,y-h*.50],[x+5,y-h*.84],[x+7,y-1],[x+6,y+3],[x+6,y+8]]);
 if(k){rootDot(cx,'#ffc5b1',x-5,y-6,2,1);rootDot(cx,'#fbe3ae',x+5,y+2,2,1);}
}
const ROOT_TURN_SHEET=new Image();
ROOT_TURN_SHEET.src='./media/root-turn-r1.webp';
// Complete drawings: east, south-east, south, south-west, west, north-west, north, north-east.
const ROOT_TURN_MAP=[[1,false],[8,false],[0,false],[8,true],[1,true],[2,true],[3,false],[2,false]];
// Embodied grapple: claw closes before the lead root plants, the trailing root catches later.
// Only the claw and outer roots change. The face, horns, neck and fixed central root keep their pixels.
const ROOT_WEIGHT_POSES=[
 [0,0,0,0,0,0],[.21,-.22,.02,0,0,0],[.52,-.54,.08,-.05,0,0],
 [.88,-.85,.21,-.26,-.08,0],[1,-1,.55,-.69,-.1,0],
 [.95,-.70,.98,-1,-.15,.02],[.83,-.31,1,-.40,-.31,.08],
 [.59,-.08,.7,.05,-.72,.23],[.34,.12,.40,.2,-1,.54],
 [.12,.20,.12,.17,-.8,.92],[-.15,.10,-.04,.12,-.43,.75],
 [-.19,.05,-.08,.08,-.11,.23],[-.08,0,-.05,.045,.045,.085]
];
function rootWeightPose(m){
 const q=m.rootPlan;
 if(!q||q.type!=='grapple'||q.result==='cut')return 0;
 if(m.stage===1){const a=1-bound(m.time/q.up,0,1);return a<.52?0:a<.74?1:2;}
 if(m.stage===2){
  const a=q.age;
  if(a<.16)return 2;if(a<.32)return 3;if(a<q.at-.19)return 4;
  if(a<q.at-.07)return 5;
  const f=(a-q.at)/q.duration;
  return f<.13?6:f<.30?7:f<.49?8:f<.70?9:10;
 }
 if(m.stage===3){const a=q.down-m.time;return a<.08?10:a<.177?11:a<.29?12:0;}
 return 0;
}
const ROOT_WEIGHT_W=156,ROOT_WEIGHT_H=126,rootWeightCache=new Map(),rootWeightBase=new Map();
function rootWeightSource(dir,cel){
 const [base,inc,mirror]=ROOT_MOTION_ART[dir],west=dir>=5&&dir<=11;
 let sheet=ROOT_TURN_SHEET,k=base,w=144,dx=-73,key='T',cc=0;
 if(west){sheet=ROOT_MOTION_SHEET;k=16+(dir===8&&cel!=='idle'?7:dir-5);key='M';}
 else if(!inc&&base===8&&['load','swing','land','cut'].includes(cel)&&rootActionAtlas.naturalWidth===600){
  sheet=rootActionAtlas;k=cel==='swing'?1:cel==='land'?2:cel==='cut'?3:0;w=150;dx=-77;key='A';
 }else if(inc||cel==='gather'&&base<4||cel==='swing'&&base<4){
  sheet=ROOT_MOTION_SHEET;key='M';
  k=inc?base+(cel==='idle'?0:4):cel==='gather'?8+base:12+base;
 }else if(cel!=='idle'&&base<4)k=base+4;
 const flip=mirror&&!west,code=key+':'+k+':'+(+flip);
 let f=rootWeightBase.get(code);if(f)return f;
 const c=document.createElement('canvas');c.width=ROOT_WEIGHT_W;c.height=ROOT_WEIGHT_H;
 const g=c.getContext('2d',{willReadFrequently:true});g.translate(79,109);
 if(flip)g.scale(-1,1);g.imageSmoothingEnabled=false;
 const sx=(key==='M'?k%6:k)*w,sy=key==='M'?(k/6|0)*120:0;
 g.drawImage(sheet,sx,sy,w,120,dx,-107,w,120);
 f={id:code,pixels:g.getImageData(0,0,c.width,c.height),c};rootWeightBase.set(code,f);return f;
}
const rootBell=z=>z>=1?0:(1-z)*(1-z)*(1+2*z);
function rootWeightFrame(dir,cel,id){
 const src=rootWeightSource(dir,cel),K=src.id+'/'+dir+'/'+id;let rendered=rootWeightCache.get(K);if(rendered)return rendered;
 const arr=ROOT_WEIGHT_POSES[id],W=ROOT_WEIGHT_W,H=ROOT_WEIGHT_H,raw=new Uint32Array(src.pixels.data.buffer);
 const im=new ImageData(W,H),out=new Uint32Array(im.data.buffer);out.set(raw);
 const a=dir*Math.PI/8,dx=Math.cos(a),dy=Math.sin(a); 
 const lead=dx>=0?1:-1; const fore=79+lead*(32+Math.abs(dx)*8),rear=79-lead*43;
 // Near wrist follows the painted wrist's actual side. A compact support mask stops at the elbow;
 // no wrist distortion reaches the collar, snout or eyes.
 const nearClawLeft=(dir<=7||dir>=12),hand=nearClawLeft?49:48, // left in front/left side; rear view has it on the right
       handSide=dir>=10&&dir<=14?1:-1,hx=79+handSide*30,hy=78;
 // Vertical facing has less horizontal displacement, but still trades weight between front toes.
 const along=dx*.80+lead*.20;
 for(let y=56;y<123;y++)for(let x=5;x<W-5;x++){
  const ux=(x-hx)/20,uy=(y-hy)/18,front=(x-fore)/25,ff=(y-111)/23,back=(x-rear)/27,bb=(y-109)/21;
  const wrist=rootBell(ux*ux+uy*uy),toe=rootBell(front*front+ff*ff),heel=rootBell(back*back+bb*bb);
  if(wrist+toe+heel<.003)continue;
  const ox=wrist*arr[0]*7.5*along+toe*arr[2]*9*along+heel*arr[4]*10*along;
  const oy=wrist*(arr[1]*6.2+dy*arr[0]*2.4)+toe*(arr[3]*9+dy*arr[2]*3)+heel*(-arr[5]*7+dy*arr[4]*2);
  const rx=x-Math.round(ox),ry=y-Math.round(oy);
  out[y*W+x]=(rx>=0&&rx<W&&ry>=0&&ry<H)?raw[ry*W+rx]:0;
 }
 const c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').putImageData(im,0,0);
 if(rootWeightCache.size>220)rootWeightCache.delete(rootWeightCache.keys().next().value);
 rootWeightCache.set(K,c);return c;
}
function rootWeightPaint(m){
 const id=rootWeightPose(m);
 if(!id||!m.rootMotion||ROOT_MOTION_SHEET.naturalWidth!==864||ROOT_TURN_SHEET.naturalWidth!==1296)return false;
 cx.drawImage(rootWeightFrame(m.rootMotion.angle,rootMotionCel(m),id),-79,-109);
 return true;
}

// Full sprite cels, not a cutout of the entrance CG. All are registered to the same ground point.
function bossSheet(src,w,h,foot){
 const img=new Image();img.src=src;return {img,w,h,foot};
}
const NEW_ROOT_BODY=bossSheet('./media/root-pose-r1.webp',138,111,107);
const NEW_CORN_BODY=bossSheet('./media/corn-pose-r1.webp',86,84,80);

function bossCel(g,a,n,x,y,scale=1,dir=1,tilt=0){
 const {img,w,h,foot}=a;if(img.naturalWidth!==w*4)return false;
 const W=Math.round(w*scale),H=Math.round(h*scale);
 g.save();g.translate(Math.round(x),Math.round(y));g.imageSmoothingEnabled=false;
 if(dir<0)g.scale(-1,1);
 if(tilt)g.rotate(tilt);
 g.drawImage(img,(n&3)*w,(n>>2)*h,w,h,-Math.round(W/2),-Math.round(foot*scale),W,H);
 g.restore();return true
}
function paintRootBody(m,g){
 const d=m.rootMotion?.angle??rootSeenOct(m)*2,
  phase=rootMotionCel(m),q=m.rootPlan,
  side=d>=5&&d<=11?-1:1;
 const front=d===4,back=d>=10&&d<=14,profile=d===8||d===0;
 let n=back?3:front?0:profile?2:1;
 if(!back){
  if(phase==='gather')n=6;
  if(phase==='load')n=4;
  if(phase==='swing')n=5;
  if(phase==='land')n=6;
  if(phase==='settle')n=1;
  if(phase==='cut'||m.hit>.1&&phase==='idle')n=7;
 }
 // No scaling of head or body in attack/recovery. Only the aerial head clearance naturally varies between painted cels.
 return bossCel(g,NEW_ROOT_BODY,n,0,4,1.16,side)
}
function paintCornBody(g,name,f,x,y,side,scale,view,turnDir){
 const front=view==='front'||view==='turn'&&turnDir===2;
 const hasStride=f%8;let n=front?0:1,j=0,tilt=0;
 switch(name){
  case 'move':n=hasStride<3.2?2:hasStride<4.8?1:7;break;
  case 'stop1':n=6;break;
  case 'stop2':n=2;break;
  case 'arrival':n=f<12.4?0:6;j=f<6?Math.sin(f*.43):0;break;
  case 'hit':n=f<3?6:f<7?2:0;break;
  case 'sweep':n=f<2?1:f<4.6?4:f<7.2?5:f<12?6:1;break;
  case 'barrage':n=f<2?1:f<4.72?4:f<13&&(f-4.72)%3<1.42?5:6;break;
  case 'dive':n=f<2?2:f<4.5?4:f<8.88?7:f<10?5:f<13?6:1;break;
  case 'vortex':n=f<2?1:f<3.7?4:f<5.6?5:f<7.8?3:f<10.3?2:6;break;
  case 'rage':n=f<3?6:f<6?4:f<9?5:f<12?4:0;break;
  case 'ult':n=f<4?0:f<6?4:f<9?5:f<13?4:0;break;
  case 'plant':n=f<4?4:f<10?6:f<14?2:1;break;
  case 'roll':n=f<4?6:f<8?3:f<12?2:1;break;
  case 'feint':n=f<4?4:f<8?7:f<13?3:6;break;
  case 'caught':n=f<4?6:f<9?0:2;break;
  case 'winlose':n=f<8?6:0;break;
  case 'restBlend':n=f<.34?6:f<.67?2:front?0:1;break;
 }
 const base=n===0?1:side;
 return bossCel(g,NEW_CORN_BODY,n,x,y+j,scale*1.24,base,tilt)
}

function rootWorldArt(m,x,y){
 const X=Math.round(x),Y=Math.round(y),enraged=m.hp>0&&m.hp<=m.max*.55;
 rootPoly(cx,'#172c3498',[[X-66,Y+5],[X-44,Y-3],[X+30,Y-6],[X+56,Y],[X+62,Y+7],[X+28,Y+12],[X-42,Y+12]]);
 // Bioluminescent emerald-sea aura & Phase-2 Deep-Tide sigil
 if(m.hp>0){
  cx.save();
  cx.strokeStyle=enraged?'#7ef8c6':'#7ad4b4';cx.lineWidth=enraged?1.8:1.2;
  cx.globalAlpha=enraged?(.55+.25*Math.sin(clock*8)):.32;
  cx.beginPath();cx.ellipse(X,Y+3,56,18,0,0,TA);cx.stroke();
  if(enraged){
   cx.strokeStyle='#ff7c90';cx.setLineDash([5,4]);
   cx.beginPath();cx.ellipse(X,Y+3,64,21,0,0,TA);cx.stroke();cx.setLineDash([]);
  }
  cx.restore();
 }
 const q=m.rootPlan,pose=rootPoseFrame(m);
 if(rootCartoonImg.complete&&rootCartoonImg.naturalWidth===124){
  cx.save();cx.translate(X,Y);cx.imageSmoothingEnabled=false;
  if(m.hp>0&&!worksQuiet.matches){cx.shadowColor=enraged?'#6ef8c4aa':'#5ad8b855';cx.shadowBlur=enraged?12:6}
  if(paintRootBody(m,cx)){}else if(rootWeightPaint(m)){}else if(ROOT_MOTION_SHEET.naturalWidth===864&&ROOT_TURN_SHEET.naturalWidth===1296){
   const dir=m.rootMotion?.angle??rootSeenOct(m)*2,
    [base,inc,mirror]=ROOT_MOTION_ART[dir],cel=rootMotionCel(m);
   if(mirror&&!(dir>=5&&dir<=11))cx.scale(-1,1);
   if(dir>=5&&dir<=11){
    // The far claw stays on the same anatomical arm on this half; do not flip the body.
    const gather=dir===8&&cel!=='idle';
    const left=16+(gather?7:dir-5);
    rootDrawMotionCell(left);
   }else if(!inc&&base===8&&(cel==='load'||cel==='swing'||cel==='land'||cel==='cut')&&rootActionAtlas.naturalWidth===600){
    const phase=cel==='swing'?1:cel==='land'?2:cel==='cut'?3:0;
    cx.drawImage(rootActionAtlas,phase*150,0,150,120,-77,-107,150,120);
   }else{
    let next=ROOT_TURN_SHEET,col=base;
    if(inc){
      next=ROOT_MOTION_SHEET;col=base+(cel==='idle'?0:4);
    }else if(cel==='gather'&&base<4){
      next=ROOT_MOTION_SHEET;col=8+base;
    }else if(cel==='swing'&&base<4){
      next=ROOT_MOTION_SHEET;col=12+base;
    }else if(cel!=='idle'&&base<4){
      col=base+4;
    }
    if(next===ROOT_MOTION_SHEET)rootDrawMotionCell(col);
    else cx.drawImage(next,col*144,0,144,120,-73,-107,144,120);
   }
  }else if(ROOT_TURN_SHEET.naturalWidth===1296){
   const [base,mirror]=ROOT_TURN_MAP[rootSeenOct(m)];
   if(mirror)cx.scale(-1,1);
   if(base===8&&pose>=0&&rootActionAtlas.naturalWidth===600)
    cx.drawImage(rootActionAtlas,pose*150,0,150,120,-77,-107,150,120);
   else cx.drawImage(ROOT_TURN_SHEET,(base<4&&pose>=0?base+4:base)*144,0,144,120,-73,-107,144,120);
  }else cx.drawImage(rootCartoonImg,-64,-98);
  cx.restore();
 }
 rootCoreArt(m,X,Y);
 // Cascading waterfall streams off Root Witch's root-skirt + orbiting glowing crimson spore buds
 if(m.hp>0&&!worksQuiet.matches){
  cx.save();
  const wf=(clock*16)%12;
  for(const wx of [-24,4,26]){
   cx.globalAlpha=.58;
   R(X+wx,Y-16+wf,3,6,'#9cf6ec');R(X+wx+1,Y-22+(wf+6)%12,2,5,'#d6ffff');
   cx.globalAlpha=.42;E(X+wx+1,Y+6,7,2.5,'#a6f4ec');
  }
  for(let i=0;i<(enraged?6:4);i++){
   const a=clock*(enraged?2.8:1.8)+i*TA/(enraged?6:4);
   const bx=X+Math.cos(a)*46,by=Y-38+Math.sin(a)*16;
   cx.globalAlpha=.78;star(bx,by,i%2?'#ff7c90':'#9ef8d2',enraged?2:1.5);
  }
  cx.restore();
 }
 if(m.hit>.01&&!q?.open){
  cx.save();cx.globalAlpha*=Math.min(1,m.hit*7);
  for(const P of [[X-34,Y-14],[X-26,Y-10],[X-29,Y-18]])rootDot(cx,'#f8d091',P[0],P[1],2,1);
  cx.restore();
 }
 rootMoundCue(m,X,Y);
}

function rootAnchorArt(m){
 const X=Math.round(m.x),Y=Math.round(m.y),v=m.rootOwner?.rootPlan?.age??0,k=m.rootReady?rootCT(v,.25,.42):rootCT(m.dead,0,.22);
 if(k<=0)return;
 const C=rootColor,sz=Math.max(5,Math.round(14*k)),t=m.rootRoute;
 cx.save();cx.globalAlpha*=k;
 rootPoly(cx,'#191c2a',[[X-13,Y+2],[X-7,Y-6],[X+5,Y-8],[X+14,Y+1],[X+10,Y+5],[X-11,Y+6]]);
 rootThorn(cx,{x:X-7,y:Y+1},t.a-.85,k*.72,'#8c5752',1);
 rootThorn(cx,{x:X+7,y:Y+1},t.a+.76,k*.73,'#8c5752',1);
 rootPoly(cx,C.solid,[[X-6,Y+1],[X-8,Y-7],[X-4,Y-sz],[X+3,Y-sz-2],[X+7,Y-7],[X+6,Y+1]]);
 rootPoly(cx,C.wood,[[X-5,Y-1],[X-6,Y-7],[X-3,Y-sz+1],[X+2,Y-sz],[X+5,Y-7],[X+5,Y-1]]);
 rootPoly(cx,m.hit>0?'#ffdd9f':'#e9ae87',[[X-3,Y-8],[X-2,Y-sz+3],[X+2,Y-sz+2],[X+3,Y-7],[X,Y-5]]);
 for(let n=0;n<m.max;n++)rootDot(cx,n<m.hp?'#ffe2a3':'#58443f',X-5+n*4,Y+5,3,1);
 cx.restore();
}
function rootImpactArt(m){
 const q=m.rootPlan;if(!q||m.stage!==2)return;
 const A=q.age,C=rootColor;
 if(q.fury)furyRootVeins(m,q);
 if(q.type==='grapple'){
  const r=q.routes[0],o=r.nodes.at(-1),reach=rootCT(A,0,.22),pulled=A>=q.at;
  const a=q.a,ux=Math.cos(a),uy=Math.sin(a);
  const X=m.x+ux*32,Y=m.y+uy*13+4,TX=X+(o.x-X)*reach,TY=Y+(o.y-Y)*reach;
  if(!r.cut){
   const pitch=pulled?1.0:4.5+2*Math.sin((A+.13)*8);
   const pts=rootTrace([X,Y],[X+(TX-X)*.29-uy*pitch,Y+(TY-Y)*.29+ux*pitch],[X+(TX-X)*.65+uy*pitch,Y+(TY-Y)*.65-ux*pitch],[TX,TY],15);
   rootPlait(cx,pts,pulled?1:0);
   if(pulled){
    rootStroke(cx,'#b98365',pts.slice(1,-1),1.22,.75,.82,0,-1);
    for(let j=0;j<4;j++){const k=(A*8+j*.24)%1,P=pts[Math.floor(k*(pts.length-1))];rootDot(cx,'#e6ab79',P[0],P[1]-1,2,1)}
   }
   if(A<.36)rootThorn(cx,{x:TX,y:TY},a,.70,C.wood,1);
  }
 }else if(q.type==='sweep'){
   const u=bound(A/q.live,0,1),a=q.a+q.arcSign*(-q.arc+q.arc*2*u),c=Math.cos(a),s=Math.sin(a),len=railLength(m,a,69,4);
   if(len>14){
    const fore=[m.x+c*len,m.y+s*len-2],
      bx=m.x+c*20,by=m.y+s*14+1,behind=a-q.arcSign*.64;
    const pts=rootTrace([bx,by],[m.x+Math.cos(behind)*43,m.y+Math.sin(behind)*42-7],[fore[0]-c*7-q.arcSign*s*5,fore[1]-s*5+q.arcSign*c*7],fore,13);
    rootPlait(cx,pts,1);
    rootSurgeBloom(cx,{x:fore[0],y:fore[1]+1},a,A,.69,true);
   }
 }else{
  for(const r of q.routes){
   if(q.fury&&r.cut)continue;
   const past=r.marks.filter(n=>A>=n.at&&A-n.at<.54);
   if(!past.length)continue;
   const p=past.at(-1);
   const nodes=r.nodes,at=nodes.findIndex(x=>x.x===p.x&&x.y===p.y);
   if(at>=0){
    const weave=nodes.slice(Math.max(0,at-8),at+1).map(o=>[o.x,o.y+1]);
    rootPlait(cx,weave,1);
   }
   for(const n of past){
    const beat=A-n.at,attack=beat<=.15,amp=attack?.47+.53*Math.sin(beat/.15*Math.PI*.8):1-rootCT(beat,.15,.43);
    rootSurgeBloom(cx,n,r.a,beat,amp,r.red);
   }
  }
 }
}

const BOSS_CARDS={
 crab:{name:'裂壳蟹王',short:'蟹王',id:1,color:'#efbd8b',score:2400,tip:'甲壳型 · 重钳与潮汐'},
 ray:{name:'回声电鳐',short:'电鳐',id:9,color:'#c6b4ff',score:2400,hp:57,pace:33,tip:'放电型 · 双翼与回声'},
 eel:{name:'裂潮骨鳗',short:'骨鳗',id:10,color:'#9ee5d5',score:2400,hp:61,pace:36,tip:'猎游型 · 曲线突进'},
 corn:{name:'糯玉米 · 坠机之神',short:'糯玉米',id:11,color:'#df9ab7',score:3600,hp:310,pace:56,tip:'独立高难 · 紫月狂岚与五式玉米恶作剧'},
 root:{name:'藤根主母',short:'藤根主母',id:12,color:'#bad48d',score:3400,hp:280,pace:36,tip:'扣爪、牵引、潮脉与深栖荆棘齐射'}
};
const BOSS_TRIAL_TUNE=Object.freeze({root:{hp:260,harm:1.15},corn:{hp:290,harm:1.20}});

const bossInfo=m=>BOSS_CARDS[m?.bossKind]||BOSS_CARDS.crab;


// Isolated trial moves. Floor cobs are real objects with opposite responses to stepping and striking.
const CORN_HP=310,CORN_STUDY='corn',CORN_CAP=4;
// User-authored single-facing cels; horizontal reflection is locked on startup, not recalculated on contact.
const CORN_CEL_SIZE=[84,88];
const CORN_CEL_KEYS=["idle","move","hit","sweep","barrage","dive","vortex","rage","ult","winlose","arrival","plant","roll","feint","caught","stop1","stop2"];
const CORN_SURFACE=atob('GSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAXJwAAFycBABcnAQAXJgIAGCYCABgmAwAYJgMAGSUDABklAwAZJQMAGiQDABokAwAaJAIAGyQCABsjAQAbIwEAGyMAABsjAAEbIwABGiMAAhokAAIaJAADGiQAAxklAAMZJQADGSUAAxgmAAMYJgADGCYAAhgnAAIXJwABFycAARklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABokAAAaJAAAGiQAABokAAAaJAAAGiQAABokAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABgmAQAYJgAAGCYAABgmAAAYJgAAGCYAABgmAAAYJgAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAQIZJQEDGSUCAxklAwIZJQMAGCYDABgmAwIYJgIDGCYCAxgmAgMYJgECGSUAARklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQICGSUCAhklAgIZJQICGSUCAhklAwEZJQMBGSUDARklAwEZJQMBGSUDARklAgEZJQICGSUBAhklAAIZJQACGSUAAhklAAIZJQACGSUAARklAAEZJQABGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAQEZJQIBGSUCAhklAwMZJQMDGSUDAxklAwMZJQIEGSUCBBklAQQZJQEEGSUBBBklAQMZJQADGSUAAhklAAEZJQABGSUAARklAAEZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGCYAABgmAAAYJgEAGCYBABgmAgAYJQIAGSUCABklAgAZJQIAGSUCABklAgAaJQIAGiQCABokAQAaJAEAGiQAABokAAAaJAAAGiQAARokAAEaJAACGSQAAhklAAIZJQACGSUAAhklAAIZJQACGSYAAhgmAAIYJgABGCYAARgmAAAYJgAAGCUAABglAAAZJQEAGSUBABklAQAZJQEAGSUBABklAQAZJQEAGSUBABklAQAZJQEAGSUBABolAAAaJQAAGiQAABkkAAAZJAAAGSUAARklAAEZJQABGSUAARklAAEZJQABGSUAARklAAEZJQABGSUAARklAAEZJgAAGSYAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAFigAABYoAQAWJwEAFycCABcnAgAXJgMAGCYDABglAwAZJQMAGiUDABokAwAbJAMAGyMCABsjAgAcIwEAHCIBABwiAAAcIgABGyIAARsjAAIbIwACGiMAAxokAAMZJAADGSUAAxkmAAMYJgADGCcAAxcnAAIXJwACFygAARYoAAEZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAaJAAAGiQAABokAAAaJAAAGiQAABokAAAaJAAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAYJgEAGCYAABgmAAAYJgAAGCYAABgmAAAYJgAAGCYAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQECGSUBAxklAgMZJQMCGSUDABgmAwAYJgMCGCYCAxgmAgMYJgIDGCYBAhklAAEZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUCAhklAgIZJQICGSUCAhklAgIZJQMBGSUDARklAwEZJQMBGSUDARklAwEZJQIBGSUCAhklAQIZJQACGSUAAhklAAIZJQACGSUAAhklAAEZJQABGSUAARklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQEBGSUCARklAgIZJQMDGSUDAxklAwMZJQMDGSUCBBklAgQZJQEEGSUBBBklAQQZJQEDGSUAAxklAAIZJQABGSUAARklAAEZJQABGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABklAAAZJQAAGSUAABcnAAAXJwAAFyYBABcmAQAYJgIAGCYCABglAgAZJQIAGSUCABklAgAaJQIAGiQCABokAgAbJAEAGyQBABsjAAAbIwAAGyMAABojAAEaIwABGiQAAhokAAIZJAACGSUAAhklAAIZJQACGSYAAhgmAAIYJgACGCcAARgnAAEXJwAAGCYAABgmAAAYJgAAGCYBABglAQAZJQEAGSUBABklAQAZJQEAGSUBABklAQAZJQEAGiUBABokAQAaJAAAGiQAABokAAAaJAAAGiQAABokAAEZJAABGSUAARklAAEZJQABGSUAARklAAEZJQABGSUAARkmAAEYJgABGCYAABgmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABUqAAAVKgEAFSkBABYpAgAWKAIAFygDABcnAwAYJwMAGSYDABolAwAbJQMAGyQDABwkAgAcIwIAHSMBAB0iAQAdIgAAHSIAARwiAAEcIwACGyMAAhskAAMaJAADGiUAAxkmAAMYJwADGCgAAxcoAAMXKQACFikAAhYqAAEVKgABGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGiUAABolAAAaJQAAGiUAABolAAAaJQAAGiUAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGCcBABgnAAAYJwAAGCcAABgnAAAYJwAAGCcAABgnAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYBAhkmAQMZJgIDGSYDAhkmAwAYJwMAGCcDAhgnAgMYJwIDGCcCAxgnAQIZJgABGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAgIZJgICGSYCAhkmAgIZJgICGSYDARkmAwEZJgMBGSYDARkmAwEZJgMBGSYCARkmAgIZJgECGSYAAhkmAAIZJgACGSYAAhkmAAIZJgABGSYAARkmAAEZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYBARkmAgEZJgICGSYDAxkmAwMZJgMDGSYDAxkmAgQZJgIEGSYBBBkmAQQZJgEEGSYBAxkmAAMZJgACGSYAARkmAAEZJgABGSYAARkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAZJgAAGSYAABkmAAAWKQAAFigAABcoAQAXKAEAFycCABgnAgAYJwIAGSYCABkmAgAZJgIAGiUCABolAgAbJQIAGyQBABskAQAcJAAAHCMAABsjAAAbJAABGyQAARokAAIaJQACGiUAAhkmAAIZJgACGSYAAhgnAAIYJwACGCgAAhcoAAEXKAABFykAABgnAAAYJwAAGCcAABgnAQAYJwEAGCYBABkmAQAZJgEAGSYBABkmAQAZJgEAGiYBABolAQAaJQEAGiUAABolAAAaJQAAGiUAABolAAAaJQABGiUAARklAAEZJgABGSYAARkmAAEZJgABGSYAARknAAEYJwABGCcAARgnAAAYJwAA');
const CORN_USER_CELS=new Image();


CORN_USER_CELS.src='./media/corn-frames-r1.webp';
function cornRigView(view,turnDir=0){return view==='front'?0:view==='turn'?(turnDir===2?0:1):2}
function cornColumn(f){return bound(Math.floor(f*2+1e-6),0,31)}
function cornCel(g,name,f,x,y,side=1,scale=1,view='side',turnDir=0){
 if(paintCornBody(g,name,f,x,y,side,scale,view,turnDir))return true;
 if(!CORN_USER_CELS.naturalWidth)return false;
 if(name==='restBlend')name='idle';
 const i=CORN_CEL_KEYS.indexOf(name);if(i<0)return false;
 const [w,h]=CORN_CEL_SIZE,v=cornRigView(view,turnDir);
 const r=v*CORN_CEL_KEYS.length+i,col=cornColumn(f),W=Math.round(w*scale),H=Math.round(h*scale);
 g.save();g.imageSmoothingEnabled=false;g.translate(Math.round(x),Math.round(y));
 if(v&&side<0)g.scale(-1,1);
 g.drawImage(CORN_USER_CELS,col*w,r*h,w,h,-Math.round(W/2),-Math.round(h*scale),W,H);
 g.restore();return true
}
function cornContact(m,x,y,z,k,f,side,view,turnDir){
 const index=CORN_CEL_KEYS.indexOf(k);
 if(index<0||m.hp<=0){E(x,y+1,14,2,'#17233899');return}
 const v=cornRigView(view,turnDir),mirror=(v&&side<0)?-1:1,r=v*CORN_CEL_KEYS.length+index;
 const at=(r*32+cornColumn(f))*4;
 const z0=Math.min(5,Math.max(0,z)*.29);
 if(z>10)E(x,y+1,13+Math.min(4,z*.10),2,'#192d3d80');
 const leg=[0,1].map(j=>({x:x+(CORN_SURFACE.charCodeAt(at+j)-32)*mirror,y,z:z0+CORN_SURFACE.charCodeAt(at+2+j)}));
 groundInk(cx,{leg});
}
const CORN_SKILL={
 sweep:{marks:[5],hurt:21,start:5,rest:.23},
 barrage:{marks:[5,8,11],hurt:12,start:5,rest:.27},
 dive:{marks:[9],hurt:27,start:5,rest:.35},
 vortex:{marks:[4],hurt:18,start:4,rest:.31},
 ult:{marks:[4,6,8],hurt:28,start:4,rest:.48},
 rage:{marks:[6],hurt:0,start:6,rest:.18}
};
function cornStartClip(m,type,target){
 const data=CORN_SKILL[type],a=Math.atan2(target.y-m.y,target.x-m.x),hot=!!m.cornRaged;
 if(!data)return false;
 const from={x:m.x,y:m.y},d=dist(from,target);
 let to=null;
 if(type==='dive'){
  to=cornOpenLane(from,a,bound(d+7,28,102),m.r+1);
  if(!to||!cornOnScreen(to.x,to.y,13))return false;
 }
 const s=cornLookOf(m),dx=target.x-m.x;
 if(Math.abs(dx)>12)s.celSide=dx<0?-1:1;
 s.celCandidate=0;s.celDwell=0;
 const face=(type==='rage'||type==='ult'||cornCardinal(target.x-m.x,target.y-m.y)===1)?'front':'side';
 const q={type,data,from,to,a,hot,side:s.celSide||1,face,elapsed:0,frame:0,next:0,beat:type==='barrage'||type==='dive'?(hot?.047:.054):(hot?.052:.060),rage:type==='rage',firstAngle:a,firstTo:to,locked:false};
 m.plan=q;m.stage=1;m.attack=type;m.round++;m.warn=m.time=data.start*q.beat;cornFaceAt(m,a);
 Sound.cue(type==='rage'?'cornBonk':type==='dive'?'cornOops':type==='ult'?'cornReal':type==='vortex'?'cornRattle':'cornPinch');
 return true
}
function cornPickSkill(m,target){
 const d=dist(m,target),hot=!!m.cornRaged,n=m.cornOrder||0;
 // Each pair selects a different range choice. One slot in five keeps the existing reflectable prank game.
 const normal=['barrage','sweep','dive','vortex','prank'],angry=['ult','barrage','dive','sweep','vortex','prank'];
 const list=hot?angry:normal;
 if(!n&&d<87&&cornClassicMove(m,target)){m.cornOrder=1;return true}
 for(let j=0;j<list.length;j++){
  const index=n+j-(n===0?0:1),type=list[(index+list.length)%list.length];
  if(type==='prank'){if(d>102)continue;if(cornClassicMove(m,target)){m.cornOrder=n+j+1;return true}continue}
  if(type==='sweep'&&d>41||type==='dive'&&(d<31||d>120)||type==='vortex'&&d>35||type==='barrage'&&d<27||type==='ult'&&d<43)continue;
  if(cornStartClip(m,type,target)){m.cornOrder=n+j+1;return true}
 }
 return cornStartClip(m,d<=41?'sweep':'barrage',target)
}
function cornFxField(m){return m.cornHazards||(m.cornHazards=[])}
function cornSkillHit(q,pos,r){
 return dist(pos,p)<=r&&sight(pos,p,1)&&(!q.deck||deckMeleeClear(pos,p))
}
function cornSkillEvent(m,q,index){
 const type=q.type,x=m.x,y=m.y,a=q.a;
 if(type==='sweep'){
  const reach=43,ang=Math.atan2(p.y-y,p.x-x);
  if(cornSkillHit({deck:true},m,reach)&&Math.abs(aimGap(ang,a))<=1.14)wounded(q.hot?19:17,'corn',damageFrom(m,'玉米横扫'));
  const field=cornFxField(m);field.push({k:'sweep',x,y,a,age:0,life:.18});Sound.cue('cornSkip');
 }else if(type==='barrage'){
  const off=[-.11,.075,-.035][index],n=q.hot?4:3,v=q.hot?162:150,life=.81*(q.hot?144:131)/v;
  for(let j=0;j<n;j++){
   const b0=a+off+(j-(n-1)*.5)*.265,dx=Math.cos(b0),dy=Math.sin(b0),sx=x+dx*12,sy=y+dy*12;
   if(!sight(m,{x:sx,y:sy},1))continue;
   shots.push({x:sx,y:sy,vx:dx*v,vy:dy*v,t:life,k:9,power:q.data.hurt,col:'#e9aaff',seen:new Set(),cornCorn:true,cornBorn:t,domain:m.domain,origin:damageFrom(m,'玉米弹幕')});
  }
  Sound.cue('cornTwang');
 }else if(type==='dive'){
  const land={x,y,bridgeLayer:m.bridgeLayer,r:m.r};
  if(cornSkillHit({deck:true},land,26))wounded(q.hot?24:22,'corn',damageFrom(m,'俯冲落地'));
  cornFxField(m).push({k:'land',x,y,age:0,life:.23});
  puff(x,y-3,'#cf92ee',10);Sound.cue('cornLand')
 }else if(type==='vortex'){
  cornFxField(m).push({k:'vortex',x,y,age:0,life:.92,next:0,times:[.15,.66],r:33,hot:q.hot});
  Sound.cue('cornRattle')
 }else if(type==='ult'){
  if(!q.drop){const px=p.x,py=p.y,dx=Math.cos(a),dy=Math.sin(a);
   q.drop=[[0,0],[-17,41],[-23,-43]].map(([f,s])=>({x:px+f*dx-s*dy,y:py+f*dy+s*dx})).filter(v=>cornOnScreen(v.x,v.y,13)&&!groundBlocked(v.x,v.y,5)&&sight(m,v,1));
  }
  const at=q.drop[index];if(!at)return;
  // Visible falling objects own their collisions; the floor never shows an answer zone.
  const dropTime=.39;cornFxField(m).push({k:'fall',x:at.x,y:at.y,age:0,life:.59,impact:dropTime,hit:false});
  Sound.cue('cornFlip')
 }else if(type==='rage'){
  puff(x,y-22,'#b999f3',9);Sound.cue('cornBonk')
 }
}
function cornClipStep(m,q,dt){
 q.elapsed=Math.min(q.beat*16,q.elapsed+dt);
 const f=q.elapsed/q.beat;cornCastAlign(m,q,f,dt);q.frame=Math.min(15,Math.floor(f+1e-6));m.stage=f>=q.data.start?2:1;
 if(q.type==='dive'){
  const progress=bound((f-4.5)/4.5,0,1),u=progress*progress*(3-2*progress);
  // One controlled advance after opening the canopy. Native frames already have a flame trail.
  // Keep the same guaranteed legal endpoint and landing hit when the playhead reaches beat 9.
  swim(m,q.from.x+(q.to.x-q.from.x)*u-m.x,q.from.y+(q.to.y-q.from.y)*u-m.y,m.r);
  q.artZ=f<9?12*Math.sin(Math.PI*bound((f-.35)/8.65,0,1)):0;
 }
 while(q.next<q.data.marks.length&&q.frame>=q.data.marks[q.next]){
  const mark=q.next++;cornSkillEvent(m,q,mark)
 }
 if(f>=15.999){
  if(q.rage)m.cornRaged=true;
  m.cornHold={type:q.type,frame:15,side:q.side,face:q.face};
  cornResetMove(m,q.data.rest,'art-rest',true);
 }
 return true
}
function cornTickSkillFields(m,dt){
 for(const e of cornFxField(m)){
  e.age+=dt;
  if(e.k==='fall'&&!e.hit&&e.age>=e.impact){
   e.hit=true;
   if(cornSkillHit({},e,23))wounded(25,'corn',damageFrom(m,'黑玉米坠落'));
   puff(e.x,e.y-3,'#d795ea',10);Sound.cue('cornLand')
  }else if(e.k==='vortex'){
   while(e.next<e.times.length&&e.age>=e.times[e.next]){
    e.next++;
    if(cornSkillHit({},e,e.r))wounded(e.hot?16:14,'corn',damageFrom(m,'紫焰旋涡'));
    Sound.cue('cornClick')
   }
  }
 }
 m.cornHazards=m.cornHazards.filter(e=>e.age<e.life)
}
function cornInkSkills(){
 const m=activeCorn();if(!m)return;
 for(const e of cornFxField(m)){
  const x=Math.round(e.x),y=Math.round(e.y),k=e.age/e.life;
  if(e.k==='fall'){
   if(e.age<e.impact){
    const n=e.age/e.impact,z=9+Math.round((1-n)**1.2*68),X=x+Math.round((1-n)*13),Y=y-z;
    E(x,y,6,2,'#283548a0');
    path('#cb84ee',2,[X+5,Y-19,X+2,Y-9,X-1,Y-4]);path('#f1b9f5',1,[X-2,Y-14,X-2,Y-6]);
    O('#442957',X-6,Y+4,X-7,Y-4,X-2,Y-9,X+5,Y-5,X+7,Y+3,X+3,Y+8,X-3,Y+8);
    P('#9054a4',X-4,Y+3,X-5,Y-3,X-1,Y-6,X+3,Y-4,X+4,Y+4,X,Y+6);
    for(const [i,j] of [[-3,-2],[0,-4],[2,0],[-2,2],[0,4]])R(X+i,Y+j,2,1,'#e8a7ef');
   }else{
    const s=bound((e.age-e.impact)/.20,0,1);
    for(let i=0;i<8;i++){const a=i*TA/8;R(x+Math.round(Math.cos(a)*(3+17*s)),y-3+Math.round(Math.sin(a)*(3+13*s)),s<.5?3:2,2,i%2?'#f1bbe9':'#bf78e3')}
   }
  }else if(e.k==='vortex'){
   const live=(e.age>=.115&&e.age<.235)||(e.age>=.625&&e.age<.745),r=live?e.r:e.r*.77;
   for(let j=0;j<(live?4:2);j++){
    const a=e.age*8+j*TA/(live?4:2),pts=[];
    for(let i=0;i<7;i++){const u=a+i*.12;pts.push(Math.round(x+Math.cos(u)*r),Math.round(y+Math.sin(u)*r))}
    path(live?'#cc9cf9':'#674783',1,pts);
   }
  }else if(e.k==='sweep'){
   // A thin live swipe shows the actual world-space incline. No preview sector.
   const a=e.a-.95+1.9*k,dx=Math.cos(a),dy=Math.sin(a);
   if(Math.abs(dy)>.22&&e.age<.115){
    path('#bd87e2',1,[x+dx*24,y+dy*24-7,x+dx*38,y+dy*38-7]);
   }
  }else if(e.k==='land'){
   for(let j=0;j<7;j++){
    const v=j*TA/7,r=k*20+4;R(x+Math.round(Math.cos(v)*r),y-4+Math.round(Math.sin(v)*r),2,1,'#dba1ed')
   }
  }
 }
}
function cornCurrentCel(m,v){
 const q=m.plan,s=cornLookOf(m),side=q?.side||m.cornHold?.side||s.celSide||-1;
 if(m.hp<=0)return ['winlose',8+Math.floor(bound((.74-(m.dead||0))/.70,0,1)*7),side];
 if(p.hp<=0)return ['winlose',Math.min(7,Math.floor((.70-p.death)/.083)),side];
 if(q?.data)return [q.type,q.frame,side];
 if(v.mode==='art-rest'&&m.cornHold){
  const a=m.cornHold,brace=Math.max(0,(m.recoverTime||.3)-m.time);
  // Finish on the planted pose before returning to the same grounded stance as the gait.
  if(brace<.095)return [a.type,a.frame,side];
  if(m.time>.065){
   if(a.type==='sweep'||a.type==='dive')return [a.type,14,side];
   return ['idle',0,side]
  }
  return ['idle',0,side];
 }
 if(v.mode==='parachute')return ['idle',Math.floor((1-m.intro/1.31)*16),side];
 if(v.mode==='caught')return ['hit',Math.min(15,Math.floor(v.k*16)),side];
 if(v.mode==='hit')return ['hit',Math.min(15,Math.floor((.38-s.hit)/.38*16)),side];
 if(v.mode==='feint')return ['move',Math.min(15,Math.floor(v.k*16)),side];
 if(v.mode==='twist'||v.mode==='skip')return ['move',Math.min(15,Math.floor(v.k*16)),side];
 if(v.mode==='plant'||v.mode==='roll')return ['barrage',Math.min(15,Math.floor(v.k*9)),side];
 if(v.mode==='planted'||v.mode==='rolled')return ['barrage',9+Math.min(6,Math.floor(v.k*7)),side];
 if(v.mode==='waddle')return ['move',Math.floor((m.cornStride||0)*16/50)%16,side];
 if(!m.stage&&!m.intro&&s.stop>0&&s.stop<.151)return ['move',0,side];

 return ['idle',Math.floor(m.anim*2.50)%16,side]
}

function activeCorn(){return (trial&&kingTrial&&trialBoss===CORN_STUDY||domainLiveCorn())?foes.find(m=>m.bossKind===CORN_STUDY&&m.hp>0&&m.intro<=0&&!m.neutral):null}
function cornOnScreen(x,y,pad=10){return x>=camera.x+pad&&x<=camera.x+viewW-pad&&y>=camera.y+pad&&y<=camera.y+viewH-pad}
function cornPods(m){return m.pranks||(m.pranks=[])}
function cornPrankSpots(m,target,hot){
 const a=Math.atan2(target.y-m.y,target.x-m.x),dx=Math.cos(a),dy=Math.sin(a),side=m.trickSide||1,out=[];
 const mods=[[6,31],[-19,-36],[15,-31],[-22,32],[17,47],[-31,-31],[1,49],[-29,-49]];
 for(const [f,s0] of mods){
  const s=s0*side,q={x:Math.round(target.x+dx*f-dy*s),y:Math.round(target.y+dy*f+dx*s)};
  if(dist(p,q)<24||dist(m,q)<22||!cornOnScreen(q.x,q.y,19)||groundBlocked(q.x,q.y,7)||!sight(m,q,2))continue;
  if(out.some(q2=>dist(q,q2)<34)||cornPods(m).some(q2=>q2.state!=='gone'&&dist(q,q2)<24))continue;
  out.push(q);
  if(out.length>=2)break
 }
 return out
}
function cornOpenLane(from,a,limit,r=17){
 const n=railLength(from,a,limit,r);
 return n>=19?{x:from.x+Math.cos(a)*n,y:from.y+Math.sin(a)*n}:null
}
function cornFaceAt(m,a){
 m.lx=Math.cos(a);m.ly=Math.sin(a);m.cornArtAim=[m.lx,m.ly];m.cornClassicFace=cornCardinal(m.lx,m.ly)===1?'front':'side';if(Math.abs(m.lx)>.27)cornLookOf(m).celSide=m.lx<0?-1:1;
 if(Math.abs(m.lx)>=.18){m.artDir=m.lx<0?4:0;m.sideT=0}
}
function cornClassicMove(m,target){
 const hot=m.hp<=m.max*.48,from={x:m.x,y:m.y},a=Math.atan2(target.y-m.y,target.x-m.x),old=m.lastTrick,
  ready=cornPods(m).filter(k=>k.state==='armed'&&cornOnScreen(k.x,k.y,16)&&dist(k,p)>24&&dist(k,p)<123&&sight(k,p,2)&&railLength(k,Math.atan2(p.y-k.y,p.x-k.x),90,4)>30),
  field=cornPods(m).filter(k=>!['return','gone'].includes(k.state));
 ready.sort((x,y)=>dist(x,p)-dist(y,p));
 if(old!=='plant'&&field.length<CORN_CAP&&(!field.length||old==='roll')){
  const placed=cornPrankSpots(m,target,hot).slice(0,CORN_CAP-field.length);
  if(placed.length){
   m.trickSide=-(m.trickSide||1);m.round++;m.lastTrick='plant';m.attack='plant';
   m.plan={type:'plant',from,hot,placed};m.stage=1;m.warn=m.time=hot?.59:.71;
   cornFaceAt(m,a);Sound.cue('cornPinch');return true
  }
 }
 if(ready.length&&old!=='roll'&&(old==='feint'||dist(m,target)>97)){
  const pod=ready[0];pod.state='loaded';pod.wait=hot?.61:.75;pod.life=Math.max(pod.life,pod.wait+.48);
  const podAng=Math.atan2(target.y-pod.y,target.x-pod.x),valid=railLength(pod,podAng,120,4);
  m.round++;m.lastTrick='roll';m.attack='roll';
  m.plan={type:'roll',pod,hot,a:podAng,distance:valid};m.stage=1;m.warn=m.time=pod.wait;
  cornFaceAt(m,Math.atan2(pod.y-m.y,pod.x-m.x));Sound.cue('cornRattle');return true
 }
 // The first hop is deliberately harmless. The second decision is made once, at the change of pose.
 const s=-(m.feintSide||1),side=cornOpenLane(from,a+s*1.19,31,m.r+1)||cornOpenLane(from,a-s*1.19,25,m.r+1);
 if(!side&&!ready.length)return false;
 m.feintSide=s;m.round++;m.lastTrick='feint';m.attack='feint';
 m.plan={type:'feint',from,side:side||from,s,a,hot,visual:0};m.stage=1;m.warn=m.time=hot?.49:.56;
 cornFaceAt(m,a);Sound.cue('cornOops');return true
}
function cornResetMove(m,time=.67,attack='back',hold=false){
 if(!hold)m.cornHold=null;
 if(m.plan?.type==='roll'&&m.plan.pod.state==='loaded'){m.plan.pod.state='armed';m.plan.pod.age=0;}
 m.stage=2;m.plan=null;m.time=time;m.z=0;m.attack=attack;m.recoverTime=time
}
function cornBeginTwist(m,q,target){
 const from={x:m.x,y:m.y},speed=q.hot?.40:.46,
  a=Math.atan2(target.y-m.y,target.x-m.x),n=dist(m,target),approach=bound(n+17,52,q.hot?125:111),
  bend=cornOpenLane(from,a+q.s*.55,Math.min(41,approach*.55),m.r+1)||cornOpenLane(from,a-q.s*.47,Math.min(36,approach*.52),m.r+1);
 if(!bend){cornResetMove(m,.53);return}
 const want={x:target.x+Math.cos(a)*15,y:target.y+Math.sin(a)*15},angle=Math.atan2(want.y-bend.y,want.x-bend.x);
 const edge=cornOpenLane(bend,angle,Math.min(Math.hypot(want.x-bend.x,want.y-bend.y),approach),m.r+1);
 if(!edge||!cornOnScreen(edge.x,edge.y,13)||!sight(from,edge,2)){cornResetMove(m,.54);return}
 m.attack='twist';m.stage=1;m.warn=m.time=speed;
 m.plan={type:'twist',from,bend,to:edge,hot:q.hot,duration:q.hot?.44:.48,elapsed:0,hit:false};
 cornFaceAt(m,Math.atan2(bend.y-m.y,bend.x-m.x));Sound.cue('cornReal')
}
function cornStep(m,target,dt){
 if(m.intro>0){
  m.intro=Math.max(0,m.intro-dt);m.z=54*(m.intro/1.31)**1.2;
  if(!m.intro){m.z=0;m.cool=.60;Sound.cue('cornLand');puff(m.x,m.y,'#a17eac',6)}
  return true
 }
 cornTickSkillFields(m,dt);
 const q=m.plan;
 if(q?.data)return cornClipStep(m,q,dt);
 if(!m.stage&&!m.cornRaged&&m.hp<=m.max*.55&&m.cool<=0&&bossInFrame(m)&&sight(m,target,2))
  return cornStartClip(m,'rage',target);
 if(m.stage===1){
  if(!q){cornResetMove(m,.51);return true}
  if(q.type==='feint'){
   const k=bound(1-m.time/m.warn,0,1),r=ease01(.08,.90,k);
   swim(m,q.from.x+(q.side.x-q.from.x)*r-m.x,q.from.y+(q.side.y-q.from.y)*r-m.y,m.r);
   m.z=14*Math.sin(PI*k);q.visual=k;
  }
  if(m.time>0)return true;
  m.z=0;
  if(q.type==='plant'){
   for(const at of q.placed){
    if(cornPods(m).length>=CORN_CAP||groundBlocked(at.x,at.y,6))continue;
    cornPods(m).push({...at,ox:m.x,oy:m.y,state:'sprout',age:0,life:5.65,hot:q.hot,vx:0,vy:0});
   }
   Sound.cue('cornPlop');cornResetMove(m,q.hot?.32:.43,'planted');return true
  }
  if(q.type==='feint'){cornBeginTwist(m,q,target);return true}
  if(q.type==='roll'){
   if(q.pod.state==='loaded'){
    q.pod.age=0;q.pod.state='rolling';q.pod.life=Math.min(1.04,q.distance/(q.hot?215:185)+.16);
    q.pod.vx=Math.cos(q.a)*(q.hot?215:185);q.pod.vy=Math.sin(q.a)*(q.hot?215:185);
    Sound.cue('cornTwang');
   }
   cornResetMove(m,q.hot?.34:.44,'rolled');return true
  }
  if(q.type==='twist'){m.stage=2;m.time=q.duration;Sound.cue('cornSkip');return true}
  cornResetMove(m,.54);return true
 }
 if(m.stage===2){
  if(q?.type==='twist'){
   const last={x:m.x,y:m.y};q.elapsed=Math.min(q.duration,q.elapsed+dt);
   const k=bound(q.elapsed/q.duration,0,1),at=cornSoftTurn(q,k);
   swim(m,at.x-m.x,at.y-m.y,m.r);
   m.z=7*Math.sin(PI*k);
   const moved=dist(last,m);
   if(moved>.45&&!q.hit&&pointStroke(last,m,p,14)&&sight(m,p,1)){
    q.hit=true;wounded(q.hot?24:21,'corn',damageFrom(m,'冲撞'));puff(p.x,p.y-11,'#d58fbd',7)
   }
   if(moved>.45&&k>.48&&k<.55){Sound.cue('cornClick');puff(m.x,m.y,'#9979bb',5)}
   if(m.time<=0||q.elapsed>=q.duration)cornResetMove(m,q.hot?.51:.64);
   return true
  }
  if(m.time>0)return true;
  const enraged=m.hp<=m.max*.55;
  if(enraged&&p&&p.hp>0&&sight(m,p,1)){
   const ba=Math.atan2(p.y-m.y,p.x-m.x);
   for(const off of [-.24,0,.24])shotFrom(m,ba+off,162,11,2.2);
  }
  m.stage=0;m.cool=enraged?.18:.27;m.attack='';m.cornHold=null;return true
 }
 if(m.cool<=0&&!gstateActive()&&bossInFrame(m)&&dist(m,target)<196&&sight(m,target,2))return cornPickSkill(m,target);
 if(!m.stage&&dist(m,target)<33&&sight(m,target,1)){
  const n=norm(m.x-target.x,m.y-target.y),a=(n.x||n.y)?Math.atan2(n.y,n.x):0;
  const edge=cornOpenLane(m,a,22,m.r+1)||cornOpenLane(m,a+.79,22,m.r+1)||cornOpenLane(m,a-.79,22,m.r+1);
  if(edge){const d=norm(edge.x-m.x,edge.y-m.y),x=m.x,y=m.y;swim(m,d.x*45*dt,d.y*45*dt,m.r);m.cornStride=((m.cornStride||0)+Math.hypot(m.x-x,m.y-y))%50;}
  return true
 }
 return false
}
function cornReflect(m,k,source){
 if(!m||!['armed','loaded','rolling'].includes(k.state)||!sight(source,k,2))return false;
 const aim=Math.atan2(m.y-k.y,m.x-k.x),n=railLength(k,aim,Math.min(155,dist(k,m)+15),4);
 if(n<14&&dist(k,m)>15){
  k.state='gone';puff(k.x,k.y,'#bce7d7',5);Sound.cue('cornClick');return true
 }
 if(!sight(k,m,2)&&n<dist(k,m)*.52){k.state='gone';Sound.cue('cornClick');puff(k.x,k.y,'#bce7d7',5);return true}
 k.state='return';k.age=0;k.life=.78;k.vx=Math.cos(aim)*213;k.vy=Math.sin(aim)*213;k.hot=false;
 Sound.cue('cornFlip');puff(k.x,k.y-6,'#a7eadc',6);return true
}
function cornPhysicalPods(dt,before,wasDash){
 const m=activeCorn();if(!m||!m.pranks?.length)return;
 for(const k of m.pranks){
  if(m.hp<=0)break;
  if(k.state==='gone')continue;
  k.age+=dt;k.life-=dt;
  if(k.life<=0){k.state='gone';continue}
  if(k.state==='sprout'){if(k.age>=.56){k.state='armed';k.age=0;Sound.cue('cornClick')}continue}
  if(k.state==='return'||k.state==='rolling'){
   const n=Math.max(1,Math.ceil(Math.hypot(k.vx,k.vy)*dt/3));
   for(let j=0;j<n&&k.state!=='gone';j++){
    const x=k.x+k.vx*dt/n,y=k.y+k.vy*dt/n;
    if(groundBlocked(x,y,3)){k.state='gone';puff(k.x,k.y,'#9377aa',5);break}
    k.x=x;k.y=y;
    if(k.state==='return'){
     if(dist(k,m)>m.r+5||!sight(k,m,1))continue;
     k.state='gone';const interrupt=t>=(m.prankGuardUntil||0);
     hurt(m,interrupt?8:3,'corn-return');
     if(m.hp>0&&interrupt){m.prankGuardUntil=t+1.65;cornResetMove(m,.98,'caught');note('翻回去了！',.86)}
     Sound.cue('cornBonk');puff(k.x,k.y-11,'#beedd7',9);
    }else if(wasDash&&pointStroke(before,p,k,12)&&sight(p,k,1)){
     cornReflect(m,k,p);break
    }else if(dist(p,k)<10&&sight(k,p,1)){
     k.state='gone';wounded(k.hot?17:14,'corn',damageFrom(m,'踩中玉米陷阱'));Sound.cue('cornPop');puff(k.x,k.y-4,'#d994b1',10);
    }
   }
   continue
  }
  if(!pointStroke(before,p,k,11)||!sight(p,k,1))continue;
  if(wasDash){cornReflect(m,k,p);continue}
  k.state='gone';wounded(k.hot?14:11,'corn',damageFrom(m,'弹跳玉米'));Sound.cue('cornPop');puff(k.x,k.y-5,'#d69bc5',8)
 }
 m.pranks=m.hp>0?m.pranks.filter(k=>k.state!=='gone'):[]
}
function cornShotPods(s){
 const m=activeCorn();if(!m?.pranks?.length)return false;
 const k=m.pranks.find(k=>['armed','loaded','rolling'].includes(k.state)&&dist(k,s)<=7&&sight(k,s,1));
 if(!k||!cornReflect(m,k,s))return false;
 // Piercing shots retain their shot identity, but cannot bounce the same object twice.
 if(s.k!==2&&!s.returnable){s.t=0;return true}
 return false
}
function cornMeleePods(from,a,id,empowered){
 const m=activeCorn();if(!m?.pranks?.length)return;
 for(const k of m.pranks){
  if(!['armed','loaded','rolling'].includes(k.state))continue;
  const x=k.x-from.x,y=k.y-from.y,co=Math.cos(a),si=Math.sin(a),d=Math.hypot(x,y);
  const hit=id===4?d<=(empowered?64:ADD_GEAR[4].reach)&&Math.abs(aimGap(Math.atan2(y,x),a))<=(empowered?1.24:.93):
   x*co+y*si>=0&&x*co+y*si<=ADD_GEAR[id].reach&&Math.abs(y*co-x*si)<=9;
  if(hit)cornReflect(m,k,from)
 }
}
function cornVisual(m){
 const q=m.plan,hot=m.hp<=m.max*.48&&m.hp>0,dir=m.clook?.dir??(p?cornCardinal(p.x-m.x,p.y-m.y):1),left=dir===0;
 const f=Math.floor((m.clook?.stride||0)/6.6)%4;
 let mode='idle',k=.49,hop=false;
 if(m.hp<=0){mode='caught';k=1}
 else if(m.intro>0){mode='parachute';k=1-m.intro/1.31;hop=true}
 else if(m.stage===1){
  k=1-bound(m.time/m.warn,0,1);mode=m.attack;
  if(mode==='feint')hop=true
 }else if(m.stage===2){
  k=q?.duration?bound(q.elapsed/q.duration,0,1):1-bound(m.time/(m.recoverTime||.6),0,1);
  mode=m.attack==='twist'?'skip':m.attack;
 }else if((m.clook?.hit||0)>0){mode='hit';k=1-m.clook.hit/.38}
 else if(m.clook?.walk)mode='waddle';
 return {frame:f,mode,beat:Math.min(5,Math.floor(k*6)),hot,left,hop,k,dir}
}
function cornPrankInk(c){
 const m=activeCorn();if(!m?.pranks?.length)return;
 for(const k of m.pranks){
  if(k.state==='gone'||k.x<camera.x-36||k.x>camera.x+viewW+36||k.y<camera.y-24||k.y>camera.y+viewH+24)continue;
  let x=k.x,y=k.y,z=0;
  if(k.state==='sprout'){
   const u=bound(k.age/.56,0,1);x=k.ox+(k.x-k.ox)*u;y=k.oy+(k.y-k.oy)*u;z=Math.sin(PI*u)*24
  }else if(k.state==='rolling'||k.state==='return')z=Math.abs(Math.sin(k.age*25))*4;
  else if(k.state==='loaded'){x+=Math.sin(k.age*39)*2;z=Math.abs(Math.sin(k.age*18))*2}
  const X=Math.round(x),Y=Math.round(y-z),safe=k.state==='return',shake=k.state==='loaded';
  E(X,Math.round(y),7,2,'#13222fbc');
  if(safe){
   const d=norm(k.vx,k.vy);path('#75c9c5',2,[X-d.x*14,Y-7-d.y*10,X-d.x*3,Y-7-d.y*3]);
   R(X-Math.round(d.x*16),Y-9-Math.round(d.y*14),2,2,'#dbf6dd')
  }
  const sway=(k.state==='rolling'||safe)?Math.round(Math.sin(k.age*23)*2):0,shade=safe?'#437f7f':shake?'#96728c':'#654763';
  O(shade,X-5,Y-4,X-6+sway,Y-10,X-2+sway,Y-15,X+4+sway,Y-14,X+7,Y-7,X+4,Y-3);
  P(safe?'#90d5c6':'#aa77a0',X-4+sway,Y-10,X-1+sway,Y-13,X+3+sway,Y-13,X+4,Y-11,X,Y-11,X-2,Y-8);
  for(const [a,b0] of [[-1,-11],[2,-10],[-3,-8],[0,-7],[3,-6]]){
   R(X+a,Y+b0,2,2,safe?'#5b9c99':'#302534');R(X+a,Y+b0,1,1,safe?'#e0f6e1':shake?'#ffe1ca':'#d6a6be')
  }
  P(safe?'#6fad9a':'#89758d',X-1,Y-3,X-6,Y-6,X-8,Y-9,X-7,Y-3,X-2,Y-1,X+4,Y-2,X+7,Y-6,X+4,Y-5);
  if(shake){R(X+7,Y-12,1,3,'#ffeaba');R(X-8,Y-10,1,2,'#ffeaba')}
 }
}
function cornSeparationFX(m,x,y,z,view,frontLayer){
 const q=m.plan;if(!q?.data||m.hp<=0)return;
 const f=q.elapsed/q.beat,a=q.a,dx=Math.cos(a),dy=Math.sin(a);
 const lit='#db9af7',mid='#a66ad3',dark='#664385';
 if(q.type==='dive'){
  if(f<4.55&&!frontLayer)cornParachute(x,y-z-78,.60+f*.045,true);
  if(f>=4.8&&f<8.9&&!frontLayer){
   const Y=y-z-27;
   path(dark,4,[x-dx*40,Y-dy*37+12,x-dx*20,Y-dy*17+6,x-dx*4,Y]);
   path(mid,2,[x-dx*35,Y-dy*31+10,x-dx*16,Y-dy*13+5,x-dx*5,Y+1]);
   path(lit,1,[x-dx*26,Y-dy*22+5,x-dx*13,Y-dy*10+3]);
   for(let i=0;i<3;i++)R(Math.round(x-dx*(15+9*i)),Math.round(Y-dy*(14+9*i)+Math.sin(i*2+f)*5),2,1,lit);
  }
 }else if(q.type==='sweep'&&view==='front'&&f>=5&&f<9&&frontLayer){
  const k=bound((f-5)/4,0,1),c=a-1.10+k*2.1,pts=[],rim=[];
  for(let j=0;j<7;j++){
   const d=c-.74+j*.22,n=22+j*2.5;
   pts.push(x+Math.cos(d)*n,y-14+Math.sin(d)*n);
   rim.push(x+Math.cos(d)*(n-2),y-15+Math.sin(d)*(n-2));
  }
  path(dark,4,pts);path(mid,2,pts);path(lit,1,rim)
 }else if((q.type==='vortex'||q.type==='rage')&&f>=3&&f<13.8){
  const step=f*.62,front=frontLayer?0:PI,dist0=q.type==='vortex'?23:24;
  for(let i=0;i<2;i++){
   const pts=[],k=front+step+i*.74;
   for(let j=0;j<7;j++){
    const b0=k+j*.17,r=dist0+i*2;
    pts.push(x+Math.cos(b0)*r,y-z-14-i*13+Math.sin(b0)*8);
   }
   path(dark,2.5,pts);path(i===1?lit:mid,1,pts);
   if(i===1&&!frontLayer)star(pts[4],pts[5],lit,2)
  }

 }
}

function cornActualView(m,v){
 const s=cornLookOf(m);
 if(m.hp<=0||p.hp<=0||m.intro>0||(m.openFace>0&&!m.stage))return 'front';
 if(m.plan?.data)return m.plan.face||'side';
 if(m.cornHold)return m.cornHold.face||'side';
 if(m.stage&&m.cornClassicFace)return m.cornClassicFace;
 if(s.turnShow>0)return 'turn';
 return s.dir===1?'front':'side';
}
function drawCorn(m,x,y){
 if(furyCornArt(m,x,y))return;
 const v=cornVisual(m),z=(m.z||0)+(m.plan?.artZ||0),c= (p&&cornCurrentCel(m,v))||['idle',0,-1],face=cornActualView(m,v);
 if(v.mode==='parachute'&&m.hp>0)cornParachute(x,y-z-96,m.intro/1.31,false);
 if(v.mode==='feint'&&m.hp>0&&v.k>.14&&v.k<.64)cornParachute(x,y-z-92,.65+v.k*.26,true);
 const old=cx.globalAlpha;if(m.hp<=0)cx.globalAlpha=m.dead>.14?1:bound(m.dead/.14,0,1);
 const a=face==='turn'?cornLookOf(m):null;
 const f=a?(a.turnIntoFront?(a.turnShow>.054?2:5):(a.turnShow>.054?4:1)):c[1];
 let k=c[0],beat=f;
 const look=cornLookOf(m);
 if(v.mode==='parachute'){k='arrival';beat=bound((1-m.intro/1.31)*16,0,15.5)}
 else if(!m.stage&&(v.mode==='idle'||v.mode==='waddle')){
  if(look.walk&&look.stop<.015){k='move';beat=(look.stride/26.4)*16;m.cornDrawStride=beat}
  else if(m.cornDrawStride!=null&&look.stop>0&&look.stop<.143){k=look.stop<.066?'stop1':'stop2';beat=m.cornDrawStride}
  else {k='idle';beat=m.anim%3.23>2.98&&m.anim%3.23<3.09?12:0;m.cornDrawStride=null}
 }else if(v.mode==='art-rest'&&m.cornHold){k='restBlend';beat=bound(1-m.time/Math.max(.14,m.recoverTime),0,1);m.cornDrawStride=null}
 else if(m.plan?.data){beat=bound(m.plan.elapsed/m.plan.beat,0,15.5);m.cornDrawStride=null}
 else if(v.mode==='plant'||v.mode==='planted'){k='plant';beat=c[1]}
 else if(v.mode==='roll'||v.mode==='rolled'){k='roll';beat=c[1]}
 else if(v.mode==='feint'||v.mode==='skip'){k='feint';beat=Math.floor(v.k*15)}
 else if(v.mode==='caught'&&m.hp>0&&p.hp>0){k='caught';beat=Math.floor(v.k*15)}
 const nearMid=face==='turn'&&a?.turnIntoFront&&a.turnShow<.029?2:0;
 cornContact(m,x,y,z,k==='restBlend'?(beat<.34?'stop1':beat<.67?'stop2':'idle'):k,k==='restBlend'?0:beat,c[2],face,nearMid);
 // Upgraded Corn Boss aura, Red Moon Phase-2 halo & orbiting dark-violet flame kernels
 const cornEnraged=m.hp>0&&(m.cornRaged||m.hp<=m.max*.55);
 if(m.hp>0){
  cx.save();
  if(cornEnraged){
   cx.globalAlpha=.34+.14*Math.sin(clock*5);
   cornMoon(cx,Math.round(x),Math.round(y-z-56),26);
   cx.globalAlpha=.62+.22*Math.sin(clock*9);
   cx.strokeStyle='#ff6b92';cx.lineWidth=1.8;
   cx.beginPath();cx.ellipse(x,y+1,38,13,0,0,TA);cx.stroke();
  }
  cx.globalAlpha=.48+.18*Math.sin(clock*6);
  cx.strokeStyle='#c97aff';cx.lineWidth=1.3;
  cx.beginPath();cx.ellipse(x,y+1,29,10,0,0,TA);cx.stroke();
  cx.restore();
 }
 cornSeparationFX(m,x,y,z,face,false);
 cx.save();
 if(m.hp>0&&!worksQuiet.matches){cx.shadowColor=cornEnraged?'#ff5a88aa':'#c46eff77';cx.shadowBlur=cornEnraged?13:7}
 cornCel(cx,k,beat,x,y-z,c[2],1,face,nearMid);
 cx.restore();
 if(m.hp>0&&!worksQuiet.matches){
  cx.save();
  const cnt=cornEnraged?5:3;
  for(let i=0;i<cnt;i++){
   const a=clock*(cornEnraged?3.6:2.3)+i*TA/cnt;
   const kx=x+Math.cos(a)*32,ky=y-z-32+Math.sin(a)*11;
   E(kx,ky,3.5,2.5,'#261036');R(kx-1.5,ky-1.5,3,2,cornEnraged?'#ff70a2':'#d488ff');
   star(kx,ky-2,cornEnraged?'#ffe0a6':'#f4c4ff',1);
  }
  cx.restore();
 }
 cornSeparationFX(m,x,y,z,face,true);cx.globalAlpha=old;
}

function cornMoon(c,x,y,r){
 const old=b;b=c;
 E(x,y,r,r,'#542f47');E(x-1,y-1,r-2,r-2,'#9a4e61');E(x-2,y-2,r-4,r-4,'#b8646a');
 for(const [dx,dy,z] of [[-5,-6,5],[3,4,4],[-6,4,3],[5,-5,3],[-1,8,3],[1,-5,2]])E(x+dx*r/16,y+dy*r/16,Math.max(2,Math.round(z*r/16)),Math.max(2,Math.round(z*r*.68/16)),'#995262');
 path('#d27d79',1,[x-r+3,y-3,x-r+6,y-9,x-r+11,y-12,x-1,y-r+3]);b=old
}


const REEF_MOVES={rails:'并翼电廊',waveRing:'回声电环',zig:'折线猎游',tail:'翻尾回扫'};

let cohortTurn=null,cohortGap=0,cohortCount=0;
const finalCohortSize=()=>!trial&&w===4&&pressure>=2?(pressure>=3?3:2):1;
function cohortRoster(n){
 // High-pressure laps alternate the extra solo visitor in wave 2; the finale adds the other one.
 return n===2?['crab','ray']:['crab','ray','eel']
}
function formationPoints(n){
 const pool=[],oldPhase=(pressure*7%16)*PI/16;
 const take=(x,y)=>{
  x=Math.round(x);y=Math.round(y);
  const dist0=Math.hypot(x-p.x,y-p.y);
  if(dist0<103||patrolSpawnBlocked(x,y,17))return;
  const a=Math.atan2(y-p.y,x-p.x),vis=x>=camera.x+19&&x<camera.x+viewW-19&&y>=camera.y+23&&y<camera.y+viewH-16;
  const weight=(vis?23:0)+(sight(p,{x,y},1)?9:0)-Math.abs(dist0-132)*.23;
  pool.push({x,y,a,weight})
 };
 for(const r of [112,136,157,184,215,240])for(let i=0;i<36;i++){
  const a=oldPhase+i*TA/36;take(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r)
 }
 // Isolated map edges still have the original legal dry gates to fall back to.
 for(const [x,y] of (p.x>=OUTER_EDGE?gates.concat(OUTER_GATES):gates))take(bound(x,X0+20,X1-20),bound(y,Y0+20,Y1-20));
 const picked=[];
 for(let i=0;i<n;i++){
  const align=oldPhase+i*TA/n;
  let next=null,value=-Infinity;
  for(const c of pool){
   const separation=picked.length?Math.min(...picked.map(s=>dist(s,c))):183;
   if(separation<52)continue;
   const angle=picked.length?Math.min(...picked.map(s=>Math.abs(angGap(c.a,s.a)))):PI;
   const score=c.weight+22*Math.cos(c.a-align)+Math.min(8,separation*.038)+11*angle;
   if(score>value){next=c;value=score}
  }
  if(!next)return [];
  picked.push(next)
 }
 return picked
}
function queueCohort(n){
 // Spend these normal wave slots as a group: the final kill still uses the ordinary wave settlement.
 const sites=formationPoints(n);
 if(sites.length!==n)return false;
 const roster=cohortRoster(n);
 for(let i=0;i<n;i++){
  const {x,y}=sites[i],bossKind=roster[i];
  gateArrivals.push({j:BOSS_CARDS[bossKind].id,boss:true,bossKind,rad:16,x,y,gx:x,gy:y,t:GATE_WARNING,cohort:n,cohortIndex:i})
 }
 sp+=n;
 // Only leftover enemy hazards from the cleared wave, not the player's outgoing shots or deployables.
 shots=shots.filter(s=>s.k!==9);spineBeds=[];inkBeds=[];
 note(n===2?'终潮 · 双首领集结':'终潮 · 三首领集结',1.45);return true
}
function cohortActive(m){return m.stage===1||m.stage===2&&!!m.plan}
function updateCohort(target,dt){
 cohortTurn=null;cohortCount=0;
 if(finalCohortSize()<2)return;
 const team=foes.filter(m=>m.hp>0&&m.cohort);
 cohortCount=team.length;
 if(team.length<2)return;
 // Only one major move owns the window. Recovery does not lock the other bosses.
 if(team.some(cohortActive)){cohortGap=t+(pressure>=5?.09:.20);return}
 if(t<cohortGap||gstateActive())return;
 const ready=team.filter(m=>{
  if(m.stage!==0||m.freeze>dt||m.cool>dt+.001)return false;
  if(kiteReady(m,target)&&(!m.shell||m.shell<=.28))return true;
  if(!bossInFrame(m))return false;
  const crab=m.bossKind==='crab',range=crab?175:m.bossKind==='ray'?153:118;
  const cut=target===p&&m.hp<=m.max*.48&&m.cutRead&&t>=m.cutRead.after&&m.cutRead.t>=CUT_TIME-dt*2&&m.cutRead.n>=41;
  return (!crab||m.shell<=.28)&&dist(m,target)<(cut?190:range)&&sight(m,target,2)
 });
 ready.sort((a,b)=>(a.cohortLast??-1)-(b.cohortLast??-1)||a.cohortIndex-b.cohortIndex);
 cohortTurn=ready[0]||null
}
function mixedBusy(m){
 if(!areaRun||areaRun.phase!=='boss')return false;
 return foes.some(q=>q!==m&&q.hp>0&&q.boss&&!q.neutral&&!!q.domain!==!!m.domain&&dist(m,q)<280&&(q.stage===1||q.stage===2&&(q.plan||q.rootPlan)));
}
function bossMayOpen(m){if(mixedBusy(m))return false;return !m.cohort||cohortCount<=1||cohortTurn===m}
function markBossOpen(m,wind){
 if(m.cohort)m.cohortLast=t;
 return m.cohort?Math.max(.77,wind*(m.cohort>=3?.83:.90)):wind
}
function bossRecover(m,rest){
 return m.cohort?Math.max(.33,rest*(m.cohort>=3?(pressure>=5?.63:.78):.86)):rest
}
function packLife(info,pace,team){
 const hm=1.22*(difficulty==='hard'?1.15:1)*(heatOn('hBoss')?1.40:1)*(1+heatLevel()*.024),rm=bossRush?1.20:1;
 if(!team)return Math.round(((info.hp||63)+pace.boss+Math.min(260,Math.round(pressure*32+pressure*pressure*5.5)))*hm*rm);
 // Offset the extra target count rather than multiplying the max-HP curve by two or three.
 return Math.round(((info.hp||63)+pace.boss+Math.min(115,Math.round(pressure*18+pressure*pressure*2.4)))*(team===2?.86:.71)*hm*rm)
}


function bossInFrame(m){
 return m.x>=camera.x+4&&m.x<=camera.x+viewW-4&&m.y>=camera.y+12&&m.y<=camera.y+viewH-2
}
function bossDockKind(wave,i,lap){
 if(wave===4&&i===12)return 'crab';
 if(lap>0&&wave===2&&i===9)return lap%2?'ray':'eel';
 return '';
}

// A single predictive move, only for the hard game after a sustained actual retreat.
// Never tracks after lock. Both the player escape candidate and the boss path use map geometry.
const CUT_TIME=.84,CUT_COOLDOWN=6.8;
function pursuitProfile(m,target,dt,px,py){
 if(trial||m.domain||(!pressure&&difficulty!=='hard')||m.hp>m.max*.48||p.hp<=0)return false;
 if(target!==p){if(m.cutRead){m.cutRead.t=0;m.cutRead.n=0}return false}
 const d=dist(m,p),active=!gstateActive()&&bossInFrame(m)&&d>=48&&d<=190&&sight(m,p,2);
 const rec=m.cutRead||(m.cutRead={t:0,n:0,x:0,y:0,after:0});
 if(t<rec.after)return false;
 const vx=p.x-px,vy=p.y-py,v=Math.hypot(vx,vy),away=v&&d?((p.x-m.x)*vx+(p.y-m.y)*vy)/(d*v):0;
 if(!active||p.dash>0||m.freeze>0||v<34*dt||v>140*dt||away<.18){
  rec.t=Math.max(0,rec.t-3*dt);rec.n=Math.max(0,rec.n-245*dt);return false
 }
 const x=vx/v,y=vy/v;
 if(rec.t>.075&&rec.x*x+rec.y*y<.84){rec.t=0;rec.n=0;rec.x=x;rec.y=y}
 if(rec.t<.001){rec.x=x;rec.y=y}
 else{
  const dir=norm(.90*rec.x+.10*x,.90*rec.y+.10*y);
  rec.x=dir.x;rec.y=dir.y
 }
 rec.t=Math.min(1.2,rec.t+dt);rec.n=Math.min(124,rec.n+v);
 if(rec.t<CUT_TIME||rec.n<42||m.stage||m.cool>.001||m.shell>.26||!bossMayOpen(m))return false;
 const plan=buildCutPlan(m,rec.x,rec.y);
 if(!plan){rec.after=t+.44;rec.t=0;rec.n=0;return false}
 rec.after=t+CUT_COOLDOWN;rec.t=0;rec.n=0;rec.fired=(rec.fired||0)+1;
 m.plan=plan;m.attack=plan.type;m.stage=1;m.warn=m.time=markBossOpen(m,plan.type==='ram'?1.01:plan.type==='rails'?.98:1.04);
 m.lx=plan.dx;m.ly=plan.dy;m.release='';m.cdLabel='';m.follow='';
 if(Math.abs(plan.dx)>.24){m.artDir=plan.dx<0?4:0;m.sideT=0}
 if(plan.type==='ram')m.rush=true;
 Sound.cue(plan.type==='ram'?'kingCut':plan.type==='rails'?'rayCut':'eelCut');
 return true
}
function safeCutExit(paths,headX,headY){
 const start={x:p.x,y:p.y};
 // Ordinary steering, no evasion skill required. If shore/pillars block both sides, never commit.
 for(const sign of [-1,1])for(const ahead of [0,9]){
  const stop={x:start.x-headY*sign*35+headX*ahead,y:start.y+headX*sign*35+headY*ahead};
  if(groundBlocked(stop.x,stop.y,6)||!walkSight(start,stop,6))continue;
  if(paths.every(seg=>!pointStroke(seg.a,seg.b,stop,seg.r+4)||!sight(seg.a,stop,1)))return true
 }
 return false
}
function buildCutPlan(m,hx,hy,long=false){
 const source={x:m.x,y:m.y},p0={x:p.x,y:p.y};let aim=null;
 for(const n of (long?[14,8,0]:[38,31,24,17])){
  const q={x:p.x+hx*n,y:p.y+hy*n};
  if(!groundBlocked(q.x,q.y,6)&&walkSight(p0,q,6)){aim=q;break}
 }
 if(!aim)return null;
 const A=Math.atan2(aim.y-m.y,aim.x-m.x),dx=Math.cos(A),dy=Math.sin(A),d=dist(m,p),cross=dx*hy-dy*hx,side=Math.abs(cross)>.09?(cross>0?1:-1):((m.id&1)?1:-1);
 const kind=m.bossKind||'crab', extra=long?bound(d-102,56,kind==='ray'?134:126):kind==='ray'?65:kind==='crab'?86:84,lead=railLength(source,A,extra,m.r+2);
 if(lead<18)return null;
 const launch={x:source.x+dx*lead,y:source.y+dy*lead};
 let q;
 if(kind==='crab'){
  const len=railLength(launch,A,Math.min(long?180:158,d+148-lead),m.r+2);
  if(len<Math.max(55,long?(d-lead)*.76:d*.73))return null;
  const to={x:launch.x+dx*len,y:launch.y+dy*len};
  if(!safeCutExit([{a:launch,b:to,r:m.r+2}],hx,hy))return null;
  q={type:'ram',source:launch,to,len,progress:0,hit:false,travel:.47}
 }else if(kind==='ray'){
  const paths=[];
  for(const off of [-2,18]){
   const shift=off*side,a={x:launch.x-dy*shift,y:launch.y+dx*shift};
   if(isBlock(a.x,a.y,3)||!sight(launch,a,2))continue;
   const len=railLength(a,A,Math.min(long?227:198,d+157-lead),8);
   if(len<Math.max(63,long?(d-lead)*.78:d*.72))continue;
   paths.push({a,b:{x:a.x+dx*len,y:a.y+dy*len},r:8})
  }
  if(!paths.length||!safeCutExit(paths,hx,hy))return null;
  q={type:'rails',paths}
 }else{
  // Try either side of the pump housing before winding up. If neither turn clears a corner, do not force it.
  for(const turn of [side,-side]){
   const paths=[],angles=long?[A+turn*.13,A-turn*.24]:[A+turn*.32,A-turn*.42];let cursor=launch;
   for(let i=0;i<2;i++){
    const degrees=angles[i],len=railLength(cursor,degrees,long?(i?111:105):(i?90:88),m.r+2);
    if(len<27)break;
    const end={x:cursor.x+Math.cos(degrees)*len,y:cursor.y+Math.sin(degrees)*len};
    paths.push({a:cursor,b:end,r:m.r+2,len});cursor=end
   }
   const total=paths.reduce((n,o)=>n+o.len,0);
   if(paths.length!==2||total<Math.max(80,long?(d-lead)*.86:d*.80)||!safeCutExit(paths,hx,hy))continue;
   q={type:'zig',paths,total,position:0,hit:false};break
  }
  if(!q)return null;
 }
 return {...q,phase:true,flank:true,dx,dy,aim,lead:{source,launch}}
}
function chaseLead(m,q){
 if(!q?.lead)return true;
 const {source,launch}=q.lead,k=bound(1-m.time/m.warn,0,1),ease=k*k*(3-2*k),
   x=source.x+(launch.x-source.x)*ease,y=source.y+(launch.y-source.y)*ease;
 swim(m,x-m.x,y-m.y,m.r);
 // Never snap into the firing point if another terrain interaction interrupted the lead-in.
 return m.time>0||dist(m,launch)<3.5
}


function reefRelease(m){
 m.shell=0;m.plan=null;m.stage=2;m.time=.91;m.cdLabel='失衡';m.release='';m.follow='';
 ring(m.x,m.y,bossInfo(m).color,31,.38);Sound.cue('kingOpen')
}
function reefPlan(m,target){
 const victim=target;target=castLead(victim,m.bossKind==='ray'?.24:.16,m.bossKind==='ray'?20:13);
 const kind=m.bossKind==='ray'?'ray':'eel',phase=m.hp<=m.max*.48;
 const turn=m.round++||0,origin={x:m.x,y:m.y},A=Math.atan2(target.y-m.y,target.x-m.x),div=dist(m,target),
   dx=Math.cos(A),dy=Math.sin(A),side=turn%4<2?1:-1;
 let q;
 if(kind==='ray'){
  if(turn%2===0){
   const paths=[];
   for(const gap of [-20,20]){
    const offset=gap+side*(phase?16:14),x=m.x-dy*offset,y=m.y+dx*offset;
    if(isBlock(x,y,3))continue;
    const a={x,y},r=phase?8:7,len=railLength(a,A,Math.min(153,Math.max(100,div+29)),r);
    if(len>45)paths.push({a,b:{x:x+dx*len,y:y+dy*len},r});
   }
   if(paths.length>0)q={type:'rails',paths};
  }
  if(!q){
   const l=railLength(origin,A,Math.min(div,127),2);
   q={type:'waveRing',x:m.x+dx*l,y:m.y+dy*l,r:phase?51:45,inner:9};
  }
 }else{
  const forced=m.follow==='tail';
  if(!forced&&(turn%2===0||div>73)){
   const arr=[],r=m.r;let node=origin;
   const angles=[A+side*.30,A-side*.66];
   for(let k=0;k<2;k++){
    let len=bodyCastLength(m,node,angles[k],(phase?78:67)-(k?4:0),m.r+.12);
    if(len<22)break;
    const b={x:node.x+Math.cos(angles[k])*len,y:node.y+Math.sin(angles[k])*len};
    arr.push({a:node,b,r:r+2,len});node=b;
   }
   if(arr.length&&arr.some(s=>pointStroke(s.a,s.b,victim,27)))q={type:'zig',paths:arr,position:0,total:arr.reduce((n,p)=>n+p.len,0),hit:false};
  }
  if(!q&&div>(phase?65:58)){m.round=Math.max(0,m.round-1);m.cool=.27;return false}
  if(!q)q={type:'tail',x:m.x,y:m.y,a:A,r:phase?66:59,half:phase?1.11:1.02,side,forced};
 }
 q.phase=phase;m.attack=q.type;m.plan=q;m.stage=1;m.release='';m.cdLabel='';m.follow='';
 m.warn=m.time=markBossOpen(m,q.type==='rails'?(phase?.91:1.03):q.type==='waveRing'?(phase?.91:1.09):q.type==='zig'?(phase?.92:1.00):q.forced?.90:.96);
 m.lx=dx;m.ly=dy;
 if(Math.abs(dx)>.24){m.artDir=(q.type==='tail'?dx>0:dx<0)?4:0;m.sideT=0}
 Sound.cue(kind==='ray'?'rayWind':'eelWind')
}
function travelPoint(s,k){return {x:s.a.x+(s.b.x-s.a.x)*k,y:s.a.y+(s.b.y-s.a.y)*k}}
function pulseSlice(s,k,prior=k){
 return {a:travelPoint(s,Math.min(prior,Math.max(0,k-.15))),b:travelPoint(s,k),r:s.r}
}
function reefHits(path,target){
 const {a,b,r}=path,dx=b.x-a.x,dy=b.y-a.y,h=dx*dx+dy*dy,k=((target.x-a.x)*dx+(target.y-a.y)*dy)/h;
 return k>=0&&k<=1&&pointStroke(a,b,target,r)&&sight(a,target,1)
}
function ringFront(q,k){return Math.min(q.r,13+(q.r-13)*k)}
function reefRingHit(q,target,k,old=k){
 const d=dist(q,target);return d>=Math.max(q.inner,ringFront(q,old)-7)&&d<=ringFront(q,k)&&sight(q,target,1)
}
function tailFront(q,k){return q.a+q.half*q.side*(k*2-1)}
function reefTailHit(q,target,k,old=k){
 const angle=Math.atan2(target.y-q.y,target.x-q.x),a=tailFront(q,(k+old)*.5),end=tailFront(q,k);
 return dist(q,target)<=q.r&&Math.abs(angGap(angle,a))<=.23+Math.abs(end-a)&&
  Math.abs(angGap(angle,q.a))<=q.half+.08&&sight(q,target,2)
}
function reefStep(m,target,dt){
 if(m.stage===1){
  if(!chaseLead(m,m.plan)){m.stage=2;m.time=.92;m.plan=null;m.release='';return true}
  if(m.time>0)return true;
  const q=m.plan;m.stage=2;m.release=q?.type||'';m.cdLabel='';
  if(!q){m.time=.7;return true}
  Sound.cue(m.bossKind==='ray'?'rayFire':'eelFire');
  q.elapsed=0;q.hit=false;
  if(q.type==='zig'){q.duration=q.flank?.61:q.phase?.49:.53;m.time=q.duration;return true}
  q.duration=q.type==='rails'?(q.flank?.46:.38):q.type==='waveRing'?.42:.30;
  m.time=q.duration;return true
 }
 if(m.stage===2){
  const q=m.plan;
  if(q?.type==='zig'){
   let left=Math.min(q.total-q.position,q.total*dt/q.duration);
   for(const s of q.paths){
    const prior=q.paths[0]===s?0:q.paths[0].len;
    if(q.position>=prior+s.len-.001||left<=.001)continue;
    const inc=Math.min(left,prior+s.len-q.position),k=(q.position+inc-prior)/s.len;
    const old={x:m.x,y:m.y},x=s.a.x+(s.b.x-s.a.x)*k,y=s.a.y+(s.b.y-s.a.y)*k;
    swim(m,x-m.x,y-m.y,m.r);
    const ax=m.x-old.x,ay=m.y-old.y,ad=Math.hypot(ax,ay);
    if(ad>.0001){m.lx=ax/ad;m.ly=ay/ad;stableEnemySide(m,dt,m.lx)}
    if(!q.hit&&pointStroke(old,m,p,s.r)&&deckMeleeClear(m,p)&&sight(m,p,1)){q.hit=true;wounded(q.phase?22:20,'',damageFrom(m,'折线冲袭'))}
    q.position+=inc;left-=inc;
   }
   if(m.time<=0||q.position>=q.total-.005){
    m.plan=null;m.release='';m.follow=!q.flank&&q.phase&&dist(m,target)<92?'tail':'';
    m.time=q.flank?.92:m.follow?.57:q.phase?.67:.77;
   }
   return true
  }
  if(q&&q.duration){
   const old=bound(q.elapsed/q.duration,0,1);q.elapsed+=dt;
   const progress=bound(q.elapsed/q.duration,0,1);
   const hit=q.type==='rails'?q.paths.some(x=>reefHits(pulseSlice(x,progress,old),p)):
     q.type==='waveRing'?reefRingHit(q,p,progress,old):deckMeleeClear(m,p)&&reefTailHit(q,p,progress,old);
   if(!q.hit&&hit){q.hit=true;wounded(q.type==='rails'?(q.phase?21:19):q.type==='waveRing'?(q.phase?20:18):(q.phase?22:20),'',damageFrom(m,q.type==='rails'?'双列电带':q.type==='waveRing'?'回声电环':'尾部扫击'));}
   if(m.time<=0){m.plan=null;m.release='';m.time=q.flank?.91:q.phase?.58:.73;}
   return true
  }
  if(m.time>0)return true;
  m.stage=0;m.cool=bossRecover(m,m.follow?.47:m.hp<=m.max*.48?.57:.77);m.cdLabel='';m.release='';return true
 }
 if(m.cool<=0&&!gstateActive()&&bossMayOpen(m)&&bossInFrame(m)&&dist(m,target)<(m.bossKind==='ray'?153:118)&&sight(m,target,2)){
  if(m.bossKind==='eel'&&!deckMeleeClear(m,target))return false;
  reefPlan(m,target);return !!m.stage
 }
 return false
}
const gstateActive=()=>gstate===1||gstate===2;
function reefCastArt(m){
 const q=m.plan;if(m.stage!==2||!q||!q.duration)return;
 const k=bound(q.elapsed/q.duration,0,1);
 cx.save();
 if(q.type==='rails'){
  for(const track of q.paths){
   const {a,b,r}=pulseSlice(track,k),dx=b.x-a.x,dy=b.y-a.y,h=Math.hypot(dx,dy)||1,ux=-dy/h,uy=dx/h;
   P('#baaeffa8',a.x+ux*r,a.y+uy*r,b.x+ux*r,b.y+uy*r,b.x-ux*r,b.y-uy*r,a.x-ux*r,a.y-uy*r);
   let X=a.x,Y=a.y;
   for(let j=1;j<=4;j++){const v=j/4,U=a.x+dx*v+ux*(j%2?3:-2)*(1-v),V=a.y+dy*v+uy*(j%2?3:-2)*(1-v);L(X,Y,U,V,'#f6ebff',2);X=U;Y=V;}
   star(b.x,b.y,'#d9cfff',2)
  }
 }else if(q.type==='waveRing'){
  const outer=ringFront(q,k),inner=Math.max(q.inner,outer-7);
  cx.strokeStyle='#e4d7ff';cx.fillStyle='#9f88fc93';cx.lineWidth=1.8;
  cx.beginPath();cx.arc(q.x,q.y,outer,0,TA);cx.arc(q.x,q.y,inner,TA,0,true);cx.fill('evenodd');
  cx.beginPath();cx.arc(q.x,q.y,outer,0,TA);cx.stroke();
 }else if(q.type==='tail'){
  const a=tailFront(q,k),p=a-.23*q.side;
  cx.fillStyle='#91e9cd89';cx.strokeStyle='#cafdea';cx.lineWidth=1.5;
  cx.beginPath();cx.moveTo(q.x,q.y);cx.arc(q.x,q.y,q.r,Math.min(a,p),Math.max(a,p));cx.closePath();cx.fill();
  cx.beginPath();cx.arc(q.x,q.y,q.r,Math.min(a,p),Math.max(a,p));cx.stroke();
 }else{
  const d=q.position;
  for(let i=0;i<3;i++){
   const left=Math.max(0,d-12-i*8),s=q.paths.length>1&&left>q.paths[0].len?q.paths[1]:q.paths[0],frac=(s!==q.paths[0]?left-q.paths[0].len:left)/s.len;
   const a=travelPoint(s,frac);cx.globalAlpha*=.73;E(a.x,a.y,10,3,'#79d3bc');
  }
 }
 cx.restore()
}


function telegraph(m){
 const color=m.freeze>0?ICE:m.boss?'#ff885f':'#ffd396',a=Math.atan2(m.ly,m.lx);
 const k=1-bound(m.time/m.warn,0,1),x=m.x,y=m.y;
 if(m.boss)return;
 if(m.k>=4){if(m.k===4){for(const q of m.spots)spineMarker(q,k,false)}else mutantCue(m,k);return}
 cx.save();cx.lineWidth=1.1;cx.strokeStyle=color;
 function arcAt(xx,yy,r){
  cx.fillStyle='#ff705527';cx.beginPath();cx.arc(xx,yy,r,0,TA);cx.fill();
  cx.setLineDash([3,3]);cx.stroke();cx.setLineDash([]);
  cx.beginPath();cx.arc(xx,yy,r,-PI*.5,-PI*.5+TA*k);cx.stroke()
 }
 function lead(o,r){
  const ex=x+Math.cos(o)*r,ey=y+Math.sin(o)*r;
  cx.beginPath();cx.moveTo(x,y);cx.lineTo(ex,ey);cx.setLineDash([4,4]);cx.stroke();cx.setLineDash([]);
  R(ex-1,ey-1,3,3,color)
 }
 if(m.attack==='crush')arcAt(m.gx,m.gy,m.rush?55:47);
 else if(m.attack==='fan'||m.k===3){
  for(let i=-m.count;i<=m.count;i++)lead(a+i*m.spread,m.boss?98:58)
 }else if(m.attack==='ring'){
  for(let i=0;i<m.count;i++)lead(m.ang+i*TA/m.count,64)
 }else{
  const end={x,y};
  for(let j=0;j<(m.k===2?8:m.k===0?4:0);j++)swim(end,m.lx*4,m.ly*4,m.r);
  arcAt(end.x,end.y,m.k===1?29:22)
 }
 cx.restore()
}

function rr(){rnd=(Math.imul(rnd,1664525)+1013904223)>>>0;return rnd/4294967296}
function note(s,sec=1.6){$('note').textContent=s;showT=sec}
function cleanInput(){if(p){p.nextSkill=p.nextDodge=0}pid=null;keys.clear();mouse=false;locked=false;mx=null;joyA=false;padA={x:0,y:0};padM={x:0,y:0};for(let id of ['move','aim']){$(id).firstElementChild.style.transform='';delete $(id).dataset.pointer}}
function mplayer(){return {x:474,y:318,hp:playerMaxHp(),shield:0,pdCrit:0,speed:101,dash:0,dodge:0,trace:[],target:null,dir:0,face:0,yaw:0,dispDir:0,lastSide:1,steer:0,dirHold:1,pendingT:0,candidate:-1,turnSign:1,moveX:0,moveY:0,armK:0,armV:0,aimOn:false,mouseOn:false,walking:false,ease:0,gait:0,breath:0,cast:0,castA:0,shotA:0,shotTick:0,an:0,run:false,recoil:0,cd:0,scd:0,hit:0,death:0}}

// Keep legacy ordinary clears in a separate archive; they never satisfy a high-pressure challenge.
const MERIT_KEY='undertow-weapon-achievements-v2';
const LEGACY_MERIT_KEY='undertow-weapon-achievements-v1';
const MERITS={
 close:{label:'贴身过潮',short:'近战',target:3},
 base:{label:'一把到底',short:'初武',target:4}
};
const MERIT_IDS=Object.keys(MERITS);
const MERIT_ACTION={1:'扇潮器',2:'贯流梭',3:'引雷针',4:'潮钢短刃',5:'珊骨长叉',6:'裂潮投瓶',skill:'英雄专技',gate:'主动泄洪',charge:'潮压雷',0:'初始武器'};
let meritRun=null,meritFocus='',meritArchive=readMerits(),meritLegacy=readMerits(true),meritUnread=[],meritPersistent=true;
function readMerits(legacy=false){
 const out={};
 try{
  const payload=JSON.parse(localStorage.getItem(legacy?LEGACY_MERIT_KEY:MERIT_KEY)||'{}');
  for(const id of MERIT_IDS){
   const q=payload?.[id],level=MERITS[id].target;
   if(!q||!Number.isInteger(q.hero)||q.hero<0||q.hero>=4||!['normal','hard'].includes(q.dif))continue;
   if(legacy)out[id]={hero:q.hero,dif:q.dif};
   else if(q.last===level)out[id]={hero:q.hero,dif:q.dif,last:level};
  }
 }catch{}
 return out
}
function meritReset(){
 meritRun=null;meritUnread=[];$('meritSheet').hidden=true;$('meritResult').hidden=true;syncMerits()
}
function meritStart(){
 meritRun={focus:meritFocus,hero,dif:difficulty,lap:0,entered:0,done:0,through:-1,status:{close:{hit:false,no:'',won:false},base:{hit:false,no:'',won:false}}};
 if(meritFocus==='close')selectGear(4,false,false);
 syncMerits()
}
function meritEnterLap(at,from,validContinuation){
 if(!validContinuation||!meritRun||at.lap!==meritRun.through+1||(!from&&at.lap!==1)||at.lap<1){
  meritReset();return
 }
 meritRun.lap=at.lap;meritRun.entered=0;meritRun.done=0;meritUnread=[];
 // A failed attempt does not provide attack credit, but it cannot erase a violation.
 for(const q of Object.values(meritRun.status))q.hit=false;
}
function meritEnterWave(){
 if(!meritRun||trial||pressure!==meritRun.lap)return;
 if(w===meritRun.entered+1)meritRun.entered=w;
}
function meritLapName(lap=pressure){return lap?'高压 '+lap:'首轮'}
function meritUse(id){
 if(!meritRun||mode!=='play'||trial||pressure!==meritRun.lap||p.hp<=0)return;
 for(const [kind,q] of Object.entries(meritRun.status)){
  if(q.no||q.won)continue;
  const allowed=kind==='base'?id===0:id===4||id===5;
  if(allowed)q.hit=true;
  else q.no=meritLapName()+'第 '+w+' 潮使用'+(MERIT_ACTION[id]||'额外攻击');
 }
}
function meritEnd(win){
 if(!meritRun||trial||pressure!==meritRun.lap||difficulty!==meritRun.dif||hero!==meritRun.hero)return;
 meritUnread=[];
 const full=win&&w===4&&meritRun.entered===4&&meritRun.through+1===pressure&&p.hp>0&&remaining>0&&sp===remaining&&!gateArrivals.length&&foes.every(m=>m.craneCrew||!domainFoe(m)||m.hp<=0);
 meritRun.done=full?4:Math.max(0,w-1);if(!full)return;
 meritRun.through=pressure;
 const merged={...meritArchive,...readMerits()};
 for(const [id,q] of Object.entries(meritRun.status)){
  if(q.no||q.won)continue;
  if(!q.hit){q.no=meritLapName()+'未用指定武器出手';continue}
  if(pressure!==MERITS[id].target)continue;
  q.won=true;
  if(!merged[id]){
   merged[id]={hero,dif:difficulty,last:pressure};meritUnread.push(id)
  }
 }
 meritArchive=merged;
 if(meritUnread.length){
  try{localStorage.setItem(MERIT_KEY,JSON.stringify(meritArchive));meritPersistent=true}catch{meritPersistent=false}
 }
}
function meritPhase(){
 return meritRun?['won','lost'].includes(mode)?meritRun.done:Math.max(0,w-1):0
}
function refreshMeritStorage(){
 meritArchive={...meritArchive,...readMerits()};meritLegacy={...meritLegacy,...readMerits(true)}
}
function availableMeritMessage(id){
 const saved=meritArchive[id],q=meritRun?.status[id];
 if(q){
  if(q.won)return meritUnread.includes(id)?'本次首次解锁':'本次已达成';
  if(q.no)return '挑战中断 · '+q.no;
  if(mode==='lost')return pressure?'本层失守 · 可重试':'首轮失守 · 可重开';
  if(mode==='won'&&meritPhase()===4)return meritLapName()+'已通关 · 继续高压';
  return meritLapName()+' · 已过 '+meritPhase()+'/4 潮';
 }
 return saved?'通关高压 '+saved.last+' · '+heroes[saved.hero][0]+' · '+(saved.dif==='hard'?'险潮':'标准'):'通过目标层第 4 潮才解锁';
}
function meritOpen(){
 if(!['menu','pause','won','lost'].includes(mode)||!$('armory').hidden)return;
 refreshMeritStorage();syncMerits();meritJournal();$('meritSheet').hidden=false;$('over').hidden=true;$('meritDone').focus()
}
function meritClose(){
 $('meritSheet').hidden=true;$('over').hidden=false;$('meritButton').focus()
}
function meritJournal(){
 areaJournal();renderExtraMerits();
 for(const id of MERIT_IDS){
  const done=$('meritState-'+id),option=$('meritPick-'+id),box=$('meritCard-'+id),old=$('meritLegacy-'+id),legacy=meritLegacy[id];
  box.dataset.saved=meritArchive[id]?'1':'0';setText($('meritMark-'+id),meritArchive[id]?'已解锁':'未解锁');setText(done,availableMeritMessage(id));
  done.dataset.flag=meritRun?.status[id].no?'miss':meritArchive[id]?'done':'';
  old.hidden=!legacy;
  if(legacy)setText(old,'旧版记录：'+heroes[legacy.hero][0]+' · '+(legacy.dif==='hard'?'险潮':'标准'));
  option.hidden=mode!=='menu';
  option.setAttribute('aria-pressed',String(meritFocus===id));
  setText(option,meritFocus===id?'已选出勤 · 点此取消':id==='base'?'初武出勤':'近战出勤')
 }
 $('meritModeHelp').hidden=mode!=='menu';
 setText($('meritDisk'),meritPersistent?'本浏览器只保存已解锁的成就；离开或刷新不保留当次挑战。':'浏览器未允许保存，关页后不会保留本次新成就。')
}
function syncMerits(){
 const extraDone=EXTRA_MERITS.filter(m=>extraMeritArchive[m.id]).length;
 const count=MERIT_IDS.filter(x=>meritArchive[x]).length+Object.keys(areaArchive).length+extraDone,q=meritRun?.status,focus=meritRun?.focus;
 setText($('meritButton'),'成就 '+count+'/'+(4+EXTRA_MERITS.length));
 const active=mode==='play'&&q&&!trial,alive=active?MERIT_IDS.filter(id=>!q[id].no&&!q[id].won):[];
 const hud=$('meritLive'),lost=!!(focus&&q?.[focus].no);
 hud.hidden=!active||(!alive.length&&!lost);
 if(!hud.hidden){
  const label=focus&&!q[focus].won?MERITS[focus].short:alive.length===2?'武器挑战':MERITS[alive[0]]?.short;
  setText(hud,lost?label+' · 挑战中断':label+' · '+meritLapName()+' '+meritPhase()+'/4');
  hud.dataset.flag=lost?'miss':'ready';
  const selected=focus?[focus]:alive;
  hud.title=lost?q[focus].no:selected.map(id=>MERITS[id].label+'：通关高压 '+MERITS[id].target).join('／');
 }
 const res=$('meritResult');res.hidden=!!areaRun||!q||!['won','lost'].includes(mode);
 if(!res.hidden){
  const next=MERIT_IDS.filter(id=>!q[id].no&&!q[id].won);
  const line=meritUnread.length?'新成就 · '+meritUnread.map(id=>MERITS[id].label).join('、'):
   mode==='lost'?next.length?(pressure?'本层可重试，之前使用的武器限制仍有效。':'首轮失败，重开可再挑战。'):'本次挑战中断，重开首轮可再挑战。':
   next.length?'挑战继续 · '+next.map(id=>MERITS[id].short+'目标：通关高压 '+MERITS[id].target).join('／'):
   MERIT_IDS.some(id=>q[id].won)?'本次武器成就已结算。':'本次未达成武器成就。';
  setText(res,line)
 }
 if(!$('meritSheet').hidden)meritJournal()
}
function setupMerits(){
 $('meritButton').onclick=meritOpen;$('meritDone').onclick=meritClose;
 for(const id of MERIT_IDS){
  $('meritPick-'+id).onclick=()=>{
   if(mode!=='menu')return;
   meritFocus=meritFocus===id?'':id;
   syncMerits();meritJournal()
  }
 }
 window.addEventListener('storage',e=>{if(e.key===MERIT_KEY||e.key===LEGACY_MERIT_KEY||e.key===AREA_KEY){refreshMeritStorage();areaArchive={...areaArchive,...areaRead()};syncMerits()}})
}

let pressureCheckpoint=null,runLedger=freshLedger();
function controlsOpen(){
 if(!['menu','pause','won','lost'].includes(mode))return;
 $('guidePermit').hidden=!domainUnlocked;
 $('controlSheet').hidden=false;$('over').hidden=true;$('controlsDone').focus()
}
function controlsClose(focus=true){
 $('controlSheet').hidden=true;$('over').hidden=false;
 if(focus)$('controlsButton').focus()
}
function freshLedger(){return {damage:0,hits:[],fatal:null}}
function beginLedger(){runLedger=freshLedger();$('recap').hidden=true;$('debrief').hidden=true}
const DAMAGE_SPAN=8;
const FLOOD_HIT={key:'water',label:'泵站泄洪',move:''};
const UNKNOWN_HIT={key:'unknown',label:'来源未记录',move:''};
// Snapshot the attack identity when any projectile is created, rather than reading whatever enemy is nearest later.
function damageFrom(m,move=''){
 if(m?.boss&&BOSS_CARDS[m.bossKind||'crab']){
  const key=m.bossKind||'crab';
  return {key:'boss:'+key,label:BOSS_CARDS[key].name,move};
 }
 if(m?.zoneMob&&AREA_D[m.domain?.id]?.mobs[m.role]){
  return {key:'guard:'+m.domain.id+':'+m.role,label:AREA_D[m.domain.id].mobs[m.role],move};
 }
 if(!m?.boss&&!m?.zoneMob&&Number.isInteger(m?.k)&&enemyNames[m.k]){
  return {key:'mob:'+m.k,label:enemyNames[m.k],move};
 }
 return UNKNOWN_HIT
}
function markDamage(before,info){
 const amount=before-p.hp;
 if(!(amount>0))return;
 runLedger.damage+=amount;
 const hit={...(info||UNKNOWN_HIT),time:t,amount};
 const hits=runLedger.hits;
 while(hits.length&&hits[0].time<t-DAMAGE_SPAN)hits.shift();
 hits.push(hit);
 if(!p.hp)runLedger.fatal=hit;
}
const recapHp=n=>n.toLocaleString('zh-CN',{maximumFractionDigits:1});
function debriefReport(win){
 const region=$('debrief'),rows=$('debriefRows'),fatal=runLedger.fatal;
 region.hidden=win;rows.replaceChildren();
 setText($('debriefFatal'),fatal?(fatal.move?fatal.label+' · '+fatal.move:fatal.label):UNKNOWN_HIT.label);
 setText($('debriefFatalHp'),fatal?'−'+recapHp(fatal.amount):'');
 $('debriefRecent').hidden=!fatal;
 setText($('debriefTotal'),'');
 if(win||!fatal)return;
 const groups=new Map();let total=0;
 for(const e of runLedger.hits)if(e.time>=fatal.time-DAMAGE_SPAN&&e.time<=fatal.time){
  let q=groups.get(e.key);
  if(!q){q={label:e.label,amount:0,last:e.time};groups.set(e.key,q)}
  q.amount+=e.amount;q.last=e.time;total+=e.amount;
 }
 const items=[...groups.values()].sort((a,b)=>b.amount-a.amount||b.last-a.last);
 const show=items.slice(0,2),other=items.slice(2);
 if(other.length)show.push({label:'其余 '+other.length+' 种来源',amount:other.reduce((x,h)=>x+h.amount,0)});
 setText($('debriefTotal'),'实扣 '+recapHp(total));
 for(const o of show){
  const row=document.createElement('li'),label=document.createElement('span'),amount=document.createElement('b');
  label.textContent=o.label;amount.textContent=recapHp(o.amount);row.append(label,amount);
  row.style.setProperty('--share',100*o.amount/total+'%');rows.append(row)
 }
}
function fillRecap(win){
 const base=pressureCheckpoint&&pressureCheckpoint.lap===pressure?pressureCheckpoint:null;
 let arr=[
  ['完成潮数',(win?4:Math.max(0,w-1))+'/4'],
  ['本轮击破',String(kills-(base?.kills||0))+' 只'],
  ['累计得分',String(score.toLocaleString('zh-CN'))],
  ['最高连击','×'+maxChain],
  ['本轮承伤',String(runLedger.damage)],
  ['东区沉箱',salvage?.choice==='ammo'?'弹药':salvage?.choice==='charge'?'潮压雷':salvage?'未领取':'未出现']
 ];
 for(let i=0;i<arr.length;i++){const [a,b]=arr[i];setText($('sumName'+i),a);setText($('sumValue'+i),b);}
 $('recap').hidden=false;debriefReport(win);
}
function failedPressureRetry(){
 if(mode!=='lost'||!pressure||!pressureCheckpoint)return false;
 enterPressure(pressureCheckpoint,true);return true
}
function enterPressure(at,retry=false){
 // Restore exactly the position at the start of this lap, never the dead run's loot and score.
 const from=pressure,qualified=at===pressureCheckpoint&&(retry?mode==='lost'&&at.lap===from:mode==='won'&&at.lap===from+1);
 if(areaScene){areaScene=null;flows.clear();flow=null;navT=0;}domainClear();
 worksMemory.clear();pressure=at.lap;meritEnterLap(at,from,qualified);configureDeck(pressure);resetEastGear();beginLedger();
 runMods=at.mods?{...at.mods}:{};hpPenalty=at.hpPenalty||0;bloodCurses=at.bloodCurses||0;trialMarks=at.trialMarks||0;bleedClock=0;bridgeCampT=domainCampT=vaultBridgeCampT=bridgeBlastCd=domainFlankCd=0;bridgeAmbushes=[];shuttleFlight=null;shuttleFatigue=0;shuttlePads=[];breakCovers=[];bossDropCrates=[];blackTideZone=null;pyreZones=[];eliteHazards=[];weatherStrikes=[];crates=[];casings=[];decals=[];shrine=null;waveEvent=null;waveEventSpawned=false;doubleScoreT=0;sonarMarkT=0;steamBoostT=0;bossSlowT=0;bossFlash=0;careerRecorded=false;if(!retry)crystalsAwarded=false;if($('bossMoveTag'))$('bossMoveTag').hidden=true;
 synergiesActive=new Set();checkSynergies();bossRush=null;
 p=mplayer();p.hp=Math.min(playerMaxHp(),at.hp);p.x=474;p.y=318;score=at.score;kills=at.kills;maxChain=at.maxChain;gateKills=at.gateKills;
 unlock=at.unlock;kit=at.kit;ammo=at.ammo.slice();
 p.feet=null;vials=[];vialPools=[];inkBeds=[];foes=[];gateArrivals=[];spineBeds=[];shots=[];particles=[];drops=[];fx=[];popNums=[];canisters=[];decoy=mark=null;chain=chainTime=0;prevOverdriveTier=0;
 inv=1.44;gstate=gtime=0;pending=navT=0;w=1;surgeIn=10;t=0;
 aim={x:1,y:0};cleanInput();mode='play';document.body.dataset.mode=mode;
 $('over').hidden=true;$('nextRun').hidden=true;size();beginWave();domainSpawnAll();
 note(retry?'高压 '+pressure+' · 重试，装备和分数回到本轮起点':'高压 '+pressure+(pressure>=5?'　深压夹潮 · 首领交替出招':pressure===4?'　尾潮两侧涌口加压':'　桥位变更 · 怪物可游过深水'),2.62)
}
function syncMoveAimLayout(){
 if(mode==='play'||mode==='arsenal')cleanInput()
}


function clearPlay(trialLayout=false){if(areaScene){areaScene=null;flows.clear();flow=null;navT=0;}domainClear();worksMemory.clear();pressureCheckpoint=null;meritReset();beginLedger();resetEastGear();trial=false;kingTrial=false;gearTrial=false;bossRush=null;dailyRun=null;trainingMode=false;runMods={};synergiesActive=new Set();runRerolls=1+forgeLv('rerollUp');dmgTrack=freshDmgTrack();dmgLog=[];crystalsAwarded=false;waveEvent=null;waveEventSpawned=false;doubleScoreT=0;pyreZones=[];casings=[];crates=[];wallScars=[];shrine=null;hpPenalty=0;bloodCurses=0;trialMarks=0;bleedClock=0;bridgeCampT=domainCampT=vaultBridgeCampT=bridgeBlastCd=domainFlankCd=0;bridgeAmbushes=[];shuttleFlight=null;shuttleFatigue=0;shuttlePads=[];breakCovers=[];bossDropCrates=[];blackTideZone=null;careerRecorded=false;careerLapBase={kills:0,breaks:0,dodges:0,bosses:{},recorded:false,histAdded:false};gearKills=[0,0,0,0,0,0,0];hitArc={ang:0,t:0,max:.55};ultCharge=0;bossSlowT=0;bossFlash=0;ultBanner={t:0,max:1.6,title:'',sub:'',col:'#ffe48c'};recentKills=[];multiKillCd=0;runStats=freshRunStats();canisters=[];popNums=[];decals=[];eliteHazards=[];weatherStrikes=[];facilities=[];waveWeather='calm';sonarMarkT=0;steamBoostT=0;curZoneId='';zoneBanner={t:0,max:2.6,title:'',sub:'',col:'#93e2db'};if($('trainBar'))$('trainBar').hidden=true;if($('dmgReport'))$('dmgReport').hidden=true;if($('crystalReward'))$('crystalReward').hidden=true;if($('bossMoveTag'))$('bossMoveTag').hidden=true;if($('hudMods'))$('hudMods').hidden=true;lastHudModsSig='';shakeT=shakeMag=hitstopT=hurtFlash=0;prevOverdriveTier=0;vialPools=[];inkBeds=[];trialIndex=0;seenMutants.clear();if(pressure)configureDeck(0);pressure=0;setPatrolArchitecture(!trialLayout);vials=[];foes=[];gateArrivals=[];spineBeds=[];shots=[];particles=[];fx=[];drops=[];decoy=null;mark=null;p=mplayer();chargeStock=2+forgeLv('chargeUp');inv=1.1;t=0;w=1;sp=0;kills=0;chain=0;chainTime=0;maxChain=0;score=0;unlock=kit=0;ammo=[Infinity,0,0,0,Infinity,Infinity,5];gstate=gtime=gateKills=0;waitEnd=pending=0;rnd=7407;na=0;flow=null;aim={x:1,y:0};cleanInput();navT=0;camera.x=bound(p.x-viewW/2,0,Math.max(0,MW-viewW));camera.y=bound(p.y-viewH/2,0,Math.max(0,worldHeight()-viewH))}
function menu(){$('controlSheet').hidden=true;$('armory').hidden=true;$('modSheet').hidden=true;$('shareSheet').hidden=true;$('forgeSheet').hidden=true;$('codexSheet').hidden=true;$('careerSheet').hidden=true;$('rankSheet').hidden=true;$('heatSheet').hidden=true;$('shrineSheet').hidden=true;applyDifficulty();$('nextRun').hidden=true;$('shareBtn').hidden=true;$('activeModsBar').hidden=true;clearPlay();mode='menu';document.body.dataset.mode=mode;$('ttl').textContent='霜鲸港 · 失压泵站';$('label').textContent='07　／　出勤编队';$('sub').textContent='选一位队员，再选难度。';$('guidePermit').hidden=!domainUnlocked;$('go').textContent='进入泵站 →';$('over').hidden=false;$('back').hidden=true;$('roster').hidden=false;$('spec').hidden=false;pick(hero);refreshRushRecord();refreshMetaUi();refreshHeatUi();note('霜鲸港 · 失压泵站',0);$('note').hidden=true}
function pick(i){hero=i;Sound.cue('pick');[...$('roster').children].forEach((e,j)=>e.setAttribute('aria-pressed',j===i));if($('over')){$('over').dataset.hero=String(i);$('over').style.setProperty('--hero-accent',projColor[i]);}$('spec').innerHTML='<strong>'+traits[i]+'</strong><span>'+heroes[i][1]+'</span>'+heroes[i][2];refreshRecord();rosterTime=-1;portraits()}
function begin(){clearPlay();mode='play';document.body.dataset.mode=mode;$('over').hidden=true;$('nextRun').hidden=true;size();meritStart();beginWave();domainSpawnAll();}
const brDefs={
 crab:{name:'裂壳蟹王',call:'SLUICE GATE  //  01',tag:'主闸重甲巨兽　／　破浪',art:''},
 reef:{name:'暗礁双煞',call:'OUTER REEF  //  02',tag:'回声电鳗 × 裂潮骨鳗　／　齐现',art:''},
 root:{name:'藤根主母',call:'SUNKEN HALL  //  05',tag:'沉厅水位异常　／　破水',art:'./media/root-entrance-r1.webp'},
 corn:{name:'糯玉米',call:'PORT AIRSPACE  //  04',tag:'港口上空异动　／　伞降',art:'./media/corn-entrance-r1.webp'}
};
const BR_PRELOAD={root:new Image(),corn:new Image()};
BR_PRELOAD.root.src=brDefs.root.art;BR_PRELOAD.corn.src=brDefs.corn.art;
let brRun=null,brClickGuard=0;const brKeys=new Set(),brPointers=new Set();
function brStop(kind){if(!brRun||brRun.kind!==kind)return;const finish=brRun.finish;cancelAnimationFrame(brRun.frame);brRun=null;Sound.stopIntro();const layer=$('brIntro'),art=$('brArt');layer.hidden=true;layer.classList.remove('br-out');if(art){art.onload=null;art.onerror=null;art.style.opacity='0';art.removeAttribute('src')}$('brSkip').blur();if(finish)finish();cleanInput();Sound.run()}
function beginBossArcadeIntro(kind,finish=null){
 if(!brDefs[kind]||typeof finish!=='function')return;
 if(brRun||mode!=='play')return;
 const d=brDefs[kind],layer=$('brIntro'),art=$('brArt');
 if(!d.art&&(kind==='crab'||kind==='reef'))d.art=buildBossSplashUrl(kind);
 cleanInput();$('over').hidden=true;mode='bossIntro';document.body.dataset.mode=mode;
 layer.hidden=true;
 layer.dataset.kind=kind;layer.classList.remove('br-out');$('brName').textContent=d.name;$('brTag').textContent=d.tag;$('brCall').textContent=d.call;
 // Clear stale image immediately so previous boss CG can NEVER flash on Corn/Root!
 art.onload=null;art.onerror=null;art.style.opacity='0';art.removeAttribute('src');
 art.alt=d.name+'登场';$('brLoad').style.transform='scaleX(0)';
 const run={kind,ms:0,waitMs:0,last:null,frame:0,ready:false,finish};brRun=run;
 const revealArt=()=>{if(brRun!==run)return;run.ready=true;art.style.opacity='1'};
 art.onload=revealArt;art.onerror=revealArt;
 art.src=d.art;
 if(art.complete&&art.naturalWidth>0)revealArt();
 // Force reflow so shutter, trace, and art animations restart cleanly on consecutive boss intros
 layer.hidden=false;void layer.offsetWidth;
 $('brSkip').focus({preventScroll:true});
 Sound.cue(kind==='root'?'brRoot':kind==='corn'?'brCorn':kind==='crab'?'brCrab':'brReef');
 function tick(now){if(brRun!==run)return;
  if(!document.hidden&&run.last!==null){
   const dtMs=Math.max(0,Math.min(100,now-run.last));
   if(run.ready||run.waitMs>900)run.ms+=dtMs;
   else run.waitMs+=dtMs;
  }
  run.last=document.hidden?null:now;const k=Math.min(1,run.ms/2870);$('brLoad').style.transform='scaleX('+k.toFixed(3)+')';
  if(run.ms>2680)layer.classList.add('br-out');if(k>=1){brStop(kind);return}run.frame=requestAnimationFrame(tick)
 }run.frame=requestAnimationFrame(tick)
}
function brTake(e){e.preventDefault();e.stopImmediatePropagation()}
window.addEventListener('keydown',e=>{
 if(!brRun&&!brKeys.has(e.code))return;brTake(e);
 if(!brRun)return;brKeys.add(e.code);
 if(!e.repeat&&['Space','Escape','Enter','NumpadEnter'].includes(e.code))brStop(brRun.kind)
},true);
window.addEventListener('keyup',e=>{if(brRun||brKeys.has(e.code)){brKeys.delete(e.code);brTake(e)}},true);
window.addEventListener('pointerdown',e=>{
 if(!brRun){brClickGuard=0;return}
 brPointers.add(e.pointerId);brTake(e)
},{capture:true,passive:false});
window.addEventListener('pointermove',e=>{if(brRun||brPointers.has(e.pointerId))brTake(e)},{capture:true,passive:false});
window.addEventListener('pointerup',e=>{
 if(!brRun&&!brPointers.has(e.pointerId))return;const held=brPointers.delete(e.pointerId);brTake(e);brClickGuard=performance.now()+700;
 if(brRun&&held&&e.target.closest?.('#brSkip'))brStop(brRun.kind)
},{capture:true,passive:false});
window.addEventListener('pointercancel',e=>{if(brPointers.delete(e.pointerId)||brRun)brTake(e)},true);
window.addEventListener('click',e=>{
 if(brRun){brTake(e);if(e.target.closest?.('#brSkip'))brStop(brRun.kind)}
 else if(brClickGuard>performance.now()){brTake(e);brClickGuard=0}
},true);
window.addEventListener('blur',()=>{brPointers.clear();brKeys.clear();brClickGuard=0});
document.addEventListener('visibilitychange',()=>{if(brRun)brRun.last=null});


function revealNewFoe(){
 if(trial)return;
 for(const m of foes){
  if(m.boss||m.k<4||m.hp<=0||seenMutants.has(m.k)||!sight(p,m,1))continue;
  if(m.x<camera.x+16||m.x>camera.x+viewW-16||m.y<camera.y+35||m.y>camera.y+viewH-9)continue;
  seenMutants.add(m.k);m.reveal=3.05;note('新异变 · '+NEW_MOBS[m.k].name,2.1)
 }
}
function beginWave(){meritEnterWave();if(w!==3&&crane?.state==='defend')failCrane('已换潮，吊机守备结束');resetCrosswatch();cohortTurn=null;cohortGap=0;cohortCount=0;spineBeds=[];inkBeds=[];eliteHazards=[];weatherStrikes=[];pyreZones=[];waveEvent=null;waveEventSpawned=false;remaining=[0,13,20,27,36][w]+(difficulty==='hard'?4:0)+Math.min(16,pressure*4)+Math.floor(heatLevel()*1.2);sp=0;spawnCD=.55;pending=0;runStats.tookDmgSinceBoss=false;rollWaveWeather();if(!facilities.length&&!areaScene&&!trial)initFacilities();initShuttles();spawnBreakCovers();applyWaveShield();spawnCanisters();spawnCrates();spawnShrine();initBlackTideZone();if(heatOn('hFlood')&&!pressure&&surgeIn<=0)surgeIn=9.5;for(let j=0;j<(w===1?4:3+w);j++)spawn();note(dailyRun?('📅 每日险潮 · '+dailyRun.name+' · 第 '+w+' 潮'):w===3&&!pressure?'第 3 潮 · 电离层 · 东船坞吊机可选':w===1&&!pressure?'第 1 潮 · 玩家走桥，怪物能游过深水 · 射击电弧塔与红罐可连锁破阵':(pressure?'高压 '+pressure+' · ':'第 ')+w+' 潮　／　'+['','失压警报','甲壳回流','电离层','全闸失守'][w]+(waveWeather!=='calm'?' · '+WEATHER_INFO[waveWeather].name:''),2.65)}
function isBlock(x,y,r=5){if(areaScene)return areaBlock(x,y,r);if(x<X0+r||y<Y0+r||x>X1-r||y>Y1-r||!domainFloor(x,y,r))return true;
 const walls=y>630?domainSolids:blocks;
 return walls.some(([a,c,l,h])=>x+r>a&&x-r<a+l&&y+r>c&&y-r<c+h)}
function domainActorWalk(o,x,y,r,swims){
 if(areaScene||!swims||!domainEnabled())return true;
 if(o.domain)return !o.neutral&&domainRect(x,y,r,domainBounds(o.domain));
 return domainFloor(x,y,r)
}
const patrolActorInside=(y,r)=>y+r<=DOMAIN_LIP;
function patrolSpawnBlocked(x,y,r,swims=false){
 return !patrolActorInside(y,r)||isBlock(x,y,r)||!swims&&depthHit(x,y,r)||!railHullClear(x,y,x,y,r,swims)
}
function groundBlocked(x,y,r=5){return isBlock(x,y,r)||depthHit(x,y,r)||!railHullClear(x,y,x,y,r,false)}
function walk(o,dx,dy,r=5,swims=false){
 const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/3.5));
 let waterHit=false,railHit=false;dx/=n;dy/=n;
 for(let i=0;i<n;i++){
  if(dx&&domainActorWalk(o,o.x+dx,o.y,r,swims)&&!isBlock(o.x+dx,o.y,r)){
   const X=o.x+dx;
   if(!railHullClear(o.x,o.y,X,o.y,r,swims&&!contactDeck(o)))railHit=true;
   else if(!swims&&depthHit(X,o.y,r))waterHit=true;
   else {if(swims)swimDeckTransition(o,o.x,o.y,X,o.y);o.x=X}
  }
  if(dy&&domainActorWalk(o,o.x,o.y+dy,r,swims)&&!isBlock(o.x,o.y+dy,r)){
   const Y=o.y+dy;
   if(!railHullClear(o.x,o.y,o.x,Y,r,swims&&!contactDeck(o)))railHit=true;
   else if(!swims&&depthHit(o.x,Y,r))waterHit=true;
   else {if(swims)swimDeckTransition(o,o.x,o.y,o.x,Y);o.y=Y}
  }
 }
 if(o===p){if(railHit)o.bridgeHint=t+.64;else if(waterHit)o.depthHint=t+.58}
}
// Solid cover remains solid for every actor. Deep-water barriers apply to the player
// and spawn validation, not to a live creature moving, lunging or being pushed.
const swim=(m,dx,dy,r=m.r)=>walk(m,dx,dy,r,true);
const walkSight=(a,b,r)=>sight(a,b,r)&&clearDepthLine(a,b,r)&&railHullClear(a.x,a.y,b.x,b.y,r,false);
// Occupancy grids are static. Rebuild distances only if the goal crosses a cell.
const COL=MW/10,ROW=MH/10,flows=new Map();
// Include the whole sprite, not just its ground point, when ruling out a visible spawn.
 function nearSpawnView(x,y){
  return x>=camera.x-44&&x<=camera.x+viewW+44&&y>=camera.y-22&&y<=camera.y+viewH+62;
 }
 const GATE_WARNING=.86;
 // Split entries replace normal wave slots; they do not add HP or enemies to the round.
const CROSS_VENTS=[
 [105,194],[180,194],[281,194],[358,194],[463,194],[550,194],[657,194],[724,194],[818,194],[884,194],
 [109,401],[190,401],[290,401],[396,401],[489,401],[577,401],[651,401],[742,401],[853,401],[901,401],
 [105,140],[251,84],[520,80],[730,89],[902,106],[156,478],[270,509],[470,522],[690,519],[889,474],
 [958,275],[994,247],[1128,240],[1084,318],[1198,296],[1197,426],[1160,445],[1067,484],[975,449]
];
let lateCrossMask=0,lateCrossAt=-99;
let crossSerial=0,crossCredit=0,crossNoted=false,crossTrace={x:0,y:0,held:0,ready:false};
function resetCrosswatch(){
 resetLaneRead();lateCrossMask=0;lateCrossAt=-99;crossCredit=0;crossNoted=false;crossTrace={x:0,y:0,held:0,ready:false}
}
function crossTraceStep(dx,dy,dt){
 laneTrack(dx,dy,dt);
 if(trial||w<3||p.hp<=0)return;
 const q=crossTrace,n=Math.hypot(dx,dy);
 if(n<24*dt||n>150*dt||p.dash>0){q.held=Math.max(0,q.held-dt*2.8);q.ready=q.held>=.55;return}
 const xx=dx/n,yy=dy/n,d=xx*q.x+yy*q.y;
 const turn=q.px==null?0:Math.asin(bound(q.px*yy-q.py*xx,-1,1))/dt;
 q.px=xx;q.py=yy;q.turn=(q.turn||0)*.77+bound(turn,-3.6,3.6)*.23;
 q.pace=(q.pace||n/dt)*.74+n/dt*.26;
 if(d<.78){q.x=xx;q.y=yy;q.held=dt;q.ready=false;return}
 const v=norm(.84*q.x+.16*xx,.84*q.y+.16*yy);q.x=v.x;q.y=v.y;
 q.held=Math.min(1.2,q.held+dt);q.ready=q.held>=.55
}
// End-tide sentinels use existing species/moves. Read a route, not the stick or a fresh tap.
// Their lock is a static world point chosen only before the normal in-body windup.
let laneRead={past:[],next:0,hold:0,last:null},laneOpenAt=0;
function resetLaneRead(){
 laneRead={past:[],next:0,hold:0,last:null};laneOpenAt=0
}
function laneTrack(dx,dy,dt){
 if(trial||w!==4||p.hp<=0)return;
 const a=laneRead,d=Math.hypot(dx,dy),speed=d/dt;
 if(speed<26||speed>150||p.dash>0){
  a.hold=Math.max(0,a.hold-2.4*dt);a.last=null;return
 }
 const ang=Math.atan2(dy,dx),gap=a.last==null?0:angGap(a.last,ang);
 a.last=ang;a.speed=speed;
 a.hold=Math.abs(gap)>.45?0:Math.min(1.7,a.hold+dt);
 if(t>=a.next){
  a.next=t+.103;a.past.push({x:p.x,y:p.y,ang,time:t});
  while(a.past.length>58||a.past[0]?.time<t-5.25)a.past.shift()
 }
}
function recalledRoute(a,lead){
 // Select an older pass at our present location and pointing the same way, then
 // look forward within that already-traveled pass. Does not read current input.
 let ix=-1,rank=Infinity;
 for(let k=0;k<a.past.length;k++){
  const q=a.past[k],age=t-q.time,d=dist(q,p);
  if(age<1.45||d>24)continue;
  const diff=Math.abs(angGap(q.ang,a.last));if(diff>.63)continue;
  if(d+diff*11<rank){ix=k;rank=d+diff*11}
 }
 if(ix>=0){
  const prev=a.past[ix],goal=prev.time+lead;
  for(let k=ix+1;k<a.past.length;k++){
   const prevPart=a.past[k-1],q=a.past[k];
   if(q.time>=goal&&q.time<t-.24){
    if(q.time-prevPart.time>.35)return null
    const v=bound((goal-prevPart.time)/(q.time-prevPart.time),0,1);
    return{x:Math.round(prevPart.x+(q.x-prevPart.x)*v+(p.x-prev.x)*.35),
           y:Math.round(prevPart.y+(q.y-prevPart.y)*v+(p.y-prev.y)*.35)};
   }
  }
 }
 return null
}
function sentinelSlot(a,j){
 return w===4&&!trial&&((a===16&&j===3)||(a===18&&j===8)||((a===3||a===20)&&j===4)||(a===29&&j===5)||
  ((difficulty==='hard'||pressure>0)&&a===15&&j===5))
}
function laneCast(m,target){
 const a=laneRead,base=NEW_MOBS[m.k]?.wind??.78;
 m.routeHeld=false;
 if(!m.sentinel||target!==p||!bossInFrame(m)||a.hold<.74||a.last==null||laneOpenAt>t)return null;
 const hard=difficulty==='hard'||pressure>0;
 // Nearby shade is cover, never a source of invisible danger. Test room for two distinct exits.
 const r=m.k===8?INK_R:m.k===4?SPINE_R:13,steps=m.k===3?[1.42,1.21,1.03,.84]:[base+.13,base-.04,base-.20];
 for(const h of steps){
  const past=recalledRoute(a,h);
  // Straight retreats can be read on the first pass only after holding the line.
  const recent=a.past.filter(x=>t-x.time<.57);
  const delta=recent.reduce((worst,z)=>Math.max(worst,Math.abs(angGap(z.ang,a.last))),0);
  if(!past&&(delta>.26||a.hold<1.28))continue;
  const dis=bound(a.speed*h,27,hard?79:72),ang=a.last,
   point=past||{x:Math.round(p.x+Math.cos(ang)*dis),y:Math.round(p.y+Math.sin(ang)*dis)};
  if(!bossInFrame(point)||groundBlocked(point.x,point.y,5)||!sight(m,point,3))continue;
  const gap=dist(m,point);
  if(gap<26||gap>(m.k===8?96:m.k===4?89:m.k===5?151:130))continue;
  const repeat=!!past;
  if(a.past.length<11||dist(p,point)<r+11||dist(p,point)>92)continue;
  if(m.k===4&&spineBeds.some(q=>q.time>.3&&dist(q,point)<39)||m.k===8&&inkBeds.some(q=>q.t>.3&&dist(q,point)<43))continue;
  const axis=Math.atan2(point.y-m.y,point.x-m.x);
  const space=m.k===4?[-.37,0,.37].map(k=>{
   const ang=axis+k,L=railLength(m,ang,bound(gap,31,91),SPINE_R-2);
   return L<20?null:{x:m.x+Math.cos(ang)*L,y:m.y+Math.sin(ang)*L}
  }).filter(Boolean):[];
  const inkDist=m.k===8?railLength(m,axis,Math.min(99,gap),3):0;
  const inkAt=inkDist?{x:m.x+Math.cos(axis)*inkDist,y:m.y+Math.sin(axis)*inkDist}:null;
  if(m.k===4&&!space.length||m.k===8&&inkDist<25)continue;
  const lines=m.k===5?[0]:m.k===3?[-.258,0,.258]:[];
  const rails=lines.map(off=>{
   const ang=axis+off,l=railLength(m,ang,m.k===5?165:140,3);
   return {x:m.x+l*Math.cos(ang),y:m.y+l*Math.sin(ang)}
  });
  const usable=[];
  for(let k=0;k<8;k++){
   const ang=k*PI/4,f={x:p.x+Math.cos(ang)*36,y:p.y+Math.sin(ang)*36};
   if(groundBlocked(f.x,f.y,6)||!walkSight(p,f,6)||dist(f,point)<r+5||
    spineBeds.some(z=>z.time>.3&&dist(z,f)<SPINE_R+6)||inkBeds.some(z=>z.t>.3&&dist(z,f)<INK_R+6))continue;
   if(rails.some(to=>pointStroke(m,to,f,m.k===5?BEAM_HALF+5:7))||
      space.some(z=>dist(z,f)<SPINE_R+5)||inkAt&&dist(inkAt,f)<INK_R+5)continue;
   usable.push(k)
  }
  if(!usable.some(k=>usable.some(j=>Math.min(Math.abs(k-j),8-Math.abs(k-j))>=2)))continue;
  m.routeHeld=true;m.routeLock={...point,repeat,exits:usable};m.routeCasts=(m.routeCasts||0)+1;
  laneOpenAt=t+(hard?2.35:3.15);
  return point
 }
 return null
}

function laneFoeRead(m){
 if(m.hp<=0||m.stage!==1||!m.routeHeld)return;
 const x=Math.round(m.x),y=Math.round(m.y)-27,ready=1-m.time/m.warn;
 if(ready<.08)return;
 const col=ready>.70?'#f3e2ad':'#acdcd0';
 const a=2+Math.floor((1-ready)*6);
 R(x-a-2,y,2,1,col);R(x-a,y-2,1,4,'#526b69');
 R(x+a+1,y,2,1,col);R(x+a,y-2,1,4,'#526b69');
 R(x-1,y-1,3,2,col);R(x,y-2,1,4,'#ecedcc')
}

function crossStartsAt(n){
 const hard=difficulty==='hard'||pressure>0;
 return w===3?(hard?[6,14,21]:[8,17]).includes(n):
  w===4?(hard?[6,15,24]:[10,18]).includes(n):false;
}
function lateCrossSlot(a){
 const slots=w===3?(pressure>=5?[25,26,27]:[26,27]):(pressure>=5?[29,30,31,36,37,38]:[30,31]);
 const band=slots.includes(a)?(w===4&&a>=36?2:1):0;
 if(!band||pressure<4||w<3||trial||gstateActive()||!patrolActorInside(p.y,11))return 0;
 if(lateCrossMask&(1<<band)||foes.some(m=>m.hp>0&&!m.domain&&m.boss)||
    gateArrivals.some(g=>g.boss||g.cross?.late)||t<lateCrossAt+4.2)return 0;
 return band
}
function lateCrossExit(f,u){
 // No conditional pincer if the player only has one lane or all walking exits point at a pincer.
 const escape=[];
 for(let k=0;k<12;k++){
  const a=k*TA/12,dx=Math.cos(a)*39,dy=Math.sin(a)*39,end={x:p.x+dx,y:p.y+dy};
  if(patrolSpawnBlocked(end.x,end.y,6)||!walkSight(p,end,6)||flooded(end.x,end.y)||
     dist(end,f)<Math.max(72,f.d-12)||dist(end,u)<Math.max(72,u.d-12))continue;
  escape.push(k)
 }
 return escape.some(k=>escape.some(j=>Math.min(Math.abs(k-j),12-Math.abs(k-j))>=2))
}
function crossPick(j,hard){
 const r=NEW_MOBS[j]?.r??(j===1?8:6), min=hard?105:116;
 return (p.x>=OUTER_EDGE-18?CROSS_VENTS.concat(OUTER_VENTS):CROSS_VENTS).map(([x,y])=>{
  const dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy);
  return{x,y,d,a:Math.atan2(dy,dx),r,vis:nearSpawnView(x,y),s:sight({x,y},p,2)}
 }).filter(z=>z.d>=min&&z.d<238&&!patrolSpawnBlocked(z.x,z.y,r+2,true)&&
  !foes.some(m=>m.hp>0&&Math.hypot(z.x-m.x,z.y-m.y)<27)&&
  !gateArrivals.some(m=>Math.hypot(z.x-m.x,z.y-m.y)<38))
}
function crossShoulder(wing,front){
 const q=crossTrace,dir=q.ready?q:norm(p.x-front.x,p.y-front.y);
 const a=Math.atan2(wing.y-p.y,wing.x-p.x),sign=Math.cos(a)*-dir.y+Math.sin(a)*dir.x>=0?1:-1;
 for(const [lead,swing] of [[56,38],[46,42],[37,51]]){
  const here={x:Math.round(p.x+dir.x*lead-dir.y*sign*swing),y:Math.round(p.y+dir.y*lead+dir.x*sign*swing)};
  if(patrolSpawnBlocked(here.x,here.y,wing.r+3,true)||!sight(wing,here,wing.r+1)||dist(here,wing)<26)continue;
  return here
 }
 return null
}
function queueCrosswatch(a,team){
 const late=lateCrossSlot(a);
 if(trial||!late&&!crossStartsAt(a))return false;
 if(a+1>=remaining-1||(team>1&&a+1>=remaining-team))return false;
 if(bossDockKind(w,a,pressure)||bossDockKind(w,a+1,pressure))return false;
 const hot=difficulty==='hard'||pressure>0,js=[spawnKind(w,a),spawnKind(w,a+1)],fronts=crossPick(js[0],hot),wings=crossPick(js[1],hot),q=crossTrace;
 let best=null,rank=-Infinity;
 for(const f of fronts)for(const u of wings){
  const angle=Math.abs(angGap(f.a,u.a)),wide=dist(f,u);
  if(angle<1.20||wide<130||(!f.s&&!u.s)||(!f.vis&&!u.vis))continue;
  if(late&&(angle>2.73||!f.vis||!u.vis||!lateCrossExit(f,u)))continue;
  const lead=q.ready?(u.x-p.x)*q.x+(u.y-p.y)*q.y:0;
  const score=34*Math.sin(angle*.5)+.19*lead-(Math.abs(f.d-150)+Math.abs(u.d-(hot?129:153)))*.28+(f.s?6:0)+(u.s?5:0)+(f.vis?2:0)+(u.vis?2:0);
  if(score>rank){rank=score;best={f,u}}
 }
 if(!best)return false;
 const id=++crossSerial,shoulder=crossShoulder(best.u,best.f),t0=Math.max(GATE_WARNING,late?.84:.91);
 if(late){lateCrossMask|=1<<late;lateCrossAt=t;note('深压夹潮 · 两处涌口轮番出击',1.27)}
 [best.f,best.u].forEach((e,i)=>{
  const warning=t0+(i?(late?.43:.29):0);
  gateArrivals.push({x:e.x,y:e.y,gx:e.x,gy:e.y,j:js[i],boss:false,rad:e.r,t:warning,warning,
   sentinel:sentinelSlot(a+i,js[i]),cross:{id,wing:!!i,hot,aim:i?shoulder:null,late:!!late}})
 });
 sp+=2;crossCredit=1;
 if(!crossNoted&&!late){crossNoted=true;note('夹潮 · 两处涌口先后起浪',1.4)}
 return true;
}
function crossRoute(m,g,dt){
 const c=m.crossMove;if(!c?.aim||c.left<=0||g!==p)return null;
 c.left-=dt;
 if(c.left<=0||dist(m,p)<=62||dist(m,c.aim)<9){c.aim=null;return null}
 if(!sight(m,c.aim,m.r+1)||patrolSpawnBlocked(c.aim.x,c.aim.y,m.r+1,true))return null;
 m.crossMoved=true;
 const n=norm(c.aim.x-m.x,c.aim.y-m.y);n.maxStep=dist(m,c.aim);return n
}
function crossPreAim(m,target){
 const q=crossTrace;m.crossAimed=false;
 if(!m.crossMove||target!==p||q.held<.65||![3,5,8].includes(m.k))return target;
 const control=.23+(m.crossMove.hot?.10:0);
 const a=Math.atan2(q.y,q.x)+bound((q.turn||0)*control,-.69,.69);
 const d=bound((q.pace||80)*control,22,m.crossMove.hot?43:32);
 const f={x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d};
 if(patrolSpawnBlocked(f.x,f.y,3,true)||!sight(m,f,2))return target;
 m.crossAimed=true;m.crossLeads=(m.crossLeads||0)+1;return f
}
function crossRest(m,n){
 return m.crossMove?(m.crossAimed?n+.24:Math.max(.53,n*(m.crossMove.hot?.81:.89))):n
}

// A short second beat in the optional guard only: a runner tries to cut the winch cable.
function craneRunnerStep(m,dt){
 if(!m.craneRunner||crane?.state!=='defend')return false;
 const at={x:CRANE.x+(crane.lane==='west'?11:-11),y:CRANE.y+2},d=dist(m,at);
 if(!sight(m,at,m.r+1))return false;
 if(m.craneRecover>0){m.craneRecover=Math.max(0,m.craneRecover-dt);return true}
 if(d>8){
  const a=norm(at.x-m.x,at.y-m.y),step=Math.min(d,m.v*dt);
  const x=m.x,y=m.y;swim(m,a.x*step,a.y*step,m.r);
  m.dir=dirs(a);stableEnemySide(m,dt,a.x);
  return Math.hypot(m.x-x,m.y-y)>.005
 }
 if(!m.craneWind)Sound.cue('alert');
 m.craneWind=Math.min(1,m.craneWind+dt);
 if(m.craneWind>=.93){
  m.craneWind=0;m.craneRecover=.80;
  crane.integrity--;crane.tugAt=t;crane.left=Math.max(0,crane.left-2.8);
  Sound.cue('hurt');puff(at.x,at.y-9,'#ffce8a',5);
  if(crane.integrity<=0)failCrane('吊机电缆被剪断');
  else note('电缆被咬坏一处',1.0)
 }
 return true
}

function spawn(){
  if(crossCredit){crossCredit=0;return}
  if(sp>=remaining)return;
  const team=finalCohortSize();
  if(team>1&&sp===remaining-team){
   // No additional small mobs behind the bosses. Wait here if the preceding pack is still alive.
   if(foes.some(m=>m.hp>0&&domainFoe(m))||gateArrivals.length)return;
   queueCohort(team);return
  }
  if(queueCrosswatch(sp,team))return;
  let a=sp++,j=spawnKind(w,a);
  const bossKind=team>1?'':bossDockKind(w,a,pressure),boss=!!bossKind;
  if(boss)j=BOSS_CARDS[bossKind].id;
  const rad=boss?16:(NEW_MOBS[j]?.r??(j===1?8:6));
  const outside=!trial&&p.x>=OUTER_EDGE,
   inDock=!trial&&p.x>=EAST_EDGE,
   dockBand=p.y<232?0:p.y>367?1:2,
   spawnLimit=outside?X1:PUMP_X1,
   list=outside?OUTER_GATES:inDock?EAST_PORT_ORDERS[dockBand].map(i=>gates[OLD_GATE_N+i]):p.x<765&&w<=2&&!pressure?gates.slice(0,OLD_GATE_N):gates;
  const shift=inDock?(a+Math.floor(a/4)+w-1)%list.length:(a%3+Math.floor(a/3)*2+w)%list.length;
  const ports=list.map((_,i)=>{
   const [gx,gy]=list[(i+shift)%list.length];
   const x=bound(gx,X0+rad+3,spawnLimit-rad-3),y=bound(gy,Y0+rad+3,PORT_Y1-rad-3);
   return {x,y,gx,gy,d:Math.hypot(x-p.x,y-p.y)}
  }).filter(q=>!patrolSpawnBlocked(q.x,q.y,rad+1));
  const far=ports.filter(q=>q.d>(inDock?103:140));
  const port=inDock?(far[0]||ports[0]):((far.length?far:ports).find(q=>!nearSpawnView(q.x,q.y))||far[0]||ports[0]);
  if(!port){sp--;return}
  const r0=rr(),r1=rr();
  if(w===1&&a===3&&!pressure&&j===4&&!inDock){
   // Pick the shortest clear approach, but keep its starting tile out of frame.
   let spot=null,best=1e8;
   for(let n=0;n<16;n++)for(let d=115;d<=385;d+=15){
    const angle=TA*n/16,x=p.x+Math.cos(angle)*d,y=p.y+Math.sin(angle)*d;
    if(d>=best||nearSpawnView(x,y)||patrolSpawnBlocked(x,y,rad+4)||!walkSight(p,{x,y},rad+1))continue;
    spot={x,y};best=d;
   }
   if(spot&&commitPatrolSpawn({j,boss,rad,...spot}))return
  }
  if(!boss&&!inDock){
   for(let i=0;i<14;i++){
    const q=a*2.4+w*.82+i*.62,d=Math.min(port.d,183+i*11+rr()*52);
    const x=p.x+Math.cos(q)*d,y=p.y+Math.sin(q)*d;
    if(d<140||nearSpawnView(x,y)||patrolSpawnBlocked(x,y,rad+4))continue;
    if(commitPatrolSpawn({j,boss,rad,x,y,sentinel:sentinelSlot(a,j)}))return
   }
  }
  const x=bound(port.x+(r0-.5)*18,X0+rad+3,spawnLimit-rad-3),y=bound(port.y+(r1-.5)*18,Y0+rad+3,PORT_Y1-rad-3);
  const at=patrolSpawnBlocked(x,y,rad+1)?{x:port.x,y:port.y}:{x,y};
  const entry={j,boss,bossKind,rad,sentinel:!boss&&sentinelSlot(a,j),...at};
  if(nearSpawnView(at.x,at.y)){
   gateArrivals.push({...entry,gx:port.gx,gy:port.gy,t:GATE_WARNING});return
  }
  if(!commitPatrolSpawn(entry))sp--
 }
 function patrolArrivalBlocked(q){return patrolSpawnBlocked(q.x,q.y,q.rad+1,!!q.cross)}
 function commitPatrolSpawn(q){
  if(patrolArrivalBlocked(q))return false;
  enterSpawn(q);return true
 }
 function enterSpawn({j,boss,bossKind,rad,x,y,cohort=0,cohortIndex=0,cross=null,sentinel=false}){
  if(boss&&AREA_D[bossKind]&&(areaScene!==AREA_D[bossKind]||!areaInside({x,y},rad)))return;
  const info=bossInfo({bossKind}),pace=challenge(),hl=heatLevel();
  const hHpExtra=hl>=8?(hl-7)*.048:0;
  const pHpExtra=pressure>=5?(pressure-4)*.14:0;
  const hpScale=boss?1:(1+pressure*.14+pressure*pressure*.016+pHpExtra)*(difficulty==='hard'?1.15:1)*(1+hl*.062+hHpExtra);
  let hp=boss?(pace.hp+packLife(info,pace,cohort)):Math.round((pace.hp+(NEW_MOBS[j]?.hp??[3,7,4,4][j])+(w>2&&j===1?2:0))*hpScale);
  let spd=((boss?(info.pace||36)*1.12:(NEW_MOBS[j]?.speed??[58,40,54,42][j])+w*2.2)+Math.min(22,pressure*4.2))*pace.speed;
  let elite='',eshield=0,eshieldMax=0;
  if(!boss&&!trial&&!bossRush&&!trainingMode&&(w>=2||pressure>0||difficulty==='hard'||heatOn('hElite')||trialMarks>0||dailyRun?.rule==='allElite')){
   const baseE=dailyRun?.rule==='allElite'?.65:(w===1&&!pressure&&difficulty==='hard')?0.12:Math.min(.48,.14+(w-1)*.05+pressure*.055+(difficulty==='hard'?.08:0));
   const eChance=Math.min(.82,(heatOn('hElite')?Math.max(.24,baseE*2.0):baseE)+trialMarks*.12);
   if(rr()<eChance){
    elite=ELITE_KEYS[Math.floor(rr()*ELITE_KEYS.length)];
    const ef=ELITE_AFFIXES[elite];
    hp=Math.max(hp+2,Math.round(hp*ef.hp));spd*=ef.spd;
    if(ef.shield){eshield=Math.max(3,Math.round(hp*ef.shield));eshieldMax=eshield}
   }
  }
  foes.push({k:j,x,y,hp,max:hp,v:spd,anim:rr()*5,dir:4,hit:0,freeze:0,at:0,stage:0,cool:.35+rr(),time:0,lx:0,ly:0,dead:0,r:rad,id:na++,boss,bossKind:boss?(bossKind||'crab'):'',round:cohortIndex,slow:0,cohort,cohortIndex,sentinel,elite,eshield,eshieldMax});
  if(elite){ring(x,y,ELITE_AFFIXES[elite].col,22,.36)}
  // Water/portal splash-in entrance effect
  ring(x,y,'#9ad9d4',rad+6,.28,'sceneRipple');
  if(!worksQuiet.matches)for(let si=0;si<5;si++)particles.push({x:x+(rr()-.5)*10,y:y-2,color:si%2?'#c2f4f0':'#74b4c0',vx:(rr()-.5)*24,vy:-18-rr()*22,t:.24+rr()*.16});
  if(cross){const m=foes.at(-1);m.crossPack=cross.id;m.crossMove={aim:cross.aim,wing:cross.wing,hot:cross.hot,left:1.82};m.cool=cross.wing?.61:.40;}
  if(boss){if(!cohort){Sound.cue('boss');note('警报　'+info.name+'进入泵站',2.1)}if(bossKind!=='corn'&&bossKind!==ROOT_WITCH)ring(x,y,info.color,40,.65)}
 }
 function tickArrivals(dt){
  let team=0;
  for(let i=0;i<gateArrivals.length;){
   const q=gateArrivals[i];q.t-=dt;
   if(q.t>0){i++;continue}
   if(patrolArrivalBlocked(q)){
    // If geometry ever changes under a queued gate, keep its wave slot and visibly reassign it.
    const fallback=gates.concat(OUTER_GATES).map(([gx,gy])=>({gx,gy,x:bound(gx,X0+q.rad+3,X1-q.rad-3),y:bound(gy,Y0+q.rad+3,PORT_Y1-q.rad-3),rad:q.rad,cross:q.cross}))
     .filter(z=>!patrolArrivalBlocked(z)&&!gateArrivals.some(other=>other!==q&&dist(other,z)<27));
    const spot=fallback.find(z=>!nearSpawnView(z.x,z.y))||fallback[0];
    if(spot)Object.assign(q,spot);
    q.t=spot?GATE_WARNING:.20;if(spot)q.warning=GATE_WARNING;i++;continue
   }
   ring(q.x,q.y,'#ffa66d',17,.3);
   if(!commitPatrolSpawn(q)){q.t=.20;i++;continue}
   gateArrivals.splice(i,1);
   if(q.cohort)team=q.cohort
  }
  if(team){Sound.cue('boss');note(team===2?'双首领已到场':'三首领已到场',1.7)}
 }





















const safeOffsets=[1,-1,COL,-COL];
function flowBuild(goal,heroTrack=false){
 const radii=new Set(foes.filter(m=>m.hp>0&&!m.neutral&&!m.rootAnchor).map(m=>m.r));
 for(const rad of radii){
  const key=heroTrack?'visiblehero'+rad:rad;let nav=flows.get(key);
  if(!nav){
   const N=COL*ROW,mask=new Uint8Array(N),links=new Uint8Array(N),eps=.10,r=rad+eps;
   const end=domainEnabled()?N:Math.min(N,COL*(Math.ceil((DOMAIN_LIP+10)/10)));
   for(let i=0;i<end;i++){const v=rampPoint(i);mask[i]=!isBlock(v.x,v.y,r)&&railHullClear(v.x,v.y,v.x,v.y,r,false)}
   for(let i=0;i<end;i++)if(mask[i]){
    const v=rampPoint(i);
    for(const [off,a,b,dx,dy] of [[1,1,2,10,0],[COL,4,8,0,10]]){
     if(!mask[i+off])continue;
     if(!isBlock(v.x+dx*.5,v.y+dy*.5,r)&&railHullClear(v.x,v.y,v.x+dx,v.y+dy,r,false)){
      links[i]|=a;links[i+off]|=b;
     }
    }
   }
   nav={mask,links,steps:new Int16Array(N),q:new Int32Array(N),target:-2};flows.set(key,nav);
  }
  const {mask,links,steps,q}=nav,xx=goal.x/10|0,yy=goal.y/10|0;
  let home=xx+yy*COL;
  if(!mask[home]){
   let cost=Infinity;home=-1;
   for(let y=yy-4;y<=yy+4;y++)for(let x=xx-4;x<=xx+4;x++){
    const idx=x+y*COL;if(!mask[idx])continue;const v=rampPoint(idx);
    const d=dist(v,goal);if(d<cost){cost=d;home=idx}
   }
  }
  if(nav.target===home)continue;
  nav.target=home;steps.fill(-1);if(home<0)continue;
  steps[home]=0;q[0]=home;let last=1;
  for(let i=0;i<last;i++){const u=q[i],bits=links[u];for(let k=0;k<4;k++){
   if(!(bits&(1<<k)))continue;const v=u+safeOffsets[k];if(steps[v]!==-1)continue;
   steps[v]=steps[u]+1;q[last++]=v
  }}
 }
 flow=flows
}
function sight(o,d,r=4){
 // Clip the whole segment against the expanded rectangular pump housings.
 const u=d.x-o.x,v=d.y-o.y;
 if(areaScene&&(!areaInside(o)||!areaInside(d))||!areaScene&&!domainLine(o,d,r))return false;
 for(const [x,y,w,h] of (areaScene?.walls||worldWalls(o,d))){
  if(Math.max(o.x,d.x)<=x-r||Math.min(o.x,d.x)>=x+w+r||Math.max(o.y,d.y)<=y-r||Math.min(o.y,d.y)>=y+h+r)continue;
  if(!u||!v)return false;
  const a=(x-r-o.x)/u,b=(x+w+r-o.x)/u,c=(y-r-o.y)/v,e=(y+h+r-o.y)/v;
  if(Math.max(0,Math.min(a,b),Math.min(c,e))<Math.min(1,Math.max(a,b),Math.max(c,e)))return false
 }
 return true
}
function patrolGoal(goal,r){
 if(patrolActorInside(goal.y,r))return goal;
 const zone=domainAt(goal.x,goal.y)||Object.values(DOMAIN_WORLDS).find(q=>goal.x>=q.west&&goal.x<=q.east);
 const x=zone?(zone.west+zone.east)*.5:goal.x;
 return {x,y:DOMAIN_LIP-22-r}
}
function toward(m,g){
 const vec=pt=>{const n=norm(pt.x-m.x,pt.y-m.y);n.maxStep=dist(m,pt);return n};
 const grid=flows.get(g===p&&decoy?'visiblehero'+m.r:m.r)?.steps,see=pt=>swimmerSight(m,pt,Math.max(.1,m.r-.025));
 // A decoy on the other side of cover does not erase a visible hero.
 if(g===decoy&&p&&dist(m,p)<125&&!sight(m,g,2)&&sight(m,p,2))g=p;
 if(see(g)){
  if(!m.domain&&dist(m,g)<160){
   const a=(m.id*2.3999632297)%TA,v=m.boss?(m.bossKind==='ray'?74:m.bossKind==='eel'?48:41):onlyDeckContact(m)?(m.k===1?23:16):(m.k===7?30:54);
   const pt={x:g.x+Math.cos(a)*v,y:g.y+Math.sin(a)*v};
   if(!isBlock(pt.x,pt.y,m.r+.05)&&see(pt)&&sight(pt,g,1))return vec(pt)
  }
  return vec(g)
 }
 const x=m.x/10|0,y=m.y/10|0;let best=Infinity,goal=null;
 if(grid)for(let u=-3;u<=3;u++)for(let v=-3;v<=3;v++){
  const idx=(y+v)*COL+x+u,c=grid[idx];if(!(c>=0))continue;
  const end=rampPoint(idx),d=dist(m,end);if(d<.3)continue;
  const cost=c+d*.084+dist(g,end)*.0006;
  if(cost<best&&see(end)){best=cost;goal=end}
 }
 if(goal)return vec(goal);
 // Never drive into an occluder with no route; follow a reachable local edge and retry.
 let fallback=null,low=Infinity;
 for(let j=0;j<12;j++){
  const a=j*TA/12,z={x:m.x+Math.cos(a)*12,y:m.y+Math.sin(a)*12};
  const d=dist(z,g);if(d<low&&!isBlock(z.x,z.y,m.r+.05)&&see(z)){fallback=z;low=d}
 }
 return fallback?vec(fallback):{x:0,y:0,maxStep:0}
}
// Keep physical separation independent of path heading. There is no random warp or spawn rewrite.
// Ignore different floors, neutral residents and scripted/telegraphed attackers.
function pickHunt(m){
 if(!decoy)return p;
 if(m.domain&&!domainWatch(m,decoy))return p;
 if(sight(m,decoy,2)){m.sawLureUntil=t+.45;return decoy}
 if(t<(m.sawLureUntil||0))return decoy;
 return sight(m,p,2)?p:decoy
}
function spacePursuers(dt){
 const cells=new Map(),span=36;
 for(const m of foes){
  if(m.hp<=0||m.neutral||m.rootAnchor||m.intro>0||m.domain||m.craneRunner)continue;
  const X=Math.floor(m.x/span),Y=Math.floor(m.y/span);
  for(let i=X-1;i<=X+1;i++)for(let j=Y-1;j<=Y+1;j++){
   const list=cells.get(i+64*j);if(!list)continue;
   for(const q of list){
    const dx=m.x-q.x,dy=m.y-q.y,lim=m.r+q.r+1,d=Math.hypot(dx,dy);
    if(d>=lim||contactDeck(m)!==contactDeck(q)||!sight(m,q,0))continue;
    const a=d>.001?Math.atan2(dy,dx):m.id*2.39996,fx=Math.cos(a),fy=Math.sin(a),
     k=Math.min((lim-d)*.49,dt*72),f=m.stage===1||m.stage===2&&m.plan||m.freeze>0?0:(m.boss?.7:1),b=q.stage===1||q.stage===2&&q.plan||q.freeze>0?0:(q.boss?.7:1);
    if(f)swim(m,fx*k*f,fy*k*f,m.r);if(b)swim(q,-fx*k*b,-fy*k*b,q.r)
   }
  }
  const key=X+64*Y;let list=cells.get(key);if(!list)cells.set(key,list=[]);list.push(m)
 }
}
function puff(x,y,col,n=7){for(let i=0;i<n;i++){let a=rr()*TA,z=9+rr()*33;particles.push({x,y,color:col,vx:Math.cos(a)*z,vy:Math.sin(a)*z,t:.18+rr()*.26})}}
function ring(x,y,col,r,ttl=.36,type='ring'){fx.push({x,y,col,r,t:ttl,max:ttl,type})}
function hurt(m,n,why,intent=''){if(m.hp<=0||m.zoneMob&&m.intro>0||!domainHit(m,why,intent,n))return;if(m.rootAnchor){rootCutAnchor(m,n);return;}if(m.bossKind===ROOT_WITCH)n=rootGrappleSkinDamage(m,n);
 if(m.bossKind==='corn'&&m.intro>0)return;
 if(m.zoneMob&&m.role>=2)n=guardFrontal(m,n,why);
 let isCrit=false;
 if(m.boss&&why==='gate'){if(m.bossKind==='crab'||!m.bossKind){openKingShell(m);addHitstop(.036);addShake(3.2,.18)}else if(m.bossKind==='corn')cornResetMove(m,.78,'caught');else if(m.bossKind===ROOT_WITCH){if(m.rootPlan){m.stage=3;m.time=m.rootPlan.down;}else m.cool=.65;}else reefRelease(m)}
 if(m.boss&&m.staggerT>0){n*=1.35;isCrit=true}
 else if(m.boss&&m.shell>0&&KING_SCORE_DAMAGE.has(why)){n*=1.35;isCrit=true}
 if(why==='skill'&&modCount('skillAmp')>0)n*=(1+.4*modCount('skillAmp'));
 if((why==='skill'||why==='ult')&&modCount('redSoul')>0)n*=1.6;
 if((why==='gate'||why==='canister')&&modCount('floodBoost')>0)n*=(1+.45*modCount('floodBoost'));
 if(m.boss&&modCount('pierce')>0&&['shot','shot2','melee','arc'].includes(why))n*=(1+.12*modCount('pierce'));
 if(['shot','shot2','melee','vial','arc','page'].includes(why)){const st=gearStars(kit);if(st>0)n*=(1+st*.08)}
 if(modCount('redBlood')>0)n*=1.65;
 if(modCount('furyEdge')>0&&p&&p.hp<=45)n*=(1+.25*modCount('furyEdge'));
 if(overdriveTier()>=3)n*=1.15;
 if(sonarMarkT>0){n*=1.25;isCrit=true}
 let usedPdCrit=false;
 if(p&&p.pdCrit>0&&['shot','shot2','melee','skill','vial','arc'].includes(why)){
  n*=(modCount('dodgePro')>0?1.95:1.6);p.pdCrit=0;isCrit=true;usedPdCrit=true;addHitstop(.032);addShake(2.1,.13);
 }
 const cc=critChance();
 if(!isCrit&&cc>0&&['shot','shot2','melee','skill','vial','arc','page'].includes(why)&&rr()<cc){
  n*=(modCount('redReaper')>0?1.85:1.5);isCrit=true;
  if(modCount('redReaper')>0)addUltCharge(3);
 }
 n=Math.max(.5,Math.round(n*10)/10);
 recordDmg(why,n);
 m.hit=.15;
 if(m.boss&&m.hp>0&&!(m.staggerT>0))applyBossStagger(m,n,why,usedPdCrit);
 if((m.eshield||0)>0&&!m.boss){
  const shAbs=Math.min(m.eshield,n);
  m.eshield-=shAbs;n=Math.max(0,Math.round((n-shAbs)*10)/10);
  popNum(m.x+(rr()-.5)*6,m.y-16,'🛡'+Math.ceil(shAbs),'#8ef4ff',false);
  if(m.eshield<=0){
   m.eshield=0;m.freeze=Math.max(m.freeze||0,.65);
   addHitstop(.036);addShake(2.6,.15);Sound.cue('shBreak');haptic(26);
   ring(m.x,m.y,'#ffd978',26,.36);puff(m.x,m.y-10,'#9efcff',10);
   popNum(m.x,m.y-24,'✦ 破盾!','#ffe27a',true);
  }
  if(n<=0){puff(m.x,m.y-9,'#9efcff',3);return}
 }
 m.hp-=n;
 if(m.boss&&m.hp>0&&m.hp/m.max<=.48&&!m.enragedAnnounced){
  m.enragedAnnounced=true;addShake(4.6,.28);Sound.cue('boss');
  ring(m.x,m.y,'#ff7078',58,.52);puff(m.x,m.y-14,'#ff8875',18);
  popNum(m.x,m.y-34,'🔥 狂潮觉醒!','#ff8875',true);
 }
 const popCol=why==='gate'?'#8bf4ff':why==='canister'||why==='facility'?'#ffad66':isCrit?'#ffe072':why==='melee'?'#f6f8ff':'#fff2d6';
 popNum(m.x+(rr()-.5)*8,m.y-(m.boss?24:14),String(n>=10?Math.round(n):n)+(isCrit?'!':''),popCol,isCrit||n>=9);
 if(why==='melee')addShake(1.4,.09);
 if(m.boss)kiteRecordHit(m,why,n);
 if(m.domain){
  if(m.hp>0){if(m.bossKind===CORN_STUDY)cornLookOnHit(m,why);puff(m.x,m.y-9,'#e6bc91',4);return}
  m.dead=m.bossKind===CORN_STUDY?.74:.46;m.stage=0;Sound.cue('kill');
  addHitstop(.055);addShake(5.5,.34);
  if(m.boss){rootRemoveAnchors(m.rootPlan);m.pranks=[];m.cornHazards=[];m.z=0;ring(m.x,m.y,GOLD,64,.54);puff(m.x,m.y-12,GOLD,22);triggerBossVanquish(m);domainVictory(m.domain,m)}
  else puff(m.x,m.y-10,'#ceb3a2',7);
  return
 }
 if(m.hp<=0&&m.craneCrew){m.hp=0;m.dead=.29;m.stage=0;Sound.cue('kill');puff(m.x,m.y-9,'#8db7bb',4);return}
 if(m.hp>0&&m.bossKind===CORN_STUDY)cornLookOnHit(m,why);if(m.hp<=0)Sound.cue('kill');if(m.boss&&m.hp<=0){if(m.bossKind===ROOT_WITCH)rootRemoveAnchors(m.rootPlan);triggerBossVanquish(m);ring(m.x,m.y,GOLD,83,.84);puff(m.x,m.y-17,GOLD,43);score+=bossInfo(m).score;runStats.bossesSlain.add(m.bossKind||'crab');if((m.bossKind==='crab'||!m.bossKind)&&!runStats.tookDmgSinceBoss)unlockExtraMerit('crabFlawless');note(bossInfo(m).name+"击破　+"+bossInfo(m).score,1.8)}puff(m.x,m.y-9,why==='gate'?ICE:'#e6bc91',4);if(m.hp>0)return;
 addDecal(m.x,m.y,m.boss?'scorch':'splat',m.boss?24:m.elite?14:10);
 if(m.elite){
  onEliteDeath(m);
  runStats.elitesSlain=(runStats.elitesSlain||0)+1;
  if(runStats.elitesSlain>=5)unlockExtraMerit('eliteHunter');
  const eb=350+pressure*100;score+=eb;
  popNum(m.x,m.y-24,'👑 精英击破 +'+eb,ELITE_AFFIXES[m.elite].col,true);
  drops.push({x:m.x,y:m.y,type:p.hp<68&&rr()<.5?'hp':'cell',t:24});
 }
 m.dead=.46;m.stage=0;if(m.bossKind===CORN_STUDY){m.pranks=[];m.cornHazards=[];m.z=0;m.dead=.74;for(const q of shots)if(q.cornCorn)q.t=0;}
 if((m.freeze>0||m.slow>0)&&modCount('dragonShatter')>0){
  ring(m.x,m.y,'#9ef8ff',58,.36,'ice');puff(m.x,m.y-8,'#c8ffff',12);
  for(const o of foes)if(o!==m&&o.hp>0&&domainEngaged(o)&&dist(o,m)<=58){hurt(o,6,'facility');if(o.hp>0)o.freeze=Math.max(o.freeze||0,o.boss?.35:.9)}
 }
 if(waveEvent?.kind==='bounty'&&waveEvent.targetId===m.id)completeWaveEvent();
 if(['shot','shot2','melee','vial','arc','page'].includes(why))recordGearKill(kit);
 addUltCharge(m.elite?10:4);
 recentKills.push(clock);recentKills=recentKills.filter(kt=>clock-kt<=.52);
 if(recentKills.length>=4&&multiKillCd<=0){
  multiKillCd=1.8;score+=Math.round(400*(doubleScoreT>0?2:1)*heatMult());
  popNum(p.x,p.y-34,'✦ 瞬间清场 +400!','#ffe88c',true);
  unlockExtraMerit('multiKill');
 }
 kills++;chain=chainTime>0?chain+1:1;chainTime=Math.max(1.55,3.8-.11*chain);maxChain=Math.max(maxChain,chain);score+=Math.round(chain*(100+20*Math.min(pressure,5))*(doubleScoreT>0?2:1)*heatMult());if(why==='gate'){gateKills++;if(gateKills>=10)unlockExtraMerit('floodSweep')}
 if(modCount('leech')>0&&chain>0&&chain%10===0){const h=Math.max(1,Math.round(5*modCount('leech')*healMult()));p.hp=Math.min(playerMaxHp(),p.hp+h);popNum(p.x,p.y-20,'+'+h+' HP','#88ffbc',false);if(hasSynergy('synImmortal')&&!modCount('redOverclock')){p.shield=Math.min(playerMaxHp(),(p.shield||0)+12);popNum(p.x,p.y-30,'🛡 +12','#7ef2ff',false)}}
 if(modCount('ammoScav')>0&&kit>0&&kit!==4&&kit!==5&&rr()<.25*modCount('ammoScav')){ammo[kit]=Math.min(99,ammo[kit]+1);popNum(p.x,p.y-18,'+1 弹','#ffe699',false)}
 const od=overdriveTier();
 if(od>prevOverdriveTier){
  prevOverdriveTier=od;
  const tag=['','S 级过载!','SS 级炽燃!','SSS 逆潮传说!'][od];
  const col=['','#ffd76a','#ff9a44','#f08cff'][od];
  popNum(p.x,p.y-28,'✦ '+tag,col,true);ring(p.x,p.y,col,38,.42);Sound.cue('up');
  if(od>=1)unlockExtraMerit('overdriveS');
  if(od>=3)unlockExtraMerit('overdriveSSS');
 }
  const byKills=unlock===2&&chain<9&&kills>=39;
  if((chain>=3&&unlock===0)||(chain>=6&&unlock===1)||(unlock===2&&(chain>=9||byKills))){
   unlock++;Sound.cue('up');ammo[unlock]+=[0,17,11,14][unlock];p.newGearMask=(p.newGearMask||0)|(1<<unlock);
   note((byKills?'累计击破 '+kills+' 只':'×'+chain)+'　'+items[unlock]+' 已入武器架',2.5);ring(p.x,p.y,GOLD,26);
  }
 if(kills%(waveWeather==='fog'?3:4)===0||m.boss)drops.push({x:m.x,y:m.y,type:kills%13===0||m.boss?'hp':'cell',t:22});}
function wounded(n,source='',origin=null){if(inv>0||mode!=='play'||p.hp<=0)return;Sound.cue('hurt');haptic(22);recordHitArc();const before=p.hp,mul=(kingTrial&&source===trialBoss||areaRun?.phase==='boss'&&areaRun.id===source||bossRush&&bossRush.stage>=2&&RUSH_STAGES[bossRush.stage]?.kind===source)?(BOSS_TRIAL_TUNE[source]?.harm??1):1;let dmg=mul*Math.round(n*challenge().harm*(modCount('redBlood')>0?1.45:1)*(1+bloodCurses*.15));runStats.tookDmgSinceBoss=true;if(p.shield>0&&dmg>0){const hadShield=p.shield,absorb=Math.min(p.shield,dmg);p.shield-=absorb;dmg-=absorb;popNum(p.x,p.y-22,'🛡 -'+absorb,'#7ef2ff',false);ring(p.x,p.y,'#7ef2ff',22,.28);if(hadShield>0&&p.shield<=0&&hasSynergy('synImmortal')){ring(p.x,p.y,'#9efcff',72,.42);for(const s of shots)if(s.k===9&&dist(s,p)<=74)s.t=0;for(const m of foes)if(m.hp>0&&dist(m,p)<=74)pushEnemy(m,m.x-p.x,m.y-p.y,28);popNum(p.x,p.y-30,'✦ 盾破震退!','#9efcff',true)}}p.hp=trainingMode?Math.max(1,p.hp-dmg):Math.max(0,p.hp-dmg);markDamage(before,origin);inv=heatLevel()>=6?.42:difficulty==='hard'?.56:.72;p.hit=.26;hurtFlash=.36;addShake(dmg>0?4.2:2.0,.22);if(dmg>0)popNum(p.x,p.y-18,'-'+dmg,'#ff7a7a',dmg>=15);puff(p.x,p.y-16,ALARM,7);if(!p.hp){p.death=.7;cleanInput()}}
function swap(){rotateGear()}
function fire(){
 if(p.cd>0||p.hp<=0||ammo[kit]<=0)return false;
 const k=kit,a=Math.atan2(aim.y,aim.x);
 if(ADD_GEAR[k]){attackWithGear(k,a);return true}
 meritUse(k);p.visualGear={k,a,at:t};Sound.cue('fire');p.dir=dirs(aim);p.recoil=.18;p.armV=Math.min(56,p.armV+[34,45,52,44][k]);p.shotA=a;p.shotTick++;
 p.cd=[ [.206,.298,.252,.332][hero],.419,.493,.45][k]/fireRateMult();if(k)ammo[k]--;
 const mount=gearMount(hero,p,poseNow(),k),anchor={x:mount.mx,y:mount.my-bridgeHeight(p.x,p.y)},dx=Math.cos(a),dy=Math.sin(a);
 let sx=p.x+dx*7,sy=p.y+dy*7;
 if(isBlock(sx,sy,1)||!sight(p,{x:sx,y:sy},1)){sx=p.x;sy=p.y}
 const v=[[284,315,347,241][hero],245,379,313][k];
 const extraBnc=modCount('ricochet')+(dailyRun?.rule==='ricochet'?2:0);
 const fanAngles=k===1?[-.255,-.1275,0,.1275,.255]:(k===0&&hero===0&&modCount('whaleSplit')>0)?[-.24,0,.24]:(k===0&&hero===2)?[-.22,0,.22]:[0];
 const twinOffsets=(k===0&&hero===1&&modCount('dragonTwin')>0)?[-5,5]:[0];
 spawnCasing(p.x,p.y-9,a,k);
 for(const off of twinOffsets)for(const o of fanAngles){
  const px=-dy*off,py=dx*off;
  const isCatSide=k===0&&hero===2&&o!==0;
  let basePwr=[[1.24,1.92,.90,1.70][hero],1,4,3][k];
  if(k===0&&hero===0&&o!==0)basePwr=.85;
  if(k===0&&hero===0&&o===0&&p.shotTick%4===0)basePwr=2.0;
  if(k===0&&hero===1&&twinOffsets.length>1)basePwr=1.38;
  if(isCatSide)basePwr=.42;
  shots.push({x:sx+px,y:sy+py,ox:sx+px,oy:sy+py,born:t,hx:anchor.x-(sx+px),hy:anchor.y-(sy+py-10),vx:Math.cos(a+o)*v*(isCatSide?.94:1),vy:Math.sin(a+o)*v*(isCatSide?.94:1),
  t:[hero===2?(isCatSide?.82:1.026):1.06,.61,1.26,.99][k],k,id:hero,power:basePwr,returnable:k===0&&hero===2&&o===0,
  homing:isCatSide?4.5:0,
  megaWave:k===0&&hero===0&&o===0&&p.shotTick%4===0,
  frostBurst:k===0&&hero===1&&p.shotTick%3===0,
  miniPyre:k===0&&hero===3&&p.shotTick%4===0,
  bounces:extraBnc,extraPierce:modCount('pierce')+(isCatSide?1:0),
  col:k===1?GOLD:k===2?ICE:projColor[hero],volley:p.shotTick,seen:new Set(),intent:domainIntent(activeAim())})
 }
 if(k===0&&gearStars(0)>=3&&p.shotTick%3===0){
  const ea=a+(p.shotTick%6===0?.07:-.07);
  shots.push({x:sx,y:sy,ox:sx,oy:sy,born:t,hx:anchor.x-sx,hy:anchor.y-(sy-10),vx:Math.cos(ea)*v*1.08,vy:Math.sin(ea)*v*1.08,
  t:1.0,k:0,id:hero,power:[1.1,1.6,.95,1.5][hero],returnable:false,bounces:extraBnc,extraPierce:modCount('pierce')+1,
  col:'#9ef8ff',volley:p.shotTick,seen:new Set(),intent:domainIntent(activeAim())});
 }
 return true
}

 function skill(){
  if(mode!=='play'||p.hp<=0)return;
  if(p.dash>0){p.nextSkill=t+.23;return}
  if(p.scd>0){note('专技回充 '+Math.ceil(p.scd)+' 秒',.8);return}
  meritUse('skill');p.scd=[5.4,5.4,5.7,6.2][hero]*Math.pow(.78,modCount('skillAmp'))*(modCount('redSoul')>0?.65:1)*(dailyRun?.rule==='haste'||trainingMode?.55:1);Sound.cue('skill');p.cast=.48;p.castA=p.yaw;
  if(modCount('redSoul')>0&&p.hp>1){const cost=Math.min(6,p.hp-1);p.hp-=cost;popNum(p.x,p.y-22,'🔥 焚魂 -'+cost,'#ff7a8a',false)}
  addShake(2.0,.14);
  p.castSector=p.dispDir;p.castStand=!p.walking&&!p.dash;p.castAim={...aim};p.castTarget=null;p.castDomain=domainIntent();
  if(hero===3){
   if(assist&&!activeAim()){
    const target=autoTarget();
    if(target)p.castTarget={x:target.x,y:target.y}
   }else if(joyA){
    if(Math.hypot(padA.x,padA.y)>(p.aimOn?.145:.215))p.castAim=norm(padA.x,padA.y)
   }else if(mx&&!locked&&!keys.has('Space')){
    p.castTarget={x:mx.x+camera.x,y:mx.y+camera.y+8}
   }
  }
  note(heroes[hero][1],.85)
 }
function pulse(){let q=poseNow(),pt=tapPoint(hero,p,q);fx.push({x:pt.x,y:pt.y-bridgeHeight(p.x,p.y),a:p.castA,style:hero,type:'signature',t:.33,max:.33});
 if(hasSynergy('synPrism')){
  for(let i=0;i<6;i++){
   const pa=p.castA+i*TA/6;
   shots.push({x:p.x,y:p.y,ox:p.x,oy:p.y,born:t,hx:0,hy:-10,vx:Math.cos(pa)*310,vy:Math.sin(pa)*310,t:.95,k:0,id:hero,power:2.5,returnable:false,bounces:2,extraPierce:1,col:'#ffe48c',volley:p.shotTick,seen:new Set(),intent:p.castDomain});
  }
 }
 if(hero===0){
  // 汐鲸 · 鲸歌聚能炮：近身声浪推潮 + 沿瞄准方向轰出 150px 清弹声波主炮！
  let rad=modCount('whaleBulwark')>0?92:74;
  if(modCount('whaleBulwark')>0){p.shield=Math.min(playerMaxHp(),(p.shield||0)+16);popNum(p.x,p.y-24,'🛡 +16','#7ef2ff',false)}
  ring(p.x,p.y,ICE,rad,.56,'sonic');
  const da=Math.atan2(p.castAim.y,p.castAim.x),dx=Math.cos(da),dy=Math.sin(da);
  fx.push({type:'sonicBlast',x:p.x+dx*10,y:p.y-10+dy*10,a:da,len:150,t:.44,max:.44});
  // Clear enemy bullets inside the directional acoustic wave cone
  for(const s of shots){
   if(s.k!==9||s.t<=0)continue;
   const rx=s.x-p.x,ry=s.y-p.y,proj=rx*dx+ry*dy,perp=Math.abs(rx*dy-ry*dx);
   if(proj>0&&proj<=155&&perp<=26+proj*.12){s.t=0;puff(s.x,s.y-6,'#9ef8ff',2)}
  }
  for(let m of foes){
   if(m.hp<=0||m.domain&&!(sight(p,m,1)&&(domainEngaged(m)||m.domain.id===p.castDomain)))continue;
   const d0=dist(m,p),rx=m.x-p.x,ry=m.y-p.y,proj=rx*dx+ry*dy,perp=Math.abs(rx*dy-ry*dx);
   const inBeam=proj>0&&proj<=155&&perp<=24+m.r+proj*.11;
   if(d0<=rad||inBeam){
    let u=inBeam?{x:dx,y:dy}:norm(rx,ry);
    if(domainEngaged(m)){
     const steps=m.boss?1:(modCount('whaleBulwark')>0?10:7);
     for(let z=0;z<steps;z++)swim(m,u.x*5,u.y*5,m.r);
     if(modCount('whaleBulwark')>0&&!m.boss)m.freeze=Math.max(m.freeze||0,.75);
    }
    hurt(m,inBeam?3.5:2.1,'skill',p.castDomain);
   }
  }
 }else if(hero===1){
  // 星龙 · 霜枪破潮刺：周身极寒冰封 + 扇形刺出 3 道穿透极霜冰枪！
  let rad=82;
  ring(p.x,p.y,'#b9b3ff',rad,.58,'ice');
  for(let m of foes)if(m.hp>0&&dist(m,p)<=rad&&(!m.domain||sight(p,m,1)&&(domainEngaged(m)||m.domain.id===p.castDomain))){
   if(domainEngaged(m))m.freeze=m.boss?.54:2.4;
   hurt(m,1.65,'skill',p.castDomain);
  }
  const da=Math.atan2(p.castAim.y,p.castAim.x);
  for(const o of [-.18,0,.18]){
   shots.push({x:p.x+Math.cos(da+o)*8,y:p.y+Math.sin(da+o)*8,ox:p.x,oy:p.y,born:t,hx:0,hy:-10,vx:Math.cos(da+o)*355,vy:Math.sin(da+o)*355,t:.72,k:0,id:1,power:2.55,frostLance:true,frostBurst:o===0,bounces:modCount('ricochet'),extraPierce:3+modCount('pierce'),col:'#a8ecff',volley:p.shotTick,seen:new Set(),intent:p.castDomain});
  }
 }else if(hero===2){
  // 星猫 · 星影星阵：留自动连射星矢的分身 + 瞬发 3 道追踪紫金星芒箭！
  decoy={x:p.x,y:p.y,t:3.3,fireCd:.40,pose:{...poseNow()}};inv=.58;ring(p.x,p.y,'#d8a4f2',30,.42,'after');
  const da=Math.atan2(p.castAim.y,p.castAim.x);
  for(const o of [-.34,0,.34]){
   shots.push({x:p.x,y:p.y,ox:p.x,oy:p.y,born:t,hx:0,hy:-10,vx:Math.cos(da+o)*325,vy:Math.sin(da+o)*325,t:.92,k:0,id:2,power:1.45,returnable:false,homing:5.8,bounces:modCount('ricochet'),extraPierce:1+modCount('pierce'),col:'#e8a8ff',volley:p.shotTick,seen:new Set(),intent:p.castDomain});
  }
 }else{
  // 绯语 · 炽环焚潮：瞄准处黄金书印轰爆 + 周身燃起 3.5 秒封面同款旋转黄金烈焰火环！
  let g=p.castTarget||{x:p.x+p.castAim.x*78,y:p.y+p.castAim.y*78};
  mark={x:bound(g.x,X0+4,X1-4),y:bound(g.y,Y0+4,Y1-4),t:.48,intent:p.castDomain};
  p.fireAuraT=Math.max(p.fireAuraT||0,3.5);p.fireAuraTick=0;p.fireAuraWard=0;
  ring(p.x,p.y,'#ffad5c',42,.42,'folio');puff(p.x,p.y-8,'#ffe699',10);
 }
}
function gate(automatic=false){if(mode!=='play'||p.hp<=0)return;if(areaScene){note('本区不接泵站主闸',.95);return;}if(gstate!==0){note(gstate===3?'回压剩 '+Math.ceil(gtime)+' 秒':'泄洪已开始',1);return}if(automatic!==true)meritUse('gate');Sound.cue('gate');worksWindSpan=automatic===true?1.84:1.15;gstate=1;gtime=1.15;note('泄洪预警：离开浅水，站黄边桥、岸或木栈道。',1.25);}
const homeDeck=blocks.map(a=>a.slice()),dryBridges=channels.map(c=>[...c.bridges]);
let pressure=0,surgeIn=0;
function configureDeck(cycle){
 for(let j=0;j<blocks.length;j++){
  const [x,y,l,h]=homeDeck[j];
  const n=cycle&&j<ORIGINAL_DECK?Math.round(Math.sin(cycle*2+j*1.66)*33):0;
  const dy=cycle&&j<ORIGINAL_DECK?Math.round(Math.cos(cycle+j*1.9)*9):0;
  blocks[j]=j<ORIGINAL_DECK?[bound(x+n,X0+45,932-45-l),bound(y+dy,Y0+45,PORT_Y1-45-h),l,h]:[x,y,l,h]
 }
 for(let i=0;i<2;i++){
  channels[i].bridges=dryBridges[i].map((x,j)=>cycle?fitRaisedLane(channels[i],x+Math.round(Math.sin(cycle*1.95+2.77*j+i*4)*73)):x)
 }
 flows.clear();flow=null;prime()
}
function continueWatch(){
 if(mode!=='won'||trial)return;
 const lapHeal=Math.max(4,Math.round(28*healMult()));
 pressureCheckpoint={lap:pressure+1,hp:Math.min(playerMaxHp(),p.hp+lapHeal),score,kills,maxChain,gateKills,unlock,kit,ammo:ammo.slice(),mods:{...runMods},hpPenalty,bloodCurses,trialMarks};
 openModDraft(()=>{pressureCheckpoint.mods={...runMods};enterPressure(pressureCheckpoint)},'高压 '+(pressure+1)+' · 战前改件');
}
// All of this is presentation: machine silhouettes and feedback never create colliders.
const worksQuiet=matchMedia('(prefers-reduced-motion: reduce)');
let worksWindSpan=1.15;
const worksMemory=new Map(),worksPlates=new Map();
const worksTone=['#9bc7b3','#f4bf72','#a0efdf','#c2badb'];
const worksLabels=['待机','起闸','泄洪','回压'];
function worksLine(c,w,...pts){
 b.strokeStyle=c;b.lineWidth=w;b.beginPath();b.moveTo(pts[0],pts[1]);
 for(let v=2;v<pts.length;v+=2)b.lineTo(pts[v],pts[v+1]);b.stroke()
}
function worksPlate(text,x,y,accent='#d8ddba'){
 const salt=text+accent;
 let c=worksPlates.get(salt);
 if(!c){
  const w=13+text.length*9;c=canvas(w,14);const old=b;b=c.getContext('2d');
  R(0,0,w,14,'#1d3544');R(1,0,w-2,1,'#647d7d');R(0,13,w,1,'#172633');
  R(3,4,2,5,accent);dockLabel(accent,8,8,text,9);b=old;worksPlates.set(salt,c)
 }
 b.drawImage(c,Math.round(x-c.width*.5),Math.round(y))
}
function worksNear(x,y,rx=36,ry=35){
 return x+rx>=camera.x&&x-rx<=camera.x+viewW&&y+ry>=camera.y&&y-ry<=camera.y+viewH
}
function worksStage(){
 const raw=gstate===1?1-bound(gtime/worksWindSpan,0,1):gstate===2?1:gstate===3?.75*bound((gtime-8.28)/.72,0,1):0;
 return worksQuiet.matches?(gstate===1?.46:gstate===2?1:gstate===3?.14:0):ease01(0,1,raw)
}
function worksStateLight(x,y,T){
 const color=worksTone[gstate],pulse=!worksQuiet.matches&&gstate===1&&Math.floor(T*4)%2===0;
 R(x-1,y-1,7,5,'#253744');R(x,y,5,3,pulse?'#ac794e':color);
 if(!pulse)R(x+1,y,2,1,'#fff1cb')
}
function worksHydraulic(o,i,T){
 const [x,y,w,h]=o.a,q=worksStage(),tone=worksTone[gstate];
 const u=x+16,v=y-14+Math.floor(h*.5),right=x+w-8;
 const angle=worksQuiet.matches?.25:T*(.73+q*2.4)+i*.61;
 E(u,v,14,11,'#243741');E(u,v-1,12,9,'#a08566');E(u,v-1,10,7,'#344953');E(u,v-1,8,6,'#263344');
 for(let j=0;j<5;j++){
  const a=angle+TA*j/5;
  worksLine('#a7a685',2,u+Math.cos(a)*3,v-1+Math.sin(a)*2,u+Math.cos(a)*8,v-1+Math.sin(a)*5)
 }
 E(u,v-1,3,2,tone);R(u-1,v-2,2,1,'#ffedd0');
 R(x+31,v-8,Math.max(10,right-x-29),16,'#263943');
 for(let z=0;z<3;z++){
  const bh=3+Math.round((z+1)*3*q);
  R(x+33+z*4,v+6-bh,3,bh,z===2?tone:'#668689')
 }
 R(x+32,v+6,13,1,'#997e67');worksStateLight(right-4,v-5,T);
 if(i===6)worksPlate('主闸 '+worksLabels[gstate],x+w*.53,y-22,tone);
 else worksPlate('回压泵房',x+w*.61,y-20,'#bcd2ba');
}
function worksOutlets(T){
 const q=worksStage(),tone=worksTone[gstate];
 for(const [x,y,dir,id] of [[66,193,1,'北水闸'],[891,401,-1,'南水闸']]){
  if(!worksNear(x,y,78,26))continue;
  const mov=worksQuiet.matches?0:Math.floor(T*(gstate===2?32:13));
  // The submerged grate is on the floor plane and does not cover a bridge or actor.
  E(x,y+2,20,12,'#234351');R(x-17,y-9,34,20,'#284854');
  for(const u of [-15,12]){
   R(x+u,y-12,4,24,'#526b6b');R(x+u+1,y-11,2,16,'#9e987d');
  }
  R(x-11,y-9,24,16,'#172f40');
  if(q>.04){
   for(let j=0;j<(gstate===2?6:3);j++){
    const d=15+(mov+j*7)%36,Y=y-6+(j*11)%16,X=x+dir*d;
    if(bridgeAt(X,Y)||!baseTide(X,Y)||!baseTide(X+dir*10,Y))continue;
    R(X+(dir<0?-10:0),Y,10,1,gstate===2?(j%2?'#6cbcb7':'#abeae0'):'#618186');
    if(gstate===2&&!worksQuiet.matches)R(X+(dir<0?-7:0),Y+2,5,1,'#397a86');
   }
  }
  const upper=Math.round(11*q);
  R(x-11,y-9-upper,24,16,'#5a797c');
  for(let j=-7;j<=8;j+=4)R(x+j,y-8-upper,2,13,'#334f5b');
  R(x-12,y+5-upper,26,2,'#a18e72');
  R(x-15,y-12,30,2,'#b3a485');
  worksStateLight(x+12,y-13,T);
  worksPlate(id,x,y+15,'#adb9a0')
 }
}
function worksCraneLine(x,y,X,Y,delta,intact,T,breakAge){
 for(let k=0;k<2;k++){
  const a=x+k*4-2,c=X+k*5-2,col=k?'#d5ac78':'#9bb0aa';
  if(k<intact){
   worksLine('#263e48',3,a,y,c+delta*.20,Y-8,c,Y);
   worksLine(col,1,a,y,c+delta*.20,Y-8,c,Y)
  }else{
   const sag=worksQuiet.matches?8:7+Math.sin(T*6+k)*2;
   worksLine('#74827b',1,a,y,a+delta*.16,y+13,a+delta*.18-3,y+21+sag);
   R(c-2,Y-1,5,2,'#826b62');
   if(breakAge<.31&&!worksQuiet.matches){
    const v=breakAge/.31;
    for(let j=0;j<4;j++)R(c+Math.round((j-1.5)*v*11),Y-2+(j%2?1:-1)*Math.round((1-v)*7),j%2?1:2,1,j%2?'#f0d399':'#c8836b')
   }
  }
 }
}
function worksCrane(T){
 const {x,y}=CRANE;if(!worksNear(x,y,85,87))return;
 const C=crane,busy=C?.state==='defend',ready=C?.state==='ready',done=C?.state==='claimed',broken=C?.state==='failed'&&C.integrity<=0;
 const live=!trial&&!pressure&&w===3&&!C&&craneAvailable();
 const accent=broken?'#e7a48a':ready?'#a6dcad':done?'#91b9a3':busy?'#f1cc86':live?'#b5dbc8':'#8fa5a4';
 const direction=C?.lane==='west'?-1:C?.lane==='east'?1:0;
 const age=bound(T-(C?.laidAt??-4),0,2),swing=direction*(worksQuiet.matches?1:ease01(0,.38,age));
 const ax=x+swing*39,ay=y-52,hookHeight=worksQuiet.matches?1:ease01(.35,1.08,age);
 const goalX=C?x+direction*(direction<0?41:35):x,goalY=C?(direction<0?362:368):y-29;
 const ly=ay+9+(goalY-ay-9)*hookHeight;
 const snap=C?.tugAt==null?99:Math.max(0,T-C.tugAt);
 E(x,y+2,23,6,'#263d47');R(x-21,y-7,42,8,'#6f7a6b');R(x-20,y-1,40,2,'#374f56');
 R(x-16,y-9,32,3,'#b8a57a');R(x-14,y-23,27,14,'#51686a');R(x-15,y-25,29,2,'#b5a17d');
 R(x-12,y-22,4,11,'#6f827a');R(x+7,y-22,5,11,'#344955');
 R(x-4,y-59,8,37,'#b09970');R(x-4,y-59,2,37,'#d1b086');R(x+4,y-55,2,33,'#3c5156');
 R(x-7,y-56,14,7,'#566c68');R(x-8,y-58,16,2,'#c8b387');
 worksLine('#2c4147',6,x,y-55,ax,ay-5);worksLine('#bea273',3,x,y-56,ax,ay-6);
 if(Math.abs(swing)>.1){
  worksLine('#5d746d',2,x,y-46,ax,ay-5);
  for(let j=1;j<5;j++){
   const z=j/5,u=x+(ax-x)*z,v=y-47+(ay-y+41)*z;
   R(u-1,v-4,3,1,'#f0cf8f');R(u,v-1,2,2,'#786b5b')
  }
 }
 E(ax,ay-6,6,4,'#314a52');E(ax,ay-6,4,3,accent);R(ax-1,ay-7,2,1,'#e8dbad');
 if(C&&direction){
  // The visible fittings are tied to the actual selected deck contact.
  const deck=bridgeAt(goalX,goalY),Y=goalY-riseOn(deck,goalX,goalY);
  R(goalX-8,Y-2,16,5,'#334d52');R(goalX-7,Y-2,14,1,accent);
  worksCraneLine(ax,ay-4,goalX,ay+8+(Y-ay-8)*hookHeight,ax-x,Math.max(0,C.integrity),T,snap);
  if(age<1.08&&age>.39&&!worksQuiet.matches){
   R(ax-4,ly-2,8,3,'#e0c287');R(ax-2,ly+1,4,2,'#53696e');
  }
 }else worksCraneLine(ax,ay-4,x,y-37,0,2,T,99);
 if(C&&direction){
  // Service junction at the actual runner target, separate from the suspended hoist.
  const J=x-direction*11,Y=y-1,shorted=C.integrity<=0;
  worksLine('#334e53',3,x,y-38,J,Y-7);
  worksLine(shorted?'#8f7067':'#9a8467',1,x,y-37,J,Y-7);
  R(J-3,Y-5,7,6,'#4d6362');R(J-2,Y-4,4,2,shorted?'#b58e78':accent);
  if(snap<.28&&!worksQuiet.matches)for(let j=-1;j<=1;j++){
   const k=snap/.28;
   R(J+j*Math.round(3+k*6),Y-6-Math.round(k*7)-j*j*3,j===0?3:2,1,j?'#ffcf87':'#fff3bf');
  }
 }
 R(x-8,y-19,15,7,'#263e4b');
 const q=busy?Math.round(bound(C.left/CRANE.clock,0,1)*11):ready?11:done?4:3;
 R(x-6,y-16,q,2,accent);worksStateLight(x+7,y-16,T);
 worksPlate('吊机 '+(broken?'断缆':busy?(direction<0?'西桥':'东桥'):ready?'可补给':done?'已维修':live?'待选':C?'停止':'待机'),x,y-80,accent);
 if(busy){
  for(let j=0;j<2;j++)R(x-6+j*7,y-8,5,2,j<C.integrity?accent:'#875c63');
  if(!worksQuiet.matches)for(const a of C.queue){
   if(a.wait>.72||!worksNear(a.x,a.y))continue;
   for(let j=0;j<3;j++){const n=(T*5+j*.32)%1;E(a.x+(j-1)*4,a.y-2-n*11,Math.max(1,Math.round((1-n)*3)),2,'#89c6cf')}
  }
 }
}
function worksLighthouse(T){
 const x=1438,y=152;
 if(!worksNear(x,y,146,125))return;
 const quiet=worksQuiet.matches,flood=gstate===2,angle=quiet?.43:(flood?.80:.36)+Math.sin(T*(flood?.78:.52))*(flood?.35:.72),
       dx=Math.cos(angle),dy=Math.sin(angle),color=flood?'#9de6da':gstate===1?'#e8c894':'#dae5ad';
 const beam=quiet?68:flood?124:110,side=quiet?10:17,ex=x+beam*dx,ey=y+beam*dy*.76;
 b.save();b.globalAlpha=quiet?.08:.14;
 b.fillStyle=color;b.beginPath();b.moveTo(x,y);b.lineTo(ex-dy*side,ey+dx*side);b.lineTo(ex+dx*12,ey+dy*8);b.lineTo(ex+dy*side,ey-dx*side);b.closePath();b.fill();
 b.globalAlpha=quiet?.05:.08;
 worksLine(color,7,x+dx*8,y+dy*7,ex,ey);b.restore();
 // Downstream glints are only possible on actual sea, never dry deck/bridge.
 if(!quiet&&flood)for(let j=0;j<4;j++){
  const v=(T*.73+j*.223)%1,X=1547+Math.round(v*17),Y=171+j*37+Math.round(dy*13);
  if(!currentAt(X,Y))continue;
  R(X,Y,9,1,j%2?'#81bfba':'#b8dfc7');
 }
}
function worksLighthouseFace(T){
 const x=1438,y=152,tone=worksTone[gstate];
 if(!worksNear(x,y,52,46))return;
 R(x-6,y-3,12,5,'#53787e');R(x-3,y-3,6,4,tone);R(x-2,y-3,2,2,'#fff0c6');R(x-5,y+2,10,1,'#8a795e');
 // A mechanical wind flag shares the current's real westward heading.
 const n=worksQuiet.matches?0:Math.round(Math.sin(T*(gstate===2?6:2.7)));
 const dir=gstate===2?OUTER_CURRENT.fx:1,X=x+16,Y=y+7;
 R(X,Y-12,1,18,'#c5ae86');
 b.fillStyle=tone;b.beginPath();b.moveTo(X,Y-10);b.lineTo(X+dir*(gstate===2?14:9),Y-10+n);b.lineTo(X+dir*(gstate===2?12:8),Y-5+n);b.lineTo(X,Y-5);b.fill();
 worksPlate(gstate===2?'灯塔 逆流':gstate===1?'灯塔 起潮':gstate===3?'灯塔 回压':'外港灯塔',x,y-32,tone)
}
function worksTagImpact(x,y,S){
 if(!worksNear(x,y,25,25))return;
 const k=blocks.findIndex(([a,b,w,h])=>x+1>a&&x-1<a+w&&y+1>b&&y-1<b+h);
 if(k<0)return;
 const d=norm(S.vx,S.vy);
 worksMemory.set(k,{x,y,t,dx:-d.x,dy:-d.y});
 addWallScar(x,y-6);
}
function worksImpact(k){
 const q=worksMemory.get(k);if(!q)return;
 const d=t-q.t;if(d<0||d>.23){worksMemory.delete(k);return}
 const quiet=worksQuiet.matches,color=k<ORIGINAL_DECK?'#e9c499':k>=OUTER_BLOCK_START?'#c2d3b6':'#e9b58c';
 const x=q.x,y=q.y-7,u=(quiet?.38:7*d/.23);
 R(x-2+q.dx*u*.5,y+q.dy*u*.4,4,1,color);
 if(!quiet)for(let j=-1;j<=1;j++){
  R(x+q.dx*u+j*q.dy*u*.5,y+q.dy*u-j*q.dx*u*.5-j*j*2,2,1,j===0?'#fff1c3':color)
 }
}

function pumpMotion(o,i){
 const [x,y,w,h]=o.a;
 if(x+w<camera.x-6||y+h<camera.y-6||x>camera.x+viewW+4||y-Math.max(16,o.lift||0)>camera.y+viewH)return;
 const hiddenBy=a=>a&&a.hp>0&&a.y<=y&&y-a.y<(o.site?o.lift+12:15)&&a.x>x-8&&a.x<x+w+8;
 const obscured=o.site?(hiddenBy(p)||foes.some(hiddenBy)):p.y<y&&y-p.y<15&&p.x>x-12&&p.x<x+w+12;
 cx.save();if(obscured)cx.globalAlpha=o.site?.43:.57;
 cx.drawImage(o.can,x-2,y-(o.lift||12));
 const T=mode==='menu'?clock:t,q=i%5;
 const X=x+18,Y=y-13+Math.floor(h/2);
 if(i>=ORIGINAL_DECK){
  if(i===OUTER_BLOCK_START+OUTER_WALLS.length)worksLighthouseFace(T);
  worksImpact(i);cx.restore();return
 }
 if(i===6||i===7){worksHydraulic(o,i,T);worksImpact(i);cx.restore();return}
 if([0,2,4].includes(q)){
  E(X,Y,9,6,'#273947');
  for(let j=0;j<5;j++){
   const a=TA*j/5+(Math.floor((worksQuiet.matches?0:T)*11+i)*.091)*(gstate===2?2.65:1);
   const r=a+.69;
   P(q===2?'#be9d7c':'#89a8a7',X,Y,X+Math.cos(a)*8,Y+Math.sin(a)*5,X+Math.cos(r)*6,Y+Math.sin(r)*4)
  }
  E(X,Y,2,1,'#b6bfa5')
 }else{
  for(let n=0;n<3;n++){
   const v=(Math.floor((worksQuiet.matches?0:T)*13)+n*7+i)%14;R(X-6+5*n,Y+7-v,2,2,'#a6dfc9')
  }
 }
 if(w>53){const lit=gstate===1||pressure&&surgeIn<2&&!gstate;
  E(x+w-11,y-4,2,2,lit&&(worksQuiet.matches||Math.sin(T*21)>0)?ALARM:worksQuiet.matches||Math.sin(T*4+i)>.4?ICE:'#669d93')
 }
 // Differentiated rooftop industrial architecture per pump block
 if(i%3===0){
  // Mini exhaust chimney + rising steam puffs
  const sx=x+w-10,sy=y-18;
  R(sx-3,sy,6,8,'#243542');R(sx-2,sy+1,4,6,'#5b747a');R(sx-4,sy-1,8,2,'#a89272');
  if(!worksQuiet.matches){
   const k=(T*.65+i*.31)%1;
   cx.save();cx.globalAlpha=(1-k)*.36;E(sx+Math.sin(T*2+i)*3,sy-3-k*14,2+k*3,1.5+k*2,'#d4ede8');cx.restore();
  }
 }else if(i%3===1&&w>44){
  // Illuminated pressurized liquid gauge column
  const gx=x+w-15,gy=y-15,fill=Math.round((gstate===2?10:gstate===1?8:4+Math.sin(T*2.5+i)*2));
  R(gx,gy,5,12,'#192b38');R(gx+1,gy+12-fill,3,fill,gstate===1?'#ffba66':'#6ef0de');R(gx+1,gy+1,1,10,'#ffffff55');
 }else if(i%3===2){
  // Rooftop warning beacon box
  const bx=x+6,by=y-16,hot=gstate===1||pressure>=2;
  R(bx,by,7,4,'#253644');R(bx+1,by+1,5,2,hot&&Math.sin(T*12+i)>0?'#ff785a':'#8ec4c8');
 }
 worksImpact(i);cx.restore()
}
function edgeGuide(){
 const old=b;b=cx;
 // A visible landmark on the radar is not a required patrol threat.
 const local=areaRun?.phase==='boss'&&domainWatch(areaRun.boss,p)?areaRun:null;
 const last=foes.filter(m=>m.hp>0&&(local?m.domain===local&&domainEngaged(m):domainFoe(m)&&!m.craneCrew));
 const team=last.filter(m=>m.boss),boss=team[0];
 const targets=boss?(team.length>1?team.slice().sort((a,b)=>dist(a,p)-dist(b,p)).slice(0,2):[boss]):last.length<=3&&(local||sp>=remaining&&!gateArrivals.length)?last:[];
 for(const m of targets){
  let u=m.x-camera.x,v=m.y-camera.y;
  if(u>1&&u<viewW-1&&v>1&&v<viewH-1)continue;
  const a=Math.atan2(v-viewH/2,u-viewW/2);
  const radius=Math.min((viewW/2-10)/Math.max(.001,Math.abs(Math.cos(a))),(viewH/2-12)/Math.max(.001,Math.abs(Math.sin(a))));
  let x=viewW/2+radius*Math.cos(a),y=viewH/2+radius*Math.sin(a);
  if(y<41&&x>viewW-88)y=44;
  if(y<21&&(showT>0||boss))y=23;
  cx.save();cx.translate(x,y);cx.rotate(a);O(m.boss?(m.cohort?bossInfo(m).color:GOLD):'#fc9d7a',5,0,-4,-4,-2,0,-4,4);cx.restore()
 }
 b=old
}
function bookSeal(q){
 const v=1-q.t*2,r=52;
 cx.save();cx.translate(q.x,q.y);
 cx.globalAlpha=.55+.27*Math.sin(v*9);
 cx.lineWidth=1;cx.strokeStyle='#ffce82';
 cx.beginPath();cx.arc(0,0,r,0,TA);cx.stroke();
 cx.rotate(v*.37);for(let j=0;j<4;j++){
  cx.rotate(PI*.5);
  path('#ffe2ae',1,[-28,-28,28,-28,37,-10]);
  path('#f19457',1,[-5,-44,0,-52,5,-44,0,-39,-5,-44])
 }
 star(0,0,'#ffe6b7',5);cx.restore()
}
function specialRing(q){
 const progress=bound(1-q.t/q.max,0,1),r=5+(q.r-5)*(1-(1-progress)**2);
 cx.save();cx.globalAlpha=Math.min(1,q.t*5);cx.translate(q.x,q.y);
 const icy=q.type==='ice',sonic=q.type==='sonic',folio=q.type==='folio';
 cx.lineWidth=1;
 for(let i=0;i<(sonic?3:1);i++){
  cx.strokeStyle=i%2?'#fcffc8':q.col;
  for(let v=0;v<8;v++){
   const a=(v+progress*.42)*PI*.25;
   cx.beginPath();cx.arc(0,0,Math.max(1,r-i*5),a,a+.61);cx.stroke()
  }
 }
 for(let i=0;i<12;i++){
  const a=i*TA/12+progress*.51,x=r*Math.cos(a),y=r*Math.sin(a);
  if(icy&&q.r>20){
   const h=4+12*Math.sin(progress*PI)*(i%2?.79:1.16);
   O('#7472cf',x-4,y,x+2,y-h,x+5,y-2,x,y+2);P('#bcddfc',x,y+1,x+2,y-h+1,x+5,y-2);L(x-3,y,x+2,y-h,'#eaffff')
  }else if(folio){
   const v=Math.sin(a*7+progress*8)*2;O('#ec7f43',x-3,y,x-1,y-7,x+3,y-8+v,x+1,y);R(x,y-4,2,1,'#ffed9a')
  }else star(x,y,i%2?q.col:'#fff9bf',i%3===0?2:1)
 }
 cx.restore()
}

function end(win){
 if(bossRush){finishBossRush(win);return}
 meritEnd(win);if(!trial)saveScore();
 if(win&&!trial){recordHeroWin(hero)}
 if(win&&!trial&&!domainUnlocked&&pressure===4&&w===4&&meritRun?.through===4){
  domainRevealBegin(()=>patrolResult(win,true));return
 }
 patrolResult(win,false)
}
function patrolResult(win,opened){
 Sound.cue(win?'won':'lost');
 if(dailyRun){recordDailyAttempt(score,win);if(win)unlockExtraMerit('dailyClear')}
 if(win&&!trial&&heatLevel()>0){saveHeatBest(heatLevel());if(heatLevel()>=6)unlockExtraMerit('heatConqueror')}
 recordCareerRun(win,false);
 mode=win?'won':'lost';document.body.dataset.mode=mode;cleanInput();syncMerits();renderActiveModsBar();renderDmgReport();awardCrystals(win);
 $('over').hidden=false;$('roster').hidden=true;$('spec').hidden=true;$('back').hidden=false;$('shareBtn').hidden=false;
 $('nextRun').hidden=!win||trial||!!dailyRun;
 $('ttl').textContent=dailyRun?(win?'📅 每日险潮 · 挑战成功！':'📅 每日险潮中断 · 第 '+w+' 潮'):win?(pressure?'高压 '+pressure+' · 全闸稳定':'泵站恢复供压'):'巡检中断 · 第 '+w+' 潮';
 fillRecap(win);
 $('sub').textContent=opened?('双领地已开放。可走南侧高桥前往，或继续高压 '+(pressure+1)+'。'):win?('下一轮：高压 '+(pressure+1)+'（含战术改件三选一）。保留装备和分数，最多恢复 35 生命。'+(pressure===3&&!domainUnlocked?' 通关后开放双领地。':'')):pressure&&pressureCheckpoint?'重试将恢复到本轮高压开局；本次新补给和分数不会叠加。':'可用同一队员和难度再战。';
 $('go').textContent=!win&&pressure&&pressureCheckpoint?'重试高压 '+pressure:'重开首轮';
}
function pause(){if(!$('shrineSheet').hidden){closeShrine();return}if(!$('heatSheet').hidden){closeHeat();return}if(!$('rankSheet').hidden){closeRank();return}if(!$('careerSheet').hidden){closeCareer();return}if(!$('codexSheet').hidden){closeCodex();return}if(!$('forgeSheet').hidden){closeForge();return}if(!$('shareSheet').hidden){closeShareSheet();return}if(!$('modSheet').hidden){return}if(!$('meritSheet').hidden){meritClose();return}if(!$('controlSheet').hidden){controlsClose();return}if(mode==='pause'){mode='play';document.body.dataset.mode=mode;$('over').hidden=true;$('shareBtn').hidden=true;cleanInput();return}if(mode!=='play'||p.hp<=0)return;mode='pause';document.body.dataset.mode=mode;cleanInput();renderActiveModsBar();renderDmgReport();if($('crystalReward'))$('crystalReward').hidden=true;$('over').hidden=false;$('nextRun').hidden=true;$('shareBtn').hidden=true;$('roster').hidden=true;$('spec').hidden=true;$('back').hidden=false;$('ttl').textContent='泵站已暂停';$('sub').textContent='暂停时不会推进本局战斗。';$('go').textContent='继续作战';}
function step(dt){if(mode==='domainTour'){domainRevealStep(dt);return}if(mode!=='play'||!$('modSheet').hidden||!$('shrineSheet').hidden)return;
 if(hitstopT>0){hitstopT=Math.max(0,hitstopT-dt);shakeT=Math.max(0,shakeT-dt);hurtFlash=Math.max(0,hurtFlash-dt);return}
 t+=dt;if(bossRush)bossRush.elapsed+=dt;shakeT=Math.max(0,shakeT-dt);hurtFlash=Math.max(0,hurtFlash-dt);showT-=dt;if(showT<=0)$('note').hidden=true;else $('note').hidden=false;
 if(p.hp<=0){p.death-=dt;if(p.death<=0)end(false);return}
 if(bloodCurses>0&&!trainingMode&&p.hp>1&&foes.some(m=>m.hp>0&&domainEngaged(m))){
  bleedClock+=dt*bloodCurses;
  if(bleedClock>=3.6){
   bleedClock-=3.6;p.hp=Math.max(1,p.hp-1);
   puff(p.x,p.y-12,'#ff4a68',3);popNum(p.x+(rr()-.5)*10,p.y-22,'-1 🩸','#ff6b82',false);
  }
 }
 yardTransfer(dt);
 const od=overdriveTier(),scdTick=od>=3?1.25:od>=2?1.15:1;
 p.cd=Math.max(0,p.cd-dt);p.dodge=Math.max(0,p.dodge-dt);p.scd=Math.max(0,p.scd-dt*scdTick);p.pdCrit=Math.max(0,(p.pdCrit||0)-dt);inv=Math.max(0,inv-dt);p.hit=Math.max(0,p.hit-dt);p.recoil=Math.max(0,p.recoil-dt);chainTime=Math.max(0,chainTime-dt);if(!chainTime){chain=0;prevOverdriveTier=0}
 for(const n of popNums){n.y+=n.vy*dt;n.t-=dt}popNums=popNums.filter(n=>n.t>0);
 for(const c of canisters)if(c.hit>0)c.hit=Math.max(0,c.hit-dt);
 if(p.nextSkill>=t&&!p.dash){p.nextSkill=0;skill()}
 if(p.nextDodge>=t&&p.cast<=.11){p.nextDodge=0;dodge()}
 let dx=(keys.has('ArrowRight')||keys.has('KeyD')?1:0)-(keys.has('ArrowLeft')||keys.has('KeyA')?1:0)+padM.x,dy=(keys.has('ArrowDown')||keys.has('KeyS')?1:0)-(keys.has('ArrowUp')||keys.has('KeyW')?1:0)+padM.y;
 let vel=norm(dx,dy),held=mouse||keys.has('Space');
 const moveN=Math.hypot(dx,dy);p.walking=moveN>(p.walking?.13:.20);p.run=p.walking;
 const axMag=Math.hypot(padA.x,padA.y);p.aimOn=joyA&&axMag>(p.aimOn?.145:.215);held=held||p.aimOn;
 const fx0=p.x,fy0=p.y,dodging=p.dash>0;if(!p.feet)feetInit();let vx=0,vy=0;
 const cc=p.armV+18*p.armK,atten=Math.exp(-18*dt);p.armV=(p.armV-18*cc*dt)*atten;p.armK=(p.armK+cc*dt)*atten;if(Math.abs(p.armK)<.0005&&Math.abs(p.armV)<.007){p.armK=0;p.armV=0;}
 if(p.dash>0){
  p.dash=Math.max(0,p.dash-dt);
  p.traceClock-=dt;
  if(p.traceClock<=0){p.traceClock+=.046;p.trace.push({x:p.x,y:p.y,pose:poseNow()});if(p.trace.length>3)p.trace.shift()}
  let D=dt*(174+p.dash*1330)*(flooded(p.x,p.y)?.88:1);
  for(let i=0;i<3;i++)walk(p,p.dashDir.x*D/3,p.dashDir.y*D/3);
  const moved=Math.hypot(p.x-fx0,p.y-fy0);
  p.run=moved>.01;vx=p.dashDir.x;vy=p.dashDir.y;
  p.gait=(p.gait+moved/(2*STRIDE[hero]))%1;
 }else if(p.run){const bx=p.x,by=p.y;let speed=(decoy?128:p.speed)*moveSpeedMult()*groundPace(p.x,p.y)*inkSpeed();walk(p,vel.x*speed*dt,vel.y*speed*dt);const foot=Math.hypot(p.x-bx,p.y-by);p.run=foot>.00001;if(p.run){vx=(p.x-bx)/foot;vy=(p.y-by)/foot;p.gait=(p.gait+foot/(2*STRIDE[hero]))%1;}p.an+=dt*10}
 else p.an+=dt*2;
 if(p.x!==fx0||p.y!==fy0)sceneWetStep(Math.hypot(p.x-fx0,p.y-fy0));
 if(kingTrial&&BOSS_TRIAL_TUNE[trialBoss]||areaRun?.phase==='boss')bossReadStride(dt,p.x-fx0,p.y-fy0,dodging);
 let previousAim=aim;
 if(assist&&!joyA&&!mouse&&!keys.has('Space')){
   p.target=autoTarget();
   if(p.target){aim=norm(p.target.x-p.x,p.target.y-p.y);held=true}
   else if(p.run)aim=vel;
 }else if(joyA){p.target=null;if(p.aimOn)aim=norm(padA.x,padA.y);}
 else if(mx&&!locked){let ex=mx.x+camera.x-p.x,ey=mx.y+camera.y-p.y+10;
   p.mouseOn=Math.hypot(ex,ey)>(p.mouseOn?6:11);if(p.mouseOn)aim=norm(ex,ey);
 }else if(p.run&&!held)aim=vel;
 if(p.run){let f=1-Math.exp(-dt*16);p.moveX+=(vx-p.moveX)*f;p.moveY+=(vy-p.moveY)*f;}
 if(Math.hypot(aim.x,aim.y)<.1)aim=previousAim;if((held||p.run||mx)&&Math.hypot(aim.x,aim.y)>.1)p.dir=dirs(aim);
 p.breath+=dt;p.ease+=(Number(p.run)-p.ease)*(1-Math.exp(-dt*14));if(!p.run&&p.ease>.025)p.gait=(p.gait+dt*p.ease*.62)%1;
 turnP(dt);p.hairYaw=(p.hairYaw||0)+(p.steer-(p.hairYaw||0))*(1-Math.exp(-dt*17));p.hairWalk=(p.hairWalk||0)+(p.moveX-(p.hairWalk||0))*(1-Math.exp(-dt*13));trackGrip(dt);if(p.run||p.dash>0)p.castStand=false;feetTick(dt,p.x-fx0,p.y-fy0);if(p.cast>0){const old=p.cast;p.cast=Math.max(0,p.cast-dt);if(old>.345&&p.cast<=.345)pulse();}
 updateGearCombat(dt);tickVialPools(dt);
 if(kingTrial&&trialBoss===CORN_STUDY||domainLiveCorn())cornPhysicalPods(dt,{x:fx0,y:fy0},dodging);
 if(p.hp<=0)return;
 if(held&&freshTrigger()&&p.cast<.11&&p.dash<=0&&Math.abs(angGap(p.yaw,Math.atan2(aim.y,aim.x)))<.52&&Math.abs(angGap(p.dispDir*PI/4,Math.atan2(aim.y,aim.x)))<.81&&fire())p.gearRearmAt=null;
 if(decoy){
  decoy.t-=dt;
  decoy.fireCd=(decoy.fireCd||.4)-dt;
  if(decoy.fireCd<=0){
   const boosted=modCount('catMirage')>0;
   decoy.fireCd=boosted?.60:1.00;
   const tgt=foes.filter(m=>m.hp>0&&domainEngaged(m)).sort((a,b)=>dist(a,decoy)-dist(b,decoy))[0];
   if(tgt){
    const da=Math.atan2(tgt.y-decoy.y,tgt.x-decoy.x);
    shots.push({x:decoy.x,y:decoy.y,ox:decoy.x,oy:decoy.y,born:t,hx:0,hy:-10,vx:Math.cos(da)*335,vy:Math.sin(da)*335,t:.9,k:0,id:2,power:boosted?2.1:1.50,returnable:false,homing:4.6,bounces:modCount('ricochet'),extraPierce:modCount('pierce'),col:'#e4a6ff',volley:p.shotTick,seen:new Set(),intent:''});
   }
  }
  if(decoy.t<=0){
   if(modCount('catMirage')>0){
    ring(decoy.x,decoy.y,'#e4a6ff',62,.42);puff(decoy.x,decoy.y-8,'#e4a6ff',16);Sound.cue('flaskPop');
    for(const m of foes)if(m.hp>0&&domainEngaged(m)&&dist(m,decoy)<=62)hurt(m,8,'skill');
   }
   decoy=null;
  }
 }
 if(p.fireAuraT>0){
  p.fireAuraT=Math.max(0,p.fireAuraT-dt);
  p.fireAuraTick=(p.fireAuraTick||0)-dt;
  p.fireAuraWard=(p.fireAuraWard||0)-dt;
  if(p.fireAuraTick<=0){
   p.fireAuraTick=.50;
   for(const m of foes)if(m.hp>0&&domainEngaged(m)&&dist(m,p)<=42){hurt(m,.95,'page');puff(m.x,m.y-8,'#ffb35c',2)}
  }
  if(p.fireAuraWard<=0){
   for(const q of shots)if(q.k===9&&q.t>0&&dist(q,p)<=34){q.t=0;p.fireAuraWard=1.10;ring(q.x,q.y-6,'#ffd87a',10,.2);puff(q.x,q.y-8,'#ff9c42',4);break}
  }
 }
 if(mark){
  mark.t-=dt;
  if(mark.t<=0){
   const r0=modCount('crimsonDouble')>0?66:50;
   ring(mark.x,mark.y,'#ffb374',r0,.52,'folio');
   for(let m of foes)if(m.hp>0&&dist(m,mark)<r0&&(!m.domain||sight(mark,m,1)))hurt(m,4.4,'skill',mark.intent);
   if(modCount('crimsonDouble')>0&&!mark.echo){
    const mx0=mark.x,my0=mark.y,mi0=mark.intent;
    setTimeout(()=>{if(mode!=='play')return;ring(mx0,my0,'#ff8c52',66,.46,'folio');addShake(2.8,.16);Sound.cue('flaskPop');for(const m of foes)if(m.hp>0&&dist(m,{x:mx0,y:my0})<66)hurt(m,5.2,'skill',mi0)},380);
   }
   mark=null;
  }
 }
 if((pressure||heatOn('hFlood'))&&!gstate&&!foes.some(m=>m.hp>0&&m.boss&&domainFoe(m)&&(m.stage===1||m.cohort&&cohortActive(m)))){surgeIn-=dt;if(surgeIn<=0){gate(true);gtime=1.84;surgeIn=heatOn('hFlood')?5.6:6.7;note('自动泄洪预警　上桥或上岸',1.76)}}
 if(gstate){gtime-=dt;if(gstate===2){for(const c of canisters)if(c.hp>0&&flooded(c.x,c.y))hitCanister(c,9);for(let m of foes)if(m.hp>0&&actorTide(m)&&!m.wet){m.wet=true;hurt(m,m.boss?17:9,'gate');}if(flooded(p.x,p.y)&&!p.wet){p.wet=true;wounded(16,'',FLOOD_HIT);const cx0=p.x,cy0=p.y;const waterway=currentAt(p.x,p.y);for(let j=0;j<6;j++)walk(p,3*waterway.fx,3*waterway.fy);if(p.feet){for(const f of p.feet.leg){f.x+=p.x-cx0;f.y+=p.y-cy0;}for(const f of [p.feet.from,p.feet.rest&&p.feet.rest.src])if(f){f.x+=p.x-cx0;f.y+=p.y-cy0;}}}}
 if(gtime<=0){if(gstate===1){Sound.cue('rush');addShake(4.2,.36);gstate=2;gtime=1.2;p.wet=false;for(let m of foes)m.wet=false;note('主闸泄洪　»',1.2);}else if(gstate===2){gstate=3;gtime=9*Math.pow(.8,modCount('floodBoost'))*(waveWeather==='boil'?.75:1)}else gstate=0}}
 if(p.hp<=0)return;
 tickCharge(dt);eastPickups();tickSalvage(dt);tickWorldV3(dt);
 const pace=challenge();let target=decoy||p;if(!areaScene)crossTraceStep(p.x-fx0,p.y-fy0,dt);navT-=dt;if(navT<=0||!flow){flowBuild(target);if(decoy)flowBuild(p,true);navT=.17}
 if(!areaScene)updateCohort(target,dt);
 if(areaRun?.phase==='boss'&&!domainWatch(areaRun.boss,p))domainRetreat(areaRun);
 for(let m of foes){if(p.hp<=0)break;if(m.hp<=0){m.dead-=dt;continue}
  const target=pickHunt(m);if(!domainEngaged(m)){m.anim+=dt*.76;continue}
 if(m.rootAnchor){m.hit=Math.max(0,m.hit-dt);if(!m.rootOwner||m.rootOwner.hp<=0||m.rootOwner.stage!==2){m.hp=0;m.dead=0;m.rootReady=false;}continue;}
 const surface=actorTide(m)||(!sameVaultDeck(m.x,m.y)||m.bridgeLayer!==WEST_WALK.id?sceneWater(m.x,m.y):null),swimming=!!surface&&(underwaterDepth(m.x,m.y)||sceneDepthHit(m.x,m.y,0)),level=bridgeAt(m.x,m.y);
 const visualLift=level&&level.id===m.bridgeLayer?riseOn(level,m.x,m.y):0;
 m.bridgeZ=(m.bridgeZ||0)+(visualLift-(m.bridgeZ||0))*Math.min(1,dt*15);
 m.wake=(m.wake||0)+((swimming?1:surface?.62:0)-(m.wake||0))*Math.min(1,dt*13);
 m.anim+=dt*(m.k===0?8:6);m.reveal=Math.max(0,(m.reveal||0)-dt);m.hit=Math.max(0,m.hit-dt);m.freeze=Math.max(0,m.freeze-dt);m.slow=Math.max(0,m.slow-dt);m.cool=Math.max(0,m.cool-dt);
 if(m.boss){
  m.shell=Math.max(0,(m.shell||0)-dt);
  if(m.staggerT>0){m.staggerT=Math.max(0,m.staggerT-dt);m.stage=0;continue}
  m.staggerIdle=(m.staggerIdle||0)+dt;
  if(m.staggerIdle>4.5&&m.stagger>0)m.stagger=Math.max(0,m.stagger-(m.staggerMax||60)*.045*dt);
 }
 if(m.freeze>0){if(m.cutRead){m.cutRead.t=0;m.cutRead.n=0}continue}
 m.time-=dt;
 if(m.zoneMob){areaMobStep(m,target,dt);continue;}
 if(m.boss){
  if(!m.stage&&mixedBusy(m)){if(dist(m,target)>105){const u=toward(m,target),s=Math.min(u.maxStep??99,dt*22);swim(m,u.x*s,u.y*s,m.r)}continue}
  if(kiteStep(m,target,dt))continue;
  if(furyTick(m,target,dt))continue;
  if(pursuitProfile(m,target,dt,fx0,fy0))continue;
  if(m.bossKind==='corn'?cornStep(m,target,dt):m.bossKind===ROOT_WITCH?rootStep(m,target,dt):m.bossKind&&m.bossKind!=='crab'?reefStep(m,target,dt):kingStep(m,target,dt))continue;
 }
 if(m.craneRunner&&craneRunnerStep(m,dt))continue;
 if(m.dart){
  const stepD=Math.min(m.dart.rem,m.dart.spd*dt);
  const bx=m.x,by=m.y;
  swim(m,m.dart.ax*stepD,m.dart.ay*stepD,m.r);
  m.dart.rem-=stepD;
  if(rr()<.45)particles.push({x:m.x,y:m.y-6,color:'#8bf8ff',vx:(rr()-.5)*14,vy:-8-rr()*12,t:.22});
  if(!m.dart.hitDone&&dist(m,p)<=m.r+11&&sight(m,p,1)){m.dart.hitDone=true;wounded(14*(m.elite?1.2:1),'',damageFrom(m,'矛鱿突刺'))}
  if(m.dart.rem<=1||Math.hypot(m.x-bx,m.y-by)<stepD*.25){
   if(m.dart.seg>1&&m.hp>0){
    const ang2=Math.atan2(target.y-m.y,target.x-m.x)+(rr()<.5?.18:-.18);
    m.dart={ax:Math.cos(ang2),ay:Math.sin(ang2),rem:railLength(m,ang2,72,m.r+1),spd:difficulty==='hard'?345:320,hitDone:false,seg:m.dart.seg-1};
    m.lx=m.dart.ax;m.ly=m.dart.ay;Sound.cue('dash');
   }else{m.dart=null;m.stage=0;m.cool=1.45*(m.elite==='frenzy'?.78:1)}
  }
  continue
 }
 if(m.stage===1&&m.time<=0){
  m.forkLocked=false;m.stage=2;m.time=m.boss?.36:.20;
  const a=Math.atan2(m.ly,m.lx);
  if(m.attack==='crush'){
   const at={x:m.gx,y:m.gy},r=m.rush?55:47;
   ring(at.x,at.y,ALARM,r,.47);puff(at.x,at.y,GOLD,20);
   if(dist(at,p)<r)wounded(20,'',damageFrom(m,'砸击'))
  }else if(m.attack==='ring'){
   for(let i=0;i<m.count;i++)shotFrom(m,m.ang+i*TA/m.count,134,11,2.6)
  }else if(m.k>=4){
   castMutant(m);m.time=m.k===6?.27:.29;
  }else if(m.k===3||m.attack==='fan'){
   for(let n=-m.count;n<=m.count;n++)shotFrom(m,a+n*m.spread,m.boss?172:122,m.boss?12:9,m.boss?2.45:2.22)
  }else{
   for(let j=0;j<(m.k===2?8:m.k===0?4:0);j++)swim(m,m.lx*4,m.ly*4,m.r);
   if(dist(m,p)<(m.k===1?30:23)&&deckMeleeClear(m,p)&&sight(m,p,1))wounded([12,19,16][m.k]*(m.elite?1.2:1),'',damageFrom(m,'近身扑击'))
  }
  continue
 }
 if(m.stage===2&&m.time<=0){m.stage=0;const rageTh=(difficulty==='hard'||heatLevel()>=6)?.58:.48;const bRage=m.boss&&m.hp/m.max<=rageTh?.76:1;const rest=(m.boss?(m.rush?.46:.82)*bRage:(NEW_MOBS[m.k]?.cool??.56)+rr()*.38)*pace.wait*(m.elite?ELITE_AFFIXES[m.elite].cool:1);m.cool=crossRest(m,rest)+(m.routeHeld?.42:0);m.routeHeld=false}
 if(m.stage){stableEnemySide(m,dt,m.lx);continue}
 let d=dist(m,target);
 const melee=onlyDeckContact(m);
 if(!m.boss&&(!melee||deckMeleeClear(m,target))&&d<(NEW_MOBS[m.k]?.range??[34,30,56,154][m.k])&&m.cool<=0&&sight(m,target,2)){
  const route=laneCast(m,target),lock=route||crossPreAim(m,target);let u=norm(lock.x-m.x,lock.y-m.y);
  m.lx=u.x;m.ly=u.y;m.dir=dirs(u);m.stage=1;m.attack='bite';
  m.time=(NEW_MOBS[m.k]?.wind??[.30,.50,.44,.62][m.k])*Math.max(.68,1-pressure*.055-(difficulty==='hard'?.08:0));
  m.count=m.k===3?(pressure>=2||heatLevel()>=4?2:(w>=2||difficulty==='hard'||pressure>0)?1:0):0;m.spread=.248;
  if(m.k===10&&difficulty==='hard')m.time=.52;
  if(m.k>=4)prepMutant(m,lock);
  if(route){m.time+=.07;m.crossAimed=false;if(m.k===3||m.k===4)Sound.cue('inkWarn')}
  m.warn=m.time;continue
 }
 const deck=contactDeck(target);
 let ramp=(melee||m.bossKind==='crab'||m.bossKind==='eel')&&deck&&!deckMeleeClear(m,target)?headForRamp(m,deck,target):null;
 let u=ramp||crossRoute(m,target,dt)||toward(m,target);
 const rageTh2=(difficulty==='hard'||heatLevel()>=6)?.58:.48;
 const n=norm(u.x,u.y),speed=Math.min(m.v*(m.boss&&m.hp/m.max<=rageTh2?1.20:1)*(m.slow>0?.51:1)*(surface&&!swimming?.89:1)*(d>222?1.62:1),(u.maxStep??99)/Math.max(.00001,dt));
 if(n.x||n.y){m.dir=dirs(n);stableEnemySide(m,dt,n.x);
  const wasX=m.x,wasY=m.y;swim(m,n.x*speed*dt,n.y*speed*dt,m.r);
  if(m.elite==='frenzy'&&rr()<.18)particles.push({x:wasX,y:wasY-8,color:'#ff6e78',vx:0,vy:-6,t:.18});
  if(m.boss)m.kingStride=((m.kingStride||0)+Math.hypot(m.x-wasX,m.y-wasY))%(8/.78*32);
  if(m.bossKind==='corn')m.cornStride=(m.cornStride+Math.hypot(m.x-wasX,m.y-wasY))%50;
 }
 }

 if(p.hp<=0)return;
 tickSpines(dt);tickInk(dt);
 for(const s of shots){if(p.hp<=0)break;stepShot(s,dt)}
 // Lethal hazards win the frame: no auto-pickup, wave heal or win at zero HP.
 if(p.hp<=0)return;
 resolveFanPushes();spacePursuers(dt);
 for(const m of foes)if(m.bossKind===CORN_STUDY&&m.hp>0&&domainEngaged(m))cornLookTick(m,target,dt);
 if(!areaScene)tickCrane(dt);
 const magR=(modCount('magnetPro')>0?105:58)*(1+forgeLv('greedUp')*.18);
 for(let z of drops){z.t-=dt;
  const d=dist(z,p);
  if(z.magnet&&d>0){
   const stepM=Math.min(d,420*dt);
   z.x+=(p.x-z.x)*stepM/d;z.y+=(p.y-z.y)*stepM/d;
   if(rr()<.45)particles.push({x:z.x,y:z.y-2,color:z.type==='hp'?'#88ffbc':'#ffe48c',vx:(rr()-.5)*14,vy:-6-rr()*10,t:.20});
  }else if(d<magR&&d>0&&(modCount('magnetPro')>0||sight(p,z,1))){
   const m=Math.min(d,(92+190*(1-d/magR))*dt);
   z.x+=(p.x-z.x)*m/d;z.y+=(p.y-z.y)*m/d
  }
  if(z.t>0&&dist(z,p)<18){z.t=0;if(z.type==='hp'){const healAmt=Math.max(3,Math.round((16+6*modCount('magnetPro'))*healMult()));p.hp=Math.min(playerMaxHp(),p.hp+healAmt);popNum(p.x,p.y-20,'+'+healAmt+' HP','#88ffbc',false);note('急救浮标 +'+healAmt,.9)}else{ammo[1]+=7;ammo[2]+=3;ammo[3]+=3;ammo[6]=Math.min(9,ammo[6]+1);popNum(p.x,p.y-20,'⚡ 弹药补给','#ffe699',false);note('回收能量芯',.7)}ring(z.x,z.y,GOLD,16,.25)}}
 particles.forEach(q=>{q.x+=q.vx*dt;q.y+=q.vy*dt;q.t-=dt});fx.forEach(q=>q.t-=dt);particles=particles.filter(q=>q.t>0);fx=fx.filter(q=>q.t>0);foes=foes.filter(m=>m.hp>0||m.dead>0);shots=shots.filter(q=>q.t>0);drops=drops.filter(q=>q.t>0);

 const lag=1-Math.exp(-dt*9);
 // Fire and aim do not move the camera. Keep smooth follow and movement lead only.
 const focusX=p.x+(p.run?p.moveX*8:0),focusY=p.y-9;
 camera.x+=(bound(focusX-viewW*.5,0,MW-viewW)-camera.x)*lag;
 camera.y+=(bound(focusY-viewH*.53,0,worldHeight()-viewH)-camera.y)*lag;
  if(domainTick())return;
  if(trainingMode){tickTrainingDock(dt);return}
  if(bossRush){tickBossRush(dt);return}
  tickArrivals(dt);revealNewFoe();
 if(sp<remaining){spawnCD-=dt;if(spawnCD<=0){let n=(w>2?4:3)+(difficulty==='hard'&&w>=2?1:0)+(heatLevel()>=6?1:0);while(n--&&sp<remaining)spawn();spawnCD=[0,1.05,.90,.78,.66][w]*pace.spawn/(1+Math.min(pressure,4)*.14)}}else if(foes.every(m=>m.craneCrew||!domainFoe(m))&&!gateArrivals.length){if(!pending){pending=1.7;openSalvage();magnetWaveDrops();if(runStats.shrineUsedThisWave){unlockExtraMerit('shrineSurvivor');runStats.shrineUsedThisWave=false}note(w===4?'终潮已清空':'水压回落 · 下一潮即将抵达',1.7)}pending-=dt;if(pending<=0){if(w===4)end(true);else{w++;p.hp=Math.min(playerMaxHp(),p.hp+pace.heal);beginWave()}}}
}
function activeAim(){return joyA||mouse||keys.has('Space')}
function sm(o,x,y,size=1){cx.drawImage(o,Math.round(x*2)*.5-39*size,Math.round(y*2)*.5-61*size,80*size,78*size)}
function badge(x,y,c){let old=b;b=cx;R(x-1,y,3,4,INK);R(x,y,1,2,c);R(x,y+3,1,1,c);b=old}
function foeFrame(m){
 let x=m.x,y=m.y;
 if(m.hp>0&&(m.k===0||m.k===2)&&m.stage===1&&m.time<.125&&!m.freeze){
   const end={x,y};for(let n=0;n<(m.k===2?8:4);n++)swim(end,m.lx*4,m.ly*4,m.r);
   const a=ease01(.0,.096,.125-m.time),lag=1.5*Math.sin(a*PI);
   x+=(end.x-x)*a-m.lx*lag;y+=(end.y-y)*a-m.ly*lag;
 }
 return {x,y};
}
function stableEnemySide(m,dt,x){
 if((m.k===1&&!m.boss)||m.k===3||m.k===4||m.k===6||m.k===9){m.artDir=0;return}
 if(m.artDir==null)m.artDir=Math.cos(m.dir*PI/4)<-.12?4:0;
 if(Math.abs(x)<.24){m.sideT=0;return;}
 const want=x<0?4:0;
 if(want===m.artDir){m.sideT=0;return;}
 m.sideT=(m.sideT||0)+dt;
 if(m.sideT>=.09){m.artDir=want;m.sideT=0;}
}
function monsterWake(m,x,y,scale){
 if(m.hp<=0||(m.wake||0)<.1||!actorTide(m))return;
 const dir=m.stage?Math.atan2(m.ly,m.lx):m.dir*PI/4,a=Math.cos(dir),c=Math.sin(dir);
 const pulse=m.freeze>0?.2:(m.anim*.42)%1;
 cx.save();cx.globalAlpha*=m.wake*(1-pulse*.5);
 for(const k of [-1,1]){
  const len=(m.stage?3:6)+pulse*6,h=(3.7+pulse*3.1)*k*scale;
  const px=x-a*len-c*h,py=y-c*len+a*h*.55;
  if(!baseTide(px,py)||bridgeAt(px,py)||isBlock(px,py,1))continue;
  path(k>0?'#a9d9d0':'#719da5',1,[px,py,px-a*3-c*k,py-c*3+a*k*.56,px-a*6-c*k*1.6,py-c*6+a*k*.9]);
 }
 const f=(m.anim|0)%2?-1:1,xx=x-c*5*f,yy=y+a*5*f*.5;
 if(baseTide(xx,yy)&&!bridgeAt(xx,yy))R(xx,yy,2,1,'#b7e2d5');
 cx.restore()
}
function displayFoe(m){if(m.zoneMob){drawAreaMob(m);return;}if(m.rootAnchor){rootAnchorArt(m);return;}let mode=m.hp<=0?4:m.hit>0?3:m.stage?2:1,act=m.stage,age=m.hp<=0?bound(1+Math.floor((.46-m.dead)*7),1,3):0;let fp=foeFrame(m),x=Math.round(fp.x*2)/2,y=Math.round((fp.y-(m.bridgeZ||0))*2)/2;if(m.hp<=0)cx.globalAlpha=bound(.1+m.dead*2.6,0,1);
 const k=m.boss?2.09:1;
 const reef=m.boss&&m.bossKind&&m.bossKind!=='crab';
 if(m.bossKind==='corn'){drawCorn(m,x,y);if(m.staggerT>0)drawBossStaggerFx(m,x,y);cx.globalAlpha=1;return}
 if(m.bossKind===ROOT_WITCH){rootWorldArt(m,x,y);if(m.staggerT>0)drawBossStaggerFx(m,x,y);cx.globalAlpha=1;return}
 E(x,y,reef?(m.bossKind==='ray'?39:32):m.boss?34:(NEW_MOBS[m.k]?.shadow??[11,16,14,9][m.k]),m.boss?5:2,'#14293799');
 if(m.elite&&m.hp>0){
  const ef=ELITE_AFFIXES[m.elite];
  cx.save();cx.strokeStyle=ef.col;cx.lineWidth=1.4;cx.globalAlpha=.68+.22*Math.sin(clock*8+m.id);
  cx.beginPath();cx.ellipse(x,y,14,6,0,0,TA);cx.stroke();
  if(m.elite==='frost'){
   const oa=clock*3.4+m.id;star(x+Math.cos(oa)*13,y-8+Math.sin(oa)*5,'#b8fbff',1.5);
  }else if(m.elite==='volt'&&Math.sin(clock*18+m.id)>.3){
   star(x+((m.id*7)%13)-6,y-14,'#8ef4ff',1.4);
  }
  cx.restore();
 }
 if(m.boss&&m.hp>0&&m.hp/m.max<=.48){
  cx.save();cx.strokeStyle='#ff6b78';cx.lineWidth=1.6;cx.globalAlpha=.42+.22*Math.sin(clock*9);
  cx.beginPath();cx.ellipse(x,y,38,14,0,0,TA);cx.stroke();cx.restore();
 }
 monsterWake(m,x,y,k);
 if(reef)cx.drawImage(reefArt(m),Math.round(x)-80,Math.round(y)-75);
 else if(m.boss){
  const look=kingVisual(m);
  cx.drawImage(bossSprite(look),Math.round(x)-56,Math.round(y)-62);
 }else{
  const es=m.elite?1.15:1;
  if(m.hit>.02&&m.hp>0){
   const sq=m.hit/.15;
   cx.save();cx.translate(x,y);cx.scale(es*(1+sq*.14),es*(1-sq*.11));
   sm(sprite('m',m.k,m.artDir??m.dir,Math.floor(m.anim)%8,mode,act,age),0,0,1);
   cx.restore();
  }else sm(sprite('m',m.k,m.artDir??m.dir,Math.floor(m.anim)%8,mode,act,age),x,y,es);
 }
 if(m.hit>.08&&m.hp>0){R(x-6,y-10,3,2,'#ffffff');R(x+3,y-14,3,2,'#fff2c7')}
 if((m.eshield||0)>0&&m.hp>0){
  cx.save();cx.globalAlpha=.55;cx.strokeStyle='#8ef4ff';cx.lineWidth=1.2;
  cx.beginPath();cx.ellipse(x,y-9,m.r+4,m.r+5,0,0,TA);cx.stroke();cx.restore();
 }
 if(m.slow>0&&m.hp>0){R(x-8,y+1,16,1,ICE);star(x-9,y-7,ICE,1)}
 if(m.boss&&m.hp>0&&m.staggerT>0)drawBossStaggerFx(m,x,y);
 cx.globalAlpha=1;
 if(!m.boss&&m.hp>0&&m.reveal>0&&m.k>=4){
  const title=NEW_MOBS[m.k].name,Y=Math.max(y-38,camera.y+24);
  cx.save();cx.font='bold 10px system-ui, sans-serif';cx.textAlign='center';cx.textBaseline='middle';
  const tw=Math.ceil(cx.measureText(title).width)+10,X=bound(x,camera.x+tw/2+2,camera.x+viewW-tw/2-2);
  R(X-tw/2,Y-6,tw,14,'#0e282f');R(X-tw/2,Y+7,tw,1,'#b9f5c0');
  cx.fillStyle='#e7ffce';cx.fillText(title,X,Y+1);cx.restore()
 }
 if(!m.boss&&m.stage===1){badge(x+13*k,y-19*k,'#ffcd76')}
 if(m.freeze>0&&m.hp>0){
  // Semi-transparent pixel ice crystal shell encasing frozen target
  cx.save();
  const rw=m.boss?24:m.r+4,rh=m.boss?28:18;
  cx.fillStyle='rgba(146,242,255,.32)';cx.strokeStyle='#c8ffff';cx.lineWidth=1.1;
  cx.beginPath();cx.moveTo(x-rw,y+2);cx.lineTo(x-rw+3,y-rh);cx.lineTo(x,y-rh-4);cx.lineTo(x+rw-3,y-rh);cx.lineTo(x+rw,y+2);cx.closePath();cx.fill();cx.stroke();
  L(x-rw+5,y-rh+2,x-2,y-4,'#e8ffff',1);
  cx.restore();
 }
 if((m.pyreCd||0)>0&&m.hp>0&&!worksQuiet.matches){
  // Flickering pixel flames while burning in Crimson Pyre
  const fl=Math.sin(clock*16+m.id)*2;
  R(x-3,y-18+fl,2,3,'#ff8c42');R(x+1,y-20-fl,2,3,'#ffe27a');R(x-1,y-16,2,2,'#fff4b8');
 }
 if(!m.boss&&m.hp>0&&pressure>=2){
  // Abyssal crimson eye glint on High Pressure 2+ mobs
  R(x+(m.artDir===4?-3:2),y-12,2,1,'#ff5268');
 }
 if(m.hp>0&&m.hp<m.max&&!m.boss){cx.fillStyle=INK;cx.fillRect(x-8,y+3,16,2);cx.fillStyle=ALARM;cx.fillRect(x-8,y+3,Math.ceil(16*m.hp/m.max),1)}}
// Procedural soundtrack, scheduled in small chunks so pausing never queues a whole bar.
const Sound=(()=>{
 let ac,bus,bed,introBus,on=false,playing='',next=0,beat=0,recent={},rev=0;
 const pitch=n=>440*Math.pow(2,(n-69)/12);
 function tone(freq,end,duration,a,kind='sine',delay=0,music=false,route=null){
  if(!on||!ac||ac.state!=='running'||music&&!bed)return;
  const start=ac.currentTime+delay,osc=ac.createOscillator(),gain=ac.createGain();
  osc.type=kind;osc.frequency.setValueAtTime(freq,start);osc.frequency.exponentialRampToValueAtTime(Math.max(12,end),start+duration*.82);
  gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(a,start+(music?.018:.006));
  gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
  osc.connect(gain);gain.connect(route||(music?bed:bus));osc.start(start);osc.stop(start+duration+.02);
  osc.onended=()=>{osc.disconnect();gain.disconnect()}
 }
 function stopIntro(){
  const old=introBus;if(!old)return;introBus=null;
  old.gain.setTargetAtTime(.0001,ac.currentTime,.008);
  setTimeout(()=>{try{old.disconnect()}catch{}},55)
 }
 function cue(name){
  if(!on||!ac)return;
  let time=ac.currentTime;
  if(time<(recent[name]??-1)+(name==='kill'?.075:.04))return;
  recent[name]=time;
  if(name==='fire'){
   const a=[430,683,807,349][hero];
   tone(a,a*.42,.115,.093,hero===1?'sine':'triangle');tone(119,58,.09,.13)
  }else if(name==='skill'||name==='up'||name==='won'||name==='pick'){
   const notes=name==='won'?[55,62,67,69,74,79]:name==='pick'?[67+hero*2]:name==='skill'?[62,69,74]:[67,74,79];
   notes.forEach((x,i)=>tone(pitch(x),pitch(x)*1.005,.37,.14,'sine',i*(name==='won'?.125:.064)))
  }else if(name==='brRoot'||name==='brCorn'||name==='brCrab'||name==='brReef'){
   stopIntro();introBus=ac.createGain();introBus.connect(bus);
   const stanza=name==='brRoot'?[[123,65,.30,.115,'triangle',0],[187,212,.16,.095,'sine',.35],[307,298,.22,.077,'triangle',.51]]:
    name==='brCorn'?[[466,540,.12,.089,'triangle',0],[622,700,.105,.080,'triangle',.15],[831,420,.26,.070,'sine',.31]]:
    name==='brCrab'?[[92,52,.42,.18,'triangle',0],[138,88,.34,.14,'sawtooth',.14],[184,74,.48,.16,'triangle',.32]]:
    [[220,392,.22,.11,'sine',0],[311,554,.24,.10,'triangle',.14],[164,78,.42,.16,'sawtooth',.28]];
   for(const n of stanza)tone(...n,false,introBus)
  }else if(name==='pdodge'){
   tone(784,1175,.14,.13,'sine',0);tone(1175,1568,.20,.11,'triangle',.045)
  }else if(name==='boom'){
   tone(155,34,.36,.24,'triangle',0);tone(280,58,.24,.15,'sawtooth',.02);tone(620,160,.14,.08,'sine',.04)
  }else if(name==='ult'){
   tone(110,48,.52,.22,'triangle',0);[62,69,74,81,86].forEach((x,i)=>tone(pitch(x),pitch(x)*1.02,.32,.12,'sine',i*.055));
  }else if(name==='bossDown'){
   tone(98,42,.68,.24,'triangle',0);[55,62,67,74,79].forEach((x,i)=>tone(pitch(x),pitch(x),.55,.13,'sine',.06+i*.085));
  }else if(name==='synergy'){
   [64,68,71,76,80].forEach((x,i)=>tone(pitch(x),pitch(x)*1.01,.28,.12,'triangle',i*.055));
  }else if(name==='shBreak'){
   tone(1240,420,.14,.12,'triangle',0);tone(860,1520,.18,.10,'sine',.03);
  }else if(name==='facArc'){
   tone(320,980,.18,.13,'sawtooth',0);tone(740,210,.26,.14,'triangle',.04);
  }else if(name==='facSteam'){
   tone(210,85,.34,.16,'triangle',0);tone(540,190,.28,.09,'sine',.03);
  }else if(name==='facSonar'){
   tone(980,990,.36,.12,'sine',0);tone(1470,1485,.42,.08,'sine',.14);
  }else if(name==='kingWake'){tone(231,182,.34,.14,'triangle');tone(303,194,.43,.135,'sine',.24);tone(95,78,.48,.17,'triangle',.32)
  }else if(name==='kingHammer'){tone(148,119,.31,.20,'triangle');tone(201,95,.22,.16,'triangle',.21)
  }else if(name==='cornCanopy'){tone(192,122,.42,.14,'triangle');tone(326,236,.32,.10,'sine',.31)
  }else if(name==='cornLand'){tone(153,43,.36,.21,'triangle');tone(61,31,.36,.17,'sine',.04)
  }else if(name==='cornOops'){tone(394,525,.16,.11,'sine');tone(531,428,.19,.11,'triangle',.12)
  }else if(name==='cornReal'){tone(246,186,.27,.16,'triangle');tone(355,410,.22,.15,'sine',.13)
  }else if(name==='cornPinch'){tone(671,801,.11,.10,'sine');tone(842,560,.15,.12,'triangle',.12)
  }else if(name==='cornPlop'||name==='cornClick'){tone(631,349,.09,.13,'triangle')
  }else if(name==='cornRattle'){tone(175,264,.30,.12,'triangle');tone(290,390,.24,.13,'triangle',.25)
  }else if(name==='cornTwang'){tone(482,277,.21,.15,'triangle');tone(183,88,.24,.14,'sine')
  }else if(name==='cornFlip'){tone(488,695,.20,.15,'triangle');tone(690,855,.20,.09,'sine',.075)
  }else if(name==='cornBonk'||name==='cornPop'){tone(217,94,.21,.17,'triangle');tone(450,185,.15,.10,'sine',.07)
  }else if(name==='cornSkip'){tone(274,468,.16,.13,'triangle');
  }else if(name==='kingCut'){tone(157,91,.36,.18,'triangle');tone(215,270,.25,.12,'sine',.27)
  }else if(name==='rayCut'){tone(282,221,.33,.12,'triangle');tone(261,478,.39,.13,'sine',.27)
  }else if(name==='eelCut'){tone(132,177,.31,.16,'triangle');tone(184,300,.33,.13,'sine',.28)
  }else if(name==='kingRam'){tone(236,310,.2,.17,'triangle');tone(316,515,.32,.145,'triangle',.19)
  }else if(name==='kingOpen'){tone(116,308,.23,.19,'sine');tone(398,706,.30,.12,'triangle',.14)
  }else if(name==='kingHit'){tone(196,57,.28,.23,'triangle');tone(72,29,.36,.14,'sine')
  }else if(name==='rayWind'){tone(214,260,.32,.16,'sine');tone(327,463,.44,.16,'triangle',.21)
  }else if(name==='rayFire'){tone(414,152,.24,.19,'triangle');tone(153,77,.34,.12,'sine')
  }else if(name==='eelWind'){tone(128,193,.45,.17,'triangle');tone(151,322,.30,.15,'sine',.23)
  }else if(name==='eelFire'){tone(257,60,.29,.18,'triangle');tone(107,64,.30,.14,'sine',.08)
  }else if(name==='puffWarn'){tone(424,559,.26,.09,'sine');tone(550,700,.31,.11,'triangle',.31)
  }else if(name==='puffPop'){tone(190,92,.20,.11,'triangle')
  }else if(name==='inkWarn'){tone(362,218,.20,.08,'sine');tone(239,208,.27,.08,'sine',.22)
  }else if(name==='inkPop'){tone(268,107,.30,.105,'sine')
  }else if(name==='blade'){tone(390,155,.112,.12,'triangle');tone(890,560,.075,.064)
  }else if(name==='fork'){tone(218,117,.12,.15,'triangle');tone(688,780,.104,.07)
  }else if(name==='flask'){tone(262,494,.15,.086,'sine')
  }else if(name==='flaskPop'){tone(138,77,.19,.13,'triangle');tone(625,234,.12,.065)
  }else if(name==='kill'){
   const scale=[0,2,4,7,9,12,14,16,19,21,24];
   const semi=scale[Math.min(scale.length-1,Math.floor((chain||0)/2))];
   const mult=Math.pow(2,semi/12);
   tone(520*mult,220*mult,.14,.076,'triangle');
   tone(136,42,.155,.140);
   const od=overdriveTier();
   if(od>=1)tone(pitch(74+od*2+Math.min(5,semi>>1)),pitch(79+od*2),.12,.055,'sine',.018);
  }
  else if(name==='hurt'||name==='lost'){
   tone(150,42,.29,.28,'triangle');if(name==='lost')[62,60,57,50].forEach((x,i)=>tone(pitch(x),pitch(x),.54,.18,'sine',i*.128))
  }else if(name==='rush'||name==='dash'){tone(370,76,name==='rush'?.74:.17,.145,'triangle');tone(80,39,.32,.186)}
  else if(name==='gate'||name==='alert'||name==='boss'){
   for(let i=0;i<(name==='boss'?3:2);i++)tone(175,228,.23,.147,'triangle',i*.22);
   if(name==='boss')tone(77,34,.74,.23)
  }
 }
 // Original battle suites, scored in game time; all sounds synthesized locally.
 const finalThemes={
  root:{
   beat:.319,steps:8,
   bass:[38,39,34,33,38,41,39,33],
   chord:[[50,57,62,65],[51,58,63,67],[46,53,62,65],[45,52,61,67],[50,57,62,69],[53,60,65,69],[51,58,63,67],[45,52,61,64]],
   lead:[[62,0,65,0,63,0,62,57],[63,0,67,0,65,0,63,58],[62,0,65,0,69,0,65,62],[61,0,64,0,67,0,64,61],[62,0,69,0,67,65,0,62],[65,0,69,0,72,0,69,65],[63,0,67,0,70,0,67,63],[64,0,67,0,61,0,64,61]]
  },
  corn:{
   beat:.216,steps:7,
   bass:[45,48,50,43,45,53,50,52],
   chord:[[57,60,64],[60,64,67],[62,65,69],[55,59,62],[57,60,64],[65,69,72],[62,65,69],[64,68,71]],
   lead:[[76,79,0,72,76,0,74],[76,0,72,74,76,79,0],[81,77,0,74,77,0,76],[74,71,0,79,76,74,0],[76,84,0,81,79,76,0],[77,81,0,84,81,77,0],[81,77,74,0,77,81,83],[80,76,0,71,73,75,0]]
  }
 };
 const waveTable={};
 const musicHarmonics={
  organ:[1,.49,.30,.15,.065,.022,.007],
  pulse:[1,.43,.30,.12,.018,-.08,-.09,.01,.045],
  string:[1,.23,.31,.11,.033,.019],
  reed:[1,.10,.29,.03,.11,.012]
 };
 function scoredVoice(instrument,midi,dur,amp,delay=0){
  if(!bed||!ac||!midi)return;
  const at=ac.currentTime+delay,o=ac.createOscillator(),e=ac.createGain();
  const table=waveTable[instrument]||(waveTable[instrument]=ac.createPeriodicWave(new Float32Array(musicHarmonics[instrument].length+1),new Float32Array([0,...musicHarmonics[instrument]])));
  o.setPeriodicWave(table);o.frequency.setValueAtTime(pitch(midi),at);
  const long=instrument==='organ'||instrument==='reed', attack=long?.035:.006;
  e.gain.setValueAtTime(.0001,at);e.gain.exponentialRampToValueAtTime(amp,at+attack);
  e.gain.exponentialRampToValueAtTime(amp*(long?.70:.28),at+dur*(long?.62:.32));
  e.gain.exponentialRampToValueAtTime(.0001,at+dur);
  o.connect(e);e.connect(bed);o.start(at);o.stop(at+dur+.014);
  o.onended=()=>{o.disconnect();e.disconnect()};
 }
 function scoredStep(kind,at,n,hot,fury=false){
  const s=finalThemes[kind],step=n%s.steps,bar=Math.floor(n/s.steps)%8;
  const low=s.bass[bar],notes=s.chord[bar],v=s.lead[bar][step],dt=s.beat;
  const voice=(name,k,d,a,offset=0)=>scoredVoice(name,k,d,a,at+offset);
  const hit=(f,g,d,a,k='sine',offset=0)=>tone(f,g,d,a,k,at+offset,true);
  if(kind==='root'){
   if(fury&&step===7){hit(206,58,.24,.096,'triangle',.052);voice('reed',notes[1]-12,.48,.090,.03);}
   // 4/4 at 94 BPM. Low pipe pedals and interlocking high organ melody; high phase answers in octaves.
   if(step===0||step===4){voice('organ',low,dt*(step===0?3.8:2.7),.108);voice('reed',low-12,dt*2.9,.073);hit(114,37,.34,.184);}
   if(step===0){notes.forEach((m,i)=>voice('organ',m,dt*7.9,.039+i*.004,i*.019));}
   if(step===2||step===6)hit(197,71,.198,.108,'sine');
   if(step===3||step===7)hit(480,200,.15,.030,'triangle',.02);
   if(step===5&&hot)hit(128,53,.27,.129,'sine',.08);
   if(v){voice('organ',v,dt*(step===0?2.6:1.59),hot?.097:.085);voice('reed',v+12,dt*1.20,hot?.052:.030,.025);}
   if(step===7&&hot)voice('string',notes[2]+12,dt*1.32,.087);
   if(step===0&&(bar===0||bar===4)){hit(336,334,1.7,.074,'sine');hit(506,492,1.1,.035,'sine',.022);}
  }else{
   // Uneven 7/8 (2+2+3). The propeller sputter is a syncopated musical ornament, not a reused cue.
   if(step===0||step===2||step===4){voice('string',low+(step===2?7:step===4?12:0),dt*(step===4?1:1.8),.127);hit(168,54,.14,.114)}
   if(step===1||step===3||step===6){
    voice('string',notes[(step+bar)%3]+12,dt*1.47,.104,.026);
    hit(1150,378,.049,.044,'triangle',.007);
   }
   if(step===2||step===5)hit(293,85,.102,hot?.109:.082,'triangle',.022);
   if(v){voice('pulse',v,dt*(step===3?1.38:.95),.109);voice('string',v-12,dt*.66,.048,.018);}
   if(step===6&&bar%2===1){voice('pulse',notes[1]+12,.047,.073,.012);voice('pulse',notes[1]+11,.047,.060,.071);voice('pulse',notes[0]+12,.067,.079,.134);}
   if(fury&&step===0){voice('pulse',notes[1]+8,.085,.082,.03);voice('string',notes[1]+13,.11,.091,.123);}
   if(step===5&&hot){voice('pulse',notes[2]+19,.078,.061,.04);voice('pulse',notes[1]+19,.088,.041,.105);}
  }
 }
 let resumeTrack='',resumeBeat=0,resumeFoe=null,nextHeart=0;
 function fadeBed(){
  if(!bed)return;
  const old=bed;bed=null;
  old.gain.cancelScheduledValues(ac.currentTime);old.gain.setTargetAtTime(.0001,ac.currentTime,.018);
  setTimeout(()=>{try{old.disconnect()}catch{}},380);
 }
 function routeBed(kind,startBeat){
  fadeBed();playing=kind;beat=startBeat;next=ac.currentTime+.028;
  if(!kind)return;
  bed=ac.createGain();bed.gain.value=.0001;bed.connect(bus);
  bed.gain.setTargetAtTime(kind==='root'?1.22:kind==='corn'?1.48:.86,ac.currentTime,.062);
 }
 function run(){
  if(!on||!ac||ac.state!=='running')return;
  const id=areaRun?.phase==='boss'?areaRun.id:kingTrial&&finalThemes[trialBoss]?trialBoss:(bossRush&&bossRush.stage>=2?RUSH_STAGES[bossRush.stage].kind:''), foe=id&&foes.find(a=>a.boss&&a.bossKind===id&&!a.neutral);
  const live=mode==='play'&&!document.hidden&&p?.hp>0;
  const track=live?(id?(foe?.hp>0?id:areaRun?.phase==='watch'?'patrol':''):'patrol'):'';
  if(track!==playing||track&&id&&foe!==resumeFoe){
   if(playing&&finalThemes[playing]){resumeTrack=playing;resumeBeat=beat;}
   const start=track&&foe===resumeFoe&&track===resumeTrack?resumeBeat:0;
   routeBed(track,start);
  }
  if(id&&foe!==resumeFoe){resumeFoe=foe;resumeTrack=id;resumeBeat=0;}
  if(!playing)return;
  // Low-HP physiological double-thump heartbeat when <= 30% HP
  if(live&&p&&p.hp>0&&p.hp<=playerMaxHp()*.30&&ac.currentTime>=nextHeart){
   const urgency=1-bound(p.hp/(playerMaxHp()*.30),0,1);
   nextHeart=ac.currentTime+(.92-urgency*.28);
   tone(68,36,.11,.22,'sine',0);
   tone(56,31,.13,.16,'sine',.16);
  }
  if(next<ac.currentTime-.12)next=ac.currentTime;
  if(finalThemes[playing]){
   const hot=foe.hp<=foe.max*.55,delta=finalThemes[playing].beat*(hot?.90:1);
   while(next<ac.currentTime+.087){scoredStep(playing,Math.max(0,next-ac.currentTime),beat++,hot,!!foe.areaFury);next+=delta;}
   return;
  }


  const boss=foes.some(a=>a.boss&&a.hp>0&&domainEngaged(a));
  const bossRage=foes.some(a=>a.boss&&a.hp>0&&domainEngaged(a)&&a.hp<=a.max*.55);
  const hl=heatLevel();
  const bpm=boss?(bossRage?154:138+hl*1.2):(97+3*w+Math.min(pressure*4,14)+hl*2.1);
  const delta=30/bpm;
  if(next<ac.currentTime-.12)next=ac.currentTime;
  while(next<ac.currentTime+.093){
   const bar=Math.floor(beat/8)%8,k=beat%8,root=[38,34,41,36,38,34,36,33][bar];
   let time=Math.max(0,next-ac.currentTime);
   if(!(k%4)||k===6||boss&&k%2===0||hl>=6&&k%2===0){
    let v=pitch(root+(k===6?7:0));tone(v,v*.994,delta*2.35,(bossRage||hl>=6)?.195:.174,'triangle',time,true)
   }
   if(!(k%4)||boss&&k===5||(bossRage&&k===2))tone(138,38,.208,.26,'sine',time,true);
   if(k===2||k===6)tone(554,147,.098,.046,'triangle',time,true);
   const rel=[[12,19,24,26],[19,24,28,26],[16,19,24,31],[19,26,24,19],[15,19,24,31],[19,24,28,31],[19,26,28,19],[16,19,24,28]][bar];
   if(k%2||boss){
    const v=pitch(root+rel[k>>1]+(k===5?12:0));
    tone(v,v*1.003,.66,.071,'sine',time,true);tone(v*2,v*2,.39,.028,'sine',time+.118,true)
   }
   beat++;next+=delta
  }
 }
 function show(){
  const a=$('sound');a.setAttribute('aria-pressed',String(on));a.setAttribute('aria-label',on?'关闭音乐和音效':'开启音乐和音效');
  a.innerHTML='<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M3 9h4l5-5v16l-5-5H3z"/><path d="'+(on?'M15 9q3 3 0 6M18 5q7 7 0 14':'M16 9l6 6m0-6-6 6')+'"/></svg><span>'+(on?'声音：开':'声音：关')+'</span>'
 }
 function mount(){
  show();
  $('sound').onclick=async()=>{
   const ticket=++rev;
   try{
    if(!ac){
     ac=new (window.AudioContext||window.webkitAudioContext)();
     bus=ac.createGain();bus.gain.value=.34;bus.connect(ac.destination);
    }
    if(on){stopIntro();if(playing&&finalThemes[playing]){resumeTrack=playing;resumeBeat=beat;}fadeBed();on=false;playing='';show();await ac.suspend();return}
    await ac.resume();if(ticket!==rev)return;on=true;show();cue('pick');run()
   }catch(e){on=false;show();$('sound').disabled=true;note('当前浏览器未开启声音',1.4)}
  }
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopIntro();run()});
 return {mount,cue,run,stopIntro}
})();

const RECORD_KEYS={normal:'undertow-pump-best',hard:'undertow-hard-best'};
function readScore(key){
 try{const n=Number(localStorage.getItem(key));return Number.isFinite(n)&&n>0?n:0}catch{return 0}
}
let highScore=readScore(RECORD_KEYS.normal),highScoreHard=readScore(RECORD_KEYS.hard),rosterTime=-1;
function refreshRecord(){$('record').textContent=(difficulty==='hard'?'险潮最高分　':'最高分　')+(difficulty==='hard'?highScoreHard:highScore).toLocaleString('zh-CN')}
function saveScore(){
 const hard=difficulty==='hard',key=hard?RECORD_KEYS.hard:RECORD_KEYS.normal,disk=readScore(key);
 const best=Math.max(disk,hard?highScoreHard:highScore,score);
 if(hard)highScoreHard=best;else highScore=best;
 if(best>disk){try{localStorage.setItem(key,String(best))}catch{}}
 refreshRecord()
}
window.addEventListener('storage',e=>{
 if(e.key===RECORD_KEYS.normal)highScore=Math.max(highScore,readScore(e.key));
 else if(e.key===RECORD_KEYS.hard)highScoreHard=Math.max(highScoreHard,readScore(e.key));
 else return;
 refreshRecord()
});
function portraits(){
 if(rosterTime>=0&&clock-rosterTime<.056)return;rosterTime=clock;
 for(let i=0;i<4;i++){
  const el=$('roster').children[i],cv=el?.firstChild;if(!cv)continue;
  const g=cv.getContext('2d'),sel=i===hero,T=clock+i*.61;
  g.clearRect(0,0,188,162);g.imageSmoothingEnabled=false;
  const old=b;b=g;
  const edge=sel?projColor[i]:'#597486';
  if(sel){
   const rg=g.createRadialGradient(94,96,10,94,96,74);
   rg.addColorStop(0,edge+'44');rg.addColorStop(1,'rgba(0,0,0,0)');
   g.fillStyle=rg;g.fillRect(0,0,188,162);
  }
  E(94,139,58,10,'#0d1e2c');E(94,137,58,9,edge);E(94,136,56,8,'#223948');
  E(94,136,36,5,'#0e2231');R(83,145,23,2,edge);
  if(sel){
   g.save();g.strokeStyle=edge;g.lineWidth=2;g.globalAlpha=.55+.25*Math.sin(T*4);
   g.beginPath();g.ellipse(94,136,66,13,0,0,TA);g.stroke();g.restore();
  }
  for(let j=0;j<(sel?10:6);j++){let x=17+(i*3+j*47)%154,y=124-((j*67+T*(sel?22:16))%108);if(sel&&j%2)star(x,y,edge,j%4===1?3:2);else R(x,y,2,2,sel?'#fff1be':'#617886')}
  const r=4,raw=SOLES[i][r],motion=sel?1:.57,osc=Math.sin(T*2.21);
  const q={r,c:0,mir:false,dx:0,dy:0,rot:0,feet:[0,1].map(j=>({dx:0,dy:0,z:0,groundY:raw[2*j+1],sole:raw[2*j+1]+1})),
    v:{walkX:0,walkY:0,liftL:0,liftR:0,bob:osc*1.17*motion,drift:Math.sin(T*1.9)*.65*motion,armX:0,armY:Math.cos(T*2.4)*1.1*motion,hair:Math.sin(T*2.25-.71)*2.22*motion,hem:Math.sin(T*2.25-1)*1.05*motion,tilt:0}};
  bodyStamp(g,i,q,94,137,2.36);
  if(sel&&Math.sin(T*3.2)>.12)star(143,47+5*osc,'#fff1be',4);
  b=old
 }
}

let radarBaseVersion=0,radarCached=null;
function radarBase(width,height){
 const tag=[width,height,radarBaseVersion].join(':');
 if(radarCached?.tag===tag)return radarCached.image;
 const map=canvas(width+2,height+2),old=b,d=map.getContext('2d'),x=1,y=1,sx=width/MW,sy=height/worldHeight();
 b=d;R(0,0,width+2,height+2,'#74939a');R(x,y,width,height,'#102d3b');
 for(const a of channels)R(x,y+a.y*sy,EAST_EDGE*sx,48*sy,'#235068');
 for(const [l,t,r,end] of BASIN.concat(OUTER_WATER))R(x+l*sx,y+t*sy,(r-l)*sx,(end-t)*sy,'#346172');
 for(const [l,t,r,end] of deepRects)R(x+l*sx,y+t*sy,(r-l)*sx,(end-t)*sy,'#132a45');
 for(const q of channels)for(const a of q.bridges)R(x+a*sx,y+q.y*sy,Math.max(1,52*sx),48*sy,'#bdac84');
 R(x+SHOAL_L*sx,y+SHOAL_TOP*sy,Math.max(1,(SHOAL_R-SHOAL_L)*sx),(SHOAL_BOTTOM-SHOAL_TOP)*sy,'#7ca392');
 R(x+1191*sx,y+157*sy,Math.max(2,36*sx),307*sy,'#9a8569');
 for(const [l,t,r,b] of craneDeck())R(x+l*sx,y+t*sy,Math.max(1,(r-l)*sx),(b-t)*sy,'#e4ba7e');
 const [al,at,ar,ab]=OUTER_RAMP;R(x+al*sx,y+at*sy,(ar-al)*sx,Math.max(2,(ab-at)*sy),'#bdac84');
 const [sl,st,sr,sb]=OUTER_SHELF;R(x+sl*sx,y+st*sy,(sr-sl)*sx,Math.max(1,(sb-st)*sy),'#81a497');
 R(x+EAST_EDGE*sx,y+2,1,PATROL_H*sy-4,'#6a9890');
 if(domainEnabled())for(const q of Object.values(DOMAIN_WORLDS)){
  const [l,u,r,d0]=domainBounds(q);R(x+l*sx,y+u*sy,(r-l)*sx,(d0-u)*sy,AREA_D[q.id].fill);
  R(x+q.west*sx,y+DOMAIN_LIP*sy,Math.max(1,(q.east-q.west)*sx),(u-DOMAIN_LIP)*sy,'#bdac84');
  if(q.id==='root')for(const [a,b0,c,d] of DOMAIN_STAGE.root.wet){R(x+(a+q.dx)*sx,y+(b0+q.dy)*sy,(c-a)*sx,(d-b0)*sy,'#629394');}
  if(q.id==='root'){
  for(const [a,b0,c,d] of SCENE_DEEP)R(x+a*sx,y+b0*sy,(c-a)*sx,(d-b0)*sy,'#15283e');
  const B=WEST_WALK;R(x+(q.dx+B.l)*sx,y+(q.dy+B.u)*sy,(B.r-B.l)*sx,Math.max(1,(B.v-B.u)*sy),'#bfba9e');
 }
  for(const [a,b0,c,d] of domainWalls(q))R(x+a*sx,y+b0*sy,c*sx,d*sy,q.id==='root'?'#719088':'#ae927d');
 }
 b=old;radarCached={tag,image:map};return map
}
function salvageDirection(){
 if(salvage?.state!=='open'||salvageNear())return;
 const ux=SALVAGE.x-camera.x,uy=SALVAGE.y-camera.y;
 if(ux>=8&&ux<=viewW-8&&uy>=8&&uy<=viewH-8)return;
 const cx0=viewW/2,cy0=viewH/2,dx=ux-cx0,dy=uy-cy0,a=Math.atan2(dy,dx);
 const scale=Math.min((cx0-15)/Math.max(.001,Math.abs(dx)),(cy0-16)/Math.max(.001,Math.abs(dy)));
 const x=bound(cx0+dx*scale,15,viewW-15),y=bound(cy0+dy*scale,48,viewH-38);
 const old=b;b=cx;cx.save();cx.translate(x,y);cx.rotate(a);
 O('#ffcf87',6,0,-3,-4,-1,0,-3,4);cx.restore();
 const X=bound(x+(dx<0?10:-31),4,viewW-31),Y=y+7;
 R(X-3,Y,30,12,'#173639');cx.fillStyle='#ffe2a5';cx.font='bold 9px system-ui';cx.fillText('沉箱',X+1,Y+9);
 b=old
}


function radar(){
 const old=b;b=cx;cx.save();
 const width=viewW<350?56:viewH<240?67:86,height=Math.round(width*worldHeight()/MW),x=viewW-width-6,y=cohortCount>1?39:6;
 cx.globalAlpha=(p.x-camera.x>x-20&&p.y-camera.y<y+height+43)?.32:.84;
 const sx=width/MW,sy=height/worldHeight();
 cx.drawImage(radarBase(width,height),x-1,y-1);
 if(!trial)for(const q of eastStock)if(!q.used)R(x+q.x*sx-1,y+q.y*sy-1,2,2,q.kind==='charge'?'#e8bf7e':'#9df2d2');
 if(chargePad)R(x+chargePad.x*sx-1,y+chargePad.y*sy-1,3,3,'#fff2a0');
 if(!trial&&pressure===0&&w>=3&&(craneAvailable()||['defend','ready'].includes(crane?.state)))R(x+CRANE.x*sx-1,y+CRANE.y*sy-1,3,3,crane?.state==='ready'?'#b9f6ae':'#9ce5dc');
 for(let [u,v,w,h] of blocks)R(x+u*sx,y+v*sy,w*sx,h*sy,'#38586a');
 for(const c of canisters)if(c.hp>0)R(x+c.x*sx-1,y+c.y*sy-1,2,2,c.kind==='cryo'?'#7ef4ff':'#ff6b52');
 for(const cr of crates)if(cr.hp>0)R(x+cr.x*sx-1,y+cr.y*sy-1,2,2,'#c99f6b');
 for(const fac of facilities){
  const fx0=x+fac.x*sx,fy0=y+fac.y*sy,ready=fac.cd<=0;
  R(fx0-1.5,fy0-1.5,3,3,ready?fac.col:'#4d6b75');
 }
 for(const sp0 of shuttlePads){
  R(x+sp0.x*sx-1.5,y+sp0.y*sy-1.5,3,3,sp0.cd<=0?'#7ef6ff':'#3b5e68');
 }
 if(blackTideZone&&blackTideZone.active){
  cx.fillStyle='rgba(176,68,214,0.28)';
  cx.fillRect(x+blackTideZone.x0*sx,y+Y0*sy,(blackTideZone.x1-blackTideZone.x0)*sx,(PORT_Y1-Y0)*sy);
 }
 if(waveEvent){
  const evPos=waveEvent.kind==='bounty'?foes.find(m=>m.id===waveEvent.targetId):waveEvent;
  if(evPos)star(x+evPos.x*sx,y+evPos.y*sy,'#ffe272',2);
 }
 if(shrine&&!shrine.used)star(x+shrine.x*sx,y+shrine.y*sy,'#ff5a7a',2);
 cx.strokeStyle='#72969e';cx.lineWidth=.64;cx.strokeRect(x+camera.x*sx,y+camera.y*sy,viewW*sx,viewH*sy);
 for(let m of foes)if(m.hp>0){
  const u=x+m.x*sx,v=y+m.y*sy;
  if(m.boss)R(u-1.5,v-1.5,3,3,m.neutral?AREA_D[m.domain.id].ink:m.cohort?bossInfo(m).color:GOLD);
  else if(m.elite){R(u-1.5,v-1.5,3,3,GOLD);R(u-.8,v-.8,1.6,1.6,ELITE_AFFIXES[m.elite].col)}
  else R(u-.7,v-.7,1.66,1.66,m.neutral?AREA_D[m.domain.id].ink:'#ff8979')
 }
 for(const a of drops)if(a.type==='hp')star(x+a.x*sx,y+a.y*sy,ICE,1);
 if(salvage?.state==='open')star(x+SALVAGE.x*sx,y+SALVAGE.y*sy,GOLD,2);
 if(domainEnabled())for(const q of Object.values(DOMAIN_WORLDS)){const d=AREA_D[q.id];R(x+(q.west+q.east)*sx/2-1,y+(AREA_B[1]+q.dy)*sy-1,3,3,d.ink);}
 const px=x+p.x*sx,py=y+p.y*sy;R(px-1,py-1,3,3,WHT);R(px-.5,py-.5,1,1,'#38c9f6');
 cx.restore();b=old
}
function setText(el,v){if(el.textContent!==v)el.textContent=v}
function updateDisplay(){
 Sound.run();domainHUD();yardLeverHud();
 setText($('hp'),heroes[hero][0]+' · '+Math.round(p.hp)+(p.shield>0?' +'+Math.round(p.shield):''));$('hbar').style.width=Math.min(100,100*p.hp/playerMaxHp())+'%';
 if($('sbar'))$('sbar').style.width=Math.min(100,100*(p.shield||0)/playerMaxHp())+'%';
 setText($('chain'),'连击 ×'+chain);$('cbar').style.width=Math.min(100,chainTime/Math.max(1.55,3.8-.11*chain)*100)+'%';
 const odEl=$('odRank'),odT=overdriveTier();
 if(odEl){odEl.hidden=!odT;if(odT){odEl.dataset.tier=String(odT);setText(odEl,['','S','SS','SSS'][odT])}}
 if($('kit'))$('kit').classList.toggle('lowAmmo',mode==='play'&&kit>0&&kit!==4&&kit!==5&&ammo[kit]>0&&ammo[kit]<=3);
 setText($('wave'),mode==='menu'?'港区 07':trainingMode?'🎯 港区靶场 · 自由试枪':bossRush?('⚔ 巡检 '+(bossRush.stage+1)+'/4 · '+fmtRushTime(bossRush.elapsed)):(dailyRun?'📅 每日 ':heatLevel()>0?'☠ 热'+heatLevel()+' ':pressure?'压'+pressure+' ':difficulty==='hard'?'险 ':'潮 ')+w+'/4 · 余 '+(Math.max(0,remaining-sp)+gateArrivals.length+foes.filter(o=>o.hp>0&&!o.craneCrew&&domainFoe(o)).length));
 refreshKitHud();refreshChargeHud();syncSalvage();syncCrane();syncMerits();
 setText($('pts'),'得分 '+score.toLocaleString('zh-CN'));
 for(const [mobile,pc,title,key,cd] of [['sk','special','专技','E',p.scd],['ga','gate',gstate===3?'回压':gstate===1?'预警':gstate===2?'开闸':'泄洪','F',gstate?gtime:0],['da','dash','闪避','⇧',p.dodge]]){
  const label=title+(cd>.05?' '+Math.ceil(cd):'');setText($(mobile),label);setText($(pc),label+(cd>.05?'':' '+key));
  const recharge=mobile==='sk'?[5,5.5,5.5,4][hero]:mobile==='da'?2.25:({1:(pressure?1.84:1.15),2:1.2,3:9}[gstate]||1);
  for(const id of [mobile,pc]){
   const el=$(id),cool=cd>.05;
   el.classList.toggle('cool',cool);
   const ready=(cool?100*bound(1-cd/recharge,0,1):100)|0;
   const progress=ready+'%';if(el.style.getPropertyValue('--ready')!==progress)el.style.setProperty('--ready',progress);
  }
 }
 const uPct=Math.min(100,Math.floor(ultCharge)),uReady=uPct>=100;
 for(const [id,txt] of [['ultBtn',uReady?'⚡ 超限 X':'超限 '+uPct+'%'],['ultMob',uReady?'⚡超限':'超限']]){
  const el=$(id);if(!el)continue;
  setText(el,txt);el.classList.toggle('ultReady',uReady);
  const up=uPct+'%';if(el.style.getPropertyValue('--ready')!==up)el.style.setProperty('--ready',up);
 }
 const team=foes.filter(v=>v.boss&&v.hp>0&&domainEngaged(v)).sort((a,b)=>a.cohortIndex-b.cohortIndex),bar=$('boss'),multi=team.length>1;
 bar.hidden=!team.length||mode!=='play';
 bar.dataset.multi=multi?'1':'0';bar.dataset.corn=team[0]?.bossKind==='corn'?'1':'0';bar.dataset.root=team[0]?.bossKind===ROOT_WITCH?'1':'0';
 for(let i=0;i<3;i++){
  const m=team[i],line=$('bossLine'+i);line.hidden=!m;
  if(!m)continue;
  const info=bossInfo(m),reef=m.bossKind&&m.bossKind!=='crab',s=line.querySelector('s'),stEl=line.querySelector('.stag em');
  line.style.setProperty('--boss-color',info.color);
  line.dataset.broken=m.staggerT>0?'1':'0';
  s.style.width=100*m.hp/m.max+'%';s.style.filter=m.bossKind==='ray'?'hue-rotate(243deg)':m.bossKind==='eel'?'hue-rotate(113deg)':'';
  if(stEl){
   const stPct=m.staggerT>0?bound(100*m.staggerT/2.5,0,100):bound(100*(m.stagger||0)/(m.staggerMax||bossStaggerMax(m)),0,100);
   stEl.style.width=stPct+'%';
  }
  const noteText=m.staggerT>0?'破防':m.areaFury?.title||(m.bossKind==='corn'?(m.intro>0?'降落':m.attack==='caught'?'傻眼':m.hp/m.max<=.48?'红月':''):m.bossKind===ROOT_WITCH?(m.hp/m.max<=.48?'深栖':''):reef?(m.cdLabel|| (m.hp/m.max<=.48?'暴走':'')):(m.shell>0?'破甲':m.hp/m.max<=.48?'狂潮':''));
  setText(line.querySelector('strong'),multi?info.name+(noteText?' · '+noteText:''):noteText?info.short+' · '+noteText:info.name);
 }
 updateBossMoveTag(team);
 syncHudMods();
 $('pause').disabled=mode!=='play'&&mode!=='pause';
 setText($('pause'),mode==='pause'?'▶':'Ⅱ');$('pause').setAttribute('aria-label',mode==='pause'?'继续':'暂停');
 if(mode!=='menu')setText($('label'),mode==='pause'?'07　／　行动暂停':mode==='won'?'07　／　守卫成功':'07　／　行动报告')
}
function installUi(){
 setupMerits();$('nextRun').onclick=continueWatch;
 $('yardLever').onclick=yardSetLever;
 window.addEventListener('keydown',e=>{if(e.code==='KeyZ'&&!e.repeat&&yardSetLever())e.preventDefault()});
 $('controlsButton').onclick=controlsOpen;$('controlsDone').onclick=()=>controlsClose();
 let flip=false;try{flip=localStorage.getItem('undertow-fire-side')==='left'}catch{}
 function setStickSide(on){
  flip=on;document.body.dataset.fireSide=on?'left':'right';
  const b=$('stickLayout');b.setAttribute('aria-pressed',String(on));setText(b,on?'摇杆：左手开火':'摇杆：右手开火');$('stickQuick').setAttribute('aria-pressed',String(on));setText($('stickQuick'),on?'左手开火':'右手开火');
  if(on)$('touch').setAttribute('aria-label','右摇杆移动，左摇杆开火');else $('touch').setAttribute('aria-label','左摇杆移动，右摇杆开火');
  const move=$('controlMoveHint'),aimTip=$('controlAimHint');
  setText(move,on?'右摇杆拖动':'左摇杆拖动');setText(aimTip,on?'左摇杆推向要打的方向；松手恢复自瞄（若已开启）':'右摇杆推向要打的方向；松手恢复自瞄（若已开启）');
  if(matchMedia('(pointer:coarse)').matches)setText($('help'),(on?'右摇杆移动，左摇杆定向攻击。':'左摇杆移动，右摇杆定向攻击。')+' 点武器名换装，换后重新推摇杆开火；点「放雷」布置潮压雷。');
 }
 setStickSide(flip);
 $('stickLayout').onclick=$('stickQuick').onclick=()=>{setStickSide(!flip);cleanInput();try{localStorage.setItem('undertow-fire-side',flip?'left':'right')}catch{}};
 const changedOrientation=matchMedia('(orientation: portrait)');changedOrientation.addEventListener?.('change',()=>cleanInput());

 $('dockAmmo').onclick=()=>claimSalvage('ammo');$('dockCharges').onclick=()=>claimSalvage('charge');
 $('craneWest').onclick=()=>armCrane('west');$('craneEast').onclick=()=>armCrane('east');$('craneCancel').onclick=()=>failCrane('已放弃吊机守备');$('craneClaim').onclick=claimCrane;
 $('diff-normal').onclick=()=>chooseDifficulty('normal');$('diff-hard').onclick=()=>chooseDifficulty('hard');
 $('kit').onclick=openGear;$('armoryClose').onclick=closeGear;
 $('rushBtn').onclick=startBossRush;
 $('dailyBtn').onclick=startDailyRun;
 $('trainBtn').onclick=startTrainingDock;
 $('forgeButton').onclick=openForge;
 $('forgeClose').onclick=closeForge;
 $('forgeReset').onclick=resetForge;
 $('codexFromMod').onclick=()=>openCodex('mod');
 $('codexFromForge').onclick=()=>openCodex('forge');
 $('codexClose').onclick=closeCodex;
 $('careerButton').onclick=openCareer;
 $('careerClose').onclick=closeCareer;
 $('rankButton').onclick=()=>openRank('score');
 $('rankClose').onclick=closeRank;
 $('rankRefresh').onclick=()=>loadRankBoard(rankCurrentBy);
 for(const btn of $('rankTabs').querySelectorAll('button[data-by]')){
  btn.onclick=()=>loadRankBoard(btn.dataset.by);
 }
 $('heatBtn').onclick=openHeat;
 $('heatClose').onclick=closeHeat;
 $('shrineLeave').onclick=closeShrine;
 $('shrineBlood').onclick=()=>takeShrine('blood');
 $('shrineTrial').onclick=()=>takeShrine('trial');
 $('vibeBtn').onclick=()=>{vibeEnabled=!vibeEnabled;try{localStorage.setItem('undertow-vibe-v1',vibeEnabled?'1':'0')}catch{};syncVibeUi();if(vibeEnabled)haptic(18)};
 syncVibeUi();
 $('modReroll').onclick=rerollModDraft;
 $('trDummy').onclick=()=>spawnTrainFoe('dummy');
 $('trNew').onclick=()=>spawnTrainFoe('new');
 $('trElite').onclick=()=>spawnTrainFoe('elite');
 $('trBoss').onclick=()=>spawnTrainFoe('crab');
 $('trMod').onclick=()=>openModDraft(()=>{mode='play';document.body.dataset.mode=mode},'🎯 靶场试装改件');
 $('trClear').onclick=()=>{foes=[];shots=[];eliteHazards=[];pyreZones=[];note('靶场已清空',.9)};
 $('trExit').onclick=menu;
 $('shareBtn').onclick=openSurvivalShareCard;
 $('shareClose').onclick=closeShareSheet;
 $('shareSave').onclick=saveSurvivalShareCard;
 $('shareCopy').onclick=copySurvivalShareCard;
 $('modSkip').onclick=skipModDraft;
 cv.addEventListener('wheel',e=>{if(mode!=='play'||!e.deltaY)return;e.preventDefault();cycleWeaponDir(e.deltaY>0?1:-1)},{passive:false});
 const pcSwap=$('swap');pcSwap.textContent='武器架 T';pcSwap.onclick=openGear;

 Sound.mount();
 $('lens').onclick=()=>{closeView=!closeView;$('lens').setAttribute('aria-pressed',String(closeView));setText($('lens'),closeView?'视野：近景':'视野：远景');mx=null;size()};
 $('auto').setAttribute('aria-pressed',String(assist));setText($('auto'),assist?'自瞄：开':'自瞄：关');
 $('auto').onclick=()=>{assist=!assist;p.target=null;if(assist&&!activeAim())p.gearRearmAt=null;$('auto').setAttribute('aria-pressed',String(assist));setText($('auto'),assist?'自瞄：开':'自瞄：关');if(mode==='play')note(assist?'自动瞄准开启':'手动瞄准',.87)};
 $('dash').onclick=dodge;
 $('ultBtn').onclick=castUltimate;
 // A third simultaneous touch doesn't get a compatibility click on Android.
 // Use independent pointer presses, retaining keyboard/accessibility activation.
 for(const [id,run] of [['da',dodge],['sk',skill],['ultMob',castUltimate],['ga',gate],['sw',swap],['kit',openGear],['chargeBtn',deployCharge]]){
  const key=$(id);
  key.onpointerdown=e=>{
   if(mode!=='play'||e.button!==0)return;
   e.preventDefault();
   key.setPointerCapture(e.pointerId);run()
  };
  key.onclick=e=>{if(!e.detail)run()}
 }
 $('archive').addEventListener('toggle',()=>{if($('archive').open&&mode==='play')pause()});
 const old=$('go').onclick;
 $('go').onclick=()=>{$('archive').open=false;if(bossRush&&(mode==='won'||mode==='lost')){startBossRush();return}if(dailyRun&&(mode==='won'||mode==='lost')){startDailyRun();return}if(!failedPressureRetry())old()};
 if('ontouchstart' in window)document.addEventListener('gesturestart',e=>{if($('box').contains(e.target))e.preventDefault()},{passive:false});
}

let scenery=[];
function prime(){
 buildDepths();radarBaseVersion++;radarCached=null;paintFloor();
 scenery=blocks.map((a,i)=>{
  const site=SITE_COVER[i-SITE_START],lift=site?.lift??(i===OUTER_BLOCK_START+OUTER_WALLS.length?39:12);
  const can=canvas(a[2]+12,a[3]+lift+10),old=b;b=can.getContext('2d');
  if(site)siteArt(2,lift,a[2],a[3],site);
  else if(i<ORIGINAL_DECK)pumpTop(2,lift,a[2],a[3],i%5);
  else if(i>=OUTER_BLOCK_START)outerCover(2,lift,a[2],a[3],i-OUTER_BLOCK_START);
  else wreckTop(2,lift,a[2],a[3],i);
  b=old;return {a,can,lift,site}
 })
}
function draw(){if(!p)return;if(!areaScene&&domainArtMode!==domainEnabled()){rebuildRaisedBridges();paintFloor();}cx.imageSmoothingEnabled=false;
 if(mode==='menu'&&!worksQuiet.matches){
  const panX=bound(474+Math.sin(clock*.11)*240-viewW*.5,0,Math.max(0,MW-viewW));
  const panY=bound(300+Math.cos(clock*.08)*70-viewH*.5,0,Math.max(0,PATROL_H-viewH));
  camera.x=panX;camera.y=panY;
 }
 let f=Math.round(camera.x*2)/2,v=Math.round(camera.y*2)/2;let shx=0,shy=0;if(shakeT>0&&!worksQuiet.matches){const amp=shakeMag*(shakeT/.32);shx=Math.round((Math.sin(clock*117)*amp)*2)/2;shy=Math.round((Math.cos(clock*139)*amp)*2)/2}cx.fillStyle='#172c38';cx.fillRect(0,0,viewW,viewH);cx.save();cx.translate(-f+shx,-v+shy);cx.drawImage(areaScene?areaFloor(areaScene):floor,f,v,viewW,viewH,f,v,viewW,viewH);if(!areaScene)water(cx,mode==='menu'?clock:t,gstate===1?-1:gstate===2?1:0);let old=b;b=cx;const worksTime=mode==='menu'?clock:t;drawDecals();drawMapLandmarks(worksTime);if(!areaScene){worksOutlets(worksTime);sceneDynamic(worksTime);drawHarborLife(worksTime);drawWaterPolish(worksTime);drawBlackTideZone(worksTime);drawShuttles(worksTime);drawBreakCovers(worksTime);}else if(areaScene){drawDomainAtmosphere(areaScene.id,worksTime)}drawBossArenaPhase2(worksTime);domainWaypoint();drawBridgeAntiCamp(worksTime);
 const visibleFoes=foes.filter(m=>m.x>f-(m.boss?74:58)&&m.x<f+viewW+(m.boss?74:58)&&m.y>v-28&&m.y<v+viewH+78);
 const below=visibleFoes.filter(deckHidesSwimmer);
 for(const m of below.sort((a,b)=>a.y-b.y))displayFoe(m);
 if(!areaScene){drawRaisedBridges();drawSiteShelters();worksLighthouse(worksTime);}
 for(let d of drops){if(d.x<f-13||d.x>f+viewW+13||d.y<v-13||d.y>v+viewH+13)continue;let x=d.x|0,y=d.y|0,k=d.type==='hp';const gl=.35+.25*Math.sin(clock*6+x);cx.save();cx.globalAlpha=gl;E(x,y-4,8,5,k?'#ff98a4':'#ffe39b');cx.restore();E(x,y,6,2,'#2a4350');O(k?'#ce757b':'#d6aa68',x-4,y-8,x+3,y-8,x+5,y-6,x+4,y-2,x-4,y-2,x-5,y-4);if(k)star(x,y-5,WHT,2);else{R(x-2,y-6,4,2,'#fff3bc');R(x,y-4,2,1,'#fff3bc')}}
 drawCanisters();
 drawCrates();
 drawShrine(worksTime);
 drawFacilities(worksTime);
 drawHazardsV3();
 drawPyreZones();
 drawWaveEvent(worksTime);
 for(const q of spineBeds)spineMarker(q,1,true);
 for(const q of inkBeds)drawInkPatch(q);
 for(const q of fx)if(q.type==='lure'||q.type==='starSweep'||q.type==='puffBurst'||q.type==='crossQuake')mutantCue(q,1,true);
 for(const m of foes)if(m.boss&&m.hp>0&&m.stage===2){if(m.bossKind==='crab')kingCastArt(m);else if(m.bossKind===ROOT_WITCH)rootImpactArt(m);else if(m.bossKind!==CORN_STUDY)reefCastArt(m)}
 if(kingTrial&&trialBoss===CORN_STUDY||domainLiveCorn()){cornPrankInk(cx);cornInkSkills();}
 for(const q of vialPools)drawVialPool(q);
 for(const v of vials)drawVial(v);
 if(!trial)for(const q of eastStock)if(q.x>=f-20&&q.x<=f+viewW+20&&q.y>=v-10&&q.y<=v+viewH+23)paintEastBox(q);
 if(!areaScene){drawSalvage();worksCrane(worksTime);}
 if(chargePad)drawChargePad(chargePad);
 if(mark)bookSeal(mark);
 if(p&&p.fireAuraT>0)drawFireAura();
 if(decoy){drawHeroEcho();for(let j=0;j<5;j++){let a=decoy.t*2.7+j*TA/5;star(decoy.x+18*Math.cos(a),decoy.y-17+14*Math.sin(a),j%2?GOLD:'#cd89ff',1.45)}}
 for(const q of gateArrivals){
   const v=bound(1-q.t/(q.warning||GATE_WARNING),0,1),r=q.boss?25:18;
   cx.save();cx.translate(q.gx,q.gy);
   cx.fillStyle='rgba(233,106,65,.25)';cx.beginPath();cx.ellipse(0,0,r,r*.65,0,0,TA);cx.fill();
   cx.strokeStyle=q.boss?'#ffad88':'#ffc182';cx.lineWidth=2;
   cx.beginPath();cx.ellipse(0,0,r,r*.65,0,-PI/2,-PI/2+TA*v);cx.stroke();
   cx.fillStyle='#ffe6a7';cx.fillRect(-1,-5,2,5);cx.fillRect(-1,2,2,2);cx.restore()
  }
  for(const m of foes){if(!m.boss&&!m.zoneMob&&m.hp>0&&m.stage===1)telegraph(m);if(m.boss)drawKiteTell(m);}
  drawCraneCrewPips();
 if(mode==='play')drawHeroHudRing();
 let objects=areaScene?areaScene.walls.map(q=>({y:q[1]+q[3],fn:()=>areaProp(q,areaScene)})):scenery.map((o,i)=>({y:o.a[1]+o.a[3],fn:()=>pumpMotion(o,i)}));domainDrawProps(objects);objects.push({y:p.y-bridgeHeight(p.x,p.y),fn:drawBridgeHero});for(const m of visibleFoes)if(!below.includes(m))objects.push({y:m.y-(m.bridgeZ||0),fn:()=>{displayFoe(m);laneFoeRead(m)}});objects.sort((a,b)=>a.y-b.y).forEach(o=>o.fn());
 drawMobHpBars(visibleFoes);
 for(let s of shots){if(s.x<f-44||s.x>f+viewW+44||s.y<v-20||s.y>v+viewH+51)continue;if(s.k!==9){drawnBolt(s);continue;}if(s.areaSeed){E(s.x,s.y-8,4,3,'#815171');R(s.x-2,s.y-10,4,3,'#e9ab9f');R(s.x,s.y-10,1,1,'#fff0c3');continue;}if(s.cornCorn){const sx=Math.round(s.x),sy=Math.round(s.y)-10-Math.round(16*bound(1-(t-s.cornBorn)/.092,0,1)),k=norm(s.vx,s.vy);path('#9a63b4',1,[sx-8*k.x,sy-8*k.y,sx-2*k.x,sy-2*k.y]);E(sx,sy,5,4,'#472d63');E(sx,sy,3,2,'#e7a9fc');R(sx,sy-1,1,1,'#fff4ef');continue;}let x=s.x|0,y=(s.y|0)-10-(s.k===9?0:Math.round(14*Math.max(0,1-Math.hypot(s.x-s.ox,s.y-s.oy)/68))),u=norm(s.vx,s.vy),big=s.k===2?11:4;if(s.k===9){E(x,y,5,4,'#341e35');E(x,y,3,2,'#ff92a0');R(x,y-1,1,1,'#fff4cb')}else{L(x-big*u.x,y-big*u.y,x,y,'#354c68',3);L(x-big*u.x,y-big*u.y,x,y,s.col,2);R(x,y,2,1,'#fffce6')}}
 for(const m of visibleFoes)if(specialGuard(m))guardStroke(m);
 for(let q of fx){if(q.type==='guardPatch'){guardPatchArt(q);continue;}if(q.type==='sceneRipple'){const a=1-q.t/q.max,R=2+a*q.r;cx.save();cx.strokeStyle=q.col;cx.lineWidth=1;cx.globalAlpha=q.t/q.max*.72;cx.beginPath();cx.ellipse(q.x,q.y,R,R*.52,0,0,TA);cx.stroke();cx.restore();continue;}if(q.type==='domainBriar'){areaBriar(q);continue;}if(q.type==='pressureBurst'){drawPressureBurst(q);continue}if(['slash','thrust','vialCloud'].includes(q.type)){cx.save();if(q.deckLift)cx.translate(0,-q.deckLift);gearFx(q);cx.restore();continue}if(q.type==='lure'||q.type==='starSweep'||q.type==='puffBurst'||q.type==='crossQuake')continue;if(q.type==='link'){drawLink(q);continue}if(q.type==='sonicBlast'){drawSonicBlast(q);continue}if(q.type==='frostDrop'){drawFrostDrop(q);continue}if(['folio','ice','sonic','after'].includes(q.type)){specialRing(q);continue}if(q.type==="signature"){signatureVfx(q);continue}let z=1-q.t/q.max,r=4+z*q.r;cx.strokeStyle=q.col;cx.lineWidth=1;cx.beginPath();let n=q.type==='ice'?6:18;for(let i=0;i<=n;i++){let a=i*TA/n,X=Math.round(q.x+Math.cos(a)*r),Y=Math.round(q.y+Math.sin(a)*r*.69);i?cx.lineTo(X,Y):cx.moveTo(X,Y)}cx.stroke();if(q.type==='ice')for(let i=0;i<6;i++)star(q.x+Math.cos(i*TA/6)*r,q.y+Math.sin(i*TA/6)*r*.69,q.col,2)}
 for(let q of particles)if(q.x>=f-2&&q.x<=f+viewW&&q.y>=v-2&&q.y<=v+viewH)R(q.x,q.y,2,2,q.color);
 drawCasings();
 drawWallScars();
 drawDynamicLighting(worksTime);
 drawPopNums();
 cx.restore();b=old;
 drawAtmosphere(worksTime);
 if(mode==='play'){drawWeatherAtmosphere();drawScreenEffects();drawEdgePointers();drawZoneBanner();drawWeatherChip();drawWaveEventHud();drawUltBanner();if(areaScene)areaRadar();else{radar();edgeGuide();salvageDirection();}if((kingTrial&&trialBoss==='corn'||domainLiveCorn()||(bossRush&&bossRush.stage===3))){const m=activeCorn()||(kingTrial?foes[0]:null);if(m?.hp>0&&(m.intro>0||m.hp/m.max<=.48))cornMoon(cx,29,24,11)}}
 else if(mode==='menu')portraits();
 updateDisplay();
}
let closeView=false;
function size(){
 const r=cv.getBoundingClientRect();if(!r.width||!r.height)return;
 const phone=r.width<560,land=r.height<345&&r.width>=560;
 const target=phone?Math.min(390,Math.max(275,r.width*.83)):land?Math.min(642,Math.max(465,r.width*.732)):Math.min(686,Math.max(496,r.width*.623));
 const scale=Math.max(r.width/MW,r.height/worldHeight(),r.width/(target*(closeView?.737:1)));
 viewW=Math.min(MW,Math.round(r.width/scale));viewH=Math.min(worldHeight(),Math.round(r.height/scale));
 const ratio=Math.min(phone||land?3:4,Math.max(2,Math.round((window.devicePixelRatio||1)*scale)),Math.max(2,Math.floor(Math.sqrt(2220000/(viewW*viewH)))));
 if(cv.width!==viewW*ratio||cv.height!==viewH*ratio){cv.width=viewW*ratio;cv.height=viewH*ratio}
 cx.setTransform(ratio,0,0,ratio,0,0);cx.imageSmoothingEnabled=false;
 if(domainTour){domainRevealFrame();draw();return;}
 if(p){camera.x=bound(p.x-viewW/2,0,MW-viewW);camera.y=bound(p.y-viewH*.53-9,0,worldHeight()-viewH);draw()}
}
const bindings=new Set(['KeyA','KeyD','KeyS','KeyW','ArrowLeft','ArrowDown','ArrowRight','ArrowUp','Space','KeyP','Escape','KeyQ','KeyE','KeyX','KeyF','KeyG','Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','KeyT','ShiftLeft','ShiftRight','KeyV','KeyR','KeyM']);
window.addEventListener('keydown',e=>{if(!bindings.has(e.code))return;
 if(!$('shrineSheet').hidden){if(e.code==='Escape'){e.preventDefault();closeShrine()}return}
 if(!$('heatSheet').hidden){if(e.code==='Escape'){e.preventDefault();closeHeat()}return}
 if(!$('rankSheet').hidden){if(e.code==='Escape'){e.preventDefault();closeRank()}return}
 if(!$('careerSheet').hidden){if(e.code==='Escape'){e.preventDefault();closeCareer()}return}
 if(!$('codexSheet').hidden){if(e.code==='Escape'){e.preventDefault();closeCodex()}return}
 if(!$('forgeSheet').hidden){if(e.code==='Escape'){e.preventDefault();closeForge()}return}
 if(!$('shareSheet').hidden){if(e.code==='Escape'){e.preventDefault();closeShareSheet()}return}
 if(!$('modSheet').hidden){return}
 if(!$('meritSheet').hidden){if(e.code==='Escape'){e.preventDefault();meritClose()}return}
 if(!$('controlSheet').hidden){if(e.code==='Escape'){e.preventDefault();controlsClose()}return}
 if(mode==='arsenal'){if(['KeyT','Escape','KeyP'].includes(e.code)){e.preventDefault();if(!e.repeat)closeGear()}else if(e.code.startsWith('Digit')){e.preventDefault();if(!e.repeat&&selectGear(+e.code[5]-1,false))closeGear()}return}
 if(mode==='play'&&e.code==='KeyT'){e.preventDefault();if(!e.repeat)openGear();return}
 if(['KeyR','KeyV','KeyM'].includes(e.code)){e.preventDefault();if(!e.repeat)$({KeyR:'auto',KeyV:'lens',KeyM:'sound'}[e.code]).click();return}if(mode!=='play'&&mode!=='pause')return;e.preventDefault();if(e.code==='KeyP'||e.code==='Escape'){if(!e.repeat)pause();return}if(mode!=='play')return;if(e.repeat&&!keys.has(e.code))return;keys.add(e.code);if(e.repeat)return;if(e.code==='ShiftLeft'||e.code==='ShiftRight')dodge();if(e.code==='KeyQ')swap();if(e.code==='KeyE')skill();if(e.code==='KeyX')castUltimate();if(e.code==='KeyF')gate();if(e.code==='KeyG')deployCharge();if(e.code.startsWith('Digit'))selectGear(+e.code[5]-1);if(e.code==='Space'){recordTrigger('space');mx=null;locked=true}});
window.addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='Space')locked=false});window.addEventListener('blur',()=>{if(mode==='play')pause();cleanInput()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause()});cv.addEventListener('contextmenu',e=>e.preventDefault());
function pointer(e){let r=cv.getBoundingClientRect();mx={x:(e.clientX-r.left)*viewW/r.width,y:(e.clientY-r.top)*viewH/r.height}}
cv.onpointermove=e=>{if(mode==='play'&&(pid!==null?pid===e.pointerId:e.pointerType!=='touch'))pointer(e)};
cv.onpointerdown=e=>{if(mode!=='play'||e.button!==0||pid!==null||joyA)return;e.preventDefault();cv.setPointerCapture(e.pointerId);pointer(e);mouse=true;pid=e.pointerId;recordTrigger('canvas')};cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{if(pid===e.pointerId){mouse=false;pid=null;if(e.pointerType==='touch')mx=null}};cv.onpointerleave=()=>{if(!mouse)mx=null};
const orient=matchMedia('(orientation: landscape)');if(orient.addEventListener)orient.addEventListener('change',syncMoveAimLayout);
function stick(id,isAim){let el=$(id);function move(e){if(el.dataset.pointer!==String(e.pointerId))return;let r=el.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.34),y=(e.clientY-r.top-r.height/2)/(r.height*.34),q=Math.max(1,Math.hypot(x,y));x/=q;y/=q;const travel=Math.min(r.width,r.height)*.24;el.firstElementChild.style.transform='translate('+Math.round(x*travel)+'px,'+Math.round(y*travel)+'px)';if(isAim){padA={x,y};joyA=true;mx=null}else padM={x,y}}
 el.onpointerdown=e=>{if(mode!=='play'||el.dataset.pointer)return;e.preventDefault();if(isAim&&pid!==null){mouse=false;pid=null}el.setPointerCapture(e.pointerId);el.dataset.pointer=e.pointerId;if(isAim)recordTrigger('stick');move(e)};el.onpointermove=move;el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{if(el.dataset.pointer!==String(e.pointerId))return;delete el.dataset.pointer;el.firstElementChild.style.transform='';if(isAim){joyA=false;padA={x:0,y:0}}else padM={x:0,y:0}}}
/* Android can place a browser toolbar over the layout viewport for local downloads.
   Anchor the combat shell to the area the browser actually says is visible. */
(function fitTouchViewport(){
 const root=document.documentElement,coarse=matchMedia('(pointer:coarse)'),viewport=window.visualViewport;
 let frame=0,prev='';
 function align(){
  frame=0;
  const mobile=coarse.matches||navigator.maxTouchPoints>0;
  root.classList.toggle('touch-fit',mobile);
  if(!mobile)return;
  const left=Math.max(0,Math.ceil(viewport?.offsetLeft||0)),top=Math.max(0,Math.ceil(viewport?.offsetTop||0));
  const width=Math.max(1,Math.floor(Math.min(viewport?.width||innerWidth,innerWidth-left)));
  const height=Math.max(1,Math.floor(Math.min(viewport?.height||innerHeight,innerHeight-top)));
  const key=[left,top,width,height].join(':');
  if(key===prev)return;
  prev=key;
  root.style.setProperty('--visible-left',left+'px');root.style.setProperty('--visible-top',top+'px');
  root.style.setProperty('--visible-width',width+'px');root.style.setProperty('--visible-height',height+'px');
  root.classList.toggle('touch-fit-short',height<365);
 }
 function next(){if(!frame)frame=requestAnimationFrame(align)}
 viewport?.addEventListener('resize',next,{passive:true});
 viewport?.addEventListener('scroll',next,{passive:true});
 addEventListener('resize',next,{passive:true});
 addEventListener('pageshow',next,{passive:true});
 coarse.addEventListener?.('change',next);
 align()
})();

function init(){heroes.forEach((h,i)=>{let el=document.createElement('button'),c=canvas(124,120),text=document.createElement('span');let ic=c.getContext('2d');ic.imageSmoothingEnabled=false;bodyStamp(ic,i,{r:4,c:0,mir:false,dx:0,dy:0,rot:0},62,115,2.15);text.textContent=h[0];c.width=188;c.height=162;el.style.setProperty('--accent',projColor[i]);el.append(c,text);el.onclick=()=>pick(i);$('roster').append(el)});for(let [i,fn] of [['go',()=>mode==='pause'?pause():begin()],['back',menu],['pause',pause],['swap',swap],['sw',swap],['special',skill],['sk',skill],['gate',gate],['ga',gate]])$(i).onclick=fn;installUi();newFoeGuide();stick('move',false);stick('aim',true);$('archive').ontoggle=()=>{if($('archive').open&&!$('sheets').children.length)for(let s of diagrams){let im=new Image;im.alt='港区原始概念图鉴';im.src=s;$('sheets').append(im)}};prime();size();menu();if(location.hash==='#rank')openRank('score');new ResizeObserver(size).observe($('box'));{let last=performance.now(),nextRender=0,priorMode=null;function frame(now){let dt=bound((now-last)/1000,0,.08);last=now;clock+=dt;if(bossSlowT>0){bossSlowT=Math.max(0,bossSlowT-dt);dt*=worksQuiet.matches?1:.24}if(dt>.00001){const parts=Math.max(1,Math.ceil(dt*60-.01));for(let i=0;i<parts;i++)step(dt/parts)}
 if(!document.hidden&&(mode==='play'||mode==='domainTour'||now>=nextRender||mode!==priorMode)){
  draw();priorMode=mode;nextRender=now+(mode==='menu'?49:150)
 }
 requestAnimationFrame(frame)}requestAnimationFrame(frame)} }


/* ================= frostwhale-v2: Combat Feel, Tactical Mods, Atmosphere, Boss Rush, 14 Achievements & Share Card ================= */
const EXTRA_MERITS_KEY='undertow-extra-merits-v1',HERO_WINS_KEY='undertow-hero-wins-v1',RUSH_BEST_KEY='undertow-bossrush-best-v1';
const EXTRA_MERITS=[
 {id:'dodge5',name:'霓虹擦弹',desc:'单局累计触发 5 次「⚡ 极限闪避」。'},
 {id:'overdriveS',name:'S 级潮涌',desc:'连击达到 ×10，进入 S 级过载态。'},
 {id:'overdriveSSS',name:'SSS 逆潮传说',desc:'连击达到 ×35，进入 SSS 极限过载态。'},
 {id:'canisterKill',name:'链式爆破',desc:'引爆高压稳压罐单次击破至少 3 只异变。'},
 {id:'floodSweep',name:'一闸清潮',desc:'单局主闸泄洪累计击破 10 只异变。'},
 {id:'modBuild',name:'全副武装',desc:'单局装配至少 3 件泵站战术改件。'},
 {id:'crabFlawless',name:'铁壳克星',desc:'在未受伤害的情况下击破裂壳蟹王。'},
 {id:'bossRushWin',name:'五王巡检官',desc:'通关「⚔ 首领巡检（Boss Rush）」四连战。'},
 {id:'bossRushFast',name:'极速镇压',desc:'4 分钟内通关「⚔ 首领巡检」。'},
 {id:'allHeroes',name:'全员出勤',desc:'使用全部 4 位队员各完成至少 1 次守卫成功。'},
 {id:'eliteHunter',name:'精英猎手',desc:'单局累计击破 5 只带词缀的精英异变体。'},
 {id:'facilityMaster',name:'港区工程师',desc:'成功激活港区设施（电弧塔 / 蒸汽阀 / 声纳站）压制异变。'},
 {id:'synergyAwaken',name:'超武协同',desc:'单局凑齐指定改件组合，激活任意协同超武进化。'},
 {id:'dailyClear',name:'每日先锋',desc:'完成 1 次「📅 每日险潮挑战」四潮守卫。'},
 {id:'ultMaster',name:'逆潮超限',desc:'单局累计释放 2 次英雄「⚡ 逆潮超限大招」。'},
 {id:'multiKill',name:'瞬间清场',desc:'0.5 秒内一次性击破至少 4 只异变生物。'},
 {id:'shrineSurvivor',name:'血祭行者',desc:'在深渊献祭台缔结禁忌契约并存活通过当前潮次。'},
 {id:'heatConqueror',name:'黑潮征服者',desc:'在黑潮热度 ≥ 6 的高危协议下通关整局。'},
 {id:'staggerMaster',name:'破甲专家',desc:'单局累计触发首领韧性破防至少 2 次。'},
 {id:'weaponMaster',name:'宗师匠人',desc:'单局将任意武器提升至 ★★★ 满星质变觉醒。'}
];
function readJsonKey(k,fb){try{const v=JSON.parse(localStorage.getItem(k)||'null');return v&&typeof v==='object'?v:fb}catch{return fb}}
let extraMeritArchive=readJsonKey(EXTRA_MERITS_KEY,{});
let heroWinSet=readJsonKey(HERO_WINS_KEY,{});
let rushBestSec=Number(localStorage.getItem(RUSH_BEST_KEY)||0)||0;
let achToastTimer=0;
function unlockExtraMerit(id){
 if(!id||extraMeritArchive[id])return false;
 const m=EXTRA_MERITS.find(x=>x.id===id);if(!m)return false;
 extraMeritArchive[id]={at:Date.now(),hero};
 try{localStorage.setItem(EXTRA_MERITS_KEY,JSON.stringify(extraMeritArchive))}catch{}
 syncMerits();
 const el=$('achToast');
 if(el){
  el.textContent='🏆 成就解锁 · '+m.name;el.hidden=false;
  clearTimeout(achToastTimer);achToastTimer=setTimeout(()=>{el.hidden=true},3000);
 }
 Sound.cue('up');
 return true;
}
function recordHeroWin(h){
 heroWinSet[String(h)]=true;
 try{localStorage.setItem(HERO_WINS_KEY,JSON.stringify(heroWinSet))}catch{}
 if([0,1,2,3].every(i=>heroWinSet[String(i)]))unlockExtraMerit('allHeroes');
}
function renderExtraMerits(){
 const grid=$('extraMeritGrid');if(!grid)return;
 grid.innerHTML=EXTRA_MERITS.map(m=>{
  const on=!!extraMeritArchive[m.id];
  return '<section class="extraMeritCard" data-saved="'+(on?'1':'0')+'"><header><strong>'+(on?'🏆 ':'')+m.name+'</strong><span class="meritMark">'+(on?'已解锁':'未解锁')+'</span></header><small>'+m.desc+'</small></section>';
 }).join('');
}
function fmtRushTime(sec){
 const s=Math.max(0,sec||0),mm=Math.floor(s/60),ss=Math.floor(s%60),ds=Math.floor((s*10)%10);
 return String(mm).padStart(2,'0')+':'+String(ss).padStart(2,'0')+'.'+ds;
}
function refreshRushRecord(){
 const el=$('rushRecord');if(!el)return;
 setText(el,rushBestSec>0?('⚔ 巡检最快 '+fmtRushTime(rushBestSec)):'四潮守卫战 · ⚔ 首领巡检');
}

/* Screen shake, micro hitstop, hurt flash & floating pixel damage numbers */
let shakeT=0,shakeMag=0,hitstopT=0,hurtFlash=0,popNums=[],canisters=[],prevOverdriveTier=0;
function freshRunStats(){return {perfectDodges:0,canisterKills:0,elitesSlain:0,facilityHits:0,ultsUsed:0,bossBreaks:0,shrineUsedThisWave:false,tookDmgSinceBoss:false,bossesSlain:new Set()}}
let runStats=freshRunStats();
function addShake(mag,dur=.18){if(worksQuiet.matches)return;if(mag>=shakeMag||shakeT<=0){shakeMag=Math.min(8,mag);shakeT=Math.max(shakeT,dur)}}
function addHitstop(sec){if(worksQuiet.matches)return;hitstopT=Math.max(hitstopT,Math.min(.065,sec))}
function popNum(x,y,txt,col='#fff2d6',big=false){
 if(popNums.length>40)popNums.shift();
 // Auto vertical anti-overlap offset so simultaneous callouts never collide
 let py=y;
 for(let tries=0;tries<4;tries++){
  if(!popNums.some(n=>Math.abs(n.x-x)<28&&Math.abs(n.y-py)<11))break;
  py-=11;
 }
 popNums.push({x,y:py,txt:String(txt),col,big,vy:big?-26:-20,t:big?.78:.56,max:big?.78:.56});
}
function drawPopNums(){
 if(!popNums.length)return;
 cx.save();cx.textAlign='center';cx.textBaseline='middle';
 for(const n of popNums){
  const a=Math.min(1,n.t/(n.max*.4));
  cx.globalAlpha=a;
  cx.font=(n.big?'900 10px':'700 8px')+' monospace,system-ui';
  const px=Math.round(n.x),py=Math.round(n.y);
  cx.fillStyle=INK;
  cx.fillText(n.txt,px-1,py);cx.fillText(n.txt,px+1,py);cx.fillText(n.txt,px,py-1);cx.fillText(n.txt,px,py+1);
  cx.fillStyle=n.col;cx.fillText(n.txt,px,py);
 }
 cx.restore();
}
function isNearDanger(){
 for(const s of shots)if(s.k===9&&dist(s,p)<=32)return true;
 for(const h of eliteHazards)if(h.kind==='volt'&&h.t<=.32&&dist(h,p)<=h.r+8)return true;
 for(const l of weatherStrikes)if(l.t<=.32&&dist(l,p)<=l.r+8)return true;
 for(const m of foes){
  if(m.hp<=0||!domainEngaged(m))continue;
  if(m.dart&&dist(m,p)<=m.r+36)return true;
  if((m.stage===1||m.stage===2)&&dist(m,p)<=m.r+38)return true;
  if(m.boss&&m.attack==='crush'&&m.gx!=null&&Math.hypot(m.gx-p.x,m.gy-p.y)<=(m.rush?60:52))return true;
 }
 return false;
}
function overdriveTier(){return chain>=35?3:chain>=20?2:chain>=10?1:0}
function moveSpeedMult(){
 const od=overdriveTier(),odM=[1,1.06,1.11,1.16][od];
 const fury=(modCount('furyEdge')>0&&p&&p.hp<=45)?1.15:1;
 const steam=steamBoostT>0?1.18:1;
 const red=modCount('redOverclock')>0?1.20:1;
 return odM*fury*steam*red;
}
function fireRateMult(){
 const od=overdriveTier(),odM=[1,1.08,1.14,1.20][od];
 return odM*(1+.14*modCount('overclock'))*(modCount('redOverclock')>0?1.55:1);
}

/* 12 Stackable Tactical Mods (weapon-merit safe!) */
const MODS=[
 {id:'pierce',icon:'🔱',name:'穿甲弹芯',color:'#8bf4ff',desc:'所有子弹额外穿透 +1 名敌人，对首领伤害 +12%。'},
 {id:'ricochet',icon:'💎',name:'折光跳弹',color:'#ffd76a',desc:'非回旋子弹命中墙体反弹 +1 次，窄道覆盖率大增。'},
 {id:'overclock',icon:'⚡',name:'高能电容',color:'#ffae66',desc:'所有远程与近战武器攻速 +14%（可叠加）。'},
 {id:'shieldCap',icon:'🛡',name:'护盾电容器',color:'#6ce8ff',desc:'每潮/每关开局自动充能 18 点吸收护盾，受击先扣盾。'},
 {id:'leech',icon:'💚',name:'连击再生',color:'#7ef2a8',desc:'每累计达成 10 连击，自动回复 5 点生命。'},
 {id:'dodgePro',icon:'💨',name:'惯性推进',color:'#9efcff',desc:'闪避冷却 -22%，触发极限闪避后下一击暴击增伤升至 +95%。'},
 {id:'skillAmp',icon:'✦',name:'专技增压',color:'#d6a8ff',desc:'英雄专技冷却 -22%，专技伤害 +40%。'},
 {id:'floodBoost',icon:'🌊',name:'高压涡轮',color:'#66d6ff',desc:'主闸泄洪与稳压罐伤害 +45%，主闸回压加快 20%。'},
 {id:'chargeTwin',icon:'💣',name:'双段潮压雷',color:'#ff9a76',desc:'潮压雷爆炸范围扩大，并在 0.26 秒后追加二次冲击波。'},
 {id:'ammoScav',icon:'🔋',name:'弹药回收',color:'#ffe694',desc:'击杀敌人有 25% 概率为当前非无限武器回复 1 发弹药。'},
 {id:'magnetPro',icon:'🧲',name:'超导磁吸',color:'#a8ffe0',desc:'掉落补给吸附范围翻倍且无视遮挡，急救浮标多回 8 血。'},
 {id:'furyEdge',icon:'🔥',name:'逆境孤勇',color:'#ff7a8a',desc:'生命低于 45% 时，移动速度 +15%、全伤害 +25%。'}
];
const HERO_MODS=[
 {id:'whaleSplit',hero:0,isHero:true,icon:'🌊',name:'鲸歌裂变',color:'#80f0ff',desc:'【汐鲸专属】声浪主炮额外分裂 2 道 ±15° 侧波，扇面清群。'},
 {id:'whaleBulwark',hero:0,isHero:true,icon:'🛡',name:'潮音壁垒',color:'#a8e8ff',desc:'【汐鲸专属】鲸歌聚能炮近身推潮范围扩大、附带震晕并立刻获得 +16 护盾。'},
 {id:'dragonShatter',hero:1,isHero:true,icon:'❄️',name:'极霜碎裂',color:'#b8d8ff',desc:'【星龙专属】击破减速或冻结敌人触发 58px 冰晶爆裂并冻结周围。'},
 {id:'dragonTwin',hero:1,isHero:true,icon:'💠',name:'双棱齐射',color:'#9ef8ff',desc:'【星龙专属】极霜晶枪连发双道并行冰枪，同目标受击 3 次直接冰封！'},
 {id:'catMirage',hero:2,isHero:true,icon:'🐾',name:'镜像连射',color:'#e4a6ff',desc:'【星猫专属】分身星矢射速大幅加快、威力提升，结束时引发 62px 紫金星爆。'},
 {id:'catReturn',hero:2,isHero:true,icon:'✨',name:'折光返刃',color:'#ffd6ff',desc:'【星猫专属】回旋主星芒返程伤害 +70%，触发极限闪避额外缩减专技 1 秒。'},
 {id:'crimsonPyre',hero:3,isHero:true,icon:'🔥',name:'炽页焚海',color:'#ff9f72',desc:'【绯语专属】每发炽焰魔导页命中必留 2.6 秒大范围灼烧火海，持续灼伤减速。'},
 {id:'crimsonDouble',hero:3,isHero:true,icon:'📜',name:'禁忌重阵',color:'#ffd07a',desc:'【绯语专属】烬页法阵范围扩大至 68px 并在 0.38 秒后追加二次强爆！'}
];
const ALL_MODS=MODS.concat(HERO_MODS);
const RED_MODS=[
 {id:'redBlood',isRed:true,icon:'🩸',name:'血债狂戮',color:'#ff5a72',gain:'全武器与技能伤害 +65%',cost:'承受的所有伤害 +45%'},
 {id:'redOverclock',isRed:true,icon:'⚡',name:'禁忌超频',color:'#ff8e52',gain:'全武器攻速 +55%、移速 +20%',cost:'护盾上限永久归零（无法获得任何护盾）'},
 {id:'redReaper',isRed:true,icon:'💀',name:'死神收割',color:'#e06cff',gain:'基础暴击率 +40%、暴击伤升至 1.85×、暴击 +3% 超限',cost:'所有生命回复效果减半（-50%）'},
 {id:'redSoul',isRed:true,icon:'🔥',name:'焚魂过载',color:'#ff6e52',gain:'专技冷却 -35%、专技与超限伤害 +60%',cost:'每次施放专技立刻自损 6 HP'}
];
const SYNERGIES=[
 {id:'synVolt',pair:['pierce','overclock'],icon:'⚡',name:'超导穿甲态',desc:'所有命中附带 48px 连锁电弧弹射。'},
 {id:'synPrism',pair:['ricochet','skillAmp'],icon:'💎',name:'霓虹折光阵',desc:'弹墙子弹 +35% 伤害，放专技齐射 6 向折光弹。'},
 {id:'synTide',pair:['floodBoost','chargeTwin'],icon:'🌊',name:'怒海爆压场',desc:'稳压罐爆破范围 +25%，引爆稳压罐返还 +1 潮压雷。'},
 {id:'synImmortal',pair:['leech','shieldCap'],icon:'🩸',name:'逆潮不灭魂',desc:'每 10 连击额外 +12 护盾，破盾自动清弹震退！'}
];
let runMods={},modDraftCb=null,modDraftTitle='',modDraftPrev=[],synergiesActive=new Set(),runRerolls=1;
function modCount(id){return runMods[id]||0}
function totalMods(){return Object.values(runMods).reduce((a,b)=>a+b,0)}
function hasSynergy(id){return synergiesActive.has(id)}
function checkSynergies(){
 for(const s of SYNERGIES){
  if(synergiesActive.has(s.id))continue;
  if(modCount(s.pair[0])>0&&modCount(s.pair[1])>0){
   synergiesActive.add(s.id);
   unlockExtraMerit('synergyAwaken');
   Sound.cue('synergy');
   if(p){ring(p.x,p.y,'#ffd76a',62,.58);popNum(p.x,p.y-34,'✦ 协同超武 · '+s.name,'#ffe88c',true)}
   note('✦ 协同超武激活：'+s.icon+' '+s.name+' — '+s.desc,3.2);
  }
 }
}
function applyWaveShield(){
 if(modCount('redOverclock')>0){if(p)p.shield=0;return}
 const s=modCount('shieldCap')*18+forgeLv('shieldUp')*10+(dailyRun?.rule==='shield'?35:0);
 if(p)p.shield=Math.max(p.shield||0,s);
}
function renderActiveModsBar(){
 const bar=$('activeModsBar');if(!bar)return;
 const keys=Object.keys(runMods).filter(k=>runMods[k]>0);
 const syns=SYNERGIES.filter(s=>synergiesActive.has(s.id));
 bar.hidden=!keys.length&&!syns.length&&!bloodCurses&&!trialMarks;
 if(bar.hidden)return;
 const curseHtml=(bloodCurses>0?'<span class="modPill redPill">🩸 血契诅咒 <em>×'+bloodCurses+'</em></span>':'')+(trialMarks>0?'<span class="modPill redPill">👑 招潮印记 <em>×'+trialMarks+'</em></span>':'');
 const synHtml=syns.map(s=>'<span class="modPill synPill">✦ '+s.icon+' '+s.name+'</span>').join('');
 const modHtml=keys.map(k=>{
  const m=ALL_MODS.find(x=>x.id===k)||RED_MODS.find(x=>x.id===k);if(!m)return '';
  const cls=m.isRed?' redPill':m.isHero?' heroPill':'';
  return '<span class="modPill'+cls+'">'+m.icon+' '+m.name+(runMods[k]>1?' <em>×'+runMods[k]+'</em>':'')+'</span>';
 }).join('');
 bar.innerHTML=curseHtml+synHtml+modHtml;
}
function drawModChoices(excludeIds=[]){
 const heroPool=HERO_MODS.filter(m=>m.hero===hero);
 const unownedHero=heroPool.filter(m=>!modCount(m.id)&&!excludeIds.includes(m.id));
 const genPool=MODS.concat(heroPool).filter(m=>!excludeIds.includes(m.id)).sort(()=>Math.random()-.5);
 const picks=[];
 if(unownedHero.length){
  const hPick=unownedHero[Math.floor(Math.random()*unownedHero.length)];
  picks.push(hPick);
 }
 for(const m of genPool){
  if(picks.length>=3)break;
  if(!picks.some(x=>x.id===m.id))picks.push(m);
 }
 while(picks.length<3){
  const fb=MODS.find(m=>!picks.some(x=>x.id===m.id));if(!fb)break;picks.push(fb);
 }
 modDraftPrev=picks.map(m=>m.id);
 const box=$('modChoices');box.innerHTML='';
 for(const m of picks){
  const cur=modCount(m.id);
  const synHint=SYNERGIES.find(s=>s.pair.includes(m.id)&&!synergiesActive.has(s.id)&&modCount(s.pair[0]===m.id?s.pair[1]:s.pair[0])>0);
  const btn=document.createElement('button');
  btn.type='button';btn.className='modChoice'+(m.isHero?' heroMod':'');btn.style.setProperty('--mc',m.color);
  btn.innerHTML='<span class="modIcon">'+m.icon+'</span><b>'+(m.isHero?'★ ':'')+m.name+'</b><small>'+m.desc+'</small><span class="modTag">'+(synHint?('✦ 立即激活协同：'+synHint.name):cur?('已装配 ×'+cur+' → ×'+(cur+1)):m.isHero?'★ 英雄专属觉醒':'新改件 · 点击装配')+'</span>';
  btn.onclick=()=>pickMod(m.id);
  box.append(btn);
 }
 const rrBtn=$('modReroll');
 if(rrBtn){
  const left=trainingMode?99:runRerolls;
  rrBtn.textContent=trainingMode?'🎲 免费刷新':'🎲 刷新 ('+left+')';
  rrBtn.disabled=left<=0;
 }
 box.firstElementChild?.focus();
}
function openModDraft(onDone,title='⚙️ 泵站战术改件 · 三选一'){
 modDraftCb=onDone;modDraftTitle=title;
 $('modTitle').textContent=title;
 $('over').hidden=true;$('modSheet').hidden=false;
 drawModChoices([]);
}
function rerollModDraft(){
 if(!trainingMode&&runRerolls<=0)return;
 if(!trainingMode)runRerolls--;
 Sound.cue('pick');
 drawModChoices(modDraftPrev);
}
function pickMod(id){
 runMods[id]=(runMods[id]||0)+1;
 checkSynergies();
 if(totalMods()>=3)unlockExtraMerit('modBuild');
 Sound.cue('up');
 $('modSheet').hidden=true;
 const cb=modDraftCb;modDraftCb=null;
 if(cb)cb();
}
function skipModDraft(){
 $('modSheet').hidden=true;
 const cb=modDraftCb;modDraftCb=null;
 if(cb)cb();
}

/* Destructible Pressurized Harbor Canisters */
function spawnCanisters(){
 canisters=[];
 if(areaScene||trial)return;
 const spots=[[320,255],[620,260],[474,455],[815,280],[1080,290],[1355,260],[265,450],[720,120]];
 const count=bossRush?3:2+(w>=3?1:0)+(waveWeather==='boil'?2:0)+(dailyRun?.rule==='canister'?4:0);
 let placed=0;
 for(let i=0;i<spots.length&&placed<count;i++){
  const [sx,sy]=spots[(i+w+pressure)%spots.length];
  if(isBlock(sx,sy,10)||depthHit(sx,sy,10))continue;
  // Alternate explosive fire canisters and cryo liquid-nitrogen canisters!
  canisters.push({x:sx,y:sy,hp:2,max:2,hit:0,kind:placed%2===1?'cryo':'fire'});placed++;
 }
}
function hitCanister(c,dmg=1){
 if(!c||c.hp<=0)return;
 c.hp-=dmg;c.hit=.14;
 const cryo=c.kind==='cryo';
 if(c.hp>0){puff(c.x,c.y-8,cryo?'#9ef6ff':'#ffb266',4);Sound.cue('cornClick');return}
 Sound.cue(cryo?'shBreak':'boom');addShake(cryo?4.2:5.5,.28);addHitstop(.042);addDecal(c.x,c.y,cryo?'frost':'scorch',cryo?26:22);
 const rad=(hasSynergy('synTide')?85:68)+(cryo?10:0),boost=1+.45*modCount('floodBoost');
 if(hasSynergy('synTide')&&chargeStock<maxChargeCap()){chargeStock++;popNum(p.x,p.y-26,'💣 +1 潮压雷','#ffd76a',false)}
 if(cryo){
  ring(c.x,c.y,'#9ef8ff',rad,.50,'ice');ring(c.x,c.y,'#e8ffff',rad*.62,.38,'ice');
  puff(c.x,c.y-8,'#b8f8ff',20);
  popNum(c.x,c.y-18,'🧊 液氮急冻!','#9ef8ff',true);
  // Shatter nearby octopus ink & sea-urchin spines!
  inkBeds=inkBeds.filter(q=>dist(q,c)>rad);
  spineBeds=spineBeds.filter(q=>dist(q,c)>rad);
 }else{
  ring(c.x,c.y,'#ff8c42',rad,.46);ring(c.x,c.y,'#9efcff',rad*.68,.36);
  puff(c.x,c.y-8,'#ff9a44',18);puff(c.x,c.y-8,'#fff0b5',10);
  popNum(c.x,c.y-18,'💥 稳压爆破!','#ffbe66',true);
 }
 let blastKills=0;
 for(const m of foes){
  if(m.hp<=0||!domainEngaged(m)||dist(m,c)>rad)continue;
  const wasAlive=m.hp>0;
  hurt(m,(cryo?(m.boss?14:10):(m.boss?20:14))*boost,'canister');
  if(wasAlive&&m.hp<=0)blastKills++;
  if(m.hp>0){m.freeze=Math.max(m.freeze||0,cryo?(m.boss?.65:2.2):(m.boss?.42:.95));if(!cryo)pushEnemy(m,m.x-c.x,m.y-c.y,m.boss?12:26)}
 }
 if(blastKills>=3)unlockExtraMerit('canisterKill');
 for(const o of canisters)if(o!==c&&o.hp>0&&dist(o,c)<=rad+12)hitCanister(o,9);
 for(const cr of crates)if(cr.hp>0&&dist(cr,c)<=rad)hitCrate(cr,9);
 canisters=canisters.filter(o=>o.hp>0);
}
function drawCanisters(){
 for(const c of canisters){
  if(c.hp<=0)continue;
  const x=c.x|0,y=c.y|0,cracked=c.hp===1,cryo=c.kind==='cryo';
  E(x,y+1,7,3,'#142430');
  R(x-5,y-13,10,13,INK);
  R(x-4,y-12,8,11,c.hit>0?'#fff3d4':cryo?(cracked?'#7ef4ff':'#368ea8'):(cracked?'#ff6b4a':'#c94442'));
  R(x-4,y-10,8,2,cryo?'#d8ffff':'#ffd166');R(x-2,y-10,2,2,'#262432');R(x+2,y-10,2,2,'#262432');
  R(x-3,y-14,6,2,'#6b828e');R(x-1,y-15,2,1,'#b5d4d6');
  const blink=Math.sin(clock*(cracked?16:6)+x)>0;
  R(x-1,y-6,2,2,cryo?(blink?'#ffffff':'#7ef4ff'):(blink?'#fff4a3':'#ff3838'));
  if(cracked){L(x-3,y-8,x+2,y-3,'#fff4b8',1)}
 }
}

/* Hero Foot Tactical Ring, Mini Mob HP Bars, Dynamic Pixel Reticle & Domain Atmosphere Art */
function drawHeroHudRing(){
 if(!p||p.hp<=0)return;
 const x=Math.round(p.x),y=Math.round(p.y-bridgeHeight(p.x,p.y))+1;
 cx.save();
 // Overdrive foot aura flames
 const od=overdriveTier();
 if(od>0&&!worksQuiet.matches){
  const col=od===3?'#e87bff':od===2?'#ffbe4d':'#ffd76a';
  cx.globalAlpha=.42+.18*Math.sin(clock*10);
  cx.strokeStyle=col;cx.lineWidth=od>=2?1.6:1.2;
  cx.beginPath();cx.ellipse(x,y,11+od*2,6+od,0,0,TA);cx.stroke();
  for(let i=0;i<od+2;i++){
   const a=clock*(3+od)+i*TA/(od+2);
   star(x+Math.cos(a)*(11+od),y-4+Math.sin(a)*5,col,1.3);
  }
 }
 // Shield Capacitor glowing ring
 if(p.shield>0){
  cx.globalAlpha=.68;cx.strokeStyle='#7ef2ff';cx.lineWidth=1.5;
  cx.beginPath();cx.ellipse(x,y-8,13,15,0,0,TA);cx.stroke();
 }
 // Left arc: Dash readiness; Right arc: Special readiness
 const dMax=2.25*Math.pow(.78,modCount('dodgePro')),dProg=bound(1-(p.dodge||0)/dMax,0,1);
 const sMax=[5,5.5,5.5,4][hero]*Math.pow(.78,modCount('skillAmp')),sProg=bound(1-(p.scd||0)/sMax,0,1);
 cx.globalAlpha=.72;cx.lineWidth=1.6;
 cx.strokeStyle=dProg>=1?'#7ef2ff':'#385966';
 cx.beginPath();cx.arc(x,y,13,PI*.65,PI*.65+PI*.7*dProg);cx.stroke();
 cx.strokeStyle=sProg>=1?'#ffd87a':'#5e4c36';
 cx.beginPath();cx.arc(x,y,13,-PI*.35,-PI*.35+PI*.7*sProg);cx.stroke();
 if(p.pdCrit>0){
  cx.globalAlpha=.9;cx.strokeStyle='#ffe685';cx.lineWidth=1.4;
  cx.beginPath();cx.ellipse(x,y-10,14,17,0,0,TA);cx.stroke();
 }
 // Synergy Orbital Satellites (unmistakable evolved endgame visual!)
 if(synergiesActive.size>0&&!worksQuiet.matches){
  let si=0;
  for(const synId of synergiesActive){
   const sa=clock*2.6+si*TA/synergiesActive.size;
   const ox=x+Math.cos(sa)*17,oy=y-11+Math.sin(sa)*8;
   cx.globalAlpha=.95;star(ox,oy,'#ffe680',2.2);R(ox,oy,1,1,'#ffffff');
   si++;
  }
 }
 // Directional damage indicator arc when recently hit
 if(hitArc.t>0){
  cx.globalAlpha=Math.min(1,hitArc.t/.35);cx.strokeStyle='#ff4d66';cx.lineWidth=2.6;
  cx.beginPath();cx.arc(x,y-8,20,hitArc.ang-.52,hitArc.ang+.52);cx.stroke();
 }
 cx.restore();
}
function drawMobHpBars(list){
 cx.save();cx.textAlign='center';cx.textBaseline='bottom';
 for(const m of list){
  if(m.boss||m.hp<=0||!domainEngaged(m))continue;
  const hasShield=(m.eshield||0)>0,damaged=m.hp<m.max;
  const w=m.elite?20:m.zoneMob?18:14,x=Math.round(m.x-w/2),y=Math.round(m.y-(m.bridgeZ||0)-(m.elite?25:22));
  if(damaged||hasShield||m.elite){
   cx.fillStyle=m.elite?'#ffd57a':'#101d28d8';cx.fillRect(x-1,y-1,w+2,4);
   cx.fillStyle='#3a202a';cx.fillRect(x,y,w,2);
   cx.fillStyle=m.freeze>0?'#8bf4ff':m.elite?ELITE_AFFIXES[m.elite].col:m.zoneMob?'#ffad75':'#ff737a';
   cx.fillRect(x,y,Math.max(1,Math.round(w*m.hp/m.max)),2);
   if(hasShield){
    const sw=Math.max(2,Math.round(w*Math.min(1,m.eshield/(m.eshieldMax||m.max))));
    cx.fillStyle='#0d2536';cx.fillRect(x-1,y-4,w+2,3);
    cx.fillStyle='#7ef4ff';cx.fillRect(x,y-3,sw,1.5);
   }
  }
  if(m.elite){
   const ef=ELITE_AFFIXES[m.elite],ty=y-(hasShield?6:3);
   cx.font='800 7px system-ui,sans-serif';
   const tw=Math.ceil(cx.measureText(ef.tag).width)+6;
   cx.fillStyle='#0d1d29e0';cx.fillRect(Math.round(m.x-tw/2),ty-8,tw,9);
   cx.strokeStyle=ef.col+'99';cx.lineWidth=.75;cx.strokeRect(Math.round(m.x-tw/2)+.5,ty-7.5,tw-1,8);
   cx.fillStyle=ef.col;cx.fillText(ef.tag,Math.round(m.x),ty);
  }
  if(sonarMarkT>0){
   cx.strokeStyle='#7ef8d6';cx.lineWidth=1;
   cx.strokeRect(Math.round(m.x)-m.r-2,Math.round(m.y-(m.bridgeZ||0))-m.r-8,m.r*2+4,m.r*2+4);
  }
 }
 cx.restore();
}
function drawAtmosphere(T){
 if(worksQuiet.matches)return;
 const inRoot=areaScene?.id==='root'||(p&&domainAt(p.x,p.y)?.id==='root');
 const inCorn=areaScene?.id==='corn'||(p&&domainAt(p.x,p.y)?.id==='corn');
 cx.save();
 if(inRoot){
  // Sunken Hall: diagonal emerald god-rays & floating bioluminescent spores
  const grad=cx.createLinearGradient(0,0,viewW*.6,viewH);
  grad.addColorStop(0,'rgba(116,245,210,.09)');grad.addColorStop(.5,'rgba(116,245,210,.03)');grad.addColorStop(1,'transparent');
  cx.fillStyle=grad;
  for(let r=0;r<3;r++){
   const rx=viewW*(.12+r*.32)+Math.sin(T*.4+r)*10;
   cx.beginPath();cx.moveTo(rx,0);cx.lineTo(rx+36,0);cx.lineTo(rx-24,viewH);cx.lineTo(rx-60,viewH);cx.closePath();cx.fill();
  }
  for(let i=0;i<18;i++){
   const sx=((i*97+T*9*(i%2?1:-.7))%viewW+viewW)%viewW;
   const sy=((i*61-T*(7+i%5))%viewH+viewH)%viewH;
   cx.globalAlpha=.35+.35*Math.sin(T*2.5+i);
   cx.fillStyle=i%3?'#98ffd8':'#ffe59b';
   cx.fillRect(Math.round(sx),Math.round(sy),2,2);
  }
 }else if(inCorn){
  // Purple Umbrella Cargo Yard: crimson-violet twilight wash + drifting violet embers & stars
  const wash=cx.createRadialGradient(viewW*.5,viewH*.15,10,viewW*.5,viewH*.45,viewW*.75);
  wash.addColorStop(0,'rgba(224,78,148,.12)');wash.addColorStop(.6,'rgba(104,48,168,.07)');wash.addColorStop(1,'transparent');
  cx.fillStyle=wash;cx.fillRect(0,0,viewW,viewH);
  for(let i=0;i<20;i++){
   const sx=((i*83+Math.sin(T*1.3+i)*14)%viewW+viewW)%viewW;
   const sy=((i*53+T*(10+i%6))%viewH+viewH)%viewH;
   cx.globalAlpha=.38+.36*Math.sin(T*3.2+i);
   cx.fillStyle=i%3===0?'#ffd87a':i%2?'#e49bff':'#ff7aa8';
   cx.fillRect(Math.round(sx),Math.round(sy),i%4===0?2:1,2);
  }
 }else{
  // Frostwhale Harbor: weather-aware atmosphere (storm rain, fog bands, boil steam, or sea mist)
  const stormy=waveWeather==='storm'||pressure>=2||gstate===1||gstate===2;
  if(stormy){
   cx.strokeStyle=waveWeather==='storm'?'rgba(148,228,255,.28)':'rgba(165,230,245,.20)';cx.lineWidth=1;
   const cnt=waveWeather==='storm'?38:26;
   for(let i=0;i<cnt;i++){
    const rx=((i*73-T*115)%viewW+viewW)%viewW,ry=((i*47+T*205)%viewH+viewH)%viewH;
    cx.beginPath();cx.moveTo(rx,ry);cx.lineTo(rx-4,ry+10);cx.stroke();
   }
  }else if(waveWeather==='fog'){
   const fg=cx.createRadialGradient(viewW/2,viewH/2,Math.min(viewW,viewH)*.28,viewW/2,viewH/2,Math.max(viewW,viewH)*.74);
   fg.addColorStop(0,'transparent');fg.addColorStop(1,'rgba(116,178,196,.22)');
   cx.fillStyle=fg;cx.fillRect(0,0,viewW,viewH);
   for(let i=0;i<14;i++){
    const sx=((i*91+T*11)%viewW+viewW)%viewW,sy=((i*59+Math.sin(T*.7+i)*12)%viewH+viewH)%viewH;
    cx.globalAlpha=.14;cx.fillStyle='#cceef5';cx.fillRect(Math.round(sx)-18,Math.round(sy),36,5);
   }
  }else if(waveWeather==='boil'){
   for(let i=0;i<18;i++){
    const sx=((i*83+Math.sin(T+i)*10)%viewW+viewW)%viewW,sy=((i*67-T*22)%viewH+viewH)%viewH;
    cx.globalAlpha=.24+.16*Math.sin(T*3+i);cx.fillStyle=i%2?'#ffd28a':'#fff0c2';cx.fillRect(Math.round(sx),Math.round(sy),2,2);
   }
  }else{
   for(let i=0;i<10;i++){
    const sx=((i*113+T*6)%viewW+viewW)%viewW,sy=((i*71+Math.sin(T+i)*8)%viewH+viewH)%viewH;
    cx.globalAlpha=.18+.14*Math.sin(T*2+i);cx.fillStyle='#a8ece6';cx.fillRect(Math.round(sx),Math.round(sy),1,1);
   }
  }
  // Wave-progressive color mood grading (subtle edge vignette / atmosphere tint)
  if(mode==='play'&&!bossRush){
   const mood=pressure>=3?'rgba(175,36,68,.10)':w===4?'rgba(24,52,96,.12)':w===3?'rgba(104,68,168,.08)':null;
   if(mood){
    const mg=cx.createRadialGradient(viewW/2,viewH/2,Math.min(viewW,viewH)*.36,viewW/2,viewH/2,Math.max(viewW,viewH)*.74);
    mg.addColorStop(0,'transparent');mg.addColorStop(1,mood);
    cx.fillStyle=mg;cx.fillRect(0,0,viewW,viewH);
   }
  }
 }
 cx.restore();
}
function drawScreenEffects(){
 // Crimson hurt flash & low-HP edge vignette + boss kill gold flash
 if(bossFlash>0&&!worksQuiet.matches){
  cx.save();cx.fillStyle='rgba(255,244,196,'+(bossFlash*.55).toFixed(3)+')';cx.fillRect(0,0,viewW,viewH);cx.restore();
 }
 const lowPulse=p.hp>0&&p.hp<=30?(.14+.10*Math.sin(clock*5.5)):0;
 const redA=Math.max(lowPulse,hurtFlash*.55);
 if(redA>.01){
  cx.save();
  const g=cx.createRadialGradient(viewW/2,viewH/2,Math.min(viewW,viewH)*.32,viewW/2,viewH/2,Math.max(viewW,viewH)*.68);
  g.addColorStop(0,'transparent');g.addColorStop(1,'rgba(220,36,64,'+redA.toFixed(3)+')');
  cx.fillStyle=g;cx.fillRect(0,0,viewW,viewH);cx.restore();
 }
 // Dynamic Pixel Reticle on PC pointer
 if(mx&&!joyA){
  const rx=Math.round(mx.x),ry=Math.round(mx.y);
  const wx=mx.x+camera.x,wy=mx.y+camera.y+8;
  const overFoe=foes.some(m=>m.hp>0&&domainEngaged(m)&&Math.hypot(m.x-wx,m.y-wy)<=m.r+12);
  const sp=Math.round(4+(p.recoil||0)*18);
  const col=overFoe?'#ffd76a':p.pdCrit>0?'#9efcff':'#d6fff6';
  cx.save();
  cx.fillStyle=INK;
  for(const [dx,dy] of [[-sp,0],[sp,0],[0,-sp],[0,sp]])cx.fillRect(rx+dx-1,ry+dy-1,3,3);
  cx.fillStyle=col;
  cx.fillRect(rx-sp-2,ry,3,1);cx.fillRect(rx+sp,ry,3,1);
  cx.fillRect(rx,ry-sp-2,1,3);cx.fillRect(rx,ry+sp,1,3);
  cx.fillRect(rx,ry,1,1);
  if(kit>0&&kit!==4&&kit!==5){
   const low=ammo[kit]<=3;
   cx.strokeStyle=low?'#ff6e6e':'#ffe496aa';cx.lineWidth=1.2;
   const frac=bound(ammo[kit]/(kit===6?9:18),0,1);
   cx.beginPath();cx.arc(rx,ry,sp+4,-PI/2,-PI/2+TA*frac);cx.stroke();
  }
  cx.restore();
 }
}
function cycleWeaponDir(step){
 const avail=GEAR_ORDER.filter(gearAvailable);
 if(avail.length<2)return;
 const idx=avail.indexOf(kit);
 selectGear(avail[(idx+step+avail.length)%avail.length]);
}

/* Programmatic 16-bit Pixel-Art Boss Splash Banners for Crab King & Reef Twins */
function buildBossSplashUrl(kind){
 const W=320,H=180,c=canvas(W,H),old=b;b=c.getContext('2d');b.imageSmoothingEnabled=false;
 // Stormy deep-sea harbor night sky gradient
 const grd=b.createLinearGradient(0,0,0,H);
 if(kind==='crab'){grd.addColorStop(0,'#091726');grd.addColorStop(.55,'#163447');grd.addColorStop(1,'#0d2330')}
 else{grd.addColorStop(0,'#0a1228');grd.addColorStop(.55,'#162c4d');grd.addColorStop(1,'#0a2133')}
 b.fillStyle=grd;b.fillRect(0,0,W,H);
 // Searchlight beams
 b.save();b.globalAlpha=.14;b.fillStyle=kind==='crab'?'#ffd482':'#72f0ff';
 b.beginPath();b.moveTo(44,0);b.lineTo(130,H);b.lineTo(20,H);b.closePath();b.fill();
 b.beginPath();b.moveTo(276,0);b.lineTo(305,H);b.lineTo(188,H);b.closePath();b.fill();
 b.restore();
 // Harbor skyline silhouettes & crane
 R(0,92,72,88,'#102332');R(246,84,74,96,'#102332');
 L(255,84,218,32,'#264354',2);L(218,32,298,42,'#264354',2);
 hazard(0,118,68);hazard(250,114,70);
 // Churning ocean waves
 for(let y=126;y<H;y+=6){
  R(0,y,W,6,y%12===0?'#153d50':'#103042');
  for(let x=(y*7)%24;x<W;x+=28)R(x,y+1,11,2,kind==='crab'?'#75e0d8':'#72e8ff');
 }
 // Boss pixel artwork using native pixel cels scaled crisp 2.2x
 b.save();
 if(kind==='crab'){
  const cel=bossSprite({step:1,kind:1,beat:2,open:1,phase:1,left:false,dead:0,hurt:false,cut:false});
  b.translate(W/2,H*.64);b.scale(2.4,2.4);
  b.drawImage(cel,-cel.width/2,-cel.height*.62);
 }else{
  const ray=reefArt({bossKind:'ray',hp:40,max:100,anim:1,stage:1,time:.2,warn:.6,attack:'rails',artDir:0});
  const eel=reefArt({bossKind:'eel',hp:40,max:100,anim:1,stage:1,time:.2,warn:.6,attack:'zig',artDir:4});
  b.save();b.translate(W*.32,H*.58);b.scale(1.85,1.85);b.drawImage(ray,-ray.width/2,-ray.height*.55);b.restore();
  b.save();b.translate(W*.69,H*.60);b.scale(1.85,1.85);b.drawImage(eel,-eel.width/2,-eel.height*.55);b.restore();
 }
 b.restore();
 // Dramatic rim sparkles & rain streaks
 for(let i=0;i<28;i++){
  const sx=(i*41+17)%W,sy=(i*29+13)%(H-20);
  star(sx,sy,i%3?'#fff2b5':kind==='crab'?'#8bf4ff':'#a0ffbe',i%4===0?2:1);
 }
 b=old;
 return c.toDataURL('image/png');
}

/* ⚔ Boss Rush Mode (首领巡检: Crab -> Reef Twins -> Sunken Hall Root -> Cargo Yard Corn) */
let bossRush=null;
const RUSH_STAGES=[
 {kind:'crab',name:'裂壳蟹王',area:null},
 {kind:'reef',name:'暗礁双煞（回声电鳐 + 裂潮骨鳗）',area:null},
 {kind:'root',name:'浅水沉殿 · 藤根主母',area:'root'},
 {kind:'corn',name:'紫伞货场 · 糯玉米',area:'corn'}
];
function startBossRush(){
 clearPlay();
 bossRush={stage:0,elapsed:0,waitNext:0,cleared:[]};
 unlock=3;ammo=[Infinity,24,16,18,Infinity,Infinity,6];chargeStock=3;
 mode='play';document.body.dataset.mode=mode;$('over').hidden=true;$('nextRun').hidden=true;$('shareBtn').hidden=true;
 size();
 launchRushStage(0);
}
function launchRushStage(idx){
 if(!bossRush)return;
 bossRush.stage=idx;bossRush.waitNext=0;
 const st=RUSH_STAGES[idx];
 foes=[];shots=[];vials=[];vialPools=[];inkBeds=[];spineBeds=[];gateArrivals=[];drops=[];fx=[];popNums=[];canisters=[];decals=[];eliteHazards=[];weatherStrikes=[];pyreZones=[];bossDropCrates=[];breakCovers=[];shuttleFlight=null;shuttleFatigue=0;shuttlePads=[];blackTideZone=null;crates=[];shrine=null;waveEvent=null;waveEventSpawned=false;doubleScoreT=0;sonarMarkT=0;steamBoostT=0;bossSlowT=0;bossFlash=0;if($('bossMoveTag'))$('bossMoveTag').hidden=true;decoy=mark=null;
 areaRun=null;domainStates={};
 if(st.area){
  areaScene=AREA_D[st.area];flows.clear();flow=null;navT=0;facilities=[];
  p.x=415;p.y=298;p.feet=null;
 }else{
  if(areaScene){areaScene=null;flows.clear();flow=null;navT=0}
  p.x=474;p.y=318;p.feet=null;
  initFacilities();
  spawnCanisters();
 }
 p.hp=Math.min(playerMaxHp(),idx===0?playerMaxHp():p.hp+40);
 ammo[1]=Math.max(ammo[1],22);ammo[2]=Math.max(ammo[2],14);ammo[3]=Math.max(ammo[3],16);ammo[6]=Math.max(ammo[6],5);
 chargeStock=Math.max(chargeStock,2);
 applyWaveShield();runStats.tookDmgSinceBoss=false;inv=1.5;gstate=gtime=0;
 size();
 const spawnStageBoss=()=>{
  mode='play';document.body.dataset.mode=mode;
  if(st.kind==='crab'){
   enterSpawn({j:BOSS_CARDS.crab.id,boss:true,bossKind:'crab',rad:16,x:760,y:310});
  }else if(st.kind==='reef'){
   enterSpawn({j:BOSS_CARDS.ray.id,boss:true,bossKind:'ray',rad:16,x:760,y:230,cohort:2,cohortIndex:0});
   enterSpawn({j:BOSS_CARDS.eel.id,boss:true,bossKind:'eel',rad:16,x:760,y:385,cohort:2,cohortIndex:1});
  }else{
   const z=st.kind,info=BOSS_CARDS[z],bHp=domainBossHp(z,true);
   const m={k:info.id,x:615,y:292,r:17,hp:bHp,max:bHp,v:info.pace||42,anim:0,dir:4,hit:0,freeze:0,at:0,
    stage:0,cool:.78,time:0,lx:0,ly:0,dead:0,id:na++,boss:true,bossKind:z,round:0,slow:0,cohort:0,cohortIndex:0,
    intro:z==='corn'?1.2:0,z:z==='corn'?54:0,rootFace:-.65,artDir:4,bridgeLayer:''};
   if(z==='root'){m.rootLook={yaw:PI/2,oct:2,lastStep:t};m.rootMotion={yaw:PI/2,v:0,angle:4,flipAt:t}}
   foes.push(m);
  }
  note('⚔ 首领巡检 '+(idx+1)+'/4 · '+st.name,2.4);
 };
 beginBossArcadeIntro(st.kind,spawnStageBoss);
}
function tickBossRush(dt){
 if(!bossRush||brRun)return;
 const aliveBoss=foes.some(m=>m.boss&&m.hp>0);
 if(aliveBoss)return;
 if(!bossRush.waitNext){
  bossRush.waitNext=1.4;
  magnetWaveDrops();
  bossRush.cleared.push(RUSH_STAGES[bossRush.stage].name);
  note('✦ 已击破：'+RUSH_STAGES[bossRush.stage].name,1.4);
 }
 bossRush.waitNext-=dt;
 if(bossRush.waitNext<=0){
  if(bossRush.stage+1>=RUSH_STAGES.length){finishBossRush(true)}
  else{
   const nxt=bossRush.stage+1;
   openModDraft(()=>launchRushStage(nxt),'首领巡检 '+(nxt+1)+'/4 · 战前改件');
  }
 }
}
function finishBossRush(win){
 const r=bossRush;
 Sound.cue(win?'won':'lost');
 mode=win?'won':'lost';document.body.dataset.mode=mode;cleanInput();
 if(win){
  unlockExtraMerit('bossRushWin');
  if(r.elapsed<=240)unlockExtraMerit('bossRushFast');
  if(!rushBestSec||r.elapsed<rushBestSec){
   rushBestSec=r.elapsed;
   try{localStorage.setItem(RUSH_BEST_KEY,String(rushBestSec.toFixed(1)))}catch{}
  }
 }
 syncMerits();renderActiveModsBar();renderDmgReport();awardCrystals(win);refreshRushRecord();recordCareerRun(win,true);
 $('over').hidden=false;$('roster').hidden=true;$('spec').hidden=true;$('back').hidden=false;$('nextRun').hidden=true;$('shareBtn').hidden=false;
 $('ttl').textContent=win?'⚔ 首领巡检 · 全员镇压！':'⚔ 首领巡检中断 · 第 '+(r.stage+1)+'/4 关';
 $('sub').textContent=win?('用时 '+fmtRushTime(r.elapsed)+' 通关全部 5 位霜鲸港首领！'+(rushBestSec===r.elapsed?'（刷新个人最快纪录！）':'')):('倒在「'+RUSH_STAGES[r.stage].name+'」前，可立即重挑战或切换队员。');
 let arr=[
  ['巡检进度',(win?4:r.stage)+'/4 关'],
  ['总用时',fmtRushTime(r.elapsed)],
  ['累计得分',score.toLocaleString('zh-CN')],
  ['极限闪避',runStats.perfectDodges+' 次'],
  ['最高连击','×'+maxChain],
  ['装配改件',totalMods()+' 件']
 ];
 for(let i=0;i<arr.length;i++){const [a,b]=arr[i];setText($('sumName'+i),a);setText($('sumValue'+i),b);}
 $('recap').hidden=false;debriefReport(win);
 $('go').textContent='再战首领巡检';
}

/* 📷 Pixel-Art Battle Report Share Card PNG */
let survShareUrl='',survShareBlob=null;
function rrect2(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
async function openSurvivalShareCard(){
 const W=720,H=960,cv2=canvas(W,H),c=cv2.getContext('2d');
 const bg=c.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#0f2434');bg.addColorStop(.55,'#153042');bg.addColorStop(1,'#091622');
 c.fillStyle=bg;c.fillRect(0,0,W,H);
 // Industrial corner brackets & hazard header
 rrect2(c,20,20,W-40,H-40,14);c.strokeStyle='#7caaad';c.lineWidth=2.5;c.stroke();
 rrect2(c,30,30,W-60,H-60,10);c.strokeStyle='#ffd08b55';c.lineWidth=1.2;c.stroke();
 c.fillStyle='#93e2db';c.font='800 18px monospace';c.fillText('FROSTWHALE 07  //  逆潮警报 行动战报',48,68);
 const isRush=!!bossRush,won=mode==='won';
 const badgeTxt=isRush?(won?'⚔ 五王巡检通关':'⚔ 巡检中断'):(heatLevel()>0?(won?'☠ 热度 '+heatLevel()+' 镇压':'☠ 热度 '+heatLevel()+' 中断'):won?(pressure?'高压 '+pressure+' 镇压':'泵站供压恢复'):'巡检中断');
 c.font='800 19px system-ui,"Microsoft YaHei",sans-serif';
 const bw=c.measureText(badgeTxt).width+32;
 rrect2(c,W-48-bw,42,bw,36,8);c.fillStyle=won?'#ffc97f':'#6e343c';c.fill();
 c.fillStyle=won?'#182b36':'#fff0de';c.fillText(badgeTxt,W-48-bw+16,66);
 // Crisp upscaled pixel hero portrait
 const pc=canvas(140,140),pic=pc.getContext('2d');pic.imageSmoothingEnabled=false;
 bodyStamp(pic,hero,{r:4,c:0,mir:false,dx:0,dy:0,rot:0},70,128,2.55);
 c.save();c.imageSmoothingEnabled=false;
 const halo=c.createRadialGradient(545,215,16,545,215,160);halo.addColorStop(0,projColor[hero]+'55');halo.addColorStop(1,'transparent');
 c.fillStyle=halo;c.fillRect(380,60,310,310);
 c.drawImage(pc,425,95,240,240);c.restore();
 // Hero & grade
 c.fillStyle='#fff0d6';c.font='900 46px system-ui,"Microsoft YaHei",sans-serif';c.fillText(heroes[hero][0],48,144);
 c.fillStyle='#9be8d9';c.font='700 20px system-ui,"Microsoft YaHei",sans-serif';
 c.fillText(traits[hero]+' · '+(difficulty==='hard'?'险潮模式':'标准模式')+' · '+computeBuildTitle(),48,180);
 const grade=(isRush&&won&&bossRush.elapsed<=240)||score>=60000?'SSS':(won&&(isRush||pressure>=4))||score>=32000?'SS':won||score>=15000?'S':score>=7000?'A':'B';
 rrect2(c,48,214,344,124,12);c.fillStyle='#0c1d2be8';c.fill();c.strokeStyle='#ffd08b88';c.lineWidth=1.8;c.stroke();
 c.fillStyle='#ffd76a';c.font='900 64px monospace';c.fillText(grade,68,298);
 c.fillStyle='#fff3db';c.font='900 32px system-ui,"Microsoft YaHei",sans-serif';
 c.fillText(isRush?fmtRushTime(bossRush.elapsed):(score.toLocaleString('zh-CN')+' 分'),192,268);
 c.fillStyle='#9ad6dc';c.font='600 16px system-ui,"Microsoft YaHei",sans-serif';
 c.fillText('击破 '+kills+' 只 · 最高连击 ×'+maxChain,192,298);
 c.fillText('极限闪避 '+runStats.perfectDodges+' 次 · 泄洪 '+gateKills+' 杀',192,324);
 // Tactical Mods panel
 rrect2(c,48,366,W-96,210,12);c.fillStyle='#0d202ee0';c.fill();c.strokeStyle='#63909e66';c.lineWidth=1.4;c.stroke();
 c.fillStyle='#ffe2a8';c.font='800 19px system-ui,"Microsoft YaHei",sans-serif';
 c.fillText('⚙ 装配战术改件（'+totalMods()+'）',68,402);
 const mKeys=Object.keys(runMods).filter(k=>runMods[k]>0);
 c.font='700 16px system-ui,"Microsoft YaHei",sans-serif';
 if(!mKeys.length){c.fillStyle='#90b4bc';c.fillText('纯原始配装出勤（未装配改件）',68,446)}
 else{
  let mx0=68,my0=426;
  for(const k of mKeys){
   const m=ALL_MODS.find(x=>x.id===k)||RED_MODS.find(x=>x.id===k);if(!m)continue;
   const lbl=(m.isRed?'🔴 ':m.isHero?'★ ':'')+m.icon+' '+m.name+(runMods[k]>1?' ×'+runMods[k]:'');
   const pw=c.measureText(lbl).width+24;
   if(mx0+pw>W-68){mx0=68;my0+=42;if(my0>532)break}
   rrect2(c,mx0,my0,pw,34,7);c.fillStyle='#19394a';c.fill();c.strokeStyle=m.color+'88';c.lineWidth=1.2;c.stroke();
   c.fillStyle='#eefaf8';c.fillText(lbl,mx0+12,my0+23);mx0+=pw+10;
  }
 }
 // Bosses & Achievements summary
 rrect2(c,48,602,W-96,256,12);c.fillStyle='#0d202ee0';c.fill();c.strokeStyle='#63909e66';c.lineWidth=1.4;c.stroke();
 const achDone=MERIT_IDS.filter(x=>meritArchive[x]).length+Object.keys(areaArchive).length+EXTRA_MERITS.filter(m=>extraMeritArchive[m.id]).length;
 c.fillStyle='#9be8d9';c.font='800 19px system-ui,"Microsoft YaHei",sans-serif';
 c.fillText('✦ 本局讨伐首领与港区档案（成就 '+achDone+'/'+(4+EXTRA_MERITS.length)+'）',68,638);
 const bossList=[['crab','裂壳蟹王'],['ray','回声电鳗'],['eel','裂潮骨鳗'],['root','藤根主母'],['corn','糯玉米']];
 bossList.forEach(([bk,bn],idx)=>{
  const killed=runStats.bossesSlain.has(bk)||(isRush&&bossRush.cleared.some(s=>s.includes(bn.slice(0,2))));
  const bx=68+(idx%3)*200,by=664+Math.floor(idx/3)*64;
  rrect2(c,bx,by,188,50,8);c.fillStyle=killed?'#263c3e':'#132430';c.fill();
  c.strokeStyle=killed?'#ffd57a':'#3b5966';c.lineWidth=1.4;c.stroke();
  c.fillStyle=killed?'#ffebb5':'#6f919c';c.font='800 16px system-ui,"Microsoft YaHei",sans-serif';
  c.fillText((killed?'✓ ':'○ ')+bn,bx+14,by+31);
 });
 // Footer
 const dt2=new Date(),ds=dt2.getFullYear()+'-'+String(dt2.getMonth()+1).padStart(2,'0')+'-'+String(dt2.getDate()).padStart(2,'0');
 c.fillStyle='#89b3be';c.font='600 15px monospace';
 c.fillText('xiaomo72.cc.cd/survival · frostwhale-v9',48,906);
 c.textAlign='right';c.fillText(ds+' · 逆潮警报战绩卡',W-48,906);c.textAlign='left';
 survShareUrl=cv2.toDataURL('image/png');
 survShareBlob=await new Promise(res=>cv2.toBlob?cv2.toBlob(res,'image/png'):res(null));
 $('shareImg').src=survShareUrl;
 $('over').hidden=true;$('shareSheet').hidden=false;
}
function closeShareSheet(){$('shareSheet').hidden=true;$('over').hidden=false}
function saveSurvivalShareCard(){
 if(!survShareUrl)return;
 const a=document.createElement('a');a.href=survShareUrl;a.download='undertow-'+heroes[hero][0]+'-'+score+'.png';
 document.body.append(a);a.click();a.remove();note('已开始保存战绩卡 PNG',1.4);
}
async function copySurvivalShareCard(){
 try{if(survShareBlob&&navigator.clipboard&&window.ClipboardItem){await navigator.clipboard.write([new ClipboardItem({'image/png':survShareBlob})]);note('战绩卡已复制到剪贴板！',1.5);return}}catch{}
 note('请点「保存 PNG」或长按图片保存',1.6);
}

/* ================= frostwhale-v3: Interactive Harbor Facilities, Dynamic Wave Weather, Elite Death Hazards, Ground Decals, Harbor Life & Zone Banners ================= */
let decals=[],eliteHazards=[],weatherStrikes=[],facilities=[],waveWeather='calm',weatherClock=0,sonarMarkT=0,steamBoostT=0,curZoneId='';
let zoneBanner={t:0,max:2.6,title:'',sub:'',col:'#93e2db'};
const WEATHER_INFO={
 calm:{name:'静海微潮',icon:'🌙',col:'#93e2db',tip:'视野清晰，标准海况'},
 storm:{name:'雷暴海况',icon:'🌩',col:'#7eeeff',tip:'水面偶发落雷，可劈伤踩水异变'},
 fog:{name:'浓雾低潮',icon:'🌫',col:'#b8e2ec',tip:'水汽弥漫，补给掉落率提升'},
 boil:{name:'高压沸潮',icon:'🔥',col:'#ffd07a',tip:'泄洪回压加快 25%，额外刷新稳压罐'}
};
function rollWaveWeather(){
 if(areaScene||trial||bossRush){waveWeather='calm';return}
 if(w===1&&!pressure){waveWeather='calm';return}
 const pool=['storm','fog','boil','calm'];
 waveWeather=pool[(w+pressure+Math.floor(rr()*3))%pool.length];
 weatherClock=3.2;
}
function addDecal(x,y,kind='splat',r=11){
 if(decals.length>28)decals.shift();
 decals.push({x,y,kind,r,t:11,max:11,seed:Math.floor(rr()*99)});
}
function drawDecals(){
 if(!decals.length)return;
 for(const d of decals){
  if(d.x<camera.x-32||d.x>camera.x+viewW+32||d.y<camera.y-32||d.y>camera.y+viewH+32)continue;
  const a=Math.min(1,d.t/3)*.44;
  cx.save();cx.globalAlpha=a;
  if(d.kind==='scorch'){
   E(d.x,d.y,d.r,d.r*.58,'#131c26');
   E(d.x,d.y,d.r*.62,d.r*.36,'#262432');
   for(let i=0;i<5;i++){const ang=d.seed+i*1.25;R(d.x+Math.cos(ang)*d.r*.7,d.y+Math.sin(ang)*d.r*.4,2,1,'#4d3b38')}
  }else if(d.kind==='frost'){
   E(d.x,d.y,d.r,d.r*.58,'#2a6b7d');
   E(d.x,d.y,d.r*.65,d.r*.38,'#7eeeff');
   for(let i=0;i<6;i++){const ang=d.seed+i*1.05;star(d.x+Math.cos(ang)*d.r*.65,d.y+Math.sin(ang)*d.r*.4,'#d8ffff',1.3)}
  }else{
   E(d.x,d.y,d.r,d.r*.52,'#213b4d');
   for(let i=0;i<4;i++){const ang=d.seed+i*1.57;R(d.x+Math.cos(ang)*d.r*.65,d.y+Math.sin(ang)*d.r*.36,2,2,'#508090')}
  }
  cx.restore();
 }
}
const FACILITY_DEFS=[
 {kind:'arc',x:220,y:292,name:'⚡ 电弧塔',col:'#7ef2ff',cdMax:14,need:3,desc:'射击充能释放连锁电磁风暴'},
 {kind:'steam',x:685,y:305,name:'💨 蒸汽阀',col:'#ffd07a',cdMax:16,need:2,desc:'喷射高温蒸汽推敌并加速回压'},
 {kind:'turret',x:852,y:295,name:'🤖 自律机炮',col:'#ffbe72',cdMax:26,need:3,desc:'修复后 18 秒自动锁定扫射异变怪'},
 {kind:'sonar',x:1352,y:298,name:'📡 声纳站',col:'#88ffbe',cdMax:20,need:2,desc:'全图标记敌人 +25% 暴击并落补给'}
];
function initFacilities(){
 facilities=[];
 if(areaScene||trial)return;
 for(const def of FACILITY_DEFS){
  let fx0=def.x,fy0=def.y;
  if(isBlock(fx0,fy0,12)||depthHit(fx0,fy0,12)){
   for(const [ox,oy] of [[0,-26],[0,26],[-26,0],[26,0]])if(!isBlock(fx0+ox,fy0+oy,12)&&!depthHit(fx0+ox,fy0+oy,12)){fx0+=ox;fy0+=oy;break}
  }
  facilities.push({...def,x:fx0,y:fy0,charge:0,cd:0,pulse:0,hit:0});
 }
}
function hitFacility(fac,pts=1){
 if(!fac||fac.cd>0)return;
 fac.charge=Math.min(fac.need,fac.charge+pts);
 fac.hit=.16;
 Sound.cue('pick');
 puff(fac.x,fac.y-12,fac.col,5);
 if(fac.charge<fac.need){
  popNum(fac.x,fac.y-22,fac.charge+'/'+fac.need,fac.col,false);
  return;
 }
 // Trigger facility!
 fac.charge=0;fac.cd=fac.cdMax;fac.pulse=.75;
 Sound.cue(fac.kind==='arc'?'facArc':fac.kind==='steam'?'facSteam':'facSonar');
 addShake(fac.kind==='arc'?4.6:3.2,.24);
 let hits=0;
 if(fac.kind==='arc'){
  const rad=122;
  ring(fac.x,fac.y,'#7ef2ff',rad,.48);ring(fac.x,fac.y,'#c8b6ff',rad*.68,.38);
  popNum(fac.x,fac.y-26,'⚡ 电磁风暴!',fac.col,true);
  for(const m of foes){
   if(m.hp<=0||!domainEngaged(m)||dist(m,fac)>rad)continue;
   const wetMult=actorTide(m)?1.45:1;
   hurt(m,(m.boss?16:11)*wetMult,'facility');
   hits++;
   if(m.hp>0){m.slow=Math.max(m.slow||0,2.2);m.freeze=Math.max(m.freeze||0,m.boss?.35:1.15)}
   fx.push({type:'link',x:fac.x,y:fac.y-14,X:m.x,Y:m.y-10,col:'#8ef6ff',t:.28,max:.28});
  }
 }else if(fac.kind==='steam'){
  const rad=104;
  ring(fac.x,fac.y,'#ffd88a',rad,.45);puff(fac.x,fac.y-10,'#fff3d4',18);
  steamBoostT=4.5;
  if(gstate===3)gtime=Math.max(.2,gtime-4);
  popNum(fac.x,fac.y-26,'💨 蒸汽增压! +移速',fac.col,true);
  for(const m of foes){
   if(m.hp<=0||!domainEngaged(m)||dist(m,fac)>rad)continue;
   hurt(m,m.boss?11:8,'facility');hits++;
   if(m.hp>0)pushEnemy(m,m.x-fac.x,m.y-fac.y,m.boss?14:32);
  }
 }else if(fac.kind==='turret'){
  fac.activeT=18;fac.fireCd=.15;fac.ang=0;fac.cd=0;
  ring(fac.x,fac.y,'#ffbe72',42,.42);Sound.cue('up');haptic(22);
  popNum(fac.x,fac.y-26,'🤖 机炮上线 (18s)!','#ffd885',true);
  hits=1;
 }else{
  sonarMarkT=8.5;
  ring(fac.x,fac.y,'#88ffbe',190,.65);
  popNum(fac.x,fac.y-26,'📡 声纳锁定 +25% 暴击!',fac.col,true);
  drops.push({x:fac.x+14,y:fac.y+12,type:'cell',t:24});
  hits=foes.filter(m=>m.hp>0&&domainEngaged(m)).length;
 }
 if(hits>0){runStats.facilityHits=(runStats.facilityHits||0)+hits;unlockExtraMerit('facilityMaster')}
}
function drawFacilities(T){
 if(!facilities.length||areaScene)return;
 for(const fac of facilities){
  if(fac.x<camera.x-40||fac.x>camera.x+viewW+40||fac.y<camera.y-40||fac.y>camera.y+viewH+40)continue;
  const x=fac.x|0,y=fac.y|0,ready=fac.cd<=0;
  // Base industrial pad + readiness ring
  E(x,y+2,13,5,'#152936');
  cx.save();
  cx.strokeStyle=ready?fac.col:'#48646e';cx.lineWidth=ready?1.3:.9;
  cx.globalAlpha=ready?(.45+.25*Math.sin(T*5+x)):.35;
  cx.beginPath();cx.ellipse(x,y+2,15,6,0,0,TA);cx.stroke();
  cx.restore();
  // Pixel body per facility type
  const bodyCol=fac.hit>0?'#fff4d2':ready?'#4d727e':'#2f4752';
  R(x-7,y-5,14,7,INK);R(x-6,y-4,12,5,bodyCol);R(x-5,y-4,10,1,'#8eb2b4');
  if(fac.kind==='arc'){
   // Tesla coil pillar with dual copper rings & top orb
   R(x-3,y-20,6,16,INK);R(x-2,y-19,4,14,'#5d8391');
   R(x-6,y-16,12,2,'#d4a66a');R(x-5,y-11,10,2,'#d4a66a');
   E(x,y-22,4,4,ready?'#7ef2ff':'#4b6b78');
   if(ready&&Math.sin(T*12+x)>0)star(x,y-22,'#e8ffff',3);
  }else if(fac.kind==='steam'){
   // Pressurized brass boiler + spinning red-gold handwheel
   R(x-5,y-17,10,13,INK);R(x-4,y-16,8,11,'#a87b54');R(x-3,y-15,3,9,'#d9b382');
   R(x-2,y-20,4,3,'#6b828e');
   E(x+5,y-11,4,4,ready?'#ffd07a':'#5a6e75');R(x+4,y-12,2,2,'#243542');
   if(ready&&!worksQuiet.matches){const sy=(T*18)%10;R(x-1,y-21-sy,2,2,'#eaf6f2')}
  }else if(fac.kind==='turret'){
   // Repairable twin-barrel coastal defense auto-turret
   const active=fac.activeT>0,ang=fac.ang||0;
   R(x-6,y-14,12,10,INK);R(x-5,y-13,10,8,active?'#8c7a5e':'#4e6068');
   R(x-3,y-16,6,3,active?'#ffd76a':'#6f848c');
   const bx=Math.cos(ang)*11,by=Math.sin(ang)*9;
   L(x,y-11,x+bx,y-11+by,INK,5);L(x,y-11,x+bx,y-11+by,active?'#ffd885':'#8ea4a8',2.5);
   if(active){
    const pct=bound(fac.activeT/18,0,1);
    R(x-9,y-22,18,3,'#122430');R(x-9,y-22,Math.round(18*pct),2,'#ffbe72');
   }
  }else{
   // Rotating coastal sonar mast
   R(x-2,y-21,4,17,INK);R(x-1,y-20,2,15,'#759ca0');
   const sw=Math.round(Math.sin(T*3.5)*5);
   L(x-sw,y-21,x+sw,y-19,ready?'#88ffbe':'#557778',2);
   R(x-1,y-23,2,2,ready?'#d4ffe4':'#4f7074');
  }
  // Charge pips or cooldown gauge
  if(ready){
   for(let i=0;i<fac.need;i++){
    const px=x-(fac.need-1)*3+i*6;
    R(px-1,y-28,3,3,INK);R(px,y-27,2,2,i<fac.charge?'#fff2a6':'#35535e');
   }
   cx.save();cx.font='700 7px system-ui,sans-serif';cx.textAlign='center';
   const fw=Math.ceil(cx.measureText(fac.name).width)+6;
   cx.fillStyle='#0d1d29dc';cx.fillRect(x-fw/2,y+4,fw,10);
   cx.strokeStyle=fac.col+'88';cx.lineWidth=.75;cx.strokeRect(x-fw/2+.5,y+4.5,fw-1,9);
   cx.fillStyle=fac.col;cx.fillText(fac.name,x,y+11);cx.restore();
  }else{
   const prog=bound(1-fac.cd/fac.cdMax,0,1);
   R(x-8,y+8,16,3,'#122430');R(x-8,y+8,Math.round(16*prog),2,fac.col);
  }
 }
}
function onEliteDeath(m){
 if(m.elite==='volt'){
  eliteHazards.push({kind:'volt',x:m.x,y:m.y,r:45,t:.78,max:.78,origin:damageFrom(m,'雷涌余爆')});
  Sound.cue('alert');
 }else if(m.elite==='frost'){
  eliteHazards.push({kind:'frost',x:m.x,y:m.y,r:36,t:3.6,max:3.6});
  ring(m.x,m.y,'#a8f6ff',36,.36,'ice');
 }
}
function drawHazardsV3(){
 for(const h of eliteHazards){
  if(h.kind==='volt'){
   const prog=bound(1-h.t/h.max,0,1);
   circleCue(h.x,h.y,h.r,prog,'#7ef2ff','#32b8ff28',false);
  }else if(h.kind==='frost'){
   cx.save();cx.globalAlpha=Math.min(1,h.t*.65)*.78;
   circleCue(h.x,h.y,h.r,-1,'#b8fbff','#68d8f826',true);
   for(let i=0;i<6;i++){const a=i*TA/6+h.t*.25;star(h.x+Math.cos(a)*h.r*.58,h.y+Math.sin(a)*h.r*.42,'#e0ffff',1.4)}
   cx.restore();
  }
 }
 for(const l of weatherStrikes){
  const prog=bound(1-l.t/l.max,0,1);
  circleCue(l.x,l.y,l.r,prog,'#9ef8ff','#4cd4ff24',false);
  if(l.t<.18){
   cx.save();cx.strokeStyle='#e8ffff';cx.lineWidth=2;
   cx.beginPath();cx.moveTo(l.x-4,l.y-70);cx.lineTo(l.x+3,l.y-35);cx.lineTo(l.x,l.y);cx.stroke();cx.restore();
  }
 }
}
const STEAM_VENTS=[[168,125],[492,248],[762,126],[316,472],[855,470],[1120,122],[1370,224]];
function drawHarborLife(T){
 if(worksQuiet.matches)return;
 cx.save();
 // Rising ambient steam wisps from harbor deck vents
 for(const [vx,vy] of STEAM_VENTS){
  if(vx<camera.x-20||vx>camera.x+viewW+20||vy<camera.y-20||vy>camera.y+viewH+20)continue;
  for(let i=0;i<3;i++){
   const k=((T*.55+i*.33+(vx%7)*.1)%1);
   cx.globalAlpha=(1-k)*.24;
   E(vx+Math.sin(T*2+i)*3,vy-k*16,2+k*3,1.5+k*1.5,'#c8ece8');
  }
 }
 // Subtle darting fish silhouettes in the main pump channels
 for(const ch of channels){
  if(ch.y+48<camera.y||ch.y>camera.y+viewH)continue;
  for(let i=0;i<4;i++){
   const fx0=48+((T*16*(ch.dir>0?1:-1)+i*220+ch.y*3)%(EAST_EDGE-84)+(EAST_EDGE-84))%(EAST_EDGE-84);
   const fy0=ch.y+12+(i*11)%24;
   if(fx0<camera.x-10||fx0>camera.x+viewW+10||bridged(fx0,ch))continue;
   cx.globalAlpha=.36;
   R(fx0,fy0,5,2,'#122e3e');R(fx0-(ch.dir>0?2:-5),fy0-1,2,4,'#122e3e');
  }
 }
 // Rotating emergency warning light cones during Flood Gate warning or Boss fight
 const urgent=gstate===1||foes.some(m=>m.boss&&m.hp>0&&domainEngaged(m));
 if(urgent){
  for(const [bx,by] of [[474,48],[936,155]]){
   if(bx<camera.x-110||bx>camera.x+viewW+110||by<camera.y-110||by>camera.y+viewH+110)continue;
   const a=T*2.8+(bx%5);
   cx.globalAlpha=.10;cx.fillStyle=gstate===1?'#ffaa55':'#ff5a6e';
   cx.beginPath();cx.moveTo(bx,by);cx.arc(bx,by,85,a,a+.42);cx.closePath();cx.fill();
  }
 }
 cx.restore();
}
function detectZone(){
 if(!p)return;
 let id='pump',title='霜鲸泵站核心 · 07-W',sub='利用黄边桥与红罐掌控水道节奏',col='#93e2db';
 if(areaScene?.id==='root'||domainAt(p.x,p.y)?.id==='root'){id='root';title='浅水沉殿 · 秘境',sub='藤根主母领地 · 谨防浅滩藤涌',col='#98ffd8'}
 else if(areaScene?.id==='corn'||domainAt(p.x,p.y)?.id==='corn'){id='corn';title='紫伞货场 · 秘境',sub='糯玉米领地 · 善用吊箱规避红月',col='#f0a8ff'}
 else if(p.x>=OUTER_EDGE){id='outer';title='外港灯塔 · 07-O',sub='激活潮汐声纳站可标记全图 +25% 暴击',col='#ffd57a'}
 else if(p.x>=EAST_EDGE){id='dock';title='沉鲸船坞 · 07-E',sub='东侧补给站与第 3 潮吊机守备区',col='#a6f2d8'}
 if(id!==curZoneId){
  const first=!curZoneId;
  curZoneId=id;
  if(!first||areaScene){zoneBanner={t:2.6,max:2.6,title,sub,col}}
 }
}
function drawZoneBanner(){
 if(!zoneBanner||zoneBanner.t<=0)return;
 const a=Math.min(1,zoneBanner.t/.45,Math.max(0,(zoneBanner.max-zoneBanner.t)/.25));
 cx.save();cx.globalAlpha=a;cx.textAlign='center';
 const cx0=viewW/2,y0=46;
 cx.font='900 10px system-ui,"Microsoft YaHei",sans-serif';
 const w0=Math.max(126,cx.measureText(zoneBanner.title).width+26);
 cx.fillStyle='#0d202de6';cx.fillRect(cx0-w0/2,y0-10,w0,24);
 cx.fillStyle=zoneBanner.col;cx.fillRect(cx0-w0/2,y0-10,w0,1.5);cx.fillRect(cx0-w0/2,y0+13,w0,1);
 cx.fillStyle='#fff4dd';cx.fillText(zoneBanner.title,cx0,y0+1);
 cx.font='600 7px system-ui,"Microsoft YaHei",sans-serif';
 cx.fillStyle=zoneBanner.col;cx.fillText(zoneBanner.sub,cx0,y0+10);
 cx.restore();
}
function drawWeatherChip(){
 if(areaScene||trial||bossRush||waveWeather==='calm'&&sonarMarkT<=0&&steamBoostT<=0&&doubleScoreT<=0&&!dailyRun)return;
 const parts=[];
 if(waveWeather!=='calm'){const wi=WEATHER_INFO[waveWeather];parts.push({txt:wi.icon+' '+wi.name,col:wi.col})}
 if(sonarMarkT>0)parts.push({txt:'📡 暴击+25% '+Math.ceil(sonarMarkT)+'s',col:'#88ffbe'});
 if(steamBoostT>0)parts.push({txt:'💨 顺风 '+Math.ceil(steamBoostT)+'s',col:'#ffd07a'});
 if(doubleScoreT>0)parts.push({txt:'🔥 双倍得分 '+Math.ceil(doubleScoreT)+'s',col:'#ff9a76'});
 if(dailyRun)parts.push({txt:'📅 '+dailyRun.name,col:'#9ef2ff'});
 if(!parts.length)return;
 cx.save();cx.font='700 8px system-ui,"Microsoft YaHei",sans-serif';cx.textBaseline='middle';
 let x0=6,y0=showT>0?26:12;
 for(const pt of parts){
  const tw=cx.measureText(pt.txt).width+10;
  cx.fillStyle='#0e2331dc';cx.fillRect(x0,y0-6,tw,13);
  cx.strokeStyle=pt.col+'99';cx.lineWidth=1;cx.strokeRect(x0+.5,y0-5.5,tw-1,12);
  cx.fillStyle=pt.col;cx.fillText(pt.txt,x0+5,y0+1);
  x0+=tw+4;
 }
 cx.restore();
}
function tickWorldV3(dt){
 if(sonarMarkT>0)sonarMarkT=Math.max(0,sonarMarkT-dt);
 if(steamBoostT>0)steamBoostT=Math.max(0,steamBoostT-dt);
 if(doubleScoreT>0)doubleScoreT=Math.max(0,doubleScoreT-dt);
 if(zoneBanner.t>0)zoneBanner.t=Math.max(0,zoneBanner.t-dt);
 if(ultBanner.t>0)ultBanner.t=Math.max(0,ultBanner.t-dt);
 if(bossFlash>0)bossFlash=Math.max(0,bossFlash-dt);
 if(multiKillCd>0)multiKillCd=Math.max(0,multiKillCd-dt);
 if(trainingMode&&ultCharge<100)ultCharge=Math.min(100,ultCharge+dt*65);
 tickPyreZones(dt);
 tickWaveEvent(dt);
 tickCasings(dt);
 tickWorldV8(dt);
 tickBridgeAntiCamp(dt);
 tickMapV15(dt);
 detectZone();
 for(const d of decals)d.t-=dt;
 decals=decals.filter(d=>d.t>0);
 for(const fac of facilities){
  if(fac.cd>0)fac.cd=Math.max(0,fac.cd-dt);
  if(fac.hit>0)fac.hit=Math.max(0,fac.hit-dt);
  if(fac.pulse>0)fac.pulse=Math.max(0,fac.pulse-dt);
  // Auto-trigger Steam Valve or Sonar Beacon when player walks right next to a ready pad
  if(fac.cd<=0&&!(fac.activeT>0)&&fac.kind!=='arc'&&fac.kind!=='turret'&&dist(fac,p)<=20){hitFacility(fac,fac.need)}
  if(fac.kind==='turret'&&fac.activeT>0){
   fac.activeT-=dt;fac.fireCd=(fac.fireCd||0)-dt;
   if(fac.fireCd<=0){
    const tgt=foes.filter(m=>m.hp>0&&domainEngaged(m)&&dist(m,fac)<=195&&sight(fac,m,2)).sort((a,b)=>dist(a,fac)-dist(b,fac))[0];
    if(tgt){
     fac.fireCd=.24;fac.ang=Math.atan2(tgt.y-fac.y,tgt.x-fac.x);
     const bx=fac.x+Math.cos(fac.ang)*11,by=fac.y-10+Math.sin(fac.ang)*9;
     shots.push({x:bx,y:by+10,ox:bx,oy:by+10,born:t,hx:0,hy:-10,vx:Math.cos(fac.ang)*340,vy:Math.sin(fac.ang)*340,t:.75,k:0,id:0,power:2.2,returnable:false,bounces:0,extraPierce:0,col:'#ffd885',volley:0,seen:new Set(),intent:''});
     puff(bx,by,'#fff0b5',3);spawnCasing(fac.x,fac.y-10,fac.ang,1);
    }else fac.fireCd=.12;
   }
   if(fac.activeT<=0){fac.activeT=0;fac.cd=fac.cdMax;note('🤖 自律机炮弹药耗尽，进入冷却',1.1)}
  }
 }
 // Elite Death Hazards (Volt Nova & Frost Zone)
 for(const h of eliteHazards){
  h.t-=dt;
  if(h.kind==='volt'&&h.t<=0){
   ring(h.x,h.y,'#7ef2ff',h.r,.34);puff(h.x,h.y-6,'#9ef8ff',12);Sound.cue('kingOpen');
   if(dist(h,p)<=h.r&&sight(h,p,1))wounded(15,'',h.origin);
  }
 }
 eliteHazards=eliteHazards.filter(h=>h.t>0);
 // Storm Weather periodic sea lightning
 if(waveWeather==='storm'&&!areaScene&&!bossRush){
  weatherClock-=dt;
  if(weatherClock<=0){
   weatherClock=4.2+rr()*2.4;
   const lx=bound(p.x+(rr()-.5)*210,X0+28,X1-28),ly=bound(p.y+(rr()-.5)*140,Y0+28,PORT_Y1-28);
   if(!isBlock(lx,ly,8)){weatherStrikes.push({x:lx,y:ly,r:28,t:1.05,max:1.05})}
  }
 }
 for(const l of weatherStrikes){
  l.t-=dt;
  if(l.t<=0){
   ring(l.x,l.y,'#a8f8ff',l.r,.32);puff(l.x,l.y-8,'#e6ffff',10);addDecal(l.x,l.y,'scorch',14);
   addShake(2.4,.14);Sound.cue('kingOpen');
   if(dist(l,p)<=l.r)wounded(11,'',{key:'storm',label:'雷暴落雷',move:'落雷'});
   for(const m of foes)if(m.hp>0&&domainEngaged(m)&&dist(l,m)<=l.r+6)hurt(m,m.boss?12:9,'facility');
  }
 }
 weatherStrikes=weatherStrikes.filter(l=>l.t>0);
}

/* ================= frostwhale-v4: Forge Meta-Bench, Daily Seeded Challenge, Mid-Wave Events, Damage Analytics & Training Dock ================= */
const CRYSTALS_KEY='undertow-crystals-v1',FORGE_KEY='undertow-forge-v1',DAILY_KEY='undertow-daily-v1';
const FORGE_DEFS=[
 {id:'hpUp',icon:'❤️',name:'强化潜水服',max:3,costs:[30,60,100],desc:'初始与最大生命值 +10 / +20 / +30。'},
 {id:'shieldUp',icon:'🛡',name:'开局电容盾',max:3,costs:[35,70,110],desc:'每潮开局自带 +10 / +20 / +30 吸收护盾。'},
 {id:'critUp',icon:'💥',name:'精密校准镜',max:3,costs:[40,80,120],desc:'全攻击基础暴击率 +8% / +16% / +24%（1.5× 伤害）。'},
 {id:'chargeUp',icon:'💣',name:'扩容弹药挂架',max:2,costs:[40,90],desc:'初始潮压雷与携带上限 +1 / +2 枚。'},
 {id:'rerollUp',icon:'🎲',name:'战术重随密钥',max:3,costs:[30,65,105],desc:'每局改件三选一额外获得 +1 / +2 / +3 次免费刷新。'},
 {id:'greedUp',icon:'💎',name:'晶核萃取仪',max:3,costs:[35,70,110],desc:'局末霜鲸晶核收益 +20% / +40% / +60%，补给磁吸更远。'}
];
let crystals=Math.max(0,Number(localStorage.getItem(CRYSTALS_KEY)||0)||0);
let forgeState=readJsonKey(FORGE_KEY,{});
let dailyArchive=readJsonKey(DAILY_KEY,{});
function forgeLv(id){return Math.max(0,Number(forgeState[id]||0)||0)}
function playerMaxHp(){return Math.max(35,100+forgeLv('hpUp')*10-hpPenalty)}
function critChance(){return forgeLv('critUp')*.08+(dailyRun?.rule==='stormCrit'?.20:0)+(modCount('redReaper')>0?.40:0)}
function maxChargeCap(){return CHARGE_MAX+forgeLv('chargeUp')}
function saveMeta(){
 try{localStorage.setItem(CRYSTALS_KEY,String(Math.floor(crystals)));localStorage.setItem(FORGE_KEY,JSON.stringify(forgeState))}catch{}
 refreshMetaUi();
}
function refreshMetaUi(){
 if($('crystalBal'))setText($('crystalBal'),'💎 '+Math.floor(crystals)+' 晶核');
 if($('forgeWallet'))setText($('forgeWallet'),'💎 '+Math.floor(crystals));
 const dInfo=getTodayDailyInfo();
 if($('dailyBtn')){
  const done=!!dailyArchive[dInfo.key]?.won;
  setText($('dailyBtn'),(done?'✓ 每日险潮 · ':'📅 每日险潮 · ')+dInfo.ruleObj.short);
 }
}
function openForge(){
 if(mode!=='menu')return;
 renderForge();
 $('over').hidden=true;$('forgeSheet').hidden=false;
}
function closeForge(){$('forgeSheet').hidden=true;$('over').hidden=false;refreshMetaUi()}
function renderForge(){
 refreshMetaUi();
 const grid=$('forgeGrid');if(!grid)return;
 grid.innerHTML='';
 for(const f of FORGE_DEFS){
  const lv=forgeLv(f.id),maxed=lv>=f.max,cost=maxed?0:f.costs[lv];
  const card=document.createElement('section');card.className='forgeCard';
  card.innerHTML='<header><strong>'+f.icon+' '+f.name+'</strong><span class="forgeLv">Lv.'+lv+'/'+f.max+'</span></header><small>'+f.desc+'</small>';
  const btn=document.createElement('button');btn.type='button';
  btn.textContent=maxed?'已升至满级':('升级 · 💎 '+cost);
  btn.disabled=maxed||crystals<cost;
  btn.onclick=()=>{
   if(lv>=f.max||crystals<cost)return;
   crystals-=cost;forgeState[f.id]=lv+1;
   Sound.cue('up');saveMeta();renderForge();
  };
  card.append(btn);grid.append(card);
 }
}
function resetForge(){
 let refund=0;
 for(const f of FORGE_DEFS){
  const lv=forgeLv(f.id);
  for(let i=0;i<lv;i++)refund+=f.costs[i];
  forgeState[f.id]=0;
 }
 if(!refund){note('当前暂无可返还的改装等级',1.2);return}
 crystals+=refund;Sound.cue('pick');saveMeta();renderForge();
 note('已免费洗点，返还 💎 '+refund+' 霜鲸晶核',1.6);
}

/* 📊 Damage Breakdown & Crystal Settlement */
const DMG_BUCKETS=[
 {id:'primary',label:'角色专武',col:'#4f9cb0'},
 {id:'secondary',label:'副武与近战',col:'#c4914a'},
 {id:'skill',label:'英雄专技',col:'#9466c4'},
 {id:'flood',label:'主闸泄洪',col:'#3b86b8'},
 {id:'blast',label:'稳压罐与潮压雷',col:'#c46148'},
 {id:'facility',label:'设施与协同超武',col:'#489e78'}
];
let dmgTrack={},dmgLog=[],crystalsAwarded=false;
function freshDmgTrack(){return {primary:0,secondary:0,skill:0,flood:0,blast:0,facility:0}}
function recordDmg(why,n){
 if(!n||n<=0)return;
 const b=why==='shot'||why==='page'?'primary':why==='shot2'||why==='melee'||why==='vial'||why==='arc'?'secondary':why==='skill'||why==='ult'?'skill':why==='gate'?'flood':why==='canister'||why==='charge'?'blast':'facility';
 dmgTrack[b]=(dmgTrack[b]||0)+n;
 if(why!=='ult')addUltCharge(n*.62);
 dmgLog.push({t:clock,amt:n});
 if(dmgLog.length>220)dmgLog.shift();
}
function renderDmgReport(){
 const box=$('dmgReport'),rows=$('dmgRows'),totEl=$('dmgTotal');
 if(!box||!rows)return;
 const total=Object.values(dmgTrack).reduce((a,b)=>a+b,0);
 box.hidden=total<=0;
 if(total<=0)return;
 setText(totEl,'总伤害 '+Math.round(total).toLocaleString('zh-CN'));
 const sorted=DMG_BUCKETS.map(k=>({...k,v:Math.round(dmgTrack[k.id]||0)})).filter(x=>x.v>0).sort((a,b)=>b.v-a.v);
 rows.innerHTML=sorted.map(x=>{
  const pct=Math.max(4,Math.round(x.v/total*100));
  return '<li style="--dc:'+x.col+';--dp:'+pct+'%"><span>'+x.label+'</span><b>'+x.v.toLocaleString('zh-CN')+' ('+Math.round(x.v/total*100)+'%)</b></li>';
 }).join('');
}
function awardCrystals(win){
 const el=$('crystalReward');if(!el)return;
 if(trainingMode||trial||crystalsAwarded){el.hidden=true;return}
 crystalsAwarded=true;
 const base=Math.round((kills*.8+(runStats.elitesSlain||0)*6+runStats.bossesSlain.size*18+(runStats.perfectDodges||0)+(win?25:5)+(bossRush&&win?45:0)+(dailyRun&&win?80:0))*heatMult());
 const mult=1+forgeLv('greedUp')*.20;
 const gain=Math.max(4,Math.round(base*mult));
 crystals+=gain;saveMeta();
 el.hidden=false;
 setText(el,'🏅 称号「'+computeBuildTitle()+'」 · 💎 本局萃取 +'+gain+' 霜鲸晶核（库存 '+Math.floor(crystals)+'）');
}

/* 🔥 Crimson Pyre Persistent Burn Zones */
let pyreZones=[];
function spawnPyre(x,y,ttl=2.6,r=34,dmg=1.6){
 pyreZones.push({x,y,r,t:ttl,tick:.25,kind:'pyre',dmg});
 if(pyreZones.length>6)pyreZones.shift();
}
function drawFireAura(){
 const a=Math.min(1,p.fireAuraT/.55),rad=42,py=p.y-bridgeHeight(p.x,p.y);
 cx.save();cx.globalAlpha=.86*a;cx.translate(p.x,py-4);
 // Layered glowing amber-gold flame ring matching cover art
 cx.strokeStyle='#ff7b29';cx.lineWidth=3.2;
 cx.beginPath();cx.ellipse(0,0,rad,rad*.66,0,0,TA);cx.stroke();
 cx.strokeStyle='#ffde7a';cx.lineWidth=1.4;
 cx.beginPath();cx.ellipse(0,0,rad-2.5,(rad-2.5)*.66,0,0,TA);cx.stroke();
 for(let i=0;i<10;i++){
  const ang=t*3.8+i*TA/10,fx=Math.cos(ang)*rad,fy=Math.sin(ang)*rad*.66;
  const fh=5+Math.sin(t*14+i*1.7)*3;
  O('#ff6d1f',fx-3,fy+1,fx,fy-fh,fx+3,fy+1,fx,fy+2);
  R(fx-1,fy-fh*.55,2,2,'#fff3b0');
 }
 cx.restore();
}
function drawSonicBlast(q){
 const z=1-q.t/q.max;
 cx.save();cx.translate(q.x,q.y);cx.rotate(q.a);cx.globalAlpha=Math.min(1,q.t/q.max*1.6);
 for(let i=0;i<4;i++){
  const u=bound(z*1.25-i*.14,0,1);if(u<=0)continue;
  const dist0=10+u*q.len,ry=9+u*28,rx=ry*.38;
  cx.strokeStyle=i%2?'#e2ffff':'#66e8ff';cx.lineWidth=Math.max(1,2.6-u*1.3);
  cx.beginPath();cx.ellipse(dist0,0,rx,ry,0,0,TA);cx.stroke();
 }
 cx.strokeStyle='#c4ffff88';cx.lineWidth=2.5*(1-z*.6);
 cx.beginPath();cx.moveTo(0,0);cx.lineTo(14+z*q.len,0);cx.stroke();
 cx.restore();
}
function drawFrostDrop(q){
 const z=1-q.t/q.max;
 cx.save();cx.globalAlpha=Math.min(1,q.t/q.max*1.8);
 const topY=q.y-58*(1-z*.45),botY=q.y;
 L(q.x,topY,q.x,botY,'#7ce0ff',4.2);
 L(q.x,topY+4,q.x,botY,'#ffffff',1.8);
 P('#c2f6ff',q.x,botY+2,q.x-5,botY-12,q.x,botY-26,q.x+5,botY-12);
 star(q.x,botY-2,'#ffffff',3);
 cx.restore();
}
function spawnArcResidue(x,y){
 pyreZones.push({x,y,r:28,t:1.65,tick:.20,kind:'arc'});
 if(pyreZones.length>5)pyreZones.shift();
}
function tickPyreZones(dt){
 for(const m of foes)if(m.pyreCd>0)m.pyreCd=Math.max(0,m.pyreCd-dt);
 for(const q of pyreZones){
  q.t-=dt;q.tick-=dt;
  if(q.tick<=0){
   q.tick=q.kind==='arc'?.35:.50;
   for(const m of foes)if(m.hp>0&&domainEngaged(m)&&dist(m,q)<=q.r&&!(m.pyreCd>0)){m.pyreCd=q.kind==='arc'?.30:.42;hurt(m,q.kind==='arc'?1.4:(q.dmg??1.6),q.kind==='arc'?'arc':'page');if(m.hp>0&&q.kind!=='arc')m.slow=Math.max(m.slow||0,.55)}
  }
 }
 pyreZones=pyreZones.filter(q=>q.t>0);
}
function drawPyreZones(){
 for(const q of pyreZones){
  cx.save();cx.globalAlpha=Math.min(1,q.t)*.65;
  const isArc=q.kind==='arc';
  circleCue(q.x,q.y,q.r,-1,isArc?'#7ef4ff':'#ff9f66',isArc?'#48c8ff24':'#ff643828',true);
  for(let i=0;i<5;i++){const a=i*TA/5+clock*(isArc?6:3);star(q.x+Math.cos(a)*q.r*.55,q.y+Math.sin(a)*q.r*.38,isArc?'#d8ffff':'#ffd885',1.5)}
  cx.restore();
 }
}

/* 🚨 Mid-Wave Tactical Side Events (Smuggler Clam / Signal Beacon / Bounty Hunt) */
let waveEvent=null,waveEventSpawned=false,doubleScoreT=0;
function spawnWaveEvent(){
 waveEventSpawned=true;
 const pick=(w+pressure+Math.floor(rr()*3))%3;
 if(pick===0){
  // Smuggler Clam dashing across the harbor deck
  const fromLeft=p.x>474,sx=fromLeft?130:820,sy=295+(rr()-.5)*110;
  waveEvent={kind:'smuggler',title:'🐚 拦截逃逸金贝',x:sx,y:sy,vx:fromLeft?46:-46,hp:14+w*4+pressure*4,max:14+w*4+pressure*4,t:16,maxT:16,hit:0};
  note('🚨 突发支线：逃逸金贝现身！16 秒内截停赢取战地改件！',2.6);
 }else if(pick===1){
  // Signal Beacon capture circle (rotates across West Pump, East Drydock & Outer Pier!)
  const spots=[[315,295,'西泵站'],[635,295,'西泵站'],[1078,124,'沉鲸船坞'],[1066,496,'沉鲸船坞'],[1392,130,'外港防波堤'],[1388,468,'外港防波堤']].filter(([x,y])=>!isBlock(x,y,14)&&!depthHit(x,y,14));
  const pickSpot=spots[(w+pressure+Math.floor(rr()*spots.length))%spots.length]||[474,300,'西泵站'];
  const [bx,by,zName]=pickSpot;
  waveEvent={kind:'beacon',title:'📡 抢修失压信号塔（'+zName+'）',x:bx,y:by,r:44,prog:0,need:4.5,t:24,maxT:24};
  note('🚨 突发支线：'+zName+'信号塔失压！24 秒内前往抢修（可走港轨穿梭）！',2.8);
 }else{
  // Bounty Hunt on an alive non-boss mob
  const cand=foes.filter(m=>m.hp>0&&!m.boss&&domainEngaged(m)).sort((a,b)=>(b.elite?1:0)-(a.elite?1:0))[0];
  if(!cand){waveEventSpawned=false;return}
  if(!cand.elite){cand.elite='frenzy';cand.max=Math.round(cand.max*1.5);cand.hp=cand.max}
  waveEvent={kind:'bounty',title:'🎯 高危悬赏目标',targetId:cand.id,t:15,maxT:15};
  note('🚨 突发支线：15 秒内斩杀金色悬赏目标，赢回血+双倍得分！',2.6);
 }
 Sound.cue('alert');
}
function hitSmuggler(dmg){
 if(!waveEvent||waveEvent.kind!=='smuggler'||waveEvent.hp<=0)return;
 waveEvent.hp-=dmg;waveEvent.hit=.14;
 popNum(waveEvent.x,waveEvent.y-16,String(Math.round(dmg)),'#ffe680',false);
 puff(waveEvent.x,waveEvent.y-6,'#ffd875',4);
 if(waveEvent.hp<=0)completeWaveEvent();
}
function completeWaveEvent(){
 const ev=waveEvent;if(!ev)return;
 waveEvent=null;Sound.cue('won');addShake(3.8,.22);
 if(ev.kind==='smuggler'){
  score+=1500;crystals+=18;saveMeta();
  ring(ev.x,ev.y,'#ffd76a',56,.46);puff(ev.x,ev.y-6,'#fff0a6',20);
  drops.push({x:ev.x-12,y:ev.y,type:'hp',t:24},{x:ev.x+12,y:ev.y,type:'cell',t:24},{x:ev.x,y:ev.y+10,type:'cell',t:24});
  popNum(ev.x,ev.y-24,'🐚 截停成功! +改件','#ffe88c',true);
  setTimeout(()=>{if(mode==='play'&&p.hp>0)openModDraft(()=>{mode='play';document.body.dataset.mode=mode},'🐚 战地缴获 · 改件三选一')},420);
 }else if(ev.kind==='beacon'){
  score+=1200;crystals+=15;saveMeta();
  p.shield=Math.min(playerMaxHp(),(p.shield||0)+25);
  ring(ev.x,ev.y,'#88ffbe',190,.58);
  popNum(ev.x,ev.y-26,'📡 信号修复! 全场震荡','#88ffbe',true);
  for(const m of foes)if(m.hp>0&&!m.boss&&domainEngaged(m)){hurt(m,12,'facility');if(m.hp>0)m.freeze=Math.max(m.freeze||0,1.6)}
 }else if(ev.kind==='bounty'){
  score+=1000;crystals+=12;saveMeta();
  p.hp=Math.min(playerMaxHp(),p.hp+25);doubleScoreT=10;
  popNum(p.x,p.y-28,'🎯 悬赏达成! +25HP & ×2分','#ffd76a',true);
  ring(p.x,p.y,'#ffd76a',44,.42);
 }
}
function tickWaveEvent(dt){
 if(areaScene||trial||bossRush||trainingMode)return;
 if(!waveEvent&&!waveEventSpawned&&sp>=4&&foes.some(m=>m.hp>0&&!m.boss))spawnWaveEvent();
 if(!waveEvent)return;
 waveEvent.t-=dt;
 if(waveEvent.kind==='smuggler'){
  if(waveEvent.hit>0)waveEvent.hit-=dt;
  waveEvent.x+=waveEvent.vx*dt;waveEvent.y+=Math.sin(t*3.2)*18*dt;
  if(waveEvent.x<X0+28||waveEvent.x>EAST_EDGE-28)waveEvent.vx=-waveEvent.vx;
  if(rr()<.28)particles.push({x:waveEvent.x,y:waveEvent.y-5,color:'#ffe48c',vx:0,vy:-10,t:.25});
 }else if(waveEvent.kind==='beacon'){
  if(dist(p,waveEvent)<=waveEvent.r){
   waveEvent.prog+=dt;
   if(waveEvent.prog>=waveEvent.need){completeWaveEvent();return}
  }
 }else if(waveEvent.kind==='bounty'){
  if(!foes.some(m=>m.id===waveEvent.targetId&&m.hp>0)){completeWaveEvent();return}
 }
 if(waveEvent&&waveEvent.t<=0){note('支线事件超时结束',1.1);waveEvent=null}
}
function drawWaveEvent(T){
 if(!waveEvent)return;
 if(waveEvent.kind==='smuggler'){
  const x=waveEvent.x|0,y=waveEvent.y|0;
  E(x,y+2,11,4,'#142430');
  E(x,y-6,11,8,waveEvent.hit>0?'#ffffff':'#e8b84b');
  E(x-2,y-8,6,4,'#fff2a6');R(x-5,y-6,10,2,'#5e3e1c');star(x,y-14,'#fff4b8',3);
  cx.fillStyle='#101d28d8';cx.fillRect(x-12,y-20,24,4);
  cx.fillStyle='#ffd76a';cx.fillRect(x-11,y-19,Math.max(1,Math.round(22*waveEvent.hp/waveEvent.max)),2);
 }else if(waveEvent.kind==='beacon'){
  const frac=bound(waveEvent.prog/waveEvent.need,0,1);
  circleCue(waveEvent.x,waveEvent.y,waveEvent.r,frac,'#88ffbe','#52e8a024',false);
  star(waveEvent.x,waveEvent.y-6,'#b8ffda',3);
 }else if(waveEvent.kind==='bounty'){
  const m=foes.find(o=>o.id===waveEvent.targetId&&o.hp>0);if(!m)return;
  cx.save();cx.strokeStyle='#ffd76a';cx.lineWidth=1.5;
  cx.beginPath();cx.arc(m.x,m.y-10,16+Math.sin(T*8)*2,0,TA);cx.stroke();
  cx.globalAlpha=.18;cx.fillStyle='#ffd76a';cx.fillRect(m.x-4,m.y-95,8,85);cx.restore();
 }
}
function drawWaveEventHud(){
 if(!waveEvent)return;
 const txt=waveEvent.title+' · '+Math.ceil(waveEvent.t)+'s'+(waveEvent.kind==='beacon'?' ('+Math.round(waveEvent.prog/waveEvent.need*100)+'%)':'');
 cx.save();cx.font='800 9px system-ui,"Microsoft YaHei",sans-serif';cx.textAlign='center';cx.textBaseline='middle';
 const tw=cx.measureText(txt).width+18,x0=viewW/2,y0=28;
 cx.fillStyle='#241b0de8';cx.fillRect(x0-tw/2,y0-8,tw,16);
 cx.strokeStyle='#ffd76a';cx.lineWidth=1;cx.strokeRect(x0-tw/2+.5,y0-7.5,tw-1,15);
 cx.fillStyle='#ffe89c';cx.fillText(txt,x0,y0+1);cx.restore();
}

/* 📅 Daily Seeded Challenge (每日险潮) */
let dailyRun=null;
const DAILY_RULES=[
 {rule:'canister',short:'爆破狂欢',name:'稳压罐爆破狂欢',mod:'floodBoost',desc:'全图额外多刷 4 个红罐，起手赠送「高压涡轮」！'},
 {rule:'allElite',short:'全员精英',name:'深海全员精英潮',mod:'pierce',desc:'海量精英词缀异变出没，起手赠送「穿甲弹芯」！'},
 {rule:'haste',short:'极速超频',name:'极速超频冷却日',mod:'skillAmp',desc:'闪避与专技冷却大幅缩短，起手赠送「专技增压」！'},
 {rule:'stormCrit',short:'雷暴暴击',name:'雷暴双倍暴击日',mod:'overclock',desc:'全攻击暴击率 +20%，起手赠送「高能电容」！'},
 {rule:'ricochet',short:'跳弹狂潮',name:'霓虹跳弹弹幕日',mod:'ricochet',desc:'全子弹额外 +2 弹墙反射，起手赠送「折光跳弹」！'},
 {rule:'shield',short:'铁壁护盾',name:'铁壁电容护盾日',mod:'shieldCap',desc:'每潮开局自带 +35 额外护盾，起手赠送「护盾电容器」！'}
];
function getTodayDailyInfo(){
 const d=new Date(Date.now()+8*3600000),y=d.getUTCFullYear(),m=d.getUTCMonth()+1,day=d.getUTCDate();
 const key=y+'-'+String(m).padStart(2,'0')+'-'+String(day).padStart(2,'0');
 const seed=y*10000+m*100+day;
 const ruleObj=DAILY_RULES[seed%DAILY_RULES.length];
 return {key,seed,ruleObj};
}
function recordDailyAttempt(sc,win){
 const info=getTodayDailyInfo();
 const prev=dailyArchive[info.key]||{best:0,won:false};
 dailyArchive[info.key]={won:!!(prev.won||win),best:Math.max(prev.best||0,sc||0)};
 try{localStorage.setItem(DAILY_KEY,JSON.stringify(dailyArchive))}catch{}
 refreshMetaUi();
}
function markDailyWin(sc){recordDailyAttempt(sc,true)}
function startDailyRun(){
 const info=getTodayDailyInfo();
 chooseDifficulty('hard');
 clearPlay();
 rnd=info.seed;
 dailyRun={key:info.key,rule:info.ruleObj.rule,name:info.ruleObj.name,desc:info.ruleObj.desc};
 runMods[info.ruleObj.mod]=1;
 mode='play';document.body.dataset.mode=mode;$('over').hidden=true;$('nextRun').hidden=true;
 size();beginWave();domainSpawnAll();
 note('📅 每日险潮：'+info.ruleObj.name+' — '+info.ruleObj.desc,3.2);
}

/* 🎯 Free Training Dock (港区靶场) */
let trainingMode=false,trainDpsPeak=0;
function startTrainingDock(){
 clearPlay();
 trainingMode=true;trainDpsPeak=0;
 unlock=3;ammo=[Infinity,99,99,99,Infinity,Infinity,9];chargeStock=maxChargeCap();
 mode='play';document.body.dataset.mode=mode;$('over').hidden=true;$('nextRun').hidden=true;$('shareBtn').hidden=true;
 $('trainBar').hidden=false;
 size();initFacilities();initShuttles();spawnBreakCovers();spawnCanisters();spawnCrates();spawnShrine(true);
 spawnTrainFoe('dummy');
 note('🎯 港区靶场已开启：自由试枪、试装改件与测试极限闪避！',2.4);
}
function spawnTrainFoe(kind){
 if(!trainingMode)return;
 const sx=bound(p.x+110,X0+40,EAST_EDGE-40),sy=bound(p.y+(rr()-.5)*45,Y0+60,PORT_Y1-60);
 if(kind==='dummy'){
  foes.push({k:1,x:sx,y:sy,hp:120,max:120,v:0,anim:0,dir:4,hit:0,freeze:0,at:0,stage:0,cool:999,time:0,lx:0,ly:0,dead:0,r:10,id:na++,boss:false,bossKind:'',round:0,slow:0,cohort:0,cohortIndex:0,sentinel:false,elite:'',eshield:30,eshieldMax:30});
  ring(sx,sy,'#88ffbe',24,.32);note('已召唤耐打训练木桩（含 30 护盾）',1.1);
 }else if(kind==='new'){
  const pool=[9,10,11],k=pool[Math.floor(rr()*pool.length)];
  enterSpawn({j:k,boss:false,bossKind:'',rad:NEW_MOBS[k].r,x:sx,y:sy});
  note('已召唤新异变：'+NEW_MOBS[k].name,1.1);
 }else if(kind==='elite'){
  const k=[4,5,6,7,8,9,10][Math.floor(rr()*7)];
  const efKey=ELITE_KEYS[Math.floor(rr()*ELITE_KEYS.length)],ef=ELITE_AFFIXES[efKey];
  const hp=Math.round((NEW_MOBS[k].hp+3)*ef.hp),sh=ef.shield?Math.round(hp*ef.shield):0;
  foes.push({k,x:sx,y:sy,hp,max:hp,v:NEW_MOBS[k].speed*ef.spd,anim:0,dir:4,hit:0,freeze:0,at:0,stage:0,cool:.6,time:0,lx:0,ly:0,dead:0,r:NEW_MOBS[k].r,id:na++,boss:false,bossKind:'',round:0,slow:0,cohort:0,cohortIndex:0,sentinel:false,elite:efKey,eshield:sh,eshieldMax:sh});
  ring(sx,sy,ef.col,26,.36);note('已召唤精英：'+ef.tag+' '+NEW_MOBS[k].name,1.2);
 }else if(kind==='crab'){
  enterSpawn({j:BOSS_CARDS.crab.id,boss:true,bossKind:'crab',rad:16,x:sx+35,y:sy});
 }
}
function tickTrainingDock(dt){
 ammo[1]=99;ammo[2]=99;ammo[3]=99;ammo[6]=9;chargeStock=maxChargeCap();
 const nowT=clock;
 dmgLog=dmgLog.filter(x=>nowT-x.t<=3);
 const dps=Math.round(dmgLog.reduce((a,b)=>a+b.amt,0)/3);
 trainDpsPeak=Math.max(trainDpsPeak,dps);
 if($('trainDps'))setText($('trainDps'),'DPS '+dps+' · 峰值 '+trainDpsPeak);
}

/* ================= frostwhale-v5: Dynamic Additive Pixel Lighting, Water Shimmer/Foam/Gulls, Shell Casings, Hit Sparks & Build Titles ================= */
let casings=[];
function spawnCasing(x,y,ang,k){
 if(worksQuiet.matches||casings.length>32)return;
 const side=ang+PI*.5+(rr()-.5)*.7;
 const col=k===0?projColor[hero]:k===1?'#ffd885':k===2?'#9ef8ff':'#e4b8ff';
 casings.push({x,y,z:7,vx:Math.cos(side)*(22+rr()*24),vy:Math.sin(side)*(14+rr()*18),vz:38+rr()*26,col,t:1.4,bounced:false});
}
function tickCasings(dt){
 for(const c of casings){
  c.t-=dt;
  c.x+=c.vx*dt;c.y+=c.vy*dt;
  c.vz-=190*dt;c.z+=c.vz*dt;
  if(c.z<=0){
   c.z=0;
   if(!c.bounced){c.bounced=true;c.vz=Math.abs(c.vz)*.42;c.vx*=.55;c.vy*=.55}
   else{c.vx*=.82;c.vy*=.82;c.vz=0}
  }
 }
 casings=casings.filter(c=>c.t>0);
}
function drawCasings(){
 if(!casings.length)return;
 cx.save();
 for(const c of casings){
  if(c.x<camera.x-10||c.x>camera.x+viewW+10||c.y<camera.y-10||c.y>camera.y+viewH+10)continue;
  cx.globalAlpha=Math.min(1,c.t*2.5);
  R(c.x,c.y,2,1,'#10202b');
  R(c.x,c.y-c.z,2,1,c.col);
 }
 cx.restore();
}
function spawnHitSparks(x,y,vx,vy,col,n=4){
 if(worksQuiet.matches)return;
 const base=Math.atan2(vy,vx);
 for(let i=0;i<n;i++){
  const a=base+(rr()-.5)*1.3,sp=35+rr()*55;
  particles.push({x,y,color:i===0?'#ffffff':col,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:.12+rr()*.14});
 }
}
function drawWaterPolish(T){
 if(worksQuiet.matches)return;
 cx.save();
 // Bridge pillar white pixel foam + sparkling water highlights
 for(const ch of channels){
  if(ch.y+54<camera.y||ch.y-6>camera.y+viewH)continue;
  for(const bx of ch.bridges){
   if(bx+56<camera.x||bx-6>camera.x+viewW)continue;
   const foam=Math.sin(T*5+bx)*.5+.5;
   cx.globalAlpha=.32+foam*.22;
   const fx0=ch.dir>0?bx-2:bx+51;
   R(fx0,ch.y+6,2,36,'#c8f5f0');
   R(fx0+(ch.dir>0?-3:3),ch.y+12+Math.round(foam*4),2,22,'#82cbd4');
  }
  // Sparkling sun/lamp glints on moving water
  for(let i=0;i<14;i++){
   const gx=36+((i*79+Math.floor(T*9*(ch.dir>0?1:-1)))%(EAST_EDGE-60)+(EAST_EDGE-60))%(EAST_EDGE-60);
   const gy=ch.y+6+(i*13)%34;
   if(gx<camera.x||gx>camera.x+viewW||bridged(gx,ch))continue;
   const twinkle=Math.sin(T*6+i*2.1);
   if(twinkle>.55){cx.globalAlpha=.55;R(gx,gy,2,1,'#e8ffff')}
  }
 }
 // Storm raindrop concentric ripples on waterways
 if(waveWeather==='storm'||pressure>=2){
  for(let i=0;i<8;i++){
   const phase=(T*1.6+i*.37)%1;
   const rx=camera.x+((i*113+Math.floor(T*1.6+i*.37)*71)%Math.max(40,viewW));
   const ry=camera.y+((i*89+Math.floor(T*1.6+i*.37)*53)%Math.max(40,viewH));
   if(!baseTide(rx,ry)||bridgeAt(rx,ry))continue;
   cx.globalAlpha=(1-phase)*.45;cx.strokeStyle='#bfefff';cx.lineWidth=.8;
   cx.beginPath();cx.ellipse(rx,ry,1+phase*7,1+phase*4,0,0,TA);cx.stroke();
  }
 }
 // Gliding coastal gulls far above the outer harbor pier
 for(let i=0;i<3;i++){
  const gx=960+((T*24+i*210)%640),gy=70+i*140+Math.sin(T*1.4+i)*18;
  if(gx<camera.x-16||gx>camera.x+viewW+16||gy<camera.y-16||gy>camera.y+viewH+16)continue;
  const flap=Math.round(Math.sin(T*5+i*2)*2);
  cx.globalAlpha=.36;
  L(gx-5,gy+flap,gx,gy,'#e2f2ee',1);L(gx,gy,gx+5,gy+flap,'#e2f2ee',1);
 }
 // Slow sweeping lighthouse & pump-station searchlight cones across main harbor
 cx.globalCompositeOperation='lighter';
 for(const [lx,ly,baseA,span,col] of [[84,116,.55,.32,'rgba(148,238,236,0.085)'],[918,118,2.45,.28,'rgba(255,214,140,0.08)'],[1425,135,2.25,.34,'rgba(218,158,255,0.09)']]){
  if(lx<camera.x-220||lx>camera.x+viewW+220||ly<camera.y-220||ly>camera.y+viewH+220)continue;
  const a=baseA+Math.sin(T*.48+lx*.01)*span,gx=lx+Math.cos(a)*210,gy=ly+Math.sin(a)*165;
  const grd=cx.createLinearGradient(lx,ly,gx,gy);
  grd.addColorStop(0,col);grd.addColorStop(1,'rgba(0,0,0,0)');
  cx.fillStyle=grd;
  cx.beginPath();cx.moveTo(lx,ly);cx.lineTo(gx-32,gy+22);cx.lineTo(gx+32,gy-22);cx.closePath();cx.fill();
 }
 cx.globalCompositeOperation='source-over';
 // East Drydock warm amber welding sparks (distinct warm-rust industrial identity)
 for(const [wx,wy] of [[978,108],[1156,144],[1012,482],[1182,456]]){
  if(wx<camera.x-20||wx>camera.x+viewW+20||wy<camera.y-20||wy>camera.y+viewH+20)continue;
  const spark=(T*5.5+wx)%3.2;
  if(spark<.45){
   cx.globalAlpha=.85;star(wx,wy,'#ffe69c',2);
   for(let k=0;k<3;k++){const sa=k*2.1+spark*8;R(wx+Math.cos(sa)*spark*18,wy+Math.sin(sa)*spark*14+spark*9,2,1,'#ff9a52')}
  }
 }
 // Outer Pier eastern crashing sea surf foam (deep-sea open pier atmosphere)
 if(camera.x+viewW>=OUTER_EDGE+160){
  for(let y=66;y<535;y+=44){
   const surge=Math.sin(T*3.1+y*.06)*.5+.5;
   cx.globalAlpha=.28+surge*.34;
   R(1568-Math.round(surge*12),y,10+Math.round(surge*8),3,'#d2f4ff');
   R(1576-Math.round(surge*8),y+5,7,2,'#9ce0f5');
  }
 }
 cx.restore();
}
function drawDynamicLighting(T){
 if(worksQuiet.matches)return;
 cx.save();
 cx.globalCompositeOperation='lighter';
 function glow(x,y,r,col,a){
  if(x+r<camera.x||x-r>camera.x+viewW||y+r<camera.y||y-r>camera.y+viewH)return;
  const g=cx.createRadialGradient(x,y,1,x,y,r);
  g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');
  cx.globalAlpha=a;cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r,0,TA);cx.fill();
 }
 // Soft hero lantern halo
 if(p&&p.hp>0&&mode==='play'){
  const py=p.y-bridgeHeight(p.x,p.y)-8;
  glow(p.x,py,38+(overdriveTier()*6),projColor[hero],.15+(overdriveTier()*.03));
  if(p.pdCrit>0)glow(p.x,py,32,'#ffe480',.22);
 }
 // Interactive harbor facilities warm/electric light pools
 for(const fac of facilities){
  if(fac.cd<=0)glow(fac.x,fac.y-14,34+Math.sin(T*4+fac.x)*4,fac.col,.17);
 }
 // Active crimson pyre firelight
 for(const q of pyreZones)glow(q.x,q.y,q.r+10,'#ff8c48',.16);
 // Canister pulse blink (fire crimson / cryo cyan)
 for(const c of canisters)if(c.hp>0)glow(c.x,c.y-8,20,c.kind==='cryo'?'#7ef4ff':'#ff5a42',c.hp===1?.22:.11);
 // Harbor floating buoys beacon glow
 if(!areaScene)for(const [bx,by] of HARBOR_BUOYS)if(Math.sin(T*3.5+bx)>0)glow(bx,by-8,18,'#ff6b52',.18);
 // Crimson abyssal shrine ambient glow
 if(shrine&&!shrine.used)glow(shrine.x,shrine.y-14,34+Math.sin(T*5)*5,'#ff4a68',.20);
 // Boss enraged aura light
 for(const m of foes){
  if(m.hp<=0||!domainEngaged(m))continue;
  if(m.boss&&m.hp/m.max<=.48)glow(m.x,m.y-14,56,'#ff5268',.18+.06*Math.sin(T*7));
  else if(m.elite)glow(m.x,m.y-10,22,ELITE_AFFIXES[m.elite].col,.12);
 }
 // Bright explosions & special rings
 for(const q of fx){
  if(['folio','ice','sonic','pressureBurst'].includes(q.type)){
   glow(q.x,q.y,Math.min(72,(q.r||42)+12),q.col||'#ffe496',.20*bound(q.t/q.max,0,1));
  }
 }
 cx.restore();
}
function computeBuildTitle(){
 if(synergiesActive.size>=2)return '双超武主宰';
 if(synergiesActive.size>=1)return '超武觉醒者';
 if((runStats.perfectDodges||0)>=6)return '霓虹擦弹宗师';
 if(maxChain>=35)return 'SSS 逆潮传说';
 if((dmgTrack.blast||0)>(dmgTrack.primary||0)&&(dmgTrack.blast||0)>20)return '高压爆破专家';
 if(gateKills>=8)return '潮闸掌控者';
 if((runStats.elitesSlain||0)>=5)return '深海精英猎手';
 if(bossRush&&mode==='won')return '五王速通巡检官';
 if(dailyRun&&mode==='won')return '每日险潮先锋';
 return heroes[hero][0]+' · 港区守护者';
}

/* ================= frostwhale-v6: Hero Ultimate Super Gauge, Boss Kill Slow-Mo, Multi-Kill Callouts & Synergy Codex ================= */
let ultCharge=0,bossSlowT=0,bossFlash=0,recentKills=[],multiKillCd=0,codexReturnTo='forge';
let ultBanner={t:0,max:1.8,title:'',sub:'',col:'#ffe48c'};
const HERO_ULTS=[
 {name:'🌊 霜鲸鸣海啸',col:'#7ef8ec',desc:'释放双层 155px 翡翠声浪海啸清弹护盾，并沿瞄准方向连轰超频声波主炮！'},
 {name:'❄️ 绝对零度域',col:'#a8e8ff',desc:'冰封视野内全体敌人（首领短冻），天降 10 道极霜晶枪贯穿轰炸！'},
 {name:'✨ 幻影千星斩',col:'#e6a8ff',desc:'获得 2.2 秒无敌幻影态，留下星矢分身并齐射 16 道追踪紫金星芒箭！'},
 {name:'🔥 烬典天启录',col:'#ffad6b',desc:'周身燃起 4.8 秒超频烈焰护环，并召唤 5 座黄金炽页法阵连环轰爆火海！'}
];
function addUltCharge(amt){
 if(mode!=='play'||!p||p.hp<=0||amt<=0)return;
 const prev=ultCharge;
 ultCharge=Math.min(100,ultCharge+amt);
 if(prev<100&&ultCharge>=100){
  Sound.cue('synergy');
  ring(p.x,p.y,'#ffe48c',40,.42);
  popNum(p.x,p.y-30,'⚡ 超限就绪! (X)','#ffe894',true);
 }
}
function castUltimate(){
 if(mode!=='play'||!p||p.hp<=0)return;
 if(ultCharge<100){note('逆潮超限充能 '+Math.floor(ultCharge)+'%',.8);return}
 ultCharge=0;
 const u=HERO_ULTS[hero];
 runStats.ultsUsed=(runStats.ultsUsed||0)+1;
 if(runStats.ultsUsed>=2)unlockExtraMerit('ultMaster');
 inv=Math.max(inv,hero===2?2.2:1.2);
 Sound.cue('ult');haptic([20,30,45]);addHitstop(.048);addShake(6.0,.36);bossFlash=.26;
 ultBanner={t:1.75,max:1.75,title:'⚡ 逆潮超限 · '+u.name,sub:heroes[hero][0].toUpperCase()+' // OVERLIMIT',col:u.col};
 if(hero===0){
  // Whale Tsunami: dual 155px bullet-clearing sonic waves + shield + forward mega sonic cannon!
  p.shield=Math.min(playerMaxHp(),(p.shield||0)+18);
  ring(p.x,p.y,'#7ef8ec',155,.65,'sonic');ring(p.x,p.y,'#ffffff',105,.48,'sonic');
  const da=Math.atan2(aim.y,aim.x);
  fx.push({type:'sonicBlast',x:p.x+Math.cos(da)*12,y:p.y-10+Math.sin(da)*12,a:da,len:185,t:.58,max:.58});
  for(const s of shots)if(s.k===9&&dist(s,p)<=165)s.t=0;
  for(const m of foes){
   if(m.hp<=0||!domainEngaged(m)||dist(m,p)>165)continue;
   hurt(m,m.boss?24:16,'ult');
   if(m.hp>0){pushEnemy(m,m.x-p.x,m.y-p.y,m.boss?12:48);m.freeze=Math.max(m.freeze||0,m.boss?.45:1.2)}
  }
 }else if(hero===1){
  // Absolute Zero: freeze all visible foes + 10 falling crystalline frost lances!
  ring(p.x,p.y,'#a8e8ff',170,.62,'ice');
  const targets=foes.filter(m=>m.hp>0&&domainEngaged(m)&&dist(m,p)<=240);
  for(const m of targets)m.freeze=Math.max(m.freeze||0,m.boss?1.2:3.5);
  for(let i=0;i<10;i++){
   setTimeout(()=>{
    if(mode!=='play'||!p||p.hp<=0)return;
    const live=foes.filter(m=>m.hp>0&&domainEngaged(m)&&dist(m,p)<=260);
    const tgt=live[i%Math.max(1,live.length)];
    const tx=tgt?tgt.x:p.x+Math.cos(i*TA/10)*85,ty=tgt?tgt.y:p.y+Math.sin(i*TA/10)*85;
    fx.push({type:'frostDrop',x:tx,y:ty,t:.34,max:.34});
    ring(tx,ty,'#b8f6ff',32,.34,'ice');puff(tx,ty-8,'#e2ffff',8);
    if(tgt)hurt(tgt,6,'ult');
   },i*75);
  }
 }else if(hero===2){
  // Phantom Thousand-Star Slash: 16 homing violet starlight arrows + active star decoy
  decoy={x:p.x,y:p.y,t:3.8,fireCd:.25,pose:{...poseNow()}};
  ring(p.x,p.y,'#e6a8ff',90,.48,'after');
  for(let i=0;i<16;i++){
   const tgt=foes.filter(m=>m.hp>0&&domainEngaged(m)).sort((a,b)=>dist(a,p)-dist(b,p))[i%Math.max(1,foes.length)];
   const a=tgt?Math.atan2(tgt.y-p.y,tgt.x-p.x)+(rr()-.5)*.42:i*TA/16;
   shots.push({x:p.x,y:p.y,ox:p.x,oy:p.y,born:t,hx:0,hy:-10,vx:Math.cos(a)*355,vy:Math.sin(a)*355,t:1.05,k:0,id:2,power:4.5,returnable:false,homing:7.2,bounces:2,extraPierce:2,col:'#f0b8ff',volley:p.shotTick,seen:new Set(),intent:''});
  }
 }else{
  // Crimson Apocalypse: 4.8s supercharged golden fire ring + 5 golden fiery seals + burning pyres
  p.fireAuraT=Math.max(p.fireAuraT||0,4.8);p.fireAuraTick=0;p.fireAuraWard=0;
  ring(p.x,p.y,'#ffad5c',56,.52,'folio');
  const targets=foes.filter(m=>m.hp>0&&domainEngaged(m)&&dist(m,p)<=220);
  for(let i=0;i<5;i++){
   const tgt=targets[i%Math.max(1,targets.length)];
   const gx=tgt?tgt.x:p.x+Math.cos(i*TA/5)*72,gy=tgt?tgt.y:p.y+Math.sin(i*TA/5)*58;
   setTimeout(()=>{
    if(mode!=='play')return;
    ring(gx,gy,'#ffad6b',56,.48,'folio');puff(gx,gy-8,'#ffe699',14);addShake(3.2,.16);Sound.cue('flaskPop');
    spawnPyre(gx,gy);
    for(const m of foes)if(m.hp>0&&domainEngaged(m)&&dist(m,{x:gx,y:gy})<=58)hurt(m,9,'ult');
   },i*120);
  }
 }
}
function triggerBossVanquish(m){
 bossSlowT=.55;bossFlash=.38;addShake(6.5,.42);Sound.cue('bossDown');
 ultBanner={t:2.1,max:2.1,title:'✦ 镇压成功 · '+bossInfo(m).name,sub:'BOSS VANQUISHED',col:'#ffd76a'};
}
function drawUltBanner(){
 if(!ultBanner||ultBanner.t<=0)return;
 const a=Math.min(1,ultBanner.t/.4,Math.max(0,(ultBanner.max-ultBanner.t)/.16));
 cx.save();cx.globalAlpha=a;cx.textAlign='center';cx.textBaseline='middle';
 const cx0=viewW/2,y0=viewH*.26;
 cx.font='900 12px system-ui,"Microsoft YaHei",sans-serif';
 const w0=Math.max(168,cx.measureText(ultBanner.title).width+42);
 cx.fillStyle='#101829e6';cx.fillRect(cx0-w0/2,y0-15,w0,30);
 cx.fillStyle=ultBanner.col;cx.fillRect(cx0-w0/2,y0-15,w0,2);cx.fillRect(cx0-w0/2,y0+13,w0,2);
 cx.fillStyle='#fff8e0';cx.fillText(ultBanner.title,cx0,y0-2);
 cx.font='700 7px monospace';cx.fillStyle=ultBanner.col;cx.fillText(ultBanner.sub,cx0,y0+9);
 cx.restore();
}
function openCodex(from='forge'){
 codexReturnTo=from;
 if(from==='mod')$('modSheet').hidden=true;
 else $('forgeSheet').hidden=true;
 renderCodex();
 $('codexSheet').hidden=false;
}
function closeCodex(){
 $('codexSheet').hidden=true;
 if(codexReturnTo==='mod')$('modSheet').hidden=false;
 else $('forgeSheet').hidden=false;
}
function renderCodex(){
 const body=$('codexBody');if(!body)return;
 const u=HERO_ULTS[hero],hMods=HERO_MODS.filter(m=>m.hero===hero);
 const nameOf=id=>{const m=ALL_MODS.find(x=>x.id===id);return m?(m.icon+' '+m.name):id};
 body.innerHTML=
  '<section class="codexSec"><h3>⚡ 当前队员超限大招（充能满按 X 释放）</h3><div class="codexUlt"><strong>'+heroes[hero][0]+' · '+u.name+'</strong><small>'+u.desc+'</small></div></section>'+
  '<section class="codexSec"><h3>★ '+heroes[hero][0]+' 专属核心觉醒（改件三选一出现）</h3><div class="codexList">'+
  hMods.map(m=>{
   const on=modCount(m.id)>0;
   return '<div class="codexCard'+(on?' lit':'')+'"><strong><span>'+m.icon+' '+m.name+'</span><span>'+(on?'✓ 已装':'专属')+'</span></strong><small>'+m.desc+'</small></div>';
  }).join('')+'</div></section>'+
  '<section class="codexSec"><h3>✦ 4 组协同超武合成配方（凑齐两件自动进化）</h3><div class="codexList">'+
  SYNERGIES.map(s=>{
   const lit=synergiesActive.has(s.id),a=modCount(s.pair[0])>0,b=modCount(s.pair[1])>0;
   return '<div class="codexCard'+(lit?' lit':'')+'"><strong><span>'+s.icon+' '+s.name+'</span><span>'+(lit?'✦ 已激活':'未激活')+'</span></strong><div class="codexFormula">'+(a?'✓ ':'')+nameOf(s.pair[0])+' ＋ '+(b?'✓ ':'')+nameOf(s.pair[1])+'</div><small>'+s.desc+'</small></div>';
  }).join('')+'</div></section>';
}

/* ================= frostwhale-v8: Destructible Crates, Wall Scars, Waterway LED Rails, Reflective Puddles, Harbor Buoys & Domain Living Props ================= */
let crates=[],wallScars=[],puddleStepT=0;
const PUDDLES=[[210,124,22,9],[560,126,26,10],[380,315,24,9],[695,465,25,10],[135,455,20,8],[845,325,22,9],[1065,140,22,8],[1390,340,26,10]];
const HARBOR_BUOYS=[[1018,268],[1138,386],[1508,262]];
function addWallScar(x,y){
 if(wallScars.length>24)wallScars.shift();
 wallScars.push({x,y,t:7});
}
function drawWallScars(){
 if(!wallScars.length)return;
 cx.save();
 for(const s of wallScars){
  if(s.x<camera.x-8||s.x>camera.x+viewW+8||s.y<camera.y-8||s.y>camera.y+viewH+8)continue;
  cx.globalAlpha=Math.min(1,s.t/2)*.75;
  R(s.x-1,s.y-1,3,3,'#121d26');R(s.x,s.y,1,1,'#7d969c');
 }
 cx.restore();
}
function spawnCrates(){
 crates=[];
 if(areaScene||trial)return;
 const spots=[[120,255],[375,112],[595,472],[845,115],[1045,495],[1335,165],[255,340],[735,465]];
 let placed=0;
 for(let i=0;i<spots.length&&placed<4;i++){
  const [sx,sy]=spots[(i*3+w+pressure)%spots.length];
  if(isBlock(sx,sy,10)||depthHit(sx,sy,10))continue;
  crates.push({x:sx,y:sy,hp:2,max:2,hit:0});placed++;
 }
}
function hitCrate(cr,dmg=1){
 if(!cr||cr.hp<=0)return;
 cr.hp-=dmg;cr.hit=.14;
 if(cr.hp>0){Sound.cue('cornClick');puff(cr.x,cr.y-6,'#cfa26e',4);return}
 Sound.cue('cornBonk');addShake(1.6,.10);
 for(let i=0;i<9;i++)particles.push({x:cr.x+(rr()-.5)*10,y:cr.y-6,color:i%2?'#c99c68':'#7e583b',vx:(rr()-.5)*65,vy:-20-rr()*35,t:.30+rr()*.22});
 const roll=rr();
 if(roll<.50){
  drops.push({x:cr.x,y:cr.y,type:'cell',t:24});popNum(cr.x,cr.y-14,'📦 弹药箱','#ffe699',false);
 }else if(roll<.85){
  const cg=4+Math.floor(rr()*5);crystals+=cg;saveMeta();popNum(cr.x,cr.y-14,'💎 +'+cg+' 晶核','#7ef2ff',false);
 }else{
  drops.push({x:cr.x,y:cr.y,type:'hp',t:24});popNum(cr.x,cr.y-14,'📦 急救包','#88ffbc',false);
 }
 crates=crates.filter(o=>o.hp>0);
}
function drawCrates(){
 for(const cr of crates){
  if(cr.hp<=0||cr.x<camera.x-16||cr.x>camera.x+viewW+16||cr.y<camera.y-16||cr.y>camera.y+viewH+16)continue;
  const x=cr.x|0,y=cr.y|0,crk=cr.hp===1;
  E(x,y+2,9,3,'#142430');
  R(x-7,y-12,14,13,INK);
  R(x-6,y-11,12,11,cr.hit>0?'#fff3d4':'#8f6544');
  R(x-6,y-11,12,2,'#c4996a');
  // Plank seams & copper corner brackets
  R(x-6,y-7,12,1,'#5e3e28');R(x-6,y-4,12,1,'#5e3e28');
  L(x-5,y-10,x+5,y-1,'#6b4930',1);
  for(const [cx0,cy0] of [[-6,-11],[4,-11],[-6,-2],[4,-2]])R(x+cx0,y+cy0,2,2,'#d8b47c');
  if(crk){L(x-3,y-9,x+2,y-3,'#251916',1);L(x+2,y-8,x-1,y-2,'#ffdf9e',1)}
 }
}
function drawMapLandmarks(T){
 cx.save();
 // 1. Domain-specific living scenery (Sunken Hall glowing water lilies / Cargo Yard neon bunting)
 const inRoot=areaScene?.id==='root'||(p&&domainAt(p.x,p.y)?.id==='root');
 const inCorn=areaScene?.id==='corn'||(p&&domainAt(p.x,p.y)?.id==='corn');
 if(inRoot){
  const dx=areaScene?0:DOMAIN_WORLDS.root.dx,dy=areaScene?0:DOMAIN_WORLDS.root.dy;
  for(const [lx,ly] of [[348,215],[352,372],[724,230],[718,388],[366,298]]){
   const x=lx+dx+Math.sin(T*.9+lx)*2,y=ly+dy+Math.cos(T*.7+ly)*1.5;
   if(x<camera.x-14||x>camera.x+viewW+14||y<camera.y-14||y>camera.y+viewH+14)continue;
   E(x,y,6,3,'#2c685a');E(x+1,y-1,4,2,'#50a884');
   if(!worksQuiet.matches){E(x,y-2,2.5,2,'#d8ffe8');star(x,y-2,'#9ef8d2',1.6)}
  }
  cx.restore();return;
 }
 if(inCorn){
  const dx=areaScene?0:DOMAIN_WORLDS.corn.dx,dy=areaScene?0:DOMAIN_WORLDS.corn.dy;
  const cols=['#ff82b8','#ffd76a','#b88cff','#7ef2ff'];
  for(let row=0;row<2;row++){
   const y0=dy+(row?452:154);
   if(y0<camera.y-20||y0>camera.y+viewH+20)continue;
   L(dx+330,y0,dx+720,y0,'#3a2748',1);
   for(let i=0;i<14;i++){
    const bx=dx+345+i*28,by=y0+Math.round(Math.sin(i*.9)*3);
    if(bx<camera.x-10||bx>camera.x+viewW+10)continue;
    const on=Math.sin(T*5+i+row)>-.2;
    R(bx,by,3,3,on?cols[(i+row)%4]:'#453054');
   }
  }
  cx.restore();return;
 }
 // 2. Reflective wet puddles on harbor deck
 for(const [px,py,rx,ry] of PUDDLES){
  if(px+rx<camera.x||px-rx>camera.x+viewW||py+ry<camera.y||py-ry>camera.y+viewH)continue;
  cx.globalAlpha=.36;E(px,py,rx,ry,'#1f4759');
  cx.globalAlpha=.24;E(px-3,py-1,rx*.55,ry*.4,'#7ecbd4');
  if(!worksQuiet.matches&&Math.sin(T*4+px)>.4){cx.globalAlpha=.5;R(px-4,py-1,3,1,'#d8ffff')}
 }
 // 3. Waterway running warning LED rails (sequential chase animation during Flood Gate warning!)
 for(const ch of channels){
  if(ch.y+58<camera.y||ch.y-10>camera.y+viewH)continue;
  const warn=gstate===1,active=gstate===2;
  const chase=Math.floor(T*(warn?14:4));
  for(let idx=0,lx=42;lx<EAST_EDGE-20;lx+=26,idx++){
   if(lx<camera.x-8||lx>camera.x+viewW+8||bridged(lx,ch))continue;
   const seq=ch.dir>0?((idx-chase)%4+4)%4:((idx+chase)%4+4)%4;
   const lit=active||(warn&&seq===0)||(!warn&&seq===0);
   const col=active?'#8efcff':warn?(seq===0?'#ff8652':'#ffd27a'):'#4a7a7c';
   cx.globalAlpha=lit?.88:.28;
   R(lx,ch.y-4,4,2,col);R(lx,ch.y+50,4,2,col);
  }
 }
 // 4. Bobbing sea warning buoys in East Basin & Outer Harbor + fluttering dock signal flags
 cx.globalAlpha=1;
 for(const [bx,by] of HARBOR_BUOYS){
  if(bx<camera.x-16||bx>camera.x+viewW+16||by<camera.y-16||by>camera.y+viewH+16)continue;
  const bob=worksQuiet.matches?0:Math.round(Math.sin(T*2.6+bx)*1.5);
  cx.globalAlpha=.38;E(bx,by+3,9,4,'#143342');cx.globalAlpha=1;
  R(bx-4,by-4+bob,8,6,INK);R(bx-3,by-3+bob,6,4,'#c94942');R(bx-3,by-1+bob,6,1,'#f2ebd8');
  R(bx-1,by-9+bob,2,5,'#8da6aa');
  const flash=Math.sin(T*3.5+bx)>0;
  R(bx-1,by-11+bob,2,2,flash?'#fff0a6':'#ff524a');
 }
 for(const [fx,fy,fc] of [[976,92,'#ffd07a'],[1184,92,'#7ef2ff'],[1392,102,'#ff8c7a']]){
  if(fx<camera.x-18||fx>camera.x+viewW+18||fy<camera.y-18||fy>camera.y+viewH+18)continue;
  R(fx,fy-14,1,15,'#9fb6b4');
  const wv=worksQuiet.matches?0:Math.round(Math.sin(T*5+fx)*1.5);
  R(fx+1,fy-13,6,4,fc);R(fx+7,fy-13+wv,4,3,fc);
 }
 cx.restore();
}
function tickWorldV8(dt){
 for(const cr of crates)if(cr.hit>0)cr.hit=Math.max(0,cr.hit-dt);
 for(const s of wallScars)s.t-=dt;
 wallScars=wallScars.filter(s=>s.t>0);
 if(puddleStepT>0)puddleStepT=Math.max(0,puddleStepT-dt);
 if(hitArc.t>0)hitArc.t=Math.max(0,hitArc.t-dt);
 if(shrine&&!shrine.used&&dist(shrine,p)<=22&&!shrine.nearLock){shrine.nearLock=true;openShrine()}
 if(shrine&&dist(shrine,p)>34)shrine.nearLock=false;
 if(p&&p.run&&!areaScene&&puddleStepT<=0){
  for(const [px,py,rx,ry] of PUDDLES){
   if(((p.x-px)/rx)**2+((p.y-py)/ry)**2<=1){
    puddleStepT=.22;ring(p.x,p.y,'#a6e8e4',8,.24,'sceneRipple');
    puff(p.x,p.y-1,'#bfeff0',2);break;
   }
  }
 }
}

/* ================= frostwhale-v9: High-Cost Abyssal Shrine, Black-Tide Heat Protocol, Weapon Mastery, Boss Move Callouts, Hit Arc & Haptics ================= */
let shrine=null,hpPenalty=0,bloodCurses=0,trialMarks=0,bleedClock=0,gearKills=[0,0,0,0,0,0,0],hitArc={ang:0,t:0,max:.55};
let vibeEnabled=(()=>{try{return localStorage.getItem('undertow-vibe-v1')!=='0'}catch{return true}})();
function haptic(pat){if(!vibeEnabled)return;try{navigator.vibrate?.(pat)}catch{}}
function syncVibeUi(){const el=$('vibeBtn');if(!el)return;el.setAttribute('aria-pressed',String(vibeEnabled));setText(el,vibeEnabled?'震动：开':'震动：关')}
function healMult(){return Math.max(.20,(heatOn('hBleed')?.48:1)*(modCount('redReaper')>0?.5:1)*Math.pow(.80,bloodCurses))}

/* Weapon Mastery Stars (12 / 26 / 45 kills -> ★ / ★★ / ★★★) */
function gearStars(k){const n=gearKills[k]||0;return n>=45?3:n>=26?2:n>=12?1:0}
function recordGearKill(k){
 const before=gearStars(k);
 gearKills[k]=(gearKills[k]||0)+1;
 const after=gearStars(k);
 if(after>before){
  Sound.cue('synergy');haptic(after>=3?[22,22,34]:24);
  if(after>=3){
   unlockExtraMerit('weaponMaster');
   if(p){ring(p.x,p.y,'#ffd76a',46,.52);popNum(p.x,p.y-34,'★ ★★★ 质变觉醒 · '+GEAR_MAX_TAG[k],'#ffe88c',true)}
   note('★ 武器质变觉醒：'+(k?items[k]:traits[hero])+' ★★★ — '+GEAR_MAX_DESC[k],3.0);
  }else if(p){ring(p.x,p.y,'#ffd76a',34,.40);popNum(p.x,p.y-32,'★ '+(k?items[k]:traits[hero])+' '+'★'.repeat(after)+' (+'+after*8+'%伤)','#ffe88c',true)}
 }
}

/* Directional Damage Arc */
function recordHitArc(){
 if(!p)return;
 let src=null,best=9999;
 for(const s of shots)if(s.k===9){const d=dist(s,p);if(d<best){best=d;src=s}}
 for(const m of foes)if(m.hp>0&&domainEngaged(m)){const d=dist(m,p);if(d<best){best=d;src=m}}
 if(src)hitArc={ang:Math.atan2(src.y-p.y,src.x-p.x),t:.55,max:.55};
}

/* Boss Move Callout Tag */
const EXTRA_BOSS_MOVES={rails:'声波轨道',zig:'雷链突进',ring:'电环爆发',tail:'骨尾横扫',lunge:'暗礁扑杀',grapple:'藤爪牵引',sweep:'根鞭扫荡',bloom:'深水藤涌',barrage:'红月连弹',dive:'歪伞急降',vortex:'紫伞旋风',ult:'坠机天降'};
function updateBossMoveTag(team){
 const el=$('bossMoveTag');if(!el)return;
 if(!team.length||mode!=='play'){el.hidden=true;el.dataset.broken='0';return}
 const broken=team.find(b=>b.staggerT>0);
 if(broken){
  el.hidden=false;el.dataset.broken='1';
  setText(el,'⚡ '+bossInfo(broken).short+' · 破防虚弱！全伤 +35%');
  return;
 }
 el.dataset.broken='0';
 const m=team.find(b=>(b.stage===1||b.stage===2)&&(b.attack||b.areaFury?.title||b.rootPlan?.name));
 if(!m){el.hidden=true;return}
 const lbl=m.areaFury?.title||KING_MOVE[m.attack]||EXTRA_BOSS_MOVES[m.attack]||EXTRA_BOSS_MOVES[m.rootPlan?.name]||'';
 el.hidden=!lbl;
 if(lbl)setText(el,'⚠ '+bossInfo(m).short+' · '+lbl);
}

/* ☠ Black-Tide Heat Protocol (0-10 Heat) */
const HEAT_KEY='undertow-heat-pacts-v1',HEAT_BEST_KEY='undertow-heat-best-v1';
const HEAT_DEFS=[
 {id:'hSpeed',name:'⚡ 狂躁洋流',desc:'敌人移速 +20%，所有敌方弹幕速度 +22%，热度越高进攻节奏越快。'},
 {id:'hElite',name:'👑 精英浪潮',desc:'精英异变刷新率翻倍（最高 72%），第 1 潮即会出现精英怪。'},
 {id:'hBleed',name:'🩸 失血紧缩',desc:'过潮回复与急救浮标治疗量削减 52%。'},
 {id:'hFlood',name:'🌊 高频泄洪',desc:'首轮即开启主闸自动泄洪，且触发频率大幅加快。'},
 {id:'hBoss',name:'🦀 霸体首领',desc:'首领最大生命 +40% 且随总热度叠加，韧性抗性大幅提升。'}
];
let heatPacts=readJsonKey(HEAT_KEY,{});
let heatBest=Number(localStorage.getItem(HEAT_BEST_KEY)||0)||0;
function heatOn(id){return !trial&&!trainingMode&&!dailyRun&&!bossRush&&!!heatPacts[id]}
function heatLevel(){return trial||trainingMode||dailyRun||bossRush?0:HEAT_DEFS.filter(h=>heatPacts[h.id]).length*2}
function heatMult(){return 1+heatLevel()*.125}
function saveHeatBest(lv){if(lv>heatBest){heatBest=lv;try{localStorage.setItem(HEAT_BEST_KEY,String(lv))}catch{}}}
function refreshHeatUi(){
 const hl=heatLevel(),btn=$('heatBtn');
 if(btn){setText(btn,hl>0?('☠ 热度 '+hl):'☠ 热度 0');btn.dataset.hot=hl>0?'1':'0'}
 if($('heatTitle'))setText($('heatTitle'),'☠ 黑潮热度协议（'+hl+'/10）');
 if($('heatBonus'))setText($('heatBonus'),'收益 ×'+heatMult().toFixed(2));
}
function openHeat(){
 if(mode!=='menu')return;
 renderHeatGrid();
 $('over').hidden=true;$('heatSheet').hidden=false;
}
function closeHeat(){$('heatSheet').hidden=true;$('over').hidden=false;refreshHeatUi()}
function renderHeatGrid(){
 refreshHeatUi();
 const g=$('heatGrid');if(!g)return;
 g.innerHTML='';
 for(const h of HEAT_DEFS){
  const on=!!heatPacts[h.id];
  const btn=document.createElement('button');btn.type='button';btn.className='heatItem';
  btn.setAttribute('aria-pressed',String(on));
  btn.innerHTML='<div><strong>'+h.name+'</strong><small>'+h.desc+'</small></div><em>'+(on?'已启用 +2':'关闭')+'</em>';
  btn.onclick=()=>{
   heatPacts[h.id]=!heatPacts[h.id];
   try{localStorage.setItem(HEAT_KEY,JSON.stringify(heatPacts))}catch{}
   Sound.cue('pick');renderHeatGrid();
  };
  g.append(btn);
 }
}

/* 🕯 High-Cost / High-Reward Abyssal Shrine */
function spawnShrine(force=false){
 shrine=null;
 if(areaScene||trial||bossRush)return;
 if(!force&&w<2&&!pressure)return;
 const pool=RED_MODS.filter(m=>!modCount(m.id));
 if(!pool.length)return;
 const spots=force?[[355,235,'西泵站']]:(w===2?[[1078,120,'沉鲸船坞'],[355,235,'西泵站']]:w===3?[[1395,126,'外港防波堤'],[1078,492,'沉鲸船坞']]:[[605,355,'西泵站'],[1392,472,'外港防波堤']]);
 let sx=355,sy=235,zName='西泵站';
 for(const [ax,ay,zn] of spots)if(!isBlock(ax,ay,12)&&!depthHit(ax,ay,12)){sx=ax;sy=ay;zName=zn;break}
 shrine={x:sx,y:sy,used:false,nearLock:false,zoneName:zName,offer:pool[Math.floor(rr()*pool.length)]};
 if(!force)note('🕯 深渊献祭台现身于「'+zName+'」（可走 ⚡ 港轨穿梭直达）',2.4);
}
function openShrine(){
 if(!shrine||shrine.used||mode!=='play')return;
 const o=shrine.offer;
 $('shrineOffer').innerHTML='<strong>🔴 '+o.icon+' '+o.name+'（禁忌红阶改件）</strong><span class="shrineGain">▲ 收益：'+o.gain+'</span><span class="shrineCost">▼ 代价：'+o.cost+'</span>';
 $('shrineBlood').disabled=p.hp<=25;
 $('shrineSheet').hidden=false;
 Sound.cue('alert');
}
function closeShrine(){$('shrineSheet').hidden=true}
function takeShrine(kind){
 if(!shrine||shrine.used)return;
 const o=shrine.offer;
 shrine.used=true;$('shrineSheet').hidden=true;
 runMods[o.id]=(runMods[o.id]||0)+1;
 runStats.shrineUsedThisWave=true;
 if(o.id==='redOverclock'&&p)p.shield=0;
 syncHudMods();
 Sound.cue('ult');haptic([25,30,40]);addShake(4.8,.28);
 if(kind==='blood'){
  const cut=Math.max(35,Math.round(playerMaxHp()*.35));
  bloodCurses++;hpPenalty+=20;
  p.hp=Math.max(1,Math.min(playerMaxHp(),p.hp-cut));
  ring(p.x,p.y,'#ff4a68',56,.46);
  popNum(p.x,p.y-28,'🩸 永久血契诅咒 ×'+bloodCurses,'#ff7288',true);
  note('🩸 鲜血契约达成：获得「'+o.name+'」，永久背负血契诅咒（上限 -20、承伤 +15%、治疗 -20%、战斗流血，跨轮保留）！',3.2);
 }else{
  crystals+=25;saveMeta();trialMarks++;
  const kinds=[11,9,10];
  for(let i=0;i<3;i++){
   const ang=i*TA/3+.4,ex=bound(shrine.x+Math.cos(ang)*58,X0+24,EAST_EDGE-24),ey=bound(shrine.y+Math.sin(ang)*46,Y0+40,PORT_Y1-40);
   const k=kinds[i],efKey=ELITE_KEYS[(i+w)%ELITE_KEYS.length],ef=ELITE_AFFIXES[efKey];
   const hp=Math.round((NEW_MOBS[k].hp+3)*ef.hp*(1+pressure*.18)*(difficulty==='hard'?1.18:1)),sh=ef.shield?Math.round(hp*ef.shield):0;
   foes.push({k,x:ex,y:ey,hp,max:hp,v:NEW_MOBS[k].speed*ef.spd,anim:0,dir:4,hit:0,freeze:0,at:0,stage:0,cool:.5,time:0,lx:0,ly:0,dead:0,r:NEW_MOBS[k].r,id:na++,boss:false,bossKind:'',round:0,slow:0,cohort:0,cohortIndex:0,sentinel:false,elite:efKey,eshield:sh,eshieldMax:sh});
   ring(ex,ey,ef.col,28,.40);
  }
  for(const s of SYNERGIES){
   if(synergiesActive.has(s.id))continue;
   const a=modCount(s.pair[0])>0,b=modCount(s.pair[1])>0;
   if(a^b){runMods[a?s.pair[1]:s.pair[0]]=1;checkSynergies();break}
  }
  popNum(shrine.x,shrine.y-26,'👑 招潮试炼 + 永久印记!','#e6a8ff',true);
  note('👑 招潮试炼开启：3 只高危精英降临！已获得「'+o.name+'」、💎 +25 晶核，并永久烙印招潮印记（精英率 +12%）！',3.2);
 }
 syncHudMods();
}
function drawShrine(T){
 if(!shrine||shrine.used)return;
 const x=shrine.x|0,y=shrine.y|0;
 if(x<camera.x-30||x>camera.x+viewW+30||y<camera.y-30||y>camera.y+viewH+30)return;
 cx.save();
 cx.strokeStyle='#ff5a78';cx.lineWidth=1.4;cx.globalAlpha=.48+.28*Math.sin(T*6);
 cx.beginPath();cx.ellipse(x,y+2,16,7,0,0,TA);cx.stroke();
 cx.globalAlpha=1;
 E(x,y+2,11,4,'#140d1b');
 R(x-7,y-14,14,15,INK);R(x-6,y-13,12,13,'#34223a');R(x-5,y-13,10,2,'#7c4c6b');
 R(x-2,y-10,4,7,'#ff4a68');
 const fl=Math.round(Math.sin(T*7)*2);
 P('#ff6b84',x,y-25+fl,x+4,y-18+fl,x,y-14+fl,x-4,y-18+fl);
 R(x-1,y-20+fl,2,3,'#ffe4ec');
 cx.font='800 7px system-ui,sans-serif';cx.textAlign='center';
 const lbl='🕯 深渊祭坛',lw=Math.ceil(cx.measureText(lbl).width)+6;
 cx.fillStyle='#1f0c1ae0';cx.fillRect(x-lw/2,y+5,lw,10);
 cx.strokeStyle='#ff6b84aa';cx.lineWidth=.75;cx.strokeRect(x-lw/2+.5,y+5.5,lw-1,9);
 cx.fillStyle='#ffb8c6';cx.fillText(lbl,x,y+12);
 cx.restore();
}

/* ================= frostwhale-v10: Boss Stagger Break, Weapon ★★★ Evolutions, Wave Clear Magnet & Live HUD Mod Strip ================= */
const GEAR_MAX_TAG=['双生回响','破片溅射','残流电弧','超载五链','月牙弹反','枪芒弹反','酸蚀冰雾'];
const GEAR_MAX_DESC=[
 '每第 3 发射出额外穿透双生回响弹！',
 '霰弹命中炸开 28px 破片溅射伤害！',
 '贯流命中留存 1.6 秒高压残流电弧！',
 '引雷连锁增至 5 目标并触发 44px 静电震环！',
 '挥砍释放月牙剑气并可弹反敌方弹幕！',
 '突刺释放枪芒波并可弹反敌方弹幕！',
 '投瓶爆裂后残留 3.4 秒酸蚀冰雾持续伤害！'
];
function bossStaggerMax(m){
 const base=Math.max(58,Math.round((m.max||120)*.50));
 const cnt=m.staggerCount||0;
 return Math.round(base*Math.pow(1.30,cnt)*(heatOn('hBoss')?1.25:1)*(1+heatLevel()*.02));
}
function applyBossStagger(m,dmg,why,usedPdCrit=false){
 if(!m.boss||m.hp<=0||m.staggerT>0)return;
 if(!m.staggerMax)m.staggerMax=bossStaggerMax(m);
 const mul=(why==='gate'||why==='canister'||why==='ult')?2.4:(why==='melee'||why==='vial'||why==='skill'||why==='facility'||why==='charge')?1.55:1.0;
 const pdMul=usedPdCrit?1.65:1;
 m.stagger=(m.stagger||0)+dmg*mul*pdMul;
 m.staggerIdle=0;
 if(m.stagger>=m.staggerMax){
  m.stagger=0;m.staggerT=2.5;m.staggerCount=(m.staggerCount||0)+1;
  m.staggerMax=bossStaggerMax(m);
  m.stage=0;m.attack='';m.cool=Math.max(m.cool||0,1.05);
  if(m.bossKind==='crab'||!m.bossKind)m.shell=Math.max(m.shell||0,2.5);
  runStats.bossBreaks=(runStats.bossBreaks||0)+1;
  if(runStats.bossBreaks>=2)unlockExtraMerit('staggerMaster');
  addHitstop(.048);addShake(4.4,.24);Sound.cue('shBreak');haptic([24,20,38]);
  ring(m.x,m.y,'#8ef8ff',66,.52);ring(m.x,m.y,'#ffd76a',44,.40);
  puff(m.x,m.y-14,'#ffe48c',18);
  popNum(m.x,m.y-36,'⚡ 韧性破防! 全伤 +35%','#9efcff',true);
  note('⚡ 首领韧性破防！2.5 秒内硬直并承受 +35% 易伤！',2.2);
 }
}
function drawBossStaggerFx(m,x,y){
 cx.save();
 cx.strokeStyle='#8ef8ff';cx.lineWidth=1.5;cx.globalAlpha=.72+.2*Math.sin(clock*14);
 cx.beginPath();cx.ellipse(x,y-36,16,5,0,0,TA);cx.stroke();
 for(let i=0;i<3;i++){
  const a=clock*6.5+i*TA/3;
  star(x+Math.cos(a)*16,y-36+Math.sin(a)*5,i%2?'#ffe88c':'#9efcff',2);
 }
 cx.restore();
}
function magnetWaveDrops(){
 if(!drops.length)return;
 let pulled=0;
 for(const z of drops){if(z.t>0){z.magnet=true;z.t=Math.max(z.t,4);pulled++}}
 if(pulled>0&&p){ring(p.x,p.y,'#ffe48c',38,.36);popNum(p.x,p.y-26,'🧲 战利品全图回收 ×'+pulled,'#ffe88c',false)}
}
let lastHudModsSig='';
function syncHudMods(){
 const el=$('hudMods');if(!el)return;
 if(mode!=='play'){if(!el.hidden)el.hidden=true;return}
 const keys=Object.keys(runMods).filter(k=>runMods[k]>0);
 const syns=SYNERGIES.filter(s=>synergiesActive.has(s.id));
 const sig=bloodCurses+':'+trialMarks+'|'+syns.map(s=>s.id).join(',')+'|'+keys.map(k=>k+':'+runMods[k]).join(',');
 const any=!!keys.length||!!syns.length||bloodCurses>0||trialMarks>0;
 if(sig===lastHudModsSig&&el.hidden===!any)return;
 lastHudModsSig=sig;
 el.hidden=!any;
 if(el.hidden)return;
 const cHtml=(bloodCurses>0?'<span class="hmChip hmRed">🩸血契诅咒<em>×'+bloodCurses+'</em></span>':'')+(trialMarks>0?'<span class="hmChip hmRed">👑招潮印记<em>×'+trialMarks+'</em></span>':'');
 const sHtml=syns.map(s=>'<span class="hmChip hmSyn">✦'+s.icon+s.name+'</span>').join('');
 const mHtml=keys.map(k=>{
  const m=ALL_MODS.find(x=>x.id===k)||RED_MODS.find(x=>x.id===k);if(!m)return '';
  const cls=m.isRed?' hmRed':m.isHero?' hmHero':'';
  return '<span class="hmChip'+cls+'">'+m.icon+m.name+(runMods[k]>1?'<em>×'+runMods[k]+'</em>':'')+'</span>';
 }).join('');
 el.innerHTML=cHtml+sHtml+mHtml;
}

/* ================= frostwhale-v13: Anti-Bridge-Camp Surge, Deep-Water Flanking & Vault Viaduct Counter ================= */
let bridgeCampT=0,domainCampT=0,vaultBridgeCampT=0,bridgeBlastCd=0,domainFlankCd=0,bridgeAmbushes=[];
function playerOnDomainBridge(){
 if(!domainEnabled()||!p||mode!=='play')return null;
 for(const q of Object.values(DOMAIN_WORLDS)){
  const y0=DOMAIN_LIP-10,y1=AREA_B[1]+q.dy+18;
  if(p.x>=q.west-8&&p.x<=q.east+8&&p.y>=y0&&p.y<=y1)return q;
 }
 return null;
}
function queueFlankAmbush(x,y,kind='mob',foeRef=null){
 bridgeAmbushes.push({x,y,t:.62,max:.62,kind,foe:foeRef});
 ring(x,y,kind==='spike'?'#ff7078':'#ffae52',22,.62);
}
function findDomainFlankSpot(zone,nearP,minD=48,maxD=92){
 const [l,u,h,d]=domainBounds(zone);
 for(let tries=0;tries<18;tries++){
  // Prefer flanking from south, left, or right of player (breaking northern single-line choke!)
  const ang=PI*(.12+rr()*.76)*(rr()<.78?1:-1);
  const dist0=minD+rr()*(maxD-minD);
  const fx=bound(nearP.x+Math.cos(ang)*dist0,l+22,h-22);
  const fy=bound(nearP.y+Math.sin(ang)*dist0,u+22,d-22);
  if(!isBlock(fx,fy,10)&&!sceneDepthHit(fx,fy,8))return {x:fx,y:fy};
 }
 return {x:bound(nearP.x+(rr()<.5?-56:56),l+22,h-22),y:bound(nearP.y+46,u+24,d-24)};
}
function relocateWaveFoeToFlank(zone,onBridge=false){
 const cands=foes.filter(m=>m.hp>0&&!m.boss&&domainFoe(m)&&!m.craneCrew&&!bridgeAmbushes.some(a=>a.foe===m));
 if(!cands.length)return false;
 cands.sort((a,b)=>dist(b,p)-dist(a,p));
 const m=cands[0];
 let spot;
 if(onBridge){
  // Emerge on the opposite end of the narrow bridge (pincer attack!)
  const midX=(zone.west+zone.east)*.5;
  const targetY=p.y<(DOMAIN_LIP+AREA_B[1]+zone.dy)*.5?(AREA_B[1]+zone.dy+6):(DOMAIN_LIP-14);
  spot={x:midX+(rr()-.5)*18,y:targetY};
 }else{
  spot=findDomainFlankSpot(zone,p);
 }
 queueFlankAmbush(spot.x,spot.y,'mob',m);
 return true;
}
function tickBridgeAntiCamp(dt){
 // Tick active ambush telegraphs & resolve them
 for(const a of bridgeAmbushes){
  a.t-=dt;
  if(a.t<=0){
   if(a.kind==='spike'){
    ring(a.x,a.y,'#ff5e72',34,.42);puff(a.x,a.y,'#ffb088',14);addShake(3.2,.18);Sound.cue('inkWarn');
    if(p&&p.hp>0&&dist(a,p)<=34)wounded(16,'',{key:'bridge',label:'沉殿石桥根刺',move:'破桥突刺'});
   }else if(a.foe&&a.foe.hp>0){
    const m=a.foe;
    ring(m.x,m.y,'#74c8d4',16,.28);
    m.x=a.x;m.y=a.y;m.cool=Math.min(m.cool||.4,.35);m.stage=0;m.routeHeld=false;
    ring(a.x,a.y,'#ff9a52',26,.36);puff(a.x,a.y-6,'#b8f4f0',10);
    Sound.cue('dash');
    popNum(a.x,a.y-20,'🌊 深水绕后!','#ffbe78',false);
   }
  }
 }
 bridgeAmbushes=bridgeAmbushes.filter(a=>a.t>0);

 if(mode!=='play'||!p||p.hp<=0||trainingMode||trial||bossRush)return;
 const hasWaveFoes=foes.some(m=>m.hp>0&&domainFoe(m)&&!m.craneCrew);

 // 1. Narrow south bridges leading to Root Witch & Corn domains
 const bZone=hasWaveFoes?playerOnDomainBridge():null;
 if(bZone){
  const prev=bridgeCampT;
  bridgeCampT+=dt;
  if(prev<1.1&&bridgeCampT>=1.1){
   Sound.cue('alert');
   note('⚠ 窄桥高压失压！切勿蹲桥，即将触发电弧喷涌与南北夹击！',2.0);
  }
  if(bridgeCampT>=2.1){
   bridgeBlastCd-=dt;
   if(bridgeBlastCd<=0){
    bridgeBlastCd=.95;
    const midX=(bZone.west+bZone.east)*.5;
    ring(midX,p.y,'#ff5a72',36,.44);ring(midX,p.y,'#7ef4ff',24,.32);
    puff(p.x,p.y-8,'#ff9e7a',14);addShake(4.2,.22);Sound.cue('shBreak');haptic([20,18,28]);
    popNum(p.x,p.y-26,'⚡ 窄桥失压喷涌!','#ff8896',true);
    wounded(18,'',{key:'bridge',label:'领地南桥失压',move:'高压喷涌'});
    // Push camper off the bridge lane
    const pushDir=p.y<(DOMAIN_LIP+AREA_B[1]+bZone.dy)*.5?-1:1;
    walk(p,0,pushDir*24);
    relocateWaveFoeToFlank(bZone,true);
   }
  }
 }else{
  bridgeCampT=Math.max(0,bridgeCampT-dt*2.4);
  bridgeBlastCd=Math.max(0,bridgeBlastCd-dt);
 }

 // 2. Camping just inside a quiet/cleared domain doorway to funnel main-harbor wave mobs down the single bridge
 const dZone=hasWaveFoes&&(!areaRun||areaRun.phase!=='boss')?domainAt(p.x,p.y):null;
 if(dZone){
  const prevD=domainCampT;
  domainCampT+=dt;
  if(prevD<1.8&&domainCampT>=1.8){
   Sound.cue('alert');
   note('⚠ 逆潮渗透！主港异变正潜入外域侧翼包抄！',2.2);
  }
  if(domainCampT>=2.2){
   domainFlankCd-=dt;
   if(domainFlankCd<=0){
    domainFlankCd=2.0;
    const moved1=relocateWaveFoeToFlank(dZone,false);
    const moved2=relocateWaveFoeToFlank(dZone,false);
    if(moved1||moved2)Sound.cue('inkWarn');
   }
  }
 }else{
  domainCampT=Math.max(0,domainCampT-dt*1.8);
  domainFlankCd=Math.max(0,domainFlankCd-dt);
 }

 // 3. Anti-camp on Root Witch's narrow WEST_WALK viaduct during boss fight
 if(areaRun?.id==='root'&&areaRun.phase==='boss'&&sameVaultDeck(p.x,p.y)){
  vaultBridgeCampT+=dt;
  if(vaultBridgeCampT>=2.4){
   vaultBridgeCampT=.75;
   queueFlankAmbush(p.x,p.y,'spike',null);
   popNum(p.x,p.y-24,'⚠ 石桥根刺预警!','#ff98a0',false);
  }
 }else{
  vaultBridgeCampT=Math.max(0,vaultBridgeCampT-dt*2);
 }
 // 4. Auto-return any relocated patrol mob back to main harbor if player retreated north (prevents stranded wave mobs)
 if(p.y<=DOMAIN_LIP-24){
  for(const m of foes){
   if(m.hp>0&&!m.boss&&domainFoe(m)&&!m.craneCrew&&m.y>DOMAIN_LIP+18&&dist(m,p)>160){
    const q=Object.values(DOMAIN_WORLDS).sort((a,b)=>Math.abs((a.west+a.east)/2-m.x)-Math.abs((b.west+b.east)/2-m.x))[0];
    const rx=bound((q.west+q.east)/2+(rr()-.5)*44,X0+28,EAST_EDGE-28),ry=DOMAIN_LIP-26;
    if(!isBlock(rx,ry,m.r)){m.x=rx;m.y=ry;ring(rx,ry,'#74c8d4',18,.28)}
   }
  }
 }
}
function drawBridgeAntiCamp(T){
 if(!domainEnabled()||mode!=='play')return;
 const hasWaveFoes=foes.some(m=>m.hp>0&&domainFoe(m)&&!m.craneCrew);
 cx.save();
 // Draw wartime bridge alerts & active camp danger stripes
 for(const q of Object.values(DOMAIN_WORLDS)){
  const y0=DOMAIN_LIP-6,y1=AREA_B[1]+q.dy+6,w0=q.east-q.west;
  if(q.east<camera.x-24||q.west>camera.x+viewW+24||y1<camera.y-24||y0>camera.y+viewH+24)continue;
  const activeHere=hasWaveFoes&&playerOnDomainBridge()?.id===q.id;
  if(areaRun?.id===q.id&&areaRun.phase==='boss'){
   // Boss duel energy curtain at north doorway
   cx.strokeStyle=AREA_D[q.id].ink;cx.lineWidth=2;cx.globalAlpha=.55+.25*Math.sin(T*8);
   cx.beginPath();cx.moveTo(q.west,y1-4);cx.lineTo(q.east,y1-4);cx.stroke();
  }else if(hasWaveFoes){
   // Wartime amber/crimson beacon pulse at bridge mouths
   const blink=Math.sin(T*6)>0;
   cx.globalAlpha=.85;
   R(q.west-2,y0+4,5,3,blink?'#ff6e66':'#ffb866');
   R(q.east-3,y0+4,5,3,blink?'#ff6e66':'#ffb866');
   if(activeHere&&bridgeCampT>.35){
    const ratio=bound(bridgeCampT/2.1,0,1);
    cx.fillStyle=bridgeCampT>=1.1?'rgba(255,68,94,0.28)':'rgba(255,180,82,0.16)';
    cx.globalAlpha=.55+.35*Math.sin(T*(bridgeCampT>=1.1?18:9));
    cx.fillRect(q.west,y0,w0,y1-y0);
    // Charge bar across bridge deck
    cx.globalAlpha=.92;
    cx.fillStyle='#1f121ce0';cx.fillRect(q.west+3,p.y+12,w0-6,4);
    cx.fillStyle=ratio>=1?'#ff4a68':'#ffb85c';cx.fillRect(q.west+4,p.y+13,(w0-8)*ratio,2);
   }
  }
 }
 // Draw deep-water flank / vault spike emergence rings
 for(const a of bridgeAmbushes){
  const prog=1-bound(a.t/a.max,0,1);
  circleCue(a.x,a.y,a.kind==='spike'?32:20,prog,a.kind==='spike'?'#ff6b78':'#ffb45c',a.kind==='spike'?'#ff445a28':'#ff994422',true);
 }
 cx.restore();
}

/* ================= frostwhale-v15: Shuttle Zip-Pads, Destructible Covers, Boss Phase-2 Arenas, Edge Pointers & Black-Tide Surge Zones ================= */
let shuttlePads=[],shuttleFlight=null,shuttleFatigue=0,breakCovers=[],bossDropCrates=[],bossDropCd=3.2,pillarThornCd=0,blackTideZone=null;

/* 1. ⚡ Cross-Zone Pneumatic Shuttle Pads (West Pump <-> East Drydock <-> Outer Pier) */
const SHUTTLE_SPECS=[
 {x:882,y:118,to:1,tag:'→船坞'},
 {x:1082,y:118,to:2,tag:'→外港'},
 {x:1396,y:120,to:0,tag:'→泵站'},
 {x:872,y:476,to:4,tag:'→外港'},
 {x:1392,y:476,to:3,tag:'→泵站'}
];
function initShuttles(){
 if(areaScene||trial||bossRush){shuttlePads=[];return}
 shuttlePads=SHUTTLE_SPECS.map((s,i)=>{
  let sx=s.x,sy=s.y;
  if(isBlock(sx,sy,10)||depthHit(sx,sy,10))sy+=sy<200?18:-18;
  return {id:i,x:sx,y:sy,to:s.to,tag:s.tag,cd:0,hold:0};
 });
}
function drawShuttles(T){
 if(!shuttlePads.length)return;
 cx.save();
 for(const s of shuttlePads){
  if(s.x<camera.x-28||s.x>camera.x+viewW+28||s.y<camera.y-28||s.y>camera.y+viewH+28)continue;
  const ready=s.cd<=0&&shuttleFatigue<=0;
  E(s.x,s.y+2,15,6,'#13293499');
  cx.strokeStyle=ready?'#7ef6ff':'#4c6973';cx.lineWidth=1.4;
  cx.globalAlpha=ready?(.55+.28*Math.sin(T*7+s.id)):.4;
  cx.beginPath();cx.ellipse(s.x,s.y,14,6,0,0,TA);cx.stroke();
  cx.globalAlpha=1;
  R(s.x-10,s.y-4,20,8,INK);R(s.x-9,s.y-3,18,6,ready?'#1c4c5c':'#243540');
  R(s.x-7,s.y-2,14,2,ready?'#9efcff':'#54727c');
  // Charge progress bar when standing on pad
  if(s.hold>0){
   cx.fillStyle='#ffe88c';cx.fillRect(s.x-9,s.y+5,Math.round(18*bound(s.hold/.20,0,1)),2);
  }
  cx.font='800 7px system-ui,sans-serif';cx.textAlign='center';
  const lbl=ready?('⚡'+s.tag):('⚡'+Math.ceil(Math.max(s.cd,shuttleFatigue))+'s'),lw=Math.ceil(cx.measureText(lbl).width)+5;
  cx.fillStyle='#0f222de0';cx.fillRect(s.x-lw/2,s.y-15,lw,9);
  cx.fillStyle=ready?'#aefaff':'#7fa0aa';cx.fillText(lbl,s.x,s.y-8);
 }
 cx.restore();
}

/* 2. 💥 Destructible Concrete Tactical Covers (4 across harbor; crack at <50%, crumble into rubble) */
function spawnBreakCovers(){
 breakCovers=[];
 if(areaScene||trial||bossRush)return;
 const spots=[[375,286],[618,286],[1046,296],[1396,294]];
 for(const [x,y] of spots){
  if(isBlock(x,y,14)||depthHit(x,y,14))continue;
  breakCovers.push({x,y,w:28,h:18,hp:38,max:38,hit:0});
 }
}
function hitBreakCover(bc,dmg){
 if(!bc||bc.hp<=0)return;
 bc.hp=Math.max(0,bc.hp-dmg);bc.hit=.14;
 puff(bc.x+(rr()-.5)*12,bc.y-4,'#b8b09c',4);
 if(bc.hp<=0){
  ring(bc.x,bc.y,'#d8ccb2',32,.36);puff(bc.x,bc.y-4,'#d2c4a6',16);
  addShake(2.8,.16);Sound.cue('crate');addDecal(bc.x,bc.y,'scorch',16);
  popNum(bc.x,bc.y-16,'💥 掩体坍塌!','#ffd898',false);
 }
}
function drawBreakCovers(T){
 if(!breakCovers.length)return;
 cx.save();
 for(const bc of breakCovers){
  if(bc.x<camera.x-30||bc.x>camera.x+viewW+30||bc.y<camera.y-30||bc.y>camera.y+viewH+30)continue;
  const x=bc.x|0,y=bc.y|0,hw=bc.w/2,hh=bc.h/2;
  if(bc.hp<=0){
   // Crumbled rubble pit
   E(x,y+1,15,7,'#26343e88');
   for(const [dx,dy] of [[-7,-2],[5,-1],[-2,3],[8,2],[-9,3]])R(x+dx,y+dy,4,3,'#6b7476');
   continue;
  }
  const cracked=bc.hp<bc.max*.52;
  E(x,y+hh+2,hw+3,4,'#14283499');
  R(x-hw,y-hh-6,bc.w,bc.h+6,INK);
  R(x-hw+1,y-hh-5,bc.w-2,bc.h-1,bc.hit>0?'#d8e2d8':cracked?'#6f6b68':'#7e8886');
  R(x-hw+1,y+hh-6,bc.w-2,5,'#4c5b60');
  R(x-hw+2,y-hh-4,bc.w-4,2,'#b8beb2');
  // Hazard yellow-black stripe on front face
  for(let i=0;i<bc.w-6;i+=6)R(x-hw+3+i,y+hh-4,3,2,i%12===0?'#e8be6a':'#2d3840');
  if(cracked){
   path('#241c24',1.5,[x-6,y-hh-3,x-1,y-2,x+4,y-hh+1,x+7,y+hh-2]);
   path('#241c24',1,[x-1,y-2,x-5,y+hh-3]);
  }
  if(bc.hp<bc.max){
   cx.fillStyle='#18242ce0';cx.fillRect(x-11,y-hh-10,22,3);
   cx.fillStyle=cracked?'#ff9866':'#a8e2c4';cx.fillRect(x-10,y-hh-9,Math.round(20*bc.hp/bc.max),1.5);
  }
 }
 cx.restore();
}

/* 3. 🌿/🏗 Boss Phase-2 Dynamic Arena Evolution (Root Witch Pillar Thorns & Corn Crane Drop Crates) */
function activeDomainBossInfo(){
 if(areaScene){
  const m=foes.find(f=>f.boss&&f.hp>0&&f.bossKind===areaScene.id);
  return m?{id:areaScene.id,m,dx:0,dy:0,walls:AREA_D[areaScene.id].walls}:null;
 }
 if(areaRun&&areaRun.phase==='boss'&&areaRun.boss?.hp>0){
  const q=areaRun.zone;
  return {id:areaRun.id,m:areaRun.boss,dx:q.dx,dy:q.dy,walls:AREA_D[areaRun.id].walls};
 }
 return null;
}
function drawBossArenaPhase2(T){
 const info=activeDomainBossInfo();
 cx.save();
 // Root Witch Phase 2 (<=55% HP): glowing crimson thorn rings around all 4 stone pillars!
 if(info&&info.id==='root'&&info.m.hp<=info.m.max*.55){
  for(const [wx,wy,ww,wh] of info.walls){
   const px=wx+ww/2+info.dx,py=wy+wh/2+info.dy;
   cx.strokeStyle='#ff6b84';cx.lineWidth=1.6;cx.globalAlpha=.52+.26*Math.sin(T*7+px);
   cx.beginPath();cx.arc(px,py,30,0,TA);cx.stroke();
   for(let i=0;i<6;i++){
    const a=T*2.2+i*TA/6;
    star(px+Math.cos(a)*29,py+Math.sin(a)*29,i%2?'#ff8298':'#98ffd2',1.6);
   }
  }
 }
 // Corn Phase 2 (<=55% HP): crane drop crate warnings & temporary dropped crates
 for(const c of bossDropCrates){
  if(c.state==='warn'){
   const prog=1-bound(c.t/c.max,0,1);
   cx.globalAlpha=.85;
   cx.fillStyle='rgba(255,78,108,0.18)';cx.fillRect(c.x-18,c.y-14,36,28);
   cx.strokeStyle='#ff7894';cx.lineWidth=1.5;cx.strokeRect(c.x-18,c.y-14,36,28);
   cx.fillStyle='#ff96b0';cx.fillRect(c.x-16,c.y+11,Math.round(32*prog),2);
   // Dropping container shadow + crane cable
   const dropY=c.y-88*(1-prog);
   path('#a890a6',1.2,[c.x,dropY-36,c.x,dropY]);
   cx.globalAlpha=.45+prog*.45;R(c.x-13,dropY-10,26,18,'#4f2d5e');R(c.x-11,dropY-8,22,4,'#d892f0');
  }else{
   // Landed temporary crate obstacle (5s)
   cx.globalAlpha=Math.min(1,c.t*1.4);
   R(c.x-14,c.y-12,28,22,INK);R(c.x-13,c.y-11,26,14,'#683e7a');R(c.x-13,c.y+3,26,6,'#3d244a');
   R(c.x-11,c.y-9,22,2,'#df9ef4');
  }
 }
 cx.restore();
}

/* 4. ☠ High-Pressure (>=2) / High-Heat (>=6) Black-Tide Rotating Surge Zone */
const TIDE_ZONES=[
 {name:'西泵站西侧',x0:27,x1:472},
 {name:'西泵站东侧',x0:472,x1:932},
 {name:'沉鲸船坞',x0:932,x1:1240}
];
function initBlackTideZone(){
 blackTideZone=null;
 if(areaScene||trial||bossRush||trainingMode)return;
 if(w<2||(pressure<2&&heatLevel()<6))return;
 const idx=(w+pressure)%TIDE_ZONES.length,z=TIDE_ZONES[idx];
 blackTideZone={idx,name:z.name,x0:z.x0,x1:z.x1,warn:3.5,active:false,life:18,tick:0};
 note('☠ 黑潮即将封锁「'+z.name+'」（3.5秒预警）· 可走 ⚡ 港轨穿梭转场！',3.0);
}
function drawBlackTideZone(T){
 if(!blackTideZone||areaScene)return;
 const z=blackTideZone;
 if(z.x1<camera.x||z.x0>camera.x+viewW)return;
 cx.save();
 const rx0=Math.max(z.x0,camera.x),rx1=Math.min(z.x1,camera.x+viewW);
 if(!z.active){
  // Warning phase pulsing amber-violet border
  cx.fillStyle='rgba(176,72,216,0.09)';cx.fillRect(rx0,Y0,rx1-rx0,PORT_Y1-Y0);
  cx.strokeStyle='#e88cff';cx.lineWidth=2;cx.setLineDash([6,6]);cx.globalAlpha=.55+.35*Math.sin(T*12);
  cx.strokeRect(z.x0+1,Y0+1,z.x1-z.x0-2,PORT_Y1-Y0-2);cx.setLineDash([]);
 }else{
  // Active Black-Tide zone
  cx.fillStyle='rgba(116,28,158,0.18)';cx.fillRect(rx0,Y0,rx1-rx0,PORT_Y1-Y0);
  cx.strokeStyle='#ff5a92';cx.lineWidth=2.2;cx.globalAlpha=.72+.22*Math.sin(T*8);
  cx.strokeRect(z.x0+1,Y0+1,z.x1-z.x0-2,PORT_Y1-Y0-2);
  // Rising dark-violet tide bubbles
  for(let i=0;i<10;i++){
   const bx=z.x0+24+((i*67+Math.floor(T*14))%(z.x1-z.x0-48));
   const by=Y0+28+((i*97+Math.floor(T*9))%(PORT_Y1-Y0-56));
   if(bx<camera.x||bx>camera.x+viewW||by<camera.y||by>camera.y+viewH)continue;
   cx.globalAlpha=.42;E(bx,by,5,2.5,'#c86eff');
  }
 }
 cx.restore();
}

/* 5. 🧭 Off-Screen Crucial Target Edge Pointers (Shrine / Side Event / Boss / Low-HP Heal) */
function drawEdgePointers(){
 if(mode!=='play'||!p)return;
 const targets=[];
 if(shrine&&!shrine.used)targets.push({x:shrine.x,y:shrine.y,col:'#ff6b84',lbl:'🕯'});
 if(waveEvent){
  const ev=waveEvent.kind==='bounty'?foes.find(m=>m.id===waveEvent.targetId):waveEvent;
  if(ev)targets.push({x:ev.x,y:ev.y,col:'#ffe272',lbl:'★'});
 }
 for(const m of foes)if(m.boss&&m.hp>0&&domainEngaged(m))targets.push({x:m.x,y:m.y,col:bossInfo(m).color||'#ffd27a',lbl:'👑'});
 if(p.hp<playerMaxHp()*.70){
  const hpDrop=drops.find(z=>z.t>0&&z.type==='hp');
  if(hpDrop)targets.push({x:hpDrop.x,y:hpDrop.y,col:'#88ffbc',lbl:'+'});
 }
 if(!targets.length)return;
 cx.save();
 const pad=18,cx0=viewW/2,cy0=viewH/2;
 for(const tg of targets){
  const sx=tg.x-camera.x,sy=tg.y-camera.y;
  if(sx>=14&&sx<=viewW-14&&sy>=14&&sy<=viewH-14)continue; // already on screen
  const ang=Math.atan2(sy-cy0,sx-cx0);
  const dx=Math.cos(ang),dy=Math.sin(ang);
  const tx=dx!==0?(dx>0?(viewW-pad-cx0)/dx:(pad-cx0)/dx):1e9;
  const ty=dy!==0?(dy>0?(viewH-pad-cy0)/dy:(pad-cy0)/dy):1e9;
  const k=Math.min(Math.abs(tx),Math.abs(ty));
  const ex=bound(cx0+dx*k,pad,viewW-pad),ey=bound(cy0+dy*k,pad,viewH-pad);
  cx.save();cx.translate(ex,ey);
  cx.globalAlpha=.78+.22*Math.sin(clock*8);
  cx.fillStyle='#10202be0';cx.beginPath();cx.arc(0,0,9,0,TA);cx.fill();
  cx.strokeStyle=tg.col;cx.lineWidth=1.4;cx.stroke();
  // Directional pointer triangle outside ring
  cx.save();cx.rotate(ang);
  cx.fillStyle=tg.col;cx.beginPath();cx.moveTo(14,0);cx.lineTo(8,-4);cx.lineTo(8,4);cx.closePath();cx.fill();
  cx.restore();
  cx.font='700 8px system-ui,sans-serif';cx.textAlign='center';cx.textBaseline='middle';
  cx.fillStyle=tg.col;cx.fillText(tg.lbl,0,0.5);
  cx.restore();
 }
 cx.restore();
}

/* Unified Tick for v15 Map Systems */
function tickMapV15(dt){
 if(mode!=='play'||!p||p.hp<=0)return;
 // 1. Shuttle Pads & Flight
 if(shuttleFlight){
  shuttleFlight.t+=dt;
  const u=bound(shuttleFlight.t/shuttleFlight.dur,0,1),e=u*u*(3-2*u);
  p.x=shuttleFlight.x0+(shuttleFlight.x1-shuttleFlight.x0)*e;
  p.y=shuttleFlight.y0+(shuttleFlight.y1-shuttleFlight.y0)*e;
  inv=Math.max(inv,.35);
  if(rr()<.75)particles.push({x:p.x,y:p.y-8,color:'#8ef8ff',vx:(rr()-.5)*18,vy:(rr()-.5)*18,t:.24});
  if(u>=1){
   ring(p.x,p.y,'#8ef8ff',48,.38);puff(p.x,p.y-6,'#c8ffff',12);
   for(const m of foes)if(m.hp>0&&!m.boss&&domainEngaged(m)&&dist(m,p)<=52)pushEnemy(m,m.x-p.x,m.y-p.y,26);
   shuttleFlight=null;
  }
  return;
 }
 if(shuttleFatigue>0)shuttleFatigue=Math.max(0,shuttleFatigue-dt);
 for(const s of shuttlePads){
  if(s.cd>0)s.cd=Math.max(0,s.cd-dt);
  if(s.cd<=0&&shuttleFatigue<=0&&dist(p,s)<=18){
   s.hold+=dt;
   if(s.hold>=.22){
    const dst=shuttlePads[s.to];
    s.hold=0;s.cd=7.5;shuttleFatigue=5.5;if(dst)dst.cd=Math.max(dst.cd,4.5);
    if(dst){
     shuttleFlight={x0:p.x,y0:p.y,x1:dst.x,y1:dst.y,t:0,dur:.28};
     inv=Math.max(inv,.32);Sound.cue('dash');haptic(20);
     ring(s.x,s.y,'#7ef6ff',28,.32);popNum(s.x,s.y-22,'⚡ 港轨穿梭 '+s.tag,'#9efcff',true);
    }
   }
  }else s.hold=Math.max(0,s.hold-dt*2);
 }

 // 2. Destructible Covers: gentle player separation + Boss smash damage
 for(const bc of breakCovers){
  if(bc.hit>0)bc.hit=Math.max(0,bc.hit-dt);
  if(bc.hp<=0)continue;
  // Soft push-out so player never gets stuck inside concrete cover
  const dx=p.x-bc.x,dy=p.y-bc.y,ox=bc.w/2+6-Math.abs(dx),oy=bc.h/2+6-Math.abs(dy);
  if(ox>0&&oy>0){if(ox<oy)p.x+=dx<0?-ox:ox;else p.y+=dy<0?-oy:oy}
  // Boss heavy attacks smash nearby concrete covers
  for(const m of foes){
   if(m.hp>0&&(m.boss||m.k===11)&&m.stage===2&&dist(m,bc)<=44)hitBreakCover(bc,16*dt*4);
  }
 }

 // 3. Boss Phase-2 Dynamic Arena Evolution
 const bInfo=activeDomainBossInfo();
 if(pillarThornCd>0)pillarThornCd=Math.max(0,pillarThornCd-dt);
 if(bInfo&&bInfo.id==='root'&&bInfo.m.hp<=bInfo.m.max*.55){
  for(const [wx,wy,ww,wh] of bInfo.walls){
   const px=wx+ww/2+bInfo.dx,py=wy+wh/2+bInfo.dy;
   if(dist(p,{x:px,y:py})<=30&&pillarThornCd<=0){
    pillarThornCd=.85;wounded(10,ROOT_WITCH,{key:'root',label:'沉殿柱刺',move:'荆棘反噬'});
    popNum(p.x,p.y-24,'🌿 柱刺反噬!','#ff889a',false);
   }
  }
 }
 if(bInfo&&bInfo.id==='corn'&&bInfo.m.hp<=bInfo.m.max*.55){
  bossDropCd-=dt;
  if(bossDropCd<=0){
   bossDropCd=4.0;
   bossDropCrates.push({x:p.x,y:p.y,t:.95,max:.95,state:'warn'});
   Sound.cue('alert');popNum(p.x,p.y-26,'🏗 吊机落箱预警!','#ff96b0',false);
  }
 }
 for(const c of bossDropCrates){
  c.t-=dt;
  if(c.state==='warn'&&c.t<=0){
   c.state='solid';c.t=5.0;
   ring(c.x,c.y,'#ff6e92',34,.40);puff(c.x,c.y,'#e6b2ff',14);addShake(3.8,.22);Sound.cue('kingHit');
   if(dist(c,p)<=24)wounded(22,'corn',{key:'corn',label:'暴走龙门吊',move:'货柜重砸'});
  }else if(c.state==='solid'){
   const dx=p.x-c.x,dy=p.y-c.y,ox=19-Math.abs(dx),oy=16-Math.abs(dy);
   if(ox>0&&oy>0){if(ox<oy)p.x+=dx<0?-ox:ox;else p.y+=dy<0?-oy:oy}
  }
 }
 bossDropCrates=bossDropCrates.filter(c=>c.t>0);

 // 4. High-Pressure / High-Heat Rotating Black-Tide Surge Zone
 if(blackTideZone&&!areaScene){
  const z=blackTideZone;
  if(!z.active){
   z.warn-=dt;
   if(z.warn<=0){z.active=true;Sound.cue('gate');note('☠ 黑潮封区已激活：「'+z.name+'」持续侵蚀，请转战其他港区！',2.6)}
  }else{
   z.life-=dt;
   if(p.x>=z.x0&&p.x<=z.x1&&p.y>=Y0&&p.y<=PORT_Y1){
    z.tick+=dt;
    if(z.tick>=1.35){
     z.tick=0;wounded(8,'',{key:'tide',label:'黑潮封区',move:'高压侵蚀'});
     popNum(p.x,p.y-24,'☠ 黑潮侵蚀! 快转区','#e68cff',false);
    }
   }else z.tick=Math.max(0,z.tick-dt);
   if(z.life<=0){
    const nxt=(z.idx+1)%TIDE_ZONES.length,nz=TIDE_ZONES[nxt];
    blackTideZone={idx:nxt,name:nz.name,x0:nz.x0,x1:nz.x1,warn:3.5,active:false,life:18,tick:0};
    note('☠ 黑潮轮换：即将封锁「'+nz.name+'」（3.5秒预警）！',2.6);
   }
  }
 }
}

/* ================= frostwhale-v17: Dynamic Foreground Weather Atmosphere (Storm Rain / Sea Fog / Boiling Steam) ================= */
function drawWeatherAtmosphere(){
 if(worksQuiet.matches||areaScene||trial||bossRush)return;
 const T=clock;
 const effWeather=(waveWeather==='calm'&&pressure>=2)?'drizzle':waveWeather;
 cx.save();
 if(effWeather==='storm'||effWeather==='drizzle'){
  // Diagonal 2-layer pixel rain streaks (crisp, fast, non-blocking)
  const count=effWeather==='storm'?44:18;
  cx.lineCap='butt';
  for(let i=0;i<count;i++){
   const near=i%3===0;
   const spd=near?340:230,len=near?14:8;
   const rx=((i*97.3-T*spd*.38)%viewW+viewW)%viewW;
   const ry=((i*61.7+T*spd)%viewH+viewH)%viewH;
   cx.strokeStyle=near?'rgba(176,238,255,0.34)':'rgba(130,204,232,0.20)';
   cx.lineWidth=near?1.2:0.9;
   cx.beginPath();cx.moveTo(rx,ry);cx.lineTo(rx-len*.36,ry+len);cx.stroke();
  }
  if(effWeather==='storm'){
   // Occasional subtle distant sky lightning flash + cool storm top tint
   const flashPhase=(T*.62)%4.7;
   if(flashPhase<.14){
    const fa=(.14-flashPhase)/.14*.16;
    cx.fillStyle='rgba(196,240,255,'+fa.toFixed(3)+')';cx.fillRect(0,0,viewW,viewH);
   }
   const sg=cx.createLinearGradient(0,0,0,viewH*.28);
   sg.addColorStop(0,'rgba(20,56,96,0.16)');sg.addColorStop(1,'rgba(20,56,96,0)');
   cx.fillStyle=sg;cx.fillRect(0,0,viewW,viewH*.28);
  }
 }else if(effWeather==='fog'){
  // Slow drifting translucent harbor sea-mist bands (atmospheric without obscuring bullets)
  for(let i=0;i<4;i++){
   const fx=((i*viewW*.38+T*(10+i*4))%(viewW+180))-90;
   const fy=viewH*(.16+i*.22)+Math.sin(T*.45+i)*10;
   const rad=Math.max(viewW*.28,110);
   const fg=cx.createRadialGradient(fx,fy,rad*.15,fx,fy,rad);
   fg.addColorStop(0,'rgba(176,222,226,0.14)');
   fg.addColorStop(0.6,'rgba(148,198,208,0.06)');
   fg.addColorStop(1,'rgba(148,198,208,0)');
   cx.fillStyle=fg;cx.fillRect(fx-rad,fy-rad,rad*2,rad*2);
  }
  for(let i=0;i<14;i++){
   const mx0=((i*89+T*16)%viewW+viewW)%viewW,my0=((i*53+Math.sin(T+i)*12)%viewH+viewH)%viewH;
   cx.fillStyle='rgba(204,242,240,0.22)';cx.fillRect(Math.round(mx0),Math.round(my0),2,1);
  }
 }else if(effWeather==='boil'){
  // Rising orange-amber industrial heat haze & glowing embers along lower harbor
  const bg=cx.createLinearGradient(0,viewH,0,viewH*.68);
  bg.addColorStop(0,'rgba(255,112,62,0.15)');bg.addColorStop(1,'rgba(255,112,62,0)');
  cx.fillStyle=bg;cx.fillRect(0,viewH*.68,viewW,viewH*.32);
  for(let i=0;i<26;i++){
   const ex=((i*73.1+Math.sin(T*1.6+i)*14)%viewW+viewW)%viewW;
   const ey=viewH-((T*(28+(i%5)*7)+i*39)%viewH);
   cx.globalAlpha=.30+.38*Math.sin(T*5+i);
   cx.fillStyle=i%3===0?'#ffe292':i%2?'#ff8c58':'#ff5c6c';
   cx.fillRect(Math.round(ex),Math.round(ey),i%4===0?2:1.5,i%4===0?2:1.5);
  }
 }else{
  // Calm sea-night subtle salt-mist motes
  for(let i=0;i<10;i++){
   const sx=((i*107+T*8)%viewW+viewW)%viewW,sy=((i*71-T*6)%viewH+viewH)%viewH;
   cx.globalAlpha=.14+.10*Math.sin(T*2.2+i);
   cx.fillStyle='#c8f2f0';cx.fillRect(Math.round(sx),Math.round(sy),1.5,1.5);
  }
 }
 cx.restore();
}

/* ================= frostwhale-v18: Harbor Career Archive & Hall of Fame ================= */
const CAREER_KEY='undertow-career-v1';
let careerRecorded=false,careerLapBase={kills:0,breaks:0,dodges:0,bosses:{},recorded:false,histAdded:false};
function freshCareer(){
 return {
  runs:0,wins:0,totalKills:0,totalBreaks:0,totalDodges:0,
  bestHeat:heatBest||0,bestPressure:0,bestScore:0,
  heroes:[0,1,2,3].map(()=>({runs:0,wins:0,best:0,bestHeat:0})),
  bosses:{crab:0,ray:0,eel:0,root:0,corn:0},
  history:[]
 };
}
let careerData=(()=>{
 const base=freshCareer();
 const saved=readJsonKey(CAREER_KEY,null);
 if(!saved)return base;
 return {
  ...base,...saved,
  bestHeat:Math.max(base.bestHeat,saved.bestHeat||0,heatBest||0),
  heroes:[0,1,2,3].map(i=>({...base.heroes[i],...(saved.heroes?.[i]||{})})),
  bosses:{...base.bosses,...(saved.bosses||{})},
  history:Array.isArray(saved.history)?saved.history.slice(0,8):[]
 };
})();
function saveCareer(){try{localStorage.setItem(CAREER_KEY,JSON.stringify(careerData))}catch{}}
function recordCareerRun(win,isRush=false){
 if(careerRecorded||trainingMode||trial)return;
 careerRecorded=true;
 const c=careerData,hl=heatLevel(),hs=c.heroes[hero]||(c.heroes[hero]={runs:0,wins:0,best:0,bestHeat:0});
 const firstInRun=!careerLapBase.recorded;
 const dk=Math.max(0,(kills||0)-careerLapBase.kills);
 const db=Math.max(0,(runStats.bossBreaks||0)-careerLapBase.breaks);
 const dd=Math.max(0,(runStats.perfectDodges||0)-careerLapBase.dodges);
 careerLapBase.kills=Math.max(careerLapBase.kills,kills||0);
 careerLapBase.breaks=Math.max(careerLapBase.breaks,runStats.bossBreaks||0);
 careerLapBase.dodges=Math.max(careerLapBase.dodges,runStats.perfectDodges||0);
 if(firstInRun){c.runs++;hs.runs++;if(win){c.wins++;hs.wins++}}
 c.totalKills+=dk;
 c.totalBreaks+=db;
 c.totalDodges+=dd;
 c.bestScore=Math.max(c.bestScore,score||0);
 if(win){
  c.bestHeat=Math.max(c.bestHeat,hl);
  c.bestPressure=Math.max(c.bestPressure,pressure||0);
 }
 hs.best=Math.max(hs.best,score||0);
 if(win)hs.bestHeat=Math.max(hs.bestHeat,hl);
 if(runStats.bossesSlain)for(const bk of runStats.bossesSlain){
  if(c.bosses[bk]!=null&&!careerLapBase.bosses[bk]){c.bosses[bk]++;careerLapBase.bosses[bk]=1}
 }
 const tag=isRush?'⚔ 首领巡检':dailyRun?'📅 每日险潮':(hl>0?('☠ 热度 '+hl+(pressure>0?'·压'+pressure:'')):pressure>0?('高压 '+pressure):(difficulty==='hard'?'险潮':'标准'));
 const d=new Date(),ds=String(d.getMonth()+1).padStart(2,'0')+'/'+String(d.getDate()).padStart(2,'0')+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
 const entry={at:ds,hero,win:!!win,tag,score:score||0,kills:kills||0,build:computeBuildTitle(),curses:bloodCurses||0};
 if(careerLapBase.histAdded&&c.history.length)c.history[0]=entry;
 else{c.history.unshift(entry);careerLapBase.histAdded=true;if(c.history.length>8)c.history.length=8}
 careerLapBase.recorded=true;
 saveCareer();
 submitSurvivalScore({
  score:score||0,hard:difficulty==='hard',win:!!win,isRush:!!isRush,isDaily:!!dailyRun,
  heat:hl,pressure:pressure||0,hero,kills:dk,
  rushMs:isRush&&win&&bossRush?Math.round(bossRush.elapsed*1000):0,
  dailyKey:dailyRun?Number(String(dailyRun.key||'').replace(/-/g,''))||0:0,
  wins:c.wins||0,runs:c.runs||0,totalKills:c.totalKills||0,
  syncOnly:!firstInRun,
  build:computeBuildTitle()
 });
}
function openCareer(){
 if(mode!=='menu'&&mode!=='won'&&mode!=='lost'&&mode!=='pause')return;
 renderCareer();
 $('over').hidden=true;$('careerSheet').hidden=false;
}
function closeCareer(){$('careerSheet').hidden=true;$('over').hidden=false}
function renderCareer(){
 const body=$('careerBody');if(!body)return;
 const c=careerData;
 const wr=c.runs>0?Math.round(100*c.wins/c.runs)+'%':'—';
 const kpis=[
  ['出战 / 胜率',c.runs+' 局 · '+wr],
  ['生涯总击杀',c.totalKills.toLocaleString('zh-CN')],
  ['最高通关热度',c.bestHeat>0?('☠ 热 '+c.bestHeat):'—'],
  ['最高高压层数',c.bestPressure>0?('高压 '+c.bestPressure):'—'],
  ['累计首领破防',String(c.totalBreaks)+' 次'],
  ['累计极限闪避',String(c.totalDodges)+' 次']
 ];
 const heroHtml=[0,1,2,3].map(i=>{
  const hs=c.heroes[i],hwr=hs.runs>0?Math.round(100*hs.wins/hs.runs)+'%':'—';
  return '<div class="careerHeroCard" style="--hc:'+projColor[i]+'"><header><strong>'+heroes[i][0]+'</strong><em>胜率 '+hwr+'</em></header><small>出战 '+hs.runs+' · 通关 '+hs.wins+' · 最高 '+hs.best.toLocaleString('zh-CN')+(hs.bestHeat>0?' · ☠热'+hs.bestHeat:'')+'</small></div>';
 }).join('');
 const bossList=[['crab','裂壳蟹王'],['ray','回声电鳐'],['eel','裂潮骨鳗'],['root','藤根主母'],['corn','糯玉米']];
 const bossHtml=bossList.map(([k,nm])=>'<div class="careerBossChip"><span>'+nm+'</span><b>'+(c.bosses[k]||0)+'</b></div>').join('');
 const histHtml=c.history.length?c.history.map(h=>'<div class="careerRow"><span class="crBadge '+(h.win?'win':'loss')+'">'+(h.win?'通关':'阵亡')+'</span><div class="crMain"><strong>'+heroes[h.hero][0]+' · '+h.tag+(h.curses>0?' · 🩸×'+h.curses:'')+'</strong><small>'+h.build+' · 击破 '+h.kills+' · '+h.at+'</small></div><div class="crScore">'+h.score.toLocaleString('zh-CN')+'</div></div>').join(''):'<div class="careerEmpty">暂无历史对局记录，完成首场行动后将自动归档至荣誉殿堂。</div>';
 body.innerHTML=
  '<div class="careerKpi">'+kpis.map(([k,v])=>'<div class="careerStat"><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div>'+
  '<div class="careerSecTitle"><span>👥 四位队员履历</span><span>最高分 '+c.bestScore.toLocaleString('zh-CN')+'</span></div>'+
  '<div class="careerHeroes">'+heroHtml+'</div>'+
  '<div class="careerSecTitle"><span>👑 五大首领讨伐榜</span><span>'+(rushBestSec>0?('⚔ 巡检最快 '+fmtRushTime(rushBestSec)):'首领巡检待挑战')+'</span></div>'+
  '<div class="careerBosses">'+bossHtml+'</div>'+
  '<div class="careerSecTitle"><span>🗂 最近 8 局战史</span><span>本地永久归档</span></div>'+
  '<div class="careerHist">'+histHtml+'</div>';
}

/* ================= frostwhale-v19: Global Whale Hall Leaderboard Integration ================= */
const SURVIVAL_CLOUD_API='https://whale-cloud.2441736283bb.workers.dev';
let rankCurrentBy='score',rankLoading=false;
function rankEsc(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function rankAvatarUrl(raw){
 try{
  const u=new URL(raw);
  if(u.origin!=='https://cdn.discordapp.com'||u.username||u.password||u.hash)return '';
  if(/^\/avatars\/\d{17,20}\/(?:a_)?[a-f0-9]{32}\.png$/.test(u.pathname)&&(u.search===''||u.search==='?size=64'||u.search==='?size=128'))return u.href;
  if(/^\/embed\/avatars\/[0-5]\.png$/.test(u.pathname)&&u.search==='')return u.href;
 }catch{}
 return '';
}
function readHubSession(){
 if(location.protocol==='file:')return {loggedIn:false,username:'',token:'',apiUrl:SURVIVAL_CLOUD_API};
 try{
  if(window.WhaleDC&&typeof WhaleDC.getSession==='function'){
   const s=WhaleDC.getSession();
   if(s&&s.loggedIn&&s.username&&s.token)return {loggedIn:true,username:String(s.username),token:String(s.token),apiUrl:String(s.apiUrl||SURVIVAL_CLOUD_API).replace(/\/+$/,'')};
  }
  const c=JSON.parse(localStorage.getItem('whale_cloud_cfg_v1')||'null');
  if(c&&c.username&&c.token)return {loggedIn:true,username:String(c.username),token:String(c.token),apiUrl:String(c.apiUrl||SURVIVAL_CLOUD_API).replace(/\/+$/,'')};
 }catch{}
 return {loggedIn:false,username:'',token:'',apiUrl:SURVIVAL_CLOUD_API};
}
async function submitSurvivalScore(payload,silent=true){
 const ses=readHubSession();
 if(!ses.loggedIn||!ses.token)return {ok:false,guest:true};
 try{
  const res=await fetch(ses.apiUrl+'/api/survival/submit',{
   method:'POST',
   headers:{'Content-Type':'application/json',Authorization:'Bearer '+ses.token},
   body:JSON.stringify(payload)
  });
  const data=await res.json().catch(()=>null);
  if(data&&data.ok){
   if(!silent)note('🏆 战绩已同步至鲸渊全服排行榜！',2.2);
   return data;
  }
  return data||{ok:false};
 }catch{return {ok:false}}
}
async function syncLocalRecordToCloud(){
 const ses=readHubSession();
 if(!ses.loggedIn){note('请先前往鲸渊游戏厅使用 Discord 登录',2.2);return}
 const c=careerData;
 const bestLocal=Math.max(c.bestScore||0,Number(localStorage.getItem(RECORD_KEYS.hard)||0)||0,Number(localStorage.getItem(RECORD_KEYS.normal)||0)||0);
 const rushMs=rushBestSec>0?Math.round(rushBestSec*1000):0;
 const hlBest=Math.max(c.bestHeat||0,heatBest||0);
 const dInfo=getTodayDailyInfo(),dRec=dailyArchive[dInfo.key];
 const hasDaily=!!(dRec&&dRec.best>0);
 if(!bestLocal&&!rushMs&&!hlBest&&!hasDaily){note('本地暂无可上传的战绩纪录，先完成一局吧！',2.2);return}
 let r=null;
 if(bestLocal||rushMs||hlBest){
  r=await submitSurvivalScore({
   score:bestLocal,hard:true,win:hlBest>0||c.wins>0||rushMs>0||c.bestPressure>0,isRush:rushMs>0,isDaily:false,
   heat:hlBest,pressure:c.bestPressure||0,hero,kills:0,rushMs,
   wins:c.wins||0,runs:c.runs||0,totalKills:c.totalKills||0,
   build:c.history?.[0]?.build||'霜鲸巡检员',syncOnly:true
  },hasDaily);
 }
 if(hasDaily){
  const rd=await submitSurvivalScore({
   score:dRec.best,hard:true,win:!!dRec.won,isRush:false,isDaily:true,
   dailyKey:dInfo.seed,heat:0,pressure:0,hero,kills:0,
   wins:c.wins||0,runs:c.runs||0,totalKills:c.totalKills||0,
   build:c.history?.[0]?.build||'霜鲸巡检员',syncOnly:true
  },false);
  if(!r||!r.ok)r=rd;
 }
 if(r&&r.ok)loadRankBoard(rankCurrentBy);
 else note('同步失败：'+(r?.error||'请稍后再试'),2.4);
}
function openRank(by='score'){
 if(mode!=='menu'&&mode!=='won'&&mode!=='lost'&&mode!=='pause')return;
 $('over').hidden=true;$('rankSheet').hidden=false;
 loadRankBoard(by);
}
function closeRank(){$('rankSheet').hidden=true;$('over').hidden=false;if(location.hash==='#rank')try{history.replaceState(null,'',location.pathname+location.search)}catch{}}
function fmtRankName(r){return r.discordName||r.discordGlobalName||r.discordUsername||r.nickname||r.username||'匿名队员'}
async function loadRankBoard(by='score'){
 rankCurrentBy=by;
 for(const btn of $('rankTabs').querySelectorAll('button[data-by]')){
  btn.setAttribute('aria-pressed',String(btn.dataset.by===by));
 }
 const listEl=$('rankList'),meEl=$('rankMeBar');
 if(!listEl||!meEl)return;
 const ses=readHubSession();
 meEl.innerHTML=ses.loggedIn
  ?('<span>已连接鲸渊账号：<strong>'+rankEsc(ses.username)+'</strong> · 正在查询排名…</span><button type="button" class="rankSyncBtn" id="rankSyncNow">📤 同步本地纪录</button>')
  :('<span>当前为本地游客模式，登录后每局自动参与全服冲榜</span><a href="/hub/#games">前往游戏厅登录 →</a>');
 if($('rankSyncNow'))$('rankSyncNow').onclick=syncLocalRecordToCloud;
 listEl.innerHTML='<div class="careerEmpty">正在拉取鲸渊全服排行榜…</div>';
 rankLoading=true;
 try{
  const headers=ses.loggedIn?{Authorization:'Bearer '+ses.token}:{};
  const res=await fetch(ses.apiUrl+'/api/survival/leaderboard?by='+encodeURIComponent(by),{method:'GET',headers,cache:'no-store'});
  const data=await res.json().catch(()=>null);
  rankLoading=false;
  if(!data||!data.ok){
   listEl.innerHTML='<div class="careerEmpty">暂时无法连接全服榜：'+rankEsc(data?.error||'网络波动，请稍后刷新')+'</div>';
   return;
  }
  const rows=Array.isArray(data.list)?data.list:[];
  if(ses.loggedIn){
   const me=data.me;
   const myRankTxt=me&&me.rank?('当前全服 <strong>第 '+me.rank+' 名</strong> / 共 '+data.totalCount+' 人'):('暂未进入本榜（共 '+data.totalCount+' 人上榜）');
   meEl.innerHTML='<span>'+rankEsc(me?fmtRankName(me):ses.username)+' · '+myRankTxt+'</span><button type="button" class="rankSyncBtn" id="rankSyncNow">📤 同步本地纪录</button>';
   if($('rankSyncNow'))$('rankSyncNow').onclick=syncLocalRecordToCloud;
  }else{
   meEl.innerHTML='<span>当前共 <strong>'+data.totalCount+'</strong> 位巡检员上榜 · 登录后自动冲击全服排名</span><a href="/hub/#games">前往游戏厅登录 →</a>';
  }
  if(!rows.length){
   listEl.innerHTML='<div class="careerEmpty">本榜虚位以待，成为首位登顶霜鲸港全服榜的巡检员吧！</div>';
   return;
  }
  const renderRow=r=>{
   const isMe=ses.loggedIn&&r.username===ses.username;
   const nm=fmtRankName(r),av=rankAvatarUrl(r.discordAvatarUrl||'');
   const heroIdx=by==='rush'?r.rushHero:by==='daily'?r.dailyHero:r.bestHero;
   const heroName=heroes[heroIdx]?.[0]||'汐鲸';
   const posCls=r.rank===1?' p1':r.rank===2?' p2':r.rank===3?' p3':'';
   let mainVal='',subVal='',hotCls='';
   if(by==='rush'){
    mainVal=fmtRushTime((r.rushBestMs||0)/1000);subVal='⚔ 巡检通关 · '+heroName;
   }else if(by==='heat'){
    mainVal=(r.bestHeat>0?('☠ 热 '+r.bestHeat):'高压 '+r.bestPressure);
    subVal=(r.bestPressure>0?('高压 '+r.bestPressure+' · '):'')+r.bestScore.toLocaleString('zh-CN')+' 分';
    if(r.bestHeat>=10)hotCls=' hot';
   }else if(by==='daily'){
    mainVal=r.dailyScore.toLocaleString('zh-CN');subVal=(r.dailyWin?'✦ 通关':'挑战')+' · '+heroName;
   }else{
    mainVal=r.bestScore.toLocaleString('zh-CN');
    subVal=(r.bestHeat>0?'☠热'+r.bestHeat+' ':'')+(r.bestPressure>0?'压'+r.bestPressure+' ':'')+heroName;
   }
   const subLine=(r.bestBuild?rankEsc(r.bestBuild)+' · ':'')+'通关 '+(r.wins||0)+' 局 · 击破 '+(r.totalKills||0).toLocaleString('zh-CN');
   return '<div class="rankRow'+(isMe?' isMe':'')+'"><span class="rankPos'+posCls+'">#'+r.rank+'</span><span class="rankAv">'+(av?'<img src="'+av+'" alt="" referrerpolicy="no-referrer" decoding="async">':rankEsc(nm.slice(0,2)))+'</span><div class="rankInfo"><strong>'+rankEsc(nm)+(isMe?'（我）':'')+'</strong><small>'+subLine+'</small></div><div class="rankVal"><b>'+mainVal+'</b><em class="'+hotCls+'">'+subVal+'</em></div></div>';
  };
  let html=rows.map(renderRow).join('');
  if(data.me&&data.me.rank&&!rows.some(x=>x.username===data.me.username)){
   html+='<div class="careerSecTitle"><span>我的全服排名</span></div>'+renderRow(data.me);
  }
  listEl.innerHTML=html;
 }catch{
  rankLoading=false;
  listEl.innerHTML='<div class="careerEmpty">连接鲸渊全服榜失败，请检查网络后点击「↻ 刷新」。</div>';
 }
}

charTex.onload=()=>{try{prepareHeroAtlas()}catch(e){console.warn('玩家图层保持原样',e)}init();$('go').disabled=false;};charTex.onerror=()=>{$('sub').textContent='角色资源未能解码，请使用支持 WebP 的浏览器打开。'};charTex.src="./media/four-heroes-r1.webp";