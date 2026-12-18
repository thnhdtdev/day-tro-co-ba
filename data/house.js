// Dãy trọ: bố cục trên màn hình và tình trạng lúc bắt đầu.
// Toạ độ tính bằng điểm pixel art, gốc ở góc trên trái của cảnh (xem DTC.CONFIG.view).
// Nhìn như nhà búp bê: thấy bên trong 4 phòng, trước phòng là hành lang chung, dưới cùng là hẻm.
// Đổi số phòng / kích thước phòng: chỉ sửa ở đây, scene.js, house.js, people.js tự theo.
DTC.data.house = {
  world: { W: 330 },          // bề ngang dãy trọ (cổng + 4 phòng + sân phơi), dùng để canh giữa

  // Giới hạn khung nhìn được kéo tới (V2: hẻm dài ra hai bên cho khu phố, trên cao chừa chỗ cho tầng)
  bounds: { x0: -190, x1: 600, top: 20, bottom: 200 },   // top tự nâng lên khi có tầng (House.roofTop)

  // Nhà phố hai bên hẻm: 0 nhà cô Tư (tầng trệt cho anh Sơn mở quán cà phê) · 1 tiệm tạp hoá của chủ trọ (sát cổng)
  //   · 2 nhà chú Bảy tổ trưởng · 3 nhà cuối hẻm (Trọ Xanh, V2)
  shopLot: 1,
  lots: [
    { x: -182, w: 82, color: '#d9a48f', floors: 3 },
    { x: -96,  w: 84, color: '#a5b9cc', floors: 2 },
    { x: 376,  w: 96, color: '#c9c08f', floors: 2 },
    { x: 478,  w: 112, color: '#b3a3c4', floors: 3 },
  ],

  // Tầng (V2): mỗi tầng có trần, sàn, chỗ đặt chân trong phòng (feet), chỗ đặt chân ngoài hành lang (walk).
  // Tầng 0 là tầng trệt (hành lang là nền gạch trước phòng). Tầng trên: hành lang là ban công có lan can,
  // nằm đúng chỗ mái tầng dưới. requires: cần xây xong (state.built) mới có. priceMul: giá hợp lý nhân thêm.
  floors: [
    { ceilY: 114, floorY: 160, feet: 158, walk: 170, priceMul: 1 },
    { ceilY: 51, floorY: 97, feet: 95, walk: 107, priceMul: 1.1, requires: 'tang2', walkX: [34, 344] },
    // Tầng 3 (Chương 3): rẻ hơn tầng 2 vì leo xa, nóng. Ban công dài qua khỏi cầu thang (chiếu nghỉ đoạn thang thứ hai)
    { ceilY: -12, floorY: 34, feet: 32, walk: 44, priceMul: 1.05, requires: 'tang3', walkX: [34, 368] },
  ],
  // Cầu thang sắt ngoài đầu sân phơi: chân thang ở tầng dưới (x0), đầu thang ở tầng trên (x1)
  stairs: [{ from: 0, to: 1, x0: 358, x1: 336 }, { from: 1, to: 2, x0: 340, x1: 362 }],
  // Thang sắt dựng sát vách phải phòng trong cùng, từ ban công tầng trên cùng leo lên sân thượng (có tầng 3 mới có)
  roofLadder: { x: 278, from: 2 },

  // Chiều dọc của tầng trệt (từ trên xuống)
  roofY: 98,                  // mép trên mái tôn
  fasciaY: 107,               // diềm mái (gắn biển số phòng)
  ceilY: 114,                 // trần phòng
  floorY: 160,                // sàn phòng = mép trên hành lang
  groundY: 177,               // mép trên mặt hẻm

  // Chỗ đặt chân nhân vật (y của đế giày) ở từng khu
  feet: { room: 158, corridor: 170 },

  gate: { x: 0, w: 34 },      // cổng bên trái; đi qua cổng sang trái là ra hẻm
  yard: { x: 274, w: 56 },    // sân phơi cuối dãy, bên phải
  outX: -205,                 // ra khỏi cổng đi dọc hẻm tới đây là khuất (ngoài mép trái bounds)

  // Phòng xếp ngang từ cổng vào trong (phòng sát vách = phòng kề nhau trong danh sách).
  // bed: giường kê sát vách trái, tính từ mép trái phòng
  rooms: [
    { id: 'P1', x: 34,  w: 60, floor: 0, note: 'Sát cổng, nghe tiếng xe', paint: '#f1dfbc' },
    { id: 'P2', x: 94,  w: 60, floor: 0, note: '', paint: '#dfe8cc' },
    { id: 'P3', x: 154, w: 60, floor: 0, note: 'Trần thấm nước', paint: '#eed6cb' },
    { id: 'P4', x: 214, w: 60, floor: 0, note: 'Trong cùng, yên tĩnh', paint: '#d9e1ec' },
    // Tầng 2 (xây ở Chương 2): ngay trên P1–P4
    { id: 'P5', x: 34,  w: 60, floor: 1, requires: 'tang2', note: 'Tầng 2: thoáng, không ngập', paint: '#e9e0f0' },
    { id: 'P6', x: 94,  w: 60, floor: 1, requires: 'tang2', note: 'Tầng 2', paint: '#f3e6c8' },
    { id: 'P7', x: 154, w: 60, floor: 1, requires: 'tang2', note: 'Tầng 2', paint: '#d8ecde' },
    { id: 'P8', x: 214, w: 60, floor: 1, requires: 'tang2', note: 'Tầng 2: trong cùng, yên tĩnh', paint: '#f0dccf' },
    // Tầng 3 (xây ở Chương 3): view đẹp mà nóng, người già ngại leo
    { id: 'P9',  x: 34,  w: 60, floor: 2, requires: 'tang3', note: 'Tầng 3: view đẹp, hè nóng', paint: '#dcecf2' },
    { id: 'P10', x: 94,  w: 60, floor: 2, requires: 'tang3', note: 'Tầng 3: nhìn thấy cầu metro', paint: '#f2e3d3' },
    { id: 'P11', x: 154, w: 60, floor: 2, requires: 'tang3', note: 'Tầng 3', paint: '#e6efd6' },
    { id: 'P12', x: 214, w: 60, floor: 2, requires: 'tang3', note: 'Tầng 3: sát thang lên sân thượng', paint: '#efe0ea' },
  ],
  bed: { x: 4, w: 22 },

  // Xây thêm (js/systems/construction.js): giá, tháng xin giấy, tháng thi công, phòng mới bắt đầu với độ bền này
  builds: {
    tang2: { name: 'Tầng 2 (4 phòng)', price: 100000000, permitMonths: 1, buildMonths: 2, durability: 100, rent: 1700000,
      unlock: 'xayTang', floor: 1, note: 'Tầng 2 giá cao hơn 10%, không ngập. Lúc thi công cả dãy than ồn.' },
    // Chương 3: cần tầng 2, uy tín khu phố từ 50 (chú Bảy khó hơn). Đang thi công thì tầng ngay dưới (tầng 2) than thêm
    tang3: { name: 'Tầng 3 (4 phòng)', price: 120000000, permitMonths: 1, buildMonths: 2, durability: 100, rent: 1800000,
      unlock: 'tang3', needs: 'tang2', hood: 50, floor: 2, underGrief: 2,
      note: 'Tầng 3 view đẹp mà hè nóng, người già ngại leo; giá ×1,05. Có sân thượng mới. Lúc thi công cả dãy than ồn, tầng 2 than thêm.' },
  },
  // Tính chất tầng 3 (js/systems/construction.js parts, Viewing.maxPrice). Tháng là tháng ngoài đời.
  top3: {
    floor: 2,
    view: { types: ['cap-doi', 'nghe-si', 'streamer'], v: 1 },     // view đẹp
    hot: { months: [4, 5, 6, 7], v: -2, acBelow: 2 },              // hè nóng, phòng chưa có máy lạnh (lam-mat < 2)
    climb: { types: ['huu-tri'], v: -2 },                          // leo 3 tầng (tầng 2 chỉ −1)
    viewerMul: { 'huu-tri': 0.8 },                                 // người xem hưu trí chịu giá thấp hơn
  },

  // Tình trạng lúc bắt đầu (KICH-BAN-V1.md, mục "Phòng và nâng cấp")
  start: {
    P1: { durability: 55, tenant: null, rent: 1600000 },
    P2: { durability: 60, tenant: 'tuan', rent: 1600000 },
    P3: { durability: 35, tenant: null, rent: 1500000, leak: true },
    P4: { durability: 70, tenant: 'bac-sau', rent: 1200000 },
  },
};
