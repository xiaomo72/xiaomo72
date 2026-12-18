// node tests/room_reconnect.cjs — 模拟短时断线，验证同节点重连、房间席位和准备状态。
const vm = require('node:vm');
const fs = require('node:fs');
const assert = require('node:assert/strict');

const netCode = fs.readFileSync(__dirname + '/../src/net.js', 'utf8');
const sockets = [];
const jobs = new Map();
const incoming = [];
let ms = 0;
let seq = 0;

function timer(fn, delay, repeat = false) {
  jobs.set(++seq, { fn, delay, due: ms + delay, repeat });
  return seq;
}

function run(duration) {
  for (let i = 0; i < duration; i += 25) {
    ms += 25;
    for (const [id, j] of [...jobs]) {
      if (j.due <= ms && jobs.has(id)) {
        if (j.repeat) j.due += j.delay;
        else jobs.delete(id);
        j.fn();
      }
    }
    while (incoming.length) incoming.shift()();
  }
}

let outageUntil=0, forceOffline=false;
class MockSocket {
  constructor(url) {
    this.url=url;this.offline=forceOffline&&ms<outageUntil;
    sockets.push(this);
    this.topics = new Set();
    this.readyState = 1;
    this.bufferedAmount = 0;
    incoming.push(() => this.onopen && this.onopen());
  }
  send(b) {
    if (b[0] === 0x10) {
      if(this.offline){this.close();return;}
      return incoming.push(() => this.onmessage && this.onmessage({ data: Uint8Array.from([0x20, 0x02, 0x00, 0x00]).buffer }));
    }
    if (b[0] === 0xc0 || b[0] === 0xe0) return;
    let i = 1;
    while (b[i++] & 0x80) {}
    if (b[0] !== 0x30) i += 2; // SUBSCRIBE / UNSUBSCRIBE packet id
    const tLen = (b[i] << 8) | b[i + 1];
    const topic = new TextDecoder().decode(b.slice(i + 2, i + 2 + tLen));
    if (b[0] === 0x82) this.topics.add(topic);
    if (b[0] === 0xa2) this.topics.delete(topic);
    if (b[0] === 0x30) {
      const payloadText = new TextDecoder().decode(b.slice(i + 2 + tLen));
      // 确保联机厅广播绝不包含明文密码字段
      if (topic.includes('lobby_hall')) {
        assert(!payloadText.includes('whale777'), '明文密码不应出现在联机厅广播中');
      }
      for (const s of sockets) {
        if (s.readyState === 1 && s.topics.has(topic)) {
          incoming.push(() => s.onmessage && s.onmessage({ data: b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }));
        }
      }
    }
  }
  close() {
    this.topics.clear();
    this.readyState = 3;
    if (this.onclose) incoming.push(() => this.onclose());
  }
}

function createClient(name) {
  const denied = [];
  const toasts = [], starts=[], chat=[], world=[];
  const context = {
    WebSocket: MockSocket,
    TextEncoder,
    TextDecoder,
    ArrayBuffer,
    Uint8Array,
    Math,
    Date: { now: () => 1760000000000 + ms },
    document: { hidden: false, addEventListener() {} },
    window: { addEventListener() {} },
    setInterval: (f, t) => timer(f, t, true),
    clearInterval: (id) => jobs.delete(id),
    setTimeout: (f, t) => timer(f, t, false),
    clearTimeout: (id) => jobs.delete(id),
  };
  const Net = vm.runInNewContext(netCode + '\nNet;', context);
  Net.setName(name);
  Net.setListeners({
    onWorldChat:m=>world.push(m),onChat:m=>chat.push(m),onGameMsg:m=>{if(m.t==='raid_start')starts.push(m);},
    onJoinDenied: (r) => denied.push(r),
    onToast: (m) => toasts.push(m),
  });
  return { Net, denied, toasts, starts, chat, world, socket:sockets.at(-1) };
}



const host=createClient('房主'),guest=createClient('队员 A');host.Net.startHall();guest.Net.startHall();run(500);
const room=host.Net.createRoom();run(100);guest.Net.joinRoom(room);run(500);
host.Net.setReady(true);guest.Net.setReady(true);run(200);assert(host.Net.canStart());
const socket=sockets.at(-1),oldUrl=socket.url,id=guest.Net.myId;
forceOffline=true;outageUntil=ms+12000;socket.close();run(10300);
assert.equal(guest.Net.getStatus().roomCode,room);assert(guest.Net.getStatus().reconnecting);assert.equal(guest.Net.setReady(true),false);
assert.equal(host.Net.getStatus().peers[0].id,id);assert(host.Net.getStatus().peers[0].reconnecting);assert(!host.Net.canStart());
run(10500);assert(guest.Net.getStatus().connected);assert.equal(sockets.at(-1).url,oldUrl);
assert.equal(guest.Net.myId,id);assert.equal(guest.Net.getStatus().roomCode,room);
assert(!guest.Net.getStatus().reconnecting);assert(!host.Net.getStatus().peers[0].reconnecting);
assert(!host.Net.canStart());assert(!guest.Net.getStatus().selfReady);
host.Net.setReady(true);guest.Net.setReady(true);run(250);assert(host.Net.canStart());
host.Net.setProfileGetter(()=>({inRaid:true}));guest.Net.setProfileGetter(()=>({inRaid:true,raidSeed:'match1'}));host.Net.sendHello();guest.Net.sendHello();run(400);
outageUntil=ms+3000;sockets.at(-1).close();run(9000);
assert(guest.Net.getStatus().connected);assert.equal(guest.Net.getStatus().roomCode,room);assert(guest.Net.getStatus().peers[0].inRaid);
console.log('Short blackout retains seat/identity and broker, blocks premature ready, then reconnects before launch and during the same match');
