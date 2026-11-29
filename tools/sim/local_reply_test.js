// 질문을 보낸 뒤 받은 자리별 화면과 실제 대화 기록을 비교한다.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.join(path.resolve(process.argv[2]||'.'),'game/games/noir-trpg/scripts');
globalThis.WebEngine={room(){},Component:class{},define(){}};
for(const f of fs.readdirSync(dir).filter(f=>/^\d\d.*\.js$/.test(f)).sort()){
 let src=fs.readFileSync(path.join(dir,f),'utf8');
 if(f==='10Session.js')src=src.replace(/\}\)\(\);\s*$/,'globalThis.testSpeak=spoken;globalThis.freeSpeech=queueSpeech;globalThis.small=small;})();');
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
 assert.equal(asks.length,1);
 const original=lines().at(-1);
 assert.ok(asks[0].prompt.includes(q));
 freeSpeech(r,c,'자유 대화');
 freeSpeech(r,far,'자유 대화');
 assert.equal(asks.length,2,'다른 장소는 기다리지 않는다');
 assert.ok(!asks[1].prompt.includes(q),'다른 장소에는 회관 질문이 들리지 않는다');
 reply(1,'');reply(0,'집에 있었어.');await next();
 assert.equal(asks.length,3);
 assert.equal(asks[2].info.purpose,'장소 대화','다른 지목자가 자유 발언보다 먼저');
 assert.ok(asks[2].prompt.split('화면:\n')[1].includes('집에 있었어.'));
 reply(2,'나는 교회에 있었어.');await next();
 assert.equal(lines().filter(e=>e.replyTo===original.i).length,2);
 assert.equal(asks[3].info.purpose,'자유 대화');
 assert.ok(asks[3].prompt.includes('나는 교회에 있었어.'));
 // A human interjects while another seat is composing. Its old draft must never enter chat.
 a.bot=false;say(a,'나도 들었어.',{record:{text:'나도 들었어.'}});
 reply(3,'낡은 질문');await next();
 assert.ok(!lines().some(e=>e.text==='낡은 질문'));
 assert.ok(asks[4].prompt.includes('나도 들었어.'));
 reply(4,'');await next();
 say(a,'이안, 나린 얘기를 들었어?',{askTo:[b.name]});
 b.location='chapel';reply(5,'늦은 답');await next();
 assert.ok(!lines().some(e=>e.text==='늦은 답'));
 b.location='hall';say(a,'두 사람은 어디 있었어?');assert.equal(asks.length,7);
 s.epoch++;reply(6,'지난 차례');await next();
 assert.equal(asks.length,7);assert.ok(!lines().some(e=>e.text==='지난 차례'));
 c.bot=false;say(a,'유진, 어제 뭘 봤어?');say(a,'하준, 어제 뭘 봤어?');assert.equal(asks.length,7);
 a.location=b.location=c.location='home';a.houseId=b.houseId=a.id;c.houseId=c.id;
 say(a,'이안, 누가 왔어?');assert.equal(asks.length,8);
 b.houseId=c.id;reply(7,'다른 집에서 한 답');await next();
 assert.ok(!lines().some(e=>e.text==='다른 집에서 한 답'));
 assert.equal(s.ai.pending,0);
 // Run a real planning phase with unresolved model calls. All seats can choose an action immediately.
 for(const p of s.players){p.bot=true;p.location='hall';p.houseId=null;p.alley=null;}
 r.phase=()=>{};const begin=asks.length;small(r);
 assert.equal(asks.length-begin,8);
 assert.ok(asks.slice(begin).every(x=>x.info.purpose==='참가자 행동'&&!x.prompt.includes('"질문할 사람"')));
 for(const x of asks.slice(begin))x.resolve({ok:true,text:'{"누름":[],"추측":[],"말":"행동에 섞인 옛 발언"}'});
 await next();
 assert.equal(asks.length,begin+9,'여덟 행동을 처리한 뒤 같은 장소는 한 번에 한 명만 말한다');
 assert.ok(!lines().some(e=>e.text==='행동에 섞인 옛 발언'));
 for(let i=0;i<8;i++){reply(begin+8+i,i===0?'여기 있어.':'');await next();}
 assert.equal(s.ai.pending,0);assert.ok(asks[begin+9].prompt.includes('여기 있어.'));
 console.log('통과 · 동시 행동 8명, 장소별 발언, 앞선 발언 수신, 답변 우선, 침묵, 사람 발언·이동·시간 변경');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
