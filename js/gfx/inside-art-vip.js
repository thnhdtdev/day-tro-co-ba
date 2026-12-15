// Hình biệt thự siêu VIP (Bước 7B) nhìn từ trên xuống xéo 3/4, cùng cách vẽ với js/gfx/inside-art.js (khối hộp, 5 tông viền theo màu).
//   Tầng hầm: tường bê tông (wallFace 'ham'), sàn hầm (roomFloor 'ham': bê tông · epoxy · đá mài LED), ô đậu + ô tô nhìn từ trên (bays),
//     dốc lên ngõ bên trái (hamRamp), hầm rượu (ham-ruou), góc rửa xe (ham-rua).
//   Giếng thang máy mỗi tầng: vách sau (liftWall: bảng số tầng), sàn đá + hố thang (liftFloor), cabin kính (tm-lift).
//   Sân thượng: hồ bơi vô cực (st-boi): mép trước tràn nước, đèn dưới nước ban đêm.
//   (x, y) = góc trên trái ô sàn của món, w × d = bề ngang × bề sâu (điểm).
(function () {
  const IA = DTC.InsideArt, { R, hash, mix, box, disc, ramp, glass } = IA;
  const hour = () => (DTC.Clock && (DTC.state || DTC.Clock.fake) ? DTC.Clock.hour : 10);
  const dark = () => { const h = hour(); return h >= 18.3 || h < 5.6; };
  const text = (g, s, x, y, c) => { g.font = '6px "VT323", monospace'; g.textBaseline = 'top'; g.textAlign = 'left'; g.fillStyle = c; g.fillText(s, x, y); };
  const stripe = (g, x, y, w, h, k) => { for (let i = 0; i < w; i++) R(g, x + i, y, 1, h, Math.floor((i + (k || 0)) / 3) % 2 ? '#2b2226' : '#f2c230'); };   // vạch vàng đen
  // tên tầng trên bảng thang máy: hầm H, trệt T, lầu 1, lầu 2
  const label = n => (n === 0 ? 'H' : n === 1 ? 'T' : String(n - 1));

  // ---------- Tầng hầm ----------
  function hamWall(g, x, y, w, h) {
    R(g, x, y, w, h, '#a9a6a0');
    for (let j = y + 10; j < y + h - 8; j += 10) R(g, x, j, w, 1, '#9a9790');                   // mạch cốp pha
    for (let i = x + 8; i < x + w; i += 16) for (let j = y + 5; j < y + h - 8; j += 10) R(g, i, j, 1, 1, '#7a7770');   // lỗ ti
    for (let i = 0; i < 4; i++) { const sx = x + Math.floor(hash(i + x) * (w - 10)); R(g, sx, y + 12 + i * 3, 6 + i, 2, 'rgba(90, 80, 70, 0.18)'); }   // vệt ố
    R(g, x, y + 2, w, 3, '#8a8f99'); R(g, x, y + 2, w, 1, '#c9ced6');                            // ống nước dọc trần
    R(g, x, y + 6, w, 2, '#c8443a'); R(g, x, y + 6, w, 1, '#e5736b');                            // ống chữa cháy đỏ
    for (let i = x + 20; i < x + w - 10; i += 64) { R(g, i, y + 10, 18, 3, '#e8ecef'); R(g, i + 1, y + 11, 16, 1, '#ffffff'); }   // đèn tuýp
    stripe(g, x, y + h - 8, w, 6);                                                               // vạch vàng đen chân tường
    // bảng HẦM XE, chữ P
    R(g, x + 74, y + 16, 34, 12, '#2a5aa8'); R(g, x + 74, y + 16, 34, 1, '#5a8ad8'); text(g, 'HẦM XE', x + 77, y + 17, '#ffffff');   // chừa chỗ tủ rượu sát tường trái
    R(g, x + 114, y + 16, 12, 12, '#2a5aa8'); text(g, 'P', x + 118, y + 17, '#ffffff');
  }
  function hamFloor(g, L, x0, y0, W, H) {
    if (L === 1) {                                                         // sơn epoxy xanh bóng
      R(g, x0, y0, W, H, '#4a8a7a');
      for (let i = 0; i < W * H / 40; i++) R(g, x0 + Math.floor(hash(i + 5) * W), y0 + Math.floor(hash(i + 71) * H), 1, 1, '#5a9a8a');
      g.fillStyle = 'rgba(255, 255, 255, 0.08)'; for (let i = 0; i < H; i++) { const xx = (i * 2) % W; g.fillRect(x0 + xx, y0 + i, 10, 1); }
      return;
    }
    if (L === 2) {                                                         // đá mài + đèn LED âm sàn
      R(g, x0, y0, W, H, '#c9c6c0');
      for (let i = 0; i < W * H / 6; i++) R(g, x0 + Math.floor(hash(i + 3) * W), y0 + Math.floor(hash(i + 91) * H), 1, 1, ['#8a8f99', '#e8e4dc', '#a89a80', '#f4f1ea'][i % 4]);
      for (let y = 0; y < H; y += 32) R(g, x0, y0 + y, W, 1, '#b8b4ac');
      const on = '#e8fbff';
      for (let x = 24; x < W; x += 64) { R(g, x0 + x, y0, 1, H, on); g.fillStyle = 'rgba(200, 240, 255, 0.25)'; g.fillRect(x0 + x - 1, y0, 3, H); }
      return;
    }
    R(g, x0, y0, W, H, '#8f8c86');                                         // bê tông trơn: vết nứt, vệt dầu
    for (let i = 0; i < W * H / 30; i++) R(g, x0 + Math.floor(hash(i + 7) * W), y0 + Math.floor(hash(i + 33) * H), 1, 1, i % 2 ? '#9d9a94' : '#827f79');
    for (let i = 0; i < 5; i++) { const cx = x0 + Math.floor(hash(i + 50) * W), cy = y0 + Math.floor(hash(i + 51) * H); for (let k = 0; k < 8; k++) R(g, cx + k, cy + Math.round(Math.sin(k + i) * 2), 1, 1, '#6d6a64'); }
    for (let i = 0; i < 3; i++) { const cx = x0 + 100 + Math.floor(hash(i + 60) * (W - 120)), cy = y0 + 20 + Math.floor(hash(i + 61) * 40); disc(g, cx, cy, 4, 'rgba(40, 36, 40, 0.25)'); }
  }
  // Ô đậu ô tô (B.n ô, mỗi ô B.w × B.d ô sàn), xe đậu đầu vô vách
  const CAR_C = ['#8aa0b8', '#8aa0b8', '#eeeff2', '#2b2f3a', '#1e2a48'];
  function bays(g, x0, y0, B, T, cars, t) {
    const bw = B.w * T, bd = B.d * T;
    for (let i = 0; i < B.n; i++) {
      const x = x0 + i * bw;
      R(g, x, y0, 2, bd, '#f4f1ea'); if (i === B.n - 1) R(g, x + bw - 2, y0, 2, bd, '#f4f1ea');
      R(g, x + 14, y0 + 8, bw - 28, 3, '#f2c230'); R(g, x + 14, y0 + 8, bw - 28, 1, '#fff0a0');   // gờ chặn bánh
      text(g, String(i + 1), x + bw / 2 - 2, y0 + bd - 12, 'rgba(244, 241, 234, 0.7)');
      if (cars[i] != null) carTop(g, x + 10, y0 + 14, bw - 20, bd - 26, CAR_C[cars[i]] || CAR_C[1], cars[i]);
    }
    R(g, x0, y0 + bd, B.n * bw, 1, '#f4f1ea');
    for (let x = x0 + 8; x < x0 + B.n * bw - 8; x += 24) { R(g, x, y0 + bd + 14, 10, 2, 'rgba(244, 241, 234, 0.55)'); }   // vạch lối đi
  }
  // Ô tô nhìn từ trên xéo: thân hộp, nóc kính tối, đuôi xe phía trước (đèn hậu, biển số)
  function carTop(g, x, y, w, d, c, i) {
    const h = i === 3 ? 18 : 14, k = ramp(c);
    g.fillStyle = 'rgba(20, 16, 28, 0.35)'; g.fillRect(x + 2, y + d - 1, w - 2, 3);
    for (const [wx, wy] of [[x - 1, y + 10], [x + w - 2, y + 10], [x - 1, y + d - 14], [x + w - 2, y + d - 14]]) R(g, wx, wy - h + 4, 3, 9, '#1a1820');   // bánh
    box(g, x, y + h, w, d - h, h, c);
    const top = y;                                                         // mặt trên (nóc + kính) từ top tới top + d - h
    R(g, x + 4, top + 6, w - 8, 9, mix('#2a3150', [255, 255, 255], 0.1)); R(g, x + 5, top + 7, 6, 1, 'rgba(255,255,255,0.5)');   // kính lái (đầu xe phía trong)
    R(g, x + 3, top + 15, w - 6, d - h - 26, k.lt); R(g, x + 3, top + 15, w - 6, 1, k.hi);               // nóc
    if (i >= 4) R(g, x + 8, top + 18, w - 16, d - h - 34, '#1a1e2a');                                // cửa sổ trời
    R(g, x + 4, top + d - h - 11, w - 8, 8, mix('#2a3150', [255, 255, 255], 0.06));                  // kính sau
    R(g, x - 2, top + 15, 2, 3, k.dk); R(g, x + w, top + 15, 2, 3, k.dk);                           // gương
    // đuôi xe (mặt trước khối): đèn hậu, biển số
    const fy = y + d - h;
    R(g, x + 2, fy + 3, 7, 3, '#c8443a'); R(g, x + w - 9, fy + 3, 7, 3, '#c8443a'); R(g, x + 3, fy + 3, 2, 1, '#ff8a7a'); R(g, x + w - 8, fy + 3, 2, 1, '#ff8a7a');
    R(g, x + w / 2 - 7, fy + h - 7, 14, 5, '#f4f1ea'); R(g, x + w / 2 - 6, fy + h - 6, 12, 1, '#3a3e48'); R(g, x + w / 2 - 6, fy + h - 4, 9, 1, '#3a3e48');
    if (i >= 2) R(g, x + w / 2 - 3, fy + 2, 6, 2, '#c9ced6');                                       // logo
  }
  // dốc lên ngõ (bên trái tầng hầm): rãnh chống trơn, cửa cuốn trên cùng, đèn
  function hamRamp(g, x, y, w, h, t) {
    R(g, x, y, w, h, '#5a5852');
    for (let j = y + 18; j < y + h; j += 5) R(g, x + 6, j, w - 12, 2, j % 10 ? '#6d6a64' : '#4a4842');
    R(g, x + 2, y + 18, 3, h - 18, '#f2c230'); R(g, x + w - 5, y + 18, 3, h - 18, '#f2c230');
    R(g, x, y, w, 18, '#3a3e48'); for (let j = y + 2; j < y + 16; j += 3) R(g, x + 2, j, w - 4, 2, '#8a8f99');   // cửa cuốn
    R(g, x + w / 2 - 3, y + 1, 6, 2, Math.floor(t * 2) % 2 ? '#f2c230' : '#8a6a10');                // đèn xoay báo xe ra vào
    text(g, '↑ Lên ngõ', x + 10, y + 26, '#f4f1ea');
  }

  // ---------- Giếng thang máy ----------
  function liftWall(g, x, y, w, h, has, n, floors, t) {
    R(g, x, y, w, h, has ? '#3a3e48' : '#a9a6a0');
    if (!has) {                                                            // giếng trống: ván che, dây cảnh báo
      for (let i = x + 2; i < x + w - 2; i += 7) { R(g, i, y + 8, 6, h - 12, '#c4a070'); R(g, i, y + 8, 6, 1, '#e0c090'); R(g, i + 5, y + 8, 1, h - 12, '#9a7a50'); }
      stripe(g, x, y + 18, w, 3, 1); stripe(g, x, y + h - 14, w, 3);
      return;
    }
    R(g, x + 3, y + 12, w - 6, h - 12, mix('#9fcfe2', [20, 30, 50], 0.35));    // vách kính sau, ray thang
    R(g, x + 6, y + 12, 1, h - 12, '#c9ced6'); R(g, x + w - 7, y + 12, 1, h - 12, '#c9ced6');
    glass(g, x + 3, y + 12, w - 6, h - 12, 0.25);
    R(g, x + 2, y + 2, w - 4, 8, '#1a1820');                                // bảng số tầng
    text(g, label(n), x + 6, y + 2, '#6af0a0');
    const up = floors.findIndex(f => f.n === n) < floors.length - 1;
    text(g, up ? '▲' : '▼', x + w - 12, y + 2, Math.floor(t * 2) % 2 ? '#6af0a0' : '#2a6a40');
  }
  function liftFloor(g, x, y, w, h, sh, has) {
    IA.floor(g, 4, x, y, w, h);                                            // sảnh thang: đá bóng
    R(g, x + 1, y, w - 2, sh, '#1a1820');                                    // hố thang
    if (!has) {
      for (let j = y + 4; j < y + sh - 2; j += 10) { R(g, x + 2, j, w - 4, 6, '#c4a070'); R(g, x + 2, j, w - 4, 1, '#e0c090'); }
      stripe(g, x + 1, y + sh - 3, w - 2, 3);
    }
  }
  // Cabin kính (tm-lift): sàn cabin, khung thép bốn góc, vách kính trong, cửa trước có khe giữa
  function cabin(g, L, x, y, w, d, o) {
    const cx = x + 3, cw = w - 6, cy = y + 14, cd = d - 22, H = 34;
    R(g, cx, cy, cw, cd, '#e8e4dc'); for (let j = cy + 4; j < cy + cd; j += 8) R(g, cx, j, cw, 1, '#d4cfc4');   // sàn cabin
    R(g, cx, cy - H, cw, H, mix('#9fcfe2', [30, 40, 60], 0.25));            // vách sau
    glass(g, cx, cy - H, cw, H, 0.2);
    R(g, cx + 2, cy - 22, 1, 10, '#c9ced6'); R(g, cx + 2, cy - 12, cw - 4, 1, '#c9ced6');                  // tay vịn
    for (const px of [cx, cx + cw - 2]) { R(g, px, cy - H, 2, H + cd, '#5b5f6a'); R(g, px, cy - H, 1, H + cd, '#8a8f99'); }   // trụ thép
    R(g, cx, cy - H - 2, cw, 3, '#5b5f6a'); R(g, cx, cy - H - 2, cw, 1, '#c9ced6');                          // nóc
    R(g, cx + 4, cy - H + 1, cw - 8, 1, dark() ? '#fff4c8' : '#e8ecef');                                   // đèn trần
    // vách trước (cửa kính lùa): mờ hơn để thấy trong
    g.fillStyle = 'rgba(190, 230, 245, 0.28)'; g.fillRect(cx, cy + cd - H, cw, H);
    R(g, cx + Math.floor(cw / 2), cy + cd - H, 1, H, '#8a8f99');
    R(g, cx, cy + cd - 1, cw, 2, '#5b5f6a');
    g.fillStyle = 'rgba(255, 255, 255, 0.5)'; for (let i = 0; i < 8; i++) g.fillRect(cx + 3 + i, cy + cd - 6 - i, 1, 1);
  }

  // ---------- Hồ bơi vô cực ----------
  function infinity(g, L, x, y, w, d, o) {
    const t = o.t || 0, lit = dark();
    g.fillStyle = 'rgba(20, 16, 28, 0.2)'; g.fillRect(x + 2, y + d, w - 2, 2);
    R(g, x, y, w, d - 4, '#3a3e48'); R(g, x, y, w, 1, '#6d727c');                         // thành đá granite (sau, hai bên)
    R(g, x + 1, y + 1, w - 2, 3, '#5a6070');
    const ix = x + 4, iy = y + 4, iw = w - 8, ih = d - 9;
    IA.water(g, ix, iy, iw, ih, t, true, lit);
    g.fillStyle = 'rgba(255, 180, 120, ' + (hour() >= 16.5 && hour() < 18.5 ? 0.25 : 0) + ')'; g.fillRect(ix, iy + 3, iw, ih - 3);   // hoàng hôn soi xuống
    if (lit) for (let i = 0; i < 4; i++) { const lx = ix + 10 + i * Math.floor((iw - 20) / 3); R(g, lx, iy + 4, 4, 1, '#e8fbff'); g.fillStyle = 'rgba(160, 240, 255, 0.25)'; g.fillRect(lx - 3, iy + 2, 10, 6); }
    // mép vô cực phía trước: nước tràn qua, máng hứng
    for (let i = 0; i < iw; i++) R(g, ix + i, iy + ih, 1, 2, (i + Math.floor(t * 10)) % 6 < 3 ? '#8ad8f8' : '#e8fbff');
    R(g, x, y + d - 4, w, 4, '#2a2e38'); R(g, x, y + d - 4, w, 1, '#5a8ab0');
    for (let i = x + 2; i < x + w - 2; i += 3) R(g, i, y + d - 3, 1, 2, (i + Math.floor(t * 8)) % 9 < 3 ? '#5ab8e8' : '#3a6a90');
    // phao hồng hạc trôi
    const fx = ix + 18 + Math.round((Math.sin(t * 0.3) * 0.5 + 0.5) * (iw - 40)), fy = iy + Math.floor(ih / 2) + Math.round(Math.sin(t * 0.7) * 2);
    disc(g, fx, fy, 4, '#f28bc0'); disc(g, fx, fy, 2, mix('#2a8cc8', [255, 255, 255], 0.1)); R(g, fx + 3, fy - 6, 2, 5, '#f28bc0'); R(g, fx + 4, fy - 7, 3, 2, '#f28bc0'); R(g, fx + 6, fy - 6, 1, 1, '#2b2226');
    // bậc xuống hồ bên trái
    for (let k = 0; k < 3; k++) R(g, ix + 1, iy + 4 + k * 3, 10 - k * 2, 2, mix('#e8e4dc', [40, 120, 180], 0.2 + k * 0.2));
  }

  // ---------- Hầm rượu, góc rửa xe ----------
  function wine(g, L, x, y, w, d) {
    if (L === 1) {                                                         // kệ rượu gỗ: ô chéo, chai nằm
      box(g, x + 1, y + d - 2, w - 2, 6, 28, '#8a5a34', null, { grain: 13 });
      const fy = y + d - 30;
      for (let j = 0; j < 4; j++) for (let i = 0; i < Math.floor((w - 6) / 5); i++) {
        const bx = x + 3 + i * 5, by = fy + 3 + j * 6;
        R(g, bx, by, 4, 4, '#4a2a1a'); if (hash(i + j * 9) > 0.25) { disc(g, bx + 2, by + 2, 1, ['#4a1a2a', '#2a3a1a', '#6a2a2a'][(i + j) % 3]); R(g, bx + 1, by + 1, 1, 1, '#c9a070'); }
      }
      return;
    }
    // tủ rượu kính giữ nhiệt: thân đen, cửa kính, đèn xanh trong, kệ chai
    box(g, x + 1, y + d - 2, w - 2, 6, 34, '#2b2f3a');
    const fx = x + 3, fy = y + d - 34, fw = w - 6, fh = 30;
    R(g, fx, fy, fw, fh, '#1a2a3a'); g.fillStyle = 'rgba(120, 200, 255, 0.25)'; g.fillRect(fx, fy, fw, fh);
    for (let j = 0; j < 5; j++) { R(g, fx, fy + 4 + j * 6, fw, 1, '#8a8f99'); for (let i = 0; i < Math.floor(fw / 4); i++) R(g, fx + 1 + i * 4, fy + 1 + j * 6, 2, 3, ['#6a1a2a', '#e8d8a0', '#3a1a2a'][(i + j) % 3]); }
    for (let k = 0; k < Math.floor(fw / 32) + 1; k++) R(g, fx + 15 + k * 32, fy, 1, fh, '#3a3e48');
    glass(g, fx, fy, fw, fh, 0.15);
    R(g, fx + 2, fy + fh - 4, 8, 2, '#1a1820'); text(g, '12°', fx + 2, fy + fh - 7, '#6af0a0');
  }
  function washCar(g, L, x, y, w, d) {
    if (L === 1) {                                                         // xô + vòi cuộn
      IA.cyl(g, x + 5, y + 10, 4, 6, '#3a76b8', '#5a96d8'); R(g, x + 3, y + 3, 5, 2, '#f4f1ea');
      disc(g, x + 12, y + 9, 4, '#3a8a4a'); disc(g, x + 12, y + 9, 2, '#8f8c86'); R(g, x + 12, y + 3, 1, 4, '#3a8a4a');
      return;
    }
    // máy rửa xe áp lực (đỏ vàng, bánh xe) + kệ đồ chăm xe sát vách
    box(g, x + 2, y + 10, 12, 6, 12, '#e5534b'); R(g, x + 4, y - 1, 8, 2, '#f2c230');
    disc(g, x + 4, y + 15, 2, '#1a1820'); disc(g, x + 12, y + 15, 2, '#1a1820');
    for (let k = 0; k < 10; k++) R(g, x + 14 + k, y + 4 + Math.round(Math.sin(k * 0.8) * 2), 1, 1, '#2b2226');          // ống
    box(g, x + 18, y + 6, w - 20, 4, 14, '#c9ced6');
    for (let i = 0; i < 3; i++) R(g, x + 20 + i * 4, y - 6, 3, 5, ['#3a76b8', '#f2c230', '#6cc08b'][i]);                // chai dung dịch
  }

  IA.liftWall = liftWall; IA.liftFloor = liftFloor; IA.bays = bays; IA.hamRamp = hamRamp; IA.carTop = carTop;
  // tường hầm, sàn hầm (gói thêm vào hàm cũ)
  const wallFace0 = IA.wallFace;
  IA.wallFace = function (g, kind, tier, x, y, w, h) { if (kind === 'ham') return hamWall(g, x, y, w, h); wallFace0(g, kind, tier, x, y, w, h); };
  const roomFloor0 = IA.roomFloor;
  IA.roomFloor = function (g, room, L, x0, y0, W, H) { if (room === 'ham') return hamFloor(g, L, x0, y0, W, H); roomFloor0(g, room, L, x0, y0, W, H); };

  Object.assign(IA.ART, {
    'st-boi':   { draw: infinity, h: [0, 2] },
    'tm-lift':  { draw: cabin, h: [0, 36] },
    'ham-ruou': { draw: wine, h: [0, 30, 34] },
    'ham-rua':  { draw: washCar, h: [0, 8, 16] },
  });
})();
