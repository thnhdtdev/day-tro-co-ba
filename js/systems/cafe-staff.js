// Người làm cà phê sách (KICH-BAN-QUAN.md Bước 6C). Số liệu: data/cafe.js staff (lương, tác dụng, mệt); tìm người: js/systems/hire.js
//   (vị trí 'c-pha' pha chế · 'c-phuc' phục vụ · 'c-don' dọn bàn, data/hire.js roles cafe: true). Người làm trong quán: js/gfx/cafe-scene.js;
//   mình đi vắng thì Pha chế bán giùm (js/systems/cafe.js awaySell).
//   Giống người làm quán cơm (js/systems/quan-staff.js) mà gọn hơn: không có người thuê làm thêm, không hùn.
//   Mỗi việc một người. Làm theo giờ mở cửa. Lương trả cuối tháng theo ngày làm (sổ nhóm 'quan', dãy Làng ĐH).
//   Tác dụng = bậc tay nghề (Hire.eff) × tính cách (data/staff.js moods mul) × Tay chân lanh lẹ × mệt.
//   Mệt (tired 0–100) lên theo ngày làm, xuống ngày nghỉ; mặc định mỗi tuần nghỉ một ngày (cả quán nghỉ chung), bỏ ngày nghỉ được,
//   cho về nghỉ hôm nay được (restDay). Mệt quá thì chậm, xin nghỉ (sickDay), cuối tháng có khi nghỉ việc. Làm biếng có ngày nghỉ ngang (skipDay).
// state.cafe.staff = { list: { vị trí: người (Hire.make) + { days, since, skipDay, quitAt, lvM, hoc, poached, sourUntil, tired, off, restDay, sickDay, wasOn } }, yN }
// Sự kiện: cafeStaff:change { id, on } · cafeStaff:skip { id } · cafeStaff:sick { id } · cafeStaff:quitTired { id, call } · staff:quit { id, call, why }
(function () {
  const U = DTC.util;
  const S = () => DTC.state.cafe.staff;
  const r10k = n => Math.round(n / 10000) * 10000;
  const days = () => DTC.CONFIG.time.daysPerMonth;
  const D = () => DTC.data.cafe.staff;
  const T = () => D().tired;
  const today = () => DTC.state.time.day;
  const prop = () => DTC.data.cafe.prop;

  DTC.module('CafeStaff', {
    init() {
      DTC.on('cafe:day', ({ day }) => { if (this.ready) S().yN = day.n || 0; });
      DTC.on('day:start', () => this.day());
      DTC.on('month:start', () => this.month());
      DTC.on('month:end', () => this.pay());
    },
    get ready() { return !!(DTC.state && DTC.state.cafe && DTC.state.cafe.staff); },
    get roles() { return D().roles; },
    get tiredData() { return T(); },
    info(id) { return this.roles.find(r => r.id === id) || null; },
    get(id) { return this.ready ? S().list[id] || null : null; },
    ids() { return this.ready ? Object.keys(S().list) : []; },
    offOn(x, d = today()) { return x.off != null && d % T().week === x.off; },
    // Hôm nay không tới: 'off' nghỉ tuần · 'rest' mình cho về nghỉ · 'skip' nghỉ ngang · 'sick' mệt xin nghỉ · null đi làm · 'none' chưa có người
    away(id, d = today()) {
      const x = this.get(id);
      if (!x) return 'none';
      if (x.restDay === d) return 'rest';
      if (x.sickDay === d) return 'sick';
      if (x.skipDay === d) return 'skip';
      if (this.offOn(x, d)) return 'off';
      return null;
    },
    awayText(id) { return { off: 'nghỉ tuần', rest: 'mình cho về nghỉ', sick: 'mệt xin nghỉ', skip: 'nghỉ ngang' }[this.away(id)] || 'nghỉ'; },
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
    // Phần ngày trong tháng Pha chế đi làm (bán giùm được) theo ngày nghỉ tuần
    get crewShare() {
      const x = this.get('c-pha');
      if (!x) return 0;
      let n = 0;
      for (let d = 1; d <= days(); d++) if (!this.offOn(x, d)) n++;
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
    payLabel(id, x) { return 'Lương ' + x.call + ' (' + this.info(id).name.toLowerCase() + ' cà phê sách, ' + x.days + ' ngày'; },
    wageFor(id, n) { const x = this.get(id); return x ? r10k(x.wage * Math.max(0, n) / days()) : 0; },
    get monthly() { return this.ids().reduce((a, id) => a + S().list[id].wage, 0); },
    get monthlyWork() { return r10k(this.ids().reduce((a, id) => a + S().list[id].wage * (1 - this.offDays(id).length / days()), 0)); },
    get owed() { return this.ids().reduce((a, id) => a + this.wageFor(id, S().list[id].days), 0); },

    // ----- Mỗi ngày / tháng -----
    day() {
      if (!this.ready) return;
      const d = today(), t = T(), yN = S().yN || 0;
      S().yN = 0;
      for (const id of this.ids()) {
        const x = S().list[id];
        if (x.wasOn) x.tired = Math.min(100, x.tired + t.day * (t.mood[x.mood] || 1) * (1 + Math.min(1, yN / t.busy) * t.busyMul));
        else x.tired = Math.max(0, x.tired - t.rest);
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
  });
})();
