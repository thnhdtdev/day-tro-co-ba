// Bot chơi Dãy Trọ Cô Ba trong trình duyệt (chạy trong trang). window.BOT.run(opts) → { months: [...] }
// Chính sách "người chơi siêng vừa phải": nhận người xem ở giá tối đa, thu tiền cho khất, sửa đồ hư, sửa cơ bản khi bền < 50,
// mở tiệm khi đủ tiền, nhập đầy kệ mỗi sáng, Tính hết mỗi giờ game, nâng tiệm khi dư; nâng cấp phòng rẻ nhất khi dư nhiều.
// Nhà mình: opts.home(policyCtx) gọi mỗi ngày (bot chi tiêu nhà mình), null thì không đụng.
(function () {
  const STEP = 1 / 60;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const log = [];
  const S = () => DTC.state;

  const TN = ['tn-len-bac', 'tn-hoc-nghe', 'tn-bi-gianh', 'tn-gioi-thieu'];
  function answerModal(opts) {
    const bar = document.getElementById('modal-buttons');
    const open = (S().sit && S().sit.open) || [];
    // opts.tnUp: chuyện người làm (Tìm người làm Bước 3) thì chọn cách đầu: cho lên bậc, cho đi học, tăng lương giữ, nhận cháu chú Bảy
    const b = (opts && opts.tnUp && open.length && TN.includes(open[open.length - 1].id) && bar.children[0]) || bar.querySelector('.auto-pick') || bar.children[0];
    if (b) { b.click(); return true; }
    return false;
  }
  function monthEnd() {
    const me = S().monthEnd;
    if (!me) return false;
    if (me.stage === 'rent') {
      for (const id of DTC.Rent.rooms()) {
        const r = me.results[id];
        if (!r) { DTC.Rent.knock(id); return true; }
        if (r.status === 'xinKhat' || r.status === 'neMat') { DTC.Rent.resolve(id, 'khat'); return true; }
      }
      if (DTC.Rent.rentDone) { DTC.Rent.toSummary(); return true; }
      return true;
    }
    // Chương 4 (opts.ch4.pay = số tiền chừa lại): trả thêm nợ ngân hàng ở bảng tổng kết (đi đường Ông trùm)
    const C4 = BOT.opts && BOT.opts.ch4;
    if (C4 && C4.pay != null && DTC.Chapters.n === 4 && S().debt > 0) {
      const amt = Math.min(S().debt, Math.floor((S().money - C4.pay) / 1e6) * 1e6);
      if (amt >= 1e6) { const paid = DTC.Rent.payExtra(amt); if (paid) BOT.log.push('T' + S().time.m + ' trả thêm nợ ' + (paid / 1e6) + 'tr'); }
    }
    // Tổng kết: ghi lại rồi sang tháng
    DTC.Rent.finish();
    BOT.snap(me);
    const box = document.getElementById('monthend'); if (box && !S().monthEnd) box.hidden = true;
    return true;
  }

  // Chương 4 (opts.ch4 = { buy: 'dh' | 'kcn' | 'tt' | 'tx' | null, mgr: thuê quản lý dãy hai, visit: ngày trong tháng ghé dãy hai (ở 2 ngày) }):
  //   đi xem rồi sang lại (thiếu thì vay chị Hằng), tới nhận bàn giao, thuê quản lý (người quen), ghé dãy hai theo lịch rồi về hẻm 47
  const dayAbs = () => S().time.m * 30 + S().time.day;
  function ch4Policy(opts) {
    const C = opts.ch4, s = S(), b = s.branch, B = DTC.Branch, P = DTC.Props, home = P.home;
    if (!C || DTC.Chapters.n !== 4 || !b) return;
    // C.swap: giữ đủ 6 tháng thì bán (rủ hết người làm theo), giao xong sang lại khu C.swap (KICH-BAN-BAN-DAY.md Bước 4)
    const target = C.swap && (b.sold || []).length ? C.swap : C.buy;
    if (target && !b.own && !b.buy) {
      const st = B.status(target);
      if (st === 'sale') {
        if (!b.seen[target]) { B.visit(target); BOT.log.push('T' + s.time.m + ' đi xem ' + target); }
        const price = B.price(target), loan = s.money < price + 20e6, r = B.buy(target, loan);
        if (r.ok) BOT.log.push('T' + s.time.m + ' sang lại ' + target + ' ' + (price / 1e6) + 'tr' + (r.borrow ? ' (vay ' + (r.borrow / 1e6) + 'tr)' : ''));
      } else if (BOT.noBuy !== target) { BOT.noBuy = target; BOT.log.push('T' + s.time.m + ' không mua được ' + target + ' (' + st + ')'); }
      return;
    }
    const own = b.own;
    if (!own) return;
    if (C.swap && !(b.sold || []).length && !b.sell && B.canSell(own).ok) {
      const q = B.quote(own);
      if (B.sell(own).ok) {
        for (const x of B.staffOf(own)) B.askFollow(x.role, true);
        BOT.log.push('T' + s.time.m + ' hẹn bán ' + own + ' cầm về ~' + Math.round(q.net / 1e6) + 'tr, mất nâng cấp ~' + Math.round(q.invest / 1e6) + 'tr, theo: ' + Object.entries(b.sell.crew || {}).filter(e => e[1]).map(e => e[0]).join(','));
      }
    }
    const go = to => { if (P.cur !== to && P.canTravel(to)) P.travel(to); };
    if (b.hand && !b.hand.done) { go(own); BOT.back = dayAbs() + 2; return; }       // tới nhận bàn giao
    if (C.mgr && DTC.Staff.on && !P.run(own, () => DTC.Staff.hired('quanly')) && s.money >= 10e6 && P.run(own, () => DTC.Staff.hire('quanly').ok)) BOT.log.push('T' + s.time.m + ' thuê quản lý ' + own);
    // C.up: nâng cấp phòng dãy hai (rẻ nhất trước) khi dãy hai dưới C.up sao (true: 4,3) và còn dư trên C.keep (mặc định 30tr)
    const upTo = C.up === true ? 4.3 : C.up;
    if (BOT.upM !== s.time.m) { BOT.upM = s.time.m; BOT.upN = 0; }                 // tối đa 4 món mỗi tháng (sao lên chậm, đừng mua dồn)
    if (C.up && P.of(own).rep < upTo && BOT.upN < 4) P.run(own, () => {
      for (let k = 0; k < 1; k++) {
        let best = null;
        for (const r of s.rooms) for (const l of DTC.data.upgrades.room) {
          const n = DTC.Upkeep.next(l, DTC.Upkeep.level(r.id, l.id));
          if (n && (!best || n.price < best.n.price)) best = { r, l, n };
        }
        if (!best || s.money < best.n.price + (C.keep || 30e6)) break;
        if (DTC.Upkeep.upRoom(best.r.id, best.l.id)) { BOT.up2 = (BOT.up2 || 0) + 1; BOT.upN++; } else break;
      }
    });
    if (P.cur === home && (C.visit || []).includes(s.time.day)) { go(own); BOT.back = dayAbs() + 2; }
    else if (P.cur === own && dayAbs() >= (BOT.back || 0)) go(home);
  }

  function dayPolicy(opts) {
    const s = S(), money = () => s.money;
    ch4Policy(opts);
    // Nhận người xem đã tới (có phòng trống)
    for (const v of s.viewing.list.slice()) {
      if (!v.arrived) continue;
      const empty = DTC.Viewing.emptyRooms();
      if (!empty.length) break;
      const room = empty.includes(v.room) ? v.room : empty[0];
      const price = DTC.Viewing.maxPrice(v, room, true, 0);
      DTC.Viewing.offer(v, room, price, true, 0);
    }
    // Sửa đồ hư, trần dột, sửa cơ bản
    for (const r of s.rooms) {
      for (const k of r.broken.slice()) DTC.Upkeep.fixBreak(r.id, k);
      if (r.leak) DTC.Upkeep.fixLeak(r.id);
      if (r.durability < 50 && money() > 3e6) DTC.Upkeep.repair(r.id, 'sua-co-ban');
    }
    // Tiệm tạp hoá
    const sh = s.shop;
    if (!sh.open && money() > 3e6 && s.time.day >= 2) DTC.Shop.open();
    if (sh.open) {
      if (!sh.order && money() > 2e6) DTC.Shop.order(DTC.Shop.fillUp());
      if (opts.shopUp && DTC.Shop.next && !DTC.Shop.upgradeBlock() && money() > DTC.Shop.next.cost + opts.buffer()) DTC.Shop.upgrade();
      if (opts.staff && !opts.hire && DTC.Shop.canHire && !sh.staff) DTC.Shop.hire();
    }
    // Nâng cấp phòng (rẻ nhất) khi dư nhiều
    if (opts.roomUp) {
      for (let k = 0; k < 2; k++) {
        let best = null;
        for (const r of s.rooms) for (const l of DTC.data.upgrades.room) {
          const n = DTC.Upkeep.next(l, DTC.Upkeep.level(r.id, l.id));
          if (n && (!best || n.price < best.n.price)) best = { r, l, n };
        }
        if (!best || money() < best.n.price + opts.buffer()) break;
        DTC.Upkeep.upRoom(best.r.id, best.l.id);
      }
    }
    // Chương 2: xây tầng 2 tự bỏ tiền khi đủ (opts.tang2 'vay': vay chị Hằng ngay khi mở) (uy tín khu phố: coi như người chơi làm việc hàng xóm nhờ cho đủ 40)
    if (opts.tang2 && DTC.Construction.unlocked() && !s.built.tang2 && !s.construction && (opts.tang2 === 'vay' || money() >= 1e8 + 5e6)) {
      if (s.hood && s.hood.rep < DTC.data.hood.levels.permit) s.hood.rep = DTC.data.hood.levels.permit;
      if (DTC.Construction.start('tang2', opts.tang2 === 'vay')) BOT.log.push('T' + s.time.m + ' xây tầng 2' + (opts.tang2 === 'vay' ? ' (vay)' : ''));
    }
    // Chương 3: xây tầng 3 (opts.tang3: 'vay' vay chị Hằng, 'tien' tự bỏ khi đủ), có rồi thì sắm Sân thượng từng cấp
    if (opts.tang3 && s.built.tang2 && !s.built.tang3 && !s.construction && DTC.Construction.unlocked('tang3')) {
      if (s.hood && s.hood.rep < DTC.Construction.permitLevel('tang3')) s.hood.rep = DTC.Construction.permitLevel('tang3');
      const loan = opts.tang3 === 'vay';
      if ((loan || money() >= 1.2e8 + 5e6) && DTC.Construction.start('tang3', loan)) BOT.log.push('T' + s.time.m + ' xây tầng 3' + (loan ? ' (vay)' : ''));
    }
    if (opts.tang3 && s.built.tang3) {
      const line = DTC.Upkeep.sharedLine('san-thuong'), nx = line.levels[DTC.Upkeep.sharedLevel('san-thuong')];
      if (nx && money() >= nx.price + opts.buffer() && DTC.Upkeep.upShared('san-thuong')) BOT.log.push('T' + s.time.m + ' ' + nx.name);
    }
    // Chương 3: gộp căn hộ mini (opts.canho: số căn muốn có) khi có hai phòng trống kề nhau và đủ tiền
    if (opts.canho && DTC.Apts.on && DTC.Props.cur === DTC.Props.home && DTC.Apts.list().length < opts.canho && money() >= DTC.data.apts.cost + opts.buffer()) {
      const pair = s.rooms.map(r => r.id).flatMap(id => DTC.Apts.partners(id).map(o => [id, o])).find(([a, b]) => !DTC.Apts.whyNotMerge(a, b));
      if (pair && DTC.Apts.merge(pair[0], pair[1])) BOT.log.push('T' + s.time.m + ' gộp căn hộ ' + pair.join('+'));
    }
    // Chương 3: thuê người làm dãy trọ (opts.staff: danh sách vị trí, vd ['quanly', 'tho', 'don', 'baove'], thuê người quen bậc Lành nghề) khi dư tiền
    // Tìm người làm (KICH-BAN-TUYEN-NGUOI.md Bước 4): opts.hire = kênh ('quen' | 'giay' | 'nhom' | 'trungtam'). Việc trống thì tìm qua kênh đó,
    // có người tới thì nhận người bậc cao nhất, không trả giá. Trông tiệm: tìm liền khi tiệm cấp 2; dãy trọ: khi dư tiền như dưới.
    if (opts.staff && opts.hire && DTC.Hire && DTC.Hire.ready) {
      const H = DTC.Hire, want = (DTC.Shop.canHire ? ['tiem'] : []).concat(DTC.Staff.on && Array.isArray(opts.staff) ? opts.staff : []);
      for (const role of want) {
        if (H.worker(role)) continue;
        if (role !== 'tiem' && money() < 15e6 + opts.buffer()) continue;
        const cs = H.cands(role).sort((a, b) => (opts.pick === 'cheap' ? a.wage - b.wage : b.tier - a.tier));   // opts.pick 'cheap': nhận người lương thấp nhất
        if (cs.length) { const c = cs[0]; if (H.take(c.pid).ok) BOT.log.push('T' + s.time.m + ' nhận ' + c.call + ' ' + H.tier(c.tier).name + ' ' + (c.wage / 1e6).toFixed(1) + 'tr'); for (const o of cs.slice(1)) H.dismiss(o.pid); continue; }
        if (!H.hunt(role)) { const ch = opts.hire === 'trungtam' && DTC.Chapters.n < 2 ? 'nhom' : opts.hire; if (H.huntCheck(role, ch).ok) H.startHunt(role, ch); }
      }
    }
    if (opts.staff && !opts.hire && DTC.Staff.on) for (const id of opts.staff) {
      if (!DTC.Staff.hired(id) && money() >= 15e6 + opts.buffer() && DTC.Staff.hire(id).ok) BOT.log.push('T' + s.time.m + ' thuê ' + DTC.Staff.callOf(id));
    }
    // Chương 3 Bước 6: tìm khách (opts.ads): treo bảng "Còn phòng"; có phòng trống mà không ai đợi xem thì đăng nhóm review
    if (opts.ads && DTC.Ads.on) {
      if (!s.ads.sign && money() >= 3e5 + opts.buffer() && DTC.Ads.buySign()) BOT.log.push('T' + s.time.m + ' treo bảng còn phòng');
      if (!DTC.Viewing.present().length && !DTC.Ads.whyNotPost() && money() >= 5e5 + opts.buffer()) { const r = DTC.Ads.post(); if (r) BOT.log.push('T' + s.time.m + ' đăng nhóm +' + r.added + (r.bad ? ' bị chê' : '')); }
    }
    // Chương 3 Bước 6: bộ nội thất (opts.sets): phòng có người mà chưa có bộ hợp gu thì mua bộ người đó mê
    if (opts.sets && DTC.Furnish.on) for (const t of DTC.Tenants.list()) {
      const x = DTC.data.furnish.sets.find(z => z.likes.includes(t.type));
      if (!x || DTC.Furnish.likes(t.type, t.room) || money() < DTC.Furnish.priceOf(t.room, x.id) + 10e6 + opts.buffer()) continue;
      if (DTC.Furnish.buy(t.room, x.id)) BOT.log.push('T' + s.time.m + ' bộ ' + x.id + ' ' + t.room);
    }
    // Nhận thưởng việc Cô Ba / nhiệm vụ
    try { for (const c of DTC.TaskCard.pending()) DTC.TaskCard.claim(c, null); } catch (e) { }
    if (opts.home) { try { opts.home(BOT); } catch (e) { BOT.err.push('home: ' + e.message); } }
  }

  window.BOT = {
    log, err: [], months: [],
    snap(me) {
      const s = S(), H = s.home, last = s.history[s.history.length - 1];
      BOT.months.push({
        m: s.time.m, ch: DTC.Chapters.n, money: s.money, debt: s.debt, tenants: DTC.Tenants.list().length,
        net: last ? last.income + last.spend : null, inc: last ? last.income : null, exp: last ? last.spend : null,
        shop: s.shop.lvl, sang: DTC.Home.sang, rank: DTC.Home.rankIndex, tier: H.tier, nha: last && last.nha ? last.nha : null,
        homeSpent: H.spent, monthly: DTC.Home.monthly,
        by: last ? last.by : null, k3: s.time.m - s.chapter.startM, metroLost: s.chapter.metroLost || 0, rep: s.rep, staff: DTC.Staff.ids().length, sets: DTC.Furnish.count,   // Chương 3
        // Chương 4: dãy hai, sao từng dãy, người ở, lời lỗ theo dãy (history[].byProp)
        own: s.branch ? s.branch.own : null, byProp: last ? last.byProp || null : null,
        rep1: DTC.Props.of(DTC.Props.home).rep, ten1: DTC.Props.run(DTC.Props.home, () => DTC.Tenants.list().length + '/' + s.rooms.length),
        rep2: s.branch && s.branch.own ? DTC.Props.of(s.branch.own).rep : null,
        ten2: s.branch && s.branch.own ? DTC.Props.run(s.branch.own, () => DTC.Tenants.list().length + '/' + s.rooms.length) : null,
      });
    },
    async run(opts) {
      opts = Object.assign({ months: 24, tang2: true, roomUp: true, shopUp: true, staff: false, buffer: () => (S().debt > 0 ? 8e6 : 5e6) }, opts || {});
      const t0 = performance.now(), m0 = S().time.m;
      BOT.opts = opts;
      let lastDay = -1, lastHour = -1, guard = 0;
      // opts.until: dừng khi hết chương đó (S().chapter.done[n])
      while (S().time.m - m0 < opts.months && !S().lost && guard++ < 5e6 && !(opts.until && S().chapter.done[opts.until])) {
        if (DTC.UI.modalOpen) { answerModal(opts); await sleep(0); continue; }
        if (S().monthEnd) { monthEnd(); await sleep(0); continue; }
        if (DTC.Tips && DTC.Tips.showing) { document.querySelector('#tip .big-btn.small:not(.alt)')?.click(); }
        const holds = [...DTC.Game.holds].filter(h => h !== 'modal' && h !== 'month');
        if (holds.length) { for (const h of holds) DTC.Game.release(h); BOT.log.push('release ' + holds.join(',')); }
        // chạy 1 giờ game
        for (let i = 0; i < 50 && DTC.Game.running && !S().monthEnd; i++) DTC.call('update', STEP);
        const day = S().time.m * 100 + S().time.day, hour = Math.floor(DTC.Clock.hour);
        // opts.lazyShop: có người trông tiệm thì để người đó tính tiền (người chơi không đứng quầy)
        if (hour !== lastHour) { lastHour = hour; if (S().shop.open && DTC.ShopScene.waiting && !(opts.lazyShop && S().shop.staff)) DTC.ShopScene.checkoutAll(); }
        if (day !== lastDay) { lastDay = day; dayPolicy(opts); }
        if (guard % 40 === 0) await sleep(0);
      }
      const c3 = S().chapter.done[3], c4 = S().chapter.done[4];
      return { ms: Math.round(performance.now() - t0), lost: S().lost || null, months: BOT.months, err: BOT.err, log: BOT.log.filter(x => !/^release/.test(x)).slice(-30),
        ch3done: c3 || null, ch3goals: DTC.Chapters.n === 3 ? DTC.Chapters.goals() : null,
        ch4done: c4 || null, up2: BOT.up2 || 0, ch4goals: DTC.Chapters.n === 4 ? DTC.Chapters.goals() : null, mark: S().milestone ? S().milestone.mark : null, broker: S().milestone ? S().milestone.broker.answer : null };
    },
  };
})();
