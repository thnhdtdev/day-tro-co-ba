// Nền vẽ riêng cho màn hình đầu (js/ui/title.js): hẻm Sài Gòn về đêm, vẽ pixel, chuyển động nhẹ.
//   Trời đêm (sao, trăng), phố xa có Landmark 81 chớp đèn, dây điện chằng chịt + dây đèn màu, dãy nhà ống (tạp hoá, cà phê, phở,
//   giấy cho thuê phòng, ban công cây cảnh, đồ phơi đung đưa, máy lạnh), cột đèn đường, xe máy đậu, ghế nhựa, mèo vẫy đuôi.
// Khung logic tự co theo màn hình: tối thiểu 160 × 180 điểm, phóng đều cho phủ kín (máy tính ngang, điện thoại dọc đều đẹp).
// Chỉ chạy khi màn hình đầu mở (Title gọi start / stop). Chỉ để nhìn, dùng Math.random cố định theo hạt giống nhỏ.
(function () {
  const $ = id => document.getElementById(id);
  let canvas = null, g = null, W = 160, H = 180, s = 4, raf = 0, on = false, layout = null;
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const TEXT = '"VT323", monospace';
  const text = (t, x, y, c, size = 5) => { g.font = size + 'px ' + TEXT; g.textAlign = 'center'; g.fillStyle = c; g.fillText(t, Math.round(x), Math.round(y)); };

  const FACADES = ['#c98b78', '#a5b9cc', '#d9c08a', '#9fb8a5', '#c7a3c4', '#d8b98a', '#b3a3c4', '#cfa0a0', '#a9c3b8'];
  const SHOPS = [
    { sign: 'TẠP HOÁ', bg: '#d6302a', ink: '#ffd166', goods: ['#e5534b', '#f2b705', '#5bb8f0', '#6cc08b', '#f28bc0'] },
    { sign: 'CÀ PHÊ', bg: '#3a2a22', ink: '#f4f1ea', goods: ['#8a5a3c', '#f4f1ea', '#c9a46a'] },
    { sign: 'PHỞ 24H', bg: '#2f7a4c', ink: '#fff6c8', goods: ['#f4f1ea', '#e8b070', '#d6302a'] },
    { sign: 'SỬA XE', bg: '#3d4a66', ink: '#f4f1ea', goods: ['#2b2b33', '#8a8f99'] },
    { sign: 'BÁNH MÌ', bg: '#e8a33a', ink: '#3a2a22', goods: ['#e8b070', '#f4c890'] },
    null, null,
  ];

  // Bố cục cố định theo bề ngang: nhà ống nối nhau, cột điện, xe máy, ghế
  function build() {
    const ground = H - 24, houses = [];
    let x = -6, i = 0;
    while (x < W + 6) {
      const w = 30 + Math.floor(hash(i * 3.1) * 16), h = 64 + Math.floor(hash(i * 7.7) * 46);
      houses.push({ x, w, h, color: FACADES[Math.floor(hash(i * 5.3) * FACADES.length)], shop: SHOPS[[0, 5, 1, 2, 6, 4, 3][i % 7]],
        floors: 1 + Math.floor((h - 34) / 26), laundry: hash(i * 4.4) > 0.5, ac: hash(i * 6.6) > 0.4, plants: hash(i * 2.2) > 0.35, rent: hash(i * 8.8) > 0.72, seed: i });
      x += w; i++;
    }
    const poles = [];
    for (let p = 12; p < W; p += 70 + Math.floor(hash(p) * 30)) poles.push(p);
    const bikes = [];
    for (let k = 0; k < Math.max(2, Math.floor(W / 60)); k++) bikes.push({ x: 10 + hash(k * 3.3) * (W - 30), c: ['#d6302a', '#3d6fa8', '#2b2b33', '#f4f1ea', '#6cc08b'][k % 5], left: hash(k) > 0.5 });
    layout = { ground, houses, poles, bikes, stars: Array.from({ length: Math.floor(W * H / 260) }, (_, k) => ({ x: hash(k * 1.7) * W, y: hash(k * 2.9) * (ground - 90), t: hash(k * 4.1) * 6 })) };
  }

  function sky(t) {
    const bands = ['#0e1026', '#141530', '#1b1a3a', '#241e44', '#2f2350', '#3c2858', '#4a2d5c'], top = layout.ground - 60;
    for (let i = 0; i < bands.length; i++) R(0, (top / bands.length) * i, W, top / bands.length + 1, bands[i]);
    R(0, top, W, H - top, '#4a2d5c');
    for (const st of layout.stars) { const a = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.8 + st.t)); g.fillStyle = 'rgba(255,248,220,' + a + ')'; g.fillRect(Math.round(st.x), Math.round(st.y), 1, 1); }
    const mx = W - 34, my = 22;                                                                     // trăng
    for (let r = 16; r > 7; r -= 3) { g.fillStyle = 'rgba(255, 240, 200, 0.04)'; g.beginPath(); g.arc(mx, my, r, 0, Math.PI * 2); g.fill(); }   // quầng trăng
    R(mx - 6, my - 6, 12, 12, '#fff3c8'); R(mx - 7, my - 4, 14, 8, '#fff3c8'); R(mx - 4, my - 7, 8, 14, '#fff3c8');
    R(mx - 2, my - 3, 3, 3, '#f0dfa8'); R(mx + 2, my + 2, 2, 2, '#f0dfa8');
  }
  // Phố xa: nhà cao tầng mờ + Landmark 81
  function skyline(t) {
    const base = layout.ground - 40;
    for (let i = 0; i * 11 < W + 11; i++) {
      const h = 18 + Math.floor(hash(i * 3.7) * 36), x = i * 11 - 4;
      R(x, base - h, 10, h + 40, '#2a2348');
      for (let y = base - h + 3; y < base; y += 4) if (hash(i * 13 + y) > 0.72) R(x + 2 + (y % 5), y, 1, 1, '#7a6aa0');
    }
    const lx = Math.round(W * 0.78), tiers = [[30, 13], [48, 11], [60, 8], [68, 5], [73, 3]];
    let prev = base;
    for (const [hgt, w] of tiers) {
      const ty = base - hgt;
      R(lx - w / 2, ty, w, prev - ty, '#342c5c'); R(lx - w / 2, ty, 1, prev - ty, '#4a4280');
      for (let y = ty + 2; y < prev; y += 3) for (let k = 1; k < w - 1; k += 3) if (hash(lx + y * 7 + k) > 0.5) R(lx - w / 2 + k, y, 1, 1, '#c9b0ff');
      prev = ty;
    }
    R(lx, base - 84, 1, 11, '#6a62a0');
    R(lx - 1, base - 86, 3, 2, Math.floor(t * 1.5) % 2 ? '#ff4a3d' : '#5a2030');
  }

  // Một căn nhà ống
  function house(hs, t) {
    const gY = layout.ground, top = gY - hs.h, { x, w } = hs, c = DTC.Palette.ramp(hs.color);
    R(x, top, w, hs.h, c[3]); R(x + 1, top + 1, w - 2, hs.h - 1, c[2]); R(x + 1, top + 1, w - 2, 2, c[1]);
    R(x, top - 2, w, 3, c[4]);                                                                       // mép mái
    // Các tầng trên: cửa sổ (sáng / tối), ban công, cây, đồ phơi, máy lạnh
    for (let f = 0; f < hs.floors; f++) {
      const fy = gY - 34 - (f + 1) * 26 + 4;
      if (fy < top + 2) break;
      const lit = hash(hs.seed * 11 + f) > 0.35, ww = w - 12;
      R(x + 6, fy, ww, 14, '#2a2030');
      R(x + 7, fy + 1, ww - 2, 12, lit ? '#ffd98a' : '#3a3556');
      if (lit) { g.fillStyle = 'rgba(255, 210, 130, 0.18)'; g.fillRect(x + 3, fy - 3, ww + 6, 20); R(x + 7, fy + 1, 4, 12, '#e5534b'); R(x + ww + 1, fy + 1, 4, 12, '#e5534b'); }   // rèm
      for (let k = x + 9; k < x + ww + 4; k += 3) R(k, fy + 1, 1, 12, 'rgba(40, 30, 50, 0.5)');         // song sắt
      R(x + 3, fy + 15, w - 6, 2, '#5b5f68');                                                       // ban công
      for (let k = x + 4; k < x + w - 4; k += 3) R(k, fy + 17, 1, 5, '#5b5f68');
      R(x + 3, fy + 22, w - 6, 1, '#5b5f68');
      if (hs.plants) { R(x + 5, fy + 10, 4, 5, '#b0563c'); R(x + 4, fy + 6, 6, 4, '#5f9e58'); R(x + w - 10, fy + 11, 4, 4, '#b0563c'); R(x + w - 11, fy + 7, 6, 4, '#6cc08b'); }
      if (hs.laundry && f === 0) {                                                                  // dây phơi đồ, đung đưa
        R(x + 4, fy + 16, w - 8, 1, '#c9c6cf');
        const cols = ['#f28bc0', '#7fc8f8', '#f4f1ea', '#ffd166'];
        for (let k = 0; k < 3; k++) { const sw = Math.round(Math.sin(t * 2 + k + hs.seed) * 1); R(x + 7 + k * 8 + sw, fy + 17, 5, 6, cols[(k + hs.seed) % 4]); }
      }
      if (hs.ac) { R(x + w - 11, fy - 8, 9, 6, '#d9dee4'); R(x + w - 11, fy - 8, 9, 1, '#f4f7fa'); for (let k = 0; k < 3; k++) R(x + w - 10 + k * 3, fy - 5, 2, 1, '#9aa3ad'); }
    }
    // Tầng trệt: tiệm (sáng đèn, có bảng hiệu, đồ bày) hoặc cửa cuốn
    const sy = gY - 30;
    if (hs.shop) {
      const sh = hs.shop;
      R(x + 2, sy - 9, w - 4, 8, '#2a2030'); R(x + 3, sy - 8, w - 6, 6, sh.bg); text(sh.sign, x + w / 2, sy - 3, sh.ink, 6);
      for (let k = 0; k * 4 < w - 4; k++) R(x + 2 + k * 4, sy - 1, 4, 3, k % 2 ? '#f4f1ea' : sh.bg);   // mái hiên sọc
      R(x + 3, sy + 2, w - 6, 28, '#ffe1a0');
      g.fillStyle = 'rgba(255, 190, 100, 0.25)'; g.fillRect(x - 2, sy + 2, w + 4, 34);              // ánh đèn hắt ra hẻm
      for (let r = 0; r < 3; r++) { R(x + 5, sy + 8 + r * 7, w - 10, 1, '#a8744f'); for (let k = x + 6; k < x + w - 6; k += 3) R(k, sy + 4 + r * 7, 2, 4, sh.goods[(k + r) % sh.goods.length]); }
    } else {
      R(x + 3, sy, w - 6, 30, '#8a939e'); for (let k = sy + 1; k < sy + 30; k += 2) R(x + 3, k, w - 6, 1, '#77808b');   // cửa cuốn
      if (hs.rent) { R(x + w / 2 - 9, sy + 8, 18, 10, '#f4f1ea'); text('CHO THUÊ', x + w / 2, sy + 13, '#d6302a', 5); text('PHÒNG', x + w / 2, sy + 17.5, '#d6302a', 5); }
    }
    R(x, gY - 1, w, 1, c[4]);
  }

  // Dây điện + dây đèn màu
  function wires(t) {
    const P = layout.poles, top = layout.ground - 120;
    for (const px of P) { R(px, top, 2, layout.ground - top, '#3a3346'); R(px - 6, top + 4, 14, 2, '#3a3346'); R(px - 4, top + 10, 10, 1, '#3a3346'); }
    g.lineWidth = 1;
    for (let k = 0; k < 4; k++) {
      g.strokeStyle = k === 3 ? '#5b5266' : '#1a1624';
      g.beginPath();
      for (let x = 0; x <= W; x += 2) { const y = top + 5 + k * 3 + Math.sin(x / W * Math.PI * (2 + k * 0.5)) * 6 + 6; x === 0 ? g.moveTo(x, y) : g.lineTo(x, y); }
      g.stroke();
    }
    const cols = ['#ff5a5a', '#ffd166', '#6cf08b', '#7fc8f8', '#f28bc0'];
    for (let x = 4, k = 0; x < W; x += 7, k++) {                                                    // bóng đèn trên dây thứ tư
      const y = top + 14 + Math.sin(x / W * Math.PI * 3.5) * 6 + 6, onB = (Math.floor(t * 2) + k) % 3 !== 0;
      R(x, Math.round(y) + 1, 2, 2, onB ? cols[k % 5] : '#3a3346');
      if (onB) { g.fillStyle = 'rgba(255, 220, 150, 0.12)'; g.fillRect(x - 2, Math.round(y) - 1, 6, 6); }
    }
  }

  function bike(b) {
    const gy = layout.ground + 10, x = Math.round(b.x), r = (dx, dy, w, h, c) => R(b.left ? x + 22 - dx - w : x + dx, gy + dy, w, h, c);
    r(1, -5, 5, 5, '#1f1a24'); r(2, -4, 3, 3, '#8a8f99'); r(16, -5, 5, 5, '#1f1a24'); r(17, -4, 3, 3, '#8a8f99');
    const c = DTC.Palette.ramp(b.c);
    r(4, -9, 14, 4, c[2]); r(4, -9, 14, 1, c[1]); r(6, -11, 8, 2, '#2e2630'); r(17, -14, 1, 6, '#5b5f68'); r(16, -15, 3, 1, '#2e2630'); r(19, -10, 1, 2, '#ffd166');
  }
  function street(t) {
    const gY = layout.ground;
    R(0, gY, W, 4, '#6b6478'); R(0, gY, W, 1, '#8a8296');                                           // vỉa hè
    R(0, gY + 4, W, H - gY - 4, '#2c2838');                                                          // mặt hẻm ướt
    for (let k = 0; k < W / 9; k++) { const x = (k * 37) % W, y = gY + 8 + (k * 13) % Math.max(4, H - gY - 10); g.fillStyle = 'rgba(255, 210, 140, 0.12)'; g.fillRect(x, y, 8, 1); }   // phản chiếu đèn
    for (const px of layout.poles.slice(0, 2)) {                                                    // đèn đường
      const lx = px + 2, ly = gY - 70;
      R(lx, ly, 10, 2, '#3a3346'); R(lx + 8, ly + 2, 4, 2, '#fff1b0');
      g.fillStyle = 'rgba(255, 230, 160, ' + (0.13 + Math.sin(t * 9) * 0.01) + ')';
      g.beginPath(); g.moveTo(lx + 8, ly + 4); g.lineTo(lx + 22, gY + 4); g.lineTo(lx - 2, gY + 4); g.closePath(); g.fill();
    }
    for (const b of layout.bikes) bike(b);
    const sx = Math.round(W * 0.2);                                                                 // bàn ghế nhựa trước quán
    R(sx, gY + 5, 12, 2, '#d6302a'); R(sx + 1, gY + 7, 1, 5, '#b0302a'); R(sx + 10, gY + 7, 1, 5, '#b0302a');
    for (const dx of [-6, 15]) { R(sx + dx, gY + 8, 5, 2, '#3d8fd0'); R(sx + dx, gY + 10, 1, 3, '#2f6ea8'); R(sx + dx + 4, gY + 10, 1, 3, '#2f6ea8'); }
    R(sx + 3, gY + 3, 2, 2, '#f4f1ea'); R(sx + 7, gY + 3, 2, 2, '#c9a46a');
    const cx = Math.round(W * 0.88), cy = gY - 1, tail = Math.round(Math.sin(t * 3) * 2);           // mèo ngồi trên vỉa hè
    R(cx, cy - 5, 6, 5, '#f4f1ea'); R(cx + 3, cy - 8, 4, 4, '#f4f1ea'); R(cx + 3, cy - 9, 1, 1, '#f4f1ea'); R(cx + 6, cy - 9, 1, 1, '#f4f1ea');
    R(cx + 4, cy - 7, 1, 1, '#2a1f2d'); R(cx + 6, cy - 7, 1, 1, '#2a1f2d'); R(cx - 2, cy - 3 + tail, 2, 1, '#f4f1ea'); R(cx - 3, cy - 4 + tail, 1, 2, '#f4f1ea');
  }

  function frame(now) {
    if (!on) return;
    const t = now / 1000;
    g.setTransform(s, 0, 0, s, 0, 0);
    g.imageSmoothingEnabled = false;
    sky(t); skyline(t);
    for (const hs of layout.houses) house(hs, t);
    wires(t); street(t);
    raf = requestAnimationFrame(frame);
  }
  function fit() {
    const dpr = window.devicePixelRatio || 1, vw = window.innerWidth, vh = window.innerHeight;
    const k = Math.max(1, Math.floor(Math.min(vw * dpr / 160, vh * dpr / 180)));                    // điểm ảnh máy mỗi điểm logic
    s = k; W = Math.ceil(vw * dpr / k); H = Math.ceil(vh * dpr / k);
    canvas.width = W * s; canvas.height = H * s;
    build();
  }

  DTC.TitleBG = {
    start() {
      canvas = canvas || $('title-bg');
      if (!canvas) return;
      g = canvas.getContext('2d');
      fit();
      if (!on) { on = true; window.addEventListener('resize', fit); raf = requestAnimationFrame(frame); }
    },
    stop() { on = false; cancelAnimationFrame(raf); window.removeEventListener('resize', fit); },
  };
})();
