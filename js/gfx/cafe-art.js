// Hình trong quán cà phê sách (KICH-BAN-QUAN.md B3, data/cafe.js). js/gfx/cafe-scene.js dùng.
//   room(shelf, fixed, lv) : canvas phòng vẽ sẵn (tường, cửa sổ, sàn gỗ, quầy pha chế, kệ sách hoặc tường trống, ổ điện, cây, cửa)
//                      lv: cấp các món gắn tường (lanh quạt / máy lạnh · trangtri đèn dây, tranh, cây treo · quay máy, tủ bánh · gac cầu thang lên tầng 2 (1 có, 'xay' đang sửa) · wifi · sach · bang)
//   table(g, t)       : mặt bàn theo kiểu (wall: bàn gắn tường trái · solo: bàn vuông nhỏ · arm: ghế bành đọc sách + bàn nhỏ · long: bàn dài 6 · round: bàn tròn 4)
//   chair(g, s, t, lv): ghế theo cấp Ghế ngồi (ghế bành vẽ trong table) · rug(g, t): thảm dưới bàn tròn
//   preview(id, lv)   : hình nhỏ món nâng cấp (bảng Nâng cấp, js/ui/cafe-panel.js)
//   cup / laptop / book / dirty : đồ trên bàn
//   rect(id)          : khung món trên cảnh (quầy, kệ)
//   kit               : bộ vẽ đồ chung có viền, sáng trên tối dưới, bóng đổ (box, slab, shadow, lamp, bảng màu PW gỗ / PM inox / PK máy đen / PWH sứ trắng)
// Toạ độ phòng: rộng W 304, tường sau y 6–38, sàn y 38–186, cửa x 148–176 giữa tường trước, vỉa hè tới y 206.
(function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const TEXT = '"VT323", monospace';
  const W = 304, FLOOR_Y = 38, BOT = 186, H = 206, DOOR = [148, 176];
  const hash = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  const BOOK = ['#c8443a', '#3d6fa8', '#e8c48a', '#4f9a80', '#f4f1ea', '#8a5a9a', '#d9a35a', '#2f5a3c'];

  // ---------- Bộ vẽ đồ chung (kiểu như cây js/gfx/plant-art.js) ----------
  //   Bảng màu vật liệu [viền, tối, giữa, sáng, bóng, vân]: PW gỗ · PM inox · PK máy đen · PWH sứ / nhựa trắng
  const PW = ['#43271a', '#6d4426', '#9a6a44', '#c08a5c', '#e2b07a', '#865834', '#8e6040'];
  const PM = ['#454b54', '#6a7078', '#9aa3ad', '#c9ced4', '#f0f4f6'];
  const PK = ['#121216', '#24242a', '#3a3a40', '#55555e', '#8a8a96'];
  const PWH = ['#8a8478', '#c8c2b6', '#e8e4dc', '#f8f6f0', '#ffffff'];
  const shadowR = (g, x, y, w) => { g.fillStyle = 'rgba(40, 24, 16, 0.22)'; g.fillRect(Math.round(x), Math.round(y), w, 2); g.fillRect(Math.round(x) + 1, Math.round(y) + 2, w - 2, 1); };
  // Hộp có viền: mép trên / trái sáng, mép dưới / phải tối, vệt bóng góc trên trái
  function box(g, x, y, w, h, P, o = {}) {
    R(g, x - 1, y - 1, w + 2, h + 2, P[0]); R(g, x, y, w, h, P[2]);
    R(g, x, y, w, 1, P[3]); R(g, x, y, 1, h, P[3]); R(g, x, y + h - 1, w, 1, P[1]); R(g, x + w - 1, y + 1, 1, h - 1, P[1]);
    if (!o.noHi && w > 3) R(g, x + 1, y + 1, Math.max(1, Math.round(w * 0.3)), 1, P[4]);
  }
  // Tấm phẳng nhìn từ trên xéo: mặt trên w×h, mặt trước cao side; chân hai góc (legs px)
  function slab(g, x, y, w, h, side, P, o = {}) {
    x = Math.round(x); y = Math.round(y);
    const legs = o.legs == null ? 2 : o.legs;
    if (o.shadow !== false) shadowR(g, x, y + h + side + legs - 1, w);
    if (legs) for (const lx of [x + 1, x + w - 3]) { R(g, lx - 1, y + h + side, 4, legs + 1, P[0]); R(g, lx, y + h + side, 2, legs, P[1]); }
    R(g, x - 1, y - 1, w + 2, h + side + 2, P[0]);
    R(g, x, y, w, h, P[2]);
    R(g, x, y, w, 1, P[3]); R(g, x, y, 1, h, P[3]);
    R(g, x + 2, y + 1, Math.max(2, Math.round(w * 0.3)), 1, P[4]); R(g, x + 1, y + 1, 1, 2, P[4]);
    if (o.grain) for (let k = 0, yy = y + 4; yy < y + h - 2; yy += 4, k++) for (let xx = x + 5 + (k % 2) * 11; xx < x + w - 8; xx += 22) R(g, xx, yy, 9, 1, P[6] || P[5]);
    R(g, x, y + h - 1, w, 1, P[5]);
    R(g, x, y + h, w, side, P[1]); R(g, x, y + h, w, 1, P[2]);
  }

  // ---------- Tường, cửa sổ, sàn ----------
  function wall(g) {
    R(g, 4, 6, W - 8, FLOOR_Y - 6, '#efe0c2'); R(g, 4, 6, W - 8, 2, '#f8eed8');
    for (let x = 8; x < W - 8; x += 12) R(g, x, 9, 1, 18, '#e6d4b2');                  // giấy dán tường sọc mờ
    R(g, 4, FLOOR_Y - 9, W - 8, 9, '#8a5a3a'); R(g, 4, FLOOR_Y - 9, W - 8, 1, '#a8744c');   // ốp gỗ chân tường
    for (let x = 4; x < W - 4; x += 7) R(g, x, FLOOR_Y - 8, 1, 8, '#74482c');
    // cửa sổ giữa nhìn ra hẻm, chậu cây trên bậu
    box(g, 119, 9, 82, 20, PW, { noHi: true });
    R(g, 121, 11, 78, 16, '#bfe0ea'); R(g, 121, 11, 78, 2, '#d8eef4'); R(g, 121, 21, 78, 6, '#a9d3c0');
    for (let x = 123; x < 197; x += 9) R(g, x, 19 - Math.floor(hash(x) * 3), 7, 3 + Math.floor(hash(x) * 3), hash(x * 5) > 0.5 ? '#86c09a' : '#9ccca8');   // hàng cây ngoài hẻm
    R(g, 121, 24, 78, 3, '#b8a890'); R(g, 121, 24, 78, 1, '#d0c4ac');                       // tường nhà đối diện
    for (const [x, y] of [[124, 12], [163, 12]]) { R(g, x, y, 9, 1, '#ffffff'); R(g, x, y + 1, 5, 1, '#ffffff'); R(g, x + 12, y + 4, 2, 6, '#e8f6fa'); }   // vệt kính phản chiếu
    R(g, 159, 10, 2, 18, PW[1]); R(g, 159, 10, 1, 18, PW[3]); R(g, 120, 18, 80, 1, PW[1]);
    R(g, 116, 27, 88, 5, PW[0]); R(g, 117, 28, 86, 2, PW[3]); R(g, 117, 30, 86, 1, PW[1]);   // bậu cửa sổ
    [126, 150, 176, 192].forEach((x, i) => DTC.PlantArt.draw(g, 'nho', x + 3, 28, i % 2 ? 'trang' : 'dat'));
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
    for (const x of lg ? [134] : [134, 292]) DTC.PlantArt.draw(g, 'cao', x, BOT - 3, 'dat', x > 200);
  }
  // ---------- Quầy pha chế (x 8–100) ----------
  function counter(g, lq = 0) {
    // bảng menu phấn: khung gỗ có viền, mặt bảng xanh đen, vệt phấn mờ
    box(g, 10, 9, 50, 19, PW); R(g, 12, 11, 46, 15, '#24302b'); R(g, 12, 11, 46, 1, '#1a2420'); R(g, 13, 24, 44, 1, '#34443d');
    for (const [x, y] of [[40, 12], [22, 23], [52, 21]]) R(g, x, y, 3, 1, '#3e504a');
    g.font = '6px ' + TEXT; g.textAlign = 'left'; g.fillStyle = '#f4f1ea'; g.fillText('MENU', 14, 16);
    for (let i = 0; i < 4; i++) { R(g, 14, 18 + i * 2, 18 + (i % 2) * 6, 1, '#d8d4c8'); R(g, 48, 18 + i * 2, 7, 1, '#f2d36b'); }
    R(g, 57, 25, 2, 1, '#f4f1ea');                                                           // viên phấn trên gờ
    // kệ ly treo tường: hai tấm ván, ly sứ, hũ trà nắp gỗ
    for (const y of [12, 22]) { R(g, 63, y, 38, 3, PW[0]); R(g, 64, y, 36, 1, PW[3]); R(g, 64, y + 1, 36, 1, PW[1]); R(g, 66, y + 3, 1, 2, PW[0]); R(g, 97, y + 3, 1, 2, PW[0]); }
    for (let x = 66; x < 98; x += 5) {
      R(g, x - 1, 7, 5, 5, PWH[0]); R(g, x, 8, 3, 4, PWH[3]); R(g, x, 8, 1, 4, PWH[4]); R(g, x + 2, 8, 1, 4, PWH[1]); R(g, x + 3, 9, 1, 2, PWH[1]);   // ly có quai
      const c = x % 2 ? ['#8a5a2a', '#d9a35a', '#f2c88a'] : ['#7a7440', '#c9c07a', '#e6e0a8'];
      R(g, x - 1, 16, 5, 6, '#3a2c28'); R(g, x, 17, 3, 5, c[1]); R(g, x, 17, 1, 5, c[2]); R(g, x + 2, 17, 1, 5, c[0]); R(g, x, 16, 3, 1, PW[2]);   // hũ thuỷ tinh, nắp gỗ
    }
    slab(g, 8, 30, 94, 4, 5, PW, { legs: 0 });                                               // bàn sau (máy móc)
    // máy pha cà phê: thân đen (cấp 2 inox), hai họng pha, khay hứng, đèn
    if (lq >= 2) {
      box(g, 12, 20, 20, 12, PM); R(g, 13, 21, 18, 2, PM[3]); R(g, 14, 25, 16, 1, PM[1]);
      for (const hx of [15, 23]) { R(g, hx, 27, 4, 2, PK[2]); R(g, hx + 1, 29, 2, 2, PK[1]); }
      R(g, 28, 23, 2, 2, '#7fd08f'); R(g, 13, 32, 18, 1, PK[2]);
    } else {
      box(g, 14, 22, 16, 10, PK); R(g, 15, 23, 14, 2, PK[3]);
      for (const hx of [17, 23]) { R(g, hx, 28, 3, 2, PM[2]); R(g, hx, 28, 3, 1, PM[3]); }
      R(g, 26, 25, 2, 1, '#e5534b'); R(g, 15, 31, 14, 1, PM[1]);
    }
    // máy xay sinh tố: đế đen, cối thuỷ tinh (cấp 1 xanh bơ)
    const jar = lq >= 1 ? ['#5a7a2a', '#86a83e', '#a8c860', '#c8e080', '#e8f4b0'] : ['#5a8a9a', '#8ab8c8', '#bfe0ea', '#dff2f8', '#ffffff'];
    R(g, 33, 24, 8, 9, jar[0]); R(g, 34, 25, 6, 6, jar[2]); R(g, 34, 25, 1, 6, jar[4]); R(g, 39, 25, 1, 6, jar[1]); R(g, 35, 28, 4, 3, jar[3]);
    R(g, 33, 31, 8, 3, PK[0]); R(g, 34, 31, 6, 2, PK[2]); R(g, 35, 32, 1, 1, '#7fd08f');
    // bình nước sâm: thân bầu, vòi nhỏ
    R(g, 43, 26, 9, 8, '#5e5a30'); R(g, 44, 27, 7, 6, '#c9c07a'); R(g, 44, 27, 7, 1, '#e6e0a8'); R(g, 44, 28, 1, 4, '#f2eec0'); R(g, 50, 28, 1, 5, '#a8a05a');
    R(g, 46, 25, 3, 1, PW[1]); R(g, 47, 32, 2, 1, PM[2]);
    // quầy trước: mặt gỗ sáng có viền, thân ốp ván đứng, chân đế tối
    slab(g, 8, 50, 94, 7, 9, ['#4a2a18', '#7a4a2c', '#b8845a', '#d8a878', '#f2c890', '#a06c42'], { legs: 0 });
    for (let x = 12; x < 100; x += 6) { R(g, x, 59, 1, 7, '#5f381f'); R(g, x + 1, 59, 1, 7, '#8a5a36'); }
    R(g, 8, 65, 94, 1, '#5f381f');
    // máy tính tiền, ly chờ, rổ bánh mì que
    box(g, 84, 45, 12, 6, PK); R(g, 85, 46, 10, 3, '#4fae88'); R(g, 85, 46, 10, 1, '#9ae8c4'); R(g, 86, 47, 3, 1, '#2a6a52');
    for (const x of [64, 69]) { R(g, x - 1, 46, 6, 6, PWH[0]); R(g, x, 47, 4, 4, PWH[3]); R(g, x, 47, 1, 4, PWH[4]); R(g, x, 46, 4, 1, PWH[2]); }
    R(g, 73, 45, 8, 7, '#6a4420'); R(g, 74, 46, 6, 5, '#c08440'); R(g, 74, 46, 6, 1, '#e0a858');
    for (const bx of [74, 76, 78]) { R(g, bx, 43, 1, 4, '#e8c07a'); R(g, bx, 43, 1, 1, '#fbe2a8'); }
    if (lq >= 3) {                                                                          // tủ bánh ngọt kính có đèn trên quầy
      R(g, 17, 39, 32, 13, '#5a6a72'); R(g, 18, 40, 30, 11, '#d9e6ea'); R(g, 18, 40, 30, 1, '#ffffff'); R(g, 19, 41, 28, 4, '#fff8e0');
      R(g, 18, 45, 30, 1, '#9ab0b8');
      for (let i = 0; i < 4; i++) { const c = [['#f2c6d0', '#fbe2ea'], ['#d8a05a', '#f2c88a'], ['#8a5a3a', '#b07a50'], ['#f4f1ea', '#ffffff']][i]; R(g, 20 + i * 7, 46, 5, 3, c[0]); R(g, 20 + i * 7, 46, 5, 1, c[1]); R(g, 20 + i * 7, 49, 5, 1, '#9ab0b8'); }
      R(g, 19, 41, 1, 9, '#ffffff');
    }
    if (lq >= 4) {                                                                          // tháp ủ cold brew: khung gỗ, bình trên nhỏ giọt xuống bình dưới
      R(g, 94, 20, 10, 15, PW[0]); R(g, 95, 21, 1, 13, PW[2]); R(g, 102, 21, 1, 13, PW[1]); R(g, 95, 21, 8, 1, PW[3]); R(g, 95, 27, 8, 1, PW[2]);
      R(g, 96, 22, 6, 3, '#d9e6ea'); R(g, 97, 22, 4, 1, '#ffffff'); R(g, 97, 23, 4, 2, '#7a5a3a'); R(g, 98, 25, 2, 2, '#e4dccc');
      R(g, 96, 29, 6, 4, '#d9e6ea'); R(g, 97, 29, 4, 1, '#ffffff'); R(g, 96, 31, 6, 2, '#4a2c1c'); R(g, 99, 28, 1, 1, '#4a2c1c');
    }
    if (lq >= 5) {                                                                          // lò nướng inox, cửa kính sáng cam, khay croissant
      box(g, 70, 24, 23, 10, PM); R(g, 72, 26, 14, 6, '#3a2a22'); R(g, 73, 27, 12, 4, '#f2a04a'); R(g, 73, 27, 12, 1, '#ffc070');
      for (let i = 0; i < 3; i++) { R(g, 74 + i * 4, 29, 3, 2, '#e0a858'); R(g, 74 + i * 4, 29, 3, 1, '#f2c88a'); }
      R(g, 88, 26, 3, 1, PK[2]); R(g, 88, 28, 3, 1, PK[2]); R(g, 89, 31, 1, 1, '#e5534b');
    }
  }
  // Chữ điểm 3×5 cho bảng neon nhỏ (chữ VT323 6px bị nhoè)
  const GLYPH = { C: ['111', '100', '100', '100', '111'], H: ['101', '101', '111', '101', '101'], I: ['111', '010', '010', '010', '111'], L: ['100', '100', '100', '100', '111'],
    A: ['010', '101', '111', '101', '101'], P: ['110', '101', '110', '100', '100'], E: ['111', '100', '110', '100', '111'], O: ['111', '101', '101', '101', '111'], D: ['110', '101', '101', '101', '110'] };
  // Chữ có dấu: chữ gốc + điểm dấu (toạ độ so với góc trên trái chữ)
  const MARK = { 'À': ['A', [[0, -2], [1, -1]]], 'Ê': ['E', [[0, -1], [1, -2], [2, -1]]], 'Ọ': ['O', [[1, 6]]], 'Đ': ['D', [[-1, 2]]] };
  function pixText(g, text, x, y, c) {
    g.fillStyle = c;
    for (const ch of text) {
      const m = MARK[ch], G = GLYPH[m ? m[0] : ch];
      if (G) G.forEach((row, j) => [...row].forEach((b, i) => { if (b === '1') g.fillRect(x + i, y + j, 1, 1); }));
      if (m) for (const [dx, dy] of m[1]) g.fillRect(x + dx, y + dy, 1, 1);
      x += 4;
    }
  }
  // ---------- Món gắn tường theo cấp (Bước 6B) ----------
  function extras(g, lv) {
    // Wifi: cục phát gắn cao trên tường sau (cạnh cửa sổ), cấp càng cao càng nhiều râu
    const wx = 105, wy = 3;
    for (let i = 0; i <= Math.min(2, lv.wifi); i++) { R(g, wx + 1 + i * 3, wy - 3, 1, 3, PK[0]); }
    box(g, wx, wy, 9, 4, lv.wifi >= 2 ? PK : PWH, { noHi: true }); R(g, wx + 1, wy + 2, 1, 1, '#7fd08f'); R(g, wx + 3, wy + 2, 1, 1, lv.wifi ? '#7fd08f' : '#3a3a40');
    if (lv.wifi >= 3) { R(g, 293, 63, 1, 3, PK[0]); R(g, 296, 63, 1, 3, PK[0]); box(g, 292, 66, 6, 4, PWH, { noHi: true }); R(g, 293, 68, 1, 1, '#7fd08f'); }   // cục phát thứ hai phủ sóng lầu
    // Quạt treo tường hai bên tường trái / phải; máy lạnh gắn cao trên tường sau
    if (lv.lanh === 1) for (const [x, y] of [[7, 46], [294, 54]]) {                       // quạt treo tường: lồng tròn, cánh xanh, nút giữa
      R(g, x - 4, y - 5, 9, 11, PK[0]); R(g, x - 5, y - 4, 11, 9, PK[0]);
      R(g, x - 3, y - 4, 7, 9, PM[2]); R(g, x - 4, y - 3, 9, 7, PM[2]); R(g, x - 3, y - 4, 7, 1, PM[3]);
      R(g, x - 3, y - 1, 3, 2, '#5a9ac8'); R(g, x + 1, y - 1, 3, 2, '#5a9ac8'); R(g, x - 1, y - 3, 2, 3, '#7ab8e0'); R(g, x - 1, y + 1, 2, 3, '#4a88b8');
      R(g, x - 1, y - 1, 2, 2, PK[2]); R(g, x, y + 5, 1, 3, PK[1]);
    }
    if (lv.lanh >= 2) {
      const ac = x => { box(g, x, 1, 22, 7, PWH); R(g, x + 1, 5, 20, 1, PWH[1]); R(g, x + 1, 6, 20, 1, PM[1]); R(g, x + 18, 3, 2, 1, '#7fd08f'); };
      ac(66); if (lv.lanh >= 3) ac(232);
      if (lv.lanh >= 4) for (const x of [66, 232]) { R(g, x + 2, 3, 10, 1, '#3d6fa8'); R(g, x + 14, 3, 2, 1, '#7fd0f0'); }   // máy inverter: viền xanh
    }
    if (lv.lanh >= 5) {                                                                     // máy lọc không khí đứng cạnh cửa sổ, rèm cách nhiệt kéo nửa
      shadowR(g, 106, 44, 8); box(g, 106, 31, 8, 14, PWH); for (const y of [34, 36, 38]) R(g, 107, y, 6, 1, PWH[1]); R(g, 108, 41, 4, 1, '#7fd0f0'); R(g, 107, 32, 6, 1, PM[2]);
      R(g, 120, 10, 80, 5, '#e8dcc0'); for (let x = 121; x < 200; x += 4) R(g, x, 14, 2, 1, '#c9b890');
    }
    // Rèm cửa sổ (hai máy lạnh)
    if (lv.lanh >= 3) {
      R(g, 116, 7, 88, 2, PK[1]); R(g, 116, 7, 88, 1, PK[3]);                                // thanh treo rèm
      for (const x of [116, 198]) { R(g, x, 9, 6, 20, '#7a2220'); R(g, x + 1, 9, 4, 19, '#c8443a'); R(g, x + 2, 9, 1, 19, '#e06a5a'); R(g, x + 4, 9, 1, 19, '#a03430'); }
    }
    // Trang trí: đèn dây vàng dọc tường sau, tranh, cây treo tường
    if (lv.trangtri >= 1) for (let x = 6; x < W - 6; x += 2) { const y = 6 + Math.round(Math.sin(x / 9) * 1.5 + 1.5); R(g, x, y, 1, 1, '#5a4636'); if (x % 8 === 0) R(g, x, y + 1, 1, 2, x % 16 ? '#ffd166' : '#ffb84d'); }
    if (lv.trangtri >= 2) { R(g, 0, 60, 4, 14, '#6d4c35'); R(g, 1, 62, 3, 10, '#7fb8d8'); R(g, 0, 80, 4, 12, '#6d4c35'); R(g, 1, 82, 3, 8, '#e8c48a'); }
    if (lv.trangtri >= 3) for (let x = 106; x < 116; x += 3) for (let y = 14; y < 30; y += 3) R(g, x, y, 2, 2, (x + y) % 2 ? '#4f8a45' : '#6aa65a');
    if (lv.trangtri >= 4) {                                                                 // góc chụp hình: viền neon hồng quanh cửa sổ, chữ CHILL trên ốp gỗ, ảnh polaroid
      R(g, 118, 8, 84, 1, '#ff6ad5'); R(g, 118, 8, 1, 22, '#ff6ad5'); R(g, 201, 8, 1, 22, '#ff6ad5');
      R(g, 123, 11, 24, 8, '#2a1f2a'); R(g, 127, 9, 1, 2, '#5a4636'); R(g, 142, 9, 1, 2, '#5a4636');
      g.globalAlpha = 0.3; R(g, 122, 10, 26, 10, '#ff6ad5'); g.globalAlpha = 1; R(g, 123, 11, 24, 8, '#2a1f2a');
      pixText(g, 'CHILL', 126, 13, '#ff9ae6');
      for (let i = 0; i < 3; i++) { R(g, 104 + i * 4, 9 + (i % 2), 3, 4, '#f4f1ea'); R(g, 104 + i * 4, 9 + (i % 2), 3, 2, ['#7fb8d8', '#f2a6c0', '#a8c860'][i]); }
    }
    if (lv.trangtri >= 5) {                                                                 // bể thuỷ sinh trên bậu cửa sổ, rêu ốp gỗ hai bên
      R(g, 139, 20, 34, 9, '#6d4c35'); R(g, 140, 21, 32, 7, '#5ab0c8'); R(g, 140, 21, 32, 1, '#9ad8f0'); R(g, 140, 26, 32, 2, '#c8b07a');
      for (const x of [143, 150, 165]) { R(g, x, 23, 1, 3, '#4f8a45'); R(g, x + 1, 22, 1, 4, '#6aa65a'); }
      R(g, 155, 23, 3, 2, '#f2a04a'); R(g, 160, 24, 2, 1, '#e5534b'); R(g, 168, 23, 2, 1, '#f2d36b');
      for (const x of [119, 199]) for (let y = 9; y < 27; y += 2) R(g, x + ((y >> 1) % 2), y, 2, 2, y % 4 ? '#4f8a45' : '#6aa65a');   // dây trầu bà rủ hai bên cửa sổ
    }
    // Sách thêm: chồng sách + xe đẩy sách cạnh góc đọc
    const stack = (x, y, L) => { shadowR(g, x, y + 3, L[0][0]); L.forEach(([w, c], i) => { const yy = y - i * 3; R(g, x - 1, yy - 1, w + 2, 5, '#2a1c16'); R(g, x, yy, w, 3, c); R(g, x, yy, w, 1, 'rgba(255,255,255,0.35)'); R(g, x + w - 2, yy + 1, 2, 2, '#f4f1ea'); }); };
    if (lv.sach >= 1) stack(282, 70, [[9, BOOK[2]], [9, BOOK[3]], [8, BOOK[4]], [9, BOOK[5]]]);
    if (lv.sach >= 2) {                                                                     // xe đẩy sách: thùng gỗ hai ngăn, bánh xe
      shadowR(g, 198, 81, 8); R(g, 197, 69, 10, 12, PW[0]); R(g, 198, 70, 8, 10, PW[2]); R(g, 198, 70, 8, 1, PW[3]); R(g, 198, 75, 8, 1, PW[1]);
      for (let i = 0; i < 4; i++) { R(g, 199 + i * 2, 71, 1, 4, BOOK[i]); R(g, 199 + i * 2, 76, 1, 3, BOOK[i + 4]); }
      R(g, 198, 81, 2, 1, PK[0]); R(g, 204, 81, 2, 1, PK[0]);
    }
    if (lv.sach >= 3) { const C = ['#e5534b', '#3d6fa8', '#f2b705', '#4f9a80']; shadowR(g, 266, 73, 12); for (let i = 0; i < 4; i++) { const yy = 70 - i * 3, w = 12 - i; R(g, 265, yy - 1, w + 2, 5, '#2a1c16'); R(g, 266, yy, w, 3, C[i]); R(g, 266, yy, w, 1, '#ffffff'); R(g, 268, yy + 1, 3, 1, 'rgba(255,255,255,0.5)'); } }   // chồng hộp boardgame
    if (lv.sach >= 4) { slab(g, 236, 56, 14, 4, 2, PW, { legs: 1 }); for (const x of [238, 244]) { box(g, x, 52, 4, 5, PK, { noHi: true }); R(g, x + 1, 53, 2, 3, '#e4dccc'); } }   // kệ máy đọc sách
  }
  // ---------- Cầu thang lên tầng 2 (tường phải, x 284–300, y 80–148) ----------
  function stairs(g, lg) {
    if (!lg) return;
    R(g, 283, 78, 17, 10, '#2b2228'); R(g, 284, 79, 15, 8, '#3a2c28');                     // lỗ lên gác
    R(g, 284, 87, 16, 62, PW[0]);
    for (let y = 88; y < 148; y += 5) { R(g, 285, y, 14, 4, PW[2]); R(g, 285, y, 14, 1, PW[3]); R(g, 286, y, 4, 1, PW[4]); R(g, 285, y + 3, 14, 1, PW[1]); }
    shadowR(g, 284, 148, 16);
    R(g, 282, 81, 4, 68, PW[0]); R(g, 283, 82, 2, 66, PW[1]); R(g, 283, 82, 1, 66, PW[3]);   // tay vịn
    for (let y = 86; y < 146; y += 8) R(g, 283, y, 2, 2, '#4a3020');
    if (lg === 'xay') {                                                                     // đang sửa lầu trên: rào dây đỏ trắng, xô vữa, bao xi măng
      for (let x = 283; x < 300; x += 4) { R(g, x, 140, 2, 2, '#e5534b'); R(g, x + 2, 140, 2, 2, '#f4f1ea'); }
      R(g, 283, 138, 1, 8, '#3a3a40'); R(g, 299, 138, 1, 8, '#3a3a40');
      R(g, 270, 146, 8, 7, '#9aa3ad'); R(g, 270, 146, 8, 1, '#c9ced4'); R(g, 271, 147, 6, 2, '#b8b0a4');
      R(g, 256, 148, 12, 6, '#d8ccb0'); R(g, 256, 148, 12, 1, '#ece2c8'); R(g, 259, 150, 6, 1, '#8a7a5a');
      R(g, 287, 82, 10, 1, '#f4f1ea'); R(g, 288, 84, 2, 2, '#ffe6a0');                        // ánh đèn thợ trên lầu
    } else { R(g, 286, 80, 12, 1, '#ffe6a0'); R(g, 296, 150, 4, 6, '#2f3a35'); R(g, 297, 151, 2, 2, '#7fd08f'); }   // đèn lầu, bảng đặt phòng ở chân cầu thang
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
      shadowR(g, x, 47, 30);
      R(g, x - 1, 3, 32, 45, PW[0]); R(g, x, 4, 30, 43, PW[2]); R(g, x, 4, 30, 1, PW[3]); R(g, x, 4, 1, 43, PW[3]); R(g, x + 29, 5, 1, 42, PW[1]);
      R(g, x + 2, 5, 26, 40, '#3a2418');
      for (let r = 0; r < 5; r++) {
        const y = 6 + r * 8;
        for (let bx = x + 2; bx < x + 28; bx += 2) {
          const hgt = 4 + Math.floor(hash(bx * 3 + y) * 3);
          if (hash(bx + y * 7) < 0.08) continue;
          const c = BOOK[Math.floor(hash(bx * 11 + y) * BOOK.length)], lean = hash(bx * 5 + y) < 0.06;
          R(g, bx, y + 7 - hgt, 2, hgt, c); R(g, bx, y + 7 - hgt, 1, hgt, 'rgba(255,255,255,0.22)'); R(g, bx + 1, y + 7 - hgt, 1, hgt, 'rgba(0,0,0,0.18)');
          if (hgt >= 5) R(g, bx, y + 8 - hgt + 1, 2, 1, 'rgba(255,240,200,0.55)');           // nhãn gáy sách
          if (lean) { R(g, bx + 2, y + 3, 2, 4, c); bx += 2; }
        }
        R(g, x + 1, y + 7, 28, 1, PW[3]); R(g, x + 1, y + 8, 28, 1, PW[1]);               // tấm kệ: mép sáng, bóng dưới
      }
      R(g, x, 45, 30, 2, PW[1]); R(g, x, 47, 30, 1, PW[0]);
    }
    // thảm góc đọc sách
    R(g, 205, 51, 76, 30, '#5a2222'); R(g, 206, 52, 74, 28, '#e8c48a'); R(g, 207, 53, 72, 26, '#8a3a3a'); R(g, 209, 55, 68, 22, '#b5523b');
    R(g, 209, 55, 68, 1, '#c86a50');
    for (let x = 213; x < 274; x += 8) { R(g, x, 65, 4, 2, '#e8c48a'); R(g, x + 1, 64, 2, 1, '#e8c48a'); R(g, x + 1, 67, 2, 1, '#e8c48a'); }
    for (let x = 206; x < 280; x += 3) { R(g, x, 50, 1, 1, '#e8c48a'); R(g, x + 1, 81, 1, 1, '#e8c48a'); }   // tua rua hai đầu thảm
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
    R(g, t.x - 27, t.y - 15, 54, 40, '#4a6246'); R(g, t.x - 26, t.y - 14, 52, 38, '#e8dcc0'); R(g, t.x - 25, t.y - 13, 50, 36, '#6f8a6a'); R(g, t.x - 23, t.y - 11, 46, 32, '#8aa884');
    R(g, t.x - 23, t.y - 11, 46, 1, '#a0bc98');
    for (let x = t.x - 19; x < t.x + 21; x += 6) { R(g, x, t.y + 3, 3, 1, '#c0d8b4'); R(g, x + 1, t.y + 2, 1, 3, '#c0d8b4'); }
  }

  // ---------- Bàn, ghế ----------
  const WOOD = '#9a6a44', WOOD_HI = '#c08a5c', WOOD_SIDE = '#6d4426';
  function table(g, t) {
    const x = t.x, y = t.y;
    table0(g, t);
    if (t.outlet && DTC.Cafe && DTC.Cafe.own && DTC.Cafe.lv('dien') >= 3) {                 // Ổ điện cấp 3: đế sạc không dây sáng xanh, đèn bàn
      if (t.shape === 'wall') R(g, 15, y - 3, 4, 2, '#7fd0f0');
      else if (t.shape === 'solo') { R(g, x + 3, y - 3, 3, 2, '#7fd0f0'); lamp(g, x - 6, y - 4); }
    }
  }
  // Đèn bàn nhỏ: đế, cần, chao vàng có viền
  function lamp(g, x, y) {
    R(g, x - 2, y, 4, 2, '#2a2a30'); R(g, x - 1, y, 2, 1, '#5a5a62');
    R(g, x - 1, y - 5, 1, 5, '#3a3a40');
    R(g, x - 3, y - 8, 6, 4, '#8a6a20'); R(g, x - 2, y - 8, 4, 3, '#f2d36b'); R(g, x - 2, y - 8, 2, 1, '#fff0a8');
  }
  function table0(g, t) {
    const x = t.x, y = t.y;
    if (t.shape === 'wall') {                                                                // bàn gỗ gắn tường trái, đèn bàn nhỏ
      slab(g, 4, y - 6, 18, 12, 3, PW, { legs: 0 });
      lamp(g, 7, y - 4);
    } else if (t.shape === 'solo') {
      slab(g, x - 8, y - 5, 16, 10, 3, PW);
      if (t.piece && t.outlet) { R(g, x - 2, y - 4, 5, 3, '#8a8478'); R(g, x - 2, y - 4, 4, 2, '#f4f1ea'); R(g, x - 1, y - 3, 1, 1, '#3a3a40'); R(g, x + 1, y - 3, 1, 1, '#3a3a40'); }   // ổ âm bàn
    } else if (t.shape === 'long') {
      slab(g, x - 23, y - 5, 46, 12, 3, PW, { grain: true });
    } else if (t.shape === 'round') {
      // bàn tròn: hàng ngang rộng hẹp dần, viền, mặt sáng góc trên trái, một chân giữa
      const rows = [16, 20, 24, 26, 26, 26, 24, 20, 16], y0 = y - 4;
      shadowR(g, x - 9, y + 11, 18);
      R(g, x - 2, y + 7, 4, 5, PW[0]); R(g, x - 1, y + 7, 2, 4, PW[1]);
      rows.forEach((w, j) => R(g, x - w / 2 - 1, y0 + j - 1, w + 2, 3, PW[0]));
      rows.forEach((w, j) => R(g, x - w / 2, y0 + j, w, 1, j < 2 ? PW[3] : j > 6 ? PW[5] : PW[2]));
      [24, 20, 14].forEach((w, j) => R(g, x - w / 2, y0 + 9 + j, w, 1, j === 2 ? PW[0] : PW[1]));
      R(g, x - 7, y0 + 2, 5, 1, PW[4]); R(g, x - 9, y0 + 3, 2, 1, PW[4]);
    } else if (t.shape === 'arm') {                                                          // ghế bành nhung xanh + bàn nhỏ có đèn
      const V = ['#163428', '#24503e', '#2f6a52', '#3f8a6a', '#6ab894'];
      shadowR(g, x - 9, y + 3, 18);
      R(g, x - 9, y - 13, 18, 17, V[0]);                                                     // viền cả ghế
      R(g, x - 8, y - 12, 16, 7, V[2]); R(g, x - 8, y - 12, 16, 1, V[3]); R(g, x - 6, y - 11, 5, 1, V[4]);   // lưng
      for (const k of [-4, 0, 4]) R(g, x + k, y - 9, 1, 1, V[1]);                            // nút bọc lưng
      R(g, x - 8, y - 6, 3, 9, V[2]); R(g, x - 8, y - 6, 3, 1, V[3]); R(g, x + 5, y - 6, 3, 9, V[1]); R(g, x + 5, y - 6, 3, 1, V[2]);   // tay vịn
      R(g, x - 5, y - 5, 10, 7, V[3]); R(g, x - 5, y - 5, 10, 1, V[4]); R(g, x - 5, y + 1, 10, 1, V[2]);  // nệm ngồi
      R(g, x - 8, y + 3, 16, 1, V[1]);
      slab(g, x + 11, y - 6, 7, 6, 2, PW, { legs: 1 });
      lamp(g, x + 14, y - 5);
    }
  }
  // Ghế theo cấp Ghế ngồi: 0 gỗ cứng · 1 nệm đỏ · 2 ghế tựa nệm xanh · 3 ghế êm bọc nỉ vàng · 4 công thái học · 5 da
  const SEAT = [null, ['#b5523b', '#d06a50'], ['#3d6f8a', '#5a8aa8'], ['#c9a04a', '#e8c070'], ['#3a3a40', '#5a5a62'], ['#b8743a', '#d8a060']];   // 4 công thái học lưới đen · 5 bọc da bò sáng
  // Bảng màu nệm theo cấp: [viền, tối, giữa, sáng, bóng]
  const PAD = [null,
    ['#6a2418', '#8e3a2a', '#b5523b', '#d06a50', '#ee9a7a'],
    ['#1c3a4e', '#2e5a74', '#3d6f8a', '#5a8aa8', '#94c0da'],
    ['#6a4a14', '#a8802e', '#c9a04a', '#e8c070', '#fbe2a0'],
    ['#141418', '#26262c', '#3a3a40', '#55555e', '#7a7a86'],
    ['#4a2410', '#8a4e22', '#b8743a', '#d8a060', '#f4cc94']];
  // Ghế nhìn từ trên xéo, s = { x, y (mép dưới mặt ngồi), dir }. down: ngồi quay mặt ra (lưng ghế phía trên) · up: quay lưng (lưng ghế vẽ sau người, chairBack) · left: bàn gắn tường
  function chair(g, s, t, lv = 0) {
    if (t.shape === 'arm') return;
    const x = s.x, y = s.y, P = PAD[lv], F = lv === 4 ? PAD[4] : PW;
    if (s.dir === 'left') {                                                                  // mặt ngồi + lưng bên phải
      shadowR(g, x - 3, y + 1, 9);
      R(g, x - 4, y - 4, 9, 6, F[0]); R(g, x - 3, y - 3, 7, 4, F[2]); R(g, x - 3, y - 3, 7, 1, F[3]);
      if (P) { R(g, x - 3, y - 3, 6, 3, P[2]); R(g, x - 3, y - 3, 6, 1, P[3]); R(g, x - 2, y - 3, 2, 1, P[4]); }
      R(g, x - 3, y + 1, 1, 2, F[0]); R(g, x + 3, y + 1, 1, 2, F[0]);
      R(g, x + 3, y - 11, 4, 12, F[0]); R(g, x + 4, y - 10, 2, 10, F[1]); R(g, x + 4, y - 10, 1, 10, F[2]);   // lưng ghế
      if (lv >= 2) { R(g, x + 4, y - 9, 2, 7, P[2]); R(g, x + 4, y - 9, 1, 7, P[3]); }
      if (lv === 4) for (let k = y - 9; k < y - 2; k += 2) R(g, x + 5, k, 1, 1, '#7a7a86');
      if (lv === 5) { R(g, x + 5, y - 7, 1, 1, P[0]); R(g, x + 5, y - 4, 1, 1, P[0]); }
      return;
    }
    if (lv === 4) {                                                                         // ghế công thái học: chân sao bánh xe, nệm lưới, lưng lưới
      shadowR(g, x - 4, y + 3, 9);
      R(g, x - 4, y + 2, 9, 1, '#2a2a30'); R(g, x, y + 1, 1, 2, '#5a5a62'); R(g, x - 4, y + 3, 1, 1, '#141418'); R(g, x + 4, y + 3, 1, 1, '#141418'); R(g, x, y + 3, 1, 1, '#141418');
      if (s.dir === 'down') { R(g, x - 4, y - 12, 9, 8, P[0]); R(g, x - 3, y - 11, 7, 6, P[1]); for (let k = x - 3; k < x + 4; k += 2) R(g, k, y - 11, 1, 6, P[2]); R(g, x - 3, y - 11, 7, 1, P[3]); }
      R(g, x - 4, y - 4, 9, 6, P[0]); R(g, x - 3, y - 3, 7, 4, P[2]); R(g, x - 3, y - 3, 7, 1, P[3]); R(g, x - 2, y - 3, 2, 1, P[4]);
      return;
    }
    shadowR(g, x - 3, y + 2, 8);
    R(g, x - 4, y + 1, 2, 3, F[0]); R(g, x + 3, y + 1, 2, 3, F[0]); R(g, x - 3, y + 1, 1, 2, F[1]); R(g, x + 3, y + 1, 1, 2, F[1]);   // chân trước
    if (s.dir === 'down') {                                                                 // lưng ghế phía sau (trên mặt ngồi): hai trụ + thanh ngang / nệm tựa
      R(g, x - 4, y - 11, 9, 8, F[0]);
      R(g, x - 3, y - 10, 1, 7, F[2]); R(g, x + 3, y - 10, 1, 7, F[1]);
      R(g, x - 2, y - 10, 5, 2, F[3]); R(g, x - 2, y - 10, 5, 1, F[4]);
      if (lv >= 2) { R(g, x - 2, y - 8, 5, 4, P[2]); R(g, x - 2, y - 8, 5, 1, P[3]); R(g, x - 1, y - 8, 2, 1, P[4]); }
      else { R(g, x - 2, y - 8, 5, 4, F[0]); R(g, x - 2, y - 6, 5, 1, F[2]); }
      if (lv === 5) { R(g, x - 1, y - 6, 1, 1, P[0]); R(g, x + 1, y - 6, 1, 1, P[0]); }
    }
    R(g, x - 4, y - 4, 9, 6, F[0]);                                                          // mặt ngồi
    R(g, x - 3, y - 3, 7, 3, F[2]); R(g, x - 3, y - 3, 7, 1, F[3]); R(g, x - 3, y, 7, 1, F[1]);
    if (P) {                                                                                // nệm: sáng trên, bóng góc trái, nút bọc (da)
      const big = lv >= 3;
      R(g, x - (big ? 3 : 2), y - 3, big ? 7 : 5, 3, P[2]); R(g, x - (big ? 3 : 2), y - 3, big ? 7 : 5, 1, P[3]); R(g, x - 2, y - 3, 2, 1, P[4]);
      if (lv === 5) { R(g, x - 1, y - 1, 1, 1, P[0]); R(g, x + 1, y - 1, 1, 1, P[0]); }
    } else R(g, x - 2, y - 3, 3, 1, F[4]);
  }
  // Lưng ghế quay lưng ra (vẽ sau người): thanh tựa ngang trước người
  function chairBack(g, s, t, lv = 0) {
    if (t.shape === 'arm' || s.dir !== 'up') return;
    const x = s.x, y = s.y, P = PAD[lv], F = lv === 4 ? PAD[4] : PW;
    if (lv === 4) { R(g, x - 5, y, 11, 6, P[0]); R(g, x - 4, y + 1, 9, 4, P[1]); for (let k = x - 4; k < x + 5; k += 2) R(g, k, y + 1, 1, 4, P[2]); R(g, x - 4, y + 1, 9, 1, P[3]); return; }
    if (lv === 5) { R(g, x - 6, y, 13, 6, P[0]); R(g, x - 5, y + 1, 11, 4, P[2]); R(g, x - 5, y + 1, 11, 1, P[3]); R(g, x - 4, y + 1, 4, 1, P[4]); R(g, x - 2, y + 3, 1, 1, P[0]); R(g, x + 2, y + 3, 1, 1, P[0]); return; }
    R(g, x - 5, y, 11, lv >= 2 ? 6 : 5, F[0]);
    R(g, x - 4, y + 1, 9, 1, F[3]); R(g, x - 4, y + 2, 9, lv >= 2 ? 3 : 2, F[2]); R(g, x - 3, y + 1, 3, 1, F[4]);
    if (lv >= 2) { R(g, x - 3, y + 2, 7, 2, P[2]); R(g, x - 3, y + 2, 7, 1, P[3]); }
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
  // Cùng kiểu đồ trong quán: viền theo màu, sáng trên trái, tối dưới phải, bóng đổ. fy: mép tường / sàn (0 = toàn sàn, 24 = toàn tường)
  function pvBg(g, fy, wallC) {
    R(g, 0, 0, 34, fy, wallC || '#efe0c2'); R(g, 0, 0, 34, 1, '#f8eed8');
    if (!wallC) for (let x = 3; x < 34; x += 6) R(g, x, 2, 1, Math.max(0, fy - 6), '#e6d4b2');
    if (fy >= 24) return;
    if (fy > 3) { R(g, 0, fy - 3, 34, 3, '#8a5a3a'); R(g, 0, fy - 3, 34, 1, '#a8744c'); for (let x = 2; x < 34; x += 5) R(g, x, fy - 2, 1, 2, '#74482c'); }
    for (let y = fy, k = 0; y < 24; y += 4, k++) { R(g, 0, y, 34, 4, k % 2 ? '#c69a6a' : '#be9262'); R(g, 0, y + 3, 34, 1, '#a87c4e'); R(g, (k * 13) % 26 + 4, y, 1, 3, '#a87c4e'); }
  }
  // Kệ sách có viền: khung gỗ, các tầng, sách đứng gáy sáng / tối, vài cuốn nghiêng
  function pvShelf(g, x, y, w, h, rows, seed, full) {
    box(g, x, y, w, h, PW, { noHi: true });
    const rh = Math.floor((h - 2) / rows);
    for (let r = 0; r < rows; r++) {
      const ry = y + 1 + r * rh;
      R(g, x + 1, ry, w - 2, rh - 1, '#4a2c1c');
      for (let bx = x + 2, i = 0; bx < x + w - 2; i++) {
        const hv = hash(seed + r * 31 + i * 7);
        if (!full && hv > 0.8) { bx += 2; continue; }
        const bw = hv > 0.5 ? 2 : 1, bh = rh - 2 - (hv > 0.65 ? 1 : 0), c = BOOK[Math.floor(hash(seed * 3 + r * 11 + i) * BOOK.length)];
        R(g, bx, ry + rh - 1 - bh, bw, bh, c); R(g, bx, ry + rh - 1 - bh, 1, 1, '#ffffff33');
        bx += bw;
      }
      R(g, x + 1, ry + rh - 1, w - 2, 1, PW[3]);
    }
  }
  // Sóng wifi: các cung tròn đồng tâm từ (cx, cy)
  function pvArcs(g, cx, cy, n, c) {
    for (let k = 0; k < n; k++) { const r = 3 + k * 3; for (let a = -2.4; a <= -0.74; a += 0.12) R(g, Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 1, 1, k === n - 1 ? c[1] : c[0]); }
  }
  function pvBulbs(g, x0, x1, y, step) {                                                     // đèn dây vàng: dây võng, bóng vàng có quầng
    for (let x = x0; x <= x1; x++) R(g, x, y + Math.round(Math.sin((x - x0) / (x1 - x0) * Math.PI * 2) * 1.2), 1, 1, '#3a2a22');
    for (let x = x0 + 2; x < x1; x += step) { const yy = y + 1 + Math.round(Math.sin((x - x0) / (x1 - x0) * Math.PI * 2) * 1.2); g.globalAlpha = 0.3; R(g, x - 1, yy, 3, 3, '#fff4c2'); g.globalAlpha = 1; R(g, x, yy, 1, 2, '#f2c84a'); R(g, x, yy, 1, 1, '#fff0a8'); }
  }
  const prevCache = {};
  function preview(id, lv) {
    const CL = id === 'soban' && DTC.Cafe && DTC.Cafe.own ? DTC.Cafe.lv('ghe') : 0, key = id + lv + ':' + CL;   // bàn mới vẽ kèm ghế đang có
    if (prevCache[key]) return prevCache[key];
    const cv = document.createElement('canvas'); cv.width = 34; cv.height = 24;
    const g = cv.getContext('2d');
    const st = (x, y, dir) => ({ x, y, dir });
    if (id === 'soban') {                                                                    // món bàn mới thêm ở cấp đó
      pvBg(g, 5);
      if (lv === 1 || lv === 3) {                                                            // cụm hai bàn đơn, laptop, ly
        for (const x of [9, 25]) table0(g, { shape: 'solo', x, y: 10 });
        laptop(g, 9, 8, true); cup(g, 25, 7, '#8a5a3a'); book(g, 20, 9, '#3d6fa8');
        for (const x of [9, 25]) { const s = st(x, 18, 'up'); chair(g, s, { shape: 'solo' }, CL); chairBack(g, s, { shape: 'solo' }, CL); }
      } else if (lv === 4) {                                                                 // bàn dài
        for (const x of [8, 17, 26]) chair(g, st(x, 8, 'down'), { shape: 'long' }, CL);
        slab(g, 2, 8, 30, 9, 3, PW, { grain: true });
        laptop(g, 9, 12, true); cup(g, 18, 10, '#4a2c1c'); book(g, 23, 12, '#c8443a');
        for (const x of [10, 24]) { const s = st(x, 22, 'up'); chairBack(g, s, { shape: 'long' }, CL); }
      } else {                                                                               // bàn tròn 4
        for (const x of [8, 26]) chair(g, st(x, 9, 'down'), { shape: 'round' }, CL);
        table0(g, { shape: 'round', x: 17, y: 10 });
        cup(g, 12, 8, '#8a5a3a'); cup(g, 20, 9, '#f2c6d0'); book(g, 14, 12, '#4f9a80');
        for (const x of [8, 26]) chairBack(g, st(x, 18, 'up'), { shape: 'round' }, CL);
      }
    } else if (id === 'ghe') {
      pvBg(g, 11);
      const x = lv === 3 || lv === 5 ? 9 : 17;
      chair(g, st(x, 19, 'down'), { shape: 'solo' }, lv);
      if (lv === 3 || lv === 5) {                                                            // sofa góc (nỉ vàng) · sofa da + ghế lười
        const P = PAD[lv];
        shadowR(g, 17, 21, 16);
        R(g, 16, 9, 17, 13, P[0]); R(g, 17, 10, 15, 5, P[2]); R(g, 17, 10, 15, 1, P[3]); R(g, 18, 11, 4, 1, P[4]);
        R(g, 17, 15, 15, 5, P[3]); R(g, 17, 15, 15, 1, P[4]); R(g, 24, 15, 1, 5, P[2]);     // hai nệm ngồi
        R(g, 17, 20, 15, 1, P[1]);
        if (lv === 5) for (const bx of [20, 24, 28]) R(g, bx, 12, 1, 1, P[0]);                // nút bọc da
        else { R(g, 27, 11, 4, 4, '#c8443a'); R(g, 27, 11, 4, 1, '#e86a5a'); }               // gối tựa
      }
    } else if (id === 'dien') {
      pvBg(g, 12);
      slab(g, 4, 13, 26, 6, 3, PW);
      laptop(g, 11, 15, true); cup(g, 21, 13, '#8a5a3a');
      if (lv === 0) {                                                                        // ổ cũ ố vàng, dây vắt
        box(g, 26, 3, 5, 5, ['#8a7a5a', '#b8a888', '#dcd0b0', '#ece4cc', '#f4eedc'], { noHi: true }); R(g, 27, 5, 1, 1, '#3a3a40'); R(g, 29, 5, 1, 1, '#3a3a40');
        for (let k = 0; k < 8; k++) R(g, 27 - k, 8 + Math.round(Math.sin(k / 2.5) * 1.5) + (k >> 1), 1, 1, '#2a2a30');
      } else {
        box(g, 3, 6, 12, 3, PWH); for (const ox of [5, 8, 11]) R(g, ox, 7, 1, 1, '#3a3a40'); R(g, 13, 7, 1, 1, '#e5534b');   // ổ dài trên ốp tường
        for (let k = 0; k < 5; k++) R(g, 9 + k, 9 + (k >> 1), 1, 1, '#2a2a30');
      }
      if (lv >= 2) { R(g, 16, 13, 5, 3, PWH[0]); R(g, 16, 13, 4, 2, PWH[3]); R(g, 17, 14, 1, 1, '#3a3a40'); R(g, 19, 14, 1, 1, '#3a3a40'); }   // ổ âm mặt bàn
      if (lv >= 3) {                                                                         // đế sạc không dây sáng xanh + đèn bàn
        R(g, 23, 15, 6, 3, '#121216'); R(g, 24, 16, 4, 1, '#7fd0f0'); R(g, 25, 14, 2, 3, '#3a3a40');
        lamp(g, 28, 14); g.globalAlpha = 0.25; R(g, 24, 10, 8, 3, '#fff4c2'); g.globalAlpha = 1;
      }
    } else if (id === 'wifi') {
      pvBg(g, 16);
      slab(g, 6, 14, 22, 4, 2, PW, { legs: 0 });                                             // kệ treo tường
      const C = [['#3d6fa8', '#7fb8e8'], ['#2f8a5a', '#7fd08f']][lv >= 2 ? 1 : 0];
      if (lv >= 2) { box(g, 8, 10, 6, 4, PWH); R(g, 9, 11, 1, 1, '#7fd08f'); R(g, 11, 11, 1, 1, '#7fd08f'); }   // cục quang trắng
      box(g, 16, 10, 10, 4, PK); R(g, 18, 12, 1, 1, '#7fd08f'); R(g, 20, 12, 1, 1, '#7fd08f'); R(g, 22, 12, 1, 1, lv ? '#7fd08f' : '#f2b705');
      const ant = lv === 0 ? [21] : lv === 1 ? [17, 25] : [16, 19, 22, 25];
      for (const ax of ant) { R(g, ax, 4, 1, 6, PK[0]); R(g, ax, 4, 1, 1, PK[3]); }
      pvArcs(g, 21, 6, Math.min(3, lv + 1), C);
      if (lv >= 3) { R(g, 3, 1, 7, 2, PWH[0]); R(g, 4, 1, 5, 1, PWH[4]); R(g, 6, 3, 1, 1, '#7fd0f0'); R(g, 25, 1, 7, 2, PWH[0]); R(g, 26, 1, 5, 1, PWH[4]); R(g, 28, 3, 1, 1, '#7fd0f0'); }   // điểm phát sóng trên trần
    } else if (id === 'lanh') {
      pvBg(g, 20);
      if (lv >= 3) for (const [cx, sg] of [[1, 1], [29, -1]]) {                             // rèm hai bên (đỏ, cấp 5 rèm cách nhiệt kem)
        const P = lv >= 5 ? ['#8a7a5a', '#c8b48a', '#e8dcc0', '#f4ecd8'] : ['#6a2418', '#8e3a2a', '#c8443a', '#e86a5a'];
        R(g, cx - 1, 2, 6, 18, P[0]); R(g, cx, 2, 4, 17, P[2]); R(g, cx + (sg > 0 ? 1 : 2), 3, 1, 16, P[1]); R(g, cx + (sg > 0 ? 3 : 0), 3, 1, 16, P[3]);
        R(g, 0, 1, 34, 1, '#3a2a22');
      }
      if (lv === 0) {                                                                        // quạt trần cũ: cần, bầu, cánh gỗ
        R(g, 16, 0, 2, 5, PK[2]); box(g, 14, 5, 6, 3, PM); R(g, 3, 7, 11, 2, PW[0]); R(g, 4, 7, 9, 1, PW[3]); R(g, 20, 7, 11, 2, PW[0]); R(g, 21, 7, 9, 1, PW[3]);
        R(g, 15, 8, 4, 2, PM[1]);
      } else if (lv === 1) {                                                                 // quạt treo tường: lồng tròn, cánh xanh
        const cx = 17, cy = 9;
        for (let a = 0; a < 6.3; a += 0.15) R(g, Math.round(cx + Math.cos(a) * 7), Math.round(cy + Math.sin(a) * 7), 1, 1, PM[0]);
        for (let a = 0; a < 6.3; a += 0.2) R(g, Math.round(cx + Math.cos(a) * 6), Math.round(cy + Math.sin(a) * 6), 1, 1, PM[3]);
        for (const [dx, dy] of [[-4, -2], [2, -4], [3, 2], [-3, 3]]) { R(g, cx + dx, cy + dy, 3, 2, '#3d8ac0'); R(g, cx + dx, cy + dy, 2, 1, '#7fc0e8'); }
        box(g, cx - 1, cy - 1, 3, 3, PK); R(g, cx - 1, cy + 7, 3, 6, PK[2]); R(g, cx - 3, cy + 12, 7, 2, PK[1]);
      } else {                                                                               // máy lạnh treo tường
        const two = lv === 3, ac = (x, w) => { box(g, x, 4, w, 7, PWH); R(g, x + 1, 9, w - 2, 1, PWH[1]); R(g, x + w - 4, 6, 2, 1, '#4fe07a'); if (lv >= 4) { R(g, x + 2, 6, w - 8, 1, '#7fb8e8'); } };
        if (two) { ac(7, 10); ac(19, 10); } else ac(8, 18);
        for (let i = 0; i < 4; i++) R(g, 10 + i * 4, 13 + (i % 2) * 2, 2, 1, '#bfe6f8');      // hơi lạnh
        if (lv >= 5) { box(g, 26, 12, 5, 9, PWH); R(g, 27, 14, 3, 1, PWH[1]); R(g, 27, 16, 3, 1, PWH[1]); R(g, 28, 19, 1, 1, '#7fd0f0'); shadowR(g, 26, 21, 6); }   // máy lọc không khí
      }
    } else if (id === 'quay') {
      pvBg(g, 13);
      if (lv === 0 || lv === 1) {                                                            // máy pha cũ đen nhỏ
        box(g, 3, 5, 9, 8, PK); R(g, 5, 7, 5, 2, PK[1]); R(g, 6, 11, 3, 2, PM[2]); R(g, 10, 6, 1, 1, '#e5534b');
      } else {                                                                               // máy espresso inox hai họng
        box(g, 2, 3, 13, 10, PM); R(g, 3, 5, 11, 2, PM[1]); for (const hx of [4, 10]) { R(g, hx, 9, 3, 2, PK[2]); R(g, hx + 1, 11, 1, 1, PK[0]); }
        R(g, 7, 4, 3, 1, '#e5534b'); R(g, 3, 2, 3, 1, PWH[3]); R(g, 8, 2, 3, 1, PWH[3]);   // ly úp trên nóc
      }
      if (lv === 1) { box(g, 16, 6, 5, 7, ['#2f5a2a', '#5a9a4a', '#8ac86a', '#b4e08a', '#e0f8c8']); R(g, 15, 12, 7, 1, PK[1]); R(g, 17, 8, 3, 3, '#a8d870'); }   // máy xay sinh tố
      if (lv === 2) { cup(g, 18, 9, '#d8b080'); cup(g, 23, 9, '#4a2c1c'); }
      if (lv === 3) {                                                                        // tủ bánh kính có đèn
        box(g, 16, 4, 16, 9, ['#3a2a22', '#6a4a3a', '#cfe6ea', '#e8f6fa', '#ffffff'], { noHi: true }); R(g, 17, 5, 14, 1, '#fff4c2');
        R(g, 17, 8, 14, 1, '#9aa3ad'); for (const [bx, c] of [[18, '#f2c6d0'], [22, '#8a5a3a'], [26, '#f2d36b']]) { R(g, bx, 6, 3, 2, c); R(g, bx, 9, 3, 2, c === '#8a5a3a' ? '#f2c6d0' : '#8a5a3a'); }
      }
      if (lv === 4) {                                                                        // tháp ủ cold brew: khung gỗ, bình kính, giọt
        R(g, 18, 0, 1, 13, PW[0]); R(g, 28, 0, 1, 13, PW[0]); R(g, 18, 0, 11, 1, PW[3]);
        box(g, 21, 2, 5, 3, ['#6a7a80', '#a8c0c8', '#d9e6ea', '#f0f8fa', '#ffffff']); R(g, 23, 5, 1, 2, '#4a2c1c');
        box(g, 21, 8, 5, 4, ['#6a7a80', '#a8c0c8', '#d9e6ea', '#f0f8fa', '#ffffff']); R(g, 22, 9, 3, 3, '#4a2c1c');
      }
      if (lv === 5) {                                                                        // lò nướng nhỏ, croissant
        box(g, 17, 3, 15, 10, PM); R(g, 18, 5, 10, 6, PK[0]); R(g, 19, 6, 8, 4, '#f2a04a'); R(g, 20, 7, 3, 2, '#e0a858'); R(g, 24, 8, 2, 1, '#c8803a'); R(g, 29, 5, 1, 1, '#e5534b'); R(g, 29, 8, 1, 2, PM[0]);
      }
      slab(g, 1, 13, 32, 4, 6, PW, { legs: 0 });                                             // quầy gỗ, ván đứng mặt trước
      for (let x = 4; x < 33; x += 5) R(g, x, 18, 1, 5, PW[0]);
      cup(g, lv >= 2 ? 26 : 22, 11, lv >= 4 ? '#4a2c1c' : '#8a5a3a');
    } else if (id === 'bang') {                                                              // mặt tiền tường xanh, bảng theo cấp
      pvBg(g, 24, '#a5c4b0'); R(g, 0, 20, 34, 4, '#8a8478'); R(g, 0, 20, 34, 1, '#b0aaa0');
      if (lv === 4) {                                                                        // tranh vẽ kín tường
        R(g, 0, 0, 34, 20, '#f2d9b0'); R(g, 0, 12, 34, 8, '#7fb8a0'); R(g, 3, 8, 11, 5, '#5a9a80'); R(g, 5, 6, 7, 2, '#5a9a80'); R(g, 19, 9, 14, 4, '#4f8a70');
        R(g, 24, 2, 6, 5, '#f2a04a'); R(g, 25, 1, 4, 1, '#f8c070');
        for (const [bx, by, c] of [[4, 14, '#c8443a'], [13, 16, '#3d6fa8'], [26, 14, '#e8c48a']]) { box(g, bx, by, 4, 3, [c, c, c, '#ffffff', '#ffffff'], { noHi: true }); R(g, bx + 2, by, 1, 3, '#f4f1ea'); }
      }
      const SG = [[PW, '#f2d36b'], [PW, '#ffd166'], [['#1f3a30', '#2f5a4a', '#f8f4e0', '#ffffff', '#ffffff'], '#2f5a4a'], [['#120e14', '#1f1a22', '#2a2230', '#3a3040', '#4a4050'], '#ff6ad5'], null, [['#1a1410', '#2a2018', '#3a2c20', '#4a3a2a', '#5a4a36'], '#e8b04a']][lv];
      if (SG) {
        box(g, 3, 5, 28, 10, SG[0], { noHi: lv >= 2 });
        if (lv === 3) { g.globalAlpha = 0.25; R(g, 4, 6, 26, 8, '#ff6ad5'); g.globalAlpha = 1; }
        if (lv === 1) for (let x = 3; x < 32; x += 3) { R(g, x, 3, 1, 1, '#ffd166'); R(g, x, 16, 1, 1, '#ffd166'); }
        if (lv === 5) for (const lx of [8, 26]) { R(g, lx, 1, 2, 2, PK[2]); g.globalAlpha = 0.2; R(g, lx - 2, 3, 6, 3, '#fff4c2'); g.globalAlpha = 1; }
        const t = lv === 3 ? 'HỌC ĐI' : 'CÀ PHÊ', tx = 17 - Math.round((t.length * 4 - 1) / 2);   // chữ điểm 3×5 cho sắc
        if (lv === 3) { g.globalAlpha = 0.35; pixText(g, t, tx - 1, 8, SG[1]); pixText(g, t, tx + 1, 8, SG[1]); g.globalAlpha = 1; pixText(g, t, tx, 8, '#ffd6f4'); }
        else { if (lv === 5) pixText(g, t, tx + 1, 9, '#6a4410'); pixText(g, t, tx, 8, SG[1]); }
      }
      if (lv === 2) { R(g, 24, 15, 7, 7, '#3a2418'); R(g, 25, 16, 5, 4, '#24302b'); R(g, 26, 17, 3, 1, '#f4f1ea'); R(g, 26, 18, 2, 1, '#f2d36b'); }   // bảng phấn vỉa hè
    } else if (id === 'trangtri') {
      pvBg(g, 19);
      if (lv === 5) {                                                                        // tường rêu + bể thuỷ sinh
        R(g, 0, 0, 34, 16, '#3a6a3a'); for (let i = 0; i < 40; i++) R(g, Math.floor(hash(i) * 33), Math.floor(hash(i * 3) * 15), 2, 1, hash(i * 7) > 0.5 ? '#5a9a4a' : '#2a502a');
        box(g, 7, 7, 20, 10, ['#2a4a5a', '#3d8ab0', '#5ab0c8', '#9ad8f0', '#d8f4fa'], { noHi: true });
        R(g, 8, 8, 18, 1, '#9ad8f0'); R(g, 8, 15, 18, 1, '#e8d8a0');
        for (const [fx, c] of [[11, '#f2a04a'], [19, '#e5534b']]) { R(g, fx, 11, 3, 1, c); R(g, fx + 3, 10, 1, 3, c); }
        for (const px of [9, 15, 23]) { R(g, px, 12, 1, 3, '#4f9a4a'); R(g, px + 1, 13, 1, 2, '#6aba5a'); }
        slab(g, 6, 17, 22, 1, 2, PW);
      } else {
        if (lv === 3) for (let y = 2; y < 16; y += 3) for (let x = 1 + (y % 2); x < 34; x += 4) { R(g, x, y, 3, 2, '#3a7a3a'); R(g, x, y, 2, 1, '#6aba5a'); }   // vườn cây treo tường
        if (lv === 3) { R(g, 0, 16, 34, 1, PW[0]); R(g, 0, 15, 34, 1, PW[3]); }
        if (lv === 2 || lv === 4) { const w = lv === 4 ? 9 : 11; box(g, 2, 5, w, 8, PW, { noHi: true }); R(g, 3, 6, w - 2, 6, '#7fb8d8'); R(g, 3, 10, w - 2, 2, '#7fb8a0'); R(g, 3, 9, 4, 1, '#5a9a80'); R(g, w - 2, 7, 2, 2, '#f2d36b'); }   // tranh
        if (lv === 2) { R(g, 21, 0, 1, 5, PK[2]); box(g, 19, 5, 5, 2, ['#14281f', '#1f3a30', '#2f5a4a', '#4f7a66', '#6a9a84'], { noHi: true }); R(g, 20, 7, 3, 1, '#ffe6a0'); g.globalAlpha = 0.25; R(g, 18, 8, 7, 4, '#fff4c2'); g.globalAlpha = 1; }   // đèn thả
        if (lv === 4) {                                                                       // chữ neon CHILL trên nền tối
          box(g, 13, 4, 20, 9, ['#120e14', '#1f1a22', '#2a1f2a', '#3a3040', '#4a4050'], { noHi: true });
          g.globalAlpha = 0.35; pixText(g, 'CHILL', 13, 6, '#ff6ad5'); pixText(g, 'CHILL', 15, 6, '#ff6ad5'); g.globalAlpha = 1; pixText(g, 'CHILL', 14, 6, '#ffd6f4');
        }
        if (lv === 1 || lv === 2 || lv === 4) pvBulbs(g, 0, 33, 1, 4);
        if (lv <= 1) { DTC.PlantArt.draw(g, 'bui', 9, 22, 'dat'); DTC.PlantArt.draw(g, 'luoiho', 26, 22, 'trang', true); }
        else if (lv === 2) DTC.PlantArt.draw(g, 'bui', 29, 22, 'dat', true);
        else if (lv === 3) { DTC.PlantArt.draw(g, 'bui', 8, 22, 'dat'); DTC.PlantArt.draw(g, 'nho', 27, 22, 'trang'); }
        else { DTC.PlantArt.draw(g, 'nho', 8, 22, 'dat'); DTC.PlantArt.draw(g, 'nho', 26, 22, 'trang'); }
      }
    } else if (id === 'sach') {
      pvBg(g, 20);
      if (lv === 2) {                                                                         // tủ sách cho mượn: cửa kính, thẻ MƯỢN
        pvShelf(g, 3, 2, 16, 18, 3, 11, true);
        g.globalAlpha = 0.3; R(g, 4, 3, 7, 16, '#d8f0f8'); R(g, 12, 3, 6, 16, '#d8f0f8'); g.globalAlpha = 1; R(g, 11, 3, 1, 16, PW[0]);
        box(g, 22, 8, 9, 5, PWH); R(g, 24, 10, 5, 1, '#c8443a');
      } else pvShelf(g, 3, 2, lv >= 4 ? 18 : 14, 18, 3, 5 + lv, lv >= 1);
      if (lv === 1) for (let i = 0; i < 3; i++) box(g, 21 + i, 15 - i * 3, 9 - i, 2, [PK[0], BOOK[i], BOOK[i], '#ffffff', '#ffffff'], { noHi: true });   // giáo trình mới chồng
      if (lv === 3) {                                                                        // truyện tranh + hộp boardgame
        for (const [by, c] of [[16, '#c8443a'], [13, '#3d6fa8'], [10, '#f2b705']]) { box(g, 20, by, 11, 2, [PK[0], c, c, '#ffffff88', '#ffffff'], { noHi: true }); }
        for (let i = 0; i < 4; i++) R(g, 21 + i * 2, 4, 1, 4, BOOK[(i + 2) % BOOK.length]);
      }
      if (lv === 4) { box(g, 24, 9, 7, 9, PK); R(g, 25, 10, 5, 6, '#e4dccc'); R(g, 26, 11, 3, 1, '#9a9488'); R(g, 26, 13, 3, 1, '#9a9488'); shadowR(g, 24, 18, 7); }   // máy đọc sách
    }
    prevCache[key] = cv;
    return cv;
  }

  DTC.CafeArt = { W, H, FLOOR_Y, BOT, DOOR, room, rug, table, chair, chairBack, spot, cup, laptop, book, dirty, preview, rect: id => RECT[id], BOOK, kit: { box, slab, shadow: shadowR, lamp, PW, PM, PK, PWH } };
})();
