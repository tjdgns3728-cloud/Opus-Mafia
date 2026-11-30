const assert = require('assert');
const fs = require('fs');
const path = require('path');
const scripts = path.join(path.resolve(process.argv[2] || '.'), 'game/games/noir-trpg/scripts');

for (const file of ['00World', '01Narrative', '02Press', '04Incidents', '05Scenarios', '06StoryDirector', '07StoryActions', '08StoryFlow', '09Minds']) {
  require(path.join(scripts, file + '.js'));
}
globalThis.WebEngine = {room() {}, Component: class {}, define() {}};
for (const file of ['03Visuals', '20Interface']) {
  new Function('WebEngine', fs.readFileSync(path.join(scripts, file + '.js'), 'utf8'))(globalThis.WebEngine);
}
const game = globalThis.NoirTRPG;
const scenarios = globalThis.NoirScenarios;
let seed = 11;
const random = () => ((seed = seed * 16807 % 2147483647) / 2147483647);
const players = Array.from({length: 8}, (_, i) => ({id: 'p' + i, name: '사람' + i, bot: true}));
const state = game.create(players, random);
scenarios.start(state);
scenarios.afterGathering?.(state);

const player = state.players[0];
const witnessText = '이안이 술집 주인을 마피아 편으로 끌어들이려 했습니다. (마피아 전용 행동)';
game.emit(state, [player.id], 'story', witnessText);
game.learn(state, player.id, witnessText, null, '직접 살핀 현장', 'observed');
const screen = NoirScreen.read(game.view(state, player.id)).text;
const notes = screen.split('■ 내 단서')[1].split('\n■ ')[0];
assert.ok(notes.includes(witnessText), '내 단서에 실제 본문이 있어야 함');
assert.ok(!/기록 (\d+)[^\n]*\n같은 목격 · 수첩 기록 \1/.test(notes), '자기 기록을 가리키지 않아야 함');
console.log('AI 단서 목록에 목격 본문 유지 통과');
