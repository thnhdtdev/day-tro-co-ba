// Dãy vắng chủ chạy ngầm (Chương 4 Bước 3A, KICH-BAN-CHUONG-4.md mục "Dãy mình không đứng").
//   Mình đứng dãy nào thì dãy đó chạy đầy đủ như cũ. Dãy kia (Props.owned khác Props.cur) tính gọn, không vẽ:
//   - Mỗi ngày (day:start): người làm của dãy đó đi làm (tính ngày công), phòng trống có khả năng cho thuê (có quản lý: giá 95–100%
//     giá hợp lý theo bậc; không có: khả năng ×0,4, giá 85%), phòng có người thỉnh thoảng hư vặt (có thợ sửa thì sửa liền, không thì để đó).
//   - Cuối tháng (month:end): trả lương người làm dãy đó. Lúc tổng kết (Rent.toSummary gọi month()): quản lý thu tiền (người hay khất trả
//     70%, bậc Giỏi trở lên 90%; không có quản lý: thu 60%, còn lại thành nợ), hài lòng như thường (+ "chủ trọ bỏ bê" −2 khi không có
//     quản lý), báo dọn đi / dọn đi, hao độ bền, wifi. Kết quả thành khối "Quản lý thu" trong bảng tổng kết (state.monthEnd.away).
//   - Hẻm 47 và Trọ Xanh cùng hẻm (Props.alley): mình đứng bên này vẫn đi qua gõ cửa được → coi như có người coi (thu đủ, không bỏ bê).
//   Dừng khi vắng chủ: chuyện cuộc đời, người đặc biệt, người cũ quay lại, tình huống, gõ cửa từng phòng, tiệc (không gọi các hệ thống đó).
//   Mọi việc chạy trên dữ liệu dãy kia bằng Props.run (đổi chỗ tạm), Props.sim = id lúc đó (People không dựng người, UI không báo).
// Bước 3B: QUẢN LÝ GỌI. Tình huống của dãy vắng chủ (hàng chờ ghi prop, js/systems/situations.js) tới giờ thì fire():
//   - chuyện chung (không dính người thuê / người làm dãy đó): hiện như thường, hệ quả chạy trên dãy đó;
//   - cùng hẻm (Trọ Xanh ↔ hẻm 47): hiện như thường, tiêu đề ghi tên dãy (mình chạy qua là tới);
//   - chuyện lớn (bigOk: người đặc biệt, cuộc đời, bàn giao) không gọi: chờ mình tới (state.away.wait), quá C.waitDays ngày thì quản lý tự xử;
//   - có quản lý, tháng này dãy đó chưa gọi đủ C.calls cuộc: "📞 Anh Phát gọi từ Làng Đại Học", chọn như tình huống thường;
//   - còn lại: quản lý tự chọn phương án tốt (Staff.bestChoice), không có quản lý thì chọn lười; chỉ báo tin (toast, log.news).
//   Mỗi tháng dãy vắng chủ cũng được bốc 1–2 tình huống (remoteOk: tình huống của người thuê, không phải chuyện riêng hẻm 47).
//   Người quen lên quản lý dãy thứ hai (offerCheck, mỗi dãy một lần, khi mình đứng hẻm 47 mà dãy kia chưa có quản lý):
//   bé Ngân trông tiệm từ bậc Giỏi xin qua (c4-ngan-quan-ly), không thì anh Phát xin chuyển qua (c4-phat-qua).
// state.away = { log: { id: { in: [{ call, room, rent }], fix: tiền, broke: số món, wage: lương, news: [{ title, choice, by }] } },
//                wait: [{ key, id, who, other, prop, at (ngày tuyệt đối) }], calls: { m, n: { id: số cuộc } },
//                asked: { id: true } (đã hỏi người quen lên quản lý), offer: { prop, who: 'ngan' | 'phat' } }
// Bước 3C: XEM NHANH trên Bản đồ (js/ui/map.js): quick(id) gom số phòng, tiền phòng tháng này, quản lý, chuyện chờ, tin tháng này,
//   đồ hư, người báo dọn đi. Có người coi (quản lý / cùng hẻm) thì sửa từ xa (fixAll) và Giữ chân từ xa (keep) được.
//   alerts(id) / alertCount: dấu "!" trên Bản đồ và chấm đỏ nút Bản đồ (chuyện chờ mình tới, bàn giao, người báo đi giữ được).
// Sự kiện: away:rent { id, tenant, price } · away:wait { id, sit } · away:call { id, sit } · away:news { id, title, choice, by }
//          · away:fix { id, n, cost } · away:keep { id, tenant, how }
(function () {
  const U = DTC.util;
  const P = () => DTC.data.props;
  const C = {
    rentDay: 0.12,            // phòng trống mỗi ngày: khả năng có người thuê (có quản lý, sao 3,5): trống chừng 8 ngày
    noMgr: 0.4,               // không có quản lý: khả năng × này
    price: [0.95, 0.97, 0.99, 1],   // giá cho thuê theo bậc quản lý (data/hire.js tiers)
    nearPrice: 0.97,          // cùng hẻm (mình chạy qua lại)
    noMgrPrice: 0.85,
    payAsk: [0.7, 0.7, 0.9, 0.9],   // người hay khất trả bao nhiêu khi quản lý thu (theo bậc)
    payNoMgr: 0.6,
    neglect: -2,              // hài lòng mỗi tháng khi không ai coi
    calls: 2,                 // quản lý gọi tối đa mỗi tháng mỗi dãy
    waitDays: 7,              // chuyện lớn chờ mình tới, quá số ngày này quản lý tự xử
    offerAfter: 2,            // sang tên xong bao nhiêu ngày thì người quen xin lên quản lý
  };
  const dayAbs = () => DTC.state.time.m * DTC.CONFIG.time.daysPerMonth + DTC.state.time.day;
  const cap = s => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  // Chuyện riêng hẻm 47 / thế giới chung: không bốc cho dãy vắng chủ
  const LOCAL = /^(sp|life|c4|tx|ev|mt|ks|ct|hui|nha|hood|nl|tn|t3)-/;
  // Chuyện lớn: chờ mình tới
  const BIG = /^(sp|life|c4)-/;
  const r10k = n => Math.round(n / 10000) * 10000;
  const r50 = n => Math.round(n / 50000) * 50000;

  DTC.module('Away', {
    C,
    newGame(s) { s.away = { log: {}, wait: [], calls: { m: -1, n: {} }, asked: {}, offer: null }; },
    afterLoad(s) {
      if (!s.away) this.newGame(s);
      const a = s.away;
      if (!a.wait) a.wait = [];
      if (!a.calls) a.calls = { m: -1, n: {} };
      if (!a.asked) a.asked = {};
      if (a.offer === undefined) a.offer = null;
    },

    init() {
      DTC.on('day:start', () => { this.day(); this.waitCheck(); this.offerCheck(); });
      DTC.on('month:end', () => this.payStaff());
      DTC.on('month:start', () => { if (DTC.state.away) DTC.state.away.log = {}; });
      DTC.on('prop:change', ({ to }) => this.arrive(to));
      DTC.on('situation:remote', e => this.news(e));
    },

    get ready() { return !!(DTC.state && DTC.state.away && DTC.Props.ready); },
    // Các dãy đang vắng chủ
    ids() { return this.ready ? DTC.Props.owned.filter(id => id !== DTC.Props.cur) : []; },
    log(id) { const L = DTC.state.away.log; L[id] = L[id] || { in: [], fix: 0, broke: 0, wage: 0 }; if (!L[id].news) L[id].news = []; return L[id]; },
    // Cùng hẻm với chỗ mình đang đứng (hẻm 47 ↔ Trọ Xanh)
    near(id) { return DTC.Props.alley(id) && DTC.Props.inAlley; },
    // Quản lý của dãy id: { call, tier, look } hoặc null (gọi được cả khi không đứng ở đó)
    manager(id) {
      if (!DTC.Props.has(id)) return null;
      const st = DTC.Props.of(id).staff, x = st && st.list && st.list.quanly;
      return x ? { call: x.call, tier: x.tier || 0, look: x.look, name: x.name } : null;
    },
    // Đang chạy ngầm dãy này: có người coi không (quản lý hoặc mình ở cùng hẻm)
    watched(id) { return !!this.manager(id) || this.near(id); },
    // Thêm vào hài lòng (happiness.js parts) khi đang tính cho dãy vắng chủ
    parts() {
      const id = DTC.Props.sim;
      if (!id || !this.ready || this.watched(id)) return [];
      return [{ v: C.neglect, why: 'chủ trọ bỏ bê' }];
    },

    // ----- Quản lý gọi (Bước 3B) -----
    // Tình huống bốc được cho dãy vắng chủ: chuyện của người thuê, không phải chuyện riêng hẻm 47
    remoteOk(x) { return (!!x.area || (!!x.who && x.who !== 'none')) && !LOCAL.test(x.id) && !x.roof; },   // tình huống khu (Bước 4B) cũng được
    // Chuyện dính tới dãy đó (người thuê / người làm / bàn giao): không thì là chuyện chung, hiện như thường
    bound(x, q) { return !!q.who || (!!x.who && x.who !== 'none') || !!x.area || /^(nl|tn|c4|ch)-/.test(x.id); },
    big(x) { return BIG.test(x.id) || !!x.big; },
    waits(id) { const w = this.ready ? DTC.state.away.wait : []; return id ? w.filter(x => x.prop === id) : w; },
    callsLeft(id) {
      const c = DTC.state.away.calls, m = DTC.state.time.m;
      if (c.m !== m) { c.m = m; c.n = {}; }
      return C.calls - (c.n[id] || 0);
    },
    // Lựa chọn khi không hỏi mình: quản lý chọn phương án tốt (chuyện nhỏ), không thì lựa chọn lười / rẻ nhất
    decide(x, inst, mgr) {
      const best = mgr ? DTC.Staff.bestChoice(x, inst, true) : null;
      if (best != null) return best;
      const lazy = x.choices.findIndex(c => c.lazy);
      if (lazy >= 0) return lazy;
      let i = 0;
      x.choices.forEach((c, k) => { if ((c.cost || 0) < (x.choices[i].cost || 0)) i = k; });
      return i;
    },
    // Mục hàng chờ q của dãy q.prop tới giờ mà mình không đứng ở đó (Situations.update gọi)
    fire(q, x) {
      const id = q.prop, Sit = DTC.Situations, run = extra => DTC.Props.run(id, () => Sit.fire(q, x, extra));
      if (!this.bound(x, q)) return run({ inst: { prop: id } });
      if (this.near(id)) return run({ inst: { prop: id, near: true } });
      if (this.big(x)) {
        DTC.state.away.wait.push({ key: q.key, id: q.id, who: q.who || null, other: q.other || null, prop: id, at: dayAbs() });
        DTC.emit('away:wait', { id, sit: x });
        return true;
      }
      const mgr = this.manager(id);
      if (mgr && this.callsLeft(id) > 0) {
        const ok = run({ inst: { prop: id, call: mgr.call } });
        if (ok) { const n = DTC.state.away.calls.n; n[id] = (n[id] || 0) + 1; DTC.emit('away:call', { id, sit: x }); }
        return ok;
      }
      return run({ inst: { prop: id, by: mgr ? mgr.call : null }, decide: (sx, inst) => this.decide(sx, inst, !!mgr) });
    },
    // Tới dãy có chuyện chờ: hiện từng chuyện như thường
    arrive(to) {
      if (!this.ready) return;
      const a = DTC.state.away, list = a.wait.filter(w => w.prop === to);
      if (!list.length) return;
      a.wait = a.wait.filter(w => w.prop !== to);
      for (const w of list) { const x = DTC.data.situations.find(s => s.id === w.id); if (x) DTC.Situations.fire(w, x); }
    },
    // Chờ quá lâu: quản lý tự xử (không có quản lý thì chọn lười)
    waitCheck() {
      if (!this.ready) return;
      const a = DTC.state.away, now = dayAbs();
      for (const w of a.wait.slice()) {
        if (now - w.at < C.waitDays && DTC.Props.has(w.prop)) continue;
        a.wait = a.wait.filter(o => o !== w);
        const x = DTC.data.situations.find(s => s.id === w.id);
        if (!x || !DTC.Props.has(w.prop)) continue;
        if (w.prop === DTC.Props.cur) { DTC.Situations.fire(w, x); continue; }
        const mgr = this.manager(w.prop);
        DTC.Props.run(w.prop, () => DTC.Situations.fire(w, x, { inst: { prop: w.prop, by: mgr ? mgr.call : null, late: true }, decide: (sx, inst) => this.decide(sx, inst, !!mgr) }));
      }
    },
    // Tin quản lý báo (tự xử): ghi sổ tháng, toast
    news({ inst, title, text, choice }) {
      if (!inst || !inst.prop || inst.prop === DTC.Props.standing) return;
      const id = inst.prop, short = DTC.Props.short(id), by = inst.by;
      this.log(id).news.push({ title, choice, by });
      const head = by ? '📞 ' + cap(by) + (inst.late ? ' đợi không được, tự xử' : ' tự xử') : '📰 Tin từ ' + short;
      DTC.UI.toast(head + ' (' + short + '): ' + title + (choice ? ' → “' + choice + '”' : '') + (text ? '. ' + text : ''), 6000);
      DTC.emit('away:news', { id, title, choice, by });
    },

    // ----- Xem nhanh (Bước 3C) -----
    quick(id) {
      if (!DTC.Props.has(id)) return null;
      const mgr = this.manager(id), near = this.near(id), watched = !!mgr || near, L = this.log(id);
      const q = DTC.Props.run(id, () => {
        const rooms = DTC.state.rooms, ts = DTC.Tenants.list(), U2 = DTC.data.upgrades;
        const broke = [];
        for (const r of rooms) {
          for (const k of r.broken) { const kind = U2.breakdowns.find(b => b.id === k); if (kind) broke.push({ room: r.id, kind: k, label: DTC.House.label ? DTC.House.label(r.id) : r.id, name: kind.name, cost: DTC.Upkeep.breakCost(kind) }); }
          if (r.leak) broke.push({ room: r.id, label: DTC.House.label ? DTC.House.label(r.id) : r.id, name: 'Trần dột', cost: U2.leakFix, leak: true });
        }
        const leaving = ts.filter(t => t.leavingAt != null && !t.evicted).map(t => ({
          id: t.id, call: t.call, room: DTC.House.label ? DTC.House.label(t.room) : t.room, happy: Math.round(t.happy), at: t.leavingAt,
          keep: watched && DTC.Tenants.canKeep(t), sudden: !!t.sudden,
          ok: { cut: DTC.Tenants.keepCheck(t, 'cut'), debt: DTC.Tenants.keepCheck(t, 'debt'), gift: DTC.Tenants.keepCheck(t, 'gift') },
        }));
        return {
          rooms: rooms.length, full: rooms.filter(r => r.tenant).length, rep: DTC.state.rep,
          rent: ts.reduce((a, t) => a + DTC.Rent.due(t), 0), owed: ts.reduce((a, t) => a + (t.owedAmount || 0), 0),
          sad: ts.filter(t => t.happy < 40 && t.leavingAt == null).length, broke, leaving,
        };
      });
      const W = DTC.state.away.wait.filter(w => w.prop === id).map(w => {
        const x = DTC.data.situations.find(s2 => s2.id === w.id);
        return { title: x ? String(x.title).replace(/\{[^}]*\}/g, '').replace(/\s+/g, ' ').trim() : w.id, days: Math.max(0, C.waitDays - (dayAbs() - w.at)) };
      });
      return Object.assign(q, {
        id, name: DTC.Props.title(id), short: DTC.Props.short(id), mgr: mgr ? { call: mgr.call, tier: DTC.Hire.tier(mgr.tier).name, look: mgr.look } : null,
        near, watched, waits: W, handover: !!(DTC.Branch && DTC.Branch.alert(id)), special: DTC.Specials.waitingAt(id) ? DTC.Specials.ofArea(id) : null, news: L.news.slice(-3).reverse(), newIn: L.in.length, fixed: L.fix,
        collect: near ? 1 : mgr ? 1 : C.payNoMgr, calls: C.calls - this.callsLeft(id),
        fixCost: q.broke.reduce((a, b) => a + b.cost, 0),
      });
    },
    // Sửa hết đồ hư từ xa (quản lý gọi thợ, giá như sửa tại chỗ). Trả { n, cost } hoặc { why }
    fixAll(id) {
      if (!this.watched(id)) return { why: 'Không ai ở đó mở cửa cho thợ' };
      const q = this.quick(id);
      if (!q.broke.length) return { why: 'Không có gì hư' };
      if (DTC.state.money < q.fixCost) return { why: 'Thiếu tiền' };
      let n = 0, cost = 0;
      DTC.Props.run(id, () => {
        for (const b of q.broke) {
          const before = DTC.state.money;
          if (b.leak ? DTC.Upkeep.fixLeak(b.room) : DTC.Upkeep.fixBreak(b.room, b.kind)) { n++; cost += before - DTC.state.money; }
        }
      });
      DTC.emit('away:fix', { id, n, cost });
      return { n, cost };
    },
    // Giữ chân từ xa (quản lý nói giùm): như nút Giữ chân ở thẻ người thuê
    keep(id, tid, how) {
      if (!this.watched(id)) return false;
      const ok = DTC.Props.run(id, () => DTC.Tenants.keep(tid, how));
      if (ok) DTC.emit('away:keep', { id, tenant: tid, how });
      return ok;
    },
    // Việc cần mình ở dãy id: chuyện chờ mình tới, bàn giao, người báo dọn đi còn giữ được (có người coi)
    alerts(id) {
      if (!this.ready || !DTC.Props.has(id) || id === DTC.Props.standing) return 0;
      let n = this.waits(id).length + (DTC.Branch && DTC.Branch.alert(id) ? 1 : 0) + (DTC.Specials.waitingAt(id) ? 1 : 0);   // Chương 4 Bước 5A: người đặc biệt chờ gặp
      if (this.watched(id)) n += DTC.Props.run(id, () => DTC.Tenants.list().filter(t => DTC.Tenants.canKeep(t)).length);
      return n;
    },
    get alertCount() { return this.ready ? DTC.Props.owned.reduce((a, id) => a + this.alerts(id), 0) : 0; },

    // ----- Người quen lên quản lý dãy thứ hai -----
    offerCheck() {
      if (!this.ready || !DTC.Staff.on || !DTC.Props.atHome || DTC.Props.sim) return;
      const a = DTC.state.away, b = DTC.state.branch;
      if (a.offer || !b || !b.own || a.asked[b.own] || DTC.Situations.waiting('c4-ngan-quan-ly') || DTC.Situations.waiting('c4-phat-qua')) return;
      const id = b.own;
      if (DTC.Props.alley(id) || !(b.hand && b.hand.done) || this.manager(id)) return;    // Trọ Xanh cùng hẻm: mình coi được
      const seen = a.seen || (a.seen = {});               // ngày đầu thấy đã bàn giao xong: đợi vài ngày rồi người quen mới xin
      if (seen[id] == null) seen[id] = dayAbs();
      if (dayAbs() - seen[id] < C.offerAfter) return;
      const ngan = DTC.Shop.staff, phat = DTC.Staff.get('quanly');
      let who = null;
      if (ngan && ngan.known === 'ngan' && ngan.tier >= 2 && ngan.quitAt == null) who = 'ngan';
      else if (phat && phat.known === 'phat' && phat.quitAt == null) who = 'phat';
      a.asked[id] = true;
      if (!who) return;
      a.offer = { prop: id, who };
      DTC.Situations.schedule(who === 'ngan' ? 'c4-ngan-quan-ly' : 'c4-phat-qua', null, null, DTC.state.time.day + (who === 'ngan' ? 0.75 : 0.35));
    },
    get offerLook() {
      const o = this.ready && DTC.state.away.offer;
      const p = o && (o.who === 'ngan' ? DTC.Shop.staff : DTC.Props.run(DTC.Props.home, () => DTC.Staff.get('quanly')));
      return p ? p.look : DTC.Looks.fixed(o && o.who === 'phat' ? 'anhPhat' : 'beNgan');
    },
    // Chữ {ql:day|short|thang}
    text(f) {
      const o = this.ready && DTC.state.away.offer;
      if (!o) return '';
      if (f === 'day') return DTC.Props.title(o.prop);
      if (f === 'short') return DTC.Props.short(o.prop);
      if (f === 'thang') { const st = DTC.Shop.staff; return Math.max(1, DTC.state.time.m - (st && st.since != null ? st.since : DTC.state.time.m)) + ' tháng'; }
      return '';
    },
    // Đổi người làm từ chỗ này qua quản lý dãy kia (giữ bậc, tính cách, nét riêng; lương theo bậc ở vị trí quản lý, không thấp hơn lương cũ)
    promote(p, to) {
      const H = DTC.Hire, base = DTC.Staff.info('quanly').wage;
      const keep = ['pid', 'name', 'call', 'self', 'gender', 'age', 'look', 'tier', 'mood', 'trait', 'known', 'lvM', 'hoc', 'sour', 'sourUntil'];
      const person = { role: 'quanly', nam: false, intro: '', note: '', vibe: null, poached: false, quitAt: null };
      for (const k of keep) if (p[k] !== undefined) person[k] = JSON.parse(JSON.stringify(p[k]));
      person.wage = Math.max(p.wage || 0, Math.round(base * H.tier(p.tier).wage / 50000) * 50000);
      person.lvM = DTC.state.time.m;
      return DTC.Props.run(to, () => DTC.Staff.hire('quanly', person));
    },
    // { away: 'nganLen' | 'nganO' | 'phatQua' | 'phatO' }
    sitEffect(e, who, ctx) {
      if (!e.away) return false;
      const a = DTC.state.away, o = a.offer;
      a.offer = null;
      if (!o || !DTC.Props.has(o.prop)) return true;
      if (e.away === 'nganLen') {
        const p = DTC.Shop.staff;
        if (!p || DTC.Props.run(o.prop, () => DTC.Staff.get('quanly'))) return true;
        const copy = JSON.parse(JSON.stringify(p));
        DTC.Shop.fire();
        this.promote(copy, o.prop);
      } else if (e.away === 'phatQua') {
        const p = DTC.Props.run(DTC.Props.home, () => DTC.Staff.get('quanly'));
        if (!p || DTC.Props.run(o.prop, () => DTC.Staff.get('quanly'))) return true;
        const copy = JSON.parse(JSON.stringify(p));
        DTC.Props.run(DTC.Props.home, () => DTC.Staff.fire('quanly'));
        this.promote(copy, o.prop);
      }
      DTC.emit('hire:change', {});
      return true;
    },

    // ----- Mỗi ngày -----
    day() {
      for (const id of this.ids()) DTC.Props.run(id, () => this.dayFor(id));
    },
    dayFor(id) {
      const s = DTC.state, mgr = this.manager(id), near = this.near(id), L = this.log(id);
      for (const x of Object.values((s.staff && s.staff.list) || {})) x.days = (x.days || 0) + 1;   // người làm đi làm (ngày công)
      // Phòng trống: có người thuê
      const repMul = U.clamp(s.rep / 3.5, 0.5, 1.3), mul = (mgr || near ? 1 : C.noMgr) * DTC.Areas.viewMul() * DTC.Locals.awayMul(id);   // thân hàng xóm chính khu đó ×1,3 · mùa của khu (js/systems/areas.js)
      for (const room of DTC.Viewing.emptyRooms('one')) {
        if (!U.chance(C.rentDay * repMul * mul)) continue;
        const v = DTC.Viewing.seed(room), fair = DTC.House.fairPrice(room);
        const want = r50(fair * (mgr ? C.price[Math.min(mgr.tier, C.price.length - 1)] : near ? C.nearPrice : C.noMgrPrice));
        const max = DTC.Viewing.maxPrice(v, room, true, 0), price = Math.min(want, max);
        if (price < fair * 0.75) continue;
        s.viewing.list.push(v);
        const t = DTC.Viewing.accept(v, room, price, true, 0);
        L.in.push({ call: t.call, room: DTC.House.label ? DTC.House.label(room) : room, rent: price });
        DTC.emit('away:rent', { id, tenant: t, price });
      }
      // Hư vặt: có thợ sửa thì sửa liền
      const CD = DTC.CONFIG.durability, UP = DTC.data.upgrades;
      for (const r of s.rooms) {
        if (!r.tenant || r.broken.length >= CD.maxBroken) continue;
        const p = r.durability < CD.brokenBelow ? CD.breakChance[0] : r.durability < 65 ? CD.breakChance[1] : CD.breakChance[2];
        if (!U.chance(p)) continue;
        const kind = U.pick(UP.breakdowns.filter(b => !r.broken.includes(b.id)));
        if (DTC.Staff.has('tho')) {
          const cost = DTC.Hire.freeFix(kind.id) ? 0 : r10k(DTC.Upkeep.breakCost(kind) * DTC.Staff.breakMul);
          if (cost) DTC.Economy.add(-cost, DTC.Staff.callOf('tho') + ' sửa ' + kind.name.toLowerCase() + ' ' + r.id + ' (' + DTC.Props.short(id) + ')', 'sua');
          L.fix += cost;
        } else { r.broken.push(kind.id); L.broke++; }
      }
    },

    // ----- Cuối tháng: lương người làm dãy vắng chủ (Staff.pay chỉ trả dãy đang đứng) -----
    payStaff() {
      for (const id of this.ids()) DTC.Props.run(id, () => {
        const before = DTC.state.money;
        DTC.Staff.pay();
        this.log(id).wage += before - DTC.state.money;
      });
    },

    // ----- Tổng kết: quản lý thu tiền, hài lòng, dọn đi, hao độ bền. Trả mảng khối cho bảng tổng kết -----
    month() {
      const out = [];
      for (const id of this.ids()) out.push(DTC.Props.run(id, () => this.monthFor(id)));
      return out;
    },
    monthFor(id) {
      const mgr = this.manager(id), near = this.near(id), L = this.log(id);
      let got = 0, owed = 0, asked = 0;
      const m = DTC.state.time.m;
      for (const t of DTC.Tenants.list()) {
        if (t.prepaidUntil != null && m <= t.prepaidUntil) continue;                 // đã trả trước (công ty thuê, Bước 4B)
        const due = DTC.Rent.due(t);
        let rate = 1;
        if (t.deal && t.deal.m === m && t.deal.kind === 'khat') rate = 0;            // đã hẹn khất (Khu Công Nghiệp: ngày 10 lương về trả)
        else if (!near) {
          if (!mgr) rate = C.payNoMgr;
          else if (U.chance(DTC.Rent.askChance(t))) { rate = C.payAsk[Math.min(mgr.tier, C.payAsk.length - 1)]; asked++; }
        }
        const paid = r10k(due * rate), repaid = rate >= 1 ? t.owedAmount || 0 : 0;
        if (paid + repaid) DTC.Economy.add(paid + repaid, 'Tiền phòng ' + t.room + ' (' + DTC.Props.short(id) + (near ? '' : mgr ? ', ' + mgr.call + ' thu' : ', không ai quản lý') + ')', 'phong');
        got += paid + repaid;
        if (repaid) { t.owedAmount = 0; t.owedMonths = 0; }
        if (due > paid) { t.owedAmount = (t.owedAmount || 0) + (due - paid); t.owedMonths = (t.owedMonths || 0) + 1; owed += due - paid; }
      }
      const rep = DTC.Happiness.monthEnd();
      const up = DTC.Upkeep.monthEnd();
      const rooms = DTC.state.rooms;
      return {
        id, name: DTC.Props.title(id), short: DTC.Props.short(id), mgr: mgr ? mgr.call : null, mgrLook: mgr ? mgr.look : null, near,
        full: rooms.filter(r => r.tenant).length, rooms: rooms.length, got, owed, asked,
        newIn: L.in.slice(), fix: L.fix, broke: rooms.reduce((a, r) => a + r.broken.length, 0), wage: L.wage,
        notices: rep.notices.map(n => n.call), left: rep.left.map(n => n.call), stays: rep.stays.map(n => n.call),
        bills: up.bills.reduce((a, b) => a + b.amount, 0), repFrom: rep.repFrom, repTo: rep.repTo,
      };
    },
  });
})();
