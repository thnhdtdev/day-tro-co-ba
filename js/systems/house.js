// Phòng: tình trạng, độ bền, tiện nghi, giá hợp lý, ai ở gần ai, bấm trúng phòng nào, tầng.
// Bố cục lấy từ data/house.js. state.rooms = [{ id, durability, tenant, rent, levels: {}, broken: [], leak }]
// Phòng chưa xây (requires, ví dụ tầng 2) không có trong state.rooms cho tới khi xây xong (state.built).
(function () {
  const D = DTC.data.house;

  // Vị trí theo tầng: gắn top (trần), bottom (sàn), feet (chỗ đặt chân trong phòng), walk (hành lang) vào bố cục phòng
  for (const r of D.rooms) {
    const f = D.floors[r.floor || 0];
    Object.assign(r, { floor: r.floor || 0, top: f.ceilY, bottom: f.floorY, feet: f.feet, walk: f.walk });
  }

  const roomState = (r, extra) => Object.assign({ id: r.id, levels: {}, broken: [], tenant: null }, D.start[r.id] || {}, extra);

  DTC.module('House', {
    newGame(s) {
      s.built = {};
      s.rooms = D.rooms.filter(r => !r.requires).map(r => roomState(r));
    },

    get(id) { return DTC.state.rooms.find(r => r.id === id); },
    // Căn hộ mini (Chương 3): phòng A của căn hộ trả bố cục gộp A + B (rộng gấp đôi, apt: true), js/systems/apartments.js
    layout(id) { return (DTC.Apts && DTC.Apts.layout(id)) || D.rooms.find(r => r.id === id); },
    built(id) { return !!this.get(id); },
    // Bố cục các phòng đã xây (để vẽ, bấm). Phòng B đã gộp vào căn hộ không có trong state.rooms nên tự rơi ra
    builtLayouts() { return D.rooms.filter(r => this.built(r.id)).map(r => this.layout(r.id)); },
    // Tên hiện: 'P6' hoặc 'Căn hộ P6–7'
    label(id) { return DTC.Apts ? DTC.Apts.label(id) : id; },

    // ----- Tầng -----
    floorOf(id) { return this.layout(id).floor; },
    floorBuilt(f) { const F = D.floors[f]; return !!F && (!F.requires || !!(DTC.state && DTC.state.built[F.requires])); },
    topFloor() { let f = 0; while (this.floorBuilt(f + 1)) f++; return f; },
    // Mép trên mái của tầng cao nhất (để khung nhìn và đồ trên mái biết chỗ)
    roofTop() { return D.floors[this.topFloor()].ceilY - 16; },
    // Mép trên thấy được của dãy: như roofTop, đang thi công tầng mới thì tính tới đỉnh giàn giáo (khung nhìn kéo lên thấy bảng)
    viewTop() {
      const c = DTC.state && DTC.state.construction, b = c && c.stage === 'thiCong' && D.builds[c.key];
      return b ? Math.min(this.roofTop(), D.floors[b.floor].ceilY - 20) : this.roofTop();
    },
    // Xây xong một hạng mục: thêm các phòng của nó vào state
    addBuilt(key, extra) {
      const s = DTC.state;
      s.built[key] = true;
      for (const r of D.rooms) if (r.requires === key && !this.get(r.id)) s.rooms.push(roomState(r, extra));
    },

    // ----- Ai ở gần ai -----
    // 1 = sát vách cùng tầng · verticalFactor = ngay trên / dưới · farFactor = còn lại
    closeness(a, b) {
      const A = this.layout(a), B = this.layout(b), N = DTC.CONFIG.neighbors;
      if (!A || !B || a === b) return 0;
      if (A.floor === B.floor && (A.x + A.w === B.x || B.x + B.w === A.x)) return 1;
      if (A.x < B.x + B.w && B.x < A.x + A.w && Math.abs(A.floor - B.floor) === 1) return N.verticalFactor;   // căn hộ rộng: chồng lên hai phòng
      return N.farFactor;
    },
    // Phòng sát vách hoặc ngay trên / dưới
    neighbors(id) { return DTC.state.rooms.map(r => r.id).filter(o => this.closeness(id, o) >= DTC.CONFIG.neighbors.verticalFactor); },

    // Phòng nằm ở toạ độ (x, y) trong cảnh, hoặc null (chỉ phòng đã xây)
    at(x, y) {
      const r = this.builtLayouts().find(r => x >= r.x && x < r.x + r.w && y >= r.top && y <= r.bottom);
      return r ? r.id : null;
    },

    // Bấm vào cảnh: main.js hỏi từng mô-đun (mô-đun nạp sau hỏi trước), ai nhận thì dừng
    tap(x, y) {
      const id = this.at(x, y);
      if (!id) return false;
      DTC.emit('room:tap', { id, x, y });
      return true;
    },

    // Giá hợp lý = (base + tổng giá trị tiện nghi + (sao − 3) × perStar − xuống cấp) × hệ số tầng
    // noRep: bỏ phần danh tiếng — người đang ở chỉ so giá với chất lượng phòng (không thì sao cao → thấy rẻ → vui → sao cao mãi)
    fairPrice(id, noRep) {
      const R = DTC.CONFIG.rent, room = this.get(id), lay = this.layout(id);
      const extra = DTC.Upkeep.rentAdd(id);
      const broken = room.durability < DTC.CONFIG.durability.brokenBelow ? R.brokenCut : 0;
      const mul = D.floors[lay.floor].priceMul || 1;
      const apt = DTC.Apts ? DTC.Apts.priceMul(id) : 1;           // căn hộ: hai phòng × 1,35
      return Math.round((R.base + extra + (noRep ? 0 : (DTC.state.rep - 3) * R.perStar) - broken) * mul * apt * DTC.BigEvents.priceMul / 10000) * 10000;   // tin metro: giá lên
    },
  });
})();
