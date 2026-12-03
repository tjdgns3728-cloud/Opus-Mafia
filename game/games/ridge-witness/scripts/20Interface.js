(function(){'use strict';if(typeof WebEngine==='undefined')return;const C=globalThis.NoirTRPG,OBJ=w=>/* 2026-11-25: 버튼 이름 뒤 을/를 */C.pp(String(w),'을','를').slice(String(w).length),E=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const QUIET=(left,n)=>/* 제안 C1a */left>0?'조용하면 '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' 뒤 재판 대화 끝(1분 뒤, 마지막 말 뒤 '+n+'초)':'조용하면 곧 재판 대화 끝';
const stage={hazard:'긴급 대응 · 15초 안에 고르기',gathering:'회관 대화 · 처음 1분',opening:'도입 이야기',small:'작은 행동 · 준비',move:'이동 · 장소 고르기',plan:'행동 선택 · 공통 1분',clash:'행동 상황',settle:'결과 이야기 준비',react:'대결 · 대응',mafiaTalk:'밤 · 마피아 회의 30초',repick:'다시 고르기 · 20초',result:'행동의 결과',trial:'재판 대화 · 3분 · 1분 뒤 25초 조용하면 끝',vote:'최종 변론·표결 · 2분 · 첫 30초 뒤 모두 표를 내면 끝',verdict:'판결 · 잠시 멈춤',consent:'재판 개정 동의',summons:'재판 소집',decision:'집계 결과',end:'이야기의 끝'};
/* 이야기 속 색깔 낱말을 누르면 뜨는 짧은 설명. 모두가 아는 사실만 적는다(숨은 정체·진상은 적지 않는다) */
const GLOSSARY={
 '해먼드':'시장 클라이드 해먼드. 리스가 죽은 뒤 모두 앞에서 따지고 표로 정하자고 했습니다.',
 '시장':'블랙 리지의 시장 해먼드입니다. 회관 재판을 이끕니다.',
 '도일':'노조 대표입니다. 마피아 편으로 넘어간 도일은 대부의 지시로 다음 낮의 첫 방문자가 자신을 영입하려 했다고 거짓말할 수 있습니다.',
 '리스':'숨진 보안관 월트 리스. 첫날 전날 밤 얼굴을 가린 자들에게 맞서다 숨졌습니다.',
 '간호사':'진료소를 지키는 간호사입니다. 다친 사람을 돌봅니다.',
 '광부':'갱도에서 일하는 사람들입니다. 갱도가 닫히면 품삯이 끊깁니다.',
 '술집 주인':'광부 술집의 주인입니다. 이름을 부르면 대답합니다.',
 '폭약':'다이너마이트. 갱도 입구의 화약고에 보관하는 폭약입니다. 터지면 그 자리의 사람은 모두 죽습니다.',
 '도화선':'폭약에 불을 붙이는 줄입니다. 끊으면 폭약이 터지지 않습니다.',
 '권총':'총입니다. 쏘려면 탄약이 있어야 합니다.',
 '탄약':'권총에 넣는 총알입니다.',
 '붕대':'피를 멈추는 데 씁니다. 진료소에서 살 수 있습니다.',
 '기름종이':'기름을 먹여 물이 스미지 않는 종이입니다. 폭약이나 총을 쌀 때 씁니다.',
 '수첩':'숨진 리스가 쓰던 수첩입니다.',
 '엇매듭':'공병대가 폭약을 나를 때 쓰던 매듭입니다.',
 '노조 장부':'도일이 쓰는 노조 장부입니다.',
 '외상 장부':'술집의 외상 기록입니다.',
 '협박장':'누군가를 겁주려고 보낸 쪽지입니다.',
 '젊은 광부':'갱도에서 일하는 젊은 광부입니다. 갱도가 닫히면 일이 끊깁니다.',
 '아이':'주택가 골목에서 노는 아이입니다.',
 '종지기':'교회 종을 치고 묘지를 돌보는 노인입니다. 이름을 부르면 대답합니다.',
 '하숙집 주인':'주택가에서 하숙을 치는 주인입니다. 이름을 부르면 대답합니다.',
 '검은 복면':'얼굴을 천으로 가린 낯선 사내입니다. 마을 사람이 아닙니다. 밤에만 나타납니다.',
 '회색 복면':'얼굴을 천으로 가린 낯선 사내입니다. 마을 사람이 아닙니다. 밤에만 나타납니다.',
 '붉은 두건':'얼굴을 붉은 천으로 가린 낯선 사내입니다. 마을 사람이 아닙니다. 밤에만 나타납니다.',
 '갈색 복면':'얼굴을 천으로 가린 낯선 사내입니다. 마을 사람이 아닙니다. 밤에만 나타납니다.'
};
/* NPC 초상(빛바랜 사진풍, tools/portraits/make_portraits.js로 만든다) */const PORTRAIT={'해먼드':'hammond','시장':'hammond','도일':'doyle','젊은 광부':'miner','간호사':'nurse','술집 주인':'barkeep','아이':'child','리스':'reese','종지기':'bellringer','하숙집 주인':'landlady','검은 복면':'masked','회색 복면':'masked','붉은 두건':'masked','갈색 복면':'masked'},portraitSrc=n=>PORTRAIT[n]?'/project/assets/portraits/'+PORTRAIT[n]+'.svg':'';
const KIND_NAME={npc:'인물',item:'물건',clue:'단서'},KIND_TEXT={npc:'마을 사람입니다.',item:'물건입니다.',clue:'단서나 기록입니다.'};
/* 2026-11-24 다시 설계 2단계: 소지품마다 쓰임(AI 소감에서 붕대·치료제가 헷갈림 7자리) */const ITEM_DESC={fist:'',club:'피해 2~3',knife:'피해 3~5 맞으면 출혈',pistol:'피해 9~10 맞으면 출혈'/* 2026-11-25 사용자: 무기 설명은 피해와 출혈만 */,bandage:'지혈(피를 멎게 함)에 씀. 진료소에서나 의사가 지혈하면 체력 +2',medicine:'의사가 치료에 씀(체력을 돌림, 진료소에서 +1). 의사가 아니면 쓸 수 없고 건넬 수만 있음',ammo:'권총 한 발',camera:'큰 행동으로 사진 찍기',notebook:'리스가 남긴 기록',vest:'맞으면 피해 -2',morphine:'의사의 살리기 성공률 +30%',lockpick:'낮에 집을 비운 사람의 빈집을 살필 수 있음',flashlight:'어두운 곳(갱도 입구·노조 사무실)의 시야 불이익이 없어짐. 그곳에서 숨을 때는 -2',shovel:'흙에 묻힌 곳(종탑 아래)을 살필 때 관찰 판정 +3',dynamite:'자기 집·본거지를 뺀 어느 장소(남의 집 안 포함)에나 설치할 수 있고, 장소는 다음 날 낮이 끝날 때·남의 집은 다음 때가 끝날 때 터져 그곳의 사람이 모두 죽음'};
/* 2026-11-24 다시 설계 2단계(사용자 "2단계도 만들어 주세요"): 비슷한 행동은 묶음 버튼 하나로. NPC·현장 일은 관련 있는 셋까지(제안값) */
const GROUP_NAME={'group:look':'살펴보기','group:conceal':'감추기','group:person':'사람에게 하는 일','group:scene':'인물·현장'},GROUP_TIP={'group:look':'주변 보기·현장 수색·사람 조사처럼 무언가를 알아내는 작은 행동입니다. 조사 결과는 내 단서에서 봅니다.','group:conceal':'엄폐물 뒤에 몸을 숨기거나, 얼굴을 가리거나 다른 사람처럼 꾸미거나, 내 흔적을 감춥니다.','group:person':'같은 곳의 사람에게 하는 일입니다. 작은 행동은 지혈·붙잡아 고발하기, 큰 행동은 추적·곁에서 지키기·건네기·치료·구금·살리기.','group:scene':'NPC와 이 장소에서 벌어진 일에 하는 행동입니다. 같은 행동은 한 번만 보이고, 고른 뒤 대상을 고릅니다.'}/* 2026-11-25 사용자 "끌어드리기는 하나의 행동만 보여야죠": 셋까지(SCENE_MAX) 자르기를 없앰 — 같은 행동을 한 종류로 묶어 숨는 행동이 없게 */;
function groupOf(a){if(a.type==='scene'){if(a.verb==='attackNpc')return 'attack';if(['inspectArtifact','searchHouse'].includes(a.verb)||String(a.sceneKey||'').startsWith('search:'))return 'group:look';if(['erase','hideMark'].includes(a.sceneKey))return 'group:conceal';return 'group:scene';}if(['observe','evidence','investigate','traceGunshot'].includes(a.type))return 'group:look';if(['disguise','cover','uncover','hide','unhide'].includes(a.type))return 'group:conceal';if(['track','guardPlayer','give','jail','heal','revive','recruit','persuade','bandage','seize'].includes(a.type))return 'group:person';return a.type;}
/* 인물·현장에서 먼저 보일 것: 내 편의 목표에 이어진 일 > 단서·물건 > 다른 편 목표의 일 > NPC 돌보기·묻기 > 그 밖의 사건 */const MAFIA_GOAL=['threaten','recruitNpc','orderDoyle','arm','bury','cart','threatNpc','pressureNpc','silenceChild','forge','forgeExtra','postExtra','burnArtifact'],TOWN_GOAL=['disarm','secure','protect','disclose','persuadeDoyle','giveNotebook','guardNpc'];function sceneRank(a,team){const k=a.verb||a.sceneKey||'',mine=team==='mafia'?MAFIA_GOAL:TOWN_GOAL,i=mine.indexOf(k);if(i>=0)return i;if(['takeArtifact','reesePapers','take','giveArtifact','takeShovel'].includes(k)||String(a.sceneKey||'').startsWith('search:'))return 100;if(MAFIA_GOAL.includes(k)||TOWN_GOAL.includes(k))return 200;if(['askNpc','healNpc','escortNpc','bandageNpc'].includes(k))return 300;return 400;}
/* 2026-11-25 사용자: "끌어드리기는 하나의 행동만 보여야죠", "협박하기 클릭하고 거기서 어떤 대상으로 협박할건지 선택하게 해야죠" — 대상(NPC·사람·물건·집)만 다른 장면 행동은 한 종류로 보이고, 고른 뒤 대상 칸에서 고른다. [종류 이름, 대상 이름이 없는 공통 설명, {칸: 칸 물음}] */
const SCENE_KINDS={askNpc:['묻기','이 자리의 NPC에게 아는 것을 묻습니다.',{}],recruitNpc:['끌어들이기','이 자리의 NPC를 마피아 편으로 끌어들입니다(판정).',{}],threatNpc:['협박하기','이 자리의 NPC를 협박합니다.',{}],bandageNpc:['지혈하기','피 흘리는 NPC의 피를 멎게 합니다.',{}],healNpc:['치료하기','다친 NPC를 치료제로 치료합니다.',{}],guardNpc:['곁에서 지키기','NPC 곁을 따라다니며 지킵니다.',{}],escortNpc:['진료소로 부축하기','다친 NPC를 진료소로 데려갑니다.',{}],giveArtifact:['건네기','가진 물건을 다른 사람에게 건넵니다.',{artifact:'무엇을 건넵니까?',target:'누구에게 건넵니까?'}],giveNotebook:['리스의 수첩 건네기','리스의 수첩을 다른 사람에게 건넵니다.',{target:'누구에게 건넵니까?'}],takeArtifact:['챙기기','이 자리에 남겨진 물건을 챙깁니다.',{artifact:'무엇을 챙깁니까?'}],burnArtifact:['태우기','보관한 종이를 태웁니다.',{artifact:'무엇을 태웁니까?'}],postExtra:['호외 붙이기','작성한 호외를 회관 벽에 붙입니다.',{artifact:'무엇을 붙입니까?'}],forgeExtra:['호외 쓰기','한 사람을 지목하는 호외를 씁니다.',{target:'누구를 지목합니까?'}],searchHouse:['집 살피기','집 안에 남은 물건을 살핍니다.',{}],pickHouse:['빈집 자물쇠 따기','빈집의 자물쇠를 땁니다(은신 판정).',{}],buyItem:['사기','상인에게 물건을 삽니다.',{item:'무엇을 삽니까?'}],introduceMerchant:['상인에게 소개하기','상인이 믿는 당신이 다른 사람을 상인에게 소개합니다.',{target:'누구를 소개합니까?'}],takeWill:['유언 집어들기','죽은 사람이 남긴 유언을 집어 듭니다.',{target:'누구의 유언입니까?'}]},SCENE_PICK_KEYS=['npc','target','artifact','house','item'],PICK_KEYS=['target','place','weapon','request','item','trace','mode','npc','artifact','house'];
function sceneVerb(a){return a.verb||String(a.sceneKey||'').split(':')[0];}
function sceneKind(a){const k=a&&a.type==='scene'?sceneVerb(a):'';return k&&SCENE_KINDS[k]?k:null;}
function sceneAsk(sk,key){return SCENE_KINDS[sk]?.[2]?.[key]||(key==='house'?'어느 집입니까?':key==='npc'||key==='target'?'누구에게 합니까?':'무엇을 합니까?');}
/* 한 가지뿐이어도 창을 여는 행동(2026-11-24: AI 화면 글과 함께 씀) */const PICK_TYPES=['move','attack','track','give','bandage','heal','revive','disguise','jail','recruit','persuade','investigate','buy','hide','evidence','observe','photograph','tamper'];
function logPeriod(time, fallbackPart=1){
 const match=/^(\d+)\s*일(?:째)?\s*(낮|밤)(?:\s*(\d+))?(?=\s|$|·)/u.exec(String(time||'').trim());
 if(!match)return null;
 const day=Number(match[1]),night=match[2]==='밤',part=Number(match[3])||fallbackPart;
 return {day,night,part,label:day+'일 '+match[2]+' '+part};
}
function logTimeline(v){
 const current=logPeriod(v.time,v.turn===1?2:1)||logPeriod((v.day||1)+'일 '+(v.turn===2?'밤':'낮'),v.turn===1?2:1);
 const periods=new Map();
 const add=p=>periods.set(p.label,p);
 for(let day=1;day<=current.day;day++){
  add(logPeriod(day+'일 낮'));
  if(/(?:낮|밤)\s*\d+/.test(v.time||'') && (day<current.day || current.night || current.part===2))add(logPeriod(day+'일 낮 2'));
  if(day<current.day || current.night)add(logPeriod(day+'일 밤'));
 }
 for(const e of v.feed){const p=logPeriod(e.time);if(p)add(p);}
 add(current);
 const sorted=[...periods.values()].sort((a,b)=>a.day-b.day||Number(a.night)-Number(b.night)||a.part-b.part);
 return {current,sorted};
}

class UI extends WebEngine.Component{
 /* 색깔 낱말 설명 칸 */
 showTerm(b){this.hideTerm();const word=b.dataset.term,kind=b.dataset.kind,tip=document.createElement('div');tip.className='term-tip term-tip-'+kind;tip.setAttribute('role','dialog');tip.setAttribute('aria-label',word+' 설명');const photo=kind==='npc'&&portraitSrc(word);if(photo)tip.classList.add('with-photo');tip.innerHTML=`${photo?`<img class="tip-photo" src="${photo}" alt="${E(word)}의 사진">`:''}<div class="tip-text"><b>${E(word)}</b><small>${E(KIND_NAME[kind]||'')}</small><p>${E(GLOSSARY[word]||KIND_TEXT[kind]||'')}</p></div>`;document.body.appendChild(tip);const r=b.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;tip.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';tip.style.top=(r.bottom+6+h>innerHeight-8?Math.max(8,r.top-6-h):r.bottom+6)+'px';this.termTip=tip;this.termKey=e=>{if(e.key==='Escape')this.hideTerm();};document.addEventListener('keydown',this.termKey);}
 hideTerm(){this.termTip?.remove();this.termTip=null;if(this.termKey)document.removeEventListener('keydown',this.termKey);this.termKey=null;}
 start(){if(typeof document==='undefined')return;const link=document.createElement('link');link.rel='stylesheet';link.href='/project/assets/trpg.css';document.head.appendChild(link);this.root=document.createElement('main');this.root.id='noir';document.body.appendChild(this.root);this.sound=new globalThis.NoirSound();this.name=localStorage.getItem('trpg:name')||'';this.selected=null;this.tab='self';this.draft='';this.chatMode='say';this.overlay=null;this.feedTab='story';this.typing=new Map();this.typingSound=true;this.writer=setInterval(()=>this.advanceText(),30);this.root.addEventListener('click',e=>this.click(e));/* 2026-11-25 이야기 칸: 끝을 따라갈지는 사람이 직접 굴렸을 때만 바꾼다(늦게 읽히는 trpg.css·칸 크기 변화로 위치가 바뀌어도 끝을 따라감) */this.storyStick=true;this.chatStick=true;{const touch=e=>{if(e.target?.closest?.('#story-scroll'))this.storyUserAt=performance.now();};for(const ty of ['wheel','touchmove','keydown'])this.root.addEventListener(ty,touch,{passive:true});this.root.addEventListener('pointerdown',e=>{if(e.target?.closest?.('#story-scroll')){this.storyHeld=true;this.storyUserAt=performance.now();}},{passive:true});const release=()=>{if(this.storyHeld){this.storyHeld=false;this.storyUserAt=performance.now();}};this.root.addEventListener('pointerup',release,{passive:true});this.root.addEventListener('pointercancel',release,{passive:true});{/* 2026-11-25 대화 칸도 같은 방식 */const ctouch=e=>{if(e.target?.closest?.('#chat-scroll'))this.chatUserAt=performance.now();};for(const ty of ['wheel','touchmove','keydown'])this.root.addEventListener(ty,ctouch,{passive:true});this.root.addEventListener('pointerdown',e=>{if(e.target?.closest?.('#chat-scroll')){this.chatHeld=true;this.chatUserAt=performance.now();}},{passive:true});const crel=()=>{if(this.chatHeld){this.chatHeld=false;this.chatUserAt=performance.now();}};this.root.addEventListener('pointerup',crel,{passive:true});this.root.addEventListener('pointercancel',crel,{passive:true});}this.root.addEventListener('scroll',e=>{if(e.target?.id==='story-scroll')this.storyScrolled(e.target);else if(e.target?.id==='chat-scroll')this.chatScrolled(e.target);},true);}/* 누르는 사이에 화면이 새로 그려져 버튼이 바뀌어도 같은 버튼이면 누른 것으로 친다 */const sig=b=>b.getAttributeNames().filter(n=>n.startsWith('data-')).map(n=>n+'='+b.getAttribute(n)).join('|')+'|'+b.textContent.trim();this.root.addEventListener('pointerdown',e=>{const b=e.target.closest?.('[data-do]');this.pressed=b?{el:b,sig:sig(b)}:null;},{passive:true});this.root.addEventListener('pointerup',e=>{const p=this.pressed;this.pressed=null;if(!p||p.el.isConnected)return;const b=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('[data-do]');if(b&&!b.disabled&&sig(b)===p.sig){this.replayedAt=performance.now();this.click({target:b});}});this.root.addEventListener('input',e=>{if(e.target.id==='draft')this.draftInput(e.target.value);if(e.target.id==='will')this.will=e.target.value;if(e.target.id==='press-headline'||e.target.id==='press-article'){this.pressDraft??={};this.pressDraft[e.target.id]=e.target.value;this.lastDraftInput=performance.now();}if(e.target.id==='reason'){this.trialReason=e.target.value;this.lastDraftInput=performance.now();}});this.root.addEventListener('change',e=>{if(this.replay){if(e.target.id==='replay-seek')this.replay.select(Number(e.target.value)-1);if(e.target.id==='replay-day')this.replay.select(Number(e.target.value));return;}if(e.target.id==='mode'){this.chatMode=e.target.value;this.render();}if(['guess-role','guess-team'].includes(e.target.id))this.guess();if(e.target.id==='accused')this.trialTarget=e.target.value;if(e.target.id==='press-photo'){this.pressDraft.photo=e.target.value;this.root.querySelector('[data-photo-preview]').innerHTML=this.photoView(this.now.view.me.photos.find(p=>p.id===e.target.value));}if(e.target.id.startsWith('offer-')){this.offerFacts??={};this.offerFacts[e.target.id.slice(6)]=e.target.value;}if(e.target.dataset.caseFact){this.trialFacts??=new Set();if(e.target.checked)this.trialFacts.add(e.target.dataset.caseFact);else this.trialFacts.delete(e.target.dataset.caseFact);}if(e.target.dataset.pickField&&this.actionPicker){/* 2026-11-25: 다시 그려도 창의 스크롤 자리를 지키고, 종류를 바꾸면 그 아래 첫 칸이 아래 버튼 줄에 가리지 않게 */const fk=e.target.dataset.pickField,top=this.root.querySelector('.action-picker>div')?.scrollTop;this.actionPicker[fk]=e.target.value;this.render();const dlg=this.root.querySelector('.action-picker>div');if(dlg&&top!=null){dlg.scrollTop=top;if(fk==='kind'){const nx=[...dlg.querySelectorAll('[data-pick-field]')].find(x=>x.dataset.pickField!=='kind'),box=nx&&(nx.closest('label,.pick-list')||nx);if(box){const ft=dlg.querySelector('.picker-footer'),over=box.getBoundingClientRect().bottom-(dlg.getBoundingClientRect().bottom-(ft?ft.getBoundingClientRect().height:0));if(over>0)dlg.scrollTop+=over+8;}}}}});this.root.addEventListener('compositionstart',e=>{if(e.target.matches('textarea'))this.composing=true;});this.root.addEventListener('compositionend',e=>{if(e.target.matches('textarea')){this.composing=false;this.compositionEnded=performance.now();if(e.target.id==='draft'){this.draftInput(e.target.value);if(this.enterPending){this.enterPending=false;this.composeSentAt=performance.now();setTimeout(()=>this.send(),0);}}else if(e.target.id==='reason')this.trialReason=e.target.value;else if(e.target.id==='will')this.will=e.target.value;if(e.target.id==='press-headline'||e.target.id==='press-article'){this.pressDraft??={};this.pressDraft[e.target.id]=e.target.value;this.lastDraftInput=performance.now();}this.deferRender();}});this.root.addEventListener('keydown',e=>{if(e.target.id!=='draft'||e.key!=='Enter'||e.shiftKey)return;/* 한글을 조합하는 중의 엔터는 글자를 완성하는 데 쓰인다. 완성되는 즉시 보낸다. */if(e.isComposing||this.composing||e.keyCode===229){this.enterPending=true;return;}e.preventDefault();if(performance.now()-(this.composeSentAt||0)<200)return;this.send();});this.engine.bus.on('room',n=>{if(this.replay)return;this.now=this.watchPick(n);this.render();},this);this.engine.bus.on('room:gone',()=>{if(this.replay)return;this.now=null;this.render();},this);this.root.addEventListener('pointerdown',()=>{this.sound.unlock();},{passive:true});this.root.addEventListener('keydown',()=>{this.sound.unlock();},{passive:true});const query=new URLSearchParams(location.search);if(query.has('replay')||query.has('replays')){this.replay=new globalThis.NoirWatchReplay(this);this.root.classList.add('replay-mode');this.replay.open(query.get('replay'));}else this.engine.room.resume();this.render();this.clock=setInterval(()=>this.tick(),500);}
 destroy(){this.replay?.stop();clearInterval(this.clock);clearInterval(this.writer);clearTimeout(this.inputRenderTimer);this.sound.destroy();this.root.remove();}
 el(id){return this.root.querySelector('#'+id);}
 // 이야기 글 속의 따옴표 대사를 "이름: 내용" 줄로 바꾼다. 첫 장면 원문은 그대로 둔다.
 dialogue(text){
  text=String(text??'');
  if(!text.includes('"')||text.startsWith('간밤 보안관이 얼굴을 가린'))return text;
  const players=(this.now?.view?.people||[]).map(p=>p.name).filter(Boolean);
  const alias={'시장':'해먼드','주인':'술집 주인','노조위원장':'도일'};
  const names=[...players,'해먼드','도일','간호사','광부','아이','주민','이웃','술집 주인','하숙집 주인','종지기','검은 복면','회색 복면','붉은 두건','갈색 복면','주인','시장','누군가',...Array.from({length:12},(_,i)=>'얼굴 가림 '+(i+1))].sort((a,b)=>b.length-a.length);
  const esc=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const re=new RegExp('('+names.map(esc).join('|')+')(이|가|은|는)?','gu');
  const pick=seg=>{let subj=null,any=null;for(const m of seg.matchAll(re)){any=m[1];if(m[2])subj=m[1];}const n=subj||any;return n?(alias[n]||n):null;};
  let out='',at=0,last=null;
  for(const m of text.matchAll(/"([^"]+)"/g)){
   const end=m.index+m[0].length,before=text.slice(at,m.index).trim();
   // 따옴표 바로 뒤에 글자가 붙으면("…"라고, "…"를 읽었다) 말이 아니라 인용이므로 그대로 둔다.
   if(/^[\p{L}\p{N}]/u.test(text.slice(end)))continue;
   let who=pick(before);
   if(!who){const after=(text.slice(end).match(/^[^."]*/)||[''])[0];who=pick(after)||(!before&&last)||null;}
   if(!who)continue; // 누가 한 말인지 글에서 알 수 없으면 바꾸지 않는다.
   last=who;out+=(before?before+'\n':'')+'⁣'+who+': '+m[1].trim()+'\n';at=end;
  }
  return (out+text.slice(at).trim()).trim();
 }
 // NPC가 한 말에서 겉따옴표를 떼고, 뒤에 붙은 지문은 괄호에 넣는다.
 speechText(e){const t=String(e.text??'').trim();if(!this.isNpcSpeech(e))return t;const m=t.match(/^"([^"]*)"\s*([\s\S]*)$/);return m?m[1]+(m[2].trim()?' ('+m[2].trim()+')':''):t;}
 isNpcSpeech(e){return !!e.npc||/ · NPC$/.test(String(e.name||''));}
 // dialogue()가 표시해 둔 화자 이름에 색을 입힌다. 플레이어와 NPC의 색이 다르다.
 saidMarkup(html){return html.replace(/⁣((?:<[^>]+>|[^<:\n])+?):/g,(m,who)=>'<b class="said '+(/term-player/.test(who)?'said-player':'said-npc')+'">'+who+':</b>').replace(/⁣/g,'');}
 personName(name,id){const me=this.now?.view?.me?.id;return `<button type="button" class="term term-player" data-do="person" data-id="${E(id)}" title="플레이어${id===me?' · 나':''} · 내가 아는 정보 보기">${E(name)}</button>`;}
 richText(text,fullText=text){
  const label=t=>String(t??'').replace(/얼굴을 가린 사람 (?=\d)/g,'얼굴 가림 ');
  const visible=label(text),full=label(fullText);
  // Only public roster names and authored vocabulary; no hidden state or inferred identities.
  const terms=new Map(),add=(word,kind,id)=>{if(word&&!terms.has(word))terms.set(word,{word,kind,id});};
  for(const p of this.now?.view?.people||[])add(p.name,'player',p.id);
  for(const word of ['해먼드','도일','리스','간호사','젊은 광부','광부','술집 주인','아이','시장','암거래 연락책','술집 연락책','연락책','관리인','보관인','종지기','전달인','정보 판매자'])add(word,'npc');
  for(const word of ['폭약','도화선','권총','탄약','붕대','단검','곤봉','치료제'])add(word,'item');
  for(const word of ['담배꽁초','기름종이','수첩','엇매듭','자물쇠','노조 장부','잘린 전화선','전화선','창고 근무표','근무표','출입 장부','외상 장부','장부','정산 사본','정산표','정산 기록','정비표','진료 기록','진료소 기록','출입 기록','수선표','수선 기록','피 묻은 외투','외투','영수증','인수증','거래 쪽지','거래 기록','수리 의뢰','종 기록','손수건 반납표','유리 파편','천 조각','열쇠','투표용지','봉투','교대 시계','기름 자국','약품 목록','회중시계','숙박부','체포장','관인','차용증','걸쇠','발자국','담보표','배급표','금고','승선 명단','운송표','인수증','계약서','무전 기록','협박장','고발 쪽지','정산함','가격표','보급 명단','원판','지도','택표','퓨즈','영수증','사진','봉인','인장','접수표'])add(word,'clue');
  if(!terms.size)return this.saidMarkup(E(visible));
  const escape=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const pattern=new RegExp([...terms.keys()].sort((a,b)=>b.length-a.length).map(escape).join('|'),'gu');
  const letter=/[\p{L}\p{N}_]/u,ending=/^(?:님(?:은|는|이|가|을|를|께|에게|의)?|에게서(?:도|는|만)?|에게(?:도|는|만)?|한테(?:도|는|만)?|에서(?:도|는|만)?|으로(?:도|는|만)?|부터|까지|이라|이란|이라고|라고|이라는|라는|이|가|은|는|을|를|의|와|과|도|만|에|로|과는|와는|임|입니다|였다|입니다만)(?=$|[^\p{L}\p{N}_])/u;
  let html='',at=0;
  for(const m of full.matchAll(pattern)){
   const start=m.index,end=start+m[0].length;if(start>=visible.length)break;
   const before=start?full[start-1]:'',after=full.slice(end);
   if(before&&letter.test(before)||after&&letter.test(after[0])&&!ending.test(after))continue;
   html+=E(visible.slice(at,start));const t=terms.get(m[0]),part=visible.slice(start,Math.min(end,visible.length));
   if(t.kind==='player')html+=this.personName(part,t.id);
   else if(!GLOSSARY[t.word]&&t.kind!=='npc')html+=E(part);
   else html+=`<button type="button" class="term term-${t.kind}" data-do="term" data-term="${E(m[0])}" data-kind="${t.kind}">${E(part)}</button>`;
   at=Math.min(end,visible.length);
  }
  return this.saidMarkup(html+E(visible.slice(at)));
 }
 toast(s){this.root.querySelector('.toast')?.remove();const el=document.createElement('div');el.className='toast';el.setAttribute('role','status');el.textContent=s;this.root.appendChild(el);setTimeout(()=>el.remove(),5000);}
 async call(fn){try{const r=await fn();if(r?.ok===false)this.toast(r.error);return r;}catch(e){this.toast('서버 연결을 확인해 주세요.');return null;}}
 draftInput(value){this.draft=value;this.lastDraftInput=performance.now();if(this.renderQueued)this.deferRender();}
 deferRender(){clearTimeout(this.inputRenderTimer);this.inputRenderTimer=setTimeout(()=>{if(this.composing){this.deferRender();return;}if(this.renderQueued){this.renderQueued=false;this.render();}},400);}
 render(){if(this.composing||performance.now()-(this.lastDraftInput??-1000)<350){this.renderQueued=true;this.deferRender();return;}const focus=document.activeElement?.id,sel=document.activeElement?.selectionStart;const oldScroll=this.el('story-scroll'),scroll=oldScroll?.scrollTop,atEnd=!oldScroll||(this.feedTab!=='person'?this.storyStick!==false:oldScroll.scrollHeight-oldScroll.scrollTop-oldScroll.clientHeight<45);const oldChat=this.el('chat-scroll'),chatTop=oldChat?.scrollTop,chatEnd=!oldChat||this.chatStick!==false;const n=this.now,v=n?.view;if(v&&this.chatMode==='public'&&(v.turn===2||v.me.hp<=0))this.chatMode='say';
 if(v){this.syncText(v);const stageKey=this.now.room+':'+v.epoch+':'+v.stage;if(this.displayStage!==stageKey){this.displayStage=stageKey;if(['opening','clash','result','trial','vote','summons','decision','consent'].includes(v.stage))this.feedTab='story';}}this.playReplaced=true;if(!n)this.root.innerHTML=this.replay?this.replay.list():this.home();else if(n.status==='lobby')this.root.innerHTML=this.lobby();else if(v)this.renderPlay(v);if(this.trialOpen&&(!v||v.epoch!==this.trialOpen.epoch||v.stage!=='plan'||v.ready)){if(v)this.toast('시간이 끝나 재판 신청은 보내지 않았습니다.');this.trialOpen=null;}const trialNode=this.root.querySelector('[data-trial-request]');if(!this.trialOpen)trialNode?.remove();else if(!trialNode)this.root.insertAdjacentHTML('beforeend',this.trialDialog(v));if(this.pressOpen&&(!v||v.epoch!==this.pressOpen.epoch||v.stage!=='plan'||v.ready)){if(v)this.toast('시간이 끝나 신문은 보내지 않았습니다.');this.pressOpen=null;}const pressNode=this.root.querySelector('[data-press-editor]');if(!this.pressOpen)pressNode?.remove();else if(!pressNode)this.root.insertAdjacentHTML('beforeend',this.pressDialog(v));let extra='';if(v?.consent&&v.stage==='consent'&&v.me.hp>0&&this.consentCollapsed!==v.consent.id)extra+=this.consentDialog(v);if(v?.stage==='verdict'&&v.verdict)extra+=this.verdictScene(v);if(this.overlay)extra+=this.overlay;else{const picker=this.actionPicker&&v?this.pickerView(v):'';if(picker)extra+=picker;}
 /* 창 내용이 같으면 그대로 둔다. 화면을 새로 그렸거나 내용이 바뀌었을 때만 다시 붙인다 */if(this.playReplaced||extra!==this.lastExtra){for(const c of [...this.root.children])if(c.dataset?.extra==='1')c.remove();if(extra){const box=document.createElement('div');box.innerHTML=extra;for(const c of [...box.children]){c.dataset.extra='1';this.root.appendChild(c);}}this.lastExtra=extra;}
 if(focus&&focus!=='draft'&&this.el(focus)){this.el(focus).focus();try{this.el(focus).setSelectionRange(sel,sel);}catch(e){}}
 const box=this.el('story-scroll');if(box)box.scrollTop=atEnd?box.scrollHeight:scroll;const cbox=this.el('chat-scroll');if(cbox)cbox.scrollTop=chatEnd?cbox.scrollHeight:chatTop;if(this.chatToBottom&&cbox){cbox.scrollTop=cbox.scrollHeight;this.chatToBottom=false;this.chatStick=true;}this.tick();
 this.paintDamage(v);this.animateSlide();
 if(v){const key=v.epoch+':'+v.stage;if(this.lastStage!==key){this.lastStage=key;const cue=v.stage==='vote'?'verdict':v.stage==='trial'?'defense':v.stage==='end'?'end':v.turn===2?'night':'day';try{this.sound.update(cue,key);}catch(e){}}}
 }

 renderPlay(v){const oldCenter=this.root.querySelector('.center'),composer=this.root.querySelector('.composer'),html=this.play(v);if(!oldCenter||!composer){this.root.innerHTML=html;this.rosterMarkup=this.root.querySelector('.people')?.outerHTML;this.lastPlay=html;return;}
 // Keep the focused textarea connected to the same document during room updates/IME input.
 const mode0=composer.querySelector('#mode'),send0=composer.querySelector('[data-do=send]');if(mode0&&mode0.value!==this.chatMode)mode0.value=this.chatMode;if(send0){send0.textContent=this.sending?'전송 중…':this.chatMode==='action'?'의도 확인':'말하기';send0.disabled=!!this.sending||!!this.watchAll||!!v.me.downed;}
 // 그릴 내용이 그대로면 화면을 건드리지 않는다(누르던 버튼과 열어 둔 고르기 목록이 그대로 남는다).
 if(html===this.lastPlay){this.playReplaced=false;return;}this.lastPlay=html;
 const scrollKey=[this.now.room,this.now.round,v.me.id,v.stage,v.epoch].join('/');
 const positions=new Map();
 if(this.centerScrollKey===scrollKey)for(const sel of ['.destination-panel','.scene-info','.actions']){
   const el=oldCenter.querySelector(sel);if(el?.scrollTop)positions.set(sel,el.scrollTop);
 }
 this.centerScrollKey=scrollKey;
 const fresh=document.createElement('div');fresh.innerHTML=html;const nextCenter=fresh.querySelector('.center');
 oldCenter.parentElement.toggleAttribute('data-spectator',nextCenter.parentElement.hasAttribute('data-spectator'));
 const previousMedia=oldCenter.querySelector('.place-scene')?.firstElementChild,nextMedia=nextCenter.querySelector('.place-scene')?.firstElementChild;
 if(previousMedia&&nextMedia&&previousMedia.isEqualNode(nextMedia))nextMedia.replaceWith(previousMedia);
 for(const child of [...oldCenter.children])if(child!==composer)child.remove();let before=true;for(const child of [...nextCenter.children]){if(child.classList.contains('composer')){before=false;continue;}if(before)oldCenter.insertBefore(child,composer);else oldCenter.appendChild(child);}
 for(const [sel,top] of positions){const el=oldCenter.querySelector(sel);if(el)el.scrollTop=top;}
 composer.hidden=!!v.me?.downed;/* 2026-11-25 사람 자리 마피아 판: 죽은 사람은 사망자끼리 말하기만 — 행동하기를 막고 안내 글을 맞춤 */const deadTalk=!!v.me&&v.me.hp<=0&&!v.me.downed;if(deadTalk&&this.chatMode!=='say')this.chatMode='say';{const ao=composer.querySelector('#mode option[value=action]');if(ao&&ao.disabled!==deadTalk){ao.disabled=deadTalk;ao.hidden=deadTalk;}}/* 2026-11-25: 쓰러지면 바로 대화 칸을 감춤(대화 칸은 다시 그리지 않으므로) */const mode=composer.querySelector('#mode'),send=composer.querySelector('[data-do=send]');if(mode.value!==this.chatMode)mode.value=this.chatMode;send.textContent=this.sending?'전송 중…':this.chatMode==='action'?'의도 확인':'말하기';const muted=!!this.watchAll||!!v.me.downed;send.disabled=!!this.sending||muted;const field=composer.querySelector('#draft'),hint=this.watchAll?'관전 중에는 말할 수 없습니다.'/* 2026-11-28 관전 */:deadTalk?'사망자끼리만 이야기합니다. 살아 있는 사람에게는 들리지 않습니다.':this.chatMode==='public'?'낮에 살아 있는 모두에게 내 이름으로 전합니다.':this.chatMode==='say'?'같은 장소 사람에게 들립니다.':'하고 싶은 행동을 적으세요. 실행 전에 의도를 확인합니다.';if(field.placeholder!==hint)field.placeholder=hint;if(field.disabled!==muted)field.disabled=muted;
 const sideKey=[this.now.room,v.me.id,this.peopleTab||'players',this.tab].join('/');
 const watchScroll=this.root.querySelector('.people-list:has(.watch-player)')?.scrollTop;
 const offsets=this.lastSideKey===sideKey?['.people-list','.side-content','.self-card'].map(sel=>[sel,this.root.querySelector(sel)?.scrollTop||0]):[];
 this.lastSideKey=sideKey;
 const roster=fresh.querySelector('.people'),rosterMarkup=roster.outerHTML;
 if(rosterMarkup!==this.rosterMarkup){this.root.querySelector('.people')?.replaceWith(roster);this.rosterMarkup=rosterMarkup;}
 for(const sel of ['header','.self'])this.root.querySelector(sel)?.replaceWith(fresh.querySelector(sel));for(const child of [...this.root.children])if(!child.matches('header,.layout,[data-trial-request],[data-press-editor]'))child.remove();for(const child of [...fresh.children])if(!child.matches('header,.layout'))this.root.appendChild(child);
 const watchList=this.root.querySelector('.people-list:has(.watch-player)');
 if(watchList&&watchScroll)watchList.scrollTop=watchScroll;
 for(const [sel,top] of offsets){const el=this.root.querySelector(sel);if(el&&top)el.scrollTop=top;}
 }
 compositionDialog(v){return `<div class="overlay"><section class="role-composition" role="dialog" aria-modal="true" aria-labelledby="composition-title"><h2 id="composition-title">이번 판의 직업 구성</h2>${v.composition?v.composition.map(g=>`<div class="composition-group ${g.team}"><h3>${({mafia:'마피아',town:'시민',neutral:'중립'})[g.team]}</h3>${g.roles.length?g.roles.map(x=>`<p><span>${E(C.roles[x.role]?.name||x.role)}</span><b>${x.count}명</b></p>`).join(''):'<p class="muted">이번 판에는 없음</p>'}</div>`).join(''):'<p>이전 실행본의 판입니다.</p>'}<p class="muted">시작 직업은 진영별로 배정됩니다. 영입된 인물은 기존 직업을 유지하며, 영입 여부는 이 표에 공개되지 않습니다.</p><button data-do="close">닫기</button></section></div>`;}
 paintDamage(v){if(!v)return;const key=this.now.room+':'+this.now.round+':'+v.me.id,now=performance.now();if(this.hpKey!==key){this.hpKey=key;this.prevHp=v.me.hp;this.prevFeed=v.feed.at(-1)?.i||0;this.hpFx=null;}
 if(this.prevHp!==v.me.hp){const hit=v.feed.findLast(e=>e.i>this.prevFeed&&e.kind==='combat'&&e.target===v.me.id);this.hpFx={from:this.prevHp,to:v.me.hp,at:now,hit:!!hit,impact:hit?.impact||'blunt'};if(hit&&this.prevHp>v.me.hp)this.sound.impact(this.hpFx.impact);this.prevHp=v.me.hp;}this.prevFeed=v.feed.at(-1)?.i||this.prevFeed;
 const fx=this.hpFx;if(!fx)return;const age=now-fx.at;
 if(fx.hit&&fx.from>fx.to&&age<1600){const layer=document.createElement('div');layer.className='damage-vignette';layer.setAttribute('aria-hidden','true');layer.innerHTML='<i></i><i></i><i></i><span>−'+(fx.from-fx.to)+'</span>';this.root.appendChild(layer);const anim=layer.animate([{opacity:0},{opacity:.8,offset:.15},{opacity:.65,offset:.45},{opacity:0}],{duration:1600,fill:'both'});anim.currentTime=age;anim.onfinish=()=>layer.remove();}
 }
 home(){return `<div class="welcome"><div class="film-bg"></div><section class="title-card"><small>1947 · 고립된 광산 마을</small><h1>블랙 리지</h1><p class="subtitle">마지막 증언</p><div class="ruleline"></div><p>누군가는 숨기고, 누군가는 보았다.<br>외부의 법이 도착하기 전, 마을의 운명을 결정하십시오.</p><label>이름<input id="name" maxlength="20" placeholder="마을에서 부를 이름" value="${E(this.name)}"></label><div class="row"><label>참가 인원<select id="count"><option value="8">8명</option><option value="11">11명</option></select></label><button data-do="solo" class="gold">혼자 하기 · AI 자리 채우기</button></div><div class="row"><button data-do="watch-ai">AI끼리 하는 판 보기</button><a class="replay-link" href="?replays=1">지난 판 다시보기</a></div><div class="row"><button data-do="create">방 만들기</button><input id="code" placeholder="방 이름" maxlength="6"><button data-do="join">들어가기</button></div><small>8명(마피아 2명) · 11명(마피아 3명) / 낮 1 → 낮 2 → 밤 1 / 마피아·시민 전용 직업</small></section></div>`;}
 /* 2026-11-28 관전: 규칙의 watch가 준 모든 플레이어 화면에서 고른 사람(this.watchId)의 화면을 지금 게임 화면 그대로 쓴다 */watchPick(n){if(!n?.watching||!n.view?.views){this.watchAll=null;return n;}this.watchAll={...n.view,raw:n};const ids=(n.view.order||[]).map(o=>o.id).filter(id=>n.view.views[id]);if(!ids.includes(this.watchId))this.watchId=ids[0];let v=n.view.views[this.watchId];if(this.replay&&v?.stage==='vote'&&v.trial&&!v.trial.counts){const counts=archivedVoteCounts(n.view,v);if(counts)v={...v,trial:{...v.trial,counts}};}if(v)this.stayEpoch=v.turn===2?null:v.epoch;return {...n,view:v||null};}
 switchSeat(id){
   if(!this.watchAll?.views[id]||id===this.watchId)return;
   this.watchId=id;this.selected=null;this.actionPicker=null;this.overlay=null;this.feedTab='story';
   this.destination=null;this.statusOpen=null;this.foldedSelf=null;if(this.now?.view?.result)this.dismissEnd=true;this.now=this.watchPick(this.watchAll.raw);this.now.me=id;this.render();
 }
 spectatorRows(){
   return this.watchAll.order.map(seat=>{
     const player=this.watchAll.views[seat.id]?.me;
     const name=player?this.shownName(player,player):seat.name;
     const dead=player&&this.confirmedDead(player);
     const active=seat.id===this.watchId,open=active&&this.foldedSelf!==this.statusKey('self',seat.id);
     const own=open&&this.now.view.people.find(p=>p.id===seat.id);
     return `<div class="roster-entry"><button type="button" class="person watch-player" data-do="watch-seat" data-id="${E(seat.id)}" aria-pressed="${active}" aria-expanded="${open}"${player?'':' disabled'}><span class="player-label">${E(name)}</span>${dead?'<small>사망</small>':''}</button>${open?this.statusPanel(this.playerStatus(own||player,player)):''}</div>`;
   }).join('');
 }
 mast(){if(this.replay)return this.replay.header();return `<header><b>블랙 리지 <span>마지막 증언</span></b>${this.watchAll&&this.now?.view?`<span class="room watch-label">관전 · 보는 사람 ${this.now.watchers||1}명 · 방 ${E(this.now.room||'')}</span>`:`<span class="room">방 ${E(this.now?.room||'')}</span>`}${this.watchAll&&this.now?.status==='over'?'<a class="replay-link" href="?replays=1">지난 판 다시보기</a>':''}<button data-do="sound">${this.sound.enabled?'음악 끄기':'음악 켜기'}</button><button data-do="leave">나가기</button></header>`;}
 lobby(){const n=this.now;return `${this.mast()}<section class="lobby"><small>마을 회관 · 개회 전</small><h1>주민들이 모이고 있습니다</h1><p>방 이름 <strong>${E(n.room)}</strong>${C.pp(String(n.room||''),'을','를').slice(String(n.room||'').length)} 다른 창에 입력하면 ${n.watching?'같이 볼 수 있습니다. AI끼리 하는 판입니다.':'함께 참가할 수 있습니다.'}</p><div class="seat-grid">${n.seats.map(p=>`<article><b>${E(p.name)}</b><span>${p.bot?'AI 자리':p.on?'접속 중':'접속 끊김'}</span></article>`).join('')}</div>${n.host?(()=>{/* 2026-11-25 사용자: 8명·11명 기준으로만 */const here=n.seats.filter(p=>p.bot||p.on).length,ready=[8,11].includes(here);return '<div class="row"><button data-do="add">AI 자리 추가</button><button data-do="remove">AI 자리 줄이기</button><button class="gold" data-do="start"'+(ready&&!this.isStarting()?'':' disabled')+'>'+(this.isStarting()?'시작하는 중…':'마을 이야기 시작')+'</button></div><p class="muted">8명(마피아 2명) 또는 11명(마피아 3명)일 때 시작할 수 있습니다 · 지금 '+here+'명</p>';})():'<p>방장의 시작을 기다립니다.</p>'}</section>`;}
 currentPlaceName(v){
   const name=v.locationName||C.places[v.me.location].name;
   if(v.me.location!=='home'||!v.me.alley)return name;
   return v.me.alley==='guard'?name+' 앞':'주택가 골목';
 }
 play(v){const me=v.me,watching=!!this.watchAll?.order,choosingDestination=v.stage==='move'&&me.hp>0&&!me.downed&&!me.masked,self=v.people.find(p=>p.id===me.id)||me,selectedPerson=this.selected&&[...v.people,...(v.strangers||[])].find(p=>p.id===this.selected);return `${this.mast()}<div class="layout"${watching?' data-spectator':''}><aside class="people"><div class="aside-head"><small>주민 명단</small><div class="people-tabs" role="tablist">${[['players','플레이어',watching?this.watchAll.order.length:this.herePlayers(v).length],['npcs','NPC',this.npcsHere(v)],['dead','사망자',this.deadPeople(v).length+this.deadNpcs(v).length]].map(([k,t,n])=>`<button role="tab" data-do="people-tab" data-tab="${k}" aria-selected="${(this.peopleTab||'players')===k}">${t}<small>${n}</small></button>`).join('')}</div></div>${!watching&&this.confirmedDead(me)&&(!this.peopleTab||this.peopleTab==='players')?this.statusPanel(this.playerStatus(self,me)):''}<div class="people-list${this.peopleTab==='dead'?' dead-list':''}" tabindex="0" aria-label="${this.peopleTab==='dead'?'사망자 목록':watching&&(!this.peopleTab||this.peopleTab==='players')?'관전할 플레이어':'현재 인물 목록'}">${this.peopleTab==='npcs'?this.npcCards(v):this.peopleTab==='dead'?this.deadCards(v):watching?this.spectatorRows():this.herePlayers(v).map(p=>this.personCard(p,me)).join('')}</div><button class="composition-open" data-do="composition">직업 구성</button></aside><section class="center"><div class="location-bar"><div><small>${E(v.time)}</small><h1>${E(this.currentPlaceName(v))}</h1></div><div class="phase"><b>${v.stage==='hazard'&&!v.hazard?'행동 결과':v.turnStart?(['아침 · 이야기','낮 2 시작','밤이 됨 · 이야기'][v.turn]):stage[v.stage]}</b></div>${this.standing(v)}${v.stage==='opening'&&this.phaseHelp(v)?'<p>'+this.phaseHelp(v)+'</p>':''}</div>${choosingDestination?this.moveDeck(v):v.verdict?this.verdictView(v.verdict):this.placePhoto(v,me.location,this.currentPlaceName(v))}<div class="scene-info"><div class="environment"><small>지금 이곳에서</small>${v.environment.map(t=>`<p>${this.richText(t)}</p>`).join('')}</div>${v.trial?(()=>{const t=v.people.find(p=>p.id===v.trial.target),by=v.people.find(p=>p.id===v.trial.by)?.name||v.trial.byName||'누군가';return `<div class="trial-banner" role="status"><b>재판 중</b> 피고 <strong>${E(t?.name||'?')}</strong> · 고발 ${E(by)} · 근거 ${v.trial.evidence?.length||0}건<p>혐의: ${E(v.trial.reason||'')}</p>${v.stage==='vote'?'<small>유죄가 투표자 과반이면 처형합니다. 기권도 투표자에 포함됩니다.</small>':''}</div>`;})():''}</div><div class="story-title"><div class="feed-tabs" role="tablist" aria-label="기록 보기">${[['story','기록'],...(selectedPerson?[['person',this.shownName(selectedPerson,me)+' 정보']]:[])].map(([id,title])=>`<button role="tab" aria-selected="${this.feedTab===id}" data-do="feed-tab" data-tab="${id}">${title}${id==='speech'&&this.feedTab!=='speech'&&v.feed.some(e=>e.kind==='speech'&&e.i>(this.lastSpeechRead||0))?' · 새 대화':''}</button>`).join('')}</div><div class="reading-tools">${this.periodNav(v)}${v.chapter?'<button data-do="archive">이전 기록</button>':''}</div></div><div class="story-split"><div class="story" id="story-scroll" tabindex="0" role="log" aria-label="내가 보고 들은 기록" aria-live="off">${this.feedTab==='person'?this.personInfo(v):this.feedHtml(v)}</div><div class="story chat-log" id="chat-scroll" tabindex="0" role="log" aria-label="플레이어 채팅" aria-live="off">${this.chatHtml(v)}</div></div><div class="chat-clock"><span>${E(v.time)} · ${v.stage==='hazard'&&!v.hazard?'행동 결과':v.turnStart?(['아침 · 이야기','낮 2 시작','밤이 됨 · 이야기'][v.turn]):stage[v.stage]}</span><b id="chat-clock" role="timer"></b>${v.stage==='trial'&&v.me.hp>0?`<button class="extend-time" data-do="extend-time" ${v.trial?.extended?'disabled':''}>${v.trial?.extended?'시간 추가함':'시간 30초 추가'}</button>`:''}${v.stage==='trial'&&v.trial?.quiet?`<small class="quiet-note" data-quiet>${E(QUIET(v.trial.quiet.left,v.trial.quiet.n))}</small>`:''}</div>${me.downed?'<p class="muted downed-note">쓰러져 있어 말하거나 행동할 수 없습니다. '+(v.helpCalled/* 2026-11-25: 도움을 청한 뒤에도 "한 번 청할 수 있습니다"가 남았다 */?'도움을 청했습니다. 누군가 찾아와 주기를 기다립니다.':'한 번 도움을 청할 수 있습니다.')+'</p>':''}<div class="composer" ${me.downed?'hidden':''}><select id="mode"><option value="say" ${this.chatMode==='say'?'selected':''}>같은 장소에 말하기</option><option value="public" ${this.chatMode==='public'?'selected':''} ${me.hp<=0||v.turn===2?'disabled':''}>모두에게 말하기 · 낮</option><option value="action" ${this.chatMode==='action'?'selected':''} ${me.hp<=0&&!me.downed?'disabled hidden':''}>행동하기</option></select><textarea id="draft" rows="2" maxlength="500"${this.watchAll||me.downed?' disabled':''} placeholder="${this.watchAll?'관전 중에는 말할 수 없습니다.':me.hp<=0&&!me.downed?'사망자끼리만 이야기합니다. 살아 있는 사람에게는 들리지 않습니다.':this.chatMode==='public'?'낮에 살아 있는 모두에게 내 이름으로 전합니다.':this.chatMode==='say'?'같은 장소 사람에게 들립니다.':'하고 싶은 행동을 적으세요. 실행 전에 의도를 확인합니다.'}">${E(this.draft)}</textarea><button class="gold" data-do="send"${this.watchAll||me.downed?' disabled':''}>${this.chatMode==='action'?'의도 확인':'말하기'}</button></div>${this.actionPanel(v,false)}</section><aside class="self"><div class="self-card"><small>내 인물</small><h2 class="player-label">${E(this.shownName(me,me))}</h2><div class="badges"><span>${C.roles[me.role].name}</span><span class="${me.team}">${me.team==='mafia'?'마피아':'시민'}</span></div></div><nav>${[['self','능력'],['bag','소지품'],['notes','내 단서'],['story','이어지는 사건'],['press','신문'],['rules','게임 정보'],['will','유언']].map(([id,t])=>`<button data-do="tab" data-tab="${id}" class="${(this.tab===id)?'active':''}">${t}</button>`).join('')}</nav><div class="side-content">${this.right(v)}</div><div class="time-budget"><small>외부 지원</small><b>${(v.cfg?.days||7)+1}일째 아침 도착</b><span>진행 시간 · 읽기 제외 <span id="elapsed"></span></span><p>${me.downed?'쓰러져 있음 · 행동할 수 없음':`큰 행동 ${me.used.big?'사용':'1회'} · 작은 행동 ${me.used.small?'사용':'1회'}`}</p></div></aside></div>${v.result&&v.stage!=='decision'&&!this.dismissEnd?this.ending(v):''}`;}
 // 마을의 NPC. 누구인지만 알려 주고, 어디에 있는지와 무엇을 아는지는 알려 주지 않는다.
 npcName(name,ally){return `<b class="npc-label${ally?' mafia-npc':''}">${E(name)}</b>${ally?'<small class="ally-tag">마피아</small>':''}`;}
 localNpcs(v){
   const npcs=(v.story?.cast||[]).filter(n=>!n.dead&&n.here);
   if(v.me.location==='home'&&v.turn!==2&&!npcs.some(n=>n.name==='아이'))npcs.push({id:'child',name:'아이',title:'주택가의 아이'});
   return npcs;
 }
 statusKey(type,id){return [this.now?.room,this.now?.view?.me.id,type,id].join('/');}
 statusPanel(html){return `<div class="roster-reveal"><div class="roster-status">${html}</div></div>`;}
 toggleRosterStatus(button){
   const toggles=()=>[...this.root.querySelectorAll('.people .person[aria-expanded]')];
   const keyFor=el=>el.dataset.do==='watch-seat'?'watch/'+el.dataset.id:this.statusKey(el.dataset.type,el.dataset.id);
   const previous=new Map();
   for(const el of toggles()){
     const panel=el.nextElementSibling;
     if(panel?.matches('.roster-reveal'))previous.set(keyFor(el),{height:panel.getBoundingClientRect().height,panel});
   }
   const key=keyFor(button);
   const id=button.dataset.id;
   const watchSeat=button.dataset.do==='watch-seat';
   if(watchSeat&&id!==this.watchId){
     this.switchSeat(id);
   }else{
     if(watchSeat||button.dataset.type==='player'&&id===this.now.view.me.id){
       this.foldedSelf=button.getAttribute('aria-expanded')==='true'?this.statusKey('self',id):null;
     }else{
       this.statusOpen=this.statusOpen===key?null:key;
     }
     this.render();
   }
   const motion=!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
   const revealInList=el=>{
     const list=el.closest('.people-list'),panel=el.nextElementSibling;
     if(!list||!panel||!list.contains(panel)||el.getAttribute('aria-expanded')!=='true')return;
     const bounds=list.getBoundingClientRect(),top=el.getBoundingClientRect().top;
     const end=panel.getBoundingClientRect().bottom;
     if(top<bounds.top)list.scrollTop+=top-bounds.top;
     else if(end>bounds.bottom)list.scrollTop+=Math.min(top-bounds.top,end-bounds.bottom);
   };
   for(const el of toggles()){
     const id=keyFor(el),before=previous.get(id);
     if(id===key)el.focus({preventScroll:true});
     if(!motion){if(id===key)revealInList(el);continue;}
     const open=el.getAttribute('aria-expanded')==='true';
     const panel=open?el.nextElementSibling:before?.panel;
     if(!panel?.matches('.roster-reveal'))continue;
     if(!open){panel.inert=true;el.after(panel);}
     for(const animation of panel.getAnimations())animation.cancel();
     const start=before?.height||0,end=open?panel.getBoundingClientRect().height:0;
     if(start===end){if(!open)panel.remove();continue;}
     const animation=panel.animate([{height:start+'px'},{height:end+'px'}],{duration:220,easing:'ease-in-out'});
     if(!open)animation.onfinish=()=>panel.remove();
     else if(id===key)animation.onfinish=()=>requestAnimationFrame(()=>revealInList(el));
   }
 }
 statusLine(title,text){
   const tones={'출혈':'bleed','피곤함':'tired','가벼운 상처':'wound','깊은 상처':'wound','쓰러짐':'hurt','숨음':'hidden','붙들림':'jailed'};
   const content=String(text||'').split(' · ').map(word=>tones[word]?`<span class="st st-${tones[word]}">${E(word)}</span>`:E(word)).join(' · ');
   return text?`<p><strong>${E(title)}</strong> ${content}</p>`:'';
 }
 npcStatus(n){
   const tags=[...(n.marks||[])];
   if(n.mafiaAlly)tags.push('마피아');
   return this.statusLine('눈앞에서 확인',tags.join(' · ')||'눈에 띄는 상태를 아직 확인하지 못했습니다.');
 }
 npcCards(v){
   return this.localNpcs(v).map(n=>{
     const open=this.statusOpen===this.statusKey('npc',n.id);
     return `<div class="roster-entry"><button class="person npc-card in-sight" data-do="roster-toggle" data-type="npc" data-id="${E(n.id)}" aria-expanded="${open}"><span class="person-body"><span class="person-heading">${this.npcName(n.name,n.mafiaAlly)}</span></span></button>${open?this.statusPanel(this.npcStatus(n)+(portraitSrc(n.name)?`<button data-do="term" data-term="${E(n.name)}" data-kind="npc">인물 설명</button>`:'')):''}</div>`;
   }).join('')||'<p class="people-empty">이 장소에 NPC가 없습니다.</p>';
 }
 /* 왼쪽 목록(2026-11-19 사용자 "아예 왼쪽 플레이어 시스템을 뜯어 고쳐야겠네요"): 플레이어는 지금 이 장소에 보이는 사람만(숨은 사람은 안 보이고, 변장한 사람은 "변장한 사람 n"으로 체력은 늘 가득), 쓰러진 사람은 남고, 죽은 사람은 죽음 목록에 */
 confirmedDead(p){
   if(typeof p.dead==='boolean')return p.dead;
   return (p.alive===false||p.hp===0)&&!p.downed;
 }
 herePlayers(v){
   const seenIds=new Set(),aliases=new Set(),people=[];
   const add=p=>{
     if(!p||this.confirmedDead(p)||seenIds.has(p.id))return;
     const label=this.shownName(p,v.me);
     if(/^얼굴 가림 \d+$/.test(label)&&aliases.has(label))return;
     seenIds.add(p.id);aliases.add(label);people.push(p);
   };
   add(v.people.find(p=>p.id===v.me.id));
   for(const p of v.people)if(p.id!==v.me.id&&(p.here||p.downed&&p.location))add(p);
   for(const p of v.strangers||[])add(p);
   return people;
 }
 npcsHere(v){return this.localNpcs(v).length;}
 /* 2026-11-23: 화면 정보에는 남의 체력 숫자가 없다(alive만) */live(p){return typeof p?.hp==='number'?p.hp>0:!!p?.alive;}
 deadPeople(v){
   if(v.publicDead)return v.publicDead;
   // Earlier replay frames contain a complete personal view for every seat.
   if(this.watchAll?.views)return Object.values(this.watchAll.views).map(view=>view.me).filter(p=>p&&this.confirmedDead(p));
   return v.people.filter(p=>this.confirmedDead(p));
 }
 deadNpcs(v){
   const views=this.replay&&this.watchAll?.views?Object.values(this.watchAll.views):[v];
   return [...new Set(['리스',...views.flatMap(seat=>(seat?.story?.cast||[]).filter(n=>n.dead).map(n=>n.name))])];
 }
 deadCards(v){
   const group=(title,names)=>`<section class="dead-group"><h3>${title} <small>${names.length}</small></h3>${names.length?`<ul>${names.map(name=>`<li>${E(name)}</li>`).join('')}</ul>`:'<p>없음</p>'}</section>`;
   return group('플레이어',this.deadPeople(v).map(p=>p.name))+group('NPC',this.deadNpcs(v));
 }
 personNotes(p,me){const v=this.now?.view,g=v?.me?.guesses?.[p.id]||{},facts=(v?.me?.known||[]).filter(k=>k.about===p.id).length,n=[];if(p.id!==me.id&&this.live(p)&&!p.here)n.push(p.lastSeen?'마지막 목격 · '+(C.places[p.lastSeen.place]?.short||C.places[p.lastSeen.place]?.name||''):'어디 있는지 모름');if(p.id!==me.id){if(g.role&&g.role!=='unknown'&&C.roles[g.role])n.push('내 추측 · '+C.roles[g.role].name);else if(g.team&&g.team!=='unknown')n.push('내 추측 · '+(g.team==='mafia'?'마피아':'시민'));}if(facts)n.push('기록 '+facts+'건');return n.length?`<span class="person-notes">${n.map(E).join(' · ')}</span>`:'';}
 // 이름 옆 표시: 같은 편은 직업 이름(확정), 내가 적어 둔 예상은 '?'를 붙여 흐리게.
 // 칸 색: 아는 진영(나, 같은 편, 판이 끝난 뒤)은 진하게, 내가 적어 둔 예상은 옅게.
 teamLook(p,me){if(p.team)return 'team-'+(p.team==='mafia'?'mafia':'town');const g=me.guesses?.[p.id]||{},t=g.role&&g.role!=='unknown'&&C.roles[g.role]?(C.roles[g.role].team==='mafia'?'mafia':'town'):g.team&&g.team!=='unknown'?g.team:null;return t?'guess-'+t:'';}
 roleTag(p,me){const g=me.guesses?.[p.id]||{};if(me.team==='mafia'&&p.team==='mafia'&&p.role&&C.roles[p.role])return `<small class="ally-tag" title="같은 편">${E(C.roles[p.role].name)}</small>`;if(g.role&&g.role!=='unknown'&&C.roles[g.role])return `<small class="guess-tag" title="내 예상">${E(C.roles[g.role].name)}?</small>`;if(g.team&&g.team!=='unknown')return `<small class="guess-tag" title="내 예상">${g.team==='mafia'?'마피아':'시민'}?</small>`;return '';}
 // 내 칸에 이번 턴에 한 행동을 적는다.
 myActs(v){const parts=[];if(this.nightMoved?.epoch===v.epoch)parts.push('이동(행동 소모 없음): '+this.nightMoved.text);if(this.smallDone?.epoch===v.epoch)parts.push('작은: '+this.smallDone.text);else if(v.me.used?.small)parts.push('작은: 사용함');if(v.plans)parts.push('큰: '+this.describe(v.plans,v));return parts.length?`<span class="my-acts">${parts.map(E).join('<br>')}</span>`:'';}
 vitalsVisible(p,me){return p.id===me.id||p.observed===true&&Number.isFinite(p.hp);}
 // Old replay frames lack a successful observation marker and keep other players' vitals private.
 statusChips(p,me){const v=this.now?.view,mine=p.id===me.id,c=[];if(!this.vitalsVisible(p,me)||!this.live(p))return '';if(['가벼운 상처','깊은 상처'].includes(p.condition))c.push(['wound',p.condition]);if(p.bleeding)c.push(['bleed','출혈']);for(const m of p.marks||[])c.push(['mark',m]);if((p.maxHp||10)===5)c.push(['tired','피곤함']);if(mine?me.hidden:p.hiddenKnown)c.push(['hidden','숨음']);if(mine&&me.disguise&&me.disguise.epoch===v?.epoch&&!me.disguise.broken)c.push(['disguise','변장']);if(mine?me.jailEpoch===v?.epoch:p.jailed)c.push(['jailed','붙들림']);return c.length?'<span class="status-row">'+c.map(([k,t])=>'<b class="st st-'+k+'">'+t+'</b>').join('')+'</span>':'';}
 shownName(p,me){if(p.id===me.id&&me.faceCover&&me.alias)return '얼굴 가림 '+me.alias;
   if(p.stranger&&p.alias)return '얼굴 가림 '+p.alias;
   return (p.displayName||p.name||'').replace(/얼굴을 가린 사람 (?=\d)/g,'얼굴 가림 ');
 }
 healthClass(p,me){const vitals=this.vitalsVisible(p,me);return this.confirmedDead(p)?'dead':vitals&&p.condition==='깊은 상처'?'critical':vitals&&p.condition==='가벼운 상처'?'wounded':'healthy';}
 observedBody(p){
   const states=[p.condition||'활동 가능',p.bleeding&&'출혈',p.maxHp===5&&'피곤함',p.hiddenKnown&&'숨음',p.jailed&&'붙들림',...(p.marks||[])].filter(Boolean);
   if(states.length>1&&states[0]==='활동 가능')states.shift();
   return `<div class="observed-body"><strong>이번 턴 관찰</strong><dl><dt>체력</dt><dd>${E(p.hp)} / ${E(p.maxHp)}</dd><dt>상태</dt><dd>${E([...new Set(states)].join(' · '))}</dd></dl></div>`;
 }
 observationResult(e){
   const v=this.now?.view;
   if(!v||e.kind!=='check'||e.epoch!==v.epoch)return '';
   const oldNotice='이번 턴에는 인물 정보에서 체력과 상태를 볼 수 있습니다.';
   if(e.observedBody)return this.observedBody(e.observedBody);
   if(!e.text?.includes(oldNotice))return '';
   const observed=[...v.people,...(v.strangers||[])].filter(p=>p.observed===true&&Number.isFinite(p.hp)&&Number.isFinite(p.maxHp));
   const matches=observed.filter(p=>['을','를'].some(j=>e.text.startsWith(this.shownName(p,v.me)+j+' 조사했습니다. '+oldNotice)));
   return matches.length===1?this.observedBody(matches[0]):'';
 }
 playerStatus(p,me){
   const v=this.now?.view,mine=p.id===me.id,parts=[];
   if(!mine&&this.vitalsVisible(p,me))parts.push(this.observedBody(p));
   if(mine){
     const body=me;
     const condition=body.downed?'쓰러짐':this.confirmedDead(body)?'사망':body.condition||p.condition||'';
     const marks=p.marks||body.marks||[];
     const wounds=marks.every(mark=>typeof mark==='string')?marks:C.markNames(v||{},body);
     const states=[condition,body.bleeding?'출혈':'',(body.tired||p.maxHp===5)?'피곤함':'',...wounds];
     if(mine&&me.hidden)states.push('숨음');
     if(mine&&v&&me.jailEpoch===v.epoch)states.push('붙들림');
     if(mine&&me.disguise&&!me.disguise.broken&&me.disguise.epoch===v?.epoch)states.push('변장 중');
     const unique=[...new Set(states.filter(t=>t&&t!=='활동 가능'))];
     parts.push(this.statusLine('체력',body.hp+' / '+(p.maxHp??body.maxHp??C.maxHp(body))));
     parts.push(this.statusLine('상태',unique.join(' · ')||'활동 가능'));
     if(mine&&me.tired)parts.push(this.statusLine('피곤함','싸움·숨기 판정 −2. 밤에 자면 풀립니다.'));
     if(mine&&me.bleeding)parts.push(this.statusLine('출혈','턴이 끝날 때 체력이 줄어듭니다. 지혈하면 멎습니다.'));
     if(mine&&v)parts.push(this.myActs(v));
   }
   const name=this.shownName(p,me);
   const hit=(v?.feed||[]).findLast(e=>e.kind==='combat'&&(e.woundSeen?e.woundSeen.id===p.id:
     e.target===p.id&&e.roll?.damage>0&&typeof e.roll.after==='number'&&(mine||e.text?.includes(name))));
   if(hit){
     const after=hit.roll?.after;
     const labels=hit.woundSeen?.text||(after===0?'쓰러짐':[after<=2?'깊은 상처':'다침',hit.text.includes('출혈')?'출혈':''].filter(Boolean).join(' · '));
     parts.push(this.statusLine((hit.time||'')+' · 직접 본 전투',labels));
   }
   return parts.join('')||'<p>확인한 상태가 없습니다.</p>';
 }
 personCard(p,me){
   const mine=p.id===me.id;
   const open=mine?this.foldedSelf!==this.statusKey('self',p.id):this.statusOpen===this.statusKey('player',p.id);
   return `<div class="roster-entry"><button class="person ${this.teamLook(p,me)} ${mine?'is-self':''} in-sight" data-do="roster-toggle" data-type="player" data-id="${E(p.id)}" aria-expanded="${open}"><span class="person-body"><span class="person-heading"><b class="player-label">${E(this.shownName(p,me))}${mine?' · 나':''}</b>${!mine?this.roleTag(p,me):''}</span></span></button>${open?this.statusPanel(this.playerStatus(p,me)):''}</div>`;
 }
 /* 2026-11-25: 묶인 장면 행동의 대상 칸 이름(NPC·사람·물건·집) */scenePickName(key,x,opts,v){const o=opts.find(a=>a[key]===x),lab=String(o?.label||x);if(key==='npc')return v.story?.npcs?.find(n=>n.id===x)?.name||lab.replace(/(에게)? ?(묻기|끌어들이기|협박하기|지혈|치료|곁에서 지키기|진료소로 부축|협박 쪽지 전달)$/,'').replace(/(을|를)$/,'').trim()||lab;if(key==='target')return v.strangers?.find(p=>p.id===x)?.name||v.aliases?.[x]||v.people.find(p=>p.id===x)?.displayName||v.people.find(p=>p.id===x)?.name||lab;if(key==='house')return x===v.me.id?'내 집':(v.people.find(p=>p.id===x)?.displayName||v.people.find(p=>p.id===x)?.name||lab)+'의 집';if(key==='artifact')return v.story?.artifacts?.find(a=>a.id===x)?.title||lab;if(key==='item')return lab.replace(/ 사기( · |$)/,'$1');return lab;}
 actionName(type){return ({traceGunshot:'총성이 난 집 조사',photograph:'사진 찍기',publish:'신문 만들기',scene:'현장에서 행동하기',buy:'물건 구매하기',evidence:'현장 수색',move:'이동하기',attack:'공격하기',give:'아이템 주기',investigate:'조사하기',observe:'주변 보기',hide:'숨기',unhide:'모습 드러내기',bandage:'지혈하기',heal:'치료하기',nurseCare:'간호사에게 치료받기',revive:'살리기',disguise:'변장하기',cover:'얼굴 가리기',uncover:'가리개 벗기',seize:'붙잡아 고발하기',guardPlayer:'곁에서 지키기',guardHouse:'남의 집 지키기',track:'추적하기',sleep:'잠자기',watch:'불침번 서기',shelter:'집 안에 숨기',searchOwnHouse:'내 집 수색하기'/* 2026-11-28 */,jail:'구금하기',recruit:'영입 제안',persuade:'협조 요청하기',wait:'기다리기',share:'증언하기',tamper:'흔적 손보기'})[type]||type;}
 pickerChoices(){/* 2026-11-24 다시 설계 2단계: 묶음 창 */if(String(this.actionPicker?.type||'').startsWith('group:')){const g=this.actionPicker.type;let opts=(this.options||[]).filter(a=>groupOf(a)===g);if(g==='group:scene')opts=opts.map((a,i)=>[a,i]).sort((x,y)=>sceneRank(x[0],this.now?.view?.me?.team)-sceneRank(y[0],this.now?.view?.me?.team)||x[1]-y[1]).map(x=>x[0]);const seen={};return opts.map(a=>{if(a.type==='hide')return {...a,_kind:'hide',_kindName:'이곳에 숨어 있기'};const sk=sceneKind(a);if(sk)return {...a,_kind:'scene:'+sk,_kindName:SCENE_KINDS[sk][0]};let name=a.type==='scene'?String(a.label||''):this.actionName(a.type);if(a.type==='scene'){seen[name]=(seen[name]||0)+1;if(seen[name]>1)name+=' #'+seen[name];}return {...a,_kind:a.type==='scene'?'scene:'+name:a.type,_kindName:name};});}/* 2026-11-24 사용자: 공격하기 하나에서 아이템과 대상을 고른다. NPC 공격·NPC 집 습격도 대상 목록에 */if(this.actionPicker?.type==='attack'){const all=this.options||[],list=[...all.filter(a=>a.type==='attack'),...all.filter(a=>a.type==='scene'&&a.verb==='attackNpc').map(a=>({...a,type:'attack',target:'npc:'+a.npc+(a.raid?':raid':''),_scene:a}))],raid=a=>!!(a.nightRaid||a.raid);/* 2026-11-25 마피아 밤 분석: 밤 습격 창 맨 위가 같은 곳의 사람(본거지에서는 같은 편)이었다 — 설명("밤에는 집")대로 집 습격을 맨 위로, 같은 곳의 사람은 그 뒤로(고를 수 있는 대상은 그대로, 집 습격은 밤에만 있어 낮 순서는 그대로) */return [...list.filter(raid),...list.filter(a=>!raid(a))];}return (this.options||[]).filter(a=>a.verb!=='attackNpc'&&a.type===this.actionPicker?.type&&(!this.actionPicker.sceneKey||a.sceneKey===this.actionPicker.sceneKey)&&(!this.actionPicker.eventId||a.eventId===this.actionPicker.eventId&&a.pathIndex===this.actionPicker.pathIndex));}
 pickerView(v){const q=this.actionPicker;if(q.epoch!==v.epoch||q.stage!==v.stage||v.ready||v.me.hp<=0){const late=!v.ready&&v.me.hp>0&&!v.me.used?.[q.slot]/* 2026-11-25: 이미 고른 칸이면 알리지 않음 */;this.actionPicker=null;/* 2026-11-25: 시간이 끝나 닫히면 알림 */if(late&&this.root&&typeof this.toast==='function')this.toast('시간이 끝나 고르던 행동은 반영되지 않았습니다.');return '';}
 let opts=this.pickerChoices(),kindHtml='';if(String(q.type).startsWith('group:')&&opts.length){const kinds=[...new Map(opts.map(a=>[a._kind,a])).values()];if(!kinds.some(a=>a._kind===q.kind))q.kind=kinds[0]._kind;kindHtml=`<!--kinds--><p class="pick-head">무엇을 합니까?</p><div class="place-list pick-list" role="radiogroup" aria-label="무엇을 합니까?">${kinds.map(a=>`<label class="place-opt ${q.kind===a._kind?'on':''}"><input type="radio" name="pick-kind" data-pick-field="kind" value="${E(a._kind)}" ${q.kind===a._kind?'checked':''}><b>${E(a._kindName)}</b><span>${sceneKind(a)?E(SCENE_KINDS[sceneKind(a)][1])+(opts.some(o=>o._kind===a._kind&&o.warn)?' · 대상에 따라 경고가 붙습니다':''):E(a.type==='scene'?(a.hint||''):this.actionTip(a.type,opts))+(a.warn?' · 경고 · '+E(a.warn):'')}</span></label>`).join('')}</div><!--/kinds-->`;opts=opts.filter(a=>a._kind===q.kind);}if(q.type==='scene'&&opts.length){q.sceneChoice=Math.max(0,Math.min(opts.length-1,Number(q.sceneChoice)||0));const a=opts[q.sceneChoice];return `<div class="overlay action-picker"><div role="dialog" aria-modal="true"><h2>${q.sceneKey==='forge'?'출입 기록 위조하기':E(a.label)}</h2><p class="win-clock" data-win-clock></p><label>무엇을 합니까?<select data-pick-field="sceneChoice">${opts.map((o,i)=>`<option value="${i}" ${i===q.sceneChoice?'selected':''}>${E(o.label)}</option>`).join('')}</select></label><p>${E(a.hint||'')}</p>${a.warn?`<p class="picker-warn">경고 · ${E(a.warn)}</p>`:''}<div class="picker-footer"><button data-do="cancel-picker">${a.warn?'그만둔다':'취소'}</button><button data-do="submit-picker" class="gold">${a.warn?'그래도 한다':q.slot==='small'?'작은 행동으로 하기':'큰 행동으로 선택'}</button></div></div></div>`;}if(!opts.length){this.actionPicker=null;return '';}
 const fields=[];const atk=q.type==='attack',atkName=x=>{const o=opts.find(a=>a.target===x);return String(o?.label||x).split(' · ')[0].replace(/ (공격|습격)$/,'');},atkSub=x=>{const o=opts.find(a=>a.target===x);return o?._scene?(o.raid?'NPC의 집에 들어가 공격':'NPC'):o?.nightRaid?'그 집에 들어가 공격':'';},WD={fist:'피해 1~2',club:'피해 2~3',knife:'피해 3~5 맞으면 출혈',pistol:'피해 9~10 맞으면 출혈'/* 2026-11-25 사용자: 무기 설명은 피해와 출혈만 */};const sk=String(q.type).startsWith('group:')&&opts.length&&opts.every(a=>sceneKind(a)&&sceneKind(a)===sceneKind(opts[0]))?sceneKind(opts[0]):null;if(sk){for(const key of SCENE_PICK_KEYS)if(opts.some(a=>a[key]))fields.push([key,sceneAsk(sk,key),x=>this.scenePickName(key,x,opts,v)]);}else{if(atk)fields.push(['weapon','무엇으로 공격합니까?',x=>({fist:'맨손으로 치기',club:'곤봉으로 치기',knife:'단검으로 찌르기',pistol:v.me?.hidden?'숨은 채 권총 쏘기':'권총 쏘기'})[x]/* 2026-11-28 사용자 "행동하기 단어만 잘 적고": 무기 이름 대신 하는 일 */||C.weapons[x]?.name||x],['target','누구를 공격합니까?',atkName]);if(!atk&&opts.some(a=>a.place))fields.push(['place','어디로 이동합니까?',x=>C.places[x]?.name||x]);if(!atk&&opts.some(a=>a.target))fields.push(['target','누구에게 합니까?',x=>v.strangers?.find(p=>p.id===x)?.name||v.aliases?.[x]||v.people.find(p=>p.id===x)?.name||'나']);if(!atk&&opts.some(a=>a.weapon))fields.push(['weapon','어떤 무기를 씁니까?',x=>C.weapons[x]?.name||x]);if(opts.some(a=>a.item&&a.type==='give')/* 2026-11-25: 묶음 창에서도 건넬 물건 칸 */)fields.push(['item','무엇을 건넵니까?',x=>x==='medicine'?'치료제':'붕대']);if(opts.some(a=>a.request))fields.push(['request','무엇을 부탁합니까?',x=>x==='bandage'?'붕대 한 개':'알고 있는 기록 한 건의 증언']);if(opts.some(a=>a.type==='tamper'))fields.push(['trace','어느 흔적입니까?',x=>opts.find(a=>a.trace===x)?.traceName||x],['mode','어떻게 손봅니까?',x=>({erase:'장화 자국 지우기',big:'크고 깊은 장화 자국으로 바꾸기',mid:'보통 크기의 장화 자국으로 바꾸기',small:'작고 얕은 장화 자국으로 바꾸기'})[x]||x]);}
 let form='';for(const [key,label,name] of fields){const values=[...new Set(opts.map(a=>a[key]).filter(Boolean))];if(!values.includes(q[key]))q[key]=q.type==='move'&&key==='place'?undefined:values[0];
  if(key==='place'&&q.type==='move'){
    form+=`<div class="place-list" role="radiogroup" aria-label="${label}">${values.map(x=>`<label class="place-opt ${q.place===x?'on':''}"><input type="radio" name="pick-place" data-pick-field="place" value="${E(x)}" ${q.place===x?'checked':''}><b>${E(name(x))}</b> <small>${E(placeDistance(v,x))}</small></label>`).join('')}</div>`;
    if(v.turn!==2)form+=destinationInfo(v,q.place);
    else form+=hiddenMoveWarning(v,q.place)+(PUBLIC_USE[q.place]?'<p>'+E(PUBLIC_USE[q.place])+'</p>':'');
    continue;
  }
  if(atk){form+=`<p class="pick-head">${label}</p><div class="place-list pick-list" role="radiogroup" aria-label="${label}">${values.map(x=>`<label class="place-opt ${q[key]===x?'on':''}"><input type="radio" name="pick-${key}" data-pick-field="${key}" value="${E(x)}" ${q[key]===x?'checked':''}><b>${E(name(x))}</b><span>${E(key==='weapon'?WD[x]||'':key==='place'&&v.bombPlaces?.includes(x)?(v.me?.team==='mafia'?'숨겨 둔 폭약':'찾은 폭약')/* 2026-11-28 사용자 "UI 시스템만 이해하기 쉽게" */:atkSub(x))}</span></label>`).join('')}</div>`;continue;}
  form+=`<label>${label}<select data-pick-field="${key}">${values.map(x=>`<option value="${E(x)}" ${q[key]===x?'selected':''}>${E(name(x))}</option>`).join('')}</select></label>`;}
 if(q.type==='photograph')form+='<p>큰 행동이 함께 처리되는 순간의 현장을 촬영합니다. 상대가 이동한다면 떠나기 직전의 모습이 남습니다. 보관한 사진은 아직 다른 사람에게 공개되지 않습니다.</p>';
 if(q.type==='attack'&&!opts.find(a=>a.weapon===q.weapon&&a.target===q.target)?._scene){const here=v.me.location,far=Object.keys(C.places).filter(k=>k!==here&&!C.places[k].secret);if(q.flee===undefined)q.flee=far[0];form+=`<label>싸움에서 이기면 어디로 달아날까요?<select data-pick-field="flee">${far.map(k=>`<option value="${k}" ${q.flee===k?'selected':''}>${E(C.places[k].name)}</option>`).join('')}<option value="stay" ${q.flee==='stay'?'selected':''}>달아나지 않고 남는다</option></select></label><p class="muted">공격을 본 사람이 둘 이상이면 그 자리에서 붙잡혀 달아나지 못하고, 다음 턴 큰 행동을 못 하며, 그 재판은 동의 없이 바로 열립니다.</p>`;}
 if(q.type==='attack')form+='<p class="muted">낮에는 같은 장소의 상대를 공격합니다. 밤의 집 습격은 찾아가기와 공격이 큰 행동 1회입니다. 공격에 대응한 뒤 살아남은 사람이 이동합니다. 공개 공격은 주변에 보이는 사람 1명당 -1, 최대 -3. 목격한 사람에게 공격 사실이 남습니다. 밤에는 어둠 -2, 잠든 상대에게는 +3. 숨은 자리에서 권총을 쏘면 -1이고 빗나가면 피해가 없습니다. 방탄복을 입은 상대는 피해 -2. 둘 이상이 한 집을 습격하면 이웃이 창밖으로 들어가는 사람 하나를 볼 수 있습니다(관찰 16, 한 사람 늘 때마다 +3).</p>';
 if(q.type==='buy')form+=`<table class="shop"><thead><tr><th>진료소에서 파는 물건</th><th>값</th><th>남은 수</th></tr></thead><tbody><tr><td>붕대 · 피를 멎게 하거나 상처를 싸맵니다</td><td>${v.cfg.bandagePrice}</td><td>${v.story?.stock??'?'}개</td></tr><tr><td>간호사 치료 · 큰 행동, 체력 +${v.cfg.nurseHeal??6}, 출혈 멎음</td><td>${v.cfg.nursePrice??2}</td><td>치료제 ${v.story?.medStock??'?'}개</td></tr></tbody></table><p class="muted">내 소지금 ${v.me.money} · 가진 붕대 ${v.me.items.bandage||0}개. 새 물자는 열차가 와야 들어옵니다. 치료제는 팔지 않습니다. 진료소 치료제는 간호사 치료에만 씁니다.</p>`;
 if(opts.some(a=>a.type==='give'))form+=`<p class="muted">가진 붕대 ${v.me.items.bandage||0}개 · 치료제 ${v.me.items.medicine||0}개.</p>`;
 if(sk){const c=opts.find(a=>fields.every(([key])=>a[key]===q[key]));if(c?.hint)form+=`<p class="pick-hint">${E(c.hint)}</p>`;}
 {const h=this.checkHint(String(q.type).startsWith('group:')?opts[0]?.type:q.type,v);if(h)form+=`<p class="check-preview">${E(h)}</p>`;}
 const chosen=opts.find(a=>fields.every(([key])=>a[key]===q[key]));return `<div class="overlay action-picker"><div role="dialog" aria-modal="true" aria-labelledby="picker-title"><small>${q.type==='move'&&this.freeMoveOpen(v)?'행동 소모 없음 · 바로 옮깁니다':q.slot==='small'?'작은 행동 · 나에게 즉시 결과':'큰 행동 · 결과는 모두 함께 처리'}</small><h2 id="picker-title">${E(GROUP_NAME[q.type]||this.actionName(q.type))}</h2><p class="win-clock" data-win-clock></p>${kindHtml}${form}<p class="picker-summary">${chosen?E(chosen.label):'가능한 대상을 선택하세요.'}</p>${chosen?.warn?`<p class="picker-warn">경고 · ${E(chosen.warn)}</p>`:''}<div class="picker-footer"><button data-do="cancel-picker">${chosen?.warn?'그만둔다':'취소'}</button>${q.type==='move'&&this.freeMoveOpen(v)?'<button data-do="stay-here">여기 머물기</button>':''}<button class="gold" data-do="submit-picker" ${chosen?'':'disabled'}>${q.type==='move'&&this.freeMoveOpen(v)?'이동하기':chosen?.warn?'그래도 한다':q.slot==='small'?'이 행동 하기':'큰 행동으로 선택'}</button></div></div></div>`;
 }
 personInfo(v){const p=[...v.people,...(v.strangers||[])].find(p=>p.id===this.selected),ghost=!!v.watchable&&!(p&&v.watchOnly==='mafia'&&p.team!=='mafia');if(!p)return `<div class="person-detail muted"></div>`;if(ghost&&p.id!==v.me.id){const w=v.watch?.id===p.id?v.watch:null;return `<div class="person-detail watch"><h3><span class="player-label">${E(this.shownName(p,v.me))}</span>이 보고 있는 장면${w?' · '+E(w.locationName):''}</h3>${w?(w.feed.length?w.feed.map(e=>`<article class="line ${e.kind==='speech'?'speech':'story'}"><small>${E(e.time||'')}</small><p>${e.kind==='speech'?'<b>'+E(e.name||'')+':</b> ':''}${this.richText(e.text)}</p></article>`).join(''):'<p class="muted">아직 본 장면이 없습니다.</p>'):'<p class="muted">장면을 불러오는 중입니다.</p>'}<button class="person-back" data-do="feed-tab" data-tab="story">이야기로 돌아가기</button></div>`;}const g=v.me.guesses[p.id]||{};
 const vitals=[p.team==='mafia'&&v.me.team==='mafia'&&p.id!==v.me.id?'같은 편':'',p.id===v.me.id?'나':''].filter(Boolean).join(' · ');
 return `<div class="person-detail ${this.teamLook(p,v.me)}"><h3><span class="player-label">${E(this.shownName(p,v.me))}</span>에 대해 아는 것</h3>${vitals?`<p class="person-vitals">${E(vitals)}</p>`:''}<p class="known-location">위치: ${p.location?E(C.places[p.location]?.name):p.lastSeen?E(C.places[p.lastSeen.place]?.name):'아직 확인하지 못함'}${!p.location&&p.lastSeen?`<small>마지막 목격 · ${E(p.lastSeen.time)}<br>현재도 그곳에 있는지는 확인되지 않았습니다.</small>`:''}</p>${p.role?`<p>확인 가능한 직업: ${C.roles[p.role].name}</p>`:''}<label>예상 직업<select id="guess-role"><option value="unknown">모름</option>${Object.entries(C.roles).filter(([id])=>!v.composition||v.composition.some(g=>g.roles.some(x=>x.role===id))).map(([id,r])=>`<option value="${id}" ${g.role===id?'selected':''}>${r.name}</option>`).join('')}</select></label><label>예상 진영<select id="guess-team"><option value="unknown">모름</option><option value="town" ${g.team==='town'?'selected':''}>시민</option><option value="mafia" ${g.team==='mafia'?'selected':''}>마피아</option></select></label><small>내 추측이며 다른 사람에게 공개되지 않습니다.</small><div class="facts">${v.me.known.filter(k=>k.about===p.id).slice(-8).reverse().map(k=>`<article><small>${E(k.time)} · ${E(k.source)} · ${k.kind==='claim'?'주장':'확인 기록'}</small><p>${this.richText(k.text)}</p>${v.me.hp>0&&!(v.turn===2&&v.me.team==='town')?`<button data-do="share" data-id="${k.id}">기록 ${v.me.known.indexOf(k)+1} 대화로 전하기</button>`:''}</article>`).join('')||'<p>확인한 사실이 없습니다.</p>'}</div>${p.will&&!this.live(p)&&!p.downed?`<button data-do="will" data-id="${p.id}">유언 읽기</button>`:''}<button class="person-back" data-do="feed-tab" data-tab="story">이야기로 돌아가기</button></div>`;}
 storyText(e){const text=this.storyTextRaw(e);return this.dialogue(e.kind==='check'?text.replace(' 이번 턴에는 인물 정보에서 체력과 상태를 볼 수 있습니다.',''):text);}
 storyTextRaw(e){
 const scenes={
 hall:'긴 의자 사이의 통로가 연단으로 이어집니다.',
 warehouse:'상자가 늘어선 좁은 통로 너머로 시야가 끊깁니다.',
 tavern:'탁자와 바가 시야를 나눕니다.',
 clinic:'진찰등 아래로 처치대가 드러나 있습니다.',
 chapel:'긴 의자 사이로 촛불이 보이고, 목소리는 돌벽에 울립니다.',
 home:'창문 너머로 눈 쌓인 길이 보입니다.'
 };
 const place=Object.entries(C.places).find(([,p])=>e.text===p.text||(e.kind==='scene'&&e.text.includes(' · '+p.name+'. ')));
 if(place)return scenes[place[0]];
 if(e.text.startsWith('외부와 연결된 길'))return '마을 밖으로 이어지는 길이 끊겼습니다. 경찰과 판사가 도착하기 전까지, 마을 안의 고발과 판결은 이곳에 모인 주민들의 몫입니다.\n주민들은 회관에서 고발과 투표로 마피아를 가려내기로 했습니다.'+e.text.split('했습니다. ').slice(-1)[0];
 if(e.kind==='combat')return e.text;
 if(e.roll&&Number.isFinite(e.roll.damage)){const r=e.roll;return e.text+' '+(r.damage===0?'대응이 공격의 충격을 모두 줄여 이번에는 체력을 잃지 않았습니다.':r.reduction>0?'방어가 피해 일부를 줄였지만, 남은 충격으로 체력이 감소했습니다.':'공격 판정이 대응을 넘어 피해를 그대로 받았습니다.');}
 return e.text;
 }
 trialDialog(v){return `<div class="overlay" data-trial-request><div class="trial-request" role="dialog" aria-modal="true" aria-labelledby="trial-title"><small>마을 회관 · 큰 행동</small><h2 id="trial-title">재판 신청하기</h2><p class="win-clock" data-win-clock></p><label>누구를 고발합니까?<select id="accused">${v.people.filter(p=>this.live(p)&&p.id!==v.me.id).map(p=>`<option value="${p.id}" ${this.trialTarget===p.id?'selected':''}>${E(p.name)}</option>`).join('')}</select></label><h3>내가 아는 기록에서 근거 선택</h3><p class="muted">최대 5개. 선택한 근거와 신청 이유는 모든 생존자에게 공고됩니다.</p><div class="evidence-select">${v.me.known.some(k=>!k.teamOnly)?v.me.known.filter(k=>!k.teamOnly).reverse()/* 2026-11-25: 최근 기록부터 */.map(k=>`<label class="fact-choice"><input type="checkbox" data-case-fact="${E(k.id)}" ${this.trialFacts?.has(k.id)?'checked':''}><span><small>기록 ${v.me.known.indexOf(k)+1} · ${E(k.time)} · ${E(k.source)}${(()=>{const kn=k.kind==='claim'?'전해 들은 주장':k.kind==='observed'?'직접 목격':'조사·문서 기록';return kn===k.source?'':' · '+kn;})()}</small>${this.richText(k.text)}</span></label>`).join(''):'<p>내 단서에 확인한 기록이 없습니다. 이유만 적으면 근거 미첨부 주장으로 접수됩니다.</p>'}</div><label>신청 이유<textarea id="reason" maxlength="300" rows="3" placeholder="선택한 근거가 왜 이 사람과 관련되는지 적으세요.">${E(this.trialReason||'')}</textarea></label><p>순서: ① 이 큰 행동이 처리될 때 신청이 접수되어 모두에게 공고 ② 결과 이야기 뒤 살아 있는 사람에게 동의·반대를 받음(생존자 ⅓ 동의가 모이면 열림, 모자라면 열리지 않음) ③ 재판 대화 3분(1분 뒤 25초 동안 아무도 말하지 않으면 끝) ④ 최종 변론·표결 2분(첫 30초는 최종 변론, 그 뒤 모두 표를 내면 바로 끝), 유죄가 무죄보다 많고 투표한 사람(기권 포함)의 과반이면 처형. 재판은 하루 1회, 밤 신청은 다음 날 낮에 동의를 받습니다.</p><div class="picker-footer"><button data-do="trial-cancel">취소</button><button data-do="file" class="gold">재판 신청하기</button></div></div></div>`;}
 consentDialog(v){const c=v.consent;if(!c)return '';if(c.caught)return `<div class="overlay consent-overlay"><section role="dialog" aria-modal="true" aria-labelledby="consent-title"><h2 id="consent-title">곧 재판을 엽니다</h2><p>${this.richText(c.notice||'현장에서 붙잡힌 사람의 재판은 동의를 모으지 않고 엽니다.')}</p><p>${this.richText(c.reason)}</p></section></div>`;return `<div class="overlay consent-overlay"><section role="dialog" aria-modal="true" aria-labelledby="consent-title"><small>공식 재판 신청 · 범인의 유무를 정하는 최종 표결이 아닙니다</small><h2 id="consent-title">이 재판을 여는 데 동의합니까?</h2><p class="win-clock" data-win-clock></p><p>신청자 <b>${this.personName(v.people.find(p=>p.id===c.by)?.name||c.byName,c.by)}</b> → 재판 대상 <b>${this.personName(v.people.find(p=>p.id===c.target)?.name,c.target)}</b></p><p>${this.richText(c.reason)}</p><h3>신청자가 제출한 근거</h3>${c.evidence?.length?c.evidence.map(k=>`<blockquote><small><b>[${k.kind==='claim'?'전해 들은 것':k.kind==='observed'?'직접 본 것':'직접 확인한 기록'}]</b> ${E(k.time)} · ${E(k.source)}</small><p>${this.richText(k.text)}</p></blockquote>`).join(''):'<p class="muted">첨부한 기록 없음 · 신청자의 주장만 제출됨</p>'}<p class="consent-count">열리려면 동의 ${c.needed}명 · 지금 동의 ${c.yes}명${c.yes>=c.needed?' → 열림':' · '+(c.needed-c.yes)+'명 더 필요'} (응답 ${c.responded} / ${c.total}명 · 반대 ${c.no})</p><p>동의가 필요한 수만큼 모이면 바로 열리고, 아니면 모두 응답하거나 1분이 끝나면 집계합니다.</p><div class="picker-footer"><button data-do="consent-no" data-id="${c.id}"${c.mine===false?' class="picked"':''}${c.mine===null?'':' disabled'}>반대</button><button class="gold${c.mine===true?' picked':''}" data-do="consent-yes" data-id="${c.id}"${c.mine===null?'':' disabled'}>동의</button></div>${c.mine===null?'':`<p><b>${c.mine?'동의':'반대'}로 응답했습니다.</b> 다른 사람의 응답을 기다립니다.</p>`}/* 2026-11-28 응답한 뒤에도 단추를 남기고 고른 것 강조 */<button data-do="consent-hide" data-id="${c.id}">창 접기</button></section></div>`;}

 syncText(v){const match=this.now.room+':'+this.now.round;if(match!==this.periodMatch){this.chosenPeriod=null;this.periodMatch=match;}const key=this.now.room+':'+this.now.round+':'+this.now.me;if(this.textRoom!==key){this.storyStick=true;this.chatStick=true;this.ackedStory=null;this.textRoom=key;this.typing.clear();this.feedTab='story';this.textInitial=true;}
 const narrated=new Set(v.feed.flatMap(e=>e.narratedIds||[]));const feed=v.feed.filter(e=>e.kind!=='environment');for(const e of feed){if(this.typing.has(e.i))continue;const chars=Array.from(e.kind==='speech'?this.speechText(e):this.storyText(e));const past=!!this.replay||e.i<(v.chapter?.from||0)||e.kind==='speech'||narrated.has(e.i)||this.textInitial&&v.elapsed>10;this.typing.set(e.i,{chars,n:past||e.who===v.me.id&&e.kind==='speech'?chars.length:0,next:0});}this.textInitial=false;
 const ids=new Set(feed.map(e=>e.i));for(const id of this.typing.keys())if(!ids.has(id))this.typing.delete(id);
 }
 feedHtml(v){if(['story','speech'].includes(this.feedTab))this.lastSpeechRead=Math.max(0,...v.feed.filter(e=>e.kind==='speech').map(e=>e.i));let events=this.periodEntries(v);
 const notice=this.feedTab==='story'?events.filter(e=>e.fuseNotice).at(-1):null;
 if(notice)events=events.filter(e=>e!==notice);
 if(this.feedTab==='speech')events=events.filter(e=>e.kind==='speech');else if(this.feedTab==='actions')events=events.filter(e=>e.kind!=='speech'&&(e.actionRecord===true||e.localEvent||['combat','confrontation','death','check'].includes(e.kind)));else {const narrated=new Set(v.feed.flatMap(e=>e.narratedIds||[]));events=events.filter(e=>!narrated.has(e.i)&&e.kind!=='speech');const active=events.findIndex(e=>{const t=this.typing.get(e.i);return !['speech','environment'].includes(e.kind)&&t&&t.n<t.chars.length;});if(active>=0)events=events.filter((e,i)=>i<=active||['speech','environment'].includes(e.kind));}
 const banner=notice?'<p class="fuse-notice" role="status">'+E(notice.text)+'</p>':'';
 return banner+(events.length?this.grouped(events,e=>this.line(e,this.feedTab!=='story')):banner?'':`<p class="empty-record">${this.feedTab==='speech'?'이 시간대에 들은 채팅이 없습니다.':'이 시간대에 확인한 기록이 없습니다.'}</p>`);
 }
 /* 2026-11-23 새 방향: 시간·장소는 바뀔 때만 제목으로 한 번 */grouped(events,fn){let last='',place='';return events.map(e=>{place=e.place||place;const h=e.time+(place?' · '+(C.places[place]?.name||''):'');const head=h!==last?`<h4 class="feed-head">${E(h)}</h4>`:'';last=h;return head+fn(e);}).join('');}
 recordPeriod(v){
  const {current,sorted}=logTimeline(v);
  const selected=sorted.find(p=>p.label===this.chosenPeriod)||current;
  return {current,selected,sorted,index:sorted.indexOf(selected)};
 }
 periodNav(v){
  const {selected,sorted,index}=this.recordPeriod(v);
  return `<div class="period-nav" role="group" aria-label="시스템 기록과 채팅 시간대"><button type="button" data-do="record-earlier" aria-label="이전 시간대" ${index===0?'disabled':''}>〈</button><strong aria-live="polite">${E(selected.label)}</strong><button type="button" data-do="record-later" aria-label="다음 시간대" ${index===sorted.length-1?'disabled':''}>〉</button></div>`;
 }
 changePeriod(v,direction){
  const {current,sorted,index}=this.recordPeriod(v);
  const next=sorted[index+direction];
  if(!next)return;
  if(this.replay?.playing)this.replay.stop();
  this.chosenPeriod=next.label===current.label?null:next.label;
  this.render();
  for(const id of ['story-scroll','chat-scroll']){const box=this.el(id);if(box)box.scrollTop=0;}
  this.storyStick=this.chatStick=!this.chosenPeriod;
 }
 periodEntries(v){
  const {current,selected}=this.recordPeriod(v);
  return v.feed.filter(e=>{
   const period=logPeriod(e.time,e.epoch!=null && e.epoch===v.epoch && v.turn===1?2:1);
   return (period?.label||current.label)===selected.label;
  });
 }
 chatHtml(v){const ev=this.periodEntries(v).filter(e=>e.kind==='speech');return ev.length?ev.map(e=>this.line(e,true)).join(''):'<p class="empty-record">이 시간대에 들은 채팅이 없습니다.</p>';}
 updateStory(){if(this.composing)return;const cb=this.el('chat-scroll');if(cb&&this.now?.view){const ce=this.chatStick!==false;cb.innerHTML=this.chatHtml(this.now.view);if(ce)cb.scrollTop=cb.scrollHeight;}if(this.feedTab==='person')return;const box=this.el('story-scroll');if(!box||!this.now?.view)return;const top=box.scrollTop,end=this.storyStick!==false;box.innerHTML=this.feedHtml(this.now.view);box.scrollTop=end?box.scrollHeight:top;}
 line(e,history=false){const t=this.typing.get(e.i),complete=history||!t||t.n>=t.chars.length,text=history?(e.kind==='speech'?this.speechText(e):this.storyText(e)):t?t.chars.slice(0,t.n).join(''):this.storyText(e);const where=e.channel==='public'?' · 전체':e.place?` · ${C.places[e.place]?.name||''}`:'';
 if(e.kind==='speech')return `<div class="speech ${e.dead?'dead-chat':''}"><small>${E(e.time+where)}</small><p>${e.channel==='public'?'<b class="tag">[전체]</b> ':''}<span class="speaker ${this.isNpcSpeech(e)?'said-npc':'said-player'}">${this.now?.view?.people?.some(p=>p.id===e.who)?this.personName(e.name,e.who):this.richText(String(e.name||'').replace(/ · NPC$/,''))}${e.dead?' · 사망자':''}:</span> ${this.richText(text)}</p></div>`;
 return `<article class="line ${e.kind==='ending'?'ending-entry':E(e.kind)} ${!complete?'is-typing':''}" data-story-id="${e.i}"><small>${E(e.time+where)}</small><p>${(()=>{const tg=e.tag||({trial:'재판',notice:'알림',check:'결과',death:'사망',ending:'결말',environment:'상황',combat:'싸움'})[e.kind];return tg?`<b class="tag">[${E(tg)}]</b>`:'';})()}<span class="typed-text" data-type-id="${e.i}">${this.richText(text,this.storyText(e))}</span></p><span class="typing-caption" ${complete?'hidden':''}></span><div class="after-story" ${complete?'':'hidden'}>${this.observationResult(e)}${e.noteGuide?'<p class="note-guide">방금 본 장면이 내 단서에 남았습니다. 재판을 신청할 때 근거로 고를 수 있습니다.</p>':''}${e.roll?`<details><summary>판정 내역</summary>${this.roll(e.roll)}${e.roll.dialogue?'<p>'+E(e.roll.dialogue)+'</p>':''}${e.roll.before!==undefined?`<br>체력 ${e.roll.before} → ${e.roll.after}`:''}</details>`:''}${e.newspaper?`<button data-do="newspaper" data-id="${e.newspaper}">신문 펼치기</button>`:''}${e.photo?`<button data-do="photo" data-id="${e.photo}">찍은 사진 보기</button>`:''}${e.kind==='death'?`<button data-do="will" data-id="${e.who}">유언 읽기</button>`:''}</div></article>`;
 }
 acknowledgeStory(){if(this.watchAll)return;const v=this.now?.view;if(!v||v.readingStep!=='text'||v.ai.pending)return;const entries=v.feed.filter(e=>!['speech','environment'].includes(e.kind));if(entries.some(e=>{const t=this.typing.get(e.i);return t&&t.n<t.chars.length;}))return;const last=entries.at(-1)?.i||0,token=this.textRoom+':'+last;if(this.ackedStory===token)return;this.ackedStory=token;this.engine.room.act({type:'text-shown',last}).then(r=>{if(r?.ok===false)this.ackedStory=null;}).catch(()=>{this.ackedStory=null;});}
 advanceText(){if(this.composing)return;if(!this.now?.view||document.hidden||performance.now()<(this.nextStoryAt||0))return;const active=[...this.typing].find(([,t])=>t.n<t.chars.length);if(!active)return;const [id,t]=active,now=performance.now();if(this.feedTab==='story'&&!this.root.querySelector(`[data-type-id="${id}"]`)&&this.now.view.feed.find(e=>e.i===id)?.kind!=='speech'){const box=this.el('story-scroll');if(box)this.updateStory();return;}if(now<t.next)return;const ch=t.chars[t.n++];t.next=now+(/[.!?。]/.test(ch)?160:/[,，]/.test(ch)?75:25);const span=this.root.querySelector(`[data-type-id="${id}"]`);if(span&&this.feedTab==='story'){const box=this.el('story-scroll'),follow=box&&this.storyStick!==false;span.innerHTML=this.richText(t.chars.slice(0,t.n).join(''),t.chars.join(''));if(this.typingSound&&/[^\s.,!?]/.test(ch))this.sound.typeClick();if(follow)box.scrollTop=box.scrollHeight;}
 if(t.n===t.chars.length){this.nextStoryAt=now+900;if(this.feedTab==='story'){const article=span?.closest('article');article?.classList.remove('is-typing');const caption=article?.querySelector('.typing-caption');if(caption)caption.hidden=true;const after=article?.querySelector('.after-story');if(after)after.hidden=false;setTimeout(()=>{if(this.now?.view&&this.feedTab==='story'){const box=this.el('story-scroll');if(box)this.updateStory();}},900);}}
 }
 revealText(){const entry=[...this.typing].find(([,t])=>t.n<t.chars.length);if(entry){entry[1].n=entry[1].chars.length;this.render();}}


 checkHint(type,v){return ({observe:'관찰 판정: d10 + 관찰 + 시야. 실제로 숨어 있는 상대의 은신과 비교합니다. 고정 난이도는 없으며 상대 은신 합계를 초과하면 발견합니다. 상대 수와 수치는 비공개입니다. 주변 보기는 공격 보정을 주지 않습니다. 숨은 사람을 찾지 못하면 이번 시간대에 이곳을 떠난 사람과 간 곳이 보입니다. 숨은 사람을 찾지 못했다고 아무도 숨어 있지 않다는 뜻은 아닙니다. 판정과 상관없이 가장 최근의 낮(낮에는 전날 낮, 밤에는 그날 낮)에 이곳에 있던 사람(아무도 없었으면 그것도)을 내 단서에 기록합니다.',evidence:'현장 수색: 이 장소에 남은 단서와 흔적을 살핍니다(d10 + 관찰 ≥ 12). 알아낸 것은 내 단서에 남고, 재판을 신청할 때 근거로 낼 수 있습니다. 범행 흔적이 있으면 성공할 때 범인의 장화 자국 크기와 무기를, 실패해도 무기 흔적을 남깁니다(집에서는 그 집의 흔적만). 새 단서가 없으면 오늘 이곳에 찍힌 발자국을 살핍니다. 발자국도 없으면 작은 행동이 쓰이지 않습니다.',investigate:'조사하기: 내 d10 + 관찰 + 시야(보안관·조언자는 +3) 대 상대 d10 + 은신의 대결입니다. 내가 더 높아야 성공하고, 같으면 실패입니다. 대결이라 주사위와 능력치는 보이지 않고 어느 정도 이겼는지만 보입니다. 성공하면 이번 턴 동안 그 사람의 체력과 상태가 보입니다. 상처와 싸움의 흔적, 장화 크기는 단서에 남습니다. 실패해도 장화 크기는 압니다. 내 단서에 남긴 범행 흔적이 있으면 장화 자국과 맞는지 함께 적습니다.',hide:'숨기: d10 + 은신 + 엄폐·밝기·밤 ≥ 12. 숨는 모습을 본 사람에게는 계속 보입니다.',bandage:'지혈: d10 + 치료 + 환경(진료소 +2, 밤 -2) ≥ '+v.cfg.medicalDifficulty+'. 붕대 사용: 두 주사위 중 높은 값 / 없음: 낮은 값. 체력 회복 없음.',recruit:'익명 쪽지로 합류를 제안합니다. 상대가 직접 수락해야 진영이 바뀌며, 수락하기 전에는 보낸 사람의 이름을 알 수 없습니다.',track:'추적: 같은 곳에 보이는 사람의 뒤를 밟습니다(탐정은 다른 곳에 있는 사람도). 행동이 처리될 때 내 은신과 상대의 관찰을 맞붙입니다. 이기면 숨은 채 따라가서 그 사람이 이번 턴에 무엇을 했는지 봅니다. 지면 놓치고, 상대는 누가 따라붙었는지 알아챕니다. 서로 뒤를 밟으면 둘 다 알아챕니다. 추적으로 숨은 상태는 다음 턴에 풀립니다. 밤에는 쓸 수 없습니다.',jail:'구금: 전투 판정 대 상대 은신 판정(빠져나가기). 동률이면 구금하지 못합니다.',move:'이동 조건을 확인해 처리합니다. 이동 자체에는 주사위를 굴리지 않습니다.',buy:'소지금과 장소 조건을 확인합니다. 구매에는 주사위를 굴리지 않습니다.',give:'소지품과 같은 장소 여부를 확인해 큰 행동으로 전달합니다.'})[type]||'';}
 /* 판결 장면(2026-11-18): 유죄면 처형대, 무죄면 열린 문. 10초 동안 시간이 멈춘다 */verdictScene(v){const d=v.verdict,g=d.guilty,pp=(n,a,b)=>globalThis.NoirNarrative?.particle?globalThis.NoirNarrative.particle(n,a,b):n+a,who=pp(String(d.name),'은','는');const key=d.name+':'+v.day+':'+d.yes+':'+d.no;if(this.verdictPlayed!==key){this.verdictPlayed=key;if(g)this.sound?.hang?.();}
  return `<div class="overlay verdict-overlay" role="dialog" aria-modal="true" aria-label="판결"><section><div class="verdict-photo ${g?'guilty':'released'}" role="img" aria-label="${g?'처형대로 이끌려 가는 피고':'회관 문을 나서는 피고'}"></div><h2>${g?'유죄':'무죄'} · ${E(d.name)}</h2><p>유죄 ${d.yes} · 무죄 ${d.no}${d.abstain?' · 기권 '+d.abstain:''}</p><p>${g?E(who)+' 회관 밖 처형대로 이끌려 갑니다. 목에 밧줄이 걸리고, 발판이 빠집니다. 둔탁한 소리가 광장에 울리고, 밧줄이 천천히 흔들립니다.':'피고 앞을 막고 있던 사람들이 길을 비킵니다. 회관 문이 열리고, '+E(who)+' 다시 주민들 사이로 걸어 나갑니다.'}</p><small>판결 장면 · 잠시 시간이 멈춥니다</small></section></div>`;}
 roll(r){if(r.kind==='contest'){/* 2026-11-18: 대결은 어느 정도 이겼는지만 */const how=m=>m>=5?'크게':m>=3?'여유 있게':'아슬아슬하게',res=r.tie?'막상막하':r.side==='watcher'?`시도한 쪽이 ${how(r.margin)} ${r.actorWon?'이김':'밀림'}`:`${how(r.margin)} ${r.won?'이김':'밀림'}`;return `<div class="check-breakdown"><b>${E(r.label||'대결')} · ${res}</b>${r.damage!==undefined?'<br>피해 '+r.damage:''}<br><small>대결 판정은 주사위와 능력치를 보이지 않고, 어느 정도 이겼는지만 보입니다.</small></div>`;}if(r.kind==='opposed')return `<b>시도 ${r.actor.secret?'비공개':r.actor.total} : 대응 ${r.opponent.secret?'비공개':r.opponent.total} ·${r.success?'성공':r.tie?'동률 · 현상 유지':'실패'}</b><br>${this.roll(r.actor)}<hr>${this.roll(r.opponent)}`;
 if(r.kind==='check'&&r.secret)return `<div class="check-breakdown"><b>${E(r.label||C.stats[r.statKey]+' 판정')}</b><br>상대의 주사위와 능력치는 보이지 않습니다.</div>`;
 if(r.kind==='check')return `<div class="check-breakdown"><b>${E(r.label||C.stats[r.statKey]+' 판정')} ${r.success===null?'':r.success?'· 성공':'· 실패'}</b><br>d10 ${r.rolls.length>1?'['+r.rolls.join(', ')+'] 중 '+(r.edge>0?'높은':'낮은')+' 값 ':''}(${r.roll}) + ${r.statKey?E(C.stats[r.statKey])+' '+r.stat+' + ':''}환경 ${r.env} = <strong>${r.total}</strong>${r.difficulty!==null?' / 목표 난이도 '+r.difficulty+' 이상이면 성공':''}<br>${r.terms.length?r.terms.map(t=>E(t.label)+' '+(t.value>0?'+':'')+t.value).join(' · '):'별도 환경 보정 없음'}${r.edgeReason?'<br>'+E(r.edgeReason):''}${r.hiddenComparison?'<br><b>비교 기준: 내 합계 &gt; 상대 은신 합계</b><br>고정 난이도가 없는 비교 판정입니다. 상대의 수·은신 수치는 비공개입니다.':''}</div>`;
 if(r.damage!==undefined&&r.attack===undefined)return `피해 ${r.damage}. 공격자의 세부 판정은 공개되지 않습니다.`;return r.attack!==undefined?`공격 d10(${r.attackRoll}) + 전투 ${r.attackStat} + 환경 ${r.env} = ${r.attack}<br>대응 d10(${r.defenseRoll}) + ${r.defenseType==='block'?'전투':'은신'} ${r.defenseStat} + 환경 ${r.defEnv} = ${r.defense}<br>피해 ${r.base?r.base+' + ':''}d${r.die}(${r.raw}) + 전투 보정 ${r.bonus} − 대응 감소 ${r.reduction}${r.armor?' − 방탄복 '+r.armor:''}${r.minimumDamage?' · 권총 명중 최소 '+r.minimumDamage+' 적용':''} → ${r.damage}<br>${E(r.envReason)} · ${E(r.defReason)}`:`합계 ${r.total} / 난이도 ${r.difficulty}`;}
 moveDraft(v) {
   const d=this.destination;
   return d && d.seat===v.me.id && d.epoch===v.epoch && d.day===v.day && d.turn===v.turn ? d : null;
 }
 placePhoto(v,key,caption,house=v.me.alley?null:(v.myHouse||v.me.houseId||v.me.id)) {
   const place=C.places[key];
   if(!place)return '';
   const collapsed=v.mineBlocked&&key==='warehouse';
   let src='/project/assets/destinations/'+encodeURIComponent(key)+'.webp';
   if(place.secret)src='/project/assets/hideout.png';
   if(collapsed)src='/project/assets/mine-blocked.jpg';
   if(v.turn===2){
     const nightPlace=collapsed?'mine-blocked':place.secret?'hideout':key;
     src='/project/assets/night/'+encodeURIComponent(nightPlace)+'.webp';
   }
   const ownRoom=key==='home'&&house===v.me.id;
   const type='scene-image place-scene';
   const night=v.turn===2?' night':'';
   const blocked=collapsed?' mine-blocked':'';
   return `<figure class="${type}${night}${blocked}">${ownRoom?'<span class="house-interior" role="img" aria-label="내 집 안"></span>':`<img src="${E(src)}" alt="">`}<figcaption class="scene-caption">${E(caption)}</figcaption></figure>`;
 }
 moveDeck(v) {
   const me=v.me;
   if(me.hp<=0||me.downed||me.masked)return '<p>다른 사람들이 갈 곳을 정하고 있습니다.</p>';
   const done=v.myMove!==undefined||v.ready;
   const draft=this.moveDraft(v),preview=this.replay&&draft;
   const recorded=done&&!preview,place=recorded?(v.myMove??''):draft?.place,house=recorded?v.myMoveHouse:draft?.house;
   const off=done&&!this.replay?' disabled':'', houses=place==='home'?this.homeList(v):[];
   const houseName=houses.find(h=>h.id===house)?.name;
   const staying=place==='';
   const title=staying?'여기 머물기':C.places[place]?.name;
   const photoKey=place||me.location;
   const photoPlace=C.places[photoKey];
   const current=place===undefined||staying;
   const label=current?this.currentPlaceName(v):(houseName||photoPlace?.name||'');
   const caption=(preview?'관전 중 고른 곳 · ':current?'지금 위치 · ':'')+label;
   const photo=this.placePhoto(v,photoKey,caption,current?undefined:(house||null));
   const button=(key,name,action,selected)=>`<button data-do="${action}" data-place="${E(key)}" class="${selected?'picked':'destination'}" aria-pressed="${selected}"${off}>${E(name)}</button>`;
   const regions=Object.entries(C.places).filter(([,p])=>!p.secret).map(([key,p])=>{
     const here=key===me.location && key!=='home';
     return button(here?'':key,p.name, key==='home'?'move-home':'move-choice',place===(here?'':key))+' <small>'+E(placeDistance(v,key))+'</small>';
   });
   if(me.location==='home'||C.places[me.location]?.secret)regions.push(button('','여기 머물기','move-choice',staying));
   const chooseHouse=place==='home'&&!recorded?`<div class="destination-houses"><b>방문할 집</b>${houses.map(h=>`<button data-do="pick-house" data-house="${E(h.id)}" aria-pressed="${h.id===house}">${E(h.name)}</button>`).join('')}</div>`:'';
   const confirm=moveConfirmation(place);
   const info=place===undefined?'':destinationInfo(v,place,preview?'관전 중 고른 곳 · ':'');
   const selectedInfo=info?'<div class="destination-details">'+info+chooseHouse+'</div>':'';
   let detail=place===undefined?(v.cfg?.moveSeconds??15)+'초 안에 정하지 않으면 여기 머뭅니다.':'';
   if(recorded)detail=staying?'지금 자리에 머물기로 했습니다.':(houseName||title)+' 쪽으로 가기로 했습니다.';
   return `${photo}<section class="destination-panel" aria-label="이동 장소"><h2>어디로 이동할까요?</h2><div class="destination-list">${regions.map(row=>'<div>'+row+'</div>').join('')}</div><div class="destination-bottom">${selectedInfo}<div class="destination-footer"><p>${E(detail)}</p><button data-do="confirm-move" ${done||this.watchAll||place===undefined||place==='home'&&!house?'disabled':''}>${E(confirm)}</button></div></div></section>`;
 }
 voteOptions(v) {
   const t=v.trial, eligible=v.me.id!==t.target && v.me.hp>0 && !v.me.masked;
   const labels=[['guilty','유죄'],['innocent','무죄'],['abstain','기권']];
   return '<div class="vote-options">'+labels.map(([key,label])=>{
     const count=t.counts?.[key];
     const control=eligible?`<button data-do="vote" data-vote="${key}"${t.vote===key?' class="picked"':''}>${label}</button>`:`<span>${label}</span>`;
     return `<span class="vote-option">${control}<strong class="vote-count">${Number.isInteger(count)?count+'표':'—'}</strong></span>`;
   }).join('')+'</div>'+(t.counts?'':'<small>이 장면에는 집계 기록이 없습니다.</small>');
 }
 homeList(v){const me=v.me;return [{id:me.id,name:'내 집'},...(v.people||[]).filter(p=>p.id!==me.id).map(p=>({id:p.id,name:p.name+'의 집'+(p.alive===false?' (숨짐)':'')}))].filter(h=>h.id!==v.myHouse);}
 homeDeck(v){return '<p>주택가 · 어느 집으로 갑니까?</p>'+this.homeList(v).map(h=>`<label class="place-opt"><b>${E(h.name)}</b></label>`).join('');}
 nightChoices(v){
  const choice=v.me.nightChoice;
  if(!choice||v.turn!==2||choice.epoch!==v.epoch)return '';
  const destination=C.places[choice.to].name;
  const actions=[choice.moved?'이동 · '+destination:destination+'에 머물기'];
  const small=choice.lastSmall||v.smallTaken;
  if(small)actions.push((small.label||this.actionName(small.type))+(small.refunded?' (행동 돌려받음)':''));
  if(v.plans)actions.push(v.plans.type==='wait'?'큰 행동 대기':this.describe(v.plans,v));
  return '<p class="night-choices"><b>이번 밤 선택</b> · '+actions.map(E).join(' → ')+'</p>';
 }
 freeMoveOpen(v){const me=v.me;return (v.turn===2?me.team==='mafia':true)&&['small','plan'].includes(v.stage)&&me.hp>0&&me.nightMoveEpoch!==v.epoch&&!v.ready&&!(v.turn!==2&&v.moveDone===v.epoch);}
 slot(v){if((v.turn===2&&v.me.team==='town'||v.stage==='repick')&&this.actionSlot!=='big')this.setSlot('big',false);const key=this.now.room+':'+this.now.round+':'+v.epoch;if(this.actionEpoch!==key){this.actionEpoch=key;this.actionSlot=v.turn===2&&v.me.team==='town'||v.me.used.small?'big':'small';this.smallWasUsed=v.me.used.small;this.slide=null;}else if(v.me.used.small&&!this.smallWasUsed){this.setSlot('big',false);this.smallWasUsed=true;}return this.actionSlot||'small';}
 setSlot(slot,draw=true){if(slot!==this.actionSlot){this.slide={from:this.actionSlot||'small',to:slot,at:performance.now()};this.actionSlot=slot;}if(draw)this.render();}
 animateSlide(){const track=this.root.querySelector('.action-track');if(!track||!this.slide)return;const passed=performance.now()-this.slide.at;if(passed>=360)return;const a=track.animate([{transform:this.slide.from==='big'?'translateY(-50%)':'translateY(0)'},{transform:this.slide.to==='big'?'translateY(-50%)':'translateY(0)'}],{duration:360,easing:'cubic-bezier(.22,.75,.25,1)',fill:'both'});a.currentTime=passed;/* 끝나면 지워서 칸 위치를 CSS(show-big)가 정하게 한다 */a.onfinish=()=>a.cancel();}
 /* 현장의 일·인물·물건에 하는 일(옛 이름 이어서 행동하기)은 같은 종류를 한 버튼으로 묶는다. 하나뿐이면 그 행동 이름을, 여럿이면 묶음 이름과 가짓수를 보인다(2026-11-16) *//* 2026-11-25 새 방향: 행동 버튼에 마우스를 올리면 보이는 설명 */actionTip(type,opts){const T={attack:'아이템(맨손·곤봉·단검·권총 중 가진 것)과 대상(같은 곳의 사람·NPC, 밤에는 집)을 골라 공격합니다. 맨손·곤봉은 타박상(치료해도 2일), 단검·권총은 베인 흔적·총상(치료하면 사라짐)을 남기고, 맨손은 소리가 나지 않습니다.',track:'상대를 몰래 따라가 이번 때 무엇을 했는지 알아냅니다. 탐정은 다른 곳에 있는 사람도 고를 수 있습니다. 놓쳐도 어디로 갔는지는 봅니다. 들키면 상대가 알아챕니다.',guardPlayer:'같은 곳의 사람 곁을 지켜, 그 사람을 노린 공격을 대신 막습니다.',jail:'같은 곳의 사람을 몸싸움으로 붙듭니다. 성공하면 그 사람은 다음 턴 큰 행동을 못 합니다.',recruit:'같은 곳의 사람에게 같은 편이 되자고 제안합니다.',tamper:'우리 편이 남긴 범행 흔적의 장화 자국을 밤에 몰래 지우거나 다른 크기로 바꿉니다. 이미 내 단서에 적어 둔 사람의 기록은 바뀌지 않습니다.',investigate:'같은 곳의 사람을 조사합니다. 성공하면 이번 턴에만 그 사람의 체력과 상태를 봅니다. 실패해도 장화 크기는 알 수 있습니다. 내 단서에 남긴 범행 흔적의 장화 자국과 맞는지도 알 수 있습니다. 조사당한 사람에게는 알림이 가지 않습니다(같은 곳에 있으니 서로 보이기는 합니다).',bandage:'피를 흘리는 사람을 붕대로 지혈합니다(치료 판정, 붕대 1개 씀). 진료소에서나 의사가 하면 체력도 2 오릅니다.',nurseCare:'진료소에서 간호사에게 치료받습니다. 소지금 2를 내고 진료소 치료제 1개를 써서 체력 +6, 출혈도 멎습니다. 진료소 치료제는 판마다 3개뿐입니다.',heal:'의사만 할 수 있습니다. 치료제로 체력을 회복시킵니다.',revive:'의사만 할 수 있습니다. 쓰러져 죽어 가는 사람을 살려 봅니다. 성공하면 체력 1로 일어납니다.',disguise:'얼굴을 가리거나 다른 사람으로 꾸며 정체를 숨깁니다.',observe:'주변을 살펴 숨어 있는 사람(판정)과 조금 전 떠난 사람, 지난 낮에 이곳에 있던 사람(늘 보임)을 봅니다. 숨은 사람을 못 찾았다고 아무도 없다는 뜻은 아닙니다.',hide:'엄폐물 뒤에 숨습니다. 들키지 않으면 다른 사람이 당신을 보지 못합니다.',unhide:'숨기를 풀고 모습을 드러냅니다.',evidence:'이 장소의 흔적과 증거를 수색합니다(관찰 판정). 범행 흔적이 있으면 범인의 장화 자국 크기와 무기(실패해도 무기)를, 없으면 오늘 다녀간 사람의 발자국을 봅니다.',give:'같은 곳의 사람에게 붕대나 치료제를 건넵니다.',share:'수첩의 기록 하나를 같은 곳 사람들에게 증언합니다.',photograph:'사진기로 이 장면을 찍습니다. 사진은 의심하기 어려운 증거가 됩니다.',publish:'찍은 사진과 기사로 신문을 냅니다.',buy:'물건을 삽니다.',move:'다른 장소로 옮깁니다.',wait:'이번에는 아무것도 하지 않습니다.',sleep:'잠: 피곤했으면 피곤함이 풀리고 줄었던 체력이 두 배로(최대 10) 돌아옵니다. 피곤하지 않으면 습격·출혈이 없을 때 체력 1 회복. 습격당하면 잠든 채라 습격자의 공격 판정 +3. 피곤함은 잠을 잔 그 밤이 끝난 뒤 풀립니다.',watch:'불침번: 습격해 오면 전투로 맞서 겨룹니다(나 +2, 습격자는 밤이라 -2). 이기면 쫓아내고, 맨얼굴인 습격자는 얼굴을 봅니다. 다음 날 피곤함(체력 절반, 최대 체력 5, 싸움·숨기 판정 -2 · 잠을 잔 밤이 끝나면 풀림).',shelter:'숨기: 습격자의 관찰(밤 -2, 좁은 집 +2)이 내 은신을 넘어야 공격할 수 있습니다. 다음 날 피곤함(체력 절반, 최대 체력 5, 싸움·숨기 판정 -2 · 잠을 잔 밤이 끝나면 풀림).',searchOwnHouse:'내 집에 설치된 폭약을 찾으면 즉시 해제합니다. 수색 중에도 습격을 받을 수 있습니다. 다음 날 피곤함(체력 절반, 최대 체력 5, 싸움·숨기 판정 -2 · 잠을 잔 밤이 끝나면 풀림).'/* 2026-11-28 */,guardHouse:'남의 집 지키기: 그 집에 습격이 오면 문 앞에서 대신 맞섭니다(나 +2, 퇴역군인은 +2 더, 보안관은 +1 더, 집주인은 모름). 다음 날 피곤함(체력 절반, 최대 체력 5, 싸움·숨기 판정 -2 · 잠을 잔 밤이 끝나면 풀림).',cover:'천과 모자로 얼굴을 가립니다. 본인과 같은 곳에서 보는 사람에게는 "얼굴 가림 N"으로 보입니다. 누군지 모르면 그 번호만으로 재판을 신청할 수 없습니다.'};return T[type]||opts?.find(a=>a.type===type&&a.hint)?.hint||'';}
 sceneTip(a){const S={take:'숨긴 폭약을 꺼내 품에 넣습니다. 보는 사람이 있으면 누가 꺼냈는지 압니다.',secure:'품의 폭약을 회관에 맡겨 봉인합니다.',bury:'품의 폭약을 종탑 아래 묻어 숨깁니다.',cart:'품의 폭약을 갱도 수레에 숨깁니다.',arm:'이곳에 폭약을 설치하고 불을 붙입니다. 장소는 다음 날 낮이, 남의 집은 다음 때가 끝날 무렵 터지고, 그때 이곳에 있는 사람은 모두 죽습니다.',disarm:'도화선을 끊고 폭약을 회수합니다(관찰 판정).',protect:'도일 편에 서서 협박이 잘 통하지 않게 합니다.',threaten:'도일에게 노조를 넘기라고 협박합니다(설득 판정).',disclose:'도일에게 협박을 공개하자고 설득합니다.',withdraw:'도일에게 노조 지지를 거두자고 설득합니다(설득 12).',blastOpen:'품의 폭약 1개로 막힌 통로를 열어 갇힌 광부를 구합니다. 광부가 한 번 당신 곁을 지킵니다.',incident:'이 장소에서 벌어진 일에 끼어듭니다. 누르면 고를 수 있는 일과 설명이 나옵니다.','story-action':'사람이나 물건에 하는 일입니다. 누르면 고를 수 있는 일과 설명이 나옵니다.'};const k=String(a.sceneKey||'');return (['story-action','incident'].includes(k)?S[k]:'')||a.hint||S[k]||(k.startsWith('search:')?'단서가 가리키는 자리를 살펴 숨긴 폭약을 찾습니다(관찰 판정, 그 자리를 가리키는 단서가 많을수록 쉬움).':'')||(String(a.label||'').includes(' · ')?String(a.label).split(' · ').slice(1).join(' · '):'');}
 sceneGroupLabel(a,opts){if(a.sceneKey==='forge')return '출입 기록 위조하기';const base=({incident:'현장의 일','story-action':'인물·물건에 하는 일'})[a.sceneKey];if(!base)return a.label;const same=opts.filter(x=>x.type==='scene'&&x.verb!=='attackNpc'&&x.sceneKey===a.sceneKey),n=same.length;if(n<2)return a.label;/* 모두 같은 일의 갈래(예: 암거래 상인 공격 · 맨손/단검/권총)면 그 일 이름을 쓴다 */const heads=[...new Set(same.map(x=>String(x.label).split(' · ')[0]))];return (heads.length===1&&same.every(x=>String(x.label).includes(' · '))?heads[0]:base)+' · '+n+'가지';}
 actionDeck(v,proposal=''){/* 2026-11-24: 남의 hp는 화면 정보에 없으므로 보이는 상태로 어림(선택지의 살아 있음·치료 판단용) */const est=p=>typeof p.hp==='number'?p.hp:p.downed||p.alive===false?0:p.condition==='깊은 상처'?2:p.condition==='가벼운 상처'?5:10;const me=v.me,mustRest=C.needsNightRest(v,me),slot=this.slot(v),state={players:[me,...v.people.filter(p=>p.id!==me.id).map(p=>({...p,name:this.shownName(p,me),hp:p.careOptions?.includes('heal')&&p.hp==null?5:est(p),bleeding:p.bleeding??p.careOptions?.includes('bandage'),hidden:!p.here})),...(v.strangers||[]).map(p=>({...p,hp:est(p),hidden:false,team:null,items:{},used:{}}))],turn:v.turn,stage:v.stage,epoch:v.epoch,day:v.day,cfg:v.cfg,trialDay:v.trialDay,moveDone:v.moveDone};this.optionsBySlot={small:[...C.choices(state,me.id,'small').filter(a=>a.type!=='wait'),...(v.sceneSmallChoices||[])],big:[...C.choices(state,me.id,'big'),...(v.sceneChoices||[]),...(v.tamperChoices||[])]};this.options=this.optionsBySlot[slot];/* 2026-11-28 사용자 "버튼을 사라지게 하지말고": 쓴 칸도 쓰기 전 단추 목록으로 그린다(누를 수는 없음) */{const free={...state,players:[{...me,tired:mustRest?false:me.tired,used:{}},...state.players.slice(1)]};try{this.listBySlot={small:[...C.choices(free,me.id,'small').filter(a=>a.type!=='wait'),...(v.sceneSmallChoices||[])],big:[...C.choices(free,me.id,'big'),...(v.sceneChoices||[]),...(v.tamperChoices||[])]};}catch(e){this.listBySlot=null;}}
 const freeMove=this.freeMoveOpen(v),nightMove=false?`<div class="night-move"><b>${v.turn===2?'밤 이동':'아침 이동'} · 행동을 쓰지 않고 바로 옮깁니다 (한 번)</b><div>${Object.entries(C.places).filter(([k,pl])=>k!==me.location&&!pl.secret).map(([k,pl])=>`<button data-do="night-move" data-place="${k}">${E(pl.name)}</button>`).join('')}</div></div>`:'';
 /* 낮과 밤(마피아)의 무료 이동은 먼저 이동만 보여 준다. 옮기거나 '여기 머물기'를 고른 뒤에 작은 행동과 큰 행동이 나온다 */if(freeMove&&this.stayEpoch!==v.epoch){this.options=this.optionsBySlot.small;return `<div class="action-deck move-first"><div class="choice-row"><button data-do="action-group" data-slot="small" data-type="move">이동하기 (행동 소모 없음)</button><button data-do="stay-here">여기 머물기</button></div></div>${proposal}`;}
 return nightMove+`<div class="action-deck ${slot==='big'?'show-big':''}"><button class="slot-arrow fixed-arrow" data-do="switch-slot" data-slot="${slot==='small'?'big':'small'}" aria-label="${slot==='small'?'큰 행동으로 아래로 넘기기':'작은 행동으로 위로 넘기기'}"><span aria-hidden="true">${slot==='small'?'↓':'↑'}</span> ${slot==='small'?'큰 행동':'작은 행동'}</button><div class="action-track">${['small','big'].map(size=>{const used=me.used[size],opts=this.optionsBySlot[size],disabled=used||v.ready||v.turn===2&&me.team==='town'&&size==='small';return `<section class="action-page action-slot slot-${size}" aria-hidden="${size!==slot}" ${size!==slot?'inert':''}><div class="slot-title"><b>${size==='small'?'작은 행동 · 나의 준비':'큰 행동 · 함께 처리'}</b><span>${used?0:1}/1</span></div>${v.turn===2&&me.team==='town'&&size==='small'?'<p class="slot-hint">밤에는 작은 행동이 없습니다.</p>':`<div class="choice-row">${[...new Set([...(this.listBySlot?.[size]||[]),...opts].filter(a=>a.type!=='wait').map(a=>groupOf(a)))].map(type=>{const live=opts.some(a=>groupOf(a)===type),picked=size==='big'?!!v.plans&&groupOf(v.plans)===type:!!v.smallTaken&&groupOf(v.smallTaken)===type;/* 2026-11-28 고른 단추 강조 */return `<button data-do="action-group" data-slot="${size}" data-type="${type}"${picked?' class="picked"':''} title="${E(mustRest&&!live?C.NIGHT_REST_REASON:(GROUP_TIP[type]||this.actionTip(type,live?opts:(this.listBySlot?.[size]||[]))))}" ${(disabled||!live)&&!(type==='move'&&freeMove)?'disabled':''}>${E(type==='move'&&freeMove?'이동하기 (행동 소모 없음)':GROUP_NAME[type]||this.actionName(type))}</button>`;}).join('')}${size==='big'&&me.location==='hall'&&!me.used.big&&me.filedDay!==v.day+(v.turn===2?1:0)&&v.trialDay!==v.day+(v.turn===2?1:0)?`<button data-do="trial-open" title="회관에서 근거를 골라 재판을 신청합니다. 생존자 ⅓이 동의하면 재판이 열립니다." ${disabled?'disabled':''}>재판 신청하기</button>`:''}</div>`}${size==='big'&&mustRest?'<p class="night-rest-warning">'+E(C.NIGHT_REST_REASON)+'</p>':''}${used?'<p class="slot-hint">이번 턴에 이미 사용했습니다.</p>':size==='big'&&!(v.turn===2&&me.team==='town')?'<p class="slot-hint">큰 행동을 고르지 않고 선택을 마치면 기다리기입니다.</p>':''}${size==='big'&&v.plans?`<p class="chosen">선택: ${E(this.describe(v.plans,v))}</p>`:''}${size==='small'&&v.smallTaken?`<p class="chosen">사용: ${E(this.describe(v.smallTaken,v))}</p>`:''}</section>`;}).join('')}</div></div>${proposal}`;}
 sceneGuide(v){const g=v.sceneGuide;if(!g||v.me.hp<=0||!['plan','small'].includes(v.stage))return '';return `<section class="scene-guide" aria-label="이어지는 사건" title="${E(g.title)}"><div class="scene-buttons">${g.options.map((o,i)=>`<button data-do="scene-next" data-index="${i}" ${v.ready||v.plans||v.me.used[o.slot]||v.turn===2&&v.me.team==='town'?'disabled':''}>${E(o.label)} <small>· ${o.slot==='small'?'작은 행동':'큰 행동'}</small></button>`).join('')}</div></section>`;}
 actionPanel(v,includeDestinations=true){const me=v.me;if(v.result)return '';let html='';if(v.stage==='hazard'&&me.hp>0&&v.hazard?.kind==='confront')html=`<p>${E(v.hazard.text)}</p>${(v.hazard.choices||[]).map(c=>`<button data-do="hazard" data-choice="${E(c.choice)}"${v.hazard.choice===c.choice?' class="picked"':''} ${v.hazard.choice?'disabled':''}>${E(c.label)}</button>`).join('')}${v.hazard.choice?`<p class="muted">${v.hazard.choice==='return'?'폭약을 돌려주기로 했습니다.':'폭약을 들고 달아나기로 했습니다.'}</p>`:''}`/* 2026-11-25 폭약을 들킴: 돌려준다/그대로 가져간다 */;else if(v.stage==='hazard'&&me.hp>0)html=v.hazard?`<p>${E(v.hazard.text)}</p><button data-do="hazard" data-choice="escape"${v.hazard.choice==='escape'?' class="picked"':''} ${v.hazard.choice?'disabled':''}>갱도 밖으로 대피</button><button data-do="hazard" data-choice="extinguish"${v.hazard.choice==='extinguish'?' class="picked"':''} ${v.hazard.choice||v.hazard.attempted?'disabled':''}>도화선 끄기 · 관찰 난이도 12</button>`:'<p>같은 시간대의 행동 결과를 기다립니다.</p>';else if(v.stage==='move')html=includeDestinations?this.moveDeck(v):'';else if(v.stage==='mafiaTalk')html=me.team==='mafia'?'<p>본거지에서 같은 편과 의논하는 시간입니다. 대화 칸에 쓰면 같은 편에게만 들립니다. 30초 뒤 밤 행동을 고릅니다.</p>'+(v.giveOffers?.length?'<div class="give-items"><p><b>아이템 전달하기</b> · 행동을 쓰지 않음</p>'+v.giveOffers.map(o=>`<button data-do="give-item" data-item="${E(o.item)}" data-target="${E(o.target)}">${E(o.label)}</button>`).join('')+'</div>'/* 2026-11-28 사용자 "아이템 전달하기로 넣어주시고요 행동 사용하지 않습니다" */:''):'<p>밤입니다. 잠시 기다리면 오늘 밤을 어떻게 보낼지 고릅니다.</p>';else if(me.downed)html='<p>쓰러져 있습니다. 누군가 찾아와 살려 주기를 기다립니다. 말을 하거나 다른 행동은 할 수 없고, 한 번 도움을 청할 수 있습니다(같은 곳 사람은 누구인지, 다른 곳 사람은 어느 쪽에서 나는 소리인지 듣습니다).</p>'+(v.helpCalled?'<p>도움을 청했습니다.</p>':'<button data-do="call-help">도움 청하기 · 한 번</button>');else if(me.hp<=0)html='<p>사망했습니다. 유언을 다시 읽거나 사망자끼리 대화할 수 있습니다.</p>';else if(me.masked&&v.turn!==2)html='<p>낮에는 본거지에 숨어 있습니다. 마을 사람 명단에 없는 얼굴이라 낮에는 나서지 않습니다. 밤이 되면 같은 편과 함께 움직입니다.</p>';else if(['small','plan'].includes(v.stage)||v.stage==='repick'&&v.me.repick===v.epoch){html=this.nightChoices(v)+this.actionDeck(v);}else if(v.stage==='repick'){html='<p>할 수 없게 된 행동을 고른 사람이 다시 고르는 중입니다.</p>';
 }else if(v.stage==='gathering'){html='<p>처음 1분은 모두 회관에서 이야기합니다. 이동과 행동은 이 시간이 끝난 뒤 시작합니다.</p>';}else if(v.stage==='consent'){const c=v.consent;html=`<h3>재판 개정 동의</h3><p>열리려면 동의 ${c?.needed||0}명 · 지금 동의 ${c?.yes||0}명${(c?.yes||0)>=(c?.needed||0)?' → 열림':' · '+((c?.needed||0)-(c?.yes||0))+'명 더 필요'} (응답 ${c?.responded||0} / ${c?.total||0}명 · 반대 ${c?.no||0})</p><button data-do="consent-show">신청 이유·근거와 동의 창 보기</button>`;}else if(v.stage==='react'){const cover=C.places[me.location].cover;html=v.threats.length?`<section class="combat-choice"><h3>공격이 다가옵니다 · 대응 선택</h3><p>${v.threats.map(t=>E(t.from)+'의 '+E(t.weapon)+' 공격').join(' / ')}</p><p>피하기: d10 + 은신 ${me.stats.agility} + 엄폐 ${cover}<br>막기: d10 + 전투 ${me.stats.fight}</p><button data-do="defend" data-defense="dodge" aria-pressed="${v.reaction==='dodge'}">${v.reaction==='dodge'?'✓ ':''}몸을 피한다</button><button data-do="defend" data-defense="block" aria-pressed="${v.reaction==='block'}">${v.reaction==='block'?'✓ ':''}맞서 막는다</button><p class="reaction-status">${v.reaction?'선택한 대응: '+(v.reaction==='block'?'막기':'피하기')+' · 아래 버튼으로 확정':'아직 선택하지 않았습니다. 시간이 끝나면 기본 피하기로 판정합니다.'}</p><small>대응이 공격보다 높으면 피해6 감소, 동점 또는 2 낮으면 피해3 감소. 최종 피해는0 미만이 되지 않습니다. 권총은 완전히 피하지 못하면 피해 9~10 그대로이고 출혈입니다.</small></section>`:(v.guardable?.length?`<section class="combat-choice"><h3>같은 곳에서 공격이 다가옵니다</h3><p>보호하면 그 사람 대신 맞섭니다. 막기(d10 + 전투 ${me.stats.fight})에 방어 보정 +${me.role==='guard'?4:2}${me.role==='guard'?'(퇴역군인 +2 포함)':''}이 붙습니다. 결과가 비슷하면(차이 2 이하) 공격한 사람도 다칩니다.${me.hidden?' 숨어 있었다면 모습이 드러납니다.':''}</p>${v.guardable.map(g=>`<button data-do="protect" data-id="${E(g.id)}" aria-pressed="${v.protecting===g.id}">${E(g.name)} 보호하기</button>`).join('')}<p class="reaction-status">${v.protecting?'보호하는 사람: '+E(v.people.find(p=>p.id===v.protecting)?.name||''):'보호하지 않으면 지켜보기만 합니다.'}</p></section>`:'<p>다른 주민이 공격에 대응하고 있습니다. 당사자의 선택이 끝날 때까지 기다립니다.</p>');}else if(v.stage==='trial'||v.stage==='vote')html=`<h3>${E(v.people.find(p=>p.id===v.trial.target)?.name)}의 재판</h3><button data-do="trial-evidence">재판 근거 보기 · ${v.trial.evidence?.length||0}건</button>${v.stage==='vote'?this.voteOptions(v):`<p>${v.stage==='trial'?'재판 대화 · 3분. 시간이 모자라면 남은 시간 옆 버튼으로 한 번 30초를 더할 수 있습니다. 1분이 지난 뒤 25초 동안 아무도 말하지 않으면 재판 대화가 끝나고 최종 변론으로 넘어갑니다.':'최종 변론과 표결 · 2분. 모두 표를 내도 첫 30초는 최종 변론입니다. 마지막 말을 전할 수 있습니다.'}</p>`}${v.trial.vote?`<p>내 표: ${E(({guilty:'유죄',innocent:'무죄',abstain:'기권'})[v.trial.vote]||v.trial.vote)}</p>`:''}`;else if(v.stage==='settle')html='<p>모두의 행동 판정은 끝났습니다. 각자 확인한 사실로 결과 이야기를 정리하고 있습니다.</p>';else html=v.cfg?.readSeconds?'<p>시간이 끝나면 다음으로 넘어갑니다. 참가자가 모두 확인하면 바로 넘어갑니다.</p>':'<p>글이 모두 표시되면 다음으로 넘어갑니다.</p>';
 if(v.stage==='vote'&&(me.hp<=0||me.downed||me.masked))html+=this.voteOptions(v);
 const proposal=me.proposal;if(me.interpreting)html+='<p>행동의 의도를 확인하고 있습니다…</p>';else if(proposal)html+=`<div class="proposal"><b>입력한 행동의 해석</b><p>${this.richText(proposal.explanation)}</p>${!proposal.invalid?`<button data-do="confirm" class="gold">${E(this.describe(proposal.proposal,v))} · 실행 의도로 제출</button>`:'<p>이 행동은 지금 실행할 수 없습니다. 다른 의도를 입력해 주세요.</p>'}</div>`;
 return `<div class="actions">${includeDestinations?'':this.npcButtons(v)}<div class="action-progress">${v.progress?(v.progress.private?E(v.progress.label):`${E(v.progress.label)} <b>${v.progress.done} / ${v.progress.total}명</b>`):'이전 서버 · 새 실행본에서 인원 표시'}</div>${html}<button class="ready gold" data-do="ready" ${v.stage==='move'?'hidden disabled':''} ${['settle','consent','gathering','trial','vote','hazard','mafiaTalk'].includes(v.stage)||v.ready||v.readingStep&&v.readingStep!=='read'&&!this.timedRead(v)||v.stage==='react'&&(!v.threats.length||!v.reaction)?'disabled':''}>${v.stage==='trial'?'재판 대화 · 1분 뒤 25초 조용하면 최종 변론'/* 2026-11-25 사용자 허락 C1a */:v.stage==='vote'?'최종 변론·표결 2분 · 첫 30초 뒤 모두 표를 내거나 시간이 끝나면 판결':v.stage==='mafiaTalk'?'회의가 끝나면 밤 행동을 고릅니다':v.stage==='gathering'?'대화 시간이 끝나면 행동 시작':v.stage==='hazard'?'긴급 대응 시간이 끝나면 결과 표시':v.stage==='settle'?'결과 이야기 준비 중':v.readingStep==='text'?(this.timedRead(v)?(v.ready?'다른 주민을 기다립니다':this.freshRecords(v)?'읽었습니다 · 다음으로':'새 기록 없음 · 확인'):v.cfg?.readSeconds?'시간이 끝나면 다음으로':'이야기를 전하는 중'):v.readingStep==='hold'?'10초간 읽기 여유':v.ready?'다른 주민을 기다립니다':['opening','clash','result','summons','decision'].includes(v.stage)?'읽었습니다 · 다음으로':v.stage==='react'?'대응 확정':v.me.downed?'쓰러져 있음 · 다음으로':'선택 마치기 / 다음으로'}</button></div>`;
 }
 describe(a,v){return a.label||({move:`${C.places[a.place]?.name}로 이동`,attack:`${(v.strangers?.find(p=>p.id===a.target)||v.people.find(p=>p.id===a.target))?.name} 공격`,photograph:'사진 찍기',publish:'신문 만들기',scene:'현장에서 행동하기',file:'재판 신청',guardPlayer:'곁에서 지키기',guardHouse:'남의 집 지키기',hide:'숨기',observe:'주변 보기',bandage:'지혈',heal:'치료',nurseCare:'간호사 치료',revive:'살리기',disguise:'변장',track:'추적',sleep:'잠자기',watch:'불침번',shelter:'숨기',searchOwnHouse:'내 집 수색하기',guardHouse:'집 지키기',wait:'기다리기',attempt:'시도',recruit:'합류 제안',persuade:'협조 요청',buy:'붕대 구매',evidence:'현장 수색',give:'붕대 전달',investigate:'조사하기',share:'증언 공개',unhide:'몸 드러내기',jail:'구금'})[a.type]||a.type;}
 phaseHelp(v){
  if(v.result)return '';
  const p=v.me;
  if(p.downed)return '같은 곳의 의사가 다음 날 낮이 끝날 때까지 살리기를 시도할 수 있습니다.';
  if(p.hp<=0)return '';
  switch(v.stage){
   case 'opening': return '지금 회관에서 모두와 대화할 수 있습니다.';
   case 'gathering': return '회관에서 모두가 대화를 듣습니다. 대화가 끝나면 첫 목적지를 고릅니다.';
   case 'move': return '머물거나 갈 곳을 고릅니다. 이때 이동해도 작은 행동과 큰 행동이 남습니다.';
   case 'small': return '작은 행동을 고릅니다.';
   case 'plan':
    if(v.turn===2&&p.team==='mafia'&&this.freeMoveOpen(v))return '먼저 머물거나 이동할 곳을 고릅니다. 그곳에서 밤 행동을 고릅니다.';
    if(v.turn===2&&p.team==='town')return '밤 행동을 고릅니다. 잠을 자지 않으면 다음에 잘 때까지 최대 체력이 5로 줄어듭니다.';
    return '작은 행동과 큰 행동을 한 번씩 고를 수 있습니다. 같은 곳에서 말할 때는 행동을 쓰지 않습니다.';
   case 'repick': return p.repick===v.epoch?'처리할 수 없었던 큰 행동을 다시 고릅니다.':'';
   case 'consent': return '피고를 재판에 올릴지 정합니다. 유죄와 무죄는 재판 뒤에 표결합니다.';
   case 'trial': return '고발 이유와 제출한 기록은 ‘재판 근거 보기’에서 확인할 수 있습니다.';
   case 'vote': return p.id===v.trial?.target?'피고는 자기 재판에서 투표할 수 없습니다.':'유죄·무죄·기권 중 하나를 고릅니다. 기권도 투표한 사람 수에 포함됩니다.';
   default: return '';
  }
 }
 clueTip(k){
  if(k.source==='처음 단서'&&k.text.includes('담배꽁초'))return '갱도 입구에서 현장 수색으로 다른 흔적을 찾을 수 있습니다.';
  const child=/^npc:direction:(chapel|cart|barrel|medbox):child$/.exec(k.origin||'');
  if(!child)return '';
  const place={chapel:'chapel',cart:'warehouse',barrel:'tavern',medbox:'clinic'}[child[1]];
  return C.places[place].name+'에서 다른 목격자를 찾아볼 수 있습니다.';
 }
 right(v){const p=v.me;if(this.tab==='story')return this.storyShelf(v);if(this.tab==='notes')return `<h3>내 단서</h3>${v.bombPlaces?.length?`<p>${p.team==='mafia'?'숨겨 둔 폭약':'찾은 폭약'} · ${v.bombPlaces.map(key=>E(C.places[key].name)).join(', ')}</p>`:''}${p.known.some(k=>k.kind==='observed'&&k.text?.endsWith('에게 다가가 낮은 목소리로 무언가를 권합니다.'))?'<p>옛 목격 기록의 “낮은 목소리로 무언가를 권합니다”는 마피아 전용 행동인 끌어들이기 시도를 뜻합니다.</p>':''}<div class="facts">${p.known.map((k,i)=>[k,i]).reverse().map(([k,i])=>`<article><small>기록 ${i+1} · ${E(k.time)} · ${E(k.source)}${k.via?.length>1?' · 전달 순서 '+E(k.via.join(' → ')):''} · ${k.kind==='claim'?'전해 들은 주장':'확인한 기록'}${k.time===v.time?' · 새 기록':''}</small><p>${this.richText(k.text)}</p>${this.clueTip(k)?`<small>${E(this.clueTip(k))}</small>`:''}${p.hp>0&&!(v.turn===2&&p.team==='town')?`<button data-do="share" data-id="${E(k.id)}">기록 ${i+1} 대화로 전하기</button>`:''}</article>`).join('')}</div>`;if(this.tab==='press')return this.pressShelf(v);if(this.tab==='bag')return `<h3>소지품</h3><p>소지금 <b>${p.money??0}</b></p>${Object.entries(p.items).filter(([id,n])=>Number(n)>0).map(([id,n])=>`<div class="item"><span>${C.weapons[id]?.name||({dynamite:'폭약',bandage:'붕대',medicine:'치료제',ammo:'탄약',camera:'사진기',notebook:'리스의 수첩',vest:'방탄복',morphine:'군용 모르핀',lockpick:'자물쇠 따개',flashlight:'손전등',shovel:'삽'})[id]||id}</span><b>${n}</b>${ITEM_DESC[id]?`<small class="item-desc">${ITEM_DESC[id]}</small>`:''}</div>`).join('')}`;
 if(this.tab==='will')return `<h3>남길 유언</h3><textarea id="will" maxlength="500" rows="8">${E(this.will??p.will)}</textarea><button data-do="save-will">유언 저장</button><p class="muted">살아 있을 때는 나에게만 보입니다.</p>`;
 if(this.tab==='rules'){
  const help=v.stage==='opening'?'':this.phaseHelp(v),cases=v.plans?.type==='file'||v.cases?.length;
  return (help?'<h3>지금 할 일</h3><p>'+help+'</p>':'')+(cases?'<h3>재판 신청</h3>'+this.cases(v):'');
 }
 return `<h3>${C.roles[p.role].name}</h3><p>${C.roles[p.role].desc}</p>${Object.entries(C.stats).map(([id,name])=>`<div class="stat"><span>${name}</span><div><i style="width:${p.stats[id]*10}%"></i></div><b>${p.stats[id]}</b></div>`).join('')}${v.turn===2&&['small','plan'].includes(v.stage)&&p.team==='town'?'<p class="muted">밤에는 잠자기·불침번 서기·집 안에 숨기·내 집 수색하기·남의 집 지키기 중 하나를 고릅니다(주택가 밖으로는 옮길 수 없음).</p>':''}${v.offers.filter(o=>o.kind!=='help').map(o=>`<div class="offer"><b>${o.anonymous?'이름 없는 쪽지':E(v.people.find(p=>p.id===o.from)?.name)+'의 영입 제안'}</b><p>${E(o.terms)}</p>${o.amount?`<p>동봉된 돈 · ${o.amount} / 수락하면 받습니다.</p>`:''}${o.kind==='help'&&o.request==='testimony'?`<label>공유할 기록<select id="offer-${o.id}"><option value="">직접 고르기</option>${p.known.map(k=>`<option value="${E(k.id)}" ${this.offerFacts?.[o.id]===k.id?'selected':''}>${this.richText(k.text)}</option>`).join('')}</select></label>`:''}<button data-do="accept" data-id="${o.id}">${o.kind==='help'?(o.request==='bandage'?'붕대 하나 건네기':'고른 기록 증언하기'):'마피아 편 합류'}</button><button data-do="reject" data-id="${o.id}">거절</button></div>`).join('')}`;
 }
 cases(v){const needed=Math.ceil(v.people.filter(p=>this.live(p)).length/3),pending=v.plans?.type==='file'?`<article class="case pending"><b>재판 신청 접수 예정</b><p>${E(v.people.find(p=>p.id===v.plans.target)?.name)} · ${E(v.plans.reason)}</p><small>큰 행동 종료 뒤 찬반 창으로 알려 드립니다.</small></article>`:'';return pending+v.cases.map(c=>{const n=c.support.filter(id=>this.live(v.people.find(p=>p.id===id))).length,ended=c.closed||c.day<v.day;return `<article class="case"><b>${this.personName(v.people.find(p=>p.id===c.target)?.name,c.target)} · ${E(c.status||(ended?'종료':'찬반 집계 대기'))}</b><p>${this.richText(c.reason)}</p><small>동의 ${n} / 필요 ${needed}${ended?'':n>=needed?' · 열릴 동의 채움':' · '+(needed-n)+'명 더 필요'} · ${c.day}일째 접수</small>${v.stage==='consent'&&v.consent?.id===c.id?'<p>찬반 선택은 화면의 개정 동의 창에서 합니다.</p>':''}</article>`;}).join('')||(pending||'<p class="muted">접수된 신청이 없습니다.</p>');}
 /* 2026-11-27 사용자 선택 "빈 단계 넘기기": 이야기·채팅 시간인 읽기 단계에서도 확인을 누를 수 있다(사람 자리가 모두 누르면 바로 다음으로). 이번 때에 나에게 온 기록이 없으면 단추에 "새 기록 없음" */
 timedRead(v){return !!v.cfg?.readSeconds&&v.readingStep==='text'&&['opening','clash','result','summons','decision'].includes(v.stage);}
 freshRecords(v){return v.feed.some(e=>(!v.chapter||e.i>=v.chapter.from)&&!['speech','environment'].includes(e.kind));}
 ending(v){return `<section class="ending"><small>마을의 기록</small><h1>${v.result.team==='mafia'?'마피아의 장악':v.result.team==='town'?'시민의 생존':'텅 빈 마을'}</h1><p>${E(v.result.text)}</p><p>경과 ${Math.floor(v.result.seconds/60)}분 ${v.result.seconds%60}초</p><div>${v.people.map(p=>`<p>${E(p.name)} · ${C.roles[p.role].name} · ${p.team==='mafia'?'마피아':'시민'}${this.vitalsVisible(p,v.me)&&p.condition?' · '+E(p.condition):''} ${!this.live(p)&&!p.downed?`<button data-do="will" data-id="${p.id}">유언 읽기</button>`:''}</p>`).join('')}</div><button data-do="again">${this.replay?'지난 판 목록':'새 판 준비'}</button><button data-do="dismiss-end">기록 살펴보기</button></section>`;}
 async guess(){if(!this.selected)return;await this.call(()=>this.engine.room.act({type:'guess',target:this.selected,role:this.el('guess-role').value,team:this.el('guess-team').value}));}
 async send(){if(this.sending||this.composing||this.now?.view?.me?.downed||this.watchAll)return;const field=this.el('draft'),text=field?.value.trim(),original=field?.value,mode=this.chatMode;if(!text)return;this.sending=true;const button=this.root.querySelector('[data-do=send]');if(button){button.disabled=true;button.textContent='전송 중…';}try{const result=await this.call(()=>this.engine.room.act({type:mode==='action'?'interpret':'say',channel:mode==='public'?'public':'local',text,slot:this.actionSlot||'small',clientMessageId:crypto.randomUUID()}));if(result?.ok){if(this.el('draft')?.value.trim()===text){this.draft='';this.el('draft').value='';}if(mode!=='action'){if(this.feedTab==='actions')this.feedTab='story';this.chatToBottom=true;}}}finally{this.sending=false;this.render();}}
 async submitTrial(){if(this.filing||!this.trialOpen)return;const reason=this.el('reason')?.value.trim()||'',target=this.el('accused')?.value,facts=[...(this.trialFacts||[])];if(!reason)return this.toast('재판을 신청하는 이유를 적어 주세요.');if(facts.length>5)return this.toast('근거는 최대 다섯 개 선택하세요.');this.trialReason=reason;this.trialTarget=target;this.filing=true;const button=this.root.querySelector('[data-do=file]');if(button){button.disabled=true;button.textContent='신청을 보내는 중…';}try{const result=await this.action({type:'file',target,reason,facts},'big');if(result?.ok)this.trialOpen=null;return result;}finally{this.filing=false;if(button?.isConnected){button.disabled=false;button.textContent='재판 신청하기';}this.render();}}

 photoView(photo){if(!photo)return '<p>보관한 사진이 없습니다.</p>';const place=C.places[photo.place],V=globalThis.NoirVisuals||(typeof require==='function'?require('./03Visuals.js'):null);const frames=photo.frames||[];return `<figure class="press-photo">${frames.length?frames.map(f=>`<div class="press-photo-image scene-${place.photo}">${V.frame(f,photo.subjects)}</div>`).join(''):`<div class="press-photo-image scene-${place.photo}"><div class="photo-silhouettes">${photo.subjects.map(s=>`<div class="photo-subject ${s.condition.includes('쓰러져')?'fallen':''}"><span class="silhouette"></span><b>${E(s.name)}</b><small>${E(s.condition)}</small></div>`).join('')}</div></div>`}<figcaption><b>촬영 당시의 기록</b> · ${E(photo.time)} · ${E(place.name)} · 촬영 ${E(photo.byName)}</figcaption>${photo.moments.map(m=>`<p class="photo-moment">${this.richText(m)}</p>`).join('')}<small class="photo-note">${frames.length?'같은 시간대에 카메라에 잡힌 동작입니다. 장면 배열은 선후 순서를 뜻하지 않습니다.':'확인된 공격 동작이 없는 사진입니다. 기사 내용으로 동작을 덧그리지 않습니다.'}</small></figure>`;}
 verdictView(v){/* 2026-11-18: 판결은 사진으로(유죄 처형대, 무죄 회관) */return `<div class="scene-image verdict-scene verdict-photo ${v.guilty?'guilty':'released'}" role="img" aria-label="${v.guilty?'처형대로 이끌려 가는 피고':'회관 문을 나서는 피고'}"><div class="scene-caption">${v.guilty?'유죄':'무죄'} · ${E(v.name)}<span>${v.guilty?'회관 밖 처형대':'회관 문 앞'}</span></div></div>`;}
 pressShelf(v){return `<h3>마을 신문</h3>${v.newspapers?.length?v.newspapers.slice().reverse().map(n=>`<article class="paper-link"><small>제${n.number}호 · ${E(n.time)}</small><button data-do="newspaper" data-id="${E(n.id)}">${E(n.headline)}</button><p>${this.personName(n.byName,n.by)} 발행</p></article>`).join(''):'<p>아직 발행된 신문이 없습니다.</p>'}${v.me.role==='reporter'?`<h3>내 사진 보관함</h3><p>촬영은 큰 행동입니다.</p>${(v.me.photos||[]).map(p=>`<button class="photo-link" data-do="photo" data-id="${E(p.id)}">${E(p.time)} · ${E(C.places[p.place].name)} · ${E(p.subjects.find(x=>x.id===p.target)?.name||'현장')}</button>`).join('')||'<p>찍은 사진이 없습니다.</p>'}`:''}`;}
 paperDialog(n){if(!n)return '';return `<div class="overlay"><section class="newspaper" role="dialog" aria-modal="true" aria-labelledby="paper-title"><div class="paper-mast"><small>블랙 리지 · 제${n.number}호</small><h2>블랙 리지 주보</h2><span>${E(n.time)} · ${E(n.byName)} 발행</span></div><h1 id="paper-title">${E(n.headline)}</h1>${this.photoView(n.photo)}<section class="editorial"><small>기자가 쓴 기사 · 작성자의 주장</small><p>${this.richText(n.article)}</p></section><p class="paper-disclaimer">사진은 촬영 당시 보인 장면입니다.</p><button data-do="close">신문 접기</button></section></div>`;}
 pressDialog(v){const draft=this.pressDraft;return `<div class="overlay" data-press-editor><section class="press-editor" role="dialog" aria-modal="true" aria-labelledby="press-title"><small>기자 · 큰 행동</small><h2 id="press-title">사진으로 신문 만들기</h2><p class="win-clock" data-win-clock></p><label>실을 사진<select id="press-photo">${v.me.photos.filter(p=>!p.published).map(p=>`<option value="${E(p.id)}" ${p.id===draft.photo?'selected':''}>${E(p.time)} · ${E(C.places[p.place].name)} · ${E(p.subjects.find(s=>s.id===p.target)?.name||'현장')}</option>`).join('')}</select></label><div data-photo-preview>${this.photoView(v.me.photos.find(p=>p.id===draft.photo))}</div><label>신문 제목<input id="press-headline" maxlength="80" value="${E(draft['press-headline'])}" placeholder="사진에서 무엇을 알리고 싶습니까?"></label><label>기사 본문<textarea id="press-article" rows="4" maxlength="500" placeholder="사진에 대한 설명이나 자신의 주장을 적으세요.">${E(draft['press-article'])}</textarea></label><p>선택한 사진과 기사는 이번 큰 행동 결과 때 모두에게 공개됩니다. 사진은 편집되지 않으며 기사와 구분됩니다.</p><div class="picker-footer"><button data-do="press-cancel">취소</button><button data-do="publish-paper" class="gold">신문 발행을 큰 행동으로 선택</button></div></section></div>`;}
 async submitPaper(){if(!this.pressOpen||this.publishing)return;const headline=this.el('press-headline').value.trim(),article=this.el('press-article').value.trim(),photo=this.el('press-photo').value;if(!headline||!article)return this.toast('신문 제목과 기사 본문을 적어 주세요.');this.publishing=true;try{const result=await this.action({type:'publish',photo,headline,article},'big');if(result?.ok)this.pressOpen=null;}finally{this.publishing=false;this.render();}}

 trialEvidenceDialog(v){const c=v.trial;if(!c)return '';return `<div class="overlay consent-overlay"><section role="dialog" aria-modal="true" aria-labelledby="case-title"><small>이번 재판에 공개된 기록</small><h2 id="case-title">재판 근거</h2><p>신청자 ${this.personName(v.people.find(p=>p.id===c.by)?.name||c.byName,c.by)} → 대상 ${this.personName(v.people.find(p=>p.id===c.target)?.name,c.target)}</p>${(c.reasons||[{by:c.by,text:c.reason}]).map(x=>`<p><b>${E(v.people.find(p=>p.id===x.by)?.name||x.byName||'')}</b>: ${E(x.text)}</p>`).join('')}<h3>제출한 근거 ${c.evidence?.length||0}건</h3>${c.evidence?.length?c.evidence.map(k=>`<blockquote><small>${E(k.time)} · ${E(k.source)}${(()=>{const kn=k.kind==='claim'?'전해 들은 주장':k.kind==='observed'?'직접 목격':'조사·문서 기록';return kn===k.source?'':' · '+kn;})()}</small><p>${this.richText(k.text)}</p></blockquote>`).join(''):'<p>첨부된 기록이 없습니다.</p>'}<button data-do="close">닫기</button></section></div>`;}
 async action(action,slot=this.actionSlot||'small'){const v=this.now.view;const result=await this.call(()=>this.engine.room.act({type:'action',action,slot,epoch:v.epoch,stage:v.stage}));if(result?.ok&&slot==='small'){if(action.type==='move'&&action.place)this.nightMoved={epoch:v.epoch,text:C.places[action.place]?.name||''};else{this.smallDone={epoch:v.epoch,text:this.describe(action,v)};this.setSlot('big');}}if(result?.ok&&slot==='big'){if(action.type==='file'){this.tab='self';this.render();this.toast('재판 신청을 선택했습니다. 선택을 마치면 함께 접수하고, 결과 이야기 뒤에 동의 창이 열립니다.');}else this.toast(this.describe(action,v)+' 선택됨 · 모두의 선택이 끝나면 함께 처리합니다.'+(!v.me.used.small&&!(v.turn===2&&v.me.team==='town')?' 작은 행동도 아직 쓸 수 있습니다.':''));if(!v.me.used.small&&!(v.turn===2&&v.me.team==='town'))this.setSlot('small');}return result;}
 storyShelf(v){const s=v.story;if(!s)return '<p>이어지는 사건 기록이 없습니다.</p>';return `<h3>내가 접한 사건</h3><p class="muted">직접 본 장면과 들은 후속 내용입니다.</p>${s.journal.map(e=>`<article class="personal-lead"><small>${E(C.places[e.place]?.name)} · ${E(e.status)}</small><b>${this.richText(e.title)}</b>${e.result?`<p>${this.richText(e.result)}</p>`:''}</article>`).join('')}${s.npcs.length?'<h3>지금 보이는 NPC</h3>'+s.npcs.map(n=>`<p>${this.npcName(n.name,n.mafiaAlly)} · ${n.hp===0?'사망':n.bleeding?'출혈 중':n.hp<10?'부상':'활동 중'}${n.marks?.length?' · '+E(n.marks.join(', ')):''}</p>`).join(''):''}${s.stock!==null?`<p>진료소 붕대 · ${s.stock}개</p>`:''}${s.papers.length?'<h3>회관에 붙은 종이</h3>'+s.papers.map(a=>`<p>${this.richText(a.headline)}</p>`).join(''):''}${s.artifacts.length?'<h3>내가 보관한 현장 물건</h3>'+s.artifacts.map(a=>`<article><b>${E(a.title)}</b><p>${this.richText(a.text)}</p></article>`).join(''):''}`;}
 npcButtons(v){return (v.npcOptions||[]).length&&v.me.hp>0?'<div class="npc-talks"><button data-do="npc-menu">현장에서 말 걸기</button></div>':'';}
 isStarting(){return !!this.startingAt&&performance.now()-this.startingAt<15000;}
 async click(e){if(e.isTrusted&&this.replayedAt&&performance.now()-this.replayedAt<400)return;if(this.termTip&&!e.target.closest?.('.term-tip'))this.hideTerm();const b=e.target.closest('[data-do]');if(!b||b.disabled)return;const a=b.dataset.do,r=this.engine.room,v=this.now?.view;
 if(v&&(a==='roster-toggle'||a==='watch-seat'&&this.watchAll)){
   this.toggleRosterStatus(b);return;
 }
 if(v&&(a==='record-earlier'||a==='record-later')){this.changePeriod(v,a==='record-earlier'?-1:1);return;}
 if(this.replay){
   if(a==='replay-prev'||a==='replay-next'){this.replay.select(this.replay.index+(a==='replay-prev'?-1:1));return;}
   if(a==='replay-play'){this.replay.toggle();return;}
   if(['leave','leave-confirm','again'].includes(a)){location.href='?replays=1';return;}
   if(a==='dismiss-end'){this.dismissEnd=true;this.render();return;}
   if(a==='person'){this.textRoom=null;this.consentCollapsed=null;}
 }
 /* 2026-11-28 관전: 왼쪽 명단에서 시점을 고르고 그 사람이 아는 정보를 연다 */if(this.watchAll&&this.now?.status!=='lobby'){if(a==='person'){this.selected=b.dataset.id;this.feedTab='person';this.render();const info=this.el('story-scroll');if(info)info.scrollTop=0;return;}if(!WATCH_LOCAL.has(a))return;}if(a==='term'){this.showTerm(b);return;}if(a==='stay-here'){if(v.turn===2){this.actionPicker=null;await this.call(()=>r.act({type:'night-stay',stage:v.stage,epoch:v.epoch}));return;}this.stayEpoch=v.epoch;this.actionPicker=null;this.render();return;}if(a==='npc-menu'){this.overlay=this.npcMenu(v);this.render();return;}if(a==='npc-send'){const topic=this.el('npc-topic')?.value;this.overlay=null;if(topic)await this.call(()=>r.act({type:'npc-talk',topic}));this.render();return;}if(a==='npc-talk'){await r.act({type:'npc-talk',topic:b.dataset.topic});return;}if(a==='hazard'){await r.act({type:'hazard',choice:b.dataset.choice});return;}if(a==='sound'){await this.sound.toggle();this.render();return;}if(a==='tab'){this.tab=b.dataset.tab;this.render();return;}if(a==='composition'){this.overlay=this.compositionDialog(v);this.render();return;}if(a==='person'){this.selected=b.dataset.id;this.feedTab='person';if(v&&v.watchable&&b.dataset.id!==v.me.id&&!(v.watchOnly==='mafia'&&v.people.find(p=>p.id===b.dataset.id)?.team!=='mafia'))this.call(()=>r.act({type:'watch',target:b.dataset.id})).then(()=>this.render());this.render();const box=this.el('story-scroll');if(box)box.scrollTop=0;return;}
 if(['create','solo','join','watch-ai'].includes(a)){this.name=this.el('name').value.trim();if(!this.name)return this.toast('이름을 입력해 주세요.');localStorage.setItem('trpg:name',this.name);const count=Number(this.el('count').value),code=this.el('code').value;b.disabled=true;const ans=await this.call(async()=>{if(a==='join'){const j=await r.join(code,this.name);return j?.code==='watch_only'?r.join(code,this.name,{watch:true}):j;}return a==='watch-ai'?r.create(this.name,{watch:true}):r.create(this.name);});if(ans?.ok&&a==='solo')for(let i=1;i<count;i++)await this.call(()=>r.addBot());if(ans?.ok&&a==='watch-ai')for(let i=0;i<count;i++)await this.call(()=>r.addBot());return;}
 if(a==='add')return this.call(()=>r.addBot());if(a==='remove')return this.call(()=>r.removeBot());if(a==='start'){/* 2026-11-25 사람 자리 시민: 첫 클릭에 반응이 없어 보였다 — 누르자마자 잠그고 "시작하는 중…" */if(this.isStarting())return;this.startingAt=performance.now();this.render();const res=await this.call(()=>r.start());if(!res||res.ok===false){this.startingAt=0;this.render();}return;}if(a==='leave'){if(v&&!v.result){this.overlay='<div class="overlay"><div><h2>판에서 나갑니까?</h2><p>다른 주민의 판은 계속됩니다.</p><button data-do="leave-confirm">나가기</button><button data-do="close">계속하기</button></div></div>';this.render();return;}await r.leave();this.now=null;this.render();return;}if(a==='leave-confirm'){await r.leave();this.overlay=null;this.now=null;this.render();return;}if(a==='close'){this.overlay=null;this.render();return;}
 if(a==='scene-next'){const next=v.sceneGuide?.options[Number(b.dataset.index)];if(next){this.setSlot(next.slot,false);await this.action({...next.action,label:next.label},next.slot);}return;}if(a==='scene-choice'){const choice=this.optionsBySlot[b.dataset.slot][Number(b.dataset.index)];this.actionPicker={type:'scene',sceneKey:choice.sceneKey,eventId:choice.eventId,pathIndex:choice.pathIndex,epoch:v.epoch,stage:v.stage,slot:b.dataset.slot};this.render();return;}if(a==='switch-slot'){this.setSlot(b.dataset.slot);return;}if(a==='extend-time'){await this.call(()=>this.engine.room.act({type:'extend-time'}));this.render();return;}if(a==='move-choice'||a==='move-home'||a==='pick-house'){
   if(v.stage!=='move'||(!this.replay&&(v.myMove!==undefined||v.ready)))return;
   this.replay?.stop();
   const place=a==='pick-house'?'home':b.dataset.place;
   this.destination={seat:v.me.id,epoch:v.epoch,day:v.day,turn:v.turn,place,house:a==='pick-house'?b.dataset.house:null};
   this.render();return;
 }if(a==='call-help'){await this.call(()=>this.engine.room.act({type:'call-help'}));this.render();return;}if(a==='give-item'){await this.call(()=>this.engine.room.act({type:'give-item',item:b.dataset.item,target:b.dataset.target}));this.render();return;}if(a==='confirm-move'){
   const d=this.moveDraft(v);
   if(!d||v.stage!=='move'||v.ready||v.myMove!==undefined||d.place==='home'&&!d.house)return;
   const action=d.place?{type:'move',place:d.place,...(d.house?{house:d.house}:{})}:{type:'stay'};
   await this.call(()=>r.act({type:'action',action,slot:'small',epoch:v.epoch,stage:v.stage}));this.render();return;
 }if(a==='night-move'){const res=await this.call(()=>this.engine.room.act({type:'action',action:{type:'move',place:b.dataset.place},slot:'small',epoch:v.epoch,stage:v.stage}));if(res?.ok)this.nightMoved={epoch:v.epoch,text:C.places[b.dataset.place]?.name||''};this.render();return;}
 if(a==='press-cancel'){this.pressOpen=null;this.render();return;}if(a==='publish-paper')return this.submitPaper();if(a==='newspaper'){this.overlay=this.paperDialog(v.newspapers.find(x=>x.id===b.dataset.id));this.render();return;}if(a==='photo'){const photo=v.me.photos.find(x=>x.id===b.dataset.id);this.overlay=`<div class="overlay"><section class="newspaper" role="dialog" aria-modal="true" aria-label="보관한 사진"><h2>보관한 사진</h2>${this.photoView(photo)}<button data-do="close">닫기</button></section></div>`;this.render();return;}if(a==='action-group'&&b.dataset.type==='publish'){this.pressOpen={epoch:v.epoch};this.pressDraft={photo:v.me.photos[0]?.id,'press-headline':'','press-article':''};this.render();return;}if(a==='action-group'){/* 2026-11-25: 다른 칸(작은/큰) 줄의 묶음 버튼을 누르면 그 칸으로 바꾼 뒤 연다 — 작은 칸이 켜진 동안 큰 행동 버튼이 아무 일도 하지 않던 것 */const sl=b.dataset.slot&&this.optionsBySlot?.[b.dataset.slot]?b.dataset.slot:this.actionSlot;if(sl!==this.actionSlot){this.setSlot(sl,false);this.options=this.optionsBySlot[sl];}const opts=(this.options||[]).filter(x=>groupOf(x)===b.dataset.type);if(!opts.length||v.ready)return;if(opts.length===1&&!opts[0].warn&&!PICK_TYPES.includes(opts[0].type)&&groupOf(opts[0])===opts[0].type/* 2026-11-28: 묶음 단추는 하나뿐이어도 창을 연다(보지 못한 행동이 골라지던 것) */)return this.action(opts[0]);this.actionPicker={type:b.dataset.type,epoch:v.epoch,stage:v.stage,slot:this.actionSlot};this.render();return;}
 if(a==='cancel-picker'){this.actionPicker=null;this.render();return;}
 if(a==='submit-picker'){const q=this.actionPicker;if(!q||q.epoch!==v.epoch||q.stage!==v.stage||v.ready){this.actionPicker=null;this.render();return;}const chosen=q.type==='scene'?this.pickerChoices()[Number(q.sceneChoice)||0]:this.pickerChoices().filter(x=>!String(q.type).startsWith('group:')||x._kind===q.kind).find(x=>PICK_KEYS.every(k=>!x[k]||q[k]===undefined/* 2026-11-25: 창에 고를 칸이 없는 항목은 맞춰 보지 않음(구매 창의 item) */||x[k]===q[k]));if(!chosen)return;this.actionPicker=null;await this.action(chosen._scene?chosen._scene:q.type==='attack'&&q.flee?{...chosen,flee:q.flee}:chosen,q.type==='move'&&this.freeMoveOpen(v)?'small':q.slot);this.render();return;}
 if(a==='archive'){this.overlay=this.archiveView(v);this.render();return;}if(a==='absent-people'){this.overlay=this.absentView(v);this.render();return;}if(a==='feed-tab'){this.feedTab=b.dataset.tab;this.render();return;}if(a==='people-tab'){this.peopleTab=b.dataset.tab;this.render();return;}if(a==='typing-sound'){this.typingSound=!this.typingSound;localStorage.setItem('trpg:typing-sound',this.typingSound?'on':'off');this.render();return;}if(a==='reveal-text'){this.revealText();return;}if(a==='trial-open'){this.trialOpen={epoch:v.epoch};this.trialReason='';this.trialTarget=null;this.trialFacts=new Set();this.render();return;}if(a==='trial-cancel'){this.trialOpen=null;this.render();return;}if(a==='send')return this.send();if(a==='pick')return this.action(this.options[Number(b.dataset.index)]);if(a==='confirm')return this.action(v.me.proposal.proposal,v.me.proposal.slot);if(a==='file')return this.submitTrial();if(a==='trial-evidence'){this.overlay=this.trialEvidenceDialog(v);this.render();return;}if(a==='share'){const result=await this.call(()=>r.act({type:'share-record',fact:b.dataset.id,clientMessageId:crypto.randomUUID()}));if(result?.ok){if(this.feedTab==='actions')this.feedTab='story';this.chatToBottom=true;this.render();}return;}
 if(a==='consent-hide'){this.consentCollapsed=b.dataset.id;this.render();return;}if(a==='consent-show'){this.consentCollapsed=null;this.render();return;}if(a==='consent-yes'||a==='consent-no')return this.call(()=>r.act({type:'support',case:b.dataset.id,accept:a==='consent-yes'}));if(a==='ready')return this.call(()=>r.act({type:'ready'}));if(a==='defend')return this.call(()=>r.act({type:'reaction',defense:b.dataset.defense}));if(a==='protect')return this.call(()=>r.act({type:'protect',target:b.dataset.id}));if(a==='support')return this.call(()=>r.act({type:'support',case:b.dataset.id}));if(a==='vote')return this.call(()=>r.act({type:'vote',vote:b.dataset.vote}));if(a==='accept'||a==='reject')return this.call(()=>r.act({type:'offer',offer:b.dataset.id,accept:a==='accept',fact:this.offerFacts?.[b.dataset.id]||this.el('offer-'+b.dataset.id)?.value}));if(a==='save-will')return this.call(()=>r.act({type:'will',text:this.el('will').value}));if(a==='will'){const p=v.people.find(p=>p.id===b.dataset.id);this.overlay=`<div class="overlay"><div><small>남겨진 글</small><h2>${E(p.name)}의 유언</h2><p class="will-text">${this.richText(p.will||'남긴 유언이 없습니다.')}</p><button data-do="close">닫기</button></div></div>`;this.render();return;}if(a==='again'){this.dismissEnd=false;this.will=undefined;return this.call(()=>r.reopen());}if(a==='dismiss-end'){this.dismissEnd=true;this.root.querySelector('.ending')?.remove();return;}
 }
 /* 2026-11-24 다시 설계 1단계(사용자 "1단계부터"): 모두가 아는 지금 상태 한 줄 */standing(v){if(v.result)return '';const n=v.people.filter(p=>this.live(p)&&!p.downed).length,need=Math.ceil(n/2),left=Math.max(0,((v.cfg?.days||7)-v.day)*3+(3-v.turn));return `<p class="standing">살아 있는 사람 ${n}명 · 마피아 편이 ${need}명 이상이면 장악 · 남은 때 ${left}번(${(v.cfg?.days||7)+1}일째 아침 외부 지원)</p>${v.takeover&&v.takeover.kill>0&&v.takeover.recruit>0?`<p class="standing">마피아 편 ${v.takeover.side}명 · 시민 편 ${v.takeover.kill}명이 죽거나 ${v.takeover.recruit}명이 넘어오면 장악</p>`/* 2026-11-28 B3 가-1: 방법은 말하지 않고 남은 수만 */:''}`;}
 archiveView(v){const entries=v.feed.filter(e=>e.i<v.chapter.from);return `<div class="overlay"><section class="record-archive" role="dialog" aria-modal="true" aria-label="이전 기록"><h2>이전 이야기와 대화</h2>${entries.map(e=>this.line(e,true)).join('')}<button data-do="close">닫기</button></section></div>`;}
 absentView(v){return `<div class="overlay"><section role="dialog" aria-modal="true" aria-label="다른 주민 기록"><h2>현재 눈앞에 없는 주민</h2><p>마지막 목격 기록입니다.</p>${v.people.filter(p=>!p.here&&p.id!==v.me.id&&!this.confirmedDead(p)).map(p=>this.personCard(p,v.me)).join('')}<button data-do="close">닫기</button></section></div>`;}
 npcMenu(v){return `<div class="overlay"><section role="dialog" aria-modal="true"><h2>현장에서 말 걸기</h2><p class="win-clock" data-win-clock></p><p>같은 장소에서 듣는 말입니다. 큰·작은 행동을 쓰지 않습니다.</p><select id="npc-topic" aria-label="물을 내용">${v.npcOptions.map(o=>`<option value="${E(o.topic)}">${E(o.label)}</option>`).join('')}</select><button data-do="npc-send">묻기</button><button data-do="close">닫기</button></section></div>`;}
 storyScrolled(box){/* 사람이 굴린 스크롤만 센다. 칸 크기·CSS로 바뀐 위치는 무시 */if(this.feedTab==='person')return;if(!this.storyHeld&&performance.now()-(this.storyUserAt??-1e9)>1000)return;this.storyStick=box.scrollHeight-box.scrollTop-box.clientHeight<45;}
 chatScrolled(box){/* 대화 칸도 사람이 굴린 스크롤만 센다 */if(!this.chatHeld&&performance.now()-(this.chatUserAt??-1e9)>1000)return;this.chatStick=box.scrollHeight-box.scrollTop-box.clientHeight<45;} followChat(){/* 대화 칸: 따라가는 중인데 끝이 아니면 끝으로. 사람이 굴리는 중에는 건드리지 않음 */if(this.chatStick===false||this.chatHeld||performance.now()-(this.chatUserAt??-1e9)<1000)return;const box=this.el('chat-scroll');if(box&&box.scrollHeight-box.scrollTop-box.clientHeight>=45)box.scrollTop=box.scrollHeight;} followStory(){/* 끝을 따라가는 중인데 끝이 아니면(다시 불러오기·칸 크기 변화) 끝으로. 사람이 굴리는 중에는 건드리지 않음 */if(this.feedTab==='person'||this.storyStick===false||this.storyHeld||performance.now()-(this.storyUserAt??-1e9)<1000)return;const box=this.el('story-scroll');if(box&&box.scrollHeight-box.scrollTop-box.clientHeight>=45)box.scrollTop=box.scrollHeight;}
 tick(){this.followStory();this.followChat();if(this.replay){const clock=this.el('chat-clock');if(clock&&this.now?.view)clock.textContent=this.now.view.progress?.label||this.now.view.time||'기록된 장면';return;}this.acknowledgeStory();if(this.el('chat-clock')){const left=Math.max(0,Math.ceil(this.engine.room.left()||0));const read=['opening','clash','result','summons','decision'].includes(this.now?.view?.stage);const step=this.now?.view?.readingStep;const mv=this.now?.view,fmt=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');if(mv?.stage==='move'&&mv.myMove!==undefined){/* 2026-11-25 코드 검토: 고름 여부는 myMove로만(마감으로 ready가 된 사람은 '갈 곳 마감') */this.el('chat-clock').textContent='갈 곳 정함 · 다른 자리를 기다리는 중';this.el('chat-clock').classList.remove('urgent');}else if(mv?.stage==='move'){/* 2026-11-25: 사람 마감(10초)을 보여 줌 */if(this.moveClock?.epoch!==mv.epoch)this.moveClock={epoch:mv.epoch,start:left};const ms=mv.cfg?.moveSeconds??15,mw=mv.cfg?.moveWaitSeconds??30,total=this.now?.phase?.seconds||this.moveClock.start/* 2026-11-25 코드 검토: 다시 불러와도 맞게 서버가 보낸 단계 전체 길이로 셈 */,hl=mv.ready?0:Math.max(0,Math.ceil(left-total*(1-ms/mw)));this.el('chat-clock').textContent=hl>0?'갈 곳 정하기 '+fmt(hl):'갈 곳 마감 · 다른 자리를 기다리는 중';this.el('chat-clock').classList.toggle('urgent',hl>0&&hl<=3);}else if(mv?.stage==='vote'&&mv.voteClosing){/* 2026-11-25 사람 화면 점검: 모두 표를 내면 첫 30초 뒤(지났으면 곧) 판결 */const total=mv.cfg?.voteSeconds??120,rem=Math.max(0,Math.ceil(left-(total-30)));this.el('chat-clock').textContent=rem>1?'모두 표를 냄 · '+fmt(rem)+' 뒤 판결':'모두 표를 냄 · 곧 판결';this.el('chat-clock').classList.remove('urgent');}else{this.el('chat-clock').textContent=step==='text'?'이야기·채팅 '+fmt(left):(read?'읽는 시간 ':'남은 시간 ')+fmt(left);this.el('chat-clock').classList.remove('urgent');}/* 2026-11-27 사용자 선택 "창에 남은 시간": 행동 창·동의 창·말 걸기 창에도 같은 시계, 10초 이하면 붉게 */for(const el of this.root.querySelectorAll('[data-win-clock]')){el.textContent='남은 시간 '+fmt(left);el.classList.toggle('urgent',left<=10);}/* 제안 C1a: 조용하면 끝까지 남은 시간(말이 오면 서버가 새 표시를 보냄) */const qv=mv?.stage==='trial'?mv.trial?.quiet:null;if(qv){if(this.quietClock?.mark!==qv.mark||this.quietClock?.epoch!==mv.epoch||this.quietClock?.trial!==mv.trial?.id)this.quietClock={mark:qv.mark,epoch:mv.epoch,trial:mv.trial?.id,start:left,after:qv.left};const qr=Math.max(0,Math.ceil(this.quietClock.after-(this.quietClock.start-left)));for(const el of this.root.querySelectorAll('[data-quiet]'))el.textContent=QUIET(qr,qv.n);}}if(this.el('elapsed')){const t=this.now?.view?.elapsed||0;this.el('elapsed').textContent=`${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`;}}
}
/* 2026-11-24 사용자: "ai도 당연히 인간이 보는 화면으로 똑같이 보면서 게임해야죠 안그럼 게임을 제대로 하는지도 알 수도 없잖아요." → 사용자가 고른 방식 "화면 글".
   AI 자리에 사람 화면을 이 파일의 같은 코드로 그려 글로 준다. 사람이 눌러서 열어 볼 수 있는 탭과 창은 모두 펼쳐 한 번에 보인다.
   AI는 화면의 버튼 이름과 창의 목록 항목으로 답하고, press()가 그 답을 사람 화면이 보내는 요청과 같은 모양으로 바꾼다(처리는 10Session.js의 act 하나). */
function archivedVoteCounts(frame,v) {
  const counts={guilty:0,innocent:0,abstain:0};
  for(const seat of Object.values(frame.views)){
    if(seat?.stage!=='vote'||!seat.trial||seat.trial.id!==v.trial.id||seat.trial.target!==v.trial.target)return null;
    const p=seat.me, vote=seat.trial.vote;
    if(p.hp>0&&!p.masked&&p.id!==v.trial.target&&Object.hasOwn(counts,vote))counts[vote]++;
  }
  return Number.isInteger(v.progress?.done)&&counts.guilty+counts.innocent+counts.abstain===v.progress.done?counts:null;
}
function moveConfirmation(place) {
  if(place==='')return '여기 머물기';
  if(place==='home')return '방문 확정';
  return C.places[place]?C.withRo(C.places[place].short)+' 이동':'이동';
}
const PUBLIC_USE={hall:'이곳에서 재판을 신청할 수 있습니다.',clinic:'이곳에서 치료받을 수 있습니다.',home:'방문할 집을 고릅니다.'};
const destinationUses={
 hall:'고발할 사람과 이유를 골라 하루 한 번 재판을 신청할 수 있습니다.',
 warehouse:'도구 창고에서 삽을 챙길 수 있습니다. 광부를 만나면 갱도에서 누구를 봤는지 물어볼 수 있습니다.',
 tavern:'술집 주인을 만나면 직접 본 손님이 언제 왔는지, 어떤 소문을 들었는지 물어볼 수 있습니다.',
 chapel:'종지기를 만나면 직접 본 손님이 언제 왔는지, 리스의 장례에 대해 무엇을 아는지 물어볼 수 있습니다.',
 home:'내 집에 가거나 방문할 집을 고릅니다. 골목에서 아이를 만나면 무엇을 봤는지 물어볼 수 있습니다.',
 rail:'선로 옆에서 상인을 만나면 물건을 살 수 있습니다. 살 수 있는 물건은 신용과 재고에 따라 달라집니다.',
 office:'보안관 사무소를 수색해 현장에 남은 흔적을 조사할 수 있습니다.',
 union:'현장을 수색해 도일의 노조 장부에 어떤 기록이 남았는지 조사할 수 있습니다.',
 bridge:'선로가 끊긴 자리에서 현장을 수색해 남은 흔적을 조사할 수 있습니다.',
 hideout:'밤에 같은 편과 의논하고 물건을 건넬 수 있습니다.'
};
function destinationRoleEffect(me,place,cfg){
 switch(me.role){
  case 'doctor':{
   const usual=(cfg.healBase??C.config.healBase)+(cfg.healDoctor??C.config.healDoctor);
   const amount=place==='clinic'?usual+(cfg.healClinic??C.config.healClinic):usual;
   return `치료제 1개로 체력을 최대 ${amount} 회복시킵니다.`+(place==='clinic'?` 다른 장소에서는 최대 ${usual}입니다.`:'');
  }
  case 'sheriff':case 'consigliere':
   if(me.role==='sheriff'&&place==='office')return '리스의 동료인 보안관은 처음부터 리스의 책상 서랍을 조사할 수 있습니다.';
   return '같은 장소에서 보이는 사람을 조사할 때 판정에 +3을 받습니다.';
  case 'detective':return '낮에는 이곳에 머물면서 다른 장소에 있는 사람도 추적할 수 있습니다.';
  case 'reporter':return '사진기가 있으면 같은 장소에 보이는 사람을 찍어 당시 현장을 사진으로 남길 수 있습니다.';
  case 'guard':return '다른 사람을 대신해 공격을 막으면 방어 판정에 +2를 받습니다.';
  case 'jailor':case 'kidnapper':return '같은 장소의 상대 한 명을 하루 한 번 구금할 수 있습니다. 대결에서 이기면 상대의 다음 큰 행동을 막습니다.';
  case 'godfather':return '우리 편이 된 도일을 만나면 다음 낮의 첫 방문자를 거짓 고발하라고 지시할 수 있습니다.';
  case 'mafioso':return `단검으로 공격하면 피해가 ${C.weapons.knife.roleBonus.mafioso} 늘어납니다.`;
  case 'shopkeeper':if(place==='rail')return '상인과의 거래 신용이 1인 상태로 시작합니다.';break;
  case 'pharmacist':if(me.stats?.medical!=null)return `붕대로 지혈할 때 내 치료 능력 ${me.stats.medical}을 사용합니다.`;break;
 }
 return me.stats?.observe==null?'':`현장 수색에는 내 관찰 능력 ${me.stats.observe}을 사용합니다.`;
}
function hiddenMoveWarning(v,choice){
 if(!v.me.hidden||!choice||choice===v.me.location&&choice!=='home')return '';
 return '<p class="hidden-move-warning">이동 후 숨기 판정에 실패하면 모습이 드러납니다.</p>';
}
function placeDistance(v,key){
 return key===v.me.location?'내 위치':'거리 '+C.distance(v.me.location,key);
}
function destinationInfo(v,choice,prefix=''){
 const key=choice===''?v.me.location:choice,place=C.places[key];
 if(!place)return '';
 const cfg=v.cfg||{};
 const use=key==='clinic'?`붕대를 살 수 있습니다. 치료제가 남아 있으면 간호사에게 소지금 ${cfg.nursePrice??C.config.nursePrice}를 내고 체력을 최대 ${cfg.nurseHeal??C.config.nurseHeal} 회복합니다.`:destinationUses[key];
 const effect=destinationRoleEffect(v.me,key,cfg),role=C.roles[v.me.role]?.name;
 return `<div class="destination-description" aria-live="polite"><h3>${E(prefix+place.name)}</h3>${hiddenMoveWarning(v,choice)}<p>${E(use||place.text||'')}</p>${effect&&role?`<p class="destination-role"><b>${E(role)}</b> · ${E(effect)}</p>`:''}</div>`;
}
/* 2026-11-28 관전하는 사람이 누를 수 있는 것: 화면 안에서만 바뀌는 단추 */const WATCH_LOCAL=new Set(['move-choice','move-home','pick-house','tab','feed-tab','people-tab','switch-slot','term','sound','close','leave','leave-confirm','again','archive','dismiss-end','consent-show','consent-hide','composition','newspaper','photo','will','cancel-picker']);
const SCREEN_ACTS=new Set(['stay-here','action-group','scene-choice','trial-open','npc-menu','move-choice','move-home'/* 2026-11-25 주택가 → 집 목록 */,'call-help'/* 2026-11-25 쓰러진 사람 도움 청하기 */,'give-item'/* 2026-11-28 밤 회의 아이템 전달하기 */,'defend','protect','vote','consent-yes','consent-no','accept','reject','hazard','share','save-will','extend-time'/* 2026-11-25 C1 판: 재판 대화 [시간 30초 추가](사람 화면 시계 옆) */]);
const screenDec=t=>String(t).replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&');
const screenAttrs=t=>{const o={};String(t||'').replace(/([\w-]+)(?:="([^"]*)")?/g,(m,k,x)=>{o[k]=x===undefined?true:screenDec(x);return m;});return o;};
const screenFlat=h=>screenDec(String(h).replace(/<[^>]+>/g,' ')).replace(/\s+/g,' ').trim();
const screenNorm=x=>String(x??'').replace(/\s+/g,' ').trim();
function screenUI(v){const u=Object.create(UI.prototype);Object.assign(u,{now:{view:v,room:'',round:0},sound:{enabled:false},selected:null,tab:'self',draft:'',chatMode:'say',overlay:null,feedTab:'story',peopleTab:'players',typing:new Map(),stayEpoch:v.turn===2?null:v.epoch});return u;}
/* HTML → 글. 버튼은 자리표(\u0001번호\u0001)로 두었다가 이름이 정해지면 [이름]으로 바꾼다. 목록은 줄마다 "- ", 고르는 근거는 "□ 근거 n." */
function screenText(html,ctx){let h=String(html||'');if(!h)return '';
 /* 사람 화면에서 보이지 않는 것(trpg.css의 .initial·.line>small display:none, 장식)은 뺀다 */
 h=h.replace(/<(span|i)[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/\1>/g,'').replace(/<span class="initial">[\s\S]*?<\/span>/g,'').replace(/<i[^>]*><\/i>/g,'').replace(/(<article class="line[^"]*"[^>]*>)<small>[\s\S]*?<\/small>/g,'$1');
 /* 눌러서 설명을 보는 낱말(NPC 카드 포함)과 사람 이름(누르면 인물 정보가 열림)은 화면에 나온 것을 모아 둔다 */
 for(const m of h.matchAll(/data-do="term" data-term="([^"]*)" data-kind="([^"]*)"/g))ctx.terms.set(screenDec(m[1]),m[2]);
 h=h.replace(/<button type="button" class="term[^"]*"([^>]*)>([\s\S]*?)<\/button>/g,(m,at,inner)=>{const a=screenAttrs(at);if(a['data-term'])ctx.terms.set(a['data-term'],a['data-kind']);if(a['data-do']==='person'&&a['data-id'])ctx.people.add(a['data-id']);return inner;});
 h=h.replace(/<button class="person [^"]*"([^>]*)>([\s\S]*?)<\/button>/g,(m,at,inner)=>{const a=screenAttrs(at);if(a['data-type']!=='npc'&&a['data-id'])ctx.people.add(a['data-id']);return '<div>'+inner+'</div>';});
 h=h.replace(/<label class="fact-choice">([\s\S]*?)<\/label>/g,(m,inner)=>{const a=screenAttrs((/<input([^>]*)>/.exec(inner)||[])[1]);const no=(/기록 (\d+)/.exec(screenFlat(inner))||[])[1];ctx.checks.push({no,id:a['data-case-fact']});return `<div>□ ${screenFlat(inner)}</div>`;});
 h=h.replace(/<label class="place-opt[^"]*">([\s\S]*?)<\/label>/g,(m,inner)=>{const b=/<b>([\s\S]*?)<\/b>/.exec(inner),rest=screenFlat(inner.replace(/<b>[\s\S]*?<\/b>/,''));return `<div>- ${screenFlat(b?b[1]:inner)}${rest?' · '+rest:''}</div>`;});
 h=h.replace(/<select([^>]*)>([\s\S]*?)<\/select>/g,(m,at,inner)=>{const pick=/data-pick-field/.test(at),os=[...inner.matchAll(/<option([^>]*)>([\s\S]*?)<\/option>/g)];/* 창의 목록은 줄마다, 그 밖의 선택 상자(예상 직업 등)는 한 줄에 */return pick?'<div>'+os.map(o=>`<div>- ${screenFlat(o[2])}</div>`).join('')+'</div>':' '+os.map(o=>screenFlat(o[2])+(/\bselected\b/.test(o[1])?'(지금 골라 둠)':'')).join(' / ')+' ';});
 h=h.replace(/<textarea([^>]*)>([\s\S]*?)<\/textarea>/g,(m,at,inner)=>{const a=screenAttrs(at),now=screenFlat(inner);return `<div>[입력 칸${a.placeholder?': '+a.placeholder:''}]${now?' 지금 적힌 글: '+now:''}</div>`;});
 h=h.replace(/<input([^>]*)>/g,(m,at)=>{const a=screenAttrs(at);if(['radio','checkbox'].includes(a.type))return '';return `<div>[입력 칸${a.placeholder?': '+a.placeholder:''}]${a.value?' 지금 적힌 글: '+a.value:''}</div>`;});
 h=h.replace(/<button([^>]*)>([\s\S]*?)<\/button>/g,(m,at,inner)=>{const a=screenAttrs(at),label=screenFlat(inner);if(!SCREEN_ACTS.has(a['data-do'])||!label)return '';return '\n\u0001'+(ctx.buttons.push({label,do:a['data-do'],data:a,disabled:!!a.disabled})-1)+'\u0001\n';});
 h=h.replace(/<\/?(h[1-6]|p|div|article|section|aside|blockquote|li|ul|ol|label|tr|table|thead|tbody|nav|header|main|figure|figcaption|br)\b[^>]*>/g,'\n').replace(/<\/t[dh]>/g,' | ');
 return screenDec(h.replace(/<[^>]+>/g,' ')).split('\n').map(l=>l.replace(/[ \t ]+/g,' ').trim()).filter(Boolean).join('\n');}
/* 창 안의 목록(라디오·선택 상자)을 [{key, options:[{value,name}]}]로 */
function screenFields(html){const out=[],get=k=>{let f=out.find(x=>x.key===k);if(!f)out.push(f={key:k,options:[]});return f;};
 for(const m of String(html).matchAll(/<label class="place-opt[^"]*">([\s\S]*?)<\/label>/g)){const a=screenAttrs((/<input([^>]*)>/.exec(m[1])||[])[1]);if(!a['data-pick-field'])continue;const b=/<b>([\s\S]*?)<\/b>/.exec(m[1]);get(a['data-pick-field']).options.push({value:a.value,name:screenFlat(b?b[1]:m[1])});}
 for(const m of String(html).matchAll(/<select([^>]*)>([\s\S]*?)<\/select>/g)){const a=screenAttrs(m[1]);if(!a['data-pick-field'])continue;const f=get(a['data-pick-field']);for(const o of m[2].matchAll(/<option([^>]*)>([\s\S]*?)<\/option>/g))f.options.push({value:screenAttrs(o[1]).value,name:screenFlat(o[2])});}
 return out;}
/* 고른 글로 목록 항목 찾기: 같은 이름 → "이름 · 설명"처럼 설명까지 옮겨 적은 것 → 이름의 앞부분(하나뿐일 때) */
function screenMatch(options,picks){for(const p of picks){const hit=options.find(o=>screenNorm(o.name)===p);if(hit)return hit;}
 for(const p of picks){const hit=options.find(o=>{const n=screenNorm(o.name);return n&&(p.startsWith(n+' ·')||p.startsWith(n+' —')||p.startsWith(n+' ('));});if(hit)return hit;}
 for(const p of picks){if(p.length<2)continue;const hits=options.filter(o=>screenNorm(o.name).startsWith(p));if(hits.length===1)return hits[0];}return null;}
function courtNotes(known){
 const chosen=new Map();
 for(const note of known.filter(k=>!k.teamOnly)){
  const origin=note.origin||note.id,prior=chosen.get(origin);
  if(!prior||(prior.via?.length||0)>(note.via?.length||0))chosen.set(origin,note);
 }
 return [...chosen.values()];
}
// 열린 탭을 한꺼번에 읽는 플레이어에게 같은 목격을 같은 기록 번호로 연결한다.
function linkRepeatedSightings(text,known){
 const counts=new Map();for(const k of known)counts.set(k.text,(counts.get(k.text)||0)+1);
 for(const [i,k] of known.entries()){
  if(k.kind!=='observed'||!k.text.includes('마피아 전용 행동')||counts.get(k.text)!==1)continue;
  const body=k.text.trim(),ref='같은 목격 · 수첩 기록 '+(i+1);
  const start=text.indexOf('■ 내 단서\n'),end=start<0?-1:text.indexOf('\n■ ',start+1);
  const before=start<0?text:text.slice(0,start),notes=start<0?'':text.slice(start,end<0?text.length:end),after=end<0?'':text.slice(end);
  if((before+after).split(body).length<2)continue;
  let seen=false;const reduce=part=>part.replaceAll(body,()=>{if(!seen){seen=true;return body;}return ref;});
  text=reduce(before)+notes+reduce(after);
 }
 return text;
}
const NoirScreen={
 // A player can click the map and its confirmation in two consecutive steps.
 movementPresses(screen, input) {
  const steps=(Array.isArray(input)?input:input&&typeof input==='object'?[input]:[]).slice(0,6);
  const result=[];
  for(let i=0;i<steps.length;i++){
   const step=steps[i];
   if(!step||typeof step!=='object')continue;
   const button=screen.buttons.find(b=>!b.disabled&&b.name===screenNorm(step['버튼']));
   const next=steps[i+1];
   if(next&&button&&(button.do==='move-choice'||button.do==='move-home')){
    const confirm=moveConfirmation(button.do==='move-home'?'home':button.data['data-place']);
    if(screenNorm(next['버튼'])===confirm){
     const picks=step['고른 것'];
     result.push({...step,'고른 것':[...(Array.isArray(picks)?picks:picks?[picks]:[]),confirm]});
     i++;
     continue;
    }
   }
   result.push(step);
  }
  return result;
 },
 statusOf(v,name){
   const u=screenUI(v),p=u.herePlayers(v).find(p=>u.shownName(p,v.me)===name),n=u.localNpcs(v).find(n=>n.name===name);
   const html=name==='나'?u.playerStatus(v.people.find(p=>p.id===v.me.id)||v.me,v.me):p?u.playerStatus(p,v.me):n?u.npcStatus(n):'';
   return html?screenText(html,{buttons:[],terms:new Map(),checks:[],people:new Set()}):null;
 },
 deadRoster(v){
  const u=screenUI(v);
  u.peopleTab='dead';
  return screenText(u.deadCards(v),{buttons:[],terms:new Map(),checks:[],people:new Set()});
 },
 /* v: 그 자리의 화면 정보(C.view). 돌려주는 것: text(화면 글), buttons(누를 수 있는 버튼과 버튼이 여는 창) */
 read(v){const u=screenUI(v),me=v.me,ctx={buttons:[],terms:new Map(),checks:[],people:new Set()},parts=[];const sec=(title,html)=>{const t=screenText(html,ctx);if(t)parts.push('■ '+title+'\n'+t);};
  const play=u.play(v),cut=(a,b)=>{const i=play.indexOf(a);if(i<0)return '';const j=b?play.indexOf(b,i):-1;return play.slice(i,j<0?undefined:j);};
  const where=cut('<div class="location-bar">','<div class="scene-info">').split('<section class="destination-panel"')[0];
  sec('지금',where+cut('<div class="scene-info">','<div class="story-title">')+cut('<b id="chat-clock"','</div>')/* 2026-11-25: 시계 옆 버튼(재판 시간 30초 추가)도 사람 화면처럼. 단계 이름은 위와 같아 뺌 */);
  sec('내 인물',cut('<div class="self-card">','<nav>')+cut('<div class="time-budget">','</aside>'));
  sec('주민 명단 · 플레이어',(u.confirmedDead(me)?u.playerStatus(v.people.find(p=>p.id===me.id)||me,me):'')+u.herePlayers(v).map(p=>u.personCard(p,me)).join(''));
  sec('주민 명단 · NPC',u.npcCards(v));
  const infoAt=parts.length;/* 인물 정보는 사람 화면에서 이름이나 카드를 눌러 열 수 있는 사람만(아래에서 화면에 나온 이름을 모은 뒤 채운다) */
  sec('직업 구성',u.compositionDialog(v));
  if(v.chapter)sec('이전 기록',u.archiveView(v));
  u.feedTab='story';sec('기록',u.feedHtml(v));
  sec('채팅',u.chatHtml(v));
  for(const [tab,title] of [['self','능력'],['bag','소지품'],['notes','내 단서'],['story','이어지는 사건'],['press','신문'],['rules','게임 정보'],['will','유언']]){if(tab==='press'&&!v.newspapers?.length&&me.role!=='reporter')continue;u.tab=tab;sec(title,u.right(v));}u.tab='self';
  for(const n of v.newspapers||[])sec('신문 제'+n.number+'호',u.paperDialog(n));
  for(const ph of me.photos||[])sec('내 사진 · '+ph.time+' · '+(C.places[ph.place]?.name||''),u.photoView(ph));
  if(v.trial)sec('재판 근거',u.trialEvidenceDialog(v));
  if(v.stage==='verdict'&&v.verdict)sec('판결',u.verdictScene(v));
  if(v.result&&v.stage!=='decision')sec('이야기의 끝',u.ending(v));
  if(v.stage==='consent'&&v.consent&&me.hp>0)sec('재판 개정 동의 창',u.consentDialog(v));
  const act=screenText(u.npcButtons(v)+u.actionPanel(v),ctx);
  {const info=[],done=new Set();for(let more=true;more;){more=false;for(const p of v.people){if(done.has(p.id)||!ctx.people.has(p.id))continue;done.add(p.id);if(p.id!==me.id&&!u.live(p)&&!p.downed)continue;more=true;u.selected=p.id;const t=screenText(u.personInfo(v),ctx);if(t)info.push('■ 인물 정보 · '+p.name+'\n'+t);}}u.selected=null;parts.splice(infoAt,0,...info);}
  /* 버튼이 여는 창: 사람이 버튼을 누르면 뜨는 창을 같은 코드로 그린다 */
  const wins=[],first=ctx.buttons.length;
  for(const b of ctx.buttons.slice(0,first)){if(b.disabled)continue;const d=b.data,S=d['data-slot'];let html='',kind=null;
   if(b.do==='action-group'){const T=d['data-type'];u.actionSlot=S;u.options=u.optionsBySlot?.[S]||[];const opts=u.options.filter(x=>groupOf(x)===T);if(!opts.length)continue;
    if(T==='publish'){u.pressDraft={photo:me.photos?.[0]?.id,'press-headline':'','press-article':''};html=u.pressDialog(v)+'<p>적은 글에 제목과 본문을 순서대로 담습니다. 한 글로 보낼 때는 첫 줄에 제목을 쓰고 다음 줄부터 본문을 씁니다.</p>';b.win={kind:'publish',photos:(me.photos||[]).filter(p=>!p.published).map(p=>({value:p.id,name:screenFlat(`${p.time} · ${C.places[p.place].name} · ${p.subjects.find(s=>s.id===p.target)?.name||'현장'}`)}))};}
    else if(opts.length===1&&!opts[0].warn&&!PICK_TYPES.includes(opts[0].type)&&groupOf(opts[0])===opts[0].type/* 2026-11-28: 사람 화면과 같이 묶음 단추는 창을 보인다 */){b.win={kind:'direct',action:opts[0],slot:S};continue;}
    else if(T.startsWith('group:')){u.actionPicker={type:T,epoch:v.epoch,stage:v.stage,slot:S};const all=u.pickerChoices(),kinds=[...new Map(all.map(a=>[a._kind,a])).values()];if(!kinds.length)continue;const parts=[],wk=[];kinds.forEach((k,i)=>{u.actionPicker={type:T,epoch:v.epoch,stage:v.stage,slot:S,kind:k._kind};let h=u.pickerView(v);if(!h)return;h=h.replace(/<p class="picker-summary">[\s\S]*?<\/p>/,'').replace(/<p class="picker-warn">[\s\S]*?<\/p>/,'');const fields=screenFields(h).filter(x=>x.key!=='kind');{/* 2026-11-25: 대상을 고르면 사람 화면에 나오는 행동 글·설명·경고를 대상마다 */const ko=all.filter(a=>a._kind===k._kind);if(ko.length&&sceneKind(ko[0]))h=h.replace(/<p class="pick-hint">[\s\S]*?<\/p>/,'')+ko.map(o=>`<p>${E(o.label)}${o.hint?': '+E(o.hint):''}${o.warn?' · 경고 · '+E(o.warn):''}</p>`).join('');}if(i>0){h=h.replace(/<!--kinds-->[\s\S]*?<!--\/kinds-->/,'').replace(/<small>[^<]*<\/small><h2 id="picker-title">[^<]*<\/h2>/,'');/* 더 고를 것도 덧붙일 설명도 없으면 그 행동의 칸은 쓰지 않음 */if(!screenText(h,{buttons:[],terms:new Map(),checks:[],people:new Set()}).trim()){wk.push({kind:k._kind,name:k._kindName,fields,opts:all.filter(a=>a._kind===k._kind)});return;}}parts.push(i===0?h:`<p>「${E(k._kindName)}」${OBJ(k._kindName)} 고르면:</p>`+h);wk.push({kind:k._kind,name:k._kindName,fields,opts:all.filter(a=>a._kind===k._kind)});});html=parts.join('');b.win={kind:'group',type:T,slot:S,kinds:wk};}
    else{const q={type:T,epoch:v.epoch,stage:v.stage,slot:S};u.actionPicker=q;if(T==='attack'){/* 2026-11-25: 사람 화면과 같은 순서(밤에는 집 습격이 맨 위)의 첫 대상 */const own=u.pickerChoices().find(a=>a.type==='attack');if(own)q.target=own.target;}html=u.pickerView(v);if(!html)continue;const all=u.pickerChoices();
     if(T==='move'&&all.length)html+=hiddenMoveWarning(v,all[0].place);
     html=html.replace(/<p class="picker-summary">[\s\S]*?<\/p>/,'').replace(/<p class="picker-warn">[\s\S]*?<\/p>/,'')+all.filter(a=>a.warn).map(a=>`<p>경고가 붙는 선택 · ${E(a.label)}: ${E(a.warn)}</p>`).join('');
     b.win={kind:'picker',type:T,slot:T==='move'&&u.freeMoveOpen(v)?'small':S,fields:screenFields(html),opts:all};}
    kind=b.win.kind;}
   else if(b.do==='scene-choice'){u.options=u.optionsBySlot?.[S]||[];const c=u.options[Number(d['data-index'])];if(!c)continue;u.actionPicker={type:'scene',sceneKey:c.sceneKey,eventId:c.eventId,pathIndex:c.pathIndex,epoch:v.epoch,stage:v.stage,slot:S};const opts=u.pickerChoices();if(!opts.length)continue;
    /* 사람 화면의 선택 상자에 같은 이름이 여럿이면(차례로만 가를 수 있음) #번호를 붙인다 */const nm=opts.map(o=>screenFlat(o.label)),cnt={},k={};nm.forEach(n=>cnt[n]=(cnt[n]||0)+1);const names=nm.map(n=>cnt[n]>1?n+' #'+(k[n]=(k[n]||0)+1):n);
    html=`<p>${S==='small'?'작은 행동 · 나에게 즉시 결과':'큰 행동 · 결과는 모두 함께 처리'}</p><p>무엇을 합니까?</p>`+opts.map((o,i)=>`<label class="place-opt"><b>${E(names[i])}</b><span>${E(o.hint||'')}${o.warn?' · 경고 · '+E(o.warn):''}</span></label>`).join('');b.win={kind:'scene',slot:S,options:names.map((n,i)=>({value:i,name:n})),opts};kind='scene';}
   else if(b.do==='trial-open'){u.trialFacts=new Set();u.trialTarget=null;u.trialReason='';const at=ctx.checks.length;html=u.trialDialog(v);b.win={kind:'trial',people:v.people.filter(p=>u.live(p)&&p.id!==me.id).map(p=>({value:p.id,name:p.name})),checksFrom:at};kind='trial';}
   else if(b.do==='npc-menu'){html=u.npcMenu(v);b.win={kind:'npc',options:(v.npcOptions||[]).map(o=>({value:o.topic,name:screenFlat(o.label)}))};kind='npc';}
   else if(b.do==='move-choice'&&!b.disabled){
     const place=d['data-place'];
     html=destinationInfo(v,place)+'<p>'+E(moveConfirmation(place))+'</p>';
     kind='move';
   }
   else if(b.do==='move-home'){html=destinationInfo(v,'home')+u.homeDeck(v)+'<p>방문 확정</p>';b.win={kind:'house',options:u.homeList(v).map(h=>({value:h.id,name:h.name}))};kind='house';}
   else if(b.do==='accept'){const o=(v.offers||[]).find(x=>x.id===d['data-id']);if(o?.kind==='help'&&o.request==='testimony')b.win={kind:'offer',facts:me.known.map(k=>({value:k.id,name:screenFlat(u.richText(k.text))}))};continue;}
   else continue;
   const t=screenText(html,ctx);if(b.win?.kind==='trial')b.win.checks=ctx.checks.slice(b.win.checksFrom);wins.push({b,t});}
  u.actionPicker=null;
  const gloss=[...ctx.terms].filter(([w,k])=>k&&k!=='player'&&GLOSSARY[w]).map(([w,k])=>`${w} (${KIND_NAME[k]||''}): ${GLOSSARY[w]}`);
  /* 같은 이름의 버튼은 칸(작은 행동·큰 행동)을, 그래도 같으면 #번호를 붙여 가른다 */
  const btns=ctx.buttons.slice(0,first),count=l=>btns.filter(b=>b.label===l).length,slotName=b=>b.data['data-slot']==='small'?'작은 행동':b.data['data-slot']==='big'?'큰 행동':'';
  for(const b of btns)b.name=count(b.label)>1&&slotName(b)?b.label+' · '+slotName(b):b.label;
  /* 2026-11-25 자율 순환: 같은 기록의 대화로 전하기 버튼(인물 정보·수첩)은 하나로 */for(let i=btns.length-1;i>=0;i--){const b=btns[i];if(b.data?.['data-do']==='share'&&btns.findIndex(o=>o.data?.['data-do']==='share'&&o.data?.['data-id']===b.data?.['data-id'])<i)btns.splice(i,1);}
  const dup={},seen={};for(const b of btns)dup[b.name]=(dup[b.name]||0)+1;for(const b of btns){const base=b.name;if(dup[base]>1){seen[base]=(seen[base]||0)+1;b.name=base+' #'+seen[base];}}
  const text=[...parts,gloss.length?'■ 낱말 설명\n'+gloss.join('\n'):'',act?'■ 행동\n'+act:'',...wins.map(w=>'■ 창 · ['+w.b.name+']'+OBJ(w.b.name)+' 누르면 열리는 창\n'+w.t)].filter(Boolean).join('\n\n').replace(/\u0001(\d+)\u0001/g,(m,i)=>{const b=ctx.buttons[i];if(!b||!b.name)return '';return '['+b.name+']'+(/(^|\s)picked(\s|$)/.test(b.data.class||'')||b.data['aria-pressed']==='true'?' (고른 것)':'')+(b.disabled?' (지금 누를 수 없음)':'')+(b.data.title?' — '+b.data.title:'');});
  return {text:linkRepeatedSightings(text,me.known),buttons:btns,epoch:v.epoch,stage:v.stage};},
 /* 누름 하나({"버튼","고른 것","적은 글"})를 사람 화면이 보내는 요청으로. 돌려주는 것: {req} 또는 {error} */
 press(v,scr,ans){const name=screenNorm(ans?.['버튼']);if(!name)return {error:'버튼 이름이 없음'};
  const b=scr.buttons.find(b=>b.name===name)||scr.buttons.find(b=>screenNorm(b.name)===name)||scr.buttons.find(b=>screenNorm(b.label)===name&&!b.disabled)||scr.buttons.find(b=>name.startsWith('['+b.name+']'))||(()=>{/* 2026-11-25 run30·31: "이동하기 (행동 소모 없음)"을 "이동하기"로 줄여 누른 것 — 앞부분이 맞는 버튼이 하나뿐일 때만 그 버튼 */const hits=scr.buttons.filter(b=>!b.disabled&&screenNorm(b.name).startsWith(name+' '));return hits.length===1?hits[0]:null;})();
  if(!b)return {error:'화면에 없는 버튼: '+name};if(b.disabled)return {error:'지금 누를 수 없는 버튼: '+name};
  const arr=x=>Array.isArray(x)?x:x==null||x===''?[]:[x],picks=arr(ans['고른 것']).map(screenNorm).filter(Boolean),texts=arr(ans['적은 글']).map(x=>String(x).trim()),d=b.data,w=b.win;
  const A=(action,slot)=>({req:{type:'action',action,slot,epoch:v.epoch,stage:v.stage}});
  switch(b.do){
   case 'stay-here':return {req:{type:'night-stay',epoch:v.epoch,stage:v.stage}};
   case 'action-group':{if(!w)return {error:'열리지 않는 버튼: '+name};if(w.kind==='direct')return A(w.action,w.slot);
    if(w.kind==='group'){const k=screenMatch(w.kinds.map(x=>({value:x.kind,name:x.name})),picks),K=w.kinds.find(x=>x.kind===(k?k.value:w.kinds[0].kind));const q={};for(const fl of K.fields){const hit=screenMatch(fl.options,picks);q[fl.key]=hit?hit.value:fl.options[0]?.value;}const chosen=K.opts.find(x=>PICK_KEYS.every(kk=>!x[kk]||q[kk]===undefined/* 2026-11-25: 창에 고를 칸이 없는 항목은 맞춰 보지 않음 */||x[kk]===q[kk]));if(!chosen)return {error:'고른 항목으로 할 수 있는 행동이 없음: '+name+' '+picks.join(', ')};const {_kind,_kindName,...clean}=chosen;return A(clean,w.slot);}
    if(w.kind==='publish'){
     const photo=screenMatch(w.photos,picks)||w.photos[0];
     if(texts.length===1){
      const draft=texts[0];
      const labeled=/^\s*(?:신문\s*)?제목\s*[:：]\s*([^\n]+)\n[\s\S]*?(?:기사\s*)?본문\s*[:：]\s*([\s\S]*)$/.exec(draft);
      const lines=labeled||(!/^(?:(?:신문\s*)?제목|(?:기사\s*)?본문)\s*[:：]/.test(draft)&&/^([^\r\n]{1,80})\r?\n([\s\S]+)$/.exec(draft));
      if(lines)texts.splice(0,1,lines[1].trim(),lines[2].trim());
     }
     if(!texts[0]||!texts[1])return {error:'신문 제목과 기사 본문을 적어야 함'};
     return A({type:'publish',photo:photo?.value,headline:texts[0].slice(0,80),article:texts[1].slice(0,500)},'big');
    }
    if(w.type==='move'&&!screenMatch(w.fields.find(f=>f.key==='place')?.options||[],picks))return {error:'갈 장소를 골라 주세요.'};
    const q={type:w.type};for(const f of w.fields){const hit=screenMatch(f.options,picks);q[f.key]=hit?hit.value:f.options[0]?.value;}
    const chosen=w.opts.find(x=>PICK_KEYS.every(k=>!x[k]||q[k]===undefined/* 2026-11-25: 창에 고를 칸이 없는 항목은 맞춰 보지 않음(구매 창의 item) */||x[k]===q[k]));if(!chosen)return {error:'고른 항목으로 할 수 있는 행동이 없음: '+name+' '+picks.join(', ')};
    if(w.type==='attack'&&!chosen._scene&&q.flee===undefined)q.flee=Object.keys(C.places).find(k=>k!==v.me.location&&!C.places[k].secret);
    return A(chosen._scene?chosen._scene:w.type==='attack'&&q.flee?{...chosen,flee:q.flee}:chosen,w.slot);}
   case 'scene-choice':{if(!w)return {error:'열리지 않는 버튼: '+name};const hit=screenMatch(w.options,picks);return A(w.opts[hit?hit.value:0],w.slot);}
   case 'trial-open':{const t=screenMatch(w.people,picks)||w.people[0];if(!t)return {error:'고발할 사람이 없음'};const facts=[...new Set(picks.map(p=>/^(?:□\s*)?(?:근거|기록)?\s*(\d+)\.?$/.exec(p)?.[1]).filter(Boolean).map(n=>w.checks.find(c=>c.no===n)?.id).filter(Boolean))];
    if(!texts[0])return {error:'재판 신청 이유를 적어야 함'};if(facts.length>5)return {error:'근거는 다섯 개까지'};return A({type:'file',target:t.value,reason:texts[0].slice(0,300),facts},'big');}
   case 'npc-menu':{const o=screenMatch(w.options,picks)||w.options[0];return o?{req:{type:'npc-talk',topic:o.value}}:{error:'물을 것이 없음'};}
   case 'move-home':{if(!picks.includes('방문 확정'))return {error:'방문 확정을 골라 주세요.'};if(!w)return {error:'열리지 않는 버튼: '+name};const o=screenMatch(w.options,picks);if(!o)return {error:'갈 집을 고르지 않음'};return A({type:'move',place:'home',house:o.value},'small');}
   case 'call-help':return {req:{type:'call-help'}};
   case 'give-item':return {req:{type:'give-item',item:d['data-item'],target:d['data-target']}};
   case 'extend-time':return {req:{type:'extend-time'}};
   case 'move-choice':{
     const place=d['data-place'];
     const label=moveConfirmation(place);
     if(!picks.includes(screenNorm(label))&&!picks.includes(screenNorm(label+' · 확정')))return {error:'선택 후 '+label+' 버튼으로 확정해 주세요.'};
     return A(place?{type:'move',place}:{type:'stay'},'small');
   }
   case 'defend':return {req:{type:'reaction',defense:d['data-defense']}};
   case 'protect':return {req:{type:'protect',target:d['data-id']}};
   case 'vote':return {req:{type:'vote',vote:d['data-vote']}};
   case 'consent-yes':case 'consent-no':return {req:{type:'support',case:d['data-id'],accept:b.do==='consent-yes'}};
   case 'accept':case 'reject':{const f=b.do==='accept'&&w?.facts?screenMatch(w.facts,picks):null;return {req:{type:'offer',offer:d['data-id'],accept:b.do==='accept',fact:f?f.value:''}};}
   case 'hazard':return {req:{type:'hazard',choice:d['data-choice']}};
   case 'share':return {req:{type:'share-record',fact:d['data-id'],clientMessageId:'ai-'+v.epoch+'-'+d['data-id']}};
   case 'save-will':return {req:{type:'will',text:texts[0]||''}};
  }
  return {error:'처리하지 않는 버튼: '+name};},
 /* 인물 정보의 예상 직업·예상 진영 고르기: {"누구","직업","진영"} → 요청 */
 guess(v,g){const p=v.people.find(x=>x.name===screenNorm(g?.['누구']));if(!p)return {error:'모르는 사람: '+screenNorm(g?.['누구'])};const rn=screenNorm(g['직업']),tn=screenNorm(g['진영']);
  const role=Object.entries(C.roles).find(([id,r])=>r.name===rn)?.[0]||'unknown',team=tn==='시민 편'||tn==='시민'?'town':tn==='마피아 편'||tn==='마피아'?'mafia':'unknown';return {req:{type:'guess',target:p.id,role,team}};}
};
globalThis.NoirScreen=NoirScreen;
WebEngine.define('TRPGUI',UI,'script');})();
