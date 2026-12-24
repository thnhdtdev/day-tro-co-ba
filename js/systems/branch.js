// Dãy thứ hai (Chương 4, KICH-BAN-CHUONG-4.md mục Chọn dãy thứ hai). Bước 2A.
//   Tháng 0 Chương 4 mở Bản đồ: ba chỗ bán lại (data/props.js `sale`). Bấm một chỗ: Đi xem (mất visitHours giờ, miễn phí) →
//   thẻ thông tin (js/ui/branch-card.js). Sang lại: trả một lần, thiếu thì vay chị Hằng (tối đa loanMax). Sang tên mất `days` ngày,
//   xong thì có dãy (Props.add) với người ở sẵn đúng như thẻ đã ghi. Một ngày sau, tới dãy đó thì chủ cũ bàn giao (tình huống
//   sale.handover; chờ mình tới, trên Bản đồ có dấu "!"). Mỗi ván chỉ một dãy thứ hai, mua rồi ba chỗ kia đóng.
// state.branch = { offers: { id: { rooms: { mã phòng: độ bền }, tenants: [{ room, type, dep, poor, owe }] } }, seen: { id: true },
//                  buy: null | { id, at (ngày, Home.today), borrow, price }, own: null | id, paid (giá đã sang lại), hand: null | { id, due, sched, done },
//                  full (dãy hai đã có lúc kín phòng) }
// Người thuê có thêm: poor (sinh viên nghèo cô Liên cho ở rẻ), oldDebt (nợ từ thời chủ cũ), ramp { left, step } (lên giá dần),
//   gop { left, per } (trả góp nợ cũ). Mục tiêu chương 4 hỏi ở đây (chapters.js GOALS).
// Trọ Xanh (Bước 2C, data/props.js tx): chỉ bán khi flags.troXanh === sale.needFlag ('giu', chốt ở Chương 3 tx-sang-lai) và chú Hai còn mở,
//   giá Rival.sellPrice, đi xem không mất giờ (visitHours 0), người ở sẵn = state.rival.full (có người từng nhảy trọ từ dãy mình qua:
//   back = mã trong sổ hẻm 47, sang tên xong dựng lại đúng người đó), sao lúc nhận = sao Trọ Xanh. Sang tên xong thì hết đối thủ (Rival.sold).
//   Bàn giao c4-ban-giao-tx (giữ tên / đổi tên "Dãy Trọ Cô Ba 2"), vài ngày sau tx-tien-chu-hai (state.branch.tien { due, sched, done }).
// Bán dãy (KICH-BAN-BAN-DAY.md Bước 1): giữ đủ sell.minMonths tháng (since = tháng sang tên xong) thì bán được dãy thứ hai.
//   Anh Quân mua sell.rate × tiền đã sang lại (paid), giao ngày 1 tháng sau (sell: { id, m }, Huỷ bán được tới lúc đó).
//   Lúc giao (handOver): tiền bán vào túi, trừ nợ chị Hằng còn lại vì sang dãy này (borrow), trừ cọc người thuê (chủ mới giữ trả họ),
//   trả cọc căn tin / sân thượng, chủ mới mua nửa sổ ghi nợ quán và sell.shopRate (80%) tiền sang quán / hùn; tiền nâng cấp dãy (invest) và nâng cấp quán trong khu (QUAN) mất hết;
//   dãy rời tay (Props.remove), quán khu đó về như chưa có, dọn hàng chờ tình huống / người xin việc / tin vắng chủ của dãy đó.
//   sold: [mã dãy đã từng bán], left: { id: [người thuê lúc bán] } (Bước 2: mua lại khu cũ).
// Mua lại khu đã bán (Bước 2, data/props.js resale): sale(id) đổi chủ bán (anh Quân; Trọ Xanh: chị Diễm), giá gốc × rate, không bàn giao,
//   người ở sẵn có 1–oldMax người cũ (offer old → left[id]) chào chủ cũ lúc mình tới (greet). Bán Trọ Xanh: tháng sau chị Diễm mở Ổ Mây
//   (Rival omFrom), chú Hai ở lại bán ốc cho chủ mới (Oc other); mua lại thì Ổ Mây dời đi, chú Hai hỏi hùn lại từ đầu (Oc again).
// Bước 3: bấm Bán thì người ở lâu nhất năn nỉ (c4-ban-nan-ni, plead { id, tid, type }); hẹn xong hỏi từng người làm dãy có theo không
//   (askFollow → sell.crew { vị trí: true/false }); ngày giao người theo chờ ở hẻm 47 (crew [{ role, p, from }]), có dãy mới là về làm liền
//   (giữ vai, bậc). Người làm quán thành người quen cũ (Hire.addOld). Hàng xóm chính tiễn (c4-ban-tien, bye). Người đặc biệt khu đó:
//   chuyện đang dở thì mua lại kể từ đầu, xong rồi thì thôi. Giữ đủ 6 tháng mà tháng trước dãy lỗ: anh Quân hỏi (c4-quan-hoi, quanM).
// Sự kiện: branch:visit { id } · branch:buy { id, borrow } · branch:own { id } · branch:handover { id } · branch:farewell
//   · branch:sellAsk { id, m } · branch:sellCancel { id } · branch:sold { id, net, q }
(function () {
  const U = DTC.util;
  const P = () => DTC.data.props;
  const S = () => DTC.state.branch;
  const today = () => DTC.state.time.m * 30 + DTC.state.time.day;
  const r50 = v => Math.round(v / 50000) * 50000;
  // Người từng nhảy trọ qua Trọ Xanh, giờ mình lại làm chủ
  // Quán theo khu đi theo dãy: bán dãy thì quán về như chưa có (gọi newGame rồi afterLoad, đúng thứ tự)
  const QUAN = { kcn: ['Quan', 'QuanLau', 'QuanStaff'], dh: ['Cafe', 'CafeStaff'], tt: ['Cantin', 'CantinStaff', 'CantinRoof'], tx: ['Oc', 'OcStaff'] };
  // Tiền đã nâng một món quán (levels[0] là cấp gốc)
  const upSpent = M => M && M.ups ? M.ups.reduce((a, it) => a + it.levels.slice(1, M.lv(it.id) + 1).reduce((b, l) => b + (l.price || 0), 0), 0) : 0;
  const REUNION = ['Ủa, lại là chủ trọ cũ hả? Duyên ghê!', 'Hồi đó em bỏ {room} qua đây, giờ vòng vô tay anh chị lại…', 'Chủ cũ thành chủ mới, em hết đường nhảy rồi ha!'];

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
    // Trọ Xanh: giữ tên (người thuê cũ +5) · đổi tên (−3, sao tính lại từ hẻm 47 × 0,8)
    giuTen(ts) { for (const t of ts) t.happy = U.clamp(t.happy + 5, 0, 100); },
    doiTen(ts) {
      for (const t of ts) t.happy = U.clamp(t.happy - 3, 0, 100);
      const s = DTC.state, C = DTC.CONFIG.rep, home = DTC.Props.of(P().home), stars = Math.round(home.rep * 0.8 * 100) / 100;
      s.reviews = [];
      for (let i = 0; i < C.seedReviews; i++) s.reviews.push({ stars, by: 'cu', m: -1, weight: 1 });
      s.repMod = 0;
      DTC.Reputation.recalc();
      DTC.emit('rep:change', { rep: s.rep });
      DTC.Props.rename(DTC.Props.cur, 'Dãy Trọ Cô Ba 2', 'Cô Ba 2');
    },
  };

  DTC.module('Branch', {
    newGame(s) { s.branch = { offers: {}, seen: {}, buy: null, own: null, hand: null, full: false, since: null, borrow: 0, sell: null, sold: [], left: {}, back: [], greet: null, crew: [], plead: null, bye: null, quanM: -99 }; },
    afterLoad(s) {
      if (!s.branch) this.newGame(s);
      const b = s.branch;
      if (b.own && b.since == null) b.since = s.time.m - P().sell.minMonths;     // ván cũ không ghi tháng sang tên: coi như vừa đủ 6 tháng
      if (b.borrow == null) b.borrow = 0;
      if (b.sell === undefined) b.sell = null;
      if (!b.sold) b.sold = [];
      if (!b.left) b.left = {};
      if (!b.back) b.back = [];
      if (b.greet === undefined) b.greet = null;
      if (!b.crew) b.crew = [];
      if (b.plead === undefined) b.plead = null;
      if (b.bye === undefined) b.bye = null;
      if (b.quanM == null) b.quanM = -99;
      if (b.sell && b.sell.id !== b.own) b.sell = null;
    },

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
      return Object.keys(P().list).filter(id => {
        const x = P().list[id].sale;
        if (!x) return false;
        if (x.needFlag) return this.resold(id) ? DTC.Rival.om && DTC.Rival.open                // mình từng bán Trọ Xanh: chị Diễm (Ổ Mây) bán lại
          : DTC.state.flags.troXanh === x.needFlag && DTC.Rival.open;                          // Trọ Xanh: chú Hai còn giữ chờ mình
        return true;
      });
    },
    // Khu mình từng bán (mua lại thì chủ bán khác, giá cao hơn)
    resold(id) { return !!(DTC.state && DTC.state.branch && (S().sold || []).includes(id)); },
    sale(id) {
      const x = P().list[id];
      if (!x || !x.sale) return null;
      if (!this.resold(id)) return x.sale;
      const R = P().resale, o = id === 'tx' ? R.tx : R;
      return Object.assign({}, x.sale, { owner: o.owner, ownerName: o.ownerName, why: o.why, line: o.line, handover: null, resold: true,
        seed: Object.assign({}, x.sale.seed, { poor: 0, owe: null }) });
    },
    // Giá sang lại (Trọ Xanh: giá chú Hai chốt ở Chương 3, đã bắt tay thì giá người nhà). Mua lại khu đã bán: giá gốc × resale.rate
    price(id) {
      const x = this.sale(id);
      if (!x) return 0;
      if (!x.resold) return x.needFlag ? DTC.Rival.sellPrice : x.price;
      const base = x.needFlag ? DTC.data.rival.ch3.price : x.price;
      return Math.round(base * P().resale.rate / 1e6) * 1e6;
    },
    // Đi xem mất mấy giờ (Trọ Xanh cùng hẻm: 0)
    visitHours(id) { const x = P().list[id]; return x && x.visitHours != null ? x.visitHours : P().buy.visitHours; },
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
      const n = x.needFlag && !x.resold ? U.clamp(DTC.state.rival.full || sd.n, 1, ids.length) : sd.n;      // Trọ Xanh: đúng số phòng đang có người
      const used = (sd.owe ? [sd.owe] : []).concat(pick).slice(0, n);
      const tenants = used.map((room, i) => ({ room, type: U.pick(sd.types), dep: U.chance(sd.dep), poor: i < (sd.poor || 0) || undefined, owe: room === sd.owe || undefined }));
      const L = x.resold ? b.left[id] || [] : [];
      if (L.length) {                                    // mua lại khu cũ: vài người thuê hồi đó còn ở
        const k = Math.min(L.length, tenants.length, U.int(1, P().resale.oldMax));
        const pick2 = L.map((t, j) => [U.random(), j]).sort((a, c) => a[0] - c[0]).slice(0, k).map(p => p[1]);
        pick2.forEach((j, i) => { tenants[i].old = j; tenants[i].type = L[j].type; });
      }
      if (x.needFlag && !x.resold) {                     // người từng nhảy trọ từ dãy mình qua Trọ Xanh (sổ hẻm 47, mới nhất trước, tối đa 2)
        const went = (DTC.Props.of(P().home).book || []).filter(t => t.reason === 'troXanh' && !t.returned).slice(-2).reverse();
        went.slice(0, tenants.length).forEach((t, i) => { tenants[i].back = t.id; tenants[i].type = t.type; });
      }
      return (b.offers[id] = { rooms, tenants });
    },
    // Những con số cho thẻ thông tin
    facts(id) {
      const x = P().list[id], sale = this.sale(id), o = this.offer(id);
      const base = x.house.rentBase || Math.round(DTC.CONFIG.rent.base * DTC.BigEvents.priceMul / 50000) * 50000;   // Trọ Xanh: như hẻm 47 (metro)
      const durs = Object.values(o.rooms), n = durs.length;
      const types = {};
      for (const t of o.tenants) types[t.type] = (types[t.type] || 0) + 1;
      return {
        name: x.name, short: x.short, sale, rooms: n, floors: 2, dur: Math.round(durs.reduce((a, v) => a + v, 0) / n),
        live: o.tenants.length, types, poor: o.tenants.filter(t => t.poor).length, owe: o.tenants.find(t => t.owe),
        fair: base, full: base * n, deposits: o.tenants.filter(t => t.dep).length * base, price: this.price(id),
        back: o.tenants.filter(t => t.back).length, old: o.tenants.filter(t => t.old != null).length,
        rep: sale.needFlag && !sale.resold ? DTC.Rival.rep : P().list[id].rep,
      };
    },

    // ----- Đi xem / sang lại -----
    get canGo() { return !!DTC.state && DTC.Game.running && !DTC.state.time.waiting && !DTC.state.monthEnd && !DTC.Props.traveling; },
    visit(id) {
      if (!this.status(id) || !this.canGo) return false;
      this.offer(id);
      S().seen[id] = true;
      DTC.Props.pass(this.visitHours(id));
      DTC.emit('branch:visit', { id });
      return true;
    },
    // Vay chị Hằng phần thiếu: chừa keep trong túi, vay tối đa loanMax
    loanAmount(id) {
      const B = P().buy, price = this.price(id), spare = Math.floor(Math.max(0, DTC.state.money - B.keep) / 1e6) * 1e6;
      const ownPart = Math.max(price - B.loanMax, Math.min(price, spare));
      return Math.max(0, price - ownPart);
    },
    check(id, loan) {
      if (this.status(id) !== 'sale') return { ok: false, why: S().own ? 'Đã có dãy thứ hai' : 'Không còn bán' };
      const price = this.price(id), need = loan ? price - this.loanAmount(id) : price;
      if (DTC.state.money < need) return { ok: false, why: 'Còn thiếu ' + U.money(need - DTC.state.money), poor: true };
      return { ok: true, need };
    },
    buy(id, loan) {
      const c = this.check(id, loan);
      if (!c.ok) return c;
      const s = DTC.state, x = P().list[id], borrow = loan ? this.loanAmount(id) : 0;
      DTC.Economy.add(-(this.price(id) - borrow), 'Sang lại dãy trọ ' + x.name, 'day2', false, id);
      if (borrow > 0) { s.debt += borrow; DTC.emit('debt:change', { paid: 0, debt: s.debt }); }
      S().buy = { id, at: today() + P().buy.days, borrow, price: this.price(id) };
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
      const f = b.tien;                                    // Trọ Xanh: tiễn chú Hai vài ngày sau bàn giao (mình đứng trong hẻm)
      if (f && !f.done) {
        if (f.sched && !DTC.Situations.waiting('tx-tien-chu-hai')) f.sched = false;
        if (!f.sched && today() >= f.due && DTC.Props.inAlley && DTC.Render.where === 'day') {
          f.sched = true;
          DTC.Situations.schedule('tx-tien-chu-hai', null, null, DTC.state.time.day + DTC.state.time.t + 0.05);
        }
      }
      if (b.own && !b.full && DTC.Props.of(b.own).rooms.every(r => r.tenant)) b.full = true;
      this.quanCheck();
      const gr = b.greet;                                  // mua lại khu cũ: người thuê hồi đó chào lúc mình tới
      if (gr && DTC.Props.cur === gr.id && DTC.Render.where === 'day') {
        b.greet = null;
        gr.tids.forEach((tid, i) => setTimeout(() => { if (DTC.Tenants.get(tid)) DTC.People.say(tid, U.pick(P().resale.greet)); }, 1200 + i * 1600));
      }
    },
    // Chú Hai còn ở Trọ Xanh (chưa tiễn): đứng cổng trong cảnh Trọ Xanh
    get chuHaiHere() { const b = DTC.state && DTC.state.branch; return !!b && b.own === 'tx' && !(b.tien && b.tien.done); },
    // Sang tên xong: có dãy, phòng và người ở sẵn đúng như thẻ
    finish() {
      const b = S(), id = b.buy.id, o = this.offer(id), m = DTC.state.time.m, tx = !!this.sale(id).needFlag, again = this.resold(id), L = b.left[id] || [], greet = [];
      b.paid = b.buy.price || this.price(id);              // giá sang lại (tab Tài sản)
      b.borrow = b.buy.borrow || 0;                        // vay chị Hằng lúc sang (bán dãy: trừ phần còn nợ)
      b.since = DTC.state.time.m;                          // giữ đủ 6 tháng mới bán
      b.buy = null;
      const book = DTC.Props.of(P().home).book || [];
      if (!DTC.Props.add(id, tx && !again ? { rep: Math.round(DTC.Rival.rep * 100) / 100 } : {})) return;
      b.own = id;
      DTC.Props.run(id, () => {
        for (const r of DTC.state.rooms) if (o.rooms[r.id] != null) r.durability = o.rooms[r.id];
        for (const x of o.tenants) {
          if (!DTC.House.get(x.room) || DTC.House.get(x.room).tenant) continue;
          const v = DTC.Viewing.seed(x.room, x.type), fair = DTC.House.fairPrice(x.room, true);
          const old = x.back ? book.find(t => t.id === x.back) : x.old != null ? L[x.old] : null;   // người từng nhảy trọ qua Trọ Xanh / người thuê hồi mình làm chủ
          if (old) Object.assign(v, { name: old.name, call: old.call, gender: old.gender, type: old.type, age: old.age, traits: (old.traits || []).slice(), look: old.look });
          const rent = x.poor ? Math.max(800000, r50(fair - 500000)) : tx ? r50(fair * U.rand(0.85, 0.9)) : r50(fair * U.rand(0.9, 1));   // Trọ Xanh rẻ hơn 15%
          const t = DTC.Tenants.add({
            id: v.id, name: v.name, call: v.call, gender: v.gender, type: v.type, age: v.age, room: x.room, rent,
            traits: v.traits, look: v.look, intro: v.intro, registered: true, sinceDay: 1,
            happy: x.owe ? 45 : x.poor ? 62 : old ? 50 : U.int(52, 70), deposit: x.dep ? rent : 0, owedMonths: x.owe ? 2 : 0,
          });
          t.since = m - U.int(2, 18);
          if (x.poor) t.poor = true;
          if (x.owe) t.oldDebt = true;
          if (old && x.back) { t.since = old.to; t.wasMine = old.room; old.returned = 'troXanh'; }   // sổ hẻm 47: thôi hẹn quay lại
          if (old && x.old != null) { t.since = old.since != null ? old.since : t.since; t.oldMine = true; greet.push(t.id); }
        }
      });
      if (tx) DTC.Rival.sold();                         // hết đối thủ: chú Hai thôi giành khách, thôi rủ người thuê nhảy trọ
      DTC.People.rebuild();                              // run() thêm người thuê: người trong cảnh đang đứng dựng lại cho đúng
      this.crewIn(id);                                   // người làm dãy cũ chờ ở hẻm 47: về làm liền
      if (again) {                                       // mua lại khu cũ: không bàn giao; người cũ chào lúc mình tới
        b.hand = null;
        if (tx) { b.tien = { due: 0, sched: false, done: true }; if (DTC.state.rival) { DTC.state.rival.om = false; DTC.state.rival.omFrom = null; } if (DTC.Oc) DTC.Oc.again(); }
        b.greet = greet.length ? { id, tids: greet } : null;
        delete b.left[id];
        if (!b.back.includes(id)) b.back.push(id);
        DTC.emit('branch:own', { id, again: true });
        return;
      }
      b.hand = { id, due: today() + 1, sched: false, done: false };
      DTC.emit('branch:own', { id });
    },

    // Tình huống bàn giao: { c4: 'giuRe' | 'lenDan' | 'lenLien' | 'xoaNo' | 'traGop' | 'doiDon' | 'suaNgay' | 'suaTuTu' | 'ke' }
    sitEffect(e) {
      if (!e.c4) return false;
      if (e.c4 === 'banVan') { const pl = S().plead; S().plead = null; if (pl) this.sell(pl.id); return true; }
      if (e.c4 === 'banGiu') {                          // người năn nỉ +plus, cả dãy +2 (chạy trên dãy đó: Situations.within)
        const pl = S().plead, N = P().sell.plus;
        S().plead = null;
        for (const t of DTC.Tenants.list()) t.happy = U.clamp(t.happy + (pl && t.id === pl.tid ? N : 2), 0, 100);
        DTC.emit('branch:keep', { id: pl && pl.id });
        return true;
      }
      if (e.c4 === 'tien2') {                           // tiễn: thân hàng xóm chính khu đó (mua lại khu đó vẫn nhớ)
        const b = S(), id = b.bye && b.bye.id, T = id && P().sell.tien[id];
        b.bye = null;
        if (T && DTC.Locals && DTC.Locals.is(T.face)) { const L = DTC.state.locals; L.close[T.face] = U.clamp(DTC.Locals.close(T.face) + P().sell.tien.close, 0, 100); }
        return true;
      }
      if (e.c4 === 'quanXem') { const id = S().own; setTimeout(() => DTC.emit('branch:askSell', { id }), 0); return true; }
      if (e.c4 === 'quanGiu') return true;
      if (e.c4 === 'tien') {                            // tiễn chú Hai: { c4: 'tien', all: n } người thuê hai dãy +n
        if (e.all) for (const id of DTC.Props.owned) for (const t of Object.values(DTC.Props.of(id).tenants || {})) t.happy = U.clamp(t.happy + e.all, 0, 100);
        const f = S().tien;
        if (f && !f.done) { f.done = true; DTC.emit('branch:farewell', {}); }
        return true;
      }
      const f = FX[e.c4];
      if (f) f(DTC.Tenants.list());
      const h = S().hand;
      if (h && !h.done) {
        h.done = true;
        DTC.emit('branch:handover', { id: h.id });
        if (this.sale(h.id).needFlag) {
          S().tien = { due: today() + U.int(2, 3), sched: false, done: false };
          const back = DTC.Tenants.list().find(t => t.wasMine);              // người từng nhảy trọ gặp lại chủ cũ
          if (back) setTimeout(() => DTC.People.say(back.id, U.pick(REUNION).replace('{room}', back.wasMine)), 1200);
        }
      }
      return true;
    },

    // Đầu tháng: tới ngày giao dãy đã bán thì giao; lên giá dần, trả góp nợ cũ (người ở mọi dãy)
    monthStart() {
      if (!DTC.Props.ready) return;
      const sl = S().sell;
      if (sl && DTC.state.time.m >= sl.m) this.handOver();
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

    // ----- Bán dãy (KICH-BAN-BAN-DAY.md Bước 1) -----
    get selling() { return DTC.state && DTC.state.branch ? S().sell : null; },
    // Đã giữ dãy thứ hai mấy tháng (tính từ tháng sang tên xong)
    monthsOwned() { const b = S(); return b.own && b.since != null ? DTC.state.time.m - b.since : 0; },
    // Bán được chưa: { ok, why, left (tháng còn phải chờ) }
    canSell(id = S().own) {
      const b = S(), need = P().sell.minMonths;
      if (!id || b.own !== id) return { ok: false, why: 'Không phải dãy thứ hai của mình' };
      if (b.sell) return { ok: false, why: 'Đã hẹn bán, giao ngày 1 tháng sau' };
      const left = need - this.monthsOwned();
      if (left > 0) return { ok: false, left, why: 'Còn ' + left + ' tháng nữa mới bán được (giữ đủ ' + need + ' tháng)' };
      return { ok: true };
    },
    // Tiền đã nâng cấp dãy (phòng, đồ chung, bộ nội thất, gộp căn hộ), trừ phần dãy có sẵn lúc nhận: mất khi bán
    invest(id = S().own) {
      if (!id || !DTC.Props.has(id)) return 0;
      const UP = DTC.data.upgrades, line = (L, k) => L.find(l => l.id === k);
      const lvSum = (l, lv) => l ? l.levels.slice(0, lv).reduce((a, x) => a + (x.price || 0), 0) : 0;
      const roomSum = rooms => rooms.reduce((a, r) => a + Object.entries(r.levels || {}).reduce((b, [k, lv]) => b + lvSum(line(UP.room, k), lv), 0), 0);
      return DTC.Props.run(id, () => {
        const s = DTC.state;
        let v = roomSum(s.rooms) - roomSum(DTC.House.freshRooms(s.built));
        for (const r of s.rooms) v += r.setPaid || 0;
        for (const [k, x] of Object.entries(s.shared || {})) v += lvSum(line(UP.shared, k), (x && x.level) || 0);
        v += DTC.Apts.list().filter(a => a.stage === 'done').length * DTC.data.apts.cost;
        return Math.max(0, Math.round(v));
      });
    },
    // Quán trong khu của dãy (nếu đang có): { name, lost (tiền đã bỏ vào: sang / hùn + nâng cấp), buy (tiền sang quán / hùn: chủ mới mua lại shopRate), coc (cọc được trả), tab (sổ ghi nợ) }
    shopOf(id = S().own) {
      if (id === 'kcn' && DTC.Quan && DTC.Quan.own) {
        const Q = DTC.Quan, L = DTC.QuanLau, lau = L && L.st.built ? DTC.data.quan.com.lau.price + upSpent(L) : 0;
        return { name: Q.data.name, lost: Q.data.buy.price + Q.spent + lau, buy: Q.data.buy.price, coc: 0, tab: Q.tabTotal || 0 };
      }
      if (id === 'dh' && DTC.Cafe && DTC.Cafe.own) { const C = DTC.Cafe; return { name: C.data.name, lost: C.data.buy.price + C.spent, buy: C.data.buy.price, coc: 0, tab: 0 }; }
      if (id === 'tt' && DTC.Cantin && DTC.Cantin.own) {
        const C = DTC.Cantin, R = DTC.CantinRoof, roof = R && R.rented;
        return { name: C.data.name + (roof ? ' + sân thượng' : ''), lost: C.spent + (roof ? R.data.build + R.spent : 0), buy: 0, coc: C.deposit + (roof ? R.deposit : 0), tab: 0 };
      }
      if (id === 'tx' && DTC.Oc && DTC.Oc.own) {
        const O = DTC.Oc;
        return { name: O.data.name, lost: (O.hun ? O.st.paid : 0) + O.spent, buy: O.hun ? O.st.paid || 0 : 0, coc: 0, tab: O.hun ? O.tabTotal || 0 : 0 };
      }
      return null;
    },
    // Báo giá bán (hộp anh Quân; lúc giao tính lại): { price, debt, deps, coc, tab, shopBack (chủ mới mua lại quán), net, invest, shop (lost đã trừ shopBack), owed, people }
    quote(id = S().own) {
      const s = DTC.state, b = S(), Sl = P().sell, r = v => Math.round(v / 100000) * 100000;
      const price = r((b.paid || this.price(id)) * Sl.rate);
      const debt = Math.min(s.debt || 0, b.borrow || 0);
      const T = DTC.Props.run(id, () => DTC.Tenants.list());
      const deps = T.reduce((a, t) => a + (t.deposit || 0), 0), owed = T.reduce((a, t) => a + (t.owedAmount || 0), 0);
      const shop = this.shopOf(id), coc = shop ? shop.coc : 0, tab = shop ? r(shop.tab * Sl.tabRate) : 0;
      const shopBack = shop && shop.buy ? r(shop.buy * Sl.shopRate) : 0;
      if (shop) shop.lost = Math.max(0, shop.lost - shopBack);
      return { id, price, debt, deps, coc, tab, shopBack, owed, people: T.length, invest: this.invest(id), shop, net: price - debt - deps + coc + tab + shopBack };
    },
    // Hẹn bán: giao ngày 1 tháng sau
    sell(id = S().own) {
      const c = this.canSell(id);
      if (!c.ok) return c;
      S().sell = { id, m: DTC.state.time.m + 1, at: DTC.state.time.m };
      DTC.emit('branch:sellAsk', { id, m: S().sell.m });
      return { ok: true };
    },
    cancelSell() {
      const sl = S().sell;
      if (!sl) return false;
      S().sell = null;
      DTC.emit('branch:sellCancel', { id: sl.id });
      return true;
    },
    // Ngày 1 tháng hẹn: giao dãy cho chủ mới
    handOver() {
      const s = DTC.state, b = S(), id = b.sell && b.sell.id;
      if (!id || b.own !== id || !DTC.Props.has(id)) { b.sell = null; return false; }
      const q = this.quote(id), name = DTC.Props.title(id), E = DTC.Economy;
      // Người thuê lúc bán (mua lại sau này còn vài người chào chủ cũ)
      b.left[id] = DTC.Props.run(id, () => DTC.Tenants.list().filter(t => !t.special && !t.specialOf).map(t => ({ name: t.name, call: t.call, gender: t.gender, type: t.type, age: t.age, traits: (t.traits || []).slice(), look: t.look, since: t.since })));
      // Người làm dãy chịu theo: chờ ở hẻm 47 (Bước 3). Người làm quán: người quen cũ (Hire.old). Người đặc biệt khu đó
      const crew = (b.sell && b.sell.crew) || {}, went = [];
      DTC.Props.run(id, () => { for (const role of DTC.Staff.ids()) if (crew[role]) { const x = Object.assign({}, DTC.Staff.get(role)); for (const k of ['days', 'skipDay', 'goodUntil', 'quitAt']) delete x[k]; b.crew.push({ role, p: x, from: id }); went.push(x.call); } });
      const olds = this.shopStaff(id);
      if (olds.length && DTC.Hire.addOld) DTC.Hire.addOld(olds, id);
      this.specialStop(id);
      // Đang đứng ở dãy đó (hay trong quán khu đó): về hẻm 47 trước
      if (DTC.Props.cur === id) DTC.Props.go(P().home);
      if (DTC.Render && DTC.Render.where !== 'day' && DTC.Render.where !== 'home' && DTC.Render.where !== 'trong') DTC.Render.go('day');
      E.add(q.price, 'Bán dãy trọ ' + name + ' cho chủ mới (anh Quân môi giới)', 'day2', false, id);
      if (q.debt > 0) {                                     // nợ chị Hằng vì sang dãy này: trừ thẳng vào tiền bán
        E.add(-q.debt, 'Trả nợ chị Hằng (vay lúc sang ' + DTC.Props.short(id) + ')', 'no');
        s.debt = Math.max(0, s.debt - q.debt);
        DTC.emit('debt:change', { paid: q.debt, debt: s.debt });
      }
      if (q.deps > 0) E.add(-q.deps, 'Giao tiền cọc ' + q.people + ' người thuê cho chủ mới', 'day2', false, id);
      if (q.shopBack > 0) E.add(q.shopBack, 'Chủ mới mua lại ' + q.shop.name.toLowerCase() + ' (' + Math.round(P().sell.shopRate * 100) + '% tiền sang quán)', 'quan', false, id);
      if (q.tab > 0) E.add(q.tab, 'Chủ mới mua lại sổ ghi nợ ' + q.shop.name.toLowerCase(), 'quan', false, id);
      if (id === 'tt' && DTC.Cantin && DTC.Cantin.own) {    // ban quản lý toà trả cọc căn tin, sân thượng
        if (DTC.CantinRoof) DTC.CantinRoof.release();
        E.add(DTC.Cantin.data.rent.deposit, DTC.Cantin.data.short + ': ban quản lý toà trả lại cọc', 'quan', false, id);
      }
      this.resetShop(id);
      this.forget(id);
      if (id === 'tx' && s.rival) { s.rival.sold = false; s.rival.leftM = s.time.m; s.rival.omFrom = s.time.m + 1; }   // Trọ Xanh về tay chị Diễm: tháng sau Ổ Mây mở (rival.js ch4Month)
      DTC.Props.remove(id);
      Object.assign(b, { own: null, full: false, hand: null, tien: null, since: null, borrow: 0, paid: 0, sell: null, plead: null });
      delete b.offers[id];
      delete b.seen[id];
      if (!b.sold.includes(id)) b.sold.push(id);
      DTC.People.rebuild();
      if (DTC.ShopTasks && DTC.ShopTasks.sync) DTC.ShopTasks.sync();
      b.bye = { id };
      DTC.emit('branch:sold', { id, net: q.net, q, crew: went, olds: olds.map(x => x.call) });
      return true;
    },
    // ----- Bước 3: năn nỉ, người làm đi theo, tiễn, anh Quân hỏi -----
    // Bấm Bán ở hộp anh Quân: người ở lâu nhất dãy đó năn nỉ trước (không còn ai thì hẹn bán luôn)
    sellAsk(id = S().own) {
      const c = this.canSell(id);
      if (!c.ok) return c;
      const t = DTC.Props.run(id, () => DTC.Tenants.list().filter(o => o.leavingAt == null && !o.specialOf).sort((a, b) => a.since - b.since)[0] || null);
      const x = DTC.data.situations.find(z => z.id === 'c4-ban-nan-ni');
      if (!t || !x) return this.sell(id);
      S().plead = { id, tid: t.id, type: t.type };
      DTC.Props.run(id, () => DTC.Situations.trigger(x, DTC.Tenants.get(t.id), null, { inst: { prop: id } }));
      return { ok: true, plead: true };
    },
    // Người làm dãy id (hỏi có theo không): [{ role, call, name, tier, look, mood }]
    staffOf(id = S().own) {
      if (!id || !DTC.Props.has(id)) return [];
      return DTC.Props.run(id, () => DTC.Staff.ids().map(role => { const x = DTC.Staff.get(role); return { role, call: x.call, self: x.self, roleName: DTC.Staff.info(role).name, tier: x.tier, look: x.look, mood: x.mood, known: x.known }; }));
    },
    // Rủ người làm vị trí role theo: true = chịu theo. Ghi vào sell.crew (Huỷ bán thì bỏ)
    askFollow(role, want = true) {
      const sl = S().sell;
      if (!sl) return false;
      const x = this.staffOf(sl.id).find(o => o.role === role);
      if (!x) return false;
      const F = P().sell.follow, sour = DTC.Props.run(sl.id, () => !!(DTC.Staff.get(role) || {}).sour);
      const yes = !!want && (!!x.known || U.chance((F[x.mood] != null ? F[x.mood] : F.thuong) - (sour ? F.sour : 0)));
      (sl.crew = sl.crew || {})[role] = yes;
      DTC.emit('branch:follow', { role, call: x.call, yes, want });
      return yes;
    },
    // Người làm đang chờ ở hẻm 47 (đã bán dãy, chưa có dãy mới)
    get crew() { return DTC.state && DTC.state.branch ? S().crew || [] : []; },
    // Có dãy mới: người chờ về làm (vị trí đã có người thì người chờ thay; giữ bậc, lương, tính cách)
    crewIn(id) {
      const b = S();
      if (!b.crew || !b.crew.length) return;
      const came = [];
      DTC.Props.run(id, () => {
        for (const c of b.crew) {
          if (DTC.Staff.hired(c.role)) DTC.Staff.fire(c.role);
          const r = DTC.Staff.hire(c.role, Object.assign({}, c.p, { lvM: DTC.state.time.m }));
          if (r.ok) came.push(c.p.call);
        }
      });
      b.crew = [];
      if (came.length) DTC.emit('branch:crew', { id, came });
    },
    // Người làm các quán trong khu id (trừ người thuê làm thêm, chị Lụa): thành người quen cũ
    shopStaff(id) {
      const out = [];
      for (const n of QUAN[id] || []) {
        const M = DTC[n];
        if (!M || !M.ids || !M.get || n === 'Quan' || n === 'Cafe' || n === 'Cantin' || n === 'Oc' || n === 'QuanLau' || n === 'CantinRoof') continue;
        for (const role of M.ids()) { const x = M.get(role); if (x && !x.tenant && !x.lua) out.push(Object.assign({}, x, { role })); }
      }
      return out;
    },
    // Người đặc biệt khu id: chuyện đang dở thì dừng, mua lại kể từ đầu; xong rồi (hoặc đã ghé mà không ở) thì thôi
    specialStop(id) {
      const sp = DTC.state.specials, d = DTC.Specials && DTC.Specials.ofArea(id);
      if (!sp || !d) return;
      const t = DTC.Props.run(id, () => DTC.Tenants.list().find(o => o.special && o.special.id === d.id));
      if (sp.seen[d.id] == null || (t && !t.special.done)) { delete sp.seen[d.id]; delete sp.told[d.id]; }
      delete sp.areaAt[id];
    },
    // Ngày giao (bấm Đóng hộp Đã giao): hàng xóm chính khu đó tiễn
    farewell() {
      const b = S(), bye = b.bye, x = DTC.data.situations.find(z => z.id === 'c4-ban-tien');
      if (!bye || !x || !P().sell.tien[bye.id] || (bye.id === 'tx' && !(DTC.Oc && DTC.Oc.other))) { b.bye = null; return false; }   // Trọ Xanh: chú Hai còn bán ốc mới tiễn
      DTC.Situations.trigger(x, null, null, {});
      return true;
    },
    get tienLook() { const b = S(), t = b.bye && P().sell.tien[b.bye.id]; return DTC.Looks.fixed(t ? t.face : 'anhQuan'); },
    // Anh Quân hỏi: đủ 6 tháng, chưa hẹn bán, tháng trước dãy lỗ, cách lần hỏi trước every tháng (mỗi ngày xét, hẹn từ ngày 2)
    lastNet(id = S().own) {
      const h = DTC.state.history, last = h && h[h.length - 1];
      if (!last || last.m !== DTC.state.time.m - 1 || !last.byProp || !last.byProp[id]) return null;
      const v = last.byProp[id];
      return Array.isArray(v) ? v[0] + v[1] : v.income != null ? v.income + v.spend : null;
    },
    quanCheck() {
      const b = S(), m = DTC.state.time.m, d = DTC.state.time.day;
      if (!b.own || b.sell || b.buy || d < 2 || m - b.quanM < P().sell.quanHoi.every || !this.canSell(b.own).ok) return;
      if (DTC.Situations.waiting('c4-quan-hoi') || DTC.state.time.waiting) return;
      const net = this.lastNet(b.own);
      if (net == null || net >= 0) return;
      b.quanM = m;
      DTC.Situations.schedule('c4-quan-hoi', null, null, d + DTC.state.time.t + U.rand(0.1, 0.4));
    },
    // Chữ tình huống {ban:…}
    text(f) {
      const b = S(), m = U.moneyShort, T = b.bye && P().sell.tien[b.bye.id];
      switch (f) {
        case 'nanni': { const pl = P().sell.plead, k = b.plead && b.plead.type; return pl[k] || pl.chung; }
        case 'tienAi': return T ? T.who : 'Hàng xóm';
        case 'tienSay': return T ? T.say : '';
        case 'tienCam': return T ? T.thank : 'Dạ cảm ơn';
        case 'day': return b.own ? DTC.Props.title(b.own) : 'dãy';
        case 'lo': { const n = b.own ? this.lastNet(b.own) : null; return n != null ? m(-n) : ''; }
        case 'gia': return b.own ? m(this.quote(b.own).price) : '';
      }
      return '';
    },

    // Quán khu đó về như chưa có (tiền nâng cấp mất, người làm quán nghỉ)
    resetShop(id) {
      const s = DTC.state, L = QUAN[id];
      if (!L) return;
      const oc = id === 'tx' && s.oc ? { own: !!s.oc.mode, ended: s.oc.ended, chuGone: s.oc.chuGone } : null;
      for (const n of L) { const M = DTC[n]; if (M && M.newGame) M.newGame(s); }
      for (const n of L) { const M = DTC[n]; if (M && M.afterLoad) M.afterLoad(s); }
      if (oc) {                                            // Trọ Xanh: quán đã đóng thì chảo vẫn treo; đang bán thì chú Hai ở lại bán cho chủ mới
        if (oc.ended) Object.assign(s.oc, { ended: oc.ended, chuGone: oc.chuGone });
        else if (oc.own) s.oc.other = s.time.m;
      }
      DTC.emit('branch:shopReset', { id });
    },
    // Dọn những gì còn hẹn ở dãy đó: tình huống, người xin việc, tin / cuộc gọi vắng chủ, quán chị Lụa, mùa khu
    forget(id) {
      const s = DTC.state;
      if (s.sit) {
        s.sit.queue = s.sit.queue.filter(q => q.prop !== id);
        if (s.sit.pending) s.sit.pending = s.sit.pending.filter(q => q.prop !== id);
      }
      if (s.hire) {
        for (const k of Object.keys(s.hire.hunts || {})) if ((s.hire.hunts[k].prop || '') === id || k.startsWith(id + ':')) delete s.hire.hunts[k];
        s.hire.cands = (s.hire.cands || []).filter(c => c.prop !== id);
      }
      if (s.away) {
        delete s.away.log[id];
        s.away.wait = (s.away.wait || []).filter(w => w.prop !== id);
        if (s.away.offer && s.away.offer.prop === id) s.away.offer = null;
      }
      const sp = s.specials;
      if (sp) for (const k of ['stalls', 'fans', 'refs']) if (Array.isArray(sp[k])) sp[k] = sp[k].filter(x => !x || x.prop !== id);
      if (s.areas) delete s.areas[id];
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
    // Tháng lời nhiều nhất trong chương (đã khép sổ): thu − chi, không tính tiền Nhà mình, tiền bán dãy
    bestProfit() {
      const s = DTC.state, from = s.chapter.startM;
      let best = null;
      for (const h of s.history) {
        if (h.m < from) continue;
        const nha = h.by && h.by.nha ? h.by.nha[0] + h.by.nha[1] : 0;
        const sale = h.by && h.by.day2 ? h.by.day2[0] : 0;            // tiền bán dãy (KICH-BAN-BAN-DAY.md) không tính là lời
        const net = h.income + h.spend - nha - sale;
        if (best == null || net > best) best = net;
      }
      return best;
    },
    goalProfit(at) {
      const best = this.bestProfit();
      return { ok: best != null && best >= at, text: best == null ? 'chưa hết tháng nào' : 'tháng lời nhất ' + U.moneyShort(best) + '/' + U.moneyShort(at) };
    },
  });
})();
