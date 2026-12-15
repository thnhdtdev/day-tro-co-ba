// Người đặc biệt (V2 Bước 4, KICH-BAN-V2.md mục "Người đặc biệt"). js/systems/specials.js đọc file này.
// Mỗi chương có 2–3 người đặc biệt tới xem phòng (chỉ ghé một lần, từ chối là mất).
// Cho thuê thì mở chuỗi 3–4 tình huống trải qua nhiều tháng; kết quả tuỳ lựa chọn của chủ trọ.
//
// Mỗi người:
//   id, chapter (xuất hiện ở chương nào), name, call, gender, type, age, traits, budget (tiền tối đa chịu trả)
//   look      ghi đè lên ngoại hình ngẫu nhiên của kiểu người (data/looks.js)
//   intro     câu tự giới thiệu · teaser: một dòng gợi chuyện riêng (hiện trên thẻ xem phòng / thẻ người thuê)
//   people    số người ở (điện nước), mặc định theo kiểu người
//   steps     các bước của chuỗi chuyện:
//     after   bao nhiêu tháng sau bước trước (bước đầu: sau khi dọn vào) thì tới
//     sit     tình huống (cuối file, scheduled: true) · mark: dòng ghi vào album
//     if / unless   chỉ xảy ra khi cờ riêng của chuỗi này có / không có (đặt bằng { sp, set })
//     need    'empty' cần phòng trống · 'partner' cần một người độc thân thân với họ (quan hệ ≥ 2) · 'pair' cần hai người độc thân khác
//             không đủ thì đợi tháng sau (tối đa 3 lần), có altSit thì dùng altSit thay vì đợi
//
// Thao tác mới trong tình huống (situations.js gọi Specials.effect):
//   { sp: 'khoa', set: { tranh: 3 } }   đặt cờ riêng của chuỗi   · { sp: 'mai', add: { tot: 1 } } cộng dồn
//   { sp: 'khoa', end: true }            kết thúc chuỗi sớm
//   { sp: 'khoa', op: 'tuong' }          việc riêng (viết trong js/systems/specials.js, mục OPS): đổi câu kết quả được
DTC.data.specials = [
  // ===== Chương 2 =====
  {
    id: 'khoa', chapter: 2, name: 'Khoa', call: 'anh Khoa', gender: 'nam', type: 'nghe-si', age: 31, traits: ['than-thien'], budget: 1800000,
    look: { hair: 'dai', hairColor: '#2e2630', top: 'len', topColor: '#c9733a', bottomColor: '#3d4a66', gear: ['mu-beret'], acc: '#2f7a4c' },
    intro: 'Anh vẽ tranh. Tiền thì lúc có lúc không, mà tranh thì lúc nào cũng có.',
    teaser: 'Họa sĩ nghèo mà có tài. Chắc sẽ có chuyện với mấy bức tranh.',
    steps: [
      { after: 1, sit: 'sp-khoa-tranh', mark: 'Xin trả tiền phòng bằng tranh' },
      { after: 2, sit: 'sp-khoa-tuong', mark: 'Xin vẽ tranh tường' },
      { after: 7, sit: 'sp-khoa-ban', if: 'giu', mark: 'Có người hỏi mua tranh' },
    ],
  },
  {
    id: 'mai', chapter: 2, name: 'Mai', call: 'chị Mai', gender: 'nu', type: 'gia-dinh', age: 29, traits: ['sach-se'], budget: 1450000, people: 2,
    look: { hair: 'buoc', hairColor: '#4a3230', top: 'thun', topColor: '#f28bc0', bottom: 'dai', bottomColor: '#4a6fa5', gear: ['dia-em-be'] },
    intro: 'Hai mẹ con chị thôi. Chị làm thêm đủ thứ, tiền nhà chị ráng đóng đủ.',
    teaser: 'Mẹ đơn thân dắt bé Su, tiền eo hẹp. Cả dãy giúp hay làm ngơ?',
    steps: [
      { after: 1, sit: 'sp-mai-khat', mark: 'Xin khất tiền nhà' },
      { after: 2, sit: 'sp-mai-om', mark: 'Bé Su ốm' },
      { after: 2, sit: 'sp-mai-viec', mark: 'Được nhận vào xưởng may' },
    ],
  },
  {
    id: 'dat', chapter: 2, name: 'Đạt', call: 'anh Đạt', gender: 'nam', type: 'van-phong', age: 28, traits: ['quen-tat-dien'], budget: 2000000,
    look: { hair: 'ngan', hairColor: '#2e2630', top: 'thun', topColor: '#2b2b33', bottomColor: '#3d4a66', gear: ['tai-nghe-day', 'dien-thoai'], acc: '#f4f1ea' },
    intro: 'Anh làm startup, app giao cơm cho dân văn phòng. Năm sau là kỳ lân nha!',
    teaser: 'Khởi nghiệp, cần chỗ làm văn phòng. Thành công thì sang, thất bại thì…',
    steps: [
      { after: 1, sit: 'sp-dat-thue', need: 'empty', mark: 'Xin thuê thêm phòng làm văn phòng' },
      { after: 2, sit: 'sp-dat-dem', mark: 'Cả team làm xuyên đêm' },
      { after: 2, sit: 'sp-dat-goivon', mark: 'Đi gọi vốn' },
      { after: 1, sit: 'sp-dat-ketqua' },
    ],
  },

  // ===== Chương 3 =====
  {
    id: 'hanh', chapter: 3, name: 'Hạnh', call: 'cô Hạnh', gender: 'nu', type: 'huu-tri', age: 62, traits: ['dung-ngay'], budget: 1500000,
    look: { hair: 'bui', hairColor: '#c9c6cf', top: 'ba-ba', topColor: '#6cc08b', bottomColor: '#2f3a4f', gear: ['kinh-lao'] },
    intro: 'Cô dạy văn 35 năm, giờ về hưu. Ở một mình buồn, cô muốn ở chỗ có tiếng người.',
    teaser: 'Giáo viên về hưu, thương con nít. Chắc cô sẽ muốn dạy học lại.',
    steps: [
      { after: 1, sit: 'sp-hanh-lop', mark: 'Mở lớp kèm miễn phí cho con nít' },
      { after: 2, sit: 'sp-hanh-phuhuynh', if: 'lop', mark: 'Phụ huynh tới cảm ơn' },
      { after: 2, sit: 'sp-hanh-on', if: 'lop', mark: 'Lớp đông, hàng xóm than ồn' },
    ],
  },
  {
    id: 'nam', chapter: 3, name: 'Năm', call: 'ông Năm', gender: 'nam', type: 'huu-tri', age: 70, traits: ['biet-sua'], budget: 1300000,
    look: { hair: 'ngan', hairColor: '#e2e0e6', top: 'so-mi', topColor: '#8a8f99', bottomColor: '#6b5a4a', gear: ['mu-bao-hiem'], acc: '#6b5a4a' },
    intro: 'Tui đi lượm ve chai. Mà đồ gì hư đưa tui, tui sửa ngon lành.',
    teaser: 'Ông lão lượm ve chai, tay nghề sửa đồ số một trong hẻm.',
    steps: [
      { after: 1, sit: 'sp-nam-vechai', mark: 'Chất ve chai đầy hành lang' },
      { after: 2, sit: 'sp-nam-sua', mark: 'Sửa đồ giùm cả hẻm' },
      { after: 3, sit: 'sp-nam-ban', mark: 'Bán ve chai được giá' },
    ],
  },
  {
    id: 'minjun', chapter: 3, name: 'Min-jun', call: 'Min-jun', gender: 'nam', type: 'nuoc-ngoai', age: 24, traits: ['hay-nau'], budget: 2000000,
    look: { hair: 'xu', hairColor: '#2e2630', skin: '#f6d5b8', top: 'thun', topColor: '#f4f1ea', bottom: 'dai', bottomColor: '#4a6fa5', gear: ['ba-lo'], acc: '#e5534b' },
    intro: 'Xin chào! Tôi là Min-jun, du học sinh Hàn Quốc. Tôi muốn học tiếng Việt thật giỏi!',
    teaser: 'Du học sinh Hàn Quốc mê Việt Nam. Ở lâu chắc thành người nhà.',
    steps: [
      { after: 1, sit: 'sp-minjun-hoc', mark: 'Học tiếng Việt với cả dãy' },
      { after: 2, sit: 'sp-minjun-kimchi', mark: 'Làm kimchi' },
      { after: 3, sit: 'sp-minjun-cuoi', need: 'partner', altSit: 'sp-minjun-cuoi-xa', mark: 'Muốn cưới kiểu Việt' },
    ],
  },

  // ===== Chương 4 =====
  {
    id: 'vyvan', chapter: 4, name: 'Vy và Vân', call: 'Vy – Vân', gender: 'nu', type: 'streamer', age: 21, traits: ['than-thien'], budget: 2100000, people: 2,
    look: { hair: 'dai', hairColor: '#ef7fb8', top: 'thun', topColor: '#9b7fe0', bottom: 'short', bottomColor: '#2b2b33', gear: ['tai-nghe-chup'], acc: '#f28bc0' },
    intro: 'Tụi em là chị em sinh đôi, stream chung kênh “Song Vy”. Hai đứa ở chung một phòng là được!',
    teaser: 'Chị em sinh đôi stream chung. Hay cãi nhau, mà nổi tiếng thì cả hẻm biết.',
    steps: [
      { after: 1, sit: 'sp-vyvan-live', mark: 'Live tới khuya' },
      { after: 2, sit: 'sp-vyvan-cai', need: 'empty', mark: 'Cãi nhau, đòi tách phòng' },
      { after: 2, sit: 'sp-vyvan-clip', mark: 'Clip quay ở dãy trọ nổi tiếng' },
    ],
  },
  {
    id: 'linh', chapter: 4, name: 'Linh', call: 'chị Linh', gender: 'nu', type: 'ban-online', age: 35, traits: ['hieu-khach'], budget: 1800000,
    look: { hair: 'buoc', hairColor: '#5b3b2c', top: 'so-mi', topColor: '#e5534b', bottom: 'vay', bottomColor: '#2f3a4f', gear: ['dien-thoai'] },
    intro: 'Chị bán mỹ phẩm online. Mà nghề tay trái của chị là… se duyên! Ai ế chị lo hết.',
    teaser: '“Bà mối” của cả hẻm. Ghép trúng thì có đám cưới, ghép trật thì có thù.',
    steps: [
      { after: 1, sit: 'sp-linh-hoi', mark: 'Hỏi thăm ai còn độc thân' },
      { after: 2, sit: 'sp-linh-ghep', if: 'mai', need: 'pair', mark: 'Se duyên trong dãy' },
      { after: 3, sit: 'sp-linh-dichvu', if: 'mai', mark: 'Mở dịch vụ se duyên' },
    ],
  },
];

// ===== Tình huống của chuỗi chuyện (chỉ hiện khi specials.js hẹn) =====
DTC.data.situations.push(
  // ----- Anh Khoa họa sĩ -----
  {
    id: 'sp-khoa-tranh', title: 'Trả tiền phòng bằng tranh?', who: 'any', scheduled: true,
    say: '{ai} ôm một bức tranh sơn dầu vẽ con hẻm lúc mưa: “Tháng này anh kẹt quá. Mấy tháng tới anh trả tiền phòng bằng tranh được không? Tranh anh sau này có giá lắm á.”',
    choices: [
      { label: 'Nhận tranh thay tiền 3 tháng', effects: [{ sp: 'khoa', set: { tranh: 3 } }, { happy: 12, to: 'who' }], result: '{ai} mừng rỡ: “Anh vẽ đẹp nhất có thể cho em!” Ba tháng tới không thu tiền phòng, đổi lại ba bức tranh.' },
      { label: 'Nhận một bức tháng này thôi', effects: [{ sp: 'khoa', set: { tranh: 1 } }, { happy: 6, to: 'who' }], result: '“Một bức cũng được, cảm ơn em!”' },
      { label: 'Anh trả tiền mặt nha', lazy: true, effects: [{ happy: -6, to: 'who' }], result: '{ai} cười buồn, cuộn tranh lại: “Ừ, anh ráng xoay.”' },
    ],
  },
  {
    id: 'sp-khoa-tuong', title: '{ai} xin vẽ tranh tường', who: 'any', scheduled: true,
    say: '{ai}: “Vách sân phơi trống trơn uổng quá. Cho anh vẽ một bức tranh tường nha, em chỉ cần mua sơn thôi.”',
    choices: [
      { label: 'Cho vẽ, bao tiền sơn', cost: 500000, effects: [{ money: -500000 }, { sp: 'khoa', op: 'tuong' }, { rep: 0.3 }, { happy: 8, to: 'who' }, { ongoing: { months: 3, v: 1, to: 'all', why: 'tranh tường đẹp' } }], result: 'Ba ngày sau, vách sân phơi rực rỡ. Người đi ngang dừng lại chụp hình, khen dãy trọ có gu.' },
      { label: 'Thôi, để tường trắng', lazy: true, effects: [{ happy: -5, to: 'who' }], result: '“Tiếc ghê…”' },
    ],
  },
  {
    id: 'sp-khoa-ban', title: 'Có người hỏi mua tranh', who: 'any', scheduled: true,
    say: 'Một năm rồi. {ai} có triển lãm nhỏ, báo chí đăng bài. Mấy bức tranh {ai} trả tiền phòng giờ có người hỏi mua.',
    choices: [
      { label: 'Đem tranh đi bán', effects: [{ sp: 'khoa', op: 'banTranh' }], result: '' },
      { label: 'Giữ lại, treo khắp dãy', effects: [{ rep: 0.2 }, { happy: 10, to: 'who' }, { happy: 2, to: 'others' }], result: '{ai} cảm động: “Em giữ tranh anh thiệt hả?” Dãy trọ giờ như phòng tranh nhỏ.' },
    ],
  },

  // ----- Chị Mai và bé Su -----
  {
    id: 'sp-mai-khat', title: '{ai} xin khất', who: 'any', scheduled: true,
    say: '{ai} bế bé Su, ngập ngừng: “Lương làm thêm của chị chưa về… Cho chị khất tháng này được không em?”',
    choices: [
      { label: 'Cho khất', effects: [{ deal: 'khat' }, { happy: 8, to: 'who' }, { sp: 'mai', add: { tot: 1 } }], result: '“Chị cảm ơn em nhiều lắm.”' },
      { label: 'Rủ cả dãy góp tay giúp', effects: [{ happy: 10, to: 'who' }, { happy: 2, to: 'others' }, { rel: 1, to: 'pairs' }, { sp: 'mai', add: { tot: 2 } }], result: 'Người góp tiền, người góp gạo, bác hàng xóm còn đan cho bé Su cái nón. Chị Mai đóng đủ tiền nhà, mắt đỏ hoe.' },
      { label: 'Tiền nhà phải đủ', lazy: true, effects: [{ happy: -10, to: 'who' }, { rep: -0.2 }, { sp: 'mai', add: { gat: 1 } }], result: 'Chị Mai đi vay nóng để đóng. Hàng xóm xì xào chủ trọ gắt quá.' },
    ],
  },
  {
    id: 'sp-mai-om', title: 'Bé Su ốm', who: 'any', scheduled: true,
    say: 'Nửa đêm, {ai} gõ cửa: “Bé Su sốt cao quá em ơi, chị không có xe…”',
    choices: [
      { label: 'Gọi taxi chở bé đi viện', cost: 300000, effects: [{ money: -300000 }, { happy: 12, to: 'who' }, { sp: 'mai', add: { tot: 1 } }], result: 'Bé Su hạ sốt lúc gần sáng. Chị Mai ôm con khóc: “Không có em chắc chị không biết sao.”',
        car: { hospital: true, label: 'Lái ô tô chở bé đi viện', cost: 0, effects: [{ happy: 22, to: 'who' }, { sp: 'mai', add: { tot: 1 } }], result: 'Chạy ô tô ra đầu hẻm, bế bé Su ra xe, mười phút tới viện. Bé hạ sốt lúc gần sáng. Chị Mai ôm con khóc: “Không có em chắc chị không biết sao.” (Chở đi viện: +10 vui)' } },
      { label: 'Gọi hàng xóm phụ', effects: [{ happy: 6, to: 'who' }, { rel: 1, to: 'neighbors' }, { sp: 'mai', add: { tot: 1 } }], result: 'Hàng xóm chạy qua, người lau mát, người chở đi. Bé Su khỏe lại.' },
      { label: 'Khuya rồi, chị tự lo nha', lazy: true, effects: [{ happy: -8, to: 'who' }, { rep: -0.1 }, { sp: 'mai', add: { gat: 1 } }], result: 'Chị Mai bế con đi bộ ra đầu hẻm đón xe ôm.' },
    ],
  },
  {
    id: 'sp-mai-viec', title: '{ai} có việc mới', who: 'any', scheduled: true,
    say: '{ai}: “Chị được nhận vào xưởng may rồi! Mà ca chiều không ai đón bé Su đi nhà trẻ về…”',
    choices: [
      { label: 'Nhờ hàng xóm thay phiên đón bé', effects: [{ rel: 1, to: 'pairs' }, { sp: 'mai', add: { tot: 1 } }, { sp: 'mai', op: 'ketThuc' }], result: '' },
      { label: 'Giảm 200k cho chị đỡ', effects: [{ rent: -200000 }, { sp: 'mai', add: { tot: 1 } }, { sp: 'mai', op: 'ketThuc' }], result: '' },
      { label: 'Chị tự sắp xếp nha', lazy: true, effects: [{ sp: 'mai', op: 'ketThuc' }], result: '' },
    ],
  },

  // ----- Anh Đạt khởi nghiệp -----
  {
    id: 'sp-dat-thue', title: '{ai} thuê thêm phòng', who: 'any', scheduled: true,
    say: '{ai}: “Team anh có thêm người rồi! Cho anh thuê thêm một phòng trống làm văn phòng nha, em Bin lập trình viên ở luôn trong đó.”',
    choices: [
      { label: 'Cho thuê, giá hợp lý', effects: [{ sp: 'dat', op: 'themPhong' }, { happy: 6, to: 'who' }], result: '' },
      { label: 'Cho thuê, thêm 20% vì là văn phòng', effects: [{ sp: 'dat', op: 'themPhong', mul: 1.2 }, { happy: -2, to: 'who' }], result: '' },
      { label: 'Hết chỗ rồi anh', lazy: true, effects: [{ happy: -5, to: 'who' }], result: '“Thôi, team anh chen chúc một phòng vậy.”' },
    ],
  },
  {
    id: 'sp-dat-dem', title: 'Văn phòng sáng đèn xuyên đêm', who: 'any', scheduled: true,
    say: 'Sắp ra mắt app, team {ai} code tới 3 giờ sáng. Đèn sáng trưng, máy lạnh chạy suốt, tiếng gõ phím lách cách.',
    choices: [
      { label: 'Mời cả team trà sữa', cost: 200000, effects: [{ money: -200000 }, { happy: 8, to: 'who' }], result: '“Chủ trọ là nhà đầu tư thiên thần đầu tiên của tụi anh!”' },
      { label: 'Nhắc nhỏ tiếng sau 11 giờ', effects: [{ happy: -3, to: 'who' }, { happy: 1, to: 'others' }], result: '“Dạ, tụi anh đeo tai nghe hết.”' },
      { label: 'Kệ, khởi nghiệp mà', lazy: true, effects: [{ ongoing: { months: 2, v: -1, to: 'others', why: 'văn phòng ồn khuya' } }], result: 'Hàng xóm bắt đầu ngủ không ngon.' },
    ],
  },
  {
    id: 'sp-dat-goivon', title: '{ai} đi gọi vốn', who: 'any', scheduled: true,
    say: '{ai} mặc vest lần đầu tiên: “Tháng sau anh gặp quỹ đầu tư. Em có muốn góp 5 triệu không? Thành công anh trả gấp ba!”',
    choices: [
      { label: 'Góp 5 triệu', cost: 5000000, effects: [{ money: -5000000 }, { sp: 'dat', set: { gop: true } }, { happy: 10, to: 'who' }], result: '“Em tin anh thì anh không làm em thất vọng đâu!”' },
      { label: 'Chúc anh may mắn', lazy: true, effects: [{ happy: 2, to: 'who' }], result: '“Cảm ơn em! Chờ tin vui nha.”' },
    ],
  },
  {
    id: 'sp-dat-ketqua', title: 'Kết quả gọi vốn', who: 'any', scheduled: true, auto: true,
    say: 'Hôm nay {ai} đi gặp quỹ đầu tư…',
    effects: [{ sp: 'dat', op: 'ketQua' }],
  },

  // ----- Cô Hạnh giáo viên về hưu -----
  {
    id: 'sp-hanh-lop', title: '{ai} muốn mở lớp', who: 'any', scheduled: true,
    say: '{ai}: “Con nít trong hẻm nhà nghèo, học thêm không nổi. Cho cô mượn sân mỗi chiều dạy kèm miễn phí nha con?”',
    choices: [
      { label: 'Cho mượn sân, mua bàn ghế', cost: 800000, effects: [{ money: -800000 }, { sp: 'hanh', set: { lop: true } }, { rep: 0.2 }, { happy: 12, to: 'who' }, { ongoing: { months: 3, v: -1, to: 'others', why: 'lớp học ồn chiều' } }], result: 'Chiều nào sân cũng ríu rít. Phụ huynh trong hẻm nhắc tên dãy trọ hoài.' },
      { label: 'Cho mượn sân', effects: [{ sp: 'hanh', set: { lop: true } }, { rep: 0.1 }, { happy: 8, to: 'who' }, { ongoing: { months: 3, v: -1, to: 'others', why: 'lớp học ồn chiều' } }], result: 'Con nít ngồi bệt dưới sân, cô Hạnh dạy say sưa.' },
      { label: 'Sợ ồn, thôi cô', lazy: true, effects: [{ happy: -8, to: 'who' }, { sp: 'hanh', end: true }], result: 'Cô Hạnh im lặng gật đầu.' },
    ],
  },
  {
    id: 'sp-hanh-phuhuynh', title: 'Phụ huynh tới cảm ơn', who: 'any', scheduled: true,
    say: 'Phụ huynh trong hẻm mang trái cây, bánh trái tới cảm ơn {ai}. Có người còn hỏi dãy mình còn phòng trống không.',
    choices: [
      { label: 'Nhận quà, chia cả dãy', effects: [{ happy: 3, to: 'all' }, { rel: 1, to: 'pairs' }], result: 'Tối đó cả dãy ăn trái cây, nói chuyện rôm rả.' },
      { label: 'Mời người quen của họ xem phòng', effects: [{ sp: 'hanh', op: 'gioiThieu' }, { rep: 0.1 }], result: '' },
    ],
  },
  {
    id: 'sp-hanh-on', title: 'Lớp học đông quá', who: 'any', scheduled: true,
    say: 'Lớp của {ai} giờ hai chục đứa. Mấy người đi làm ca đêm than ồn, ngủ không được.',
    choices: [
      { label: 'Làm mái che, kê lại chỗ học', cost: 1000000, effects: [{ money: -1000000 }, { happy: 2, to: 'others' }, { rep: 0.2 }, { happy: 5, to: 'who' }], result: 'Lớp dời vô góc trong, có mái che. Ai cũng vui.' },
      { label: 'Nhờ cô cho nghỉ sớm hơn', effects: [{ happy: -4, to: 'who' }, { happy: 1, to: 'others' }], result: '“Ừ, cô dạy tới 5 giờ thôi.”' },
      { label: 'Ráng chịu chút', lazy: true, effects: [{ ongoing: { months: 2, v: -2, to: 'others', why: 'lớp học ồn chiều' } }, { rep: 0.1 }], result: 'Lớp vẫn đông. Hàng xóm cằn nhằn mà cũng thương con nít.' },
    ],
  },

  // ----- Ông Năm ve chai -----
  {
    id: 'sp-nam-vechai', title: 'Ve chai đầy hành lang', who: 'any', scheduled: true,
    say: 'Trước phòng {phong} chất đầy thùng giấy, chai nhựa, quạt hư. {ai}: “Đồ người ta bỏ, tui sửa lại bán được hết á!”',
    choices: [
      { label: 'Dọn cho ông một góc sân phơi', effects: [{ sp: 'nam', set: { kho: true } }, { happy: 8, to: 'who' }], result: 'Ve chai dồn về góc sân phơi, gọn gàng hơn hẳn.' },
      { label: 'Bắt ông dọn hết', effects: [{ happy: -10, to: 'who' }, { happy: 1, to: 'others' }], result: 'Ông Năm lụi cụi chở đi bán rẻ, mặt buồn hiu.' },
      { label: 'Kệ ông', lazy: true, effects: [{ sp: 'nam', set: { bua: true } }, { ongoing: { months: 3, v: -2, to: 'others', why: 've chai đầy hành lang' } }], result: 'Hành lang chật hơn mỗi ngày.' },
    ],
  },
  {
    id: 'sp-nam-sua', title: '{ai} sửa đồ giùm cả hẻm', who: 'any', scheduled: true,
    say: '{ai} sửa lại cái quạt người ta vứt, chạy êm re. Giờ cả hẻm ôm nồi cơm, quạt, radio tới nhờ.',
    choices: [
      { label: 'Nhờ ông dạy sửa đồ', effects: [{ sp: 'nam', op: 'hocSua' }, { happy: 8, to: 'who' }], result: 'Ông Năm dạy tận tình. Từ giờ hư vặt trong dãy sửa rẻ hơn 40%.' },
      { label: 'Nhờ ông coi lại cả dãy', cost: 300000, effects: [{ money: -300000 }, { durAll: 6 }, { happy: 5, to: 'who' }], result: 'Ông Năm siết ốc, thay bản lề khắp dãy. Phòng nào cũng chắc chắn hơn.' },
      { label: 'Cảm ơn ông', lazy: true, effects: [{ happy: 2, to: 'who' }], result: '“Có gì cứ kêu tui.”' },
    ],
  },
  {
    id: 'sp-nam-ban', title: '{ai} bán ve chai được giá', who: 'any', scheduled: true,
    say: '{ai} bán một mớ đồng nát được giá, mời cả dãy ăn bánh xèo ngoài sân.',
    choices: [
      { label: 'Góp thêm tiền mua nước ngọt', cost: 200000, effects: [{ money: -200000 }, { rel: 1, to: 'pairs' }, { happy: 3, to: 'all' }, { sp: 'nam', set: { kho: false, bua: false } }], result: 'Bánh xèo giòn rụm, cả dãy cười nói tới khuya. Ông Năm dọn luôn đống ve chai.' },
      { label: 'Ăn ké', lazy: true, effects: [{ rel: 1, to: 'pairs' }, { sp: 'nam', set: { kho: false, bua: false } }], result: 'Bánh xèo ngon tuyệt. Ông Năm vui ra mặt, dọn luôn đống ve chai.' },
    ],
  },

  // ----- Min-jun du học sinh -----
  {
    id: 'sp-minjun-hoc', title: '{ai} học tiếng Việt', who: 'any', scheduled: true,
    say: '{ai} cầm cuốn sổ đi hỏi từng người: “Chị ơi, “quá trời quá đất” là gì? Còn “ăn cơm chưa” sao ai cũng hỏi?”',
    choices: [
      { label: 'Rủ cả dãy dạy Min-jun', effects: [{ rel: 1, to: 'pairs' }, { happy: 10, to: 'who' }, { happy: 2, to: 'others' }], result: 'Tối nào cũng có lớp tiếng Việt ngoài sân. Min-jun giờ nói “dạ” ngọt xớt.' },
      { label: 'Tự dạy vài câu', effects: [{ happy: 6, to: 'who' }], result: '“Chủ trọ đẹp trai quá trời quá đất!”' },
      { label: 'Bận rồi', lazy: true, effects: [{ happy: -2, to: 'who' }], result: 'Min-jun tự học qua YouTube.' },
    ],
  },
  {
    id: 'sp-minjun-kimchi', title: 'Mùi kimchi', who: 'any', scheduled: true,
    say: '{ai} làm kimchi nguyên hũ to theo công thức của mẹ. Mùi bay khắp dãy…',
    choices: [
      { label: 'Mời cả dãy ăn thử', effects: [{ chance: 0.6, yes: [{ rel: 1, to: 'pairs' }, { happy: 3, to: 'all' }], no: [{ happy: -2, to: 'others' }, { happy: 3, to: 'who' }] }], result: 'Người khen ngon, người chê chua. Min-jun cười tít mắt.' },
      { label: 'Để hũ lên chỗ thoáng', effects: [{ happy: 2, to: 'who' }], result: 'Hũ kimchi ra chỗ thoáng, mùi bớt hẳn.' },
      { label: 'Cấm làm trong phòng', lazy: true, effects: [{ happy: -6, to: 'who' }], result: '“Xin lỗi… tôi không biết mùi mạnh vậy.”' },
    ],
  },
  {
    id: 'sp-minjun-cuoi', title: '{ai} muốn cưới!', who: 'any', scheduled: true,
    say: '{ai} thương {nguoiKia} rồi! Min-jun muốn cưới theo kiểu Việt: dạm ngõ, áo dài, mâm quả, và nhờ chủ trọ làm chủ hôn.',
    choices: [
      { label: 'Làm chủ hôn, mở tiệc ở sân', cost: 1000000, effects: [{ money: -1000000 }, { sp: 'minjun', op: 'cuoi' }, { party: true }, { happy: 3, to: 'all' }, { rep: 0.2 }], result: 'Min-jun mặc áo dài khăn đóng, lạy ông bà rất chuẩn. Cả hẻm vỗ tay rần rần. Hai người dọn về ở chung.' },
      { label: 'Mừng cưới', cost: 300000, effects: [{ money: -300000 }, { sp: 'minjun', op: 'cuoi' }], result: 'Đám cưới nhỏ mà ấm cúng. Hai người dọn về ở chung.' },
      { label: 'Khuyên từ từ đã', lazy: true, effects: [{ happy: -3, to: 'who' }, { happy: -3, to: 'other' }], result: 'Hai người hơi buồn, hẹn năm sau.' },
    ],
  },
  {
    id: 'sp-minjun-cuoi-xa', title: '{ai} muốn cưới!', who: 'any', scheduled: true,
    say: '{ai} khoe: “Tôi cưới Thảo, bạn cùng lớp! Tôi muốn cưới kiểu Việt, xin cho vợ về ở chung, nhờ chủ trọ làm chủ hôn!”',
    choices: [
      { label: 'Làm chủ hôn, mở tiệc ở sân', cost: 1000000, effects: [{ money: -1000000 }, { sp: 'minjun', op: 'cuoi' }, { party: true }, { happy: 3, to: 'all' }, { rep: 0.2 }], result: 'Min-jun mặc áo dài khăn đóng, lạy ông bà rất chuẩn. Cả hẻm vỗ tay rần rần.' },
      { label: 'Mừng cưới', cost: 300000, effects: [{ money: -300000 }, { sp: 'minjun', op: 'cuoi' }], result: 'Đám cưới nhỏ mà ấm cúng. Thảo dọn về ở chung.' },
      { label: 'Phòng chật, ở một người thôi', lazy: true, effects: [{ happy: -10, to: 'who' }], result: 'Min-jun buồn hiu, tính chuyện tìm phòng khác.' },
    ],
  },

  // ----- Chị em Vy – Vân -----
  {
    id: 'sp-vyvan-live', title: 'Live tới 2 giờ sáng', who: 'any', scheduled: true,
    say: '{ai} live chung, hét “cảm ơn bạn donate” tới 2 giờ sáng. Phòng bên đập vách.',
    choices: [
      { label: 'Dán cách âm phòng', cost: 1500000, effects: [{ money: -1500000 }, { roomFlag: 'cachAm' }, { happy: 4, to: 'who' }], result: 'Phòng cách âm xong, hai chị em live thoải mái, hàng xóm ngủ ngon.' },
      { label: 'Nhắc nhỏ tiếng', effects: [{ happy: -4, to: 'who' }, { happy: 1, to: 'others' }], result: '“Dạ… tụi em bật nhỏ mic.”' },
      { label: 'Kệ hai đứa', lazy: true, effects: [{ ongoing: { months: 2, v: -1, to: 'others', why: 'live ồn khuya' } }], result: 'Đêm nào cũng nghe “Song Vy xin chào cả nhà”.' },
    ],
  },
  {
    id: 'sp-vyvan-cai', title: 'Hai chị em cãi nhau', who: 'any', scheduled: true,
    say: '{ai} cãi nhau to vụ chia tiền donate. Vân ôm gối ra hành lang: “Em ra ở riêng! Chủ trọ cho em thuê phòng trống đi!”',
    choices: [
      { label: 'Cho Vân thuê phòng trống', effects: [{ sp: 'vyvan', op: 'tach' }], result: '' },
      { label: 'Khuyên hai chị em làm hoà', effects: [{ happy: -3, to: 'who' }], result: 'Hai chị em giận nhau mấy ngày rồi cũng làm lành.' },
      { label: 'Kệ hai đứa', lazy: true, effects: [{ happy: -6, to: 'who' }], result: 'Cả tuần không ai nói với ai.' },
    ],
  },
  {
    id: 'sp-vyvan-clip', title: 'Clip lên xu hướng!', who: 'any', scheduled: true,
    say: 'Clip “Một ngày ở trọ” của Song Vy quay ở dãy mình lên xu hướng, 3 triệu lượt xem! Ai cũng hỏi “trọ này ở đâu vậy?”',
    choices: [
      { label: 'Cho quay tiếp, ghi địa chỉ', effects: [{ sp: 'vyvan', op: 'viral' }, { sp: 'vyvan', op: 'hoa' }, { rep: 0.3 }, { happy: 5, to: 'who' }], result: 'Người kéo tới xem phòng nườm nượp. Hai chị em cũng làm lành nhờ clip.' },
      { label: 'Xin đừng ghi địa chỉ', effects: [{ sp: 'vyvan', op: 'hoa' }, { rep: 0.1 }, { happy: 3, to: 'others' }], result: 'Người trong dãy cảm ơn chủ trọ giữ yên tĩnh. Hai chị em làm lành.' },
    ],
  },

  // ----- Chị Linh "bà mối" -----
  {
    id: 'sp-linh-hoi', title: '{ai} hỏi thăm', who: 'any', scheduled: true,
    say: '{ai} kéo ghế ngồi: “Dãy mình ai còn độc thân? Kể chị nghe, chị se duyên cho, bao thành!”',
    choices: [
      { label: 'Kể chị nghe hết', effects: [{ sp: 'linh', set: { mai: true } }, { happy: 6, to: 'who' }], result: 'Chị Linh ghi chép kín một trang. Từ giờ chuyện yêu đương trong dãy chắc nhiều lắm.' },
      { label: 'Đừng mai mối trong dãy', lazy: true, effects: [{ happy: -4, to: 'who' }, { sp: 'linh', end: true }], result: '“Uổng ghê, chị có mắt nhìn lắm á!”' },
    ],
  },
  {
    id: 'sp-linh-ghep', title: 'Chị Linh se duyên', who: 'any', scheduled: true,
    say: 'Chị Linh dựng chuyện cho {ai} với {nguoiKia} “tình cờ” ăn tối chung. Chủ trọ có muốn phụ một tay?',
    choices: [
      { label: 'Phụ một tay, bao nồi lẩu', cost: 300000, effects: [{ money: -300000 }, { sp: 'linh', op: 'ghep', bonus: 0.2 }], result: '' },
      { label: 'Để chị Linh lo', effects: [{ sp: 'linh', op: 'ghep' }], result: '' },
      { label: 'Can, đừng ép người ta', lazy: true, effects: [{ happy: 2, to: 'who' }, { happy: 2, to: 'other' }], result: 'Chị Linh tiu nghỉu. Hai người kia thở phào.' },
    ],
  },
  {
    id: 'sp-linh-dichvu', title: '{ai} mở dịch vụ se duyên', who: 'any', scheduled: true,
    say: '{ai}: “Chị mở dịch vụ se duyên online rồi! Cho chị treo bảng hiệu ở cổng, chị chia em 300k mỗi tháng.”',
    choices: [
      { label: 'Cho treo bảng', effects: [{ income: { months: 6, amount: 300000, label: 'Chị Linh thuê chỗ treo bảng' } }, { happy: 5, to: 'who' }], result: 'Bảng hiệu hồng chóe treo ở cổng: “Se duyên Linh Linh – bao cưới”.' },
      { label: 'Thôi chị', lazy: true, effects: [{ happy: -3, to: 'who' }], result: '“Vậy chị treo trên Facebook thôi.”' },
    ],
  },
);
