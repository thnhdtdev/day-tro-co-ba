// Cà phê sách ở Làng Đại Học (KICH-BAN-QUAN.md mục B, Bước 6). Dữ liệu: data/cafe.js. Cảnh trong quán: js/gfx/cafe-scene.js (place 'cafe').
//   Sang quán: có dãy Làng ĐH đủ buy.afterMonths tháng, đứng ở Làng ĐH từ ngày buy.day thì ông Khải hỏi (qs-ong-khai, mỗi tháng một lần).
//   Giữ kệ sách cho ông (có góc đọc sách, khách đọc sách tới) hay dẹp kệ lấy chỗ (thêm 2 bàn đơn, ông buồn).
//   Bước 6A chưa có người làm: mình đứng trong quán thì quán mới bán; ra ngoài giờ mở cửa thì khách gặp cửa đóng (day.shut).
//   Tiền: mỗi ly bán vào sổ nhóm 'quan' (gộp dòng trong ngày), vốn pha chế trừ lúc bán (không tự nhập hàng).
// state.cafe = { id: null | 'sach', shelf (giữ kệ sách), since (tháng sang), asks, askedM, gone, seenSince,
//                day: { n (ly / món), guests (lượt khách ngồi), rev, cost, full (bỏ đi vì kín chỗ), wait (chờ lâu bỏ đi), pin, on (bị ồn về sớm),
//                       more, moreMiss, nhacOk, nhacBuc, take (mang đi), shut (khách gặp cửa đóng) },
//                total: { n, rev, guests }, hinted }
// Thao tác tình huống: { cafe: 'giu' | 'dep' | 'cho' } (qs-ong-khai). Chữ: {cafe:gia}
// Sự kiện: cafe:buy { shelf } · cafe:sale { price, item } · cafe:lost { why } · cafe:day { day }
(function () {
  const U = DTC.util;
  const D = () => DTC.data.cafe;
  const S = () => DTC.state.cafe;
  const blankDay = () => ({ n: 0, guests: 0, rev: 0, cost: 0, full: 0, wait: 0, pin: 0, on: 0, more: 0, moreMiss: 0, nhacOk: 0, nhacBuc: 0, take: 0, shut: 0 });

  DTC.module('Cafe', {
    newGame(s) { s.cafe = { id: null, shelf: true, since: null, asks: 0, askedM: null, gone: false, seenSince: {}, day: blankDay(), total: { n: 0, rev: 0, guests: 0 }, hinted: false }; },
    afterLoad(s) { if (!s.cafe) this.newGame(s); if (!s.cafe.day) s.cafe.day = blankDay(); },

    init() {
      DTC.on('day:start', () => this.dayStart());
      DTC.on('prop:change', () => this.offerCheck());
    },

    get data() { return D(); },
    get own() { return !!DTC.state && !!DTC.state.cafe && !!S().id; },
    get shelf() { return this.own && S().shelf !== false; },
    get inside() { return this.own && DTC.Render.where === 'cafe'; },
    // Mặt tiền trên cảnh Làng ĐH: chưa sang thì tiệm sách ông Khải mở theo giờ; của mình: mình đứng trong quán (6C: người làm bán giùm)
    get frontOpen() { return !this.own || this.inside; },
    get hours() { return D().open; },
    open(h = DTC.Clock.hour) { const o = this.hours; return h >= o[0] && h < o[1]; },
    // Lượt khách mỗi giờ game lúc h. Người thuê dãy Làng ĐH cũng ra quán
    rate(h = DTC.Clock.hour) {
      const Q = D(), f = Q.flow.find(x => h >= x[0] && h < x[1]);
      if (!f || !this.open(h)) return 0;
      const part = DTC.Props.has(Q.prop) ? DTC.Props.of(Q.prop) : null, n = part ? Object.keys(part.tenants || {}).length : 0;
      return f[2] * (1 + Q.tenantMul * n);
    },
    // Bàn đang có trong quán (giữ kệ: có ghế đọc sách; dẹp kệ: thêm 2 bàn đơn)
    get tables() { const k = this.shelf; return D().tables.filter(t => (t.shelf ? k : t.noShelf ? !k : true)); },
    get seatCount() { return this.tables.reduce((a, t) => a + t.seats.length, 0); },
    get outlets() { return this.tables.filter(t => t.outlet).length; },
    item(id) { return D().menu[id]; },
    // Khách kiểu kind chọn món (food: gọi thêm đồ ăn)
    pickDrink(kind, rnd = Math.random) {
      const M = D().menu, ids = Object.keys(M).filter(id => !M[id].food), w = ids.map(id => M[id].like[kind] || 0);
      let r = rnd() * w.reduce((a, b) => a + b, 0);
      for (let i = 0; i < ids.length; i++) { r -= w[i]; if (r <= 0) return ids[i]; }
      return ids[0];
    },
    pickMore(kind, rnd = Math.random) {
      const M = D().menu;
      if (rnd() < D().moreFood) { const f = Object.keys(M).filter(id => M[id].food); return f[Math.floor(rnd() * f.length)]; }
      return this.pickDrink(kind, rnd);
    },
    // Bán món id (n phần): tiền vô, vốn ra (gộp dòng trong ngày)
    sell(id, n = 1) {
      const p = S(), Q = D(), x = this.item(id), price = x.price * n, cost = x.cost * n;
      DTC.Economy.add(price, Q.short + ': bán nước, đồ ăn', 'quan', true, Q.prop);
      DTC.Economy.add(-cost, Q.short + ': vốn pha chế', 'quan', true, Q.prop);
      p.day.n += n; p.day.rev += price; p.day.cost += cost; p.total.n += n; p.total.rev += price;
      DTC.emit('cafe:sale', { price, item: id });
      return price;
    },
    guest(n) { const p = S(); p.day.guests += n; p.total.guests = (p.total.guests || 0) + n; },
    note(k, n = 1) { const d = S().day; d[k] = (d[k] || 0) + n; if (['full', 'wait', 'pin', 'on', 'nhacBuc'].includes(k)) DTC.emit('cafe:lost', { why: k }); },
    // Khách ước mỗi ngày (lượt) nếu mình đứng quán từ lúc mở tới lúc đóng
    get perDay() {
      const Q = D(), o = this.hours;
      return Q.flow.reduce((a, f) => a + Math.max(0, Math.min(f[1], o[1]) - Math.max(f[0], o[0])) * this.rate((f[0] + f[1]) / 2), 0);
    },
    update(dt) {
      const p = DTC.state && DTC.state.cafe;
      if (!p || !p.id) return;
      // Mình không đứng quán giờ mở cửa: khách gặp cửa cuốn (Bước 6C: người làm bán giùm)
      if (!this.inside && this.open()) {
        const T = DTC.CONFIG.time;
        p.day.shut = (p.day.shut || 0) + this.rate() * (T.dayTo - T.dayFrom) / T.secPerDay * dt;
      }
    },

    // ----- Sang quán -----
    offerReady() {
      if (!DTC.state || !DTC.Chapters.has('day2')) return false;
      const p = S(), Q = D(), m = DTC.state.time.m;
      if (p.id || p.gone || !DTC.Props.has(Q.prop)) return false;
      if (p.seenSince[Q.prop] == null) p.seenSince[Q.prop] = m;
      return m - p.seenSince[Q.prop] >= Q.buy.afterMonths;
    },
    offerCheck() {
      if (!this.offerReady()) return;
      const p = S(), Q = D(), s = DTC.state;
      if (p.askedM === s.time.m || s.time.day < Q.buy.day || DTC.Props.cur !== Q.prop || DTC.Render.where !== 'day' || DTC.Situations.waiting('qs-ong-khai')) return;
      p.askedM = s.time.m;
      DTC.Situations.schedule('qs-ong-khai', null, null, s.time.day + s.time.t + 0.05);
    },
    buy(shelf) {
      const p = S(), Q = D();
      if (p.id || DTC.state.money < Q.buy.price) return false;
      DTC.Economy.add(-Q.buy.price, 'Sang tiệm sách ông Khải làm cà phê sách', 'quan', false, Q.prop);
      Object.assign(p, { id: 'sach', shelf: !!shelf, since: DTC.state.time.m });
      DTC.emit('cafe:buy', { shelf: !!shelf });
      return true;
    },
    sitEffect(e, who, ctx) {
      if (!e.cafe) return false;
      const p = S(), Q = D();
      if (e.cafe === 'giu' || e.cafe === 'dep') {
        if (!this.buy(e.cafe === 'giu')) {
          p.asks++;
          if (ctx) ctx.result = 'Ông Khải đẩy gọng kính: “Chưa xoay đủ hả con? Không sao, ông chờ thêm một tháng.” (Cần ' + U.moneyShort(Q.buy.price) + '.)';
        }
      } else if (e.cafe === 'cho') {
        p.asks++;
        if (p.asks > Q.buy.maxAsk) {
          p.gone = true;
          if (ctx) ctx.result = 'Ông Khải gật đầu chậm rãi: “Thôi, ông sang cho cậu bán điện thoại bên kia. Sách thì ông bán ve chai.” Tiệm sách giờ của người khác.';
        }
      }
      return true;
    },

    // ----- Mỗi ngày -----
    dayStart() {
      if (!DTC.state || !DTC.state.cafe) return;
      const p = S();
      if (p.id && (p.day.n || p.day.full || p.day.wait || p.day.shut >= 1)) DTC.emit('cafe:day', { day: Object.assign({}, p.day) });
      p.day = blankDay();
      this.offerCheck();
    },
    text(f) {
      if (f === 'gia') return U.moneyShort(D().buy.price);
      return '';
    },
  });
})();
