// 남에게 새면 안 되는 정보 확인: 상대 판정 수치, 낮의 집 안, 조사·목격 없이 바뀌는 체력, 행동 시간 2분. 사용: node leak_test.js <저장소 경로>
const path=require('path');const dir=path.join(path.resolve(process.argv[2]||'.'),'game','games','noir-trpg','scripts');
for(const f of ['00World','01Narrative','02Press','04Incidents','05Scenarios','06StoryDirector','07StoryActions','08StoryFlow'])require(path.join(dir,f+'.js'));
const C=globalThis.NoirTRPG,S=globalThis.NoirScenarios;let seed=57;const rng=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};const hi=()=>0.99;
const ok=(c,m)=>{console.log((c?'통과 ':'실패 ')+m);if(!c)process.exitCode=1;};
/* 2026-11-23 사용자: 남의 체력은 숫자 대신 상태로만 보인다. 아는 체력은 상태 이름으로 확인한다 */const cond=p=>p.downed?'죽어가는 중':p.hp===0?'사망':p.hp<=2?'깊은 상처':p.hp<=5?'가벼운 상처':'활동 가능';
const fresh=()=>{const seats=Array.from({length:8},(_,i)=>({id:'p'+i,name:['가람','나래','다온','라희','마루','바다','사랑','아라'][i],bot:true}));const s=C.create(seats,rng);S.start(s);S.afterGathering?.(s);s.day=2;s.turn=0;s.stage='plan';for(const p of s.players){p.location='hall';p.houseId=null;p.used={big:false,small:false};p.hidden=false;}return s;};
const look=(s,viewer,target)=>C.view(s,viewer.id).people.find(p=>p.id===target.id);
const opposedFor=(s,who)=>C.view(s,who.id).feed.filter(e=>e.roll?.kind==='contest').map(e=>e.roll);const noNumbers=r=>!/"(stat|total|roll|rolls|terms|env|actor|opponent)":/.test(JSON.stringify(r));
const bare=r=>r.secret&&!('stat' in r)&&!('total' in r)&&!('roll' in r)&&!('rolls' in r)&&!('terms' in r);

// 1. 맞붙는 판정: 2026-11-18 사용자 지시로 양쪽 모두 주사위·능력치·합계 없이 어느 정도 이겼는지만 받는다(직업을 유추하지 않게)
{let s,P,T,mine,theirs;for(let i=0;i<60;i++){s=fresh();[P,T]=s.players.filter(p=>p.team==='town');s.plans={[P.id]:{type:'track',target:T.id},[T.id]:{type:'wait'}};C.resolveBig(s,rng);mine=opposedFor(s,P)[0];theirs=opposedFor(s,T)[0];if(mine&&theirs)break;}
 ok(!!mine&&!!theirs,'추적에 실패해 양쪽 모두 판정 결과를 받음');
 ok(mine?.side==='actor'&&theirs?.side==='opponent','각자 자기 쪽에서 본 결과(뒤를 밟은 사람·밟힌 사람)');
 ok(mine&&theirs&&noNumbers(mine)&&noNumbers(theirs),'양쪽 모두 주사위·능력치·합계·보정을 받지 않음');
 ok(mine&&typeof mine.margin==='number'&&(mine.tie||mine.won===!theirs.won),'어느 쪽이 얼마나 이겼는지는 받음');
 ok(s.feed.some(e=>e.roll?.kind==='opposed'&&typeof e.roll.opponent.stat==='number'),'게임 안의 원래 기록은 그대로(화면으로 보낼 때만 가림)');}

// 2. 낮에도 집은 각자의 집이다
{const s=fresh();const [A,B]=s.players.filter(p=>p.team==='town');s.turn=0;A.location='home';B.location='home';
 ok(!look(s,A,B).here,'낮에 각자 집에 있으면 서로 보이지 않음');
 ok(!C.view(s,A.id).environment.some(t=>t.includes(B.name)),'낮에 집에 있을 때 주변 사람 목록에 이웃 이름이 없음');
 ok(/의 집$/.test(C.view(s,A.id).locationName),'낮에 집에 있으면 위치가 "~의 집"으로 보임 ('+C.view(s,A.id).locationName+')');
 A.houseId=B.id;ok(look(s,A,B).here,'남의 집에 찾아가면 그 집 사람은 보임');
 s.turn=2;A.houseId=null;ok(!look(s,A,B).here,'밤에도 각자 집이면 서로 보이지 않음');}

// 3. 남의 체력: 보기만 해서는 안 바뀌고, 조사에 성공하거나 맞는 것을 보면 바뀐다. 마피아끼리는 늘 안다
{const s=fresh();const [a,b]=s.players.filter(p=>p.team==='town');b.hp=4;
 ok(look(s,a,b).condition===undefined&&look(s,a,b).hp===undefined,'같은 곳에서 보이기만 해서는 상태가 그대로, 체력 숫자는 없음 (보이는 값 '+look(s,a,b).condition+')');
 C.smallAct(s,a.id,{type:'investigate',target:b.id},hi);/* 조사는 작은 행동 */
 ok(look(s,a,b).condition==='가벼운 상처','조사에 성공하면 그때의 상태로 갱신 (보이는 값 '+look(s,a,b).condition+')');
 b.hp=2;ok(look(s,a,b).condition==='깊은 상처','조사한 턴에 같은 곳에서 본 변화가 보임');}
{/* 확인하려는 것은 "맞는 것을 본 사람이 체력을 아는가"라서, 공격이 실제로 들어간 판을 찾는다(직업·능력치 배정에 따라 막힐 수 있음) */let s,t,w,m,far;for(let i=0;i<30;i++){s=fresh();const town=s.players.filter(p=>p.team==='town');[t,w]=town;m=s.players.find(p=>p.role==='mafioso');
 far=town.find(p=>p.id!==t.id&&p.id!==w.id);far.location='warehouse';/* 공격 전에 다른 곳에 가 있던 사람 */
 s.plans={[m.id]:{type:'attack',target:t.id,weapon:'fist'}};C.resolveBig(s,hi);if(t.hp<10)break;}
 ok(t.hp<10,'공격이 들어감 (체력 '+t.hp+')');
 ok(look(s,m,t).condition===undefined,'공격했어도 조사하지 않은 상대의 상태는 숨김');
 const seen=C.view(s,w.id).feed.some(e=>/공격/.test(String(e.text)));
 ok(!seen||look(s,w,t).condition===undefined,'공격을 목격해도 상대의 인물 상태는 숨김'+(seen?'':' (이번에는 목격 못 함)'));
 ok(look(s,far,t).condition===undefined,'공격 때 다른 곳에 있던 사람은 모름 (보이는 값 '+look(s,far,t).condition+')');}
{const s=fresh();const gf=s.players.find(p=>p.role==='godfather'),mf=s.players.find(p=>p.role==='mafioso');mf.location='warehouse';mf.hp=5;
 ok(look(s,gf,mf).condition===undefined&&look(s,gf,mf).hp===undefined,'같은 마피아도 조사 전에는 상태를 모름');}

// 3-2. "해먼드·도일이 넘어가면 마피아 한 명으로 센다"는 시민에게 알리지 않는다(2026-11-16 사용자 결정 "시민에게는 숨김")
{const fs=require('fs');const flow=fs.readFileSync(path.join(dir,'08StoryFlow.js'),'utf8').split('\n');const groups={};let cur=null;
 for(const l of flow){const m=l.match(/^\s{1,3}([a-z]+):\{\s*$/);if(m){cur=m[1];groups[cur]='';continue;}if(cur){if(/^\s{0,3}\}[,;]?\s*$/.test(l)){cur=null;continue;}groups[cur]+=l+'\n';}}
 const townGroups=Object.keys(groups).filter(k=>k!=='mafia'&&(k==='town'||C.roles[k]?.team==='town'));
 const leaks=townGroups.filter(k=>/이기는 조건|머릿수|한 명으로 (셉|셈|칩)/.test(groups[k]));
 ok(townGroups.length>=5&&!leaks.length,'시민 쪽 이야기 글(시민 공통·직업별 '+townGroups.length+'묶음)에 "넘어가면 마피아 한 명으로 센다"가 없음'+(leaks.length?' · 남은 곳: '+leaks.join(','):''));
 const ui=fs.readFileSync(path.join(dir,'20Interface.js'),'utf8');ok(/v\.me\?\.team==='mafia'\?' 도일이 노조를 넘겼거나/.test(ui),'규칙 글의 "그 수만큼 마피아 편을 더 셉니다"는 마피아에게만 보임');}

// 4. 행동 선택 시간은 1분(2026-11-23 사용자)
{const s=fresh();ok(s.cfg.planSeconds===60,'행동 선택 시간 60초 (지금 '+s.cfg.planSeconds+')');}
