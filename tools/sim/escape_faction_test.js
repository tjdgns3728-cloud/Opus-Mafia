// 같은 시민 자리에서 처음 보이는 설명, 직접 연 규칙, 실제 목격 범위를 확인한다.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const dir = path.join(path.resolve(process.argv[2] || '.'), 'game/games/noir-trpg/scripts');
let UI;
globalThis.WebEngine = {
  room() {}, Component: class {},
  define(name, constructor) { if (name === 'TRPGUI') UI = constructor; }
};
for (const f of fs.readdirSync(dir).filter(f => /^\d\d.*\.js$/.test(f) && !f.startsWith('10')).sort()) {
  new Function('WebEngine', fs.readFileSync(path.join(dir, f), 'utf8'))(WebEngine);
}
const C = globalThis.NoirTRPG, S = globalThis.NoirScenarios, screen = globalThis.NoirScreen;
let seed = 11;
const rng = () => ((seed = seed * 16807 % 2147483647) / 2147483647);
const names = ['도현','서아','시온','나린','이안','수현','하준','유진'];
function battle({citizens=0,npcs=0,win=true,tie=false,die=0.83,atHome=false}={}){
 const s=C.create(names.map((name,i)=>({id:'p'+i,name,bot:false})),rng);
 S.start(s,rng);s.stage='plan';s.day=2;s.turn=0;
 const attacker=s.players.find(p=>p.role==='mafioso'),town=s.players.filter(p=>p.team==='town'),victim=town[0];
 assert.equal(attacker.stats.agility,7);
 const site=atHome?'home':'hall';
 for(const p of s.players){p.location='clinic';p.alley=null;p.houseId=null;}
 attacker.location=victim.location=site;attacker.houseId=victim.id;victim.houseId=victim.id;
 victim.defense='block';victim.stats.fight=win?1:10;attacker.stats.fight=tie?victim.stats.fight:win?10:1;
 const resident=s.scenario.continuation.npcs;
 for(const n of Object.values(resident))n.location='clinic';
 const friendly=resident.doyle;friendly.location=site;friendly.cowed=true;
 for(const n of Object.values(resident).filter(n=>n!==friendly).slice(0,npcs))n.location=site;
 for(const p of town.slice(1,1+citizens)){p.location=site;p.houseId=atHome?p.id:null;}
 s.players.find(p=>p.role==='godfather').location=site;
 const attack={type:'attack',weapon:'fist',target:victim.id,flee:'chapel'};
 s.plans={[attacker.id]:attack};
 C.resolveBig(s,()=>die);
 const check=s.feed.find(e=>e.roll?.label==='도주');
 return {s,attacker,victim,attack,check};
}
assert.equal(battle().attacker.location,'chapel','상대만 있으면 승리 뒤 떠남');
assert.equal(battle({win:false}).attacker.location,'hall','패배하면 남음');
assert.equal(battle({tie:true}).attacker.location,'hall','무승부면 남음');
assert.equal(battle({citizens:2,atHome:true}).check,undefined,'다른 주택은 도주 현장이 아님');
const alone=battle({npcs:1});assert.equal(alone.check.roll.env,-2);assert.equal(alone.attacker.location,'chapel');
const group=battle({citizens:1,npcs:2});assert.equal(group.check.roll.env,-6);assert.equal(group.attacker.location,'chapel');
const low=battle({citizens:1,npcs:2,die:0.05});assert.equal(low.attacker.location,'hall');assert.equal(low.check.roll.success,false);
const watched=battle({citizens:2});assert.equal(watched.check.roll.env,-4);assert.equal(watched.attacker.location,'chapel','목격한 시민 둘이 있어도 은신 성공 시 도주');
const caught=battle({citizens:2,die:0.05});assert.equal(caught.attacker.location,'hall');assert.equal(caught.attacker.jailEpoch,caught.s.epoch+1);
const {s,attacker,victim}=group;
attacker.location=victim.location='hall';
const render=p=>{
 const v=C.view(s,p.id),ui=Object.create(UI.prototype);ui.now={view:v};return {v,card:ui.npcCards(v)};
};
const m=render(attacker),t=render(victim);
assert.equal(m.v.story.npcs.find(n=>n.id==='doyle').mafiaAlly,true);
assert.ok(t.v.story.cast.every(n=>!Object.hasOwn(n,'mafiaAlly')));
assert.ok(t.v.story.npcs.every(n=>!Object.hasOwn(n,'mafiaAlly')));
assert.match(m.card,/mafia-npc[^>]*>도일/);assert.doesNotMatch(t.card,/mafia-npc/);
const selfText=screen.read(t.v).text.split('■ 내 인물')[1].split('■')[0];
assert.match(selfText,/시민/);assert.doesNotMatch(selfText,/시민 편/);
for(const v of [m.v,t.v]){
 const ui=Object.create(UI.prototype);
 Object.assign(ui,{now:{view:v},tab:'self',typing:new Map(),sound:{enabled:false}});
 const page=ui.play(v),card=page.split('<aside class="self">')[1].split('<nav>')[0];
 const left=page.split('<aside class="people">')[1].split('</aside>')[0];
 assert.match(card,/^<div class="self-card">/,'진영색이 이름과 직업을 감싸는 칸까지 번짐');
 assert.doesNotMatch(card,/self-status-toggle|roster-toggle/);
 assert.doesNotMatch(card,/<strong>(체력|상태)<\/strong>|직접 본 전투/);
 assert.ok(left.includes('<strong>체력</strong> '+v.me.hp+' / '));
 assert.ok(left.includes('<strong>상태</strong>'));
 const wounded={...v.me,marks:[{kind:'gunshot'}]};
 const written=ui.playerStatus(wounded,wounded);
 assert.match(written,/총상/);assert.doesNotMatch(written,/\[object Object\]/);
 assert.doesNotMatch(card,/class="healthbar|role="meter"/);
}
console.log('PASS · 대행자 은신 7, 승패와 무승부, 목격 인원·NPC 소속·집 구분에 따른 도주, 시민과 마피아에게 각각 보이는 NPC');
