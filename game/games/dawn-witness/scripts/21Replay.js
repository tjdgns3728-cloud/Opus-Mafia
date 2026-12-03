// 관전한 판의 저장 장면. 각 참가자가 당시 받은 화면만 골라 다시 본다.
(() => {
  const E = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  class DawnReplay {
    constructor(ui) { this.ui=ui; this.index=0; this.selected='__all'; this.timer=null; this.playing=false; }
    async json(url) { const r=await fetch(url); if(!r.ok)throw Error('저장된 판을 열 수 없습니다.'); return r.json(); }
    stop() { clearTimeout(this.timer); this.playing=false; }
    async openList() {
      this.stop(); this.ui.mode='replay';
      try {
        const items=await this.json('/replays');
        this.ui.root.innerHTML=`<section class="home replay-home"><h1>지난 판 다시보기</h1><p>끝난 관전 판을 고르세요.</p><div id="replay-list">${items.length?items.map(x=>`<p><button data-replay="${E(x.id)}">${E(x.room)} · ${E(new Date(x.ended).toLocaleString('ko-KR'))} · ${E(x.count)}장면</button></p>`).join(''):'<p class="muted">아직 저장된 관전 판이 없습니다.</p>'}</div><button id="replay-home">처음 화면으로</button></section>`;
        this.ui.root.querySelector('#replay-home').onclick=()=>this.ui.home();
        this.ui.root.querySelectorAll('[data-replay]').forEach(b=>b.onclick=()=>{this.match=items.find(x=>x.id===b.dataset.replay);this.selected='__all';this.jump(0);});
      } catch(e) { this.ui.root.innerHTML=`<section class="home"><p>${E(e.message)}</p><button id="replay-home">처음 화면으로</button></section>`;this.ui.root.querySelector('#replay-home').onclick=()=>this.ui.home(); }
    }
    async jump(i) {
      if(!this.match || i<0 || i>=this.match.count)return;
      try {
        const frame=await this.json(`/replays/${encodeURIComponent(this.match.id)}/${i}`);
        this.index=i;this.frame=frame;
        if(i===this.match.count-1)this.stop();
        this.render();
        if(this.playing)this.timer=setTimeout(()=>this.jump(this.index+1),1800);
      } catch(e) { this.stop();alert(e.message); }
    }
    render() {
      const board=this.frame.view, all=board.views.__all;
      const view=this.selected==='__all'?all:board.views[this.selected];
      if(!view){this.selected='__all';return this.render();}
      const isAll=this.selected==='__all', people=view.players || [];
      const lines=(view.log || []).map(l=>`<div class="l ${E(l.kind)}">${l.place?`<i>${E(l.place)}</i> `:''}${l.name?`<b>${E(l.name)}</b> `:''}${E(l.text)}</div>`).join('');
      const me=!isAll && view.me ? `<p><b>내 직업: ${E(view.me.role)}</b><br>${E(view.me.roleDesc)}</p>` : '<p>전체 상황을 보고 있습니다.</p>';
      const roles=people.map(p=>`<div class="p${p.alive?'':' dead'}"><b>${E(p.no)} ${E(p.name)}</b>${p.role?` <span class="tag">${E(p.role)}</span>`:''}${p.alive?'':' · 탈락'}</div>`).join('');
      const night=isAll&&view.night?.length?`<h3>밤에 고른 행동</h3>${view.night.map(n=>`<div>${E(n.role)}: ${E(n.text)}</div>`).join('')}`:'';
      this.ui.root.innerHTML=`<section class="game watch replay-game"><header><b>지난 판 다시보기</b><span>${E(this.index+1)} / ${E(this.match.count)}장면</span><button id="rp-list">목록</button><button id="rp-prev">이전 장면</button><button id="rp-play">${this.playing?'일시 정지':'재생'}</button><button id="rp-next">다음 장면</button></header><div class="cols"><aside class="players"><h3>시점 선택</h3><button data-seat="__all" class="${isAll?'gold':''}">전체 보기</button>${board.order.map(p=>`<p><button data-seat="${E(p.id)}" class="${this.selected===p.id?'gold':''}">${E(p.name)}</button></p>`).join('')}</aside><div class="center"><div class="banner"><b>${E(view.stageName)}</b> · ${isAll?'전체 보기':E(view.me?.name)+'의 시점'}</div><div class="log" id="rp-log">${lines || '<p class="muted">이 장면의 대화가 없습니다.</p>'}</div></div><aside class="side"><h3>참가자</h3>${roles}${me}<h3>기록판</h3><div class="card">${(view.board||[]).map(x=>`<div>${E(x)}</div>`).join('')}</div>${night}</aside></div></section>`;
      const q=x=>this.ui.root.querySelector(x);
      q('#rp-list').onclick=()=>this.openList();
      q('#rp-prev').onclick=()=>{this.stop();this.jump(this.index-1);};
      q('#rp-next').onclick=()=>{this.stop();this.jump(this.index+1);};
      q('#rp-play').onclick=()=>{if(this.playing){this.stop();this.render();}else{this.playing=true;if(this.index>=this.match.count-1)this.index=-1;this.jump(this.index+1);}};
      this.ui.root.querySelectorAll('[data-seat]').forEach(b=>b.onclick=()=>{this.stop();this.selected=b.dataset.seat;this.render();});
      const log=q('#rp-log');log.scrollTop=log.scrollHeight;
    }
  }
  globalThis.DawnReplay=DawnReplay;
})();
