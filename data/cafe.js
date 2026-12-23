// Cà phê sách ở Làng Đại Học (KICH-BAN-QUAN.md mục B, Bước 6). js/systems/cafe.js đọc file này. Mọi con số là đề xuất, chạy bot chỉnh sau.
//   Nét chơi riêng: CHỖ NGỒI LÀ TIỀN. Sinh viên ngồi cả buổi với một ly trà đá: chỗ kín mà tiền vào ít.
//   Cách B (như quán cơm): giờ game giữ nguyên, khách theo dòng; chờ, ngồi tính bằng giây thật.
//   Bước 6A: sang quán của ông Khải (qs-ong-khai), cảnh trong quán nhìn từ trên xuống (place 'cafe'), pha nước, khách ngồi lâu,
//   ổ điện, khu yên lặng / khu nhóm (nhóm ồn làm khách học bài về sớm), gọi thêm, nhắc khéo, dọn bàn.
//   Bước 6B: nâng cấp từng món (up), kéo bàn nhóm / cụm bàn đơn giữa 6 ô (slots, pieces) để tách khu yên lặng, tầng 2 phòng học nhóm, phòng họp cho thuê theo giờ (lau).
//   Không tự nhập hàng: vốn mỗi ly trừ lúc bán (quán dễ chơi nhất, người dùng có thể đổi sau).
DTC.data.cafe = {
  name: 'Cà phê Sách', short: 'Cà phê sách', prop: 'dh', lotKind: 'sachCu',
  // Cảnh trong quán (js/gfx/cafe-scene.js). Toạ độ cảnh, đơn vị điểm game. Quán vẽ 0–206.
  bounds: { x0: 0, x1: 304, top: -18, bottom: 226 },
  center: 152, narrow: 240, focus: 120,
  narrowTall: 176, focusTall: 104,  // điện thoại dọc: thấy ít nhất 176 điểm quanh quầy, hàng chờ, cửa (cảnh to hơn), kéo ngang xem bàn bên phải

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
    nhom: { name: 'Nhóm', share: 0.28, n: [2, 4], sit: [7, 12], more: 0.55, want: ['nhom'], noisy: true, gacP: 0.35, looks: ['sinh-vien'] },
    // Nhóm làm đồ án: chỉ tới khi đã có tầng 2, thích thuê phòng học nhóm; phòng kín thì ngồi bàn nhóm đủ ghế (bàn dài 6)
    doan: { name: 'Nhóm làm đồ án', share: 0.1, n: [4, 6], sit: [8, 12], more: 0.6, want: ['gac', 'nhom'], noisy: true, needGac: true, looks: ['sinh-vien'] },
    // Nhóm họp (câu lạc bộ, nhóm khởi nghiệp): chỉ tới khi đã mở phòng họp tầng 2, chỉ ngồi phòng họp
    hop:  { name: 'Nhóm họp', share: 0.05, n: [6, 8], sit: [7, 11], more: 0.5, want: ['gac'], noisy: true, needHop: true, looks: ['sinh-vien', 'van-phong', 'van-phong'] },
    doc:  { name: 'Đọc sách', share: 0.12, n: [1, 1], sit: [8, 13], more: 0.3, want: ['doc', 'don'], quiet: true, books: true, looks: ['sinh-vien', 'huu-tri', 'nghe-si'] },
    mua:  { name: 'Mua mang đi', share: 0.1, n: [1, 1], take: true, looks: ['sinh-vien', 'van-phong', 'shipper'] },
  },
  fullTake: 0.4,                     // hết chỗ hợp: 40% mua mang đi, còn lại ngó vô rồi đi
  // Thực đơn: price giá bán, cost vốn, like theo kiểu khách (thiếu kiểu nào thì lấy như nhóm). food: chỉ gọi thêm. from: cần Quầy pha chế cấp này
  menu: {
    traDa:   { name: 'Trà đá', price: 8000, cost: 1000, like: { hoc: 0.3, nhom: 0.15, doc: 0.2, mua: 0.1 }, color: '#d9a35a' },
    caPhe:   { name: 'Cà phê sữa đá', price: 20000, cost: 7000, like: { hoc: 0.35, nhom: 0.2, doc: 0.3, mua: 0.45 }, color: '#8a5a3a' },
    nuocSam: { name: 'Nước sâm', price: 15000, cost: 5000, like: { hoc: 0.1, nhom: 0.1, doc: 0.3, mua: 0.1 }, color: '#c9c07a' },
    traSua:  { name: 'Trà sữa', price: 25000, cost: 10000, like: { hoc: 0.15, nhom: 0.35, doc: 0, mua: 0.2 }, color: '#d8b48a' },
    traDao:  { name: 'Trà đào', price: 25000, cost: 9000, like: { hoc: 0.1, nhom: 0.2, doc: 0.2, mua: 0.15 }, color: '#f2a65a' },
    sinhTo:  { name: 'Sinh tố bơ', price: 30000, cost: 12000, like: { hoc: 0.1, nhom: 0.25, doc: 0.1, mua: 0.2 }, color: '#a8c860', from: 1 },
    bacXiu:  { name: 'Bạc xỉu', price: 29000, cost: 9000, like: { hoc: 0.3, nhom: 0.15, doc: 0.3, mua: 0.35 }, color: '#d9b48a', from: 2 },
    banhMi:  { name: 'Bánh mì que', price: 12000, cost: 5000, food: true, color: '#d8a05a' },
    miLy:    { name: 'Mì ly', price: 20000, cost: 9000, food: true, color: '#e5734b' },
    banhNgot: { name: 'Bánh ngọt', price: 25000, cost: 10000, food: true, color: '#f2c6d0', from: 3 },
    coldBrew: { name: 'Cold brew', price: 35000, cost: 9000, like: { hoc: 0.25, nhom: 0.15, doc: 0.15, mua: 0.3 }, color: '#4a2c1c', from: 4 },
    croissant: { name: 'Croissant', price: 32000, cost: 12000, food: true, color: '#e0a858', from: 5 },
  },
  moreFood: 0.6,                     // gọi thêm: 60% đồ ăn, còn lại thêm một ly
  moreWait: 5,                       // gọi thêm mà chờ quá bấy nhiêu giây thì thôi, hơi phật ý
  moreAt: [0.35, 0.6],               // gọi thêm khi ngồi được khoảng này của thời gian
  // Ổ điện: khách học bài ngồi chỗ không có ổ thì laptop hết pin sau pin giây, về sớm
  pin: [5, 8],
  // Ồn: khách nhóm đang ngồi trong bán kính noiseR thì khách học / đọc ngồi ngắn lại (noiseMul) và chê
  noiseR: 72, noiseMul: 0.6,                // bố trí mặc định: bàn tròn ở ô B làm bàn L3, L4 bị ồn; kéo bàn nhóm sang ô D, F (góc phải dưới) thì khu yên lặng êm
  // Nhắc khéo: khách ngồi được ít nhất nhac.after phần thời gian (và nhac.min giây) mà chưa gọi thêm thì có dấu đồng hồ;
  //   bấm vào: ok% gọi thêm một món rồi ngồi thêm (phần còn lại × stay), còn lại bực bỏ về luôn (trả chỗ)
  nhac: { after: 0.4, min: 5, ok: 0.55, stay: 0.7 },
  closeLeave: true,                  // tới giờ đóng cửa thì ai cũng dọn đồ về

  // Bàn cố định (gắn tường, cạnh cửa sổ, góc đọc sách). kind: 'don' bàn một người (khu yên lặng) · 'doc' ghế đọc sách cạnh kệ.
  //   Mỗi bàn: x, y (tâm mặt bàn), shape (vẽ), outlet (có ổ điện sẵn), plug (có ổ từ cấp Ổ điện này), seats [[dx, dy, hướng, lối]];
  //   lối: 'top' (đi ngang y 92) · 'mid' (y 143) · 'bot' (y 182) · 'left' (dọc x 46).
  //   shelf: chỉ có khi giữ kệ sách cho ông Khải · noShelf: chỉ có khi dẹp kệ (thêm 2 bàn đơn chỗ kệ)
  tables: [
    { id: 'L1', kind: 'don', shape: 'wall', x: 15, y: 102, outlet: true, seats: [[13, 4, 'left', 'left']] },
    { id: 'L2', kind: 'don', shape: 'wall', x: 15, y: 124, plug: 1, seats: [[13, 4, 'left', 'left']] },
    { id: 'L3', kind: 'don', shape: 'wall', x: 15, y: 146, outlet: true, seats: [[13, 4, 'left', 'left']] },
    { id: 'L4', kind: 'don', shape: 'wall', x: 15, y: 168, plug: 1, seats: [[13, 4, 'left', 'left']] },
    { id: 'T1', kind: 'don', shape: 'solo', x: 136, y: 58, outlet: true, seats: [[0, 14, 'up', 'top']] },
    { id: 'T2', kind: 'don', shape: 'solo', x: 160, y: 58, plug: 1, seats: [[0, 14, 'up', 'top']] },
    { id: 'T3', kind: 'don', shape: 'solo', x: 184, y: 58, plug: 1, seats: [[0, 14, 'up', 'top']] },
    { id: 'D1', kind: 'doc', shape: 'arm', x: 220, y: 66, shelf: true, seats: [[0, 0, 'down', 'top']] },
    { id: 'D2', kind: 'doc', shape: 'arm', x: 258, y: 66, shelf: true, seats: [[0, 0, 'down', 'top']] },
    { id: 'K1', kind: 'don', shape: 'solo', x: 222, y: 58, noShelf: true, outlet: true, seats: [[0, 14, 'up', 'top']] },
    { id: 'K2', kind: 'don', shape: 'solo', x: 256, y: 58, noShelf: true, plug: 1, seats: [[0, 14, 'up', 'top']] },
  ],
  // Giữa quán có 6 ô đặt bàn rời (Bước 6B: bấm Bố trí, kéo bàn qua ô khác; ô có bàn thì hai bàn đổi chỗ). row 1 hàng trên, 2 hàng dưới.
  //   Lối giữa quán (x 130–180) luôn chừa cho khách đi từ cửa lên quầy.
  slots: [
    { id: 'A', x: 98, y: 116, row: 1 }, { id: 'B', x: 98, y: 160, row: 2 },
    { id: 'C', x: 204, y: 116, row: 1 }, { id: 'D', x: 204, y: 160, row: 2 },
    { id: 'E', x: 258, y: 116, row: 1 }, { id: 'F', x: 258, y: 160, row: 2 },
  ],
  // Bàn rời: type (types), slot mặc định, from: cần cấp Thêm bàn này (up 'soban'). Mở thêm mà ô mặc định có bàn thì đặt vào ô trống đầu tiên.
  pieces: [
    { id: 'N1', type: 'dai', slot: 'D' },
    { id: 'N2', type: 'tron', slot: 'B' },
    { id: 'P1', type: 'doi', slot: 'A', from: 1 },
    { id: 'N3', type: 'tron', slot: 'F', from: 2 },
    { id: 'P2', type: 'doi', slot: 'C', from: 3 },
    { id: 'N4', type: 'dai', slot: 'E', from: 4 },
  ],
  // Kiểu bàn rời: kind, shape, tables [[dx, dy]] (một ô có thể là hai bàn đơn), seats theo mỗi bàn; lối 'U' ghế phía trên bàn, 'D' phía dưới
  //   (hàng trên: U đi lối top, D lối mid · hàng dưới: U lối mid, D lối bot). plug: bàn có ổ điện từ cấp Ổ điện này
  types: {
    dai:  { name: 'Bàn dài 6 người', kind: 'nhom', shape: 'long', tables: [[0, 0]], seats: [[-14, -6, 'down', 'U'], [0, -6, 'down', 'U'], [14, -6, 'down', 'U'], [-14, 17, 'up', 'D'], [0, 17, 'up', 'D'], [14, 17, 'up', 'D']] },
    tron: { name: 'Bàn tròn 4 người', kind: 'nhom', shape: 'round', tables: [[0, 0]], seats: [[-6, -6, 'down', 'U'], [6, -6, 'down', 'U'], [-6, 17, 'up', 'D'], [6, 17, 'up', 'D']] },
    doi:  { name: 'Hai bàn đơn', kind: 'don', shape: 'solo', tables: [[-13, 0], [13, 0]], seats: [[0, 14, 'up', 'D']], plug: 2 },
  },

  // ----- Tầng 2 phòng học nhóm (thay gác xép cũ; Cafe.lau / buildLau / rooms / openRoom, state.cafe.lau) -----
  //   Quán hạng `rank` thì sửa lầu trên thành phòng: price, days ngày (giàn giáo mặt tiền, quán vẫn bán). Xong có các phòng `free`;
  //   phòng khác mở bằng tiền (open, rank). Nhóm muốn thuê (đồ án luôn muốn, nhóm thường gacP × gacMul, nhóm họp chỉ phòng họp)
  //   mà còn phòng hợp thì lên lầu, ngồi sit giây thật, xuống trả tiền phòng theo giờ game (làm tròn lên, ít nhất minH giờ) ở chân cầu thang.
  //   Tầng trệt: foot / top chân, đầu cầu thang (tường phải). Tầng 2 (nhìn từ trên xuống như tầng trệt): bước ra ở `up`, lối đi `hall`
  //   dọc tường sau, phòng xếp hàng ngang (x, w) từ roomTop tới sàn, cửa phòng ở góc trái vách phía lối đi.
  //   Phòng: kind 'nhom' (nhóm, đồ án) | 'hop' (nhóm họp), seats số ghế, price tiền mỗi giờ.
  gac: { sit: [5, 9], minH: 2, foot: [292, 143], top: [292, 88] },
  lau: {
    rank: 3, price: 40000000, days: 7, gacMul: 1.2,
    up: [292, 74], hall: 56, roomTop: 70,
    rooms: [
      { id: 'p1', name: 'Phòng nhóm 1', kind: 'nhom', seats: 6, price: 15000, x: 6, w: 64, free: true },
      { id: 'p2', name: 'Phòng nhóm 2', kind: 'nhom', seats: 6, price: 15000, x: 72, w: 64, free: true },
      { id: 'p3', name: 'Phòng nhóm 3', kind: 'nhom', seats: 6, price: 15000, x: 138, w: 64, open: 8000000 },
      { id: 'hop', name: 'Phòng họp', kind: 'hop', seats: 8, price: 30000, x: 204, w: 78, open: 20000000, rank: 4 },
    ],
    // Nâng cấp từng phòng (Bước 2 tầng 2): state.cafe.lau.up { mã phòng: { món: cấp } }, chỉ phòng đã mở. kinds: loại phòng có món này.
    //   fx: price cộng tiền mỗi giờ · pull nhóm thích phòng hơn (cộng; phòng tốt được chọn trước, nhiều nhóm muốn lên lầu hơn) ·
    //   sit nhóm ngồi lâu hơn (nhân) · cool máy lạnh: tháng nóng (hot.months) nhóm muốn lên lầu × hotPull[cool] · monthly tiền điện mỗi tháng
    //   chair: kiểu ghế vẽ (cấp ghế của js/gfx/cafe-art.js chair) · lv 0 là đồ có sẵn lúc mở phòng
    hotPull: [0.6, 1.1, 1.2],
    ups: [
      { id: 'lanh', name: 'Máy lạnh', kinds: ['nhom', 'hop'], desc: 'Tháng nóng phòng không máy lạnh ít nhóm chịu lên.', levels: [
        { name: 'Quạt trần' },
        { name: 'Máy lạnh treo tường', price: 6000000, monthly: 250000, fx: { cool: 1, price: 2000 } },
        { name: 'Máy lạnh inverter, máy lọc không khí', price: 9000000, monthly: 200000, rank: 4, fx: { cool: 2, price: 3000, pull: 0.05 } },
      ] },
      { id: 'man', name: 'Trình chiếu', kinds: ['nhom'], desc: 'Nhóm đồ án cần chỗ chiếu bài, tập thuyết trình.', levels: [
        { name: 'Bảng trắng' },
        { name: 'TV 43 inch cắm laptop, bảng trắng có bánh xe', price: 5000000, fx: { price: 2000, pull: 0.1 } },
        { name: 'Máy chiếu, màn chiếu kéo', price: 9000000, rank: 4, fx: { price: 4000, pull: 0.2 } },
      ] },
      { id: 'manHop', name: 'Màn hình họp', kinds: ['hop'], desc: 'Họp online, chiếu số liệu cho cả bàn xem.', levels: [
        { name: 'TV 55 inch' },
        { name: 'Màn 75 inch, camera họp online', price: 15000000, fx: { price: 6000, pull: 0.15 } },
        { name: 'Màn hình tương tác, loa mic hội nghị', price: 25000000, rank: 5, fx: { price: 12000, pull: 0.3 } },
      ] },
      { id: 'ghe', name: 'Bàn ghế', kinds: ['nhom'], desc: 'Ghế êm thì nhóm ngồi lâu hơn, trả nhiều giờ hơn.', levels: [
        { name: 'Ghế gỗ', chair: 0 },
        { name: 'Ghế tựa có nệm, đèn bàn', price: 4000000, chair: 2, fx: { sit: 1.1, pull: 0.05 } },
        { name: 'Ghế công thái học', price: 10000000, rank: 4, chair: 4, fx: { sit: 1.2, pull: 0.08, price: 2000 } },
      ] },
      { id: 'gheHop', name: 'Bàn ghế họp', kinds: ['hop'], desc: 'Ghế xịn thì họp lâu, khách sang chịu trả giá cao.', levels: [
        { name: 'Ghế lót nệm', chair: 1 },
        { name: 'Ghế xoay văn phòng', price: 8000000, chair: 4, fx: { sit: 1.1, pull: 0.05 } },
        { name: 'Ghế da, bàn họp gỗ óc chó', price: 18000000, rank: 5, chair: 5, fx: { sit: 1.2, pull: 0.1, price: 6000 } },
      ] },
      { id: 'cach', name: 'Cách âm', kinds: ['nhom', 'hop'], desc: 'Nhóm tha hồ bàn cãi, phòng bên không nghe.', levels: [
        { name: 'Tường thường' },
        { name: 'Mút cách âm, cửa kính kín', price: 5000000, fx: { pull: 0.1, price: 2000 } },
      ] },
    ],
  },
  // ----- Trời nóng tháng 4–7 (up 'lanh'): khách bớt (rate) và ngồi ngắn lại (sit) theo cấp Quạt, máy lạnh -----
  hot: { months: [4, 5, 6, 7], rate: [0.85, 0.92, 1, 1], sit: [0.8, 0.9, 1, 1] },
  // ----- Wifi (up 'wifi'): bao nhiêu khách học bài ngồi laptop dưới quán thì còn chạy êm; đông hơn thì khách mới vào ngồi ngắn lại (slow) -----
  wifiSlow: 0.75,

  // ----- Mùa theo lịch (Bước 6D1, tháng lịch như Làng ĐH data/props.js rules dh). Cafe.seasons; nhiều mùa cùng tháng thì nhân:
  //   rate khách × · sit ngồi lâu × · more cộng tỉ lệ gọi thêm · kinds { kiểu khách: × } · late khách sau 22h × · pricey chọn món đắt hơn.
  //   Tháng 6 vừa mùa thi vừa hè: kín bàn học mà ít khách hơn tháng 12.
  seasons: [
    { id: 'nhapHoc', name: 'Mùa nhập học', months: [8, 9], rate: 1.3, more: 0.1, pricey: true, kinds: { nhom: 1.5, mua: 1.3 }, note: 'tân sinh viên ghé thử, đi nhóm, gọi món đắt hơn' },
    { id: 'thi', name: 'Mùa thi', months: [12, 6], rate: 1.6, sit: 1.35, late: 1.6, kinds: { hoc: 1.6, doan: 1.4, nhom: 0.7, mua: 0.6 }, note: 'kín chỗ cả ngày, ngồi lâu nhất, cần khu yên lặng' },
    { id: 'he', name: 'Hè', months: [6, 7], rate: 0.5, note: 'sinh viên về quê, quán vắng' },
    { id: 'tet', name: 'Tết', months: [1], rate: 0.2, note: 'sinh viên về quê ăn Tết, gần như không ai ghé' },
    { id: 'sauTet', name: 'Ra Tết', months: [2], rate: 0.6, note: 'sinh viên lên lại từ từ' },
  ],
  late: 0.5,                         // khách mỗi giờ game sau 22h (mở khuya), mùa thi × seasons.late

  // ----- Luật quán (Bước 6D1, bảng quán ô Luật quán; state.cafe.rules { ngoi, sac, sach, khuya }, Cafe.rule / setRule):
  //   ngoi: tudo ngồi tự do (nhắc khéo bằng tay) · hai ngồi tầm 2 tiếng (at phần thời gian ngồi) chưa gọi thêm thì quán nhắc: ok gọi thêm, còn lại bực về ·
  //         gio tính tiền theo giờ ngồi (fee mỗi giờ game, trả lúc về), khách ít hơn (rate), ngồi ngắn lại (sit), ít gọi thêm (more)
  //   sac: free · phi khách laptop ngồi bàn có ổ điện trả fee một lần, khách học bài bớt (kinds)
  //   sach (chỉ khi giữ kệ): free khách đọc sách lose phần mất một cuốn (mua bù cost) · coc đặt cọc, ít người mượn · ban bán sách cũ: buy phần khách mua (price, vốn cost)
  //   khuya: close giờ đóng cửa; thi: mùa thi mở thâu đêm (thiClose), cần bán đủ need món. monthly tiền điện khuya mỗi tháng (thiMonthly tháng mùa thi).
  rules: {
    ngoi: { name: 'Giờ ngồi', def: 'tudo', opts: {
      tudo: { name: 'Ngồi tự do', note: 'Khách vui, ngồi bao lâu cũng được. Chỗ dễ kín mà tiền vào ít; ngồi lâu chưa gọi thêm thì mình bấm nhắc khéo.' },
      hai: { name: '2 tiếng gọi thêm', rate: 0.92, at: 0.45, ok: 0.62, note: 'Ngồi tầm 2 tiếng chưa gọi thêm thì quán nhắc (khỏi bấm): {ok} gọi thêm, còn lại bực về. Bớt chút khách.' },
      gio: { name: 'Tính tiền giờ', rate: 0.72, sit: 0.75, more: -0.15, fee: 2000, note: 'Khách trả {fee}/giờ ngồi lúc về. Ít khách hơn hẳn, ngồi ngắn, ít gọi thêm; mùa thi kín chỗ thì lời.' },
    } },
    sac: { name: 'Sạc pin', def: 'free', opts: {
      free: { name: 'Sạc miễn phí', note: 'Bàn có ổ điện ai cũng giành, khách học bài thích quán.' },
      phi: { name: 'Phụ thu 5k', fee: 5000, kinds: { hoc: 0.9 }, note: 'Khách laptop ngồi bàn có ổ trả thêm {fee}. Bớt khoảng 10% khách học bài.' },
    } },
    sach: { name: 'Mượn sách', def: 'free', shelf: true, opts: {
      free: { name: 'Mượn miễn phí', lose: 0.05, cost: 60000, note: 'Khách đọc sách đông nhất. Thỉnh thoảng mất một cuốn, mua bù {cost}.' },
      coc: { name: 'Đặt cọc', kinds: { doc: 0.75 }, note: 'Không mất sách, mà ít người mượn hơn (bớt 25% khách đọc sách).' },
      ban: { name: 'Bán sách cũ', kinds: { doc: 0.85 }, buy: 0.25, price: 35000, cost: 10000, note: 'Khách đọc sách mua lại cuốn cũ {price}. Ông Khải không vui lắm.' },
    } },
    khuya: { name: 'Mở khuya', def: 'thuong', opts: {
      thuong: { name: 'Đóng 22h', close: 22, note: 'Quán mở 7h – 22h, khỏi tốn điện khuya.' },
      muon: { name: 'Mở tới 23h', close: 23, monthly: 200000, note: 'Thêm một giờ khách học khuya. Điện {monthly}/tháng.' },
      thi: { name: 'Mùa thi thâu đêm', close: 23, thiClose: 24, monthly: 200000, thiMonthly: 600000, need: 500, note: 'Thường mở tới 23h; mùa thi (tháng 12, 6) mở tới khuya lắc, khách ôn thi kín bàn. Điện {monthly}/tháng, tháng thi {thiMonthly}.' },
    } },
  },

  // ----- Tình huống quán (Bước 6D2, data/situations.js qs-…, hệ quả { cafe: … } ở js/systems/cafe.js sitOwn) -----
  //   Hiệu ứng tạm state.cafe.mods [{ id, name, from, until (ngày liên tục), rate, sit, shut }]; days số ngày; rate khách ×.
  sits: {
    names: { motLy: 'Nhóm 6 người ngồi lì', motLyBuc: 'Nhóm bị nhắc lên mạng chê', motLyGio: 'Khách kể chuyện quán tính giờ', motLyQuen: 'Nhóm khách quen kéo bạn tới',
      cupDien: 'Cúp điện', mayPhat: 'Cả khu tối om, quán có máy phát', nen: 'Ngồi học dưới ánh nến', openMic: 'Đêm nhạc vừa rồi, quán nổi', laptop: 'Được khen trả laptop', laptopNhom: 'Được nhắc tên trên nhóm trường',
      laptopSai: 'Đưa nhầm laptop, bị chê', toTinh: 'Clip tỏ tình ở quán', tiktok: 'Clip TikTok nổi', tiktokNhe: 'Clip TikTok', thiXong: 'Lớp kể chuyện tiệc ở quán', thiXongBao: 'Bao quán làm tiệc', thiXongOn: 'Tiệc ồn, khách học về' },
    motLy: { n: 6, nhacOk: 0.6, nhacMore: 4, buc: 0.92, bucDays: 7, gioH: 10, gioFee: 2000, gio: 0.96, gioDays: 7, ke: 0.85, quen: 1.05, quenDays: 20 },
    cupDien: { gen: 8000000, genRate: 1.4, genDays: 2, nen: 0.6, nenSit: 0.6 },
    openMic: { free: 30, freeRate: 1.08, freeDays: 14, fee: 300000, feeSell: 20, feeRate: 1.04, feeDays: 7 },
    laptop: { keep: 1.05, keepDays: 14, tip: 200000, post: 1.08, postDays: 7, wrong: 3000000, wrongRate: 0.9, wrongDays: 10 },
    toTinh: { cost: 200000, rate: 1.08, days: 14 },
    sachQuy: { fame: 3, price: 6000000, afterMonths: 2 },
    tiktok: { base: 0.35, perUp: 0.03, rate: 1.4, days: 30, soft: 1.08, softDays: 10 },
    thiXong: { n: 25, sell: 2, bao: 800000, baoDays: 1, rate: 1.05, rateDays: 14, on: 0.8 },
    coHoa: { share: 0.12, gain: 8000, doc: 0.9, than: 5, no: -3 },
  },

  // ----- Nâng cấp từng món (Bước 6B). Như quán cơm: mỗi cấp cần bán đủ `need` món (ly + đồ ăn) và tiền. fx (Cafe.fx gộp):
  //   fame +% khách · patience khách chờ gọi món thêm mấy giây · more thêm tỉ lệ gọi thêm · pieces mở bàn rời (pieces.from) ·
  //   plug ổ điện tới cấp · wifi số laptop chạy êm · cool cấp mát (hot) · menu mở món (menu.from) · doc khách đọc sách ×doc ·
  //   monthly: tiền tháng (wifi, điện máy lạnh), trừ cuối tháng.
  //   shelf: chỉ có khi giữ kệ sách cho ông Khải.
  // Hạng quán: 1–5 theo số cấp đã nâng (mọi món cộng lại) và số món đã bán; cấp có `rank` phải lên đủ hạng mới mở
  rank: [
    { name: 'Tiệm sách ông Khải', up: 0, n: 0 },
    { name: 'Quán học bài', up: 6, n: 200 },
    { name: 'Quán quen sinh viên', up: 14, n: 600 },
    { name: 'Quán có tiếng Làng ĐH', up: 24, n: 1500 },
    { name: 'Cà phê sách số một Làng ĐH', up: 34, n: 2500 },
  ],
  up: [
    { id: 'soban', name: 'Thêm bàn', desc: 'Thêm bàn rời giữa quán (bấm Bố trí để kéo qua ô khác): cụm bàn đơn cho khách học bài, bàn tròn / bàn dài cho nhóm.', levels: [
      { name: 'Bàn dài 6 + bàn tròn 4', fx: { pieces: 0 } },
      { name: 'Thêm cụm hai bàn đơn', price: 2000000, fx: { pieces: 1 } },
      { name: 'Thêm bàn tròn 4 người', price: 3500000, need: 150, fx: { pieces: 2 } },
      { name: 'Thêm cụm hai bàn đơn nữa', price: 5000000, need: 350, fx: { pieces: 3 } },
      { name: 'Thêm bàn dài 6 người', price: 8000000, need: 700, fx: { pieces: 4 } },
    ] },
    { id: 'dien', name: 'Ổ điện', desc: 'Bàn có ổ điện thì khách học bài ngồi tới lúc xong, không hết pin bỏ về.', levels: [
      { name: 'Vài ổ điện cũ (3 bàn)' },
      { name: 'Kéo ổ tới mọi bàn sát tường', price: 1200000, fx: { plug: 1 } },
      { name: 'Ổ âm sàn ở cả bàn giữa quán', price: 4000000, need: 300, fx: { plug: 2, fame: 2 } },
      { name: 'Sạc không dây, đèn bàn ở bàn học', price: 8000000, need: 900, rank: 4, fx: { plug: 2, fame: 3, patience: 1 } },
    ] },
    { id: 'wifi', name: 'Wifi', desc: 'Đông người ngồi laptop mà wifi yếu thì khách than chậm, về sớm. Gói mạnh tốn tiền tháng.', levels: [
      { name: 'Wifi gói thường (5 laptop chạy êm)', fx: { wifi: 5 } },
      { name: 'Gói mạnh (10 laptop), 300k/tháng', price: 1000000, monthly: 300000, fx: { wifi: 10, fame: 2 } },
      { name: 'Cáp quang doanh nghiệp, 600k/tháng', price: 3000000, need: 500, monthly: 600000, fx: { wifi: 99, fame: 4 } },
      { name: 'Wifi 6, phát sóng phủ cả lầu, 600k/tháng', price: 6000000, need: 1200, rank: 4, monthly: 600000, fx: { wifi: 99, fame: 5 } },
    ] },
    { id: 'lanh', name: 'Quạt, máy lạnh', desc: 'Tháng 4–7 trời nóng: quán nóng thì ít khách, khách ngồi ngắn. Máy lạnh tốn tiền điện mỗi tháng.', levels: [
      { name: 'Quạt trần cũ', fx: { cool: 0 } },
      { name: 'Quạt treo tường', price: 1500000, fx: { cool: 1, fame: 1 } },
      { name: 'Máy lạnh nhỏ, điện 700k/tháng', price: 9000000, need: 200, rank: 2, monthly: 700000, fx: { cool: 2, fame: 4 } },
      { name: 'Hai máy lạnh, rèm cửa, điện 1,2tr/tháng', price: 16000000, need: 600, monthly: 1200000, fx: { cool: 3, fame: 8 } },
      { name: 'Máy lạnh inverter, điện còn 800k/tháng', price: 14000000, need: 1200, rank: 4, monthly: 800000, fx: { cool: 3, fame: 9 } },
      { name: 'Máy lọc không khí, rèm cách nhiệt, 900k/tháng', price: 22000000, need: 2000, rank: 5, monthly: 900000, fx: { cool: 3, fame: 10, patience: 1 } },
    ] },
    { id: 'ghe', name: 'Ghế ngồi', desc: 'Ghế êm thì khách ngồi thoải mái, hay gọi thêm.', levels: [
      { name: 'Ghế gỗ cứng' },
      { name: 'Lót nệm ghế', price: 1500000, fx: { fame: 2, more: 0.05 } },
      { name: 'Ghế tựa có nệm', price: 5000000, need: 200, fx: { fame: 4, more: 0.1 } },
      { name: 'Ghế êm, sofa góc', price: 12000000, need: 600, fx: { fame: 7, more: 0.15 } },
      { name: 'Ghế công thái học ở bàn học', price: 18000000, need: 1200, rank: 4, fx: { fame: 8, more: 0.17 } },
      { name: 'Sofa da, ghế lười góc đọc sách', price: 28000000, need: 2200, rank: 5, fx: { fame: 9, more: 0.18 } },
    ] },
    { id: 'quay', name: 'Quầy pha chế', desc: 'Máy mới thì thêm món bán được giá, khách chịu chờ gọi món lâu hơn.', levels: [
      { name: 'Quầy gỗ, máy pha cũ' },
      { name: 'Máy xay sinh tố (thêm sinh tố bơ 30k)', price: 2000000, fx: { menu: 1, patience: 1 } },
      { name: 'Máy pha espresso (thêm bạc xỉu 29k)', price: 7000000, need: 250, rank: 2, fx: { menu: 2, patience: 2, fame: 3 } },
      { name: 'Tủ bánh ngọt có đèn (thêm bánh ngọt 25k)', price: 10000000, need: 600, fx: { menu: 3, patience: 3, fame: 5 } },
      { name: 'Tháp ủ cold brew (thêm cold brew 35k)', price: 14000000, need: 1000, rank: 4, fx: { menu: 4, patience: 4, fame: 6 } },
      { name: 'Lò nướng nhỏ (thêm croissant 32k)', price: 24000000, need: 2000, rank: 5, fx: { menu: 5, patience: 5, fame: 7 } },
    ] },
    { id: 'bang', name: 'Bảng hiệu', desc: 'Bảng đẹp thì sinh viên đi ngang ghé vô.', levels: [
      { name: 'Bảng gỗ ông Khải để lại' },
      { name: 'Bảng đèn vàng', price: 2000000, fx: { fame: 4 } },
      { name: 'Hộp đèn, bảng phấn vỉa hè', price: 5000000, need: 200, fx: { fame: 8 } },
      { name: 'Bảng neon "HỌC ĐI"', price: 10000000, need: 500, fx: { fame: 12 } },
      { name: 'Tranh vẽ kín tường mặt tiền', price: 16000000, need: 1000, rank: 4, fx: { fame: 13 } },
      { name: 'Chữ nổi đồng, đèn rọi', price: 28000000, need: 2200, rank: 5, fx: { fame: 14 } },
    ] },
    { id: 'trangtri', name: 'Trang trí', desc: 'Đèn vàng, tranh, cây xanh: quán ấm, hợp chụp hình.', levels: [
      { name: 'Vài chậu cây' },
      { name: 'Đèn dây vàng', price: 1500000, fx: { fame: 3 } },
      { name: 'Tranh, đèn thả', price: 5000000, need: 200, fx: { fame: 6 } },
      { name: 'Vườn cây treo tường', price: 9000000, need: 500, fx: { fame: 9 } },
      { name: 'Góc chụp hình, chữ neon', price: 12000000, need: 900, rank: 4, fx: { fame: 10 } },
      { name: 'Bể thuỷ sinh, tường rêu', price: 24000000, need: 2000, rank: 5, fx: { fame: 11 } },
    ] },
    { id: 'sach', name: 'Sách', shelf: true, desc: 'Thêm sách thì nhiều người tới đọc (ngồi yên, gọi ít, mà quán có tiếng).', levels: [
      { name: '3 kệ sách cũ của ông Khải' },
      { name: 'Thêm sách giáo trình mới', price: 2000000, fx: { fame: 2, doc: 1.4 } },
      { name: 'Tủ sách cho mượn về', price: 6000000, need: 300, fx: { fame: 5, doc: 1.8 } },
      { name: 'Góc truyện tranh, boardgame', price: 9000000, need: 800, rank: 4, fx: { fame: 6, doc: 2 } },
      { name: 'Thư viện mini, máy đọc sách', price: 20000000, need: 1600, rank: 5, fx: { fame: 7, doc: 2.3 } },
    ] },
  ],

  // ----- Người làm (Bước 6C, js/systems/cafe-staff.js; tìm người bằng Tìm người làm: data/hire.js roles 'c-…') -----
  //   Mỗi việc một người, lương trả cuối tháng theo ngày làm (sổ nhóm 'quan', dãy Làng ĐH). Làm theo giờ mở cửa.
  //   Tác dụng × bậc tay nghề × tính cách (data/staff.js moods) × Tay chân lanh lẹ (fast) × mệt.
  //   Pha chế đứng quầy cạnh mình: pha + thu tiền khách xếp hàng (khách trả tiền lúc gọi món nên không cần thu ngân riêng), gap giây một lượt.
  //   Phục vụ đi mang món gọi thêm ra bàn (work giây mỗi lần); bật "nhắc khéo" ở bảng quán thì đi nhắc khách ngồi lâu (dễ thương: nhacOk thêm).
  //   Dọn bàn đi dọn ly dơ (clean giây một bàn). Mệt, ngày nghỉ tuần, cho về nghỉ: như người làm quán cơm (tired).
  staff: {
    roles: [
      { id: 'c-thu', name: 'Thu ngân', wage: 2200000, gap: 0.4, spot: [92, 46], fx: ['Đứng máy tính tiền, nhận gọi món và thu tiền khách xếp hàng', 'Khách trả tiền rồi thì đứng chờ nước, không bỏ về'] },
      { id: 'c-pha', name: 'Pha chế', wage: 2800000, gap: 0.45, spot: [72, 46], fx: ['Đứng quầy pha nước cho khách đã trả tiền'] },
      { id: 'c-phuc', name: 'Phục vụ', wage: 2200000, work: 0.6, spot: [112, 76], fx: ['Mang món gọi thêm ra bàn', 'Bật nhắc khéo ở bảng quán thì đi nhắc khách ngồi lâu'] },
      { id: 'c-don', name: 'Dọn bàn', wage: 1800000, clean: 1.0, spot: [126, 80], fx: ['Dọn ly dơ trên bàn cho khách mới ngồi'] },
    ],
    fast: 1.25,
    apron: '#3f6b4f',                  // màu tạp dề quán (người làm mặc khi nhận làm)
    nhacOk: 0.2,                       // Phục vụ dễ thương nhắc khéo: khách chịu gọi thêm nhiều hơn chừng này
    tired: { day: 8, busy: 60, busyMul: 0.5, rest: 70, mood: { cham: 0.85, thuong: 1, bieng: 1.3 }, slow: 50, slowMax: 0.35, sick: 75, sickP: 0.2, quit: 90, quitP: 0.35, week: 7 },
  },
  // ----- Vắng chủ (Bước 6C): mình không đứng trong quán mà Thu ngân + Pha chế đi làm thì người làm bán giùm (không vẽ cảnh, tính theo lượt) -----
  //   mul: khách so với lúc mình đứng · pha / thu: phần khách ăn theo tay nghề pha chế / thu ngân (× (1 − pha + pha × hiệu quả)).
  //   Chỗ ngồi tính theo giờ game: lượt khách ngồi giữ ghế sit × giờ; ghế dơ không ai dọn thì bớt ghế dùng được: seat (đủ người dọn 1 · chỉ có phục vụ
  //   tranh thủ dọn · không ai). more: khách gọi thêm được mang ra (có phục vụ × hiệu quả · không có thì tự lên quầy gọi).
  //   Bật nhắc khéo + có phục vụ: khách ngồi lâu chưa gọi thêm bị nhắc như lúc mình đứng (gọi thêm, hoặc bực về sớm trả ghế).
  away: { mul: 0.55, pha: 0.3, thu: 0.15, seat: { don: 1, phuc: 0.85, none: 0.6 }, more: { none: 0.35 } },

  // ----- Gắn với người thuê dãy Làng ĐH (Bước 6D3, js/systems/cafe.js + cafe-staff.js) -----
  //   study: người thuê kiểu types ra quán học. Mùa thi mà phòng sát vách có người ồn thì phần buồn (data/props.js dh seasons thi quiet) × quiet.
  //     Chỉ khi tháng này quán có bán (monN + hôm nay ≥ minN lượt). Trong quán: khách học / đọc một mình có visit phần là người thuê mình (mặt quen).
  //   view: mùa nhập học, quán càng nâng cấp nhiều thì người xem phòng dãy Làng ĐH thêm tới view (× số cấp đã nâng / tối đa).
  //   work: sinh viên dãy Làng ĐH xin làm thêm (qs-lam-them): đứng ở Làng ĐH từ ngày day, quán còn thiếu việc, mỗi tháng ask khả năng,
  //     hài lòng từ minHappy, không phải tháng nghỉ. Lương × wageMul trừ vào tiền phòng, vui +happy mỗi tháng, mệt × tired.
  //     Nghỉ mùa thi (thi) và hè về quê (he): không tới làm, không tính công (quán thiếu người).
  //   bao: em Bảo (người đặc biệt, data/specials.js) đã được giúp (cờ tin hoặc hoc) thì xin làm (qs-bao): Tập sự, chăm, lương × wageMul,
  //     hè ở lại làm (chỉ nghỉ mùa thi). Ra trường dọn đi thì thôi làm.
  //   art: người thuê kiểu types (nghệ sĩ) xin treo tranh hoặc hát tối thứ Bảy (qs-nghe-si), mỗi tháng ask khả năng từ ngày day.
  //     tranh: quán +fame% khách; cuối tháng sell khả năng bán một bức giá price [thấp, cao], quán lấy cut; người đó +happy mỗi tháng, bán được +sold.
  //     hat: ngày thứ Bảy (ngày trong tháng chia 7 dư satDay) từ giờ hours[0] tới hours[1]: khách × rate, nhóm × nhom, học bài × hoc; người đó +happy.
  tenant: {
    study: { types: ['sinh-vien', 'nghe-si'], quiet: 0.5, minN: 30, visit: 0.18 },
    view: 0.4,
    work: { types: ['sinh-vien'], wageMul: 0.6, happy: 3, tired: 1.1, ask: 0.45, day: 5, minHappy: 30, thi: [12, 6], he: [6, 7] },
    bao: { wageMul: 0.5, tier: 0, mood: 'cham', day: 3 },
    art: { types: ['nghe-si'], ask: 0.5, day: 6, fame: 2, sell: 0.45, price: [1500000, 3000000], cut: 0.2, happy: 3, sold: 4,
      satDay: 6, hours: [18, 22], rate: 1.3, nhom: 1.4, hoc: 0.75, spot: [28, 80] },
  },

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
    wifi: ['Wifi chậm quá…', 'Mạng lag, nộp bài không được.', 'Wifi quán yếu ghê.'],
    nong: ['Nóng quá, ngồi không nổi.', 'Quán hầm ghê.'],
    gac: ['Lên lầu cho yên nha mấy bà.', 'Thuê phòng học nhóm nha chị.', 'Có phòng trên lầu hả, tiện ghê.'],
    gacXong: ['Xong đồ án rồi!', 'Phòng trên lầu xịn ghê.', 'Tuần sau thuê tiếp nha chị.'],
    hop: ['Cho tụi em phòng họp nha chị.', 'Họp câu lạc bộ, có máy chiếu không chị?', 'Phòng họp còn trống hả, may ghê.'],
    hopXong: ['Họp xong rồi, cảm ơn chị!', 'Tháng sau họp ở đây tiếp.', 'Phòng họp rộng ghê.'],
    // Bước 6D3: người thuê dãy Làng ĐH ra quán ngồi (mặt quen), nghệ sĩ hát tối thứ Bảy
    nguoiThue: ['Chủ trọ cũng ở đây hả!', 'Ở phòng ồn quá, em ra đây học.', 'Ra quán học mới vô chủ trọ ơi.', 'Quán của chủ trọ hả? Em ghé hoài nè.'],
    nguoiThueThi: ['Mùa thi ra quán học cho yên.', 'Phòng bên ồn quá, em trốn ra đây.', 'Ôn thi ở đây vô đầu hơn.'],
    hat: ['♪ Đêm nay em ngồi đây…', '♪ Phố đêm lên đèn…', '♪ Tình ca sinh viên…', '♪ La la la…'],
    nghe: ['Hát hay ghê!', 'Tối thứ Bảy nào cũng ghé nghe.', 'Bài nữa đi anh!'],
    luatOk: ['Dạ, cho em thêm ly nữa.', 'À đủ 2 tiếng rồi hả, em gọi thêm nè.', 'Cho em cái bánh mì que luôn.'],
    luatBuc: ['Mới ngồi chút mà bắt gọi…', 'Thôi em về học.', 'Quán gì tính toán ghê.'],
    gio: ['Tính giờ thì về sớm cho rẻ.', 'Ngồi vừa đủ thôi.'],
    sachMua: ['Cuốn này bán không chị? Em lấy.', 'Sách cũ mà rẻ ghê, em mua.'],
    khuya: ['Quán mở khuya, sướng ghê.', 'Ôn tới sáng luôn.'],
  },
};
