// Thú cưng ở Nhà mình (data/pets.js, KICH-BAN-NHA.md mục Thú cưng). Chỉ ở cảnh nhà mình, không bao giờ ra dãy trọ.
//   state.home.pets = [{ id, kind, name, bond, female, fixed, gear: { bed, toy, wear, food }, since }]
//   state.home.petDay = { id: ngày (m * 100 + day) đã vuốt }, state.home.cat = { next: tháng hỏi lại mèo cam, trap: tháng còn chuột }
//   Mỗi ngày: thân + (có chỗ ngủ) base + perGear × cấp đồ + premium (hạt cao cấp). Vuốt +5 mỗi con mỗi ngày.
//   Cuối tháng: tiền ăn (hạt cao cấp × 2), nhóm sổ 'nha'. Sang: mỗi con +5, mỗi cấp đồ +1, kỹ năng fx 'sang' +v.
//   Kỹ năng (data kinds.skills, mở khi thân ≥ at): fx 'mouse' bắt chuột · 'xom' đầu tháng Thân xóm +1 (tới cap) · 'sang'
//   · 'contest' thi chim dễ thắng · 'talk' bấm lồng thì nói (Pets.talk) · 'sing', 'guard', 'party' chỉ là chữ.
//   Mua: mèo, chó, chim từ rẻ tới đắt (kind.price, kind.tier cấp nhà tối thiểu); mèo cam hẻm không bán, chỉ nhận nuôi.
//   Tình huống tự hẹn: nha-meo-cam (từ tháng thứ 2, đã về nhà), nha-chuot (chưa có con nào bắt chuột), nha-thi-chim (có chim, mỗi quý),
//   nha-cho-con (Chương 2, anh Lộc cho chó ta, một lần), nha-rua (Thân xóm ≥ 60, bà Chín cho rùa; để sau thì hỏi lại 3 tháng).
//   Loại 'nho' (thỏ, rùa): ở góc sân trước nhà (js/gfx/pet-scene.js). Rùa dùng bộ đồ dùng riêng (kinds.rua.gearSet).
//   Gửi nuôi (KICH-BAN-THU-CUNG.md Bước A): state.home.petAway = [con đang gửi bà Chín, thêm at (tháng gửi), seen (tháng ghé gần nhất)].
//     Pets.list chỉ là con ở nhà (Sang, kỹ năng, cảnh, tình huống không thấy con đang gửi); Pets.away, Pets.all, Pets.find(id).
//     foster / bring / give / visit; cuối tháng trả phí gửi (tiền ăn + data foster.fee), tụt thân. Sự kiện pet:foster, pet:bring, pet:give, pet:visit.
//   Sổ thú cưng (Bước B1): state.home.petBook = { loài: { m: tháng đầu nuôi, top: thân cao nhất từng có, names: [tên gần nhất] } }.
//     Ghi khi có con mới (add), thân lên (addBond), đổi tên. Pets.book / bookCount / stars(loài) / starsTotal / bookHint(loài).
//   Con nhỏ (Bước B3, data/pets.js baby): p.baby khi mới về (mèo, chó, thỏ). Con nhỏ: thân mỗi ngày × 1,5, chưa có kỹ năng
//     (skillOn / fx / sangOf / addBond đều xét), hình nhỏ (pet-art.js). Đầu tháng đủ 2 tháng thì lớn (growCheck, p.grewM, 'pet:grow').
//   Đồ theo mùa (Bước B2, data/pets.js seasonWear): p.outfit = [mã mùa đã mua]. Pets.wearing(p) = món đang mặc (đúng tháng ngoài đời).
//     Mặc trong mùa: Sang +1; đầu mùa (month:start) hoặc mua giữa mùa thì thân +3 một lần (p.wornId / p.wornM). Sổ ghi wore.
(function () {
  const U = DTC.util;
  const D = () => DTC.data.pets;
  const H = () => DTC.state.home;
  const stamp = () => DTC.state.time.m * 100 + DTC.state.time.day;

  DTC.module('Pets', {
    afterLoad(s) { this.fix(s.home); },
    newGame(s) { this.fix(s.home); },
    fix(h) {
      if (!h) return;
      if (!h.pets) h.pets = [];
      if (!h.petAway) h.petAway = [];
      if (!h.petDay) h.petDay = {};
      if (!h.cat) h.cat = { next: 1, trap: -1, last: -1 };
      if (!h.petBook) { h.petBook = {}; for (const p of h.pets.concat(h.petAway)) this.note(p, h); }   // ván cũ: ghi từ con đang có
    },

    // ----- Sổ thú cưng (KICH-BAN-THU-CUNG.md Bước B1) -----
    note(p, h) {
      h = h || H();
      if (!h || !h.petBook || !p) return;
      const b = h.petBook[p.kind] || (h.petBook[p.kind] = { m: p.since ?? DTC.state.time.m, top: 0, names: [] });
      b.top = Math.max(b.top, Math.floor(p.bond));
      if (!b.names.includes(p.name)) { b.names.push(p.name); if (b.names.length > 4) b.names.shift(); }
      if (p.outfit && p.outfit.length) b.wore = [...new Set((b.wore || []).concat(p.outfit))];
    },
    get book() { return (H() && H().petBook) || {}; },
    get bookCount() { return Object.keys(this.book).filter(k => D().kinds[k]).length; },
    get bookMax() { return Object.keys(D().kinds).length; },
    // sao một loài: 0 chưa nuôi · 1 đã nuôi · 2 từng thân 50 · 3 từng thân 100
    stars(kind) { const b = this.book[kind]; return !b ? 0 : b.top >= 100 ? 3 : b.top >= 50 ? 2 : 1; },
    get starsTotal() { return Object.keys(D().kinds).reduce((n, k) => n + this.stars(k), 0); },
    // gợi ý cách có một loài (sổ, loài chưa nuôi)
    bookHint(kind) {
      const k = this.kind(kind), B = D().book;
      if (B.hint[kind]) return B.hint[kind];
      let t = 'Bán ở tab Nuôi thêm, ' + U.moneyShort(k.price) + '.';
      const need = [k.tier && DTC.data.home.tiers[k.tier].name.toLowerCase(), k.need && k.need.name].filter(Boolean);
      return need.length ? t + ' Cần ' + need.join(' và ') + '.' : t;
    },

    init() {
      DTC.on('day:start', () => this.day());
      DTC.on('month:start', () => this.month());
      DTC.on('month:end', () => {
        const n = this.food;
        if (n > 0) DTC.Economy.add(-n, 'Nhà mình: tiền ăn thú cưng', 'nha.thu');
        const f = this.fee;
        if (f > 0) DTC.Economy.add(-f, 'Nhà mình: gửi bà Chín nuôi ' + this.away.length + ' con', 'nha.thu');
      });
    },

    // ----- Tra cứu -----
    get list() { return (H() && H().pets) || []; },
    get(id) { return this.list.find(p => p.id === id); },
    // ----- Gửi bà Chín nuôi giùm -----
    get away() { return (H() && H().petAway) || []; },
    get all() { return this.list.concat(this.away); },
    find(id) { return this.all.find(p => p.id === id); },
    isAway(p) { return this.away.includes(p); },
    get fosterMax() { return D().foster.max; },
    feeOf(p) { return this.foodOf(p) + D().foster.fee; },
    get fee() { return this.away.reduce((n, p) => n + this.feeOf(p), 0); },
    canFoster(p) {
      if (!p || !this.list.includes(p)) return { ok: false, why: 'Không ở nhà' };
      if (D().foster.no.includes(this.typeOf(p))) return { ok: false, why: 'Bà Chín không có hồ nuôi cá, chỉ cho đi được' };
      if (this.away.length >= this.fosterMax) return { ok: false, why: 'Bà Chín giữ đủ ' + this.fosterMax + ' con rồi' };
      return { ok: true };
    },
    foster(p) {
      const c = this.canFoster(p);
      if (!c.ok) return c;
      const h = H(), m = DTC.state.time.m;
      h.pets = h.pets.filter(q => q !== p);
      Object.assign(p, { at: m, seen: m, reminded: false });
      h.petAway.push(p);
      DTC.emit('pet:foster', { pet: p, text: D().fosterLines.send.replace('{ten}', p.name) });
      DTC.Home.checkRank();
      return { ok: true };
    },
    canBring(p) {
      if (!p || !this.isAway(p)) return { ok: false, why: 'Đang ở nhà' };
      const type = this.typeOf(p), slot = D().slots[type];
      if (this.room <= 0) return { ok: false, why: 'Nhà hết chỗ (' + this.list.length + '/' + this.max + '): gửi bớt một con hoặc nâng cấp nhà', lock: true };
      if (!this.freeFor(type)) return { ok: false, why: 'Nhà chỉ có chỗ cho ' + slot.n + ' ' + slot.word + ': gửi bớt một con trước', lock: true };
      return { ok: true };
    },
    bring(p) {
      const c = this.canBring(p);
      if (!c.ok) return c;
      const h = H();
      h.petAway = h.petAway.filter(q => q !== p);
      delete p.at; delete p.seen; delete p.reminded;
      h.pets.push(p);
      DTC.emit('pet:bring', { pet: p, text: D().fosterLines.bring.replace('{ten}', p.name) });
      DTC.Home.checkRank();
      return { ok: true };
    },
    // Vuốt từ xa (ghé bà Chín): mỗi con mỗi ngày một lần
    visit(p) {
      if (!this.isAway(p) || !this.canPet(p)) return false;
      H().petDay[p.id] = stamp();
      p.seen = DTC.state.time.m; p.reminded = false;
      this.addBond(p, D().foster.visit);
      DTC.emit('pet:visit', { pet: p, text: U.pick(D().fosterLines.visit).replace('{ten}', p.name) });
      return true;
    },
    // ----- Cho đi -----
    giveTo(p) { return D().give.to[p.kind === 'rua' ? 'nho' : this.typeOf(p)]; },
    giveWho(p) { return D().give.who[this.giveTo(p)]; },
    // Câu hỏi trước khi cho (mèo cam hỏi thêm một lần: giveAsk(p, 2))
    giveAsk(p, step) {
      const G = D().give, ai = this.giveWho(p), f = s => s.replace('{ten}', p.name).replace('{ai}', ai).replace('{than}', Math.floor(p.bond));
      if (step === 2) return f(G.askCam);
      if (this.typeOf(p) === 'ca') return f(G.askCa);
      return f(p.bond >= 60 ? G.askClose : G.ask);
    },
    gearValue(p) { return ['bed', 'toy', 'wear'].reduce((n, s) => n + this.gearRefund(p, s), 0) + this.outfitRefund(p); },

    // ----- Đồ theo mùa (KICH-BAN-THU-CUNG.md Bước B2) -----
    get SW() { return D().seasonWear; },
    outfitOk(p) { return !!p && !this.SW.no.includes(p.kind) && !this.SW.no.includes(this.typeOf(p)); },
    outfitsOf(p) { return p.outfit || []; },
    outfit(id) { return this.SW.list.find(w => w.id === id); },
    // món đang mặc: món đã mua, đứng trước trong danh sách, có tháng ngoài đời hiện tại
    wearing(p) {
      if (!this.outfitOk(p) || !p.outfit || !p.outfit.length || !DTC.state) return null;
      const mo = DTC.Clock.month;
      return this.SW.list.find(w => p.outfit.includes(w.id) && w.months.includes(mo)) || null;
    },
    outfitName(p, w) { return this.typeOf(p) === 'chim' ? w.bird : w.name; },
    monthsText(w) { return w.months.length > 2 ? 'tháng ' + w.months[0] + '–' + w.months[w.months.length - 1] : 'tháng ' + w.months.join(', '); },
    canBuyOutfit(p, id) {
      const w = this.outfit(id);
      if (!w || !this.outfitOk(p)) return { ok: false, why: 'Không mặc được' };
      if (this.outfitsOf(p).includes(id)) return { ok: false, why: 'Có rồi' };
      if (DTC.state.money < w.price) return { ok: false, why: 'Không đủ tiền' };
      return { ok: true };
    },
    buyOutfit(p, id) {
      const c = this.canBuyOutfit(p, id);
      if (!c.ok) return c;
      const w = this.outfit(id);
      DTC.Economy.add(-w.price, 'Nhà mình: ' + this.outfitName(p, w).toLowerCase() + ' cho ' + p.name, 'nha.thu');
      p.outfit = this.outfitsOf(p).concat(id);
      const b = this.book[p.kind];
      if (b) { b.wore = b.wore || []; if (!b.wore.includes(id)) b.wore.push(id); }
      const now = this.wearing(p) === w && this.dress(p);
      DTC.emit('pet:change', { pet: p, outfit: id });
      DTC.Home.checkRank();
      return { ok: true, now };
    },
    // mặc lên đầu mùa: thân +bond một lần mỗi mùa (cùng món mà cách ≥ 6 tháng là mùa năm sau)
    dress(p) {
      const w = this.wearing(p), m = DTC.state.time.m;
      if (!w || (p.wornId === w.id && m - (p.wornM ?? -99) < 6)) return false;
      p.wornId = w.id; p.wornM = m;
      this.addBond(p, this.SW.bond);
      return true;
    },
    outfitRefund(p) { return Math.round(this.outfitsOf(p).reduce((n, id) => n + (this.outfit(id) ? this.outfit(id).price : 0), 0) * 0.1); },
    give(p) {
      if (!p || !this.find(p.id)) return { ok: false };
      const h = H(), G = D().give, ai = this.giveWho(p), back = this.gearValue(p), ca = this.typeOf(p) === 'ca';
      h.pets = h.pets.filter(q => q !== p);
      h.petAway = h.petAway.filter(q => q !== p);
      delete h.petDay[p.id];
      if (p.kind === 'meo-cam') { h.cat.gone = true; h.cat.next = 999; }   // cho rồi thì không quay lại (kịch bản điều 6)
      if (back) DTC.Economy.add(back, 'Bán ve chai đồ dùng của ' + p.name, 'nha.thu');
      DTC.Home.addXom(G.xom);
      const text = (ca ? G.doneCa : G.done).replace('{ten}', p.name).replace('{Ai}', ai.charAt(0).toUpperCase() + ai.slice(1));
      DTC.emit('pet:give', { pet: p, to: this.giveTo(p), back, text });
      DTC.Home.checkRank();
      return { ok: true, back, text };
    },
    kind(p) { return D().kinds[p.kind || p]; },
    gearOf(p) { const k = this.kind(p); return D().gear[k.gearSet || k.kind]; },
    get max() { return DTC.data.home.tiers[H().tier].pets; },
    get room() { return this.max - this.list.length; },
    has(kind) { return this.list.some(p => p.kind === kind); },
    owns(kind) { return this.all.some(p => p.kind === kind); },     // tính cả con đang gửi bà Chín
    typeOf(p) { return this.kind(p).kind; },
    get cats() { return this.list.filter(p => this.typeOf(p) === 'meo'); },
    get dogs() { return this.list.filter(p => this.typeOf(p) === 'cho'); },
    get birds() { return this.list.filter(p => this.typeOf(p) === 'chim'); },
    // chim đem đi thi: con thân nhất
    get bird() { return this.birds.sort((a, b) => b.bond - a.bond)[0]; },
    skillOn(p, i) { const k = this.kind(p).skills[i]; return !!k && !p.baby && p.bond >= k.at; },
    // kỹ năng đang mở có fx này (trả về kỹ năng đầu tiên)
    fx(p, fx) { return p.baby ? undefined : this.kind(p).skills.find(k => k.fx === fx && p.bond >= k.at); },
    // còn chỗ cho loại này (góc mèo, chuồng chó, lồng chim) và còn chỗ trong nhà
    freeFor(type) { return this.room > 0 && this.list.filter(p => this.typeOf(p) === type).length < D().slots[type].n; },
    get mouser() { return this.list.some(p => this.fx(p, 'mouse')); },
    // sáo, vẹt biết nói: một câu ngẫu nhiên, không biết thì null
    talk(p) { return this.fx(p, 'talk') ? U.pick(D().talk) : null; },

    // ----- Có thêm thú cưng -----
    canBuy(kind) {
      const k = this.kind(kind);
      if (!k.price) return { ok: false, why: 'Không bán, chờ nó theo về' };
      if (this.room <= 0) return { ok: false, why: 'Nhà chật rồi (tối đa ' + this.max + ' con)', lock: true };
      if (k.kind === 'ca' && this.has(kind)) return { ok: false, why: 'Đang nuôi rồi', lock: true };
      const slot = D().slots[k.kind];
      if (!this.freeFor(k.kind)) return { ok: false, why: 'Nhà này chỉ có chỗ cho ' + slot.n + ' ' + slot.word, lock: true };
      if (k.tier > H().tier) return { ok: false, why: 'Cần ' + DTC.data.home.tiers[k.tier].name.toLowerCase(), lock: true };
      if (k.need && DTC.Home.level(k.need.id) < k.need.lv) return { ok: false, why: 'Cần ' + k.need.name + ' (mua ở Mua sắm)', lock: true };
      if (DTC.state.money < k.price) return { ok: false, why: 'Còn thiếu ' + U.money(k.price - DTC.state.money), poor: true };
      return { ok: true };
    },
    buy(kind) {
      const c = this.canBuy(kind);
      if (!c.ok) return c;
      const k = this.kind(kind);
      DTC.Economy.add(-k.price, 'Nhà mình: ' + k.name.toLowerCase(), 'nha.thu');
      return { ok: true, pet: this.add(kind) };
    },
    add(kind) {
      const k = this.kind(kind), h = H(), p0 = kind;
      const used = this.all.map(p => p.name);
      const name = k.names.find(n => !used.includes(n)) || k.names[0];
      const p = { id: 'pet' + (h.petNext = (h.petNext || 0) + 1), kind, name, bond: k.bond, baby: this.babyOk(kind), female: !!k.female || (k.kind !== 'chim' && k.kind !== 'ca' && p0 !== 'rua' && U.chance(0.5)), fixed: false,
        gear: { bed: k.kind === 'chim' || k.kind === 'ca' ? 1 : 0, toy: 0, wear: 0, food: 0 }, since: DTC.state.time.m };
      h.pets.push(p);
      this.note(p);
      DTC.emit('pet:new', { pet: p });
      DTC.Home.checkRank();
      return p;
    },
    rename(p, name) {
      name = String(name || '').trim().slice(0, 14);
      if (!name) return false;
      const b = this.book[p.kind], i = b ? b.names.indexOf(p.name) : -1;
      if (i >= 0 && !b.names.includes(name)) b.names[i] = name;
      p.name = name;
      DTC.emit('pet:change', { pet: p });
      return true;
    },

    // ----- Đồ dùng -----
    gearCheck(p, slot, L) {
      const g = this.gearOf(p)[slot], it = g && g.lv[L], cur = p.gear[slot] || 0;
      if (!it || L <= 0) return { ok: false, why: 'Không có' };
      if (L === cur) return { ok: false, why: 'Đang dùng' };
      if (L < cur) return { ok: false, why: 'Đã có đồ tốt hơn' };
      if (DTC.state.money < this.gearCost(p, slot, L)) return { ok: false, why: 'Còn thiếu ' + U.money(this.gearCost(p, slot, L) - DTC.state.money), poor: true };
      return { ok: true };
    },
    gearRefund(p, slot) {
      const g = this.gearOf(p)[slot], cur = p.gear[slot] || 0;
      return cur > 0 ? Math.round((g.lv[cur].price || 0) * DTC.data.home.resell / 1000) * 1000 : 0;
    },
    gearCost(p, slot, L) { return (this.gearOf(p)[slot].lv[L].price || 0) - this.gearRefund(p, slot); },
    gearBuy(p, slot, L) {
      const c = this.gearCheck(p, slot, L);
      if (!c.ok) return c;
      const g = this.gearOf(p)[slot], cur = p.gear[slot] || 0, back = this.gearRefund(p, slot), price = g.lv[L].price || 0;
      if (price) DTC.Economy.add(-price, 'Nhà mình: ' + g.lv[L].name.toLowerCase() + ' cho ' + p.name, 'nha.thu');
      if (back) DTC.Economy.add(back, 'Bán ve chai: ' + g.lv[cur].name.toLowerCase(), 'nha.thu');
      p.gear[slot] = L;
      DTC.emit('pet:change', { pet: p, slot, lv: L, sang: L - cur });
      DTC.Home.checkRank();
      return { ok: true };
    },
    // Đổi thức ăn (không tốn tiền ngay, tính vào tiền ăn cuối tháng)
    setFood(p, L) { p.gear.food = L ? 1 : 0; DTC.emit('pet:change', { pet: p, slot: 'food' }); DTC.Home.checkRank(); },
    spay(p) {
      if (!p.female || p.fixed || DTC.state.money < D().spay) return false;
      DTC.Economy.add(-D().spay, 'Nhà mình: triệt sản cho ' + p.name, 'nha.thu');
      p.fixed = true;
      DTC.emit('pet:change', { pet: p });
      return true;
    },

    // ----- Thân -----
    dailyGain(p) {
      const B = D().bond, g = p.gear;
      if (!g.bed) return 0;
      const v = B.base + B.perGear * (g.bed + g.toy + g.wear) + (g.food ? B.premium : 0);
      return p.baby ? Math.round(v * D().baby.gain * 10) / 10 : v;
    },

    // ----- Con nhỏ (KICH-BAN-THU-CUNG.md Bước B3) -----
    babyOk(kind) { const B = D().baby; return B.types.includes(this.kind(kind).kind) || B.kinds.includes(kind); },
    growIn(p) { return p.baby ? Math.max(0, p.since + D().baby.months - DTC.state.time.m) : 0; },   // còn mấy tháng nữa lớn
    grow(p) {
      if (!p.baby) return false;
      p.baby = false; p.grewM = DTC.state.time.m;
      const B = D().baby, lines = B.grow[this.typeOf(p)] || B.grow.meo;
      const text = (this.isAway(p) ? B.away : U.pick(lines)).replace('{ten}', p.name);
      DTC.emit('pet:grow', { pet: p, text });
      this.kind(p).skills.forEach((k, i) => { if (p.bond >= k.at) DTC.emit('pet:skill', { pet: p, skill: k, index: i }); });
      DTC.Home.checkRank();
      return true;
    },
    growCheck() { for (const p of this.all.slice()) if (p.baby && this.growIn(p) <= 0) this.grow(p); },
    addBond(p, v) {
      const was = p.bond;
      p.bond = U.clamp(Math.round((p.bond + v) * 10) / 10, 0, D().bond.max);
      if (!p.baby) this.kind(p).skills.forEach((k, i) => { if (was < k.at && p.bond >= k.at) DTC.emit('pet:skill', { pet: p, skill: k, index: i }); });
      if (Math.floor(was) !== Math.floor(p.bond)) { this.note(p); DTC.emit('pet:bond', { pet: p, value: p.bond }); }
      if (was < 100 && p.bond >= 100) DTC.Home.checkRank();
    },
    canPet(p) { return H().petDay[p.id] !== stamp(); },
    pet(p) {
      if (!this.canPet(p)) return false;
      H().petDay[p.id] = stamp();
      this.addBond(p, D().bond.pet);
      const lines = D().petLines[p.kind] || D().petLines[this.kind(p).kind];
      DTC.emit('pet:pet', { pet: p, text: U.pick(lines).replace('{ten}', p.name) });
      return true;
    },

    // ----- Tiền, Sang -----
    foodOf(p) { return this.kind(p).food * (p.gear.food ? 2 : 1); },
    get food() { return this.list.reduce((n, p) => n + this.foodOf(p), 0); },
    sangOf(p) {
      const g = p.gear, S = D().sang;
      const fx = p.baby ? 0 : this.kind(p).skills.reduce((n, k) => n + (k.fx === 'sang' && p.bond >= k.at ? k.v || 0 : 0), 0);
      return S.each + g.bed + g.toy + g.wear + (g.food ? 1 : 0) + fx + (this.wearing(p) ? this.SW.sang : 0);
    },
    get sang() { return this.list.reduce((n, p) => n + this.sangOf(p), 0); },

    // ----- Mỗi ngày / mỗi tháng -----
    day() {
      if (!H()) return;
      const maid = DTC.Helpers.petBond;                                   // dì Hai cho ăn, chơi với thú cưng
      for (const p of this.list) { const v = this.dailyGain(p) + maid; if (v) this.addBond(p, v); }
      const h = H(), m = DTC.state.time.m, S = DTC.Situations;
      // Mèo cam theo về: đã về nhà mình, từ tháng thứ 2, chưa có mèo cam, còn chỗ
      if (h.met && m >= 1 && h.cat.next <= m && !this.owns('meo-cam') && !h.cat.gone && this.freeFor('meo') && !S.waiting('nha-meo-cam') && DTC.state.time.day >= 3) {
        h.cat.next = 999;
        S.schedule('nha-meo-cam', null, null, DTC.state.time.day + U.rand(0.3, 0.6));
      }
    },
    month() {
      if (!H()) return;
      const h = H(), m = DTC.state.time.m, S = DTC.Situations, t0 = () => U.int(4, 24) + U.rand(0.2, 0.6);
      // Con nhỏ đủ tháng thì lớn
      this.growCheck();
      // Đồ theo mùa: vào mùa thì con ở nhà mặc lên, thân +3 (một thông báo chung)
      const dressed = this.list.filter(p => this.dress(p));
      if (dressed.length) {
        const w = this.wearing(dressed[0]);
        DTC.emit('pet:dress', { pets: dressed, text: w.on.replace('{ten}', dressed[0].name) + (dressed.length > 1 ? ' (cả ' + dressed.length + ' bé đều có đồ ' + w.season + ', thân +' + this.SW.bond + ')' : ' (thân +' + this.SW.bond + ')') });
        DTC.Home.checkRank();
      }
      // Đang gửi bà Chín: thân tụt (không dưới bondFloor); lâu chưa ghé thì bà nhắn
      const F = D().foster;
      for (const p of this.away) {
        if (m > p.at && p.bond > F.bondFloor) { p.bond = Math.max(F.bondFloor, Math.round((p.bond - F.bondDrop) * 10) / 10); DTC.emit('pet:bond', { pet: p, value: p.bond }); }
        if (!p.reminded && m - (p.seen ?? p.at) >= F.remindAfter) { p.reminded = true; DTC.emit('pet:remind', { pet: p, text: D().fosterLines.remind.replace('{ten}', p.name) }); }
      }
      // Chuột: nhà cũ, chưa có mèo bắt chuột. Tháng trước đặt bẫy thì chắc chắn lại bị
      if (h.met && !this.mouser && (h.cat.trap === m || U.chance(D().mouse.chance)) && !S.waiting('nha-chuot')) S.schedule('nha-chuot', null, null, t0());
      else if (this.mouser && U.chance(0.4)) h.cat.mouseNews = m;          // mèo bắt chuột đem khoe (chỉ là chữ ở thẻ thú cưng)
      // Thú cưng làm thân với xóm (kỹ năng 'xom'): mỗi con +1 đầu tháng, tới mức cap
      if (m > 0) for (const p of this.list) {
        const k = this.fx(p, 'xom');
        if (k && (!k.need || DTC.Home.level(k.need.id) >= k.need.lv) && DTC.Home.xom < (k.cap || 100)) { DTC.Home.addXom(1); DTC.emit('pet:xom', { pet: p, skill: k }); }
      }
      // Cá mà hồ / bể bị dẹp, bán: gửi ông Tám nuôi giùm
      for (const p of this.list.slice()) {
        const k = this.kind(p);
        if (k.kind === 'ca' && k.need && DTC.Home.level(k.need.id) < k.need.lv) { h.pets = h.pets.filter(q => q !== p); DTC.emit('pet:gone', { pet: p, text: p.name + ' không còn ' + k.need.name + ' để ở, ông Tám đem về nuôi giùm.' }); }
      }
      // Anh Lộc cho chó con: từ Chương 2, một lần
      if (h.met && DTC.Chapters.n >= 2 && h.cat.puppy == null && !S.waiting('nha-cho-con')) { h.cat.puppy = m; S.schedule('nha-cho-con', null, null, t0()); }
      // Bà Chín cho con rùa: Thân xóm từ 60, chưa có rùa
      if (h.met && DTC.Home.xom >= 60 && !this.has('rua') && (h.cat.rua ?? 0) <= m && !S.waiting('nha-rua')) { h.cat.rua = 999; S.schedule('nha-rua', null, null, t0()); }
      // Thi chim: có chim, mỗi quý
      if (this.bird && m - (h.cat.last ?? -99) >= D().contest.every && m - this.bird.since >= 1 && !S.waiting('nha-thi-chim')) {
        h.cat.last = m;
        S.schedule('nha-thi-chim', null, null, t0());
      }
    },

    // ----- Tình huống -----
    sitEffect(e, who, ctx) {
      if (!e.pet) return false;
      const h = H(), m = DTC.state.time.m;
      if (e.pet === 'adopt') {
        const type = this.typeOf(e.kind);
        if (this.freeFor(type) && (type === 'cho' || !this.owns(e.kind))) {
          const p = this.add(e.kind); h.lastNew = p.id;
          ctx.result = e.ok ? e.ok.replace('{pet:moi}', p.name)
            : 'Bé mèo được đặt tên ' + p.name + ' (đổi tên trong thẻ thú cưng). Bà Chín mừng: “Có chủ rồi nha mèo!” (Thân xóm +2) Mua cho nó cái nệm thì nó mới chịu thân.';
        }
        else ctx.result = e.full || 'Nhà chật rồi, bà Chín nhận nuôi giùm. Lâu lâu nó vẫn qua chơi.';
      } else if (e.pet === 'ruaLater') h.cat.rua = m + 3;
      else if (e.pet === 'later') h.cat.next = m + 2;
      else if (e.pet === 'trap') h.cat.trap = m + 1;
      else if (e.pet === 'wantCat') { if (!this.owns('meo-cam') && !h.cat.gone && h.cat.next > m + 1) h.cat.next = m + 1; }
      else if (e.pet === 'contest') {
        const b = this.bird, C = D().contest;
        if (!b) { ctx.result = 'Ủa, con chim đâu rồi? Thôi ngồi uống cà phê với ông Tám.'; return true; }
        const win = U.chance(C.base + C.perBond * b.bond + (this.fx(b, 'contest') ? 0.25 : 0));
        DTC.Home.addXom(win ? C.win : C.lose);
        this.addBond(b, 3);
        DTC.emit('pet:contest', { pet: b, win });                            // thành tựu (achieve.js)
        ctx.result = win ? b.name + ' hót át cả xóm, đoạt giải nhì! Ông Tám vỗ vai: “Chim nhà con lửa ghê!” (Thân xóm +' + C.win + ')'
          : b.name + ' run run không chịu hót. Ông Tám cười: “Lần đầu ra hội mà, nuôi thêm đi con.” (Thân xóm +' + C.lose + ')';
      }
      return true;
    },
    // Chữ trong tình huống: {pet:moi} tên con mới nhận, {pet:chim} tên chim, {pet:goiY} gợi ý
    text(f) {
      if (f === 'moi') { const p = this.get(H().lastNew); return p ? p.name : 'Mướp'; }
      if (f === 'chim') { const b = this.bird; return b ? b.name : 'chim'; }
      if (f === 'goiY') return this.cats.length ? 'Ráng chăm cho mèo thân hơn (thân 50 là nó bắt chuột).'
        : 'Mèo ta ngoài chợ có 300k (nút Thú cưng), hay chờ bé mèo cam trong xóm hay lảng vảng quanh nhà…';
      return '';
    },
  });
})();
