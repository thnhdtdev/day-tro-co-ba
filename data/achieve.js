// Thành tựu: nhóm Dãy trọ (KICH-BAN-V2.md mục 6, thêm 16/12/2026) và Nhà mình (KICH-BAN-NHA.md Bước 8C).
//   groups  nhóm lớn (tab trong bảng Thành tựu), mỗi nhóm nhiều mục (secs)
//   list    { id, group, sec, name, text, need (số cần đạt: hiện thanh tiến độ), secret (chưa đạt thì hiện ???) }
//   Khi nào đạt: js/systems/achieve.js (RULE, cùng id). Không có thưởng tiền: chỉ huy hiệu + đếm trong Quản lý → Thành tựu.
DTC.data.achieve = {
  groups: [
    { id: 'day', name: 'Dãy trọ', secs: [
      { id: 'chu', name: 'Chủ trọ' },
      { id: 'thue', name: 'Người thuê' },
      { id: 'doi', name: 'Cuộc đời trong dãy' },
      { id: 'pho', name: 'Hẻm 47, làm ăn' },
      { id: 'ga', name: 'Metro về hẻm' },
      { id: 'hai', name: 'Hai dãy' },
      { id: 'quan', name: 'Quán theo khu' },
      { id: 'oc', name: 'Quán ốc chú Hai' },
      { id: 'moc', name: 'Cột mốc' },
    ] },
    { id: 'nha', name: 'Nhà mình', secs: [
      { id: 'nha', name: 'Nhà cửa' },
      { id: 'hang', name: 'Hạng nhà' },
      { id: 'do', name: 'Đồ đạc, sân vườn' },
      { id: 'xom', name: 'Xóm Hoa Sứ' },
      { id: 'thu', name: 'Thú cưng' },
      { id: 'xe', name: 'Xe cộ' },
      { id: 'nguoi', name: 'Người làm' },
    ] },
  ],

  list: [
    // ===== Dãy trọ (thêm 16/12/2026; KICH-BAN-V2.md mục 6; mục Metro về hẻm: KICH-BAN-CHUONG-3.md Bước 8C). money: true → thanh tiến độ ghi tiền gọn (32,6tr/100tr)
    // Chủ trọ
    { id: 'd-mo-hang', group: 'day', sec: 'chu', name: 'Mở hàng', text: 'Cho thuê căn phòng đầu tiên.' },
    { id: 'd-kin-phong', group: 'day', sec: 'chu', name: 'Kín phòng', text: 'Phòng nào cũng có người ở.' },
    { id: 'd-tra-no', group: 'day', sec: 'chu', name: 'Hết nợ Cô Ba', text: 'Trả xong 60 triệu, sang Chương 2.' },
    { id: 'd-tang-2', group: 'day', sec: 'chu', name: 'Lên tầng', text: 'Xây xong tầng 2.' },
    { id: 'd-kin-8', group: 'day', sec: 'chu', name: 'Tám phòng sáng đèn', text: 'Dãy trọ 2 tầng kín hết phòng (ki-ốt có tiệm cũng tính).' },
    { id: 'd-chuong-2', group: 'day', sec: 'chu', name: 'Chương 2 trọn vẹn', text: 'Đạt hết mục tiêu Chương 2.' },
    { id: 'd-sao-45', group: 'day', sec: 'chu', name: 'Trọ xịn có tiếng', text: 'Danh tiếng lên 4,5 sao.' },
    { id: 'd-sao-5', group: 'day', sec: 'chu', name: 'Năm sao không phải dạng vừa đâu', text: 'Danh tiếng lên 5 sao.', secret: true },
    { id: 'd-sach-no', group: 'day', sec: 'chu', name: 'Không ai khất', text: '12 tháng liền không ai nợ tiền phòng.', need: 12 },
    { id: 'd-tram-trieu', group: 'day', sec: 'chu', name: 'Trăm triệu trong tay', text: 'Có 100 triệu tiền mặt.', need: 100000000, money: true },

    // Người thuê
    { id: 'd-20-nguoi', group: 'day', sec: 'thue', name: 'Đón khách', text: '20 người dọn vào ở.', need: 20 },
    { id: 'd-du-kieu', group: 'day', sec: 'thue', name: 'Đủ mặt anh tài', text: 'Từng cho đủ 11 kiểu người thuê.', need: 11 },
    { id: 'd-o-1-nam', group: 'day', sec: 'thue', name: 'Ở lâu thành quen', text: 'Một người ở đủ 1 năm.', need: 12 },
    { id: 'd-o-3-nam', group: 'day', sec: 'thue', name: 'Người nhà luôn rồi', text: 'Một người ở đủ 3 năm.', need: 36 },
    { id: 'd-vui-het', group: 'day', sec: 'thue', name: 'Cả dãy cười tươi', text: 'Từ 4 người thuê trở lên, ai cũng hài lòng từ 80.' },
    { id: 'd-nguoi-cu', group: 'day', sec: 'thue', name: 'Nhớ chỗ cũ', text: 'Người từng ở quay lại thuê.' },
    { id: 'd-ban-dan-ban', group: 'day', sec: 'thue', name: 'Bạn dẫn bạn', text: 'Cho bạn của người thuê vào ở.' },
    { id: 'd-tuan-tra', group: 'day', sec: 'thue', name: 'Có tình có nghĩa', text: 'Anh Tuấn trả đủ tiền phòng còn nợ.' },
    { id: 'd-dac-biet', group: 'day', sec: 'thue', name: 'Khách đặc biệt', text: '3 người đặc biệt ghé dãy trọ.', need: 3 },

    // Cuộc đời trong dãy (Chương 2)
    { id: 'd-yeu', group: 'day', sec: 'doi', name: 'Tơ hồng', text: 'Hai người thuê thương nhau.' },
    { id: 'd-cuoi', group: 'day', sec: 'doi', name: 'Đám cưới trong dãy', text: 'Có đám cưới trong dãy trọ.' },
    { id: 'd-cuoi-3', group: 'day', sec: 'doi', name: 'Ông tơ bà nguyệt', text: '3 đám cưới trong dãy trọ.', need: 3 },
    { id: 'd-em-be', group: 'day', sec: 'doi', name: 'Oe oe!', text: 'Em bé chào đời trong dãy trọ.' },
    { id: 'd-ra-truong', group: 'day', sec: 'doi', name: 'Tân cử nhân', text: 'Sinh viên ở trọ ra trường, đi làm.' },

    // Hẻm 47, làm ăn
    { id: 'd-hem-70', group: 'day', sec: 'pho', name: 'Được lòng hẻm 47', text: 'Uy tín khu phố đạt 70.', need: 70 },
    { id: 'd-hem-90', group: 'day', sec: 'pho', name: 'Người của hẻm 47', text: 'Uy tín khu phố đạt 90.', need: 90 },
    { id: 'd-tro-xanh', group: 'day', sec: 'pho', name: 'Bắt tay Trọ Xanh', text: 'Làm hoà với chú Hai, thành bạn làm ăn.' },
    { id: 'd-tiem', group: 'day', sec: 'pho', name: 'Mở tiệm', text: 'Mở tiệm tạp hoá.' },
    { id: 'd-tiem-5', group: 'day', sec: 'pho', name: 'Tạp hoá to nhất hẻm', text: 'Tiệm tạp hoá lên cấp 5.' },
    { id: 'd-khach-1000', group: 'day', sec: 'pho', name: 'Một ngàn khách', text: 'Tiệm tạp hoá bán cho 1.000 khách.', need: 1000 },
    { id: 'd-kiot', group: 'day', sec: 'pho', name: 'Có mặt bằng', text: 'Cho thuê ki-ốt mặt bằng.' },
    { id: 'd-cho-trong', group: 'day', sec: 'pho', name: 'Tấc đất tấc vàng', text: 'Cho thuê chỗ trống trong dãy.' },
    { id: 'd-hui', group: 'day', sec: 'pho', name: 'Hốt hụi', text: 'Hốt một dây hụi với cô Tư.' },
    { id: 'd-cao-thu', group: 'day', sec: 'pho', name: 'Cao thủ về đội', text: 'Có một người làm bậc Cao thủ (★★★★).' },
    { id: 'd-thay-tro', group: 'day', sec: 'pho', name: 'Thầy dạy trò', text: 'Một người làm lên tay nghề tới bậc Giỏi.' },
    { id: 'd-chau-bay', group: 'day', sec: 'pho', name: 'Người nhà chú Bảy', text: 'Nhận cháu chú Bảy giới thiệu vào làm.' },

    // Metro về hẻm (Chương 3, Bước 8C)
    { id: 'd-qua-bui', group: 'day', sec: 'ga', name: 'Qua mùa bụi', text: 'Metro thi công xong mà không ai bỏ đi vì bụi ồn hay qua Trọ Xanh.' },
    { id: 'd-tang-3', group: 'day', sec: 'ga', name: 'Ba tầng lầu', text: 'Xây xong tầng 3.' },
    { id: 'd-kin-12', group: 'day', sec: 'ga', name: 'Cả dãy sáng đèn', text: 'Dãy trọ 3 tầng kín hết phòng (căn hộ, ki-ốt có tiệm cũng tính).' },
    { id: 'd-san-thuong', group: 'day', sec: 'ga', name: 'Chill trên sân thượng', text: 'Nâng sân thượng lên cấp cao nhất: mái che, bàn ghế, vườn rau.' },
    { id: 'd-can-ho', group: 'day', sec: 'ga', name: 'Căn hộ đầu tiên', text: 'Có người dọn vào căn hộ mini.' },
    { id: 'd-du-doi', group: 'day', sec: 'ga', name: 'Đủ đội', text: 'Thuê đủ 4 người làm cho dãy trọ.', need: 4 },
    { id: 'd-du-bo', group: 'day', sec: 'ga', name: 'Phòng nào gu nấy', text: 'Cùng lúc có đủ 5 bộ nội thất khác nhau trong dãy.', need: 5 },
    { id: 'd-gan-ga', group: 'day', sec: 'ga', name: 'Gần ga 5 phút', text: 'Metro chạy thật.' },
    { id: 'd-giu-nghia', group: 'day', sec: 'ga', name: 'Giữ nghĩa', text: 'Metro chạy mà vẫn giữ giá cho người cũ.' },
    { id: 'd-chuong-3', group: 'day', sec: 'ga', name: 'Chương 3 trọn vẹn', text: 'Đạt hết mục tiêu Chương 3.' },
    // Hai dãy (Chương 4, Bước 7C). Ba cái theo khu chỉ đạt được với khu đã chọn: chơi ván khác để gom đủ
    { id: 'd-hai-day', group: 'day', sec: 'hai', name: 'Chủ hai dãy', text: 'Sang lại dãy trọ thứ hai.' },
    { id: 'd-sinh-vien', group: 'day', sec: 'hai', name: 'Sinh viên cả dãy', text: 'Dãy Làng Đại Học kín phòng.' },
    { id: 'd-cong-nhan', group: 'day', sec: 'hai', name: 'Công nhân tình nghĩa', text: 'Xoá nợ cho người công nhân còn nợ từ thời chú Tâm.' },
    { id: 'd-pho-sang', group: 'day', sec: 'hai', name: 'Phố sang', text: 'Dãy Phố Trung Tâm lên 4,5 sao.' },
    { id: 'd-tx-minh', group: 'day', sec: 'hai', name: 'Trọ Xanh của mình', text: 'Sang lại Trọ Xanh của chú Hai.' },
    { id: 'd-quan-ly', group: 'day', sec: 'hai', name: 'Quản lý tin cậy', text: 'Quản lý ở dãy thứ hai làm đủ 6 tháng.', need: 6 },
    { id: 'd-di-ve', group: 'day', sec: 'hai', name: 'Đi đi về về', text: 'Chạy qua lại giữa các dãy 30 chuyến.', need: 30 },
    { id: 'd-chuong-4', group: 'day', sec: 'hai', name: 'Chương 4 trọn vẹn', text: 'Đạt hết mục tiêu Chương 4.' },
    // Bán dãy, đổi khu (KICH-BAN-BAN-DAY.md Bước 4)
    { id: 'd-ban-dau', group: 'day', sec: 'hai', name: 'Bán dãy đầu tiên', text: 'Bán dãy thứ hai cho chủ mới.' },
    { id: 'd-cho-cu', group: 'day', sec: 'hai', name: 'Về chốn cũ', text: 'Mua lại khu mình từng bán.' },
    { id: 'd-khap-sg', group: 'day', sec: 'hai', name: 'Đi khắp Sài Gòn', text: 'Từng làm chủ đủ bốn khu: Làng Đại Học, Khu Công Nghiệp, Phố Trung Tâm, Trọ Xanh.', need: 4 },
    // Quán theo khu (KICH-BAN-QUAN.md Bước 8C): mỗi ván chỉ có một dãy thứ hai nên chỉ mở được quán của khu đó
    { id: 'd-di-nam', group: 'day', sec: 'quan', name: 'Nối nghiệp dì Năm', text: 'Sang lại quán cơm của dì Năm ở KCN.' },
    { id: 'd-nghin-suat', group: 'day', sec: 'quan', name: 'Nghìn suất cơm', text: 'Quán cơm bán đủ 1.000 phần.', need: 1000 },
    { id: 'd-so-sach', group: 'day', sec: 'quan', name: 'Sổ nợ sạch', text: 'Một ngày lương thu sổ mà không ai quỵt, không ai trả thiếu.' },
    { id: 'd-bep-lua', group: 'day', sec: 'quan', name: 'Bếp của chị Lụa', text: 'Chị Lụa về nấu cho quán (làm bếp hay hùn chung).' },
    { id: 'd-nuoi-xuong', group: 'day', sec: 'quan', name: 'Nuôi cả xưởng', text: 'Ký hợp đồng suất ăn với một xưởng.' },
    { id: 'd-com-so-1', group: 'day', sec: 'quan', name: 'Quán cơm số một KCN', text: 'Quán cơm lên hạng 5.' },
    { id: 'd-lau-ghep', group: 'day', sec: 'quan', name: 'Chỗ ngủ gần xưởng', text: 'Sửa lầu trên quán cơm thành chỗ ở ghép cho công nhân.' },
    { id: 'd-lau-kin', group: 'day', sec: 'quan', name: 'Lầu kín giường', text: 'Lầu ở ghép đủ 12 giường, giường nào cũng có người.' },
    { id: 'd-lau-sach', group: 'day', sec: 'quan', name: 'Lầu sạch như ký túc xá', text: 'Một tháng lầu ở ghép sạch sẽ (trung bình dưới 0,6 rác mỗi sáng) mà có từ 6 người ở.' },
    { id: 'd-lau-cty', group: 'day', sec: 'quan', name: 'Ký túc xá của xưởng', text: 'Một công ty thuê lầu ở ghép trọn hợp đồng 6 tháng.' },
    { id: 'd-ong-khai', group: 'day', sec: 'quan', name: 'Giữ sách cho ông Khải', text: 'Giữ kệ sách của ông Khải đủ 6 tháng.', need: 6 },
    { id: 'd-thau-dem', group: 'day', sec: 'quan', name: 'Thâu đêm mùa thi', text: 'Mùa thi mà quán cà phê sách mở thâu đêm.' },
    { id: 'd-tiktok-quan', group: 'day', sec: 'quan', name: 'Quán học bài nổi tiếng', text: 'Clip quay ở quán cà phê sách lên xu hướng.' },
    { id: 'd-bao-phu', group: 'day', sec: 'quan', name: 'Bảo phụ quán', text: 'Em Bảo phụ quán cà phê sách.' },
    { id: 'd-nghin-ly', group: 'day', sec: 'quan', name: 'Nghìn ly', text: 'Quán cà phê sách bán đủ 1.000 món.', need: 1000 },
    { id: 'd-chi-tram', group: 'day', sec: 'quan', name: 'Căn tin của chị Trâm', text: 'Thuê căn tin sảnh toà văn phòng.' },
    { id: 'd-can-tin-sao', group: 'day', sec: 'quan', name: 'Căn tin 4,5 sao', text: 'Sao căn tin lên 4,5.' },
    { id: 'd-menu-leo', group: 'day', sec: 'quan', name: 'Menu anh Leo viết', text: 'Nhờ anh Leo viết menu tiếng Anh.' },
    { id: 'd-khong-ban', group: 'day', sec: 'quan', name: 'Không bán cho chuỗi', text: 'Quán chuỗi hỏi mua căn tin mà mình không bán.' },
    { id: 'd-nghin-mon', group: 'day', sec: 'quan', name: 'Nghìn món văn phòng', text: 'Căn tin bán đủ 1.000 món.', need: 1000 },
    { id: 'd-san-toi', group: 'day', sec: 'quan', name: 'Quán bar trên mây', text: 'Sửa xong sân thượng tối Toà nhà Sao Mai.' },
    { id: 'd-tiec-12', group: 'day', sec: 'quan', name: 'Tiệc tầng 12', text: 'Lo trọn một tiệc công ty bao sân thượng, đủ tay, sếp khen.' },
    { id: 'd-cau-hon', group: 'day', sec: 'quan', name: 'Em đồng ý!', text: 'Một màn cầu hôn trên sân thượng thành công.' },
    { id: 'd-qua-bao', group: 'day', sec: 'quan', name: 'Đứng vững trong bão', text: 'Mở sân thượng tối bão mà đồ đạc không hư gì.' },
    { id: 'd-vlog-leo', group: 'day', sec: 'quan', name: 'Hidden rooftop', text: 'Mời anh Leo quay vlog sân thượng.' },
    { id: 'd-roof-max', group: 'day', sec: 'quan', name: 'Sân thượng đẹp nhất phố', text: 'Nâng hết mọi món trên sân thượng.' },
    // Quán ốc chú Hai (KICH-BAN-QUAN-OC.md Bước 6)
    { id: 'd-oc-dao', group: 'day', sec: 'oc', name: 'Ốc đảo', text: 'Mở quán ốc với chú Hai trước Trọ Xanh.' },
    { id: 'd-oc-em', group: 'day', sec: 'oc', name: 'Không ai mất ngủ', text: '3 tháng liền quán ốc có lời mà không ai than ồn.', need: 3 },
    { id: 'd-oc-chao', group: 'day', sec: 'oc', name: 'Cái chảo chưa bán', text: 'Giữ được chú Hai ở lại khi con gái lên đón.', secret: true },
    { id: 'd-oc-hoa', group: 'day', sec: 'oc', name: 'Hoà giải viên', text: 'Hai người đang ghét nhau làm hoà ở bàn ốc.' },
    { id: 'd-oc-bao', group: 'day', sec: 'oc', name: 'Lên báo', text: 'Quán ốc lên hạng 5.' },
    { id: 'd-oc-vo', group: 'day', sec: 'oc', name: 'Núi vỏ ốc', text: 'Quán ốc bán 5.000 dĩa.', need: 5000 },
    { id: 'd-oc-max', group: 'day', sec: 'oc', name: 'Bể ốc phát sáng', text: 'Nâng hết mọi món của quán ốc.' },
    { id: 'd-oc-nen', group: 'day', sec: 'oc', name: 'Ăn ốc dưới nến', text: 'Cúp điện mà vẫn thắp nến bán.', secret: true },
    { id: 'd-oc-be', group: 'day', sec: 'oc', name: 'Giấy khen của bé', text: 'Nuôi cơm bé vé số tới ngày bé khoe giấy khen.', secret: true },
    { id: 'd-oc-hai-day', group: 'day', sec: 'oc', name: 'Bàn ốc hai dãy', text: 'Một tối có 3 bàn người hẻm 47 ngồi chung với người Trọ Xanh.' },
    // Cột mốc năm thứ tư (Chương 4 Bước 6, data/milestone.js)
    { id: 'd-ong-trum', group: 'day', sec: 'moc', name: 'Ông trùm hẻm 47', text: 'Hết Chương 4: có hai dãy, hết nợ ngân hàng trước khi Cô Ba về 2 tháng, cả hai dãy từ 4 sao.' },
    { id: 'd-co-tam', group: 'day', sec: 'moc', name: 'Chủ trọ có tâm', text: 'Hết Chương 4: hẻm 47 từ 4,5 sao, có người ở với mình từ 3 năm.' },
    { id: 'd-nam-4', group: 'day', sec: 'moc', name: 'Năm thứ tư', text: 'Làm chủ trọ tròn bốn năm, Cô Ba về thăm.' },
    { id: 'd-giu-nha', group: 'day', sec: 'moc', name: 'Giữ nhà cho Cô Ba', text: 'Anh Quân trả giá cao mà vẫn không bán hẻm 47.' },
    { id: 'd-suyt-ban', group: 'day', sec: 'moc', name: 'Suýt bán', text: 'Bấm Bán hẻm 47 rồi được cả xóm can lại.', secret: true },

    // ===== Nhà mình
    // Nhà cửa
    { id: 've-nha', group: 'nha', sec: 'nha', name: 'Về nhà Cô Ba', text: 'Lần đầu về Nhà mình ở xóm Hoa Sứ.' },
    { id: 'sang-ten', group: 'nha', sec: 'nha', name: 'Sổ hồng chính chủ', text: 'Cô Ba sang tên căn nhà cho mình.' },
    { id: 'het-dot', group: 'nha', sec: 'nha', name: 'Hết dột', text: 'Sửa nhà xong, có gác lửng.' },
    { id: 'son-nha', group: 'nha', sec: 'nha', name: 'Đổi áo cho nhà', text: 'Sơn nhà một màu mình thích.' },
    { id: 'nha-pho', group: 'nha', sec: 'nha', name: 'Lên phố', text: 'Xây xong nhà phố 2 tầng.' },
    { id: 'tan-gia', group: 'nha', sec: 'nha', name: 'Tân gia rộn ràng', text: 'Làm tiệc tân gia mời người thuê qua chơi.' },
    { id: 'tu-xay', group: 'nha', sec: 'nha', name: 'Tiền tươi thóc thật', text: 'Xây nhà phố trở lên mà không vay chị Hằng đồng nào.' },
    { id: 'san-thuong', group: 'nha', sec: 'nha', name: 'Đứng trên sân thượng', text: 'Xây xong nhà 3 tầng có sân thượng.' },
    { id: 'biet-thu', group: 'nha', sec: 'nha', name: 'Biệt thự sân vườn', text: 'Mua lô đất bên cạnh, xây xong biệt thự.' },
    { id: 'thang-may', group: 'nha', sec: 'nha', name: 'Nhà có thang máy', text: 'Xây xong biệt thự siêu VIP: hầm xe, thang máy, hồ bơi vô cực.' },
    { id: 'coba-ve', group: 'nha', sec: 'nha', name: 'Cô Ba về chơi', text: 'Cô Ba về ở chơi nhà mình mấy bữa.' },

    // Hạng nhà (điểm Sang)
    { id: 'hang-gon', group: 'nha', sec: 'hang', name: 'Gọn gàng', text: 'Nhà lên hạng Gọn gàng.' },
    { id: 'hang-am', group: 'nha', sec: 'hang', name: 'Ấm cúng', text: 'Nhà lên hạng Ấm cúng.' },
    { id: 'hang-kha', group: 'nha', sec: 'hang', name: 'Khá giả', text: 'Nhà lên hạng Khá giả.' },
    { id: 'hang-sang', group: 'nha', sec: 'hang', name: 'Sang chảnh', text: 'Nhà lên hạng Sang chảnh.' },
    { id: 'dai-gia', group: 'nha', sec: 'hang', name: 'Đại gia xóm Hoa Sứ', text: 'Nhà lên hạng Siêu VIP. Cô Ba về tận nơi coi.' },

    // Đồ đạc, sân vườn
    { id: 'sam-10', group: 'nha', sec: 'do', name: 'Sắm sửa', text: 'Trong nhà có 10 món đồ.', need: 10 },
    { id: 'sam-50', group: 'nha', sec: 'do', name: 'Nhà đầy đồ', text: 'Trong nhà có 50 món đồ.', need: 50 },
    { id: 'xin-20', group: 'nha', sec: 'do', name: 'Món nào cũng xịn', text: '20 món đồ lên cấp cao nhất.', need: 20 },
    { id: 'rau-ga', group: 'nha', sec: 'do', name: 'Rau nhà trồng, trứng nhà nuôi', text: 'Có vườn rau và chuồng gà.' },
    { id: 'mai-tet', group: 'nha', sec: 'do', name: 'Mai nở đúng mùng Một', text: 'Lặt lá đúng ngày, chậu mai nở rộ đúng Tết.' },

    // Xóm Hoa Sứ
    { id: 'xom-60', group: 'nha', sec: 'xom', name: 'Hàng xóm tốt', text: 'Thân xóm đạt 60.', need: 60 },
    { id: 'xom-100', group: 'nha', sec: 'xom', name: 'Người của xóm Hoa Sứ', text: 'Thân xóm đạt 100.', need: 100 },
    { id: 'bat-trom', group: 'nha', sec: 'xom', name: 'Bắt quả tang', text: 'Bắt được trộm vô nhà.' },
    { id: 'tiktok', group: 'nha', sec: 'xom', name: 'Nhà lên xu hướng', text: 'Cho tiktoker quay clip nhà mình.' },
    { id: 'xem-bong', group: 'nha', sec: 'xom', name: 'Vô! Vô! Vô!', text: 'Mời mọi người qua nhà xem chung kết bóng đá.' },

    // Thú cưng
    { id: 'thu-1', group: 'nha', sec: 'thu', name: 'Có bạn nhỏ', text: 'Nuôi con thú cưng đầu tiên.' },
    { id: 'than-100', group: 'nha', sec: 'thu', name: 'Bạn thân bốn chân', text: 'Một con thú cưng thân với mình 100.', need: 100 },
    { id: 'du-bo', group: 'nha', sec: 'thu', name: 'Chó mèo chim đủ cả', text: 'Nuôi cùng lúc mèo, chó và chim.' },
    { id: 'thi-chim', group: 'nha', sec: 'thu', name: 'Chim nhà lửa ghê', text: 'Thắng giải hội thi chim với ông Tám.' },
    { id: 'meo-de', group: 'nha', sec: 'thu', name: 'Nhà toàn mèo', text: 'Mèo đẻ, giữ lại nuôi hết mấy bé.' },
    { id: 'ba-chin', group: 'nha', sec: 'thu', name: 'Bà Chín giữ giùm', text: 'Gửi một bé thú cưng cho bà Chín nuôi giùm.' },
    { id: 'tu-do', group: 'nha', sec: 'thu', name: 'Bốn mùa thay đồ', text: 'Một bé thú cưng có đủ 4 món đồ theo mùa.' },
    { id: 'so-5', group: 'nha', sec: 'thu', name: 'Sổ dày dần', text: 'Sổ thú cưng có 5 loài từng nuôi.', need: 5 },
    { id: 'so-10', group: 'nha', sec: 'thu', name: 'Nhà thú cưng', text: 'Sổ thú cưng có 10 loài từng nuôi.', need: 10 },
    { id: 'so-du', group: 'nha', sec: 'thu', name: 'Đủ cả sổ', text: 'Nuôi đủ hết 23 loài trong Sổ thú cưng.', need: 23 },
    { id: 'vet-hu', group: 'nha', sec: 'thu', name: 'Một hai ba dô!', text: 'Để con vẹt nói bậy cho vui.', secret: true },

    // Xe cộ
    { id: 'xe-moi', group: 'nha', sec: 'xe', name: 'Xe mới cáu', text: 'Mua chiếc xe máy mới.' },
    { id: 'bien-dep', group: 'nha', sec: 'xe', name: 'Biển số đẹp', text: 'Giữ được một biển số đẹp.' },
    { id: 'oto', group: 'nha', sec: 'xe', name: 'Lên đời bốn bánh', text: 'Mua chiếc ô tô đầu tiên.' },
    { id: 'ham-4', group: 'nha', sec: 'xe', name: 'Hầm đầy xe', text: 'Có 4 chiếc ô tô cùng lúc.', need: 4 },

    // Người làm
    { id: 'nguoi-1', group: 'nha', sec: 'nguoi', name: 'Có người phụ', text: 'Thuê người làm đầu tiên.' },
    { id: 'nguoi-4', group: 'nha', sec: 'nguoi', name: 'Cả đội phục vụ', text: 'Thuê đủ dì Hai, chú Sáu, anh Tài, chú Hùng.', need: 4 },
  ],

  pop: 'Thành tựu mới',
  empty: 'Chưa có thành tựu nào. Cho thuê phòng đầu tiên là có liền!',
};
