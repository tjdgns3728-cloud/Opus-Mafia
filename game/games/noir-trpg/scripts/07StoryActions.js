(function(root){'use strict';
const S=root.NoirScenarios,D=root.NoirStory,C=()=>root.NoirTRPG,base={...S},q=s=>s.scenario,z=s=>q(s).continuation;
function peopleHere(s,p){return C().alive(s).filter(t=>t.id!==p.id&&C().visible(s,p,t));}
function accessible(s,p,a){return !a.destroyed&&!a.taken&&(a.owner===p.id||a.where===p.location||(p.location==='home'&&(a.where==='home:'+p.id||a.seen?.includes(p.id)&&z(s).executions.some(e=>e.day<s.day&&a.where==='home:'+e.target))));}
function ownArtifacts(s,p){return z(s).artifacts.filter(a=>!a.destroyed&&!a.taken&&a.owner===p.id);}
/* 암거래 상인(2026-11-16 사용자 결정): 신용은 사람마다 0~3. 0이면 팔지 않는다. 1 곤봉·붕대, 2 단검·치료제·방탄복, 3 탄약·권총.
   신용은 상인의 부탁을 해냄, 믿는 사람(신용 2 이상)의 소개, 상인을 지킴(처음 한 번, 그리고 상인을 노린 공격을 막을 때), 광산을 다시 열게 함으로 오른다. 한 번에 +1, 하루 한 번까지(넘친 것은 다음 날 셈한다).
   상인을 공격하면 그 사람은 0으로 굳는다. 마피아가 공격하면 마피아 편 누구에게도 팔지 않고, 마피아 편 누군가 신용 3이 되면 마피아 편 모두 2부터 시작한다.
   재고와 부탁은 판마다 다르다(해시로 정해 난수 흐름을 바꾸지 않는다). 손님 정보는 말하지 않는다. */
const GOODS={club:{name:'곤봉',tier:1,price:2},bandage:{name:'붕대',tier:1,price:2},knife:{name:'단검',tier:2,price:2},medicine:{name:'치료제',tier:2,price:3},vest:{name:'방탄복',tier:2,price:3},ammo:{name:'탄약 한 발',tier:3,price:1},pistol:{name:'권총',tier:3,price:4},flashlight:{name:'손전등',tier:1,price:1},lockpick:{name:'자물쇠 따개',tier:2,price:2},morphine:{name:'군용 모르핀',tier:2,price:3}};
const JOBS={
 crate:{place:'bridge',label:'협곡 다리 밑에서 상인의 상자를 꺼낸다',stat:'agility',dc:12,ask:'"믿음은 말로 사는 게 아니오. 협곡 다리 밑 바위틈에 내 상자가 하나 있소. 그걸 꺼내다 주면 그때 이야기해 보겠소."',done:'바위틈에서 끈으로 묶인 상자를 꺼내 상인 몫으로 챙겼습니다.',fail:'바위가 미끄러워 상자에 손이 닿지 않았습니다.',seen:'협곡 다리 밑 바위틈을 뒤지는'},
 haul:{place:'warehouse',label:'화약고 옆에 둔 상인의 짐을 선로 옆으로 옮긴다',stat:'fight',dc:11,ask:'"믿음은 말로 사는 게 아니오. 갱도 입구 화약고 옆에 내 짐 꾸러미가 있소. 아무도 모르게 이리로 옮겨 주면 그때 이야기해 보겠소."',done:'무거운 꾸러미를 지고 선로 옆 화물칸까지 옮겼습니다.',fail:'꾸러미가 생각보다 무거워 몇 걸음 못 가 내려놓았습니다.',seen:'화약고 옆에서 무거운 꾸러미를 지려는'},
 note:{place:'tavern',label:'술집 주인에게 상인의 쪽지를 몰래 전한다',stat:'agility',dc:11,ask:'"믿음은 말로 사는 게 아니오. 이 쪽지를 술집 주인에게 전해 주시오. 아무도 모르게. 그러면 그때 이야기해 보겠소."',done:'아무도 보지 않을 때 술집 주인의 손에 쪽지를 쥐여 주었습니다. 술집 주인이 쪽지를 앞치마 속에 넣습니다.',fail:'쪽지를 건넬 틈을 찾지 못했습니다.',seen:'술집 주인에게 몰래 무언가를 건네려는',npc:'barkeep'}};
function mhash(str){let h=2166136261;for(const c of String(str)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return Math.abs(h);}
function mer(s){const st=z(s);if(!st)return null;if(st.merchant)return st.merchant;const seed=(q(s).spots||[]).join(',')+'|'+s.players.map(p=>p.role).join(','),roll=k=>mhash(seed+'|merchant|'+k)%1000/1000,jobs=Object.keys(JOBS),stock={},credit={};
 for(const k of Object.keys(GOODS))stock[k]=Math.floor(roll('stock:'+k)*3);for(const p of s.players)if(p.role==='shopkeeper')credit[p.id]=1;
 return st.merchant={stock,job:jobs[Math.floor(roll('job')*jobs.length)],credit,raised:{},pending:{},locked:{},guarded:{},jobDone:{},hostileMafia:false,allied:false};}
function mcredit(s,p){const m=mer(s);if(!m||!p||m.locked[p.id]||p.team==='mafia'&&m.hostileMafia)return 0;let c=m.credit[p.id]||0;if(p.team==='mafia'&&m.allied)c=Math.max(c,2);return Math.min(3,c);}
function mbump(s,p,m){m.credit[p.id]=Math.min(3,(m.credit[p.id]||0)+1);m.raised[p.id]=s.day;D.emit(s,[p.id],'암거래 상인이 당신을 조금 더 믿게 되었습니다.');
 if(p.team==='mafia'&&m.credit[p.id]>=3&&!m.allied&&!m.hostileMafia){m.allied=true;D.emit(s,C().alive(s).filter(o=>o.team==='mafia').map(o=>o.id),'선로 옆 암거래 상인이 마피아 편과 거래를 트기로 했습니다.');}}
function mopen(s,p){const m=mer(s),n=D.npc(s,'merchant');return !!(m&&p&&p.hp>0&&n&&n.hp>0&&!m.locked[p.id]&&!(p.team==='mafia'&&m.hostileMafia));}
function mraise(s,p){const m=mer(s);if(!mopen(s,p)||(m.credit[p.id]||0)+(m.pending[p.id]||0)>=3)return;if(m.raised[p.id]===s.day){m.pending[p.id]=(m.pending[p.id]||0)+1;return;}mbump(s,p,m);}
function mflush(s){const m=z(s)?.merchant;if(!m)return;for(const [id,n] of Object.entries(m.pending)){const p=C().find(s,id);if(n>0&&m.raised[id]!==s.day&&mopen(s,p)){m.pending[id]=n-1;mbump(s,p,m);}else if(!mopen(s,p))m.pending[id]=0;}}
function mlock(s,p){const m=mer(s);if(!m||!p)return;m.locked[p.id]=true;m.pending[p.id]=0;if(p.team==='mafia'){m.hostileMafia=true;m.allied=false;}}
function merchantActs(s,p,add){const n=D.npc(s,'merchant'),m=mer(s);if(!m||s.turn===2)return;
 if(p.location==='rail'&&n&&n.hp>0&&n.location==='rail'){const c=mcredit(s,p);
  for(const [k,g] of Object.entries(GOODS))if(c>=g.tier&&m.stock[k]>0&&p.money>=g.price)add('buyItem',g.name+' 사기 · '+g.price,{item:k,hint:'값은 '+g.price+'입니다. 주사위는 굴리지 않습니다.'});
  if(c>=2)for(const t of peopleHere(s,p).filter(t=>mopen(s,t)&&mcredit(s,t)===0&&!(m.pending[t.id]>0)))add('introduceMerchant',C().pp(t.name,'을','를')+' 상인에게 소개하기',{target:t.id,hint:'상인이 믿는 당신이 이 사람을 소개합니다. 상인이 이 사람과도 거래를 시작합니다.'});}
 const j=JOBS[m.job],jn=j?.npc&&D.npc(s,j.npc);if(j&&p.location===j.place&&p.npcHeard?.includes('lead:merchantJob')&&!m.jobDone[p.id]&&mopen(s,p)&&p.mjobEpoch!==s.epoch&&(!j.npc||jn&&jn.hp>0&&jn.location===p.location))add('merchantJob',j.label,{hint:{agility:'은신',fight:'전투'}[j.stat]+' 판정입니다. 해내면 상인이 당신을 조금 더 믿습니다. 못 하면 다음 때 다시 할 수 있고, 이 자리의 사람이 당신을 볼 수 있습니다.'});}
function merchantResolve(s,p,a,rng){const m=mer(s);
 if(a.verb==='pickHouse'){const t=C().find(s,a.house);(p.picked??={})[t.id]=s.epoch;const r=C().check(p,'agility',rng,{label:'자물쇠 따기',dc:12});C().emit(s,[p.id],'check',r.success?t.name+'의 집 자물쇠가 열렸습니다.':'자물쇠가 열리지 않았습니다.',{roll:r,authored:true});
  if(r.success)searches(s,p,t.id);else{for(const o of C().alive(s).filter(o=>o.id!==p.id&&o.id!==t.id&&o.location==='home')){D.emit(s,[o.id],C().pp(p.name,'이','가')+' '+t.name+'의 집 자물쇠를 만지는 모습이 보입니다.');C().learn(s,o.id,C().pp(p.name,'이','가')+' '+t.name+'의 집 자물쇠를 만지는 모습을 보았다.',p.id,'직접 목격','observed');}if(t.hp>0)C().learn(s,t.id,'내 집 자물쇠에 누군가 따려 한 긁힌 자국이 있다.',null,'직접 살펴봄','observed');}return true;}
 if(a.verb==='buyItem'){const g=GOODS[a.item];p.money-=g.price;m.stock[a.item]--;if(a.item==='ammo')p.items.ammo=(p.items.ammo||0)+1;else p.items[a.item]=(p.items[a.item]||0)+1;D.emit(s,[p.id],'암거래 상인이 화물칸에서 '+C().pp(g.name,'을','를')+' 꺼내 건넵니다. 남은 돈 '+p.money+'.',{actionRecord:true});
  const others=peopleHere(s,p).map(o=>o.id);if(others.length)D.emit(s,others,C().pp(p.name,'이','가')+' 암거래 상인과 무언가를 주고받습니다.');return true;}
 if(a.verb==='introduceMerchant'){const t=C().find(s,a.target);mraise(s,t);D.emit(s,[p.id],C().pp(t.name,'을','를')+' 암거래 상인에게 소개했습니다. 상인이 '+C().pp(t.name,'을','를')+' 한번 훑어보고 고개를 끄덕입니다.',{actionRecord:true});D.emit(s,[t.id],C().pp(p.name,'이','가')+' 당신을 암거래 상인에게 소개합니다. 상인이 당신을 한번 훑어보고 고개를 끄덕입니다.');return true;}
 if(a.verb==='merchantJob'){const j=JOBS[m.job];p.mjobEpoch=s.epoch;const r=C().check(p,j.stat,rng,{label:j.label,dc:j.dc});C().emit(s,[p.id],'check',r.success?j.done:j.fail,{roll:r,authored:true});
  if(r.success){m.jobDone[p.id]=true;mraise(s,p);}else{const w=peopleHere(s,p);for(const o of w){D.emit(s,[o.id],C().pp(p.name,'이','가')+' '+j.seen+' 모습이 보입니다.');C().learn(s,o.id,C().pp(p.name,'이','가')+' '+j.seen+' 모습을 보았다.',p.id,'직접 목격','observed');}}return true;}
 return false;}

function clinicWitnesses(s,event,actor,patient,direct){
 const cast=s.scenario?.continuation?.npcs;
 if(!cast||actor===patient||actor.location!=='clinic'||patient?.location!=='clinic')return;
 const C0=C();
 for(const n of Object.values(cast)){
  if(n.hp<=0||n.inside||n.id==='merchant'||!C0.visible(s,n,actor)||!C0.visible(s,n,patient))continue;
  const witnesses=event.clinicWitnesses??={};
  if(witnesses[n.id])continue;
  witnesses[n.id]={actor:C0.idFor(s,n,actor),name:C0.nameFor(s,n,actor),patient:C0.nameFor(s,n,patient),patientId:C0.idFor(s,n,patient),direct};
 }
}
D.clinicCare=function(s,actor,patient,kind){
 if(actor===patient||actor.location!=='clinic'||patient.location!=='clinic'||!s.scenario?.continuation)return;
 const e=C().recordEvent(s,'clinicCare',actor.id,patient.id,'진료소에서 다른 사람의 상처를 돌봄','clinic');
 e.care=kind; e.clinicEpoch=s.epoch;
 clinicWitnesses(s,e,actor,patient,true);
};
D.clinicAftermath=function(s){
 for(const e of s.events.filter(e=>e.clinicEpoch===s.epoch)){
  const actor=C().find(s,e.actor),patient=C().find(s,e.target);
  if(actor?.hp>0&&patient)clinicWitnesses(s,e,actor,patient,false);
 }
};
function clinicStatement(s,e,n,detail){
 const w=e.clinicWitnesses[n.id],who=w.name,patient=w.patient;
 const helpingMafia=(n.id==='doyle'?n.cowed:n.recruited)&&C().find(s,e.actor)?.team==='mafia';
 if(detail&&w.direct&&e.type==='attack'&&helpingMafia)return '그 사람이 공격하는 모습은 보지 못했습니다.';
 if(!detail)return '진료소에서 '+patient+' 곁에 '+C().pp(who,'이','가')+' 있었습니다.';
 if(!w.direct)return '제가 봤을 때는 두 사람이 이미 거기 있었습니다. 그 전에 무슨 일이 있었는지는 못 봤습니다.';
 if(e.type==='attack')return C().pp(who,'이','가')+' '+C().pp(patient,'을','를')+' 공격하는 걸 직접 봤습니다.';
 const what={bandage:'상처를 눌러 지혈하려고 했습니다.',heal:'상처에 치료제를 썼습니다.',revive:'곁에서 응급 처치를 했습니다.'}[e.care];
 const previous=s.events.slice(0,s.events.indexOf(e)).some(old=>old.type==='attack'&&old.clinicWounded&&old.target===e.target&&old.clinicWitnesses?.[n.id]?.direct&&old.clinicWitnesses[n.id].patientId===w.patientId&&old.clinicEpoch===e.clinicEpoch);
 return (previous?'제가 먼저 본 건 '+patient+' 씨가 다친 장면입니다. 그 뒤에 ':'')+C().pp(who,'이','가')+' '+patient+' 씨 '+what;
}
function sayClinicStatement(s,p,n,e,detail){
 const text=clinicStatement(s,e,n,detail),source=n.name+'의 말';
 const note=C().learn(s,p.id,e.time+' · '+source+' — '+text,e.clinicWitnesses[n.id].actor,source,'claim',e.id);
 note.origin='clinic:'+e.id+':'+n.id+':'+(detail?'detail':'first');
 D.emit(s,[p.id],text,{tag:n.name,actionRecord:true});
}
D.askClinicWitness=function(s,p,n){
 if(!n)return false;
 const e=s.events.findLast(e=>e.clinicWitnesses?.[n.id]&&!p.known.some(k=>k.origin==='clinic:'+e.id+':'+n.id+':first'));
 if(!e)return false;
 sayClinicStatement(s,p,n,e,false);
 return true;
};
function clinicQuestions(s,p,add){
 for(const n of Object.values(z(s).npcs)){
  if(n.hp<=0||n.location!==p.location||n.inside)continue;
  for(const e of s.events.filter(e=>e.clinicWitnesses?.[n.id])){
   const key='clinic:'+e.id+':'+n.id+':';
   if(!p.known.some(k=>k.origin===key+'first')||p.known.some(k=>k.origin===key+'detail'))continue;
   add('clinicDetail',n.name+'에게 '+e.time+' '+e.clinicWitnesses[n.id].name+'의 행동을 직접 봤는지 묻기',{npc:n.id,clinicEvent:e.id,hint:'누구와 함께 있었는지 들었습니다. 그 사람이 한 행동도 직접 봤는지 물어봅니다.'});
  }
 }
}
// A witness sees the meeting. Its subject belongs to the participants.
function recordMeeting(s, actor, resident, subject) {
 const event=D.localAct(s,actor,C().pp(actor.name,'이','가')+' '+C().pp(resident.name,'와','과')+' 이야기를 나눴습니다.');
 event.meetingSubject=subject;
 D.rememberWitnesses(s,event,actor,subject,resident);
 return event;
}
function meetingStatement(s,event,resident) {
 const subject=event.meetingSubject;
 const allied=resident.id==='doyle'?resident.cowed:resident.recruited;
 if(allied&&(subject==='recruit'||subject==='order'))return '마을 사정을 물었어요. 제가 아는 만큼 답했습니다.';
 return {ask:'마을 사정을 물었어요. 제가 아는 만큼 답했습니다.',
  guard:'제 곁을 지켜 주겠다고 했어요.',
  magazine:'화약고 안을 같이 확인하자고 했어요.',
  recruit:'제게 마피아 편에 서 달라고 했어요.',
  order:'다음에 찾아오는 사람을 거짓으로 고발하라고 했어요.'}[subject];
}
function meetingQuestions(s,p,add) {
 const known=new Map(p.known.filter(k=>k.kind==='observed'&&k.event).map(k=>[k.event,k]));
 for(const e of s.events) {
  const note=known.get(e.id);
  if(!note||!e.meetingSubject||p.directorKnown?.includes('asked-meeting:'+e.id))continue;
  const resident=D.npc(s,e.recipient);
  if(!resident||resident.hp<=0||resident.inside||resident.location!==p.location)continue;
  if(p.location==='home'&&p.houseId&&p.houseId!=='npc:'+resident.id)continue;
  add('askMeeting',resident.name+'에게 묻기 · '+e.time+' / '+note.text,{
   npc:resident.id,meeting:e.id,hint:'그때 무슨 이야기를 나눴는지 당사자에게 묻습니다. 답은 내 단서에 남습니다.'});
 }
}
function acts(s,p,slot){if(!z(s)||p.hp<=0||s.turn===2&&p.team==='town'||slot==='big'&&p.jailEpoch===s.epoch)return [];const out=[],add=(verb,label,fields={})=>out.push({type:'scene',sceneKey:'story-action',verb,label,...fields});
 if(slot==='small'){
  if(s.turn!==2){
   const id={tavern:'barkeep',chapel:'bellringer'}[p.location],w=id&&D.npc(s,id);
   if(w&&w.hp>0&&!w.inside&&w.location===p.location)add('askVisitors',w.name+'에게 누가 다녀갔는지 묻기',{npc:id});
  }
  if(s.turn!==2){clinicQuestions(s,p,add);meetingQuestions(s,p,add);}
  if(p.location==='chapel'&&z(s).signals.some(e=>e.kind==='candles'))add('inspectSignal','촛대 배치를 살핀다');
  if(p.location==='home'){if(!p.houseId||p.houseId===p.id)/* 2026-11-25: 남의 집 안에서는 "내 집"을 살피지 않음 */add('searchHouse','내 집에 남은 물건을 살핀다',{house:p.id});for(const e of z(s).executions)if(e.day<s.day)add('searchHouse',C().find(s,e.target).name+'의 빈집을 살핀다',{house:e.target});if(p.items.lockpick>0&&s.turn!==2)for(const t of s.players.filter(t=>t.id!==p.id&&!t.masked&&(t.hp<=0||t.location!=='home')&&!z(s).executions.some(e=>e.target===t.id&&e.day<s.day)&&p.picked?.[t.id]!==s.epoch))add('pickHouse',t.name+'의 빈집 자물쇠를 딴다',{house:t.id,hint:'은신 판정입니다. 성공하면 그 집 안을 살핍니다. 못 하면 집에 있던 이웃이 당신을 볼 수 있고, 자물쇠에 긁힌 자국이 남습니다.'});}
  for(const n of Object.values(z(s).npcs).filter(n=>n.hp>0&&n.bleeding&&n.location===p.location&&s.turn!==2&&(p.items.bandage>0||p.location==='clinic')))add('bandageNpc',n.name+' 지혈',{npc:n.id});
  /* 2026-11-23 사용자: NPC 말은 묻는 작은 행동 때만 */if(s.turn!==2){for(const n of Object.values(z(s).npcs).filter(n=>n.hp>0&&n.location===p.location&&n.id!=='merchant'))add('askNpc',n.name+'에게 묻기',{npc:n.id,hint:'그 사람이 아는 것을 짧게 듣습니다. 들은 말은 내 단서에 남습니다.'});if(p.location==='home'&&!z(s).flags.childSilenced)add('askNpc','골목의 아이에게 묻기',{npc:'child',hint:'아이가 본 것을 듣습니다. 들은 말은 내 단서에 남습니다.'});}
  /* 이미 살펴본 물건은 다시 살피지 않는다(한 번 본 것은 수첩에 있다) */for(const a of z(s).artifacts.filter(a=>accessible(s,p,a)&&a.owner!==p.id&&!p.directorKnown?.includes('artifact:'+a.id)))add('inspectArtifact','현장의 '+C().pp((a.title||'물건'),'을','를')+' 살핀다',{artifact:a.id});
  merchantActs(s,p,add);
  return out;
 }
 for(const a of z(s).artifacts.filter(a=>accessible(s,p,a)&&!a.owner&&!['trace','mark'].includes(a.kind)/* 2026-11-21: 흔적은 집어 갈 물건이 아님 */))add('takeArtifact',(a.title||'남겨진 물건')+' 챙기기',{artifact:a.id});
 for(const a of ownArtifacts(s,p)){if(['note','extra','paper','threat'].includes(a.kind))add('burnArtifact',(a.title||'보관한 종이')+' 태우기',{artifact:a.id});for(const t of peopleHere(s,p))add('giveArtifact',C().pp((a.title||'보관한 물건'),'을','를')+' '+t.name+'에게 건네기',{artifact:a.id,target:t.id});}
 if(p.items.notebook){for(const t of peopleHere(s,p))add('giveNotebook','리스의 수첩을 '+t.name+'에게 건네기',{target:t.id});}
 if(!z(s).flags.reesePapersTaken&&p.location==='home'&&(s.turn!==2||p.team==='mafia'))add('reesePapers','리스의 빈집에서 남은 종이 가져오기',{hint:p.team==='mafia'?'리스가 죽기 전에 적어 둔 종이를 먼저 치웁니다. 가져가면 시민은 이 종이를 찾을 수 없습니다.':'리스가 죽기 전에 적어 둔 종이를 찾습니다. 그가 그날 밤 본 것이 적혀 있을 수 있습니다. 찾은 내용은 수첩에 남습니다.'});
 if(p.team==='mafia'){
  // 종 세 번, 촛대, 분필 표시는 아무것도 바꾸지 않는 행동이라 선택지에서 뺐다.
  if(p.location==='tavern'&&s.scenario?.announced)for(const t of C().alive(s).filter(t=>t.id!==p.id))add('forgeExtra',C().pp(t.name,'을','를')+' 지목하는 호외 쓰기',{target:t.id});
  if(p.location==='hall')for(const a of ownArtifacts(s,p).filter(a=>a.kind==='extra'))add('postExtra','작성한 호외를 회관 벽에 붙이기',{artifact:a.id});
  if(s.turn===2){/* 2026-11-24 사용자: 남의 집에 권총 놓기는 없앰 */
   
  }
  /* 플레이어 영입은 보류(2026-11-14) */
  if(p.location==='home'&&s.turn!==2&&z(s).flags.childSpoke&&!z(s).flags.childProtected)add('silenceChild','아이의 보호자에게 입단속 요구');
 }
 for(const n of Object.values(z(s).npcs).filter(n=>n.hp>0)){
  const here=n.location===p.location&&(s.turn!==2||p.location!=='home'||p.houseId==='npc:'+n.id),raid=p.team==='mafia'&&s.turn===2&&n.location==='home';
  /* 2026-11-25 사용자: "협박을 이야기가 진행하면서 하는것은 너무 어려우니깐 마피아는 협박을 할 수 있게 하고 협박을 하면 할수록 npc를 마피아편으로 섭외하기 쉽게", "대부의 특수 능력이 아니라 모든 마피아가 가능하면", "협박하기 클릭하고 거기서 어떤 대상으로 협박할건지 선택하게" — 겁주기·협박 쪽지·도일 노조 협박을 하나의 "협박하기"로. 마피아면 누구나, 같은 자리의 NPC에게(밤에 집에 있는 NPC에게는 이름 없는 협박장, 그 NPC의 일터에서는 그 사람이 없어도 일터를 건드림) NPC마다 하루 한 번. 암거래 상인은 빼고(2026-11-19), 이미 넘어온 사람도 뺀다 */if(p.team==='mafia'&&n.id!=='merchant'&&!(n.id==='doyle'?n.cowed:n.recruited)&&n.pressedDay!==s.day&&(here||raid||PRESSURE[n.id]&&p.location===PRESSURE[n.id].place))add('threatNpc',n.name+' 협박하기',{npc:n.id,raid,hint:threatHint(p,n,threatMode(s,p,n,raid))});
  if(here||raid)for(const w of Object.keys(C().weapons))if(w==='fist'||p.items[w]&&(w!=='pistol'||p.items.ammo))add('attackNpc',(raid?n.name+'의 집 습격':n.name+' 공격')+' · '+C().weapons[w].name,{npc:n.id,weapon:w,raid});
  if(here&&s.turn!==2){if(n.hp<10&&p.items.medicine&&(p.role==='doctor'||p.location==='clinic'))add('healNpc',n.name+' 치료',{npc:n.id});/* 2026-11-18: 누구나(직업이 드러나지 않게). 퇴역군인은 6까지 막는다 */add('guardNpc',n.name+' 곁에서 지키기',{npc:n.id,hint:C().pp(n.name,'을','를')+' 따라다니며 지킵니다. 같은 곳에서 누가 '+C().pp(n.name,'을','를')+' 공격하면 피해를 4까지(퇴역군인은 6까지) 막아 줍니다.'+(n.id==='doyle'?' 도일을 끌어들이기도 어려워집니다.':'')});if(n.hp<10&&n.location!=='clinic')add('escortNpc',C().pp(n.name,'을','를')+' 진료소로 부축',{npc:n.id});}
  if(here&&s.turn!==2&&n.id==='doyle'&&n.cowed&&p.role==='godfather'&&!(n.accuseOrder?.day>=s.day))add('orderDoyle','도일에게 거짓 고발 지시',{npc:n.id,hint:'다음 날 낮에 대부 외에 도일을 처음 찾아오는 사람을 도일이 영입 시도자로 지목합니다. 모두가 도일의 말을 듣습니다. 방문자가 없으면 명령은 끝납니다.'});
  if(here&&s.turn!==2&&n.id==='doyle'&&n.hp>0&&!n.magazineShown?.[p.id]&&n.persuadeTried?.[p.id]!==s.day)add('persuadeDoyle','도일을 설득해 화약고 열어 보기',{npc:n.id,hint:'설득 판정입니다. 성공하면 도일이 열쇠를 쥔 채로 화약고를 함께 열어 안을 보여 줍니다. 열쇠는 넘겨주지 않습니다. 실패하면 오늘은 다시 청할 수 없습니다. 같은 자리의 사람은 당신이 도일과 이야기하는 모습을 봅니다.'});
  if(p.team==='mafia'&&here&&s.turn!==2&&n.id!=='merchant'&&!(n.id==='doyle'?n.cowed:n.recruited)/* 2026-11-25: 도일도 끌어들이기 대상(넘어오면 노조를 넘김) */){const why=C().pp(n.name,'을','를')+' 마피아 편으로 끌어들입니다(판정). '+(RECRUIT[n.id]?.gain||'')+' 이야기가 그 사람을 흔들어 놓았을수록, 겁을 먹었을수록 넘어오기 쉽습니다. '+(p.role==='godfather'?'거절당해도 그 사람은 대부를 고발하지 않습니다. ':'거절당하면 그 사람이 당신을 고발할 수 있습니다. ')+'얼굴을 가리고 권하면 누군지 모르지만 낯선 사람의 말이라 덜 믿습니다. 끌어들이기에 두 번 성공할 때마다, 죽은 같은 편이 있으면 마을 밖에서 얼굴을 가린 조직원을 부릅니다. 같은 자리에서는 두 사람이 만난 모습이 보입니다. 목격자는 나중에 상대에게 대화 내용을 물을 수 있습니다. 현장의 NPC가 마피아 편이면 재판에서 그 일을 부인할 수 있습니다.'+(n.protected?' 지금은 곁에서 지키는 사람이 있어 어렵습니다.':'');add('recruitNpc',n.name+' 끌어들이기',{npc:n.id,hint:why});/* 돈을 쥐여 주는 끌어들이기는 뺌(2026-11-19 사용자: 마피아는 협박하고 받아내는 쪽이지 돈 주고 협상하지 않는다) */}
  /* 2026-11-25: 도일·해먼드에게만 보내던 협박 쪽지는 위의 "협박하기"(밤에 집에 있는 NPC)로 합침 */
 }
 return out;
}
function validAction(s,p,a,slot){return acts(s,p,slot).some(b=>b.verb===a.verb&&b.item===a.item&&b.target===a.target&&b.npc===a.npc&&b.artifact===a.artifact&&b.house===a.house&&b.weapon===a.weapon&&b.raid===a.raid&&b.clinicEvent===a.clinicEvent&&b.meeting===a.meeting)?null:whyNot(s,p,a);}
/* 고를 때는 됐지만 같은 때에 먼저 일어난 일로 할 수 없게 된 경우, 보이는 까닭을 말한다(2026-11-16) */function whyNot(s,p,a){const pp=C().pp;
 /* 2026-11-21: 같은 때 다른 사람이 먼저 겁준 경우 */if(a.verb==='threatNpc'){const n=D.npc(s,a.npc);if(n&&n.pressedDay===s.day)return '오늘은 먼저 누군가 '+n.name+'에게 손을 쓴 뒤였습니다.';}
 /* 2026-11-21 */if(a.verb==='persuadeDoyle'&&D.npc(s,'doyle')?.magazineShown?.[p.id])return '도일이 이미 화약고 안을 보여 주었습니다.';
 if(a.npc){const n=D.npc(s,a.npc);if(n&&n.hp<=0)return pp(n.name,'은','는')+' 이미 쓰러져 있습니다.';if(n&&n.location!==p.location)return pp(n.name,'이','가')+' 이 자리에 없습니다.';}
 if(a.verb==='takeArtifact'){const art=z(s).artifacts.find(x=>x.id===a.artifact);if(!art||art.taken||art.destroyed||art.owner)return '그 물건은 이미 누군가 가져갔습니다.';}
 if(a.verb==='buyItem'){const m=mer(s),g=GOODS[a.item];if(m&&g&&!(m.stock[a.item]>0))return '상인에게 '+pp(g.name,'이','가')+' 남아 있지 않습니다.';if(g&&p.money<g.price)return '돈이 모자랍니다.';}
 if(a.target){const t=C().find(s,a.target);if(t&&t.hp<=0)return pp(t.name,'은','는')+' 이미 쓰러져 있습니다.';if(t&&(t.location!==p.location||!C().visible(s,p,t)))return pp(t.name,'이','가')+' 이 자리에 없습니다.';}
 /* 2026-11-21: 같은 때 다른 사람이 먼저 리스의 종이를 가져간 경우 */if(a.verb==='reesePapers'&&z(s).flags.reesePapersTaken)return '리스의 빈집 서랍이 이미 열려 있습니다. 누군가 먼저 종이를 가져갔습니다.';
 if(a.verb==='pickHouse'){const t=C().find(s,a.house);if(t&&t.hp>0&&t.location==='home'&&t.houseId===t.id)return '집주인이 집에 돌아와 있습니다.';}
 return '현재 장소·소지품·대상 상태에서 실행할 수 없습니다.';}
const politeArt=t=>String(t).replace(/있다([.:])/g,'있습니다$1').replace(/없다\./g,'없습니다.').replace(/않다\./g,'않습니다.').replace(/([았었였했쳤졌갔왔봤])다\./g,'$1습니다.').replace(/보인다\./g,'보입니다.').replace(/자리다\./g,'자리입니다.').replace(/재다\./g,'재입니다.');/* 2026-11-21 */
function revealArtifact(s,p,a){if(!a)return;const t=['trace','mark','ash'].includes(a.kind)?politeArt(a.text):a.kind==='gun'?(a.reese?'손잡이에 리스의 이니셜이 새겨진 권총입니다. 탄환 ':'남겨진 권총입니다. 탄환 ')+a.ammo+'발이 남아 있습니다.':a.text;D.emit(s,[p.id],t,{actionRecord:true});D.observed(s,p,t,null,a.kind==='note'||a.kind==='extra'?'claim':'evidence','artifact:'+a.id);(a.seen??=[]).push(p.id);}
function searches(s,p,house){if(p.location!=='home')return;const bombs=q(s).bombs.filter(b=>b.where==='home:'+house),as=z(s).artifacts.filter(a=>a.where==='home:'+house&&!a.destroyed&&!a.taken);const r='집 살피기 → '+(bombs.length?'폭약 '+bombs.length+'개'+(as.length?', ':''):'')+(as.length?'남겨진 물건 있음.':bombs.length?'.':'새 물건 없음.');D.emit(s,[p.id],r,{actionRecord:true});D.observed(s,p,r,house,'evidence','house:'+house+':'+s.epoch);for(const a of as){a.seen??=[];if(!a.seen.includes(p.id))a.seen.push(p.id);revealArtifact(s,p,a);}if(bombs.length&&house===p.id)p.storyKnown.push('planted:'+s.epoch);}
function resolveAction(s,p,a,rng){
 const prior=a.npc&&D.npc(s,a.npc),sameTime=s.plans?.[p.id]===a&&prior?.recruitedEpoch===s.epoch;
 let err=validAction(s,p,a,['inspectSignal','searchHouse','inspectArtifact','buyItem','introduceMerchant','merchantJob','pickHouse','bandageNpc','askNpc','askVisitors','clinicDetail','askMeeting'].includes(a.verb)?'small':'big');
 /* 앞선 영입만 잠시 되돌려, 같은 때 선택을 막은 이유가 그것 하나인지 확인한다. */
 if(err&&sameTime&&['recruitNpc','threatNpc'].includes(a.verb)){
  const recruited=prior.recruited,cowed=prior.cowed;prior.recruited=false;prior.cowed=false;
  try{err=validAction(s,p,a,'big');}finally{prior.recruited=recruited;prior.cowed=cowed;}
  if(!err&&a.verb==='recruitNpc'){
   z(s).actions.push({type:a.verb,who:p.id,target:a.npc,epoch:s.epoch,day:s.day,turn:s.turn,place:p.location});
   recordMeeting(s,p,prior,'recruit');
   D.emit(s,[p.id],C().pp(prior.name,'이','가')+' 같은 때 동료의 영입으로 이미 마피아 편이 되었습니다. 당신도 함께 끌어들이려 했습니다.',{actionRecord:true});return null;
  }
 }
 if(err)return err;const x=q(s),st=z(s),n=a.npc&&D.npc(s,a.npc),t=a.target&&C().find(s,a.target),art=a.artifact&&st.artifacts.find(x=>x.id===a.artifact);st.actions.push({type:a.verb,who:p.id,target:a.target||a.npc,epoch:s.epoch,day:s.day,turn:s.turn,place:p.location});
 if(a.verb==='askVisitors')return S.talk(s,p,'npc:'+n.id+':who',true);
 if(a.verb==='askMeeting'){
  const e=s.events.find(entry=>entry.id===a.meeting),note=p.known.find(k=>k.event===e.id&&k.kind==='observed');
  const quote=meetingStatement(s,e,n);
  const statement=e.time+' · '+note.text+' '+n.name+'의 말 — “'+quote+'”';
  const answer=C().learn(s,p.id,statement,note.about,n.name+'의 증언','claim',e.id);
  answer.origin='meeting:'+e.id+':'+n.id;
  (p.directorKnown??=[]).push('asked-meeting:'+e.id);
  D.emit(s,[p.id],n.name+' — “'+quote+'”',{actionRecord:true});
  return null;
 }
 if(a.verb==='askNpc'){if(n)recordMeeting(s,p,n,'ask');if(!D.askClinicWitness(s,p,n))root.NoirScenarios.askNpc?.(s,p,a.npc);return null;}
 if(a.verb==='clinicDetail'){sayClinicStatement(s,p,n,s.events.find(e=>e.id===a.clinicEvent),true);return null;}
 if(a.verb==='searchHouse'){searches(s,p,a.house);return null;}
 if(merchantResolve(s,p,a,rng))return null;
 if(a.verb==='inspectArtifact'){revealArtifact(s,p,art);return null;}
 if(a.verb==='inspectSignal'){const msg='촛대 셋이 삼각형으로 놓여 있습니다.'+(p.team==='mafia'?' 당신들 편이 정해 둔 교회 집결 신호입니다.':'');D.emit(s,[p.id],msg,{actionRecord:true});D.observed(s,p,msg,null,'evidence','candles:'+st.signals.length);return null;}
 if(a.verb==='bell'){st.signals.push({kind:'bell',by:p.id,epoch:s.epoch,day:s.day});D.localAct(s,p,C().pp(p.name,'이','가')+' 종줄을 세 번 당깁니다. 소리가 마을 지붕 위로 번집니다.');C().emit(s,C().alive(s).filter(o=>o.location!=='chapel').map(o=>o.id),'environment','교회 쪽에서 종이 세 번 울렸습니다. 여기서는 누가 울렸는지 보이지 않습니다.');for(const o of C().alive(s).filter(o=>o.team==='mafia'))D.emit(s,[o.id],'세 번의 종소리입니다. 같은 편의 교회 집결 신호입니다.');}
 if(a.verb==='candles'){st.signals.push({kind:'candles',by:p.id,epoch:s.epoch,day:s.day});D.localAct(s,p,C().pp(p.name,'이','가')+' 제단의 촛대 셋을 삼각형으로 옮겨 놓습니다.');}
 if(a.verb==='forgeExtra'){D.artifact(s,{kind:'extra',title:'작성한 호외',owner:p.id,forged:true,target:t.id,text:'호외 — 폭약을 훔친 자, '+t.name+'. 믿을 만한 사람이 보았다는 주장이나 목격자 이름과 사진은 없음.'});D.emit(s,[p.id],(z(s).artifacts.filter(x=>x.owner===p.id&&x.forged&&x.target===t.id&&!x.posted&&!x.destroyed).length>1?t.name+'의 이름을 넣은 호외를 한 장 더 썼습니다.':t.name+'의 이름을 넣어 호외를 썼습니다.')+' 아직 붙이지 않았으므로 다른 주민은 이 내용을 모릅니다.',{actionRecord:true});}
 if(a.verb==='postExtra'){art.taken=true;st.printed.push({id:art.id,headline:art.text,writer:p.id,target:art.target,posted:true,removed:false,day:s.day,epoch:s.epoch});D.localAct(s,p,C().pp(p.name,'이','가')+' 회관 벽에 호외를 붙입니다. "'+art.text+'"');D.refreshIncidents(s);}
 if(a.verb==='plantGun'){const ammo=p.items.ammo||0;p.items.pistol--;p.items.ammo=0;p.reesePistol=false;D.artifact(s,{kind:'gun',reese:true,title:'장작더미의 권총',where:'home:'+t.id,ammo,plantedBy:p.id,text:'리스의 이니셜이 있는 권총'});D.emit(s,[p.id],t.name+'의 장작더미에 권총과 남은 탄환을 숨겼습니다. 이제 당신 품에는 그 권총이 없습니다.',{actionRecord:true});}
 if(a.verb==='chalk'){D.artifact(s,{kind:'mark',title:'분필 표시',where:'home:'+t.id,text:'문에 분필 가로줄 하나가 있다. 누가 어떤 뜻으로 그렸는지는 보지 못했다.',by:p.id});D.emit(s,[p.id],t.name+'의 문에 분필로 표시했습니다.',{actionRecord:true});}
 if(a.verb==='reesePapers'){st.flags.reesePapersTaken=true;D.artifact(s,{kind:'paper',title:'리스의 남은 종이',owner:p.id,text:reeseNote(s)});D.emit(s,[p.id],reeseNote(s)+(p.team==='mafia'?' (챙겼으니 시민은 이 종이를 찾을 수 없음)':'')+' 서랍 연 자국이 남음.',{actionRecord:true,tag:'내 단서'});D.observed(s,p,reeseNote(s),null,'evidence','reesePapers');D.artifact(s,{kind:'trace',title:'열린 서랍',where:'home',text:'리스의 집 서랍이 열려 있다.'});}
 if(a.verb==='burnArtifact'){art.destroyed=true;st.actions.push({type:'burn',place:p.location,by:p.id,epoch:s.epoch});D.artifact(s,{kind:'ash',title:'그을린 종이',where:p.location,text:'태운 종이의 재 · 남은 글: '+art.text.slice(0,24)+'…'});D.localAct(s,p,C().pp(p.name,'이','가')+' 종이를 태움(재에 글자 일부가 남음).');}
 if(a.verb==='takeArtifact'){art.taken=true;if(art.kind==='gun'){p.items.pistol=(p.items.pistol||0)+1;p.items.ammo=(p.items.ammo||0)+(art.ammo||0);p.reesePistol=!!art.reese;}else if(art.kind==='notebook'){p.items.notebook=(p.items.notebook||0)+1;}else if(art.kind==='camera'){p.items.camera=(p.items.camera||0)+1;for(const photo of art.photos||[])if(!p.photos.some(k=>k.id===photo.id))p.photos.push(JSON.parse(JSON.stringify(photo)));}else{art.taken=false;art.owner=p.id;art.where=null;}D.localAct(s,p,C().pp(p.name,'이','가')+' '+C().pp((art.title||'남겨진 물건'),'을','를')+' 챙깁니다.');revealArtifact(s,p,art);}
 if(a.verb==='giveArtifact'){art.owner=t.id;D.localAct(s,p,C().pp(p.name,'이','가')+' '+t.name+'에게 '+C().pp((art.title||'보관한 물건'),'을','를')+' 건넵니다.');revealArtifact(s,t,art);}
 if(a.verb==='giveNotebook'){p.items.notebook--;t.items.notebook=(t.items.notebook||0)+1;D.localAct(s,p,C().pp(p.name,'이','가')+' '+t.name+'에게 리스의 수첩을 건넵니다. 직접 읽기 전에는 수첩의 내용을 알 수 없습니다.');}
 if(a.verb==='paidOffer'){p.money-=2;base.recruit(s,p,t,{reason:'함께 살아남읍시다. 합류한다면 이 돈을 쓰시오.'});const o=s.offers.findLast(o=>o.to===t.id&&o.from===p.id&&!o.done);if(o){o.amount=2;D.emit(s,[t.id],'이름 없는 봉투에 소지금 2만큼의 돈이 들어 있습니다. 수락하면 당신의 돈이 되고, 거절하면 돌려보냅니다.');}else p.money+=2;}
 if(a.verb==='silenceChild'){const r=C().check(p,'persuade',rng,{label:'보호자 입단속',dc:16});if(r.success)st.flags.childSilenced=true;D.localAct(s,p,C().pp(p.name,'이','가')+' 아이의 보호자와 낮은 목소리로 이야기합니다. '+(r.success?'보호자가 아이를 집으로 들이고 문을 잠급니다.':'보호자가 아이를 감싸며 대화를 거절합니다.'));C().emit(s,[p.id],'check',r.success?'보호자가 더 말하지 않기로 했습니다.':'입단속을 받아들이지 않았습니다.',{roll:r});}
 if(n&&a.raid){p.location='home';p.houseId='npc:'+n.id;}
 if(a.verb==='attackNpc'){
  const r=C().attackRoll(s,p,n,{weapon:a.weapon},rng),before=n.hp,guard=n.escort&&C().find(s,n.escort),guarding=guard&&guard.hp>0&&guard.id!==p.id&&C().sameSpace(s,guard,p),blocked=guarding?Math.min(r.damage,guard.role==='guard'?6:4):0;r.damage-=blocked;n.hp=Math.max(0,n.hp-r.damage);if(r.damage>0)C().addMark(s,n,a.weapon);if(n.hp>0&&(n.hp<=2||(C().weapons[a.weapon]?.bleedOnHit&&r.reduction<6))&&r.damage&&C().weapons[a.weapon]?.bleed)n.bleeding=true;/* 2026-11-25 사용자: 단검은 맞으면 출혈 */if(a.weapon==='pistol')p.items.ammo--;n.lastAttack={by:p.id,weapon:a.weapon,day:s.day,turn:s.turn,epoch:s.epoch};n.injuredEpoch=s.epoch;if(n.id==='merchant'){mlock(s,p);if(blocked&&guard)mraise(s,guard);}
  const weapon=C().weapons[a.weapon].name,ids=D.local(s,p).map(o=>o.id);p.hidden=false;D.localAct(s,p,C().pp(p.name,'이','가')+' '+C().pp(n.name,'을','를')+' '+weapon+'으로 공격'+(blocked?' · '+C().pp(guard.name,'이','가')+' 막아섬':'')+' → '+(r.damage===0?n.name+' 피함':n.hp===0?n.name+' 쓰러짐':n.name+' 다침')+(n.bleeding?', 출혈':'')+'.');C().emit(s,[p.id],'check',n.name+' 공격 결과: '+(r.damage===0?'다치지 않음':n.hp===0?'쓰러짐':n.hp<=2?'깊은 상처':n.hp<=5?'가벼운 상처':'다침')+'.',{roll:{...r},authored:true});
  if(a.weapon!=='fist')C().noise(s,p,(a.weapon==='pistol'?'총성.':'다투는 소리와 비명.'),a.weapon==='pistol'?'gun':'fight');if(n.hp===0){n.bleeding=false;n.diedEpoch=s.epoch;st.flags[n.id+'Dead']=true;}else if(n.hp<10)n.needsClinic=true;
  if(a.weapon==='pistol'&&r.damage>0)D.artifact(s,{kind:'bullet',title:'총격 흔적',where:n.location,text:C().pp(n.name,'이','가')+' 총에 맞은 자리에 탄환 흔적이 있다.'});
 }
 if(a.verb==='healNpc'){const before=n.hp,doc=p.role==='doctor';p.items.medicine--;n.hp=Math.min(10,n.hp+s.cfg.healBase+(doc?s.cfg.healDoctor:0)+(p.location==='clinic'?s.cfg.healClinic:0));n.bleeding=false;C().treatMarks(n);D.localAct(s,p,C().pp(p.name,'이','가')+' 치료제를 사용해 '+n.name+'의 상처를 치료합니다. 몸을 조금 가눌 수 있게 됩니다.');C().emit(s,[p.id],'notice','치료 체력 '+before+' → '+n.hp,{actionRecord:true});}
 if(a.verb==='bandageNpc'){const clinic=p.location==='clinic',kit=clinic||p.items.bandage>0;if(!clinic&&kit)p.items.bandage--;const r=C().check(p,'medical',rng,{label:n.name+' 지혈',dc:s.cfg.medicalDifficulty,edge:kit?1:-1,terms:p.location==='clinic'?[{label:'진료소 처치대',value:2}]:[]});if(r.success){n.bleeding=false;C().treatMarks(n);}D.localAct(s,p,C().pp(p.name,'이','가')+' '+n.name+'의 상처를 압박합니다. '+(r.success?'출혈이 멎습니다.':'피가 계속 배어 나옵니다.'));C().emit(s,[p.id],'check','지혈은 체력을 회복하지 않습니다.',{roll:r,authored:true});}
 if(a.verb==='escortNpc'&&n.escortEpoch===s.epoch&&n.escort&&n.escort!==p.id){/* 2026-11-21: 같은 때 이미 다른 사람이 부축 중 */p.storyTravel='clinic';D.localAct(s,p,p.name+'도 '+C().pp(n.name,'을','를')+' 함께 부축해 진료소로 향합니다.');}
 else if(a.verb==='escortNpc'){n.escort=p.id;n.escortEpoch=s.epoch;p.storyTravel='clinic';D.localAct(s,p,C().pp(p.name,'이','가')+' '+C().pp(n.name,'을','를')+' 부축해 진료소로 향합니다.');}
 /* 도일 설득(2026-11-16 사용자 결정): 열쇠는 넘기지 않고 화약고를 함께 열어 보여 준다 */if(a.verb==='persuadeDoyle'){(n.persuadeTried??={})[p.id]=s.day;const r=C().check(p,'persuade',rng,{label:'도일 설득',dc:12,terms:n.threatened&&!n.disclosed?[{label:'협박을 받아 사람을 쉽게 믿지 못함',value:-2}]:[]});recordMeeting(s,p,n,'magazine');if(r.success){(n.magazineShown??={})[p.id]=s.day;const shelf='도일이 자기 열쇠로 화약고를 열었다. 폭약 '+x.bombs.length+'개 자리가 비었고 자물쇠에 긁힌 자국은 없다.';
 C().emit(s,[p.id],'check',shelf+(x.secured?' 없어진 폭약은 이미 회관에 맡겼다.':''),{roll:r});
 C().learn(s,p.id,shelf,null,'도일과 함께 본 화약고','observed');}else C().emit(s,[p.id],'check','"말로는 안 되겠소. 오늘은 그만 돌아가시오." 도일이 열쇠 꾸러미를 더 단단히 쥡니다.',{roll:r});return null;}
 if(a.verb==='recruitNpc'){/* 2026-11-19 사용자 "난이도를 고정시키고 이야기가 어떻게 진행되냐에 따라 난이도를 바꾸라고 했어요": 판정은 늘 한 번(주사위 1~10, 설득은 더하지 않음 — 사용자 "대부 설득 보정을 없애면"), 성공하면 넘어온다. "아무것도 안했을 때 확률은 10%정도": 난이도는 10(주사위 10을 내야 함, 마피아 누구나 같음), 지위가 높은 해먼드는 12. 이야기가 마피아를 따를 수밖에 없게 흘렀으면(흔들린 까닭) +4로 보이게, 쌓인 행동 협박과 공포(겁)는 보이지 않게 난이도를 낮춘다(압박 그대로, 공포는 절반). 변장·거절·지키는 사람은 보이는 보정. 거절하면 그 사람이 반응한다(S.npcReact) */
  const R=RECRUIT[n.id]||{},masked=!!p.faceCover,shaken=SHAKEN[n.id]?.(s,x,st,n)||null,fear=S.fearOf(s,n),press=n.pressure||0,open=!!shaken||press>0||fear>=5,g=n.escort&&C().find(s,n.escort);
  const terms=[...(shaken?[{label:shaken,value:4}]:[]),...(masked?[{label:'변장한 낯선 사람',value:-2}]:[]),...(n.refusals?[{label:'전에 거절함',value:-2*n.refusals}]:[]),...(n.protected&&(n.id==='doyle'?!g||g.hp>0:g&&g.hp>0)?[{label:'곁에서 지키는 사람',value:-3}]:[]),...(n.id==='doyle'&&x.minerTestified?[{label:'구조된 광부의 노조 증언',value:-4}]:[])/* 2026-11-25: 예전 도일 협박 판정의 보정(도일 편에 서기, 광부의 증언)을 도일 끌어들이기로 옮김 */];
  const r=C().check(p,null,rng,{label:n.name+' 끌어들이기',dc:(n.id==='mayor'||n.id==='doyle'?12:10)/* 2026-11-25: 도일은 해먼드처럼 이기는 조건에 세는 인물이라 해먼드 값을 빌림(임시값) */-press-Math.floor(fear/2),terms}),win=!!r?.success;
  /* 흔들린 까닭: 행동 협박 → 이야기 → 겁. 그에 따라 마피아의 말과 NPC의 대답이 다르다(2026-11-19 사용자) */const how=press>0?'pressure':shaken?'shaken':fear>=5?'fear':null,LN=how&&R.lines?.[how];
  C().metric(s,'recruit',p,{how,npc:n.id,open,shaken:!!shaken,pressure:press,fear,masked,outcome:win?'joined':open?'refused':'refusedNotOpen'});
  if(win){n.recruitedEpoch=s.epoch;if(n.id==='doyle'){n.cowed=true;x.mineClosed=false;}/* 2026-11-25: 도일이 넘어오면 노조를 넘김(예전 도일 협박 성공과 같음) */else{n.recruited=true;n.recruitedBy=p.id;n.recruitedDay=s.day;}st.recruitWins=(st.recruitWins||0)+1;/* 끌어들인 흔적은 판마다 다르다(2026-11-16): 후보 셋 가운데 하나가 남거나, 30%는 아무것도 남지 않는다 */{const pool=TRACES[n.id]||[];if(pool.length&&rng()>=0.3){const tr=pool[Math.floor(rng()*pool.length)];D.artifact(s,{kind:'trace',title:tr[0],where:tr[2],text:tr[1]});}}/* 2026-11-19 사용자: 간호사를 끌어들여도 붕대는 늘지 않는다(마피아가 물건으로 값을 치르지 않는다) */}recordMeeting(s,p,n,'recruit');
  const said=(text)=>C().emit(s,[p.id],r?'check':'story',text,{...(r?{roll:r}:{}),authored:true,actionRecord:true});
  const reply=win?LN?.yes:R.no;
  if(r&&reply)r.dialogue=[LN?.say,reply].filter(Boolean).join('\n');
  if(win)said(C().pp(n.name,'이','가')+' 마피아 편이 됐습니다. '+(R.done||''));
  else{n.refusals=(n.refusals||0)+1;said(C().pp(n.name,'이','가')+' 영입을 거절했습니다.');S.npcReact(s,p,n,rng,'얼굴을 가린 사람이 나더러 마피아 편에 서라고 했소',C().pp(p.name,'이','가')+' '+n.name+'에게 마피아 편에 서라고 권했다가 거절당했다. '+C().pp(n.name,'이','가')+' 직접 들었다.','recruit');}
  if(win){for(const o of C().alive(s).filter(o=>o.team==='mafia'&&o.id!==p.id))D.emit(s,[o.id],C().pp(n.name,'이','가')+' 우리 편이 되었습니다. '+(R.done||''));/* 두 번 성공할 때마다 새 조직원을 부를 수 있다 */if(st.recruitWins%2===0){const dead=freeSeats(s).length;D.emit(s,C().alive(s).filter(o=>o.team==='mafia').map(o=>o.id),'끌어들이기에 '+st.recruitWins+'번 성공했습니다. '+(dead?'오늘 밤 마을 밖에서 얼굴을 가린 조직원이 본거지로 옵니다.':'같은 편이 쓰러지면 그날 밤 마을 밖에서 얼굴을 가린 조직원을 부릅니다.'));}}}
 if(a.verb==='orderDoyle'){n.accuseOrder={day:s.day+1};recordMeeting(s,p,n,'order');D.emit(s,[p.id],'도일에게 지시했습니다. 다음 낮에 도일을 처음 찾아오는 사람을 거짓 고발합니다.',{actionRecord:true});}
 if(a.verb==='guardNpc'){n.escort=p.id;n.protected=true;if(n.id==='merchant'){const m=mer(s);if(m&&!m.guarded[p.id]){m.guarded[p.id]=true;mraise(s,p);}}recordMeeting(s,p,n,'guard');D.emit(s,[p.id],n.name+' 곁을 지킵니다.',{actionRecord:true});}
 /* 2026-11-25 협박하기: 쌓인 압박(해먼드·도일은 1, 나머지는 3)과 공포(+2)는 보이지 않고 끌어들이기를 쉽게 만든다(값은 예전 겁주기 그대로). 일터에서는 예전 겁주기의 일, 그 사람 앞에서는 직접 위협, 밤에 집에는 이름 없는 협박장 */
 if(a.verb==='threatNpc'){const P=PRESSURE[n.id],pp=C().pp,mode=threatMode(s,p,n,a.raid);n.pressedDay=s.day;n.pressure=(n.pressure||0)+(n.id==='mayor'||n.id==='doyle'?1:3);n.fear=(n.fear||0)+2;if(n.id==='doyle')n.threatened=true;
  const sees=mode!=='note'&&n.hp>0&&n.location===p.location&&(s.turn!==2||p.location!=='home'||p.houseId==='npc:'+n.id);C().metric(s,'pressure',p,{npc:n.id,seen:sees,masked:!!p.faceCover,fear:S.fearOf(s,n),mode});
  if(mode==='note'){n.threatened=true;D.artifact(s,{kind:'threat',title:n.name+'에게 온 협박장',where:'home:npc:'+n.id,npc:n.id,text:THREAT_NOTE[n.id]||'식구를 해치겠다는 협박장. 보낸 이름은 없다.',public:false});D.emit(s,[p.id],n.name+'에게 이름 없는 협박장을 남겼습니다. 상대가 공개하기 전에는 다른 주민이 이 내용을 모릅니다.',{actionRecord:true});}
  else{const T=mode==='work'?P:faceThreat(n);if(mode==='work')P.effect?.(st);D.localAct(s,p,pp(p.name,'이','가')+' '+T.seen);C().emit(s,[p.id],'story',(mode==='work'&&T.named?String(T.named).replace(/다$/,'습니다.'):T.found)/* 2026-11-25: 일터 협박은 본인 기록을 "내가 한 일"로(남이 본 "누군가 …" 글이 아니라) */||'해냄.',{actionRecord:true,tag:'내 행동'});if(sees)S.npcReact(s,p,n,rng,T.rumor,pp(p.name,'이','가')+' '+T.named+'. '+pp(n.name,'이','가')+' 직접 보았다.','pressure');else C().emit(s,C().alive(s).filter(o=>o.id!==p.id).map(o=>o.id),'story',T.found);}}
 D.refreshIncidents(s);return null;
}
/* 행동으로 하는 협박(2026-11-19 사용자: "말로 생계를 협박하겠다 이런식으로 만드는게 아니라 행동으로 협박을 하고 협박 난이도가 변해야", "가족을 위협하거나 생계를 위협할수록 협박이 통할 가능성이 높습니다",
   "높은 지위 계층인 npc 경우 협박이 생각보다 안통합니다", "일단 다 협박이 통하게하고 암거래 상인만 제외로 둡시다"). 그 NPC의 일터에서 생계나 식구를 건드린다. 쌓인 압박(지위가 높은 해먼드는 1, 나머지는 3)과 공포(+2)는 보이지 않고, 끌어들이기를 쉽게 만든다. 하루에 NPC마다 한 번 */
const PRESSURE={
 mayor:{place:'hall',label:'회관 창문에 돌 던지기',why:'회관 창문에 돌을 던집니다. 해먼드는 지위가 높아 이런 일에 쉽게 흔들리지 않습니다.',seen:'회관 창문에 돌을 던집니다. 유리가 깨져 흩어집니다.',found:'회관 창문이 누군가 던진 돌에 깨졌습니다.',named:'회관 창문에 돌을 던졌다',rumor:'얼굴을 가린 사람이 회관 창문에 돌을 던졌소'},
 miner:{place:'warehouse',label:'광부 막사 문에 칼 꽂아 두기',why:'갱도 입구 광부 막사 문에 칼을 꽂아 둡니다. 젊은 광부의 일자리와 몸을 함께 위협하는 일입니다.',seen:'광부 막사 문에 칼을 꽂아 둡니다.',found:'갱도 입구 광부 막사 문에 누군가 칼을 꽂아 두었습니다.',named:'광부 막사 문에 칼을 꽂아 두었다',rumor:'얼굴을 가린 사람이 막사 문에 칼을 꽂아 두었소'},
 barkeep:{place:'tavern',label:'뒷마당 술통 깨뜨리기',why:'술집 뒷마당의 술통을 깨뜨립니다. 술집 주인의 생계를 건드리는 일입니다.',seen:'술집 뒷마당의 술통을 깨뜨립니다. 술이 흙바닥으로 쏟아집니다.',found:'술집 뒷마당의 술통이 누군가에게 깨졌습니다.',named:'술집 뒷마당의 술통을 깨뜨렸다',rumor:'얼굴을 가린 사람이 내 술통을 깨뜨렸소'},
 nurse:{place:'clinic',label:'진료소 붕대 창고 망가뜨리기',why:'진료소 붕대 창고를 망가뜨립니다. 간호사의 일터를 건드리는 일이고, 진료소의 붕대가 둘 줄어 마을 사람 모두가 치료받기 어려워집니다.',effect:st=>{st.stock=Math.max(0,(st.stock||0)-2);},seen:'진료소 붕대 창고를 뒤엎고 붕대를 짓밟습니다.',found:'진료소 붕대 창고가 누군가에게 망가졌습니다. 붕대가 줄었습니다.',named:'진료소 붕대 창고를 망가뜨렸다',rumor:'얼굴을 가린 사람이 붕대 창고를 망가뜨렸어요'},
 bellringer:{place:'chapel',label:'종탑 종줄 끊기',why:'작은 교회 종탑의 종줄을 끊습니다. 종지기의 일을 빼앗는 일입니다.',seen:'종탑에 올라 종줄을 끊습니다.',found:'작은 교회 종탑의 종줄이 누군가에게 끊겼습니다.',named:'종탑의 종줄을 끊었다',rumor:'얼굴을 가린 사람이 종줄을 끊었소'},
 landlady:{place:'home',label:'하숙집 창문 깨기',why:'주택가 하숙집 창문을 깹니다. 하숙집 주인의 생계와 하숙생들을 함께 위협하는 일입니다.',seen:'하숙집 창문에 돌을 던져 깹니다.',found:'하숙집 창문이 누군가 던진 돌에 깨졌습니다.',named:'하숙집 창문을 깼다',rumor:'얼굴을 가린 사람이 우리 하숙집 창문을 깼소'}
};
/* 2026-11-25 협박하기의 모습: 그 NPC의 일터면 예전 겁주기의 일('work'), 그 사람이 같은 자리에 있으면 직접 위협('face'), 밤에 집에 있으면 이름 없는 협박장('note') */
function threatMode(s,p,n,raid){if(raid)return 'note';/* 밤에 집에 있는 NPC: 처리 전에 그 집으로 옮겨지므로 자리로 가르지 않는다 */const P=PRESSURE[n.id];if(P&&p.location===P.place)return 'work';const here=n.hp>0&&n.location===p.location&&(s.turn!==2||p.location!=='home'||p.houseId==='npc:'+n.id);return here?'face':'note';}
function threatHint(p,n,mode){const gf=p.role==='godfather'/* 2026-11-25: 대부 본인 화면에는 NPC가 고발하지 않는다고 */;const pp=C().pp,P=PRESSURE[n.id],how=mode==='work'?P.why:mode==='note'?'밤에 '+n.name+'의 집 문틈에 이름 없는 협박장을 밀어 넣습니다.':faceThreat(n).how,high=n.id==='doyle'?' 도일은 노조를 이끄는 사람이라 이런 일에 쉽게 흔들리지 않습니다.':n.id==='mayor'&&mode!=='work'?' 해먼드는 지위가 높아 이런 일에 쉽게 흔들리지 않습니다.':'';
 return pp(n.name,'을','를')+' 겁주는 일입니다. '+how+high+(gf?' 겁을 먹을수록 끌어들이기 쉬워집니다.':' 겁을 먹을수록 끌어들이기 쉬워지고 그 사람이 고발할 마음도 줄어듭니다.')+' 얼마나 겁을 먹었는지는 보이지 않습니다. 같은 사람에게는 하루에 한 번입니다.'+(mode==='note'?' 누가 보냈는지는 적지 않습니다.':(gf?' 그 사람은 대부를 고발하지 않습니다.':' 그 사람이 보는 앞에서 얼굴을 드러낸 채 하면 고발당할 수 있습니다.')+' 같은 자리의 사람은 이 모습을 봅니다.');}
function faceThreat(n){const pp=C().pp;if(n.id==='doyle')return {how:'도일에게 노조를 넘기지 않으면 세 집을 해치겠다는 협박장을 내놓습니다.',seen:'도일에게 노조를 넘기지 않으면 세 집을 해치겠다는 협박장을 내놓습니다.',found:'도일이 협박장을 받아 쥡니다. 대답은 하지 않습니다.',named:'도일에게 노조를 넘기라는 협박장을 내놓았다',rumor:'얼굴을 가린 사람이 노조를 넘기라고 협박했소'};
 return {how:n.name+'에게 다가가 외투 안의 칼을 보여 주며 식구 이야기를 꺼냅니다.',seen:n.name+'에게 다가가 외투 안의 칼을 보여 주며 식구 이야기를 꺼냅니다.',found:pp(n.name,'이','가')+' 얼굴이 굳은 채 대답하지 않습니다.',named:n.name+'에게 칼을 보이며 식구 이야기를 꺼냈다',rumor:'얼굴을 가린 사람이 칼을 보이며 내 식구 이야기를 '+(n.id==='nurse'?'했어요':'했소')};}
/* 밤에 집으로 보내는 이름 없는 협박장(예전 협박 쪽지의 글) */const THREAT_NOTE={mayor:'회관 문을 닫으라는 협박장. 보낸 이름은 없다.',doyle:'노조를 넘기지 않으면 노조원들을 해치겠다는 협박장. 보낸 이름은 없다.'};
/* 이야기로 흔들리는 때(2026-11-19 사용자: "섭외 당하는 사람도 섭외 당하기 좋은 이야기로 전개되야"). 흔들렸거나, 협박 행동이 쌓였거나, 공포가 5 이상일 때만 판정한다. 까닭은 모두가 아는 이야기라 판정에 보인다 */
const SHAKEN={
 mayor:s=>s.players.filter(p=>p.hp<=0&&!p.downed&&p.deathCause&&p.deathCause!=='재판 처형').length>=2?'마을에 시신이 늘어 시장 자리가 흔들림':null,
 miner:(s,x)=>x.mineClosed?'갱도가 닫혀 품삯이 끊김':null,
 barkeep:(s,x)=>x.mineClosed?'광부들이 외상을 갚지 못함':null,
 bellringer:(s,x)=>x.mineClosed?'헌금이 끊겨 끼니를 거름':null,
 landlady:(s,x)=>x.mineClosed?'하숙비가 밀림':null,
 nurse:(s,x,st)=>(st.stock||0)<=2?'진료소 붕대가 떨어져 감':null
};
/* 마을 사람마다 끌어들일 때의 말, 끌어들인 뒤 해 주는 일, 마을 쪽에 남는 흔적 */
/* 끌어들인 NPC가 남길 수 있는 흔적 [이름, 보이는 사실, 자리]. 해석은 적지 않는다 */
const TRACES={
 mayor:[['회관 서랍의 봉투','회관 서랍에 이름 없는 봉투가 있다. 안에는 쪽지 한 장뿐이다. "약속대로."','hall'],['새 외투','해먼드의 옷걸이에 가게 표시가 없는 새 외투가 걸려 있다.','hall'],['지워진 외상','술집 장부에서 해먼드의 외상이 한꺼번에 지워져 있다.','tavern']],
 miner:[['새 장화','젊은 광부의 낡은 장화가 있던 자리에 새 장화가 놓여 있다.','warehouse'],['동전 주머니','광차 뒤에 동전이 든 작은 주머니가 끼워져 있다.','warehouse'],['미리 치른 술값','술집 장부에 젊은 광부의 술값이 한 주치 미리 치러져 있다.','tavern']],
 barkeep:[['지워진 외상 장부','외상 장부에서 광부 여럿의 빚이 한 날 한꺼번에 지워져 있다. 누가 갚았는지는 적혀 있지 않다.','tavern'],['새 술통','뒷마당에 상표 없는 새 술통 둘이 들어와 있다.','tavern'],['영수증 조각','노조 사무실 바닥에 술집 이름이 찍힌 영수증 조각이 떨어져 있다.','union']],
 nurse:[['새 붕대 상자','상점 표시가 없는 새 붕대 상자가 선반에 있다. 열차가 끊긴 뒤로 물자가 들어올 길은 없었다.','clinic'],['약병 상자','창고 구석에 처음 보는 약병 상자가 있다.','clinic'],['버려진 포장지','선로 옆 화물칸 그늘에 진료소 물품 포장지가 버려져 있다.','rail']],
 bellringer:[['새 종줄','종탑에 새 종줄이 걸려 있다. 종지기는 밧줄 살 돈도 없다고 했었다.','chapel'],['묵직한 헌금함','헌금함에 평소보다 묵직한 동전 꾸러미가 들어 있다.','chapel'],['이름 적힌 쪽지','선로 옆 상자 위에 종지기의 이름이 적힌 쪽지가 끼워져 있다.','rail']],
 landlady:[['하숙비 장부','하숙집 장부에 밀린 하숙비가 한꺼번에 갚아졌다고 적혀 있다. 누가 냈는지는 적혀 있지 않다.','home'],['새 자물쇠','하숙집 대문에 새 자물쇠가 달려 있다.','home'],['지워진 빚','술집 장부에서 하숙집 주인의 빚이 지워져 있다.','tavern']]};
const RECRUIT={
 /* 2026-11-25: 도일도 끌어들이기로(예전 도일 협박의 대답 글을 씀) */doyle:{gain:'끌어들이면 도일이 노조를 넘깁니다. 살아 있는 동안 이기는 조건을 셀 때 마피아가 한 명 더 있는 것으로 셉니다.',done:'도일이 노조를 넘겼습니다. 이기는 조건을 셀 때 마피아가 한 명 더 있는 것으로 셉니다.',lines:{pressure:{say:'광부들 집 세 채, 아직은 무사하지. 노조 장부를 넘기시오.',yes:'도일이 고개를 떨굽니다. "좋소. 노조 운영을 넘기겠소. 사람들만 건드리지 마시오."'},fear:{say:'마을에 무덤이 늘고 있소. 노조원들까지 그 줄에 세울 셈이오?',yes:'도일이 고개를 떨굽니다. "좋소. 노조 운영을 넘기겠소. 사람들만 건드리지 마시오."'}},no:'도일이 고개를 젓습니다. "협박으로 광부들 목숨을 사지는 못하오."'},
 mayor:{gain:'끌어들이면 살아 있는 동안 이기는 조건을 셀 때 마피아가 한 명 더 있는 것으로 셉니다.',done:'이기는 조건을 셀 때 마피아가 한 명 더 있는 것으로 셉니다.',lines:{pressure:{say:'회관 유리값이 꽤 나가겠소. 다음엔 유리로 안 끝날 수도 있고.',yes:'해먼드가 안경을 벗어 닦습니다. "…회관 일은 내가 정하오. 당신들 일에는 끼어들지 않겠소."'},shaken:{say:'사람이 여럿 죽어 나가는데 회관은 아무것도 못 했소. 마을 사람들이 언제까지 당신을 믿겠소?',yes:'해먼드가 안경을 벗어 닦습니다. "…회관이 무너지는 꼴은 못 보오. 당신들 일에는 끼어들지 않겠소."'},fear:{say:'밤마다 누가 쓰러지는지 보셨겠지. 회관 문은 안에서만 잠기오.',yes:'해먼드가 목소리를 낮춥니다. "…나는 회관만 지키겠소. 당신들 일에는 끼어들지 않겠소."'}},no:'해먼드가 고개를 젓습니다. "그런 말은 못 들은 걸로 하겠소."'},
 miner:{gain:'끌어들이면 매일 아침 어제 갱도 앞에 누가 왔는지 전해 줍니다.',done:'내일 아침부터 어제 갱도 앞에 누가 왔는지 전해 줍니다.',lines:{pressure:{say:'막사 문에 꽂힌 칼, 봤겠지. 다음엔 문이 아닐 거요.',yes:'젊은 광부가 고개를 떨굽니다. "…알았소. 우리 막사만은 건드리지 마시오. 갱도 앞에 누가 오는지는 전하겠소."'},shaken:{say:'갱도가 닫혔으니 도일도 당신들을 지켜 주지 못하오. 줄은 잘 서야지.',yes:'젊은 광부가 주위를 살핍니다. "…동료들만 다치지 않게 해 주시오. 갱도 앞에 누가 오는지는 전하겠소."'},fear:{say:'광부들 가운데 다음은 누구일 것 같소?',yes:'젊은 광부가 눈을 내리깝니다. "…나는 아무것도 못 본 거요. 갱도 앞에 누가 오는지만 전하겠소."'}},no:'젊은 광부가 뒤로 물러섭니다. "도일 씨를 배신하라는 거요? 못 하오."'},
 barkeep:{gain:'끌어들이면 매일 아침 어제 술집에 누가 왔는지 전해 주고, 다른 사람이 물으면 당신 편의 이름은 빼고 말합니다.',done:'내일 아침부터 어제 술집에 누가 왔는지 전해 줍니다. 다른 사람이 물으면 당신 편의 이름은 빼고 말합니다.',lines:{pressure:{say:'뒷마당 술통이 아깝게 됐소. 가게 전체가 그렇게 되면 더 아깝겠지.',yes:'술집 주인이 장부를 덮습니다. "…가게만 무사하면 되오. 내 귀는 당신들 것이오."'},shaken:{say:'갱도가 닫혀 외상값 갚을 광부도 없을 텐데, 이 가게를 누가 지켜 주겠소?',yes:'술집 주인이 장부를 덮습니다. "…이 가게 문만 닫지 않게 해 주시오. 내 귀는 당신들 것이오."'},fear:{say:'술 마시러 왔다가 못 돌아간 사람이 생기면, 이 집 장사도 끝이지.',yes:'술집 주인이 잔을 내려놓습니다. "…내 술집에서 피 보는 일만 없게 하시오. 내 귀는 당신들 것이오."'}},no:'술집 주인이 잔을 내려놓습니다. "내 술집에서 그런 말 마시오."'},
 nurse:{gain:'끌어들이면 매일 아침 어제 진료소에 온 사람과 다친 정도를 전해 줍니다.',done:'내일 아침부터 어제 진료소에 온 사람과 다친 정도를 전해 줍니다.',lines:{pressure:{say:'창고가 엉망이 됐더군. 다친 사람이 와도 줄 붕대가 없으면 곤란하겠소.',yes:'간호사가 붕대 선반을 봅니다. "…진료소만은 그냥 두세요. 누가 다쳐 오는지 알려 드리죠."'},shaken:{say:'붕대가 거의 다 떨어졌다지. 다음에 실려 오는 사람은 누가 살리겠소?',yes:'간호사가 눈을 감습니다. "…더는 아무도 죽게 하지 마세요. 누가 다쳐 오는지 알려 드리죠."'},fear:{say:'요즘 진료소에 실려 오는 사람이 늘었지. 간호사라고 예외는 아니오.',yes:'간호사가 문을 닫으며 말합니다. "…저는 다친 사람만 돌볼게요. 누가 다쳐 오는지 알려 드리죠."'}},no:'간호사가 고개를 젓습니다. "다친 사람을 팔 수는 없어요."'},
 bellringer:{gain:'끌어들이면 매일 아침 어제 교회에 누가 왔는지 전해 주고, 종탑 밑의 일은 입을 닫습니다.',done:'내일 아침부터 어제 교회에 누가 왔는지 전해 줍니다. 종탑 밑의 일은 입을 닫습니다.',lines:{pressure:{say:'종줄이 끊겼으니 이제 종도 못 치겠군. 늙은이 목도 줄만큼 질기진 않을 거요.',yes:'종지기가 낡은 모자를 만지작거립니다. "…이 늙은이 목숨이나 붙어 있게 해 주시오. 누가 교회에 오는지는 알려 주리다."'},shaken:{say:'갱도가 닫혀 헌금도 끊겼을 텐데, 이 교회를 누가 지켜 주겠소?',yes:'종지기가 성호를 긋습니다. "…교회만은 건드리지 마시오. 누가 교회에 오는지는 알려 주리다."'},fear:{say:'장례 종을 칠 일이 자꾸 늘지. 다음 종은 누구를 위해 칠 것 같소?',yes:'종지기가 고개를 숙입니다. "…나는 종만 치는 늙은이요. 누가 교회에 오는지는 알려 주리다."'}},no:'종지기가 성호를 긋습니다. "하느님 집에서 그런 거래는 안 하오."'},
 landlady:{gain:'끌어들이면 매일 아침 간밤에 불침번을 선 집을 전해 주고, 밤 골목에서 본 것은 마을에 말하지 않습니다.',done:'내일 아침부터 간밤에 불침번을 선 집을 전해 줍니다. 밤 골목에서 본 것은 마을에 말하지 않습니다.',lines:{pressure:{say:'창문은 갈면 그만이지. 하숙생들은 그렇게 안 될 텐데.',yes:'하숙집 주인이 문을 반쯤 닫습니다. "…하숙생들은 건드리지 마시오. 밤에 어느 집 불이 켜져 있는지쯤은 말해 주지."'},shaken:{say:'갱도가 닫혔으니 하숙비 낼 광부도 없겠군. 이 집을 누가 지켜 주겠소?',yes:'하숙집 주인이 문을 반쯤 닫습니다. "…이 집만 무사하면 되오. 밤에 어느 집 불이 켜져 있는지쯤은 말해 주지."'},fear:{say:'밤마다 사람이 쓰러지는데, 문단속만으로 되겠소?',yes:'하숙집 주인이 목소리를 낮춥니다. "…나는 아무것도 못 본 거요. 밤에 불 켜진 집만 알려 주지."'}},no:'하숙집 주인이 문을 닫아 버립니다. "우리 하숙생들 목숨을 팔라고? 썩 가시오."'}
};
/* 새 조직원이 앉을 수 있는 자리: 처음부터 마피아였던 자리 가운데 지금 맡은 사람이 숨을 거둔 자리. 대행자 자리를 먼저 고른다 */
function freeSeats(s){return s.players.filter(p=>!p.masked&&p.initialTeam==='mafia').filter(p=>{const cur=C().find(s,s.seatAs?.[p.id]||p.id);return cur&&cur.hp<=0&&!cur.downed;}).sort((a,b)=>(b.role==='mafioso')-(a.role==='mafioso'));}
const MASK_NAMES=['검은 복면','회색 복면','붉은 두건','갈색 복면'];
/* 밤이 시작될 때: 끌어들이기 성공이 두 번 쌓일 때마다 새 조직원 한 명. 죽은 마피아 자리가 그 인물을 맡는다 */
function callMasked(s){const st=z(s);if(!st||s.turn!==2||!C().alive(s).some(p=>p.team==='mafia'))return null;const called=st.maskCalls||0;if((st.recruitWins||0)<2*(called+1))return null;const seat=freeSeats(s)[0];if(!seat)return null;
 const n=st.maskCalls=called+1,id='mask'+n,name=MASK_NAMES[(n-1)%MASK_NAMES.length],before=C().find(s,s.seatAs?.[seat.id]||seat.id),r=C().roles.masked;
 const m={id,name,bot:!!seat.bot,seat:seat.id,masked:true,role:'masked',team:'mafia',money:0,hp:10,bleeding:false,hidden:false,location:'hideout',houseId:null,stats:{...r.stats},items:{...r.items},used:{big:false,small:false},defense:'block',known:[],photos:[],guesses:{},will:'',filedDay:0,jailDay:0,jailEpoch:0,directorKnown:[],storyKnown:[],npcHeard:[],storyLastSeen:{},initialTeam:'mafia',initialRole:'masked',downedOnce:true,nightTold:{mafia:true,alone:true}};
 s.players.push(m);before.handedTo=id;(s.seatAs??={})[seat.id]=id;st.maskArrived=s.day;
 D.emit(s,[id],'당신은 이제 '+name+'입니다. 끌어들인 마을 사람들이 마을 밖에 말을 넣어 부른 조직원입니다. 얼굴을 천으로 가렸고 마을 사람 명단에 없습니다. 밤에는 같은 편과 함께 습격하고, 낮에는 본거지에 숨어 있습니다. 재판에 오르지 않지만, 불침번에게 맞서다 다치거나 죽을 수 있습니다.');
 D.emit(s,C().alive(s).filter(o=>o.team==='mafia'&&o.id!==id).map(o=>o.id),'마을 밖에서 얼굴을 가린 사내가 본거지로 왔습니다. 이제 '+name+'도 같은 편입니다. '+C().pp(seat.name,'을','를')+' 맡았던 사람이 그를 맡습니다. 그는 밤에만 마을에 들어갑니다.');
 return m;}
/* 리스의 쪽지는 그 판에서 처음 숨긴 곳의 방향을 적는다(판마다 다름). 조언은 적지 않는다 */const reeseNote=s=>'리스의 종이: "화약고 — 자정. 기름종이 꾸러미 둘. '+({chapel:'교회',cart:'갱도 안쪽',barrel:'술집 뒤',medbox:'진료소 뒤'}[(s.scenario?.spots||['chapel'])[0]]||'교회')+' 쪽으로 옮김."';
function allOther(s,ids){return C().alive(s).filter(p=>!ids.includes(p.id)).map(p=>p.id);}
S.choices=function(s,p,slot){if(!s.scenario?.continuation)return base.choices(s,p,slot);return [...base.choices(s,p,slot),...D.incidentChoices(s,p,slot),...acts(s,p,slot)];};
S.validate=function(s,p,a,slot){if(a.sceneKey==='incident'){const def=D.active(s,p).find(e=>e.id===a.incident),o=def?.options.find(o=>o.key===a.branch);return !o||!(o.slot===slot||slot==='small'&&o.slot==='free')||z(s).incidents[def.id].answered?.includes(p.id+':'+o.key)?'이 크기로 선택할 수 없는 사건 행동입니다.':D.effectError(s,p,o.effect);}if(a.sceneKey==='story-action')return validAction(s,p,a,slot);return base.validate(s,p,a,slot);};
S.resolve=function(s,p,a,rng){/* 광산을 다시 열게 한 사람(회관에 폭약을 다 모음, 도일을 굴복시킴, 노조 기금)은 암거래 상인의 신용이 오른다 */const x0=q(s),f0=z(s)?.flags||{},was={sec:!!x0?.secured,cow:!!x0?.doyle?.cowed,fund:!!f0.unionFunded};let err=null,out;if(a.sceneKey==='incident')err=D.resolveIncident(s,p,a,rng);else if(a.sceneKey==='story-action')err=resolveAction(s,p,a,rng);else out=base.resolve(s,p,a,rng);if(err)D.emit(s,[p.id],err,{actionRecord:true});const x1=q(s),f1=z(s)?.flags||{};if(z(s)&&(!was.sec&&x1?.secured||!was.cow&&x1?.doyle?.cowed||!was.fund&&f1.unionFunded))mraise(s,p);return out;};
S.investigate=function(s,p,rng,includeTracks=false){/* 2026-11-27 폭약 목표: 이 장소에 타는 도화선이 있으면 남은 물건보다 도화선 단서를 먼저 찾는다 */{const fz=s.scenario?.fuse,fp=fz?.place||'warehouse';if(fz?.status==='armed'&&p.location===fp&&!p.storyKnown.includes('fuse:'+fp+':'+(fz.armedEpoch??'')))return base.investigate(s,p,rng,includeTracks);}const entries=z(s).artifacts.filter(a=>accessible(s,p,a)&&!p.directorKnown?.includes('artifact:'+a.id));if(entries.length){const r=C().check(p,'observe',rng,{label:'남은 물건 조사',dc:12});C().emit(s,[p.id],'check',r.success?'물건에 남은 내용을 확인합니다.':'흔적을 구분하지 못했습니다.',{roll:r,authored:true});if(r.success)revealArtifact(s,p,entries[0]);return true;}const before=p.storyKnown.length,done=base.investigate(s,p,rng,includeTracks);if(p.storyKnown.length>before&&p.location==='chapel')z(s).flags.cacheDisturbed=true;return done;};
S.guide=function(s,p){const list=D.active(s,p).flatMap(def=>def.options.filter(o=>!z(s).incidents[def.id].answered?.includes(p.id+':'+o.key)).map(o=>({slot:o.slot,label:o.label,action:{type:'scene',sceneKey:'incident',incident:def.id,branch:o.key}}))).slice(0,2);const old=base.guide(s,p);return list.length?{title:'이 장소에서 이어지는 일',options:list,done:false}:old;};
// 재판을 위해 이동하기 전에 실제로 있었던 장소와 그때 알아본 사람을 남긴다.
D.rememberWitnesses=function(s,event,actor,act,recipient){
 const npcs=s.scenario?.continuation?.npcs;
 if(!npcs)return;
 event.courtAct=act;
 event.recipient=recipient?.id;
 if(act==='attack'&&event.location==='clinic'){
  event.clinicEpoch=s.epoch;
  clinicWitnesses(s,event,actor,C().find(s,event.target),true);
 }
 event.courtWitnesses=Object.values(npcs).filter(n=>n.hp>0&&n.id!=='merchant'&&
  (n.id===recipient?.id||(actor.location!=='home'&&C().visible(s,n,actor)))
 ).map(n=>({id:n.id,seenAs:C().idFor(s,n,actor)}));
};
D.testifyAtTrial=function(s,c){
 const npcs=s.scenario?.continuation?.npcs;
 if(!npcs)return;
 const cited=new Set((c.evidence||[]).filter(k=>k.about===c.target&&k.event).map(k=>k.event));
 for(const e of s.events.filter(e=>cited.has(e.id)&&e.clinicWitnesses)){
  for(const [id,w] of Object.entries(e.clinicWitnesses)){
   const n=npcs[id],origin='court:'+e.id+':'+id;
   if(!n||n.hp<=0||w.actor!==c.target||c.evidence.some(k=>k.origin===origin))continue;
   const text=e.time+' · 진료소 — '+clinicStatement(s,e,n,true);
   c.evidence.push({id:'k'+(++s.serial),origin,about:c.target,event:e.id,source:n.name+'의 법정 증언',kind:'claim',time:C().label(s),text});
   C().emit(s,C().alive(s).map(o=>o.id),'speech',text,{name:n.name+' · NPC',npc:true,authored:true});
  }
 }
 for(const e of s.events.filter(e=>cited.has(e.id)&&e.courtWitnesses)){
  const recipient=npcs[e.recipient];
  for(const witness of e.courtWitnesses){
   const npc=npcs[witness.id];
   if(!npc||npc.hp<=0||witness.seenAs!==c.target)continue;
   const origin='court:'+e.id+':'+npc.id;
   if(c.evidence.some(k=>k.origin===origin))continue;
   const sided=npc.id==='doyle'?npc.cowed:npc.recruited;
   const defendant=C().find(s,c.target);
   const cover=sided&&C().find(s,e.actor)?.team==='mafia';
   let statement;
   if(e.courtAct==='attack')statement=defendant.name+(cover?' 씨가 사람을 공격하는 일은 없었습니다. 그 자리에 있었습니다.':' 씨가 사람을 공격하는 걸 봤습니다.');
   else if(e.meetingSubject)statement=npc.id===e.recipient?meetingStatement(s,e,npc):cover?'제가 그 자리에 있었는데 두 사람이 만나는 모습은 보지 못했습니다.':defendant.name+' 씨와 '+recipient.name+' 씨가 이야기하는 모습은 봤습니다. 무슨 말인지는 못 들었습니다.';
   else if(cover)statement='그때 제가 거기 있었어요. '+defendant.name+' 씨는 그런 말을 하지 않았습니다.';
   else if(e.courtAct==='order')statement=defendant.name+' 씨가 도일에게 다음 방문자를 거짓 고발하라고 했습니다.';
   else statement=defendant.name+' 씨가 '+(npc.id===recipient.id?'제게':recipient.name+'에게')+' 마피아 편에 서 달라고 했습니다.';
   const text=e.time+' · '+C().places[e.location].name+' — '+statement;
   const entry={id:'k'+(++s.serial),origin,source:npc.name+'의 법정 증언',kind:'claim',time:C().label(s),text};
   c.evidence.push(entry);
   C().emit(s,C().alive(s).map(o=>o.id),'speech',text,{name:npc.name+' · NPC',npc:true,authored:true});
  }
 }
};
/* 컴퓨터 자리의 대부도 낮에 마을 사람을 끌어들인다 */
const baseBot=S.botAction;S.botAction=function(s,p,slot){if(slot==='big'&&z(s)&&p.team==='mafia'&&s.turn!==2&&p.stats.persuade>=8){/* 2026-11-19: 흔들릴 까닭(이야기·행동 협박·공포 5 이상)이 있는 NPC에게만 권한다. 끌어들이기에 이야기 조건을 넣은 뒤 규칙 봇을 맞추지 않았던 것을 고침 */const x1=q(s),st1=z(s),open1=id=>{const m=st1?.npcs?.[id];return !!m&&(!!SHAKEN[id]?.(s,x1,st1,m)||(m.pressure||0)>0||S.fearOf(s,m)>=5);}; const list=acts(s,p,'big').filter(a=>a.verb==='recruitNpc'&&a.npc!=='mayor'&&a.npc!=='doyle'/* 2026-11-25: 도일이 끌어들이기 대상이 되어도 시험용 규칙 봇이 고르는 범위는 그대로 */&&open1(a.npc));if(list.length&&(freeSeats(s).length?(s.epoch+p.id.length)%3!==0:(s.epoch+p.id.length)%3===0))return list[0];}return baseBot(s,p,slot);};
Object.assign(D,{merchant:{state:mer,credit:mcredit,open:mopen,flush:mflush,raise:mraise,lock:mlock,JOBS,GOODS},actions:acts,resolveAction,searches,accessible,revealArtifact,ownArtifacts,callMasked,freeSeats,RECRUIT});
})(globalThis);
