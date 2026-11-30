// 실행: node tools/sim/death_roster_access_test.js .
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const dir = path.join(path.resolve(process.argv[2] || '.'), 'game/games/noir-trpg/scripts');
for (const file of ['00World','01Narrative','02Press','04Incidents','05Scenarios','06StoryDirector','07StoryActions','08StoryFlow','09Minds']) require(path.join(dir,file+'.js'));
let UI;
const engine = {room(){}, Component:class{}, define(name,cls){if(name==='TRPGUI') UI=cls;}};
for (const file of ['03Visuals','20Interface']) new Function('WebEngine',fs.readFileSync(path.join(dir,file+'.js'),'utf8'))(engine);
const source = fs.readFileSync(path.join(dir,'10Session.js'),'utf8');
new Function('WebEngine',source.replace(/\}\)\(\);\s*$/, 'globalThis.askRosterTest=askScreen;})();'))(engine);
const C=globalThis.NoirTRPG, NS=globalThis.NoirScreen;
let seed=163;
const random=()=>(seed=seed*16807%2147483647)/2147483647;
const s=C.create(Array.from({length:8},(_,i)=>({id:'p'+i,name:'주민'+i,bot:false})),random);
globalThis.NoirScenarios.start(s,random);
const attacker=s.players.find(p=>p.role==='mafioso'), target=s.players.find(p=>p.team==='town'), bystander=s.players.find(p=>p.team==='town'&&p!==target);
s.day=2;s.turn=0;s.stage='plan';
for(const p of s.players){p.location='tavern';p.hidden=false;p.houseId=null;}
attacker.location=target.location='hall';attacker.items.pistol=1;attacker.items.ammo=3;
target.hp=1;target.defense='block';attacker.stats.fight=15;target.stats.fight=1;
s.plans={[attacker.id]:{type:'attack',weapon:'pistol',target:target.id,flee:'clinic'}};
C.announceClashes(s);C.resolveBig(s,()=>0.5);
assert(target.downed);
const impact=s.feed.find(e=>e.kind==='combat'&&e.to.includes(attacker.id)&&e.woundSeen?.id===target.id);
assert.equal(impact?.woundSeen.text,'쓰러짐');
assert(!s.feed.some(e=>e.woundSeen?.id===target.id&&e.to.includes(bystander.id)));
const seenView=C.view(s,attacker.id),uiAtImpact=Object.assign(Object.create(UI.prototype),{now:{view:seenView}});
assert.match(uiAtImpact.playerStatus(seenView.people.find(p=>p.id===target.id),seenView.me),/직접 본 전투/);
assert.doesNotMatch(uiAtImpact.playerStatus(seenView.people.find(p=>p.id===target.id),seenView.me),/이번 턴 관찰|사망/);
// Check roster visibility once the attacker is at a different location.
attacker.location='clinic';
const asSeenBy=p=>C.view(s,p.id).people.find(o=>o.id===target.id);
assert(asSeenBy(attacker).dead===false);
assert.equal(asSeenBy(attacker).condition,undefined);
assert.equal(asSeenBy(bystander).dead,false);
assert(!NS.deadRoster(C.view(s,attacker.id)).includes(target.name));
console.log('공격 뒤 떠난 공격자의 명단에 구조 가능한 피해자가 없음. 다른 장소의 주민은 쓰러짐을 모름.');
attacker.hpSeen[target.id]={hp:0,downed:false};
assert.equal(asSeenBy(attacker).condition,undefined);
function assertNoRosterStatus(viewer){
 const v=C.view(s,viewer.id), person=v.people.find(p=>p.id===target.id);
 const ui=Object.assign(Object.create(UI.prototype),{now:{view:v},selected:target.id});
 const card=ui.personCard(person,v.me);
 assert.doesNotMatch(card,/죽어가는 중|downed-tag|dead-tag|class="[^"]*\bcritical\b/);
 assert.doesNotMatch(ui.personInfo(v).match(/<p class="person-vitals">.*?<\/p>/)?.[0]||'',/죽어가는 중/);
 const roster=NS.read(v).text.split('■ 주민 명단 · 플레이어')[1].split('■ ')[0];
 assert(!roster.includes('죽어가는 중'));
}
assertNoRosterStatus(target);
assertNoRosterStatus(attacker);
assertNoRosterStatus(bystander);
const noticeFor=id=>s.feed.filter(e=>e.to.includes(id)&&e.kind==='story'&&e.text.includes(target.name)&&e.text.includes('아직 숨이 붙어'));
assert.equal(noticeFor(bystander.id).length,0);
// A new arrival gets one observation. Inspecting the roster cannot send another one.
bystander.location=target.location;
globalThis.NoirScenarios.arrival(s,bystander);
globalThis.NoirScenarios.arrival(s,bystander);
assert.equal(noticeFor(bystander.id).length,1);
assertNoRosterStatus(bystander);
bystander.location='tavern';
target.downed=null;target.hp=1;
assertNoRosterStatus(attacker);
assertNoRosterStatus(bystander);
assert.equal(C.view(s,target.id).people.find(p=>p.id===target.id).condition,'깊은 상처');
assert(C.canAct(s,target));
console.log('쓰러진 사람과 목격자 명단에 고정 표시 없음. 나중에 온 목격자에게만 한 번 알림. 구조 뒤 체력 1로 행동 가능.');
attacker.location=target.location;
assert.equal(asSeenBy(attacker).alive,true);
target.hp=0;C.death(s,target,'공격');
assert(!target.downed);
const view=C.view(s,bystander.id);
const human=Object.create(UI.prototype);
Object.assign(human,{now:{view},peopleTab:'dead',selected:null});
assert(human.deadCards(view).includes(target.name));
assert(NS.deadRoster(view).includes(target.name));
assert(!NS.read(view).text.includes('■ 주민 명단 · 죽음'));
console.log('과거 목격 기록을 열어도 구조 가능으로 표시. 구조 후에는 살아 있음. 최종 사망 뒤에는 사람과 AI 명단에 표시.');

async function checkInteraction(open){
 const prompts=[],events=[];
 const room={state:s,refresh(){},record(e){events.push(e);},ai:{mode:'off',async ask(prompt){
  prompts.push(prompt);
  const response=open&&prompts.length===1?{열기:'사망자'}:{누름:[]};
  return {ok:true,text:JSON.stringify(response)};
 }}};
 const answer=await askRosterTest(room,view,NS.read(view).text,'시험',30);
 assert.deepEqual(answer,{누름:[]});assert.equal(prompts.length,open?2:1);
 assert(!prompts[0].includes(NS.deadRoster(view)));
 assert.equal(events.length,open?1:0);
 if(open){assert(prompts[1].includes(NS.deadRoster(view)));assert.equal(events[0].id,bystander.id);}
}
async function checkStatusLookup(){
 const prompts=[],events=[];const room={state:s,refresh(){},record:e=>events.push(e),ai:{mode:'off',async ask(prompt){
   prompts.push(prompt);return {ok:true,text:JSON.stringify(prompts.length===1?{인물상태:'나'}:{누름:[]})};
 }}};
 assert.deepEqual(await askRosterTest(room,view,NS.read(view).text,'시험',30),{누름:[]});
 assert.equal(prompts.length,2);
 const own=NS.read(view).text.split('■ 주민 명단 · 플레이어')[1].split('■')[0];
 assert.match(own,/체력/);assert.match(own,/상태/);
 assert(prompts[1].includes(NS.statusOf(view,'나')));
 assert(events.some(e=>e.event==='ai-open-status'&&e.available));
}
{
 const scenario=structuredClone(s),npc=scenario.scenario.continuation.npcs.doyle;
 npc.hp=0;npc.deathReported=false;npc.location='warehouse';
 scenario.players.find(p=>p.id===bystander.id).location='hall';
 const view=C.view(scenario,bystander.id),u=Object.create(UI.prototype);
 assert(u.deadNpcs(view).includes(npc.name));
 assert(!u.localNpcs(view).some(n=>n.id===npc.id));
 const archived={story:{cast:[{name:npc.name,dead:false}]}};
 u.replay={};u.watchAll={views:{local:archived,witness:{story:{cast:[{name:npc.name,dead:true}]}}}};
 assert(u.deadNpcs(archived).includes(npc.name));
}
(async()=>{await checkInteraction(false);await checkInteraction(true);await checkStatusLookup();
 console.log('명단을 건너뛰면 AI 입력에 명단 0회. 사망자 탭을 누르면 다음 입력에 명단 1회, 누른 자리 기록 1회.');
})().catch(e=>{console.error(e);process.exitCode=1;});
