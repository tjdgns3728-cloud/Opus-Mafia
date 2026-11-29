// node tools/sim/watch_replay_test.js [repository]
const assert = require("node:assert/strict");
const fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const {gunzipSync} = require("node:zlib");
const root = path.resolve(process.argv[2] || ".");
const web = path.join(root, "game/webengine");
const {createHost, loadEngine} = require(path.join(web, "server/room_host"));
const folder = fs.mkdtempSync(path.join(os.tmpdir(), "noir-watch-replay-"));
const rules = {
  min:1, max:2, replay:{ignoreFields:["elapsed"]}, bot:{name:() => "테라", decide:() => null},
  start(r) { r.state = {text:"첫날", time:"1일째 낮", elapsed:1}; },
  watch(r) { return {order:[{id:"one",name:"테라"}], views:{one:{...r.state}}}; },
  view(r) { return r.state; }
};
const host = createHost({WebEngine:loadEngine(path.join(web,"runtime")), rules, opts:{replayRoot:folder}});
async function run() {
  require(path.join(root,"game/games/noir-trpg/scripts/19Replay.js"));
  const menu = new globalThis.NoirWatchReplay({});
  const table = menu.table({id:"board",order:[{id:"s1",name:"도현"}],
    table:{rows:[{id:"s1",scene:15,speech:"누구 외투인지도 봤어?"}]}});
  const link = new URL(table.match(/href="([^"]+)"/)[1].replaceAll("&amp;","&"), "http://localhost/play");
  assert.equal(link.searchParams.get("frame"), "15");
  assert.equal(link.searchParams.get("seat"), "s1");
  assert.equal(link.searchParams.has("scene"), false); // Reserved for a game engine scene name.
  for (const watch of [false,true]) {
    const {room,key} = await host.handle({op:"create",name:"관객",watch});
    const send = op => host.handle({op, room, key});
    if (watch) assert.ok((await send("bot_add")).ok);
    assert.ok((await send("start")).ok);
    const api = host.rooms.get(room).api;
    await new Promise(setImmediate);
    assert.equal(fs.readdirSync(folder).length, watch ? 1 : 0);
    if (watch) {
      const dir=path.join(folder,fs.readdirSync(folder)[0]);
      assert.deepEqual(fs.readdirSync(dir),["0.json.gz"]);
      api.state.elapsed++; api.refresh(); await new Promise(setImmediate);
      assert.deepEqual(fs.readdirSync(dir),["0.json.gz"]);
      api.state.text="증언"; api.state.time="1일째 밤"; api.refresh(); await new Promise(setImmediate);
      assert.ok(!fs.existsSync(path.join(dir,"manifest.json")));
    }
    api.end({text:"시민 승리"}); await new Promise(setImmediate);
    if (watch) {
      const dir=path.join(folder,fs.readdirSync(folder)[0]);
      const manifest=JSON.parse(fs.readFileSync(path.join(dir,"manifest.json")));
      const frame=i=>JSON.parse(gunzipSync(fs.readFileSync(path.join(dir,i+".json.gz"))));
      assert.equal(manifest.count,3);
      assert.deepEqual(manifest.chapters,[{label:"1일째 낮",index:0},{label:"1일째 밤",index:1}]);
      assert.equal(frame(0).view.views.one.text,"첫날");
      assert.equal(frame(1).view.views.one.text,"증언");
      assert.equal(frame(2).status,"over");
    }
  }
  console.log("사람 방 제외, 관전 시작과 종료, 중복 장면 제외, 종료 후 목록 공개 통과");
}
run().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{
  host.stop(); fs.rmSync(folder,{recursive:true,force:true});
});
