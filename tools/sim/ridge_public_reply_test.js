// 공개 질문은 다른 장소의 지목된 자리도 듣고, 같은 공개 채널로 대답한다.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'../../game/games/ridge-witness/scripts');
let room; globalThis.WebEngine={room(x){room=x;},Component:class{},define(){}};
for(const f of fs.readdirSync(dir).filter(f=>/^\d\d.*\.js$/.test(f)).sort())
 new Function('WebEngine',fs.readFileSync(path.join(dir,f),'utf8'))(WebEngine);
const C=globalThis.NoirTRPG;let seed=44;const rng=()=>((seed=seed*16807%2147483647)/2147483647);
const s=C.create(['서아','이안','유진','하준','시온','수현','도현','나린'].map((name,i)=>({id:'p'+i,name,bot:true})),rng);
s.stage='plan';s.turn=0;s.day=2;
const [a,b,c]=s.players;a.bot=false;
for(const p of s.players){p.hidden=false;p.houseId=null;p.location='chapel';}
a.location='hall';b.location='clinic';c.location='tavern';
const asks=[];
const r={state:s,ai:{mode:'on',ask:(prompt,info)=>new Promise(resolve=>asks.push({prompt,info,resolve}))},engine:{time:0},random:rng,seat(){return {on:true};},refresh(){},closePhase(){},after(){}};
const text='이안, 진료소에서 누구 봤어?';
assert.equal(room.act(r,a.id,{type:'say',channel:'public',text}).ok,true);
assert.equal(asks.length,1);assert(asks[0].prompt.includes(text));
assert(asks[0].prompt.includes('이 답은 살아 있는 모두에게 보인다'));
asks[0].resolve({ok:true,text:JSON.stringify({'말':'아무도 못 봤어.'})});
setImmediate(()=>{
 const q=s.feed.find(e=>e.text===text),reply=s.feed.find(e=>e.text==='아무도 못 봤어.');
 assert(reply);assert.equal(reply.channel,'public');assert.equal(reply.replyTo,q.i);
 assert(C.view(s,c.id).feed.some(e=>e.text==='아무도 못 봤어.'));
 console.log('통과: 다른 장소의 지목된 자리에서 공개 질문을 보고 공개 답변');
});
