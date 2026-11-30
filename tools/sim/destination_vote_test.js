// Run with node tools/sim/destination_vote_test.js .
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const dir = path.resolve(process.argv[2] || '.', 'game/games/noir-trpg/scripts');
for (const name of ['00World','01Narrative','02Press','04Incidents','05Scenarios','06StoryDirector','07StoryActions','08StoryFlow','09Minds']) require(path.join(dir,name+'.js'));
let UI, game;
const engine = {Component:class {}, define(name, type){if(name==='TRPGUI')UI=type;}, room(spec){game=spec;}};
for (const name of ['03Visuals','20Interface','10Session']) new Function('WebEngine',fs.readFileSync(path.join(dir,name+'.js'),'utf8'))(engine);
const C=globalThis.NoirTRPG;
let seed=21;
const random=()=>(seed=seed*16807%2147483647)/2147483647;
const s=C.create(Array.from({length:8},(_,i)=>({id:'p'+i,name:'주민'+i,bot:false})),random);
globalThis.NoirScenarios.start(s,random);
const [me,other,accused,absent]=s.players;
const room={state:s,random,seat:()=>({on:true}),engine:{time:0},after(){},refresh(){}};
Object.assign(s,{stage:'move',day:2,turn:0,moveChoice:{}});
me.location='hall';
const sent=[];
const ui=Object.create(UI.prototype);
ui.now={status:'play',room:'TEST',view:C.view(s,me.id)};
ui.sound={enabled:false};
ui.render=()=>{};
ui.engine={room:{act:req=>{sent.push(req);return game.act(room,me.id,req);}}};
const click=(action,fields={})=>ui.click({target:{closest:()=>({dataset:{do:action,...fields}})}});

(async()=>{
 const perspective=ui.now.view, screen=globalThis.NoirScreen.read(perspective);
 const photo=view=>ui.moveDeck(view).match(/class="destination-photo"><img src="([^"]+)"/)?.[1];
 const photoPath=key=>'/project/assets/destinations/'+key+'.webp';
 assert.equal(photo(perspective),photoPath('hall'));
 const submit=picks=>globalThis.NoirScreen.press(perspective,screen,{'버튼':'마을 진료소','고른 것':picks});
 assert.ok(submit([]).error);
 assert.ok(submit(['갱도로 이동']).error);
 assert.equal(submit(['진료소로 이동']).req.action.place,'clinic');
 for(const region of screen.buttons.filter(b=>b.do==='move-choice'&&!b.disabled)){
   const block=screen.text.split('■ 창 · ['+region.name+']')[1].split('■ 창 · ')[0].trimEnd();
   const displayed=block.split('\n').at(-1).trim();
   assert.ok(!displayed.includes(' · 확정'));
   const pick=label=>globalThis.NoirScreen.press(perspective,screen,{'버튼':region.name,'고른 것':[label]});
   const destination=region.data['data-place'];
   assert.deepEqual(pick(displayed).req.action,destination?{type:'move',place:destination}:{type:'stay'});
   assert.deepEqual(pick(displayed+' · 확정').req.action,pick(displayed).req.action);
   assert.ok(pick('확정').error);
 }
 // Replay controls and destination clicks share the real UI handler. A late frame cannot erase a preview.
 require(path.join(dir,'19Replay.js'));
 const replay=ui.replay=new globalThis.NoirWatchReplay(ui);
 ui.watchAll={};
 replay.match={id:'test',count:3};replay.index=0;replay.loading=false;
 let received;
 replay.json=()=>new Promise(resolve=>{received=resolve;});
 replay.toggle();
 const incoming=replay.jump(1);
 await click('move-choice',{place:'clinic'});
 received({});
 await incoming;
 assert.equal(replay.playing,false);
 assert.equal(replay.loading,false);
 assert.equal(replay.index,0);
 assert.match(ui.moveDeck(ui.now.view),/data-place="clinic" class="picked" aria-pressed="true"/);
 assert.equal(photo(ui.now.view),photoPath('clinic'));
 const committed={...perspective,myMove:'warehouse',ready:true};
 ui.now.view=committed;
 await click('move-home',{place:'home'});await click('pick-house',{house:other.id});
 assert.match(ui.moveDeck(committed),/관전 중 고른 곳/);
 assert.match(ui.moveDeck(committed),new RegExp('data-house="'+other.id+'" aria-pressed="true"'));
 await click('confirm-move');assert.equal(sent.length,0);
 await click('replay-play');
 assert.equal(replay.playing,true);assert.equal(ui.destination,null);
 assert.match(ui.moveDeck(committed),/data-place="warehouse" class="picked" aria-pressed="true"/);
 assert.equal(photo(committed),photoPath('warehouse'));
 replay.stop();ui.replay=null;ui.watchAll=null;ui.now.view=perspective;
 await click('move-home',{place:'home'});
 assert.match(ui.moveDeck(ui.now.view),/data-do="confirm-move" disabled/);
 await click('pick-house',{house:other.id});
 await click('move-choice',{place:'clinic'});
 assert.equal(sent.length,0);
 const info=v=>ui.moveDeck(v).split('class="destination-description"')[1]?.split('</div>')[0];
 const doctor={...perspective,me:{...perspective.me,role:'doctor'}};
 assert.match(info(doctor),/붕대를 살 수 있습니다/);
 assert.match(info(doctor),/최대 4 회복시킵니다. 다른 장소에서는 최대 3/);
 assert.match(info({...doctor,cfg:{...doctor.cfg,healClinic:2}}),/최대 5 회복/);
 const detective={...doctor,me:{...doctor.me,role:'detective'}};
 assert.match(info(detective),/다른 장소에 있는 사람도 추적/);
 assert.doesNotMatch(info(detective),/치료제 1개로/);
 const samePlace={...doctor,me:{...doctor.me,location:'hall'}};
 for(const [key,place] of Object.entries(C.places).filter(([,p])=>!p.secret)){
   await click(key==='home'?'move-home':'move-choice',{place:key==='hall'?'':key});
   assert.equal(photo(samePlace),photoPath(key));
   if(key==='home')await click('pick-house',{house:other.id});
   const arrival={...samePlace,me:{...samePlace.me,location:key,houseId:key==='home'?other.id:null},locationName:place.name};
   assert.ok(ui.play(arrival).includes('<figure class="scene-image place-scene"><img src="'+photo(samePlace)+'"'));
   assert.ok(ui.play(arrival).includes('<figcaption class="scene-caption">'+place.name+'</figcaption>'));
   const file=fs.readFileSync(path.resolve(dir,'../assets/destinations',key+'.webp'));
   assert.equal(file.toString('ascii',8,12),'WEBP');
   assert.ok(info(samePlace).includes(place.name),key);
   assert.match(info(samePlace),/<p>[^<]+<\/p>/);
 }
 await click('move-choice',{place:'office'});
 const own={...samePlace,myHouse:me.id,locationName:me.name+'의 집',me:{...me,location:'home',houseId:me.id}};
 for(const preview of [false,true]){
   assert.match(ui.placePhoto(own,'home','내 집',preview),/house-interior/);
   assert.doesNotMatch(ui.placePhoto(own,'home','주택가',preview,null),/house-interior/);
 }
 await click('move-home',{place:'home'});await click('pick-house',{house:me.id});
 assert.match(ui.moveDeck(samePlace),/house-interior/);
 const alley={...own,me:{...own.me,alley:'out'}};
 assert.equal(ui.currentPlaceName(alley),'주택가 골목');
 assert.doesNotMatch(ui.placePhoto(alley,'home','주택가 골목'),/house-interior/);
 await click('move-choice',{place:'office'});
 s.scenario.exploded=true;
 assert.equal(C.view(s,me.id).mineBlocked,true);
 s.scenario.continuation.minerRescue={by:me.id,epoch:s.epoch,stage:'rescued'};
 assert.equal(C.view(s,me.id).mineBlocked,false);
 s.scenario.exploded=false;
 delete s.scenario.continuation.minerRescue;
 const nightMine={...samePlace,turn:2,mineBlocked:true,me:{...me,location:'warehouse'}};
 for(const preview of [false,true]){
   const mine=ui.placePhoto(nightMine,'warehouse','갱도 입구',preview);
   assert.match(mine,/night mine-blocked/);
   assert.ok(mine.includes('/project/assets/mine-blocked.jpg'));
   const hideout=ui.placePhoto(nightMine,'hideout','본거지',preview);
   assert.match(hideout,/hideout\.png/);
   assert.doesNotMatch(hideout,/mine-blocked/);
 }
 console.log('이동 선택과 도착 화면의 장소 사진 일치, 밤·갱도 폐쇄·본거지 표시 확인');
 const sheriff={...doctor,me:{...doctor.me,role:'sheriff'}};
 assert.match(info(sheriff),/서랍/);assert.doesNotMatch(info(doctor),/서랍/);
 assert.match(globalThis.NoirScreen.read(sheriff).text,/책상 서랍을 조사/);
 await click('move-choice',{place:'clinic'});
 await click('confirm-move');
 assert.deepEqual(sent.map(r=>r.action),[{type:'move',place:'clinic'}]);
 assert.equal(s.moveChoice[me.id],'clinic');
 console.log('지역과 집 선택 중 제출 0회, 확정한 지역만 게임에 전달');

 s.stage='vote';
 s.trial={id:'trial',by:other.id,target:accused.id,reason:'시험',votes:{}};
 const updates=[];
 room.refresh=()=>updates.push(C.view(s,accused.id).trial.counts);
 const cast=(p,vote)=>game.act(room,p.id,{type:'vote',vote});
 assert.equal(cast(accused,'guilty').ok,false);
 for(const [p,vote] of [[me,'abstain'],[other,'guilty'],[me,'innocent']])assert.equal(cast(p,vote).ok,true);
 assert.deepEqual(updates,[
   {guilty:0,innocent:0,abstain:1},{guilty:1,innocent:0,abstain:1},{guilty:1,innocent:1,abstain:0}
 ]);
 const v=C.view(s,absent.id);
 assert.equal(v.trial.vote,null);
 assert.equal(v.trial.votes,undefined);
 assert.deepEqual(v.trial.counts,updates.at(-1));
 assert.equal((ui.voteOptions(v).match(/class="vote-count"/g)||[]).length,3);
 assert.doesNotMatch(ui.voteOptions(C.view(s,accused.id)),/data-do="vote"/);
 console.log('기권·유죄·표 변경 때 세 집계 갱신, 피고는 집계 열람, 미투표자는 기권 0표');
})().catch(e=>{console.error(e);process.exitCode=1;});
