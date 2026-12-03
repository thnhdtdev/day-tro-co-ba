// Dãy trọ: bố cục trên màn hình và tình trạng lúc bắt đầu.
// Toạ độ tính bằng điểm pixel art, gốc ở góc trên trái của cảnh (xem DTC.CONFIG.view).
// Nhìn như nhà búp bê: thấy bên trong 4 phòng, trước phòng là hành lang chung, dưới cùng là hẻm.
// Đổi số phòng / kích thước phòng: chỉ sửa ở đây, scene.js, house.js, people.js tự theo.
DTC.data.house = {
  world: { W: 330 },          // bề ngang dãy trọ (cổng + 4 phòng + sân phơi), dùng để canh giữa

  // Giới hạn khung nhìn được kéo tới (V2: hẻm dài ra hai bên cho khu phố, trên cao chừa chỗ cho tầng)
  bounds: { x0: -190, x1: 560, top: 20, bottom: 200 },

  // Nhà phố hai bên hẻm: giờ đóng cửa cuốn, sau này thành tạp hoá, quán cà phê, nhà tổ trưởng, Trọ Xanh (V2)
  lots: [
    { x: -182, w: 82, color: '#d9a48f', floors: 3 },
    { x: -96,  w: 84, color: '#a5b9cc', floors: 2 },
    { x: 340,  w: 96, color: '#c9c08f', floors: 2 },
    { x: 442,  w: 112, color: '#b3a3c4', floors: 3 },
  ],

  // Tầng (V2): mỗi tầng có trần, sàn, chỗ đặt chân. Tầng 0 là tầng trệt. Phòng ghi floor: số tầng.
  // Thêm tầng 2 (Bước 1 của V2) chỉ cần thêm một dòng ở đây và phòng có floor: 1.
  floors: [
    { ceilY: 114, floorY: 160, feet: 158 },
  ],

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
  ],
  bed: { x: 4, w: 22 },

  // Tình trạng lúc bắt đầu (KICH-BAN-V1.md, mục "Phòng và nâng cấp")
  start: {
    P1: { durability: 55, tenant: null, rent: 1600000 },
    P2: { durability: 60, tenant: 'tuan', rent: 1600000 },
    P3: { durability: 35, tenant: null, rent: 1500000, leak: true },
    P4: { durability: 70, tenant: 'bac-sau', rent: 1200000 },
  },
};
