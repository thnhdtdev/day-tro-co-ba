// Thời tiết: mỗi ngày có mưa hay không theo tỉ lệ mưa của tháng (data/months.js: rain).
// Mưa chỉ để nhìn và để tình huống mưa ngập, xe ướt có lý do; không đổi số liệu nào khác.
// state.weather = { rain: true/false }
(function () {
  DTC.module('Weather', {
    newGame(s) { s.weather = { rain: false }; },
    init() {
      DTC.on('day:start', () => { DTC.state.weather.rain = DTC.util.chance(DTC.Clock.monthData.rain || 0); });
    },
    get raining() { return !!(DTC.state.weather && DTC.state.weather.rain); },
  });
})();
