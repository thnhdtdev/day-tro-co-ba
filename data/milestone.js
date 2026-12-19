// Cột mốc năm thứ 4 (Chương 4 Bước 6, KICH-BAN-CHUONG-4.md mục "Cột mốc năm thứ 4"). js/systems/milestone.js đọc file này.
// 6A: anh Quân hỏi mua dãy hẻm 47 (c4-moi-gioi tháng 6 của chương). Hẻm 47 không bán được: chỉ là lời dụ.
//   Giữ → uy tín khu phố + hood, cả dãy vui + happy · Bán → tối đó chuỗi c4-ban-hut (Cô Ba gọi video → người ở lâu nhất năn nỉ → "Thôi, con giữ")
//   · Để suy nghĩ → tháng againAt hỏi lại lần cuối (c4-moi-gioi-2), giá × raise; không trả lời thì coi như giữ, không thưởng.
//   Tình huống ở data/situations.js (c4-moi-gioi…), thao tác { mg: 'giu' | 'ban' | 'cho' | 'im' | 'coba' | 'thoi' }, chữ {mg:gia | tang | lanTruoc | nanni | dacBiet}.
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
};
