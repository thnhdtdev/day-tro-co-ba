// Khu phố hẻm 47 (V2 Bước 5, KICH-BAN-V2.md mục 3). js/systems/hood.js đọc file này, mở từ Chương 2 (unlock 'khuPho').
//
// Uy tín khu phố (0–100): hàng xóm nghĩ gì về dãy trọ. Mốc (levels):
//   permit  từ mức này chú Bảy chịu ký giấy xây tầng
//   perks   từ mức này cô Tư báo trước tin xấu, anh Sơn giới thiệu khách mỗi tháng
//   bad     dưới mức này hàng xóm méc phường (tình huống 'hood-mec' trong data/situations.js)
// Thân (0–100) với từng người: giúp việc, ghé chơi thì tăng. Từ perkAt có ưu đãi riêng (perk).
//
// places: nhà trong hẻm. lot = thứ tự trong data/house.js → lots (nhà phố hai bên hẻm). x: chỗ người đứng trước nhà.
//         open: [giờ mở, giờ đóng] (đóng cửa thì người vào trong, cửa cuốn kéo xuống)
// actions[người]: việc làm được khi ghé.
//   { id, label, cost, every (số ngày mới làm lại; 'month' = mỗi tháng một lần), close (+thân), hood (+uy tín),
//     need: 'empty' | 'unregistered' | 'broken' (cần có phòng trống / người chưa đăng ký tạm trú / đồ hư),
//     effects (thao tác như tình huống: data/situations.js), op (việc riêng trong hood.js), count (đếm cho nhiệm vụ), text }
// jobs: việc hàng xóm nhờ. Mỗi người thỉnh thoảng nhờ một việc ("!" trên đầu), bấm vào nhà để nhận hoặc từ chối.
//   kind 'pay'    trả tiền là xong            kind 'wait'  nhận rồi đợi days ngày
//   kind 'count'  làm việc count n lần trong days ngày (tên việc như data/tasks.js: fix, rent, register, situation…)
//   kind 'now'    đạt điều kiện check trong days ngày (allRegistered: cả dãy đã đăng ký tạm trú · noBroken: không còn đồ hư)
//   kind 'quiet'  days ngày không để mất uy tín (không ồn, không bị méc)
//   accept: thao tác lúc nhận · onAccept: việc riêng lúc nhận (hood.js) · reward: { hood, close, money } · done / fail: câu kết
DTC.data.hood = {
  start: 30,                 // uy tín lúc mở khu phố (vào Chương 2): chưa đủ 40 để xin giấy xây tầng
  closeStart: 20,            // thân với từng người lúc đầu
  levels: { permit: 40, perks: 70, bad: 20 },
  perkAt: 50,
  offerGap: [12, 20],        // xong / bỏ một việc thì mấy ngày sau người đó nhờ việc mới
  // Càng lên cao càng khó lên: uy tín cộng thêm nhân k khi đang từ mức at (ít nhất +1)
  gainMul: [{ at: 70, k: 0.4 }, { at: 40, k: 0.7 }],
  fadeAbove: 50, fadeRate: 0.1,   // mỗi đầu tháng uy tín trên 50 tụt (uy tín − 50) × 0,1: lâu không lo, hàng xóm cũng quên
  closeFade: 2,              // mỗi đầu tháng thân với mỗi người tụt 2 (lâu không ghé)
  closeSlowAbove: 50,        // thân từ 50 trở lên: cộng thêm chỉ được một nửa
  offerDays: 6,              // việc nhờ chưa nhận: để mấy ngày rồi thôi
  fail: { hood: -3, close: -8 },
  decline: { close: -2 },
  register: 1,               // mỗi người thuê đăng ký tạm trú: +1 uy tín
  fined: -5,                 // bị phường phạt (kiểm tra tạm trú): −5 uy tín
  repairMul: 0.85,           // thân cô Tư: cô chỉ chỗ mua đồ sửa quen, rẻ 15%
  stayBonus: 2,              // thân anh Sơn: người xem phòng ngồi quán đợi thêm 2 ngày
  warnDays: 2,               // uy tín từ 70: cô Tư báo tin xấu trước mấy ngày

  places: [
    {
      id: 'coTu', lot: 0, upper: true, x: -172, open: [6, 21],
      name: 'Cô Tư', call: 'cô Tư', role: 'Chủ tiệm tạp hoá cũ', shop: 'Nhà cô Tư', sign: 'NHÀ CÔ TƯ',
      about: 'Bán tạp hoá đầu hẻm hai chục năm, giờ già rồi nên sang tiệm lại cho chủ trọ. Cô ở trên lầu, tầng trệt cho anh Sơn thuê mở quán. Ngày ngày ngồi ghế đẩu trước nhà, biết hết chuyện cả hẻm.',
      perk: 'Cô chỉ chỗ mua đồ sửa quen: rẻ hơn 15%',
    },
    {
      id: 'anhSon', lot: 0, front: 'caPhe', x: -112, open: [6, 23],
      name: 'Sơn', call: 'anh Sơn', role: 'Quán cà phê', shop: 'Cà phê Sơn', sign: 'CÀ PHÊ SƠN',
      about: 'Quán cà phê đầu hẻm, dưới nhà cô Tư. Người đi kiếm phòng hay ghé quán hỏi thăm.',
      perk: 'Người xem phòng ngồi quán anh đợi thêm 2 ngày',
    },
    {
      id: 'chuBay', lot: 2, front: 'nhaBay', x: 400, open: [6, 21],
      name: 'Bảy', call: 'chú Bảy', role: 'Tổ trưởng tổ dân phố', shop: 'Nhà chú Bảy', sign: 'TỔ DÂN PHỐ 5',
      about: 'Lo giấy tờ, tạm trú, quỹ khu phố, ký giấy cho xây tầng. Khó tính nhưng công bằng.',
      perk: 'Phường kiểm tra tạm trú: chú nói giúp, không bị phạt',
    },
  ],

  // Mốc uy tín: chữ hiện trong bảng Khu phố
  levelText: [
    { at: 40, text: 'Chú Bảy ký giấy xây tầng' },
    { at: 70, text: 'Cô Tư báo trước tin xấu · anh Sơn giới thiệu khách mỗi tháng' },
    { below: 20, text: 'Hàng xóm méc phường: bị nhắc nhở, phạt tiền' },
  ],
  upText: 'Lên uy tín: góp quỹ, giúp hàng xóm, đăng ký tạm trú cho người thuê, làm tiệc mời cả hẻm.',
  downText: 'Mất uy tín: người thuê ồn khuya, cãi nhau, xe chắn lối, bị phường phạt.',

  actions: {
    coTu: [
      { id: 'chuyen', label: 'Hỏi chuyện hẻm', every: 3, close: 1, op: 'gossip' },
      { id: 'banh', label: 'Mua bánh trái cho cả dãy', cost: 300000, every: 10, close: 3,
        effects: [{ happy: 3, to: 'all' }], text: 'Cả dãy được bữa bánh trái, ai cũng vui.' },
    ],
    anhSon: [
      { id: 'caphe', label: 'Ngồi uống ly cà phê', cost: 25000, every: 3, close: 2, op: 'chat' },
      { id: 'toroi', label: 'Nhờ dán giấy “Còn phòng” ở quán', cost: 200000, every: 10, close: 1, need: 'empty', op: 'flyer',
        text: 'Anh Sơn dán giấy ngay quầy. Mấy bữa nay có người ghé hỏi phòng.' },
    ],
    chuBay: [
      { id: 'quy', label: 'Góp quỹ khu phố', cost: 500000, every: 'month', hood: 5, close: 3, count: 'hoodFund',
        text: 'Chú Bảy ghi tên vô sổ quỹ: “Có lòng vậy là quý.”' },
      { id: 'tamtru', label: 'Nhờ khai báo tạm trú cả dãy', need: 'unregistered', close: 1, op: 'registerAll',
        text: 'Chú Bảy khai báo giùm cả dãy, giấy tờ đủ hết.' },
    ],
  },

  // Làm tiệc mời cả hẻm (bảng Khu phố): đèn lồng, cả dãy vui, ai cũng thân hơn
  party: { label: 'Làm tiệc mời cả hẻm', cost: 2000000, everyMonths: 3, hood: 8, close: 5,
    effects: [{ happy: 4, to: 'all' }, { rel: 1, to: 'pairs' }, { party: true }],
    text: 'Bàn ghế bày ra tới đầu hẻm. Cô Tư mang nước ngọt, anh Sơn pha cà phê, chú Bảy phát biểu dài ơi là dài.' },

  jobs: [
    // ----- Cô Tư -----
    { id: 'tu-gui-hang', from: 'coTu', title: 'Gửi đồ bên sân phơi', kind: 'wait', days: 5,
      say: '“Con ơi, con gái cô gửi về mấy thùng đồ quê, nhà cô chật quá. Cho cô gửi bên sân phơi dãy trọ năm bữa nha?”',
      reward: { hood: 3, close: 12 }, doneEffects: [{ happy: 2, to: 'all' }],
      done: 'Cô Tư lấy đồ về, chia cho cả dãy mỗi phòng một bịch xoài.' },
    { id: 'tu-mai-dot', from: 'coTu', title: 'Mái nhà cô Tư bị dột', kind: 'pay', cost: 400000,
      say: '“Mưa tối qua mái nhà cô dột tùm lum. Con có thợ quen thì kêu sửa giùm cô nha.”',
      reward: { hood: 4, close: 15 }, done: 'Mái nhà khô ráo. Cô Tư khen chủ trọ được việc ghê.' },
    { id: 'tu-tam-tru', from: 'coTu', title: 'Nghe nói phường sắp kiểm tra', kind: 'now', check: 'allRegistered', days: 10, need: 'unregistered',
      say: '“Cô nghe phong phanh phường sắp đi kiểm tra tạm trú. Con lo đăng ký đủ cho người thuê đi, kẻo bị phạt.”',
      reward: { hood: 3, close: 10 }, done: 'Giấy tờ đủ hết. Cô Tư gật gù: “Vậy mới yên tâm.”' },
    { id: 'tu-sua-do', from: 'coTu', title: 'Sửa đồ hư cho đàng hoàng', kind: 'count', count: 'fix', n: 2, days: 12, need: 'broken',
      say: '“Dãy con có đồ hư kìa. Sửa đi, cô chỉ chỗ mua đồ sửa quen, rẻ lắm.”',
      reward: { hood: 3, close: 12 }, done: 'Cô Tư cười: “Dãy trọ sạch sẽ thì cả hẻm cũng đẹp lây.”' },

    // ----- Anh Sơn -----
    { id: 'son-ban-tim-phong', from: 'anhSon', title: 'Bạn anh Sơn tìm phòng', kind: 'count', count: 'rent', n: 1, days: 12, need: 'empty', onAccept: 'sonFriend',
      say: '“Thằng bạn anh đang kiếm phòng gần đây. Anh dẫn nó qua coi nha, ưng thì cho nó thuê giùm anh.”',
      reward: { hood: 3, close: 15 }, done: 'Anh Sơn cười: “Bữa nào qua quán anh bao ly cà phê.”' },
    { id: 'son-gui-xe', from: 'anhSon', title: 'Khách quán gửi xe', kind: 'wait', days: 6,
      say: '“Cuối tuần quán đông, cho khách anh gửi xe trước sân dãy trọ mấy bữa nha? Anh gửi tiền giữ xe.”',
      accept: [{ happy: -2, to: 'type:shipper' }], reward: { hood: 2, close: 10, money: 300000 },
      done: 'Anh Sơn gửi 300k tiền giữ xe, còn cảm ơn rối rít.' },
    { id: 'son-dem-nhac', from: 'anhSon', title: 'Đêm nhạc ở quán', kind: 'wait', days: 3,
      say: '“Tối thứ bảy quán anh có đêm nhạc acoustic, hơi ồn chút. Dãy trọ thông cảm giùm anh nha.”',
      accept: [{ happy: -3, to: 'type:huu-tri' }, { happy: 2, to: 'type:sinh-vien' }, { happy: 2, to: 'type:nghe-si' }],
      reward: { hood: 3, close: 12 }, done: 'Đêm nhạc vui quá trời. Mấy đứa sinh viên còn lên hát ké.' },
    { id: 'son-bao-ca-day', from: 'anhSon', title: 'Quán mới có món mới', kind: 'pay', cost: 250000,
      say: '“Quán anh mới có cà phê muối. Chủ trọ bao cả dãy một ly làm quen hông?”',
      reward: { hood: 2, close: 12 }, doneEffects: [{ happy: 3, to: 'all' }], done: 'Cả dãy kéo ra quán, ai cũng khen cà phê muối ngon.' },

    // ----- Chú Bảy -----
    { id: 'bay-ve-sinh', from: 'chuBay', title: 'Tổng vệ sinh hẻm', kind: 'wait', days: 3,
      say: '“Chủ nhật này tổ dân phố tổng vệ sinh hẻm. Dãy trọ cho người ra phụ một tay nha.”',
      accept: [{ happy: -2, to: 'all' }], reward: { hood: 6, close: 10 }, done: 'Hẻm sạch bong. Chú Bảy khen dãy trọ có ý thức.' },
    { id: 'bay-den-hem', from: 'chuBay', title: 'Thay bóng đèn hẻm', kind: 'pay', cost: 500000,
      say: '“Mấy bóng đèn hẻm cháy hết rồi, tối con nít đi học về tối thui. Con góp tiền thay giùm nha.”',
      reward: { hood: 7, close: 10 }, done: 'Hẻm sáng trưng. Chú Bảy đọc tên dãy trọ trong buổi họp tổ.' },
    { id: 'bay-tam-tru', from: 'chuBay', title: 'Khai báo tạm trú cho đủ', kind: 'now', check: 'allRegistered', days: 7, need: 'unregistered',
      say: '“Dãy con còn người chưa khai báo tạm trú. Làm cho đủ trong tuần nha, chú còn báo lên phường.”',
      reward: { hood: 5, close: 12 }, done: 'Chú Bảy đóng dấu cái cộp: “Đàng hoàng vậy mới được.”' },
    { id: 'bay-giu-yen', from: 'chuBay', title: 'Giữ yên cho hẻm', kind: 'quiet', days: 10,
      say: '“Hàng xóm than dãy con ồn. Mười bữa tới giữ yên giùm chú, đừng để ai méc nữa nha.”',
      reward: { hood: 6, close: 10 }, done: 'Mười bữa yên ru. Chú Bảy gật đầu hài lòng.',
      fail: 'Mới mấy bữa đã có người méc. Chú Bảy lắc đầu.' },
  ],

  // Uy tín từ 70: cô Tư báo trước những chuyện sắp tới (id tình huống trong data/situations.js)
  warn: {
    'tam-tru': 'Nghe nói mấy bữa nữa phường đi kiểm tra tạm trú đó. Ai chưa đăng ký thì lo đi con.',
    'cup-nuoc': 'Cô nghe phường sắp cúp nước mấy bữa. Con trữ nước sẵn cho người thuê nha.',
    'mat-xe': 'Dạo này hẻm mình có đứa chôm xe đạp đó. Nhắc người thuê khoá xe kỹ nha.',
    'mua-ngap': 'Đài báo sắp mưa to lắm. Phòng dưới đất kê đồ lên cao đi con.',
    'hood-mec': 'Có người trong hẻm tính méc phường chuyện dãy con ồn đó. Coi chừng nha.',
  },
};
