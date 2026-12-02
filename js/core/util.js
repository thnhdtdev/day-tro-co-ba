// Hàm tiện ích dùng chung.
// Số ngẫu nhiên có "hạt giống" (seed): cùng seed thì ra cùng diễn biến, dễ chơi lại để bắt lỗi
// (mở index.html?seed=123). Luôn dùng DTC.util.random() thay vì Math.random() trong logic game.
(function () {
  let rng = 1;

  // mulberry32: nhỏ, nhanh, đủ tốt cho game
  function next() {
    rng = (rng + 0x6D2B79F5) | 0;
    let t = rng;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  DTC.util = {
    seed(n) { rng = n | 0; },
    rngState() { return rng; },
    newSeed() { return (Math.random() * 2147483647) | 0; },

    random: next,
    rand(a, b) { return a + next() * (b - a); },
    int(a, b) { return a + Math.floor(next() * (b - a + 1)); },   // số nguyên a..b (tính cả b)
    chance(p) { return next() < p; },
    pick(arr) { return arr[Math.floor(next() * arr.length)]; },
    clamp(v, a, b) { return Math.max(a, Math.min(b, v)); },
    pad(n) { return (n < 10 ? '0' : '') + n; },

    // 1800000 -> "1.800.000đ"
    money(n) {
      const s = Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      return (n < 0 ? '-' : '') + s + 'đ';
    },
    // 1800000 -> "1,8tr", 1650000 -> "1,65tr", 300000 -> "300k" (chỗ chật như thanh trên)
    moneyShort(n) {
      const a = Math.abs(n), sign = n < 0 ? '-' : '';
      if (a >= 1e6) return sign + (Math.round(a / 1e4) / 100).toString().replace('.', ',') + 'tr';
      if (a >= 1e3) return sign + Math.round(a / 1e3) + 'k';
      return sign + a + 'đ';
    },
  };
})();
