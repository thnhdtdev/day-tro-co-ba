// Người làm quán theo khu (KICH-BAN-QUAN.md Bước 2). Số liệu: data/quan.js staff (lương, tác dụng); tìm người: js/systems/hire.js
//   (vị trí 'q-muc' phụ bếp · 'q-thu' thu ngân · 'q-don' dọn rửa, data/hire.js roles quan: true). Người làm đứng trong quán: js/gfx/quan-scene.js.
//   Mỗi việc một người. Làm theo giờ mở cửa quán. Lương trả cuối tháng theo ngày làm (sổ nhóm 'quan').
//   Tác dụng = bậc tay nghề (Hire.eff) × tính cách (data/staff.js moods mul) × nét riêng Tay chân lanh lẹ.
//   Làm biếng: mỗi tháng có khi nghỉ ngang một ngày (skipDay) như người làm dãy trọ.
// state.quan.staff = { list: { vị trí: người (Hire.make) + { days, since, skipDay, quitAt, lvM, hoc, poached, sourUntil } } }
// Sự kiện: quanStaff:change { id, on } · staff:quit { id, call, why } (dùng chung với người làm dãy trọ)
(function () {
  const U = DTC.util;
  const S = () => DTC.state.quan.staff;
  const r10k = n => Math.round(n / 10000) * 10000;
  const days = () => DTC.CONFIG.time.daysPerMonth;

  DTC.module('QuanStaff', {
    init() {
      DTC.on('day:start', () => this.day());
      DTC.on('month:start', () => this.month());
      DTC.on('month:end', () => this.pay());
    },
    get ready() { return !!(DTC.state && DTC.state.quan && DTC.state.quan.staff); },
    get roles() { return DTC.Quan.data.staff.roles; },
    info(id) { return this.roles.find(r => r.id === id) || null; },
    get(id) { return this.ready ? S().list[id] || null : null; },
    ids() { return this.ready ? Object.keys(S().list) : []; },
    // Đang làm hôm nay (không nghỉ ngang)
    has(id) { const x = this.get(id); return !!x && x.skipDay !== DTC.state.time.day; },
    // Đang đứng làm trong quán (giờ mở cửa)
    here(id) { return this.has(id) && DTC.Quan.open(); },
    moodData(id) { const x = this.get(id), M = DTC.data.staff.moods; return (x && M.find(m => m.id === x.mood)) || M[1]; },
    // Hiệu quả (1 = người thường): bậc × tính cách × lanh lẹ; hôm nay nghỉ thì 0 (đang ở quán hay không: here / js/gfx/quan-scene.js)
    eff(id) {
      if (!this.has(id)) return 0;
      const x = this.get(id);
      return DTC.Hire.eff(x.tier) * this.moodData(id).mul * (x.trait === 'tay-nhanh' ? DTC.Quan.data.staff.fast : 1);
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
      S().list[id] = Object.assign({}, p, { days: 1, since: m, skipDay: null, quitAt: p.quitAt != null ? p.quitAt : null });
      DTC.emit('quanStaff:change', { id, on: true });
      return { ok: true };
    },
    // Cho nghỉ (hoặc tự nghỉ): trả lương những ngày đã làm
    fire(id, why) {
      const x = this.get(id);
      if (!x) return false;
      const paid = this.wageFor(id, x.days);
      if (paid > 0) DTC.Economy.add(-paid, 'Lương ' + x.call + ' (' + this.info(id).name.toLowerCase() + ' quán cơm, ' + x.days + ' ngày, nghỉ làm)', 'quan', false, DTC.Quan.data.prop);
      delete S().list[id];
      DTC.emit('quanStaff:change', { id, on: false });
      if (why) DTC.emit('staff:quit', { id, call: x.call, why });
      return true;
    },
    wageFor(id, n) { const x = this.get(id); return x ? r10k(x.wage * Math.max(0, n) / days()) : 0; },
    get monthly() { return this.ids().reduce((a, id) => a + S().list[id].wage, 0); },
    // Lương đã làm tháng này, chưa trả (tab Tài sản)
    get owed() { return this.ids().reduce((a, id) => a + this.wageFor(id, S().list[id].days), 0); },

    // ----- Mỗi ngày / tháng -----
    day() {
      if (!this.ready) return;
      const d = DTC.state.time.day;
      for (const id of this.ids()) { const x = S().list[id]; if (x.skipDay === d) DTC.emit('quanStaff:skip', { id }); else x.days++; }
    },
    month() {
      if (!this.ready) return;
      const from = Math.max(3, DTC.state.time.day + 1);
      for (const id of this.ids()) { const x = S().list[id], md = this.moodData(id); x.skipDay = md.skip && U.chance(md.skip) ? U.int(from, 27) : null; }
    },
    pay() {
      if (!this.ready) return;
      const m = DTC.state.time.m;
      for (const id of this.ids()) {
        const x = S().list[id], a = this.wageFor(id, x.days);
        if (a > 0) DTC.Economy.add(-a, 'Lương ' + x.call + ' (' + this.info(id).name.toLowerCase() + ' quán cơm, ' + x.days + ' ngày)', 'quan', false, DTC.Quan.data.prop);
        x.days = 0;
        if (x.quitAt != null && x.quitAt <= m) this.fire(id, 'nghi');
      }
    },
  });
})();
