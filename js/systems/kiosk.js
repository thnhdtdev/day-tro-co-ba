// Ki-ốt mặt bằng (V2, mở từ Chương 2). Dữ liệu: data/kiosk.js. Vẽ: js/gfx/kiosk-scene.js. Bảng: js/ui/kiosk-panel.js.
//   - Cải tạo P1 (phải đang trống): trả tiền, P1 rời khỏi danh sách phòng (cất lại trong state.kiosk.saved), thi công 1 tháng.
//   - Ki-ốt trống: đầu tháng có 1–3 người hỏi thuê (loại tiệm, tính cách, chịu giá bao nhiêu). Mình chọn ai, giá, 6 hay 12 tháng; cọc 2 tháng.
//   - Có tiệm: cuối tháng thu tiền mặt bằng (nhóm sổ 'matbang'). Mỗi loại tiệm làm người thuê phòng vui / buồn (Happiness gọi parts()).
//   - Hết hợp đồng: tiệm dọn đi, trả lại cọc (trừ tiền còn nợ). Đổi lại thành phòng khi ki-ốt trống.
//   Bước B: đầu tháng tính tiệm đắt / bình thường / ế (uy tín khu phố, tính chủ tiệm, người trong dãy thích tiệm, sự kiện, trùng nghề, kê bàn ra hẻm)
//     → hẹn tình huống 'ks-…' (data/situations.js): xin giảm giá, gia hạn sớm, hỏi gia hạn khi sắp hết hạn, xin kê bàn ra hẻm,
//       người thuê than tiệm, xin khất tiền. Trùng nghề anh Sơn (cà phê): anh giận (uy tín −10, thân −15, mỗi tháng thân −2).
//       Tiệm đắt thì khách quen hỏi phòng (thành người xem phòng).
// state.kiosk = { stage: 'none' | 'build' | 'empty' | 'shop', untilM, saved (trạng thái phòng P1 cũ), apps: [người hỏi thuê], nextId,
//                 shop: { type, name, call, gender, look, trait, rent, months, sinceM, sinceDay, endM, deposit, owed,
//                         biz: 'dat' | 'tb' | 'e', bizWhy: [{ v, why }], bizHist: [..], sidewalk, calmUntil, asked: { tên: tháng } } | null,
//                 last (tiệm vừa đi, để chữ tình huống), paidM, met, log: [{ m, text }] }
//   người hỏi thuê: { id, type, name, call, gender, look, trait, hint, intro, budget, months, arrive, leave, arrived, bargained, counter }
// Sự kiện: kiosk:build · kiosk:ready · kiosk:arrive { app } · kiosk:rent { shop } · kiosk:pay { shop, amount, late } · kiosk:leave { shop, refund, quit } · kiosk:revert
//          kiosk:biz { shop, biz } · kiosk:rival { shop, who } · kiosk:refer { shop } · kiosk:change { shop, what }
(function () {
  const U = DTC.util;
  const D = () => DTC.data.kiosk;
  const K = () => DTC.state.kiosk;
  const now = () => DTC.state.time.day + DTC.state.time.t;
  const round = (n, step) => Math.round(n / step) * step;

  function weighted(list) {
    const sum = list.reduce((a, x) => a + x.w, 0);
    let r = U.random() * sum;
    for (const x of list) { r -= x.w; if (r <= 0) return x; }
    return list[list.length - 1];
  }

  DTC.module('Kiosk', {
    newGame(s) { s.kiosk = { stage: 'none', untilM: null, saved: null, apps: [], nextId: 1, shop: null, paidM: -1, met: false, log: [] }; },

    init() {
      DTC.on('month:start', () => this.monthStart());
      DTC.on('month:end', () => this.monthEnd());
      DTC.on('day:start', () => this.trickle());
    },

    get on() { return !!(DTC.state && DTC.state.kiosk) && DTC.Chapters.has(D().unlock); },
    get stage() { return K().stage; },
    get shop() { return K().shop; },
    shopData(id) { return D().shops.find(x => x.id === id); },
    traitData(id) { return D().traits.find(x => x.id === id); },
    // Chữ cho tình huống: tiệm đang thuê (vừa dọn thì tiệm cũ)
    get ownerCall() { const k = K(), x = k.shop || k.last; return x ? x.call : 'chủ tiệm'; },
    get ownerLook() { const k = K(), x = k.shop || k.last; return x ? x.look : DTC.Looks.fixed('coTu'); },
    get shopName() { const k = K(), x = k.shop || k.last; return x ? this.shopData(x.type).sign.toLowerCase() : ''; },
    // Ô P1 đang là ki-ốt (đang làm hoặc xong): cảnh vẽ tiệm thay vì phòng
    get active() { return this.on && K().stage !== 'none'; },

    // Giá hợp lý mặt bằng: hẻm có tiếng (uy tín khu phố) thì đắt hơn, metro về cũng vậy
    fair() {
      const rep = DTC.Hood.on ? DTC.Hood.rep : 30;
      return round(D().base * (0.85 + rep * 0.003) * DTC.BigEvents.kioskMul, D().step);   // metro chạy: ×1,5
    },

    // ----- Cải tạo / đổi lại -----
    // Lý do chưa cải tạo được (null = được): khoa · da · canHo · coNguoi · tien
    whyNotBuild() {
      const k = K(), r = DTC.House.get(D().room);
      if (!this.on) return 'khoa';
      if (k.stage !== 'none') return 'da';
      if (DTC.Apts.get(D().room)) return 'canHo';                    // Chương 3: P1 đang là một nửa căn hộ
      if (!r || r.tenant) return 'coNguoi';
      if (DTC.state.money < D().cost) return 'tien';
      return null;
    },
    build() {
      if (this.whyNotBuild()) return false;
      const s = DTC.state, k = K(), id = D().room, i = s.rooms.findIndex(r => r.id === id);
      DTC.Economy.add(-D().cost, 'Cải tạo ' + id + ' thành ki-ốt', 'nangcap');
      k.saved = JSON.parse(JSON.stringify(s.rooms[i]));
      s.rooms.splice(i, 1);
      // Người đang xem P1: chuyển sang phòng trống khác, hết phòng thì về
      for (const v of s.viewing.list.slice()) {
        if (v.room !== id) continue;
        const left = DTC.Viewing.roomsFor(v);
        if (left.length) v.room = U.pick(left); else DTC.Viewing.remove(v, 'hetPhong', !v.arrived);
      }
      Object.assign(k, { stage: 'build', untilM: s.time.m + D().buildMonths, apps: [], shop: null });
      this.log('Cải tạo ' + id + ' thành ki-ốt');
      DTC.emit('kiosk:build', {});
      return true;
    },
    get canRevert() { const k = K(); return k.stage === 'empty' && DTC.state.money >= D().revert; },
    revert() {
      if (!this.canRevert) return false;
      const s = DTC.state, k = K(), H = DTC.data.house;
      DTC.Economy.add(-D().revert, 'Đổi ki-ốt lại thành phòng ' + D().room, 'nangcap');
      const room = Object.assign(k.saved || { id: D().room, levels: {}, broken: [], durability: 70, rent: 1600000 }, { tenant: null });
      const order = id => H.rooms.findIndex(r => r.id === id), at = s.rooms.findIndex(r => order(r.id) > order(room.id));
      s.rooms.splice(at < 0 ? s.rooms.length : at, 0, room);
      for (const a of k.apps) if (a.arrived) DTC.emit('kiosk:gone', { app: a, why: 'hetCho' });
      Object.assign(k, { stage: 'none', saved: null, apps: [] });
      this.log('Đổi ki-ốt lại thành phòng ' + D().room);
      DTC.Viewing.batch([room.id]);
      DTC.emit('kiosk:revert', {});
      return true;
    },

    // ----- Đầu tháng / cuối tháng -----
    monthStart() {
      const s = DTC.state, k = K();
      if (!k) return;
      k.apps = [];                                                    // người hỏi tháng trước không đợi nữa
      if (k.stage === 'build' && s.time.m >= k.untilM) {
        k.stage = 'empty';
        this.log('Ki-ốt làm xong, dán giấy cho thuê mặt bằng');
        DTC.emit('kiosk:ready', {});
      }
      if (k.stage === 'shop' && s.time.m >= k.shop.endM) this.endShop();
      if (k.stage === 'shop') this.shopMonth();
      if (k.stage === 'empty') this.batch();
    },

    // ----- Bước B: tiệm đắt hay ế, chuyện trong tháng -----
    // Điểm buôn bán tháng này: [{ v, why }]
    bizParts() {
      const s = DTC.state, sh = K().shop, d = this.shopData(sh.type), B = D().biz, out = [];
      const rep = DTC.Hood.on ? DTC.Hood.rep : 30;
      out.push({ v: Math.round((rep - 30) / B.hoodDiv * 10) / 10, why: 'uy tín khu phố ' + rep });
      if (sh.trait === 'chiu-kho') out.push({ v: B.chiuKho, why: 'chủ tiệm chịu khó' });
      if (sh.trait === 'lam-au') out.push({ v: B.lamAu, why: 'chủ tiệm làm ẩu' });
      const fans = DTC.Tenants.list().filter(t => ((d.like || {})[t.type] || 0) > 0).length + (d.all ? Math.floor(DTC.Tenants.list().length / 3) : 0);
      if (fans) out.push({ v: Math.min(B.fanMax, fans * B.perFan), why: fans + ' người trong dãy hay mua' });
      const news = s.events ? s.events.news : [];
      if (news.includes('metroThiCong')) out.push({ v: B.thiCong, why: 'metro thi công, hẻm vắng' });
      if (news.includes('metroChay')) out.push({ v: B.metroChay, why: 'metro chạy, hẻm đông' });
      if (DTC.BigEvents.flooding || DTC.BigEvents.blackout) out.push({ v: B.event, why: 'ngập / mất điện' });
      if (d.rival && DTC.Hood.on) out.push({ v: B.rival, why: 'giành khách với ' + DTC.Hood.place(d.rival).call });
      if (sh.sidewalk) out.push({ v: B.sidewalk, why: 'kê bàn ra hẻm' });
      out.push(...DTC.Rival.kioskParts(sh));                // Chương 3: chú Hai mở tiệm dưới Trọ Xanh (trùng nghề / chỉ khách / giữ chân)
      const luck = Math.round(U.rand(-B.luck, B.luck) * 10) / 10;
      if (luck) out.push({ v: luck, why: luck > 0 ? 'tháng này may' : 'tháng này xui' });
      return out;
    },
    rateBiz() {
      const sh = K().shop, B = D().biz;
      sh.bizWhy = this.bizParts();
      const score = sh.bizWhy.reduce((a, p) => a + p.v, 0);
      sh.biz = score >= B.dat ? 'dat' : score <= B.e ? 'e' : 'tb';
    },
    shopMonth() {
      const s = DTC.state, k = K(), sh = k.shop, d = this.shopData(sh.type), B = D().biz, m = s.time.m;
      sh.asked = sh.asked || {};
      this.rateBiz();
      sh.bizHist = (sh.bizHist || []).concat(sh.biz).slice(-6);
      DTC.emit('kiosk:biz', { shop: sh, biz: sh.biz });
      // Hàng xóm trùng nghề giận dai; kê bàn ra hẻm: chú Bảy khó chịu
      if (DTC.Hood.on) {
        if (d.rival) DTC.Hood.addClose(d.rival, -D().rival.monthly);
        if (sh.sidewalk) DTC.Hood.shift(-D().sidewalkHood, 'Tiệm ki-ốt kê bàn lấn hẻm');
      }
      // Tiệm đắt: khách quen hỏi phòng
      if (U.chance(D().refer[sh.biz] || 0) && DTC.Viewing.addFriend({ id: 'kiosk', call: 'chủ tiệm ' + this.shopName })) DTC.emit('kiosk:refer', { shop: sh });
      // Chuyện trong tháng (tối đa 2)
      const left = sh.endM - m, sched = [], ok = (id, cd) => sh.asked[id] == null || m - sh.asked[id] >= cd;
      const add = (id, day, who) => { sh.asked[id] = m; sched.push({ id, day, who }); };
      if (left === 1 && !sh.leaving) add('ks-het-han', U.int(5, 9));
      else if (sh.biz === 'dat' && left >= 2 && left <= 5 && ok('ks-gia-han', 99) && U.chance(0.6)) add('ks-gia-han', U.int(6, 14));
      const prevE = sh.bizHist.length > 1 && sh.bizHist[sh.bizHist.length - 2] === 'e';
      if (sched.length < 2 && sh.biz === 'e' && ok('ks-giam-gia', 3) && (prevE || U.chance(0.4))) add('ks-giam-gia', U.int(5, 16));
      if (sched.length < 2 && sh.biz === 'e' && sh.owed && ok('ks-no-don', 2)) add('ks-no-don', U.int(3, 8));
      if (sched.length < 2 && sh.biz !== 'e' && !sh.sidewalk && D().sidewalkTypes.includes(sh.type) && ok('ks-lan-hem', 6) && U.chance(sh.biz === 'dat' ? 0.5 : 0.2)) add('ks-lan-hem', U.int(8, 20));
      if (sched.length < 2 && ok('ks-phan-nan', 2) && U.chance(D().complain)) {
        const bad = DTC.Tenants.list().filter(t => this.effect(sh.type, sh.trait, t).some(p => p.v < 0));
        if (bad.length) add('ks-phan-nan', U.int(4, 22), U.pick(bad).id);
      }
      for (const x of sched) DTC.Situations.schedule(x.id, x.who || null, null, x.day + U.rand(0.2, 0.6));
    },

    // Thao tác tình huống (situations.js): { kiosk: 'cut' | 'raise' | 'extend' | 'quit' | 'sidewalk' | 'payDeposit' | 'payCash' | 'calm' | 'leaveEnd' } · { kioskChance, yes, no }
    sitEffect(e, who, ctx) {
      const k = DTC.state.kiosk, sh = k && k.shop;
      if (e.kioskChance) {
        const p = sh ? e.kioskChance[sh.biz || 'tb'] : 0;
        DTC.Situations.apply(U.chance(p == null ? 0.5 : p) ? e.yes : e.no, who, ctx);
        return true;
      }
      if (!e.kiosk) return false;
      if (!sh) return true;
      const m = DTC.state.time.m;
      switch (e.kiosk) {
        case 'cut': sh.rent = round(sh.rent * (1 - e.pct), 10000); this.log('Giảm tiền mặt bằng ' + Math.round(e.pct * 100) + '%, còn ' + U.moneyShort(sh.rent)); break;
        case 'raise': sh.rent = round(sh.rent * (1 + e.pct), 10000); this.log('Tăng tiền mặt bằng ' + Math.round(e.pct * 100) + '%, lên ' + U.moneyShort(sh.rent)); break;
        case 'extend': sh.endM = Math.max(sh.endM, m + 1) + e.months; sh.months += e.months; sh.leaving = false; this.log('Gia hạn thêm ' + e.months + ' tháng'); break;
        case 'leaveEnd': sh.leaving = true; sh.endM = Math.min(sh.endM, m + 1); this.log(sh.call + ' hết hạn thì dọn'); break;
        case 'sidewalk': sh.sidewalk = true; sh.rent += e.add || 0; this.log('Cho kê bàn ra hẻm, thu thêm ' + U.moneyShort(e.add || 0)); break;
        case 'calm': sh.calmUntil = m + (e.months || 3); this.log('Nhắc tiệm bớt khói, bớt ồn'); break;
        case 'payDeposit': {
          const pay = Math.min(sh.owed, sh.deposit);
          // Tiền cọc đã cộng vào túi lúc nhận: trừ nợ vào cọc thì không cộng tiền nữa, chỉ lúc tiệm dọn trả lại cọc ít hơn
          if (pay) { sh.deposit -= pay; sh.owed -= pay; this.log('Trừ ' + U.moneyShort(pay) + ' tiền nợ vào cọc'); }
          break;
        }
        case 'payCash': {                          // chủ tiệm chạy vay, trả tiền mặt đủ số nợ
          const pay = sh.owed;
          if (pay) { sh.owed = 0; DTC.Economy.add(pay, 'Tiền mặt bằng nợ (' + sh.call + ' trả đủ)', 'matbang'); this.log(sh.call + ' trả đủ ' + U.moneyShort(pay) + ' tiền nợ'); }
          break;
        }
        case 'quit': this.endShop(true); break;
      }
      DTC.emit('kiosk:change', { shop: sh, what: e.kiosk });
      return true;
    },
    // Cuối tháng: tiệm trả tiền mặt bằng (tháng đầu tính theo số ngày). Chủ tiệm hay nợ có tháng trả trễ.
    monthEnd() {
      const s = DTC.state, k = K(), sh = k && k.shop;
      if (!sh || k.stage !== 'shop' || k.paidM === s.time.m) return;
      k.paidM = s.time.m;
      const days = DTC.CONFIG.time.daysPerMonth, stayed = sh.sinceM === s.time.m ? days - sh.sinceDay + 1 : days;
      const due = round(sh.rent * stayed / days, 10000), last = s.time.m + 1 >= sh.endM;
      const late = sh.trait === 'hay-no' ? D().lateChance[sh.biz || 'tb'] : sh.biz === 'e' ? D().lateChance.eOthers : 0;
      if (!last && U.chance(late)) {
        sh.owed += due;
        this.log(sh.call + ' xin trả trễ tiền mặt bằng tháng này');
        DTC.emit('kiosk:pay', { shop: sh, amount: 0, late: true });
        return;
      }
      const amount = due + sh.owed;
      sh.owed = 0;
      DTC.Economy.add(amount, 'Tiền mặt bằng (' + this.shopData(sh.type).name.toLowerCase() + ')', 'matbang');
      DTC.emit('kiosk:pay', { shop: sh, amount, late: false });
    },
    // Hết hợp đồng: dọn đi, trả cọc (trừ tiền còn nợ)
    // quit: tiệm bỏ ngang giữa hợp đồng (mình giữ cọc)
    endShop(quit) {
      const k = K(), sh = k.shop, refund = quit ? 0 : Math.max(0, sh.deposit - sh.owed);
      if (refund) DTC.Economy.add(-refund, 'Trả cọc mặt bằng ' + sh.call, 'coc');
      this.log(sh.call + (quit ? ' bỏ ngang, dọn tiệm ' : ' hết hợp đồng, dọn tiệm ') + this.shopData(sh.type).name.toLowerCase());
      k.last = sh; k.shop = null; k.stage = 'empty';
      const sit = DTC.state.sit, ks = x => !/^ks-/.test(x.id);   // tiệm đi rồi: bỏ tình huống ki-ốt còn hẹn / để sau
      if (sit) { sit.queue = sit.queue.filter(ks); sit.pending = sit.pending.filter(ks); }
      DTC.emit('kiosk:leave', { shop: sh, refund, quit: !!quit });
    },

    // ----- Người hỏi thuê -----
    makeApp(arrive) {
      const s = DTC.state, k = K(), N = DTC.data.names, d = D();
      const type = U.pick(d.shops), trait = weighted(d.traits), gender = U.chance(0.5) ? 'nam' : 'nu';
      const taken = D().avoidNames, pool = list => list.filter(n => !taken.includes(n));   // khỏi trùng tên hàng xóm, người đặc biệt
      const old = type.id === 'tap-hoa' || U.chance(0.2), name = U.pick(pool(old ? N.thu : N[gender]));
      const call = (old ? (gender === 'nam' ? 'chú ' : 'cô ') : gender === 'nam' ? 'anh ' : 'chị ') + name;
      const look = DTC.Looks.random(d.ownerLook[type.id] || 'ban-online', U.random, gender);
      if (old) look.hairColor = U.pick(DTC.data.looks.grey);
      const budget = round(this.fair() * type.rentMul * U.rand(0.9, 1.25), d.step);
      return {
        id: 'k' + k.nextId++, type: type.id, name, call, gender, look, trait: trait.id, hint: U.pick(d.hints[trait.id]),
        intro: d.intro[type.id], budget, months: U.pick(d.months), arrive, leave: arrive + U.rand(d.stayDays[0], d.stayDays[1]),
        arrived: false, bargained: false, counter: null,
      };
    },
    batch() {
      const k = K(), n = U.int(D().perMonth[0], D().perMonth[1]);
      let at = now() + U.rand(0.2, 1);
      for (let i = 0; i < n; i++) { k.apps.push(this.makeApp(at)); at += U.rand(1, 4); }
    },
    trickle() {
      const k = K();
      if (!k || k.stage !== 'empty' || k.apps.length || !U.chance(D().dailyChance)) return;
      k.apps.push(this.makeApp(now() + U.rand(0.1, 0.5)));
    },
    apps() { return K().apps.filter(a => a.arrived); },
    app(id) { return K().apps.find(a => a.id === id); },
    removeApp(a, why) {
      const k = K();
      k.apps = k.apps.filter(x => x !== a);
      if (a.arrived) DTC.emit('kiosk:gone', { app: a, why });
    },

    update() {
      const k = DTC.state && DTC.state.kiosk;
      if (!k || k.stage !== 'empty') return;
      const n = now();
      for (const a of k.apps.slice()) {
        if (!a.arrived && n >= a.arrive) { a.arrived = true; DTC.emit('kiosk:arrive', { app: a }); }
        if (a.arrived && n >= a.leave) this.removeApp(a, 'het');
      }
    },

    // Giá cao nhất người này chịu: ký đúng số tháng họ muốn thì thoải mái hơn
    maxPrice(a, months) {
      const sh = this.shopData(a.type), fair = this.fair() * sh.rentMul;
      return round(Math.min(a.budget, fair * D().acceptOver) * (months === a.months ? 1 : 0.95), 10000);
    },
    // Đưa giá: { result: 'dongY' | 'mac' | 'boDi', price, text }
    offer(a, price, months) {
      const max = this.maxPrice(a, months);
      if (price <= max || (a.counter && price <= a.counter)) { this.accept(a, price, months); return { result: 'dongY', price, text: 'Chốt! Tháng sau em khai trương luôn.' }; }
      if (a.bargained || price > max * D().walkAwayOver) {
        this.removeApp(a, 'boDi');
        return { result: 'boDi', text: 'Giá này em làm không lời nổi, thôi em đi coi chỗ khác.' };
      }
      const counter = Math.min(max, Math.max(round(max * 0.9, 10000), round((price + max * 0.9) / 2, D().step)));
      a.bargained = true; a.counter = counter;
      return { result: 'mac', price: counter, text: 'Bớt chút đi chủ trọ, ' + U.moneyShort(counter) + ' một tháng được không?' };
    },
    accept(a, price, months) {
      const s = DTC.state, k = K(), sh = this.shopData(a.type);
      const deposit = price * D().depositMonths;
      k.shop = { type: a.type, name: a.name, call: a.call, gender: a.gender, look: a.look, trait: a.trait, rent: price, months,
        sinceM: s.time.m, sinceDay: s.time.day, endM: s.time.m + months, deposit, owed: 0 };
      k.stage = 'shop';
      this.rateBiz();                                                  // tháng đầu: đoán trước tiệm đắt hay ế
      DTC.Economy.add(deposit, 'Tiền cọc mặt bằng (' + sh.name.toLowerCase() + ')', 'coc');
      for (const o of k.apps.slice()) if (o !== a) this.removeApp(o, 'hetCho');
      k.apps = [];
      this.log(a.call + ' thuê mở tiệm ' + sh.name.toLowerCase() + ', ' + U.moneyShort(price) + '/tháng, ' + months + ' tháng');
      DTC.emit('kiosk:rent', { shop: k.shop });
      // Hàng xóm: trùng nghề thì giận, khác nghề thì vui
      if (DTC.Hood.on) {
        const R = D().rival;
        if (sh.rival) { DTC.Hood.shift(-R.hood, 'Cho mở ' + sh.name.toLowerCase() + ' trùng nghề'); DTC.Hood.addClose(sh.rival, -R.close); DTC.emit('kiosk:rival', { shop: k.shop, who: sh.rival }); }
        else for (const id of ['coTu', 'anhSon']) DTC.Hood.addClose(id, R.otherJoy);
      }
    },
    refuse(a) { this.removeApp(a, 'tuChoi'); },

    // ----- Ảnh hưởng tới người thuê phòng (Happiness.parts) -----
    // Tiệm này làm người thuê t vui / buồn bao nhiêu mỗi tháng: [{ v, why }]
    effect(type, trait, t) {
      const sh = this.shopData(type), out = [];
      let v = (sh.all || 0) + ((sh.like || {})[t.type] || 0);
      if (v > 0 && trait === 'chiu-kho') v += 1;
      if (v) out.push({ v, why: (v > 0 ? 'có tiệm ' : 'khó chịu tiệm ') + sh.name.toLowerCase() });
      if (DTC.House.closeness(D().room, t.room) >= DTC.CONFIG.neighbors.verticalFactor) {
        let near = (sh.near || 0) + (trait === 'lam-au' ? -1 : 0);
        const k = DTC.state.kiosk;
        if (near < 0 && k.shop && k.shop.type === type && k.shop.calmUntil != null && DTC.state.time.m < k.shop.calmUntil) near = Math.round(near / 2);   // đã nhắc tiệm: bớt một nửa
        if (near) out.push({ v: near, why: sh.near ? 'ở sát tiệm ' + sh.name.toLowerCase() : 'tiệm bừa bộn' });
      }
      return out;
    },
    parts(t) {
      const k = DTC.state.kiosk;
      if (!k || !this.on) return [];
      if (k.stage === 'build') return DTC.House.closeness(D().room, t.room) >= DTC.CONFIG.neighbors.verticalFactor ? [{ v: -D().buildGrief, why: 'đục tường làm ki-ốt' }] : [];
      if (k.stage === 'shop') return this.effect(k.shop.type, k.shop.trait, t);
      return [];
    },
    // Tổng ảnh hưởng một loại tiệm lên người đang ở (để thẻ người hỏi thuê cho xem trước): [{ t, v }]
    preview(type, trait) {
      return DTC.Tenants.list().map(t => ({ t, v: this.effect(type, trait, t).reduce((a, p) => a + p.v, 0) })).filter(x => x.v);
    },
    // Mục tiêu "lấp đầy cả dãy" (chapters.js): ki-ốt có tiệm thì tính như một phòng có người
    get fillCount() { return this.active && K().stage === 'shop' ? 1 : 0; },

    log(text) { const k = K(); k.log.unshift({ m: DTC.state.time.m, text }); k.log.length = Math.min(k.log.length, 12); },
  });
})();
