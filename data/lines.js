// Thoại gốc (không trend). Dưới 12 chữ mỗi câu, giọng miền Nam, gọi người chơi là "chủ trọ".
// Cấu trúc: DTC.data.lines[ai][loại] = [câu...]
//   ai: id kiểu người trong data/tenant-types.js, id người cố định ('tuan', 'bac-sau'), 'chung' hoặc 'coBa'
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
//   Ở / đi:    baoDonDi  báo dọn đi   oLai  đổi ý ở lại   donDiVui / donDiBuon  chào khi đi
//              giamGia / tangGia  được giảm / bị tăng giá   doiPhongOk / doiPhongKhong  được mời đổi phòng
//   Review:    reviewTot / reviewTB / reviewXau  câu đăng lên nhóm review
//   Cô Ba:     chao, meo (mẹo), chuyenCu (kể chuyện cũ), nhanXetTot / nhanXetVua / nhanXetXau (cuối tháng)
DTC.data.lines = {
  chung: {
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
    donDiVui: ['Ở đây vui lắm, cảm ơn chủ trọ!', 'Có dịp em ghé chơi nha.', 'Nhớ dãy trọ lắm đó.'],
    donDiBuon: ['Thôi em đi, không ở nổi.', 'Chào, khỏi gặp lại.', 'Đi cho rảnh nợ.'],
    giamGia: ['Thiệt hả? Cảm ơn chủ trọ nhiều!', 'Chủ trọ có tâm ghê!'],
    tangGia: ['Tăng nữa hả trời…', 'Vật giá leo thang ghê ha.'],
    caiNhau: ['Ồn vừa thôi chứ!', 'Nói ai đó hả?', 'Đồ gì đâu mà kỳ cục!', 'Nhìn gì mà nhìn?'],
    thanThiet: ['Ê, chiều nay đi ăn hông?', 'Có đồ ăn để phần nè!', 'Bữa nay vui hông?'],
    doiPhongOk: ['Ok, chuyển liền chủ trọ ơi!', 'Phòng đó được đó, em chịu.'],
    doiPhongKhong: ['Phòng đó tệ hơn, em hổng chịu.', 'Thôi em ở đây quen rồi.'],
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

  coBa: {
    chao: ['Alo con! Cô Ba nè.', 'Đà Lạt lạnh ghê con ơi.'],
    meo: ['Mẹo nè: phòng sửa đẹp thì giá cao mà người ta vẫn vui.', 'Mẹo nè: đừng để người già ở sát streamer, tụi nó ghét nhau lắm.',
      'Mẹo nè: bác Sáu biết hết chuyện trong dãy, hỏi bác đi.', 'Mẹo nè: nhớ đăng ký tạm trú cho người mới, phường hay kiểm tra.',
      'Mẹo nè: sinh viên với shipper hợp nhau lắm đó.', 'Mẹo nè: đồ hư thì sửa liền, để lâu người ta buồn.',
      'Mẹo nè: mặc cả thì đưa giá nhích hơn chút, đừng hét giá.', 'Mẹo nè: dư tiền thì trả thêm nợ, đỡ lãi đỡ lo.'],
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
