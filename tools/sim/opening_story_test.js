// 실제 배정으로 시작해 공개 장면, 개인 기록과 AI 화면을 확인한다.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const dir = path.join(path.resolve(process.argv[2] || '.'), 'game/games/noir-trpg/scripts');
for (const file of ['00World','01Narrative','02Press','04Incidents','05Scenarios','06StoryDirector','07StoryActions','08StoryFlow','09Minds']) require(path.join(dir,file+'.js'));
const engine = {room(){},Component:class{},define(){}};
for (const file of ['03Visuals','20Interface']) new Function('WebEngine',fs.readFileSync(path.join(dir,file+'.js'),'utf8'))(engine);
const C = globalThis.NoirTRPG, NS = globalThis.NoirScreen;
const roles = new Set();
for (const count of [8,11]) {
  for (let seed = 1; seed <= 20; seed++) {
    let state = seed;
    const random = () => (state = state * 16807 % 2147483647) / 2147483647;
    const seats = Array.from({length:count},(_,i)=>({id:'p'+i,name:'주민'+(i+1),bot:true}));
    const s = C.create(seats,random);
    const common = s.feed.filter(e=>e.to.length === count);
    assert.deepEqual(common.map(e=>e.text),['보안관 리스가 살해됐습니다. 범인은 주민들 사이에 있습니다.','갱도 입구의 화약고 앞에서 리스가 피우던 모양의 담배꽁초가 나왔습니다. 도일이 그곳을 열러 갑니다.']);
    for (const p of s.players) {
      roles.add(p.role);
      const view = C.view(s,p.id);
      const facts = view.me.known;
      assert(facts.some(k=>k.source==='처음 사건' && k.text.includes('8일째')));
      assert(facts.some(k=>k.source==='처음 단서' && k.text.includes('담배꽁초')));
      const mine = facts.filter(k=>k.source==='내 단서');
      assert(mine.length && mine.every(k=>!!k.teamOnly === (p.team==='mafia')));
      if (p.team==='town') assert(facts.every(k=>!k.teamOnly));
      if (p.role==='sheriff') assert(mine.length===4 && mine.some(k=>k.kind==='claim'));
      if (p.role==='mafioso') assert.equal(mine.some(k=>k.text.includes('외투 안에 리스의 권총')),!!p.reesePistol);
      if (p.role==='doctor') assert(facts.some(k=>k.source==='직접 살핀 시신'));
      const text = NS.read(view).text;
      assert(text.includes(common[0].text) && text.includes('내 단서') && text.includes('담배꽁초'));
      assert(text.includes('갱도 입구에서 현장 수색'));
      if(p.role==='detective'){
        const child=facts.find(k=>k.origin?.startsWith('npc:direction:'));
        assert(child && child.kind==='claim' && child.text.includes('얼굴은 못 봤어요'));
        const place={chapel:'작은 교회',cart:'갱도 입구',barrel:'광부 술집',medbox:'마을 진료소'}[child.origin.split(':')[2]];
        assert(text.includes(place+'에서 다른 목격자를 찾아볼 수 있습니다.'));
        assert(!child.text.includes('목격자를 찾아볼'));
      }
    }
  }
}
assert.equal(roles.size,12);
console.log('8명·11명 실제 배정으로 시작한 40판, 12개 직업의 첫 공개 장면·개인 단서·AI 화면 확인.');
