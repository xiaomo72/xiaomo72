// 游客额度与角色存档、云档和离线备份相互独立。只计算前台对局的真实经过时间。
// 同源标签页合并累计值的高水位，不用每帧 dt（低帧率会截断）或设备日期。
function createGuestTrial() {
  const key='whale.guest.play.v1', limit=20*60*1000;
  let used=0, saved=0, running=false, last=null, failed=false;
  function advance() {
    if (last===null) return;
    const now=performance.now();
    used=Math.min(limit,used+Math.max(0,now-last));
    last=Math.max(last,now);
  }
  function merge(write) {
    try {
      const raw=localStorage.getItem(key);
      if(raw!==null && !/^[0-9]{1,8}$/.test(raw)) throw Error('invalid clock');
      const prev=Number(raw);
      used=Math.max(used,Math.min(limit,prev));
      // 同一浏览器另一个页面不得以较旧的进度覆盖本页，反之亦然。
      const ms=Math.floor(used);
      if(write && (raw===null || prev!==ms)) localStorage.setItem(key,String(ms));
      saved=write ? ms : prev;
      failed=false;
    } catch { failed=true; }
  }
  function status() {
    const remaining=Math.max(0,limit-used);
    const seconds=Math.ceil(remaining/1000);
    return {remaining,seconds,expired:remaining===0,failed,running,
      text:String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')};
  }
  function read() {
    advance();
    merge(false);
    return status();
  }
  function check() {
    advance();
    merge(true);
    return status();
  }
  function start(visible) {
    if (!running) {
      running=true;
      last=visible?performance.now():null;
    }
    return status();
  }
  function tick() {
    advance();
    if(used-saved>=1000 || (used===limit && saved!==limit)) merge(true);
    return status();
  }
  function visibility(visible) {
    if(!running)return read();
    advance();
    last=visible?performance.now():null;
    merge(true);
    return status();
  }
  function stop() {
    if (running) {
      advance();
      last=null;running=false;
      merge(true);
    }
    return status();
  }
  return {key,read,check,start,tick,visibility,stop,status};
}
