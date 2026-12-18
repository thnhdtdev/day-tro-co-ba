// Luật riêng từng khu (Chương 4 Bước 4A, KICH-BAN-CHUONG-4.md mục "Bốn nơi"). Số liệu: data/props.js list[id].rules.
//   Đọc theo dãy đang tính (Props.cur: dãy mình đứng, hoặc dãy đang chạy ngầm trong Props.run), hẻm 47 / Trọ Xanh không có rules → ×1.
//   - Mùa (seasons, theo tháng lịch): người xem đông / thưa (viewMul: viewing.js trickle + batch, away.js cho thuê ngầm),
//     giá chịu cao hơn (priceMul: Viewing.maxPrice), mùa thi ở cạnh người ồn thì buồn (parts).
//   - Làng Đại Học: nhập học tháng 8–9 người xem ×3 giá +10% · mùa thi tháng 12, 6 · hè tháng 6–7 vắng.
//   - Khu Công Nghiệp: hay xin khất (askBonus: Rent.askChance), ngày 10 lương về thì người đang nợ trả đủ (payday) · Tết vắng, sau Tết đông.
//   - Phố Trung Tâm: sao lên xuống mạnh gấp 1,5 (swing: Reputation.recalc) · thiếu máy lạnh / nước nóng / wifi thì −2 (parts) ·
//     sửa đồ ×1,3 (fixMul: Upkeep.breakCost / repairPrice).
//   Đầu tháng mùa mới bắt đầu ở dãy mình có thì báo (area:season).
// Sự kiện: area:season { id, season } · area:payday { id, n, amount }
(function () {
  const U = DTC.util;
  const R = (id) => {
    const P = DTC.Props, x = P && P.ready ? P.info(id || P.cur) : null;
    return (x && x.rules) || {};
  };
  const mul = (list, k) => list.reduce((a, s) => a * (s[k] != null ? s[k] : 1), 1);

  DTC.module('Areas', {
    init() {
      DTC.on('month:start', () => this.monthStart());
      DTC.on('day:start', () => this.day());
    },
    rules: R,
    // Mùa đang có ở dãy id (mặc định dãy đang tính)
    seasons(id) {
      const L = R(id).seasons;
      if (!L || !DTC.state) return [];
      const mo = DTC.Clock.month;
      return L.filter(s => s.months.includes(mo));
    },
    viewMul(id) { return mul(this.seasons(id), 'viewers'); },
    priceMul() { return mul(this.seasons(), 'price'); },
    get askBonus() { return R().ask || 0; },
    get fixMul() { return R().fixMul || 1; },
    // Sao: lệch khỏi pivot nhân swing (Phố Trung Tâm: review khó)
    swing(v) { const r = R(); return r.repSwing ? r.repPivot + (v - r.repPivot) * r.repSwing : v; },

    // Người ồn (mùa thi): theo kiểu người hoặc nét riêng
    noisy(t) {
      const n = R().noisy;
      return !!n && (n.types.includes(t.type) || t.traits.some(x => n.traits.includes(x)));
    },
    // Hài lòng mỗi tháng (happiness.js parts)
    parts(t) {
      const out = [], r = R();
      const thi = this.seasons().find(s => s.quiet);
      if (thi && !this.noisy(t) && DTC.Tenants.list().some(o => o.id !== t.id && this.noisy(o) && DTC.Neighbors.adjacent(t.room, o.room)))
        out.push({ v: thi.quiet, why: thi.name.toLowerCase() + ', hàng xóm ồn' });
      if (r.needs) {
        const miss = r.needs.filter(n => (n.shared ? DTC.Upkeep.sharedLevel(n.shared) : DTC.Upkeep.level(t.room, n.line)) < n.lv).map(n => n.why);
        if (miss.length) out.push({ v: -r.needGrief, why: 'phố sang mà thiếu ' + miss.join(', ') });
      }
      return out;
    },

    // Đầu tháng: mùa mới bắt đầu ở dãy nào mình có thì báo
    monthStart() {
      if (!DTC.Props.ready) return;
      const mo = DTC.Clock.month, prev = mo === 1 ? 12 : mo - 1;
      for (const id of DTC.Props.owned) {
        const L = R(id).seasons || [];
        for (const s of L) if (s.months.includes(mo) && !s.months.includes(prev)) DTC.emit('area:season', { id, season: s });
      }
    },
    // Ngày lương (Khu Công Nghiệp ngày 10): người đang nợ trả đủ
    day() {
      if (!DTC.Props.ready) return;
      const d = DTC.state.time.day;
      for (const id of DTC.Props.owned) {
        const pd = R(id).payday;
        if (!pd || pd.day !== d) continue;
        let n = 0, amount = 0;
        DTC.Props.run(id, () => {
          for (const t of DTC.Tenants.list()) {
            if (!(t.owedAmount > 0) || !U.chance(pd.chance)) continue;
            DTC.Economy.add(t.owedAmount, 'Tiền phòng khất ' + t.room + ' (lương về, ' + DTC.Props.short(id) + ')', 'phong');
            amount += t.owedAmount; n++;
            t.owedAmount = 0; t.owedMonths = 0;
            t.happy = U.clamp(t.happy + 2, 0, 100);
          }
        });
        if (n) DTC.emit('area:payday', { id, n, amount });
      }
    },
    // Một dòng cho Bản đồ / thẻ: các mùa đang có
    seasonText(id) { return this.seasons(id).map(s => s.name + ': ' + s.note).join(' · '); },
  });
})();
