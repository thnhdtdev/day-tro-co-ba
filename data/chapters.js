// 4 chương của V2 (KICH-BAN-V2.md, mục "Cấu trúc 4 chương"). js/systems/chapters.js đọc file này.
//   months        chương dài bao nhiêu tháng (Chương 1 = V1: kết thúc khi trả xong nợ)
//   debtPerMonth  mỗi cuối tháng trả ngân hàng bắt buộc bao nhiêu
//   unlocks       mở tính năng gì (các hệ thống hỏi DTC.Chapters.has('...')):
//                   xayTang  xây tầng 2 · types2 / traits2  kiểu người, nét riêng mới
//                   hopDong  hợp đồng 6/12 tháng · dienNuoc  điện nước theo đồng hồ · cuocDoi  người thuê có cuộc đời (life.js)
//                   dacBiet  người đặc biệt có chuỗi chuyện riêng (specials.js, data/specials.js)
//                   khuPho  khu phố hẻm 47: cô Tư, anh Sơn, chú Bảy, uy tín khu phố (hood.js, data/hood.js)
//                   metro  Chương 3: metro thi công / chạy, tình huống 'mt-…', tuyến metro trên cảnh (events.js, metro-scene.js)
//                   banDo  Chương 4: Bản đồ (js/ui/map.js) · day2  sang lại dãy thứ hai (js/systems/branch.js, data/props.js sale)
//   goals         mục tiêu chương: id do chapters.js kiểm tra (đạt hết thì nhận thưởng cuối chương)
//   reward        thưởng khi đạt hết mục tiêu
//   intro / outro Cô Ba gọi lúc vào chương / hết chương
//   soon          chưa làm: tới đây thì chơi tiếp tự do (ván đã xong chương trước mà chương sau mới mở: đầu tháng sau vào luôn)
DTC.data.chapters = [
  {
    n: 1, name: 'Về tiếp quản', months: 12, debtPerMonth: 5000000, unlocks: [],
    goalText: 'Trả 60 triệu Cô Ba nợ',
  },
  {
    n: 2, name: 'Lên tầng', months: 12, debtPerMonth: 5000000,
    unlocks: ['xayTang', 'types2', 'traits2', 'hopDong', 'dienNuoc', 'cuocDoi', 'dacBiet', 'khuPho', 'kiot'],
    goals: [
      { id: 'tang2', text: 'Xây xong tầng 2' },
      { id: 'full', text: 'Lấp đầy cả dãy' },
      { id: 'rep', text: 'Giữ từ 3,5 sao', at: 3.5 },
    ],
    reward: 10000000,
    intro: [
      'Con ơi, năm mới rồi! Nợ cũ hết, giờ mình tính chuyện lớn hơn nha.',
      'Cô tính xây thêm tầng 2 cho dãy mình. Chị Hằng ngân hàng sẽ ghé nói chuyện vay, con coi trong bảng Nâng cấp.',
      'Năm nay người tới thuê cũng đa dạng hơn: dân văn phòng, công nhân, gia đình có con nhỏ, cả người nước ngoài với dân nghệ sĩ nữa.',
      'Mà nè: từ giờ điện nước có đồng hồ riêng từng phòng, ai xài nhiêu trả nhiêu. Cho thuê thì nhớ hỏi người ta có muốn ký hợp đồng không.',
      'Con nhớ sống cho đẹp với hàng xóm trong hẻm: cô Tư (chủ tiệm tạp hoá cũ), anh Sơn cà phê, chú Bảy tổ trưởng. Muốn xây tầng phải nhờ chú Bảy ký giấy đó.',
      'Mục tiêu năm nay: xây xong tầng 2, lấp đầy phòng, giữ từ 3,5 sao. Làm được cô thưởng 10 triệu!',
    ],
    outroGood: ['Một năm rồi đó con! Tầng 2 đông nghẹt, tiếng thơm cả hẻm.', 'Cô gửi con 10 triệu thưởng nè. Giỏi lắm!'],
    outroBad: ['Một năm rồi đó con. Năm nay chưa được như ý, mà không sao.', 'Dãy trọ còn đó, người thuê còn đó. Năm sau mình làm tốt hơn nha.'],
  },
  {
    // KICH-BAN-CHUONG-3.md. Bước 1: metro thi công (BigEvents, data/events.js metro). Các bước sau thêm unlock:
    //   tang3 (Bước 3) · canHo (Bước 4) · nguoiLamDay (Bước 5) · boNoiThat, timKhach (Bước 6)
    n: 3, name: 'Metro về hẻm', months: 12, debtPerMonth: 6000000,
    unlocks: ['metro', 'tang3', 'canHo', 'nguoiLam', 'boNoiThat', 'timKhach'],
    goals: [
      { id: 'tang3', text: 'Xây xong tầng 3' },
      { id: 'quaMetro', text: 'Giữ người qua mùa metro', max: 2 },
      { id: 'troXanh', text: 'Không thua Trọ Xanh' },
      { id: 'rep', text: 'Giữ từ 4 sao', at: 4 },
    ],
    reward: 15000000,
    intro: [
      'Con ơi! Năm thứ ba rồi đó. Cô ở Đà Lạt coi tin thấy metro làm ngay đầu đường mình luôn!',
      'Sáu tháng tới bụi với ồn dữ lắm. Người thuê sẽ than, khách xem phòng cũng thưa. Con ráng giữ chân người ta nha, ai đi lúc này khó kiếm người thay.',
      'Mà qua được thì sướng: metro chạy rồi là hẻm mình hết bị chê xa. Giá phòng lên, người có tiền kéo tới.',
      'Chị Hằng nói ngân hàng cho vay xây tầng 3 đó. Tầng trên cùng view đẹp mà nóng, con tính kỹ nha. Xây lúc metro đang đào thì người ta khổ gấp đôi.',
      'Năm nay: xây xong tầng 3, giữ người qua mùa metro, đừng thua chú Hai, giữ từ 4 sao. Được hết cô thưởng 15 triệu!',
    ],
    outroGood: ['Metro chạy, tầng 3 sáng đèn, chú Hai cũng phải nể. Con giỏi quá trời!', 'Cô gửi con 15 triệu nè. Năm sau cô tính chuyện lớn hơn nữa…'],
    outroBad: ['Năm nay cực quá ha con. Bụi bặm, ồn ào, mà con vẫn giữ được dãy trọ.', 'Năm sau metro chạy rồi, mình gỡ lại.'],
  },
  {
    // KICH-BAN-CHUONG-4.md. Bước 2A: Bản đồ, đi xem ba dãy bán lại, sang lại (vay chị Hằng), sang tên, bàn giao.
    //   Các bước sau thêm unlock: chayNgam (Bước 3) · khu (Bước 4) · cotMoc (Bước 6)
    n: 4, name: 'Dãy thứ hai', months: 12, debtPerMonth: 7500000,
    unlocks: ['banDo', 'day2'],
    goals: [
      { id: 'day2', text: 'Có dãy thứ hai, lấp kín' },
      { id: 'sao2', text: 'Dãy thứ hai từ 4 sao', at: 4 },
      { id: 'rep4', text: 'Hẻm 47 vẫn từ 4 sao', at: 4 },
      { id: 'loi40', text: 'Một tháng lời 40 triệu', at: 40000000 },
    ],
    reward: 20000000,
    intro: [
      'Con ơi! Năm thứ tư rồi. Metro chạy, hẻm mình kín phòng, cô nghe cô Tư khen con quá trời.',
      'Cô tính vầy: con lo một dãy giỏi rồi, giờ thử sang thêm một dãy nữa coi. Cô có mấy chỗ quen bán lại: gần trường đại học, gần khu công nghiệp, với một dãy trên phố.',
      'Con mở Bản đồ ra, chạy qua xem từng chỗ. Xem thì không tốn gì, ưng chỗ nào thì sang lại chỗ đó.',
      'Hai dãy thì con không đứng hai nơi được. Kiếm người quản lý đàng hoàng nha con, đừng để dãy kia bơ vơ.',
      'Chị Hằng nói ngân hàng cho vay tới 150 triệu. Cuối năm cô về, coi con làm ăn sao rồi cô tính chuyện giấy tờ dãy trọ luôn.',
      'Năm nay: có dãy thứ hai và lấp kín, dãy đó từ 4 sao, hẻm mình vẫn từ 4 sao, có một tháng lời 40 triệu. Được hết cô thưởng 20 triệu!',
    ],
    outroGood: ['Bốn năm rồi đó con. Hai dãy trọ đông người, tiếng thơm hai nơi.', 'Cô gửi con 20 triệu nè. Cô tự hào về con lắm!'],
    outroBad: ['Bốn năm rồi đó con. Năm nay nhiều việc quá ha.', 'Không sao, dãy trọ còn đó, người thuê còn đó. Mình làm tiếp.'],
  },
  { n: 5, name: 'Năm thứ năm', months: 12, debtPerMonth: 7500000, unlocks: [], soon: true },
];
