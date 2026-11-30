// Run with node tools/sim/clinic_witness_test.js <game repository>.
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.resolve(process.argv[2] || '.');
for (const file of ['00World','01Narrative','02Press','04Incidents','05Scenarios','06StoryDirector','07StoryActions','08StoryFlow']) {
  require(path.join(root, 'game/games/noir-trpg/scripts', file + '.js'));
}
const C = globalThis.NoirTRPG, S = globalThis.NoirScenarios, D = globalThis.NoirStory;
global.WebEngine={room(){},Component:class{},define(){}};
for(const file of ['03Visuals','20Interface']) require(path.join(root,'game/games/noir-trpg/scripts',file+'.js'));
function fixture() {
  let seed = 139;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const s = C.create(['이안','수현','도현','서아','시온','유진','하준','나린'].map((name,i)=>({id:'p'+i,name,bot:false})),random);
  S.afterGathering(s);
  s.day=2; s.turn=0; s.stage='plan';
  const {nurse,doyle,barkeep} = s.scenario.continuation.npcs;
  for(const n of Object.values(s.scenario.continuation.npcs)) n.location='warehouse';
  for(const p of s.players) { p.location='hall'; p.hidden=false; p.used={big:false,small:false}; }
  const actor=s.players.find(p=>p.role==='godfather'), [patient,reader,other]=s.players.filter(p=>p.team==='town');
  actor.location=patient.location=nurse.location='clinic';
  return {s,actor,patient,reader,other,nurse,doyle,barkeep};
}
function ask(s,p,n,verb){
  const action=C.choices(s,p.id,'small').find(a=>a.npc===n.id&&a.verb===verb);
  assert.ok(action,verb);
  assert.equal(C.smallAct(s,p.id,action,()=>.8),null);
  return p.known.at(-1);
}
function nextSmall(s,p){ s.epoch++; p.used={big:false,small:false}; s.stage='plan'; }
function hit(s,actor,patient){
  actor.items.knife=1; actor.stats.fight=9; patient.stats.fight=1;
  s.plans={[actor.id]:{type:'attack',target:patient.id,weapon:'knife'}};
  C.announceClashes(s); C.resolveBig(s,()=>.65); s.stage='plan';
  return s.events.findLast(e=>e.type==='attack');
}
function tryScene(care,masked=false){
  const {s,actor,patient,reader,nurse,doyle,other}=fixture();
  if(masked) {actor.location='chapel';assert.equal(C.smallAct(s,actor.id,{type:'cover'},()=>.5),null);actor.location='clinic';}
  let e;
  if(care){
    patient.hp=5;patient.bleeding=true;actor.items.bandage=1;
    assert.equal(C.smallAct(s,actor.id,{type:'bandage',target:patient.id},()=>.99),null);
    e=s.events.findLast(e=>e.type==='clinicCare');
  }else e=hit(s,actor,patient);
  assert.ok(e.clinicWitnesses.nurse.direct);
  assert.ok(!e.clinicWitnesses.doyle);
  doyle.location='clinic';D.clinicAftermath(s);
  assert.equal(e.clinicWitnesses.doyle.direct,false);
  reader.location='clinic';
  assert(!C.choices(s,reader.id,'small').some(a=>a.verb==='clinicDetail'));
  const broad=ask(s,reader,nurse,'askNpc');
  assert.equal(broad.event,e.id);
  assert(!other.known.some(k=>k.origin===broad.origin));
  if(masked){assert(!broad.text.includes(actor.name));assert.notEqual(broad.about,actor.id);}
  nextSmall(s,reader);
  const screen=global.NoirScreen.read(C.view(s,reader.id));
  assert.match(screen.text,/직접 봤는지 묻기/);
  const detail=ask(s,reader,nurse,'clinicDetail');
  assert.match(detail.text,care?/지혈/:/공격하는 걸/);
  assert.equal(detail.event,e.id);
  nextSmall(s,reader);ask(s,reader,doyle,'askNpc');
  nextSmall(s,reader);assert.match(ask(s,reader,doyle,'clinicDetail').text,/전에 무슨 일이 있었는지는 못/);
  nextSmall(s,reader);
  assert(!C.choices(s,reader.id,'small').some(a=>a.verb==='clinicDetail'));
  if(!masked){
    reader.location='hall';
    const file={type:'file',target:actor.id,reason:'진료소의 증언을 제출합니다.',facts:[broad.id]};
    assert.equal(C.validate(s,reader.id,file,'big'),null);
    s.plans={[reader.id]:file};C.resolveBig(s,()=>.5);
    const trial=s.cases.find(c=>c.by===reader.id);assert.ok(trial);
    nurse.recruited=true;C.beginTrial(s,trial);
    const evidence=s.trial.evidence;
    assert(evidence.find(k=>k.id===broad.id));
    assert.match(evidence.find(k=>k.source===nurse.name+'의 법정 증언').text,care?/지혈/:/보지 못했습니다/);
    assert.match(evidence.find(k=>k.source===doyle.name+'의 법정 증언').text,/전에 무슨 일이 있었는지는 못/);
    assert.deepEqual(s.trial.votes,{});
    assert.equal(S.choices(s,other,'small').filter(a=>a.verb==='clinicDetail').length,0);
  }
  return broad.text;
}
const first=tryScene(false), second=tryScene(true);
assert.equal(first,second);
console.log('공격과 지혈에서 같은 첫 증언:',first);
console.log('후속 질문, 뒤늦은 목격, 수첩과 재판 제출, 위증과 자유 표결 확인');
tryScene(false,true);console.log('변장한 사람의 증언에 본명 없음');
{
  const {s,actor,patient,reader,nurse}=fixture();
  nurse.location='warehouse'; hit(s,actor,patient);
  reader.location='warehouse'; ask(s,reader,nurse,'askNpc');
  assert(!reader.known.some(k=>k.origin?.startsWith('clinic:')));
  console.log('현장에 없었던 NPC는 진료소 증언을 하지 않음');
}
