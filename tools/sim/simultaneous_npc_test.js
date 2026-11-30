const assert = require('assert');
const path = require('path');
const scripts = path.join(path.resolve(process.argv[2] || '.'), 'game/games/noir-trpg/scripts');
for (const file of ['00World', '01Narrative', '02Press', '04Incidents', '05Scenarios', '06StoryDirector', '07StoryActions', '08StoryFlow']) {
  require(path.join(scripts, file + '.js'));
}
const game = globalThis.NoirTRPG;
const scenarios = globalThis.NoirScenarios;
const story = globalThis.NoirStory;

function setup() {
  let seed = 11;
  const random = () => ((seed = seed * 16807 % 2147483647) / 2147483647);
  const state = game.create(Array.from({length: 8}, (_, i) => ({id: 'p' + i, name: '사람' + i, bot: true})), random);
  scenarios.start(state, random);
  scenarios.afterGathering?.(state);
  state.stage = 'plan';
  state.day = 2;
  state.turn = 0;
  const mafia = state.players.filter(player => player.team === 'mafia');
  const target = story.npc(state, 'bellringer');
  for (const player of mafia) {
    player.location = 'chapel';
    player.used = {small: false, big: false};
  }
  target.location = 'chapel';
  target.pressure = 20;
  const witness = state.players.find(player => player.team === 'town');
  witness.location = 'chapel';
  witness.used = {small: false, big: false};
  return {state, mafia, target, witness};
}

function action(state, player, verb) {
  const choice = scenarios.choices(state, player, 'big').find(item => item.verb === verb && item.npc === 'bellringer');
  assert.ok(choice, `${verb} 선택 가능`);
  assert.equal(game.queue(state, player.id, choice), null);
}

{
  const {state, mafia, target, witness} = setup();
  action(state, mafia[0], 'recruitNpc');
  action(state, mafia[1], 'recruitNpc');
  game.resolveBig(state, () => 0.99);
  assert.ok(target.recruited, '첫 영입 성공');
  const second = state.feed.filter(entry => entry.to.includes(mafia[1].id)).map(entry => entry.text).join('\n');
  assert.match(second, /함께.*끌어들|함께.*영입/, '두 번째 사람도 같은 영입에 참여한 결과를 받음');
  assert.doesNotMatch(second, /현재 장소·소지품·대상 상태에서 실행할 수 없습니다/);
  const seen = state.feed.filter(entry => entry.to.includes(witness.id)).map(entry => entry.text).join('\n');
  assert.ok(seen.includes(mafia[1].name + '이 종지기를 마피아 편으로 끌어들이려 했습니다') ||
    seen.includes(mafia[1].name + '가 종지기를 마피아 편으로 끌어들이려 했습니다'), '목격자가 두 번째 시도도 봄');
  assert.ok(witness.known.some(note => note.text.includes(mafia[1].name) && note.text.includes('마피아 전용 행동')), '목격자의 단서에도 두 번째 시도 기록');
  const history = state.scenario.continuation.actions.filter(entry => entry.type === 'recruitNpc' && entry.target === target.id);
  assert.deepEqual(history.map(entry => entry.who), mafia.map(player => player.id), '두 사람의 행동이 각각 이력에 남음');
  assert.equal(state.scenario.continuation.recruitWins, 1, '한 번의 영입 성공으로 셈');
}

{
  const {state, mafia, target} = setup();
  target.pressure = 0;
  action(state, mafia[0], 'recruitNpc');
  action(state, mafia[1], 'threatNpc');
  game.resolveBig(state, () => 0.99);
  assert.ok(target.recruited, '영입 성공');
  assert.equal(target.pressedDay, state.day, '같은 때 고른 협박도 처리');
  assert.equal(target.pressure, 3, '협박 효과는 영입 뒤 적용');
  const second = state.feed.filter(entry => entry.to.includes(mafia[1].id)).map(entry => entry.text).join('\n');
  assert.doesNotMatch(second, /현재 장소·소지품·대상 상태에서 실행할 수 없습니다/);
}

{
  const {state, mafia, target} = setup();
  target.recruited = true;
  target.recruitedEpoch = state.epoch - 1;
  const staleAction = {type: 'scene', sceneKey: 'story-action', verb: 'recruitNpc', npc: target.id};
  state.plans[mafia[0].id] = staleAction;
  assert.ok(scenarios.validate(state, mafia[0], staleAction, 'big'), '이전 턴에 영입된 대상은 다시 고를 수 없음');
  scenarios.resolve(state, mafia[0], staleAction, () => 0.99);
  assert.ok(!state.scenario.continuation.actions.some(entry => entry.who === mafia[0].id && entry.type === 'recruitNpc'), '지난 턴 영입은 공동 행동이 아님');
}

{
  const {state, mafia, target} = setup();
  target.recruited = true;
  target.recruitedEpoch = state.epoch;
  const unqueuedAction = {type: 'scene', sceneKey: 'story-action', verb: 'recruitNpc', npc: target.id};
  scenarios.resolve(state, mafia[0], unqueuedAction, () => 0.99);
  assert.ok(!state.scenario.continuation.actions.some(entry => entry.who === mafia[0].id && entry.type === 'recruitNpc'), '이전에 접수하지 않은 행동은 공동 행동이 아님');
}

{
  const {state, mafia, target} = setup();
  target.recruited = true;
  target.recruitedEpoch = state.epoch;
  const other = story.npc(state, 'nurse');
  other.location = 'chapel';
  other.recruited = true;
  other.recruitedEpoch = state.epoch - 1;
  const differentTarget = {type: 'scene', sceneKey: 'story-action', verb: 'recruitNpc', npc: other.id};
  state.plans[mafia[0].id] = differentTarget;
  scenarios.resolve(state, mafia[0], differentTarget, () => 0.99);
  assert.ok(!state.scenario.continuation.actions.some(entry => entry.who === mafia[0].id && entry.target === other.id), '다른 대상의 당일 영입은 이전 영입을 풀지 않음');
}

{
  const {state, mafia, target} = setup();
  target.pressure = 0;
  action(state, mafia[0], 'recruitNpc');
  action(state, mafia[1], 'recruitNpc');
  game.resolveBig(state, () => 0.01);
  assert.equal(!!target.recruited, false, '첫 영입이 실패하면 두 번째도 별도로 판정');
  for (const player of mafia) {
    assert.ok(state.feed.some(entry => entry.to.includes(player.id) && /종지기가 영입을 거절/.test(entry.text)), '각자 거절 결과를 받음');
  }
}

{
  const {state, mafia, target} = setup();
  target.pressure = 0;
  action(state, mafia[0], 'threatNpc');
  action(state, mafia[1], 'recruitNpc');
  game.resolveBig(state, () => 0.5);
  assert.equal(target.pressure, 3, '먼저 고른 협박이 반영됨');
  assert.ok(target.recruited, '뒤의 영입은 협박의 압박을 반영해 성공');
}
console.log('동시 영입과 협박 처리 통과');


