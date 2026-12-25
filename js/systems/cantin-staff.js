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
// Sân thượng tối (Bước C): 'v-rbar' pha chế · 'v-rphuc' phục vụ · 'v-rnuong' đứng bếp nướng (roof: true trong data/cantin.js staff.roles): mở khi sân thượng
//   sửa xong (bếp nướng cần nâng bếp nướng), làm buổi tối kể cả cuối tuần, nghỉ thứ Hai (staff.roofOff), không nghỉ theo căn tin. Cảnh: js/gfx/cantin-roof-scene.js;
//   vắng chủ: js/systems/cantin-roof.js awaySell. Mệt tính theo số món sân thượng hôm qua (yR).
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
      DTC.on('roof:day', ({ day }) => { if (this.ready) S().yR = day.n || 0; });
      DTC.on('day:start', () => this.day());
      DTC.on('month:start', () => this.month());
      DTC.on('month:end', () => this.pay());
    },
    get ready() { return !!(DTC.state && DTC.state.cantin && DTC.state.cantin.staff); },
    get roles() { return D().roles; },
    get tiredData() { return T(); },
    // Ngày nghỉ cố định theo toà (hire-panel.js không hiện nút bỏ ngày nghỉ)
    get fixedOff() { return 'nghỉ thứ Bảy, Chủ nhật theo toà (không tính công)'; },
    fixedOffFor(id) { return this.isRoof(id) ? 'làm ca tối sân thượng, nghỉ thứ Hai (không tính công)' : this.fixedOff; },
    info(id) { return this.roles.find(r => r.id === id) || null; },
    isRoof(id) { const r = this.info(id); return !!(r && r.roof); },
    // Vị trí mở chưa: Bếp cần nâng cấp bếp; người làm sân thượng cần sân thượng sửa xong (bếp nướng: có bếp nướng)
    roleOpen(id) {
      const r = this.info(id);
      if (!r) return false;
      if (r.roof) return !!DTC.CantinRoof && DTC.CantinRoof.built && (!r.needNuong || DTC.CantinRoof.lv('nuong') >= r.needNuong);
      return !r.needBep || DTC.Cantin.lv('bep') >= r.needBep;
    },
    get(id) { return this.ready ? S().list[id] || null : null; },
    ids() { return this.ready ? Object.keys(S().list) : []; },
    // Ngày nghỉ: căn tin nghỉ cuối tuần theo toà; sân thượng nghỉ thứ Hai (x.roof)
    offOn(x, d = today()) { return x && x.roof ? d % 7 === D().roofOff : DTC.Cantin.weekend(d); },
    // Hôm nay không tới: 'dong' căn tin nghỉ · 'off' cuối tuần · 'rest' mình cho về nghỉ · 'skip' nghỉ ngang · 'sick' mệt xin nghỉ · null đi làm · 'none' chưa có người
    away(id, d = today()) {
      const x = this.get(id);
      if (!x) return 'none';
      if (d === today() && DTC.Cantin.shut && !x.roof) return 'dong';   // căn tin nghỉ hôm nay (toà cúp điện): người làm ở nhà, không tính công
      if (x.restDay === d) return 'rest';
      if (x.sickDay === d) return 'sick';
      if (x.skipDay === d) return 'skip';
      if (this.offOn(x, d)) return 'off';
      return null;
    },
    awayText(id) { if (this.away(id) === 'off' && this.isRoof(id)) return 'nghỉ thứ Hai'; return { off: 'nghỉ cuối tuần', rest: 'mình cho về nghỉ', sick: 'mệt xin nghỉ', skip: 'nghỉ ngang', dong: 'căn tin nghỉ hôm nay' }[this.away(id)] || 'nghỉ'; },
    has(id) { return !!this.get(id) && !this.away(id); },
    here(id) { return this.has(id) && (this.isRoof(id) ? DTC.CantinRoof.open() : DTC.Cantin.open()); },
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
      if (!this.roleOpen(id)) return { ok: false, why: this.isRoof(id) ? (DTC.CantinRoof.built ? 'Chưa có bếp nướng' : 'Sân thượng chưa sửa xong') : 'Chưa có bếp' };
      if (this.get(id)) return { ok: false, why: 'Đang có người làm' };
      const look = Object.assign({}, p.look, { gear: (p.look.gear || []).filter(g => g !== 'tap-de').concat(['tap-de']), acc: D().apron });   // mặc tạp dề căn tin
      const roof = this.isRoof(id), tag = { roof }, h = DTC.Clock.hour;
      // làm hôm nay không: căn tin chưa đóng (trước 19h) / sân thượng chưa đóng (trước giờ đóng)
      const on = !this.offOn(tag) && (roof ? h < DTC.CantinRoof.hours[1] : true);
      S().list[id] = Object.assign({}, p, { look, roof, days: on ? 1 : 0, since: DTC.state.time.m, skipDay: null, quitAt: p.quitAt != null ? p.quitAt : null, tired: 0, restDay: null, sickDay: null, wasOn: on });
      DTC.emit('cantinStaff:change', { id, on: true });
      return { ok: true };
    },
    // Phần ngày trong tháng Pha chế sân thượng đi làm (bán giùm được)
    get roofShare() {
      const x = this.get('v-rbar');
      if (!x) return 0;
      let n = 0;
      for (let d = 1; d <= days(); d++) if (!this.offOn(x, d)) n++;
      return n / days();
    },
    // Phần ngày trong tháng Thu ngân + Barista cùng đi làm (bán giùm được): ngày thường
    get crewShare() {
      if (CREW.some(id => !this.get(id))) return 0;
      let n = 0;
      for (let d = 1; d <= days(); d++) if (!DTC.Cantin.weekend(d)) n++;
      return n / days();
    },
    offDays(id) { const x = id ? this.get(id) || { roof: this.isRoof(id) } : null, out = []; for (let d = 1; d <= days(); d++) if (this.offOn(x, d)) out.push(d); return out; },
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
    payLabel(id, x) { return 'Lương ' + x.call + ' (' + this.info(id).name.toLowerCase() + (x.roof ? '' : ' căn tin') + ', ' + x.days + ' ngày'; },
    wageFor(id, n) { const x = this.get(id); return x ? r10k(x.wage * Math.max(0, n) / days()) : 0; },
    get monthly() { return this.ids().reduce((a, id) => a + S().list[id].wage, 0); },
    // Lương ước một tháng theo ngày làm: căn tin (roof false) hay sân thượng (roof true)
    work(roof) { return r10k(this.ids().filter(id => !!S().list[id].roof === !!roof).reduce((a, id) => a + S().list[id].wage * (1 - this.offDays(id).length / days()), 0)); },
    get monthlyWork() { return this.work(false); },
    get roofWork() { return this.work(true); },
    get owed() { return this.ids().reduce((a, id) => a + this.wageFor(id, S().list[id].days), 0); },

    // ----- Mỗi ngày / tháng -----
    day() {
      if (!this.ready) return;
      const d = today(), t = T(), yN0 = S().yN || 0, yR = S().yR || 0;
      S().yN = 0; S().yR = 0;
      for (const id of this.ids()) {
        const x = S().list[id], yN = x.roof ? yR : yN0;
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
        while (d != null && this.offOn(x, d)) d++;                   // nghỉ ngang ngày đi làm mới có chuyện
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
