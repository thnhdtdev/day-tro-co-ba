// Hình trong căn tin văn phòng (KICH-BAN-QUAN.md C3, data/cantin.js). js/gfx/cantin-scene.js dùng.
//   room(lv)          : canvas phòng vẽ sẵn theo cấp nâng cấp lv { may, tu, bep, quay, trangtri } (tường trắng, kính lớn nhìn ra sảnh,
//                       sàn gạch xám, quầy order + pha chế, tủ cơm hộp, cửa kính ra sảnh)
//   labels(g, lv)     : chữ trên tường (logo, MENU, số gọi): vẽ mỗi khung cho sắc khi phóng to
//   table(g, t)       : mặt bàn (bar: bàn cao · pair: bàn 2 người · sofa: bàn trà thấp)
//   chair(g, s, t)    : ghế (bàn cao: ghế đẩu cao chân sắt · bàn 2 người: ghế gỗ hai bên · sofa: ghế nệm) · chairBack: lưng ghế
//   food(g, x, y, it) : món trên bàn / trên tay (ly, hộp cơm, dĩa; có hộp giấy thì ly, hộp màu giấy kraft)
//   dirty(g, x, y)    : ly, hộp bỏ lại
//   preview(id, lv)   : hình nhỏ món nâng cấp (bảng Nâng cấp)
//   rect(id)          : khung món trên cảnh (quầy, tủ cơm, máy pha, bếp)
// Đồ vẽ bằng bộ vẽ chung có viền của js/gfx/cafe-art.js (DTC.CafeArt.kit).
// Toạ độ phòng: rộng W 304, tường sau y 6–38, sàn y 38–186, cửa kính x 148–176 giữa tường trước, sảnh đá tới y 206.
(function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const TEXT = '"VT323", monospace';
  const W = 304, FLOOR_Y = 38, BOT = 186, H = 206, DOOR = [148, 176];
  const K = () => DTC.CafeArt.kit;
  // Bảng màu thêm: [viền, tối, giữa, sáng, bóng, vân]
  const LW = ['#6a4a2a', '#a8885a', '#d8b888', '#f0d8a8', '#fff0c8', '#c4a070'];        // gỗ sáng
  const NAVY = ['#14202e', '#24364a', '#2f4a6a', '#4a6a8e', '#7a9abe'];
  const VEL = ['#1a2f44', '#2f5a78', '#3f6a8a', '#5a8aac', '#8ab4d4'];                   // nỉ xanh sofa
  const AL = ['#4d5864', '#6d7a86', '#9aa6b2', '#c4ced8', '#e8eef4'];                    // nhôm khung kính

  // ---------- Tường, kính, sàn ----------
  function wall(g) {
    const k = K();
    R(g, 4, 6, W - 8, FLOOR_Y - 6, '#eef0f2'); R(g, 4, 6, W - 8, 2, '#fafbfc');
    R(g, 4, FLOOR_Y - 6, W - 8, 6, '#c9ced4'); R(g, 4, FLOOR_Y - 6, W - 8, 1, '#dde1e6'); R(g, 4, FLOOR_Y - 1, W - 8, 1, '#a8aeb6');   // chân tường đá
    for (let x = 10; x < W - 4; x += 22) R(g, x, FLOOR_Y - 5, 1, 4, '#b8bec5');
    // kính lớn nhìn ra sảnh toà nhà: khung nhôm, cột, bồn cây, người qua lại mờ
    k.box(g, 165, 9, 134, 22, AL, { noHi: true });
    R(g, 165, 9, 134, 22, '#cfe4ee'); R(g, 165, 9, 134, 3, '#e4f2f8'); R(g, 165, 24, 134, 7, '#b8d4c4'); R(g, 165, 24, 134, 1, '#a4c4b0');
    for (let x = 170; x < 296; x += 18) {                                                     // bồn cây sảnh
      R(g, x - 1, 22, 8, 5, '#8a8f96'); R(g, x, 23, 6, 4, '#dfe3e8'); R(g, x, 23, 6, 1, '#ffffff');
      R(g, x, 16, 6, 7, '#3d7f42'); R(g, x + 1, 15, 4, 6, '#6aa65a'); R(g, x + 1, 15, 2, 2, '#8ac47a');
    }
    for (const x of [198, 264]) { R(g, x - 1, 9, 6, 22, '#9aa3ad'); R(g, x, 9, 4, 22, '#e4e8ec'); R(g, x, 9, 1, 22, '#ffffff'); }   // cột sảnh
    for (let x = 165; x < 299; x += 34) { R(g, x, 9, 2, 22, AL[1]); R(g, x, 9, 1, 22, AL[3]); }
    for (const [x, y] of [[170, 11], [238, 11], [276, 12]]) { R(g, x, y, 10, 1, '#ffffff'); R(g, x, y + 1, 6, 1, '#ffffff'); R(g, x + 14, y + 6, 2, 6, '#f0f8fc'); }   // vệt kính
    k.slab(g, 162, 31, 140, 1, 2, AL, { legs: 0, shadow: false });                         // bậu nhôm
    // logo căn tin trên tường giữa (chữ vẽ ở labels)
    k.box(g, 106, 10, 52, 9, NAVY, { noHi: true }); R(g, 106, 10, 52, 1, NAVY[3]);
  }
  function floor(g) {
    for (let y = FLOOR_Y; y < BOT; y += 12) for (let x = 4; x < W - 4; x += 12) {          // gạch xám lớn
      const k = ((x / 12) + (y / 12)) % 2;
      R(g, x, y, 12, 12, k ? '#d4d7dc' : '#ccd0d6');
      R(g, x, y, 12, 1, '#bfc4cb'); R(g, x, y, 1, 12, '#bfc4cb');
      if (k) { R(g, x + 3, y + 8, 1, 1, '#e4e6ea'); R(g, x + 4, y + 7, 1, 1, '#e4e6ea'); }
    }
    R(g, 4, FLOOR_Y, W - 8, 1, '#a8aeb6');
  }
  function walls(g) {
    const k = K();
    R(g, 0, 6, 4, BOT, '#5d6670'); R(g, W - 4, 6, 4, BOT, '#5d6670'); R(g, 0, 0, W, 6, '#3d4650');
    // tường trước là kính: khung nhôm, cửa kính giữa
    R(g, 0, BOT, W, 6, '#9fb4c0'); R(g, 0, BOT, W, 1, '#c4d4dc'); for (let x = 2; x < W; x += 24) { R(g, x, BOT, 2, 6, AL[1]); R(g, x, BOT, 1, 6, AL[3]); }
    R(g, DOOR[0], BOT, DOOR[1] - DOOR[0], 6, '#cfe0e6'); R(g, DOOR[0] + 13, BOT, 2, 6, AL[0]); R(g, DOOR[0] + 10, BOT + 2, 1, 3, '#e8b04a'); R(g, DOOR[0] + 17, BOT + 2, 1, 3, '#e8b04a');
    R(g, DOOR[0] + 3, BOT - 7, DOOR[1] - DOOR[0] - 6, 7, '#3d4650'); R(g, DOOR[0] + 4, BOT - 6, DOOR[1] - DOOR[0] - 8, 5, '#5d6670'); R(g, DOOR[0] + 5, BOT - 5, DOOR[1] - DOOR[0] - 10, 3, '#76828e');   // thảm cửa
    R(g, 0, BOT + 6, W, H - BOT - 6, '#e4e0d8'); R(g, 0, BOT + 6, W, 1, '#c9c3b8');           // sảnh đá
    for (let x = 0; x < W; x += 26) R(g, x, BOT + 7, 1, H - BOT - 7, '#d4cfc4');
    for (const x of [14, 290]) DTC.PlantArt.draw(g, 'luoiho', x, BOT - 3, 'trang', x > 150);  // chậu lưỡi hổ hai góc
  }
  // ---------- Quầy order + pha chế (x 8–100), tủ cơm hộp (x 106–158) ----------
  function phin(g, x) { R(g, x - 1, 24, 8, 5, '#4d5864'); R(g, x, 25, 6, 3, '#9aa3ad'); R(g, x, 25, 6, 1, '#c9ced4'); R(g, x + 1, 28, 4, 4, '#3a2a22'); R(g, x + 1, 28, 1, 4, '#5a4636'); R(g, x + 2, 32, 2, 2, '#f4f1ea'); }   // phin nhôm trên ly
  function register(g, x, y) { const k = K(); k.box(g, x, y, 12, 6, k.PK); R(g, x + 1, y + 1, 10, 3, '#7fd0a8'); R(g, x + 1, y + 1, 10, 1, '#a8f0c8'); R(g, x + 3, y + 5, 6, 1, k.PK[3]); }
  function pos(g, x, y) { const k = K(); k.box(g, x, y, 5, 4, k.PK); R(g, x + 1, y + 1, 3, 1, '#7fb8e0'); }
  function numScreen(g, x, y) { const k = K(); k.box(g, x, y, 20, 9, k.PK, { noHi: true }); R(g, x + 1, y + 1, 18, 7, '#26303a'); R(g, x + 9, y + 9, 2, 2, '#5d6670'); }
  function breadTray(g, x, y) { R(g, x - 1, y - 1, 14, 7, '#8a5a2a'); R(g, x, y, 12, 5, '#d8a05a'); R(g, x, y, 12, 1, '#f2c88a'); for (let i = 0; i < 4; i++) { R(g, x + 1 + i * 3, y + 1, 2, 3, '#c88a4a'); R(g, x + 1 + i * 3, y + 1, 2, 1, '#e8b070'); } }
  function counter(g, lv) {
    const k = K();
    k.box(g, 10, 9, 50, 18, k.PK, { noHi: true }); R(g, 11, 10, 48, 16, '#2b3138'); R(g, 11, 10, 48, 1, '#3d4650');   // bảng menu điện tử (chữ ở labels)
    for (let i = 0; i < 4; i++) { R(g, 14, 18 + i * 2, 18 + (i % 2) * 6, 1, '#c9ced4'); R(g, 48, 18 + i * 2, 8, 1, '#f2d36b'); }
    for (let x = 66; x < 98; x += 5) { R(g, x - 1, 7, 5, 6, '#8a8478'); R(g, x, 8, 3, 4, '#f4f1ea'); R(g, x, 9, 3, 1, '#8a5a3a'); }   // ly giấy chồng
    k.slab(g, 64, 12, 36, 1, 2, k.PM, { legs: 0, shadow: false });                         // kệ ly
    k.slab(g, 8, 30, 94, 6, 3, k.PWH, { legs: 0, shadow: false });                         // bàn sau
    for (let i = 0; i < (lv.may ? 2 : 4); i++) phin(g, 14 + i * 9);                        // dàn phin nhôm
    if (!lv.may) { k.box(g, 54, 24, 10, 10, k.PK); R(g, 55, 25, 8, 2, k.PK[3]); R(g, 57, 29, 3, 3, '#121216'); R(g, 64, 27, 2, 2, k.PK[1]); }   // bình đun nước
    else machine(g, 34, 26, lv.may);
    if (lv.bep) stove(g, lv.bep);
    // quầy trước: mặt đá trắng, thân gỗ sáng
    k.slab(g, 8, 50, 94, 8, 8, k.PWH, { legs: 0 });
    R(g, 8, 58, 94, 8, LW[2]); R(g, 8, 58, 94, 1, LW[3]); for (let x = 10; x < 100; x += 6) { R(g, x, 59, 1, 7, LW[1]); R(g, x + 1, 59, 1, 7, LW[3]); }
    R(g, 8, 65, 94, 1, LW[0]);
    register(g, 84, 46);
    if (lv.quay >= 1) pos(g, 78, 47);                                                         // máy POS quẹt thẻ
    if (lv.quay >= 2) numScreen(g, 60, 40);                                                   // màn hình gọi số
    breadTray(g, 44, 46);
    tuBox(g, 106, 20, 52, 34, lv.tu || 0);
  }
  // Tủ mát cơm hộp (x, y, w, h): khung, kính, tầng có hộp; cấp 1 nóc đèn xanh · cấp 2 hai cánh, tay nắm
  function tuBox(g, x, y, w, h, n) {
    const k = K(), F = n ? ['#1f2830', '#3d4650', '#4d5a68', '#6d7a86', '#9aa6b2'] : ['#2f3840', '#4d5864', '#5d6670', '#7d8892', '#a8b2bc'];
    k.shadow(g, x, y + h + 2, w);
    k.box(g, x, y, w, h, F, { noHi: true });
    R(g, x + 1, y + 1, w - 2, h - 3, n >= 2 ? '#d6f0f8' : n ? '#c8e8f2' : '#bfe0ea');
    const rows = Math.floor((h - 6) / 8);
    for (let r = 0; r < rows; r++) {
      R(g, x + 1, y + 9 + r * 8, w - 2, 1, '#8a929c');
      for (let bx = x + 3; bx < x + w - 6; bx += 8) { R(g, bx - 1, y + 2 + r * 8, 8, 7, '#9aa3ad'); R(g, bx, y + 3 + r * 8, 6, 5, '#f4f1ea'); R(g, bx, y + 3 + r * 8, 6, 2, ['#e8a05a', '#7fbf6a', '#8a5a3a', '#f2c8d0'][((bx - x) / 8 + r) % 4 | 0]); R(g, bx, y + 3 + r * 8, 1, 1, '#ffffff'); }
    }
    R(g, x + 1, y + 1, 2, h - 3, 'rgba(255,255,255,0.5)'); R(g, x, y + h - 2, w, 2, F[1]);
    if (n) { R(g, x - 1, y - 3, w + 2, 3, F[0]); R(g, x, y - 2, w, 1, F[2]); R(g, x + 2, y - 2, Math.round(w * 0.58), 1, '#7fd0f0'); R(g, x + w - 8, y - 2, 4, 1, '#7fd08f'); }   // nóc tủ mát, đèn xanh
    if (n >= 2) { const cx = x + (w >> 1); R(g, cx - 1, y + 1, 1, h - 3, '#8a929c'); R(g, cx - 4, y + (h >> 1) - 2, 2, 5, '#dfe6ea'); R(g, cx + 1, y + (h >> 1) - 2, 2, 5, '#dfe6ea'); }   // hai cánh, tay nắm
  }
  // Máy pha espresso (x, y góc trái trên): cấp 1 một vòi, cấp 2 hai vòi + máy xay
  function machine(g, x, y, n) {
    const k = K(), w = n >= 2 ? 22 : 15;
    k.box(g, x, y, w, 11, k.PM); R(g, x + 2, y + 3, w - 4, 3, '#3d4650'); R(g, x + 3, y + 4, 2, 1, '#e5534b'); R(g, x + w - 5, y + 4, 2, 1, '#7fd08f');
    for (let i = 0; i < n; i++) { R(g, x + 3 + i * 9, y + 7, 5, 2, k.PK[1]); R(g, x + 4 + i * 9, y + 9, 3, 2, '#f4f1ea'); R(g, x + 4 + i * 9, y + 9, 3, 1, '#8a5a3a'); }
    R(g, x + 1, y - 2, 4, 2, '#f4f1ea'); R(g, x + 6, y - 2, 4, 2, '#f4f1ea');                // ly úp trên nóc
    if (n >= 2) { k.box(g, x + w + 2, y + 2, 5, 9, k.PK); R(g, x + w + 2, y - 2, 5, 4, '#6d4c35'); R(g, x + w + 2, y - 2, 5, 1, '#8a6448'); R(g, x + w + 3, y + 6, 3, 1, k.PM[2]); }   // máy xay
  }
  // Bếp nhỏ: máy hút mùi inox trên tường, bếp điện trên bàn sau; cấp 2 thêm nồi cơm lớn
  function stove(g, n) {
    const k = K();
    k.box(g, 66, 14, 34, 8, k.PM); for (let x = 70; x < 96; x += 4) R(g, x, 17, 2, 3, k.PM[1]); R(g, 68, 22, 30, 2, k.PM[0]); R(g, 69, 22, 28, 1, k.PM[2]);   // máy hút mùi
    k.box(g, 70, 30, 24, 7, k.PK, { noHi: true }); R(g, 70, 30, 24, 1, k.PK[3]);
    for (const bx of [72, 83]) { R(g, bx, 32, 8, 4, '#4a2a2a'); R(g, bx + 1, 33, 6, 2, '#2a1a1a'); }
    R(g, 74, 33, 4, 1, '#e5534b'); R(g, 74, 34, 4, 1, '#ff8a5a');                              // bếp điện đang đỏ
    if (n >= 2) { k.box(g, 95, 26, 7, 8, k.PWH); R(g, 95, 26, 7, 2, k.PWH[1]); R(g, 97, 24, 3, 2, '#3d4650'); R(g, 96, 31, 5, 1, '#c8443a'); }   // nồi cơm lớn
  }
  // Đèn thả trên trần (x giữa)
  function pendant(g, x) { R(g, x, 6, 1, 3, '#3d4650'); R(g, x - 3, 9, 7, 3, '#8a6a20'); R(g, x - 2, 9, 5, 2, '#f2c84a'); R(g, x - 2, 9, 2, 1, '#fff0a8'); R(g, x - 1, 12, 3, 1, '#fff2b8'); }
  // Trang trí theo cấp: đèn thả + cây, ốp gỗ + logo sáng, tường cây xanh
  function decor(g, n) {
    const k = K();
    if (n >= 1) for (const x of [40, 92, 214, 266]) pendant(g, x);
    if (n >= 1) for (const x of [168, 292]) DTC.PlantArt.draw(g, 'bui', x, FLOOR_Y + 10, 'trang', x > 200);
    if (n >= 2) {
      k.box(g, 104, 7, 56, 11, k.PW, { noHi: true }); for (let x = 106; x < 158; x += 6) { R(g, x, 7, 1, 11, k.PW[1]); R(g, x + 1, 7, 1, 11, k.PW[3]); }
      k.box(g, 106, 9, 52, 9, NAVY, { noHi: true }); R(g, 106, 9, 52, 1, '#f2d36b'); R(g, 106, 17, 52, 1, '#f2d36b');
    }
    if (n >= 3) for (const x0 of [4, W - 8]) {                                                // tường cây xanh hai bên (dây lá, hoa hồng nhạt)
      R(g, x0, 6, 4, BOT - 6, '#2f5a2a'); R(g, x0 + 1, 6, 2, BOT - 6, '#3d7f42');
      for (let y = 8; y < BOT - 4; y += 5) { const dx = (y / 5) % 2 ? 0 : 1; R(g, x0 + dx, y, 3, 3, '#4f9a4a'); R(g, x0 + dx, y, 2, 1, '#8ac47a'); if ((y / 5) % 3 === 0) R(g, x0 + 1, y + 3, 2, 2, '#f2c8d0'); }
    }
  }
  function room(lv = {}) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    wall(g); floor(g);
    counter(g, lv);
    walls(g);
    decor(g, lv.trangtri || 0);
    return cv;
  }
  // Chữ trên tường: vẽ mỗi khung (không in vào phòng vẽ sẵn) cho sắc khi phóng to
  function labels(g, lv = {}) {
    g.font = '6px ' + TEXT; g.textAlign = 'center';
    g.fillStyle = (lv.trangtri || 0) >= 2 ? '#ffe9a8' : '#f2d36b'; g.fillText('CĂN TIN SAO MAI', 132, (lv.trangtri || 0) >= 2 ? 16 : 17);
    g.textAlign = 'left'; g.fillStyle = '#7fd0a8'; g.fillText('MENU', 14, 16);
    if (lv.quay >= 2) { g.textAlign = 'center'; g.fillStyle = '#ffd166'; g.fillText('SỐ 23', 70, 47); }
  }

  // ---------- Bàn, ghế ----------
  function table(g, t) {
    const x = t.x, y = t.y, k = K();
    if (t.shape === 'bar') {                                                                 // bàn cao gỗ sáng, chân sắt
      k.shadow(g, x - 19, y + 9, 38);
      for (const lx of [x - 18, x + 16]) { R(g, lx - 1, y + 5, 4, 6, '#1f2830'); R(g, lx, y + 5, 2, 5, '#3d4650'); R(g, lx, y + 5, 1, 5, '#6d7a86'); }
      k.slab(g, x - 20, y - 4, 40, 8, 2, LW, { legs: 0, shadow: false, grain: true });
    } else if (t.shape === 'pair') {                                                         // bàn vuông 2 người mặt trắng, chân giữa
      k.shadow(g, x - 6, y + 12, 12);
      R(g, x - 2, y + 9, 4, 4, '#3d4650'); R(g, x - 1, y + 9, 2, 3, '#6d7a86'); R(g, x - 4, y + 12, 8, 1, '#3d4650');
      k.slab(g, x - 9, y - 5, 18, 13, 3, k.PWH, { legs: 0, shadow: false });
    } else if (t.shape === 'sofa') {                                                         // thảm xám xanh, bàn trà gỗ thấp, chậu cây nhỏ
      R(g, x - 22, y - 9, 44, 24, '#8a98a2'); R(g, x - 21, y - 8, 42, 22, '#b8c4cc'); R(g, x - 20, y - 7, 40, 20, '#c9d4da');
      for (let i = x - 18; i < x + 18; i += 6) R(g, i, y - 7, 1, 20, '#bcc8ce');
      R(g, x - 20, y - 7, 40, 1, '#dce4e8');
      k.slab(g, x - 8, y - 3, 16, 9, 2, k.PW, { legs: 1 });
      DTC.PlantArt.draw(g, 'nho', x + 4, y + 2, 'trang');
    }
  }
  function chair(g, s, t) {
    const x = s.x, y = s.y, k = K();
    if (t.shape === 'bar') {                                                                 // ghế đẩu cao: nệm tròn đen, trụ inox, vòng gác chân
      k.shadow(g, x - 3, y + 3, 7);
      R(g, x - 1, y, 3, 4, '#1f2830'); R(g, x, y, 1, 3, AL[3]); R(g, x - 3, y + 3, 7, 1, AL[0]); R(g, x - 2, y + 2, 5, 1, AL[2]);
      R(g, x - 4, y - 4, 9, 4, '#14202e'); R(g, x - 3, y - 3, 7, 2, '#3d4650'); R(g, x - 3, y - 3, 7, 1, '#6d7a86'); R(g, x - 2, y - 3, 2, 1, '#9aa6b2');
      return;
    }
    if (t.shape === 'sofa') {                                                                // ghế nệm bành nỉ xanh
      k.shadow(g, x - 5, y + 3, 11);
      R(g, x - 6, y - 7, 13, 11, VEL[0]); R(g, x - 5, y - 6, 11, 9, VEL[2]); R(g, x - 5, y - 6, 11, 1, VEL[3]);
      R(g, x - 4, y - 4, 9, 5, VEL[3]); R(g, x - 4, y - 4, 9, 1, VEL[4]); R(g, x - 4, y + 1, 9, 1, VEL[1]); R(g, x - 3, y - 4, 2, 1, '#b4d4ec');
      return;
    }
    if (s.dir === 'left' || s.dir === 'right') {                                             // ghế gỗ hai bên bàn
      k.shadow(g, x - 3, y + 3, 7);
      R(g, x - 4, y - 5, 9, 8, LW[0]); R(g, x - 3, y - 4, 7, 5, LW[2]); R(g, x - 3, y - 4, 7, 1, LW[3]); R(g, x - 2, y - 4, 2, 1, LW[4]); R(g, x - 3, y, 7, 1, LW[1]);
      R(g, x - 3, y + 2, 2, 2, LW[0]); R(g, x + 2, y + 2, 2, 2, LW[0]);
      return;
    }
    k.shadow(g, x - 3, y + 2, 7);
    R(g, x - 4, y - 4, 9, 6, '#1f3a50'); R(g, x - 3, y - 3, 7, 4, '#5a9ab8'); R(g, x - 3, y - 3, 7, 1, '#7fb8d0'); R(g, x - 2, y - 3, 2, 1, '#a8d4e8');
    R(g, x - 3, y + 2, 1, 2, '#3d4650'); R(g, x + 3, y + 2, 1, 2, '#3d4650');
  }
  // Lưng ghế (vẽ sau người): ghế hai bên thì lưng ở phía ngoài, sofa có tay vịn
  function chairBack(g, s, t) {
    if (t.shape === 'bar') return;
    const out = s.dir === 'right' ? -1 : 1;
    if (t.shape === 'sofa') { const bx = out < 0 ? s.x - 7 : s.x + 4; R(g, bx - 1, s.y - 13, 5, 16, VEL[0]); R(g, bx, s.y - 12, 3, 14, VEL[1]); R(g, bx, s.y - 12, 3, 1, VEL[3]); R(g, bx + (out < 0 ? 0 : 2), s.y - 11, 1, 12, VEL[2]); return; }
    if (s.dir === 'left' || s.dir === 'right') { const bx = out < 0 ? s.x - 5 : s.x + 4; R(g, bx - 1, s.y - 11, 4, 14, LW[0]); R(g, bx, s.y - 10, 2, 12, LW[2]); R(g, bx, s.y - 10, 1, 12, LW[3]); R(g, bx, s.y - 7, 2, 1, LW[1]); return; }
    if (s.dir === 'up') { R(g, s.x - 5, s.y, 11, 4, '#1f3a50'); R(g, s.x - 4, s.y + 1, 9, 2, '#3f7a98'); R(g, s.x - 4, s.y + 1, 9, 1, '#5a9ab8'); }
  }
  // Chỗ đặt món trên bàn cho ghế s
  function spot(s, t) {
    if (t.shape === 'bar') return [s.x, t.y - 2];
    if (s.dir === 'right') return [t.x - 4, t.y];
    if (s.dir === 'left') return [t.x + 4, t.y];
    if (s.dir === 'down') return [s.x, t.y - 2];
    return [s.x, t.y + 2];
  }
  // Món: ly giấy (sọc màu món) · hộp cơm (nắp trong, cơm, thức ăn) · dĩa
  function food(g, x, y, it) {
    if (!it) return;
    const kraft = DTC.Cantin && DTC.Cantin.fx.box;
    if (it.look === 'hop' && kraft) { R(g, x - 3, y, 7, 4, '#c8a878'); R(g, x - 2, y + 1, 3, 2, '#fbf7ea'); R(g, x + 1, y + 1, 2, 2, it.color); R(g, x - 3, y, 7, 1, '#a88a5a'); return; }
    if (it.look === 'ly' && kraft) { R(g, x, y, 3, 4, '#c8a878'); R(g, x, y + 1, 3, 1, '#6d4c35'); R(g, x, y - 1, 3, 1, '#f4f1ea'); return; }
    if (it.look === 'hop') { R(g, x - 3, y, 7, 4, '#f4f1ea'); R(g, x - 2, y + 1, 3, 2, '#fbf7ea'); R(g, x + 1, y + 1, 2, 2, it.color); R(g, x - 3, y, 7, 1, '#dfe6ea'); return; }
    if (it.look === 'dia') { R(g, x - 3, y + 2, 7, 2, '#ffffff'); R(g, x - 2, y + 1, 5, 2, it.color); return; }
    R(g, x, y, 3, 4, '#f4f1ea'); R(g, x, y + 1, 3, 2, it.color); R(g, x, y - 1, 3, 1, '#3a3a40');
  }
  function dirty(g, x, y) { R(g, x - 2, y, 3, 4, '#e4dccc'); R(g, x - 2, y + 3, 3, 1, '#b8a888'); R(g, x + 2, y + 1, 4, 3, '#e8e0d0'); R(g, x + 3, y + 1, 2, 1, '#c8a878'); }

  const RECT = { quay: [6, 26, 98, 42], tu: [104, 18, 56, 40], may: [32, 18, 32, 18], bep: [64, 12, 40, 28] };

  // ---------- Hình nhỏ món nâng cấp (bảng Nâng cấp, 48 × 34) ----------
  function pvBg(g, w, h, fy) {
    R(g, 0, 0, w, fy, '#eef0f2'); R(g, 0, 0, w, 1, '#fafbfc');
    if (fy > 4) { R(g, 0, fy - 3, w, 3, '#c9ced4'); R(g, 0, fy - 3, w, 1, '#dde1e6'); }
    for (let y = fy, j = 0; y < h; y += 8, j++) for (let x = 0, i = 0; x < w; x += 8, i++) { R(g, x, y, 8, 8, (i + j) % 2 ? '#d4d7dc' : '#ccd0d6'); R(g, x, y, 8, 1, '#bfc4cb'); R(g, x, y, 1, 8, '#bfc4cb'); }
  }
  function preview(id, lv) {
    const cv = document.createElement('canvas'), w = 48, h = 34;
    cv.width = w; cv.height = h;
    const g = cv.getContext('2d'), k = K();
    if (id === 'ban') {
      pvBg(g, w, h, 6);
      const type = lv >= 3 ? 'sofa' : lv === 2 ? 'bar' : 'pair';
      const t = { x: 24, y: 16, shape: type, kind: type === 'bar' ? 'cao' : 'doi' };
      const ss = type === 'bar' ? [{ x: 15, y: 30, dir: 'up' }, { x: 33, y: 30, dir: 'up' }] : [{ x: type === 'sofa' ? 7 : 10, y: 19, dir: 'right' }, { x: type === 'sofa' ? 41 : 38, y: 19, dir: 'left' }];
      if (type === 'sofa') table(g, t);
      for (const st of ss) chair(g, st, t);
      if (type !== 'sofa') table(g, t);
      for (const st of ss) chairBack(g, st, t);
      if (type === 'pair') { food(g, 19, 13, { look: 'ly', color: '#8a5a3a' }); food(g, 28, 14, { look: 'hop', color: '#e8a05a' }); }
      if (type === 'bar') { food(g, 14, 12, { look: 'ly', color: '#c8a07a' }); food(g, 32, 12, { look: 'dia', color: '#e8a05a' }); }
    } else if (id === 'may') {
      pvBg(g, w, h, 26);
      k.slab(g, 2, 22, 44, 6, 3, k.PWH, { legs: 0, shadow: false });
      if (lv) { g.save(); g.translate(-24, -12); machine(g, 34, 26, lv); g.restore(); R(g, lv >= 2 ? 38 : 31, 21, 3, 4, '#f4f1ea'); R(g, lv >= 2 ? 38 : 31, 22, 3, 2, '#c8a07a'); }
      else { g.save(); g.translate(-4, -4); for (let i = 0; i < 3; i++) phin(g, 10 + i * 9); g.restore(); k.box(g, 34, 18, 9, 10, k.PK); R(g, 35, 19, 7, 2, k.PK[3]); R(g, 37, 23, 3, 3, '#121216'); }
    } else if (id === 'tu') {
      pvBg(g, w, h, 30);
      tuBox(g, 9, 4, 30, 26, lv);
    } else if (id === 'bep') {
      pvBg(g, w, h, 28);
      g.save(); g.translate(-60, -8);
      k.slab(g, 62, 30, 42, 6, 3, k.PWH, { legs: 0, shadow: false });
      if (lv) stove(g, lv);
      else { R(g, 70, 30, 24, 6, '#3d4650'); for (const bx of [71, 83]) { R(g, bx, 31, 10, 4, '#f4f1ea'); R(g, bx + 1, 32, 8, 2, '#e8a05a'); R(g, bx + 1, 32, 3, 1, '#7fbf6a'); } }   // món nguội bày sẵn
      g.restore();
    } else if (id === 'quay') {
      pvBg(g, w, h, 10);
      if (lv >= 2) { numScreen(g, 4, 2); g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#ffd166'; g.fillText('SỐ 23', 14, 9); }
      k.slab(g, 2, 18, 44, 6, 7, k.PWH, { legs: 0 });
      R(g, 2, 24, 44, 7, LW[2]); R(g, 2, 24, 44, 1, LW[3]); for (let x = 4; x < 46; x += 6) { R(g, x, 25, 1, 6, LW[1]); R(g, x + 1, 25, 1, 6, LW[3]); }
      register(g, 30, 13);
      if (lv >= 1) pos(g, 22, 14);
      breadTray(g, 6, 15);
    } else if (id === 'hop') {
      pvBg(g, w, h, 14);
      k.slab(g, 4, 16, 40, 8, 3, k.PWH, { legs: 0, shadow: false });
      const kr = lv ? ['#6a4a2a', '#a88a5a', '#c8a878', '#e0c49a', '#f4dcb4'] : ['#9aa6b2', '#c9d4dc', '#eef4f8', '#f8fbfc', '#ffffff'];
      k.box(g, 9, 12, 16, 9, kr); R(g, 11, 14, 6, 5, '#fbf7ea'); R(g, 18, 14, 5, 5, '#e8a05a'); R(g, 18, 14, 5, 1, '#f8c080'); R(g, 20, 16, 2, 2, '#7fbf6a');   // hộp cơm
      k.box(g, 31, 8, 6, 13, kr); R(g, 30, 7, 8, 2, '#3a3a40'); R(g, 32, 12, 4, 6, '#c8a07a'); if (lv) { R(g, 31, 13, 6, 2, '#6d4c35'); R(g, 35, 3, 1, 4, '#4f9a6a'); }   // ly, ống hút giấy
    } else if (id === 'trangtri') {
      pvBg(g, w, h, 26);
      if (lv >= 2) { g.save(); g.translate(-108, -3); decor(g, 2); g.restore(); }
      else { k.box(g, 12, 5, 24, 8, NAVY, { noHi: true }); for (let x = 15; x < 33; x += 4) R(g, x, 8, 3, 2, '#f2d36b'); }
      if (lv >= 1) for (const x of [6, 42]) pendant(g, x);
      if (lv >= 3) for (const x0 of [0, 44]) { R(g, x0, 0, 4, 26, '#2f5a2a'); for (let y = 1; y < 26; y += 4) { R(g, x0 + (y % 8 ? 0 : 1), y, 3, 3, '#4f9a4a'); R(g, x0 + 1, y, 1, 1, '#8ac47a'); if (y % 12 === 1) R(g, x0 + 1, y + 3, 2, 1, '#f2c8d0'); } }
      DTC.PlantArt.draw(g, lv >= 1 ? 'lato' : 'nho', 24, 32, 'trang');
    }
    return cv;
  }

  DTC.CantinArt = { W, H, FLOOR_Y, BOT, DOOR, room, labels, table, chair, chairBack, spot, food, dirty, preview, rect: id => RECT[id] };
})();
