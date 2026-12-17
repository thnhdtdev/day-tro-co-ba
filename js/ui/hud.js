// Thanh trên (tiền, nợ, tháng/ngày, sao, dừng, tốc độ) và thanh dưới (các bảng chính).
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  let last = '';      // chỉ đổi chữ khi số thay đổi, đỡ tốn công trình duyệt

  // Nút thanh dưới chưa làm: báo bước nào sẽ làm. Làm xong bước nào thì thay bằng mở bảng thật.
  const BOTTOM = {
  };

  DTC.module('HUD', {
    init() {
      $('btn-pause').addEventListener('click', () => { DTC.Sound.play('click'); DTC.Game.togglePause(); });
      $('btn-speed').addEventListener('click', () => { DTC.Sound.play('click'); DTC.Game.cycleSpeed(); });
      $('btn-viewing').addEventListener('click', () => { DTC.Sound.play('click'); DTC.ViewingCard.openFirst(); });
      $('btn-shared').addEventListener('click', () => { DTC.Sound.play('click'); DTC.SharedPanel.open(); });
      $('btn-reviews').addEventListener('click', () => { DTC.Sound.play('click'); DTC.ReviewsUI.open(); });
      $('btn-book').addEventListener('click', () => { DTC.Sound.play('click'); DTC.Book.open(); });
      for (const [id, msg] of Object.entries(BOTTOM)) {
        $(id).addEventListener('click', () => { DTC.Sound.play('click'); DTC.UI.toast(msg); });
      }
      window.addEventListener('keydown', e => {
        if (e.key === ' ' && !DTC.UI.modalOpen && !DTC.UI.typing(e)) { e.preventDefault(); DTC.Game.togglePause(); }
      });
    },

    frame() {
      const s = DTC.state, T = s.time, C = DTC.CONFIG;
      const waiting = DTC.Viewing.present().length;                  // chấm đỏ: số người đang đợi xem phòng
      const hint = !waiting && DTC.Ads.on && DTC.Viewing.emptyRooms().length > 0;   // Chương 3: chấm vàng nhắc "Có thể tìm khách"
      const dot = $('viewing-dot'), dk = waiting + '|' + hint;
      if (dot.dataset.k !== dk) {
        dot.dataset.k = dk; dot.textContent = waiting || '';
        dot.hidden = !waiting && !hint; dot.classList.toggle('hint', hint);
        $('btn-viewing').title = hint ? 'Có thể tìm khách' : '';
      }
      const hw = DTC.Hire.waiting, hd = $('shared-dot');            // chấm đỏ Nâng cấp: số người đang chờ gặp xin việc
      if (hd.textContent !== String(hw)) { hd.textContent = hw; hd.hidden = !hw; }
      const key = [Math.round(s.money), s.debt, T.m, T.day, DTC.Clock.clockText, s.rep.toFixed(1), DTC.Game.paused, DTC.Game.speed, DTC.Props.many && DTC.Props.cur].join('|');
      if (key === last) return;
      last = key;
      $('hud-month').textContent = 'Tháng ' + DTC.Clock.month;
      $('hud-day').textContent = 'Ngày ' + T.day;
      $('hud-clock').textContent = DTC.Clock.clockText;
      $('hud-money').textContent = U.money(s.money);
      $('hud-money').parentElement.classList.toggle('neg', s.money < 0);
      $('hud-debt').textContent = U.moneyShort(s.debt);
      $('hud-debt-fill').style.width = (100 * (s.debtPeak > 0 ? 1 - s.debt / s.debtPeak : 1)) + '%';
      $('hud-rep').textContent = s.rep.toFixed(1).replace('.', ',');
      const hp = $('hud-prop'), many = DTC.Props.many;               // Chương 4: sao là của dãy đang đứng, ghi tên dãy nhỏ bên cạnh
      hp.hidden = !many; if (many) hp.textContent = DTC.Props.short();
      $('btn-pause').textContent = DTC.Game.paused ? '▶' : 'II';
      $('btn-pause').classList.toggle('on', DTC.Game.paused);
      $('btn-speed').textContent = '×' + DTC.Game.speed;
    },
  });
})();
