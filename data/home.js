// Nhà mình (KICH-BAN-NHA.md): nhà của chủ trọ ở xóm Hoa Sứ, cảnh riêng, không liên quan cảnh dãy trọ.
// Chương 1 ở nhà cũ của Cô Ba (chưa sang tên: chỉ sắm đồ để rời). Bước 0: cảnh nhà cũ + 13 món đầu. Bước 3: phòng khách, bếp đủ,
// phòng tắm, mặt tiền, bàn thờ; đầu Chương 2 Cô Ba sang tên (nha-sang-ten), sửa nhà 40tr (cấp 1, 1 tháng, vẫn ở trong nhà, có gác lửng).
//   tiers   6 cấp nhà (cấp 0–1 xây được; cấp 2 trở lên để sẵn số cho bước sau, bảng hiện "sắp có")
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
  bounds: { x0: -132, x1: 422, top: 20, bottom: 200 },
  center: 150,

  tiers: [
    { name: 'Nhà cũ của Cô Ba', note: 'Nhà cấp 4 xuống cấp: mái dột, tường mốc, sân đầy cỏ dại. Ở không tốn tiền.', price: 0, sang: 0, pets: 2 },
    { name: 'Nhà cấp 4 sửa lại', note: 'Chống dột, nâng mái, lát gạch, sơn lại, làm thêm gác lửng (góc làm việc dời lên gác).', price: 40000000, months: 1, sang: 50, pets: 3, ready: true },
    { name: 'Nhà phố 2 tầng', note: 'Đập nhà cấp 4 xây lại (ở tạm nhà bà Chín 3 tháng).', price: 280000000, months: 3, sang: 150, pets: 3 },
    { name: 'Nhà phố 3 tầng + sân thượng', note: 'Xây thêm tầng trên nhà phố.', price: 180000000, months: 2, sang: 250, pets: 4 },
    { name: 'Biệt thự sân vườn', note: 'Mua lô bên cạnh rồi xây gộp hai lô.', price: 1000000000, months: 4, sang: 400, pets: 6 },
    { name: 'Biệt thự siêu VIP', note: 'Hầm xe, thang máy, hồ bơi vô cực trên sân thượng.', price: 800000000, months: 3, sang: 600, pets: 8 },
  ],

  rooms: [
    { id: 'pk', name: 'Phòng khách' },
    { id: 'ng', name: 'Phòng ngủ' },
    { id: 'bep', name: 'Bếp' },
    { id: 'wc', name: 'Phòng tắm' },
    { id: 'lv', name: 'Góc làm việc' },
    { id: 'tho', name: 'Thờ cúng' },
    { id: 'mt', name: 'Mặt tiền' },
    { id: 'v', name: 'Cây cối' },
  ],
  // Sửa nhà (cấp 1): Cô Ba sang tên rồi mới sửa được. Xong thì bà Chín qua coi.
  repair: {
    lockOwn: 'Nhà còn đứng tên Cô Ba. Trả xong nợ Chương 1 thì cô sang tên, lúc đó mới sửa được.',
    start: 'Thợ dựng giàn giáo, che bạt. Sửa nhà 1 tháng, vẫn ở trong nhà được. Đồ gắn vào nhà (sàn, tủ bếp, phòng tắm, cổng, cửa, sơn) mua được khi sửa xong.',
    done: 'Bà Chín qua coi: “Trời đất, nhà Cô Ba giờ mới vầy nè! Hết dột, sàn sạch bong, còn có cái gác lửng nữa. Cô Ba mà thấy chắc khóc.”',
    soon: 'Đập xây nhà phố: sắp có (bước sau).',
    tiles: ['pk-san', 'ng-san', 'bep-san', 'wc-san'],   // sửa xong thì sàn còn cấp 0 được lát gạch men (cấp 1) miễn phí
  },
  // Sơn nhà (mt-son cấp 2): chọn màu, đổi màu sau tốn changeCost
  paint: {
    changeCost: 1000000,
    colors: [
      { id: 'kem', name: 'Kem', c: '#efe0bd' }, { id: 'vang', name: 'Vàng chanh', c: '#f2d675' }, { id: 'hong', name: 'Hồng phấn', c: '#f0c4c8' },
      { id: 'xanh', name: 'Xanh ngọc', c: '#a9d8c8' }, { id: 'duong', name: 'Xanh dương', c: '#a9c4e8' }, { id: 'tim', name: 'Tím nhạt', c: '#cdbbe6' },
      { id: 'cam', name: 'Cam đất', c: '#e2a77a' }, { id: 'xam', name: 'Xám hiện đại', c: '#b9bcc4' },
    ],
  },

  slots: [
    // ----- Phòng khách -----
    { id: 'pk-ghe', room: 'pk', name: 'Sofa', w: 3, lv: [
      { name: 'Bộ salon gỗ mọt Cô Ba để lại' },
      { name: 'Sofa băng nỉ', price: 3000000 },
      { name: 'Sofa nỉ góc chữ L', price: 10000000 },
      { name: 'Sofa da thật', price: 30000000 },
      { name: 'Sofa da Ý chỉnh điện', price: 90000000, from: 4 },
    ] },
    { id: 'pk-tv', room: 'pk', name: 'TV', w: 2, lv: [
      { name: 'TV "đít bự" Cô Ba để lại' },
      { name: 'TV 32 inch', price: 3000000 },
      { name: 'TV thông minh 55 inch', price: 10000000, fx: 'Mùa bóng đá mời người thuê qua xem chung (chuyện có ở bước sau).' },
      { name: 'TV 75 inch + loa thanh', price: 35000000, fx: 'Mùa bóng đá mời người thuê qua xem chung, vui hơn nữa (bước sau).' },
    ] },
    { id: 'pk-ban', room: 'pk', name: 'Bàn trà', w: 2, lv: [
      { name: 'Thùng gỗ đóng hàng' },
      { name: 'Bàn kính', price: 800000 },
      { name: 'Bàn gỗ me tây nguyên tấm', price: 8000000, fx: 'Ông Tám mê trà: ông ghé nhà là thân hơn (bước sau).' },
      { name: 'Bàn đá + bộ trà', price: 20000000, fx: 'Ông Tám mê trà: ông ghé nhà là thân hơn (bước sau).' },
      { name: 'Bàn gỗ hương + bộ ấm đất nung quý', price: 60000000, fx: 'Ông Tám mê trà: ông ghé nhà là thân hơn (bước sau).' },
    ] },
    { id: 'pk-tu', room: 'pk', name: 'Tủ trưng bày', w: 2, lv: [
      { name: 'Kệ trống' },
      { name: 'Kệ gỗ', price: 1000000 },
      { name: 'Tủ kính trưng rượu', price: 6000000 },
      { name: 'Tủ đồ cổ', price: 25000000 },
      { name: 'Tủ rượu vang giữ nhiệt + bình gốm cổ', price: 70000000, from: 4 },
    ] },
    { id: 'pk-den', room: 'pk', name: 'Đèn phòng khách', w: 2, lv: [
      { name: 'Bóng tuýp' },
      { name: 'Đèn ốp trần', price: 500000 },
      { name: 'Đèn led âm trần', price: 3000000 },
      { name: 'Đèn chùm pha lê', price: 15000000 },
      { name: 'Đèn chùm pha lê lớn 3 tầng', price: 50000000, from: 4 },
    ] },
    { id: 'pk-san', room: 'pk', name: 'Sàn', w: 3, lv: [
      { name: 'Gạch bông cũ bể góc' },
      { name: 'Gạch men', price: 3000000, from: 1 },
      { name: 'Sàn gỗ công nghiệp', price: 10000000, from: 1 },
      { name: 'Sàn gỗ tự nhiên', price: 30000000, from: 1 },
      { name: 'Đá cẩm thạch nguyên tấm', price: 80000000, from: 4 },
    ] },
    { id: 'pk-cay', room: 'pk', name: 'Cây trong nhà', w: 1, lv: [
      { name: 'Chưa có' },
      { name: 'Chậu trầu bà', price: 100000 },
      { name: 'Kim tiền + lưỡi hổ', price: 800000 },
      { name: 'Cây phát tài lớn', price: 5000000 },
      { name: 'Bonsai cổ thụ', price: 40000000 },
    ] },
    { id: 'pk-tham', room: 'pk', name: 'Thảm', w: 1, lv: [
      { name: 'Chưa có' },
      { name: 'Thảm nhựa', price: 200000 },
      { name: 'Thảm lông', price: 2000000 },
      { name: 'Thảm len dệt máy', price: 8000000 },
      { name: 'Thảm Ba Tư dệt tay', price: 45000000 },
    ] },
    { id: 'pk-dongho', room: 'pk', name: 'Đồng hồ', w: 1, lv: [
      { name: 'Đồng hồ treo tường hết pin' },
      { name: 'Đồng hồ mới', price: 200000 },
      { name: 'Đồng hồ quả lắc', price: 4000000 },
      { name: 'Đồng hồ cây gỗ', price: 20000000 },
    ] },
    { id: 'pk-loa', room: 'pk', name: 'Âm thanh', w: 2, lv: [
      { name: 'Chưa có' },
      { name: 'Loa kéo', price: 2000000, fx: 'Hát hò vui, mà mỗi tháng 30% hàng xóm qua phàn nàn ồn.' },
      { name: 'Dàn karaoke gia đình', price: 12000000, fx: 'Tiếng hay hơn, hàng xóm ít than (10% mỗi tháng).' },
      { name: 'Dàn âm thanh cao cấp', price: 45000000, fx: 'Nghe nhạc như đi xem hoà nhạc. Hàng xóm ít than (10% mỗi tháng).' },
    ], noise: [0, 0.3, 0.1, 0.1] },
    { id: 'pk-ca', room: 'pk', name: 'Bể cá', w: 1, lv: [
      { name: 'Chưa có' },
      { name: 'Bể cá bảy màu', price: 500000 },
      { name: 'Bể thuỷ sinh', price: 4000000 },
      { name: 'Bể cá lớn âm tường', price: 20000000 },
    ] },
    { id: 'pk-massage', room: 'pk', name: 'Ghế massage', w: 2, lv: [
      { name: 'Chưa có' },
      { name: 'Gối massage', price: 500000 },
      { name: 'Ghế massage', price: 15000000, fx: 'Cô Ba lớn tuổi, về chơi thấy ghế massage là khen hoài.' },
      { name: 'Ghế massage không trọng lực', price: 60000000, fx: 'Cô Ba lớn tuổi, về chơi thấy ghế massage là khen hoài.' },
    ] },
    // món thêm (14/12/2026, người dùng muốn đồ đa dạng hơn): chỉ thấy khi Vào nhà (nhìn từ trên), cảnh nhìn ngang không vẽ
    { id: 'pk-ke-giay', room: 'pk', name: 'Kệ giày', w: 1, lv: [
      { name: 'Chưa có' },
      { name: 'Kệ giày nhựa', price: 150000, fx: 'Dép giày hết vứt lung tung ngoài cửa.' },
      { name: 'Tủ giày gỗ', price: 1200000 },
      { name: 'Tủ giày cánh lật có gương', price: 5000000, fx: 'Ra khỏi nhà soi gương một cái cho chỉnh tề.' },
      { name: 'Tủ giày thông minh khử mùi', price: 15000000, from: 1 },
    ] },
    { id: 'pk-quat', room: 'pk', name: 'Quạt phòng khách', w: 1, lv: [
      { name: 'Chưa có' },
      { name: 'Quạt đứng', price: 400000, monthly: 15000 },
      { name: 'Quạt hơi nước', price: 2500000, monthly: 30000, fx: 'Trưa nắng ngồi phòng khách vẫn mát.' },
      { name: 'Quạt không cánh lọc không khí', price: 12000000, monthly: 40000, fx: 'Mát, sạch bụi, chạy êm ru.' },
    ] },
    { id: 'pk-tranh', room: 'pk', name: 'Tranh phòng khách', w: 2, lv: [
      { name: 'Chưa có' },
      { name: 'Tranh thêu chữ Phúc', price: 300000 },
      { name: 'Tranh phong cảnh in canvas', price: 1500000 },
      { name: 'Tranh sơn dầu phố cổ', price: 8000000 },
      { name: 'Bộ ba tranh sơn mài khảm trai', price: 35000000, fx: 'Khách tới nhà ai cũng đứng ngắm.' },
    ] },
    { id: 'pk-vong', room: 'pk', name: 'Võng, ghế thư giãn', w: 2, lv: [
      { name: 'Chưa có' },
      { name: 'Võng xếp', price: 350000, fx: 'Trưa nằm võng đong đưa, ngủ một giấc ngon lành.' },
      { name: 'Võng gỗ khung cong', price: 3000000, fx: 'Trưa nằm võng đong đưa, ngủ một giấc ngon lành.' },
      { name: 'Ghế treo trứng mây', price: 12000000, fx: 'Ngồi đọc sách, nhìn ra cửa, ai đi ngang cũng khen.' },
    ] },
    // ----- Phòng ngủ -----
    { id: 'ng-san', room: 'ng', name: 'Sàn', w: 2, lv: [
      { name: 'Gạch bông cũ bể góc' },
      { name: 'Gạch men', price: 2000000, from: 1 },
      { name: 'Sàn gỗ công nghiệp', price: 6000000, from: 1 },
      { name: 'Sàn gỗ tự nhiên', price: 18000000, from: 1 },
      { name: 'Thảm lông cừu trải kín', price: 45000000, from: 3, fx: 'Đi chân trần êm ru, mèo nằm lăn ra ngủ.' },
    ] },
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
    { id: 'ng-dau', room: 'ng', name: 'Tủ đầu giường', w: 1, lv: [
      { name: 'Chưa có' },
      { name: 'Ghế nhựa kê đầu giường', price: 50000 },
      { name: 'Tủ đầu giường gỗ + đèn ngủ', price: 800000 },
      { name: 'Tủ đầu giường sạc không dây', price: 3500000 },
    ] },
    { id: 'ng-sach', room: 'ng', name: 'Kệ sách', w: 2, lv: [
      { name: 'Chưa có' },
      { name: 'Kệ sách nhựa', price: 200000 },
      { name: 'Kệ sách gỗ', price: 1500000 },
      { name: 'Tủ sách cửa kính', price: 6000000 },
      { name: 'Tủ sách gỗ óc chó + đèn đọc', price: 20000000, fx: 'Tối nằm đọc sách, quên luôn điện thoại.' },
    ] },
    { id: 'ng-guong', room: 'ng', name: 'Gương soi', w: 1, lv: [
      { name: 'Chưa có' },
      { name: 'Gương soi toàn thân', price: 300000 },
      { name: 'Gương khung gỗ đứng', price: 1500000 },
      { name: 'Gương đèn led cảm ứng', price: 5000000 },
    ] },
    // ----- Bếp -----
    { id: 'bep-san', room: 'bep', name: 'Sàn', w: 2, lv: [
      { name: 'Gạch bông cũ bể góc' },
      { name: 'Gạch men chống trơn', price: 2000000, from: 1 },
      { name: 'Gạch giả gỗ', price: 5000000, from: 1 },
      { name: 'Gạch bông mới hoa văn', price: 12000000, from: 1 },
      { name: 'Đá granite đen bóng', price: 35000000, from: 3 },
    ] },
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
    { id: 'bep-tu', room: 'bep', name: 'Tủ bếp', w: 3, lv: [
      { name: 'Kệ sắt V lỗ' },
      { name: 'Tủ bếp nhựa', price: 2000000, from: 1 },
      { name: 'Tủ bếp gỗ công nghiệp', price: 12000000, from: 1 },
      { name: 'Tủ gỗ sồi mặt đá', price: 35000000, from: 1 },
      { name: 'Bếp đảo đá cẩm thạch', price: 90000000, from: 4 },
    ] },
    { id: 'bep-an', room: 'bep', name: 'Bàn ăn', w: 2, lv: [
      { name: 'Bàn nhựa đỏ ghế đẩu', fx: 'Tiệc ở nhà mời được 4 người (tiệc có ở bước sau).' },
      { name: 'Bàn gỗ xếp 4 ghế', price: 1500000, fx: 'Tiệc ở nhà mời được 4 người (bước sau).' },
      { name: 'Bàn gỗ 6 ghế', price: 7000000, fx: 'Tiệc ở nhà mời được 6 người (bước sau).' },
      { name: 'Bàn mặt đá 6 ghế bọc da', price: 20000000, fx: 'Tiệc ở nhà mời được 8 người (bước sau).' },
      { name: 'Bàn 10 ghế + đèn chùm', price: 60000000, from: 4, fx: 'Tiệc ở nhà mời được 12 người (bước sau).' },
    ] },
    { id: 'bep-nuoc', room: 'bep', name: 'Nước uống', w: 1, lv: [
      { name: 'Bình 20 lít úp ngược' },
      { name: 'Bình lọc gốm', price: 500000 },
      { name: 'Máy lọc nước', price: 5000000 },
      { name: 'Máy lọc nóng lạnh ion kiềm', price: 15000000 },
    ] },
    { id: 'bep-ke', room: 'bep', name: 'Kệ treo bếp', w: 1, lv: [
      { name: 'Chưa có' },
      { name: 'Thanh inox treo vá, sạn', price: 300000 },
      { name: 'Kệ gỗ treo + hũ gia vị', price: 1200000 },
      { name: 'Tủ treo kính có đèn', price: 5000000, from: 1 },
    ] },
    { id: 'bep-lo', room: 'bep', name: 'Lò nướng, máy pha', w: 2, lv: [
      { name: 'Chưa có' },
      { name: 'Lò nướng mini', price: 900000 },
      { name: 'Lò nướng + máy xay sinh tố', price: 4000000 },
      { name: 'Máy pha cà phê espresso', price: 15000000, fx: 'Sáng nào cũng có ly cà phê như ngoài tiệm.' },
      { name: 'Tủ lò hấp nướng âm tường', price: 40000000, from: 1 },
    ] },
    { id: 'bep-rac', room: 'bep', name: 'Thùng rác', w: 1, lv: [
      { name: 'Thùng sơn cũ làm thùng rác' },
      { name: 'Thùng rác đạp chân', price: 150000 },
      { name: 'Thùng rác phân loại hai ngăn', price: 700000, fx: 'Ve chai để riêng, cuối tháng bán lấy tiền uống trà.' },
      { name: 'Thùng rác cảm ứng tự đóng', price: 2000000 },
    ] },
    // ----- Phòng tắm -----
    { id: 'wc-san', room: 'wc', name: 'Sàn', w: 1, lv: [
      { name: 'Xi măng loang' },
      { name: 'Gạch mosaic', price: 1500000, from: 1 },
      { name: 'Gạch nhám chống trơn', price: 4000000, from: 1 },
      { name: 'Đá cuội tự nhiên', price: 12000000, from: 1 },
      { name: 'Đá cẩm thạch sưởi sàn', price: 35000000, monthly: 100000, from: 3, fx: 'Sáng mùa lạnh bước vô phòng tắm ấm chân.' },
    ] },
    { id: 'wc-tam', room: 'wc', name: 'Chỗ tắm', w: 2, lv: [
      { name: 'Thau + gáo múc' },
      { name: 'Vòi sen + bình nóng lạnh', price: 2500000, monthly: 80000, from: 1 },
      { name: 'Sen cây nóng lạnh', price: 6000000, monthly: 80000, from: 1 },
      { name: 'Bồn tắm nằm', price: 20000000, monthly: 150000, from: 2 },
      { name: 'Bồn tắm sục massage', price: 60000000, monthly: 250000, from: 4 },
    ] },
    { id: 'wc-bon', room: 'wc', name: 'Bồn cầu', w: 1, lv: [
      { name: 'Xí xổm' },
      { name: 'Bồn cầu thường', price: 1500000, from: 1 },
      { name: 'Bồn cầu liền khối', price: 5000000, from: 1 },
      { name: 'Bồn cầu thông minh tự rửa', price: 18000000, from: 1 },
      { name: 'Bồn cầu tự mở nắp, nắp sưởi ấm', price: 35000000, from: 1, fx: 'Cô Ba về chơi chắc giật mình (bước sau).' },
    ] },
    { id: 'wc-lav', room: 'wc', name: 'Lavabo gương', w: 1, lv: [
      { name: 'Lavabo nứt' },
      { name: 'Lavabo mới', price: 800000, from: 1 },
      { name: 'Tủ lavabo', price: 4000000, from: 1 },
      { name: 'Gương led cảm ứng', price: 10000000, from: 1 },
      { name: 'Lavabo đá đôi', price: 25000000, from: 4 },
    ] },
    { id: 'wc-giat', room: 'wc', name: 'Máy giặt', w: 1, lv: [
      { name: 'Giặt tay' },
      { name: 'Máy giặt cửa trên', price: 4000000, monthly: 60000 },
      { name: 'Máy giặt cửa ngang', price: 10000000, monthly: 50000 },
      { name: 'Máy giặt + máy sấy', price: 25000000, monthly: 120000, from: 3 },
    ] },
    { id: 'wc-ke', room: 'wc', name: 'Kệ phòng tắm', w: 1, lv: [
      { name: 'Chưa có' },
      { name: 'Kệ nhựa dán tường', price: 80000 },
      { name: 'Kệ inox góc hai tầng', price: 500000 },
      { name: 'Tủ gương âm tường có đèn', price: 4000000, from: 1 },
    ] },
    { id: 'wc-tham', room: 'wc', name: 'Thảm chùi chân', w: 1, lv: [
      { name: 'Chưa có' },
      { name: 'Thảm vải', price: 50000 },
      { name: 'Thảm silicon chống trơn', price: 300000 },
      { name: 'Thảm gỗ tre', price: 1200000 },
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
    { id: 'tho-ongba', room: 'tho', name: 'Bàn thờ ông bà', w: 2, lv: [
      { name: 'Bàn thờ cũ của Cô Ba' },
      { name: 'Bàn thờ gỗ', price: 2000000, fx: 'Tết cúng ông bà đàng hoàng.' },
      { name: 'Tủ thờ chạm trổ', price: 10000000, fx: 'Tết cúng ông bà, Cô Ba gọi về vui lắm.' },
      { name: 'Phòng thờ gỗ gõ đỏ', price: 40000000, from: 2, fx: 'Tết cúng ông bà, Cô Ba gọi về vui lắm.' },
    ] },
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
    { id: 'mt-cong', room: 'mt', name: 'Cổng', w: 2, lv: [
      { name: 'Cổng sắt rỉ' },
      { name: 'Cổng sắt sơn mới', price: 2000000, from: 1 },
      { name: 'Cổng xếp inox', price: 6000000, from: 1 },
      { name: 'Cổng nhôm đúc hoa văn', price: 25000000, from: 1 },
      { name: 'Cổng tự động điều khiển từ xa', price: 60000000, from: 4 },
    ] },
    { id: 'mt-son', room: 'mt', name: 'Sơn nhà', w: 2, lv: [
      { name: 'Tường mốc' },
      { name: 'Sơn nước', price: 3000000, from: 1 },
      { name: 'Sơn chống thấm, chọn màu', price: 8000000, from: 1, fx: 'Chọn màu nhà (8 màu). Đổi màu sau tốn 1tr.' },
      { name: 'Ốp đá mặt tiền', price: 40000000, from: 1, fx: 'Giữ màu sơn đã chọn, chân tường ốp đá.' },
    ] },
    { id: 'mt-cua', room: 'mt', name: 'Cửa chính', w: 2, lv: [
      { name: 'Cửa sắt kéo' },
      { name: 'Cửa nhôm kính', price: 5000000, from: 1 },
      { name: 'Cửa gỗ lim', price: 20000000, from: 1 },
      { name: 'Cửa khoá vân tay', price: 35000000, from: 1 },
    ] },
    { id: 'mt-so', room: 'mt', name: 'Bảng số nhà', w: 1, lv: [
      { name: 'Số viết sơn' },
      { name: 'Bảng mica', price: 100000 },
      { name: 'Đèn cổng + bảng số', price: 1000000 },
      { name: 'Bảng số đồng khắc + đèn trụ', price: 8000000 },
    ] },
    { id: 'mt-hien', room: 'mt', name: 'Mái hiên', w: 1, lv: [
      { name: 'Chưa có' },
      { name: 'Mái tôn', price: 2000000, from: 1 },
      { name: 'Bạt xếp tự động', price: 8000000, from: 1 },
      { name: 'Mái kính cường lực', price: 20000000, from: 1 },
    ] },
    { id: 'mt-nen', room: 'mt', name: 'Nâng nền', w: 1, lv: [
      { name: 'Nền thấp', fx: 'Ngập lịch sử là nước vô nhà: mất 2–5tr dọn dẹp.' },
      { name: 'Nâng nền 30 phân', price: 15000000, from: 1, fx: 'Ngập lịch sử nước không vô nhà.' },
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

// ----- Tình huống nhà mình (scheduled: js/systems/home.js tự hẹn) -----
DTC.data.situations.push(
  {
    id: 'nha-sang-ten', face: 'coBa', title: 'Cô Ba sang tên nhà', who: 'none', scheduled: true, deadline: 5,
    say: 'Anh shipper đưa tới một bì thư dày, giấy tờ nhà đóng dấu đỏ. Cô Ba gọi video: “Con trả hết nợ cho cô rồi, cô tin con. Căn nhà bên xóm Hoa Sứ giờ là của con. Muốn sửa, muốn đập xây gì thì làm.”',
    choices: [
      { label: 'Con cảm ơn cô nhiều lắm', effects: [{ home: 'own' }, { xom: 2 }], result: 'Cô Ba cười: “Cảm ơn gì, cô cháu mà.” Nhà giờ đứng tên mình: sửa nhà được rồi (bảng Mua sắm, mục Nhà). Bà Chín nghe tin qua chúc mừng (Thân xóm +2).' },
      { label: 'Hứa sửa nhà đẹp cho cô về ở chơi', effects: [{ home: 'promise' }, { xom: 2 }], result: 'Cô Ba rưng rưng: “Vậy cô chờ đó nha. Chừa cho cô một phòng.” Nhà giờ đứng tên mình: sửa nhà được rồi. Sau này xây nhà phố thì có phòng Cô Ba. (Thân xóm +2)' },
    ],
  },
  {
    id: 'nha-on-ao', face: 'ongTam', title: 'Hàng xóm than ồn', who: 'none', scheduled: true, deadline: 3,
    say: 'Tối qua mở loa hát tới khuya. Sáng nay ông Tám đứng ngoài cổng: “Con ơi, hát thì hát, mà mười giờ rồi là tắt cho ông ngủ với. Chim ông cũng giật mình không hót luôn.”',
    choices: [
      { label: 'Xin lỗi, biếu ông hộp trà', cost: 300000, effects: [{ nhaMoney: -300000 }], result: 'Ông Tám cầm hộp trà cười khà khà: “Ừ, thôi, trẻ mà, vui chút cũng được.”' },
      { label: 'Mặc kệ, nhà mình mà', lazy: true, effects: [{ xom: -3 }], result: 'Ông Tám lắc đầu bỏ về. Bà Chín nghe kể cũng không vui. (Thân xóm −3)' },
      { label: 'Bán luôn cái loa', effects: [{ home: 'sellNoise' }], result: '' },
    ],
  },
  {
    id: 'nha-ngap', face: 'baChin', title: 'Nước vô nhà', who: 'none', scheduled: true, deadline: 3,
    say: 'Mưa lớn, triều cường, nước tràn qua ngạch cửa vô nhà mình. Bà Chín xắn quần đứng trước cửa: “Nhà con nền thấp quá, lần nào ngập cũng vô hết đó.” Dọn dẹp, sửa vặt chắc hết {nha:ngap}.',
    choices: [
      { label: 'Gọi người tới dọn, sửa ({nha:ngap})', effects: [{ home: 'flood' }], result: 'Thợ tới hút nước, lau sàn, sửa ổ điện. Chiều là ở lại được. Nâng nền thì lần sau khỏi lo.' },
      { label: 'Tự dọn, bà Chín qua phụ (tốn nửa)', lazy: true, effects: [{ home: 'floodHalf' }, { xom: 1 }], result: 'Hai bà cháu dọn tới tối, mệt rã. Bà Chín: “Có chuyện là bà qua liền.” (Thân xóm +1) Nâng nền thì lần sau khỏi lo.' },
    ],
  },
);
