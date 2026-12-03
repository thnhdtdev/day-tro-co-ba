// Thoại hot trend, để riêng để trend cũ thì thay cả file, không đụng thoại gốc.
// Mỗi câu có: text, who (kiểu người, id người, hoặc 'chung'), kind (loại thoại như data/lines.js), year (năm trend).
// Game chỉ lấy khoảng 1/4 số câu từ đây (CONFIG.lines.trendShare) để khỏi lố. Trend nào cũ thì xoá dòng đó.
DTC.data.linesTrend = [
  // Chung
  { text: 'Nay mood hơi lowkey.',                 who: 'chung', kind: 'motMinh', year: 2026 },
  { text: 'Còn thở là còn gỡ.',                    who: 'chung', kind: 'diLam', year: 2026 },
  { text: 'Chill thôi, đừng overthinking.',        who: 'chung', kind: 'vui', year: 2026 },
  { text: 'Ủa alo? Cuộc sống ổn hông?',            who: 'chung', kind: 'chao', year: 2026 },
  { text: 'Cuối tháng ví mỏng như lá lúa.',        who: 'chung', kind: 'than', year: 2026 },
  { text: 'Hàng xóm này mình mê nha.',             who: 'chung', kind: 'thanThiet', year: 2026 },
  { text: 'Thôi kệ, tới đâu hay tới đó.',          who: 'chung', kind: 'motMinh', year: 2026 },
  { text: 'Phòng này đúng vibe luôn.',             who: 'chung', kind: 'dongY', year: 2026 },
  { text: 'Một chữ thôi: khum.',                   who: 'chung', kind: 'boDi', year: 2026 },
  // Theo kiểu người
  { text: 'Ở đây healing ghê luôn.',               who: 'sinh-vien', kind: 'vui', year: 2026 },
  { text: 'Deadline dí sát nút rồi.',              who: 'sinh-vien', kind: 'than', year: 2026 },
  { text: 'Sinh viên năm cuối, xu cà na.',         who: 'sinh-vien', kind: 'xinKhat', year: 2026 },
  { text: 'Người yêu em là red flag đó.',          who: 'cap-doi', kind: 'than', year: 2026 },
  { text: 'Tụi em đang trong giai đoạn mật ngọt.', who: 'cap-doi', kind: 'vui', year: 2026 },
  { text: 'Chạy cả ngày, xỉu luôn.',               who: 'shipper', kind: 'veNha', year: 2026 },
  { text: 'Đơn bom quá trời, đau lòng ghê.',       who: 'shipper', kind: 'than', year: 2026 },
  { text: 'Ib em nha, giá hạt dẻ.',                who: 'ban-online', kind: 'vui', year: 2026 },
  { text: 'Chốt đơn xuyên màn đêm.',               who: 'ban-online', kind: 'motMinh', year: 2026 },
  { text: 'Bác cũng biết trend đó nha.',           who: 'huu-tri', kind: 'motMinh', year: 2026 },
  { text: 'Tuổi trẻ bây giờ toàn flex.',           who: 'huu-tri', kind: 'than', year: 2026 },
  { text: 'Like share ủng hộ mình nha!',           who: 'streamer', kind: 'vui', year: 2026 },
  { text: 'Anh em ơi, gánh team giùm cái!',        who: 'streamer', kind: 'motMinh', year: 2026 },
  // V2
  { text: 'Đi làm vì đam mê… đam mê lương.',       who: 'van-phong', kind: 'diLam', year: 2026 },
  { text: 'Thứ hai mà như thứ… hai mươi.',         who: 'van-phong', kind: 'than', year: 2026 },
  { text: 'Tăng ca xong mới thấy mình là main.',  who: 'cong-nhan', kind: 'veNha', year: 2026 },
  { text: 'Lương về, flex nhẹ tô hủ tiếu.',        who: 'cong-nhan', kind: 'vui', year: 2026 },
  { text: 'Bé nhà mình là chân ái.',               who: 'gia-dinh', kind: 'vui', year: 2026 },
  { text: 'Nuôi con mới thấy mình là siêu nhân.',  who: 'gia-dinh', kind: 'than', year: 2026 },
  { text: 'Hẻm này… rất là “chill” nha!',          who: 'nuoc-ngoai', kind: 'vui', year: 2026 },
  { text: 'Tôi biết nói “hết nước chấm” rồi!',     who: 'nuoc-ngoai', kind: 'motMinh', year: 2026 },
  { text: 'Tranh này là cả một bầu trời cảm xúc.', who: 'nghe-si', kind: 'motMinh', year: 2026 },
  { text: 'Nghèo mà có “vibe”.',                   who: 'nghe-si', kind: 'vui', year: 2026 },
  // V2 Bước 5: hàng xóm trong hẻm
  { text: 'Hóng drama hông con? Cô có nè.',        who: 'coTu', kind: 'chao', year: 2026 },
  { text: 'Tin này nóng hổi vừa thổi vừa nghe.',   who: 'coTu', kind: 'tinDon', year: 2026 },
  { text: 'Ly này pha bằng cả trái tim.',          who: 'anhSon', kind: 'motMinh', year: 2026 },
  { text: 'Quán anh view “chill” nhất hẻm.',       who: 'anhSon', kind: 'chao', year: 2026 },
  { text: 'Sống ở hẻm này phải có tâm.',           who: 'chuBay', kind: 'motMinh', year: 2026 },
  { text: 'Tổ mình phải “ăn chắc mặc bền”.',      who: 'chuBay', kind: 'tinDon', year: 2026 },
  { text: 'Trọ Xanh là “best choice” nha.',        who: 'chuHai', kind: 'motMinh', year: 2026 },
  { text: 'Cạnh tranh lành mạnh, “no cap”.',       who: 'chuHai', kind: 'khoe', year: 2026 },
];
