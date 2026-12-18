// Phòng: tình trạng, độ bền, tiện nghi, giá hợp lý, ai ở gần ai, bấm trúng phòng nào, tầng.
// Bố cục lấy từ data/house.js. state.rooms = [{ id, durability, tenant, rent, levels: {}, broken: [], leak }]
// Phòng chưa xây (requires, ví dụ tầng 2) không có trong state.rooms cho tới khi xây xong (state.built).
(function () {
  const D = DTC.data.house;

  // Vị trí theo tầng: gắn top (trần), bottom (sàn), feet (chỗ đặt chân trong phòng), walk (hành lang) vào bố cục phòng
  const place = () => {
    for (const r of D.rooms) {
      const f = D.floors[r.floor || 0];
      Object.assign(r, { floor: r.floor || 0, top: f.ceilY, bottom: f.floorY, feet: f.feet, walk: f.walk });
    }
  };
  place();

  // Nhiều dãy (Chương 4, js/systems/props.js): DTC.data.house là bố cục của dãy đang đứng.
  // Đổi dãy thì thay NỘI DUNG của chính object đó (giữ nguyên object, mảng, object con cấp một) vì nhiều file
  // đã giữ sẵn tham chiếu lúc nạp (const D = DTC.data.house, FL = D.floors, F = D.feet…).
  // Dãy khác = bố cục hẻm 47 + phần đè trong data/props.js (house). Toạ độ khung (cổng, sân phơi, x phòng) giữ như hẻm 47.
  const clone = o => JSON.parse(JSON.stringify(o));
  const BASE = clone(D);
  let using = 'hem47';
  function geometry(id) {
    const P = DTC.data.props && DTC.data.props.list[id];
    return Object.assign(clone(BASE), P && P.house ? clone(P.house) : {});
  }

  const roomState = (r, extra) => Object.assign({ id: r.id, levels: {}, broken: [], tenant: null }, D.start[r.id] || {}, extra);

  DTC.module('House', {
    newGame(s) {
      this.use('hem47');
      s.built = {};
      s.rooms = D.rooms.filter(r => !r.requires).map(r => roomState(r));
    },

    // Dãy đang dùng bố cục (Props.go gọi trước khi đổi phần riêng của dãy)
    get using() { return using; },
    use(id) {
      if (id === using) return;
      const G = geometry(id);
      for (const k of Object.keys(D)) if (!(k in G)) delete D[k];
      for (const [k, v] of Object.entries(G)) {
        const cur = D[k];
        if (Array.isArray(cur) && Array.isArray(v)) { cur.length = 0; cur.push(...v); }
        else if (cur && v && typeof cur === 'object' && typeof v === 'object' && !Array.isArray(cur) && !Array.isArray(v)) {
          for (const kk of Object.keys(cur)) delete cur[kk];
          Object.assign(cur, v);
        } else D[k] = v;
      }
      place();
      using = id;
    },
    // Phòng lúc mới có (dãy mới sang lại, js/systems/props.js): theo bố cục đang dùng
    freshRooms(built) { return D.rooms.filter(r => !r.requires || (built && built[r.requires])).map(r => roomState(r)); },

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
      const base = D.rentBase || R.base, metro = D.noMetro ? 1 : DTC.BigEvents.priceMul;   // Chương 4: dãy khu khác có giá gốc riêng, không ăn theo metro hẻm 47
      return Math.round((base + extra + (noRep ? 0 : (DTC.state.rep - 3) * R.perStar) - broken) * mul * apt * metro / 10000) * 10000;   // tin metro: giá lên
    },
  });
})();
