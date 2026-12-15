// Hình sân trước nhà mình (KICH-BAN-NHA.md mục Sân vườn, Bước 4), nhìn từ trên xuống xéo 3/4.
// Cùng cách vẽ với js/gfx/inside-art.js (khối hộp mặt trên + mặt trước, 5 tông viền theo màu), thêm vào DTC.InsideArt.ART.
//   Nền sân (v-loi) + tường rào phía sau: yardGround / yardBack (js/gfx/inside-scene.js gọi cho phòng 'san'), cỏ dại: weeds.
//   Món: vườn rau, cây lớn (trái theo mùa), bồn hoa, mai vàng (lá / nụ / hoa theo tháng và ngày lặt lá), hồ cá (cá bơi),
//        chỗ ngồi (chủ trọ ngồi được: seat), chuồng gà (gà mổ thóc), đèn sân (treo rào hoặc đèn trụ).
//   Hình đổi theo mùa đọc thẳng DTC.Clock.month và DTC.state.home.yard (lat: ngày lặt lá mai, gone: tháng con nít hái hết xoài).
(function () {
  const IA = DTC.InsideArt, { R, hash, mix, box, disc, ramp, glass, leaves } = IA;
  const clock = () => DTC.Clock && (DTC.state || DTC.Clock.fake);           // trang tools/do-trong-nha.html giả Clock để xem theo tháng
  const month = () => (clock() ? DTC.Clock.month : 3);
  const hour = () => (clock() ? DTC.Clock.hour : 10);
  const yard = () => (DTC.state && DTC.state.home && DTC.state.home.yard) || {};
  const night = () => { const h = hour(); return h >= 18.3 || h < 5.6; };
  const SHADE = 'rgba(30, 18, 40, 0.2)';
  // Bóng tròn dẹt dưới tán cây / dưới món
  function blob(g, cx, cy, rx, ry, c) {
    g.fillStyle = c || SHADE;
    for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j * j) / ((ry + 0.5) * (ry + 0.5)))); g.fillRect(cx - w, cy + j, w * 2 + 1, 1); }
  }
  // Hình từ lưới ký tự (mỗi ký tự 1 điểm, '.' trống); flip: lật ngang
  function pix(g, x, y, rows, pal, flip) {
    const n = rows[0].length;
    rows.forEach((row, j) => { for (let i = 0; i < n; i++) { const ch = row[flip ? n - 1 - i : i]; if (ch !== '.') R(g, x + i, y + j, 1, 1, pal[ch]); } });
  }
  // Tán lá lớn: nhiều chấm tròn trong hình bầu dục, viền trước rồi tô, lóe trên trái
  function crown(g, cx, cy, rx, ry, c, seed, n) {
    const k = ramp(c), pts = [];
    for (let i = 0; i < n; i++) {
      const a = hash(seed + i) * Math.PI * 2, rr = Math.sqrt(hash(seed + i + 31));
      pts.push([Math.round(cx + Math.cos(a) * rx * rr), Math.round(cy + Math.sin(a) * ry * rr), 3 + Math.floor(hash(seed + i + 63) * 3)]);
    }
    pts.sort((a, b) => a[1] - b[1]);
    for (const [x, y, r] of pts) disc(g, x, y + 1, r + 1, k.ln);
    for (const [x, y, r] of pts) { disc(g, x, y, r, k.dk); disc(g, x - 1, y - 1, r - 1, k.c); R(g, x - 2, y - r + 1, 2, 1, k.hi); }
    return pts;
  }
  // Lá dài (chuối): chuỗi ô theo một hướng
  function blade(g, x, y, dx, dy, len, c) {
    const k = ramp(c);
    for (let i = 0; i < len; i++) R(g, Math.round(x + dx * i) - 1, Math.round(y + dy * i) - 1, i < len - 2 ? 4 : 3, 3, k.ln);
    for (let i = 0; i < len; i++) { const px = Math.round(x + dx * i), py = Math.round(y + dy * i); R(g, px, py, i < len - 2 ? 2 : 1, 1, i % 3 === 1 ? k.lt : k.c); }
    for (let i = 1; i < len - 1; i += 2) R(g, Math.round(x + dx * i), Math.round(y + dy * i) + 1, 1, 1, k.dk);
  }
  const soil = (g, x, y, w, h) => { R(g, x, y, w, h, '#5a4030'); for (let i = 0; i < w * h / 10; i++) R(g, x + Math.floor(hash(x + i * 7) * w), y + Math.floor(hash(y + i * 3) * h), 1, 1, i % 2 ? '#6e5038' : '#4a3426'); };
  function sprout(g, x, y, kind, seed) {                                // một cây rau: x, y = gốc
    if (kind === 0) { R(g, x - 1, y - 2, 3, 2, '#3f8a3a'); R(g, x - 1, y - 3, 1, 1, '#6ab04a'); R(g, x + 1, y - 3, 1, 1, '#6ab04a'); R(g, x, y - 2, 1, 1, '#a8d878'); return; }   // cải
    if (kind === 1) { for (let i = -1; i <= 1; i++) { R(g, x + i, y - 3 - (i === 0 ? 1 : 0), 1, 3 + (i === 0 ? 1 : 0), '#4f9e3a'); } R(g, x, y - 4, 1, 1, '#a8d878'); return; }   // rau muống
    R(g, x - 1, y - 3, 3, 3, '#7ac05a'); R(g, x - 1, y - 3, 2, 1, '#c8e8a0'); R(g, x + 1, y - 1, 1, 1, '#4f9e3a');   // xà lách
  }

  // ---------- Nền sân, rào, cỏ dại ----------
  // L: cấp v-loi · tier: cấp nhà · path: hàng lối đi (từ cổng vô cửa chính), T: cỡ ô
  function yardGround(g, L, tier, x0, y0, W, H, path, T) {
    const py = y0 + path * T;
    if (L <= 0) {
      R(g, x0, y0, W, H, tier >= 1 ? '#a48c6a' : '#9a8466');
      for (let i = 0; i < W * H / 30; i++) R(g, x0 + Math.floor(hash(i + 3) * W), y0 + Math.floor(hash(i + 17) * H), 2, 1, i % 3 ? '#8a7456' : '#b8a07c');
      if (tier >= 1) {                                                     // lối đi lát gạch tàu (sửa nhà)
        for (let x = 0; x < W; x += 8) for (let j = 0; j < 2; j++) { const yy = py + 1 + j * 7; R(g, x0 + x + (j ? 4 : 0), yy, 7, 6, '#b8644a'); R(g, x0 + x + (j ? 4 : 0), yy, 7, 1, '#d08a6a'); }
        R(g, x0, py + 14, W, 1, '#7a4a32');
      } else for (let i = 0; i < W / 3; i++) R(g, x0 + Math.floor(hash(i + 90) * W), py + 3 + Math.floor(hash(i + 91) * 10), 2, 1, '#b4a07e');   // lối mòn
      return;
    }
    if (L === 1) {                                                          // gạch tàu cả sân
      R(g, x0, y0, W, H, '#8a4a32');
      for (let y = 0; y < H; y += 8) for (let x = 0; x < W; x += 8) { const c = hash(x * 3 + y * 7) > 0.8 ? '#a85a40' : '#b8644a'; R(g, x0 + x, y0 + y, 7, 7, c); R(g, x0 + x, y0 + y, 7, 1, '#d08a6a'); }
      return;
    }
    const grass = L === 3 ? '#5aa04a' : '#6aa84a';                         // cỏ nhung / cỏ Nhật
    R(g, x0, y0, W, H, grass);
    for (let i = 0; i < W * H / 12; i++) { const x = x0 + Math.floor(hash(i + 5) * W), y = y0 + Math.floor(hash(i + 55) * H); R(g, x, y, 1, 2, i % 3 ? mix(grass, [52, 36, 74], 0.18) : mix(grass, [255, 246, 220], 0.25)); }
    if (L === 2) {                                                          // đá bước
      for (let x = 4; x < W - 6; x += 14) { const yy = py + 4 + (x % 28 ? 1 : 0); disc(g, x0 + x + 4, yy + 4, 4, '#7a7a74'); disc(g, x0 + x + 4, yy + 3, 4, '#b8b8b0'); R(g, x0 + x + 2, yy, 3, 1, '#e0e0d8'); }
    } else {                                                                // sỏi trắng + đá tảng
      R(g, x0, py + 1, W, 14, '#e8e6de');
      for (let i = 0; i < W * 2; i++) R(g, x0 + Math.floor(hash(i + 300) * W), py + 1 + Math.floor(hash(i + 301) * 14), 1, 1, i % 2 ? '#c8c6be' : '#ffffff');
      for (const [bx, by, r] of [[0.12, 0.15, 5], [0.86, 0.9, 4]]) { const cx = x0 + Math.round(bx * W), cy = y0 + Math.round(by * H); blob(g, cx + 1, cy + 3, r + 1, 2); disc(g, cx, cy, r, '#6a6a66'); disc(g, cx - 1, cy - 1, r - 1, '#9a9a94'); R(g, cx - 2, cy - r + 1, 3, 1, '#c8c8c0'); }
    }
  }
  function weeds(g, x, y, seed) {                                            // một bụi cỏ dại trong ô (x, y góc trên trái)
    const n = 2 + Math.floor(hash(seed) * 3);
    for (let i = 0; i < n; i++) {
      const bx = x + 2 + Math.floor(hash(seed + i * 3) * 12), by = y + 4 + Math.floor(hash(seed + i * 5) * 10), h = 3 + Math.floor(hash(seed + i * 7) * 4);
      const c = i % 2 ? '#6f9a4a' : '#86ad5a';
      R(g, bx, by - h, 1, h, c); R(g, bx - 1, by - h + 2, 1, h - 2, mix(c, [52, 36, 74], 0.25)); R(g, bx + 1, by - h + 1, 1, h - 1, c);
      if (hash(seed + i) > 0.75) R(g, bx, by - h - 1, 1, 1, '#e8e0a0');      // bông cỏ
    }
  }
  // Mặt rào phía sau sân: trời, nhà hàng xóm thấp thoáng, tường rào (tier 0: gạch cũ rêu; sửa nhà: sơn mới)
  function yardBack(g, tier, x, y, w, h) {
    const nt = DTC.Clock ? DTC.Clock.night : 0;
    R(g, x, y, w, h, nt > 0.5 ? '#26345a' : nt > 0.15 ? '#c98a6a' : '#9fd3f0');
    if (nt > 0.5) for (let i = 0; i < 5; i++) R(g, x + Math.floor(hash(i + 7) * w), y + 2 + Math.floor(hash(i + 8) * 8), 1, 1, '#e8e0a0');
    else for (let i = 0; i < 2; i++) { const cx = x + 10 + Math.floor(hash(i + 3) * (w - 30)); R(g, cx, y + 4 + i * 3, 12, 3, '#f4f6fa'); R(g, cx + 3, y + 2 + i * 3, 6, 2, '#f4f6fa'); }
    // nhà hàng xóm: mái ngói + tường
    const hx = x + Math.floor(w * 0.45), hw = Math.floor(w * 0.5);
    R(g, hx, y + 9, hw, 12, nt > 0.5 ? '#4a4a5a' : '#d8c8a8');
    for (let i = 0; i < hw; i += 3) R(g, hx + i, y + 6, 2, 4, nt > 0.5 ? '#5a3a3a' : '#b0583a');
    R(g, hx - 1, y + 9, hw + 2, 1, nt > 0.5 ? '#3a2a2a' : '#8a3a2a');
    R(g, hx + 6, y + 12, 6, 5, nt > 0.5 ? '#e8c870' : '#6a8aa8');
    crown(g, x + 10, y + 12, 9, 6, nt > 0.5 ? '#2a4a3a' : '#4f8a3a', 3, 9);   // cây nhà bên
    // tường rào
    const fy = y + 18, fh = h - 18;
    if (tier >= 1) {
      R(g, x, fy, w, fh, '#ece4d0'); R(g, x, fy, w, 2, '#c8bca0'); R(g, x, fy + 2, w, 1, '#fff8e8');
      for (let i = 0; i < w; i += 24) R(g, x + i, fy, 4, fh, '#ddd2b8');
    } else {
      R(g, x, fy, w, fh, '#b8ab90'); R(g, x, fy, w, 2, '#8a7a60');
      for (let j = fy + 3; j < fy + fh; j += 4) for (let i = (j % 8 ? 0 : 4); i < w; i += 8) if (hash(i + j) > 0.55) R(g, x + i, j, 7, 3, '#a8644a');   // gạch lòi ra
      for (let i = 0; i < 5; i++) R(g, x + Math.floor(hash(i + 50) * (w - 10)), fy + fh - 6 + Math.floor(hash(i + 51) * 4), 6 + Math.floor(hash(i) * 8), 3, 'rgba(70, 110, 50, 0.45)');   // rêu
    }
  }

  // ---------- Vườn rau ----------
  function veg(g, L, x, y, w, d, o) {
    if (L === 1) {                                                         // hai thùng xốp
      [x + 1, x + 17].forEach((bx, k) => {
        box(g, bx, y + 8, 14, 6, 6, '#f2f2ec');
        soil(g, bx + 1, y + 3, 12, 4);
        for (let i = 0; i < 4; i++) sprout(g, bx + 2 + i * 3, y + 6 - (i % 2), k, i);
      });
      return;
    }
    const top = y + 4, bh = d - 10;
    box(g, x + 2, top + 4, w - 4, bh, 4, '#8a5a3a', null, { grain: 71 });
    soil(g, x + 4, top + 2, w - 8, bh - 4);
    const rows = Math.floor((bh - 4) / 6);
    for (let r = 0; r < rows; r++) {
      const ry = top + 1 + 6 + r * 6;
      for (let i = 0; i < (w - 10) / 4; i++) sprout(g, x + 6 + i * 4, ry, (r + (L === 3 ? 2 : 0)) % 3, i + r * 7);
      if (L === 2) { R(g, x + 4, ry + 1, w - 8, 1, '#2b2226'); const t = o.t || 0, k = Math.floor(t * 3 + r) % 6; R(g, x + 8 + k * 6, ry + 2, 1, 1, '#7ac8f0'); }   // ống nhỏ giọt
    }
    if (L === 3) {                                                          // nhà kính: khung trắng, mái kính
      const H = 18;
      for (const px of [x + 2, x + w - 4]) { R(g, px, top - H + 2, 2, H + bh - 2, '#f4f4f6'); R(g, px + 1, top - H + 2, 1, H + bh - 2, '#c9ced6'); }
      glass(g, x + 4, top - H + 2, w - 8, H + bh - 4, 0.28);
      R(g, x + 2, top - H, w - 4, 2, '#f4f4f6'); R(g, x + 2, top - H + 2, w - 4, 1, '#c9ced6');
      for (let i = x + 12; i < x + w - 6; i += 10) R(g, i, top - H + 2, 1, H + bh - 4, 'rgba(255, 255, 255, 0.6)');
    }
  }

  // ---------- Cây lớn ----------
  const FRUIT = { xoai: [4, 5], mit: [6], vusua: [1] };
  function fruitOn(id) {
    const m = month(), y = yard();
    if (!FRUIT[id].includes(m)) return false;
    if (id === 'xoai' && y.gone != null && DTC.state && DTC.state.time.m - y.gone <= 1) return false;   // con nít hái hết rồi
    return true;
  }
  function trunk(g, x, base, h, w) { box(g, x, base - 2, w, 2, h, '#7a5236', '#5a3a26'); R(g, x, base - h - 2, 1, h, '#9a7050'); }
  function mango(g, cx, cy, rx, ry, seed) {
    const pts = crown(g, cx, cy, rx, ry, '#3f8a3a', seed, Math.round(rx * ry / 9) + 6);
    if (!fruitOn('xoai')) return;
    pts.forEach(([px, py], i) => { if (i % 3) return; R(g, px - 1, py + 2, 2, 3, '#e8c040'); R(g, px - 1, py + 2, 1, 1, '#fff0a0'); R(g, px, py + 4, 1, 1, '#a89a2a'); });
  }
  function tree(g, L, x, y, w, d) {
    if (L === 1) {                                                         // cây chuối
      blob(g, x + 10, y + 14, 7, 2);
      R(g, x + 7, y + 2, 3, 12, '#7a9a3a'); R(g, x + 7, y + 2, 1, 12, '#a8c060'); R(g, x + 9, y + 2, 1, 12, '#5a7a2a');
      for (const [dx, dy] of [[-0.95, -0.35], [0.95, -0.45], [-0.8, 0.45], [0.85, 0.4], [0.15, -1]]) blade(g, x + 8, y + 1, dx, dy, 9, '#5aa84a');
      R(g, x + 9, y + 4, 3, 4, '#a8b83a'); R(g, x + 9, y + 4, 1, 1, '#e8e070'); R(g, x + 10, y + 8, 1, 2, '#6a3a5a');   // buồng chuối, bắp chuối
      return;
    }
    if (L === 2) {                                                         // cây xoài
      blob(g, x + 17, y + 27, 13, 3);
      trunk(g, x + 14, y + 29, 14, 4); R(g, x + 11, y + 14, 3, 2, '#7a5236'); R(g, x + 18, y + 13, 3, 2, '#7a5236');
      mango(g, x + 16, y + 4, 14, 9, 11);
      return;
    }
    if (L === 3) {                                                         // xoài, mít, vú sữa
      blob(g, x + 24, y + 27, 22, 3);
      trunk(g, x + 8, y + 29, 10, 3); mango(g, x + 9, y + 9, 9, 7, 21);
      trunk(g, x + 23, y + 29, 14, 4);
      crown(g, x + 25, y + 4, 10, 8, '#2f7a3a', 41, 12);
      if (fruitOn('mit')) for (const [fx, fy] of [[x + 22, y + 18], [x + 27, y + 20], [x + 24, y + 11]]) { R(g, fx - 1, fy - 1, 4, 6, '#4a6a2a'); R(g, fx, fy, 2, 4, '#8aa84a'); R(g, fx, fy, 1, 1, '#c8d880'); R(g, fx + 1, fy + 2, 1, 1, '#6a8a3a'); }
      trunk(g, x + 38, y + 29, 11, 3);
      const pts = crown(g, x + 40, y + 9, 8, 7, '#5a8a3a', 61, 9);
      for (let i = 0; i < pts.length; i += 2) R(g, pts[i][0] + 1, pts[i][1] + 1, 2, 1, '#b08848');                                  // mặt dưới lá vú sữa màu đồng
      if (fruitOn('vusua')) pts.forEach(([px, py], i) => { if (i % 2) return; disc(g, px, py + 2, 1, '#7a3a7a'); R(g, px - 1, py + 1, 1, 1, '#c890c8'); });
      return;
    }
    // cây sanh bonsai trong chậu lớn
    blob(g, x + 16, y + 28, 14, 2);
    box(g, x + 3, y + 26, 26, 5, 5, '#2e5a8a'); R(g, x + 4, y + 21, 24, 1, '#7aa0c8'); R(g, x + 5, y + 18, 22, 3, '#4a3426');
    const tk = '#6a5a4a';
    R(g, x + 13, y + 6, 4, 14, tk); R(g, x + 11, y + 14, 3, 6, tk); R(g, x + 16, y + 9, 6, 3, tk); R(g, x + 8, y + 7, 6, 2, tk); R(g, x + 20, y + 4, 3, 6, tk);
    R(g, x + 13, y + 6, 1, 14, '#8a7a6a'); R(g, x + 11, y + 19, 8, 1, '#4a3a2a');
    for (const [cx, cy, rx] of [[x + 7, y + 4, 6], [x + 22, y + 1, 7], [x + 15, y - 3, 6], [x + 25, y + 9, 4]]) { leaves(g, cx, cy, rx * 2, 4, '#3f7a3a', cx); }
    R(g, x + 6, y + 19, 2, 1, '#c9ced6'); R(g, x + 23, y + 20, 1, 1, '#e8e8ec');
  }

  // ---------- Bồn hoa ----------
  const TEN = ['#e8508a', '#f08a3a', '#f2c230', '#d040a0', '#ffffff', '#e5534b'];
  function flowers(g, L, x, y, w, d, o) {
    const open = hour() >= 7 && hour() < 13.5;
    if (L === 1) {                                                         // hoa mười giờ trong bồn gạch
      box(g, x + 1, y + 5, 30, 9, 2, '#b8644a');
      soil(g, x + 2, y + 4, 28, 6);
      for (let i = 0; i < 13; i++) {
        const fx = x + 3 + Math.floor(hash(i + 4) * 26), fy = y + 4 + Math.floor(hash(i + 9) * 6), c = TEN[i % TEN.length];
        R(g, fx, fy, 2, 1, '#5a9a3a'); R(g, fx - 1, fy + 1, 1, 1, '#6ab04a');
        if (open) { R(g, fx, fy - 1, 2, 2, c); R(g, fx, fy - 1, 1, 1, mix(c, [255, 246, 220], 0.5)); } else R(g, fx, fy - 1, 1, 1, mix(c, [52, 36, 74], 0.3));
      }
      return;
    }
    if (L === 2) {                                                         // giàn hoa giấy
      for (const px of [x + 3, x + 27]) { R(g, px, y - 12, 2, 26, '#6a4a32'); R(g, px, y - 12, 1, 26, '#8a6a4a'); }
      R(g, x + 2, y - 14, 28, 2, '#6a4a32');
      for (const [cx, cy, s] of [[x + 6, y - 4, 1], [x + 16, y - 14, 2], [x + 26, y - 6, 3], [x + 5, y + 8, 4], [x + 27, y + 6, 5]]) {
        crown(g, cx, cy, 6, 4, '#3f8a3a', s * 9, 6);
        for (let i = 0; i < 6; i++) { const bx = cx - 5 + Math.floor(hash(s * 13 + i) * 10), by = cy - 3 + Math.floor(hash(s * 17 + i) * 6); R(g, bx, by, 2, 2, '#d0408a'); R(g, bx, by, 1, 1, '#f0a0d0'); }
      }
      return;
    }
    if (L === 3) {                                                         // hồng leo trên rào + luống cúc
      for (let px = x + 2; px < x + w - 1; px += 14) { R(g, px, y - 10, 2, 16, '#e8e0d0'); R(g, px + 1, y - 10, 1, 16, '#c8bca0'); }
      R(g, x + 2, y - 10, w - 4, 1, '#e8e0d0'); R(g, x + 2, y - 3, w - 4, 1, '#e8e0d0');
      for (let i = 0; i < 4; i++) crown(g, x + 7 + i * 11, y - 5, 6, 4, '#3a7a3a', 70 + i, 5);
      for (let i = 0; i < 9; i++) { const rx = x + 4 + Math.floor(hash(i + 81) * (w - 8)), ry = y - 9 + Math.floor(hash(i + 82) * 8); R(g, rx, ry, 2, 2, '#d0473a'); R(g, rx, ry, 1, 1, '#f08a80'); }
      soil(g, x + 2, y + 6, w - 4, 7);
      for (let i = 0; i < 10; i++) { const cx = x + 5 + i * 4, cy = y + 9 + (i % 2) * 2; R(g, cx - 1, cy, 3, 2, '#4f8a3a'); R(g, cx, cy - 1, 2, 2, i % 3 ? '#f2c230' : '#ffffff'); R(g, cx, cy - 1, 1, 1, '#e8833a'); }
      return;
    }
    // vườn hoa kiểu Anh: viền cây bụi, oải hương, hồng, chậu tắm chim
    R(g, x + 2, y + 2, w - 4, d - 6, '#5a4030');
    for (let i = x + 2; i < x + w - 3; i += 4) { box(g, i, y + 2, 4, 3, 3, '#2f6a32'); box(g, i, y + d - 7, 4, 3, 3, '#2f6a32'); }
    for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const lx = x + 6 + i * 4, ly = y + 10 + r * 8; R(g, lx, ly - 4, 1, 4, '#6a8a5a'); R(g, lx - 1, ly - 5, 3, 2, r ? '#e870a0' : '#9a7ad0'); R(g, lx, ly - 5, 1, 1, r ? '#f8b0d0' : '#c8b0f0'); }
    IA.cyl(g, x + w - 9, y + 18, 3, 8, '#e8e4dc', '#9ad0e8');
  }

  // ---------- Mai vàng ----------
  function maiBranches(g, cx, base, s, seed, L) {
    const m = month(), lat = yard().lat, br = '#5a3a26', tips = [];
    R(g, cx - 1, base - s, 2, s, br); R(g, cx - 1, base - s, 1, s, '#7a5236');
    const arms = [[-1, -0.9], [1, -1], [-0.6, -1], [0.5, -1.1], [0, -1.2]];
    arms.forEach(([dx, dy], i) => {
      const len = Math.round(s * (0.55 + hash(seed + i) * 0.4));
      let px = cx, py = base - s + 2 + i;
      for (let k = 0; k < len; k++) { px += dx * 0.8; py += dy * 0.7; R(g, Math.round(px), Math.round(py), 1, 1, br); }
      tips.push([Math.round(px), Math.round(py)]);
      for (let k = 0; k < 3; k++) tips.push([Math.round(cx + (px - cx) * (0.4 + k * 0.2)), Math.round(base - s + (py - base + s) * (0.4 + k * 0.2))]);
    });
    // Tết (tháng Giêng): nở hoa. Thuê chậu (cấp 1) luôn nở đẹp; tự trồng: theo ngày lặt lá
    const tet = m === 1, bare = m === 12 && lat;
    const bloom = tet ? (L === 1 || lat === 'dung' ? 1 : lat === 'som' ? 0.3 : 0.25) : 0;
    tips.forEach(([tx, ty], i) => {
      if (tet && hash(seed + i * 7) < bloom) { R(g, tx - 1, ty - 1, 3, 3, '#f2c230'); R(g, tx, ty - 1, 1, 1, '#fff4a0'); R(g, tx, ty, 1, 1, '#e8833a'); }
      else if (tet || bare) { R(g, tx, ty, 1, 1, '#7a9a3a'); if (i % 2) R(g, tx + 1, ty - 1, 1, 1, '#9ab84a'); }
      else { R(g, tx - 1, ty, 3, 2, '#4f9a3a'); R(g, tx - 1, ty, 1, 1, '#8ac860'); }
    });
    if (tet) { for (let i = 0; i < 3; i++) { const [tx, ty] = tips[(i * 5 + 2) % tips.length]; R(g, tx, ty + 2, 2, 3, '#d0473a'); R(g, tx, ty + 2, 2, 1, '#f2c230'); } }   // bao lì xì treo
    if (tet && lat === 'som') for (let i = 0; i < 6; i++) R(g, cx - 6 + Math.floor(hash(seed + i) * 12), base + 1 + (i % 2), 1, 1, '#f2c230');   // cánh rụng
  }
  function mai(g, L, x, y, w, d) {
    if (L <= 2) {
      blob(g, x + 8, y + 14, 6, 1);
      if (L === 1) { box(g, x + 3, y + 12, 10, 4, 6, '#c8443a'); R(g, x + 3, y + 12, 10, 1, '#f2c230'); R(g, x + 11, y + 10, 3, 3, '#f4f1ea'); R(g, x + 12, y + 11, 1, 1, '#c8443a'); }   // chậu đỏ có thẻ cửa hàng (thuê)
      else { box(g, x + 3, y + 12, 10, 4, 6, '#3a6aa8'); R(g, x + 5, y + 12, 6, 1, '#e8eef4'); R(g, x + 4, y + 14, 8, 1, '#e8eef4'); }
      R(g, x + 4, y + 7, 8, 2, '#4a3426');
      maiBranches(g, x + 8, y + 8, 10, L * 13 + 5, L);
      return;
    }
    blob(g, x + 16, y + 28, 13, 2);                                          // gốc mai cổ thụ
    box(g, x + 4, y + 26, 24, 6, 7, '#8a3a2a'); R(g, x + 4, y + 28, 24, 1, '#c8a040'); R(g, x + 5, y + 20, 22, 3, '#4a3426');
    for (let j = 0; j < 15; j++) {                                          // thân uốn lượn, gốc to ngọn nhỏ
      const ww = Math.round(9 - j * 0.35), ox = Math.round(Math.sin(j * 0.45) * 2), tx = x + 16 - (ww >> 1) + ox, ty = y + 20 - j;
      R(g, tx - 1, ty, ww + 2, 1, '#3a2418'); R(g, tx, ty, ww, 1, '#5a3a26'); R(g, tx, ty, 2, 1, '#8a6040'); if (j % 4 === 1) R(g, tx + (ww >> 1), ty, 2, 1, '#3a2418');
    }
    R(g, x + 10, y + 19, 3, 2, '#5a3a26'); R(g, x + 20, y + 19, 3, 2, '#5a3a26');                    // rễ nổi
    maiBranches(g, x + 10, y + 8, 12, 91, L); maiBranches(g, x + 20, y + 7, 13, 97, L); maiBranches(g, x + 15, y + 4, 11, 103, L);
  }

  // ---------- Hồ cá ----------
  function water(g, x, y, w, h, t, deep) {
    R(g, x, y, w, h, deep || '#3a78a8');
    R(g, x, y, w, 1, 'rgba(20, 40, 70, 0.4)');
    for (let i = 0; i < Math.max(2, w * h / 90); i++) {
      const k = (t * 0.4 + hash(i + 7)) % 1, rx = x + 1 + Math.floor(hash(i + 2) * (w - 5)), ry = y + 1 + Math.floor(hash(i + 3) * (h - 2));
      if (k < 0.6) R(g, rx, ry, 3, 1, 'rgba(200, 235, 255, ' + (0.5 - k * 0.7).toFixed(2) + ')');
    }
  }
  function fish(g, x, y, w, h, n, t, kinds) {                              // cá bơi vòng trong mặt nước (x, y, w, h)
    for (let i = 0; i < n; i++) {
      const sp = 0.25 + hash(i + 40) * 0.25, a = t * sp + i * 2.1, cx = x + w / 2 + Math.cos(a) * (w / 2 - 4) * (0.5 + hash(i) * 0.5), cy = y + h / 2 + Math.sin(a * 1.3) * (h / 2 - 2) * 0.8;
      const dir = -Math.sin(a) < 0 ? -1 : 1, fx = Math.round(cx), fy = Math.round(cy), c = kinds[i % kinds.length];
      if (c === 'koi') { R(g, fx - 2, fy, 5, 2, '#f8f4ec'); R(g, fx - (dir > 0 ? 0 : 1), fy, 2, 1, '#e8502a'); R(g, fx + (dir > 0 ? -2 : 2), fy, 1, 2, '#f0a080'); R(g, fx + dir * 3, fy, 1, 1, '#e8502a'); }
      else { R(g, fx - 1, fy, 3, 1, c); R(g, fx - dir * 2, fy, 1, 1, mix(c, [255, 246, 220], 0.4)); }
    }
  }
  function pond(g, L, x, y, w, d, o) {
    const t = o.t || 0;
    if (L === 1) {                                                         // lu nước, cá bảy màu
      blob(g, x + 9, y + 14, 7, 1);
      IA.cyl(g, x + 8, y + 15, 6, 10, '#7a4a2a', '#2f6a8a');
      R(g, x + 3, y + 9, 1, 3, '#a8704a');
      fish(g, x + 4, y + 3, 9, 3, 3, t, ['#f08a3a', '#5ab0e8', '#e8508a']);
      R(g, x + 9, y + 4, 2, 1, '#6ab04a'); R(g, x + 5, y + 5, 2, 1, '#6ab04a');   // bèo
      return;
    }
    if (L === 2) {                                                         // hồ xi măng cá vàng
      box(g, x + 2, y + 8, 28, 20, 4, '#a8a8a0');
      water(g, x + 4, y + 6, 24, 16, t);
      fish(g, x + 4, y + 6, 24, 16, 4, t, ['#f08a3a', '#f2c230', '#e8502a']);
      disc(g, x + 22, y + 11, 2, '#4f9a3a'); R(g, x + 22, y + 10, 1, 1, '#e8a0c8');   // lá súng có hoa
      return;
    }
    // hồ koi viền đá (cấp 4 thêm thác nước)
    const wx = x + 4, wy = y + 5, ww = w - 8, wh = d - 11;
    water(g, wx, wy, ww, wh, t, '#2f6a8a');
    const koi = o.koi != null ? o.koi : !!(DTC.state && DTC.state.home && DTC.Pets && DTC.Pets.has('ca-koi'));   // có mua cá koi (Thú cưng) thì thả koi, chưa thì cá vàng
    if (koi) fish(g, wx, wy, ww, wh, L === 4 ? 7 : 5, t, ['koi', 'koi', 'koi', '#f2c230']);
    else fish(g, wx, wy, ww, wh, 4, t, ['#f2c230', '#f08a3a', '#e8502a']);
    for (let i = 0; i < (ww + wh) * 2; i += 5) {                            // đá viền
      const p = i < ww ? [wx + i, wy - 2] : i < ww + wh ? [wx + ww, wy + i - ww] : i < ww * 2 + wh ? [wx + ww - (i - ww - wh), wy + wh] : [wx - 2, wy + wh - (i - ww * 2 - wh)];
      const c = ['#8a8a82', '#a8a8a0', '#7a7a72'][Math.floor(hash(i) * 3)];
      R(g, p[0] - 1, p[1] - 1, 4, 3, mix(c, [34, 22, 46], 0.35)); R(g, p[0] - 1, p[1] - 1, 3, 2, c); R(g, p[0] - 1, p[1] - 1, 1, 1, '#d8d8d0');
    }
    box(g, x + w - 9, y + d - 3, 6, 3, 5, '#3a3e48'); R(g, x + w - 8, y + d - 7, 2, 1, '#7fd08f');   // máy lọc
    if (L === 4) {                                                         // thác nước đá
      for (const [sx, sy, r] of [[x + 10, y + 2, 6], [x + 18, y - 2, 5], [x + 6, y - 4, 4]]) { disc(g, sx, sy + 1, r, '#5a5a56'); disc(g, sx, sy, r, '#8a8a84'); R(g, sx - 2, sy - r + 1, 3, 1, '#c8c8c0'); }
      for (let j = 0; j < 8; j++) R(g, x + 13 + (j % 2), y + 1 + j, 3, 1, (Math.floor(t * 8) + j) % 3 ? '#e8f4fc' : '#9ad0e8');
      for (let i = 0; i < 4; i++) R(g, x + 11 + Math.floor(hash(i + Math.floor(t * 6)) * 8), y + 9 + (i % 2), 2, 1, '#ffffff');
      crown(g, x + 3, y - 1, 4, 3, '#3f7a3a', 7, 4);
    }
  }

  // ---------- Chỗ ngồi ----------
  const swing = t => Math.round(Math.sin(t * 1.6));
  function benchBase(g, L, x, y, w, d, o) {
    if (L === 1) {                                                         // ghế đá
      blob(g, x + 16, y + 14, 13, 1);
      box(g, x + 5, y + 14, 4, 2, 5, '#8a8a84'); box(g, x + 23, y + 14, 4, 2, 5, '#8a8a84');
      box(g, x + 3, y + 9, 26, 5, 3, '#c8c8c2');
      for (let i = 0; i < 6; i++) R(g, x + 5 + Math.floor(hash(i) * 22), y + 5 + Math.floor(hash(i + 3) * 4), 1, 1, i % 2 ? '#a8a8a2' : '#e8e8e2');   // vân đá
      return;
    }
    if (L === 2) {                                                         // xích đu sắt: khung, ghế đưa
      blob(g, x + 16, y + 14, 14, 1);
      for (const px of [x + 2, x + 28]) { R(g, px, y - 14, 2, 28, '#3a5a4a'); R(g, px, y - 14, 1, 28, '#5a8a6a'); }
      const s = swing(o.t || 0);
      R(g, x + 7 + s, y - 12, 1, 18, '#8a8f99'); R(g, x + 24 + s, y - 12, 1, 18, '#8a8f99');
      box(g, x + 6 + s, y + 10, 20, 4, 3, '#e8e0cc'); R(g, x + 6 + s, y + 2, 20, 3, '#d8ccb0'); R(g, x + 6 + s, y + 2, 20, 1, '#f4ecd8');   // nệm, lưng tựa
      return;
    }
    if (L === 3) {                                                         // chòi gỗ: sàn, ghế, bàn
      blob(g, x + 16, y + 30, 15, 2);
      box(g, x + 1, y + 4, 30, 26, 2, '#a8784a', null, { grain: 91 });
      for (const px of [x + 2, x + 28]) R(g, px, y - 2, 2, 8, '#5a3a1a');                   // cột sau
      box(g, x + 4, y + 10, 24, 4, 4, '#8a5a3a', null, { grain: 93 });
      box(g, x + 11, y + 20, 10, 6, 6, '#7a4a2a', null, { grain: 95 }); R(g, x + 14, y + 15, 3, 2, '#e8e4dc'); R(g, x + 18, y + 16, 1, 1, '#e8e4dc');   // bàn, ấm trà
      return;
    }
    // nhà kính uống trà: sàn gỗ, bàn ghế mây, vách kính sau
    blob(g, x + 24, y + 30, 22, 2);
    box(g, x + 1, y + 4, w - 2, 26, 2, '#c8a070', null, { grain: 97 });
    R(g, x + 2, y - 10, w - 4, 16, '#f4f4f6'); glass(g, x + 3, y - 9, w - 6, 14, 0.5);
    crown(g, x + 10, y - 2, 5, 3, '#4f9a3a', 5, 5); crown(g, x + w - 10, y - 1, 5, 3, '#4f9a3a', 9, 5);   // cây trong nhà kính
    box(g, x + 18, y + 20, 12, 6, 6, '#e8e0cc'); R(g, x + 21, y + 15, 3, 2, '#c86a3a'); R(g, x + 25, y + 16, 2, 1, '#f4f1ea');
    box(g, x + 8, y + 18, 7, 4, 4, '#c8a060'); box(g, x + 33, y + 18, 7, 4, 4, '#c8a060');
  }
  function benchOver(g, L, x, y, w, d, o) {
    if (L === 2) {                                                         // mái bạt sọc
      for (let i = 0; i < 30; i += 4) R(g, x + 1 + i, y - 20, 4, 7, i % 8 ? '#f4f1ea' : '#3f9b5f');
      R(g, x + 1, y - 13, 30, 1, '#2f6e3f'); R(g, x + 1, y - 20, 30, 1, '#c9f0d4');
      return;
    }
    if (L === 3) {                                                         // mái chòi lá
      for (const px of [x + 2, x + 28]) R(g, px, y + 4, 2, 24, '#6a4a2a');
      R(g, x - 1, y - 22, 34, 22, '#8a6a32'); R(g, x, y - 21, 32, 20, '#c8a060');
      for (let j = y - 20; j < y - 2; j += 3) for (let i = x + (j % 2); i < x + 31; i += 3) R(g, i, j, 2, 1, '#a88848');
      R(g, x + 15, y - 21, 2, 20, '#e0c080'); R(g, x, y - 2, 32, 2, '#7a5a2a');
      return;
    }
    if (L === 4) {                                                         // khung kính trước, mái kính
      R(g, x + 2, y - 14, w - 4, 2, '#f4f4f6');
      for (let i = x + 2; i <= x + w - 4; i += 14) R(g, i, y - 12, 2, 40, '#f4f4f6');
      glass(g, x + 2, y - 12, w - 4, 10, 0.18);
    }
  }
  function benchSeat(L, x, y, w, d, o) {
    if (L === 1) return { x: x + 16, y: y + 12, dir: 'down' };
    if (L === 2) return { x: x + 16 + swing(o.t || performance.now() / 1000), y: y + 13, dir: 'down' };
    if (L === 3) return { x: x + 16, y: y + 13, dir: 'down' };
    return { x: x + 11, y: y + 21, dir: 'right' };
  }

  // ---------- Chuồng gà ----------
  const HEN = ['..r..', '.rWW.', 'WWWWb', 'WWWW.', '.WWW.', '.y.y.'];
  const PECK = ['.....', '..r..', 'WWWWr', 'WWWWW', '.WWWb', '.y.y.'];
  function hen(g, x, y, c, t, seed) {                                      // x, y = chân
    const k = ramp(c), dir = Math.sin(t * 0.3 + seed) > 0, step = Math.round(Math.sin(t * 0.5 + seed * 3) * 3), peck = Math.sin(t * 2.2 + seed * 5) > 0.55;
    R(g, x + step - 2, y, 5, 1, SHADE);
    pix(g, x + step - 2, y - 5, peck ? PECK : HEN, { r: '#d0473a', W: k.c, b: '#e8b040', y: '#e8b040' }, !dir);
    R(g, x + step - 1, y - 3, 2, 1, k.dk);
  }
  function coop(g, L, x, y, w, d, o) {
    const t = o.t || 0;
    if (L === 1) {                                                         // chuồng tre, mái lá
      box(g, x + 2, y + 9, 12, 5, 7, '#c8a860', '#a8884a');
      for (let i = x + 3; i < x + 14; i += 2) R(g, i, y + 7, 1, 7, '#8a6a32');
      R(g, x + 1, y + 1, 14, 5, '#a8884a'); R(g, x + 2, y + 1, 12, 4, '#c8a860'); for (let i = x + 2; i < x + 14; i += 3) R(g, i, y + 2, 2, 1, '#e0c080');
      R(g, x + 6, y + 9, 4, 4, '#3a2a1a');
      hen(g, x + 4, y + 15, '#f4f1ea', t, 1); hen(g, x + 11, y + 15, '#c86a3a', t, 2);
      return;
    }
    box(g, x + 2, y + 10, 28, 6, 8, '#d8dce4', '#8a8f99');                  // chuồng lưới
    for (let i = x + 2; i < x + 30; i += 3) R(g, i, y + 8, 1, 8, 'rgba(110, 115, 125, 0.7)');
    for (let j = y + 9; j < y + 16; j += 3) R(g, x + 2, j, 28, 1, 'rgba(110, 115, 125, 0.7)');
    R(g, x + 1, y, 30, 4, '#3d6fa8'); R(g, x + 1, y, 30, 1, '#6a9ad8');
    hen(g, x + 6, y + 13, '#c86a3a', t, 3); hen(g, x + 16, y + 13, '#f4f1ea', t, 4); hen(g, x + 25, y + 13, '#8a5a3a', t, 5);
    for (let i = 0; i < 3; i++) R(g, x + 8 + i * 7, y + 15, 1, 1, '#e8c040');                       // thóc
    hen(g, x + 10, y + 17, '#f4f1ea', t, 6); hen(g, x + 22, y + 17, '#c86a3a', t, 7);
  }

  // ---------- Đèn sân ----------
  const BULB = ['#ffd166', '#e5534b', '#5ab0e8', '#7fd08f', '#f0a0d0'];
  function yardLight(g, L, x, y, w, H, o) {
    const on = night();
    if (L === 1) {                                                         // đèn dây trên rào
      for (let i = 0; i < w; i++) R(g, x + i, y + 16 + Math.round(Math.sin(i / w * Math.PI * 3) * 2 + 2), 1, 1, '#3a3a3a');
      for (let i = 3; i < w; i += 6) {
        const by = y + 17 + Math.round(Math.sin(i / w * Math.PI * 3) * 2 + 2), c = BULB[(i / 6 | 0) % BULB.length];
        R(g, x + i, by, 2, 2, on ? c : mix(c, [90, 90, 90], 0.5));
        if (on) { g.fillStyle = 'rgba(255, 220, 150, 0.25)'; g.fillRect(x + i - 2, by - 2, 6, 6); }
      }
      return;
    }
    if (L === 2) {                                                         // đèn năng lượng mặt trời gắn rào
      for (const lx of [x + 6, x + w - 12]) {
        R(g, lx, y + 14, 6, 2, '#2a3a5a'); R(g, lx + 1, y + 14, 4, 1, '#5a7ab8');
        R(g, lx + 1, y + 16, 4, 5, '#2b2226'); R(g, lx + 2, y + 17, 2, 3, on ? '#fff4c0' : '#8a8f99');
        if (on) { g.fillStyle = 'rgba(255, 240, 190, 0.3)'; g.fillRect(lx - 3, y + 21, 12, 14); }
      }
      return;
    }
    // đèn trụ trên sàn sân
    R(g, x + 6, y + 14, 5, 2, SHADE);
    R(g, x + 7, y - 14, 2, 28, '#2b2226'); R(g, x + 7, y - 14, 1, 28, '#5a5e68');
    R(g, x + 4, y - 20, 8, 7, '#2b2226'); R(g, x + 5, y - 19, 6, 5, on ? '#fff0b0' : '#c9ced6'); R(g, x + 3, y - 21, 10, 1, '#2b2226');
    if (on) { g.fillStyle = 'rgba(255, 230, 160, 0.22)'; g.fillRect(x - 6, y - 26, 28, 20); }
  }

  Object.assign(IA.ART, {
    'v-rau':  { draw: veg, h: [0, 8, 4, 18] },
    'v-cay':  { draw: tree, h: [0, 30, 36, 36, 30] },
    'v-hoa':  { draw: flowers, h: [0, 4, 24, 16, 8] },
    'v-mai':  { draw: mai, h: [0, 20, 20, 28] },
    'v-ho':   { draw: pond, h: [0, 12, 4, 2, 10] },
    'v-ngoi': { draw: (g, L, x, y, w, d, o) => { benchBase(g, L, x, y, w, d, o); benchOver(g, L, x, y, w, d, o); }, base: benchBase, over: benchOver, seat: benchSeat, h: [0, 8, 24, 30, 26] },
    'v-ga':   { draw: coop, h: [0, 14, 10] },
    'v-den':  { draw: yardLight, wall: true, h: [0, 0, 0, 26], wallBox: [null, [14, 10], [12, 12]] },
  });
  Object.assign(IA, { yardGround, yardBack, weeds, crown, blob });
})();
