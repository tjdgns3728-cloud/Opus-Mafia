const assert=require('node:assert/strict');
const E=require('./engine.js');
function rng(seed){return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};}
function getToNight(s){E.say(s,'wait');s.claims=[];E.nominate(s);while(s.phase==='nomination'){if(s.queue[0]===0)E.vote(s,null);else E.botVote(s);}assert.equal(s.phase,'night');}
// 목격은 실제로 방문한 사람과 일치하고, 방문 사유를 답으로 알려주지 않는다.
{
 const s=E.create('citizen',rng(4));getToNight(s);E.night(s,1);
 const night=s.history.find(x=>x.phase==='밤'), seen=s.players[0].private.find(x=>x.kind==='witness');
 assert.deepEqual(seen.visitors,night.visits.filter(v=>v.to===1).map(v=>v.from));
 assert.ok(!s.log.some(x=>x.type==='private'&&/마피아.*방문/.test(x.text)));
}
// 기권만으로 처형하지 않는다.
{
 const s=E.create('citizen',rng(7));getToNight(s);assert.equal(E.alive(s).length,7);
}
// 사람의 화면에는 다른 사람의 비공개 조사 결과가 출력되지 않는다.
{
 const s=E.create('citizen',rng(8));getToNight(s);E.night(s,1);
 const secret=s.players.find(p=>p.role==='detective').private;
 assert.ok(secret.length);assert.ok(!s.log.some(x=>x.type==='private'&&x.text.includes('조사 결과')));
}
// 시민 편으로 조사됐다는 공개 발언을 마피아라는 고발로 세지 않는다.
{
 const s=E.create('citizen',rng(19));
 s.claims=[{day:1,who:0,target:1,kind:'investigation',mafia:false}];
 s.phase='nomination';s.queue=[2];s.votes=[];E.botVote(s);
 assert.equal(s.history[0].votes[0].choice,null);
}
// 여러 직업과 무작위 배치에서 실제 조작 순서로 끝까지 진행할 수 있다.
for(const role of ['citizen','detective','doctor','mafia'])for(let seed=1;seed<=40;seed++){
 const s=E.create(role,rng(seed));let steps=0;
 while(s.phase!=='ended'&&steps++<300){
  if(s.phase==='talk'){if(!s.spoke)E.say(s,'wait');else E.nominate(s);}
  else if(s.phase==='nomination'||s.phase==='verdict'){
   if(s.queue[0]===0)E.vote(s,s.phase==='verdict'?'abstain':null);else E.botVote(s);
  }else if(s.phase==='night'){
   const me=s.players[0];const target=E.alive(s).find(p=>p.id!==0&&(me.role!=='mafia'||p.role!=='mafia'));
   E.night(s,me.alive&&target?target.id:null);
  }else throw Error('unknown phase '+s.phase);
 }
 assert.equal(s.phase,'ended',`${role} seed ${seed} did not finish`);
 assert.ok(['마피아','시민 편'].includes(s.winner));
}
console.log('게임 규칙 확인 통과: 목격 기록, 비공개 조사, 기권, 직업별 160판 진행');

// 브라우저 없이 버튼 이벤트와 화면에 쓰는 문구가 연결되는지 확인한다.
{
 const vm=require('node:vm'),fs=require('node:fs');let click;
 const app={innerHTML:'',addEventListener:(kind,fn)=>{if(kind==='click')click=fn;}};
 const elements={app,topStatus:{textContent:''},wanted:{value:'citizen'},target:{value:'1'},log:{scrollTop:0,scrollHeight:0}};
 const doc={getElementById:id=>elements[id]||null};
 vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'app.js'),'utf8'),{window:{LastVote:E},document:doc});
 const press=act=>click({target:{closest:()=>({dataset:{act}})}});
 assert.match(app.innerHTML,/게임 시작/);press('start');assert.match(app.innerHTML,/내 직업/);
 press('wait');assert.match(app.innerHTML,/고발 투표 시작/);press('nominate');
 assert.match(app.innerHTML,/기권/);press('abstain');assert.match(app.innerHTML,/표 보기/);
 console.log('화면 코드 연결 확인 통과: 시작, 대화, 투표 버튼 (실제 브라우저 화면은 별도 확인 필요)');
}
