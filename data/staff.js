// Người làm cho dãy trọ (Chương 3 Bước 5, KICH-BAN-CHUONG-3.md mục "Người làm cho dãy trọ"). Logic: js/systems/staff.js.
//   Từ KICH-BAN-TUYEN-NGUOI.md: mỗi vị trí một người, tìm người ở bảng Người làm (data/hire.js, js/systems/hire.js), có bậc tay nghề.
//   Lương theo ngày đã làm trả cuối tháng (nhóm sổ 'nguoiLam'), cho nghỉ bấm 2 lần.
//   roles  vị trí: id, name, wage (lương gốc bậc Lành nghề), hours ([[từ, tới]] giờ có mặt), fx (chữ trong bảng)
//   known  người quen ★ (tới trước lần đầu tìm người cho vị trí đó): role, name, call, self (xưng), gender, age, look (data/looks.js), note
//   moods  tính cách bốc lúc sinh người: w tỉ lệ, mul nhân tác dụng, skip: mỗi tháng có chừng này khả năng nghỉ một ngày không báo
//   Tác dụng = bậc (data/hire.js tiers eff) × tính cách:
//   quanly  người xem đợi quá waitDays (ngày) mà chủ chưa bấm thì tự cho thuê giá hợp lý (dặn rồi thì +plus), có cọc,
//           không hợp đồng; người xem chịu tối đa từ minFair × giá hợp lý thì chốt giá đó. Tình huống treo máy chỉ một người, tiền ≤ small
//           thì chọn lựa chọn tốt nhất thay vì lựa chọn lười.
//   tho     hư vặt tự sửa (mỗi every giờ một món), giá × (1 − breakCut × mul); sửa lớn × (1 − repairCut × mul)
//           ông Năm (người đặc biệt, đã dạy sửa đồ) đang ở thì tới xin làm, lương namWage
//   don     độ bền hao chậm wear × mul, người sạch sẽ +clean, danh tiếng +rep × mul
//   baove   chặn guards (như camera / khoá vân tay), khỏi gõ cổng đêm, tiệm hết trộm vặt ban đêm. Làm biếng thì chặn được với khả năng mul
DTC.data.staff = {
  unlock: 'nguoiLam',
  roles: [
    { id: 'quanly', name: 'Quản lý', wage: 4000000, hours: [[8, 17]],
      fx: ['Người xem đợi nửa ngày mà chủ chưa ra: tự cho thuê giá hợp lý, có cọc', 'Chủ treo máy: chuyện nhỏ (một người, dưới 1 triệu) chọn cách tốt nhất'] },
    { id: 'tho', name: 'Thợ sửa', wage: 1500000, hours: [[7, 11], [14, 17]],
      fx: ['Hư vặt tự sửa trong ngày, rẻ hơn 30%', 'Sửa chữa lớn rẻ hơn 20%'] },
    { id: 'don', name: 'Dọn vệ sinh', wage: 2000000, hours: [[7, 10]],
      fx: ['Độ bền mọi phòng hao chậm 30%', 'Người sạch sẽ +2 hài lòng mỗi tháng', 'Danh tiếng +0,1'] },
    { id: 'baove', name: 'Bảo vệ đêm', wage: 3000000, hours: [[21, 24], [0, 6]],
      fx: ['Hết mất xe, mất đồ (như camera + khoá vân tay)', 'Người về khuya khỏi gõ cổng', 'Tiệm tạp hoá hết trộm vặt ban đêm'] },
  ],
  known: {
    phat: { role: 'quanly', name: 'Phát', call: 'anh Phát', self: 'em', gender: 'nam', age: 34, look: 'anhPhat',
      note: 'Từng quản lý toà nhà văn phòng, nói chuyện lịch sự, sổ sách rõ ràng.',
      intro: 'Dạ chào anh chủ. Khách tới xem phòng cứ để em tiếp, giấy tờ em làm đâu ra đó.' },
    bon: { role: 'tho', name: 'Bốn', call: 'chú Bốn', self: 'chú', gender: 'nam', age: 52, look: 'chuBon',
      note: 'Thợ quen trong hẻm, xách thùng đồ nghề đi khắp nơi.',
      intro: 'Hư gì cứ kêu chú. Ống nước, ổ khoá, bóng đèn, chú làm hết, khỏi gọi thợ ngoài.' },
    ut: { role: 'don', name: 'Út', call: 'chị Út', self: 'chị', gender: 'nu', age: 45, look: 'chiUt',
      note: 'Sáng nào cũng quét hành lang, lau cầu thang sạch bong.',
      intro: 'Sáng chị tới sớm quét dọn, hành lang sạch bóng, khách tới là ưng liền.' },
    khanh: { role: 'baove', name: 'Khánh', call: 'anh Khánh', self: 'em', gender: 'nam', age: 28, look: 'anhKhanh',
      note: 'Bộ đội xuất ngũ, ngồi ghế nhựa cạnh cổng với cây đèn pin.',
      intro: 'Ban đêm để em canh. Có em ở cổng, con kiến cũng không lọt vô.' },
  },
  moods: [
    { id: 'cham', name: 'Chăm chỉ', w: 30, mul: 1.2 },
    { id: 'thuong', name: 'Bình thường', w: 45, mul: 1 },
    { id: 'bieng', name: 'Làm biếng', w: 25, mul: 0.7, skip: 0.1 },
  ],
  quanly: { waitDays: 0.5, plus: 0.05, minFair: 0.9, small: 1000000 },
  tho: { breakCut: 0.3, repairCut: 0.2, every: 1.5, namWage: 800000 },
  don: { wear: 0.3, clean: 2, rep: 0.1 },
  baove: { guards: ['mat-xe', 'mat-do'] },
  raise: { after: 6, chance: 0.4, pct: 0.1, quit: 0.3 },       // nl-tang-luong
  nap: { chance: 0.3, months: 3, quit: 0.5 },                  // nl-ngu-gat (bảo vệ làm biếng)
  tet: { half: 0.5, small: 500000, quit: 0.2 },                // nl-thuong-tet (tháng 1)
  nam: { intro: 'Tui thương chủ trọ. Lương bao nhiêu cũng được, có việc làm cho vui tay.', note: 'Ông Năm ở trọ trong dãy, đã dạy chủ trọ sửa đồ.' },
  // Câu nói khi bấm vào người làm ({toi} = cách xưng)
  talk: {
    quanly: ['“Phòng trống {toi} chụp hình đăng nhóm rồi.”', '“Sổ thu chi tháng này {toi} ghi đủ.”', '“Khách hỏi giá, {toi} báo giá hợp lý nha.”', '“Hôm nay có hai người gọi hỏi phòng.”'],
    tho: ['“Ống nước chỗ này sắp rỉ, {toi} thay luôn.”', '“Đồ nghề đủ hết, hư gì {toi} cũng chơi.”', '“Thời buổi này đồ dỏm, xài lẹ hư lắm.”'],
    don: ['“Hành lang sạch bong nè.”', '“Ai vứt vỏ mì gói ở cầu thang vậy trời!”', '“Lau cầu thang xong, đi chậm kẻo trượt nha.”'],
    baove: ['“Đêm nay yên, anh chủ ngủ ngon.”', '“Mới có con mèo leo cổng, {toi} đuổi rồi.”', '“{Toi} đi một vòng ban công nữa.”'],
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
    id: 'nl-ngu-gat', face: 'nl:baove', title: 'Bảo vệ ngủ gật', who: 'none', scheduled: true,
    say: 'Hai giờ sáng chủ trọ dậy uống nước, thấy {nl:bv} ngủ gục trên ghế nhựa, cổng còn mở toang, đèn pin rớt dưới đất.',
    choices: [
      { label: 'Nhắc nhở', effects: [{ staff: 'napWarn' }], result: '{nl:Bv} giật mình đứng dậy: “Xin lỗi anh chủ, không có lần sau!” Ba tháng tới canh kỹ lắm.' },
      { label: 'Trừ 3 ngày lương', effects: [{ staff: 'napCut' }], result: '' },
      { label: 'Cho qua', lazy: true, effects: [], result: 'Chủ trọ khép cổng giùm rồi đi ngủ. {nl:Bv} vẫn ngáy đều.' },
    ],
  },
  {
    id: 'nl-phat-re', face: 'nl:quanly', title: 'Quản lý cho thuê hơi rẻ', who: 'none', scheduled: true,
    say: '{nl:Ql} báo: “Bữa cho {nl:khach} thuê {nl:phong} giá {nl:gia}, đúng giá hợp lý. Mà coi bộ người ta còn chịu trả cao hơn chút…”',
    choices: [
      { label: 'Dặn {nl:ql}: từ nay cho thuê giá hợp lý +5%', effects: [{ staff: 'phatPlus' }], result: '{nl:Ql} ghi vô sổ: “Dạ, từ nay báo giá nhỉnh hơn chút.”' },
      { label: 'Thôi, giữ khách là được', lazy: true, effects: [], result: '“Dạ, em cứ giá hợp lý cho chắc ăn nha.”' },
    ],
  },
  {
    id: 'nl-thuong-tet', face: 'nl:any', title: 'Thưởng Tết người làm', who: 'none', scheduled: true, deadline: 3,
    say: 'Tết tới rồi. Mấy người làm trong dãy ({nl:ds}) ngóng tiền thưởng. Thưởng mỗi người nửa tháng lương thì tổng cộng {nl:tet}.',
    choices: [
      { label: 'Thưởng nửa tháng lương ({nl:tet})', effects: [{ staff: 'tetHalf' }, { hood: 2 }], result: 'Ai cũng cầm bao lì xì dày cộm. Cả hẻm khen chủ trọ chịu chơi. (Uy tín khu phố +2)' },
      { label: 'Thưởng mỗi người 500k', effects: [{ staff: 'tetSmall' }], result: 'Người làm cảm ơn, Tết có thêm chút đỉnh.' },
      { label: 'Không thưởng', lazy: true, effects: [{ staff: 'tetNone' }], result: 'Không khí hơi chùng. Không biết qua Tết còn ai quay lại không.' },
    ],
  },
);
