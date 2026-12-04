// Điện nước theo đồng hồ (V2, mở ở Chương 2). Mỗi phòng một đồng hồ:
//   số điện = theo kiểu người (power) + đồ trong phòng (quạt, máy lạnh, bình nóng) × mùa nóng × nét riêng (hay quên tắt điện)
//   nước tính theo đầu người (cặp đôi 2, gia đình 3)
// Cuối tháng gõ cửa: người thuê trả tiền phòng + điện nước (rent.js). Chủ trọ trả công ty theo giá gốc (Rent.toSummary gọi monthEnd).
// Chủ trọ chọn thu "giá nhà nước" (bằng giá gốc) hay "giá cao" (dư tiền, nhưng người thuê than).
// state.utility = { rate: 'nhaNuoc' | 'cao' }
(function () {
  const U = DTC.util, C = DTC.CONFIG.utility;
  const roundK = n => Math.round(n / 1000) * 1000;

  DTC.module('Utility', {
    newGame(s) { s.utility = { rate: 'nhaNuoc' }; },

    get on() { return DTC.Chapters.has('dienNuoc'); },
    get rate() { return DTC.state.utility.rate; },
    setRate(rate) {
      if (!C.rates[rate] || rate === this.rate) return;
      DTC.state.utility.rate = rate;
      DTC.emit('utility:rate', { rate });
    },

    // Số điện tháng này của người t. rnd: có thì cộng trừ ngẫu nhiên ±10% (lúc gõ cửa thật), không thì ước tính
    kwh(t, rnd) {
      const type = DTC.Tenants.typeOf(t), r = DTC.House.get(t.room);
      const hot = DTC.Clock.monthData.season === 'nong' ? C.hotSeason : 1;
      const ac = r.levels['lam-mat'] || 0, heat = r.levels['nuoc-nong'] || 0;
      let k = type.power || 80;
      if (ac === 1) k += C.fanKwh * hot;
      else if (ac === 2) k += C.acKwh * hot;
      else if (ac >= 3) k += C.inverterKwh * hot;
      if (heat === 1 || heat === 2) k += C.heaterKwh;          // cấp 3 là năng lượng mặt trời: không tốn điện
      for (const tr of DTC.Tenants.traitsOf(t, true)) k *= tr.power || 1;
      if (rnd) k *= 0.9 + rnd() * 0.2;
      return Math.round(k);
    },

    // Hoá đơn tháng: { kwh, people, amount (người thuê trả), cost (chủ trọ trả công ty) }
    bill(t, rnd) {
      const kwh = this.kwh(t, rnd), people = t.people || DTC.Tenants.typeOf(t).people || 1, rate = this.rate;
      return {
        kwh, people,
        amount: roundK(kwh * C.rates[rate] + people * C.water[rate]),
        cost: roundK(kwh * C.cost + people * C.waterCost),
      };
    },

    // Phần hài lòng: thu giá cao thì than; hoá đơn cao quá cũng than
    parts(t) {
      if (!this.on) return [];
      const out = [];
      if (this.rate === 'cao') out.push({ v: -C.caoGrief, why: 'điện nước giá chát' });
      if (this.bill(t).amount > C.highBill) out.push({ v: -1, why: 'hoá đơn điện cao' });
      return out;
    },

    // Ước tính cả dãy tháng này: { got (thu), cost (trả) }
    estimate() {
      let got = 0, cost = 0;
      for (const t of DTC.Tenants.list()) { const b = this.bill(t); got += b.amount; cost += b.cost; }
      return { got, cost };
    },

    // Cuối tháng: trả công ty điện nước cho mọi phòng có người (kể cả ai khất, ai trả trước)
    monthEnd(me) {
      if (!this.on) return null;
      let cost = 0, got = 0, kwh = 0;
      for (const r of Object.values(me.results)) {
        if (!r.bill) continue;
        cost += r.bill.cost; kwh += r.bill.kwh;
        if (r.status === 'tra' || r.status === 'doi') got += r.bill.amount;
      }
      if (cost > 0) DTC.Economy.add(-cost, 'Trả tiền điện nước (' + kwh + ' số)', 'diennuoc');
      return { cost, got, kwh, rate: this.rate };
    },

    rnd() { return U.random(); },
  });
})();
