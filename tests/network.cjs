// node tests/network.cjs — 模拟 MQTT 回送、双通道投递、断线和换房。
const vm = require('node:vm');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const sockets = [], timers = new Map(), events = [];
let channel, timerID = 0;
class Socket {
  constructor() { sockets.push(this); this.readyState = 1; this.bufferedAmount = 0; }
  send() {}
  close() { this.readyState = 3; }
  accept() {
    this.onopen();
    this.onmessage({data: Uint8Array.from([32,2,0,0]).buffer});
  }
}
const context = {
  WebSocket: Socket, TextEncoder, TextDecoder, Uint8Array, ArrayBuffer,
  BroadcastChannel: class {constructor(){channel=this} postMessage(){} close(){}},
  document: {addEventListener(){}}, window: {addEventListener(){}},
  setTimeout(fn,ms){timers.set(++timerID,{fn,ms});return timerID},
  clearTimeout(id){timers.delete(id)}, setInterval(){},clearInterval(){}
};
const net = vm.runInNewContext(fs.readFileSync(__dirname+'/../src/net.js','utf8')+'\nNet;',context);
net.setListeners({onGameMsg:m=>events.push(m)});
net.joinRoom('1234');
sockets[0].accept();
assert(net.getStatus().connected);
function broadcast(msg){
  channel.onmessage({data:{room:'1234',json:JSON.stringify(msg)}});
}
broadcast({sid:'wh_host0001',seq:1,t:'hello',isHost:true,prepVersion:1});
broadcast({sid:'wh_guest0001',seq:2,t:'raid_start'});
assert.equal(events.length,0);
const hit={sid:'wh_host0001',seq:2,t:'hit_enemy',dmg:9};
broadcast(hit);
const payload = new TextEncoder().encode(JSON.stringify(hit));
const bytes=Uint8Array.from([48,payload.length+3,0,1,97,...payload]);
for (const data of [bytes.slice(0,5),bytes.slice(5)]) sockets[0].onmessage({data:data.buffer});
assert.equal(events.length,1);
broadcast({sid:'wh_host0001',seq:4,t:'pos',x:4});
broadcast({sid:'wh_host0001',seq:3,t:'pos',x:3});
assert.equal(events.length,2);
assert.equal(events[1].x,4);
sockets[0].onclose();
assert(!net.getStatus().connected);
[...timers.values()].find(t=>t.ms===800).fn();
sockets[1].accept();
net.joinRoom('4567');
sockets[2].accept();
sockets[1].onclose();
assert.equal(net.getStatus().roomCode,'4567');
assert(net.getStatus().connected);
net.leaveRoom();
console.log('network tests passed');
