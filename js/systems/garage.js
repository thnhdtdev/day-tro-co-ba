// Xe của chủ trọ (data/garage.js, KICH-BAN-NHA.md mục Xe). Xe chỉ hiện ở cảnh Nhà mình, không ra dãy trọ.
//   state.home.xe = { moto (chỉ số data.moto), oldKept / oldGone (xe số cũ giữ làm kỷ niệm / đã bán), cargo (0 chưa có),
//                     car (ô tô tốt nhất, 0 chưa có), cars (Bước 7C: mọi ô tô đang có, tăng dần, tối đa Home.carSlots),
//                     acc: { lock, helmet, mod }, plate: { name, text, sang } | null, platePending: { k, price } | null,
//                     ask (số tiền người thuê hỏi mượn), loanM (tháng hỏi mượn gần nhất), loans: [{ who, call, per, rest, left, bad, warned }] }
//   Đổi xe: trả giá mới, xe cũ bán lại 30% (xe số cũ thì hỏi: nha-xe-cu), dán / độ và biển số theo xe nên mất.
//   Mỗi tháng: xăng xe máy (nhóm 'nha.xe'), xăng xe chở hàng (nhóm 'tiem'). Sang: xe + xe chở hàng + phụ kiện + biển + xe cũ giữ lại.
//   Nối qua dãy trọ: Shop.cost giảm theo discount(auto) · "Chạy đi lấy liền" (canRush, Shop.rushOrder) · tăng giá phòng giận
//   thêm raisePenalty · khách văn phòng / nước ngoài mặc cả ít (haggleOf) · nha-muon-tien.
//   Tự hẹn: nha-xe-cu (đổi xe số cũ), nha-bien-so (mua xe mới), nha-xe-ngap (ngập, xe số cũ), nha-mat-guong, nha-muon-tien (xe xịn).
(function () {
  const U = DTC.util;
  const D = () => DTC.data.garage;
  const X = () => DTC.state.home.xe;
  const cap1 = t => t.charAt(0).toUpperCase() + t.slice(1);
  const soon = () => DTC.state.time.day + DTC.state.time.t + 0.05;

  DTC.module('Garage', {
    afterLoad(s) { this.fix(s.home); },
    newGame(s) { this.fix(s.home); },
    fix(h) {
      if (!h) return;
      if (!h.xe) h.xe = { moto: 0, oldKept: false, oldGone: false, cargo: 0, car: 0, acc: { lock: 0, helmet: 0, mod: 0 }, plate: null, platePending: null, ask: 0, loanM: -99, loans: [] };
      if (h.xe.car == null) h.xe.car = 0;                                    // ván cũ trước Bước 5C
      if (!Array.isArray(h.xe.cars)) h.xe.cars = h.xe.car ? [h.xe.car] : [];   // ván cũ trước Bước 7C
    },

    init() {
      DTC.on('month:start', () => this.month());
      DTC.on('month:end', () => this.monthEnd());
      DTC.on('event:flood', () => {
        if (!this.ready || X().moto !== 0 || !U.chance(D().flood.chance) || DTC.Situations.waiting('nha-xe-ngap')) return;
        DTC.Situations.schedule('nha-xe-ngap', null, null, soon() + 0.2);
      });
    },
    get ready() { return !!(DTC.state && DTC.state.home && DTC.state.home.xe); },

    // ----- Tra cứu -----
    get moto() { return D().moto[X().moto] || D().moto[0]; },
    get cargo() { return D().cargo[X().cargo] || D().cargo[0]; },
    // Mở theo chương: 3 = xong Chương 2 (chơi tiếp), như bảng nhà
    chOpen(ch) {
      const n = DTC.Chapters.n;
      if (!ch || ch <= 1) return true;
      if (ch === 2) return n >= 2;
      return n >= 3 || (n >= 2 && !!DTC.state.chapter.done[2]);
    },
    chWhy(ch) { return ch >= 3 ? 'Mở khi xong Chương 2' : 'Mở từ Chương ' + ch; },

    // ----- Xe máy -----
    // Giá phải trả thêm khi đổi sang xe i (trừ tiền bán lại xe đang chạy; xe số cũ thì hỏi riêng)
    refund(list, i) { const x = list[i]; return x && x.price ? Math.round(x.price * D().resell / 100000) * 100000 : 0; },
    motoCost(i) { return D().moto[i].price - this.refund(D().moto, X().moto); },
    motoCheck(i) {
      const m = D().moto[i];
      if (!m || i === X().moto) return { ok: false, why: 'Đang chạy' };
      if (!m.price) return { ok: false, why: 'Bán rồi' };
      if (!this.chOpen(m.ch)) return { ok: false, why: this.chWhy(m.ch), lock: true };
      const c = this.motoCost(i);
      if (DTC.state.money < c) return { ok: false, why: 'Còn thiếu ' + U.money(c - DTC.state.money), poor: true };
      return { ok: true };
    },
    buyMoto(i) {
      const c = this.motoCheck(i);
      if (!c.ok) return c;
      const x = X(), was = x.moto, m = D().moto[i], back = this.refund(D().moto, was);
      DTC.Economy.add(-m.price, 'Nhà mình: mua ' + m.name.toLowerCase(), 'nha.xe');
      if (back) DTC.Economy.add(back, 'Bán lại ' + D().moto[was].name.toLowerCase(), 'nha.xe');
      x.moto = i; x.acc.mod = 0; x.plate = null;
      if (was === 0 && !x.oldKept && !x.oldGone) DTC.Situations.schedule('nha-xe-cu', null, null, soon());
      // biển số đẹp: mỗi xe một lần
      if (U.chance(D().plate.chance) && !DTC.Situations.waiting('nha-bien-so')) {
        const k = U.int(0, D().plate.kinds.length - 1), P = D().plate.kinds[k];
        x.platePending = { k, price: Math.round(U.int(P.sell[0], P.sell[1]) / 500000) * 500000 };
        DTC.Situations.schedule('nha-bien-so', null, null, soon() + 0.3);
      }
      DTC.emit('xe:change', { kind: 'moto', lv: i, was });
      DTC.emit('xe:new', { moto: m });
      DTC.Home.checkRank();
      return { ok: true };
    },

    // ----- Xe chở hàng -----
    cargoCost(i) { return D().cargo[i].price - this.refund(D().cargo, X().cargo); },
    cargoCheck(i) {
      const c = D().cargo[i];
      if (!c || i === X().cargo) return { ok: false, why: 'Đang có' };
      if (i < X().cargo) return { ok: false, why: 'Đã có xe lớn hơn' };
      if (!DTC.Shop.opened) return { ok: false, why: 'Mở tiệm tạp hoá trước đã', lock: true };
      if (!this.chOpen(c.ch)) return { ok: false, why: this.chWhy(c.ch), lock: true };
      const cost = this.cargoCost(i);
      if (DTC.state.money < cost) return { ok: false, why: 'Còn thiếu ' + U.money(cost - DTC.state.money), poor: true };
      return { ok: true };
    },
    buyCargo(i) {
      const c = this.cargoCheck(i);
      if (!c.ok) return c;
      const x = X(), was = x.cargo, k = D().cargo[i], back = this.refund(D().cargo, was);
      DTC.Economy.add(-k.price, 'Nhà mình: mua ' + k.name.toLowerCase(), 'nha.xe');
      if (back) DTC.Economy.add(back, 'Bán lại ' + D().cargo[was].name.toLowerCase(), 'nha.xe');
      x.cargo = i;
      DTC.emit('xe:change', { kind: 'cargo', lv: i, was });
      DTC.Home.checkRank();
      return { ok: true };
    },
    // ----- Ô tô (Bước 5C; Bước 7C: nhiều xe theo chỗ đậu Home.carSlots) -----
    get car() { return D().car[X().car] || D().car[0]; },
    get hasCar() { return this.ready && X().car > 0; },
    get cars() { return this.ready ? X().cars.slice() : []; },
    owns(i) { return this.ready && X().cars.includes(i); },
    get carSlots() { return DTC.Home.carSlots; },
    // Hết chỗ đậu thì xe rẻ nhất đang có bị đổi đi (bán lại)
    carSwap(i) { const c = X().cars; return c.length >= this.carSlots ? c[0] : 0; },
    carCost(i) { return D().car[i].price - this.refund(D().car, this.carSwap(i)); },
    carCheck(i) {
      const c = D().car[i];
      if (!c || !i) return { ok: false, why: 'Không có' };
      if (this.owns(i)) return { ok: false, why: 'Đang có' };
      const sw = this.carSwap(i);
      if (sw && i < sw) return { ok: false, why: this.carSlots > 1 ? D().full : 'Đã có xe tốt hơn' };
      if (!this.chOpen(c.ch)) return { ok: false, why: this.chWhy(c.ch), lock: true };
      const cost = this.carCost(i);
      if (DTC.state.money < cost) return { ok: false, why: 'Còn thiếu ' + U.money(cost - DTC.state.money), poor: true };
      return { ok: true, swap: sw };
    },
    buyCar(i) {
      const c = this.carCheck(i);
      if (!c.ok) return c;
      const x = X(), was = c.swap, k = D().car[i], back = this.refund(D().car, was);
      DTC.Economy.add(-k.price, 'Nhà mình: mua ' + k.name.toLowerCase(), 'nha.xe');
      if (back) DTC.Economy.add(back, 'Bán lại ' + D().car[was].name.toLowerCase(), 'nha.xe');
      x.cars = x.cars.filter(n => n !== was).concat(i).sort((a, b) => a - b);
      x.car = x.cars[x.cars.length - 1];
      DTC.emit('xe:change', { kind: 'car', lv: i, was });
      DTC.emit('xe:car', { car: k, more: x.cars.length > 1 });
      DTC.Home.checkRank();
      return { ok: true, swap: was };
    },
    sellCar(i) {
      const x = X();
      if (i == null) i = x.car;
      if (!i || !x.cars.includes(i)) return false;
      DTC.Economy.add(this.refund(D().car, i), 'Bán lại ' + D().car[i].name.toLowerCase(), 'nha.xe');
      x.cars = x.cars.filter(n => n !== i);
      x.car = x.cars.length ? x.cars[x.cars.length - 1] : 0;
      DTC.emit('xe:change', { kind: 'car', lv: x.car, was: i });
      DTC.Home.checkRank();
      return true;
    },
    // Gửi bãi: chưa có gara và không có tài xế (Bước 7C: tài xế đậu xa, khỏi tốn tiền bãi)
    get parking() { return this.hasCar && !DTC.Home.garage && !(DTC.Helpers && DTC.Helpers.has('tai-xe')); },
    get carMonthly() { return this.hasCar ? X().cars.reduce((n, i) => n + D().car[i].month, 0) + (this.parking ? D().park : 0) : 0; },

    // Giá trị xe (tab Tài sản, Bước 8A): bán lại xe máy, xe chở hàng, mọi ô tô (resell) + biển số đẹp (giá bán thấp nhất)
    get value() {
      if (!this.ready) return 0;
      const x = X();
      let n = this.refund(D().moto, x.moto) + this.refund(D().cargo, x.cargo) + x.cars.reduce((a, i) => a + this.refund(D().car, i), 0);
      if (x.plate) { const k = D().plate.kinds.find(p => p.text === x.plate.text); n += k ? k.sell[0] : 0; }
      return n;
    },
    get valueNote() {
      if (!this.ready) return '';
      const x = X(), L = [];
      if (x.moto) L.push(this.moto.name.toLowerCase());
      if (x.cargo) L.push(this.cargo.name.toLowerCase());
      for (const i of x.cars) L.push(D().car[i].name.toLowerCase());
      return (L.length ? cap1(L.join(', ')) + ': ' : '') + 'bán lại ' + Math.round(D().resell * 100) + '% giá' + (x.plate ? ', kèm ' + x.plate.name.toLowerCase() : '');
    },
    // Người thuê đang mượn tiền (còn trả, không tính người khất hoài)
    get lent() { return this.ready ? X().loans.filter(l => l.left > 0 && !l.warned).reduce((a, l) => a + (l.rest != null ? l.rest : l.per * l.left), 0) : 0; },

    // Giảm giá nhập hàng (auto: bé Ngân tự nhập, chỉ xe tải mới giảm)
    discount(auto) { const c = this.ready ? this.cargo : null; return !c || (auto && !c.auto) ? 0 : c.disc || 0; },

    // ----- Phụ kiện -----
    accRefund(slot) { const A = D().acc[slot], cur = X().acc[slot] || 0; return cur > 0 ? Math.round((A.lv[cur].price || 0) * DTC.data.home.resell / 1000) * 1000 : 0; },
    accCost(slot, L) { return (D().acc[slot].lv[L].price || 0) - this.accRefund(slot); },
    accCheck(slot, L) {
      const A = D().acc[slot], cur = X().acc[slot] || 0;
      if (!A.lv[L] || L <= 0) return { ok: false, why: 'Không có' };
      if (L === cur) return { ok: false, why: 'Đang dùng' };
      if (L < cur) return { ok: false, why: 'Đã có đồ tốt hơn' };
      if (A.perBike && X().moto === 0 && L >= 2) return { ok: false, why: 'Xe số cũ độ không nổi', lock: true };
      const c = this.accCost(slot, L);
      if (DTC.state.money < c) return { ok: false, why: 'Còn thiếu ' + U.money(c - DTC.state.money), poor: true };
      return { ok: true };
    },
    accBuy(slot, L) {
      const c = this.accCheck(slot, L);
      if (!c.ok) return c;
      const A = D().acc[slot], cur = X().acc[slot] || 0, back = this.accRefund(slot);
      DTC.Economy.add(-(A.lv[L].price || 0), 'Nhà mình: ' + A.lv[L].name.toLowerCase(), 'nha.xe');
      if (back) DTC.Economy.add(back, 'Bán ve chai: ' + A.lv[cur].name.toLowerCase(), 'nha.xe');
      X().acc[slot] = L;
      let noise = false;
      if (slot === 'mod' && L >= 2 && A.noise) { DTC.Home.addXom(A.noise); noise = true; }
      DTC.emit('xe:change', { kind: slot, lv: L, noise });
      DTC.Home.checkRank();
      return { ok: true, noise };
    },

    // ----- Lối chơi -----
    get canRush() { return this.ready && !!this.moto.rush; },
    get fancy() { return this.ready && (!!this.moto.fancy || X().car > 0); },     // xe xịn: xe máy cao cấp hoặc có ô tô
    get raisePenalty() { return this.fancy ? D().fancy.raise : 0; },
    haggleOf(type) { return this.fancy && D().fancy.types.includes(type) ? D().fancy.haggle : 0.9; },
    get helmet() { return this.ready ? X().acc.helmet : 0; },

    // ----- Tiền, Sang -----
    get monthly() { return this.ready ? this.moto.month + this.cargo.month + this.carMonthly : 0; },
    get sang() {
      if (!this.ready) return 0;
      const x = X(), A = D().acc;
      let n = this.moto.sang + this.cargo.sang + x.cars.reduce((a, i) => a + D().car[i].sang, 0) + (x.oldKept ? D().old.keepSang : 0) + (x.plate ? x.plate.sang : 0);
      for (const k of Object.keys(A)) n += (x.acc[k] || 0) * A[k].sang;
      return n;
    },

    // ----- Mỗi tháng -----
    month() {
      if (!this.ready || !DTC.state.home.met) return;
      const x = X(), m = DTC.state.time.m, S = DTC.Situations, t0 = () => U.int(4, 24) + U.rand(0.2, 0.6);
      // bẻ gương: xe tay ga trở lên, khoá dưới cấp 2
      if (this.moto.rush && x.acc.lock < 2 && U.chance(D().mirror.chance) && !S.waiting('nha-mat-guong')) S.schedule('nha-mat-guong', null, null, t0());
      // xe xịn: người thuê hỏi mượn tiền
      const F = D().fancy, list = DTC.Tenants.list().filter(t => t.leavingAt == null && !x.loans.some(l => l.who === t.id && l.left > 0));
      if (this.fancy && m - x.loanM >= F.cooldown && list.length && U.chance(F.loanChance) && !S.waiting('nha-muon-tien')) {
        x.loanM = m;
        x.ask = Math.round(U.int(F.loan[0], F.loan[1]) / 1000000) * 1000000;
        S.schedule('nha-muon-tien', U.pick(list).id, null, t0());
      }
    },
    monthEnd() {
      if (!this.ready) return;
      const x = X();
      if (this.moto.month) DTC.Economy.add(-this.moto.month, 'Nhà mình: xăng, bảo dưỡng xe', 'nha.xe');
      if (this.cargo.month) DTC.Economy.add(-this.cargo.month, 'Xăng ' + this.cargo.name.toLowerCase(), 'tiem');
      if (this.hasCar) DTC.Economy.add(-this.carMonthly, 'Nhà mình: xăng ô tô' + (x.cars.length > 1 ? ' (' + x.cars.length + ' chiếc)' : '') + (this.parking ? ' + gửi bãi đầu xóm' : ''), 'nha.xe');
      // người thuê trả dần tiền mượn
      for (const l of x.loans) {
        if (l.left <= 0) continue;
        const t = DTC.Tenants.get(l.who);
        if (!t) { l.left = 0; DTC.emit('xe:loan', { loan: l, kind: 'gone' }); continue; }
        if (l.bad) { if (!l.warned) { l.warned = true; DTC.emit('xe:loan', { loan: l, kind: 'bad' }); } continue; }
        const pay = l.left === 1 && l.rest != null ? l.rest : l.per;           // tháng cuối trả phần còn lại (khỏi lệch vì làm tròn)
        DTC.Economy.add(pay, l.call + ' trả tiền mượn', 'khac');
        if (l.rest != null) l.rest -= pay;
        l.left--;
        DTC.emit('xe:loan', { loan: l, kind: l.left ? 'pay' : 'done' });
      }
      x.loans = x.loans.filter(l => l.left > 0);
    },

    // ----- Tình huống -----
    sitEffect(e, who, ctx) {
      if (!e.xe) return false;
      const x = X(), P = D().plate;
      switch (e.xe) {
        case 'keepOld': x.oldKept = true; DTC.Home.checkRank(); break;
        case 'sellOld': x.oldGone = true; DTC.Economy.add(D().old.sell, 'Bán xe số cũ', 'nha.xe'); break;
        case 'plateKeep': if (x.platePending) { const k = P.kinds[x.platePending.k]; x.plate = { name: k.name, text: k.text, sang: k.sang }; } x.platePending = null; DTC.Home.checkRank(); break;
        case 'plateSell': if (x.platePending) DTC.Economy.add(x.platePending.price, 'Bán lại biển số đẹp', 'nha.xe'); x.platePending = null; break;
        case 'plateAuction':
          if (DTC.state.money < P.auction.price) { ctx.result = 'Tới lúc trả giá mới nhớ trong túi không đủ 40 triệu. Thôi giữ biển đang có.'; const k = x.platePending && P.kinds[x.platePending.k]; if (k) x.plate = { name: k.name, text: k.text, sang: k.sang }; }
          else { DTC.Economy.add(-P.auction.price, 'Nhà mình: đấu giá ' + P.auction.name.toLowerCase(), 'nha.xe'); x.plate = { name: P.auction.name, text: P.auction.text, sang: P.auction.sang }; }
          x.platePending = null; DTC.Home.checkRank(); break;
        case 'lock2': {
          const L = D().acc.lock.lv[2];
          if (x.acc.lock < 2) { DTC.Economy.add(-L.price, 'Nhà mình: ' + L.name.toLowerCase(), 'nha.xe'); x.acc.lock = 2; DTC.Home.checkRank(); }
          break;
        }
        case 'lend': case 'give': {
          const a = x.ask || D().fancy.loan[0];
          DTC.Economy.add(-a, (e.xe === 'lend' ? 'Cho ' : 'Giúp ') + (who ? who.call : 'người thuê') + ' mượn tiền', 'khac');
          if (e.xe === 'lend' && who) {
            const F = D().fancy;
            x.loans.push({ who: who.id, call: who.call, per: Math.round(a / F.payMonths / 10000) * 10000, rest: a, left: F.payMonths, bad: U.chance(F.badChance), warned: false });
          }
          break;
        }
      }
      return true;
    },
    // Chữ trong tình huống: {xe:bien} {xe:so} {xe:gia} {xe:sang} biển đang hỏi · {xe:muon} {xe:gop} tiền mượn
    text(f) {
      const x = X(), pp = x.platePending, k = pp && D().plate.kinds[pp.k];
      switch (f) {
        case 'bien': return k ? k.name.toLowerCase() : 'biển đẹp';
        case 'so': return k ? k.text : (x.plate ? x.plate.text : '');
        case 'gia': return U.moneyShort(pp ? pp.price : 0);
        case 'sang': return String(k ? k.sang : x.plate ? x.plate.sang : 0);
        case 'muon': return U.moneyShort(x.ask || 0);
        case 'gop': return U.moneyShort(Math.round((x.ask || 0) / D().fancy.payMonths / 10000) * 10000);
      }
      return '';
    },
  });
})();
