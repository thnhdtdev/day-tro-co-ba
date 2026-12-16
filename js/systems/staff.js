// Người làm cho dãy trọ (Chương 3 Bước 5). Số liệu + tình huống: data/staff.js. Vẽ: js/gfx/staff-scene.js. Bảng: js/ui/shared-panel.js (phần Người làm).
//   Anh Phát (quản lý): người xem đợi lâu thì tự cho thuê giá hợp lý; treo máy thì chọn giùm lựa chọn tốt (situation-ui.js hỏi bestChoice).
//   Chú Bốn (thợ sửa): hư vặt tự sửa trong giờ làm, rẻ hơn; sửa lớn rẻ hơn (Upkeep.repairPrice). Ông Năm đã dạy sửa đồ thì làm thay.
//   Chị Út (dọn vệ sinh): độ bền hao chậm (Upkeep.monthEnd), người sạch sẽ vui, danh tiếng +0,1 (Upkeep.repBonus).
//   Anh Khánh (bảo vệ đêm): Upkeep.guards (mất xe, mất đồ), khỏi gõ cổng (tình huống nightGate), tiệm hết trộm ban đêm (Shop.steal).
//   Tính cách bốc lúc thuê: chăm chỉ ×1,2 · bình thường · làm biếng ×0,7, có ngày nghỉ không báo.
// state.staff = { list: { id: { days, since, mood, wage, goodUntil, skipDay, askM, quitAt, nam } }, phatPlus, re, reDone, ask, tetM, bonAt, bonJob }
// Sự kiện: staff:change { id, on } · staff:rent { viewer, tenant, price } · staff:fix { room, kind, cost, who } · staff:quit { id, call, why }
//          · staff:skip { id }
(function () {
  const U = DTC.util;
  const D = () => DTC.data.staff;
  const S = () => DTC.state.staff;
  const now = () => DTC.state.time.day + DTC.state.time.t;
  const days = () => DTC.CONFIG.time.daysPerMonth;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const r10k = n => Math.round(n / 10000) * 10000;

  // Ông Năm (người đặc biệt Chương 3) đang ở và đã dạy chủ trọ sửa đồ: làm thay chú Bốn
  const namHere = () => DTC.Tenants.list().find(t => t.special && t.special.id === 'nam' && t.leavingAt == null) && DTC.state.specials && DTC.state.specials.suaRe;

  DTC.module('Staff', {
    newGame(s) { s.staff = { list: {}, phatPlus: false, re: null, reDone: false, ask: null, tetM: -1, bonAt: -9, bonJob: null }; },
    afterLoad(s) { if (!s.staff) this.newGame(s); },

    init() {
      DTC.on('day:start', () => this.day());
      DTC.on('month:start', () => this.month());
      DTC.on('month:end', () => this.pay());
      DTC.on('tenant:out', ({ tenant }) => {           // ông Năm dọn đi thì thôi làm
        const x = this.ready && S().list.bon;
        if (x && x.nam && tenant.special && tenant.special.id === 'nam') this.fire('bon', 'namDi');
      });
    },

    get ready() { return !!(DTC.state && DTC.state.staff); },
    get on() { return this.ready && DTC.Chapters.has(D().unlock); },
    info(id) { return D().list.find(x => x.id === id); },
    get(id) { return this.ready ? S().list[id] || null : null; },
    hired(id) { return !!this.get(id); },
    ids() { return this.ready ? Object.keys(S().list) : []; },
    callOf(id) { const x = this.get(id); return x && x.nam ? 'ông Năm' : this.info(id).call; },
    lookOf(id) {
      const x = this.get(id), nam = x && x.nam && DTC.Tenants.list().find(t => t.special && t.special.id === 'nam');
      return nam ? nam.look : DTC.Looks.fixed(this.info(id).look);
    },
    // Tính cách đang có hiệu lực (làm biếng mà vừa bị nhắc thì tạm như bình thường)
    mood(id) { const x = this.get(id); if (!x) return null; return x.mood === 'bieng' && x.goodUntil >= DTC.state.time.m ? 'thuong' : x.mood; },
    moodData(id) { return D().moods.find(m => m.id === this.mood(id)) || D().moods[1]; },
    mul(id) { return this.has(id) ? this.moodData(id).mul : 0; },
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
      if (this.hired(id)) return { ok: false, why: 'Đang làm' };
      return { ok: true };
    },
    hire(id) {
      const c = this.hireCheck(id);
      if (!c.ok) return c;
      const m = DTC.state.time.m, M = D().moods, sum = M.reduce((a, x) => a + x.w, 0);
      let r = U.random() * sum, mood = M[1].id;
      for (const x of M) { r -= x.w; if (r <= 0) { mood = x.id; break; } }
      const nam = id === 'bon' && !!namHere();
      S().list[id] = { days: 1, since: m, mood: nam ? 'cham' : mood, wage: nam ? D().bon.namWage : this.info(id).wage, goodUntil: -1, skipDay: null, askM: m, quitAt: null, nam };
      DTC.Reputation.recalc();
      DTC.emit('staff:change', { id, on: true });
      return { ok: true, nam };
    },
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
        const R = D().raise, ask = this.ids().find(id => { const x = S().list[id]; return !x.nam && m - x.since >= R.after && m - x.askM >= R.after; });
        if (ask) { S().list[ask].askM = m; if (U.chance(R.chance)) { S().ask = ask; Sit.schedule('nl-tang-luong', null, null, U.int(from, 24) + 0.4); } }
      }
      // Anh Khánh làm biếng: bắt gặp ngủ gật
      if (this.hired('khanh') && this.mood('khanh') === 'bieng' && U.chance(D().nap.chance) && !Sit.waiting('nl-ngu-gat')) Sit.schedule('nl-ngu-gat', null, null, U.int(from, 24) + 0.05);
      // Tết: thưởng người làm
      if (DTC.Clock.month === 1 && this.ids().length && S().tetM !== m && !Sit.waiting('nl-thuong-tet')) { S().tetM = m; Sit.schedule('nl-thuong-tet', null, null, U.int(from, 8) + 0.4); }
    },
    pay() {
      if (!this.ready) return;
      const m = DTC.state.time.m;
      for (const id of this.ids()) {
        const x = S().list[id], a = this.wageFor(id, x.days);
        if (a > 0) DTC.Economy.add(-a, 'Lương ' + this.callOf(id) + ' (' + x.days + ' ngày)', 'nguoiLam');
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
      if (!this.here('phat')) return;
      const P = D().phat, n = now(), wait = P.waitDays / this.mul('phat');
      for (const v of DTC.Viewing.present()) {
        if (v.special || v.phatSkip || n - v.arrive < wait || !DTC.Viewing.roomsFor(v).includes(v.room)) continue;
        const room = v.room, fair = DTC.House.fairPrice(room), want = r10k(fair * (S().phatPlus ? 1 + P.plus : 1));
        const max = DTC.Viewing.maxPrice(v, room, true, 0);
        const price = max >= want ? want : max >= fair * P.minFair ? max : 0;
        v.phatSkip = true;                                  // mỗi người anh chỉ tiếp một lần
        if (!price) continue;
        const r = DTC.Viewing.offer(v, room, price, true, 0);
        if (r.result !== 'dongY') continue;
        DTC.emit('staff:rent', { viewer: v, tenant: r.tenant, price, room });
        // Người ta còn chịu trả cao hơn: anh Phát kể (một lần)
        if (!S().phatPlus && !S().reDone && v.budget >= price * 1.1 && !DTC.Situations.waiting('nl-phat-re')) {
          S().reDone = true;
          S().re = { khach: r.tenant.call, phong: DTC.House.label(room), gia: price };
          DTC.Situations.schedule('nl-phat-re', null, null, n + 0.3);
        }
        return;
      }
    },

    // Treo máy: chuyện nhỏ (chỉ một người thuê, tiền ≤ 1tr) anh Phát chọn lựa chọn tốt nhất. Trả số thứ tự hoặc null.
    bestChoice(x, inst) {
      if (!this.here('phat') || !inst || !inst.who || !x.choices || x.who === 'none' || inst.other) return null;
      const small = D().phat.small, n = DTC.Tenants.list().length;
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

    // ----- Chú Bốn: hư vặt tự sửa (mỗi 1,5 giờ một món, làm biếng thì lâu gấp đôi) -----
    get breakMul() { return this.has('bon') ? 1 - D().bon.breakCut * this.mul('bon') : 1; },
    get repairMul() { return this.has('bon') ? 1 - D().bon.repairCut * this.mul('bon') : 1; },
    bonTick() {
      if (!this.here('bon')) return;
      const st = S(), n = now(), every = D().bon.every / 18 * (this.mood('bon') === 'bieng' ? 2 : 1);   // 18 giờ một ngày trong game
      if (n - st.bonAt < every) return;
      const r = DTC.state.rooms.find(x => x.broken.length);
      if (!r) return;
      const kind = DTC.data.upgrades.breakdowns.find(b => b.id === r.broken[0]);
      const cost = r10k(DTC.Upkeep.breakCost(kind) * this.breakMul);
      if (DTC.state.money < cost) return;
      st.bonAt = n;
      st.bonJob = { room: r.id, until: n + 0.1 };
      DTC.Economy.add(-cost, this.callOf('bon') + ' sửa ' + kind.name.toLowerCase() + ' ' + r.id, 'sua');
      r.broken.shift();
      const t = r.tenant && DTC.Tenants.get(r.tenant);
      if (t) t.happy = U.clamp(t.happy + 1, 0, 100);
      DTC.emit('staff:fix', { room: r.id, kind, cost, who: this.callOf('bon') });
      DTC.emit('room:fix', { room: r.id, kind, by: null });
    },

    // ----- Chị Út -----
    get wearMul() { return this.has('ut') ? 1 - D().ut.wear * this.mul('ut') : 1; },
    get repBonus() { return this.has('ut') ? Math.round(D().ut.rep * this.mul('ut') * 100) / 100 : 0; },
    parts(t) {
      if (!this.has('ut') || !t.traits.includes('sach-se')) return [];
      return [{ v: Math.round(D().ut.clean * this.mul('ut')), why: 'chị Út dọn sạch' }];
    },

    // ----- Anh Khánh -----
    guards(kind) { return this.has('khanh') && D().khanh.guards.includes(kind) && (this.mood('khanh') !== 'bieng' || U.chance(this.mul('khanh'))); },
    get nightGate() { return this.has('khanh'); },
    get nightWatch() { return this.here('khanh'); },

    // ----- Tình huống: { staff: 'raise' | 'noRaise' | 'napWarn' | 'napCut' | 'phatPlus' | 'tetHalf' | 'tetSmall' | 'tetNone' } -----
    sitEffect(e, who, ctx) {
      if (!e.staff) return false;
      const st = S(), m = DTC.state.time.m;
      const each = fn => { for (const id of this.ids()) fn(st.list[id], id); };
      switch (e.staff) {
        case 'raise': { const x = this.get(st.ask); if (x) { x.wage = Math.round(x.wage * (1 + D().raise.pct) / 50000) * 50000; if (x.mood === 'thuong') x.mood = 'cham'; } st.ask = null; break; }
        case 'noRaise': { const x = this.get(st.ask); if (x && U.chance(D().raise.quit)) x.quitAt = m; st.ask = null; break; }
        case 'napWarn': { const x = this.get('khanh'); if (x) x.goodUntil = m + D().nap.months - 1; break; }
        case 'napCut': {
          const x = this.get('khanh');
          if (!x) break;
          x.days = Math.max(0, x.days - 3);
          if (U.chance(D().nap.quit)) { x.mood = 'thuong'; ctx.result = 'Anh Khánh cúi đầu nhận lỗi. Từ đó canh cổng đàng hoàng, không ngủ gật nữa.'; }
          else { x.quitAt = m; ctx.result = 'Anh Khánh tự ái: “Vậy cuối tháng em nghỉ.” Từ tháng sau không còn ai canh đêm.'; }
          break;
        }
        case 'phatPlus': st.phatPlus = true; break;
        case 'tetHalf': each((x, id) => { DTC.Economy.add(-r10k(x.wage * D().tet.half), 'Thưởng Tết ' + this.callOf(id), 'nguoiLam'); if (x.mood === 'bieng') x.mood = 'thuong'; }); break;
        case 'tetSmall': each((x, id) => DTC.Economy.add(-D().tet.small, 'Thưởng Tết ' + this.callOf(id), 'nguoiLam')); break;
        case 'tetNone': each(x => { if (U.chance(D().tet.quit)) x.quitAt = m; }); break;
      }
      DTC.emit('staff:change', { id: null });
      return true;
    },
    // Chữ cho tình huống: {nl:ten|thang|moi|khach|phong|gia|ds|tet}
    text(f) {
      const st = S(), x = this.get(st.ask), m = DTC.state.time.m;
      switch (f) {
        case 'ten': return st.ask ? cap(this.callOf(st.ask)) : '';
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
