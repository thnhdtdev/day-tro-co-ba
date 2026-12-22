// Người làm căn tin văn phòng (KICH-BAN-QUAN.md Bước 7C). Số liệu: data/cantin.js staff (lương, tác dụng, mệt); tìm người: js/systems/hire.js
//   (vị trí 'v-thu' thu ngân · 'v-bar' barista · 'v-bep' bếp (mở khi có bếp) · 'v-don' dọn + đóng gói, data/hire.js roles cantin: true).
//   Người làm trong quán: js/gfx/cantin-scene.js; mình đi vắng thì Thu ngân + Barista bán giùm (js/systems/cantin.js awaySell).
//   Bản gọn của người làm cà phê sách (js/systems/cafe-staff.js): không người thuê làm thêm.
//   Khác: thứ Bảy, Chủ nhật toà vắng nên ai cũng nghỉ theo toà (ngày nghỉ cố định, không bỏ được), không tính công hai ngày đó.
//   Mỗi việc một người. Làm theo giờ mở cửa. Lương trả cuối tháng theo ngày làm (sổ nhóm 'quan', dãy Phố TT).
//   Tác dụng = bậc tay nghề (Hire.eff) × tính cách (data/staff.js moods mul) × Tay chân lanh lẹ × mệt.
//   Mệt (tired 0–100) lên theo ngày làm, xuống ngày nghỉ; cho về nghỉ hôm nay được (restDay). Mệt quá thì chậm, xin nghỉ (sickDay),
//   cuối tháng có khi nghỉ việc. Làm biếng có ngày nghỉ ngang (skipDay).
// state.cantin.staff = { list: { vị trí: người (Hire.make) + { days, since, skipDay, quitAt, lvM, hoc, poached, sourUntil, tired, restDay, sickDay, wasOn } }, yN }
// Sự kiện: cantinStaff:change { id, on } · cantinStaff:skip { id } · cantinStaff:sick { id } · cantinStaff:quitTired { id, call } · staff:quit { id, call, why }
(function () {
  const U = DTC.util;
  const S = () => DTC.state.cantin.staff;
  const r10k = n => Math.round(n / 10000) * 10000;
  const days = () => DTC.CONFIG.time.daysPerMonth;
  const D = () => DTC.data.cantin.staff;
  const T = () => D().tired;
  const today = () => DTC.state.time.day;
  const prop = () => DTC.data.cantin.prop;
  const CREW = ['v-thu', 'v-bar'];

  DTC.module('CantinStaff', {
    newGame(s) { if (s.cantin) s.cantin.staff = { list: {}, yN: 0 }; },
    afterLoad(s) { if (s.cantin && !s.cantin.staff) s.cantin.staff = { list: {}, yN: 0 }; },
    init() {
      DTC.on('cantin:day', ({ day }) => { if (this.ready) S().yN = day.n || 0; });
      DTC.on('day:start', () => this.day());
      DTC.on('month:start', () => this.month());
      DTC.on('month:end', () => this.pay());
    },
    get ready() { return !!(DTC.state && DTC.state.cantin && DTC.state.cantin.staff); },
    get roles() { return D().roles; },
    get tiredData() { return T(); },
    // Ngày nghỉ cố định theo toà (hire-panel.js không hiện nút bỏ ngày nghỉ)
    get fixedOff() { return 'nghỉ thứ Bảy, Chủ nhật theo toà (không tính công)'; },
    info(id) { return this.roles.find(r => r.id === id) || null; },
    // Vị trí mở chưa: Bếp cần nâng cấp bếp
    roleOpen(id) { const r = this.info(id); return !!r && (!r.needBep || DTC.Cantin.lv('bep') >= r.needBep); },
    get(id) { return this.ready ? S().list[id] || null : null; },
    ids() { return this.ready ? Object.keys(S().list) : []; },
    offOn(x, d = today()) { return DTC.Cantin.weekend(d); },
    // Hôm nay không tới: 'dong' căn tin nghỉ · 'off' cuối tuần · 'rest' mình cho về nghỉ · 'skip' nghỉ ngang · 'sick' mệt xin nghỉ · null đi làm · 'none' chưa có người
    away(id, d = today()) {
      const x = this.get(id);
      if (!x) return 'none';
      if (d === today() && DTC.Cantin.shut) return 'dong';   // căn tin nghỉ hôm nay (toà cúp điện): người làm ở nhà, không tính công
      if (x.restDay === d) return 'rest';
      if (x.sickDay === d) return 'sick';
      if (x.skipDay === d) return 'skip';
      if (this.offOn(x, d)) return 'off';
      return null;
    },
    awayText(id) { return { off: 'nghỉ cuối tuần', rest: 'mình cho về nghỉ', sick: 'mệt xin nghỉ', skip: 'nghỉ ngang', dong: 'căn tin nghỉ hôm nay' }[this.away(id)] || 'nghỉ'; },
    has(id) { return !!this.get(id) && !this.away(id); },
    here(id) { return this.has(id) && DTC.Cantin.open(); },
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
      if (!DTC.Cantin.own) return { ok: false, why: 'Chưa thuê căn tin' };
      if (!this.info(id)) return { ok: false, why: 'Không có vị trí này' };
      if (!this.roleOpen(id)) return { ok: false, why: 'Chưa có bếp' };
      if (this.get(id)) return { ok: false, why: 'Đang có người làm' };
      const look = Object.assign({}, p.look, { gear: (p.look.gear || []).filter(g => g !== 'tap-de').concat(['tap-de']), acc: D().apron });   // mặc tạp dề căn tin
      S().list[id] = Object.assign({}, p, { look, days: this.offOn(null) ? 0 : 1, since: DTC.state.time.m, skipDay: null, quitAt: p.quitAt != null ? p.quitAt : null, tired: 0, restDay: null, sickDay: null, wasOn: !this.offOn(null) });
      DTC.emit('cantinStaff:change', { id, on: true });
      return { ok: true };
    },
    // Phần ngày trong tháng Thu ngân + Barista cùng đi làm (bán giùm được): ngày thường
    get crewShare() {
      if (CREW.some(id => !this.get(id))) return 0;
      let n = 0;
      for (let d = 1; d <= days(); d++) if (!DTC.Cantin.weekend(d)) n++;
      return n / days();
    },
    offDays() { const out = []; for (let d = 1; d <= days(); d++) if (DTC.Cantin.weekend(d)) out.push(d); return out; },
    setOff() { /* nghỉ theo toà, không đổi được */ },
    sendHome(id) {
      const x = this.get(id);
      if (!x || this.away(id)) return false;
      x.restDay = today();
      if (x.wasOn) { x.wasOn = false; x.days = Math.max(0, x.days - 1); }
      DTC.emit('cantinStaff:change', { id, on: true });
      return true;
    },
    // Căn tin nghỉ giữa ngày (tình huống): ai đã tính công hôm nay thì bỏ ngày đó
    closeToday() {
      if (!this.ready) return;
      for (const id of this.ids()) { const x = S().list[id]; if (x.wasOn) { x.wasOn = false; x.days = Math.max(0, x.days - 1); } }
      DTC.emit('cantinStaff:change', { id: null, on: true });
    },
    fire(id, why) {
      const x = this.get(id);
      if (!x) return false;
      const paid = this.wageFor(id, x.days);
      if (paid > 0) DTC.Economy.add(-paid, this.payLabel(id, x) + ', nghỉ làm)', 'quan', false, prop());
      delete S().list[id];
      DTC.emit('cantinStaff:change', { id, on: false });
      if (why) DTC.emit('staff:quit', { id, call: x.call, why });
      return true;
    },
    payLabel(id, x) { return 'Lương ' + x.call + ' (' + this.info(id).name.toLowerCase() + ' căn tin, ' + x.days + ' ngày'; },
    wageFor(id, n) { const x = this.get(id); return x ? r10k(x.wage * Math.max(0, n) / days()) : 0; },
    get monthly() { return this.ids().reduce((a, id) => a + S().list[id].wage, 0); },
    get monthlyWork() { const f = 1 - this.offDays().length / days(); return r10k(this.ids().reduce((a, id) => a + S().list[id].wage * f, 0)); },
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
        if (!this.away(id) && x.tired >= t.sick && U.chance(t.sickP)) { x.sickDay = d; DTC.emit('cantinStaff:sick', { id }); }
        x.wasOn = !this.away(id);
        if (x.wasOn) x.days++;
        else if (x.skipDay === d) DTC.emit('cantinStaff:skip', { id });
      }
    },
    month() {
      if (!this.ready) return;
      const from = Math.max(3, today() + 1);
      for (const id of this.ids()) {
        const x = S().list[id], md = this.moodData(id);
        let d = md.skip && U.chance(md.skip) ? U.int(from, 27) : null;
        while (d != null && DTC.Cantin.weekend(d)) d++;              // nghỉ ngang ngày thường mới có chuyện
        x.skipDay = d;
      }
    },
    pay() {
      if (!this.ready) return;
      const m = DTC.state.time.m, t = T();
      for (const id of this.ids()) {
        const x = S().list[id], a = this.wageFor(id, x.days);
        if (a > 0) DTC.Economy.add(-a, this.payLabel(id, x) + ')', 'quan', false, prop());
        x.days = 0;
        if (x.quitAt == null && x.tired >= t.quit && U.chance(t.quitP)) { this.fire(id); DTC.emit('cantinStaff:quitTired', { id, call: x.call }); continue; }
        if (x.quitAt != null && x.quitAt <= m) this.fire(id, 'nghi');
      }
    },
  });
})();
