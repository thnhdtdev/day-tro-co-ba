// Thoại gốc (không trend). Dưới 12 chữ mỗi câu, giọng miền Nam, gọi người chơi là "chủ trọ".
// Cấu trúc: DTC.data.lines[ai][loại] = [câu...]
//   ai: id kiểu người trong data/tenant-types.js, id người cố định ('tuan', 'bac-sau'), 'chung' hoặc 'coBa'
//   loại đang dùng (js/systems/people.js):
//     motMinh  nói một mình        chao    chào hàng xóm / chủ trọ
//     vui      lúc vui             than    lúc than phiền
//     diLam    lúc ra khỏi cổng     veNha   lúc về tới nhà
//     sang     vừa ngủ dậy
//   Xem phòng, thu tiền ({gia} được thay bằng số tiền):
//     gioiThieu  câu tự giới thiệu trên thẻ hồ sơ     xemPhong  đứng đợi xem phòng
//     dongY      đồng ý thuê        mac      mặc cả ({gia})     boDi     giá cao quá, bỏ đi
//     tuChoi     bị chủ trọ từ chối  hetPhong  phòng đã có người thuê   phongDot  thấy trần dột
//     traTien    trả tiền phòng      xinKhat  xin khất
//   Bước 3:
//     khongCo    bị đòi mà hết tiền thật     traNo   trả luôn tiền khất tháng trước
//     baoDonDi   báo cuối tháng sau dọn đi  oLai    đổi ý ở lại     donDiVui / donDiBuon  chào khi dọn đi
//     giamGia    được giảm giá               tangGia bị tăng giá
//     reviewTot / reviewTB / reviewXau  câu review để lại khi dọn đi (đăng lên nhóm review)
//   Bước 4:
//     caiNhau    cãi nhau với hàng xóm ghét   thanThiet  chào hàng xóm thân
//     doiPhongOk / doiPhongKhong  được mời đổi phòng     hatXi  dị ứng mèo
// Tìm câu theo thứ tự: người cụ thể → kiểu người → 'chung'. Câu hot trend để riêng ở data/lines-trend.js.
DTC.data.lines = {
  chung: {
    chao: ['Chào chủ trọ!', 'Ăn cơm chưa đó?', 'Hôm nay nóng ghê ha.', 'Đi đâu đó?'],
    motMinh: ['Trời nay đẹp ghê.', 'Mai nhớ đóng tiền điện.', 'Đói bụng quá trời.'],
    vui: ['Ở đây vui ghê.', 'Hàng xóm dễ thương quá.'],
    than: ['Nóng muốn xỉu luôn.', 'Muỗi đâu mà nhiều dữ.'],
    diLam: ['Đi chút nha.', 'Đi công chuyện xíu.'],
    veNha: ['Về rồi nè!', 'Mệt ghê, về nằm cái.'],
    sang: ['Sáng rồi hả trời.', 'Ngủ ngon ghê.'],
    xemPhong: ['Phòng này còn hông chủ trọ?', 'Cho em coi phòng với.', 'Phòng này bao nhiêu vậy?'],
    dongY: ['Chốt luôn chủ trọ ơi!', 'Dạ được, mai em dọn đồ qua.', 'Ok, em lấy phòng này.'],
    mac: ['Mắc quá, {gia} được hông?', '{gia} đi chủ trọ, em ở lâu.', 'Bớt xíu đi, {gia} nha?'],
    boDi: ['Mắc quá trời, thôi em đi.', 'Giá này em chịu hổng nổi.'],
    tuChoi: ['Dạ, vậy thôi em đi chỗ khác.', 'Tiếc ghê, chào chủ trọ.'],
    hetPhong: ['Hết phòng rồi hả, thôi em về.'],
    phongDot: ['Trần dột kìa chủ trọ ơi.', 'Phòng này thấm nước hả?'],
    traTien: ['Dạ tiền phòng đây chủ trọ.', 'Gửi chủ trọ, đếm lại nha.', 'Đủ rồi đó nha.'],
    xinKhat: ['Cho em khất vài bữa nha.', 'Tháng này kẹt quá chủ trọ ơi.'],
    khongCo: ['Em hết tiền thiệt mà chủ trọ…', 'Có đâu mà đưa trời ơi.'],
    traNo: ['Trả luôn tiền tháng trước nha.', 'Gửi đủ cả nợ cũ nè.'],
    baoDonDi: ['Cuối tháng sau em dọn đi nha.', 'Em kiếm được chỗ khác rồi.'],
    oLai: ['Thôi em ở lại thêm nha.', 'Nghĩ lại thấy ở đây cũng được.'],
    donDiVui: ['Ở đây vui lắm, cảm ơn chủ trọ!', 'Có dịp em ghé chơi nha.'],
    donDiBuon: ['Thôi em đi, không ở nổi.', 'Chào, khỏi gặp lại.'],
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
  'sinh-vien': { gioiThieu: ['Em học năm hai, ở gần trường lắm.', 'Em đi học về là ngủ, ít ồn lắm.', 'Em mới lên thành phố nhập học.', 'Em tìm phòng rẻ rẻ, có wifi là được.', 'Mẹ em gửi tiền đúng hẹn lắm.'],  vui: ['Phòng chill ghê chủ trọ ơi!'], than: ['Wifi lag quá, deadline tới rồi.'] },
  'cap-doi':   { gioiThieu: ['Tụi em mới dọn về sống chung.', 'Hai đứa đi làm cả ngày à.', 'Tụi em cần chỗ yên tĩnh xíu.', 'Phòng có nước nóng hông chủ trọ?', 'Tụi em ở lâu dài, không đi đâu.'],  vui: ['Phòng xinh, tụi em ưng lắm.'], than: ['Phòng bên ồn quá trời.'] },
  shipper: {
    gioiThieu: ['Em chạy ship, đi sớm về khuya.', 'Có chỗ để xe hông chủ trọ?', 'Em ở đâu cũng được, miễn rẻ.', 'Em ít ở nhà lắm, yên tâm.', 'Cổng mấy giờ khoá vậy chủ trọ?'],
    vui: ['Cổng mở khuya, quá đỉnh!', 'Nay chạy được nhiều đơn.'],
    than: ['Xe ai chắn lối vậy trời.', 'Khách bom hàng nữa rồi.'],
    motMinh: ['Còn ba đơn nữa thôi.', 'Xăng lên giá nữa rồi.'],
    diLam: ['Đi chạy đơn đây!', 'Lên đường, kiếm cơm!'],
    veNha: ['Hết đơn, về nghỉ chân.', 'Mưa ướt hết trơn.'],
  },
  'ban-online': { gioiThieu: ['Em bán quần áo online á.', 'Em cần chỗ để hàng xíu.', 'Wifi mạnh hông chủ trọ? Em live.', 'Em làm ở nhà, ít đi đâu.', 'Shop em đang đông đơn lắm.'],  vui: ['Chốt đơn mỏi tay luôn!'], than: ['Mạng rớt, mất live rồi!'] },
  'huu-tri': {
    gioiThieu: ['Bác về hưu, ở một mình.', 'Bác cần chỗ yên tĩnh thôi con.', 'Con cái ở xa, bác ở thuê.', 'Bác ở đâu là ở lâu lắm.', 'Bác thích trồng cây, có sân hông?'],
    vui: ['Dãy này có hậu ghê.', 'Nay trời mát, dễ chịu.'],
    than: ['Trẻ giờ ồn quá trời.', 'Lưng bác nhức quá.'],
    motMinh: ['Cây kiểng ra bông rồi.', 'Để bác pha bình trà.'],
    chao: ['Ăn sáng chưa con?', 'Lại đây bác hỏi nè.'],
    diLam: ['Bác đi chợ xíu.', 'Bác ra công viên chút.'],
    veNha: ['Chợ nay rau mắc ghê.'],
    sang: ['Bác dậy từ năm giờ lận.'],
  },
  streamer: { gioiThieu: ['Em làm streamer game á.', 'Phòng có máy lạnh hông chủ trọ?', 'Em cần wifi thật mạnh.', 'Em thức khuya nhưng nhỏ tiếng.', 'Kênh em mấy chục ngàn sub lận.'], vui: ['Setup phòng này xịn sò!'], than: ['Rớt mạng giữa trận, tức ghê.'] },

  // Người cố định
  tuan: {
    xinKhat: ['Cho em khất thêm tháng nữa nha.', 'Tháng sau em trả đủ, hứa luôn.'],
    traTien: ['Nè, em trả tháng này trước.'],
    than: ['Tháng này em kẹt quá chủ trọ.', 'Em trả liền mà, đợi em xíu.'],
    chao: ['Em chào chủ trọ!', 'Bác Sáu khoẻ hông bác?'],
  },
  'bac-sau': {
    hetChuyen: ['Dạo này êm, bác không nghe gì.', 'Ai cũng hiền, bác hết chuyện kể rồi.'],
    tangGia: ['Ở với con Ba mười năm mà…', 'Để bác gọi con Ba coi sao.'],
    chao: ['Tuấn ơi, ăn gì chưa con?', 'Chủ trọ mới đó hả?'],
    motMinh: ['Hồi xưa con Ba hiền lắm.', 'Ở đây mười năm rồi đó.'],
  },
  coBa: {
    chao: ['Alo con! Cô Ba nè.', 'Đà Lạt lạnh ghê con ơi.'],
    meo: ['Mẹo nè: phòng sửa đẹp thì giá cao mà người ta vẫn vui.', 'Mẹo nè: đừng để người già ở sát streamer, tụi nó ghét nhau lắm.',
      'Mẹo nè: bác Sáu biết hết chuyện trong dãy, hỏi bác đi.', 'Mẹo nè: nhớ đăng ký tạm trú cho người mới, phường hay kiểm tra.',
      'Mẹo nè: sinh viên với shipper hợp nhau lắm đó.', 'Mẹo nè: đồ hư thì sửa liền, để lâu người ta buồn.'],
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
