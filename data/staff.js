// Người làm cho dãy trọ (Chương 3 Bước 5, KICH-BAN-CHUONG-3.md mục "Người làm cho dãy trọ"). Logic: js/systems/staff.js.
//   Thuê trong bảng Nâng cấp (phần "Người làm"), lương theo ngày đã làm trả cuối tháng (nhóm sổ 'nguoiLam'), cho nghỉ bấm 2 lần.
//   list  id, name, call, age, wage (lương tháng), hours ([[từ, tới]] giờ có mặt), look (data/looks.js), note, fx (chữ trong bảng)
//   moods tính cách bốc lúc thuê: w tỉ lệ, mul nhân tác dụng, skip: mỗi tháng có chừng này khả năng nghỉ một ngày không báo
//   phat  anh Phát quản lý: người xem đợi quá waitDays (ngày) mà chủ chưa bấm thì tự cho thuê giá hợp lý (dặn rồi thì +plus), có cọc,
//         không hợp đồng; người xem chịu tối đa từ minFair × giá hợp lý thì chốt giá đó. Tình huống treo máy chỉ một người, tiền ≤ small
//         thì chọn lựa chọn tốt nhất thay vì lựa chọn lười.
//   bon   chú Bốn thợ sửa: hư vặt tự sửa (mỗi every giờ một món), giá × (1 − breakCut × mul); sửa lớn × (1 − repairCut × mul)
//         ông Năm (người đặc biệt, đã dạy sửa đồ) đang ở thì làm thay, lương namWage
//   ut    chị Út dọn vệ sinh: độ bền hao chậm wear × mul, người sạch sẽ +clean, danh tiếng +rep × mul
//   khanh anh Khánh bảo vệ đêm: chặn guards (như camera / khoá vân tay), khỏi gõ cổng đêm, tiệm hết trộm vặt ban đêm.
//         Làm biếng thì chặn được với khả năng mul
DTC.data.staff = {
  unlock: 'nguoiLam',
  list: [
    { id: 'phat', name: 'Anh Phát', role: 'quản lý', call: 'anh Phát', age: 34, wage: 4000000, hours: [[8, 17]], look: 'anhPhat',
      note: 'Từng quản lý toà nhà văn phòng, nói chuyện lịch sự, sổ sách rõ ràng.',
      fx: ['Người xem đợi nửa ngày mà chủ chưa ra: anh tự cho thuê giá hợp lý, có cọc', 'Chủ treo máy: chuyện nhỏ (một người, dưới 1 triệu) anh chọn cách tốt nhất'] },
    { id: 'bon', name: 'Chú Bốn', role: 'thợ sửa', call: 'chú Bốn', age: 52, wage: 1500000, hours: [[7, 11], [14, 17]], look: 'chuBon',
      note: 'Thợ quen trong hẻm, xách thùng đồ nghề đi khắp nơi.',
      fx: ['Hư vặt tự sửa trong ngày, rẻ hơn 30%', 'Sửa chữa lớn rẻ hơn 20%'] },
    { id: 'ut', name: 'Chị Út', role: 'dọn vệ sinh', call: 'chị Út', age: 45, wage: 2000000, hours: [[7, 10]], look: 'chiUt',
      note: 'Sáng nào cũng quét hành lang, lau cầu thang sạch bong.',
      fx: ['Độ bền mọi phòng hao chậm 30%', 'Người sạch sẽ +2 hài lòng mỗi tháng', 'Danh tiếng +0,1'] },
    { id: 'khanh', name: 'Anh Khánh', role: 'bảo vệ đêm', call: 'anh Khánh', age: 28, wage: 3000000, hours: [[21, 24], [0, 6]], look: 'anhKhanh',
      note: 'Bộ đội xuất ngũ, ngồi ghế nhựa cạnh cổng với cây đèn pin.',
      fx: ['Hết mất xe, mất đồ (như camera + khoá vân tay)', 'Người về khuya khỏi gõ cổng', 'Tiệm tạp hoá hết trộm vặt ban đêm'] },
  ],
  moods: [
    { id: 'cham', name: 'Chăm chỉ', w: 30, mul: 1.2 },
    { id: 'thuong', name: 'Bình thường', w: 45, mul: 1 },
    { id: 'bieng', name: 'Làm biếng', w: 25, mul: 0.7, skip: 0.1 },
  ],
  phat: { waitDays: 0.5, plus: 0.05, minFair: 0.9, small: 1000000 },
  bon: { breakCut: 0.3, repairCut: 0.2, every: 1.5, namWage: 800000 },
  ut: { wear: 0.3, clean: 2, rep: 0.1 },
  khanh: { guards: ['mat-xe', 'mat-do'] },
  raise: { after: 6, chance: 0.4, pct: 0.1, quit: 0.3 },       // nl-tang-luong
  nap: { chance: 0.3, months: 3, quit: 0.5 },                  // nl-ngu-gat (anh Khánh làm biếng)
  tet: { half: 0.5, small: 500000, quit: 0.2 },                // nl-thuong-tet (tháng 1)
  hire: {
    phat: '“Dạ chào anh chủ. Khách tới xem phòng cứ để em tiếp, giấy tờ em làm đâu ra đó.”',
    bon: '“Hư gì cứ kêu chú. Ống nước, ổ khoá, bóng đèn, chú làm hết, khỏi gọi thợ ngoài.”',
    ut: '“Sáng chị tới sớm quét dọn, hành lang sạch bóng, khách tới là ưng liền.”',
    khanh: '“Ban đêm để em canh. Có em ở cổng, con kiến cũng không lọt vô.”',
    nam: '“Tui thương chủ trọ. Lương bao nhiêu cũng được, có việc làm cho vui tay.”',
  },
  fire: {
    phat: 'Anh Phát bàn giao sổ sách: “Cảm ơn anh chủ thời gian qua.”',
    bon: 'Chú Bốn xách thùng đồ nghề: “Có hư gì cứ gọi chú nghen.”',
    ut: 'Chị Út dựng cây chổi vô góc: “Nhớ quét hành lang thường xuyên nha.”',
    khanh: 'Anh Khánh trả cây đèn pin: “Nhớ khoá cổng kỹ nha anh.”',
  },
  talk: {
    phat: ['“Phòng trống em chụp hình đăng nhóm rồi.”', '“Sổ thu chi tháng này em ghi đủ.”', '“Khách hỏi giá, em báo giá hợp lý nha anh.”', '“Hôm nay có hai người gọi hỏi phòng.”'],
    bon: ['“Ống nước chỗ này sắp rỉ, chú thay luôn.”', '“Đồ nghề đủ hết, hư gì chú cũng chơi.”', '“Thời buổi này đồ dỏm, xài lẹ hư lắm.”'],
    ut: ['“Hành lang sạch bong nè.”', '“Ai vứt vỏ mì gói ở cầu thang vậy trời!”', '“Lau cầu thang xong, đi chậm kẻo trượt nha.”'],
    khanh: ['“Đêm nay yên, anh chủ ngủ ngon.”', '“Mới có con mèo leo cổng, em đuổi rồi.”', '“Em đi một vòng ban công nữa.”'],
  },
};

// ----- Tình huống người làm (scheduled: js/systems/staff.js tự hẹn). face 'nl' = chân dung người làm đang nói tới -----
DTC.data.situations.push(
  {
    id: 'nl-tang-luong', face: 'nl', title: 'Người làm xin tăng lương', who: 'none', scheduled: true, deadline: 3,
    say: '{nl:ten} làm cho dãy được {nl:thang} tháng rồi, gãi đầu: “Giá cả lên quá, anh chủ tăng cho em 10% nha, thành {nl:moi} một tháng.”',
    choices: [
      { label: 'Đồng ý, lên {nl:moi}', effects: [{ staff: 'raise' }], result: '{nl:ten} cười tươi rói: “Cảm ơn anh chủ, em làm hết sức!”' },
      { label: 'Từ chối khéo', lazy: true, effects: [{ staff: 'noRaise' }], result: '{nl:ten} gật đầu, mà mặt buồn thiu. Không biết còn làm lâu không.' },
    ],
  },
  {
    id: 'nl-ngu-gat', face: 'anhKhanh', title: 'Anh Khánh ngủ gật', who: 'none', scheduled: true,
    say: 'Hai giờ sáng chủ trọ dậy uống nước, thấy anh Khánh ngủ gục trên ghế nhựa, cổng còn mở toang, đèn pin rớt dưới đất.',
    choices: [
      { label: 'Nhắc nhở', effects: [{ staff: 'napWarn' }], result: 'Anh Khánh giật mình đứng dậy: “Em xin lỗi, không có lần sau!” Ba tháng tới anh canh kỹ.' },
      { label: 'Trừ 3 ngày lương', effects: [{ staff: 'napCut' }], result: '' },
      { label: 'Cho qua', lazy: true, effects: [], result: 'Chủ trọ khép cổng giùm rồi đi ngủ. Anh Khánh vẫn ngáy đều.' },
    ],
  },
  {
    id: 'nl-phat-re', face: 'anhPhat', title: 'Anh Phát cho thuê hơi rẻ', who: 'none', scheduled: true,
    say: 'Anh Phát báo: “Bữa em cho {nl:khach} thuê {nl:phong} giá {nl:gia}, đúng giá hợp lý. Mà coi bộ người ta còn chịu trả cao hơn chút…”',
    choices: [
      { label: 'Dặn anh Phát: từ nay cho thuê giá hợp lý +5%', effects: [{ staff: 'phatPlus' }], result: 'Anh Phát ghi vô sổ: “Dạ, từ nay em báo giá nhỉnh hơn chút.”' },
      { label: 'Thôi, giữ khách là được', lazy: true, effects: [], result: '“Dạ, em cứ giá hợp lý cho chắc ăn nha.”' },
    ],
  },
  {
    id: 'nl-thuong-tet', face: 'anhPhat', title: 'Thưởng Tết người làm', who: 'none', scheduled: true, deadline: 3,
    say: 'Tết tới rồi. Mấy người làm trong dãy ({nl:ds}) ngóng tiền thưởng. Thưởng mỗi người nửa tháng lương thì tổng cộng {nl:tet}.',
    choices: [
      { label: 'Thưởng nửa tháng lương ({nl:tet})', effects: [{ staff: 'tetHalf' }, { hood: 2 }], result: 'Ai cũng cầm bao lì xì dày cộm. Cả hẻm khen chủ trọ chịu chơi. (Uy tín khu phố +2)' },
      { label: 'Thưởng mỗi người 500k', effects: [{ staff: 'tetSmall' }], result: 'Người làm cảm ơn, Tết có thêm chút đỉnh.' },
      { label: 'Không thưởng', lazy: true, effects: [{ staff: 'tetNone' }], result: 'Không khí hơi chùng. Không biết qua Tết còn ai quay lại không.' },
    ],
  },
);
