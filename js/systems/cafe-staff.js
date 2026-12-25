// Người làm cà phê sách (KICH-BAN-QUAN.md Bước 6C). Số liệu: data/cafe.js staff (lương, tác dụng, mệt); tìm người: js/systems/hire.js
//   (vị trí 'c-thu' thu ngân · 'c-pha' pha chế · 'c-phuc' phục vụ · 'c-don' dọn bàn, data/hire.js roles cafe: true). Người làm trong quán: js/gfx/cafe-scene.js;
//   mình đi vắng thì Thu ngân + Pha chế bán giùm (js/systems/cafe.js awaySell).
//   Giống người làm quán cơm (js/systems/quan-staff.js) mà gọn hơn: không hùn.
//   Bước 6D3: sinh viên dãy Làng ĐH xin làm thêm (qs-lam-them, data/cafe.js tenant.work): tenant = mã người thuê, lương rẻ trừ vào tiền phòng,
//   nghỉ mùa thi + hè về quê (away 'thi' | 'he', không tính công). Em Bảo (qs-bao, tenant.bao): bao = true, chăm, rẻ, hè ở lại làm.
//   Mỗi việc một người. Làm theo giờ mở cửa. Lương trả cuối tháng theo ngày làm (sổ nhóm 'quan', dãy Làng ĐH).
//   Tác dụng = bậc tay nghề (Hire.eff) × tính cách (data/staff.js moods mul) × Tay chân lanh lẹ × mệt.
//   Mệt (tired 0–100) lên theo ngày làm, xuống ngày nghỉ; mặc định mỗi tuần nghỉ một ngày (cả quán nghỉ chung), bỏ ngày nghỉ được,
//   cho về nghỉ hôm nay được (restDay). Mệt quá thì chậm, xin nghỉ (sickDay), cuối tháng có khi nghỉ việc. Làm biếng có ngày nghỉ ngang (skipDay).
// state.cafe.staff = { list: { vị trí: người (Hire.make) + { days, since, skipDay, quitAt, lvM, hoc, poached, sourUntil, tired, off, restDay, sickDay, wasOn,
//                     tenant, tenantMul, bao } }, yN, ask: { tid, role, tier } | null, askM, bao: 'hoi' | 'lam' | 'khong' | null }
// Sự kiện: cafeStaff:change { id, on } · cafeStaff:skip { id } · cafeStaff:sick { id } · cafeStaff:quitTired { id, call } · staff:quit { id, call, why }
//   · cafeStaff:baoDi { call, grad } (em Bảo dọn đi: ra trường hay bỏ học)
(function () {
  const U = DTC.util;
  const S = () => DTC.state.cafe.staff;
  const r10k = n => Math.round(n / 10000) * 10000;
  const days = () => DTC.CONFIG.time.daysPerMonth;
  const D = () => DTC.data.cafe.staff;
  const T = () => D().tired;
  const today = () => DTC.state.time.day;
  const prop = () => DTC.data.cafe.prop;
  const TW = () => DTC.data.cafe.tenant.work;
  const TB = () => DTC.data.cafe.tenant.bao;
  const r50k = n => Math.round(n / 50000) * 50000;
  const tenantOf = id => { const P = DTC.Props; if (!id || !P || !P.has(prop())) return null; return P.cur === prop() ? DTC.Tenants.get(id) : P.run(prop(), () => DTC.Tenants.get(id)); };
  const here = () => !!DTC.Props && DTC.Props.ready && DTC.Props.cur === prop();

  DTC.module('CafeStaff', {
    init() {
      DTC.on('cafe:day', ({ day }) => { if (this.ready) S().yN = day.n || 0; });
      DTC.on('day:start', () => this.day());
      DTC.on('month:start', () => this.month());
      DTC.on('month:end', () => this.pay());
      DTC.on('tenant:out', ({ tenant }) => this.tenantOut(tenant));
      DTC.on('day:start', () => this.askCheck());
      DTC.on('prop:change', () => this.askCheck());
    },
    get ready() { return !!(DTC.state && DTC.state.cafe && DTC.state.cafe.staff); },
    get roles() { return D().roles; },
    get tiredData() { return T(); },
    info(id) { return this.roles.find(r => r.id === id) || null; },
    get(id) { return this.ready ? S().list[id] || null : null; },
    ids() { return this.ready ? Object.keys(S().list) : []; },
    offOn(x, d = today()) { return x.off != null && d % T().week === x.off; },
    // Sinh viên làm thêm: tháng này nghỉ ôn thi / về quê nghỉ hè (Bảo hè ở lại làm)
    studyOff(x, mo = DTC.Clock.month) {
      if (!x || !x.tenant) return null;
      if (TW().thi.includes(mo)) return 'thi';
      if (!x.bao && TW().he.includes(mo)) return 'he';
      return null;
    },
    // Hôm nay không tới: 'thi' / 'he' sinh viên nghỉ · 'off' nghỉ tuần · 'rest' mình cho về nghỉ · 'skip' nghỉ ngang · 'sick' mệt xin nghỉ · null đi làm · 'none' chưa có người
    away(id, d = today()) {
      const x = this.get(id);
      if (!x) return 'none';
      const sv = this.studyOff(x);
      if (sv) return sv;
      if (x.restDay === d) return 'rest';
      if (x.sickDay === d) return 'sick';
      if (x.skipDay === d) return 'skip';
      if (this.offOn(x, d)) return 'off';
      return null;
    },
    awayText(id) { return { thi: 'nghỉ ôn thi', he: 'về quê nghỉ hè', off: 'nghỉ tuần', rest: 'mình cho về nghỉ', sick: 'mệt xin nghỉ', skip: 'nghỉ ngang' }[this.away(id)] || 'nghỉ'; },
    has(id) { return !!this.get(id) && !this.away(id); },
    here(id) { return this.has(id) && DTC.Cafe.open(); },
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
      if (!DTC.Cafe.own) return { ok: false, why: 'Chưa có quán' };
      if (!this.info(id)) return { ok: false, why: 'Không có vị trí này' };
      if (this.get(id)) return { ok: false, why: 'Đang có người làm' };
      const look = Object.assign({}, p.look, { gear: (p.look.gear || []).filter(g => g !== 'tap-de').concat(['tap-de']), acc: D().apron });   // mặc tạp dề của quán
      const x = S().list[id] = Object.assign({}, p, { look, days: 1, since: DTC.state.time.m, skipDay: null, quitAt: p.quitAt != null ? p.quitAt : null, tired: 0, off: null, restDay: null, sickDay: null, wasOn: true });
      x.off = this.freeOff(id);
      DTC.emit('cafeStaff:change', { id, on: true });
      return { ok: true };
    },
    // Ngày nghỉ tuần: cả quán nghỉ chung một ngày; chưa ai có thì lấy ngày mai
    freeOff(id) {
      const used = this.ids().filter(k => k !== id).map(k => S().list[k].off).find(v => v != null);
      return used != null ? used : (today() + 1) % T().week;
    },
    // Phần ngày trong tháng Thu ngân + Pha chế cùng đi làm (bán giùm được) theo ngày nghỉ tuần
    get crewShare() {
      const L = ['c-thu', 'c-pha'].map(id => this.get(id));
      if (L.some(x => !x || this.studyOff(x))) return 0;
      let n = 0;
      for (let d = 1; d <= days(); d++) if (!L.some(x => this.offOn(x, d))) n++;
      return n / days();
    },
    offDays(id) { const x = this.get(id); if (!x || x.off == null) return []; const out = []; for (let d = 1; d <= days(); d++) if (d % T().week === x.off) out.push(d); return out; },
    setOff(id, on) { const x = this.get(id); if (!x) return; x.off = on ? this.freeOff(id) : null; DTC.emit('cafeStaff:change', { id, on: true }); },
    sendHome(id) {
      const x = this.get(id);
      if (!x || this.away(id)) return false;
      x.restDay = today();
      if (x.wasOn) { x.wasOn = false; x.days = Math.max(0, x.days - 1); }
      DTC.emit('cafeStaff:change', { id, on: true });
      return true;
    },
    fire(id, why) {
      const x = this.get(id);
      if (!x) return false;
      const paid = this.wageFor(id, x.days);
      if (paid > 0) DTC.Economy.add(-paid, this.payLabel(id, x) + ', nghỉ làm)', 'quan', false, prop());
      delete S().list[id];
      DTC.emit('cafeStaff:change', { id, on: false });
      if (why) DTC.emit('staff:quit', { id, call: x.call, why });
      return true;
    },
    payLabel(id, x) { return (x.tenant ? 'Trừ tiền phòng ' : 'Lương ') + x.call + ' (' + this.info(id).name.toLowerCase() + ' cà phê sách, ' + x.days + ' ngày'; },
    wageFor(id, n) { const x = this.get(id); return x ? r10k(x.wage * Math.max(0, n) / days()) : 0; },
    get monthly() { return this.ids().reduce((a, id) => a + S().list[id].wage, 0); },
    get monthlyWork() { return r10k(this.ids().reduce((a, id) => a + (this.studyOff(S().list[id]) ? 0 : S().list[id].wage * (1 - this.offDays(id).length / days())), 0)); },
    get owed() { return this.ids().reduce((a, id) => a + this.wageFor(id, S().list[id].days), 0); },

    // ----- Mỗi ngày / tháng -----
    day() {
      if (!this.ready) return;
      const d = today(), t = T(), yN = S().yN || 0;
      S().yN = 0;
      for (const id of this.ids()) {
        const x = S().list[id];
        if (x.wasOn) x.tired = Math.min(100, x.tired + t.day * (t.mood[x.mood] || 1) * (x.tenant ? TW().tired : 1) * (1 + Math.min(1, yN / t.busy) * t.busyMul));
        else x.tired = Math.max(0, x.tired - t.rest);
        if (x.tenant && !tenantOf(x.tenant)) { this.fire(id, 'donDi'); continue; }
        if (!this.away(id) && x.tired >= t.sick && U.chance(t.sickP)) { x.sickDay = d; DTC.emit('cafeStaff:sick', { id }); }
        x.wasOn = !this.away(id);
        if (x.wasOn) x.days++;
        else if (x.skipDay === d) DTC.emit('cafeStaff:skip', { id });
      }
    },
    month() {
      if (!this.ready) return;
      const from = Math.max(3, today() + 1);
      for (const id of this.ids()) { const x = S().list[id], md = this.moodData(id); x.skipDay = md.skip && U.chance(md.skip) ? U.int(from, 27) : null; }
    },
    pay() {
      if (!this.ready) return;
      const m = DTC.state.time.m, t = T();
      for (const id of this.ids()) {
        const x = S().list[id], a = this.wageFor(id, x.days);
        if (a > 0) DTC.Economy.add(-a, this.payLabel(id, x) + ')', 'quan', false, prop());
        x.days = 0;
        if (x.quitAt == null && x.tired >= t.quit && U.chance(t.quitP)) { this.fire(id); DTC.emit('cafeStaff:quitTired', { id, call: x.call }); continue; }
        if (x.quitAt != null && x.quitAt <= m) this.fire(id, 'nghi');
      }
    },

    // ----- Bước 6D3: sinh viên dãy Làng ĐH xin làm thêm (qs-lam-them), em Bảo xin phụ quán (qs-bao) -----
    // Việc còn trống (dọn bàn trước, rồi phục vụ, thu ngân, pha chế), không có người xin việc đang chờ
    get emptyRole() { return ['c-don', 'c-phuc', 'c-thu', 'c-pha'].find(id => !this.get(id) && !DTC.Hire.cands(id).length) || null; },
    tenantWorking(tid) { return this.ids().some(id => S().list[id].tenant === tid); },
    baoOf() { return DTC.Tenants.list().find(t => t.special && t.special.id === 'bao') || null; },
    askCheck() {
      if (!this.ready || !DTC.Cafe.own || !here()) return;
      const s = DTC.state, st = S(), m = s.time.m, mo = DTC.Clock.month;
      // Em Bảo: đã được giúp (cờ tin / hoc), chưa ra trường, quán còn việc trống
      const b = this.baoOf();
      if (b && !st.bao && !b.special.done && (b.special.f.tin || b.special.f.hoc) && b.leavingAt == null && !this.tenantWorking(b.id)
        && s.time.day >= TB().day && !TW().thi.includes(mo) && this.emptyRole && !DTC.Situations.waiting('qs-bao')) {
        st.bao = 'hoi';
        DTC.Situations.schedule('qs-bao', b.id, null, s.time.day + s.time.t + 0.05);
        return;
      }
      const W = TW();
      if (st.askM === m || s.time.day < W.day || W.thi.includes(mo) || W.he.includes(mo) || DTC.Situations.waiting('qs-lam-them') || DTC.Situations.waiting('qs-bao')) return;
      const role = this.emptyRole;
      if (!role) return;
      const list = DTC.Tenants.list().filter(t => W.types.includes(t.type) && t.leavingAt == null && !t.evicted && !(t.special && !t.special.done) && !this.tenantWorking(t.id) && t.happy >= W.minHappy);
      st.askM = m;
      if (!list.length || !U.chance(W.ask)) return;
      const t = U.pick(list);
      st.ask = { tid: t.id, role, tier: U.chance(0.5) ? 0 : 1 };   // tay nghề: Tập sự hoặc Lành nghề
      DTC.Situations.schedule('qs-lam-them', t.id, null, s.time.day + s.time.t + 0.05);
    },
    tenantWage(role, tier, mul = TW().wageMul) { return r50k(this.info(role).wage * DTC.Hire.tier(tier).wage * mul); },
    tenantPerson(t, role, tier, bao) {
      const m = DTC.state.time.m, mul = bao ? TB().wageMul : TW().wageMul;
      return { pid: 'tn-' + t.id, role, name: t.name, call: t.call, self: 'em', gender: t.gender || 'nam', age: t.age, look: JSON.parse(JSON.stringify(t.look)),
        tier, mood: bao ? TB().mood : DTC.Hire.rollMood(), trait: null, wage: this.tenantWage(role, tier, mul), known: null, nam: false, intro: '', note: '', vibe: null, sour: false,
        tenant: t.id, tenantMul: mul, bao: !!bao, lvM: m, hoc: false, poached: false, sourUntil: null };
    },
    sitEffect(e, who, ctx) {
      const st = S(), k = e.cafe;
      if (k === 'lamThem' || k === 'baoNhan') {
        const bao = k === 'baoNhan', a = bao ? null : st.ask;
        const t = who || (a && tenantOf(a.tid)) || (bao && this.baoOf());
        const role = a && !this.get(a.role) ? a.role : this.emptyRole;
        if (bao) st.bao = role && t ? 'lam' : null; else st.ask = null;
        if (!t || !role) { if (ctx) ctx.result = 'Việc trong quán có người làm hết rồi. ' + (t ? t.call : 'Người đó') + ' gãi đầu: “Dạ thôi để bữa khác.”'; return true; }
        this.hire(role, this.tenantPerson(t, role, bao ? TB().tier : a && a.tier != null ? a.tier : 1, bao));
        t.happy = U.clamp(t.happy + TW().happy, 0, 100);
        if (bao && DTC.Life && DTC.Life.note) DTC.Life.note(t, 'Phụ quán cà phê sách của chủ trọ');
        return true;
      }
      if (k === 'khongLamThem') { st.ask = null; if (who) who.happy = U.clamp(who.happy - 1, 0, 100); return true; }
      if (k === 'baoKhong') { st.bao = 'khong'; return true; }
      return false;
    },
    text(f) {
      if (!this.ready) return '';
      const a = S().ask;
      if (f === 'viec') { const r = a ? a.role : this.emptyRole; return r ? this.info(r).name.toLowerCase() : 'phụ'; }
      if (f === 'tien') return a ? U.moneyShort(this.tenantWage(a.role, a.tier != null ? a.tier : 1)) : '';
      if (f === 'baoTien') { const r = this.emptyRole || 'c-don'; return U.moneyShort(this.tenantWage(r, TB().tier, TB().wageMul)); }
      return '';
    },
    // Người thuê dọn đi thì thôi làm (sự kiện chạy trong dãy Làng ĐH)
    tenantOut(t) {
      if (!this.ready || !t || DTC.Props.cur !== prop()) return;
      for (const id of this.ids()) if (S().list[id].tenant === t.id) {
        const bao = S().list[id].bao;
        this.fire(id, bao ? null : 'donDi');
        if (bao) DTC.emit('cafeStaff:baoDi', { call: t.call, grad: t.leaveReason === 'raTruong' });
      }
    },
    // Hài lòng: người thuê đang làm thêm ở quán (kiếm thêm, gần nhà)
    parts(t) {
      if (!this.ready || !DTC.Cafe.own || DTC.Props.cur !== prop()) return [];
      return this.tenantWorking(t.id) ? [{ v: TW().happy, why: 'Làm thêm ở quán cà phê sách' }] : [];
    },
  });
})();
