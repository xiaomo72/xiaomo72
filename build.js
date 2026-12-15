const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');
const tpl = fs.readFileSync(path.join(srcDir, 'template.html'), 'utf8');
const css = fs.readFileSync(path.join(srcDir, 'styles.css'), 'utf8');

const jsFiles = ['data.js', 'honors.js', 'audio.js', 'art.js', 'net.js', 'duo.js', 'arena.js', 'cloud.js', 'engine.js', 'ui.js'];
const jsBundle = jsFiles
  .map(f => `\n// ----- ${f} -----\n` + fs.readFileSync(path.join(srcDir, f), 'utf8'))
  .join('\n');

const outHtml = tpl
  .replace('/*__INLINE_CSS__*/', () => css)
  .replace('/*__INLINE_JS__*/', () => jsBundle);

const outPath = path.join(__dirname, 'index.html');
fs.writeFileSync(outPath, outHtml, 'utf8');

const pubDir = path.join(__dirname, 'public');
fs.mkdirSync(pubDir, { recursive: true });
fs.writeFileSync(path.join(pubDir, 'index.html'), outHtml, 'utf8');

fs.writeFileSync(path.join(__dirname, '.bundle-check.js'), jsBundle, 'utf8');

console.log(`Built ${outPath} & public/index.html (${(Buffer.byteLength(outHtml, 'utf8') / 1024).toFixed(1)} KB)`);
