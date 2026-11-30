// node tools/sim/npc_court_test.js .
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const dir=path.join(path.resolve(process.argv[2]||'.'),'game/games/noir-trpg/scripts');
global.WebEngine={room(){},Component:class{},define(){}};
for(const f of fs.readdirSync(dir).filter(f=>/^\d\d.*\.js$/.test(f)&&!f.startsWith('10')).sort())require(path.join(dir,f));
const C=global.NoirTRPG,S=global.NoirScenarios;
function hearing({masked=false,attach=true,order=false}={}){
 let seed=777;
 const random=()=>(seed=seed*16807%2147483647)/2147483647;
 const s=C.create(Array.from({length:8},(_,i)=>({id:'p'+i,name:'주민'+i,bot:false})),random);
 S.afterGathering(s);s.day=2;s.turn=0;s.stage='plan';
 const boss=s.players.find(p=>p.role==='godfather'),citizen=s.players.find(p=>p.team==='town');
 const n=s.scenario.continuation.npcs;
 for(const npc of Object.values(n))npc.location='warehouse';
 for(const p of s.players)p.location='hall';
 boss.location=citizen.location=n.doyle.location=n.nurse.location=n.barkeep.location='clinic';
 n.barkeep.recruited=true;n.doyle.cowed=true;n.mayor.recruited=true;
 if(masked){
  boss.location='chapel';
  assert.equal(C.smallAct(s,boss.id,{type:'cover'},()=>0.5),null);
  boss.location='clinic';
 }
 const action=S.choices(s,boss,'big').find(a=>order?a.verb==='orderDoyle':a.verb==='recruitNpc'&&a.npc==='nurse');
 assert(action);S.resolve(s,boss,action,()=>0);
 assert.equal(s.cases.length,0);
 const fact=citizen.known.find(k=>k.event&&k.kind==='observed'&&k.text.includes(order?'대부 전용 행동':'마피아 전용 행동'));
 assert(fact);
 if(masked){assert.notEqual(fact.about,boss.id);assert(!fact.text.includes(boss.name));}
 else assert.equal(fact.about,boss.id);
 citizen.location='hall';
 const file={type:'file',target:boss.id,reason:'현장 목격을 근거로 신청합니다.',facts:attach?[fact.id]:[]};
 assert.equal(C.validate(s,citizen.id,file,'big'),null);
 s.plans={[citizen.id]:file};
 C.resolveBig(s,random);
 const c=s.cases.find(c=>c.by===citizen.id);
 assert(c);assert.equal(c.target,boss.id);
 C.beginTrial(s,c);
 const testimonies=s.trial.evidence.filter(e=>e.source.endsWith('의 법정 증언'));
 if(!attach||masked){assert.equal(testimonies.length,0);return;}
 assert(s.trial.evidence.some(e=>e.id===fact.id&&e.kind==='observed'));
 const falseClaim=testimonies.find(e=>e.source==='술집 주인의 법정 증언');
 const honest=testimonies.find(e=>e.source==='간호사의 법정 증언');
 assert.equal(falseClaim.kind,'claim');assert(falseClaim.text.includes('하지 않았습니다'));
 assert(honest.text.includes(order?'거짓 고발하라고':'제게 마피아 편에 서 달라고'));
 assert(!testimonies.some(e=>e.source.includes(n.mayor.name)));
 assert(!Object.keys(s.trial.votes).length);
 assert.deepEqual(c.evidence,s.trial.evidence);
 const size=c.evidence.length;global.NoirStory.testifyAtTrial(s,c);assert.equal(c.evidence.length,size);
 console.log(fact.text);console.log(honest.source+' — '+honest.text);console.log(falseClaim.source+' — '+falseClaim.text);
}
hearing();hearing({order:true});hearing({masked:true});hearing({attach:false});
console.log('시민 신청, 원래 목격 기록 보존, 현장 NPC의 증언과 위증, 불참·복면·근거 미제출·중복 증언 제외, 주민 표결 확인.');
