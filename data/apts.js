// Căn hộ mini (Chương 3, KICH-BAN-CHUONG-3.md mục "Căn hộ mini"). js/systems/apartments.js đọc các số này.
//   Gộp hai phòng trống kề nhau cùng tầng thành một căn hộ: phòng bên trái giữ mã (P6), phòng bên phải (P7) rời state.rooms
//   như P1 khi làm ki-ốt. Tên hiện: "Căn hộ P6–7".
DTC.data.apts = {
  unlock: 'canHo',             // tính năng chương (data/chapters.js Chương 3)
  max: 2,                      // cả dãy tối đa mấy căn hộ (tính cả căn đang làm)
  cost: 25000000,              // gộp: tiền + 1 tháng thi công (hai phòng đóng cửa, phòng sát bên −1 vì ồn)
  splitCost: 10000000,         // tách lại: tiền + 1 tháng
  months: 1,
  noise: 1,                    // đang thi công: phòng sát bên (cùng tầng hoặc ngay trên / dưới) trừ chừng này mỗi tháng
  priceMul: 1.35,              // giá hợp lý = (giá phòng A + giá phòng B) × 1,35
  cut: 0.1,                    // Cô Ba gợi ý giảm giá (ch-tach): giá hợp lý −10% tới khi có người thuê
  // Người xem căn hộ: chỉ mấy kiểu này, 1–2 người mỗi đợt, ngân sách cao
  types: ['gia-dinh', 'nuoc-ngoai', 'van-phong', 'cap-doi'],
  viewers: [1, 2],
  budget: [4000000, 7000000],
  // Ở căn hộ: rộng rãi, ít drama (hàng xóm tác động ×0,5), đòi hỏi cao (thiếu món nào −3/tháng)
  roomy: 2,
  neighborMul: 0.5,
  needs: [
    { line: 'lam-mat', lv: 2, why: 'căn hộ mà không máy lạnh' },
    { line: 'nuoc-nong', lv: 1, why: 'căn hộ mà không nước nóng' },
  ],
  needGrief: 3,
  // Người đang ở phòng đơn xin chuyển qua căn hộ trống (ch-chuyen): giá căn hộ trừ 10% vì người quen
  moveCut: 0.1,
  moveStages: ['thangChuc', 'coEmBe'],      // giai đoạn cuộc đời (js/systems/life.js) muốn ở rộng; cưới rồi / ở chung cũng tính
  idleTach: 2,                 // trống 2 tháng liền: Cô Ba gợi ý tách lại hoặc giảm giá (ch-tach)
  visaLeave: 0.2,              // ch-giay-to làm qua loa: 20% tháng sau dọn đi
};
