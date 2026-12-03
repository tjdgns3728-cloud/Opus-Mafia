// 새벽의 증언: 실제 모델 호출 없이 방·시점·투표·저장 구조를 확인한다.
const path=require('node:path'),fs=require('node:fs'),os=require('node:os'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const repo=path.resolve(process.argv[2]||'.');
const game=path.join(repo,'game/games/dawn-witness');
const {createHost,loadEngine}=require(path.join(repo,'game/webengine/server/room_host.js'));
const W=loadEngine(path.join(repo,'game/webengine/runtime'));
for(const f of fs.readdirSync(path.join(game,'scripts')).filter(x=>x.endsWith('.js')).sort()) new Function('WebEngine',fs.readFileSync(path.join(game,'scripts',f),'utf8'))(W);
const rules=W.roomRules(),M=globalThis.ChatMafia,RR=globalThis.ChatMafiaRoles;
const data=p=>JSON.parse(fs.readFileSync(path.join(game,'assets',p),'utf8'));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function main(){
 const cfg=M.config(data('settings.json'));
 assert.equal(cfg.자리,8);assert.equal(cfg.칸.length,8);
 const players=M.deal(Array.from({length:8},(_,i)=>({id:'s'+i,name:'이름'+i})),cfg,Math.random);
 assert.equal(players.filter(p=>RR.team(p)==='mafia').length,2);
 assert.equal(players.filter(p=>RR.team(p)==='town').length,6);
 assert.ok(players.some(p=>p.role==='lookout')&&players.some(p=>p.role==='detective'));
 const activeRules=M.rulesText(cfg);
 for(const absent of ['연쇄살인마','방화범','대량살인마','모함꾼','경호원','청소부','스파이'])assert.ok(!activeRules.includes(absent),'이 판에 없는 직업이 설명에 나오지 않음: '+absent);
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'dawn-replay-'));
 const errors=[];
 const host=createHost({WebEngine:W,rules,data,log:m=>errors.push(m),opts:{name:'시험',timeScale:1,aiMode:'fake',away:9999,hold:0,seed:23,replayRoot:root}});
 try{
  const first=await host.handle({op:'create',name:'첫째'});assert.ok(first.ok);
  const second=await host.handle({op:'join',room:first.room,name:'둘째'});assert.ok(second.ok);
  for(let i=0;i<6;i++)assert.ok((await host.handle({op:'bot_add',room:first.room,key:first.key})).ok);
  assert.ok((await host.handle({op:'start',room:first.room,key:first.key})).ok);
  assert.ok((await host.handle({op:'chat',room:first.room,key:first.key,text:'둘째님, 어젯밤 뭘 봤나요?'})).ok);
  assert.ok((await host.handle({op:'chat',room:first.room,key:second.key,text:'아직 본 것이 없어요.'})).ok);
  const n=await host.handle({op:'news',room:first.room,key:second.key,since:0});
  assert.ok(n.view.log.some(x=>x.text==='둘째님, 어젯밤 뭘 봤나요?'));
  assert.ok(n.view.log.some(x=>x.text==='아직 본 것이 없어요.'));
  assert.ok(n.view.players.filter(p=>!p.me&&!p.ally).every(p=>p.role===null));
  const room=host.rooms.get(first.room),state=room.api.state;
  const doctor=state.players.find(p=>p.role==='doctor'),mafia=state.players.find(p=>p.role==='godfather');
  const victim=state.players.find(p=>p.id!==doctor.id&&p.id!==mafia.id);
  state.night={acts:{[doctor.id]:{target:victim.id},[mafia.id]:{target:victim.id}}};
  const night=RR.resolveNight(state,()=>0.5);
  assert.ok(night.visits.some(x=>x.by===doctor.id&&x.to===victim.id));
  assert.ok(night.visits.some(x=>x.by===mafia.id&&x.to===victim.id));
  state.lastVisits=night.visits;state.day=2;state.stage='talk';state.inspected={};
  const inspect=await host.handle({op:'act',room:first.room,key:first.key,action:{type:'inspect',target:victim.id}});
  assert.ok(inspect.ok);
  const looked=rules.view(room.api,first.seat);
  assert.ok(looked.log.some(x=>x.text.includes('찾아온 사람은 2명')));
  assert.ok(!rules.view(room.api,second.seat).log.some(x=>x.text.includes('찾아온 사람은 2명')));
  assert.ok(!(await host.handle({op:'act',room:first.room,key:first.key,action:{type:'inspect',target:victim.id}})).ok);
  state.log.push({i:state.log.length+1,day:state.day,stage:'talk',kind:'me',to:[first.seat],text:'첫째만 아는 시험 정보'});
  assert.ok(rules.view(room.api,first.seat).log.some(x=>x.text==='첫째만 아는 시험 정보'));
  assert.ok(!rules.view(room.api,second.seat).log.some(x=>x.text==='첫째만 아는 시험 정보'));
  state.stage='verdict';state.accused=first.seat;state.verdict={};
  const abstain=await host.handle({op:'act',room:first.room,key:second.key,action:{type:'verdict',yes:null}});
  assert.ok(abstain.ok);const visible=rules.view(room.api,second.seat);
  assert.equal(visible.myVerdict,'기권');assert.equal(visible.verdictTally.abstain,1);
  assert.ok(visible.buttons.some(b=>b.label==='기권'));
  assert.ok(M.screenText(visible).includes('기권 1표'),'AI에게도 사람이 보는 기권 수를 보여준다');
  const w=await host.handle({op:'create',name:'보는 사람',watch:true});assert.ok(w.ok);
  for(let i=0;i<8;i++)assert.ok((await host.handle({op:'bot_add',room:w.room,key:w.key})).ok);
  assert.ok((await host.handle({op:'start',room:w.room,key:w.key})).ok);
  const watched=host.rooms.get(w.room);
  let wn=await host.handle({op:'news',room:w.room,key:w.key,since:0});
  assert.equal(Object.keys(wn.view.perspectives).length,8);
  const seat=watched.api.seats()[0].id;
  const pv=wn.view.perspectives[seat];
  assert.ok(pv.players.filter(p=>!p.me&&!p.ally).every(p=>p.role===null));
  await host.handle({op:'leave',room:w.room,key:w.key});
  assert.ok(host.rooms.has(w.room),'관전을 나가도 진행 중인 판은 남는다');
  watched.api.end({winner:'test',text:'저장 확인'});await sleep(100);
  const manifests=fs.readdirSync(root).map(x=>path.join(root,x,'manifest.json')).filter(fs.existsSync);
  assert.ok(manifests.length>0,'끝난 판이 저장된다');
  const manifest=JSON.parse(fs.readFileSync(manifests[0],'utf8'));
  const saved=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(path.dirname(manifests[0]),'0.json.gz'))));
  assert.equal(manifest.order.length,8);assert.ok(saved.view.views.__all);assert.ok(saved.view.views[seat]);
  assert.ok(!watched.fault,watched.fault);
  console.log('통과: 8인 역할, 사람 간 채팅, 역할 비공개, 기권, 개인 시점, 관전 종료 후 진행, 다시보기 저장');
  console.log('실제 AI나 사람의 게임 재미는 이 검사에 포함되지 않음');
 }finally{host.stop();}
}
async function conversationOrder(){
 const prompts=[];
 const host=createHost({WebEngine:W,rules,data,log:()=>{},opts:{name:'대화 순서 시험',timeScale:1,aiMode:'on',away:9999,hold:0,seed:25,
   aiSend:async req=>{prompts.push(req.prompt);return {ok:true,text:JSON.stringify({'지금 말하기':true,'말':['첫 번째 확인 문장'],'귓속말':{'누구':'','말':''},'누름':[]})};}}});
 try{
  const w=await host.handle({op:'create',name:'보는 사람',watch:true});
  for(let i=0;i<8;i++)await host.handle({op:'bot_add',room:w.room,key:w.key});
  await host.handle({op:'start',room:w.room,key:w.key});
  const deadline=Date.now()+12000;
  while(prompts.length<2&&Date.now()<deadline)await sleep(100);
  assert.ok(prompts.length>=2,'두 번째 참가자의 대화 차례까지 진행');
  assert.ok(prompts[1].includes('첫 번째 확인 문장'),'두 번째 참가자는 앞사람이 실제로 보낸 말을 본다');
  console.log('통과: 앞선 AI 발언 뒤 다음 AI가 대화 화면을 읽음 (가짜 응답으로 확인)');
 }finally{host.stop();}
}
main().then(conversationOrder).catch(e=>{console.error(e);process.exitCode=1;});
