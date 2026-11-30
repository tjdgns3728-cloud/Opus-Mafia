const assert=require('node:assert/strict'),path=require('node:path');
const dir=path.resolve(process.argv[2]||'.','game/games/noir-trpg/scripts');
for(const f of ['00World','01Narrative','02Press','04Incidents','05Scenarios','06StoryDirector','07StoryActions','08StoryFlow'])require(path.join(dir,f+'.js'));
global.WebEngine={room(){},Component:class{},define(){}};
for(const f of ['03Visuals','20Interface'])require(path.join(dir,f+'.js'));
const C=NoirTRPG,S=NoirScenarios;
for(const [place,npc] of [['tavern','barkeep'],['chapel','bellringer']]){
 let seed=225;const rng=()=>(seed=seed*16807%2147483647)/2147483647;
 const s=C.create(['이안','수현','도현','유진','서아','시온','하준','나린'].map((name,i)=>({id:'p'+i,name})),rng);
 S.afterGathering(s);s.stage='plan';s.turn=0;s.day=2;s.epoch=8;
 const [visitor,reader,unseen]=s.players,n=s.scenario.continuation.npcs[npc];n.location=place;
 reader.location=place;visitor.location='hall';visitor.used={};reader.used={};visitor.faceCover=true;s.aliases={[visitor.id]:1};
 assert.equal(C.smallAct(s,visitor.id,{type:'move',place},rng),null);
 visitor.faceCover=false;visitor.location='office';
 unseen.location=place;unseen.hidden=true;NoirStory.rememberVisitor(s,unseen);
 assert.equal(n.visits.length,1);
 assert.ok(!JSON.stringify(C.view(s,reader.id)).includes('\"visits\"'));
 assert.ok(S.talk(s,reader,'npc:'+npc+':who'));
 const v=C.view(s,reader.id),scr=NoirScreen.read(v),name=n.name+'에게 누가 다녀갔는지 묻기';
 const pressed=NoirScreen.press(v,scr,{'버튼':'인물·현장','고른 것':[name]}).req;
 assert.equal(pressed?.action?.verb,'askVisitors');
 assert.equal(C.smallAct(s,reader.id,pressed.action,rng),null);
 assert.equal(reader.used.small,true);const k=reader.known.at(-1);
 assert.equal(k.kind,'claim');assert.match(k.text,/2일째 낮 1.*얼굴을 가린 사람 1/);
 assert.ok(!k.text.includes(visitor.name)&&!k.text.includes(unseen.name));
 console.log('통과 · '+n.name+' 목격담에는 당시 보였던 이름과 턴만 나옴. 묻는 데 작은 행동 1회');
}
