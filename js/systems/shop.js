// Tiệm tạp hoá của chủ trọ (nhà sát cổng): mở tiệm, nhập hàng, bán, sổ ngày / tháng. Số liệu: data/shop.js.
//   - Chưa mở: bấm tiệm → bảng (js/ui/shop-panel.js) → Mở tiệm (tốn openCost, cô Tư để lại ít hàng).
//   - Nhập hàng: chọn món, số lượng, trả tiền liền; sáng mai 6 giờ xe giao (đặt thêm thì gộp vào chuyến đang chờ).
//     Có xe chở hàng (Nhà mình, data/garage.js) thì giá nhập rẻ hơn (buyOf); xe máy chở được thì "Chạy đi lấy liền" (rushOrder):
//     món đang bán về sau 2 giờ, tốn 20k xăng (state.shop.rush = { items, at: giờ tuyệt đối trong tháng }).
//   - Bán: khách tới quầy (js/gfx/shop-scene.js), chủ trọ bấm tính tiền → sell(basket): bán được món nào còn hàng,
//     tiền vào liền (sổ nhóm 'tiem', gộp từng ngày). Khách bỏ đi (chờ lâu, hết hàng, đông quá) → lost().
//   Bước B:
//   - Mức giá cả tiệm (rẻ / giá chợ / mắc): giá bán, số khách, khách mặc cả, người thuê vui hay than.
//   - Món có hạn (trứng): nhập theo lô, bán lô cũ trước; quá hạn thì hư, bỏ đi. Sắp hư thì biếu người thuê được.
//   - Ghi sổ: người thuê mua chịu (tab), gõ cửa thu tiền phòng cuối tháng mà trả đủ thì trả luôn sổ; dọn đi thì mất.
//   - Trộm vặt: đông khách chờ lâu (shop-scene) → steal().
//   - Người thuê hay mua ở tiệm thì vui, hay hỏi hụt thì buồn (parts, Happiness gọi).
//   Bước C:
//   - Cấp tiệm 1–5 (upgrade): cần đã bán cho đủ khách + tiền; kệ chứa nhiều hơn, đông khách hơn, mở món mới, tủ mát (món lạnh bán chạy).
//   - Người trông tiệm (hire / fire): tự tính tiền (shop-scene), tự quyết ghi sổ / mặc cả theo dặn, từ cấp có auto thì tự nhập hàng
//     lúc tối (món dưới restockAt). Lương theo ngày làm, trả cuối tháng (sổ nhóm 'tiem').
//   Bước D:
//   - Hàng theo mùa (data/shop.js seasons): món có season chỉ bán trong mùa; vài ngày cuối tháng trước được đặt trước.
//     Trong mùa: thêm khách (kệ còn hàng mùa), món thường có boost bán chạy hơn. Qua ngày lễ (until) thì hàng mùa ế.
//     Hết mùa còn dư thì xả cho mối (clearOff): thu lại một phần giá nhập, phần lỗ ghi vào sổ (clear).
//     Sắp vào mùa / vào mùa / qua ngày lễ: shop:season { id, s, kind: 'pre' | 'start' | 'late' } (bảng tiệm cho cô Tư mách).
// state.shop = { open, lvl (cấp), staff: { người (js/systems/hire.js: name, call, self, look, tier, mood, wage, known…), days, since, credit, haggle, restock, autoDay } | null, paidM, stock: { món: số }, lots: { món có hạn: [{ n, d (ngày nhập) }] }, order, price, tab: { người: tiền },
//               fans: { người: { buy, miss } } (tháng này), today / month / total: sổ, last: tháng trước }
// Sự kiện: shop:open · shop:order · shop:deliver · shop:sale { amount, gain, who, miss, credit, cut } · shop:lost { why } · shop:day ·
//          shop:price { level } · shop:spoil { item, n, cost } · shop:give { item, n } · shop:steal { item, n } ·
//          shop:tabPay { tenant, amount } · shop:tabLost { tenant, amount } ·
//          shop:upgrade { lvl } · shop:hire · shop:fire { paid } · shop:wage { amount, days } · shop:autoOrder { items, cost } · shop:autoFail { items (món thiếu tiền nhập), cost } ·
//          shop:season { id, s, kind } · shop:clear { list: [{ item, n }], back (tiền thu lại), loss }
(function () {
  const U = DTC.util;
  const D = () => DTC.data.shop;
  const S = () => DTC.state.shop;
  const dayNo = () => DTC.state.time.m * 30 + DTC.state.time.day;
  const book = () => ({ n: 0, rev: 0, gain: 0, buy: 0, lost: 0, spoil: 0, stolen: 0, wage: 0, clear: 0, sea: 0 });
  const days = () => DTC.CONFIG.time.daysPerMonth;
  const nextMonth = m => m % 12 + 1;

  DTC.module('Shop', {
    blank() { return { open: false, lvl: 1, staff: null, paidM: -1, stock: {}, lots: {}, order: null, price: 'thuong', tab: {}, fans: {}, today: book(), month: book(), last: null, total: book() }; },
    newGame(s) { s.shop = this.blank(); },
    // Bản lưu từ bước A thiếu chỗ nào thì bù (món có hạn: coi hàng đang có là mới nhập hôm nay)
    afterLoad(s) {
      const sh = s.shop, b = this.blank();
      for (const k of Object.keys(b)) if (sh[k] === undefined) sh[k] = b[k];
      for (const k of ['today', 'month', 'total']) sh[k] = Object.assign(book(), sh[k]);
      for (const x of D().items) if (x.life && !sh.lots[x.id] && (sh.stock[x.id] || 0) > 0) sh.lots[x.id] = [{ n: sh.stock[x.id], d: dayNo() }];
      // Ván trước khi có tìm người: bé Ngân đang trông thì thành người quen bậc Lành nghề, lương giữ như cũ
      if (sh.staff && !sh.staff.name) sh.staff = Object.assign(DTC.Hire.knownPerson('tiem'), { since: s.time.m }, sh.staff);
    },

    init() {
      DTC.on('day:start', () => {
        const sh = S();
        if (!sh || !sh.open) return;
        if (sh.staff) sh.staff.days++;                    // người trông làm thêm một ngày (ngày thuê tính luôn)
        this.spoil();
        this.seasonNews();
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
        this.clearOff();                                  // hết mùa: xả hàng mùa còn dư
      });
      DTC.on('month:end', () => this.payWage());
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
      if (sh && sh.rush && (this.rushHour >= sh.rush.at || this.rushHour < sh.rush.at - 30)) {   // sang tháng (ngày về 1) cũng giao luôn
        const r = sh.rush; sh.rush = null;
        for (const [id, n] of Object.entries(r.items)) this.add(id, n);
        DTC.emit('shop:deliver', { items: r.items, rush: true });
      }
      if (sh && sh.staff && sh.staff.restock && this.tier.auto && sh.staff.autoDay !== dayNo() && DTC.Clock.hour >= D().staff.restockHour) {
        sh.staff.autoDay = dayNo();
        this.autoOrder();
      }
    },

    get opened() { return !!(DTC.state && S() && S().open); },
    // Đang giờ mở cửa (đã mở tiệm)
    get selling() { const h = DTC.Clock.hour; return this.opened && h >= D().open[0] && h < D().open[1] && !(this.away && !this.staff); },
    // Chương 4: mình đứng dãy khác hẻm 47 (không phải Trọ Xanh cùng hẻm): có người trông thì vẫn bán (80%), không thì đóng cửa
    get away() { return !!(DTC.Props && DTC.Props.ready && !DTC.Props.inAlley); },
    item(id) { return D().items.find(x => x.id === id); },
    stock(id) { return S().stock[id] || 0; },
    pending(id) { const o = S().order, r = S().rush; return ((o && o.items[id]) || 0) + ((r && r.items[id]) || 0); },
    // Phần kệ còn hàng (0–1): số món thường còn hàng / tổng số món thường (hàng mùa có khách riêng: seasonCust)
    get fill() { const L = this.items.filter(x => !x.season && !x.home); return L.filter(x => this.stock(x.id) > 0).length / L.length; },
    get empties() { return this.items.filter(x => !x.home && this.stock(x.id) <= 0 && !(x.season && this.seasonLate(x.season))); },
    // ----- Cấp tiệm -----
    get tier() { return D().tiers[(S() && S().lvl || 1) - 1]; },
    get next() { return D().tiers[S().lvl] || null; },               // cấp kế (null = đã nâng hết)
    get items() { const l = S() ? S().lvl : 1; return D().items.filter(x => (x.tier || 1) <= l && (!x.season || this.seasonOn(x.season)) && (!x.home || this.stock(x.id) > 0)); },   // món đang bán (hàng nhà trồng: khi còn)
    get homeItems() { return D().items.filter(x => x.home); },
    // Món nhập được: đang bán + hàng mùa sắp tới (đặt trước). Ngày cuối mùa thì thôi (sáng mai giao là hết mùa).
    get orderable() {
      const l = S() ? S().lvl : 1;
      return D().items.filter(x => !x.home && (x.tier || 1) <= l && (!x.season || (this.seasonOn(x.season) && !this.seasonEnds(x.season)) || this.seasonPre(x.season)));
    },
    has(id) { return (this.item(id).tier || 1) <= S().lvl; },
    // ----- Mùa (Bước D) -----
    season(id) { return D().seasons[id]; },
    seasonOn(id, month = DTC.Clock.month) { return this.season(id).months.includes(month); },
    // Ngày cuối mùa (mai đã hết mùa)
    seasonEnds(id) { return this.seasonOn(id) && !this.seasonOn(id, nextMonth(DTC.Clock.month)) && DTC.state.time.day >= days(); },
    // Còn chừng within ngày nữa là hết mùa (tháng cuối của mùa)
    seasonEnding(id, within) { return this.seasonOn(id) && !this.seasonOn(id, nextMonth(DTC.Clock.month)) && DTC.state.time.day > days() - within; },
    // Sắp vào mùa: mấy ngày cuối tháng trước, đặt hàng trước được
    seasonPre(id) { return !this.seasonOn(id) && this.seasonOn(id, nextMonth(DTC.Clock.month)) && DTC.state.time.day > days() - D().seasonRule.pre; },
    // Qua ngày lễ (tháng cuối của mùa, sau until): hàng mùa ế
    seasonLate(id) { const z = this.season(id); return !!z.until && this.seasonOn(id) && !this.seasonOn(id, nextMonth(DTC.Clock.month)) && DTC.state.time.day > z.until; },
    // Các mùa đang có
    get seasonsOn() { return Object.keys(D().seasons).filter(id => this.seasonOn(id)); },
    // Hàng mùa của một mùa (theo cấp tiệm)
    seasonItems(id) { const l = S() ? S().lvl : 1; return D().items.filter(x => x.season === id && (x.tier || 1) <= l); },
    seasonNews() {
      const d = DTC.state.time.day, m = DTC.Clock.month, R = D().seasonRule;
      for (const [id, z] of Object.entries(D().seasons)) {
        let kind = null;
        if (d === days() - R.pre + 1 && this.seasonPre(id)) kind = 'pre';
        else if (d === 1 && this.seasonOn(id) && !this.seasonOn(id, (m + 10) % 12 + 1)) kind = 'start';       // tháng đầu mùa (tháng trước chưa phải mùa)
        else if (z.until && d === z.until + 1 && this.seasonLate(id)) kind = 'late';
        if (kind) DTC.emit('shop:season', { id, s: z, kind });
      }
    },
    // Hết mùa: hàng mùa còn trên kệ (và chưa phải mùa kế) thì xả cho mối, thu lại một phần tiền nhập
    clearOff() {
      const sh = S();
      if (!sh || !sh.open) return;
      const list = [];
      let back = 0, loss = 0;
      for (const x of D().items) {
        if (!x.season || this.seasonOn(x.season) || this.seasonPre(x.season)) continue;
        const n = this.take(x.id, this.stock(x.id));
        if (!n) continue;
        const b = Math.round(n * x.buy * D().seasonRule.clear / 1000) * 1000;
        list.push({ item: x, n }); back += b; loss += n * x.buy - b;
      }
      if (!list.length) return;
      if (back) DTC.Economy.add(back, 'Xả hàng hết mùa cho mối', 'tiem');
      sh.month.clear += loss; sh.total.clear += loss;
      DTC.emit('shop:clear', { list, back, loss });
    },
    capOf(id) { const x = this.item(id); return x.season || x.home ? x.cap : Math.round(x.cap * this.tier.cap / x.pack) * x.pack; },   // hàng mùa, hàng nhà trồng: chỗ bày cố định
    get queue() { return this.tier.queue || D().queue; },
    get patience() { const st = this.staff, H = DTC.data.hire.shop; return D().patience * (this.tier.patience || 1) * (st && st.tier >= H.patienceFrom ? H.patience : 1); },   // người trông bậc Giỏi trở lên nói chuyện có duyên: khách chịu chờ
    // Độ hay mua của món (tủ mát: món lạnh bán chạy)
    pop(x) {
      let p = x.pop * (x.cold && this.tier.cold ? this.tier.cold : 1);
      for (const id of this.seasonsOn) { const b = this.season(id).boost; if (b && b[x.id]) p *= b[x.id]; }   // trong mùa: món thường bán chạy hơn
      if (DTC.Oc) p *= DTC.Oc.shopBoost(x.id);                                                              // quán ốc đang mở: nước bán chạy hơn
      if (x.season && this.seasonLate(x.season)) p *= D().seasonRule.late;                                    // qua ngày lễ: ế
      return p;
    },
    // Thêm khách mỗi ngày nhờ hàng mùa (kệ còn hàng mùa)
    get seasonCust() {
      let r = 0;
      for (const id of this.seasonsOn) {
        const z = this.season(id);
        if (z.cust && this.seasonItems(id).some(x => this.stock(x.id) > 0)) r += z.cust * (this.seasonLate(id) ? D().seasonRule.late : 1);
      }
      return r;
    },
    // Nâng cấp được chưa: '' = được, không thì lý do
    upgradeBlock() {
      const n = this.next, sh = S();
      if (!n) return 'max';
      if (sh.total.n < n.need) return 'need';
      if (DTC.state.money < n.cost) return 'money';
      return '';
    },
    upgrade() {
      if (this.upgradeBlock()) return false;
      const sh = S(), n = this.next;
      DTC.Economy.add(-n.cost, 'Nâng cấp tiệm tạp hoá: ' + n.name.toLowerCase(), 'nangcap');
      sh.lvl++;
      DTC.emit('shop:upgrade', { lvl: sh.lvl, tier: n });
      return true;
    },

    // ----- Người trông tiệm -----
    get staff() { return (S() && S().staff) || null; },
    get staffCall() { const st = this.staff; return st ? st.call : D().staff.call; },
    // Hiệu quả người trông = tính cách × bậc tay nghề: tính tiền nhanh hơn, ít bị trộm hơn
    get staffEff() { const st = this.staff; return st ? DTC.Hire.mood(st.mood).mul * DTC.Hire.eff(st.tier) : 1; },
    get canHire() { return this.opened && S().lvl >= D().staff.from; },
    // Nhận người trông (person từ js/systems/hire.js; không đưa thì bé Ngân, dùng cho thử nhanh / bot)
    hire(person) {
      const sh = S();
      if (!this.canHire || sh.staff) return false;
      sh.staff = Object.assign({}, person || DTC.Hire.knownPerson('tiem'), { days: 1, since: DTC.state.time.m, credit: true, haggle: false, restock: true, autoDay: -1 });
      DTC.emit('shop:hire', { call: sh.staff.call });
      return true;
    },
    // Lương theo ngày làm (30 ngày = lương tháng)
    wageFor(days) { const st = this.staff; return Math.round((st && st.wage || D().staff.wage) * days / DTC.CONFIG.time.daysPerMonth / 10000) * 10000; },
    fire() {
      const sh = S();
      if (!sh.staff) return false;
      const paid = this.wageFor(sh.staff.days);
      if (paid) this.payOut(paid, sh.staff.days);
      const call = sh.staff.call;
      sh.staff = null;
      DTC.emit('shop:fire', { paid, call });
      return true;
    },
    setStaff(k, v) { const st = this.staff; if (st && k in st) { st[k] = v; DTC.emit('shop:staff', { k, v }); } },
    payOut(amount, days) {
      const sh = S();
      DTC.Economy.add(-amount, 'Lương ' + this.staffCall + ' trông tiệm (' + days + ' ngày)', 'tiem');
      sh.month.wage += amount; sh.total.wage += amount;
      DTC.emit('shop:wage', { amount, days, call: this.staffCall });
    },
    payWage() {
      const sh = S(), m = DTC.state.time.m;
      if (!sh || !sh.staff || sh.paidM === m) return;
      sh.paidM = m;
      const a = this.wageFor(sh.staff.days);
      if (a) this.payOut(a, sh.staff.days);
      sh.staff.days = 0;
      // Người trông báo nghỉ (không chịu lương, buồn vì bị bớt lương…): cuối tháng nghỉ
      if (sh.staff.quitAt != null && sh.staff.quitAt <= m) {
        const call = sh.staff.call;
        sh.staff = null;
        DTC.emit('shop:fire', { paid: 0, call, quit: true });
        DTC.emit('staff:quit', { id: 'tiem', call, why: 'nghi' });
      }
    },
    // Người trông tự nhập hàng: món nào dưới restockAt kệ (tính cả hàng đang chờ giao) thì đặt cho đầy.
    // Không đủ tiền (chừa lại staff.keep) thì nhập món bán chạy trước, tới đâu hay tới đó.
    autoOrder() {
      const want = {}, short = [];
      let left = DTC.state.money - D().staff.keep;                // chừa lại ít tiền trong túi
      for (const x of this.items.slice().sort((a, b) => this.pop(b) - this.pop(a))) {
        if (x.home) continue;
        if (x.season && (this.seasonLate(x.season) || this.seasonEnding(x.season, 4) || !this.orderable.includes(x))) continue;   // qua ngày lễ / mấy ngày cuối mùa: thôi nhập (nhập về bán không kịp, sang tháng xả lỗ)
        const c = this.capOf(x.id);
        if (this.stock(x.id) + this.pending(x.id) >= c * D().staff.restockAt) continue;
        const r = this.room(x.id), n = x.life || x.season ? Math.min(r, Math.ceil(c * 0.5 / x.pack) * x.pack) : Math.floor(r / x.pack) * x.pack || r;   // món có hạn: nhập nửa kệ thôi cho khỏi hư
        if (n <= 0) continue;
        const b = this.buyOf(x, true), k = Math.min(n, Math.floor(left / b / x.pack) * x.pack);
        if (k < n) short.push(x);
        if (k > 0) { want[x.id] = k; left -= k * b; }
      }
      const cost = this.cost(want, true);
      if (short.length) DTC.emit('shop:autoFail', { items: short, cost });
      if (cost && this.order(want, true)) {
        const now = this.staff && this.staff.trait === 'xe-may';            // người trông có xe máy: chạy đi lấy về liền trong đêm
        if (now) this.deliver();
        DTC.emit('shop:autoOrder', { items: want, cost, now });
        return true;
      }
      return false;
    },
    // Ki-ốt P1 đang mở tạp hoá: giành khách
    get kioskRival() { const k = DTC.Kiosk && DTC.Kiosk.shop; return !!(k && k.type === 'tap-hoa' && DTC.Kiosk.stage === 'shop'); },
    // Khách mỗi ngày (ước chừng)
    get rate() {
      const C = D().customers, f = this.fill;
      const home = DTC.Props && DTC.Props.ready ? DTC.Props.of(DTC.Props.home) : DTC.state;   // người thuê hẻm 47 (đứng dãy khác vẫn tính đúng)
      let r = C.base + C.perTenant * Object.keys(home.tenants || {}).length;
      r *= C.emptyMul + (1 - C.emptyMul) * f;
      r *= this.level.cust * this.tier.cust;
      r += this.seasonCust * this.level.cust;                 // khách tới mua hàng mùa (không nhân theo cấp tiệm)
      if (this.kioskRival) r *= C.kioskMul;
      r *= DTC.Home.shopMul;                                  // Nhà mình: ngày vía Thần Tài
      r *= DTC.BigEvents.shopMul;                             // Chương 3: metro thi công, hẻm vắng
      if (this.away) r *= C.awayMul || 0.8;                   // Chương 4: chủ vắng, bé Ngân trông một mình
      if (DTC.BigEvents.lunchTime) {                          // công nhân metro ghé mua trưa: thêm lunch.n khách trong mấy giờ trưa
        const L = DTC.data.events.metro.lunch, O = D().open;
        r += L.n * (O[1] - O[0]) / (L.to - L.from);
      }
      return r;
    },

    // ----- Mức giá -----
    get level() { return D().prices[S().price] || D().prices.thuong; },
    setPrice(k) { if (!D().prices[k] || S().price === k) return; S().price = k; DTC.emit('shop:price', { level: k }); },
    priceOf(id) { return Math.round(this.item(id).sell * this.level.mul / 500) * 500; },

    // ----- Kho: thêm / lấy (món có hạn giữ theo lô, lấy lô cũ trước) -----
    add(id, n) {
      const sh = S(), x = this.item(id), k = Math.min(n, this.capOf(id) - this.stock(id));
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
      const joy = !(sh.giveDay > dayNo() - 3);       // biếu liên tục thì chỉ vui một lần mỗi 3 ngày
      if (joy) { sh.giveDay = dayNo(); for (const t of DTC.Tenants.list()) t.happy = U.clamp(t.happy + 1, 0, 100); }
      sh.month.spoil += n * x.buy; sh.total.spoil += n * x.buy;
      DTC.emit('shop:give', { item: x, n, joy });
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
    room(id) { return Math.max(0, this.capOf(id) - this.stock(id) - this.pending(id)); },   // kệ còn chỗ (trừ hàng đang chờ giao)
    // Giá nhập một món (có xe chở hàng thì rẻ hơn; auto: bé Ngân tự nhập, chỉ xe tải mới giảm)
    buyOf(x, auto) { return Math.round(x.buy * (1 - DTC.Garage.discount(auto)) / 100) * 100; },
    cost(items, auto) { return Object.entries(items).reduce((a, [id, n]) => a + n * this.buyOf(this.item(id), auto), 0); },
    order(items, auto) {
      const sh = S();
      const clean = {};
      for (const [id, n] of Object.entries(items)) { const k = this.orderable.includes(this.item(id)) ? Math.min(n, this.room(id)) : 0; if (k > 0) clean[id] = k; }
      const cost = this.cost(clean, auto);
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
      for (const x of this.orderable) {
        if (x.season && this.seasonLate(x.season)) continue;                 // qua ngày lễ: khỏi nhập thêm
        const r = this.room(x.id), n = Math.floor(r / x.pack) * x.pack || r; if (n > 0) out[x.id] = n;
      }
      return out;
    },
    // "Chạy đi lấy liền" (xe máy chở hàng được, Bước 2 Nhà mình): món đang bán, về sau vài giờ, tốn tiền xăng
    get rushHour() { return DTC.state.time.day * 24 + DTC.Clock.hour; },
    rushCheck(items) {
      const R = DTC.data.garage.rush, h = DTC.Clock.hour;
      if (!DTC.Garage.canRush) return { ok: false, why: 'Xe số chở hàng không nổi' };
      if (S().rush) return { ok: false, why: 'Đang chạy đi lấy hàng rồi' };
      if (h < R.from || h >= R.to) return { ok: false, why: 'Chợ đóng rồi (' + R.from + '–' + R.to + ' giờ)' };
      const clean = this.rushItems(items), cost = this.cost(clean);
      if (!cost) return { ok: false, why: 'Chưa chọn món đang bán' };
      if (DTC.state.money < cost + R.fuel) return { ok: false, why: 'Không đủ tiền', poor: true };
      return { ok: true, items: clean, cost };
    },
    rushItems(items) {
      const out = {};
      for (const [id, n] of Object.entries(items)) { const x = this.item(id), k = this.items.includes(x) ? Math.min(n, this.room(id)) : 0; if (k > 0) out[id] = k; }
      return out;
    },
    rushOrder(items) {
      const c = this.rushCheck(items);
      if (!c.ok) return c;
      const sh = S(), R = DTC.data.garage.rush;
      DTC.Economy.add(-c.cost, 'Nhập hàng tạp hoá (chạy đi lấy)', 'tiem');
      DTC.Economy.add(-R.fuel, 'Xăng chạy đi lấy hàng', 'tiem');
      sh.rush = { items: c.items, at: this.rushHour + R.hours };
      sh.today.buy += c.cost; sh.month.buy += c.cost; sh.total.buy += c.cost;
      DTC.emit('shop:order', { items: c.items, cost: c.cost, rush: true });
      return { ok: true, cost: c.cost };
    },
    deliver() {
      const sh = S(), o = sh.order;
      sh.order = null;
      for (const [id, n] of Object.entries(o.items)) this.add(id, n);
      DTC.emit('shop:deliver', { items: o.items });
      this.clearOff();                                     // lỡ giao hàng mùa đã qua (bản lưu cũ): xả luôn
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
      let amount = 0, cost = 0, sea = 0;
      for (const b of basket) {
        const x = this.item(b.id), n = this.take(b.id, b.n);
        if (n < b.n) miss.push(x);
        if (n <= 0) continue;
        sold.push({ id: b.id, n });
        amount += n * this.priceOf(b.id); cost += n * this.buyOf(x);
        if (x.season) sea += n;
      }
      if (o.cut) amount = Math.round(amount * (1 - o.cut) / 1000) * 1000;
      const gain = amount - cost;
      if (who) { const f = sh.fans[who] = sh.fans[who] || { buy: 0, miss: 0 }; if (amount) f.buy++; if (miss.length) f.miss++; }
      if (!amount) { this.lost('het'); return { amount, gain, sold, miss }; }
      if (o.credit && who) sh.tab[who] = (sh.tab[who] || 0) + amount;
      else DTC.Economy.add(amount, 'Bán tạp hoá', 'tiem', true);
      for (const k of [sh.today, sh.month, sh.total]) { k.n++; k.rev += amount; k.gain += gain; k.sea += sea; }
      DTC.emit('shop:sale', { amount, gain, who, miss, credit: !!o.credit, cut: o.cut || 0, sea });
      return { amount, gain, sold, miss };
    },
    lost(why) {
      const sh = S();
      sh.today.lost++; sh.month.lost++; sh.total.lost++;
      DTC.emit('shop:lost', { why });
    },
    // Trộm vặt: lấy vài món nhỏ còn hàng
    steal(max) {
      if (DTC.Staff && DTC.Staff.nightWatch) return null;           // anh Khánh canh đêm (Chương 3)
      const L = this.items.filter(x => this.stock(x.id) > 0 && !x.life && x.buy < 15000);   // món nhỏ dễ bỏ túi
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
