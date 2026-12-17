/* Local pigment animation. Art is sampled from the same atlas already shown by the museum. */
const MuseumFX=(()=>{
 const names={whale_tiara:'鲸影游弋',whale_song:'螺谷鱼群',heart_of_whale:'双拍鲸息',star_crown:'金冠拂光',eternal_pocket:'鲸歌走秒',azure_teardrop:'泪晶游光',open_weights:'碑内回流'};
 const R={
  whale_tiara:[
   'M25 20Q28 27 40 28Q48 29 49 39L44 49Q40 44 32 40Q20 33 25 20Z',
   'M76 20Q73 27 62 28Q53 28 51 39L55 49Q58 43 68 40Q80 32 76 20Z',
   'M50 44L53 51 62 54 53 57 50 67 47 57 39 54 47 51Z',
   'M8 68Q10 56 27 52Q41 50 44 46L41 55Q24 55 9 70ZM91 68Q88 58 73 52Q59 50 56 46L59 55Q75 55 91 70Z',
   'M0 0H100V32L86 30 82 23 78 17 72 18 66 22 56 22 54 15 47 15 45 21 36 22 30 18 22 19 18 28 0 37Z',
   'M0 81Q29 76 49 81Q73 77 100 79V100H0Z'
  ],
  whale_song:[
   'M14 10Q19 12 21 20Q38 18 42 27Q39 37 27 46Q18 47 15 41Q10 28 18 19Z',
   'M24 44Q39 31 50 29L62 31Q49 37 42 55Q39 65 49 72Q29 61 24 44Z',
   'M46 54Q51 42 60 32Q68 27 70 33Q78 35 78 39Q85 42 80 50Q83 56 79 62Q80 68 74 71Q75 76 68 79Q68 86 56 91Q61 82 57 72Q46 67 46 54Z',
   'M48 58A8.4 8.4 0 1 0 64.8 58A8.4 8.4 0 1 0 48 58Z',
   'M22 0H100V85Q86 89 71 91L74 80 80 71 84 63 88 45 81 35 76 35 72 29 66 26 56 25 48 21 37 19 32 13 22 9Z',
   'M0 66 17 65 34 72 50 79 51 88 49 94Q61 93 72 91L100 85V100H0Z'
  ],
  heart_of_whale:[
   'M9 39Q8 23 25 15Q38 8 49 25Q56 15 73 15Q93 18 91 38Q92 55 77 65Q66 76 49 84Q34 75 22 60Q10 55 9 39Z',
   'M25 43Q31 37 45 42Q54 48 63 43Q65 39 63 34Q69 34 71 38Q75 31 82 33Q79 40 73 41Q68 51 60 55Q48 66 37 58Q29 57 25 43Z'
  ],
  star_crown:[
   'M50 1L53 10 63 10 55 16 58 24 50 19 42 24 45 16 37 10 47 10Z',
   'M13 68Q6 54 12 42Q15 30 23 26Q33 20 46 29L42 33Q29 24 23 32Q13 44 17 59ZM87 68Q94 54 88 42Q85 30 77 26Q67 20 54 29L58 33Q71 24 77 32Q87 44 83 59Z',
   'M49 22Q56 26 56 38L53 48Q57 55 55 62Q51 68 50 75Q46 72 47 66L44 62Q40 53 46 48L44 36Q45 25 49 22Z',
   'M46 56A4.9 6.6 0 1 0 55.8 56A4.9 6.6 0 1 0 46 56Z'
  ],
  eternal_pocket:['M25 38Q35 25 50 28Q70 26 76 47Q81 64 67 72Q51 79 34 70Q27 64 24 56Q21 47 25 38Z'],
  azure_teardrop:[
   'M50 17Q56 25 61 37Q69 49 69 57Q70 72 58 79Q51 83 45 80Q31 76 30 63Q29 55 33 44Q41 29 50 17Z',
   'M12 85Q25 79 48 80Q70 80 89 85Q82 92 51 92Q24 93 12 85Z'
  ],
  open_weights:[
   'M31 28L51 4 63 9 69 27 74 85 63 95 34 93 27 83Z',
   'M47 12L52 7 56 18 53 27 54 38 50 48 54 55 50 68 54 79 48 94 40 94 44 77 41 67 45 55 41 46 45 39 44 28 48 21Z'
  ],

 };
 const source=new Map(),tiles=new Map(),paths=new Map();
 const pin=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=pin(x);return x*x*(3-2*x);};
 const pulse=(x,l,r)=>Math.sin(Math.PI*ease((x-l)/(r-l)));
 function shape(d){if(!paths.has(d))paths.set(d,new Path2D(d));return paths.get(d);}
 function canvas(){const e=document.createElement('canvas');e.width=e.height=256;return e;}
 let frame=0,rev=0;
 const stop=()=>{if(frame)cancelAnimationFrame(frame);frame=0;rev++;};
 const art=(html,id)=>names[id]?'<span class="mf-frame">'+html+'<canvas width="256" height="256" aria-hidden="true"></canvas></span>':html;
 function readTile(pic,id){
  if(tiles.has(id))return tiles.get(id);
  const url=getComputedStyle(pic).backgroundImage.match(/^url\(["']?(data:image\/webp;base64,[^"')]+)["']?\)$/)?.[1];
  if(!url)return Promise.resolve(null);
  if(!source.has(url))source.set(url,new Promise(resolve=>{
   const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>resolve(null);i.src=url;
  }));
  const position=pic.style.backgroundPosition.split(/\s+/).map(parseFloat),cols=pic.classList.contains('sheet-4')?2:4;
  const p=source.get(url).then(im=>{
   if(!im||!Number.isFinite(position[0])||!Number.isFinite(position[1]))return null;
   const d=im.naturalWidth/cols,o=canvas();
   o.getContext('2d').drawImage(im,(im.naturalWidth-d)*position[0]/100,(im.naturalHeight-d)*position[1]/100,d,d,0,0,256,256);
   return o;
  });
  tiles.set(id,p);return p;
 }
 async function show(dialog,id,play=false){
  stop();
  const token=rev,cv=dialog?.querySelector('.mf-frame canvas'),pic=cv?.previousElementSibling,regions=R[id];
  if(!pic||!regions)return;
  let c=cv.getContext('2d');if(!c)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),
   still=()=>reduced.matches||document.body.classList.contains('perf-low'),
   clear=()=>{c.resetTransform();c.clearRect(0,0,256,256);},
   masks=regions.map(shape);
  clear();
  if(!still()&&!play){cv.dataset.fxState='idle';return;}
  const tile=await readTile(pic,id);
  if(token!==rev||!cv.isConnected||!dialog.open)return;
  if(!tile){cv.dataset.fxState='idle';return;}
  const unit=2.56,cut=tile?canvas():null,water=id==='whale_tiara'||id==='whale_song',
   glass=id==='heart_of_whale'||water?canvas():null,
   brine=water?canvas():null,soft=water?canvas():null;
  if(soft){
   // Blur an inward-shrunk mask, so moving pixels never spill onto the silhouette.
   const edge=new Path2D();edge.addPath(masks[4]);edge.addPath(masks[5]);
   const k=glass.getContext('2d');k.scale(unit,unit);k.fill(edge);
   k.globalCompositeOperation='destination-out';k.lineWidth=6;k.lineJoin='round';k.stroke(edge);
   const a=soft.getContext('2d');a.filter='blur(3px)';a.drawImage(glass,0,0);
   a.filter='none';a.setTransform(unit,0,0,unit,0,0);a.globalCompositeOperation='destination-in';a.fill(edge);
  }
  const globe=tile&&id==='whale_tiara'&&!still()?MuseumSwim.prepare(tile):null,sea=globe?.clean||tile;
  if(cut){
   const k=cut.getContext('2d');k.scale(unit,unit);
   masks.forEach(p=>k.fill(p,'evenodd'));
   if(globe)k.drawImage(globe.patch,0,0,100,100);
  }
  let F=1;
  const clip=(i,fn)=>{c.save();c.clip(masks[i],'evenodd');fn();c.restore();};
  function paintGradient(i,g,a,op){
   if(a*F<.003)return;
   clip(i,()=>{c.globalCompositeOperation=tile?op:'source-over';c.globalAlpha=pin(a*F);c.fillStyle=g;c.fillRect(0,0,100,100);});
  }
  const stops=(g,k)=>{g.addColorStop(0,k+'00');g.addColorStop(.33,k+'64');g.addColorStop(.48,k);g.addColorStop(.54,k+'e2');g.addColorStop(.74,k+'32');g.addColorStop(1,k+'00');return g;};
  function band(i,x,y,w,angle,k,a,op='soft-light'){
   const dx=Math.cos(angle)*w,dy=Math.sin(angle)*w;
   paintGradient(i,stops(c.createLinearGradient(x-dx,y-dy,x+dx,y+dy),k),a,op);
  }
  function glow(i,x,y,r,k,a,op='soft-light'){
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,k);g.addColorStop(.33,k+'a2');g.addColorStop(.73,k+'38');g.addColorStop(1,k+'00');
   paintGradient(i,g,a,op);
  }
  function bend(x,y,s){
   const g=glass.getContext('2d');g.resetTransform();g.globalCompositeOperation='source-over';g.clearRect(0,0,256,256);
   g.setTransform(unit,0,0,unit,0,0);g.translate(x,y);g.scale(s,s);g.drawImage(tile,-55,-47,100,100);
   g.resetTransform();const a=g.createRadialGradient(141,120,43,141,120,93);
   a.addColorStop(0,'#fff');a.addColorStop(1,'#fff0');g.globalCompositeOperation='destination-in';g.fillStyle=a;g.fillRect(0,0,256,256);
   clip(0,()=>{c.globalAlpha=.76*F;c.drawImage(glass,0,0,100,100);});
  }
  // Only the painted scenery outside each collectible gets parallax.
  function scenery(fn){
   const main=c;c=brine.getContext('2d');clear();c.scale(unit,unit);
   c.globalAlpha=1;c.globalCompositeOperation='source-over';c.drawImage(sea,0,0,100,100);
   fn();
   c.resetTransform();c.globalAlpha=1;c.globalCompositeOperation='destination-in';c.drawImage(soft,0,0);
   c=main;c.drawImage(brine,0,0,100,100);
  }
  function drift(i,x,y,rx,ry,dx,dy,a){
   const g=glass.getContext('2d');g.resetTransform();
   g.globalCompositeOperation='source-over';g.clearRect(0,0,256,256);
   g.drawImage(sea,-10+dx*unit,-10+dy*unit,276,276);
   g.setTransform(rx*unit,0,0,ry*unit,x*unit,y*unit);
   const fade=g.createRadialGradient(0,0,.21,0,0,1);
   fade.addColorStop(0,'#fff');fade.addColorStop(.62,'#fffc');fade.addColorStop(1,'#fff0');
   g.globalCompositeOperation='destination-in';g.fillStyle=fade;g.fillRect(-16,-16,32,32);
   clip(i,()=>{c.globalAlpha=a*F;c.drawImage(glass,0,0,100,100);});
  }
  function hand(q){
   const a=2.29+q*5.14,K=22.2,x=49.2,y=52.5;
   clip(0,()=>{
    c.translate(x,y);c.rotate(a);c.globalAlpha=.97*F;
    const g=c.createLinearGradient(0,-.72,0,.96);g.addColorStop(0,'#f0b77a');g.addColorStop(.39,'#ffecc0');g.addColorStop(1,'#8c584d');
    c.fillStyle=g;c.beginPath();c.moveTo(-4.7,-.31);c.quadraticCurveTo(6,-.63,K-.1,-.18);
    c.lineTo(K+.4,.07);c.quadraticCurveTo(5,.49,-4.7,.39);c.closePath();c.fill();
    c.resetTransform();c.setTransform(unit,0,0,unit,0,0);
    c.beginPath();c.arc(x,y,1.48,0,Math.PI*2);c.clip();
    c.globalAlpha=1;c.drawImage(tile,0,0,100,100);
   });
  }
  function paint(t,quiet=false){
   clear();c.setTransform(unit,0,0,unit,0,0);
   F=quiet?.81:ease(t/.15)*ease((1-t)/.19);
   if(tile)c.drawImage(quiet?tile:sea,0,0,100,100);
   if(id==='whale_tiara'){
    const u=ease(t/.81);
    if(!quiet)scenery(()=>{
     drift(4,50,8,57,16,4.8*Math.sin(t*5.2),.9,.77);
     band(4,19+62*u,12,23,-.37,'#5ee3ff',.50,'screen');
     drift(5,50,92,59,12,-3.9*Math.sin(t*3.4),-1.1,.65);
     band(5,92-78*u,87,21,.14,'#67bfff',.36,'screen');
    });
    if(!quiet)MuseumSwim.cruise(c,t);
    band(0,57-31*u,37-8*u,11,.78,'#89ecff',.87,'screen');
    band(1,48+33*u,37-7*u,10,-.62,'#c5c6ff',.66,'screen');
    glow(2,49+3*u,47+11*u,9,'#8cf6ff',.63,'screen');
    band(3,28+38*u,56,11,.1,'#d2f4fd',.72);
   }else if(id==='whale_song'){
    const u=ease(t/.9);
    if(!quiet)scenery(()=>{
     const k=pulse(t,.04,.59),j=pulse(t,.35,.99);
     drift(4,59,8,49,19,Math.sin(t*6)*3.8,-3*u,.68);
     glow(4,90-5*u,68-46*u,24,'#e16ced',.76*Math.max(k,j),'screen');
     drift(5,45,94,55,16,4*u,1.5*j,.57);
     band(5,25+48*u,93,18,.44,'#ed7ef2',.46*j,'screen');
    });
    if(!quiet)MuseumSwim.school(c,t,masks[5]);
    band(0,21+18*u,17+15*u,11,.69,'#c8d1ff',.76);
    band(1,44,32+35*u,12,1.05,'#f5bed9',.72,'screen');
    band(2,72,39+30*u,18,1.51,'#fbc7c2',.53,'screen');
    band(2,69,31+31*u,12,1.57,'#e2d7ff',.73);
    glow(3,54+4*u,57-2*u,9,'#ffdbf8',.66,'screen');
   }else if(id==='heart_of_whale'){
    const p=.57*pulse(t,.05,.45)+.99*pulse(t,.36,.88);
    bend(55,47-1.3*p,1+.043*p);
    glow(0,45+11*ease(t),50,32,'#fc5c91',.43*p,'screen');
    band(1,32+43*ease(t),45,11,.31,'#e4caff',.63*(.22+p),'screen');
   }else if(id==='star_crown'){
    const u=ease(t);
    band(1,19+68*u,43,9,.09,'#ffdc95',.77,'screen');
    band(0,42+17*u,12+2*u,8,.40,'#fff1a9',.74,'screen');
    band(2,50,31+38*u,12,1.49,'#ffdf9d',.62,'screen');
    glow(3,49+3*u,53+5*u,6,'#ff8c88',.62,'screen');
   }else if(id==='eternal_pocket'){
    const u=ease(t),a=2.29+u*5.14;
    glow(0,49+24*Math.cos(a),52+24*Math.sin(a),9,'#8b9edb',.63);
    hand(u);
   }else if(id==='azure_teardrop'){
    const u=ease((t-.02)/.69),v=pulse(t,.49,1);
    const y=30+41*u,x=47+9*Math.sin(Math.PI*u);
    glow(0,x,y,17,'#68e8ff',.69,'screen');
    band(0,x-6,y,11,1.15,'#6ff9ef',.83);
    band(1,50,85+2*v,4,1.61,'#71f4ff',.50*v,'screen');
   }else if(id==='open_weights'){
    const u=ease(t),v=pulse(t,.2,.91);
    band(0,51,78-60*u,15,1.39,'#e8a975',.66);
    band(1,49,86-70*u,16,1.57,'#ffdfa9',.68,'screen');
    glow(0,50,33,14,'#f1dcb8',.58*v,'screen');
   }
   if(cut){
    c.resetTransform();c.globalCompositeOperation='destination-in';c.drawImage(cut,0,0);c.globalCompositeOperation='source-over';
   }
  }
  if(still()){paint(.50,true);cv.dataset.fxState='still';return;}
  cv.dataset.fxState='playing';const begin=performance.now();
  function tick(now){
   if(token!==rev||!cv.isConnected||!dialog.open||document.hidden){clear();if(token===rev){cv.dataset.fxState='idle';stop();}return;}
   if(still()){paint(.50,true);cv.dataset.fxState='still';frame=0;return;}
   const t=pin((now-begin)/2950);
   if(t===1){if(globe)paint(1);else clear();cv.dataset.fxState='idle';frame=0;return;}
   paint(t);frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
 }
 return {names,art,show,stop};
})();
