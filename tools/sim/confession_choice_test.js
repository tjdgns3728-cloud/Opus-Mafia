const assert = require('assert');
const path = require('path');
const scripts = path.join(path.resolve(process.argv[2] || '.'), 'game/games/noir-trpg/scripts');

for (const file of ['00World', '01Narrative', '02Press', '04Incidents', '05Scenarios', '06StoryDirector', '07StoryActions', '08StoryFlow']) {
  require(path.join(scripts, file + '.js'));
}
const game = globalThis.NoirTRPG;
const scenarios = globalThis.NoirScenarios;
const story = globalThis.NoirStory;
let seed = 11;
const random = () => ((seed = seed * 16807 % 2147483647) / 2147483647);
const players = Array.from({length: 8}, (_, i) => ({id: 'p' + i, name: '사람' + i, bot: true}));
const state = game.create(players, random);
scenarios.start(state);
scenarios.afterGathering?.(state);

const player = state.players[0];
player.location = 'chapel';
player.used = {small: false, big: false};
Object.assign(state, {day: 3, turn: 0, epoch: 7, stage: 'plan'});
story.refreshIncidents(state);
const findChoice = (slot, branch) => story.incidentChoices(state, player, slot)
  .find(choice => choice.incident === 'confession' && choice.branch === branch);
const read = findChoice('small', 'read');
const watch = findChoice('big', 'watch');
assert.ok(read && watch, '읽기와 감시가 함께 제시됨');

assert.equal(game.smallAct(state, player.id, read, () => 0.99), null, '쪽지 읽기 접수');
assert.ok(player.known.some(note => note.text.includes('익명 쪽지')), '쪽지 내용 기록');
assert.ok(!findChoice('small', 'read'), '같은 읽기 반복 방지');
assert.ok(findChoice('big', 'watch'), '읽은 뒤 감시 선택 가능');
assert.equal(game.queue(state, player.id, watch), null, '큰 행동 감시 접수');
assert.equal(story.resolveIncident(state, player, watch, () => 0.99), null, '감시 처리');
assert.equal(state.scenario.continuation.flags.confessionWatcher, player.id, '감시자 기록');
assert.ok(!findChoice('big', 'watch'), '감시 후 사건 종료');
console.log('쪽지 읽기 → 감시 접수 및 처리 통과');
