(() => {
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const date = value => new Date(value).toLocaleString('ko-KR', {month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'});

  class WatchReplay {
    constructor(ui) {
      this.ui = ui;
      this.index = -1;
      this.request = 0;
      this.loading = true;
      this.items = [];
    }
    async json(url) {
      const response = await fetch(url);
      if (!response.ok) throw new Error('저장된 기록을 열 수 없습니다.');
      return response.json();
    }
    async open(id) {
      try {
        this.items = await this.json('/replays');
        this.match = this.items.find(item => item.id === id);
        if (id && !this.match) throw new Error('이 판의 기록을 찾을 수 없습니다.');
        if (this.match) {
          const query = new URLSearchParams(location.search);
          this.ui.watchId = query.get('seat');
          const scene = Number(query.get('frame'));
          return await this.jump(Number.isInteger(scene) && scene > 0 && scene <= this.match.count ? scene - 1 : 0);
        }
      } catch (error) { this.error = error.message; }
      this.loading = false;
      this.ui.render();
    }
    async jump(index) {
      if (!this.match || index < 0 || index >= this.match.count) return;
      const request = ++this.request;
      this.loading = true;
      this.error = '';
      try {
        const stored = this.match.frames?.[index] ?? index;
        const frame = await this.json('/replays/' + this.match.id + '/' + stored);
        if (request !== this.request) return;
        this.index = index;
        const ui = this.ui;
        ui.overlay = null;
        ui.actionPicker = null;
        ui.destination = null;
        ui.dismissEnd = false;
        ui.consentCollapsed = null;
        ui.selected = null;
        ui.now = ui.watchPick({room:this.match.room, round:this.match.round, status:frame.status,
          watching:true, phase:frame.phase, view:frame.view, result:frame.status === 'over' ? this.match.result : null});
        ui.now.me = ui.watchId;
        if (index === this.match.count - 1) this.stop();
      } catch (error) {
        if (request !== this.request) return;
        this.error = error.message;
        this.stop();
      }
      this.loading = false;
      this.ui.render();
      if (this.playing) this.schedule();
    }
    stop() {
      clearTimeout(this.timer);
      this.playing = false;
      if (this.loading) {
        // A frame already being fetched must not replace the one the viewer paused on.
        ++this.request;
        this.loading = false;
      }
    }
    schedule() {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.jump(this.index + 1), 2400);
    }
    toggle() {
      if (this.playing) this.stop();
      else {
        this.ui.destination = null;
        this.playing = true;
        if (this.index === this.match.count - 1) { this.jump(0); return; }
        this.schedule();
      }
      this.ui.render();
    }
    select(index) { this.stop(); this.jump(index); }
    table(item) {
      if (!item.table?.rows?.length) return '';
      const rows = item.table.rows.map(row => {
        const player = item.order.find(p => p.id === row.id);
        if (!player) return '';
        const link = '?replay=' + encodeURIComponent(item.id) + '&amp;seat=' + encodeURIComponent(row.id) + '&amp;frame=' + Number(row.scene || 1);
        return `<tr><th scope="row"><a href="${link}">${esc(player.name)}</a><small>${esc(row.role)}</small></th><td>${esc(row.action)}</td><td>${esc(row.speech)}</td><td>${esc(row.vote)}</td></tr>`;
      }).join('');
      return `<details class="replay-table"><summary>참가자별 행동표 보기 · 결과 포함</summary>
        <p>${esc(item.table.note)}</p><div><table><thead><tr><th>참가자</th><th>한 행동</th><th>실제 발언 발췌</th><th>재판 표결</th></tr></thead><tbody>${rows}</tbody></table></div></details>`;
    }
    list() {
      const entries = this.items.map(item => {
        const names = item.order.map(p => esc(p.name)).join(' · ');
        return `<a class="replay-entry" href="?replay=${encodeURIComponent(item.id)}"><b>방 ${esc(item.room)}</b> · ${esc(date(item.ended))}<br>시점 ${item.order.length}명 · ${item.count}장면<small>${names}</small></a>${this.table(item)}`;
      }).join('');
      return `<div class="welcome"><section class="title-card replay-list"><h1>지난 판 다시보기</h1>
        ${this.error ? '<p role="alert">'+esc(this.error)+'</p>' : ''}
        ${this.loading ? '<p>기록 여는 중…</p>' : entries || (this.error ? '' : '<p>아직 끝난 관전 판이 없습니다.</p>')}
        <a class="replay-link" href="/play">게임 첫 화면</a></section></div>`;
    }
    header() {
      const view = this.ui.now.view;
      const chapters = this.match.chapters || [];
      const active = chapters.filter(c => c.index <= this.index).at(-1);
      const jump = chapters.length ? `<select id="replay-day" aria-label="날짜와 낮밤 고르기">${chapters.map(c => `<option value="${Number(c.index)}" ${c === active ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}</select>` : '';
      return `<header class="replay-bar"><b>${esc(this.match.room)} · ${esc(view.me.faceCover&&view.me.alias?'얼굴을 가린 사람 '+view.me.alias:view.me.name)} 시점</b>
        <nav aria-label="장면 재생"><button data-do="replay-prev" ${this.index <= 0 ? 'disabled' : ''}>이전 장면</button>
        <button data-do="replay-play">${this.playing ? '일시정지' : '재생'}</button>
        <button data-do="replay-next" ${this.index >= this.match.count-1 ? 'disabled' : ''}>다음 장면</button></nav>
        ${jump}<label>장면 <input id="replay-seek" aria-label="장면 고르기" type="range" min="1" max="${this.match.count}" value="${this.index+1}">
        <span>${this.index+1} / ${this.match.count}</span></label>
        <a href="?replays=1">지난 판 목록</a>${this.error ? '<span role="alert">'+esc(this.error)+'</span>' : ''}</header>`;
    }
  }
  globalThis.NoirWatchReplay = WatchReplay;
})();
