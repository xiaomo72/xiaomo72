const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');
const tpl = fs.readFileSync(path.join(srcDir, 'template.html'), 'utf8')
  .replace('<!-- MUSEUM_SCREEN -->',()=>fs.readFileSync(path.join(srcDir,'museum.html'),'utf8'))
  .replace('<!-- SEA_ROOM -->',()=>fs.readFileSync(path.join(srcDir,'sea-room.html'),'utf8'))
  .replace('<!-- ACTION_MARK -->',()=>fs.readFileSync(path.join(srcDir,'action-mark.svg'),'utf8').trim());
// Embed each WebP atlas once so the downloadable game also works offline.
const artCss = Array.from({length:5}, (_,sheet)=>{
  const bytes=fs.readFileSync(path.join(srcDir,'loot','atlas-'+sheet+'.webp'));
  return `.loot-pic.sheet-${sheet}{background-image:url(data:image/webp;base64,${bytes.toString('base64')})}`;
}).join('\n');
const hallCss = fs.readFileSync(path.join(srcDir,'collection-room.css'),'utf8')+'\n:root{--room-picture:url(data:image/webp;base64,'+fs.readFileSync(path.join(srcDir,'collection-hall.webp')).toString('base64')+')}';
const css = fs.readFileSync(path.join(srcDir, 'styles.css'), 'utf8') + '\n' + fs.readFileSync(path.join(srcDir,'museum.css'),'utf8') + '\n' + fs.readFileSync(path.join(srcDir,'sea-room.css'),'utf8') + '\n' + fs.readFileSync(path.join(srcDir,'action-mark.css'),'utf8') + '\n' + fs.readFileSync(path.join(srcDir,'map-events.css'),'utf8') + '\n' + artCss + '\n' + hallCss + '\n'+fs.readFileSync(path.join(srcDir,'court/style.css'),'utf8')+'\n'+fs.readFileSync(path.join(srcDir,'holiday.css'),'utf8');

const feiFrames=Array.from({length:192},(_,i)=>`${(i/192*100).toFixed(5)}%{background-position:${(i%16)/15*100}% ${Math.floor(i/16)/11*100}%}`).join('');
const feiCss=fs.readFileSync(path.join(srcDir,'feiyue.css'),'utf8')+'\n@keyframes fei-idle{'+feiFrames+'100%{background-position:0 0}}';
const jsFiles = ['data.js', 'winter-combat.js', 'honors.js', 'audio.js', 'music.js', 'star-eyes.js', 'diva.js', 'corn.js', 'court/account.js', 'court/court.js', 'art.js', 'net.js', 'duo.js', 'arena.js', 'cloud.js', 'presence.js', 'map-atelier.js', 'map-events.js', 'map-wings.js', 'map-labels.js', 'map-sync.js', 'engine.js', 'trial.js', 'museum-swim.js', 'museum-fx.js', 'collection-room.js','museum.js', 'sea-fauna.js', 'ui.js','court/news.js'];
const courtDir=path.join(srcDir,'court');
const courtMedia=fs.readdirSync(courtDir).filter(n=>/^art-\d+\.json$/.test(n)).sort()
  .flatMap(n=>JSON.parse(fs.readFileSync(path.join(courtDir,n),'utf8')));
const jsBundle = jsFiles
  .map(f => `\n// ----- ${f} -----\n` + fs.readFileSync(path.join(srcDir, f), 'utf8'))
  .join('\n').replace('/*__COURT_MEDIA__*/',()=>JSON.stringify(courtMedia)).replace(/SPRITE_(0|1)/g,(_,n)=>'data:image/webp;base64,'+fs.readFileSync(path.join(srcDir,'sprite'+n+'.webp')).toString('base64'));

const outHtml = tpl
  .replace('/*__INLINE_CSS__*/', () => css + '\n' + feiCss)
  .replace('/*__INLINE_JS__*/', () => jsBundle);

const outPath = path.join(__dirname, 'index.html');
fs.writeFileSync(outPath, outHtml, 'utf8');

const pubDir = path.join(__dirname, 'public');
fs.mkdirSync(pubDir, { recursive: true });
fs.writeFileSync(path.join(pubDir, 'index.html'), outHtml, 'utf8');
require('./preview/hub/build.cjs')(pubDir, outHtml);

fs.writeFileSync(path.join(__dirname, '.bundle-check.js'), jsBundle, 'utf8');

console.log(`Built ${outPath} & public/index.html (${(Buffer.byteLength(outHtml, 'utf8') / 1024).toFixed(1)} KB)`);

// node build.js --offline <output.html> packs the six tracks for local play.
if(process.argv[2]==='--offline'){
  const files=path.join(pubDir,'music');
  const tracks=Object.fromEntries(fs.readdirSync(files).filter(f=>f.endsWith('.mp3')).map(f=>[
    f.slice(0,-4),'data:audio/mpeg;base64,'+fs.readFileSync(path.join(files,f)).toString('base64')
  ]));
  fs.writeFileSync(process.argv[3]||'offline.html',outHtml.replace('const HarborScore=(()=>',()=> 'const PACKED_MUSIC='+JSON.stringify(tracks)+';\nconst HarborScore=(()=>'));
}
