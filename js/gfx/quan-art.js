// Hình trong quán cơm theo cấp từng món (KICH-BAN-QUAN.md A11, data/quan.js up). js/gfx/quan-scene.js dùng.
//   room(lv)        : canvas phòng vẽ sẵn (tường, sàn, bếp, nồi, kho, tủ cơm, trà đá, quầy, chỗ rửa, bảng, quạt, trang trí) theo cấp
//   wallAnim(g, lv) : thứ động trên tường / sau quầy (hơi nồi, đèn sưởi, chữ LED, tivi, cá bơi, quạt đứng, hơi nước)
//   fans(g, lv)     : quạt trần (lớp trên người)
//   trays(g, lv, have, item) : khay món trong tủ cơm theo kho
//   tableTop / chair : bàn, ghế (lớp người, xếp theo y)
//   preview(id, lv) : hình nhỏ một món ở cấp đó (bảng Nâng cấp)
//   rect(id)        : khung món trên cảnh (bấm vào mở bảng Nâng cấp món đó)
//   trashPiece(g, x, y, k) : miếng rác trên sàn (khăn giấy, ly nhựa, tăm, bao ni lông, hộp xốp)
// Toạ độ phòng: rộng W 408 (x 252–404 là gian ăn bên phải, mở khi 10 bàn), tường sau y 6–38, sàn y 38–186, cửa x 214–242 ở tường trước, vỉa hè tới y 206.
(function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const TEXT = '"VT323", monospace';
  const W = 408, FLOOR_Y = 38, BOT = 186, H = 206;
  const now = () => performance.now() / 1000;
  const hash = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  const K = () => DTC.CafeArt.kit;                                         // bộ vẽ đồ chung có viền (js/gfx/cafe-art.js)
  const GRN = ['#1f3a2a', '#2f5a3a', '#3d6f4a', '#5a9a6a', '#8ac49a'];      // nhựa xanh lá (thùng rác)

  // ---------- Tường, sàn ----------
  function san(g, lv) {
    // Tường sau
    const wall = ['#e9d7a8', '#f6ecd0', '#f6ecd0', '#f4f4f0'][lv];
    R(g, 4, 6, W - 8, FLOOR_Y - 6, wall); R(g, 4, 6, W - 8, 2, lv === 3 ? '#fffbe0' : '#fbf3dc');
    if (lv === 0) for (const [x, y, w, h] of [[30, 12, 9, 5], [176, 18, 6, 8], [236, 9, 10, 4], [70, 22, 5, 4]]) R(g, x, y, w, h, '#d8c08c');   // tường ố
    if (lv === 3) { for (let x = 4; x < W - 4; x += 8) R(g, x, 8, 1, 20, '#dedcd4'); for (let y = 14; y < 28; y += 6) R(g, 4, y, W - 8, 1, '#dedcd4'); }   // ốp gạch
    const wain = ['#8fc3c8', '#9fd3c2', '#9fd3c2', '#7a9aa8'][lv], wl = ['#79aeb3', '#86bba9', '#86bba9', '#678896'][lv];
    R(g, 4, FLOOR_Y - 10, W - 8, 10, wain); for (let x = 4; x < W - 4; x += 6) R(g, x, FLOOR_Y - 10, 1, 10, wl);
    R(g, 4, FLOOR_Y - 10, W - 8, 1, lv === 3 ? '#a8c4d0' : '#b5dde0');
    if (lv === 3) R(g, 4, 6, W - 8, 1, '#ffffff');                            // dải đèn LED
    // Sàn
    if (lv <= 1) for (let y = FLOOR_Y; y < BOT; y += 8) for (let x = 4; x < W - 4; x += 8) {          // gạch bông cũ
      const k = ((x >> 3) + (y >> 3)) % 2;
      R(g, x, y, 8, 8, k ? '#d8cbb3' : '#cbbca2'); R(g, x + 3, y + 3, 2, 2, k ? '#b89c7a' : '#c4a983');
    } else if (lv === 2) for (let y = FLOOR_Y; y < BOT; y += 8) for (let x = 4; x < W - 4; x += 8) {   // gạch men trắng
      R(g, x, y, 8, 8, ((x >> 3) + (y >> 3)) % 2 ? '#ece9e2' : '#e4e0d7'); R(g, x, y, 8, 1, '#d2cdc2'); R(g, x, y, 1, 8, '#d2cdc2');
    } else for (let y = FLOOR_Y; y < BOT; y += 16) for (let x = 4; x < W - 4; x += 16) {               // gạch bóng lớn
      R(g, x, y, 16, 16, '#e8e6e1'); R(g, x, y, 16, 1, '#d4d0c8'); R(g, x, y, 1, 16, '#d4d0c8');
      R(g, x + 3, y + 10, 1, 1, '#f8f7f4'); R(g, x + 4, y + 9, 1, 1, '#f8f7f4'); R(g, x + 5, y + 8, 1, 1, '#f8f7f4');
    }
    R(g, 4, FLOOR_Y, W - 8, 1, lv >= 2 ? '#c4beb2' : '#a8977c');
  }
  function walls(g) {
    R(g, 0, 6, 4, BOT, '#4a3b36'); R(g, W - 4, 6, 4, BOT, '#4a3b36'); R(g, 0, 0, W, 6, '#3a2c28');
    R(g, 0, BOT, 214, 6, '#4a3b36'); R(g, 242, BOT, W - 242, 6, '#4a3b36');
    R(g, 214, BOT, 28, 6, '#7a6a5a'); for (let x = 215; x < 242; x += 3) R(g, x, BOT + 1, 1, 5, '#5a4a3a');   // ngưỡng cửa (cửa cuốn kéo lên)
    R(g, 0, BOT + 6, W, H - BOT - 6, '#5d5866'); R(g, 0, BOT + 6, W, 1, '#8c8690');                          // vỉa hè ngoài cửa
    K().shadow(g, 200, 183, 9); K().box(g, 200, 175, 9, 8, GRN); K().box(g, 199, 173, 11, 2, GRN, { noHi: true }); R(g, 203, 172, 3, 1, GRN[0]);   // thùng rác nắp bật
  }
  // Đồng hồ tròn: viền, mặt trắng, kim
  function clock(g, x, y) {
    const rows = [4, 6, 8, 8, 8, 8, 6, 4];
    rows.forEach((w, j) => R(g, x + 4 - w / 2 - 1, y + j, w + 2, 1, '#3a2a22'));
    R(g, x + 1, y - 1, 6, 1, '#3a2a22'); R(g, x + 1, y + 8, 6, 1, '#3a2a22');
    rows.forEach((w, j) => { if (j && j < 7) R(g, x + 4 - w / 2 + (w > 6 ? 1 : 0), y + j, w - (w > 6 ? 2 : 0), 1, j < 2 ? '#ffffff' : '#f4f1ea'); });
    R(g, x + 4, y + 2, 1, 3, '#3a2a22'); R(g, x + 4, y + 4, 2, 1, '#c8443a'); R(g, x + 2, y + 2, 1, 1, '#ffffff');
  }
  // Đồ treo tường cố định: đồng hồ, lịch, tranh (có tivi thì cất tranh)
  function wallDecor(g, lv) {
    const k = K();
    clock(g, 233, 12);
    k.box(g, 246, 10, 12, 16, k.PWH, { noHi: true }); R(g, 246, 10, 12, 5, '#c8443a'); R(g, 246, 10, 12, 1, '#e5734b'); R(g, 248, 9, 1, 2, '#3a3a40'); R(g, 255, 9, 1, 2, '#3a3a40');   // lịch bloc
    R(g, 249, 12, 6, 2, '#fff4d8'); R(g, 248, 17, 8, 1, '#8a7a6a'); R(g, 248, 20, 6, 1, '#8a7a6a'); R(g, 248, 23, 7, 1, '#8a7a6a');
    if (lv.trangtri < 2) { k.box(g, 202, 12, 20, 12, k.PW, { noHi: true }); R(g, 203, 13, 18, 10, '#9ac0d8'); R(g, 203, 13, 18, 2, '#c4dcea'); R(g, 203, 18, 18, 5, '#6a9a5a'); R(g, 206, 16, 6, 3, '#5a8a4a'); R(g, 215, 14, 3, 3, '#f2d36b'); }
    // gian bên phải: hai cửa sổ song sắt nhìn ra hẻm, cột ngăn hai gian
    R(g, 257, 6, 8, FLOOR_Y - 6, '#5a4a3a'); R(g, 258, 6, 6, FLOOR_Y - 6, '#d9cdb6'); R(g, 258, 6, 1, FLOOR_Y - 6, '#efe6d2'); R(g, 263, 6, 1, FLOOR_Y - 6, '#b5a88f');
    for (const x of lv.lau ? [286] : [286, 350]) {   // có lầu ở ghép: cửa sổ phải thành cửa cầu thang (js/gfx/quan-lau-art.js stairsDoor)
      k.box(g, x, 10, 32, 18, k.PW, { noHi: true });
      R(g, x, 10, 32, 18, '#bfe0ea'); R(g, x, 10, 32, 2, '#d8eef4'); R(g, x, 21, 32, 7, '#9ccbd6');
      for (let tx = x + 1; tx < x + 31; tx += 7) R(g, tx, 18 - Math.floor(hash(tx) * 3), 6, 4, hash(tx * 3) > 0.5 ? '#86c09a' : '#9ccca8');   // cây ngoài hẻm
      R(g, x, 22, 32, 1, '#b8a890');
      R(g, x + 2, 11, 7, 1, '#ffffff'); R(g, x + 2, 12, 4, 1, '#ffffff'); R(g, x + 21, 15, 2, 5, '#e8f6fa');   // vệt kính
      for (let kx = x + 4; kx < x + 32; kx += 5) { R(g, kx, 10, 1, 18, k.PM[1]); R(g, kx, 10, 1, 1, k.PM[3]); }   // song sắt
      R(g, x + 15, 10, 2, 18, k.PW[1]); R(g, x + 15, 10, 1, 18, k.PW[3]);
      k.slab(g, x - 2, 28, 36, 1, 2, k.PW, { legs: 0, shadow: false });                             // bậu
    }
    k.box(g, 322, 12, 14, 18, ['#8a6a20', '#d8b048', '#f2d36b', '#f8e490', '#fff4c2'], { noHi: true });   // bảng giá dán tường
    R(g, 322, 12, 14, 4, '#c8443a'); R(g, 324, 13, 10, 1, '#fff4d8'); for (let y = 19; y < 29; y += 3) { R(g, 324, y, 6, 1, '#8a6a4a'); R(g, 331, y, 3, 1, '#c8443a'); }
  }

  // ---------- Bếp (x 8–84, lò ở x 10–58) ----------
  function burner(g, x, w) {
    const k = K(); k.box(g, x, 37, w, 8, k.PK, { noHi: true });
    R(g, x + 2, 39, w - 4, 4, k.PK[0]); R(g, x + 3, 40, w - 6, 2, '#4a4a52'); R(g, x + (w >> 1) - 1, 40, 2, 1, '#ff8a4a'); R(g, x + (w >> 1) - 1, 41, 2, 1, '#e5534b');   // mâm lửa
    R(g, x + 1, 38, 1, 1, k.PK[3]);
  }
  function pot(g, x, w, c) {
    const k = K(), P = c ? ['#5a5f66', '#7d838a', c, '#c9ced4', '#eef1f4'] : k.PM;
    k.box(g, x, 32, w, 6, P); R(g, x, 32, w, 2, P[3]); R(g, x + 1, 32, Math.max(1, w >> 2), 1, P[4]);
    R(g, x - 2, 34, 2, 2, P[0]); R(g, x + w, 34, 2, 2, P[0]);                                        // quai
    R(g, x + (w >> 1) - 1, 30, 3, 1, P[0]); R(g, x + (w >> 1), 30, 1, 1, P[3]);                       // núm nắp
  }
  function wok(g, x) {
    R(g, x - 1, 37, 13, 8, '#121216'); R(g, x, 38, 11, 6, '#2a2a30'); R(g, x + 1, 38, 9, 1, '#4a4a52'); R(g, x + 1, 39, 9, 4, '#4a3a30');
    R(g, x + 3, 40, 3, 1, '#c8803a'); R(g, x + 6, 41, 2, 1, '#6aa65a');                                // đồ xào
    R(g, x + 11, 39, 5, 2, '#3a2418'); R(g, x + 12, 39, 3, 1, '#8a5a3a');                              // cán gỗ
  }
  function jar(g, x, y, c) { R(g, x - 1, y - 1, 6, 7, '#3a2a22'); R(g, x, y + 1, 4, 4, c); R(g, x, y + 1, 1, 4, 'rgba(255,255,255,0.35)'); R(g, x, y, 4, 1, '#f4f1ea'); }
  function bep(g, lv) {
    const k = K();
    k.slab(g, 8, 34, 77, 16, 6, k.PM, { legs: 0, shadow: false });                                  // bàn bếp inox, tủ dưới
    for (let x = 12; x < 84; x += 14) { R(g, x, 51, 1, 5, k.PM[0]); R(g, x + 5, 53, 3, 1, k.PM[4]); }
    if (lv <= 1) {                                                                                     // kệ gia vị trên tường
      [['#c8443a', 14], ['#f2d36b', 20], ['#6aa65a', 26], ['#f4f1ea', 32], ['#8a4a2a', 38], ['#e5734b', 44], ['#3a3a40', 50]].forEach(([c, x]) => jar(g, x, 12, c));
      k.slab(g, 11, 18, 46, 1, 2, k.PW, { legs: 0, shadow: false });
    }
    if (lv === 0) { burner(g, 12, 11); burner(g, 26, 11); pot(g, 11, 13); }
    else if (lv === 1) { burner(g, 12, 11); burner(g, 25, 11); burner(g, 38, 11); pot(g, 11, 13); wok(g, 38); }
    else if (lv === 2) {
      k.box(g, 14, 10, 40, 7, k.PM); for (let x = 16; x < 52; x += 4) R(g, x, 12, 2, 4, k.PM[1]);      // máy hút khói
      k.box(g, 10, 18, 48, 7, k.PM); R(g, 10, 24, 48, 1, k.PM[0]); R(g, 12, 22, 3, 1, '#7fd08f');
      for (const x of [11, 23, 35, 47]) burner(g, x, 10);
      pot(g, 10, 12); pot(g, 34, 12, '#a8aeb6'); wok(g, 46);
    } else if (lv === 3) {                                                                             // bếp công nghiệp: khối đen 3 họng lớn
      k.box(g, 8, 6, 54, 3, k.PM, { noHi: true }); k.box(g, 12, 10, 46, 5, k.PM); for (let x = 14; x < 56; x += 4) R(g, x, 12, 2, 2, k.PM[1]);
      k.box(g, 8, 16, 54, 9, k.PM); R(g, 8, 24, 54, 1, k.PM[0]);
      k.box(g, 10, 34, 50, 15, k.PK, { noHi: true });
      for (const x of [12, 28, 44]) { R(g, x, 37, 14, 11, '#121216'); R(g, x + 3, 39, 8, 7, '#3a3a42'); R(g, x + 4, 40, 6, 5, '#4a4a52'); R(g, x + 6, 42, 2, 1, '#ff9a5a'); }
      pot(g, 12, 13); pot(g, 44, 13, '#8a8f96');
    } else {                                                                                           // bếp inox lớn + tủ hấp
      k.box(g, 8, 8, 36, 15, k.PM); R(g, 8, 12, 36, 1, k.PM[1]); R(g, 8, 22, 36, 1, k.PM[0]);
      k.box(g, 10, 34, 33, 15, k.PK, { noHi: true });
      for (const x of [11, 27]) { R(g, x, 36, 15, 12, '#121216'); R(g, x + 3, 38, 9, 8, '#3a3a42'); R(g, x + 4, 39, 7, 6, '#4a4a52'); R(g, x + 7, 41, 2, 1, '#ff9a5a'); }
      pot(g, 12, 13); wok(g, 28);
      k.shadow(g, 44, 50, 16); k.box(g, 44, 14, 16, 36, k.PM);                                       // tủ hấp
      for (let y = 18; y < 48; y += 10) { R(g, 46, y, 12, 8, k.PM[1]); R(g, 46, y, 12, 1, k.PM[3]); R(g, 47, y + 1, 10, 6, k.PM[2]); R(g, 55, y + 3, 2, 2, k.PK[2]); }
      R(g, 46, 15, 4, 2, '#e5534b'); R(g, 51, 15, 4, 2, '#7fd08f');
    }
  }
  // ---------- Nồi cơm (x 60–84) ----------
  function noi(g, lv) {
    const k = K();
    if (lv <= 1) {                                                                                     // nồi cơm điện trắng, đai đỏ, nắp, đèn
      const [x, y, w, h] = lv === 0 ? [65, 37, 11, 8] : [63, 33, 16, 12];
      k.box(g, x, y, w, h, k.PWH); R(g, x, y - 2, w, 3, k.PWH[1]); R(g, x + 1, y - 2, w - 2, 1, k.PWH[3]); R(g, x - 1, y - 3, w + 2, 1, k.PWH[0]);
      R(g, x, y + h - 3, w, 2, '#c8443a'); R(g, x, y + h - 3, w, 1, '#e5734b'); R(g, x + w - 3, y + 2, 1, 1, '#e5534b');
      R(g, x + (w >> 1) - 1, y - 4, 3, 1, k.PM[0]);
    } else if (lv === 2) {
      k.box(g, 62, 46, 20, 2, k.PK, { noHi: true });
      k.box(g, 62, 28, 20, 17, k.PM); R(g, 64, 30, 2, 14, k.PM[4]); R(g, 66, 30, 1, 14, k.PM[3]);
      k.box(g, 61, 26, 22, 2, k.PM); R(g, 70, 24, 4, 2, k.PM[0]); R(g, 71, 24, 2, 1, k.PM[3]);
      R(g, 60, 33, 2, 3, k.PM[0]); R(g, 82, 33, 2, 3, k.PM[0]);
    } else {
      k.shadow(g, 61, 50, 22); k.box(g, 61, 12, 22, 38, k.PM);
      for (let i = 0; i < 3; i++) { R(g, 63, 16 + i * 11, 18, 9, k.PM[1]); R(g, 63, 16 + i * 11, 18, 1, k.PM[3]); R(g, 64, 17 + i * 11, 16, 7, k.PM[2]); R(g, 69, 19 + i * 11, 6, 1, k.PM[0]); }
      R(g, 63, 13, 4, 2, '#7fd08f'); R(g, 69, 13, 10, 2, '#2a2a33'); R(g, 70, 13, 4, 1, '#7fd0f0');
    }
  }
  // ---------- Tủ đông, kho (x 86–106) ----------
  function kho(g, lv) {
    const k = K();
    if (lv === 0) {                                                                                    // tủ đông nằm nắp trắng
      k.shadow(g, 89, 53, 16); k.box(g, 89, 41, 16, 12, k.PWH); k.box(g, 88, 38, 18, 3, k.PWH);
      R(g, 90, 46, 3, 2, '#bfe2ea'); R(g, 96, 48, 3, 2, '#bfe2ea'); R(g, 101, 45, 2, 2, '#bfe2ea'); R(g, 95, 41, 4, 1, k.PM[1]);
    } else if (lv === 1) {                                                                             // tủ mát cửa kính
      k.shadow(g, 88, 54, 17); k.box(g, 88, 24, 17, 30, k.PWH);
      R(g, 90, 27, 13, 20, '#5a7a84'); R(g, 90, 27, 13, 20, '#bfe2ea');
      for (let y = 32; y < 47; y += 5) { R(g, 90, y, 13, 1, '#9ac0c8'); R(g, 91, y - 3, 3, 3, '#c8574a'); R(g, 96, y - 3, 3, 3, '#6f93b5'); R(g, 100, y - 2, 2, 2, '#6aa65a'); }
      R(g, 91, 28, 1, 6, '#ffffff'); R(g, 90, 49, 13, 3, k.PM[1]); R(g, 102, 30, 1, 8, k.PM[0]);
    } else if (lv === 2) {                                                                             // tủ lạnh hai cánh
      k.shadow(g, 88, 54, 17); k.box(g, 88, 16, 17, 38, k.PWH);
      R(g, 88, 33, 17, 1, k.PWH[0]); R(g, 101, 20, 2, 9, k.PM[1]); R(g, 101, 37, 2, 12, k.PM[1]); R(g, 101, 20, 1, 9, k.PM[3]); R(g, 101, 37, 1, 12, k.PM[3]);
      R(g, 90, 19, 2, 1, '#7fd0f0');
    } else {                                                                                           // kho lạnh inox
      k.shadow(g, 86, 54, 20); k.box(g, 86, 10, 20, 44, k.PM);
      for (let y = 14; y < 52; y += 4) R(g, 87, y, 18, 1, k.PM[1]);
      R(g, 101, 26, 3, 12, k.PK[1]); R(g, 101, 26, 1, 12, k.PK[3]);
      k.box(g, 89, 16, 8, 5, ['#1a3a5a', '#2f5a8a', '#3d6fa8', '#6a98cc', '#a8c8ec'], { noHi: true }); R(g, 90, 17, 6, 1, '#f4f1ea'); R(g, 90, 19, 4, 1, '#f4f1ea');
      R(g, 87, 11, 5, 1, '#eaf6fa'); R(g, 98, 11, 6, 1, '#eaf6fa');
    }
  }
  // ---------- Tủ cơm (x 108–174; cấp 3–4 dài x 104–178) ----------
  const TU = lv => lv >= 3 ? { x: 104, w: 75, n: 12 } : { x: 108, w: 67, n: 8 };
  const TU_P = [null, null, ['#5a1a14', '#8a2f2a', '#c8443a', '#e5734b', '#f29a7a'], null, null];
  function tu(g, lv) {
    const t = TU(lv), x = t.x, w = t.w, k = K(), P = TU_P[lv] || (lv === 4 ? k.PWH : k.PM);
    if (lv === 4) { R(g, x, 47, w, 1, '#fff4c2'); R(g, x + 2, 48, w - 4, 4, 'rgba(200, 235, 240, 0.75)'); R(g, x + 2, 48, w - 4, 1, '#ffffff'); R(g, x + 1, 48, 1, 5, k.PM[0]); R(g, x + w - 2, 48, 1, 5, k.PM[0]); }   // kính chắn, dải đèn
    if (lv === 2) { R(g, x, 51, w, 2, '#e5734b'); R(g, x + 4, 51, 2, 3, '#3a3a40'); R(g, x + w - 6, 51, 2, 3, '#3a3a40'); }   // thanh đèn sưởi
    k.shadow(g, x, 72, w);
    R(g, x - 1, 53, w + 2, 20, P[0]);                                                                  // viền cả tủ
    R(g, x, 54, w, 10, lv === 0 ? '#cfe6ea' : '#e2f3f6'); R(g, x, 54, w, 1, '#ffffff'); R(g, x, 63, w, 1, '#a8c8d0');   // ô kính
    R(g, x, 64, w, 8, P[2]); R(g, x, 64, w, 1, P[3]); R(g, x, 71, w, 1, P[1]); R(g, x, 66, w, 1, lv === 2 ? '#e5734b' : P[1]);
    R(g, x, 54, 1, 18, P[1]); R(g, x + w - 1, 54, 1, 18, P[1]);
  }
  // ---------- Trà đá (x 176–192) ----------
  function tra(g, lv) {
    const k = K();
    if (lv <= 1) k.slab(g, 178, 40, 12, 9, 3, k.PW, { legs: 0 });                                     // kệ gỗ
    if (lv === 0) {                                                                                    // bình đá cam, nắp trắng, vòi
      k.box(g, 179, 31, 10, 9, ['#7a2a14', '#c8502a', '#e5734b', '#f29a6b', '#ffc8a0']); k.box(g, 180, 29, 8, 2, k.PWH, { noHi: true });
      R(g, 182, 38, 2, 2, k.PK[2]); for (let i = 0; i < 3; i++) { R(g, 180 + i * 3, 45, 2, 4, '#a8c8d0'); R(g, 180 + i * 3, 45, 2, 3, '#e2f3f6'); R(g, 180 + i * 3, 47, 2, 1, '#c9a06a'); }
    } else if (lv === 1) {                                                                             // bình inox có vòi
      k.box(g, 178, 24, 12, 16, k.PM); R(g, 180, 26, 2, 13, k.PM[4]); k.box(g, 182, 22, 4, 1, k.PM, { noHi: true });
      R(g, 183, 40, 2, 3, k.PK[2]); for (const cx of [179, 186]) { R(g, cx, 44, 3, 5, '#a8c8d0'); R(g, cx, 44, 3, 4, '#e2f3f6'); R(g, cx, 46, 3, 2, '#c9a06a'); }
    } else {                                                                                           // tủ nước ngọt cửa kính
      const B = ['#1a3a5a', '#2f5a8a', '#3d6fa8', '#6a98cc', '#a8c8ec'];
      k.shadow(g, 176, 54, 17); k.box(g, 176, 12, 17, 42, B);
      R(g, 176, 12, 17, 4, '#c8443a'); R(g, 178, 13, 13, 2, '#fff4d8');
      R(g, 178, 17, 13, 30, '#bfe2ea');
      const C = ['#e5534b', '#7fd08f', '#f2d36b', '#f4f1ea'];
      for (let r = 0; r < 4; r++) { R(g, 178, 23 + r * 7, 13, 1, '#8ab0bc'); for (let i = 0; i < 4; i++) { R(g, 179 + i * 3, 19 + r * 7, 2, 4, C[(r + i) % 4]); R(g, 179 + i * 3, 19 + r * 7, 1, 1, '#ffffff'); } }
      R(g, 179, 18, 1, 10, 'rgba(255,255,255,0.6)'); R(g, 190, 26, 1, 10, B[0]); R(g, 176, 48, 17, 6, B[1]); R(g, 178, 50, 13, 1, B[0]);
    }
  }
  // ---------- Quầy thu ngân (x 196–242) ----------
  function quay(g, lv) {
    const k = K();
    if (lv === 4) {
      k.slab(g, 196, 54, 47, 10, 8, k.PWH, { legs: 0 });
      R(g, 196, 64, 47, 8, '#8b5a3c'); R(g, 196, 64, 47, 1, '#b07a54'); R(g, 196, 67, 47, 1, '#c8443a'); for (let x = 200; x < 243; x += 6) R(g, x, 68, 1, 4, '#6a4430');
      k.box(g, 211, 45, 15, 9, k.PK); R(g, 212, 46, 13, 6, '#5ac8f0'); R(g, 212, 46, 13, 1, '#a8e8ff'); R(g, 214, 48, 6, 1, '#f4f1ea'); R(g, 217, 54, 3, 2, k.PK[2]);   // màn hình bán hàng
      k.box(g, 231, 44, 11, 7, k.PK, { noHi: true }); R(g, 230, 51, 1, 4, '#3a3a40'); R(g, 241, 51, 1, 4, '#3a3a40');   // bảng gọi số
      g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#e5534b'; g.fillText('025', 236.5, 49.5);
      k.box(g, 200, 51, 7, 8, k.PWH, { noHi: true }); qr(g, 201, 52);
      return;
    }
    k.slab(g, 196, 54, 46, 10, 8, k.PW, { legs: 0, grain: true });
    for (let x = 200; x < 242; x += 6) R(g, x, 65, 1, 7, k.PW[0]);                                     // ván đứng mặt quầy
    k.box(g, 202, 56, 8, 4, ['#3a2a22', '#5a4636', '#7a6450', '#9a8470', '#c4b098'], { noHi: true }); R(g, 203, 57, 6, 2, '#e8d4a0');   // hộp tiền
    R(g, 213, 55, 5, 5, '#3a2a22'); R(g, 214, 56, 3, 4, '#f4f1ea'); R(g, 214, 54, 1, 2, '#d9c08a'); R(g, 216, 54, 1, 2, '#d9c08a');      // hũ tăm
    if (lv === 0) { k.box(g, 222, 55, 10, 5, k.PK); R(g, 223, 56, 8, 2, '#7fd08f'); }                   // máy tính nhỏ
    if (lv >= 1) { k.box(g, 232, 53, 8, 8, k.PK); R(g, 235, 56, 2, 2, k.PM[2]); R(g, 235, 56, 1, 1, k.PM[4]); k.box(g, 220, 56, 7, 4, k.PK, { noHi: true }); R(g, 221, 57, 5, 1, '#7fd08f'); }   // két sắt, máy tính bỏ túi
    if (lv >= 2) { k.box(g, 218, 50, 13, 9, k.PK); R(g, 219, 51, 7, 3, '#7fd08f'); for (let i = 0; i < 3; i++) R(g, 219 + i * 3, 56, 2, 2, k.PM[3]); R(g, 227, 47, 3, 3, '#f4f1ea'); }   // máy tính tiền, cuộn giấy
    if (lv >= 3) { k.box(g, 198, 49, 8, 9, k.PWH, { noHi: true }); qr(g, 199, 50); k.box(g, 208, 55, 5, 5, k.PK); R(g, 209, 56, 3, 2, '#7fd08f'); }   // mã QR, máy quẹt thẻ
  }
  // ---------- Chỗ rửa chén (tường trái, y 58–104) ----------
  function bowls(g, x, y, n) { R(g, x - 1, y - (n - 1) * 2 - 1, 10, n * 2 + 2, '#8a929b'); for (let i = 0; i < n; i++) { R(g, x, y - i * 2, 8, 2, '#eef1f4'); R(g, x, y - i * 2, 8, 1, '#ffffff'); R(g, x + 7, y - i * 2 + 1, 1, 1, '#c9ced4'); } }
  function basin(g, x, y, w, h) { const k = K(); k.box(g, x, y, w, h, k.PM); R(g, x + 2, y + 2, w - 4, h - 4, k.PM[0]); R(g, x + 3, y + 3, w - 5, h - 5, '#b5d8ee'); R(g, x + 3, y + 3, w - 5, 1, '#d8eefa'); R(g, x + 4, y + 5, 2, 1, '#ffffff'); }
  function rua(g, lv) {
    const k = K();
    if (lv === 0) { basin(g, 4, 68, 13, 11); R(g, 7, 71, 4, 2, '#eef1f4'); bowls(g, 6, 90, 3); k.box(g, 5, 96, 10, 6, ['#1a3a5a', '#2f5a8a', '#4f7fa8', '#6a98cc', '#a8c8ec']); }   // thau, chén úp, rổ
    else if (lv === 1) {
      k.box(g, 3, 62, 14, 26, k.PM); basin(g, 5, 66, 10, 18); R(g, 2, 72, 4, 2, k.PM[0]); R(g, 2, 72, 4, 1, k.PM[4]);   // bồn inox có vòi
      bowls(g, 6, 98, 3);
    } else if (lv === 2) {
      k.box(g, 3, 58, 14, 36, k.PM);
      for (const y of [61, 76]) basin(g, 5, y, 10, 13);
      R(g, 2, 68, 4, 2, k.PM[0]); R(g, 2, 83, 4, 2, k.PM[0]);
      k.box(g, 3, 95, 14, 9, k.PM, { noHi: true }); for (let i = 0; i < 4; i++) { R(g, 5 + i * 3, 96, 2, 8, '#eef1f4'); R(g, 5 + i * 3, 96, 1, 8, '#ffffff'); }   // kệ úp chén
    } else {
      k.box(g, 3, 58, 14, 21, k.PWH); R(g, 5, 60, 10, 4, '#2a2a33'); R(g, 6, 61, 2, 2, '#7fd08f'); R(g, 10, 61, 4, 1, '#5ac8f0');   // máy rửa chén
      R(g, 4, 66, 12, 12, k.PWH[1]); R(g, 4, 66, 12, 1, k.PWH[3]); R(g, 4, 71, 12, 1, k.PWH[0]); R(g, 12, 68, 3, 1, k.PM[1]);
      k.box(g, 3, 82, 14, 12, k.PM); basin(g, 5, 84, 10, 8); R(g, 2, 86, 4, 2, k.PM[0]);
      k.box(g, 3, 96, 14, 8, k.PM, { noHi: true }); for (let i = 0; i < 4; i++) { R(g, 5 + i * 3, 97, 2, 7, '#eef1f4'); R(g, 5 + i * 3, 97, 1, 7, '#ffffff'); }
    }
  }
  // ---------- Bảng thực đơn trên tường (x 114–168) ----------
  function bang(g, lv) {
    const x = 114, y = 8, w = 54, h = 19, k = K();
    g.textAlign = 'center';
    if (lv === 0) {
      k.box(g, x, y, w, h, k.PW, { noHi: true }); R(g, x + 1, y + 1, w - 2, h - 2, '#2f3f32'); R(g, x + 1, y + 1, w - 2, 1, '#3f5242');
      R(g, x + 3, y + h - 2, 6, 1, '#f4f1ea');                                                         // mẩu phấn
    } else if (lv === 1) {
      k.box(g, x, y, w, h, k.PWH, { noHi: true }); R(g, x, y, w, 6, '#c8443a'); R(g, x, y, w, 1, '#e5734b');
      for (let i = 0; i < 4; i++) { R(g, x + 3 + i * 12, y + 8, 11, 8, '#c9c2b6'); R(g, x + 4 + i * 12, y + 9, 9, 6, ['#8a4a2a', '#c9a06a', '#f2d36b', '#6aa65a'][i]); R(g, x + 5 + i * 12, y + 10, 3, 1, 'rgba(255,255,255,0.5)'); }
    } else if (lv === 2) {
      k.box(g, x, y, w, h, k.PK, { noHi: true }); R(g, x, y, w, h, '#fff4c2'); R(g, x, y, w, 1, '#ffffff');
      for (let i = 0; i < 4; i++) { R(g, x + 2 + i * 13, y + 2, 13, 10, '#e8d8a0'); R(g, x + 3 + i * 13, y + 3, 11, 8, ['#8a4a2a', '#c9a06a', '#f2d36b', '#6aa65a'][i]); R(g, x + 4 + i * 13, y + 4, 4, 2, 'rgba(255,255,255,0.55)'); }
    } else {
      k.box(g, x, y, w, h, k.PK, { noHi: true }); R(g, x, y, w, h, '#0d0b10');
      for (let yy = y + 1; yy < y + h; yy += 2) for (let xx = x + 1; xx < x + w; xx += 2) R(g, xx, yy, 1, 1, '#1d1820');
    }
  }
  // ---------- Quạt (tĩnh: chân quạt đứng, máy hơi nước, máy lạnh; cánh quạt động ở wallAnim / fans) ----------
  // Quạt, máy lạnh: quạt đứng đặt trên sàn, kéo được (vẽ ở standFan, js/gfx/quan-scene.js); phòng chỉ vẽ máy lạnh trên tường
  function quat(g, lv) {
    const k = K();
    if (lv === 4) { k.box(g, 60, 5, 26, 8, k.PWH); R(g, 62, 10, 22, 1, k.PWH[1]); R(g, 62, 11, 22, 1, k.PWH[0]); R(g, 82, 7, 2, 1, '#7fd08f'); R(g, 62, 7, 12, 1, '#c4ccd4'); }
  }
  // ---------- Trang trí ----------
  function plant(g, x, y) { DTC.PlantArt.draw(g, 'bui', x + 6, y + 17, 'dat'); }
  function trangtri(g, lv) {
    const k = K();
    if (lv >= 1) { plant(g, 5, 166); plant(g, 246, 160); plant(g, W - 17, 160); plant(g, W - 17, 44); }
    if (lv >= 2) tvBox(g);
    if (lv >= 3) aquarium(g);
  }
  function tvBox(g) { R(g, 195, 7, 32, 20, '#121216'); R(g, 196, 8, 30, 18, '#2a2a30'); R(g, 224, 24, 1, 1, '#4fe07a'); R(g, 208, 27, 6, 1, '#3a3a40'); R(g, 210, 26, 2, 1, '#3a3a40'); }   // tivi treo tường (sân bóng vẽ ở wallAnim)
  function aquarium(g) {                                                                               // bể cá đứng sát tường trái
    const k = K();
    k.shadow(g, 2, 152, 16);
    k.box(g, 3, 115, 14, 36, ['#2a3a40', '#3d8ab0', '#5ab0d8', '#8ad0f0', '#d8f4fa'], { noHi: true }); R(g, 3, 115, 14, 2, '#8ad0f0'); R(g, 3, 146, 14, 5, '#d9c08a'); R(g, 3, 146, 14, 1, '#f0dca8');
    R(g, 5, 136, 2, 10, '#4f9a50'); R(g, 6, 138, 1, 8, '#6aba5a'); R(g, 13, 132, 2, 14, '#3d7f42'); R(g, 14, 134, 1, 12, '#5aa04a'); R(g, 9, 143, 3, 3, '#8a8478');
    R(g, 4, 117, 1, 10, 'rgba(255,255,255,0.45)');
  }
  // ---------- Thùng rác (thùng chính cạnh cửa vẽ ở walls) ----------
  function bin(g, x, y, lv) {                                                // thùng nhỏ đứng trên sàn, (x, y) = chân
    const k = K();
    k.shadow(g, x - 3, y - 1, 7);
    if (lv >= 2) {                                                           // thùng đạp chân inox nắp tròn
      k.box(g, x - 3, y - 7, 7, 6, k.PM); R(g, x - 2, y - 6, 1, 4, k.PM[4]);
      k.box(g, x - 4, y - 9, 9, 1, k.PM, { noHi: true }); R(g, x - 3, y - 9, 4, 1, k.PM[4]); R(g, x - 1, y - 1, 3, 1, k.PK[2]);
    } else {                                                                 // thùng nhựa xanh có túi
      k.box(g, x - 3, y - 7, 7, 6, GRN); R(g, x - 3, y - 8, 7, 1, '#e4e8ec'); R(g, x - 4, y - 8, 1, 2, '#c4ccd4'); R(g, x + 4, y - 8, 1, 2, '#c4ccd4');
    }
  }
  const BINS = [[250, 46], [398, 112], [104, 184], [176, 184]];
  function thungrac(g, lv) {
    const k = K();
    if (lv >= 1) for (const [x, y] of BINS) bin(g, x, y, lv);
    if (lv >= 2) {                                                           // bảng giữ vệ sinh trên tường gian phải
      k.box(g, 266, 12, 18, 12, k.PW, { noHi: true }); R(g, 267, 13, 16, 10, '#f4f1ea'); R(g, 267, 13, 16, 3, '#4f9a50'); R(g, 267, 13, 16, 1, '#7aba6a');
      R(g, 269, 18, 12, 1, '#5a4636'); R(g, 270, 20, 10, 1, '#5a4636');
    }
  }
  const TRAY8 = ['thit', 'thit', 'thit', 'ca', 'ca', 'trung', 'trung', 'rau'];
  const TRAY12 = ['thit', 'thit', 'thit', 'thit', 'ca', 'ca', 'ca', 'trung', 'trung', 'trung', 'rau', 'rau'];
  function trays(g, lv, have, color) {
    const t = TU(lv), list = t.n === 12 ? TRAY12 : TRAY8, step = t.n === 12 ? 6 : 8, tw = t.n === 12 ? 5 : 7, x0 = t.x + (t.n === 12 ? 2 : 3);
    for (let i = 0; i < list.length; i++) {
      const id = list[i], n = have(id), tx = x0 + i * step;
      const idx = list.indexOf(id), k = list.filter(x => x === id).length, full = n > 0 ? Math.min(k, Math.ceil(n / 8)) : 0;
      R(g, tx, 56, tw, 6, '#eef1f4');
      if (i - idx < full) { R(g, tx + 1, 57, tw - 2, 4, color(id)); R(g, tx + 2, 57, 2, 1, 'rgba(255,255,255,0.45)'); }
      else R(g, tx + 1, 59, tw - 2, 2, '#d5dade');
    }
  }
  function qr(g, x, y) {
    const P = ['111011', '101010', '111011', '000100', '110101', '101110'];
    for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) if (P[r][c] === '1') R(g, x + c, y + r, 1, 1, '#1f1a22');
  }
  // Miếng rác trên sàn: 0 khăn giấy · 1 ly nhựa trà đá · 2 tăm, ống hút · 3 bao ni lông · 4 vỏ hộp xốp
  function trashPiece(g, x, y, k) {
    x = Math.round(x); y = Math.round(y);
    g.fillStyle = 'rgba(58, 42, 34, 0.28)'; g.fillRect(x - 3, y + 1, 7, 1);                          // bóng dưới sàn
    if (k === 0) {                                                                                     // khăn giấy vo tròn
      R(g, x - 3, y - 2, 6, 3, '#9a8f80'); R(g, x - 2, y - 3, 5, 4, '#f4f1ea'); R(g, x - 1, y - 3, 2, 1, '#ffffff'); R(g, x + 1, y - 1, 2, 1, '#cfc8ba'); R(g, x - 2, y, 1, 1, '#cfc8ba');
    } else if (k === 1) {                                                                              // ly nhựa trà đá đổ nằm
      R(g, x - 3, y - 3, 6, 4, '#7d9aa6'); R(g, x - 2, y - 3, 5, 3, '#d8eef4'); R(g, x - 2, y - 3, 5, 1, '#ffffff'); R(g, x - 1, y - 2, 3, 1, '#c9a06a'); R(g, x + 3, y - 2, 1, 2, '#e5534b'); R(g, x + 4, y - 3, 1, 1, '#e5534b');
    } else if (k === 2) {                                                                              // tăm, ống hút
      R(g, x - 3, y, 6, 1, '#b08a50'); R(g, x - 2, y - 2, 6, 1, '#e5734b'); R(g, x + 3, y - 3, 1, 1, '#e5734b'); R(g, x - 3, y - 1, 1, 1, '#e8d8a8');
    } else if (k === 3) {                                                                              // bao ni lông
      R(g, x - 3, y - 3, 7, 4, '#a8b4bc'); R(g, x - 2, y - 3, 5, 3, '#eef2f4'); R(g, x - 2, y - 5, 1, 2, '#c8d4dc'); R(g, x + 2, y - 5, 1, 2, '#c8d4dc'); R(g, x - 1, y - 1, 3, 1, '#c8d4dc');
    } else {                                                                                           // hộp xốp dính nước sốt
      R(g, x - 3, y - 3, 7, 4, '#a8a092'); R(g, x - 2, y - 3, 5, 3, '#ffffff'); R(g, x - 1, y - 2, 2, 1, '#c8643a'); R(g, x + 1, y - 1, 1, 1, '#8a4a2a');
    }
  }


  // ---------- Phòng vẽ sẵn ----------
  function room(lv) {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    R(g, 0, 0, W, H, '#2b2228');
    san(g, lv.san);
    walls(g);
    wallDecor(g, lv);
    bang(g, lv.bang);
    quat(g, lv.quat);
    bep(g, lv.bep);
    noi(g, lv.noi);
    kho(g, lv.kho);
    tu(g, lv.tu);
    tra(g, lv.tra);
    quay(g, lv.quay);
    rua(g, lv.rua);
    trangtri(g, lv.trangtri);
    thungrac(g, lv.thungrac || 0);
    if (lv.lau && DTC.QuanLauArt) DTC.QuanLauArt.stairsDoor(g, lv.lau);
    return c;
  }

  // ---------- Thứ động trên tường, quanh bếp ----------
  function steam(g, x, y, t, k) {
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.6 + i / 3 + k) % 1;
      g.globalAlpha = 0.5 * (1 - p);
      R(g, x + Math.round(Math.sin((t + i) * 3) * 2), y - p * 12, 2, 2, '#ffffff');
    }
    g.globalAlpha = 1;
  }
  function fanBlades(g, cx, cy, r, a, c) {
    g.fillStyle = c;
    for (let b = 0; b < 3; b++) {
      const ang = a + b * Math.PI * 2 / 3;
      for (let d = 2; d <= r; d++) g.fillRect(Math.round(cx + Math.cos(ang) * d), Math.round(cy + Math.sin(ang) * d * 0.6), 2, 1);
    }
  }
  // Chữ trên bảng thực đơn, tủ cơm: vẽ mỗi khung (không in vào phòng vẽ sẵn) cho sắc khi phóng to
  function labels(g, lv) {
    const x = 114, y = 8, w = 54, b = lv.bang, t = TU(lv.tu);
    g.textAlign = 'center';
    if (b === 0) { g.font = '7px ' + TEXT; g.fillStyle = '#f4f1ea'; g.fillText('CƠM PHẦN 30K', x + w / 2, y + 8); g.fillStyle = '#ffd166'; g.fillText('THÊM CƠM FREE', x + w / 2, y + 15); }
    else if (b === 1) { g.font = '6px ' + TEXT; g.fillStyle = '#fff4d8'; g.fillText('CƠM BÌNH DÂN', x + w / 2, y + 5); g.fillStyle = '#c8443a'; g.font = '5px ' + TEXT; g.fillText('30K', x + w - 5, y + 18.5); }
    else if (b === 2) { g.font = '6px ' + TEXT; g.fillStyle = '#c8443a'; g.fillText('CƠM PHẦN 30K', x + w / 2, y + 17.5); }
    g.font = '6px ' + TEXT; g.fillStyle = lv.tu === 2 ? '#fff4d8' : '#3a2a22';
    g.fillText(lv.tu === 4 ? 'BUFFET CƠM' : 'CƠM', t.x + t.w / 2, 71);
  }
  function wallAnim(g, lv, open) {
    const t = now();
    labels(g, lv);
    if (open) {                                                              // hơi bốc trên nồi
      steam(g, 17, 32, t, 0); if (lv.bep >= 2) steam(g, 40, 32, t, 0.4);
      steam(g, lv.noi >= 3 ? 72 : 71, lv.noi >= 3 ? 12 : lv.noi === 2 ? 26 : 31, t, 0.7);
    }
    if (lv.tu === 2 && open) { g.globalAlpha = 0.18 + 0.06 * Math.sin(t * 3); R(g, 108, 53, 67, 4, '#ff9a5a'); g.globalAlpha = 1; }
    if (lv.bang === 2) { g.globalAlpha = 0.14 + 0.04 * Math.sin(t * 2); R(g, 111, 5, 60, 25, '#fff4c2'); g.globalAlpha = 1; }
    if (lv.bang === 3) {                                                     // chữ LED chạy
      g.save(); g.beginPath(); g.rect(114, 8, 54, 19); g.clip();
      const msg = 'CƠM PHẦN 30K · THÊM CƠM FREE · TRÀ ĐÁ MIỄN PHÍ · ', off = (t * 16) % 150;
      g.font = '8px ' + TEXT; g.textAlign = 'left'; g.fillStyle = '#ff5a4a';
      g.fillText(msg + msg, 168 - off, 16);
      g.fillStyle = '#ffd166'; g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillText('MỞ CỬA', 141, 25);
      g.restore();
    }
    if (lv.trangtri >= 2) {                                                  // tivi: sân bóng, cầu thủ chạy
      R(g, 197, 9, 28, 16, '#3f8a46'); R(g, 197, 16, 28, 1, '#7fc47f'); R(g, 210, 9, 1, 16, '#7fc47f');
      const bx = 199 + Math.round((Math.sin(t * 0.9) + 1) * 11); R(g, bx, 13, 2, 3, '#e5534b'); R(g, 222 - (bx - 199), 18, 2, 3, '#3d6fa8'); R(g, 198 + Math.round((Math.cos(t * 1.3) + 1) * 12), 15, 1, 1, '#ffffff');
    }
    if (lv.trangtri >= 3) {                                                  // cá bơi
      for (let i = 0; i < 3; i++) { const fy = 120 + i * 8, fx = 5 + Math.round((Math.sin(t * (0.7 + i * 0.3) + i) + 1) * 4); R(g, fx, fy, 3, 2, ['#f28a2a', '#e5534b', '#f2d36b'][i]); R(g, fx - 1, fy, 1, 2, ['#f28a2a', '#e5534b', '#f2d36b'][i]); }
      if (Math.floor(t * 2) % 3 === 0) R(g, 12, 118 - Math.round((t * 6) % 4), 1, 1, '#ffffff');
    }
    if (lv.quat === 4) for (let i = 0; i < 3; i++) { const p = (t * 0.5 + i / 3) % 1; g.globalAlpha = 0.35 * (1 - p); R(g, 63 + i * 7, 14 + p * 10, 4, 1, '#bfe2ea'); g.globalAlpha = 1; }
    if (lv.kho === 3) { const p = (t * 0.4) % 1; g.globalAlpha = 0.4 * (1 - p); R(g, 106, 48 + p * 4, 3 + p * 4, 2, '#eaf6fa'); g.globalAlpha = 1; }
  }
  // Quạt đứng trên sàn, chân ở (x, y), mặt quạt nhìn ra phía trước. kind 'dung' (quạt đứng) | 'hoi' (quạt hơi nước, có bình nước, phun sương)
  function grill(g, cx, cy, r, t) {
    for (let dy = -r; dy <= r; dy++) {
      const w = Math.round(Math.sqrt(r * r - dy * dy));
      R(g, cx - w, cy + dy, w * 2 + 1, 1, '#6d747c');
      if (w > 1 && Math.abs(dy) < r) R(g, cx - w + 1, cy + dy, w * 2 - 1, 1, '#dfe5ea');
    }
    for (let b = 0; b < 3; b++) {                                            // 3 cánh xanh quay
      const a = t * 14 + b * Math.PI * 2 / 3;
      for (let d = 1; d < r - 1; d++) R(g, Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d), 1, 1, '#5a9ad0');
    }
    R(g, cx - 1, cy - 1, 3, 3, '#3d6fa8'); R(g, cx, cy, 1, 1, '#8ac4e6');
    for (let dy = -r + 2; dy <= r - 2; dy += 3) R(g, cx - 1, cy + dy, 3, 1, 'rgba(109,116,124,0.35)');   // nan lồng
  }
  function standFan(g, x, y, kind, t = now(), mist = true) {
    g.globalAlpha = 0.25; R(g, x - 6, y - 1, 13, 2, '#3a2a22'); g.globalAlpha = 1;   // bóng
    if (kind === 'hoi') {
      R(g, x - 5, y - 13, 11, 13, '#4f9ac8'); R(g, x - 5, y - 13, 11, 1, '#8ac4e6'); R(g, x - 5, y - 1, 11, 1, '#2f5a8a');
      R(g, x - 4, y - 7, 9, 5, '#bfe2ea'); R(g, x - 4, y - 5, 9, 3, '#7ac0e0');                 // bình nước
      R(g, x - 4, y, 2, 1, '#3a3a40'); R(g, x + 3, y, 2, 1, '#3a3a40');                          // bánh xe
      R(g, x - 1, y - 16, 3, 3, '#2f5a8a');
      grill(g, x, y - 21, 6, t);
      if (mist) for (let i = 0; i < 4; i++) { const p = (t * 0.8 + i / 4) % 1; g.globalAlpha = 0.5 * (1 - p); R(g, x - 3 + i * 2 + Math.round(Math.sin(t * 3 + i) * 2), y - 16 + p * 12, 2, 1, '#ffffff'); g.globalAlpha = 1; }
      return;
    }
    R(g, x - 5, y - 2, 11, 2, '#3a3a40'); R(g, x - 4, y - 2, 9, 1, '#5a5a62');                   // đế tròn
    R(g, x, y - 14, 1, 12, '#8a929b'); R(g, x + 1, y - 14, 1, 12, '#6d747c');                      // cây quạt
    R(g, x - 1, y - 5, 3, 2, '#c8443a');                                                         // nút bấm
    R(g, x - 1, y - 17, 3, 3, '#5a5a62');                                                        // mô-tơ
    grill(g, x, y - 21, 6, t);
  }

  // ---------- Bàn, ghế ----------
  // Mặt bàn theo cấp Bàn ghế: 0 inox · 1 khăn caro đỏ · 2 mặt đá trắng · 3 gỗ · 4 gỗ sẫm, lọ hoa
  const TOPS = [null, null, ['#8a8478', '#c8c2b6', '#eef0f2', '#f8f8f6', '#ffffff', '#dcdcd8'], null, ['#2a160c', '#4a2e1e', '#6d4c35', '#8a6448', '#a88060', '#5a3c28', '#5a3c28']];
  function tableTop(g, t, lv) {
    const x = t.x, y = t.y, k = K(), P = lv === 0 ? k.PM : lv === 3 ? k.PW : TOPS[lv] || k.PW;
    if (lv === 1) {                                                          // khăn caro đỏ trắng phủ xuống
      k.shadow(g, x - 13, y + 13, 26);
      R(g, x - 12, y + 12, 2, 2, '#6d747c'); R(g, x + 10, y + 12, 2, 2, '#6d747c');
      R(g, x - 14, y - 5, 28, 18, '#8a2f2a');
      R(g, x - 13, y - 4, 26, 13, '#f4f1ea');
      for (let yy = 0; yy < 13; yy += 2) for (let xx = (yy >> 1) % 2 * 2; xx < 26; xx += 4) R(g, x - 13 + xx, y - 4 + yy, 2, 2, '#d8574a');
      R(g, x - 13, y - 4, 26, 1, 'rgba(255,255,255,0.35)');
      R(g, x - 13, y + 9, 26, 3, '#c8443a'); R(g, x - 13, y + 9, 26, 1, '#e5734b'); for (let xx = x - 12; xx < x + 13; xx += 4) R(g, xx, y + 10, 2, 2, '#f4f1ea');
    } else {
      k.slab(g, x - 13, y - 4, 26, 13, 3, P, { grain: lv >= 3 });
      if (lv === 2) { R(g, x - 9, y, 6, 1, '#ffffff'); R(g, x + 4, y + 4, 5, 1, '#e4e4e0'); R(g, x - 4, y + 6, 3, 1, '#dcdcd8'); }   // vân đá
    }
    if (lv >= 3) { R(g, x - 4, y - 3, 8, 4, '#2a160c'); R(g, x - 3, y - 2, 6, 2, '#5a3c28'); R(g, x - 2, y - 5, 1, 3, '#d9c08a'); R(g, x, y - 5, 1, 3, '#d9c08a'); R(g, x + 2, y - 4, 1, 2, '#c8443a'); }   // khay đũa gỗ
    else { R(g, x - 3, y - 3, 6, 5, '#5a1a14'); R(g, x - 2, y - 2, 4, 3, '#c8443a'); R(g, x - 2, y - 2, 4, 1, '#e5734b'); R(g, x - 1, y - 4, 1, 2, '#f4f1ea'); R(g, x + 1, y - 4, 1, 2, '#d9c08a'); }   // hũ đũa
    if (lv === 4) { R(g, x + 6, y - 2, 4, 4, '#8a8478'); R(g, x + 7, y - 2, 2, 3, '#f4f1ea'); R(g, x + 6, y - 6, 4, 4, '#6aa65a'); R(g, x + 7, y - 6, 2, 2, '#e88fa8'); R(g, x + 7, y - 6, 1, 1, '#fbc8d8'); }   // lọ hoa
  }
  // Ghế đẩu theo cấp: [viền, tối, giữa, sáng, bóng] · 0 nhựa xanh · 1 nhựa đỏ · 2 inox · 3 gỗ · 4 gỗ có nệm cam, lưng tựa
  const STOOL = [
    ['#1a3a5a', '#2f5a8a', '#3d6fa8', '#6a98cc', '#a8c8ec'],
    ['#5a1a14', '#8a2f2a', '#c8443a', '#e5734b', '#f29a7a'],
    null,
    null,
    ['#4a1e0c', '#8a4020', '#c8643a', '#e08a5a', '#f8b888']];
  // part: 'seat' (mặt ghế, vẽ trước người) · 'back' (lưng ghế cấp 4: ghế quay lên thì lưng ở dưới, vẽ sau người)
  function chair(g, s, lv, part) {
    const x = s.x, y = s.y, k = K(), P = STOOL[lv] || (lv === 2 ? k.PM : k.PW), F = lv === 4 ? k.PW : P;
    if (part === 'back') {
      if (lv === 4 && s.dir === 'up') { R(g, x - 5, y - 1, 11, 7, F[0]); R(g, x - 4, y, 9, 5, F[2]); R(g, x - 3, y + 1, 7, 3, P[2]); R(g, x - 3, y + 1, 7, 1, P[3]); R(g, x - 2, y + 1, 2, 1, P[4]); }
      return;
    }
    if (lv === 4 && s.dir === 'down') { R(g, x - 5, y - 13, 11, 9, F[0]); R(g, x - 4, y - 12, 9, 7, F[2]); R(g, x - 4, y - 12, 9, 1, F[3]); R(g, x - 3, y - 11, 7, 5, P[2]); R(g, x - 3, y - 11, 7, 1, P[3]); R(g, x - 2, y - 11, 2, 1, P[4]); }
    k.shadow(g, x - 3, y + 2, 7);
    R(g, x - 4, y + 1, 2, 3, F[0]); R(g, x + 3, y + 1, 2, 3, F[0]); R(g, x - 3, y + 1, 1, 2, F[1]); R(g, x + 3, y + 1, 1, 2, F[1]);   // chân
    R(g, x - 4, y - 4, 9, 6, F[0]);
    R(g, x - 3, y - 3, 7, 4, P[2]); R(g, x - 3, y - 3, 7, 1, P[3]); R(g, x - 2, y - 3, 2, 1, P[4]); R(g, x - 3, y, 7, 1, P[1]);
    if (lv <= 1) R(g, x, y - 2, 1, 1, P[1]);                                // lỗ cầm ghế nhựa
  }

  // ---------- Hình xem trước (bảng Nâng cấp) ----------
  const RECT = {
    bep: [6, 4, 58, 54], noi: [58, 8, 28, 50], kho: [84, 8, 24, 48], tu: [102, 44, 80, 32], tra: [174, 10, 22, 46],
    quay: [194, 42, 52, 34], rua: [1, 56, 20, 50], bang: [110, 4, 62, 27], san: [4, 6, 56, 64],
  };
  function blank(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; }
  // Xe giao cơm (Bước 5A, món 'xe'): (x, by) = góc trái, mép đất. lv 1 xe đẩy inox có dù · lv 2 ba gác máy thùng giữ nóng
  function cartArt(g, x, by, lv) {
    if (lv <= 0) return;
    if (lv === 1) {
      R(g, x + 1, by - 3, 3, 3, '#2a2a30'); R(g, x + 12, by - 3, 3, 3, '#2a2a30'); R(g, x + 2, by - 2, 1, 1, '#8a8f96'); R(g, x + 13, by - 2, 1, 1, '#8a8f96');
      R(g, x, by - 11, 16, 8, '#c9ced4'); R(g, x, by - 11, 16, 1, '#eef1f4'); R(g, x, by - 4, 16, 1, '#8a8f96');
      R(g, x + 2, by - 9, 12, 4, '#eef6f8'); R(g, x + 3, by - 8, 3, 2, '#8a4a2a'); R(g, x + 7, by - 8, 3, 2, '#f2d36b'); R(g, x + 11, by - 8, 2, 2, '#6aa65a');
      R(g, x + 16, by - 12, 4, 1, '#5a5a62'); R(g, x + 19, by - 12, 1, 3, '#5a5a62');                  // tay đẩy
      R(g, x + 7, by - 16, 1, 5, '#5a5a62');                                                             // cán dù
      for (let i = 0; i < 16; i++) R(g, x + i, by - 18 + Math.abs(i - 7.5) / 4, 1, 2, Math.floor(i / 3) % 2 ? '#f4f1ea' : '#c8443a');   // dù sọc (thấp, khỏi che bảng hiệu)
      return;
    }
    R(g, x + 1, by - 4, 4, 4, '#2a2a30'); R(g, x + 12, by - 4, 4, 4, '#2a2a30'); R(g, x + 26, by - 4, 4, 4, '#2a2a30');
    R(g, x + 2, by - 3, 2, 2, '#8a8f96'); R(g, x + 13, by - 3, 2, 2, '#8a8f96'); R(g, x + 27, by - 3, 2, 2, '#8a8f96');
    R(g, x, by - 14, 18, 10, '#c8443a'); R(g, x, by - 14, 18, 1, '#e5734b'); R(g, x + 1, by - 5, 16, 1, '#8a2f2a');   // thùng giữ nóng
    R(g, x + 3, by - 11, 12, 4, '#fff4d8'); R(g, x + 4, by - 10, 10, 1, '#c8443a'); R(g, x + 4, by - 8, 7, 1, '#c8443a');   // chữ CƠM
    R(g, x + 18, by - 7, 10, 3, '#3a3a40'); R(g, x + 22, by - 11, 6, 4, '#3d6fa8'); R(g, x + 26, by - 15, 2, 5, '#5a5a62'); R(g, x + 24, by - 16, 6, 1, '#2a2a30');   // đầu xe máy
  }
  function preview(id, lv) {
    if (id === 'xe') {
      const [c, g] = blank(36, 30);
      R(g, 0, 0, 36, 30, '#e2d6bf');
      if (lv === 0) { R(g, 10, 26, 16, 2, '#c9bca4'); return c; }
      cartArt(g, lv === 1 ? 8 : 3, 28, lv);
      return c;
    }
    if (RECT[id]) {
      const [x, y, w, h] = RECT[id], [c, g] = blank(w, h);
      g.translate(-x, -y);
      if (id !== 'san') { R(g, x, y, w, h, '#f3e9d2'); R(g, x, FLOOR_Y, w, y + h - FLOOR_Y, '#e2d6bf'); }
      ({ bep, noi, kho, tu, tra, quay, rua, bang, san })[id](g, lv);
      if (id === 'tu') trays(g, lv, () => 9, k => ({ thit: '#8a4a2a', ca: '#c9a06a', trung: '#f2d36b', rau: '#6aa65a' })[k]);
      if (id === 'tu' || (id === 'bang' && lv < 3)) labels(g, { bang: id === 'bang' ? lv : -1, tu: id === 'tu' ? lv : 0 });
      if (id === 'bang' && lv === 3) { g.font = '8px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#ff5a4a'; g.fillText('CƠM 30K', 141, 16); g.fillStyle = '#ffd166'; g.font = '6px ' + TEXT; g.fillText('MỞ CỬA', 141, 25); }
      return c;
    }
    if (id === 'ban') {
      const [c, g] = blank(40, 34), t = { x: 20, y: 12 };
      R(g, 0, 0, 40, 34, '#e2d6bf');
      const S = [{ x: 14, y: 8, dir: 'down' }, { x: 26, y: 8, dir: 'down' }, { x: 14, y: 29, dir: 'up' }, { x: 26, y: 29, dir: 'up' }];
      for (const s of S) chair(g, s, lv, 'seat');
      tableTop(g, t, lv);
      for (const s of S) chair(g, s, lv, 'back');
      return c;
    }
    if (id === 'soban') {                                                    // sơ đồ chỗ bàn: bàn có rồi (inox, ghế xanh) · ô trống
      const n = DTC.Quan.level('soban', lv).fx.tables, [c, g] = blank(53, 37), k = K();
      R(g, 0, 0, 53, 37, '#e2d6bf');
      for (let i = 0; i < 14; i++) {
        const x = 3 + (i % 5) * 10, y = 3 + Math.floor(i / 5) * 11;
        if (i < n) {
          for (const [cx, cy] of [[x + 1, y], [x + 5, y], [x + 1, y + 7], [x + 5, y + 7]]) { R(g, cx, cy, 2, 2, '#2f5a8a'); R(g, cx, cy, 2, 1, '#6a98cc'); }
          k.box(g, x + 1, y + 3, 6, 3, k.PM);
        } else { R(g, x, y + 2, 8, 5, '#d5cab4'); R(g, x, y + 2, 8, 1, '#cbbfa6'); }
      }
      return c;
    }
    if (id === 'quat') {
      const [c, g] = blank(36, 30);
      R(g, 0, 0, 36, 30, '#e2d6bf');
      if (lv === 0) { R(g, 12, 24, 12, 2, '#c9bca4'); return c; }
      if (lv === 1) { standFan(g, 18, 28, 'dung', 0.3); return c; }
      if (lv === 2) { standFan(g, 8, 26, 'dung', 0.1); standFan(g, 28, 26, 'dung', 0.5); standFan(g, 18, 29, 'dung', 0.3); return c; }
      if (lv === 3) { standFan(g, 11, 28, 'hoi', 0.2, false); standFan(g, 25, 28, 'hoi', 0.6, false); return c; }
      R(g, 0, 0, 36, 30, '#f3e9d2'); g.translate(-53, 3); quat(g, 4); g.translate(53, -3); return c;
    }
    if (id === 'thungrac') {
      const [c, g] = blank(34, 30);
      R(g, 0, 0, 34, 30, '#e2d6bf');
      if (lv === 0) { const k = K(); k.shadow(g, 12, 25, 10); k.box(g, 12, 16, 10, 9, GRN); k.box(g, 11, 14, 12, 2, GRN, { noHi: true }); trashPiece(g, 6, 26, 0); trashPiece(g, 27, 24, 1); return c; }
      if (lv === 1) { bin(g, 7, 27, 1); bin(g, 17, 22, 1); bin(g, 27, 27, 1); return c; }
      R(g, 0, 0, 34, 12, '#f3e9d2'); R(g, 8, 1, 18, 10, '#3a2a22'); R(g, 9, 2, 16, 8, '#f4f1ea'); R(g, 9, 2, 16, 3, '#4f9a50'); R(g, 11, 6, 12, 1, '#5a4636');
      bin(g, 10, 27, 2); bin(g, 24, 27, 2); return c;
    }
    if (id === 'trangtri') {
      const [c, g] = blank(34, 40);
      R(g, 0, 0, 34, 40, '#f3e9d2');
      if (lv === 0) { R(g, 11, 19, 12, 2, '#c9bca4'); return c; }
      if (lv === 1) { plant(g, 11, 16); return c; }
      if (lv === 2) { g.translate(-194, 3); tvBox(g); R(g, 197, 9, 28, 16, '#3f8a46'); R(g, 197, 16, 28, 1, '#7fc47f'); R(g, 210, 9, 1, 16, '#7fc47f'); R(g, 203, 12, 2, 3, '#e5534b'); R(g, 216, 18, 2, 3, '#3d6fa8'); R(g, 211, 15, 1, 1, '#ffffff'); return c; }
      g.translate(7, -113); aquarium(g);
      for (const [fx, fy, cc] of [[6, 121, '#f28a2a'], [10, 128, '#e5534b'], [7, 135, '#f2d36b']]) { R(g, fx, fy, 3, 2, cc); R(g, fx - 1, fy, 1, 2, cc); }
      return c;
    }
    return blank(8, 8)[0];
  }
  // Khung món trên cảnh để bấm (mở bảng Nâng cấp): [x, y, w, h]
  function rect(id, lv) {
    if (id === 'quat') return lv.quat === 4 ? [60, 4, 26, 11] : null;   // quạt đứng: bấm ở cảnh (js/gfx/quan-scene.js)
    if (id === 'trangtri') return lv.trangtri >= 2 ? [196, 8, 30, 18] : null;
    if (id === 'thungrac') return [197, 170, 14, 16];
    if (id === 'tu') { const t = TU(lv.tu); return [t.x, 46, t.w, 28]; }
    return RECT[id] || null;
  }

  DTC.QuanArt = { W, H, FLOOR_Y, BOT, cartArt, room, wallAnim, standFan, trays, tableTop, chair, preview, rect, trashPiece };
})();
