// Căn tin văn phòng ở Phố Trung Tâm (KICH-BAN-QUAN.md mục C, Bước 7). js/systems/cantin.js đọc file này. Mọi con số là đề xuất, chạy bot chỉnh sau.
//   Nét chơi riêng: CHẤT LƯỢNG VÀ TIẾNG TĂM. Khách văn phòng trả cao mà khó tính: chậm là chê, chê là sao rớt mạnh.
//   Cách B (như hai quán kia): giờ game giữ nguyên, khách theo dòng; chờ, ngồi tính bằng giây thật.
//   Bước 7A: chị Trâm giới thiệu thuê căn tin sảnh Toà nhà Sao Mai (qv-chi-tram), cảnh trong quán (place 'cantin'), ba buổi đổi thực đơn,
//   thu tiền → làm món, khách đếm giây chờ rồi khen / chê, sao căn tin, cuối tuần toà vắng. Chưa có nâng cấp, người làm, app (7B–7D).
//   Không tự nhập hàng: vốn mỗi món trừ lúc bán.
DTC.data.cantin = {
  name: 'Căn tin Sao Mai', short: 'Căn tin', prop: 'tt', lotKind: 'toaVP',
  // Cảnh trong quán (js/gfx/cantin-scene.js). Toạ độ cảnh, đơn vị điểm game. Quán vẽ 0–206.
  bounds: { x0: 0, x1: 304, top: -18, bottom: 226 },
  center: 152, narrow: 240, focus: 120,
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
  // Thực đơn: price giá bán, cost vốn, parts (buổi nào có bán), like theo kiểu khách, look 'ly' | 'hop' | 'dia' (vẽ), color
  menu: {
    phin:     { name: 'Cà phê phin', price: 29000, cost: 8000, parts: ['sang', 'trua', 'chieu'], like: { di: 0.4, an: 0.15, tra: 0.25, tay: 0.1 }, look: 'ly', color: '#5a3a2a' },
    bacXiu:   { name: 'Bạc xỉu', price: 35000, cost: 10000, parts: ['sang', 'chieu'], like: { di: 0.3, an: 0.1, tra: 0.2, tay: 0.15 }, look: 'ly', color: '#d8b48a' },
    banhMi:   { name: 'Bánh mì ốp la', price: 35000, cost: 13000, parts: ['sang'], like: { di: 0.3, an: 0.5, tay: 0.3 }, look: 'dia', color: '#d8a05a' },
    com:      { name: 'Cơm văn phòng', price: 65000, cost: 26000, parts: ['trua'], like: { an: 0.5, di: 0.4, tay: 0.15 }, look: 'hop', color: '#e8a05a' },
    gaoLut:   { name: 'Cơm gạo lứt', price: 70000, cost: 28000, parts: ['trua'], like: { an: 0.2, di: 0.15, tay: 0.3 }, look: 'hop', color: '#8a5a3a' },
    salad:    { name: 'Salad gà', price: 55000, cost: 20000, parts: ['trua'], like: { an: 0.15, di: 0.2, tay: 0.4 }, look: 'dia', color: '#7fbf6a' },
    traDao:   { name: 'Trà đào cam sả', price: 45000, cost: 12000, parts: ['trua', 'chieu', 'toi'], like: { di: 0.2, an: 0.1, tra: 0.2, tay: 0.2 }, look: 'ly', color: '#f2a65a' },
    traOlong: { name: 'Trà ô long', price: 39000, cost: 9000, parts: ['chieu'], like: { tra: 0.4, di: 0.2, tay: 0.25 }, look: 'ly', color: '#c9a04a' },
    banhNgot: { name: 'Bánh ngọt', price: 45000, cost: 16000, parts: ['chieu'], like: { tra: 0.35, di: 0.15, tay: 0.3 }, look: 'dia', color: '#f2c8d0' },
    comHop:   { name: 'Cơm hộp mang về', price: 55000, cost: 22000, parts: ['toi'], like: { di: 0.6, tay: 0.2 }, look: 'hop', color: '#e8a05a' },
  },
  // Sao căn tin: bắt đầu start, mỗi bài review kéo sao về điểm bài đó một chút (k × swing: Phố TT review lên xuống mạnh gấp 1,5).
  //   Nhận món nhanh hơn fast: khen phần khenP (5 sao). Chậm hơn slow: chê phần cheP (2 sao). Bỏ về vì chờ lâu: phần boP viết 1 sao.
  //   Hết chỗ mà có bàn dơ: phần doP chê bàn dơ (2 sao). Khách theo sao: × (1 + (sao − 3,5) × rateK), trong [rateMin, rateMax].
  review: { start: 3.5, k: 0.035, swing: 1.5, khenP: 0.3, cheP: 0.65, boP: 0.5, doP: 0.5, score: { khen: 5, che: 2, bo: 1, do: 2 }, rateK: 0.3, rateMin: 0.45, rateMax: 1.45, keep: 8 },
  closeLeave: true,                  // tới giờ đóng cửa thì ai cũng về

  // Chỗ ngồi (bố trí cố định ở 7A; 7B kéo bố trí). kind 'cao' bàn cao sát kính (mỗi ghế một khách, ăn nhanh: ngồi × fast) · 'doi' bàn 2 người (một nhóm, ngồi lâu × slow).
  //   seats [[dx, dy, hướng, lối]]; lối: 'top' (đi ngang y 92) · 'mid' (y 126) · 'bot' (y 180)
  sitMul: { cao: 0.75, doi: 1.2 },
  tables: [
    { id: 'C1', kind: 'cao', shape: 'bar', x: 186, y: 56, seats: [[-9, 14, 'up', 'top'], [9, 14, 'up', 'top']] },
    { id: 'C2', kind: 'cao', shape: 'bar', x: 230, y: 56, seats: [[-9, 14, 'up', 'top'], [9, 14, 'up', 'top']] },
    { id: 'C3', kind: 'cao', shape: 'bar', x: 274, y: 56, seats: [[-9, 14, 'up', 'top'], [9, 14, 'up', 'top']] },
    { id: 'P1', kind: 'doi', shape: 'pair', x: 40, y: 150, seats: [[0, -7, 'down', 'mid'], [0, 17, 'up', 'bot']] },
    { id: 'P2', kind: 'doi', shape: 'pair', x: 92, y: 150, seats: [[0, -7, 'down', 'mid'], [0, 17, 'up', 'bot']] },
    { id: 'P3', kind: 'doi', shape: 'pair', x: 214, y: 150, seats: [[0, -7, 'down', 'mid'], [0, 17, 'up', 'bot']] },
    { id: 'P4', kind: 'doi', shape: 'pair', x: 266, y: 150, seats: [[0, -7, 'down', 'mid'], [0, 17, 'up', 'bot']] },
  ],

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
    vui: ['Ngon nha.', 'Ăn xong lên làm tiếp.', 'Mai ghé tiếp.'],
    dong: ['Căn tin đóng cửa rồi.', 'Về thôi.'],
  },
};
