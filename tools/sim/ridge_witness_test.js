// 별도 게임에서 실제 규칙과 플레이어별 수신을 확인한다. AI 호출은 하지 않는다.
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const dir = path.resolve(__dirname, '../../game/games/ridge-witness/scripts');
let room;
globalThis.WebEngine = {room(x){room=x;},Component:class{},define(){}};
for(const f of fs.readdirSync(dir).filter(f=>/^\d\d.*\.js$/.test(f)).sort())
  new Function('WebEngine',fs.readFileSync(path.join(dir,f),'utf8'))(WebEngine);
const C=globalThis.NoirTRPG;
let seed=44; const rng=()=>((seed=seed*16807%2147483647)/2147483647);
const names=['서아','이안','유진','하준','시온','수현','도현','나린'];
const s=C.create(names.map((name,i)=>({id:'p'+i,name,bot:false})),rng);
s.stage='plan';s.turn=0;s.day=2;
for(const p of s.players){p.hidden=false;p.houseId=null;p.location='chapel';}
const [a,b,c,dead]=s.players; a.location=b.location='hall'; dead.hp=0;
const r={state:s,ai:{mode:'off'},engine:{time:0},random:rng,seat(){return {on:true};},refresh(){},closePhase(){},after(){}};
const act=(p,a)=>room.act(r,p.id,a), heard=(p,t)=>C.view(s,p.id).feed.some(e=>e.text===t);
assert.equal(act(a,{type:'say',text:'여기만 들리나요?'}).ok,true);
assert(heard(b,'여기만 들리나요?'));assert(!heard(c,'여기만 들리나요?'));
assert.equal(act(a,{type:'say',channel:'public',text:'마을 전체에 알려요',clientMessageId:'one'}).ok,true);
assert(heard(b,'마을 전체에 알려요'));assert(heard(c,'마을 전체에 알려요'));assert(!heard(dead,'마을 전체에 알려요'));
const publicEvent=C.view(s,c.id).feed.find(e=>e.text==='마을 전체에 알려요');
assert.equal(publicEvent.channel,'public');assert.equal(publicEvent.who,a.id);
act(a,{type:'say',channel:'public',text:'마을 전체에 알려요',clientMessageId:'one'});
assert.equal(s.feed.filter(e=>e.text==='마을 전체에 알려요').length,1);
s.turn=2;assert.equal(act(a,{type:'say',channel:'public',text:'밤에는 안 됨'}).ok,false);
assert(!heard(c,'밤에는 안 됨'));s.turn=0;
assert.equal(act(dead,{type:'say',channel:'public',text:'죽은 사람'}).ok,false);
// 표의 실시간 수만 공개하고 누가 어느 표를 냈는지는 보내지 않는다.
s.stage='vote';s.trial={id:'trial1',by:a.id,target:c.id,reason:'확인',reasons:[],evidence:[],votes:{[a.id]:'guilty',[b.id]:'abstain'}};
const voting=C.view(s,c.id).trial;
assert.deepEqual(voting.counts,{guilty:1,innocent:0,abstain:1});
assert.equal(voting.vote,null);assert.equal(voting.votes,undefined);
s.stage='plan';s.trial=null;
const weaker={id:'test',stats:{medical:3}};
assert.equal(C.check(weaker,'medical',()=>0,{dc:11}).success,false);
assert.equal(C.check(weaker,'medical',()=>0.99,{dc:11}).success,true);
assert(C.roles.godfather.desc.includes('도일'));
assert.equal(typeof globalThis.NoirScenarios.choices,'function');
assert.equal(typeof room.watch,'function');
const watch=room.watch(r);assert(watch.views[a.id]);assert(watch.views[c.id]);
assert(watch.views[c.id].feed.some(e=>e.text==='마을 전체에 알려요'));
console.log('통과: 장소별·전체 채팅, 익명 투표 수, 주사위 판정, 역할·장면 행동, 관전 시점');
