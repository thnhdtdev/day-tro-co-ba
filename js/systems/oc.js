// Quán ốc đêm chú Hai trước Trọ Xanh (KICH-BAN-QUAN-OC.md). Dữ liệu: data/oc.js. Cảnh vỉa hè: js/gfx/oc-scene.js (place 'oc'). Giao diện: js/ui/oc-panel.js.
//   Mở đầu: đã sang lại Trọ Xanh, tiễn chú Hai (tx-tien-chu-hai, 'branch:farewell') được offer.afterMonths tháng → ngày offer.callDay chú gọi ('oc:call'),
//   offer.comeDays ngày sau mình đứng trong hẻm 47 / Trọ Xanh thì chú tới hỏi (oc-chu-hai-ve): hùn (chia đôi lời, chú không lấy lương; tiễn chú có quà / đãi cơm
//   thì phần hùn rẻ hơn: flags.haiTien) · cho thuê chỗ (chú trả rent mỗi tháng, tự mở tới rentClose) · để con tính (tháng sau hỏi lại).
//   Mở từ 17h tới giờ đóng cửa (hùn: mình chọn closes; cho thuê: chú tự quyết). Giờ đóng → người thuê hai dãy cuối tháng (parts), uy tín khu phố (24h);
//   mở 24h liền chuBay.warnAt tháng thì chú Bảy nhắc, liền shutAt tháng thì quán nghỉ shutDays đêm.
//   Mình đứng trong cảnh: oc-scene.js bán (khách thật, mình bưng, tính tiền, dọn). Không đứng: chú bán một mình theo kỳ vọng × away.mul (update).
//   Tiền (hùn): mỗi bàn tính tiền thì tiền bán + vốn vào sổ 'quan' (prop 'tx'); cuối tháng trả chú Hai nửa phần lời tháng đó (bán − vốn).
//   Tiếng quán state.oc.rep 0–100: phục vụ nhanh lên, chậm / dơ xuống → khách nhiều ít.
// state.oc = { mode null | 'hun' | 'thue', since, paid, close, farewellM, called, callM, comeAt, askM, asks, rep, shutUntil (ngày liên tục), c24,
//              day { groups, n, rev, cost, lost, help, away }, mon { days, groups, n, rev, cost }, total { groups, n, rev }, last (tháng trước: { net, share, rent }) }
// Thao tác tình huống: { oc: 'hun' | 'thue' | 'cho' }. Chữ: {oc:hun} (tiền hùn) {oc:hunNho} (câu chú nhớ lúc tiễn) {oc:gio}
// Sự kiện: oc:call { text } · oc:start { mode } · oc:sale { rev } · oc:day · oc:close { h } · oc:month { net, share, rent, days } · oc:chuBay { kind 'warn' | 'shut' } · oc:rep
(function () {
  const U = DTC.util;
  const D = () => DTC.data.oc;
  const S = () => DTC.state.oc;
  const blankDay = () => ({ groups: 0, n: 0, rev: 0, cost: 0, lost: 0, help: 0, away: 0 });
  const blankMon = () => ({ days: 0, groups: 0, n: 0, rev: 0, cost: 0 });
  const dayNo = () => DTC.state.time.m * DTC.CONFIG.time.daysPerMonth + DTC.state.time.day;
  const BASE_HPS = () => { const T = DTC.CONFIG.time; return (T.dayTo - T.dayFrom) / T.secPerDay; };   // ngoài cảnh quán: giờ game mỗi giây (module này nhận dt game)
  let awayAcc = 0, openedToday = false;

  DTC.module('Oc', {
    newGame(s) {
      s.oc = { mode: null, since: null, paid: 0, close: 22, farewellM: null, called: false, callM: null, comeAt: null, askM: null, asks: 0,
        rep: D().rep.start, shutUntil: null, c24: 0, day: blankDay(), mon: blankMon(), total: { groups: 0, n: 0, rev: 0 }, last: null, hinted: false };
      awayAcc = 0; openedToday = false;
    },
    afterLoad(s) {
      if (!s.oc) this.newGame(s);
      const p = s.oc;
      if (!p.day) p.day = blankDay();
      if (!p.mon) p.mon = blankMon();
      if (!p.total) p.total = { groups: 0, n: 0, rev: 0 };
      if (p.rep == null) p.rep = D().rep.start;
      // Ván cũ đã tiễn chú Hai trước khi có quán ốc: coi như tiễn từ đủ lâu, tháng này chú gọi
      const b = s.branch;
      if (p.farewellM == null && b && b.tien && b.tien.done) p.farewellM = s.time.m - D().offer.afterMonths;
      awayAcc = 0; openedToday = false;
    },
    init() {
      DTC.on('branch:farewell', () => { if (this.ready) S().farewellM = DTC.state.time.m; });
      DTC.on('day:start', () => this.dayStart());
      DTC.on('prop:change', () => this.offerCheck());
      DTC.on('month:end', () => this.monthEnd());
      DTC.on('month:start', () => this.monthStart());
    },

    get data() { return D(); },
    get ready() { return !!(DTC.state && DTC.state.oc); },
    get st() { return S(); },
    get own() { return this.ready && !!S().mode; },
    get hun() { return this.own && S().mode === 'hun'; },
    get thue() { return this.own && S().mode === 'thue'; },
    get inside() { return this.own && DTC.Render.where === 'oc'; },
    // Giờ đóng cửa đang dùng: hùn thì mình chọn, cho thuê thì chú tự quyết
    get closeHour() { return this.thue ? D().rentClose : S().close; },
    get hours() { return [D().open, this.closeHour]; },
    get shut() { return this.ready && S().shutUntil != null && dayNo() <= S().shutUntil; },
    open(h = DTC.Clock.hour) { return this.own && h >= D().open && h < this.closeHour && !this.shut; },
    // Giờ chú bày bàn ghế ra (sớm nửa tiếng) tới lúc dọn xong (trễ nửa tiếng): để vẽ ngoài hẻm
    setup(h = DTC.Clock.hour) { return this.own && !this.shut && h >= D().open - 0.5 && h < Math.min(24, this.closeHour + 0.4); },
    setClose(h) {
      if (!this.hun || !D().closes.includes(h) || S().close === h) return false;
      S().close = h;
      DTC.emit('oc:close', { h });
      return true;
    },
    // Tiếng quán → khách
    get rep() { return this.ready ? S().rep : D().rep.start; },
    get repMul() { const R = D().rep; return R.rateLo + (R.rateHi - R.rateLo) * this.rep / 100; },
    repShift(v) { if (!this.own || !v) return; const p = S(); p.rep = U.clamp(p.rep + v, 0, 100); DTC.emit('oc:rep', { rep: p.rep }); },
    // Lượt khách mỗi giờ game lúc h
    rate(h = DTC.Clock.hour) {
      const f = D().flow.find(x => h >= x[0] && h < x[1]);
      if (!f || !this.open(h)) return 0;
      return f[2] * this.repMul;
    },
    // Lượt khách ước mỗi tối nếu đứng quán từ lúc mở tới lúc đóng
    get perNight() { return D().flow.reduce((a, f) => a + Math.max(0, Math.min(f[1], this.closeHour) - f[0]) * f[2], 0) * this.repMul; },
    pickKind(h = DTC.Clock.hour, rnd = Math.random) {
      const K = D().kinds, late = h >= 22, ids = Object.keys(K), w = ids.map(k => late ? D().lateShare[k] : K[k].share);
      let r = rnd() * w.reduce((a, b) => a + b, 0);
      for (let i = 0; i < ids.length; i++) { r -= w[i]; if (r <= 0) return ids[i]; }
      return ids[0];
    },
    size(kind, rnd = Math.random) { const n = D().kinds[kind].n; return n[0] + Math.floor(rnd() * (n[1] - n[0] + 1)); },
    item(id) { return D().menu[id]; },
    get menuIds() { return Object.keys(D().menu); },
    pickItem(kind, rnd = Math.random) {
      const M = D().menu, ids = this.menuIds, w = ids.map(id => M[id].like[kind] || 0.1);
      let r = rnd() * w.reduce((a, b) => a + b, 0);
      for (let i = 0; i < ids.length; i++) { r -= w[i]; if (r <= 0) return ids[i]; }
      return ids[0];
    },
    // Số dĩa nhóm n người kiểu kind gọi lúc đầu
    dishes(kind, n, rnd = Math.random) { const x = n * D().kinds[kind].dish; return Math.max(1, Math.floor(x) + (rnd() < x % 1 ? 1 : 0)); },
    // Một bàn tính tiền: items [mã món]. Hùn: tiền vào sổ; cho thuê: chỉ đếm. Trả số tiền bàn đó.
    bill(items, n, away) {
      const p = S(), Q = D();
      let rev = 0, cost = 0;
      for (const id of items) { const x = Q.menu[id]; rev += x.price; cost += x.cost; }
      if (this.hun) {
        DTC.Economy.add(rev, Q.short + ': bán ốc', 'quan', true, Q.prop);
        DTC.Economy.add(-cost, Q.short + ': vốn ốc, gia vị, gas', 'quan', true, Q.prop);
      }
      p.day.groups++; p.day.n += items.length; p.day.rev += rev; p.day.cost += cost; if (away) p.day.away++;
      p.mon.groups++; p.mon.n += items.length; p.mon.rev += rev; p.mon.cost += cost;
      p.total.groups++; p.total.n += items.length; p.total.rev += rev;
      if (!openedToday) { openedToday = true; p.mon.days++; }
      DTC.emit('oc:sale', { rev, n });
      return rev;
    },
    note(k, n = 1) { const d = S().day; d[k] = (d[k] || 0) + n; },
    // Mình không đứng cảnh quán: chú Hai bán một mình (cho thuê: chú bán, mình chỉ đếm)
    update(dt) {
      if (!this.own || this.inside || !this.open()) return;
      if (!openedToday) { openedToday = true; S().mon.days++; }
      awayAcc += this.rate() * BASE_HPS() * dt * (this.hun ? D().away.mul : 1);
      while (awayAcc >= 1) {
        awayAcc -= 1;
        const kind = this.pickKind(), n = this.size(kind), K = D().kinds[kind], items = [];
        const m = this.dishes(kind, n) + (Math.random() < K.more ? 1 : 0);
        for (let i = 0; i < m; i++) items.push(this.pickItem(kind));
        this.bill(items, n, true);
      }
    },
    dayStart() {
      if (!this.ready) return;
      const p = S();
      p.day = blankDay(); openedToday = false; awayAcc = 0;
      if (p.shutUntil != null && dayNo() > p.shutUntil) { p.shutUntil = null; if (this.own) DTC.emit('oc:chuBay', { kind: 'reopen' }); }
      this.offerCheck();
      DTC.emit('oc:day', {});
    },

    // ----- Mở đầu: chú Hai gọi, rồi tới hỏi -----
    offerCheck() {
      if (!this.ready || this.own) return;
      const p = S(), s = DTC.state, m = s.time.m, O = D().offer;
      if (!DTC.Rival.mine || p.farewellM == null || m < p.farewellM + O.afterMonths || p.askM === m) return;
      if (!p.called) {                                    // lần đầu: chú gọi điện trước
        if (s.time.day < O.callDay) return;
        p.called = true; p.callM = m; p.comeAt = s.time.day + O.comeDays;
        DTC.emit('oc:call', { text: 'Ở quê buồn quá con ơi. 8 giờ tối cả xóm ngủ hết, chú ngồi nói chuyện với con gà.' });
        return;
      }
      if (p.callM === m && s.time.day < p.comeAt) return;
      if (!DTC.Props.inAlley || DTC.Render.where !== 'day' || DTC.Situations.waiting('oc-chu-hai-ve')) return;   // chú tới khi mình đứng trong hẻm
      p.askM = m;
      DTC.Situations.schedule('oc-chu-hai-ve', null, null, s.time.day + s.time.t + 0.05);
    },
    // Tiễn chú có quà / đãi cơm thì phần hùn rẻ hơn
    get hunPrice() { const f = DTC.state.flags && DTC.state.flags.haiTien; return f === 'qua' || f === 'com' ? D().hunNho : D().hun; },
    start(mode) {
      const p = S(), Q = D();
      if (p.mode === mode) return true;
      if (mode === 'hun') {
        const price = this.hunPrice;
        if (DTC.state.money < price) return false;
        DTC.Economy.add(-price, Q.short + ': hùn vốn với chú Hai', 'quan', false, Q.prop);
        p.paid = price;
      }
      const was = p.mode;
      p.mode = mode; if (p.since == null) p.since = DTC.state.time.m;
      if (!was) p.rep = Q.rep.start;
      DTC.emit('oc:start', { mode, was });
      return true;
    },
    // Hộp hẹn trước còn đúng không: quán đã mở (hùn / thuê) thì thôi hỏi
    still(sit) { return sit.id !== 'oc-chu-hai-ve' || !S().mode; },
    sitEffect(e, who, ctx) {
      if (!e.oc) return false;
      const p = S();
      if (e.oc === 'hun') {
        if (!this.start('hun')) {
          p.asks++;
          if (ctx) ctx.result = 'Chú Hai cười: “Chưa đủ ' + U.moneyShort(this.hunPrice) + ' hả con? Hổng sao, chú ở nhờ nhà cô Tư, tháng sau chú hỏi lại.”';
        }
      } else if (e.oc === 'thue') { if (!p.mode) this.start('thue'); }   // đã hùn rồi thì hộp cũ không hạ xuống cho thuê
      else if (e.oc === 'cho') p.asks++;
      return true;
    },
    text(f) {
      if (f === 'hun') return U.moneyShort(this.hunPrice);
      if (f === 'hunNho') return this.hunPrice < D().hun ? ' Hồi đó con tiễn chú đàng hoàng, chú nhớ, nên con hùn ' + U.moneyShort(this.hunPrice) + ' thôi.' : '';
      if (f === 'gio') return this.closeHour + 'h';
      return '';
    },

    // ----- Cuối tháng: chia lời / tiền chỗ, giờ đóng cửa → người thuê, chú Bảy -----
    get monNet() { const m = this.ready ? S().mon : blankMon(); return m.rev - m.cost; },
    get share() { return this.hun ? Math.max(0, Math.round(this.monNet / 2 / 1000) * 1000) : 0; },
    monthEnd() {
      if (!this.own) return;
      const p = S(), Q = D(), days = p.mon.days, net = this.monNet;
      let share = 0, rent = 0;
      if (this.hun && net > 0) { share = this.share; DTC.Economy.add(-share, Q.short + ': chia chú Hai nửa phần lời', 'quan', false, Q.prop); }
      if (this.thue && days > 0) { rent = Q.rent; DTC.Economy.add(rent, Q.short + ': chú Hai trả tiền chỗ', 'quan', false, Q.prop); }
      const fx = Q.closeFx[this.closeHour];
      if (days > 0 && fx && fx.hood && DTC.Hood) DTC.Hood.shift(fx.hood, 'quán ốc mở tới khuya');
      p.c24 = days > 0 && this.closeHour >= 24 ? p.c24 + 1 : 0;
      p.last = { net, share, rent, days, n: p.mon.n, close: this.closeHour };
      DTC.emit('oc:month', p.last);
    },
    monthStart() {
      if (!this.own) return;
      const p = S(), B = D().chuBay;
      if (p.c24 >= B.shutAt) {
        p.c24 = 0;
        p.shutUntil = dayNo() + B.shutDays - 1;
        DTC.emit('oc:chuBay', { kind: 'shut', days: B.shutDays });
      } else if (p.c24 === B.warnAt) DTC.emit('oc:chuBay', { kind: 'warn' });
      p.mon = blankMon(); openedToday = false;
    },
    // Hài lòng người thuê hai dãy trong hẻm (Props.alley): giờ đóng cửa. Chỉ tháng có mở quán.
    parts(t) {
      if (!this.own || !DTC.Props.alley(DTC.Props.cur) || !S().mon.days) return [];
      const Q = D(), h = this.closeHour, fx = Q.closeFx[h] || {}, out = [];
      const old = Q.oldTypes.includes(t.type);
      const late = h >= 23 && (Q.lateTypes.includes(t.type) || (t.traits || []).some(x => Q.lateTraits.includes(x)));
      const v = (old ? fx.old || 0 : 0) + (fx.all || 0) + (late ? Q.late : 0);
      if (v) out.push({ v, why: v > 0 ? 'quán ốc khuya trước cửa, tiện' : 'quán ốc mở tới ' + h + 'h, ồn' });
      return out;
    },
    // Thử trước: người nào cộng / trừ bao nhiêu nếu đóng lúc h (bảng quán): [{ t, v, prop }]
    preview(h) {
      const Q = D(), fx = Q.closeFx[h] || {}, out = [];
      for (const id of DTC.Props.owned.filter(x => DTC.Props.alley(x))) {
        const list = id === DTC.Props.cur ? DTC.Tenants.list() : Object.values(DTC.Props.of(id).tenants || {});
        for (const t of list) {
          const old = Q.oldTypes.includes(t.type);
          const late = h >= 23 && (Q.lateTypes.includes(t.type) || (t.traits || []).some(x => Q.lateTraits.includes(x)));
          const v = (old ? fx.old || 0 : 0) + (fx.all || 0) + (late ? Q.late : 0);
          if (v) out.push({ t, v, prop: id });
        }
      }
      return out;
    },
  });
})();
