// Người làm quán ốc chú Hai (KICH-BAN-QUAN-OC.md Bước 3). Số liệu: data/oc.js staff; tìm người: js/systems/hire.js (vị trí 'o-ban' chạy bàn ·
//   'o-don' dọn rửa · 'o-nuong' đứng lò (cần lò nướng) · 'o-bep' phụ bếp, data/hire.js roles oc: true). Người làm trong cảnh: js/gfx/oc-scene.js;
//   mình đi vắng thì có người phụ chú bán khá hơn (js/systems/oc.js awayRate).
//   Bản gọn của người làm cà phê sách (js/systems/cafe-staff.js). Chỉ khi hùn với chú Hai (cho thuê thì chú tự lo).
//   Lương trả cuối tháng theo ngày làm (Oc.monthEnd gọi pay() trước khi chia lời: lương trừ vào lời, chia đôi như tiền điện). Tối quán nghỉ không tính công.
//   Người thuê hai dãy trong hẻm (hẻm 47, Trọ Xanh) xin làm thêm (oc-lam-them, data/oc.js staff.tenant): lương rẻ, ghi "Trừ tiền phòng".
// state.oc.staff = { list: { vị trí: người (Hire.make) + { days, since, skipDay, quitAt, lvM, hoc, poached, sourUntil, tired, off, restDay, sickDay, wasOn,
//                    tenant, tenantProp, tenantMul } }, yN, ask: { tid, prop, role, tier } | null, askM }
// Sự kiện: ocStaff:change { id, on } · ocStaff:skip { id } · ocStaff:sick { id } · ocStaff:quitTired { id, call } · staff:quit { id, call, why }
(function () {
  const U = DTC.util;
  const S = () => DTC.state.oc.staff;
  const r10k = n => Math.round(n / 10000) * 10000;
  const r50k = n => Math.round(n / 50000) * 50000;
  const days = () => DTC.CONFIG.time.daysPerMonth;
  const D = () => DTC.data.oc.staff;
  const T = () => D().tired;
  const TW = () => D().tenant;
  const today = () => DTC.state.time.day;
  const prop = () => DTC.data.oc.prop;
  const O = () => DTC.Oc;
  const tenantOf = (id, pr) => { const P = DTC.Props; if (!id || !P || !pr || !P.has(pr)) return null; return P.cur === pr ? DTC.Tenants.get(id) : P.run(pr, () => DTC.Tenants.get(id)); };

  DTC.module('OcStaff', {
    newGame(s) { if (s.oc) s.oc.staff = { list: {}, yN: 0, ask: null, askM: null }; },
    afterLoad(s) { if (s.oc && !s.oc.staff) s.oc.staff = { list: {}, yN: 0, ask: null, askM: null }; },
    init() {
      DTC.on('day:start', () => this.day());
      DTC.on('month:start', () => this.month());
      DTC.on('tenant:out', ({ tenant }) => this.tenantOut(tenant));
      DTC.on('day:start', () => this.askCheck());
      DTC.on('prop:change', () => this.askCheck());
      DTC.on('oc:start', ({ mode }) => { if (mode === 'thue') for (const id of this.ids()) this.fire(id); });
    },
    get ready() { return !!(DTC.state && DTC.state.oc && DTC.state.oc.staff); },
    get roles() { return D().roles; },
    get tiredData() { return T(); },
    info(id) { return this.roles.find(r => r.id === id) || null; },
    get(id) { return this.ready ? S().list[id] || null : null; },
    ids() { return this.ready ? Object.keys(S().list) : []; },
    // Mở việc: hùn mới thuê được; đứng lò cần có lò nướng
    roleOpen(id) { const r = this.info(id); return !!r && O().hun && (!r.needLo || O().lv('lo') > 0); },
    offOn(x, d = today()) { return x.off != null && d % T().week === x.off; },
    // Hôm nay không tới: 'off' nghỉ tuần · 'rest' mình cho về nghỉ · 'skip' nghỉ ngang · 'sick' mệt xin nghỉ · 'dong' quán nghỉ · null đi làm · 'none' chưa có người
    away(id, d = today()) {
      const x = this.get(id);
      if (!x) return 'none';
      if (d === today() && O().closedToday) return 'dong';
      if (x.restDay === d) return 'rest';
      if (x.sickDay === d) return 'sick';
      if (x.skipDay === d) return 'skip';
      if (this.offOn(x, d)) return 'off';
      return null;
    },
    // Có tới làm không (không xét quán nghỉ): Oc.chuClosed hỏi phụ bếp
    present(id) { const x = this.get(id); return !!x && this.roleOpen(id) && x.restDay !== today() && x.sickDay !== today() && x.skipDay !== today() && !this.offOn(x); },
    awayText(id) { return { off: 'nghỉ tuần', rest: 'mình cho về nghỉ', sick: 'mệt xin nghỉ', skip: 'nghỉ ngang', dong: 'quán nghỉ' }[this.away(id)] || 'nghỉ'; },
    has(id) { return !!this.get(id) && !this.away(id) && this.roleOpen(id); },
    here(id) { return this.has(id) && O().open(); },
    moodData(id) { const x = this.get(id), M = DTC.data.staff.moods; return (x && M.find(m => m.id === x.mood)) || M[1]; },
    tiredMul(id) { const x = this.get(id), t = T(); if (!x || !(x.tired > t.slow)) return 1; return 1 - t.slowMax * Math.min(1, (x.tired - t.slow) / (100 - t.slow)); },
    eff(id) {
      if (!this.has(id)) return 0;
      const x = this.get(id);
      return DTC.Hire.eff(x.tier) * this.moodData(id).mul * (x.trait === 'tay-nhanh' ? D().fast : 1) * this.tiredMul(id);
    },
    fx(id) { const r = this.info(id); return r ? r.fx : []; },

    // ----- Thuê / cho nghỉ (Hire.take gọi) -----
    hire(id, p) {
      if (!O().hun) return { ok: false, why: 'Hùn với chú Hai mới thuê người được' };
      if (!this.info(id)) return { ok: false, why: 'Không có vị trí này' };
      if (!this.roleOpen(id)) return { ok: false, why: 'Chưa có lò nướng' };
      if (this.get(id)) return { ok: false, why: 'Đang có người làm' };
      const look = Object.assign({}, p.look, { gear: (p.look.gear || []).filter(g => g !== 'tap-de').concat(['tap-de']), acc: D().apron });   // tạp dề xanh Trọ Xanh
      const x = S().list[id] = Object.assign({}, p, { look, days: 1, since: DTC.state.time.m, skipDay: null, quitAt: p.quitAt != null ? p.quitAt : null, tired: 0, off: null, restDay: null, sickDay: null, wasOn: true });
      x.off = this.freeOff(id);
      DTC.emit('ocStaff:change', { id, on: true });
      return { ok: true };
    },
    freeOff(id) {
      const used = this.ids().filter(k => k !== id).map(k => S().list[k].off).find(v => v != null);
      return used != null ? used : (today() + 1) % T().week;
    },
    offDays(id) { const x = this.get(id); if (!x || x.off == null) return []; const out = []; for (let d = 1; d <= days(); d++) if (d % T().week === x.off) out.push(d); return out; },
    setOff(id, on) { const x = this.get(id); if (!x) return; x.off = on ? this.freeOff(id) : null; DTC.emit('ocStaff:change', { id, on: true }); },
    sendHome(id) {
      const x = this.get(id);
      if (!x || this.away(id)) return false;
      x.restDay = today();
      if (x.wasOn) { x.wasOn = false; x.days = Math.max(0, x.days - 1); }
      DTC.emit('ocStaff:change', { id, on: true });
      return true;
    },
    // Quán nghỉ giữa ngày (chú Hai nghỉ mà không có phụ bếp): hôm nay không tính công ai
    closeToday() {
      for (const id of this.ids()) { const x = S().list[id]; if (x.wasOn) { x.wasOn = false; x.days = Math.max(0, x.days - 1); } }
      DTC.emit('ocStaff:change', { id: null, on: true });
    },
    fire(id, why) {
      const x = this.get(id);
      if (!x) return false;
      const paid = this.wageFor(id, x.days);
      if (paid > 0) { DTC.Economy.add(-paid, this.payLabel(id, x) + ', nghỉ làm)', 'quan', false, prop()); DTC.state.oc.mon.cost += paid; }
      delete S().list[id];
      DTC.emit('ocStaff:change', { id, on: false });
      if (why) DTC.emit('staff:quit', { id, call: x.call, why });
      return true;
    },
    payLabel(id, x) { return (x.tenant ? 'Trừ tiền phòng ' : 'Lương ') + x.call + ' (' + this.info(id).name.toLowerCase() + ' quán ốc, ' + x.days + ' ngày'; },
    wageFor(id, n) { const x = this.get(id); return x ? r10k(x.wage * Math.max(0, n) / days()) : 0; },
    get monthly() { return this.ids().reduce((a, id) => a + S().list[id].wage, 0); },
    get monthlyWork() { return r10k(this.ids().reduce((a, id) => a + S().list[id].wage * (1 - this.offDays(id).length / days()), 0)); },
    get owed() { return this.ids().reduce((a, id) => a + this.wageFor(id, S().list[id].days), 0); },
    // Phần ngày trong tháng vị trí id đi làm (theo ngày nghỉ tuần)
    share(id) { const x = this.get(id); if (!x) return 0; return 1 - this.offDays(id).length / days(); },

    // ----- Mỗi ngày / tháng -----
    day() {
      if (!this.ready) return;
      const d = today(), t = T(), pv = DTC.state.oc.prev, yN = (pv && pv.groups) || 0;   // Oc.dayStart chạy trước, đã ghi tối qua
      for (const id of this.ids()) {
        const x = S().list[id];
        if (!this.roleOpen(id)) { x.wasOn = false; continue; }
        if (x.wasOn) x.tired = Math.min(100, x.tired + t.day * (t.mood[x.mood] || 1) * (1 + Math.min(1, yN / t.busy) * t.busyMul));
        else x.tired = Math.max(0, x.tired - t.rest);
        if (x.tenant && !tenantOf(x.tenant, x.tenantProp)) { this.fire(id, 'donDi'); continue; }
        if (!this.away(id) && x.tired >= t.sick && U.chance(t.sickP)) { x.sickDay = d; DTC.emit('ocStaff:sick', { id }); }
        x.wasOn = !this.away(id);
        if (x.wasOn) x.days++;
        else if (x.skipDay === d) DTC.emit('ocStaff:skip', { id });
      }
    },
    month() {
      if (!this.ready) return;
      const from = Math.max(3, today() + 1);
      for (const id of this.ids()) { const x = S().list[id], md = this.moodData(id); x.skipDay = md.skip && U.chance(md.skip) ? U.int(from, 27) : null; }
    },
    // Cuối tháng (Oc.monthEnd gọi trước khi chia lời): trả lương, lương vào vốn quán tháng này
    pay() {
      if (!this.ready) return 0;
      const m = DTC.state.time.m, t = T();
      let sum = 0;
      for (const id of this.ids()) {
        const x = S().list[id], a = this.wageFor(id, x.days);
        if (a > 0) { DTC.Economy.add(-a, this.payLabel(id, x) + ')', 'quan', false, prop()); sum += a; }
        x.days = 0;
        if (x.quitAt == null && x.tired >= t.quit && U.chance(t.quitP)) { this.fire(id); DTC.emit('ocStaff:quitTired', { id, call: x.call }); continue; }
        if (x.quitAt != null && x.quitAt <= m) this.fire(id, 'nghi');
      }
      DTC.state.oc.mon.cost += sum; DTC.state.oc.mon.wage = (DTC.state.oc.mon.wage || 0) + sum;
      return sum;
    },

    // ----- Người thuê hai dãy trong hẻm xin làm thêm (oc-lam-them) -----
    get emptyRole() { return TW().roles.find(id => !this.get(id) && !DTC.Hire.cands(id).length) || null; },
    tenantWorking(tid, pr = DTC.Props.cur) { return this.ids().some(id => S().list[id].tenant === tid && S().list[id].tenantProp === pr); },
    askCheck() {
      if (!this.ready || !O().hun || !DTC.Props || !DTC.Props.inAlley) return;
      const s = DTC.state, st = S(), m = s.time.m, W = TW();
      if (st.askM === m || s.time.day < W.day || DTC.Situations.waiting('oc-lam-them')) return;
      const role = this.emptyRole;
      if (!role) return;
      const pr = DTC.Props.cur;
      const list = DTC.Tenants.list().filter(t => W.types.includes(t.type) && t.leavingAt == null && !t.evicted && !(t.special && !t.special.done) && !this.tenantWorking(t.id, pr) && t.happy >= W.minHappy);
      st.askM = m;
      if (!list.length || !U.chance(W.ask)) return;
      const t = U.pick(list);
      st.ask = { tid: t.id, prop: pr, role, tier: U.chance(0.5) ? 0 : 1 };
      DTC.Situations.schedule('oc-lam-them', t.id, null, s.time.day + s.time.t + 0.05);
    },
    tenantWage(role, tier) { return r50k(this.info(role).wage * DTC.Hire.tier(tier).wage * TW().wageMul); },
    tenantPerson(t, role, tier, pr) {
      const m = DTC.state.time.m;
      return { pid: 'tn-' + t.id, role, name: t.name, call: t.call, self: 'em', gender: t.gender || 'nam', age: t.age, look: JSON.parse(JSON.stringify(t.look)),
        tier, mood: DTC.Hire.rollMood(), trait: null, wage: this.tenantWage(role, tier), known: null, nam: false, intro: '', note: '', vibe: null, sour: false,
        tenant: t.id, tenantProp: pr, tenantMul: TW().wageMul, lvM: m, hoc: false, poached: false, sourUntil: null };
    },
    sitEffect(e, who, ctx) {
      const st = S(), k = e.oc;
      if (k === 'lamThem') {
        const a = st.ask, t = who || (a && tenantOf(a.tid, a.prop));
        const role = a && !this.get(a.role) ? a.role : this.emptyRole;
        st.ask = null;
        if (!t || !role) { if (ctx) ctx.result = 'Quán có người làm hết rồi. ' + (t ? t.call : 'Người đó') + ' gãi đầu: “Dạ thôi để bữa khác.”'; return true; }
        this.hire(role, this.tenantPerson(t, role, a && a.tier != null ? a.tier : 1, (a && a.prop) || DTC.Props.cur));
        t.happy = U.clamp(t.happy + TW().happy, 0, 100);
        return true;
      }
      if (k === 'khongLamThem') { st.ask = null; if (who) who.happy = U.clamp(who.happy - 1, 0, 100); return true; }
      return false;
    },
    text(f) {
      if (!this.ready) return '';
      const a = S().ask;
      if (f === 'viec') { const r = a ? a.role : this.emptyRole; return r ? this.info(r).name.toLowerCase() : 'phụ'; }
      if (f === 'tien') return a ? U.moneyShort(this.tenantWage(a.role, a.tier != null ? a.tier : 1)) : '';
      return '';
    },
    tenantOut(t) {
      if (!this.ready || !t) return;
      for (const id of this.ids()) if (S().list[id].tenant === t.id && S().list[id].tenantProp === DTC.Props.cur) this.fire(id, 'donDi');
    },
    parts(t) {
      if (!this.ready || !O().hun || !DTC.Props.alley(DTC.Props.cur)) return [];
      return this.tenantWorking(t.id) ? [{ v: TW().happy, why: 'Làm thêm ở quán ốc' }] : [];
    },
  });
})();
