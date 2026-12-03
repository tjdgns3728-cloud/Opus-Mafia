const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const root=path.resolve(process.argv[2]||'.'),dir=path.join(root,'game/games/noir-trpg/scripts');
global.WebEngine={room(){},Component:class{},define(){}};
for(const file of fs.readdirSync(dir).filter(x=>/^\d\d.*\.js$/.test(x)&&!x.startsWith('10')).sort())require(path.join(dir,file));
const C=global.NoirTRPG,S=global.NoirScenarios;
function game(){
 let seed=32;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647;};
 const s=C.create(Array.from({length:8},(_,i)=>({id:'p'+i,name:['서아','유진','민서','나린','지수','도윤','알렉스','지아'][i],bot:true})),rnd);
 S.start(s,rnd);S.afterGathering(s);s.day=1;s.turn=0;s.stage='plan';s.scenario.discovered=true;
 for(const p of s.players){p.location='hall';p.used={big:false,small:false};}
 return s;
}
const search=(s,p,k)=>S.choices(s,p,'big').find(a=>a.sceneKey==='search:'+k);
for(const [spot,place,npc] of [['chapel','chapel','bellringer'],['cart','warehouse','miner'],['barrel','tavern','barkeep'],['medbox','clinic','nurse']]){
 const s=game(),[p,friend,third]=s.players.filter(o=>o.team==='town');
 s.scenario.rumor.child=spot;s.scenario.rumor[spot]=true;s.scenario.bombs=s.scenario.bombs.filter(b=>b.where==='carry:'+p.id);
 p.location='home';S.askNpc(s,p,'child');const child=p.known.at(-1);assert.match(child.text,/얼굴은 못 봤어요/);
 p.location=place;assert(!search(s,p,spot));const n=s.scenario.continuation.npcs[npc];n.location=place;
 S.askNpc(s,p,npc);const lead=p.known.find(k=>k.spotLead?.spot===spot);assert(lead);assert(search(s,p,spot));
 friend.location=third.location=place;C.relayNote(s,friend.id,p,lead);C.relayNote(s,third.id,friend,friend.known.at(-1));C.relayNote(s,third.id,p,lead);
 assert.match(search(s,third,spot).label,/단서 1개/);third.stats.observe=20;S.resolve(s,third,search(s,third,spot),()=>0.99);
 assert(s.feed.some(e=>e.to.includes(third.id)&&e.roll?.label==='숨긴 곳 살피기'&&e.roll.success));
 assert(p.known.some(k=>k.spotLead?.source?.startsWith('act:')));
 const next=game(),w=next.players.find(o=>o.team==='town'),D=global.NoirStory;next.day=2;next.epoch++;next.turn=0;next.scenario.rumor.child=spot;w.location='home';D.refreshIncidents(next);
 const earlier=w.known.length;const ask=S.choices(next,w,'small').find(a=>a.incident==='childWitness'&&a.branch==='ask');assert(ask);assert(!ask.hint.includes(S.childReport(next)));S.resolve(next,w,ask,()=>0.9);
 const follow=w.known.slice(earlier).find(k=>k.origin===S.childOrigin(next));assert(follow);assert.equal(follow.text,'아이의 말: '+S.childReport(next));assert.equal(follow.kind,'claim');assert(!/꾸러미|긴 외투|큰 사람/.test(follow.text));
 w.location=place;assert(!search(next,w,spot));S.hearSearchTip(w,{chapel:'종탑 아래',cart:'맨 안쪽 광차',barrel:'빈 술통',medbox:'창고 약상자'}[spot]);assert.match(search(next,w,spot).label,/단서 0개/);
 console.log(spot,child.text,lead.text,'→',third.known.at(-1).text);
}
function doyle(s){return s.scenario.doyle;}
const order=(s,p)=>S.choices(s,p,'big').find(a=>a.verb==='orderDoyle');
const claims=s=>s.feed.filter(e=>e.kind==='speech'&&e.name==='도일 · NPC'&&e.text.includes('마피아 편으로 오라고'));
const s=game(),boss=s.players.find(p=>p.role==='godfather'),target=s.players.find(p=>p.team==='town'),other=s.players.find(p=>p.id!==boss.id&&p.team==='mafia');
const d=doyle(s);d.location=boss.location='hall';assert(!order(s,boss));d.cowed=true;assert(!order(s,target));s.turn=2;assert(!order(s,boss));s.turn=0;
assert(!JSON.stringify(C.view(s,target.id)).includes('accuseOrder'));assert(order(s,boss));S.resolve(s,boss,order(s,boss),()=>0);assert(!order(s,boss));assert(!JSON.stringify(C.view(s,target.id)).includes('accuseOrder'));
S.arrival(s,target);assert.equal(claims(s).length,0);s.day=2;s.epoch++;S.arrival(s,target);assert.equal(claims(s).length,0);
target.location='chapel';assert.equal(C.smallAct(s,target.id,{type:'move',place:'hall'},()=>0.5),null);
assert.equal(claims(s).length,1);S.doyleVisitor(s,other);assert.equal(claims(s).length,1);assert.equal(s.cases.length,0);
const real=game(),r=real.players.find(o=>o.team==='mafia'&&o.role!=='godfather'),citizen=real.players.find(o=>o.id===target.id);
[r.name,citizen.name]=[citizen.name,r.name];doyle(real).location=r.location='hall';
const actualRecruit=S.choices(real,r,'big').find(a=>a.verb==='recruitNpc'&&a.npc==='doyle');assert(actualRecruit);
S.resolve(real,r,actualRecruit,()=>0);assert(!doyle(real).cowed);assert(real.players.some(o=>o.known.some(k=>k.kind==='observed'&&k.text.includes('이야기를 나눴습니다'))));
const publicPart=e=>({text:e.text,name:e.name,kind:e.kind,to:e.to});assert.deepEqual(publicPart(claims(real)[0]),publicPart(claims(s)[0]));assert.equal(real.cases.length,0);
assert.equal(target.known.find(k=>k.source==='도일의 말').kind,'claim');
console.log('도일 공개 발언 일치:',claims(s)[0].text,'· 받는 사람',claims(s)[0].to.length,'· 자동 재판',s.cases.length);
const t=game();t.scenario.doyle.cowed=true;t.scenario.doyle.accuseOrder={day:2};t.day=3;S.doyleVisitor(t,t.players.find(p=>p.team==='town'));assert.equal(claims(t).length,0);
console.log('도일 명령 만료·중복·역할·밤·방문·공개 화면 시험 통과');
