const fs=require('fs'),path=require('path');const dir=path.join(path.resolve(process.argv[2]||'.'),'game','games','noir-trpg','scripts');
for(const f of ['00World','01Narrative','02Press','04Incidents','05Scenarios','06StoryDirector','07StoryActions','08StoryFlow','09Minds'])require(path.join(dir,f+'.js'));
globalThis.WebEngine={room(){},Component:class{},define(){}};for(const f of ['03Visuals','20Interface'])new Function('WebEngine',fs.readFileSync(path.join(dir,f+'.js'),'utf8'))(globalThis.WebEngine);
const C=globalThis.NoirTRPG,S=globalThis.NoirScenarios,ST=globalThis.NoirStory,NS=globalThis.NoirScreen;
const ok=(c,m)=>{console.log((c?'통과 ':'실패 ')+m);if(!c)process.exitCode=1;};
let seed=4523;const rng=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
const fresh=()=>{const s=C.create(Array.from({length:8},(_,i)=>({id:'p'+i,name:['가람','나래','다온','라희','마루','바다','사랑','아라'][i],bot:true})),rng);S.start(s,rng);S.afterGathering?.(s);s.rng=rng;return s;};
const toNight=s=>{s.day=1;s.turn=1;C.nextTurn(s);S.nextChapter(s);s.stage='plan';};
const to=(s,n0,p)=>s.feed.slice(n0).filter(e=>e.to.includes(p.id)).map(e=>e.text).join(' / ');
const run=(s,plans)=>{s.plans={...plans};for(const p of s.players)if(!s.plans[p.id])s.plans[p.id]=p.team==='mafia'?{type:'wait'}:{type:'sleep'};const n0=s.feed.length;C.announceClashes(s);s.stage='plan';C.resolveBig(s,rng);return n0;};
// The home search replaced the former night outing. Exercise the ordinary night resolution.
for(const searcher of ['owner','neighbor','sleep']){
 const s=fresh(),m=s.players.find(p=>p.role==='godfather'),[owner,neighbor]=s.players.filter(p=>p.team==='town');
 s.day=1;s.turn=1;s.stage='plan';m.location='home';m.houseId=owner.id;owner.location='hall';
 S.resolve(s,m,{type:'scene',sceneKey:'arm'},rng);
 ok(s.scenario.fuse?.house===owner.id,'시험 준비: 그 집에만 설치');
 toNight(s);
 const menu=C.choices(s,owner.id,'big');
 ok(menu.some(a=>a.type==='searchOwnHouse')&&!menu.some(a=>a.type==='goOut'),'집 수색을 고를 수 있음');
 const plans={};
 if(searcher!=='sleep')plans[(searcher==='owner'?owner:neighbor).id]={type:'searchOwnHouse'};
 const start=run(s,plans);
 ST.beforeAdvance(s);
 if(searcher==='owner'){
  ok(owner.hp>0&&s.scenario.fuse.status==='disarmed','집주인이 발견한 즉시 해제');
  ok(to(s,start,owner).includes('해제'),'집주인이 해제를 확인');
 }else{
  ok(owner.hp<=0&&s.scenario.fuse.status==='exploded','다른 집 수색 또는 잠으로는 폭발을 막지 못함');
  if(searcher==='neighbor')ok(to(s,start,neighbor).includes('설치된 폭약은 없습니다'),'이웃의 장치 정보 비공개');
 }
}
{
 const s=fresh();toNight(s);const m=s.players.find(p=>p.team==='mafia'),t=s.players.find(p=>p.team==='town');
 run(s,{[t.id]:{type:'searchOwnHouse'},[m.id]:{type:'attack',target:t.id,weapon:'fist',nightRaid:true,flee:'stay'}});
 ok(s.events.some(e=>e.type==='attack'&&e.actor===m.id&&e.target===t.id),'수색하던 집주인에게 습격이 닿음');
 ok(t.tired,'수색한 뒤 피곤해짐');
}
{
 const s=fresh();toNight(s);const [p,other]=s.players.filter(p=>p.team==='town');p.tired=true;p.hp=4;
 for(const type of ['watch','shelter','searchOwnHouse','guardHouse']){
  const reason=C.validate(s,p.id,{type,target:other.id},'big');
  ok(reason===C.NIGHT_REST_REASON&&!(C.choices(s,p.id,'big').some(a=>a.type===type)),'피곤한 밤 '+type+' 거절');
 }
 run(s,{[p.id]:{type:'guardHouse',target:other.id}});
 ok(!p.tired&&!s.nightGuards?.[other.id],'예전 화면의 경비 선택으로도 이동하지 않고 휴식');
 C.nextTurn(s);C.nextTurn(s);C.nextTurn(s);s.stage='plan';
 ok(C.choices(s,p.id,'big').some(a=>a.type==='watch'),'쉰 뒤 다음 선택에서 불침번 가능');
}
