// 사용: node mine_note_test.js <저장소 경로>
const fs=require('fs'),path=require('path');const dir=path.join(path.resolve(process.argv[2]||'.'),'game','games','noir-trpg','scripts');
for(const f of ['00World','01Narrative','02Press','04Incidents','05Scenarios','06StoryDirector','07StoryActions','08StoryFlow','09Minds'])require(path.join(dir,f+'.js'));
globalThis.WebEngine={room(){},Component:class{},define(){}};for(const f of ['03Visuals','20Interface'])new Function('WebEngine',fs.readFileSync(path.join(dir,f+'.js'),'utf8'))(globalThis.WebEngine);
const C=globalThis.NoirTRPG,S=globalThis.NoirScenarios,NS=globalThis.NoirScreen;
const ok=(c,m)=>{console.log((c?'통과 ':'실패 ')+m);if(!c)process.exitCode=1;};
let x=71;const rng=()=>{x=(x*16807)%2147483647;return x/2147483647;};
const s=C.create(['가람','나래','다온','라희','마루','바다','사랑','아라'].map((n,i)=>({id:'p'+i,name:n,bot:true})),rng);S.start(s,rng);S.afterGathering?.(s);
s.day=2;s.turn=0;s.stage='plan';for(const o of s.players){o.location='hall';o.used={big:false,small:false};}
const t=s.players.find(o=>o.team==='town'),m=s.players.find(o=>o.team==='mafia');
{
 const v=C.view(s,t.id), screen=NS.read(v);
 const picker=screen.text.split('■ 창 · [이동하기')[1]?.split('■ 창')[0]||'';
 ok(picker.includes('갱도 입구')&&!picker.includes('영입')&&!picker.includes('화약고'),'이동 목록에서 장소 이름만으로 갱도를 구별');
 ok(NS.rulebook(v).includes('갱도가 닫히면 품삯이 끊긴 주민은 마피아에 영입되기 쉽습니다.'),'갱도 규칙은 자세한 규칙에서 열람');
}
{
 s.stage='move';const v=C.view(s,m.id),screen=NS.read(v);
 ok(screen.buttons.some(b=>b.name==='갱도 입구'),'낮 이동에서도 갱도 이름만 표시');
 ok(!screen.text.split('■ 행동')[1].includes('영입되기 쉽습니다'),'이동 화면에는 영입 안내가 없음');
 const r=NS.press(v,screen,{'버튼':'갱도 입구','고른 것':['갱도로 이동']});ok(r.req?.action.place==='warehouse','AI가 고른 갱도를 게임에 전달');
}
{const act=fs.readFileSync(path.join(dir,'07StoryActions.js'),'utf8');ok(/miner:\(s,x\)=>x\.mineClosed\?/.test(act)&&/barkeep:\(s,x\)=>x\.mineClosed\?/.test(act),'설명이 규칙과 맞음: 갱도가 닫히면 광부·술집 주인이 흔들림(끌어들이기 쉬움)');}
