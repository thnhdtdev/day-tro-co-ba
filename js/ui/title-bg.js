// Nền vẽ riêng cho màn hình đầu (js/ui/title.js): hẻm Sài Gòn về đêm, vẽ pixel, chuyển động nhẹ.
//   Trời đêm (sao, trăng), phố xa có Landmark 81 chớp đèn, dây điện chằng chịt + dây đèn màu, dãy nhà ống (tạp hoá, cà phê, phở,
//   giấy cho thuê phòng, ban công cây cảnh, đồ phơi đung đưa, máy lạnh), cột đèn đường, xe máy đậu, ghế nhựa, mèo vẫy đuôi.
// Khung logic tự co theo màn hình: tối thiểu 160 × 180 điểm, phóng đều cho phủ kín (máy tính ngang, điện thoại dọc đều đẹp).
// Chỉ chạy khi màn hình đầu mở (Title gọi start / stop). Chỉ để nhìn, dùng Math.random cố định theo hạt giống nhỏ.
// Giáng sinh (tự bật cả tháng 12 theo ngày trên máy người chơi; thử trên máy mình: ?noel bật, ?noel=0 tắt): tuyết rơi, tuyết phủ mái,
//   ban công, xe; đèn xanh đỏ vàng dọc mái + dây điện; vòng nguyệt quế trên cửa cuốn; cây thông nhỏ sau cửa sổ; cây thông lớn có quà
//   trước quán; người tuyết; mèo đội mũ Noel; Landmark 81 chớp xanh đỏ; ông già Noel kéo xe tuần lộc bay ngang trăng.
//   Bảng hiệu (js/ui/title.js, CSS .ts-sign.xmas): mũ Noel, tuyết phủ, nhành nhựa ruồi, bóng đèn xanh đỏ.
(function () {
  const $ = id => document.getElementById(id);
  let canvas = null, g = null, W = 160, H = 180, s = 4, raf = 0, on = false, layout = null;
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const TEXT = '"VT323", monospace';
  const text = (t, x, y, c, size = 5) => { g.font = size + 'px ' + TEXT; g.textAlign = 'center'; g.fillStyle = c; g.fillText(t, Math.round(x), Math.round(y)); };

  const FACADES = ['#c98b78', '#a5b9cc', '#d9c08a', '#9fb8a5', '#c7a3c4', '#d8b98a', '#b3a3c4', '#cfa0a0', '#a9c3b8'];
  // Tháng 12 là Giáng sinh (hoặc ?noel / ?noel=0 khi thử trên máy)
  const xmasOn = () => { try { const q = new URLSearchParams(location.search).get('noel'); if (q !== null) return q !== '0'; } catch (e) { /* bỏ qua */ } return new Date().getMonth() === 11; };
  const XMAS = xmasOn();
  const SNOW = '#f4f8ff', SNOW2 = '#dbe6f5';
  const XC = ['#ff4a4a', '#4ade80', '#ffd166', '#7fc8f8'];        // đèn Giáng sinh
  let flakes = [], lastT = 0;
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
    flakes = XMAS ? Array.from({ length: Math.floor(W * H / 110) }, (_, k) => ({ x: hash(k * 9.1) * W, y: hash(k * 3.3) * H, v: 6 + hash(k * 5.7) * 10, a: hash(k * 2.3) * 6, big: hash(k * 7.9) > 0.85 })) : [];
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
    R(lx - 1, base - 86, 3, 2, XMAS ? (Math.floor(t * 1.5) % 2 ? '#ff4a3d' : '#4ade80') : Math.floor(t * 1.5) % 2 ? '#ff4a3d' : '#5a2030');
    if (XMAS) for (let k = 0; k < 5; k++) { const ty = base - [30, 48, 60, 68, 73][k]; R(lx - 1, ty + 1, 3, 1, (Math.floor(t * 2) + k) % 2 ? '#ff6a5a' : '#6cf08b'); }   // các tầng tháp chớp xanh đỏ
  }

  // Một căn nhà ống
  function house(hs, t) {
    const gY = layout.ground, top = gY - hs.h, { x, w } = hs, c = DTC.Palette.ramp(hs.color);
    R(x, top, w, hs.h, c[3]); R(x + 1, top + 1, w - 2, hs.h - 1, c[2]); R(x + 1, top + 1, w - 2, 2, c[1]);
    R(x, top - 2, w, 3, c[4]);                                                                       // mép mái
    if (XMAS) {                                                                                      // tuyết phủ mái, đèn dọc mép mái
      R(x, top - 4, w, 2, SNOW); for (let k = 0; k < w; k += 3) if (hash(hs.seed * 17 + k) > 0.45) R(x + k, top - 5, 2 + (k % 2), 1, SNOW);
      for (let k = 0; k < w; k += 5) if (hash(hs.seed * 5 + k) > 0.6) R(x + k + 1, top - 2, 1, 2 + (k % 3), SNOW2);   // tuyết rủ
      for (let k = 2, n = 0; k < w - 1; k += 4, n++) { const onB = (Math.floor(t * 2.5) + n + hs.seed) % 3 !== 0, col = XC[(n + hs.seed) % 3]; R(x + k, top + 2, 2, 2, onB ? col : '#3a3346'); if (onB) { g.fillStyle = 'rgba(255, 230, 170, 0.12)'; g.fillRect(x + k - 1, top + 1, 4, 4); } }
    }
    // Các tầng trên: cửa sổ (sáng / tối), ban công, cây, đồ phơi, máy lạnh
    for (let f = 0; f < hs.floors; f++) {
      const fy = gY - 34 - (f + 1) * 26 + 4;
      if (fy < top + 2) break;
      const lit = hash(hs.seed * 11 + f) > 0.35, ww = w - 12;
      R(x + 6, fy, ww, 14, '#2a2030');
      R(x + 7, fy + 1, ww - 2, 12, lit ? '#ffd98a' : '#3a3556');
      if (lit) { g.fillStyle = 'rgba(255, 210, 130, 0.18)'; g.fillRect(x + 3, fy - 3, ww + 6, 20); R(x + 7, fy + 1, 4, 12, '#e5534b'); R(x + ww + 1, fy + 1, 4, 12, '#e5534b'); }   // rèm
      if (XMAS && lit && hash(hs.seed * 3 + f) > 0.45) {                                             // cây thông nhỏ sau cửa sổ
        const tx = x + Math.round(w / 2);
        for (let r = 0; r < 7; r++) R(tx - Math.floor(r / 2) - 1, fy + 3 + r, Math.floor(r / 2) * 2 + 3, 1, r % 3 === 2 ? '#2f7a4c' : '#3f9e5c');
        R(tx, fy + 10, 1, 2, '#6b4a2b'); R(tx, fy + 2, 1, 1, '#ffd166');
        for (let k = 0; k < 3; k++) if ((Math.floor(t * 3) + k) % 2) R(tx - 2 + k * 2, fy + 5 + k * 2, 1, 1, XC[k]);
      }
      for (let k = x + 9; k < x + ww + 4; k += 3) R(k, fy + 1, 1, 12, 'rgba(40, 30, 50, 0.5)');         // song sắt
      R(x + 3, fy + 15, w - 6, 2, '#5b5f68');                                                       // ban công
      for (let k = x + 4; k < x + w - 4; k += 3) R(k, fy + 17, 1, 5, '#5b5f68');
      R(x + 3, fy + 22, w - 6, 1, '#5b5f68');
      if (XMAS) { R(x + 3, fy + 14, w - 6, 1, SNOW); for (let k = 0; k < w - 6; k += 4) if (hash(hs.seed + k + f * 31) > 0.5) R(x + 3 + k, fy + 13, 2, 1, SNOW); }   // tuyết trên lan can
      if (hs.plants) { R(x + 5, fy + 10, 4, 5, '#b0563c'); R(x + 4, fy + 6, 6, 4, '#5f9e58'); R(x + w - 10, fy + 11, 4, 4, '#b0563c'); R(x + w - 11, fy + 7, 6, 4, '#6cc08b'); }
      if (hs.laundry && f === 0) {                                                                  // dây phơi đồ, đung đưa
        R(x + 4, fy + 16, w - 8, 1, '#c9c6cf');
        const cols = ['#f28bc0', '#7fc8f8', '#f4f1ea', '#ffd166'];
        for (let k = 0; k < 3; k++) { const sw = Math.round(Math.sin(t * 2 + k + hs.seed) * 1); R(x + 7 + k * 8 + sw, fy + 17, 5, 6, cols[(k + hs.seed) % 4]); }
      }
      if (hs.ac) { R(x + w - 11, fy - 8, 9, 6, '#d9dee4'); R(x + w - 11, fy - 8, 9, 1, '#f4f7fa'); for (let k = 0; k < 3; k++) R(x + w - 10 + k * 3, fy - 5, 2, 1, '#9aa3ad'); if (XMAS) R(x + w - 11, fy - 10, 9, 2, SNOW); }
    }
    // Tầng trệt: tiệm (sáng đèn, có bảng hiệu, đồ bày) hoặc cửa cuốn
    const sy = gY - 30;
    if (hs.shop) {
      const sh = hs.shop;
      R(x + 2, sy - 9, w - 4, 8, '#2a2030'); R(x + 3, sy - 8, w - 6, 6, sh.bg); text(sh.sign, x + w / 2, sy - 3, sh.ink, 6);
      for (let k = 0; k * 4 < w - 4; k++) R(x + 2 + k * 4, sy - 1, 4, 3, k % 2 ? '#f4f1ea' : sh.bg);   // mái hiên sọc
      if (XMAS) { R(x + 2, sy - 10, w - 4, 1, SNOW); for (let k = 0; k * 6 < w - 6; k++) R(x + 4 + k * 6, sy + 2, 1, 1, XC[(k + Math.floor(t * 2)) % 3]); }   // tuyết trên bảng hiệu, đèn nháy dưới mái hiên
      R(x + 3, sy + 2, w - 6, 28, '#ffe1a0');
      g.fillStyle = 'rgba(255, 190, 100, 0.25)'; g.fillRect(x - 2, sy + 2, w + 4, 34);              // ánh đèn hắt ra hẻm
      for (let r = 0; r < 3; r++) { R(x + 5, sy + 8 + r * 7, w - 10, 1, '#a8744f'); for (let k = x + 6; k < x + w - 6; k += 3) R(k, sy + 4 + r * 7, 2, 4, sh.goods[(k + r) % sh.goods.length]); }
    } else {
      R(x + 3, sy, w - 6, 30, '#8a939e'); for (let k = sy + 1; k < sy + 30; k += 2) R(x + 3, k, w - 6, 1, '#77808b');   // cửa cuốn
      if (XMAS) wreath(x + Math.round(w / 2), hs.rent ? sy - 1 : sy + 9, t);                       // vòng nguyệt quế trên cửa cuốn
      if (hs.rent) { R(x + w / 2 - 9, sy + 8, 18, 10, '#f4f1ea'); text('CHO THUÊ', x + w / 2, sy + 13, '#d6302a', 5); text('PHÒNG', x + w / 2, sy + 17.5, '#d6302a', 5); }
    }
    R(x, gY - 1, w, 1, c[4]);
  }

  // ----- Giáng sinh -----
  function wreath(cx, cy, t) {
    for (let a = 0; a < 12; a++) { const ang = a / 12 * Math.PI * 2; R(cx + Math.round(Math.cos(ang) * 4) - 1, cy + Math.round(Math.sin(ang) * 4) - 1, 2, 2, a % 2 ? '#2f7a4c' : '#3f9e5c'); }
    for (let a = 0; a < 4; a++) { const ang = a / 4 * Math.PI * 2 + 0.6; R(cx + Math.round(Math.cos(ang) * 4), cy + Math.round(Math.sin(ang) * 4), 1, 1, (Math.floor(t * 2) + a) % 2 ? '#ff4a4a' : '#ffd166'); }
    R(cx - 2, cy + 3, 2, 2, '#d6302a'); R(cx + 1, cy + 3, 2, 2, '#d6302a'); R(cx, cy + 4, 1, 3, '#b0302a');   // nơ đỏ
  }
  // Cây thông lớn trước quán: tầng lá, dây kim tuyến, bóng chớp, ngôi sao, quà dưới gốc
  function bigTree(cx, gy, t) {
    const h = 34;
    g.fillStyle = 'rgba(255, 220, 150, 0.08)'; g.beginPath(); g.arc(cx, gy - 16, 22, 0, Math.PI * 2); g.fill();
    R(cx - 2, gy - 5, 4, 5, '#6b4a2b');
    for (let r = 0; r < h - 6; r++) {
      const tier = Math.floor(r / 9), k = r % 9, half = 2 + Math.floor(k * 1.1) + tier * 3;
      R(cx - half, gy - h + r, half * 2, 1, k === 8 ? '#256b3d' : '#3a9a58');
      R(cx - half, gy - h + r, 1, 1, '#256b3d');
    }
    for (let k = 0; k < 9; k++) {                                                                    // bóng trang trí
      const r = 4 + k * 3, half = 2 + Math.floor((r % 9) * 1.1) + Math.floor(r / 9) * 3, bx = cx + Math.round((hash(k * 4.7) * 2 - 1) * (half - 1));
      R(bx, gy - h + r, 1, 1, (Math.floor(t * 2) + k) % 3 ? XC[k % 4] : '#ffffff');
    }
    for (let r = 6; r < h - 8; r += 6) for (let d = -6; d <= 6; d += 2) R(cx + d, gy - h + r + Math.round(d / 4), 1, 1, '#ffd166');   // dây kim tuyến
    const sp = Math.floor(t * 2) % 2;                                                                // ngôi sao
    R(cx - 1, gy - h - 4, 3, 3, '#ffd166'); R(cx, gy - h - 6, 1, 7, sp ? '#fff3b0' : '#ffd166'); R(cx - 3, gy - h - 3, 7, 1, sp ? '#fff3b0' : '#ffd166');
    for (const [dx, w, c] of [[-10, 6, '#d6302a'], [-3, 5, '#3d6fa8'], [3, 7, '#2f7a4c']]) { R(cx + dx, gy - 5, w, 5, c); R(cx + dx + Math.floor(w / 2), gy - 5, 1, 5, '#ffd166'); R(cx + dx, gy - 3, w, 1, '#ffd166'); }   // quà
    R(cx - 13, gy - 1, 26, 2, SNOW);
  }
  function snowman(cx, gy, t) {
    R(cx - 4, gy - 8, 9, 8, SNOW); R(cx - 5, gy - 6, 11, 5, SNOW); R(cx - 3, gy - 14, 7, 6, SNOW);
    R(cx - 4, gy - 3, 9, 1, SNOW2); R(cx - 3, gy - 10, 7, 1, '#d6302a'); R(cx + 2, gy - 9, 2, 3, '#d6302a');   // khăn đỏ
    R(cx - 1, gy - 13, 1, 1, '#2a1f2d'); R(cx + 2, gy - 13, 1, 1, '#2a1f2d'); R(cx + 1, gy - 12, 2, 1, '#f28a3a');
    R(cx - 3, gy - 16, 7, 2, '#2a1f2d'); R(cx - 2, gy - 19, 5, 3, '#2a1f2d'); R(cx - 2, gy - 17, 5, 1, '#d6302a');   // mũ
    const wave = Math.round(Math.sin(t * 2) * 1);
    R(cx - 8, gy - 8 + wave, 3, 1, '#6b4a2b'); R(cx + 6, gy - 8 - wave, 3, 1, '#6b4a2b');
    R(cx, gy - 6, 1, 1, '#2a1f2d'); R(cx, gy - 4, 1, 1, '#2a1f2d');
  }
  // Ông già Noel kéo xe tuần lộc bay ngang trời (đi qua trăng), mũi tuần lộc đầu chớp đỏ, vệt kim tuyến phía sau
  function sleigh(t) {
    const P = 18, p = (t % P) / P;
    if (p > 0.6) return;
    const x = Math.round(W + 20 - p / 0.6 * (W + 80)), y = Math.round(20 + Math.sin(p * 9) * 3);
    const B = '#8a5a3c', B2 = '#6b4a2b', A = '#e8c48a';
    for (let k = 0; k < 3; k++) {                                                                    // tuần lộc
      const dx = x + k * 10, leg = Math.floor(t * 8 + k) % 2;
      R(dx, y + 1, 7, 3, B); R(dx, y + 3, 7, 1, B2); R(dx - 2, y - 1, 3, 3, B);
      R(dx - 2, y - 4, 1, 3, A); R(dx - 3, y - 4, 1, 1, A); R(dx, y - 4, 1, 3, A); R(dx + 1, y - 4, 1, 1, A);   // gạc
      R(dx + 1, y + 4, 1, 2 - leg, B2); R(dx + 5, y + 4, 1, 1 + leg, B2);
      R(dx - 3, y, 1, 1, k === 0 ? (Math.floor(t * 3) % 2 ? '#ff3a3a' : '#ffb0a0') : '#2a1f2d');
    }
    R(x + 6, y + 2, 28, 1, '#ffd166');                                                               // dây cương vàng
    const sx = x + 33;
    R(sx, y + 1, 12, 5, '#d6302a'); R(sx, y + 1, 12, 1, '#ff6a5a'); R(sx + 10, y - 2, 3, 3, '#d6302a');   // xe trượt
    R(sx - 1, y + 7, 14, 1, '#ffd166'); R(sx - 2, y + 6, 1, 1, '#ffd166');                            // thanh trượt
    R(sx + 3, y - 3, 4, 4, '#d6302a'); R(sx + 3, y - 4, 4, 1, '#ffffff'); R(sx + 4, y - 6, 3, 2, '#d6302a'); R(sx + 7, y - 6, 1, 1, '#ffffff');   // ông già Noel
    R(sx + 3, y - 2, 2, 2, '#f2c9a0'); R(sx + 2, y - 1, 2, 2, '#ffffff');                             // mặt, râu
    R(sx + 7, y - 3, 4, 4, '#a0703c'); R(sx + 8, y - 4, 2, 1, '#c9a46a');                             // bao quà
    for (let k = 0; k < 6; k++) { const tx = sx + 14 + k * 5, a = 0.7 - k * 0.11; if ((Math.floor(t * 6) + k) % 2) { g.fillStyle = 'rgba(255, 230, 150, ' + a + ')'; g.fillRect(tx, y + 4 + (k % 2), 1, 1); } }
  }
  function snowfall(t) {
    const dt = Math.min(0.1, Math.max(0, t - lastT)); lastT = t;
    for (const f of flakes) {
      f.y += f.v * dt; f.x += Math.sin(t * 0.8 + f.a) * 4 * dt - 1.5 * dt;
      if (f.y > H) { f.y = -2; f.x = Math.random() * W; }
      if (f.x < -2) f.x = W + 1;
      g.fillStyle = f.big ? 'rgba(255, 255, 255, 0.95)' : 'rgba(235, 242, 255, 0.7)';
      g.fillRect(Math.round(f.x), Math.round(f.y), f.big ? 2 : 1, f.big ? 2 : 1);
    }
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
    const cols = XMAS ? ['#ff4a4a', '#4ade80', '#ffd166', '#ff4a4a', '#4ade80'] : ['#ff5a5a', '#ffd166', '#6cf08b', '#7fc8f8', '#f28bc0'];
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
    if (XMAS) { r(6, -12, 8, 1, SNOW); r(16, -16, 3, 1, SNOW); }
  }
  function street(t) {
    const gY = layout.ground;
    R(0, gY, W, 4, '#6b6478'); R(0, gY, W, 1, '#8a8296');                                           // vỉa hè
    if (XMAS) { R(0, gY, W, 2, SNOW); for (let k = 0; k < W; k += 5) if (hash(k * 1.3) > 0.5) R(k, gY + 2, 3, 1, SNOW2); for (let k = 0; k < W / 14; k++) R((k * 53) % W, gY + 6 + (k * 7) % 6, 4, 1, 'rgba(235, 242, 255, 0.35)'); }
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
    if (XMAS) { bigTree(Math.round(W * 0.08) + 6, gY + 1, t); snowman(Math.round(W * 0.7), gY + 1, t); }
    const cx = Math.round(W * 0.88), cy = gY - 1, tail = Math.round(Math.sin(t * 3) * 2);           // mèo ngồi trên vỉa hè
    R(cx, cy - 5, 6, 5, '#f4f1ea'); R(cx + 3, cy - 8, 4, 4, '#f4f1ea'); R(cx + 3, cy - 9, 1, 1, '#f4f1ea'); R(cx + 6, cy - 9, 1, 1, '#f4f1ea');
    R(cx + 4, cy - 7, 1, 1, '#2a1f2d'); R(cx + 6, cy - 7, 1, 1, '#2a1f2d'); R(cx - 2, cy - 3 + tail, 2, 1, '#f4f1ea'); R(cx - 3, cy - 4 + tail, 1, 2, '#f4f1ea');
    if (XMAS) { R(cx + 3, cy - 10, 5, 1, SNOW); R(cx + 4, cy - 12, 3, 2, '#d6302a'); R(cx + 6, cy - 13, 2, 1, '#d6302a'); R(cx + 8, cy - 13, 1, 1, SNOW); }   // mèo đội mũ Noel
  }

  function frame(now) {
    if (!on) return;
    const t = now / 1000;
    g.setTransform(s, 0, 0, s, 0, 0);
    g.imageSmoothingEnabled = false;
    sky(t); if (XMAS) sleigh(t); skyline(t);
    for (const hs of layout.houses) house(hs, t);
    wires(t); street(t);
    if (XMAS) snowfall(t);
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
    xmas: XMAS,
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
