(function(){
  'use strict';
  const E=window.LastVote, app=document.getElementById('app'), top=document.getElementById('topStatus');
  let state=null, error='';
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const roleInfo={citizen:'밤마다 한 집을 지켜보고 누가 방문했는지 확인합니다.',detective:'밤마다 한 명을 찾아가 마피아인지 확인합니다. 결과는 당신만 봅니다.',doctor:'밤마다 다른 한 명을 찾아가 보호합니다. 그 사람이 공격받으면 살아납니다.',mafia:'밤마다 시민 편 한 명을 찾아가 공격합니다. 마피아끼리는 서로를 압니다.'};
  const title={talk:'낮 · 대화',nomination:'낮 · 고발 투표',verdict:'낮 · 재판 투표',night:'밤 · 행동',ended:'게임 종료'};
  const btn=(label,action,cls='')=>`<button class="${cls}" data-act="${action}">${esc(label)}</button>`;
  function welcome(){
    top.textContent='새 게임';app.innerHTML=`<section class="welcome"><div class="eyebrow">마을에 숨어 있는 두 사람</div><h2>말을 듣고, 한 표를 고르세요.</h2><p class="intro">7명 중 2명은 마피아입니다.<br>낮에는 대화와 투표, 밤에는 각자의 행동이 이어집니다.</p><p>시민 편은 마피아를 모두 찾으면 이깁니다.<br>마피아는 살아 있는 시민 편과 같은 수가 되면 이깁니다.</p><div class="role"><strong>상대방 안내</strong><br>여섯 명은 정해진 규칙으로 움직이는 컴퓨터입니다. 실제 AI 모델이나 다른 사람은 아닙니다.</div><p><label for="wanted">내 직업</label><br><select id="wanted"><option value="random">무작위</option><option value="citizen">시민</option><option value="detective">경찰</option><option value="doctor">의사</option><option value="mafia">마피아</option></select></p>${btn('게임 시작','start','primary')}<p class="help">기권할 수 있습니다. 대화에서 나온 말은 사실이 아닐 수도 있습니다.</p></section>`;
  }
  function options(all=false){return (all?state.players:E.alive(state)).filter(p=>p.id!==0).map(p=>`<option value="${p.id}">${esc(p.name)}${p.alive?'':' (탈락)'}</option>`).join('');}
  function targetSelect(all=false){return `<label for="target">대상 선택</label> <select id="target">${options(all)}</select>`;}
  function controls(){
    const s=state,me=s.players[0];let out='';
    if(s.phase==='talk'){
      if(!s.spoke){
        out=`<h3>${me.alive?'무슨 말을 할까요?':'대화를 지켜보세요'}</h3>`;
        if(me.alive){out+=`<p>한 명에게 묻거나 의심을 말할 수 있습니다. 말하지 않고 들을 수도 있습니다.</p>${targetSelect(true)}<div class="buttons" style="margin-top:10px">${btn('확인한 게 있는지 묻기','ask')}${btn('의심한다고 말하기','accuse')}${me.role==='detective'&&me.private.length?btn('내 조사 결과 말하기','result'):''}${me.role==='citizen'&&me.private.length?btn('그 집의 목격 말하기','witness'):''}${me.role==='mafia'?btn('경찰인 척 마피아라고 주장','claim-mafia')+btn('경찰인 척 시민 편이라고 주장','claim-town'):''}${btn('더 듣기','wait')}</div>`;}
        else out+=`<p>당신이 탈락해도 게임은 계속됩니다.</p>${btn('대화 보기','wait','primary')}`;
      }else out=`<h3>투표할까요?</h3><p>누구를 재판할지 고릅니다. 근거가 부족하면 기권할 수 있습니다.</p>${btn('고발 투표 시작','nominate','primary')}`;
    }else if(s.phase==='nomination'||s.phase==='verdict'){
      const verdict=s.phase==='verdict';
      out=`<h3>${verdict?esc(E.person(s,s.nominee).name)+'의 재판':'누구를 재판할까요?'}</h3><p>${verdict?'유죄가 투표할 수 있는 사람의 과반이면 처형합니다.':'한 사람이 살아 있는 사람의 과반을 받아야 재판이 열립니다.'}</p>`;
      if(s.queue[0]===0){
        if(verdict)out+=`<div class="buttons">${btn('유죄 · '+s.votes.filter(x=>x.choice==='guilty').length+'표','guilty')}${btn('무죄 · '+s.votes.filter(x=>x.choice==='innocent').length+'표','innocent')}${btn('기권 · '+s.votes.filter(x=>x.choice==='abstain').length+'표','abstain')}</div>`;
        else out+=`${targetSelect()}<div class="buttons" style="margin-top:10px">${btn('선택한 사람에게 투표','vote','primary')}${btn('기권','abstain')}</div>`;
      }else out+=btn(`${E.person(s,s.queue[0])?.name||'다음 사람'}의 표 보기`,'nextVote','primary');
    }else if(s.phase==='night'){
      out='<h3>밤에 할 일</h3>';
      if(me.alive){
        const word={mafia:'공격',detective:'조사',doctor:'보호',citizen:'지켜보기'}[me.role];
        out+=`<p>${word}할 사람을 고르세요. 이번 밤을 건너뛸 수도 있습니다.</p>${targetSelect()}<div class="buttons" style="margin-top:10px">${btn(word+'하기','night','primary')}${btn('건너뛰기','skipNight')}</div>`;
      }else out+=`<p>${me.alive?'당신은 밤에 할 일이 없습니다.':'당신은 관전 중입니다.'}</p>${btn('아침 보기','skipNight','primary')}`;
    }else{
      out=`<h3>${esc(s.winner)} 승리</h3><p>모든 직업과 밤 행동을 아래에서 확인할 수 있습니다.</p>${btn('새 게임','restart','primary')} <details><summary>전체 직업과 밤 행동 보기</summary><p>${s.players.map(p=>`${esc(p.name)}: ${E.roleName[p.role]}`).join(' · ')}</p><div class="round-history">${s.history.filter(h=>h.phase==='밤').map(h=>`<p>${h.day}일 밤 — 마피아 공격: ${esc(h.kill===null?'없음':E.person(s,h.kill).name)} / 의사 보호: ${esc(h.heal===null?'없음':E.person(s,h.heal).name)} / 경찰 조사: ${esc(h.check===null?'없음':E.person(s,h.check).name)}</p>`).join('')}</div></details>`;
    }
    return out+(error?`<p role="alert" style="color:#ffb4a9">${esc(error)}</p>`:'');
  }
  function board(){
    const s=state;if(!['nomination','verdict'].includes(s.phase))return `<p class="muted">투표가 시작되면 여기에 표가 차례로 표시됩니다.</p>`;
    if(s.phase==='verdict'){
      return `<div class="vote-list">${[['guilty','유죄'],['innocent','무죄'],['abstain','기권']].map(([v,k])=>`<div class="vote-line"><span>${k}</span><strong>${s.votes.filter(x=>x.choice===v).length}표</strong></div>`).join('')}</div>`;
    }
    const vals=E.alive(s).map(p=>({name:p.name,id:p.id})).concat([{name:'기권',id:null}]);
    return `<div class="vote-list">${vals.map(p=>`<div class="vote-line"><span>${esc(p.name)}</span><strong>${s.votes.filter(x=>x.choice===p.id).length}표</strong></div>`).join('')}</div>`;
  }
  function render(){
    if(!state)return welcome();
    const s=state,me=s.players[0],mate=me.role==='mafia'?s.players.find(p=>p.id!==0&&p.role==='mafia'):null;
    top.textContent=`${s.day}일째 · ${title[s.phase]}`;
    app.innerHTML=`<div class="grid"><aside class="panel panel-inner"><h2>내 직업</h2><div class="role"><strong>${E.roleName[me.role]}</strong><br><span class="small">${roleInfo[me.role]}</span>${mate?`<br><span class="small">동료: ${esc(mate.name)}</span>`:''}</div><h2>참가자</h2><div class="people">${s.players.map(p=>`<div class="person ${p.alive?'':'dead'}"><span>${esc(p.name)}${p.id===0?' (나)':''}</span><span class="tag">${p.alive?'생존':'탈락'}</span></div>`).join('')}</div><details class="help"><summary>게임 방법</summary><p>낮에 대화하고 고발합니다. 과반이 고른 한 사람은 재판받습니다. 재판에서 유죄가 과반이면 처형됩니다.</p><p>밤에 경찰·의사·마피아는 대상의 집을 방문합니다. 시민은 한 집을 멀리서 지켜보고 방문한 사람을 확인합니다. 방문했다는 사실만으로 마피아인지 알 수는 없습니다.</p><p>죽은 사람의 직업은 공개됩니다.</p></details></aside><section class="panel"><div class="story-head"><h2>${s.day}일째 · ${title[s.phase]}</h2><span class="muted small">대화는 플레이어의 주장입니다. 시스템이 알려준 사실과 구분하세요.</span></div><div class="log" id="log" aria-live="polite">${s.log.map(x=>`<div class="entry ${esc(x.type)}">${x.who?`<strong>${esc(x.who)}</strong>`:''}${esc(x.text)}</div>`).join('')}</div><div class="controls">${controls()}</div></section><aside class="panel panel-inner side"><h2>투표 현황</h2>${board()}<p class="help">표는 한 명씩 공개됩니다. 기권도 선택할 수 있습니다.</p><h3>내가 확인한 것</h3>${me.private.length?me.private.map(x=>`<div class="result small">${x.day}일 밤 · ${esc(E.person(s,x.target).name)}${x.kind==='investigation'?' 조사: '+(x.mafia?'마피아':'시민 편'):'의 집 방문: '+(x.visitors.length?x.visitors.map(id=>esc(E.person(s,id).name)).join(', '):'없음')}</div>`).join(''):'<p class="muted small">아직 없습니다.</p>'}</aside></div>`;
    const log=document.getElementById('log');log.scrollTop=log.scrollHeight;
  }
  app.addEventListener('click',e=>{
    const button=e.target.closest('button[data-act]');if(!button)return;
    const a=button.dataset.act,sel=document.getElementById('target');const target=sel?Number(sel.value):null;error='';
    try{
      if(a==='start')state=E.create(document.getElementById('wanted').value);
      else if(a==='restart')state=null;
      else if(['ask','accuse','result','witness','claim-mafia','claim-town','wait'].includes(a))E.say(state,a,target);
      else if(a==='nominate')E.nominate(state);
      else if(a==='nextVote')E.botVote(state);
      else if(a==='vote')E.vote(state,target);
      else if(a==='abstain')E.vote(state,state.phase==='verdict'?'abstain':null);
      else if(a==='guilty'||a==='innocent')E.vote(state,a);
      else if(a==='night')E.night(state,target);
      else if(a==='skipNight')E.night(state,null);
    }catch(err){error=err.message;}
    render();
  });
  welcome();
})();
