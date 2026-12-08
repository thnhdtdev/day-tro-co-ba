// Nhiệm vụ Cô Ba giao theo giai đoạn (data/months.js: quest). Làm xong được Cô Ba gửi thưởng.
// Một số nhiệm vụ xét ngay khi đạt (đủ phòng, lắp wifi...), một số chỉ xét cuối tháng (qua mùa mưa, sau Tết).
// Xong thì chờ người chơi bấm Nhận ở khung Cô Ba giao (claim), không tự cộng tiền.
// state.quests = { done: { id: tháng xong }, ready: { id, title } | null (xong, chưa bấm nhận; sang giai đoạn khác vẫn giữ) }
(function () {
  const REWARD = 500000;

  // Mỗi nhiệm vụ: progress() → { ok, text }; endOnly: chỉ chấm cuối tháng (tháng m)
  const Q = {
    'full-4': () => { const n = DTC.state.rooms.filter(r => r.tenant).length; return { ok: n === 4, text: n + '/4 phòng có người' }; },
    wifi: () => ({ ok: DTC.Upkeep.sharedLevel('wifi') > 0, text: DTC.Upkeep.sharedLevel('wifi') ? 'đã có wifi' : 'chưa có wifi (Nâng cấp → Wifi)' }),
    'no-leave': () => {
      const left = DTC.state.book.filter(b => b.to >= 1 && b.to <= 2).length;
      return { ok: left === 0, text: left ? left + ' người đã dọn đi' : 'chưa ai dọn đi', endOnly: 2 };
    },
    'rep-3.5': () => ({ ok: DTC.state.rep >= 3.5, text: DTC.state.rep.toFixed(1).replace('.', ',') + '/3,5 sao' }),
    'back-3': () => { const n = DTC.Tenants.list().length; return { ok: n >= 3, text: n + ' người đang ở', endOnly: 6 }; },
    'ac-1': () => { const ok = DTC.state.rooms.some(r => (r.levels['lam-mat'] || 0) >= 2); return { ok, text: ok ? 'đã có phòng máy lạnh' : 'chưa phòng nào có máy lạnh' }; },
    'debt-0': () => ({ ok: DTC.state.debt <= 0, text: 'còn nợ ' + DTC.util.moneyShort(DTC.state.debt) }),
  };

  DTC.module('Quests', {
    newGame(s) { s.quests = { done: {}, ready: null }; },
    get reward() { return REWARD; },
    get ready() { return (DTC.state.quests && DTC.state.quests.ready) || null; },
    init() {
      DTC.on('day:start', () => this.check(false));
      for (const e of ['shared:upgrade', 'room:upgrade', 'viewer:accepted', 'rep:change']) DTC.on(e, () => this.check(false));
    },

    current() {
      const q = DTC.Clock.monthData.quest;
      if (!q || !Q[q.id] || DTC.state.ending) return null;
      const p = Q[q.id]();
      return { id: q.id, title: q.text, ok: p.ok, text: p.text, done: DTC.state.quests.done[q.id] != null };
    },

    // atMonthEnd: chấm cả nhiệm vụ chỉ xét cuối tháng
    check(atMonthEnd) {
      const q = this.current();
      if (!q || q.done || !q.ok) return null;
      const p = Q[q.id]();
      if (p.endOnly != null && !(atMonthEnd && DTC.state.time.m === p.endOnly)) return null;
      DTC.state.quests.done[q.id] = DTC.state.time.m;
      DTC.state.quests.ready = { id: q.id, title: q.title };
      DTC.emit('quest:ready', { quest: q, reward: REWARD });
      return q;
    },
    // Người chơi bấm Nhận
    claim() {
      const q = this.ready;
      if (!q) return 0;
      DTC.state.quests.ready = null;
      DTC.Economy.add(REWARD, 'Cô Ba thưởng: ' + q.title.toLowerCase(), 'khac');
      DTC.emit('quest:done', { quest: q, reward: REWARD });
      return REWARD;
    },
  });
})();
