// Căn tin văn phòng ở Phố Trung Tâm (KICH-BAN-QUAN.md mục C, Bước 7). js/systems/cantin.js đọc file này. Mọi con số là đề xuất, chạy bot chỉnh sau.
//   Nét chơi riêng: CHẤT LƯỢNG VÀ TIẾNG TĂM. Khách văn phòng trả cao mà khó tính: chậm là chê, chê là sao rớt mạnh.
//   Cách B (như hai quán kia): giờ game giữ nguyên, khách theo dòng; chờ, ngồi tính bằng giây thật.
//   Bước 7A: chị Trâm giới thiệu thuê căn tin sảnh Toà nhà Sao Mai (qv-chi-tram), cảnh trong quán (place 'cantin'), ba buổi đổi thực đơn,
//   thu tiền → làm món, khách đếm giây chờ rồi khen / chê, sao căn tin, cuối tuần toà vắng.
//   Bước 7B: nâng cấp từng món (up), bàn rời kéo giữa 9 ô (slots / pieces / types): sát kính khách ngồi lâu hay khen view, sát lối ra vào thì hay chê ồn;
//   bàn 2 người, sofa ngồi lâu mà gọi thêm (more).
//   Bước 7C: người làm (staff) + vắng chủ bán giùm (away). Chưa có app giao hàng (7D).
//   Bước 7E1: tình huống căn tin qv-… (data/situations.js, số ở sits).
//   Không tự nhập hàng: vốn mỗi món trừ lúc bán.
DTC.data.cantin = {
  name: 'Căn tin Sao Mai', short: 'Căn tin', prop: 'tt', lotKind: 'toaVP',
  // Cảnh trong quán (js/gfx/cantin-scene.js). Toạ độ cảnh, đơn vị điểm game. Quán vẽ 0–206.
  bounds: { x0: 0, x1: 304, top: -18, bottom: 226 },
  center: 152, narrow: 240, focus: 120,
  narrowTall: 176, focusTall: 104,  // điện thoại dọc: thấy ít nhất 176 điểm quanh quầy, hàng chờ, cửa (cảnh to hơn), kéo ngang xem bàn sát kính
  // Chỗ bấm vào quán trên cảnh Phố TT: phần sảnh bên trái toà nhà (tính từ mép trái lô toaVP)
  front: { x: 2, w: 21 },

  // Thuê (tình huống qv-chi-tram): có dãy Phố TT đủ afterMonths tháng, đứng ở Phố TT từ ngày day, thân chị Trâm từ close.
  //   Chưa đủ thân: chị nhắn "để chị hỏi thử" (mỗi tháng một lần). "Để em suy nghĩ" quá maxAsk lần thì ban quản lý cho người khác thuê.
  //   Cọc deposit (trả lại khi thôi thuê, tính vào Tài sản) + tiền thuê rent mỗi tháng trừ cuối tháng.
  rent: { deposit: 30000000, monthly: 6000000, afterMonths: 1, day: 4, close: 40, maxAsk: 2 },
  open: [7, 19],
  // Cuối tuần toà vắng: ngày trong tuần (ngày % 7) là thứ Bảy 6, Chủ nhật 0 → khách × weekend
  weekendDays: [6, 0], weekend: 0.12,
  // Dòng khách: mỗi giờ game bao nhiêu LƯỢT khách (một nhóm tính một lượt) [từ giờ, tới giờ, lượt / giờ]
  flow: [[7, 8.5, 2.4], [8.5, 11, 0.4], [11, 11.5, 0.7], [11.5, 12.5, 2.6], [12.5, 13.5, 0.9], [13.5, 14, 0.5], [14, 17, 0.45], [17, 19, 0.6]],
  tenantMul: 0.03,                   // mỗi người thuê dãy Phố TT thêm 3% khách
  queueMax: 7,                       // hàng chờ tối đa (đông hơn thì khách ngó rồi đi)
  waitQueue: 8,                      // chờ quá bấy nhiêu giây chưa tới lượt thì bỏ về
  // Ba buổi (thêm buổi tối mua mang về): share = tỉ lệ kiểu khách buổi đó
  parts: {
    sang:  { name: 'Sáng', from: 7, to: 10.5, share: { di: 0.72, an: 0.13, tay: 0.15 }, note: 'nhân viên lên làm, mang đi, phải nhanh' },
    trua:  { name: 'Trưa', from: 10.5, to: 14, share: { an: 0.68, di: 0.2, tay: 0.12 }, note: 'ăn trưa, đông nhất, ngồi ăn' },
    chieu: { name: 'Chiều', from: 14, to: 17, share: { tra: 0.55, di: 0.3, tay: 0.15 }, note: 'trà bánh, ngồi lâu' },
    toi:   { name: 'Tan làm', from: 17, to: 19, share: { di: 0.85, tay: 0.15 }, note: 'mua mang về, thưa' },
  },
  // Kiểu khách: n (số người), sit (ngồi bao lâu, giây thật), want (chỗ ngồi theo thứ tự: 'cao' bàn cao đứng ăn nhanh · 'doi' bàn 2 người),
  //   take (luôn mang đi) / takeP (phần mang đi), fast / slow (giây chờ: nhanh hơn fast thì có khi khen, chậm hơn slow thì chê), picky (khen / chê nặng hơn)
  kinds: {
    di:  { name: 'Mang đi', n: [1, 1], take: true, fast: 3, slow: 7, looks: ['van-phong', 'van-phong', 'van-phong', 'cap-doi', 'shipper'] },
    an:  { name: 'Ăn trưa', n: [1, 2], sit: [4, 6], want: ['cao', 'doi'], fast: 4, slow: 8, looks: ['van-phong', 'van-phong', 'cap-doi'] },
    tra: { name: 'Trà chiều', n: [1, 2], sit: [6, 10], want: ['doi', 'cao'], fast: 5, slow: 10, looks: ['van-phong', 'cap-doi', 'nuoc-ngoai'] },
    tay: { name: 'Khách nước ngoài', n: [1, 1], sit: [5, 8], want: ['doi', 'cao'], takeP: 0.5, fast: 3, slow: 6, picky: 1.5, looks: ['nuoc-ngoai'] },
  },
  fullTake: 0.5,                     // hết chỗ: phần này mua mang đi, còn lại ngó rồi đi
  // Thực đơn: price giá bán, cost vốn, parts (buổi nào có bán), like theo kiểu khách, look 'ly' | 'hop' | 'dia' (vẽ), color.
  //   need [món nâng cấp, cấp]: có máy / bếp mới bán · more { up, lv, parts }: tới cấp đó thì bán thêm các buổi này (tủ mát: cơm hộp, bánh ngọt cả ngày)
  menu: {
    phin:     { name: 'Cà phê phin', price: 29000, cost: 8000, parts: ['sang', 'trua', 'chieu'], like: { di: 0.4, an: 0.15, tra: 0.25, tay: 0.1 }, look: 'ly', color: '#5a3a2a' },
    bacXiu:   { name: 'Bạc xỉu', price: 35000, cost: 10000, parts: ['sang', 'chieu'], like: { di: 0.3, an: 0.1, tra: 0.2, tay: 0.15 }, look: 'ly', color: '#d8b48a' },
    banhMi:   { name: 'Bánh mì ốp la', price: 35000, cost: 13000, parts: ['sang'], fry: true, like: { di: 0.3, an: 0.5, tay: 0.3 }, look: 'dia', color: '#d8a05a' },
    com:      { name: 'Cơm văn phòng', price: 65000, cost: 26000, parts: ['trua'], like: { an: 0.5, di: 0.4, tay: 0.15 }, look: 'hop', color: '#e8a05a' },
    gaoLut:   { name: 'Cơm gạo lứt', price: 70000, cost: 28000, parts: ['trua'], like: { an: 0.2, di: 0.15, tay: 0.3 }, look: 'hop', color: '#8a5a3a' },
    salad:    { name: 'Salad gà', price: 55000, cost: 20000, parts: ['trua'], like: { an: 0.15, di: 0.2, tay: 0.4 }, look: 'dia', color: '#7fbf6a' },
    traDao:   { name: 'Trà đào cam sả', price: 45000, cost: 12000, parts: ['trua', 'chieu', 'toi'], like: { di: 0.2, an: 0.1, tra: 0.2, tay: 0.2 }, look: 'ly', color: '#f2a65a' },
    latte:    { name: 'Latte', price: 55000, cost: 14000, parts: ['sang', 'trua', 'chieu'], need: ['may', 1], like: { di: 0.25, an: 0.1, tra: 0.2, tay: 0.4 }, look: 'ly', color: '#c8a07a' },
    capu:     { name: 'Cappuccino', price: 55000, cost: 14000, parts: ['sang', 'chieu'], need: ['may', 1], like: { di: 0.15, tra: 0.2, tay: 0.35 }, look: 'ly', color: '#b8906a' },
    daXay:    { name: 'Cà phê đá xay', price: 59000, cost: 15000, parts: ['trua', 'chieu'], need: ['may', 2], like: { di: 0.2, tra: 0.25, tay: 0.15 }, look: 'ly', color: '#a87a5a' },
    miY:      { name: 'Mì Ý sốt bò', price: 85000, cost: 32000, parts: ['trua'], need: ['bep', 1], like: { an: 0.25, di: 0.05, tay: 0.35 }, look: 'dia', color: '#d0603a' },
    flatWhite: { name: 'Flat white', price: 62000, cost: 15000, parts: ['sang', 'trua', 'chieu'], need: ['may', 3], like: { di: 0.15, tra: 0.25, tay: 0.45 }, look: 'ly', color: '#d6b08a' },
    dacSan:   { name: 'Cà phê đặc sản pha tay', price: 75000, cost: 18000, parts: ['sang', 'chieu'], need: ['may', 4], like: { di: 0.1, tra: 0.3, tay: 0.4 }, look: 'ly', color: '#6a3a22' },
    comGa:    { name: 'Cơm gà Hải Nam', price: 75000, cost: 29000, parts: ['trua'], need: ['bep', 3], like: { an: 0.35, di: 0.15, tay: 0.3 }, look: 'hop', color: '#f2d08a' },
    boLucLac: { name: 'Bò lúc lắc', price: 95000, cost: 38000, parts: ['trua'], need: ['bep', 4], like: { an: 0.3, tay: 0.35 }, look: 'dia', color: '#8a3a2a' },
    traOlong: { name: 'Trà ô long', price: 39000, cost: 9000, parts: ['chieu'], like: { tra: 0.4, di: 0.2, tay: 0.25 }, look: 'ly', color: '#c9a04a' },
    banhNgot: { name: 'Bánh ngọt', price: 45000, cost: 16000, parts: ['chieu'], more: { up: 'tu', lv: 2, parts: ['sang', 'trua', 'toi'] }, like: { tra: 0.35, di: 0.15, tay: 0.3 }, look: 'dia', color: '#f2c8d0' },
    comHop:   { name: 'Cơm hộp mang về', price: 55000, cost: 22000, parts: ['toi'], more: { up: 'tu', lv: 1, parts: ['trua', 'chieu'] }, like: { di: 0.6, tay: 0.2 }, look: 'hop', color: '#e8a05a' },
  },
  // Sao căn tin: bắt đầu start, mỗi bài review kéo sao về điểm bài đó một chút (k × swing: Phố TT review lên xuống mạnh gấp 1,5).
  //   Nhận món nhanh hơn fast: khen phần khenP (5 sao). Chậm hơn slow: chê phần cheP (2 sao). Bỏ về vì chờ lâu: phần boP viết 1 sao.
  //   Hết chỗ mà có bàn dơ: phần doP chê bàn dơ (2 sao). Khách theo sao: × (1 + (sao − 3,5) × rateK), trong [rateMin, rateMax].
  review: { start: 3.5, k: 0.035, swing: 1.5, khenP: 0.3, cheP: 0.65, boP: 0.5, doP: 0.5, score: { khen: 5, che: 2, bo: 1, do: 2 }, rateK: 0.3, rateMin: 0.45, rateMax: 1.45, keep: 8 },
  closeLeave: true,                  // tới giờ đóng cửa thì ai cũng về

  // ----- Chỗ ngồi (Bước 7B: bàn rời kéo giữa 9 ô, như cà phê sách). Bấm Bố trí, kéo bàn qua ô khác (ô có bàn thì hai bàn đổi chỗ). -----
  //   kind 'cao' bàn cao (mỗi ghế một khách, ăn nhanh: ngồi × sitMul.cao) · 'doi' bàn 2 người / sofa (một nhóm, ngồi lâu × sitMul.doi, sofa × sofa).
  //   row: 0 hàng sát kính (lối đi dưới: top y 92) · 1 giữa (mid y 126) · 2 dưới (bot y 180). Hàng chờ chiếm góc trái trên nên bên trái chỉ có hàng 2.
  //   view: ô sát kính nhìn ra sảnh · noisy: ô sát lối ra vào cửa kính.
  sitMul: { cao: 0.75, doi: 1.2, sofa: 1.35 },
  slots: [
    { id: 'A', x: 186, y: 56, row: 0, view: true }, { id: 'B', x: 230, y: 56, row: 0, view: true }, { id: 'C', x: 274, y: 56, row: 0, view: true },
    { id: 'D', x: 214, y: 108, row: 1 }, { id: 'E', x: 266, y: 108, row: 1 },
    { id: 'F', x: 40, y: 150, row: 2 }, { id: 'G', x: 92, y: 150, row: 2, noisy: true },
    { id: 'H', x: 214, y: 150, row: 2, noisy: true }, { id: 'I', x: 266, y: 150, row: 2 },
  ],
  // Bàn rời: type (types), slot mặc định, from: cần cấp Bàn ghế này (up 'ban'). Mở thêm mà ô mặc định có bàn thì đặt vào ô trống đầu tiên.
  pieces: [
    { id: 'B1', type: 'cao', slot: 'A' },
    { id: 'B2', type: 'cao', slot: 'B' },
    { id: 'B3', type: 'doi', slot: 'F' },
    { id: 'B4', type: 'doi', slot: 'I' },
    { id: 'B5', type: 'doi', slot: 'H', from: 1 },
    { id: 'B6', type: 'cao', slot: 'C', from: 2 },
    { id: 'B7', type: 'sofa', slot: 'D', from: 3 },
    { id: 'B8', type: 'sofa', slot: 'E', from: 4 },
    { id: 'B9', type: 'doi', slot: 'G', from: 4 },
  ],
  // Kiểu bàn: seats [[dx, dy, hướng]] (ghế bàn cao dưới mặt bàn, ghế bàn đôi / sofa hai bên), đi tới ghế bằng lối dưới hàng của ô
  types: {
    cao:  { name: 'Bàn cao 2 ghế đẩu', kind: 'cao', shape: 'bar', seats: [[-9, 14, 'up'], [9, 14, 'up']] },
    doi:  { name: 'Bàn 2 người', kind: 'doi', shape: 'pair', seats: [[-14, 3, 'right'], [14, 3, 'left']] },
    sofa: { name: 'Sofa đôi, bàn trà', kind: 'doi', sofa: true, shape: 'sofa', seats: [[-17, 3, 'right'], [17, 3, 'left']] },
  },
  // Chỗ ngồi theo ô: khách ngồi bàn đôi / sofa (cao: phần nhỏ hơn) lúc về có khi viết review: sát kính khen view, sát cửa chê ồn
  place: { viewP: { doi: 0.3, cao: 0.1 }, noisyP: { doi: 0.18, cao: 0 } },
  // Gọi thêm: khách ngồi bàn đôi / sofa ngồi được nửa buổi thì có khi ra quầy gọi thêm một món (tự trả tiền, mình khỏi làm)
  more: { doi: 0.25, sofa: 0.45, cao: 0 },
  box: { cost: [0, 2000, 3000, 3000] },   // hộp đựng (cấp fx.box): mỗi món tốn thêm · 1 hộp giấy · 2 hộp bã mía in logo · 3 thêm ly sứ, khay gỗ cho khách ngồi

  // ----- Nâng cấp từng món (Bước 7B, như cà phê sách): mỗi cấp cần bán đủ `need` món và tiền. fx (Cantin.fx gộp):
  //   fame +% khách · patience khách thấy nhanh hơn (cộng giây vào fast / slow) · waitQ khách chịu đứng hàng thêm giây · more cộng tỉ lệ gọi thêm ·
  //   khen cộng tỉ lệ khen · pieces mở bàn rời · may / bep / tu: cấp máy pha, bếp, tủ (mở món theo menu need / more) · box cấp hộp đựng (box.cost) ·
  //   take khách mang đi thấy nhanh hơn thêm (tủ tự lấy) · away cộng phần khách lúc vắng chủ (× (1 + away)) ·
  //   self phần khách tự mang khay ra chỗ trả khay (bàn khỏi dơ; vắng chủ không người dọn thì bớt ghế bỏ trống) · monthly tiền tháng (app tích điểm).
  //   Bước 2 (món mới): Bảng hiệu sảnh, Nước tự phục vụ, Thẻ thành viên, Chỗ trả khay.
  //   Căn tin thuê nên đồ nâng cấp là của mình; thôi thuê thì bán lại nửa giá (Tài sản).
  // Hạng căn tin 1–5 (như hai quán kia): đủ số cấp đã nâng (mọi món cộng lại), số món đã bán và sao (Phố TT khó tính nên cần sao).
  //   Đã lên hạng thì giữ (sao rớt sau đó không mất hạng). Cấp có `rank` phải đủ hạng mới nâng. Sân thượng tối (roof) cần hạng 3.
  rank: [
    { name: 'Căn tin sảnh mới mở', up: 0, n: 0, star: 0 },
    { name: 'Căn tin quen của toà', up: 4, n: 300, star: 0 },
    { name: 'Điểm hẹn dân văn phòng', up: 12, n: 800, star: 3.8 },
    { name: 'Căn tin có tiếng Phố TT', up: 22, n: 1500, star: 4 },
    { name: 'Căn tin số một Phố TT', up: 33, n: 2500, star: 4.3 },
  ],
  up: [
    { id: 'ban', name: 'Bàn ghế', desc: 'Thêm bàn rời (bấm Bố trí để kéo qua ô khác). Bàn cao: ăn nhanh, quay vòng. Bàn 2 người, sofa: ngồi lâu mà hay gọi thêm.', levels: [
      { name: '2 bàn cao + 2 bàn 2 người', fx: { pieces: 0 } },
      { name: 'Thêm bàn 2 người', price: 3000000, fx: { pieces: 1 } },
      { name: 'Thêm bàn cao sát kính', price: 5000000, need: 150, fx: { pieces: 2 } },
      { name: 'Sofa đôi, bàn trà', price: 12000000, need: 400, fx: { pieces: 3, fame: 3 } },
      { name: 'Sofa thứ hai + bàn 2 người', price: 20000000, need: 900, fx: { pieces: 4, fame: 5 } },
      { name: 'Ghế đẩu bọc da, mặt bàn đá', price: 18000000, need: 1300, rank: 4, fx: { pieces: 4, fame: 7, more: 0.04 } },
      { name: 'Sofa da bò, bàn gỗ óc chó', price: 28000000, need: 2200, rank: 5, fx: { pieces: 4, fame: 9, more: 0.08 } },
    ] },
    { id: 'may', name: 'Máy pha cà phê', desc: 'Phin thì chậm, khách Việt thích. Máy espresso nhanh, đều, thêm latte, cappuccino khách nước ngoài mê.', levels: [
      { name: 'Phin nhôm, bình đun' },
      { name: 'Máy espresso một vòi (thêm latte, cappuccino 55k)', price: 18000000, need: 100, fx: { may: 1, patience: 0.5, fame: 3 } },
      { name: 'Máy hai vòi + máy xay (thêm đá xay 59k)', price: 15000000, need: 500, fx: { may: 2, patience: 1, fame: 6 } },
      { name: 'Máy ba vòi cao cấp, vẽ latte art (thêm flat white 62k)', price: 22000000, need: 1200, rank: 3, fx: { may: 3, patience: 1.5, fame: 8, khen: 0.04 } },
      { name: 'Máy rang mini, quầy pha tay (thêm cà phê đặc sản 75k)', price: 32000000, need: 2200, rank: 5, fx: { may: 4, patience: 2, fame: 11, khen: 0.08 } },
    ] },
    { id: 'tu', name: 'Tủ cơm hộp', desc: 'Tủ mát giữ cơm hộp, bánh ngọt tươi: bán được cả ngày, không chỉ một buổi.', levels: [
      { name: 'Tủ kính thường' },
      { name: 'Tủ mát (cơm hộp bán từ trưa)', price: 8000000, need: 80, fx: { tu: 1, fame: 2 } },
      { name: 'Tủ mát hai cánh có đèn (bánh ngọt cả ngày)', price: 12000000, need: 400, fx: { tu: 2, fame: 4, more: 0.05 } },
      { name: 'Tủ mở tự lấy (khách mang đi tự lấy, chỉ trả tiền)', price: 12000000, need: 900, rank: 2, fx: { tu: 3, fame: 5, more: 0.05, take: 1, away: 0.05 } },
      { name: 'Tủ bánh kính cong trên quầy', price: 20000000, need: 1600, rank: 4, fx: { tu: 4, fame: 7, more: 0.1, take: 1.5, away: 0.08 } },
    ] },
    { id: 'bep', name: 'Bếp nhỏ', desc: 'Bếp điện có máy hút mùi (ban quản lý toà cấm mùi bay ra sảnh): cơm trưa nóng, thêm mì Ý.', levels: [
      { name: 'Chưa có bếp (cơm đặt bếp ngoài)' },
      { name: 'Bếp điện + máy hút mùi (thêm mì Ý 85k)', price: 15000000, need: 250, fx: { bep: 1, patience: 0.5, fame: 4 } },
      { name: 'Bếp đôi, nồi cơm lớn', price: 10000000, need: 700, fx: { bep: 2, patience: 1, fame: 7 } },
      { name: 'Bếp ba lò, nồi luộc gà (thêm cơm gà Hải Nam 75k)', price: 16000000, need: 1200, rank: 3, fx: { bep: 3, patience: 1.5, fame: 9 } },
      { name: 'Bếp khè lửa lớn, tủ hấp inox (thêm bò lúc lắc 95k)', price: 28000000, need: 2200, rank: 5, fx: { bep: 4, patience: 2, fame: 11 } },
    ] },
    { id: 'quay', name: 'Quầy order', desc: 'Thu tiền nhanh, có số gọi thì khách đứng hàng đỡ sốt ruột.', levels: [
      { name: 'Máy tính tiền cũ' },
      { name: 'Máy POS quẹt thẻ, mã QR', price: 4000000, fx: { patience: 0.5, fame: 1 } },
      { name: 'Màn hình gọi số', price: 8000000, need: 300, fx: { patience: 1, waitQ: 3, fame: 2 } },
      { name: 'Hai máy tự gọi món trước quầy', price: 12000000, need: 900, rank: 3, fx: { patience: 1.5, waitQ: 6, fame: 3, away: 0.05 } },
      { name: 'Quầy nhận món riêng, thẻ rung báo món', price: 18000000, need: 1600, rank: 4, fx: { patience: 2, waitQ: 8, fame: 4, away: 0.08 } },
    ] },
    { id: 'hop', name: 'Hộp đựng', desc: 'Hộp nhựa rẻ. Hộp giấy, ly giấy đắt hơn mà dân văn phòng, khách nước ngoài hay khen.', levels: [
      { name: 'Hộp nhựa, ly nhựa' },
      { name: 'Hộp giấy, ly giấy (mỗi món tốn thêm 2k)', price: 2000000, fx: { box: 1, khen: 0.1 } },
      { name: 'Hộp bã mía in logo (mỗi món tốn thêm 3k)', price: 4000000, need: 600, rank: 2, fx: { box: 2, khen: 0.15, fame: 3 } },
      { name: 'Ly sứ, khay gỗ cho khách ngồi', price: 8000000, need: 1400, rank: 4, fx: { box: 3, khen: 0.2, fame: 5, more: 0.04 } },
    ] },
    { id: 'trangtri', name: 'Trang trí', desc: 'Căn tin sáng sủa, xanh mát thì dân văn phòng ghé nhiều.', levels: [
      { name: 'Vài chậu cây' },
      { name: 'Đèn thả, cây để bàn', price: 3000000, fx: { fame: 3 } },
      { name: 'Ốp gỗ, logo phát sáng', price: 8000000, need: 300, fx: { fame: 6 } },
      { name: 'Tường cây xanh, nhạc nhẹ', price: 14000000, need: 700, fx: { fame: 9 } },
      { name: 'Rèm kính, ổ cắm dọc bậu cửa sổ', price: 14000000, need: 1200, rank: 3, fx: { fame: 11, more: 0.04 } },
      { name: 'Đèn mây tre, chậu dây treo trần', price: 20000000, need: 1800, rank: 4, fx: { fame: 13 } },
      { name: 'Vườn kính, chữ neon "good food good mood"', price: 28000000, need: 2600, rank: 5, fx: { fame: 15, khen: 0.04 } },
    ] },
    { id: 'bang', name: 'Bảng hiệu sảnh', desc: 'Người trong toà đi ngang sảnh, chờ thang máy: thấy bảng thì nhớ ghé căn tin.', levels: [
      { name: 'Chưa có bảng ngoài sảnh' },
      { name: 'Bảng đứng chữ A cạnh thang máy', price: 2000000, fx: { fame: 4 } },
      { name: 'Màn hình thực đơn theo buổi ở sảnh', price: 8000000, need: 400, fx: { fame: 8 } },
      { name: 'Logo đèn trên vách kính', price: 14000000, need: 1000, rank: 3, fx: { fame: 12 } },
      { name: 'Chữ nổi đồng, đèn rọi, màn hình đôi', price: 24000000, need: 2000, rank: 5, fx: { fame: 15, khen: 0.02 } },
    ] },
    { id: 'nuoc', name: 'Nước tự phục vụ', desc: 'Khách đứng chờ có ly nước miễn phí thì đỡ sốt ruột, chịu chờ lâu hơn.', levels: [
      { name: 'Chưa có' },
      { name: 'Bình nước lọc, ly giấy', price: 1000000, fx: { patience: 0.5, waitQ: 1 } },
      { name: 'Máy nóng lạnh, trà gói miễn phí', price: 4000000, need: 300, fx: { patience: 1, waitQ: 2, khen: 0.03 } },
      { name: 'Quầy trà đá, nước detox chanh sả', price: 9000000, need: 1200, rank: 3, fx: { patience: 1.5, waitQ: 3, khen: 0.05, more: 0.03, fame: 2 } },
    ] },
    { id: 'the', name: 'Thẻ thành viên', desc: 'Dân văn phòng ăn mỗi ngày: có thẻ tích điểm thì quen quán, ít bị quán chuỗi giành.', levels: [
      { name: 'Chưa có' },
      { name: 'Thẻ giấy đóng mộc, 10 ly tặng 1', price: 500000, fx: { fame: 3 } },
      { name: 'Tích điểm bằng mã QR, 200k/tháng', price: 4000000, need: 800, rank: 2, monthly: 200000, fx: { fame: 6, away: 0.03 } },
      { name: 'Gói ăn trưa theo tháng cho văn phòng, 300k/tháng', price: 10000000, need: 1800, rank: 4, monthly: 300000, fx: { fame: 9, away: 0.06, more: 0.03 } },
    ] },
    { id: 'tra', name: 'Chỗ trả khay', desc: 'Khách ăn xong tự mang khay, ly ra chỗ trả: bàn khỏi dơ, đỡ bấm dọn, đỡ việc người dọn.', levels: [
      { name: 'Chưa có (ăn xong để lại trên bàn)' },
      { name: 'Kệ inox trả khay', price: 3000000, fx: { self: 0.3 } },
      { name: 'Xe đẩy thu khay, thùng rác phân loại', price: 8000000, need: 600, fx: { self: 0.5, fame: 2 } },
      { name: 'Quầy trả khay có bồn rửa, khăn lau bàn', price: 15000000, need: 1600, rank: 4, fx: { self: 0.7, fame: 4 } },
    ] },
  ],

  // ----- Người làm (Bước 7C, js/systems/cantin-staff.js; tìm người bằng Tìm người làm: data/hire.js roles 'v-…') -----
  //   Lương cao hơn hai quán kia ~1,3 lần (dân văn phòng khó tính, làm phải chuẩn); kênh tìm ra người giỏi dễ hơn (hireShift: dời điểm Tập sự sang Giỏi / Cao thủ).
  //   Thứ Bảy, Chủ nhật toà vắng: người làm nghỉ theo toà, không tính công (mình vẫn vô bán được). Lương trả cuối tháng theo ngày làm (sổ 'quan', dãy Phố TT).
  //   Thu ngân đứng máy tính tiền: thu tiền khách tới trước trong 3 chỗ đầu hàng (gap giây một lượt).
  //   Barista đứng máy pha: làm món cho người đầu hàng đã trả tiền (gap giây một phần). Đơn có đồ ăn (hộp, đĩa) mà có Bếp thì Bếp làm cùng: nhanh hơn.
  //   Bếp mở khi có Bếp (nâng cấp bếp cấp 1). Đi vắng mà không có Bếp thì không bán mì Ý.
  //   Dọn + đóng gói: đi dọn bàn dơ (clean giây một bàn); Bước 7D đóng gói đơn app.
  //   Tác dụng × bậc tay nghề × tính cách (data/staff.js moods) × Tay chân lanh lẹ (fast) × mệt (tired, như quán cơm; cuối tuần là ngày nghỉ).
  staff: {
    roles: [
      { id: 'v-thu', name: 'Thu ngân', wage: 2900000, gap: 0.4, spot: [92, 47], fx: ['Đứng máy tính tiền, nhận order và thu tiền khách xếp hàng', 'Khách trả tiền rồi thì đứng chờ món, không bỏ về'] },
      { id: 'v-bar', name: 'Barista', wage: 3600000, gap: 0.5, spot: [30, 47], fx: ['Đứng máy pha, làm món cho khách đã trả tiền', 'Tay nghề cao thì khách nhận món nhanh, hay khen'] },
      { id: 'v-bep', name: 'Bếp', wage: 3600000, gap: 0.5, spot: [71, 47], needBep: 1, fx: ['Đứng bếp làm cơm, mì cùng barista: đơn có đồ ăn ra nhanh hơn', 'Mình đi vắng vẫn bán được mì Ý'] },
      { id: 'v-don', name: 'Dọn + đóng gói', wage: 2300000, clean: 0.9, spot: [160, 72], fx: ['Đi dọn hộp, ly dơ trên bàn cho khách mới ngồi'] },
      // Sân thượng tối (Bước C, roof: true): làm buổi tối, nghỉ một ngày trong tuần (roofOff), mở khi sân thượng sửa xong. spot theo cảnh sân thượng.
      { id: 'v-rbar', name: 'Pha chế sân thượng', wage: 4000000, gap: 0.6, spot: [62, 58], roof: true, fx: ['Đứng quầy bar sân thượng: thu tiền, pha nước cho khách xếp hàng', 'Mình đi vắng (hay đứng căn tin dưới) thì bán giùm buổi tối'] },
      { id: 'v-rphuc', name: 'Phục vụ sân thượng', wage: 2600000, clean: 0.9, spot: [118, 66], roof: true, fx: ['Đi dọn ly, dĩa trên bàn, gờ lan can cho khách mới ngồi', 'Mình đi vắng mà không có người dọn thì bàn dơ bỏ trống, khách ít lên'] },
      { id: 'v-rnuong', name: 'Đứng bếp nướng', wage: 3200000, spot: [62, 99], needNuong: 1, roof: true, fx: ['Đứng bếp nướng: khói thơm, nhóm gọi xiên, lẩu nhiều hơn', 'Mình đi vắng vẫn bán được xiên nướng, lẩu'] },
    ],
    roofOff: 1,                        // người làm sân thượng nghỉ thứ Hai (ngày % 7)
    fast: 1.25,
    apron: '#2f4a6a',                  // tạp dề xanh đậm của căn tin
    // Kênh tìm người cho căn tin: dời bấy nhiêu điểm Tập sự sang Giỏi (60%) và Cao thủ (40%)
    hireShift: 15,
    tired: { day: 8, busy: 40, busyMul: 0.5, rest: 70, mood: { cham: 0.85, thuong: 1, bieng: 1.3 }, slow: 50, slowMax: 0.35, sick: 75, sickP: 0.2, quit: 90, quitP: 0.35, week: 7 },
  },
  // ----- Vắng chủ (Bước 7C): Thu ngân + Barista đi làm thì bán giùm (không vẽ cảnh, tính theo lượt) -----
  //   mul: khách so với lúc mình đứng · bar / thu: phần khách ăn theo tay nghề barista / thu ngân (× (1 − bar + bar × hiệu quả)).
  //   Chỗ ngồi tính theo giờ game như cà phê sách; bàn dơ không ai dọn thì bớt ghế dùng được (seat.don / seat.none).
  //   Review khi vắng chủ theo tay nghề người làm món (barista, đơn có đồ ăn thì trung bình barista + bếp): từ good trở lên có khi khen (khen),
  //   dưới bad hay chê (che); hết chỗ mà bàn dơ có khi chê bàn dơ (do). more: khách ngồi bàn 2 người / sofa gọi thêm được (× phần này).
  //   noDon: không có người dọn thì khách thấy bàn dơ ngại vào (× khách). noBep: không có Bếp thì buổi trưa khách ăn trưa chỉ còn phần này (cơm trong tủ, không nấu mới).
  //   Chưa có app giao hàng (7D) thì để người làm bán cả tháng thường lỗ nhẹ sau tiền thuê (vẫn đỡ hơn đóng cửa mà vẫn trả thuê).
  away: { mul: 0.9, bar: 0.35, thu: 0.15, noDon: 0.9, noBep: 0.8, seat: { don: 1, none: 0.6 }, rv: { good: 1.15, bad: 0.85, khen: 0.2, che: 0.45, do: 0.3 }, more: 0.8 },

  // ----- Tình huống căn tin (Bước 7E1, data/situations.js qv-…, js/systems/cantin.js sitOwn). Chỉ rơi vào ngày thường (cuối tuần toà vắng). -----
  //   Hiệu ứng tạm (Cantin.mod): rate × khách, shut đóng cửa hôm nay, menu chỉ bán mấy món này (mất điện), names = tên hiện ở bảng quán.
  sits: {
    names: { tiecBan: 'Cả quán lo tiệc tầng 7', tiecQuen: 'Công ty tầng 7 ghé thường', rv1: 'Bài 1 sao lan trong nhóm toà', giaiThich: 'Cãi khách trên mạng',
      muiPhat: 'Ban quản lý dán thông báo mùi', latte: 'Ảnh latte nổi trên mạng', latteNhe: 'Có người hỏi quán có latte', matDien: 'Toà cúp điện bảo trì', matDienNghi: 'Toà cúp điện, căn tin nghỉ' },
    // qv-tiec-hop: 30 phần trà + bánh. Đủ tay (mình đứng quán tính 1, mỗi người làm đi làm 1, thuê người tạm +temp) thì êm, khen;
    //   thiếu tay thì có khi trễ (failP theo số tay): công ty trả failPay, chê. Cả quán chạy: khách thường chiều nay × busy.
    tiec: { n: 30, price: 55000, cost: 18000, temp: 600000, tempHands: 2, hands: 3, failP: [1, 0.85, 0.55], failPay: 0.7, busy: 0.7, quen: 1.1, quenDays: 7 },
    // qv-hop-dong: giao n suất cơm trưa mỗi ngày thường lúc at giờ (giá ép price, vốn như cơm văn phòng), months tháng, công ty trả cuối tháng.
    //   Bếp phải có người (mình đứng quán / Barista / Bếp); thiếu missMax ngày trong tháng thì công ty huỷ, chê. Trưa khách thường thấy chậm hơn slow giây.
    deal: { firm: 'Công ty Bảo hiểm Toàn Tâm', floor: 12, n: 20, price: 40000, at: 11, months: 3, missMax: 3, slow: 1 },
    // qv-review-1sao: phiếu xin lỗi voucher, khách sửa thành fix sao · giải thích: explainOk khách hiểu (3 sao), không thì cãi nhau · kệ: 1 sao, khách × ke vài ngày
    rv1: { voucher: 150000, fix: 4, explainOk: 0.5, explainS: 3, ke: 0.92, keDays: 5, fight: 0.95, fightDays: 5, needRv: 10 },
    // qv-mui: máy hút mùi hood (từ giờ hết bị nhắc) · bỏ món chiên (bánh mì ốp la nghỉ tới khi có máy hút mùi hoặc Bếp) · cãi: phạt fine, khách × fineRate
    mui: { hood: 15000000, fine: 3000000, fineRate: 0.9, fineDays: 5 },
    // qv-latte: mời ly sau (gift): nổi trên mạng phần base + perLv × (cấp máy pha + trang trí), tối đa max; kệ: phần ke. Nổi: tháng sau khách × rate days ngày.
    latte: { gift: 100000, base: 0.35, perLv: 0.06, max: 0.8, ke: 0.12, rate: 1.3, days: 20, soft: 1.1, softDays: 7 },
    // qv-mat-dien-toa: bán phin, bánh mì nguội (khách × rate, chỉ menu) · nghỉ (người làm không tính công hôm nay)
    matDien: { rate: 0.55, menu: ['phin', 'bacXiu', 'banhMi', 'banhNgot'] },
    // qv-barista: Mây Coffee rủ barista Giỏi / Cao thủ. Tăng lương raise · hứa cho đi học course (Giỏi: ở lại stayHoc, tháng sau lên bậc; Cao thủ: ở lại stayTop) · để đi
    barista: { minTier: 2, offer: 1.4, raise: 0.25, course: 3000000, stayHoc: 0.85, stayTop: 0.6 },
    // qv-chuoi-mua: Mây Coffee hỏi mua lại căn tin: giá = base + nâng cấp đã làm × upShare + (sao − 3,5) × perStar (cọc ban quản lý trả lại riêng)
    mua: { base: 40000000, upShare: 0.6, perStar: 20000000, minStar: 3.8, minUp: 4 },
  },

  // ----- Gắn với người thuê dãy Phố TT (Bước 7E3, KICH-BAN-QUAN.md C8) -----
  //   breakfast: người thuê kiểu types sáng xuống căn tin ăn (tháng này căn tin bán đủ minN món): thiếu máy lạnh / nước nóng / wifi chỉ buồn × soft;
  //     sao từ goodStar thì vui thêm happy. visit: phần khách sáng một mình là người thuê (mặt quen trên cảnh).
  //   view: sao căn tin từ star thì người xem phòng dãy Phố TT × mul.
  //   leo: anh Leo (người đặc biệt dãy Phố TT) — menu tiếng Anh (qv-leo-menu, ở dãy từ afterM tháng, căn tin thuê từ ownM tháng):
  //     nhờ anh viết (cà phê miễn phí coffee, khách nước ngoài × (1 + phần khách nước ngoài × menu.leo)) · tự dịch (menu.tu, một bài cười) · kệ (Leo buồn);
  //     chấm điểm (qv-leo-cham, mỗi every tháng): điểm từng thứ /10, đăng blog = một bài review nặng w bài; xin khoan đăng thì Leo buồn noPost, tháng sau chấm lại.
  tenant: {
    breakfast: { types: ['van-phong', 'nuoc-ngoai', 'cap-doi', 'gia-dinh'], minN: 40, soft: 0.5, goodStar: 4, happy: 1, visit: 0.25 },
    view: { star: 4.5, mul: 1.25 },
    leo: { afterM: 1, ownM: 1, day: 4, coffee: 300000, menu: { leo: 0.5, tu: 0.25 }, every: 3, w: 3, happyMenu: 5, keMenu: -3, thanks: 2, noPost: -3 },
  },

  // ----- Quán chuỗi Mây Coffee (Bước 7E2): lô cà phê mới cạnh toà (caPheMoi) về tay chuỗi sau khi mình thuê căn tin `after` tháng.
  //   Giá rẻ hơn 10% nên giành khách buổi sáng, chiều (mul theo buổi; trưa họ không có cơm). Sao căn tin từ starBeat thì khách ít bị giành hơn (beat: còn phần này).
  //   Mỗi quý (tháng lịch promoMonths) promoDays ngày đầu tháng chạy mua 1 tặng 1: khách sáng, chiều × promo.
  chain: { name: 'Mây Coffee', after: 1, mul: { sang: 0.86, chieu: 0.88, toi: 0.95 }, starBeat: 4.2, beat: 0.5, promoMonths: [1, 4, 7, 10], promoDays: 7, promo: { sang: 0.7, chieu: 0.75, toi: 0.9 } },

  lines: {
    lau: ['Lâu quá, trễ họp mất.', 'Thôi, xuống tiệm tiện lợi mua đỡ.', 'Hàng dài quá, thôi.'],
    kin: ['Hết bàn rồi hả…', 'Không có chỗ ngồi, thôi.'],
    mang: ['Không có bàn thì em lấy mang lên văn phòng.', 'Cho em mang đi nha.'],
    gap: ['Nhanh giùm em, sắp họp rồi!', 'Chị ơi em đang gấp…', 'Sếp gọi rồi, lẹ giùm em.'],
    gapTay: ['Excuse me, I\'m in a hurry…', 'Is it going to take long?'],
    khen: ['Nhanh gọn, cà phê ngon. 5 sao!', 'Order cái có liền, quá đỉnh.', 'Cơm trưa nóng, sạch sẽ. Sẽ quay lại.', 'Căn tin dưới sảnh mà chất lượng ghê.'],
    khenTay: ['Great coffee, fast service!', 'Love this place. 5 stars.', 'Quick and tasty, thank you!'],
    che: ['Chờ lâu quá, trễ họp luôn.', 'Order mà đứng đợi muốn xỉu.', 'Đồ ăn được mà chậm quá.'],
    cheTay: ['Way too slow…', 'Waited forever for a coffee.'],
    bo: ['Xếp hàng mãi không tới lượt. 1 sao.', 'Không ai bán, bỏ về. Tệ.'],
    do: ['Bàn dơ không ai dọn, chán.', 'Toàn ly dơ trên bàn, không có chỗ ngồi.'],
    view: ['Ngồi sát kính ngắm sảnh, chill ghê. 5 sao.', 'View sảnh đẹp, ngồi làm việc thích.', 'Chỗ ngồi sát kính sáng sủa, thích.'],
    viewTay: ['Lovely seat by the window!', 'Nice view of the lobby, cozy.'],
    on: ['Ngồi sát cửa, người ra vào ồn quá.', 'Gió lùa với ồn, ngồi không yên.'],
    onTay: ['Too noisy by the door.'],
    them: ['Cho em thêm ly nữa.', 'Gọi thêm món nha.', 'Thêm cái bánh nữa.'],
    vui: ['Ngon nha.', 'Ăn xong lên làm tiếp.', 'Mai ghé tiếp.'],
    nguoiThue: ['Chủ trọ ơi, cho em như mọi khi!', 'Sáng nào cũng xuống đây, tiện ghê.', 'Chủ trọ bán luôn căn tin hả, đỉnh!', 'Ăn sáng xong lên làm, khỏi chạy xa.'],
    nguoiThueTay: ['Morning, landlord! The usual, please.', 'Best breakfast in the building!'],
    dong: ['Căn tin đóng cửa rồi.', 'Về thôi.'],
  },

  // ----- Sân thượng tối (roof): sân thượng Toà nhà Sao Mai, thuê theo tháng, bán buổi tối (js/systems/cantin-roof.js, cảnh js/gfx/cantin-roof-scene.js) -----
  //   Căn tin lên hạng rank thì chị Trâm giới thiệu ban quản lý (qv-san-thuong, mỗi tháng một lần khi mình ở Phố TT). Thuê: cọc deposit (trả lại khi thôi thuê)
  //   + sửa build trong days ngày; tiền thuê monthly trừ cuối tháng. Mở open (tối), cuối tuần đông hơn (weekend, ngược căn tin). Lên bằng thang máy trong căn tin.
  //   Bước A: mình đứng quầy bar trên sân thượng thì mới bán (người làm: bước sau). Khách lên bằng thang máy, xếp hàng trước quầy bar, mình bấm: thu tiền + pha luôn,
  //   khách tìm chỗ (gờ lan can ngắm phố 'view', ghế lười 'doi' hay bàn 'ban'), ngồi xong để ly lại trên bàn (bấm để dọn). Hết chỗ thì đi xuống. Chờ quá waitQueue giây thì bỏ về.
  //   Bước B: nâng cấp từng món (up), bàn rời kéo giữa 6 ô (Bố trí), gọi thêm vòng, mưa mùa mưa, bóng đá, ca sĩ cuối tuần.
  //   Kiểu khách: n người, sit giây thật, want chỗ theo thứ tự, share tỉ lệ. Món: mỗi người một ly; nhóm có snackP phần gọi thêm một dĩa ăn vặt chung.
  roof: {
    name: 'Sân thượng Sao Mai', short: 'Sân thượng',
    rank: 3, deposit: 20000000, monthly: 5000000, build: 30000000, days: 7, maxAsk: 3,
    open: [17, 23],
    weekendDays: [6, 0], weekend: 1.5,
    flow: [[17, 18, 0.7], [18, 20, 1.5], [20, 22, 1.2], [22, 23, 0.5]],
    queueMax: 5, waitQueue: 10,
    // ----- Vắng chủ (Bước C): Pha chế sân thượng đi làm thì bán giùm (không vẽ cảnh, tính theo lượt như căn tin) -----
    //   mul: khách so với lúc mình đứng · bar: phần khách theo tay nghề pha chế · noPhuc: không có phục vụ thì khách × (bàn dơ, ngại lên)
    //   seat: phần ghế dùng được (có / không phục vụ) · sit: khách ngồi lâu hơn chừng này (người làm phục vụ chậm hơn mình, ghế xoay vòng chậm) · more: gọi thêm × phần này · nuongSnack: đứng bếp nướng thì món chung + (× hiệu quả)
    //   Không có người đứng bếp nướng: lúc vắng chủ không bán xiên, lẩu (món need nuong).
    away: { mul: 0.6, bar: 0.4, noPhuc: 0.85, seat: { phuc: 1, none: 0.6 }, sit: 1.35, more: 0.8, nuongSnack: 0.08 },
    kinds: {
      doi:  { name: 'Cặp đôi hẹn hò', n: [2, 2], sit: [5, 8], want: ['view', 'doi', 'ban'], share: 0.4, snackP: 0.3, looks: ['cap-doi'] },
      nhom: { name: 'Nhóm tan ca', n: [3, 4], sit: [5, 8], want: ['ban'], share: 0.35, snackP: 0.6, looks: ['van-phong', 'van-phong', 'cap-doi'] },
      mot:  { name: 'Một mình ngắm phố', n: [1, 1], sit: [4, 6], want: ['view', 'doi', 'ban'], share: 0.25, snackP: 0, looks: ['van-phong', 'nghe-si', 'nuoc-ngoai'] },
    },
    // Món: like theo kiểu khách (mỗi người một ly). need { quay | nuong: cấp } mở theo nâng cấp. shared: món chung cả nhóm (đồ ăn vặt, tháp bia, lẩu),
    //   nhóm / cặp đôi gọi với tỉ lệ snackP + fx.snack, chọn theo share[kiểu khách]. look: ly | dia | thap | lau (hình trên bàn).
    menu: {
      cfSua:    { name: 'Cà phê sữa đá', price: 39000, cost: 10000, like: { doi: 0.1, nhom: 0.2, mot: 0.4 }, look: 'ly', color: '#c8a07a' },
      traTrai:  { name: 'Trà trái cây', price: 55000, cost: 14000, like: { doi: 0.3, nhom: 0.2, mot: 0.25 }, look: 'ly', color: '#f2a65a' },
      mocktail: { name: 'Mocktail chanh dây', price: 69000, cost: 16000, like: { doi: 0.45, nhom: 0.15, mot: 0.15 }, look: 'ly', color: '#f2d36b' },
      bia:      { name: 'Bia thủ công', price: 79000, cost: 32000, like: { doi: 0.15, nhom: 0.45, mot: 0.2 }, look: 'bia', color: '#e8b04a' },
      sinhTo:   { name: 'Sinh tố bơ', price: 59000, cost: 18000, like: { doi: 0.25, nhom: 0.1, mot: 0.25 }, look: 'ly', color: '#a8c860', need: { quay: 1 } },
      cocktail: { name: 'Cocktail', price: 119000, cost: 30000, like: { doi: 0.4, nhom: 0.2, mot: 0.25 }, look: 'coc', color: '#e8708a', need: { quay: 3 } },
      khoai:    { name: 'Khoai tây chiên', price: 49000, cost: 15000, shared: true, share: { doi: 1, nhom: 1 }, look: 'dia', color: '#f2c84a' },
      xien:     { name: 'Xiên nướng', price: 59000, cost: 20000, shared: true, share: { doi: 0.8, nhom: 1.2 }, look: 'xien', color: '#b8582a', need: { nuong: 1 } },
      thapBia:  { name: 'Tháp bia tươi', price: 249000, cost: 90000, shared: true, share: { nhom: 1.2 }, look: 'thap', color: '#f2b84a', need: { quay: 2 } },
      lau:      { name: 'Lẩu thái mini', price: 199000, cost: 70000, shared: true, share: { nhom: 1.1, doi: 0.3 }, look: 'lau', color: '#e86a3a', need: { nuong: 2 } },
    },
    // ----- Chỗ ngồi (Bước B): gờ lan can cố định theo cấp Chỗ ngồi (rails, from), bàn rời kéo giữa 6 ô (slots, Bố trí như căn tin; ô có bàn thì hai bàn đổi chỗ).
    //   Ô 'gan' gần sân khấu, màn chiếu (góc phải): nhóm có loa / máy chiếu thì vui, gọi thêm nhiều · cặp đôi ngồi đó thấy ồn, gọi thêm ít.
    //   Ô 'goc' góc yên dưới trái: cặp đôi hay gọi thêm. placeMore: cộng vào tỉ lệ gọi thêm.
    rails: [
      { id: 'L1', x: 130, y: 52 }, { id: 'L2', x: 164, y: 52 }, { id: 'L3', x: 198, y: 52, from: 2 }, { id: 'L4', x: 96, y: 52, from: 5 },
    ],
    slots: [
      { id: 'A', x: 136, y: 122 }, { id: 'B', x: 194, y: 122 }, { id: 'C', x: 250, y: 122, gan: true },
      { id: 'D', x: 136, y: 166, goc: true }, { id: 'E', x: 194, y: 166 }, { id: 'F', x: 250, y: 166, gan: true },
    ],
    pieces: [
      { id: 'T1', type: 'ban', slot: 'A' }, { id: 'T2', type: 'ban', slot: 'B' }, { id: 'T3', type: 'ban', slot: 'E' },
      { id: 'G1', type: 'luoi', slot: 'D', from: 1 }, { id: 'T4', type: 'ban', slot: 'C', from: 3 }, { id: 'S1', type: 'sofa', slot: 'F', from: 4 },
    ],
    placeMore: { gan: { nhom: 0.14, doi: -0.08, mot: -0.04 }, goc: { doi: 0.14, mot: 0.06, nhom: 0 } },
    // Kiểu chỗ: kind (view: gờ ngắm phố · doi: ghế lười cho cặp đôi, khách một mình · ban: bàn đông người), sit × thời gian ngồi, more cộng gọi thêm
    types: {
      ledge: { name: 'Gờ dựa lan can', kind: 'view', seats: [[-8, 10, 'up'], [8, 10, 'up']] },
      ban:   { name: 'Bàn gỗ 4 ghế', kind: 'ban', seats: [[0, -9, 'down'], [-14, 1, 'right'], [14, 1, 'left'], [0, 10, 'up']] },
      luoi:  { name: 'Cặp ghế lười, bàn tròn thấp', kind: 'doi', sit: 1.15, seats: [[-11, 2, 'right'], [11, 2, 'left']] },
      sofa:  { name: 'Sofa mây chữ U, bàn trà', kind: 'ban', sit: 1.25, more: 0.08, seats: [[-7, -9, 'down'], [7, -9, 'down'], [-19, 2, 'right'], [19, 2, 'left']] },
    },
    // Gọi thêm: ngồi được nửa buổi thì nhóm có khi gọi thêm mỗi người một ly (tự ra quầy trả, mình khỏi bấm): base + fx.more + chỗ ngồi
    more: { base: 0.08 },
    // Mưa buổi tối mùa mưa (tháng lịch months): mỗi tối p có mưa, từ giờ ngẫu nhiên kéo dài len giờ. Mưa thì khách lên × (keep + (1 − keep) × che mưa),
    //   lúc mưa bắt đầu người đang ngồi chỗ không che có khi bỏ về (1 − che mưa). Che mưa: fx.rain của Mái che.
    rain: { months: [5, 6, 7, 8, 9, 10], p: 0.35, from: [17, 21.5], len: [1, 2.5], keep: 0.15 },
    // Bóng đá (cần Máy chiếu): tối thứ trong tuần days có trận from–to, khách × (1 + fx.match), nhóm đông gấp đôi
    match: { days: [3, 6], from: 19, to: 22, nhom: 2 },
    // Ca sĩ (Loa nhạc cấp sân khấu): tối cuối tuần from–to, khách × (1 + fx.live)
    live: { from: 19.5, to: 22.5 },
    // ----- Nâng cấp từng món (Bước B): need = số món đã bán trên sân thượng, rank = hạng căn tin, monthly = tiền tháng (trừ cuối tháng cùng tiền thuê).
    //   fx (CantinRoof.fx, cộng: fame, waitQ, more, snack, rain lấy lớn nhất…): fame +% khách · waitQ khách chịu đứng hàng thêm giây · more cộng tỉ lệ gọi thêm ·
    //   snack cộng tỉ lệ gọi món chung · rain che mưa 0–1 · pieces mở chỗ ngồi · quay / nuong mở món · late mở tới 24h · match khách tối có trận · live khách tối có ca sĩ
    up: [
      { id: 'ban', name: 'Chỗ ngồi', desc: 'Thêm chỗ: gờ lan can ngắm phố, ghế lười cho cặp đôi, sofa cho nhóm (bấm Bố trí để kéo bàn).', levels: [
        { name: '2 gờ lan can, 3 bàn gỗ', fx: { pieces: 0 } },
        { name: 'Cặp ghế lười, bàn tròn thấp', price: 4000000, need: 60, fx: { pieces: 1 } },
        { name: 'Thêm gờ lan can thứ ba', price: 6000000, need: 200, fx: { pieces: 2 } },
        { name: 'Thêm bàn gỗ 4 ghế', price: 9000000, need: 450, fx: { pieces: 3 } },
        { name: 'Sofa mây chữ U, bàn trà', price: 16000000, need: 900, rank: 4, fx: { pieces: 4, fame: 3 } },
        { name: 'Thêm gờ lan can sát quầy', price: 12000000, need: 1400, fx: { pieces: 5, fame: 3 } },
        { name: 'Bàn ghế gỗ teak, nệm vải', price: 26000000, need: 2200, rank: 5, fx: { pieces: 5, fame: 7, more: 0.05 } },
      ] },
      { id: 'san', name: 'Sàn', desc: 'Sàn xi măng nhìn như công trường. Cỏ, gỗ thì khách thấy như quán xịn, ngồi lâu gọi thêm.', levels: [
        { name: 'Xi măng sơn' },
        { name: 'Thảm cỏ nhân tạo giữa sân', price: 5000000, fx: { fame: 3 } },
        { name: 'Sàn gỗ nhựa ngoài trời', price: 14000000, need: 300, fx: { fame: 6, more: 0.03 } },
        { name: 'Sàn gỗ, đèn âm sàn', price: 22000000, need: 1000, rank: 4, fx: { fame: 9, more: 0.05 } },
      ] },
      { id: 'den', name: 'Đèn', desc: 'Sân thượng sống nhờ đèn: dây đèn, đèn lồng, nến trên bàn, chữ neon là ảnh check-in.', levels: [
        { name: 'Dây bóng tròn dọc lan can' },
        { name: 'Dây đèn vắt chéo qua sân', price: 3000000, fx: { fame: 3 } },
        { name: 'Đèn lồng giấy, nến hũ trên bàn', price: 7000000, need: 250, fx: { fame: 5, more: 0.03 } },
        { name: 'Chữ neon SAO MAI trên quầy', price: 15000000, need: 800, rank: 4, fx: { fame: 9, more: 0.03 } },
      ] },
      { id: 'cay', name: 'Cây xanh', desc: 'Cây che bớt bồn nước, máy lạnh; khách chịu đứng chờ lâu hơn chút.', levels: [
        { name: 'Ba chậu cây trên bờ tường' },
        { name: 'Chậu cau, chuối cảnh ba góc', price: 3000000, fx: { fame: 2, waitQ: 1 } },
        { name: 'Giàn hoa giấy tường phải', price: 9000000, need: 300, fx: { fame: 5, waitQ: 1 } },
        { name: 'Tường cây phủ tum thang, chậu treo', price: 16000000, need: 900, rank: 4, fx: { fame: 8, waitQ: 2 } },
      ] },
      { id: 'quay', name: 'Quầy bar', desc: 'Quầy xịn thì pha nhanh, có món đắt: sinh tố, tháp bia cho nhóm, cocktail.', levels: [
        { name: 'Quầy gỗ pallet' },
        { name: 'Máy xay, thùng trái cây (thêm sinh tố bơ 59k)', price: 6000000, fx: { quay: 1, waitQ: 1 } },
        { name: 'Vòi bia tươi, đèn dưới quầy (thêm tháp bia 249k)', price: 14000000, need: 400, fx: { quay: 2, waitQ: 2, fame: 3 } },
        { name: 'Quầy đá, kệ rượu sáng đèn (thêm cocktail 119k, mở tới 24h)', price: 28000000, need: 1200, rank: 4, fx: { quay: 3, waitQ: 3, fame: 6, late: 1 } },
      ] },
      { id: 'loa', name: 'Loa nhạc', desc: 'Có nhạc thì nhóm vui, gọi thêm. Sân khấu: tối cuối tuần có ca sĩ hát, khách lên đông.', levels: [
        { name: 'Chưa có' },
        { name: 'Loa bluetooth trên quầy', price: 2000000, fx: { fame: 2 } },
        { name: 'Hai loa cột, đèn màu', price: 9000000, need: 300, fx: { fame: 5, more: 0.04 } },
        { name: 'Sân khấu nhỏ, ca sĩ hát tối cuối tuần (3tr/tháng)', price: 18000000, need: 900, rank: 4, monthly: 3000000, fx: { fame: 6, more: 0.06, live: 0.5 } },
      ] },
      { id: 'mai', name: 'Mái che', desc: 'Mùa mưa (tháng 5–10) có tối mưa: không che thì khách bỏ về, không ai lên.', levels: [
        { name: 'Chưa có (mưa là khách về)', fx: { rain: 0 } },
        { name: 'Dù che từng bàn (mưa thì bung)', price: 6000000, fx: { rain: 0.35 } },
        { name: 'Mái bạt kéo nửa sân', price: 15000000, need: 400, fx: { rain: 0.65, fame: 2 } },
        { name: 'Mái kính khung thép', price: 32000000, need: 1200, rank: 5, fx: { rain: 0.95, fame: 5 } },
      ] },
      { id: 'nuong', name: 'Bếp nướng', desc: 'Nhóm tan ca lên sân thượng là muốn nhậu nhẹ: có đồ nướng, lẩu thì gọi nhiều.', levels: [
        { name: 'Chưa có' },
        { name: 'Bếp nướng than nhỏ (thêm xiên nướng 59k)', price: 8000000, need: 150, fx: { nuong: 1, snack: 0.1 } },
        { name: 'Bếp nướng không khói, lẩu mini (thêm lẩu thái 199k)', price: 18000000, need: 700, rank: 4, fx: { nuong: 2, snack: 0.15, fame: 3 } },
      ] },
      { id: 'chieu', name: 'Máy chiếu', desc: 'Tối thứ Tư, thứ Bảy có trận bóng: chiếu lên màn là nhóm kéo lên đông.', levels: [
        { name: 'Chưa có' },
        { name: 'Máy chiếu, màn vải (gói truyền hình 300k/tháng)', price: 10000000, need: 200, monthly: 300000, fx: { match: 0.5 } },
        { name: 'Màn LED lớn sau sân khấu', price: 28000000, need: 1000, rank: 5, monthly: 300000, fx: { match: 0.9, fame: 3 } },
      ] },
    ],
    lanes: [78, 100, 146, 182],
    lines: {
      kin: ['Hết chỗ rồi, xuống thôi.', 'Đông quá, bữa khác lên.'],
      lau: ['Chờ lâu quá, xuống thôi.', 'Bar gì mà chậm vậy trời.'],
      dong: ['Sân thượng đóng cửa rồi.', 'Khuya rồi, về thôi.'],
      ngoi: ['Gió mát ghê!', 'Nhìn kìa, tàu metro chạy ngang!', 'Đèn thành phố đẹp quá.', 'Lên đây xả stress là chuẩn.', 'Ngồi đây chill thiệt.'],
      vui: ['Lần sau lên nữa nha.', 'Sân thượng xịn ghê.', 'Ngon, rẻ, view đẹp.'],
      them: ['Thêm vòng nữa!', 'Em ơi cho thêm ly.', 'Gọi thêm đi, còn sớm mà.'],
      mua: ['Mưa rồi, chạy thôi!', 'Ướt hết rồi!', 'Mưa to quá, về thôi.'],
      muaChe: ['Mưa mà ngồi dưới mái vẫn chill.', 'Nghe mưa rơi trên mái, thích ghê.'],
      bong: ['Vào! Vàooo!', 'Sút đi!', 'Trọng tài mù hả trời!'],
      hat: ['Ca sĩ hát hay quá.', 'Bài này hay nè.'],
      gan: ['Ồn quá, nói chuyện không nghe.'],
      tiec: ['Cụng ly nào!', 'Sếp mời, uống tới bến!', 'Chúc mừng công ty!', 'Năm nay thưởng Tết to nha!'],
      tiecCham: ['Nước đâu em ơi?', 'Gọi nãy giờ chưa thấy lên!', 'Sếp khát rồi kìa…', 'Ly đâu? Cụng bằng tay hả?'],
      bao: ['Gió mạnh quá trời!', 'Bão thật rồi, về thôi.', 'Bay cái khăn giấy rồi!'],
    },
    // ----- Tình huống sân thượng (Bước D, data/situations.js rt-…, js/systems/cantin-roof.js sitOwn). Cần sân thượng sửa xong ít nhất months tháng. -----
    //   Hiệu ứng tạm (CantinRoof.mod, state.cantin.roof.mods): rate × khách, shut đóng tối đó, party bao trọn, storm bão; names = tên hiện ở bảng.
    sits: {
      months: 1,
      names: { tiec: 'Công ty bao trọn sân thượng', tiecQuen: 'Công ty khen, rủ nhau lên', cauHon: 'Clip cầu hôn trên mạng', cauHonNhe: 'Có người kể chuyện cầu hôn',
        yenLang: 'Tắt loa sau 22h', phat: 'Ban quản lý dán thông báo ồn', baoDong: 'Đóng cửa tránh bão', bao: 'Bão: mưa to gió lớn', leoVideo: 'Video của anh Leo', leoNgan: 'Clip ngắn của anh Leo' },
      // rt-bao-tiec: công ty bao trọn tối mai. Tiền = seat × số chỗ ngồi (ít nhất min), vốn costK phần. Đủ tay (hands): mình đứng sân thượng tối đó = 2,
      //   mỗi người làm sân thượng đi làm = 1, thuê người phụ tạm temp (+tempHands). Thiếu tay: 1 tay trả fail[1], 0 tay fail[0] (công ty huỷ, chê).
      //   Êm thì khen, quen: khách × quen quenDays ngày. Khách lẻ tối đó không lên được.
      tiec: { meT: 2.5, seat: 380000, min: 6000000, costK: 0.32, temp: 800000, tempHands: 2, hands: 2, fail: [0, 0.7], quen: 1.15, quenDays: 10 },
      // rt-cau-hon: mượn góc sân thượng cầu hôn tối nay. Trang trí (deco tốn, thu decoPay): thành p = base + perDen × cấp đèn + perCay × cấp cây (tối đa max);
      //   thành thì clip lan trên mạng: khách × viral viralDays ngày (từ mai), khen. Không trang trí (plain, thu plainPay): p = plainP, khách × plainViral.
      cauHon: { deco: 1200000, decoPay: 3500000, base: 0.55, perDen: 0.1, perCay: 0.05, max: 0.95, viral: 1.25, viralDays: 10, plainPay: 500000, plainP: 0.5, plainViral: 1.08, plainDays: 5 },
      // rt-on: chung cư bên cạnh phàn nàn ồn (cần loa cột / máy chiếu, chưa cách âm, chưa hứa yên lặng). Tắt loa sau quietFrom: khách sau giờ đó × quietMul (mãi mãi).
      //   Vách kính cách âm wall (hết bị phàn nàn). Kệ: fineP bị phạt fine + buộc tắt loa, khách × fineRate fineDays ngày.
      on: { quietFrom: 22, quietMul: 0.85, wall: 8000000, fineP: 0.5, fine: 3000000, fineRate: 0.85, fineDays: 7 },
      // rt-bao: tin bão tối mai (tháng months). Đóng: nghỉ tối đó. Ràng đồ (rope tốn): vẫn mở, khách × rate[cấp mái che], hư đồ hurtP[0] sửa hurt[0].
      //   Kệ: khách như trên, hư hurtP[1] sửa hurt[1]. Mái kính (mái che cấp 3) chắc chắn: hư × glassHurt.
      bao: { months: [6, 7, 8, 9, 10], rope: 400000, rate: [0.25, 0.3, 0.45, 0.75], hurtP: [0.2, 0.6], hurt: [4000000, 8000000], glassHurt: 0.2 },
      // rt-leo-video: anh Leo (người thuê dãy Phố TT) quay vlog sân thượng (cần nâng ít nhất minUp cấp). Quay: đãi treat, khách × (base + up × phần cấp đã nâng) days ngày,
      //   Leo vui +happy. Thu phí fee: khách × feeMul feeDays ngày, Leo −. Mỗi tháng hỏi một lần, cách every tháng.
      leo: { minUp: 4, treat: 300000, base: 1.1, up: 0.35, days: 14, fee: 1000000, feeMul: 1.06, feeDays: 7, every: 6 },
    },
  },
};
