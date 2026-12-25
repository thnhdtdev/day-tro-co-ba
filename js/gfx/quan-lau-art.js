// Hình lầu ở ghép trên quán cơm KCN (data/quan.js com.lau, js/systems/quan-lau.js). js/gfx/quan-lau-scene.js dùng khi xem lầu.
//   room(lv)          : canvas lầu vẽ sẵn 408×206 theo cấp nâng cấp lv { tam, mat, tu, giat, wifi } (Bước 2) (tường sau sơn xanh nhạt có vệt ố, cửa sổ song sắt, đèn tuýp, bảng NỘI QUY, ổ điện;
//                       nhà tắm góc trái (gạch men, lu nước, xô gáo, bồn cầu ngồi xổm, gương), giếng cầu thang tường phải,
//                       chiếu giữa phòng, quạt đứng, kệ dép; tường trước có hai cửa ra ban công, ban công lan can sắt)
//   bunk(g, x, y, beds, o) : giường tầng sắt (chân ở y), beds [dưới, trên]: null | { look, sleep, blanket, bag }; người ngủ nằm, đắp chăn;
//                            o { nem (cấp nệm), rem (cấp rèm), night (đèn đọc sách) }
//   upPreview(id, lv)      : hình nhỏ món nâng cấp lầu (bảng quán tab Lầu) · standFan(g, x, y, t) quạt đứng · live(g, lv, t) cánh quạt treo, gió máy lạnh, đèn wifi
//   lying(g, look, x, y)   : người nằm ngửa, đầu ở x (bên trái), giữa đầu ở y
//   clothes(g, list, t)    : dây phơi trên ban công, list [màu áo]
//   stairsDoor(g, st)      : cửa cầu thang lên lầu trên tường sau trong quán (st 1 đang sửa, 2 đã xong; js/gfx/quan-art.js room gọi)
//   preview()              : hình nhỏ cho bảng Nâng cấp
// Toạ độ: tường sau y 6–38; sàn 38–180; tường trước 180–186 (cửa ra ban công); ban công 186–206.
(function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const TEXT = '"VT323", monospace';
  const W = 408, H = 206, FY = 38, FRONT = 180, BAL = 186;
  const hash = n => { const x = Math.sin(n * 91.7) * 43758.5453; return x - Math.floor(x); };
  const K = () => DTC.CafeArt.kit;
  const L = () => DTC.data.quan.com.lau;
  const IRON = ['#1e2c3c', '#2c4258', '#3d5c7a', '#5a7e9e', '#8ab0cc'];      // sắt sơn xanh giường tầng
  const BLANKET = [['#c8443a', '#e5734b', '#f4f1ea'], ['#3d6fa8', '#6a98cc', '#f4f1ea'], ['#4f9a80', '#7cc0a4', '#f4f1ea'], ['#8a5aa0', '#b48ac4', '#f4f1ea'], ['#d89a3a', '#f2c46a', '#fff4d8']];

  // ---------- Tường sau ----------
  function back(g) {
    R(g, 0, 0, W, 6, '#3a2c28');
    R(g, 4, 6, W - 8, FY - 6, '#cfe0d8'); R(g, 4, 6, W - 8, 2, '#e2eee8');
    for (const [x, y, w, h] of [[110, 24, 14, 8], [214, 9, 8, 12], [300, 26, 18, 6], [180, 30, 9, 4]]) { R(g, x, y, w, h, '#b8ccc0'); R(g, x + 2, y + 1, w - 4, h - 2, '#adc2b6'); }   // vệt ố
    R(g, 4, FY - 6, W - 8, 6, '#8aa69a'); R(g, 4, FY - 6, W - 8, 1, '#a8c2b6');                   // chân tường sơn sậm
    const k = K();
    // hai cửa sổ song sắt
    for (const x of [148, 252]) {
      k.box(g, x, 10, 26, 15, k.PW, { noHi: true });
      R(g, x, 10, 26, 15, '#bcdce6'); R(g, x, 10, 26, 2, '#d8eef4'); R(g, x, 19, 26, 6, '#9ccbd6');
      for (let tx = x + 1; tx < x + 25; tx += 6) R(g, tx, 16 - Math.floor(hash(tx) * 3), 5, 3, '#8a9aa6');   // mái nhà xưởng xa
      for (let kx = x + 3; kx < x + 26; kx += 4) R(g, kx, 10, 1, 15, k.PM[1]);
      R(g, x + 2, 11, 6, 1, '#ffffff');
      k.slab(g, x - 2, 25, 30, 1, 2, k.PW, { legs: 0, shadow: false });
    }
    // đèn tuýp
    for (const x of [108, 214, 318]) { R(g, x - 1, 6, 24, 4, '#8a8478'); R(g, x, 7, 22, 2, '#f8f6f0'); }
    // bảng NỘI QUY
    k.box(g, 84, 10, 20, 15, k.PWH, { noHi: true }); R(g, 84, 10, 20, 4, '#c8443a');
    g.font = '5px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#fff4d8'; g.fillText('NỘI QUY', 94, 13.5);
    for (let y = 16; y < 24; y += 2) R(g, 86, y, 14 - (y % 4) * 2, 1, '#8a7a6a');
    // đồng hồ, lịch
    R(g, 230, 12, 8, 8, '#3a2a22'); R(g, 231, 13, 6, 6, '#f4f1ea'); R(g, 234, 14, 1, 3, '#3a2a22'); R(g, 234, 16, 2, 1, '#c8443a');
    k.box(g, 290, 11, 10, 13, k.PWH, { noHi: true }); R(g, 290, 11, 10, 4, '#c8443a'); R(g, 292, 17, 6, 1, '#8a7a6a'); R(g, 292, 20, 5, 1, '#8a7a6a');
    // ổ điện dài chạy dọc tường, dây sạc thòng xuống từng giường
    R(g, 80, 27, 290, 1, '#f4f1ea'); R(g, 80, 28, 290, 1, '#c8c2b6');
    for (const sl of L().slots) if (sl.y < 100) { const x = sl.x; R(g, x + 16, 26, 7, 3, '#f8f6f0'); R(g, x + 17, 27, 1, 1, '#3a3a40'); R(g, x + 20, 27, 1, 1, '#3a3a40'); }
  }

  // ---------- Sàn ----------
  function floor(g) {
    for (let y = FY; y < FRONT; y += 8) for (let x = 4; x < W - 4; x += 8) {                    // gạch bông cũ đỏ
      const c = ((x >> 3) + (y >> 3)) % 2;
      R(g, x, y, 8, 8, c ? '#c9a48a' : '#be987c'); R(g, x + 3, y + 3, 2, 2, c ? '#a87c62' : '#b08a6e'); R(g, x, y, 8, 1, '#b08a70');
    }
    R(g, 4, FY, W - 8, 1, '#8a6a52');
    for (const [x, y] of [[96, 150], [300, 60], [200, 168], [340, 140]]) R(g, x, y, 5, 1, '#a07a60');   // gạch nứt
  }

  function toilet(g, x, y) {
    R(g, x - 1, y - 1, 14, 20, '#8a8478'); R(g, x, y, 12, 6, '#f8f6f0'); R(g, x, y, 12, 1, '#ffffff');   // két nước
    R(g, x + 1, y + 6, 10, 11, '#f8f6f0'); R(g, x + 3, y + 8, 6, 7, '#d8e8f0'); R(g, x + 4, y + 9, 4, 5, '#a8c8d8');
    R(g, x + 5, y + 1, 2, 1, '#c8c2b6');
  }
  // ---------- Nhà tắm góc trái ----------
  function bath(g, lv = 0) {
    const [bx, by, bw, bh] = L().bath, k = K();
    R(g, bx, 6, bw, FY - 6, '#e8f0f4');                                                         // tường gạch men trong nhà tắm
    for (let x = bx; x < bx + bw; x += 6) R(g, x, 6, 1, FY - 6, '#c8d8e0');
    for (let y = 12; y < FY; y += 6) R(g, bx, y, bw, 1, '#c8d8e0');
    for (let y = by; y < by + bh; y += 5) for (let x = bx; x < bx + bw; x += 5) { R(g, x, y, 5, 5, ((x + y) / 5) % 2 ? '#a8c8d8' : '#9cbccc'); R(g, x, y, 5, 1, '#88a8b8'); }   // gạch nhỏ
    // vòi sen, gương, kệ xà bông
    R(g, 46, 10, 2, 14, k.PM[1]); R(g, 43, 9, 8, 3, k.PM[2]); R(g, 43, 9, 8, 1, k.PM[3]);
    k.box(g, 12, 11, 14, 11, k.PM, { noHi: true }); R(g, 13, 12, 12, 9, '#cfe8f0'); R(g, 14, 13, 3, 1, '#ffffff'); R(g, 15, 14, 1, 3, '#ffffff');
    R(g, 13, 24, 12, 2, k.PWH[2]); R(g, 15, 23, 3, 1, '#f2d36b'); R(g, 20, 22, 2, 2, '#6aa65a');
    if (lv === 0) {                                                                             // lu nước, xô gáo, bồn cầu ngồi xổm
      k.shadow(g, 52, 62, 14);
      R(g, 52, 42, 14, 20, '#3a5a7a'); R(g, 53, 43, 12, 18, '#4f7aa0'); R(g, 53, 43, 12, 3, '#7aa8c8'); R(g, 55, 44, 8, 1, '#a8d0e8');
      R(g, 34, 80, 12, 10, '#1e5a9a'); R(g, 35, 81, 10, 8, '#3d82c8'); R(g, 35, 81, 10, 2, '#9ad0f0'); R(g, 44, 79, 6, 2, '#e5734b'); R(g, 48, 78, 2, 3, '#e5734b');
      R(g, 10, 60, 16, 10, '#c8c2b6'); R(g, 11, 61, 14, 8, '#f8f6f0'); R(g, 14, 63, 8, 4, '#d8d4cc'); R(g, 16, 64, 4, 2, '#a8c8d8');
    } else {
      toilet(g, 12, 56);                                                                        // bồn cầu bệt, vòi sen có rèm, xô nhỏ
      R(g, 40, 40, 1, 40, '#8a9aa6'); for (let yy = 42; yy < 80; yy += 4) R(g, 41, yy, 3, 3, yy % 8 ? '#9ad0e8' : '#c8e4f0');   // rèm tắm
      R(g, 52, 84, 10, 8, '#1e5a9a'); R(g, 53, 85, 8, 6, '#3d82c8'); R(g, 53, 85, 8, 2, '#9ad0f0');
      R(g, 56, 56, 8, 8, '#88a8b8'); R(g, 57, 57, 6, 6, '#6a8a9a'); for (let xx = 58; xx < 63; xx += 2) R(g, xx, 58, 1, 4, '#3a4a54');   // lỗ thoát nước
    }
    if (lv >= 2) {                                                                              // vách chia hai buồng, máy nước nóng, quạt hút
      R(g, 34, 30, 3, 82, '#5a4a44'); R(g, 35, 30, 1, 82, '#8a7a70');
      k.box(g, 52, 9, 12, 14, k.PWH); R(g, 54, 12, 3, 2, '#e5534b'); R(g, 58, 12, 2, 2, '#6aa65a'); R(g, 56, 23, 1, 3, k.PM[1]);
      R(g, 28, 8, 8, 8, '#5a5a62'); R(g, 29, 9, 6, 6, '#8a8a96'); for (let i = 0; i < 3; i++) R(g, 29, 10 + i * 2, 6, 1, '#3a3a40');
      R(g, 16, 44, 2, 6, k.PM[1]); R(g, 14, 43, 6, 2, k.PM[2]);                                // vòi sen buồng hai
    }
    // vách phải, vách trước (có cửa nhựa)
    R(g, bx + bw, 30, 4, by + bh - 30, '#5a4a44'); R(g, bx + bw + 1, 30, 2, by + bh - 30, '#8a7a70');
    const fy = by + bh;
    R(g, bx, fy - 2, bw + 4, 2, '#5a4a44');
    R(g, bx, fy, bw + 4, 10, '#d8e4dc'); R(g, bx, fy, bw + 4, 1, '#eef4f0'); R(g, bx, fy + 9, bw + 4, 1, '#a8b8b0');
    const DOOR = ['#6a6050', '#a89a80', '#d8ccb0', '#e8dcc0', '#f4ead0'];
    k.box(g, 40, fy - 1, 18, 11, DOOR, { noHi: true }); R(g, 54, fy + 4, 2, 2, k.PM[1]);   // cửa nhựa
    if (lv >= 2) { k.box(g, 12, fy - 1, 16, 11, DOOR, { noHi: true }); R(g, 24, fy + 4, 2, 2, k.PM[1]); }
    g.font = '5px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#5a7a6a'; g.fillText('WC', lv >= 2 ? 66 : 23, fy + 7);
  }

  // ---------- Cầu thang (giếng dọc tường phải; bậc trên cùng ở phía trước) ----------
  function stairs(g) {
    const x = 374, y0 = FY + 2, y1 = 112, k = K();
    R(g, x - 2, y0, W - 4 - x + 2, y1 - y0 + 2, '#2a2024');
    const n = 9;
    for (let i = 0; i < n; i++) {                                                               // bậc tối dần xuống dưới (về phía sau)
      const y = y1 - (i + 1) * (y1 - y0) / n, t = i / n;
      const c = ['#d8c0a0', '#c4ac8c', '#ae9678', '#968064', '#7e6a52', '#685644', '#544638', '#42382e', '#342c26'][i];
      R(g, x, y, W - 4 - x, (y1 - y0) / n - 1, c); R(g, x, y, W - 4 - x, 1, t < 0.5 ? '#ecd8bc' : '#8a7660');
    }
    R(g, x - 4, y0, 3, y1 - y0 + 4, IRON[0]); R(g, x - 3, y0, 1, y1 - y0 + 4, IRON[3]);          // lan can sắt
    for (let y = y0 + 4; y < y1; y += 6) R(g, x - 4, y, 3, 1, IRON[2]);
    R(g, x - 6, y1 + 1, W - 4 - x + 6, 3, '#8a6a52'); R(g, x - 6, y1 + 1, W - 4 - x + 6, 1, '#b08a6a');   // bậu đầu cầu thang
    // kệ dép trước cầu thang
    k.shadow(g, 334, 122, 18);
    k.slab(g, 334, 112, 18, 6, 4, k.PW, { legs: 0, shadow: false });
    for (let i = 0; i < 4; i++) { const c = ['#3d6fa8', '#c8443a', '#2a2a30', '#f2994a'][i]; R(g, 336 + i * 4, 113, 3, 4, c); R(g, 336 + i * 4, 113, 3, 1, '#ffffff'); }
  }

  // ---------- Chiếu giữa phòng, quạt đứng, phích nước ----------
  function mat(g) {
    const [x, y, w, h] = L().mat;
    R(g, x - 1, y - 1, w + 2, h + 2, '#8a6a3a');
    R(g, x, y, w, h, '#e2c88a');
    for (let yy = y + 1; yy < y + h; yy += 2) R(g, x, yy, w, 1, '#d4b878');
    for (let xx = x + 6; xx < x + w; xx += 12) R(g, xx, y, 1, h, '#c8a868');
    R(g, x, y + 4, w, 2, '#c8443a'); R(g, x, y + h - 6, w, 2, '#3d6fa8');                         // viền chiếu hai màu
    const k = K();
    k.box(g, x + w - 20, y + 9, 7, 12, ['#8a2f2a', '#c8443a', '#e5534b', '#f06a5a', '#ffb0a0']); R(g, x + w - 19, y + 8, 5, 2, k.PM[2]);   // phích nước
    R(g, x + w - 10, y + 16, 4, 4, '#f8f6f0'); R(g, x + w - 10, y + 16, 4, 1, '#ffffff');         // ly
  }
  function fan(g, x, y) {
    const k = K();
    k.shadow(g, x - 6, y + 1, 12);
    R(g, x - 5, y - 2, 10, 3, k.PK[1]); R(g, x - 1, y - 18, 2, 16, k.PM[1]);
    R(g, x - 7, y - 30, 14, 13, k.PM[0]); R(g, x - 6, y - 29, 12, 11, '#9ad0e8'); R(g, x - 1, y - 25, 2, 2, k.PK[2]);
  }

  // ---------- Tường trước, ban công ----------
  function front(g) {
    const D = L();
    R(g, 0, FRONT, W, BAL - FRONT, '#5a4a44'); R(g, 0, FRONT, W, 1, '#8a7a70');
    for (const [dx] of D.doors) { R(g, dx - 12, FRONT, 24, BAL - FRONT, '#b8a088'); R(g, dx - 12, FRONT, 24, 1, '#d0b8a0'); R(g, dx - 13, FRONT, 1, BAL - FRONT, '#3a2a22'); R(g, dx + 12, FRONT, 1, BAL - FRONT, '#3a2a22'); }
    for (let x = 4; x < W - 4; x += 8) { R(g, x, BAL, 8, 14, (x >> 3) % 2 ? '#b8b0a4' : '#aca498'); R(g, x, BAL, 8, 1, '#9a9286'); }   // sàn ban công
    R(g, 0, BAL, 4, H - BAL, '#4a3b36'); R(g, W - 4, BAL, 4, H - BAL, '#4a3b36');
    // lan can sắt: tay vịn, song đứng
    R(g, 4, BAL + 12, W - 8, 2, IRON[1]); R(g, 4, BAL + 12, W - 8, 1, IRON[4]);
    for (let x = 6; x < W - 4; x += 5) R(g, x, BAL + 14, 1, H - BAL - 14, IRON[2]);
    R(g, 4, H - 2, W - 8, 2, IRON[0]);
    // cọc dây phơi
    for (const x of [12, 394]) { R(g, x, BAL - 6, 2, 20, '#6a6a72'); R(g, x, BAL - 6, 1, 20, '#9a9aa4'); }
    R(g, 13, BAL - 5, 382, 1, '#d8d4cc');
    // chậu cây nhỏ góc ban công
    R(g, 380, BAL + 5, 8, 6, '#b0603a'); R(g, 379, BAL + 4, 10, 2, '#c87a4a'); R(g, 381, BAL, 2, 4, '#4f8a4a'); R(g, 384, BAL - 2, 3, 6, '#6aa65a'); R(g, 386, BAL + 1, 2, 3, '#4f8a4a');
  }

  // ---------- Đồ theo cấp: quạt treo, máy lạnh, cục wifi, kệ / tủ khoá, máy giặt ----------
  const WALL_FANS = [112, 208, 304], ACS = [118, 300], ROUTERS = [[244, 18], [76, 18]], SHELF = [358, 154];
  function wallFan(g, x, y) { R(g, x - 5, y - 5, 10, 10, '#5a5a62'); R(g, x - 4, y - 4, 8, 8, '#c8ccd4'); R(g, x - 1, y - 1, 2, 2, '#3a3a40'); R(g, x - 1, y + 5, 2, 3, '#5a5a62'); }
  function ac(g, x, y) { const k = K(); k.box(g, x, y, 26, 9, k.PWH); R(g, x + 2, y + 6, 22, 2, '#a8a29a'); R(g, x + 20, y + 2, 2, 1, '#6aa65a'); }
  function router(g, x, y) { R(g, x - 1, y - 1, 12, 6, '#1a1a20'); R(g, x, y, 10, 4, '#2a2a32'); R(g, x + 1, y - 6, 1, 5, '#2a2a32'); R(g, x + 8, y - 6, 1, 5, '#2a2a32'); }
  function shelf(g, lv) {                                                                       // góc phải sát tường trước, dưới cầu thang
    const k = K(), x = SHELF[0], y0 = SHELF[1];
    if (lv === 1) {
      k.shadow(g, x - 1, y0 + 25, 44);
      for (let i = 0; i < 3; i++) { const y = y0 + 1 + i * 11; R(g, x, y, 42, 2, IRON[2]); R(g, x, y, 42, 1, IRON[4]); if (i < 2) for (let j = 0; j < 6; j++) R(g, x + 1 + j * 7, y + 6, 6, 5, ['#3d6fa8', '#c8443a', '#4f9a80', '#d89a3a', '#8a5aa0'][(i + j) % 5]); }
      R(g, x, y0, 1, 26, IRON[1]); R(g, x + 41, y0, 1, 26, IRON[1]);
    } else if (lv >= 2) {
      k.shadow(g, x - 1, y0 + 25, 46);
      for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) {
        const lx = x + j * 11, ly = y0 + i * 13;
        k.box(g, lx, ly, 10, 12, ['#3a4450', '#5a6878', '#7a8a9c', '#9aaabc', '#c8d4e0'], { noHi: true });
        R(g, lx + 2, ly + 2, 6, 1, '#4a5868'); R(g, lx + 2, ly + 4, 6, 1, '#4a5868'); R(g, lx + 7, ly + 7, 1, 2, '#f2d36b');   // khe gió, ổ khoá
      }
    }
  }
  function washer(g, x, y, dryer) {
    const k = K();
    k.box(g, x, y, 14, 12, k.PWH); R(g, x + 3, y + 3, 8, 7, '#8a9aa6'); R(g, x + 4, y + 4, 6, 5, '#bcdce6'); R(g, x + 2, y + 1, 4, 1, '#3d6fa8');
    if (dryer) { k.box(g, x + 16, y, 14, 12, k.PWH); R(g, x + 19, y + 3, 8, 7, '#6a7078'); R(g, x + 20, y + 4, 6, 5, '#2a2a32'); R(g, x + 18, y + 1, 4, 1, '#e5534b'); }
  }
  function rack(g) {                                                                            // giàn phơi inox trên ban công
    R(g, 150, BAL - 6, 120, 1, PMc(3)); R(g, 150, BAL - 2, 120, 1, PMc(2));
    for (const x of [150, 210, 269]) { R(g, x, BAL - 6, 1, 18, PMc(2)); R(g, x - 2, BAL + 11, 5, 1, PMc(1)); }
  }
  const PMc = i => K().PM[i];

  const roomCache = {};
  function room(lv = {}) {
    const key = [lv.tam, lv.mat, lv.tu, lv.giat, lv.wifi].join(',');
    if (roomCache[key]) return roomCache[key];
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    R(g, 0, 0, W, H, '#2b2228');
    floor(g); back(g);
    R(g, 0, 6, 4, FRONT, '#4a3b36'); R(g, W - 4, 6, 4, FRONT, '#4a3b36');
    bath(g, lv.tam || 0); stairs(g); mat(g);
    if (lv.mat === 1) for (const x of WALL_FANS) wallFan(g, x, 14);
    if (lv.mat >= 2) for (const x of ACS) ac(g, x, 9);
    if (lv.wifi >= 1) router(g, ROUTERS[0][0], ROUTERS[0][1]);
    if (lv.wifi >= 2) router(g, ROUTERS[1][0], ROUTERS[1][1]);
    shelf(g, lv.tu || 0);
    front(g);
    if (lv.giat >= 2) rack(g);
    if (lv.giat >= 1) washer(g, 30, BAL + 1, lv.giat >= 2);
    roomCache[key] = c;
    return c;
  }
  // Thứ động: cánh quạt treo quay, gió máy lạnh, đèn wifi nháy
  function live(g, lv, t) {
    if (lv.mat === 1) for (const x of WALL_FANS) { if (x === lv.fanOff) continue; const a = Math.floor(t * 12) % 2; R(g, x - (a ? 3 : 0), 13 - (a ? 0 : 3), a ? 6 : 1, a ? 1 : 6, '#3a3a40'); }
    if (lv.mat >= 2) for (const x of ACS) for (let i = 0; i < 3; i++) { const p = (t * 0.7 + i / 3) % 1; g.globalAlpha = 0.35 * (1 - p); R(g, x + 4 + i * 7, 19 + p * 10, 4, 1, '#cfefff'); g.globalAlpha = 1; }
    const blink = Math.floor(t * 3) % 2;
    for (let i = 0; i < Math.min(2, lv.wifi || 0); i++) { const [x, y] = ROUTERS[i]; R(g, x + 2, y + 1, 1, 1, '#6aff8a'); R(g, x + 5, y + 1, 1, 1, blink ? '#6aff8a' : '#2a6a3a'); R(g, x + 7, y + 1, 1, 1, blink ? '#2a6a3a' : '#ffd166'); }
  }
  function standFan(g, x, y, t) { fan(g, x, y); const a = Math.floor(t * 14) % 2; R(g, x - (a ? 4 : 0), y - 24 - (a ? 0 : 4), a ? 9 : 1, a ? 1 : 9, '#3a5a7a'); }

  // ---------- Người nằm ngủ ----------
  const lieCv = document.createElement('canvas'); lieCv.width = 20; lieCv.height = 20;
  function lying(g, look, x, y, mood = 'ngu') {
    const spr = DTC.Sprites.get(look, 'down', 0, mood, look.gear && look.gear.length ? look.gear : null);   // ngủ thì tháo khẩu trang, mũ
    g.save();
    g.translate(Math.round(x), Math.round(y));
    g.rotate(-Math.PI / 2);
    g.drawImage(spr, 0, 2, 20, 15, -10, 0, 20, 15);                                            // chỉ phần đầu (vai trở lên), đầu quay trái
    g.restore();
  }
  // Chăn đắp: từ cổ tới chân, sọc
  function blanket(g, x, y, w, c) {
    R(g, x - 1, y - 1, w + 2, 8, '#3a2a22');
    R(g, x, y, w, 7, c[0]); R(g, x, y, w, 2, c[1]);
    for (let xx = x + 3; xx < x + w - 1; xx += 5) R(g, xx, y + 2, 2, 5, c[2]);
    R(g, x + w - 6, y - 2, 6, 3, c[1]); R(g, x + w - 6, y - 2, 6, 1, c[2]);                     // chân nhô dưới chăn
  }
  function folded(g, x, y, c) { R(g, x - 1, y - 1, 12, 6, '#3a2a22'); R(g, x, y, 10, 4, c[0]); R(g, x, y, 10, 1, c[1]); R(g, x + 2, y + 2, 6, 1, c[2]); }
  function pillow(g, x, y) { R(g, x - 1, y - 1, 11, 6, '#8a8478'); R(g, x, y, 9, 4, '#f8f6f0'); R(g, x, y, 9, 1, '#ffffff'); R(g, x + 1, y + 3, 7, 1, '#d8d4cc'); }
  const NEM = [['#e2c88a', '#f0dca8', '#c8a868', '#b0905a'], ['#cfe0f0', '#eaf4fc', '#a8c0d8', '#8aa4c0'], ['#f8f6f0', '#ffffff', '#d8d4cc', '#b8b2a8']];
  function mattress(g, x, y, w, lv = 0) {                                                       // mặt nệm (y = mép trên), mặt trước 3; cấp 0 chiếu, 1 nệm mút, 2 nệm cao su
    const c = NEM[lv] || NEM[0];
    R(g, x, y, w, 6, c[0]); R(g, x, y, w, 1, c[1]);
    if (lv === 0) for (let xx = x + 1; xx < x + w; xx += 3) R(g, xx, y + 1, 1, 5, c[2]);           // sợi chiếu
    else for (let xx = x + 4; xx < x + w - 2; xx += 8) R(g, xx, y + 2, 4, 1, c[2]);
    R(g, x, y + 6, w, lv ? 4 : 2, c[3]); R(g, x, y + 6, w, 1, c[2]);
  }
  // Rèm giường: kéo một nửa (người đang ngủ thì kéo kín hơn)
  const REM = [null, ['#c8a878', '#e8d0a0', '#f8e8c0'], ['#2a3a5a', '#3d5a8a', '#6a88b8']];
  function curtain(g, x, y, w, lv, closed) {
    const c = REM[lv]; if (!c) return;
    const cw = closed ? w - 12 : 8;
    R(g, x, y - 1, w, 1, IRON[3]);
    for (let i = 0; i < cw; i += 2) { R(g, x + w - cw + i, y, 2, 14, i % 4 ? c[0] : c[1]); }
    R(g, x + w - cw, y, 1, 14, c[2]);
  }
  function bag(g, x, y, c) { R(g, x - 1, y - 1, 7, 9, '#2a2a30'); R(g, x, y, 5, 7, c); R(g, x + 1, y + 1, 3, 1, '#ffffff'); R(g, x + 1, y - 3, 3, 2, '#2a2a30'); }
  // Giường tầng: x trái, y chân giường (sàn). beds [dưới, trên]: null | { look, sleep, blanket (số), bag (màu) }
  function bunk(g, x, y, beds = [], o = {}) {
    x = Math.round(x); y = Math.round(y);
    const w = L().bunkW, k = K();
    k.shadow(g, x, y - 1, w);
    const post = px => { R(g, px - 1, y - 54, 4, 54, IRON[0]); R(g, px, y - 53, 2, 53, IRON[2]); R(g, px, y - 53, 1, 53, IRON[3]); R(g, px - 1, y - 55, 4, 2, IRON[1]); };
    post(x); post(x + w - 2);
    // giường dưới
    const lo = beds[0], up = beds[1];
    mattress(g, x + 2, y - 17, w - 4, o.nem || 0);
    pillow(g, x + 3, y - 20);
    if (lo && lo.sleep) { lying(g, lo.look, x + 3, y - 18); blanket(g, x + 15, y - 19, w - 19, BLANKET[lo.blanket % BLANKET.length]); }
    else if (lo) folded(g, x + w - 15, y - 17, BLANKET[lo.blanket % BLANKET.length]);
    if (o.rem) curtain(g, x + 2, y - 30, w - 12, o.rem, !!(lo && lo.sleep));
    R(g, x + 1, y - 8, w - 2, 3, IRON[1]); R(g, x + 1, y - 8, w - 2, 1, IRON[3]);               // thanh sắt trước giường dưới
    // giường trên
    mattress(g, x + 2, y - 42, w - 4, o.nem || 0);
    pillow(g, x + 3, y - 45);
    if (up && up.sleep) { lying(g, up.look, x + 3, y - 43); blanket(g, x + 15, y - 44, w - 19, BLANKET[up.blanket % BLANKET.length]); }
    else if (up) folded(g, x + w - 15, y - 42, BLANKET[up.blanket % BLANKET.length]);
    if (o.rem) curtain(g, x + 2, y - 54, w - 12, o.rem, !!(up && up.sleep));
    R(g, x + 1, y - 33, w - 2, 3, IRON[1]); R(g, x + 1, y - 33, w - 2, 1, IRON[3]);
    if (o.rem >= 2 && o.night) for (const [b, yy] of [[lo, y - 24], [up, y - 49]]) if (b && !b.sleep) { R(g, x + 4, yy, 3, 2, '#fff4a8'); g.globalAlpha = 0.25; R(g, x + 2, yy + 2, 10, 6, '#fff4a8'); g.globalAlpha = 1; }   // đèn đọc sách
    R(g, x + 1, y - 52, w - 12, 2, IRON[1]); R(g, x + 1, y - 52, w - 12, 1, IRON[4]);           // thanh chắn giường trên
    for (let px = x + 6; px < x + w - 12; px += 6) R(g, px, y - 50, 1, 6, IRON[2]);
    // thang leo bên phải
    R(g, x + w - 9, y - 33, 1, 28, IRON[2]); R(g, x + w - 4, y - 33, 1, 28, IRON[2]);
    for (let yy = y - 29; yy < y - 6; yy += 5) R(g, x + w - 9, yy, 6, 1, IRON[3]);
    if (lo && lo.bag) bag(g, x - 3, y - 30, lo.bag);
    if (up && up.bag) bag(g, x + w - 2, y - 52, up.bag);
  }

  // ---------- Dây phơi (đồ của người ở) ----------
  function clothes(g, list, t = 0) {
    const n = list.length;
    if (!n) return;
    const step = Math.min(18, 360 / n);
    list.forEach((c, i) => {
      const x = 24 + i * step + (i % 2) * 3, y = BAL - 4, sw = Math.round(Math.sin(t * 2 + i) * 0.6);
      R(g, x + 3, y - 1, 1, 2, '#8a8a92');
      if (i % 3 === 2) { R(g, x + sw, y + 1, 7, 9, '#2a3a5a'); R(g, x + 3 + sw, y + 5, 1, 5, '#1a2a44'); }   // quần
      else { R(g, x - 1 + sw, y + 1, 9, 3, c); R(g, x + 1 + sw, y + 3, 5, 6, c); R(g, x + 1 + sw, y + 1, 5, 1, '#ffffff'); R(g, x + 3 + sw, y + 2, 1, 1, '#3a3a40'); }
    });
  }

  // ---------- Cửa cầu thang trong quán (tường sau, thế chỗ cửa sổ phải) ----------
  function stairsDoor(g, st) {
    const x = 350, w = 32, k = K();
    R(g, x - 2, 6, w + 4, FY - 6, '#5a4a3a');
    if (st === 1) {                                                                             // đang sửa: bạt xanh, thang tre, bảng
      R(g, x, 8, w, FY - 8, '#3d82c8'); for (let yy = 10; yy < FY; yy += 6) R(g, x, yy, w, 1, '#2a62a0');
      R(g, x + 4, 8, 2, FY - 8, '#c8a060'); R(g, x + 12, 8, 2, FY - 8, '#c8a060'); for (let yy = 12; yy < FY; yy += 5) R(g, x + 4, yy, 10, 1, '#a88040');
      k.box(g, x + 16, 16, 15, 9, ['#8a6a20', '#d8b048', '#f2d36b', '#f8e490', '#fff4c2'], { noHi: true });
      g.font = '5px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#8a2f2a'; g.fillText('ĐANG', x + 23.5, 20.5); g.fillText('SỬA', x + 23.5, 24.5);
      return;
    }
    R(g, x, 8, w, FY - 8, '#2a2024');
    const n = 7;
    for (let i = 0; i < n; i++) {                                                               // bậc đi lên (xa dần, tối dần)
      const y = FY - (i + 1) * 4, c = ['#c8b090', '#b49c7e', '#a08a6e', '#8c785e', '#78664e', '#645440', '#504434'][i];
      R(g, x + 2 + i, y, w - 4 - i * 2, 4, c); R(g, x + 2 + i, y, w - 4 - i * 2, 1, '#e0ccb0');
    }
    R(g, x + 1, 10, 1, FY - 10, IRON[3]); for (let i = 0; i < 6; i++) R(g, x + 2 + i * 1, FY - 4 - i * 4, 1, 4, IRON[2]);   // tay vịn
    k.box(g, x + w + 4, 12, 13, 8, ['#8a2f2a', '#c8443a', '#e5534b', '#f06a5a', '#ffb0a0'], { noHi: true });
    g.font = '5px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#fff4d8'; g.fillText('LẦU', x + w + 10.5, 17.5);
    R(g, x + w + 8, 21, 5, 1, '#3a2a22'); R(g, x + w + 9, 20, 3, 1, '#3a2a22'); R(g, x + w + 10, 19, 1, 1, '#3a2a22');   // mũi tên lên
  }

  function preview() {
    const c = document.createElement('canvas'); c.width = 52; c.height = 40;
    const g = c.getContext('2d');
    R(g, 0, 0, 52, 40, '#cfe0d8'); R(g, 0, 30, 52, 10, '#c9a48a'); R(g, 0, 30, 52, 1, '#8a6a52');
    R(g, 34, 4, 14, 10, '#bcdce6'); for (let x = 36; x < 48; x += 3) R(g, x, 4, 1, 10, '#6a7078');
    bunk(g, 4, 39, [{ look: null, blanket: 1 }, { look: null, blanket: 0 }]);
    return c;
  }

  // Hình nhỏ món nâng cấp (40×30)
  function upPreview(id, lv) {
    const c = document.createElement('canvas'); c.width = 44; c.height = 34;
    const g = c.getContext('2d'), k = K();
    R(g, 0, 0, 44, 34, '#cfe0d8'); R(g, 0, 24, 44, 10, '#c9a48a'); R(g, 0, 24, 44, 1, '#8a6a52');
    if (id === 'giuong') {
      const n = lv + 3;
      for (let i = 0; i < n; i++) { const x = 2 + i * (40 / n), h = 20; R(g, x, 30 - h, 1, h, IRON[2]); R(g, x + 5, 30 - h, 1, h, IRON[2]); R(g, x, 30 - h + 4, 6, 2, '#f0e6d0'); R(g, x, 30 - 6, 6, 2, '#f0e6d0'); R(g, x, 30 - h + 6, 6, 1, IRON[1]); R(g, x, 30 - 4, 6, 1, IRON[1]); }
    } else if (id === 'nem') { mattress(g, 4, 14, 36, lv); pillow(g, 5, 11); if (lv) folded(g, 26, 14, BLANKET[lv === 2 ? 1 : 0]); }
    else if (id === 'mat') { if (lv === 0) fan(g, 22, 32); else if (lv === 1) { wallFan(g, 22, 12); R(g, 18, 11, 9, 1, '#3a3a40'); } else { ac(g, 9, 8); for (let i = 0; i < 3; i++) R(g, 13 + i * 7, 20 + i, 4, 1, '#9ad0f0'); } }
    else if (id === 'tu') { if (lv === 0) { R(g, 4, 10, 36, 2, IRON[2]); for (let i = 0; i < 4; i++) R(g, 7 + i * 9, 12, 6, 9, ['#3d6fa8', '#c8443a', '#4f9a80', '#d89a3a'][i]); } else if (lv === 1) { for (let i = 0; i < 3; i++) { const y = 10 + i * 8; R(g, 8, y, 28, 2, IRON[2]); R(g, 8, y, 28, 1, IRON[4]); for (let j = 0; j < 4; j++) R(g, 9 + j * 7, y - 4, 6, 4, ['#3d6fa8', '#c8443a', '#4f9a80', '#d89a3a', '#8a5aa0'][(i + j) % 5]); } R(g, 8, 4, 1, 26, IRON[1]); R(g, 35, 4, 1, 26, IRON[1]); }
      else for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) { const lx = 7 + j * 11, ly = 4 + i * 13; k.box(g, lx, ly, 10, 12, ['#3a4450', '#5a6878', '#7a8a9c', '#9aaabc', '#c8d4e0'], { noHi: true }); R(g, lx + 2, ly + 2, 6, 1, '#4a5868'); R(g, lx + 7, ly + 7, 1, 2, '#f2d36b'); } }
    else if (id === 'tam') { R(g, 0, 0, 44, 34, '#a8c8d8'); if (lv === 0) { R(g, 6, 12, 16, 10, '#c8c2b6'); R(g, 7, 13, 14, 8, '#f8f6f0'); R(g, 10, 15, 8, 4, '#a8c8d8'); R(g, 28, 18, 10, 9, '#3d82c8'); R(g, 28, 18, 10, 2, '#9ad0f0'); } else { toilet(g, 6, 8); R(g, 26, 4, 2, 12, k.PM[1]); R(g, 23, 3, 8, 3, k.PM[2]); if (lv >= 2) { k.box(g, 30, 10, 11, 13, k.PWH); R(g, 32, 13, 3, 2, '#e5534b'); } } }
    else if (id === 'giat') { if (lv === 0) { R(g, 2, 8, 40, 1, '#8a8a92'); for (let i = 0; i < 4; i++) R(g, 4 + i * 10, 9, 7, 9, ['#3d6fa8', '#f4f1ea', '#2a3a5a', '#4f9a80'][i]); } else washer(g, lv >= 2 ? 6 : 14, 12, lv >= 2); }
    else if (id === 'wifi') { if (lv === 0) { R(g, 18, 8, 9, 15, '#2a2a32'); R(g, 19, 9, 7, 11, '#5a6878'); R(g, 20, 13, 5, 1, '#e5534b'); } else { router(g, 8, 14); R(g, 10, 15, 1, 1, '#6aff8a'); R(g, 13, 15, 1, 1, '#6aff8a'); if (lv >= 2) { router(g, 26, 14); R(g, 28, 15, 1, 1, '#6aff8a'); } for (let i = 0; i < 3; i++) R(g, 13 - i * 2 + (lv >= 2 ? 9 : 0), 8 - i * 2, 4 + i * 4, 1, '#3d82c8'); } }
    else if (id === 'rem') {
      R(g, 2, 4, 2, 28, IRON[2]); R(g, 40, 4, 2, 28, IRON[2]); mattress(g, 4, 20, 36, 1); pillow(g, 5, 17);
      if (lv) { R(g, 4, 5, 36, 1, IRON[3]); const c = REM[lv]; for (let i = 0; i < 24; i += 2) R(g, 16 + i, 6, 2, 14, i % 4 ? c[0] : c[1]); R(g, 16, 6, 1, 14, c[2]); }
      if (lv >= 2) { R(g, 6, 8, 3, 2, '#fff4a8'); g.globalAlpha = 0.3; R(g, 5, 10, 10, 8, '#fff4a8'); g.globalAlpha = 1; }
      R(g, 2, 26, 40, 3, IRON[1]); R(g, 2, 26, 40, 1, IRON[3]);
    }
    return c;
  }

  DTC.QuanLauArt = { W, H, FY, FRONT, BAL, room, bunk, lying, clothes, stairsDoor, preview, upPreview, fan, standFan, live, BLANKET };
})();
