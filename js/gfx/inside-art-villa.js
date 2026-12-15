// Hình món biệt thự (Bước 7A) nhìn từ trên xuống xéo 3/4, cùng cách vẽ với js/gfx/inside-art.js (khối hộp, 5 tông viền theo màu).
//   Vườn lớn: hồ bơi (v-boi: phao bơm hơi · hồ đúc sẵn · hồ ốp đá có đèn), tiểu cảnh (v-tieu: non bộ · kiểu Nhật · thác nước), sân chơi (v-choi).
//   Phòng giải trí: chơi game (gt-game), máy chiếu (gt-chieu, treo tường), quầy bar (gt-bar), karaoke (gt-karaoke), bida (gt-bida).
//   Phòng gym: máy chạy bộ (gym-chay), tạ (gym-ta), xông hơi (gym-xong).
//   (x, y) = góc trên trái ô sàn của món, w × d = bề ngang × bề sâu (điểm). Đồ treo tường: y = mép trên tường, d = chiều cao tường.
(function () {
  const IA = DTC.InsideArt, { R, hash, mix, box, disc, ramp, glass, glare, cushion, knob, leaves } = IA;
  const hour = () => (DTC.Clock && (DTC.state || DTC.Clock.fake) ? DTC.Clock.hour : 10);
  const dark = () => { const h = hour(); return h >= 18.3 || h < 5.6; };
  const BALL = ['#e5534b', '#f2b705', '#3a76b8', '#6cc08b', '#f28bc0', '#f4f1ea', '#8a4ac8'];

  // ---------- Hồ bơi ----------
  // nước: nền xanh, thành trong phía sau (thấy do nhìn xéo), gợn sóng chạy, đốm nắng
  function water(g, x, y, w, h, t, deep, lit) {
    const base = lit ? '#3ab8e8' : deep ? '#2a8cc8' : '#4aa8e0';
    R(g, x, y, w, h, base);
    R(g, x, y, w, 3, mix(base, [20, 40, 90], 0.35));                         // thành hồ phía sau
    R(g, x, y + 3, w, 1, mix(base, [20, 40, 90], 0.15));
    for (let j = 6; j < h - 1; j += 4) for (let i = 0; i < w; i += 7) {
      const k = (i + j * 3 + Math.floor(t * 6)) % 14;
      if (k < 4) R(g, x + i + (j % 8 ? 2 : 0) + Math.round(Math.sin(t * 2 + j) * 1), y + j, Math.min(3, w - i), 1, mix(base, [255, 255, 255], 0.35));
    }
    for (let i = 0; i < Math.floor(w * h / 90); i++) {                       // đốm nắng lấp lánh
      if ((Math.floor(t * 3) + i) % 5) continue;
      R(g, x + 2 + Math.floor(hash(i + 3) * (w - 4)), y + 5 + Math.floor(hash(i + 9) * (h - 7)), 1, 1, '#e8fbff');
    }
    if (lit) { g.fillStyle = 'rgba(160, 240, 255, 0.25)'; g.fillRect(x, y + 3, w, h - 3); }
  }
  function pool(g, L, x, y, w, d, o) {
    const t = o.t || 0;
    if (L === 1) {                                                          // hồ phao bơm hơi tròn, vịt cao su
      const cx = x + Math.floor(w / 2), cy = y + Math.floor(d / 2) + 2;
      g.fillStyle = 'rgba(30, 18, 40, 0.2)'; g.fillRect(cx - 13, cy + 12, 27, 2);
      disc(g, cx, cy, 14, '#2a6ab0'); disc(g, cx, cy, 13, '#5bb8f0'); disc(g, cx, cy - 1, 12, '#8ad0f8');
      disc(g, cx, cy, 10, '#3a9ad8'); disc(g, cx, cy + 1, 9, '#5ab8e8');
      R(g, cx - 4 + Math.round(Math.sin(t) * 2), cy - 2, 2, 1, '#e8fbff'); R(g, cx + 2, cy + 3 + Math.round(Math.cos(t) * 1), 3, 1, '#e8fbff');
      const dx = cx + Math.round(Math.sin(t * 0.7) * 4), dy = cy + Math.round(Math.cos(t * 0.7) * 3);
      R(g, dx - 2, dy, 4, 2, '#f2d040'); R(g, dx + 1, dy - 2, 2, 2, '#f2d040'); R(g, dx + 3, dy - 1, 1, 1, '#e8803a');   // vịt cao su
      return;
    }
    const stone = L === 3, rim = stone ? '#d8ccb4' : '#f4f1ea', rimD = stone ? '#a89a80' : '#c9ced6';
    g.fillStyle = 'rgba(30, 18, 40, 0.18)'; g.fillRect(x + 2, y + d - 1, w - 3, 1);
    R(g, x + 1, y + 1, w - 2, d - 2, rimD); R(g, x + 1, y + 1, w - 2, d - 3, rim);          // thành hồ (mặt trên)
    if (stone) for (let i = x + 1; i < x + w - 1; i += 6) { R(g, i, y + 1, 1, 3, rimD); R(g, i + 3, y + d - 5, 1, 3, rimD); }   // đá ốp
    R(g, x + 1, y + 1, w - 2, 1, '#ffffff');
    const ix = x + 4, iy = y + 5, iw = w - 8, ih = d - 10, lit = stone && dark();
    water(g, ix, iy, iw, ih, t, false, lit);
    if (stone) for (let i = 0; i < 3; i++) { const lx = ix + 8 + i * Math.floor((iw - 16) / 2); R(g, lx, iy + 4, 3, 1, lit ? '#e8fbff' : '#c8e8f4'); }   // đèn hồ
    // thang inox bên phải, phao, ghế nằm (nằm trên thành hồ)
    const lx = ix + iw - 6;
    R(g, lx, iy - 3, 1, 6, '#c9ced6'); R(g, lx + 4, iy - 3, 1, 6, '#c9ced6'); R(g, lx, iy - 3, 5, 1, '#eef1f4');
    for (let j = 0; j < 3; j++) R(g, lx, iy + j * 2, 5, 1, '#9aa0aa');
    const fx = ix + 10 + Math.round(Math.sin(t * 0.5) * 6), fy = iy + Math.floor(ih / 2) + Math.round(Math.cos(t * 0.6) * 2);
    disc(g, fx, fy, 3, '#e5534b'); disc(g, fx, fy, 1, mix('#4aa8e0', [255, 255, 255], 0.1)); R(g, fx - 3, fy, 1, 1, '#f4f1ea'); R(g, fx + 3, fy, 1, 1, '#f4f1ea');
    if (stone) {                                                            // hai ghế nằm + dù trên thành đá phía trước
      for (const sx of [x + 6, x + 22]) { R(g, sx, y + d - 5, 12, 3, '#f4f1ea'); R(g, sx, y + d - 5, 12, 1, '#ffffff'); R(g, sx + 9, y + d - 7, 3, 2, '#e8e4dc'); }
    }
  }

  // ---------- Tiểu cảnh ----------
  function rock(g, cx, cy, r, c, seed) {
    const k = ramp(c);
    disc(g, cx, cy, r, k.ln); disc(g, cx, cy, r - 1, k.c); disc(g, cx - 1, cy - 1, Math.max(1, r - 2), k.lt);
    R(g, cx - Math.floor(r / 2), cy - r + 1, 2, 1, k.hi);
    if (seed % 2) R(g, cx + 1, cy, 1, 2, k.dk);
  }
  function scenery(g, L, x, y, w, d, o) {
    const t = o.t || 0;
    if (L === 1) {                                                          // hòn non bộ nhỏ trong chậu
      box(g, x + 2, y + 9, w - 4, 4, 3, '#b8b0a4');
      R(g, x + 3, y + 6, w - 6, 3, '#4aa0d0');
      rock(g, x + 7, y + 2, 4, '#8a8478', 1); rock(g, x + 10, y + 4, 3, '#9a9488', 2);
      leaves(g, x + 6, y - 2, 4, 3, '#4f9e3a', 7);
      return;
    }
    if (L === 2) {                                                          // kiểu Nhật: sỏi trắng cào, đèn đá, tùng bonsai, đá bước
      R(g, x + 1, y + 1, w - 2, d - 2, '#e8e4dc');
      for (let j = y + 3; j < y + d - 2; j += 3) R(g, x + 2, j, w - 4, 1, '#d4cfc4');
      rock(g, x + 8, y + d - 8, 3, '#8a8478', 1); rock(g, x + w - 10, y + 8, 3, '#7a7468', 2);
      const lx = x + w - 9, ly = y + d - 6;                                 // đèn đá
      R(g, lx - 1, ly - 2, 5, 2, '#9a9488'); R(g, lx, ly - 7, 3, 5, '#b8b0a4'); R(g, lx + 1, ly - 5, 1, 2, dark() ? '#ffe7a8' : '#5b5866'); R(g, lx - 2, ly - 9, 7, 2, '#8a8478');
      R(g, x + 9, y + 4, 2, 10, '#6a4428');                                 // tùng
      leaves(g, x + 8, y - 2, 12, 5, '#3f7a4a', 21); leaves(g, x + 14, y + 5, 7, 3, '#3f7a4a', 23);
      if (dark()) { g.fillStyle = 'rgba(255, 220, 150, 0.2)'; g.fillRect(lx - 3, ly - 8, 9, 9); }
      return;
    }
    // thác nước đá: núi đá sau, nước chảy xuống hồ nhỏ trước
    const px = x + 3, py = y + d - 12, pw = w - 6;
    R(g, px, py, pw, 10, '#7a7468'); R(g, px + 1, py + 1, pw - 2, 8, '#4a98c8');
    R(g, px + 1, py + 1, pw - 2, 1, '#2a6a98');
    for (let i = 0; i < 4; i++) R(g, px + 4 + i * 9 + Math.round(Math.sin(t * 2 + i) * 1), py + 4 + (i % 2) * 2, 3, 1, '#c8ecfa');
    for (const [cx, cy, r, s] of [[x + 9, y + 6, 7, 1], [x + w - 10, y + 5, 7, 2], [x + 22, y - 2, 8, 3], [x + 15, y + 9, 5, 4], [x + w - 18, y + 10, 5, 5]]) rock(g, cx, cy, r, s % 2 ? '#8a8478' : '#9a9488', s);
    const fx = x + 22;                                                      // dòng thác
    for (let j = y - 2; j < py + 2; j++) { const k = (j + Math.floor(t * 18)) % 4; R(g, fx - 2, j, 5, 1, k ? '#8ad0f0' : '#e8fbff'); }
    for (let k = 0; k < 3; k++) R(g, fx - 4 + k * 4, py + 1 + ((Math.floor(t * 8) + k) % 2), 1, 1, '#ffffff');
    leaves(g, x + 6, y - 4, 7, 4, '#4f9e3a', 31); leaves(g, x + w - 6, y - 2, 6, 4, '#6cc04a', 33);
  }

  // ---------- Sân chơi ----------
  function playground(g, L, x, y, w, d, o) {
    const t = o.t || 0;
    R(g, x + 1, y + 1, w - 2, d - 2, '#d86a4a'); R(g, x + 2, y + 2, w - 4, d - 4, '#e87a5a');   // thảm cao su đỏ
    for (let i = x + 4; i < x + w - 4; i += 6) for (let j = y + 4; j < y + d - 4; j += 6) R(g, i, j, 1, 1, '#c85a3a');
    if (L === 1) {
      // xích đu khung chữ A
      const sx = x + 4, sw = Math.round(Math.sin(t * 2) * 2);
      R(g, sx, y - 10, 1, 16, '#3a76b8'); R(g, sx + 12, y - 10, 1, 16, '#3a76b8'); R(g, sx, y - 10, 13, 2, '#5b9ad8');
      R(g, sx + 4, y - 8, 1, 10 + sw, '#8a8f99'); R(g, sx + 8, y - 8, 1, 10 + sw, '#8a8f99'); R(g, sx + 3, y + 2 + sw, 7, 2, '#f2b705');
      // cầu tuột
      const cx = x + w - 12;
      box(g, cx, y + 4, 8, 4, 12, '#f2b705');
      for (let j = 0; j < 12; j++) R(g, cx + 1, y + 8 + j, 6, 1, j % 2 ? '#e5534b' : '#f07a6a');
      R(g, cx, y + 20, 8, 2, '#c8443a');
      return;
    }
    // nhà banh: khung lưới, banh nhiều màu, mái
    const bx = x + 3, by = y + 2, bw = w - 6, bd = d - 6;
    for (let i = 0; i < 26; i++) disc(g, bx + 2 + Math.floor(hash(i) * (bw - 4)), by + 4 + Math.floor(hash(i + 7) * (bd - 6)), 1, BALL[i % BALL.length]);
    g.fillStyle = 'rgba(240, 240, 255, 0.35)';
    for (let i = bx; i < bx + bw; i += 3) g.fillRect(i, by - 12, 1, bd + 12);   // lưới
    for (const px of [bx, bx + bw - 2]) R(g, px, by - 14, 2, bd + 14, '#3a76b8');
    R(g, bx - 1, by - 16, bw + 2, 3, '#e5534b'); R(g, bx - 1, by - 16, bw + 2, 1, '#f07a6a');
    for (let i = bx; i < bx + bw; i += 6) R(g, i, by - 13, 3, 2, '#f2b705');
    const cx = x + w - 10;                                                  // cầu tuột ra ngoài
    for (let j = 0; j < 8; j++) R(g, cx - j, by + bd - 6 + j, 5, 1, j % 2 ? '#6cc08b' : '#4f9e6a');
    if (Math.floor(t * 2) % 3 === 0) disc(g, bx + 6 + Math.floor(t * 7) % (bw - 12), by + 2, 1, BALL[Math.floor(t) % 6]);
  }

  // ---------- Phòng giải trí ----------
  function gameStation(g, L, x, y, w, d, o) {
    const t = o.t || 0, on = dark() || (o.on);
    if (L === 1) {                                                          // tủ thấp + máy chơi game cầm tay
      box(g, x + 2, y + 4, w - 4, 9, 9, '#f4f1ea', '#d8d4cc');
      const top = y + 4 - 9;
      R(g, x + 8, top + 2, 12, 5, '#3a3e48'); R(g, x + 11, top + 3, 6, 3, on ? '#5bb8f0' : '#1a1f2c'); R(g, x + 8, top + 3, 2, 2, '#e5534b'); R(g, x + 18, top + 3, 2, 2, '#3a76b8');
      R(g, x + 22, top + 3, 4, 3, '#e8c040');
      return;
    }
    if (L === 2) {                                                          // kệ TV + TV + máy chơi game, tay cầm
      box(g, x + 1, y + 6, w - 2, 8, 6, '#3a3e48');
      const top = y + 6 - 6;
      R(g, x + 4, top - 22, w - 8, 18, '#1a1a22'); R(g, x + 5, top - 21, w - 10, 16, on ? '#2a3a6a' : '#1a1f2c');
      if (on) { R(g, x + 7, top - 12, 6, 4, '#e5534b'); R(g, x + w - 14, top - 18, 5, 5, '#6cc08b'); R(g, x + 10, top - 8, w - 22, 1, '#f2b705'); }
      glare(g, x + 5, top - 21, w - 10, 16, 0.12);
      R(g, x + Math.floor(w / 2) - 1, top - 4, 2, 4, '#1a1a22');
      R(g, x + 6, top + 1, 8, 2, '#f4f1ea'); R(g, x + 6, top + 1, 8, 1, '#ffffff');
      R(g, x + w - 12, top + 1, 5, 2, '#2b2f3a'); R(g, x + w - 6, top + 1, 4, 2, '#e5534b');
      return;
    }
    if (L === 3) {                                                          // bàn chơi game: 2 màn hình, case đèn RGB, ghế gaming
      box(g, x + 1, y + 6, w - 2, 8, 9, '#2b2f3a');
      const top = y + 6 - 9;
      for (const mx of [x + 6, x + 24]) { R(g, mx, top - 18, 16, 12, '#14161c'); R(g, mx + 1, top - 17, 14, 10, on ? '#3a2a6a' : '#1a1f2c'); if (on) { R(g, mx + 3, top - 14, 6, 3, '#5bb8f0'); R(g, mx + 9, top - 11, 4, 2, '#f28bc0'); } R(g, mx + 7, top - 6, 2, 3, '#3a3e48'); }
      const cx = x + w - 10, rgb = ['#e5534b', '#f2b705', '#6cc08b', '#5bb8f0', '#c86ae8'][Math.floor(t * 3) % 5];
      R(g, cx, top - 14, 7, 14, '#1a1a22'); R(g, cx + 1, top - 13, 5, 12, '#2a2e3a'); R(g, cx + 1, top - 13, 1, 12, rgb); R(g, cx + 5, top - 13, 1, 12, rgb);
      R(g, x + 10, top + 1, 14, 3, '#1a1a22'); R(g, x + 11, top + 1, 12, 1, rgb);   // bàn phím đèn
      cushion(g, x + 16, y + 9, 10, 7, '#e5534b'); R(g, x + 17, y + 8, 8, 2, '#2b2f3a');   // ghế gaming
      return;
    }
    // ghế lái giả lập đua xe: khung, ghế ôm, vô lăng, 3 màn hình cong
    const t0 = y + 2;
    R(g, x + 3, t0 + 18, w - 6, 3, '#2b2f3a'); R(g, x + 3, t0 + 18, w - 6, 1, '#5b5f6a');
    for (const [mx, mw] of [[x + 1, 9], [x + 10, 12], [x + 22, 9]]) { R(g, mx, t0 - 6, mw, 9, '#14161c'); R(g, mx + 1, t0 - 5, mw - 2, 7, on ? '#3a6a9a' : '#1a1f2c'); if (on) R(g, mx + 1, t0 - 1, mw - 2, 3, '#5a5e68'); }
    if (on) { R(g, x + 14, t0 - 1, 4, 1, '#f4f1ea'); R(g, x + 15 + Math.round(Math.sin(t * 4) * 2), t0 - 4, 2, 2, '#e5534b'); }
    disc(g, x + 16, t0 + 8, 3, '#2b2f3a'); disc(g, x + 16, t0 + 8, 1, '#5b5f6a');   // vô lăng
    cushion(g, x + 10, t0 + 12, 12, 10, '#e5534b'); R(g, x + 12, t0 + 13, 8, 2, '#2b2f3a'); R(g, x + 14, t0 + 15, 4, 5, '#c8443a');
  }
  // máy chiếu treo tường: màn kéo; tối thì chiếu phim (màn sáng, tia sáng)
  function projector(g, L, x, y, w, H, o) {
    const t = o.t || 0, show = dark(), sw = w - 6, sx = x + 3, sy = y + 4, sh = L === 1 ? 20 : L === 2 ? 24 : 28;
    R(g, sx - 1, sy - 2, sw + 2, 3, '#3a3e48'); R(g, sx - 1, sy - 2, sw + 2, 1, '#5b5f6a');                       // hộp màn kéo
    R(g, sx, sy + 1, sw, sh, L === 3 ? '#1a1a22' : '#f4f1ea'); R(g, sx + 1, sy + 2, sw - 2, sh - 2, show ? '#2a3a5a' : L === 3 ? '#2b2f3a' : '#ffffff');
    if (show) {                                                             // phim đang chiếu
      R(g, sx + 1, sy + sh - 8, sw - 2, 6, '#3a6a4a');
      R(g, sx + 4 + Math.floor(t * 5) % Math.max(4, sw - 12), sy + sh - 12, 4, 6, '#e8c040');
      R(g, sx + sw - 12, sy + 5, 6, 6, '#f4e8c0');
      g.fillStyle = 'rgba(200, 230, 255, 0.08)'; g.fillRect(sx, sy + sh, sw, H - sh - 4);
    }
    if (L === 1) R(g, sx + Math.floor(sw / 2) - 1, sy + sh + 1, 2, 3, '#8a8f99');                                // dây kéo
    if (L >= 2) { R(g, x + w - 6, y + H - 8, 4, 6, '#2b2f3a'); R(g, x + 3, y + H - 8, 4, 6, '#2b2f3a'); R(g, x + 4, y + H - 7, 2, 2, '#5b5f6a'); R(g, x + w - 5, y + H - 7, 2, 2, '#5b5f6a'); }   // loa đứng
    if (L === 3) for (let i = 0; i < 4; i++) R(g, sx + 2 + i * Math.floor((sw - 4) / 3), sy - 1, 2, 1, show ? '#e8c040' : '#5b5f6a');            // đèn rạp
  }
  // quầy bar: kệ rượu · quầy gỗ + ghế cao · quầy đá + tủ lạnh rượu, đèn thả
  const BOTTLE = ['#3a7a3a', '#7a2a2a', '#c89a3a', '#2a4a7a', '#e8e4dc', '#5a3a2a'];
  function bottles(g, x, y, n, seed) { for (let i = 0; i < n; i++) { const c = BOTTLE[Math.floor(hash(seed + i) * 6)]; R(g, x + i * 3, y - 5, 2, 5, c); R(g, x + i * 3, y - 7, 1, 2, c); R(g, x + i * 3, y - 5, 1, 1, mix(c, [255, 255, 255], 0.4)); } }
  function bar(g, L, x, y, w, d) {
    if (L === 1) {
      box(g, x + 2, y + 8, w - 4, 6, 26, '#6a4428', null, { grain: 41 });
      const top = y + 14 - 26;
      for (let j = 0; j < 3; j++) { R(g, x + 3, top + 4 + j * 7, w - 6, 1, '#4a2a18'); bottles(g, x + 5, top + 10 + j * 7, Math.floor((w - 10) / 3), j * 11); }
      return;
    }
    // tủ sau quầy (sát tường) + quầy trước
    R(g, x + 2, y - 26, w - 4, 20, L === 3 ? '#2b2226' : '#5a3a22'); R(g, x + 2, y - 26, w - 4, 1, L === 3 ? '#4a4044' : '#7a5a3a');
    for (let j = 0; j < 2; j++) bottles(g, x + 5, y - 18 + j * 8, Math.floor((w - 10) / 3), 5 + j);
    if (L === 3) { R(g, x + w - 14, y - 26, 10, 20, '#1a1a22'); glass(g, x + w - 13, y - 25, 8, 18, 0.3); for (let j = 0; j < 4; j++) R(g, x + w - 12, y - 23 + j * 4, 6, 1, '#7a2a2a'); }
    box(g, x + 1, y + 8, w - 2, 6, 10, L === 3 ? '#e8e4dc' : '#8a5a32', L === 3 ? '#3a3e48' : null, { grain: L === 3 ? 0 : 43 });
    if (L === 3) for (let i = 0; i < 10; i++) R(g, x + 2 + Math.floor(hash(i + 50) * (w - 4)), y - 2 + Math.floor(hash(i + 51) * 5), 2, 1, '#c8c4bc');   // vân đá
    R(g, x + 6, y - 3, 2, 3, '#e8c040'); R(g, x + 10, y - 2, 2, 2, '#f4f1ea');                                       // ly
    if (L === 3 && dark()) for (let i = 0; i < 3; i++) { const lx = x + 8 + i * Math.floor((w - 16) / 2); R(g, lx, y - 32, 1, 4, '#3a3e48'); R(g, lx - 1, y - 28, 3, 2, '#ffe7a8'); }
  }
  // karaoke: micro đứng · phòng cách âm (mút tiêu âm, cửa kính) · + đèn sân khấu quay
  function karaoke(g, L, x, y, w, d, o) {
    const t = o.t || 0;
    if (L === 1) {
      R(g, x + 7, y - 6, 1, 18, '#3a3e48'); R(g, x + 4, y + 12, 7, 1, '#3a3e48'); disc(g, x + 7, y - 7, 2, '#2b2f3a'); R(g, x + 6, y - 8, 2, 1, '#8a8f99');
      return;
    }
    // khối phòng cách âm: mái (mặt trên) tối, mặt trước dán mút tiêu âm, cửa kính giữa
    const D0 = d - 10, H0 = 20, base = y + d - 2 - D0, top = base + D0 - H0;
    box(g, x + 1, base, w - 2, D0, H0, '#2b2236', '#3a2a4a');
    for (let i = x + 3; i < x + w - 3; i += 4) for (let j = top + 2; j < base + D0 - 2; j += 4) R(g, i, j, 3, 3, (i + j) % 8 ? '#4a3a5a' : '#42324e');   // mút tiêu âm
    const dw = 12, dx = x + Math.floor((w - dw) / 2);
    R(g, dx - 1, top + 2, dw + 2, H0 - 2, '#1e1822'); glass(g, dx, top + 3, dw, H0 - 4, 0.35);
    const party = dark();
    if (party) { g.fillStyle = ['rgba(240, 90, 160, 0.35)', 'rgba(90, 180, 240, 0.35)', 'rgba(240, 210, 80, 0.35)'][Math.floor(t * 2) % 3]; g.fillRect(dx, top + 3, dw, H0 - 4); }
    if (L === 3) {                                                          // đèn sân khấu trên nóc
      const roof = base - H0;
      R(g, x + 2, roof + 2, w - 4, 1, '#5b5f6a');
      for (let i = 0; i < 4; i++) { const lx = x + 5 + i * Math.floor((w - 10) / 3), on = party && (Math.floor(t * 4) + i) % 2; R(g, lx, roof + 3, 3, 3, '#14161c'); R(g, lx + 1, roof + 4, 1, 1, on ? ['#f05a9a', '#5ab4f0', '#f0d050', '#6cc08b'][i] : '#5b5f6a'); }
    }
  }
  // bida: mini · bàn lỗ · bàn thi đấu có đèn treo
  function billiard(g, L, x, y, w, d, o) {
    const felt = L === 3 ? '#2a6a9a' : '#2f8a4a', wood = L === 3 ? '#3a1e14' : '#6a3a22';
    const h = L === 1 ? 7 : 9, by = y + d - 3 - (L === 1 ? 6 : 10);
    box(g, x + 1, by, w - 2, L === 1 ? 6 : 10, h, wood, null, { grain: 47 });
    const top = by - h, fd = L === 1 ? 6 : 10;
    R(g, x + 3, top + 1, w - 6, fd - 2, felt); R(g, x + 3, top + 1, w - 6, 1, mix(felt, [20, 30, 20], 0.3));
    for (const [px, py] of [[x + 3, top + 1], [x + w - 5, top + 1], [x + 3, top + fd - 3], [x + w - 5, top + fd - 3], [x + Math.floor(w / 2) - 1, top + 1], [x + Math.floor(w / 2) - 1, top + fd - 3]]) R(g, px, py, 2, 2, '#14161c');
    for (let i = 0; i < (L === 1 ? 4 : 9); i++) R(g, x + 8 + Math.floor(hash(i + 60) * (w - 16)), top + 2 + Math.floor(hash(i + 61) * (fd - 4)), 1, 1, BALL[i % BALL.length]);
    R(g, x + 5, top + Math.floor(fd / 2), 1, 1, '#ffffff');
    R(g, x + 6, top + fd - 1, Math.floor(w / 2), 1, '#c89a5a');                                                    // cơ
    if (L === 3) {                                                          // đèn treo dài
      R(g, x + 6, top - 12, w - 12, 3, '#2b2f3a'); R(g, x + 6, top - 12, w - 12, 1, '#5b5f6a');
      R(g, x + 10, top - 18, 1, 6, '#3a3e48'); R(g, x + w - 11, top - 18, 1, 6, '#3a3e48');
      g.fillStyle = 'rgba(255, 240, 200, 0.18)'; g.fillRect(x + 5, top - 9, w - 10, fd + 9);
    }
  }

  // ---------- Gym ----------
  function treadmill(g, L, x, y, w, d, o) {
    const t = o.t || 0, run = o.on;
    if (L === 1) {                                                          // xe đạp tập
      R(g, x + 3, y + d - 5, 10, 2, '#3a3e48');
      R(g, x + 7, y + 6, 2, d - 11, '#5b5f6a'); disc(g, x + 8, y + d - 9, 4, '#2b2f3a'); disc(g, x + 8, y + d - 9, 2, '#8a8f99');
      R(g, x + 4, y + 3, 8, 2, '#e5534b'); R(g, x + 5, y - 2, 6, 2, '#3a3e48'); R(g, x + 4, y - 3, 2, 2, '#5b5f6a'); R(g, x + 10, y - 3, 2, 2, '#5b5f6a');
      return;
    }
    const bw = L === 2 ? w - 4 : w - 10, bx = x + 2;
    box(g, bx, y + 6, bw, d - 10, 3, '#3a3e48');
    const top = y + 3;
    R(g, bx + 1, top + 2, bw - 2, d - 12, '#1a1a22');
    for (let j = 0; j < d - 12; j += 3) R(g, bx + 1, top + 2 + ((j + Math.floor(t * (run ? 20 : 0))) % (d - 12)), bw - 2, 1, '#2b2f3a');   // băng chạy
    R(g, bx, top - 8, 1, 10, '#8a8f99'); R(g, bx + bw - 1, top - 8, 1, 10, '#8a8f99');
    R(g, bx, top - 10, bw, 3, '#2b2f3a'); R(g, bx + 3, top - 10, bw - 6, 2, L === 3 ? '#3a6a9a' : '#5bb8f0');
    if (L === 3) {                                                          // màn hình lớn + quạt, kệ khăn
      R(g, bx + 1, top - 22, bw - 2, 12, '#14161c'); R(g, bx + 2, top - 21, bw - 4, 10, run ? '#3a8a5a' : '#1a1f2c');
      if (run) { R(g, bx + 3, top - 15, bw - 6, 1, '#e8e4d8'); R(g, bx + 4 + Math.floor(t * 4) % Math.max(2, bw - 10), top - 19, 3, 3, '#f2b705'); }
      R(g, x + w - 7, y + 2, 5, d - 6, '#e8e4dc'); R(g, x + w - 7, y + 4, 5, 3, '#5bb8f0'); R(g, x + w - 7, y + 9, 5, 3, '#f4f1ea');
    }
  }
  function dumbbell(g, x, y, c) { R(g, x, y, 6, 1, '#8a8f99'); R(g, x - 1, y - 1, 2, 3, c); R(g, x + 5, y - 1, 2, 3, c); }
  function weights(g, L, x, y, w, d) {
    if (L === 1) {                                                          // tạ tay trên thảm tập
      R(g, x + 1, y + 3, w - 2, d - 6, '#6a4ac8'); R(g, x + 1, y + 3, w - 2, 1, '#8a6ae8');
      dumbbell(g, x + 4, y + 7, '#2b2f3a'); dumbbell(g, x + 5, y + 10, '#2b2f3a');
      return;
    }
    if (L === 2) {                                                          // ghế tập + giàn tạ
      R(g, x + 3, y - 14, 2, 26, '#2b2f3a'); R(g, x + w - 5, y - 14, 2, 26, '#2b2f3a'); R(g, x + 2, y - 15, w - 4, 2, '#3a3e48');
      R(g, x + 2, y - 6, w - 4, 1, '#c9ced6'); R(g, x + 1, y - 8, 3, 5, '#14161c'); R(g, x + w - 4, y - 8, 3, 5, '#14161c');   // đòn tạ
      cushion(g, x + 9, y + 2, w - 18, 18, '#3a3e48');
      R(g, x + 10, y + 3, w - 20, 1, '#5b5f6a');
      for (let i = 0; i < 3; i++) R(g, x + w - 3, y + 14 + i * 4, 3, 3, '#5b5f6a');
      return;
    }
    // phòng gym riêng: gương cả bức tường + kệ tạ
    R(g, x + 1, y - 34, w - 2, 30, '#c9ced6'); R(g, x + 2, y - 33, w - 4, 28, '#cfe6ee'); glare(g, x + 2, y - 33, w - 4, 28, 0.25);
    for (let i = x + 2 + Math.floor((w - 4) / 3); i < x + w - 2; i += Math.floor((w - 4) / 3)) R(g, i, y - 33, 1, 28, '#b8bec6');
    box(g, x + 2, y + 6, w - 4, 6, 6, '#3a3e48');
    for (let i = 0; i < Math.floor((w - 8) / 7); i++) { const c = ['#2b2f3a', '#3a76b8', '#e5534b'][i % 3]; dumbbell(g, x + 4 + i * 7, y - 1, c); }
  }
  function sauna(g, L, x, y, w, d, o) {
    const cw = L === 1 ? w - 2 : w - 18, cx = x + 1, D0 = d - 14, H0 = 20, base = y + d - 2 - D0, top = base + D0 - H0;
    box(g, cx, base, cw, D0, H0, '#9a6a3a', '#b07a48', { grain: 53 });
    for (let i = cx + 3; i < cx + cw; i += 4) R(g, i, top + 1, 1, H0 - 2, '#8a5a32');                               // ván gỗ mặt trước
    const dx = cx + Math.floor(cw / 2) - 5;
    R(g, dx - 1, top + 2, 12, H0 - 2, '#6a4428'); glass(g, dx, top + 3, 10, H0 - 4, 0.3);
    if (o.t && Math.floor(o.t * 2) % 2) { g.fillStyle = 'rgba(255, 255, 255, 0.35)'; g.fillRect(dx + 2, top + 6, 6, 3); }   // hơi nước
    if (L === 2) {                                                          // bồn ngâm đá lạnh bên cạnh
      const bx = x + w - 16, by = y + d - 12;
      box(g, bx, by, 14, 10, 6, '#c9ced6');
      R(g, bx + 1, by - 5, 12, 8, '#8ad0f0');
      for (let i = 0; i < 4; i++) R(g, bx + 2 + i * 3, by - 3 + (i % 2), 2, 2, '#ffffff');
    }
  }

  IA.water = water;                                                       // hồ bơi vô cực (inside-art-vip.js) dùng chung
  Object.assign(IA.ART, {
    'v-boi':      { draw: pool, h: [0, 4, 2, 2] },
    'v-tieu':     { draw: scenery, h: [0, 10, 12, 14] },
    'v-choi':     { draw: playground, h: [0, 14, 18] },
    'gt-game':    { draw: gameStation, h: [0, 14, 30, 30, 10] },
    'gt-chieu':   { draw: projector, wall: true, wallBox: [null, [2, 26], [2, 30], [2, 34]] },
    'gt-bar':     { draw: bar, h: [0, 26, 34, 34] },
    'gt-karaoke': { draw: karaoke, h: [0, 20, 12, 12] },
    'gt-bida':    { draw: billiard, h: [0, 10, 12, 22] },
    'gym-chay':   { draw: treadmill, h: [0, 6, 12, 24] },
    'gym-ta':     { draw: weights, h: [0, 2, 16, 34] },
    'gym-xong':   { draw: sauna, h: [0, 4, 4] },
  });
})();
