// Người làm cho dãy trọ (Chương 3 Bước 5). Số liệu + tình huống: data/staff.js. Vẽ: js/gfx/staff-scene.js. Bảng: js/ui/hire-panel.js.
//   Mỗi vị trí một người (id vị trí: quanly, tho, don, baove), tìm người ở js/systems/hire.js (KICH-BAN-TUYEN-NGUOI.md).
//   Quản lý: người xem đợi lâu thì tự cho thuê giá hợp lý; treo máy thì chọn giùm lựa chọn tốt (situation-ui.js hỏi bestChoice).
//   Thợ sửa: hư vặt tự sửa trong giờ làm, rẻ hơn; sửa lớn rẻ hơn (Upkeep.repairPrice). Ông Năm đã dạy sửa đồ thì tới xin làm.
//   Dọn vệ sinh: độ bền hao chậm (Upkeep.monthEnd), người sạch sẽ vui, danh tiếng +0,1 (Upkeep.repBonus).
//   Bảo vệ đêm: Upkeep.guards (mất xe, mất đồ), khỏi gõ cổng (tình huống nightGate), tiệm hết trộm ban đêm (Shop.steal).
//   Tác dụng nhân hiệu quả = bậc tay nghề (data/hire.js tiers eff) × tính cách (chăm chỉ ×1,2 · bình thường · làm biếng ×0,7, có ngày nghỉ không báo).
// state.staff = { list: { vị trí: { người (Hire.make: name, call, self, gender, age, look, tier, mood, trait, wage, known, nam, sour),
//                                    days, since, goodUntil, skipDay, askM, quitAt } }, phatPlus, re, reDone, ask, tetM, bonAt, bonJob }
// Sự kiện: staff:change { id, on } · staff:rent { viewer, tenant, price } · staff:fix { room, kind, cost, who } · staff:quit { id, call, why }
//          · staff:skip { id }   (id = vị trí)
(function () {
  const U = DTC.util;
  const D = () => DTC.data.staff;
  const S = () => DTC.state.staff;
  const now = () => DTC.state.time.day + DTC.state.time.t;
  const days = () => DTC.CONFIG.time.daysPerMonth;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const r10k = n => Math.round(n / 10000) * 10000;

  // Ông Năm (người đặc biệt Chương 3) đang ở và đã dạy chủ trọ sửa đồ: làm thay chú Bốn
  const OLD = { phat: 'quanly', bon: 'tho', ut: 'don', khanh: 'baove' };   // id cũ (trước khi tìm người) → vị trí
  const namHere = () => DTC.Tenants.list().find(t => t.special && t.special.id === 'nam' && t.leavingAt == null) && DTC.state.specials && DTC.state.specials.suaRe;

  DTC.module('Staff', {
    newGame(s) { s.staff = { list: {}, phatPlus: false, re: null, reDone: false, ask: null, tetM: -1, bonAt: -9, bonJob: null }; },
    afterLoad(s) {
      if (!s.staff) return this.newGame(s);
      // Ván trước khi có tìm người: list theo tên người (phat, bon, ut, khanh) → theo vị trí, người cũ thành bậc Lành nghề
      const L = s.staff.list;
      for (const [old, role] of Object.entries(OLD)) {
        if (!L[old]) continue;
        const x = L[old]; delete L[old];
        const p = x.nam ? DTC.Hire.namPerson() : DTC.Hire.knownPerson(role);
        L[role] = Object.assign(p, x, { tier: 1, nam: !!x.nam });
        if (s.staff.ask === old) s.staff.ask = role;
      }
      if (OLD[s.staff.ask]) s.staff.ask = OLD[s.staff.ask];
      if (s.staff.bonJob === undefined) s.staff.bonJob = null;
    },

    init() {
      DTC.on('day:start', () => this.day());
      DTC.on('month:start', () => this.month());
      DTC.on('month:end', () => this.pay());
      DTC.on('tenant:out', ({ tenant }) => {           // ông Năm dọn đi thì thôi làm
        const x = this.ready && S().list.tho;
        if (x && x.nam && tenant.special && tenant.special.id === 'nam') this.fire('tho', 'namDi');
      });
    },

    get ready() { return !!(DTC.state && DTC.state.staff); },
    get on() { return this.ready && DTC.Chapters.has(D().unlock); },
    info(id) { return D().roles.find(x => x.id === id); },
    get roles() { return D().roles; },
    get(id) { return this.ready ? S().list[id] || null : null; },
    hired(id) { return !!this.get(id); },
    ids() { return this.ready ? Object.keys(S().list) : []; },
    callOf(id) { const x = this.get(id); return x ? x.call : ''; },
    lookOf(id) {
      const x = this.get(id), nam = x && x.nam && DTC.Tenants.list().find(t => t.special && t.special.id === 'nam');
      return nam ? nam.look : x ? x.look : null;
    },
    // Chân dung cho tình huống: 'nl' = người đang xin tăng lương · 'nl:any' = người làm đầu tiên · 'nl:vị trí'
    face(f) {
      if (f === 'nl') return this.askLook;
      const id = f.slice(3), any = this.ids()[0];
      return (id === 'any' ? any && this.lookOf(any) : this.lookOf(id)) || DTC.Looks.fixed('anhPhat');
    },
    // Tính cách đang có hiệu lực (làm biếng mà vừa bị nhắc thì tạm như bình thường)
    mood(id) { const x = this.get(id); if (!x) return null; return x.mood === 'bieng' && x.goodUntil >= DTC.state.time.m ? 'thuong' : x.mood; },
    moodData(id) { return D().moods.find(m => m.id === this.mood(id)) || D().moods[1]; },
    // Hiệu quả = tính cách × bậc tay nghề (0 nếu không làm hôm nay)
    mul(id) { return this.has(id) ? this.moodData(id).mul * DTC.Hire.eff(this.get(id).tier) : 0; },
    // Đang làm (đã thuê, hôm nay không nghỉ ngang)
    has(id) { const x = this.get(id); return !!x && x.skipDay !== DTC.state.time.day; },
    // Đang có mặt ở dãy (theo giờ làm)
    here(id) {
      if (!this.has(id)) return false;
      const h = DTC.Clock.hour;
      return this.info(id).hours.some(([a, b]) => h >= a && h < b);
    },

    // ----- Thuê / cho nghỉ -----
    hireCheck(id) {
      if (!this.on) return { ok: false, why: 'Mở từ Chương 3' };
      if (!this.info(id)) return { ok: false, why: 'Không có vị trí này' };
      if (this.hired(id)) return { ok: false, why: 'Đang có người làm' };
      return { ok: true };
    },
    // Nhận người (person từ Hire.make / knownPerson). Không đưa người thì lấy người quen ★ (thử nhanh, bot); thợ sửa mà ông Năm đang ở thì ông Năm.
    hire(id, person) {
      const c = this.hireCheck(id);
      if (!c.ok) return c;
      const m = DTC.state.time.m;
      const p = person || (id === 'tho' && namHere() ? DTC.Hire.namPerson() : DTC.Hire.knownPerson(id));
      S().list[id] = Object.assign({}, p, { days: 1, since: m, goodUntil: -1, skipDay: null, askM: m, quitAt: null, nam: !!p.nam });
      DTC.Reputation.recalc();
      DTC.emit('staff:change', { id, on: true });
      return { ok: true, nam: !!p.nam };
    },
    namHere() { return !!namHere(); },
    // Cho nghỉ (hoặc tự nghỉ): trả lương những ngày đã làm
    fire(id, why) {
      const x = this.get(id);
      if (!x) return false;
      const call = this.callOf(id), paid = this.wageFor(id, x.days);
      if (paid > 0) DTC.Economy.add(-paid, 'Lương ' + call + ' (' + x.days + ' ngày, nghỉ làm)', 'nguoiLam');
      delete S().list[id];
      if (S().ask === id) S().ask = null;
      DTC.Reputation.recalc();
      DTC.emit('staff:change', { id, on: false });
      if (why) DTC.emit('staff:quit', { id, call, why });
      return true;
    },
    wageFor(id, n) { const x = this.get(id); return x ? r10k(x.wage * Math.max(0, n) / days()) : 0; },
    get monthly() { return this.ids().reduce((a, id) => a + S().list[id].wage, 0); },
    // Lương đã làm tháng này, chưa trả (tab Tài sản: đang nợ)
    get owed() { return this.ids().reduce((a, id) => a + this.wageFor(id, S().list[id].days), 0); },

    // ----- Mỗi ngày / tháng -----
    day() {
      if (!this.ready) return;
      const d = DTC.state.time.day;
      for (const id of this.ids()) {
        const x = S().list[id];
        if (x.skipDay === d) DTC.emit('staff:skip', { id });
        else x.days++;
      }
    },
    month() {
      if (!this.on) return;
      const s = DTC.state, m = s.time.m, Sit = DTC.Situations, from = Math.max(3, s.time.day + 1);
      for (const id of this.ids()) {
        const x = S().list[id], md = this.moodData(id);
        x.skipDay = md.skip && U.chance(md.skip) ? U.int(from, 27) : null;
      }
      // Xin tăng lương: làm đủ 6 tháng, 40% mỗi lần (cách nhau ít nhất 6 tháng)
      if (!Sit.waiting('nl-tang-luong')) {
        // Chỉ người hết lên bậc được (Cao thủ): còn lên bậc thì xin tăng lương lúc lên bậc (js/systems/hire.js tn-len-bac)
        const R = D().raise, top = DTC.data.hire.tiers.length - 1, ask = this.ids().find(id => { const x = S().list[id]; return !x.nam && x.tier >= top && m - x.since >= R.after && m - x.askM >= R.after; });
        if (ask) { S().list[ask].askM = m; if (U.chance(R.chance)) { S().ask = ask; Sit.schedule('nl-tang-luong', null, null, U.int(from, 24) + 0.4); } }
      }
      // Bảo vệ làm biếng: bắt gặp ngủ gật
      if (this.napper && U.chance(D().nap.chance) && !Sit.waiting('nl-ngu-gat')) Sit.schedule('nl-ngu-gat', null, null, U.int(from, 24) + 0.05);
      // Tết: thưởng người làm
      if (DTC.Clock.month === 1 && this.ids().length && S().tetM !== m && !Sit.waiting('nl-thuong-tet')) { S().tetM = m; Sit.schedule('nl-thuong-tet', null, null, U.int(from, 8) + 0.4); }
    },
    pay() {
      if (!this.ready) return;
      const m = DTC.state.time.m;
      for (const id of this.ids()) {
        const x = S().list[id], a = this.wageFor(id, x.days);
        if (a > 0) DTC.Economy.add(-a, 'Lương ' + this.callOf(id) + ' (' + x.days + ' ngày' + (DTC.Props && DTC.Props.many ? ', ' + DTC.Props.short() : '') + ')', 'nguoiLam');   // Chương 4: ghi rõ dãy nào
        x.days = 0;
        if (x.quitAt != null && x.quitAt <= m) { x.days = 0; this.fire(id, 'nghi'); }
      }
    },

    update() {
      if (!this.on || !this.ids().length) return;
      this.phatTick();
      this.bonTick();
    },

    // ----- Anh Phát: người xem đợi lâu thì tự cho thuê -----
    phatTick() {
      if (!this.here('quanly')) return;
      const P = D().quanly, n = now(), wait = P.waitDays / this.mul('quanly');
      for (const v of DTC.Viewing.present()) {
        if (v.special || v.phatSkip || n - v.arrive < wait || !DTC.Viewing.roomsFor(v).includes(v.room)) continue;
        const room = v.room, fair = DTC.House.fairPrice(room), want = r10k(fair * (S().phatPlus ? 1 + P.plus : 1));
        const max = DTC.Viewing.maxPrice(v, room, true, 0);
        const price = max >= want ? want : max >= fair * P.minFair ? max : 0;
        v.phatSkip = true;                                  // mỗi người xem chỉ tiếp một lần
        if (!price) continue;
        const r = DTC.Viewing.offer(v, room, price, true, 0);
        if (r.result !== 'dongY') continue;
        DTC.emit('staff:rent', { viewer: v, tenant: r.tenant, price, room });
        // Người ta còn chịu trả cao hơn: quản lý kể (một lần)
        if (!S().phatPlus && !S().reDone && v.budget >= price * 1.1 && !DTC.Situations.waiting('nl-phat-re')) {
          S().reDone = true;
          S().re = { khach: r.tenant.call, phong: DTC.House.label(room), gia: price };
          DTC.Situations.schedule('nl-phat-re', null, null, n + 0.3);
        }
        return;
      }
    },

    // Treo máy: chuyện nhỏ (chỉ một người thuê, tiền ≤ 1tr) quản lý chọn lựa chọn tốt nhất. Trả số thứ tự hoặc null.
    //   anyTime (Chương 4, dãy vắng chủ): quản lý có làm là được, khỏi xét giờ có mặt
    bestChoice(x, inst, anyTime) {
      if (!(anyTime ? this.has('quanly') : this.here('quanly')) || !inst || !inst.who || !x.choices || x.who === 'none' || inst.other) return null;
      if (x.noStaff) return null;                          // chuyện chủ phải tự quyết (bán dãy: năn nỉ)
      const small = D().quanly.small, n = DTC.Tenants.list().length;
      const out = effs => (effs || []).reduce((a, e) => a + Math.max(0, -(e.money || 0)), 0);
      if (x.choices.some(c => (c.cost || 0) > small || out(c.effects) > small)) return null;
      const count = to => !to || to === 'who' || to === 'other' ? 1 : to === 'neighbors' ? 2 : to === 'nhau' ? 3 : to.startsWith('type:') || to.startsWith('trait:') || to.startsWith('floor:') ? 2 : Math.max(1, n - 1);
      const score = effs => (effs || []).reduce((a, e) => a
        + (e.happy || 0) * count(e.to) + (e.money || 0) / 250000 + (e.rep || 0) * 30 + (e.hood || 0) + (e.rel || 0)
        + (e.evict ? -15 : 0) + (e.leaveAt != null ? -10 : 0) + (e.review === 'bad' ? -8 : e.review === 'good' ? 5 : 0)
        + (e.ongoing ? e.ongoing.v * e.ongoing.months * count(e.ongoing.to) : 0) + (e.income ? e.income.amount * e.income.months / 250000 : 0)
        + (e.chance != null ? e.chance * score(e.yes) + (1 - e.chance) * score(e.no) : 0), 0);
      let best = 0, bv = -Infinity;
      x.choices.forEach((c, i) => { const v = score(c.effects); if (v > bv) { bv = v; best = i; } });
      return best;
    },

    // ----- Thợ sửa: hư vặt tự sửa (mỗi 1,5 giờ một món, làm biếng thì lâu gấp đôi) -----
    get breakMul() { return this.has('tho') ? 1 - D().tho.breakCut * this.mul('tho') : 1; },
    get repairMul() { return this.has('tho') ? 1 - D().tho.repairCut * this.mul('tho') : 1; },
    bonTick() {
      if (!this.here('tho')) return;
      const st = S(), n = now(), every = D().tho.every / 18 * (this.mood('tho') === 'bieng' ? 2 : 1);   // 18 giờ một ngày trong game
      if (n - st.bonAt < every) return;
      const r = DTC.state.rooms.find(x => x.broken.length);
      if (!r) return;
      const kind = DTC.data.upgrades.breakdowns.find(b => b.id === r.broken[0]);
      const cost = DTC.Hire.freeFix(kind.id) ? 0 : r10k(DTC.Upkeep.breakCost(kind) * this.breakMul);   // biết sửa điện: đèn, quạt khỏi tốn tiền
      if (DTC.state.money < cost) return;
      st.bonAt = n;
      st.bonJob = { room: r.id, until: n + 0.1 };
      if (cost) DTC.Economy.add(-cost, this.callOf('tho') + ' sửa ' + kind.name.toLowerCase() + ' ' + r.id, 'sua');
      r.broken.shift();
      const t = r.tenant && DTC.Tenants.get(r.tenant);
      if (t) t.happy = U.clamp(t.happy + 1, 0, 100);
      DTC.emit('staff:fix', { room: r.id, kind, cost, who: this.callOf('tho') });
      DTC.emit('room:fix', { room: r.id, kind, by: null });
    },

    // ----- Dọn vệ sinh -----
    get wearMul() { return this.has('don') ? 1 - D().don.wear * this.mul('don') : 1; },
    get repBonus() { return this.has('don') ? Math.round(D().don.rep * this.mul('don') * 100) / 100 : 0; },
    parts(t) {
      if (!this.has('don')) return [];
      const out = [];
      if (t.traits.includes('sach-se')) out.push({ v: Math.round(D().don.clean * this.mul('don')), why: this.callOf('don') + ' dọn sạch' });
      if (t.traits.includes('kho-tinh') && this.trait('don') === 'sach-qua') out.push({ v: DTC.data.hire.fx.picky, why: this.callOf('don') + ' dọn kỹ, khó tính cũng ưng' });
      return out;
    },

    // ----- Bảo vệ đêm (làm biếng thì chặn được với khả năng = hiệu quả) -----
    // Nét riêng của người đang làm (data/hire.js traits)
    trait(id) { const x = this.has(id) && this.get(id); return x ? x.trait || null : null; },
    // Bảo vệ làm biếng (mà không thính ngủ) thì hay ngủ gật
    get napper() { return this.hired('baove') && this.mood('baove') === 'bieng' && this.get('baove').trait !== 'thinh-ngu'; },
    guards(kind) { return this.has('baove') && D().baove.guards.includes(kind) && (!this.napper || U.chance(Math.min(1, this.mul('baove')))); },
    get nightGate() { return this.has('baove'); },
    get nightWatch() { return this.here('baove'); },

    // ----- Tình huống: { staff: 'raise' | 'noRaise' | 'napWarn' | 'napCut' | 'phatPlus' | 'tetHalf' | 'tetSmall' | 'tetNone' } -----
    sitEffect(e, who, ctx) {
      if (!e.staff) return false;
      const st = S(), m = DTC.state.time.m;
      const each = fn => { for (const id of this.ids()) fn(st.list[id], id); };
      switch (e.staff) {
        case 'raise': { const x = this.get(st.ask); if (x) { x.wage = Math.round(x.wage * (1 + D().raise.pct) / 50000) * 50000; if (x.mood === 'thuong') x.mood = 'cham'; } st.ask = null; break; }
        case 'noRaise': { const x = this.get(st.ask); if (x && U.chance(x.sour ? DTC.data.hire.grow.sourQuit : D().raise.quit)) x.quitAt = m; st.ask = null; break; }
        case 'napWarn': { const x = this.get('baove'); if (x) x.goodUntil = m + D().nap.months - 1; break; }
        case 'napCut': {
          const x = this.get('baove');
          if (!x) break;
          x.days = Math.max(0, x.days - 3);
          if (U.chance(D().nap.quit)) { x.mood = 'thuong'; ctx.result = cap(x.call) + ' cúi đầu nhận lỗi. Từ đó canh cổng đàng hoàng, không ngủ gật nữa.'; }
          else { x.quitAt = m; ctx.result = cap(x.call) + ' tự ái: “Vậy cuối tháng ' + x.self + ' nghỉ.” Từ tháng sau không còn ai canh đêm.'; }
          break;
        }
        case 'phatPlus': st.phatPlus = true; break;
        case 'tetHalf': each((x, id) => { DTC.Economy.add(-r10k(x.wage * D().tet.half), 'Thưởng Tết ' + this.callOf(id), 'nguoiLam'); if (x.mood === 'bieng') x.mood = 'thuong'; }); break;
        case 'tetSmall': each((x, id) => DTC.Economy.add(-D().tet.small, 'Thưởng Tết ' + this.callOf(id), 'nguoiLam')); break;
        case 'tetNone': each(x => { if (U.chance(D().tet.quit * (x.sour ? 1.75 : 1))) x.quitAt = m; }); break;
      }
      DTC.emit('staff:change', { id: null });
      return true;
    },
    // Chữ cho tình huống: {nl:ten|thang|moi|khach|phong|gia|ds|tet|bv|Bv|ql|Ql} (bv / ql: cách gọi bảo vệ / quản lý, chữ hoa thì viết hoa đầu)
    text(f) {
      const st = S(), x = this.get(st.ask), m = DTC.state.time.m;
      switch (f) {
        case 'ten': return st.ask ? cap(this.callOf(st.ask)) : '';
        case 'bv': return this.callOf('baove') || 'bảo vệ';
        case 'Bv': return cap(this.callOf('baove') || 'bảo vệ');
        case 'ql': return this.callOf('quanly') || 'quản lý';
        case 'Ql': return cap(this.callOf('quanly') || 'quản lý');
        case 'thang': return x ? String(m - x.since) : '';
        case 'moi': return x ? U.moneyShort(Math.round(x.wage * (1 + D().raise.pct) / 50000) * 50000) : '';
        case 'khach': return st.re ? st.re.khach : '';
        case 'phong': return st.re ? st.re.phong : '';
        case 'gia': return st.re ? U.moneyShort(st.re.gia) : '';
        case 'ds': return this.ids().map(id => this.callOf(id)).join(', ');
        case 'tet': return U.moneyShort(this.ids().reduce((a, id) => a + r10k(st.list[id].wage * D().tet.half), 0));
      }
      return '';
    },
    // Chân dung cho face 'nl' (người đang xin tăng lương)
    get askLook() { const st = S(); return st && st.ask ? this.lookOf(st.ask) : DTC.Looks.fixed('anhPhat'); },
  });
})();
