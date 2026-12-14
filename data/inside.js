// Trong nhà mình, nhìn từ trên xuống (bản thử: phòng khách). Cảnh ở js/gfx/inside-scene.js, hình ở js/gfx/inside-art.js.
//   Ngoài xóm Hoa Sứ vẫn nhìn ngang (js/gfx/home-scene.js); nút "Vào nhà" mới sang cảnh này (place 'trong').
//   Phòng chia ô vuông T điểm: cols × rows ô sàn. Tường sau cao wallH điểm (thấy mặt tường, cửa sổ, đồ treo).
//   Món (cùng id, cùng cấp với data/home.js; chỉ thêm chỗ đặt):
//     kind 'floor'  đồ đứng trên sàn, chiếm w × d ô (theo cấp: size[L]), không chồng lên nhau
//     kind 'back'   đồ sát tường sau (hàng ô đầu tiên): kệ TV, tủ, bàn thờ
//     kind 'rug'    thảm: nằm dưới đồ khác, không chặn đường
//     kind 'wall'   đồ treo tường sau: chỉ dời qua trái phải, chiếm w ô bề ngang trên tường
//     turn: true    xoay được (quay lên / quay xuống) khi Bố trí
//     def           chỗ mặc định { x, y, r } (ô; r = 'up' | 'down' cho món xoay được)
//   Đồ "Chưa có" (cấp 0 của cây, thảm, loa, bể cá, ghế massage, Thần Tài) không vẽ, không chiếm chỗ.
//   Chỗ người chơi dời lưu ở state.home.layout[id] = { x, y, r }. Nâng cấp làm món to ra mà đụng món khác thì tự tìm chỗ trống gần nhất.
DTC.data.inside = {
  T: 16,
  cols: 12, rows: 7,
  wallH: 40,
  wallTop: 22,                  // mép trên tường sau (toạ độ cảnh)
  bounds: { x0: -56, x1: 248, top: 0, bottom: 200 },
  center: 96,
  // cửa: ô sàn không được đặt đồ (lối đi)
  doors: {
    front: { side: 'left', row: 5 },     // cửa chính ra sân (tường trái)
    inner: { side: 'right', row: 1 },    // lối qua phòng ngủ, bếp (tường phải)
  },
  windows: [{ col: 1, w: 2 }, { col: 9, w: 2 }],   // cửa sổ tường sau (đồ treo không che)
  items: {
    'pk-san':     { kind: 'floor-all' },
    'pk-tham':    { kind: 'rug', size: [null, [3, 2], [4, 2], [4, 3], [5, 3]], def: { x: 4, y: 2 } },
    'pk-tv':      { kind: 'back', size: [[2, 1], [3, 1], [3, 1], [4, 1]], def: { x: 4, y: 0 } },
    'pk-tu':      { kind: 'back', size: [[2, 1], [2, 1], [2, 1], [2, 1], [3, 1]], def: { x: 9, y: 0 } },
    'tho-ongba':  { kind: 'back', size: [[2, 1], [2, 1], [3, 1], [4, 1]], def: { x: 0, y: 0 } },
    'pk-ban':     { kind: 'floor', size: [[2, 1], [2, 1], [3, 1], [3, 1], [3, 1]], def: { x: 5, y: 3 } },
    'pk-ghe':     { kind: 'floor', turn: true, size: [[4, 2], [4, 2], [5, 3], [4, 2], [5, 3]], def: { x: 4, y: 4, r: 'up' } },
    'pk-massage': { kind: 'floor', turn: true, size: [null, [1, 1], [2, 2], [2, 2]], def: { x: 10, y: 4, r: 'up' } },
    'pk-cay':     { kind: 'floor', size: [null, [1, 1], [1, 1], [1, 1], [1, 1]], def: { x: 11, y: 3 } },
    'pk-loa':     { kind: 'floor', size: [null, [1, 1], [2, 1], [2, 1]], def: { x: 2, y: 2 } },
    'pk-ca':      { kind: 'floor', size: [null, [2, 1], [2, 1], [3, 1]], def: { x: 9, y: 2 } },
    'tho-thantai': { kind: 'floor', size: [null, [1, 1], [1, 1], [1, 1], [1, 1]], def: { x: 1, y: 6 } },
    'pk-den':     { kind: 'wall', size: [2, 2, 2, 2, 3], def: { x: 5 } },
    'pk-dongho':  { kind: 'wall', size: [1, 1, 1, 1], def: { x: 3 } },
  },
  // thứ tự xếp chỗ (món trước được giữ chỗ, món sau đụng thì dời)
  order: ['pk-tv', 'tho-ongba', 'pk-tu', 'pk-ghe', 'pk-ban', 'pk-ca', 'pk-loa', 'pk-massage', 'pk-cay', 'tho-thantai', 'pk-tham', 'pk-den', 'pk-dongho'],
  hint: 'Kéo đồ để dời chỗ. Bấm sofa, ghế massage để xoay. Xong thì bấm "Xong".',
};
