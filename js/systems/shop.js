// Tiệm tạp hoá của chủ trọ (nhà sát cổng): mở tiệm, nhập hàng, bán, sổ ngày / tháng. Số liệu: data/shop.js.
//   - Chưa mở: bấm tiệm → bảng (js/ui/shop-panel.js) → Mở tiệm (tốn openCost, cô Tư để lại ít hàng).
//   - Nhập hàng: chọn món, số lượng, trả tiền liền; sáng mai 6 giờ xe giao (đặt thêm thì gộp vào chuyến đang chờ).
//   - Bán: khách tới quầy (js/gfx/shop-scene.js), chủ trọ bấm tính tiền → sell(basket): bán được món nào còn hàng,
//     tiền vào liền (sổ nhóm 'tiem', gộp từng ngày). Khách bỏ đi (chờ lâu, hết hàng, đông quá) → lost().
//   Bước B:
//   - Mức giá cả tiệm (rẻ / giá chợ / mắc): giá bán, số khách, khách mặc cả, người thuê vui hay than.
//   - Món có hạn (trứng): nhập theo lô, bán lô cũ trước; quá hạn thì hư, bỏ đi. Sắp hư thì biếu người thuê được.
//   - Ghi sổ: người thuê mua chịu (tab), gõ cửa thu tiền phòng cuối tháng mà trả đủ thì trả luôn sổ; dọn đi thì mất.
//   - Trộm vặt: đông khách chờ lâu (shop-scene) → steal().
//   - Người thuê hay mua ở tiệm thì vui, hay hỏi hụt thì buồn (parts, Happiness gọi).
// state.shop = { open, stock: { món: số }, lots: { món có hạn: [{ n, d (ngày nhập) }] }, order, price, tab: { người: tiền },
//               fans: { người: { buy, miss } } (tháng này), today / month / total: sổ, last: tháng trước }
// Sự kiện: shop:open · shop:order · shop:deliver · shop:sale { amount, gain, who, miss, credit, cut } · shop:lost { why } · shop:day ·
//          shop:price { level } · shop:spoil { item, n, cost } · shop:give { item, n } · shop:steal { item, n } ·
//          shop:tabPay { tenant, amount } · shop:tabLost { tenant, amount }
(function () {
  const U = DTC.util;
  const D = () => DTC.data.shop;
  const S = () => DTC.state.shop;
  const dayNo = () => DTC.state.time.m * 30 + DTC.state.time.day;
  const book = () => ({ n: 0, rev: 0, gain: 0, buy: 0, lost: 0, spoil: 0, stolen: 0 });

  DTC.module('Shop', {
    blank() { return { open: false, stock: {}, lots: {}, order: null, price: 'thuong', tab: {}, fans: {}, today: book(), month: book(), last: null, total: book() }; },
    newGame(s) { s.shop = this.blank(); },
    // Bản lưu từ bước A thiếu chỗ nào thì bù (món có hạn: coi hàng đang có là mới nhập hôm nay)
    afterLoad(s) {
      const sh = s.shop, b = this.blank();
      for (const k of Object.keys(b)) if (sh[k] === undefined) sh[k] = b[k];
      for (const k of ['today', 'month', 'total']) sh[k] = Object.assign(book(), sh[k]);
      for (const x of D().items) if (x.life && !sh.lots[x.id] && (sh.stock[x.id] || 0) > 0) sh.lots[x.id] = [{ n: sh.stock[x.id], d: dayNo() }];
    },

    init() {
      DTC.on('day:start', () => {
        const sh = S();
        if (!sh || !sh.open) return;
        this.spoil();
        const y = sh.today;
        sh.today = book();
        DTC.emit('shop:day', { day: y });
      });
      DTC.on('month:start', () => {
        const sh = S();
        if (!sh) return;
        sh.last = sh.month;
        sh.month = book();
        sh.fans = {};                                     // Happiness đã tính xong cuối tháng trước
      });
      // Cuối tháng gõ cửa (cả lúc đòi bằng được): trả đủ tiền phòng thì trả luôn sổ tạp hoá
      DTC.on('rent:knock', ({ room, result }) => this.payTab(room, result));
      DTC.on('tenant:out', ({ tenant }) => {
        const sh = S(), a = sh && sh.tab[tenant.id];
        if (!a) return;
        delete sh.tab[tenant.id];
        DTC.emit('shop:tabLost', { tenant, amount: a });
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
      r *= this.level.cust;
      if (this.kioskRival) r *= C.kioskMul;
      return r;
    },

    // ----- Mức giá -----
    get level() { return D().prices[S().price] || D().prices.thuong; },
    setPrice(k) { if (!D().prices[k] || S().price === k) return; S().price = k; DTC.emit('shop:price', { level: k }); },
    priceOf(id) { return Math.round(this.item(id).sell * this.level.mul / 500) * 500; },

    // ----- Kho: thêm / lấy (món có hạn giữ theo lô, lấy lô cũ trước) -----
    add(id, n) {
      const sh = S(), x = this.item(id), k = Math.min(n, x.cap - this.stock(id));
      if (k <= 0) return 0;
      sh.stock[id] = this.stock(id) + k;
      if (x.life) (sh.lots[id] = sh.lots[id] || []).push({ n: k, d: dayNo() });
      return k;
    },
    take(id, n) {
      const sh = S(), k = Math.min(n, this.stock(id));
      sh.stock[id] = this.stock(id) - k;
      const lots = sh.lots[id];
      if (lots) { let left = k; while (left > 0 && lots.length) { const l = lots[0], t = Math.min(left, l.n); l.n -= t; left -= t; if (!l.n) lots.shift(); } }
      return k;
    },
    // Món có hạn: còn mấy ngày thì hư (lô cũ nhất), bao nhiêu cái hư trong ngày mai
    daysLeft(id) { const x = this.item(id), l = (S().lots[id] || [])[0]; return x.life && l ? x.life - (dayNo() - l.d) : null; },
    expiring(id) { const x = this.item(id); return x.life ? (S().lots[id] || []).filter(l => x.life - (dayNo() - l.d) <= 1).reduce((a, l) => a + l.n, 0) : 0; },
    spoil() {
      const sh = S();
      for (const x of D().items) {
        if (!x.life || !sh.lots[x.id]) continue;
        let n = 0;
        sh.lots[x.id] = sh.lots[x.id].filter(l => { if (dayNo() - l.d >= x.life) { n += l.n; return false; } return true; });
        if (!n) continue;
        sh.stock[x.id] = Math.max(0, this.stock(x.id) - n);
        const cost = n * x.buy;
        sh.month.spoil += cost; sh.total.spoil += cost;
        DTC.emit('shop:spoil', { item: x, n, cost });
      }
    },
    // Biếu người thuê hàng sắp hư: cả dãy vui một chút, khỏi phải bỏ
    give(id) {
      const sh = S(), x = this.item(id), n = this.expiring(id);
      if (!n) return 0;
      sh.lots[id] = (sh.lots[id] || []).filter(l => x.life - (dayNo() - l.d) > 1);
      sh.stock[id] = Math.max(0, this.stock(id) - n);
      for (const t of DTC.Tenants.list()) t.happy = U.clamp(t.happy + 1, 0, 100);
      sh.month.spoil += n * x.buy; sh.total.spoil += n * x.buy;
      DTC.emit('shop:give', { item: x, n });
      return n;
    },

    // ----- Mở tiệm -----
    open() {
      const sh = S();
      if (sh.open || DTC.state.money < D().openCost) return false;
      DTC.Economy.add(-D().openCost, 'Mở tiệm tạp hoá', 'tiem');
      sh.open = true;
      for (const [id, n] of Object.entries(D().gift)) this.add(id, n);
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
      for (const [id, n] of Object.entries(o.items)) this.add(id, n);
      DTC.emit('shop:deliver', { items: o.items });
    },

    // ----- Bán -----
    // Giá giỏ hàng (chỉ tính món còn hàng) để hỏi trước khi quyết (ghi sổ, mặc cả)
    quote(basket) {
      let amount = 0;
      for (const b of basket) amount += Math.min(b.n, this.stock(b.id)) * this.priceOf(b.id);
      return amount;
    },
    // basket [{ id, n }], o: { who (id người thuê), cut (bớt, 0–1), credit (ghi sổ) } → { amount, gain, sold, miss }
    sell(basket, o = {}) {
      const sh = S(), sold = [], miss = [], who = o.who || null;
      let amount = 0, cost = 0;
      for (const b of basket) {
        const x = this.item(b.id), n = this.take(b.id, b.n);
        if (n < b.n) miss.push(x);
        if (n <= 0) continue;
        sold.push({ id: b.id, n });
        amount += n * this.priceOf(b.id); cost += n * x.buy;
      }
      if (o.cut) amount = Math.round(amount * (1 - o.cut) / 1000) * 1000;
      const gain = amount - cost;
      if (who) { const f = sh.fans[who] = sh.fans[who] || { buy: 0, miss: 0 }; if (amount) f.buy++; if (miss.length) f.miss++; }
      if (!amount) { this.lost('het'); return { amount, gain, sold, miss }; }
      if (o.credit && who) sh.tab[who] = (sh.tab[who] || 0) + amount;
      else DTC.Economy.add(amount, 'Bán tạp hoá', 'tiem', true);
      for (const k of [sh.today, sh.month, sh.total]) { k.n++; k.rev += amount; k.gain += gain; }
      DTC.emit('shop:sale', { amount, gain, who, miss, credit: !!o.credit, cut: o.cut || 0 });
      return { amount, gain, sold, miss };
    },
    lost(why) {
      const sh = S();
      sh.today.lost++; sh.month.lost++; sh.total.lost++;
      DTC.emit('shop:lost', { why });
    },
    // Trộm vặt: lấy vài món nhỏ còn hàng
    steal(max) {
      const L = D().items.filter(x => this.stock(x.id) > 0 && x.id !== 'trung');
      if (!L.length) return null;
      const x = L[Math.floor(Math.random() * L.length)], n = this.take(x.id, 1 + Math.floor(Math.random() * max));
      const sh = S();
      sh.today.stolen += n * x.buy; sh.month.stolen += n * x.buy; sh.total.stolen += n * x.buy;
      DTC.emit('shop:steal', { item: x, n });
      return { item: x, n };
    },

    // ----- Ghi sổ -----
    tabOf(id) { return (S() && S().tab[id]) || 0; },
    get tabTotal() { return Object.values(S().tab).reduce((a, v) => a + v, 0); },
    // Người thuê này có hỏi ghi sổ không (lúc ghé mua)
    wantsCredit(t) {
      const C = D().credit;
      if (this.tabOf(t.id) >= C.max) return false;
      const p = t.id === 'tuan' ? C.tuan : t.owedAmount > 0 ? C.owed : C.chance;
      return Math.random() < p;
    },
    payTab(roomId, r) {
      const t = DTC.Tenants.inRoom(roomId), sh = S();
      if (!t || !sh || !sh.tab[t.id] || r.shopTab) return;
      if (r.status !== 'tra' && r.status !== 'doi') return;
      const a = sh.tab[t.id];
      delete sh.tab[t.id];
      r.shopTab = a;
      DTC.Economy.add(a, 'Trả sổ tạp hoá ' + t.call, 'tiem');
      DTC.emit('shop:tabPay', { tenant: t, amount: a });
    },

    // ----- Người thuê vui / buồn cuối tháng vì tiệm (Happiness.parts) -----
    parts(t) {
      const sh = S(), out = [];
      if (!sh || !sh.open) return out;
      const f = sh.fans[t.id], F = D().fans;
      if (!f) return out;
      if (f.buy >= F.buys) out.push({ v: 1, why: 'tiệm dưới nhà tiện' });
      if (f.buy && sh.price === 're') out.push({ v: 1, why: 'tạp hoá bán rẻ' });
      if (f.buy >= 2 && sh.price === 'mac') out.push({ v: -1, why: 'tạp hoá bán mắc' });
      if (f.miss >= F.miss) out.push({ v: -1, why: 'tiệm hay hết hàng' });
      return out;
    },
  });
})();
