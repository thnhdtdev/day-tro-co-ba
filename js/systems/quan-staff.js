// Người làm quán theo khu (KICH-BAN-QUAN.md Bước 2). Số liệu: data/quan.js staff (lương, tác dụng, mệt, người thuê làm thêm); tìm người: js/systems/hire.js
//   (vị trí 'q-muc' phụ bếp · 'q-thu' thu ngân · 'q-don' dọn rửa, data/hire.js roles quan: true). Người làm đứng trong quán: js/gfx/quan-scene.js.
//   Mỗi việc một người. Làm theo giờ mở cửa quán. Lương trả cuối tháng theo ngày làm (sổ nhóm 'quan').
//   Tác dụng = bậc tay nghề (Hire.eff) × tính cách (data/staff.js moods mul) × nét riêng Tay chân lanh lẹ × mệt.
//   Làm biếng: mỗi tháng có khi nghỉ ngang một ngày (skipDay) như người làm dãy trọ.
//   Bước 2C: mệt (tired 0–100) lên theo ngày làm, xuống ngày nghỉ; mặc định mỗi tuần nghỉ một ngày (off = ngày lệch, cả quán nghỉ chung một ngày),
//   bỏ ngày nghỉ được, cho về nghỉ hôm nay được (restDay). Mệt quá thì chậm, xin nghỉ (sickDay), cuối tháng có khi nghỉ việc.
//   Người thuê dãy KCN xin phụ quán (q-lam-them): tenant = mã người thuê, lương rẻ trừ vào tiền phòng, vui thêm, có ngày xưởng tăng ca (tcDay).
// state.quan.staff = { list: { vị trí: người (Hire.make) + { days, since, skipDay, quitAt, lvM, hoc, poached, sourUntil,
//                      tired, off (0..week−1 | null), restDay, sickDay, tcDay, wasOn, tenant, tenantMul } }, ask: { tid, role, tier } | null, askM, yN }
// Sự kiện: quanStaff:change { id, on } · quanStaff:skip { id } · quanStaff:sick { id } · quanStaff:tangCa { id } · quanStaff:quitTired { id }
//          staff:quit { id, call, why } (dùng chung với người làm dãy trọ)
// Thao tác tình huống: { quan: 'lamThem' | 'khongLamThem' } (Quan.sitEffect chuyển qua đây) · chữ {quan:viec} {quan:tien}
(function () {
  const U = DTC.util;
  const S = () => DTC.state.quan.staff;
  const r10k = n => Math.round(n / 10000) * 10000;
  const r50k = n => Math.round(n / 50000) * 50000;
  const days = () => DTC.CONFIG.time.daysPerMonth;
  const T = () => DTC.Quan.data.staff.tired;
  const TN = () => DTC.Quan.data.staff.tenant;
  const today = () => DTC.state.time.day;
  const prop = () => DTC.Quan.data.prop;
  // Người thuê ở dãy quán (KCN) còn ở không
  const tenantOf = id => { const P = DTC.Props; if (!id || !P || !P.has(prop())) return null; return P.cur === prop() ? DTC.Tenants.get(id) : P.run(prop(), () => DTC.Tenants.get(id)); };

  DTC.module('QuanStaff', {
    init() {
      DTC.on('quan:day', ({ day }) => { if (this.ready) S().yN = day.n || 0; });
      DTC.on('day:start', () => this.day());
      DTC.on('month:start', () => this.month());
      DTC.on('month:end', () => this.pay());
      DTC.on('prop:change', () => this.askCheck());
      DTC.on('tenant:out', ({ tenant }) => this.tenantOut(tenant));
    },
    afterLoad(s) {
      const st = s.quan && s.quan.staff;
      if (!st) return;
      for (const x of Object.values(st.list)) { if (x.tired == null) x.tired = 0; if (x.off === undefined) x.off = null; }
    },
    get ready() { return !!(DTC.state && DTC.state.quan && DTC.state.quan.staff); },
    get roles() { return DTC.Quan.data.staff.roles; },
    get tiredData() { return T(); },
    info(id) { return this.roles.find(r => r.id === id) || null; },
    get(id) { return this.ready ? S().list[id] || null : null; },
    ids() { return this.ready ? Object.keys(S().list) : []; },
    // Ngày nghỉ trong tuần: ngày d có phải ngày nghỉ của x không
    offOn(x, d = today()) { return x.off != null && d % T().week === x.off; },
    // Hôm nay không tới: lý do ('off' nghỉ tuần · 'rest' mình cho về nghỉ · 'skip' nghỉ ngang · 'sick' mệt xin nghỉ · 'tangCa' xưởng tăng ca) hoặc null
    away(id, d = today()) {
      const x = this.get(id);
      if (!x) return 'none';
      if (d === today() && DTC.Quan.shut) return 'dong';   // quán nghỉ hẳn (Tết, ngập): người làm ở nhà, không tính công
      if (x.restDay === d) return 'rest';
      if (x.sickDay === d) return 'sick';
      if (x.tcDay === d) return 'tangCa';
      if (x.skipDay === d) return 'skip';
      if (this.offOn(x, d)) return 'off';
      return null;
    },
    awayText(id) { return { off: 'nghỉ tuần', rest: 'mình cho về nghỉ', sick: 'mệt xin nghỉ', tangCa: 'xưởng tăng ca', skip: 'nghỉ ngang', dong: 'quán nghỉ' }[this.away(id)] || 'nghỉ'; },
    // Đang làm hôm nay
    has(id) { return !!this.get(id) && !this.away(id); },
    // Đang đứng làm trong quán (giờ mở cửa)
    here(id) { return this.has(id) && DTC.Quan.open(); },
    moodData(id) { const x = this.get(id), M = DTC.data.staff.moods; return (x && M.find(m => m.id === x.mood)) || M[1]; },
    // Mệt làm chậm: 1 khi dưới slow, tới 100 thì 1 − slowMax
    tiredMul(id) { const x = this.get(id), t = T(); if (!x || !(x.tired > t.slow)) return 1; return 1 - t.slowMax * Math.min(1, (x.tired - t.slow) / (100 - t.slow)); },
    // Hiệu quả (1 = người thường): bậc × tính cách × lanh lẹ × mệt; hôm nay nghỉ thì 0 (đang ở quán hay không: here / js/gfx/quan-scene.js)
    eff(id) {
      if (!this.has(id)) return 0;
      const x = this.get(id);
      return DTC.Hire.eff(x.tier) * this.moodData(id).mul * (x.trait === 'tay-nhanh' ? DTC.Quan.data.staff.fast : 1) * this.tiredMul(id);
    },
    mul(id) { return this.here(id) ? this.eff(id) : 0; },
    // Lời tác dụng (bảng Người làm, thẻ phỏng vấn)
    fx(id) { const r = this.info(id); return r ? r.fx : []; },

    // ----- Thuê / cho nghỉ (Hire.take gọi) -----
    hire(id, p) {
      if (!DTC.Quan.own) return { ok: false, why: 'Chưa có quán' };
      if (!this.info(id)) return { ok: false, why: 'Không có vị trí này' };
      if (this.get(id)) return { ok: false, why: 'Đang có người làm' };
      const m = DTC.state.time.m;
      const x = S().list[id] = Object.assign({}, p, { days: 1, since: m, skipDay: null, quitAt: p.quitAt != null ? p.quitAt : null, tired: 0, off: null, restDay: null, sickDay: null, tcDay: null, wasOn: true });
      x.off = this.freeOff(id);
      DTC.emit('quanStaff:change', { id, on: true });
      return { ok: true };
    },
    // Ngày nghỉ tuần: cả quán nghỉ chung một ngày (như quán cơm nghỉ Chủ nhật) để lúc vắng chủ chỉ đóng một ngày mỗi tuần;
    //   chưa ai có ngày nghỉ thì lấy ngày mai
    freeOff(id) {
      const used = this.ids().filter(k => k !== id).map(k => S().list[k].off).find(v => v != null);
      return used != null ? used : (today() + 1) % T().week;
    },
    // Phần ngày trong tháng người làm đủ để bán giùm (tính ngày nghỉ tuần; nghỉ ngang, mệt, tăng ca không tính trước)
    get crewShare() {
      const qr = DTC.Quan.fx.autoPay > 0, mu = this.get('q-muc'), th = this.get('q-thu');
      if (!mu || (!th && !qr)) return 0;
      let n = 0;
      for (let d = 1; d <= days(); d++) if (!this.offOn(mu, d) && (qr || !this.offOn(th, d))) n++;
      return n / days();
    },
    // Ngày nghỉ của tháng này để ghi lên bảng: [3, 10, 17, 24]
    offDays(id) { const x = this.get(id); if (!x || x.off == null) return []; const out = []; for (let d = 1; d <= days(); d++) if (d % T().week === x.off) out.push(d); return out; },
    setOff(id, on) { const x = this.get(id); if (!x) return; x.off = on ? this.freeOff(id) : null; DTC.emit('quanStaff:change', { id, on: true }); },
    // Cho về nghỉ hôm nay (không tính công hôm nay, mai đỡ mệt)
    sendHome(id) {
      const x = this.get(id);
      if (!x || this.away(id)) return false;
      x.restDay = today();
      if (x.wasOn) { x.wasOn = false; x.days = Math.max(0, x.days - 1); }
      DTC.emit('quanStaff:change', { id, on: true });
      return true;
    },
    // Cho nghỉ (hoặc tự nghỉ): trả lương những ngày đã làm
    fire(id, why) {
      const x = this.get(id);
      if (!x) return false;
      const paid = this.wageFor(id, x.days);
      if (paid > 0) DTC.Economy.add(-paid, this.payLabel(id, x) + ', nghỉ làm)', 'quan', false, prop());
      delete S().list[id];
      DTC.emit('quanStaff:change', { id, on: false });
      if (why) DTC.emit('staff:quit', { id, call: x.call, why });
      return true;
    },
    payLabel(id, x) {
      const job = this.info(id).name.toLowerCase() + ' quán cơm, ' + x.days + ' ngày';
      return x.tenant && !x.lua ? 'Trừ tiền phòng ' + x.call + ' (' + job : 'Lương ' + x.call + ' (' + job;
    },
    wageFor(id, n) { const x = this.get(id); return x ? r10k(x.wage * Math.max(0, n) / days()) : 0; },
    get monthly() { return this.ids().reduce((a, id) => a + S().list[id].wage, 0); },
    // Lương ước một tháng (trừ ngày nghỉ tuần, lương theo ngày làm)
    get monthlyWork() { return r10k(this.ids().reduce((a, id) => a + S().list[id].wage * (1 - this.offDays(id).length / days()), 0)); },
    // Lương đã làm tháng này, chưa trả (tab Tài sản)
    get owed() { return this.ids().reduce((a, id) => a + this.wageFor(id, S().list[id].days), 0); },

    // ----- Mỗi ngày / tháng -----
    day() {
      if (!this.ready) return;
      const d = today(), t = T(), yN = S().yN || 0;
      S().yN = 0;
      for (const id of this.ids()) {
        const x = S().list[id];
        // Người thuê làm thêm mà đã dọn đi (lỡ không bắt được sự kiện)
        if (x.tenant && !tenantOf(x.tenant)) { this.fire(id, 'donDi'); continue; }
        // Hôm qua làm thì mệt thêm, nghỉ thì đỡ
        if (x.wasOn) x.tired = Math.min(100, x.tired + t.day * (t.mood[x.mood] || 1) * (x.tenant ? TN().tired : 1) * (1 + Math.min(1, yN / t.busy) * t.busyMul));
        else x.tired = Math.max(0, x.tired - t.rest);
        // Hôm nay: xưởng tăng ca (người thuê làm thêm) · mệt quá xin nghỉ
        if (!this.away(id)) {
          if (x.tenant && !x.lua && U.chance(TN().tangCa)) { x.tcDay = d; DTC.emit('quanStaff:tangCa', { id }); }
          else if (x.tired >= t.sick && U.chance(t.sickP)) { x.sickDay = d; DTC.emit('quanStaff:sick', { id }); }
        }
        x.wasOn = !this.away(id);
        if (x.wasOn) x.days++;
        else if (x.skipDay === d) DTC.emit('quanStaff:skip', { id });
      }
      this.askCheck();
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
        // Mệt quá cả tháng: có khi xin nghỉ hẳn
        if (!x.lua && x.quitAt == null && x.tired >= t.quit && U.chance(t.quitP)) { this.fire(id); DTC.emit('quanStaff:quitTired', { id, call: x.call }); continue; }
        if (x.quitAt != null && x.quitAt <= m) this.fire(id, 'nghi');
      }
      DTC.Quan.luaSplit();                            // hùn với chị Lụa: chia lời sau khi trả lương (Bước 4B)
    },

    // ----- Người thuê dãy KCN xin phụ quán (tình huống q-lam-them) -----
    // Việc còn trống (dọn rửa trước, rồi thu ngân, phụ bếp)
    get emptyRole() { return ['q-don', 'q-thu', 'q-muc'].find(id => !this.get(id) && !DTC.Hire.cands(id).length) || null; },
    tenantWorking(tid) { return this.ids().some(id => S().list[id].tenant === tid); },
    askCheck() {
      if (!this.ready || !DTC.Quan.own) return;
      const s = DTC.state, st = S(), C = TN(), m = s.time.m;
      if (st.askM === m || s.time.day < C.day || DTC.Props.cur !== prop()) return;
      if (DTC.Situations.waiting('q-lam-them')) return;
      const role = this.emptyRole;
      if (!role) return;
      const list = DTC.Tenants.list().filter(t => C.types.includes(t.type) && t.leavingAt == null && !t.evicted && !this.tenantWorking(t.id) && t.happy >= 30);
      st.askM = m;
      if (!list.length || !U.chance(C.ask)) return;
      const t = U.pick(list);
      st.ask = { tid: t.id, role, tier: U.chance(0.5) ? 0 : 1 };   // tay nghề: Tập sự hoặc Lành nghề
      DTC.Situations.schedule('q-lam-them', t.id, null, s.time.day + s.time.t + 0.05);
    },
    // Lương đề nghị cho người thuê (trừ vào tiền phòng)
    tenantWage(role, tier) { return r50k(this.info(role).wage * DTC.Hire.tier(tier).wage * TN().wageMul); },
    tenantPerson(t, role, tier) {
      const pre = t.call.split(' ')[0], self = ['anh', 'chị', 'bé', 'em'].includes(pre) ? 'em' : pre === 'chú' || pre === 'cô' ? pre : 'tui';
      const m = DTC.state.time.m;
      return { pid: 'tn-' + t.id, role, name: t.name, call: t.call, self, gender: t.gender || 'nam', age: t.age, look: JSON.parse(JSON.stringify(t.look)),
        tier, mood: DTC.Hire.rollMood(), trait: null, wage: this.tenantWage(role, tier), known: null, nam: false, intro: '', note: '', vibe: null, sour: false,
        tenant: t.id, tenantMul: TN().wageMul, lvM: m, hoc: false, poached: false, sourUntil: null };
    },
    sitEffect(e, who, ctx) {
      const st = S(), a = st.ask;
      if (e.quan === 'lamThem') {
        const t = who || (a && tenantOf(a.tid));
        const role = a && !this.get(a.role) ? a.role : this.emptyRole;
        st.ask = null;
        if (!t || !role) { if (ctx) ctx.result = 'Việc đó có người làm rồi. ' + (t ? t.call : 'Người đó') + ' gãi đầu: “Dạ thôi để bữa khác.”'; return true; }
        const p = this.tenantPerson(t, role, a && a.tier != null ? a.tier : 1);
        this.hire(role, p);
        t.happy = U.clamp(t.happy + TN().happy, 0, 100);
        return true;
      }
      if (e.quan === 'khongLamThem') { st.ask = null; if (who) who.happy = U.clamp(who.happy - 1, 0, 100); return true; }
      return false;
    },
    text(f) {
      const a = this.ready && S().ask;
      if (!a) return '';
      if (f === 'viec') return this.info(a.role).name.toLowerCase();
      if (f === 'tien') return U.moneyShort(this.tenantWage(a.role, a.tier != null ? a.tier : 1));
      return '';
    },
    // Người thuê dọn đi thì thôi làm (sự kiện chạy trong dãy KCN)
    tenantOut(t) {
      if (!this.ready || !t || DTC.Props.cur !== prop()) return;
      for (const id of this.ids()) if (S().list[id].tenant === t.id) this.fire(id, 'donDi');
    },
    // Hài lòng: người thuê đang phụ quán (kiếm thêm, gần nhà)
    parts(t) {
      if (!this.ready || !DTC.Quan.own || DTC.Props.cur !== prop()) return [];
      return this.ids().some(id => S().list[id].tenant === t.id) ? [{ v: TN().happy, why: 'Phụ quán cơm kiếm thêm' }] : [];
    },
  });
})();
