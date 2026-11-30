const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(process.argv[2] || '.');
const dir = path.join(root, 'game/games/noir-trpg/scripts');
let rules;
const engine = {Component: class {}, define() {}, room(value) { rules = value; }};
for (const file of fs.readdirSync(dir).filter(name => name.endsWith('.js')).sort()) {
  new Function('WebEngine', fs.readFileSync(path.join(dir, file), 'utf8'))(engine);
}
const C = globalThis.NoirTRPG;
const seats = Array.from({length: 8}, (_, i) => ({id: 'p'+i, name: '주민'+i, bot: i === 7}));
let seed = 71;
const random = () => ((seed = seed * 16807 % 2147483647) / 2147483647);
const state = C.create(seats, random);
globalThis.NoirScenarios.start(state, random);
let closed;
const room = {state, random, seat: () => ({on: true}), refresh() {}, engine: {time: 100},
  ai: {mode: 'off'}, closePhase() { closed++; }};
function press(id, req) {
  const result = rules.act(room, id, req);
  assert.equal(result.ok, true, JSON.stringify(result));
}
for (const label of ['1일째 낮 1', '1일째 낮 2']) {
  assert.equal(C.view(state, 'p0').time, label);
  state.stage = 'move';
  state.moveChoice = {};
  state.moveLocked = false;
  state.ready = [];
  state.opened = room.engine.time;
  closed = 0;
  for (const p of seats) {
    assert.equal(closed, 0, '아직 이동을 고르지 않은 자리');
    press(p.id, {type:'action', stage:'move', epoch:state.epoch, action:{type:'stay'}});
  }
  assert.equal(closed, 1, '마지막 자리의 이동 선택 직후');
  state.stage = 'plan';
  state.ready = [];
  state.ai.pending = 1; // 선택과 무관한 채팅 요청이 남은 경우
  closed = 0;
  for (const p of seats) {
    assert.equal(closed, 0, '아직 행동을 정하지 않은 자리');
    assert.deepEqual(state.players.find(q => q.id === p.id).used, {big:false, small:false});
    press(p.id, {type:'action', slot:'small', stage:'plan', epoch:state.epoch, action:{type:'observe'}});
    press(p.id, {type:'action', slot:'big', stage:'plan', epoch:state.epoch, action:{type:'wait'}});
    press(p.id, {type:'ready'});
  }
  assert.equal(closed, 1, '마지막 선택 직후 시간 경과 없이 진행');
  state.ai.pending = 0;
  C.nextTurn(state);
  console.log(label + ' · 여덟 자리 이동·작은 행동·큰 행동, 마지막 선택 직후 진행');
}
assert.equal(C.view(state, 'p0').time, '1일째 밤 1');
// 구금은 큰 행동만 막는다. 사람 자리에는 작은 행동을 정할 시간이 남는다.
state.turn = 1;
state.stage = 'plan';
state.players[0].jailEpoch = state.epoch;
state.ready = seats.filter(p => !p.bot && p.id !== 'p0').map(p => p.id);
state.plans[seats[7].id] = {type:'wait'};
closed = 0;
press(seats[1].id, {type:'ready'});
assert.equal(closed, 0);
press('p0', {type:'action', slot:'small', stage:'plan', epoch:state.epoch, action:{type:'observe'}});
press('p0', {type:'ready'});
assert.equal(closed, 1);

state.stage = 'repick';
state.ready = [];
state.plans = {};
state.repickIds = ['p1', 'p7'];
closed = 0;
const chooseAgain = id => rules.act(room, id, {type:'action', slot:'big', stage:'repick', epoch:state.epoch, action:{type:'wait'}});
assert.equal(chooseAgain('p2').ok, false);
assert.equal(chooseAgain('p1').ok, true);
assert.deepEqual(state.plans.p1, {type:'wait'});
assert.equal(closed, 0);
assert.equal(chooseAgain('p7').ok, true);
assert.deepEqual(state.plans.p7, {type:'wait'});
assert.equal(closed, 1);
console.log('다시 고를 두 자리가 제출하면 둘의 새 선택을 저장하고 즉시 진행');

state.turn = 2;
C.nextTurn(state);
assert.equal(C.view(state, 'p0').time, '2일째 낮 1');
console.log('1일째 밤 1 → 2일째 낮 1');

