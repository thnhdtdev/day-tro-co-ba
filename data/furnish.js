// Nội thất theo bộ + Tìm khách (Chương 3 Bước 6, KICH-BAN-CHUONG-3.md mục "Nội thất theo bộ", "Tìm khách (quảng cáo)").
// Logic: js/systems/furnish.js (Furnish: bộ nội thất) · js/systems/ads.js (Ads: tìm khách). Vẽ bộ: js/gfx/furnish-art.js.
//
// Bộ nội thất: mỗi phòng (hay căn hộ) một bộ, chọn trong bảng phòng. Lớp thêm, không thay dòng nâng cấp "Nội thất" cũ.
//   sets   id, name, price, likes (kiểu người được hút), note (hình). Màu giường, tường, sàn: js/gfx/furnish-art.js
//   aptMul căn hộ: giá bộ × chừng này · sellBack đổi bộ: bộ cũ bán ve chai chừng này giá đã trả · worth Tài sản tính chừng này giá đã trả
//   viewerMul người xem thuộc nhóm được hút chịu giá × · happy người ở thuộc nhóm được hút +/tháng
//   gamingWifi Gaming + wifi cấp này (mesh cả dãy): streamer thêm +1 · gamingOld hưu trí ở sát vách phòng Gaming có người: −1
DTC.data.furnish = {
  unlock: 'boNoiThat',
  // Giá tăng ~1tr mỗi bộ + thêm 4 bộ mới (17/12/2026, ý người dùng). Ván cũ: bộ đã kê giữ nguyên, tiền đã trả không đổi.
  sets: [
    { id: 'toi-gian', name: 'Tối giản', price: 3000000, likes: ['van-phong', 'nuoc-ngoai'],
      note: 'Tường ván trắng, kệ treo, tủ thấp, đèn bàn, cây trầu bà' },
    { id: 'vintage', name: 'Vintage gỗ', price: 4000000, likes: ['nghe-si', 'cap-doi', 'huu-tri'],
      note: 'Giấy dán tường hoa văn, sàn xương cá, radio cũ, đĩa than, đèn cây tua rua' },
    { id: 'pastel', name: 'Dễ thương pastel', price: 3500000, likes: ['sinh-vien', 'cap-doi'],
      note: 'Tường hồng sọc, gấu bông to, ảnh polaroid, đèn dây, thảm lông' },
    { id: 'gaming', name: 'Gaming', price: 5000000, likes: ['streamer'],
      note: 'Tường tiêu âm, 2 màn hình, phím RGB, ghế gaming, đèn neon (tối sáng ra cửa sổ)' },
    { id: 'gia-dinh', name: 'Gia đình', price: 4500000, likes: ['gia-dinh'],
      note: 'Cũi em bé, chuông treo, thảm xốp, thùng đồ chơi, thước đo chiều cao' },
    { id: 'tien-loi', name: 'Gọn tiện', price: 2500000, likes: ['shipper', 'cong-nhan'],
      note: 'Ốp gạch men, tủ sắt, móc treo mũ bảo hiểm, quạt đứng, nồi cơm điện' },
    { id: 'livestream', name: 'Góc livestream', price: 4500000, likes: ['ban-online', 'streamer'],
      note: 'Màn phông, đèn vòng, đèn chữ LIVE, bàn bày hàng, thùng đơn hàng' },
    { id: 'cay-xanh', name: 'Xanh mát', price: 3500000, likes: ['sinh-vien', 'nghe-si', 'huu-tri'],
      note: 'Tường lá, chậu treo macrame, ghế mây, cây cau, kệ sen đá' },
    { id: 'dong-duong', name: 'Đông Dương', price: 5500000, likes: ['nuoc-ngoai', 'van-phong', 'cap-doi'],
      note: 'Ốp gỗ xanh rêu, gạch bông, đèn lồng lụa, ghế bành, bình phong sơn mài' },
  ],
  aptMul: 1.5,
  sellBack: 0.1,
  worth: 0.5,
  viewerMul: 1.1,
  happy: 1,
  gamingWifi: 3,
  gamingOld: 1,
};

// Tìm khách: phần "Tìm khách" trong bảng Nhóm review
//   sign   bảng "CÒN PHÒNG" ở cổng: trả một lần, tự gỡ khi kín phòng, có phòng trống thì tự treo lại. Người xem rải rác × trickle.
//          Metro chạy: bảng thêm dòng "Gần ga metro 5 phút", × metroTrickle nữa (không tốn tiền)
//   post   đăng nhóm review: price, mỗi every ngày một lần; days ngày tới mỗi phòng trống +1 người xem, từ starsBonus sao +1 nữa;
//          danh tiếng dưới badBelow: badChance có người vào chê (một review 2 sao)
//   promo  giảm giá tháng đầu (bật từng phòng trống, người thuê kế tiếp dùng xong thì tắt): tháng đầu trả (1 − cut);
//          người xem phòng đó × viewers, chịu giá × priceMul; tháng thứ hai trả đủ: griefChance than "tưởng rẻ" −grief
DTC.data.ads = {
  unlock: 'timKhach',
  sign: { price: 300000, trickle: 1.5, metroTrickle: 1.2 },
  post: { price: 500000, every: 7, days: 3, starsBonus: 4, badBelow: 3, badChance: 0.3 },
  promo: { cut: 0.3, viewers: 2, priceMul: 1.05, griefChance: 0.1, grief: 3 },
  // Bài đăng tìm khách (chủ trọ đăng lên nhóm): {phong} = danh sách phòng trống
  postText: [
    'Dãy trọ hẻm 47 còn phòng {phong}, sạch sẽ, giờ giấc tự do, chủ dễ thương. Inbox xem phòng nha!',
    'Cần tìm bạn ở phòng {phong}: có cửa sổ, wifi, điện nước giá nhà nước. Ghé hẻm 47 coi phòng liền!',
    'Phòng {phong} trống nè mọi người ơi, an ninh, có chỗ để xe, gần chợ. Ai cần ib mình.',
  ],
  postTextGa: 'Phòng {phong} còn trống, đi bộ ra ga metro 5 phút, hẻm 47 yên tĩnh. Nhắn tin xem phòng nha!',
  // Bình luận chê khi danh tiếng thấp (review 2 sao, người lạ)
  badText: [
    'Đăng quảng cáo hoài, mình qua coi thấy khác xa trong hình. Cân nhắc nha mọi người.',
    'Bạn mình từng ở đây, kêu chủ hứa sửa mà để đó hoài. Ai thuê thì hỏi kỹ.',
    'Quảng cáo thì đẹp, review cũ toàn chê. Thôi né.',
  ],
  badType: ['sinh-vien', 'van-phong', 'shipper'],
  // Câu người thuê than tháng thứ hai ("tưởng rẻ")
  griefWhy: 'tưởng rẻ',
};
