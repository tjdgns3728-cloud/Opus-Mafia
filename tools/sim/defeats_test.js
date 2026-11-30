// 지난 판 기록 저장, 전체 보관함 검색, 자리가 선택한 본문과 행동 기록을 확인한다.
// 가짜 AI(정해진 답)와 임시 기록 파일로 본다. 사용: node defeats_test.js <저장소 경로>
const fs=require('fs'),path=require('path'),os=require('os');const dir=path.join(path.resolve(process.argv[2]||'.'),'game','games','noir-trpg','scripts');
const tmp=path.join(os.tmpdir(),'noir_defeats_test_'+process.pid+'.jsonl');process.env.NOIR_DEFEAT_FILE=tmp;try{fs.unlinkSync(tmp);}catch{}
for(const f of ['00World','01Narrative','02Press','04Incidents','05Scenarios','06StoryDirector','07StoryActions','08StoryFlow','09Minds'])require(path.join(dir,f+'.js'));
globalThis.WebEngine={room(){},Component:class{},define(){}};
/* 2026-11-24 화면 글: AI는 사람 화면 글(NoirScreen)을 보고 버튼을 눌러 답한다 */for(const f of ['03Visuals','20Interface'])new Function('WebEngine',fs.readFileSync(path.join(dir,f+'.js'),'utf8'))(globalThis.WebEngine);
const src=fs.readFileSync(path.join(dir,'10Session.js'),'utf8');eval(src.replace(/\}\)\(\);\s*$/,'globalThis.__d={ROOM,askScreen,saveRecord,loadDefeats,saveDefeat,assignDefeats,defeatsFor,writeDefeat,writeEndDefeats,aiVotes,aiConsent,verdictScene};})();'));
const C=globalThis.NoirTRPG,S=globalThis.NoirScenarios,D=globalThis.__d;
const ok=(c,m)=>{console.log((c?'통과 ':'실패 ')+m);if(!c)process.exitCode=1;};
let x=3;const rng=()=>{x=(x*16807)%2147483647;return x/2147483647;};
const fresh=()=>{const s=C.create(['사람','도현','서아','시온','하준','나린','이안','수현'].map((n,i)=>({id:'p'+i,name:n,bot:i>0})),rng);S.start(s);s.day=3;s.turn=0;return s;};
const room=(s,answer)=>{const rec=[],prompts=[];return {state:s,random:rng,rec,prompts,ai:{mode:'on',async ask(p,info){prompts.push({p,purpose:info?.purpose});const a=answer(info?.purpose,p);return a==null?{ok:false}:{ok:true,text:JSON.stringify(a)};}},record(b){rec.push(b);return true;},refresh(){},closePhase(){this.closed=true;},phase(){},after(){}};};
const wait=()=>new Promise(r=>setTimeout(r,20));
(async()=>{
 // 1. 진 AI 자리가 쓰고, 고치지 않고 쌓인다
 {const s=fresh(),p=s.players.find(q=>q.bot&&q.team==='town');p.hp=0;p.deathCause='재판 처형';
  const r=room(s,purpose=>purpose==='패배기록'?{situation:'처음 회관에서 폭약을 꺼냈다',did:'NPC 앞에서 꺼냈다',result:'고발당해 처형됐다',cause:'확인: NPC가 봤다. 추정: 말없이 꺼내 의심받았다',shows:'NPC 앞에서 말없이 꺼내면 고발당했다',tags:['폭약','재판','없는꼬리표']}:null);
  // Start the normal game using the version of the host that loaded the rules.
  const projectDir=path.dirname(dir);
  const hostScript=path.resolve(projectDir,'../../webengine/server/room_host.js');
  const ready=JSON.parse(require('child_process').execFileSync(process.execPath,[hostScript,projectDir],{input:'',encoding:'utf8'}).trim());
  const release=JSON.parse(fs.readFileSync(path.join(projectDir,'project.json'),'utf8')).version;
  const hostVersion=ready.gameVersion;
  ok(ready.ready&&ready.rules&&!ready.errors.length&&typeof hostVersion==='string'&&hostVersion.startsWith(release+'+')&&/^[0-9a-f]{12}$/.test(hostVersion.slice(release.length+1)),'설치한 게임에서 판 번호를 읽음 '+hostVersion);
  Object.assign(r,{gameVersion:hostVersion,data:()=>({}),seats:()=>s.players,engine:{time:0},seat:()=>({on:true})});
  D.ROOM.start(r);
  const playing=r.state,loser=playing.players.find(q=>q.bot&&q.team==='town');loser.hp=0;loser.deathCause=p.deathCause;
  D.saveRecord(r,'시험');
  await D.writeDefeat(r,loser,loser.deathCause);await wait();
  const saved=D.loadDefeats();ok(saved.length===1&&saved[0].situation==='처음 회관에서 폭약을 꺼냈다'&&saved[0].why==='재판 처형','죽은 AI 자리가 쓴 기록이 그대로 쌓임');
  ok(saved[0].tags.join()==='폭약,재판','꼬리표는 정해진 목록 안에서만');
  ok(r.prompts[0]&&/명령이나 규칙으로 쓰지 않는다/.test(r.prompts[0].p)&&/확인한 것과 추정으로 나눠서/.test(r.prompts[0].p),'기록은 경험으로(확인과 추정을 나눠, 명령으로 쓰지 않게) 쓰게 함');
  ok(r.rec.some(b=>b.event==='defeat'),'게임 기록에도 남김');
  ok(saved[0].gameVersion===hostVersion&&r.rec.some(b=>b.event==='start'&&b.gameVersion===hostVersion)&&r.rec.some(b=>b.event==='defeat'&&b.record.gameVersion===hostVersion),'시작 기록과 저장된 패배기록에 같은 게임 버전이 남음');
  await D.writeDefeat(r,loser,loser.deathCause);ok(D.loadDefeats().length===1,'한 판에 한 자리는 한 번만');}
 // 2. 판 끝: 진 편에 남은 AI 자리도 쓴다, 이긴 편은 쓰지 않는다
 {const s=fresh();s.result={team:'town'};const r=room(s,()=>({situation:'마피아로 살아남았지만 편이 졌다',did:'숨었다',result:'외부 지원이 왔다',cause:'추정: 너무 조용했다',shows:'조용히 있으면 졌다',tags:['숨기']}));
  const before=D.loadDefeats().length;D.writeEndDefeats(r);await wait();await wait();const added=D.loadDefeats().slice(before);
  ok(added.length===s.players.filter(p=>p.bot&&p.team==='mafia').length&&added.every(d=>d.team==='mafia'&&d.why==='편이 짐'),'판이 끝나면 진 편(마피아)의 AI 자리만 씀');}
 // 2-1. 판이 끝날 때 쓰러져 있는(체력 0, 아직 숨지지 않은) 진 편 AI 자리도 쓴다(2026-11-19 Claude 첫 판에서 나린이 쓰러진 채 판이 끝남)
 {const s=fresh();s.result={team:'mafia'};const down=s.players.find(p=>p.bot&&p.team==='town');down.hp=0;down.downed={left:1};down.deathCause=null;
  const r=room(s,()=>({situation:'쓰러진 채 판이 끝났다',did:'도움을 기다렸다',result:'마피아가 이겼다',cause:'추정: 아무도 오지 않았다',shows:'쓰러진 채 기다리기만 했다',tags:['기타']}));
  const before=D.loadDefeats().length;D.writeEndDefeats(r);await wait();await wait();const added=D.loadDefeats().slice(before);
  ok(added.some(d=>d.name===down.name&&d.why==='쓰러진 채 편이 짐'),'판이 끝날 때 쓰러져 있던 진 편 AI 자리도 씀');
  ok(added.every(d=>d.team==='town')&&added.length===s.players.filter(p=>p.bot&&p.team==='town').length,'진 편(시민) AI 자리 모두, 이긴 편은 쓰지 않음');}
 // 3. AI를 끄면 쓰지 않는다
 {const s=fresh(),p=s.players.find(q=>q.bot);const r=room(s,()=>({situation:'x',tags:['기타']}));r.ai.mode='off';const n=D.loadDefeats().length;await D.writeDefeat(r,p,'공격');ok(D.loadDefeats().length===n,'AI를 끈 판에서는 쓰지 않음');}
 // Search and reading are separate choices. A second player can find the same old record.
 {const s=fresh(),p=s.players[1],q=s.players[2];
  for(let i=0;i<10;i++)D.saveDefeat({record(){return true;}},{id:'lookup-'+i,name:'타인',roleName:'의사',situation:'과거 진료소 '+i,did:'이전 행동',result:'별도 결과',cause:'모름',shows:'돌아봄',tags:['지키기']});
  const number=D.loadDefeats().length;
  const answers=[{기록검색:'과거 진료소',쪽:2},{기록열기:number},{누름:[]}];
  const r=room(s,()=>answers.shift());D.assignDefeats(r);
  const result=await D.askScreen(r,C.view(s,p.id),'플레이','참가자 행동',20);
  ok(!r.prompts[0].p.includes('별도 결과')&&r.prompts[1].p.includes('2쪽'),'전체에서 검색하고 여러 쪽을 살핌. 검색 전에는 본문을 보내지 않음');
  ok(result.누름.length===0&&r.prompts[2].p.includes('별도 결과')&&s.defeatSets[p.id][0].name==='타인','다른 자리가 쓴 기록을 열고 그 뒤에 플레이함');
  ok(r.rec.filter(x=>x.event==='defeat-read').length===1&&r.rec.some(x=>x.event==='defeat-search'),'검색과 실제 열람을 따로 기록함');
  ok(C.view(s,p.id).feed.some(e=>e.kind==='memory')&&!C.view(s,q.id).feed.some(e=>e.kind==='memory'),'열람 장면은 읽은 자리에서만 보임');
  const noRead=room(s,()=>({누름:[]}));await D.askScreen(noRead,C.view(s,q.id),'플레이','참가자 행동',20);
  ok(!s.defeatSets[q.id]&&noRead.prompts.length===1,'기록을 찾지 않고도 바로 플레이함');
  const tabs=[{열기:'죽음'},{누름:[]}],roster=room(s,()=>tabs.shift());
  await D.askScreen(roster,C.view(s,q.id),'플레이','참가자 행동',20);
  ok(roster.rec.some(e=>e.event==='ai-open-tab'&&e.id===q.id)&&!roster.rec.some(e=>e.event==='defeat-read'),'사망자 명단 열람은 패배기록을 연 것으로 세지 않음');
  const same=[{기록열기:number},{누름:[]}],other=room(s,()=>same.shift());await D.askScreen(other,C.view(s,q.id),'플레이','참가자 행동',20);
  ok(s.defeatSets[q.id][0].id===s.defeatSets[p.id][0].id,'두 자리가 필요하면 같은 기록도 읽음');}
 // 5. 재판 동의와 표도 AI로, 답이 없으면 규칙으로
 {const s=fresh(),t=s.players[2];s.cases.push({id:'c1',day:s.day,closed:false,target:t.id,by:s.players[3].id,reason:'수상',reasons:[],evidence:[],support:[],responses:{},order:1});for(const o of C.alive(s)){o.knownCases??=[];o.knownCases.push('c1');}
  C.beginConsent(s,s.cases[0]);const p=s.players.find(q=>q.bot&&q.id!==t.id),r=room(s,purpose=>purpose==='재판 동의'?{누름:[{버튼:'동의'}]}:null);await D.aiConsent(r,s.cases[0],p,false);
  ok(s.cases[0].responses[p.id]===true&&r.rec.some(e=>e.event==='ai-choice'&&e.button==='동의'&&e.id===p.id),'동의가 접수되고 실제 누른 버튼이 해당 자리에 남음');
  const q=s.players.find(o=>o.bot&&o.id!==t.id&&o.id!==p.id),r2=room(s,()=>null);await D.aiConsent(r2,s.cases[0],q,false);ok(!(q.id in (s.cases[0].responses||{})),'AI가 답하지 못하면 응답하지 않음(2026-11-20 사용자 "네, 모두 AI로": 규칙 판단으로 채우지 않음)');
  C.beginTrial(s,s.cases[0]);s.stage='vote';const r3=room(s,purpose=>purpose==='재판 표'?{누름:[{버튼:'무죄'}]}:null);D.aiVotes(r3);await wait();await wait();
  const bots=C.alive(s).filter(o=>o.bot&&!o.masked&&o.id!==t.id);ok(bots.every(o=>s.trial.votes[o.id]==='innocent'),'표도 AI가 답한 대로');}
 // 7. 판결로 처형된 AI 자리: 판결 직후(단계 vote, 재판 비었음)에는 화면을 읽을 수 없으니 판결 장면이 시작된 뒤에 쓴다(2026-11-19 세 판에서 처리 안 된 오류 4번)
 {const s=fresh(),t=s.players.find(q=>q.bot&&q.team==='town');s.cases.push({id:'c7',day:s.day,closed:false,target:t.id,by:s.players[3].id,reason:'수상',reasons:[],evidence:[],support:[],responses:{},order:1});
  C.beginConsent(s,s.cases[0]);C.beginTrial(s,s.cases[0]);s.stage='vote';for(const o of C.alive(s))s.trial.votes[o.id]='guilty';C.judge(s);
  const errs=[],h=e=>errs.push(e);process.on('unhandledRejection',h);const r=room(s,purpose=>purpose==='패배기록'?{situation:'재판에서 처형됐다',did:'변론했다',result:'유죄',cause:'추정: 근거가 약했다',shows:'변론만으로는 표가 바뀌지 않았다',tags:['재판']}:null);
  r.engine={time:0};const before=D.loadDefeats().length;D.verdictScene(r,()=>{});await wait();await wait();process.off('unhandledRejection',h);
  ok(t.hp<=0&&s.stage==='verdict'&&errs.length===0,'판결 장면에서 처리 안 된 오류 없음');ok(D.loadDefeats().slice(before).some(d=>d.name===t.name&&d.situation==='재판에서 처형됐다'),'처형된 AI 자리가 판결 장면이 시작된 뒤 기록을 씀');}
 // 8. 기록을 줄 때만 그 판의 사람 이름을 사람A·사람B로(2026-11-19 사용자 "네, 지워 주세요"). 저장된 기록은 그대로
 {const s=fresh(),p=s.players.find(q=>q.bot&&q.name==='하준');
  const oldRec={id:'n1',situation:'도현과 서아가 회관에 있었다. 종지기가 교회에 있었다.',did:'서아를 지켰다',result:'도현이 단검으로 나를 찔렀다',cause:'확인: 도현이 공격했다. 추정: 해먼드는 몰랐을 것이다',shows:'같은 자리의 사람들은 서아만 봤다',tags:['습격']};
  const newRec={id:'n2',situation:'민수와 이안은 광부 막사에 있었다',did:'민수를 의심했다',result:'민수, 이안과 함께 처형됐다',cause:'추정: 민수가 거짓말을 했다',shows:'도현은 이 판에 없었다',tags:['재판'],names:['민수','이안','사람']};
  s.gameVersion='새 판';newRec.gameVersion='옛 판';
  s.defeatSets={[p.id]:[oldRec,newRec]};const txt=D.defeatsFor(s,p);
  ok(txt.includes('현재 게임 버전: 새 판')&&txt.includes('기록된 게임 버전: 확인 못 함')&&txt.includes('기록된 게임 버전: 옛 판'),'버전이 없거나 다른 과거 경험도 원래 기록과 함께 제공');
  ok(!/도현|서아|민수|이안/.test(txt.replace('도현은 이 판에 없었다','')),'기록 속 사람 이름이 지시문에 남지 않음');
  ok(txt.includes('사람A와 사람B가 회관에')&&txt.includes('사람B를 지켰다')&&txt.includes('사람A가 단검으로'),'처음 나온 차례로 사람A·사람B, 조사는 가·를·와로 맞춤');
  ok(txt.includes('종지기가 교회에')&&txt.includes('해먼드는 몰랐을')&&txt.includes('같은 자리의 사람들은'),'NPC 이름과 "사람" 같은 낱말은 그대로');
  ok(txt.includes('사람A와 사람B는 광부')&&txt.includes('사람A, 사람B와 함께'),'다른 기록의 이름도 그 기록 안에서 가림');
  ok(oldRec.situation.startsWith('도현과 서아가')&&newRec.result.startsWith('민수, 이안과'),'저장된 기록은 바꾸지 않음');
  const w=s.players.find(q=>q.bot&&q.team==='mafia');w.hp=0;w.deathCause='공격';const before=D.loadDefeats().length;
  await D.writeDefeat(room(s,()=>({situation:'밤에 쓰러졌다',did:'숨었다',result:'숨을 거뒀다',cause:'추정: 들켰다',shows:'혼자였다',tags:['습격']})),w,'공격');
  const saved=D.loadDefeats().slice(before)[0];ok(saved&&Array.isArray(saved.names)&&saved.names.join()===s.players.filter(q=>!q.masked).map(q=>q.name).join(),'새 기록에는 그 판의 사람 이름 목록을 남김');}
 // 6. AI를 켜면 컴퓨터 자리 모두 AI로
 ok(src.includes('const selected=group.map(p=>p.id);'),'AI를 켜면 한 턴에 두 자리가 아니라 컴퓨터 자리 모두 AI로');
 try{fs.unlinkSync(tmp);}catch{}
})();
