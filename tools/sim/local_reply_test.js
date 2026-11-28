// 질문을 보낸 뒤 받은 자리별 화면과 실제 대화 기록을 비교한다.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.join(path.resolve(process.argv[2]||'.'),'game/games/noir-trpg/scripts');
globalThis.WebEngine={room(){},Component:class{},define(){}};
for(const f of fs.readdirSync(dir).filter(f=>/^\d\d.*\.js$/.test(f)).sort()){
 let src=fs.readFileSync(path.join(dir,f),'utf8');
 if(f==='10Session.js')src=src.replace(/\}\)\(\);\s*$/,'globalThis.testSpeak=spoken;})();');
 new Function('WebEngine',src)(WebEngine);
}
const C=globalThis.NoirTRPG,S=globalThis.NoirScenarios;
const next=()=>new Promise(resolve=>setImmediate(resolve));
async function run(){
 let seed=44;const rng=()=>((seed=seed*16807%2147483647)/2147483647);
 const names=['서아','이안','유진','하준','시온','수현','도현','나린'];
 const s=C.create(names.map((name,i)=>({id:'p'+i,name,bot:true})),rng);
 S.start(s,rng);s.stage='plan';s.turn=0;s.day=2;
 const [a,b,c,far]=s.players;
 for(const p of s.players){p.hidden=false;p.houseId=null;p.location='chapel';}
 for(const p of [a,b,c])p.location='hall';
 const asks=[];
 const r={state:s,ai:{mode:'on',ask:(prompt,info)=>new Promise(resolve=>asks.push({prompt,info,resolve}))},engine:{time:0},random:rng,seat(){return {on:true};},refresh(){},closePhase(){},after(){}};
 const say=(who,text,opts)=>testSpeak(r,who.id,text,opts);
 const reply=(n,text)=>asks[n].resolve({ok:true,text:JSON.stringify({'말':text})});
 const lines=()=>s.feed.filter(e=>e.kind==='speech');
 const q='두 사람은 간밤에 어디 있었어?';
 say(a,q,{automatic:true,askTo:[b.name,c.name,far.name]});
 assert.equal(asks.length,2);
 const original=lines().at(-1);
 for(const x of asks){
  assert.ok(x.prompt.split('화면:\n')[1].includes(q));
  assert.equal(x.info.purpose,'장소 대화');
 }
 // A second question for the same seat is queued even before its first reply arrives.
 say(a,'이안, 누굴 봤어?',{automatic:true,askTo:[b.name]});
 assert.equal(asks.length,2);
 reply(0,'집에 있었어.');reply(1,'집에 있었어.');await next();
 assert.equal(lines().filter(e=>e.replyTo===original.i).length,2);
 assert.equal(asks.length,3);
 assert.ok(asks[2].prompt.includes('누굴 봤어?'));
 reply(2,'아무도 못 봤어. 서아는?');await next();
 assert.equal(asks.length,3);
 say(a,'이안, 나린 얘기를 들었어?',{askTo:[b.name]});
 b.location='chapel';reply(3,'늦은 답');await next();
 assert.ok(!lines().some(e=>e.text==='늦은 답'));
 b.location='hall';say(a,'두 사람은 어디 있었어?');assert.equal(asks.length,6);
 s.epoch++;reply(4,'지난 차례');reply(5,'지난 차례');await next();
 assert.ok(!lines().some(e=>e.text==='지난 차례'));
 // A person can address another person; their question reaches chat without picking an AI substitute.
 a.bot=false;c.bot=false;say(a,'유진, 어제 뭘 봤어?');assert.equal(asks.length,6);
 say(a,'하준, 어제 뭘 봤어?');assert.equal(asks.length,6);
 // In houses, the question and every answer must stay with the people who heard it.
 a.location=b.location=c.location='home';a.houseId=b.houseId=a.id;c.houseId=c.id;
 say(a,'이안, 누가 왔어?');assert.equal(asks.length,7);
 b.houseId=c.id;reply(6,'다른 집에서 한 답');await next();
 assert.ok(!lines().some(e=>e.text==='다른 집에서 한 답'));
 assert.equal(s.ai.pending,0);
 console.log('통과 · 질문 포함 화면, 두 명의 실제 답, 겹친 질문, 재귀 응답 방지, 사람·거리·집·차례별 수신');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
