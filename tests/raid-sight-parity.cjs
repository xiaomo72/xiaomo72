// Check that the broad phase preserves the production exact predicate, including touching corners.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let seed=401;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
for(const file of ['src/engine.js','public/feiyue/palace.html']){
const s=fs.readFileSync(file,'utf8'),a=s.indexOf('  function segmentHitsRect('),b=s.indexOf('  // ==================== 草丛',a);
const code=s.slice(a,b).replace('const dx = x2 - x1;', 'calls++;const dx = x2 - x1;');
const api=vm.runInNewContext('let calls=0;'+code+';({hasLineOfSight,segmentHitsRect,reset:()=>{let n=calls;calls=0;return n;}})');
let checks=0,brute=0,candidates=0;
const test=(pts,walls)=>{const base=!walls.some(w=>api.segmentHitsRect(...pts,w));brute+=api.reset();assert.equal(api.hasLineOfSight(...pts,walls),base);candidates+=api.reset();checks++;};
const edge={x:7,y:10,w:5,h:4};
for(const p of [[3,8,7,10],[4,10,15,10],[7,0,7,12],[12,14,12,14],[6,12,6,12],[9,12,9,12],[7,10,6.99999999999,10]])test(p,[edge]);
const walls=Array.from({length:200},()=>({x:rand()*1930,y:rand()*1630,w:2+rand()*75,h:2+rand()*60}));
for(let i=0;i<12000;i++){let x=rand()*2000,y=rand()*1700;test([x,y,x+(rand()-.5)*420,y+(rand()-.5)*420],walls);}
assert(candidates<brute/2);console.log(JSON.stringify({file,checks,exactCallsBefore:brute,exactCallsAfter:candidates}));}
