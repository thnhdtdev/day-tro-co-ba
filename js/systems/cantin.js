// Căn tin văn phòng ở Phố Trung Tâm (KICH-BAN-QUAN.md mục C, Bước 7). Dữ liệu: data/cantin.js. Cảnh trong quán: js/gfx/cantin-scene.js (place 'cantin').
//   Thuê: có dãy Phố TT đủ rent.afterMonths tháng, đứng ở Phố TT từ ngày rent.day, thân chị Trâm từ rent.close thì chị hỏi (qv-chi-tram, mỗi tháng một lần);
//   chưa đủ thân thì chị nhắn "để chị hỏi thử". Thuê: cọc (Tài sản, trả lại khi thôi thuê) + tiền thuê mỗi tháng trừ cuối tháng.
//   Bước 7A chưa có người làm: mình đứng trong quán thì quán mới bán; ra ngoài giờ mở cửa thì khách gặp cửa đóng (day.shut).
//   Ba buổi đổi thực đơn (part). Cuối tuần toà vắng. Sao căn tin (state.cantin.star) lên xuống theo review khách, khách theo sao (starMul).
//   Tiền: mỗi món bán vào sổ nhóm 'quan' (gộp dòng trong ngày), vốn trừ lúc bán (không tự nhập hàng).
// state.cantin = { id: null | 'sao', since, asks, askedM, hintM, gone, seenSince, star, reviews [{ s, text, tay, m, d }],
//                  day: { n, guests, rev, cost, full, wait, take, shut, khen, che, bo, do }, total: { n, rev, guests, rv }, hinted }
// Thao tác tình huống: { cantin: 'thue' | 'cho' } (qv-chi-tram). Chữ: {cantin:coc} {cantin:thue}
// Sự kiện: cantin:rent · cantin:sale { price, item } · cantin:lost { why } · cantin:review { s, text } · cantin:day { day } · cantin:monthly { cost }
(function () {
  const U = DTC.util;
  const D = () => DTC.data.cantin;
  const S = () => DTC.state.cantin;
  const blankDay = () => ({ n: 0, guests: 0, rev: 0, cost: 0, full: 0, wait: 0, take: 0, shut: 0, khen: 0, che: 0, bo: 0, do: 0 });

  DTC.module('Cantin', {
    newGame(s) {
      s.cantin = { id: null, since: null, asks: 0, askedM: null, hintM: null, gone: false, seenSince: {}, star: D().review.start, reviews: [],
        day: blankDay(), total: { n: 0, rev: 0, guests: 0, rv: 0 }, hinted: false };
    },
    afterLoad(s) {
      if (!s.cantin) this.newGame(s);
      const p = s.cantin;
      if (!p.day) p.day = blankDay();
      if (p.star == null) p.star = D().review.start;
      if (!p.reviews) p.reviews = [];
    },

    init() {
      DTC.on('day:start', () => this.dayStart());
      DTC.on('prop:change', () => this.offerCheck());
      DTC.on('month:end', () => this.monthEnd());
    },

    get data() { return D(); },
    get ready() { return !!(DTC.state && DTC.state.cantin); },
    get own() { return this.ready && !!S().id; },
    get inside() { return this.own && DTC.Render.where === 'cantin'; },
    // Mặt tiền trên cảnh Phố TT: của mình thì mình đứng trong quán mới mở (7C: người làm bán giùm)
    get frontOpen() { return !this.own || this.inside; },
    get hours() { return D().open; },
    open(h = DTC.Clock.hour) { const o = this.hours; return h >= o[0] && h < o[1]; },
    // Cuối tuần (thứ Bảy, Chủ nhật): toà vắng
    weekend(d = DTC.state.time.day) { return D().weekendDays.includes(d % 7); },
    // Buổi lúc h: 'sang' | 'trua' | 'chieu' | 'toi'
    part(h = DTC.Clock.hour) { const P = D().parts; return Object.keys(P).find(k => h >= P[k].from && h < P[k].to) || 'toi'; },
    partInfo(h) { return D().parts[this.part(h)]; },
    // Sao căn tin → khách
    get star() { return this.ready ? S().star : D().review.start; },
    get starMul() { const R = D().review; return U.clamp(1 + (this.star - R.start) * R.rateK, R.rateMin, R.rateMax); },
    // Lượt khách mỗi giờ game lúc h
    rate(h = DTC.Clock.hour) {
      const Q = D(), f = Q.flow.find(x => h >= x[0] && h < x[1]);
      if (!f || !this.open(h)) return 0;
      const part = DTC.Props.has(Q.prop) ? DTC.Props.of(Q.prop) : null, n = part ? Object.keys(part.tenants || {}).length : 0;
      return f[2] * (1 + Q.tenantMul * n) * this.starMul * (this.weekend() ? Q.weekend : 1);
    },
    // Kiểu khách buổi này (tỉ lệ)
    kindShare(k, h) { return this.partInfo(h).share[k] || 0; },
    get tables() { return D().tables; },
    get seatCount() { return this.tables.reduce((a, t) => a + t.seats.length, 0); },
    item(id) { return D().menu[id]; },
    // Món đang bán buổi này
    menuNow(h) { const pt = this.part(h), M = D().menu; return Object.keys(M).filter(id => M[id].parts.includes(pt)); },
    // Khách kiểu kind chọn món buổi này
    pickItem(kind, rnd = Math.random) {
      const M = D().menu, ids = this.menuNow().filter(id => (M[id].like[kind] || 0) > 0);
      if (!ids.length) return this.menuNow()[0];
      const w = ids.map(id => M[id].like[kind]);
      let r = rnd() * w.reduce((a, b) => a + b, 0);
      for (let i = 0; i < ids.length; i++) { r -= w[i]; if (r <= 0) return ids[i]; }
      return ids[0];
    },
    // Bán món id: tiền vô, vốn ra (gộp dòng trong ngày)
    sell(id, n = 1) {
      const p = S(), Q = D(), x = this.item(id), price = x.price * n, cost = x.cost * n;
      DTC.Economy.add(price, Q.short + ': bán đồ ăn, nước', 'quan', true, Q.prop);
      DTC.Economy.add(-cost, Q.short + ': vốn món', 'quan', true, Q.prop);
      p.day.n += n; p.day.rev += price; p.day.cost += cost; p.total.n += n; p.total.rev += price;
      DTC.emit('cantin:sale', { price, item: id });
      return price;
    },
    guest(n) { const p = S(); p.day.guests += n; p.total.guests += n; },
    note(k, n = 1) { const d = S().day; d[k] = (d[k] || 0) + n; if (['full', 'wait'].includes(k)) DTC.emit('cantin:lost', { why: k }); },
    // Một bài review: kéo sao về điểm bài đó (Phố TT lên xuống mạnh). kind 'khen' | 'che' | 'bo' | 'do'
    review(kind, text, tay) {
      const p = S(), R = D().review, s = R.score[kind], k = R.k * R.swing * (tay ? (D().kinds.tay.picky || 1) : 1);
      p.star = U.clamp(p.star + (s - p.star) * k, 1, 5);
      p.day[kind] = (p.day[kind] || 0) + 1;
      p.total.rv++;
      p.reviews.unshift({ s, text, tay: !!tay, m: DTC.state.time.m, d: DTC.state.time.day });
      p.reviews.length = Math.min(p.reviews.length, R.keep);
      DTC.emit('cantin:review', { s, text });
      return s;
    },
    // Khách ước mỗi ngày (lượt) nếu mình đứng quán từ lúc mở tới lúc đóng, ngày thường
    get perDay() {
      const Q = D(), o = this.hours, wk = Q.weekendDays.includes(DTC.state.time.day % 7) ? Q.weekend : 1;
      return Q.flow.reduce((a, f) => a + Math.max(0, Math.min(f[1], o[1]) - Math.max(f[0], o[0])) * this.rate((f[0] + f[1]) / 2), 0) / wk;
    },
    update(dt) {
      const p = DTC.state && DTC.state.cantin;
      if (!p || !p.id) return;
      // Mình không đứng quán giờ mở cửa: khách gặp cửa đóng (Bước 7C: người làm bán giùm)
      if (!this.inside && this.open()) {
        const T = DTC.CONFIG.time;
        p.day.shut = (p.day.shut || 0) + this.rate() * (T.dayTo - T.dayFrom) / T.secPerDay * dt;
      }
    },

    // ----- Thuê căn tin -----
    offerReady() {
      if (!DTC.state || !DTC.Chapters.has('day2')) return false;
      const p = S(), Q = D(), m = DTC.state.time.m;
      if (p.id || p.gone || !DTC.Props.has(Q.prop)) return false;
      if (p.seenSince[Q.prop] == null) p.seenSince[Q.prop] = m;
      return m - p.seenSince[Q.prop] >= Q.rent.afterMonths;
    },
    get closeOk() { return (DTC.Locals.close('chiTram') || 0) >= D().rent.close; },
    offerCheck() {
      if (!this.offerReady()) return;
      const p = S(), Q = D(), s = DTC.state;
      if (s.time.day < Q.rent.day || DTC.Props.cur !== Q.prop || DTC.Render.where !== 'day' || DTC.Situations.waiting('qv-chi-tram')) return;
      if (!this.closeOk) {                               // chưa đủ thân: chị nhắn để chị hỏi thử (mỗi tháng một lần)
        if (p.hintM === s.time.m) return;
        p.hintM = s.time.m;
        DTC.emit('cantin:hint', { close: DTC.Locals.close('chiTram'), need: Q.rent.close });
        return;
      }
      if (p.askedM === s.time.m) return;
      p.askedM = s.time.m;
      DTC.Situations.schedule('qv-chi-tram', null, null, s.time.day + s.time.t + 0.05);
    },
    rentStart() {
      const p = S(), Q = D();
      if (p.id || DTC.state.money < Q.rent.deposit) return false;
      DTC.Economy.add(-Q.rent.deposit, 'Cọc thuê căn tin sảnh Toà nhà Sao Mai', 'quan', false, Q.prop);
      Object.assign(p, { id: 'sao', since: DTC.state.time.m, star: Q.review.start });
      DTC.emit('cantin:rent', {});
      return true;
    },
    sitEffect(e, who, ctx) {
      if (!e.cantin) return false;
      const p = S(), Q = D();
      if (e.cantin === 'thue') {
        if (!this.rentStart()) {
          p.asks++;
          if (ctx) ctx.result = 'Chị Trâm cười: “Chưa xoay đủ tiền cọc hả em? Chị giữ chỗ thêm một tháng.” (Cần ' + U.moneyShort(Q.rent.deposit) + ' tiền cọc.)';
        }
      } else if (e.cantin === 'cho') {
        p.asks++;
        if (p.asks > Q.rent.maxAsk) {
          p.gone = true;
          if (ctx) ctx.result = 'Chị Trâm thở dài: “Ban quản lý cho chuỗi bánh mì thuê rồi em. Tiếc ghê.” Căn tin sảnh giờ của người khác.';
        }
      }
      return true;
    },

    // ----- Mỗi ngày, mỗi tháng -----
    dayStart() {
      if (!this.ready) return;
      const p = S();
      if (p.id && (p.day.n || p.day.full || p.day.wait || p.day.shut >= 1)) DTC.emit('cantin:day', { day: Object.assign({}, p.day) });
      p.day = blankDay();
      this.offerCheck();
    },
    monthEnd() {
      if (!this.own) return;
      const cost = D().rent.monthly;
      DTC.Economy.add(-cost, D().short + ': tiền thuê mặt bằng sảnh', 'quan', false, D().prop);
      DTC.emit('cantin:monthly', { cost });
    },
    // Cọc đang giữ (Tài sản)
    get deposit() { return this.own ? D().rent.deposit : 0; },
    text(f) {
      if (f === 'coc') return U.moneyShort(D().rent.deposit);
      if (f === 'thue') return U.moneyShort(D().rent.monthly);
      return '';
    },
  });
})();
