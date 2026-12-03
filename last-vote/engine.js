/* 마지막 투표: 게임 규칙. 화면과 별개로 실행할 수 있다. */
(function (root) {
  'use strict';
  const names = ['나', '서아', '도일', '유진', '하린', '태오', '지수'];
  const roleName = {citizen:'시민', detective:'경찰', doctor:'의사', mafia:'마피아'};
  const choose = (xs,r) => xs.length ? xs[Math.floor(r()*xs.length)] : null;
  const shuffle = (xs,r) => { const a=xs.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a; };
  const alive = s => s.players.filter(p=>p.alive);
  const person = (s,id) => s.players.find(p=>p.id===id);
  const label = (s,id) => person(s,id)?.name || '알 수 없음';
  const add = (s,text,type='system',who=null) => s.log.push({day:s.day,text,type,who});
  const publicClaim = (s,who,target,kind,mafia=null) => {s.claims.push({day:s.day,who,target,kind,mafia});};
  function create(wanted='random', rng=Math.random) {
    const roles=['mafia','mafia','detective','doctor','citizen','citizen','citizen'];
    if(wanted!=='random' && !roles.includes(wanted)) throw Error('알 수 없는 직업');
    let bag=shuffle(roles,rng);
    if(wanted!=='random'){const n=bag.indexOf(wanted);[bag[0],bag[n]]=[bag[n],bag[0]];}
    const s={players:names.map((name,id)=>({id,name,role:bag[id],alive:true,private:[]})),day:1,phase:'talk',log:[],claims:[],votes:[],queue:[],nominee:null,spoke:false,history:[],winner:null, rng};
    add(s,'마을에 마피아 2명이 숨어 있습니다. 시민 편은 모두 찾아내면 이깁니다.');
    add(s,'첫날입니다. 아는 사실이 없다면 기권해도 됩니다.');
    return s;
  }
  function suspicion(s,p,target) {
    if(!target.alive || target.id===p.id) return -999;
    if(p.role==='mafia' && target.role==='mafia') return -999; // 마피아만 동료를 안다.
    let score=0;
    for(const c of s.claims){if(c.target===target.id && c.who!==p.id) score+=c.kind==='investigation'?(c.mafia?3:-3):1;}
    for(const x of p.private) if(x.kind==='investigation' && x.target===target.id) score += x.mafia ? 6 : -5;
    for(const x of p.private) if(x.kind==='witness' && x.visitors.includes(target.id) && !person(s,x.target).alive) score += 1;
    return score;
  }
  function candidate(s,p) {
    const xs=alive(s).filter(q=>q.id!==p.id && !(p.role==='mafia'&&q.role==='mafia'));
    const ranked=xs.map(q=>({q,score:suspicion(s,p,q)})).sort((a,b)=>b.score-a.score);
    if(!ranked.length || ranked[0].score<=0) return null;
    return choose(ranked.filter(x=>x.score===ranked[0].score),s.rng).q;
  }
  function reply(s,from,to) {
    const known=from.private.find(x=>x.kind==='investigation'&&x.target===to.id);
    if(known){add(s,`${to.name} 조사 결과는 ${known.mafia?'마피아':'시민 편'}이었어요. 제 말이 맞는지 판단해 주세요.`,'speech',from.name);publicClaim(s,from.id,to.id,'investigation',known.mafia);return;}
    if(to.id===from.id) { add(s,choose(['저는 시민 편이에요. 저를 의심하는 이유가 있나요?','저는 마피아가 아니에요. 아직 확실한 근거는 없어요.'],s.rng),'speech',from.name);return; }
    add(s,choose([`${to.name}에 대해서는 제가 확인한 게 없어요.`,`${to.name}은 아직 모르겠어요. 더 들어봅시다.`],s.rng),'speech',from.name);
  }
  function say(s,kind,targetId) {
    if(s.phase!=='talk'||s.spoke) throw Error('지금은 발언할 수 없습니다.');
    const me=s.players[0], target=person(s,targetId);
    if(!me.alive) kind='wait';
    if(['ask','accuse','result','witness','claim-mafia','claim-town'].includes(kind) && (!target||target.id===0)) throw Error('다른 사람을 골라 주세요.');
    if(['ask','accuse'].includes(kind) && !target.alive) throw Error('살아 있는 사람을 골라 주세요.');
    if(kind==='result'){
      const rec=me.private.find(x=>x.kind==='investigation'&&x.target===targetId);
      if(!rec) throw Error('직접 확인한 조사 결과가 없습니다.');
      add(s,`${target.name} 조사 결과는 ${rec.mafia?'마피아':'시민 편'}입니다.`,'speech',me.name); publicClaim(s,0,target.id,'investigation',rec.mafia);
    }else if(kind==='claim-mafia'||kind==='claim-town'){
      const isMafia=kind==='claim-mafia';
      add(s,`제가 경찰인데 ${target.name} 조사 결과 ${isMafia?'마피아':'시민 편'}이었습니다.`,'speech',me.name);
      publicClaim(s,0,target.id,'investigation',isMafia);
    }else if(kind==='witness'){
      const rec=me.private.find(x=>x.kind==='witness'&&x.target===targetId);
      if(!rec) throw Error('그 집에서 확인한 목격 기록이 없습니다.');
      add(s,`${target.name}의 집을 봤어요. 방문한 사람: ${rec.visitors.length?rec.visitors.map(id=>label(s,id)).join(', '):'없음'}.`,'speech',me.name);
      for(const id of rec.visitors) if(id!==0) publicClaim(s,0,id,'witness');
    }else if(kind==='ask'){
      add(s,`${target.name}님, 어젯밤 확인한 게 있나요?`,'speech',me.name);
      const rec=target.private[target.private.length-1];
      if(rec && rec.kind==='investigation'){
        add(s,`${label(s,rec.target)} 조사 결과는 ${rec.mafia?'마피아':'시민 편'}이에요.`,'speech',target.name);
        publicClaim(s,target.id,rec.target,'investigation',rec.mafia);
      } else if(rec && rec.kind==='witness'){
        add(s,`${label(s,rec.target)}의 집을 봤어요. 방문한 사람: ${rec.visitors.length?rec.visitors.map(id=>label(s,id)).join(', '):'없음'}.`,'speech',target.name);
        for(const id of rec.visitors)if(id!==target.id)publicClaim(s,target.id,id,'witness');
      } else add(s,choose(['제가 확인한 건 없어요.','아직 말씀드릴 만한 정보가 없어요.'],s.rng),'speech',target.name);
    }else if(kind==='accuse'){
      add(s,`${target.name}님이 의심됩니다. 어떻게 생각하세요?`,'speech',me.name);publicClaim(s,0,target.id,'accusation');reply(s,target,target);
      const other=choose(alive(s).filter(p=>p.id!==0&&p.id!==target.id),s.rng);if(other)reply(s,other,target);
    }else add(s,me.alive?'저는 조금 더 들어보고 결정할게요.':'당신은 관전 중입니다.','speech',me.alive?me.name:null);
    s.spoke=true;
    const speakers=shuffle(alive(s).filter(p=>p.id!==0 && !(kind==='ask'&&p.id===targetId)),s.rng).slice(0,2);
    for(const p of speakers){
      const rec=p.private.find(x=>x.kind==='investigation' && x.mafia && person(s,x.target)?.alive);
      if(rec && p.role==='detective' && !s.claims.some(c=>c.who===p.id&&c.target===rec.target&&c.kind==='investigation')){
        add(s,`${label(s,rec.target)} 조사 결과가 마피아였어요.`,'speech',p.name);publicClaim(s,p.id,rec.target,'investigation',true);
      }else if(p.role==='mafia' && s.day>1 && s.rng()<0.3){
        const q=choose(alive(s).filter(q=>q.id!==p.id&&q.role!=='mafia'),s.rng);
        if(q){add(s,`제가 경찰인데 ${q.name} 조사 결과가 마피아였어요.`,'speech',p.name);publicClaim(s,p.id,q.id,'investigation',true);}
      }else{
        const q=candidate(s,p);
        if(q && s.rng()<0.65){add(s,`${q.name}님 이야기를 더 듣고 싶어요.`,'speech',p.name);}
        else add(s,choose(['확실한 정보가 없으면 기권하는 것도 괜찮아요.','다른 분들 이야기도 듣고 결정할게요.','지금은 단정하기 어렵네요.'],s.rng),'speech',p.name);
      }
    }
  }
  function nominate(s){if(s.phase!=='talk')throw Error('토론 중이 아닙니다.');if(!s.spoke)say(s,'wait');s.phase='nomination';s.votes=[];s.queue=alive(s).map(p=>p.id);add(s,'고발 투표를 시작합니다. 살아 있는 사람의 과반이 한 명을 고르면 재판합니다.');}
  function vote(s, choice) {
    if(!['nomination','verdict'].includes(s.phase)||!s.queue.length||s.queue[0]!==0)throw Error('당신의 투표 차례가 아닙니다.');
    if(s.phase==='nomination' && choice!==null && (!person(s,choice)?.alive || choice===0))throw Error('투표할 사람을 다시 골라 주세요.');
    if(s.phase==='verdict' && !['guilty','innocent','abstain'].includes(choice))throw Error('표를 다시 골라 주세요.');
    recordVote(s,0,choice);
  }
  function botVote(s) {
    if(!s.queue.length||s.queue[0]===0) throw Error('다음 표는 직접 선택해야 합니다.');
    const p=person(s,s.queue[0]); let choice;
    if(s.phase==='nomination') choice=candidate(s,p)?.id ?? null;
    else { const q=person(s,s.nominee); const score=suspicion(s,p,q); choice=score>0?'guilty':score<0?'innocent':'abstain'; }
    recordVote(s,p.id,choice);
  }
  function recordVote(s,id,choice){
    const phase=s.phase; s.queue.shift(); s.votes.push({id,choice});
    let text=phase==='nomination'?(choice===null?'기권':label(s,choice)):({guilty:'유죄',innocent:'무죄',abstain:'기권'}[choice]);
    add(s,`${label(s,id)}: ${text}`,'vote');
    if(!s.queue.length)finishVote(s);
  }
  function finishVote(s){
    if(s.phase==='nomination'){
      const count={};for(const v of s.votes)if(v.choice!==null)count[v.choice]=(count[v.choice]||0)+1;
      const entry=Object.entries(count).find(([,n])=>n>alive(s).length/2);
      s.history.push({day:s.day,phase:'고발',votes:s.votes.slice()});
      if(!entry){add(s,'과반을 받은 사람이 없어 재판 없이 밤이 됩니다.');return enterNight(s);}
      s.nominee=Number(entry[0]);s.phase='verdict';s.votes=[];s.queue=alive(s).filter(p=>p.id!==s.nominee).map(p=>p.id);
      add(s,`${label(s,s.nominee)}의 재판이 열렸습니다. 유죄가 투표 가능한 사람의 과반이어야 처형합니다.`);
      const q=person(s,s.nominee);add(s,q.role==='mafia'?'저는 마피아가 아닙니다. 한 번 더 생각해 주세요.':'저는 시민 편입니다. 제 말도 들어 주세요.','speech',q.name);
    }else{
      const votes=s.votes.slice();s.history.push({day:s.day,phase:'재판',votes});
      const guilty=votes.filter(v=>v.choice==='guilty').length;const q=person(s,s.nominee);
      if(guilty>votes.length/2){q.alive=false;add(s,`${q.name} 처형. 공개된 직업: ${roleName[q.role]}.`);}
      else add(s,`${q.name}은 풀려났습니다.`);
      if(!checkWin(s))enterNight(s);
    }
  }
  function enterNight(s){s.phase='night';s.votes=[];s.queue=[];s.nominee=null;add(s,'밤이 되었습니다. 밤 행동을 고른 뒤 아침으로 넘어갑니다.');}
  function night(s,targetId){
    if(s.phase!=='night')throw Error('밤이 아닙니다.');
    const me=s.players[0];
    if(targetId!==null && (!person(s,targetId)?.alive||targetId===0))throw Error('살아 있는 다른 사람을 골라 주세요.');
    const pool=alive(s);let kill=null,heal=null;const mafia=pool.filter(p=>p.role==='mafia');
    if(me.alive&&me.role==='mafia') {if(targetId!==null && person(s,targetId).role==='mafia')throw Error('마피아 동료는 공격할 수 없습니다.');kill=targetId;}
    else {const options=pool.filter(p=>p.role!=='mafia');kill=choose(options,s.rng)?.id ?? null;}
    const doc=pool.find(p=>p.role==='doctor');if(doc)heal=doc.id===0?targetId:(choose(pool.filter(p=>p.id!==doc.id),s.rng)?.id??null);
    const det=pool.find(p=>p.role==='detective');let check=null;
    if(det){check=det.id===0?targetId:(choose(pool.filter(p=>p.id!==det.id && !det.private.some(x=>x.kind==='investigation'&&x.target===p.id)),s.rng)?.id??null);if(check!==null){const rec={kind:'investigation',day:s.day,target:check,mafia:person(s,check).role==='mafia'};det.private.push(rec);if(det.id===0)add(s,`나만 아는 조사 결과: ${label(s,check)}은(는) ${rec.mafia?'마피아':'시민 편'}입니다.`,'private');}}
    // 경찰·의사·공격을 실행한 마피아는 대상의 집을 방문한다. 시민은 멀리서 지켜본다.
    const attacker=mafia.length?(mafia.some(p=>p.id===0)?0:choose(mafia,s.rng).id):null;
    const visits=[];if(kill!==null&&attacker!==null)visits.push({from:attacker,to:kill});
    if(heal!==null&&doc)visits.push({from:doc.id,to:heal});if(check!==null&&det)visits.push({from:det.id,to:check});
    const watches=[];
    for(const p of pool.filter(p=>p.role==='citizen')){
      const watched=p.id===0?targetId:(choose(pool.filter(q=>q.id!==p.id),s.rng)?.id??null);
      if(watched===null)continue;
      const rec={kind:'witness',day:s.day,target:watched,visitors:visits.filter(v=>v.to===watched).map(v=>v.from)};
      p.private.push(rec);watches.push({watcher:p.id,...rec});
      if(p.id===0)add(s,`나만 본 목격: ${label(s,watched)}의 집에 방문한 사람: ${rec.visitors.length?rec.visitors.map(id=>label(s,id)).join(', '):'없음'}.`,'private');
    }
    s.history.push({day:s.day,phase:'밤',kill,heal,check,visits,watches});
    if(kill!==null && kill!==heal){const victim=person(s,kill);victim.alive=false;add(s,`아침: ${victim.name}이(가) 사망했습니다. 공개된 직업: ${roleName[victim.role]}.`);}
    else add(s,'아침: 지난밤 사망한 사람이 없습니다.');
    s.day++;s.spoke=false;if(!checkWin(s))s.phase='talk';
  }
  function checkWin(s){const a=alive(s),m=a.filter(p=>p.role==='mafia').length,t=a.length-m;if(m===0)s.winner='시민 편';else if(m>=t)s.winner='마피아';if(s.winner){s.phase='ended';add(s,`${s.winner} 승리! 게임이 끝났습니다.`);return true;}return false;}
  root.LastVote={create,say,nominate,vote,botVote,night,alive,person,roleName};
  if(typeof module!=='undefined')module.exports=root.LastVote;
})(typeof globalThis!=='undefined'?globalThis:this);
