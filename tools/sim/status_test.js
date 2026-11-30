// 다른 사람 상태는 조사·목격으로 안 것만, 실시간이 아니게. 사용: node status_test.js <저장소 경로>
const path=require('path');const dir=path.join(path.resolve(process.argv[2]||'.'),'game','games','noir-trpg','scripts');
for(const f of ['00World','01Narrative','02Press','04Incidents','05Scenarios','06StoryDirector','07StoryActions','08StoryFlow'])require(path.join(dir,f+'.js'));
const C=globalThis.NoirTRPG,S=globalThis.NoirScenarios;let seed=41;const rng=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
const ok=(c,m)=>{console.log((c?'통과 ':'실패 ')+m);if(!c)process.exitCode=1;};
const seats=Array.from({length:8},(_,i)=>({id:'p'+i,name:['가람','나래','다온','라희','마루','바다','사랑','아라'][i],bot:true}));
const s=C.create(seats,rng);S.start(s);S.afterGathering?.(s);s.day=2;s.turn=0;s.stage='plan';
const town=s.players.filter(p=>p.team==='town'),[W,T,U]=town;for(const p of s.players){p.location='hall';p.used={big:false,small:false};}W.role='sheriff';W.stats.observe=10;
const pv=(v,id)=>v.people.find(p=>p.id===id);
T.bleeding=true;T.tired=true;T.hp=4;ok(!pv(C.view(s,W.id),T.id).bleeding&&pv(C.view(s,W.id),T.id).maxHp===undefined,'처음에는 남의 출혈·피곤함이 보이지 않음');
ok(pv(C.view(s,T.id),T.id).bleeding&&pv(C.view(s,T.id),T.id).maxHp===5,'내 상태는 보임');
let tries=0;while(!W.statusSeen?.[T.id]&&tries<30){W.used.small=false;C.smallAct(s,W.id,{type:'investigate',target:T.id},rng);tries++;}
ok(!!W.statusSeen?.[T.id],'조사 성공('+tries+'번째)');ok(pv(C.view(s,W.id),T.id).bleeding&&pv(C.view(s,W.id),T.id).maxHp===5,'조사 뒤 출혈·피곤함이 보임');
T.location='clinic';T.bleeding=false;ok(pv(C.view(s,W.id),T.id).bleeding,'안 보는 곳에서 지혈해도 조사했던 상태(출혈) 그대로');
T.location='hall';T.bleeding=true;const H=U;H.items.bandage=2;H.location='hall';let bt=0;while(T.bleeding&&bt<20){H.used.small=false;C.smallAct(s,H.id,{type:'bandage',target:T.id},rng);bt++;}
ok(!T.bleeding&&!pv(C.view(s,W.id),T.id).bleeding,'눈앞에서 지혈하는 것을 보면 출혈이 사라짐');
// 숨는 모습을 봄 → 숨음, 드러나는 모습을 봄 → 숨음 사라짐
s.epoch++;for(const p of s.players)p.used={big:false,small:false};W.stats.observe=10;T.location=W.location="warehouse";T.stats.agility=9;let ht=0;while(!(T.hidden&&T.spotted?.includes(W.id))&&ht<30){T.used.small=false;T.hidden=false;C.smallAct(s,T.id,{type:'hide'},rng);ht++;}
console.log("   debug hidden",T.hidden,"spotted",JSON.stringify(T.spotted),"seen",JSON.stringify(W.statusSeen?.[T.id]),"tries",ht);ok(!pv(C.view(s,W.id),T.id).hiddenKnown,"몸을 숨기는 것을 본 것만으로는 명단에 상태가 표시되지 않음");T.hidden=false;ok(!pv(C.view(s,W.id),T.id).hiddenKnown,'드러난 모습을 보면 "숨음" 사라짐');
// 변장: 선택지와 선택 창 이름
const [M]=s.players.filter(p=>p.team==='mafia');const A=town.find(p=>p!==W&&p!==T&&p!==U);A.location="chapel";M.location="hall";W.location="hall";M.used.small=false;M.disguiseDay=0;C.smallAct(s,M.id,{type:'disguise',target:A.id},rng);W.stats.observe=0;
const lbl=C.choices(s,W.id,'big').find(a=>a.type==='attack'&&a.target===M.id)?.label||'';ok(lbl.startsWith(A.name),'선택지에 변장 이름: '+lbl);ok(C.view(s,W.id).aliases[M.id]===A.name,'선택 창용 이름도 변장 이름');
// 누구나 쓰는 '조사하기': 몸 상태와 싸움 흔적
{const s2=C.create(seats,rng);S.start(s2);S.afterGathering?.(s2);s2.day=2;s2.turn=0;s2.stage='plan';for(const p of s2.players){p.location='tavern';p.used={big:false,small:false};}
 const tw=s2.players.filter(p=>p.team==='town'&&!['sheriff','consigliere'].includes(p.role)),[V,Q,R]=tw;Q.bleeding=true;Q.tired=true;Q.hp=4;V.stats.observe=10;
 ok(C.choices(s2,V.id,'small').some(a=>a.type==='investigate'&&a.target===Q.id&&/조사하기/.test(a.label)),'보안관이 아니어도 "조사하기" 선택지 있음');
 ok(!C.choices(s2,V.id,'small').some(a=>a.type==='examine'),'"상태 살피기"는 따로 없음');
 // Q가 지난 턴 다른 곳에서 R을 공격했다는 기록
 s2.events.push({id:'eX',type:'attack',actor:Q.id,target:R.id,location:'chapel',day:1,turn:2,time:'1일째 밤',text:'x'});
 let n=0;while(!V.statusSeen?.[Q.id]&&n<20){V.used.small=false;C.smallAct(s2,V.id,{type:'investigate',target:Q.id},rng);n++;}
 const e=C.view(s2,V.id).people.find(p=>p.id===Q.id);ok(e.bleeding&&e.maxHp===5,'조사 성공('+n+'번째) 뒤 출혈·피곤함이 보임');
 ok(V.known.some(k=>/싸운 흔적/.test(k.text)&&k.about===Q.id),'다른 곳에서 공격한 사람에게 "싸운 흔적"');
 let m=0;V.statusSeen={};while(!V.statusSeen?.[R.id]&&m<20){V.used.small=false;C.smallAct(s2,V.id,{type:'investigate',target:R.id},rng);m++;}
 ok(V.known.some(k=>/공격당한 상처/.test(k.text)&&k.about===R.id),'공격당한 사람에게 "공격당한 상처"');
 Q.hidden=true;Q.spotted=[];ok(!C.choices(s2,V.id,'small').some(a=>a.type==='investigate'&&a.target===Q.id),'숨은 사람은 조사할 수 없음');}

// A daytime action, including its observation grant, lasts exactly one named turn.
{
 const assert=require('node:assert/strict'),fs=require('node:fs');
 let UI;const engine={Component:class{},define(n,k){if(n==='TRPGUI')UI=k;}};
 for(const name of ['03Visuals','20Interface'])new Function('WebEngine',fs.readFileSync(path.join(dir,name+'.js'),'utf8'))(engine);
 const state=C.create(seats,rng);S.start(state,rng);
 for(const p of state.players){p.location='hall';p.hidden=false;p.used={big:false,small:false};}
 Object.assign(state,{day:1,turn:0,stage:'plan'});
 const [target,actor,observer]=state.players;target.hp=3;target.bleeding=true;
 const look=(viewer,id)=>C.view(state,viewer.id).people.find(p=>p.id===id);
 const grant=(viewer,id,success)=>{
   viewer.used.small=false;viewer.stats.observe=success?15:0;target.stats.agility=success?0:15;
   assert.equal(C.smallAct(state,viewer.id,{type:'investigate',target:id},()=>.5),null);
 };
 const ui=Object.create(UI.prototype);
 const card=(viewer,id,open=true)=>{
   const v=C.view(state,viewer.id);ui.now={view:v};ui.statusOpen=open?ui.statusKey('player',id):null;
   return ui.personCard([...v.people,...v.strangers].find(p=>p.id===id),v.me);
 };
 grant(actor,target.id,false);
 assert.equal(look(actor,target.id).hp,undefined);
 assert.ok(C.view(state,actor.id).feed.every(e=>!e.observedBody));
 for(const turn of [0,1,2]){
   assert.equal(state.turn,turn);
   grant(actor,target.id,true);
   assert.doesNotMatch(card(actor,target.id,false),/이번 턴 관찰|출혈|체력|role="meter"/);
   assert.match(card(actor,target.id),/이번 턴 관찰/);
   const visibleHp=/<dt>체력<\/dt><dd>3 \/ 10<\/dd>/;
   assert.match(card(actor,target.id),visibleHp);
   assert.doesNotMatch(card(actor,target.id),/role="meter"|인물 정보/);
   const event=C.view(state,actor.id).feed.findLast(e=>e.observedBody);
   assert.match(ui.observationResult(event),visibleHp);
   assert.ok(C.view(state,observer.id).feed.every(e=>!e.observedBody));
   const previousHp=target.hp;target.hp=2;
   assert.equal(C.view(state,actor.id).feed.find(e=>e.i===event.i).observedBody.hp,previousHp);
   target.hp=previousHp;
   assert.match(card(actor,target.id),/출혈/);
   assert.doesNotMatch(card(observer,target.id),/role="meter"|체력|출혈|깊은 상처|가벼운 상처/);
   assert.equal(look(observer,target.id).condition,undefined);
   assert.equal(C.view(state,actor.id).me.turnVitals,undefined);
   target.bleeding=false;C.nextTurn(state);
   assert.equal(look(actor,target.id).hp,undefined);
   assert.equal(look(actor,target.id).observed,undefined);
   assert.ok(C.view(state,actor.id).feed.every(e=>!e.observedBody));
   assert.doesNotMatch(card(actor,target.id),/role="meter"|출혈/);
   target.hp=3;target.bleeding=true;
   if(state.turn===2)actor.team='mafia';
 }
 const mask=target;mask.faceCover=true;state.aliases={[target.id]:1};actor.team=observer.team='town';target.team='mafia';
 target.hidden=false;target.location=actor.location=observer.location='hall';
 const selfView=C.view(state,target.id);
 assert.equal(ui.shownName(selfView.me,selfView.me),'얼굴 가림 1');
 assert.doesNotMatch(ui.statusChips(look(target,target.id),selfView.me),/변장|얼굴을 가린/);
 grant(actor,'v1',true);
 assert.match(card(actor,'v1'),/얼굴 가림 1/);
 assert.match(card(actor,'v1'),/이번 턴 관찰/);
 assert.doesNotMatch(card(observer,'v1'),/이번 턴 관찰|<dt>체력/);
 assert.equal(look(actor,target.id).hp,undefined);
 assert.doesNotMatch(card(observer,'v1'),/role="meter"/);
 observer.location='chapel';assert.equal(C.view(state,observer.id).strangers.length,0);
 target.hidden=true;target.spotted=[];
 assert.equal(C.view(state,actor.id).strangers.length,0);
 console.log('평소 명단은 접혀 있고 각 턴에 관찰한 사람만 상태를 펼쳐 봄. 다음 턴에는 관찰 결과가 사라짐. 가린 얼굴의 번호로만 조사 결과 표시.');
}
