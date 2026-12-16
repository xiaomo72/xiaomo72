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
  const toasts = [];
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
    onJoinDenied: (r) => denied.push(r),
    onToast: (m) => toasts.push(m),
  });
  return { Net, denied, toasts };
}

// 1. 房主建公开房，浏览者打开联机厅自动发现并一键进入
const hostA = createClient('汐鲸房主');
const viewerB = createClient('星猫队员');
const guestC = createClient('星龙路人');

const openRoomId = hostA.Net.createRoom({
  mapId: 'shallow_station',
  difficultyId: 'hard',
  name: '浅湾公开摸大红',
  password: '',
  maxMembers: 3,
});
run(250);

viewerB.Net.startHall();
run(350);
let rooms = viewerB.Net.getHallRooms();
assert.equal(rooms.length, 1);
assert.equal(rooms[0].roomId, openRoomId);
assert.equal(rooms[0].name, '浅湾公开摸大红');
assert.equal(rooms[0].hasPassword, false);
assert.equal(rooms[0].memberCount, 1);
assert.equal(rooms[0].maxMembers, 3);

// 浏览者直接加入公开房（复用已连接 WS）
assert.equal(viewerB.Net.verifyRoomPassword(openRoomId, ''), true);
viewerB.Net.joinRoom(openRoomId, false);
run(250);
assert.equal(hostA.Net.getStatus().peers.length, 1);
assert.equal(viewerB.Net.getStatus().peers.length, 1);
assert.equal(viewerB.Net.getStatus().roomName, '浅湾公开摸大红');

// 2. 房主改为加密房（带密码 + 2 人上限），并测试密码拦截与满员拦截
hostA.Net.leaveRoom(false);
viewerB.Net.leaveRoom(false);
run(250);
assert.equal(viewerB.Net.getHallRooms().length, 0, '房间无人后应从联机厅移除');

const lockedRoomId = hostA.Net.createRoom({
  mapId: 'frost_dock',
  difficultyId: 'extreme',
  name: '好友私密开黑',
  password: 'whale777',
  maxMembers: 2,
});
run(300);

viewerB.Net.refreshHall();
guestC.Net.startHall();
run(350);
rooms = viewerB.Net.getHallRooms();
assert.equal(rooms.length, 1);
assert.equal(rooms[0].hasPassword, true);
assert.equal(viewerB.Net.verifyRoomPassword(lockedRoomId, 'wrong'), false);
assert.equal(viewerB.Net.verifyRoomPassword(lockedRoomId, 'whale777'), true);

// 绕过前端校验直接用错密码强闯，房主应权威拦截并退房
guestC.Net.joinRoom(lockedRoomId, false, null, { password: 'wrong' });
run(300);
assert.equal(guestC.Net.getStatus().inRoom, false, '错误密码必须被房主踢出');
assert.equal(guestC.denied.length, 1);
assert.equal(hostA.Net.getStatus().peers.length, 0);

// 正确密码加入成功
viewerB.Net.joinRoom(lockedRoomId, false, null, { password: 'whale777' });
run(300);
assert.equal(viewerB.Net.getStatus().inRoom, true);
assert.equal(hostA.Net.getStatus().peers.length, 1);

// 满员（2/2）时第 3 人即使密码正确也被拦截
guestC.Net.joinRoom(lockedRoomId, false, null, { password: 'whale777' });
run(300);
assert.equal(guestC.Net.getStatus().inRoom, false, '满员时第 3 人应被拦截');
assert(guestC.denied[guestC.denied.length - 1].includes('满'));

// 3. 房主动态取消密码并扩容到 4 人，第 3 人无需密码可直接加入
hostA.Net.updateRoomMeta({ name: '对外开放大红车', password: '', maxMembers: 4 });
run(300);
assert.equal(viewerB.Net.getStatus().hasPassword, false);
assert.equal(viewerB.Net.getStatus().roomName, '对外开放大红车');
guestC.Net.joinRoom(lockedRoomId, false);
run(300);
assert.equal(guestC.Net.getStatus().inRoom, true);
assert.equal(hostA.Net.getStatus().peers.length, 2);

// 4. 房主踢人测试
hostA.Net.kickPeer(guestC.Net.myId);
run(250);
assert.equal(guestC.Net.getStatus().inRoom, false);
assert.equal(hostA.Net.getStatus().peers.length, 1);

// 5. 房主退出时由队员继承房主并继续在联机厅保留房间
hostA.Net.leaveRoom(false);
run(350);
assert.equal(viewerB.Net.getStatus().isHost, true, '队员应接任新房主');
assert.equal(viewerB.Net.getStatus().roomName, '对外开放大红车');
guestC.Net.refreshHall();
run(350);
const afterTransfer = guestC.Net.getHallRooms();
assert.equal(afterTransfer.length, 1);
assert.equal(afterTransfer[0].hostId, viewerB.Net.myId);

// 6. 最后一人退出后房间从联机厅消失
viewerB.Net.leaveRoom(false);
run(250);
assert.equal(guestC.Net.getHallRooms().length, 0);

// 7. 隐藏临时房（用于单人排八人双排）不应广播到联机厅
hostA.Net.createRoom({ mapId: 'shallow_station', difficultyId: 'normal', hidden: true });
run(350);
guestC.Net.refreshHall();
run(350);
assert.equal(guestC.Net.getHallRooms().length, 0, '隐藏临时房不应出现在联机厅');

hostA.Net.leaveRoom(false);
viewerB.Net.stopHall();
guestC.Net.stopHall();

console.log('lobby hall & password room tests passed');
