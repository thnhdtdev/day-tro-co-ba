// Trạng thái ván chơi: một object JSON duy nhất DTC.state.
// Luật:
//   - Cái gì cần còn sau khi đóng tab (tiền, phòng, người thuê, quan hệ...) → để trong DTC.state.
//   - Cái gì chỉ để vẽ hoặc tạm thời (nhân vật đang đi tới đâu, hiệu ứng) → để trong hệ thống, không lưu.
//   - Mỗi hệ thống tự tạo phần của mình trong hàm newGame(state). Không hệ thống nào ghi đè phần của hệ thống khác.
//   - Chỉ dùng số, chuỗi, mảng, object thường (không hàm, không Map) để JSON lưu được.
// Thêm trường mới vào state đã có bản lưu cũ → tăng DTC.Save.VERSION và viết hàm nâng cấp (core/save.js).
DTC.State = {
  newGame(seed) {
    const s = {
      v: DTC.Save.VERSION,                  // phiên bản bản lưu
      seed: seed == null ? DTC.util.newSeed() : seed,
      rng: 0,                               // trạng thái số ngẫu nhiên, lưu lại để tải lên chơi tiếp y hệt
      flags: {},                            // cờ cốt truyện: { tuanDecided: true, ... }
    };
    DTC.util.seed(s.seed);
    DTC.state = s;
    DTC.call('newGame', s);                 // từng hệ thống ghi phần của mình
    DTC.emit('game:new', s);
    return s;
  },
};
