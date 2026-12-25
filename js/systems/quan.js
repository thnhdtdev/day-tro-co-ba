// Quán theo khu (KICH-BAN-QUAN.md). Bước 1A: quán cơm công nhân ở KCN Bến Lúa. Dữ liệu: data/quan.js.
//   Sang quán: có dãy KCN đủ buy.afterMonths tháng, đứng ở KCN từ ngày buy.day thì dì Năm hỏi (q-di-nam, mỗi tháng một lần).
//   "Để con suy nghĩ" quá buy.maxAsk lần thì dì sang cho người khác (gone). Sang rồi: bấm mặt tiền quán trên cảnh KCN là vào trong
//   (js/ui/quan-panel.js, cảnh js/gfx/quan-scene.js). Chưa đủ người làm: mình phải đứng trong quán thì quán mới bán,
//   ra ngoài là đóng cửa (mặt tiền kéo cửa cuốn). Bước 2B: có Phụ bếp + Thu ngân (hoặc mã QR) thì người làm bán giùm lúc vắng chủ
//   (awaySell, khách × awayMul, không vẽ cảnh), Phụ bếp tự đặt hàng mỗi tối (staffOrder).
//   Tiền: mỗi phần bán vào sổ nhóm 'quan' (gộp dòng trong ngày). Nguyên liệu mình tự nhập (người dùng muốn; có người làm thì họ lo):
//   đặt hôm nay sáng mai 6 giờ giao, hoặc chạy chợ mua liền đắt hơn 20%. Kho theo lô { n, d (ngày về) }, lấy lô cũ trước, quá hạn thì hư bỏ.
// state.quan = { id: null | 'com', lvl, since (tháng sang quán), asks (số lần "để suy nghĩ"), askedM (tháng đã hỏi), gone,
//                seenSince: { dãy: tháng đầu tiên thấy mình có dãy đó }, day: { n, rev, cost, lost, late, het, spoil }, total: { n, rev },
//                stock: { món: [{ n, d }] }, order: { items: { món: n }, cost, at (ngày đặt) } | null, hinted, up, layout, trash: [[x, y, kiểu]], staff: { list: { vị trí: người } } (js/systems/quan-staff.js),
//                autoOrder (false = phụ bếp không tự đặt hàng), autoDay / autoPoor (ngày đã đặt / thiếu tiền), awayAcc (phần khách lẻ lúc vắng chủ),
//                tabRule ('all' | 'quen' | 'khong', mặc định 'quen'), tab: { quen, la (tiền khách quen / khách lạ đang nợ), n (phần) }, tabDay (ngày lương đã tính),
//                tabMood: { until (tới tháng), mul } (xoá sổ: quán đông · đòi gắt: mang tiếng),
//                plan: { on, list: { mã người thuê: { meals, miss } }, owed (tiền bao cơm tháng này), lunchDay } (bao cơm tháng, Bước 3B),
//                week: [phần bán 7 ngày gần nhất], storyM (tháng đã bốc chuyện ở quán) }
//   Bước 3B gắn với người thuê (data/quan.js plan / view / story): bao cơm tháng (lunch, parts), quán đông thì người hỏi thuê dãy KCN đông (viewMul,
//   js/systems/viewing.js), chuyện ở quán hẹn với hai người thuê (storyCheck: q-gap-nhau, q-to-tinh, q-gianh-ban), câu nói về món (lineFor, js/systems/people.js).
//   Bước 3A ghi sổ tới ngày lương (data/quan.js tab): khách xin ghi sổ theo ngày (tabAsk), làm theo luật mình đặt (tabCheck); ngày lương thu sổ
//   (settle), xưởng vừa cắt giảm (state.areas.kcn.cutM, js/systems/areas.js) thì hỏi mình (q-so-no).
// Thao tác tình huống: { quan: 'sang' | 'cho' | 'lamThem' | 'khongLamThem' (js/systems/quan-staff.js) | 'xoaNo' | 'thuNo' | 'doiNo' (q-so-no) }
// Sự kiện: quan:buy · quan:sale { price, tab (ghi sổ) } · quan:payday { got, lost, full, half, gone, how } (ngày lương thu sổ) · quan:tabRule · quan:plan { joined, on } · quan:lunch { meals, miss } · quan:lost { why } · quan:day { day } (đầu ngày, số liệu hôm qua) ·
//          quan:order { items, cost, rush } · quan:autoOrder { who, cost, items | poor } (phụ bếp tự đặt) · quan:deliver { items } · quan:spoil { items: { món: n } } · quan:stock
(function () {
  const U = DTC.util;
  const D = () => DTC.data.quan;
  const S = () => DTC.state.quan;
  const blankDay = () => ({ n: 0, rev: 0, cost: 0, lost: 0, late: 0, het: 0, spoil: 0, shut: 0, cooked: 0, away: 0, tab: 0, so: 0, plan: 0, cart: 0, deal: 0 });
  const dayNo = () => DTC.state.time.m * 30 + DTC.state.time.day;
  const ST = () => DTC.Quan.data.stock;
  const r50k = n => Math.round(n / 50000) * 50000;
  let capital = false;                                 // đang bỏ vốn (sang quán, nâng cấp): không tính vào lời lỗ tháng (hùn chị Lụa)

  DTC.module('Quan', {
    newGame(s) { s.quan = { id: null, lvl: 0, since: null, asks: 0, askedM: null, gone: false, seenSince: {}, day: blankDay(), total: { n: 0, rev: 0 }, stock: {}, order: null, hinted: false, up: {}, layout: null, trash: [], staff: { list: {} } }; },
    afterLoad(s) { if (!s.quan) this.newGame(s); if (!s.quan.stock) s.quan.stock = {}; if (!s.quan.up) s.quan.up = {}; if (!s.quan.trash) s.quan.trash = []; if (!s.quan.staff) s.quan.staff = { list: {} }; },

    init() {
      DTC.on('day:start', () => this.dayStart());
      DTC.on('prop:change', () => { this.offerCheck(); this.storyCheck(); this.luaCheck(); this.dealCheck(); });
      DTC.on('month:start', () => { this.planMonth(); this.luaMonth(); this.dealMonth(); });
      DTC.on('money:change', ({ amount, cat, prop }) => {   // lời lỗ quán tháng này (hùn chị Lụa chia đôi)
        const p = DTC.state && DTC.state.quan;
        if (cat === 'quan' && p && p.id && !capital && prop === this.data.prop) (p.mon = p.mon || { net: 0 }).net += amount;
      });
      DTC.on('quan:buy', () => setTimeout(() => this.luaCheck(), 50));
      DTC.on('month:end', () => { this.planCollect(); this.dealPay(); });
      DTC.on('tenant:out', ({ tenant }) => { if (DTC.state.quan && DTC.state.quan.plan && DTC.Props.cur === this.data.prop) delete DTC.state.quan.plan.list[tenant.id]; });
    },

    get own() { return !!DTC.state && !!DTC.state.quan && !!S().id; },
    get id() { return this.own ? S().id : null; },
    get data() { return D()[(DTC.state && S().id) || 'com']; },
    // Đang đứng trong quán
    get inside() { return this.own && DTC.Render.where === 'quan'; },
    // Mặt tiền trên cảnh khu: dì Năm còn bán (chưa sang) thì mở theo giờ; của mình: mình đứng trong hoặc người làm bán giùm
    get frontOpen() { return !this.own || this.inside || this.crewOk; },

    // ----- Vắng chủ (Bước 2B, data/quan.js away) -----
    // Người làm bán giùm được không: Phụ bếp hôm nay đi làm + (Thu ngân hoặc mã QR khách tự trả)
    get crewOk() {
      const QS = DTC.QuanStaff, ok = id => !!QS && QS.ready && QS.has(id), t = this.tempCrew;   // tempCrew: người phụ tạm sau Tết (q-sau-tet)
      return this.own && (ok('q-muc') || t) && (ok('q-thu') || this.fx.autoPay > 0 || t);
    },
    // Thiếu gì để bán giùm (bảng quán): [] = đủ
    get crewMissing() {
      const QS = DTC.QuanStaff, out = [];
      if (!QS || !QS.ready) return ['Phụ bếp', 'Thu ngân'];
      if (!QS.has('q-muc')) out.push(QS.get('q-muc') ? 'Phụ bếp (hôm nay ' + QS.awayText('q-muc') + ')' : 'Phụ bếp');
      if (!QS.has('q-thu') && !(this.fx.autoPay > 0)) out.push(QS.get('q-thu') ? 'Thu ngân (hôm nay ' + QS.awayText('q-thu') + ')' : 'Thu ngân (hoặc mã QR)');
      return out;
    },
    // Đang bán giùm lúc này
    get running() { return this.crewOk && !this.inside && this.open(); },
    // Khách so với lúc mình đứng quán
    get awayMul() {
      const A = this.data.away, QS = DTC.QuanStaff;
      if (!this.crewOk) return 0;
      const cook = 1 - A.cook + A.cook * (QS.ready && QS.has('q-muc') ? QS.eff('q-muc') : 1);
      const don = (QS.has('q-don') && !this.cartOut) || this.fx.autoClean > 0 ? 1 : A.noDon;
      return A.mul * cook * don;
    },
    // Tiền nguyên liệu trung bình một phần (gạo + món mặn theo khách thích + rau)
    get unitCost() {
      const it = id => this.itemPrice(id) / this.item(id).n;
      return this.items.reduce((a, id) => a + (this.item(id).dish ? this.item(id).like * it(id) : it(id)), 0);
    },
    // Ước một tháng (30 ngày, trừ ngày người làm nghỉ tuần) nếu để người làm bán giùm cả tháng: { n phần, gain lời trước lương, wages lương }
    get awayMonth() {
      const n = Math.round(Math.min(this.cookCap, this.perDay * this.awayMul) * DTC.CONFIG.time.daysPerMonth * (DTC.QuanStaff ? DTC.QuanStaff.crewShare : 1));   // trừ ngày nghỉ tuần
      return { n, gain: Math.round(n * (this.price - this.unitCost) / 10000) * 10000, wages: DTC.QuanStaff ? DTC.QuanStaff.monthlyWork : 0 };
    },
    // Một khách lúc vắng chủ: múc, thu tiền liền; rác người dọn nhặt hoặc nằm lại
    awaySell() {
      const p = S(), A = this.data.away, QS = DTC.QuanStaff;
      const tc = this.tabCheck();                     // cuối tháng xin ghi sổ: người làm theo luật mình đặt
      if (tc.kind === 'no') { this.lost('so'); return; }
      const r = this.serveOne();
      if (!r.ok) { this.lost('het'); return; }
      if (tc.kind === 'tab') this.sellTab(this.price, tc.quen); else this.sell(this.price);
      p.day.away++;
      if (QS.has('q-don')) { if (p.trash.length && U.chance(Math.min(1, A.pick * QS.eff('q-don')))) { p.trash.shift(); DTC.emit('quan:trash', { n: p.trash.length }); } }
      else if (DTC.QuanScene && U.chance(this.data.trash.drop * this.fx.litter * A.litter)) DTC.QuanScene.litter(1);
    },
    // Phụ bếp tự đặt hàng mỗi tối (state.quan.autoOrder !== false)
    get autoOrder() { return !!DTC.state && S().autoOrder !== false; },
    setAutoOrder(on) { S().autoOrder = !!on; DTC.emit('quan:stock'); },
    staffOrder() {
      const p = S(), A = this.data.away, x = DTC.QuanStaff.get('q-muc');
      p.autoDay = dayNo();
      const items = this.suggest(A.mul * (x.tier === 0 ? A.rookie : 1));   // Tập sự đặt dư
      const clean = this.fit(items);
      if (!Object.keys(clean).length) return;
      const cost = this.cost(clean);
      if (DTC.state.money - cost < A.reserve) { p.autoPoor = dayNo(); DTC.emit('quan:autoOrder', { who: x.call, cost, poor: true }); return; }
      if (this.order(clean)) { p.order.auto = true; DTC.emit('quan:autoOrder', { who: x.call, cost, items: clean }); }
    },
    // Giờ mở cửa (bếp nâng cấp thì mở sáng, ca đêm)
    get hours() { const o = this.data.open, f = this.fx; return [Math.min(o[0], f.openFrom || 99), Math.max(o[1], f.openTo || 0)]; },
    open(h = DTC.Clock.hour) { const o = this.hours; return !this.shut && h >= o[0] && h < o[1]; },
    // Khách mỗi giờ game lúc h (cách B: dòng khách theo giờ). Quán càng khang trang (fame) càng đông
    rate(h = DTC.Clock.hour) {
      const Q = this.data, f = Q.flow.find(x => h >= x[0] && h < x[1]);
      if (!f || !this.open(h)) return 0;
      const part = DTC.Props.has(Q.prop) ? DTC.Props.of(Q.prop) : null, n = Math.max(0, (part ? Object.keys(part.tenants || {}).length : 0) - this.planCount);   // người bao cơm tháng đã có phần riêng
      return f[2] * (1 + Q.tenantMul * n) * (1 + this.fx.fame / 100) * (1 - Q.layout.hotLoss * this.hotShare) * (1 - this.trashLoss) * this.tabMood * this.modMul * this.luaMul * (DTC.QuanLau ? DTC.QuanLau.eatMul : 1);   // người ở lầu ăn cơm dưới quán
    },

    // ----- Rác dưới sàn: state.quan.trash = [[x, y, kiểu]] (js/gfx/quan-scene.js xả, nhặt) -----
    get trash() { return (DTC.state && S().trash) || []; },
    get trashLoss() { const T = this.data.trash; return T.loss * Math.min(this.trash.length, T.max); },   // phần khách bớt vì sàn dơ

    // ----- Bố trí (Bước 1C): chỗ bàn, chỗ quạt trần, ghế nào mát -----
    // state.quan.layout = { t: [[x, y] × 8], f: [[x, y] × 4] } (null: như mặc định data/quan.js layout)
    get tables() { const L = S().layout, d = this.data.layout.tables; return d.map((p, i) => (L && L.t && L.t[i]) || p); },
    get fans() { const L = S().layout, d = this.data.layout.fans; return d.map((p, i) => (L && L.f && L.f[i]) || p); },
    get activeFans() { return this.fx.cold ? [] : this.fans.slice(0, this.fx.fans); },   // máy lạnh thì cất quạt đứng
    get fanR() { return this.fx.fanR || this.data.layout.fanR; },
    get activeTables() { return this.tables.slice(0, this.fx.tables); },
    seatsOf(x, y) { return this.data.layout.seats.map(([dx, dy, dir]) => ({ x: x + dx, y: y + dy, dir })); },
    // Chỗ trên sàn có mát không (máy lạnh: mát hết; quạt đứng: trong tầm từng cây)
    cool(x, y, fans = this.activeFans) {
      if (this.fx.cold) return true;
      const r = this.fanR;
      return fans.some(([fx, fy]) => Math.hypot(fx - x, fy - y) <= r);
    },
    get hotMonth() { return this.data.layout.hot.includes(DTC.Clock.month); },
    // Ghế: { n tổng, cool mát }
    get seatCool() {
      let n = 0, c = 0;
      for (const [x, y] of this.activeTables) for (const s of this.seatsOf(x, y)) { n++; if (this.cool(s.x, s.y)) c++; }
      return { n, cool: c };
    },
    // Phần ghế nóng lúc này (chỉ tính tháng nóng)
    get hotShare() {
      if (!DTC.state || !this.hotMonth || this.fx.cold) return 0;
      const c = this.seatCool; return c.n ? (c.n - c.cool) / c.n : 0;
    },
    setLayout(kind, i, x, y) {
      const p = S(), L = p.layout || (p.layout = {});
      const key = kind === 'fan' ? 'f' : 't';
      L[key] = (kind === 'fan' ? this.fans : this.tables).map(q => q.slice());
      L[key][i] = [Math.round(x), Math.round(y)];
      DTC.emit('quan:layout', { kind, i });
    },
    resetLayout() { S().layout = null; DTC.emit('quan:layout', {}); },

    // ----- Nâng cấp từng món (Bước 1B, data/quan.js up) -----
    get ups() { return this.data.up; },
    upItem(id) { return this.ups.find(x => x.id === id); },
    lv(id) { return (DTC.state && S().up[id]) || 0; },
    level(id, n = this.lv(id)) { return this.upItem(id).levels[n]; },
    // Tác dụng gộp của mọi món ở cấp hiện tại
    get fx() {
      const out = { fame: 0, patience: 0, payWait: 0, tables: 4, scoop: 1, autoPay: 0, autoClean: 0, cook: 0, store: 1, life: 0, openFrom: 0, openTo: 0, fans: 0, fanR: 0, cold: 0, litter: 1, deliver: 0 };
      if (!DTC.state) return out;
      for (const it of this.ups) {
        const f = (it.levels[this.lv(it.id)] || {}).fx || {};
        for (const [k, v] of Object.entries(f)) {
          if (k === 'fame' || k === 'patience' || k === 'payWait' || k === 'cook') out[k] += v;
          else if (k === 'autoPay' || k === 'autoClean' || k === 'openFrom' || k === 'litter') out[k] = out[k] ? Math.min(out[k], v) : v;
          else out[k] = Math.max(out[k], v);
        }
      }
      return out;
    },
    // Lên cấp kế được không: { ok, why, next, price }
    canUp(id) {
      const it = this.upItem(id), n = this.lv(id), next = it && it.levels[n + 1];
      if (!next) return { ok: false, why: 'max' };
      const p = S();
      if ((next.rank || 0) > this.rank) return { ok: false, why: 'rank', next, rank: next.rank };   // Bước 5A: cần hạng quán
      if ((next.need || 0) > p.total.n) return { ok: false, why: 'need', next, need: next.need };
      if (DTC.state.money < next.price) return { ok: false, why: 'money', next };
      return { ok: true, next };
    },
    // Tiền của quán mà không tính vào lời lỗ tháng (hùn chị Lụa): bỏ vốn sửa lầu, tiền giường lầu ở ghép (js/systems/quan-lau.js)
    addOther(amount, text, merge) { capital = true; DTC.Economy.add(amount, text, 'quan', !!merge, this.data.prop); capital = false; },
    upgrade(id) {
      const c = this.canUp(id);
      if (!c.ok) return false;
      const Q = this.data, it = this.upItem(id);
      capital = true;
      DTC.Economy.add(-c.next.price, Q.short + ': ' + it.name.toLowerCase() + ' → ' + c.next.name.toLowerCase(), 'quan', false, Q.prop);
      capital = false;
      S().up[id] = this.lv(id) + 1;
      DTC.emit('quan:upgrade', { id, lv: this.lv(id) });
      this.rankCheck();
      DTC.emit('quan:stock');
      return true;
    },
    // ----- Hạng quán (Bước 5A, data/quan.js rank): 1–5 theo số cấp đã nâng (mọi món cộng lại) và số phần đã bán -----
    get rank() {
      if (!this.own) return 0;
      const R = this.data.rank, up = this.upCount, n = S().total.n;
      let r = 1;
      for (let i = 1; i < R.length; i++) if (up >= R[i].up && n >= R[i].n) r = i + 1; else break;
      return r;
    },
    rankInfo(r = this.rank) { return this.data.rank[r - 1] || null; },
    // Lên hạng thì báo (state.quan.rankSeen: hạng đã báo; ván cũ ghi lặng lẽ)
    rankCheck(quiet) {
      const p = DTC.state && DTC.state.quan;
      if (!p || !p.id) return;
      const r = this.rank;
      if (p.rankSeen == null || quiet) { p.rankSeen = Math.max(p.rankSeen || 0, r); return; }
      if (r > p.rankSeen) { p.rankSeen = r; DTC.emit('quan:rank', { rank: r, name: this.rankInfo(r).name }); }
    },
    // ----- Xe giao cơm vô xưởng (Bước 5A, up 'xe', data/quan.js cart) -----
    // Đang đi giao (người dọn rửa đẩy xe, không có trong quán)
    get cartOut() { const p = DTC.state && DTC.state.quan, C = this.data.cart, h = DTC.Clock.hour; return !!(p && p.id && p.day.cart > 0 && h >= C.at && h < C.back); },
    cart() {
      const p = S(), C = this.data.cart, n0 = this.fx.deliver;
      p.cartDay = dayNo();
      if (!n0 || this.shut || !this.open()) return;
      const QS = DTC.QuanStaff;
      if (!(QS && QS.ready && QS.has('q-don')) && !this.tempCrew) { p.day.cartNo = true; DTC.emit('quan:cart', { n: 0, want: 0, why: 'nguoi' }); return; }
      const want = Math.round(n0 * U.rand(C.demand[0], C.demand[1]) * this.modMul);
      const got = this.sellBatch(want, 'xe giao cơm vô xưởng');
      p.day.cart = got;
      DTC.emit('quan:cart', { n: got, want, why: got < want ? 'het' : null });
    },
    // ----- Hợp đồng suất ăn với xưởng (Bước 5B, data/quan.js deal) -----
    // state.quan.deals = [{ firm, n, price, from, until (tháng cuối), days, got, owed, miss, missM }] · dealCool { firm: tháng hết chờ } · dealAsk { firm } · dealAskM
    get deals() { const p = DTC.state && DTC.state.quan; return (p && p.deals) || []; },
    firm(id) { return this.data.deal.firms.find(f => f.id === id) || null; },
    get dealMax() { return this.data.deal.max[this.rank] || 0; },
    // Xưởng còn có thể tới hỏi: chưa ký, hết thời gian chờ
    get dealFree() {
      const p = S(), m = DTC.state.time.m, cool = p.dealCool || {};
      return this.data.deal.firms.filter(f => !this.deals.some(d => d.firm === f.id) && !(cool[f.id] > m));
    },
    get dealOwed() { return this.deals.reduce((a, d) => a + d.owed, 0); },
    // Quản đốc tới hỏi: hạng đủ, còn chỗ ký, đứng ở KCN từ ngày day, mỗi tháng một lần
    dealCheck() {
      const p = DTC.state && DTC.state.quan, s = DTC.state, D = this.data.deal;
      if (!p || !p.id || !DTC.Props.ready || DTC.Props.cur !== this.data.prop || s.time.day < D.day || p.dealAskM === s.time.m) return;
      if (this.deals.length >= this.dealMax || DTC.Situations.waiting('q-hop-dong-xuong')) return;
      const f = this.dealFree[0];
      if (!f) return;
      p.dealAskM = s.time.m; p.dealAsk = { firm: f.id };
      DTC.Situations.schedule('q-hop-dong-xuong', null, null, s.time.day + s.time.t + 0.05);
    },
    dealSign(firmId, price) {
      const p = S(), D = this.data.deal, f = this.firm(firmId), m = DTC.state.time.m;
      (p.deals = p.deals || []).push({ firm: f.id, n: f.n, price, from: m, until: m + D.months - 1, days: 0, got: 0, owed: 0, miss: 0, missM: m });
      DTC.emit('quan:deal', { kind: 'sign', firm: f.id });
    },
    dealCoolDown(firmId) { const p = S(); (p.dealCool = p.dealCool || {})[firmId] = DTC.state.time.m + this.data.deal.cool; },
    // Mỗi ngày lúc deal.at: nấu, giao n suất mỗi xưởng (bếp phải có người: mình đứng quán / Phụ bếp / người phụ tạm)
    dealDeliver() {
      const p = S(), D = this.data.deal, m = DTC.state.time.m;
      p.dealDay = dayNo();
      if (this.shut) return;
      const QS = DTC.QuanStaff, cook = this.inside || (QS && QS.ready && QS.has('q-muc')) || this.tempCrew;
      for (const d of p.deals.slice()) {
        if (d.missM !== m) { d.missM = m; d.miss = 0; }
        let got = 0;
        if (cook) while (got < d.n && this.serveOne().ok) got++;
        d.days++; d.got += got; d.owed += got * d.price;
        p.day.n += got; p.day.deal = (p.day.deal || 0) + got; p.total.n += got;
        const f = this.firm(d.firm);
        if (got < d.n) {
          d.miss++;
          if (d.miss >= D.missMax) {
            p.deals = p.deals.filter(x => x !== d);
            this.dealPayOne(d, true);
            this.dealCoolDown(d.firm);
            DTC.emit('quan:deal', { kind: 'cancel', firm: d.firm, got, n: d.n, cook });
            continue;
          }
          DTC.emit('quan:deal', { kind: 'miss', firm: d.firm, got, n: d.n, cook, left: D.missMax - d.miss });
        }
      }
      DTC.emit('quan:stock');
    },
    // Xưởng trả tiền suất ăn đã giao (cuối tháng, hoặc lúc huỷ)
    dealPayOne(d, cancel) {
      if (d.owed <= 0) return 0;
      const a = d.owed, f = this.firm(d.firm);
      DTC.Economy.add(a, this.data.short + ': ' + f.name + ' trả tiền suất ăn' + (cancel ? ' (huỷ hợp đồng)' : '') + ' (' + d.got + ' phần)', 'quan', false, this.data.prop);
      S().total.rev += a;
      d.owed = 0; d.got = 0;
      return a;
    },
    dealPay() {
      const p = DTC.state && DTC.state.quan;
      if (!p || !p.id || !p.deals) return;
      let sum = 0;
      for (const d of p.deals) sum += this.dealPayOne(d);
      if (sum) DTC.emit('quan:deal', { kind: 'pay', sum });
    },
    // Đầu tháng: hợp đồng hết hạn thì xong (tháng sau quản đốc hỏi ký tiếp)
    dealMonth() {
      const p = DTC.state && DTC.state.quan, m = DTC.state.time.m;
      if (!p || !p.deals) return;
      for (const d of p.deals.filter(x => x.until < m)) { this.dealPayOne(d); DTC.emit('quan:deal', { kind: 'end', firm: d.firm }); }
      p.deals = p.deals.filter(x => x.until >= m);
    },
    dealSit(k, ctx) {
      const p = S(), D = this.data.deal, a = p.dealAsk, f = a && this.firm(a.firm), say = t => { if (ctx) ctx.result = t; };
      if (!f) return true;
      p.dealAsk = null;
      if (this.deals.some(d => d.firm === f.id)) return true;
      const cap = f.boss.replace(/^./, c => c.toUpperCase());
      if (k === 'dealKy') { this.dealSign(f.id, D.price); say(cap + ' bắt tay: “Mai 10 giờ giao ' + f.n + ' suất nha, cuối tháng xưởng chuyển khoản.” Lời mỗi phần mỏng, mà ngày nào cũng có tiền.'); }
      else if (k === 'dealGia') {
        if (U.chance(D.haggleP)) { this.dealSign(f.id, D.haggle); say(cap + ' nhăn mặt, gọi điện về văn phòng một hồi: “Thôi được, ' + U.moneyShort(D.haggle) + ' nhưng phải đúng giờ, thiếu là xưởng cắt.”'); }
        else { this.dealCoolDown(f.id); say(cap + ' lắc đầu: “' + U.moneyShort(D.haggle) + ' thì quán cơm tấm đầu đường làm rồi.” Rồi đi luôn. Vài tháng nữa may ra họ quay lại.'); }
      } else { this.dealCoolDown(f.id); say('Mình lắc đầu: bếp nhỏ, ôm không nổi. ' + cap + ' gật đầu đi tìm quán khác.'); }
      return true;
    },
    // Tiền đã bỏ vào nâng cấp (Tài sản tính một nửa)
    get spent() { return this.ups.reduce((a, it) => a + it.levels.slice(1, this.lv(it.id) + 1).reduce((b, l) => b + (l.price || 0), 0), 0); },
    get upCount() { return this.ups.reduce((a, it) => a + this.lv(it.id), 0); },
    get upMax() { return this.ups.reduce((a, it) => a + it.levels.length - 1, 0); },
    // Nấu tối đa mấy phần hôm nay, còn mấy phần
    get cookCap() { return this.fx.cook; },
    get cookLeft() { return Math.max(0, this.cookCap - S().day.cooked); },

    // ----- Tiền -----
    sell(price) {
      const p = S(), Q = this.data;
      DTC.Economy.add(price, Q.short + ': bán cơm', 'quan', true, Q.prop);
      p.day.n++; p.day.rev += price; p.total.n++; p.total.rev += price;
      DTC.emit('quan:sale', { price });
    },
    lost(why) { const d = S().day; d[why === 'late' ? 'late' : 'lost']++; if (why === 'het') d.het++; if (why === 'so') d.so = (d.so || 0) + 1; DTC.emit('quan:lost', { why }); },

    // ----- Ghi sổ tới ngày lương (Bước 3A, data/quan.js tab) -----
    get tabRule() { return (DTC.state && DTC.state.quan && S().tabRule) || 'quen'; },
    setTabRule(r) { S().tabRule = r; DTC.emit('quan:tabRule', { rule: r }); },
    get tab() { return (DTC.state && DTC.state.quan && S().tab) || { quen: 0, la: 0, n: 0 }; },
    get tabTotal() { const t = this.tab; return t.quen + t.la; },
    // Phần khách xin ghi sổ ngày d (cuối tháng tăng dần, đầu tháng trước ngày lương: early, từ ngày lương: không ai xin)
    tabAsk(d = DTC.state.time.day) {
      const T = this.data.tab;
      if (d < T.payday) return T.early;
      return d >= T.from ? T.base + T.step * (d - T.from) : 0;
    },
    // Một khách tới: { kind: 'cash' (trả tiền như thường, asked: có xin mà bị từ chối nên ráng trả) · 'tab' (cho ghi sổ) · 'no' (không cho, bỏ đi), quen }
    tabCheck(rnd = () => U.rand(0, 1)) {
      if (!this.own) return { kind: 'cash' };
      const T = this.data.tab;
      if (!(rnd() < this.tabAsk())) return { kind: 'cash' };
      const quen = rnd() < T.quen, r = this.tabRule;
      if (r === 'all' || (r === 'quen' && quen)) return { kind: 'tab', quen };
      return rnd() < T.cash ? { kind: 'cash', asked: true, quen } : { kind: 'no', quen };
    },
    // Ghi sổ một phần (thay cho sell): tiền về ngày lương
    sellTab(price, quen) {
      const p = S(), t = p.tab || (p.tab = { quen: 0, la: 0, n: 0 });
      t[quen ? 'quen' : 'la'] += price; t.n++;
      p.day.n++; p.day.tab = (p.day.tab || 0) + 1; p.total.n++;
      DTC.emit('quan:sale', { price: 0, tab: price });
    },
    // Quán đông / vắng vì chuyện sổ nợ (xoá sổ · đòi gắt)
    get tabMood() { const x = DTC.state && DTC.state.quan && S().tabMood; return x && x.until >= DTC.state.time.m ? x.mul : 1; },
    // Xưởng vừa cắt giảm người (kcn-cat-giam tháng này hoặc tháng trước)
    get cutNow() {
      const a = DTC.state.areas && DTC.state.areas[this.data.prop], m = DTC.state.time.m;
      return !!a && a.cutM != null && m >= a.cutM && m - a.cutM <= 1;
    },
    // Ngày lương: thu sổ. Mỗi người ăn 1–4 phần; trả đủ / trả nửa / biến mất theo rates { quen: [đủ, nửa], la: […] }
    settle(rates, how = 'pay') {
      const p = S(), Q = this.data, t = this.tab, out = { got: 0, lost: 0, full: 0, half: 0, gone: 0, how };
      for (const k of ['quen', 'la']) {
        let units = Math.round(t[k] / Q.price);
        const per = t[k] / Math.max(1, units), [f, h] = rates[k];
        while (units > 0) {
          const c = Math.min(units, U.int(1, 4)), amt = c * per, r = U.rand(0, 1);
          units -= c;
          if (r < f) { out.got += amt; out.full++; }
          else if (r < f + h) { const half = Math.round(amt / 2 / 1000) * 1000; out.got += half; out.lost += amt - half; out.half++; }
          else { out.lost += amt; out.gone++; }
        }
      }
      out.got = Math.round(out.got); out.lost = Math.round(out.lost);
      p.tab = { quen: 0, la: 0, n: 0 };
      if (out.got > 0) { DTC.Economy.add(out.got, Q.short + ': thu sổ nợ ngày lương', 'quan', false, Q.prop); p.total.rev += out.got; }
      DTC.emit('quan:payday', out);
      DTC.emit('quan:stock');
      return out;
    },
    paydayCheck() {
      const p = S(), Q = this.data, T = Q.tab, s = DTC.state;
      if (!p.id || s.time.day !== T.payday || p.tabDay === dayNo()) return;
      p.tabDay = dayNo();
      if (!this.tabTotal) return;
      if (this.cutNow && DTC.Props.has(Q.prop) && !DTC.Situations.waiting('q-so-no')) {   // xưởng vừa cắt giảm: hỏi mình (vắng chủ thì quản lý gọi)
        DTC.Props.run(Q.prop, () => DTC.Situations.schedule('q-so-no', null, null, s.time.day + 0.35));
        return;
      }
      this.settle(T.pay);
    },
    // Kết quả thu sổ thành chữ (tình huống, thông báo)
    settleText(o) {
      if (!o.full && !o.half && !o.gone) return 'Sổ trống, không ai nợ.';
      const bits = [];
      if (o.full) bits.push(o.full + ' người trả đủ');
      if (o.half) bits.push(o.half + ' người trả một nửa');
      if (o.gone) bits.push(o.gone + ' người nghỉ việc biến mất');
      return 'Thu được ' + U.moneyShort(o.got) + ': ' + bits.join(', ') + (o.lost ? '. Mất ' + U.moneyShort(o.lost) + '.' : '.');
    },

    // ----- Kho nguyên liệu -----
    item(id) { return ST().items[id]; },
    get items() { return Object.keys(ST().items); },
    get dishes() { return this.items.filter(id => this.item(id).dish); },
    have(id) { return (S().stock[id] || []).reduce((a, l) => a + l.n, 0); },
    pending(id) { const o = S().order; return (o && o.items[id]) || 0; },
    max(id) { return Math.round(this.item(id).max * this.fx.store); },
    life(id) { const l = this.item(id).life; return l ? l + this.fx.life : 0; },
    room(id) { return Math.max(0, this.max(id) - this.have(id) - this.pending(id)); },
    // Một gói (pack) = n phần; giá theo gói
    packs(id, n) { return Math.ceil(n / this.item(id).n); },
    cost(items, rush) {
      let c = 0;
      for (const [id, k] of Object.entries(items)) c += k * this.itemPrice(id);
      return Math.round(c * (rush ? ST().rushMul : 1) / 1000) * 1000;
    },
    add(id, n) {
      const st = S().stock;
      (st[id] = st[id] || []).push({ n, d: dayNo() });
    },
    take(id) {
      const lots = S().stock[id] || [];
      lots.sort((a, b) => a.d - b.d);
      const l = lots.find(x => x.n > 0);
      if (!l) return false;
      l.n--;
      S().stock[id] = lots.filter(x => x.n > 0);
      return true;
    },
    // Còn món gì để múc (có gạo và ít nhất một món mặn)
    get canServe() { return this.have('gao') > 0 && this.dishes.some(id => this.have(id) > 0) && this.cookLeft > 0; },
    // Múc một phần: khách thích món nào (cuối tháng thích trứng), hết thì lấy món khác
    serveOne(rnd = Math.random) {
      if (!this.canServe) return { ok: false };
      const cheap = DTC.state.time.day >= ST().cheapEnd;
      const less = this.modLess, w = this.dishes.map(id => this.item(id).like * (cheap && id === 'trung' ? 2 : 1) * (id === 'thit' ? less : 1));
      let r = rnd() * w.reduce((a, b) => a + b, 0), want = this.dishes[0];
      for (let i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0) { want = this.dishes[i]; break; } }
      let dish = want;
      if (!this.have(want)) { const left = this.dishes.filter(id => this.have(id) > 0); dish = left[Math.floor(rnd() * left.length)]; }
      this.take('gao'); this.take(dish);
      S().day.cooked++;
      const rau = this.items.filter(id => this.item(id).side).every(id => this.take(id));
      DTC.emit('quan:stock');
      return { ok: true, dish, swap: dish !== want, rau };
    },
    // Đặt hàng: items { món: số gói }. Trả tiền ngay, sáng mai giao
    order(items) {
      const clean = this.fit(items);
      if (!Object.keys(clean).length) return false;
      const cost = this.cost(clean), p = S(), Q = this.data;
      if (DTC.state.money < cost) return false;
      DTC.Economy.add(-cost, Q.short + ': nhập nguyên liệu', 'quan', true, Q.prop);
      p.day.cost += cost;
      if (!p.order) p.order = { items: {}, cost: 0, at: dayNo() };
      for (const [id, k] of Object.entries(clean)) p.order.items[id] = (p.order.items[id] || 0) + k * this.item(id).n;
      p.order.cost += cost; p.order.at = dayNo();
      DTC.emit('quan:order', { items: clean, cost });
      return true;
    },
    // Chạy chợ mua liền: đắt hơn, có ngay
    rush(items) {
      const clean = this.fit(items);
      if (!Object.keys(clean).length) return false;
      const cost = this.cost(clean, true), p = S(), Q = this.data;
      if (DTC.state.money < cost) return false;
      DTC.Economy.add(-cost, Q.short + ': chạy chợ mua liền', 'quan', true, Q.prop);
      p.day.cost += cost;
      for (const [id, k] of Object.entries(clean)) this.add(id, k * this.item(id).n);
      DTC.emit('quan:order', { items: clean, cost, rush: true });
      DTC.emit('quan:stock');
      return true;
    },
    // Bỏ phần vượt chỗ chứa (số gói)
    fit(items) {
      const out = {};
      for (const [id, k] of Object.entries(items || {})) {
        const x = this.item(id); if (!x || !(k > 0)) continue;
        const n = Math.min(k, Math.floor(this.room(id) / x.n));
        if (n > 0) out[id] = n;
      }
      return out;
    },
    deliver() {
      const p = S(), o = p.order;
      p.order = null;
      for (const [id, n] of Object.entries(o.items)) this.add(id, n);
      DTC.emit('quan:deliver', { items: o.items });
      DTC.emit('quan:stock');
    },
    spoil() {
      const p = S(), now = dayNo(), lost = {};
      for (const id of this.items) {
        const life = this.life(id);
        if (!life || !p.stock[id]) continue;
        let n = 0;
        p.stock[id] = p.stock[id].filter(l => { if (now - l.d >= life) { n += l.n; return false; } return true; });
        if (n) lost[id] = n;
      }
      if (Object.keys(lost).length) { p.day.spoil += Object.values(lost).reduce((a, b) => a + b, 0); DTC.emit('quan:spoil', { items: lost }); DTC.emit('quan:stock'); }
    },
    // Khách ước mỗi ngày nếu mình đứng bán từ lúc mở tới lúc đóng
    get perDay() {
      const Q = this.data, o = this.hours;
      return Math.min(this.cookCap, Q.flow.reduce((a, f) => a + Math.max(0, Math.min(f[1], o[1]) - Math.max(f[0], o[0])) * this.rate((f[0] + f[1]) / 2), 0));
    },
    // Phần còn dùng được ngày mai (bỏ lô mai hư)
    fresh(id) {
      const life = this.life(id), now = dayNo();
      return (S().stock[id] || []).reduce((a, l) => a + (!life || now + 1 - l.d < life ? l.n : 0), 0);
    },
    // Phần múc sẵn mỗi ngày ngoài khách vô quán: xe giao cơm (có người dọn rửa đi giao), hợp đồng suất ăn, bao cơm tháng
    get fixedDay() {
      const QS = DTC.QuanStaff, C = this.data.cart;
      const cart = this.fx.deliver && ((QS && QS.ready && QS.has('q-don')) || this.tempCrew) ? this.fx.deliver * (C.demand[0] + C.demand[1]) / 2 : 0;
      return cart + this.deals.reduce((a, d) => a + d.n, 0) + (this.plan.on ? this.planCount : 0);
    },
    // Gợi ý số gói cần nhập cho ngày mai (đủ khách ước + phần múc sẵn, thêm 10%)
    suggest(scale = 1) {
      const need = Math.min(this.cookCap, this.perDay * scale + this.fixedDay) * 1.1, out = {};
      for (const id of this.items) {
        const x = this.item(id), share = x.dish ? x.like : 1;
        const want = Math.ceil(need * share) - this.fresh(id) - this.pending(id);
        if (want > 0) { const n = Math.min(Math.ceil(want / x.n), Math.floor(this.room(id) / x.n)); if (n > 0) out[id] = n; }
      }
      return out;
    },
    // Món sắp hết (dưới 5 phần) hoặc hết hẳn
    get low() { return this.items.filter(id => this.have(id) + this.pending(id) < 5); },
    update(dt) {
      const p = DTC.state && S();
      if (p && p.order && dayNo() > p.order.at && DTC.Clock.hour >= ST().deliverAt) this.deliver();
      if (!p || !p.id) return;
      // Mình không đứng quán giờ mở cửa: đủ người làm thì họ bán giùm (khách × awayMul), không thì khách gặp cửa cuốn
      if (!this.inside && this.open()) {
        const T = DTC.CONFIG.time, n = this.rate() * (T.dayTo - T.dayFrom) / T.secPerDay * dt;
        if (this.crewOk) { p.awayAcc = (p.awayAcc || 0) + n * this.awayMul; while (p.awayAcc >= 1) { p.awayAcc--; this.awaySell(); } }
        else p.day.shut = (p.day.shut || 0) + n;
      }
      // Xe giao cơm vô xưởng trước giờ trưa
      if (this.fx.deliver && p.cartDay !== dayNo() && DTC.Clock.hour >= this.data.cart.at) this.cart();
      // Hợp đồng suất ăn: giao cho xưởng lúc deal.at
      if (p.deals && p.deals.length && p.dealDay !== dayNo() && DTC.Clock.hour >= this.data.deal.at) this.dealDeliver();
      // Bao cơm tháng: trưa múc sẵn phần cho người đăng ký
      if (p.plan && p.plan.on && p.plan.lunchDay !== dayNo() && DTC.Clock.hour >= this.data.plan.lunch) this.lunch();
      // Phụ bếp tự đặt hàng cho ngày mai
      if (this.autoOrder && p.autoDay !== dayNo() && DTC.Clock.hour >= this.data.away.orderAt && DTC.QuanStaff && DTC.QuanStaff.has('q-muc')) this.staffOrder();
    },

    // ----- Gắn với người thuê (Bước 3B, data/quan.js plan / view / story) -----
    get plan() { const p = DTC.state && DTC.state.quan; return (p && p.plan) || { on: false, list: {}, owed: 0 }; },
    get planCount() { return Object.keys(this.plan.list).length; },
    planOf(id) { return this.plan.list[id] || null; },
    // Người thuê dãy KCN (đang đứng dãy khác thì đọc dãy đó)
    kcnTenants() { const Q = this.data; return DTC.Props.has(Q.prop) ? DTC.Props.run(Q.prop, () => DTC.Tenants.list()) : []; },
    setPlan(on) {
      const p = S();
      if (!p.plan) p.plan = { on: false, list: {}, owed: 0, lunchDay: null };
      p.plan.on = !!on;
      if (!on) p.plan.list = {};
      const joined = on ? this.planSignup() : 0;
      DTC.emit('quan:plan', { on: !!on, joined });
    },
    // Người thuê đăng ký bao cơm (chưa có, không sắp dọn đi, đủ vui): trả số người mới
    planSignup() {
      const P = this.data.plan, L = S().plan.list;
      let n = 0;
      for (const t of this.kcnTenants()) {
        if (L[t.id] || t.leavingAt != null || t.evicted || t.happy < P.minHappy) continue;
        if (U.chance(P.join[t.type] != null ? P.join[t.type] : P.join.other)) { L[t.id] = { meals: 0, miss: 0 }; n++; }
      }
      return n;
    },
    planMonth() {
      const p = DTC.state && DTC.state.quan;
      if (!p || !p.id || !p.plan || !p.plan.on) return;
      const here = new Set(this.kcnTenants().map(t => t.id));
      for (const id of Object.keys(p.plan.list)) { if (!here.has(id)) delete p.plan.list[id]; else p.plan.list[id] = { meals: 0, miss: 0 }; }
      const joined = this.planSignup();
      if (joined) DTC.emit('quan:plan', { on: true, joined });
    },
    // Cuối tháng: tiền bao cơm thu chung tiền phòng
    planCollect() {
      const p = DTC.state && DTC.state.quan;
      if (!p || !p.id || !p.plan || !(p.plan.owed > 0)) return;
      const Q = this.data, L = Object.values(p.plan.list), meals = L.reduce((a, x) => a + x.meals, 0);
      DTC.Economy.add(p.plan.owed, Q.short + ': bao cơm tháng (' + L.length + ' người, ' + meals + ' bữa, thu chung tiền phòng)', 'quan', false, Q.prop);
      p.total.rev += p.plan.owed;
      p.plan.owed = 0;
    },
    // Trưa: múc sẵn phần cho người bao cơm. Quán đóng / hết món thì hụt bữa
    lunch() {
      const p = S(), Q = this.data, P = Q.plan, pl = p.plan;
      pl.lunchDay = dayNo();
      if (this.shut) return;                          // quán nghỉ hẳn (Tết, ngập): không tính hụt bữa
      const here = new Set(this.kcnTenants().map(t => t.id)), served = this.inside || this.crewOk;
      let meals = 0, miss = 0;
      for (const [id, x] of Object.entries(pl.list)) {
        if (!here.has(id)) { delete pl.list[id]; continue; }
        if (served && this.open() && this.serveOne().ok) { x.meals++; meals++; pl.owed += Math.round(this.price * P.price / 1000) * 1000; p.day.plan = (p.day.plan || 0) + 1; p.total.n++; }
        else { x.miss++; miss++; }
      }
      if (meals || miss) DTC.emit('quan:lunch', { meals, miss, shut: !served });
    },
    // Hài lòng của người bao cơm (js/systems/happiness.js)
    parts(t) {
      if (!this.own || DTC.Props.cur !== this.data.prop) return [];
      const x = this.planOf(t.id), P = this.data.plan;
      if (!x) return [];
      if (x.miss >= P.missBad) return [{ v: -Math.min(3, Math.floor((x.miss - P.missBad) / P.missStep) + 1), why: 'Bao cơm mà quán hay đóng, hụt ' + x.miss + ' bữa' }];
      return [{ v: P.happy, why: 'Bao cơm tháng ở quán cơm' }];
    },
    // Quán đông thì dãy KCN đông người hỏi thuê (js/systems/viewing.js)
    get avgDay() { const w = (DTC.state && DTC.state.quan && S().week) || []; return w.length ? w.reduce((a, b) => a + b, 0) / w.length : 0; },
    get viewMul() {
      if (!this.own || !DTC.Props.ready || DTC.Props.cur !== this.data.prop) return 1;
      return 1 + this.data.view * Math.min(1, this.avgDay / this.data.viewFull);
    },
    // Món còn nhiều nhất trong tủ (người thuê nói "{mon} hôm nay ngon")
    get topDish() { const d = this.dishes.filter(id => this.have(id) > 0).sort((a, b) => this.have(b) - this.have(a))[0]; return d ? this.item(d).dish : null; },
    // Câu người thuê dãy KCN nói khi đi làm về (js/systems/people.js), null = không nói về quán
    lineFor(t, rnd = Math.random) {
      if (!this.own || DTC.Props.cur !== this.data.prop) return null;
      const L = this.data.lines, x = this.planOf(t.id), pick = a => a[Math.floor(rnd() * a.length)];
      if (x && x.miss >= this.data.plan.missBad) return pick(L.hutCom);
      if (x && rnd() < 0.5) return pick(L.baoCom);
      const mon = S().day.n || S().day.plan ? this.topDish : null;
      return mon ? pick(L.monAn).replace('{mon}', mon.toLowerCase()).replace(/^./, c => c.toUpperCase()) : null;
    },
    // Chuyện ở quán: đứng ở KCN, mỗi tháng một lần bốc (story khả năng), hẹn với hai người thuê
    storyCheck() {
      const p = DTC.state && DTC.state.quan, Q = this.data, s = DTC.state;
      if (!p || !p.id || p.storyM === s.time.m || s.time.day < Q.storyDay || !DTC.Props.ready || DTC.Props.cur !== Q.prop) return;
      if (['q-gap-nhau', 'q-to-tinh', 'q-gianh-ban'].some(id => DTC.Situations.waiting(id))) return;
      p.storyM = s.time.m;
      if (!U.chance(Q.story)) return;
      const T = DTC.Tenants.list().filter(t => t.leavingAt == null && !t.evicted), N = DTC.Neighbors;
      const pairs = [];
      for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) pairs.push([T[i], T[j]]);
      const single = t => !t.married && !t.name.includes(' và ') && !['gia-dinh', 'huu-tri', 'cap-doi'].includes(t.type) && t.gender;
      const opts = [
        ['q-gap-nhau', pairs.filter(([a, b]) => Math.abs(N.rel(a.id, b.id)) <= 1)],
        ['q-to-tinh', pairs.filter(([a, b]) => single(a) && single(b) && a.gender !== b.gender && N.rel(a.id, b.id) >= 0)],
        ['q-gianh-ban', pairs.filter(([a, b]) => a.type === 'cong-nhan' && b.type === 'cong-nhan' && N.rel(a.id, b.id) <= 1)],
      ].filter(o => o[1].length);
      if (!opts.length) return;
      const [id, list] = U.pick(opts), [a, b] = U.pick(list), [who, other] = U.chance(0.5) ? [a, b] : [b, a];
      DTC.Situations.schedule(id, who.id, other.id, s.time.day + s.time.t + U.rand(0.1, 0.5));
    },

    // ----- Tình huống của quán (Bước 4A, data/quan.js sits) -----
    // Hiệu ứng tạm: state.quan.mods = [{ id, from, until (ngày tuyệt đối), rate, price, meat, less, shut, crew }], cùng id thì thay
    get mods() { const p = DTC.state && DTC.state.quan, d = dayNo(); return ((p && p.mods) || []).filter(x => (x.from == null || x.from <= d) && x.until >= d); },
    mod(id, o, days, from) {
      const p = S(), d = dayNo();
      p.mods = (p.mods || []).filter(x => x.id !== id).concat(Object.assign({ id, from: from != null ? d + from : null, until: d + (from || 0) + days - 1 }, o));
      DTC.emit('quan:mod', { id });
    },
    unmod(id) { const p = S(); p.mods = (p.mods || []).filter(x => x.id !== id); DTC.emit('quan:mod', { id }); },
    modsPrune() { const p = S(), d = dayNo(); if (p.mods) p.mods = p.mods.filter(x => x.until >= d); },
    get modMul() { return this.mods.reduce((a, x) => a * (x.rate || 1), 1); },
    get modLess() { return this.mods.reduce((a, x) => a * (x.less || 1), 1); },
    get shut() { return this.mods.some(x => x.shut); },
    get tempCrew() { return this.mods.some(x => x.crew); },
    // Giá một phần (giá gốc + tăng giá tạm) · giá nhập một gói (thịt lên giá)
    get price() { return this.data.price + this.mods.reduce((a, x) => a + (x.price || 0), 0); },
    itemPrice(id) { const b = this.item(id).price; return id === 'thit' ? Math.round(b * this.mods.reduce((a, x) => a * (x.meat || 1), 1) / 1000) * 1000 : b; },
    // Bán một lố n phần (xưởng đặt suất, đưa cơm tận xưởng): múc từ kho, ghi sổ một dòng. Trả số phần múc được
    sellBatch(n, label) {
      const p = S(), pr = this.price;
      let k = 0;
      while (k < n && this.serveOne().ok) k++;
      if (k) {
        DTC.Economy.add(k * pr, this.data.short + ': ' + label + ' (' + k + ' phần)', 'quan', false, this.data.prop);
        p.day.n += k; p.day.rev += k * pr; p.total.n += k; p.total.rev += k * pr;
        DTC.emit('quan:sale', { price: k * pr });
      }
      return k;
    },
    // Vệ sinh an toàn thực phẩm: còn thiếu món nào (tên) · sàn còn bao nhiêu rác
    vsMissing() { const V = this.data.sits.veSinh; return Object.entries(V.need).filter(([id, n]) => this.lv(id) < n).map(([id, n]) => this.level(id, n).name.toLowerCase()); },
    vsPass(withTrash) { return !this.vsMissing().length && (!withTrash || this.trash.length <= this.data.sits.veSinh.trash); },
    // Đoàn kiểm tra: qua thì dán giấy chứng nhận (khách ×good), rớt thì phạt và hẹn sửa trong fix ngày (khách ×bad tới khi sửa xong)
    vsInspect() {
      const V = this.data.sits.veSinh, p = S(), miss = this.vsMissing(), dirty = this.trash.length > V.trash;
      p.vsHoan = null;
      if (!miss.length && !dirty) { this.mod('vsOk', { rate: V.good }, V.goodDays); return 'Đoàn đi một vòng, gật gù: “Chỗ rửa, thùng rác, tủ lạnh đủ hết. Sàn sạch.” Dán giấy chứng nhận ngay cửa, khách nhìn thấy yên tâm, tháng này quán đông hơn.'; }
      DTC.Economy.add(-V.fine, this.data.short + ': phạt vệ sinh an toàn thực phẩm', 'quan', false, this.data.prop);
      if (miss.length) { p.vs = { due: dayNo() + V.fix }; this.mod('vsBad', { rate: V.bad }, 999); }
      return 'Đoàn lập biên bản, phạt ' + U.moneyShort(V.fine) + '. ' + (miss.length ? 'Còn thiếu: ' + miss.join(', ') + '. Hẹn ' + V.fix + ' ngày nữa quay lại, chưa sửa là phạt thêm ' + U.moneyShort(V.again) + '. Tin lan ra, khách ngại ghé tới khi sửa xong (vô bảng quán → Nâng cấp).' : 'Sàn đầy rác, nhớ nhặt cho sạch (có người dọn rửa thì đỡ).');
    },
    // Mỗi sáng: sửa xong thì hết bị đồn · tới hạn chưa sửa thì phạt thêm · hoãn kiểm tra tới ngày thì đoàn tự tới
    vsCheck() {
      const p = S(), V = this.data.sits.veSinh;
      if (p.vsHoan && dayNo() >= p.vsHoan) DTC.emit('quan:vs', { text: this.vsInspect() });
      if (!p.vs) return;
      if (this.vsPass()) { p.vs = null; this.unmod('vsBad'); DTC.emit('quan:vs', { ok: true, text: 'Đoàn vệ sinh quay lại, quán đủ chuẩn rồi. Hết bị đồn, khách ghé lại như thường.' }); return; }
      if (dayNo() >= p.vs.due) {
        DTC.Economy.add(-V.again, this.data.short + ': phạt vệ sinh lần nữa (chưa sửa)', 'quan', false, this.data.prop);
        p.vs.due = dayNo() + V.fix;
        DTC.emit('quan:vs', { text: 'Đoàn vệ sinh quay lại, quán vẫn thiếu ' + this.vsMissing().join(', ') + '. Phạt thêm ' + U.moneyShort(V.again) + ', ' + V.fix + ' ngày nữa lại tới.' });
      }
    },
    sitOwn(e, who, ctx) {
      const X = this.data.sits, k = e.quan, say = t => { if (ctx) ctx.result = t; };
      if (k === 'tangCa' || k === 'tangCaNua') {
        const T = X.tangCa, want = k === 'tangCa' ? T.full : T.half;
        const solo = !(DTC.QuanStaff && DTC.QuanStaff.has('q-muc')) && !this.tempCrew, cap = solo ? Math.min(want, T.solo) : want;
        const got = this.sellBatch(cap, 'xưởng đặt suất tăng ca');
        if (got >= want) {
          if (k === 'tangCa') this.mod('tangCa', { rate: T.good }, T.days);
          say(k === 'tangCa' ? 'Cả bếp chạy hết công suất, ' + got + ' suất giao kịp giờ. Tổ trưởng khen: “Lần sau xưởng đặt chỗ em nữa.” Tuần này công nhân rủ nhau ra quán.' : 'Giao gọn ' + got + ' suất, nhẹ nhàng. Tổ trưởng gật đầu cảm ơn.');
        } else {
          this.mod('tangCa', { rate: T.bad }, T.days);
          say('Chỉ kịp ' + got + '/' + want + ' suất' + (solo && got >= cap ? ' (một mình múc không xuể, cần Phụ bếp)' : ' (hết đồ, hết sức nấu)') + '. Ca tăng ca có người nhịn đói, tuần này công nhân chê quán.');
        }
      } else if (k === 'thitGia' || k === 'thitBot' || k === 'thitChiu') {
        const T = X.thit;
        const o = k === 'thitGia' ? { meat: T.meat, price: T.up, rate: T.upRate } : k === 'thitBot' ? { meat: T.meat, less: T.less, rate: T.lessRate } : { meat: T.meat, rate: T.keepRate };
        this.mod('thit', o, T.days);
      } else if (k === 'tocXin') {
        DTC.Economy.add(-this.price, this.data.short + ': miễn tiền phần cơm có tóc', 'quan', false, this.data.prop);
        this.mod('toc', { rate: X.toc.xinRate }, X.toc.days);
      } else if (k === 'tocDoi') { this.serveOne(); this.mod('toc', { rate: X.toc.doiRate }, X.toc.days); }
      else if (k === 'tocCai') this.mod('toc', { rate: X.toc.caiRate }, X.toc.caiDays);
      else if (k === 'veSinh') say(this.vsInspect());
      else if (k === 'veSinhHoan') {
        if (S().vsHoan || S().vsHoanUsed === DTC.state.time.m) say('Đoàn không cho hoãn nữa: ' + this.vsInspect());
        else { S().vsHoan = dayNo() + X.veSinh.fix; S().vsHoanUsed = DTC.state.time.m; say('Đoàn đồng ý: “' + X.veSinh.fix + ' ngày nữa tụi tui quay lại.”' + (this.vsMissing().length ? ' Lo sắm cho đủ: ' + this.vsMissing().join(', ') + ' (bảng quán → Nâng cấp).' : ' Nhớ giữ sàn sạch rác.')); }
      } else if (k === 'ngatAn') {
        DTC.Economy.add(-X.ngat.feed, this.data.short + ': nuôi cơm cậu công nhân tới cuối tháng', 'quan', false, this.data.prop);
        this.mod('ngat', { rate: X.ngat.rate }, X.ngat.days);
      } else if (k === 'ngatSo') {
        const t = S().tab || (S().tab = { quen: 0, la: 0, n: 0 });
        t.quen += X.ngat.tab * this.data.price; t.n += X.ngat.tab;
        DTC.emit('quan:stock');
      } else if (k === 'ngapGiao') {
        const N = X.ngap;
        DTC.Economy.add(-N.cart, this.data.short + ': thuê ba gác chở cơm vô xưởng', 'quan', false, this.data.prop);
        const got = this.sellBatch(N.deliver, 'đưa cơm tận xưởng ngày ngập');
        this.mod('ngapHom', { rate: N.rain }, 1);
        this.mod('ngap', { rate: N.rate }, N.days, 1);
        say(got ? 'Mình với ba gác lội nước chở ' + got + ' suất vô tận xưởng. Công nhân vỗ tay: “Quán này chịu chơi!” Tuần sau ai cũng nhắc.' : 'Kho trống trơn, chở ba gác vô xưởng mà không có cơm. Thôi về.');
      } else if (k === 'ngapNghi') this.mod('ngapHom', { shut: true }, 1);
      else if (k === 'ngapMo') this.mod('ngapHom', { rate: X.ngap.rain }, 1);
      else if (k === 'tetDong') this.mod('tet', { shut: true }, X.tet.days);
      else if (k === 'tetBan') { this.mod('tet', { rate: X.tet.sell }, X.tet.days); this.mod('sauTetQuen', { rate: X.tet.after }, X.tet.afterDays, X.tet.days); }
      else if (k === 'sauTetBan') { DTC.Economy.add(-X.sauTet.ban, this.data.short + ': kê bàn vỉa hè mùa sau Tết', 'quan', false, this.data.prop); this.mod('sauTet', { rate: X.sauTet.banRate }, X.sauTet.days); }
      else if (k === 'sauTetNguoi') { DTC.Economy.add(-X.sauTet.nguoi, this.data.short + ': thuê người phụ tạm sau Tết', 'quan', false, this.data.prop); this.mod('sauTet', { rate: X.sauTet.nguoiRate, crew: true }, X.sauTet.days); }
      else if (k === 'sauTetKe') this.mod('sauTet', { rate: X.sauTet.keRate }, X.sauTet.keDays);
      else if (k === 'diNamNau') { DTC.Economy.add(-X.diNam.cook, this.data.short + ': đi chợ cho dì Năm nấu một bữa', 'quan', false, this.data.prop); this.mod('diNam', { rate: X.diNam.rate }, X.diNam.days); }
      else if (k === 'diNamQua') { DTC.Economy.add(-X.diNam.gift, this.data.short + ': quà biếu dì Năm về quê', 'quan', false, this.data.prop); this.mod('diNam', { rate: X.diNam.giftRate }, X.diNam.days); }
      else if (this.luaSit(k, who, ctx)) { /* Bước 4B */ }
      else if (k === 'dealKy' || k === 'dealGia' || k === 'dealKhong') this.dealSit(k, ctx);   // Bước 5B
      else return false;
      DTC.emit('quan:stock');
      return true;
    },
    // Tình huống quán bốc được không (situations.js eligible, sit.quan): đã sang quán đủ quanMonths tháng ·
    //   lua 'comp' đang cạnh tranh với chị Lụa đủ một tháng · lua 'near' / 'far' chị Lụa có / không nấu tạm giùm được · needMuc có Phụ bếp người ngoài
    sitOk(sit) {
      if (!this.own || DTC.state.time.m - (S().since || 0) < (sit.quanMonths || 0)) return false;
      const L = this.lua, x = DTC.QuanStaff && DTC.QuanStaff.get('q-muc');
      if (sit.lua === 'comp' && !(L && L.path === 'comp' && L.feud >= 1 && this.luaStall())) return false;
      if (sit.lua === 'near' && !this.luaFree) return false;
      if (sit.lua === 'far' && this.luaFree) return false;
      if (sit.needMuc && !(x && !x.lua && !x.tenant)) return false;
      return true;
    },

    // ----- Chị Lụa (Bước 4B, data/quan.js sits.lua). state.quan.lua = { path: 'bep' | 'hun' | 'comp', tid, m, feud, last } | null -----
    get lua() { const p = DTC.state && DTC.state.quan; return (p && p.lua) || null; },
    // Quán cơm chị Lụa ở cổng dãy KCN (chuỗi sp-lua, Specials stalls) mà chị còn ở
    luaStall() {
      const sp = DTC.state && DTC.state.specials, P = DTC.Props, prop = this.data.prop;
      const st = sp && sp.stalls ? sp.stalls.find(x => x.id === 'luaCom' && x.prop === prop) : null;
      return st && P && P.ready && P.has(prop) && P.run(prop, () => !!DTC.Tenants.get(st.who)) ? st : null;
    },
    luaTenant() {
      const st = this.luaStall(), L = this.lua, id = st ? st.who : L && L.tid, P = DTC.Props, prop = this.data.prop;
      return id && P && P.ready && P.has(prop) ? P.run(prop, () => DTC.Tenants.get(id)) || null : null;
    },
    // Chị Lụa đang nấu trong quán mình (bếp trưởng hoặc hùn)
    get luaWorking() { const x = DTC.QuanStaff && DTC.QuanStaff.ready && DTC.QuanStaff.get('q-muc'); return !!(x && x.lua); },
    // Còn rủ chị nấu tạm / hùn được: quán cổng còn mở, chưa giận quá
    get luaFree() { const L = this.lua; return !!this.luaStall() && (!L || (L.path === 'comp' && L.feud < this.data.sits.lua.hunMax)); },
    // Khách theo chị Lụa: về nấu thì khách quen của chị theo qua, cạnh tranh thì bị giành
    get luaMul() {
      const L = this.lua, X = this.data.sits.lua;
      if (!L) return 1;
      if (L.path === 'bep' || L.path === 'hun') return this.luaWorking ? (L.path === 'bep' ? X.bepMul : X.hunMul) : 1;
      return L.path === 'comp' && this.luaStall() ? X.compMul : 1;
    },
    // Hỏi chị Lụa (q-lua): có quán, quán chị ở cổng, mình đứng ở KCN; chưa chọn thì tháng sau hỏi lại
    luaCheck() {
      const p = DTC.state && DTC.state.quan, s = DTC.state;
      if (!p || !p.id || p.lua || !DTC.Props.ready || DTC.Props.cur !== this.data.prop || p.luaAskM === s.time.m || DTC.Situations.waiting('q-lua')) return;
      const st = this.luaStall();
      if (!st) return;
      p.luaAskM = s.time.m;
      DTC.Situations.schedule('q-lua', st.who, null, s.time.day + s.time.t + 0.05);
    },
    // Chị về nấu cho mình: dẹp quán cổng (hết tiền mặt bằng), làm Phụ bếp; phụ bếp cũ nhường chỗ (trả đủ lương ngày làm). Trả tên phụ bếp cũ
    luaJoin(path, t) {
      const QS = DTC.QuanStaff, X = this.data.sits.lua, old = QS.get('q-muc'), sp = DTC.state.specials;
      if (old) QS.fire('q-muc');
      if (sp && sp.stalls) sp.stalls = sp.stalls.filter(x => !(x.id === 'luaCom' && x.prop === this.data.prop));
      const pr = QS.tenantPerson(t, 'q-muc', X.tier);
      Object.assign(pr, { lua: true, mood: 'cham', tenantMul: 1, wage: path === 'bep' ? this.luaWage : 0 });
      QS.hire('q-muc', pr);
      t.happy = U.clamp(t.happy + X.happy, 0, 100);
      const L = this.lua;
      S().lua = { path, tid: t.id, m: DTC.state.time.m, feud: L ? L.feud : 0, last: null };
      this.unmod('luaWar');
      DTC.emit('quan:lua', { path });
      return old ? old.call : null;
    },
    get luaWage() { const X = this.data.sits.lua; return r50k(DTC.QuanStaff.info('q-muc').wage * DTC.Hire.tier(X.tier).wage * X.bepWage); },
    // Đầu tháng: đang cạnh tranh thì chị giận thêm, bớt vui
    luaMonth() {
      const L = this.lua;
      if (!L || L.path !== 'comp' || !this.luaStall()) return;
      L.feud++;
      const t = this.luaTenant();
      if (t) t.happy = U.clamp(t.happy - this.data.sits.lua.feud, 0, 100);
    },
    // Cuối tháng (sau khi trả lương, QuanStaff.pay gọi): hùn thì chia đôi lời, lỗ thì chị góp bù một nửa
    luaSplit() {
      const L = this.lua, p = DTC.state && DTC.state.quan;
      if (!p || !p.id) return;
      const net = p.mon ? p.mon.net : 0;
      p.mon = { net: 0 };
      if (!L || L.path !== 'hun' || !this.luaWorking || !net) return;
      const share = Math.round(Math.abs(net) * this.data.sits.lua.share / 10000) * 10000;
      if (!share) return;
      capital = true;
      DTC.Economy.add(net > 0 ? -share : share, net > 0 ? 'Chia lời quán cơm cho chị Lụa (hùn ' + Math.round(this.data.sits.lua.share * 100) + '%)' : 'Chị Lụa góp bù lỗ quán cơm (hùn)', 'quan', false, this.data.prop);
      capital = false;
      L.last = { net, share: net > 0 ? share : -share, m: DTC.state.time.m };
      DTC.emit('quan:luaSplit', L.last);
    },
    luaSit(k, who, ctx) {
      const X = this.data.sits.lua, W = X.war, say = t => { if (ctx) ctx.result = t; }, QS = DTC.QuanStaff;
      if (k === 'luaBep' || k === 'luaHun' || k === 'luaRuHun') {
        const t = who && who.id === (this.luaStall() || {}).who ? who : this.luaTenant(), L = this.lua;
        if (!t || !this.luaStall()) { say('Chị Lụa không còn ở dãy nữa.'); return true; }
        if (k === 'luaRuHun' && L && L.feud >= X.hunMax) {
          this.mod('luaWar', { rate: W.rate }, W.days);
          say('Chị Lụa lắc đầu: “Giành khách cả mấy tháng giờ mới rủ hùn? Thôi, ai bán nấy.” Chị giảm giá tiếp, quán mình vắng hẳn tháng này.');
          return true;
        }
        const old = this.luaJoin(k === 'luaBep' ? 'bep' : 'hun', t), was = old ? ' ' + old.replace(/^./, c => c.toUpperCase()) + ' (phụ bếp cũ) nhận đủ lương ngày làm rồi nghỉ.' : '';
        say(k === 'luaBep'
          ? 'Chị Lụa dẹp quán cổng, xách nồi qua: “Từ mai chị đứng bếp cho em.” Khách quen của chị theo qua quán mình. Lương ' + U.moneyShort(this.luaWage) + ' một tháng; dãy mất tiền mặt bằng quán cổng.' + was
          : 'Chị Lụa dẹp quán cổng, về đứng bếp chung: “Chị lo nồi niêu, em lo mặt bằng với người làm. Cuối tháng lời chia đôi, lỗ cũng chia đôi.” Khách hai quán gộp lại một.' + was);
        return true;
      }
      if (k === 'luaComp') { const st = this.luaStall(); S().lua = { path: 'comp', tid: st ? st.who : null, m: DTC.state.time.m, feud: 0, last: null }; DTC.emit('quan:lua', { path: 'comp' }); return true; }
      if (k === 'luaGiam') { this.mod('luaWar', { price: -W.cut }, W.days); if (this.lua) this.lua.feud++; return true; }
      if (k === 'luaGiu') {
        const nice = this.fx.fame >= W.fame;
        this.mod('luaWar', { rate: nice ? W.fameRate : W.rate }, W.days);
        say(nice ? 'Mình giữ giá. Quán mình sạch đẹp, quạt mát, khách quen vẫn ghé, chỉ vài người ham rẻ qua bên chị.' : 'Mình giữ giá, nấu kỹ hơn. Mà quán mình còn cũ, khách ham rẻ kéo qua bên chị hết, tháng này vắng hẳn. (Nâng cấp quán cho khang trang thì khách quý hơn.)');
        return true;
      }
      if (k === 'dauBepTang' || k === 'dauBepDi' || k === 'dauBepLua') {
        const x = QS.get('q-muc');
        if (!x || x.lua) { say('Phụ bếp không còn ở quán nữa.'); return true; }
        if (k === 'dauBepTang') { x.wage = r50k(x.wage * X.dauBep.raise); say(x.call.replace(/^./, c => c.toUpperCase()) + ' cười tít: “Vậy em ở lại.” Lương mới ' + U.moneyShort(x.wage) + ' một tháng.'); return true; }
        QS.fire('q-muc', k === 'dauBepDi' ? 'nghi' : null);
        if (k === 'dauBepLua') {
          this.mod('luaTam', { crew: true }, X.dauBep.tam);
          const t = this.luaTenant();
          if (t) t.happy = U.clamp(t.happy + 2, 0, 100);
          say(x.call.replace(/^./, c => c.toUpperCase()) + ' qua quán kia. Chị Lụa gửi quán cổng cho chị Thắm, qua nấu giùm ' + X.dauBep.tam + ' ngày: “Lo kiếm phụ bếp mới đi nghen.” Mình đi vắng quán vẫn bán.');
        }
        return true;
      }
      return false;
    },

    // ----- Sang quán -----
    // Có dãy KCN từ tháng nào (ghi lần đầu thấy), đủ tháng chưa
    offerReady() {
      if (!DTC.state || !DTC.Chapters.has('day2')) return false;
      const p = S(), Q = D().com, m = DTC.state.time.m;
      if (p.id || p.gone || !DTC.Props.has(Q.prop)) return false;
      if (p.seenSince[Q.prop] == null) p.seenSince[Q.prop] = m;
      return m - p.seenSince[Q.prop] >= Q.buy.afterMonths;
    },
    offerCheck() {
      if (!this.offerReady()) return;
      const p = S(), Q = D().com, s = DTC.state;
      if (p.askedM === s.time.m || s.time.day < Q.buy.day || DTC.Props.cur !== Q.prop || DTC.Render.where !== 'day' || DTC.Situations.waiting('q-di-nam')) return;
      p.askedM = s.time.m;
      DTC.Situations.schedule('q-di-nam', null, null, s.time.day + s.time.t + 0.05);
    },
    // Bấm mặt tiền quán khi chưa có: đủ điều kiện thì dì Năm qua hỏi liền (trả ''), chưa thì trả câu giải thích (toast)
    frontTap() {
      const p = S(), Q = D().com, s = DTC.state, m = s.time.m, gia = ' (Sang quán ' + U.moneyShort(Q.buy.price) + '.)';
      if (this.own) return null;
      if (p.gone) return 'Quán cơm giờ của người khác rồi: dì Năm đã sang cho người ta, con trai dì đón dì về quê.';
      if (!DTC.Chapters.has('day2') || !DTC.Props.has(Q.prop)) return 'Quán cơm dì Năm. Có dãy trọ ở khu này thì dì mới tính chuyện sang quán.';
      if (DTC.Situations.waiting('q-di-nam')) return 'Dì Năm đang qua nói chuyện sang quán với mình đó.';
      if (!this.offerReady()) {
        const at = p.seenSince[Q.prop] + Q.buy.afterMonths, n = at - m;
        return 'Dì Năm: “Con mới về đây, ở cho quen khu đã. ' + (n <= 1 ? 'Tháng sau' : n + ' tháng nữa') + ', từ ngày ' + Q.buy.day + ' con có mặt ở dãy KCN thì dì qua nói chuyện sang quán.”' + gia;
      }
      if (s.time.day < Q.buy.day) return 'Dì Năm: “Ngày ' + Q.buy.day + ' dì tính sổ xong, con có mặt ở đây thì dì qua nói chuyện sang quán nha.”' + gia;
      if (DTC.Render.where !== 'day') return null;
      p.askedM = m;
      DTC.Situations.schedule('q-di-nam', null, null, s.time.day + s.time.t + 0.05);
      return '';
    },
    buy() {
      const p = S(), Q = D().com;
      if (p.id || DTC.state.money < Q.buy.price) return false;
      DTC.Economy.add(-Q.buy.price, 'Sang quán cơm của dì Năm', 'quan', false, Q.prop);
      Object.assign(p, { id: 'com', lvl: 1, since: DTC.state.time.m, stock: {}, order: null });
      for (const [id, n] of Object.entries(Q.stock.start)) this.add(id, n);
      DTC.emit('quan:buy', { id: 'com' });
      return true;
    },
    sitEffect(e, who, ctx) {
      if (!e.quan) return false;
      if (e.quan === 'lamThem' || e.quan === 'khongLamThem') return DTC.QuanStaff.sitEffect(e, who, ctx);   // người thuê KCN xin phụ quán (Bước 2C)
      if (e.quan === 'xoaNo' || e.quan === 'thuNo' || e.quan === 'doiNo') {   // q-so-no: ngày lương mà xưởng vừa cắt giảm
        const T = this.data.tab, m = DTC.state.time.m;
        if (e.quan === 'xoaNo') {
          const lost = this.tabTotal;
          S().tab = { quen: 0, la: 0, n: 0 };
          S().tabMood = { until: m + 1, mul: T.xoaMul };
          DTC.emit('quan:payday', { got: 0, lost, full: 0, half: 0, gone: 0, how: 'xoa' });
          DTC.emit('quan:stock');
        } else {
          const o = this.settle(e.quan === 'doiNo' ? T.doi : T.cut, e.quan === 'doiNo' ? 'doi' : 'cut');
          if (e.quan === 'doiNo') S().tabMood = { until: m, mul: T.doiMul };
          if (ctx) ctx.result = (e.quan === 'doiNo' ? 'Mình đứng ngay cổng xưởng giờ tan ca, đòi từng người. ' : 'Ai có thì trả, ai kẹt thì hẹn. ') + this.settleText(o)
            + (e.quan === 'doiNo' ? ' Tiếng đồn quán đòi nợ gắt lan khắp xưởng, tháng này vắng khách hẳn.' : '');
        }
        return true;
      }
      if (this.own && this.sitOwn(e, who, ctx)) return true;   // Bước 4A
      const p = S(), Q = D().com;
      if (e.quan === 'sang') {
        if (!this.buy()) {
          if (p.choM !== DTC.state.time.m) { p.asks++; p.choM = DTC.state.time.m; }   // bấm quán hỏi lại trong tháng: không tính thêm lần
          if (ctx) ctx.result = 'Dì Năm cười hiền: “Chưa đủ tiền hả con? Dì chờ thêm một tháng nữa, tháng sau dì hỏi lại nha.” (Cần ' + U.moneyShort(Q.buy.price) + '.)';
        }
      } else if (e.quan === 'cho') {
        if (p.choM !== DTC.state.time.m) { p.asks++; p.choM = DTC.state.time.m; }
        if (p.asks > Q.buy.maxAsk) {
          p.gone = true;
          if (ctx) ctx.result = 'Dì Năm gật đầu: “Thôi để dì sang cho người khác nha con, con trai dì giục về quê rồi.” Quán cơm giờ của người khác.';
        }
      }
      return true;
    },

    // ----- Mỗi ngày -----
    dayStart() {
      if (!DTC.state || !DTC.state.quan) return;
      const p = S();
      if (p.id && (p.day.n || p.day.lost || p.day.late)) DTC.emit('quan:day', { day: Object.assign({}, p.day) });
      if (p.id) { p.week = (p.week || []).concat(p.day.n + (p.day.plan || 0)).slice(-7); }
      p.day = blankDay();
      if (p.id) { this.spoil(); this.paydayCheck(); this.modsPrune(); this.vsCheck(); this.rankCheck(); }
      this.offerCheck();
      this.storyCheck();
      this.luaCheck();
      this.dealCheck();
    },

    // Chữ trong tình huống: {quan:gia}
    text(f) {
      if (f === 'vsThieu') { const m = this.vsMissing(); return m.length ? 'Nhìn quanh, quán còn thiếu ' + m.join(', ') + '.' : 'Nhìn quanh, chỗ rửa, thùng rác, tủ lạnh đủ cả' + (this.trash.length > this.data.sits.veSinh.trash ? ', mỗi tội sàn còn rác.' : '.'); }
      if (f === 'giaMoi') return U.moneyShort(this.data.price + this.data.sits.thit.up);
      if (f === 'tangCa') return this.data.sits.tangCa.full;
      if (f === 'luaLuong') return U.moneyShort(this.luaWage);
      const fa = DTC.state.quan.dealAsk && this.firm(DTC.state.quan.dealAsk.firm), DL = this.data.deal;
      if (f === 'xuong') return fa ? fa.name : 'Xưởng';
      if (f === 'quanDoc') return fa ? fa.boss : 'quản đốc';
      if (f === 'dealN') return fa ? fa.n : '';
      if (f === 'xung') return fa ? fa.xung : 'chị';
      if (f === 'dealGia') return U.moneyShort(DL.price);
      if (f === 'dealMacCa') return U.moneyShort(DL.haggle);
      if (f === 'dealThang') return DL.months;
      if (f === 'dealSuc') {                        // bếp đủ sức không
        const other = this.deals.reduce((a, d) => a + d.n, 0), n = fa ? fa.n : 0, avg = Math.round(this.avgDay);
        return 'Bếp nấu tối đa ' + this.cookCap + ' phần một ngày' + (other ? ', đang giao ' + other + ' suất cho xưởng khác' : '') + '' + (avg ? ', tuần qua bán trung bình ' + avg + ' phần' : '') + '. Nhận thêm ' + n + ' suất thì còn chừng ' + Math.max(0, this.cookCap - other - n) + ' phần cho khách ăn tại quán.';
      }
      if (f === 'luaThay') { const x = DTC.QuanStaff.get('q-muc'); return x && !x.lua ? ', ' + x.call + ' nhường chỗ' : ''; }
      if (f === 'muc') { const x = DTC.QuanStaff.get('q-muc'); return x ? x.call : 'phụ bếp'; }
      if (f === 'giaCat') return U.moneyShort(this.data.price - this.data.sits.lua.war.cut);
      if (f === 'conNau') {                          // xưởng đặt suất: hôm nay còn múc được bao nhiêu phần (bếp, gạo, món mặn)
        const n = Math.max(0, Math.min(this.cookLeft, this.have('gao'), this.dishes.reduce((a, id) => a + this.have(id), 0)));
        const solo = !(DTC.QuanStaff && DTC.QuanStaff.has('q-muc')) && !this.tempCrew;
        return 'Bếp với kho hôm nay còn đủ chừng ' + n + ' phần' + (solo ? ', mà chưa có Phụ bếp thì một mình múc tối đa ' + this.data.sits.tangCa.solo + ' suất' : '') + '.';
      }
      if (f === 'tangCaNua') return this.data.sits.tangCa.half;
      return f === 'gia' ? U.moneyShort(D().com.buy.price) : f === 'so' ? U.moneyShort(this.tabTotal) : DTC.QuanStaff.text(f);
    },
  });
})();
