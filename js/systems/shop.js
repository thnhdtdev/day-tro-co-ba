// Tiệm tạp hoá của chủ trọ (nhà sát cổng): mở tiệm, nhập hàng, bán, sổ ngày / tháng. Số liệu: data/shop.js.
//   - Chưa mở: bấm tiệm → bảng (js/ui/shop-panel.js) → Mở tiệm (tốn openCost, cô Tư để lại ít hàng).
//   - Nhập hàng: chọn món, số lượng, trả tiền liền; sáng mai 6 giờ xe giao (đặt thêm thì gộp vào chuyến đang chờ).
//   - Bán: khách tới quầy (js/gfx/shop-scene.js), chủ trọ bấm tính tiền → sell(basket): bán được món nào còn hàng,
//     tiền vào liền (sổ nhóm 'tiem', gộp từng ngày). Khách bỏ đi (chờ lâu, hết hàng, đông quá) → lost().
// state.shop = { open, stock: { món: số }, order: { items: { món: số }, cost, at (ngày đặt) } | null,
//               today / month: { n khách mua, rev thu, gain lời, buy nhập, lost bỏ đi }, last: tháng trước, total }
// Sự kiện: shop:open · shop:order { items, cost } · shop:deliver { items } · shop:sale { amount, gain, who, miss } ·
//          shop:lost { why } · shop:day { day: sổ hôm qua }
(function () {
  const D = () => DTC.data.shop;
  const S = () => DTC.state.shop;
  const dayNo = () => DTC.state.time.m * 30 + DTC.state.time.day;
  const book = () => ({ n: 0, rev: 0, gain: 0, buy: 0, lost: 0 });

  DTC.module('Shop', {
    blank() { return { open: false, stock: {}, order: null, today: book(), month: book(), last: null, total: book() }; },
    newGame(s) { s.shop = this.blank(); },

    init() {
      DTC.on('day:start', () => {
        const sh = S();
        if (!sh || !sh.open) return;
        const y = sh.today;
        sh.today = book();
        DTC.emit('shop:day', { day: y });
      });
      DTC.on('month:start', () => {
        const sh = S();
        if (!sh) return;
        sh.last = sh.month;
        sh.month = book();
      });
    },

    update() {
      const sh = S();
      if (sh && sh.order && dayNo() > sh.order.at && DTC.Clock.hour >= D().deliverAt) this.deliver();
    },

    get opened() { return !!(DTC.state && S() && S().open); },
    // Đang giờ mở cửa (đã mở tiệm)
    get selling() { const h = DTC.Clock.hour; return this.opened && h >= D().open[0] && h < D().open[1]; },
    item(id) { return D().items.find(x => x.id === id); },
    stock(id) { return S().stock[id] || 0; },
    pending(id) { const o = S().order; return (o && o.items[id]) || 0; },
    // Phần kệ còn hàng (0–1): số món còn hàng / tổng số món
    get fill() { const L = D().items; return L.filter(x => this.stock(x.id) > 0).length / L.length; },
    get empties() { return D().items.filter(x => this.stock(x.id) <= 0); },
    // Ki-ốt P1 đang mở tạp hoá: giành khách
    get kioskRival() { const k = DTC.Kiosk && DTC.Kiosk.shop; return !!(k && k.type === 'tap-hoa' && DTC.Kiosk.stage === 'shop'); },
    // Khách mỗi ngày (ước chừng)
    get rate() {
      const C = D().customers, f = this.fill;
      let r = C.base + C.perTenant * DTC.Tenants.list().length;
      r *= C.emptyMul + (1 - C.emptyMul) * f;
      if (this.kioskRival) r *= C.kioskMul;
      return r;
    },

    // ----- Mở tiệm -----
    open() {
      const sh = S();
      if (sh.open || DTC.state.money < D().openCost) return false;
      DTC.Economy.add(-D().openCost, 'Mở tiệm tạp hoá', 'tiem');
      sh.open = true;
      for (const [id, n] of Object.entries(D().gift)) sh.stock[id] = (sh.stock[id] || 0) + n;
      DTC.emit('shop:open', {});
      return true;
    },

    // ----- Nhập hàng: items { món: số } -----
    room(id) { return Math.max(0, this.item(id).cap - this.stock(id) - this.pending(id)); },   // kệ còn chỗ (trừ hàng đang chờ giao)
    cost(items) { return Object.entries(items).reduce((a, [id, n]) => a + n * this.item(id).buy, 0); },
    order(items) {
      const sh = S();
      const clean = {};
      for (const [id, n] of Object.entries(items)) { const k = Math.min(n, this.room(id)); if (k > 0) clean[id] = k; }
      const cost = this.cost(clean);
      if (!cost || DTC.state.money < cost) return false;
      DTC.Economy.add(-cost, 'Nhập hàng tạp hoá', 'tiem');
      if (!sh.order) sh.order = { items: {}, cost: 0, at: dayNo() };
      for (const [id, n] of Object.entries(clean)) sh.order.items[id] = (sh.order.items[id] || 0) + n;
      sh.order.cost += cost;
      sh.order.at = dayNo();
      sh.today.buy += cost; sh.month.buy += cost; sh.total.buy += cost;
      DTC.emit('shop:order', { items: clean, cost });
      return true;
    },
    // Đủ đầy kệ: mỗi món nhập thêm cho tới đầy (tròn theo pack, không quá chỗ trống)
    fillUp() {
      const out = {};
      for (const x of D().items) { const r = this.room(x.id), n = Math.floor(r / x.pack) * x.pack || r; if (n > 0) out[x.id] = n; }
      return out;
    },
    deliver() {
      const sh = S(), o = sh.order;
      sh.order = null;
      for (const [id, n] of Object.entries(o.items)) sh.stock[id] = Math.min(this.item(id).cap, this.stock(id) + n);
      DTC.emit('shop:deliver', { items: o.items });
    },

    // ----- Bán: basket [{ id, n }] → { amount, gain, sold: [{id,n}], miss: [món hết] } -----
    sell(basket, who) {
      const sh = S(), sold = [], miss = [];
      let amount = 0, gain = 0;
      for (const b of basket) {
        const x = this.item(b.id), n = Math.min(b.n, this.stock(b.id));
        if (n <= 0) { miss.push(x); continue; }
        sh.stock[b.id] -= n;
        sold.push({ id: b.id, n });
        amount += n * x.sell; gain += n * (x.sell - x.buy);
        if (n < b.n) miss.push(x);
      }
      if (!amount) { this.lost('het'); return { amount, gain, sold, miss }; }
      DTC.Economy.add(amount, 'Bán tạp hoá', 'tiem', true);
      for (const k of [sh.today, sh.month, sh.total]) { k.n++; k.rev += amount; k.gain += gain; }
      DTC.emit('shop:sale', { amount, gain, who: who || null, miss });
      return { amount, gain, sold, miss };
    },
    lost(why) {
      const sh = S();
      sh.today.lost++; sh.month.lost++; sh.total.lost++;
      DTC.emit('shop:lost', { why });
    },
  });
})();
