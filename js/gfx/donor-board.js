// Bảng gỗ "Mạnh thường quân hẻm 47" đứng ngoài hẻm, giữa sân phơi và nhà chú Bảy (js/ui/support.js).
//   Bảng chữ A bằng gỗ: bảng tên xanh "CẢM ƠN", vài tờ giấy ghim (theo số người trên bảng, CONFIG.support.donors),
//   ly cà phê bốc khói, thỉnh thoảng một trái tim bay lên cho người chơi để ý. Tối có đèn vàng nhỏ.
//   Dưới mặt bảng có thanh quỹ làm chương mới (Support.fund) khi đang gây quỹ.
//   Bấm vào: mở bảng Mạnh thường quân (Support.openWall). Ai cũng bấm được, không tốn gì, không dừng game.
// Lớp vẽ: 20.5 (sau người thuê đi ngoài hành lang, trước người đi ngoài hẻm) · 45.7 đèn ban đêm
(function () {
  const H = DTC.data.house;
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const TEXT = '"VT323", monospace';
  const B = { x: 338, w: 28, h: 16, base: H.groundY + 2 };   // mặt bảng 28×16, chân chạm vỉa hè
  const top = () => B.base - 8 - B.h;
  const PAPER = ['#fff7d6', '#e3f4ff', '#ffe3ec', '#e6f7dc'];
  const count = () => { const C = DTC.CONFIG.support, n = C && C.donors ? C.donors.filter(Boolean).length : 0; return n || (/[?&]ungho=mau\b/.test(location.search) ? 6 : 0); };   // ?ungho=mau: như bảng có tên mẫu

  function draw(g) {
    if (!DTC.state) return;
    const x = B.x, y = top(), w = B.w, t = performance.now() / 1000;
    // Chân chữ A: hai chân trước, một chân sau
    R(g, x + 3, y + B.h, 2, B.base - y - B.h, '#5a3622'); R(g, x + w - 5, y + B.h, 2, B.base - y - B.h, '#5a3622');
    R(g, x + w / 2 + 2, y + B.h, 1, B.base - y - B.h - 1, '#3a2216');
    R(g, x + 4, y + B.h + 4, w - 8, 1, '#5a3622');                                         // thanh giằng
    // Mặt bảng gỗ
    R(g, x, y, w, B.h, '#5a3622');
    R(g, x + 1, y + 1, w - 2, B.h - 2, '#8a5a3b');
    for (let k = y + 5; k < y + B.h - 1; k += 4) R(g, x + 1, k, w - 2, 1, '#7a4e33');      // vân ván
    R(g, x + 1, y + 1, w - 2, 1, '#a8714a');
    // Bảng tên xanh
    R(g, x + 3, y - 2, w - 6, 7, '#1f4f40'); R(g, x + 4, y - 1, w - 8, 5, '#2f6e5a');
    g.font = '5px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#ffd166';
    g.fillText('CẢM ƠN', x + w / 2, y + 3.5);
    // Giấy ghim: tối đa 3 tờ theo số người, chưa ai thì một tờ trống có dấu "+"
    const n = Math.min(3, count()), papers = Math.max(1, n);
    for (let i = 0; i < papers; i++) {
      const px = x + 2 + i * 6, py = y + 7 + (i % 2);
      R(g, px, py, 5, 6, '#3a2216'); R(g, px, py, 5, 5, PAPER[i % 4]);
      R(g, px + 2, py - 1, 1, 1, '#d64545');                                              // ghim đỏ
      if (n) { R(g, px + 1, py + 2, 3, 1, '#8a6d55'); R(g, px + 1, py + 3, 2, 1, '#b8a48c'); }
      else { R(g, px + 2, py + 1, 1, 3, '#d9a441'); R(g, px + 1, py + 2, 3, 1, '#d9a441'); }
    }
    // Thanh quỹ làm chương mới dưới mặt bảng (Support.fund, data/fund.json): khung gỗ sẫm, ruột xanh theo phần trăm
    const f = DTC.Support && DTC.Support.fund;
    if (f) {
      const bx = x + 2, by = y + B.h + 1, bw = w - 4;
      R(g, bx, by, bw, 3, '#3a2216'); R(g, bx + 1, by + 1, bw - 2, 1, '#e8dcc4');
      const fw = Math.round((bw - 2) * f.phanTram / 100);
      if (fw > 0) R(g, bx + 1, by + 1, fw, 1, f.phanTram >= 100 ? '#ffd166' : '#4fa36d');
    }
    // Ly cà phê + khói
    const cx = x + w - 8, cy = y + 8;
    R(g, cx, cy, 5, 5, '#f4f1ea'); R(g, cx, cy, 5, 1, '#6b3f22'); R(g, cx + 5, cy + 1, 1, 3, '#f4f1ea'); R(g, cx + 1, cy + 4, 3, 1, '#d8d2c4');
    const s = Math.floor(t * 2) % 2;
    R(g, cx + 1 + s, cy - 2, 1, 1, 'rgba(255,255,255,0.7)'); R(g, cx + 3 - s, cy - 4, 1, 1, 'rgba(255,255,255,0.5)');
    // Trái tim bay lên mỗi ~5 giây
    const k = (t % 5) / 1.6;
    if (k < 1) {
      const hx = x + w - 5 + Math.round(Math.sin(k * 6) * 1), hy = y - 4 - Math.round(k * 10);
      g.globalAlpha = 1 - k;
      R(g, hx, hy, 1, 1, '#e5534b'); R(g, hx + 2, hy, 1, 1, '#e5534b'); R(g, hx, hy + 1, 3, 1, '#e5534b'); R(g, hx + 1, hy + 2, 1, 1, '#e5534b');
      g.globalAlpha = 1;
    }
  }

  function glow(g) {
    const d = DTC.Clock.night;
    if (d <= 0.15 || !DTC.state || DTC.BigEvents.lightsOut) return;
    const x = B.x, y = top();
    R(g, x + B.w / 2, y - 4, 1, 2, '#3a2216'); R(g, x + B.w / 2 - 1, y - 6, 3, 2, '#ffe9a0');   // bóng đèn trên bảng tên
    g.save(); g.globalCompositeOperation = 'lighter';
    g.fillStyle = 'rgba(120, 90, 40, ' + 0.3 * d + ')'; g.fillRect(x - 1, y - 3, B.w + 2, B.h + 4);
    g.restore();
  }

  DTC.module('DonorBoard', {
    hem: true,                // chỉ bấm được khi đứng dãy hẻm 47 (main.js; Chương 4 nhiều dãy)
    init() {
      DTC.Render.layer('bang-mtq', 20.5, draw, 'hem');
      DTC.Render.layer('bang-mtq-den', 45.7, glow, 'hem');
    },
    get box() { return { x: B.x, y: top() - 4, w: B.w, h: B.base - top() + 4 }; },
    tap(x, y) {
      if (!DTC.state || !DTC.Support) return false;
      const b = this.box;
      if (x < b.x - 2 || x > b.x + b.w + 2 || y < b.y - 2 || y > b.y + b.h + 1) return false;
      DTC.Sound.play('click');
      DTC.Support.openWall();
      return true;
    },
  });
})();
