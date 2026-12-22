// Cà phê sách ở Làng Đại Học (KICH-BAN-QUAN.md mục B, Bước 6). js/systems/cafe.js đọc file này. Mọi con số là đề xuất, chạy bot chỉnh sau.
//   Nét chơi riêng: CHỖ NGỒI LÀ TIỀN. Sinh viên ngồi cả buổi với một ly trà đá: chỗ kín mà tiền vào ít.
//   Cách B (như quán cơm): giờ game giữ nguyên, khách theo dòng; chờ, ngồi tính bằng giây thật.
//   Bước 6A: sang quán của ông Khải (qs-ong-khai), cảnh trong quán nhìn từ trên xuống (place 'cafe'), pha nước, khách ngồi lâu,
//   ổ điện, khu yên lặng / khu nhóm (nhóm ồn làm khách học bài về sớm), gọi thêm, nhắc khéo, dọn bàn. Chưa có nâng cấp, người làm (6B, 6C).
//   Không tự nhập hàng: vốn mỗi ly trừ lúc bán (quán dễ chơi nhất, người dùng có thể đổi sau).
DTC.data.cafe = {
  name: 'Cà phê Sách', short: 'Cà phê sách', prop: 'dh', lotKind: 'sachCu',
  // Cảnh trong quán (js/gfx/cafe-scene.js). Toạ độ cảnh, đơn vị điểm game. Quán vẽ 0–206.
  bounds: { x0: 0, x1: 304, top: -18, bottom: 226 },
  center: 152, narrow: 240, focus: 120,

  // Sang quán (tình huống qs-ong-khai): đã có dãy Làng ĐH đủ afterMonths tháng, đứng ở Làng ĐH từ ngày day.
  //   "Để suy nghĩ" quá maxAsk lần thì ông Khải sang cho người khác.
  buy: { price: 45000000, afterMonths: 1, day: 4, maxAsk: 2 },
  open: [7, 22],
  // Dòng khách: mỗi giờ game bao nhiêu LƯỢT khách (một nhóm tính một lượt) [từ giờ, tới giờ, lượt / giờ]
  flow: [[7, 9, 0.5], [9, 11, 1.0], [11, 13, 0.55], [13, 17, 1.15], [17, 19, 0.65], [19, 22, 1.05]],
  tenantMul: 0.03,                   // mỗi người thuê dãy Làng ĐH thêm 3% khách
  queueMax: 6,                       // hàng chờ gọi món tối đa (đông hơn thì khách ngó rồi đi)
  waitQueue: 9,                      // chờ gọi món quá bấy nhiêu giây thì bỏ đi
  // Kiểu khách: share (tỉ lệ), n (số người), sit (ngồi bao lâu, giây thật; 1 giây ≈ 1 giờ game, 10 giây là ngồi cả buổi), more (gọi thêm), want (chỗ muốn ngồi, theo thứ tự)
  kinds: {
    hoc:  { name: 'Học bài', share: 0.5, n: [1, 1], sit: [10, 16], more: 0.45, want: ['don', 'doc', 'nhom'], laptop: true, quiet: true, looks: ['sinh-vien', 'sinh-vien', 'sinh-vien', 'nghe-si', 'van-phong'] },
    nhom: { name: 'Nhóm', share: 0.28, n: [2, 4], sit: [7, 12], more: 0.55, want: ['nhom'], noisy: true, looks: ['sinh-vien'] },
    doc:  { name: 'Đọc sách', share: 0.12, n: [1, 1], sit: [8, 13], more: 0.3, want: ['doc', 'don'], quiet: true, books: true, looks: ['sinh-vien', 'huu-tri', 'nghe-si'] },
    mua:  { name: 'Mua mang đi', share: 0.1, n: [1, 1], take: true, looks: ['sinh-vien', 'van-phong', 'shipper'] },
  },
  fullTake: 0.4,                     // hết chỗ hợp: 40% mua mang đi, còn lại ngó vô rồi đi
  // Thực đơn: price giá bán, cost vốn, like theo kiểu khách. food: chỉ gọi thêm
  menu: {
    traDa:   { name: 'Trà đá', price: 8000, cost: 1000, like: { hoc: 0.3, nhom: 0.15, doc: 0.2, mua: 0.1 }, color: '#d9a35a' },
    caPhe:   { name: 'Cà phê sữa đá', price: 20000, cost: 7000, like: { hoc: 0.35, nhom: 0.2, doc: 0.3, mua: 0.45 }, color: '#8a5a3a' },
    nuocSam: { name: 'Nước sâm', price: 15000, cost: 5000, like: { hoc: 0.1, nhom: 0.1, doc: 0.3, mua: 0.1 }, color: '#c9c07a' },
    traSua:  { name: 'Trà sữa', price: 25000, cost: 10000, like: { hoc: 0.15, nhom: 0.35, doc: 0, mua: 0.2 }, color: '#d8b48a' },
    traDao:  { name: 'Trà đào', price: 25000, cost: 9000, like: { hoc: 0.1, nhom: 0.2, doc: 0.2, mua: 0.15 }, color: '#f2a65a' },
    banhMi:  { name: 'Bánh mì que', price: 12000, cost: 5000, food: true, color: '#d8a05a' },
    miLy:    { name: 'Mì ly', price: 20000, cost: 9000, food: true, color: '#e5734b' },
  },
  moreFood: 0.6,                     // gọi thêm: 60% đồ ăn, còn lại thêm một ly
  moreWait: 5,                       // gọi thêm mà chờ quá bấy nhiêu giây thì thôi, hơi phật ý
  moreAt: [0.35, 0.6],               // gọi thêm khi ngồi được khoảng này của thời gian
  // Ổ điện: khách học bài ngồi chỗ không có ổ thì laptop hết pin sau pin giây, về sớm
  pin: [5, 8],
  // Ồn: khách nhóm đang ngồi trong bán kính noiseR thì khách học / đọc ngồi ngắn lại (noiseMul) và chê
  noiseR: 72, noiseMul: 0.6,                // bố trí mặc định: bàn L3, L4 (gần bàn tròn) và T3 (gần bàn dài) bị ồn khi nhóm ngồi
  // Nhắc khéo: khách ngồi được ít nhất nhac.after phần thời gian (và nhac.min giây) mà chưa gọi thêm thì có dấu đồng hồ;
  //   bấm vào: ok% gọi thêm một món rồi ngồi thêm (phần còn lại × stay), còn lại bực bỏ về luôn (trả chỗ)
  nhac: { after: 0.4, min: 5, ok: 0.55, stay: 0.7 },
  closeLeave: true,                  // tới giờ đóng cửa thì ai cũng dọn đồ về

  // Chỗ ngồi (bố trí cố định ở 6A; 6B kéo bố trí). kind: 'don' bàn một người (khu yên lặng) · 'nhom' bàn nhóm · 'doc' ghế đọc sách cạnh kệ.
  //   Mỗi bàn: x, y (tâm mặt bàn), shape (vẽ), outlet (có ổ điện), seats [[dx, dy, hướng, lối]]; lối: 'top' (đi ngang y 96) · 'mid' (y 126) · 'bot' (y 180) · 'left' (dọc x 46).
  //   shelf: chỉ có khi giữ kệ sách cho ông Khải · noShelf: chỉ có khi dẹp kệ (thêm 2 bàn đơn chỗ kệ)
  tables: [
    { id: 'L1', kind: 'don', shape: 'wall', x: 15, y: 102, outlet: true, seats: [[13, 4, 'left', 'left']] },
    { id: 'L2', kind: 'don', shape: 'wall', x: 15, y: 124, outlet: false, seats: [[13, 4, 'left', 'left']] },
    { id: 'L3', kind: 'don', shape: 'wall', x: 15, y: 146, outlet: true, seats: [[13, 4, 'left', 'left']] },
    { id: 'L4', kind: 'don', shape: 'wall', x: 15, y: 168, outlet: false, seats: [[13, 4, 'left', 'left']] },
    { id: 'T1', kind: 'don', shape: 'solo', x: 136, y: 58, outlet: true, seats: [[0, 14, 'up', 'top']] },
    { id: 'T2', kind: 'don', shape: 'solo', x: 160, y: 58, outlet: false, seats: [[0, 14, 'up', 'top']] },
    { id: 'T3', kind: 'don', shape: 'solo', x: 184, y: 58, outlet: false, seats: [[0, 14, 'up', 'top']] },
    { id: 'D1', kind: 'doc', shape: 'arm', x: 220, y: 66, shelf: true, seats: [[0, 0, 'down', 'top']] },
    { id: 'D2', kind: 'doc', shape: 'arm', x: 258, y: 66, shelf: true, seats: [[0, 0, 'down', 'top']] },
    { id: 'K1', kind: 'don', shape: 'solo', x: 222, y: 58, noShelf: true, outlet: true, seats: [[0, 14, 'up', 'top']] },
    { id: 'K2', kind: 'don', shape: 'solo', x: 256, y: 58, noShelf: true, outlet: false, seats: [[0, 14, 'up', 'top']] },
    { id: 'N1', kind: 'nhom', shape: 'long', x: 196, y: 150, seats: [[-14, -6, 'down', 'mid'], [0, -6, 'down', 'mid'], [14, -6, 'down', 'mid'], [-14, 17, 'up', 'bot'], [0, 17, 'up', 'bot'], [14, 17, 'up', 'bot']] },
    { id: 'N2', kind: 'nhom', shape: 'round', x: 104, y: 148, seats: [[-6, -6, 'down', 'mid'], [6, -6, 'down', 'mid'], [-6, 17, 'up', 'bot'], [6, 17, 'up', 'bot']] },
  ],

  lines: {
    lau: ['Lâu quá, thôi đi chỗ khác.', 'Chờ hoài chưa tới lượt…', 'Thôi mai ghé.'],
    kin: ['Kín chỗ rồi hả…', 'Hết bàn rồi, thôi.', 'Đông quá, không có chỗ ngồi.'],
    mang: ['Cho em mang đi nha.', 'Không có chỗ thì em lấy về.'],
    pin: ['Hết pin rồi, về thôi…', 'Laptop sập nguồn, chán ghê.', 'Bàn này không có ổ điện hả…'],
    on: ['Ồn quá, học không vô…', 'Nhóm kia nói to quá.', 'Thôi về nhà học cho yên.'],
    vui: ['Quán yên tĩnh ghê.', 'Wifi ổn nè.', 'Ngồi đây học vô ghê.', 'Mai ghé tiếp.'],
    them: ['Cho em thêm cái bánh!', 'Chị ơi thêm ly nữa!', 'Có mì ly không chị?'],
    thoi: ['Thôi khỏi, lâu quá.', 'Thôi, để lát.'],
    nhacOk: ['À dạ, em gọi thêm ly nữa.', 'Dạ, cho em cái bánh mì que.', 'Ờ ha, em gọi thêm nè.'],
    nhacBuc: ['Ngồi chút cũng nhắc…', 'Thôi em về.', 'Quán gì khó tính vậy.'],
    dong: ['Quán đóng cửa rồi, về thôi.', 'Mai học tiếp.'],
    sach: ['Cuốn này hay nè.', 'Sách xưa mà còn đẹp ghê.'],
  },
};
