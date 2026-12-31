window.WhaleBattleMotion=(()=>{
 const log={observed:Object.create(null),orbits:Object.create(null),draws:0};
 const names=['汐鲸','星龙','星猫','绯语'],ids=['whale','gpt','gemini','claude'],
  m={azure:0,gpt_lotus:1,gem_star:2,claude_amber:3},sizes=[60,62,59,61];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),colors=['#a7e4f0','#e0c1fb','#eed5fa','#ffbd8c'],S=new WeakMap();
 const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=(a,b,t)=>{const n=cl((t-a)/(b-a));return n*n*(3-2*n)};
 const E=(ctx,x,y,w,r,f)=>{ctx.beginPath();ctx.ellipse(x,y,w,r,0,0,Math.PI*2);ctx.fillStyle=f;ctx.fill();};
 const isBase=(id)=>Object.prototype.hasOwnProperty.call(m,id);

 // Each clock acts out its own anticipation, action and recovery. Feet and
 // heads are the original role cels. Coordinates here are props, not anatomy.
 const costumeStudio={
   azure:{move:'手心送潮泡',hit:'潮泡分流',kind:'foam',secs:3.23,life:.137,tint:'#9ae6f6',cut:[[0,0,46,122,0,0],[.14,.48,51,118,-.06,.25],[.34,2.7,59,109,.18,1],[.45,3.2,43,100,-.23,1],[.62,4.5,40,109,.05,.47],[.84,5.6,44,118,0,.12],[1,6,46,122,0,0]]},
   gpt_lotus:{move:'托珠绽莲',hit:'莲瓣绽开',kind:'lotus',secs:3.78,life:.174,tint:'#dac7ff',cut:[[0,0,77,122,0,0],[.12,.7,77,114,0,.23],[.29,2.1,76,105,-.24,.80],[.48,3.25,78,102,.22,1],[.66,4.1,80,106,.47,.85],[.88,5.72,78,119,.16,.30],[1,6,77,122,0,0]]},
   gem_star:{move:'拨星坠',hit:'双星交错',kind:'twin',secs:2.91,life:.123,tint:'#e9b7ff',cut:[[0,0,99,127,0,0],[.12,.8,94,122,-.11,.29],[.24,2.3,99,113,-.47,.91],[.36,3.75,107,107,.40,1],[.44,3.38,105,109,-.18,.84],[.60,4.51,98,120,.12,.51],[.83,5.68,99,126,0,.16],[1,6,99,127,0,0]]},
   claude_amber:{move:'指尖翻书页',hit:'折页散字',kind:'page',secs:4.04,life:.144,tint:'#ffd5a3',cut:[[0,0,83,123,0,0],[.10,.35,87,121,.03,.46],[.27,1.95,89,112,-.38,.91],[.41,3.20,80,106,-.87,1],[.54,3.51,73,111,-.33,.85],[.69,4.60,82,119,.10,.36],[.89,5.64,83,123,.02,.15],[1,6,83,123,0,0]]},
   butler:{move:'开合怀表',hit:'银针回拨',kind:'watch',secs:3.92,life:.158,tint:'#d6eaf0',cut:[[0,0,58,135,0,0],[.14,.50,61,125,.18,.21],[.29,1.09,68,115,-.14,.74],[.42,2.46,70,111,.03,1],[.63,2.91,69,112,.23,.97],[.73,4.04,68,116,.04,.43],[.9,5.51,61,130,-.14,.26],[1,6,58,135,0,0]]},
   sakura:{move:'展开樱花折扇',hit:'樱瓣飞扇',kind:'petal',secs:3.04,life:.169,tint:'#ffc2cd',cut:[[0,0,99,131,0,0],[.11,1.12,102,122,-.48,.26],[.26,2.86,100,109,-.63,.92],[.41,4.01,97,106,.37,1],[.53,3.73,103,114,-.45,.84],[.64,4.40,97,118,.28,.53],[.82,5.54,99,126,.12,.19],[1,6,99,131,0,0]]},
   aurora:{move:'提亮弦月灯',hit:'月弧散光',kind:'moon',secs:4.31,life:.185,tint:'#96f4d8',cut:[[0,0,46,133,0,0],[.16,.56,48,125,.21,.32],[.38,1.89,50,110,-.34,.84],[.55,3.13,52,104,-.61,1],[.64,3.88,55,105,.02,.99],[.79,4.68,50,123,.33,.66],[.93,5.81,47,130,.04,.19],[1,6,46,133,0,0]]},
   royal:{move:'扶权杖行礼',hit:'金冠三芒',kind:'crown',secs:3.69,life:.149,tint:'#ffe39a',cut:[[0,0,105,133,0,0],[.12,.5,105,132,-.45,.25],[.32,1.65,93,120,-1.01,.83],[.42,2.77,85,116,-1.28,1],[.62,3.78,85,117,-1.10,.82],[.81,5.42,100,126,-.36,.45],[1,6,105,133,0,0]]},
   gpt_eclipse:{move:'翻过赤纹符牌',hit:'双角焰痕',kind:'horn',secs:3.57,life:.151,tint:'#ff9d8c',cut:[[0,0,101,131,0,0],[.13,1.20,104,120,.26,.40],[.29,2.54,100,109,1.10,.85],[.38,3.18,93,105,2.4,1],[.52,3.05,92,107,3.1,.92],[.67,4.38,99,118,3.54,.65],[.87,5.64,102,128,5.49,.38],[1,6,101,131,6.283,0]]},
   gem_candy:{move:'转糖棍、轻轻收手',hit:'糖心螺旋',kind:'sugar',secs:2.72,life:.158,tint:'#ffb3bc',cut:[[0,0,44,132,0,0],[.09,1.18,45,123,-.28,.39],[.27,3.11,47,106,.66,1],[.4,3.52,51,103,2.2,.98],[.5,3.30,53,106,3.62,.8],[.63,4.81,50,116,4.7,.58],[.85,5.82,44,129,5.83,.23],[1,6,44,132,6.283,0]]},
   claude_crimson:{move:'落下封蜡印',hit:'圣印碎角',kind:'seal',secs:4.08,life:.171,tint:'#ffbb84',cut:[[0,0,94,131,0,0],[.17,.61,95,121,-.09,.38],[.37,2.23,92,106,-.31,.97],[.48,3.10,87,104,.16,1],[.55,3.28,84,124,.04,.93],[.63,3.87,84,124,.02,.73],[.78,4.92,88,129,.32,.36],[.91,5.77,93,131,.08,.16],[1,6,94,131,0,0]]}
 };
 // Shape-preserving Hermite keys: no hard holds, jumps or extrapolated sleeves.
 for(const s of Object.values(costumeStudio)){
   const q=s.cut;
   const slope=(a,b,j)=>(b[j]-a[j])/(b[0]-a[0]);
   s.vel=q.map((_,k)=>Array.from({length:6},(_,j)=>{
     if(!k||k===q.length-1||!j)return 0;
     const a=slope(q[k-1],q[k],j),b=slope(q[k],q[k+1],j);
     return a*b>0?2*a*b/(a+b):0;
   }));
 }
 function costumeTiming(id,time){
   const w=costumeStudio[oldModelAlias(id)],phase=(time/w.secs%1+1)%1,seq=w.cut;
   let j=seq.findIndex((a,i)=>i>0&&phase<a[0]);if(j<1)j=seq.length-1;
   const o=seq[j-1],n=seq[j],d=n[0]-o[0],z=cl((phase-o[0])/d),z2=z*z,z3=z2*z;
   const value=k=>(2*z3-3*z2+1)*o[k]+(z3-2*z2+z)*d*w.vel[j-1][k]+(-2*z3+3*z2)*n[k]+(z3-z2)*d*w.vel[j][k];
   return {phase,cel:Math.round(value(1)*steps)%(steps*6),x:value(2),y:value(3),tilt:value(4),rise:cl(value(5)),kind:w.kind};
 }
 function costumeGlyph(g,kind,k){
   // Coordinates are local around the prop, in the existing ink outline weight.
   switch(kind){
     case 'foam':
       E(g,0,0,5.55,5.7,'#95e2ed');g.strokeStyle='#42617f';g.lineWidth=1.04;g.beginPath();g.ellipse(0,0,5.55,5.7,0,0,Math.PI*2);g.stroke();
       E(g,-1.6,-2.5,1.55,1.12,'#edffff');E(g,1.96,1.25,1.0,.82,'#66c5e0');break;
     case 'lotus':
       E(g,0,-2,4.9,5,'#baaaf5');E(g,-1.5,-3.7,1.25,1.4,'#fff4ff');
       g.fillStyle='#f4dcff';g.beginPath();g.moveTo(0,3);g.quadraticCurveTo(-9,3,-7,-2);g.quadraticCurveTo(-3,1,0,-1);g.quadraticCurveTo(3,1,7,-2);g.quadraticCurveTo(9,3,0,3);g.fill();g.stroke();break;
     case 'twin':
       g.fillStyle='#ffe182';g.beginPath();g.moveTo(0,-6);g.lineTo(1.8,-1.8);g.lineTo(5.8,0);g.lineTo(1.8,1.8);g.lineTo(0,6);g.lineTo(-1.8,1.8);g.lineTo(-5.8,0);g.lineTo(-1.8,-1.8);g.closePath();g.fill();g.stroke();break;
     case 'page':
       g.fillStyle='#f0d3a2';g.beginPath();g.moveTo(-9,1);g.quadraticCurveTo(-4,-4,0,.6);g.quadraticCurveTo(4,-4,9,1);
       g.lineTo(9,6);g.quadraticCurveTo(4,3,0,7);g.quadraticCurveTo(-4,3,-9,6);g.closePath();g.fill();g.stroke();
       g.save();g.scale(.2+.8*Math.sin(Math.PI*cl(k)),1);g.fillStyle='#fff0c6';g.beginPath();g.moveTo(0,5);g.quadraticCurveTo(2,-7,8,-6);g.lineTo(8,0);g.closePath();g.fill();g.stroke();g.restore();break;
     case 'watch':
       E(g,0,0,6.0,6.1,'#b29c6a');g.beginPath();g.ellipse(0,0,6.0,6.1,0,0,Math.PI*2);g.stroke();E(g,0,0,4.6,4.6,'#f8eac5');
       g.strokeStyle='#4c5262';g.lineWidth=1.05;g.beginPath();g.moveTo(0,0);g.lineTo(-1.1,-3);g.moveTo(0,0);g.lineTo(2.1,1.1);g.stroke();
       g.save();g.translate(0,-4.3);g.scale(1,1-k*.89);E(g,0,-2.9,5.7,2.6,'#dfc48c');g.restore();break;
     case 'petal':{
       const ang=.13+1.13*k;g.fillStyle='#f6a7b8';g.beginPath();g.moveTo(0,3);g.arc(0,3,9,-Math.PI/2-ang,-Math.PI/2+ang);g.closePath();g.fill();g.stroke();
       g.strokeStyle='#ffe3ca';g.lineWidth=.74;for(let j=-2;j<=2;j++){const a=j*ang*.5;g.beginPath();g.moveTo(0,3);g.lineTo(7.9*Math.sin(a),3-7.9*Math.cos(a));g.stroke();}
       break;}
     case 'moon':
       g.fillStyle='#ddf5be';g.beginPath();g.moveTo(1.7,-6.7);g.bezierCurveTo(-7.1,-6.1,-8.0,5.0,.9,6.15);g.quadraticCurveTo(4,5.5,6.45,1.5);
       g.quadraticCurveTo(-3.0,3.7,1.7,-6.7);g.fill();g.stroke();E(g,-2.5,1.5,1.16,1.4,'#fff3ba');break;
     case 'crown':
       g.strokeStyle='#3a3442';g.lineWidth=2.3;g.beginPath();g.moveTo(0,13);g.lineTo(0,-5);g.stroke();
       g.strokeStyle='#d2a368';g.lineWidth=1.25;g.beginPath();g.moveTo(0,12);g.lineTo(0,-6);g.stroke();
       g.fillStyle='#edbe6c';g.beginPath();g.moveTo(-5,-7);g.lineTo(-5,-11);g.lineTo(-2.4,-9.7);g.lineTo(0,-13);
       g.lineTo(2.4,-9.7);g.lineTo(5,-11);g.lineTo(5,-7);g.closePath();g.fill();g.stroke();E(g,0,-9.1,.8,.9,'#eca0aa');break;
     case 'horn':
       g.fillStyle='#976079';g.beginPath();g.moveTo(-3,-6);g.lineTo(3,-6);g.lineTo(5,2);g.lineTo(1,6);
       g.lineTo(-4,3);g.closePath();g.fill();g.stroke();g.strokeStyle='#ffbb83';g.beginPath();g.moveTo(-1.9,-3.9);g.lineTo(2.7,-1.0);g.lineTo(-1.8,.2);g.lineTo(2.1,3.1);g.stroke();break;
     case 'sugar':
       g.strokeStyle='#f7e8d0';g.lineWidth=1.65;g.beginPath();g.moveTo(.6,2);g.lineTo(1.3,10);g.stroke();
       E(g,0,-1,6.2,6.2,'#f7b3ae');g.strokeStyle='#ae698b';g.lineWidth=.85;g.beginPath();g.ellipse(0,-1,6.2,6.2,0,0,Math.PI*2);g.stroke();
       g.strokeStyle='#fff4b6';g.lineWidth=1.17;g.beginPath();
       for(let j=0;j<=26;j++){const t=j*.28,n=5-j*.163;const x=Math.cos(t)*n,y=-1+Math.sin(t)*n;if(j)g.lineTo(x,y);else g.moveTo(x,y);}g.stroke();break;
     case 'seal':
       g.fillStyle='#7f4762';g.beginPath();g.moveTo(-2,-6);g.lineTo(2,-6);g.lineTo(3,1);g.lineTo(6,3);g.lineTo(5,6);g.lineTo(-5,6);g.lineTo(-6,3);g.lineTo(-3,1);g.closePath();g.fill();g.stroke();
       g.strokeStyle='#ffd089';g.lineWidth=1;g.beginPath();g.moveTo(-4,4);g.lineTo(4,4);g.stroke();break;
   }
 }
 function costumeIdleInk(g,id,q){
   if(q.rise<.035)return;
   const s=costumeStudio[id];g.save();g.translate(q.x,q.y);
   g.globalAlpha*=ease(.02,.28,q.rise);
   if(s.kind==='watch'||s.kind==='moon'){
     const anchor=s.kind==='watch'?[57,134]:[45,130];
     g.strokeStyle=s.kind==='watch'?'#d5bf82':'#68bca6';g.lineWidth=1.18;
     g.beginPath();g.moveTo(anchor[0]-q.x,anchor[1]-q.y);g.quadraticCurveTo((anchor[0]-q.x)*.78+3,(anchor[1]-q.y)*.54+6,.8,-3.1);g.stroke();
   }
   g.rotate(q.tilt);g.strokeStyle='#403046';g.lineWidth=1.1;g.lineJoin='round';g.lineCap='round';
   const strength=s.kind==='page'?1.06:.83+.17*q.rise;g.scale(strength,strength);
   costumeGlyph(g,s.kind,q.rise);
   g.restore();
 }
 // The complete installed original actor is stamped once, unwarped. Nothing
 // writes, offsets, rotates or blends the face, torso, clothing, limbs or shoes.
 // All changing ink lives in costume-specific wearable objects.
 const originalIdle=new Map();
 const idleNames={azure:'腕边潮泡',gpt_lotus:'掌中珠光',gem_star:'星坠轻摆',claude_amber:'书角翻页',
   butler:'翻开怀表',sakura:'手边展樱扇',aurora:'弦月提灯',royal:'权杖映光',
   gpt_eclipse:'符牌翻面',gem_candy:'指间转糖',claude_crimson:'封蜡印柄'};
 const ornamentPin={azure:[110,139],gpt_lotus:[77,120],gem_star:[108,127],claude_amber:[90,115],
   butler:[46,139],sakura:[108,137],aurora:[45,140],royal:[45,138],
   gpt_eclipse:[91,131],gem_candy:[107,129],claude_crimson:[44,138]};
 function fixedIdlePlate(id){
   if(!Object.hasOwn(idleNames,id)&&!winterModelDefs[id])return null;
   const old=originalIdle.get(id);if(old)return old.plate;
   const i=regularRole(id),st={plate:null};
   originalIdle.set(id,st);
   baseStill(i).then(data=>{
     if(regular[id])st.plate=wardrobeLooks(id,data,W,H,2,'studio-grip',true,-1);
     else{const c=surface(W,H),g=c.getContext('2d',{alpha:true}),im=new ImageData(new Uint8ClampedArray(data),W,H);g.putImageData(im,0,0);st.plate=c;}
     if(!stageFrame)stageFrame=requestAnimationFrame(homeFrame);
   }).catch(()=>originalIdle.delete(id));
   return null;
 }
 const idlePulse=(a,b,c,d,p)=>ease(a,b,p)*(1-ease(c,d,p));
 const idleTau=Math.PI*2;
 function stillOrnament(g,id,q,point){
   const kp=point||ornamentPin[id],p=q.phase,u=q.rise,s=Math.sin(p*idleTau),w=Math.sin(p*idleTau*2);
   const ellipse=(x,y,rx,ry,fill,stroke=null,width=1)=>{
     g.beginPath();g.ellipse(x,y,rx,ry,0,0,idleTau);g.fillStyle=fill;g.fill();
     if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}
   };
   const paint=(fill,stroke,width=.9)=>{
     g.closePath();g.fillStyle=fill;g.fill();
     if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}
   };
   const trace=(stroke,width=.8)=>{g.strokeStyle=stroke;g.lineWidth=width;g.stroke();};
   const at=(x,y)=>{g.beginPath();g.moveTo(x,y);};
   g.save();g.translate(...kp);g.lineJoin=g.lineCap='round';
   switch(id){
    case 'azure':{
      // One bubble sprouts at the cuff, drifts away, then fades at its crest.
      const e=idlePulse(.14,.27,.45,.65,p);
      if(e>.001){
        const rise=ease(.21,.62,p),x=2.9+rise*5.2,y=-1.9-rise*7.7,r=.85+3.35*ease(.14,.34,p)-1.05*ease(.48,.64,p);
        g.globalAlpha*=e;ellipse(x,y,r,r*1.08,'#76cae5aa','#375779',.98);
        ellipse(x-.31*r,y-.48*r,.23*r,.17*r,'#e8ffff');ellipse(x+.48*r,y+.20*r,.15*r,.20*r,'#b6eff5');
      }
      const wink=.50*idlePulse(.49,.56,.58,.67,p);
      g.globalAlpha=wink;at(12.2,-9.9);g.lineTo(13.9,-11.4);at(15,-8.4);g.lineTo(16.3,-8.8);trace('#e0fbff',.66);
      break;
    }
    case 'gpt_lotus':{
      // Illumination within the existing pearl only; both painted hands stay put.
      const e=idlePulse(.16,.42,.62,.85,p);
      const glow=g.createRadialGradient(0,-.4,.10,0,-.25,6.6);glow.addColorStop(0,'#fff2ffb8');glow.addColorStop(.59,'#d4a6f169');glow.addColorStop(1,'#d4a6f100');
      g.globalAlpha=e*.88;ellipse(0,-.25,5.5,5.55,glow);
      g.globalAlpha=e*.75;at(-3.8,-1.3);g.quadraticCurveTo(-.1,2.5,3.75,-1.15);trace('#f9d7f7',.84);
      g.globalAlpha=idlePulse(.37,.5,.57,.72,p);ellipse(1.8,-2.55,.77,.60,'#fff6ff');
      break;
    }
    case 'gem_star':{
      // Real tether with a fixed attachment at the right bracelet.
      const a=.31*s*u-.13*w*u,len=9.7+1.4*u;
      const x=2.5+Math.sin(a)*len,y=.55+Math.cos(a)*len;
      at(0,0);g.quadraticCurveTo(x*.34+1.17,4.65,x,y-1.8);trace('#d5ae7a',1.03);
      g.translate(x,y);g.rotate(a-.08);g.scale(.58,.58);
      g.strokeStyle='#59445c';costumeGlyph(g,'twin',u);
      ellipse(-.3,-.85,.89,.85,'#fff3bc');
      break;
    }
    case 'claude_amber':{
      // The original closed book doesn't move. Turn one marginal leaf from
      // the near edge of its cover, away from the face and gripping hand.
      const e=idlePulse(.16,.32,.58,.77,p);
      g.rotate(-.22);const k=3.0+6.2*e,l=1.05+3.8*e;
      at(1.6,1.8);g.quadraticCurveTo(1.1,-l,k,-l-.5);g.lineTo(k+.7,1.9-l*.70);
      g.quadraticCurveTo(4.7,1.8,1.6,1.8);paint('#ffe7bf','#6d4840',.78);
      at(4.0,-l*.32);g.lineTo(3.8+.61*k,-.94*l);trace('#c99170',.54);
      break;
    }
    case 'butler':{
      // Watch lid is a second shape hinged on the rim. Closed/open, not a
      // moving overlay over the fist. The real bracelet point never changes.
      const a=-.14-.24*s*u,len=10.5+1.7*u;
      g.rotate(a);at(0,0);g.quadraticCurveTo(-1.5,4.5,-.8,len-4.3);trace('#d7c091',1.16);
      g.translate(-.8,len);g.rotate(.16+u*.14);g.scale(.90,.90);g.strokeStyle='#564747';costumeGlyph(g,'watch',u);
      break;
    }
    case 'sakura':{
      const fold=idlePulse(.16,.37,.57,.81,p),angle=1.02+.10*s*fold;
      // Fan is outside the sleeve. Its bottom rivet touches the same fist
      // pixel during the closed, opened and recovery states.
      g.rotate(angle);at(0,0);g.lineTo(.32,-3.65);trace('#6f3b55',1.29);
      g.translate(.32,-6.07);g.scale(.88,.88);g.strokeStyle='#653c54';costumeGlyph(g,'petal',fold);
      ellipse(0,3,.71,.77,'#f6dc98');break;
    }
    case 'aurora':{
      // Tether and crescent hang downward. Light travels around the moon rim,
      // not through the forearm, when the lantern swings at its own cadence.
      const a=.29*s*u+.11*u;g.rotate(a);at(0,0);g.quadraticCurveTo(-2.7,3.95,-1.2,8.2);trace('#91cdba',1.06);
      g.translate(-1.24,12.1);g.rotate(-a*.54);g.scale(.78,.78);g.strokeStyle='#385c60';costumeGlyph(g,'moon',u);
      const e=idlePulse(.32,.51,.65,.84,p);
      g.globalAlpha*=e*.53;at(-.90,-5.1);g.quadraticCurveTo(-6.8,-2.7,-4.1,2.35);trace('#fff0ae',.86);
      break;
    }
    case 'royal':{
      const a=-.66+.14*s*u;g.rotate(a);g.scale(.88,.88);g.strokeStyle='#7c5048';costumeGlyph(g,'crown',u);
      const e=idlePulse(.25,.43,.52,.69,p);
      g.globalAlpha*=e;at(0,-14.5);g.lineTo(0,-10.5);trace('#fff3b9',.72);
      at(-1.8,-12.4);g.lineTo(1.8,-12.4);trace('#fff3b9',.72);
      break;
    }
    case 'gpt_eclipse':{
      const angle=q.tilt,n=Math.cos(angle),adv=.40+.60*Math.abs(n);
      at(0,0);g.lineTo(2.4,-2.1);trace('#b98265',1);
      g.translate(3.15,-4.05);g.rotate(.24*s*u);g.scale(.76*adv,.76);g.strokeStyle='#583841';
      costumeGlyph(g,'horn',u);
      // Reverse seal at the same signet, roll the glint rather than the hand.
      g.globalAlpha*=ease(.16,.63,-n)*u;ellipse(.35,-.25,1.56,1.65,'#e3ad7a','#684150',.62);
      break;
    }
    case 'gem_candy':{
      // Off-centre mass, real fixed grip. Exact 2pi endpoint removes the spin snap.
      g.rotate(q.tilt-.18);g.translate(-1.07,-8.1);g.scale(.83,.83);costumeGlyph(g,'sugar',u);
      break;
    }
    case 'claude_crimson':{
      const e=idlePulse(.22,.38,.50,.68,p),a=-.45+.49*e-.13*w*u;
      g.rotate(a);g.translate(0,2.9);g.scale(.80,.80);g.strokeStyle='#523240';costumeGlyph(g,'seal',u);
      g.globalAlpha*=idlePulse(.47,.57,.64,.80,p);at(-2.65,4.06);g.lineTo(2.65,4.06);trace('#ffdb94',.83);
      break;
    }
   }
   g.restore();
 }
 // Studio uses dimensioned rigid garment and palm sections from the original hand-painted
 // arm. Behind the moving parts, color comes from another complete author cel,
 // not from kneading or deforming the installed portrait.
 const liveIdleArt=new Map(),sourceIdleArt=new Map();
 const limbShape=[
   [{ // 汐鲸：前景右臂，上臂固定在原领肩、前臂可向上抬。
     s:[97.5,111.5],e:[101.5,124.8],w:[106.7,132.0],p:[109,138.5],
     rest:[[93,110],[100,109],[104,113],[106,119],[110,127],[114,132],[117,139],[116,145],[111,148],[105,146],[101,141],[99,135],[96,128],[94,121],[92,117]],
     opened:[[97,111],[106,113],[111,112],[118,109],[127,108],[133,121],[128,130],[116,137],[103,135],[97,130],[94,119]],inside:92,scan:1
   }],
   [{ // 星龙：画好的左右手是真正两条手臂，珠在中间随手抬。
     s:[60.3,106.5],e:[55.8,125],w:[60.9,130.2],p:[65.6,134.4],
     rest:[[57,105],[64,104],[67,110],[68,116],[69,123],[73,129],[74,135],[72,141],[65,144],[56,140],[51,134],[50,126],[51,119],[53,111]],
     opened:[[60,101],[68,103],[74,110],[75,119],[72,124],[63,127],[55,122],[53,117],[54,108]],inside:73,scan:-1
   },{
     s:[92.4,106.3],e:[97.7,125],w:[92.3,130.3],p:[87.1,134.2],
     rest:[[94,104],[99,108],[103,116],[105,126],[105,134],[101,140],[92,143],[84,142],[81,138],[80,131],[84,124],[85,117],[86,109],[89,105]],
     opened:[[85,100],[94,102],[99,107],[100,112],[102,123],[96,128],[88,126],[82,123],[78,117],[79,109]],inside:81,scan:1
   }],
   [{ // 星猫：摆腕拨星，右上臂的镶边原样，手背不缩放。
     s:[98,104.6],e:[98.1,115.9],w:[100.25,121.7],p:[102.3,128.0],
     rest:[[98,103],[102,103],[105,107],[105,112],[105,116],[109,119],[113,125],[113,131],[110,135],[104,137],[98,136],[94,133],[92,129],[91,124],[92,120],[92,115],[93,111],[95,107]],
     opened:[[101,103],[109,101],[113,100],[124,95],[132,100],[132,111],[123,121],[114,124],[104,128],[98,125],[96,118]],inside:94,scan:1
   }],
   [{ // 绯语：左手脱开裙边，到身前拨页，发丝和右手捧书始终原样。
     s:[58,105],e:[50.3,122.2],w:[46.0,129.4],p:[43.5,135.6],
     rest:[[55,104],[62,106],[63,110],[57,120],[55,127],[51,133],[48,141],[43,145],[38,143],[34,140],[35,135],[39,130],[42,123],[46,117],[50,111]],
     opened:[[45,103],[54,110],[59,117],[58,123],[53,131],[44,133],[38,129],[37,122],[41,113]],inside:57,scan:-1
   }]
 ];
 const pearlHole=[[73,114],[77,113],[81,115],[83,119],[85,124],[83,128],[81,132],[78,135],[75,135],[71,129],[69,125],[70,119]];
 // Each beat gives unscaled shoulder rotation and relative elbow flex in °.
 // Arrival, overshoot and return differ per costume, not just the object.
 const wholeIdleBeats={
   azure:[[0.12,3,1],[0.26,-11,-24],[0.41,-21,-43],[0.48,-20,-36],[0.61,-14,-20],[0.82,1,3]],
   gpt_lotus:[[0.13,-2,4],[0.29,14,-24],[0.44,23,-50],[0.6,23,-49],[0.68,21,-45],[0.81,9,-22],[0.94,-1,2]],
   gem_star:[[0.1,3,6],[0.21,-7,-23],[0.33,-15,-43],[0.43,-14,-39],[0.56,-8,-20],[0.78,2,3]],
   claude_amber:[[0.14,2,3],[0.29,-9,-23],[0.4,-20,-46],[0.53,-19,-42],[0.58,-14,-28],[0.72,-8,-12],[0.9,2,1]],
   butler:[[0.17,-1,1],[0.32,-10,-16],[0.44,-17,-29],[0.51,-16,-24],[0.58,-17,-30],[0.69,-16,-29],[0.84,-4,-7]],
   sakura:[[0.08,2,6],[0.19,-7,-17],[0.32,-19,-39],[0.42,-23,-45],[0.53,-21,-38],[0.6,-18,-42],[0.79,-7,-20],[0.91,2,1]],
   aurora:[[0.18,-1,-1],[0.39,-12,-20],[0.53,-19,-31],[0.66,-18,-33],[0.74,-15,-23],[0.9,-3,-7]],
   royal:[[0.16,2,-3],[0.31,-5,-12],[0.46,-21,-19],[0.52,-20,-17],[0.69,-11,-10],[0.84,2,2]],
   gpt_eclipse:[[0.15,-2,2],[0.29,15,-31],[0.34,20,-43],[0.44,17,-47],[0.51,12,-43],[0.6,14,-41],[0.77,5,-19],[0.9,1,3]],
   gem_candy:[[0.09,3,7],[0.2,-7,-23],[0.31,-14,-37],[0.4,-11,-28],[0.49,-16,-35],[0.59,-12,-25],[0.68,-5,-16],[0.86,3,2]],
   claude_crimson:[[0.16,2,4],[0.32,-10,-23],[0.46,-18,-33],[0.55,-6,-8],[0.61,-8,-13],[0.71,-4,-7],[0.88,2,2]]
 };
 const pLoop={};
 for(const [id,list] of Object.entries(wholeIdleBeats)){
   const keys=[[0,0,0],...list,[1,0,0]];
   const slope=(a,b,d)=>(b[d]-a[d])/(b[0]-a[0]);
   const slopes=keys.map((_,j)=>[1,2].map(d=>{
     if(!j||j===keys.length-1)return 0;
     const s=slope(keys[j-1],keys[j],d),t=slope(keys[j],keys[j+1],d);
     return s*t>0?2*s*t/(s+t):0;
   }));
   pLoop[id]={keys,slopes};
 }
 function poseCurve(id,phase){
   const {keys,slopes}=pLoop[id];let j=keys.findIndex((z,i)=>i>0&&z[0]>phase);if(j<0)j=keys.length-1;
   const a=keys[j-1],b=keys[j],h=b[0]-a[0],z=cl((phase-a[0])/h),m=z*(1-z);
   return [1,2].map(d=>(a[d]+(b[d]-a[d])*z*z*(3-2*z)+h*m*(slopes[j-1][d-1]*(1-z)-slopes[j][d-1]*z))*Math.PI/180);
 }
 function insideInk(x,y,a){
   let c=false;for(let i=0,j=a.length-1;i<a.length;j=i++){
     const p=a[i],q=a[j];
     if((p[1]>y)!==(q[1]>y)&&x<(q[0]-p[0])*(y-p[1])/(q[1]-p[1])+p[0])c=!c;
   }return c;
 }
 function alternatePaint(i){
   if(sourceIdleArt.has(i))return sourceIdleArt.get(i);
   const a=home[i],rest=new Image(),atlas=new Image();rest.src=a.still;atlas.src=a.atlas;
   const pending=Promise.all([rest.decode(),atlas.decode()]).then(()=>{
     const c=surface(),g=c.getContext('2d',{alpha:true});g.drawImage(rest,0,0);
     const [sx,sy,x,y,w,h]=a.parts[3];
     g.save();g.beginPath();g.rect(0,limbs.y0,W,limbs.y1-limbs.y0);g.clip();
     g.clearRect(x,y,w,h);g.drawImage(atlas,sx,sy,w,h,x,y,w,h);g.restore();return c;
   });
   sourceIdleArt.set(i,pending);
   pending.catch(()=>sourceIdleArt.delete(i));return pending;
 }
 function inkPlane(){const c=surface(),g=c.getContext('2d',{alpha:true,willReadFrequently:true});return {c,g,pix:g.createImageData(W,H)};}
 function putInk(t){t.g.putImageData(t.pix,0,0);return t.c;}
 function makeArmParts(base,alt,i,id){
   const shapes=limbShape[i],src=bytes(base),under=bytes(alt),core=inkPlane(),orb=i===1?inkPlane():null,whole=surface(),p=[];
   core.pix.data.set(src);
   for(const a of shapes)p.push({shape:a,upper:inkPlane(),lower:inkPlane(),palm:inkPlane(),seam:inkPlane()});
   for(let y=98;y<151;y++)for(let x=30;x<120;x++){
     const k=(y*W+x)*4,isOrb=orb&&insideInk(x+.5,y+.5,pearlHole),art=p.find(s=>insideInk(x+.5,y+.5,s.shape.rest));
     if(!isOrb&&!art)continue;
     if(isOrb){orb.pix.data.set(src.subarray(k,k+4),k);}
     else{
       const {s,e,w,p}=art.shape,armLen=Math.hypot(e[0]-s[0],e[1]-s[1]),d=((x-s[0])*(e[0]-s[0])+(y-s[1])*(e[1]-s[1]))/armLen;
       const fistLen=Math.hypot(p[0]-w[0],p[1]-w[1]);
       const pd=((x-w[0])*(p[0]-w[0])+(y-w[1])*(p[1]-w[1]))/fistLen;
       // Split at the *actual* under-cuff plane. One physical palm, one
       // cuff on top of its root, one elbow overlap confined to ink thickness.
       const print=src.subarray(k,k+4);
       if(d<armLen+1.85&&pd<-.74)art.upper.pix.data.set(print,k);
       if(d>=armLen-2.15&&pd<1.02)art.lower.pix.data.set(print,k);
       if(pd>=-1.02)art.palm.pix.data.set(print,k);
       if(Math.hypot(x-e[0],y-e[1])<=3.85)art.seam.pix.data.set(print,k);
     }
     const hiddenLimit=[131,130,122,134][i],hide=y<hiddenLimit&&
       (p.some(o=>insideInk(x+.5,y+.5,o.shape.opened))||(i===1&&y<116&&x>66&&x<86));
     if(!hide){core.pix.data.set(under.subarray(k,k+4),k);continue;}
     // Under-paint signed to each authentic outfit patch. Never pull a
     // neighboring skin tone or a white belt inside the disoccluded sleeve.
     let X=x,Y=y;
     if(i===0||i===2){
       const boundary=i===0?97.5+(y-116)*.51:99.2+(y-118)*.46;
       if(x>boundary+1.1){core.pix.data.fill(0,k,k+4);continue;}
       const q=i===0?(regular[id]?.shade?RGB(regular[id].shade.slice(1)):[40,40,72]):(regular[id]?.shade?RGB(regular[id].shade.slice(1)):[56,37,63]);
       const t=cl(boundary+1.1-x),light=.88+.11*Math.cos((y-124)*.13);
       const edge=x>boundary-1.23? .64:1;core.pix.data[k]=q[0]*edge*light;core.pix.data[k+1]=q[1]*edge*light;
       core.pix.data[k+2]=q[2]*edge*light;core.pix.data[k+3]=Math.round(255*t);continue;
     }else if(i===1){X=77+(x-77)*.53;Y=y<=115?111:Math.max(y+10,138);}
     else{
       const edge=53-(y-114)*.29;
       if(x<edge){X=x-14;Y=y;}else{X=65;Y=Math.max(y,132);}
     }
     const v=(Math.round(Y)*W+Math.round(X))*4;
     core.pix.data.set(src.subarray(v,v+4),k);
   }
   return {i,id,base,clear:putInk(core),arms:p.map(o=>({shape:o.shape,upper:putInk(o.upper),lower:putInk(o.lower),palm:putInk(o.palm),seam:putInk(o.seam)})),
     orb:orb&&putInk(orb),whole,g:whole.getContext('2d',{alpha:true}),tag:-1};
 }
 const palmTraces={
   0:[[103,132],[107,131],[111,132],[114,134],[116,138],[115,141],[112,144],[107,145],[104,142],[102,139],[101,135]],
   2:[[96,121],[101,120],[106,120],[110,122],[112,126],[111,130],[108,133],[104,135],[99,135],[95,133],[93,130],[93,125]]
 };
 const skinPalettes=new Map();
 function palmFromOriginal(i,p){
   const ring=palmTraces[i];if(!ring)return null;
   const t=inkPlane();
   for(let y=116;y<148;y++)for(let x=90;x<119;x++){
     const at=(y*W+x)*4;if(!insideInk(x+.5,y+.5,ring))continue;
     t.pix.data.set(p.subarray(at,at+4),at);
   }
   return putInk(t);
 }
 function inkPalm(g,f,r){
   if(!f.originalPalm)return;
   // The last photographed pose stays fixed-size. Reapply after the prop so the
   // fingers cannot be hidden by a drawing placed on the grip.
   drawRigid(g,f.originalPalm,r.o.shape.w,r.wrist,r.seat);
 }
 function readyArms(id){
   const old=liveIdleArt.get(id);if(old)return old.ready;
   const art=fixedIdlePlate(id);if(!art)return null;
   const i=regularRole(id),r={ready:null};liveIdleArt.set(id,r);
   Promise.all([alternatePaint(i),baseStill(i)]).then(([a,original])=>{
     const other=regular[id]?wardrobeLooks(id,bytes(a),W,H,2,'studio-lift-lining',true,-1):a;
     r.ready=makeArmParts(art,other,i,id);r.ready.originalPalm=palmFromOriginal(i,original);
   }).catch(()=>liveIdleArt.delete(id));
   return null;
 }
 function rigidPoint(x,y,s,θ){
   const u=x-s[0],v=y-s[1],a=Math.cos(θ),b=Math.sin(θ);
   return [s[0]+u*a-v*b,s[1]+u*b+v*a];
 }
 function drawRigid(g,img,s,t,θ){
   g.save();g.translate(...t);g.rotate(θ);g.translate(-s[0],-s[1]);g.drawImage(img,0,0);g.restore();
 }
 function motionPlan(f,q){
   const {id,i}=f,style=oldModelAlias(id),p=q.phase;
   const timing=i===0?p-.026*Math.sin(2*Math.PI*p)*Math.sin(Math.PI*p):
     i===2?p+.038*Math.sin(4*Math.PI*p)*Math.sin(Math.PI*p):p;
   const [a,h]=q.alt?secondaryCurve(style,timing,q.alt):poseCurve(style,timing);
   return f.arms.map((o,j)=>{
     const {s,e,w,p}=o.shape,sign=i===1&&j===1?-1:1;
     let upper=a*sign,lower=(a+h)*sign;
     if(i===0){upper=a*.61;lower=upper+h*1.38;}
     if(i===1){upper*=.82;lower*=.88;}
     if(i===2){upper*=.85;lower*=.81;}
     if(i===3){upper*=.78;lower*=.76;}
     if(i===0&&q.alt){lower+=idlePulse(.48,.57,.70,.88,q.phase)*.065;}
     if(i===2&&!q.quiet){lower+=idlePulse(.33,.39,.44,.50,q.phase)*.08-idlePulse(.49,.57,.64,.75,q.phase)*.075;}
     if(i===3&&!q.quiet){upper*=.90;lower+=idlePulse(.48,.53,.67,.78,q.phase)*.095;}
     if(i===1&&id==='gpt_eclipse'){if(j===0){upper*=.47;lower*=.46;}else{upper*=1.17;lower*=1.06;}}
     if(q.quiet){upper+=q.soft*.012*sign;lower+=q.soft*.022*sign;}else{upper=cl(upper*1.08,-.47,.47);lower=upper+cl((lower-upper)*.91,i===2?-.56:-.61,.61);}
     const joint=rigidPoint(...e,s,upper),wrist=rigidPoint(...w,e,lower);
     wrist[0]+=joint[0]-e[0];wrist[1]+=joint[1]-e[1];
     const flex=[-.15,.18,.53,.40][i],fingertips={
       azure:[.29,.42,.48,.61,4.7],butler:[.45,.54,.61,.73,3.6],
       sakura:[.29,.36,.43,.52,-4.3],aurora:[.42,.54,.67,.79,2.3],
       royal:[.34,.45,.56,.71,-3.7],gpt_lotus:[.32,.45,.58,.69,2.5],
       gpt_eclipse:[.36,.42,.47,.55,5.1],gem_star:[.27,.34,.38,.47,5.6],
       gem_candy:[.30,.38,.51,.63,-4.5],claude_amber:[.39,.48,.54,.64,3.1],
       claude_crimson:[.46,.53,.58,.68,-4.1]};
     const [t0,t1,t2,t3,deg]=fingertips[style];
     const wristAngle=lower;
     const held=rigidPoint(...p,w,wristAngle);
     held[0]+=wrist[0]-w[0];held[1]+=wrist[1]-w[1];
     return {o,upper,lower,seat:wristAngle,joint,wrist,held,delta:[held[0]-p[0],held[1]-p[1]]};
   });
 }
 const armInks={
  azure:['#33406a','#f7edf0','#fff4ed'],butler:['#3c596e','#bfd3d9','#fff5e8'],
  sakura:['#a95877','#fbe6e5','#fff2e9'],aurora:['#43597e','#9ed5cf','#fff2e9'],
  royal:['#595479','#dfb770','#f5e8ca'],noel_whale:['#a24960','#f8e7d6','#fff0e2'],
  gem_star:['#4e355c','#d9a5c3','#fff0e2'],gem_candy:['#a05373','#ffd3cf','#fff1e8'],
  noel_cat:['#446f5b','#ffe8cc','#ffede3']
 };
 function strongSilhouette(g,id,r,q){
   const K=armInks[id];if(!K)return false;
   const i=regularRole(id),{o,joint,wrist,held}=r,{s}=o.shape;
   const N=(a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1;return [-y/l,x/l];};
   const M=(a,b,f)=>[a[0]+b[0]*f,a[1]+b[1]*f];
   const I=(a,b,f)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
   const u=N(s,joint),v=N(joint,wrist),mid=[(u[0]+v[0])*.5,(u[1]+v[1])*.5];
   const A=M(s,u,5.05),B=M(joint,mid,4.70),C=M(wrist,v,3.45),
         a=M(s,u,-4.75),b=M(joint,mid,-4.25),c=M(wrist,v,-3.4);
   g.save();g.lineCap='round';g.lineJoin='round';g.strokeStyle='#322638';g.lineWidth=1.48;
   const grad=g.createLinearGradient(A[0],A[1],b[0],b[1]);
   grad.addColorStop(0,K[0]);grad.addColorStop(.56,K[0]);grad.addColorStop(1,'#392936');
   g.fillStyle=grad;g.beginPath();g.moveTo(...A);
   g.quadraticCurveTo(...I(A,B,.52),...B);g.quadraticCurveTo(...I(B,C,.67),...C);
   g.quadraticCurveTo(...wrist,...c);g.quadraticCurveTo(...b,...I(b,a,.48));g.quadraticCurveTo(...a,...A);
   g.closePath();g.fill();g.stroke();
   // Indicate the cuff with a curved band at the same joint as the palm, not a separate floating sprite.
   const cuff=I(joint,wrist,.64),c1=M(cuff,v,3.35),c2=M(cuff,v,-3.35);
   g.strokeStyle=K[1];g.lineWidth=2.05;g.beginPath();g.moveTo(...c1);g.quadraticCurveTo(...cuff,...c2);g.stroke();
   g.restore();return true;
 }
 // Exterior secondary silhouettes. The face, wrists, feet and attachment roots are
 // never sampled. The neutral material is inked into the original outfit's pixels.
 const hems=[
  [0,110,48,57,39,8,-8,1.4,115,128,147,162,'M9 123Q13 135 23 137M13 125Q17 131 21 132'],
  [9,144,50,34,56,15,5,-2.2,145,151,165,176,'M19 154Q23 164 35 162M23 157Q26 160 31 160'],
  [5,103,53,59,55,12,-8,-3,104,113,148,160,'M18 124Q24 112 36 117M21 125Q24 119 29 118'],
  [114,97,33,43,115,141,6,2.8,98,108,126,139,'M120 125Q132 127 137 115M124 123Q130 123 133 120']
 ];
 const fringeParams={
  azure:[1,0],butler:[.68,.09],sakura:[.93,-.08],aurora:[.75,.06],royal:[.64,-.04],noel_whale:[.92,-.1],
  gpt_lotus:[.87,.08],gpt_eclipse:[.97,-.09],noel_dragon:[.77,.11],
  gem_star:[1,0],gem_candy:[.87,-.09],noel_cat:[.98,.11],
  claude_amber:[.84,.07],claude_crimson:[1,-.07],noel_scribe:[.91,.03]
 };
 function hemPose(f,q){
   const [amp,drag]=fringeParams[f.id],r=f.i,p=q.phase,mask=k=>q.quiet?0:idlePulse(...k,p);
   const beats=[
    [[.04,.25,.39,.56],[.30,.53,.67,.90]],[[.11,.40,.55,.73],[.49,.68,.77,.95]],
    [[.02,.19,.30,.49],[.28,.43,.54,.72]],[[.13,.37,.53,.72],[.54,.71,.79,.96]]
   ][r],h=p+drag*.09,u=mask(beats[0]),v=mask(beats[1]);
   const tail=(r===2?Math.sin(6*Math.PI*h)*.23:r===3?Math.sin(2*Math.PI*h)*.17:0)*idlePulse(.02,.18,.72,.99,p);
   return cl(amp*((.82*u-.62*v)*(q.alt===1?-.76:q.alt===2?.88:1)+tail)+(q.quiet?.21*q.soft:0),-1,1);
 }
 function inkHem(g,f,q){
   let d=f.fringe;
   if(!d){
     const [x,y,w,h,root,tip,dy,dx,y0,y1,y2,y3,path]=hems[f.i],
        c=surface(w,h),cg=c.getContext('2d',{willReadFrequently:true});
     cg.drawImage(f.clear,x,y,w,h,0,0,w,h);cg.save();cg.globalCompositeOperation='source-atop';
     cg.translate(-x,-y);cg.lineCap='round';cg.strokeStyle='rgba(255,247,227,.36)';cg.lineWidth=1.05;cg.stroke(new Path2D(path));cg.restore();
     const pix=cg.getImageData(0,0,w,h),weight=new Float32Array(w*h);
     for(let Y=0;Y<h;Y++)for(let X=0;X<w;X++)
       weight[Y*w+X]=ease(0,1,cl((x+X-root)/(tip-root)))*ease(y0,y1,y+Y)*(1-ease(y2,y3,y+Y));
     d=f.fringe={x,y,w,h,dy,dx,base:pix.data,weight,bank:new Map()};
   }
   const {x,y,w,h,dy,dx,base,weight,bank}=d,n=Math.round(hemPose(f,q)*28);
   let c=bank.get(n);
   if(!c){
     c=surface(w,h);const cg=c.getContext('2d'),out=cg.createImageData(w,h),a=out.data,t=n/28;
     for(let Y=0;Y<h;Y++)for(let X=0;X<w;X++){
       const j=Y*w+X,W=weight[j]*t,p=j*4;
       if(!W){a.set(base.subarray(p,p+4),p);continue;}
       const sx=cl(X-W*dx,0,w-1.001),sy=cl(Y-W*dy,0,h-1.001),L=Math.floor(sx),T=Math.floor(sy);
       const u=sx-L,v=sy-T,m=4*(T*w+L),d0=(1-u)*(1-v)*base[m+3],d1=u*(1-v)*base[m+7],d2=(1-u)*v*base[m+4*w+3],d3=u*v*base[m+4*w+7],sum=d0+d1+d2+d3;
       if(sum<.5)continue;
       for(let k=0;k<3;k++)a[p+k]=(base[m+k]*d0+base[m+4+k]*d1+base[m+4*w+k]*d2+base[m+4*w+4+k]*d3)/sum;
       a[p+3]=sum;
     }
     cg.putImageData(out,0,0);bank.set(n,c);
   }
   // Replace, never superimpose the old tip under the new one.
   g.clearRect(x,y,w,h);g.drawImage(c,x,y);
 }
  function togetherArm(f,r){
   const {base,i}=f,A=r.o.shape;
   if(i!==0&&i!==2)return false;
   // One textured outline, not a hand pasted onto the sleeve. The last two
   // cross-sections stay aligned with the forearm, so the cuff and palm share their turn.
   if(!f.armInk){f.armInk=bytes(base);f.armMask=new Uint8Array(W*H);for(let y=98;y<151;y++)for(let x=87;x<121;x++){let sum=0;for(const dx of [.2,.8])for(const dy of [.2,.8])sum+=insideInk(x+dx,y+dy,A.rest)?1:0;f.armMask[y*W+x]=sum;}}
   const src=f.armInk,mask=f.armMask,g=f.g;
   const norm=(x,y)=>{const n=Math.hypot(x,y)||1;return [-y/n,x/n]};
   const between=(a,b)=>norm(b[0]-a[0],b[1]-a[1]);
   const N0=between(A.s,A.e),N1=between(A.e,A.w),rot=(n,t)=>[n[0]*Math.cos(t)-n[1]*Math.sin(t),n[0]*Math.sin(t)+n[1]*Math.cos(t)];
   const mix=(p,q,k)=>[p[0]*(1-k)+q[0]*k,p[1]*(1-k)+q[1]*k];
   const T0=rot(N0,r.upper),T1=rot(N1,r.lower);
   const extend=(p,n,k)=>[p[0]+n[1]*k,p[1]-n[0]*k];
   const tail=i===2?15:16, head=3.0;
   const old=[extend(A.s,N0,-head), A.e, A.w, extend(A.w,N1,tail)],
      fresh=[extend(A.s,T0,-head),r.joint,r.wrist,extend(r.wrist,T1,tail)];
   const oldN=[N0,mix(N0,N1,.50),N1,N1],freshN=[T0,mix(T0,T1,.50),T1,T1];
   function sides(q,n,w){return q.map((p,k)=>[[-1,1].map(s=>[p[0]+n[k][0]*s*w,p[1]+n[k][1]*s*w])][0]);}
   const p=sides(old,oldN,13),d=sides(fresh,freshN,13),tris=[];
   function triangle(a,b,c,u,v,w){
     const den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(den)<.0001)return;
     tris.push({a,b,c,u,v,w,den});
   }
   for(let j=0;j<3;j++){
     triangle(d[j][0],d[j][1],d[j+1][0],p[j][0],p[j][1],p[j+1][0]);
     triangle(d[j][1],d[j+1][1],d[j+1][0],p[j][1],p[j+1][1],p[j+1][0]);
   }
   if(!f.armSurface){f.armSurface=surface(57,61);f.armG=f.armSurface.getContext('2d');f.armData=f.armG.createImageData(57,61);}
   const ink=f.armData, out=ink.data, X=80,Y=92;out.fill(0);
   for(let y=0;y<61;y++)for(let x=0;x<57;x++){
     const xx=x+X+.5,yy=y+Y+.5;
     for(const z of tris){const {a,b,c,u,v,w,den}=z;
       const s=((b[1]-c[1])*(xx-c[0])+(c[0]-b[0])*(yy-c[1]))/den;
       const m=((c[1]-a[1])*(xx-c[0])+(a[0]-c[0])*(yy-c[1]))/den;
       const k=1-s-m;if(s<-.000001||m<-.000001||k<-.000001)continue;
       const ox=u[0]*s+v[0]*m+w[0]*k,oy=u[1]*s+v[1]*m+w[1]*k;
       const sx=Math.floor(ox-.5),sy=Math.floor(oy-.5),fx=ox-.5-sx,fy=oy-.5-sy,put=(y*57+x)*4;
       if(sx>=87&&sx<121&&sy>=98&&sy<151){
         const j=sy*W+sx,q=[j,j+1,j+W,j+W+1],p=[(1-fx)*(1-fy),fx*(1-fy),(1-fx)*fy,fx*fy];
         let as=0,rs=0,gs=0,bs=0;for(let n=0;n<4;n++){
           const z=q[n]*4,a=src[z+3]*p[n]*mask[q[n]]*.25;as+=a;rs+=a*src[z];gs+=a*src[z+1];bs+=a*src[z+2];
         }
         if(as>0){out[put]=rs/as;out[put+1]=gs/as;out[put+2]=bs/as;out[put+3]=as;}
       }
       break;
     }
   }
   f.armG.putImageData(ink,0,0);g.drawImage(f.armSurface,X,Y);return true;
 }
 // Starcat only: front-view cuff and hand drawn in the actor's native coordinates.
 // Canvas outline uses the same wrist for fabric and thumb; no warped source pixels.
 function catHandPose(id,q){
   const p=q.phase, alt=q.alt||0;
   let lift, flick;
   if(id==='noel_cat'){
     lift=idlePulse(.13,.38,.66,.90,p);flick=.24*idlePulse(.38,.54,.55,.75,p);
   }else if(id==='gem_candy'){
     lift=idlePulse(.12,.34,.57,.87,p);flick=.50*idlePulse(.40,.53,.58,.71,p);
   }else{
     lift=idlePulse(.11,.37,.48,.81,p);flick=.40*idlePulse(.36,.44,.47,.62,p);
   }
   if(alt){lift=idlePulse(.10,.29,.64,.88,p)*(.87+alt*.05);flick=.46*idlePulse(.34,.51,.56,.78,p);}
   const up=q.quiet?0:lift, turn=q.quiet?0:flick;
   const shoulder=[96.4,105.7],elbow=[100+2.35*up,115.9-2.5*up];
   const lean=.19+.72*up-.08*turn, advance=[Math.sin(lean),Math.cos(lean)];
   const wrist=[elbow[0]+6.3*advance[0],elbow[1]+6.3*advance[1]];
   const angle=lean+.37*turn, dir=[Math.sin(angle),Math.cos(angle)];
   // Fixed hand volumes fitted against the opposite palm at native size.
   // The cuff root stays fixed; the visible palm is broad even at full reach.
   const dims=id==='noel_cat'?[1.30,1.33]:id==='gem_candy'?[1.52,1.48]:[1.85,1.73];
   const n=[dir[1],-dir[0]], P=(x,y)=>{
     if(y>0){const d=Math.min(1,y*.8);x*=1+(dims[0]-1)*d;y*=dims[1];}
     return [wrist[0]+n[0]*x+dir[0]*y,wrist[1]+n[1]*x+dir[1]*y];
   };
   return {shoulder,elbow,wrist,up,turn,P,held:P(0,4.45),pin:P(.6,6.0)};
 }
 function inkCatHand(g,id,res,part){
   const {elbow:E,wrist:W,up,turn,P}=res,colors=id==='gem_candy'?['#603448','#ac6e8c','#ffd7d1','#7c4a65']:id==='noel_cat'?['#244039','#58776a','#fff0d5','#476759']:['#31253f','#61496d','#e9bfd1','#493454'];
   const fill=(c,w)=>{g.fillStyle=c;g.fill();if(w){g.lineWidth=w;g.stroke();}};
   g.save();g.lineCap=g.lineJoin='round';g.strokeStyle='#332538';
   if(part!=='hand'){
     const d=g.createLinearGradient(94,107,109,126);d.addColorStop(0,colors[1]);d.addColorStop(.47,colors[3]);d.addColorStop(1,colors[0]);
     g.beginPath();g.moveTo(95.35,104.75);g.bezierCurveTo(99.45,103.2,102.4,105.65,103,108.4);
     g.quadraticCurveTo(104.6+up*.75,112.2,E[0]+3.65,E[1]-.4);
     g.quadraticCurveTo(...P(4.05,-3),...P(3.75,.1));
     g.quadraticCurveTo(...P(0,1.7),...P(-3.6,-.1));
     g.quadraticCurveTo(...P(-4.1,-3),E[0]-3.6,E[1]+1.05);
     g.quadraticCurveTo(95,111.4,94.15,107.65);g.quadraticCurveTo(94.0,106.1,95.35,104.75);g.closePath();fill(d,1.78);
     g.strokeStyle=colors[1];g.lineWidth=.8;g.beginPath();g.moveTo(99.7,106.9);g.quadraticCurveTo(101.1+up,110, E[0]+1.7,E[1]-2);g.stroke();
   }
   if(part!=='sleeve'){
     g.strokeStyle='#332538';
     // Thumb branches from the palm toward the body. Knuckles are grouped,
     // with one shallow notch rather than a disconnected round blob.
     const thumb=1.0+up*.75+turn*.8, grad=g.createLinearGradient(...P(0,0),...P(0,7.4));
     grad.addColorStop(0,'#fff1e3');grad.addColorStop(.57,'#ffe2d0');grad.addColorStop(1,'#eeb29a');
     g.beginPath();g.moveTo(...P(-2.75,-.62));g.bezierCurveTo(...P(-3.05,1.1),...P(-4.05,1.35),...P(-4.13,2.75+thumb*.35));
     g.quadraticCurveTo(...P(-4.62,4.25+thumb*.32),...P(-3.17,4.65));
     g.quadraticCurveTo(...P(-2.5,4.7),...P(-2.35,4.27));
     g.quadraticCurveTo(...P(-2.38,6.62),...P(-.7,7.15));
     g.bezierCurveTo(...P(.27,7.7),...P(2.31,7.47),...P(3.35,6.09));
     g.quadraticCurveTo(...P(4.28,4.3),...P(3.52,1.55));g.quadraticCurveTo(...P(3.23,.02),...P(2.84,-.58));g.closePath();fill(grad,1.56);
     g.strokeStyle='#b87674';g.lineWidth=.63;g.beginPath();g.moveTo(...P(-1.9,4.56));g.quadraticCurveTo(...P(-1.55,3.78),...P(-.86,3.49));g.stroke();
     g.strokeStyle='#332538';g.beginPath();g.moveTo(...P(-3.8,-2.0));g.quadraticCurveTo(...P(0,-.70),...P(3.9,-2.02));
     g.lineTo(...P(3.7,.02));g.quadraticCurveTo(...P(0,1.72),...P(-3.7,-.02));g.closePath();fill(colors[2],.91);
   }
   g.restore();
 }
 function wholeIdleFrame(f,q){
   const {g,whole,base,clear,orb,i,id}=f,pose=motionPlan(f,q),oneArm=i===0||i===2,cat=i===2?catHandPose(id,q):null;
   g.clearRect(0,0,W,H);
   {
     g.drawImage(i===0&&q.quiet?base:clear,0,0);inkHem(g,f,q);if(cat)inkCatHand(g,id,cat,"sleeve");
     if(orb){
       const b=pose.map(p=>p.delta),mag=id==='gpt_eclipse'?.49:.86;
       g.drawImage(orb,(b[0][0]+b[1][0])*.50,(b[0][1]+b[1][1])*.50*mag);
     }
     for(const r of pose){
       if(oneArm)continue;
       const {o,upper,lower,joint,wrist,seat}=r,{s,e,w}=o.shape;
       // Paint the elbow once beneath the two sleeve sections. The cuff is
       // in front of the palm root; a change in wrist angle cannot add sleeve
       // or forearm length or reveal a second rendered palm.
       drawRigid(g,o.seam,e,joint,(upper+lower)*.5);
       drawRigid(g,o.upper,s,s,upper);
       drawRigid(g,o.palm,w,wrist,seat);
       drawRigid(g,o.lower,e,joint,lower);
     }
   }
   const kp=[...ornamentPin[oldModelAlias(id)]];
   if(i===1&&id==='gpt_lotus'){
     kp[0]+=(pose[0].delta[0]+pose[1].delta[0])*.50;
     kp[1]+=(pose[0].delta[1]+pose[1].delta[1])*.43;
   }else{
     const z=pose[pose.length-1];
     kp[0]=z.held[0];kp[1]=z.held[1];
     if(cat){kp[0]=cat.pin[0];kp[1]=cat.pin[1];if(id==='noel_cat'){kp[0]+=6.0;kp[1]-=2.9;}}
     if(id==='claude_amber'){kp[0]=ornamentPin[id][0];kp[1]=ornamentPin[id][1];}
   }
   if(winterModelDefs[id])winterIdleProp(g,id,q,kp);else{stillOrnament(g,id,q,kp);if(!q.quiet)stagedAccent(g,id,q,kp);}
   if(i===0&&!q.quiet)for(const r of pose)togetherArm(f,r);
   if(cat)inkCatHand(g,id,cat,"hand");
   if(cat)Object.assign(pose[0],{held:cat.held,wrist:cat.wrist,joint:cat.elbow});
   return {whole,pose,pin:kp};
 }
 // Hand-placed expression beats, rendered inside the native eye and mouth bounds only.
 const actingFaces={
   azure:['送泡后轻笑','joy',.35,.46,.54,.66,0,0,[[.21,.052,'b']]],
   butler:['看清怀表后点笑','focus',.52,.59,.66,.77,0,0,[[.26,.052,'b'],[.86,.050,'b']]],
   sakura:['扇边弯眼笑','gentle',.33,.42,.51,.65,4,4,[[.78,.054,'b']]],
   aurora:['灯亮时小小惊叹','wonder',.41,.49,.60,.75,0,0,[[.27,.044,'b']]],
   royal:['收杖一笑','smirk',.45,.52,.66,.77,0,0,[[.23,.049,'b']]],
   gpt_lotus:['托珠闭目一瞬','calm',.35,.44,.54,.67,4,4,[[.85,.057,'b']]],
   gpt_eclipse:['翻符后挑起嘴角','stern',.43,.50,.64,.76,0,0,[[.23,.051,'b']]],
   gem_star:['拨完星坠才眨一眼','grin',.32,.39,.45,.54,0,4,[[.76,.057,'b']]],
   gem_candy:['糖棍转到手心偷笑','giggle',.36,.44,.51,.63,4,4,[[.18,.043,'b'],[.70,.050,'b']]],
   claude_amber:['翻到下一页若有所悟','study',.46,.56,.64,.78,0,0,[[.20,.047,'b'],[.86,.047,'b']]],
   claude_crimson:['印落才抿笑','satisfied',.53,.62,.74,.86,0,0,[[.48,.049,'b']]]
 };
 const faceCoords=[
   {e:[[65,74.7],[90.7,74.8]],m:[77.6,85.8]},
   {e:[[64.7,73.9],[89.5,74.2]],m:[77.1,85.0]},
   {e:[[65.5,73.9],[91.0,74.0]],m:[77.8,86.1]},
   {e:[[65.0,69.9],[91.9,69.8]],m:[79.0,81.6]}
 ];
 const mouthInk={
   joy:[3.9,1.55,2.3], focus:[2.8,.8,0], gentle:[4.0,2.4,1.6], wonder:[1.65,.3,1.85],
   smirk:[3.5,1.35,.5], calm:[2.65,1.35,0], stern:[3.15,.35,0], grin:[3.95,1.40,2.6],
   giggle:[3.6,1.35,2.6], study:[2.45,.55,.25], satisfied:[3.35,1.55,0]
 };
 function quietEyePulse(id,t){
   const i=regularRole(id),period=[8.9,10.6,9.8,11.2][i],m=(t+1.1+i*.75)%period;
   return idlePulse(.03,.09,.115,.185,m);
 }
 function paintActingFace(g,id,phase,plate,quietBlink=0,alt=false){
   const i=regularRole(id),P=secondaryFace(oldModelAlias(id),phase,alt),F=faceCoords[i];
   const [caption,kind,a,b,c,d,L,R,pulses]=P;
   const hold=idlePulse(a,b,c,d,phase);
   let bl=quietBlink;
   // Natural blinking follows its own slow clock, independent of the pose.
   // Slow emotions should not freeze the eyes at a half-blink.
   // Close on a short excursion, then keep the original clear iris for the hold.
   const smileLid=0;
   const eyelids=[Math.max(smileLid*L,4*bl),Math.max(smileLid*R,4*bl)];
   if(eyes.complete&&eyes.naturalWidth){
     for(let j=0;j<2;j++){
       const lev=Math.min(4,Math.round(eyelids[j]));if(!lev)continue;
       const x=j===0?52:78;
       g.drawImage(eyes,i*154+x,lev*33,25,33,x,55,25,33);
     }
   }
   if(hold>.012){
     const [x,y]=F.m,[span,bend,open]=mouthInk[kind].map(n=>n*(bigMood[kind]||1));
     // Restore only the small mouth patch with cheek color from the same costume.
     const skin=plate.getContext('2d',{willReadFrequently:true}).getImageData(Math.round(x-5.8),Math.round(y-1.1),1,1).data;
     const col='rgb('+Array.from(skin).slice(0,3).join(',')+')';
     g.save();g.globalAlpha=hold;
     const q=g.createRadialGradient(x,y,.6,x,y,6.6);
     q.addColorStop(0,col);q.addColorStop(.70,col);q.addColorStop(1,'rgba('+Array.from(skin).slice(0,3).join(',')+',0)');
     g.fillStyle=q;g.beginPath();g.ellipse(x,y,6.5,4.45,0,0,Math.PI*2);g.fill();
     if(['grin','joy','wonder','giggle'].includes(kind)){
       g.fillStyle='#f5a4a0';g.globalAlpha=.25*hold;
       for(const dx of [-16,16]){g.beginPath();g.ellipse(x+dx,y-2.5,3.6,1.55,0,0,Math.PI*2);g.fill();}
       g.globalAlpha=hold;
     }
     g.strokeStyle='#985951';g.fillStyle='#a7585b';g.lineWidth=1.04;g.lineCap='round';g.beginPath();
     const skew=kind==='smirk'?1.30:kind==='stern'?1.56:0;
     if(kind==='wonder'){g.ellipse(x,y+.35,span,open*.69,0,0,Math.PI*2);g.fill();g.stroke();}
     else{
       g.moveTo(x-span,y+skew*.26);
       g.quadraticCurveTo(x,y+bend,x+span,y-skew);
       if(open>1){g.quadraticCurveTo(x+.4,y+open+.85,x-span,y+skew*.26);g.fill();}
       g.stroke();
       if(open>2){g.strokeStyle='#edaa96';g.lineWidth=.66;g.beginPath();g.moveTo(x-1,y+open*.65);g.lineTo(x+1.1,y+open*.63);g.stroke();}
     }
     g.restore();
   }
   return {caption,weight:hold,lid:Math.round(Math.max(...eyelids))};
 }
 // Quiet stance and performed beats are separate. Cue timing is wardrobe-specific.
 const idleDirection={
   azure:[1.32,.66,.24],butler:[1.65,.91,.45],sakura:[.95,.66,.53],aurora:[1.84,.75,.71],
   royal:[1.64,.93,.49],gpt_lotus:[1.6,.89,.63],gpt_eclipse:[1.35,.83,.43],
   gem_star:[.91,.52,.34],gem_candy:[1.29,.74,.68],claude_amber:[1.61,.92,.62],claude_crimson:[1.74,.79,.57]
 };
 const shownActs={
   azure:'托起潮泡，看它飘走',butler:'听完表针，合上表盖',sakura:'展开樱扇，再向内一收',
   aurora:'弦月亮起，手心接光',royal:'轻点权杖，回手行礼',gpt_lotus:'双掌托珠，屏息再放下',
   gpt_eclipse:'先稳住符牌，再翻腕',gem_star:'拨星，追着它眨眼',gem_candy:'糖棍一转，赶紧接稳',
   claude_amber:'指尖翻页，停一下读',claude_crimson:'按下印章，揭起来看'
 };
 function directIdle(id,time){
   const style=oldModelAlias(id),[before,tempo,tail]=idleDirection[style],quiet=before*.49,active=costumeStudio[style].secs*tempo,total=quiet+active+tail;
   const t=(time%total+total)%total,alt=Math.floor(Math.max(0,time)/total)%3;
   if(t<quiet||t>=quiet+active){
     const f=t<quiet?t/quiet:(t-quiet-active)/tail;
     return {phase:0,quiet:true,alt,soft:Math.sin(Math.PI*f)**2*(t<quiet?1:.63),blink:idlePulse(.18,.24,.28,.35,f),total};
   }
   return {phase:cl((t-quiet)/active),quiet:false,alt,soft:0,blink:0,total};
 }
 function stagedAccent(g,id,q,kp){
   // A prop briefly leaves or leads the hand, then resolves; no extra loop or halo.
   const p=q.phase,active=q.alt?idlePulse(.23,.32,.43,.61,p):idlePulse(.41,.50,.64,.80,p);
   if(active<.012)return;
   const [x,y]=kp,z=cl(q.alt?(p-.23)/.38:(p-.41)/.39),s=Math.sin(Math.PI*z),r=active;
   g.save();g.globalAlpha=.86*r;g.lineCap='round';g.lineWidth=1.1;
   const line=(x0,y0,x1,y1,col)=>{g.strokeStyle=col;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();};
   const bead=(xx,yy,rx,ry,color)=>E(g,xx,yy,rx,ry,color);
   if(id==='azure'){
     const dx=12+16*z,dy=9+28*z,px=x+dx,py=y-dy;
     bead(px,py,3.7-z*1.4,4.0-z*1.4,'#84dcea');bead(px-1.0,py-1.0,1,1,'#efffff');
     bead(x+dx*.84,y-dy*.65,1.55,1.65,'#ace9f0');
   }else if(id==='gem_star'){
     const X=x+8+20*z,Y=y-6-17*s;line(X-3,Y,X+3,Y,'#ffdf8b');line(X,Y-3,X,Y+3,'#fff0ac');
     bead(x+4+9*z,y-3-9*s,1.2,1.2,'#dfb4ff');
   }else if(id==='gem_candy'){
     const X=x+7*s,Y=y-13*s;line(X-2,Y-2,X+.8,Y-4,'#fff2ef');bead(X+3,Y-7,1.2,1.2,'#ffc0d7');
   }else if(id==='sakura'){
     const X=x+9+12*z,Y=y-7+6*z;g.translate(X,Y);g.rotate(z*3.2);
     bead(0,0,2.5,1.4,'#ff9aae');bead(6,6,1.8,1.05,'#ffc2c8');
   }else if(id==='aurora'){
     bead(x-7,y-12-6*z,2-s*.55,2-s*.55,'#9af1c8');bead(x-11,y-7-6*z,1.25,1.25,'#deffe8');
   }else if(id==='gpt_lotus'){
     bead(x-9-4*z,y-10-5*z,1.7,1.7,'#ddc9ff');bead(x+8+4*z,y-9-6*z,1.3,1.3,'#f3dfff');
   }else if(id==='gpt_eclipse'){
     line(x+4,y-9,x+8,y-12,'#ff947c');line(x+8,y-12,x+4,y-14,'#ffc182');
   }else if(id==='butler'){
     const X=x+8,Y=y-8;g.strokeStyle='#f3eccc';g.beginPath();g.arc(X,Y,3+z*3,-1.1,.6);g.stroke();
   }else if(id==='royal'){
     line(x-8,y-7,x-12,y-10,'#ffe096');line(x-7,y-9,x-8,y-14,'#fff3c1');
   }else if(id==='claude_amber'){
     const u=5*s;line(x+6,y-11-u,x+9,y-9-u,'#fff0cc');line(x+8,y-13-u,x+11,y-11-u,'#ffe0a1');
   }else if(id==='claude_crimson'){
     bead(x-5-5*z,y+1+3*z,1.6,1.1,'#e79072');bead(x+6+5*z,y+2+3*z,1.2,1.0,'#ffb280');
   }
   g.restore();
 }
 const secondBit={
 azure:['追泡后接住','wonder',[[.14,2,5],[.28,-7,-31],[.44,-19,-37],[.53,-18,-32],[.64,-6,-20],[.80,-10,-27],[.9,-2,-7]],.22,.57],
 butler:['表盖合上再轻拍','satisfied',[[.18,-4,-4],[.35,-13,-22],[.47,-16,-27],[.56,-7,-8],[.65,-11,-15],[.77,-5,-6]],.45,.72],
 sakura:['扇合到一半重新展开','grin',[[.10,3,5],[.27,-18,-34],[.39,-11,-19],[.50,-9,-17],[.65,-22,-44],[.79,-13,-22],[.91,1,3]],.47,.75],
 aurora:['护住将熄的月光','calm',[[.18,-4,-7],[.37,-15,-20],[.51,-18,-35],[.68,-19,-31],[.82,-14,-15],[.91,-4,-5]],.34,.72],
 royal:['杖尖回礼','gentle',[[.16,-3,-2],[.37,-14,-10],[.48,-20,-19],[.57,-20,-16],[.72,-17,-10],[.87,-3,-1]],.30,.63],
 gpt_lotus:['双手把珠慢慢拢回','study',[[.18,4,-6],[.39,17,-38],[.49,22,-44],[.64,22,-35],[.84,7,-17],[.94,-1,1]],.45,.82],
 gpt_eclipse:['先把符牌转到正面再确认','focus',[[.13,4,-6],[.23,17,-36],[.37,14,-30],[.52,20,-43],[.69,17,-37],[.86,4,-14]],.22,.67],
 gem_star:['拨过头，赶紧把星接回来','wonder',[[.11,2,5],[.25,-14,-42],[.37,-14,-41],[.49,-5,-12],[.61,-14,-32],[.76,-10,-20],[.92,0,1]],.25,.62],
 gem_candy:['糖棍弹一下，两下才接稳','joy',[[.09,2,6],[.23,-15,-34],[.36,-4,-12],[.51,-15,-36],[.61,-9,-23],[.76,-12,-26],[.88,1,2]],.34,.68],
 claude_amber:['手指停在刚读过的一行','gentle',[[.15,2,2],[.31,-9,-16],[.44,-17,-31],[.62,-18,-29],[.72,-14,-26],[.89,-2,-4]],.44,.78],
 claude_crimson:['把封蜡翻过来验印','smirk',[[.13,-4,-3],[.34,-17,-30],[.48,-9,-16],[.60,-15,-26],[.78,-10,-15],[.92,0,1]],.51,.83]
 };
 function secondaryFace(id,phase,alt){
   if(!alt)return actingFaces[id];
   const [title,kind,,a,b]=(alt===2?thirdBit:secondBit)[id],dt=b-a;
   const wink=kind==='grin'||kind==='gentle';
   return [title,kind,a,a+.28*dt,a+.64*dt,b,wink?3.7:0,wink&&id!=='sakura'?3.7:0,[[.85,.046,'b']]];
 }
 function secondaryCurve(id,t,take){
   const m=(take===2?thirdBit:secondBit)[id][2],seq=[[0,0,0],...m,[1,0,0]];
   let j=seq.findIndex((v,i)=>i&&t<v[0]);if(j<1)j=seq.length-1;
   const a=seq[j-1],b=seq[j],d=b[0]-a[0],u=cl((t-a[0])/d),u2=u*u,u3=u2*u;
   return [1,2].map(k=>{
     const left=j===1?0:(a[k]-seq[j-2][k])/(a[0]-seq[j-2][0]);
     const right=j===seq.length-1?0:(seq[j+1][k]-b[k])/(seq[j+1][0]-b[0]);
     const rise=(b[k]-a[k])/d;
     const l=left*rise>0?2*left*rise/(left+rise):0,r=right*rise>0?2*right*rise/(right+rise):0;
     return ((2*u3-3*u2+1)*a[k]+(u3-2*u2+u)*d*l+(3*u2-2*u3)*b[k]+(u3-u2)*d*r)*Math.PI/180;
   });
 }
 const thirdBit={
 azure:['抬袖护住潮泡','wonder',[[.08,5,6],[.20,-8,-18],[.31,-22,-42],[.48,-25,-43],[.63,-13,-26],[.85,0,3]],.30,.64],
 butler:['抬表耳边听针','calm',[[.14,-3,-4],[.30,-16,-23],[.43,-21,-39],[.62,-19,-31],[.72,-11,-23],[.88,-4,-2]],.41,.75],
 sakura:['把折扇扫开又挡一下','grin',[[.12,4,8],[.26,-16,-21],[.37,-24,-42],[.51,-25,-36],[.65,-12,-17],[.88,2,2]],.33,.65],
 aurora:['拢月灯等它亮起来','wonder',[[.17,1,2],[.32,-9,-17],[.48,-16,-34],[.65,-24,-42],[.79,-14,-22],[.92,-3,-3]],.48,.79],
 royal:['扬杖点一下再收礼','smirk',[[.12,3,4],[.28,-8,-18],[.44,-22,-31],[.54,-25,-25],[.68,-14,-20],[.84,-3,-3]],.38,.76],
 gpt_lotus:['把珠捧高再慢慢放回','calm',[[.13,-3,4],[.27,12,-28],[.43,25,-49],[.61,23,-46],[.76,12,-28],[.89,2,-6]],.38,.71],
 gpt_eclipse:['托住符角再翻两下','stern',[[.08,-1,-3],[.27,20,-45],[.42,15,-27],[.53,23,-43],[.67,16,-32],[.86,2,-7]],.27,.64],
 gem_star:['把小星推远再伸手接','grin',[[.11,4,7],[.22,-12,-26],[.35,-20,-44],[.48,-8,-20],[.60,-17,-37],[.77,-7,-16],[.92,0,1]],.32,.68],
 gem_candy:['抛高糖棍，抬手接牢','wonder',[[.10,3,5],[.22,-18,-35],[.35,-23,-41],[.47,-8,-14],[.56,-17,-32],[.75,-8,-18],[.87,1,1]],.30,.67],
 claude_amber:['把书页展开，读完再合','study',[[.10,2,3],[.26,-10,-23],[.39,-24,-43],[.55,-22,-42],[.69,-17,-31],[.88,0,-3]],.43,.73],
 claude_crimson:['看清印痕再举信','satisfied',[[.16,4,3],[.32,-8,-18],[.45,-17,-34],[.54,-11,-17],[.67,-23,-35],[.86,0,1]],.53,.79]
 };
 const bigMood={joy:1.19,focus:1.10,gentle:1.16,wonder:1.25,smirk:1.15,calm:1.05,stern:1.12,grin:1.17,giggle:1.20,study:1.08,satisfied:1.15};
 const iCheck=id=>[0,2].includes(regularRole(id));
 // Full-body cels approved for the first four heroes, 15 costumes. Lobby-only.
 const FullCels={};
 const fullCelImages=new Map();
 function ensureFullCel(id){
   const cfg=FullCels[id];if(!cfg)return null;
   const cached=fullCelImages.get(id);if(cached)return cached;
   const im=new Image(),r={im,cfg,ready:false,failed:false,ends:[],total:0};
   for(const hold of cfg.h)r.ends.push(r.total+=hold);
   fullCelImages.set(id,r);
   const check=()=>{r.ready=im.naturalWidth===768&&im.naturalHeight===996;r.failed=!r.ready;};
   im.onload=check;im.onerror=()=>{r.failed=true;};im.src=cfg.s;
   if(im.complete&&im.naturalWidth)check();
   return r;
 }
 function showFullCel(ctx,id,time,w,h,preview,forceStill=false){
   const r=ensureFullCel(id);if(!r?.ready)return false;
   const paintStatic=forceStill||(reduced.matches&&override!==true);
   const t=paintStatic?0:(Math.max(0,time)*60)%r.total;
   const i=Math.max(0,r.ends.findIndex(k=>k>t)),k=ctx.canvas?.dataset;
   ctx.save();
   if(preview){
     const scale=Math.min(w/154,h/192)*.93;
     ctx.translate((w-154*scale)/2,(h-192*scale)*.88);ctx.scale(scale,scale);
   }
   ctx.imageSmoothingEnabled=true;
   ctx.imageSmoothingQuality='medium';
   ctx.drawImage(r.im,(i%6)*128,Math.floor(i/6)*166,128,166,13,13,128,166);
   ctx.restore();
   if(k){
     k.fullIdleFrames=String(r.cfg.h.length);k.fullIdleFrame=String(i+1);k.fullIdleSkin=id;
     k.fullIdleStage=r.cfg.c[i]||r.cfg.a;k.idleStyle='complete-cels';k.idleBeat=paintStatic||i===0?'quiet':'gesture';
   }
   return {phase:t/r.total,cel:i,lid:-1,move:r.cfg.a,beat:i/(r.cfg.h.length-1),position:[0,0,0]};
 }

 function studioFront(ctx,id,time,w,h,preview){
   const newCel=showFullCel(ctx,id,time,w,h,preview);
   if(newCel)return newCel;
   const plate=fixedIdlePlate(id);if(!plate)return false;
   ctx.save();
   if(preview){const scale=Math.min(w/W,h/H)*.93;ctx.translate((w-W*scale)/2,(h-H*scale)*.88);ctx.scale(scale,scale);}
   ctx.drawImage(plate,0,0);ctx.restore();
   return {phase:0,cel:0,lid:-1,move:FullCels[id]?.a||'站定',beat:0,position:[0,0,0]};
 }
 function shootCostumeInk(g,id,age,slot=0){
   const p=costumeStudio[id];if(!p||reduced.matches||age<0||age>p.life)return false;
   const z=cl(age/p.life),a=ease(.0,.15,z)*(1-ease(.51,1,z));
   if(a<=.005)return false;
   const x=6+z*18,d=p.tint;
   g.save();g.globalAlpha*=.80*a;g.strokeStyle=d;g.fillStyle=d;g.lineWidth=1.22;g.lineCap='round';g.lineJoin='round';
   function line(points){
     g.beginPath();g.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)g.lineTo(points[i][0],points[i][1]);g.stroke();
   }
   function particle(px,py,s=1){g.beginPath();g.ellipse(px,py,s,s*.77,0,0,Math.PI*2);g.stroke();}
   function diamond(px,py,r){line([[px-r,py],[px,py-r*.87],[px+r,py],[px,py+r*.87],[px-r,py]]);}
   switch(p.kind){
     case 'foam':
       particle(x,-3.9-z*7,2.65*(1-z*.42));particle(x+4,2.2+z*6,2.27*(1-z*.5));particle(x-1,0,.88);break;
     case 'lotus':
       for(let j=-1;j<=1;j++){const y=j*4+z*j*8;
         g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+3,y-3,x+6,y-1);g.quadraticCurveTo(x+5,y+3,x,y);g.stroke();}break;
     case 'twin':
       diamond(x+2,Math.sin(z*4)*5,3.1);diamond(x+7,-Math.sin(z*4)*7,2.2);line([[x-2,2],[x,2],[x+1,1]]);break;
     case 'page':
       line([[x,-2],[x+6,-4-z*3],[x+7,1],[x+1,3],[x,-2]]);
       line([[x+1,.05],[x+4,-1-z],[x+5,-1-z]]);line([[x+3,4+z*3],[x+5,5+z*3]]);break;
     case 'watch':
       g.beginPath();g.arc(x+2,0,3.1+z*2,-2.0+z*.8,1.1+z*.8);g.stroke();
       line([[x,1],[x+3,0],[x+3+Math.cos(z*7)*6,Math.sin(z*7)*6]]);break;
     case 'petal':
       for(let j=0;j<5;j++){const theta=j*Math.PI*2/5+z*.93;
         g.save();g.translate(x+Math.cos(theta)*(4.1+z*6),Math.sin(theta)*(3.0+z*8));
         g.rotate(theta+.3);g.beginPath();g.ellipse(0,0,2.25-z,.97,0,0,Math.PI*2);g.fill();g.restore();}break;
     case 'moon':
       g.beginPath();g.moveTo(x-1,4+z*4);g.quadraticCurveTo(x+2,-9-z*4,x+10,-4);g.stroke();
       g.beginPath();g.moveTo(x-1,4+z*4);g.quadraticCurveTo(x+4,-3-z*4,x+10,-4);g.stroke();break;
     case 'crown':
       line([[x-1,-2],[x+1,-5-z*2],[x+3,-1],[x+5,-7-z*3],[x+7,-1],[x+9,-4],[x+9,1],[x+1,1]]);
       particle(x+2,4+z*2,.82);particle(x+7,4+z*2,.82);break;
     case 'horn':
       line([[x-1,-4-z*4],[x+3,-2],[x+10,-1],[x+6,-4-z*4]]);
       line([[x-1,4+z*4],[x+3,2],[x+10,1],[x+6,4+z*4]]);break;
     case 'sugar':
       g.beginPath();for(let j=0;j<=18;j++){const n=j*.37+z*5,s=3.2-j*.115;
         const px=x+3+Math.cos(n)*s,py=Math.sin(n)*s;if(j)g.lineTo(px,py);else g.moveTo(px,py);}g.stroke();
       E(g,x+8,Math.sin(z*7)*5,1.05,.82,d);break;
     case 'seal':
       diamond(x+2,0,3.5+z*1.2);diamond(x+2,0,1.6);
       line([[x+4,-3],[x+7+z*5,-4-z*3]]);line([[x+5,3],[x+8+z*5,4+z*3]]);break;
   }
   g.restore();return true;
 }
 function studioRead(id){const w=costumeStudio[id];return w?{idle:FullCels[id]?.a||shownActs[id]||idleNames[id]||w.move,fx:w.hit,kind:w.kind}:null;}
 
 const legacyInk=new WeakMap();
 function studioWeapon(g,p,id,time,look,world,tip,dual,weapon){
   const spec=costumeStudio[id],stamp=p.noteAt,age=time-stamp;
   if(!spec||reduced.matches||!Number.isFinite(stamp)||age<0||age>spec.life)return;
   let q=legacyInk.get(p);
   if(!q||q.stamp!==stamp||q.id!==id||q.weapon!==weapon){
     if(!look.preview&&(age>.067||p.muzzleFlash<=0))return;
     const from=g.getTransform(),inv=world.inverse();
     const uv=(x,y)=>{const a=from.a*x+from.c*y+from.e,b=from.b*x+from.d*y+from.f;
       return [inv.a*a+inv.c*b+inv.e,inv.b*a+inv.d*b+inv.f];};
     const points=(dual?[-9,9]:[0]).map(y=>{
       const a=uv(tip,y),b=uv(tip+1,y);
       return [a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0])];
     });
     legacyInk.set(p,q={stamp,id,weapon,points});
   }
   let drawn=false;
   for(const [x,y,a] of q.points){
     g.save();g.setTransform(world);g.translate(x,y);g.rotate(a);if(dual)g.scale(.75,.75);
     drawn=shootCostumeInk(g,id,age)||drawn;g.restore();
   }
   
   if(drawn)log.legacyStudio={id,weapon,fx:spec.hit,stamp,age,points:q.points};
 }

 // Only these 7 permanent shop designs use the new costume art path.
 // Christmas looks, Diva and Feiyue deliberately never resolve through this table.
  const winterModelDefs={
  noel_whale:{i:0,hair:['233252','46648b','89bfd8'],cloth:['491c30','a8455c','ffe7d6'],trim:'#ffecd3',support:'#903d51',shade:'#522938',mark:'winBell',pace:1},
  noel_dragon:{i:1,hair:['4b4863','b8c3d4','fdf7ec'],cloth:['373557','7769ad','eee8ff'],trim:'#e9f7ff',support:'#9a93c8',shade:'#48405e',mark:'winSnow',pace:1},
  noel_cat:{i:2,hair:['281d3b','5b3a7b','ac87c2'],cloth:['263f39','46775c','f5e8d8'],trim:'#fff1df',support:'#a4445b',shade:'#32473f',mark:'winGift',pace:1},
  noel_scribe:{i:3,hair:['531c2c','c44650','f89869'],cloth:['55242d','8f4458','ffeacb'],trim:'#f4d4ad',support:'#a75a63',shade:'#562b37',mark:'winPost',pace:1}
 };
 function winterModelStitch(g,id,cx,y,scale){
   const d=winterModelDefs[id];if(!d)return;
   const k=d.i;
   g.save();g.translate(cx,y);g.scale(scale,scale);g.lineWidth=1.45;g.lineJoin='round';g.lineCap='round';g.strokeStyle='#35243d';
   g.fillStyle=['#a94e62','#8274a9','#4d776b','#9a4358'][k];
   g.beginPath();g.moveTo(-12,6);g.quadraticCurveTo(-11,-7,-2,-10);g.quadraticCurveTo(6,-14,13,-6);g.lineTo(13,0);g.quadraticCurveTo(4,-5,7,3);g.lineTo(10,6);g.closePath();g.fill();g.stroke();
   g.fillStyle=['#fff2df','#f2ecff','#fff4df','#f9e2c7'][k];g.beginPath();g.roundRect(-13,3,24,5,2.4);g.fill();g.stroke();E(g,14,-4,2.9,2.9,d.trim);
   if(k===2){g.strokeStyle='#fee0a4';g.beginPath();g.moveTo(-4,2);g.lineTo(0,-4);g.lineTo(4,2);g.stroke();}
   g.restore();
 }
 function winterHem(g,id,cx,y,s){
   const k=winterModelDefs[id]?.i;if(k==null)return;
   g.save();g.translate(cx,y);g.scale(s,s);g.lineWidth=1;g.lineCap='round';g.strokeStyle='#f9dcad';
   const path=['M-9 0Q0 4 9 0M-4 3H4','M0-7V7M-5-3L5 3M5-3L-5 3','M-10 0H10M-8 3H8','M-7-3L0 2L7-3M-3 4H3'][k];
   g.stroke(new Path2D(path));g.restore();
 }
 function oldModelAlias(id){
   return ({noel_whale:'azure',noel_dragon:'gpt_lotus',noel_cat:'gem_star',noel_scribe:'claude_amber'})[id]||id;
 }
 function winterIdleProp(g,id,q,pin){
   if(q.quiet)return;
   const [x,y]=pin,z=q.phase;
   const live=idlePulse(.16,.30,.69,.88,z);if(live<.02)return;
   g.save();g.translate(x,y);g.globalAlpha=live;g.lineWidth=1.1;g.lineJoin='round';g.strokeStyle='#4e3547';
   const kind=winterModelDefs[id].i;
   if(kind===0){
     g.rotate(.22*Math.sin(z*35)*live);g.fillStyle='#efbd6c';g.beginPath();g.moveTo(-4,5);g.quadraticCurveTo(-2,4,-2,-3);g.quadraticCurveTo(0,-7,2,-3);g.quadraticCurveTo(2,4,4,5);g.closePath();g.fill();g.stroke();E(g,0,6,1.1,1.1,'#ffe2a1');
   }else if(kind===1){
     g.rotate(z*1.5);g.strokeStyle='#def8ff';g.stroke(new Path2D('M0-6V6M-5-3L5 3M5-3L-5 3M-2-5L0-3L2-5'));E(g,0,0,1.3,1.3,'#fff');
   }else if(kind===2){
     g.fillStyle='#b95166';g.beginPath();g.roundRect(-5,-4,10,9,1.5);g.fill();g.stroke();g.strokeStyle='#ffd99b';g.stroke(new Path2D('M0-4V5M-5 0H5'));g.save();g.translate(-4,-4);g.rotate(-.8*idlePulse(.37,.5,.65,.79,z));g.fillStyle='#d96578';g.fillRect(-.5,-1,9,2.5);g.restore();
   }else{
     g.rotate(-.14);g.fillStyle='#fff1cf';g.fillRect(-6,-4,12,8);g.strokeRect(-6,-4,12,8);g.stroke(new Path2D('M-5-3L0 0L5-3'));E(g,0,1.2,1.5,1.5,'#bc6771');
   }
   g.restore();
 }

 const regular={
   ...winterModelDefs,
   butler:{i:0,hair:['233252','46648b','89bfd8'],cloth:['172331','30475a','a6bdcd'],trim:'#bce0e5',support:'#233746',shade:'#142636',mark:'watch',pace:1.04},
   sakura:{i:0,hair:['5e2745','e56e9a','ffdcdf'],cloth:['633448','e888a7','fff0e9'],trim:'#fff0ba',support:'#b14c6d',shade:'#6b324d',mark:'blossom',pace:1.10},
   aurora:{i:0,hair:['124956','44b2a4','cbf9cb'],cloth:['182643','344486','a4e4e6'],trim:'#a6fae4',support:'#283974',shade:'#20375c',mark:'moon',pace:.84},
   royal:{i:0,hair:['4b4863','b8c3d4','fdf7ec'],cloth:['232039','503f5d','e8bd7d'],trim:'#ffdf93',support:'#38263e',shade:'#251c2c',mark:'crown',pace:.91},
   gpt_eclipse:{i:1,hair:['281d3b','5b3a7b','ac87c2'],cloth:['2b213a','593b72','ca9a7c'],trim:'#fbd18c',support:'#532a49',shade:'#35203d',mark:'horn',pace:.89},
   gem_candy:{i:2,hair:['674156','ea8e9e','ffdab3'],cloth:['603043','d499b6','fff0dd'],trim:'#ffeb99',support:'#ad4f86',shade:'#74385f',mark:'bow',pace:1.16},
   claude_crimson:{i:3,hair:['531c2c','c44650','f89869'],cloth:['312231','683644','e5b174'],trim:'#ffd27c',support:'#533044',shade:'#34212e',mark:'seal',pace:.92}
 };
 const wardrobeCaps=new Map(),wardrobeFrames=new Map(),wearHomes=new Map();
 const RGB=h=>[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];
 for(const w of Object.values(regular)){w.hairRGB=w.hair.map(RGB);w.clothRGB=w.cloth.map(RGB);}
 const anyClassic=id=>isBase(id)||Object.hasOwn(regular,id);
 const regularRole=id=>regular[id]?.i??m[id];
 function clothPattern(g,s,x,y,z,what=s.mark){
   g.save();g.translate(x,y);g.scale(z,z);g.lineJoin=g.lineCap='round';g.strokeStyle='#393044';g.lineWidth=1.05;
   switch(what){
     case 'watch':
       g.fillStyle='#cfb477';g.beginPath();g.arc(0,.3,3.4,0,Math.PI*2);g.fill();g.stroke();
       E(g,0,.25,2.35,2.35,'#f6e7c0');g.strokeStyle='#594758';g.lineWidth=.66;g.beginPath();g.moveTo(.1,-1.2);g.lineTo(.1,.5);g.lineTo(1.35,1.15);g.stroke();break;
     case 'blossom':
       g.fillStyle='#ffe2d9';g.beginPath();
       for(let j=0;j<5;j++){
         const q=(j-.25)*Math.PI*2/5;g.moveTo(1.3*Math.cos(q),1.3*Math.sin(q));
         g.ellipse(2.55*Math.cos(q),2.55*Math.sin(q),1.85,1.25,q,0,Math.PI*2);
       }
       g.fill();g.stroke();E(g,0,0,1.3,1.25,'#f3ac65');break;
     case 'moon':
       g.fillStyle='#efdcaa';g.beginPath();g.moveTo(1.15,-4.3);g.bezierCurveTo(-4.5,-3.7,-5.35,3.5,1.1,4.45);
       g.quadraticCurveTo(4,3.8,4.65,1.1);g.quadraticCurveTo(-2.44,2.5,1.15,-4.3);g.fill();g.stroke();break;
     case 'crown':
       g.fillStyle='#efc064';g.beginPath();g.moveTo(-7,2);g.lineTo(-8,-4);g.lineTo(-3,-1.6);g.lineTo(0,-6.2);
       g.lineTo(3,-1.6);g.lineTo(8,-4);g.lineTo(7,2);g.quadraticCurveTo(0,3.7,-7,2);g.fill();g.stroke();
       g.strokeStyle='#ffe3a2';g.lineWidth=.9;g.beginPath();g.moveTo(-5,1.2);g.lineTo(5,1.2);g.stroke();E(g,0,-1,.9,1.3,'#b44e61');break;
     case 'horn':
       g.fillStyle='#d56a5b';g.beginPath();g.moveTo(-4,.6);g.quadraticCurveTo(-1,-3.4,2,-4.4);g.lineTo(3.5,-1.3);g.lineTo(1.2,3.1);g.closePath();g.fill();g.stroke();break;
     case 'bow':
       g.fillStyle='#ffc39a';g.beginPath();g.moveTo(-.8,-.4);g.quadraticCurveTo(-5.1,-4.6,-5,-.4);
       g.quadraticCurveTo(-5,3.2,-.7,.6);g.quadraticCurveTo(4.8,3.6,5.1,-.7);g.quadraticCurveTo(5.5,-3.5,.8,-.6);g.closePath();g.fill();g.stroke();
       E(g,0,0,1.25,1.24,'#fff2b5');break;
     case 'seal':
       g.fillStyle='#d86c5b';g.beginPath();g.moveTo(0,-4.3);g.lineTo(3.8,-1);g.lineTo(3,3.7);g.lineTo(-3,3.7);g.lineTo(-3.8,-1);
       g.closePath();g.fill();g.stroke();
       g.strokeStyle='#ffd489';g.lineWidth=.84;g.beginPath();g.moveTo(0,-2);g.lineTo(0,1.8);g.moveTo(-1.8,0);g.lineTo(1.8,0);g.stroke();break;
   }
   g.restore();
 }
 function wardrobeLooks(id,input,w,h,dir,key,home=false,lid=-1){
   const cloth=regular[id],cache=home?wardrobeCaps:wardrobeFrames,K=id+':'+(home?'H':dir)+':'+key+':'+lid;
   const found=cache.get(K);if(found)return found;
   const source=new Uint8ClampedArray(input),isFaceFront=home||dir===2,i=cloth.i;
   const side=home?0:Math.cos(dir*Math.PI/4),rear=!home&&Math.sin(dir*Math.PI/4)<-.38;
   const xmid=w*.497,yCloth=home?99:45.8,yTop=home?5:6,yFace0=home?48:28,yFace1=home?97:49;
   let xmin=w,xmax=0,ta=0,tb=0;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     let p=(y*w+x)*4;if(source[p+3]<110)continue;
     const r=source[p],g=source[p+1],b=source[p+2],value=.27*r+.54*g+.19*b,max=Math.max(r,g,b),min=Math.min(r,g,b);
     // Head registration samples the actual solid hair area, not the guns,
     // ears, loose tail or canvas origin.
     if(y>(home?22:12)&&y<(home?47:26)&&Math.abs(x-xmid)<w*.31){xmin=Math.min(xmin,x);xmax=Math.max(xmax,x);ta+=x;tb++;}
     if(value<43||max-min<6&&value<102)continue;
     const CY=y/h,center=Math.abs(x-xmid-(rear?0:side*w*.085))<w*(home?.215:.24),cir=(y>yFace0&&y<yFace1&&center&&!rear);
     const skin=r>g+11&&g>b+6&&r>189&&g>117&&b>79;
     const someGold=(r>g+19&&g>b+18&&g>81&&r>150);
     const paleSkin=skin&&r-g<100;
     const hands=skin&&r-b>55&&g<217&&Math.abs(x-xmid-side*w*.08)>w*.151&&y>=yCloth&&y<(home?144:64);
     const weapon=!home&&y>38&&y<65&&g-r>26&&b-r>12;
     if(home&&palmTraces[i]&&insideInk(x+.5,y+.5,palmTraces[i])&&paleSkin)continue;
     if(weapon||cir&&(paleSkin||someGold||value>151&&(i===1||i===3))||hands||y>(home?169:79))continue;
     let fabric=false,hair=false;
     if(i===0){
       hair=(b>r+13&&b>g+6&&CY<.80)&&(y<yCloth||!center&&y<(home?150:68));
       fabric=!hair&&y>=yCloth-2;
     }else if(i===1){
       hair=(b>g+3||b>r+8||max-min<12&&value>128)&&(y<yCloth+1||!center&&y<(home?151:71));
       if(cir&&y>(home?59:32)&&y<(home?90:44)&&value<190)hair=false;
       fabric=!hair&&y>=yCloth-2;
     }else if(i===2){
       hair=(b>r+12&&b>g+13)&&(y<yCloth||!center&&y<(home?155:71));
       if(cir&&y>(home?61:33)&&y<(home?92:46)&&value>105)hair=false;
       fabric=!hair&&y>=yCloth-1;
     }else{
       hair=(r>g+22&&g-b>9&&!paleSkin)&&(y<yCloth+8||!center&&y<(home?155:71));
       fabric=!hair&&y>=yCloth-2;
     }
     if(!hair&&!fabric||hair&&winterModelDefs[id])continue;
     const col=hair?cloth.hairRGB:cloth.clothRGB;
     let shade=cl((value-36)/202),dress=hair?.9:.87,embellish=null;
     if(hair){
       if(cloth.mark==='crown')shade=cl(shade*.78+.29);
       else if(cloth.mark==='blossom'||cloth.mark==='bow')shade=cl(shade*.87+.19);
       else if(cloth.mark==='moon')shade=cl(shade*.9+.11);
     }
     // Sew the panel and seams into the painted body itself. No second sleeve
     // floats above the source character; only opaque fabric pixels take ink.
     if(fabric){
       const dx=(x-xmid-(rear?0:side*w*.055))/(home?29:15),
         dy=(y-(home?97:45))/(home?69:25), ax=Math.abs(dx);
       const core=dy>.03&&dy<.98&&ax<1.045,opaque=source[p+3]>167;
       const hem=dy>.76&&dy<.94&&Math.abs(dy-.81-.034*Math.cos(dx*11))<.027;
       const lapels=dy<.46&&dy>.02&&Math.abs(ax-(.13+.68*(.43-dy)))<.059;
       if(core&&opaque){
         if(winterModelDefs[id]){
           if(hem||lapels)embellish=cloth.mark==='winSnow'?[205,217,249]:[245,225,196];
           else if(cloth.mark==='winGift'&&dy>.60&&Math.sin(dx*22)*Math.cos(dy*29)>.73)embellish=[176,92,107];
           else if(dy>.28&&dy<.75&&ax<.07&&Math.floor(dy*36)%3===0)embellish=[226,165,91];
         }else if(cloth.mark==='watch'){
           const chest=!rear&&dy<.38&&ax<.15+.33*(.42-dy);
           shade=chest?Math.max(.69,shade*.94):shade*.67+.04;
           if(!rear&&lapels)embellish=[185,216,221];
           else if((dy>.45&&dy<.72&&ax<.14)&&(Math.floor(dy*24)%3===0))embellish=[205,178,128];
         }else if(cloth.mark==='blossom'){
           if(!rear&&lapels)embellish=[240,125,148];
           if(hem)embellish=[255,217,190];
         }else if(cloth.mark==='moon'){
           shade=shade*.78+.07;
           if((hem||lapels&&rear))embellish=[103,199,177];
         }else if(cloth.mark==='crown'){
           shade=shade*.65+.047;
           if(hem||lapels||dy>.47&&dy<.53)embellish=[246,197,117];
         }else if(cloth.mark==='horn'){
           shade=shade*.71+.064;
           if(hem||lapels)embellish=[222,150,112];
         }else if(cloth.mark==='bow'){
           if(hem)embellish=[219,101,149];
           if(opaque&&dy>.63&&dy<.84&&Math.cos(dx*28)*Math.sin(dy*58)>.85)embellish=[253,225,177];
         }else if(cloth.mark==='seal'){
           shade=shade*.73+.070;
           if(hem||lapels)embellish=[217,160,92];
         }
       }
     }
     const u=shade<.56?shade/.56:(shade-.56)/.44,lo=shade<.56?0:1,hi=lo+1;
     for(let j=0;j<3;j++){
       let c=source[p+j]*(1-dress)+(col[lo][j]*(1-u)+col[hi][j]*u)*dress;
       if(embellish)c=.24*c+.76*embellish[j];
       source[p+j]=Math.round(c);
     }
   }
   const c=surface(w,h),g=c.getContext('2d'),base=surface(w,h),a=base.getContext('2d');
   a.putImageData(new ImageData(source,w,h),0,0);
   const cx=tb?ta/tb:xmid,span=(xmax>xmin?xmax-xmin:w*.55),s=home?1.8:1;
   if(cloth.mark==='moon'||cloth.mark==='crown'||cloth.mark==='horn'||cloth.mark==='seal'||cloth.mark==='watch'){
     const edge=rear?-side:side<-.2?1:-1,at=home?109:50,yo=home?164:(key===6?76:73),length=home?25:(key===6?13:14);
     const shoulder=cx+edge*(home?25:11),tail=shoulder+edge*length,hump=tail+edge*(home?6:4);
     g.strokeStyle='#30243c';g.fillStyle=cloth.shade;g.lineWidth=home?2.75:1.35;g.lineJoin='round';
     g.beginPath();g.moveTo(shoulder,at);g.quadraticCurveTo(shoulder+edge*10,at+5,tail,yo-8);
     g.lineTo(hump,yo-1);g.quadraticCurveTo(tail-edge*6,yo+3,shoulder-edge*2,yo-8);g.closePath();g.fill();g.stroke();
     g.strokeStyle=cloth.support;g.lineWidth=home?1.35:.95;g.beginPath();g.moveTo(shoulder,at+1);g.quadraticCurveTo(tail-edge*3,yo-6,hump-edge*4,yo-1);g.stroke();
   }
   g.drawImage(base,0,0);
   const backPlus=rear?.72:1,headX=cx+(span*(side>.35?-.25:.26)),headY=home?44:18;
   if(cloth.mark==='watch'){
     const x=cx+side*(home?9:6)-(home?12:4.3),y=home?124:62;
     if(!rear&&(!home||key==='still')){g.strokeStyle='#d5c78c';g.lineWidth=home?1.1:.72;g.beginPath();g.moveTo(x+(home?21:10),y-7);g.quadraticCurveTo(x+7,y+3,x,y);g.stroke();clothPattern(g,cloth,x,y,s*.94);}
   }else if(cloth.mark==='blossom')clothPattern(g,cloth,headX+side*.7,headY,s*backPlus*.94);
   else if(cloth.mark==='moon')clothPattern(g,cloth,headX,headY+1,s*backPlus*.84);
   else if(cloth.mark==='crown')clothPattern(g,cloth,cx,home?16:10,s*.9);
   else if(cloth.mark==='horn')clothPattern(g,cloth,headX,home?32:15,s*.86);
   else if(cloth.mark==='bow')clothPattern(g,cloth,headX,home?45:22,s*backPlus*.93);
   else if(cloth.mark==='seal')clothPattern(g,cloth,rear?cx:cx+side*(home?5:2),rear?(home?111:51):(home?108:57),s*.77);
   if(winterModelDefs[id]){
     const role=winterModelDefs[id].i;
     winterModelStitch(g,id,cx+(home?[6,2,4,5][role]:side*3),home?[19,24,24,23][role]:Math.max(10,headY-5),home?.90:.51);
     winterHem(g,id,cx,home?146:68,home?1:.48);
   }
   cache.set(K,c);
   if(cache.size>(home?91:115))cache.delete(cache.keys().next().value);
   return c;
 }
 const stills=new Map();
 function baseStill(i){
   if(stills.has(i))return stills.get(i);
   const im=new Image();im.src=home[i].still;
   const data=im.decode().then(()=>{const c=surface(W,H),g=c.getContext('2d');g.drawImage(im,0,0);return g.getImageData(0,0,W,H).data;});
   stills.set(i,data);return data;
 }
 function prepWearThumb(){
   for(const node of document.querySelectorAll('canvas[data-wardrobe-thumb]:not([data-ink-ready])')){
     const id=node.dataset.wardrobeThumb,cl=regular[id];if(!cl)continue;
     node.dataset.inkReady='pending';
     baseStill(cl.i).then(d=>{
       if(!node.isConnected)return;
       node.getContext('2d').drawImage(wardrobeLooks(id,d,W,H,2,'still',true),0,0);node.dataset.inkReady='true';
     }).catch(()=>{delete node.dataset.inkReady;});
   }
 }
 function wearPortrait(id,moving){
   const cl=regular[id],css=moving?' inRaidModelPortrait frontIdleModel':' inRaidModelPortrait normalWardrobePortrait';
   return '<span class="'+css+'" role="img" aria-label="'+(SKIN_BY_ID[id]?.name||names[cl.i])+'"><canvas aria-hidden="true" width="'+W+'" height="'+H+'" '+(moving?'class="localFrontCanvas" data-wardrobe-wear data-front-id':'class="wardrobeThumbCanvas" data-wardrobe-thumb')+'="'+id+'"></canvas></span>';
 }
 function wearHome(node,now){
   const id=node.dataset.frontId,cl=regular[id],i=cl.i,original=memory[i];ensureFullCel(id);
   let st=wearHomes.get(id);
   if(!st){st={clock:0,last:null,cel:-1,lid:-2,node:null,paint:0,previous:null};wearHomes.set(id,st);}
   for(const [k,v] of wearHomes)if(k!==id)v.last=null;
   for(const v of memory)v.last=null;
   if(st.node!==node&&st.node?.dataset.frontId===id){node.replaceWith(st.node);node=st.node;}
   else st.node=node;
   const stage=node.parentElement,g=node.getContext('2d');
   if(!stage)return;
   stage.classList.toggle('is-paused',!running());
   if(!node.dataset.inkReady){
     node.dataset.inkReady='pending';
     baseStill(i).then(d=>{
       if(!node.isConnected||stage.dataset.frontReady==='true')return;
       g.drawImage(wardrobeLooks(id,d,W,H,2,'still',true),0,0);
       node.dataset.inkReady='true';stage.dataset.frontReady='true';
     }).catch(()=>{delete node.dataset.inkReady;});
   }
   if(!running()){
     st.last=null;
     if(node.dataset.fullIdleSkin!==id&&ensureFullCel(id)?.ready){g.clearRect(0,0,W,H);showFullCel(g,id,0,W,H,false,true);}
     return;
   }
   if(!fixedIdlePlate(id))return;
   if(st.last!==null)st.clock+=Math.min(57,now-st.last)/1000;
   st.last=now;
   const q=costumeTiming(id,st.clock),n=Math.floor(st.clock*60);
   if(n!==st.propFrame||q.cel!==st.cel){
     g.clearRect(0,0,W,H);const r=studioFront(g,id,st.clock,W,H,false);
     if(r){node.dataset.cel=String(r.cel);node.dataset.motionPaints=String(++st.paint);node.dataset.inkReady='true';stage.dataset.frontReady='true';
       node.dataset.studioIdle=r.move;node.dataset.studioBeat=String(r.beat);node.dataset.eyelid=String(r.lid);
       st.cel=r.cel;st.lid=r.lid;st.propFrame=n;}
   }
   node.dataset.phase=String(q.phase);
 }

  const home=[{"w":154,"h":192,"still":"data:image/webp;base64,UklGRoQuAABXRUJQVlA4WAoAAAAQAAAAmQAAvwAAQUxQSJcLAAABHAVpGzCtf9s7FiJiAoj6Raxt22RItpV/YZnbtm3b9t7Hts/C4bZt27btvWzbmDVdlRHxRsaHrq6qzqo6/BIRE0Chti1JVoQ2/KEDBwjAxtztganyndNDRka89yIERMQEuP8P3eSwH1/6+JfTZs8Y89L1I87Ztc+/Clt+9/4vFoqZmaqGYIblX9904sDmG3Tu40ssmDJ5YmYmn6YpBaMJV+7XbPvdPNcMnogFHaWdPKklH/16WGOd+qa3wCRQQFWzOjMh2LyfNtOerwcDieZv085gCfbE0Ab66xpjgnZbvI3fp2lO/NqEgO6peFvzvUbZ/DEOngGNEPBsFzfI+YuMCAKNA+Ttksa4BpoyAI1FOA1nNMPmb5pnABppm6QY078Jdp5mXjTmNm7JCU3whqXQyCCS2C8bYJu5XqITkSRc2ASzgBwhdCGEDtpGq3ZtgEFfmGh2yCwptHeCkL3gmvAx46zQjVAEFC5qhJ8ZdS8UYps+pAn6PmaSEUoJGSFbO8PbHa4Bt/zARNtDOZmhEMB8dAP0+9C8toduaJbmYHvN1fr6G/R3zt1oKVQ15I+A7KL62uj7D3wyZfKnD5/zYy/QYiGELrHOGlZbI2YFy6ReQFU1lNoNSM/N29bT4IcNaZJ671OGdCF0Bbbyuq3r6H5reekMzYxC8xNs2e/q5yeWMgZx30XFw17ftGY2mq2EvGyjyt5mHVIvvzSPEuzAOuBDz7m18rJxDp6TnMgGvNBPa2SzuQYtbjL1AJGNqI/9U8RjB4i3P9eHh6qGScBEuNEQABPOqoutFhk0dJs+qgq2+ZvVhHvFSLUrjPuoeru7Lr5nDNUUtoW09q8J95yxKidRssfq4nipHcia3eph42+MVGGNncmur4eXzQOluJOE+ZvUwXctBVTxKEr2hzr43CiDJYrVGrEPamDvtYIyKLdM0bNL9Y4lBjR7QM8GZN+p3vFtyEJlVh3pksOqW6u3zUIItLOseFNNoVbsreq5V43yLO4Fmziweien3JXJdsq4oHruJeNqUGaLd6rcYYuCIAaXqGf7enjFjl1gDO0WN3WCFurt/UGVOnWxEjQ76pyghXp7vV+FDl5CHkBWYoIjaYrUnqvQx5aIdIo1eABGk03g7Y0Nq3K+JswC7QJ5tlAo2bQzKnKlJSw5cge6iyo8Wg/3q8Q1lkhlNCW05wLge9OjKnGG9XoSICMihQFdQnYehVCr55BKuKcs9SSAKhFkMcxQwNQ8ABJ81bcaA+9tmYGRmfQ8xVNhJxUmOsNV9dT7xpJB2qIJwy6AX/oLV+ENj3k84bpS1o8GV8m5H6yFBBxJWN4/t1919nlBFBpBvTJZo7khppOuPmxQJQ69a5WJKGhuoRYFiIL5yc+OOLxvXDv88a0eIw+NP09LBMCezYL/dNeYfrkSmqasVUzTUgFAKE3X2fsR7bkmbZEIUECtM13LRiany/eI5zehBYFAo3MPYVpzYDw/M4/2fN5vjlPM1/LbQGHS0Hj2WC0CQPM6Bp8PoQrA2/Uu4qfNlzR/CoXI2n1iOkW8SAeXedQ+2iVvj7uoX7SkQ1hlUhVwO8HaveLacZF6oEs4Bh1Y2BUkNtJFflKqXjPrWnZDyB500Z+8wkjagCRblwYKdrWr4K7vmDAyyGE7gGGLL3TVHNUTpNbUkkc2dVU9bLxKN9gM6Hn+cFfdjccYd8O9oOuOdRUe8KGxKjjdhzIVvrt/hZ42r9VZLQVs7w2vzCXmoapOM21jLRfSspeqcnyLobUGbtnV1RjwtVIGZdxrtDQR33tkJf5sLckCRizeaFiggHh7owrDvoFHDjaqBASeT6zAcT2epQiLNlFDF4DUrq/ACE0kF7J8AAXg7b0K3GhFEg9BNnFYfLfXgc/dYJs6PL6bLBFE4rgkaAghFAMAss/6xDfSEhaNQJ8sySzH2/0u/pMpFUSwWKGqJYm3Cyqw8UxQ5YaqpQPi7au+FXA3WloPhYBI6s9yVdxhMXPtJXqFq+Zo86ohlMd+4u1uV9W7jVFnIuEul91/QHTuVhNoN2UriL/YZW87dsqB0blLYYyC+409xMa4jq8Fey8+d9Y4C0XPGyj7P2Rs+GxY5xdXwA0eOe2KFmwA2AsXHn7G9fNCi3wrsl9eupNzzm399z8BWrYhIGbBDCTsfVzfpXTqbzZz6434EYHqcRRgZiYWEU9xPZuuSDHrk6kwGHicdrQLKIlq0CdJT5KoGYKTqQKAyMqo+n9AvcTMDO6HY5sclXtWe0kAaCt3UADeno7rypCPg2nbt+I6aV2LkKfpJkr2Td+4+n2CRJDZyS1A9m3X/aFD8rjTehKSjOizJTS1x1zXN3tg+vQr87i/hRYL5IqIU6Hd25jhXdtkoqnZeXncXaHFLK/rijgS2jm1KVu7rj9iLU7s8VzuQSQpvV6vK+I8AMCUin20lev6vokIIKsPyOVu7EHy8/frCk4LiLCEYIv/6iK8wzwAsknb53KnvJ0Y1+vaQ/MAMKW9i94dsbmLcNOZQQCAbOH5udyAC95//PLjitOQvXrEEfts7OI8yzMAVeWAl04amMO5N28//IwtLABSu9PFe6MRoO3C5sfdfsqwDpu/+/TzT7CJSYCkdkNEb+ZQeB+Mpt20a9vRE/7higPJhRGNEe6kCvYEW/Vn577dY79fV3ASANKyzwdFNJ0FmhviYU/+sTcQQa73EisoLD7ERTynkKoKB2NGsOyMgJoiKokAQLLkdBfz3DIUxIISZOp5RbyRldrTLuo5zCUoAOiySc6pUiG87vioZkopJWc5VQzA20dRjQuRmY0dFEj1gphesXjuVjYAxNuLMV1uFJO1KaEIPM/ZIqIzSOKxOiFk5hJKl+8f0YYzTOpCV0LeNgVAtCwmd7NRTZlXOwjxnB1j2qsX0imErtjL+RxeP+sbk7vb0qzQXp4tZ1xtA4QTu9hFvcl8Y6D+ABHPc7eKy50JFu0USlFsOjJTVcFE+jMX+0gj7qTFvbUdmJeu+qeL/+9BCRmaWwSxk4Bp4vHF+hVw588zEIIWVLnbGvPAaXpuFdxGN68yZYYqcjz3ytYse7YSzu107UKzIAzEQifNEOL5G1bDuc3+9OFKCQBqbMHGVXHO7bjPaOZKQJZqCEE7JPqOq/TmS4LUiOaBUCucXS33jlEUrJij+UHernQV/4elUSyzQiLSkPzWVX2/HpL4WGAdQmQzjnPVf82obliC8SMbuBo8A4WgjAUWAQ5Y+MRxrh5fNyoEGdwHDB9Y5sSePnBTV5eHJUAEjNdYZQ973tXpLeaLaSHNox1DCFoUMJv/Z1erg8cZhULtpWjQdkBLBJTHXryZq9l9VxmXotqmZQJaiq4+y9XwCWvNQxWIBLquVYbYJFfLRy40ImgnZIUQtFSxD983FGN7uZ7c9s+ziWcoOmYoawAKge2VZ42LkV1cU84d+zqZEpFABAIRZlZrrRVBERV76UWTYt5G1ZZzR96zwMyEvPeeiNVs3dPHvGNcCGzPP2OMQmxjhtaXcxv99MV5PpiZBeWl7168l3OfG5XxwlPGQD5AZP7Wdeac2+yg83/798uv+NsPj93ROef6fmIEFCF75ulSdO5WNVf8LeNiHJ59rhSbsVHDPGO+GIWXXymD7ZvBDfNQOa+9ZVJEwfaBa9g7zUOLvfmOCbQI2WtNc1UZbK+9W4KSPdE09xkVE/v4yzLEvh7QLMOnBikB85cYtDjr+c1yimcUg/QmWibb281ys7EWBuC5FKB3zybp84lJGULlKNlvmmSbRUAZYCmH7dEm2WWtxPVuk+xUFlFZ7zXJkKkmZRAzl+Lt0SZxt5gXZGYBwql9OcFIkA8QIju3UYZ/agFMnJNYbeX+x5IFMDNLOzMTa7CrXbMOuXIGW36d9/A+zh31YU+wgiveOss17vpH/+LK+1/6Yuy4cWM+evaOkads7jJ3O3fkdU9/MmHqtKnjPnnlnlFnbOf+9xkAVlA4IMYiAADwbgCdASqaAMAAPi0Sh0KhoQs1ww4MAWJYgDVdLUMpI7rj+I/sf9//6HsW6J+pvJZ53/Q3tE/v3qN/Qn/m9wP9av1v9bf1Mftd6hf6X/ov2u93r0Vf4n1B/7d/lOs4/dX2Hv3H9Of95vhO/t3/E/cL4EP2n///sAf//YRf69+Ffgz/kPyA82/Ct5V9i/7n/5P9Z8WuRPp2/vfRP+TfbP8J/ev21/Mn5U/3P5RebPyI/s/y1+AL8Y/l39p/tX7P/2D9rfpS+V7Qfa/79/yv8L+3fwC+x/z3/Ff379uv7F6hn+P6M/ZP/k+4D/Mf6X/ovzR/x3tl+CZ6d7AX9J/uX/Q/x35M/TN/T/9n/J/5r9pvbd9C/8v/LfvD/hv/////0E/k39G/1v9t/zf/c/x////633k+wX9s//x7pP7Bf+VLEHXAnIFfZ7pRxocQ5i1ApcfrUngATv0RCxE8PMZNvDXt8Yy0RMdLexlfIa/FBkY1BxrcFrrQvobK0YAXewZ6pmk1rldKSVVkLiBqMVr5hIGj4QY74JBfGPi0/sz76q2a67vjh1G+eVF23cwWZdTfHzeR0ICLRKm3hyJ4UvY7aVGePsLXa+a7xDrllcF5s06+B2+xctIrvEQF4ECq2TOjwL641xcLbL2h4u+1l5T2ddk89MMHGro6AY41kOkgrt+89WpCM7Rzb7786NM/VkAT8oCFFkeVuU+vSxFCixdbLxWBbNJpzSMZmSn3N8NSlprVO9Sre2EXsEBRpsOBU0NkMIk7ytlvO6+vgXKJhQhpUZhFIwXSh9E5H6vpCw0dbl0jvDllOSwkq1bVrEv8GJx0sWObYiuNwuj+Ic2vDQYomWH5g/Xfwgwwtm8ykzmJ3LLI2P1q5alwuCOoJt/YdFxKUmsHjzUwjg5hDwhwcBAbdEykSvknIJp6NV1F4cku8e40Hj3/+OxkOAzMamYSH9Hmog7J0hnwd2LCKbgG4SDiwK/XTu7VuLhxDx2yYfE8k3wJ572mOcti8tdrDA1Da5q1bSpjgLxg3FAjUnlZyKbPDe1CPQz1AZ0QFulYjJet2XV4MbfB42+BDFyHBfoNtAiFJtOfaZ/2Ans7DoeJm3X0/OjvUFcoQoELogHl/t190AdULKPUPdW84D0tDlWB+slkZwa8TCJDXWdPBjRadXGmwFyPIBq/3F+EX4VsZHx7aIDKAAD+/2AYuQQS4HqQvMxs46E5jLxcNy3T62EeCrEYTnrN5HKYJrJ/fJ+XTkuwihIUcdVVZt1JUPwbqfQQyNk9D8haBY1lhB8noCGiebbbfifSCNWUY/JUBepnXCLn/KC9ibjhrzS0igQxinEOY9eZNO/e4PgISwx1g4t6VnK18bKI7uRy3hwQv7akvdnW0hF+Q89ackZ1XTViUgOdF0rnJfrmXgj1A9MYCJqL+LRdi3McGF7OINY81L8vD9Hwrluv+4HukXRcZP8brjC7BoHZup9IDyB8APWhNdBJ3qqVHJAp0lHVQ6q8+qNBnKuiw4g7NmYuEDPiEEGL+OfDEi+kKqH+2O/g6pvgh3jmCRcGGtyVMVtHLXVwBj8l0OahTvOT8NRabdcjvlzv1BcPehFWFHJcJRqRKox6iQMwP2B783mloXzwwKHdDkY4zKKjgBdkAjPqxjC1gNC4CtkEITcrjPj5lqNkoRv5PU5uryZYsjVoFaYpndEpeekJyH5Q17IEVmYF17KpOvxy13aJ7fiChwFzf8WrXNCp+o1ScG5m2x3swlmdGmQXCQK4N/2WXKKvOh5b2uRp5pnSJNQsqECz7enze29/yu9R333pk470f/QtZyIjwb3TAR0cXmSdBUpP9c4/endrhthyQPcU3Oj+ZwNn94ZA80ogW+T9gri8NISV7pTmCKJLYjH0wSRAAmfYWRXywErIBVDXXVicvmm9UYs8Qocnqjg55PFhQBm/4CTxEKpu3838urzwmVxzERPD5gnI8axBpFCBwddLZz+UAa/JA5QbLonrJjmMIT5hojgl80uSW/hs38ET588neuDjnHRbX6HUnhkCdgmyaNmEQ+6NUS+WskeodObExXOSX3ykO2LTqgxx4Z43SyNLZnRDGgXtYULMuDLfKrGdFh0qxjNHbHw6FZD3qXzG6yiWny/kUyE5Gv5Y4kn3O515hpMKYnJdMqeREMhnhf8/t9Y6Rveqezb5DCw5Famr3TJfIr3DWtI5hvx1uXfGFx7IfNWQYaM9hgS2Ogx3x0MsYatWTzTZkv8oFO/6JwaY8pZxJuYDYYS90wuXC84Yc0R7ahTORNj+eIUKbmHDqFWH4xn31QAaoKf8VCr0GdU7cE3D8rDK0OcmaTAgTwL8T/r3BR4S0fT05YR2wYhOub12iu7VzAYQxbEvjwBejtJVm/TV30gG8pNOs77JylWW58eX7ZQ9KsRIWGl0rR4R+RNwnDCLU89Nmg/ffXXOW9R2uXybwfpkkL6noo5+eZQ9e/1p2CeGCiYS4RufKf/VoBPAJQeG5A080Mqaw4bSJtW1c/Fy8NFIbNNV2w/PSYP7e6nveMJrKi7KyQL63PDl5Efqd7OcW0NtYz4VfZjoiYFzppRvxmNJTX1hw0Yrwn1keO7VeOI70KL6gl+YMaKd9Wl1tYR2yeYni63Z5PYBWTGdomvoX9W2VXIiFv3JTEPCe8zczKzJqopdaKikDldYyL9UXV6UNm2h/aCYOQgCWZUr0nFdG2HXiFZX8Vf45x0lY9nvnpY++u/EWXicxKYsbEtviZflOBpE0fAhfQ2ZiWKP2/qPSsjwPEBS2cZ/xGLGtltChn8F75AGgv63nmV/aPuMyIYgKkX4061kSUCAnNZthfi32c6tap5AcxhQ7CapW3KB5W/P7EXcOwMmOoyEkNU5Hq9b0kS1LUrihaahTF94plGeAhc4WQxqKBURAwmuxcVqo6VV5Q76PT2QTvIIw0w9GLG9wl6mtuHdEQQWbQau1egd85vQHD/j5pQNrPC34kQ1hFUaETATZrh1W2K4Nrz+Qr0soq1BD22vyoK1tumVH3vdLSPV5P5526ujTd31jrU7NbxDyAJI+mrsJelxzNTZJPe1R/2W+HdoWkKzARR2zlPdUX+Mv5rp22tzyX7VKi4JluQE1iOC2/GQyC55V5ojmrc9dvtseeIi3YmvaUem4xa6Nf2Y2s/3vJHoayC8gNAZjRDf9aAl5+tAACaTSqVVdCPTAUBV4jIU080GFMaR29pD3tXOO41//7ifBFBuTiOk4nmtuHoo8B8XJBbWGpeKyV0eKTSI5o8KgbxTX0vvoHwp4zWBnD6RLUphVntJ+vyRsTlhnwdlgBUr5EGFqdx6d4GlpU1pbUEjyMQZ19OXmAEof2H/OE/O8Q4uHkNvUrqiqm/L84vkierv7TwMRiyzyVdVsRD9fMMYhhZeKI2L/zJE2h3hKKN/m9uwxplvkwYObnBPX+q2ZktO86qXRKI69ubBO37zAhibgvLLYwl9ZOw1PzO+X6TBuX3fUzrnodKEN+r84tY+x6heSkNZzao/dHDQfTM3p0UvtrPhcKJJ3v6/dx9Nc30A+3xeGB+gW0WNftXBc9Qf5i0K44fzDJSscBHCfRBWlHdkYkqqr7U/eWCgUpfOD1DO+4pOH2u/vG2/YfsyTRpZSATH1GNyxJItuzCKqPwA8t2FF1DzdtMUFHxAdhWKpDEmBBiDilFLe6ojVd4mJJNFPrMmIQJ4EmJN54bbTAXkNa9raL2sdMtYHODfVxzPW90AAyXpA/qxuE4SVBrq4tn+5NzskeBkyQSQIjKFOPTLf9LKiUawtxPfzNFNSkyqXcYrPjn7gDN1A3fmgAGVwm2anjFgAZeonCN7Vo47uefH/JjRMXeEirxGD5ioXAXezXv2ae2ALWlpCPUD/Rjt4FOzLTunemRhH+TkdN9APTOk3mgKvpkaP4//QIlcLJ4h/ogpZulGTZTFsuXn/aCai0UNAQrFOb9wQTRK40bSzMovL6GZ2oUJPm7Rlkod0wyzh6PiBQ2am3OQeXdV6fThBjAEKu3W7DVJy4kRjMMt1guxFm9eHPjEyiXTvgpKwXP+U+J00sO2iImqXGhHeXGdq4Qz31CO7Ge6ADMDMnY3TdYb8Tsilzm7dkBbqMZ8/v+BjJz9Nq4zghl3BplbsWvWY3al4WdtN2gQi9UlY2xsg51/q9QLJPssAO1HKP+VoNh86pWLdGQPT7qLJIu3yCIiRtz8Of7U/xGnajwh88v6aHEcOs1m3CLzwadVLFqCLZK5w6xPiRjPNm/ltXDzxO6rPlpyKP/iVy2UHarcBoWIZKOw1q/yKDqcbkL21bhXtOS/hORqMzpGkF9YGahQULIEOnPZUPlmCPpL+GDDfVl/DBdFC75z4/wPhvVuJosQUEctWJYwoKoIOOzY8IT4xTD5YBQ1dRgU94jz97/6osmQhbLD9WV8TKvI7eUg/l5qotrRklwGARdpRbH4r29vtR4og+A+PxOJQQ7GxZFE8XWm18GoC0//5NwvfwKN4Gxf5QiQ/Z7AjmDK64WUYwfWpP9SNciE4mNIS2V2A5bhB5vAMKhCpD8YxVHtcHWHzQNcid8Ddt7pLV6ztZYTffDyJJNZOxzHAoEBXuWs7552Jrucnwlpkhj9hSTqdLIQvpp7zdd/nZYTbX/iXPQofNMrdHfb9sSnjPaIyZ7FMCVpGpb8LU/4F7eEbwoXlVYpoyAbRTWNhB+UjRD1YClU/WExYcVK6WdlpxAPBV8vWrGQWVho5i/ftJBjzueOhOXXl+XVwXM6IlPH8bdzZoEDfIFwYi60gWezX4GnLH0Z2ArG0L3ZHD754KXpjM+qTd6bnVf6nl9dmop2a8e5BmxDp8PNed4/2WNyYEyYsBUCcLvR8LZYHv18QxjsZL5GKf7XHVEatncGF4RpLm+nvLG7Q0R4Gr/OQnOfAESfCPe664XTMUrHM5pv/6n0PPTPTEblreUuU65XwBBhqB1WSxjhSq1sTVB0YeYdIrsCh6YQP5+nIaCnMFQdyUvU2b2Pz/uhvR7A7x3umLGc1ksMT/AbGm9D234JrXm8v8L8E2lTDOPgOAvTyvSREWJDLq2xpyE3JRqK5c/wCZbI68FNWJ83BTl8AZcNJGtCDeyxxQNGRZjW4QN5cNpyOT9Cl2fwdy1Mi/bbfCL2WLJEc4caRHQFJxOKFi1qoM3g/Ui2i1Jt6EB/35bjn3jIC5ILyVl8ML9HqGhwLpX3n/8jmi2f1FBNzt9hGg38W+RPGNPINLmMIU0nQrcs4CCA5icCTKAlbZwZtHbEP0tBZULR6nsRuSFqygWTeY9SuKhUVnh8ey0b+CYYTtjHfVzxTDlLdMJbQmpe5DwlsOWkcPeagGara9ZtTtOEdIRmeXvdoeyFycSCv1v/MSNjGkIWDxuaEevpJRlofCcp9/Nf/xnBNj/NTrQX1xo2ng9mAwJddtrr//QOijU9lq9sKSvaINR3YVqiy3sI4DctlvDYfF3ED7tu6Ld8W7Pl8hlIBgXNAr3Y1hhVKLWoGcpByq9P0mmQD20/+wzMid2ONJyCJcWILxyw3j01yzqR30qnIwixHCtxD4S/7xKitIH+dSGFjbTWT7edGZdCwZVkxAdUwi4+op4irR7I84H8AE0+50t/F7Xt+0OpDT/+O/BbgNou/dFOLicrnOXdzc3GjOLqETyL1+mX/Rm3hSoNMMcZGWWhXCxmZhPoKsheAyVNa+7zA4w7DNFVpX1WAMjEoeA44KD0UiA/f04S7co8FMXYzXUGIWLk4uIi763Z1a8AkI7Vz4ECOo6ROhoMU4OiZ1nY4q0SN65qHMpNRr4cpOKq68yOgLdjJX1UXDzVw/QZ3mPpc9Ps2koEaaHbr9DRrkHCnFtFhJUnbj8JMZFWaHydLC87ABeHZQzfR3TGk9C7yJQYz8Fql1hZMo0xJ5Bjn4ydaL95BqYukIsIsFsXeY3Tx+7XT1t3Af/6N7hd4RrWsznwenszlc5lLBlME2O5X8dgbYAHCTG1HzitTAYrRd+nhj4Aoj5yBIxV7W/jcA/ZlXVnzZvoEuT2HhDN3DmhDpdxlaTsM5DlcKbYYwZ0U3CwHbqZunUgXFdcoM7DDpTJY2JffbAE1R2Np9GiopP0eFApuFIou6xjdJFMRe27S2pL1Q3fx7Yhq9mjlM6iabLwJPfIIYE/LjdVjSp+Q3Lx0bJaNY0k1olnra6ls177kIHq//b6Cy+YYUBYs04DNz/bbkoDESv5KZ0dd+bREzlXuk3VLFv+MPBPE13kaXaxWfNZdmek5Eo4dOAZnR665f59ZNff5CCLQOduLLQ3bB1oz6303bhFTLWlsEoinjbls7iJRSLshJmtMGOmT5x6QWB7KNguplCSXCri9WgFdPOvTJZLVAtpuvQXZSy9lpiFCb3+F2tTbO2fBI50ZuYlS3nSdRUpQUVuif00TAMco+MnW+EFW1/IL6+7FUxsc/U0zkKzZMzZ43D2TqDODU+4td2ff6PQvOFa4ZFDEHkeK+FgC6bOjbXVlg4M/0Z4hPCsTt4x+A/r/0oltuKQkcdEnxpMsNeVRggIu1uCBlYooqHNT5oI58zeSkgueqWuKDqFXRiy6gWgv4UJ4/XvrsgA/zMtz4ISH6VJzLW7Kb9wRAdi+XZQHmUVvSGjm/a8MyN+m0iSoEIkh6qlwXRypD1xqX4DKsN8W7XdL4RshWWu9vJVcaCMy8KdSqFbUwKI69TpQU2pC9djHdxwLC1n+0KMb6nSjMrSHS7u2Vmu8iJ0Za/+BN+1t7hE1/HvWvYLzIH8wO2l0269TyW19qwKsSZ2G7HosFWfMLt0FWqpHOEuUDcLnj6mbOVn0QwVGdUEWqD6MNyuHoMIkf6oMV4v1fZvUDaGhZiYpWcjXQzKcayw9//GtavM9eH5PtHs/nHs5mNItmpZq8belNu6P4teZH7DW2jr51Cj8+Wuda1zBqNJzYry8NZFGVzx+UJYX8sD/7luicl/4Uh0xHTbMm2T/sfd33S+lMfytfRHhPz7d2WKOfo1Fm1S5CrKtZAvBieJLEtlvk0mE8/RI713iQk6xc1+72rEVz50mVNzcCrek93TNFWuepim61rrLzcb8GJKTkVTcw07yNSqXwRuw/toAMuspHxYSoa52j8ScXHYny4DRvC7ph0cAeNTuVSBD2bOiwAEOoF6AhP2bO26jKud9I5L16krlu7z4ZRBOyzyz7c8MT5wS2NEedlNe91nH0JpCF3Sd7ZhUY2E6DdJ2vb/O9mIii8pT8e2ln2m2QuncUVVv06y/ONlDD91hDAqKOeW1WLLqZ4f2BDkbp59qEsWH/TALVO0/KKiop5LaZSKdMxdSfkaUfF2Ak3zSBeDw+XFpijrbyz/Pb6ZCnoGg0pHM0JrmsnBkoCcy7nRVUPwKUmiVLRw6yEk9HHC4Xk8XYs9phQpihG/F1B5obdjWSpTG7aM6zBgzf3lduAi+1L3qeQg0xGSoDzVWlfN+A/njdrYTr0nn76FYFxpPzOEL94ehnEv7TcqBAfWhxbf96phj0v1Z57DybD4QyFxASMb4TvLr3aJyFUAwVIMn/bbvYiqtX1MAv7xPWeRGhiv54ws/2wZ+r1fSJh2ajuYZNABIDww4QnXZ9QBio82vg5li4L20PFXEg9Zt/JFmwgrSjGxJDRvWzkgItWapue+gh8ulIGA4SDm23iUD3kBv0WBZS1Ca/gF8mcXRBO/pBc3JzYrq/OVg93dqr1/S22umGfnampmFt+7daH5EBvFv09kX6u/E642cHz/Grl1Jb/JEwHEyOEpxJBTkeLBNRBQJoInX8LlEP/lsnqrwBj2mn4Io3y0lMs5A/js/ycgaT4xOUvA6UBF9SZ92eGIyAriJmG4Or7Cn++k3hv1gBkDizScEReqRHMcETLeb0+QWbM9xBjlrHQHlJqaApLRiI6ks4MZg4UN1Mt0rz3Vt56Dz3ypQpfcpX5F3M7XJd/3ChVM/3o7U2uM13PYVAda6e1oenk6ksTv82ycMlMvNEVxg/rddewPRGTPHCmCvwiDEzuOAhav87NyteECzCaSmbeYvbCPSmdcCAe29zNjH02LCsgEWGqqd1NfebtsrodkIzWlRqMfv//eLuA7I4cshij+KeFwI3QK0/5S4QU5ntrfkMJIJwAtm5ZVvPqfrVLIXkSIgR6doe3UR7vkA0Xz1Rl2YJELuaL8VZMbJQ6FDYuIQ1J96/v4nTjwNhDXStlzss9hj9qR0h0+WyrwXv7ugSIYlIvMtAj+/95Ze+rxKyfUSs7a+yA6iGG7Yr0ltT0gatDZJ9pm1UNg6Mwbv2XoW37Jpt4w7sg6V8dlQBCDPPs50PhogFZH85ZYtBom/bnw1yH2ZwnIxqSc4BK1I4sSmE6i4OSZHI8hXwiUJmtzrkr1ZoEozYYnLffw6YvspofabmnyWvxs93J00gZAUdtyJgn+57MG6+lrS1kc6ludNbv3BACnoNPdK1rm67ZiNOTC/ywq6oM14cT297/QbXOZbjawjG/WqoYGeVREMyazBm6P1VQfdDCF3tkZW/N6+sHOdFoxicmSbtIgFaMAcz9/q48SJtoSo5PKXI1+VmrhdQ29jY8inXwEasugY1fdDqrF2lavcsfCAlbti12fhUygPV3aNDeaUlXtVMFOs1OT4tYXpwa4zTxEGhKXrL5aRJzVYqdFeSmzw2ukR42LY1KH5VL0mFv1yiYPbGZUiTDRtNxDMJyZwshPhH7EapDY6dcGiB/1YVdcGlhjfXA/HoIrK3cifnoOn8EbunvEJfr61XCZvkZHvMIwAOvZ9aUyWtfweNOqO3N6TVrT8360lzc79w/uzLD2YnjhI4++UUt3uGP2wI21DGNXiepJJhYJZWB+W/0+aS+yU8m7DDyTamd/gwfsk0ssoG0STz7uRwc1rZIm9BDuGI3VoWuXpaZpF96io0Y0qn6Q/tt/Ro6mnjl7+3M/ftddnPV4kki5hL3hxohcygIhOHEw0jZW2duEDccCvPstbDu3gM/aw2EwzVMrbCO72QqXefil3CWIH0cfQD03pITPLJPL/DPxmxT4is6/bxdU/qhnRSvSj6Bzf5BnhWYUbv/86zGMHunkR+kBErUTKFtGTOcgoipXdUxk7FW0PnfSHdkfoiRbZ2PyC4yWAw9SwZYp0TuUTi0d8WV0JJLm0GgeqwgrcwD3pdeMBRx12M7/5F7UEsdls1j+hl0QO+0frysUUdqfxoMOix61d6ks3QpCIHyN4E6z0qk/9os+gz2aXA9NcRe4U154803T4Z+lcCenAFmT2mAhdE7eRHs/1+rFQBOXYOtMv8T5w11u+r8LMiBO5TtC6WVTtqEzzC3OKWvmHH3L9S0GTP8jxHvHVbSdSmq1fTtxABKZ8fuS4joEz/XBnY4cyMX5IMWBhWrxZPiTrJLfKbmR5Sywv+7YBAlbT/9waiK/adw+eCUMpBXyIvfWKaTFOQ16HU6+4otht4Mz4zQwbxTwTJHP6Og+EoCD/3topLn6JSROUIhJUe5rMEPQwb+/PDiXsRQpxC6K2ne7HnML0ihNI3zvhMdnqIDtEyJ4h5Fef05/kQpSr/0harC04HDmWHzs1Z9CQC+GgcEi2vQTrontBYRtvizg7mrsMXayIJFnommWuxjFQN4novZphsbjieGdWmU1kRiawvDVh9Okv3XwXVn+BoLntnekne+FIjbwJqcX4jhVCRbwprTDIymFF0zIBk+DLneL1ylxeHJvGt1PFXNZDPPdvOA4v/MrGhAU8GoY+QT9a9+WPizkOcuWdns7b+dq8Bh+YMcXqqQj6nYxPeCWMd+Blrlwo3RXtaSjlaZ5AvLNgxDDaZeYJPeA0+vSl1Ws75pHk6QD8cZIDXSOPjlUwBInMee24rWVFUA9ziuNTmRGe9HWhLJzyuBi5O8X45tbaEUSgPubgf3RF2MfhrSx1MgAw/YRwtEx4YbyFs+BYSfyl9G7bXi6/Co3iLwXk8iSO20DjKTXkDQM1firJXwGkDot67HeBhwMUKUFHMkAnzK6LksjuGQq1XKfpxQeekqu/D4LPtg4u5Qbc6KtQWJKnmq0tcnuHzPnP9dCfeTwH5b9BPYV179ESOad4lTHNTsqsYoIDJzE7spNmC1u63KqS8SZqujOr8zBCeMKrFVnw/fALUxetiGJqOlmceGT/2I2ovOHdVzawHUzBSoqX1RlyZSIq3wE/4SPf7q494EtnBviFhgX2SHYTzsQMKDGmCczA54Y5vXaM8C7kopa3dXcV7OGDD+Qgi19183xXnhcKmNhRDsu5QcZPtW8M8oVIr6MnlEaomyvr29QqxB3tg3V4vBLVyI/wvjFyRyd0pzaz6zHhFR4saHcS/cPXMEY9hqPiY3DTyKDwXhRCx4mLX+qNkKiImZDDUDDITtB/yVwEPeYCbA1N+sNMrY3HmnWwyWIP0zv++fq6guDYyL98A0/JbHyUXBFlWHZjm/LJnuJkJKQnZdB11Relc5dbTrU6TkVUMaxl98/S1iZSp+FVWl5DmabRfSLHHhB0gmJwOWmODprVg4W9vqh4U+NoWSm7MhrM9qdgY1ht25n1YkojmjrsoRdWgEp2dwTL8dZdKBzbS2t4wRvWHSZ+icfPY8R7XVGsVtjuCvg880InVFlciWhhjYLhzo/w2bD20hUwU7c8Hj4fG0G7KMLitoswGk+seOtxB2eBd1NKEj6g3wXntCF8YHQasmH6Pl7PZ0eAqsoJHFqzjzm7MeAi6AOCUCeyLtb52AKK0Q9nHaLHMpQAB3HecXHwpCUlR7KqsQVZrOHpML90ooEBcwUQLnxCULc2OJXamhzN0wUiHAzqkeadavPZ3+KlZ4D2JZQhNf8zSQ4Ig24d9uuXcroJoX1wnAfS1UI3ROBoCQViWAP8C2ughIbQpBrGfwqHvbksbWPEcvXEivfv1WI6WBziBP/5obN4FbhEv9tRnykY9OTGmBq6PwkWjYRprcT73J5ROizexAnWTvHu0anPDWLOXEIVTDL2XtvqBmHRg1+BN5HtoqXG6dzkbk4a5XOVRsIwJYlsuZ82HpD+xRCZDqadHx2gpQx7CI+452vs8FcoG3a5DAqLR/JkDr6ME88HOizwOwrFDQNNiCtwK/66OxaLvF3vzDPtVSVOf7tYpRDS3FBMfs261nKV8GEQ3FNHQd10CLUvcjQbp8noAsgjyhYyiunoujOq9TAUhneVGbbBszC/8u/523flBfzgXSoMV4qsiKLPtHfWBgQ2tn4mXvcKIsCAD9MlpGayNB5yd/VHg/MM6u6dAUYhu9+tc1PJCFoQRMGHOhHS179aPoRcdcu/cT13XlU5wdZrkeBu52lcXznjViUhjkt8lfulZdUWie9D6Zq3f4SrumaPWvE5hNOO+TYgigysMFsCKbk7++Qif3MSSH6X9/azcOvfclVdWj0EYRhRW7nMAlXcgF1mtMTyuD8B6kYxhHyEyCU9J5Zi3yLYcLyggMwsOc5vqTT9pFdQG7Wz41VGQxjosoLwcQbwaDpwvyWKQ9Nm6yG3XRSR9xIK8RaYxiCgJcELHKHxQAAAJp8OVI68lF3CYkxYNnA8CMRw+Ki39T4gfj95PpmxI4pDfT20hOYzd15OgmzJvHvnsSz4+KC1OaxWIupgYx/GpUCPBVgnfdJOrT7erJUBJRuGZdrg8DBx1XPBtebyu5IR/nUSg5CeyuNPjLaGxuSC615IusxWqoSxWcABFC1yCzdn8fyiWDWG/EdmEBlZMROtDFxknVas5H4eHt5zi3MMNtu8HnL8o0iUsVAd4JkHYP8yeumKOaO2lCufZh7ALsAV3DjF4yX3Bt2VgDyFQyRI0plly9ob+3a3TCwvsrGjoZgtM9sskAsgcWdziaNlhvqAdctsCUTfwfiK8Q9OgP1AdBlMHqTmnddOCF6EAAA","atlas":"","parts":[null,[0,0,0,65,154,108],[154,0,0,65,154,108],[308,0,0,65,154,108],[0,108,0,65,154,108],[154,108,0,65,154,108]]},{"w":154,"h":192,"still":"data:image/webp;base64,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","atlas":"","parts":[null,[0,0,0,65,154,108],[154,0,0,65,154,108],[308,0,0,65,154,108],[0,108,0,65,154,108],[154,108,0,65,154,108]]},{"w":154,"h":192,"still":"data:image/webp;base64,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","atlas":"","parts":[null,[0,0,0,65,154,108],[154,0,0,65,154,108],[308,0,0,65,154,108],[0,108,0,65,154,108],[154,108,0,65,154,108]]},{"w":154,"h":192,"still":"data:image/webp;base64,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","atlas":"","parts":[null,[0,0,0,65,154,108],[154,0,0,65,154,108],[308,0,0,65,154,108],[0,108,0,65,154,108],[154,108,0,65,154,108]]}];
 const limbs={"w":154,"y0":85,"y1":174,"gw":21,"gh":14,"pairs":[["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AwD9AG4DAP0AbgMA/QBuBAD9AG4CAP4AOAAAAAAAAAAAAAAAAAAAAAAAAAAAAQD/AC4DAP0AZgMA/QBuAwD9AG4DAPwAbgMA/ABuAwD9AG4DAP0AbgMA/QBuAwD9AG4DAP0AbgMA/QBuAwD9AG4DAP0AbgMA/QBuAwD9AG4BAP8AKgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIBAP8AKAIA/QBaAwD9AG4DAP0AbgMA/QBuAwD9AG4DAP0AbgMA/QBuAwD9AG4DAP0AbgMA/QBuAwD9AG4DAP0AbgMA/QBuAwD9AGsBAP8AGQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQEA/wAXAwD9AGcDAP0AbgMA/QBuAwD9AG4DAP0AbgMA/QBuAwD9AG4DAP0AbgMA/QBuAwD9AG4DAP0AbgMA/gBmAgD/AD4AAAAABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAQD+ADwDAP0AagIA/QBrAgD+AGsCAP4AbgIA/gBuAgD+AG4CAP4AbgIA/gBuAgD+AG4CAP4AaQEA/wAjAAAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUBAP8AIwEA/wApAAD/ACsAAAAAQAAAAABfAAAAAGAAAAAATQAAAABhAAAAAF8AAAAAPAAAAAAGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"],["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"],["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AAEA/00AAQD/bgABAP9uAAEA/04AAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUBAP8AWwEAAABpAAEA/2wAAQD/bgABAP9uAAEA/24AAQH/bQABAP9mAAEA/2wAAQD/bgABAP9uAAEA/0kAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAPgEA/wBtAAAAAGsAAQD/bQABAP9uAAEA/24AAQD/bgABAP9uAAEA/24AAQD/bgABAP9QAAAAABYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAwAAAAAEYAAQAAaAABAP9sAAEA/20AAQD/bgABAP9uAAEA/24AAQD/aQAAAAAVAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAAAAATwABAABrAAEA/20AAQAAbQABAP9rAAEA/20AAAAASwAAAAAGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACgAAAABMAAAAAFEAAAAALgAAAAAzAAAAAFkAAAAADQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"],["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AQAAAG4AAP8AaQAA/wBtAAAAAG4AAAAAXgAAAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf/AAEBPP7/AgFu/v8CAW7//wEBbv//AQFuAP8AAW4A/wABbgD/AAFuAP8AAW4A/wABbgD/AAFuAAAAAG0AAAAAJQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAG/7/AgFr//8BAW7//wEBbv//AAFuAP8AAW4A/wABbgD/AAFuAP8AAW4A/wABbgD/AAFuAAAAAWoAAAAAFwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAAAAAy/wABAWX//wABbgD/AAFuAP8AAW4A/wABbgD/AAFuAP8AAW4A/wABbgAAAAFfAAAAADAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAB4AAAABZQAAAAFtAAAAAW0AAAABaQAAAAFsAAAAAW0AAAAAZgAAAAAjAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAIQAAAABUAAAAAEcAAAAAGgAAAAA+AAAAAFAAAAAAGAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"]]};
const steps=20,W=154,H=192;
 const eyes=new Image();;
 // Pauses mean an acted beat between gestures, rather than each drawing going
 // to and from zero speed. Timing and gaze are individually blocked by role.
 const homeMoves=[
   {length:3.10,keys:[[0,0],[.11,.09],[.48,1],[.84,2],[1.16,3],[1.38,3.36],[1.53,3.23],[1.81,4],[2.28,5],[2.78,5.88],[3.10,6]],blink:[[.12,.206,0],[1.54,.174,0],[2.95,.144,0]]},
   {length:3.91,keys:[[0,0],[.24,.16],[.77,1],[1.28,2],[1.81,3],[2.14,3.38],[2.34,3.23],[2.64,4],[3.18,5],[3.58,5.79],[3.91,6]],blink:[[.41,.239,0],[2.73,.257,0],[3.73,.178,0]]},
   {length:2.86,keys:[[0,0],[.09,.12],[.35,1],[.59,2],[.84,3],[1.14,3.58],[1.28,3.39],[1.57,4],[1.90,5],[2.43,5.77],[2.86,6]],blink:[[.73,.302,1],[2.47,.182,0]]},
   {length:4.17,keys:[[0,0],[.25,.11],[.70,1],[1.20,2],[1.67,3],[1.86,3.44],[2.08,3.23],[2.32,3.53],[2.60,4],[3.22,5],[3.83,5.84],[4.17,6]],blink:[[.22,.204,0],[1.61,.219,0],[3.41,.22,0]]},
 ];
 for(const h of homeMoves){
   const q=h.keys,rate=(a,b)=>(b[1]-a[1])/(b[0]-a[0]);h.slope=q.map((_,k)=>{
     if(k===0||k===q.length-1)return 0;
     const u=rate(q[k-1],q[k]),v=rate(q[k],q[k+1]);return u*v>0?2*u*v/(u+v):0;
   });
 }
 const memory=home.map(()=>({poses:null,waiting:false,elapsed:0,last:null,lastCel:-1,lastBlink:-1,node:null,paints:0}));
 let stageFrame=0,override=null;
 const running=()=>override==null?!reduced.matches:override;
 const surface=(w=W,h=H)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
 const idle=f=>typeof requestIdleCallback==='function'?requestIdleCallback(f,{timeout:150}):setTimeout(f,0);
 function bytes(img){
   return img.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
 }
 function feed(buf,x,y,out){
   x=cl(x,0,W-1.001);y=cl(y,0,H-1.001);
   const u=x|0,v=y|0,f=x-u,g=y-v,idx=(v*W+u)*4;
   const a=(1-f)*(1-g),b=f*(1-g),c=(1-f)*g,d=f*g;
   const j=idx+W*4,k=j+4;
   const p0=buf[idx+3]*a,p1=buf[idx+7]*b,p2=buf[j+3]*c,p3=buf[k+3]*d;
   out[3]=p0+p1+p2+p3;
   for(let n=0;n<3;n++)out[n]=buf[idx+n]*p0+buf[idx+4+n]*p1+buf[j+n]*p2+buf[k+n]*p3;
 }
 function blendForearms(still,A,B,grid,t,lookup){
   const node=surface(),c=node.getContext('2d'),data=new ImageData(new Uint8ClampedArray(still),W,H);
   const out=data.data,u=new Float32Array(4),v=new Float32Array(4),g=new Float32Array(5);
   const low=limbs.y0,high=limbs.y1,gw=limbs.gw,kc=1-t;
   for(let y=low;y<high;y++){
     const sy=(y-low)/(high-low-1)*(limbs.gh-1),j=Math.min(limbs.gh-2,sy|0),py=sy-j;
     for(let x=0;x<W;x++){
       const dx=lookup[x],i=dx[0],px=dx[1],s=(j*gw+i)*5,n=s+gw*5;
       const w0=(1-px)*(1-py),w1=px*(1-py),w2=(1-px)*py,w3=px*py;
       for(let r=0;r<5;r++)g[r]=grid[s+r]*w0+grid[s+5+r]*w1+grid[n+r]*w2+grid[n+5+r]*w3;
       const p=(y*W+x)*4;
       if(g[4]<2){
         // The unchanged hair, face and posture are not blended between drawings.
         const b=t<.5?A:B;for(let z=0;z<4;z++)out[p+z]=b[p+z];continue;
       }
       feed(A,x-g[0]*.25*t,y-g[1]*.25*t,u);feed(B,x-g[2]*.25*kc,y-g[3]*.25*kc,v);
       const alpha=u[3]*kc+v[3]*t;out[p+3]=alpha;
       if(alpha>2)for(let z=0;z<3;z++)out[p+z]=(u[z]*kc+v[z]*t)/alpha;
       else{out[p]=0;out[p+1]=0;out[p+2]=0;}
     }
   }
   c.putImageData(data,0,0);return node;
 }
function accessoryCel(node,i,k){
   // Four separate pieces of stage business. The face, soles and standing
   // position do not share these accessory transforms.
   const t=k/(steps*6),g=node.getContext('2d',{willReadFrequently:true});
   const flex=(cx,cy,rx,ry,dx,dy)=>{if(Math.abs(dx)+Math.abs(dy)<.35)return;
     const x=Math.max(0,Math.floor(cx-rx)),y=Math.max(0,Math.floor(cy-ry)),w=Math.min(W-x,Math.ceil(cx+rx)-x),h=Math.min(H-y,Math.ceil(cy+ry)-y);
     const q=g.getImageData(x,y,w,h),sq=q.data,r=new ImageData(new Uint8ClampedArray(sq),w,h);
     for(let v=0;v<h;v++)for(let u=0;u<w;u++){
       const a=(x+u-cx)/rx,b=(y+v-cy)/ry,l=a*a+b*b;if(l>=1)continue;
       const z=(1-l)**1.4,n=Math.round(cl(u-dx*z,0,w-1)),m=Math.round(cl(v-dy*z,0,h-1));
       const src=(m*w+n)*4,here=(v*w+u)*4;for(let o=0;o<4;o++)r.data[here+o]=sq[src+o];
     }
     g.putImageData(r,x,y);
   };
   if(i===0){const q=Math.sin(t*2*Math.PI);flex(18,145,17,23,q*1.8,-q*3.4);}
   else if(i===1){const q=Math.sin(Math.PI*cl((t-.16)/.61));flex(25,122,22,23,-2.8*q,q);flex(128,124,22,21,2.5*q,-q*.7);}
   else if(i===2){const q=Math.sin(Math.PI*cl((t-.15)/.36));flex(31,35,16,16,-q*2.35,-q*2);flex(120,35,15,17,q*2.7,q*.7);}
   else if(k>=3*steps&&k<=4*steps){
      // Draw the turning paper corner from the book's centre; it finishes
      // inside the already open spread rather than flashing over her hand.
      const z=(k-3*steps)/steps,v=Math.sin(Math.PI*z),u=Math.sin(Math.PI*z*.95);
      if(v>.22){g.save();g.beginPath();g.moveTo(77,112);
        g.bezierCurveTo(81+13*z,109-8*u,95-13*z,104-18*v,103-19*z,104-11*v);
        g.quadraticCurveTo(100-13*z,108-4*v,77,115);
        g.closePath();g.fillStyle='#fbdfa2';g.strokeStyle='#764938';g.lineWidth=1.1;g.fill();g.stroke();g.restore();}
   }
   return node;
 }
 function prep(i){
   const st=memory[i];if(st.poses||st.waiting)return;
   st.waiting=true;
   const a=home[i],base=new Image(),d=new Image();base.src=a.still;d.src=a.atlas;
   Promise.all([base.decode(),d.decode()]).then(()=>{
     const original=a.parts.map(part=>{
       const core=surface(),g=core.getContext('2d',{alpha:true});g.drawImage(base,0,0);
       if(part){const [sx,sy,x,y,w,h]=part;g.save();g.beginPath();g.rect(0,limbs.y0,W,limbs.y1-limbs.y0);g.clip();g.clearRect(x,y,w,h);g.drawImage(d,sx,sy,w,h,x,y,w,h);g.restore();}
       return core;
     });
     const colors=original.map(bytes),still=colors[0],poses=[];let f=0;
     const lookup=Array.from({length:W},(_,i)=>{const x=i/(W-1)*(limbs.gw-1),k=Math.min(limbs.gw-2,x|0);return [k,x-k];});
     const maps=limbs.pairs[i].map(text=>Int8Array.from(atob(text),x=>x.charCodeAt(0)));
     function grow(){
       // Do not stall the first lobby paint. The saved still image remains in its
       // original position while these small patches are prepared.
       for(let iter=0;iter<7&&f<steps*original.length;iter++,f++){
         const from=Math.floor(f/steps),k=f%steps;
         const cel=k===0?original[from]:blendForearms(still,colors[from],colors[(from+1)%original.length],maps[from],k/steps,lookup);
         poses.push(accessoryCel(cel,i,f));
       }
       if(f<steps*original.length){idle(grow);return;}
       st.poses=poses;st.waiting=false;
       if(!stageFrame)stageFrame=requestAnimationFrame(homeFrame);
     }
     idle(grow);
   }).catch(()=>{st.waiting=false;});
 }
 function portrait(id,moving=false){
   if(regular[id])return wearPortrait(id,moving);
   if(!isBase(id))return null;
   const i=m[id],a=home[i],s='<img alt="" draggable="false" width="'+a.w+'" height="'+a.h+'" src="'+a.still+'">';
   return '<span role="img" aria-label="'+names[i]+'正面待机" class="inRaidModelPortrait '+(moving?'frontIdleModel':'')+'">'+(moving?'<canvas class="localFrontCanvas" data-front-id="'+id+'" width="'+a.w+'" height="'+a.h+'" aria-hidden="true"></canvas>':'')+s+'</span>';
 }
 function nativeLobby(stage,id){
   const art=portrait(id,true);stage.classList.toggle('frontIdleStage',!!art);
   if(art){ensureFullCel(id);fixedIdlePlate(id);if(!stageFrame)stageFrame=requestAnimationFrame(homeFrame);}
   return art;
 }
 function animationClock(i,elapsed){
   const p=homeMoves[i],at=(elapsed%p.length+p.length)%p.length;
   const k=p.keys.findIndex((v,j)=>j>0&&at<v[0]),index=Math.max(1,k),from=p.keys[index-1],to=p.keys[index];
   const d=to[0]-from[0],z=cl((at-from[0])/d),z2=z*z,z3=z2*z;
   const pos=(2*z3-3*z2+1)*from[1]+(z3-2*z2+z)*d*p.slope[index-1]+(-2*z3+3*z2)*to[1]+(z3-z2)*d*p.slope[index];
   let blink=-1;
   for(const [start,length,kind] of p.blink){
     const q=(at-start)/length;
     if(q>0&&q<1){
       const t=q<.36?q/.36:q<.50?1:(1-q)/.50;
       const n=Math.min(4,Math.floor(t*5));if(n>=0)blink=n+kind*5;
       break;
     }
   }
   return [Math.round(pos*steps)%(steps*6),at/p.length,blink,pos];
 }
 function pauseClocks(){for(const s of memory)s.last=null;for(const s of wearHomes.values())s.last=null;}
 function homeFrame(now){
   stageFrame=0;
   const lobby=document.getElementById('lobbyView');
   let node=document.querySelector('#mascotStage [data-front-id]');
   if(!node||!lobby||lobby.classList.contains('hidden')||document.hidden){pauseClocks();return;}
   if(regular[node.dataset.frontId]){wearHome(node,now);stageFrame=requestAnimationFrame(homeFrame);return;}
   for(const v of wearHomes.values())v.last=null;
   const i=m[node.dataset.frontId],st=memory[i];if(!st)return;
   for(let j=0;j<memory.length;j++)if(j!==i)memory[j].last=null;
   if(st.node&&st.node!==node){
     // Base UI sometimes replaces the role-card HTML during normal lobby refresh.
     // Keep the exact same painted canvas and timebase instead of resetting the pose.
     node.replaceWith(st.node);node=st.node;
   }else if(!st.node){st.node=node;}
   node.parentElement.classList.toggle('is-paused',!running());
   if(!running()){
     st.last=null;
     const id=node.dataset.frontId;
     if(node.dataset.fullIdleSkin!==id&&ensureFullCel(id)?.ready){const g=node.getContext('2d');g.clearRect(0,0,W,H);showFullCel(g,id,0,W,H,false,true);}
     return;
   }
   if(fixedIdlePlate(node.dataset.frontId)){
     if(st.last!=null)st.elapsed+=Math.min(60,now-st.last)/1000;
     st.last=now;
     const id=node.dataset.frontId,q=costumeTiming(id,st.elapsed),n=Math.floor(st.elapsed*60);
     if(n!==st.propFrame||q.cel!==st.lastCel){
       const c=node.getContext('2d',{alpha:true});c.clearRect(0,0,W,H);const r=studioFront(c,id,st.elapsed,W,H,false);
       if(r){node.dataset.cel=String(r.cel);node.dataset.motionPaints=String(++st.paints);node.dataset.actorLayers='1';
         node.dataset.studioIdle=r.move;node.dataset.studioBeat=String(r.beat);node.dataset.eyelid=String(r.lid);st.lastCel=r.cel;st.propFrame=n;}
     }
     node.dataset.phase=String(q.phase);node.dataset.posePosition=String(q.cel);node.parentElement.dataset.frontReady='true';
   }
   stageFrame=requestAnimationFrame(homeFrame);
 }
 function bindHome(lobby,toggle){
   function refresh(){const b=running();toggle.textContent=b?'暂停首页待机':'播放首页待机';toggle.setAttribute('aria-pressed',b?'true':'false');if(!b)pauseClocks();if(!stageFrame)stageFrame=requestAnimationFrame(homeFrame);}
   toggle.onclick=()=>{override=!running();refresh();};
   reduced.addEventListener?.('change',refresh);
   new MutationObserver(()=>{if(!lobby.classList.contains('hidden')&&!stageFrame)stageFrame=requestAnimationFrame(homeFrame);}).observe(lobby,{attributes:true,attributeFilter:['class']});
   document.addEventListener('visibilitychange',()=>{pauseClocks();if(!document.hidden&&running()&&!stageFrame)stageFrame=requestAnimationFrame(homeFrame);});
   refresh();
 }
 const drawSet=[{"figure":78,"w":88,"h":88,"floor":83,"art":"/motion-r1/battle-0.webp","frames":[[[0,0,68,45],[88,0,68,48],[176,0,68,48],[264,0,68,49],[352,0,68,48],[440,0,66,49],[528,0,57,56]],[[0,88,68,52],[88,88,64,53],[176,88,65,55],[264,88,65,53],[352,88,68,54],[440,88,62,52],[528,88,58,60]],[[0,176,47,46],[88,176,46,50],[176,176,45,50],[264,176,45,49],[352,176,47,50],[440,176,46,48],[528,176,46,55]],[[0,264,20,54],[88,264,23,55],[176,264,24,55],[264,264,26,58],[352,264,26,59],[440,264,26,52],[528,264,33,61]],[[0,352,19,45],[88,352,19,48],[176,352,19,48],[264,352,19,49],[352,352,19,48],[440,352,21,48],[528,352,30,55]],[[0,440,16,45],[88,440,17,44],[176,440,14,43],[264,440,12,45],[352,440,15,45],[440,440,25,50],[528,440,16,59]],[[0,528,null,null],[88,528,null,null],[176,528,null,null],[264,528,null,null],[352,528,null,null],[440,528,null,null],[528,528,null,null]],[[0,616,69,46],[88,616,71,45],[176,616,66,47],[264,616,70,46],[352,616,68,46],[440,616,58,50],[528,616,70,57]]]},{"figure":78,"w":88,"h":88,"floor":83,"art":"/motion-r1/battle-1.webp","frames":[[[0,0,69,45],[88,0,68,47],[176,0,66,47],[264,0,63,46],[352,0,66,47],[440,0,66,50],[528,0,59,54]],[[0,88,69,52],[88,88,64,52],[176,88,68,56],[264,88,65,53],[352,88,70,56],[440,88,62,53],[528,88,60,58]],[[0,176,47,46],[88,176,48,47],[176,176,47,48],[264,176,47,48],[352,176,47,48],[440,176,46,48],[528,176,48,54]],[[0,264,19,54],[88,264,23,51],[176,264,23,52],[264,264,23,53],[352,264,21,55],[440,264,27,53],[528,264,30,59]],[[0,352,19,45],[88,352,19,47],[176,352,21,47],[264,352,24,46],[352,352,21,47],[440,352,21,50],[528,352,27,55]],[[0,440,16,47],[88,440,17,47],[176,440,16,44],[264,440,14,46],[352,440,15,48],[440,440,25,49],[528,440,17,55]],[[0,528,null,null],[88,528,null,null],[176,528,null,null],[264,528,null,null],[352,528,null,null],[440,528,null,null],[528,528,null,null]],[[0,616,69,46],[88,616,72,45],[176,616,68,46],[264,616,69,45],[352,616,68,46],[440,616,59,49],[528,616,69,55]]]},{"figure":78,"w":88,"h":88,"floor":83,"art":"/motion-r1/battle-2.webp","frames":[[[0,0,68,46],[88,0,77,52],[176,0,71,50],[264,0,77,49],[352,0,70,50],[440,0,65,51],[528,0,56,56]],[[0,88,68,55],[88,88,74,56],[176,88,69,56],[264,88,68,58],[352,88,71,59],[440,88,61,54],[528,88,55,61]],[[0,176,47,48],[88,176,49,49],[176,176,47,49],[264,176,48,50],[352,176,47,48],[440,176,46,50],[528,176,47,56]],[[0,264,20,56],[88,264,23,55],[176,264,24,57],[264,264,28,59],[352,264,24,58],[440,264,27,53],[528,264,31,60]],[[0,352,19,46],[88,352,10,52],[176,352,16,50],[264,352,10,49],[352,352,17,50],[440,352,21,50],[528,352,30,56]],[[0,440,16,47],[88,440,14,46],[176,440,15,48],[264,440,21,49],[352,440,14,48],[440,440,28,51],[528,440,17,57]],[[0,528,null,null],[88,528,null,null],[176,528,null,null],[264,528,null,null],[352,528,null,null],[440,528,null,null],[528,528,null,null]],[[0,616,71,47],[88,616,74,46],[176,616,71,47],[264,616,76,48],[352,616,70,47],[440,616,59,50],[528,616,69,56]]]},{"figure":78,"w":88,"h":88,"floor":83,"art":"/motion-r1/battle-3.webp","frames":[[[0,0,71,42],[88,0,71,43],[176,0,71,43],[264,0,69,44],[352,0,71,44],[440,0,67,46],[528,0,61,53]],[[0,88,69,49],[88,88,67,50],[176,88,68,51],[264,88,67,50],[352,88,71,54],[440,88,62,50],[528,88,62,58]],[[0,176,47,44],[88,176,49,47],[176,176,47,49],[264,176,48,46],[352,176,47,47],[440,176,46,47],[528,176,47,52]],[[0,264,19,53],[88,264,22,54],[176,264,22,55],[264,264,24,55],[352,264,22,54],[440,264,24,50],[528,264,29,56]],[[0,352,17,42],[88,352,16,43],[176,352,16,43],[264,352,18,44],[352,352,16,44],[440,352,20,45],[528,352,26,53]],[[0,440,16,43],[88,440,16,43],[176,440,18,41],[264,440,12,43],[352,440,12,41],[440,440,27,46],[528,440,16,53]],[[0,528,null,null],[88,528,null,null],[176,528,null,null],[264,528,null,null],[352,528,null,null],[440,528,null,null],[528,528,null,null]],[[0,616,72,41],[88,616,75,41],[176,616,71,42],[264,616,75,41],[352,616,73,40],[440,616,61,47],[528,616,74,54]]]}];
 const atlas=drawSet.map(v=>{const p=new Image();p.motionSrc=v.art;return p;});
 const TAU=Math.PI*2,STEP=Math.PI/4; const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
 const safeDir=k=>(k%8+8)%8;
 const blast=new Path2D('M-1,0 L3.8,-2.5 L3.6,-.9 L8.4,0 L3.6,.9 L3.8,2.5 Z');
 const rates=[55,61,49,57],pace=[[.245,.50,.745],[.28,.51,.79],[.204,.50,.717],[.24,.51,.753]];
 const recover=[.064,.077,.050,.068];
 let probe=null;
 function selectFacing(a,desired,dt,fire,dash){
   if(reduced.matches){a.yaw=desired;a.direction=safeDir(Math.round(desired/STEP));return;}
   a.yaw+=wrap(desired-a.yaw)*(1-Math.exp(-(fire||dash?28:24)*dt));
   const delta=wrap(a.yaw-a.direction*STEP),mag=Math.abs(delta),sign=Math.sign(delta);
   const pad=STEP*.5+.151,hard=mag>STEP*.91;
   a.flipHold=Math.max(0,a.flipHold-dt);
   if(mag<=pad){a.want=0;a.wantFor=0;a.turnBeat=false;return;}
   if(a.want===sign)a.wantFor+=dt;else{a.want=sign;a.wantFor=dt;}
   // A body can step through adjacent drawn angles after a real turn, but stick noise
   // at the midline must sustain a new sector. This state never affects p.angle.
   const phase=a.phase%1,ground=phase<.13||phase>.87||Math.abs(phase-.5)<.12;
   const give=(!a.stepMoving||ground||fire||a.wantFor>=.124);
   a.turnBeat=a.stepMoving&&!hard&&!dash&&!give;
   if(a.flipHold===0&&(hard||dash||a.wantFor>=.080&&give)){
     a.direction=safeDir(a.direction+sign);a.flipHold=hard?.022:.061;a.wantFor=0;a.turnBeat=false;
   }
 }
const footMap64=["AP8AAQD+AAEA/gABAf//AQH//wEA/wABAP8AAQD/AAEAAAAAAAAAAAAAAAAA/wABAP4AAQD+AAEA/gABAP8AAQD/AAEA/wABAP8BAQD/AQEAAAAAAAAAAAD/AAEA/wABAP8AAQD/AAEA/wABAP8AAQD/AAEA/wEBAAABAQAAAAAAAAAAAf8AAQH/AAEB/wABAP8AAQD/AAEA/wABAP8AAQD/AQEAAAEAAAAAAAAAAAAB/wABAf8AAQH//wEB//8BAv//AQH/AAEA/wEBAAABAAAAAQAAAAAAAAAAAAH/AAEB//8BAf//AQMA/gEGAf0BBwAAAQEACP4AAAT/AAABAAAAAAAAAAAAAf8AAQH//wECAP8BBQD9AQgB/AEJAQL/BAAJ/gAABv4AAAEAAAAAAAAAAAAAAAABAQAAAQIA/wEGAfwBCAH8AQkBA/8HAQn+AQAG/gAAAQAAAAAAAAAAAP8AAQD/AAEA/wABAP8AAQD/AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wABAP8AAQD/AAEA/wABAP8AAQD/AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAEA/wABAP8AAQD/AAEA/wABAP8AAQAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAQD/AAEA/wABAP8AAQD/AAEA/wABAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wABAP8AAQD/AAEA/wABAP8AAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAAA/wAAAP8AAAD+/wAA/wAAAAEA/wABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/gAAAP7/AAD/AP8AAQD/AAEA/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+AAAA/v//AP4A/wABAP8AAQD/AAAAAAAAAAAAAAAAAAAAAAABAP8AAQD/AAEB//8BAP8AAQD/AAEA/wABAP8AAAAAAAAAAAAAAAAAAAAAAAEA/wABAP8AAQD/AAEA//8BAP8AAQD/AAEA/wAAAAAAAAAAAAAAAAAAAAAAAQD/AAEA/wABAP8AAQH//wEB//8BAP8AAQD/AAEAAAAAAAAAAAAAAAAAAAABAP8AAQD/AAEA/wACAf7/AQH+/wEA/wABAP8AAQD/AAAAAAAAAAAAAAAAAAEA/wABAP8AAQD/AAEB/v8BAf7/AAD/AAAA/wABAAAAAAAAAAAAAAAAAAAAAQD/AAAA/wAAAP4AAAD9//8A///+AAEA/wABAAAAAAAAAAAAAAAAAAAAAAAAAP8AAAD/AAAA/v//AP3//f/+//0AAgD9AAMA/wAAAAAAAAAAAAAAAAAAAAAA/wAAAP8AAAD+//7//f/9AP///QADAP0AAwD/AAEAAAAAAAAAAAAAAAAA/wEB//8BAf//AQH//wEB//8BAf//AQH/AAEA/wABAP8AAAAAAAAAAAAAAAD/AQH//wEB//8BAf//AQH//wEB//8BAf8AAQD/AAEA/wABAP8AAAAAAAAAAP8BAf//AQH//wEB//8BAf//AQH//wEB/wABAP8AAQD/AAAAAAAAAAAAAAAA/wEB//8BAf//AQH//wEB//8BAf//AQH//wEA/wABAP8AAAAAAAAAAAAAAAD/AQEA/wEBAP8BAv/+AQL//gECAP0BAwD+AQIAAAEBAAAAAAAAAAAAAAAAAP8BAQD/AQEA/gECAP0BBAD7AQYA+wEHAfoABQEAAAEAAAAAAAAAAAAAAAAA/wEBAP8BAQD+AQIA/AEFAPoABwD5AAgB+AEHAP8AAgAAAAAAAAAAAAAAAAD/AQEA/wEBAP4BAgD8AAUB+QAIAfkACAD4AAgA/QACAAAAAAAAAAAAAAAAAAL//gEC//4BAv/+AQEA/wEBAP8AAQD/AAEA/wABAP8AAQD/AAAAAAAAAAAAAv/+AQL//QEC//4BAv/+AQH//gEBAP8AAQD/AAEA/wABAP8AAAAAAAAAAAAC//0BAv/9AgL//gIC//4BAv/+AQEA/wABAP8AAQD/AAEAAAAAAAAAAAAAAAL//gIC//0CAv/+AgL//gEC//4BAQD/AAEA/wABAP8AAAAAAAAAAAAAAAAAAv//AgL//wIC//8CAf8AAgH/AAIAAAABAQD/AAEAAAAAAAAAAAAAAAAAAAAB/wACAP8AAv7/AQL8/wIC/v8CAv8AAQD/AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAL//wEC/P8CAvz/AgL9/wIB/gACAP4AAQAAAAAAAAAAAAAAAAAAAAAAAAABAf3/AQH8/wIB/P8CAf3/AgH+AAIA/gACAAAAAAAAAAAAAAAAAAAAAAD/AQH//wEB//4BAv//AQEA/wABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8BAf//AQH//gEB//8AAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wEB//8BAf//AQH//wABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AQD//wEA//8B//4AAAAAAQD/AAAAAAAAAAEBAAABAAAAAAAAAAAAAAAAAP8BAP//Af//AAH8/gEB+/4BAP8AAQD/AAAAAQEAAAAAAAAAAAAAAAAAAAAAAAH//wAB/v8BAfv+AQH5/gEB+/8BAP8AAQAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAAD9/wEB+v4BAfn+AQH8/wEA/wABAP8AAAAAAAAAAAAAAAAAAAAAAAAA/wAAAP3/AQH6/gEB+f4BAfz/AQD/AAEA/wAAAAAAAAAAAAAAAAAAAAAAA//9AgP//QEEAPwABAH8/wMB/f8DAf3/AwH9/wMB/f8DAf3/AgH//wAAAAAC//0CA/79AgQA/AIEAfz/AwH8/wMB/f8DAf3/AwH9/wMB/f8CAP8AAAAAAAL//QIC//0DBAD9AgQB/AAEAfz/BAH9/wMB/f8DAf3/AwH+/wEA/wAAAAAAAv/9AgL//QIEAP0CBAD8AAUA/AAEAfwABAH8AAMB/gACAf8AAQAAAAAAAAABAP4CAgD+AgMA/gEFAf0ABQD7AAQB/AAEAf0AAwH+AAEAAAAAAAAAAAAAAAEA/wEBAP8BAwH+AAQB/AAEAfv/AAD+/wIAAv8BAAAAAAAAAAAAAAAAAAAAAQAAAAEA/wACAf8AAwH8//7//P39/wH///8EAAEAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEB/wACAfz+/wD9/P3/Af7+/wMAAAABAAAAAAAAAAAAAAAAAPwDAf/8AwH/+wIDAPwAAwH8/wQB/P8EAfz/BAH8/wQB/P8EAf4AAgAAAAAA+wMB/vsDAf77AwH//AECAPz/AwH8/wQB/P8EAfz/BAH8/wQB/gACAAAAAAD8AwH++wMB/vwDAf78AQH//QABAPz/AwH8/wQB/P8EAfz/AwH/AAEAAAAAAP0DAf79AwH+/QQD/v4CA/7/AgH//wECAP4ABAH+AAMB/gACAf8AAQAAAAAA/gMB//4DAv7/BAT9AAQE/gEDAf8BAwEA/wIDAf8BAwH/AAEAAAAAAAAAAAD/AgH//wIB/wADAv8BBAP+AwP//gMC/gADAQAAAAAAAAAAAAAAAAAAAAAAAP8CAf8AAQH/AAIB/wICAP8FAfv/BQH7/wMB/P8BAAAAAAAAAAAAAAAAAAAAAAEAAAABAAABAQD/AwH//wUA+v8FAPr/BAD6/wEA/wAAAAAAAAAAAAAAAAD/AQH//wEB//8BAf7/AgH+/wIB/v8CAf7/AgH+/wIB/gABAf8AAAD/AAAAAP8BAf//AQH//wEB//8BAf7/AQH+/wEB/v8CAf7/AgH+AAEA/wAAAAAAAAAA/wEB//8BAf//AQH//wEB//8BAf//AQH+/wEB/wABAP8AAAAAAAAAAAAAAAD/AQH//wEB//8BAf//AQH//wEB//8BAf8AAQH/AAAAAAAAAAAAAAAAAAAAAP8AAQD/AAEA/wEBAP8BAf//AQH//wEB/wABAAAAAAAAAAAAAAAAAAAAAAAA/wAAAP8AAAD/AQEA/wEB//8BAf8AAQH/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8BAAD/AQH//wEB/wABAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAP8BAf//AQH/AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf/+AQH//gEB/v4BAf7/AgH+/wIB/v8CAf7/AgH+/wIB/wABAAAAAAAAAAAC//4BAv/+AQL+/gEC/v4CAf7/AQH+/wIB/v8CAf7/AgH/AAEAAAAAAAAAAAL//gEC//0BAv/9AQL+/gIB/v8CAf7/AgH+/wIB/v8CAf8AAQAAAAAAAAAAAv/+AQL//gEC//0BAv7+AgH+/gIB/v8CAf7/AgH//wEA/wABAAAAAAAAAAAC//4BAv/+AQL//gEC/v4CAf7+AgH//wEB/wABAf//AQAAAAAAAAAAAAAAAAH//wEB//8BAf/+AQH+/gIB/v4CAP8AAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB//8BAf//AQH//wEA/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wEB//8BAf//AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAf//AgH9/wIB/v8CAf7/AgH+/wMB/v8DAv3/AwL9/wEB//8AAAAAAAAAAAEB//8CAf3/AgH+/wIB/v8CAf7/AwH+/wMC/f8DAf3/AQH//wAAAAAAAAAAAQH//wIB/f8CAf7/AgH+/wIB/v8DAv7/AwL9/wIB/v8BAP8AAAAAAAAAAAABAP8AAgH+/wIB/v8BAP4AAAD//wEC/v8CAv7+AQH//wAAAAAAAAAAAAAAAAEA/wABAP8AAQD+AP8A/wD9AAIA/wEA/wEBAP8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/f8BAP0AAwD/AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAAD9/wIA/QADAP4AAgAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//8AAP3/AwD9/wMA/v8CAAAAAQAAAAAAAAAAAAAAAAD/AAEA/v8CAfz/AwH9/gMB/v4CAv7+AgL+/gMC/f4DAv3+AwL//wEBAAAAAP8AAQD+/wIA/P8DAfz/AwH9/wMB/v8DAf7/AwH9/gQC/f4DAf//AQEAAAAA/wABAP4AAgD8/wMA/P8DAf3/AwH+/wMB/v8DAf3/BAH+/wIB/wABAAAAAAAAAAAA/gABAPwAAwD8AAMA/QACAP//AQH+/wIB/v8DAf//AQEAAAAAAAAAAAAAAAD/AAEA/QACAPwAAv/+AAAAAQD/AAD/AAEA/wEBAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAAA/wAA//8A/v8DAP0AAf//AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//AgD9/wMA/QACAP0AAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//8DAP3/AwD9AAMA/QABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAQD/AAEA/wEB/wABAP8AAQAAAAAAAAAAAAAAAAAAAP8AAQD/AAH//wAA/wABAP8AAf//AQH/AAEA/wABAQAAAAAAAAAAAAAAAAEA/wABAP8AAf//AAH//wEA/wAB//8BAf//AQH//wEBAAAAAAAAAAAAAAAAAQD/AAEA/wABAP8AAf/+AQD+/wIA/wAC//8AAv//AAIAAAAAAAAAAAAAAAABAP8AAQD/AAEA/wAB//4BAf7+BAD+/wMA//8CAP//AgAAAAAAAAAAAAAAAAEA/wACAP4AAgD+AAL+/QMC/f0FAf7+AwD//wIA/wABAAAAAAAAAAAAAP8AAQD+AAIA/gACAP4AAv79AwL9/QQB/v4DAP//AQD/AAEAAAAAAAAAAAAA/wABAP4AAgD+AAMA/QAC/v0DAv39BAH+/gMA/wABAP8AAQAAAAAAAAAAAAH//wEB//4BAv/+AQL//gEC//4BAf//Af//AQH+/wEB/v4BAAAAAAAAAAABAf//AQH//wEB//4BAf/+AQH//wEA//8B//8BAv7+AQL+/gEAAAAAAAAAAAEB//8BAf//AQH//wEB//8BAf//AQH//wH//wEC//4BAv7+AQAAAAAAAAAAAAAAAAEB//8BAf//AQH//wABAP8AAQD/AQH/AAEA/wEB//4BAAAAAAAAAAAAAAAAAAAAAAAA/wAAAP8AAAEA/wACAP8AAQD/AAD/AAAA/wAAAAAAAAAAAAAAAAAAAAAA//8AAQAAAAD/AgD//wQA/gACAP8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAAB/wABAf8CAf//AwH9/wIA/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAAH/AAEB/wIB//8DAf7/AgD+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIB/wACAf//AgH/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAgH/AAIB/v8CAf7/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQEA/wABAP8AAgH+/wIB/v8AAAAAAAAAAAAAAAAAAAAAAAD/AAEA/wEBAP8BAQD/AAEA/wABAf8AAQH/AAAAAAAAAAAAAAAAAAAA/wABAP7/AQD/AQH//wEAAAACAAAAAQAA/wABAP8AAAAAAAAAAAAAAAAAAQD/AAIB/f8CAf7/AQD/Av//AQMAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAABAP//AwH9/wMB/f8CAP8BAP8AAgD/AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAEA//8DAf3/AwH9/wEA/wEA/wACAP8AAQAAAAAAAAAAAAAAAAAAAAAA/wEB//4BAv/+AQL//wEB//8BAQD/AQH/AAEA/gEC//4BAv8AAAAAAAAAAP//AQH+/wIC/v8CAf7/AgH+AAIA/wAC//4BAv/9AQP//QED/wAAAAAAAAAA//8BAf7/AgH9/wIB/v8CAf4AAgD/AAL//gEC//4BA//9AQP/AAAAAAAAAAD//wEB/f8CAf3/AwH9AAMA/gEC//8BAf/+AgL//gED//4BA/8AAAAAAAAAAP8AAQD9/wIB/P8DAf0ABAD9AQL//wIB//8CAf//AQL//wEC/wAAAAAAAAAA/wABAP3/AwH8AAQA/AAEAP0CA/8AAwD+AAIB/wABAf8AAQH/AAAAAAAAAAD/AAEA/QADAPsABQD7AAUA/QID//8DAP4AAgD/AAEA/wABAAAAAAAAAAAAAP8AAQD9AAMA+wAFAPsABQD9AgP//wIB/gACAP8AAQAAAAAAAAAAAAAAAAAAAAAAAAD/AAEA/wABAP8AAf//AQH//wEBAP4AAQD/AAEA/wABAAAAAAAAAAAA//8BAP//AQD/AAEA/wABAP8AAQD/AAEA/gABAP4AAQD/AAEAAAAAAAAAAAAA/wEA//8BAP8AAQD/AAEA/wABAP8AAQD/AAEA/wABAP8AAQAAAAAAAAAAAAD/AAD//wEA/wABAP8AAf//AAEA/wAB//8AAf//AAH//wABAAAAAAAAAAAAAP8AAQD/AQAA/wH/AAAB/v8BAf7/AQH//wEB//8AAf//AAEAAAAAAAAAAAAA/gAAAPv/AAH4/vsA/wH8AAMB/QACAf//AQH//wEB//8AAQAAAAAAAAAAAAD9AAAA+P/+Afj++QD9//sAAwH9AAMB/wACAf8AAQH/AAABAAAAAAAAAAAAAPz//wD3/voB9/75Af3/+gEEAf0ABAH/AAIB/wAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAP8AAQD/AAEA/wABAP8AAQD/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEA/wABAP8AAQD/AAEA/wABAP8AAAAAAAAAAAAAAAAAAAAAAAAAAAABAP8AAQD/AAEA/wABAP8AAQD/AAEA/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAEA/wABAP8AAQD/AAEA/wABAP8AAQD/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEA/wABAP8AAQD/AAAA/wAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAAD/AAEA/gEBAAABAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wABAP8AAQD+AQL//wEB/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAEA/wABAP4BAv//AQL/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAQD/AAEA/wABAP8AAQD/AQEA/wABAP8AAQAAAAAAAAAAAAAAAAAAAAAA/wAAAP8AAQD/AAEA/wEB//8BAQD/AAEA/wABAAAAAAAAAAAAAAAAAP8AAAD/AAEA/wABAP8BAf/+AQH//wABAP8AAQD/AAEAAAAAAAAAAAAAAAAA/wABAP8AAQD/AAEA/wEC//4BAv//AAEA/wABAP8AAQAAAAAAAAAAAAAAAAD/AAAA/wABAP8AAQD/AQL//gEC//8AAQD/AAEA/wABAAAAAAAAAAAAAAAAAAAAAAAAAP4AAf//AAH/AgAA/wL/AAACAP8AAQD/AAEAAAAAAAAAAAAAAAAAAAAAAAMA/QAD//4ABP4BAAH/Av8AAAIAAAABAAAAAAAAAAAAAAAAAAAAAAABAP8AAwD9AAT//QEF/gEAA/4C/wAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAP8AAQD/AQH//wEB//8BAf//AQH//wEB//8BAf//AAAAAAAAAAAAAQD/AAEA/wABAP8BAQD/AQH//wEB//8BAf//AQH//wEB//8AAAAAAAAAAAABAAAAAQD/AAEA/wEB//8BAf//AQH//wEB//8BAf//AQH//wAAAAAAAAAAAAAAAAABAP8AAQD/AQH//wEB//8BAf//AQH//wEB//8BAf//AAAAAAAAAAAAAAAAAAH/AAIB/wACAf7/AgH+/wIB/v8BAf4AAQH/AAEB/wAAAAAAAAAAAAAAAAAAAP8ABQD8AQQB+gAFAfwABAD9AAIB/gABAf8AAQH/AAAAAAAAAAAAAAAAAAEB/gAHAPoABwD4AAYA+wAFAP0AAwD+AAEB/wABAf8AAAAAAAAAAAAAAAAAAgD+AAcA+QAHAPgABgD6AAUA/AADAP4AAQD/AAAA/wD+/wIB/f8CAf3/AwH9/wMB/f8DAf3/AwH+/wIB/v8CAv//AQL//wEBAAAAAP7/AgH+/wIB/f8CAf3/AwH9/wMB/f8DAf7+AgL+/gEC//4BAv//AQEAAAAA/wABAP7/AQD+/wIB/f8CAf7/AgL+/gIC/v4CAv/+AQL//gEC//8BAQAAAAD/AAAA/wAAAP//AAD+/wEB/v8CAv7+AgL+/gIC//4BAv/+AQIA/wEBAAAAAAAAAAAAAAAAAAAAAP//AAH+/wIB/v4DAv7+AwL//gIC//4BAgD/AAEAAAAAAAAAAAAAAAAAAP8BAQD8A///AQL9/wQB/f8EAf//AgH//wEBAAAAAAAAAAAAAAAAAAAAAAEA/wEBAP0D/gABAvwABAH8/wQB//8DAQAAAQEAAAAAAAAAAAAAAAAAAAAAAQD+AgEA/QP+AAEC/AAEAf3/BAH//wMBAAABAAAAAAAAAAAA/wEB//8BAf//AQH//wABAP8AAQD/AAEA//8BAQD/AAEA/wACAP8AAQAAAAD/AQH//wEB//8BAf//AAEA/wABAP8AAQD/AAEAAP8AAQD/AAEAAAABAAAAAP8BAf//AQH//gEB//4AAQD/AAEA/wABAP8AAQD/AAEAAAAAAAAAAAAAAAAA/wEBAP8BAQD+AQEA/QACAP8AAQD/AAEA/wEB//8BAf8AAAAAAAAAAAAAAAD/AAAA/wABAP4AAgD8AAMA/gACAP8AAQD/AQH//wEB//8AAAAAAAAAAAAAAAAAAAAAAAAA/gACAPwAAwD9AAIA/wABAP8BAQD/AQEAAAAAAAAAAAAAAAAAAAAAAAAAAAD+AAIA/QADAP0AAgD/AAEA/wABAP8AAQAAAAAAAAAAAAAAAAAAAAAAAAAAAP4AAgD9AAMA/QACAP8AAQD/AAEA/wABAAAAAAAAAAAAAAAAAAIA/gACAP4AAgD9AAMA/QADAf3/AgH+/wEC/v4BAv//AQL/AAEBAAAAAAAAAgD+AAIA/gACAP0AAwD9AAMB/f8CAf7/AgL+/gEC/v4CA/7+AQH/AAAAAAACAP4AAgD+AAIA/gACAP0AAgH9AAIB/v8CAf7/AgL+/gIC/v4BAf//AAAAAAEA/wABAP8AAgD+AAIA/QECAf4AAgH+/wIB/v8CAv7/AgL+/gEB/wAAAAAAAQD/AAEA/wACAP4BAgD9BQEB/gIBAf8BAQH/AAIC/v8BAf7/AAAAAAAAAAAAAAAAAAAAAAEA/gEBAP4C/wD/Av8BAQH/AQEBAQEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAD+AQD//gL+AAEB/gECAP4BAQAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP4BAAD9Af4AAQD+AQIA/gEBAP8BAQAAAAAAAAAAAAAAAAAAAAAAAQD/AAH//gEBAP4AAQD/AAEA/wABAP8AAP8AAQD/AAEAAAAAAAAAAAAAAAABAP8AAQD/AQIA/gABAf//AQD/AAEA/wAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAABAP8AAQH+AAEC//8BAf//AQAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAEBAAABAv//AQIA/wEBAP8BAQD/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQEAAAEDAAABAgD/AQIA/wEBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAwAAAwcAAAUFAAAEBAAABQYAAAECAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIEAAAFBgAABgUAAAUF/wAGBv8AAgMAAAABAAAAAAAAAAAAAAAAAAAAAAAAAgQAAAUGAAAHBgABBwb/AQYG/wADBAAAAQEAAAAAAAAAAAAAAP8AAQD/AAEA/wABAAABAP8AAQD/AAEA/wAB//8BAf8AAAEAAAAAAAAAAAAA/gACAP4AAgD+AAIA/wABAAAAAAAAAAAAAAEAAAABAAAAAAAAAAAAAAAAAAD+AAIA/gACAP4AAgD/AAEA/wABAP8AAQAAAAAAAAEAAAAAAAAAAAAAAAAAAP8AAQD/AAEA/gACAP8AAQH/AAEB/wABAAAAAQAAAQAAAAAAAAAAAAAAAAAA/wABAP8AAQD/AAEA/wABAP8AAQD/AAEAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAA/wAAAP8AAQD/AAEA/wABAP8AAQAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAQD/AAEAAAABAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wABAP8AAQAAAAEAAAEAAAABAAAAAAAAAAAAAAAAAP8AAQD/AAEA/wABAP8AAQD/AAEA/wABAP8AAQD/AAEA/wABAAAAAAAAAAAA/wABAP8AAQD/AAEA/wABAP8AAQD/AAEA/wABAP8AAQAAAAEAAAAAAAAAAAD/AAAA/wAAAP8AAQD/AAEA/wABAP8AAQD/AAEA/wABAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wAAAP8AAQD/AAEA/wABAP8AAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAQD/AAEA/wABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf//AAL/AAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAP//AQAA/gAAA/4AAAH/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEA//8BAAD9AAAC/QAAAf8AAAAAAAAAAAAAAAAAAP8AAQD/AAEA/wABAP8AAQD/AAEA/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wABAP8AAQD/AAEA/wABAP8AAQD/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAAA/wABAP8AAQD/AAEA/wABAP8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wABAP8AAQD/AAEA/wEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wABAP8AAQD/AQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEA/wABAP8AAQD/Af8AAAH//wEB//8BAf//AQL//gEB//8BAAAAAAAAAAAAAgD/AAIA/wACAP8AAAAAAAAAAAAAAAAB//8BAv//AQEA/wAAAAAAAAAAAAABAP8AAgD/AAIA/wABAf/+AgL+/gIC/wAA/wAB//8AAQD/AAAAAAAAAAAAAAEA/wABAP8AAQD/AAEA//8DAv7+AwL+AAIA/wEA/wAAAAAAAAAAAAAAAAAAAQD/AAEA/wABAP8AAgD//wMB//8EAf4BBQD/AQH/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEA/wABAP//AwH//wMB/gEEAP4AAQD/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEA//8CAf//AAH/AAEB/gAAAP8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//wAB//8AAf8AAAH+AAAA/wAAAAAAAAAAAAAAAP3/AgH9/wIB/f4CAv3/BAD8AAT//AEE//sBBf/7AQX//AEF//4AAv8AAAAA/P8DAfz/AwL8/gQC/P8FAfv/BP/7AQT/+wEF//sBBf/8AQX//gACAAAAAAD8/wQB/P8FAfv/BQH7/wUB+/8FAPwBBP/7AQX/+wEF//0BBP//AAIAAAAAAP4BBAH+AQQA/gEFAfwABQD9AQQA/QEE//0BBf/9AQX//wAD/wAAAQAAAAAA/wICAP8CAgAAAwL/AAMC/wIDA/8DAwMAAQIF/wECBf8AAAIAAAAAAAAAAAAAAQAAAAIA/wECAP8DAwD+BAP+/wUDAQAFAgMAAgEDAAAAAQAAAAAAAAAAAAABAAAAAQD/AgL//wMD/v4FAvz/BgL9AAUCAQACAQEAAAABAAAAAAAAAAAAAAEAAAABAAACAv//BAL+/gUB/f8GAf0ABQH/AAMBAAAAAAAAAAAAAAAAAAAD/v0CA/39AgT+/AME//wCBP/8AQT/+wAE//wABP/8AQT//AECAP4AAAAAAAP+/QID/f0CBP79AgP+/QEE//0BBP/8AAT//AAE//wBA//9AQIA/wAAAAAAA/79AgP+/QID/v0CA/79AQP//QEE//wBBP/8AQT//AED//0BAQD/AAAAAAAC/vwAAv78AAL+/AED//wAA//8AAP//AED//0BA//9AQIA/gAAAAAAAAAAAAL//AAC//wAAv/8/wH/+/8C//z/Av/9AAP//gEC//4BAQD/AAAAAAAAAAAAAf/9AAH//QAB//3/AP/8//7//f/+/wAAAv8AAQEAAAAAAAAAAAAAAAAAAAAAAP8AAAD+AAAA/v////7//f8BAP7/AgAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//AQD9/wIA/QACAP8AAQAAAAAAAAAAAAAAAAAAAAAA/f8DAf3/AwH9/wMB/QACAP4AAgD+AAH//gEC//4AAgD+AAIA/wABAAAAAAD9/wMB/f8DAf3/AwH9/wMA/gACAP4AAgD+AAIA/gACAP4AAgD/AAEAAAAAAP3/AwH9/wMB/f8DAf3/AwD+AAIA/gACAP4AAgD+AAIA/wABAAAAAQAAAAAA/v8CAf7/AgH+/wMB/gADAP4AAgD+AAIA/gACAP4AAgD/AAEAAAAAAAAAAAD/AAEB/wABAf8AAQD+AAEB/gAAAf4AAQD+AAIA/wACAP8AAQAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAAEA//8BAP8AAf8AAQH/AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQH//wEB//8BAP8AAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8BAf//AQH//wEA/wABAAAAAAAAAAAAAAAAAAAAAAAB/fwBAf38AQL9/AEC//0BAAD/Af//AQL//gEC//4BA//+AQEA/wAAAAAAAQH9/QEB/fwBAv/7AgEA/AIA//0C//8AA//9AQMA/QEDAP4BAQD/AAAAAAABAf7+AQH+/gEBAP0CAAD8AgAA/gIA/gAD//0AAwD9AAIA/gABAP8AAAAAAAAA/wABAP8AAQAAAAEAAf8BAAH/AQEA/wIA/gADAf0AAQD+AAAAAAAAAAAAAAAAAAAAAAAAAAABAAEBAP8BAf/+AgH/AQP//wEC/v8AAP8AAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAIA/gEC//0CAv/+BAD//wP//wABAAAAAAAAAAAAAAAAAAAAAAAAAAABAP8AAgD9AQP//AED//0DAf/+AgD/AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAEA/wACAP0BA//8AgP//AMC//0CAP//AQAAAAAAAAAAAAA=","AQIA/QECAP0AAgD9AAEA//8AAQD/AAEA/wACAP4AAgD/AAIA/wABAAAAAAAAAwD9AAMA/QADAP0AAQD//wABAP8AAQD+AAIA/gACAP8AAgD/AAEAAAAAAAADAP0BAwD9AQMA/gAAAAD//wEB/gACAP8AAgD/AAIA/wABAP8AAQAAAAAAAAIA/gABAP4AAQD///8BAv/+AQH//wEB/wACAP8AAgD/AAEA/wABAAAAAAAAAAD/AAAAAAD/AQH//gEC//4BAv/+AQL//gEB/wABAP8AAQD/AAAAAAAAAP//AAD//wEB//4BAgD+AAMA/QADAf0AAwL+/wQAAP8D/wAAAf8AAAEAAAAA//8AAf//AQH//gECAP0AAwD9AAQD/QAEBf7/BAH//gT/AP8DAAAAAQAAAAD//wAB//8BAf/+AQIA/QADAfwABAT9AAQF/v8FAf/+BAAA/wQAAAACAAAAAP0CAv79AgL+/QIC//4AAgD+AAIA/gACAP4AAgD+AAIA/wABAAAAAAAAAAAA/QIC/v0DAv7+AgL//gEC//4BAv/+AAIA/gACAP4AAgD/AAEAAAAAAAAAAAD+AgH+/gMB/v8CAf/+AgL//gEC//4BAgD+AAIA/gACAP8AAQAAAAAAAAAAAP8CAf7/AgH+/wIB/v8DAf7+AgL+/gEC//4BAgD/AAIAAAABAAAAAAAAAAAA/wIB/v8CAf7/AgH+/wMB/v8CAv7/AQH//wEBAP8AAgAAAAAAAAAAAAAAAAAAAgH+AAIB/gACAP4AAwD+AAEB/wEB/wADAP8AAQAAAAAAAAAAAAAAAAAAAAACAP4AAgD+AAIA/gACAP4AAQAAAwD+AAMA/gACAP8AAAAAAAAAAAAAAAAAAAIA/gACAP4AAgD+AAIA/gEB/wADAP4AAwD9AAIA/gAAAAAAAAAAAAAAAAD/Af4BAAH/AAEA/wEBAP8BAwD+AAMA/QADAP0AAwD9AAMA/QABAP8AAAAAAAEB/QACAfwAAgH9AAIA/gADAP4AAwH9/wMA/f8DAP0AAwD9AAEA/wAAAAAAAwH8/wQA+wAEAfwAAwH8/wQB/P8EAfz/AwH9/wMA/f8CAP4AAQD/AAAAAAAGAfr/BgH6/wUB+v8FAfv/BQH7/wUB+/8EAf3/BAH+/wIA/wAAAAAAAAAAAAYB+v8GAfr/BgH4/gYB+f4FAfr/BQH7/wQB/f4EAf7/AQD/AAAAAAAAAAAABQH6/wQB+v4EAfj+BAH6/gMB/f8AAf//AgAD/wIAAf8BAAAAAAAAAAAAAAADAPz+AgD8/gAA/f4AAP3+/P8A//sABP/9AAX/AQAD/wAAAAAAAAAAAAAAAAD////9////+/////v///77/wP/+/8FAPwABv//AAT/AAABAAAAAAAAAAAAAf8AAAH/AAAB/wAAAQAAAAD/AAEA/wABAf8AAQH/AAEB/wABAAAAAAAAAAAB/wABAf//AQH//wEBAP8BAP8AAQD/AAEB/wABAf8AAQH/AAEAAAAAAAAAAAH/AAEA/wABAP8BAQH/AAEA/wABAP8BAQD/AAEB/wABAQAAAAAAAAAAAAAAAf8DAgD/AwIBAAMBAQACAgD/AgH//wIB//8CAQD/AQEAAAAAAAAAAAAAAAABAAYCAQAGAgIABgIBAAUCAP8DAf//AwH//wIBAP8CAQAAAAEAAAAAAAAAAAEABwIBAAcCAgEHAgIABwIE/wUBB/8EAQMAAwEK/wIBAgAAAQAAAAAAAAAAAQAHAgEABwIBAAcCBP8HAgz+BgEN/gQCC/8DAQz/AgEDAAABAQAAAAAAAAAA/wcCAP8HAgD/BwIF/gcCDv4GAQ/+BQIO/wQCC/8CAQQAAAEBAAAAAAAAAAIB/PwDAvz8BAP8/QQC/P0EA/v9BAP7/QQE+/0EBPz8AwL8/QIB/v8AAAAABAL8/AQC/PwEA/z9BAL8/QQD/P0EBPz9BAT8/AQE/PwEA/z9AgH+/wAAAAAFA/v9BAP7/QQD/P0EAvz9BAL8/gQD/P0EBPz8BAT8/AMD/PwCAf//AAAAAAUD+/0FA/v9BAP7/QQC/P0DAv3+AgL9/gID/v4DA/79AgL+/gEB//8AAAAABQP7/QUD+/0EA/v9BAP8/QIC/f7/AQD/AQIB/wIDAP8BAQD/AQEAAAAAAAAFA/v9BQL7/QQD+/4EA/z9AQP9/v0BAwD+AQT/AAEBAAABAAAAAAAAAAAAAAUC+/0FAvv9BAP7/gQD/P3/Av/+/AAEAPwABQAAAAIAAAAAAAAAAAAAAAAABAL7/QQC+/0EA/v+BAP8/f8BAP78AAUA/P8FAP8AAgAAAAAAAAAAAAAAAAD8/AQE/PsEBPz8AwT9/QMD/f0DA/39AwP9/QMD/f0DA/39AwP//wIBAAAAAPz8BAT8/AQE/PwEBP39AwP9/QMD/f0DA/39AwP9/QMD/f0DA///AgEAAAAA/fwDBP38AwT9/AME/f0DA/39AgP+/QID/f0DA/39AwP9/QMD//8CAQAAAAD9/QME/f0DBP39BAT9/QMD/v4CAv/+AQL+/gID/v0DA/7+AgP//wEBAAAAAP7+BAT+/QME/f0EBP39BAT//gEC//8BAQD+AgP//wIDAP8BAQAAAQEAAAAA//4EBf/+BAX//gQF/v0EBAD+AQMB/wABAf8BAQD/AQEAAAEBAAAAAAAAAAAA/wQFAP8EBQD/BAUA/gQEAP8BAwIAAAEDAAAAAQAAAAAAAAAAAAAAAAAAAAD/BAUA/wQFAP8EBQD/BAQB/wEDAgAAAQIA/wABAAAAAAAAAAAAAAAAAAAABgT8/gYE+/0GBP3+BQT9/QUD/f4FA/3+BQP+/gUD/v8EA/8AAgEAAAAAAAAGBPz+BgT6/QYE+/0FBPz9BQP9/QUD/f4FA/3+BQP9/gUD/v8CAf8AAAAAAAQC/P8EAvr+BAL6/QUD+/4FA/z+BQP9/gUD/f4FA/3+BQP9/gIB/wAAAAAAAgH9AQIB/QECAf0DAwH9AAMB/QAEA/4ABAP+AAQD/v8DAv7+AgEAAAAAAAAAAAAEAAAABQEAAQYCAAEGAgECBgMDAgUEAwECAwIBAAIBAAABAAAAAAAAAAAAAQUAAAEFAAABBQD/AwX+/wYEAQEFBAIBBAMCAQIBAQAAAAAAAAAAAAAAAAABBAAAAQQAAAIE/v8EA/3/CAH/AAYCAQAFAgEAAgEAAAAAAAAAAAAAAAAAAAABAAAAAQAAAQH+/wUB/f4IAP//CAAA/wYAAAACAAAAAAAAAAAAAAAAAP0ABgP9AQYD/gEHA/8ABwP//wcD//8HA///BwT/AAYE/wAFAwAAAgEAAAAA+/8HA/r+BgP7/wcD/P8HA/3+BwP9/gcD/f4GA/3+BgP9/wUD/wACAQAAAAD6/QYD+f0GA/n9BgP5/QcD+v0GA/v9BgP7/QYD+/0GA/v+BQP/AAIBAAAAAPn9BAL5/QQC+f0FAvn9BgL6/QUD+v0FA/v9BQP9/QUD/v4DAv8AAgEAAAAA+v0CAfn9AgH6/gMB+v4FAvr9BQP7/QUD/P0EAv/+AwL//wIBAAABAAAAAAD//wEA//8CAAIBAgACAQMB+/4EAvz+BAL//gMAAP8CAAAAAQAAAAAAAAAAAAIAAQACAQIAAwICAAMCAgABAAQB/v8EAAIAAwABAAEAAAAAAAAAAAAAAAAABAIBAAQCAgAEAgIABAICAAQBAwAEAAP/BAEC/gEAAQAAAAAAAAAAAAAAAAAAAAAA/wABAP8AAQD/AAEA/wABAP8AAQD/AAEA/wABAAAAAAAAAAAAAAAAAAAAAAD/AAEA/wECAP8BAQD/AQEA/wEBAP8AAQD/AAEAAAAAAAAAAAAAAAAAAAAAAP8AAQD+AQIA/gECAP8AAQAAAQAAAAABAP8AAQAAAAAAAAAAAAAAAAAAAAEA/wEBAP4BAgD+AAIA/wAAAAEA/wEB//8BAAAAAAAAAAAAAAAAAAAAAAAAAQD/AQEA/gEC//4BAQD/AAEBAf//AQH+/wEB//8BAAAAAAAAAAAAAAAAAAABAP8BAQD/AQIA/wEBAP8AAQEB/v8BAf7/AQH//wEAAAAAAAAAAAAAAAAAAAEA/wEBAP8BAQD/AQEAAAAAAQH+/wEC/v8BAf//AQAAAAAAAAAAAAAAAAAAAQD/AQEA/wEBAP8BAQAAAAABAf//AQH//wEB//8BAAAAAAAAAAAAAAAA/wABAf8AAQH/AAAAAAAAAAAAAAAAAAAA/wABAP4AAgD+AAIA/wABAAAAAAD/AAEB/wABAf8AAAAAAAAAAAAAAAAAAAD/AAEA/wABAP4AAgD/AAEAAAAAAP8AAQH/AAEA/wAAAP8AAAD/AAAA/wABAAAAAAAAAAAAAAAAAAAAAAAAAAAA//8AAP//AQD/AAAAAAAAAAAAAAAAAAAAAAEAAAEAAAAAAAAAAAAAAAAAAAD//wAA//8AAAAAAAAAAAAAAQD/AQABAP8AAQD/AAAAAAAAAAAAAAAAAAAAAP//AAD//wAAAAAAAAEA/wABAP4AAQH//wEB//8AAAAAAAAAAAAAAAAAAAAA//8AAAAAAAAAAAAAAQD/AAIB/gABAf//AQH//wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAP8AAgH+AAEB//8BAf//AAAAAAAAAAAAAAAAAAAAAAEA/gEBAP4BAQD+AQEA/wABAP8AAQD/AAEA/wAB//8BAv//AQEAAAAAAAAAAgD+AAIA/gABAP8AAQD/AAEA/wABAAAAAQAAAAEA/wABAP8AAAAAAAAAAAACAP4AAgD+AAEA/gABAP8AAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAIB/gACAf4AAgH+/wEA/wAAAAAAAAAAAAAAAQD/AAIAAAAAAAAAAAAAAAAAAgH+AAIB/gACAP0AAQD/AAAAAAAAAAAA/wABAP8AAgAAAAAAAAAAAAAAAAACAf4AAgH+AAIB/gABAf8AAAAAAP8AAQD/AAEA/wABAAAAAAAAAAAAAAAAAAIB/gACAf4AAgD+AAEA/wAAAAAA/wABAP8AAQD/AAEAAAAAAAAAAAAAAAAAAgD+AAIA/gABAP4AAQD/AAAAAAD/AAEA/wABAP8AAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAEA/wABAP8AAQD/AAEA/wABAAAAAQD/AAEA/wAAAAAAAAAAAAAAAAAAAAAAAf//AQEA/wABAP8AAQD/AAEA/wABAP8AAQD/AAAAAAAAAAAAAAAAAAD/AAEA/wABAQD/AQEA/wABAP8AAQD/AAIA/wABAAAAAAAAAAAAAAAAAAAAAP8AAQD/AAIBAP8BAQD/AAAAAAAAAQD/AgAA/wAAAAAAAAAAAAAAAAAAAAAA/wABAP8AAgD/AAH/AAAA/wEB//8BAf8AAQH/AAAAAAAAAAAAAAAAAAAAAAD/AAEA/wEBAAABAv8AAAD+AQL//wEC//8BAf8AAAAAAAAAAAAAAAAAAAAAAAAAAQD/AQH/AAEB/wABAP4BAv/+AQL//wEB/wAAAAAAAAAAAAAAAAAAAAAAAAAAAP8BAf8AAQH/AAEA/gEC//4BAv//AQH/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEB//8BAf//AQH/AAEA/wABAP8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AQH//wEB//8BAf//AQH//wEB/wAAAAAAAAAAAAAAAAAAAAAAAAEA/wABAP8BAf//AQH//wEB//8BAf//AQH/AAAAAAAAAAAAAAAAAAAAAAAAAQD/AAEA/wAB//8BAf//AQH//wEC//8BAf8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQD/AAEA/wACAP8AAgD/AAIA/wABAAAAAAAAAAAAAAAAAAEA/wABAP//AAAAAAAAAgD/AAMA/wACAP8AAQD/AAEAAAAAAAAAAAAAAAAAAQD/AAEB//8BAP8AAAACAAAAAwD/AAIA/wABAP8AAQAAAAAAAAAAAAAAAAABAP//AQH//wEB/wAAAAIAAAADAAAAAgAAAAEAAAABAAAAAAAAAAAA/wABAAABAP8AAAAA/wABAP//AQH//wEB//8BAf//AQH/AAEBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//8BAf//AQD//wEB/wABAf8AAQEAAAAAAAAAAAAAAAAAAAAAAQD/AAAAAAD/AAEA/wABAP8AAQD/AAEA/wABAAAAAAAAAAAAAAAAAAAAAAABAf8AAQH//wABAP//AQD/AAEA/wABAP8AAQAAAAAAAAAAAAAAAAAAAAAAAAEA/wABAf//AAIA/wACAP8AAgD/AAEA/wABAP8AAAAAAAAAAAAAAAAAAAAAAP8AAQEB/wAAAwD/AAIA/wACAP8AAgD/AAEA/wAAAAAAAAAAAAAAAP//AAEA/wABAAEAAAADAP8AAwD/AAIA/wACAP8AAQD/AAAAAAAAAAAAAAAA//8AAQD/AAH/AQAAAAMA/wADAP8AAgD/AAIA/wABAP8AAAAA/wABAP4BAQD+AQL//gEC//4BAv/+AQL//wABAP8AAQD/AQH//wEB/wAAAAD/AAEA/wEBAP4BAv/+AQL//gEC//4AAgD/AAEA/wABAf8AAQD/AAEAAAAAAAAAAAD/AQH//gEC//4BAv/+AQH//wABAf//AQH/AAAB/wAAAf8AAQIAAAAAAAAAAP8BAf//AQH//wEB//8AAQAA/wEB//8AA///AAT/AAED/wABAwAAAAAAAAAAAAAAAAABAP8AAv/+AQD//wD+/wMA/wAE//8BBf//AQT//wEEAAAAAAAAAAAAAAAAAgH+/wMB/P4CAf3/Af//AwD/AAT//wAE//8BBP//AQMAAAAAAAAAAAEA/wADAf3/BAH7/gQB/P8B//4CAP8AAwD/AAP//wED//8BAwAAAAAAAAAAAQD/AAMB/f8EAfv/BAD8/wIA/gIA/wADAP8AAwAAAAIAAAABAAAAAAEA/wAC//0BA//9AQP//QID//0BBP/9AQMA/QACAP0AAgD/AAIB/wAAAAAAAAD/AAH//gEC//4CAv7+AgL//gED//0BAwD9AAIB/f8BAv7/AQL//wAAAAAAAAAAAf//AQH//wIB//4CAv/+AQMA/gADAP0AAgP+/gED//4BA//+AAAAAAAAAAAAAAAAAAAAAQAAAAEBAP8BAgH/AAIC/v8CBP79AgT//QEE//0AAAAAAAAAAAAAAAD/AAEA/gEDAAEBAgECAQEAAgT+/gIE/vwCBP/9AQT//QAAAAAAAAAAAAAAAP4AAwD7AAUB/gAEAQICBAACAgD/AgP//gED//4BA//+AAAAAAAAAAD/AAEA/QAEAPv/BQH8/wUBAgEEAAICAv8CAgD/AQL//gEC//4AAAAAAAAAAP8AAQD8AAQB+/8FAfv/BQEBAAQAAgECAAIBAP8BAQD/AAEA/wAAAAABAP8AAQD/AAIA/gABAP4AAQD/AAEA/wAAAQD/AAMA/QADAP0AA//9AAAAAAEA/wABAP4AAgD+AAIA/gABAP8AAQD/AAABAAD/AwD+AAMA/QADAP0AAAAAAQD/AAEA/wABAP4AAQD+AAIA/wAB//8BAAEAAP8DAP4AAwD9AAMA/QAAAAABAP8AAQD/AAEA/gABAP4AAf7/AQH+/wEB//8CAAL/AAABAP8AAgD/AAAAAAAAAAABAP8AAQD/AAH+/wEB/v8CAf7/AgH+AAIA//8CAAAAAAABAAAAAAAAAAAAAAEAAAEAAAAC/AEAA////wMA/gADAf4BAwH/AAIB/wABAf8AAQAAAAAAAAABAAABA/4BAQT3AwEE+QIAAwD9AAQA/gADAf4AAgH/AAEB/wABAAAAAAAAAQIAAAEE/QIBBPcDAQT3AwAE//wABAD9AAMB/gACAf8AAQH/AAEAAAAAAAAAAAEA/wACAP4AAgD+AAIA/gACAP4AAgD+AAIB/gADAv//AgIA/wAAAAAAAAAAAQD/AAIA/gACAP4AAgD+AAIB/v8CAf7/AgL+/wMC//8CAv//AAAAAAAAAAABAP8AAgD+AAIA/gACAf4AAgH+/wIB/v8CAv//AgL//wIC//8AAAAAAAAAAAAA/wABAP4AAgH+/wIB//8CAv7+AQL//gEC//4BAv//AQL//wAAAAAAAAAAAAAAAAEA/gABAf8AAQH//wEC//4BA//+AQIA/gEC//4BAv//AAAAAAAAAAAAAAAA/wAAAP0AAQD/AQEAAQH//wADAP4AAgD+AAL//gAC//4AAAAAAAAAAAAAAAD9AAEA/AADAP0AAgAAAQAAAAIA/gACAP4AAgD+AAIA/gAAAAAAAAAA/wAAAP0AAgD8AAMA/QACAAABAQAAAgD+AAIA/gACAP4AAgD+AAAAAP8AAQD9AAMA/QADAP0AAwD9AAMA/QACAP7/AgH+/gIC//4DAv//AwIAAAAA/wABAP4AAwD9AAP//QED//0BA//9AAMA/gACAP0AAwD9/wQB/v8DAQAAAAD/AAEA/gACAP0AA//9AQP//AEE//wBA//9AQT//AAEAPwABAD9AAQAAAAAAAAAAAD/AAL//QED//wBBP/8AQX/+wEF//sBBf/7AQb/+wEG//wBBv8AAAAAAAAAAP8AAQD+AQP//QIE/vwCBf/7AQb/+gIH/voCCP77AQb//AEG/wAAAAAAAAAAAAAAAAAB//8BAf7+/wEB//wBAv/8AQX+/AEH//0BBv/9AQb/AAAAAAAAAAAAAAAAAgD9/wUA+/8EAPz/A//+//8AAP//AAH//wAD//4ABP8AAAAAAAAAAAEA/wAEAPz/BQD7AAX/+wAF//v/BP/7/wT//P8C//7/AAAAAAAAAAAAAAAA//8AAf//AAH//wABAP8AAQD/AAH/AAAA//8AAf//AAD//wAAAAAAAAAAAAD//wAB//8AAf//AAEA/wAB//8AAf//AQH//wAB//4BAf/+AQEAAAAAAAAAAP//AAD//wABAP8AAQD/AAEA/wAB//8AAQD+AAEA/gAB//4BAQAAAAAAAAAAAP8AAAD//wEB//4BAf/+AQH//wEC/v8CBP79AQT+/QID/v0CAAAAAAAAAAD///8BAP/+AQH//QEC//0BA//7AQX9+gIH/foCBf76AgX++gIAAAAA/v8AAPv9/QH2+/oB//75Af/99QH//vcBBP74Agf++QIF/vkCBf75AgAAAAD8/gAA9/z7AfX79wH7/vYB/P30Afj99QEC/vgCBP75AgT++QIE/vkC/wAAAPr9AAD1+/kB9PvzAfb88wH3/PQB9/z1AQD/9wIB//kCAf/5AgH/+QIAAAAA//8AAf/+AQL//gEC//8BAQD/AAEA/wABAP8AAQAAAAAAAAAAAAAAAAAAAAD//wAB//4BAv7+AgL//gEC//4AAf//AQH//wEBAAAAAAABAP8AAQD/AAAAAAD/AAH//gEC/f4DAv7+AwP//gEC//8BAv//AQH/AAEAAAEA/wABAAAAAAAAAAAAAP//AQH9/gMD/f4DA/7+AgP//wEC/wACAP8AAgD/AQEA/wEBAAAAAAAAAAAA/wABAf7/AgP+/gMD//4CA///AgL/AAIB/wABAP8AAgEAAQEAAAAAAAAA/gEAAPoC/wD3AwAA+gQA/voEAP/3BwD//QQA//4DAAAAAgAA/wIAAAAAAAD9AQAA9wIAAPYDAAD4BAP++QUB/vYGAP/7BQD//AQAAP0DAAD9AwAA/wAAAPoBAAD1AwAB9QMAAfUFA/71BgP+9gYB//gGAP/6BQD/+gUAAPoFAAAAAAABAQD/AQH//gEC//4BAv/+AQL//gEC//4AAgD/AAEA/wABAP8AAQAAAAAAAAEAAP8CAf//AgH//gEC//4BAv/+AQL//wABAP8AAAAAAAAAAAAAAAAAAAAAAQAA/wIA//8CAf8AAgL//wEC//8BAQD/AQEA/wAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAgX/AAIEAAACBAEAAQMAAAAB/wAAAf8BAQP/AQED/wEAAAAAAAAAAAADAAACCf8BBAX/AQQG/wADBf4AAgP+AQID/gECA/4BAgP+AQAAAAAAAAAAAAMAAAII/gEHBfwBBgT6AQQF+wEDA/0BAgP+AgID/gECA/4BAAAAAAAAAAAAAgAAAQT+AQYC+gAHAfgABQP5AAMD/QECAv4CAgL+AQED/wEAAAAAAAAAAP8CAAAAAv4ABwH5AAcB+AAFAvkAAwH8AQIB/gEBAf4BAQD/AQAAAAAAAAAAAQH//wEB//8BAf//AQH//wIB//8CAf7/AgH/AAEBAAABAQAAAAAAAAAAAAAAAQD/AQH//wEB//8BAf//AgH//wIB/v8BAQD/AAEB/wABAQAAAAAAAAAAAAABAAAAAQAAAQIA/wEB//8CAf//AQH//wEBAP8AAQH/AAEB/wAAAAAAAAAAAAEAAP8DAwEAAgIAAQIA/wEBAAABAf//AQH//wEBAP8BAQD/AAAAAAAAAAAAAQAA/wMHA/8DBgIBAgUBAQICAAACAP8BAv/+AQL//gECAP4AAAAAAAAAAAABAQD+AgkD/QIHAfwCBgD9AQYAAAIB/wECAP4BAgD+AQIA/gAAAAAAAAAAAAABAf4BBwL7AQcB+gAGAPsABgD/AgL/AQIA/gECAP4BAgD+AAAAAAAAAAAAAAEA/gAGAfoABwH6AAYA+wAGAP8CAv4BAgD+AQIA/gECAP4AAAAAAQD/AAL//gEC//4BAf/+AQL//gEB//8BAQD/AAAAAQAAAAAAAAAA/wAAAAABAP8AAv/+AQL//gEC//4BAv/+AQL//gEBAP8BAAAAAQAAAAAAAAAAAAAAAAEAAAACAP8BAwD+AQMA/gEDAP4BAv/+AQEA/wEBAP8BAAD/AAAA/wAAAAAAAAAAAAEA/wADAf4ABAL+AAMB/wECAf8AAQD/AQEA/wABAP//AQD/AAAAAAAAAAAAAQAAAAYEAAAFBAAAAwMAAAEB/wACAf4AAgH+/wIB/v8BAf7/AAAAAAAAAAABAAAACAYAAAYFAAABAwABAAIAAAIC/v8CAv7/AgL+/wIC/v8AAAAAAAAAAAEAAAAGBQAABQMAAAACAAH/AgAAAgL+/wIC/v8CAv7/AgL+/wAAAAAAAAAAAQAAAAH/AAABAAABAAEAAQACAAACAv7/AgL+/wIC/v8CAv7/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAD/AQH//wEB/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wEA//8BAf//AQH/AAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AQD//wIB//8BAP8AAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8BAP//AQD//wEA/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wEA//8BAP//AQD/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wEB//8BAf//AAEA/wABAP8AAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAQAA/wEAAP8AAQD/AAEA/wABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wAB//8BAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAQD/AAH//wEA/wABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wABAP8BAf//AQH//wEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAEA/wAB//8BAf//AQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA/wEA/wABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8BAf//AQH//wEB/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEB//8BAf8AAQH/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAAAAQD/AAEA/wABAP8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQD/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQD/AAH//wEB//8BAf//AQEA/wEBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAf//AQH//wEB//8BAf8AAQAAAAAAAAAAAAAAAAAAAAAAAAAAAQD/AQH//wAB//8BAf//AQH//wEA/wABAAAAAAAAAAAAAAAAAAAAAAAA/wAB//8BAf//AQH//wEB//8BAf//AgD/AAEAAAAAAAAAAAAAAAAAAAAAAQD/AQH//wEB//8BAQD/AQH//wEA//8CAP8AAgAAAAAAAAAAAAAAAAAAAAAA//8BAf//AQD//wH+AAEA/wABAP8AAAEAAAABAAAAAAAAAAAAAAAAAAAAAAD//wEA//8BAP//Af4AAgD+AAIA/wABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAP//AQD//wEA/wAB/gACAP4BAgD+AAIA/wABAAAAAAAAAAAAAAAAAPv/BQD7/wUA+wAE//wABAD9AAP//QED//0BA//9AQT//QEE//4BAv8AAAAA+/8FAPv/BQD7/wUB/AAEAP0AAwD9AQP//QED//wBBP/9AQT//gEC/wAAAAD7/wUA+/8FAPv/BQH8AAQB/QADAP0AA//9AQP//AIE//0BBP/+AQL/AAAAAPv+BAD7/gQA+/4EAfz/AwH9/wIA/QAC//0BA//9AgT//QED//8AAv8AAAAA+/4DAPv+AwD6/QMA/P0BAPz+AQD+AQL//gEC//0CBP/+AQL/AAABAAAAAAD8/gIA/P4CAPz+AQH8/AAA//0AAQEAAAAA/wEA/wABAP8AAQAAAAAAAAAAAP3+AQD+/wEA//8AAQD/AAEDAP8BBP//AQP/AAAAAAEAAAAAAAAAAAAAAAAAAAAAAAEAAAACAAAAAwAAAQQA/wEF//8BBP//AQEAAAAAAAAAAAAAAAAAAAAAAQD+AAEA/gABAP4CAf//AwD+AAIA/QACAP4AAgD+AAIA/gABAP8AAAAAAAEBAP4BAf/+AgH//gMB/v8DAP0AAwD9AAL//QAC//4BAgD+AQEA/wAAAAAAAQH//wIB/v4DAf7+AwH9/wMA/QADAP0AAv/9AQL//gEBAP8BAQAAAAAAAAACAf7/AgH+/wMA/QADAP3/AwD9AAIA/QAC//4BAv//AQEA/wAAAAAAAAAAAAIA/gACAP4AAwD9AAMA/QACAP4AAf//AQH//wEB//8BAAAAAAAAAAAAAAAAAwD/AQMA/gEDAP4BAgD+Af7/AQH+/wEAAAAAAAAAAAAAAAAAAAAAAAAAAAADAP8BAwD/AQIA/gEAAP8B/f8CAP0AAgD/AAEAAAAAAAAAAAAAAAAAAAAAAAMA/wEDAP8BAgD+Af8A/wH9/wIA/QACAP4AAgAAAAAAAAAAAAAAAAAAAAAA//8BAf/+AQH//wEB/gACAP4BAv/+AQL//gEC//4BAv/+AQL//wABAAAAAAD//wEA//8BAP//AQD/AQL//gEC//4BAv/+AQL//gEC//8BAv//AAEAAAAAAP//AP///wH/AAEA/gABAP7/AQH//wEC//4BAv//AQL//wEB/wAAAAAAAAAAAAAA/wAAAP4BAf/+AQH//gECAP//AQH//wEB//8BAv//AQEAAAAAAAAAAAABAP//AQH//wIB/v8CAv7/AgL+/gABAP//AQH//wEB//8AAAAAAAAAAAAAAAEA//8BAf//AgH+/wIB/v8DAf7/AQD+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAQD//wEA//8CAf7/AgH+/wMA/QADAP4BAv//AQAAAAAAAAAAAAAAAAAAAAABAP//AQD//wIB/v8CAf4AAwD9AQMA/QEC//4BAQAAAAAAAAAAAAAAAAAAAAX/+wEF//sBBf/6AQT//AED//0BA//9AgP+/QID//0CBP/9AQL//gEAAAAABf/7AQX/+wEF//sAA//8AQP//QED//0CA//9AQT//AIE//wBAv/+AQAAAAAE//0CBP/8AgP//QEC//4BAv/+AQL//gED//0BBP/8AgT//AIC//4BAAAAAAIA/gICAP4DAgD+AwEAAAEBAP8BAv//AQP//QEE/vwCA//8AgL//gEAAAAAAQD/AgEBAAIBAgADAAICAv4CAAH/AQEBAv/+AQT//AIC//0BAQD/AAAAAAAAAQABAQEBAgADAwIAAwQC/AMFAf0CBAD/AQEAAQD/AQEA/wAAAAAAAAAAAAABAQEAAQIBAAMEAv8DBQL8AwYA/AEGAP0BBAAAAAAAAAAAAAAAAAAAAAAAAAEBAQABAgEAAwUC/wMFAvwCBgD8AQYA/QEFAP4BAQAAAAAAAAAAAAAAAAA=","+wAF//sABv/7AAUA+wAFAfv/BQL7/gUC+v4GAvr+BgL6/gYC+v4GAvr+BgL8AAX//AEF//sABQD7AAUB+/8FAvv/BgL6/gYC+v4GAvr+BgL6/gYC+v4GAvwBBP/8AQT//AEEAfz/BAP9/wUD/AAGAvr+BgL6/gYC+v4GAvr+BgL6/gYC/gACAP4AAgD+AAAF/v8CBf7/Agf9AAIG+/4DBvz/AAr8/wYC/P8GAvz/BgL/AAEA/wABAP8AAAX+//8J////Cv7//wn///8K/v//C/4ABAX+AAUC/gAFAgAAAAAAAAAAAAAABgD//wsC//8LBf/+CAP//ggB//8I/wACA/8AAwH/AAMBAAAAAAAAAAAAAP8GAv//CwP//wsH//4HBP/+BQH//wP/AAEB/wACAf8AAgEAAAAAAAAAAAAA/wYC//8LBP//Cgf//gQF//4BAv//AQAAAAH/AAAA/wAAAAb++QQG/fgEB/34BAf9+QMG/vkDBv/5AQf/+gEH//kBB//5AQf/+QEH//kBBv35BAb9+QQG/fkEB/75Agb++QEG//oBB//6AQf/+QEH//kBB//5AQf/+QEF/vkEBf35BAT++QQF//sBBv/7AAb/+wAH//oBBwD6AQcA+gEH//oBB//6AQP/+wMC//sDAgD8AwIB/AEDAf3/AwL+/gQC/AAGAvsABQD7AQQA/AEEAPwBAQD+AQEA/gEBAv4BAAX+AAAE//0BBf/8AwX+/gMD/AADAf0AAgD+AAIA/gAAAAAAAAAAAAAEAAAACgD/AAoC/gAIAv0BBwH+AgX//wEC/wAAAAAAAAAAAAAAAAAAAAAAAAYAAAALAv8ACgP/AAkD/gEJAv8BBgD/AQIAAAAAAAAAAAAAAAAAAAAAAAAABgAA/wsC/wAMA/8ACwT/AAoD/wAHAf8AAgAAAAAAAAAAAAD5AQb/+QEGAPkBB//5AQf++QEI/vgBCP74Agb++QIG/voCBv76Agb++gIG/vkBB//5AQf/+QEG//oAB/76AAj++QII/vgCB/75Agf++gIH/voCBv76Agb++QEG//kBBf/6AQX/+/8G/vv/B/77AAf++gIH/vsCB//7AQf+/AEG/vwBBv78AAMA/AACAPwAAgH8/wMB/f0FAf7+BQD+/wUB/gAFAv4ABAD+AAT//gAE//4AAQD+AAEA/v8AAf3+AAP//AEEAP0BBP/9AwT+/wIC/wACAf8AAgD/AAIAAAAAAAAAAAAA//8CAf3+BAH8/gQB/P8DAP0AA///AQL/AAEBAAAAAAAAAAAAAAAAAAAAAAH+/wIC/f4EAv39AgP9/QIB/v4CAP8AAQAAAAAAAAAAAAAAAAAAAAAAAAAAAf7/AgL9/gID/v0BA/79AQL+/gEA//8BAAAAAAAAAAAAAAAABAL8/gQC/P4EAvz+BQP7/QYC+/0GAfr+BgH6/wYB+v8GAfv/BgH7/wYB+/8FAvz+BAL7/gQC+/4FA/v9BwL7/QcB+f4GAfr/BgH6/wYB+v8GAfr/BgH6/wQC/P4EAvz+AwP8/gQE/P0GAvv9BgH6/wYB+gAGAfr/BgH6/wYB+v8GAfv/AgH+/wIB/v8CA/7+AgT+/QMD/f0DAf7+AwL9/wID/f8FAfwABAH8AAQB/AABAf//AQH//wECAP4AAwD9/gMD/vwCA/79BAL+/AUB/gIB//8CAP4AAgD+AAAAAAAAAQD//wIB/v0DAv78Awb++wMG/vsDBP77BAP+/QMA//8B/wAAAP8AAAAAAAAAAAD/AQH+/QIE/fwDB/78Awf+/AME/vwDAv79AwD//wH/AAAA/wAAAAAAAAAAAP8BAf79AgP+/AMI/vwDCP78AwX+/AMB//wDAP//Af8AAAD/AP3/AQH8/wEB+wECAfz/AwL9/gMC/f8DAf3/AwH9AAMA/QAEAP0AAwD9AAMA/v4BAf7+AQL9/QIC/f4CAv3+AwL9/wQB/P8EAPwABAD8AAQA/AAEAPwABAD//gEB/v4BAv39AgL9/gIC/v4CAv3/BAH8/wQA/AAEAPwABAD8AAQA/AAEAP//AQH//wEC//8BAv/+AAP//wEC/v8EAf0ABAD9AAQA/QAEAP4ABAD+AAQAAP8AAQD/AAEA/wABAP/+AgD/AQH/AAMA/gAFAP4ABAD/AAMA/wADAP8AAwAAAAAAAAAAAAEA/wEEAPwBAwAAAQAAA//+AAMA/wACAP8AAgAAAAEAAAABAAAAAAAAAAAAAgD+AAUA/AADAP0AAAEA//8BAgD/AQEAAAAAAAAAAAAAAAAAAAAAAAAAAAADAP4ABQD8AAQB/QAAAv4A/wEAAP8BAAAAAAAAAAAAAAAAAAD8AQH//AEB//0BAv/9AQL//gEC//4BAv/+AQL//QED//0BBAD9AQMA/QEDAPwBAf/8AQL//QEC/v0CAv7+AQL//gEC//4BAv/+AQP//gEDAP4AAgD/AAEA/AEC//wBAv/9AgL+/QIC/v8CAv//AQL//gEC//4BAv/+AQL//wABAP8AAQD9AQL//QEC//0CAv7+AgH+AAIB/gACAf//AQL//wEC//8BAf8AAAEAAAAAAP8BAf//AQH//wEB//8BAP4AAQH+AQAB/wEAAQAAAAH/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAD+/wIA/f8C//4AAv//AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wAAAPz/A//5AAP/+wAD//0AAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAEA/P8D//oAA//7AAL//AABAP8AAAAAAAAAAAAAAAAABAD8AAQA/QAEAPwCBAD7AQQB/P8EAvz/BQH7/wYC+/8FAvv/BAH9AAQB/gAEAP8DBAABCAQABAwEAf8FAwH9/wMC/f4DAvz+BAL8/gQC/P4EAf7/BAH/AAMAAgYDAAQLAwAFDAMBAwoCAv7/AwL9/gMC/f4DAv3+BAL9/gIB/v8CAf8AAQACBgEAAwcCAAQIAP8CBQEB//8CAv7+AwL9/gMC/f4DAv3/AQH/AAEAAAAAAAIEAAACBAD/AgP9/QEB/////wAA//8BAf//AgH//wEB//8BAP8AAAAAAAAAAAAAAAAAAP8BAP7+AQD//gD//wAB/wABAf8AAQD/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEA//8B//4AAf//AAH//wAB/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH//wEB//8BAf//AQEAAAAAAAAAAAAAAAAAAAAAAP8EAP7+BQH+/gYA//8EAAAAAAAAAf/+AQD//wEA/v8CAf//AQIA/wECAP8B/wQB//8FAf/+BgEA/wIBAAAAAAAC//4CAv7+AgL+/gID/v4CAv7+AgP+/gL/AwH//wMBAP4DAQD+AAEBAP//AQL+/gID/v0CA/7+AwP9/gMD/v4CA/7+Av8BAQD/AQEA/v8BAf79AgP//QACAf7/AwP+/wMD/v8DA/3/AwP+/wID/v8BAAAAAAAAAQD+/wIB/vwDBP79AgQA/gADAwEAAwL//wIC/v8CAv7/AQL+/wEAAAAAAAAAAP7/AgH9/QQD/f4DA/8AAgIBAQACAQAAAQH/AAEB/wAAAf8AAAAAAAAAAAAA/v8DAfv+BQH8/wUB/gECAgABAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAD+/wMB+/8FAfv/BQH9AQMBAAEAAQAAAAAAAAAAAAAAAAAAAAD/AAEA/wABAP4AAgD+AAIA/gACAP4AAgD+AAIA/wABAP8AAQAAAAEAAAAAAP8AAQD/AAEA/wABAf7/AgD+/wIB/v8CAP4AAQD/AAEA/wABAAAAAAAAAAAA/wAAAP8AAQD/AAEB//8BAf//AQH//wEB/wABAP8AAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAAA//8BAf/+AQL//wEB/wABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wABAP7/AQD/AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH//gAB//4AAf8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAP8AAv/9AAH//gABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEA/wACAP0AAgD+AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAH//wEB//8BAf//AQH//wEB//8BAf//AQD/AAH//wEB//8BAAAAAAAAAAAAAf//AQH//wEB//8CAf7/AgH+/wIB/v8CAf8AAgD/AQEA/wEAAAAAAAAAAAAB/wABAf//AQH//wIB/v8CAv7/AgL+/wIC/gACAf8BAQD/AQAAAAAAAAAAAAAAAAAAAAABAf8AAgH//wIC/v8CAv7/AgL+AAEB/wEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAABAf8AAQH//wEB//8BAf8BAQD/AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//wAAAAAAAAEA/wABAP8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wAAAP7/AQAAAAAAAQD/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//wAA/v8BAAAAAAABAP8AAAAAAAAAAAAAAAAAAAAAAAEA/wABAP8AAQD/AAAAAAD//wEB//8BAf//AQH/AAEAAAAAAAAAAAAAAAAAAQD/AAEA/wABAP8AAAAAAP/+AQL//gIC//8CAf8BAQEAAAAAAAAAAAAAAAAAAP8AAAD/AAAAAAAA/wAB//4CA//+AwP/AAIC/wECAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEA/gEC//4DA/8AAgEAAQEBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAEAAAABAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQD/AAEA/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEA/wABAP4AAQD/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQD/AAEA/v8BAP8AAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAAA/wAAAAAAAAAAAP8AAgH+/wIB/v8CAP4AAQD//wEAAAAAAAAAAAAAAP8AAAD/AAAA/wABAAABAP8CAf//AgH+/wIA/v8BAP//AAAAAAAAAAAAAAAA/wAAAP8AAAAAAAAAAAEA/wEC//4CAv/+AQD//wEA/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgD/AQQA/gEE//0BAf//AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAP8ABAD+AAQA/QABAP8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEA//4DAf7/AgH9/wEB/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AQH//gEC/v4AAf7/AAH/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAf/9AAH//gABAP8AAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQD/AAEA/wABAP8AAQD/AAAAAAAAAAABAv/+AQL//gEC//4AAAAAAAAAAAABAP8BAf//AQH//wEB//8BAAAAAQAAAAEB//8BAv/+AQL//gAAAAAAAAAAAAEA/wEB//8BAf//AQH//wEA/wABAP8AAQD/AAEC//8BAv//AAAAAAAAAAAAAQD/AQH//wEB//8BAf//Av//AAP+/gICAP8BAQEAAAEBAAAAAAAAAAAAAAAAAAABAf//AQH//wEA/wAC//4BA/7+AwL//wEBAAAAAAAAAAAAAAAAAAAAAAAAAAEA/wABAP8AAQD/AAL//gIC/v4DAf//AQAAAAAAAAAAAAAAAAAAAAAAAAAAAQD/AAEA/wABAP8AAv/+AgH//gIBAP8BAAAAAAAAAAAAAAAAAAAAAAAAAAABAP8AAQD/AAEA/wABAP4CAf/+AgAA/wEAAAAAAAAAAAAAAAAAAP8AAQD+AAIA/f8DAP0AAwD9AAMA/QADAP0AAwD9AAT//QEE//0BAAAAAAAA/wABAP4AAwH9/wMA/QADAP0AAwD9AAMA/QADAP0ABP/8AAT//QEAAAAAAAAAAAEA/wADAf3/AwD9/wIA/QACAP4AAgD+AAMA/QADAP0AAwD9AAAAAAAAAAAAAAAAAAAA/gAAAP4AAAAAAAAAAAAAAf//AgH+/wIA/gACAP4AAAAAAAAAAAD/AAAA/QABAPz/AgD9AAMA/gECAP8DAf4AAQD/AQD/AAEA/wAAAAAAAAAAAP4AAgD7/wQB+v8EAfwAAwD9AQMA/wIB/gABAP8AAAAAAAAAAAAAAAAAAAAA/f8DAPr/BQH6/wQA+wAEAP0BAwD/AQL/AAAA/wAAAAAAAAAAAAAAAAAAAAD8/wMA+v8FAPoABQD7AAQA/QEDAP8BAv8AAAH/AAAAAAAAAAD9AQP//AED//wBBP/7AQT/+wEF//sBBf/7AQX/+wEFAPwABAD8AAQA/AAEAP4AAQD+AQIA/AED//wBBP/8AQT//AEE//wBBP/8AQQA/AAEAPwABAD8AAQA/wABAP8AAQD9AQL//AEE//wBBP/8AQT//AEE//wABAD8AAQA/AAEAPwABAAAAAAAAAAAAP8BAQD9AgP//gEC//8BAf/+AQP//QADAP0AAwD9AAMA/QADAAAAAAAAAAAAAAAAAAABAP8BAv7/AgH+/wACAv/+AQP//gADAP8AAgD/AAEAAAAAAAAAAAAAAAAAAwH+/wUC/v8FAv//AwIB/wABA/8AAAL/AAABAAAAAAAAAAAAAAAAAAEA/wAFAf7/BwH+/wYC//8EAgL/AQED/wAAAv8AAAAAAAAAAAAAAAAAAAAAAQD/AAYB/v8HAf7/BgL//wQCAv8CAQP/AAAC/wAAAAAAAAAAAf/+AgH//gIC/v4CAv7+AgL+/gIC/v4CAv/+AQH//wAA/wABAP8BAQD/AQIB//8BAf//AQH+/wIA/QADAP4AAgH+AAEB/wABAP8AAQD/AAH//wEB//8BAgAAAAAA/wABAP4AAgD9AAMA/gADAP8BAQD/AAEA/wABAP8AAQD/AQEA/wEBAAAAAAAAAAAA/wABAP0BA//+AQP//wEBAP8BAQD/AAEA/wABAAAAAQD/AAEAAAAAAAAAAAD/AAH//gEC/v4CAv7/AgH//wEBAP8AAQAAAAEAAAAAAAAAAAAAAAAAAAAA//8BAP7/AgH8/wQB/P8EAf7/AgEA/wEBAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAEA/f8DAfv/BAH8/wQB/f8DAQD/AQEAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAQD9/wMB+wAEAfwABAH8AAMB//8BAQAAAAAAAAAAAAAAAAb++gIG/voCBv76Agb++gIG/voCBf77AgX++gIG//oBBgD6AAUB+v8FAPr/Bv76Agb++gIG/voCBv76Agb++gIF/vsCBf/7Agb/+gEFAPsABQH7/wUB+/8G/voCBv76Agb++gIG/voCBv76AgX++wIF//sCBf/9AwQB/AEEAfz/BAH8/wT//AIE//wCA//+BAT/BAcF//4DBAAAAgX//wIE//4DAwH+AgMB/gADAf4AAgD+AQIAAAMCAAMHAQAGBwICBAQEAwUCBAIDAgMC/wMCAf8BAQH/AAEA/wABAAABAQABAgEABAb/AAYE/gAGAvsBBQH+AwQC+gMEAgABAQEAAAAAAAAAAAEAAAABAAEBAAAEAv4ABgL9AAYB+QEFAfwCBQL4AgQC/gEBAQAAAAAAAAAAAQAAAAEAAQAAAAQC/gAGAfoABgH3AQYB9QEFAvYBBAL7AQEBAAAAAAAAAAD5/wcB+f8HAfn/BwH5/wYB+f8GAfr+BgL5/QcD+f0HA/n8CAT5/AgE+f0IBPn/BwH5/wcB+f8GAfn/BgH5/wYB+v8GAfn+BwL5/QcD+f0HBPn9CAT5/QgE+v8FAPr/BQD6AAUB+QAFAfn/BgH6/wYB+v8GAfv/BgH6/QcE+f0HBPn9BwT8AAMA/AADAPsAAwD6AQMA+wID//0DA/7+AwP//gIEAP4BBQL8/gQC/P4FA/4AAQD+AAEA/QABAPwBAv7+BQH9AAcB/QEIAP4BBgP/AAECAP8AAgH//wIBAAAAAP8AAAD/AAEA/wEA/gED//0EBf3+Awf+/gMG//4BAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf//AwL9/gYC/P8FA/3/BAX9/wICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//8EAfz/BgH8/wYC/AAFA/0AAgL/AAAAAAAAAAAABAH5/gUB+f4FAvr+BQH6/gYA+v4G//j+BgD5/gcB+f8HAfn/BwH6AAcB+/8EAfn+BAH5/gQB+f4FAfn+Bf/5/gb/+P0GAPj+BwH5/gcB+v8IAfr/CAH7/wMB+f4DAfn+AwH5/gMB+f4EAPn+BP/4/QX/+f0F//r+BwH8/wcB/P8HAf3/AgH7/wMB+/8DAfr+AwH5/gIA+v4B//r+Av/7/gT//QEFAP8ABQH+AAUB/v8BAP7/AQD9/wIB+/8CAfn+AQD6/v///gD//wEBAv4AAwL//wECAP8AAgD/AAAAAAAAAP8AAQD+AAEA/f////0A/v8BAf7+AgL//QEEAP4AAgAAAAAAAAAAAAAAAAAAAAABAP8AAAD+AP7//wD9/wIB/f4CAf78AQT//gECAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB/v8BAf3/AgH9/wIB/vwBA//+AQIAAAAAAAAAAPoBBf/6AQX/+gEF//oBBv/6AQb++gEG/voCBf37AwX9/AIF/vwCBP78AgT++gEG//oBBv/6AQb/+gEG//oBB//5AQf++QIF/fsDBf38AgX+/AIF/vsCBf76AQX/+gEG//oBBv/6AQb/+gEH//oBBv76AgX9/AME/f0DBP78AgX+/AIE/vwEBAD8BAQA+wMEAP0FAwD8BAT//QMC/v8FA/3/BQL9/wQD/v4BA//+AQP//gYCAP4GAgD+CAEAAAoA/wAH//7/B/3//wb9/gAGAf0AAwH//wEB//8BAf8ABgEAAAYBAAAHAAABB/7/AQb7/wEF+v8ABfr/AQj8/gAC//8AAAAAAAAAAAEFAQABBQEAAgUAAAIF/f8CBPv/AQT5AAID9wEBBvkAAAH//wAAAAAAAAAAAwMBAAMDAQADAwAAAgP9/wIC+/8CAPgAAgD3AQEA+QAAAf8AAAAAAAAAAAABAf//AQH//wEB//8AAAD/AAAAAP//AQEA/wACAf7/AgL9/wIC/QABAf0AAQEB//8BAf//AAD/AAAAAAD//wEA//4BAgD+AAIA/gACAP4BAQH+AAEB/gABAQH/AAAA/wAAAP8AAAD/Af//AQH//gIC//4BAv/+AQL//wEBAP8AAQD/AAAAAP8AAAD/AAAA/wAAAP4B/wABAv4AAwH+/wIC/v4CAv/+AQIA/wAAAAAAAAAAAAAAAAAAAAD/AP8A/gL+AAEC/QADAf4AAgH+/wIB//8BAQAAAAAAAAAAAAAAAAAAAAAAAAAA/wAAAf4AAgH9AAMB/QADAf//AgEAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAEB/gACAf0AAwH9AAMB/wACAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAQD+AAIA/QADAP0AAwH/AAIBAAAAAAAAAAAAAAAAAQD/AAIA/gAFAfv/BgH7/wYB+v8HAfr/BwD5/wf/+QAH//kAB/75AQf++QEBAAAAAgD+AAUC+/8GAvv+BwH6/gcB+v4IAPn+CAD5/wj/+AAI//gBCP/4AQAAAAABAP8ABAH9/wUC+/4HAfr+BwH6/ggA+f4IAPj/Cf/4AAj/+AEI//gBAAAAAAAAAAABAP8AAwD9AAH8+/8F/v4ABf78/ggA+f4I//v/B//8/wb/+wAAAAAAAAAAAAD/AAD9+wAB/fkCA//6BQQB/P//BgD9/gP//v8DAP4AAwD+AAAAAAAAAAAA//8AAP38AwL7+QUD/PoHA/4ABQL/AQH/AAAAAAAAAAABAAAAAAAAAAAAAAD+/wEA/fwFAfv6BwH8/AcC/gAGAv8BAgAAAAAAAAAAAAAAAAAAAAAAAAAAAP7/AQD8/wYA/P8HAf3/BwL+AQYC/gECAP8AAAAAAAAAAAAAAPv/BQH7/wUB+v8GAfr/BgH6/wcB+f8HAPkABwD5AAYB+v8GAfr/BwH5/wcB+/8FAfv/BgH6/wYB+v8GAfr/CAH6/wgA+QAIAPgAB//5AQn/+QAIAPkACAD8/wQB/P8EAfv/BAH6/wYB+v8IAPr/Cf/5AAj/+AEI//gBCf/4AAgA+QAHAP4AAQD+AAEA/QAB//sAAP38/wP9/v4GAPz/BQH6/wQC/P8EAfwABQD7AAUAAAAAAAAAAAD/AP///gD7/QT+/vwG/gACAvz8BQD9AAX//QEC/v8CAf4AAgAAAAAAAAAAAAAA/wAEAPv+CP77/gn+/AIH/fwDBPv/AwH+AAEAAAAAAAAAAAAAAAAAAAAAAQD/AQYA+wIJ//sDCf/9Awf+/gIE/f8BAf8AAQAAAAAAAAAAAAAAAAAAAAABAP8EBwD+CAkA/goJAP4GCP//AgP/AAEB/wAAAAAAAAAAAAAA/wABAP8AAQD/AAEA/wABAQD/AAEA/wABAf//AQH//wEB//8AAQD/AAEA/wD/AAEA/wABAP8AAQD/AAEBAP8AAgD/AAIA//8CAf//AQH//wABAP8AAQD/AP8AAQD/AAEA/wABAQD/AQEA/wACAP8AAgD+AAIB/v8BAf//AQD/AAAAAAAAAAAAAAAAAAAAAAABAf8AAgH/AAIA/gACAf4AAgH+/wEB//8BAP8AAAAAAAAAAAAAAAAAAAAAAAACAAACAv4AAgH+AAIB/gACAf7/AQH//wAAAAAAAAAAAAAAAAAAAAAAAAAAAQH/AAIC/gACAf4AAgH+AAEB/wABAP8AAAAAAAAAAAAAAAAAAAAAAAAAAAABAf8AAgH+AAIA/gACAP4AAQD/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEA/wACAP4AAgD+AAIA/gABAP8AAAAAAAAAAAAAAAAAAAAAAAD/AAH//wEB/wABAP4BAf//AQH//wIB/v8CAf7/AQH/AAAAAAAAAAAAAAAA//8BAf/+AQL+/wEB/gACAP4AAv/+AQL//gIC/v8BAf8AAAAAAAAAAAAAAAD//wAB//4BAv7+AgL9/wMB/f8DAP4AAv/+AQL//wEBAAAAAAAAAAAAAAAAAP//AAH//wEC/v4CAv3/AwH9/wMB/gACAP4BAgD/AAEAAAAAAAAAAAAAAAAAAAAAAP//AQH+/wIB/f8DAf3/AwH+/wIB/gACAf8AAQAAAAAAAAAAAAAAAAAAAAAA/wABAP4AAgD+AAIA/v8CAv7+AgL//wEBAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAEA/gABAP4AAgD+AAIB/v8CAv//AQEAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAQD/AAEA/gECAP4AAgH//wIC//8BAQAAAAAAAAAAAAAAAAAAAAAAAAAA/wAAAP8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wAA//8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAP8AAf/+AAD//wIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQD/AAP//QED/v0BAf79AwAA/wEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAP8AA//9AQP//QEC/v0CAAD/AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIA/gAC//4BA//9AQL//gEAAP8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgD+AAL//gEC//4BAv/+AQAA/wEAAAAAAAAAAAAAAAAAAAAAAAEA/wABAP8AAQD/AAAA/wABAf//AQH//wEB//8BAf8AAAAAAAAAAAAAAAAAAAD/AAEA/wABAP8AAAAAAAEA//8BAf//AQH//wEB/wAAAAAAAAAAAAAAAAAAAAAAAQD/AQEA/wEA/wAAAQAA/wEB//8BAf8AAAAAAAAAAAAAAAAAAAAAAAAAAAABAP8BAP8AAQD/AAAA/wAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEA/wABAP8AAQD/AAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQD/AAEA/wABAP8AAAD/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAP8AAQD+AAIA/gABAP8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEA/wABAP4AAgD+AAEA/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAEA/wACAP3/Av/+AAL//gEC/v4CAv3+AwL9/gMC/v4CAAAAAAAAAAAAAAAAAQD/AAIB/v8CAP4AAv/+AQL+/gED/f0CA/39AwH+/gIAAAAAAAAAAAAAAAABAP8AAgH+/wIA/v8CAP4AAv/+AAP9/QID/f0CAf//AQAAAAAAAAAAAAAAAAEA/wABAf//AQH+/wIA/wAD///+BP7+AAP//QEB//8AAAAAAAAAAAAAAAAAAAAAAAABAP8AAf//AAAA/wQAAfwGAQD9AgD//wEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAP/+AAL9AQAC/AQBAPwBAAD/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/gABAP0AAv7+AAP+AgAB/QEAAP8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+AAEA/QACAP0AA///AAH/AAAA/wAAAAAAAAAAAAAAAPv/AwH7/wMB+/4DAfz/AgH9/wIB/f8DAf3/AwD8AAQA/AAEAPwABAD8AAQA+v4DAvr+AwL6/gMC+/4CAvz+AgH9/gIB/f8DAf3/BAD8AAQA/AAEAPwABAD7/gMC+/4DAvv+AgL7/gEC/f4AAf7+AQH+/wIB/f8EAf0AAwD9AAMA/QADAPz/AgH9/wIB/f8BAv7//wQB/v8BAP7/AQD/AAP+AAQB/gACAP4AAgD/AAEA/wABAf8AAQH//wACAf/+BAX//gIFAP8DAv8ABP8AAgH/AAEA/wAAAAAAAAAAAAAAAAAAAAEA/wIEAP0DBf/9AwYA/gME//8DAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAQD/AQQA/QIF//0CBv/+AgT//gIAAP8BAAAAAAAAAAAAAAAAAAAAAAAAAAABAP4BBP/9AQX//QEF//0BBP/+AQEA/wEAAAAAAAAAAAAAAAAD//0BA//9AQT//AEEAfwABAH8/wQB/P8EAfz/BQH8/wUB+/8FAfv/BQH7/wP//QED//0BA//9AQQB/AADAfz/AwH9/wMB/f8EAvz/BQH8/wUB/P8FAfv/A//9AQP//QEDAP0BAwH9AAIB/f8CAf4AAgH+/wQC/f8EAfz+BAH9/wMB/f8CAP4BAgD+AQIA/gABAf4AAQH/AAEA/wABAf8AAwL+/wIB/v8CAP7/AQD/AAEA/wABAP8AAQD/AAAA/wD+AQEA/wABAAAB/wABAf8AAQD/AAEA/wAAAAAAAAAAAAAAAAAAAAAA/gAAAPsAAgD9AAL//gEA/wAB/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD9AAAA+wAC//wAAv/9AQH//wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wAAAPwAAAD7AAEA/AAC//0AAf//AAAAAAAAAAAAAAAAAAAA+/8EAfv/BAH7/wUB+wAEAPwABAD7AAUA+wAFAPsABQD7AAUA+wAFAPsABQD7/wUB+/8FAfv/BAH8/wQA/f8DAP3/BAH8AAUA+wAFAPsABQD7AAUA+wAFAPv/BAH7/wQB/P8DAf3/AgH+/wEB//8AAPz/BAD8/wUA/P8FAP0ABAD9AAQA/QACAf0AAgH+/wEB/v//AAD//v8C//0A//8C//7/Bv/+/wQA/gACAP8AAgD/AAEA/wABAP8AAAAA//3/AwD8/wQA/AAA/wX9/v8F/v//AgD/AAEAAAAAAAAAAAAAAAAAAAD/AAIA/P8EAPr/BAD7/wH/Af4A/wT+AAABAAAAAAAAAAAAAAAAAAAAAAAAAP8AAgD7/wMA+f8DAPoAAf/+/wD/Af8AAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wABAPv/AgD5/wIA+gAC//0AAP//AAAAAAAAAAAAAAAAAAEA/v4BAP7+AQD+/gIA/v8DAP0ABAD8AAT//AAE//wBBP/8AQT//AEE//wBAQD//gEA/v4BAf/+AgD//wIA/gADAP0ABP/8AAT//AEE//wBBP/8AQT//AEBAP/+AQD//wEBAP8BAAD/AgAAAAP//wAE//wABP/8AAT//AED//0BA//9AQAAAP8AAAD/AAAA/wEAAf8D/gMABP0DAAb9AAAG/v4ABP/9AAL//gABAP8AAAAAAAAAAAAAAAAAAAABAAX7BQAH/AYACPwFAAb9//8D//8AAQD/AAAAAAAAAAAAAAAAAAAAAAD+AAMABvsG/wb8B/8G/QX/Bf4A/wP/AAAAAAAAAAAAAAAAAAAAAAAA/wABAP0BA/8D/gX/Av0G/wP+Bf8D/gH/Af8AAAAAAAAAAAAAAAAAAAAAAAD+AAEA/QED//0BBf/9AQX//wAF/wAAAf8AAAAAAAAAAAAAAAA=","AQD/AAEA/wABAP8AAQD/AAEA/wABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAP8AAQD/AAEA/wABAP8BAgD+AQEA/wABAP8AAAAAAAAAAAAAAAAAAAAAAAEA/wABAP8AAQD/AAL//gIC//4CAgD+AQEA/wABAAAAAAAAAAAAAAAAAAAAAQD/AAEA/wAB//8CAv//BQL+/gQC//4CAQD+AQEA/wAAAAAAAAAAAAAAAAAAAP8AAAD/AAH//wIB/v8FA/7/BQP//gMCAP4BAQD/AQAAAAAAAAAAAAAAAAAAAAAAAAAAAQD+AQL//AQE//wEBgH7AwMA+wMBAPwCAAAAAAAAAAAAAAAAAAAAAAAAAAABAP0BBAD7AgcB+gMHAfoDBQD6AwEA+gMAAP8BAAAAAAAAAAAAAAAAAAAAAAEA/AAGAfkBBwH4AQcC+AIFAfgCAQD6AgAA/wAAAAAAAAAAAP0AAwD9AAMA/QAEAP0AAwD9AAMA/QADAP0AAwD+AAIA/gACAP8AAQAAAAAA/gACAP4AAgD9AAMA/AAEAPwAAwD9AAMA/QADAP0AAwD+AAIA/wABAAAAAAD+AAEA/gABAP4AAgH8AAQA/AAEAPwABAD9AAMA/QADAP8AAQAAAAAAAAAAAP8AAQD/AAEA/gACAfwBAwD8AQQA/QAEAP0AAwD9AAMA/wABAAAAAAAAAAAA/wABAP8AAQD+AAIA/AED//4BA///AQIA/wACAP//AQEAAAAAAAAAAAAAAAAAAAAA/wABAP4BAv/8AQP//wEBAAIA/gADAP4AAf8AAAAAAAAAAAAAAAAAAAAAAAAAAAAA/gEC//0BAv8AAf8AAwD9AAQA/QACAP4AAAAAAAAAAAAAAAAAAAAAAAAAAAD+AQL//gEC/wEA/wADAP0ABAD9AAIA/gAAAAAAAAAAAAAAAAAEAPz/BAH8/wQB/P8EAfz/AwH8/wMB/f8DAf3/AwD9AAIA/gABAP8AAAAAAAMA/QADAP0ABAH8/wQA/P8DAPz/AwH9/wMB/f8DAP0AAgD+AAEA/wAAAAAAAwD9AAMA/QADAPwABAD8/wQA/AAEAf3/BAD9AAQA/QACAP4AAQD/AAAAAAACAP0AAgD9AAMA/AAEAfz/BAD8/wQA/AAEAPwABAD8AAIA/gAAAAAAAAAAAAEA/gACAP4AAwD8AAUB+gAEAfv/BAD9/wMA/QADAP4AAQD/AAAAAAAAAAAAAQD/AAEA/wACAPwABAD6AAMB+wABAQAAAAAB/wEAAP8AAAAAAAAAAAAAAAAAAP8AAAD/AAEA/AACAPoAAAH8AP8BAQD/AAL/AAABAAAAAAAAAAAAAAAAAAAAAAAAAP8AAQD8AAEA+gAAAf0A/wEBAP8AAgD/AAEAAAAAAAAAAAAAAAAA/v8CAf7/AgH//wIB//8CAf//AQEA/wABAAAAAQAAAAAAAAAAAAAAAAAAAAD+AAIB/gACAf4AAgD/AAL//wABAAD/AAEA/wABAAAAAAAAAAAAAAAAAAAAAP4AAgD+AAIA/gEC//4CAv7/AQL//wABAP8AAQD/AAIAAAAAAAAAAAAAAAAA/gABAP4AAgD+AgL+/gMC/f4CAv7+AQIA/gACAP8AAgD/AAAAAAAAAAAAAAD/AAEA/wEBAP4DAv7+BAL9/QQD//4CAwD+AQIA/gECAP8AAAAAAAAAAAAAAP8AAAD/AQEA/gMB//4FA/7+BQcA/gULA/0EBgH+BAIB/wMAAAABAAAAAAAAAAAAAAAAAAD/AwEA/gYFAP4GCgH+BgwD/QYJAv4HAgH+BQAA/wIAAAAAAAAAAAAAAAAAAP8DAgD+BggB/gYLAv4HDAP9BwoC/QcCAf4GAAD/AwAAAAAAAAIA/gACAP4AAgD+AAIB/gABAf7/AQH//wEB//8BAf//AQH//wEAAAAAAAAAAgD+AAIA/gACAf4AAgD9AAEB/gABAf//AQH//wEB//8BAf//AAAAAAAAAAACAP4AAgD+AAIB/gACAP0AAQD9AgEB/wABAf//AQH//wEB//8AAAAAAAAAAAEA/wABAP8AAQD/AAAA/wH/AP8C/wAAAP8AAAAAAQAAAAAAAAAAAAAAAAAAAAD/AAAA/wAAAP8A//8BAf4AAgH9AAIB/gADAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//wEB/v8DAf0ABAD8AAQA/gACAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wAAAP7/AgH9/wMB/AAEAPwABAD9AAIAAAABAAAAAAAAAAAAAAAAAAAAAAD/AAAA/v8CAf3/AwD8AAQA/AAEAP0AAwD/AAEAAAAAAAAAAAD8AQT//AEE//wBBP/9AQMA/gABAP8AAQD//wEB//8BAf//AQEAAAEAAAAAAPwBBP/8AQT//AEE//wBA//+AAIA/wABAf//AQH//wEB//8BAQAAAAAAAAAA/AED//wBBP/8AQT//QED//0BA///AAEB//8BAf//AQH//wEBAAAAAAAAAAD9AQP//QED//4BAv8AAgH//wIC/v8AAP///wEBAP8BAQAAAAAAAAAAAAAAAP4BAv/+AQL/AAEA/wMC/f4CAv3+AwD9/wP//gEB//8BAAAAAAAAAAAAAAAA/wABAP8AAQABAf/+AwP9/gQC/P4EAPwABQD8AAIA/QAAAAAAAAAAAAAAAAAAAAAAAAAAAAEB/v4DAv3+BAH8/gUA+wAFAPsAAwD9AAEA/wAAAAAAAAAAAAAAAAAAAAAAAQH+/gMC/f4EAfz+BQD7AAUA+wADAP0AAQD/AAAAAAAAAAAABAH8/wQB/P8EAfz+BAL8/gQC/P4EAvz+AwL8/gMC/f4DAv3+AgH//wAAAAAFAfv/BQH7/wUB+/8EAfz/BAL8/gQC/P4DAv3+AwL9/gMC/f4CAf//AAAAAAUA+/8FAPv/BQD7AAQC+/8EAvz+BAL8/gQC/P4DAv3+AwL9/gEB//8AAAAABQD8AAUA/AAFAPsABAL8/wQC/P4EAvz+BAL8/wQC/f8CAf7/AQH/AAAAAAADAP4AAwD+AAMB/QAEAvz/BAL7/gQC+/4EAvz/AwH+/wEB/wAAAAAAAAAAAAIA/wACAP8AAgH+/wMB/P4EAvv9AwL7/gIB/f8CAQAAAQAAAAAAAAAAAAAAAAAAAAAAAAABAP//AgH8/gMC+/wCAvv9AQH/AAEBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEA//8CAPz9AQD7/AAB+/wAAQABAAAAAAAAAAAAAAAAAAAAAP3+AwL9/gMC/f0EAvz+BAL8/gQC/P4DAv39AwL9/QMC/f4DAv//AgEAAAAA/f4DAv3+BAL8/gQC/P4EAvz+AwL9/gMC/f4DAv3+AwL9/gMC//8BAQAAAAD9/gMC/P4EAvz+BAL8/gQC/P4DAvz+AwL9/gMC/f4DAv7+AwL//wEBAAAAAP3+AwH9/gMB/P4DAvz+AwL8/gMB/P4DAf3+AwH+/wMC//8CAf8AAQEAAAAA/v8CAf7/AgH9/wIB/P4CAfv+AgH8/gIB/wACAf8AAgH/AAEBAAAAAAAAAAD/AAAA/wAAAP7/AQD8/wEA+/8AAPwBAAD+CgEAAAMBAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wAAAP0AAAD9Af8A/QX/AP4LAAD/BQAAAAEAAAAAAAAAAAAAAAAAAAAAAAD/AAAA/gIAAP4E/wD+Cf8A/gv/AP8HAAAAAQAAAAAAAAAAAAD/AgH+/wIB/v8DAf3/AwH9/wMB/f8DAf3/AgH9/wIB/v8CAf4AAQD/AAAAAP8CAf7/AgH+/wMB/f8DAf3/AwH9/wMB/f8CAf7/AgH+/wIB/gABAP8AAAAA/wEB/v8CAf7/AgH+/wMB/f8DAf3/AgH+/wIB/v8CAf7/AQH/AAEA/wAAAAAAAQD/AAEA/wABAP//AgD+/wMB//8CAP//AgD//wIA/wABAP8AAAAAAAAAAAAAAAAAAAAAAAAAAAABAAD/AgAAAAEAAP8BAAD/AQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAEA//8BAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAP8AAQD//wEA/wABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAEA/wABAP//AQD/AAEAAAAAAAAAAAAAAAAAAAAAAP0AAwD9AAMA/AAEAP0ABAD9AAMA/QADAfwABAD8AAQA/AAEAP4AAgAAAAAA/QADAP0AAwD8AAQA/AAEAP0AAwD9AAMB/QADAPwABAD8AAQA/gACAAAAAAD9AAIA/QACAP0AAwD8AAQA/QADAP0AAwD9AAIA/QADAP0AAgD/AAEAAAAAAP4AAQD+AAEA/QACAP0AAwD9AAMA/QACAP4AAgD+AAIA/gABAP8AAQAAAAAA/wAAAP8AAQD/AAEA/gACAf7/AgH//wEB/wABAP8AAQD/AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAD//wABAP4AAQD/AAEA/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQD/AAEB//8BAf//AQH//wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAP//AQH//wEB//8BAf//AAAAAAAAAAAAAAAAAAAAAAABAP4AAQD+AAIA/gACAP4AAQD/AAEB//8BAf7/AQH+/wEB//8BAf8AAAAAAAEA/gABAP4AAgD+AAEA/gABAP8AAQD//wEB//8BAf//AQH/AAAAAAAAAAAAAQD/AAEA/wABAP8AAQD/AAEA/wABAP8AAQD//wEB//8BAf8AAAAAAAAAAAAAAP8AAQD/AAEA/wABAP8AAQD/AAEA/wAAAAD/AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAP8CAQD/AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEA/wEBAf8AAQD/AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQH/AAIB//8BAf//AQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wABAf//AgH//wEB//8BAQAAAAAAAAAAAAAAAAAAAAAB//8AAf//AAH//wEB//8BAf//AQEA/wABAP8AAgD+AAIA/gABAP8AAAAAAAH//wAB//8AAf//AQH//wEBAP8BAQD/AAEA/wACAf4AAgH+/wEA/wAAAAAAAf//AAH//wAB//8BAf//AQH//gEBAP8AAQD/AAIB/gABAP8AAAD/AAAAAAAAAP8AAAD/AAH//wAB//8BAf/+AQEA/wABAP8AAQH/AAEA/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAEA/wABAP8AAQD/AAEA/wABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEA//8AAQD/AAAA/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAEA/wABAP8AAQD/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAQD/AAEA/wABAP8AAAAAAAAAAAAAAAAAAAAAAAAAAP8AAAD+AAEA/wABAP8AAQD//wEB//8BAf/+AQL//gEB//8BAf//AQEAAAAAAAAAAP8AAQD/AAEA/wABAP//AQH//wEB//8CAf//AgH//wIB//8CAQAAAAAAAAAAAAAAAP8AAAD/AAEB//8BAf7/AgH+/wIB/v8DAP//AgD//wIAAAAAAAAAAAAAAAAAAAAAAAD/AAH//wEB/v8CAf3/BAH9/wMA/wACAP8AAgAAAAAAAAAAAAAAAAAAAAAAAf//AQH//wH+/wIB/f8EAf3/AwD/AAIA/wABAAAAAAAAAAAAAAAAAAEA/wABAP4AAQD/AAD/AQH+/wMB/gADAf8AAQD/AAEAAAAAAAAAAAAAAAAAAQD/AAIA/gABAP4AAAABAf7/AgH+AAIB/wABAAAAAQAAAAAAAAAAAAAAAAABAP8AAQD+AAEA/gAAAAEB/v8CAf4AAgH/AAEAAAAAAAAAAAABAP8AAgH+/wIB/v8CAf7/AgD+/wIA/gAC//4AA//+AgP//gIC//4CAAAAAAAA/wABAf//AgH+/wIB/v8CAP7/AgD+AAIA/gAC//8BAv/+AgL//gIAAAAAAAAAAAEB//8CAf7/AgH+/wIB/v8CAv7/AQL//gEB/wABAP8BAQD/AQAAAAAAAAAAAAAAAAAB//8AAf//AAIA/wAD//4AA//9AAL//wAAAAAAAAAAAAAAAAAAAAAAAAAA/wAAAP4AAP//AgH+/wMB/f8EAf0AAgD/AAEAAAAAAAAAAAAAAAAAAAAAAAD+/wEA/f8CAf4AAv/+AwH9/wQB/f8CAP4AAAAAAAAAAAAAAAAAAAAA/wAAAP7/AgH9/wIB/QACAP4DAv3+AwH9/wIA/gAAAAAAAAAAAAAAAAAAAAD/AAEA/v8CAf3/AwH9AAIA/gIC/v4DAf3/AgD+AAAAAAAAAAAAAAAA//8BAP3/AgH9/wMB/QADAP0AAwD9AAMA/QEC//4CAv7+AgP+/gIC/gAAAAD/AAEA/v8CAf3/AwD9AAMA/QADAP0AAwD+AAIA/gAC//4BAv7+AQL+AAAAAP8AAAD+/wEA/v8CAP0AAwD9AAMA/QADAP4AAgD+AAIA/wEC//8BAv8AAAAAAAAAAP8AAQD+AAIA/QADAP0AAwH9AAMB/gACAf4AAgD/AAEA/wABAAAAAAAAAAAAAAAAAP8AAQD+AQIB/gACAf0AAgH9AAIB/gACAP8AAQD/AAEAAAAAAAAAAAAAAAAAAQD/AAMB+/8BAQAA/wACAP0AAgH+AAIA/wABAAAAAAAAAAAAAAAAAAAAAAACAf3/BAH6/wQB/AACAQEA/gACAf4AAgAAAAAAAAAAAAAAAAAAAAAAAQD/AAMB/P8EAfv/BAH8AAEBAAD+AAIB/gACAAAAAAAAAAAAAAAAAAEA/wACAP0AAgD+AAIA/gACAP4AAgH+/wEC//0BAv/9AQL//gEC//4AAAAAAAD/AAH//wAB//8BAQD/AAEA/wABAf//AQH//wEB//8BAf//AQH//wAAAAAAAAAAAAD/AQH//wEBAP8AAQD/AAEA/wACAP8AAgH//wEB//8BAf//AAAAAAAAAAAAAAAAAf//AQEA/wEBAP8AAgD/AAP//wAD//8AAgD/AAEA/wAAAAAAAAAAAAAAAAAAAP8BAQD/AQL/AAAE/wABB/7/AAP//wACAAAAAQAAAAAAAAAAAAAAAAAAAP8AAAH8AAIB/v8DAQT+AwAF/gH/A/8AAAL/AAABAAAAAAAAAAAAAAAAAAAA/gACAPsABAD8AAQAAf8EAAL/Av8C/wAAAQAAAAAAAAAAAAAAAAAAAP8AAAD9AAIA+wAEAPwABAD9/wQAAP8C/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAQD/AAEA/wABAP8AAQD/AAEAAAAAAAAAAAAAAAAAAAAAAP8AAQD/AAEA/wACAf8AAQH/AAEB/wABAP8AAQAAAAAAAAAAAAAAAAD/AAAA/wABAP4AAgH+/wIC//8BAv8AAQH/AAEA/wABAAAAAAAAAAAAAAAAAP8AAQD/AAIB/v8CAv3/AgT//wAF//8AA/8AAAD/AAAAAAAAAAAAAAAAAAAA/wABAf4AAgH9/wID/f8BBf//AQX/AAACAAAAAAAAAAAAAAAAAAAAAAAAAAD+AQIB/AEDA/wAAwP9/wEG//8BBQAAAQIAAAAAAAAAAAAAAAAAAAAAAAABAP0BAwL7AQQC+wEEA/wAAQX/AAEEAAABAgAAAAAAAAAAAAAAAAAAAAAAAAEA/QIEAfsCBQH7AQUB/AEDA/8AAgMAAAECAAAAAAAAAAAAAAAAAQD/AAIA/gACAP4AAwD9AAMA/QADAP0AAwD9AAMA/QADAP0AAwD9AAAAAAABAP8AAgD+AAIA/QADAP0AAwD9AAQA/QAEAPwAAwD9AQIA/gACAP4AAAAAAAAAAAACAP4AAwD9AAQA/QAEAPwABAD8AAQA/AAD//4BAgD/AAIA/wAAAAAAAAAAAAEA/wADAP0ABAD9AAQA/AAEAPwABAH9AAL//gECAP8AAQD/AAAAAAAAAAAAAAD/AAEA/gACAP4AAgD9AAMB/f8EAf3/AgD+AAEA/wABAP8AAAAAAAAAAAAAAAAA/wAAAP0AAAD9AAEAAQH/AAQB/f8CAP4AAQAAAAAAAAAAAAAAAAAAAAAAAAD+AAEA/AADAP0AAwAAAQEAAwH+/wIA/v8AAAAAAAAAAAAAAAAAAAAAAAAAAP4AAgD8AAMA/QADAAABAQADAf7/AgH+/wAAAAAAAAAA/wAAAP8AAQD+AAIA/QADAP0BA//9AQP//QEE//wBBP/8AQT//AEE//wBA/8AAAAA/wABAP4AAgD9AAMA/QED//0BA//9AAT//AEE//wBBP/9AAMA/QADAAAAAAD/AAAA/gACAPwAAwD8AAP//QED//0ABAD8AAT//AEEAP0AAwD9AAMAAAAAAAAAAAD+AAIA/AAEAPwABAD8AAQA/AAEAPwBBP/9AAMA/gADAP4AAgAAAAAAAAAAAP8AAQD9AQL//QADAP0BBP/9AQUA+wEGAP0AAwD/AAIA/wABAAAAAAAAAAAAAAAAAAAA//8AAf//AAEAAP4BBQD7AAYA/QADAP8AAQAAAAAAAAAAAAAAAAAAAAAAAQD+/wIA/v8CAf4AAAEEAPwABAD+AAIAAAAAAAAAAAAAAAAAAAAAAAAAAAABAP4AAgD+AAIB/gAAAAMA/QAEAP4AAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAQH//wEBAP4AAf/+AQL//gEC//4BAAAAAAAAAAAAAAAAAAAAAAD/AAEA/wABAQD+AAEA/v8CAP4AAgD+AAIA/gAAAAAAAAAAAAAAAAABAP4AAQD/AAEA/wABAf7/AgL+/gIB/f8CAP4AAgD+AAAAAAAAAAAAAQD/AAEA/gACAP4AAgH+/wIC/v8CA/7+AgL9/gIA/gACAP4AAAAAAAAAAAAAAAAAAQH+AAIB/gACAv4AAgT+/wME/v4CAv7/AQH/AAEA/wAAAAAA/wAAAP7/AgH/AAEBAgIAAQACAQECBP8AAwT//wIC//8BAAAAAAAAAAAAAAD/AAAA/P8DAf0CBAH+AP8BAAIFAwIFAAACBP//AQIAAAAAAAAAAAAAAAAAAP7/AAD7/wQC+/8GA/v+BgP+AAYDAgQDAgIEAAABAgAAAAAAAAAAAAD9/wMB/f8DAf3+AwL9/gMB/f4DAf3/AwH9/wMB/f8DAf3/AwL+/wMC/v8DAv7/AgH+/wIB/f4CAf3+AwL9/gMC/f8DAf3/AwH9/wMB/f8DAf3/AgL+/wIC//8BAf//AQH+/wIB/v4CAv7+AwP+/gQC/f8DAf3/AwH+/wIB/v8CAf7/AgEAAAAAAAABAP//AQH//gID/v0EA/7/BQL+/wQB/v8DAf8AAgH/AAEB/wABAAAAAAAAAAAAAAAAAAD/AwH//gUB/v8GAv7/BQL+/wMB/wACAQAAAQAAAAEAAAAAAAAA/wAAAP7////9/vwABgH3AQYB+gAGAv0AAwH/AAEBAAABAAAAAAAAAAAAAAD//wAA/P7+AP7/+QEFAfYBBQH4AAUC/AACAf8AAQEAAAAAAAAAAAAAAAAAAP7/AAD8/f0B/P33AQMB9gEEAfcAAwH7AAIB/wABAQAAAAAAAAAA/wEB/v8BAf7/AgH+/wIB/gABAP8BAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAD/AQH//wEB/v8CAf7/AgH+/wIB/gAAAP8BAAAAAf4AAQH/AAEAAAAAAAAAAP8BAf//AQH//wIB/v8DAf7/AwL+/wEB/wD/AQAA/QADAf4AAwAAAAAAAAAAAAAAAP8BAP//AQD//gMB/v8DAf7/AQH//wABAQD+AAIA/wABAAAAAAAAAAAAAAAAAAAAAP8BAf/9AgH+/wEB//8BAQD/AAEAAP8AAQAAAAAAAAAAAAAAAAAAAAAAAAAA/wEBAP4BAf//AQEA/wABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAAA/wABAP8AAQD/AAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAAD/AAEA/wABAP8AAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAD/AAEA/wABAP8AAQD/AAEAAAAAAAAAAAAAAAABAP8AAv/+AQIA/gECAP8BAP8AAQD/AAEA/wACAP4AAgD/AAIAAAABAAAAAAEA/wACAP4AAgD+AQIA/wEA/wABAP8AAQD+AAL//QEDAP4BAwEAAAEBAQAAAgH//wIA/gABAP8AAQD/AQD/AAEA/wAB//4BAv/9AQMA/QEDAQEBAgID//8BAf//AQD/AAEA/wABAP8AAAAAAAAAAAD//wAB//0AA//9AQIAAAEBAQIA/wEBAP8AAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAH//gAC//8AAf8AAQEAAQH/AAEA/wAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAQD/AAH//wAB/wABAP8BAf8AAQD/AAAAAAAAAAAAAAAAAAAAAAAAAAAA/wABAP8AAf//AAH/AAEA/wEB/wABAP8AAAAAAAAAAAAAAAAEAfz/BAH8/wQB/P8EAfz/BAH8/wIB/f8AAf//AAH//wEB//8BAf//AQH//wMB/f8DAf3/AwH8/wQB/P8EAvz/AgH9/wAA//8AAf//AAH//wEB//8BAf//AQD+AAIA/v8CAf3/BAL8/wQC/P4DAf3+AAD9/wAB/v8AAv//AAH/AAEB/wAAAAAAAQD/AAEA/wAEAv3/BAH9/gX//f8D//4AAwD+AAEB//8AAf8AAAEAAAAAAAAAAAAAAQAAAAMB/wEFAP4ABv3+AAj8/wAE/v8AAQAAAAAAAAAAAAAAAAAAAP//AAD8/QAA+fr/AQP/+wID/foCCfv/AAT+AAABAAAAAAAAAAAAAAAAAAAA/f4AAPn6AAD5+/4BAP36Av77+AIE+v4AA/4AAAEAAAAAAAAAAAAAAAAAAAD8/QAA9/oAAPf6/gH5+/kC+fr5Afn6/v8AAAAAAAAAAAAAAAAAAAAAAAAAAP8BAf/+AQL//gEC//8BAf7/AgH+/gIC/v4CAv7/AQH/AAAAAAAAAAAAAAAA/wEB//4BAv/+AQL//wEB//8BAf7/AgL+/gIC/v8BAf8AAAAAAAAAAAAAAAD/AAEA/wEC//4BAv//AQH//wEB//8CAf7+AgL+/wEB/wAAAAAAAAAAAAAAAAAAAAD/AQH//gEC//8BAf8AAAAA/wEB//8CAv7/AQH/AAAAAAAAAAAAAAAAAAAAAAAAAAD/AQAAAAH/AAIA/wAAAAAA/wEB/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAP4AAgD+AAAA/wEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIA/gACAP4AAQD/AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAgD+AAIA/gABAP8BAAD/AAAAAAAAAAAAAAAAAAAAAAABAP8AAf/+AQL//gEC//8BAP8AAQH//wEB//8BAQAAAAAAAAAAAAAAAAAAAAEA/wAC//4BA//+AQP//gEA//8BAf//AQH//wEBAAAAAAAAAAAAAAAAAAAAAQD/AAL//gEC//4BAv7/AgH//wEB//8BAf//AQAAAAAAAAAAAAAAAAAAAAAAAP8AAf//AQH//gEC/v8CAf//AQH//wEB/wABAAAAAAAAAAAAAAAAAAAAAAAAAAAB//8AAf//AQH+/wIB//8BAf//AQH/AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB//8BAf//AQH//wEB//8BAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEA/wEB//8BAf//AQH//wABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQD/AAEA/wEBAP8AAf//AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAAD//wEA/wABAP8AAQD/AQH//wEB/wAAAAAAAAAAAAAAAAAAAAAAAAAA//8BAf//AQH/AAEA/wABAP8BAf8AAQH/AAAAAAAAAAAAAAAAAAAAAAAAAAD/AAAA//8AAf8AAQD/AAEA/wABAP8BAf8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAEA/wABAP8AAQAAAAAAAAEBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAEA/wABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAf8AAQH//wEAAAAC//8BAv7+AgL+/gIB//8CAAAAAAAAAAAAAAAAAAAAAAEB//8BAf/+AQEA/wEA/wAB/v8BAv7/AgH//wIAAAAAAAAAAAAAAAAAAAAAAQH//wEC//4BAgD/AQH//wH//wEC/v4CAf//AQAAAAAAAAAAAAAAAAAAAAAAAQAAAQL//wACAP8AAv//AQD/AAL//gIBAP8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQD//wIA//8DAP8AAv4BAQH+AgAA/wEAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAD+AQH//gIB/wAC/wAAAf8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wABAP4AAgD+AAIA/wEBAP8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAEA/gACAP4BAgD/AQEA/wEAAAAAAAAAAAAAAAAAAPoBBv/6AQb/+QEG//oABf/7AAT++wAE//sABQD7AAUA/AAFAPwABQD8AAUA+wEE//sBBP/6AAT++wAD//sABP/7AAQA+wAFAPsABQD8AAUA/AAEAP0ABAD9AQL//QEC//wBAv/9AAL/+wAD//v/BAD8AAQA/AAFAPwABAD9AAMA/gACAP8BAQD/AQEA/gEBAP4AAQH+AAIB/AADAPz/BAD8AAQA/AAEAP4AAgD/AAEA/wAAAP8AAAD/AAAA//8AA/8AAAL9AAEB/P8EAfwABAH8AAMB/gACAP8AAAAAAAAAAAAAAAAAAAEA//8CAP//A///AAL9/wIC/P8DAv0AAgH/AAEAAAAAAAAAAAAAAAAAAAAAAQD//wIB/v4D//7/A/7/AQP9/wED/gABAv8AAQAAAAAAAAAAAAAAAAAAAAABAP//AgH+/gP//v8E/v//Bf3//wX+AAAC/wAAAAAAAAAC/P4DAvz+AwL8/gMB/f8DAP0AAgL//gEDAP0AAwD9AAQA/QAE//0ABP/9AQL8/gMC/P4DAv3+AwH9/gIA/gABAgD/AQMA/gADAP0AAwD9AAMA/QADAP0AAv3+AwL9/gMC/f4DAf7+AgD/AAEAAAAAAgD+AAMA/gEDAP4AAgD/AAEA/wAB/v8CAf7/AgL+/gIB//4CAAAAAQAAAQACAP8AAv//AQIA/wABAAAAAAAAAAH//wEB//8BAf//AQEA/wEAAAEB/wACAAEAAf8C/wEAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAABAf3/BAH9AAQAAAAD/gEAAv8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAIA/P8EAPwABAD9AAX+AAAD/gAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAP//AwD8/wQA/AAEAPwABf4AAAT+AAAB/wAAAAAAAAAA/wABAP8AAQD/AAEA/wEBAP8BAAD/AAEA/wABAP8AAQD/AAEA/wABAP8AAQD/AAEA/wABAP8AAQD/AAEA/wABAf//AQEAAAAAAAAAAAAAAQAAAAEAAAABAP8AAQD/AAEA/wABAP8AAQD+/wEB//8BAQAAAAAAAAAAAAAAAAAAAAAAAAAA/wABAP8AAQD/AAEA/wABAf//AQH//wEBAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAEB//8BAQD/AQEA/wABAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB//4BAf//AQH/AAEBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAL//gEC//4BAv//AQH/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAP8AAv/+AQL//gEC//8BAv//AAAAAAAAAAAAAAAAAAIB/gACAf4AAQD+AAAA/wEBAP8BAgD+AAIA/gACAP4AAgD+AAIA/gACAP4AAQD/AAEA/wABAP8AAAAAAAEA/gACAf4AAgD+AAIA/gACAP4AAgD/AAIA/wABAP8AAQH/AAEBAAAAAf8AAQH9/wIB/v8CAP7/AgD+/wIA/wABAP8AAQD/AAEAAAABAAAAAQEAAAABAf8BAf/+AgH//wIB/v8CAf//AgD//wEA/wABAAAAAAAAAAAAAAAAAQAAAAEC/wABAv8BAQH/AgH//wIB//8BAf//AQD/AAAAAAAAAAAAAAAAAAAAAQD+AAP/+wAE//4ABP7/AAL9AgEA/gEA//8BAAAAAAAAAAAAAAAAAAAA/wABAP0ABP/6AAb/+gAH/v0AA/0AAAD+AQAA/wAAAAAAAAAAAAAAAAAAAAD/AAEA/AAE//oABv/5AAf++v8D/f8AAf4AAAD/AAAAAAAAAAA="],footMaps=[],rasterBank=new Map(),inkSource=new Map(),warmed=new Set();
 const FX=11,FY=8,footPairs=4,footBins=10;
 function footMap(i){
   if(!footMaps[i])footMaps[i]=Int8Array.from(atob(footMap64[i]),q=>q.charCodeAt(0));
   return footMaps[i];
 }
 // Sampled from the solid soles of the original 224 cels, not the
 // silhouette bounds (ears, wing tips and launchers must not move the shadow).
 const soleAnchors=[[[[2.0,7.0],[7.0,15.0],[1.5,6.5],[3.5,5.5],[-0.5,5.5],[4.5,5.5],[6.5,6.5]],[[1.0,13.0],[3.5,5.5],[1.5,5.5],[2.5,5.5],[-4.0,5.0],[7.5,5.5],[10.5,25.5]],[[1.5,10.5],[3.5,5.5],[3.0,5.0],[3.0,5.0],[-0.5,5.5],[3.0,5.0],[1.5,5.5]],[[4.5,14.5],[-5.0,5.0],[-2.5,5.5],[-3.5,5.5],[1.0,5.0],[-8.5,5.5],[-11.0,26.0]],[[-1.5,6.5],[-7.0,15.0],[-1.5,6.5],[-3.5,5.5],[0.5,5.5],[-4.5,5.5],[-7.5,6.5]],[[-5.5,12.0],[2.5,14.0],[1.0,5.0],[0.0,5.0],[-2.0,5.0],[-8.0,15.5],[11.5,5.5]],[[-2.0,10.0],[-3.0,5.0],[-3.0,4.0],[-0.5,4.5],[-0.5,4.5],[-0.5,8.5],[-5.0,5.0]],[[-1.0,15.0],[-6.5,3.5],[-1.0,6.0],[-4.5,5.5],[-2.5,4.5],[6.0,14.0],[-18.0,5.0]]],[[[2.5,6.5],[3.0,17.0],[3.5,5.5],[8.5,5.5],[1.0,6.0],[4.5,5.5],[9.0,7.0]],[[1.5,12.5],[7.0,6.0],[-0.5,3.5],[3.5,5.5],[-6.0,5.0],[8.5,5.5],[10.0,25.0]],[[2.5,10.5],[0.0,6.0],[2.0,5.0],[3.0,6.0],[2.0,5.0],[3.0,5.0],[2.5,5.5]],[[-4.5,15.0],[-6.5,5.5],[-5.0,5.0],[-5.5,5.5],[-0.5,4.5],[-7.0,6.0],[-12.5,26.5]],[[-2.0,6.0],[-3.0,17.0],[-3.5,5.5],[-8.5,5.5],[-1.0,6.0],[-4.5,5.5],[-8.0,7.0]],[[-3.5,13.5],[-10.5,18.5],[-3.0,5.0],[3.0,13.0],[-2.0,5.0],[-9.0,15.0],[12.0,5.0]],[[-2.5,10.0],[-4.5,4.5],[-4.0,4.0],[-2.0,4.0],[-1.5,4.5],[0.0,9.0],[-5.0,5.0]],[[4.5,14.5],[-5.0,5.0],[0.0,5.0],[-3.5,5.5],[0.5,4.5],[9.0,6.0],[-17.0,6.0]]],[[[1.5,6.5],[-15.0,4.0],[-3.5,6.5],[-13.5,4.5],[-5.0,6.0],[3.5,5.5],[7.0,7.0]],[[-1.5,13.5],[-12.5,4.5],[-6.5,5.5],[2.0,6.0],[-8.0,5.0],[7.0,6.0],[7.0,22.0]],[[2.5,10.5],[-1.5,6.5],[0.5,4.5],[0.0,7.0],[1.0,5.0],[2.0,5.0],[2.0,6.0]],[[2.5,14.5],[-5.0,5.0],[-4.0,5.0],[-9.5,5.5],[0.5,5.5],[-7.0,6.0],[-13.5,24.0]],[[-2.0,7.0],[15.0,4.0],[3.5,6.5],[13.5,4.5],[5.0,6.0],[-4.0,5.0],[-6.5,6.5]],[[-2.5,13.0],[2.5,5.5],[-0.5,4.5],[-10.5,5.5],[0.5,5.5],[-7.0,13.0],[11.0,5.0]],[[-0.5,10.5],[-5.5,4.5],[-7.5,4.5],[-5.5,4.5],[-3.0,4.0],[-1.0,8.0],[-4.5,4.5]],[[5.5,18.0],[-10.5,4.5],[-0.5,5.5],[-9.0,5.0],[-0.5,5.5],[8.0,6.0],[-15.0,5.0]]],[[[3.0,7.0],[2.5,17.5],[1.5,6.5],[6.0,6.0],[3.0,6.0],[3.5,5.5],[9.5,7.5]],[[2.0,14.0],[6.0,6.0],[2.0,6.0],[7.0,6.0],[-3.0,5.0],[9.0,6.0],[12.0,29.5]],[[2.0,11.0],[1.5,6.5],[2.5,4.5],[3.5,6.5],[3.0,5.0],[2.5,5.5],[2.5,6.5]],[[-2.5,15.0],[-5.0,6.0],[-3.0,5.0],[-5.5,5.5],[0.0,5.0],[-9.0,6.0],[-14.5,28.0]],[[-2.0,7.0],[-2.5,17.5],[-1.5,6.5],[-6.0,6.0],[-3.0,6.0],[-4.5,5.5],[-7.5,7.5]],[[-3.5,14.0],[5.0,17.0],[0.0,5.0],[-0.5,4.5],[-1.0,5.0],[-10.0,6.0],[14.0,5.0]],[[0.0,10.0],[-4.0,5.0],[-2.0,5.0],[-0.5,4.5],[-0.5,4.5],[1.0,5.0],[-3.0,5.0]],[[5.5,18.5],[-7.0,4.0],[2.0,6.0],[-3.0,6.0],[0.5,5.5],[10.0,6.0],[-19.0,5.0]]]];
 const nativeTiles=new Map();
 function nativeTile(i,img,sheet,dir,k){
   const key=(i*8+dir)*7+k,hit=nativeTiles.get(key);
   if(hit)return hit;
   const c=surface(sheet.w,sheet.h),g=c.getContext('2d'),tag=sheet.frames[dir][k];
   g.imageSmoothingEnabled=false;
   g.drawImage(img,tag[0],tag[1],sheet.w,sheet.h,0,0,sheet.w,sheet.h);
   nativeTiles.set(key,c);
   if(nativeTiles.size>72)nativeTiles.delete(nativeTiles.keys().next().value);
   return c;
 }
 function modelGround(ctx,i,a,key,scale,dt,dash){
   const [rawX,rawR]=soleAnchors[i][a.direction][key];
   const x=cl(rawX*scale,-12,12),r=cl(rawR*scale+2.4,7,16);
   const foot=a.modelGround??={x,r},k=1-Math.exp(-21*dt);
   foot.x+=(x-foot.x)*k;foot.r+=(r-foot.r)*k;
   E(ctx,0,.6,20,5.8,'rgba(27,35,56,.17)');
   if(!dash)E(ctx,foot.x,.12,foot.r,2.45,'rgba(27,35,56,.22)');
 }
 function wholeInk(i,img,sheet,dir,k){
   const key=i*56+dir*7+k,found=inkSource.get(key);if(found)return found;
   const c=surface(sheet.w,sheet.h),g=c.getContext('2d',{willReadFrequently:true}),tag=sheet.frames[dir][k];
   g.drawImage(img,tag[0],tag[1],sheet.w,sheet.h,0,0,sheet.w,sheet.h);
   const data=g.getImageData(0,0,sheet.w,sheet.h).data;inkSource.set(key,data);return data;
 }
 function footCel(i,img,sheet,dir,key,bin){
   if(!bin||bin>=footBins||key<1||key>4)return null;
   const next=key===4?1:key+1,slot=(key-1)*(footBins-1)+bin-1,uid=10000+(i*8+dir)*(4*(footBins-1))+slot;
   const hit=rasterBank.get(uid);if(hit)return hit;
   const left=bin<footBins/2,near=left?key:next,ug=bin/footBins,vg=1-ug,total=FX*FY*4;
   const src=wholeInk(i,img,sheet,dir,key),dest=wholeInk(i,img,sheet,dir,next),keep=left?src:dest;
   const c=surface(sheet.w,sheet.h),g=c.getContext('2d'),w=sheet.w,h=sheet.h;
   const data=new ImageData(new Uint8ClampedArray(keep),w,h);
   const field=footMap(i),offset=(dir*footPairs+key-1)*total,out=data.data;
   const lo=Math.max(49,Math.min(56,sheet.frames[dir][near][3]!=null?sheet.frames[dir][near][3]+6.5:50));
   for(let y=Math.floor(lo);y<h;y++){
     const k0=cl((y-46)/40,0,1)*(FY-1),row=Math.min(FY-2,k0|0),fy=k0-row,weight=ease(lo,lo+10,y);
     for(let x=0;x<w;x++){
       const k1=x/(w-1)*(FX-1),col=Math.min(FX-2,k1|0),fx=k1-col;
       const j=offset+(row*FX+col)*4,aa=(1-fx)*(1-fy),bb=fx*(1-fy),cc=(1-fx)*fy,dd=fx*fy;
       const l=j+FX*4,read=n=>field[j+n]*aa+field[j+4+n]*bb+field[l+n]*cc+field[l+4+n]*dd;
       const cx=left?read(0):read(2),cy=left?read(1):read(3),u=left?ug:vg;
       const ox=Math.max(0,Math.min(w-1,Math.round(x-cx*u*weight)));
       const oy=Math.max(0,Math.min(h-1,Math.round(y-cy*u*weight)));
       const from=(oy*w+ox)*4,p=(y*w+x)*4;
       // A single opaque contour owns each boot. No feathered duplicate legs and
       // no second resample of the ink before the engine's native drawImage.
       out[p]=keep[from];out[p+1]=keep[from+1];out[p+2]=keep[from+2];out[p+3]=keep[from+3];
     }
   }
   g.putImageData(data,0,0);
   const pose={c,data:data.data,near,slot,index:uid};rasterBank.set(uid,pose);
   if(rasterBank.size>168)rasterBank.delete(rasterBank.keys().next().value);
   return pose;
 }
 function warmFootCels(i,img,sheet,dir){
   if(reduced.matches||document.hidden)return;
   const warm=i*8+dir;if(warmed.has(warm))return;warmed.add(warm);
   let k=0;function task(){if(document.hidden)return;const unit=footBins-1,n=4*unit,a=Math.min(n,k+2);for(;k<a;k++)footCel(i,img,sheet,dir,1+Math.floor(k/unit),1+k%unit);if(k<n)idle(task);}
   idle(task);
 }
const actionMap64=["/wABAP8BAP8AAwD9/wMB/f4DAv3+AwL9/gMB/QADAf0BAwD9AAEA/wAAAAD+AAIA/QACAP4BAf7/AgH9/gIC/v4DAv3+AwH9AAMA/QEC//0AAQD/AAAAAP3/AwH9/wMB/QADAP4AAgD+AQH//wEB/v8CAf4AAgD+AAEA/gABAP8AAAAA/f8DAfz/AwH9AAMB/QACAP4AAgD/AQH//wEB/gABAP8AAQD/AAAAAAAAAAD9/wMB/f8DAf0AAwH9AAMB/gADAP8BAgAAAQD/AAEAAAAAAAAAAAAAAAAAAP4AAgH+AAIB/gADAf4ABAEBAAYBAQAEAAb//wAF//8AAQAAAAAAAAAAAAAA/gACAP4AAgD+AAMB/gAFAQUABwEF/wYAB///AAf+/gACAAAAAAAAAAAAAAD/AAEA/wABAP4AAwH+AAYBBAAIAQf/BgEH//8AB/7+AAP/AAAAAAAAAAAAAP8AAAD/AAEB//8BAf//AQH/AAEAAAEA/wACAP7/AgH9/wIB/v8BAP8AAAAA/wAAAf8AAAH//wEB//8BAf//AQAAAAD//wEB//8CAf7/AgH+/wEA/wAAAAAA/wABAP8AAQD/AAEA/wECAP4AAgD/AAH/AAH//wEC//8BAf8AAAAAAAAAAAD/AAEA/wABAP8AAQD/AAIA/gACAP4AAv//AQH/AAIA/wABAAAAAAAAAAAAAP8AAQD/AAEA//8CAP8AAwD/AAIA/wAC//8BAf8AAQAAAAAAAAAAAAAAAAAAAAABAAAAAQEA/wECAP8CAgH/AQEA/wEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAQD/AQIB/gADAf4AAgD+AAEA/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAf8AAwL+AAMC/QACAf4AAQD/AAAAAAAAAAAAAAAAAAAAAAD5/QQD+f0EA/r+AwH7AQL+/AQC+vwEAfr/BgD6AAUA/AADAP4AAQAAAAAAAPn8BQP4/AQC+f0DAfz/AgD8AQL//AECAP4CAv//AgEAAAEAAAAAAAAAAAAA+f0EAvf9BAL6/QMB/P4CAf0AAgH9AAIB/gACAf8AAgEAAAAAAAAAAAAAAAD6AwMB+gUDAf0CAQH/AP8C/wABAf8AAQH//wEBAP8BAQAAAAAAAAAAAAAAAPsFAgH7BgEB/Qn/AAEB/AEAAP0BAQD/AQD/AAEA/wABAAAAAAAAAAAAAAAA/AUBAPwFAQD/BP4AAgH7AQEA+gEBAP8BAv/+AQH//wEAAAAAAAAAAAAAAAD+AwAA/gMAAAEB/gACAPoBAQD6AQEA/gEDAP4AAgD+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAQD/AAIA+gECAPoBAQD9AQMA/gACAP4AAQAAAAAAAAAAAAAA/f8DAf3/AwH9/wMB/f8DAf3/AgH+/wIB/gADAP0AA//9AQL//wABAAAAAAD8/wQB/P8EAfz/BAH8/wQB/P8EAf3/BAH8AAQA/AAE//wBA///AAIAAAAAAPwABQD7AAQB/AAEAfz/BAH8/wQB/P8EAfwABQD8AAQA/QEDAP8AAQAAAAAA/gEEAP4BBAD9AAQB/AAFAfz/BQH8/wUB/AAFAP0BBQD+AQMA/wABAAAAAAAAAgMAAAIDAP8CAwD/AQQA/gEEAP8BBQD+AQUA/gEEAP8AAgAAAAAAAAAAAAECAQABAgEAAQIB/wECAQAAAgQA/wEFAP0BBQD/AQQA/wABAAAAAAAAAAAAAQIAAAECAAACAgAAAwL/AAABBAD9AQUA/AAGAP4ABAD/AAEAAAAAAAAAAAABAQAAAQEAAAICAAACAv8AAAEFAPsABgD8AAYA/gAEAAAAAQAAAAAAAAAAAP4AAQH+AAEB/f8DAf3/AwH+/wIB/gACAP0AA//9AQT//QEDAP4AAgAAAAAA/gABAf4AAQH9/wMC/f8DAv3/AwH9/wMB/QAEAPwABQD7AAQA/gACAAAAAAD+AQEB/QIBAf0BAgH9/wMC/f4DAv3/AwH9AAQB/AAFAPsABAD+AAIAAAAAAP4CAQD+AgIA/gICAP7/AwL9/wMC/f8DAv0ABAH9AAUB/QADAP8AAQAAAAAA/wIBAP8CAQD/AgIA/gECAv4AAwP+AAMC/gADAf4AAwH/AAIA/wABAAAAAAD/AgEA/wIBAP8BAgD/AQMD/gEDA/4AAwL+AAIB/wACAP8AAQAAAAAAAAAAAAABAQAAAQEA/wECAf8BAwP/AQMD/gECAv8AAQD/AAEAAAABAAAAAAAAAAAAAAEAAAABAAD/AQIB/wEDA/8BAwP/AQIB/wABAP8AAQAAAAEAAAAAAAAAAAD//QEC//wBAgD9AQIB/wEBAf8BAQEAAAABAAD/AQIA/gICAP4AAAAAAAAAAP78AAL+/AADAP0AAgD/AAEA/wABAQAAAAEBAP8BAgD9AQEA/gAAAAAAAAAA/v0AAv79AAIA/gABAP8AAQD/AAEBAP8AAQH//gIC//0BAf//AAAAAAAAAAD9AAEB/f8CAf7/AQD/AAABAAD/AAIA/gADAP7/BAH9/wEB//8AAAAAAAAAAPz/AgD8AAIA/AACAP4AAAH/AP8AAgD+AAQA/QAEAPwAAgD/AAAAAAAAAAAA+/4CAPv+AgD7/gIA/v8BAf8AAAECAP4BBQD9AQUA/AACAP4AAAAAAAAAAAD6/AIA+vwCAPv9AQH+/wEB//8AAgEA/wIFAP4BBQD9AAMA/wAAAAAAAAAAAPn6AQD5+gEA/PwBAf/+AQL//gECAwAAAwUAAAMFAP8BAwD/AAAAAAAAAAAAAf//AQH//wEB/v8CAP3/Av/+AQL//gEC/v0CA/79AwT+/QMD//8BAQAAAAAC//4BAv/+AQH+/gEB/v8C//4BAv/+AQL+/QID/fwEBf38AwP//gEBAAAAAAL//gEC//4BAv7+AQH+/wL//gEC//4CAv79AgP9+wME/fsCAv/+AQEAAAAAAv/+AQL//gEC/v4CAf7/AwD9AAP//QID/v0CA/78AwP+/QIC//8BAQAAAAAC//4BAv7+AQL+/gIB/f8DAf0ABP/9AgP+/QID/v0CAv/+AQEA/wAAAAAAAAH//wEB//8BAf7/AwH9/wUC/f8FAf4CA/7+AwL+/gIB//8BAQAAAAAAAAAAAf//AQH//wEB/v8DAv7/BQT+/wUC/wIC/v8DAf7/AgH//wEBAAAAAAAAAAAA/wABAP8AAQH+/wQC/v8FBP//BQIAAgL+/wMB/v8CAf8AAQAAAAAAAAAAAAEAAP8AAAD/AAAA/wAAAP8AAQD/AAEA/v8CAf7/AQH//wEC//8AAQAAAAAAAQD//wEAAP8AAQD+AAAA/wABAP8AAQD//wEB//8AAv/+AAIA/wABAAAAAAABAP//AQD//wEB//4BAP8AAAAAAAAAAAD/AAEA/wACAP8AAgD/AAEAAAAAAAEA/wACAP8AAf/+AAH//wEA/wABAP8AAf8AAQD+AAIA/wACAP8AAQAAAAAAAQD/AAEA/wAB//4BAf7+AgD+AAL//wAB/gACAf4AAwD/AAEAAAAAAAAAAAABAP8AAf//AAH+/wEA/f8C//4AAv//AQH9AAMA/gADAP8AAQAAAAAAAAAAAAAA/wAA//8BAP7/Av/9/wL//QAC//8BAf0AAwD+AAMA/wABAAAAAAAAAAAAAAAAAAAAAAAA/v8C//3/Av/9AAL+AAEB/QADAP4AAwD/AAEAAAAAAAAAAAD9/wMA/f8DAP0AAwH+AQIB/wEAAQACAAEBAQAAAQL//wIB//8AAAAAAAAAAP3/AwD9/wMA/QADAP0AAwD+AQIAAAEBAAEBAP8BAf//AQD/AAAAAAAAAAAA/f8CAP3/AgD9AAMA/QAD//4AA/8AAAL/AQEB/wIB//8BAP8AAAAAAAAAAAD9/wIA/QACAP0AAgD9AAMA/gADAP8AAv8BAQEAAgH//wEAAAAAAAAAAAAAAP4AAQD+AAEA/gABAP4AAgH+/wIB//8CAQABAQABAQAAAAAAAAAAAAAAAAAA/wABAP8AAQD/AAEA/v8CAv7/AgL+/wIB/wABAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wAAAP8AAQD//wIB/v8CAv7/AgH/AAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wABAP//AgH+/wIC/v8CAf8AAgEAAAAAAAAAAAAAAAAAAAAAAQD/AAIA/gADAP0AAwD9AAMA/QAD//0BA//9AQP//QED/v0CA/79AwP9/QMBAP8AAgD/AAMA/QADAP0AAwD9AAP//QED//0BA/79AgT9/QME/f0EA/39AwAAAAABAP8AAwD9AAMA/AAD//wAA//9AQP+/QED/f0DA/38BAT9/AQD/fwEAAAAAAEA/wACAP0AAwD8AAT//AED//wBA/79AgP9/AMD/fwEA/78BAP+/QQAAAAAAQD/AAIA/gADAPwABP77AQT++wID/vwDA/78BAL+/QQC/v0DAv/9AwAAAAAAAAAAAQD/AAMA/QAE//wABP77AgT+/AMD/vwEAv/9AwH//gIB//8BAAAAAAAAAAABAP8AAwD9AAQA/AAF//wBBP78BAP+/QQC//4CAQD/AQAAAAAAAAAAAAAAAAEA/wADAP0ABAH8AAT//AAE/vwDA/79AwL//gIAAP8BAAAAAAAAAAABAP8AAwD+AAMA/AAA/wAA//8BAQH+AAID/v4CA//9AgMA/gIDAP4CAAAAAAEA/wAE//4ABP/9AAP//wEC/gABAv4AAQP//gIEAP4CBAH+AgQB/gIAAAAAAQD/AAT//gAE/v4BBP7/AQP+AAED/v8CBP/+AgQB/gIEAf4CBAH+AgAAAAABAAAAAv//AAP//wED//8BA///AgP//wMEAP4CBAH+AAQB/gAEAf8AAAAAAAAAAAABAAAAAf//AQIA/wEC//4CA//+AwMA/gIEAf//BAH//wQB//8AAAAAAAAAAAAAAAAAAP8AAQD/AQIA/gICAP4EAwD/AwMB//8DAQD/AwEA/wAAAAAAAAAAAAAAAAAAAAABAP8AAgD+AgL//gQCAP8CAgAAAAIBAP8CAQD/AAAAAAAAAAAAAAAAAAAAAAEA/wACAP4CAv/+BAL//wECAAAAAQAAAAEAAP8AAAAA/wAAAPz/AAD/AP//AgH+/gMB/f4EAv3+BAL9/gQC/f4EAv3+BAL9/wAAAAD/AAAA/QAAAP0AAP8CAf/+AgH+/gMC/f4CAv7+AwH+/gQB/f8FAv3/AAAAAP8AAAD9AAEA/f8B//4AAP8AAf/+AQH//wEB//8CAP7/AwD9/wQB/f8AAAAA/wAAAP0AAQD9/wEA/gABAP8BAP8AAf//AAD//wIA/v8DAP3/AwD9/wAAAAAAAAAA/QABAPwAAwD9/wIB/wABAAAB//8BAP8AAgD+/wMA/f8DAP3/AAAAAAAAAAD9AAIA+wAEAfz/AwH+AAIA/gH/AP8B/wD/Af4AAwD+/wIA/v8AAAAAAAAAAP0AAwD6AAUA+wAEAf0AAgH9AP8A/QH/APwB/wABAP//AgD//wAAAAAAAAAA/QADAPoABQD7AAQA/AACAPwA/wD8Af8A/AH/AP4B//8AAP//AAAAAAABAP//AwD9AAMA/QED//0CA//9AgP//QED//0AAwD9AQAA/wEA/wAAAAAAAAEA//8CAf0AAwD9AQP//QID//0CAv/+AQH//gIA//8D//4AA//+AAAAAAAAAQD/AAEA/gACAP4BAv/+AgH//gIA//8CAP4AAwD9AAP//QED//0BAAAAAAAAAAAAAQD/AAEA/wEB//8CAP7/AgD+AAMA/gADAP0BA//9AQP//QEAAAAAAAAAAAAAAAAAAQAAAAEA/wIA/v8CAP0AAwD+AAMA/QED//0BA//9AQAAAAAAAAAA/wAAAP0AAQD9AAEAAQH+AAIA/QACAP4AAgD+AQIA/gECAP4BAAAAAAAAAAD+AAEA+/8CAPwAAQAAAP4AAgD9AAIA/gACAP4AAgD+AAIA/wAAAAAAAAAAAP3/AQD7/wIA/P8BAP8A/gACAf0AAgD+AAIA/gABAP8AAQD/AAAAAAABAf//AQL//gEC//4BAv/+AAH//gEA//8BAP8AAQD/AAEA/wABAP8AAAAAAAAB//8BAf7/AQL//gEB//8AAQD/AAD/AAEA/wABAP8AAQAAAAEAAAAAAAAAAAAAAAEB//8BAf//AQH//wD/AAAA/wABAf//AAEAAAAAAAAAAAAAAAAAAAAAAAAAAQD/AAEA/wABAP8AAP8AAQD/AAEA/wABAP8BAQAAAQAAAAEAAAAAAAAAAAAAAAAAAQD/AAEA/wAB/wABAP8AAf//AQL//wEBAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQEAAAAB/wAAAv8AAQEAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAD/AAEA/wACAP8BAAH+AQAC/wAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAQD/AAIA/gEBAf4BAAL/AAABAAAAAAAAAAAAAAAAAAAAAAACAf8ABQH9AAUA/AIDAP0EAf8ABwD9/wcA+/4HAPv+BwD7/gAAAAAAAAAAAAEAAAACAAMBAwEBAgEAAQUA/gIHAP0BBwD8AAcA+wAHAPwAAAAAAAAAAAAAAAABAQEBAwIBAQMDAf8DBQD/AwcA/wIHAP0BBwD9AQcA/AEAAAAAAAAAAAAAAAEB/wEDAv8BBAP/AAMFAQEDBwEBAwgB/wEIAP4BBwD9AQAAAAAAAAAAAAAAAAD/AQIA/gEDAv4BAgQABAMGAgMDCAIAAQcA/gEHAP4BAAAAAAAAAAAAAAAA//8CAf3+AgIA/gICAP8FAgIDBAEGAgEABQEAAAUA/wAAAAAAAAAAAP8AAQD9/wMB/P8DAf//AwH//wUCAAIEAAIBAf8DAQAAAwAAAAAAAAAAAAAA/wABAP0AAwD8AAMB//8EAf8ABQH/AQMAAAEBAAABAAAAAAAAAAAAAAEA/wAB//8BAf//AQH//gEC//4AAgD+AAIA/gACAP4AAQD/AAAAAAAAAAAAAQD/AAH//wEB//4BAf//AQL//gECAP4AAgD+AAIA/gABAP8AAAAAAAAAAAAAAAAAAf//AQH//gEB//8BAv/+AQIA/gECAP4AAgD+AAEA/wAAAAAAAAAAAAAAAAAB//8BAf/+AQH//wEC//4BAv/+AQMA/gADAP4AAQD/AAAAAAAAAAAAAAAAAAD/AAEA/gACAf8AAQL//gEC//4BAwD+AAIA/gABAP8AAAAAAAAAAAAAAAAA//8BAf39AwL//gICAv/+AQP//gEDAP4BAgD/AAAAAAAAAAAAAAAAAAAAAAD+/gIB/f0DAv7+AgMC//4BAwD+AQIA/gEBAP8AAAAAAAAAAAAAAAAAAAAAAP7+AgL9/gMC/v4CAgL//wEDAP4BAgD+AQEA/wAAAAAAAAAAAAAAAAAAAP//AQH+/gEB/v4CAf/+AQEA/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wABAP7/AgD+/wIA//8BAP//AAD//wAA//8A////AP///wD///8AAAAAAAAAAAEA/v8CAP7/AgD+/wEA//8AAP//AAD//gD///4A////AP///wAAAAAAAAAAAQD/AAIA/gABAP4AAQD/AAEA/v8AAP7/AwD+/gEA//4BAP/+AAAAAAAAAAAAAAAAAf//AAEA/wABAP4AAgH+/wIA/v8DAP7/AQD+/gEA//0AAAAAAAAAAAAAAAD//wEA/wAAAQIA/gEDAP0AAwH9AAMA/v8BAP/+AQD//QAAAAAAAAAA/wABAP4AAQD/AAEBAv/+AQMA/QEDAf0AAwH+/wEA//8BAP/+AAAAAAAAAAD/AAEA/wABAP8AAQEC//4BAwD9AQMB/QADAf4AAQAA/wEAAP///QAAAP0AAf/8AAL//AACAP0BAv/+AgH9AAMB/AEDAP0AAwD//wIA/wABAP/9AAD//QAB//0AAf/9AQL//QEC//4BAv7+AgL9/gMB/v4CAf/+AQH//gEB//4AAP/+AAH+/QEB//0BAv/+AQH//QEC//wBA/78AgP+/AIE/vwBAv78AQL+/gAA/v4AAPz9AQH+/QIC//0BAv/8AAMA+wAE//sBBP78AgT+/AED/vwBA/7+AAD+/gAA/f0CAv38AwT//QIDAPwABAH8/wQA+wAF/vwBBf78AQP+/AED/v8AAP7+AAD9/QIC/PwEBf38BAUB/QEEAv7+AgH9/gP//QAD//0AA//9AAMAAAAA//8AAP39AgP8+wQF/PwEBQD/AgMDAP4AAv/9AAD+AAL//gAC//4AAgAAAAAAAAAA/f0CA/z7BAX9/AQFAP8CAwIB/v8CAP7/AP//AAD/AAAA/wAAAQD/AgEA/wIC//wEAv7+AwH+/wMB/gADAP4BA//+AQL//wEBAP8BAQAAAAAAAgACAAL/AgIA/wMBAP4DAf//AwD+AAMA/gED//8BAv//AQEAAAEBAAAAAP8DAQH/AwIB/gQCAAACAQL+AQEC/gABAv8AAQL//wEB//8CAQAAAQEAAAAA/wMCAP8DAgD+AwIA/gMBAf0CAQH9AQEB/gEBAf//AQL//wICAAABAAAAAAD/AgEA/wIBAP8CAQD/AQAA/gABAf4AAQH+AAEB/v8CAv//AQEAAAAAAAAAAAAAAAAAAAAAAAAAAAEA/wABAP4A/v8BAf7/AQH+/wEB//8BAQAAAAAAAAAAAAAAAAAAAAAAAAAAAgD+AAMA/QD/AAAB/v8BAf//AQH/AAEBAAAAAAAAAAAAAAAAAAAAAAAA/wACAP0AAwD9AP8A/wH+/wEB//8BAf8AAQEAAAAAAAAAAAAAAAAA/wABAf//AQH//wECAP4AAgH+/wIB/v8BAf8AAgH/AAEBAAAAAAAAAAAAAAD/AAEA/gACAP4AAQH//wACAP8AAQD/AAEA/wACAQAAAAAAAAAAAAAAAAAAAP8AAf//AAH//gEB//8CAf//AgH/AAEAAQABAAEABQEAAAEAAAAAAAAAAAAA/wAB//8BAf7/AgH+/wMB/f8DAf3/BAH+/wUB/v8FAQAAAgAAAAAAAAAAAAAAAAD//wAB/v8BAv7/AgL9/wMB/f8EAf3/BQH+/wQB/wACAAAAAAAAAAAAAAAAAAD/AAH//wEC//4BAv7/AgH+/wMB/v8EAf7/AwH/AAIAAAAAAAAAAAAAAAAAAP8AAf//AAL//gEC/v8CAf7/AgH+/wMB/wADAP8AAQAAAAAAAAAAAAAAAAAA/wAB//4BAv/+AQL+AAIB/gACAf7/AgH/AAIAAAABAAAAAAAAAAAAAAEA/wADAPwAAgH//gACAP8AAQABAP8ABAL7/gQC/P4EA/7/AwP+/wAAAAAAAAD//wEB//7/AgD+/wIB//8BAgD//wEEAfv+BAL7/gMC/f8DAv3/AAAAAP8AAQD+AAIA/v8CAP7+AQL//gECAf7+AQMB/P8DAvz/AwL9/wMC/f8AAAAA/wAAAP3/AgD9/wEB/v4BAf/9AAEB/v8BAgH9AAIC/v8CAv7/AgL+/wAAAAD/AAAA/v8AAPz/AAD+/gAB//4AAQEAAAACAf8AAgH/AAEB/wABAf8AAAAAAAAAAAD/AAAA/f///wAA/////gABAgEAAAIBAAABAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/Af7/AAH+/v//AQACAgEAAQEAAAEBAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAEC/v8BAv7+AQIBAAECAQABAgAAAQEAAAAAAAAAAAAAAf7+AgH+/gIB/v4CAv7+AgL+/QIC//4BAv/+AQL//gEB//8BAQD/AAAAAAAC/f4DAv3+AwL9/gMD/v0CA/79AgL//QEC//4BAv//AQH//wEAAAAAAAAAAAP9/QMD/f0DA/39AwP+/QMD/vwCAv/9AQL//gEC//8BAf//AQAAAAAAAAAAA/39AwP9/QMD/f0DBP79AwP+/AIC/v0CAv7+AgH//wEB/wABAAAAAAAAAAAD/f0DA/39AwP9/QQE/fwDA/79AwP+/QIC/v0CAf//AQH/AAEAAAAAAAAAAAL9/gMD/f0DA/39AwT9/AME/vwCA/79AgL9/QIB/v8BAP8AAQAAAAAAAAAAAv7+AgL+/gID/v0DBP78AwT+/AID/f0CAfv9AwH9/wEA/wAAAAAAAAAAAAAB//8BAf//AQP+/QIE/vwDA/78AgP9/AIB+/0CAPz/AQD/AAAAAAAAAAAAAPwBAwD8AQMA+wAE//0BAv/+Af8A/wD/AP8AAv//AAb9AAAD/wAAAQAAAAAA/AEDAPwBA//8AQP//QEC//4BAP8AAAD//wAE/v8ACPwAAAT+AAABAAAAAAD9AQMA/QED//0BA//9AQP//wEC/gAAAv7/AAT9AAAI/AAABP8AAAAAAAAAAP0BAgD9AQIA/QED//4AA///AAL/AP8C/gAAA/4AAAf9AAAC/wAAAAAAAAAA/gEBAf4BAQH+AQEC/wACAf//AgD//wIA//8CAP8ABP8AAAEAAAAAAAAAAAD+AQEB/wEBAv8BAQL/AAED//8BAv//AQH//wEB//8BAAAAAQAAAAAAAAAAAP8AAQH/AAEC/wABAv//AQP+/gED/v8BAv//AQD/AAEAAAABAAAAAAAAAAAA/wABAf8AAQL/AAEC//8BA/7+AQP+/wEC/wABAP8AAQAAAAAAAAAAAAAAAAABAPz8AQD8/AUE+vkFBPv6BwX++wgF/fkJBfz6DQb9/QcC/wAFAQAABQAAAAEA/P0BAPz9AwL7+wMC/vwCAf78BAL9+gUB/PoKAv7+BgH/AAQAAAAEAAAAAQD8/wEA/P8BAP4AAQD//wEA//4BAP7+AwD+/wX//wAF//8AAwAAAAIAAAABAP0AAQD8AAEA/gABAP8AAQD/AAEA/v8C//0BA//+AQP//wACAAAAAQAAAAEA/QABAP0AAQH+AAEB/wABAP8AAgD9AAP//AED//0BA///AAEAAAAAAAAAAQH/AAEB/wABAv//AQL//wAB/wACAfwAA//7AgP//AIC//8AAAAAAAAAAAAAAQD/AAIA/wADAP8AAwD/AAIAAAEB/QED//sCAgD+AQEA/wAAAAAAAAAAAAABAP8AAgD/AAMA/wADAP4AAgD/AAL+AAEC/gABAv4AAQD/AAAAAAAAAAAA","/gIB//4CAf//AQD//wABAP8BAf//AQH//wEB//8BAf//AQH/AAAAAAAAAAD9AgH//QIB//0CAQD+AQEA/wEB//8BAf//AQH//wEB//8BAQAAAAAAAAAAAP0CAv/9AgL//AIC//0BAgD+AQL//wEB//8BAQD/AQEAAAEBAAAAAAAAAAAA/AED//wBA//8AQP//QEDAP0AAwD+AQH//wEBAP8BAQAAAAAAAAAAAAAAAAD8AQP//AEE//wBA//8AAMA/AADAP0AAv/+AQEA/gABAAAAAAAAAAAAAAAAAPsAAv/7AAL//AADAPsAAwD4AAEA+AAA//gBAQD4AQEAAAAAAAAAAAAAAAAA+wAC//sAAv/7AAIA+QABAPYAAAD1AP//9QABAPYBAQD/AAAAAAAAAAAAAAD7AAH/+wAB//sAAf/5AAD/9f/+//UA/v/0AAEA9wABAP4AAAAAAAAAAAAAAAAA/wAAAP8AAAD/AAAAAAAAAQD/AAIA/v8CAf3/AwL9/gMD/f8BAf8AAAAAAAD/AQAA/wEAAAABAP8AAQAAAAAAAQD//wIB/v8DAv3+AwP9/wEB/wAAAAAAAP8BAAD/AQD/AAEA/wABAP8AAf8BAf//AgH+/gIC/f8CAv4AAQH/AAAAAAAA/wEAAP8BAP//AQD/AAEA/wAB/wABAP4BAf/+AgL+/wEB/wAAAAAAAAAAAAD/AQH//wEB//8BAP8AAgD/AAEA/wAA/wABAP8AAgAAAAEAAAAAAAAAAAAA//8BAf//AQH//wIA/wACAP//AQAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAD//wEA//8BAf//AgD/AAIAAP8BAQD+AAEA/wAAAAAAAAAAAAAAAAAAAAAAAP//AQD//wEB//8CAf//AgH//gEBAP4AAQD/AAAAAAAAAAAAAAAAAAAAAAAAAAb+AAAG/gICBv4CAgX9AwME/AMEA/0DBAP9AgUD/QIDAf8BAQAAAAAAAAEBBf4BAQX+AgEG/gMBBv4DAgX+AwIE/gMBA/4DAgT+AgIB/wAAAAAAAAAAAAAC/wAAAv8A/wP/AgAEAAIBBP8DAAP/AwADAAMBA/8BAQEAAAAAAAAAAAD6+wEA9/gBAPr5AgD9+wIB/fwCAQD9AgAD/gIAAwACAAEAAAAAAAAAAAAAAPf5AQD2+QEA+PgBAPv5AQH7+QEB/voBAQP8AgAD/wEAAQAAAAAAAAAAAAAA9vkC//b5Av/3+gH///7/AP38+QIB/PoCBP3+AQP//wACAAAAAAAAAAAAAAD1+gL/9foC//j9Af//AP0AAP75AQL/+AEF//wABf/9AAIAAAAAAAAAAAAAAPX9A/71/QP+9/4B/v8A/QAC//gBAv/4AQUA/AEF//0AAwAAAAAAAAAAAAAA+vwFBPr8BQT7/AUD+/0FAvz+BAL8/gQB/P8EAfwABQD8AAQA/gACAAAAAAD6/AYE+vwGBPr8BgP7/QUD/P4EAvz+BAL8/wQB/AAFAPwABQD+AAIAAAAAAPr8BgT6/AYE+vwGBPr9BgP7/QUD/P4EAvz/BAH8AAUA/AAEAP4AAgAAAAAA+vwHA/r8BwP6/AYD+v0GA/v9BQP7/gUC/f8EAv4ABAH+AAMA/wABAAAAAAD6/AcD+vwHA/r9BwP7/QYD+/4GA/z/BQP+AAQC/gAEAf8AAgAAAAEAAAAAAPr9BwP6/QcD+v4HA/v+BgP7/gYD+/8EAv4AAwH/AAIB/wABAAAAAAAAAAAA+v0HA/r9BwP6/gcD+v4GA/v+BgP7/gUC/gADAf8AAgH/AAEAAAAAAAAAAAD5/QcD+f0HA/r9BwP6/QcD+v0GA/v+BQL+AAMB/wACAP8AAQAAAAAAAAAAAPwBBP78AQT+/AEE//wABAD8AAMA/QADAPwBBP/7AQX/+wEE//0BA/8AAAAA/AEE/vwBBP78AQT//AAEAfwABAH8AAQA/AAF//sBB//6AQX//QED/wAAAAD8AQT+/AEE/vwBA//8AAQB/P8EAvz/BAH7AAYA+wEH//oBBf/+AAIAAAAAAP0BA//9AQP//QED//3/BAL8/gQC+/4EAvz/BQD7AAb//QADAP8AAQAAAAAA/gEC//4BAv/+AAIA/f8DAfz+BAP8/QQD/P4DAf3/BAD+AAEA/wABAAAAAAD+AAEA/gABAP4AAgD+AAMB/P4EA/z9AwP9/gIB//8AAAAAAAAAAAAAAAAAAP4AAQD+AAEA/gACAP7/AwP8/QQE/P0DA/7/AQH/AAEAAAAAAAAAAAAAAAAA/gABAP4AAQD+AAIB/f8DA/z9BAT8/gMD/gABAf8AAQAAAAAAAAAAAAAAAAABAP///wH//wAC//8CAv3+AgH9AAIB/QACAf0AAgL+/wICAP8BAQAAAQEAAAECAP4BAgD+AQP//QIC//0CAv7/AQL//wIC/v8CA//+AgL//wEBAAABAQAAAAMB/gEDAP4BAwD9AQP//AEDAP0AAwH9AQP//QID//wCAQD+AQEAAAAAAAAABAH+AQMA/QEDAP0BBP/8AQQA/AEDAfwCAgD8BQD//AIBAP4AAAAAAAAAAAAEAP4ABP/+AQT//QED//0BAwD8AwEB/AX/APwG///8AwD//wAAAAAAAAAAAAX+/gAF/v4BBf7+AgP+/gMB//4EAAH9Bv4B/Qf+//4D////AAAAAAAAAAAABf7+AAX+/gEF/v4DAv3+BQD/AAX/AAAH/gH/B////wT//wAAAAAAAAAAAP8F/f8ABf3/AQT9/wQB/f8G//8ABv8AAQf/AAEH/wAABP//AAAAAAAAAAAAAAAAAQH//wEB/v8CAf7/AgH+/wIA/gACAP4AAgD/AAEB/wD/AAD/AQAA/wEA/wABAf//AgH+/wMB/v8DAf4AAwD+AAIA/gACAP8AAQH//wEAAP8BAAD/AQD/AAEB/wACAf7/AwH9/wMA/gADAP7/AgD+AAIA/wABAf//AQAA/wEAAP8BAP8AAQD/AAIB/QADAf0AAwH+AAMB/v8CAf7/AgH//wEA//8BAAD/AQAA/wEA/wABAP8AAgH9AAMB/QADAf7/AgH//wEB/v8CAf//AQD/AAEAAAABAAAAAQD/AAEB/wACAf4AAwH+AAMB//8CAf//AQD/AgAA/wEAAAAAAAAAAAAAAAAAAP8AAQH/AAIB/gADAf8AAwL//wIB/wABAP8E/wD/AgAAAAAAAAAAAAAAAAAA/wABAf8AAgH/AAMC/wADAgD/AQIAAAEAAAP/AAAD/wAAAAAAAAAAAAAAAP8AAQD/AAEA/wABAP8AAQD/AgH+/wIB/f4CAv7+AgL+/QID/v0BA/79AQP//wABAf8AAQH//wEB/wABAf8BAf//AQH+/gIC/v0BA/79AQP+/QED//0BA///AAEB/wABAf//AQH//wIB/wABAP8BAf/+AQL//gED//0BA//9AQP//QED//8AAQH/AAEB//8BAf//AgH+/wIB/gACAP4AAgD9AQP//QED//0BA//+AQL/AAAAAQAAAAEA/wAB//8CAf7/AgH+AAIB/gADAP0AAwD+AQMA/gECAP8AAQAAAAABAAAAAQD/AQH//wEC//8CAv7/AwH9AAQA/QADAP4AAgD/AAEAAAAAAAAAAAEAAAAB//8BAf//AQL//wIC/v8DAP0ABAD9AAMA/wABAAAAAAAAAAAAAAAAAQAAAAH//wEC//8BAv//AgL+AAMB/QAEAP0AAwD/AAEAAAAAAAAAAAD//wEA//8BAP7/AQAA/wAAAf//AAEA/v8B////Af//AAH//gAAAP8AAAAAAP//AQH//wEB//4BAQD+AAIB/v8BAf/+AQH//wEB//8BAf//AAAAAAAAAAAA//8BAf//AQH//wEBAP4AAQH//wEB//4BAf//AQH//wEAAAAAAAAAAAAAAAD//wEB//8BAf7/AQEA/wABAP8AAQEA/wECAP4AAQD/AAAAAAAAAAAAAAAAAP8AAQH/AAEB/gABAP8AAQAA/wABAQAAAQIA/wACAf8AAAAAAAAAAAAAAAAA/wABAP8AAQD+AAEA/gABAP4AAQEAAAABAQD/AAEB/wAAAAAAAAAAAAAAAAD/AAEA/wABAP4AAQD+AAEB/v8BAf8AAQEAAAAAAQAAAAAAAAAAAAAAAAAAAP8AAQD/AAEA/gABAP4AAQH+/wEB//8BAQAAAAEBAAAAAAAAAAAAAAAAAAAAAAAAAAH//gEC//4CAv79AgL+/QIC/v4CAv7+AgL+/gID/v4CBf7+AgX+/gIAAP8AAf/+AQL//QIC/v0CAv79AgL+/gIC/v4CA/7+AwP+/gME/f4DBP3+AwAA/wAB//4BAv/9AQL+/QIC/v4DAv7+AgL+/gMD/f4EAvz+BQP8/gUD/P4FAAD/AAH//gEC/v0BAf37AgH9/wMB/f8DAf3/AwL7/gUC+/0GA/v9BgP7/QYAAP8AAQD+AQH+/QEB/fwCAf3+AwH9/gMB/f0FAvv9BgL7/QYD+/0GAvv9BgAA/wAAAP4BAf/9AQH9/QEC/v0CAv78AwL++wgC+/0IAvv9BgL8/QYB/f0GAAD/AAAA/wAB//4BAf79AQL//QEDAPwDAv/7BwL+/AcC/v0GAf79BgD+/QYAAP8AAAD/AAH//gEC//4BAwD9AQMA/AQDAPwHAv/8BwL//QYAAP0G/wD9BgAA/wAAAP4AAQD9/wIB/P8BAQD/AAABAAEAAAEBAAABAQD/AAIB/wACAf8AAAD/AAEA/gACAP0AAgD8AAIA/gACAP4AAv//AQH/AAEC//8ABAD+AAMA/gAAAP8AAQD/AAIA/QECAPwCAgD9AQL//gEC//4BAf//AQL//wADAP4AAwD+AAAAAAAAAP8AAQD9AQIA/AICAP0BAv/+AQL//gEC//4BAgD/AAMA/wACAP8AAAAAAAAA/wABAP4BAgD9AQL//QEC//0BAv/+AgL//gECAP8BAQD/AAEA/wAAAAAAAAD/AAEA/wABAP4AAv/+AAP//QEC//0CAv/+AgEA/gEBAP8AAQD/AAAAAAAAAP8AAQD/AAEA/gACAP4AAwD9AQP//QIC//4CAgD+AQEA/wABAP8AAAAAAAAAAAABAP8AAQD+AAIA/gADAP0BAwD9AgL//gECAP4BAQD+AAEA/gAAAQAAAAEAAAABAAABAQD/AQEB/wABAf8AAQL/AAIC/gACAf4AAQD/AAEB/wAAAAAAAAAAAAEA/wABAP8AAQH/AAEC/wABAv8AAgL+AAIB/gEC//8BAv//AAAAAAAAAAD/AQAA/gEBAP8AAf//AQH//wEC/gACAf4AAgD+AQP//gED//8AAAAA/wAAAP4AAQD6/wEA/P8BAP0AAf//AQH+/wIB/gACAP4BAv//AQP+//8AAAD+AAEA+wABAPn/AQD6/wIA+/8C//0AAf7+AQH+/wIB/wED//8BA/4A/wAAAP0AAQD5AAMA+AAFAfn/BQD6/wQA/AAD//0AA///AwL/AQYAAAEF/wD/AAAA/AACAPgABQD3AAcA+AAGAPr/BgD7/wQA/QEDAAEGAv8BBgAAAQb/AP8AAQD8AAQA+AAHAPcABwD4AAcB+v8GAPv/BAD9AQQAAAUD/wEGAQABBv8AAAAAAAAAAAAAAQD/AAEA/wABAP8AAQD/AQEAAAEB/wACAv//AgH//wIB//8AAAAAAAAAAAABAAAAAQD/AAEAAAEBAP8BAAAAAQD/AAIB/wADAf//AwH//wAAAAAAAAAAAAAAAAAAAAAAAAAAAQH/AAEA/wADAP4AAwD9AAMA/gAEAP4AAAAAAAAAAAAAAAAAAAAAAAAAAAABAP8AAgD9AAMA/QAEAP0ABAD9AAQA/QAAAAAAAAAAAAAAAAABAP8AAQH/AAIA/QAEAPwABAD8AAQA/AAEAPwABAD8AAAAAAAAAAAAAQAAAAoB/gAHAfoABgD3AAYA+gAFAPsABQD8AAUA/AAFAPwAAAAAAAAAAAAEAQAACwH9AAkA9gAIAPUACAD3AAUA+QEFAPsABQD8AAUA/AAAAAAAAAAAAAcBAAAMAf0ACwD1AAkA9QAIAPYBBgD4AQUA+wAFAPwABQD8AAAAAAABAf//AQP//QED//0BA//9AAIA/gABAP8AAP8AAAAAAAAAAAAAAAAAAAAAAAEB//8BAv/+AQP//QEC//4BAQD+AQD/AAH//wEAAAAAAAAAAAAAAAAAAAAAAAEA/wEC//4BAv7+AQL//gEA//8B//8BAf//AQH/AAEAAAAAAAAAAAAAAAAAAAAAAQH//wIB/v4CAf7/AQD/AAH//wEB//8BAP8AAQAAAAAAAAAAAAAAAAAAAAAAAP8AAQD+/wIA/gAB//8BAf//AQH/AAEA/wABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAAD/AP8AAQAAAAABAP8AAQD/AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAEA/wACAAAAAQAA/wABAP8AAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAQD/AAEA/wABAAD/AAEA/wABAAAAAAAAAAAAAAAAAAAAAAECAP8BBf79AQX+/QIF/v8CBP3/AwT9/wIF/QAEBf4AAwYAAAAAAAAAAAAAAQH//wEE+/sBAv39AQP8/gID/P8CBPv/AgP7/wIG/gACBgAAAAAAAAAAAAAAAP//AAL8/AAB+/wBAfv9AQD7/gIB+v4CAvv+AgT+/wIE/wAAAAAAAAAAAAAAAP8AAP39AAD7/AEA/P4BAPv+AQD7/wIC/P8CA/4AAgP/AAAAAAAAAAAAAAAAAAAAAP8A////AP//AAAA//8BAP8AAgL/AAID/wACA/8AAAAAAAAAAAAAAAAA/wACAP3/AgH//wIBAAAEAgECAgECBAAAAgT/AAIE/wAAAAAAAAAAAP8AAAD9AAIB/P8DAf7/AwIAAAQCAQQCAQEEAAABBP8AAQT/AAAAAAAAAAAA/wABAP0AAwH8AAMB/v8EAv8BBAIBBAIBAQX/AAEF/v8BBf7/AAAAAAAAAAABAP8AAQD/AAEA/wABAP8AAQD/AAIB/v8CAv7+AwL+/gQC/v4AAAAAAAAAAAEA/wABAP8AAQD/AAEA/wACAP8AAgH+/wQC/v4EAv7+BAL9/gAAAAAAAAAAAQD/AAEA/wACAP8AAgD+AAIA/gADAP0ABQL9/wUD/f4FA/3+AAAAAAAAAAAAAP8AAQD/AQMA/gADAP0ABAD8AAQA/AAFA/3/BgP9/gYD/f4AAAAAAAAAAAAAAAEBAP8BAwD+AQQA/QAEAPwABQL8AAYD/P4GA/z+BgP8/gAAAAD/AAEA/f8CAfv+AwH/AAEBBAD+AAUB/AAGA/z/BgP8/gYD/P4GA/3+AAAAAP7/AgH7/wMB+v8EAfv/BAECAAABBQH9AAYD/f8GA/3+BgP9/gYD/f4AAAAA/f8DAfv/BAH6/wUB+v8FAf8AAgAFAf//BgL+/wYD/v8GA///BQL//wAAAAAAAP//AQD9/gH//f0AAAD+/wEB/wABAP8AAwD9AQMA/QIC//4BAf/+AAAAAAAA/wAB//3/Af/9/wEA//8AAAH/AAEB/wABAf4BAgD+AgEA/gEBAP4AAAAAAAAAAAH//wAB//8AAAAAAAAAAgD/AAEAAP8B/wH/AQAB/wD/Af8A/wAAAAAAAAAAAP8AAAD/AAEA/wEB//8CAf//AgD//wEAAP4AAAH/AAAB/wAAAAAAAAAAAAAA/wAA//4BAv/+AgH+/wIB//8BAQD/AQAB/wAAAf//AAH//wAAAAAAAAAAAP//AQD9/wIB/v8CAf7/AQH//wEBAf8AAQL//wEB//8AAf//AAAAAAAAAAAA/wABAP3/AwD9/wMB//8BAf//AQEB//8BAv//AQH//wEBAP8AAAAAAAAAAAD+AAEA/QADAP0AAwH+/wEBAP8BAQH//wEB//8BAQD/AQEA/wAA/gAAAP4AAQD+AQH//gEAAAEB/f8EAvz/BAL9//8C/f/9Av3//QL+//0B/wD/AAAA/wAA//4BAf/+AgH//wL+/wMB/P8CAvz//gL9//0C/f/9Av///QH/AP8AAP//AAD+/gEB/v4CAf7+AgH//wH+//8B/f/+Av3//QL+//0C///9Af8AAAAA/wAAAP4BAQH9/wIB/v4CAf//AAD//wH+//4B/v/+Av///gH///4B/wAAAAD/AAAA/wABAf0AAgL+/gEC//8AAAAAAP8AAAH///8B////Af///wH/AAAAAAAAAAD//wEC/v4BBf7+AgUB//8BAQH//wAAAP8AAAEAAAAAAAAAAAAAAAAAAAAAAP/+AQP/+wEG//wBBQL//wIDAf7/AgH//wAAAAAAAAAAAAAAAAAAAAAAAAAA//0BA//6AQUA/AEFAwD/AgMB/v8CAf7/AAAAAAAAAAAAAAAAAQD/AAEA/wACAAMBBAAEAQQBBAECAAUCAQAEAgAABQIAAAUBAAABAAAAAAABAP/+AQH//gICAgACAgMAAwIDAQMBAwEBAQMBAAAFAgAABQIAAAEAAAAAAAEB//4BAf/+AQMA/gEDAP4CAgD+AgEB/wECAf8AAQIBAAACAQAAAAAAAAAAAQEA/gEBAP4BAwD+AQMA/gECAP4BAQD+AAIA/wABAQAAAAEAAAAAAAAAAAAAAQD/AQEA/wEEAP4BAwD/AAH//wABAP8AAgD+AAEBAP8AAQAAAAAAAAAAAAABAAAAAQAAAQIAAAEC/wABAP//AAEA/wABAP7/AQEAAAAAAAAAAAAAAAAAAAEAAAABAAABAQAAAQH+AAEA/gAAAP///wAA/v8AAP8AAAAAAAAAAAAAAAAAAAAAAAAAAAEB/wABAP4AAgD+AAAA/v//AP//AAAA/gAAAAAAAAAAAAAAAAL//QAC//0AAv/9AAEA/gABAf8AAQH//wEB//8BAf//AQD//wEAAAAAAAAAAv/9AQP//QEC//0BAf//AQEA/wABAP8AAQD/AAEA/wABAP8AAQAAAAAAAAAC//0BAv/9AQL//gEB//8BAf//AQH//wABAP8BAQD/AQEA/wAAAAAAAAAAAAL//gEC//4BAf/+AgH//wEB//8BAf//AQH//wEB//8BAQD/AQAAAAAAAAAAAf//AAH//wEB//8BAf//AgH+/wIB/v8CAf4AAgD/AAIA/wABAAAAAAAAAAAAAAAAAP8AAAH//wEA//8CAP4AAgD+AAIA/gACAP4AAgD/AAEAAAAAAAAAAAAAAAAAAAAAAP8AAQD/AAIA/gACAP4AAgD+AAIA/gACAP8AAQAAAAAAAAAAAAAAAAAAAAAA/wABAP8AAgD+AAIA/gACAP4AAgD+AAIA/wABAAAAAAAAAAAAAAAAAAAA//8CAP//AgH+/wMB/QADAP0BA//9AgP//QID/v0CAv79AgL+/QAAAAAAAAD/AAEA/wACAf4AAwD9AAMA/QEE//0BA//9AgP+/QIC/v0CAv79AAAAAAAAAP8AAQD/AAIA/gADAP0AA//9AAP//QAD//0BA//9AQL+/QEC/v0AAAAAAAAAAAABAP8AAf//AAH//wAC////AQD+AAMA/QADAP4BAv/+AQL//gAAAAAAAAAAAAAA/wAA//8A//8AAP7/Av/+/wL/Af//AAIA/gABAP8AAQD/AAAAAAAAAAAAAP//AAD//wEA/wAA/v8CAP3/A//+/wMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf//AQH+/wD+/wMA/f8EAP7/AwAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAEB//8BAv//AP//AwD9/wQA/v8DAP//AQAAAAAAAAAAA/79AgP+/QID/v0CA/79AgT+/AIE//wBBP/8AQP//QED//0BAv/+AQAAAAAD/v0CA/79AgP+/QID/v0CBP78AgT+/AID/vwCA//9AgP//QEC//8BAAAAAAP+/QID/v0CA/79AgT+/QIE/vwCBP78AgP+/QIE/v0CA//9AgH//wEAAAAAA/77AAP++wAD/vwBBP78AgT+/AIE/vwCA/79AwP+/QMD/v4CAf//AAAAAAAD/vr+A/76/gT++v8E/vsBBP78AQT+/AID/f4DA/7+AwL//wEBAAAAAAAAAAT/+v4E//r+BP/6/wT+/AEE//wBBP/8AQP+/gMC/v8CAf8AAQAAAAAAAAAABP/6/wT/+v8E//v/BP/8AQT//AEEAP0BBP/+AgL/AAIBAAABAAAAAAAAAAAE//wBBP/8AQT//AEE//wBBAD8AQQA/AAEAP4BAQAAAgEAAAEAAAAAAAAAAP79AgH+/QIC//0CAv/+AQEA/wEBAP8C/wAABP7/AAf9/wAD/wAAAQAAAAAA/v0CAf79AgH//QEBAf4AAQL+AAEB/wEBAAAE//4ABv7/AAP/AAABAAAAAAD//wEB//8BAQD/AAED/wABA/8AAQIAAQH/AAMA/QAF//8AA/8AAAEAAAAAAAAAAQAAAAEAAAAAAQP/AAED/wABAQABAf4AAwH9AAQA/wACAAAAAAAAAAAAAAABAAAAAQAA/wABAP8AAQH+AQL//gIB/v8DAf3/AwH/AAEAAAAAAAAAAAAAAAEAAAABAf//AQH//gAC//4BAv7/AgL+/wIB//8CAf8AAQAAAAAAAAAAAAAAAQAAAAEB//8BAQD+AQL//QED/v8CAv4AAgH/AAEBAAABAAAAAAAAAAAAAAABAAAAAQH//wEB//4BAv/9AQP+/gIC/wACAP8AAQAAAAEAAAAAAAAAAAACAP/5AgD/+QIA//kDAP/6AwAA+wP/APsE/wD9BQD/AAYBAAADAAAAAwAAAAL///sC///5Av//+wP///wD/wD7A/8A/AT/AP4GAP8ABQEAAAMAAAADAAAAAv///gL///4C/wD/Av8A/gP+Af4D/gD+A///AAT//wAEAAAAAgAAAAEAAAAB//8AAf//AAL//wAC/wH/A/8B/wP+AAAD/v8ABP//AAP/AAABAAAAAQAAAAEA/wABAP8AAgH//wIBAP4D/wD/A/7//wT+//8F//8AA/8AAAEAAAAAAAAAAgH+/wIB/v8CAv7+AgL//gIBAP4D////BP///wT///8CAAAAAQAAAAAAAAACAv7/AgL+/wIC/v4CA//9AgIA/gIA//4DAP//AwD//wEAAAAAAAAAAAAAAAIC/v8CAv7/AgL+/gID//0CAgD9AQEA/gEB//8BAf//AQAAAAAAAAAAAAAA","AP7/AwH+/wQD/v8EAv8AAwQAAAIFAwEBCAUB/wkFAf8JBQD/CAUAAAgFAAD+/QEE/vwBBf77AQX//AEEAf4BAwMAAQEEAwEABgQBAAgFAQAHBQAABQMAAP78AQT9/AEF/vsBBf/8AQQA/QEEAf8AAQEAAQACAQEABAIBAAMCAAABAQAA/vwBBP38AQT+/AEF//wBBQD9AAQA//8CAAABAP8AAQD/AAEAAAAAAAAAAAD+/QED/v0BA//8AQQA/AEFAP0ABQD/AAT/AAIB/gABAP8AAAAAAAAAAAAAAP//AQL//wECAAABAgEHAQQCCAAFAAAABf4AAwH9AAIA/wAAAAAA/wAAAP8AAAAAAAAAAAAAAwEBAgsBAgILAAP/AwEF/QADAf0AAgD/AAAAAAD/AAAA/wAAAAAAAAAAAAEFAQACCwEAAgsCAP8HBAD9AQMA/QACAP8AAAAAAP8AAAD/AAADAP0AAwD9AAMB/f8CAf7/AgH+/wIB/v8DAv3+AwL9/gMC/f8BAf8AAAAAAAIA/gACAP0AAgD9AAIB/v8CAf7/AgH+/gIC/f4DAv3+AwL9/wEB/wAAAAABAv/+AQL//gEC//4AAQD+/wEB//8BAf7+AgL+/gMC/f8CAv7/AQH/AAAAAAEC//8BAv//AQH//wEB/wABAf8A/wEA//4BAv7+AgL+/wEB/wAAAAAAAAAAAQH//wEB//8CAf8AAgH/AQIB/gABAP///wEB//8BAv8AAAAAAAAAAAAAAAABAQAAAQEAAAIB/wADAf8AAwL+/wEB//8AAAH/AAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQEAAAMB/wADAv7/AgH//wEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAQAAAwH/AAMC/v8CAf4AAQAAAAAAAAAAAAAAAAAAAAAAAAD9AAb++wAG/vwBBf39AgT8/gMC+v8DAPkABf/5AQYA+AACAPwAAAAAAAAAAP0BBP78AQX+/QEF/f0CBPz9AgP8/wID+wACA/oAAQL5AAAB/QAAAAAAAAAA/QED/v0BA/79AQT9/QEE/P4BBPz/AAT8AQEE+wEABPsAAAH+AAAAAAAAAAD9AQL+/QIC/v4BAv7/AAH+/wAD/gD/BPwB/wT7Af8D/AAAAf8AAAAAAAAAAP4CAv7+AgL+/wIB/wEB/wAB/wAAAf8AAAL9Af4B/gD/AAAAAAAAAAAAAAAA/gEB/v8CAf4ABP//AgP9AQH//AEB/v4BA/39AQL+/gAAAAAAAAAAAAAAAAD/AQH+/wEB/wEC//8BAPwBAf/8AQL//QEE//0BAv/9AAEA/wAAAAAAAAAAAAAAAP8AAAD/AAD/AAH//AEB//sBAv/8AQQA/AED//0AAQD/AAAAAAAAAAAAAv/+AQP//gEE/vwBBv/7AQf/+gEHAPkBBwD5AAcB+AAHAvn/BwL5/gcC+f8C//4BAv7+AQP+/QIE/v0CBv/8Agf/+gEHAPkBBwH5AAcB+f8GAfn+BgL5/gL//gEC/v4CA/7+AgP+/QIF/v0DBv/7Agb/+gEGAPoABgH6/wYB+v8GAfr/Av//AQL//wED/v8DA/3+AwT9/gME/v4DBP/9AwQB/gIDAf3/AwH9/wMB/f8B//8BAf8AAQH+AAIA/AADAv4BAwL+AQUB/gEGAQAAAwEA/wABAf8AAQH/AAD/AAAA/wAB//4BAf79AgL//gIDAP4CBv/9AgcA/wEDAAAAAAAAAAAAAAAAAAAAAAAAAAD//wIB/f4DAf7+AwP+/gIG/v0CBv7+AQMAAAABAAAAAAAAAAAAAAAAAAAAAP7/AgH9/wMB/f8DAv3+Awb9/QMF/v4BAwAAAAEAAAAAAAAAAP//AQH//wEB//8BAf7/AgH+/wIC/f8DAf3/BAH8/wUB/P8EAP4AAgAAAAAA//8BAf//AQH//wEB/v8CAf3+AgL9/gMC/P8EAfz/BgH7/wQB/gACAAAAAAD//wEB//8BAf//AgL+/gIC/v4CAv3+AwL9/gQC/P4GAvr/BAH+AAIAAAAAAP//AQH//wEB/v4CAv7+AgP+/gID/v0CA/3+AwP9/gQC/v8DAf8AAQAAAAAA//8BAf//AQH+/gIC/f0DBP79AwP+/QID/v0BA//+AgL//wEBAAAAAAAAAAAA/wAB//8BAf7+AgP9/AME/fwDBf/9AQP//gACAP8AAQAAAAAAAAAAAAAAAAAAAAAAAAAA/v4CA/38AwX9/AMF//4BAgD/AAAA/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+/QID/fsDBf38AwX//gECAAAAAAAAAAAAAAAAAAAAAAAAAAD+/wEA/v4CAP7/AgD/AAIA/wACAP8AAQD/AAMAAQEB/wEBAAAAAQAAAAAAAP7+AQD+/wEA//8BAP//AQD//wEA/wAB//8AAv8AAQL/AQEAAAAAAAAAAAAA//8AAAD/AAAA/wEAAQABAAD/Af8AAAH/AAEB/wABAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQAA/wEBAP8BAQD/AQEA/wAAAAAAAAAAAAAAAAABAAAAAQAAAQAAAAEA/wABAAD/AQEA/wEBAP8BAAAAAAAAAAAAAAAAAAAAAAEAAAABAAABAP8BAQD9AwEA/gQBAf8AAQD/AAEA/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAEA/gIBAP0EAQD9BAEA/gEBAP8AAQD/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAf/+AgH//QQBAP0EAQD+AgEA/wABAP8AAAAAAAAAAAAAAAAAAP8AAgH/AAMB/f8DAf3/AwH+/wIB//8CAf//AQH//wEBAAABAAAAAAAAAAAA/wEDAP8BBAH9AAYB/f8EAf3/AwD+AAMB//8CAf8AAgD/AAEAAAAAAAAAAAD/AQQA/wEEAf0ACAH8/wYB/f8FAf3/BAH+AAQA/gEDAP8AAQAAAAAAAAAAAAAAAwD/AAMB+wAGAfv/BwH9/wUB/v8EAP0ABf/+AgUA/wACAAAAAAAAAAAAAAABAP8AAgH8AAQB+/8FAf3/BQH+/wMA/gEH//4BBQAAAAIAAAAAAAAAAAAAAAEA/wABAP4AAgH9/wIA/v8DAf//AgAAAAf//wAFAAAAAgAAAAAAAAAAAAAAAAAAAAAA/wABAP4AAgD/AAEA/wABAAD/BAAAAAQAAAACAAAAAAAAAAAAAAAAAAAAAAD/AAEA/wABAP8AAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAQD//wEB//8BAf//AQH+/wIB/v4CAv7+AgL+/gIC/v8BAf8AAAAAAAAAAAAAAAD/AQD//wEB//8BAf//AQH//gIC/v4CAv7+AgL+/wEB/wAAAAAAAAAAAAAAAAABAP//AQH//wEB//8BAf/+AQL//QID/v4BAv8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQD/AAEA/wABAP4BAv/9AQT//gEC/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAf//AQH/AAIA/QADAP0BA//+AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEB//8CAf7/AwH9AAUA/QEDAP8AAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQH//wIB/v8EAf0ABQD+AAMA/wABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAf//AgH+/wQB/gAFAP8AAwD/AAEAAAAAAAAAAAD/AAH//wEA//8CAf3/BQD6AAX/+QEH//gCBv75AgT++wEC/v4BAf//AAAAAP8AAf//AAH//gEB/v4DAfv/BAD6AQX/+gIE/vsCAv79AgL+/gEB//8AAAAA/wABAP4AAgD+AAL//gIB/f8DAf0BAwD8AgL+/gIB/f8BAf7/AAAAAAAAAAD/AAEA/wACAP4AAgD+AQH+AAIB/gECAP4CAf7/AwH9/wEB/gAAAAAAAAAAAP8AAQD/AAEA/wABAP8BAf8AAQD/AQH//wIB/wACAf4AAQD/AAAAAAAAAAAA/wABAP8AAQD/AAEAAAEA/wABAAAAAQAAAQD/AAEA/wABAP8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAP8AAQD/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEA/wABAP8AAAAAAAAAAAAAAAAAAAD/AAEA/wACAP4AAwD9AAP//QAD//0BA/79AQT9/QIF/PwEBfz7BAX8+wQAAP8AAQD+AAMA/QADAPwAA//9AAP//QEE/v0CBP39AwX8/AQF/PsEBfz7BAAAAAABAP4AAwD9AAMA/AAE//wABP/9AQT+/QME/f0EBPz9BQX8/AQF/PwEAAAAAAEA/wADAP0AAwD8AAT//AEE/v0BBP39AwP8/QQE/P0EBP39AwP9/QMAAAAAAQD/AAIA/gAD//0ABP/8AQT+/AEE/f0CBP3+AwP9/gMC/v4CAv//AQAAAAAAAAAAAQD/AAL//QED/v0BBP79AQT9/QID/f4CAv7/AQH/AAEAAAAAAAAAAAAAAAABAP8AAv/+AQP//QEE/v0BBP79AgP+/wIB/wABAAAAAAAAAAAAAAAAAAAAAAEA/wAC//4BA//9AQT//QED/v0CAv7/AgH/AAEAAAAAAAAAAAAA/wABAP4AAwD9AAMA/AACAf7/AQD+AAIB/gACAvz+AwL6/QMB+v0DAfv9AAD/AAEA/gADAP0ABAD6AQMA+wACAPwAAgH8AAIC/P4DAvz+BAL8/QQC/P0AAAAAAQD+AAIA/QADAPkCAwD6AQIA+wECAfwAAgH9/wMC/f4DAv3+AwL9/gAAAAAAAP8AAQD+AQH/+wICAPwCAgD9AgIA/gECAf7/AgL+/wIC/v8CAv7/AAAAAAAA/wAAAP8AAf/+AQH//gIC//4DAf/+AwIA/wMBAf8AAQH/AAEB/wAAAAAAAAAAAAAAAAAA/wABAf//AgH+/wMB/v8EAf8ABAEAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wABAf7/AgH9/wQA/gAFAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAAB/v8BAf3/AQD+/wEAAAABAAAAAAAAAAD/AAEB/wADAf4BBQIAAQUCAQECAgECAQIBAwABAQP/AAIC/v8CAf7+AgL+/v8AAQD/AAIB/P8EAf4BAwAAAQEAAQIBAAEDAAABA///AgL+/gIC/v4DAv7+/wABAP8AAQD+AAEA/AAB//4BAf8AAgD/AQP//wED//4CAv7+AgP+/gMD/v7/AAEA/wABAP4AAQD8AAAA/QEAAP4B////Af///wH//gID//8CA/7+AgP+/v8AAAD/AAEA/gABAP0AAQD9AAEA/gAAAP4AAAD+AAEAAQEAAAIC//8CAv///wABAP8AAQD/AAMA/gAFAf4ABQH+/wQC/f8DAv3+AwEAAAAAAQEAAAEBAP//AAEA/wADAP8ABgD+AAgA/v8GAv7/BQL9/gQC/f4DAf8AAAAAAAAAAAAAAP8AAQD/AAQA/gAIAP4ACAD+/wcB/v8FAv3+BAL9/gMB/v8AAAAAAAAAAAAA/gEAAP4BAAD9AgD/AQEB/wEAAv8B/wIAAP8CAf/+AgH//QIBAfwBAQH8AAAAAQAAAAAAAAAAAAACAP8AAgAAAAH/AgAB/QIBA/wCAgT7AgID+wEBAvwAAf8BAAD/AQAAAAH/AAIA/gACAP4AAv8AAQL9AQED/AECBPsBAgT8AAED/AAB/gMAAP4DAAD+A/8AAQD+AQL//gEC//4BAv3/AgP9/gMD/QADA/0AAQL9AAH9BQAA/QUAAP0F/wABAf4BAgD9AQL//AMC/vsDAv78BAL//wIB/wABAf8AAP0FAQD9BQAA/QX/AAMB/QADAPwCAgD7BAIA+wQDAvwDAQD+AgAAAAAAAAAA/gMBAP4DAAABAgAABAH+AAQA/AECAPsEAQL8AwMD/QIBAf8BAAAAAAAAAAAAAQEAAAEAAAIAAAAEAP4ABAD9/wIB/wACAv//AgP/AAEB/wAAAAAAAAAAAAAAAAABAf//AQP+/QED/vwBA//9AQL//QEC//0BA//9AQP//QAC//4AAAAAAAAAAAEB//8BA/79AQP+/QEC//0AAgD+AQL//gED//0BA//9AAEA/wAAAAAAAAAAAAH//wEC//4BAv79AQL//gABAP8AAf//AAIA/gACAP4AAQD/AAAAAAAAAAAAAAAAAQH//wIC/v4AAf//AAEA/wABAAAAAQD/AAEA/wABAAAAAAAAAAAAAAAAAAAAAP//AQH+/wAB////AQH//wEBAP8BAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAAEAAP8BAf//AQEA/wEAAQABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/gEBAP4CAQD/AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAD+AQEA/gIBAP4BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEDAP0BB//6AQf/+QME/voEBP37BQL9/Af+/P0H/f3+B/39/gAAAAAAAAAAAQL//gEE/voCBP76BAP9+wYB/fwH//z9CP38/Qj9/f4I/f3+AAAAAAAAAAAAAP//AAL9/QIC/fwEAvz8B//8/Qj9+/0I/f3/CP39/wj9/f8AAAAAAAAAAAAAAAAAAP7+AQD9/gMA/f8D/fz+B/z/AAj8/gAI/f4ACP3+/wAAAAAAAAAAAAAAAAD/AAAA/v8AAP7/AQH9AQIG/QAAB/z/AAX+/wAF/v8AAAAAAAAAAAAAAAAA//8CAf79AgL//gEC/v0EAwH+AQAD/wAAAv//AAL//wAAAAAAAAAAAAAAAAD+/wIB/f8CAf7/AQH9/gMC/QABAAAAAP8AAP8AAAD/AAAAAAAAAAAA/wABAP7/AgH9/wIB/f8CAf3/AwH9AAEA/wAA/wAAAAAAAP8A/gABAf7/AQH+/wIB/wABAP8AAQD//wEBAP8AAf8AAQH/AAEA/wABAP8AAQD+AAEB/gABAf7/AgH/AAEB/wABAP//AQH//wEB/wABAP8BAv//AQL//wEC//8AAQH/AAEB/wACAf8AAgH/AAIB//8BAf//AQD/AAIA/gEC//8BAv//AQL//wABAP8AAQD/AAIB/wICAf8BAgH+AAIB/gACAP4AAgD/AQL//wEC//8BAv8AAAAAAAAAAAABAQEAAwIBAAMCAf0BAwH9AAMA/gACAP8BAv//AQH//wEB/wAAAAAAAAAAAAEBAQECAQEAAwMB/QEDAP0AAwD+AAIA/wABAP8AAQD/AAEAAAAAAAAAAAAAAQEBAQEBAv8CAgH9AQMA/QADAP4AAgD/AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAQEC/wECAv0BAwD9AAMA/gACAP8AAQAAAAAAAAAAAAAAAAAAAP8AAQH+/gEC/v0CAv79AgL+/QIC//0BAP//Af//AAH//wEB//8BAAAAAAAA/wABAf7/AQH//gIB/v4CAf7+AgH+/gIA/v8C//4AAf//AAH//wAAAAAAAAAAAAAA/wABAf//AgH//wIB/v8DAf3+AwD9/wIA/gABAP8AAQD/AAAAAAAAAAAAAAAAAAEA/wABAP8AAgD+AAQA/f8EAfz/AgD+AAEA/wABAP8AAAAAAAAAAAAAAAAAAQAAAAEA/wAC//4BBP/8AQQA/AACAP4AAQD/AAEA/wAAAAAAAAAAAAAAAAAAAAAAAf8AAQP//wEE/vwCBP/7AgL//gEBAP8AAQD/AAAAAAAAAAAAAAAAAAAAAAAA/wABA/7/AQT+/AME/vwCAv/+AQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH/AAED/v4CBP78AwT+/AIC//4BAAAAAAAAAAD4BAEA+AQBAPcEAgD1BAX/9wMF//gDBAD5AgQA+wAEAPsABQD7AAUA/AAFAPkDAQD5AwEA9wQE//YEBv/3Agb/9wIFAPgCBAD6AAQA+wAFAPwABQD8AAUA/AEBAPsBAQD6AQQA+QEG//oABv/4AgYA+AEFAPoABAD7AQT//QEE//0BBP//AAEA/gABAPz+AwD7/QUB+/4GAPr/BgD6AAUA+gAFAPwBA//9AQP//QED//8AAAD//wEA/f0CAfv8BAT7+wUD+/0FAPwBBQD9AQT//gED//4BAv/+AQL/AAAAAP//AAD9/QIB+/oEBPv6BQP8/gT//gID//8CAv7/AQL//wEB//8BAf8AAAAAAAAAAP38AQH6+gMD+vkEA/z+A///AwL+/wMB/f8CAf4AAAAAAAAAAAAAAAAAAAAA/fwBAPr6AgD6+QP//P0D//8DAv3/AwH9/wIB/gAAAAAAAAAAAAAAAAABAP8BAgD/AQIC/gABAv7/AAL+/wEB/v0CAv79AgP//wABAAAAAAAAAAAAAAEBAAEBAQACAgL/AQIC/gABAv7/AgH+/gICAP4BAgD/AAAAAAAAAAAAAAAAAAEAAQEDAQMCAwECAQEAAQEA/wACAAAAAQACAAEAAAAAAAAAAAAAAAAAAAAAAQABAQIBAgECAQEAAAEBAf8AAAH/AgABAAMAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAABAAABAQAAAQAA/wEAAf8DAAH/AwAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAP8AAgD//wMAAP8CAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAD//wEA/wACAP8AAwAA/wIAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAP//AAD/AAIA/gADAP8AAgAAAAEAAAAAAAAAAAAAAAD/AQD//wIB/v8CAf7+AgL+/gMC/f0DA/39AgP9/gID/v8BAf8AAAAAAAAAAP8BAP//AQH//gIC/v4CAv79AgP+/QID/f0CA/7+AgL+/wEB/wAAAAAAAAAAAAAAAP8BAf/9AQP//QED//wCBP78AgP+/QID/v8BAv8AAAAAAAAAAAAAAAAAAAAA/wABAP0AAgD9AAMA/AEE//wBBP/9AQP//wEB/wAAAAAAAAAAAAAAAAAAAAD/AAEA/QACAf3/AwL8AAQA/QEE//4BA///AAEAAAAAAAAAAAAAAAAAAAAAAP8AAQH+/wIC/f4DA/3/BAD9AAQA/gADAP8AAQAAAAAAAAAAAAAAAAAAAAAA/wABAf7+AgL9/QID/f4EAf0ABAD/AAMAAAABAAAAAAAAAAAAAAAAAAAAAAD//wEB/v4CAv39AgP9/wQB/QAEAP8AAwAAAAEAAAAAAAAAAAAAAAAAAQL//gME/fwDBP37AwT9+gQB/foFA/z7BQP7/AUC+/0CAf7/AAAAAAAAAAABAf//AgP9/gMD/f0DAf38BAD9/QYB+/4GAfr9BQH7/gIB/v8AAAAAAAAAAAEA//8BAf7/AgH+/wMA/f8E//0ABgD7AAYA+v8FAfsAAgD+AAAAAAAAAAAAAAAAAAEB//8CAf7/AwD+/wX//AEGAPsBBwD6AAQA+wABAP8AAAAAAAAAAAAAAAAAAQH//wMB/v8DAf3/BP/7AAUA+wEGAPoAAwD8AAEA/wAAAAAAAAAAAAAAAAABAf8AAwL9/wQC/P8E//sABQD7AgQA+wACAP4AAAAAAAAAAAAAAAAAAAAAAAEB/wADAv3/BAL8/gT/+wID//sDAwD8AQEA/gAAAAAAAAAAAAAAAAAAAAAAAQH/AAMC/f8EAvz/BP/7AwP/+wMDAPwBAQD/AAAAAAAAAAAABP78AgT+/AIE/vwCBP78AwP9/QMD/v0DA//9AQP//QED//0BA//9AQP//QEE/fsCBP37AwT9+wME/fsDA/z8BAP+/QMD//0BA//9AQP//QED//0BA//9AQT9+wIF/fsDBP37AwT8+wQD/PwEA/39AwP//QID//0BA//9AQL//gEC//4BBP37AgT9+wME/fsDBPz7AwP9/AMD/f0DA//9AgL//gEC//8BAf//AQEA/wAD/v0CA/79AgP9/AID/fwDA/7+AgP+/QID/v0CAv//AQH//wEAAP8AAAAAAAH//gEC//4BAv79AgL+/QIC//4BAv/+AQL//gIC//8BAAD/AQAAAAAAAAAAAAD/AAEA/wAC//4BAv/+AgL//gEC//4BAv/+AQH//wEAAAAAAAAAAAAAAAAAAAAAAQD/AAH//gEC//4BAgD+AQL//gEC//4BAQD/AQAAAAAAAAAAAAAAAP8CAP7/AgH+/gIB/v4BAQD+AQEA/gECAP4AAv//AAL/AAAC/wAAAQAAAAAAAAL//gAC//4BAv/+AAEA//8AAf/+AAIA/gACAP8AAwAAAAMAAAABAAAAAAABAf7+AgL9/gIC/v4CAP////8BAP7/AwD9AAMA/gAFAP8AAwAAAAAAAAAAAAIB/v8CAf7/AwH+/wL+/gIA/gEA/v4DAfz/BAH8/wUB/wADAAAAAAAAAAAAAQH+/wEB/v8CAP4BAf3/BAD+AQL+/wQB/P8EAfz/BQH+AAMAAAAAAAAAAAAAAP8AAQD/AAH+/wIB/P8E//4BBP3/BAH8AAQB/P8EAf4AAgAAAAAAAAAAAAAAAAAAAAAAAf7/AgH8/wX//QEE/f8DAvwABAH8/wQB/gACAAAAAAAAAAAAAAAAAAAAAAAB/v8CAfwABP/+AQT9/wMC/AAEAfz/BAH+AAIAAAAAAAAAAAABAPr5AgD6+QT/+fkCAPn5AQH6+QEB+voCAPr6AgD5+gIA+vsBAf3+AQH/AAEB/PsCAfz7AwD6+wIB+vsBAfv7AQH7+gIA+foCAPn6AgD6/AEA/v8BAP8AAAL//QAC//0BAv/9AQL//QEC/fwCAv79AQD8/QIB/f4DAf7/AQD/AAEAAAAAAgD+AAIA/gADAP4AA//+AQL//QIE/v4CBP7/BAb+AAID/wABAQAAAAAAAAACAP4AAgD+/wMA/v8DAP4BA//9Agb+/gIH/v8DCP4AAQT/AAEBAAAAAAAAAAIA/wACAP7/AwH+/gQB/f8EAP4BB/7+AQj+/wEH/v8BBP8AAAEAAAAAAAAAAQD/AAEA//8DAf3+BAL8/gUA/gAG/v4AB/7/AAf/AAAE/wAAAAAAAAAAAAABAP8AAQD//gMB/f4EAvv+BQD+/wb+//8G/v//Bv8AAAT/AAAAAAAAAAAA","/fwDAf38BAH9+wMB/f0DAf7+AgH/AAEA/wAB/wABAP8AAQD/AAAAAAAAAAD9/QMB/f0DAf38AwH9/QMB/v4DAf7/AgH+AAIAAAEBAAABAP8AAAAAAAAAAP7+AgH9/gIB/f8DAf3+AwH9/gMB/f8CAf7/AgH/AAEAAAAAAAAAAAAAAAAA/v8BAP7/AgD+AAIA/f8CAf3+AwH9/gMB/f8CAf8AAQEAAAAAAAAAAAAAAAD/AAEA/wABAP4AAQD8/wIB+/4DAfv+AwH8/wIB//8BAQAAAAEAAAAAAAAAAP8AAAD/AAAA/gAAAPz/AQD5/gIB+/4CAf3/AQH//wABAf8AAQAAAAAAAAAAAAAAAAAAAAD/AAAA/f8AAP3+AQD+/wEBAf8BAQD/AAEC/wABAQAAAAAAAAAAAAAAAAAAAAAAAAAA/wAAA/4BAAT+AAAE/wABBP//AQL/AAAB/wAAAAAAAP8AAQD/AAEA/wABAP8AAgD+AQL//wIB/f8DAv3+AwL9/gMD/f8BAf4AAAAA/wABAP8AAQD/AAEA/wACAP4AAgD+AQH//gIC/f4DAv3+AwP+/wEB/wAAAAD/AAEA/wABAP//AQH+/wEB/f4CAv7/AgH9AQL+/QID/v4CAv7/AQH/AAAAAP8AAQD/AAEA//8BAf3+AQP9/AIC/f0CAf0AAwD9AQP//gEC/wAAAAAAAAAAAAAAAP8AAAD//wAB/P0BAvv7AQL8/AEB/f8DAP0AAwD/AAEAAAAAAAAAAAAAAAAAAAAAAP//AAD9/gAA+vsAAP39AAD//wIA/wACAP8AAQAAAAAAAAAAAAAAAAAAAAAAAAAAAP/////9/v///v7/AP8AAQD/AAEA/wABAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAD//wAA//8AAP8A/wABAP8AAQAAAAEAAAAAAAAAAAAB/v8AAf4AAAH+AQAA/wH/AP8C/gABAvsBAQH6AQEB+gAAAf4AAAD/AAAAAAABAf8AAAL/AAAC/wAAAv8AAQP+AAEE/gEBAv8BAQL+AAAB/wAAAAAAAAAA/wIC//8CAv8AAQL/AAEC/wABA/4BAgP+AQEC/wEBAv8AAAEAAAAAAAAAAAD/AgL//wIC/wEBAP8BAf7/AQEA/wIBAf8DAAIAAgACAAEAAAAAAAAAAAAAAAABAf8AAQH/AgD9/wIA+QACAfz/AwD+AAQA/gAE/wAAAgAAAAAAAAAAAAAAAAABAAAAAQABAPsAA//3AAP/9wEF//sBB//8AQb//QADAP8AAAAAAAAAAAAAAAEAAAABAAIA+wAD//cBA//3AQX/+gEHAPwABwD8AAMA/wAAAAAAAAAAAAAAAQAAAAEAAgD7AAP/9wEE//cBBQD6AQcA/AAHAP0ABAD/AAAAAAAAAAAA/f0DA/39AwP9/QMD/f0DA/7+AgL+/gIC//8CAf4AAgD+AAIA/wABAAAAAAD9/QMD/f0EA/38BAT9/AME/v0CA/7+AgL+/wIB/gACAP4AAgD/AAEAAAAAAP39AwP9/QQE/PwEBP38AwX+/AME/v4DA/3+AwL+/wMB/gACAP8AAQAAAAAA/f0DA/39AwP8/AMF/fsDBf77AwX9/AMD/f0EA/3+BAL+AAIBAAABAAAAAAD+/gIC/v4CAv39AgP9/AQE/vsEBP38BAP9/QQD/P0EAv7/AgEAAAAAAAAAAP//AQH//wEB/v4CAv39AwP9/QQD/P4FAvz+BAL8/gQB/v8CAQAAAAAAAAAAAAAAAAAAAAD//wEB/f4DAv3+BQL8/wUB/P8EAf3/BAH/AAIBAAAAAAAAAAAAAAAAAAAAAP//AQD9/wMB/AAFAfwABQH8AAQB/QAEAf8AAgEAAAAAAAAAAPsBBf/7AQX/+wEE//wBBAD8AAQA/P8EAPwABQD7AAYA+wAFAP4AAgAAAAAA+wEF//sBBf/7AQX//AEEAPv/BQH7/wUB+/8FAPsABgD6AAUA/QACAAAAAAD7AQUA+wEFAPsBBQD7AAUB+/8FAvv/BQH7/wUB+wAHAPsABQD+AAIAAAAAAPwBBQH7AAUB+wAFAfv/BQL7/gUC+/4FA/v+BQP7/wYB/P8DAf8AAgAAAAAA/AAEAfwABQH7/wUC+v4GA/v+BgP7/QUD+/0EAv3/BAL+AAIB/wABAAAAAAD+AAMB/QADAfz/BQL6/gYD+/0GBPv9AwL+/wIB//8CAf8AAQEAAAAAAAAAAP8AAQD/AAEA/v8EAvv+BQP8/QUD/f4DAv8AAgH/AAEBAAABAAAAAAAAAAAA/wABAP8AAQD+/wQC/v4EAv7/BAL+AAMB/wACAf8AAQEAAAEAAAAAAAAAAAD+AgL+/gIC/v8CAf3/AwH9AAMA/QEC//8CAf//AQH//wEBAP8AAAAAAAAAAP4BA/7+AgP+/wIB/f8DAf0AAwD9AQL//gIB//8CAf//AgH//wEAAAAAAAAA/wEC//8BAv//AgH+/wMB/f8DAf0BAQD+AgH//wIB//8CAf//AQAAAAAAAAAAAQAAAwIAAAMDAf8AAwH+AAIA/gEB//8CAP7/BQH9/wMB/v8BAAAAAAAAAAECAAEFBAABBQT/AAICAAACAv//AwH//wQA/AAHAPv/BAD9/wEA/wAAAAAAAwYAAAUFAAAGBf4BBQH9AQQB/QEFAfwABwD6AAgA+gAFAPsAAQD+AAAAAAADBgAABAYAAAUE/gEGAvwBBQD8AQUB+wAHAPoACAD5AAUA+gACAP4AAAAAAAMGAAADBgAABQT9AQYC/AEGAfwBBwH7AAcA+gAHAPkABQD6AAIA/QAAAAAAAP8AAQD/AAEA/QEDAP4AAgH+/wIB//8BAf//AQH//wEC//8BAf//AQAAAAAA/wABAP8AAf/9AQMA/QEDAf7/AgH//wEB//8BAf7/AgH+/wIB/wABAAAAAAAAAAAA/wABAP4BAwD9AAMB//8CAf//AgH//wIB/gACAf4AAgD/AAEAAAAAAAAAAAD/AAEA/gACAP4AAwH/AAIB/wECAf4CAwH/AgMA/wABAAAAAQAAAAAAAAAAAAAAAQD/AAIB/gADAf8AAgH/AgIB/wMCAP8CAgD/AQEAAAAAAAAAAAAAAAAAAAAAAAAAAQH//wEC//4BAf8CAf//BAEA/wIBAAABAQAAAAAAAAAAAAAAAAAAAAAAAAABAf//AQP//QEB/wEB/f8DAf//AwEAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAABAP8BAgD9AQEAAAD9/wMA/v8DAAAAAQAAAAAAAAAAAAAAAAAAAAAA/wABAAAAAAAAAQD+AAIA/v8CAf7+AgL+/gID/v8BAv8AAAAAAAAAAAAAAAD/AAEA/wABAAABAP8AAgD+/wIB/v4CAv79AQP//wEC/wAAAAAAAAAAAAAAAP//AQH//wEBAAAAAQABAP//AQH//QED//0BA///AQH/AAAAAAAAAAAAAAAA//8BAf/+AAEA/gEC//8BAf8AAgD9AQT//gEC//8AAQAAAAAAAAAAAAAAAAD//wEB//4BAv/+AQL//gIC/v8EAPwABAD+AAIAAAABAAAAAAAAAAAAAAAAAP8AAQD//wEB/v8CAf7/AwD8AAUA/AAEAP4AAgAAAAAAAAAAAAAAAAAAAAAA/wABAP8AAQH+AAIA/QAEAPwABQD8AAQA/wABAAAAAAAAAAAAAAAAAAAAAAAAAAEA/wEBAP4CAgD9AQQA/AAFAP0ABAD/AAEAAAAAAAAAAAD+AAIB/gACAf7/AgD//wH///8B/wD///wB/v78Af7+/gL//v8BAP8AAAAAAP4AAgD+AAIA/gAC////Af///wH/AP8A/AD//v0B//7+AQD+/wAA/wAAAAAA/wEC//8BAv//AgL//wAC////Af8AAAD+AQD+/gEB/v8BAP//AAAAAAAAAAD/AgL//wIC//8CAv//AQEA//8BAQD/AQEB//8BAQH/AAAA/wAAAAAAAAAAAAABAQAAAQEAAAEBAAAAAQL//gEDAP4AAgD/AAIAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAP4BA//9AQQA/QECAf8AAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEA/gED//0BAwD+AAEB/wABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAf/9AQP//QEDAP8AAQAAAAAAAAAAAAAAAAAAAAAAAAAAAQD/AAEA/gADAf3/AwH9/wMB/f8DAP3/AgD+AAMA/gAF/vwBBf77AQX++wEBAP8AAQD/AAMB/f8DAf3/AwH9/wMA/QADAP4AA//+AQX9/QIF/fwCBf38AgAA/wABAP8AAwH9/wMB/f8DAP0AAwD9AAP//gED/v4CBP3+AgX9/gIF/f4CAAAAAAEA/wACAP0AAwD9AAMA/QADAP4BAv/+AgL+/gID/v8BA/7/AQP+/wEAAAAAAAD/AAEA/gADAP0AAwD9AAMA/gED//4CAgD/AQIA/wAC/wAAAf8AAAAAAAAAAAAAAQD+AAIA/QADAP0AAwD9AAMB/gECAQH/AQEA/wEAAAABAAAAAAAAAAAAAAABAP8AAgD9AAMA/QAEAf0AAwH9AAIBA/4BAQD/AQAAAAAAAAAAAAAAAAAAAAEA/wACAP0AAwD9AAQB/QADAf0AAwEB/gEBAf8AAAAAAAAAAAAA/wABAP4BA//7AgP/+wIC//0CAv/9AgP//gIE//0BBQD8AAQA+/8EAPwAAAAAAAH//gEE/vsCBP77AwT+/AIE/vwCA//9AgQA/QEFAfsABQH7/wUB+/8AAAAAAf/+AQX9/AIE/vsDBP77AwT+/QMD/v4DBP/+AgQB/AAEAfsABAH7/wAAAAABAP8BAv/9AgP++wMD/vwEAv7+BAL9/gMD//4EAwH9AgMB/QEDAf0AAAAAAAAAAAAB//8BAf/+AwH//wMC/f4EAv3+BAL+/gUCAP4EAgD+AQEA/gAAAAAAAAAAAAAAAAD/AAAB/wAAAQH//wQC/f4FAv7+BQEA/gMBAP8BAAAAAAAAAAAAAAAAAAAAAP8AAQD/AAEAAQD/BAL+/gYC//4GAQD/AwAAAAAAAAAAAAAAAAAAAAAAAAAA/wABAP8AAAABAP8DAgD+BQIA/gUBAP8CAAAAAAAAAAAAAAEAAAABAP8BAQABAAAAAQAAAAEB/wABAf//AQL//wEB//8BAP8AAQAAAAAAAQD/AAEA/gABAP4AAQD/AAAAAAH//wEB/v8BAf7+AQD+/gH//f0B//7+/wABAP8AAQD9/wEA/P4BAP3+AAD+/////wD9/gAA/f4B//39Af78/AH//Pz/AAEA/wABAPz/AgD7/gIB/P0BAf39AAD///7/AP/9/gD+/f0B/vz8Af79/f8AAQD+AAIA/P8DAfv+BAL8/QMC/f0BAf//AP8A////AP7//gH+//8B/v///wABAP0AAwD7/wUB+v4FAvr+BAL8/gIB//8BAAD/AQAA/gEAAf4AAAH+AAD/AAEA/QADAPoABgD5AAYA+v8EAfz/AgH+AAEAAP8BAAH/AQAB/gAAAf4AAP8AAQD8AAMA+gAGAPkABgD5AAQB+gACAP4AAQAA/wEAAf8BAAH/AAAB/gAAAAAAAP8AAQD/AQH//wEB/wABAP8AAAAAAAH/AAAC/gACAv7/AwH9/wMB/f8AAAAA/wABAP8BAf//AQH/AQD/AAAAAAABAP8AAQD+AAMA/gADAP0AAwD9AP8AAAD/AAEA/wABAP8AAAABAP8AAf//AQH//wEC//8AA/7+AAMA/QADAP0A/wABAP8AAQD/AAEA//8AAQH//wEC//8BAf//AQP//wED//4AA//+AAL//gD/AAEA/wABAP//AQH//wEBAf8BAQP/AAIE//8BBP//AQL//wAC//8AAQD/AP8AAQD//wIB/v8GAv7+BwME/gUDBP4HBAj/AAEE/wABAQAAAAAAAAAAAAAA/wABAP7/BAH9/gcD/f4IA//9CQQD/ggFBf4CAgL/AAEBAAAAAAAAAAAAAAD/AAEA/v8GAv3+CQP8/gkE/f0JBf79CAT//gQCAP8BAQAAAAAAAAAAAAAAAAAAAAABAf//AgL+/gIC/v0BAv/+AQL//gIA/v8CAf4AAgH+/wIB/v8CAf7/AAAAAAEB//8CAv7+AgL+/gEB//4BAf//AgD+AAMA/QADAP0AAgD+AAIA/gAAAAAAAQD/AAEB//8CAf7/AgD+AAL//gAC/v4BA//+AQMA/QACAP4AAgD+AAAAAAAAAAAAAQD/AAIA/gAC//4AAv3/AQL9/wID/v4BAv/+AQIA/gACAP4AAAAAAAAAAAAAAAAAAf//AAL//wEC/f8BBPz/AQP+/wEC//8BAQD/AAEA/wAAAAAAAAAAAAAAAAAAAAAAAP8AAQH+AQEG/QABAv8AAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAEAAP8CAAL+AQAB/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAQD/AAIAAP8CAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQL//wQE/vwEB/z5BAX++QUF/fsFBf38BgX9/AYE+/4GBPr/BgT6/wAAAAABAQD/AgP+/QIF/PoDBP76BAT9+wQE/PwEA/39BQP7/gUD+v8FAvr/AAAAAAABAAAAAQD/AAP//gED//0BA/78AQL+/QIB/wADAPwABAL7AAQC+/8AAAAAAAAAAAABAAD/AQAA/wEAAAABAP8AAf///wAAAQIA/gECAPwBAgH8AAAAAAAAAAAA/wAAAP4AAAD+AAAB/gAAAf8AAAH//wECAP8AAQEA/gEBAP0AAAAAAAAAAAD/AAAA/QABAfz/AgH+/wEB//8CA///AgL//wABAAD/AAAA/wAAAAAAAAAAAP8AAAD9AAIA/AACAP7/AQH//gID//8CAv8AAQAAAP8AAAD/AAAAAAAAAAAA/wABAP0AAwD8AAMA/v8CAv//AgL//wICAP8BAQAA/wAAAP8AAAAAAAAAAAAA/wABAP//AQH//wEB//8BAf//AQH//wEC//8BAf//AQH//wEAAAAAAAAAAAD/AAEA/wABAP8AAQH//wEB//8BAf//AQH//wEB//8BAf//AQAAAAAA/wAAAP8AAQAAAAEA/wABAP8AAQD/AAIB//8CAf//AQEA/wEBAP8BAAAAAP//AAD+/gAB//8AAQD/AQH//wEBAP4AAgH//wIB//8BAQD/AQEA/wEAAAAA/v4AAP3+AQH8/QEB//8BAQD/AQEA/gACAf//AQH//wEAAAAAAAAAAAAAAAD9/gEB+/0EAfr9BAL8/gIBAP8AAQH//wEC//8BAf//AQAAAAAAAAAAAAABAPz+AwH6/QUC+f0FAfr+BAIA//8BAgD+AAIA/wABAP8AAAAAAAAAAAD/AAEA/P4EAfr9BQL5/gUC+v8EAf8A/wACAP4AAgD/AAEA/wAAAAAAAAAAAAAAAAAAAP//AQH+/AIC/v0DAgAAAgMBAAIDAAAEBP7+BAX+/gQF/v8EBf7/AAAAAAAA/wABAf4AAgL+/wIDAAADA///AgP//wIE/v4EBf7+BAX9/gQF/f4AAAAAAAAAAAAA/gACAv4AAgL/AAIC//8BAv7+AgP9/gQF/f4EBfz+BAX9/gAAAAAAAAAAAAD/AAEA/QABAP8AAQD/AAEB/v8DAv3/BAP8/wQD/P8EA/z/AAAAAAAAAAAAAP8AAAD+AAEA/wACAP8ABP/8AQUA+wIEAvwAAwL8/wMC/P8AAAAAAAAAAAAAAAD/AAAAAAAAAAT//wAF/vsDBf/6AgMA/AECAf4AAgH+AAAAAAAAAAAAAAAAAP8AAQAAAAEAA/7/AQX++gMF/voDA//8AQEA/wAAAAAAAAAAAAAAAAD/AAAA/wABAAAAAQAE/v4BBf76AwX++gMD//wBAAD/AAAAAAAAAAAA/wAAAP8AAf//AQP9/wEF+/0CBPz9AgX8/QIG+v0CBvn9Awb6/gMG+v8AAAD/AAAA/wAB//8BAv7/AgT8/QMF+/0DBPz8AgT7/AIG+vwDBvv8Awb8AAAAAP8AAAD/AAAA/wAB//8BA/79AgX8/QID/vwCAv78AgT++wMF/vsDBf4AAAAAAAAAAAAAAAAA/wH//wAC/v8BA/7+AwL//QIC//wCA//7AwT++wME/gAAAAAAAAAAAAAAAAD+AQAA/QL//wAC//8DAv//AwH//gIC//4CAv/9AgP/AAAAAAAAAAAAAAEA/wAB/wD9Af//AQL/AAMC/wADAf4AAgH//wEB//8BAf8AAAAAAAAAAP8BAQD/AQH///8B//8DAv8AAwH+AAMA/QACAP8AAAAAAAAAAAAAAAAAAAAA/wIAAP4EAf/+BAH+/wMB/gADAP0AAwD9AAIA/gAAAAAAAAAAAAAAAAEA/wABAf//Af//AAD+AAH//AEB/vwCAv38AwL9/gMB//8BAAAAAAAAAAAAAQD/AAIA/gAC/v4AAPz/Av/7AAP++wED/fwEA/z9AgH//wAAAAAAAAAAAAABAP8AAgD+AAL+/AIA+/4C//oAA/76AAP9/AED/v0BAf//AAAAAAAAAAAAAAEAAAAC//8BAv38AwD8/QMA+/8D//sAAwD8AAP//gACAAAAAAAAAAAAAAAAAAAAAAH//wAC/f0CAfz+AwH8/wIA/AADAP0AAwD/AAEAAAAAAAAAAAAAAAAAAAAAAf//AAL+/wEC/v4BAf3/AgD9AAMA/QADAP8AAQAAAAAAAAAAAAAAAAAAAAAB//8AAf//AAH//wAA/v8BAP0AAwD+AAIA/wABAAAAAAAAAAAAAAAAAAAAAAEA/wAB//8AAQD/AQEA/wEA/gACAP4AAgD/AAEAAAAAAAAAAAAAAAAAAQD//wEB//8BAf//AQH//wEB/v4CAv3+AwL8/gMC/P8CAf4AAAAAAAAAAAAAAAD/AQH//wEB//8AAQD+AQL//gEC/v4CAv3+AwL9/wEB/wAAAAAAAAAAAAAAAP8BAAD/AAEA/wABAP4AAgD+AQL//QEC/v4CAv7/AQH/AAAAAAAAAAAAAAAAAAAAAP8AAQH//wEB/v8CAP0AAwD9AQP//gEB/wAAAAAAAAAAAAAAAAAAAAAAAAAA//8BAf/+AgL+/wMB/QADAP0BA//+AQH/AAAAAAAAAAAAAAAAAAAAAAAAAAD//gEC/v4CA/3/AwH9AAMA/QACAP8AAQAAAAAAAAAAAAAAAAAAAAAAAAAAAf7+AQL+/QID/f8DAP0AAwD9AAIA/wABAAAAAAAAAAAAAAAAAAAAAAAA/wAB/v4BAv79AgP9AAMB/QADAP0AAwD/AAEAAAAAAAAAAAAAAAAAAAEA/wACAP4AAgH+AAEB/gACAf4AAgD+AAL//wMC/gACAf8AAQH/AAAAAAAAAQD/AAIA/gACAf4AAAH/AAAB/gABAf8BAv//AwP9AAIC/wACAf8AAAAAAAABAP8AAgD/AAABAAD/AQAAAAEAAQEAAAMD/f8DA/3/AgL/AAIC/wAAAAAAAAAAAAAAAAAAAAAAAP8AAAD/AAABAAAABAL+AAMC/gACAf8AAgH/AAAAAAAAAAAAAAAAAAEA/wABAf8AAQAAAAH/AQADAAAAAgH/AAEB/wABAf8AAAAAAAAAAAAAAAAAAgH+/wMC/f8BAAEAAQAC/wIAAQABAAAAAAAAAAAAAAAAAAAAAAAAAAEB/wADAv7/AwP9/gEBAv8BAQP/AQABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQH/AAIC/f4DA/39AwMB/gIDA/8BAQEAAAAAAAAAAAAAAAAAAwD9/wMA/f8DAPwAAwD9AAP//QEEAPwBBAD7AAQB/P8EAfz/BAH9/wQB/f8EAPwABAD8AAQA+gAEAPwABP/8AQQA+wEEAPsABAH8AAQB/f8DAf7/AwH+/wQA+wAFAPsBBv/6AQX/+gEF//sBBQD7AQQA/AADAf0AAwH+/wIA/gABAP8ABAD7AQX/+wEG//oCBv76AgX/+gIE//sBBAD8AQMA/QACAP8AAQD/AAEA/wADAPwBBP/7AQX++wIF/voDBf77AgT//AIDAP0BAgD/AAIA/wABAAAAAAAAAAIA/QEC//0BBP77AgT++wME/vsCA//8AgP//wQCAAEEAgAAAQEAAAAAAAAAAQD/AQL//gEE/vwCBP77AgT//AID//4DA/8ABgL/AQYBAAACAQAAAAAAAAABAP8AAQD/AQT+/AIE/vsCBP/8AQP//gMD/wAGAv8BBgEAAAMAAAAAAAAAAP39AgH8/QIB/P0CAfz9AgD9/wH//QAB/v0AAv/9AAMA/gADAP8AAQAAAAAA/f4CAf3+AgH8/QIB/P0CAP3/AQD9AAH//QAC/v0ABP/+AAP/AAABAAAAAAD9/gMC/f4DAvz9AwL9/QIB/v4BAP4AAv/8AAT//AEF//4AA/8AAAAAAAAAAP3+AwL9/gMD/f0DA/39AgL+/gIB/QACAPwABAD8AAX//gACAAAAAAAAAAAA/v4CAv7+AgP9/QIE/vwCBP7+AgL9AAMB/QADAP0ABAD+AAIAAAAAAAAAAAD//wEC/v4BAv78AQT+/AEF/f0DBP0AAwH9AAMA/gADAP8AAgAAAAAAAAAAAP//AQH//wEB//0BBP/7AgX9/AMF/f8DAv4AAgD+AAMA/wACAAAAAAAAAAAA//8AAf//AAH//QEE/vsCBf78AgX9/wMC/gACAP4AAgD/AAIAAAAAAAAAAAD/APj//gD3//7/9v/9/vf+/v73/v7+9/7///r+///9//8A/wD/AAAA/wAAAAEA+P8BAPj/Af/3/v7+9/7+/ff9//33/f/++v0A//z+Av//AAEAAAABAAAAAwD4/wMA+P4CAPj9//34/f/9+Pz//fj8AP35/AL++/4C//8AAv8AAAL/AAACAPn/AwD5/gIA+v4A/vz9//37/f/9+f0A/fr9Av38/wP+/gAC/wAAAgAAAAIB/P8BAfz//wH+/v8B//7/AP/+AP/8AAH/+wAC/fwBAv7+AAEAAAABAAAAAAH///8BAP/9AwL+/AMD/v4CAP8AAv0BAQH7AgAB/QIAAf4BAAAAAAAAAAAAAQAA/gIB/v0DA/38BAT9/QMB//8D/gEAAvwC/wP+AgAC/wEAAQAAAAAAAAABAAD+AgL+/AQE/PwEBPz9BAL//gT/AP8F/gD/BP4B/wT/AP8CAAAAAAAA"],actionMaps=[],actionBank=new Map();
 const actionKeys=[[0,1],[0,5],[5,6]];
 function jointBeat(i,img,sheet,direction,family,bin){
   if(!Number.isFinite(bin)||bin<.5||bin>5.5)return null;
   const pair=actionKeys[family],first=pair[0],second=pair[1],mix=bin/6,b=mix<.5;
   const key=b?first:second,uid=(i*8+direction)*33+family*11+Math.round(bin*2)-1,found=actionBank.get(uid);
   if(found)return found;
   const w=sheet.w,h=sheet.h,keep=wholeInk(i,img,sheet,direction,key);
   if(!actionMaps[i])actionMaps[i]=Int8Array.from(atob(actionMap64[i]),x=>x.charCodeAt(0));
   const field=actionMaps[i],c=surface(w,h),g=c.getContext('2d'),
     data=new ImageData(new Uint8ClampedArray(keep),w,h),dst=data.data;
   const start=(direction*3+family)*FX*FY*4,above=Math.max(family===2?48:50,Math.min(56,(sheet.frames[direction][key][3]??46)+6));
   const z=b?mix:1-mix,right=b?0:2;
   for(let y=Math.floor(above);y<h;y++){
     const dy=cl((y-46)/40,0,1)*(FY-1),row=Math.min(FY-2,dy|0),v=dy-row;
     for(let x=0;x<w;x++){
       const dx=x/(w-1)*(FX-1),col=Math.min(FX-2,dx|0),u=dx-col,
         j=start+(row*FX+col)*4+right,l=j+FX*4,w0=(1-u)*(1-v),w1=u*(1-v),w2=(1-u)*v,w3=u*v;
       const read=k=>field[j+k]*w0+field[j+4+k]*w1+field[l+k]*w2+field[l+4+k]*w3;
       const q=z*ease(above,above+10,y),sx=cl(Math.round(x-read(0)*q),0,w-1),sy=cl(Math.round(y-read(1)*q),0,h-1);
       const a=(sy*w+sx)*4,b0=(y*w+x)*4;
       dst[b0]=keep[a];dst[b0+1]=keep[a+1];dst[b0+2]=keep[a+2];dst[b0+3]=keep[a+3];
     }
   }
   g.putImageData(data,0,0);
   const ans={c,data:dst,near:key,index:400+uid};actionBank.set(uid,ans);
   if(actionBank.size>96)actionBank.delete(actionBank.keys().next().value);return ans;
 }
 const motionColors=['#6ee0f4','#c2acff','#f2c5fb','#ffd285'];
 const roleMotion=[
   {start:.099,stop:.119,turn:.084,launch:.061,plant:.097,cast:.235,hit:.144,shoulder:1.20},
   {start:.126,stop:.136,turn:.106,launch:.076,plant:.127,cast:.292,hit:.154,shoulder:1.47},
   {start:.076,stop:.094,turn:.076,launch:.047,plant:.076,cast:.172,hit:.133,shoulder:.83},
   {start:.105,stop:.126,turn:.090,launch:.067,plant:.107,cast:.256,hit:.146,shoulder:1.08}
 ];
 function actionClock(i,a,p,dt,dash,visual,look,hand,moving,lastDir,before){
   const m=roleMotion[i],h=a.motion??=( {run:0,start:0,stop:0,turn:0,cast:0,hit:0,care:0,dash:0,land:0,actSkill:p.skillCd??0,actHurt:p.hurtFlash??0,actKit:p.medkits??0,medCd:p.medicineCd??0,
       dashStamp:0,landStamp:0,skillStamp:0,hurtStamp:0,careStamp:0} );
   for(const key of ['start','stop','turn','cast','hit','care','land'])h[key]=Math.max(0,h[key]-dt);
   const inRun=a.stepMoving&&!!look?.drive&&a.visual>36;
   if(inRun){h.run+=dt;if(!before&&h.run<=dt+.01&&h.land<=0&&!dash)h.start=m.start;h.stop=0;}
   else if(h.run>0&&!dash){if(h.run>.16&&!look?.drive)h.stop=m.stop;h.run=0;h.start=0;}
   if(dash){h.start=0;h.stop=0;h.hit=0;h.land=0;if(h.dash===0)h.dashStamp++;h.dash+=dt;}
   else if(h.dash>0){h.dash=0;h.land=m.plant;h.landStamp++;}
   if(a.direction!==lastDir&&!moving&&!dash&&visual.by!=='hold'&&!hand.realShot)h.turn=m.turn;
   if(p.skillCd>h.actSkill+.6&&look){h.cast=m.cast;h.skillStamp++;}
   if(p.hurtFlash>h.actHurt+.075&&look){h.hit=m.hit;h.hurtStamp++;}
   if((p.medkits<h.actKit||p.medicineCd>h.medCd+1)&&look){h.care=.177;h.careStamp++;}
   h.actSkill=p.skillCd??0;h.actHurt=p.hurtFlash??0;h.actKit=p.medkits??0;h.medCd=p.medicineCd??0;
   if(!look||reduced.matches)return {shape:'',mode:'',gesture:0};
   const decay=(T,L)=>cl(1-T/L,0,1),z=(q)=>Math.min(5,Math.max(1,Math.round(q*6)));
   const steer=!!look.aim||!!look.held,conflict=hand.realShot||hand.hasGripKick||hand.wasLoad;
   let beat={shape:'',mode:'',gesture:0};
   if(dash){
     const rise=h.dash/m.launch,fin=(p.dashTimer??0)/m.launch;
     if(rise<1&&!hand.realShot)beat={shape:'压低蹬离',family:2,bin:z(.25+.72*rise),cell:6};
     else if(fin<.68&&!hand.realShot)beat={shape:'伸腿触地',family:2,bin:z(.48+.38*cl(fin/.68)),cell:6};
     else beat={shape:'掠步',cell:6};
   }else if(h.land>0&&(!inRun||h.land>m.plant*.66)&&!hand.realShot){
     beat={shape:'落地收势',family:1,bin:z(.89*(h.land/m.plant)),cell:5};
   }else if(h.start>0&&inRun&&!conflict){
     beat={shape:m.start<.09?'快步蹬地':'起步前压',family:0,bin:z(.29+.69*decay(h.start,m.start)),cell:1};
   }else if(h.stop>0&&!inRun&&!conflict){
     beat={shape:'收步站稳',family:1,bin:z(.88*(h.stop/m.stop)),cell:5};
   }else if(h.turn>0&&!inRun&&!conflict){
     beat={shape:'换脚转身',family:1,bin:z(.7*Math.sin(Math.PI*decay(h.turn,m.turn)))};
   }
   if(h.cast>0&&!conflict&&!dash){
     const u=decay(h.cast,m.cast),v=Math.sin(Math.PI*cl(u/.93));
     const names=['鲸歌收掌','龙核托起','幻闪踏实','星穹展开'];
     beat.mode=names[i];beat.gesture=v;beat.cast=i+1;
     if(i===2&&u<.56&&!inRun&&!beat.shape){beat.shape='幻闪落脚';beat.family=2;beat.bin=z(1-u);beat.cell=5;}
   }
   if(h.hit>0&&!conflict&&!dash){
     const u=decay(h.hit,m.hit),v=Math.sin(Math.PI*cl(u/.9));
     if(!beat.mode){beat.mode='受击护身';beat.gesture=v;beat.flare='hit';}
   }
   if(h.care>0&&!conflict&&!dash&&!beat.mode){
     beat.mode='补给回手';beat.gesture=Math.sin(Math.PI*decay(h.care,.177));beat.flare='care';
   }
   if(steer&&!conflict&&!beat.mode&&!dash){beat.mode='瞄准端枪';beat.gesture=.27;beat.flare='aim';}
   beat.log=h;return beat;
 }
// Pose emphasis is authored per sailor, not a shared animation speed:
 // the weight moves toward a different foot, in a different sequence.
 const silhouettes=[
   {title:'汐鲸·稳压',g:[1.34,.72],pivot:[.020,.052,.089],dash:[[.15,1,5,'先沉'],[.38,2,3,'推出'],[.77,-1,0,'掠过'],[1.06,2,3,'压实']],land:[4,3,1],sole:[2.3,.78,.78],tool:[.82,1.13,1,1.22]},
   {title:'星龙·伸展',g:[.89,1.10],pivot:[.025,.064,.108],dash:[[.20,2,2,'伸肩'],[.43,2,4,'拖翼'],[.85,-1,0,'伸身'],[1.06,2,4,'长落']],land:[5,4,1],sole:[4.4,.65,1.27],tool:[1.16,.80,.78,1.01]},
   {title:'星猫·点地',g:[1.19,.85],pivot:[.011,.036,.072],dash:[[.10,2,4,'轻点'],[.29,2,5,'收腿'],[.71,-1,0,'短掠'],[1.06,2,5,'点脚']],land:[3,2,1],sole:[2.9,-1.35,.60],tool:[.74,.74,1.32,.78]},
   {title:'绯语·合步',g:[.98,.92],pivot:[.023,.053,.097],dash:[[.24,1,3,'合步'],[.42,2,3,'护持'],[.78,-1,0,'稳身'],[1.06,2,2,'并脚']],land:[5,2,1],sole:[1.5,1.24,.94],tool:[1.03,1.07,.92,1.19]}
 ];
 function turnContact(i,a,dt,visual,hand,dash){
   if(reduced.matches)return false;
   const r=a.turnContact??={previous:null,clip:null,serial:0,phase:null};
   const by=visual.by;
   if(by!=='travel'||dash||hand.realShot||hand.wasLoad||hand.hasGripKick||!a.stepMoving){
     r.clip=null;r.phase=null;if(by!=='hold')r.previous=null;
     return false;
   }
   const to=safeDir(Math.round(visual.at/STEP)),from=a.direction;
   if(r.previous!=null){
     let arc=wrap(visual.at-r.previous);
     if(Math.abs(arc)>2.13&&Math.abs(wrap(visual.at-from*STEP))>1.72){
       const sign=Math.abs(arc)>Math.PI-.067?(a.phase<.5?1:-1):Math.sign(arc);
       r.clip={from,to,side:safeDir(from+2*sign),t:0};r.serial++;
     }
   }
   r.previous=visual.at;
   if(!r.clip)return false;
   const c=r.clip,ranges=silhouettes[i].pivot;
   if(Math.abs(wrap(to*STEP-c.to*STEP))>STEP+.01){r.clip=null;r.phase=null;return false;}
   c.t+=dt;
   if(c.t>=ranges[2]){a.direction=c.to;a.yaw=visual.at;a.flipHold=.035;r.clip=null;r.phase=null;return true;}
   a.direction=c.t<ranges[0]?c.from:c.t<ranges[1]?c.side:c.to;
   a.yaw=visual.at;
   a.want=0;a.wantFor=0;a.turnBeat=false;
   r.phase=c.t<ranges[0]?'定足':c.t<ranges[1]?'换重心':'新脚撑住';
   return true;
 }
 const craftedBank=new Map();
 function originalInk(i,img,sheet,dir,key){
   return {c:null,data:wholeInk(i,img,sheet,dir,key),near:key,index:1700+i*56+dir*7+key};
 }
 function footAccent(i,img,sheet,dir,key,frame,beat){
   if(!beat?.accent||reduced.matches)return frame;
   const seed=frame||originalInk(i,img,sheet,dir,key);
   const kind=beat.accent,step=Math.round(cl(beat.amount)*7),u=step/7;
   if(step===0)return frame;
   const hash=(seed.index*32+(kind==='push'?0:kind==='pivot'?8:16)+step),hit=craftedBank.get(hash);if(hit)return hit;
   const w=sheet.w,h=sheet.h,sl=silhouettes[i].sole,sg=Math.cos(dir*STEP),vertical=Math.sin(dir*STEP);
   const data=new ImageData(new Uint8ClampedArray(seed.data),w,h),out=data.data,c=surface(w,h),ctx=c.getContext('2d');
   // The faces, torso and arms are untouched in these texture crops. Only the
   // soles and the adjacent hem follow the authored weight change.
   const toes=44+sg*(i===2?8:10),lower=kind==='push'?1:kind==='pivot'?.88:.72;
   for(let y=60;y<h;y++)for(let x=0;x<w;x++){
     const tx=(x-toes)/20,dy=(y-77)/15,a=tx*tx+dy*dy;
     if(a>=1.0)continue;
     const zone=(1-a)**1.46*ease(59,70,y)*u,hem=1-ease(73,84,y);
     const slide=sg*sl[0]*(kind==='pivot'?-1:kind==='land'?.68:1)*zone*lower;
     const weight=(sl[1]+vertical*.70)*zone*lower;
     const edge=kind==='land'?-sl[2]*hem*zone:sl[2]*(y-76)*.13*zone;
     const sx=cl(Math.round(x-slide-edge*sg),0,w-1),sy=cl(Math.round(y-weight+edge*.52),0,h-1);
     const from=(sy*w+sx)*4,at=(y*w+x)*4;
     out[at]=seed.data[from];out[at+1]=seed.data[from+1];out[at+2]=seed.data[from+2];out[at+3]=seed.data[from+3];
   }
   ctx.putImageData(data,0,0);
   const value={c,data:out,near:seed.near,index:3000+hash};craftedBank.set(hash,value);
   if(craftedBank.size>96)craftedBank.delete(craftedBank.keys().next().value);
   return value;
 }
 function authoredBeat(i,a,p,beat,dash,hand){
   if(!beat.log||reduced.matches)return beat;
   const book=silhouettes[i],h=beat.log;
   if(dash&&!hand.realShot){
     const q=cl(1-p.dashTimer/.22),l=book.dash.find(n=>q<n[0])||book.dash.at(-1);
     if(l[1]>=0){beat.family=l[1];beat.bin=l[2];}
     else{delete beat.family;delete beat.bin;}
     beat.cell=6;beat.accent=q>.75?'land':'push';beat.amount=Math.sin(Math.PI*(.17+q*.66));beat.authored=l[3];
   }else if(beat.shape==='落地收势'){
     const f=1-cl(h.land/roleMotion[i].plant),k=Math.min(2,Math.floor(f*3));
     beat.family=1;beat.bin=book.land[k];beat.accent='land';beat.amount=Math.max(.22,1-f);beat.authored=book.title;
   }else if(a.turnContact?.phase){
     const s=a.turnContact.phase;
     beat.family=s==='新脚撑住'?0:1;
     const k=s==='定足'?2:s==='换重心'?4:1;
     beat.bin=i===1?Math.min(5,k+1):i===2?Math.max(1,k-1):k;
     beat.accent='pivot';beat.amount=s==='新脚撑住'?.48:.92;beat.authored=s;
   }else if(beat.shape==='收步站稳'||beat.shape==='起步前压'||beat.shape==='快步蹬地'){
     beat.accent=beat.shape==='收步站稳'?'land':'push';beat.amount=beat.shape==='收步站稳'?.73:.49;
   }
   return beat;
 }
 function lockedCapsule(i,h){
    if(!h.wasLoad||h.hasGripKick)return null;
    const p=h.loadProgress,T=silhouettes[i].tool;
    if(p<.19||p>=.83)return null;
    if(p<.39){const u=ease(.19,.39,p);
      return {part:'取出',slide:u*T[0],lift:(u+.13*Math.sin(Math.PI*u))*T[1],tilt:(.20+u*.48)*T[2],a:1-ease(.333,.39,p),dim:true};}
    if(p<.455)return null;
    if(p<.735){const u=ease(.455,.735,p);
      return {part:'送入',slide:(1-u)*T[0],lift:((1-u)+.27*Math.sin(Math.PI*u))*T[1],tilt:(1-u)*.63*T[2],a:ease(.455,.51,p),dim:false};}
    return {part:'合扣',slide:0,lift:0,tilt:0,a:1-ease(.76,.83,p),dim:false};
 }
 function capsuleInk(ctx,i,h,pose,box,sheet,dir){
   const cap=lockedCapsule(i,h);if(!cap||!pose||dir===6||reduced.matches)return '';
   const w=box[2]/sheet.w,dd=(dirCos[dir]||0),z=dirSin[dir];
   const x=box[0]+pose.cx*w-dd*(1.7+5.2*cap.slide)*w,y=box[1]+pose.cy*box[3]/sheet.h+(6.4+5.9*cap.lift+z)*w;
   ctx.save();ctx.translate(x,y);ctx.rotate(-dd*cap.tilt-.14);
   ctx.globalAlpha*=cap.a;
   // Small opaque bubble reservoir: a lead-in through its collar and a positive
   // snap home, rather than a colored dot floating away from the held toy.
   ctx.fillStyle='#193841';ctx.beginPath();ctx.ellipse(0,-.6,2.2,2.95,0,0,TAU);ctx.fill();
   ctx.fillStyle=cap.dim?'#6a9199':'#58d0cb';ctx.beginPath();ctx.ellipse(.12,-1,1.48,2.22,0,0,TAU);ctx.fill();
   ctx.fillStyle=cap.dim?'#a0b7b6':'#c0f7dc';ctx.fillRect(-1.44,-2.7,2.92,.75);ctx.fillRect(-.8,-.62,.85,1.5);
   ctx.restore();return cap.part;
 }
 function gait(i,a,p,dt,nativeSpeed,dash,reload){
   const moved=Math.hypot(p.x-a.x,p.y-a.y);
   const sample=dt>0?Math.min(nativeSpeed,Math.min(14,moved)/Math.max(dt,.007)*1.15):a.visual;
   a.visual+=(sample-a.visual)*(1-Math.exp(-24*dt));
   if(reload&&!a.wasReload)a.reloadMax=p.reloadTimer;
   a.wasReload=reload;
   a.x=p.x;a.y=p.y;
   if(dash){
     a.wasDash=true;a.rest=0;a.good=0;a.land=0;a.stop=0;
     return reduced.matches?[0,'站定']:[6,'闪避'];
   }
   if(a.wasDash){a.wasDash=false;a.land=recover[i];a.stop=0;}
   if(reduced.matches){a.stepMoving=false;return [0,'站定'];}
   a.land=Math.max(0,a.land-dt);
   a.good=a.visual>=38?a.good+dt:0;
   a.rest=a.visual<=22?a.rest+dt:0;
   if(!a.stepMoving&&a.good>=.040){a.stepMoving=true;a.stop=0;}
   if(a.stepMoving&&a.rest>=.088){
     a.stepMoving=false;a.stop=a.peak>=85?.060:0;a.peak=0;
   }
   a.stop=Math.max(0,a.stop-dt);
   if(a.stepMoving){
     a.peak=Math.max(a.peak,a.visual);
     // Phase accumulates in one direction even during an actual 180° turn. Do not
     // rewind the running feet when aim crosses the travel vector by one degree.
     a.phase=(a.phase+Math.min(.17,Math.min(13,moved)/(rates[i]*(a.visual>=115?1:.84))))%1;
   }
   if(a.land>.014){
     // Move directly from the single recovery pose into the next naturally
     // grounded run frame, without interrupting the phase clock or re-entering.
     const z=a.phase;
     if(a.stepMoving&&(z<.13||z>.90||Math.abs(z-.5)<.095))a.land=0;
     else return [5,'闪避后轻收'];
   }
   if(a.stepMoving){
     const q=pace[i],z=a.phase,j=z<q[0]?0:z<q[1]?1:z<q[2]?2:3;
     const from=j?q[j-1]:0,to=j===3?1:q[j],at=cl((z-from)/(to-from),0,.9999);
     return [1+j,a.visual>=117?'跑动':'走动',Math.min(footBins-1,Math.floor(at*footBins))];
   }
   if(a.stop&&a.visual<25)return [5,'轻收步'];
   return [0,'站定'];
 }
 function rasterRect(ctx,x,y,w,h){
   const t=ctx.getTransform();
   if(Math.abs(t.c)+Math.abs(t.b)>.0001||t.a<.05||t.d<.05)return [x,y,w,h];
   // Round extents independently of the screen position. With both edges rounded
   // independently, a constant-size sprite could alternately stretch by one pixel.
   const dw=Math.max(1,Math.round(w*t.a)),dh=Math.max(1,Math.round(h*t.d));
   const l=Math.round(x*t.a+t.e),u=Math.round(y*t.d+t.f);
   return [(l-t.e)/t.a,(u-t.f)/t.d,dw/t.a,dh/t.d];
 }
 // Hold and weapon follow-through are visual only. Feet are driven by the existing
 // native-outline-painted distance clock, including while firing or reloading.
 const forearmProfiles=[
   {kick:4.65,drop:5.2,tilt:.129,pop:3.1,land:.153},
   {kick:5.40,drop:5.4,tilt:.117,pop:3.25,land:.170},
   {kick:4.36,drop:5.0,tilt:.153,pop:2.8,land:.141},
   {kick:4.08,drop:4.8,tilt:.118,pop:2.9,land:.151}
 ];
 const artSources=new Map(),poseCache=new Map(),POSE_LIMIT=145;
 const dirCos=Array.from({length:8},(_,i)=>Math.cos(i*STEP)),dirSin=dirCos.map((_,i)=>Math.sin(i*STEP));
 function handling(i,a,p,dt,dash,fire,reload){
   let h=a.hand;
   if(!h)h=a.hand={ammo:null,note:null,flash:0,left:0,load:reload?p.reloadTimer:0,wasLoad:false,
      timer:0,lock:0,readyEvent:0,fireSerial:0,dashStart:0,land:0,landSerial:0,wasDash:false,
      aimReturn:0,aimCarry:0,returnFrom:0,lastLower:0,afterDash:0,both:0,early:0};
   const ammo=Number.isFinite(p.ammo)?p.ammo:null,note=Number.isFinite(p.noteAt)?p.noteAt:null,mag=p.weapon.magSize;
   const muzzleRise=fire&&p.muzzleFlash>h.flash+.015&&(p.recoil||0)>.48;
   const nativeShot=(note!==null&&h.note!==null&&note>h.note+1e-5)||muzzleRise||(ammo!==null&&h.ammo!==null&&ammo<h.ammo);
   h.left=Math.max(0,h.left-dt);h.lock=Math.max(0,h.lock-dt);h.land=Math.max(0,h.land-dt);
   h.aimReturn=Math.max(0,h.aimReturn-dt);h.afterDash=Math.max(0,h.afterDash-dt);
   if(reload&&(!h.wasLoad||p.reloadTimer>h.load+.07))h.load=p.reloadTimer;
   // The original engine transfers ammo before calling the shot handler in the same
   // tick. An actual top-up plus immediate first shot can finish with the very same
   // ammo number as the previous frame. Its native muzzle event disambiguates that.
   const loaded=h.wasLoad&&!reload&&ammo!==null&&h.ammo!==null&&(
      ammo>h.ammo||(nativeShot&&ammo===mag-1&&ammo===h.ammo&&h.timer<=dt+.033));
   if(loaded){
     h.readyEvent++;h.lock=.107;
     h.aimCarry=[.098,.119,.082,.092][i];
     h.aimReturn=h.aimCarry;h.returnFrom=cl(h.lastLower,0,.30);
     if(nativeShot)h.both++;
   }
   if(dash&&!h.wasDash)h.dashStart=0;
   if(dash)h.dashStart+=dt;
   const landed=h.wasDash&&!dash&&h.dashStart>.073;
   if(landed){
     h.land=forearmProfiles[i].land;h.lx=p.x;h.ly=p.y;h.dx=p.dashDx||0;h.dy=p.dashDy||0;h.landSerial++;h.afterDash=.138;
   }
   if(nativeShot){h.left=.178;h.fireSerial++;if(dash||h.afterDash>0)h.early++;}
   h.realShot=nativeShot;h.loadedNow=loaded;
   h.ammo=ammo;h.note=note;h.flash=p.muzzleFlash||0;h.timer=p.reloadTimer||0;h.wasLoad=reload;h.wasDash=dash;
   h.loadProgress=reload?cl(1-p.reloadTimer/Math.max(p.reloadTimer,h.load,.0001)):0;
   if(reload){const z=h.loadProgress;
     const drop=ease(0,.24,z),slip=ease(.20,.43,z),seat=ease(.49,.71,z),rise=ease(.67,1,z);
     h.lastLower=drop*(.56+.34*slip+.10*seat)*(1-rise);
     h.feed=slip*(1-seat);
     h.loadStage=z<.21?'lower':z<.42?'unseat':z<.66?'feed':z<.82?'lock-under':'return';
   }
   else h.lastLower=0;
   const kick=h.left>.061&&(p.recoil||0)>.085;
   h.hasGripKick=kick&&(!reload||fire);
   h.stage=nativeShot&&(dash||h.afterDash>0)?'dash-shot':
      h.hasGripKick?'kick':dash?'dash':reload?h.loadStage:
      h.aimReturn?'aim-ready':h.land?'land':'ready';
   return h;
 }
 function sourceFor(i,img,sheet,tag,dir,cell,frame=null){
   if(tag[2]==null||tag[3]==null||dir===6)return null;
   const key=frame?1000+frame.index:i*56+dir*7+cell;
   if(artSources.has(key))return artSources.get(key);
   const data=frame?frame.data:wholeInk(i,img,sheet,dir,cell);
   const tx=tag[2],ty=tag[3],W=sheet.w,H=sheet.h;let px=0,py=0,s=0;
   for(let y=Math.max(0,Math.floor(ty-11));y<Math.min(H,ty+10);y++){
     for(let x=Math.max(0,Math.floor(tx-19));x<Math.min(W,tx+19);x++){
       const u=(y*W+x)*4,r=data[u],g=data[u+1],b=data[u+2],alpha=data[u+3];
       // Only the pale turquoise bubble launcher, not purple clothing or hair.
       if(alpha<173||g-r<19||g<78||g-b< -28||b<75)continue;
       const w=1/(1+(x-tx)**2/70+(y-ty)**2/58);s+=w;px+=w*x;py+=w*y;
     }
   }
   const k=s>.9?{key,W,H,data,tx,ty,cx:px/s,cy:py/s}:null;
   artSources.set(key,k);
   return k;
 }
 function texelAt(src,W,H,x,y,out,p){
   x=cl(x,0,W-1.001);y=cl(y,0,H-1.001);
   const xx=x|0,yy=y|0,dx=x-xx,dy=y-yy,n=(yy*W+xx)*4,q=n+W*4;
   const a=src[n+3]*(1-dx)*(1-dy),b=src[n+7]*dx*(1-dy),c=src[q+3]*(1-dx)*dy,d=src[q+7]*dx*dy;
   const alpha=a+b+c+d;out[p+3]=alpha;
   if(alpha<1){out[p]=0;out[p+1]=0;out[p+2]=0;return;}
   for(let z=0;z<3;z++)out[p+z]=(src[n+z]*a+src[n+4+z]*b+src[q+z]*c+src[q+4+z]*d)/alpha;
 }
 function seatedGrip(i,img,sheet,tag,dir,cell,p,h,dashed,frame,beat){
   if(reduced.matches||(dashed&&!h.hasGripKick))return null;
   const b=forearmProfiles[i],axisX=dirCos[dir],axisY=dirSin[dir];
   let side=0,down=0,tilt=0,mark='';
   if(h.hasGripKick){
     const q=Math.ceil(cl(p.recoil)*9),r=Math.pow(q/9,.88),c=dashed?.84:1,s=silhouettes[i].g;
     side=-axisX*b.kick*r*c;down=-r*(.9+axisY*1.2)*c*s[0];tilt=-axisX*.062*r*c*s[1];
     if(r<.63)down+=Math.sin((1-r/.63)*Math.PI)*.78*roleMotion[i].shoulder*s[0];
     mark=(dashed?'d':'f')+q;
   }else if(h.wasLoad||h.aimReturn){
     const v=h.wasLoad?h.lastLower:h.returnFrom*(1-ease(0,1,1-h.aimReturn/Math.max(.001,h.aimCarry)));
     const q=Math.round(19*cl(v)),fe=h.wasLoad?Math.round((h.feed||0)*6):0;
     if(q===0&&!fe)return null;
     const r=q/19,r2=fe/6;
     side=-axisX*(1.8*r+1.65*r2);down=b.drop*r-.9*r2;
     tilt=(axisX||.1)*(b.tilt*r+.055*r2);
     mark='r'+q+':'+fe;
   }else if(beat?.gesture>.04){
     const f=Math.round(beat.gesture*7),v=f/7;
     if(beat.cast){
       const tune=[[-2.6,4.7,.09],[.75,-3.8,-.055],[-2,-1.8,.08],[2.6,2.6,.13]][i];
       side=axisX*tune[0]*v;down=tune[1]*v;tilt=(axisX||.1)*tune[2]*v;mark='cast'+f;
     }else if(beat.flare==='aim'){
       side=axisX*v*2.75;down=-v*1.9;tilt=-axisX*.026;mark='aim'+f;
     }else if(beat.flare==='hit'){
       side=axisX*-2.15*v;down=2.7*v;tilt=axisX*.10*v;mark='hit'+f;
     }else if(beat.flare==='care'){
       side=axisX*-2.2*v;down=3.45*v;tilt=axisX*.08*v;mark='care'+f;
     }else return null;
   }else return null;
   const src=sourceFor(i,img,sheet,tag,dir,cell,frame);if(!src)return null;
   const k=src.key+mark,hit=poseCache.get(k);
   if(hit){poseCache.delete(k);poseCache.set(k,hit);return hit;}
   const {W,H,data,cx,cy,tx,ty}=src;
   const n=surface(W,H),c=n.getContext('2d'),out=new ImageData(new Uint8ClampedArray(data),W,H);
   const ax=17.2,ay=13.1;let proc=0;
   for(let y=Math.max(0,Math.floor(cy-ay));y<Math.min(H,cy+ay+1);y++){
     for(let x=Math.max(0,Math.floor(cx-ax));x<Math.min(W,cx+ax+1);x++){
       const ux=x-cx,uy=y-cy,rad=ux*ux/(ax*ax)+uy*uy/(ay*ay);
       if(rad>=1)continue;
       // No transform above the chin, below the waist, or on the untouched body.
       const f=(1-rad)**.67*ease(cy-9.5,cy-3.1,y),dx=(side-uy*tilt)*f,dy=(down+ux*tilt)*f;
       texelAt(data,W,H,x-dx,y-dy,out.data,(y*W+x)*4);proc++;
     }
   }
   c.putImageData(out,0,0);
   const rx=tx-cx,ry=ty-cy,r=Math.max(0,1-(rx/ax)**2-(ry/ay)**2)**.67;
   const result={c:n,x:tx+(side-ry*tilt)*r,y:ty+(down+rx*tilt)*r,cx:cx+side,cy:cy+down,dx:side,dy:down,proc};
   poseCache.set(k,result);if(poseCache.size>POSE_LIMIT)poseCache.delete(poseCache.keys().next().value);
   return result;
 }
 function gripFX(ctx,i,h,pose,box,sheet,dir,dash){
   if(!pose||dash||reduced.matches)return;
   const dirX=dirCos[dir],x=box[0]+pose.cx*box[2]/sheet.w,y=box[1]+pose.cy*box[3]/sheet.h;
   const capsule=capsuleInk(ctx,i,h,pose,box,sheet,dir);
   if(h.lock>0&&!h.hasGripKick){
      const k=h.lock/.107;ctx.save();ctx.globalAlpha*=k*.81;
      ctx.strokeStyle='#c6fff2';ctx.lineWidth=.8;ctx.beginPath();
      for(let j=0;j<3;j++){const a=j*2*Math.PI/3+.12,r=2+3*(1-k),v=1.1+k;
        ctx.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);
        ctx.lineTo(x+Math.cos(a)*(r+v),y+Math.sin(a)*(r+v));
      }
      ctx.stroke();ctx.restore();
   }
   return capsule;
 }
 function contactRipple(ctx,i,p,h){
   if(!h.land||reduced.matches)return;
   const a=1-h.land/forearmProfiles[i].land,x=h.lx-p.x,y=h.ly-p.y;
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(h.dy,h.dx)*.24);
   // A short ground-level trace after a real dodge. It does not pull the body
   // backward or make normal walk/release re-trigger another landing.
   ctx.globalAlpha*=.28*(1-a);ctx.strokeStyle=colors[i];ctx.lineWidth=.85;
   ctx.beginPath();ctx.ellipse(0,0,10+10*a,2.65+3.6*a,0,.21,Math.PI-.26);ctx.stroke();
   ctx.globalAlpha*=.72;ctx.beginPath();ctx.ellipse(0,0,10+10*a,2.65+3.6*a,0,Math.PI+.21,TAU-.26);ctx.stroke();ctx.restore();
 }

 function intendedLook(a,p,look,speed,dash,hand,legacy){
   if(!look)return {at:legacy,by:'legacy',gun:p.angle};
   const stale=!look.drive||speed<23;
   const direct=look.aim||look.mouse&&look.held;
   const movedCursor=look.mouse&&a.cursorX!=null&&
     Math.hypot(look.mx-a.cursorX,look.my-a.cursorY)>.75;
   a.cursorX=look.mouse?look.mx:null;a.cursorY=look.mouse?look.my:null;
   if(hand.realShot)a.shotAngle=p.angle;
   const gun=(hand.left>0&&a.shotAngle!=null)?a.shotAngle:p.angle;
   let at=a.targetAngle,by='hold';
   if(dash&&Math.hypot(p.dashDx||0,p.dashDy||0)>.1){at=Math.atan2(p.dashDy,p.dashDx);by='dash';}
   else if(hand.realShot){at=gun;by='shot';}
   else if(direct||movedCursor){at=p.angle;by=direct?'aim':'cursor';}
   else if(look.firing&&hand.left>.068&&a.shotAngle!=null){at=gun;by='recoil';}
   else if(!stale){at=Math.atan2(p.vy,p.vx);by='travel';}
   if(!Number.isFinite(at))at=a.yaw;
   a.targetAngle=at;
   return {at,by,gun};
 }

 // A pose-to-pose bridge with unchanged eight-facing drawings. A first actual
 // shot or dodge cancels the turn bridge instead of waiting for its animation.
 const cuts=[
   {inTurn:.027,mid:.035,next:.030,launch:.047,catch:.041,land:.064,style:'汐鲸·先压后踏'},
   {inTurn:.030,mid:.044,next:.036,launch:.055,catch:.048,land:.079,style:'星龙·展身长收'},
   {inTurn:.022,mid:.032,next:.025,launch:.041,catch:.036,land:.056,style:'星猫·短步点地'},
   {inTurn:.031,mid:.041,next:.032,launch:.050,catch:.046,land:.072,style:'绯语·扣脚并步'}
 ];
 function bridgeTurn(i,q,a,near,dt,kind,hand,dash){
   const r=cuts[i];q.cool=Math.max(0,(q.cool||0)-dt);
   const ordinary=kind==='travel'&&!hand.realShot&&!hand.wasLoad&&!dash&&!reduced.matches;
   if(q.bridge){
     const b=q.bridge,age=b.age+=dt,phaseTotal=r.inTurn+r.mid+r.next;
     if(!ordinary||Math.abs(wrap((near-b.to)*STEP))>STEP+.03){
       // Releasing movement halfway through a pivot must settle the cel
       // already on screen, not snap to the abandoned destination.
       if(kind==='hold'&&!dash){
         q.at=a.direction*STEP;q.gap=0;q.want=a.direction;
       }
       q.bridge=null;q.cool=.132;return false;
     }
     if(age>=phaseTotal){
       a.direction=b.to;q.bridge=null;q.cool=.126;q.gap=0;q.want=near;return true;
     }
     q.bridge.tag=age<r.inTurn?'压脚换向':age<r.inTurn+r.mid?'转髋带步':'换脚接跑';
     a.direction=age<r.inTurn?b.from:age<r.inTurn+r.mid?b.mid:b.to;
     q.gap=0;q.want=near;return true;
   }
   const arc=wrap((near-a.direction)*STEP);
   if(!ordinary||!a.stepMoving||a.visual<64||q.cool||q.back||Math.abs(arc)<STEP*2.98)return false;
   if(Math.abs(wrap(q.at-a.direction*STEP))<STEP*2.92)return false;
   const right=q.phase>pace[i][1];
   const side=Math.abs(arc)>Math.PI-.07?(right?-1:1):Math.sign(arc);
   q.bridge={age:0,from:a.direction,to:near,mid:safeDir(a.direction+side*2),right,tag:'压脚换向'};
   q.gap=0;q.want=near;return true;
 }
 function poseCut(i,a,p,visual,hand,dash,reload,look,step,dt){
   if(!look||reduced.matches)return null;
   const c=cuts[i],s=a.cutClock??={dash:false,after:0,elapsed:0,left:false};
   if(dash){
     if(!s.dash){s.elapsed=0;s.left=visual.state.phase<pace[i][1];s.after=0;}
     s.dash=true;s.elapsed+=dt;
     // Same game timer and same movement trajectory; the support and landing
     // shapes are selected independently as original opaque cel poses.
     const age=Math.max(s.elapsed,.22-p.dashTimer);
     if(hand.realShot)return {key:6,protect:'闪避端枪'};
     if(age<c.launch)return {key:5,protect:'蹬地'};
     if(p.dashTimer<=c.catch)return {key:5,protect:'触地前收腿'};
     return {key:6,protect:'贴地掠步'};
   }
   if(s.dash){s.dash=false;s.after=c.land;s.elapsed=0;}
   if(s.after>0){
     s.after=Math.max(0,s.after-dt);
     if(hand.realShot||reload||look.firing||look.held||look.aim){s.after=0;return null;}
     const gone=c.land-s.after;
     if(gone<c.land*.55)return {key:5,protect:'落地压稳'};
     if(s.after>0){
       const key=visual.state.drive?(s.left?1:3):0;
       return {key,protect:'落地回重'};
     }
   }
   const b=visual.state.bridge;
   if(!b||hand.realShot||reload)return null;
   if(b.tag==='压脚换向')return {key:5,turn:b.tag};
   if(b.tag==='转髋带步')return {key:b.right?3:1,turn:b.tag};
   return {key:b.right?1:3,turn:b.tag};
 }

 function inkedOrientation(i,a,p,look,dt,dash,hand,speed){
   const q=a.inkOrientation??=( {at:a.targetAngle,gap:0,want:a.direction,hold:0,idleFor:0,phase:a.phase,drive:false,aim:false,back:false,mx:NaN,my:NaN,poseAge:0} );
   if(look.drive&&speed>32)q.drive=true;
   else if(!look.drive||speed<20)q.drive=false;
   if(look.aim&&look.pressure>.213)q.aim=true;
   else if(!look.aim||look.pressure<.162)q.aim=false;
   const mouseMove=look.mouse&&Math.hypot(look.mx-q.mx,look.my-q.my)>.95;
   q.mx=look.mouse?look.mx:NaN;q.my=look.mouse?look.my:NaN;
   const wantsGun=q.aim||look.held||look.firing||mouseMove||hand.realShot;
   const forward=q.drive?Math.atan2(p.vy||0,p.vx||0):q.at;
   let kind='hold';
   if(wantsGun){
     q.at=p.angle;q.hold=.159;kind='aim';
   }else{
     q.hold=Math.max(0,q.hold-dt);
     if(dash&&q.hold<=0&&Math.hypot(p.dashDx||0,p.dashDy||0)>.1){q.at=Math.atan2(p.dashDy,p.dashDx);kind='dash';}
     else if(q.drive&&q.hold<=0){q.at=forward;kind='travel';}
   }
   const turning=bridgeTurn(i,q,a,safeDir(Math.round(q.at/STEP)),dt,kind,hand,dash);
   const near=safeDir(Math.round(q.at/STEP)),dist=Math.abs(wrap(q.at-a.direction*STEP)),dirGap=Math.abs(wrap(a.direction*STEP-near*STEP));
   if(turning){q.gap=0;q.want=a.direction;}
   else if(near===a.direction||dist<STEP*.5+.091&&!hand.realShot){q.gap=0;q.want=near;}
   else{
     q.gap=near===q.want?q.gap+dt:dt;q.want=near;
     // All headings are the studio's registered 2D still/running drawings.
     // Choose a single new pose after a deliberate turn; never roll through
     // irrelevant whole-body sectors merely because a shot fired.
     const need=kind==='aim'?.049:dirGap>STEP*1.4?.028:.074;
     if(reduced.matches||hand.realShot||q.gap>=need||dash&&dirGap>STEP*1.1){
       a.direction=near;q.gap=0;q.poseAge=0;
     }
   }
   q.poseAge+=dt;a.targetAngle=q.at;a.yaw=q.at;a.turnBeat=false;
   const against=Math.cos(wrap(forward-a.direction*STEP));
   if(!q.drive||against>-.32||q.bridge)q.back=false;
   else if(against<-.59)q.back=true;
   return {at:q.at,gun:wantsGun||hand.left>.063?p.angle:q.at,by:kind,back:q.back,state:q};
 }
 // Body and gun share the original registered pose. Only the choice/timing of
 // whole poses and the inherited stride cels are altered by this controller.
 const kickRhythm=[
   {single:.071,chain:.185,carry:.099,set:.067,change:.064},
   {single:.091,chain:.205,carry:.117,set:.082,change:.076},
   {single:.057,chain:.172,carry:.084,set:.055,change:.054},
   {single:.080,chain:.194,carry:.104,set:.074,change:.069}
 ];
 function contactBand(i,phase){
   const c=pace[i][1],r=Math.min(phase,1-phase),l=Math.abs(phase-c);
   return r<.071?'a':l<.073?'b':null;
 }
 function stridePose(i,phase,action,reverse){
   const w=pace[i],j=phase<w[0]?0:phase<w[1]?1:phase<w[2]?2:3;
   const a=j?w[j-1]:0,b=j===3?1:w[j];
   return [1+j,action,Math.min(footBins-1,Math.max(0,Math.floor((phase-a)/Math.max(.001,b-a)*footBins)))];
 }
 function inkedGait(i,a,step,before,q,dt,dash,moving){
   const s=q.state,r=kickRhythm[i],dir=q.back?-1:1;
   let [key,action,bin]=step;
   const distance=(a.phase-before+1)%1;
   s.moveBlend??={back:q.back,want:q.back,age:0,settle:null,coast:false,step:key};
   const k=s.moveBlend;
   if(reduced.matches||dash){
     k.settle=null;k.coast=false;k.was=false;k.age=0;k.back=q.back;
     k.tag=dash?'掠步':'站定';return step;
   }
   const walk=key>=1&&key<=4&&a.stepMoving;
   const was=k.was;k.was=walk;
   const inContact=contactBand(i,s.phase);
   if(!s.drive && was&&!k.coast && k.step>=1&&k.step<=4){
     const lead=k.back?-1:1,edge=pace[i][1],p=s.phase;
     const dist=(x)=>(1+lead*(x-p))%1;
     const d0=dist(0),d1=dist(edge);
     const rem=Math.min(d0,d1);
     // Travel may have already finished; at most the remainder of this
     // half-footstep is drawn, and only once for this release.
     k.settle=inContact?null:{from:p,delta:lead*Math.min(.20,rem),t:0,span:r.set,
                               action:action==='跑动'?'跑动':'走动'};
     k.coast=true;
   }
   if(s.drive && k.coast){k.settle=null;k.coast=false;}
   if(s.drive){
     if(k.back===q.back)k.age=0;
     else{
       k.age=(k.want===q.back?k.age:0)+dt;
       if(!was||inContact||k.age>=r.change){k.back=q.back;k.age=0;}
     }
     k.want=q.back;
   }
   // The former immediate reset when the stick went neutral undid the rear
   // foot motion on the first soft-braking frame. Preserve it through contact.
   if(k.settle){
     const c=k.settle;c.t+=dt;
     const u=cl(c.t/c.span);
     s.phase=(c.from+c.delta*ease(0,1,u)+1)%1;
     if(u<1){k.tag='落脚前收';const v=stridePose(i,s.phase,c.action,k.back);k.step=v[0];return v;}
     k.settle=null;
   }
   if(walk&&(!k.coast||s.drive)){
     s.phase=(s.phase+(k.back?-distance:distance)+1)%1;
     k.tag=k.back?'后撤步':'顺步';
     const v=stridePose(i,s.phase,action,k.back);k.step=v[0];return v;
   }
   if((k.coast||!moving)&&key!==6){
     k.tag=k.coast?'站稳':'站定';k.step=0;
     if(action!=='闪避后轻收')return [0,'站定'];
   }
   k.tag=action;k.step=key;
   return [key,action,bin];
 }
 function nativeStance(i,a,cell,visual,p,hand,beat,moving,dash,reload,fire,look,dt){
   const r=kickRhythm[i],q=visual.state,
         s=q.stance??={until:0,edge:0,marked:-1,brace:false,phase:'站定',serial:0};
   if(dash||moving||q.moveBlend?.tag==='落脚前收'||reduced.matches){
     s.until=0;s.edge=0;s.brace=false;s.phase=dash?'闪避':q.moveBlend?.tag||'顺步';
     if(dash)return beat.cell===6?6:cell;
     return cell;
   }
   if(reload){
     s.until=0;s.edge=0;s.brace=false;
     const z=hand.loadProgress;
     if(z>.23&&z<.72){s.phase='换弹合步';return 5;}
     s.phase=z>=.72?'换弹端回':'换弹预备';return cell;
   }
   if(s.edge>0)s.edge=Math.max(0,s.edge-dt);
   if(s.until>0)s.until=Math.max(0,s.until-dt);
   if(hand.realShot&&hand.fireSerial!==s.marked){
     s.marked=hand.fireSerial;
     if(!s.brace){s.serial++;s.edge=r.single;s.brace=true;}
     // 28-round normal weapon has an interval under this paint-only hold.
     // A single click gets a short recovery; a held burst does not alternate
     // the painted shoulder or feet to the regular standing pose per round.
     s.until=Math.max(s.until,r.chain);
   }
   const trigger=look.firing||look.held||(look.aim&&look.pressure>.51);
   if(s.brace&&(s.until<=0||!trigger&&s.edge<=0&&hand.left<=r.carry)){
     s.brace=false;s.phase='收稳';return cell;
   }
   if(s.brace){s.phase=hand.realShot?'击发':trigger?'连发架枪':'单发收劲';return 5;}
   s.phase=q.aim?'瞄准':s.phase==='收稳'?'站稳':'站定';
   return cell;
 }
 const INK_EXIT=true;
 // The painted departure track is deliberately separate from state.bullets.
 // Never change a simulation position, velocity, collision, cooldown or damage.
 const inkFlight=new WeakMap(),inkNewest=new WeakMap();
 function noteBubble(b,p,t,skin){
   if(p.weapon?.id!=='bubble_smg'||!anyClassic(skin)||b?.fromRemote||b?.type!=='SMG')return;
   const q={p,at:t,launch:[b.x,b.y],angle:p.angle,first:null,art:null,debug0:false};
   inkFlight.set(b,q);inkNewest.set(p,q);
 }
 function paintedMouth(p,t,skin,box,sheet,img,a,frame,key,tag,marker){
   const s=inkNewest.get(p);
   if(!s||s.art||t-s.at>.092)return;
   const px=p.x+box[0],py=p.y+20+box[1],kx=box[2]/sheet.w,ky=box[3]/sheet.h;
   const mx=marker?px+tag[2]*kx:null,my=marker?py+tag[3]*ky:null;
   s.art={skin,key,dir:a.direction,box:[px,py,kx,ky],mx,my,
          dirVisible:marker,mask:marker?null:frame?.data||wholeInk(regularRole(skin),img,sheet,a.direction,key),w:sheet.w,h:sheet.h};
 }
 function stillMasked(q,x,y,r){
   const {box,w,h,mask}=q;
   if(!mask)return false;
   const [sx,sy,kx,ky]=box,k=r+.78;
   const lx=cl(Math.floor((x-k-sx)/kx),0,w-1),rx=cl(Math.ceil((x+k-sx)/kx),0,w-1);
   const ly=cl(Math.floor((y-k-sy)/ky),0,h-1),ry=cl(Math.ceil((y+k-sy)/ky),0,h-1);
   if(x+k<sx||x-k>sx+kx*w||y+k<sy||y-k>sy+ky*h)return false;
   const square=k*k;
   for(let cy=ly;cy<=ry;cy++)for(let cx=lx;cx<=rx;cx++){
     if(mask[(cy*w+cx)*4+3]<100)continue;
     if(((cx+.5)*kx+sx-x)**2+((cy+.5)*ky+sy-y)**2<=square)return true;
   }
   return false;
 }
 function inkShow(ctx,b,t){
   const q=inkFlight.get(b);
   if(!q||!q.art||t-q.at>.102)return false;
   const a=q.art,age=Math.max(0,t-q.at);
   
   const debug=(x,y,hide,stage)=>{
     if(!log.bubbleCheck)return;
     log.bubbleCheck.push({stamp:q.at,draw:t,angle:q.angle,body:a.dir,key:a.key,skin:a.skin,visible:a.dirVisible,mouth:[a.mx,a.my],
       native:[b.x,b.y],original:q.launch,screen:[x,y],hidden:hide,stage,vel:[b.vx,b.vy],dmg:b.damage,radius:b.radius,alive:b.distLeft});
   };
   if(!INK_EXIT){debug(b.x,b.y,false,'原版');return false;}
   if(!q.first){
     q.first=[b.x,b.y];
     const mag=Math.hypot(b.vx,b.vy)||1;
     q.ux=b.vx/mag;q.uy=b.vy/mag;
     q.ox=a.dirVisible?(a.mx+q.ux*2.15-b.x):0;
     q.oy=a.dirVisible?(a.my+q.uy*2.15-b.y):0;
   }
   if(!a.dirVisible){
     // Rear-facing art has no painted launcher. The real bullet is untouched;
     // its white rim becomes visible only once clear of the opaque painted head.
     if(stillMasked(a,b.x,b.y,b.radius)){
       debug(b.x,b.y,true,'背影遮挡');return true;
     }
     q.reveal??=t;
     if(t-q.reveal>.039){debug(b.x,b.y,false,'已离开背影');return false;}
     const u=ease(0,.035,t-q.reveal);
     drawInkedBubble(ctx,b,b.x,b.y,b.radius*(.58+.42*u),q.ux,q.uy,5*u,1.35+1.05*u,.75+.25*u);
     debug(b.x,b.y,false,'背影外露');return true;
   }
   const traveled=Math.hypot(b.x-q.first[0],b.y-q.first[1]);
   const u=cl(traveled/34);
   if(u>=1){debug(b.x,b.y,false,'原弹道');return false;}
   const carry=1-ease(0,1,u),x=b.x+q.ox*carry,y=b.y+q.oy*carry;
   const growth=ease(0,.78,u),radius=b.radius*(.55+.45*growth);
   // No long costume motif/fixed tail before the bubble has left the barrel.
   // The short paint stroke is clamped to the real mouth-side of the head of
   // this same bubble; every subsequent physics/collision sample is unaffected.
   const tx=x-a.mx,ty=y-a.my,div=Math.hypot(tx,ty)||1;
   const len=Math.min(3+16*growth,Math.max(0,div-radius*.80));
   drawInkedBubble(ctx,b,x,y,radius,tx/div,ty/div,len,1.35+1.05*growth,.87+.13*growth);
   debug(x,y,false,'出膛');
   return true;
 }
 function drawInkedBubble(ctx,b,x,y,r,ux,uy,l,w,alpha){
   ctx.save();
   if(l>.5){
     ctx.strokeStyle=b.color;ctx.lineWidth=r*1.15;ctx.lineCap='round';ctx.globalAlpha*=.44*alpha;
     ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-ux*l,y-uy*l);ctx.stroke();
   }
   ctx.restore();ctx.save();
   ctx.globalAlpha*=alpha;ctx.fillStyle='#fff';ctx.strokeStyle=b.color;ctx.lineWidth=w;
   ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.stroke();ctx.restore();
 }

 function actEase(i,a,p,visual,hand,stage,dash,reload,look,dt){
   if(!look||reduced.matches)return null;
   const q=visual.state, last=a.flowCels??={brace:false,settle:0,side:0};
   const brace=q.stance?.brace===true,wasBrace=last.brace;last.brace=brace;
   const shot=hand.realShot||p.muzzleFlash>.018;
   if(shot||dash||reload)last.settle=0;
   else if(wasBrace&&!brace)last.settle=[.092,.11,.078,.095][i];
   else last.settle=Math.max(0,last.settle-dt);
   if(shot)return null;
   const B=(family,u,title)=> ({family,bin:cl(Math.round(u*12)/2,.5,5.5),title});
   if(dash){
     const age=a.cutClock?.elapsed||0,c=cuts[i],take=Math.max(.025,c.launch);
     if(stage?.protect==='蹬地'&&age/take<.92)return B(1,ease(0,1,age/take),'压低蹬地');
     if(stage?.protect==='贴地掠步'&&age<take+.055)return B(2,ease(take,take+.055,age),'掠步展开');
     if(stage?.protect==='触地前收腿')return B(2,ease(0,c.catch,p.dashTimer),'伸脚接地');
     return null;
   }
   if(stage?.protect==='落地压稳')return B(1,.68+ease(0,cuts[i].land*.55,cuts[i].land-(a.cutClock?.after??0))*.29,'落地缓冲');
   if(stage?.protect==='落地回重')return B(1,ease(0,cuts[i].land*.45,a.cutClock?.after??0)*.7,'收回站稳');
   if(reload&&!q.drive){
     const z=hand.loadProgress;
     if(z>.02&&z<.23)return B(1,ease(.02,.23,z),'降身换弹');
     if(z>.72&&z<.94)return B(1,1-ease(.72,.94,z),'换弹端回');
   }
   const mh=a.motion;
   if(mh?.hit>0&&!dash&&!reload&&!q.drive&&!q.aim&&!hand.hasGripKick&&!stage){
     const u=1-mh.hit/roleMotion[i].hit,peak=[.27,.41,.21,.34][i],
       d=u<peak?ease(0,peak,u):1-ease(peak,1,u);
     if(d>.085)return B(i===2?0:1,d*[.73,.89,.90,.65][i],['护肩稳步','沉身卸力','撤足再踩','并膝收势'][i]);
   }
   if(last.settle>0&&!q.drive&&!q.aim)return B(1,1-ease(0,.11,.11-last.settle),'收枪回稳');
   if(stage?.turn==='压脚换向')return B(1,.56,'压脚换向');
   return null;
 }
 function draw(ctx,p,id,t,travelFacing=false,look=null){
   if(!anyClassic(id)||!p||p.weapon?.id!=='bubble_smg'||!Number.isFinite(p.angle)||!Number.isFinite(p.x)||!Number.isFinite(p.y))return false;
   const i=regularRole(id),sheet=drawSet[i],img=atlas[i];
   if(!img.src)img.src=img.motionSrc;
   if(!img.complete||!img.naturalWidth)return false;
   const speed=Math.hypot(p.vx||0,p.vy||0),moving=speed>15,dash=p.dashTimer>0,reload=p.reloadTimer>0,fire=p.muzzleFlash>0;
   const nativeAim=p.angle,travel=moving?Math.atan2(p.vy||0,p.vx||0):nativeAim;
   let aim=nativeAim;
   const chosen=dash?Math.atan2(p.dashDy||0,p.dashDx||0):travelFacing&&moving&&!reload&&!fire?travel:aim;
   let a=S.get(p);
   if(!a){const initial=look&&!look.drive&&!look.aim&&!look.held?Math.PI/2:chosen;
      a={t,x:p.x,y:p.y,yaw:initial,targetAngle:initial,direction:safeDir(Math.round(initial/STEP)),flipHold:0,phase:0,want:0,wantFor:0,visual:0,good:0,rest:0,stop:0,land:0,peak:0,stepMoving:false,wasDash:false,reloadMax:p.reloadTimer||1};S.set(p,a);}
   const dt=cl(t-a.t,0,.060);a.t=t;
   const lastDir=a.direction,before=a.stepMoving,phase0=a.phase;
   let step=gait(i,a,p,dt,speed,dash,reload);
   const hand=handling(i,a,p,dt,dash,fire,reload);
   const visual=look?inkedOrientation(i,a,p,look,dt,dash,hand,speed):intendedLook(a,p,look,speed,dash,hand,dash?chosen:(hand.left>0||reload||hand.aimReturn>0?aim:chosen));
   aim=visual.gun;
   if(!look&&!turnContact(i,a,dt,visual,hand,dash))selectFacing(a,visual.at,dt,fire,dash);
   if(look)step=inkedGait(i,a,step,phase0,visual,dt,dash,moving);
   const [cell,action,between]=step;
   const beat=authoredBeat(i,a,p,actionClock(i,a,p,dt,dash,visual,look,hand,moving,lastDir,before),dash,hand);
   const keepWhole=!!look&&(visual.state.hold>0||hand.realShot||hand.wasLoad);
   const stance=look?nativeStance(i,a,cell,visual,p,hand,beat,moving,dash,reload,fire,look,dt):cell;
   const stage=poseCut(i,a,p,visual,hand,dash,reload,look,step,dt);
   const flow=actEase(i,a,p,visual,hand,stage,dash,reload,look,dt);
   const ink=stage?.key??stance;
   const stride=!stage&&between&&ink===cell?footCel(i,img,sheet,a.direction,cell,between):null;
   // Optional intermediates touch the legs only. The original painted face,
   // arms and launcher are never stretched, patched, or overlaid here.
   const special=!stage&&!keepWhole&&!(look&&visual.state.moveBlend?.coast)&&beat.bin?jointBeat(i,img,sheet,a.direction,beat.family,beat.bin):null;
   const frame=(flow?jointBeat(i,img,sheet,a.direction,flow.family,flow.bin):null)||special||(ink===cell?stride:null);
   const key=frame?frame.near:ink;
   if(!moving&&!dash)warmFootCels(i,img,sheet,a.direction);
   const drawKey=frame?frame.near:key,tag=sheet.frames[a.direction][drawKey],scale=sizes[i]/sheet.figure;
   ctx.save();ctx.translate(p.x,p.y+20);
   modelGround(ctx,i,a,drawKey,scale,dt,dash);contactRipple(ctx,i,p,hand);
   if(dash&&!reduced.matches){
     ctx.save();const s=ease(.03,.18,p.dashTimer);
     for(let k=1;k<=2;k++){
       ctx.globalAlpha=(.20-k*.04)*s;
       const u=7+8*k;
       E(ctx,-(p.dashDx||0)*u,-(p.dashDy||0)*u,14-k*2,2.6,colors[i]);
     }
     ctx.restore();
   }
   if(p.hurtFlash>0){
     ctx.save();ctx.globalAlpha*=cl(p.hurtFlash*1.8,0,.48);ctx.strokeStyle='#da506f';ctx.lineWidth=1.25;
     ctx.beginPath();ctx.ellipse(0,1,19,5.75,0,0,TAU);ctx.stroke();ctx.restore();
   }
   // Unbroken source image. All limbs and the held item are painted into the same cel.
   const x0=-sheet.w*scale/2,y0=-sheet.floor*scale;
   const box=rasterRect(ctx,x0,y0,sheet.w*scale,sheet.h*scale);
   const grip=look||regular[id]?null:seatedGrip(i,img,sheet,tag,a.direction,drawKey,p,hand,dash,frame,beat);
   ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='medium';
   if(regular[id]){
     const source=frame?frame.data:wholeInk(i,img,sheet,a.direction,drawKey);
     const fabric=wardrobeLooks(id,source,sheet.w,sheet.h,a.direction,frame?'p'+frame.index:drawKey);
     ctx.drawImage(fabric,0,0,sheet.w,sheet.h,...box);
   }else{
     // Isolate the selected cel before resampling. At the two atlas edges
     // touched by opaque art, a filter cannot mix in the neighboring pose.
     const art=(grip||frame)?.c||nativeTile(i,img,sheet,a.direction,drawKey);
     ctx.drawImage(art,0,0,sheet.w,sheet.h,...box);
   }
   ctx.restore();const capsule=gripFX(ctx,i,hand,grip,box,sheet,a.direction,dash);
   if(beat.cast&&beat.gesture>.38&&grip&&!reduced.matches){
     // One small hand accent keyed to the native cast, not another screen effect.
     const ax=box[0]+grip.cx*box[2]/sheet.w,ay=box[1]+grip.cy*box[3]/sheet.h;
     ctx.save();ctx.globalAlpha*=.53*beat.gesture;const q=1+beat.gesture*1.45;
     E(ctx,ax,ay,q,q*.75,motionColors[i]);ctx.restore();
   }
   const marker=tag[2]!=null&&Math.abs(wrap(aim-a.direction*STEP))<.65;
   const fallback=false;
   if(look)paintedMouth(p,t,id,box,sheet,img,a,frame,drawKey,tag,marker);
   // Back-facing original art occludes its launcher. Do not paste a fake
   // hand or muzzle light on top of the hair in that sector.
   const recent=look?inkNewest.get(p):null;
   const clear=recent?.art?.dir===a.direction&&t-recent.at<.043&&
     Math.abs(wrap(recent.angle-aim))<(STEP*.65);
   const visible=((INK_EXIT&&look&&!look.preview)?clear:(fire||hand.realShot))&&marker;
   if(visible){
      // A hidden launcher never gets a pretend muzzle stuck on the torso. For a
      // real shot during a boundary, use the native projectile start as its cue.
      const fx=marker?box[0]+(grip?.x??tag[2])*box[2]/sheet.w:Math.cos(aim)*24,
            fy=marker?box[1]+(grip?.y??tag[3])*box[3]/sheet.h:Math.sin(aim)*24-20;
      ctx.save();ctx.translate(fx,fy);ctx.rotate(INK_EXIT&&look&&!look.preview?recent.angle:aim);
      const burn=INK_EXIT&&look&&!look.preview?1-ease(.004,.042,t-recent.at):ease(0,.060,p.muzzleFlash),strength=fallback?.64:1;
      ctx.globalAlpha*=(INK_EXIT&&look?(.17+.83*burn):(.26+.73*burn))*strength;
      ctx.fillStyle=colors[i];ctx.scale((.78+burn*.22)*(fallback?.78:1),.7+.3*burn);ctx.fill(blast);
      E(ctx,2.6,0,2.2,.92,'#fff7db');ctx.restore();
   }
   let fxDrawn=false,fxAge=null;
   if(look&&marker&&costumeStudio[id]&&!winterModelDefs[id]){
     const stamp=look.preview?p.noteAt:recent?.at;
     const dirOK=look.preview||recent?.art?.dir===a.direction&&Math.abs(wrap(recent.angle-aim))<STEP*.50;
     const age=Number.isFinite(stamp)?t-stamp:-1,kind=costumeStudio[id];
     if(dirOK&&age>=0&&age<=kind.life){
       const mx=box[0]+tag[2]*box[2]/sheet.w,my=box[1]+tag[3]*box[3]/sheet.h;
       ctx.save();ctx.translate(mx,my);ctx.rotate(look.preview?aim:recent.angle);
       fxDrawn=shootCostumeInk(ctx,id,age);fxAge=age;ctx.restore();
     }
   }
   if(reload){
      const k=cl(1-p.reloadTimer/Math.max(p.reloadTimer,a.reloadMax));ctx.fillStyle='rgba(24,34,62,.81)';
      ctx.fillRect(-17,-sizes[i]-7,34,4);ctx.fillStyle='#7ae6ef';ctx.fillRect(-16,-sizes[i]-6,Math.max(1,k*32),2);
   }
   if(p.shield>0){
      ctx.save();ctx.globalAlpha*=.24;ctx.strokeStyle=colors[i];ctx.lineWidth=1.35;ctx.beginPath();ctx.ellipse(0,0,22,7,0,0,TAU);ctx.stroke();ctx.restore();
   }
   const x=ctx.getTransform();probe={ctx,x:x.e,y:x.f,id,cell,dir:a.direction};
   ctx.restore();
   log.draws++;
   log.last={id,x:p.x,y:p.y,aim:nativeAim,gunAim:aim,intent:visual.by,lookAt:visual.at,yaw:Math.PI/2-a.yaw,render:'whole-cels',artMode:'native-outline-painted',drawMode:'one-complete-frame',
     step:a.phase,moving,renderedDirection:a.direction,directionAngle:a.direction*STEP,frame:cell,rasterCel:cell>=1&&cell<=4?(cell-1)*footBins+(between||0):-1,afterDraw:!!stride,action,playBeat:beat.shape||beat.mode||action,bodyBeat:beat.shape||null,armBeat:beat.mode||hand.stage,fromCel:drawKey,turnBeatNative:stage?.turn??null,touchdown:stage?.protect??null,transitionStyle:cuts[i].style,motionIndex:special?.index??null,craftedFrame:!!frame&&frame.index>=3000,roleStyle:silhouettes[i].title,poseWord:beat.authored||null,bodyPaint:look?'native-ink':'legacy',backStep:look?!!visual.state.moveBlend?.back:!!visual.back,footContact:visual.state?.moveBlend?.tag??null,burstPose:visual.state?.stance?.phase??null,burstSerial:visual.state?.stance?.serial??0,inkDirection:a.direction*STEP,quietPose:keepWhole,inkKey:drawKey,poseStock:!!look,armedNative:marker,pivotPhase:a.turnContact?.phase??null,pivotIndex:a.turnContact?.serial??0,capsule:capsule||null,skillStamp:beat.log?.skillStamp??0,hurtStamp:beat.log?.hurtStamp??0,careStamp:beat.log?.careStamp??0,fire,mode:reload?'reload':dash?'dash':moving?(speed>=125?'run':'walk'):'idle',
     handAction:hand.stage,shotIndex:hand.fireSerial,reloadPhase:hand.loadProgress,loadIndex:hand.readyEvent,ammo:hand.ammo,landIndex:hand.landSerial,gripX:grip?.dx||0,gripY:grip?.dy||0,gripPixels:grip?.proc||0,
     muzzleDrawn:visible,returnAim:hand.aimReturn,loadedNow:hand.loadedNow,simultaneous:hand.both,firstDodgeShot:hand.early,turnWait:!!a.turnBeat,dashing:dash,loading:reload,realShot:hand.realShot,
     weaponLayer:'painted-with-hands',costumePass:regular[id]?.mark??null,studioFx:fxDrawn?costumeStudio[id].hit:null,studioFxAge:fxAge,scale,actorLayers:1,aimQuantized:false,muzzleVisible:marker,raster:[x.a*box[2],x.d*box[3],x.a*box[0]+x.e,x.d*box[1]+x.f]};
   return true;
 }
 return {draw,noteBubble,inkShow,warm:()=>{for(const im of atlas)if(!im.src)im.src=im.motionSrc;}};
})();
