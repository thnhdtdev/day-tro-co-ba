// Thoại gốc (không trend). Dưới 12 chữ mỗi câu, giọng miền Nam, gọi người chơi là "chủ trọ".
// Cấu trúc: DTC.data.lines[ai][loại] = [câu...]
//   ai: id kiểu người trong data/tenant-types.js, id người cố định ('tuan', 'bac-sau'), 'chung' hoặc 'coBa'
//        V2: hàng xóm trong hẻm coTu, anhSon, chuBay, baXoi (bà bán xôi), xeRac (người đẩy xe rác), chuHai (chủ Trọ Xanh; khoe: khoe khoang)
// Tìm câu theo thứ tự: người cụ thể → kiểu người → 'chung'. Câu hot trend để riêng ở data/lines-trend.js.
//
// Các loại thoại (theo danh sách "Loại thoại cần viết cho V1" trong kịch bản):
//   Đời thường (js/systems/people.js):
//     motMinh  nói một mình        chao       chào hàng xóm / chủ trọ    vui / than  lúc vui / than phiền
//     diLam    ra khỏi cổng         veNha      về tới nhà                 sang        vừa ngủ dậy
//     veHangXomTot / veHangXomXau  nói về hàng xóm ({ai} = người đó)
//     caiNhau  cãi nhau với người ghét   thanThiet  chào người thân       hatXi       dị ứng mèo
//   Xem phòng ({gia} = số tiền):
//     gioiThieu  tự giới thiệu (5 câu mỗi kiểu)   xemPhong  đứng đợi    dongY  đồng ý thuê
//     mac  mặc cả     boDi  chê mắc bỏ đi     tuChoi  bị từ chối     hetPhong  hết phòng   phongDot  thấy trần dột
//   Thu tiền:  traTien  trả đủ   xinKhat  xin khất   khongCo  hết tiền thật   traNo  trả luôn nợ cũ
//   Ở / đi:    baoDonDi  báo dọn đi   oLai  đổi ý ở lại   giuChan  được giữ chân (nút Giữ chân)   donDiVui / donDiBuon  chào khi đi
//              giamGia / tangGia  được giảm / bị tăng giá   doiPhongOk / doiPhongKhong  được mời đổi phòng
//              hopDongOk / hopDongKhong  được mời ký hợp đồng (V2)
//   Review:    reviewTot / reviewTB / reviewXau  câu đăng lên nhóm review
//   Cô Ba:     chao, meo (mẹo), chuyenCu (kể chuyện cũ), nhanXetTot / nhanXetVua / nhanXetXau (cuối tháng)
DTC.data.lines = {
  chung: {
    // Chương 4 Bước 6A: sau vụ anh Quân hỏi mua dãy hẻm 47 (js/systems/milestone.js talkKind, people.js ngoiCua)
    khongBan: ['Nghe nói chủ không bán, mừng ghê!', 'Chủ trọ giữ dãy cho Cô Ba, có tâm thiệt.', 'Tưởng phải dọn đi rồi chớ.', 'Tiền tỷ mà chủ không ham, nể ghê.', 'Ở đây tiếp, khỏi kiếm chỗ mới!'],
    huTuong: ['Hú hồn, tưởng chủ bán thiệt.', 'Bữa đó tui lo mất ngủ luôn đó.', 'May mà chủ nghĩ lại.', 'Hôm trước tưởng phải ôm đồ đi rồi.', 'Thôi giờ yên tâm ở rồi.'],
    // Chương 3: tối ngồi sân thượng tầng 3 (js/systems/people.js sanThuong)
    sanThuong: ['Gió trên này mát ghê.', 'Ngồi đây coi đèn thành phố đã mắt.', 'Lên đây hóng gió là hết mệt.', 'Ước gì có ly trà đá.', 'Nhìn xuống hẻm thấy nhỏ xíu.', 'Ngồi đây nói chuyện xíu đi.'],
    chao: ['Chào chủ trọ!', 'Ăn cơm chưa đó?', 'Hôm nay nóng ghê ha.', 'Đi đâu đó?', 'Chủ trọ khoẻ hông?', 'Nay rảnh hả chủ trọ?'],
    motMinh: ['Trời nay đẹp ghê.', 'Mai nhớ đóng tiền điện.', 'Đói bụng quá trời.', 'Chiều nay ăn gì ta?', 'Hết nước mắm rồi.', 'Phơi đồ cái đã.'],
    vui: ['Ở đây vui ghê.', 'Hàng xóm dễ thương quá.', 'Phòng ổn áp à nha.', 'Nay trời mát, sướng ghê.'],
    than: ['Nóng muốn xỉu luôn.', 'Muỗi đâu mà nhiều dữ.', 'Cuối tháng rồi, rỗng ví.', 'Ồn quá ngủ không được.'],
    diLam: ['Đi chút nha.', 'Đi công chuyện xíu.', 'Đi làm đây, chào nha!', 'Ra chợ mua đồ cái.'],
    veNha: ['Về rồi nè!', 'Mệt ghê, về nằm cái.', 'Kẹt xe muốn khóc.', 'Về tới nhà là khoẻ.'],
    sang: ['Sáng rồi hả trời.', 'Ngủ ngon ghê.', 'Cho ngủ thêm năm phút…', 'Pha ly cà phê cái.'],
    veHangXomTot: ['{ai} dễ thương ghê.', '{ai} hay cho đồ ăn lắm.', 'Ở gần {ai} vui ghê.'],
    veHangXomXau: ['{ai} ồn quá trời.', 'Coi chừng {ai} đó nha.', 'Hổng ưa {ai} chút nào.'],
    xemPhong: ['Phòng này còn hông chủ trọ?', 'Cho em coi phòng với.', 'Phòng này bao nhiêu vậy?', 'Phòng có cửa sổ hông?'],
    dongY: ['Chốt luôn chủ trọ ơi!', 'Dạ được, mai em dọn đồ qua.', 'Ok, em lấy phòng này.'],
    mac: ['Mắc quá, {gia} được hông?', '{gia} đi chủ trọ, em ở lâu.', 'Bớt xíu đi, {gia} nha?'],
    boDi: ['Mắc quá trời, thôi em đi.', 'Giá này em chịu hổng nổi.'],
    tuChoi: ['Dạ, vậy thôi em đi chỗ khác.', 'Tiếc ghê, chào chủ trọ.'],
    hetPhong: ['Hết phòng rồi hả, thôi em về.'],
    phongDot: ['Trần dột kìa chủ trọ ơi.', 'Phòng này thấm nước hả?'],
    traTien: ['Dạ tiền phòng đây chủ trọ.', 'Gửi chủ trọ, đếm lại nha.', 'Đủ rồi đó nha.', 'Tiền nhà tháng này nè.'],
    xinKhat: ['Cho em khất vài bữa nha.', 'Tháng này kẹt quá chủ trọ ơi.', 'Đầu tháng sau em gửi liền.'],
    khongCo: ['Em hết tiền thiệt mà chủ trọ…', 'Có đâu mà đưa trời ơi.'],
    traNo: ['Trả luôn tiền tháng trước nha.', 'Gửi đủ cả nợ cũ nè.'],
    baoDonDi: ['Cuối tháng sau em dọn đi nha.', 'Em kiếm được chỗ khác rồi.'],
    oLai: ['Thôi em ở lại thêm nha.', 'Nghĩ lại thấy ở đây cũng được.'],
    giuChan: ['Chủ trọ nói vậy thì em ở lại!', 'Thôi được, nể chủ trọ đó nha.', 'Có lòng vậy ai nỡ đi.'],
    donDiVui: ['Ở đây vui lắm, cảm ơn chủ trọ!', 'Có dịp em ghé chơi nha.', 'Nhớ dãy trọ lắm đó.'],
    donDiBuon: ['Thôi em đi, không ở nổi.', 'Chào, khỏi gặp lại.', 'Đi cho rảnh nợ.'],
    giamGia: ['Thiệt hả? Cảm ơn chủ trọ nhiều!', 'Chủ trọ có tâm ghê!'],
    tangGia: ['Tăng nữa hả trời…', 'Vật giá leo thang ghê ha.'],
    caiNhau: ['Ồn vừa thôi chứ!', 'Nói ai đó hả?', 'Đồ gì đâu mà kỳ cục!', 'Nhìn gì mà nhìn?'],
    thanThiet: ['Ê, chiều nay đi ăn hông?', 'Có đồ ăn để phần nè!', 'Bữa nay vui hông?'],
    doiPhongOk: ['Ok, chuyển liền chủ trọ ơi!', 'Phòng đó được đó, em chịu.'],
    doiPhongKhong: ['Phòng đó tệ hơn, em hổng chịu.', 'Thôi em ở đây quen rồi.'],
    quayLai: ['Chủ trọ còn phòng hông? Em quay lại nè!', 'Nhớ dãy trọ quá, cho em ở lại nha.', 'Em với bạn gái muốn thuê lại đó chủ trọ.', 'Đi đâu cũng không bằng ở đây.'],
    hopDongOk: ['Ký luôn, ở đây yên tâm rồi.', 'Dạ được, em ở dài dài.', 'Có giấy tờ đàng hoàng, em thích.'],
    hopDongKhong: ['Để em suy nghĩ thêm đã.', 'Thôi, em chưa muốn ràng buộc.', 'Ở đây chưa ưng lắm, khoan ký.'],
    hatXi: ['Hắt xì! Mèo ai vậy trời!', 'Hắt xì… ngứa mũi quá.'],
    reviewTot: ['Chủ trọ dễ thương, phòng ổn áp, 10 điểm!', 'Ở mấy tháng mà như nhà mình.', 'Hàng xóm tốt, giá mềm, nên thuê.'],
    reviewTB: ['Cũng được, giá vậy là tạm.', 'Không có gì để chê, cũng không gì để khen.'],
    reviewXau: ['Phòng xuống cấp, chủ trọ làm lơ.', 'Ở không nổi, né gấp mọi người ơi.', 'Giá chát mà phòng như kho.'],
  },

  'sinh-vien': {
    gioiThieu: ['Em học năm hai, ở gần trường lắm.', 'Em đi học về là ngủ, ít ồn lắm.', 'Em mới lên thành phố nhập học.', 'Em tìm phòng rẻ rẻ, có wifi là được.', 'Mẹ em gửi tiền đúng hẹn lắm.'],
    vui: ['Phòng chill ghê chủ trọ ơi!', 'Qua môn rồi, vui quá!', 'Wifi mạnh, cày phim đã ghê.'],
    than: ['Wifi lag quá, deadline tới rồi.', 'Mai thi mà chưa học chữ nào.', 'Hết mì gói rồi trời.'],
    motMinh: ['Còn ba ngày nữa nộp bài.', 'Ăn mì gói tiếp thôi.', 'Học nhóm tới khuya rồi.'],
    diLam: ['Đi học đây, trễ rồi!', 'Lên thư viện chút.'],
    veNha: ['Học cả ngày, rã rời.', 'Về ngủ cái đã.'],
    sang: ['Trễ học rồi trời ơi!', 'Báo thức kêu hồi nào vậy?'],
    xinKhat: ['Mẹ em chưa gửi tiền, khất nha.', 'Học bổng chưa về, chủ trọ ơi.'],
    reviewTot: ['Gần trường, wifi mạnh, chủ trọ hiền.', 'Sinh viên nghèo mà ở sướng ghê.'],
    reviewXau: ['Wifi như rùa, học hành gì nổi.', 'Ồn quá, ôn thi không được.'],
  },
  'cap-doi': {
    gioiThieu: ['Tụi em mới dọn về sống chung.', 'Hai đứa đi làm cả ngày à.', 'Tụi em cần chỗ yên tĩnh xíu.', 'Phòng có nước nóng hông chủ trọ?', 'Tụi em ở lâu dài, không đi đâu.'],
    vui: ['Phòng xinh, tụi em ưng lắm.', 'Tối nay nấu lẩu nha anh!', 'Có tổ ấm nhỏ rồi nè.'],
    than: ['Phòng bên ồn quá trời.', 'Giận rồi, đừng nói chuyện.', 'Nước nóng hồi nào mới có?'],
    motMinh: ['Cuối tuần đi chơi đâu ta?', 'Để dành tiền cưới nè.', 'Ai rửa chén bữa nay?'],
    diLam: ['Hai đứa đi làm đây!', 'Đi siêu thị chút nha.'],
    veNha: ['Về nhà nấu cơm thôi.', 'Mệt ghê, ôm cái coi.'],
    reviewTot: ['Phòng xinh như tổ ấm, tụi mình mê.', 'Yên tĩnh, có nước nóng, 10 điểm.'],
    reviewXau: ['Hàng xóm ồn, cãi nhau hoài luôn.', 'Không có chút riêng tư nào.'],
  },
  shipper: {
    gioiThieu: ['Em chạy ship, đi sớm về khuya.', 'Có chỗ để xe hông chủ trọ?', 'Em ở đâu cũng được, miễn rẻ.', 'Em ít ở nhà lắm, yên tâm.', 'Cổng mấy giờ khoá vậy chủ trọ?'],
    vui: ['Cổng mở khuya, quá đỉnh!', 'Nay chạy được nhiều đơn.', 'Khách bo thêm, sướng ghê.'],
    than: ['Xe ai chắn lối vậy trời.', 'Khách bom hàng nữa rồi.', 'Mưa ướt hết đơn rồi.'],
    motMinh: ['Còn ba đơn nữa thôi.', 'Xăng lên giá nữa rồi.', 'Bơm bánh xe cái đã.'],
    diLam: ['Đi chạy đơn đây!', 'Lên đường, kiếm cơm!', 'Có đơn rồi, đi liền!'],
    veNha: ['Hết đơn, về nghỉ chân.', 'Mưa ướt hết trơn.', 'Ê ẩm cả người.'],
    reviewTot: ['Cổng mở khuya, có chỗ để xe, ưng!', 'Chủ trọ dễ, shipper ở thoải mái.'],
    reviewXau: ['Xe để ngoài mưa, ướt hoài.', 'Về khuya là bị càm ràm.'],
  },
  'ban-online': {
    gioiThieu: ['Em bán quần áo online á.', 'Em cần chỗ để hàng xíu.', 'Wifi mạnh hông chủ trọ? Em live.', 'Em làm ở nhà, ít đi đâu.', 'Shop em đang đông đơn lắm.'],
    vui: ['Chốt đơn mỏi tay luôn!', 'Live nay đông người xem quá!', 'Hết hàng rồi, sướng ghê.'],
    than: ['Mạng rớt, mất live rồi!', 'Khách hỏi giá rồi seen.', 'Hàng về trễ, khách la.'],
    motMinh: ['Gói hàng cái đã.', 'Chụp hình sản phẩm nè.', 'Đơn này ship đi đâu ta?'],
    diLam: ['Ra bưu điện gửi hàng.', 'Đi lấy hàng chút nha.'],
    veNha: ['Lấy hàng về rồi nè.', 'Tối nay live tiếp.'],
    reviewTot: ['Wifi mạnh, live không giật, chủ trọ cho để hàng.', 'Làm ăn ở đây hên ghê.'],
    reviewXau: ['Mạng rớt hoài, mất cả chục đơn.', 'Không có chỗ để hàng gì hết.'],
  },
  'huu-tri': {
    tang3: ['Lên tầng 3 hả? Thôi con ơi, gối tui hổng chịu nổi.', 'Ba tầng lầu, bác leo tới nơi là hết hơi.', 'Tầng 3 cao quá, bớt cho bác chút nha.'],
    gioiThieu: ['Bác về hưu, ở một mình.', 'Bác cần chỗ yên tĩnh thôi con.', 'Con cái ở xa, bác ở thuê.', 'Bác ở đâu là ở lâu lắm.', 'Bác thích trồng cây, có sân hông?'],
    vui: ['Dãy này có hậu ghê.', 'Nay trời mát, dễ chịu.', 'Mấy đứa nhỏ ngoan quá.'],
    than: ['Trẻ giờ ồn quá trời.', 'Lưng bác nhức quá.', 'Hàng ai chất đầy lối đi vậy?'],
    motMinh: ['Cây kiểng ra bông rồi.', 'Để bác pha bình trà.', 'Nghe radio tin thời sự cái.'],
    chao: ['Ăn sáng chưa con?', 'Lại đây bác hỏi nè.', 'Đi đâu sớm vậy con?'],
    diLam: ['Bác đi chợ xíu.', 'Bác ra công viên chút.', 'Bác đi tập dưỡng sinh.'],
    veNha: ['Chợ nay rau mắc ghê.', 'Gặp mấy ông bạn già vui ghê.'],
    sang: ['Bác dậy từ năm giờ lận.', 'Tưới cây cái đã.'],
    reviewTot: ['Yên tĩnh, có cây xanh, người già ở hợp.', 'Chủ trọ lễ phép, bác thương.'],
    reviewXau: ['Bọn trẻ ồn ào, già này không ở nổi.', 'Lối đi chất đầy hàng, té mấy lần.'],
  },
  streamer: {
    gioiThieu: ['Em làm streamer game á.', 'Phòng có máy lạnh hông chủ trọ?', 'Em cần wifi thật mạnh.', 'Em thức khuya nhưng nhỏ tiếng.', 'Kênh em mấy chục ngàn sub lận.'],
    vui: ['Setup phòng này xịn sò!', 'Lên rank rồi anh em ơi!', 'Donate ầm ầm luôn!'],
    than: ['Rớt mạng giữa trận, tức ghê.', 'Nóng quá, máy nóng theo.', 'Ping cao quá trời.'],
    motMinh: ['Nay stream game gì ta?', 'Còn 500 sub nữa thôi.', 'Chỉnh đèn cho đẹp cái.'],
    diLam: ['Đi offline với fan nè.', 'Đi mua bàn phím mới.'],
    veNha: ['Về stream liền thôi.', 'Bật máy lên nè.'],
    sang: ['Mới ngủ có hai tiếng…', 'Trưa rồi hả?'],
    reviewTot: ['Wifi mạnh, có máy lạnh, stream mượt!', 'Chủ trọ chịu chơi, setup ngon.'],
    reviewXau: ['Mạng như rùa, stream giật lag.', 'Hàng xóm khó tính, nói chút la liền.'],
  },

  // ----- V2: kiểu người mới (Chương 2) -----
  'van-phong': {
    gioiThieu: ['Em làm văn phòng, đi sáng về chiều.', 'Em cần chỗ yên tĩnh để ngủ thôi.', 'Phòng có máy lạnh hông chủ trọ?', 'Em ký hợp đồng dài cũng được.', 'Cuối tuần em hay làm ở nhà.'],
    vui: ['Về tới nhà mát rượi, đã ghê.', 'Được tăng lương rồi nè!', 'Nay họp ít, sướng ghê.'],
    than: ['Mai họp sớm mà ồn quá.', 'Cúp điện, laptop hết pin rồi.', 'Sếp nhắn lúc 11 giờ đêm…'],
    motMinh: ['Còn ba cái báo cáo nữa.', 'Thứ hai lại tới rồi.', 'Ăn trưa gì đây ta?'],
    diLam: ['Đi làm đây, kẹt xe nữa rồi.', 'Lên công ty chút nha.'],
    veNha: ['Tan ca rồi, mệt muốn xỉu.', 'Về nhà nằm cái đã.'],
    sang: ['Bảy giờ rồi, trễ giờ chấm công!', 'Cà phê, phải có cà phê.'],
    xinKhat: ['Công ty trễ lương, khất vài bữa nha.', 'Lương về là em gửi liền.'],
    reviewTot: ['Yên tĩnh, có máy lạnh, đi làm về là ngủ ngon.', 'Chủ trọ chuyên nghiệp, hợp đồng rõ ràng.'],
    reviewXau: ['Đêm ồn quá, sáng đi làm như zombie.', 'Cúp điện hoài, làm việc không nổi.'],
  },
  'cong-nhan': {
    gioiThieu: ['Em làm công nhân khu chế xuất.', 'Em ở đâu cũng được, rẻ là được.', 'Có chỗ phơi đồ hông chủ trọ?', 'Em hay tăng ca về khuya á.', 'Em ở với người cùng quê cũng được.'],
    vui: ['Tháng này tăng ca, có thêm tiền!', 'Chủ nhật được nghỉ, sướng ghê.', 'Ở đây như nhà mình.'],
    than: ['Tăng ca mỏi lưng quá trời.', 'Lương chưa về, kẹt ghê.', 'Cổng khoá rồi, về trễ chút thôi mà.'],
    motMinh: ['Gửi tiền về quê cho má.', 'Mai ca sáng hay ca chiều ta?', 'Mua gói mì ăn tạm.'],
    diLam: ['Vô ca rồi, đi nha!', 'Xe đưa đón tới rồi.'],
    veNha: ['Tan ca rồi, đói bụng quá.', 'Mười giờ mới về tới, mệt ghê.'],
    sang: ['Năm giờ sáng rồi, dậy thôi.', 'Ca sáng, ráng lên.'],
    xinKhat: ['Công ty chưa phát lương, khất xíu nha.', 'Em gửi tiền về quê rồi, kẹt quá.'],
    reviewTot: ['Giá mềm, chủ trọ dễ, công nhân ở hợp lắm.', 'Có chỗ phơi đồ, cổng mở khuya, ưng.'],
    reviewXau: ['Về trễ là bị khoá cổng ngoài đường.', 'Giá đội lên hoài, công nhân chịu không nổi.'],
  },
  'gia-dinh': {
    gioiThieu: ['Vợ chồng em có bé hai tuổi.', 'Phòng có an toàn cho con nít hông?', 'Nhà em cần nước nóng tắm cho bé.', 'Tụi em ở lâu dài, ổn định lắm.', 'Bé nhà em ngoan, ít khóc lắm.'],
    vui: ['Bé cười suốt, ở đây hợp ghê.', 'Có cây xanh cho bé chơi rồi.', 'Hàng xóm ai cũng thương bé.'],
    than: ['Ồn quá, bé giật mình khóc.', 'Sữa bỉm tốn quá trời.', 'Nước nóng hư rồi, bé tắm sao?'],
    motMinh: ['Tới giờ bé ngủ trưa rồi.', 'Mai đưa bé đi chích ngừa.', 'Đồ chơi bé vứt khắp nơi.'],
    chao: ['Bé ơi, chào cô chú đi con!', 'Ăn cơm chưa chủ trọ?'],
    diLam: ['Gửi bé đi nhà trẻ cái.', 'Đưa bé ra công viên chơi.'],
    veNha: ['Đón bé về rồi nè.', 'Bé ngủ quên trên xe luôn.'],
    sang: ['Bé dậy từ năm giờ…', 'Pha sữa cho bé cái đã.'],
    reviewTot: ['An toàn, sạch sẽ, có nước nóng, gia đình ở rất ưng.', 'Hàng xóm thương con nít, chủ trọ chu đáo.'],
    reviewXau: ['Ồn tới khuya, con nít ngủ không được.', 'Không an toàn cho trẻ nhỏ chút nào.'],
  },
  'nuoc-ngoai': {
    gioiThieu: ['Xin chào! Tôi thích Việt Nam lắm.', 'Tôi dạy tiếng Anh ở gần đây.', 'Phòng có máy lạnh không ạ?', 'Tôi nói tiếng Việt… một chút xíu.', 'Wifi mạnh không? Tôi gọi video về nhà.'],
    chao: ['Xin chào! Khỏe không?', 'Chào buổi sáng chủ trọ!', 'Ăn cơm chưa? Tôi biết nói rồi!'],
    vui: ['Phở ở đây ngon quá trời!', 'Tôi thích hẻm này, rất vui.', 'Cà phê sữa đá, number one!'],
    than: ['Nóng quá, tôi tan chảy.', 'Giấy tờ khó hiểu quá.', 'Cúp nước, tôi chưa tắm…'],
    motMinh: ['“Cảm ơn”… “xin lỗi”… học tiếp.', 'Gọi video về cho mẹ cái.', 'Hôm nay ăn bánh mì nữa.'],
    diLam: ['Tôi đi dạy học nhé.', 'Đi khám phá thành phố!'],
    veNha: ['Xe máy nhiều quá trời!', 'Mệt nhưng vui lắm.'],
    xinKhat: ['Thẻ ngân hàng tôi bị khoá, đợi chút nhé?'],
    baoDonDi: ['Công ty cho tôi về nước gấp, xin lỗi nhé.', 'Visa sắp hết, tôi phải về rồi.'],
    donDiVui: ['Tôi sẽ nhớ hẻm này lắm!', 'Cảm ơn chủ trọ, hẹn gặp lại!'],
    reviewTot: ['Chủ trọ rất tốt, hàng xóm thân thiện. 10/10!', 'Sạch sẽ, có máy lạnh, tôi giới thiệu bạn bè.'],
    reviewXau: ['Giấy tờ rắc rối, không ai giúp.', 'Cúp nước hoài, tôi không chịu nổi.'],
  },
  'nghe-si': {
    gioiThieu: ['Em vẽ tranh, làm tự do.', 'Phòng có cửa sổ sáng hông chủ trọ?', 'Em cần yên tĩnh để sáng tác.', 'Tháng nào bán được tranh là dư dả.', 'Em thích chỗ có cây có gió.'],
    vui: ['Ánh sáng chiều nay đẹp quá!', 'Bán được bức tranh rồi!', 'Cảm hứng tới rồi nè.'],
    than: ['Ồn quá, mất hết cảm hứng.', 'Tháng này chưa ai mua tranh.', 'Đừng làm phiền em lúc vẽ mà…'],
    motMinh: ['Màu này pha chưa tới.', 'Vẽ con mèo ngoài hẻm cái.', 'Nghệ thuật là đói, mà vui.'],
    diLam: ['Ra phố ký họa chút.', 'Đi giao tranh cho khách.'],
    veNha: ['Về vẽ tiếp thôi.', 'Mua thêm màu rồi nè.'],
    sang: ['Trưa rồi hả? Vẽ tới sáng mà.', 'Sáng nay sương đẹp ghê.'],
    xinKhat: ['Tranh chưa bán được, khất em nha.', 'Khách chưa trả tiền tranh, chủ trọ ơi.'],
    reviewTot: ['Phòng sáng, yên tĩnh, vẽ hoài không chán.', 'Chủ trọ thông cảm cho dân nghệ sĩ.'],
    reviewXau: ['Ồn ào, không sáng tác nổi.', 'Chủ trọ đòi tiền gắt quá.'],
  },

  // ----- Người cố định -----
  tuan: {
    xinKhat: ['Cho em khất thêm tháng nữa nha.', 'Tháng sau em trả đủ, hứa luôn.'],
    traTien: ['Nè, em trả tháng này trước.', 'Tiền nhà đúng ngày nha chủ trọ!'],
    than: ['Tháng này em kẹt quá chủ trọ.', 'Em trả liền mà, đợi em xíu.'],
    chao: ['Em chào chủ trọ!', 'Bác Sáu khoẻ hông bác?', 'Có cần em chở đi đâu hông?'],
    motMinh: ['Ráng chạy thêm đơn trả nợ.', 'Nợ chủ trọ, nhớ hoài.'],
  },
  'bac-sau': {
    tangGia: ['Ở với con Ba mười năm mà…', 'Để bác gọi con Ba coi sao.'],
    hetChuyen: ['Dạo này êm, bác không nghe gì.', 'Ai cũng hiền, bác hết chuyện kể rồi.'],
    chao: ['Tuấn ơi, ăn gì chưa con?', 'Chủ trọ mới đó hả?', 'Con lại đây bác nói nghe.'],
    motMinh: ['Hồi xưa con Ba hiền lắm.', 'Ở đây mười năm rồi đó.', 'Dãy này hồi xưa toàn ruộng.'],
  },

  // ----- V2 Bước 5: hàng xóm trong hẻm (data/hood.js). tinDon: chuyện kể khi ghé · rao: rao hàng ngoài hẻm -----
  coTu: {
    chao: ['Ghé chơi nè con!', 'Tiệm con sao rồi?', 'Nay dãy trọ êm hông?', 'Ngồi đây cô kể nghe nè.'],
    motMinh: ['Nghỉ bán rồi, rảnh quá trời.', 'Hai chục năm bán tạp hoá đó.', 'Ngồi hóng gió cho mát.', 'Mì gói nhập chỗ quen nha con.'],
    tinDon: ['Nhà số 12 mới đổi xe, chắc trúng số.', 'Con mèo nhà bà Năm lại đi lạc nữa rồi.', 'Nghe nói giá điện sắp tăng đó con.',
      'Thằng nhỏ đầu hẻm đậu đại học rồi, mừng ghê.', 'Dạo này hẻm mình đông người lạ lắm.', 'Chợ sáng nay rau lên giá quá trời.'],
  },
  anhSon: {
    chao: ['Ly như cũ hả chủ trọ?', 'Ngồi chơi nè!', 'Nay quán đông ghê.', 'Ghé làm ly đá nha.'],
    motMinh: ['Cà phê sữa đá đây!', 'Hôm nay pha đậm nha.', 'Wifi quán mạnh nhất hẻm.', 'Bạc xỉu hết đá rồi.'],
    tinDon: ['Sáng nay có hai người ghé hỏi phòng đó.', 'Bên kia đường mới mở tiệm trà sữa.', 'Khách quán khen dãy trọ mình sạch.',
      'Dân văn phòng thích ngồi đây làm việc lắm.', 'Có ông khách hỏi thuê mặt bằng cuối hẻm.'],
  },
  chuBay: {
    chao: ['Chủ trọ đó hả? Lại đây.', 'Giấy tờ đủ hết chưa con?', 'Tối nay họp tổ nha.', 'Ăn cơm chưa con?'],
    motMinh: ['Sổ quỹ tháng này…', 'Đèn hẻm lại cháy nữa.', 'Phường mới gửi công văn.', 'Hẻm này phải sạch, phải đẹp.'],
    tinDon: ['Phường sắp làm lại đường cống đó.', 'Tổ mình năm nay thi đua khu phố văn hoá.', 'Nhớ nhắc người thuê đổ rác đúng giờ.',
      'Ai mới dọn tới thì khai báo liền nha.', 'Cuối năm tổ mình làm tiệc, dãy trọ góp vui.'],
  },
  chuHai: {
    chao: ['Chủ trọ khoẻ hông?', 'Làm ly cà phê hông?', 'Bên chú hết phòng rồi.', 'Hai dãy mình hên ghê.'],
    motMinh: ['Phòng mới tinh nè!', 'Giá rẻ nhất hẻm nè!', 'Khách ơi, ghé coi phòng!', 'Mới sơn lại, đẹp chưa?'],
    khoe: ['Bên chú mới lắp máy lạnh hết.', 'Tháng này bên chú kín phòng.', 'Làm ăn mà, ai rẻ người ta ở.', 'Chú làm trọ ba chục năm rồi.'],
  },
  // Chương 4 Bước 5B: chị Diễm quản lý Ổ Mây (hood-scene.js đứng trước Ổ Mây thay chú Hai)
  chiDiem: {
    chao: ['Hi anh chị chủ trọ!', 'Ghé Ổ Mây uống trà nha!', 'Cuối tuần bên em có workshop.', 'Hàng xóm mình dễ thương ghê.'],
    motMinh: ['Live tour phòng nè mọi người!', 'Khoá vân tay, quẹt là vô!', 'Phòng trắng tinh, lên hình xịn lắm.', 'Thả tim cho Ổ Mây nha!'],
    khoe: ['Tuần này Ổ Mây full phòng rồi.', 'Bên em đóng tiền bằng app luôn.', 'Cư dân Ổ Mây toàn creator đó.', 'Clip tour phòng mới lên xu hướng.'],
  },
  // Chương 3: mùa metro thi công (viewing.js: người xem than đường đào)
  metro: {
    nguoiXemGa: ['Ga metro có năm phút đi bộ, tiện ghê!', 'Em đi metro đi làm, ở đây là chuẩn bài.', 'Gần ga mà hẻm yên tĩnh, kiếm đâu ra.', 'Nghe nói từ ga đi bộ vô đây gần xịt.'],
    nhinTau: ['Ga gần quá trời!', 'Tàu chạy êm ghê!', 'Mai đi làm bằng metro nè.', 'Ủa tàu tới rồi kìa!', 'Ngồi đây coi tàu chạy cũng vui.'],
    nguoiXem: ['Đường đào tùm lum, kiếm muốn xỉu.', 'Rào chắn đầu hẻm, em chạy vòng ba vòng mới tới.', 'Bụi quá trời, mà nghe nói metro xong là ngon lắm.', 'Gần công trường metro hả? Ồn hông chủ trọ?'],
  },
  baXoi: { rao: ['Xôi nóng đâyyy!', 'Xôi mặn xôi ngọt đây!', 'Xôi gấc xôi đậu nè!'] },
  xeRac: { rao: ['Rác đâyyy!', 'Đổ rác nè bà con ơi!', 'Leng keng… rác đây!'] },

  coBa: {
    chao: ['Alo con! Cô Ba nè.', 'Đà Lạt lạnh ghê con ơi.'],
    meo: ['Mẹo nè: phòng sửa đẹp thì giá cao mà người ta vẫn vui.', 'Mẹo nè: đừng để người già ở sát streamer, tụi nó ghét nhau lắm.',
      'Mẹo nè: bác Sáu biết hết chuyện trong dãy, hỏi bác đi.', 'Mẹo nè: nhớ đăng ký tạm trú cho người mới, phường hay kiểm tra.',
      'Mẹo nè: sinh viên với shipper hợp nhau lắm đó.', 'Mẹo nè: đồ hư thì sửa liền, để lâu người ta buồn.',
      'Mẹo nè: mặc cả thì đưa giá nhích hơn chút, đừng hét giá.', 'Mẹo nè: dư tiền thì trả thêm nợ, đỡ lãi đỡ lo.'],
    meo2: ['Mẹo nè: gia đình có con nhỏ mà ở sát streamer là khổ lắm đó.', 'Mẹo nè: người nước ngoài với dân văn phòng hợp nhau ghê.',
      'Mẹo nè: ký hợp đồng thì người ta ít bỏ đi, mà con không tăng giá được.', 'Mẹo nè: thu điện giá cao thì dư tiền, mà người thuê than đó.',
      'Mẹo nè: công nhân với shipper hay nhậu chung, hợp nhau lắm.', 'Mẹo nè: nghệ sĩ hay kẹt tiền, mà ở lâu với người hiểu họ.'],
    chuyenCu: ['Hồi cô mới xây dãy này, hẻm còn là đường đất.', 'Bác Sáu dọn vô đầu tiên, phụ cô sơn tường đó.',
      'Năm đó mưa ngập tới gối, cả dãy ngồi trên giường ăn mì.', 'Thằng Tuấn hồi mới lên chở cô đi chợ hoài, tốt bụng lắm.',
      'Hồi xưa có cặp cưới nhau ở đây, giờ con tụi nó lớn rồi.'],
    nhanXetTot: ['Tháng này con làm tốt ghê, cô mừng lắm!', 'Dãy trọ vui vẻ vậy là cô yên tâm rồi.', 'Giỏi quá con ơi, cứ vậy mà làm.'],
    nhanXetVua: ['Cũng được con, ráng thêm chút nữa.', 'Không tệ, mà nhớ để ý người thuê nha.'],
    nhanXetXau: ['Tháng này hơi căng hen con. Bình tĩnh, cô tin con.', 'Coi chừng tiền bạc nha con, nợ ngân hàng không đợi đâu.'],
  },

  // Bình luận dưới bài trên nhóm review (không dùng tên mạng xã hội thật)
  binhLuan: {
    tot: ['Ủa trọ này ở đâu vậy, xin địa chỉ!', 'Mình từng ở, chủ trọ dễ thương thiệt.', 'Còn phòng không ạ, ib em với.', 'Giá vậy là mềm rồi đó.', 'Hóng phòng trống!'],
    tb: ['Cũng tạm tạm ha.', 'Giá vậy chấp nhận được.', 'Có wifi không bạn?', 'Ủa có cho nuôi mèo không?'],
    xau: ['Né gấp mọi người ơi.', 'Chủ trọ vô rep đi kìa.', 'Trời ơi khổ thân bạn.', 'Mình cũng từng gặp y chang.', 'Thôi khỏi thuê.'],
    ten: ['Minh Thư', 'Hoàng Long', 'Bé Na', 'Tuấn Kiệt', 'Ngọc Hân', 'Phú Quý', 'Thanh Vy', 'Đức Anh', 'Mỹ Linh', 'Gia Bảo'],
  },
};
