// Nhà mình (KICH-BAN-NHA.md, data/home.js): nhà của chủ trọ ở xóm Hoa Sứ. Cảnh riêng (js/gfx/home-scene.js), không dính cảnh dãy trọ.
//   Bước 0: nhà cũ của Cô Ba (cấp 0, chưa sang tên) · sắm từng món (mua thẳng cấp nào cũng được, đồ cũ bán ve chai 10%)
//           · tiền mỗi tháng (điện cho máy lạnh, tủ lạnh) trừ cuối tháng · điểm Sang + 6 hạng · Thân xóm · lần đầu về nhà bà Chín qua chào.
//   Bước 3: thêm món phòng khách, bếp, phòng tắm, mặt tiền, bàn thờ. Sang tên (nha-sang-ten, đầu Chương 2) → sửa nhà cấp 1 (40tr, 1 tháng,
//           build = { to, doneM }, xong đầu tháng doneM) · màu sơn (mt-son cấp 2: color) · nha-on-ao (loa) · nha-ngap (ngập, chưa nâng nền) · Tết cúng ông bà.
//   Bước 4: sân vườn (phòng 'san' ở cảnh trong nhà): số chỗ theo cấp nhà (yard.spots, món spot), tiền chăm vườn cuối tháng (care),
//           rau / trứng nhà trồng mỗi sáng lên kệ tiệm tạp hoá (Shop.add 'raunha' / 'trungta'; chưa mở tiệm thì vào giỏ, biếu người thuê),
//           trái theo mùa (nha-hai-trai, nha-hai-trom), mai Tết (thuê chậu tháng 12–1, nha-lat-la rằm tháng Chạp, Tết nở: home:mai).
//           state.home.yard = { basket: { món: số }, giveDay, fruit: { id, sell } mùa này, gone: tháng con nít hái hết xoài, lat: 'dung' | 'som' | 'tre' }
//   Bước 5: nhà phố 2 tầng (cấp 2): mở tháng thứ 6 Chương 2, đập xây lại 3 tháng (ở tạm nhà bà Chín, đồ giữ nguyên), vay chị Hằng phần thiếu
//           (build(n, true): tự bỏ ít nhất pho.loanMin giá nhà, còn lại cộng vào nợ) · xong thì nha-tan-gia (party: tối hôm tiệc vẽ bàn ở sân)
//           · phòng Cô Ba: tháng 4 và Tết hẹn nha-coba-ve, Cô Ba ở coba = { from, to } (ngày tuyệt đối m*30 + day) · điện mặt trời giảm tiền điện.
//   Bước 7A: biệt thự sân vườn (cấp 4): mua lô đất trống bên cạnh (buyLot, tiers[4].lot, sang tên lotDays ngày: state.home.lot = { at }),
//           rồi đập nhà phố xây gộp hai lô (rebuild). Có gara: ô tô khỏi gửi bãi (Garage hỏi Home.garage). Hồ bơi (v-boi cấp 2+): nha-boi hè;
//           sân chơi (v-choi): Thân xóm +1 mỗi tháng tới 80; karaoke cách âm (gt-karaoke cấp 2+): hết nha-on-ao; phòng giải trí: tiệc thêm vui ({ home: 'fun' }).
//   Bước 7B: biệt thự siêu VIP (cấp 5, không đập nhà): tầng hầm 4 ô tô (carSlots, basement), thang máy tm-lift (lift: Cô Ba về +2 điểm),
//           hồ bơi vô cực st-boi: nha-boi cũng hỏi, tiệc sân thượng nha-tiec-thuong (sky, state.home.skyM), tiktok hay hỏi hơn (HomeStory).
//   Còn nối với dãy trọ bằng con số (người dùng chốt giữ): máy tính đăng tin → người xem phòng (viewMul), Thần Tài → khách tiệm ngày vía (shopMul).
// state.home = { tier, owned, promise, askTen, build, color, flood, party: { day, big }, coba: { from, to, m }, cobaM, lv: { slotId: cấp }, xom, met, rank, log: [{ m, id, lv }], spent, pets, petDay, cat (js/systems/pets.js) }
//   Nhóm sổ 'nha' (Thu chi: "Nhà mình").
(function () {
  const D = () => DTC.data.home;
  const S = () => DTC.state.home;

  DTC.module('Home', {
    blank() {
      return { tier: 0, owned: false, promise: false, askTen: false, build: null, lot: null, poolY: -1, skyM: -99, color: null, flood: 0, party: null, coba: null, cobaM: -1, layout: {}, lv: {}, xom: DTC.data.home.xom.start, met: false, rank: 0, log: [], spent: 0,
        yard: { basket: {}, giveDay: -9, fruit: null, gone: null, lat: null },        // sân vườn (Bước 4)
        pets: [], petDay: {}, cat: { next: 1, trap: -1, last: -1 } };            // thú cưng: js/systems/pets.js
    },
    newGame(s) { s.home = this.blank(); },
    afterLoad(s) {
      if (!s.home) s.home = this.blank();
      const b = this.blank();
      for (const k of ['promise', 'askTen', 'build', 'color', 'flood', 'layout', 'yard', 'party', 'coba', 'cobaM', 'lot', 'poolY', 'skyM']) if (s.home[k] === undefined) s.home[k] = b[k];
      if (s.home.tier >= 1) this.tile(s.home);                // ván cũ đã sửa nhà: sàn các phòng có gạch men
    },
    // Sửa nhà xong: sàn còn cấp 0 lát gạch men (data/home.js repair.tiles)
    tile(h) { for (const id of D().repair.tiles) if (!h.lv[id]) h.lv[id] = 1; },

    init() {
      // Cuối tháng: trả tiền điện cho đồ trong nhà (máy lạnh, tủ lạnh…)
      DTC.on('month:end', () => {
        const m = this.itemsMonthly;                        // tiền ăn thú cưng trừ riêng ở pets.js
        if (m > 0) DTC.Economy.add(-m, 'Nhà mình: điện nước đồ dùng', 'nha.song');
        const c = this.care;
        if (c > 0) DTC.Economy.add(-c, 'Nhà mình: chăm vườn (nước, phân)', 'nha.song');
      });
      // Mở tiệm tạp hoá: rau trứng trong giỏ lên kệ luôn
      DTC.on('shop:open', () => {
        const y = S() && S().yard;
        if (!y) return;
        for (const [id, n] of Object.entries(y.basket)) if (n > 0) DTC.Shop.add(id, n);
        y.basket = {};
      });
      DTC.on('month:start', () => this.month());
      DTC.on('day:start', () => this.day());
      // Ngập lịch sử: nhà chưa nâng nền thì nước vô nhà (nha-ngap)
      DTC.on('event:flood', () => {
        const h = S();
        if (!h || !h.met || this.level('mt-nen') >= 1 || DTC.Situations.waiting('nha-ngap')) return;
        h.flood = DTC.util.int(4, 10) * 500000;
        DTC.Situations.schedule('nha-ngap', null, null, DTC.state.time.day + DTC.util.rand(0.2, 0.5));
      });
    },
    // Đầu Chương 2 (trả xong nợ): Cô Ba sang tên nhà (một lần, sau cuộc gọi đầu chương)
    day() {
      const h = S();
      if (!h) return;
      this.harvest();
      if (h.lot && !h.lot.done && this.today >= h.lot.at) { h.lot.done = true; DTC.emit('home:lot', { done: true }); }   // sang tên lô đất xong
      // Rằm tháng Chạp: lặt lá mai (chậu mai của mình, cấp 2–3)
      const Lm = this.level('v-mai');
      if (DTC.Clock.month === 12 && DTC.state.time.day === D().yard.latDay && (Lm === 2 || Lm === 3) && !h.yard.lat && !DTC.Situations.waiting('nha-lat-la')) {
        DTC.Situations.schedule('nha-lat-la', null, null, DTC.state.time.day + 0.35);
      }
      if (h.owned || h.askTen || DTC.Chapters.n < 2 || DTC.Situations.waiting('nha-sang-ten')) return;
      h.askTen = true;
      DTC.Situations.schedule('nha-sang-ten', null, null, DTC.state.time.day + 1.3);
    },
    month() {
      const h = S(), m = DTC.state.time.m;
      if (!h) return;
      // Thi công xong
      if (h.build && m >= h.build.doneM) {
        const to = h.build.to, rankBefore = this.rankIndex;
        h.tier = to; h.build = null;
        if (to >= 1) this.tile(h);
        DTC.emit('home:tier', { tier: to, data: D().tiers[to] });
        this.checkRank(rankBefore);
        if (to >= 2 && !DTC.Situations.waiting('nha-tan-gia')) DTC.Situations.schedule('nha-tan-gia', null, null, DTC.util.int(2, 4) + 0.45);
      }
      // Cô Ba về chơi: có phòng Cô Ba (nhà cấp 2+), tháng 4 và Tết, mỗi dịp một lần
      const C = D().coba;
      if (h.tier >= 2 && !h.build && C.months.includes(DTC.Clock.month) && h.cobaM !== m && !DTC.Situations.waiting('nha-coba-ve')) {
        h.cobaM = m;
        DTC.Situations.schedule('nha-coba-ve', null, null, (DTC.Clock.month === 1 ? DTC.util.int(2, 5) : DTC.util.int(8, 18)) + 0.3);
      }
      // Loa kéo: hàng xóm than ồn
      const noise = this.slot('pk-loa').noise[this.level('pk-loa')] || 0;
      if (h.met && noise && !this.quiet && DTC.util.chance(noise) && !DTC.Situations.waiting('nha-on-ao')) DTC.Situations.schedule('nha-on-ao', null, null, DTC.util.int(4, 24) + 0.4);
      // Tết (tháng Giêng): cúng ông bà
      if (h.met && DTC.Clock.month === 1 && m > 0) DTC.emit('home:tet', { lv: this.level('tho-ongba') });
      this.yardMonth();
      this.villaMonth();
    },

    // ----- Sân vườn (Bước 4) -----
    get yardUsed() { return D().slots.filter(x => this.inYard(x) && this.level(x.id) >= 1).length; },
    inYard(x) { return !!x.spot && !(x.roof && S().tier >= x.roof); },   // nhà 3 tầng: vườn rau lên sân thượng, không chiếm chỗ sân
    get yardCap() { return D().yard.spots[S().tier]; },
    // Tiền chăm vườn mỗi tháng: món care có cấp ≥ 1
    get care() { return DTC.Helpers.noCare ? 0 : D().slots.filter(x => x.care && this.level(x.id) >= 1).length * D().yard.care; },   // chú Sáu làm vườn: khỏi tiền chăm
    // Mỗi sáng: rau, trứng nhà trồng
    get produce() { const k = DTC.Helpers.produceMul; return { raunha: Math.round((this.slot('v-rau').veg[this.level('v-rau')] || 0) * k), trungta: Math.round((this.slot('v-ga').egg[this.level('v-ga')] || 0) * k) }; },
    harvest() {
      const y = S().yard;
      for (const [id, n] of Object.entries(this.produce)) {
        if (!n) continue;
        if (DTC.Shop.opened) DTC.Shop.add(id, n);
        else y.basket[id] = Math.min(n * D().yard.basketDays, (y.basket[id] || 0) + n);
      }
    },
    // Dẹp bỏ món trong sân (sân hết chỗ thì dẹp bớt): bán ve chai như khi lên cấp
    removeSpot(id) {
      const x = this.slot(id), L = this.level(id);
      if (!x || !x.spot || L < 1) return null;
      const back = this.refund(id);
      if (back > 0) DTC.Economy.add(back, 'Bán ve chai: ' + x.lv[L].name.toLowerCase(), 'nha.do');
      delete S().lv[id];
      DTC.emit('home:buy', { id, lv: 0, from: L, slot: x, item: x.lv[0], sang: -x.w * L });
      return { back };
    },
    get basketN() { return Object.values(S().yard.basket).reduce((a, v) => a + v, 0); },
    // Chưa mở tiệm: biếu cả dãy giỏ rau trứng (vui một lần mỗi 3 ngày, như biếu hàng sắp hư ở tiệm)
    giveBasket() {
      const y = S().yard, n = this.basketN, dn = DTC.state.time.m * DTC.CONFIG.time.daysPerMonth + DTC.state.time.day;
      if (!n) return null;
      const joy = !(y.giveDay > dn - 3) && DTC.Tenants.list().length > 0;
      if (joy) { y.giveDay = dn; for (const t of DTC.Tenants.list()) t.happy = DTC.util.clamp(t.happy + 1, 0, 100); }
      const what = Object.entries(y.basket).filter(([, v]) => v > 0).map(([id, v]) => v + ' ' + DTC.Shop.item(id).unit + ' ' + DTC.Shop.item(id).name.toLowerCase());
      y.basket = {};
      DTC.emit('home:basket', { n, joy, what });
      return { n, joy, what };
    },
    // Đầu tháng: trái theo mùa, mai Tết, trả chậu mai thuê
    yardMonth() {
      const h = S(), y = h.yard, M = DTC.Clock.month, Y = D().yard, U = DTC.util;
      if (DTC.state.time.m === 0) return;
      DTC.Situations.plan();                               // bốc tình huống tháng trước (plan xoá hàng chờ), rồi mới hẹn
      const L = this.level('v-cay'), f = Y.fruit.find(x => x.month === M && L >= x.from && L <= x.to);
      if (f) {
        y.fruit = { id: f.id, name: f.name, sell: Math.round(U.int(f.sell[0] / 100000, f.sell[1] / 100000) * DTC.Helpers.produceMul) * 100000 };
        if (f.steal && this.level('mt-cong') < 2 && U.chance(Y.stealChance)) DTC.Situations.schedule('nha-hai-trom', null, null, U.int(2, 5) + 0.45);
        DTC.Situations.schedule('nha-hai-trai', null, null, U.int(8, 14) + 0.4);
      }
      const Lm = this.level('v-mai');
      if (M === 1 && Lm >= 1) {                            // Tết: mai nở
        const good = Lm === 1 || y.lat === 'dung';
        if (Lm >= 2 && y.lat === 'dung') this.addXom(5);
        DTC.emit('home:mai', { lv: Lm, lat: y.lat, good });
      }
      if (M === 2) {
        y.lat = null;
        if (Lm === 1) {                                    // qua Tết: trả chậu mai thuê
          const x = this.slot('v-mai');
          delete h.lv['v-mai'];
          DTC.emit('home:buy', { id: 'v-mai', lv: 0, from: 1, slot: x, item: x.lv[0], sang: -x.w });
          DTC.emit('home:maiBack', {});
        }
      }
    },

    // ----- Biệt thự (Bước 7A) -----
    // Đầu tháng: sân chơi (con nít xóm qua chơi), hồ bơi hè (nha-boi, mỗi năm một lần)
    villaMonth() {
      const h = S(), U = DTC.util, P = D().pool, m = DTC.state.time.m;
      if (m === 0 || h.build) return;
      if (this.level('v-choi') >= 1 && h.xom < D().play.max) this.addXom(Math.min(D().play.xom, D().play.max - h.xom));
      const M = DTC.Clock.month, last = P.months[P.months.length - 1];
      if ((this.level('v-boi') >= 2 || this.level('st-boi')) && P.months.includes(M) && (h.poolY < 0 || m - h.poolY >= 6) && (M === last || U.chance(P.chance)) && !DTC.Situations.waiting('nha-boi')) {
        h.poolY = m;                                                           // poolY: tháng đã có nha-boi (mỗi mùa hè một lần)
        DTC.Situations.plan();
        DTC.Situations.schedule('nha-boi', null, null, U.int(6, 22) + 0.5);
      }
      const K = D().sky;                                                       // hồ bơi vô cực (Bước 7B): tiệc trên sân thượng, cách K.every tháng
      if (this.level('st-boi') && K.months.includes(M) && m - (h.skyM ?? -99) >= K.every && U.chance(K.chance) && !DTC.Situations.waiting('nha-tiec-thuong') && !DTC.Situations.waiting('nha-boi')) {
        h.skyM = m;
        DTC.Situations.plan();
        DTC.Situations.schedule('nha-tiec-thuong', null, null, U.int(8, 24) + 0.6);
      }
    },
    // Karaoke cách âm: hát khuya không ai than
    get quiet() { return this.level('gt-karaoke') >= 2; },
    // Có gara ô tô (biệt thự): mái che trong vườn, khỏi gửi bãi đầu xóm
    get garage() { return !!DTC.state && !!DTC.state.home && DTC.state.home.tier >= 4; },
    // Chỗ đậu ô tô: biệt thự 2 (mái che), siêu VIP 4 (tầng hầm) — ô tô 2–4 ở Bước 7C
    get carSlots() { const t = DTC.state && DTC.state.home ? DTC.state.home.tier : 0; return t >= 5 ? 4 : t >= 4 ? 2 : 1; },
    // Siêu VIP: xe đậu dưới hầm, có thang máy kính
    get basement() { return !!DTC.state && !!DTC.state.home && DTC.state.home.tier >= 5; },
    get lift() { return this.level('tm-lift') >= 1; },
    // Phòng giải trí: mỗi món fun từ cấp 2 thêm per vui cho khách tiệc, tối đa max
    get funBonus() { const F = D().fun; return Math.min(F.max, D().slots.filter(x => x.fun && this.level(x.id) >= F.from).length * F.per); },
    // Lô đất bên cạnh: null chưa mua · 'wait' đang sang tên · 'own' của mình
    get lotState() { const l = S().lot; return !l ? null : l.done ? 'own' : 'wait'; },
    get lotDaysLeft() { const l = S().lot; return l && !l.done ? Math.max(1, Math.ceil(l.at - this.today)) : 0; },
    lotCheck(loan) {
      const h = S(), T = D().tiers[4];
      if (h.lot) return { ok: false, why: 'Đã mua', lock: true };
      if (!h.owned) return { ok: false, why: D().repair.lockOwn, lock: true };
      if (h.tier < 3) return { ok: false, why: 'Cần ' + D().tiers[3].name.toLowerCase() + ' trước.', lock: true };
      if (h.build) return { ok: false, why: 'Đang thi công', lock: true };
      const need = loan ? Math.ceil(T.lot * D().pho.loanMin / 1e6) * 1e6 : T.lot;
      if (DTC.state.money < need) return { ok: false, why: 'Còn thiếu ' + DTC.util.money(need - DTC.state.money) + (loan ? ' (tự bỏ ít nhất ' + DTC.util.moneyShort(need) + ')' : ''), poor: true };
      return { ok: true };
    },
    lotLoanAmount() {
      const T = D().tiers[4], spare = Math.floor(Math.max(0, DTC.state.money - D().pho.keep) / 1e6) * 1e6;
      const own = Math.max(Math.ceil(T.lot * D().pho.loanMin / 1e6) * 1e6, Math.min(T.lot, spare));
      return Math.max(0, T.lot - own);
    },
    buyLot(loan) {
      const c = this.lotCheck(loan);
      if (!c.ok) return c;
      const T = D().tiers[4], s = DTC.state, borrow = loan ? this.lotLoanAmount() : 0;
      DTC.Economy.add(-(T.lot - borrow), 'Nhà mình: mua lô đất bên cạnh', 'nha.xay');
      if (borrow > 0) { s.debt += borrow; DTC.emit('debt:change', { paid: 0, debt: s.debt }); }
      S().spent += T.lot;
      S().lot = { at: this.today + T.lotDays, done: false };
      DTC.emit('home:lot', { done: false, borrow });
      return { ok: true, borrow };
    },

    // ----- Cấp nhà: sửa / xây -----
    get building() { return S().build; },
    // Đang xây lại (nhà phố trở lên): đồ gửi bà Chín, không vào nhà được
    get rebuilding() { const b = S().build; return !!b && !!D().tiers[b.to].rebuild; },
    // Cấp nhà đã mở chưa (open: { ch, m } tháng thứ m của chương ch · { done: n } xong chương n)
    tierOpen(n) {
      const o = D().tiers[n].open, s = DTC.state;
      if (!o) return { ok: true };
      if (o.done) return s.chapter.done && s.chapter.done[o.done] || DTC.Chapters.n > o.done ? { ok: true } : { ok: false, why: D().pho.lockDone };
      const n0 = DTC.Chapters.n;
      if (n0 > o.ch || (n0 === o.ch && s.time.m - s.chapter.startM >= o.m)) return { ok: true };
      return { ok: false, why: D().pho.lockCh };
    },
    // loan: vay chị Hằng phần còn thiếu (tự bỏ ít nhất loanMin giá)
    buildCheck(n, loan) {
      const h = S(), T = D().tiers[n];
      if (!T || n !== h.tier + 1) return { ok: false, why: 'Không có' };
      if (h.build) return { ok: false, why: 'Đang thi công', lock: true };
      if (!h.owned) return { ok: false, why: D().repair.lockOwn, lock: true };
      if (!T.ready) return { ok: false, why: D().repair.soon, lock: true };
      const op = this.tierOpen(n);
      if (!op.ok) return { ok: false, why: op.why, lock: true };
      if (T.lot && this.lotState !== 'own') return { ok: false, why: this.lotState === 'wait' ? D().biet.lotWait.replace('{n}', this.lotDaysLeft) : D().biet.lotNeed, lock: true };
      const need = loan ? this.ownPart(n) : T.price;
      if (DTC.state.money < need) return { ok: false, why: 'Còn thiếu ' + DTC.util.money(need - DTC.state.money) + (loan ? ' (tự bỏ ít nhất ' + DTC.util.moneyShort(need) + ')' : ''), poor: true };
      return { ok: true };
    },
    // Phải tự bỏ bao nhiêu khi vay: ít nhất loanMin giá nhà, làm tròn triệu
    ownPart(n) { return Math.ceil(D().tiers[n].price * D().pho.loanMin / 1e6) * 1e6; },
    // Vay thì mượn bao nhiêu: giá nhà trừ tiền đang có (chừa lại pho.keep để xoay cuối tháng, nhưng tự bỏ ít nhất phần ownPart)
    loanAmount(n) {
      const T = D().tiers[n], spare = Math.floor(Math.max(0, DTC.state.money - D().pho.keep) / 1e6) * 1e6;
      const own = Math.max(this.ownPart(n), Math.min(T.price, spare));
      return Math.max(0, T.price - own);
    },
    canLoan(n) { return n >= 2 && !!D().tiers[n]; },                     // nhà phố trở lên: vay chị Hằng được
    build(n, loan) {
      loan = loan && this.canLoan(n);
      const c = this.buildCheck(n, loan);
      if (!c.ok) return c;
      const T = D().tiers[n], s = DTC.state, borrow = loan ? this.loanAmount(n) : 0;
      DTC.Economy.add(-(T.price - borrow), 'Nhà mình: ' + T.name.toLowerCase(), 'nha.xay');
      if (borrow > 0) { s.debt += borrow; DTC.emit('debt:change', { paid: 0, debt: s.debt }); }
      S().spent += T.price;
      S().build = { to: n, doneM: s.time.m + T.months };
      DTC.emit('home:build', { to: n, data: T, borrow });
      return { ok: true, borrow };
    },

    // ----- Màu sơn nhà -----
    paintColor(L) {
      if (L == null) L = this.level('mt-son');
      if (L <= 0) return '#b9b49c';
      if (L === 1) return D().paint.colors[0].c;
      const c = D().paint.colors.find(x => x.id === S().color);
      return (c || D().paint.colors[0]).c;
    },
    // đổi màu: lần đầu (khi vừa có sơn chống thấm) miễn phí, sau đó tốn changeCost
    get paintCost() { return S().color ? D().paint.changeCost : 0; },
    setPaint(id) {
      const h = S(), cost = this.paintCost;
      if (this.level('mt-son') < 2 || h.color === id || DTC.state.money < cost) return false;
      if (cost) DTC.Economy.add(-cost, 'Nhà mình: sơn lại màu nhà', 'nha.do');
      h.color = id;
      DTC.emit('home:paint', { id });
      return true;
    },

    slot(id) { return D().slots.find(x => x.id === id); },
    level(id) { return S().lv[id] || 0; },
    get tier() { return D().tiers[S().tier]; },

    // Mua được cấp L của món không: { ok, why }
    check(id, L) {
      const x = this.slot(id), cur = this.level(id), item = x && x.lv[L];
      if (!item || L <= 0) return { ok: false, why: 'Không có cấp này' };
      if (L === cur) return { ok: false, why: 'Đang dùng' };
      if (L < cur) return { ok: false, why: 'Đã có đồ tốt hơn' };
      const need = item.from || 0;
      if (need > S().tier) {
        return { ok: false, why: S().owned || need > 1 ? 'Cần ' + D().tiers[need].name.toLowerCase() : 'Cần sửa nhà (chờ Cô Ba sang tên)', lock: true };
      }
      if (item.months && !item.months.includes(DTC.Clock.month)) return { ok: false, why: 'Chỉ thuê được tháng Chạp và tháng Giêng (dịp Tết).', lock: true };
      if (this.inYard(x) && cur === 0 && this.yardUsed >= this.yardCap) return { ok: false, why: D().yard.full.replace(/\{n\}/g, this.yardCap), lock: true };
      if (DTC.state.money < this.cost(id, L)) return { ok: false, why: 'Còn thiếu ' + DTC.util.money(this.cost(id, L) - DTC.state.money), poor: true };
      return { ok: true };
    },
    // Tiền phải bỏ ra: giá cấp mới trừ tiền bán ve chai đồ đang dùng
    cost(id, L) { return this.slot(id).lv[L].price - this.refund(id); },
    refund(id) {
      const x = this.slot(id), cur = this.level(id);
      return cur > 0 ? Math.round(x.lv[cur].price * D().resell / 1000) * 1000 : 0;
    },

    buy(id, L) {
      const c = this.check(id, L);
      if (!c.ok) return c;
      const x = this.slot(id), h = S(), cur = this.level(id), back = this.refund(id), rankBefore = this.rankIndex;
      DTC.Economy.add(-x.lv[L].price, 'Nhà mình: ' + x.lv[L].name.toLowerCase(), 'nha.do');
      if (back > 0) DTC.Economy.add(back, 'Bán ve chai: ' + x.lv[cur].name.toLowerCase(), 'nha.do');
      h.lv[id] = L;
      h.spent += x.lv[L].price;
      h.log.unshift({ m: DTC.state.time.m, id, lv: L });
      if (h.log.length > 30) h.log.length = 30;
      DTC.emit('home:buy', { id, lv: L, from: cur, slot: x, item: x.lv[L], sang: x.w * (L - cur) });
      this.checkRank(rankBefore);
      return { ok: true };
    },

    // ----- Điểm Sang, hạng nhà -----
    get sang() {
      let n = this.tier.sang || 0;
      for (const x of D().slots) n += x.w * this.level(x.id);
      return n + DTC.Pets.sang + DTC.Garage.sang + DTC.Helpers.sang;
    },
    get rankIndex() {
      const n = this.sang, R = D().ranks;
      let i = 0;
      while (i + 1 < R.length && n >= R[i + 1].min) i++;
      return i;
    },
    get rank() { return D().ranks[this.rankIndex]; },
    get nextRank() { return D().ranks[this.rankIndex + 1] || null; },
    // Lên hạng mới (lần đầu tới hạng đó): Thân xóm, Cô Ba gọi
    checkRank() {
      const h = S(), i = this.rankIndex;
      if (i <= h.rank) return;
      for (let k = h.rank + 1; k <= i; k++) { const r = D().ranks[k]; if (r.xom) this.addXom(r.xom); }
      h.rank = i;
      DTC.emit('home:rank', { rank: D().ranks[i], index: i });
    },

    // ----- Thân xóm -----
    get xom() { return S().xom; },
    addXom(v) {
      const h = S(), was = h.xom;
      h.xom = DTC.util.clamp(h.xom + v, 0, D().xom.max);
      if (h.xom !== was) DTC.emit('home:xom', { value: h.xom, delta: h.xom - was });
    },

    // Lần đầu về nhà: bà Chín qua chào
    meet(invite) {
      const h = S();
      if (h.met) return;
      h.met = true;
      if (invite) this.addXom(D().xom.hello);
      DTC.emit('home:met', {});
    },

    // Có gì xóm Hoa Sứ được: perks đã mở theo Thân xóm
    get perks() { return D().xomPerks.map(p => Object.assign({ on: this.xom >= p.at }, p)); },
    // Tình huống 'nha-…': { xom: n } Thân xóm · { nhaMoney: n } tiền vào nhóm sổ 'nha'
    // { home: 'own' | 'promise' | 'sellNoise' | 'flood' | 'floodHalf' }
    sitEffect(e, who, ctx) {
      if (e.xom != null) { this.addXom(e.xom); return true; }
      if (e.nhaMoney != null) { DTC.Economy.add(e.nhaMoney, ctx.title, 'nha.vui'); return true; }
      if (!e.home) return false;
      const h = S();
      if (e.home === 'own' || e.home === 'promise') {
        h.owned = true;
        if (e.home === 'promise') h.promise = true;
        DTC.emit('home:owned', {});
      } else if (e.home === 'sellNoise') {
        const L = this.level('pk-loa'), x = this.slot('pk-loa');
        if (L > 0) {
          const back = Math.round(x.lv[L].price * 0.3 / 1000) * 1000;
          DTC.Economy.add(back, 'Bán lại ' + x.lv[L].name.toLowerCase(), 'nha.do');
          delete h.lv['pk-loa'];
          DTC.emit('home:buy', { id: 'pk-loa', lv: 0, from: L, slot: x, item: x.lv[0], sang: -x.w * L });
          ctx.result = 'Bán lại ' + x.lv[L].name.toLowerCase() + ' được ' + DTC.util.moneyShort(back) + '. Ông Tám gật gù: “Vậy là được rồi con.”';
        } else ctx.result = 'Loa bán rồi mà. Ông Tám gật gù bỏ về.';
      } else if (e.home === 'fruitSell') {
        const f = h.yard.fruit;
        if (f && f.sell) DTC.Economy.add(f.sell, 'Bán ' + f.name + ' nhà trồng cho bà Chín', 'nha.song');
      } else if (e.home === 'fruitGone') {
        h.yard.gone = DTC.state.time.m;
        DTC.state.sit.queue = DTC.state.sit.queue.filter(q => q.id !== 'nha-hai-trai');     // hết xoài để hái
      } else if (e.home === 'gate') {
        const c = this.check('mt-cong', 2);
        if (c.ok) { this.buy('mt-cong', 2); ctx.result = 'Thợ tới làm liền cổng xếp inox. Tụi nhỏ hết leo vô được, xoài còn nguyên trên cây.'; }
        else ctx.result = 'Chưa làm cổng được: ' + c.why.charAt(0).toLowerCase() + c.why.slice(1) + '. Tụi nhỏ ôm xoài chạy mất, cây còn lại phân nửa.';
      } else if (e.home.startsWith('mai:')) {
        h.yard.lat = e.home.slice(4);
      } else if (e.home === 'party:small' || e.home === 'party:big') {
        const big = e.home === 'party:big', v = this.partyCost(big);
        DTC.Economy.add(-v, 'Nhà mình: tiệc tân gia', 'nha.vui');
        h.party = { day: DTC.state.time.m * 30 + DTC.state.time.day, big };
      } else if (e.home === 'coba:xe' || e.home === 'coba:taxi' || e.home === 'coba:car') {
        this.cobaVisit(e.home.slice(5), ctx);
      } else if (e.home === 'sky:big' || e.home === 'sky:small') {           // tiệc hồ bơi sân thượng (Bước 7B)
        const big = e.home === 'sky:big', v = this.skyCost(big);
        DTC.Economy.add(-v, 'Nhà mình: tiệc hồ bơi sân thượng', 'nha.vui');
        h.party = { day: DTC.state.time.m * 30 + DTC.state.time.day, big, sky: true };
      } else if (e.home === 'pool') {
        DTC.Economy.add(-D().pool.water, 'Nhà mình: nước hồ bơi (mời người thuê qua bơi)', 'nha.vui');
      } else if (e.home === 'fun') {                                             // phòng giải trí: khách tiệc vui thêm (Streamer, Sinh viên gấp đôi)
        const b = this.funBonus, dbl = D().fun.double;
        if (b) for (const t of DTC.Tenants.list()) t.happy = DTC.util.clamp(t.happy + (dbl.includes(t.type) ? b * 2 : b), 0, 100);
      } else if (e.home === 'flood' || e.home === 'floodHalf') {
        const v = e.home === 'flood' ? h.flood : Math.round(h.flood / 2 / 1000) * 1000;
        if (v > 0) DTC.Economy.add(-v, 'Nhà mình: dọn nhà sau ngập', 'nha.vui');
      }
      return true;
    },
    // Chữ trong tình huống: {nha:ngap} tiền dọn nhà sau ngập
    text(f) {
      if (f === 'ngap') return DTC.util.moneyShort(S().flood || 0);
      const fr = S().yard.fruit;
      if (f === 'trai') return fr ? fr.name : 'xoài';
      if (f === 'traiTien') return DTC.util.moneyShort(fr ? fr.sell : 0);
      if (f === 'cong') return DTC.util.moneyShort(this.cost('mt-cong', 2));
      if (f === 'cho') return this.partySeats;
      if (f === 'tiecNho') return DTC.util.moneyShort(this.partyCost(false));
      if (f === 'ung') return DTC.util.moneyShort(DTC.Helpers.ask);
      if (f === 'tiecLon') return DTC.util.moneyShort(this.partyCost(true));
      if (f === 'dip') return DTC.Clock.month === 1 ? 'Tết này' : 'tháng này';
      if (f === 'taxi') return DTC.util.moneyShort(D().coba.taxi);
      if (f === 'skyLon') return DTC.util.moneyShort(this.skyCost(true));
      if (f === 'skyNho') return DTC.util.moneyShort(this.skyCost(false));
      if (f === 'nuocHo') return DTC.util.moneyShort(D().pool.water);
      if (f === 'vui') { const b = this.funBonus; return b ? ' Phòng giải trí đủ trò: ai cũng vui thêm +' + b + ' (Streamer, Sinh viên +' + b * 2 + ').' : ''; }
      return '';
    },

    // ----- Tân gia, Cô Ba về chơi (Bước 5) -----
    get partySeats() { return (D().party.seats[this.level('bep-an')] || 4) + (this.level('st-nuong') >= 1 ? D().party.grill : 0); },   // góc nướng sân thượng thêm chỗ
    skyCost(big) { const K = D().sky; return Math.round((big ? K.big : K.small) * DTC.Helpers.partyMul / 100000) * 100000; },
    partyCost(big) { const P = D().party, v = big ? P.big + P.seat * Math.max(0, this.partySeats - 4) : P.small; return Math.round(v * DTC.Helpers.partyMul / 100000) * 100000; },   // dì Hai nấu: rẻ hơn
    // Tối hôm tiệc (từ 17 giờ): cảnh nhà vẽ bàn tiệc ở sân
    get partyTonight() { const p = S() && S().party; return !!p && p.day === DTC.state.time.m * 30 + DTC.state.time.day && DTC.Clock.hour >= 17; },
    get today() { return DTC.state.time.m * 30 + DTC.state.time.day; },
    get cobaHere() { const c = S() && S().coba; return !!c && this.today >= c.from && this.today < c.to; },
    // Phòng Cô Ba: tổng cấp các món pcb (0–9)
    get cobaRoom() { return D().slots.filter(x => x.pcb).reduce((a, x) => a + this.level(x.id), 0); },
    // Cô Ba về: chiều mai đáp, ở 3 ngày. Vui theo phòng Cô Ba + bếp + ghế massage + nhà
    // mode: 'xe' xe máy · 'taxi' đặt xe · 'car' lái ô tô (Bước 5C: Cô Ba vui hơn, Tết lì xì thêm carLixi)
    cobaVisit(mode, ctx) {
      const h = S(), C = D().coba, room = this.cobaRoom, tet = DTC.Clock.month === 1, taxi = mode === 'taxi', car = mode === 'car';
      if (taxi) DTC.Economy.add(-C.taxi, 'Nhà mình: đặt xe đón Cô Ba', 'nha.vui');
      h.coba = { from: this.today + 1, to: this.today + 1 + C.days, m: DTC.state.time.m };
      const cook = this.level('bep-nau') >= 3 && this.level('bep-do') >= 2, chair = this.level('pk-massage') >= 2;
      const maid = DTC.Helpers.cobaScore, score = room + (cook ? 2 : 0) + (chair ? 1 : 0) + h.tier + (car ? 2 : 0) + maid + (car ? DTC.Helpers.driverScore : 0) + (this.level('tm-lift') ? 2 : 0);
      const lines = [car && DTC.Helpers.has('tai-xe') ? 'Anh Tài lái ' + DTC.Garage.car.call + ' ra Tân Sơn Nhất, chủ trọ ngồi sau với cô. Cô Ba cười suốt đường: “Có tài xế đưa đón nữa, con của cô giỏi quá!”'
        : car ? 'Lái ô tô ra Tân Sơn Nhất đón cô. Cô ngồi ghế trước, cười suốt đường: “Hồi đó con chở cô bằng xe số cũ, giờ có ô tô rồi!”'
        : taxi ? 'Xe đón Cô Ba từ sân bay về tận cổng. Cô xuống xe, đứng nhìn nhà một hồi lâu.' : 'Chạy xe máy ra Tân Sơn Nhất đón cô, cô ôm va li ngồi sau, chạy về tới hẻm Hoa Sứ cô cứ ngó nhà ngó cửa.'];
      const vet = DTC.HomeStory.vetScold();                                    // vẹt nói bậy (Bước 6)
      if (vet) lines.push(vet);
      if (this.level('tm-lift')) lines.push('Cô Ba bấm thang máy kính lên sân thượng, cười như con nít: “Già rồi khỏi leo cầu thang, sướng ghê con.”');
      if (maid) lines.push('Dì Hai nấu canh chua cá lóc, kho tộ. Cô Ba ăn hai chén: “Dì nấu giống hệt cơm quê cô.”');
      if (score >= 12) lines.push('“Phòng cô đẹp như khách sạn vậy con! Cơm con nấu ăn ngon, tối ngồi ghế massage đã cái lưng. Cô về đây ở luôn quá.”');
      else if (score >= 7) lines.push('“Phòng cô sạch sẽ, mát mẻ. Con lo cho cô chu đáo quá.”');
      else if (room >= 1) lines.push('“Phòng cô hơi trống, mà có chỗ ngả lưng là cô vui rồi.”');
      else lines.push('“Cô nằm nệm cuộn cũng được, mà phòng trống trơn vầy cô thấy tội con ghê. Bữa nào sắm cái giường nha.”');
      lines.push('Ba bữa cô đi một vòng dãy trọ hẻm 47, khen người thuê dễ thương, dặn con đừng tăng giá gắt.');
      this.addXom(2);
      if (tet && room > 0) {
        const lx = Math.min(C.lixi * room, C.lixiMax) + (car ? C.carLixi : 0);
        DTC.Economy.add(lx, 'Cô Ba lì xì Tết', 'nha.vui');
        lines.push('Mùng 2 cô dúi bao lì xì: “Lì xì con lấy hên, phòng cô đẹp quá.” (+' + DTC.util.moneyShort(lx) + ')');
      }
      ctx.result = lines.join(' ') + ' (Thân xóm +2)';
    },

    // ----- Tiền mỗi tháng của đồ trong nhà -----
    // Cả nhà mỗi tháng (đồ dùng + tiền ăn thú cưng + xăng xe) để hiện; itemsMonthly: chỉ đồ dùng (trừ ở đây, thú cưng và xe trừ riêng)
    get monthly() { return this.itemsMonthly + this.care + DTC.Pets.food + DTC.Garage.monthly + DTC.Helpers.monthly; },
    get itemsMonthly() {
      let n = 0;
      for (const x of D().slots) { const it = x.lv[this.level(x.id)]; n += (it && it.monthly) || 0; }
      const sun = this.slot('tm-dien').solar[this.level('tm-dien')] || 0;          // điện mặt trời: giảm tiền điện đồ dùng
      return Math.round(n * (1 - sun) / 1000) * 1000;
    },
    // Giá trị căn nhà + đất (tab Tài sản, Bước 8A): nhà cũ khi đã sang tên + tiền xây các cấp (cả cấp đang xây) + lô đất mua thêm
    get houseValue() {
      const h = S(), W = D().worth;
      if (!h || !h.owned) return 0;
      const top = h.build ? Math.max(h.tier, h.build.to) : h.tier;
      let n = W.base;
      for (let k = 1; k <= top; k++) n += Math.round((D().tiers[k].price || 0) * W.build);
      if (h.lot) n += D().tiers[4].lot;
      return n;
    },
    // Giá trị đồ đạc (tab Tài sản): 30% tiền đã mua của đồ đang dùng
    get value() {
      let n = 0;
      for (const x of D().slots) { const L = this.level(x.id); if (L > 0) n += x.lv[L].price; }
      return Math.round(n * 0.3);
    },

    // ----- Nối với dãy trọ (chỉ con số) -----
    // Máy tính đăng tin cho thuê: phòng trống có người xem nhiều hơn
    get viewMul() { const x = this.slot('lv-may'); return ((DTC.state && DTC.state.home && x.view[this.level('lv-may')]) || 1) * DTC.HomeStory.viewMul; },   // × clip tiktok (Bước 6)
    // Ngày vía Thần Tài (mùng 10 tháng Giêng = tháng 1, ngày 10): tiệm tạp hoá đông khách hơn
    get thanTaiDay() { return !!DTC.state && DTC.Clock.month === 1 && DTC.state.time.day === 10; },
    get shopMul() {
      if (!DTC.state || !DTC.state.home || !this.thanTaiDay) return 1;
      return 1 + (this.slot('tho-thantai').thanTai[this.level('tho-thantai')] || 0);
    },
  });
})();
