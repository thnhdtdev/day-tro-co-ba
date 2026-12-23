// Sân thượng tối Toà nhà Sao Mai (căn tin Phố TT, data/cantin.js roof). Cảnh: js/gfx/cantin-roof-scene.js (cùng place 'cantin', bật CantinRoofScene.on).
//   Căn tin lên hạng roof.rank thì chị Trâm giới thiệu ban quản lý (tình huống qv-san-thuong, mỗi tháng một lần khi mình ở Phố TT; "Để em tính" quá maxAsk lần
//   thì ban quản lý cho quán khác thuê). Thuê: cọc deposit (Tài sản, trả lại khi thôi thuê) + tiền sửa build, sửa days ngày; tiền thuê monthly trừ cuối tháng.
//   Mở open (tối), cuối tuần đông hơn. Bước A: chỉ bán khi mình đứng quầy bar trên sân thượng (rate); không thì khách lên gặp cửa đóng (day.shut).
//   Tiền: bán vào sổ nhóm 'quan' của dãy Phố TT (dòng "Sân thượng: …").
// state.cantin.roof = { on (đã thuê), until (ngày sửa xong) | null, built, since, asks, askedM, gone, day { n, guests, rev, cost, full, wait, shut, snack },
//                       total { n, rev, guests } }
// Thao tác tình huống: { cantin: 'roofThue' | 'roofCho' } (qv-san-thuong). Chữ: {roof:coc} {roof:sua} {roof:thue} {roof:ngay} {roof:tong}
// Sự kiện: roof:rent · roof:build { stage 'start' | 'done' } · roof:sale { price, item } · roof:lost { why } · roof:day { day } · roof:monthly { cost }
(function () {
  const U = DTC.util;
  const D = () => DTC.data.cantin.roof;
  const dayNo = () => DTC.state.time.m * DTC.CONFIG.time.daysPerMonth + DTC.state.time.day;
  const blankDay = () => ({ n: 0, guests: 0, rev: 0, cost: 0, full: 0, wait: 0, shut: 0, snack: 0 });
  const blank = () => ({ on: false, until: null, built: false, since: null, asks: 0, askedM: null, gone: false, day: blankDay(), total: { n: 0, rev: 0, guests: 0 } });
  const S = () => { const c = DTC.state.cantin; return c.roof || (c.roof = blank()); };
  const HPS = () => { const T = DTC.CONFIG.time; return (T.dayTo - T.dayFrom) / T.secPerDay; };

  DTC.module('CantinRoof', {
    newGame(s) { if (s.cantin) s.cantin.roof = blank(); },
    afterLoad(s) { if (s.cantin && !s.cantin.roof) s.cantin.roof = blank(); if (s.cantin && s.cantin.roof && !s.cantin.roof.day) s.cantin.roof.day = blankDay(); },
    init() {
      DTC.on('day:start', () => this.dayStart());
      DTC.on('month:end', () => this.monthEnd());
      for (const ev of ['prop:change', 'cantin:rank']) DTC.on(ev, () => this.offerCheck());
    },

    get data() { return D(); },
    get ready() { return !!(DTC.state && DTC.state.cantin); },
    get st() { return this.ready ? S() : blank(); },
    get rented() { return DTC.Cantin.own && this.st.on; },
    get built() { return this.rented && this.st.built; },
    get building() { return this.rented && !this.st.built && this.st.until != null; },
    get daysLeft() { return this.building ? Math.max(1, this.st.until - dayNo()) : 0; },
    // Mình đang đứng trên sân thượng
    get here() { return this.built && DTC.Cantin.inside && !!DTC.CantinRoofScene && DTC.CantinRoofScene.on; },
    get hours() { return D().open; },
    open(h = DTC.Clock.hour) { const o = this.hours; return this.built && h >= o[0] && h < o[1]; },
    weekend(d = DTC.state.time.day) { return D().weekendDays.includes(d % 7); },
    // Lượt khách mỗi giờ game (một nhóm một lượt); sao căn tin kéo theo một nửa
    rate(h = DTC.Clock.hour) {
      const Q = D(), f = Q.flow.find(x => h >= x[0] && h < x[1]);
      if (!f || !this.open(h)) return 0;
      const sm = 1 + (DTC.Cantin.starMul - 1) * 0.5;
      return f[2] * sm * (this.weekend() ? Q.weekend : 1);
    },
    // Khách ước mỗi tối nếu mình đứng quầy từ lúc mở tới lúc đóng (ngày thường)
    get perEvening() { const Q = D(), o = this.hours, wk = this.weekend() ? Q.weekend : 1; return Q.flow.reduce((a, f) => a + Math.max(0, Math.min(f[1], o[1]) - Math.max(f[0], o[0])) * this.rate((f[0] + f[1]) / 2), 0) / wk; },
    item(id) { return D().menu[id]; },
    // Khách kiểu kind chọn một ly
    pickDrink(kind, rnd = Math.random) {
      const M = D().menu, ids = Object.keys(M).filter(id => !M[id].snack && (M[id].like[kind] || 0) > 0);
      let r = rnd() * ids.reduce((a, id) => a + M[id].like[kind], 0);
      for (const id of ids) { r -= M[id].like[kind]; if (r <= 0) return id; }
      return ids[0];
    },
    get snackId() { const M = D().menu; return Object.keys(M).find(id => M[id].snack); },
    sell(id) {
      const p = S(), x = this.item(id), Q = D();
      DTC.Economy.add(x.price, Q.short + ': bán nước, đồ ăn vặt', 'quan', true, DTC.Cantin.data.prop);
      DTC.Economy.add(-x.cost, Q.short + ': vốn món', 'quan', true, DTC.Cantin.data.prop);
      p.day.n++; p.day.rev += x.price; p.day.cost += x.cost; p.total.n++; p.total.rev += x.price;
      if (x.snack) p.day.snack++;
      DTC.emit('roof:sale', { price: x.price, item: id });
      return x.price;
    },
    guest(n) { const p = S(); p.day.guests += n; p.total.guests += n; },
    note(k, n = 1) { const d = S().day; d[k] = (d[k] || 0) + n; if (k === 'full' || k === 'wait') DTC.emit('roof:lost', { why: k }); },
    update(dt) {
      if (!this.built) return;
      if (!this.here && this.open()) { const d = S().day; d.shut = (d.shut || 0) + this.rate() * HPS() * dt; }   // không ai đứng bar: khách lên gặp cửa đóng
    },

    // ----- Thuê, sửa -----
    offerReady() {
      if (!DTC.state || !DTC.Cantin.own) return false;
      const p = S();
      return !p.on && !p.gone && DTC.Cantin.rank >= D().rank;
    },
    offerCheck() {
      if (!this.offerReady()) return;
      const p = S(), s = DTC.state;
      if (DTC.Props.cur !== DTC.Cantin.data.prop || p.askedM === s.time.m || DTC.Situations.waiting('qv-san-thuong')) return;
      p.askedM = s.time.m;
      DTC.Situations.schedule('qv-san-thuong', null, null, s.time.day + s.time.t + 0.05);
    },
    get startCost() { return D().deposit + D().build; },
    rent() {
      const p = S(), Q = D(), prop = DTC.Cantin.data.prop;
      if (p.on || DTC.state.money < this.startCost) return false;
      DTC.Economy.add(-Q.deposit, 'Cọc thuê sân thượng Toà nhà Sao Mai', 'quan', false, prop);
      DTC.Economy.add(-Q.build, Q.short + ': sửa sân thượng (sơn sàn, lan can kính, quầy bar, điện)', 'quan', false, prop);
      Object.assign(p, { on: true, since: DTC.state.time.m, until: dayNo() + Q.days, built: false });
      DTC.emit('roof:rent', {});
      DTC.emit('roof:build', { stage: 'start', days: Q.days });
      return true;
    },
    sitEffect(e, ctx) {
      if (e.cantin !== 'roofThue' && e.cantin !== 'roofCho') return false;
      const p = S(), Q = D();
      if (e.cantin === 'roofThue') {
        if (!this.rent()) { p.asks++; if (ctx) ctx.result = 'Chị Trâm cười: “Chưa đủ tiền hả em? Để chị nói ban quản lý giữ thêm một tháng.” (Cần ' + U.moneyShort(this.startCost) + ': cọc + tiền sửa.)'; }
      } else {
        p.asks++;
        if (p.asks >= Q.maxAsk) { p.gone = true; if (ctx) ctx.result = 'Chị Trâm thở dài: “Ban quản lý cho một quán bar thuê sân thượng rồi em. Tiếc ghê.”'; }
      }
      return true;
    },
    text(f) {
      const Q = D();
      if (f === 'coc') return U.moneyShort(Q.deposit);
      if (f === 'sua') return U.moneyShort(Q.build);
      if (f === 'thue') return U.moneyShort(Q.monthly);
      if (f === 'ngay') return String(Q.days);
      if (f === 'tong') return U.moneyShort(this.startCost);
      if (f === 'gio') return Q.open[0] + 'h – ' + Q.open[1] + 'h';
      return '';
    },
    // Thôi căn tin (bán cho chuỗi): ban quản lý lấy lại sân thượng, trả cọc. Gọi trước khi căn tin xoá id (rented hỏi Cantin.own)
    release() {
      const p = S();
      if (!p.on) return;
      DTC.Economy.add(D().deposit, D().short + ': ban quản lý trả lại cọc', 'quan', false, DTC.Cantin.data.prop);
      Object.assign(p, blank(), { gone: true, total: p.total });
      if (DTC.CantinRoofScene) DTC.CantinRoofScene.setOn(false);
    },
    // Cọc đang giữ (Tài sản)
    get deposit() { return this.rented ? D().deposit : 0; },

    // ----- Ngày, tháng -----
    dayStart() {
      if (!this.ready) return;
      const p = S();
      if (p.on && !p.built && p.until != null && dayNo() >= p.until) {
        p.built = true; p.until = null;
        DTC.emit('roof:build', { stage: 'done' });
      }
      if (p.built && (p.day.n || p.day.full || p.day.wait || p.day.shut >= 1)) DTC.emit('roof:day', { day: Object.assign({}, p.day) });
      p.day = blankDay();
      this.offerCheck();
    },
    monthEnd() {
      if (!this.rented) return;
      const cost = D().monthly;
      DTC.Economy.add(-cost, D().short + ': tiền thuê sân thượng', 'quan', false, DTC.Cantin.data.prop);
      DTC.emit('roof:monthly', { cost });
    },
  });
})();
