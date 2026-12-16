// Đếm số người chơi bằng GoatCounter (người dùng chọn 15/12/2026: chỉ cần biết mỗi ngày bao nhiêu người chơi, từ đâu tới).
// Không cookie, không theo dõi từng người, không ghi gì trong game: chỉ một lượt "vào trang" mỗi lần mở game.
// Chỉ chạy trên daytro.io.vn (máy làm game, localhost, file:// không đếm) và khi CONFIG.stats.goat có mã trang.
// Xem số: https://<mã>.goatcounter.com (đăng nhập tài khoản GoatCounter của người làm game).
(function () {
  const code = DTC.CONFIG.stats && DTC.CONFIG.stats.goat;
  if (!code || !/(^|\.)daytro\.io\.vn$/.test(location.hostname)) return;
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.setAttribute('data-goatcounter', 'https://' + code + '.goatcounter.com/count');
  document.head.appendChild(s);
})();
