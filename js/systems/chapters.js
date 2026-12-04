// Chương (V2, data/chapters.js). V1 là Chương 1: trả xong nợ thì tháng sau vào Chương 2.
// Mỗi chương mở thêm tính năng (DTC.Chapters.has('hopDong')...), có mục tiêu và thưởng cuối chương.
// Vào chương mới: lưu một bản "đầu chương" (thua thì chơi lại từ đầu chương, xem core/save.js).
// state.chapter = { n, startM (tháng bắt đầu chương), intro (Cô Ba đã gọi giới thiệu chưa), pending (chương sắp vào),
//                   done: { n: { ok, goals: [{ id, ok }] } } }
// Sự kiện: chapter:start { chapter } · chapter:end { chapter, ok, goals, reward }
(function () {
  const D = () => DTC.data.chapters;

  // Mục tiêu chương: () → { ok, text }
  const GOALS = {
    tang2: () => {
      const s = DTC.state, ok = !!s.built.tang2;
      return { ok, text: ok ? 'tầng 2 xong' : s.construction ? 'đang xây tầng 2' : 'chưa xây tầng 2' };
    },
    full: () => {
      const total = DTC.data.house.rooms.length, n = DTC.state.rooms.filter(r => r.tenant).length + DTC.Kiosk.fillCount;   // ki-ốt có tiệm tính như phòng có người
      return { ok: n >= total, text: n + '/' + total + ' phòng có người' };
    },
    rep: g => ({ ok: DTC.state.rep >= g.at, text: DTC.state.rep.toFixed(1).replace('.', ',') + '/' + String(g.at).replace('.', ',') + ' sao' }),
  };

  DTC.module('Chapters', {
    newGame(s) { s.chapter = { n: 1, startM: 0, intro: true, pending: null, done: {} }; },

    init() {
      // Trả xong nợ Chương 1 (Endings): tháng sau vào Chương 2
      DTC.on('game:ending', () => { const c = DTC.state.chapter; if (c.n === 1 && !c.pending) c.pending = 2; });
      DTC.on('month:start', () => this.monthStart());
    },

    // Bản lưu cũ vừa nâng lên Chương 2 (chưa có bản đầu chương): chụp luôn
    afterLoad(s) {
      if (s.chapter.n >= 2 && DTC.Save.checkpointChapter() < s.chapter.n) setTimeout(() => DTC.Save.checkpoint(), 0);
    },

    get n() { return DTC.state.chapter.n; },
    get data() { return D().find(c => c.n === this.n); },
    // Tính năng đã mở (cộng dồn các chương đã qua)
    has(feature) {
      const s = DTC.state;
      if (feature === 'xayTang' && s.flags.xayTang) return true;
      return D().some(c => c.n <= s.chapter.n && c.unlocks.includes(feature));
    },
    get debtPerMonth() { return this.data.debtPerMonth; },
    // Còn mấy tháng hết chương (tính cả tháng này)
    get monthsLeft() { const c = DTC.state.chapter; return c.startM + this.data.months - DTC.state.time.m; },
    get finished() { return !!DTC.state.chapter.done[this.n]; },

    // Danh sách mục tiêu chương đang chơi: [{ id, title, ok, text }]
    goals() {
      return (this.data.goals || []).map(g => Object.assign({ id: g.id, title: g.text }, GOALS[g.id](g)));
    },

    begin(n) {
      const s = DTC.state, c = s.chapter;
      c.n = n; c.startM = s.time.m; c.intro = false; c.pending = null;
      DTC.emit('chapter:start', { chapter: this.data });
      setTimeout(() => DTC.Save.checkpoint(), 0);      // chờ mọi hệ thống xử lý xong đầu tháng rồi mới chụp bản đầu chương
    },

    monthStart() {
      const s = DTC.state, c = s.chapter;
      if (c.pending) { this.begin(c.pending); return; }
      const d = this.data;
      if (!d.goals || c.done[c.n] || s.time.m < c.startM + d.months) return;
      // Hết chương: chấm mục tiêu, thưởng
      const goals = this.goals(), ok = goals.every(g => g.ok);
      c.done[c.n] = { ok, goals: goals.map(g => ({ id: g.id, ok: g.ok })) };
      if (ok && d.reward) DTC.Economy.add(d.reward, 'Cô Ba thưởng hết Chương ' + c.n, 'khac');
      const next = D().find(x => x.n === c.n + 1);
      DTC.emit('chapter:end', { chapter: d, ok, goals, reward: ok ? d.reward : 0, next });
      if (next && !next.soon) this.begin(next.n);
    },

    // Thanh mục tiêu (situation-ui.js). null khi không có gì để hiện
    bar() {
      const d = this.data;
      if (!d.goals) return null;
      const done = DTC.state.chapter.done[d.n];
      if (done) return { title: 'Chương ' + d.n + ' · ' + d.name, text: done.ok ? 'đạt hết mục tiêu' : 'đã xong, chơi tiếp tự do', ok: done.ok, done: true };
      const goals = this.goals();
      return {
        title: 'Chương ' + d.n + ' · ' + d.name,
        text: goals.map(g => (g.ok ? '✓ ' : '') + g.text).join(' · ') + ' · còn ' + this.monthsLeft + ' tháng',
        ok: goals.every(g => g.ok), goals,
      };
    },

    // Dùng thử: nhảy thẳng vào chương n (debug.js ?chuong=2)
    jump(n) {
      const s = DTC.state;
      if (s.chapter.n >= n) return;
      if (!s.ending) { s.ending = 'som'; s.debt = 0; s.debtPeak = 0; }
      this.begin(n);
    },
  });
})();
