// Điều khiển nhịp chơi: tốc độ và dừng.
// Nhiều thứ có thể cùng làm dừng game (người chơi bấm dừng, hộp tình huống, tổng kết tháng...).
// Mỗi thứ "giữ" bằng một lý do riêng; game chỉ chạy lại khi mọi lý do đã nhả.
// Nhờ vậy đóng một hộp không vô tình cho game chạy khi hộp khác còn mở.
(function () {
  const T = DTC.CONFIG.time;

  DTC.Game = {
    speedIndex: 0,
    holds: new Set(),

    get speed() { return T.speeds[this.speedIndex]; },
    cycleSpeed() { this.speedIndex = (this.speedIndex + 1) % T.speeds.length; },

    hold(reason) { this.holds.add(reason); },
    release(reason) { this.holds.delete(reason); },
    get running() { return this.holds.size === 0; },

    // Ván mới: đóng mọi bảng, tạo state mới (Cô Ba sẽ gọi chào)
    newGame(seed) {
      DTC.UI.reset();
      this.holds.delete('month');
      DTC.State.newGame(seed);
    },

    // Thua ở Chương 2 trở đi: tải lại bản đầu chương (core/save.js)
    restartChapter() {
      DTC.UI.reset();
      this.holds.delete('month');
      return DTC.Save.loadCheckpoint();
    },

    // Nút dừng của người chơi
    get paused() { return this.holds.has('player'); },
    togglePause() { this.paused ? this.release('player') : this.hold('player'); },
  };
})();
