// Cà phê sách ở Làng Đại Học (KICH-BAN-QUAN.md mục B, Bước 6). Dữ liệu: data/cafe.js. Cảnh trong quán: js/gfx/cafe-scene.js (place 'cafe').
//   Sang quán: có dãy Làng ĐH đủ buy.afterMonths tháng, đứng ở Làng ĐH từ ngày buy.day thì ông Khải hỏi (qs-ong-khai, mỗi tháng một lần).
//   Giữ kệ sách cho ông (có góc đọc sách, khách đọc sách tới) hay dẹp kệ lấy chỗ (thêm 2 bàn đơn, ông buồn).
//   Bước 6A chưa có người làm: mình đứng trong quán thì quán mới bán; ra ngoài giờ mở cửa thì khách gặp cửa đóng (day.shut).
//   Tiền: mỗi ly bán vào sổ nhóm 'quan' (gộp dòng trong ngày), vốn pha chế trừ lúc bán (không tự nhập hàng).
//   Bước 6B: nâng cấp từng món (data/cafe.js up, Cafe.fx / canUp / upgrade), bàn rời kéo giữa 6 ô (Cafe.tables / slotOf / move),
//   gác xép cho thuê theo giờ (fx.rooms, js/gfx/cafe-scene.js), trời nóng tháng 4–7 (Cafe.hotMul), tiền tháng wifi / điện (month:end).
// state.cafe = { id: null | 'sach', shelf (giữ kệ sách), since (tháng sang), asks, askedM, gone, seenSince, up { món: cấp }, layout { bàn rời: ô } | null,
//                day: { n (ly / món), guests (lượt khách ngồi), rev, cost, full (bỏ đi vì kín chỗ), wait (chờ lâu bỏ đi), pin, on (bị ồn về sớm),
//                       more, moreMiss, nhacOk, nhacBuc, take (mang đi), shut (khách gặp cửa đóng), wifi (than wifi chậm), gac (lượt thuê gác), gacRev },
//                total: { n, rev, guests }, hinted }
// Thao tác tình huống: { cafe: 'giu' | 'dep' | 'cho' } (qs-ong-khai). Chữ: {cafe:gia}
// Sự kiện: cafe:buy { shelf } · cafe:sale { price, item } · cafe:lost { why } · cafe:day { day } · cafe:upgrade { id, lv } · cafe:layout · cafe:monthly { cost }
(function () {
  const U = DTC.util;
  const D = () => DTC.data.cafe;
  const S = () => DTC.state.cafe;
  const blankDay = () => ({ n: 0, guests: 0, rev: 0, cost: 0, full: 0, wait: 0, pin: 0, on: 0, more: 0, moreMiss: 0, nhacOk: 0, nhacBuc: 0, take: 0, shut: 0, wifi: 0, gac: 0, gacRev: 0 });
  let tablesKey = '', tablesMemo = [];

  DTC.module('Cafe', {
    newGame(s) { s.cafe = { id: null, shelf: true, since: null, asks: 0, askedM: null, gone: false, seenSince: {}, up: {}, layout: null, day: blankDay(), total: { n: 0, rev: 0, guests: 0 }, hinted: false }; tablesKey = ''; },
    afterLoad(s) {
      if (!s.cafe) this.newGame(s);
      const p = s.cafe;
      if (!p.day) p.day = blankDay();
      for (const [k, v] of Object.entries(blankDay())) if (p.day[k] == null) p.day[k] = v;
      if (!p.up) p.up = {};                          // ván 6A: chưa nâng cấp gì
      if (p.layout === undefined) p.layout = null;
      tablesKey = '';
    },

    init() {
      DTC.on('day:start', () => this.dayStart());
      DTC.on('prop:change', () => this.offerCheck());
      DTC.on('month:end', () => this.monthEnd());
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
      return f[2] * (1 + Q.tenantMul * n) * (1 + this.fx.fame / 100) * this.hotMul('rate');
    },
    // Trời nóng tháng 4–7: khách bớt / ngồi ngắn theo cấp Quạt, máy lạnh (key 'rate' | 'sit')
    get hot() { return !!DTC.state && D().hot.months.includes(DTC.Clock.month); },
    hotMul(key) { if (!this.own || !this.hot) return 1; const a = D().hot[key]; return a[Math.min(a.length - 1, this.fx.cool)]; },
    // ----- Bàn (giữ kệ: có ghế đọc sách; dẹp kệ: thêm 2 bàn đơn) + bàn rời ở các ô giữa quán. Ghi nhớ: cùng điều kiện thì trả cùng đồ vật -----
    get tables() {
      const k = this.shelf, plug = this.fx.plug, lay = this.slotOf, key = k + '|' + plug + '|' + JSON.stringify(lay);
      if (key === tablesKey) return tablesMemo;
      const Q = D(), out = [];
      for (const t of Q.tables) if (t.shelf ? k : t.noShelf ? !k : true) out.push(Object.assign({}, t, { outlet: !!t.outlet || (t.plug != null && plug >= t.plug) }));
      for (const pc of this.pieces) {
        const sl = Q.slots.find(x => x.id === lay[pc.id]), ty = Q.types[pc.type];
        if (!sl) continue;
        ty.tables.forEach(([dx, dy], i) => out.push({
          id: pc.id + (ty.tables.length > 1 ? 'abcd'[i] : ''), piece: pc.id, slot: sl.id, kind: ty.kind, shape: ty.shape, x: sl.x + dx, y: sl.y + dy,
          outlet: ty.plug != null && plug >= ty.plug,
          seats: ty.seats.map(([sx, sy, dir, l]) => [sx, sy, dir, l === 'U' ? (sl.row === 1 ? 'top' : 'mid') : (sl.row === 1 ? 'mid' : 'bot')]),
        }));
      }
      tablesKey = key; tablesMemo = out;
      return out;
    },
    get seatCount() { return this.tables.reduce((a, t) => a + t.seats.length, 0); },
    get outlets() { return this.tables.filter(t => t.outlet).length; },
    // Bàn rời đang có (theo cấp Thêm bàn) và ô của từng cái
    get pieces() { const n = this.fx.pieces; return D().pieces.filter(pc => (pc.from || 0) <= n); },
    get slotOf() {
      const Q = D(), saved = (DTC.state && S().layout) || {}, used = new Set(), out = {};
      const list = this.pieces;
      for (const pc of list) { const s = saved[pc.id]; if (s && !used.has(s) && Q.slots.some(x => x.id === s)) { out[pc.id] = s; used.add(s); } }
      for (const pc of list) if (!out[pc.id] && !used.has(pc.slot)) { out[pc.id] = pc.slot; used.add(pc.slot); }
      for (const pc of list) if (!out[pc.id]) { const f = Q.slots.find(x => !used.has(x.id)); if (f) { out[pc.id] = f.id; used.add(f.id); } }
      return out;
    },
    // Kéo bàn rời id qua ô slot (ô có bàn thì hai bàn đổi chỗ)
    move(id, slot) {
      const cur = this.slotOf, from = cur[id];
      if (!from || from === slot || !D().slots.some(x => x.id === slot)) return false;
      const other = Object.keys(cur).find(k => cur[k] === slot);
      const L = Object.assign({}, cur);
      L[id] = slot; if (other) L[other] = from;
      S().layout = L;
      DTC.emit('cafe:layout', { id, slot, other });
      return true;
    },
    resetLayout() { S().layout = null; DTC.emit('cafe:layout', {}); },
    item(id) { return D().menu[id]; },
    // Món đang bán được (món mới theo cấp Quầy pha chế)
    menuOn(id) { return (this.item(id).from || 0) <= this.fx.menu; },
    get menuIds() { return Object.keys(D().menu).filter(id => this.menuOn(id)); },
    // Tỉ lệ kiểu khách: đọc sách chỉ khi giữ kệ (thêm sách thì đông hơn), nhóm đồ án chỉ khi có gác xép
    kindShare(k) {
      const K = D().kinds[k];
      if (k === 'doc') return this.shelf ? K.share * (this.fx.doc || 1) : 0;
      if (K.needGac) return this.fx.rooms ? K.share * this.fx.gacMul : 0;
      return K.share;
    },
    // Khách kiểu kind chọn món (food: gọi thêm đồ ăn)
    pickDrink(kind, rnd = Math.random) {
      const M = D().menu, ids = this.menuIds.filter(id => !M[id].food), w = ids.map(id => (M[id].like[kind] != null ? M[id].like[kind] : M[id].like.nhom) || 0);
      let r = rnd() * w.reduce((a, b) => a + b, 0);
      for (let i = 0; i < ids.length; i++) { r -= w[i]; if (r <= 0) return ids[i]; }
      return ids[0];
    },
    pickMore(kind, rnd = Math.random) {
      const M = D().menu;
      if (rnd() < D().moreFood) { const f = this.menuIds.filter(id => M[id].food); return f[Math.floor(rnd() * f.length)]; }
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
    note(k, n = 1) { const d = S().day; d[k] = (d[k] || 0) + n; if (['full', 'wait', 'pin', 'on', 'nhacBuc', 'wifi'].includes(k)) DTC.emit('cafe:lost', { why: k }); },
    // Tiền thuê gác xép (gộp dòng trong ngày)
    gacPay(hours) {
      const p = S(), Q = D(), price = Math.max(Q.gac.minH, Math.ceil(hours)) * this.fx.roomPrice;
      DTC.Economy.add(price, Q.short + ': thuê phòng học nhóm trên gác', 'quan', true, Q.prop);
      p.day.gac++; p.day.gacRev += price; p.day.rev += price; p.total.rev += price;
      p.total.gac = (p.total.gac || 0) + 1;
      DTC.emit('cafe:sale', { price, item: 'gac' });
      return price;
    },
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

    // ----- Nâng cấp từng món (Bước 6B, data/cafe.js up) -----
    get ups() { const k = this.shelf; return D().up.filter(it => !it.shelf || k); },
    upItem(id) { return D().up.find(x => x.id === id); },
    lv(id) { return (DTC.state && DTC.state.cafe && DTC.state.cafe.up && DTC.state.cafe.up[id]) || 0; },
    level(id, n = this.lv(id)) { return this.upItem(id).levels[n]; },
    get upCount() { return this.ups.reduce((a, it) => a + this.lv(it.id), 0); },
    get upMax() { return this.ups.reduce((a, it) => a + it.levels.length - 1, 0); },
    get spent() { return D().up.reduce((a, it) => a + it.levels.slice(1, this.lv(it.id) + 1).reduce((b, l) => b + (l.price || 0), 0), 0); },
    // Tác dụng gộp của mọi món ở cấp hiện tại (cộng: fame, patience, more · lấy lớn nhất: còn lại)
    get fx() {
      const out = { fame: 0, patience: 0, more: 0, pieces: 0, plug: 0, wifi: 5, cool: 0, menu: 0, doc: 1, rooms: 0, roomPrice: 0, gacMul: 0 };
      if (!DTC.state || !DTC.state.cafe) return out;
      for (const it of D().up) {
        if (it.shelf && !this.shelf) continue;
        const f = (it.levels[this.lv(it.id)] || {}).fx || {};
        for (const [k, v] of Object.entries(f)) {
          if (k === 'fame' || k === 'patience' || k === 'more') out[k] += v;
          else out[k] = Math.max(out[k], v);
        }
      }
      return out;
    },
    // Tiền tháng (wifi, điện máy lạnh, máy chiếu gác) theo cấp đang có
    get monthly() { return this.own ? this.ups.reduce((a, it) => a + ((it.levels[this.lv(it.id)] || {}).monthly || 0), 0) : 0; },
    // Lên cấp kế được không: { ok, why ('max' | 'need' | 'money'), next, need }
    canUp(id) {
      const it = this.upItem(id), n = this.lv(id), next = it && it.levels[n + 1];
      if (!next) return { ok: false, why: 'max' };
      if ((next.need || 0) > S().total.n) return { ok: false, why: 'need', next, need: next.need };
      if (DTC.state.money < next.price) return { ok: false, why: 'money', next };
      return { ok: true, next };
    },
    upgrade(id) {
      const c = this.canUp(id);
      if (!c.ok) return false;
      const Q = D(), it = this.upItem(id);
      DTC.Economy.add(-c.next.price, Q.short + ': ' + it.name.toLowerCase() + ' → ' + c.next.name.toLowerCase(), 'quan', false, Q.prop);
      S().up[id] = this.lv(id) + 1;
      tablesKey = '';
      DTC.emit('cafe:upgrade', { id, lv: this.lv(id) });
      return true;
    },
    monthEnd() {
      const cost = this.monthly;
      if (!cost) return;
      DTC.Economy.add(-cost, D().short + ': tiền wifi, điện máy lạnh tháng này', 'quan', false, D().prop);
      DTC.emit('cafe:monthly', { cost });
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
      tablesKey = '';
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
