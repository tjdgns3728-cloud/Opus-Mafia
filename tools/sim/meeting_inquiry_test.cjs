const path = require('node:path');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const scripts = path.join(path.resolve(process.argv[2] || '.'), 'game/games/noir-trpg/scripts');
for (const file of fs.readdirSync(scripts).filter(f => /^0[0-8].*js$/.test(f))) require(path.join(scripts, file));
const C = globalThis.NoirTRPG, S = globalThis.NoirScenarios, D = globalThis.NoirStory;
function run(verb, roll, masked = false) {
  let seed=11;
  const rng=()=>((seed=seed*16807%2147483647)/2147483647);
  const names=['도현','나린','이안','서아','시온','하준','유진','수현'];
  const s=C.create(names.map((name,i)=>({id:'p'+i,name,bot:true})),rng);
  S.start(s,rng); S.afterGathering?.(s);
  s.day=2; s.turn=0; s.stage='plan';
  const gang=s.players.filter(p=>p.team==='mafia'), citizens=s.players.filter(p=>p.team==='town');
  const actor=gang[0], witness=citizens[0], absent=citizens[1], resident=D.npc(s,'bellringer');
  const neighbor=D.npc(s,'miner');
  actor.location=witness.location=resident.location=neighbor.location='chapel'; absent.location='rail';
  resident.pressure=roll>0?20:0;
  if(masked) {
    actor.location='rail';assert.equal(C.smallAct(s,actor.id,{type:'cover'},rng),null);
    actor.location='chapel';
  }
  if(verb==='recruitNpc') {
    gang[1].location='chapel';
    for (const p of gang) {
      const a=S.choices(s,p,'big').find(a=>a.verb===verb&&a.npc===resident.id);
      assert.equal(C.queue(s,p.id,a),null);
    }
    C.resolveBig(s,()=>roll);
  } else {
    const a=S.choices(s,actor,'big').find(a=>a.verb===verb&&a.npc===resident.id);
    assert.equal(C.queue(s,actor.id,a),null); C.resolveBig(s,()=>roll);
  }
  const events=s.events.filter(e=>e.meetingSubject);
  const first=events.find(e=>e.actor===actor.id);
  assert(first); assert.equal(events.length,verb==='recruitNpc'?2:1);
  const sight=witness.known.find(n=>n.event===first.id);
  assert.equal(sight.kind,'observed'); assert.match(sight.text,/이야기를 나눴습니다/);
  assert.doesNotMatch(sight.text,/마피아|영입|지킴|전용/);
  if(masked){assert(!sight.text.includes(actor.name));assert.notEqual(sight.about,actor.id);}
  assert(!absent.known.some(n=>n.event===first.id));
  s.stage='plan'; s.epoch++; witness.used={small:false,big:false};
  function question(p){return S.choices(s,p,'small').find(a=>a.verb==='askMeeting'&&a.meeting===first.id);}
  absent.location='chapel';assert(!question(absent),'현장에 뒤늦게 온 사람에게 비공개 선택이 새지 않는다');
  const a=question(witness);assert(a);
  resident.location='tavern';assert(!question(witness));assert(S.validate(s,witness,a,'small'));
  resident.location='chapel';
  assert(S.validate(s,witness,{...a,meeting:'unknown'},'small'));
  assert.equal(C.smallAct(s,witness.id,a,()=>roll),null);
  assert(!question(witness));const answer=witness.known.find(n=>n.event===first.id&&n.kind==='claim');
  assert(answer);assert.equal(answer.about,sight.about);assert.match(answer.source,/종지기/);
  assert.equal(resident.recruited||false,verb==='recruitNpc'&&roll>0);
  const court={target:actor.id,evidence:[sight]};D.testifyAtTrial(s,court);
  if(!masked) {
    const nearby=court.evidence.find(x=>x.source===neighbor.name+'의 법정 증언');assert(nearby);
    assert.match(nearby.text,/무슨 말인지는 못 들었습니다/);
  }
  return {view:sight.text,claim:answer.text,subject:verb,actor:actor.name,reader:witness.name,
          notes:witness.known.filter(n=>n.event===first.id)};
}
const guard=run('guardNpc',.99), recruited=run('recruitNpc',.99), refused=run('recruitNpc',0), masked=run('recruitNpc',.99,true);
assert.equal(guard.view,recruited.view);
assert.match(guard.claim,/지켜 주겠다고/);assert.match(recruited.claim,/마을 사정/);
assert.match(refused.claim,/마피아 편에 서 달라고/);
console.log(JSON.stringify({guard,recruited,refused,masked},null,2));
