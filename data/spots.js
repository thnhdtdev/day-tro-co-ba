// Cho thuê chỗ trống quanh dãy (có từ Chương 1). js/systems/spots.js đọc file này.
// Không cần cải tạo gì: người ta tự tới hỏi thuê (hộp tình huống 'ct-…' trong data/situations.js), mình đồng ý / đòi thêm / từ chối.
// Đang cho thuê thì cuối tháng tự thu tiền (sổ nhóm 'chothue'), đổi lại người thuê phòng vui / buồn, danh tiếng.
//   firstM: tháng thứ mấy của ván thì người đầu tiên tới hỏi (0 = tháng 8 năm đầu) · gap: hỏi lại sau mấy tháng nếu từ chối / hết hạn
//   cancel: tiền phạt nếu mình chấm dứt trước hạn ('month' = một tháng tiền thuê)
//   Mỗi bên hỏi thuê (offers): price tiền/tháng · months ký mấy tháng · rep đổi danh tiếng lúc treo · all: hài lòng cả dãy mỗi tháng
//     like: { kiểu người: + mỗi tháng } · fear: { kiểu người: − mỗi tháng } · near: phòng sát cổng mỗi tháng · scare: người xem phòng sợ, bỏ đi
//     look: kiểu người để sinh ngoại hình người tới hỏi · sign / color: chữ và màu vẽ trên cảnh
DTC.data.spots = {
  haggle: { mul: 1.3, chance: { bien: 0.5, xe: 0.35, angten: 0.6 } },   // đòi thêm 30%: tỉ lệ họ chịu
  list: [
    {
      id: 'bien', name: 'Biển quảng cáo trên mái', short: 'biển quảng cáo', firstM: 1, gap: [1, 3], cancel: 'month',
      offers: [
        { id: 'song-xanh', who: 'Nhà mạng Sóng Xanh', call: 'anh nhân viên nhà mạng', look: 'van-phong', price: 400000, months: 6,
          sign: 'SÓNG XANH 5G', color: '#3d8fd0', effect: 'Không ảnh hưởng ai', pitch: 'Bên em muốn treo biển quảng cáo mạng 5G trên mái nhà mình' },
        { id: 'mat-lanh', who: 'Nước ngọt Mát Lạnh', call: 'chị nhân viên quảng cáo', look: 'van-phong', price: 300000, months: 6, rep: 0.03,
          sign: 'MÁT LẠNH', color: '#e8833a', effect: 'Biển vui mắt: danh tiếng +0,03', pitch: 'Bên chị muốn treo biển nước ngọt trên mái, màu tươi lắm' },
        { id: 'co-lien', who: 'App vay tiền Có Liền', call: 'anh tiếp thị app vay', look: 'van-phong', price: 800000, months: 6, rep: -0.1, all: -1,
          sign: 'VAY CÓ LIỀN 0%', color: '#d6302a', effect: 'Trả cao nhưng xấu mặt: danh tiếng −0,1, cả dãy −1 hài lòng mỗi tháng',
          pitch: 'Bên anh muốn treo biển app vay tiền nhanh trên mái, trả gấp đôi người ta' },
      ],
    },
    {
      id: 'xe', name: 'Xe bánh mì trước cổng', short: 'xe bánh mì', firstM: 2, gap: [1, 2], cancel: 0, open: [5.5, 10],
      offers: [
        { id: 'banh-mi', who: 'Xe bánh mì chị Thắm', call: 'chị Thắm', look: 'cong-nhan', gender: 'nu', price: 500000, months: 6,
          like: { shipper: 1, 'cong-nhan': 1, 'sinh-vien': 1 }, near: -2, sign: 'BÁNH MÌ', color: '#e8a33a',
          effect: 'Shipper, công nhân, sinh viên +1 · phòng sát cổng −2 (ồn, rác sáng sớm)',
          pitch: 'Cho chị đậu xe bánh mì trước cổng bán buổi sáng nha, mỗi tháng chị gửi tiền chỗ' },
      ],
    },
    {
      id: 'angten', name: 'Cột ăng-ten trên mái', short: 'cột ăng-ten', firstM: 4, gap: [3, 5], cancel: 5000000,
      offers: [
        { id: 'bts', who: 'Nhà mạng Sóng Xanh', call: 'anh kỹ thuật nhà mạng', look: 'cong-nhan', price: 2000000, months: 12,
          fear: { 'huu-tri': -3, 'gia-dinh': -3, 'cap-doi': -1 }, scare: 0.2, sign: '', color: '#9aa3ad',
          effect: 'Tiền lớn, ký 12 tháng, gỡ sớm phạt 5 triệu · hưu trí, gia đình có con −3, cặp đôi −1 (sợ sóng) · 1/5 người xem phòng sợ, bỏ đi',
          pitch: 'Bên anh muốn thuê một góc mái dựng cột phát sóng. 2 triệu một tháng, ký 12 tháng' },
      ],
    },
  ],
  // Chuyện đi kèm khi đang cho thuê: mỗi đầu tháng mỗi chỗ có tỉ lệ này hẹn một tình huống (mỗi chuyện một lần mỗi hợp đồng)
  extra: { 'ct-xe-toi': { spot: 'xe', chance: 0.3 }, 'ct-bien-rach': { spot: 'bien', chance: 0.15, season: 'mua' }, 'ct-angten-don': { spot: 'angten', chance: 0.3 } },
  scareText: ['Có cột sóng trên mái hả? Thôi em sợ.', 'Nghe nói ở gần ăng-ten nhức đầu lắm.'],
};
