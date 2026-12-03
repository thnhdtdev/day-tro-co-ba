// Hồ sơ chủ trọ: tên chủ trọ, tên dãy trọ (bảng hiệu ở cổng đổi theo), tài sản ước tính. Bảng Quản lý: js/ui/manage.js.
// state.profile = { name, house }
// Ngoại hình chủ trọ: data/looks.js → people.chuTro (V1 cố định, sau này cho tự ghép).
(function () {
  const C = () => DTC.CONFIG.profile;
  const clean = (text, max) => String(text || '').replace(/\s+/g, ' ').trim().slice(0, max);

  DTC.module('Profile', {
    newGame(s) { s.profile = { name: C().name, house: C().house }; },

    get name() { const p = DTC.state && DTC.state.profile; return p ? p.name : C().name; },
    get house() { const p = DTC.state && DTC.state.profile; return p ? p.house : C().house; },
    get look() { return DTC.Looks.fixed('chuTro'); },

    // Đổi tên. Trả false nếu tên trống
    rename(text) {
      const v = clean(text, C().nameMax);
      if (!v) return false;
      DTC.state.profile.name = v;
      DTC.emit('profile:change', {});
      return true;
    },
    renameHouse(text) {
      const v = clean(text, C().houseMax);
      if (!v) return false;
      DTC.state.profile.house = v;
      DTC.emit('profile:change', {});
      return true;
    },

    // Giá trị dãy trọ ước tính: mỗi phòng = giá hợp lý × số tháng (phòng tốt, nâng cấp nhiều thì đáng giá hơn)
    houseValue() {
      return DTC.state.rooms.reduce((a, r) => a + DTC.House.fairPrice(r.id) * C().roomMonths, 0);
    },
    // Tổng tài sản = tiền + giá trị dãy trọ − nợ
    assets() { return DTC.state.money + this.houseValue() - DTC.state.debt; },
  });
})();
