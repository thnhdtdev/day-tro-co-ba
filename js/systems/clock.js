// Lịch: ngày → tháng → hết ván. Trời sáng tối theo giờ.
// state.time = { m: số tháng đã qua (0 = tháng 8 năm đầu), day: 1..30, t: 0..1 trong ngày, waiting }
// Hết ngày cuối tháng: đồng hồ đứng (waiting = true) và báo 'month:end'.
// Mô-đun xử lý cuối tháng (thu tiền, tổng kết...) xong thì gọi DTC.Clock.nextMonth().
(function () {
  const C = DTC.CONFIG.time;

  DTC.module('Clock', {
    newGame(s) {
      s.time = { m: 0, day: 1, t: 0, waiting: false };
    },

    // Bản lưu ghi đúng lúc đang chờ cuối tháng: báo lại để hiện lại bảng cuối tháng (ván đã thua thì thôi: month-end.js hiện lại bảng thua)
    afterLoad(s) {
      if (s.time.waiting && !s.lost) setTimeout(() => DTC.emit('month:end', { m: s.time.m, month: this.month }), 0);
    },

    update(dt) {
      const T = DTC.state.time;
      if (T.waiting) return;
      T.t += dt / C.secPerDay;
      if (T.t < 1) return;
      if (T.day >= C.daysPerMonth) {
        T.t = 0.999;                                   // đứng ở cuối ngày (gần nửa đêm) chờ thu tiền
        T.waiting = true;
        DTC.emit('month:end', { m: T.m, month: this.month });
      } else {
        T.t = 0;
        T.day++;
        DTC.emit('day:start', { m: T.m, day: T.day });
      }
    },

    nextMonth() {
      const T = DTC.state.time;
      T.m++;
      T.day = 1;
      T.t = 0;
      T.waiting = false;
      DTC.emit('month:start', { m: T.m, month: this.month });
      DTC.emit('day:start', { m: T.m, day: 1 });
    },

    // Tháng ngoài đời (8, 9, ... 12, 1, ... 7)
    get month() { return this.monthOf(DTC.state.time.m); },
    monthOf(m) { return (C.startMonth - 1 + m) % 12 + 1; },
    // Nhãn ngắn cho album: "T8 · năm 1". Ván bắt đầu tháng 8 năm 1; qua tháng 1 là sang năm 2.
    label(m) { return 'T' + this.monthOf(m) + ' · năm ' + (Math.floor((C.startMonth - 1 + m) / 12) + 1); },
    // Thông tin tháng trong data/months.js
    get monthData() { return DTC.data.months[DTC.state.time.m % DTC.data.months.length]; },

    // Đứng trong quán thì giờ game chậm lại (CONFIG.time.shopSlow). main.js chia dt cho số này,
    // trừ mô-đun cảnh quán (realtime: true) vẫn nhận giây thật và đổi ra giờ game bằng hps.
    get slow() { const w = DTC.Render && DTC.Render.where; return (w === 'quan' || w === 'cafe' || w === 'cantin') ? (C.shopSlow || 1) : w === 'oc' ? (DTC.Oc && DTC.Oc.open() ? DTC.data.oc.slow || 1 : 1) : 1; },   // quán ốc: chỉ chậm lúc quán mở (ban ngày qua nhanh tới giờ bán)
    // Giờ game trôi mỗi giây thật lúc này (ngoài quán 0,9; trong quán 0,45)
    get hps() { return (C.dayTo - C.dayFrom) / C.secPerDay / this.slow; },

    // Giờ trong ngày (số thực, 6.0 → 24.0)
    get hour() { return C.dayFrom + DTC.state.time.t * (C.dayTo - C.dayFrom); },
    get clockText() {
      const h = this.hour;
      return DTC.util.pad(Math.floor(h) % 24) + ':' + DTC.util.pad(Math.floor((h % 1) * 6) * 10);
    },

    // Mức đêm: 0 = ban ngày, 1 = đêm hẳn. Chuyển dần lúc 6:00–7:00 và 17:30–20:00.
    get night() {
      const h = this.hour, ease = k => k * k * (3 - 2 * k);
      if (h < 7) return ease(7 - h);                 // 6:00 nối liền với đêm hôm trước, sáng dần tới 7:00
      if (h < 17.5) return 0;
      if (h < 20) return ease((h - 17.5) / 2.5);
      return 1;
    },
    // Độ phủ tối của lớp đêm (đã nhân với CONFIG.time.nightDark)
    darkness() { return this.night * C.nightDark; },
  });
})();
