// Người làm ở Nhà mình (KICH-BAN-NHA.md mục Người làm, Bước 5C). Mở từ nhà phố (cấp nhà 2). Tài xế, bảo vệ để bước biệt thự.
//   list   id, name, call (gọi trong câu), look (data/looks.js), wage (lương tháng, trả cuối tháng theo ngày làm như bé Ngân),
//          tier (cấp nhà tối thiểu), hours ([[từ, tới]] giờ có mặt ở nhà), note, fx (chữ hiện trong bảng)
//   maid   dì Hai: tiệc ở nhà còn party (×), thú cưng +petBond thân mỗi ngày, Cô Ba về chơi vui hơn (cobaScore)
//   garden chú Sáu: khỏi tiền chăm vườn, mỗi món vườn đang có +sang Sang, rau / trứng / trái ×produce
//   tet    dì Hai xin về quê ăn Tết (nha-di-hai-tet, tháng 1): nghỉ days ngày, lì xì lixi · advance: xin ứng lương (nha-di-hai-ung)
DTC.data.helpers = {
  list: [
    { id: 'giup-viec', name: 'Dì Hai giúp việc', call: 'dì Hai', look: 'diHai', wage: 5000000, tier: 2, hours: [[7, 17]],
      note: 'Người miền Tây, nấu ăn ngon, lau dọn sạch bong. Sáng 7 giờ tới, chiều 5 giờ về.',
      fx: ['Tiệc ở nhà rẻ hơn 30% (dì Hai nấu)', 'Thú cưng tự +1 thân mỗi ngày', 'Cô Ba về chơi vui hơn'] },
    { id: 'lam-vuon', name: 'Chú Sáu làm vườn', call: 'chú Sáu', look: 'chuSau', wage: 2000000, tier: 2, hours: [[6, 9], [15.5, 17.5]],
      note: 'Tới theo buổi, sáng sớm với chiều mát. Cây nào qua tay chú cũng xanh mướt.',
      fx: ['Khỏi tốn tiền chăm vườn', 'Mỗi món vườn +1 Sang', 'Rau, trứng, trái nhiều hơn 30%'] },
  ],
  maid: { party: 0.7, petBond: 1, cobaScore: 2 },
  garden: { sang: 1, produce: 1.3 },
  tet: { days: 5, lixi: 1000000 },
  advance: { chance: 0.12, amount: [2000000, 4000000], months: 2 },
  // Câu khi thuê / cho nghỉ (có câu hot trend)
  hire: {
    'giup-viec': '“Dạ con cứ để dì lo, nhà cửa sạch bong, cơm nước đúng giờ. Đi làm về là có canh chua cá lóc nha.”',
    'lam-vuon': '“Vườn nhà con đất tốt mà chưa ai chăm. Để chú, ba tháng nữa rau lên xanh mướt cho coi.”',
  },
  fire: {
    'giup-viec': 'Dì Hai gói đồ, dặn: “Nhớ ăn uống đàng hoàng nghe con, đừng ăn mì gói hoài.”',
    'lam-vuon': 'Chú Sáu vác bình tưới về, còn ngoái lại: “Nhớ tưới cây sáng chiều nghe.”',
  },
  // Dì Hai nói khi bấm vào (cảnh trong nhà)
  talk: {
    'giup-viec': ['“Nay dì nấu canh chua nha con.”', '“Con mèo nó ăn hết chén cá rồi.”', '“Lau nhà rồi, đi dép vô nha!”', '“Áo sơ mi dì ủi thẳng thớm rồi đó.”', '“Nhà sạch bong kin kít luôn.”'],
    'lam-vuon': ['“Cây này mai trổ bông nè con.”', '“Rau lên đẹp ha, hái bán được rồi.”', '“Trời nắng gắt, chiều chú tưới thêm.”', '“Đất này bón phân trùn quế là số dách.”'],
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
