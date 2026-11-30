// Run with node tools/sim/conceal_and_fuse_notice_test.js .
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const dir = path.resolve(process.argv[2] || '.', 'game/games/noir-trpg/scripts');
for (const n of ['00World','01Narrative','02Press','04Incidents','05Scenarios','06StoryDirector','07StoryActions','08StoryFlow','09Minds']) require(path.join(dir,n+'.js'));
const engine = {Component:class {}, room(){},define(){}};
for (const n of ['03Visuals','20Interface']) new Function('WebEngine',fs.readFileSync(path.join(dir,n+'.js'),'utf8'))(engine);
const C=globalThis.NoirTRPG, S=globalThis.NoirScenarios, screen=globalThis.NoirScreen;
let seed=721;
const rng=()=>(seed=seed*16807%2147483647)/2147483647;
function game(){
 const s=C.create(Array.from({length:8},(_,i)=>({id:'p'+i,name:'주민'+i,bot:false})),rng);
 S.start(s,rng);
 Object.assign(s,{day:2,turn:0,stage:'plan',moveDone:s.epoch});
 for(const p of s.players)p.location='hall';
 return s;
}
for(const team of ['town','mafia'])for(const destination of [null,'clinic']){
 const s=game(), me=s.players.find(p=>p.team===team);
 const v=C.view(s,me.id),scr=screen.read(v),btn=scr.buttons.find(b=>b.win?.type==='group:conceal');
 assert.ok(btn);
 const choose=picks=>screen.press(v,scr,{'버튼':btn.name,'고른 것':picks});
 assert.ok(choose(['숨어서 이동하기']).error);
 const {action,slot}=choose(destination?['숨어서 이동하기','마을 진료소']:['이곳에 숨어 있기']).req;
 assert.equal(action.type,'hide');assert.equal(action.place??null,destination);assert.equal(slot,'small');
 assert.ok(C.smallAct(s,me.id,{type:'hide',place:'hideout'},rng));assert.equal(me.used.small,false);
 assert.equal(C.smallAct(s,me.id,action,()=>0.99),null);assert.equal(me.location,destination||'hall');assert.equal(me.used.small,true);
 assert.ok(C.smallAct(s,me.id,action,rng));
 if(destination)assert.equal(C.visible(s,s.players.find(p=>p!==me),me),false);
}
{
 const s=game(),p=s.players[0];p.stats.agility=0;
 C.smallAct(s,p.id,{type:'hide',place:'clinic'},()=>0);
 assert.equal(p.hidden,false);assert.equal(p.location,'clinic');
}
{
 const s=game(),m=s.players.find(p=>p.role==='godfather'),[witness,seeker,other]=s.players.filter(p=>p.team==='town');
 for(const p of s.players)p.location='clinic';
 m.location=witness.location='hall';
 S.resolve(s,m,{type:'scene',sceneKey:'arm'},rng);
 const notices=p=>C.view(s,p.id).feed.filter(e=>e.fuseNotice);
 const team=s.players.filter(p=>p.team==='mafia');
 for(const p of [...team,witness])assert.match(notices(p).at(-1).text,/3일 낮 2 종료 시 폭발/);
 assert.equal(notices(other).length,0);
 S.notifyFuse(s);assert.equal(notices(m).length,1);
 seeker.location='hall';seeker.stats.observe=99;
 S.investigate(s,seeker,()=>0.99,true);assert.equal(notices(seeker).length,1);
 for(let i=0;i<4;i++){C.nextTurn(s);S.nextChapter(s);}
 assert.match(notices(m).at(-1).text,/이번 시간대가 끝나면/);assert.equal(notices(m).length,5);
 seeker.location='hall';s.stage='plan';
 assert.ok(S.choices(s,seeker,'big').some(a=>a.sceneKey==='disarm'));
 S.resolve(s,seeker,{type:'scene',sceneKey:'disarm'},()=>0.99);
 assert.match(notices(m).at(-1).text,/폭발하지 않습니다/);
 assert.equal(notices(other).length,0);
 assert.match(screen.read(C.view(s,m.id)).text,/폭발하지 않습니다/);
}
console.log('양 진영의 제자리 숨기·목적지 선택, 이동 성공과 실패, 중복 행동, 폭약 발견자·목격자별 알림과 해제 확인');