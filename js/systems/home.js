// Nhà mình (KICH-BAN-NHA.md, data/home.js): nhà của chủ trọ ở xóm Hoa Sứ. Cảnh riêng (js/gfx/home-scene.js), không dính cảnh dãy trọ.
//   Bước 0: nhà cũ của Cô Ba (cấp 0, chưa sang tên) · sắm từng món (mua thẳng cấp nào cũng được, đồ cũ bán ve chai 10%)
//           · tiền mỗi tháng (điện cho máy lạnh, tủ lạnh) trừ cuối tháng · điểm Sang + 6 hạng · Thân xóm · lần đầu về nhà bà Chín qua chào.
//   Còn nối với dãy trọ bằng con số (người dùng chốt giữ): máy tính đăng tin → người xem phòng (viewMul), Thần Tài → khách tiệm ngày vía (shopMul).
// state.home = { tier, owned, lv: { slotId: cấp }, xom, met, rank, log: [{ m, id, lv }], spent, pets, petDay, cat (js/systems/pets.js) }
//   Nhóm sổ 'nha' (Thu chi: "Nhà mình").
(function () {
  const D = () => DTC.data.home;
  const S = () => DTC.state.home;

  DTC.module('Home', {
    blank() {
      return { tier: 0, owned: false, lv: {}, xom: DTC.data.home.xom.start, met: false, rank: 0, log: [], spent: 0,
        pets: [], petDay: {}, cat: { next: 1, trap: -1, last: -1 } };            // thú cưng: js/systems/pets.js
    },
    newGame(s) { s.home = this.blank(); },
    afterLoad(s) { if (!s.home) s.home = this.blank(); },

    init() {
      // Cuối tháng: trả tiền điện cho đồ trong nhà (máy lạnh, tủ lạnh…)
      DTC.on('month:end', () => {
        const m = this.itemsMonthly;                        // tiền ăn thú cưng trừ riêng ở pets.js
        if (m > 0) DTC.Economy.add(-m, 'Nhà mình: điện nước đồ dùng', 'nha');
      });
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
    sitEffect(e, who, ctx) {
      if (e.xom != null) { this.addXom(e.xom); return true; }
      if (e.nhaMoney != null) { DTC.Economy.add(e.nhaMoney, ctx.title, 'nha'); return true; }
      return false;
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
