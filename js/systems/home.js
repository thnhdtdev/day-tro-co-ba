// Nhà mình (KICH-BAN-NHA.md, data/home.js): nhà của chủ trọ ở xóm Hoa Sứ. Cảnh riêng (js/gfx/home-scene.js), không dính cảnh dãy trọ.
//   Bước 0: nhà cũ của Cô Ba (cấp 0, chưa sang tên) · sắm từng món (mua thẳng cấp nào cũng được, đồ cũ bán ve chai 10%)
//           · tiền mỗi tháng (điện cho máy lạnh, tủ lạnh) trừ cuối tháng · điểm Sang + 6 hạng · Thân xóm · lần đầu về nhà bà Chín qua chào.
//   Bước 3: thêm món phòng khách, bếp, phòng tắm, mặt tiền, bàn thờ. Sang tên (nha-sang-ten, đầu Chương 2) → sửa nhà cấp 1 (40tr, 1 tháng,
//           build = { to, doneM }, xong đầu tháng doneM) · màu sơn (mt-son cấp 2: color) · nha-on-ao (loa) · nha-ngap (ngập, chưa nâng nền) · Tết cúng ông bà.
//   Còn nối với dãy trọ bằng con số (người dùng chốt giữ): máy tính đăng tin → người xem phòng (viewMul), Thần Tài → khách tiệm ngày vía (shopMul).
// state.home = { tier, owned, promise, askTen, build, color, flood, lv: { slotId: cấp }, xom, met, rank, log: [{ m, id, lv }], spent, pets, petDay, cat (js/systems/pets.js) }
//   Nhóm sổ 'nha' (Thu chi: "Nhà mình").
(function () {
  const D = () => DTC.data.home;
  const S = () => DTC.state.home;

  DTC.module('Home', {
    blank() {
      return { tier: 0, owned: false, promise: false, askTen: false, build: null, color: null, flood: 0, layout: {}, lv: {}, xom: DTC.data.home.xom.start, met: false, rank: 0, log: [], spent: 0,
        pets: [], petDay: {}, cat: { next: 1, trap: -1, last: -1 } };            // thú cưng: js/systems/pets.js
    },
    newGame(s) { s.home = this.blank(); },
    afterLoad(s) {
      if (!s.home) s.home = this.blank();
      const b = this.blank();
      for (const k of ['promise', 'askTen', 'build', 'color', 'flood', 'layout']) if (s.home[k] === undefined) s.home[k] = b[k];
      if (s.home.tier >= 1) this.tile(s.home);                // ván cũ đã sửa nhà: sàn các phòng có gạch men
    },
    // Sửa nhà xong: sàn còn cấp 0 lát gạch men (data/home.js repair.tiles)
    tile(h) { for (const id of D().repair.tiles) if (!h.lv[id]) h.lv[id] = 1; },

    init() {
      // Cuối tháng: trả tiền điện cho đồ trong nhà (máy lạnh, tủ lạnh…)
      DTC.on('month:end', () => {
        const m = this.itemsMonthly;                        // tiền ăn thú cưng trừ riêng ở pets.js
        if (m > 0) DTC.Economy.add(-m, 'Nhà mình: điện nước đồ dùng', 'nha');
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
      if (!h || h.owned || h.askTen || DTC.Chapters.n < 2 || DTC.Situations.waiting('nha-sang-ten')) return;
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
      }
      // Loa kéo: hàng xóm than ồn
      const noise = this.slot('pk-loa').noise[this.level('pk-loa')] || 0;
      if (h.met && noise && DTC.util.chance(noise) && !DTC.Situations.waiting('nha-on-ao')) DTC.Situations.schedule('nha-on-ao', null, null, DTC.util.int(4, 24) + 0.4);
      // Tết (tháng Giêng): cúng ông bà
      if (h.met && DTC.Clock.month === 1 && m > 0) DTC.emit('home:tet', { lv: this.level('tho-ongba') });
    },

    // ----- Cấp nhà: sửa / xây -----
    get building() { return S().build; },
    buildCheck(n) {
      const h = S(), T = D().tiers[n];
      if (!T || n !== h.tier + 1) return { ok: false, why: 'Không có' };
      if (h.build) return { ok: false, why: 'Đang thi công', lock: true };
      if (!h.owned) return { ok: false, why: D().repair.lockOwn, lock: true };
      if (!T.ready) return { ok: false, why: D().repair.soon, lock: true };
      if (DTC.state.money < T.price) return { ok: false, why: 'Còn thiếu ' + DTC.util.money(T.price - DTC.state.money), poor: true };
      return { ok: true };
    },
    build(n) {
      const c = this.buildCheck(n);
      if (!c.ok) return c;
      const T = D().tiers[n];
      DTC.Economy.add(-T.price, 'Nhà mình: ' + T.name.toLowerCase(), 'nha');
      S().spent += T.price;
      S().build = { to: n, doneM: DTC.state.time.m + T.months };
      DTC.emit('home:build', { to: n, data: T });
      return { ok: true };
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
      if (cost) DTC.Economy.add(-cost, 'Nhà mình: sơn lại màu nhà', 'nha');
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
      DTC.Economy.add(-x.lv[L].price, 'Nhà mình: ' + x.lv[L].name.toLowerCase(), 'nha');
      if (back > 0) DTC.Economy.add(back, 'Bán ve chai: ' + x.lv[cur].name.toLowerCase(), 'nha');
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
      return n + DTC.Pets.sang + DTC.Garage.sang;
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
    },

    // Có gì xóm Hoa Sứ được: perks đã mở theo Thân xóm
    get perks() { return D().xomPerks.map(p => Object.assign({ on: this.xom >= p.at }, p)); },
    // Tình huống 'nha-…': { xom: n } Thân xóm · { nhaMoney: n } tiền vào nhóm sổ 'nha'
    // { home: 'own' | 'promise' | 'sellNoise' | 'flood' | 'floodHalf' }
    sitEffect(e, who, ctx) {
      if (e.xom != null) { this.addXom(e.xom); return true; }
      if (e.nhaMoney != null) { DTC.Economy.add(e.nhaMoney, ctx.title, 'nha'); return true; }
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
          DTC.Economy.add(back, 'Bán lại ' + x.lv[L].name.toLowerCase(), 'nha');
          delete h.lv['pk-loa'];
          DTC.emit('home:buy', { id: 'pk-loa', lv: 0, from: L, slot: x, item: x.lv[0], sang: -x.w * L });
          ctx.result = 'Bán lại ' + x.lv[L].name.toLowerCase() + ' được ' + DTC.util.moneyShort(back) + '. Ông Tám gật gù: “Vậy là được rồi con.”';
        } else ctx.result = 'Loa bán rồi mà. Ông Tám gật gù bỏ về.';
      } else if (e.home === 'flood' || e.home === 'floodHalf') {
        const v = e.home === 'flood' ? h.flood : Math.round(h.flood / 2 / 1000) * 1000;
        if (v > 0) DTC.Economy.add(-v, 'Nhà mình: dọn nhà sau ngập', 'nha');
      }
      return true;
    },
    // Chữ trong tình huống: {nha:ngap} tiền dọn nhà sau ngập
    text(f) {
      if (f === 'ngap') return DTC.util.moneyShort(S().flood || 0);
      return '';
    },

    // ----- Tiền mỗi tháng của đồ trong nhà -----
    // Cả nhà mỗi tháng (đồ dùng + tiền ăn thú cưng + xăng xe) để hiện; itemsMonthly: chỉ đồ dùng (trừ ở đây, thú cưng và xe trừ riêng)
    get monthly() { return this.itemsMonthly + DTC.Pets.food + DTC.Garage.monthly; },
    get itemsMonthly() {
      let n = 0;
      for (const x of D().slots) { const it = x.lv[this.level(x.id)]; n += (it && it.monthly) || 0; }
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
    get viewMul() { const x = this.slot('lv-may'); return (DTC.state && DTC.state.home && x.view[this.level('lv-may')]) || 1; },
    // Ngày vía Thần Tài (mùng 10 tháng Giêng = tháng 1, ngày 10): tiệm tạp hoá đông khách hơn
    get thanTaiDay() { return !!DTC.state && DTC.Clock.month === 1 && DTC.state.time.day === 10; },
    get shopMul() {
      if (!DTC.state || !DTC.state.home || !this.thanTaiDay) return 1;
      return 1 + (this.slot('tho-thantai').thanTai[this.level('tho-thantai')] || 0);
    },
  });
})();
