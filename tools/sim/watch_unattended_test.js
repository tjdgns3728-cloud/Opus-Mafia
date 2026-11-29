// node tools/sim/watch_unattended_test.js [repository]
const assert = require("node:assert/strict");
const fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const {gunzipSync} = require("node:zlib");
const root = path.resolve(process.argv[2] || ".");
const web = path.join(root, "game/webengine");
const {createHost, loadEngine} = require(path.join(web, "server/room_host"));
const folder = fs.mkdtempSync(path.join(os.tmpdir(), "black-ridge-unattended-"));
const records = [];
const opts = {aiMode:"on", aiSend: async () => ({ok:true,text:"대기"}),
  record(line) { records.push(JSON.parse(line)); return true; },
  replayRoot:folder, idle:0.2, emptyClose:0.1, away:0.05, limitCalls:1};
const rules = {continueWithoutWatchers:true, min:1,max:2,replay:true,
  bot:{name:() => "테라",decide:() => null}, start(r) { r.state = {day:1}; },
  watch(r) { return {order:[{id:"s1",name:"테라"}], views:{s1:{...r.state}}}; },
  view(r) { return r.state; }};
const engine = loadEngine(path.join(web,"runtime"));
const host = createHost({WebEngine:engine,rules,opts});
const ordinary = createHost({WebEngine:engine,rules:{...rules,continueWithoutWatchers:false},opts});
const tick = () => new Promise(setImmediate);
async function create(h, watch, start=true) {
  const {room,key}=await h.handle({op:"create",name:"관전자",watch});
  const send=op=>h.handle({op,room,key});
  if (watch) assert.ok((await send("bot_add")).ok);
  if (start) assert.ok((await send("start")).ok);
  return {room,send,instance:h.rooms.get(room)};
}
async function run() {
  const closed=await create(host,true);
  const left=await create(host,true);
  const silent=await create(host,true);
  const human=await create(host,false);
  const waiting=await create(host,true,false);
  const standard=await create(ordinary,true);
  await closed.send("bye");
  await left.send("leave");
  await human.send("bye");
  await waiting.send("leave");
  await standard.send("leave");
  assert.equal(host.rooms.has(waiting.room),false);
  assert.equal(ordinary.rooms.has(standard.room),false);
  assert.equal((await human.instance.api.ai.ask("사람 방")).ok,false);
  for (const entry of [closed,left,silent]) {
    entry.instance.touched=0;
    entry.instance.emptyAt=1;
  }
  // Wait for a real lifecycle sweep: even the silent viewer has timed out by then.
  await new Promise(resolve=>setTimeout(resolve,1150));
  for (const entry of [closed,left,silent]) {
    assert.ok(host.rooms.has(entry.room));
    assert.ok(entry.instance.watchers.every(w=>!w.on));
    assert.equal((await entry.instance.api.ai.ask("다음 행동")).text,"대기");
    assert.equal((await entry.instance.api.ai.ask("한도 확인")).budget,true);
    assert.deepEqual(records.filter(r=>r.room===entry.room && r.data.event==="watch-presence").map(r=>r.data.connected),[1,0]);
  }
  const back=await host.handle({op:"join",room:left.room,name:"다시 온 사람",watch:true});
  assert.ok(back.ok);
  const news=await host.handle({op:"news",room:left.room,key:back.key});
  assert.ok(news.host && news.watching);
  await host.handle({op:"leave",room:left.room,key:back.key});
  for (const entry of [closed,left,silent]) {
    entry.instance.api.state.day=2;
    entry.instance.api.end({text:"끝"});
  }
  await tick();
  const published=fs.readdirSync(folder).map(f=>path.join(folder,f)).filter(p=>fs.existsSync(path.join(p,"manifest.json")));
  assert.equal(published.length,3);
  for (const directory of published) {
    const meta=JSON.parse(fs.readFileSync(path.join(directory,"manifest.json")));
    const frame=JSON.parse(gunzipSync(fs.readFileSync(path.join(directory,(meta.count-1)+".json.gz"))));
    assert.equal(frame.status,"over"); assert.equal(frame.view.views.s1.day,2);
  }
  await new Promise(resolve=>setTimeout(resolve,1200));
  assert.ok([closed,left,silent].every(e=>!host.rooms.has(e.room)));
  console.log("창 닫기 · 나가기 · 무응답 관전자의 판이 끝까지 진행됨. 재입장·호출 한도·다시보기·종료 후 정리 통과.");
}
run().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>{
  host.stop(); ordinary.stop(); fs.rmSync(folder,{recursive:true,force:true});
});
