// Cột mốc năm thứ 4 (Chương 4 Bước 6, KICH-BAN-CHUONG-4.md mục "Cột mốc năm thứ 4"). js/systems/milestone.js đọc file này.
// 6A: anh Quân hỏi mua dãy hẻm 47 (c4-moi-gioi tháng 6 của chương). Hẻm 47 không bán được: chỉ là lời dụ.
//   Giữ → uy tín khu phố + hood, cả dãy vui + happy · Bán → tối đó chuỗi c4-ban-hut (Cô Ba gọi video → người ở lâu nhất năn nỉ → "Thôi, con giữ")
//   · Để suy nghĩ → tháng againAt hỏi lại lần cuối (c4-moi-gioi-2), giá × raise; không trả lời thì coi như giữ, không thưởng.
//   Tình huống ở data/situations.js (c4-moi-gioi…), thao tác { mg: 'giu' | 'ban' | 'cho' | 'im' | 'coba' | 'thoi' }, chữ {mg:gia | tang | lanTruoc | nanni | dacBiet}.
// 6B: tháng nhacAt Cô Ba gọi nhắc (coba.js), hết Chương 4 (chapter:end) xét cột mốc theo thứ tự marks: cái đầu tiên đạt là cột mốc của ván
//   (đạt cả trum lẫn tam: cột mốc trum, ghi thêm tam). Giấy tờ dãy trọ: trum / tam luôn trao, nam4 khi đạt từ paperGoals mục tiêu chương.
//   Lời Cô Ba hết chương thay bằng outro của cột mốc.
// 6C: cắt cảnh Cô Ba về (js/ui/milestone-cut.js, cảnh hẻm 47): khung chung cut.start → khung theo cột mốc cut[id] (đạt cả hai thêm cut.both)
//   → cut.end; xong thì bảng Tổng kết 4 năm (Milestone.summary) rồi Cô Ba nói outro (coba.js không gọi lời hết Chương 4 nữa).
//   Khung: { cam: 'dau' | 'giua' | 'cong', text, coba (Cô Ba nói), show: 'tiec' | 'giay' | 'chup' | 'vong' (vẽ thêm từ khung đó) }
DTC.data.milestone = {
  broker: {
    askAt: 6, day: 10,          // tháng thứ 6 của Chương 4 (tháng 2 lịch), ngày 10
    againAt: 9, againDay: 12,   // chọn "Để con suy nghĩ": tháng thứ 9 hỏi lại
    raise: 1.1,                 // lần hỏi lại trả thêm 10%
    giu: { hood: 5, happy: 3 }, // không bán, giữ cho Cô Ba
    thoi: { hood: 2, happy: 10, coba: 2 },   // bấm Bán rồi được can: uy tín +2, người ở lâu nhất +10, Cô Ba +2 (điểm Cô Ba, 6B dùng)
    talkMonths: 2,              // người thuê nhắc chuyện này trong 2 tháng (people.js ngoiCua)
  },
  // Người ở lâu nhất năn nỉ (c4-ban-hut-nguoi): theo id người, không có thì theo kiểu, không có nữa thì câu chung
  plead: {
    'bac-sau': 'Chủ ơi, bác ở đây từ hồi Cô Ba còn trẻ. Bác già rồi, dọn đi đâu nữa con… Con giữ lại giùm bác nghen.',
    tuan: 'Chủ ơi, hồi em thất nghiệp chủ còn cho em khất. Giờ chủ bán, tụi em biết đi đâu… Em năn nỉ chủ đó.',
    'sinh-vien': 'Anh chủ ơi, em còn hai năm nữa mới ra trường. Chỗ này rẻ mà ấm cúng, em không muốn đi đâu hết…',
    'cong-nhan': 'Chủ ơi, tụi em làm ca quần quật, về tới đây mới thấy như nhà. Chủ bán rồi tụi em biết đi đâu…',
    'gia-dinh': 'Chủ ơi, con nhỏ nhà em mới quen trường gần đây. Dọn đi giờ tội nó lắm… Chủ nghĩ lại giùm.',
    'huu-tri': 'Chủ à, già rồi ở đâu quen đó. Chủ bán thì tui về quê ở với ai…',
    chung: 'Chủ ơi, chủ bán thiệt hả? Tụi em ở đây quen rồi, ai cũng như người nhà. Chủ bán rồi tụi em biết đi đâu…',
  },
  // Người đặc biệt đang ở hẻm 47 nói thêm một câu (data/specials.js id → câu)
  specialLine: 'Mà {ai2} ở phòng bên cũng nhắn: “Chủ bán là em buồn lắm đó nha!”',

  // ----- 6B: cột mốc năm thứ 4 -----
  nhac: { at: 9, day: 5 },      // tháng thứ 9 của chương (tháng 5 lịch) Cô Ba gọi nhắc
  longStay: 36,                 // "Chủ trọ có tâm": có người đang ở hẻm 47 từ 36 tháng (bác Sáu ở với Cô Ba mười năm: luôn tính)
  paperGoals: 3,                // Năm thứ tư: trao giấy tờ khi đạt từ 3/4 mục tiêu chương
  marks: [
    // freeLeft: đầu tháng còn bấy nhiêu tháng hết chương (Cô Ba về) phải hết nợ ngân hàng rồi (trả thêm sớm ở nút Trả nợ)
    { id: 'trum', name: 'Ông trùm phòng trọ hẻm 47', title: 'Ông trùm hẻm 47', rep: 4, hood: 5, freeLeft: 2,
      need: 'Có hai dãy, hết nợ ngân hàng trước khi Cô Ba về 2 tháng, cả hai dãy từ 4 sao',
      outro: ['Cô về tới đầu hẻm mà cả xóm ra đón, cô Tư bày tiệc từ trưa tới tối.',
        'Bốn năm trước con nhận dãy trọ với cục nợ. Giờ con có hai dãy, hết nợ, chỗ nào cũng 4 sao.',
        'Giấy tờ dãy trọ cô sang tên con luôn rồi đó. Từ nay con là chủ thiệt, không phải giữ giùm cô nữa.'] },
    { id: 'tam', name: 'Chủ trọ có tâm', title: 'Chủ trọ có tâm', rep: 4.5, happy: 5,
      need: 'Hẻm 47 từ 4,5 sao và có người ở từ 3 năm',
      outro: ['Cô vừa tới là mấy đứa ở trọ cũ kéo về đông nghẹt, đứa ôm con, đứa xách giỏ trái cây. Chụp chung tấm hình mà cô khóc quá trời.',
        'Làm chủ trọ mà người ta dọn đi rồi còn nhớ về thăm, cái đó tiền tỷ không mua được đâu con.',
        'Giấy tờ dãy trọ cô sang tên con rồi. Cô yên tâm giao hết cho con.'] },
    { id: 'nam4', name: 'Năm thứ tư', title: null,
      need: 'Không đạt hai cột mốc trên',
      outro: ['Cô về chơi mấy bữa, đi một vòng hai dãy. Con làm được nhiều chuyện lắm đó.',
        'Năm nào cũng có chuyện vui chuyện buồn, mà dãy trọ vẫn đông người, vậy là giỏi rồi.'],
      paperYes: 'Con đạt gần hết việc cô dặn đầu năm, giấy tờ dãy trọ cô sang tên con luôn nghen.',
      paperNo: 'Giấy tờ thì để năm sau cô tính, con ráng thêm chút nữa nha.' },
  ],
  // Cô Ba đạt cả hai: thêm câu "người thuê cũ về chung vui"
  bothLine: 'Mà nghe tin con, mấy đứa ở trọ cũ cũng kéo về chung vui, chụp chung tấm hình đông nghẹt.',
  // Theo vụ anh Quân (state.milestone.broker.answer)
  brokerLine: {
    giu: 'Cô Tư kể con không bán dãy cho anh môi giới, cô nghe mà mừng muốn khóc.',
    hut: 'Bữa con suýt bán dãy, cô buồn mấy bữa. Mà con giữ lại, cô thương con nhiều hơn.',
  },
  // Gợi chuyện năm sau (Chương 5: chung cư mini)
  next: 'Mà nè, anh Vinh bên Phố Trung Tâm hỏi cô chuyện xây chung cư mini cho dân văn phòng. Năm sau cô với con tính tiếp nghen!',
  // Cô Ba gọi nhắc tháng 9: câu theo việc còn thiếu
  nhacText: {
    open: 'Alo con! Hai tháng nữa cô về đó nghen. Cô muốn coi con làm ăn sao, rồi cô tính chuyện giấy tờ dãy trọ.',
    trum: 'Có hai dãy, hết nợ ngân hàng, dãy nào cũng từ 4 sao là cô mở tiệc cả hẻm luôn.',
    tam: 'Hẻm mình từ 4,5 sao, có người ở lâu năm với mình là cô vui nhất.',
    debt: 'Còn nợ ngân hàng {no} đó con. Cô muốn về thấy con hết nợ từ sớm, ráng trả hết trong tháng này nha, cuối tháng có nút Trả nợ đó.',
    close: 'Con cứ làm như mọi năm, cô về là cô vui rồi.',
  },

  // ----- 6C: cắt cảnh Cô Ba về -----
  cut: {
    cam: { dau: -132, giua: -40, cong: 40 },      // x giữa khung nhìn (cảnh hẻm 47)
    start: [
      { cam: 'dau', text: 'Tháng 7. Chiếc xe khách Đà Lạt – Sài Gòn dừng ở đầu hẻm 47.' },
      { cam: 'giua', text: 'Cô Ba kéo va li vô hẻm. Cô Tư chạy ra trước, anh Sơn với chú Bảy đứng ngoắc tay chào.' },
      { cam: 'cong', text: 'Bốn năm rồi đó con! Để cô coi con làm ăn sao.', coba: true },
    ],
    trum: [
      { cam: 'giua', text: 'Cả hẻm giăng đèn, kê bàn ra giữa hẻm. Cô Tư bày tiệc từ trưa tới tối.', show: 'tiec' },
      { cam: 'cong', text: 'Giấy tờ dãy trọ nè. Cô sang tên con luôn, từ nay con là chủ thiệt!', coba: true, show: 'giay' },
    ],
    tam: [
      { cam: 'cong', text: 'Người thuê cũ kéo về đông nghẹt trước cổng, đứa ôm con, đứa xách giỏ trái cây.', show: 'chup' },
      { cam: 'cong', text: 'Đứng sát vô, chụp chung một tấm nè! … Cô khóc quá trời.', coba: true, show: 'chup', flash: true },
    ],
    both: [
      { cam: 'cong', text: 'Nghe tin, người thuê cũ cũng kéo về chung vui. Chụp chung tấm hình đông nghẹt.', show: 'chup', flash: true },
    ],
    nam4: [
      { cam: 'cong', text: 'Cô Ba đi một vòng dãy trọ, gõ cửa hỏi thăm từng phòng, gật gù.', show: 'vong' },
    ],
    end: [
      { cam: 'cong', text: 'Tối đó cô cháu ngồi trước cổng, ăn bánh, kể chuyện bốn năm.' },
    ],
  },
  // Bảng Tổng kết 4 năm (Milestone.summary): chữ từng dòng
  summary: {
    title: 'Tổng kết 4 năm làm chủ trọ',
    people: 'Người từng ở', weddings: 'Đám cưới', babies: 'Em bé chào đời', income: 'Tiền đã thu',
    best: 'Sao cao nhất hẻm 47', longest: 'Người ở lâu nhất', floors: 'Hẻm 47', second: 'Dãy thứ hai', home: 'Nhà mình',
  },
};
