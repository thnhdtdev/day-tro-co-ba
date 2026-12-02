// Bảng màu 5 tông cho mỗi màu gốc (học cách tô của các game pixel làm kỹ):
//   0 lóe     điểm sáng nhất, ngả vàng
//   1 sáng    ngả vàng ấm
//   2 giữa    màu gốc
//   3 tối     ngả tím lạnh (không chỉ tối đi, mà đổi cả sắc)
//   4 viền    tông sẫm nhất của chính màu đó, thay cho viền đen
// Chỉ cần chọn 1 màu gốc (tóc, áo...), 4 tông còn lại tự sinh.
(function () {
  const cache = new Map();

  function toHsl(hex) {
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
    if (max === min) return [0, 0, l];
    const d = max - min;
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, s, l];
  }

  function toHex(h, s, l) {
    h = ((h % 360) + 360) % 360;
    s = Math.max(0, Math.min(1, s));
    l = Math.max(0, Math.min(1, l));
    const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
    const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
    return '#' + [f(0), f(8), f(4)].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
  }

  // Xoay sắc h về phía sắc đích một phần k (đi đường ngắn nhất trên vòng màu)
  function toward(h, target, k) {
    const d = ((target - h + 540) % 360) - 180;
    return h + d * k;
  }

  DTC.Palette = {
    ramp(hex) {
      let r = cache.get(hex);
      if (r) return r;
      const [h, s, l] = toHsl(hex);
      const grey = s < 0.08;                     // màu xám: thêm chút sắc để bóng không chết
      r = [
        toHex(toward(h, 55, 0.3), grey ? 0.25 : s * 0.85, l + (1 - l) * 0.6),
        toHex(toward(h, 50, 0.15), grey ? 0.12 : s, l + (1 - l) * 0.28),
        hex,
        toHex(grey ? 250 : toward(h, 255, 0.12), grey ? 0.12 : Math.min(1, s * 0.9 + 0.05), l * 0.75),
        toHex(grey ? 260 : toward(h, 265, 0.15), grey ? 0.18 : Math.min(1, s * 0.55 + 0.05), l * 0.38),
      ];
      cache.set(hex, r);
      return r;
    },
  };
})();
