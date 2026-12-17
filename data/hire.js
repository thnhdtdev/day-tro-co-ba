// Tìm người làm (KICH-BAN-TUYEN-NGUOI.md). Logic: js/systems/hire.js. Bảng: js/ui/hire-panel.js.
//   Áp cho người trông tiệm tạp hoá (data/shop.js staff, từ tiệm cấp 2) và 4 người làm dãy trọ Chương 3 (data/staff.js roles).
//   roles     vị trí: id, name, known (người quen ★ tới trước lần đầu tìm), ages [từ, tới], type (kiểu ngoại hình data/looks.js byType), gear
//   tiers     bậc tay nghề: eff nhân tác dụng, wage nhân lương đòi, trait khả năng có nét riêng
//   channels  kênh tìm: cost, n người tới, days [sớm, muộn] (ngày tới sau khi tìm), odds tỉ lệ bậc [Tập sự, Lành, Giỏi, Cao thủ], ch mở từ chương
//             quenHood: uy tín khu phố từ chừng này thì nhờ người quen ra thêm 1 người · nhomRep: danh tiếng từ chừng này thì đăng nhóm dời 5 điểm Tập sự sang Giỏi
//   wait      người xin việc đợi chừng này ngày, không ai gặp thì về
//   haggle    trả giá −pct: yes khả năng chịu vui vẻ; không chịu thì stay khả năng vẫn làm mà hơi buồn (sour), còn lại bỏ về
//   traits    nét riêng: roles (vị trí có được, 'all' = mọi vị trí), text (hiện trong thẻ). Tác dụng làm ở Bước 3.
//   vibes     cảm giác lúc phỏng vấn theo tính cách thật; mo (khả năng mo) thì hiện câu khó đoán
//   intro     câu tự giới thiệu theo vị trí ({toi} = cách xưng)
DTC.data.hire = {
  roles: [
    { id: 'tiem', name: 'Trông tiệm', known: 'ngan', ages: [17, 45], type: 'sinh-vien', gear: [] },
    { id: 'quanly', name: 'Quản lý', known: 'phat', ages: [26, 50], type: 'van-phong', gear: ['cap-tap'] },
    { id: 'tho', name: 'Thợ sửa', known: 'bon', ages: [24, 62], type: 'cong-nhan', gear: [] },
    { id: 'don', name: 'Dọn vệ sinh', known: 'ut', ages: [24, 60], type: 'gia-dinh', gear: [] },
    { id: 'baove', name: 'Bảo vệ đêm', known: 'khanh', ages: [22, 55], type: 'cong-nhan', gear: [] },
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
    { id: 'sua-dien', name: 'Biết sửa điện', roles: ['tho'], text: 'Rành điện, khỏi lo chập điện lớn' },
    { id: 'quen-hem', name: 'Quen hẻm', roles: 'all', text: 'Người trong hẻm quý, nhận vô là khu phố khen' },
    { id: 'kheo-mieng', name: 'Khéo miệng', roles: ['tiem'], text: 'Khách ít mặc cả hơn' },
    { id: 'xe-may', name: 'Có xe máy', roles: ['tiem'], text: 'Tự chạy đi lấy hàng, giao ngay trong đêm' },
    { id: 'sach-qua', name: 'Sạch sẽ quá mức', roles: ['don'], text: 'Người khó tính cũng ưng' },
    { id: 'thinh-ngu', name: 'Thính ngủ', roles: ['baove'], text: 'Không bao giờ ngủ gật' },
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
    baove: ['Đêm {toi} thức quen rồi, canh cổng kỹ lắm.', '{Toi} từng làm bảo vệ siêu thị.', 'Có {toi} ở cổng, trộm không dám ghé.',
      '{Toi} trực đêm bãi giữ xe ba năm.', '{Toi} ngủ ngày quen rồi, đêm tỉnh như sáo.'],
  },
  hire: {
    tiem: '“Dạ {toi} đứng quầy liền nha. Khách tới {toi} tính tiền cho.”',
    quanly: '“Dạ chào anh chủ. Khách tới xem phòng cứ để {toi} tiếp.”',
    tho: '“Hư gì cứ kêu {toi}. Khỏi gọi thợ ngoài.”',
    don: '“Mai {toi} tới sớm quét dọn, hành lang sạch bóng.”',
    baove: '“Ban đêm để {toi} canh. Anh chủ ngủ ngon.”',
  },
  fire: {
    tiem: '“Dạ, cảm ơn anh chủ thời gian qua. Có cần cứ gọi {toi}.”',
    quanly: '“Sổ sách {toi} để trên bàn. Cảm ơn anh chủ thời gian qua.”',
    tho: '“Có hư gì cứ gọi {toi} nghen.”',
    don: '“Nhớ quét hành lang thường xuyên nha.”',
    baove: '“Nhớ khoá cổng kỹ nha anh chủ.”',
  },
  leave: '{Ten} đợi không ai gặp, về rồi.',
};
