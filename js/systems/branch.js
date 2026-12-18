// Dãy thứ hai (Chương 4, KICH-BAN-CHUONG-4.md mục Chọn dãy thứ hai). Bước 2A.
//   Tháng 0 Chương 4 mở Bản đồ: ba chỗ bán lại (data/props.js `sale`). Bấm một chỗ: Đi xem (mất visitHours giờ, miễn phí) →
//   thẻ thông tin (js/ui/branch-card.js). Sang lại: trả một lần, thiếu thì vay chị Hằng (tối đa loanMax). Sang tên mất `days` ngày,
//   xong thì có dãy (Props.add) với người ở sẵn đúng như thẻ đã ghi. Một ngày sau, tới dãy đó thì chủ cũ bàn giao (tình huống
//   sale.handover; chờ mình tới, trên Bản đồ có dấu "!"). Mỗi ván chỉ một dãy thứ hai, mua rồi ba chỗ kia đóng.
// state.branch = { offers: { id: { rooms: { mã phòng: độ bền }, tenants: [{ room, type, dep, poor, owe }] } }, seen: { id: true },
//                  buy: null | { id, at (ngày, Home.today), borrow }, own: null | id, hand: null | { id, due, sched, done },
//                  full (dãy hai đã có lúc kín phòng) }
// Người thuê có thêm: poor (sinh viên nghèo cô Liên cho ở rẻ), oldDebt (nợ từ thời chủ cũ), ramp { left, step } (lên giá dần),
//   gop { left, per } (trả góp nợ cũ). Mục tiêu chương 4 hỏi ở đây (chapters.js GOALS).
// Sự kiện: branch:visit { id } · branch:buy { id, borrow } · branch:own { id } · branch:handover { id }
(function () {
  const U = DTC.util;
  const P = () => DTC.data.props;
  const S = () => DTC.state.branch;
  const today = () => DTC.state.time.m * 30 + DTC.state.time.day;
  const r50 = v => Math.round(v / 50000) * 50000;

  // Hiệu ứng tình huống bàn giao: { c4: '…' } (data/situations.js c4-ban-giao-…)
  const FX = {
    giuRe(ts) { for (const t of ts.filter(t => t.poor)) t.happy = U.clamp(t.happy + 15, 0, 100); DTC.Reputation.shift(0.2); },
    lenDan(ts) { for (const t of ts.filter(t => t.poor)) { const fair = DTC.House.fairPrice(t.room, true); if (fair > t.rent) t.ramp = { left: 3, step: r50((fair - t.rent) / 3) }; } },
    lenLien(ts) { for (const t of ts.filter(t => t.poor)) { t.rent = Math.max(t.rent, DTC.House.fairPrice(t.room, true)); t.happy = U.clamp(t.happy - 20, 0, 100); } },
    xoaNo(ts) {
      for (const t of ts.filter(t => t.oldDebt)) { t.owedMonths = 0; t.owedAmount = 0; t.happy = U.clamp(t.happy + 25, 0, 100); }
      for (const t of ts) t.happy = U.clamp(t.happy + 3, 0, 100);
    },
    traGop(ts) { for (const t of ts.filter(t => t.oldDebt && t.owedAmount > 0)) { t.gop = { left: 3, per: r50(t.owedAmount / 3) }; t.happy = U.clamp(t.happy + 5, 0, 100); } },
    doiDon(ts) { for (const t of ts.filter(t => t.oldDebt)) DTC.Tenants.evict(t.id); DTC.Reputation.shift(-0.2); },
    suaNgay() {
      DTC.Economy.add(-15000000, 'Sửa phòng ' + DTC.Props.title() + ' sau bàn giao', 'sua');
      for (const r of DTC.state.rooms) r.durability = U.clamp(r.durability + 20, 0, 100);
      DTC.Reputation.shift(0.4);
    },
    suaTuTu() { DTC.Reputation.shift(0.1); },
    ke() { DTC.Reputation.shift(-0.2); },             // một bài chê (dãy mới ít review: đăng bài thật thì sao tụt quá mạnh)
  };

  DTC.module('Branch', {
    newGame(s) { s.branch = { offers: {}, seen: {}, buy: null, own: null, hand: null, full: false }; },
    afterLoad(s) { if (!s.branch) this.newGame(s); },

    init() {
      DTC.on('day:start', () => this.tick());
      DTC.on('prop:change', () => this.tick());
      DTC.on('month:start', () => this.monthStart());
    },

    get own() { return DTC.state && DTC.state.branch ? S().own : null; },
    get buying() { return DTC.state && DTC.state.branch ? S().buy : null; },
    // Có Bản đồ: Chương 4 trở đi, hoặc đã có từ hai dãy (thử nghiệm ?day2)
    get mapOn() { return !!DTC.state && (DTC.Props.many || DTC.Chapters.has('banDo')); },
    // Chỗ còn bán lại (chưa có dãy hai, chưa đang sang tên)
    forSale() {
      if (!DTC.state || !DTC.Chapters.has('day2') || S().own || S().buy) return [];
      return Object.keys(P().list).filter(id => P().list[id].sale);
    },
    sale(id) { const x = P().list[id]; return x && x.sale; },
    // 'own' của mình · 'buying' đang sang tên · 'sale' còn bán · null
    status(id) {
      const b = S();
      if (b.own === id) return 'own';
      if (b.buy && b.buy.id === id) return 'buying';
      return this.forSale().includes(id) ? 'sale' : null;
    },
    seen(id) { return !!S().seen[id]; },
    daysLeft() { const b = S().buy; return b ? Math.max(1, b.at - today()) : 0; },
    // Dãy có chuyện chờ mình tới (chủ cũ chờ bàn giao): dấu "!" trên Bản đồ
    alert(id) { const h = S().hand; return !!h && !h.done && h.id === id; },
    // Khu đang đứng: người xem kiểu nào đông hơn (viewing.js pickType)
    typeMul(typeId) {
      const x = DTC.Props && DTC.Props.ready ? DTC.Props.info() : null;
      if (!x || !x.types) return 1;
      return x.types[typeId] != null ? x.types[typeId] : x.typeOther != null ? x.typeOther : 1;
    },

    // ----- Thẻ thông tin: phòng, độ bền, người ở sẵn (dựng một lần, mua đúng như đã xem) -----
    offer(id) {
      const b = S(), x = this.sale(id);
      if (!x) return null;
      if (b.offers[id]) return b.offers[id];
      const ids = P().list[id].house.rooms.map(r => r.id), rooms = {};
      for (const r of ids) rooms[r] = U.int(x.dur[0], x.dur[1]);
      const sd = x.seed, pick = ids.filter(r => r !== sd.owe).map(r => [U.random(), r]).sort((a, c) => a[0] - c[0]).map(p => p[1]);
      const used = (sd.owe ? [sd.owe] : []).concat(pick).slice(0, sd.n);
      const tenants = used.map((room, i) => ({ room, type: U.pick(sd.types), dep: U.chance(sd.dep), poor: i < (sd.poor || 0) || undefined, owe: room === sd.owe || undefined }));
      return (b.offers[id] = { rooms, tenants });
    },
    // Những con số cho thẻ thông tin
    facts(id) {
      const x = P().list[id], sale = x.sale, o = this.offer(id), base = x.house.rentBase;
      const durs = Object.values(o.rooms), n = durs.length;
      const types = {};
      for (const t of o.tenants) types[t.type] = (types[t.type] || 0) + 1;
      return {
        name: x.name, short: x.short, sale, rooms: n, floors: 2, dur: Math.round(durs.reduce((a, v) => a + v, 0) / n),
        live: o.tenants.length, types, poor: o.tenants.filter(t => t.poor).length, owe: o.tenants.find(t => t.owe),
        fair: base, full: base * n, deposits: o.tenants.filter(t => t.dep).length * base, price: sale.price,
      };
    },

    // ----- Đi xem / sang lại -----
    get canGo() { return !!DTC.state && DTC.Game.running && !DTC.state.time.waiting && !DTC.state.monthEnd && !DTC.Props.traveling; },
    visit(id) {
      if (!this.status(id) || !this.canGo) return false;
      this.offer(id);
      S().seen[id] = true;
      DTC.Props.pass(P().buy.visitHours);
      DTC.emit('branch:visit', { id });
      return true;
    },
    // Vay chị Hằng phần thiếu: chừa keep trong túi, vay tối đa loanMax
    loanAmount(id) {
      const B = P().buy, price = this.sale(id).price, spare = Math.floor(Math.max(0, DTC.state.money - B.keep) / 1e6) * 1e6;
      const ownPart = Math.max(price - B.loanMax, Math.min(price, spare));
      return Math.max(0, price - ownPart);
    },
    check(id, loan) {
      if (this.status(id) !== 'sale') return { ok: false, why: S().own ? 'Đã có dãy thứ hai' : 'Không còn bán' };
      const price = this.sale(id).price, need = loan ? price - this.loanAmount(id) : price;
      if (DTC.state.money < need) return { ok: false, why: 'Còn thiếu ' + U.money(need - DTC.state.money), poor: true };
      return { ok: true, need };
    },
    buy(id, loan) {
      const c = this.check(id, loan);
      if (!c.ok) return c;
      const s = DTC.state, x = P().list[id], borrow = loan ? this.loanAmount(id) : 0;
      DTC.Economy.add(-(x.sale.price - borrow), 'Sang lại dãy trọ ' + x.name, 'day2');
      if (borrow > 0) { s.debt += borrow; DTC.emit('debt:change', { paid: 0, debt: s.debt }); }
      S().buy = { id, at: today() + P().buy.days, borrow };
      DTC.emit('branch:buy', { id, borrow });
      return { ok: true, borrow };
    },

    // ----- Mỗi ngày: sang tên xong, hẹn bàn giao khi mình tới -----
    tick() {
      const b = DTC.state && DTC.state.branch;
      if (!b) return;
      if (b.buy && today() >= b.buy.at) this.finish();
      const h = b.hand;
      if (h && !h.done) {
        const sit = this.sale(h.id).handover;
        if (h.sched && !DTC.Situations.waiting(sit)) h.sched = false;        // hàng chờ bị xoá (sang tháng): hẹn lại
        if (!h.sched && today() >= h.due && DTC.Props.cur === h.id && DTC.Render.where === 'day') {
          h.sched = true;
          DTC.Situations.schedule(sit, null, null, DTC.state.time.day + DTC.state.time.t + 0.05);
        }
      }
      if (b.own && !b.full && DTC.Props.of(b.own).rooms.every(r => r.tenant)) b.full = true;
    },
    // Sang tên xong: có dãy, phòng và người ở sẵn đúng như thẻ
    finish() {
      const b = S(), id = b.buy.id, o = this.offer(id), m = DTC.state.time.m;
      b.buy = null;
      if (!DTC.Props.add(id)) return;
      b.own = id;
      DTC.Props.run(id, () => {
        for (const r of DTC.state.rooms) if (o.rooms[r.id] != null) r.durability = o.rooms[r.id];
        for (const x of o.tenants) {
          if (!DTC.House.get(x.room) || DTC.House.get(x.room).tenant) continue;
          const v = DTC.Viewing.seed(x.room, x.type), fair = DTC.House.fairPrice(x.room, true);
          const rent = x.poor ? Math.max(800000, r50(fair - 500000)) : r50(fair * U.rand(0.9, 1));
          const t = DTC.Tenants.add({
            id: v.id, name: v.name, call: v.call, gender: v.gender, type: v.type, age: v.age, room: x.room, rent,
            traits: v.traits, look: v.look, intro: v.intro, registered: true, sinceDay: 1,
            happy: x.owe ? 45 : x.poor ? 62 : U.int(52, 70), deposit: x.dep ? rent : 0, owedMonths: x.owe ? 2 : 0,
          });
          t.since = m - U.int(2, 18);
          if (x.poor) t.poor = true;
          if (x.owe) t.oldDebt = true;
        }
      });
      DTC.People.rebuild();                              // run() thêm người thuê: người trong cảnh đang đứng dựng lại cho đúng
      b.hand = { id, due: today() + 1, sched: false, done: false };
      DTC.emit('branch:own', { id });
    },

    // Tình huống bàn giao: { c4: 'giuRe' | 'lenDan' | 'lenLien' | 'xoaNo' | 'traGop' | 'doiDon' | 'suaNgay' | 'suaTuTu' | 'ke' }
    sitEffect(e) {
      if (!e.c4) return false;
      const f = FX[e.c4];
      if (f) f(DTC.Tenants.list());
      const h = S().hand;
      if (h && !h.done) { h.done = true; DTC.emit('branch:handover', { id: h.id }); }
      return true;
    },

    // Đầu tháng: lên giá dần, trả góp nợ cũ (người ở mọi dãy)
    monthStart() {
      if (!DTC.Props.ready) return;
      for (const id of DTC.Props.owned) {
        const part = DTC.Props.of(id);
        for (const t of Object.values(part.tenants || {})) {
          if (t.ramp && t.ramp.left > 0) { t.rent += t.ramp.step; if (--t.ramp.left <= 0) delete t.ramp; }
          if (t.gop && t.gop.left > 0) {
            const pay = Math.min(t.gop.per, t.owedAmount || 0);
            if (pay > 0) { DTC.Economy.add(pay, 'Trả góp nợ cũ ' + t.room + ' (' + DTC.Props.short(id) + ')', 'phong'); t.owedAmount -= pay; }
            if (!t.owedAmount) t.owedMonths = 0;
            if (--t.gop.left <= 0 || !t.owedAmount) delete t.gop;
          }
        }
      }
    },

    // ----- Mục tiêu Chương 4 (chapters.js) -----
    goalDay2() {
      const b = S();
      if (!b.own) return { ok: false, text: b.buy ? 'đang sang tên' : 'chưa có dãy thứ hai' };
      const rooms = DTC.Props.of(b.own).rooms, n = rooms.filter(r => r.tenant).length;
      return { ok: b.full, text: b.full ? DTC.Props.short(b.own) + ' đã kín phòng' : DTC.Props.short(b.own) + ' ' + n + '/' + rooms.length + ' phòng' };
    },
    goalStars(id, at, label) {
      const f = v => v.toFixed(1).replace('.', ',');
      if (!id || !DTC.Props.has(id)) return { ok: false, text: label + ' chưa có' };
      const rep = DTC.Props.of(id).rep;
      return { ok: rep >= at, text: label + ' ' + f(rep) + '/' + f(at) + ' sao' };
    },
    // Tháng lời nhiều nhất trong chương (đã khép sổ): thu − chi, không tính tiền Nhà mình
    goalProfit(at) {
      const s = DTC.state, from = s.chapter.startM;
      let best = null;
      for (const h of s.history) {
        if (h.m < from) continue;
        const nha = h.by && h.by.nha ? h.by.nha[0] + h.by.nha[1] : 0;
        const net = h.income + h.spend - nha;
        if (best == null || net > best) best = net;
      }
      return { ok: best != null && best >= at, text: best == null ? 'chưa hết tháng nào' : 'tháng lời nhất ' + U.moneyShort(best) + '/' + U.moneyShort(at) };
    },
  });
})();
