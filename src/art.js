// ==================== 动漫画风鲸鱼娘 SVG 立绘 & Canvas 卡通渲染 ====================
const WinterWardrobe=(()=>{
 const defs=[
 ['azure','汐鲸','归航雪铃',{coat:'#21476b',coatTrim:'#e6eef1',ribbon:'#bd485a'}],
 ['gpt_lotus','星龙','霜枝祈愿',{coat:'#dbe1f7',coatTrim:'#a5bce5',ribbon:'#746294'}],
 ['gem_star','星猫','礼匣夜巡',{coat:'#365b53',coatTrim:'#edddb8',ribbon:'#b94658'}],
 ['claude_amber','绯语','冬夜星札',{coat:'#783746',coatTrim:'#ffe2a7',ribbon:'#593b35'}]];
 const themeKey='whale.action.holiday.theme.v1';
 let enabled=true;
 try{enabled=localStorage.getItem(themeKey)!=='base'}catch{}
 const root=typeof document==='undefined'?null:document.documentElement;
 const quiet=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
 root?.classList.toggle('snowtide',enabled);
 function reflect(){
  if(!root)return;
  root.classList.toggle('snowtide',enabled);
  for(const b of document.querySelectorAll('[data-winter-toggle]')){
   b.setAttribute('aria-pressed',String(enabled));
   b.querySelector('span').textContent=enabled?'主题：圣诞':'主题：原版';
   b.setAttribute('aria-label',enabled?'主题：圣诞，切换原版':'主题：原版，切换圣诞');
   b.title=enabled?'切回原版主题':'启用深海雪铃主题';
  }
 }
 function toggle(){
  enabled=!enabled;try{localStorage.setItem(themeKey,enabled?'winter':'base')}catch{}
  reflect();
  globalThis.dispatchEvent(new CustomEvent('season-change'));
 }
 function init(){reflect()}
 const wrap=(s)=>enabled?{...s,...(defs.find(q=>q[0]===s.id)?.[3]||{})}:s;
 function fill(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function rr(g,x,y,w,h,r,fill,edge=null,th=2){
  g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();
  if(edge){g.strokeStyle=edge;g.lineWidth=th;g.stroke();}
 }
 function gift(g,x,y,w,h,col){
  const r=Math.min(4,h*.23),mini=w<12;
  rr(g,x+3,y+3,w,h,r,'#18344170');
  rr(g,x,y,w,h,r,col,'#253645',mini?1.3:2.7);
  rr(g,x+2,y+2,w-4,Math.max(1,h*.20),2,'#fff6e042');
  fill(g,'#e5bd7b',x+(w>>1)-1,y+1,mini?2:3,h-2);
  fill(g,'#e5bd7b',x+1,y+(h>>1)-1,w-2,mini?2:3);
 }
 function tree(g,x,y,c){
  g.save();g.translate(x,y);
  g.fillStyle='#0e27334c';g.beginPath();g.ellipse(2,15,38,11,0,0,Math.PI*2);g.fill();
  rr(g,-18,8,36,10,4,'#46615d','#253645',2.6);
  rr(g,-4,-24,8,33,2,'#805c4a','#253645',2.4);
  for(let j=0;j<3;j++){
   const r=31-j*7,yy=8-j*15;
   g.beginPath();g.moveTo(-r+5,yy);
   g.quadraticCurveTo(-r-2,yy-1,-r+2,yy-6);g.quadraticCurveTo(-14,yy-12,-4,yy-25);
   g.quadraticCurveTo(0,yy-29,5,yy-23);g.quadraticCurveTo(15,yy-11,r-2,yy-6);
   g.quadraticCurveTo(r+2,yy-1,r-5,yy);g.quadraticCurveTo(2,yy+5,-r+5,yy);g.closePath();
   g.fillStyle=(c?.cols||['#427468','#548d7d','#679d8d'])[j];g.strokeStyle='#274354';g.lineWidth=2.6;g.fill();g.stroke();
   g.strokeStyle='#cadddf';g.lineWidth=3;g.lineCap='round';g.beginPath();
   g.moveTo(-r+8,yy-4);g.quadraticCurveTo(-r+13,yy-4,-r+18,yy-7);g.stroke();
   for(const k of [-1,1]){g.fillStyle=k>0?'#e18f98':'#f2c77e';g.beginPath();g.arc(k*(r-9),yy-2,3.2,0,Math.PI*2);g.fill();}
  }
  g.beginPath();for(let j=0;j<8;j++){const a=j*Math.PI/4-Math.PI/2,r=j%2?3.6:9,x=Math.cos(a)*r,y=-53+Math.sin(a)*r;j?g.lineTo(x,y):g.moveTo(x,y)}
  g.closePath();g.strokeStyle='#ca9e5b';g.lineWidth=1.2;g.stroke();g.fillStyle='#ffe8a6';g.fill();
  gift(g,-40,9,18,12,'#ad5864');gift(g,25,10,18,13,'#4c7772');g.restore();
 }
 const mapSet={
  shallow_station:{cols:['#688f75','#89aa82','#a8c2a0'],base:'#47624a',tag:'#eaba73',kind:'coral'},
  frost_dock:{cols:['#427468','#548d7d','#679d8d'],base:'#46615d',tag:'#f2c77e',kind:'tree'},
  abyss_ruins:{cols:['#566b8a','#6f87a1','#8298b0'],base:'#3a496a',tag:'#dfc091',kind:'beacon'},
  corn_valley:{cols:['#6b8260','#869f71','#a0b688'],base:'#505c48',tag:'#f3d480',kind:'tree'}
 };
 function makeLayout(s){
  const m=s.map,colors=mapSet[s.mapDef.id];if(!colors)return {props:[],lights:[]};
  const occ=(x,y,d)=>m.containers.some(c=>Math.hypot(c.x-x,c.y-y)<d+20)
   ||(m.exits||m.extractZones||[]).some(c=>Math.hypot(c.x-x,c.y-y)<d+65);
  const walls=m.walls,props=[];
  const anchors=[{x:m.spawn.x,y:m.spawn.y,w:340,h:245,entry:true},...(m.rooms||[]).slice(0,20)];
  for(let j=0;j<anchors.length;j++){
   const r=anchors[j],x=r.entry?r.x:r.x+r.w*.5,y=r.entry?r.y:r.y+r.h*.5;
   const points=r.entry?[[119,-66],[117,57],[-105,-62],[-105,57]]:[[r.w*.28,-r.h*.29],[-r.w*.28,-r.h*.29],[r.w*.28,r.h*.29],[-r.w*.28,r.h*.29]];
   for(const [dx,dy] of points){
    const a=Math.round(x+dx),b=Math.round(y+dy);
    if(a<44||a>m.W-44||b<60||b>m.H-30||occ(a,b,28)||props.some(p=>Math.hypot(a-p.x,b-p.y)<125))continue;
    if(walls.some(w=>a+31>w.x&&a-31<w.x+w.w&&b+18>w.y&&b-48<w.y+w.h))continue;
    props.push({x:a,y:b,kind:j===0||j%2===0?colors.kind:'parcel'});break;
   }
   if(props.length>=8)break;
  }
  const lights=walls.filter(w=>w.w>=60&&w.h>=9&&w.y>35).map(w=>({a:Math.round(w.x+8),b:Math.round(w.y+6),c:Math.round(Math.min(w.x+w.w-8,w.x+171))}));
  return {props,lights,colors,entry:{x:m.spawn.x,y:m.spawn.y}};
 }
 function lamp(g,x,y,c,alpha){
  g.save();g.globalAlpha=alpha;
  rr(g,x-9,y-11,18,22,4,'#4e5e6b','#25353e',2.2);
  rr(g,x-6,y-8,12,15,3,c);
  rr(g,x-4,y-7,4,12,2,'#fff4c1a0');
  fill(g,'#a78355',x-1,y-8,2,15);
  g.restore();
 }
 function branchProp(g,x,y,c,kind){
  g.save();g.translate(x,y);
  g.fillStyle='#192f4450';g.beginPath();g.ellipse(0,10,34,9,0,0,Math.PI*2);g.fill();
  rr(g,-20,6,40,9,4,c.base,'#263b4b',2);
  const shapes=kind==='beacon'?[[-5,6,-18,-31,-27,-35],[2,4,3,-33,9,-50],[7,3,16,-19,26,-27]]:[[-3,4,-19,-19,-27,-31],[0,5,-6,-21,0,-48],[4,4,18,-17,24,-36]];
  for(let i=0;i<shapes.length;i++){
   const [a,b,d,e,f,h]=shapes[i];g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(d,e,f,h);g.lineCap='round';g.strokeStyle='#253c4a';g.lineWidth=9;g.stroke();g.strokeStyle=c.cols[i];g.lineWidth=5;g.stroke();lamp(g,f,h+2,c.tag,.98);
  }
  gift(g,-31,11,16,11,'#955363');g.restore();
 }
 function winterMap(g,s,b){
  if(!enabled||!s?.map)return;
  const set=s.snowtideDecor||(s.snowtideDecor=makeLayout(s));
  const motion=!quiet.matches&&!document.body.classList.contains('perf-low');
  const time=motion?s.time:0;
  if(set.entry){
   const {x,y}=set.entry;
   if(x+110>b.l&&x-110<b.r&&y+60>b.t&&y-80<b.b){
    g.save();g.translate(Math.round(x),Math.round(y));
    // The station trim is decorative: away from the central entry marker and the retreat path.
    for(const dx of [-52,52]){
     if(x+dx-15<10||x+dx+15>s.map.W-10)continue;
     const flicker=motion?.81+.14*Math.sin(time*2.4+dx*.12):.93;
     const halo=g.createRadialGradient(dx,-38,2,dx,-38,28);
     halo.addColorStop(0,'#e9bf7540');halo.addColorStop(1,'#e9bf7500');
     g.fillStyle=halo;g.fillRect(dx-28,-66,56,56);
     rr(g,dx-6,-46,12,19,3,'#37545a','#273d4b',2);
     lamp(g,dx,-43,set.colors.tag,flicker);
    }
    g.restore();
   }
  }
  for(const prop of set.props){
   const {x,y,kind}=prop;if(x+60<b.l||x-60>b.r||y+25<b.t||y-68>b.b)continue;
   if(kind==='tree')tree(g,x,y,set.colors);
   else if(kind==='parcel'){gift(g,x-21,y+3,25,16,'#985564');gift(g,x+7,y+8,17,12,'#487069');}
   else branchProp(g,x,y,set.colors,kind);
   for(let j=0;j<12;j++){const dx=(j*31)%77-38,dy=(j*13)%19+8;fill(g,j%3?'#bbd9e733':'#e0eff760',x+dx,y+dy,j%4===0?4:2,2);}
  }
  for(const w of set.lights){
   const {a,b:h,c}=w;if(c<b.l||a>b.r||h<b.t||h>b.b)continue;
   g.strokeStyle='#345f53';g.lineWidth=3;g.beginPath();g.moveTo(a,h);g.quadraticCurveTo((a+c)/2,h+13,c,h);g.stroke();
   for(let i=a+7;i<c-3;i+=14){
    const p=(i-a)/(c-a),y=h+Math.round(26*p*(1-p))+2,k=(i-a)>>3,light=motion?.72+.28*Math.sin(time*2.6+k*1.22+a):1;
    const color=k%3===0?'#f7d388':k%3===1?'#d87b82':'#87bbaf';
    g.save();g.globalAlpha=light;rr(g,i,y,5,5,2,color,'#24343b',1.2);
    if(motion&&k%3===0){g.globalAlpha=light*.18;rr(g,i-2,y-2,9,9,4,color);}
    g.restore();
   }
  }
 }
 function accessory(g,p,s,bob){
  if(!enabled||!defs.some(q=>q[0]===s.id))return;
  g.save();g.translate(p.x,p.y+bob);g.rotate(0.03);
  const trim='#f4ece2',low='#c8c5ca',gold='#f0c874',red='#9f445a',ink='#312937';
  if(s.id==='azure'){fill(g,ink,-12,-1,23,7);fill(g,trim,-11,0,21,4);fill(g,low,-10,4,18,2);fill(g,red,-3,4,7,4);fill(g,gold,-1,6,3,3);}
  if(s.id==='gpt_lotus'){fill(g,'#a2acd7',-12,2,24,5);fill(g,trim,-10,0,20,3);fill(g,'#9985ca',-1,3,3,8);fill(g,'#eef4fc',13,-17,6,2);fill(g,'#eef4fc',15,-19,2,6);}
  if(s.id==='gem_star'){fill(g,ink,-12,-1,23,7);fill(g,'#e0d9d2',-11,0,21,4);fill(g,red,-4,4,9,3);fill(g,gold,-1,5,3,3);gift(g,-18,6,9,9,'#7a3f52');}
  if(s.id==='claude_amber'){fill(g,'#d7ac76',-9,1,19,4);fill(g,trim,-8,0,17,2);fill(g,red,6,2,6,6);fill(g,gold,8,4,2,2);}
  g.restore();
 }
 return {defs,wrap,winterMap,accessory,init,toggle,get enabled(){return enabled}};
})();

const FestiveCloth=(()=>{
 const milk='#fff2df',cream='#e3c9ac',dark='#372d3f',gold='#efc47e',pale='#fff8eb';
 const seal='#a24955',pine='#43775e',berry='#b93f55';
 const paths=new Map();
 const P=(d,f,l=dark,w=2.5)=>({d,f,l,w});
 const E=(x,y,r,f,l=dark,w=2)=>({x,y,r,f,l,w});
 // Canonical cap paths match across the lobby and the small articulated raid rig.
 // The horn and ear roots are outside the shorter brims for the two silhouettes that need clearance.
 const caps={
  noel_whale:[
   // Rounded back seam and low cuff wrap drawn as part of the same knitted volume.
   P('M63 55Q58 54 60 48Q68 33 77 32L82 47L78 61Q67 64 64 61Z','#a63850',dark,2.3),
   P('M63 57Q76 51 93 51Q117 48 139 53L148 58L143 64Q126 62 115 65Q100 64 91 68Q77 66 64 69Z','#223657a5','none'),
   P('M66 52Q62 43 69 33Q76 22 90 17Q104 12 117 17Q130 19 142 29Q150 36 157 39Q171 44 180 37Q181 45 175 52Q169 59 159 58Q149 57 139 50Q126 45 116 52Z','#b73c53',dark,2.55),
   P('M74 37Q80 27 94 23Q111 18 122 24Q110 23 101 29Q90 33 82 42Z','#e43f58','none'),
   P('M77 36Q86 26 100 23Q109 22 113 23Q98 27 86 36Z','#f28186','none'),
   P('M128 30Q138 36 148 44Q156 51 171 47Q165 55 154 53Q141 50 134 42Z','#932c45','none'),
   P('M65 50Q81 47 98 46Q113 43 131 45Q145 46 153 52Q155 59 149 64Q144 66 139 64Q134 66 128 64Q119 65 111 64Q106 66 99 64Q93 66 84 65Q77 67 71 65Q65 65 62 59Q60 55 65 50Z','#fff3df','#382a3c',2.4),
   P('M65 57Q71 62 81 61Q94 63 107 60Q119 60 129 59Q142 60 151 55L149 61Q137 63 128 63Q116 65 105 63Q94 66 83 65Q67 66 65 57Z','#dcc6ae','none'),
   P('M68 53Q78 50 85 50M96 49Q112 47 124 48','#fff7eb','none'),
   P('M173 39Q176 35 181 37Q186 35 190 41Q194 45 190 50Q190 54 184 55Q180 58 175 54Q168 54 168 48Q166 44 173 39Z','#fff3df',dark,2.2),
   P('M170 47Q175 51 181 50Q185 50 189 47Q189 51 185 53Q178 56 173 51Z','#dcc6ae','none')
  ],
  noel_dragon:[
   P('M89 46Q92 28 101 16Q110 5 124 11Q132 13 139 20Q150 19 155 28Q160 35 152 39Q147 42 141 38Q134 34 127 32L132 48Z','#8f75bd',dark,2.8),
   P('M99 27Q103 15 114 14Q124 12 133 20Q122 18 118 23Q113 28 112 35Z','#bcaae3','none'),
   P('M126 28Q143 23 151 29Q153 33 148 36L141 32L130 34Z','#6e539c','none'),
   P('M87 45Q103 41 117 42Q129 41 139 45Q146 51 140 59Q130 62 125 60L117 62 110 61 102 62 96 60 90 61Q84 56 87 45Z',pale,dark,2.7),
   P('M90 55Q110 57 121 55L140 54','none','#c8c6ea',2.25),
   P('M150 29Q153 28 157 30Q162 28 165 33Q168 36 166 40Q168 45 163 48Q161 51 155 48Q151 49 149 44Q145 41 147 36Z',pale,dark,2.5),
   P('M152 44q6 3 11-2','none','#c8c6ea',1.4),
   P('M103 30l5 4 5-4-4 6 4 6-5-4-5 3 2-5Z','#e4dbff','none')
  ],
  noel_cat:[
   // Low velvet cap: good space above each ear and a soft folded crown, not a tall hook.
   P('M73 55Q94 50 126 48Q142 51 149 56L146 62Q127 58 111 63Q93 62 80 66Z','#3c295b94','none'),
   P('M77 54Q71 45 77 37Q84 25 96 19Q109 12 126 15Q143 19 153 29Q162 36 170 34Q175 37 172 42Q165 48 157 45Q148 43 141 39L135 50Z','#ae3c59',dark,2.6),
   P('M86 41Q91 29 105 23Q117 18 128 22Q116 21 107 27Q100 33 95 41Z','#e9798a','none'),
   P('M128 25Q141 27 150 36Q159 42 168 39Q165 45 157 43Q146 40 138 36Z','#8e2f4d','none'),
   P('M78 48Q93 46 105 45Q118 43 136 45Q145 45 150 51Q151 56 147 60Q142 63 136 60Q130 62 122 61Q115 63 106 62Q100 64 93 62Q86 65 79 62Q72 62 73 55Q73 51 78 48Z','#fff0df',dark,2.35),
   P('M77 56Q86 60 96 58Q108 59 119 57L133 58Q141 58 148 54L145 59Q136 62 128 60Q117 62 108 61Q97 63 87 62Q78 64 77 56Z','#dac2b3','none'),
   P('M129 48l3 5 3-4m-19 1 3 5 3-4','none','#ceae9e',.9),
   P('M163 32Q166 28 170 30Q174 29 178 34Q182 37 179 42Q180 46 175 47Q170 51 165 47Q159 48 157 42Q155 37 163 32Z','#fff0df',dark,2.2),
   P('M158 41Q166 47 174 44L178 41Q177 46 172 47Q165 49 161 45Z','#dac2b3','none')
  ],
  noel_scribe:[
   P('M73 48Q80 25 101 14Q119 5 133 17Q143 26 147 32Q159 38 174 28Q179 35 176 44Q171 54 154 54Q146 55 139 47L136 54Z','#a94362',dark,2.8),
   P('M92 24Q108 10 122 15Q128 18 130 26Q116 21 109 30Q99 37 87 37Z','#e28590','none'),
   P('M130 29Q148 44 164 39Q168 37 172 35Q168 47 157 49Q143 49 137 42Z','#893554','none'),
   P('M74 45Q88 42 105 43Q120 41 138 44Q147 46 146 54Q146 58 142 61L136 60 131 62 125 61 119 62 111 60 104 62 99 61 92 63 85 61 80 62 73 60Q68 54 74 45Z',pale,dark,2.9),
   P('M75 55Q92 57 107 55Q120 55 143 55','none',cream,2.25),
   P('M173 30Q177 27 181 30Q186 31 187 37Q190 40 186 44Q183 49 177 47Q172 49 168 44Q165 40 168 35Q169 31 173 30Z',pale,dark,2.45),
   P('M169 43Q177 47 185 41','none',cream,1.5),
   P('M117 46l5-6 6 5-4 7-7-2Z',gold,dark,1.45)
  ]
 };
 // Each coat has its own silhouette and front closure, with native hips and sleeves preserved.
 const coats={
  noel_whale:[
   P('M76 149Q109 145 144 149Q149 166 151 187L156 201Q124 207 112 207L106 200 100 207Q84 209 64 201L69 182Z','#a24056',dark,3.2),
   P('M75 162Q88 170 106 162L106 176Q91 180 71 174Z','#c75c6c','none'),
   P('M145 151L129 156 116 172 114 188 103 188 103 175 87 156 76 151Q72 155 75 162Q82 169 93 176L99 192Q108 194 117 192L127 175Q140 166 146 161Z',milk,dark,2.5),
   P('M66 196Q84 204 101 201L106 197 113 202Q134 204 155 195L156 202Q129 212 113 208L106 203 101 209Q83 212 64 202Z',milk,dark,2.2),
   P('M70 184h23l-1 4H70Zm55 0h23v4h-23Z','#244968',dark,1.4),
   P('M78 173l5-1m54 1l6 1m-71 21 16 4m47 0 14-4','none','#e9b984',2.15),
   E(95,180,1.9,gold,'#89434e',.8),E(121,180,1.9,gold,'#89434e',.8),
   P('M105 167Q104 161 110 160Q116 161 115 167l2 4h-14Z',gold,dark,1.6),E(110,172,1.8,'#b5794a',dark,.8)
  ],
  noel_dragon:[
   P('M79 149Q110 144 141 149Q145 168 152 186L155 207Q110 215 64 206L68 182Z','#dcd7f5',dark,3.0),
   P('M79 149L105 154 111 170 117 154 141 148Q148 157 157 189L129 183 120 175 116 194 102 194 94 176 85 186 63 190Q71 154 79 149Z','#867ab0',dark,2.8),
   P('M79 149Q89 149 100 158L110 166 119 157Q131 149 141 148L145 154Q133 157 124 164L110 174 96 166Q87 159 76 157Z',pale,dark,1.8),
   P('M65 190L85 185 95 178M125 178L136 185 156 190M71 204Q110 211 149 204','none','#faf1fc',2.7),
   P('M103 176L110 172 117 176 110 182Z','#9acee3','#544d84',1.6),
   P('M108 180v15m4-15v13','none','#ede4f4',1.9),
   P('M75 187l4 3 4-4m52 0l5 4 4-3','none','#a9cde3',1.9),
   P('M77 198l2-4 2 4 4 1-4 1-2 3-2-3-4-1Z M137 199l2-4 2 4 4 1-4 1-2 3-2-3-4-1Z','#f7f2ff','none')
  ],
  noel_cat:[
   P('M82 148Q110 147 138 148l5 23-2 9 12 19-13 4-10-2-20 4-16-3-15 2-12-6 13-17-2-10Z','#ad475c',dark,3.0),
   P('M79 150q13-2 31 6l29-7 6 22-6 12-11-1-17 5-18-5-12 0-6-11Z','#427a60',dark,2.7),
   P('M77 151q16 2 25 8l8 6 9-7 22-8 3 8-24 11-10 5-12-5-22-10Z',milk,dark,1.65),
   P('M72 193l15 6 11-2 13 4 16-4 12 2 11-6m-65-6-2 11m12-10-1 9m32-9 1 10m13-12 3 10','none','#ed9a93',1.75),
   P('M80 181Q110 190 141 181','none','#d7bd73',2.4),
   P('M81 166l5 7 5-4m38 0l6 4 5-7','none','#b1d5af',1.9),
   P('M110 166q-12-6-15 1l4 7 11-3 9 6 5-5-2-7Z','#7cab8b',dark,1.7),
   P('M108 170l2-4 2 4 5 1-5 2-2 4-2-4-4-2Z','#f1c87a',dark,1.05)
  ],
  noel_scribe:[
   P('M78 150Q110 144 144 151L146 177 160 207Q109 216 60 206L70 185Z','#f7e7cd',dark,3.15),
   P('M80 150L103 152 110 160 117 152 141 149Q153 155 151 178L145 184 128 185 110 172 93 185 74 184 67 178Q70 153 80 150Z','#975066',dark,3.0),
   P('M75 156q13 3 24 15l11 5 13-7q11-11 24-13l3 5-23 14-17 7-18-7-20-14Z','#f7e5c8',dark,1.8),
   P('M78 188q14 1 26 2h12q18-1 26-7L144 192Q127 200 109 199 92 196 77 194Z','#793e45',dark,1.8),
   P('M68 201Q106 210 153 203','none','#d6a873',2.7),
   P('M81 193l2 5m56-6-1 6','none','#e8b57f',1.9),
   P('M105 190Q112 185 117 190q1 5-5 7-5 0-7-4Z','#bb5360','#793e45',1.2),
   P('M109 191l5-1m-4 4 3-1','none','#ffc88c',1.0)
  ]
 };
 const shortXml=(v)=>v.d
  ? '<path d="'+v.d+'" fill="'+v.f+'" stroke="'+v.l+'" stroke-width="'+v.w+'"/>'
  : '<circle cx="'+v.x+'" cy="'+v.y+'" r="'+v.r+'" fill="'+v.f+'" stroke="'+v.l+'" stroke-width="'+v.w+'"/>';
 function group(id,kind,parts){
  return '<g data-noel-'+kind+'="'+id+'" stroke-linecap="round" stroke-linejoin="round">'+parts.map(shortXml).join('')+'</g>';
 }
 function bootsSvg(s){
  return [-1,1].map(d=>'<g transform="translate('+(110+21*d)+' 196)"><path d="M-10 2h20v16q-1 6-12 6h-2q-6-2-6-7Z" fill="'+s.boot+'" stroke="'+dark+'" stroke-width="2.8"/><path d="M-10 3q10 1 20-1l-1 5q-9 3-19 0Z" fill="'+milk+'" stroke="'+cream+'" stroke-width="1.4"/><path d="M-5 11h10M-4 15h7" stroke="'+gold+'" stroke-width="1.35" stroke-linecap="round"/></g>').join('');
 }
 const cap=s=>group(s.id,'cap',caps[s.id]);
 const coat=s=>bootsSvg(s)+group(s.id,'coat',coats[s.id]);
 const book='<g transform="translate(45,161) rotate(-13)" data-noel-book="true" stroke-linejoin="round"><rect x="-16" y="-17" width="30" height="35" rx="4" fill="#774449" stroke="#392b35" stroke-width="2.7"/><path d="M10-13v25H-9l-3-25Z" fill="#edd7b3" stroke="#583747" stroke-width="1.2"/><path d="M-10-10Q-2-13 8-10V5H-10Z" fill="#fbefda" stroke="#b79b78" stroke-width="1.1"/><path d="M-8-8-1-3 6-8" fill="none" stroke="#b57f65" stroke-width="1.2"/><circle cx="-1" cy="-2.5" r="2.7" fill="#ae475c"/></g>';
 function paint(g,list){
  g.lineCap=g.lineJoin='round';
  for(const v of list){
   let q;
   if(v.d){q=paths.get(v.d);if(!q){q=new Path2D(v.d);paths.set(v.d,q);}}
   else{q=new Path2D();q.arc(v.x,v.y,v.r,0,Math.PI*2);}
   if(v.f!=='none'){g.fillStyle=v.f;g.fill(q);}
   if(v.l!=='none'){g.strokeStyle=v.l;g.lineWidth=v.w;g.stroke(q);}
  }
 }
 function canvasCap(g,s,m,a){
  const fitted=s.id==='noel_whale'||s.id==='noel_cat';
  // This is already inside tiltHead(), so a fitted brim inherits exactly the hair attachment.
  g.save();g.translate(fitted?Math.cos(a)*.45:0,-28.0);
  if(!fitted)g.rotate((m.tiltRad/5||0));
  g.scale(.353,.35);g.translate(-110,-53);paint(g,caps[s.id]);g.restore();
 }
 function canvasCoat(g,s){
  g.save();g.translate(0,-1);g.scale(.347,.343);g.translate(-110,-151);paint(g,coats[s.id]);g.restore();
 }
 return {cap,coat,book,canvasCap,canvasCoat};
})();

const Art = (() => {
  function getSkin(skinId) {
    return SKINS.find(s => s.id === skinId) || SKINS[0];
  }

  // The lobby and the raid share the same expressions and movement beats.
  const poses={
    azure:         ['提裙招手',3.4, 5,-26,  9,  8,1.02,  0,'wave'],
    butler:        ['抚胸行礼',4.5,-7, 18, 27,  4, .82, -7,'bow'],
    sakura:        ['侧身比心',2.6, 9, 26,-38, 10,1.00,  6,'petal'],
    aurora:        ['踏月浮游',4.1,-5, 14,-24,  6, .86,  0,'moon'],
    royal:         ['昂首屈膝',3.8, 4,-13, 19,  7, .92, -4,'crown'],
    gpt_lotus:     ['舒袖凝神',5.0, 6, 28,-16,  6, .94,  3,'lotus'],
    gpt_eclipse:   ['侧目蓄势',3.6,-8,-22, 13,  9, .72,-12,'flame'],
    gem_star:      ['探头摆尾',2.9,11, 34, 10, 11,1.04,  8,'star'],
    diva: ['拨弦听潮',3,0,0,0,1,1,0,'diva'],
    gem_candy:     ['猫爪蹦跳',2.2,-9, 32,-30, 12,1.08,  4,'heart'],
    claude_amber:  ['低头阅卷',4.8, 8,-10, 30,  7, .89,  6,'page'],
    claude_crimson:['挥袖号令',3.2,-4, 45,-10,  8, .76, -9,'seal']
  };
  function profile(s){
    const [label,period,tilt,left,right,pace,openness,slant,key]=poses[s.id]||poses[s.baseSkinId]||poses.azure;
    return {label:s.holiday?'节日礼服 · '+label:label,period,tilt,left,right,pace,openness,slant,key};
  }
  function motion(s,t,moving,dash){
    const a=profile(s),phase=t*2*Math.PI/a.period;
    const sin=Math.sin, cos=Math.cos, wave=sin(phase), pulse=Math.max(0,wave)**4;
    const step=sin(t*a.pace), stride=moving?step:0;
    const flying=a.key==='moon'||a.key==='lotus';
    const spring=a.key==='heart'||a.key==='petal';
    const runningLift=flying?1.6*step-2:1.4-(spring?4.5:3)*Math.abs(step);
    let lift=wave, nod=wave, lean=0, wrist=wave;
    switch(a.key){
      case 'wave': wrist=sin(phase*3)*pulse; lean=wave*1.3;break;
      case 'bow': lift=3*pulse; nod=pulse; lean=2*pulse; wrist=-pulse;break;
      case 'petal': lift=-Math.abs(wave)*2;lean=2*wave;nod=sin(phase*2);break;
      case 'moon': lift=3*wave;nod=cos(phase);wrist=-wave;break;
      case 'crown': lift=2*pulse-1;nod=-cos(phase);lean=-pulse;break;
      case 'lotus': lift=2*cos(phase);wrist=sin(phase+.8);break;
      case 'flame': lean=2*pulse;nod=pulse;wrist=-pulse;break;
      case 'star': lean=2.4*wave;nod=sin(phase+.6);wrist=sin(phase*2);break;
      case 'heart': lift=-4*pulse;nod=cos(phase);wrist=sin(phase*2);break;
      case 'page': nod=pulse;lift=1.6*pulse;wrist=cos(phase);break;
      case 'seal': wrist=2*pulse;lean=-1.5*pulse;nod=-wave;break;
    }
    return {...a,phase,wrist,lean:dash?4:moving?1:lean,
      bob:dash?2:moving?runningLift:lift,
      tiltRad:(dash?12:moving?stride*4:a.tilt*nod)*Math.PI/180,
      stride:flying?stride*.35:stride,tail:sin((moving?t*a.pace:phase*2)-.5)*(a.key==='star' ? .54:.29)};
  }
  function pupil(key){
    switch(key){
      case 'wave': return 'M-4 1Q-2 -2 0 1T4 1Q1 6 -4 1';
      case 'bow': return 'M0 -5L3 0L0 5L-3 0Z';
      case 'petal':return 'M0 4Q-8 -1 -3 -4Q0 -5 0 -2Q1 -5 4 -4Q7 -1 0 4';
      case 'moon': return 'M2 -5A5 5 0 1 0 5 2Q-3 3 2 -5';
      case 'crown':return 'M-5 -3L-2 0L0 -4L2 0L5 -3L4 3H-4Z';
      case 'lotus':return 'M0 4Q-6 0 -4 -3L-1 0L0 -5L1 0L4 -3Q6 0 0 4';
      case 'flame':return 'M0 5Q-5 2 -1 -5Q0 -1 3 -2Q5 2 0 5';
      case 'star':return 'M0 -6L1 -1L6 0L1 1L0 6L-1 1L-6 0L-1 -1Z';
      case 'heart':return 'M0 4C-10 -2 -3 -7 0 -3C3 -7 10 -2 0 4';
      case 'page':return 'M-4 -3L0 -1L4 -3V2L0 4L-4 2Z';
      case 'seal':return 'M-1 -5H1V-1H4V1H1V5H-1V1H-4V-1H-1Z';
    }
  }
  let portraitSeq = 0;
  function renderWhalePortraitSVG(skinId = 'azure', mood = 'default') {
    const s = getSkin(skinId);
    if(s.id==='diva')return Diva.portrait();
    const pose=profile(s);
    const heroId = s.heroId || 'whale';
    const irisPairs=heroId==='gemini'&&typeof StarEyes!=='undefined'?StarEyes.pairs[s.baseSkinId||s.id]:null;
    const expr = (!mood || mood === 'default' || mood === 'happy') ? (s.defaultExpr || 'happy') : mood;
    const uid = 'w_' + s.id + '_' + expr + '_' + ++portraitSeq;

    let eyesMarkup = '';
    let mouthMarkup = '';
    let extraMarkup = '';

    const renderGlossyEye = (cx, cy, style = 'normal') => {
      const isSparkle = style === 'sparkle';
      const isWorried = style === 'worried';
      const isCombat = style === 'combat';
      const isCool = style === 'cool' || style === 'sharp';
      const isGentle = style === 'serene' || style === 'gentle';
      const ry = isCool ? 10.5 : isGentle ? 13.5 : 15.5;
      const irisRy = isCool ? 9.2 : isGentle ? 11.8 : 13.5;
      const j=cx<110?0:1,tint=irisPairs?.[j];
      return `
        <g transform="translate(${cx} ${cy}) rotate(${pose.slant*(cx<110?-1:1)}) scale(1 ${pose.openness}) translate(${-cx} ${-cy})">
          <ellipse cx="${cx}" cy="${cy + 1}" rx="15" ry="${ry}" fill="#ffffff"/>
          ${tint?'<g class="star-iris-light" data-iris="'+tint.name+'" data-side="'+(j?'left':'right')+'">':''}
          <ellipse cx="${cx}" cy="${cy + 1.5}" rx="12.2" ry="${irisRy}" fill="url(#${uid}_eye${tint?'_'+j:''})" ${tint?'stroke="'+tint.rim+'" stroke-width=".9"':''}/>
          <path d="M${cx - 8.5} ${cy + 4.5} Q${cx} ${cy + irisRy} ${cx + 8.5} ${cy + 4.5} Q${cx} ${cy + 8.5} ${cx - 8.5} ${cy + 4.5} Z" fill="${tint?.light||s.eyeLight}" opacity="${tint ? .66 : .95}"/>
          <ellipse cx="${cx}" cy="${cy + 0.5}" rx="5.0" ry="${isCool ? 4.8 : 6.0}" fill="#18223d"/>
          <path transform="translate(${cx+1} ${cy+1}) scale(.79)" d="${pupil(pose.key)}" fill="${tint?.glint||s.eyeLight}"/>
          ${isSparkle
            ? `<path d="M${cx} ${cy - 6} L${cx + 2.4} ${cy - 0.5} L${cx + 8} ${cy + 1.8} L${cx + 2.4} ${cy + 4} L${cx} ${cy + 9.5} L${cx - 2.4} ${cy + 4} L${cx - 8} ${cy + 1.8} L${cx - 2.4} ${cy - 0.5} Z" fill="#ffffff"/>`
            : ''}
          <ellipse cx="${cx - 5.2}" cy="${cy - 4.5}" rx="${tint?3.72:4.2}" ry="${tint?3.1:3.5}" transform="rotate(-18 ${cx - 5.2} ${cy - 4.5})" fill="#ffffff"/>
          <circle cx="${cx + 5.5}" cy="${cy + 5.8}" r="2.1" fill="#ffffff"/>
          <circle cx="${cx - 7.5}" cy="${cy + 2.8}" r="1.3" fill="#ffffff" opacity="0.9"/>
          ${tint?'</g>':''}
          ${isCool
            ? `<path d="M${cx - 17} ${cy - 4.5} L${cx + 17} ${cy - 4.5} C${cx + 12} ${cy - 11}, ${cx - 12} ${cy - 11}, ${cx - 17} ${cy - 4.5} Z" fill="#2b1e24"/>`
            : `<path d="M${cx - 16.5} ${cy - 1} C${cx - 14} ${cy - 17}, ${cx + 14} ${cy - 17}, ${cx + 16.5} ${cy - 1} C${cx + 12} ${cy - 11.5}, ${cx - 12} ${cy - 11.5}, ${cx - 16.5} ${cy - 1} Z" fill="#2b1e24"/>`}
          <path d="M${cx + (cx < 110 ? -15 : 15)} ${cy - 3} L${cx + (cx < 110 ? -18.5 : 18.5)} ${cy - 6.5}" stroke="#2b1e24" stroke-width="2.6" stroke-linecap="round"/>
          ${isWorried
            ? `<path d="M${cx - 9} ${cy - 17} L${cx + 9} ${cy - (cx < 110 ? 21 : 13)}" stroke="#2b1e24" stroke-width="2.6" stroke-linecap="round"/>`
            : isCombat || style === 'sharp'
              ? `<path d="M${cx - 11} ${cy - (cx < 110 ? 18 : 13)} L${cx + 11} ${cy - (cx < 110 ? 13 : 18)}" stroke="#2b1e24" stroke-width="3" stroke-linecap="round"/>`
              : style === 'smug'
                ? `<path d="M${cx - 10} ${cy - 17} Q${cx} ${cy - 22} ${cx + 10} ${cy - 16}" fill="none" stroke="#2b1e24" stroke-width="2.6" stroke-linecap="round"/>`
                : ''}
        </g>
      `;
    };

    if (expr === 'sparkle') {
      eyesMarkup = renderGlossyEye(84, 114, 'sparkle') + renderGlossyEye(136, 114, 'sparkle');
      mouthMarkup = `<path d="M101 124 Q110 140 119 124 Q110 126.5 101 124 Z" fill="#e86f7c" stroke="#2b1e24" stroke-width="2.4" stroke-linejoin="round"/><path d="M104.5 131 Q110 136 115.5 131" fill="#ffb3be"/>`;
      extraMarkup = `<g fill="#fde047" stroke="#f59e0b" stroke-width="1.3"><path d="M24 58 L27 66 L35 69 L27 72 L24 80 L21 72 L13 69 L21 66 Z"/><path d="M196 46 L198.5 52 L205 54.5 L198.5 57 L196 63 L193.5 57 L187 54.5 L193.5 52 Z"/></g>`;
    } else if (expr === 'cheer') {
      eyesMarkup = `<path d="M70 116 Q84 99 98 116" fill="none" stroke="#2b1e24" stroke-width="5" stroke-linecap="round"/><path d="M122 116 Q136 99 150 116" fill="none" stroke="#2b1e24" stroke-width="5" stroke-linecap="round"/>`;
      mouthMarkup = `<path d="M101 124 Q110 139 119 124 Q110 126 101 124 Z" fill="#e86f7c" stroke="#2b1e24" stroke-width="2.4" stroke-linejoin="round"/><path d="M105 131 Q110 135 115 131" fill="#ffb3be"/>`;
      extraMarkup = `<circle cx="28" cy="72" r="5" fill="#7dd3fc" opacity="0.9"/><circle cx="192" cy="64" r="4.5" fill="#fde047" opacity="0.95"/>`;
    } else if (expr === 'wink') {
      // 俏皮眨眼 Wink 表情（樱潮水手裙 / 蜜桃糖霜猫专属）
      eyesMarkup = renderGlossyEye(84, 114, 'sparkle') + `
        <path d="M122 114 Q136 102 150 114" fill="none" stroke="#2b1e24" stroke-width="4.6" stroke-linecap="round"/>
        <path d="M144 109 L152 104" stroke="#2b1e24" stroke-width="2.5" stroke-linecap="round"/>
      `;
      mouthMarkup = `
        <path d="M102 125 Q110 137 118 125 Q110 127 102 125 Z" fill="#e86f7c" stroke="#2b1e24" stroke-width="2.3" stroke-linejoin="round"/>
        <ellipse cx="112" cy="133" rx="4" ry="3.2" fill="#fda4af" stroke="#2b1e24" stroke-width="1.6"/>
      `;
      extraMarkup = `<path d="M188 64 L190.5 70 L197 72.5 L190.5 75 L188 81 L185.5 75 L179 72.5 L185.5 70 Z" fill="#fda4af" stroke="#f43f5e" stroke-width="1"/>`;
    } else if (expr === 'smug') {
      // 得意小虎牙傲娇自信笑（鎏金皇家女仆专属）
      eyesMarkup = renderGlossyEye(84, 114, 'smug') + renderGlossyEye(136, 114, 'smug');
      mouthMarkup = `
        <path d="M101 126 Q111 135 120 124" fill="none" stroke="#2b1e24" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M115 127 L117.5 132 L119.5 125.5 Z" fill="#ffffff" stroke="#2b1e24" stroke-width="1.4" stroke-linejoin="round"/>
      `;
      extraMarkup = `<path d="M26 60 L29 66 L35 68 L29 70 L26 76 L23 70 L17 68 L23 66 Z" fill="#fde047"/>`;
    } else if (expr === 'cat') {
      // 灵动猫嘴 :3 微笑（星猫 Gemini 专属）
      eyesMarkup = renderGlossyEye(84, 114, 'normal') + renderGlossyEye(136, 114, 'normal');
      mouthMarkup = `<path d="M100 126 Q105 133 110 126 Q115 133 120 126" fill="none" stroke="#2b1e24" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`;
      extraMarkup = `<path d="M24 54 L27 61 L34 64 L27 67 L24 74 L21 67 L14 64 L21 61 Z" fill="#c4b5fd"/><circle cx="192" cy="58" r="3.8" fill="#f0abfc"/>`;
    } else if (expr === 'serene' || expr === 'gentle') {
      // 温婉沉静浅笑（极光歌姬 / 白龙 GPT / 琥珀 Claude 专属）
      eyesMarkup = renderGlossyEye(84, 114, expr) + renderGlossyEye(136, 114, expr);
      mouthMarkup = `<path d="M103 127 Q110 133 117 127" fill="none" stroke="#2b1e24" stroke-width="2.6" stroke-linecap="round"/>`;
    } else if (expr === 'cool' || expr === 'sharp') {
      // 冷艳半眯 / 锐利智者笑（绯月墨龙 / 绯红执政官专属）
      eyesMarkup = renderGlossyEye(84, 115, expr) + renderGlossyEye(136, 115, expr);
      mouthMarkup = `<path d="M103 128 Q111 131 119 125" fill="none" stroke="#2b1e24" stroke-width="2.6" stroke-linecap="round"/>`;
    } else if (expr === 'worried') {
      eyesMarkup = renderGlossyEye(84, 115, 'worried') + renderGlossyEye(136, 115, 'worried');
      mouthMarkup = `<path d="M103 130 Q110 125 117 130" fill="none" stroke="#2b1e24" stroke-width="2.6" stroke-linecap="round"/>`;
      extraMarkup = `<path d="M168 92 Q175 105 168 110 Q161 105 168 92 Z" fill="#7dd3fc" stroke="#0284c7" stroke-width="1.6"/>`;
    } else if (expr === 'combat') {
      eyesMarkup = renderGlossyEye(84, 114, 'combat') + renderGlossyEye(136, 114, 'combat');
      mouthMarkup = `<path d="M103 128 Q110 133 117 127" fill="none" stroke="#2b1e24" stroke-width="2.6" stroke-linecap="round"/>`;
    } else {
      // 元气默认甜笑
      eyesMarkup = renderGlossyEye(84, 114, 'normal') + renderGlossyEye(136, 114, 'normal');
      mouthMarkup = `<path d="M102 124 Q110 137 118 124 Q110 126 102 124 Z" fill="#e86f7c" stroke="#2b1e24" stroke-width="2.3" stroke-linejoin="round"/><path d="M105.5 130 Q110 133.5 114.5 130" fill="#ffb3be"/>`;
    }

    // ==================== 4 位英雄 × 专属背饰/尾巴/头饰/服装 ====================
    let backDecorSVG = '';
    if(expr===s.defaultExpr){
      if(s.id==='butler') mouthMarkup='<path d="M102 127Q111 133 119 125" fill="none" stroke="#382537" stroke-width="2.5" stroke-linecap="round"/>';
      if(s.id==='gem_candy'){
        eyesMarkup=renderGlossyEye(84,114)+renderGlossyEye(136,114);
        mouthMarkup='<path d="M101 127Q105 132 110 127Q115 132 119 127Q110 145 101 127Z" fill="#ff8297" stroke="#402741" stroke-width="2"/>';
      }
      if(s.id==='aurora') mouthMarkup='<ellipse cx="110" cy="130" rx="3.8" ry="4.5" fill="#f48799" stroke="#50293c" stroke-width="2"/>';
      if(s.id==='claude_crimson') mouthMarkup='<path d="M103 129L117 128" stroke="#462332" stroke-width="2.7" stroke-linecap="round"/>';
    }
    let headwearSVG = '';
    let outfitSVG = '';
    let frontPropSVG = '';

    if (heroId === 'gpt') {
      // ===== 星龙 · GPT（C20/GPT 设定：双龙角、淡紫半透明龙翼、绒毛白龙尾、国风白仙裙、浮游小蓝团） =====
      backDecorSVG = `
        <!-- 半透明淡紫龙翼 -->
        <g opacity="0.92">
          <path d="M68 158 C34 134, 14 138, 12 162 C26 164, 34 176, 48 178 C56 174, 64 170, 72 170 Z"
                fill="${s.id === 'gpt_eclipse' ? '#4c1d95' : '#c7d2fe'}" stroke="#2b1e24" stroke-width="3" stroke-linejoin="round"/>
          <path d="M152 158 C186 134, 206 138, 208 162 C194 164, 186 176, 172 178 C164 174, 156 170, 148 170 Z"
                fill="${s.id === 'gpt_eclipse' ? '#4c1d95' : '#c7d2fe'}" stroke="#2b1e24" stroke-width="3" stroke-linejoin="round"/>
        </g>
        <!-- 毛茸茸修长龙尾 -->
        <g class="svg-tail-wag">
          <path d="M134 194 C168 196, 198 186, 204 160 C208 148, 194 146, 188 158 C182 174, 162 184, 134 182 Z"
                fill="${s.tail}" stroke="#2b1e24" stroke-width="3.4" stroke-linejoin="round"/>
          <circle cx="198" cy="154" r="10" fill="${s.tailBelly}" stroke="#2b1e24" stroke-width="2.6"/>
        </g>
      `;
      headwearSVG = `
        <!-- 优雅弯曲双龙角 -->
        <path d="M72 68 C58 46, 62 24, 78 20 C72 34, 76 48, 86 60 Z"
              fill="${s.id === 'gpt_eclipse' ? '#fbbf24' : '#e0e7ff'}" stroke="#2b1e24" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M148 68 C162 46, 158 24, 142 20 C148 34, 144 48, 134 60 Z"
              fill="${s.id === 'gpt_eclipse' ? '#fbbf24' : '#e0e7ff'}" stroke="#2b1e24" stroke-width="3.2" stroke-linejoin="round"/>
        <!-- 白樱花与紫云结头饰 -->
        <g transform="translate(64,74)">
          <circle cx="0" cy="-6" r="5" fill="#ffffff" stroke="#2b1e24" stroke-width="2"/>
          <circle cx="6" cy="0" r="5" fill="#e0e7ff" stroke="#2b1e24" stroke-width="2"/>
          <circle cx="-6" cy="0" r="5" fill="#e0e7ff" stroke="#2b1e24" stroke-width="2"/>
          <circle cx="0" cy="0" r="3" fill="${s.ribbon}"/>
        </g>
        <g transform="translate(156,74)">
          <circle cx="0" cy="-6" r="5" fill="#ffffff" stroke="#2b1e24" stroke-width="2"/>
          <circle cx="6" cy="0" r="5" fill="#e0e7ff" stroke="#2b1e24" stroke-width="2"/>
          <circle cx="-6" cy="0" r="5" fill="#e0e7ff" stroke="#2b1e24" stroke-width="2"/>
          <circle cx="0" cy="0" r="3" fill="${s.ribbon}"/>
        </g>
      `;
      outfitSVG = `
        <!-- 飘逸广袖小手 -->
        <!-- 素白小高跟 -->
        <rect x="84" y="196" width="20" height="24" rx="9" fill="#ffffff" stroke="#2b1e24" stroke-width="3"/>
        <rect x="116" y="196" width="20" height="24" rx="9" fill="#ffffff" stroke="#2b1e24" stroke-width="3"/>
        <path d="M84 210 H104 M116 210 H136" stroke="${s.coatTrim}" stroke-width="2.6"/>
        <!-- 国风盘扣仙裙 -->
        <path d="M76 154 Q110 148 144 154 L158 206 Q110 214 62 206 Z"
              fill="${s.coat}" stroke="#2b1e24" stroke-width="3.3" stroke-linejoin="round"/>
        <path d="M68 198 Q110 207 152 198" fill="none" stroke="${s.coatTrim}" stroke-width="3.2" stroke-linecap="round"/>
        <!-- 胸前淡紫中国结与流苏 -->
        <path d="M110 156 L118 166 L110 176 L102 166 Z" fill="${s.coatTrim}" stroke="#2b1e24" stroke-width="2.2"/>
        <line x1="110" y1="176" x2="110" y2="196" stroke="${s.ribbon}" stroke-width="3" stroke-linecap="round"/>
      `;
      frontPropSVG = `
        <!-- 设定图标志性浮游淡蓝微笑小光团！ -->
        <g transform="translate(186,66)">
          <circle cx="0" cy="0" r="14" fill="#93c5fd" stroke="#2b1e24" stroke-width="2.6"/>
          <circle cx="-4" cy="-4" r="4" fill="#e0f2fe" opacity="0.8"/>
          <ellipse cx="-4.5" cy="1" rx="2.1" ry="3.2" fill="#1e3a8a"/>
          <ellipse cx="4.5" cy="1" rx="2.1" ry="3.2" fill="#1e3a8a"/>
        </g>
      `;
    } else if (heroId === 'gemini') {
      // ===== 星猫 · Gemini（C06/Gemini 设定：毛绒大猫耳、紫粉渐变长卷发、毛绒大猫尾、星空四芒星短裙、白毛绒袜） =====
      backDecorSVG = `
        <!-- 毛茸茸大猫尾 -->
        <g class="svg-tail-wag">
          <path d="M132 194 C168 198, 198 184, 200 154 C202 140, 186 138, 182 152 C178 172, 160 182, 134 180 Z"
                fill="${s.tail}" stroke="#2b1e24" stroke-width="3.5" stroke-linejoin="round"/>
          <path d="M140 189 C166 189, 184 178, 191 158" fill="none" stroke="${s.tailBelly}" stroke-width="4" stroke-linecap="round" opacity="0.75"/>
        </g>
      `;
      headwearSVG = `
        <!-- 超大毛茸茸紫粉双猫耳 -->
        <path d="M56 80 L48 34 L88 54 Z" fill="${s.hairMain}" stroke="#2b1e24" stroke-width="3.4" stroke-linejoin="round"/>
        <path d="M58 72 L54 44 L80 56 Z" fill="#fbcfe8"/>
        <path d="M164 80 L172 34 L132 54 Z" fill="${s.hairMain}" stroke="#2b1e24" stroke-width="3.4" stroke-linejoin="round"/>
        <path d="M162 72 L166 44 L140 56 Z" fill="#fbcfe8"/>
        <!-- 右耳星空大蝴蝶结 + 四芒星 -->
        <g transform="translate(158,76) rotate(18)">
          <path d="M0 0 L-14 -8 L-11 8 Z M0 0 L14 -8 L11 8 Z" fill="${s.coat}" stroke="#2b1e24" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M0 -7 L2.5 -2 L8 0 L2.5 2 L0 7 L-2.5 2 L-8 0 L-2.5 -2 Z" fill="#fde047" stroke="#2b1e24" stroke-width="1.4"/>
        </g>
      `;
      outfitSVG = `
        <!-- 星空薄纱宽袖小手 -->
        <!-- 蓬蓬白毛绒袜套 + 紫蓝厚底小鞋 -->
        <rect x="81" y="194" width="24" height="20" rx="9" fill="#ffffff" stroke="#2b1e24" stroke-width="3"/>
        <rect x="115" y="194" width="24" height="20" rx="9" fill="#ffffff" stroke="#2b1e24" stroke-width="3"/>
        <rect x="82" y="210" width="22" height="11" rx="5" fill="#312e81" stroke="#2b1e24" stroke-width="2.6"/>
        <rect x="116" y="210" width="22" height="11" rx="5" fill="#312e81" stroke="#2b1e24" stroke-width="2.6"/>
        <!-- 深蓝星空四芒星短裙 + 白蕾丝裙边 -->
        <path d="M76 154 Q110 148 144 154 L156 198 Q110 208 64 198 Z"
              fill="${s.coat}" stroke="#2b1e24" stroke-width="3.3" stroke-linejoin="round"/>
        <path d="M67 194 Q80 203 94 196 Q110 205 126 196 Q140 203 153 194" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round"/>
        <!-- 胸口双子四芒星大蝴蝶结 -->
        <g transform="translate(110,168)">
          <path d="M0 0 L-16 -7 L-13 7 Z M0 0 L16 -7 L13 7 Z" fill="${s.ribbon}" stroke="#2b1e24" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M0 -8 L3 -2.5 L9 0 L3 2.5 L0 8 L-3 2.5 L-9 0 L-3 -2.5 Z" fill="#fef08a" stroke="#2b1e24" stroke-width="1.5"/>
        </g>
      `;
      frontPropSVG = `
        <!-- 漂浮双子四芒星 -->
        <path d="M26 92 L29 99 L36 102 L29 105 L26 112 L23 105 L16 102 L23 99 Z" fill="#c4b5fd" stroke="#2b1e24" stroke-width="1.8"/>
      `;
    } else if (heroId === 'claude') {
      // ===== 绯语 · Claude（C01/Claude 设定：暖橘红卷发、黑金十字缎带、米白蕾丝宫廷裙+深棕束腰、手捧星象古书） =====
      backDecorSVG = `
        <!-- 优雅双橘黑宫廷飘带 -->
        <g class="svg-tail-wag">
          <path d="M138 176 C164 182, 186 192, 194 210 L176 214 C168 198, 152 190, 134 188 Z"
                fill="${s.tail}" stroke="#2b1e24" stroke-width="3" stroke-linejoin="round"/>
        </g>
      `;
      headwearSVG = `
        <!-- 脑后黑金十字蝴蝶结发饰 -->
        <g transform="translate(160,84) rotate(16)">
          <path d="M0 0 L-14 -9 L-12 9 Z M0 0 L14 -9 L12 9 Z" fill="#291a12" stroke="#2b1e24" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2 Z" fill="#fbbf24" stroke="#2b1e24" stroke-width="1.4"/>
          <line x1="2" y1="6" x2="8" y2="24" stroke="#f97316" stroke-width="3" stroke-linecap="round"/>
        </g>
      `;
      outfitSVG = `
        <!-- 复古米白蕾丝泡泡长袖 -->
        <!-- 奶油系带小短靴 -->
        <rect x="84" y="198" width="20" height="22" rx="8" fill="#fef3c7" stroke="#2b1e24" stroke-width="3"/>
        <rect x="116" y="198" width="20" height="22" rx="8" fill="#fef3c7" stroke="#2b1e24" stroke-width="3"/>
        <!-- 复古宫廷米白蕾丝长裙 + 橘黑装饰摆 -->
        <path d="M76 154 Q110 148 144 154 L160 206 Q110 216 60 206 Z"
              fill="${s.coat}" stroke="#2b1e24" stroke-width="3.3" stroke-linejoin="round"/>
        <path d="M64 198 Q110 209 156 198" fill="none" stroke="${s.coatTrim}" stroke-width="3" stroke-linecap="round"/>
        <!-- 标志性深棕金扣束腰马甲 -->
        <path d="M84 172 H136 L140 190 Q110 196 80 190 Z" fill="${s.ribbon}" stroke="#2b1e24" stroke-width="2.6" stroke-linejoin="round"/>
        <line x1="94" y1="178" x2="126" y2="178" stroke="#fbbf24" stroke-width="2.2"/>
        <line x1="94" y1="185" x2="126" y2="185" stroke="#fbbf24" stroke-width="2.2"/>
        <!-- 领口黑金领结与十字星盘徽章 -->
        <path d="M110 156 L102 171 L110 175 L118 171 Z" fill="#291a12" stroke="#2b1e24" stroke-width="2"/>
        <circle cx="110" cy="161" r="3.8" fill="#fbbf24" stroke="#2b1e24" stroke-width="1.6"/>
      `;
      frontPropSVG = `
        <!-- 怀抱金纹星象魔导古书！ -->
        <g transform="translate(46,162) rotate(-14)">
          <rect x="-15" y="-18" width="28" height="34" rx="4" fill="#3b2417" stroke="#2b1e24" stroke-width="2.6"/>
          <rect x="-11" y="-14" width="20" height="26" rx="2" fill="none" stroke="#fbbf24" stroke-width="1.8"/>
          <circle cx="-1" cy="-1" r="6" fill="none" stroke="#fbbf24" stroke-width="1.6"/>
          <path d="M-1 -9 L-1 7 M-9 -1 L7 -1" stroke="#fbbf24" stroke-width="1.4"/>
        </g>
      `;
    } else {
      // ===== 汐鲸 · DeepSeek（原有 4 套精品主题服装） =====
      backDecorSVG = `
        <g class="svg-tail-wag">
          <path d="M132 196 C174 198, 198 184, 200 158 C210 150, 217 157, 211 172 C207 180, 196 184, 192 187 C202 194, 202 206, 190 208 C178 210, 166 202, 156 208 C142 215, 128 210, 124 202 Z"
                fill="${s.tail}" stroke="#2b1e24" stroke-width="3.6" stroke-linejoin="round"/>
          <path d="M138 202 C164 202, 182 192, 192 178" fill="none" stroke="${s.tailBelly}" stroke-width="4.5" stroke-linecap="round" opacity="0.88"/>
        </g>
      `;
      if (s.id === 'sakura') {
        headwearSVG = `
          <path d="M44 82 C36 68, 46 52, 60 56 C62 40, 80 34, 92 42 C100 30, 120 30, 128 42 C140 34, 158 40, 160 56 C174 52, 184 68, 176 82 L164 88 C154 56, 66 56, 56 88 Z"
                fill="#fff1f5" stroke="#2b1e24" stroke-width="3.4" stroke-linejoin="round"/>
          <path d="M56 76 Q82 54 110 56 Q138 54 164 76" fill="none" stroke="#f9a8d4" stroke-width="3" stroke-linecap="round"/>
          <path d="M160 96 C182 98, 200 110, 204 126 C192 132, 172 128, 156 116 Z" fill="${s.tail}" stroke="#2b1e24" stroke-width="3.4" stroke-linejoin="round"/>
          <path d="M160 113 Q170 119 178 117 Q186 123 197 123" fill="none" stroke="${s.tailBelly}" stroke-width="4" stroke-linecap="round"/>
          <g transform="translate(164,92)">
            <circle cx="0" cy="-9" r="6.5" fill="#fbcfe8" stroke="#2b1e24" stroke-width="2.2"/>
            <circle cx="8.5" cy="-3" r="6.5" fill="#fbcfe8" stroke="#2b1e24" stroke-width="2.2"/>
            <circle cx="5.2" cy="7" r="6.5" fill="#fbcfe8" stroke="#2b1e24" stroke-width="2.2"/>
            <circle cx="-5.2" cy="7" r="6.5" fill="#fbcfe8" stroke="#2b1e24" stroke-width="2.2"/>
            <circle cx="-8.5" cy="-3" r="6.5" fill="#fbcfe8" stroke="#2b1e24" stroke-width="2.2"/>
            <circle cx="0" cy="0" r="4.2" fill="#fde047" stroke="#f59e0b" stroke-width="1.6"/>
          </g>
        `;
        outfitSVG = `
          <rect x="83" y="196" width="21" height="24" rx="9" fill="#ffffff" stroke="#2b1e24" stroke-width="3.1"/>
          <rect x="116" y="196" width="21" height="24" rx="9" fill="#ffffff" stroke="#2b1e24" stroke-width="3.1"/>
          <path d="M83 210 H104 V216 Q93.5 222 83 216 Z" fill="#ec4899" stroke="#2b1e24" stroke-width="2.6"/>
          <path d="M116 210 H137 V216 Q126.5 222 116 216 Z" fill="#ec4899" stroke="#2b1e24" stroke-width="2.6"/>
          <path d="M77 154 Q110 149 143 154 L145 186 L75 186 Z" fill="#ffffff" stroke="#2b1e24" stroke-width="3.3" stroke-linejoin="round"/>
          <path d="M73 182 L147 182 L156 205 Q110 212 64 205 Z" fill="#f472b6" stroke="#2b1e24" stroke-width="3.3" stroke-linejoin="round"/>
          <path d="M68 199 Q110 206 152 199" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M76 153 L110 175 L144 153 L148 168 L110 182 L72 168 Z" fill="#f472b6" stroke="#2b1e24" stroke-width="2.6" stroke-linejoin="round"/>
          <path d="M78 164 L110 178 L142 164" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>
          <g transform="translate(110,174)">
            <path d="M0 0 L-13 -7 L-11 7 Z M0 0 L13 -7 L11 7 Z" fill="#fb7185" stroke="#2b1e24" stroke-width="2.2" stroke-linejoin="round"/>
            <circle cx="0" cy="0" r="4" fill="#ffe4e6" stroke="#2b1e24" stroke-width="2"/>
          </g>
        `;
      } else if (s.id === 'aurora') {
        headwearSVG = `
          <path d="M44 82 C36 68, 46 52, 60 56 C62 40, 80 34, 92 42 C100 30, 120 30, 128 42 C140 34, 158 40, 160 56 C174 52, 184 68, 176 82 L164 88 C154 56, 66 56, 56 88 Z"
                fill="#312e81" stroke="#2b1e24" stroke-width="3.4" stroke-linejoin="round"/>
          <path d="M56 76 Q82 54 110 54 Q138 54 164 76" fill="none" stroke="#5eead4" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M126 30 A11 11 0 1 0 137 44 A8.5 8.5 0 1 1 126 30 Z" fill="#fde047" stroke="#2b1e24" stroke-width="2"/>
          <path d="M160 96 C182 98, 200 110, 204 126 C192 132, 172 128, 156 116 Z" fill="${s.tail}" stroke="#2b1e24" stroke-width="3.4" stroke-linejoin="round"/>
          <path d="M160 113 Q170 119 178 117 Q186 123 197 123" fill="none" stroke="${s.tailBelly}" stroke-width="4" stroke-linecap="round"/>
          <path d="M165 81 L168 89 L176 92 L168 95 L165 103 L162 95 L154 92 L162 89 Z" fill="#5eead4" stroke="#2b1e24" stroke-width="2.2"/>
        `;
        outfitSVG = `
          <rect x="82" y="196" width="22" height="24" rx="9" fill="#1e1b4b" stroke="#2b1e24" stroke-width="3.2"/>
          <rect x="116" y="196" width="22" height="24" rx="9" fill="#1e1b4b" stroke="#2b1e24" stroke-width="3.2"/>
          <path d="M72 178 L148 178 L158 206 Q110 214 62 206 Z" fill="#312e81" stroke="#2b1e24" stroke-width="3.3" stroke-linejoin="round"/>
          <path d="M68 200 Q110 208 152 200" fill="none" stroke="#5eead4" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M72 153 Q110 147 148 153 L160 184 Q134 194 110 186 Q86 194 60 184 Z" fill="#1e1b4b" stroke="#2b1e24" stroke-width="3.3" stroke-linejoin="round"/>
          <path d="M64 180 Q86 189 110 181 Q134 189 156 180" fill="none" stroke="#fde047" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M110 156 L119 167 L110 178 L101 167 Z" fill="#2dd4bf" stroke="#fde047" stroke-width="2.6" stroke-linejoin="round"/>
        `;
      } else if (s.id === 'royal') {
        headwearSVG = `
          <path d="M44 82 C36 68, 46 52, 60 56 C62 40, 80 34, 92 42 C100 30, 120 30, 128 42 C140 34, 158 40, 160 56 C174 52, 184 68, 176 82 L164 88 C154 56, 66 56, 56 88 Z"
                fill="#ffffff" stroke="#2b1e24" stroke-width="3.4" stroke-linejoin="round"/>
          <path d="M56 76 Q110 52 164 76" fill="none" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/>
          <path d="M160 96 C182 98, 200 110, 204 126 C192 132, 172 128, 156 116 Z" fill="${s.tail}" stroke="#2b1e24" stroke-width="3.4" stroke-linejoin="round"/>
          <path d="M160 113 Q170 119 178 117 Q186 123 197 123" fill="none" stroke="${s.tailBelly}" stroke-width="4" stroke-linecap="round"/>
          <g transform="translate(164,93) rotate(14)">
            <path d="M0 0 C-8 -11, -18 -8, -14 3 C-10 10, -4 6, 0 2 Z" fill="#dc2626" stroke="#2b1e24" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M0 0 C8 -11, 18 -8, 14 3 C10 10, 4 6, 0 2 Z" fill="#dc2626" stroke="#2b1e24" stroke-width="2.5" stroke-linejoin="round"/>
            <circle cx="0" cy="1" r="4.6" fill="#fde047" stroke="#2b1e24" stroke-width="2.2"/>
          </g>
          <g transform="translate(128,36) rotate(14)">
            <path d="M-16 8 L-18 -8 L-7 1 L0 -12 L7 1 L18 -8 L16 8 Z" fill="#fbbf24" stroke="#2b1e24" stroke-width="2.6" stroke-linejoin="round"/>
            <circle cx="0" cy="1" r="3" fill="#ef4444"/>
          </g>
        `;
        outfitSVG = `
          <rect x="83" y="196" width="21" height="24" rx="9" fill="#ffffff" stroke="#2b1e24" stroke-width="3.1"/>
          <rect x="116" y="196" width="21" height="24" rx="9" fill="#ffffff" stroke="#2b1e24" stroke-width="3.1"/>
          <path d="M83 210 H104 V217 Q93.5 222 83 217 Z" fill="#18181b" stroke="#2b1e24" stroke-width="2.6"/>
          <path d="M116 210 H137 V217 Q126.5 222 116 217 Z" fill="#18181b" stroke="#2b1e24" stroke-width="2.6"/>
          <path d="M74 154 Q110 148 146 154 L162 204 Q110 216 58 204 Z" fill="#18181b" stroke="#2b1e24" stroke-width="3.4" stroke-linejoin="round"/>
          <path d="M62 199 Q74 208 86 201 Q98 210 110 202 Q122 210 134 201 Q146 208 158 199" fill="none" stroke="#fbbf24" stroke-width="3.4" stroke-linecap="round"/>
          <path d="M88 158 L132 158 L140 202 Q110 210 80 202 Z" fill="#ffffff" stroke="#2b1e24" stroke-width="2.6" stroke-linejoin="round"/>
          <g transform="translate(110,164)">
            <path d="M0 0 L-14 -7 L-11 7 Z M0 0 L14 -7 L11 7 Z" fill="#dc2626" stroke="#2b1e24" stroke-width="2.2" stroke-linejoin="round"/>
            <circle cx="0" cy="0" r="4.5" fill="#fbbf24" stroke="#2b1e24" stroke-width="2"/>
          </g>
        `;
      } else {
        headwearSVG = `
          ${s.id==='noel_whale'?'':`<path d="M44 82 C36 68, 46 52, 60 56 C62 40, 80 34, 92 42 C100 30, 120 30, 128 42 C140 34, 158 40, 160 56 C174 52, 184 68, 176 82 L164 88 C154 56, 66 56, 56 88 Z"
                fill="#ffffff" stroke="#2b1e24" stroke-width="3.4" stroke-linejoin="round"/>`}
          <path d="M160 96 C182 98, 200 110, 204 126 C192 132, 172 128, 156 116 Z" fill="${s.tail}" stroke="#2b1e24" stroke-width="3.4" stroke-linejoin="round"/>
          <path d="M160 113 Q170 119 178 117 Q186 123 197 123" fill="none" stroke="${s.tailBelly}" stroke-width="4" stroke-linecap="round"/>
          <g transform="translate(164,93) rotate(14)">
            <path d="M0 0 C-8 -11, -18 -8, -14 3 C-10 10, -4 6, 0 2 Z" fill="${s.ribbon}" stroke="#2b1e24" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M0 0 C8 -11, 18 -8, 14 3 C10 10, 4 6, 0 2 Z" fill="${s.ribbon}" stroke="#2b1e24" stroke-width="2.5" stroke-linejoin="round"/>
            <circle cx="0" cy="1" r="4.6" fill="#e0f2fe" stroke="#2b1e24" stroke-width="2.3"/>
          </g>
        `;
        outfitSVG = `
          <rect x="81" y="196" width="23" height="24" rx="10" fill="#232734" stroke="#2b1e24" stroke-width="3.2"/>
          <rect x="116" y="196" width="23" height="24" rx="10" fill="#232734" stroke="#2b1e24" stroke-width="3.2"/>
          <path d="M76 154 Q110 148 144 154 L148 202 Q110 208 72 202 Z" fill="${s.coat}" stroke="#2b1e24" stroke-width="3.4" stroke-linejoin="round"/>
          <path d="M80 153 Q95 170 110 162 Q125 170 140 153 L134 166 Q122 175 110 169 Q98 175 86 166 Z" fill="#ffffff" stroke="#2b1e24" stroke-width="2.3" stroke-linejoin="round"/>
          <path d="M110 161 L104 181 L110 189 L116 181 Z" fill="${s.ribbon}" stroke="#2b1e24" stroke-width="2.2" stroke-linejoin="round"/>
          <circle cx="109" cy="194" r="2.6" fill="#fde047"/>
        `;
      }
    }

    if(s.id==='azure'){
      outfitSVG=`<g stroke="#242743" stroke-width="3" stroke-linejoin="round">
        <path d="M82 196V215Q94 227 103 215V196M117 196V215Q129 227 138 215V196" fill="#fff"/>
        <path d="M81 212H104Q104 227 81 219ZM116 212H139Q139 227 116 219Z" fill="#293863"/>
        <path d="M76 151Q109 140 144 151L164 202Q111 224 56 202Z" fill="#253768"/>
        <path d="M91 159L77 207Q110 216 143 207L129 159" fill="#476cb8" stroke="none"/>
        <path d="M58 198Q108 220 162 198" fill="none" stroke="#e5edff" stroke-dasharray="3 2"/>
        <path d="M86 153H134L142 189Q138 197 131 195Q125 204 117 199Q110 207 102 199Q93 204 88 196Q74 198 78 186Z" fill="#fff"/>
        <path d="M84 167H136V175H84Z" fill="#202b50"/>
        <path d="M105 168H115V174H105Z" stroke="#ffda91" stroke-width="1.6"/>
        <path d="M110 159L96 154L98 166L110 161L122 166L124 154Z" fill="#242753"/>
        <path d="M99 186Q103 176 114 185Q118 188 119 182Q122 179 125 181L122 185L125 189Q120 189 118 187Q106 197 99 186" stroke="none" fill="#4468aa"/>
        <circle cx="104" cy="185" r="1.4" fill="white" stroke="none"/>
      </g>`;
    } else if(s.id==='butler'){
      outfitSVG+=`<path d="M80 158L96 164L91 172L105 192L79 169ZM140 158L124 164L129 172L115 192L141 169Z" fill="#eaf5ff" stroke="#658aba" stroke-width="2"/>
        <path d="M115 184Q140 202 141 174" fill="none" stroke="#ffdb84" stroke-width="2"/><circle cx="137" cy="190" r="5" fill="#ffecbc" stroke="#aa762c" stroke-width="2"/>`;
    }
    const accent=['#fff','#bceaff','#ffbbd9','#67f9e4','#ffd36a','#f2efff','#ffba47','#ffefa3','#ffeff5','#fff5ba','#fcd873','#60ffde'][s.frame];
    const ornament=`<g transform="translate(157 85) rotate(12)" stroke-linejoin="round">
      <path d="M0 2Q16 6 15 29L9 23L6 28L1 7" stroke="${s.hairDark}" stroke-width="1.8" fill="${s.ribbon}"/>
      <path d="M0 0Q-17 -17 -16 -2T0 1Q15 13 16 -2T0 0" fill="${s.ribbon}" stroke="${s.hairDark}" stroke-width="2.4"/>
      <g fill="${accent}" stroke="${s.hairDark}" stroke-width="1.2">
        ${['azure','sakura','gpt_lotus'].includes(s.id)?Array.from({length:5},(_,i)=>`<ellipse cy="-6" rx="4.5" ry="6" transform="rotate(${i*72})"/>`).join(''):`<path d="${pupil(pose.key)}" transform="scale(2.1)" stroke-width=".85"/>`}
      </g>
      <circle r="2.5" fill="#ffe585"/><path d="M1 9Q6 21 1 32" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="1 4" stroke-linecap="round"/>
      <path d="M1 29L5 34L1 40L-3 34Z" fill="${accent}" stroke="${s.hairDark}" stroke-width="1.3"/>
    </g>`;
    const locks=[-1,1].map(side=>`<g transform="translate(110 0) scale(${side} 1)">
      <path d="M48 81 C57 87 65 100 63 113 S47 141 63 153 Q69 157 73 152 C71 165 54 166 49 153 C41 135 62 121 52 106" fill="url(#${uid}_hair)" stroke="${s.hairDark}" stroke-width="2.3" stroke-linecap="round"/>
      <path d="M55 93 C75 123 41 135 58 155" fill="none" stroke="${s.hairLight}" opacity=".7" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M42 69Q31 56 14 57M47 85Q38 76 30 77" fill="none" stroke="#fff" opacity=".35" stroke-width="2" stroke-linecap="round"/>
      <path d="M41 131l-2 4m6 -5l-2 4" stroke="#ff819f" stroke-width="1.5" stroke-linecap="round"/>
    </g>`).join('');
    if(!['azure','butler'].includes(s.id)){
      outfitSVG+=`<g fill="none" stroke="${s.coatTrim}" stroke-width="1.7" stroke-linecap="round">
        <path d="M81 163Q92 181 110 182Q128 181 139 163M82 189L80 198M90 190L88 200M130 190L132 200M138 189L140 198" opacity=".8"/>
        <path d="M71 195Q110 209 149 195" stroke-dasharray="1 4"/>
        <path d="${pupil(pose.key)}" transform="translate(110 190) scale(1.25)" fill="${accent}" stroke="${s.hairDark}" stroke-width="1"/>
        <circle cx="84" cy="169" r="2.5" fill="${accent}"/><circle cx="136" cy="169" r="2.5" fill="${accent}"/>
      </g>`;
    }
    if(s.holiday){outfitSVG=FestiveCloth.coat(s);if(s.id==='noel_scribe')frontPropSVG=FestiveCloth.book;}
    const sleeve=s.id==='azure'||s.id==='sakura'?'#fff':s.coat;
    function arm(side){
      return `<g transform="translate(${110+side*34} 164) scale(${side} 1)">
        <g class="doll-arm ${side===1?'right':'left'}">
          <path d="M-5 -9Q11 -14 22 0L30 6L22 21Q2 20 -5 8Z" fill="${sleeve}" stroke="#30263a" stroke-width="3"/>
          <path d="M17 -2L12 15" stroke="${s.coatTrim}" stroke-width="4"/>
          <path d="M25 5Q35 0 37 8Q44 18 31 21Q21 20 22 15Z" fill="${s.id==='butler'?'#fff':'#ffece1'}" stroke="#30263a" stroke-width="2.8"/>
          <circle cx="18" cy="10" r="3" fill="${s.ribbon}"/>
        </g></g>`;
    }
    const style=`--beat:${pose.period}s;--tilt:${pose.tilt}deg;--left:${-pose.left}deg;--right:${pose.right}deg;--glow:${s.skillColor};--blink:${pose.period*.79+.8}s`;
    return `<svg viewBox="${s.holiday?'0 -9 220 237':'0 0 220 228'}" xmlns="http://www.w3.org/2000/svg" class="whale-svg doll ${pose.key}" role="img" aria-label="${s.name}" style="${style}">
      <defs>
        <linearGradient id="${uid}_hair" gradientUnits="userSpaceOnUse" x1="0" y1="42" x2="0" y2="183">
          <stop offset="0%" stop-color="${s.hairDark}"/>
          <stop offset="48%" stop-color="${s.hairMain}"/>
          <stop offset="100%" stop-color="${s.hairLight}"/>
        </linearGradient>
        <linearGradient id="${uid}_eye" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${s.hairDark}"/>
          <stop offset="52%" stop-color="${s.eyeMain}"/>
          <stop offset="100%" stop-color="${s.eyeLight}"/>
        </linearGradient>
        ${irisPairs?irisPairs.map((t,i)=>`<linearGradient id="${uid}_eye_${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${t.rim}"/><stop offset="51%" stop-color="${t.main}"/><stop offset="100%" stop-color="${t.light}"/></linearGradient>`).join(''):''}
        <radialGradient id="${uid}_blush" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ff8da1" stop-opacity="0.72"/>
          <stop offset="100%" stop-color="#ff8da1" stop-opacity="0"/>
        </radialGradient>
      </defs>

      <!-- 背饰（鲸尾 / 龙翼龙尾 / 大猫尾 / 宫廷飘带） -->
      <g class="doll-body">
      ${backDecorSVG}

      <!-- 后发与前发共用头部动画和转轴，衣服仍夹在两层之间。 -->
      <g class="doll-head hair-back">
        <path d="M110 55 C72 55 56 65 44 94 C36 115 17 132 19 157 C20 172 31 178 43 170 Q34 187 21 174 C28 197 54 197 64 180 Q61 193 52 195 Q71 203 88 181 L132 181 Q149 203 168 195 Q159 193 156 180 C166 197 192 197 199 174 Q186 187 177 170 C189 178 200 172 201 157 C203 132 184 115 176 94 C164 65 148 55 110 55Z"
          fill="url(#${uid}_hair)" stroke="#2b1e24" stroke-width="3.6" stroke-linejoin="round"/>
        ${[-1,1].map(side=>`<g transform="translate(110 0) scale(${side} 1)" fill="none" stroke-linecap="round">
          <path d="M61 91 C70 116 99 138 77 159 Q72 164 67 161" stroke="${s.hairDark}" opacity=".58" stroke-width="2.3"/>
          <path d="M66 110 C74 125 87 138 81 150 M69 149 Q66 144 70 135" stroke="${s.hairLight}" stroke-width="3.2"/>
          <path d="M77 130 Q80 135 80 139" stroke="#fff" opacity=".65" stroke-width="2.6"/>
        </g>`).join('')}
      </g>

      <!-- 专属主题服装 -->
      ${outfitSVG}
      <g class="doll-head">${headwearSVG}

      <!-- 软糯团子脸蛋 -->
      <path d="M56 104 C56 68, 164 68, 164 104 C166 136, 146 158, 110 158 C74 158, 54 136, 56 104 Z"
            fill="#fff2eb" stroke="#2b1e24" stroke-width="3.6" stroke-linejoin="round"/>
      <ellipse cx="72" cy="129" rx="13" ry="7.5" fill="url(#${uid}_blush)"/>
      <ellipse cx="148" cy="129" rx="13" ry="7.5" fill="url(#${uid}_blush)"/>

      <!-- 差异化表情大眼与小嘴 -->
      <g class="doll-eyes">${eyesMarkup}</g>
      ${mouthMarkup}

      <!-- 蓬松前刘海与鬓角 -->
      <path d="M51 107 C47 69 73 48 110 48 C147 48 173 69 169 107 Q166 134 151 144 C156 124, 156 104, 150 96 C144 106, 138 112, 133 102 C127 92, 121 90, 116 106 C112 96, 108 96, 104 108 C98 90, 91 92, 85 104 C80 112, 74 106, 69 96 C64 104, 64 124, 69 144 Q54 134 51 107 Z"
            fill="url(#${uid}_hair)" stroke="#2b1e24" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M78 72 Q94 63 106 70" fill="none" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" opacity="0.58"/>
      <path d="M116 69 Q128 65 140 73" fill="none" stroke="#ffffff" stroke-width="3.6" stroke-linecap="round" opacity="0.52"/>
      ${heroId === 'whale' || heroId === 'gemini'
        ? `<path d="M108 49 C104 20, 74 12, 62 28 C78 21, 95 28, 100 49 Z" fill="${s.hairMain}" stroke="#2b1e24" stroke-width="3.2" stroke-linejoin="round"/>`
        : ''}

      <!-- 随身专属道具（浮游小蓝团 / 魔导古书 / 星芒） -->
      ${locks}
      <path d="M92 57Q78 63 76 84M106 68Q102 76 105 87M120 55Q134 60 137 75" stroke="${s.hairLight}" stroke-width="2" fill="none" opacity=".46"/>
      <path d="M63 74L60 82M67 78L65 84M150 71L154 77" stroke="#fff" stroke-width="3" opacity=".68" stroke-linecap="round"/>
      ${ornament}
      ${s.holiday?FestiveCloth.cap(s):''}
      ${s.id==='noel_cat'?`<defs><clipPath id="${uid}_earFit" clipPathUnits="userSpaceOnUse"><rect x="34" y="17" width="152" height="42"/></clipPath></defs><g clip-path="url(#${uid}_earFit)"><path d="M56 80 L48 34 L88 54 Z" fill="${s.hairMain}" stroke="#2b1e24" stroke-width="3.4" stroke-linejoin="round"/><path d="M58 72 L54 44 L80 56 Z" fill="#fbcfe8"/><path d="M164 80 L172 34 L132 54 Z" fill="${s.hairMain}" stroke="#2b1e24" stroke-width="3.4" stroke-linejoin="round"/><path d="M162 72 L166 44 L140 56 Z" fill="#fbcfe8"/></g>`:''}
      </g>${arm(-1)}${arm(1)}
      ${s.id==='sakura'?`<g class="heart-sign"><path d="M110 190C87 177 102 163 110 174C118 163 133 177 110 190Z" fill="#fa5584" stroke="#fff" stroke-width="2.5"/><ellipse cx="104" cy="175" rx="2.6" ry="1.7" fill="#fff"/></g>`:''}
      <g class="doll-prop">${frontPropSVG}</g></g>
      ${extraMarkup}
    </svg>`;
  }

  // ==================== Canvas 2D 卡通赛璐璐绘制工具 ====================
  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  // Paths in a common 20-unit square. Build once, including for automatic fire.
  const motifs=typeof Path2D==='undefined'?{}:Object.fromEntries(Object.entries({
    azure:'M9 0A9 9 0 1 1-9 0A9 9 0 1 1 9 0 M-4 -3Q-3 -6 1 -6',
    butler:'M9 0A9 9 0 1 1-9 0A9 9 0 1 1 9 0 M0 -7V0L5 3 M-2 -10H2',
    sakura:'M0 0Q-9 -12 0 -9Q9 -12 0 0Q10 -11 9 -3Q14 3 0 0Q14 6 6 8Q2 15 0 0Q-2 15 -6 8Q-14 6 0 0Q-14 3 -9 -3Q-10 -11 0 0',
    aurora:'M5 -9A10 10 0 1 0 10 5Q-6 6 5 -9Z',
    royal:'M-8 5L-10 -6L-4 -1L0 -9L4 -1L10 -6L8 5Z M-7 8H7',
    gpt_lotus:'M0 8Q-9 0 0 -10Q9 0 0 8Q-10 7 -10 -5Q0 -2 0 8Q10 7 10 -5Q0 -2 0 8',
    gpt_eclipse:'M0 10Q-12 6 -6 -6L-4 0Q2 -4 1 -11Q16 6 0 10Z',
    gem_star:'M-3 -9L-1 -2L6 0L-1 2L-3 9L-5 2L-11 0L-5 -2Z M7 -9L8 -6L11 -5L8 -4L7 -1L6 -4L3 -5L6 -6Z',
    diva:'M-6 3L-6 -8L7 -11L7 3A4 4 0 1 1 4 -1L4 -6L-3 -4L-3 6A4 4 0 1 1 -6 3Z',
    gem_candy:'M0 9C-21 -5 -5 -13 0 -5C5 -13 21 -5 0 9Z',
    claude_amber:'M0 7Q-5 3 -10 5V-7Q-5 -9 0 -5Q5 -9 10 -7V5Q5 3 0 7V-5',
    claude_crimson:'M0 -10L8 0L0 10L-8 0Z M0 -6V6M-4 -1H4'
  }).map(([id,d])=>[id,new Path2D(d)]));
  function drawMotif(ctx,s,x,y,r,angle){
    const path=motifs[s.baseSkinId||s.id];
    if(!path)return;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    ctx.scale(r/10,r/10);
    ctx.lineJoin=ctx.lineCap='round';
    ctx.fillStyle=s.skillColor;
    ctx.fill(path);
    ctx.strokeStyle='#fff';
    ctx.lineWidth=1.55;
    ctx.stroke(path);
    ctx.restore();
  }
  function drawTrail(ctx,b,time){
    ctx.save();
    ctx.translate(b.x,b.y);
    const angle=Math.atan2(b.vy,b.vx);
    ctx.rotate(angle);
    if(b.costume.id==='diva'){Diva.trail(ctx,b.solo,time);ctx.restore();return}
    const s=b.costume, wave=Math.sin(time*13+s.frame)*3;
    ctx.globalAlpha=b.motif ? .82 : .45;
    ctx.strokeStyle=s.skillColor;
    ctx.lineWidth=b.motif?4:2;
    ctx.beginPath();
    ctx.moveTo(-3,0);
    ctx.quadraticCurveTo(-14,wave,-28,0);
    ctx.stroke();
    if(b.motif) drawMotif(ctx,s,-24,wave,7.5,-angle+wave*.1);
    ctx.restore();
  }

  const eyeMarks=typeof Path2D==='undefined'?{}:Object.fromEntries(Object.values(poses).map(a=>[a[8],new Path2D(pupil(a[8]))]));

  // Both hands and the prop share a local frame, even when the player turns.
  function drawEclipseHeld(ctx,tier,time,still){
    const t=still?0:time;
    const ink='#14182e', trim='#eac187';
    ctx.save();ctx.lineWidth=1.15;ctx.strokeStyle=ink;ctx.lineJoin=ctx.lineCap='round';
    if(tier===4){
      ctx.save();ctx.translate(12,0);ctx.rotate(t*.7);
      ctx.fillStyle='#111229';ctx.strokeStyle='#a58483';ctx.lineWidth=.65;
      ctx.beginPath();ctx.arc(0,0,11.2,0,Math.PI*2);ctx.fill();ctx.stroke();
      for(let i=0;i<4;i++){ctx.rotate(Math.PI*.5);ctx.fillStyle='#f1c882';ctx.fill(new Path2D('M-2-13Q4-13 8-9L6-9Q2-10-2-10Z'));}
      ctx.restore();
    }
    for(const side of [-1,1]){
      ctx.save();ctx.scale(1,side);
      const wing=new Path2D('M3-4Q8-7 14-12L20-5Z');
      ctx.fillStyle='#303e70';ctx.fill(wing);ctx.strokeStyle=trim;ctx.lineWidth=.8;ctx.stroke(wing);
      if(tier>=2){
        ctx.strokeStyle='#8fe8ff';ctx.lineWidth=.72;ctx.stroke(new Path2D('M6-5Q11-7 14-10L17-5'));
        ctx.fillStyle='#c5f5ff';ctx.beginPath();ctx.arc(12.7+.8*Math.sin(t*4),-8,1,0,Math.PI*2);ctx.fill();
      }
      ctx.restore();
    }
    const hull=ctx.createLinearGradient(0,-5,8,6);
    hull.addColorStop(0,'#63859e');hull.addColorStop(.35,'#314963');hull.addColorStop(.70,'#212541');hull.addColorStop(1,'#203a55');
    ctx.strokeStyle=ink;ctx.lineWidth=1.2;roundRect(ctx,0,-5.5,28,11,4);ctx.fillStyle=hull;ctx.fill();ctx.stroke();
    ctx.strokeStyle='#7894ae';ctx.lineWidth=.52;roundRect(ctx,.7,-4.8,26.4,9.6,3);ctx.stroke();
    ctx.fillStyle='#2b526f';roundRect(ctx,12,-2.95,14.4,5.9,2);ctx.fill();
    ctx.strokeStyle='#86f0ff';ctx.lineWidth=.62;ctx.stroke(new Path2D('M12.5 -1.1Q17-2.5 22-.9L25-1.3M12.8 1.3Q16 .45 20 1.25L25 1.1'));
    ctx.beginPath();ctx.arc(7,0,4.25,0,Math.PI*2);ctx.fillStyle='#101329';ctx.fill();
    ctx.beginPath();ctx.arc(7,0,3.82,-.8+t*.65,3.7+t*.65);ctx.strokeStyle='#ffdfa0';ctx.lineWidth=.83;ctx.stroke();
    ctx.restore();
  }

  const eclipseMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  function heldItem(ctx,p,s,time,m){
    const wDef=p.weapon,ink='#2b1e32',left=Math.cos(p.angle)<0;
    const dir=left?-1:1, recoil=p.recoil||0, dual=wDef.type==='DUAL';
    const reload=p.reloadTimer>0?Math.sin(Math.PI*p.reloadTimer/wDef.reloadTime):0;
    const vertical=Math.sin(p.angle);
    const angle=Math.atan2(vertical,Math.abs(Math.cos(p.angle)))+
      (p.dashTimer>0 ? .37:reload*.52-recoil*.07+m.wrist*.048);
    const up=Math.max(0,-vertical);
    // Keep the hands to the side of the cheek when looking up.
    const offset=dual?29:wDef.type==='TRIDENT'||wDef.type==='BOOMERANG'?26:22;
    const x=up*up*offset-2+m.lean*.45, y=10+Math.abs(vertical)*1.6+m.bob*.85;
    const cos=Math.cos(angle),sin=Math.sin(angle);
    const bow=wDef.type==='BOOMERANG', lance=wDef.type==='TRIDENT';
    const base=lance?6+recoil*8:bow?10:9-recoil*3.5-reload*3;
    const grip=dual?[[base+2,-7],[base+2,10]]:bow?[[base-4-recoil*4,0],[base+11,0]]:
      lance?[[base-3,0],[base+8,0]]:[[base+2,3.3],[base+12,2.2]];
    ctx.save();
    ctx.scale(dir,1);
    ctx.lineCap=ctx.lineJoin='round';
    for(let i=0;i<2;i++){
      const [gx,gy]=grip[i],hx=x+gx*cos-gy*sin,hy=y+gx*sin+gy*cos;
      const sx=(i?8:-8)+m.lean,sy=7+m.bob;
      ctx.beginPath();
      ctx.moveTo(sx,sy);
      ctx.quadraticCurveTo((sx+hx)*.5-2,Math.max(sy,hy)+5-reload*4,hx,hy);
      ctx.lineWidth=9;ctx.strokeStyle=ink;ctx.stroke();
      ctx.lineWidth=6;ctx.strokeStyle=s.id==='azure'?'#fff':s.coat;ctx.stroke();
      ctx.lineWidth=1.4;ctx.strokeStyle=s.coatTrim;ctx.stroke();
    }
    ctx.translate(x,y);
    ctx.rotate(angle);
    ctx.translate(base,0);
    const kick=recoil*4;
    ctx.strokeStyle=ink;
    ctx.lineWidth=1.8;
    let flashX = 32;
    let flashDual = false;

    if (wDef.type === 'DUAL') {
      // 珊瑚双子手枪：左右双持粉白珊瑚小手枪！
      flashDual = true;
      flashX = 17;
      [-9, 9].forEach(oy => {
        ctx.fillStyle = '#fff1f5';
        roundRect(ctx, 0, oy - 3, 14, 6, 2.5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f472b6';
        roundRect(ctx, 2, oy - 1.8, 8, 3.4, 1.5);
        ctx.fill();
      });
    } else if (wDef.type === 'FROST') {
      // 霜鲸极寒喷射器：冰蓝液氮圆罐 + 喇叭冰晶喷嘴

      flashX = 24;
      ctx.fillStyle = '#e0f2fe';
      roundRect(ctx, 0, -5, 16, 10, 4.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      roundRect(ctx, 3, -3, 9, 6, 2.5);
      ctx.fill();
      // 喇叭冻雾喷口
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.moveTo(15, -3.5); ctx.lineTo(22, -6.5); ctx.lineTo(22, 6.5); ctx.lineTo(15, 3.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (wDef.type === 'CHAIN') {
      // 水母电弧脉冲枪：发光水母穹顶 + 电磁线圈枪管

      flashX = 26;
      ctx.fillStyle = '#1e1b4b';
      roundRect(ctx, 0, -4, 22, 8, 3);
      ctx.fill();
      ctx.stroke();
      // 透明发光水母能量球
      ctx.fillStyle = '#2dd4bf';
      ctx.beginPath();
      ctx.arc(8, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ccfbf1';
      ctx.beginPath();
      ctx.arc(7, -1.5, 2, 0, Math.PI * 2);
      ctx.fill();
      // 电弧双叉口
      ctx.strokeStyle = '#5eead4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(21, -3.5); ctx.lineTo(26, -5);
      ctx.moveTo(21, 3.5); ctx.lineTo(26, 5);
      ctx.stroke();
    } else if (wDef.type === 'MG') {
      // 鲨齿潮汐加特林：霸气蓝鲨机匣 + 多管高速旋转炮管

      flashX = 30;
      ctx.fillStyle = '#0284c7';
      roundRect(ctx, -2, -6, 14, 12, 4);
      ctx.fill();
      ctx.stroke();
      // 白色鲨齿装饰
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(2, 4); ctx.lineTo(5, 1); ctx.lineTo(8, 4); ctx.closePath();
      ctx.fill();
      // 三联旋转重炮管
      const spin = p.muzzleFlash > 0 ? Math.sin(time * 60) * 1.4 : 0;
      ctx.fillStyle = '#cbd5e1';
      [-3.4, 0, 3.4].forEach(by => {
        roundRect(ctx, 11, by - 1.4 + spin * 0.4, 17, 2.8, 1);
        ctx.fill();
        ctx.stroke();
      });
      ctx.fillStyle = '#fbbf24';
      roundRect(ctx, 21, -4.5, 3, 9, 1);
      ctx.fill();
    } else if (wDef.type === 'BOOMERANG') {
      // 星海回旋鲸弓：优雅蓝金月牙光弓 + 发光能量弓弦

      flashX = 16;
      ctx.strokeStyle = '#818cf8';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-4, 0, 15, -Math.PI * 0.44, Math.PI * 0.44);
      ctx.stroke();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(-4, 0, 15, -Math.PI * 0.36, Math.PI * 0.36);
      ctx.stroke();
      // 发光弓弦
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(-4 - kick, 0);
      ctx.lineTo(0, 14);
      ctx.stroke();
    } else if (wDef.type === 'TRIDENT') {
      // 深渊鲸姬圣戟：蓝金海神三叉神戟（挥刺前冲动画！）


      flashX = 35;
      // 鎏金长柄
      ctx.fillStyle = '#fbbf24';
      roundRect(ctx, -10, -2.2, 30, 4.4, 2);
      ctx.fill();
      ctx.stroke();
      // 蓝金三叉圣刃
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(18, -3);
      ctx.lineTo(24, -10); ctx.lineTo(31, -7.5); ctx.lineTo(24, -3.5);
      ctx.lineTo(36, 0);
      ctx.lineTo(24, 3.5); ctx.lineTo(31, 7.5); ctx.lineTo(24, 10);
      ctx.lineTo(18, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 戟心星渊宝石
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(20, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (wDef.type === 'BEAM') {
      // 海晶棱镜光束枪：白粉棱镜晶体枪身 + 双棱镜导轨

      flashX = 28;
      ctx.fillStyle = '#fdf2f8';
      roundRect(ctx, 0, -4.5, 22, 9, 3.5);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ec4899';
      ctx.beginPath();
      ctx.moveTo(6, 0); ctx.lineTo(12, -5.5); ctx.lineTo(18, 0); ctx.lineTo(12, 5.5);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f472b6';
      roundRect(ctx, 19, -2.5, 7, 5, 2);
      ctx.fill(); ctx.stroke();
    } else if (wDef.type === 'NOVA') {
      // 深海星核榴弹炮：厚重红金短炮筒 + 星核能量鼓

      flashX = 27;
      ctx.fillStyle = '#1e293b';
      roundRect(ctx, 0, -6.5, 21, 13, 4);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fb7185';
      ctx.beginPath(); ctx.arc(9, 0, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde047';
      roundRect(ctx, 18, -7.5, 5.5, 15, 2);
      ctx.fill(); ctx.stroke();
    } else if(wDef.id==='celestial_rail'&&p.eclipseTier){
      flashX=34;drawEclipseHeld(ctx,p.eclipseTier,time,document.body.classList.contains('perf-low')||eclipseMotion?.matches);
    } else if (wDef.type === 'OMEGA') {
      // 苍穹鲸皇·终焉星炮：金翼白金圣炮 + 旋转苍穹星核！

      flashX = 34;
      // 侧翼黄金羽翼
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(3, -5); ctx.lineTo(14, -12); ctx.lineTo(19, -5);
      ctx.moveTo(3, 5); ctx.lineTo(14, 12); ctx.lineTo(19, 5);
      ctx.fill(); ctx.stroke();
      // 白金主炮身
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, 0, -5.5, 28, 11, 4);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      roundRect(ctx, 12, -3, 15, 6, 2);
      ctx.fill();
      // 核心皇冠光球
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(7, 0, 4.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      // 经典枪械：SMG / AR / SG / SR / SPLASH

      const gunLen = wDef.type === 'SR' ? 30 : wDef.type === 'SPLASH' ? 25 : wDef.type === 'SG' ? 23 : 21;
      const gunH = wDef.type === 'SPLASH' ? 10.5 : wDef.type === 'SG' ? 8.5 : 7;
      flashX = gunLen + 7;
      ctx.fillStyle = '#f8fafc';
      roundRect(ctx, 0, -gunH / 2, gunLen, gunH, 3);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = wDef.color;
      roundRect(ctx, 3, -gunH / 2 + 1.5, gunLen * 0.55, gunH - 3, 2);
      ctx.fill();

      if (wDef.type === 'SR') {
        // 狙击瞄准镜
        ctx.fillStyle = '#a855f7';
        roundRect(ctx, 5, -gunH / 2 - 4, 11, 3.5, 1.5);
        ctx.fill();
        ctx.stroke();
      } else if (wDef.type === 'SPLASH') {
        // 星光炮大炮口
        ctx.fillStyle = '#fbbf24';
        roundRect(ctx, gunLen - 5, -gunH / 2 - 1.5, 6, gunH + 3, 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    for(const [gx,gy] of grip){
      ctx.save();
      ctx.translate(gx-base,gy);
      ctx.strokeStyle=ink;
      ctx.lineWidth=1.45;
      ctx.fillStyle=s.id==='butler'||s.id==='royal'?'#fff':'#ffe7d5';
      ctx.beginPath();ctx.ellipse(0,0,3.9,3.55,-.32,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.strokeStyle='#c98475';ctx.lineWidth=.85;
      ctx.beginPath();ctx.moveTo(-2,-1);ctx.quadraticCurveTo(0,-2,1,-.6);ctx.stroke();
      ctx.restore();
    }
    // 服装专属开火印记
    if (p.muzzleFlash > 0) {
      const drawFlash = (fx, fy, sc = 1) => {
        drawMotif(ctx,s,fx,fy,14*sc,time*3);
        ctx.fillStyle = '#fff';
        sc*=0.52;
        ctx.strokeStyle = s.skillColor;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          const r = (i % 2 === 0 ? 10.5 : 4.2) * sc;
          const px = fx + Math.cos(a) * r;
          const py = fy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      };
      if (flashDual) {
        drawFlash(flashX, -9, 0.72);
        drawFlash(flashX, 9, 0.72);
      } else {
        drawFlash(flashX, 0, (wDef.type === 'TRIDENT' || wDef.type === 'SPLASH' || wDef.type === 'OMEGA' || wDef.type === 'NOVA') ? 1.25 : 1);
      }
    }
    ctx.restore();

  }

  // 主角：超萌二头身桌面宠物风 Q 版鲸鱼娘特工
  function drawChibiWhalePlayer(ctx, p, skinId, time) {
    const s = getSkin(skinId);
    if(s.id==='diva')return Diva.player(ctx,p,time);
    const moving = Math.hypot(p.vx, p.vy) > 15;
    const m=motion(s,time,moving,p.dashTimer>0);
    const {bob,tail:tailWag}=m;
    const facingLeft = Math.cos(p.angle) < 0;
    const ink = '#30263a';

    ctx.save();
    ctx.translate(p.x, p.y);

    // 底部软阴影
    ctx.fillStyle = 'rgba(24, 34, 61, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 19, 21, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // 护盾淡蓝泡泡光环
    if (p.shield > 0) {
      ctx.save();
      ctx.strokeStyle = s.skillColor;
      ctx.globalAlpha = 0.30 + Math.sin(time * 6) * 0.1;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, -2, 31, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (p.dashTimer > 0) ctx.globalAlpha = 0.84;

    const heroId = s.heroId || 'whale';

    ctx.lineJoin=ctx.lineCap="round";
    // 背饰：汐鲸鲸尾 / 星龙龙翼+龙尾 / 星猫大猫尾 / 绯语飘带
    if (heroId === 'gpt') {
      // 淡紫半透明龙翼 + 毛绒龙尾
      ctx.save();
      ctx.fillStyle = s.id === 'gpt_eclipse' ? '#4c1d95' : '#c7d2fe';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      const wingFlap = Math.sin(time * 7) * 3;
      ctx.beginPath();
      ctx.moveTo(-10, 2); ctx.quadraticCurveTo(-28, -8 + wingFlap, -30, 8 + wingFlap); ctx.quadraticCurveTo(-18, 12, -10, 9);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(10, 2); ctx.quadraticCurveTo(28, -8 + wingFlap, 30, 8 + wingFlap); ctx.quadraticCurveTo(18, 12, 10, 9);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.rotate((facingLeft?0:Math.PI) + tailWag * 0.8);
      ctx.fillStyle = s.tail;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(8, 0); ctx.quadraticCurveTo(24, -6, 31, 0); ctx.quadraticCurveTo(24, 6, 8, 0);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = s.tailBelly;
      ctx.beginPath(); ctx.arc(31, 0, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    } else if (heroId === 'gemini') {
      // 紫粉毛茸茸大猫尾
      ctx.save();
      ctx.rotate((facingLeft?0:Math.PI) + tailWag * 1.15);
      ctx.fillStyle = s.tail;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(8, 0); ctx.quadraticCurveTo(22, -9, 32, -4); ctx.quadraticCurveTo(36, 2, 28, 6); ctx.quadraticCurveTo(18, 6, 8, 2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    } else if (heroId === 'claude') {
      // 橘黑宫廷双飘带
      ctx.save();
      ctx.rotate((facingLeft?0:Math.PI) + tailWag * 0.55);
      ctx.fillStyle = s.tail;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(8, -4); ctx.lineTo(25, -7); ctx.lineTo(22, -1); ctx.lineTo(8, -1);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(8, 1); ctx.lineTo(23, 7); ctx.lineTo(25, 2); ctx.lineTo(8, 4);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    } else {
      // 汐鲸：胖乎乎摇摆鲸鱼大尾巴
      ctx.save();
      const tailBaseAngle = (facingLeft?0:Math.PI) + tailWag;
      ctx.rotate(tailBaseAngle);
      ctx.fillStyle = s.tail;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.quadraticCurveTo(22, -8, 32, -13);
      ctx.quadraticCurveTo(39, -7, 30, 0);
      ctx.quadraticCurveTo(39, 7, 32, 13);
      ctx.quadraticCurveTo(22, 8, 8, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = s.tailBelly;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(11, 2);
      ctx.quadraticCurveTo(20, 2, 26, 0);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(0, bob);
    ctx.transform(1,0,-m.lean/25,1,m.lean*.5,0);

    // Both layers pivot at the neck. Only the loose ends lag behind.
    function tiltHead(){
      ctx.translate(0,2);ctx.rotate(m.tiltRad);ctx.translate(0,-2);
    }
    ctx.save();
    tiltHead();
    const hairGrad = ctx.createLinearGradient(0, -28, 0, 18);
    hairGrad.addColorStop(0, s.hairDark);
    hairGrad.addColorStop(0.5, s.hairMain);
    hairGrad.addColorStop(1, s.hairLight);

    const hairSway = moving ? m.stride*2.5 : tailWag*4;
    ctx.fillStyle = hairGrad;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.7;
    ctx.beginPath();
    ctx.moveTo(-13,-22);
    ctx.bezierCurveTo(-22,-16,-18,-7,-23-hairSway,3);
    ctx.bezierCurveTo(-28-hairSway,14,-22,21,-12,17);
    ctx.quadraticCurveTo(0,14,12,17);
    ctx.bezierCurveTo(22,21,28+hairSway,14,23+hairSway,3);
    ctx.bezierCurveTo(18,-7,22,-16,13,-22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle=s.hairLight;ctx.lineWidth=1.2;
    for(const side of [-1,1]){
      ctx.beginPath();ctx.moveTo(18*side,-7);
      ctx.bezierCurveTo(18*side,0,(27+hairSway)*side,10,16*side,14);ctx.stroke();
    }
    ctx.restore();
    // 迷你二头身小脚丫（哒哒哒小碎步，鞋子随服装变化！）
    for(const side of [-1,1]){
      const step=m.stride*side;
      const x=side*5.7+step*3.8, y=19-bob*.65-Math.max(0,step)*4;
      ctx.strokeStyle=ink;ctx.lineWidth=1.65;
      ctx.fillStyle=s.id==='butler'?s.coat:'#fffcf7';
      roundRect(ctx,x-3,y-7,6,9,2);ctx.fill();ctx.stroke();
      ctx.fillStyle=s.holiday?s.boot:s.id==='sakura'?s.ribbon:s.hairDark;
      ctx.beginPath();ctx.ellipse(x,y,4.4,3,step*.36,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.fillStyle=s.coatTrim;ctx.fillRect(x-1.6,y-2,3.2,1.3);
    }
    // 节日战衣沿用原角色骨架和持械姿态。
    if(s.holiday){FestiveCloth.canvasCoat(ctx,s);}else if (heroId === 'gpt') {
      // 星龙 GPT：国风仙裙 + 中国结
      ctx.fillStyle = s.coat;
      ctx.beginPath();
      ctx.moveTo(-11, 3); ctx.lineTo(11, 3); ctx.lineTo(15, 16.5); ctx.quadraticCurveTo(0, 19.5, -15, 16.5);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = s.coatTrim; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-13, 14.5); ctx.quadraticCurveTo(0, 17, 13, 14.5); ctx.stroke();
      ctx.fillStyle = s.ribbon;
      ctx.beginPath(); ctx.moveTo(0, 5); ctx.lineTo(3, 8.5); ctx.lineTo(0, 12); ctx.lineTo(-3, 8.5); ctx.closePath(); ctx.fill();
    } else if (heroId === 'gemini') {
      // 星猫 Gemini：星空短裙 + 白蕾丝边 + 四芒星结
      ctx.fillStyle = s.coat;
      ctx.beginPath();
      ctx.moveTo(-11, 3); ctx.lineTo(11, 3); ctx.lineTo(14.5, 15.5); ctx.quadraticCurveTo(0, 18.5, -14.5, 15.5);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-13, 14.5); ctx.quadraticCurveTo(0, 17, 13, 14.5); ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(0, 7.5, 2.8, 0, Math.PI * 2); ctx.fill();
    } else if (heroId === 'claude') {
      // 绯语 Claude：米白宫廷长裙 + 深棕束腰 + 金扣
      ctx.fillStyle = s.coat;
      ctx.beginPath();
      ctx.moveTo(-11, 3); ctx.lineTo(11, 3); ctx.lineTo(15.5, 17); ctx.quadraticCurveTo(0, 20, -15.5, 17);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = s.ribbon;
      roundRect(ctx, -9.5, 8, 19, 5.5, 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath(); ctx.arc(0, 10.7, 2, 0, Math.PI * 2); ctx.fill();
    } else if (s.id === 'sakura') {
      // 樱潮粉鲸：奶白水手上衣 + 樱花粉百褶裙 + 大红蝴蝶结
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.moveTo(-11, 8);
      ctx.lineTo(11, 8);
      ctx.lineTo(14.5, 16.5);
      ctx.quadraticCurveTo(0, 19, -14.5, 16.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-12.5, 14.5); ctx.quadraticCurveTo(0, 16.8, 12.5, 14.5);
      ctx.stroke();

      // 水手白上衣与粉水手领
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, -10.5, 2.5, 21, 7.5, 3.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.moveTo(-9.5, 3);
      ctx.lineTo(0, 8.5);
      ctx.lineTo(9.5, 3);
      ctx.closePath();
      ctx.fill();
      // 珊瑚红大蝴蝶结
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(-2.6, 8, 2.5, 0, Math.PI * 2);
      ctx.arc(2.6, 8, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (s.id === 'aurora') {
      // 极光星海：星空渐变披肩斗篷 + 金色波浪边 + 薄荷星晶胸针
      ctx.fillStyle = '#312e81';
      ctx.beginPath();
      ctx.moveTo(-11, 8);
      ctx.lineTo(11, 8);
      ctx.lineTo(14.5, 16.5);
      ctx.quadraticCurveTo(0, 19, -14.5, 16.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 飘逸星空斗篷
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.moveTo(-11, 2.5);
      ctx.lineTo(11, 2.5);
      ctx.lineTo(15.5, 12);
      ctx.quadraticCurveTo(0, 15, -15.5, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-13.5, 11.2); ctx.quadraticCurveTo(0, 14, 13.5, 11.2);
      ctx.stroke();
      // 发光菱形极光宝石
      ctx.fillStyle = '#2dd4bf';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(0, 3.5); ctx.lineTo(3.4, 7.2); ctx.lineTo(0, 11); ctx.lineTo(-3.4, 7.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (s.id === 'royal') {
      // 鎏金皇家女仆：黑丝绒鎏金蓬蓬洛丽塔裙 + 白色蕾丝围裙 + 绯红宝石结
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.moveTo(-11.5, 3);
      ctx.lineTo(11.5, 3);
      ctx.lineTo(16, 16.5);
      ctx.quadraticCurveTo(0, 20, -16, 16.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 鎏金裙摆边
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-14.5, 15.2); ctx.quadraticCurveTo(0, 18.4, 14.5, 15.2);
      ctx.stroke();
      // 洁白宫廷女仆围裙
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-6, 4.5);
      ctx.lineTo(6, 4.5);
      ctx.lineTo(8.5, 15.5);
      ctx.quadraticCurveTo(0, 17.5, -8.5, 15.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 绯红金心蝴蝶结
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(-2.6, 6.2, 2.3, 0, Math.PI * 2);
      ctx.arc(2.6, 6.2, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(0, 6.2, 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else if(s.id==='azure'){
      ctx.fillStyle='#263b70';
      ctx.beginPath();ctx.moveTo(-10,3);ctx.lineTo(10,3);ctx.lineTo(16,16);
      ctx.quadraticCurveTo(0,22,-16,16);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle='#fff';roundRect(ctx,-8,4,16,12,4);ctx.fill();
      ctx.fillStyle='#263354';ctx.fillRect(-9,7,18,2);
      ctx.fillStyle=s.hairMain;ctx.beginPath();ctx.ellipse(0,12,3,1.7,0,0,Math.PI*2);ctx.fill();
      ctx.fillRect(2,10,2.5,1.6);
      for(let i=-3;i<=3;i++){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(i*4,18-i*i*.19,1.3,0,Math.PI*2);ctx.fill();}
    } else {
      // 经典深海汐鲸：深蓝蕾丝领小西装 + 蓝领带
      ctx.fillStyle = s.coat;
      roundRect(ctx, -11, 3, 22, 12.5, 5.5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-8.5, 4);
      ctx.quadraticCurveTo(-3, 9.5, 0, 7.5);
      ctx.quadraticCurveTo(3, 9.5, 8.5, 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = s.ribbon;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.lineTo(-2.4, 11.5);
      ctx.lineTo(0, 13.5);
      ctx.lineTo(2.4, 11.5);
      ctx.closePath();
      ctx.fill();
    }

    tiltHead();
    const finDir = facingLeft ? -1 : 1;

    if (heroId === 'gpt') {
      // 双弯弯龙角 + 身边飘浮的小蓝光团！
      ctx.fillStyle = s.id === 'gpt_eclipse' ? '#fbbf24' : '#e0e7ff';
      ctx.strokeStyle = ink; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-11, -22); ctx.quadraticCurveTo(-18, -32, -10, -36); ctx.quadraticCurveTo(-10, -28, -5, -24); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(11, -22); ctx.quadraticCurveTo(18, -32, 10, -36); ctx.quadraticCurveTo(10, -28, 5, -24); ctx.closePath(); ctx.fill(); ctx.stroke();
      // 浮游小蓝团精灵
      const orbY = -22 + Math.sin(time * 5.2) * 3.5;
      ctx.fillStyle = '#93c5fd';
      ctx.beginPath(); ctx.arc(finDir * 24, orbY, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e3a8a';
      ctx.beginPath(); ctx.arc(finDir * 24 - 1.8, orbY, 1.1, 0, Math.PI * 2); ctx.arc(finDir * 24 + 1.8, orbY, 1.1, 0, Math.PI * 2); ctx.fill();
    } else if (heroId === 'gemini') {
      // 超大毛茸茸紫粉双猫耳
      ctx.fillStyle = s.hairMain; ctx.strokeStyle = ink; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-16, -18); ctx.lineTo(-19, -35); ctx.lineTo(-5, -24); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(16, -18); ctx.lineTo(19, -35); ctx.lineTo(5, -24); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath(); ctx.moveTo(-14, -20); ctx.lineTo(-16, -30); ctx.lineTo(-8, -24); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(14, -20); ctx.lineTo(16, -30); ctx.lineTo(8, -24); ctx.closePath(); ctx.fill();
    } else if (heroId === 'claude') {
      // 脑后黑金十字结 + 漂浮魔导星象古书！
      ctx.fillStyle = '#291a12'; ctx.strokeStyle = ink; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(finDir * 14, -18, 5, 3.4, finDir * 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath(); ctx.arc(finDir * 14, -18, 2, 0, Math.PI * 2); ctx.fill();
      // 漂浮魔导古书
      const bookY = -6 + Math.sin(time * 4.5) * 3;
      ctx.save();
      ctx.translate(-finDir * 23, bookY);
      ctx.rotate(-finDir * 0.2);
      ctx.fillStyle = s.holiday?'#864754':'#3b2417'; ctx.strokeStyle = ink; ctx.lineWidth = 2;
      roundRect(ctx, -6, -8, 12, 16, 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = s.holiday?'#efc490':'#fbbf24'; ctx.lineWidth = 1.4;
      ctx.strokeRect(-4, -6, 8, 12);
      if(s.holiday){
        ctx.beginPath();ctx.moveTo(-3,-2);ctx.lineTo(0,1);ctx.lineTo(3,-2);ctx.stroke();
        ctx.fillStyle='#eeabb0';ctx.beginPath();ctx.arc(0,1.4,1.65,0,Math.PI*2);ctx.fill();
      }
      ctx.restore();
    } else {
      // 汐鲸：专属发带 + 鲸鱼鳍耳饰 + 主题发饰
      ctx.fillStyle = s.id === 'aurora' ? '#312e81' : s.id === 'sakura' ? '#fff1f5' : '#ffffff';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.5;
      for (let i = -2; s.id!=='noel_whale' && i <= 2; i++) {
        const a = -Math.PI / 2 + i * 0.36;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 16.5, -11.5 + Math.sin(a) * 15.5, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = s.tail;
      ctx.beginPath();
      ctx.moveTo(finDir * 15, -14);
      ctx.quadraticCurveTo(finDir * 27, -12, finDir * 28, -5);
      ctx.quadraticCurveTo(finDir * 21, -2.5, finDir * 14, -8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (s.id === 'sakura') {
        ctx.fillStyle = '#fbcfe8';
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.6;
        for (let k = 0; k < 5; k++) {
          const a = (k * Math.PI * 2) / 5;
          ctx.beginPath();
          ctx.arc(finDir * 14 + Math.cos(a) * 3.2, -16.5 + Math.sin(a) * 3.2, 2.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(finDir * 14, -16.5, 1.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (s.id === 'aurora') {
        ctx.fillStyle = '#5eead4';
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(finDir * 14, -22); ctx.lineTo(finDir * 16, -18); ctx.lineTo(finDir * 19, -16.5);
        ctx.lineTo(finDir * 16, -15); ctx.lineTo(finDir * 14, -11); ctx.lineTo(finDir * 12, -15);
        ctx.lineTo(finDir * 9, -16.5); ctx.lineTo(finDir * 12, -18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = s.ribbon;
        ctx.beginPath();
        ctx.ellipse(finDir * 13.5, -17, 4.6, 3.2, finDir * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      if (s.id === 'royal') {
        ctx.save();
        ctx.translate(finDir * 6, -30);
        ctx.rotate(finDir * 0.22);
        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-6.5, 3); ctx.lineTo(-7.5, -4); ctx.lineTo(-2.8, 0); ctx.lineTo(0, -6); ctx.lineTo(2.8, 0); ctx.lineTo(7.5, -4); ctx.lineTo(6.5, 3);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(0, 0.2, 1.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }

    // 超大软糯团子脸蛋（1.5头身超可爱大头！）
    ctx.strokeStyle=ink;ctx.lineWidth=1.8;
    ctx.fillStyle = '#fff2eb';
    ctx.beginPath();
    ctx.ellipse(0, -10.5, 18.2, 16.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 脸部随瞄准方向微偏
    const lookX = Math.cos(p.angle) * 1.7 + (moving?0:Math.sin(m.phase)*.75);
    const lookY = Math.sin(p.angle) * .85+.45;

    // 粉嫩腮红 + 小斜杠 //
    ctx.fillStyle = 'rgba(255, 132, 162, 0.58)';
    ctx.beginPath();
    ctx.ellipse(-10.5 + lookX * 0.35, -5.2, 3.8, 2.2, 0, 0, Math.PI * 2);
    ctx.ellipse(10.5 + lookX * 0.35, -5.2, 3.8, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // 水灵大眼睛（结合皮肤专属 defaultExpr 呈现不同神态！）
    const eyeOffsets = [-6.8, 6.8];
    const expr = s.defaultExpr || 'happy';
    if (p.hurtFlash > 0) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-9.5 + lookX, -11.5); ctx.lineTo(-4.5 + lookX, -9); ctx.lineTo(-9.5 + lookX, -6.5);
      ctx.moveTo(9.5 + lookX, -11.5); ctx.lineTo(4.5 + lookX, -9); ctx.lineTo(9.5 + lookX, -6.5);
      ctx.stroke();
    } else if (p.joyFlash > 0) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.3;
      ctx.lineCap = 'round';
      eyeOffsets.forEach(ex => {
        ctx.beginPath();
        ctx.arc(ex + lookX, -7.5 + lookY, 3.6, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      });
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(-18, -28 + Math.sin(time * 12) * 2, 3.5, 0, Math.PI * 2);
      ctx.arc(18, -26 - Math.sin(time * 12) * 2, 2.8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const isCool = expr === 'cool' || expr === 'sharp';
      eyeOffsets.forEach((ex, idx) => {
        const cx = ex + lookX;
        const cy = -8.6 + lookY;
        const eye=heroId==='gemini'&&typeof StarEyes!=='undefined'?StarEyes.palette(s.baseSkinId||s.id,idx):null;
        const blink=(time+1+s.frame*.31)%(m.period*.79+.8);
        if (blink<.115 || (expr==='wink' && idx===1 && Math.sin(m.phase)>.42)) {
          // 樱潮 / 糖霜皮肤专属：右眼俏皮眨眼 Wink！
          ctx.strokeStyle = ink;
          ctx.lineWidth = 2.3;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(cx, cy + 1, 3.5, Math.PI * 1.12, Math.PI * 1.88);
          ctx.stroke();
          return;
        }
        ctx.save();
        ctx.translate(cx,cy);
        ctx.rotate((idx?1:-1)*m.slant*Math.PI/180);
        ctx.scale(1,(isCool?1:m.openness)*(p.recoil>0 ? .92:1));
        ctx.translate(-cx,-cy);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(cx, cy, 4.3, isCool ? 3.2 : 4.7, 0, 0, Math.PI * 2);
        ctx.fill();
        if(eye){
          const lens=ctx.createLinearGradient(0,cy-3.9,0,cy+4.6);
          lens.addColorStop(0,eye.rim);lens.addColorStop(.46,eye.main);lens.addColorStop(1,eye.light);ctx.fillStyle=lens;
        }else ctx.fillStyle = s.eyeMain;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 0.3, 3.6, isCool ? 2.8 : 4.1, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = eye?.light || s.eyeLight;
        ctx.beginPath();
        ctx.ellipse(cx, cy + (isCool ? 1.3 : 1.9), 2.3, 1.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#18223d';
        ctx.beginPath();
        ctx.ellipse(cx,cy,heroId==='gemini'?1.05:1.95,2.3,0,0,Math.PI*2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(cx - 1.55, cy - 1.55, 1.28, 0, Math.PI * 2);
        ctx.moveTo(cx+2.6,cy+1);ctx.arc(cx+2.1,cy+1,.57,0,Math.PI*2);
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        if (isCool) {
          ctx.moveTo(cx - 4.4, cy - 2.3); ctx.lineTo(cx + 4.4, cy - 2.3);
        } else {
          ctx.arc(cx, cy + 0.5, 4.5, Math.PI * 1.12, Math.PI * 1.88);
        }
        ctx.stroke();
        ctx.translate(cx+.25,cy+.3);ctx.scale(.29,.29);ctx.fillStyle=eye?.glint||s.eyeLight;
        if(eyeMarks[m.key])ctx.fill(eyeMarks[m.key]);
        ctx.restore();
      });
    }

    // 随皮肤表情变化的小嘴巴
    if (p.hurtFlash > 0) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(lookX * 0.6, -2.6, 2.1, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else if(s.id==='aurora'){
      ctx.fillStyle='#a64661';ctx.beginPath();ctx.ellipse(lookX*.5,-2,1.3,1.7,0,0,Math.PI*2);ctx.fill();
    } else if(s.id==='butler'||s.id==='claude_crimson'){
      ctx.strokeStyle=ink;ctx.lineWidth=1.25;ctx.beginPath();ctx.moveTo(-2,-2.6);ctx.quadraticCurveTo(0,s.id==='butler'?-.5:-2.5,3,-3);ctx.stroke();
    } else if (expr === 'cat'||s.id==='gem_candy') {
      // 星猫专属 :3 俏皮猫嘴
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(lookX * 0.6 - 1.8, -3.4, 1.8, 0.1 * Math.PI, 0.95 * Math.PI);
      ctx.moveTo(lookX*.6+3.6,-3.4);
      ctx.arc(lookX * 0.6 + 1.8, -3.4, 1.8, 0.05 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
    } else if (expr === 'serene' || expr === 'gentle' || expr === 'cool' || expr === 'sharp') {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(lookX * 0.6, -5.0, 2.3, 0.18 * Math.PI, 0.82 * Math.PI);
      ctx.stroke();
    } else if (expr === 'smug') {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(lookX * 0.6 - 2.6, -3.8);
      ctx.quadraticCurveTo(lookX * 0.6 + 0.4, -2.2, lookX * 0.6 + 3.0, -4.6);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#e86f7c';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(lookX * 0.6, -4.4, 2.5, 0.05 * Math.PI, 0.95 * Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // 蓬松前刘海 + 可爱修饰鬓角
    ctx.fillStyle = hairGrad;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(0, -12.5, 18.2, Math.PI * 0.98, Math.PI * 2.02);
    ctx.quadraticCurveTo(18.6,-6,15.3,-3.6);
    ctx.quadraticCurveTo(15,-15,11,-16);
    ctx.quadraticCurveTo(10,-12,4,-13);
    ctx.quadraticCurveTo(2,-14,1,-17);
    ctx.quadraticCurveTo(-1,-11,-5,-12);
    ctx.quadraticCurveTo(-10,-12,-11,-15);
    ctx.quadraticCurveTo(-15,-13,-15.3,-3.6);
    ctx.quadraticCurveTo(-18.6,-6,-18.16,-11.36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 头发天使高光点
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -22); ctx.quadraticCurveTo(-2, -24, 3, -22);
    ctx.stroke();

    ctx.lineWidth=.85;ctx.strokeStyle=s.hairLight;
    ctx.beginPath();ctx.moveTo(-13,-20);ctx.quadraticCurveTo(-14,-24,-6,-26);
    ctx.moveTo(-3,-18);ctx.quadraticCurveTo(1,-22,-1,-27);
    ctx.moveTo(9,-24);ctx.quadraticCurveTo(13,-22,13,-18);ctx.stroke();
    ctx.fillStyle='#ffffffaa';ctx.beginPath();ctx.ellipse(7,-22,1.6,.9,.33,0,Math.PI*2);ctx.fill();
    if(!s.holiday){
    // 大大弯弯呆毛
    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.quadraticCurveTo(-9 + Math.sin(time * 5.5) * 2.2, -41, -16, -34);
    ctx.quadraticCurveTo(-7, -34, -2, -29);
    ctx.fillStyle = s.hairMain;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.fill();
    ctx.stroke();

    }

    function catEarFront(){
      ctx.save();ctx.beginPath();ctx.rect(-24,-42,48,15.4);ctx.clip();
      ctx.fillStyle=s.hairMain;ctx.strokeStyle=ink;ctx.lineWidth=2.4;
      ctx.beginPath();ctx.moveTo(-16,-18);ctx.lineTo(-19,-35);ctx.lineTo(-5,-24);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(16,-18);ctx.lineTo(19,-35);ctx.lineTo(5,-24);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle='#fbcfe8';ctx.beginPath();ctx.moveTo(-14,-20);ctx.lineTo(-16,-30);ctx.lineTo(-8,-24);ctx.closePath();ctx.fill();
      ctx.beginPath();ctx.moveTo(14,-20);ctx.lineTo(16,-30);ctx.lineTo(8,-24);ctx.closePath();ctx.fill();ctx.restore();
    }
    if(s.holiday)FestiveCloth.canvasCap(ctx,s,m,p.angle);
    if(s.id==='noel_cat')catEarFront();
    if(s.id==='azure'||s.id==='sakura'||s.id==='noel_whale'){
      ctx.translate(finDir*15,-20);
      for(let i=0;i<5;i++){
        ctx.rotate(Math.PI*2/5);ctx.beginPath();ctx.ellipse(0,-3,1.8,2.6,0,0,Math.PI*2);
        ctx.fillStyle=s.id==='sakura'?'#ffc7df':'#fff';ctx.strokeStyle=s.hairDark;ctx.lineWidth=.8;ctx.fill();ctx.stroke();
      }
      ctx.fillStyle='#ffcd56';ctx.beginPath();ctx.arc(0,0,1.65,0,Math.PI*2);ctx.fill();
    }
    else {
      ctx.translate(finDir*15,-20);
      ctx.fillStyle=s.ribbon;ctx.strokeStyle=s.hairDark;ctx.lineWidth=1.25;
      ctx.beginPath();ctx.ellipse(0,0,5.2,4.6,.35,0,Math.PI*2);ctx.fill();ctx.stroke();
      if(eyeMarks[m.key]){ctx.scale(.78,.78);ctx.fillStyle='#fff4b1';ctx.fill(eyeMarks[m.key]);}
    }
    ctx.restore(); // end bob
    heldItem(ctx,p,s,time,m);

    if (p.hurtFlash > 0) {
      ctx.fillStyle = 'rgba(255, 80, 110, 0.32)';
      ctx.beginPath();
      ctx.arc(0, -3, 24, 0, Math.PI * 2);
      ctx.fill();
    }

    if (p.reloadTimer > 0) {
      const pct = 1 - p.reloadTimer / p.weapon.reloadTime;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      roundRect(ctx, -20, -47, 40, 7, 3.5);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      roundRect(ctx, -18.5, -45.5, Math.max(2, 37 * pct), 4, 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // ==================== 卡通敌人渲染 ====================
  function drawEnemy(ctx, e, time) {
    ctx.save();
    ctx.translate(e.x, e.y);
    const bob = Math.sin(time * 9 + e.seed) * 2.2;

    // 软阴影
if(CourtArt.bar(e)===undefined){
    ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, e.radius * 0.85, e.radius * 0.9, e.radius * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();

    // 冰霜减速视觉环（被霜鲸极寒喷射器命中时）
}
    if (e.slowTimer > 0) {
      ctx.save();
      ctx.strokeStyle = '#7dd3fc';
      ctx.fillStyle = 'rgba(125, 211, 252, 0.24)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, e.radius + 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Boss 二阶段狂暴猩红光环
if (e.isBoss && e.enraged && e.typeId!=='tide_queen') {
      ctx.save();
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.72)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, e.radius + 10 + Math.sin(time * 12) * 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Boss 激光预警线
    if (e.isBoss && e.chargeTimer > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.75)';
      ctx.setLineDash([8, 6]);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(e.angle) * 520, Math.sin(e.angle) * 520);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
ctx.translate(0, CourtArt.bar(e)!==undefined?0:bob);
    ctx.strokeStyle = '#182442';
    ctx.lineWidth = e.isBoss ? 3.6 : 2.6;
if(e.typeId.startsWith('tide_')){if(!CourtArt.actor(ctx,e,time))DeepTide.draw(ctx,e,time);}
else if(e.typeId==='corn')CornArt.render(ctx,e,time);
    else if(e.typeId==='catgod')Diva.catGod(ctx,e,time);
    else if (['eel','jelly','ray'].includes(e.typeId)) {
      const def=ENEMY_TYPES[e.typeId], flash=e.hitFlash>0;
      const fill=flash?'#fff':def.color;
      const oval=(x,y,w,h,color,outline=false)=>{
        ctx.beginPath(); ctx.ellipse(x,y,w,h,0,0,Math.PI*2);
        ctx.fillStyle=color; ctx.fill(); if(outline)ctx.stroke();
      };
      const eye=(x,y)=>{
        oval(x,y,3.2,4,'#122343');
        oval(x+1,y-1.5,1.2,1.4,'#fff');
      };
      ctx.lineCap='round';ctx.lineJoin='round';
      if(e.typeId==='jelly'){
        const wave=Math.sin(time*5+e.seed);
        for(let k=-2;k<=2;k++){
          const x=k*6;
          ctx.beginPath();ctx.moveTo(x,1);
          ctx.bezierCurveTo(x+8*wave,10,x-8*wave,15,x+wave*5,22-Math.abs(k)*3);
          ctx.strokeStyle='#592e77';ctx.lineWidth=5;ctx.stroke();
          ctx.strokeStyle=def.accent;ctx.lineWidth=2.4;ctx.stroke();
        }
        ctx.lineWidth=2.5;ctx.strokeStyle='#30204f';
        ctx.beginPath();ctx.moveTo(-21,3);
        ctx.bezierCurveTo(-20,-27+wave*3,20,-27+wave*3,21,3);
        ctx.quadraticCurveTo(0,13,-21,3);ctx.fillStyle=fill;ctx.fill();ctx.stroke();
        oval(-8,-11,5,2.6,'#fff3fa');
        eye(-7,-2);eye(7,-2);
        oval(0,2,2,1.5,'#ffe7aa');
        for(let i=-1;i<=1;i++)oval(i*10,8,2.8,2.8,'#fff6ab');
      } else {
        ctx.rotate(e.angle);
        if(e.typeId==='eel'){
          const bend=8*Math.sin(time*10+e.seed);
          ctx.beginPath();ctx.moveTo(6,0);
          ctx.bezierCurveTo(-9,20,-17,-16,-27,bend);
          ctx.strokeStyle='#123649';ctx.lineWidth=12;ctx.stroke();
          ctx.strokeStyle=fill;ctx.lineWidth=8;ctx.stroke();
          ctx.strokeStyle='#123649';ctx.lineWidth=2.4;
          oval(6,0,14,12,fill,true);
          oval(12,0,6,9,'#8dffcf');eye(9,-5);eye(9,5);
          ctx.beginPath();ctx.moveTo(-16,-13);ctx.lineTo(-5,-15);ctx.lineTo(-10,-7);
          ctx.lineTo(-2,-10);ctx.lineTo(-13,3);ctx.lineTo(-10,-5);ctx.lineTo(-18,-3);ctx.closePath();
          ctx.fillStyle='#ffe665';ctx.fill();ctx.lineWidth=1.5;ctx.stroke();
        } else {
          const wing=29+3*Math.sin(time*6+e.seed);
          ctx.beginPath();ctx.moveTo(-8,0);ctx.quadraticCurveTo(-23,bob*4,-35,0);ctx.stroke();
          ctx.beginPath();ctx.moveTo(20,0);
          ctx.quadraticCurveTo(16,-17,-9,-wing);ctx.quadraticCurveTo(-5,-12,-18,0);
          ctx.quadraticCurveTo(-5,12,-9,wing);ctx.quadraticCurveTo(16,17,20,0);
          ctx.fillStyle=fill;ctx.fill();ctx.stroke();
          oval(3,0,13,9,flash?'white':def.accent);
          for(const sign of [-1,1]){
            eye(10,sign*5);
            oval(-3,sign*16,2.5,2.5,'#edffff');oval(3,sign*13,1.6,1.6,'#edffff');
          }
        }
      }
    } else if (e.typeId === 'diver') {
      // 圆滚滚复古发条潜水头盔兵
      ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#60a5fa';
      roundRect(ctx, -13, 0, 26, 15, 6);
      ctx.fill();
      ctx.stroke();

      // 铜色潜水球头盔
      ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#fbbf24';
      ctx.beginPath();
      ctx.arc(0, -7, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 发光红护目镜
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(Math.cos(e.angle) * 4, -7 + Math.sin(e.angle) * 2, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = e.state === 'chase' ? '#ef4444' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(Math.cos(e.angle) * 5, -7 + Math.sin(e.angle) * 2, 4.2, 0, Math.PI * 2);
      ctx.fill();

      // 头顶小发条天线
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.lineTo(0, -28);
      ctx.stroke();
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(0, -29, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (e.typeId === 'octo') {
      // Q版海盗章鱼突击手
      ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#a855f7';
      // 触手
      for (let i = -2; i <= 2; i++) {
        const w = Math.sin(time * 12 + i + e.seed) * 3;
        ctx.beginPath();
        ctx.arc(i * 6.5, 13 + w, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // 紫圆头
      ctx.beginPath();
      ctx.arc(0, -4, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 粉白反光
      ctx.fillStyle = '#e9d5ff';
      ctx.beginPath();
      ctx.ellipse(-6, -12, 4.5, 2.6, -0.4, 0, Math.PI * 2);
      ctx.fill();
      // 海盗眼罩与邪恶大眼
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(5, -4, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#182442';
      ctx.beginPath();
      ctx.arc(6, -4, 2.3, 0, Math.PI * 2);
      ctx.fill();
      // 左眼黑眼罩
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(-6, -4, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-16, -9);
      ctx.lineTo(14, -13);
      ctx.stroke();
    } else if (e.typeId === 'crab') {
      // 重装红壳螃蟹机甲卫士
      ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#f97316';
      ctx.beginPath();
      ctx.ellipse(0, 0, 24, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 两个大能量钳
      ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#ef4444';
      ctx.beginPath();
      ctx.arc(-22, -9, 9.5, 0, Math.PI * 2);
      ctx.arc(22, -9, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 护目甲条
      ctx.fillStyle = '#1e293b';
      roundRect(ctx, -13, -7, 26, 9, 4);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(-6, -2.5, 3, 0, Math.PI * 2);
      ctx.arc(6, -2.5, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.typeId === 'doubao') {
      // ===== 精英怪：豆包拟人形象（棕色波波头 + 标志浅蓝圆耳大耳机 + 蓝白卫衣 + 漂浮AI语音气泡） =====
      const fl = e.hitFlash > 0;
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.globalAlpha = 0.45 + Math.sin(time * 6) * 0.15;
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(0, 0, 29, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();

      ctx.fillStyle = fl ? '#ffffff' : '#38bdf8';
      roundRect(ctx, -14, 3, 28, 16, 7);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, -7, 5, 14, 11, 4);
      ctx.fill();

      ctx.fillStyle = fl ? '#ffffff' : '#6b442a';
      ctx.beginPath();
      ctx.ellipse(0, -8, 19.5, 18.5, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#fff2eb';
      ctx.beginPath();
      ctx.arc(0, -8, 14.5, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = 'rgba(255, 140, 160, 0.52)';
      ctx.beginPath(); ctx.ellipse(-8, -4.5, 3, 1.8, 0, 0, Math.PI * 2); ctx.ellipse(8, -4.5, 3, 1.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2b1e24';
      ctx.beginPath(); ctx.ellipse(-5.2, -8, 2.6, 3.3, 0, 0, Math.PI * 2); ctx.ellipse(5.2, -8, 2.6, 3.3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-6, -9.2, 1.1, 0, Math.PI * 2); ctx.arc(4.4, -9.2, 1.1, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#2b1e24'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, -4.5, 2.8, 0.12 * Math.PI, 0.88 * Math.PI); ctx.stroke();

      ctx.fillStyle = fl ? '#ffffff' : '#6b442a';
      ctx.beginPath();
      ctx.arc(0, -10.5, 15.2, Math.PI * 1.05, Math.PI * 1.95);
      ctx.lineTo(12, -10); ctx.lineTo(5, -13); ctx.lineTo(0, -9.5); ctx.lineTo(-5, -13); ctx.lineTo(-12, -10);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // 标志性超大浅蓝圆耳大耳机
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.arc(0, -10, 19.5, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      ctx.strokeStyle = '#182442'; ctx.lineWidth = 2.2;
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath(); ctx.ellipse(-18, -8, 5.5, 8.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(18, -8, 5.5, 8.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath(); ctx.ellipse(-18, -8, 2.8, 4.6, 0, 0, Math.PI * 2); ctx.ellipse(18, -8, 2.8, 4.6, 0, 0, Math.PI * 2); ctx.fill();

      // 身边漂浮蓝色 AI 对话气泡
      const bY = -22 + Math.sin(time * 6) * 3;
      ctx.fillStyle = '#38bdf8';
      roundRect(ctx, 18, bY - 7, 16, 11, 5);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(22.5, bY - 1.5, 1.3, 0, Math.PI * 2); ctx.arc(26, bY - 1.5, 1.3, 0, Math.PI * 2); ctx.arc(29.5, bY - 1.5, 1.3, 0, Math.PI * 2); ctx.fill();
    } else if (e.typeId === 'muscle_liang') {
      // ===== 隐藏 BOSS：肌肉形态梁文峰（细框反光眼镜 + 超夸张Q版倒三角肌肉猛男 + 麒麟臂 + 深蓝DS背心 + 算力气场！） =====
      const fl = e.hitFlash > 0;
      const flex = Math.sin(time * (e.enraged ? 14 : 6)) * 2.5;

      ctx.save();
      ctx.strokeStyle = e.enraged ? '#fbbf24' : '#38bdf8';
      ctx.globalAlpha = 0.62;
      ctx.lineWidth = 3.5;
      for (let k = 0; k < 6; k++) {
        const a = time * 4 + (k * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 38, Math.sin(a) * 38);
        ctx.lineTo(Math.cos(a) * (48 + Math.sin(time * 12 + k) * 6), Math.sin(a) * (48 + Math.sin(time * 12 + k) * 6));
        ctx.stroke();
      }
      ctx.restore();

      ctx.fillStyle = fl ? '#ffffff' : '#fcd5b5';
      ctx.strokeStyle = '#182442';
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.ellipse(-34, 4 - flex * 0.4, 15, 12, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-42, 16 + flex, 11.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(34, 4 + flex * 0.4, 15, 12, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(42, 16 - flex, 11.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = fl ? '#ffffff' : '#1d4ed8';
      ctx.beginPath();
      ctx.moveTo(-30, -8); ctx.lineTo(30, -8); ctx.lineTo(20, 26); ctx.lineTo(-20, 26);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      ctx.strokeStyle = '#60a5fa'; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(-11, 3, 10, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.arc(11, 3, 10, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('DS', 0, 20);

      ctx.strokeStyle = '#182442'; ctx.lineWidth = 3.0;
      ctx.fillStyle = fl ? '#ffffff' : '#ffe3cc';
      ctx.beginPath(); ctx.ellipse(0, -21, 17, 15.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(0, -24, 17.5, Math.PI * 0.95, Math.PI * 2.05);
      ctx.lineTo(14, -22); ctx.lineTo(6, -27); ctx.lineTo(-2, -23); ctx.lineTo(-10, -27); ctx.lineTo(-15, -22);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // 细框反光眼镜（动漫必杀闪白光！）
      ctx.fillStyle = e.enraged ? '#fef08a' : '#e0f2fe';
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.1;
      roundRect(ctx, -13.5, -24, 11.5, 7.5, 2.5); ctx.fill(); ctx.stroke();
      roundRect(ctx, 2, -24, 11.5, 7.5, 2.5); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-2, -20.5); ctx.lineTo(2, -20.5); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-11, -18); ctx.lineTo(-6, -23);
      ctx.moveTo(4.5, -18); ctx.lineTo(9.5, -23);
      ctx.stroke();

      ctx.strokeStyle = '#182442'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, -13.5, 4.5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    } else {
      // BOSS：深渊鲸影·利维坦 MK-II
      ctx.save();
      ctx.rotate(e.angle);
      // 机械尾翼喷焰
      ctx.fillStyle = '#2dd4bf';
      ctx.beginPath();
      ctx.moveTo(-34, 0);
      ctx.lineTo(-54 - Math.sin(time * 20) * 6, -18);
      ctx.lineTo(-44, 0);
      ctx.lineTo(-54 - Math.sin(time * 20) * 6, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 侧翼炮台
      ctx.fillStyle = '#312e81';
      roundRect(ctx, -14, -44, 24, 16, 6);
      ctx.fill();
      ctx.stroke();
      roundRect(ctx, -14, 28, 24, 16, 6);
      ctx.fill();
      ctx.stroke();

      // 巨型鲸形机甲主体
      ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#1e1b4b';
      ctx.beginPath();
      ctx.ellipse(0, 0, 42, 31, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 发光极光符文与赤红机械眼
      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(2, 0, 18, -0.8, 0.8);
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(22, -12, 5.5, 0, Math.PI * 2);
      ctx.arc(22, 12, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore(); // end bob

    // 眩晕星星环（被鲸歌技能击中时）
    if (e.stunTimer > 0) {
      for (let i = 0; i < 3; i++) {
        const a = time * 8 + (i * Math.PI * 2) / 3;
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 16, -e.radius - 10 + Math.sin(a) * 4, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 漫画感叹号警觉气泡
    if (e.alertBubble > 0) {
      ctx.save();
      ctx.translate(0, -e.radius - 22);
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.font = '900 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', 0, 1);
      ctx.restore();
    }

    // 精英/Boss 趣味头顶语音气泡
    if (e.sayTimer > 0 && e.sayText) {
      ctx.save();
      ctx.translate(0, -e.radius - 38);
      ctx.font = 'bold 11.5px "PingFang SC", "Microsoft YaHei", sans-serif';
      const cw = ctx.measureText(e.sayText).width + 16;
      ctx.fillStyle = e.isSecretBoss ? '#fef08a' : '#e0f2fe';
      ctx.strokeStyle = '#182442';
      ctx.lineWidth = 2;
      roundRect(ctx, -cw / 2, -11, cw, 21, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = e.isSecretBoss ? '#b91c1c' : '#0369a1';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(e.sayText, 0, -0.5);
      ctx.restore();
    }

    // 血条（受伤或 Boss/精英 时显示）
    if (!(e.typeId==='tide_queen'&&e.tideAwake&&!document.getElementById('courtFocusHUD')?.hidden) && !e.ambient && !e.cast?.air && (e.hp < e.maxHp || e.isBoss || e.isElite)) {
      const bw = e.isBoss ? 84 : e.isElite ? 56 : 38;
      const bh = e.isBoss ? 8 : 5.5;
const by=e.typeId.startsWith('tide_')?(CourtArt.bar(e)??DeepTide.barY(e)):e.typeId==='corn'?-46:-e.radius-16;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      roundRect(ctx, -bw / 2 - 1.5, by - 1.5, bw + 3, bh + 3, 4);
      ctx.fill();
      ctx.fillStyle = e.isSecretBoss ? '#fbbf24' : e.isBoss ? '#f43f5e' : e.isElite ? '#38bdf8' : '#fb7185';
      roundRect(ctx, -bw / 2, by, Math.max(0, bw * (e.hp / e.maxHp)), bh, 2.5);
      ctx.fill();
      if (e.isBoss || e.isElite) {
        ctx.font = 'bold 10.5px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.8;
        ctx.strokeText(e.name, 0, by - 6);
        ctx.fillStyle = e.isSecretBoss ? '#fde047' : e.isBoss ? '#fda4af' : '#bae6fd';
        ctx.fillText(e.name, 0, by - 6);
      }
    }

    ctx.restore();
  }

  // ==================== 搜刮容器渲染 ====================
  function drawContainer(ctx, c, time, isNearest) {
    const def = CONTAINER_TYPES[c.type] || CONTAINER_TYPES.crate;
    const hw = def.w / 2;
    const hh = def.h / 2;
    const empty = !searchable(c);

    ctx.save();
    ctx.translate(c.x, c.y);

    if (!empty && def.accent) {
      const glow = ctx.createLinearGradient(0, -hh - 58, 0, 0);
      glow.addColorStop(0, def.accent + '00');
      glow.addColorStop(1, def.accent + 'bd');
      ctx.fillStyle = glow;
      ctx.fillRect(-hw + 4, -hh - 58, def.w - 8, hh + 58);
      ctx.strokeStyle = def.accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, hh - 2, hw + 8 + Math.sin(time * 4) * 3, 10, 0, 0, Math.PI*2);
      ctx.stroke();
    }
    // 底座阴影
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
    roundRect(ctx, -hw + 2, -hh + 5, def.w, def.h, 8);
    ctx.fill();

    // 高亮可交互光圈
    if (isNearest && !empty) {
      const pulse = 1 + Math.sin(time * 8) * 0.08;
      ctx.save();
      ctx.scale(pulse, pulse);
      ctx.strokeStyle = c.type === 'safe' ? '#38bdf8' : '#fde047';
      ctx.lineWidth = 3.5;
      roundRect(ctx, -hw - 6, -hh - 6, def.w + 12, def.h + 12, 12);
      ctx.stroke();
      ctx.restore();
    }

    // 箱体主体
    ctx.globalAlpha = empty ? 0.55 : 1;
    ctx.fillStyle = def.color;
    ctx.strokeStyle = '#182442';
    ctx.lineWidth = 2.8;
    roundRect(ctx, -hw, -hh, def.w, def.h, 8);
    ctx.fill();
    ctx.stroke();

    // 箱盖顶面
    ctx.fillStyle = def.top;
    roundRect(ctx, -hw + 4, -hh + 4, def.w - 8, def.h * 0.48, 5);
    ctx.fill();

    // 类型专属卡通装饰
    if (c.type === 'medbox') {
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, -9, -3, 18, 6, 2);
      ctx.fill();
      roundRect(ctx, -3, -9, 6, 18, 2);
      ctx.fill();
    } else if (c.type === 'safe') {
      // 蓝鲸保险柜：炫酷蓝鲸徽章 + 密码盘
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.arc(0, 2, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = empty ? '#64748b' : c.searched ? '#22c55e' : '#fbbf24';
      ctx.beginPath();
      ctx.arc(hw - 10, -hh + 10, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (c.type === 'gunbox') {
      ctx.strokeStyle = '#182442';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-hw + 8, 2);
      ctx.lineTo(hw - 8, 2);
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      roundRect(ctx, -6, -2, 12, 8, 2);
      ctx.fill();
      ctx.stroke();
    } else if (def.accent) {
      ctx.fillStyle = def.accent;
      ctx.fillRect(-hw + 2, -3, def.w - 4, 6);
      ctx.fillRect(-hw + 6, -hh + 2, 4, def.h - 4);
      ctx.fillRect(hw - 10, -hh + 2, 4, def.h - 4);
      ctx.strokeStyle = '#231840';
      ctx.lineWidth = 2.5;
      const points = c.type === 'elitebox'
        ? [[0,-13],[11,0],[0,13],[-11,0]]
        : [[-14,-8],[-6,-2],[0,-14],[6,-2],[14,-8],[10,9],[-10,9]];
      ctx.beginPath();
      points.forEach(([x,y]) => ctx.lineTo(x,y));
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.fillRect(-2,-3,4,6);
    } else if (c.type === 'deathbox') {
      ctx.fillStyle = '#fde047';
      roundRect(ctx, -3.5, -hh + 2, 7, def.h - 4, 2);
      ctx.fill();
      roundRect(ctx, -hw + 2, -3.5, def.w - 4, 7, 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-hw + 6, 4);
      ctx.lineTo(hw - 6, 4);
      ctx.stroke();
    }

    // 未搜刮星光闪烁提示
    if (!c.searched && !empty) {
      const sp = 0.5 + 0.5 * Math.sin(time * 5 + c.x);
      ctx.fillStyle = c.type === 'safe' ? '#38bdf8' : '#fef08a';
      ctx.globalAlpha = sp;
      ctx.beginPath();
      ctx.arc(hw - 4, -hh - 2, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 最近箱子弹出漫画提示条
    if (isNearest && !empty) {
      ctx.globalAlpha = 1;
      const label = c.type === 'safe' && !c.searched ? '长按搜刮 / F  3 秒解锁' : c.searched ? `${def.name} (继续查看)` : `按 F / 点击 搜刮 ${def.name}`;
      ctx.font = 'bold 12px "PingFang SC", "Microsoft YaHei", sans-serif';
      const tw = ctx.measureText(label).width + 18;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      roundRect(ctx, -tw / 2, -hh - 32, tw, 24, 12);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, -hh - 20);
    }

    ctx.restore();
  }

  // ==================== 鲸鱼潜艇撤离点渲染 ====================
  function drawExtractZone(ctx, zone, time, extractingRatio, showLabel = true) {
    ctx.save();
    ctx.translate(zone.x, zone.y);

    // 声呐扩散波纹
    for (let i = 0; i < 3; i++) {
      const phase = ((time * 0.7 + i * 0.33) % 1);
      const r = zone.radius * (0.45 + phase * 0.75);
      ctx.strokeStyle = extractingRatio > 0 ? '#22c55e' : '#38bdf8';
      ctx.globalAlpha = (1 - phase) * 0.55;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // 柔和撤离区底盘
    const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, zone.radius);
    if (extractingRatio > 0) {
      grad.addColorStop(0, 'rgba(34, 197, 94, 0.36)');
      grad.addColorStop(1, 'rgba(34, 197, 94, 0.06)');
    } else {
      grad.addColorStop(0, 'rgba(56, 189, 248, 0.30)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0.05)');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, zone.radius, 0, Math.PI * 2);
    ctx.fill();

    // 旋转虚线圆圈
    ctx.save();
    ctx.rotate(time * 0.8);
    ctx.strokeStyle = extractingRatio > 0 ? '#4ade80' : '#7dd3fc';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, zone.radius - 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 中央可爱小鲸鱼浮标图标
    const floatY = Math.sin(time * 4) * 4;
    ctx.save();
    ctx.translate(0, floatY);
    ctx.fillStyle = extractingRatio > 0 ? '#22c55e' : '#0284c7';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // 尾鳍
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.lineTo(-32, -10);
    ctx.lineTo(-29, 0);
    ctx.lineTo(-32, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // 潜望镜与小眼睛
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(10, -2, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 撤离点名称标签
    if(showLabel){
    ctx.font = 'bold 13px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3.5;
    ctx.strokeText(`🐳 ${zone.name}`, 0, zone.radius + 18);
    ctx.fillText(`🐳 ${zone.name}`, 0, zone.radius + 18);
    }

    // 正在撤离时的圆弧进度条
    if (extractingRatio > 0) {
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, zone.radius + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * extractingRatio);
      ctx.stroke();
    }

    ctx.restore();
  }

  // ==================== 战术隐匿草丛（底影 + 摇曳叶冠双层渲染） ====================
  function bushPalette(mapId) {
    if (mapId === 'abyss_ruins') {
      return { base: '#0f3c42', mid: '#0d9488', top: '#2dd4bf', hi: '#99f6e4', dot: '#c084fc', stroke: '#091f2e' };
    }
    if (mapId === 'frost_dock') {
      return { base: '#11535c', mid: '#14b8a6', top: '#5eead4', hi: '#ccfbf1', dot: '#e0f2fe', stroke: '#102d42' };
    }
    return { base: '#156046', mid: '#16a34a', top: '#4ade80', hi: '#bbf7d0', dot: '#fde047', stroke: '#12382b' };
  }

  // Painted ground plan: moonlit irrigation channels, rows, cover paths and the landing ring.
  // 静态地形预渲染至离屏 Canvas，避免每帧创建数百个 Path2D 与多次 clip 导致掉帧。
  let cornFloorCache = null;
  function getCornFloorCanvas(waveDone) {
    if (typeof document === 'undefined' || !document.createElement) return null;
    const key = waveDone ? 1 : 0;
    if (cornFloorCache && cornFloorCache.key === key) return cornFloorCache.canvas;
    const cw = 1200, ch = 900;
    const off = document.createElement('canvas');
    off.width = cw; off.height = ch;
    const c = off.getContext('2d');
    if (!c) return null;
    c.save();
    c.scale(cw / 2000, ch / 1500);
    const path = (d, fill, stroke, width) => {
      const p = new Path2D(d);
      if (fill) { c.fillStyle = fill; c.fill(p); }
      if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(p); }
    };
    const oval = (x, y, rx, ry, fill, stroke, width) => {
      c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      if (fill) { c.fillStyle = fill; c.fill(); }
      if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(); }
    };
    const violet = c.createLinearGradient(0, 0, 1650, 1500);
    violet.addColorStop(0, '#263448'); violet.addColorStop(.47, '#485a48'); violet.addColorStop(1, '#344452');
    c.fillStyle = violet; c.fillRect(40, 38, 1920, 1424);
    path('M 42 433 Q 229 484 153 602 T 153 726 M 1957 950 Q 1779 887 1843 1030 T 1920 1209', null, '#212f44', 60);
    path('M 42 433 Q 229 484 153 602 T 153 726 M 1957 950 Q 1779 887 1843 1030 T 1920 1209', null, '#6f8ca2', 3);
    const roads = 'M 1000 1458 Q 1006 1292 948 1159 Q 885 1031 970 887 Q 1010 805 1000 715 Q 982 558 1056 451 Q 1089 402 1099 360 M 152 779 Q 334 777 421 826 T 670 815 Q 837 742 974 777 Q 1296 856 1459 810 T 1857 791';
    c.lineCap = 'round'; c.lineJoin = 'round';
    path(roads, null, '#292c3c91', 111); path(roads, null, '#9c855a', 98); path(roads, null, '#dac28d56', 85);
    c.setLineDash([7, 24]); path(roads, null, '#d4b77a9c', 2); c.setLineDash([]);
    const fillField = (x, y, w, h) => {
      c.save(); c.translate(x, y);
      const p = new Path2D(); p.roundRect(0, 0, w, h, 28);
      c.fillStyle = '#586744'; c.fill(p); c.clip(p);
      c.strokeStyle = '#87854d'; c.lineWidth = 2; c.stroke(p);
      for (let j = 19; j < h; j += 30) {
        path('M 10 ' + j + ' C ' + w * .39 + ' ' + (j - 9) + ' ' + w * .58 + ' ' + (j + 18) + ' ' + (w - 9) + ' ' + j, null, '#384e47', 12);
        path('M 10 ' + (j - 3) + ' C ' + w * .39 + ' ' + (j - 12) + ' ' + w * .58 + ' ' + (j + 13) + ' ' + (w - 9) + ' ' + (j - 3), null, '#9c9b55', 3);
        for (let i = 19; i < w - 13; i += 44) {
          const yy = j + 5 * Math.sin(i * .029);
          path('M ' + i + ' ' + yy + ' q-12 -2 -15 -10 q11 -5 15 9 q6 -12 14 -7 q-3 10 -14 8Z', '#e1b9678e');
        }
      }
      c.restore();
    };
    for (const a of [[228, 536, 154, 194], [539, 609, 123, 147], [1272, 454, 198, 135], [1611, 760, 145, 133], [649, 1108, 170, 176], [1191, 1180, 214, 168], [437, 1330, 236, 92]]) fillField(...a);
    const x = 1000, y = 746;
    oval(x, y, 230, 216, '#9d8c5c4c', '#dab46a', 3);
    c.setLineDash([8, 13]); oval(x, y, 193, 181, null, '#f5d177', 3); c.setLineDash([]);
    oval(x, y, 132, 127, '#4c5646a6', '#ad9e67', 2);
    oval(x, y, 70, 66, null, '#f8d88aaa', 3.3);
    path('M968 733 Q974 699 1004 691 Q1038 697 1033 738 Q1028 776 992 799 Q959 777 968 733Z', '#caab59', '#e9c979', 3);
    path('M991 795 Q945 774 952 740 Q982 749 990 781 Q1014 744 1048 738 Q1042 786 991 795Z', '#a2b274', '#c5c984', 2.5);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) oval(982 + i * 14, 717 + j * 13, 5, 5, '#fad984');
    c.font = '800 24px "PingFang SC","Microsoft YaHei",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#f8dc99ba'; c.fillText('月照空降坪', x, y - 145);
    c.font = '800 17px "PingFang SC","Microsoft YaHei",sans-serif'; c.fillStyle = '#f6ddab99';
    c.fillText(waveDone ? '空降已触发 · 每局一次' : '踏入空降坪 · 8 只糯玉米突袭', 1000, 918);
    c.fillText('南侧农道｜出击入口', 1000, 1443);
    c.restore();
    cornFloorCache = { key, canvas: off };
    return off;
  }

  function drawCornValleyFloor(ctx, W, H, time, waveDone = false) {
    const cached = getCornFloorCanvas(waveDone);
    if (cached) {
      ctx.drawImage(cached, 0, 0, W, H);
    }
    ctx.save();
    ctx.scale(W / 2000, H / 1500);
    const oval = (x, y, rx, ry, fill, stroke, width) => {
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.lineWidth = width; ctx.strokeStyle = stroke; ctx.stroke(); }
    };
    for (const [px, py] of [[807, 665], [1198, 665], [817, 850], [1188, 850], [1000, 1179], [1261, 465], [291, 786], [1676, 799]]) {
      const a = Math.sin(time * 2 + px) * .08 + .4;
      oval(px, py, 25, 18, 'rgba(248,207,113,' + a * .22 + ')');
      oval(px, py, 7, 7, '#5a433b', '#dca55f', 2);
      oval(px, py - 2, 3.5, 3.5, '#fff0a4');
    }
    ctx.restore();
  }
  function drawBushBase(ctx, b, mapId) {
    const pal = bushPalette(mapId);
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
    for (const c of b.clumps) {
      ctx.beginPath();
      ctx.ellipse(c.ox + 2, c.oy + 7, c.r * 1.04, c.r * 0.86, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = pal.base;
    ctx.globalAlpha = 0.65;
    for (const c of b.clumps) {
      ctx.beginPath();
      ctx.arc(c.ox, c.oy + 2, c.r * 0.96, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBushCanopy(ctx, b, time, mapId, playerInside) {
    const pal = bushPalette(mapId);
    const rustle = b.rustle > 0 ? Math.sin(time * 38) * 3.2 * Math.min(1, b.rustle) : 0;
    const sway = Math.sin(time * 2.2 + b.phase) * 2.2 + rustle;

    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.globalAlpha = playerInside ? 0.42 : 0.92;

    // 底层深色叶团 + 卡通粗描边
    ctx.fillStyle = pal.base;
    ctx.strokeStyle = pal.stroke;
    ctx.lineWidth = 2.4;
    for (const c of b.clumps) {
      ctx.beginPath();
      ctx.arc(c.ox + sway * 0.35, c.oy, c.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 中层饱满绿叶团
    ctx.fillStyle = pal.mid;
    for (const c of b.clumps) {
      ctx.beginPath();
      ctx.arc(c.ox + sway * 0.6, c.oy - 3, c.r * 0.82, 0, Math.PI * 2);
      ctx.fill();
    }

    // 顶层高光叶簇与摇曳草尖
    ctx.fillStyle = pal.top;
    for (let i = 0; i < b.clumps.length; i++) {
      const c = b.clumps[i];
      ctx.beginPath();
      ctx.arc(c.ox - c.r * 0.16 + sway * 0.9, c.oy - c.r * 0.24, c.r * 0.48, 0, Math.PI * 2);
      ctx.fill();
    }

    // 几束卡通尖草叶
    ctx.strokeStyle = pal.hi;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    for (let i = 0; i < b.blades.length; i++) {
      const bl = b.blades[i];
      const tipX = bl.ox + Math.cos(bl.ang) * bl.len + sway * 1.15;
      const tipY = bl.oy + Math.sin(bl.ang) * bl.len - 4;
      ctx.beginPath();
      ctx.moveTo(bl.ox, bl.oy);
      ctx.quadraticCurveTo(bl.ox + sway * 0.5, bl.oy - bl.len * 0.55, tipX, tipY);
      ctx.stroke();
    }

    // 荧光点/海花小点缀
    ctx.fillStyle = pal.dot;
    for (let i = 0; i < b.clumps.length; i += 2) {
      const c = b.clumps[i];
      ctx.beginPath();
      ctx.arc(c.ox + c.r * 0.28 + sway * 0.85, c.oy - c.r * 0.12, 3.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // 玩家藏身当前草丛时，在边缘绘一圈柔和的翠绿战术隐匿边界
    if (playerInside) {
      ctx.globalAlpha = 0.72;
      ctx.strokeStyle = '#6ee7b7';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, b.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }

  return {
    getSkin,profile,
    renderWhalePortraitSVG,drawTrail,drawMotif,
    roundRect,
    drawChibiWhalePlayer,
    drawEnemy,
    drawContainer,
    drawExtractZone,
    drawCornValleyFloor,
    drawBushBase,
    drawBushCanopy,
  };
})();
