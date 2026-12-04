// Đối thủ Trọ Xanh và chú Hai Lúa (V2 Bước 6, KICH-BAN-V2.md mục 3 "Đối thủ Trọ Xanh"). js/systems/rival.js đọc file này.
// Mở giữa Chương 2 ở nhà cuối hẻm (data/house.js → lots[lot]). Có danh tiếng riêng.
//   - Danh tiếng Trọ Xanh cao hơn mình (và chưa làm hoà): mỗi phòng trống bớt người xem, người xem rải rác cũng thưa hơn;
//     người thuê đang không vui (dưới poachBelow) mỗi cuối tháng có poach % "nhảy trọ" sang đó.
//   - Chuỗi chuyện chú Hai (chain): mỗi bước là một tình huống trong data/situations.js (id 'tx-…'), after = mấy tháng sau khi mở.
//     Thao tác riêng: { rival: { rep, rel, mode } } · { ifRel: n, yes, no } · { loseViewers: n }
//   - mode: 'chua' (mới mở, đang giành khách) · 'canh' (cạnh tranh tới cùng: hạ giá, giành dữ hơn) · 'hoa' (bạn làm ăn: giới thiệu khách cho nhau)
//   Cuối Chương 3 chú Hai muốn sang lại Trọ Xanh (Bước 7–8).
DTC.data.rival = {
  name: 'Trọ Xanh', lot: 3, x: 530, open: [6, 22],
  owner: { id: 'chuHai', name: 'Hai Lúa', call: 'chú Hai', role: 'Chủ Trọ Xanh' },
  openAfter: 6,              // tháng thứ mấy của Chương 2 thì mở (tính từ 0: giữa chương)
  rooms: 6, priceCut: 0.15,  // 6 phòng mới tinh, giá rẻ hơn 15%
  rep: 3.6,                  // danh tiếng lúc mới mở
  color: '#8fcfa5',          // sơn lại màu xanh

  // Mỗi cuối tháng danh tiếng Trọ Xanh trôi về base (± chút ngẫu nhiên); cạnh tranh tới cùng thì tụt thêm
  base: { chua: 3.5, canh: 3.2, hoa: 3.5 }, drift: 0.1, noise: 0.1,
  viewerCut: 1,              // thua danh tiếng: mỗi phòng trống bớt 1 người xem (còn ít nhất 1)
  trickleMul: 0.6,           // ... người xem rải rác giữa tháng còn 60%
  poach: { chua: 0.1, canh: 0.15, hoa: 0 }, poachBelow: 40,
  hoaRefer: 0.5,             // làm hoà: mỗi đầu tháng 50% chú Hai giới thiệu một khách (bên chú hết phòng)
  teaserBefore: 1,           // trước khi mở mấy tháng thì cô Tư kể tin
  peaceRel: 0,               // sau lần chú Hai mời cà phê: tự qua bắt tay được khi quan hệ từ mức này

  chain: [
    { after: 0, sit: 'tx-khai-truong', day: 3 },
    { after: 2, sit: 'tx-review-gia', day: 8 },
    { after: 4, sit: 'tx-cau-khach', day: 5, unless: 'hoa' },
    { after: 5, sit: 'tx-bat-tay', day: 10, unless: 'hoa' },   // còn trong Chương 2 (mở tháng 6, chương dài 12)
  ],

  // Chữ cho bảng Khu phố
  modeText: {
    chua: 'Mới mở, đang giành khách với dãy mình',
    canh: 'Cạnh tranh tới cùng: hạ giá, giành khách dữ hơn',
    hoa: 'Bạn làm ăn: bên nào hết phòng thì giới thiệu khách qua bên kia',
  },
  relText: [{ at: 5, text: 'thân' }, { at: 1, text: 'dễ chịu' }, { at: -2, text: 'bình thường' }, { at: -6, text: 'không ưa' }, { at: -99, text: 'ghét ra mặt' }],
  teaser: 'Nhà cuối hẻm có người mua lại rồi đó con. Nghe nói sửa thành dãy trọ, phòng mới tinh. Coi chừng giành khách nha!',
};
