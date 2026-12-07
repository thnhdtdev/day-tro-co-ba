// 4 chương của V2 (KICH-BAN-V2.md, mục "Cấu trúc 4 chương"). js/systems/chapters.js đọc file này.
//   months        chương dài bao nhiêu tháng (Chương 1 = V1: kết thúc khi trả xong nợ)
//   debtPerMonth  mỗi cuối tháng trả ngân hàng bắt buộc bao nhiêu
//   unlocks       mở tính năng gì (các hệ thống hỏi DTC.Chapters.has('...')):
//                   xayTang  xây tầng 2 · types2 / traits2  kiểu người, nét riêng mới
//                   hopDong  hợp đồng 6/12 tháng · dienNuoc  điện nước theo đồng hồ · cuocDoi  người thuê có cuộc đời (life.js)
//                   dacBiet  người đặc biệt có chuỗi chuyện riêng (specials.js, data/specials.js)
//                   khuPho  khu phố hẻm 47: cô Tư, anh Sơn, chú Bảy, uy tín khu phố (hood.js, data/hood.js)
//   goals         mục tiêu chương: id do chapters.js kiểm tra (đạt hết thì nhận thưởng cuối chương)
//   reward        thưởng khi đạt hết mục tiêu
//   intro / outro Cô Ba gọi lúc vào chương / hết chương
//   soon          chưa làm (Bước 7, 8): tới đây thì chơi tiếp tự do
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
  { n: 3, name: 'Metro về hẻm', months: 12, debtPerMonth: 6000000, unlocks: [], soon: true },
  { n: 4, name: 'Dãy thứ hai', months: 12, debtPerMonth: 7500000, unlocks: [], soon: true },
];
