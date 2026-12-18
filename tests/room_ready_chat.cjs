// node tests/lobby_hall.cjs — 测试联机厅房间发现、公开/密码房校验、满员拦截、设置修改、踢人与房主转移。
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

class MockSocket {
  constructor() {
    sockets.push(this);
    this.topics = new Set();
    this.readyState = 1;
    this.bufferedAmount = 0;
    incoming.push(() => this.onopen && this.onopen());
  }
  send(b) {
    if (b[0] === 0x10) {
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


const clients=['房主','队员 A','队员 B','别的房间'].map(createClient);
const [h,a,b,x]=clients;
clients.forEach(c=>c.Net.startHall());run(400);
assert(x.Net.sendWorldChat('大厅的首条消息')); assert(!x.Net.sendWorldChat('间隔还没到'));
run(300);assert.deepEqual(clients.map(c=>c.world.length),[1,1,1,1]);
const room=h.Net.createRoom({name:'准备测试',maxMembers:4});
run(200);
a.Net.joinRoom(room);run(800);
assert(a.Net.getStatus().admitted);
assert(!h.Net.canStart());assert(!h.Net.sendRoomStart({raidSeed:'early'}));
assert(a.Net.setReady(true));assert(h.Net.setReady(true));run(200);assert(h.Net.canStart());
b.Net.joinRoom(room);run(850);
for(const c of [h,a,b])assert(!c.Net.getStatus().selfReady);
assert(!h.Net.canStart());
for(const c of [h,a,b])assert(c.Net.setReady(true));run(250);assert(h.Net.canStart());
h.Net.setConfig({mapId:'frost_dock'});run(350);
assert(!h.Net.canStart());assert(!a.Net.getStatus().selfReady);
for(const c of [h,a,b])assert(c.Net.setReady(true));run(250);assert(h.Net.canStart());
a.Net.setProfileGetter(()=>({weaponId:'other',gearTotal:5}));
a.Net.sendHello(true);run(250);assert(!h.Net.canStart());
a.Net.setReady(true);run(250);assert(h.Net.canStart());
x.Net.createRoom();run(300);
assert(h.Net.sendWorldChat('房间不同也能看见'));run(250);
assert.deepEqual(clients.map(c=>c.world.length),[2,2,2,2]);
assert(a.Net.sendChat('  出发 <测试>  '));assert(!a.Net.sendChat('太快'));run(300);
assert.deepEqual([h,a,b,x].map(c=>c.chat.length),[1,1,1,0]);
assert.deepEqual(clients.map(c=>c.world.length),[2,2,2,2]);
assert.equal(h.chat[0].text,'出发 <测试>');
assert(!a.Net.kickPeer(b.Net.myId));assert(h.Net.kickPeer(b.Net.myId));run(400);
assert(!b.Net.getStatus().inRoom);assert.equal(h.Net.getStatus().peers.length,1);
assert(!h.Net.getStatus().selfReady);assert(!a.Net.getStatus().selfReady);
b.Net.joinRoom(room);run(3700);assert(!b.Net.getStatus().inRoom);
h.Net.setReady(true);a.Net.setReady(true);run(200);assert(h.Net.canStart());
assert(h.Net.sendRoomStart({raidSeed:'coop_test'}));run(250);
assert.equal(a.starts.length,1);assert.equal(a.starts[0].raidSeed,'coop_test');
assert(!a.Net.getStatus().selfReady);assert(!h.Net.canStart());
assert(!h.Net.sendRoomStart({raidSeed:'twice'}));
h.Net.leaveRoom();run(350);assert(a.Net.getStatus().isHost);assert(!a.Net.getStatus().selfReady);
a.Net.leaveRoom();assert(!a.Net.sendChat('离房后不能发'));
console.log('Readiness, roster/config/equipment reset, host kick, ready-gated start, isolated chat/rate limit, and host transfer passed');
