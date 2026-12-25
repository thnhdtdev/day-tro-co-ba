// Tìm người làm (KICH-BAN-TUYEN-NGUOI.md). Logic: js/systems/hire.js. Bảng: js/ui/hire-panel.js.
//   Áp cho người trông tiệm tạp hoá (data/shop.js staff, từ tiệm cấp 2) và 4 người làm dãy trọ Chương 3 (data/staff.js roles).
//   roles     vị trí: id, name, known (người quen ★ tới trước lần đầu tìm; không có thì thôi), ages [từ, tới], type (kiểu ngoại hình data/looks.js byType), gear,
//             quan: người làm quán theo khu (mã 'q-…', js/systems/quan-staff.js) · cafe: người làm cà phê sách (mã 'c-…', js/systems/cafe-staff.js)
//             cantin: người làm căn tin văn phòng (mã 'v-…', js/systems/cantin-staff.js) · oc: người làm quán ốc chú Hai (mã 'o-…', js/systems/oc-staff.js)
//   tiers     bậc tay nghề: eff nhân tác dụng, wage nhân lương đòi, trait khả năng có nét riêng
//   channels  kênh tìm: cost, n người tới, days [sớm, muộn] (ngày tới sau khi tìm), odds tỉ lệ bậc [Tập sự, Lành, Giỏi, Cao thủ], ch mở từ chương
//             quenHood: uy tín khu phố từ chừng này thì nhờ người quen ra thêm 1 người · nhomRep: danh tiếng từ chừng này thì đăng nhóm dời 5 điểm Tập sự sang Giỏi
//   wait      người xin việc đợi chừng này ngày, không ai gặp thì về
//   haggle    trả giá −pct: yes khả năng chịu vui vẻ; không chịu thì stay khả năng vẫn làm mà hơi buồn (sour), còn lại bỏ về
//   traits    nét riêng: roles (vị trí có được, 'all' = mọi vị trí), text (hiện trong thẻ). Tác dụng làm ở Bước 3.
//   vibes     cảm giác lúc phỏng vấn theo tính cách thật; mo (khả năng mo) thì hiện câu khó đoán
//   intro     câu tự giới thiệu theo vị trí ({toi} = cách xưng)
// Bước 3 (tác dụng theo bậc + lên tay nghề):
//   grow      làm đủ months[tính cách] tháng (tính từ lúc nhận / lần lên bậc trước) thì lên một bậc, xin tăng lương (tn-len-bac):
//             lương đang trả + share × chênh lương thường hai bậc (tự dạy lên rẻ hơn thuê người giỏi sẵn), ít nhất raise × lương đang trả. Từ chối: quit khả năng cuối tháng nghỉ (sourQuit nếu đang buồn)
//   sour      người bị trả giá mà vẫn làm (hơi buồn): mỗi tháng monthly khả năng cuối tháng nghỉ, hết buồn sau months tháng hoặc khi lên lương
//   study     tn-hoc-nghe: Tập sự làm đủ after tháng, chance mỗi tháng xin tiền học cost, cho thì lên bậc sớm cut tháng (mỗi người một lần)
//   poach     tn-bi-gianh: Trọ Xanh đang cạnh tranh, người bậc từ minTier làm từ minMonths tháng, chance mỗi tháng (mỗi người một lần);
//             chú Hai trả offer × lương; giữ: tăng raise; nói chuyện: làm từ talkMonths tháng thì talkStay ở lại, chưa thì talkStayNew
//   refer     tn-gioi-thieu: nhờ người quen mà uy tín khu phố từ hood, chance chú Bảy dắt cháu tới (mỗi vị trí một lần); nhận liền thân chú +close,
//             cho về / để cháu đợi rồi về thì thân −sulk
//   fx        nét riêng: foreign (người xem nước ngoài chịu giá ×), haggle (khách tiệm mặc cả ×), hood (quen hẻm: uy tín khu phố + khi nhận),
//             picky (sạch sẽ quá mức: người khó tính +), electric (biết sửa điện: hư mấy món này sửa không tốn tiền)
//   shop      người trông tiệm từ bậc patienceFrom: khách chịu chờ lâu hơn × patience
DTC.data.hire = {
  roles: [
    { id: 'tiem', name: 'Trông tiệm', known: 'ngan', ages: [17, 45], type: 'sinh-vien', gear: [] },
    { id: 'quanly', name: 'Quản lý', known: 'phat', ages: [26, 50], type: 'van-phong', gear: ['cap-tap'] },
    { id: 'tho', name: 'Thợ sửa', known: 'bon', ages: [24, 62], type: 'cong-nhan', gear: [] },
    { id: 'don', name: 'Dọn vệ sinh', known: 'ut', ages: [24, 60], type: 'gia-dinh', gear: [] },
    { id: 'baove', name: 'Bảo vệ đêm', known: 'khanh', ages: [22, 55], type: 'cong-nhan', gear: [] },
    // Quán cơm KCN (KICH-BAN-QUAN.md Bước 2, js/systems/quan-staff.js): mã bắt đầu 'q-'. Lương, tác dụng ở data/quan.js staff.
    { id: 'q-muc', name: 'Phụ bếp', ages: [20, 55], type: 'cong-nhan', gear: [], quan: true },
    { id: 'q-thu', name: 'Thu ngân', ages: [18, 45], type: 'sinh-vien', gear: [], quan: true },
    { id: 'q-don', name: 'Dọn rửa', ages: [22, 60], type: 'gia-dinh', gear: [], quan: true },
    // Cà phê sách Làng ĐH (KICH-BAN-QUAN.md Bước 6C, js/systems/cafe-staff.js): mã bắt đầu 'c-'. Lương, tác dụng ở data/cafe.js staff.
    { id: 'c-thu', name: 'Thu ngân', ages: [18, 28], type: 'sinh-vien', gear: [], cafe: true },
    { id: 'c-pha', name: 'Pha chế', ages: [19, 32], type: 'sinh-vien', gear: [], cafe: true },
    { id: 'c-phuc', name: 'Phục vụ', ages: [18, 26], type: 'sinh-vien', gear: [], cafe: true },
    { id: 'c-don', name: 'Dọn bàn', ages: [20, 55], type: 'gia-dinh', gear: [], cafe: true },
    // Căn tin văn phòng Phố TT (KICH-BAN-QUAN.md Bước 7C, js/systems/cantin-staff.js): mã bắt đầu 'v-'. Lương, tác dụng ở data/cantin.js staff.
    { id: 'v-thu', name: 'Thu ngân', ages: [19, 32], type: 'van-phong', gear: [], cantin: true },
    { id: 'v-bar', name: 'Barista', ages: [20, 34], type: 'sinh-vien', gear: [], cantin: true },
    { id: 'v-bep', name: 'Bếp', ages: [24, 52], type: 'cong-nhan', gear: [], cantin: true },
    { id: 'v-don', name: 'Dọn + đóng gói', ages: [20, 55], type: 'gia-dinh', gear: [], cantin: true },
    { id: 'v-rbar', name: 'Pha chế sân thượng', ages: [21, 34], type: 'nghe-si', gear: [], cantin: true },
    { id: 'v-rphuc', name: 'Phục vụ sân thượng', ages: [19, 30], type: 'sinh-vien', gear: [], cantin: true },
    { id: 'v-rnuong', name: 'Đứng bếp nướng', ages: [22, 50], type: 'cong-nhan', gear: [], cantin: true },
    // Quán ốc chú Hai trước Trọ Xanh (KICH-BAN-QUAN-OC.md Bước 3, js/systems/oc-staff.js): mã bắt đầu 'o-'. Lương, tác dụng ở data/oc.js staff.
    { id: 'o-ban', name: 'Chạy bàn', ages: [18, 30], type: 'sinh-vien', gear: [], oc: true },
    { id: 'o-don', name: 'Dọn rửa', ages: [20, 55], type: 'gia-dinh', gear: [], oc: true },
    { id: 'o-nuong', name: 'Đứng lò', ages: [22, 50], type: 'cong-nhan', gear: [], oc: true },
    { id: 'o-bep', name: 'Phụ bếp', ages: [24, 55], type: 'cong-nhan', gear: [], oc: true },
  ],
  tiers: [
    { name: 'Tập sự', star: 1, eff: 0.7, wage: 0.7, trait: 0 },
    { name: 'Lành nghề', star: 2, eff: 1, wage: 1, trait: 0.15 },
    { name: 'Giỏi', star: 3, eff: 1.3, wage: 1.4, trait: 0.5 },
    { name: 'Cao thủ', star: 4, eff: 1.6, wage: 1.9, trait: 1 },
  ],
  channels: [
    { id: 'quen', name: 'Nhờ người quen', cost: 0, n: 1, days: [3, 5], odds: [60, 35, 5, 0], quenHood: 70,
      note: 'Cô Tư, chú Bảy hỏi giùm trong hẻm. Không tốn tiền mà chậm, đa số mới vô nghề.', did: 'Đã nhờ người quen hỏi giùm' },
    { id: 'giay', name: 'Dán giấy cột điện', cost: 200000, n: 2, days: [1, 3], odds: [45, 40, 13, 2],
      note: 'Dán giấy “Cần người” ở đầu hẻm.', did: 'Đã dán giấy ở cột điện' },
    { id: 'nhom', name: 'Đăng nhóm tìm việc', cost: 500000, n: 3, days: [1, 2], odds: [30, 45, 20, 5], nhomRep: 4,
      note: 'Đăng lên nhóm tìm việc quận. Nhiều người hỏi, có người giỏi.', did: 'Đã đăng nhóm tìm việc' },
    { id: 'trungtam', name: 'Trung tâm giới thiệu việc làm', cost: 1500000, n: 2, days: [1, 1], odds: [0, 40, 45, 15], ch: 2,
      note: 'Trung tâm lọc sẵn: không có người mới vô nghề, sáng mai có người tới.', did: 'Đã nhờ trung tâm giới thiệu' },
  ],
  wait: 2,
  haggle: { pct: 0.1, yes: 0.5, stay: 0.5 },
  traits: [
    { id: 'tieng-anh', name: 'Nói tiếng Anh', roles: ['quanly'], text: 'Người xem nước ngoài chịu giá cao hơn chút' },
    { id: 'sua-dien', name: 'Biết sửa điện', roles: ['tho'], text: 'Bóng đèn, quạt hư tự sửa không tốn tiền' },
    { id: 'quen-hem', name: 'Quen hẻm', roles: ['tiem', 'quanly', 'tho', 'don', 'baove'], text: 'Người trong hẻm quý, nhận vô là khu phố khen' },
    { id: 'kheo-mieng', name: 'Khéo miệng', roles: ['tiem'], text: 'Khách ít mặc cả hơn' },
    { id: 'xe-may', name: 'Có xe máy', roles: ['tiem'], text: 'Tự chạy đi lấy hàng, giao ngay trong đêm' },
    { id: 'sach-qua', name: 'Sạch sẽ quá mức', roles: ['don'], text: 'Người khó tính cũng ưng' },
    { id: 'thinh-ngu', name: 'Thính ngủ', roles: ['baove'], text: 'Không bao giờ ngủ gật' },
    { id: 'tay-nhanh', name: 'Tay chân lanh lẹ', roles: ['q-muc', 'q-thu', 'q-don', 'c-thu', 'c-pha', 'c-phuc', 'c-don', 'v-thu', 'v-bar', 'v-bep', 'v-don', 'v-rbar', 'v-rphuc', 'v-rnuong', 'o-ban', 'o-don', 'o-nuong', 'o-bep'], text: 'Làm nhanh hơn hẳn người khác' },
    { id: 'de-thuong', name: 'Dễ thương', roles: ['c-phuc'], text: 'Nhắc khéo khách ngồi lâu mà ít ai bực' },
  ],
  vibes: {
    mo: 0.3,
    cham: ['Tới sớm hơn hẹn mười phút', 'Hỏi kỹ giờ giấc, việc làm', 'Có vẻ siêng', 'Tay chân lanh lẹ'],
    thuong: ['Nói chuyện vừa phải', 'Có vẻ hiền', 'Trả lời đàng hoàng', 'Ăn mặc gọn gàng'],
    bieng: ['Hơi lờ đờ', 'Ngáp hai lần lúc nói chuyện', 'Hỏi lương trước khi hỏi việc', 'Đi trễ, nói kẹt xe'],
    khoDoan: ['Ít nói, khó đoán', 'Nói nhiều, chưa biết làm sao', 'Cười hoài, khó đoán', 'Mặt lạnh, khó đoán'],
  },
  intro: {
    tiem: ['{Toi} tính tiền nhanh lắm, từng làm ở tiệm tạp hoá đầu chợ.', '{Toi} đang kiếm việc gần nhà, đứng quầy cả ngày cũng được.', 'Bán hàng {toi} quen rồi, khách nào {toi} cũng nhớ mặt.',
      '{Toi} từng đứng quầy cửa hàng tiện lợi, ca đêm cũng làm.', 'Nhà {toi} ở hẻm bên, đi bộ qua là tới.', '{Toi} tính nhẩm giỏi, khỏi cần máy tính.'],
    quanly: ['{Toi} từng làm lễ tân khách sạn, giấy tờ hợp đồng rành lắm.', 'Khách tới xem phòng cứ để {toi} tiếp, {toi} nói chuyện được.', '{Toi} quản lý nhà trọ cho người quen hai năm rồi.',
      '{Toi} làm môi giới nhà đất, khách thuê phòng {toi} quen nhiều.', 'Sổ sách thu chi {toi} ghi kỹ từng đồng.'],
    tho: ['Ống nước, ổ khoá, bóng đèn, {toi} làm được hết.', '{Toi} theo thợ xây mấy năm, sửa vặt là nghề.', 'Hư gì cứ kêu, {toi} có đủ đồ nghề.',
      '{Toi} làm thợ điện nước cho chung cư bên quận 7.', 'Cái gì hư {toi} nhìn là biết bệnh.'],
    don: ['Sáng {toi} tới sớm, quét dọn sạch bong.', '{Toi} dọn nhà cho mấy toà văn phòng rồi.', 'Siêng dọn lắm, thấy dơ là {toi} chịu không nổi.',
      '{Toi} làm tạp vụ trường học mười năm.', 'Lau chùi {toi} kỹ lắm, góc nào cũng tới.'],
    'q-muc': ['{Toi} phụ bếp quán cơm tấm ba năm rồi.', 'Múc cơm, chiên trứng {toi} làm lẹ lắm.', '{Toi} từng nấu bếp ăn công nhân cho xưởng may.',
      'Trưa đông cỡ nào {toi} cũng múc kịp.', '{Toi} theo mẹ bán cơm từ nhỏ.'],
    'q-thu': ['{Toi} tính tiền nhanh, thối tiền không bao giờ lộn.', '{Toi} từng đứng quầy căn tin trường.', 'Quét mã, tiền mặt gì {toi} cũng rành.',
      '{Toi} nhớ mặt khách quen giỏi lắm.', '{Toi} làm thu ngân siêu thị mini hai năm.'],
    'q-don': ['Bàn dơ là {toi} dọn liền, không để khách chờ.', '{Toi} rửa chén cho quán nhậu mấy năm rồi.', 'Quét, lau, rửa gì {toi} cũng làm được.',
      '{Toi} siêng lắm, thấy rác là nhặt liền.', '{Toi} làm tạp vụ bếp ăn công ty.'],
    'c-thu': ['{Toi} đứng quầy order quán trà sữa một năm rồi.', 'Khách gọi món {toi} nhập máy nhanh, không lộn ly nào.', 'Tiền mặt, quét mã {toi} rành hết.',
      '{Toi} nhớ món quen của từng khách luôn.', '{Toi} đang học kế toán, tính tiền là nghề rồi.'],
    'c-pha': ['{Toi} pha chế ở quán cà phê đầu trường hai năm.', 'Cà phê, trà sữa, sinh tố gì {toi} cũng pha được.', '{Toi} có học lớp barista cuối tuần.',
      'Khách xếp hàng dài {toi} cũng pha kịp.', '{Toi} đang học năm ba, làm ca chiều tối được hết.'],
    'c-phuc': ['{Toi} chạy bàn quán trà sữa một năm rồi.', 'Khách gọi gì {toi} nhớ hết, khỏi ghi.', '{Toi} đang học năm hai, muốn kiếm thêm tiền trọ.',
      '{Toi} nói chuyện với khách vui vẻ lắm.', 'Bưng bê {toi} lẹ, không đổ ly nào.'],
    'c-don': ['Ly dơ là {toi} dọn liền, bàn lúc nào cũng sạch.', '{Toi} làm tạp vụ thư viện trường mấy năm.', 'Lau bàn, rửa ly {toi} làm quen tay rồi.',
      '{Toi} ở gần đây, sáng nào cũng tới sớm được.', '{Toi} siêng lắm, thấy bàn dơ là chịu không nổi.'],
    'v-thu': ['{Toi} đứng quầy chuỗi cà phê văn phòng hai năm.', 'Order đông cỡ nào {toi} nhập máy cũng kịp, không lộn đơn.', 'Thẻ, quét mã, ví điện tử {toi} rành hết.',
      '{Toi} nói tiếng Anh được, khách nước ngoài khỏi lo.', '{Toi} nhớ món quen của khách văn phòng giỏi lắm.'],
    'v-bar': ['{Toi} có chứng chỉ barista, từng làm chuỗi cà phê lớn.', 'Latte, cappuccino, vẽ hình trên ly {toi} làm được hết.', 'Sáng đông khách {toi} pha liền tay không cần nghỉ.',
      '{Toi} canh máy pha kỹ, ly nào cũng đều vị.', '{Toi} pha cho quán ở toà văn phòng bên quận 1 ba năm.'],
    'v-bep': ['{Toi} nấu bếp ăn công ty năm năm rồi.', 'Cơm văn phòng, mì Ý, salad gì {toi} cũng làm được.', 'Trưa trăm phần {toi} vẫn ra món kịp.',
      '{Toi} giữ bếp sạch lắm, kiểm tra vệ sinh là khỏi lo.', '{Toi} từng phụ bếp nhà hàng Ý.'],
    'v-don': ['Hộp, ly dơ là {toi} dọn liền, bàn lúc nào cũng sạch.', '{Toi} làm tạp vụ toà văn phòng mấy năm.', 'Đóng gói đơn mang đi {toi} làm nhanh, kín, không đổ.',
      '{Toi} ở gần đây, sáng nào cũng tới sớm được.', '{Toi} siêng lắm, thấy bàn dơ là chịu không nổi.'],
    'v-rbar': ['{Toi} đứng quầy bar rooftop bên quận 1 hai năm.', 'Cocktail, mocktail, tháp bia {toi} pha liền tay.', 'Tối đông cỡ nào {toi} cũng không lộn đơn.',
      '{Toi} biết lắc bình, tung chai cho khách xem nữa.', '{Toi} quen làm ca tối, khuya về cũng không sao.'],
    'v-rphuc': ['{Toi} đi học buổi sáng, tối rảnh làm được hết.', 'Bưng bê, dọn bàn {toi} nhanh lắm.', '{Toi} từng chạy bàn quán nhậu, đông mấy cũng chịu được.',
      '{Toi} nhà gần, tối nào cũng tới đúng giờ.', 'Thấy ly dơ trên bàn là {toi} dọn liền.'],
    'o-ban': ['{Toi} chạy bàn quán nhậu bờ kè hai năm rồi.', 'Bàn nào gọi gì {toi} nhớ hết, khỏi ghi giấy.', 'Tính tiền nhẩm {toi} nhanh lắm, không lộn đồng nào.',
      'Đông cỡ nào {toi} bưng cũng kịp, chưa làm đổ dĩa nào.', '{Toi} học buổi sáng, tối rảnh làm tới khuya được.'],
    'o-don': ['Vỏ ốc dưới đất là {toi} quét liền.', '{Toi} rửa chén cho quán ốc chợ Hồ Thị Kỷ mấy năm.', 'Bàn dơ {toi} dọn một cái là sạch bong.',
      '{Toi} ở gần đây, tối nào cũng phụ được.', 'Dọn dẹp {toi} làm quen tay rồi, không than.'],
    'o-nuong': ['{Toi} đứng lò nướng hải sản ở Vũng Tàu ba năm.', 'Sò điệp mỡ hành {toi} nướng vừa chín tới.', 'Khói than {toi} chịu được, mắt không cay.',
      'Lò đôi {toi} canh hai bên một lúc được.', '{Toi} biết ướp ốc móng tay bơ tỏi ngon lắm.'],
    'o-bep': ['{Toi} phụ bếp quán ốc đường Vĩnh Khánh bốn năm.', 'Xào me, xào dừa, rang muối {toi} làm được hết.', 'Chú Hai mệt thì {toi} đứng chảo thay được.',
      'Lửa lớn chảo nặng {toi} cầm cả tối không mỏi.', '{Toi} nêm nếm theo khẩu vị quán, khách khó nhận ra.'],
    'v-rnuong': ['{Toi} đứng lò nướng quán ốc năm năm rồi.', 'Xiên nướng, lẩu thái {toi} nêm vừa ăn lắm.', 'Than hay bếp điện {toi} canh lửa đều tay.',
      'Khói bụi {toi} chịu được, không than.', '{Toi} ướp thịt nướng ngon, khách ăn là gọi thêm.'],
    baove: ['Đêm {toi} thức quen rồi, canh cổng kỹ lắm.', '{Toi} từng làm bảo vệ siêu thị.', 'Có {toi} ở cổng, trộm không dám ghé.',
      '{Toi} trực đêm bãi giữ xe ba năm.', '{Toi} ngủ ngày quen rồi, đêm tỉnh như sáo.'],
  },
  hire: {
    tiem: '“Dạ {toi} đứng quầy liền nha. Khách tới {toi} tính tiền cho.”',
    quanly: '“Dạ chào anh chủ. Khách tới xem phòng cứ để {toi} tiếp.”',
    tho: '“Hư gì cứ kêu {toi}. Khỏi gọi thợ ngoài.”',
    don: '“Mai {toi} tới sớm quét dọn, hành lang sạch bóng.”',
    baove: '“Ban đêm để {toi} canh. Anh chủ ngủ ngon.”',
    'q-muc': '“Dạ {toi} vô tủ cơm liền. Khách tới {toi} múc cho.”',
    'q-thu': '“Dạ {toi} đứng quầy. Khách ăn xong {toi} tính tiền.”',
    'q-don': '“Bàn dơ, rác dưới sàn cứ để {toi} lo.”',
    'c-thu': '“Dạ {toi} đứng máy tính tiền. Khách gọi món cứ để {toi}.”',
    'c-pha': '“Dạ {toi} vô quầy liền. Khách trả tiền rồi {toi} pha cho.”',
    'c-phuc': '“Khách gọi thêm cứ để {toi} bưng ra.”',
    'c-don': '“Ly dơ trên bàn cứ để {toi} dọn.”',
    'v-thu': '“Dạ {toi} đứng máy tính tiền. Khách order cứ để {toi}.”',
    'v-bar': '“Dạ {toi} vô máy pha liền. Khách trả tiền rồi {toi} làm món.”',
    'v-bep': '“Dạ {toi} vô bếp. Đơn có cơm, mì cứ để {toi}.”',
    'v-don': '“Bàn dơ, đóng gói mang đi cứ để {toi} lo.”',
    'v-rbar': '“Dạ {toi} lên quầy bar sân thượng liền. Tối khách tới cứ để {toi} pha.”',
    'v-rphuc': '“Ly, dĩa trên bàn với lan can cứ để {toi} dọn.”',
    'v-rnuong': '“Dạ {toi} đứng bếp nướng. Xiên que cứ để {toi} canh lửa.”',
    'o-ban': '“Dạ {toi} chạy bàn liền. Dĩa ra là {toi} bưng, bàn nào kêu tính tiền {toi} tính.”',
    'o-don': '“Bàn dơ, vỏ ốc dưới đất cứ để {toi} lo.”',
    'o-nuong': '“Dạ {toi} đứng lò. Sò điệp, móng tay cứ để {toi} nướng.”',
    'o-bep': '“Dạ {toi} đứng chảo phụ chú Hai. Bữa nào chú mệt {toi} lo hết.”',
  },
  fire: {
    tiem: '“Dạ, cảm ơn anh chủ thời gian qua. Có cần cứ gọi {toi}.”',
    quanly: '“Sổ sách {toi} để trên bàn. Cảm ơn anh chủ thời gian qua.”',
    tho: '“Có hư gì cứ gọi {toi} nghen.”',
    don: '“Nhớ quét hành lang thường xuyên nha.”',
    baove: '“Nhớ khoá cổng kỹ nha anh chủ.”',
    'q-muc': '“Cảm ơn anh chủ. Nhớ nấu cơm sớm nha.”',
    'q-thu': '“Tiền thối {toi} để trong hộc tủ. Cảm ơn anh chủ.”',
    'q-don': '“Nhớ quét quán thường xuyên nha anh chủ.”',
    'c-thu': '“Tiền thối {toi} để trong hộc máy. Cảm ơn anh chủ.”',
    'c-pha': '“Công thức pha {toi} ghi trong sổ ở quầy. Cảm ơn anh chủ.”',
    'c-phuc': '“Cảm ơn anh chủ. Bữa nào {toi} ghé uống nước.”',
    'c-don': '“Nhớ dọn ly thường xuyên nha anh chủ.”',
    'v-thu': '“Sổ ca {toi} để trong hộc máy tính tiền. Cảm ơn anh chủ.”',
    'v-bar': '“Công thức pha {toi} dán trên máy. Cảm ơn anh chủ.”',
    'v-bep': '“Nhớ chùi bếp thường xuyên nha anh chủ.”',
    'v-don': '“Nhớ dọn bàn thường xuyên, khách văn phòng khó lắm.”',
    'v-rbar': '“Công thức pha {toi} ghi trong sổ ở quầy bar. Cảm ơn anh chủ.”',
    'v-rphuc': '“Cảm ơn anh chủ. Bữa nào {toi} lên sân thượng ngồi chơi.”',
    'v-rnuong': '“Nhớ chùi vỉ nướng thường xuyên nha anh chủ.”',
    'o-ban': '“Cảm ơn anh chủ. Bữa nào {toi} ghé ăn ốc.”',
    'o-don': '“Nhớ quét vỏ ốc thường xuyên nha anh chủ.”',
    'o-nuong': '“Nhớ canh than đừng để tắt nha anh chủ.”',
    'o-bep': '“Nhắc chú Hai giữ sức nha anh chủ.”',
  },
  leave: '{Ten} đợi không ai gặp, về rồi.',

  grow: { months: { cham: 4, thuong: 6, bieng: 9 }, raise: 1.1, share: 0.5, quit: 0.3, sourQuit: 0.5 },
  sour: { monthly: 0.05, months: 6 },
  study: { after: 2, chance: 0.5, cost: 1000000, cut: 2 },
  poach: { minTier: 2, minMonths: 2, chance: 0.15, offer: 1.3, raise: 0.2, talkMonths: 6, talkStay: 0.8, talkStayNew: 0.3 },
  refer: { hood: 50, chance: 0.5, close: 5, sulk: 3 },
  // Người quen cũ (KICH-BAN-BAN-DAY.md Bước 3): bán dãy thì người làm quán khu đó nghỉ, nhớ trong data/props.js sell.oldKeep tháng.
  //   Có quán (khu nào cũng được) có vị trí cùng loại việc đang trống thì họ tự tới xin trước, giữ bậc; đợi wait ngày.
  //   kind: loại việc từng vị trí · near: loại gần nhau (không có cùng loại thì nhận loại gần)
  old: {
    wait: 3,
    kind: { 'q-muc': 'lam', 'c-pha': 'lam', 'v-bar': 'lam', 'v-rbar': 'lam', 'o-bep': 'lam', 'v-bep': 'bep', 'v-rnuong': 'bep', 'o-nuong': 'bep',
      'q-thu': 'thu', 'c-thu': 'thu', 'v-thu': 'thu', 'c-phuc': 'phuc', 'v-rphuc': 'phuc', 'o-ban': 'phuc',
      'q-don': 'don', 'c-don': 'don', 'v-don': 'don', 'o-don': 'don' },
    near: { lam: ['bep'], bep: ['lam'], thu: ['phuc'], phuc: ['thu'], don: [] },
    intro: 'Dạ {toi} là {ten}, hồi trước làm {viecCu} ở {quanCu} của mình đó. Nghe mở quán mới, {toi} xin theo làm tiếp.',
  },
  fx: { foreign: 1.05, haggle: 0.5, hood: 3, picky: 1, electric: ['bong-den', 'quat'] },
  shop: { patienceFrom: 2, patience: 1.2 },
};

// ----- Tình huống tìm người / người làm (js/systems/hire.js tự hẹn). face 'tn' = chân dung người đang nói tới -----
//   Chữ: {tn:ten|Ten|toi|viec|lam|bac|sao|moi|cu|thang|gia|giu|hoc} (lam: 'trông tiệm' / 'làm quản lý'…). Thao tác: { tn: 'up' | 'noUp' | 'hoc' | 'noHoc' | 'giu' | 'noiChuyen' | 'thaDi' | 'nhanChau' | 'xemDa' }
DTC.data.situations.push(
  {
    id: 'tn-len-bac', face: 'tn', title: 'Người làm lên tay nghề', who: 'none', scheduled: true, deadline: 3,
    say: '{tn:Ten} {tn:lam} được {tn:thang} tháng, tay nghề lên hẳn: giờ là {tn:sao} {tn:bac}. {tn:Ten} xin tăng lương lên {tn:moi} một tháng (đang {tn:cu}).',
    choices: [
      { label: 'Đồng ý, lên {tn:moi}', effects: [{ tn: 'up' }], result: '{tn:Ten} mừng ra mặt: “Cảm ơn anh chủ, {tn:toi} làm hết sức luôn!”' },
      { label: 'Giữ lương cũ', lazy: true, effects: [{ tn: 'noUp' }], result: '' },
    ],
  },
  {
    id: 'tn-hoc-nghe', face: 'tn', title: 'Xin đi học thêm', who: 'none', scheduled: true, deadline: 3,
    say: '{tn:Ten} gãi đầu: “Anh chủ ơi, buổi tối cho {tn:toi} đi học thêm lớp nghề nha. Học phí {tn:hoc}, anh chủ phụ giùm được không? Học xong làm giỏi hơn liền.”',
    choices: [
      { label: 'Phụ {tn:hoc} tiền học', effects: [{ tn: 'hoc' }], result: '{tn:Ten} cầm tiền đi đăng ký liền. Chắc lên tay nghề sớm hơn hai tháng.' },
      { label: 'Thôi, tự học đi', lazy: true, effects: [{ tn: 'noHoc' }], result: '{tn:Ten} gật đầu, hơi tiếc. Vẫn làm như thường.' },
    ],
  },
  {
    id: 'tn-bi-gianh', face: 'tn', title: 'Chú Hai rủ người làm', who: 'none', scheduled: true, deadline: 3,
    say: 'Cô Tư chạy qua nói nhỏ: “Chú Hai bên Trọ Xanh rủ {tn:ten} qua làm, trả {tn:gia} một tháng đó con!” {tn:Ten} đứng gãi đầu, chưa biết tính sao.',
    choices: [
      { label: 'Tăng lương lên {tn:giu} để giữ', effects: [{ tn: 'giu' }], result: '{tn:Ten} cười: “Vậy {tn:toi} ở lại với anh chủ.”' },
      { label: 'Nói chuyện tình nghĩa', lazy: true, effects: [{ tn: 'noiChuyen' }], result: '' },
      { label: 'Để đi', effects: [{ tn: 'thaDi' }], result: '{tn:Ten} dọn đồ qua Trọ Xanh. Việc {tn:viec} trống rồi, phải tìm người mới.' },
    ],
  },
  {
    id: 'tn-gioi-thieu', face: 'chuBay', title: 'Chú Bảy giới thiệu cháu', who: 'none', scheduled: true, deadline: 2,
    say: 'Chú Bảy dắt {tn:ten} tới: “Cháu chú đó, siêng lắm. Con đang kiếm người {tn:viec} thì nhận giùm chú nha.” ({tn:sao} {tn:bac}, đòi {tn:moi} một tháng)',
    choices: [
      { label: 'Nhận liền ({tn:moi})', effects: [{ tn: 'nhanChau' }], result: 'Chú Bảy vỗ vai: “Được! Có gì chú lo.” (Thân chú Bảy +5)' },
      { label: 'Để con nói chuyện đã', lazy: true, effects: [{ tn: 'xemDa' }], result: '“Ừ, con cứ nói chuyện với nó.” {tn:Ten} đứng chờ ở cổng. Không nhận thì chắc chú hơi buồn.' },
    ],
  },
);
