// Phòng: tình trạng, độ bền, tiện nghi, giá hợp lý, phòng sát vách, bấm trúng phòng nào.
// Bố cục lấy từ data/house.js. state.rooms = [{ id, durability, tenant, rent, levels: {}, broken: [], leak }]
(function () {
  const D = DTC.data.house;

  // Vị trí theo tầng: gắn top (trần), bottom (sàn), feet (chỗ đặt chân) vào bố cục từng phòng
  for (const r of D.rooms) {
    const f = D.floors[r.floor || 0];
    Object.assign(r, { floor: r.floor || 0, top: f.ceilY, bottom: f.floorY, feet: f.feet });
  }

  DTC.module('House', {
    newGame(s) {
      s.rooms = D.rooms.map(r => Object.assign({ id: r.id, levels: {}, broken: [], tenant: null }, D.start[r.id]));
    },

    get(id) { return DTC.state.rooms.find(r => r.id === id); },
    layout(id) { return D.rooms.find(r => r.id === id); },
    index(id) { return D.rooms.findIndex(r => r.id === id); },

    // Phòng sát vách (trái, phải)
    neighbors(id) {
      const i = this.index(id);
      return [D.rooms[i - 1], D.rooms[i + 1]].filter(Boolean).map(r => r.id);
    },

    // Phòng nằm ở toạ độ (x, y) trong cảnh, hoặc null
    at(x, y) {
      const r = D.rooms.find(r => x >= r.x && x < r.x + r.w && y >= r.top && y <= r.bottom);
      return r ? r.id : null;
    },
    floorOf(id) { return this.layout(id).floor; },

    // Bấm vào cảnh: main.js hỏi từng mô-đun (mô-đun nạp sau hỏi trước), ai nhận thì dừng
    tap(x, y) {
      const id = this.at(x, y);
      if (!id) return false;
      DTC.emit('room:tap', { id, x, y });
      return true;
    },

    // Giá hợp lý = base + tổng giá trị tiện nghi + (sao − 3) × perStar; phòng xuống cấp thì trừ bớt
    // noRep: bỏ phần danh tiếng — người đang ở chỉ so giá với chất lượng phòng (không thì sao cao → thấy rẻ → vui → sao cao mãi)
    fairPrice(id, noRep) {
      const R = DTC.CONFIG.rent, room = this.get(id);
      const extra = DTC.Upkeep.rentAdd(id);
      const broken = room.durability < DTC.CONFIG.durability.brokenBelow ? R.brokenCut : 0;
      return Math.round((R.base + extra + (noRep ? 0 : (DTC.state.rep - 3) * R.perStar) - broken) / 10000) * 10000;
    },
  });
})();
