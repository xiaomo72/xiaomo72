const fs=require('node:fs'),path=require('node:path');
module.exports=function(publicDir,officialHtml){
  const hook='</body>';
  if(officialHtml.split(hook).length!==2)throw Error('Unexpected original game template');
  const script=fs.readFileSync(path.join(__dirname,'account-bridge.js'),'utf8');
  const boot="window.addEventListener('DOMContentLoaded', () => App.init());";
  if(officialHtml.split(boot).length!==2)throw Error('Unexpected original game initialization');
  const gate="(location.origin==='https://xiaomo72.cc.cd'||location.hostname==='127.0.0.1') && parent!==window";
  const bridge=officialHtml
    // Static Assets redirects /hub/account-bridge.html to /hub/account-bridge.
    // Both paths are the same hidden document. Mark it before App initializes.
    .replace("location.pathname === '/hub/account-bridge.html'", "['/hub/account-bridge','/hub/account-bridge.html'].includes(location.pathname)")
    .replace(boot,()=> "if("+gate+") { "+boot+" }")
    .replace('<head>','<head><base href="/"><meta name="robots" content="noindex,nofollow"><style>body{visibility:hidden}</style>')
    .replace(hook,()=>'<script>'+script+'</script>'+hook);
  fs.writeFileSync(path.join(publicDir,'hub','account-bridge.html'),bridge);
};
