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
  // Mặt bằng theo cấp nhà (plans): nhà cũ / sửa lại (cấp 0–1) một tầng; nhà phố (cấp 2, Bước 5) hai tầng.
  //   Mỗi tầng (floors): rooms (trái → phải), front (cổng, chỉ tầng có sân), doors, windows, stairs (phòng cầu thang).
  //   Phòng: wall 'son' | 'bep' | 'wc' | 'tho' | 'cau' · floor: món sàn (bấm sàn mở thẻ) hoặc ground: cấp sàn cố định (InsideArt.floor)
  //     yard: sân trước (Bước 4) · balcony: ban công (ngoài trời, lan can, không cổng) · stairs: phòng cầu thang (cầu thang hàng 0–3, lối đi dưới)
  //   Món đổi phòng theo mặt bằng: items[id].move[plan] = { room, def } (ví dụ nhà phố: bàn làm việc lên phòng làm việc, bàn thờ lên phòng thờ).
  //     Plan có base: không ghi move riêng thì lấy move của plan base (nhà 3 tầng 'pho3' dựa trên 'pho').
  //   Nhà 3 tầng (cấp 3, Bước 5B): lầu 1 thêm phòng thay đồ, cầu thang hai chiều (stairs 'both': nửa trái lên, nửa phải xuống);
  //     lầu 2 sân thượng (roof: ngoài trời như ban công, nhìn ra mái nhà xóm; bấm sàn trống mở Mái che), phòng giặt, phòng thờ.
  //   Biệt thự (cấp 4–5, Bước 7A): plan 'biet' (base 'pho3'; base nối tiếp: 'biet' → 'pho3' → 'pho'), vườn lớn, phòng giải trí, phòng gym.
  plans: [
    { id: 'cu', tiers: [0, 1], floors: [{
      n: 1, name: 'Nhà',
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
    }] },
    { id: 'pho', tiers: [2], floors: [{
      n: 1, name: 'Tầng trệt',
      rooms: [
        { id: 'san', name: 'Sân trước', cols: 10, wall: 'rao', floor: 'v-loi', yard: true },
        { id: 'pk', name: 'Phòng khách', cols: 12, wall: 'son', floor: 'pk-san' },
        { id: 'cau', name: 'Cầu thang', cols: 3, wall: 'cau', ground: 1, stairs: 'up' },
        { id: 'bep', name: 'Bếp', cols: 9, wall: 'bep', floor: 'bep-san' },
        { id: 'wc', name: 'Phòng tắm', cols: 6, wall: 'wc', floor: 'wc-san' },
      ],
      front: { row: 5 },
      doors: [{ a: 'san', b: 'pk', row: 5, main: true }, { a: 'pk', b: 'cau', row: 5 }, { a: 'cau', b: 'bep', row: 5 }, { a: 'bep', b: 'wc', row: 5 }],
      windows: [{ room: 'pk', col: 1, w: 2 }, { room: 'pk', col: 8, w: 2 }, { room: 'bep', col: 4, w: 2 }, { room: 'wc', col: 3, w: 1 }],
    }, {
      n: 2, name: 'Lầu 1',
      rooms: [
        { id: 'st', name: 'Ban công', cols: 6, wall: 'ban', ground: 'ban', balcony: true },
        { id: 'ng', name: 'Phòng ngủ', cols: 9, wall: 'son', floor: 'ng-san' },
        { id: 'cau', name: 'Cầu thang', cols: 3, wall: 'cau', ground: 1, stairs: 'down' },
        { id: 'lv', name: 'Phòng làm việc', cols: 8, wall: 'son', ground: 2 },
        { id: 'pcb', name: 'Phòng Cô Ba', cols: 8, wall: 'son', ground: 3 },
        { id: 'tho', name: 'Phòng thờ', cols: 6, wall: 'tho', ground: 3 },
      ],
      doors: [{ a: 'st', b: 'ng', row: 5, glass: true }, { a: 'ng', b: 'cau', row: 5 }, { a: 'cau', b: 'lv', row: 5 }, { a: 'lv', b: 'pcb', row: 5 }, { a: 'pcb', b: 'tho', row: 5 }],
      windows: [{ room: 'ng', col: 3, w: 2, sill: true }, { room: 'lv', col: 5, w: 2 }, { room: 'pcb', col: 5, w: 2 }],
    }] },
    { id: 'pho3', base: 'pho', tiers: [3], floors: [{
      n: 1, name: 'Tầng trệt',
      rooms: [
        { id: 'san', name: 'Sân trước', cols: 10, wall: 'rao', floor: 'v-loi', yard: true },
        { id: 'pk', name: 'Phòng khách', cols: 12, wall: 'son', floor: 'pk-san' },
        { id: 'cau', name: 'Cầu thang', cols: 3, wall: 'cau', ground: 1, stairs: 'up' },
        { id: 'bep', name: 'Bếp', cols: 9, wall: 'bep', floor: 'bep-san' },
        { id: 'wc', name: 'Phòng tắm', cols: 6, wall: 'wc', floor: 'wc-san' },
      ],
      front: { row: 5 },
      doors: [{ a: 'san', b: 'pk', row: 5, main: true }, { a: 'pk', b: 'cau', row: 5 }, { a: 'cau', b: 'bep', row: 5 }, { a: 'bep', b: 'wc', row: 5 }],
      windows: [{ room: 'pk', col: 1, w: 2 }, { room: 'pk', col: 8, w: 2 }, { room: 'bep', col: 4, w: 2 }, { room: 'wc', col: 3, w: 1 }],
    }, {
      n: 2, name: 'Lầu 1',
      rooms: [
        { id: 'st', name: 'Ban công', cols: 6, wall: 'ban', ground: 'ban', balcony: true },
        { id: 'ng', name: 'Phòng ngủ', cols: 9, wall: 'son', floor: 'ng-san' },
        { id: 'td', name: 'Phòng thay đồ', cols: 7, wall: 'son', ground: 2 },
        { id: 'cau', name: 'Cầu thang', cols: 3, wall: 'cau', ground: 1, stairs: 'both' },
        { id: 'lv', name: 'Phòng làm việc', cols: 8, wall: 'son', ground: 2 },
        { id: 'pcb', name: 'Phòng Cô Ba', cols: 8, wall: 'son', ground: 3 },
      ],
      doors: [{ a: 'st', b: 'ng', row: 5, glass: true }, { a: 'ng', b: 'td', row: 5 }, { a: 'td', b: 'cau', row: 5 }, { a: 'cau', b: 'lv', row: 5 }, { a: 'lv', b: 'pcb', row: 5 }],
      windows: [{ room: 'ng', col: 3, w: 2, sill: true }, { room: 'lv', col: 5, w: 2 }, { room: 'pcb', col: 5, w: 2 }],
    }, {
      n: 3, name: 'Lầu 2',
      rooms: [
        { id: 'thuong', name: 'Sân thượng', cols: 14, wall: 'ban', ground: 'ban', balcony: true, roof: true, tap: 'st-mai' },
        { id: 'giat', name: 'Phòng giặt', cols: 8, wall: 'wc', ground: 1 },
        { id: 'cau', name: 'Cầu thang', cols: 3, wall: 'cau', ground: 1, stairs: 'down' },
        { id: 'tho', name: 'Phòng thờ', cols: 6, wall: 'tho', ground: 3 },
      ],
      doors: [{ a: 'thuong', b: 'giat', row: 5, glass: true }, { a: 'giat', b: 'cau', row: 5 }, { a: 'cau', b: 'tho', row: 5 }],
      windows: [{ room: 'giat', col: 5, w: 2 }],
    }] },
    // Biệt thự (cấp 4–5, Bước 7A): gộp hai lô. Trệt: vườn lớn 18 ô (hồ bơi, sân chơi, tiểu cảnh), phòng khách, bếp rộng (bếp đảo);
    //   lầu 1 thêm phòng giải trí (gt); lầu 2 sân thượng, phòng gym (gym), phòng giặt, phòng thờ. base 'pho3': món dời phòng như nhà 3 tầng.
    { id: 'biet', base: 'pho3', tiers: [4], floors: [{
      n: 1, name: 'Tầng trệt',
      rooms: [
        { id: 'san', name: 'Sân vườn', cols: 18, wall: 'rao', floor: 'v-loi', yard: true },
        { id: 'pk', name: 'Phòng khách', cols: 14, wall: 'son', floor: 'pk-san' },
        { id: 'cau', name: 'Cầu thang', cols: 3, wall: 'cau', ground: 4, stairs: 'up' },
        { id: 'bep', name: 'Bếp', cols: 11, wall: 'bep', floor: 'bep-san' },
        { id: 'wc', name: 'Phòng tắm', cols: 6, wall: 'wc', floor: 'wc-san' },
      ],
      front: { row: 5 },
      doors: [{ a: 'san', b: 'pk', row: 5, main: true }, { a: 'pk', b: 'cau', row: 5 }, { a: 'cau', b: 'bep', row: 5 }, { a: 'bep', b: 'wc', row: 5 }],
      windows: [{ room: 'pk', col: 1, w: 2 }, { room: 'pk', col: 9, w: 3 }, { room: 'bep', col: 5, w: 3 }, { room: 'wc', col: 3, w: 1 }],
    }, {
      n: 2, name: 'Lầu 1',
      rooms: [
        { id: 'st', name: 'Ban công', cols: 6, wall: 'ban', ground: 'ban', balcony: true },
        { id: 'ng', name: 'Phòng ngủ', cols: 10, wall: 'son', floor: 'ng-san' },
        { id: 'td', name: 'Phòng thay đồ', cols: 7, wall: 'son', ground: 3 },
        { id: 'cau', name: 'Cầu thang', cols: 3, wall: 'cau', ground: 4, stairs: 'both' },
        { id: 'lv', name: 'Phòng làm việc', cols: 8, wall: 'son', ground: 3 },
        { id: 'pcb', name: 'Phòng Cô Ba', cols: 8, wall: 'son', ground: 3 },
        { id: 'gt', name: 'Phòng giải trí', cols: 13, wall: 'son', ground: 3 },
      ],
      doors: [{ a: 'st', b: 'ng', row: 5, glass: true }, { a: 'ng', b: 'td', row: 5 }, { a: 'td', b: 'cau', row: 5 }, { a: 'cau', b: 'lv', row: 5 }, { a: 'lv', b: 'pcb', row: 5 }, { a: 'pcb', b: 'gt', row: 5 }],
      windows: [{ room: 'ng', col: 3, w: 2, sill: true }, { room: 'lv', col: 5, w: 2 }, { room: 'pcb', col: 5, w: 2 }],
    }, {
      n: 3, name: 'Lầu 2',
      rooms: [
        { id: 'thuong', name: 'Sân thượng', cols: 14, wall: 'ban', ground: 'ban', balcony: true, roof: true, tap: 'st-mai' },
        { id: 'gym', name: 'Phòng gym', cols: 10, wall: 'son', ground: 2 },
        { id: 'giat', name: 'Phòng giặt', cols: 8, wall: 'wc', ground: 1 },
        { id: 'cau', name: 'Cầu thang', cols: 3, wall: 'cau', ground: 4, stairs: 'down' },
        { id: 'tho', name: 'Phòng thờ', cols: 6, wall: 'tho', ground: 3 },
      ],
      doors: [{ a: 'thuong', b: 'gym', row: 5, glass: true }, { a: 'gym', b: 'giat', row: 5 }, { a: 'giat', b: 'cau', row: 5 }, { a: 'cau', b: 'tho', row: 5 }],
      windows: [{ room: 'gym', col: 1, w: 2 }, { room: 'giat', col: 5, w: 2 }],
    }] },
    // Biệt thự siêu VIP (Bước 7B): như biệt thự, thêm tầng hầm (n 0, under: dốc lên ngõ bên trái) đậu 4 ô tô (bays: ô đậu, không đặt đồ),
    //   giếng thang máy (lift: 2 cột cạnh cầu thang mỗi tầng, món tm-lift; bấm vào chọn tầng), tầng trệt cầu thang hai chiều (xuống hầm).
    { id: 'vip', base: 'biet', tiers: [5], floors: [{
      n: 0, name: 'Tầng hầm', under: true,
      rooms: [
        { id: 'ham', name: 'Hầm xe', cols: 22, wall: 'ham', floor: 'ham-san' },
        { id: 'cau', name: 'Cầu thang', cols: 3, wall: 'cau', ground: 4, stairs: 'up' },
        { id: 'lift', name: 'Thang máy', cols: 2, wall: 'lift', lift: true, tap: 'tm-lift' },
      ],
      bays: { room: 'ham', x: 6, w: 4, n: 4, d: 5 },
      doors: [{ a: 'ham', b: 'cau', row: 5 }, { a: 'cau', b: 'lift', row: 5 }],
      windows: [],
    }, {
      n: 1, name: 'Tầng trệt',
      rooms: [
        { id: 'san', name: 'Sân vườn', cols: 18, wall: 'rao', floor: 'v-loi', yard: true },
        { id: 'pk', name: 'Phòng khách', cols: 14, wall: 'son', floor: 'pk-san' },
        { id: 'cau', name: 'Cầu thang', cols: 3, wall: 'cau', ground: 4, stairs: 'both' },
        { id: 'lift', name: 'Thang máy', cols: 2, wall: 'lift', lift: true, tap: 'tm-lift' },
        { id: 'bep', name: 'Bếp', cols: 11, wall: 'bep', floor: 'bep-san' },
        { id: 'wc', name: 'Phòng tắm', cols: 6, wall: 'wc', floor: 'wc-san' },
      ],
      front: { row: 5 },
      doors: [{ a: 'san', b: 'pk', row: 5, main: true }, { a: 'pk', b: 'cau', row: 5 }, { a: 'cau', b: 'lift', row: 5 }, { a: 'lift', b: 'bep', row: 5 }, { a: 'bep', b: 'wc', row: 5 }],
      windows: [{ room: 'pk', col: 1, w: 2 }, { room: 'pk', col: 9, w: 3 }, { room: 'bep', col: 5, w: 3 }, { room: 'wc', col: 3, w: 1 }],
    }, {
      n: 2, name: 'Lầu 1',
      rooms: [
        { id: 'st', name: 'Ban công', cols: 6, wall: 'ban', ground: 'ban', balcony: true },
        { id: 'ng', name: 'Phòng ngủ', cols: 10, wall: 'son', floor: 'ng-san' },
        { id: 'td', name: 'Phòng thay đồ', cols: 7, wall: 'son', ground: 3 },
        { id: 'cau', name: 'Cầu thang', cols: 3, wall: 'cau', ground: 4, stairs: 'both' },
        { id: 'lift', name: 'Thang máy', cols: 2, wall: 'lift', lift: true, tap: 'tm-lift' },
        { id: 'lv', name: 'Phòng làm việc', cols: 8, wall: 'son', ground: 3 },
        { id: 'pcb', name: 'Phòng Cô Ba', cols: 8, wall: 'son', ground: 3 },
        { id: 'gt', name: 'Phòng giải trí', cols: 13, wall: 'son', ground: 3 },
      ],
      doors: [{ a: 'st', b: 'ng', row: 5, glass: true }, { a: 'ng', b: 'td', row: 5 }, { a: 'td', b: 'cau', row: 5 }, { a: 'cau', b: 'lift', row: 5 }, { a: 'lift', b: 'lv', row: 5 }, { a: 'lv', b: 'pcb', row: 5 }, { a: 'pcb', b: 'gt', row: 5 }],
      windows: [{ room: 'ng', col: 3, w: 2, sill: true }, { room: 'lv', col: 5, w: 2 }, { room: 'pcb', col: 5, w: 2 }],
    }, {
      n: 3, name: 'Lầu 2',
      rooms: [
        { id: 'thuong', name: 'Sân thượng', cols: 14, wall: 'ban', ground: 'ban', balcony: true, roof: true, tap: 'st-mai' },
        { id: 'gym', name: 'Phòng gym', cols: 10, wall: 'son', ground: 2 },
        { id: 'giat', name: 'Phòng giặt', cols: 8, wall: 'wc', ground: 1 },
        { id: 'cau', name: 'Cầu thang', cols: 3, wall: 'cau', ground: 4, stairs: 'down' },
        { id: 'lift', name: 'Thang máy', cols: 2, wall: 'lift', lift: true, tap: 'tm-lift' },
        { id: 'tho', name: 'Phòng thờ', cols: 6, wall: 'tho', ground: 3 },
      ],
      doors: [{ a: 'thuong', b: 'gym', row: 5, glass: true }, { a: 'gym', b: 'giat', row: 5 }, { a: 'giat', b: 'cau', row: 5 }, { a: 'cau', b: 'lift', row: 5 }, { a: 'lift', b: 'tho', row: 5 }],
      windows: [{ room: 'gym', col: 1, w: 2 }, { room: 'giat', col: 5, w: 2 }],
    }] },
  ],
  stairRows: 4,                 // cầu thang chiếm 4 hàng ô trên cùng của phòng cầu thang
  items: {
    // ----- Phòng khách -----
    'pk-san':     { room: 'pk', kind: 'floor-all' },
    'pk-tham':    { room: 'pk', kind: 'rug', size: [null, [3, 2], [4, 2], [4, 3], [5, 3]], def: { x: 4, y: 2 } },
    'pk-tv':      { room: 'pk', kind: 'back', size: [[2, 1], [3, 1], [3, 1], [4, 1]], def: { x: 4, y: 0 } },
    'pk-tu':      { room: 'pk', kind: 'back', size: [[2, 1], [2, 1], [2, 1], [2, 1], [3, 1]], def: { x: 9, y: 0 } },
    'tho-ongba':  { room: 'pk', kind: 'back', size: [[2, 1], [2, 1], [3, 1], [4, 1]], def: { x: 0, y: 0 }, move: { pho: { room: 'tho', def: { x: 1, y: 0 } } } },
    'tho-hoanh':  { room: 'pk', kind: 'wall', size: [null, 1, 3, 3], def: { x: 0 }, move: { pho: { room: 'tho', def: { x: 1 } } } },
    'tho-don':    { room: 'pk', kind: 'floor', size: [null, [1, 1], [1, 1], [1, 1]], def: { x: 3, y: 1 }, move: { pho: { room: 'tho', def: { x: 5, y: 0 } } } },
    'tm-nha':     { room: 'pk', kind: 'wall', size: [null, 1, 1, 1, 2], def: { x: 11 } },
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
    'ng-tu':      { room: 'ng', kinds: ['wall', 'back', 'back', 'back', 'back'], size: [2, [2, 1], [2, 1], [3, 1], [3, 1]], def: { x: 5, y: 0 }, move: { pho3: { room: 'td', def: { x: 0, y: 0 } } } },
    'ng-mat':     { room: 'ng', kinds: ['floor', 'floor', 'wall', 'wall', 'wall'], size: [[1, 1], [1, 1], 2, 2, 2], def: { x: 3, y: 1 } },
    'ng-den':     { room: 'ng', kind: 'wall', size: [1, 1, 2, 2, 2], def: { x: 6 } },
    'ng-tranh':   { room: 'ng', kind: 'wall', size: [1, 2, 2, 2, 2], def: { x: 0 } },
    'lv-ban':     { room: 'ng', kind: 'floor', size: [[2, 2], [2, 2], [2, 2], [3, 2]], def: { x: 4, y: 3 }, move: { pho: { room: 'lv', def: { x: 3, y: 1 } } } },
    'lv-may':     { room: 'ng', kind: 'on', host: 'lv-ban', move: { pho: { room: 'lv' } } },
    'lv-ket':     { room: 'ng', kind: 'floor', size: [[1, 1], [1, 1], [1, 1], [1, 1]], def: { x: 8, y: 5 }, move: { pho: { room: 'lv', def: { x: 7, y: 0 } } } },
    'v-chau':     { room: 'ng', kind: 'sill' },
    'ng-dau':     { room: 'ng', kind: 'floor', size: [null, [1, 1], [1, 1], [1, 1]], def: { x: 3, y: 0 } },
    'ng-sach':    { room: 'ng', kind: 'back', size: [null, [1, 1], [1, 1], [1, 1], [1, 1]], def: { x: 8, y: 0 } },
    'ng-guong':   { room: 'ng', kind: 'floor', size: [null, [1, 1], [1, 1], [1, 1]], def: { x: 8, y: 3 } },
    // ----- Phòng làm việc (nhà phố) -----
    'lv-sach':    { room: 'lv', kind: 'back', size: [null, [2, 1], [2, 1], [4, 1]], def: { x: 0, y: 0 } },
    // ----- Phòng Cô Ba (nhà phố) -----
    'pcb-giuong': { room: 'pcb', kind: 'floor', size: [[2, 1], [2, 3], [3, 3], [3, 3]], def: { x: 0, y: 0 } },
    'pcb-mat':    { room: 'pcb', kind: 'wall', size: [2, 2, 2], def: { x: 3 } },
    'pcb-trang':  { room: 'pcb', kinds: [null, 'wall', 'floor', 'floor'], size: [null, 1, [1, 1], [1, 1]], def: { x: 7, y: 0 } },
    'pcb-tu':     { room: 'pcb', kind: 'back', size: [null, [2, 1], [2, 1], [2, 1]], def: { x: 4, y: 0 } },
    // ----- Ban công (nhà phố) -----
    'st-phoi':    { room: 'st', kinds: ['wall', 'floor', 'wall'], size: [4, [2, 1], 4], def: { x: 1, y: 0 } },
    'st-ngoi':    { room: 'st', kind: 'floor', size: [null, [2, 1], [3, 2], [3, 2]], def: { x: 2, y: 2 } },
    'st-cay':     { room: 'st', kind: 'floor', size: [null, [1, 1], [1, 1], [1, 2]], def: { x: 0, y: 0 } },
    // ----- Sân thượng, phòng thay đồ, phòng giặt (nhà 3 tầng, Bước 5B) -----
    'st-mai':     { room: 'thuong', kind: 'wall', size: [null, 5, 5, 6], def: { x: 1 } },
    'st-nuong':   { room: 'thuong', kind: 'floor', size: [null, [1, 1], [2, 1], [3, 1]], def: { x: 2, y: 1 } },
    // ----- Siêu VIP (Bước 7B): hồ bơi vô cực trên sân thượng, thang máy (cố định trong giếng thang), tầng hầm -----
    'st-boi':     { room: 'thuong', kind: 'floor', size: [null, [7, 3]], def: { x: 6, y: 3 } },
    'tm-lift':    { room: 'lift', kind: 'floor', size: [null, [2, 4]], def: { x: 0, y: 0 }, fixed: true },
    'ham-san':    { room: 'ham', kind: 'floor-all' },
    'ham-ruou':   { room: 'ham', kind: 'back', size: [null, [3, 1], [4, 1]], def: { x: 0, y: 0 } },
    'ham-rua':    { room: 'ham', kind: 'floor', size: [null, [1, 1], [2, 1]], def: { x: 1, y: 3 } },
    'td-guong':   { room: 'td', kind: 'back', size: [null, [1, 1], [2, 1], [2, 1]], def: { x: 4, y: 0 } },
    'td-dao':     { room: 'td', kind: 'floor', size: [null, [1, 1], [2, 1], [2, 2]], def: { x: 2, y: 2 } },
    'giat-ke':    { room: 'giat', kind: 'back', size: [[1, 1], [1, 1], [2, 1]], def: { x: 3, y: 0 } },
    'giat-ui':    { room: 'giat', kind: 'floor', size: [null, [2, 1], [1, 1], [1, 1]], def: { x: 2, y: 2 } },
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
    'wc-giat':    { room: 'wc', kind: 'floor', size: [null, [1, 1], [1, 1], [2, 1]], def: { x: 0, y: 3 }, move: { pho3: { room: 'giat', def: { x: 0, y: 0 } } } },
    'wc-ke':      { room: 'wc', kind: 'wall', size: [null, 1, 1, 1], def: { x: 5 } },
    'wc-tham':    { room: 'wc', kind: 'rug', size: [null, [1, 1], [1, 1], [2, 1]], def: { x: 2, y: 2 } },
    // ----- Sân trước (Bước 4). Hàng 5 là lối đi từ cổng vô cửa chính, đồ mặc định chừa ra. -----
    'v-loi':      { room: 'san', kind: 'floor-all' },
    'v-rau':      { room: 'san', kind: 'floor', size: [null, [2, 1], [3, 2], [3, 2]], def: { x: 0, y: 0 }, move: { pho3: { room: 'thuong', def: { x: 9, y: 0 } } } },
    'v-hoa':      { room: 'san', kind: 'floor', size: [null, [2, 1], [2, 1], [3, 1], [3, 2]], def: { x: 3, y: 0 } },
    'v-cay':      { room: 'san', kind: 'floor', size: [null, [1, 1], [2, 2], [3, 2], [2, 2]], def: { x: 6, y: 0 } },
    'v-ho':       { room: 'san', kind: 'floor', size: [null, [1, 1], [2, 2], [3, 2], [4, 2]], def: { x: 0, y: 2 } },
    'v-ngoi':     { room: 'san', kind: 'floor', size: [null, [2, 1], [2, 1], [2, 2], [3, 2]], def: { x: 3, y: 3 } },
    'v-mai':      { room: 'san', kind: 'floor', size: [null, [1, 1], [1, 1], [2, 2]], def: { x: 6, y: 3 } },
    'v-ga':       { room: 'san', kind: 'floor', size: [null, [1, 1], [2, 1]], def: { x: 6, y: 6 } },
    'v-den':      { room: 'san', kinds: [null, 'wall', 'wall', 'floor'], size: [null, 4, 2, [1, 1]], def: { x: 2, y: 4 } },
    // ----- Vườn lớn biệt thự (Bước 7A): hồ bơi, tiểu cảnh, sân chơi -----
    'v-boi':      { room: 'san', kind: 'floor', size: [null, [2, 2], [5, 3], [6, 3]], def: { x: 9, y: 1 } },
    'v-tieu':     { room: 'san', kind: 'floor', size: [null, [1, 1], [2, 2], [3, 2]], def: { x: 15, y: 0 } },
    'v-choi':     { room: 'san', kind: 'floor', size: [null, [2, 2], [3, 2]], def: { x: 15, y: 3 } },
    // ----- Phòng giải trí (biệt thự lầu 1) -----
    'gt-game':    { room: 'gt', kinds: [null, 'back', 'back', 'back', 'floor'], size: [null, [2, 1], [2, 1], [3, 1], [2, 2]], def: { x: 0, y: 0 } },
    'gt-chieu':   { room: 'gt', kind: 'wall', size: [null, 3, 4, 5], def: { x: 4 } },
    'gt-bar':     { room: 'gt', kind: 'back', size: [null, [2, 1], [3, 1], [4, 1]], def: { x: 9, y: 0 } },
    'gt-karaoke': { room: 'gt', kind: 'floor', size: [null, [1, 1], [3, 2], [3, 2]], def: { x: 0, y: 4 } },
    'gt-bida':    { room: 'gt', kind: 'floor', size: [null, [2, 1], [3, 2], [4, 2]], def: { x: 5, y: 3 } },
    // ----- Phòng gym (biệt thự lầu 2) -----
    'gym-chay':   { room: 'gym', kind: 'floor', size: [null, [1, 2], [1, 2], [2, 2]], def: { x: 0, y: 1 } },
    'gym-ta':     { room: 'gym', kinds: [null, 'floor', 'floor', 'back'], size: [null, [1, 1], [2, 2], [4, 1]], def: { x: 3, y: 0 } },
    'gym-xong':   { room: 'gym', kind: 'floor', size: [null, [2, 2], [3, 2]], def: { x: 7, y: 0 } },
  },
  // thứ tự xếp chỗ (món trước được giữ chỗ, món sau đụng thì dời)
  order: ['pk-tv', 'tho-ongba', 'pk-tu', 'pk-ghe', 'pk-ban', 'pk-ca', 'pk-loa', 'pk-massage', 'pk-cay', 'tho-thantai', 'pk-tham', 'pk-den', 'pk-dongho',
    'pk-vong', 'pk-ke-giay', 'pk-quat', 'pk-tranh',
    'tho-hoanh', 'tho-don', 'tm-nha',
    'ng-giuong', 'ng-tu', 'lv-ban', 'ng-mat', 'ng-den', 'ng-tranh', 'ng-dau', 'ng-sach', 'ng-guong', 'lv-ket', 'lv-sach',
    'pcb-giuong', 'pcb-tu', 'pcb-mat', 'pcb-trang', 'st-phoi', 'st-ngoi', 'st-cay',
    'st-mai', 'st-nuong', 'st-boi', 'tm-lift', 'ham-ruou', 'ham-rua', 'td-guong', 'td-dao', 'giat-ke', 'giat-ui',
    'bep-tu', 'bep-lanh', 'bep-an', 'bep-nuoc', 'bep-lo', 'bep-rac', 'bep-ke',
    'wc-tam', 'wc-lav', 'wc-bon', 'wc-giat', 'wc-ke', 'wc-tham',
    'v-boi', 'v-cay', 'v-ho', 'v-rau', 'v-hoa', 'v-ngoi', 'v-mai', 'v-ga', 'v-den', 'v-tieu', 'v-choi',
    'gt-game', 'gt-bar', 'gt-chieu', 'gt-bida', 'gt-karaoke', 'gym-ta', 'gym-chay', 'gym-xong'],
  hint: 'Kéo đồ để dời chỗ trong phòng. Bấm sofa, ghế massage để xoay. Xong thì bấm "Xong".',
};
