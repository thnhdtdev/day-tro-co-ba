// Đối thủ Trọ Xanh và chú Hai Lúa (V2 Bước 6, KICH-BAN-V2.md mục 3 "Đối thủ Trọ Xanh"). js/systems/rival.js đọc file này.
// Mở giữa Chương 2 ở nhà cuối hẻm (data/house.js → lots[lot]). Có danh tiếng riêng.
//   - Danh tiếng Trọ Xanh cao hơn mình (và chưa làm hoà): mỗi phòng trống bớt người xem, người xem rải rác cũng thưa hơn;
//     người thuê đang không vui (dưới poachBelow) mỗi cuối tháng có poach % "nhảy trọ" sang đó.
//   - Chuỗi chuyện chú Hai (chain): mỗi bước là một tình huống trong data/situations.js (id 'tx-…'), after = mấy tháng sau khi mở.
//     Thao tác riêng: { rival: { rep, rel, mode } } · { ifRel: n, yes, no } · { loseViewers: n }
//   - mode: 'chua' (mới mở, đang giành khách) · 'canh' (cạnh tranh tới cùng: hạ giá, giành dữ hơn) · 'hoa' (bạn làm ăn: giới thiệu khách cho nhau)
//   Chương 3 (Bước 7, ch3 bên dưới, js/systems/rival.js ch3Month): chú Hai mở ki-ốt dưới Trọ Xanh (tháng 4, tx-kiot nếu trùng nghề tiệm ki-ốt mình),
//     canh: tx-review-war (tháng 7–9) · hoa: tx-ca-phe (tháng 5–8) · tháng 10 tx-sang-lai (muốn sang lại Trọ Xanh, ghi flags.troXanh 'giu' | 'ban').
DTC.data.rival = {
  name: 'Trọ Xanh', lot: 3, x: 530, open: [6, 22],
  owner: { id: 'chuHai', name: 'Hai Lúa', call: 'chú Hai', role: 'Chủ Trọ Xanh' },
  openAfter: 6,              // tháng thứ mấy của Chương 2 thì mở (tính từ 0: giữa chương)
  rooms: 6, priceCut: 0.15,  // 6 phòng mới tinh, giá rẻ hơn 15%
  rep: 3.6,                  // danh tiếng lúc mới mở
  color: '#8fcfa5',          // sơn lại màu xanh

  // Mỗi cuối tháng danh tiếng Trọ Xanh trôi về base (± chút ngẫu nhiên); cạnh tranh tới cùng thì tụt thêm
  base: { chua: 3.5, canh: 3.2, hoa: 3.5 }, drift: 0.1, noise: 0.1,
  viewerCut: 1,              // thua danh tiếng: mỗi phòng trống bớt 1 người xem (còn ít nhất 1)
  trickleMul: 0.6,           // ... người xem rải rác giữa tháng còn 60%
  poach: { chua: 0.1, canh: 0.15, hoa: 0 }, poachBelow: 40,
  hoaRefer: 0.5,             // làm hoà: mỗi đầu tháng 50% chú Hai giới thiệu một khách (bên chú hết phòng)
  teaserBefore: 1,           // trước khi mở mấy tháng thì cô Tư kể tin
  peaceRel: 0,               // sau lần chú Hai mời cà phê: tự qua bắt tay được khi quan hệ từ mức này

  chain: [
    { after: 0, sit: 'tx-khai-truong', day: 3 },
    { after: 2, sit: 'tx-review-gia', day: 8 },
    { after: 4, sit: 'tx-cau-khach', day: 5, unless: 'hoa' },
    { after: 5, sit: 'tx-bat-tay', day: 10, unless: 'hoa' },   // còn trong Chương 2 (mở tháng 6, chương dài 12)
  ],

  // Chữ cho bảng Khu phố
  modeText: {
    chua: 'Mới mở, đang giành khách với dãy mình',
    canh: 'Cạnh tranh tới cùng: hạ giá, giành khách dữ hơn',
    hoa: 'Bạn làm ăn: bên nào hết phòng thì giới thiệu khách qua bên kia',
  },
  relText: [{ at: 5, text: 'thân' }, { at: 1, text: 'dễ chịu' }, { at: -2, text: 'bình thường' }, { at: -6, text: 'không ưa' }, { at: -99, text: 'ghét ra mặt' }],
  // Chương 3 (tháng tính từ lúc vào chương, BigEvents.metroMonth)
  //   kiotAt / kiotDay  chú Hai mở tiệm dưới Trọ Xanh. Mình có ki-ốt có tiệm + chưa bắt tay: mở cùng nghề → tx-kiot. Đã bắt tay: nghề khác, giới thiệu khách (hoaBiz)
  //   clashBiz  trùng nghề: điểm buôn bán tiệm mình mỗi tháng · talkRel  qua nói chuyện: quan hệ từ mức này thì chú đổi nghề
  //   keepBiz / keepMonths  giảm 10% mặt bằng giữ chân: tiệm mình + điểm trong mấy tháng · ignoreAfter / ignoreQuit  kệ: mấy tháng sau có khả năng tiệm xin dọn
  //   caPhe / war  khoảng tháng hẹn tx-ca-phe (hoa) / tx-review-war (canh) · sangAt / sangDay  tx-sang-lai
  //   price / priceHoa  giá sang lại (đã bắt tay: giá người nhà) · sellRel  cạnh tranh mà quan hệ tới mức này thì chú bán thẳng người khác
  ch3: {
    kiotAt: 4, kiotDay: 6, clashBiz: -0.4, hoaBiz: 0.3, talkRel: 2, keepBiz: 1, keepMonths: 3, ignoreAfter: 2, ignoreQuit: 0.3,
    caPhe: [5, 8], war: [7, 9], sangAt: 10, sangDay: 12, price: 180000000, priceHoa: 160000000, sellRel: -6,
    warRep: 4,
    news: {
      kiotHoa: 'Chú Hai mở tiệm {tiem} dưới Trọ Xanh. Khác nghề tiệm ki-ốt mình, chú còn chỉ khách qua bên mình mua.',
      kiot: 'Chú Hai mở tiệm {tiem} dưới tầng trệt Trọ Xanh.',
      swap: 'Chú Hai đổi tiệm dưới Trọ Xanh thành {tiem}, hết giành khách với tiệm ki-ốt mình.',
      quit: '{chuTiem} than: “Bên chú Hai bán y chang mà rẻ hơn, em trụ không nổi.” Hết tháng này tiệm xin dọn.',
      ban: 'Cô Tư kể: “Chú Hai bán Trọ Xanh cho người khác rồi con. Ổng giận dãy mình nên hỏi mình một tiếng cũng không.”',
    },
    // Bài chê dãy mình trên nhóm review (tx-review-war đăng lúc hiện)
    warPost: 'Ở dãy cuối hẻm 47 bụi muốn xỉu, chủ trả lời tin nhắn chậm rì. Qua Trọ Xanh gần ga, phòng mới, “xịn xò” hơn nhiều nha mọi người.',
  },

  // Chương 4 Bước 5B: mình không sang lại Trọ Xanh (hoặc chú Hai đã bán người khác) → tháng openAt của chương chuỗi Ổ Mây Co-living mở ở đó
  //   (js/systems/rival.js ch4Month / omOpen). Dùng lại máy Trọ Xanh (state.rival.om = true): danh tiếng riêng, chuỗi chuyện chị Diễm, quan hệ rel.
  //   Không giành khách kiểu chú Hai (viewerCut): hút người xem kiểu types (×typeMul, hợp tác ×hoaMul) · người thuê kiểu đó dưới poachBelow có poach % nhảy qua
  //   · hợp tác (mode 'hoa'): đầu tháng hoaRefer % chị Diễm gửi một khách kiểu hoaTypes qua. Chỉ tính ở hẻm 47 (đứng dãy khác thì không).
  //   haiCall: mình đã sang lại Trọ Xanh → đầu tháng chance % chú Hai gọi từ quê hỏi thăm (chỉ là lời, không tác dụng)
  om: {
    name: 'Ổ Mây Co-living', short: 'Ổ Mây', owner: { id: 'chiDiem', call: 'chị Diễm', role: 'Quản lý Ổ Mây' },
    openAt: 4, rooms: 6, priceUp: 0.1, rep: 4.5, color: '#eceff4',
    base: { chua: 4.3, canh: 4.2, hoa: 4.3 }, drift: 0.1, noise: 0.08,
    types: ['van-phong', 'nuoc-ngoai', 'streamer'], typeMul: 0.6, hoaMul: 0.85,
    poach: { chua: 0.1, canh: 0.1, hoa: 0 }, poachBelow: 40,
    hoaTypes: ['gia-dinh', 'huu-tri', 'cong-nhan'], hoaRefer: 0.5,
    chain: [
      { after: 0, sit: 'om-khai-truong', day: 6 },
      { after: 2, sit: 'om-livestream', day: 8 },
      { after: 4, sit: 'om-hop-tac', day: 10 },
    ],
    modeText: {
      chua: 'Mới mở, hút dân văn phòng, nước ngoài, streamer',
      canh: 'Ai lo khách nấy, kiểu khách “sống ảo” chuộng bên đó',
      hoa: 'Hợp tác: chị Diễm gửi gia đình, hưu trí, công nhân qua; mình gửi khách thích “sống ảo” qua bển',
    },
    live: { rep: 0.2, at: 4, clean: 0.5 },   // om-livestream: dãy mình từ 4 sao thì +0,2, dưới thì −0,2 (dọn trước tính thêm 0,5 sao)
    news: {
      giu: 'Cô Tư kể: “Chú Hai chờ con hoài không thấy, sang Trọ Xanh cho chuỗi Ổ Mây rồi. Tuần sau ổng về quê.”',
      ban: 'Cô Tư kể: “Người mua Trọ Xanh là chuỗi Ổ Mây đó con. Sơn trắng hết trơn, khoá cửa bằng vân tay!”',
      lai: 'Cô Tư kể: “Chị Diễm chuỗi Ổ Mây mua lại Trọ Xanh của con đó. Sơn trắng hết trơn, khoá cửa bằng vân tay! Chú Hai vẫn bán ốc trước cửa.”',
      open: 'Ổ Mây Co-living khai trương ở cuối hẻm: phòng trắng, khoá vân tay, quản lý livestream tour phòng.',
      refer: 'Chị Diễm gửi khách qua: “Bên em không hợp gu, chị qua dãy bên kia coi nha.”',
    },
    haiCall: { chance: 0.25, lines: [
      'Chú về quê trồng xoài rồi con. Trọ Xanh giờ là của con, nhớ giữ cái tên cho chú nghen!',
      'Cháu nội chú biết đi rồi đó con. Hồi đó mà không sang cho con chắc chú còn kẹt trên đó.',
      'Mùa này xoài trúng, chú gửi lên cho con một thùng ăn chơi.',
      'Dạo này hẻm mình sao rồi con? Cô Tư còn bán không? Chú nhớ ly cà phê anh Sơn ghê.',
      'Chú nghe nói metro chạy rồi hả? Hên ghê, giá phòng lên rồi đó. Ráng làm nghen con.',
    ] },
  },

  teaser: 'Nhà cuối hẻm có người mua lại rồi đó con. Nghe nói sửa thành dãy trọ, phòng mới tinh. Coi chừng giành khách nha!',
};

// ----- Chương 3 Bước 7: chú Hai (js/systems/rival.js ch3Month hẹn) -----
//   Thao tác riêng: { rival: { kiot: 'swap' | 'keep' | 'ignore' } } · { ifRep: sao, yes, no } (situations.js) · { flag: 'troXanh', value: 'giu' | 'ban' }
//   Chữ: {tiem} tiệm ki-ốt mình · {chuTiem} chủ tiệm · {tx:gia} giá sang lại Trọ Xanh
DTC.data.situations.push(
  {
    id: 'tx-kiot', face: 'kiosk', title: 'Chú Hai mở tiệm giành khách', who: 'none', scheduled: true, deadline: 3,
    say: '{chuTiem} chạy qua, mặt méo xẹo: “Chủ trọ ơi, chú Hai mở tiệm {tiem} y chang tiệm em ngay dưới Trọ Xanh, còn bán rẻ hơn! Ổng mở y chang tiệm tui, chủ nhà tính sao?”',
    choices: [
      { label: 'Qua nói chuyện với chú Hai', effects: [{ ifRel: 2,
        yes: [{ rival: { kiot: 'swap', rel: 1 } }, { result: 'Chú Hai gãi đầu: “Ờ, chú cũng không muốn giành với tiệm bên con. Để chú đổi qua bán món khác.” Hết giành khách.' }],
        no: [{ rival: { rel: -1 } }, { result: 'Chú Hai cười trừ: “Buôn bán tự do mà con.” Nói hoài không ăn thua. (Cần thân với chú Hai hơn chút)' }] }] },
      { label: 'Giảm 10% tiền mặt bằng giữ chân tiệm', effects: [{ kiosk: 'cut', pct: 0.1 }, { rival: { kiot: 'keep' } }], result: '{chuTiem} đỡ lo hẳn: “Chủ trọ chịu chơi, em ráng bán, cạnh tranh tới bến!” Mấy tháng tới tiệm bán hăng hơn.' },
      { label: 'Kệ, buôn bán tự do', lazy: true, effects: [{ rival: { kiot: 'ignore' } }], result: '{chuTiem} thở dài đi về. Coi bộ tiệm khó trụ.' },
    ],
  },
  {
    id: 'tx-review-war', title: 'Bài chê dãy trọ gần ga', who: 'none', scheduled: true,
    say: 'Nhóm review có bài mới: “Ở dãy cuối hẻm 47 bụi muốn xỉu, chủ trả lời chậm rì. Qua Trọ Xanh gần ga, phòng mới, xịn xò hơn nhiều!”. Tài khoản lạ, mà ai cũng đoán là người bên chú Hai.',
    choices: [
      { label: 'Tố lên nhóm, đưa bằng chứng', effects: [{ ifRep: 4,
        yes: [{ rep: 0.1 }, { rival: { rep: -0.2, rel: -1 } }, { result: 'Người thuê cũ vô bình luận bênh dãy mình một loạt. Bài chê bị gỡ. Danh tiếng +0,1.' }],
        no: [{ rep: -0.1 }, { rival: { rel: -1 } }, { result: 'Dãy mình chưa đủ 4 sao, nói gì người ta cũng không tin. Cãi càng nhiều bài càng nổi. Danh tiếng −0,1.' }] }] },
      { label: 'Đăng bài đáp lễ chê Trọ Xanh', effects: [{ rival: { rep: -0.2, rel: -3 } }, { hood: -3 }], result: 'Hai bên đá xéo nhau trên nhóm. Trọ Xanh mất tiếng, mà cả hẻm ngán cảnh “drama không hồi kết”. (Uy tín khu phố −3)' },
      { label: 'Im lặng', lazy: true, effects: [], result: 'Bài chê trôi dần xuống. Mình làm tốt thì người ta biết.' },
    ],
  },
  {
    id: 'tx-ca-phe', face: 'chuHai', title: 'Chú Hai rủ cà phê', who: 'none', scheduled: true,
    say: 'Chú Hai ngoắc ra quán anh Sơn: “Ngồi chút con. Hồi trẻ chú chạy xe ôm nuôi hai đứa nhỏ ăn học, giờ tụi nó ở quê kêu chú về hoài. Già rồi, nhớ quê lắm…”',
    choices: [
      { label: 'Ngồi nghe chú kể', effects: [{ rival: { rel: 1 } }, { hood: 1 }, { flag: 'chuHaiKe', value: true }], result: 'Hai chú cháu ngồi tới trưa. Chú Hai kể chuyện con cháu ở quê, mắt rưng rưng. “Có bữa chú tính chuyện này, chú hỏi con trước nghen.”' },
      { label: 'Bao chú ly cà phê muối', cost: 50000, effects: [{ money: -50000 }, { rival: { rel: 1 } }, { flag: 'chuHaiKe', value: true }], result: 'Chú Hai hớp một ngụm: “Cà phê muối gì mà ngon dữ, tụi trẻ bây giờ chịu chơi ghê.” Chú kể chuyện quê tới chiều.' },
      { label: 'Bận, hẹn chú bữa khác', lazy: true, effects: [], result: 'Chú Hai gật gù: “Ừ, làm ăn mà. Bữa nào rảnh ghé chú.”' },
    ],
  },
  {
    id: 'tx-sang-lai', face: 'chuHai', title: 'Chú Hai muốn sang lại Trọ Xanh', who: 'none', scheduled: true,
    say: 'Chú Hai ghé cổng, giọng trầm hẳn: “Con cái chú ở quê kêu về hoài. Chú già rồi, tính sang lại Trọ Xanh. Con có muốn hông? {tx:gia}.”',
    choices: [
      { label: 'Con tính mua, chú chờ con tới đầu năm', lazy: true, effects: [{ flag: 'troXanh', value: 'giu' }, { rival: { rel: 1 } }], result: 'Chú Hai cười tít mắt: “Được! Chú giữ cho con tới đầu năm. Bán cho người quen chú mới yên tâm.”' },
      { label: 'Thôi, chú bán người khác đi', effects: [{ flag: 'troXanh', value: 'ban' }], result: 'Chú Hai gật đầu: “Ừ, để chú kiếm người. Có gì sau này hai dãy vẫn là hàng xóm nghen.”' },
    ],
  },

  // ----- Chương 4 Bước 5B: chị Diễm, Ổ Mây Co-living (js/systems/rival.js om) -----
  //   Thao tác riêng: { omLive: sao cộng thêm khi xét } (cho quay clip so sánh)
  {
    id: 'om-khai-truong', face: 'chiDiem', title: 'Ổ Mây mời dự khai trương', who: 'none', scheduled: true, deadline: 3,
    say: 'Chị Diễm, quản lý Ổ Mây, ghé cổng đưa thiệp: “Bên em khai trương tối thứ Sáu, có DJ, có tour phòng. Anh chị chủ trọ bên này ghé chơi nha, làm hàng xóm mà!”',
    choices: [
      { label: 'Đi, mang lẵng hoa', cost: 500000, effects: [{ money: -500000 }, { rival: { rel: 2 } }, { hood: 1 }], result: 'Lẵng hoa “Hẻm 47 chúc mừng” đặt ngay cửa. Chị Diễm chụp hình đăng story, tag luôn dãy mình.' },
      { label: 'Ghé chơi chút', effects: [{ rival: { rel: 1 } }], result: 'Phòng trắng tinh, khoá vân tay, đèn vàng ấm. Ai cũng cầm điện thoại quay. Chị Diễm cảm ơn rối rít.' },
      { label: 'Không đi', lazy: true, effects: [{ rival: { rel: -1 } }], result: 'Tối thứ Sáu nhạc xập xình cả hẻm. Hôm sau chị Diễm gặp mình chỉ gật đầu.' },
    ],
  },
  {
    id: 'om-livestream', face: 'chiDiem', title: 'Chị Diễm xin quay clip so sánh', who: 'none', scheduled: true, deadline: 3,
    say: 'Chị Diễm: “Em làm series “Trọ truyền thống vs co-living”, cho em quay ở dãy anh chị một buổi nha. Quay thật, nói thật, không dìm hàng đâu!” Clip bên đó mấy trăm ngàn lượt xem.',
    choices: [
      { label: 'Dọn dẹp rồi mới cho quay', cost: 1000000, effects: [{ money: -1000000 }, { omLive: 0.5 }, { rival: { rel: 1 } }], result: '' },
      { label: 'Cho quay luôn', effects: [{ omLive: 0 }, { rival: { rel: 1 } }], result: '' },
      { label: 'Không cho quay', lazy: true, effects: [{ rival: { rel: -1 } }], result: 'Chị Diễm quay mỗi bên Ổ Mây. Clip vẫn nổi, mà không nhắc gì tới dãy mình.' },
    ],
  },
  {
    id: 'om-hop-tac', face: 'chiDiem', title: 'Chị Diễm rủ hợp tác', who: 'none', scheduled: true, deadline: 3,
    say: 'Chị Diễm: “Khách gia đình, hưu trí, công nhân hỏi bên em hoài mà không hợp gu co-living. Em gửi qua anh chị. Còn khách thích sống ảo, check-in thì anh chị gửi qua em. Đỡ giành nhau, hai bên cùng lời!”',
    choices: [
      { label: 'Đồng ý hợp tác', effects: [{ rival: { mode: 'hoa', rel: 2 } }, { hood: 2 }], result: 'Hai bên bắt tay, lập nhóm chat “Hàng xóm cuối hẻm”. Từ giờ bên nào khách không hợp thì chỉ qua bên kia.' },
      { label: 'Từ chối, ai lo khách nấy', effects: [{ rival: { mode: 'canh', rel: -1 } }], result: 'Chị Diễm nhún vai: “Vậy cạnh tranh lành mạnh nha anh chị.” Ổ Mây chạy quảng cáo dữ hơn.' },
      { label: 'Để suy nghĩ thêm', lazy: true, effects: [], result: 'Chị Diễm cười: “Dạ, khi nào anh chị muốn thì nhắn em.” Ổ Mây vẫn hút khách văn phòng như cũ.' },
    ],
  },
);
