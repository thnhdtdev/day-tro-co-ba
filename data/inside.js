// Trong nhà mình, nhìn từ trên xuống (xéo 3/4). Cảnh ở js/gfx/inside-scene.js, hình ở js/gfx/inside-art.js.
//   Ngoài xóm Hoa Sứ vẫn nhìn ngang (js/gfx/home-scene.js); nút "Vào nhà" mới sang cảnh này (place 'trong').
//   Mặt bằng: các phòng nằm cạnh nhau từ trái sang phải (rooms), cùng số hàng ô (rows), cách nhau một vách dày gap điểm.
//     Mỗi phòng cols ô bề ngang, sàn theo món floor (pk-san, ng-san, bep-san, wc-san; hình ở InsideArt.roomFloor), ô vuông T điểm. Tường sau cao wallH điểm (thấy mặt tường: cửa sổ, đồ treo).
//     Sân trước (phòng 'san', yard: true, Bước 4) nằm đầu tiên bên trái: không có tường sau mà là tường rào, nền theo món v-loi,
//       cây cối, hồ cá, chuồng gà… đặt trong sân như đồ trong phòng. Cổng (front.row) ở rào trái, ra ngõ xóm Hoa Sứ.
//     Cửa: cửa chính (main) giữa sân và phòng khách; giữa hai phòng có một ô cửa thông ở hàng row.
//     Ô hai bên cửa luôn để trống (lối đi), không đặt đồ được.
//   Món (cùng id, cùng cấp với data/home.js; ở đây chỉ thêm chỗ đặt). Mỗi món nằm trong phòng room của nó:
//     kind 'floor'  đồ đứng trên sàn, chiếm w × d ô (theo cấp: size[L]), không chồng lên nhau
//     kind 'back'   đồ sát tường sau (hàng ô đầu tiên): kệ TV, tủ, bàn thờ, tủ bếp, tủ lạnh
//     kind 'rug'    thảm: nằm dưới đồ khác, không chặn đường
//     kind 'wall'   đồ treo tường sau: chỉ dời qua trái phải, chiếm w ô bề ngang trên tường
//     kind 'on'     đồ đặt trên một món khác (host): bếp nấu, đồ bếp trên tủ bếp; máy tính trên bàn làm việc. Đi theo món đó.
//     kind 'sill'   đồ trên bậu cửa sổ (chậu cây): không dời
//     kinds[L]      món đổi kiểu theo cấp (ví dụ quạt đứng trên sàn → máy lạnh treo tường)
//     turn: true    xoay được (quay lên / quay xuống) khi Bố trí
//     def           chỗ mặc định { x, y, r } (ô trong phòng; r = 'up' | 'down' cho món xoay được)
//   Đồ "Chưa có" (cấp 0 của cây, thảm, loa, bể cá, ghế massage, Thần Tài, máy giặt…) không vẽ, không chiếm chỗ.
//   Chỗ người chơi dời lưu ở state.home.layout[id] = { x, y, r } (ô trong phòng). Nâng cấp làm món to ra mà đụng món khác
//   thì tự tìm chỗ trống gần nhất trong phòng.
DTC.data.inside = {
  T: 16,
  rows: 7,
  wallH: 40,
  wallTop: 22,                  // mép trên tường sau (toạ độ cảnh)
  gap: 6,                       // vách giữa hai phòng
  rooms: [
    { id: 'san', name: 'Sân trước', cols: 8, wall: 'rao', floor: 'v-loi', yard: true },
    { id: 'pk', name: 'Phòng khách', cols: 14, wall: 'son', floor: 'pk-san' },
    { id: 'ng', name: 'Phòng ngủ', cols: 9, wall: 'son', floor: 'ng-san' },
    { id: 'bep', name: 'Bếp', cols: 9, wall: 'bep', floor: 'bep-san' },
    { id: 'wc', name: 'Phòng tắm', cols: 6, wall: 'wc', floor: 'wc-san' },
  ],
  front: { row: 5 },                                   // cổng ở rào trái sân trước
  doors: [{ a: 'san', b: 'pk', row: 5, main: true }, { a: 'pk', b: 'ng', row: 4 }, { a: 'ng', b: 'bep', row: 5 }, { a: 'bep', b: 'wc', row: 5 }],
  windows: [{ room: 'pk', col: 1, w: 2 }, { room: 'pk', col: 9, w: 2 }, { room: 'ng', col: 3, w: 2, sill: true }, { room: 'bep', col: 4, w: 2 }, { room: 'wc', col: 3, w: 1 }],
  items: {
    // ----- Phòng khách -----
    'pk-san':     { room: 'pk', kind: 'floor-all' },
    'pk-tham':    { room: 'pk', kind: 'rug', size: [null, [3, 2], [4, 2], [4, 3], [5, 3]], def: { x: 4, y: 2 } },
    'pk-tv':      { room: 'pk', kind: 'back', size: [[2, 1], [3, 1], [3, 1], [4, 1]], def: { x: 4, y: 0 } },
    'pk-tu':      { room: 'pk', kind: 'back', size: [[2, 1], [2, 1], [2, 1], [2, 1], [3, 1]], def: { x: 9, y: 0 } },
    'tho-ongba':  { room: 'pk', kind: 'back', size: [[2, 1], [2, 1], [3, 1], [4, 1]], def: { x: 0, y: 0 } },
    'pk-ban':     { room: 'pk', kind: 'floor', size: [[2, 1], [2, 1], [3, 1], [3, 1], [3, 1]], def: { x: 5, y: 3 } },
    'pk-ghe':     { room: 'pk', kind: 'floor', turn: true, size: [[4, 2], [4, 2], [5, 3], [4, 2], [5, 3]], def: { x: 4, y: 4, r: 'up' } },
    'pk-massage': { room: 'pk', kind: 'floor', turn: true, size: [null, [1, 1], [2, 2], [2, 2]], def: { x: 9, y: 5, r: 'up' } },
    'pk-cay':     { room: 'pk', kind: 'floor', size: [null, [1, 1], [1, 1], [1, 1], [1, 1]], def: { x: 11, y: 2 } },
    'pk-loa':     { room: 'pk', kind: 'floor', size: [null, [1, 1], [2, 1], [2, 1]], def: { x: 2, y: 2 } },
    'pk-ca':      { room: 'pk', kind: 'floor', size: [null, [2, 1], [2, 1], [3, 1]], def: { x: 8, y: 2 } },
    'tho-thantai': { room: 'pk', kind: 'floor', size: [null, [1, 1], [1, 1], [1, 1], [1, 1]], def: { x: 1, y: 6 } },
    'pk-den':     { room: 'pk', kind: 'wall', size: [2, 2, 2, 2, 3], def: { x: 5 } },
    'pk-dongho':  { room: 'pk', kind: 'wall', size: [1, 1, 1, 1], def: { x: 3 } },
    'pk-ke-giay': { room: 'pk', kind: 'floor', size: [null, [1, 1], [1, 1], [1, 1], [1, 1]], def: { x: 0, y: 3 } },
    'pk-quat':    { room: 'pk', kind: 'floor', size: [null, [1, 1], [1, 1], [1, 1]], def: { x: 13, y: 1 } },
    'pk-tranh':   { room: 'pk', kind: 'wall', size: [null, 2, 2, 2, 3], def: { x: 11 } },
    'pk-vong':    { room: 'pk', kind: 'floor', size: [null, [3, 1], [3, 1], [2, 2]], def: { x: 10, y: 3 } },
    // ----- Phòng ngủ (cả góc làm việc) -----
    'ng-giuong':  { room: 'ng', kind: 'floor', size: [[2, 3], [2, 3], [2, 3], [3, 3], [3, 3]], def: { x: 0, y: 0 } },
    'ng-tu':      { room: 'ng', kinds: ['wall', 'back', 'back', 'back', 'back'], size: [2, [2, 1], [2, 1], [3, 1], [3, 1]], def: { x: 5, y: 0 } },
    'ng-mat':     { room: 'ng', kinds: ['floor', 'floor', 'wall', 'wall', 'wall'], size: [[1, 1], [1, 1], 2, 2, 2], def: { x: 3, y: 1 } },
    'ng-den':     { room: 'ng', kind: 'wall', size: [1, 1, 2, 2, 2], def: { x: 6 } },
    'ng-tranh':   { room: 'ng', kind: 'wall', size: [1, 2, 2, 2, 2], def: { x: 0 } },
    'lv-ban':     { room: 'ng', kind: 'floor', size: [[2, 2], [2, 2], [2, 2], [3, 2]], def: { x: 4, y: 3 } },
    'lv-may':     { room: 'ng', kind: 'on', host: 'lv-ban' },
    'v-chau':     { room: 'ng', kind: 'sill' },
    'ng-dau':     { room: 'ng', kind: 'floor', size: [null, [1, 1], [1, 1], [1, 1]], def: { x: 3, y: 0 } },
    'ng-sach':    { room: 'ng', kind: 'back', size: [null, [1, 1], [1, 1], [1, 1], [1, 1]], def: { x: 8, y: 0 } },
    'ng-guong':   { room: 'ng', kind: 'floor', size: [null, [1, 1], [1, 1], [1, 1]], def: { x: 8, y: 3 } },
    // ----- Bếp -----
    'bep-tu':     { room: 'bep', kind: 'back', size: [[2, 1], [4, 1], [4, 1], [4, 1], [5, 1]], def: { x: 0, y: 0 } },
    'bep-nau':    { room: 'bep', kind: 'on', host: 'bep-tu', at: 'right' },
    'bep-do':     { room: 'bep', kind: 'on', host: 'bep-tu', at: 'left' },
    'bep-lanh':   { room: 'bep', kind: 'back', size: [[1, 1], [1, 1], [1, 1], [2, 1], [2, 1]], def: { x: 6, y: 0 } },
    'bep-nuoc':   { room: 'bep', kind: 'floor', size: [[1, 1], [1, 1], [1, 1], [1, 1]], def: { x: 7, y: 2 } },
    'bep-an':     { room: 'bep', kind: 'floor', size: [[2, 2], [2, 3], [3, 3], [3, 3], [4, 3]], def: { x: 2, y: 3 } },
    'bep-ke':     { room: 'bep', kind: 'wall', size: [null, 2, 2, 2], def: { x: 7 } },
    'bep-lo':     { room: 'bep', kind: 'back', size: [null, [1, 1], [1, 1], [1, 1], [1, 1]], def: { x: 8, y: 0 } },
    'bep-rac':    { room: 'bep', kind: 'floor', size: [[1, 1], [1, 1], [1, 1], [1, 1]], def: { x: 0, y: 2 } },
    // ----- Phòng tắm -----
    'wc-lav':     { room: 'wc', kind: 'back', size: [[1, 1], [1, 1], [1, 1], [1, 1], [2, 1]], def: { x: 0, y: 0 } },
    'wc-tam':     { room: 'wc', kinds: ['floor', 'back', 'back', 'back', 'back'], size: [[1, 1], [2, 2], [2, 2], [3, 2], [3, 2]], def: { x: 2, y: 0 } },
    'wc-bon':     { room: 'wc', kind: 'floor', size: [[1, 1], [1, 1], [1, 1], [1, 1], [1, 1]], def: { x: 4, y: 3 } },
    'wc-giat':    { room: 'wc', kind: 'floor', size: [null, [1, 1], [1, 1], [2, 1]], def: { x: 0, y: 3 } },
    'wc-ke':      { room: 'wc', kind: 'wall', size: [null, 1, 1, 1], def: { x: 5 } },
    'wc-tham':    { room: 'wc', kind: 'rug', size: [null, [1, 1], [1, 1], [2, 1]], def: { x: 2, y: 2 } },
    // ----- Sân trước (Bước 4). Hàng 5 là lối đi từ cổng vô cửa chính, đồ mặc định chừa ra. -----
    'v-loi':      { room: 'san', kind: 'floor-all' },
    'v-rau':      { room: 'san', kind: 'floor', size: [null, [2, 1], [3, 2], [3, 2]], def: { x: 0, y: 0 } },
    'v-hoa':      { room: 'san', kind: 'floor', size: [null, [2, 1], [2, 1], [3, 1], [3, 2]], def: { x: 3, y: 0 } },
    'v-cay':      { room: 'san', kind: 'floor', size: [null, [1, 1], [2, 2], [3, 2], [2, 2]], def: { x: 6, y: 0 } },
    'v-ho':       { room: 'san', kind: 'floor', size: [null, [1, 1], [2, 2], [3, 2], [4, 2]], def: { x: 0, y: 2 } },
    'v-ngoi':     { room: 'san', kind: 'floor', size: [null, [2, 1], [2, 1], [2, 2], [3, 2]], def: { x: 3, y: 3 } },
    'v-mai':      { room: 'san', kind: 'floor', size: [null, [1, 1], [1, 1], [2, 2]], def: { x: 6, y: 3 } },
    'v-ga':       { room: 'san', kind: 'floor', size: [null, [1, 1], [2, 1]], def: { x: 6, y: 6 } },
    'v-den':      { room: 'san', kinds: [null, 'wall', 'wall', 'floor'], size: [null, 4, 2, [1, 1]], def: { x: 2, y: 4 } },
  },
  // thứ tự xếp chỗ (món trước được giữ chỗ, món sau đụng thì dời)
  order: ['pk-tv', 'tho-ongba', 'pk-tu', 'pk-ghe', 'pk-ban', 'pk-ca', 'pk-loa', 'pk-massage', 'pk-cay', 'tho-thantai', 'pk-tham', 'pk-den', 'pk-dongho',
    'pk-vong', 'pk-ke-giay', 'pk-quat', 'pk-tranh',
    'ng-giuong', 'ng-tu', 'lv-ban', 'ng-mat', 'ng-den', 'ng-tranh', 'ng-dau', 'ng-sach', 'ng-guong',
    'bep-tu', 'bep-lanh', 'bep-an', 'bep-nuoc', 'bep-lo', 'bep-rac', 'bep-ke',
    'wc-tam', 'wc-lav', 'wc-bon', 'wc-giat', 'wc-ke', 'wc-tham',
    'v-cay', 'v-ho', 'v-rau', 'v-hoa', 'v-ngoi', 'v-mai', 'v-ga', 'v-den'],
  hint: 'Kéo đồ để dời chỗ trong phòng. Bấm sofa, ghế massage để xoay. Xong thì bấm "Xong".',
};
