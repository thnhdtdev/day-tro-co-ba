// Người làm ở Nhà mình (KICH-BAN-NHA.md mục Người làm, Bước 5C). Mở từ nhà phố (cấp nhà 2). Bước 7C: tài xế (cần ô tô), bảo vệ (biệt thự).
//   list   id, name, call (gọi trong câu), look (data/looks.js), wage (lương tháng, trả cuối tháng theo ngày làm như bé Ngân),
//          tier (cấp nhà tối thiểu), car (cần có ô tô), hours ([[từ, tới]] giờ có mặt ở nhà), note, fx (chữ hiện trong bảng)
//   maid   dì Hai: tiệc ở nhà còn party (×), thú cưng +petBond thân mỗi ngày, Cô Ba về chơi vui hơn (cobaScore)
//   garden chú Sáu: khỏi tiền chăm vườn, mỗi món vườn đang có +sang Sang, rau / trứng / trái ×produce
//   driver anh Tài: ô tô khỏi gửi bãi (Garage.parking), lựa chọn "chở đi viện" (car variant có hospital) +hospital vui và ghi thêm câu,
//          Cô Ba về chơi +cobaScore · bán hết ô tô thì anh Tài nghỉ (trả lương ngày đã làm)
//   guard  chú Hùng: trộm vô nhà bắt được hết (HomeStory 'trom'), ban đêm đứng gác cổng biệt thự
//   tet    dì Hai xin về quê ăn Tết (nha-di-hai-tet, tháng 1): nghỉ days ngày, lì xì lixi · advance: xin ứng lương (nha-di-hai-ung)
DTC.data.helpers = {
  list: [
    { id: 'giup-viec', name: 'Dì Hai giúp việc', call: 'dì Hai', look: 'diHai', wage: 5000000, tier: 2, hours: [[7, 17]],
      note: 'Người miền Tây, nấu ăn ngon, lau dọn sạch bong. Sáng 7 giờ tới, chiều 5 giờ về.',
      fx: ['Tiệc ở nhà rẻ hơn 30% (dì Hai nấu)', 'Thú cưng tự +1 thân mỗi ngày', 'Cô Ba về chơi vui hơn'] },
    { id: 'lam-vuon', name: 'Chú Sáu làm vườn', call: 'chú Sáu', look: 'chuSau', wage: 2000000, tier: 2, hours: [[6, 9], [15.5, 17.5]],
      note: 'Tới theo buổi, sáng sớm với chiều mát. Cây nào qua tay chú cũng xanh mướt.',
      fx: ['Khỏi tốn tiền chăm vườn', 'Mỗi món vườn +1 Sang', 'Rau, trứng, trái nhiều hơn 30%'] },
    { id: 'tai-xe', name: 'Anh Tài tài xế', call: 'anh Tài', look: 'anhTai', wage: 8000000, tier: 2, car: true, hours: [[6.5, 18]],
      note: 'Lái xe hai chục năm, thuộc hết hẻm hóc Sài Gòn. Sáng tới lau xe, chiều đánh xe đi đậu.',
      fx: ['Ô tô khỏi tốn tiền gửi bãi (anh Tài đậu xa)', 'Chở người thuê đi viện giùm: +4 vui thêm', 'Cô Ba về chơi vui hơn'] },
    { id: 'bao-ve', name: 'Chú Hùng bảo vệ', call: 'chú Hùng', look: 'chuHung', wage: 7000000, tier: 4, hours: [[18, 24], [0, 6]],
      note: 'Bộ đội xuất ngũ, ít nói, tối nào cũng đi tuần quanh vườn với cây đèn pin.',
      fx: ['Có trộm vô nhà thì bắt được hết', 'Ban đêm đứng gác ở cổng biệt thự'] },
  ],
  maid: { party: 0.7, petBond: 1, cobaScore: 2 },
  garden: { sang: 1, produce: 1.3 },
  driver: { cobaScore: 2, hospital: 4, label: ' (anh Tài lái)', result: ' Anh Tài lái, chủ trọ khỏi bỏ dở việc ở dãy trọ. (+4 vui)' },
  noCar: 'Cần có ô tô',
  tet: { days: 5, lixi: 1000000 },
  advance: { chance: 0.12, amount: [2000000, 4000000], months: 2 },
  // Câu khi thuê / cho nghỉ (có câu hot trend)
  hire: {
    'giup-viec': '“Dạ con cứ để dì lo, nhà cửa sạch bong, cơm nước đúng giờ. Đi làm về là có canh chua cá lóc nha.”',
    'lam-vuon': '“Vườn nhà con đất tốt mà chưa ai chăm. Để chú, ba tháng nữa rau lên xanh mướt cho coi.”',
    'tai-xe': '“Dạ chào sếp. Xe để em lo, sáng nào cũng bóng loáng. Đi đâu sếp cứ alo, năm phút có mặt.”',
    'bao-ve': '“Chú làm bảo vệ hai chục năm, chưa để mất cây kim. Con cứ ngủ ngon.”',
  },
  fire: {
    'giup-viec': 'Dì Hai gói đồ, dặn: “Nhớ ăn uống đàng hoàng nghe con, đừng ăn mì gói hoài.”',
    'lam-vuon': 'Chú Sáu vác bình tưới về, còn ngoái lại: “Nhớ tưới cây sáng chiều nghe.”',
    'tai-xe': 'Anh Tài trả chìa khoá: “Cảm ơn sếp. Có việc gì cần thì cứ gọi em nha.”',
    'bao-ve': 'Chú Hùng gấp đồng phục để lên ghế: “Nhớ khoá cổng cẩn thận nghe con.”',
  },
  // Dì Hai nói khi bấm vào (cảnh trong nhà)
  talk: {
    'giup-viec': ['“Nay dì nấu canh chua nha con.”', '“Con mèo nó ăn hết chén cá rồi.”', '“Lau nhà rồi, đi dép vô nha!”', '“Áo sơ mi dì ủi thẳng thớm rồi đó.”', '“Nhà sạch bong kin kít luôn.”'],
    'lam-vuon': ['“Cây này mai trổ bông nè con.”', '“Rau lên đẹp ha, hái bán được rồi.”', '“Trời nắng gắt, chiều chú tưới thêm.”', '“Đất này bón phân trùn quế là số dách.”'],
    'tai-xe': ['“Xe em lau ba lần rồi sếp, soi gương được luôn.”', '“Sáng nay kẹt xe quá trời, em né qua đường tắt.”', '“Sếp đi đâu em chở, đi đâu cũng được, miễn là đi với sếp.”', '“Xăng lên giá nữa rồi sếp ơi.”'],
    'bao-ve': ['“Đêm nay yên ổn, con ngủ đi.”', '“Hồi nãy có con mèo leo rào, chú đuổi rồi.”', '“Nhà con an toàn như két sắt.”', '“Chú đi tuần thêm một vòng nữa.”'],
  },
};

// ----- Tình huống người làm (scheduled: js/systems/helpers.js tự hẹn) -----
DTC.data.situations.push(
  {
    id: 'nha-di-hai-tet', face: 'diHai', title: 'Dì Hai xin về quê ăn Tết', who: 'none', scheduled: true, deadline: 3,
    say: 'Dì Hai lau tay vô tạp dề: “Con ơi, Tết này dì xin về quê Bến Tre năm bữa nghe. Mấy đứa nhỏ ở nhà trông dì quá trời.”',
    choices: [
      { label: 'Cho nghỉ, vẫn tính lương + lì xì 1 triệu', effects: [{ helper: 'tetGift' }, { xom: 2 }], result: 'Dì Hai cầm bao lì xì rưng rưng: “Dì làm cho nhà con hoài luôn.” Bà Chín nghe kể, khen khắp xóm. (Thân xóm +2)' },
      { label: 'Cho nghỉ, vẫn tính lương', effects: [{ helper: 'tetPaid' }], result: 'Dì Hai mừng rỡ xách giỏ ra bến xe. Năm bữa sau về, đem theo mứt dừa với bánh tét.' },
      { label: 'Cho nghỉ không lương mấy bữa đó', lazy: true, effects: [{ helper: 'tetUnpaid' }], result: '“Dạ, vậy cũng được con.” Dì Hai về quê. Nhà năm bữa không ai nấu cơm.' },
    ],
  },
  {
    id: 'nha-di-hai-ung', face: 'diHai', title: 'Dì Hai xin ứng lương', who: 'none', scheduled: true, deadline: 3,
    say: 'Dì Hai ngập ngừng: “Thằng út dưới quê nhập học, dì xin ứng trước {nha:ung} nghe con. Hai tháng sau trừ vô lương.”',
    choices: [
      { label: 'Cho ứng {nha:ung}, trừ dần 2 tháng', effects: [{ helper: 'advance' }], result: '“Cảm ơn con nhiều lắm.” Dì Hai gửi tiền về quê liền.' },
      { label: 'Cho luôn, khỏi trừ', effects: [{ helper: 'advanceGift' }, { xom: 1 }], result: 'Dì Hai khóc: “Con tốt quá…” Tối đó dì nấu mâm cơm thịnh soạn. (Thân xóm +1)' },
      { label: 'Từ chối khéo', lazy: true, effects: [], result: '“Dạ… dì hiểu mà.” Mấy bữa sau dì ít nói hẳn.' },
    ],
  },
);
