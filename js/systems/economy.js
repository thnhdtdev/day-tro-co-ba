// Tiền và nợ. MỌI thay đổi tiền phải đi qua DTC.Economy.add() để sổ thu chi tháng
// (dùng cho bảng tổng kết) luôn đúng, và để giao diện nhận sự kiện 'money:change'.
// state: money, debt, ledger (thu chi tháng này), history (tổng thu chi các tháng trước, kèm by: thu chi theo nguồn), negMonths,
//        debtPeak (khoản nợ lớn nhất của đợt vay đang trả, để vẽ thanh nợ; trả hết thì về 0)
(function () {
  const C = DTC.CONFIG.money;

  DTC.module('Economy', {
    newGame(s) {
      s.money = C.start;
      s.debt = C.debt;
      s.ledger = [];
      s.history = [];
      s.negMonths = 0;
      s.debtPeak = C.debt;
    },

    init() {
      // Sang tháng mới: gói sổ tháng cũ lại
      DTC.on('month:start', () => {
        const s = DTC.state;
        const inc = s.ledger.filter(e => e.amount > 0).reduce((a, e) => a + e.amount, 0);
        const out = s.ledger.filter(e => e.amount < 0).reduce((a, e) => a + e.amount, 0);
        s.history.push({ m: s.time.m - 1, income: inc, spend: out, by: this.breakdown(s.ledger), nha: this.subBreakdown(s.ledger) });   // by: tab Thu chi (manage.js)
        s.ledger = [];
      });
      DTC.on('debt:change', () => {
        const s = DTC.state;
        if (s.debt <= 0) s.debtPeak = 0;
        else if (s.debt > s.debtPeak) s.debtPeak = s.debt;
      });
    },

    // amount > 0 là thu, < 0 là chi. reason: chữ ngắn hiện trong sổ ("Tiền phòng P2", "Sửa trần P3")
    // cat: nhóm để tổng kết — phong (tiền phòng), coc (tiền cọc), sua (sửa chữa), nangcap, matbang (tiền ki-ốt), chothue (biển quảng cáo, xe bánh mì, ăng-ten), hui (góp / hốt hụi), tiem (tiệm tạp hoá: bán − nhập), nha (nhà mình: sắm đồ, điện nước), no (trả ngân hàng), khac
    // merge: gộp vào dòng sổ ngay trước nếu cùng ngày, cùng lý do (bán tạp hoá từng khách: sổ khỏi dài)
    //   cat có nhóm nhỏ: 'nha.xe' → cat 'nha', sub 'xe' (Bước 8A: tab Thu chi tách tiền Nhà mình, xem NHA_SUB ở manage.js)
    add(amount, reason, cat = 'khac', merge = false) {
      const s = DTC.state, last = s.ledger[s.ledger.length - 1];
      let sub = null;
      if (cat.includes('.')) [cat, sub] = cat.split('.');
      s.money += amount;
      if (merge && last && last.day === s.time.day && last.reason === reason && last.cat === cat && last.sub == sub) last.amount += amount;
      else s.ledger.push(sub ? { day: s.time.day, amount, reason, cat, sub } : { day: s.time.day, amount, reason, cat });
      DTC.emit('money:change', { amount, reason, money: s.money });
    },

    // Nguồn của một dòng sổ: theo cat, riêng tiền Cô Ba thưởng / gửi tách khỏi 'khac'
    source(e) { return e.cat === 'khac' && /^(Cô Ba|Thưởng)/.test(e.reason) ? 'coba' : e.cat || 'khac'; },
    // Thu chi theo nguồn: { nguồn: [thu, chi] } (chi là số âm)
    breakdown(list) {
      const by = {};
      for (const e of list) {
        const k = this.source(e), x = by[k] || (by[k] = [0, 0]);
        x[e.amount >= 0 ? 0 : 1] += e.amount;
      }
      return by;
    },

    // Thu chi theo nhóm nhỏ của một nguồn (mặc định Nhà mình): { sub: [thu, chi] } (dòng không ghi nhóm: 'khac')
    subBreakdown(list, cat = 'nha') {
      const by = {};
      for (const e of list) {
        if (e.cat !== cat) continue;
        const x = by[e.sub || 'khac'] || (by[e.sub || 'khac'] = [0, 0]);
        x[e.amount >= 0 ? 0 : 1] += e.amount;
      }
      return by;
    },

    canAfford(amount) { return DTC.state.money >= amount; },

    // Trả nợ ngân hàng (bắt buộc hoặc trả thêm)
    payDebt(amount) {
      const s = DTC.state;
      const pay = Math.min(amount, s.debt);
      if (pay <= 0) return 0;
      this.add(-pay, 'Trả nợ ngân hàng', 'no');
      s.debt -= pay;
      DTC.emit('debt:change', { paid: pay, debt: s.debt });
      return pay;
    },
  });
})();
