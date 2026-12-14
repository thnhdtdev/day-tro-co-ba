// Hình nhà phố (Bước 5) nhìn từ trên xuống xéo 3/4, cùng cách vẽ với js/gfx/inside-art.js (khối hộp, 5 tông viền theo màu).
//   Phòng mới: cầu thang (stairs / stairsWall), ban công (balconyBack, balconyFloor, lan can rail), trên lầu nhìn xuống ngõ (below),
//     tường phòng thờ (wallFace 'tho'), tường cầu thang ('cau').
//   Món mới: két sắt, tủ sách phòng làm việc, hoành phi câu đối, bình hoa / đôn, điều khiển nhà thông minh,
//     phòng Cô Ba (giường, làm mát, trang trí, tủ áo), ban công (phơi đồ, chỗ ngồi, cây).
//   Ghế làm việc (lv-ghe) vẽ thay ghế theo bàn ở js/gfx/inside-art-rooms.js (IA.deskChair).
(function () {
  const IA = DTC.InsideArt, { R, hash, mix, box, disc, ramp, glass, knob, glare, books, leaves, grain, cushion } = IA;
  const glow = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const frameShadow = (g, x, y, w, h) => { g.fillStyle = 'rgba(30, 18, 40, 0.16)'; g.fillRect(x + 1, y + h, w, 1); g.fillRect(x + w, y + 1, 1, h); };
  const night = () => (DTC.Clock && !DTC.Clock.fake ? DTC.Clock.night : 0);
  const raining = () => !!(DTC.Weather && DTC.Weather.raining && DTC.state);

  // ---------- Ban công, lan can, nhìn xuống ngõ ----------
  function balconyBack(g, x, y, w, h) {
    const nt = night();
    R(g, x, y, w, h, nt > 0.5 ? '#26345a' : nt > 0.15 ? '#c98a6a' : '#9fd3f0');
    if (nt > 0.5) for (let i = 0; i < 6; i++) R(g, x + Math.floor(hash(i + 31) * w), y + 2 + Math.floor(hash(i + 32) * 10), 1, 1, '#e8e0a0');
    else { const cx = x + 8 + Math.floor(hash(x) * (w - 30)); R(g, cx, y + 5, 14, 3, '#f4f6fa'); R(g, cx + 4, y + 3, 6, 2, '#f4f6fa'); }
    // mái nhà phố bên kia ngõ: tôn, bồn nước, cây
    for (let i = 0, hx = x - 6; hx < x + w; i++) {
      const hw = 18 + Math.floor(hash(i + x) * 14), top = y + 14 + Math.floor(hash(i + 5 + x) * 10), c = ['#d8c8a8', '#c4d0d8', '#e0c4b0', '#c8d4bc'][i % 4];
      R(g, Math.max(x, hx), top, Math.min(hw, x + w - Math.max(x, hx)), y + h - top, nt > 0.5 ? mix(c, [30, 34, 60], 0.65) : c);
      R(g, Math.max(x, hx), top, Math.min(hw, x + w - Math.max(x, hx)), 2, nt > 0.5 ? '#3a3a4a' : '#8a7a6a');
      if (hash(i + 9) > 0.5 && hx + 6 < x + w && hx > x) { R(g, hx + 4, top - 6, 6, 6, '#c9ced6'); R(g, hx + 4, top - 6, 6, 1, '#f4f4f6'); }   // bồn nước inox
      const lit = nt > 0.5 && hash(i * 3 + 1) > 0.4;
      if (hx + 10 < x + w && hx + 4 > x) R(g, hx + 4, top + 6, 4, 4, lit ? '#ffd98a' : nt > 0.5 ? '#2a3150' : '#7a9ab0');
      hx += hw + 2;
    }
    // tường bên hông ban công (thấp, sơn nhà)
    R(g, x, y + h - 10, w, 10, '#e6dcc4'); R(g, x, y + h - 10, w, 1, '#fff8e8'); R(g, x, y + h - 2, w, 2, '#c8bca0');
  }
  function balconyFloor(g, x0, y0, W, H) {                                // gạch tàu đỏ
    R(g, x0, y0, W, H, '#9a5a3c');
    for (let y = 0; y < H; y += 8) for (let x = 0; x < W; x += 8) {
      const c = hash(x * 3 + y * 7) > 0.7 ? '#c87a54' : hash(x + y) > 0.4 ? '#b86a48' : '#c07050';
      R(g, x0 + x, y0 + y, 7, 7, c); R(g, x0 + x, y0 + y, 7, 1, mix(c, [255, 236, 190], 0.2));
    }
    if (raining()) { g.fillStyle = 'rgba(200, 225, 245, 0.18)'; g.fillRect(x0, y0, W, H); }
  }
  // lan can sắt (đầu tường bên ngoài): thanh trên sáng, song đứng
  function rail(g, x, y, w, h) {
    R(g, x, y, w, h, '#3a3e48');
    if (w >= h) { R(g, x, y, w, 1, '#8a8f99'); for (let i = x + 1; i < x + w; i += 3) R(g, i, y + 1, 1, h - 1, '#5b5f6a'); }
    else { R(g, x, y, 1, h, '#8a8f99'); for (let j = y + 1; j < y + h; j += 3) R(g, x + 1, j, w - 1, 1, '#5b5f6a'); }
  }
  // trên lầu nhìn qua lan can: ngõ ở dưới xa, mái hiên, ngọn cây
  function below(g, x, y, w, h) {
    const nt = night();
    R(g, x, y, w, h, nt > 0.5 ? '#1e2230' : '#6a6660');
    for (let j = y; j < y + h; j += 10) R(g, x, j, w, 1, nt > 0.5 ? '#262a38' : '#5e5a54');
    for (let i = 0; i < 4; i++) {                                         // ngọn cây xóm
      const cx = x + 8 + Math.floor(hash(i + 61) * (w - 16)), cy = y + 14 + i * 34 + Math.floor(hash(i + 62) * 10);
      disc(g, cx, cy, 6, nt > 0.5 ? '#1e3a2a' : '#3f7a3a'); disc(g, cx - 2, cy - 2, 3, nt > 0.5 ? '#28503a' : '#5a9a4a');
    }
    const t = performance.now() / 1000, sx = x + ((t * 8) % (w + 10)) - 5;   // xe máy chạy dưới ngõ
    R(g, Math.round(sx), y + h - 30, 4, 2, '#c8443a'); R(g, Math.round(sx) + 1, y + h - 31, 2, 1, '#2b2226');
    g.font = '6px "VT323", monospace'; g.textBaseline = 'top'; g.fillStyle = '#d8d0c0'; g.fillText('↓ Ngõ', x + 14, y + 52);
  }

  // ---------- Cầu thang ----------
  //   'up' (tầng dưới): bậc gỗ đi lên phía sau, lan can bên phải, trên tường thấy lỗ cầu thang lên lầu
  //   'down' (tầng trên): ô trống sàn có lan can ba phía, nhìn xuống bậc tối dần
  function stairs(g, dir, x, y, w, h, t) {
    const n = 8, sh = Math.floor(h / n);
    if (dir === 'up') {
      R(g, x, y, w, h, '#5a4a42');
      for (let i = 0; i < n; i++) {
        const sy = y + h - (i + 1) * sh, k = i / n, c = mix('#c89060', [255, 236, 190], k * 0.35);
        R(g, x + 3, sy, w - 10, sh - 2, c); R(g, x + 3, sy, w - 10, 1, mix(c, [255, 246, 220], 0.4));
        R(g, x + 3, sy + sh - 2, w - 10, 2, mix(c, [52, 36, 74], 0.4));            // cổ bậc
        grain(g, x + 4, sy + 1, w - 12, sh - 4, c, i * 9 + 3);
      }
      R(g, x + w - 6, y, 2, h, '#3a2a22'); R(g, x + w - 7, y, 1, h, '#8a5a3a');     // tay vịn
      for (let j = y + 3; j < y + h; j += 6) R(g, x + w - 5, j, 3, 1, '#6a4a32');
      R(g, x + 1, y, 2, h, 'rgba(40, 30, 50, 0.25)');
      return;
    }
    R(g, x, y, w, h, '#1e1a22');
    for (let i = 0; i < n - 1; i++) {                                     // bậc đi xuống: càng xa càng tối
      const sy = y + 4 + i * sh, c = mix('#c89060', [30, 20, 40], 0.25 + i * 0.09);
      R(g, x + 5, sy, w - 10, sh - 2, c); R(g, x + 5, sy, w - 10, 1, mix(c, [255, 246, 220], 0.2));
    }
    g.fillStyle = 'rgba(16, 12, 24, 0.35)'; g.fillRect(x + 5, y + 4, w - 10, h * 0.35);
    // lan can quanh ô cầu thang (trái, phải, trên)
    R(g, x + 2, y, 2, h, '#3a2a22'); R(g, x + w - 4, y, 2, h, '#3a2a22'); R(g, x + 2, y, w - 4, 2, '#3a2a22');
    R(g, x + 2, y, w - 4, 1, '#a46b43'); R(g, x + 2, y, 1, h, '#a46b43'); R(g, x + w - 4, y, 1, h, '#a46b43');
    for (let j = y + 4; j < y + h; j += 6) { R(g, x + 3, j, 1, 3, '#6a4a32'); R(g, x + w - 3, j, 1, 3, '#6a4a32'); }
  }
  function stairsWall(g, dir, x, y, w, h) {
    if (dir === 'up') {                                                    // bậc tiếp tục lên, lỗ trần tối
      R(g, x + 3, y, w - 10, 12, '#1e1a22'); R(g, x + 3, y + 11, w - 10, 1, '#3a2e28');
      for (let i = 0; i < 4; i++) { const sy = y + h - 6 - i * 7, c = mix('#d8a070', [255, 236, 190], 0.3 + i * 0.05); R(g, x + 3, sy, w - 10, 5, c); R(g, x + 3, sy + 5, w - 10, 2, mix(c, [52, 36, 74], 0.4)); }
      R(g, x + w - 6, y + 10, 2, h - 10, '#3a2a22'); R(g, x + w - 7, y + 10, 1, h - 10, '#8a5a3a');
      g.font = '6px "VT323", monospace'; g.textBaseline = 'top'; g.fillStyle = '#fff4a8'; g.fillText('▲ Lên', x + 6, y + 2);
    } else {
      R(g, x + 6, y + 10, w - 12, 14, '#c9b89a'); R(g, x + 7, y + 11, w - 14, 12, '#5a7a8a'); R(g, x + 7, y + 11, w - 14, 4, '#8fb0c0');   // tranh nhỏ
      g.font = '6px "VT323", monospace'; g.textBaseline = 'top'; g.fillStyle = '#fff4a8'; g.fillText('▼ Xuống', x + 4, y + h - 8);
    }
  }
  // tường phòng thờ (gỗ ốp nửa dưới, giấy đỏ trầm), tường cầu thang (tay vịn gỗ dọc tường)
  const wallFace0 = IA.wallFace;
  IA.wallFace = function (g, kind, tier, x, y, w, h) {
    if (kind === 'tho') {
      R(g, x, y, w, h, '#b86a4a'); for (let i = x + 4; i < x + w; i += 8) R(g, i, y, 1, h, '#a85e40');
      R(g, x, y + h - 16, w, 16, '#5a2a1a'); R(g, x, y + h - 16, w, 1, '#8a4a2a'); for (let i = x; i < x + w; i += 12) R(g, i, y + h - 15, 1, 15, '#4a2014');
      return;
    }
    if (kind === 'cau') { R(g, x, y + h - 14, w, 1, '#a46b43'); return; }
    wallFace0(g, kind, tier, x, y, w, h);
  };

  // ---------- Két sắt ----------
  function safe(g, L, x, y) {
    if (L === 0) {                                                         // hộp thiếc bánh quy (giấu tiền)
      IA.cyl(g, x + 8, y + 12, 5, 5, '#2e5aa8', '#3a6ab8');
      R(g, x + 4, y + 9, 9, 1, '#d8b040'); R(g, x + 6, y + 6, 4, 1, '#f4f1ea'); R(g, x + 7, y + 5, 2, 1, '#e5534b');
      return;
    }
    const c = L === 1 ? '#5b5f6a' : L === 2 ? '#3a5a4a' : '#2b2f3a', k = ramp(c), hh = L === 1 ? 10 : 14;
    box(g, x + 2, y + 10, 12, 5, hh, c);
    const fy = y + 15 - hh;
    if (L === 3) {                                                         // vân tay: mặt phẳng, phím sáng
      R(g, x + 4, fy + 1, 8, hh - 3, '#3a3e48'); R(g, x + 5, fy + 2, 3, 3, '#14161c'); R(g, x + 6, fy + 3, 1, 1, '#5bb8f0');
      for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) R(g, x + 9 + i * 2, fy + 2 + j * 2, 1, 1, '#7ad0ff');
      R(g, x + 5, fy + 7, 6, 1, '#5bb8f0'); glow(g, x + 4, fy + 6, 8, 3, 'rgba(91, 184, 240, 0.2)');
      return;
    }
    disc(g, x + 7, fy + Math.floor(hh / 2), 2, L === 2 ? '#d8b040' : '#c9ced6'); R(g, x + 7, fy + Math.floor(hh / 2) - 2, 1, 1, '#2b2226');
    R(g, x + 11, fy + 2, 1, hh - 5, k.hi); R(g, x + 10, fy + 3, 2, 1, '#c9ced6');                      // tay nắm
    if (L === 2) { R(g, x + 4, fy + 1, 8, 1, '#d8b040'); R(g, x + 4, y + 8, 8, 1, '#d8b040'); }
  }

  // ---------- Tủ sách phòng làm việc (sát tường) ----------
  function study(g, L, x, y, w) {
    const c = L === 1 ? '#b08850' : L === 2 ? '#5a3a24' : '#3a1e14', k = ramp(c), hh = L === 3 ? 34 : L === 2 ? 30 : 26, top = y + 12 - hh;
    box(g, x + 1, y + 12, w - 2, 4, hh, c, null, { grain: 30 + L });
    R(g, x + 2, top + 5, w - 4, hh - 4, mix(c, [34, 22, 46], 0.5));
    const rows = L === 3 ? 4 : 3, step = Math.floor((hh - 6) / rows);
    for (let r = 1; r <= rows; r++) { R(g, x + 1, top + 4 + r * step, w - 2, 1, k.lt); books(g, x + 3, top + 4 + r * step, w - 6, 17 * r + L + x); }
    if (L === 2) {                                                         // cửa kính
      const hw = Math.floor((w - 4) / 2);
      glass(g, x + 2, top + 5, hw, hh - 4, 0.28); glass(g, x + 2 + hw, top + 5, w - 4 - hw, hh - 4, 0.28);
      R(g, x + 2 + hw, top + 5, 1, hh - 4, k.ln); R(g, x + hw, top + 14, 1, 3, '#d8b040'); R(g, x + 4 + hw, top + 14, 1, 3, '#d8b040');
    }
    if (L === 3) {                                                         // thang trượt + đèn
      R(g, x + w - 12, top + 2, 1, hh + 10, '#8a5a3a'); R(g, x + w - 7, top + 2, 1, hh + 10, '#8a5a3a');
      for (let j = top + 6; j < y + 10; j += 5) R(g, x + w - 12, j, 6, 1, '#a46b43');
      R(g, x + 1, top, w - 2, 1, '#d8b040'); glow(g, x + 2, top + 1, w - 4, 6, 'rgba(255, 220, 140, 0.15)');
      R(g, x + 6, top - 3, 4, 3, '#d8b040'); R(g, x + 16, top - 4, 3, 4, '#3a76b8');                  // tượng, quả địa cầu
    }
  }

  // ---------- Hoành phi câu đối (treo tường) ----------
  function plaque(g, L, x, y, w) {
    if (L === 1) {                                                         // câu đối giấy đỏ dán tường
      for (const sx of [x + 3, x + 10]) {
        frameShadow(g, sx, y + 6, 4, 24);
        R(g, sx, y + 6, 4, 24, '#c8302a'); R(g, sx, y + 6, 4, 1, '#e05040');
        for (let j = 0; j < 5; j++) { R(g, sx + 1, y + 8 + j * 4, 2, 2, '#2b2226'); R(g, sx + 1, y + 8 + j * 4, 1, 1, '#4a3a32'); }
      }
      return;
    }
    const lac = L === 3, wood = lac ? '#a01e14' : '#4a2014', k = ramp(wood), gold = '#e8c040';
    frameShadow(g, x + 6, y + 3, w - 12, 9);
    R(g, x + 6, y + 3, w - 12, 9, k.ln); R(g, x + 7, y + 4, w - 14, 7, wood); R(g, x + 7, y + 4, w - 14, 1, k.hi);
    if (lac) { R(g, x + 6, y + 3, w - 12, 1, gold); R(g, x + 6, y + 11, w - 12, 1, gold); R(g, x + 6, y + 3, 1, 9, gold); R(g, x + w - 7, y + 3, 1, 9, gold); }
    for (let i = x + 12, n = 0; i < x + w - 13 && n < 4; i += 7, n++) { R(g, i, y + 6, 4, 3, gold); R(g, i, y + 6, 1, 1, '#fff0a0'); R(g, i + 1, y + 7, 2, 1, wood); }
    for (const sx of [x + 1, x + w - 5]) {                                // hai câu đối dọc
      frameShadow(g, sx, y + 4, 4, 30);
      R(g, sx, y + 4, 4, 30, k.ln); R(g, sx + 1, y + 5, 2, 28, wood);
      for (let j = 0; j < 6; j++) R(g, sx + 1, y + 7 + j * 4, 2, 2, gold);
      if (lac) { R(g, sx, y + 4, 4, 1, gold); R(g, sx, y + 33, 4, 1, gold); }
    }
  }

  // ---------- Bình hoa, đôn ----------
  function stand(g, L, x, y) {
    if (L === 1) {                                                         // bình hoa cúc
      box(g, x + 5, y + 11, 6, 3, 7, '#3a76b8'); R(g, x + 6, y + 6, 1, 6, '#6aa0d8');
      for (let i = 0; i < 6; i++) { const fx = x + 3 + (i % 3) * 4, fy = y - 2 + Math.floor(i / 3) * 4; R(g, fx, fy, 3, 3, '#f2b705'); R(g, fx + 1, fy + 1, 1, 1, '#c87a14'); R(g, fx + 1, fy + 3, 1, 2, '#4f9e3a'); }
      return;
    }
    const lux = L === 3, wood = lux ? '#3a120c' : '#6a3a22', kw = ramp(wood);
    box(g, x + 3, y + 12, 10, 4, 10, wood, null, { grain: 60 + L });       // đôn gỗ
    R(g, x + 2, y - 1, 12, 2, kw.ln); R(g, x + 3, y - 1, 10, 1, kw.hi);
    if (lux) for (let i = x + 4; i < x + 12; i += 3) R(g, i, y + 7, 1, 2, '#d8b040');
    if (!lux) {                                                            // chậu quất
      box(g, x + 4, y + 1, 8, 3, 5, '#c0603a'); R(g, x + 5, y - 3, 6, 1, '#e8c040');
      leaves(g, x + 8, y - 11, 14, 12, '#3f8a3a', 11);
      for (let i = 0; i < 7; i++) R(g, x + 3 + Math.floor(hash(i + 3) * 10), y - 16 + Math.floor(hash(i + 7) * 10), 2, 2, '#f28b14');
      R(g, x + 5, y - 9, 3, 4, '#e5534b'); R(g, x + 6, y - 6, 1, 2, '#f2b705');                         // bao lì xì treo
      return;
    }
    const by = y - 1;                                                     // lọ lộc bình men lam
    R(g, x + 5, by - 20, 6, 20, '#1e3a6a'); R(g, x + 4, by - 15, 8, 12, '#1e3a6a');
    R(g, x + 5, by - 19, 6, 18, '#e8eef4'); R(g, x + 5, by - 14, 6, 10, '#e8eef4'); R(g, x + 6, by - 22, 4, 3, '#1e3a6a'); R(g, x + 6, by - 22, 4, 1, '#3a5a8a');
    for (let j = 0; j < 4; j++) { R(g, x + 6, by - 17 + j * 4, 2, 2, '#2e5aa8'); R(g, x + 9, by - 15 + j * 4, 1, 2, '#2e5aa8'); }
    R(g, x + 5, by - 19, 1, 16, '#ffffff');
  }

  // ---------- Điều khiển nhà thông minh (treo tường) ----------
  function smart(g, L, x, y, w, H, o) {
    const t = o.t || 0, pulse = 0.5 + 0.5 * Math.sin(t * 3);
    if (L === 1) {                                                         // loa trợ lý trên kệ treo
      R(g, x + 3, y + 22, 10, 2, '#a46b43'); R(g, x + 3, y + 22, 10, 1, '#c48a58');
      IA.cyl(g, x + 8, y + 22, 3, 7, '#3a3e48', '#5b5f6a');
      R(g, x + 6, y + 14, 5, 1, 'rgba(91, 214, 255, ' + (0.4 + 0.6 * pulse) + ')');
      return;
    }
    if (L === 2) {                                                         // công tắc cảm ứng
      frameShadow(g, x + 4, y + 16, 8, 8);
      R(g, x + 4, y + 16, 8, 8, '#2b2f3a'); R(g, x + 4, y + 16, 8, 1, '#5b5f6a');
      R(g, x + 6, y + 18, 1, 1, '#5bb8f0'); R(g, x + 9, y + 18, 1, 1, '#5bb8f0'); R(g, x + 6, y + 21, 1, 1, '#5bb8f0'); R(g, x + 9, y + 21, 1, 1, pulse > 0.5 ? '#5cff7a' : '#3a6a4a');
      return;
    }
    const pw = L === 4 ? w - 4 : 12, px = x + Math.floor((w - pw) / 2);
    frameShadow(g, px, y + 12, pw, 12);
    R(g, px, y + 12, pw, 12, '#14161c'); R(g, px + 1, y + 13, pw - 2, 10, '#1e2a40');
    if (L === 3) {                                                         // bảng giờ: đèn, rèm, quạt
      R(g, px + 2, y + 14, 3, 3, '#ffd25c'); R(g, px + 7, y + 14, 3, 3, '#7ad0ff'); R(g, px + 2, y + 19, 8, 1, '#5cff7a'); R(g, px + 2, y + 21, 5, 1, '#8a8f99');
      return;
    }
    for (let i = 0; i < 4; i++) {                                         // 4 ô camera
      const cx = px + 2 + (i % 2) * Math.floor((pw - 4) / 2), cy = y + 14 + Math.floor(i / 2) * 4, cw = Math.floor((pw - 6) / 2);
      R(g, cx, cy, cw, 3, ['#4a6a5a', '#5a5a6a', '#6a5a4a', '#3a4a6a'][i]); R(g, cx + Math.floor((t * 4 + i * 3) % cw), cy + 1, 1, 1, '#e8e0a0');
    }
    R(g, px + pw - 3, y + 13, 1, 1, Math.floor(t * 2) % 2 ? '#ff4a3a' : '#5a1a14');                     // đèn ghi hình
    disc(g, x + w - 4, y + 3, 2, '#e8e8ec'); R(g, x + w - 5, y + 3, 2, 1, '#2b2f3a');                    // mắt camera góc trần
  }

  // ---------- Phòng Cô Ba ----------
  // giường: cấp 0 nệm cuộn (tối trải ra ngủ), cấp 1–2 như giường gỗ / gỗ sồi phòng ngủ, cấp 3 giường gỗ cổ + màn the
  const BED = IA.ART['ng-giuong'];
  function rolled(g, x, y, w, lying) {
    if (lying) {                                                           // trải nệm ra sàn
      box(g, x + 1, y + 13, w - 2, 12, 2, '#e8dcc4', null, { soft: 6 });
      return;
    }
    const k = ramp('#6d8fc0');
    g.fillStyle = 'rgba(30, 18, 40, 0.2)'; g.fillRect(x + 3, y + 14, w - 6, 1);
    R(g, x + 3, y + 5, w - 6, 9, k.ln); R(g, x + 4, y + 6, w - 8, 7, '#6d8fc0'); R(g, x + 4, y + 6, w - 8, 2, k.hi);   // cuộn nệm
    for (let i = x + 8; i < x + w - 6; i += 6) R(g, i, y + 6, 1, 7, k.dk);
    disc(g, x + 4, y + 9, 3, '#e8dcc4'); disc(g, x + 4, y + 9, 1, '#c9bca4');                          // đầu cuộn
    R(g, x + w - 12, y + 1, 9, 4, '#fbf8f2'); R(g, x + w - 12, y + 1, 9, 1, '#ffffff');                // gối
  }
  function net(g, x, y, w, d) {                                           // màn the trắng
    R(g, x, y - 26, w, 2, '#8a5a3a'); for (const px of [x, x + w - 2]) R(g, px, y - 26, 2, d + 22, '#6a3a22');
    g.fillStyle = 'rgba(250, 250, 255, 0.3)'; g.fillRect(x + 2, y - 24, w - 4, 8);
    g.fillStyle = 'rgba(250, 250, 255, 0.22)'; g.fillRect(x + 2, y - 16, 6, d + 10); g.fillRect(x + w - 8, y - 16, 6, d + 10);
    g.fillStyle = 'rgba(255, 255, 255, 0.4)'; for (let j = y - 14; j < y + d - 8; j += 3) { g.fillRect(x + 4, j, 1, 2); g.fillRect(x + w - 5, j + 1, 1, 2); }
  }
  const pcbBed = {
    base(g, L, x, y, w, d, o) { if (L === 0) rolled(g, x, y, w, o.lying); else BED.base(g, L === 1 ? 2 : 3, x, y, w, d, o); },
    over(g, L, x, y, w, d, o) {
      if (L === 0) { if (o.lying) { R(g, x + 3, y + 7, w - 6, 5, '#e59ab8'); R(g, x + 3, y + 7, w - 6, 1, '#f4c0d4'); } return; }
      BED.over(g, L === 1 ? 2 : 3, x, y, w, d, o);
      if (L === 3) net(g, x, y, w, d);
    },
    seat(L, x, y, w, d) { return L === 0 ? { x: x + Math.floor(w / 2), y: y + 4, dir: 'down', lie: true } : BED.seat(L === 1 ? 2 : 3, x, y, w, d); },
  };
  // làm mát: quạt trần (cấp 0), máy lạnh (cấp 1–2 như máy lạnh phòng ngủ)
  function pcbAir(g, L, x, y, w, H, o) {
    if (L >= 1) { IA.fan(g, L + 1, x, y, w, 0, o); return; }
    const cx = x + Math.floor(w / 2), t = o.t || 0, a = t * 9;
    R(g, cx, y - 2, 1, 5, '#5b5f6a'); disc(g, cx, y + 4, 2, '#e8e8ec');
    for (let k = 0; k < 3; k++) {
      const ang = a + k * 2.094;
      for (let r = 2; r <= 10; r++) R(g, Math.round(cx + Math.cos(ang) * r), Math.round(y + 4 + Math.sin(ang) * r * 0.3), 2, 1, '#a46b43');
    }
  }
  function keepsake(g, L, x, y, w, d, o) {
    if (L === 1) {                                                         // ảnh Cô Ba hồi trẻ (treo tường)
      const fx = x + 3, fy = y + 10;
      frameShadow(g, fx, fy, 10, 13);
      R(g, fx, fy, 10, 13, '#6a4a32'); R(g, fx + 1, fy + 1, 8, 11, '#d8d0c0');
      R(g, fx + 3, fy + 2, 4, 4, '#3a3a3a'); R(g, fx + 4, fy + 4, 2, 2, '#b8a890'); R(g, fx + 2, fy + 7, 6, 5, '#8a8a8a'); R(g, fx + 4, fy + 7, 2, 1, '#d8d0c0');   // tóc dài, áo dài
      return;
    }
    if (L === 2) {                                                         // chậu lan hồ điệp
      box(g, x + 4, y + 12, 8, 4, 6, '#f4f1ea');
      R(g, x + 7, y - 8, 1, 14, '#4f7a3a'); R(g, x + 8, y - 10, 1, 4, '#4f7a3a');
      for (let i = 0; i < 4; i++) { const fx = x + 7 + (i % 2 ? 2 : -2), fy = y - 10 + i * 3; R(g, fx - 1, fy, 3, 2, '#c87ab8'); R(g, fx, fy, 1, 1, '#f4d0ec'); }
      R(g, x + 4, y + 4, 4, 2, '#3f8a3a'); R(g, x + 9, y + 4, 3, 2, '#3f8a3a');
      return;
    }
    // bình gốm trên kỷ gỗ + tranh thêu treo phía trên
    const ty = y - 34;
    frameShadow(g, x + 1, ty, 14, 12);
    R(g, x + 1, ty, 14, 12, '#3a120c'); R(g, x + 2, ty + 1, 12, 10, '#f4ead4'); R(g, x + 3, ty + 6, 6, 3, '#d04a6a'); R(g, x + 9, ty + 3, 3, 3, '#e8c040'); R(g, x + 4, ty + 3, 1, 3, '#4f9e3a');
    box(g, x + 3, y + 13, 10, 3, 6, '#4a2014', null, { grain: 77 });
    const by = y + 4;
    R(g, x + 5, by - 12, 6, 12, '#6a3a22'); R(g, x + 4, by - 9, 8, 7, '#8a5a3a'); R(g, x + 6, by - 14, 4, 2, '#6a3a22');
    R(g, x + 5, by - 8, 6, 2, '#d8b040'); R(g, x + 5, by - 11, 1, 9, '#b07a4a');
  }
  function closet(g, L, x, y, w) {
    if (L === 1) {                                                         // tủ vải khung sắt
      const c = '#d8c8a0', k = ramp(c);
      box(g, x + 2, y + 12, w - 4, 4, 24, c, null, { soft: 5 });
      R(g, x + Math.floor(w / 2), y - 10, 1, 20, k.dk); R(g, x + Math.floor(w / 2) - 1, y - 2, 3, 2, '#8a8f99');   // dây kéo
      for (let i = x + 4; i < x + w - 4; i += 6) R(g, i, y - 11, 3, 1, k.hi);
      return;
    }
    const old = L === 3, c = old ? '#5a2418' : '#a46b43', k = ramp(c);
    box(g, x + 1, y + 12, w - 2, 4, old ? 30 : 28, c, null, { grain: 90 + L });
    const top = y + 12 - (old ? 30 : 28), mid = x + Math.floor(w / 2);
    R(g, mid, top + 5, 1, old ? 26 : 24, k.ln);
    knob(g, mid - 3, top + 16, '#e8c060'); knob(g, mid + 2, top + 16, '#e8c060');
    if (old) for (const px of [x + 4, mid + 3]) { R(g, px, top + 8, 9, 1, '#d8b040'); R(g, px + 3, top + 10, 3, 3, '#d8b040'); R(g, px + 4, top + 11, 1, 1, '#fff0a0'); R(g, px, top + 22, 9, 1, '#d8b040'); }
    else { R(g, x + 4, top + 7, Math.floor(w / 2) - 6, 18, k.dk); R(g, mid + 3, top + 7, Math.floor(w / 2) - 6, 18, k.dk); }
  }

  // ---------- Ban công: phơi đồ, chỗ ngồi, cây ----------
  const CL = ['#e5534b', '#3a76b8', '#f4f1ea', '#e8c040', '#4f9e6a', '#d97ab0', '#2b2f3a'];
  function laundry(g, x, y, w, seed, wet) {                               // y = dây / thanh phơi
    for (let i = 0, cx = x + 2; cx < x + w - 4; i++) {
      const c = CL[Math.floor(hash(seed + i) * CL.length)], k = ramp(c), sh = 5 + Math.floor(hash(seed + i * 3) * 5), cw = 4 + (i % 2) * 2;
      R(g, cx + 1, y, 1, 1, '#8a8f99');
      R(g, cx, y + 1, cw, sh, c); R(g, cx, y + 1, cw, 1, k.hi); R(g, cx + cw - 1, y + 2, 1, sh - 1, k.dk);
      if (wet) R(g, cx + 1, y + sh + 1 + (Math.floor(performance.now() / 300 + i) % 3), 1, 1, '#a9d6f0');
      cx += cw + 2;
    }
  }
  function dryer(g, L, x, y, w, d, o) {
    const wet = raining();
    if (L === 0) {                                                         // dây phơi giăng ngang (treo tường)
      const ly = y + 14;
      R(g, x + 1, ly - 2, 1, 4, '#5b5f6a'); R(g, x + w - 2, ly - 2, 1, 4, '#5b5f6a');
      for (let i = 1; i < w - 2; i++) R(g, x + i, ly + Math.round(Math.sin(i / (w - 2) * Math.PI) * 2), 1, 1, '#c9ced6');
      laundry(g, x + 2, ly + 1, w - 4, 7, wet);
      return;
    }
    if (L === 1) {                                                         // giàn phơi inox đứng (chữ A)
      for (const px of [x + 2, x + w - 4]) { R(g, px, y - 10, 2, 24, '#c9ced6'); R(g, px, y - 10, 1, 24, '#f4f4f6'); }
      for (const j of [y - 10, y - 4]) R(g, x + 2, j, w - 4, 1, '#c9ced6');
      laundry(g, x + 3, y - 9, w - 6, 13, wet); laundry(g, x + 5, y - 3, w - 10, 29, wet);
      g.fillStyle = 'rgba(30, 18, 40, 0.18)'; g.fillRect(x + 2, y + 14, w - 4, 1);
      return;
    }
    // giàn phơi điện gắn trần: mưa thì tự kéo lên sát trần
    const up = wet, ly = y + (up ? 4 : 12);
    R(g, x + 2, y + 1, w - 4, 3, '#e8e8ec'); R(g, x + 2, y + 3, w - 4, 1, '#c9ced6'); R(g, x + Math.floor(w / 2) - 3, y + 2, 6, 1, '#fff4c0');   // hộp motor + đèn
    for (const px of [x + 5, x + w - 6]) R(g, px, y + 4, 1, ly - y - 4, '#8a8f99');
    R(g, x + 3, ly, w - 6, 1, '#c9ced6'); R(g, x + 3, ly + 3, w - 6, 1, '#c9ced6');
    laundry(g, x + 4, ly + 1, w - 8, 41, false);
  }
  function seats(g, L, x, y, w, d, o) {
    if (L === 1) {                                                         // bàn ghế nhựa cà phê
      const cx = x + Math.floor(w / 2);
      box(g, cx - 4, y + 10, 8, 4, 7, '#3a76b8'); R(g, cx - 1, y + 5, 2, 2, '#f4f1ea'); R(g, cx, y + 5, 1, 1, '#6a3a1a');   // ly cà phê
      for (const sx of [x + 2, x + w - 9]) box(g, sx, y + 12, 7, 4, 5, '#d0473a');
      return;
    }
    if (L === 2) {                                                         // bộ mây: 2 ghế bành + bàn kính
      const mc = '#c89a5a', km = ramp(mc);
      const chair = (cx) => { box(g, cx, y + 18, 13, 8, 7, mc); R(g, cx - 1, y + 4, 15, 6, km.dk); for (let i = cx; i < cx + 13; i += 2) R(g, i, y + 4, 1, 6, km.c); cushion(g, cx + 2, y + 11, 9, 5, '#e8e0d0', 0); };
      chair(x + 1); chair(x + w - 14);
      box(g, x + Math.floor(w / 2) - 7, y + 20, 14, 7, 6, '#8a5a3a'); glass(g, x + Math.floor(w / 2) - 6, y + 14, 12, 6, 0.4);
      R(g, x + Math.floor(w / 2) - 2, y + 15, 3, 3, '#f4f1ea');
      return;
    }
    // sofa ngoài trời + dù lớn
    box(g, x + 2, y + 22, w - 4, 8, 8, '#8a8f99'); R(g, x + 2, y + 8, w - 4, 6, '#5b5f6a');
    cushion(g, x + 4, y + 15, Math.floor((w - 10) / 2), 6, '#f4f1ea', 0); cushion(g, x + 6 + Math.floor((w - 10) / 2), y + 15, Math.floor((w - 10) / 2), 6, '#f4f1ea', 0);
    R(g, x + 8, y + 14, 4, 3, '#e8c040'); R(g, x + w - 13, y + 14, 4, 3, '#3a9ab8');
    const cx = x + w - 10, top = y - 22;
    R(g, cx, top + 6, 1, y + 26 - top - 6, '#5b5f6a');
    for (let j = 0; j < 8; j++) { const hw = 4 + j * 2; R(g, cx - hw, top + j, hw * 2 + 1, 1, j % 2 ? '#e8e0d0' : '#f4f1ea'); }
    R(g, cx - 18, top + 8, 37, 1, '#c8bca8'); for (let i = cx - 18; i <= cx + 18; i += 6) R(g, i, top + 8, 1, 2, '#c8bca8');
    g.fillStyle = 'rgba(30, 18, 40, 0.14)'; g.fillRect(cx - 16, y + 4, 32, 10);
  }
  function balconyPlant(g, L, x, y, w, d, o) {
    if (L === 1) {                                                         // chậu hoa giấy rủ
      box(g, x + 3, y + 12, 10, 4, 6, '#c0603a');
      leaves(g, x + 8, y - 2, 14, 12, '#3f8a3a', 21);
      for (let i = 0; i < 12; i++) R(g, x + 1 + Math.floor(hash(i + 4) * 14), y - 7 + Math.floor(hash(i + 9) * 16), 2, 2, i % 3 ? '#e04a9a' : '#f07ac0');
      return;
    }
    if (L === 2) {                                                         // bồn cây + giàn leo
      box(g, x + 1, y + 13, 14, 4, 6, '#8a8f99');
      for (const px of [x + 2, x + 13]) R(g, px, y - 24, 1, 32, '#8a5a3a');
      for (let j = y - 22; j < y + 6; j += 6) R(g, x + 2, j, 12, 1, '#8a5a3a');
      for (let i = 0; i < 16; i++) { const lx = x + 2 + Math.floor(hash(i + 51) * 12), ly = y - 24 + Math.floor(hash(i + 52) * 30); R(g, lx, ly, 2, 2, i % 2 ? '#4f9e3a' : '#6cc04a'); }
      leaves(g, x + 8, y + 5, 14, 6, '#3f8a3a', 33);
      return;
    }
    // vườn đứng: tấm cây xanh + ống tưới nhỏ giọt
    R(g, x + 1, y - 26, 14, d + 22, '#3a3e48'); R(g, x + 2, y - 25, 12, d + 20, '#2a4a2a');
    for (let j = y - 24; j < y + d - 6; j += 3) for (let i = x + 2; i < x + 14; i += 2) if (hash(i * 3 + j) > 0.25) R(g, i, j, 2, 2, ['#4f9e3a', '#6cc04a', '#3f7a3a', '#8ad05a'][Math.floor(hash(i + j * 5) * 4)]);
    R(g, x + 1, y - 27, 14, 1, '#5bb8f0');
    const t = o.t || 0; R(g, x + 3 + Math.floor(t * 6) % 10, y - 26, 1, 1, '#bfe6f4');
    g.fillStyle = 'rgba(30, 18, 40, 0.18)'; g.fillRect(x + 1, y + d - 4, 15, 1);
  }

  Object.assign(IA.ART, {
    'lv-ket':     { draw: (g, L, x, y) => safe(g, L, x, y), h: [6, 12, 16, 16] },
    'lv-sach':    { draw: (g, L, x, y, w) => study(g, L, x, y, w), h: [0, 26, 30, 34] },
    'tho-hoanh':  { draw: (g, L, x, y, w) => plaque(g, L, x, y, w), wall: true, wallBox: [null, [6, 25], [3, 32], [3, 32]] },
    'tho-don':    { draw: (g, L, x, y) => stand(g, L, x, y), h: [0, 14, 24, 26] },
    'tm-nha':     { draw: smart, wall: true, wallBox: [null, [12, 12], [15, 10], [11, 14], [1, 24]] },
    'pcb-giuong': { draw: (g, L, x, y, w, d, o) => { pcbBed.base(g, L, x, y, w, d, o); pcbBed.over(g, L, x, y, w, d, o); }, base: pcbBed.base, over: pcbBed.over, seat: pcbBed.seat, h: [8, 16, 16, 26] },
    'pcb-mat':    { draw: pcbAir, wall: true, wallBox: [[-3, 10], [2, 16], [2, 16]] },
    'pcb-trang':  { draw: keepsake, h: [0, 0, 22, 36], wallBox: [null, [9, 15]] },
    'pcb-tu':     { draw: (g, L, x, y, w) => closet(g, L, x, y, w), h: [0, 26, 30, 32] },
    'st-phoi':    { draw: dryer, h: [0, 26, 0], wallBox: [[10, 20], null, [0, 26]] },
    'st-ngoi':    { draw: seats, h: [0, 10, 14, 30] },
    'st-cay':     { draw: balconyPlant, h: [0, 20, 32, 30] },
  });
  Object.assign(IA, { balconyBack, balconyFloor, rail, below, stairs, stairsWall });
})();
