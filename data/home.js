// Nhà mình (KICH-BAN-NHA.md): nhà của chủ trọ ở xóm Hoa Sứ, cảnh riêng, không liên quan cảnh dãy trọ.
// Chương 1 ở nhà cũ của Cô Ba (chưa sang tên: chỉ sắm đồ để rời). Bước 0 làm: cảnh nhà cũ + 13 món đầu.
//   tiers   6 cấp nhà (Bước 0 chỉ có cấp 0; các cấp sau để sẵn số cho bảng Nhà ở bước sau)
//   rooms   các khu trong nhà, thứ tự = thứ tự tab trong bảng Mua sắm
//   slots   từng món: id, room, name, w (trọng số Sang: 1 nhỏ, 2 vừa, 3 lớn), lv[0..4]:
//             { name, price, monthly (tiền mỗi tháng), from (cấp nhà thấp nhất), fx (chữ tác dụng, hiện ở thẻ món) }
//           lv[0] là đồ có sẵn / chỗ trống (không mua). Điểm Sang của món = w × cấp đang có.
//   ranks   6 hạng nhà theo điểm Sang (min), lời Cô Ba khi lên hạng, Thân xóm cộng thêm
//   xom     Thân xóm (hàng xóm xóm Hoa Sứ): bắt đầu, tối đa
//   resell  lên cấp thì đồ cũ bán ve chai lấy lại bao nhiêu phần giá
DTC.data.home = {
  place: 'Xóm Hoa Sứ',
  resell: 0.1,

  // Khung nhìn cảnh nhà mình (js/gfx/render.js khi Render.where = 'home'): giới hạn kéo, tâm mặc định
  bounds: { x0: -90, x1: 356, top: 20, bottom: 200 },
  center: 150,

  tiers: [
    { name: 'Nhà cũ của Cô Ba', note: 'Nhà cấp 4 xuống cấp: mái dột, tường mốc, sân đầy cỏ dại. Ở không tốn tiền.', price: 0, sang: 0, pets: 2 },
    { name: 'Nhà cấp 4 sửa lại', note: 'Chống dột, lát gạch, sơn lại, làm thêm gác lửng.', price: 40000000, months: 1, sang: 50, pets: 3 },
    { name: 'Nhà phố 2 tầng', note: 'Đập nhà cấp 4 xây lại.', price: 280000000, months: 3, sang: 150, pets: 3 },
    { name: 'Nhà phố 3 tầng + sân thượng', note: 'Xây thêm tầng trên nhà phố.', price: 180000000, months: 2, sang: 250, pets: 4 },
    { name: 'Biệt thự sân vườn', note: 'Mua lô bên cạnh rồi xây gộp hai lô.', price: 1000000000, months: 4, sang: 400, pets: 6 },
    { name: 'Biệt thự siêu VIP', note: 'Hầm xe, thang máy, hồ bơi vô cực trên sân thượng.', price: 800000000, months: 3, sang: 600, pets: 8 },
  ],

  rooms: [
    { id: 'ng', name: 'Phòng ngủ' },
    { id: 'bep', name: 'Bếp' },
    { id: 'lv', name: 'Góc làm việc' },
    { id: 'tho', name: 'Thờ cúng' },
    { id: 'mt', name: 'Mặt tiền' },
    { id: 'v', name: 'Cây cối' },
  ],

  slots: [
    // ----- Phòng ngủ -----
    { id: 'ng-giuong', room: 'ng', name: 'Giường', w: 3, lv: [
      { name: 'Chiếu trải sàn' },
      { name: 'Nệm bông ép', price: 800000 },
      { name: 'Giường gỗ + nệm lò xo', price: 4000000 },
      { name: 'Giường gỗ sồi lớn + nệm cao su', price: 15000000 },
      { name: 'Giường thông minh chỉnh điện, có màn che', price: 45000000, from: 3 },
    ] },
    { id: 'ng-mat', room: 'ng', name: 'Làm mát', w: 2, lv: [
      { name: 'Quạt bàn cũ kêu cót két' },
      { name: 'Quạt đứng', price: 500000, monthly: 20000 },
      { name: 'Máy lạnh 1 ngựa', price: 8000000, monthly: 250000, fx: 'Mùa nóng ngủ ngon, Cô Ba hỏi "nóng hông con" thì khỏi than.' },
      { name: 'Máy lạnh tiết kiệm điện 2 chiều', price: 15000000, monthly: 180000, fx: 'Mát mà tốn điện ít hơn máy lạnh thường.' },
      { name: 'Điều hoà âm trần + lọc không khí', price: 40000000, monthly: 350000, from: 2 },
    ] },
    { id: 'ng-tu', room: 'ng', name: 'Tủ đồ', w: 2, lv: [
      { name: 'Đinh đóng tường treo móc' },
      { name: 'Tủ vải khung sắt', price: 300000 },
      { name: 'Tủ gỗ 3 cánh', price: 5000000 },
      { name: 'Tủ âm tường cửa kính lùa', price: 14000000, from: 1 },
      { name: 'Phòng thay đồ đèn led', price: 50000000, from: 3 },
    ] },
    { id: 'ng-den', room: 'ng', name: 'Đèn', w: 1, lv: [
      { name: 'Bóng tròn treo dây' },
      { name: 'Đèn tuýp', price: 150000 },
      { name: 'Đèn trần + đèn ngủ', price: 1500000 },
      { name: 'Đèn led đổi màu', price: 5000000 },
      { name: 'Đèn chùm pha lê nhỏ', price: 20000000 },
    ] },
    { id: 'ng-tranh', room: 'ng', name: 'Trang trí tường', w: 2, lv: [
      { name: 'Lịch tờ năm ngoái' },
      { name: 'Poster phim', price: 100000 },
      { name: 'Tranh canvas', price: 1000000 },
      { name: 'Tranh sơn mài', price: 8000000 },
      { name: 'Tranh sơn dầu của hoạ sĩ có tiếng', price: 60000000 },
    ] },
    // ----- Bếp -----
    { id: 'bep-nau', room: 'bep', name: 'Bếp nấu', w: 2, lv: [
      { name: 'Bếp cồn' },
      { name: 'Bếp ga mini', price: 300000 },
      { name: 'Bếp ga đôi', price: 2000000 },
      { name: 'Bếp từ đôi', price: 9000000 },
      { name: 'Bếp từ 4 vùng âm + máy hút mùi kính', price: 35000000, from: 2 },
    ] },
    { id: 'bep-do', room: 'bep', name: 'Đồ bếp nhỏ', w: 2, lv: [
      { name: 'Nồi nhôm móp' },
      { name: 'Nồi cơm điện + ấm siêu tốc', price: 600000 },
      { name: 'Lò vi sóng + nồi chiên không dầu', price: 4000000 },
      { name: 'Máy rửa chén + máy nấu tự động', price: 18000000 },
      { name: 'Bộ nồi Đức + máy pha cà phê', price: 40000000 },
    ] },
    { id: 'bep-lanh', room: 'bep', name: 'Tủ lạnh', w: 2, lv: [
      { name: 'Thùng xốp đựng đá' },
      { name: 'Tủ lạnh mini 90 lít', price: 2500000, monthly: 60000 },
      { name: 'Tủ lạnh 2 cửa', price: 8000000, monthly: 80000 },
      { name: 'Tủ lạnh lớn 2 cánh dọc', price: 22000000, monthly: 120000, from: 1 },
      { name: 'Tủ lạnh 4 cửa có màn hình', price: 55000000, monthly: 150000, from: 2 },
    ] },
    // ----- Góc làm việc -----
    { id: 'lv-may', room: 'lv', name: 'Máy tính', w: 2, lv: [
      { name: 'Laptop cũ thời đi làm văn phòng' },
      { name: 'Laptop mới', price: 12000000, fx: 'Đăng tin cho thuê online: phòng trống có người xem nhiều hơn 10%.' },
      { name: 'Máy bàn + 2 màn hình', price: 25000000, fx: 'Đăng tin cho thuê online: phòng trống có người xem nhiều hơn 20%.' },
      { name: 'Dàn 3 màn hình + máy in', price: 45000000, from: 2, fx: 'Đăng tin cho thuê online: phòng trống có người xem nhiều hơn 30%.' },
    ], view: [1, 1.1, 1.2, 1.3] },
    { id: 'lv-ban', room: 'lv', name: 'Bàn làm việc', w: 2, lv: [
      { name: 'Bàn gấp chân sắt' },
      { name: 'Bàn gỗ', price: 1500000 },
      { name: 'Bàn nâng hạ điện', price: 8000000 },
      { name: 'Bàn giám đốc gỗ nguyên khối', price: 35000000, from: 2 },
    ] },
    // ----- Thờ cúng -----
    { id: 'tho-thantai', room: 'tho', name: 'Thần Tài – Ông Địa', w: 2, lv: [
      { name: 'Chưa có' },
      { name: 'Trang thờ gỗ', price: 500000, fx: 'Ngày vía Thần Tài (mùng 10 tháng Giêng): tiệm tạp hoá thêm 20% khách.' },
      { name: 'Trang thờ đá có đèn', price: 3000000, fx: 'Ngày vía Thần Tài: tiệm tạp hoá thêm 35% khách.' },
      { name: 'Tượng mạ vàng', price: 15000000, fx: 'Ngày vía Thần Tài: tiệm tạp hoá thêm 50% khách.' },
      { name: 'Tượng mạ vàng lớn, khung chạm rồng', price: 50000000, fx: 'Ngày vía Thần Tài: tiệm tạp hoá thêm 60% khách.' },
    ], thanTai: [0, 0.2, 0.35, 0.5, 0.6] },
    // ----- Mặt tiền -----
    { id: 'mt-an', room: 'mt', name: 'An ninh', w: 2, lv: [
      { name: 'Ổ khoá thường' },
      { name: 'Khoá chống cắt', price: 500000, fx: 'Có trộm thì 30% bắt được (chuyện trộm có ở bước sau).' },
      { name: 'Camera 2 mắt', price: 3000000, fx: 'Có trộm thì 60% bắt được.' },
      { name: 'Camera 8 mắt + chuông cửa có hình', price: 12000000, fx: 'Có trộm thì 90% bắt được.' },
      { name: 'Hệ thống báo động', price: 20000000, fx: 'Có trộm thì bắt được hết.' },
    ] },
    // ----- Cây cối -----
    { id: 'v-chau', room: 'v', name: 'Chậu cửa sổ', w: 1, lv: [
      { name: 'Lon sữa bò trồng hành' },
      { name: 'Rau thơm (húng, quế)', price: 100000 },
      { name: 'Sen đá, xương rồng', price: 500000 },
      { name: 'Lan hồ điệp', price: 3000000 },
    ] },
  ],

  // Hạng nhà theo điểm Sang. Số mốc là số đầu, chỉnh bằng bot ở bước cuối.
  ranks: [
    { min: 0, name: 'Tạm bợ' },
    { min: 50, name: 'Gọn gàng', coba: 'Bà Chín kể con sắm đồ mới rồi hả? Nhà cô hồi đó ngủ chiếu mười năm đó. Ở cho đàng hoàng nha con.' },
    { min: 150, name: 'Ấm cúng', xom: 3, coba: 'Nghe nói nhà cô giờ ấm cúng ghê. Cô mừng, có dịp cô về coi.' },
    { min: 300, name: 'Khá giả', xom: 3, coba: 'Con làm ăn được rồi đó. Nhưng nhớ: có tiền thì để dành, đừng khoe quá người ta mượn hoài.' },
    { min: 550, name: 'Sang chảnh', xom: 5, coba: 'Bà Chín nói cả xóm Hoa Sứ ai cũng biết nhà con rồi. Cô nở mày nở mặt ghê!' },
    { min: 900, name: 'Siêu VIP', xom: 5, coba: 'Đỉnh nóc, kịch trần, bay phấp phới luôn con ơi! Cô về tận nơi coi mới được.' },
  ],

  xom: { start: 20, max: 100, hello: 5 },
  // Thân xóm mở gì (bảng Mua sắm hiện đủ, cái chưa có ghi "bước sau"). Cách lên Thân xóm ở bước này: mời uống trà lần đầu,
  // lên hạng nhà, nhận nuôi mèo cam, thi chim với ông Tám.
  xomPerks: [
    { at: 40, name: 'Trông nhà giùm', text: 'Hàng xóm để mắt nhà mình, có trộm dễ bắt hơn (chuyện trộm có ở bước sau).' },
    { at: 60, name: 'Xôi sáng', text: 'Bà Chín để dành gói xôi mỗi sáng, cho con rùa (rùa có ở bước sau).' },
    { at: 80, name: 'Tết cả xóm qua chúc', text: 'Mùng 1 cả xóm Hoa Sứ qua chúc Tết nhà mình.' },
  ],
  xomHow: 'Lên Thân xóm: mời cả xóm uống trà lần đầu, nhà lên hạng, nhận nuôi mèo cam, đem chim đi thi với ông Tám.',

  // Hàng xóm xóm Hoa Sứ (ngoại hình: data/looks.js)
  neighbors: {
    baChin: { name: 'Bà Chín', call: 'bà Chín', note: 'Hàng xóm sát vách, bạn thân Cô Ba từ hồi trẻ. Bán xôi buổi sáng.' },
    anhLoc: { name: 'Anh Lộc', call: 'anh Lộc', note: 'Chạy xe công nghệ, có con chó ta hay đẻ.' },
    ongTam: { name: 'Ông Tám', call: 'ông Tám', note: 'Về hưu, mê chim chào mào, mê uống trà.' },
  },
  // Lần đầu về nhà (bấm Nhà mình lần đầu): bà Chín qua chào, kể lời Cô Ba dặn
  hello: {
    title: 'Bà Chín hàng xóm',
    text: 'Con là cháu Cô Ba hả? Cô Ba gọi dặn bà rồi: con ở nhà cũ của cô nha, phòng trọ bên hẻm 47 để cho thuê hết mà trả nợ. '
      + 'Nhà để không lâu, dột với mốc dữ lắm. Thiếu gì qua bà. À, anh Lộc với ông Tám xóm này cũng muốn qua chào con nè.',
    yes: 'Mời cả xóm vô uống trà',
    no: 'Dạ, con chào bà',
    yesToast: 'Cả xóm qua uống trà, nói chuyện rôm rả. Thân xóm +5.',
  },
};
