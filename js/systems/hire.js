// Tìm người làm (KICH-BAN-TUYEN-NGUOI.md). Số liệu: data/hire.js. Bảng: js/ui/hire-panel.js.
//   Vị trí: 'tiem' (người trông tiệm tạp hoá, js/systems/shop.js giữ ở state.shop.staff) và 4 vị trí dãy trọ Chương 3 (js/systems/staff.js).
//   Bấm Tìm người, chọn kênh (tốn tiền tuỳ kênh) → vài ngày sau người xin việc tới, đợi 2 ngày. Gặp: Nhận / Trả giá / Cho về.
//   Người quen ★ (bé Ngân, anh Phát, chú Bốn, chị Út, anh Khánh) tới trước lần đầu tìm người cho vị trí của họ; sau đó thỉnh thoảng quay lại.
//   Thợ sửa: ông Năm đang ở trọ và đã dạy sửa đồ thì tới xin làm trước.
// Người (person): { pid, role, name, call, self (xưng), gender, age, look, tier (0–3), mood, trait, wage, known, nam, intro, vibe, sour }
//   Bước 3: làm đủ tháng thì lên bậc, xin lương mới (tn-len-bac) · Tập sự xin tiền học (tn-hoc-nghe) · chú Hai rủ người giỏi (tn-bi-gianh)
//   · nhờ người quen thì chú Bảy dắt cháu tới (tn-gioi-thieu) · người bị trả giá (sour) dễ nghỉ · nét riêng có tác dụng (fx…).
//   Người đang làm có thêm: lvM (tháng nhận / lên bậc lần trước), hoc, poached, sourUntil, quitAt (người trông tiệm cũng vậy).
// state.hire = { seq, hunts: { vị trí: { ch, at: [lúc tới] } }, cands: [người + { arrive, leaveAt, ch, refer }], met: { người quen: true },
//                sub: { role, pid, kind } (người tình huống tn-… đang nói tới), refer: { vị trí: true }, abs: true,
//                old: [người làm quán khu đã bán + { oldRole, from (dãy), shop (tên quán), m }] (KICH-BAN-BAN-DAY.md Bước 3) }
//   Lúc tới / lúc về tính theo ngày liên tục cả ván (Hire.now() = tháng × 30 + ngày + phần ngày), không theo ngày trong tháng:
//   trước bản 0.5.1 tìm người mấy ngày cuối tháng thì người hẹn "ngày 31, 32" không bao giờ tới, tin tìm người treo mãi (afterLoad sửa ván cũ).
// Chương 4 (nhiều dãy, Bước 3B): mỗi dãy 4 vị trí riêng (state.staff nằm trong phần riêng của dãy). Tìm người cho dãy nào thì người
//   xin việc tới dãy đó: hunts theo khoá key(role) ('quanly' ở hẻm 47, 'dh:quanly' ở dãy khác; trông tiệm luôn 'tiem'), hunt.prop,
//   cand.prop; cands(role) chỉ người của dãy đang đứng (trông tiệm: mọi nơi); take() chạy trên dãy của người đó.
//   Người quen ★ đang làm ở dãy nào cũng tính là bận (employed), khỏi tới xin hai chỗ.
// Quán theo khu (KICH-BAN-QUAN.md Bước 2): vị trí 'q-muc' / 'q-thu' / 'q-don' (isQ) giữ ở state.quan.staff (js/systems/quan-staff.js),
//   người xin việc tới đợi trong quán (vẽ ở js/gfx/quan-scene.js, không đứng ở cổng dãy), bảng Người làm mở từ quán chỉ hiện ba việc này.
// Cà phê sách (Bước 6C): vị trí 'c-thu' / 'c-pha' / 'c-phuc' / 'c-don' giữ ở state.cafe.staff (js/systems/cafe-staff.js), người xin việc đứng đợi trước quán
//   (js/gfx/cafe-scene.js). shopOf(role) gom quán theo tiền tố mã ('q-' / 'c-' / 'v-'); isQ = mọi vị trí quán theo khu.
// Căn tin văn phòng (Bước 7C): 'v-thu' / 'v-bar' / 'v-bep' / 'v-don' ở state.cantin.staff (js/systems/cantin-staff.js); Bếp mở khi có bếp (staff.roleOpen);
//   kênh tìm ra người giỏi dễ hơn (rollTier dời data/cantin.js staff.hireShift điểm Tập sự sang Giỏi / Cao thủ).
// Quán ốc chú Hai (KICH-BAN-QUAN-OC.md Bước 3): 'o-ban' / 'o-don' / 'o-nuong' / 'o-bep' ở state.oc.staff (js/systems/oc-staff.js), chỉ khi hùn;
//   người xin việc đứng đợi trên vỉa hè quán (js/gfx/oc-scene.js), sổ tiền dãy Trọ Xanh.
// Sự kiện: hire:change · hire:arrive { cand } · hire:leave { cand } · hire:take { cand, role, sour } · hire:up { role, person }
(function () {
  const U = DTC.util;
  const D = () => DTC.data.hire;
  const S = () => DTC.state.hire;
  const DAYS = () => DTC.CONFIG.time.daysPerMonth;
  const now = () => DTC.state.time.m * DAYS() + DTC.state.time.day + DTC.state.time.t;   // ngày liên tục cả ván
  const r50k = n => Math.round(n / 50000) * 50000;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  const Pr = () => DTC.Props;
  const home = () => (Pr() ? Pr().home : 'hem47');
  // Người làm quán theo khu: tiền tố mã vị trí → mô-đun người làm, mô-đun quán, tên quán, nhóm bảng Người làm
  //   'q-' quán cơm KCN (js/systems/quan-staff.js) · 'c-' cà phê sách Làng ĐH (js/systems/cafe-staff.js, Bước 6C)
  const SHOPS = {
    'q-': () => ({ staff: DTC.QuanStaff, shop: DTC.Quan, label: 'quán cơm', group: 'quan' }),
    'c-': () => ({ staff: DTC.CafeStaff, shop: DTC.Cafe, label: 'cà phê sách', group: 'cafe' }),
    'v-': () => ({ staff: DTC.CantinStaff, shop: DTC.Cantin, label: 'căn tin', group: 'cantin' }),
    'o-': () => ({ staff: DTC.OcStaff, shop: DTC.Oc, label: 'quán ốc', group: 'oc' }),
  };
  const shopOf = role => (typeof role === 'string' && SHOPS[role.slice(0, 2)] ? SHOPS[role.slice(0, 2)]() : null);
  const isQ = role => !!shopOf(role);
  const groupOf = role => (shopOf(role) ? shopOf(role).group : 'day');
  // Dãy của vị trí (trông tiệm: hẻm 47) và khoá hunts
  const propOf = role => { const sh = shopOf(role); return sh ? (sh.shop.own ? sh.shop.data.prop : home()) : role === 'tiem' || !Pr() || !Pr().ready ? home() : Pr().cur; };
  const key = (role, prop = propOf(role)) => (prop === home() ? role : prop + ':' + role);
  const candProp = c => c.prop || home();

  function pickW(list, ws) {
    const sum = ws.reduce((a, b) => a + b, 0);
    let r = U.random() * sum;
    for (let i = 0; i < list.length; i++) { r -= ws[i]; if (r <= 0) return list[i]; }
    return list[list.length - 1];
  }

  DTC.module('Hire', {
    newGame(s) { s.hire = { seq: 1, hunts: {}, cands: [], met: {}, sub: null, refer: {}, abs: true, old: [] }; },
    afterLoad(s) {
      if (!s.hire) this.newGame(s);
      if (!s.hire.refer) s.hire.refer = {};
      if (s.hire.sub === undefined) s.hire.sub = null;
      if (!s.hire.old) s.hire.old = [];
      if (!s.hire.abs) this.toAbs(s);
      // Ván cũ: người đang làm là người quen thì coi như đã gặp
      const met = s.hire.met;
      if (s.shop && s.shop.staff) met.ngan = true;
      if (s.staff) for (const x of Object.values(s.staff.list)) if (x.known) met[x.known] = true;
    },
    init() {
      DTC.on('tenant:out', ({ tenant }) => {             // ông Năm dọn đi: thôi xin làm
        if (!this.ready || !tenant.special || tenant.special.id !== 'nam') return;
        const n = S().cands.length;
        S().cands = S().cands.filter(c => !c.nam);
        if (S().cands.length !== n) DTC.emit('hire:change', {});
      });
      DTC.on('month:start', () => this.month());
      DTC.on('day:start', () => this.oldCheck());
      DTC.on('prop:change', () => this.oldCheck());
    },
    get ready() { return !!(DTC.state && DTC.state.hire); },
    now,
    // Ván trước 0.5.1: lúc tới / lúc về ghi theo ngày trong tháng → đổi sang ngày liên tục.
    //   Hẹn quá cuối tháng (kẹt, không bao giờ tới) thì cho tới trong vài giờ nữa; người đứng chờ kẹt thì đợi lại 2 ngày.
    toAbs(s) {
      const h = s.hire, days = DTC.CONFIG.time.daysPerMonth, base = s.time.m * days, n = base + s.time.day + s.time.t;
      const late = x => x >= days + 1;
      for (const hu of Object.values(h.hunts || {})) hu.at = hu.at.map((x, i) => (late(x) ? n + 0.2 + i * 0.15 : base + x)).sort((a, b) => a - b);
      for (const c of h.cands || []) {
        c.arrive = base + Math.min(c.arrive, s.time.day + s.time.t);
        c.leaveAt = late(c.leaveAt) ? n + D().wait : base + c.leaveAt;
      }
      h.abs = true;
    },

    // ----- Vị trí -----
    role(id) { return D().roles.find(r => r.id === id); },
    isQ,
    shopOf,
    groupOf,
    staffOf(id) { const sh = shopOf(id); return sh ? sh.staff : null; },
    roleName(id) { return (this.role(id) || {}).name || id; },
    // Mở chưa: trông tiệm khi tiệm đủ cấp; dãy trọ từ Chương 3
    open(id) { const sh = shopOf(id); return sh ? sh.shop.own && (!sh.staff.roleOpen || sh.staff.roleOpen(id)) : id === 'tiem' ? !!DTC.Shop.canHire : DTC.Staff.on && !!DTC.Staff.info(id); },
    get openRoles() { return D().roles.filter(r => !isQ(r.id) && this.open(r.id)).map(r => r.id); },   // tiệm + dãy trọ (quán: quanRoles / cafeRoles)
    get quanRoles() { return D().roles.filter(r => groupOf(r.id) === 'quan' && this.open(r.id)).map(r => r.id); },
    get cafeRoles() { return D().roles.filter(r => groupOf(r.id) === 'cafe' && this.open(r.id)).map(r => r.id); },
    get cantinRoles() { return D().roles.filter(r => groupOf(r.id) === 'cantin' && this.open(r.id)).map(r => r.id); },
    get ocRoles() { return D().roles.filter(r => groupOf(r.id) === 'oc' && this.open(r.id)).map(r => r.id); },
    // Người đang làm ở vị trí
    worker(id) { const sh = shopOf(id); return sh ? sh.staff.get(id) : id === 'tiem' ? DTC.Shop.staff : DTC.Staff.get(id); },
    baseWage(id) { const sh = shopOf(id); return sh ? sh.staff.info(id).wage : id === 'tiem' ? DTC.data.shop.staff.wage : DTC.Staff.info(id).wage; },
    // Việc người đó làm (bảng, thẻ phỏng vấn) · ngoại hình người đang làm · lương những ngày đã làm · cho nghỉ
    fxLines(id) { const sh = shopOf(id); return sh ? sh.staff.fx(id) : id === 'tiem' ? ['Tự tính tiền cho khách, ghi sổ / mặc cả theo lời dặn'] : DTC.Staff.info(id).fx; },
    lookOf(id) { const w = this.worker(id); return isQ(id) ? w && w.look : id === 'tiem' ? (w && w.look) || DTC.Looks.fixed(DTC.data.shop.staff.look) : DTC.Staff.lookOf(id); },
    wageFor(id, n) { const sh = shopOf(id); return sh ? sh.staff.wageFor(id, n) : id === 'tiem' ? DTC.Shop.wageFor(n) : DTC.Staff.wageFor(id, n); },
    fireWorker(id, why) { const sh = shopOf(id); return sh ? sh.staff.fire(id, why) : id === 'tiem' ? DTC.Shop.fire() : DTC.Staff.fire(id, why); },
    tier(n) { return D().tiers[Math.max(0, Math.min(D().tiers.length - 1, n | 0))]; },
    eff(n) { return n == null ? 1 : this.tier(n).eff; },
    stars(n) { return '★'.repeat(this.tier(n).star); },
    trait(id) { return D().traits.find(t => t.id === id) || null; },
    mood(id) { return DTC.data.staff.moods.find(m => m.id === id) || DTC.data.staff.moods[1]; },
    say(p, text) { return String(text || '').replace(/\{toi\}/g, p.self).replace(/\{Toi\}/g, cap(p.self)).replace(/\{Ten\}/g, cap(p.call)).replace(/\{ten\}/g, p.call); },

    // ----- Sinh người -----
    // Người quen ★ của vị trí (bậc Lành nghề, tính cách bốc ngẫu nhiên)
    knownPerson(role) {
      const r = this.role(role), k = r.known, x = role === 'tiem' ? DTC.data.shop.staff : DTC.data.staff.known[k];
      return {
        pid: 'k-' + k, role, name: x.name, call: x.call, self: x.self, gender: x.gender, age: x.age, look: DTC.Looks.fixed(x.look),
        tier: 1, mood: this.rollMood(), trait: null, wage: this.baseWage(role), known: k, nam: false,
        intro: role === 'tiem' ? x.say : x.intro, note: x.note, vibe: null, sour: false,
      };
    },
    // Ông Năm (người đặc biệt đang ở trọ): xin làm thợ sửa, lương rẻ, chăm chỉ
    namPerson() {
      const t = DTC.Tenants.list().find(o => o.special && o.special.id === 'nam');
      return {
        pid: 'k-nam', role: 'tho', name: 'Năm', call: 'ông Năm', self: 'tui', gender: 'nam', age: t ? t.age : 68,
        look: t ? JSON.parse(JSON.stringify(t.look)) : DTC.Looks.fixed('chuBon'), tier: 1, mood: 'cham', trait: null,
        wage: DTC.data.staff.tho.namWage, known: 'nam', nam: true, intro: DTC.data.staff.nam.intro, note: DTC.data.staff.nam.note, vibe: null, sour: false,
      };
    },
    rollMood() { const M = DTC.data.staff.moods; return pickW(M, M.map(m => m.w)).id; },
    rollTier(ch, role) {
      const c = D().channels.find(x => x.id === ch) || D().channels[0], odds = c.odds.slice();
      if (c.nhomRep && DTC.state.rep >= c.nhomRep) { const m = Math.min(5, odds[0]); odds[0] -= m; odds[2] += m; }
      if (groupOf(role) === 'cantin') { const m = Math.min(DTC.data.cantin.staff.hireShift, odds[0]), a = Math.round(m * 0.6); odds[0] -= m; odds[2] += a; odds[3] += m - a; }   // căn tin: người giỏi dễ tìm hơn
      return pickW([0, 1, 2, 3], odds);
    },
    // Người lạ: tên, tuổi, cách gọi theo tuổi, ngoại hình theo vị trí, bậc, tính cách, nét riêng, lương đòi
    make(role, tier) {
      const r = this.role(role), N = DTC.data.names, gender = U.chance(0.5) ? 'nam' : 'nu';
      const used = new Set([...DTC.Tenants.list().map(t => t.name), ...S().cands.map(c => c.name)]);
      for (const id of D().roles.map(x => x.id)) { const w = this.worker(id); if (w && w.name) used.add(w.name); }
      const pool = N[gender].filter(n => !used.has(n) && n !== 'Ngân');
      const name = U.pick(pool.length ? pool : N[gender]);
      const age = U.int(r.ages[0], r.ages[1]);
      const pre = age < 22 ? 'bé' : age < 40 ? (gender === 'nam' ? 'anh' : 'chị') : age < 56 ? (gender === 'nam' ? 'chú' : 'cô') : (gender === 'nam' ? 'ông' : 'bà');
      const self = pre === 'bé' || pre === 'anh' || pre === 'chị' ? 'em' : pre === 'chú' || pre === 'cô' ? pre : 'tui';
      const look = DTC.Looks.random(r.type, U.random, gender);
      look.gear = r.gear.slice();
      if (age >= 56 || (age >= 48 && U.chance(0.5))) look.hairColor = U.pick(DTC.data.looks.grey);
      const T = this.tier(tier), mood = this.rollMood();
      const traits = D().traits.filter(t => t.roles === 'all' || t.roles.includes(role));
      const trait = traits.length && U.chance(T.trait) ? U.pick(traits).id : null;
      const V = D().vibes, vibe = U.chance(V.mo) ? U.pick(V.khoDoan) : U.pick(V[mood]);
      const p = { pid: 'p' + S().seq++, role, name, call: pre + ' ' + name, self, gender, age, look, tier, mood, trait,
        wage: r50k(this.baseWage(role) * T.wage * (0.95 + U.random() * 0.1)), known: null, nam: false, intro: '', note: '', vibe, sour: false };
      const said = new Set(S().cands.map(c => c.introKey)), lines = D().intro[role].filter(x => !said.has(x));
      p.introKey = U.pick(lines.length ? lines : D().intro[role]);
      p.intro = this.say(p, p.introKey);
      return p;
    },

    // ----- Kênh tìm -----
    channel(id) { return D().channels.find(c => c.id === id); },
    hunt(role) { return this.ready ? S().hunts[key(role)] || null : null; },
    // Người xin việc của dãy đang đứng (trông tiệm: ở hẻm 47, mọi nơi đều thấy trong bảng)
    cands(role) { return this.ready ? S().cands.filter(c => (!role || c.role === role) && (c.role === 'tiem' || isQ(c.role) || candProp(c) === propOf(c.role))) : []; },
    // Người đứng chờ trong cảnh đang đứng (trông tiệm chỉ khi đứng hẻm 47; người xin làm quán đợi trong quán, js/gfx/quan-scene.js)
    get present() { return this.cands().filter(c => !isQ(c.role) && (c.role !== 'tiem' || !Pr() || Pr().atHome)); },
    get quanCands() { return this.cands().filter(c => groupOf(c.role) === 'quan'); },
    get cafeCands() { return this.cands().filter(c => groupOf(c.role) === 'cafe'); },
    get cantinCands() { return this.cands().filter(c => groupOf(c.role) === 'cantin'); },
    get ocCands() { return this.cands().filter(c => groupOf(c.role) === 'oc'); },
    // Người quen ★ đang làm ở đâu đó (tiệm, dãy nào cũng tính)
    employed(k) {
      if (!k) return false;
      const st = DTC.Shop.staff;
      if (st && st.known === k) return true;
      if (DTC.Branch && DTC.Branch.crew.some(c => c.p.known === k)) return true;   // đang chờ theo mình qua dãy mới (bán dãy)
      const ids = Pr() && Pr().ready ? Pr().owned : [home()];
      return ids.some(id => { const part = Pr() ? Pr().of(id) : DTC.state, L = part && part.staff && part.staff.list; return !!L && Object.values(L).some(x => x.known === k); });
    },
    get waiting() { return this.cands().filter(c => !isQ(c.role)).length; },   // chấm đỏ Nâng cấp (quán: quanCands)
    // Số người kênh này đem tới (nhờ người quen: uy tín khu phố cao thì thêm 1)
    count(ch) { const c = this.channel(ch); return c.n + (c.quenHood && DTC.Hood.on && DTC.Hood.rep >= c.quenHood ? 1 : 0); },
    huntCheck(role, ch) {
      const c = this.channel(ch);
      if (!c || !this.open(role)) return { ok: false, why: 'Chưa mở' };
      if (this.hunt(role)) return { ok: false, why: 'Đang tìm' };
      if (c.ch && DTC.state.chapter.n < c.ch) return { ok: false, why: 'Mở từ Chương ' + c.ch, lock: true };
      if (DTC.state.money < c.cost) return { ok: false, why: 'Thiếu tiền' };
      return { ok: true };
    },
    startHunt(role, ch) {
      const ok = this.huntCheck(role, ch);
      if (!ok.ok) return ok;
      const c = this.channel(ch), n0 = now(), at = [];
      if (c.cost) DTC.Economy.add(-c.cost, 'Tìm người ' + this.roleName(role).toLowerCase() + (isQ(role) ? ' ' + shopOf(role).label : '') + ': ' + c.name.toLowerCase(), this.roleCat(role), false, isQ(role) ? propOf(role) : null);
      for (let i = 0; i < this.count(ch); i++) {
        // Tới ban ngày: ngày thứ mấy theo kênh, giờ trong khoảng sáng tới chiều
        let d = Math.floor(n0 + c.days[0] + U.random() * (c.days[1] - c.days[0])), t = d + 0.1 + U.random() * 0.5;
        if (ch === 'trungtam') t = Math.floor(n0) + 1 + 0.12 + i * 0.08;
        while (t <= n0) t += 1;
        at.push(t);
      }
      at.sort((a, b) => a - b);
      S().hunts[key(role)] = { ch, at, role, prop: propOf(role) };
      DTC.emit('hire:change', { role });
      return { ok: true };
    },

    // ----- Người xin việc tới / về -----
    update() {
      if (!this.ready) return;
      const st = S(), n = now();
      for (const [k, h] of Object.entries(st.hunts)) {
        const role = h.role || k.split(':').pop(), prop = h.prop || home();
        while (h.at.length && h.at[0] <= n) {
          h.at.shift();
          if (Pr() && Pr().ready && Pr().has(prop)) Pr().run(prop, () => this.arrive(role, h.ch));
        }
        if (!h.at.length) { delete st.hunts[k]; DTC.emit('hire:change', { role }); }
      }
      const gone = st.cands.filter(c => c.leaveAt <= n);
      if (gone.length) {
        st.cands = st.cands.filter(c => c.leaveAt > n);
        for (const c of gone) { this.lost(c); DTC.emit('hire:leave', { cand: c }); }
        DTC.emit('hire:change', {});
      }
    },
    arrive(role, ch) {
      if (!this.open(role)) return null;
      const st = S(), r = this.role(role), w = this.worker(role);
      const busy = k => (w && w.known === k) || st.cands.some(c => c.known === k) || this.employed(k);
      let p = null;
      if (role === 'tho' && DTC.Staff.namHere() && !st.met.nam && !busy('nam')) p = this.namPerson();
      else if (r.known && !st.met[r.known] && !busy(r.known)) p = this.knownPerson(role);
      else if (r.known && st.met[r.known] && !busy(r.known) && U.chance(0.2)) p = this.knownPerson(role);   // người quen thỉnh thoảng quay lại
      else p = this.make(role, this.rollTier(ch, role));
      if (p.known) st.met[p.known] = true;
      // Nhờ người quen mà khu phố quý mình: chú Bảy dắt cháu tới (mỗi vị trí một lần), có tình huống riêng
      const RF = D().refer, refer = !p.known && !isQ(role) && ch === 'quen' && DTC.Hood.on && DTC.Hood.rep >= RF.hood && !st.refer[role] && !this.sitBusy && U.chance(RF.chance);
      if (refer) {
        p = this.make(role, U.chance(0.5) ? 1 : 2);
        p.intro = this.say(p, 'Chú Bảy là chú ruột {toi}. Chú dặn làm đàng hoàng, {toi} hứa không làm chú mất mặt.');
        st.refer[role] = true;
      }
      const n = now(), c = Object.assign(p, { arrive: n, leaveAt: n + D().wait, ch, refer: refer ? 'chuBay' : null, prop: propOf(role) });
      st.cands.push(c);
      if (refer) this.ask('tn-gioi-thieu', { role, pid: c.pid }, DTC.state.time.day + DTC.state.time.t + 0.02);   // tình huống: ngày trong tháng
      DTC.emit('hire:arrive', { cand: c });
      DTC.emit('hire:change', { role });
      return c;
    },

    // ----- Người quen cũ (bán dãy: người làm quán khu đó nghỉ, mở quán khác thì tới xin trước) -----
    addOld(list, from) {
      const st = S(), m = DTC.state.time.m;
      for (const x of list) {
        const p = Object.assign({}, x, { oldRole: x.role, from, shop: shopOf(x.role) ? shopOf(x.role).label : 'quán', m });
        for (const k of ['days', 'skipDay', 'goodUntil', 'quitAt', 'tired', 'off', 'yN', 'studyM', 'lvM', 'hoc', 'poached', 'sourUntil']) delete p[k];
        st.old = (st.old || []).filter(o => o.pid !== p.pid);
        st.old.push(p);
      }
      DTC.emit('hire:change', {});
    },
    get old() { return this.ready ? S().old || [] : []; },
    // Vị trí quán đang trống hợp với người quen cũ o (cùng loại việc trước, rồi loại gần)
    oldRoleFor(o) {
      const O = D().old, k = O.kind[o.oldRole], free = D().roles.map(r => r.id).filter(r => isQ(r) && this.open(r) && !this.worker(r) && !this.hunt(r) && !S().cands.some(c => c.role === r));
      return free.find(r => O.kind[r] === k) || free.find(r => (O.near[k] || []).includes(O.kind[r])) || null;
    },
    // Mỗi ngày / đổi chỗ: người quen cũ thấy quán có chỗ trống thì tới xin (một người một vị trí), quá lâu thì thôi
    oldCheck() {
      if (!this.ready || !S().old || !S().old.length) return;
      const st = S(), m = DTC.state.time.m, keep = DTC.data.props.sell.oldKeep;
      st.old = st.old.filter(o => m - o.m <= keep);
      for (const o of st.old.slice()) {
        const role = this.oldRoleFor(o);
        if (!role) continue;
        const r = this.role(role), T = this.tier(o.tier), n = now();
        const p = Object.assign({}, o, { pid: 'p' + st.seq++, role, wage: r50k(this.baseWage(role) * T.wage), old: true, known: null,
          trait: o.trait && D().traits.some(t => t.id === o.trait && (t.roles === 'all' || t.roles.includes(role))) ? o.trait : null,
          note: 'Hồi trước làm ' + this.roleName(o.oldRole).toLowerCase() + ' ' + o.shop + ' của mình', vibe: null });
        p.intro = this.say(p, D().old.intro.replace('{viecCu}', this.roleName(o.oldRole).toLowerCase()).replace('{quanCu}', o.shop));
        for (const k of ['oldRole', 'from', 'shop', 'm', 'tenant', 'lua']) delete p[k];
        if (r && r.ages) p.age = o.age;
        st.old = st.old.filter(x => x !== o);
        const c = Object.assign(p, { arrive: n, leaveAt: n + D().old.wait, ch: 'quen', refer: null, prop: propOf(role) });
        st.cands.push(c);
        DTC.emit('hire:arrive', { cand: c, old: true });
        DTC.emit('hire:change', { role });
      }
    },

    // ----- Gặp: nhận / trả giá / cho về -----
    cand(pid) { return this.ready ? S().cands.find(c => c.pid === pid) || null : null; },
    drop(pid) { S().cands = S().cands.filter(c => c.pid !== pid); DTC.emit('hire:change', {}); },
    takeCheck(c) {
      if (!c || !this.open(c.role)) return { ok: false, why: 'Chưa mở vị trí này' };
      return { ok: true };
    },
    // Nhận người (có người cũ thì người cũ nghỉ, nhận lương những ngày đã làm)
    take(pid, wage, sour) {
      const c0 = this.cand(pid);
      if (c0 && c0.role !== 'tiem' && !isQ(c0.role) && Pr() && Pr().ready && Pr().has(candProp(c0)) && candProp(c0) !== Pr().cur) return Pr().run(candProp(c0), () => this.take(pid, wage, sour));
      const c = this.cand(pid), ok = this.takeCheck(c);
      if (!ok.ok) return ok;
      const p = Object.assign({}, c, { wage: wage || c.wage, sour: !!sour });
      for (const k of ['arrive', 'leaveAt', 'ch', 'vibe', 'introKey', 'refer', 'prop']) delete p[k];
      const m = DTC.state.time.m;
      Object.assign(p, { lvM: m, hoc: false, poached: false, quitAt: null, sourUntil: sour ? m + D().sour.months : null });
      if (this.worker(c.role)) this.fireWorker(c.role);
      const res = isQ(c.role) ? shopOf(c.role).staff.hire(c.role, p) : c.role === 'tiem' ? { ok: DTC.Shop.hire(p) } : DTC.Staff.hire(c.role, p);
      if (!res.ok) return res;
      this.drop(pid);
      // Quen hẻm: nhận người hẻm quý thì khu phố khen
      if (p.trait === 'quen-hem' && DTC.Hood.on) DTC.Hood.shift(D().fx.hood, 'nhận ' + p.call + ' (quen hẻm) làm ' + this.roleName(c.role).toLowerCase());
      DTC.emit('hire:take', { cand: c, role: c.role, sour: !!sour });
      return { ok: true, person: p };
    },
    // Trả giá −10%: chịu (vui) · không chịu mà vẫn làm (hơi buồn) · bỏ về
    haggle(pid) {
      const c = this.cand(pid), H = D().haggle;
      if (!c) return { ok: false };
      const wage = r50k(c.wage * (1 - H.pct));
      if (U.chance(H.yes)) return Object.assign(this.take(pid, wage, false), { result: 'yes', wage });
      if (U.chance(H.stay)) return Object.assign(this.take(pid, wage, true), { result: 'sour', wage });
      this.drop(pid);
      this.lost(c);
      DTC.emit('hire:leave', { cand: c, haggle: true });
      return { ok: true, result: 'leave' };
    },
    dismiss(pid) { const c = this.cand(pid); if (c) { this.drop(pid); this.lost(c); } return !!c; },
    // Cháu chú Bảy không được nhận (cho về / trả giá bỏ về / đợi lâu về): chú hơi phật lòng
    lost(c) {
      if (c.refer !== 'chuBay' || !DTC.Hood.on) return;
      DTC.Hood.addClose('chuBay', -D().refer.sulk);
      DTC.emit('hire:sulk', { cand: c });
    },

    // ----- Nét riêng có tác dụng (người đó đang làm hôm nay) -----
    traitOn(role, id) {
      if (isQ(role)) { const x = shopOf(role).staff.get(role); return !!x && x.trait === id; }
      if (role === 'tiem') { const st = DTC.Shop.staff; return !!st && st.trait === id; }
      return DTC.Staff.has(role) && DTC.Staff.get(role).trait === id;
    },
    // Quản lý nói tiếng Anh: người xem nước ngoài chịu giá cao hơn chút (Viewing.maxPrice)
    viewerMul(v) { return v && v.type === 'nuoc-ngoai' && this.traitOn('quanly', 'tieng-anh') ? D().fx.foreign : 1; },
    // Người trông tiệm khéo miệng: khách ít mặc cả (shop-scene)
    get haggleMul() { return this.traitOn('tiem', 'kheo-mieng') ? D().fx.haggle : 1; },
    // Thợ biết sửa điện: đèn, quạt hư sửa không tốn tiền (Staff.bonTick)
    freeFix(kindId) { return this.traitOn('tho', 'sua-dien') && D().fx.electric.includes(kindId); },

    // ----- Mỗi tháng: lên bậc, xin học, bị giành, buồn thì dễ nghỉ -----
    get sitBusy() { const Sit = DTC.Situations; return ['tn-len-bac', 'tn-hoc-nghe', 'tn-bi-gianh', 'tn-gioi-thieu'].some(id => Sit.waiting(id)); },
    ask(id, sub, at) { S().sub = sub; DTC.Situations.schedule(id, null, null, at); },
    workers() { return D().roles.map(r => r.id).filter(id => this.open(id) && this.worker(id)); },
    month() {
      if (!this.ready) return;
      const s = DTC.state, m = s.time.m, from = Math.max(3, s.time.day + 1), G = D().grow;
      for (const id of this.workers()) {
        const x = this.worker(id);
        if (x.lvM == null) x.lvM = x.since != null ? x.since : m;
        if (x.sourUntil != null && m >= x.sourUntil) { x.sour = false; x.sourUntil = null; }
        if (x.sour && x.quitAt == null && U.chance(D().sour.monthly)) x.quitAt = m;   // buồn vì bị bớt lương: có tháng nghỉ ngang
      }
      if (this.sitBusy) return;
      const at = () => U.int(from, 24) + 0.45;
      // Lên tay nghề (ông Năm không tính, Cao thủ thì thôi)
      for (const id of this.workers()) {
        const x = this.worker(id);
        if (x.nam || x.tier >= D().tiers.length - 1 || x.quitAt != null) continue;
        if (m - x.lvM >= (G.months[x.mood] || G.months.thuong)) { this.ask('tn-len-bac', { role: id }, at()); return; }
      }
      // Tập sự xin tiền đi học
      const ST = D().study;
      const learner = this.workers().find(id => { const x = this.worker(id); return x.tier === 0 && !x.hoc && x.quitAt == null && m - (x.since != null ? x.since : m) >= ST.after; });
      if (learner && U.chance(ST.chance)) { this.ask('tn-hoc-nghe', { role: learner }, at()); return; }
      // Trọ Xanh đang cạnh tranh: chú Hai rủ người giỏi qua làm
      const P = D().poach;
      if (DTC.Rival.open && !DTC.Rival.om && DTC.Rival.mode === 'canh') {
        const good = this.workers().find(id => { const x = this.worker(id); return !isQ(id) && !x.nam && !x.poached && x.tier >= P.minTier && x.quitAt == null && m - (x.since != null ? x.since : m) >= P.minMonths; });
        if (good && U.chance(P.chance)) { this.worker(good).poached = true; this.ask('tn-bi-gianh', { role: good }, at()); }
      }
    },
    // Lương xin khi lên bậc (người dùng chọn 17/12/2026: người mình tự dạy lên thì xin nhẹ hơn thuê người giỏi sẵn):
    //   lương đang trả + share × (lương thường bậc mới − lương thường bậc cũ), ít nhất raise × lương đang trả
    upWage(role) {
      const x = this.worker(role), G = D().grow, base = this.baseWage(role) * (x.tenantMul || 1);   // người thuê phụ quán: lương rẻ
      const gap = base * (this.tier(x.tier + 1).wage - this.tier(x.tier).wage);
      return Math.max(r50k(x.wage + gap * G.share), r50k(x.wage * G.raise));
    },
    // Ai đang được nói tới trong tình huống tn-…
    get subject() {
      const sub = this.ready && S().sub;
      if (!sub) return null;
      return sub.pid ? this.cand(sub.pid) : this.worker(sub.role);
    },
    get subjectLook() { const p = this.subject; return p ? (p.nam ? DTC.Staff.lookOf('tho') : p.look) : DTC.Looks.fixed('chuBay'); },
    // Người đang làm nghỉ ngay (bị giành): trả lương ngày đã làm
    quitNow(role, why) {
      if (role === 'tiem') { const st = DTC.Shop.staff, call = st && st.call; if (DTC.Shop.fire()) DTC.emit('staff:quit', { id: role, call, why }); }
      else this.fireWorker(role, why);
    },
    roleCat(role) { return isQ(role) ? 'quan' : role === 'tiem' ? 'tiem' : 'nguoiLam'; },

    // { tn: 'up' | 'noUp' | 'hoc' | 'noHoc' | 'giu' | 'noiChuyen' | 'thaDi' | 'nhanChau' | 'xemDa' }
    sitEffect(e, who, ctx) {
      if (!e.tn) return false;
      const st = S(), sub = st.sub, m = DTC.state.time.m;
      if (!sub) return true;
      const x = sub.pid ? this.cand(sub.pid) : this.worker(sub.role);
      if (!x) return true;
      const G = D().grow, P = D().poach;
      switch (e.tn) {
        case 'up': {
          x.wage = this.upWage(sub.role); x.tier = Math.min(D().tiers.length - 1, x.tier + 1); x.lvM = m;
          x.sour = false; x.sourUntil = null;
          DTC.emit('hire:up', { role: sub.role, person: x });
          break;
        }
        case 'noUp': {
          x.lvM = m;
          if (U.chance(x.sour ? G.sourQuit : G.quit)) { x.quitAt = m; ctx.result = cap(x.call) + ' im lặng một hồi: “Vậy cuối tháng ' + x.self + ' xin nghỉ.”'; }
          else ctx.result = cap(x.call) + ' gật đầu: “Dạ, vậy cũng được.” Mà mặt hơi buồn.';
          break;
        }
        case 'hoc': {
          DTC.Economy.add(-D().study.cost, 'Tiền học nghề cho ' + x.call, this.roleCat(sub.role));
          x.hoc = true; x.lvM -= D().study.cut;
          break;
        }
        case 'noHoc': x.hoc = true; break;
        case 'giu': x.wage = r50k(x.wage * (1 + P.raise)); x.sour = false; x.sourUntil = null; break;
        case 'noiChuyen': {
          const stay = U.chance(m - (x.since != null ? x.since : m) >= P.talkMonths ? P.talkStay : P.talkStayNew);
          if (stay) ctx.result = cap(x.call) + ' cười: “Anh chủ đối với ' + x.self + ' tốt vậy, ' + x.self + ' đâu có đi.”';
          else { ctx.result = cap(x.call) + ' cúi đầu: “' + cap(x.self) + ' xin lỗi anh chủ, nhà cần tiền quá.” Rồi dọn đồ qua Trọ Xanh.'; this.quitNow(sub.role, 'gianh'); }
          break;
        }
        case 'thaDi': this.quitNow(sub.role, 'gianh'); break;
        case 'nhanChau': {
          const r = this.take(sub.pid);
          if (r.ok && DTC.Hood.on) DTC.Hood.addClose('chuBay', D().refer.close);
          break;
        }
        case 'xemDa': break;
      }
      st.sub = null;
      DTC.emit('hire:change', { role: sub.role });
      return true;
    },
    // Chữ cho tình huống: {tn:ten|Ten|toi|viec|lam|bac|sao|moi|cu|thang|gia|giu|hoc}
    text(f) {
      const st = S(), sub = st.sub, x = this.subject;
      if (!sub || !x) return '';
      const m = DTC.state.time.m, P = D().poach, up = sub.pid ? x.tier : Math.min(D().tiers.length - 1, x.tier + 1);
      const upFor = !sub.pid && f !== 'cu' ? this.tier(x.tier + 1) : this.tier(x.tier);
      switch (f) {
        case 'ten': return x.call;
        case 'Ten': return cap(x.call);
        case 'toi': return x.self;
        case 'viec': return this.roleName(sub.role).toLowerCase();
        case 'lam': return sub.role === 'tiem' ? 'trông tiệm' : 'làm ' + this.roleName(sub.role).toLowerCase() + (isQ(sub.role) ? ' ' + shopOf(sub.role).label : '');
        case 'bac': return (sub.pid ? this.tier(x.tier) : upFor).name;
        case 'sao': return this.stars(up);
        case 'moi': return U.moneyShort(sub.pid ? x.wage : x.tier < D().tiers.length - 1 ? this.upWage(sub.role) : x.wage);
        case 'cu': return U.moneyShort(x.wage);
        case 'thang': return String(Math.max(1, m - (x.since != null ? x.since : m)));
        case 'gia': return U.moneyShort(r50k(x.wage * P.offer));
        case 'giu': return U.moneyShort(r50k(x.wage * (1 + P.raise)));
        case 'hoc': return U.moneyShort(D().study.cost);
      }
      return '';
    },

    // Thử nhanh: người xin việc tới liền (không qua kênh)
    debugArrive(role, ch) { return this.arrive(role, ch || 'nhom'); },
    debugAdd(role, tier) {
      const n = now(), c = Object.assign(this.make(role, tier), { arrive: n, leaveAt: n + D().wait, ch: 'nhom', prop: propOf(role) });
      S().cands.push(c);
      DTC.emit('hire:change', { role });
      return c;
    },
  });
})();
