// 실제 AI는 부르지 않는다. 가짜 응답으로 한 판의 진행·관전 끊김·저장을 확인한다.
const path=require('node:path'),fs=require('node:fs'),os=require('node:os'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||'.'), game=path.join(root,'game/games/dawn-witness');
const {createHost,loadEngine}=require(path.join(root,'game/webengine/server/room_host'));
const W=loadEngine(path.join(root,'game/webengine/runtime'));
for(const f of fs.readdirSync(path.join(game,'scripts')).filter(x=>x.endsWith('.js')).sort())new Function('WebEngine',fs.readFileSync(path.join(game,'scripts',f),'utf8'))(W);
const rules=W.roomRules(),data=p=>JSON.parse(fs.readFileSync(path.join(game,'assets',p),'utf8'));
const dest=fs.mkdtempSync(path.join(os.tmpdir(),'dawn-full-'));
const host=createHost({WebEngine:W,rules,data,log:()=>{},opts:{name:'전체 진행 시험',timeScale:100,aiMode:'fake',away:9999,hold:0,seed:13579,replayRoot:dest}});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 try{
  const w=await host.handle({op:'create',name:'시험 관전자',watch:true});assert.ok(w.ok);
  for(let i=0;i<8;i++)assert.ok((await host.handle({op:'bot_add',room:w.room,key:w.key})).ok);
  assert.ok((await host.handle({op:'start',room:w.room,key:w.key})).ok);
  const room=host.rooms.get(w.room);assert.ok(room);
  await host.handle({op:'leave',room:w.room,key:w.key});
  assert.ok(host.rooms.has(w.room),'관전 연결 종료 뒤에도 방이 있어야 함');
  const until=Date.now()+35000;
  while(room.status!=='over'&&Date.now()<until)await wait(100);
  assert.equal(room.status,'over','가짜 응답 판이 끝나야 함');
  await wait(200);
  const manifests=fs.readdirSync(dest).map(x=>path.join(dest,x,'manifest.json')).filter(fs.existsSync);
  assert.ok(manifests.length,'끝난 관전 판의 다시보기 목록이 있어야 함');
  const manifest=JSON.parse(fs.readFileSync(manifests[0],'utf8'));
  assert.ok(manifest.count>1);assert.equal(manifest.order.length,8);assert.ok(!room.fault,room.fault);
  console.log(`가짜 응답 8명 한 판 종료: ${room.result.text}, 저장 ${manifest.count}장면`);
  console.log('관전자 나간 뒤에도 진행됨. 실제 AI나 사람의 재미를 확인한 결과는 아님.');
 }finally{host.stop();}
})().catch(e=>{console.error(e);process.exitCode=1;});
