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
const warning='이동 후 숨기 판정에 실패하면 모습이 드러납니다.';
for(const team of ['town','mafia']){
 const s=game(), me=s.players.find(p=>p.team===team);
 const v=C.view(s,me.id), scr=screen.read(v), btn=scr.buttons.find(b=>b.win?.type==='group:conceal');
 assert.ok(btn);assert.doesNotMatch(scr.text,/숨어서 이동하기/);
 assert.ok(C.smallAct(s,me.id,{type:'hide',place:'clinic'},rng));
 assert.equal(me.used.small,false);assert.equal(me.location,'hall');
 const response=screen.press(v,scr,{'버튼':btn.name,'고른 것':['이곳에 숨어 있기']});
 assert.equal(response.req.slot,'small');
 assert.equal(C.smallAct(s,me.id,response.req.action,()=>0.99),null);
 assert.equal(me.used.small,true);assert.equal(me.location,'hall');
}
for(const success of [true,false])for(const night of [true,false]){
 const s=game(),me=s.players.find(p=>p.team===(night?'mafia':'town')),other=s.players.find(p=>p!==me);
 s.turn=night?2:1;s.moveDone=null;s.stage=night?'plan':'move';other.location='clinic';other.stats.observe=0;
 me.stats.agility=success?10:0;
 const v0=C.view(s,me.id);assert.ok(!screen.read(v0).text.includes(warning));
 me.hidden=true;
 const v=C.view(s,me.id),scr=screen.read(v);
 assert.ok(scr.text.includes(warning));
 const btn=night?scr.buttons.find(b=>b.win?.type==='move'):scr.buttons.find(b=>b.do==='move-choice'&&b.data['data-place']==='clinic');
 const a=screen.press(v,scr,{'버튼':btn.name,'고른 것':night?['마을 진료소']:['진료소로 이동']}).req.action;
 const dice=()=>success?0.99:0;
 if(night)assert.equal(C.smallAct(s,me.id,a,dice),null);
 else{assert.equal(C.chooseMove(s,me.id,a),null);assert.equal(me.location,'hall');C.applyMoves(s,dice);}
 assert.equal(me.location,'clinic');assert.equal(me.hidden,success);
 assert.equal(me.used.small,false);assert.equal(me.used.big,false);
 assert.equal(C.visible(s,other,me),!success);
 const seen=C.view(s,other.id).feed.some(e=>e.text.includes('진료소에 들어섭니다.'));
 assert.equal(seen,!success);
 assert.equal(C.view(s,me.id).feed.filter(e=>e.roll?.label==='숨기').length,1);
}
{
 const s=game(),p=s.players[0],other=s.players[1];p.hidden=true;s.stage='move';s.moveDone=null;
 p.location='home';p.houseId=p.id;
 C.chooseMove(s,p.id,{type:'stay'});C.applyMoves(s,()=>{throw Error('머물 때 숨기 판정을 다시 했습니다');});
 assert.equal(p.hidden,true);assert.equal(p.used.small,false);
 s.moveDone=null;p.stats.agility=10;
 C.chooseMove(s,p.id,{type:'move',place:'home',house:other.id});C.applyMoves(s,()=>0.99);
 assert.equal(p.houseId,other.id);assert.equal(p.hidden,true);
 assert.equal(C.view(s,p.id).feed.filter(e=>e.roll?.label==='숨기').length,1);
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
console.log('제자리 숨기, 지도 이동·머물기, 밤 이동, 다른 집 방문, 숨기 성공·실패와 목격 범위, 폭약 알림 확인');