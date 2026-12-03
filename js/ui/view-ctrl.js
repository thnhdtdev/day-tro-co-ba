// Nút khung nhìn góc phải: phóng to (+), thu nhỏ (−), về dãy trọ (⌂, chỉ hiện khi đã kéo / phóng khỏi chỗ mặc định).
// Thao tác khác: kéo để dời, lăn chuột / chụm hai ngón để phóng, phím + − 0 và mũi tên (js/main.js).
(function () {
  const $ = id => document.getElementById(id);
  DTC.module('ViewCtrl', {
    init() {
      $('zoom-in').addEventListener('click', () => { DTC.Sound.play('click'); DTC.Render.zoomBy(1); });
      $('zoom-out').addEventListener('click', () => { DTC.Sound.play('click'); DTC.Render.zoomBy(-1); });
      $('view-home').addEventListener('click', () => { DTC.Sound.play('click'); DTC.Render.home(); });
    },
    frame() {
      const R = DTC.Render, r = R.zoomRange;
      const key = R.zoom + '|' + R.atHome;
      if (key === this.k) return;
      this.k = key;
      $('zoom-in').disabled = R.zoom >= r.max;
      $('zoom-out').disabled = R.zoom <= r.min;
      $('view-home').hidden = R.atHome;
    },
  });
})();
