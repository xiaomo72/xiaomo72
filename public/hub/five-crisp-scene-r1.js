(()=>{
'use strict';
const ring=document.querySelector('.cast-ring'),can=ring.firstElementChild,ctx=can.getContext('2d'),roles=[{"id":"xijing","name":"汐鲸","x":0.475,"y":0.463,"h":0.397,"f":{"0":{"ax":69,"ay":212,"w":142,"h":212,"u":2,"v":2,"a":0},"1":{"ax":67,"ay":206,"w":154,"h":206,"u":2,"v":2,"a":1},"6":{"ax":80,"ay":212,"w":152,"h":212,"u":160,"v":2,"a":1},"7":{"ax":79,"ay":211,"w":173,"h":211,"u":316,"v":2,"a":1},"10":{"ax":88,"ay":212,"w":206,"h":212,"u":493,"v":2,"a":1},"16":{"ax":80,"ay":209,"w":164,"h":209,"u":703,"v":2,"a":1},"24":{"ax":81,"ay":198,"w":156,"h":198,"u":871,"v":2,"a":1},"26":{"ax":107,"ay":199,"w":254,"h":199,"u":1031,"v":2,"a":1},"28":{"ax":98,"ay":205,"w":166,"h":205,"u":1289,"v":2,"a":1}},"ref":212},{"id":"xinglong","name":"星龙","x":0.7,"y":0.461,"h":0.418,"f":{"0":{"ax":77,"ay":204,"w":160,"h":204,"u":148,"v":2,"a":0},"1":{"ax":87,"ay":204,"w":156,"h":204,"u":2,"v":218,"a":1},"6":{"ax":103,"ay":196,"w":178,"h":196,"u":162,"v":218,"a":1},"7":{"ax":87,"ay":197,"w":182,"h":197,"u":344,"v":218,"a":1},"10":{"ax":90,"ay":194,"w":224,"h":194,"u":530,"v":218,"a":1},"16":{"ax":87,"ay":203,"w":187,"h":203,"u":758,"v":218,"a":1},"24":{"ax":85,"ay":191,"w":175,"h":191,"u":949,"v":218,"a":1},"26":{"ax":108,"ay":194,"w":245,"h":194,"u":1128,"v":218,"a":1},"28":{"ax":101,"ay":188,"w":193,"h":188,"u":2,"v":426,"a":1}},"ref":204},{"id":"wenchun","name":"问春","x":0.913,"y":0.425,"h":0.374,"f":{"0":{"ax":71.6,"ay":260,"w":159,"h":260,"u":312,"v":2,"a":0},"1":{"ax":71.4,"ay":259,"w":159,"h":259,"u":199,"v":426,"a":1},"2":{"ax":70.1,"ay":264,"w":144,"h":264,"u":362,"v":426,"a":1},"3":{"ax":70,"ay":264,"w":147,"h":264,"u":510,"v":426,"a":1},"5":{"ax":74,"ay":205,"w":154,"h":205,"u":661,"v":426,"a":1},"6":{"ax":76.5,"ay":271,"w":151,"h":271,"u":819,"v":426,"a":1},"7":{"ax":75.3,"ay":255,"w":174,"h":255,"u":974,"v":426,"a":1},"8":{"ax":70.1,"ay":264,"w":144,"h":264,"u":1152,"v":426,"a":1},"9":{"ax":93.4,"ay":237,"w":192,"h":237,"u":1300,"v":426,"a":1}},"ref":260},{"id":"xingmao","name":"星猫","x":0.558,"y":0.968,"h":0.696,"f":{"0":{"ax":68,"ay":213,"w":156,"h":213,"u":475,"v":2,"a":0},"1":{"ax":66,"ay":211,"w":148,"h":211,"u":2,"v":701,"a":1},"2":{"ax":57,"ay":203,"w":164,"h":203,"u":154,"v":701,"a":1},"3":{"ax":105,"ay":213,"w":152,"h":213,"u":322,"v":701,"a":1},"4":{"ax":74,"ay":171,"w":160,"h":171,"u":478,"v":701,"a":1},"6":{"ax":82,"ay":207,"w":159,"h":207,"u":642,"v":701,"a":1},"7":{"ax":100,"ay":207,"w":175,"h":207,"u":805,"v":701,"a":1},"8":{"ax":71,"ay":207,"w":149,"h":207,"u":984,"v":701,"a":1},"9":{"ax":57,"ay":209,"w":190,"h":209,"u":1137,"v":701,"a":1},"11":{"ax":96,"ay":204,"w":162,"h":204,"u":1331,"v":701,"a":1},"16":{"ax":85,"ay":207,"w":164,"h":207,"u":2,"v":918,"a":1},"17":{"ax":68,"ay":172,"w":159,"h":172,"u":170,"v":918,"a":1},"21":{"ax":90,"ay":161,"w":154,"h":161,"u":333,"v":918,"a":1},"23":{"ax":43,"ay":162,"w":186,"h":162,"u":491,"v":918,"a":1},"28":{"ax":103,"ay":202,"w":172,"h":202,"u":681,"v":918,"a":1}},"ref":213},{"id":"feiyu","name":"绯语","x":0.842,"y":0.968,"h":0.704,"f":{"0":{"ax":77,"ay":199,"w":152,"h":199,"u":635,"v":2,"a":0},"1":{"ax":67,"ay":199,"w":147,"h":199,"u":857,"v":918,"a":1},"2":{"ax":74,"ay":195,"w":165,"h":195,"u":1008,"v":918,"a":1},"3":{"ax":94,"ay":200,"w":149,"h":200,"u":1177,"v":918,"a":1},"6":{"ax":86,"ay":201,"w":156,"h":201,"u":1330,"v":918,"a":1},"7":{"ax":90,"ay":198,"w":180,"h":198,"u":2,"v":1129,"a":1},"8":{"ax":63,"ay":204,"w":146,"h":204,"u":186,"v":1129,"a":1},"9":{"ax":68,"ay":204,"w":203,"h":204,"u":336,"v":1129,"a":1},"10":{"ax":81,"ay":199,"w":207,"h":199,"u":543,"v":1129,"a":1},"11":{"ax":91,"ay":201,"w":170,"h":201,"u":754,"v":1129,"a":1},"16":{"ax":77,"ay":203,"w":165,"h":203,"u":928,"v":1129,"a":1},"17":{"ax":84,"ay":164,"w":173,"h":164,"u":1097,"v":1129,"a":1},"21":{"ax":84,"ay":160,"w":159,"h":160,"u":1274,"v":1129,"a":1},"24":{"ax":82,"ay":177,"w":156,"h":177,"u":2,"v":1337,"a":1},"26":{"ax":89,"ay":197,"w":207,"h":197,"u":162,"v":1337,"a":1},"27":{"ax":89,"ay":186,"w":196,"h":186,"u":373,"v":1337,"a":1},"28":{"ax":100,"ay":198,"w":177,"h":198,"u":573,"v":1337,"a":1}},"ref":199}],uris=["/hub/five-crisp-still-r1.webp", "/hub/five-crisp-action-r1.webp"];
const im=[],rm=matchMedia('(prefers-reduced-motion:reduce)'),tau=Math.PI*2,len=7.2;
let vis=false,ready=false,loading=false,raf=0,t=0,last=0,w=0,h=0;
const lerp=(a,b,u)=>a+(b-a)*u,cl=x=>Math.max(0,Math.min(1,x)),ease=x=>1-(1-cl(x))**2*(1+2*cl(x)), env=(t,a,b,c,d)=>t<a||t>d?0:t<b?ease((t-a)/(b-a)):t<c?1:1-ease((t-c)/(d-c));
const paths=[
 [[0,0],[.55,1],[1.2,0],[2.0,6],[2.26,24],[2.55,10],[2.75,26],[2.93,7],[3.15,6],[3.35,0],[4.4,1],[5.05,0],[6.03,16],[6.45,6],[6.74,0]],
 [[0,0],[.48,1],[.93,0],[2.45,6],[2.70,16],[2.98,28],[3.14,16],[3.48,1],[4.1,0],[4.96,6],[5.17,24],[5.45,10],[5.69,26],[5.85,7],[6.1,6],[6.34,0]],
 [[0,0],[.54,1],[1.2,0],[2.1,2],[2.38,3],[2.54,2],[2.73,0],[3.64,1],[4.30,0],[5.40,3],[5.57,5],[5.73,6],[5.88,9],[6.08,8],[6.28,3],[6.51,0]],
 [[0,0],[.23,1],[.52,2],[.68,3],[.83,6],[.95,7],[1.08,6],[1.21,8],[1.32,9],[1.48,8],[1.59,6],[1.77,3],[1.93,1],[2.10,0],[2.63,6],[2.91,16],[3.15,17],[3.44,21],[3.61,17],[3.79,1],[3.99,0],[4.38,2],[4.53,3],[4.69,6],[4.83,7],[5.00,16],[5.17,11],[5.39,28],[5.55,16],[5.75,1],[5.99,0],[6.65,1],[6.98,0]],
 [[0,0],[.37,1],[.71,6],[.88,16],[1.20,17],[1.43,16],[1.63,6],[1.83,0],[2.09,1],[2.32,6],[2.58,24],[2.94,10],[3.12,26],[3.35,7],[3.55,6],[3.73,0],[4.21,3],[4.40,2],[4.59,6],[4.77,16],[4.94,8],[5.11,9],[5.28,8],[5.56,6],[5.78,3],[6.08,1],[6.37,0]]
];
const pick=(p,a)=>{let k=a[0][1];for(const i of a){if(p<i[0])break;k=i[1]}return k};
const tx=[.464,.680,.933],orient=[1,-1,-1,1,-1],S=Math.sin;
function circle(x,y,s,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,s,0,tau);ctx.fill()}
function impact(x,y,p,block){if(p<0||p>1)return;ctx.save();ctx.translate(x,y);ctx.globalAlpha=Math.min(1,(1-p)*2.2);let u=ease(p);if(block){
 ctx.strokeStyle='#c9ffff';ctx.lineWidth=h*(.006-.002*p);ctx.beginPath();ctx.ellipse(0,0,h*(.012+.055*u),h*(.036+.055*u),-.37,-1.72,1.45);ctx.stroke()}
 for(let i=0;i<6;i++){let a=.32+i*tau/6+(block?.25:0),s=h*(.016+.065*u)*(i%2?.78:1);ctx.save();ctx.rotate(a);ctx.fillStyle=i%2?'#ffdf9a':(block?'#e8ffff':'#fff1fb');ctx.beginPath();ctx.moveTo(s*.24,0);ctx.lineTo(s,-h*.006);ctx.lineTo(s+h*.022*(1-p),0);ctx.lineTo(s,h*.006);ctx.fill();ctx.restore()}ctx.restore()}
function bolt(t,a,b,x0,y0,x1,y1,colors,book=false){
 if(t<a||t>b)return;let u=cl((t-a)/(b-a));let x=lerp(x0,x1,u),y=lerp(y0,y1,u)-h*.036*S(u*Math.PI);ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(y1-y0,x1-x0));let v=h*(book?.025:.019);
 ctx.globalAlpha=Math.min(1,.30+S(Math.PI*u)*1.3);ctx.strokeStyle=colors[0];ctx.lineWidth=v*.43;ctx.beginPath();ctx.moveTo(-5*v,0);ctx.quadraticCurveTo(-2*v,-v*.6,.6*v,0);ctx.stroke();
 if(book){ctx.rotate(-.13+u*.52);ctx.fillStyle='#ffe69f';ctx.fillRect(-.92*v,-.68*v,v*1.9,v*1.35);ctx.fillStyle=colors[0];ctx.fillRect(-.58*v,-.20*v,1.25*v,.18*v);ctx.fillRect(-.58*v,.18*v,.92*v,.14*v)}
 else{circle(0,0,v,colors[0]);circle(-v*.12,-v*.17,v*.50,colors[1])}
 ctx.restore()
}
// Keep a one-to-one cached device-pixel bitmap per pose; no fractional atlas lookups while moving.
const samples=new Map();
function cel(imag,f,sc){
 const targetH=Math.max(1,Math.round(f.h*sc)),targetW=Math.max(1,Math.round(f.w*sc)),key=[f.a,f.u,f.v,targetW,targetH].join('/');
 let pic=samples.get(key);if(pic)return pic;
 pic=document.createElement('canvas');pic.width=targetW;pic.height=targetH;
 const brush=pic.getContext('2d');brush.imageSmoothingEnabled=sc<1;brush.imageSmoothingQuality='high';
 brush.drawImage(imag,f.u,f.v,f.w,f.h,0,0,targetW,targetH);samples.set(key,pic);return pic;
}
function draw(now){
 if(!im[0]||!w||!h)return;
 const calm=rm.matches||!ready;let p=calm?0:((now%len)+len)%len,compact=w/h<2.8;
 ctx.clearRect(0,0,w,h);ctx.imageSmoothingEnabled=false;
 const mid=w*(compact?.715:.71), dg=Math.min(w*(compact?.275:.29),h*1.10);
 const near=h*.38,close=dg-near;const A=env(p,.52,.97,1.42,1.94),B=env(p,4.34,4.83,5.26,5.92);
 let baseL=mid-dg*.5,baseR=mid+dg*.5;
 const xs=[w*tx[0],w*tx[1],w*tx[2],baseL+close*(A*.78+B*.56)-h*.048*env(p,3.08,3.29,3.51,3.89),baseR-close*(A*.22+B*.44)+h*.023*env(p,.99,1.09,1.18,1.32)];
 const ys=roles.map((r,i)=>[.463,.478,.492,.968,.968][i]*h);if(compact){xs[0]-=.005*w;xs[1]+=.004*w;xs[2]-=.005*w}
 let backSwing=env(p,5.44,5.85,6.02,6.41);
 xs[2]-=backSwing*h*.079;
 const lifts=[0,0,h*backSwing*.055,0,0];let scale=roles.map((r,i)=>r.h*h/r.ref*(compact?1.0:1.065));
 function render(i){const role=roles[i];let key=pick(p,paths[i]);let f=role.f[key]||role.f[0];if(!im[f.a])f=role.f[0];let sc=scale[i], x=xs[i],y=ys[i]-lifts[i];
 const phase=calm?0:(1+S(p*tau*(i%2?3:2)/len+i))*h*.0017;
 let facing=i===1&&p>=4.09&&p<6.66?1:orient[i];
 ctx.save();ctx.fillStyle=i<3?'rgba(26,12,59,.33)':'rgba(19,9,46,.40)';ctx.beginPath();ctx.ellipse(x,ys[i]+h*.005,h*role.h*.215*(1-.28*(i===2?backSwing:0)),h*role.h*.031,0,0,tau);ctx.fill();
 const art=cel(im[f.a],f,sc),ax=Math.round(f.ax*art.width/f.w),ay=Math.round(f.ay*art.height/f.h);
 const side=(facing===1?ax:art.width-ax),margin=Math.ceil(.012*h);
 const drawnX=Math.min(Math.max(x,margin+side),w-margin-(art.width-side));
 const drawnY=Math.min(Math.max(y-phase,margin+ay),h-margin-(art.height-ay));
 ctx.translate(Math.round(drawnX),Math.round(drawnY));ctx.scale(facing,1);
 ctx.drawImage(art,-Math.round(f.ax*art.width/f.w),-Math.round(f.ay*art.height/f.h));ctx.restore()}
 for(let i=0;i<3;i++)render(i);
 bolt(p,2.68,2.98,xs[0]+h*.14,ys[0]-h*.17,xs[1]-h*.10,ys[1]-h*.18,['#54d7ed','#eaffff']);
 impact(xs[1]-h*.10,ys[1]-h*.18,(p-2.98)/.24,true);
 bolt(p,5.62,5.91,xs[1]+h*.12,ys[1]-h*.18,xs[2]-h*.08,ys[2]-h*.22-lifts[2],['#bb8bff','#f6edff']);
 impact(xs[2]-h*.08,ys[2]-h*.22-lifts[2],(p-5.91)/.20,true);
 render(3);render(4);
 // Match sparks to the defender, not to a fixed point on the decoration.
 impact(xs[4]-.13*h,ys[4]-.35*h,(p-.975)/.19,true);
 impact(xs[4]-.13*h,ys[4]-.32*h,(p-1.34)/.20,true);
 bolt(p,3.02,3.25,xs[4]-.24*h,ys[4]-.34*h,xs[3]+.13*h,ys[3]-.22*h,['#f4a657','#fff9cf'],true);
 impact(xs[3]+.13*h,ys[3]-.22*h,(p-3.25)/.23,true);
 impact(xs[4]-.12*h,ys[4]-.33*h,(p-4.84)/.17,true);
 impact(xs[3]+.125*h,ys[3]-.37*h,(p-5.12)/.20,false);
}
function fit(){let b=ring.getBoundingClientRect();if(!b.width||!b.height)return;
 let d=Math.min(devicePixelRatio||1,4,2200/b.width),nw=Math.round(b.width*d),nh=Math.round(b.height*d);
 if(nw!==w||nh!==h){samples.clear();can.width=w=nw;can.height=h=nh;}draw(t)}
function tick(s){raf=0;if(!vis||document.hidden||rm.matches||!ready)return;if(last)t=(t+Math.min(.08,(s-last)/1000))%len;last=s;draw(t);raf=requestAnimationFrame(tick)}
function state(){if(vis&&!document.hidden&&!rm.matches&&ready){if(!raf){last=0;raf=requestAnimationFrame(tick)}}else{if(raf)cancelAnimationFrame(raf);raf=0;last=0;draw(rm.matches?0:t)}
 if(vis&&!loading&&im[0]&&!rm.matches&&!navigator.connection?.saveData){loading=true;const img=new Image;img.onload=()=>{im[1]=img;ready=true;state()};img.src=uris[1]}}
new ResizeObserver(fit).observe(ring);window.addEventListener('resize',fit);new IntersectionObserver(([e])=>{vis=e.isIntersecting;state()},{rootMargin:'20px'}).observe(ring);
document.addEventListener('visibilitychange',state);rm.addEventListener('change',state);
const stillIm=new Image;stillIm.onload=()=>{im[0]=stillIm;fit();state()};stillIm.src=uris[0];
})();
