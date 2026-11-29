// Run from the repository root with node tools/sim/story_choices_test.js .
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.resolve(process.argv[2] || '.', 'game/games/noir-trpg/scripts');
for (const file of ['00World', '01Narrative', '02Press', '04Incidents', '05Scenarios', '06StoryDirector', '07StoryActions', '08StoryFlow']) {
  require(path.join(root, file + '.js'));
}
const C = globalThis.NoirTRPG, S = globalThis.NoirScenarios, D = globalThis.NoirStory;
const scenes = globalThis.BlackRidgeIncidents;
function arrange(scene, seed) {
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const seats = Array.from({length: 8}, (_, i) => ({id: 'p' + i, name: '주민' + (i + 1)}));
  const s = C.create(seats, random);
  S.start(s, random);
  const p = s.players.find(a => a.team === 'town'), other = s.players.find(a => a !== p);
  const x = s.scenario, z = x.continuation;
  Object.assign(s, {day: 6, turn: 0, epoch: 12, stage: 'plan'});
  for (const player of s.players) player.location = scene.place;
  p.money = 10;
  p.items.bandage = 2;
  for (const stat of Object.keys(p.stats)) p.stats[stat] = 20;
  x.mineClosed = x.everClosed = x.announced = x.doyle.disclosed = true;
  x.announcedDay = 2;
  x.doyle.location = x.mayor.location = scene.place;
  if (scene.guard === 'doyleDead') x.doyle.hp = 0;
  if (scene.guard === 'exploded') x.exploded = true;
  if (scene.guard === 'childWithdrew') z.flags.childSilenced = true;
  z.incidents[scene.id] = {unlocked: true, seen: []};
  Object.assign(z.flags, {travelerLeft: true, minerEntered: true, cacheDisturbed: true, extinguishedBy: p.id});
  Object.assign(z.npcs.miner, {location: 'clinic', bleeding: true, hp: 2});
  z.actions.push({type: 'burn', place: scene.place, epoch: s.epoch});
  z.printed.push({id: 'paper', posted: true, headline: '시험 기사'});
  z.executions.push({day: 2, target: other.id});
  s.cases.push({id: 'case', target: other.id, by: p.id, evidence: []});
  D.refreshIncidents(s);
  return {s, p, other};
}
let tested = 0;
for (const scene of scenes) {
  assert(C.places[scene.place], scene.id);
  for (const option of scene.options) {
    if (option.next) assert(scenes.some(next => next.id === option.next), option.next);
    const slot = option.slot === 'free' ? 'small' : option.slot;
    let found = false;
    for (let seed = 1; seed <= 64 && !found; seed++) {
      const {s, p} = arrange(scene, seed);
      const button = S.choices(s, p, slot).find(a => a.incident === scene.id && a.branch === option.key);
      if (!button) continue;
      const before = s.serial;
      assert(!S.resolve(s, p, button, () => 0.99), scene.id + '/' + option.key);
      const entries = s.feed.filter(e => e.i > before && e.to.includes(p.id));
      assert(entries.length > 0, scene.id + '/' + option.key);
      for (const text of [button.hint, ...entries.map(e => e.text)]) {
        assert(!/\{\w+\}|undefined|확인하지 못한 내용/.test(text), text);
      }
      if (option.fact) {
        const fact = D.text(s, p, option.fact);
        assert(p.known.some(k => k.text === fact), scene.id + '/' + option.key + ': ' + fact);
        if (option.factKind) assert(p.known.some(k => k.text === fact && k.kind === option.factKind));
      }
      found = true;
      tested++;
    }
    assert(found, '선택할 수 없는 갈래 ' + scene.id + '/' + option.key);
  }
}
const gate = scenes.find(e => e.id === 'gate');
assert(!scenes.some(s => s.id === 'lunch' || s.id === 'lastNight'));
assert(gate.options.some(o => o.factKind === 'claim' && o.fact.includes('리스가 혼자')));
const bell = scenes.find(e => e.id === 'wrongBell').options.find(o => o.key === 'listen');
assert(bell.result.includes('두 번') && bell.fact.includes('두 번'));
const ledger = scenes.find(e => e.id === 'doyleLedger');
const {s, p} = arrange(ledger, 7);
assert.equal(ledger.place, 'union');
assert(D.text(s, p, ledger.options[0].fact).includes('비어'));
s.scenario.doyle.threatened = true;
assert(D.text(s, p, ledger.options[0].fact).includes('협박'));
const later = scenes.find(e => e.id === 'childReturn');
const setup = arrange(later, 3);
setup.s.scenario.continuation.flags.childSilenced = false;
assert(!D.active(setup.s, setup.p).includes(later));
for (const branch of ['ask', 'protect']) {
  const {s, p, other} = arrange(scenes.find(e => e.id === 'childWitness'), 3);
  const away = s.players.find(player => player !== p && player !== other);
  other.houseId = p.id;
  away.location = 'clinic';
  const start = s.serial;
  const action = S.choices(s, p, 'small').find(a => a.incident === 'childWitness' && a.branch === branch);
  assert(!S.resolve(s, p, action, () => 0.99));
  for (const watcher of [p, other, away]) {
    const heard = watcher === p || watcher === other && branch === 'ask';
    assert.equal(C.view(s, watcher.id).feed.some(e => e.i > start && e.incident === 'childWitness' && e.kind === 'speech'), heard);
    assert.equal(!!D.journal(s, watcher).find(e => e.id === 'childWitness')?.result, heard);
  }
}
const {s: bookGame, p: reader} = arrange(ledger, 13);
const mafia = bookGame.players.find(player => player.team === 'mafia');
bookGame.scenario.doyle.threatened = true;
mafia.location = 'tavern';
assert(!S.choices(bookGame, mafia, 'small').some(a => a.sceneKey === 'erase'));
mafia.location = 'union';
const erase = S.choices(bookGame, mafia, 'small').find(a => a.sceneKey === 'erase');
assert(erase);
S.resolve(bookGame, mafia, erase, () => 0.99);
assert(D.text(bookGame, reader, ledger.options[0].fact).includes('지운 자국'));
console.log(scenes.length + '개 사건, ' + tested + '개 선택을 조건별로 실행. 증언·기록·후속 연결 확인.');
