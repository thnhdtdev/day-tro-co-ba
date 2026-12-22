// Hình trong quán cà phê sách (KICH-BAN-QUAN.md B3, data/cafe.js). js/gfx/cafe-scene.js dùng.
//   room(shelf, fixed, lv) : canvas phòng vẽ sẵn (tường, cửa sổ, sàn gỗ, quầy pha chế, kệ sách hoặc tường trống, ổ điện, cây, cửa)
//                      lv: cấp các món gắn tường (lanh quạt / máy lạnh · trangtri đèn dây, tranh, cây treo · quay máy, tủ bánh · gac cầu thang · wifi · sach · bang)
//   table(g, t)       : mặt bàn theo kiểu (wall: bàn gắn tường trái · solo: bàn vuông nhỏ · arm: ghế bành đọc sách + bàn nhỏ · long: bàn dài 6 · round: bàn tròn 4)
//   chair(g, s, t, lv): ghế theo cấp Ghế ngồi (ghế bành vẽ trong table) · rug(g, t): thảm dưới bàn tròn
//   preview(id, lv)   : hình nhỏ món nâng cấp (bảng Nâng cấp, js/ui/cafe-panel.js)
//   cup / laptop / book / dirty : đồ trên bàn
//   rect(id)          : khung món trên cảnh (quầy, kệ)
// Toạ độ phòng: rộng W 304, tường sau y 6–38, sàn y 38–186, cửa x 148–176 giữa tường trước, vỉa hè tới y 206.
(function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const TEXT = '"VT323", monospace';
  const W = 304, FLOOR_Y = 38, BOT = 186, H = 206, DOOR = [148, 176];
  const hash = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  const BOOK = ['#c8443a', '#3d6fa8', '#e8c48a', '#4f9a80', '#f4f1ea', '#8a5a9a', '#d9a35a', '#2f5a3c'];

  // ---------- Tường, cửa sổ, sàn ----------
  function wall(g) {
    R(g, 4, 6, W - 8, FLOOR_Y - 6, '#efe0c2'); R(g, 4, 6, W - 8, 2, '#f8eed8');
    for (let x = 8; x < W - 8; x += 12) R(g, x, 9, 1, 18, '#e6d4b2');                  // giấy dán tường sọc mờ
    R(g, 4, FLOOR_Y - 9, W - 8, 9, '#8a5a3a'); R(g, 4, FLOOR_Y - 9, W - 8, 1, '#a8744c');   // ốp gỗ chân tường
    for (let x = 4; x < W - 4; x += 7) R(g, x, FLOOR_Y - 8, 1, 8, '#74482c');
    // cửa sổ giữa nhìn ra hẻm, chậu cây trên bậu
    R(g, 119, 9, 82, 20, '#6d4c35'); R(g, 120, 10, 80, 18, '#bfe0ea'); R(g, 120, 21, 80, 7, '#a9d3c0');
    R(g, 122, 12, 10, 3, '#ffffff'); R(g, 159, 10, 2, 18, '#6d4c35'); R(g, 120, 18, 80, 1, '#6d4c35');
    R(g, 117, 28, 86, 3, '#8a6a4a');
    for (const x of [126, 150, 176, 192]) { R(g, x, 24, 6, 4, '#b5523b'); R(g, x + 1, 19, 4, 5, '#5f9a4f'); R(g, x, 20, 2, 2, '#7fbf6a'); R(g, x + 4, 18, 2, 3, '#7fbf6a'); }
  }
  function floor(g) {
    for (let y = FLOOR_Y; y < BOT; y += 6) {                                             // sàn gỗ ván dọc
      const off = (y / 6) % 3 * 13;
      R(g, 4, y, W - 8, 6, (y / 6) % 2 ? '#c69a6a' : '#be9262');
      R(g, 4, y + 5, W - 8, 1, '#a87c4e');
      for (let x = 4 + off; x < W - 4; x += 39) R(g, x, y, 1, 5, '#a87c4e');
    }
    R(g, 4, FLOOR_Y, W - 8, 1, '#8a6040');
  }
  function walls(g, lg = 0) {
    R(g, 0, 6, 4, BOT, '#4a3b36'); R(g, W - 4, 6, 4, BOT, '#4a3b36'); R(g, 0, 0, W, 6, '#3a2c28');
    R(g, 0, BOT, DOOR[0], 6, '#4a3b36'); R(g, DOOR[1], BOT, W - DOOR[1], 6, '#4a3b36');
    R(g, DOOR[0], BOT, DOOR[1] - DOOR[0], 6, '#7a6a5a'); for (let x = DOOR[0] + 1; x < DOOR[1]; x += 3) R(g, x, BOT + 1, 1, 5, '#5a4a3a');
    R(g, DOOR[0] + 4, BOT - 7, DOOR[1] - DOOR[0] - 8, 6, '#7a4a3a'); R(g, DOOR[0] + 5, BOT - 6, DOOR[1] - DOOR[0] - 10, 4, '#a0604a');   // thảm chùi chân
    R(g, 0, BOT + 6, W, H - BOT - 6, '#5d5866'); R(g, 0, BOT + 6, W, 1, '#8c8690');
    // cây lớn hai góc trước
    for (const x of lg ? [134] : [134, 292]) { R(g, x - 5, BOT - 12, 10, 9, '#8a5a3a'); R(g, x - 4, BOT - 12, 8, 1, '#a8744c'); for (let i = 0; i < 6; i++) R(g, x - 7 + (i % 3) * 5, BOT - 24 + (i >> 1) * 4, 5, 5, i % 2 ? '#4f8a45' : '#6aa65a'); }
  }
  // ---------- Quầy pha chế (x 8–100) ----------
  function counter(g, lq = 0) {
    // tường sau quầy: bảng menu phấn, kệ ly, máy pha
    R(g, 10, 9, 50, 19, '#5b3b2c'); R(g, 11, 10, 48, 17, '#2f3a35');
    g.font = '6px ' + TEXT; g.textAlign = 'left'; g.fillStyle = '#f4f1ea'; g.fillText('MENU', 14, 16);
    for (let i = 0; i < 4; i++) { R(g, 14, 18 + i * 2, 18 + (i % 2) * 6, 1, '#d8d4c8'); R(g, 48, 18 + i * 2, 7, 1, '#f2d36b'); }
    R(g, 64, 12, 36, 2, '#8a5a3a'); R(g, 64, 22, 36, 2, '#8a5a3a');
    for (let x = 66; x < 98; x += 5) { R(g, x, 8, 3, 4, '#f4f1ea'); R(g, x, 18, 3, 4, x % 2 ? '#d9a35a' : '#c9c07a'); }   // ly, hũ trà
    R(g, 8, 30, 94, 9, '#9a6a44'); R(g, 8, 30, 94, 1, '#b8845a');                        // bàn sau (máy móc)
    R(g, 14, 22, 16, 12, '#3a3a40'); R(g, 15, 23, 14, 3, '#5a5a62'); R(g, 17, 30, 3, 3, '#1f1f24'); R(g, 24, 30, 3, 3, '#1f1f24'); R(g, 26, 25, 2, 1, '#e5534b');   // máy pha cà phê
    R(g, 34, 26, 6, 8, '#bfe0ea'); R(g, 34, 33, 6, 2, '#3a3a40');                        // máy xay sinh tố
    R(g, 44, 27, 7, 7, '#c9c07a'); R(g, 44, 27, 7, 1, '#e6e0a8');                        // bình nước sâm
    // quầy trước: mặt gỗ, thân ốp ván
    R(g, 8, 50, 94, 8, '#b8845a'); R(g, 8, 50, 94, 1, '#d8a878'); R(g, 8, 57, 94, 1, '#8a5a3a');
    R(g, 8, 58, 94, 8, '#7a4a2c'); for (let x = 10; x < 100; x += 6) R(g, x, 59, 1, 7, '#5f381f');
    R(g, 8, 66, 94, 1, '#4a2a18');
    R(g, 84, 46, 12, 6, '#3a3a40'); R(g, 85, 47, 10, 3, '#7fd0a8');                       // máy tính tiền
    R(g, 64, 47, 4, 4, '#f4f1ea'); R(g, 69, 47, 4, 4, '#f4f1ea'); R(g, 64, 46, 9, 1, '#e4dccc');   // ly chờ
    R(g, 74, 45, 6, 6, '#d8a05a'); R(g, 74, 45, 6, 1, '#f2c88a');                         // rổ bánh mì que
    if (lq >= 1) { R(g, 34, 24, 6, 10, '#a8c860'); R(g, 35, 25, 4, 3, '#c8e080'); R(g, 34, 33, 6, 2, '#3a3a40'); }   // máy xay sinh tố mới
    if (lq >= 2) { R(g, 12, 20, 20, 14, '#9aa3ad'); R(g, 13, 21, 18, 3, '#c9ced4'); R(g, 15, 30, 3, 3, '#1f1f24'); R(g, 22, 30, 3, 3, '#1f1f24'); R(g, 28, 24, 2, 2, '#7fd08f'); }   // máy espresso inox
    if (lq >= 3) {                                                                          // tủ bánh ngọt có đèn trên quầy
      R(g, 18, 40, 30, 11, '#d9e6ea'); R(g, 19, 41, 28, 4, '#fff8e0'); R(g, 18, 40, 30, 1, '#ffffff');
      for (let i = 0; i < 4; i++) { R(g, 20 + i * 7, 46, 5, 3, ['#f2c6d0', '#d8a05a', '#8a5a3a', '#f4f1ea'][i]); R(g, 20 + i * 7, 45, 5, 1, '#ffffff'); }
    }
  }
  // ---------- Món gắn tường theo cấp (Bước 6B) ----------
  function extras(g, lv) {
    // Wifi: cục phát gắn cao trên tường sau (cạnh cửa sổ), cấp càng cao càng nhiều râu
    const wx = 105, wy = 3;
    R(g, wx, wy, 9, 4, lv.wifi >= 2 ? '#3a3a40' : '#f4f1ea'); R(g, wx + 1, wy + 1, 1, 1, '#7fd08f'); R(g, wx + 3, wy + 1, 1, 1, lv.wifi ? '#7fd08f' : '#3a3a40');
    for (let i = 0; i <= Math.min(2, lv.wifi); i++) R(g, wx + 1 + i * 3, wy - 2, 1, 2, '#9aa3ad');
    // Quạt treo tường hai bên tường trái / phải; máy lạnh gắn cao trên tường sau
    if (lv.lanh === 1) for (const [x, y] of [[7, 46], [294, 54]]) { R(g, x - 4, y - 4, 9, 9, '#3a3a40'); R(g, x - 3, y - 3, 7, 7, '#9aa3ad'); R(g, x - 3, y, 7, 1, '#5a5a62'); R(g, x, y - 3, 1, 7, '#5a5a62'); R(g, x, y, 1, 1, '#3a3a40'); }
    if (lv.lanh >= 2) {
      const ac = x => { R(g, x, 1, 22, 7, '#f4f1ea'); R(g, x, 1, 22, 1, '#ffffff'); R(g, x + 1, 6, 20, 1, '#c9ced4'); R(g, x + 18, 3, 2, 1, '#7fd08f'); };
      ac(66); if (lv.lanh >= 3) ac(232);
    }
    // Rèm cửa sổ (hai máy lạnh)
    if (lv.lanh >= 3) { R(g, 117, 9, 5, 20, '#c8443a'); R(g, 198, 9, 5, 20, '#c8443a'); R(g, 117, 9, 86, 2, '#8a2f2a'); }
    // Trang trí: đèn dây vàng dọc tường sau, tranh, cây treo tường
    if (lv.trangtri >= 1) for (let x = 6; x < W - 6; x += 2) { const y = 6 + Math.round(Math.sin(x / 9) * 1.5 + 1.5); R(g, x, y, 1, 1, '#5a4636'); if (x % 8 === 0) R(g, x, y + 1, 1, 2, x % 16 ? '#ffd166' : '#ffb84d'); }
    if (lv.trangtri >= 2) { R(g, 0, 60, 4, 14, '#6d4c35'); R(g, 1, 62, 3, 10, '#7fb8d8'); R(g, 0, 80, 4, 12, '#6d4c35'); R(g, 1, 82, 3, 8, '#e8c48a'); }
    if (lv.trangtri >= 3) for (let x = 106; x < 116; x += 3) for (let y = 14; y < 30; y += 3) R(g, x, y, 2, 2, (x + y) % 2 ? '#4f8a45' : '#6aa65a');
    // Sách thêm: chồng sách + xe đẩy sách cạnh góc đọc
    if (lv.sach >= 1) { for (let i = 0; i < 4; i++) R(g, 282, 70 - i * 3, 9, 3, BOOK[i + 2]); }
    if (lv.sach >= 2) { R(g, 198, 70, 8, 10, '#6d4c35'); for (let i = 0; i < 4; i++) R(g, 199 + i * 2, 71, 1, 4, BOOK[i]); for (let i = 0; i < 4; i++) R(g, 199 + i * 2, 76, 1, 3, BOOK[i + 4]); }
  }
  // ---------- Cầu thang gác xép (tường phải, x 284–300, y 80–148) ----------
  function stairs(g, lg) {
    if (!lg) return;
    R(g, 283, 78, 17, 10, '#2b2228'); R(g, 284, 79, 15, 8, '#3a2c28');                     // lỗ lên gác
    for (let y = 88; y < 148; y += 5) { R(g, 285, y, 14, 4, '#9a6a44'); R(g, 285, y, 14, 1, '#c08a5c'); R(g, 285, y + 4, 14, 1, '#6d4426'); }
    R(g, 283, 82, 2, 66, '#6d4426'); R(g, 283, 82, 2, 1, '#a8744c');                        // tay vịn
    for (let y = 86; y < 146; y += 8) R(g, 283, y, 2, 2, '#4a3020');
    if (lg >= 3) { R(g, 286, 80, 12, 2, '#f4f1ea'); }                                      // ánh đèn máy chiếu trên gác
  }
  // ---------- Kệ sách tường phải (giữ kệ) hoặc tường trống (dẹp kệ) ----------
  function shelves(g, keep) {
    if (!keep) {
      R(g, 214, 12, 18, 14, '#f4f1ea'); R(g, 215, 13, 16, 12, '#7fb8d8'); R(g, 215, 20, 16, 5, '#6aa65a');   // tranh, poster
      R(g, 246, 11, 22, 16, '#e8c48a'); g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#5b3b2c'; g.fillText('HỌC', 257, 18); g.fillText('ĐI!', 257, 24);
      R(g, 276, 14, 14, 2, '#8a5a3a'); R(g, 278, 9, 4, 5, '#6aa65a'); R(g, 284, 10, 4, 4, '#b5523b');
      for (const x of [214, 248, 282]) { R(g, x, 33, 3, 2, '#f4f1ea'); R(g, x + 1, 33, 1, 1, '#3a3a40'); }   // vết kệ cũ để lại
      return;
    }
    for (let k = 0; k < 3; k++) {                                                            // 3 kệ sách gỗ sát tường, cao tới sàn
      const x = 204 + k * 32;
      R(g, x, 4, 30, 42, '#6d4c35'); R(g, x + 1, 5, 28, 40, '#4a3020');
      for (let r = 0; r < 5; r++) {
        const y = 6 + r * 8;
        R(g, x + 1, y + 7, 28, 1, '#8a6040');
        for (let bx = x + 2; bx < x + 29; bx += 2) {
          const hgt = 4 + Math.floor(hash(bx * 3 + y) * 3);
          if (hash(bx + y * 7) < 0.08) continue;
          R(g, bx, y + 7 - hgt, 2, hgt, BOOK[Math.floor(hash(bx * 11 + y) * BOOK.length)]);
        }
      }
      R(g, x, 46, 30, 2, '#3a2418');
    }
    // thảm góc đọc sách
    R(g, 206, 52, 74, 28, '#8a3a3a'); R(g, 208, 54, 70, 24, '#b5523b');
    for (let x = 212; x < 276; x += 8) R(g, x, 64, 4, 2, '#e8c48a');
    R(g, 206, 52, 74, 1, '#6a2a2a');
  }
  // ổ điện trên tường cho bàn có ổ (bàn gắn tường trái: tường trái; bàn sát tường sau: chân tường sau)
  function outlets(g, tables) {
    for (const t of tables) {
      if (!t.outlet) continue;
      if (t.shape === 'wall') { R(g, 4, t.y - 9, 3, 5, '#f4f1ea'); R(g, 5, t.y - 8, 1, 1, '#3a3a40'); R(g, 5, t.y - 6, 1, 1, '#3a3a40'); }
      else { R(g, t.x - 2, FLOOR_Y - 6, 5, 3, '#f4f1ea'); R(g, t.x - 1, FLOOR_Y - 5, 1, 1, '#3a3a40'); R(g, t.x + 1, FLOOR_Y - 5, 1, 1, '#3a3a40'); }
    }
  }
  function room(shelf, tables, lv = {}) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    wall(g); floor(g); counter(g, lv.quay || 0); shelves(g, shelf); outlets(g, tables); extras(g, Object.assign({ wifi: 0, lanh: 0, trangtri: 0, sach: 0 }, lv));
    stairs(g, lv.gac || 0);
    walls(g, lv.gac || 0);
    return cv;
  }
  // Thảm dưới bàn tròn (vẽ theo ô bàn đang đặt)
  function rug(g, t) {
    R(g, t.x - 26, t.y - 14, 52, 38, '#6f8a6a'); R(g, t.x - 24, t.y - 12, 48, 34, '#8aa884');
    for (let x = t.x - 20; x < t.x + 22; x += 6) R(g, x, t.y + 3, 3, 1, '#a8c4a0');
  }

  // ---------- Bàn, ghế ----------
  const WOOD = '#9a6a44', WOOD_HI = '#c08a5c', WOOD_SIDE = '#6d4426';
  function table(g, t) {
    const x = t.x, y = t.y;
    if (t.shape === 'wall') {                                                                // bàn gỗ gắn tường trái, đèn bàn nhỏ
      R(g, 4, y - 6, 18, 13, WOOD); R(g, 4, y - 6, 18, 2, WOOD_HI); R(g, 4, y + 7, 18, 3, WOOD_SIDE);
      R(g, 6, y - 10, 2, 5, '#3a3a40'); R(g, 5, y - 11, 5, 2, '#f2d36b');
    } else if (t.shape === 'solo') {
      R(g, x - 8, y - 5, 16, 11, WOOD); R(g, x - 8, y - 5, 16, 2, WOOD_HI); R(g, x - 8, y + 6, 16, 3, WOOD_SIDE);
      R(g, x - 7, y + 9, 1, 2, WOOD_SIDE); R(g, x + 6, y + 9, 1, 2, WOOD_SIDE);
      if (t.piece && t.outlet) { R(g, x - 2, y - 4, 4, 3, '#f4f1ea'); R(g, x - 1, y - 3, 1, 1, '#3a3a40'); R(g, x + 1, y - 3, 1, 1, '#3a3a40'); }   // ổ âm bàn
    } else if (t.shape === 'long') {
      R(g, x - 23, y - 5, 46, 13, WOOD); R(g, x - 23, y - 5, 46, 2, WOOD_HI); R(g, x - 23, y + 8, 46, 3, WOOD_SIDE);
      for (let k = -20; k < 22; k += 9) R(g, x + k, y - 2, 6, 1, '#8a5a3a');
      R(g, x - 22, y + 11, 2, 2, WOOD_SIDE); R(g, x + 20, y + 11, 2, 2, WOOD_SIDE);
    } else if (t.shape === 'round') {
      R(g, x - 11, y - 4, 22, 12, WOOD); R(g, x - 13, y - 2, 26, 8, WOOD); R(g, x - 11, y - 4, 22, 2, WOOD_HI);
      R(g, x - 11, y + 8, 22, 2, WOOD_SIDE); R(g, x - 1, y + 10, 2, 3, WOOD_SIDE);
    } else if (t.shape === 'arm') {                                                          // ghế bành nhung xanh + bàn nhỏ có đèn
      R(g, x - 8, y - 12, 16, 7, '#2f5a4a'); R(g, x - 8, y - 12, 16, 1, '#4a7a66');              // lưng ghế
      R(g, x - 9, y - 6, 3, 9, '#2f5a4a'); R(g, x + 6, y - 6, 3, 9, '#2f5a4a');
      R(g, x - 6, y - 5, 12, 7, '#3d7a62'); R(g, x - 6, y - 5, 12, 1, '#5a9a80');
      R(g, x - 8, y + 3, 16, 2, '#1f3a30');
      R(g, x + 11, y - 6, 7, 7, WOOD); R(g, x + 11, y - 6, 7, 1, WOOD_HI); R(g, x + 13, y - 12, 3, 6, '#f2d36b'); R(g, x + 14, y - 6, 1, 1, '#3a3a40');
    }
  }
  // Ghế theo cấp Ghế ngồi: 0 gỗ cứng · 1 nệm đỏ · 2 ghế tựa nệm xanh · 3 ghế êm bọc nỉ vàng
  const SEAT = [null, ['#b5523b', '#d06a50'], ['#3d6f8a', '#5a8aa8'], ['#c9a04a', '#e8c070']];
  function chair(g, s, t, lv = 0) {
    if (t.shape === 'arm') return;
    const x = s.x, y = s.y, c = SEAT[lv];
    if (s.dir === 'left') {
      R(g, x - 3, y - 3, 7 + (lv >= 3 ? 1 : 0), 5, '#5a3c28'); R(g, x + 3, y - 9, 2 + (lv >= 2 ? 1 : 0), 9, '#4a3020'); R(g, x - 3, y - 3, 7, 1, '#7a5238');
      if (c) { R(g, x - 2, y - 3, 5, 3, c[0]); R(g, x - 2, y - 3, 5, 1, c[1]); if (lv >= 2) R(g, x + 3, y - 8, 2, 6, c[0]); }
      return;
    }
    R(g, x - 3, y - 3, 7, 4, '#5a3c28'); R(g, x - 3, y - 3, 7, 1, '#7a5238'); R(g, x - 3, y + 1, 1, 2, '#3a2418'); R(g, x + 3, y + 1, 1, 2, '#3a2418');
    if (c) { R(g, x - 2, y - 3, 5, 3, c[0]); R(g, x - 2, y - 3, 5, 1, c[1]); }
  }
  function chairBack(g, s, t, lv = 0) {
    if (t.shape === 'arm' || s.dir !== 'up') return;
    R(g, s.x - 4, s.y + 1, 9, 2 + (lv >= 2 ? 1 : 0), '#4a3020');
    if (lv >= 2) R(g, s.x - 3, s.y + 1, 7, 1, SEAT[lv][0]);
  }
  // Chỗ đặt đồ trên bàn cho ghế s (ly, laptop)
  function spot(s, t) {
    if (t.shape === 'wall') return [12, t.y - 2];
    if (t.shape === 'arm') return [t.x + 14, t.y - 7];
    if (s.dir === 'down') return [s.x, t.y - 1];
    return [s.x, t.y + 1];
  }
  function cup(g, x, y, c) { R(g, x, y, 3, 4, '#f4f1ea'); R(g, x, y + 1, 3, 2, c || '#8a5a3a'); R(g, x + 1, y - 1, 1, 1, '#f4f1ea'); }
  function laptop(g, x, y, open) {
    R(g, x - 4, y, 8, 5, '#9aa3ad'); R(g, x - 4, y, 8, 1, '#c9ced4');
    if (open) { R(g, x - 4, y - 4, 8, 4, '#3a3a40'); R(g, x - 3, y - 3, 6, 2, '#9ad8f0'); }
  }
  function book(g, x, y, c) { R(g, x, y, 6, 4, c || '#c8443a'); R(g, x + 3, y, 1, 4, '#f4f1ea'); }
  function dirty(g, x, y) { R(g, x, y, 3, 4, '#e4dccc'); R(g, x, y + 3, 3, 1, '#b8a888'); R(g, x + 4, y + 2, 3, 2, '#e8e0d0'); }

  const RECT = { quay: [6, 26, 98, 42], ke: [202, 2, 96, 48] };

  // ---------- Hình nhỏ món nâng cấp (34 × 24) ----------
  const prevCache = {};
  function preview(id, lv) {
    const key = id + lv;
    if (prevCache[key]) return prevCache[key];
    const cv = document.createElement('canvas'); cv.width = 34; cv.height = 24;
    const g = cv.getContext('2d');
    R(g, 0, 0, 34, 24, '#e8d8b8'); R(g, 0, 18, 34, 6, '#c69a6a');
    const st = (x, y, dir) => ({ x, y, dir });
    if (id === 'soban') {
      const t = { x: 17, y: 10, shape: lv >= 4 ? 'long' : lv === 2 ? 'round' : lv ? 'solo' : 'round' };
      const ss = t.shape === 'solo' ? [st(17, 22, 'up')] : t.shape === 'round' ? [st(11, 5, 'down'), st(23, 5, 'down'), st(11, 22, 'up'), st(23, 22, 'up')] : [st(5, 5, 'down'), st(17, 5, 'down'), st(29, 5, 'down')];
      for (const s of ss) chair(g, s, t, 0);
      if (t.shape === 'long') { R(g, 1, 6, 32, 10, WOOD); R(g, 1, 6, 32, 2, WOOD_HI); R(g, 1, 16, 32, 2, WOOD_SIDE); } else table(g, t);
      for (const s of ss) chairBack(g, s, t, 0);
      if (lv) { g.font = '7px ' + TEXT; g.textAlign = 'right'; g.fillStyle = '#3a2a22'; g.fillText('+' + lv, 33, 7); }
    } else if (id === 'ghe') {
      chair(g, st(17, 15, 'up'), { shape: 'solo' }, lv); chairBack(g, st(17, 15, 'up'), { shape: 'solo' }, lv);
      R(g, 13, 4, 9, 7, '#4a3020'); if (SEAT[lv]) R(g, 14, 5, 7, 5, SEAT[lv][0]);
    } else if (id === 'dien') {
      R(g, 10, 5, 14, 10, '#f4f1ea'); R(g, 10, 5, 14, 1, '#ffffff'); R(g, 14, 8, 2, 3, '#3a3a40'); R(g, 19, 8, 2, 3, '#3a3a40');
      for (let i = 0; i < lv; i++) R(g, 26 + i * 3, 6, 2, 8, '#f2b705');
      laptop(g, 8, 19, true);
    } else if (id === 'wifi') {
      R(g, 9, 12, 16, 6, '#3a3a40'); R(g, 11, 14, 1, 1, '#7fd08f'); R(g, 13, 14, 1, 1, '#7fd08f');
      for (let i = 0; i <= lv; i++) { R(g, 13 - i * 3, 9 - i * 2, 8 + i * 6, 1, '#3d6fa8'); }
    } else if (id === 'lanh') {
      if (lv <= 1) { R(g, 10, 3, 14, 14, '#3a3a40'); R(g, 11, 4, 12, 12, lv ? '#9aa3ad' : '#c69a6a'); R(g, 16, 5, 2, 10, '#5a5a62'); R(g, 12, 9, 10, 2, '#5a5a62'); }
      else { R(g, 4, 5, 26, 9, '#f4f1ea'); R(g, 4, 5, 26, 1, '#ffffff'); R(g, 5, 11, 24, 1, '#c9ced4'); R(g, 26, 7, 2, 1, '#7fd08f'); for (let i = 0; i < 3; i++) R(g, 9 + i * 7, 15 + (i % 2), 2, 3, '#9ad8f0'); if (lv >= 3) R(g, 1, 3, 3, 15, '#c8443a'); }
    } else if (id === 'quay') {
      R(g, 2, 13, 30, 6, '#b8845a'); R(g, 2, 13, 30, 1, '#d8a878');
      R(g, 4, 5, 9, 8, lv >= 2 ? '#9aa3ad' : '#3a3a40'); R(g, 6, 10, 2, 2, '#1f1f24');
      if (lv >= 1) { R(g, 15, 6, 5, 7, '#a8c860'); R(g, 15, 12, 5, 1, '#3a3a40'); }
      if (lv >= 3) { R(g, 21, 7, 11, 6, '#d9e6ea'); R(g, 22, 9, 3, 2, '#f2c6d0'); R(g, 27, 9, 3, 2, '#8a5a3a'); }
      cup(g, 15, 15, '#8a5a3a');
    } else if (id === 'bang') {
      const SG = [['#6d4c35', '#f2d36b'], ['#3a2a22', '#ffd166'], ['#1f3a30', '#fff4c2'], ['#1f1a22', '#ff6ad5']][lv];
      if (lv >= 2) { g.globalAlpha = 0.35; R(g, 1, 3, 32, 13, SG[1]); g.globalAlpha = 1; }
      R(g, 3, 5, 28, 9, SG[0]); g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = SG[1]; g.fillText(lv === 3 ? 'HỌC ĐI' : 'CÀ PHÊ', 17, 12);
    } else if (id === 'trangtri') {
      R(g, 12, 12, 8, 6, '#b5523b'); for (let i = 0; i < 5; i++) R(g, 10 + (i % 3) * 5, 5 + (i >> 1) * 3, 5, 4, i % 2 ? '#4f8a45' : '#6aa65a');
      if (lv >= 1) for (let x = 0; x < 34; x += 4) R(g, x, 2 + (x % 8 ? 1 : 0), 1, 2, '#ffd166');
      if (lv >= 2) { R(g, 24, 5, 8, 9, '#6d4c35'); R(g, 25, 6, 6, 7, '#7fb8d8'); }
      if (lv >= 3) for (let y = 5; y < 17; y += 3) R(g, 2, y, 5, 2, '#4f8a45');
    } else if (id === 'sach') {
      for (let i = 0; i < 3 + lv * 2; i++) R(g, 4 + i * 3, 17 - (4 + (i % 3)), 2, 4 + (i % 3), BOOK[i % BOOK.length]);
      R(g, 2, 17, 30, 1, '#6d4c35');
      if (lv >= 2) { R(g, 4, 3, 26, 2, '#6d4c35'); for (let i = 0; i < 8; i++) R(g, 5 + i * 3, 0, 2, 3, BOOK[(i + 3) % BOOK.length]); }
    } else if (id === 'gac') {
      R(g, 0, 0, 34, 7, '#3a2c28');
      for (let y = 7; y < 22; y += 4) { R(g, 6 + (y - 7), y, 22 - (y - 7), 3, lv ? '#9a6a44' : '#c4b49a'); }
      if (!lv) { g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#3a2a22'; g.fillText('?', 17, 6); }
      if (lv >= 2) R(g, 4, 1, 26, 1, '#f4f1ea');
      if (lv >= 3) { R(g, 12, 2, 10, 3, '#9ad8f0'); }
    }
    prevCache[key] = cv;
    return cv;
  }

  DTC.CafeArt = { W, H, FLOOR_Y, BOT, DOOR, room, rug, table, chair, chairBack, spot, cup, laptop, book, dirty, preview, rect: id => RECT[id], BOOK };
})();
