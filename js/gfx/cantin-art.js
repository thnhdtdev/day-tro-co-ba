// Hình trong căn tin văn phòng (KICH-BAN-QUAN.md C3, data/cantin.js). js/gfx/cantin-scene.js dùng.
//   room(lv)          : canvas phòng vẽ sẵn theo cấp nâng cấp lv { may, tu, bep, quay, trangtri } (tường trắng, kính lớn nhìn ra sảnh,
//                       sàn gạch xám, quầy order + pha chế, tủ cơm hộp, cửa kính ra sảnh). Cấp cao: máy ba vòi, máy rang, bếp ba lò / khè lửa,
//                       tủ hấp, tủ mở tự lấy, tủ bánh trên quầy, máy tự gọi món, thẻ rung, rèm kính, đèn mây tre, vườn kính
//   Bàn ghế cấp 5–6 (đọc DTC.Cantin.lv('ban')): ghế đẩu bọc da, mặt bàn đá, sofa da bò, bàn trà gỗ óc chó. Hộp đựng cấp 2–3: hộp bã mía, ly sứ trên bàn.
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
  const LEA = ['#3a1a0c', '#6a3418', '#9a5228', '#c27440', '#e8a068'];                   // da bò màu cognac (ghế, sofa cấp cao)
  const MAR = ['#7a8088', '#b4bac2', '#e6e9ec', '#f6f7f8', '#ffffff', '#d2d6dc'];        // mặt đá trắng vân xám
  const WAL = ['#24140c', '#43271a', '#5e3a24', '#7e5234', '#a8744c', '#4e301e', '#54341f'];   // gỗ óc chó
  const RED = ['#4a1410', '#8a2a20', '#b8443a', '#d8604a', '#f0907a'];                   // men đỏ máy rang
  const BRASS = ['#6a4a14', '#a8782a', '#d8a84a', '#f0cc72', '#fff0b0'];
  let banOver = null;                                                                     // xem trước: cấp Bàn ghế thay cấp thật
  const banLv = () => (banOver != null ? banOver : DTC.Cantin && DTC.Cantin.ready ? DTC.Cantin.lv('ban') : 0);
  const hopLv = () => (DTC.Cantin && DTC.Cantin.ready ? DTC.Cantin.lv('hop') : 0);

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
  function walls(g, lv = {}) {
    const k = K();
    R(g, 0, 6, 4, BOT, '#5d6670'); R(g, W - 4, 6, 4, BOT, '#5d6670'); R(g, 0, 0, W, 6, '#3d4650');
    // tường trước là kính: khung nhôm, cửa kính giữa
    R(g, 0, BOT, W, 6, '#9fb4c0'); R(g, 0, BOT, W, 1, '#c4d4dc'); for (let x = 2; x < W; x += 24) { R(g, x, BOT, 2, 6, AL[1]); R(g, x, BOT, 1, 6, AL[3]); }
    R(g, DOOR[0], BOT, DOOR[1] - DOOR[0], 6, '#cfe0e6'); R(g, DOOR[0] + 13, BOT, 2, 6, AL[0]); R(g, DOOR[0] + 10, BOT + 2, 1, 3, '#e8b04a'); R(g, DOOR[0] + 17, BOT + 2, 1, 3, '#e8b04a');
    R(g, DOOR[0] + 3, BOT - 7, DOOR[1] - DOOR[0] - 6, 7, '#3d4650'); R(g, DOOR[0] + 4, BOT - 6, DOOR[1] - DOOR[0] - 8, 5, '#5d6670'); R(g, DOOR[0] + 5, BOT - 5, DOOR[1] - DOOR[0] - 10, 3, '#76828e');   // thảm cửa
    R(g, 0, BOT + 6, W, H - BOT - 6, '#e4e0d8'); R(g, 0, BOT + 6, W, 1, '#c9c3b8');           // sảnh đá
    for (let x = 0; x < W; x += 26) R(g, x, BOT + 7, 1, H - BOT - 7, '#d4cfc4');
    for (const x of lv.tra ? [290] : [14, 290]) DTC.PlantArt.draw(g, 'luoiho', x, BOT - 3, 'trang', x > 150);  // chậu lưỡi hổ hai góc (góc trái nhường chỗ trả khay)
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
    if ((lv.may || 0) >= 4) roaster(g, 10, 36);                                               // máy rang mini thay dàn phin
    else for (let i = 0; i < (lv.may ? 2 : 4); i++) phin(g, 14 + i * 9);                   // dàn phin nhôm
    if (!lv.may) { k.box(g, 54, 24, 10, 10, k.PK); R(g, 55, 25, 8, 2, k.PK[3]); R(g, 57, 29, 3, 3, '#121216'); R(g, 64, 27, 2, 2, k.PK[1]); }   // bình đun nước
    else machine(g, lv.may >= 3 ? 31 : 34, 26, lv.may);
    if (lv.bep) stove(g, lv.bep);
    // quầy trước: mặt đá trắng, thân gỗ sáng
    k.slab(g, 8, 50, 94, 8, 8, k.PWH, { legs: 0 });
    R(g, 8, 58, 94, 8, LW[2]); R(g, 8, 58, 94, 1, LW[3]); for (let x = 10; x < 100; x += 6) { R(g, x, 59, 1, 7, LW[1]); R(g, x + 1, 59, 1, 7, LW[3]); }
    R(g, 8, 65, 94, 1, LW[0]);
    register(g, 84, 46);
    if (lv.quay >= 1) pos(g, 78, 47);                                                         // máy POS quẹt thẻ
    if (lv.quay >= 2) numScreen(g, 60, 40);                                                   // màn hình gọi số
    if (lv.quay >= 4) {                                                                      // thẻ rung báo món: chồng thẻ đèn đỏ, chuông; bảng NHẬN MÓN trên mặt quầy (chữ ở labels)
      for (let i = 0; i < 3; i++) { R(g, 96, 48 - i * 2, 5, 2, '#24242a'); R(g, 97, 48 - i * 2, 3, 1, '#3a3a40'); R(g, 100, 48 - i * 2, 1, 1, i === 2 ? '#7fd08f' : '#ff5a4a'); }
      k.box(g, 76, 59, 24, 6, NAVY, { noHi: true });
    }
    if ((lv.tu || 0) >= 4) { cakeCase(g, 8, 51); breadTray(g, 44, 46); }                    // tủ bánh kính cong đầu quầy
    else breadTray(g, 44, 46);
    tuBox(g, 106, 20, 52, 34, lv.tu || 0);
    if (lv.quay >= 3) for (const x of [16, 31]) kiosk(g, x, 90);                            // hai máy tự gọi món trước quầy
  }
  // Tủ mát cơm hộp (x, y, w, h): khung, kính, tầng có hộp; cấp 1 nóc đèn xanh · cấp 2 hai cánh, tay nắm
  function tuBox(g, x, y, w, h, n) {
    if (n >= 3) return tuOpen(g, x, y, w, h);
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
  // Tủ mát mở tự lấy (cấp 3+): không cánh, rèm gió lạnh trên nóc, kệ nghiêng có hộp, nước chai, thẻ giá vàng, bảng TỰ LẤY (chữ ở labels)
  function tuOpen(g, x, y, w, h) {
    const k = K(), F = ['#14202e', '#24364a', '#2f4a6a', '#4a6a8e', '#7a9abe'];
    k.shadow(g, x, y + h + 2, w);
    k.box(g, x, y, w, h, F, { noHi: true });
    R(g, x + 1, y + 1, w - 2, 7, F[1]); R(g, x + 1, y + 1, w - 2, 1, F[3]);               // bảng TỰ LẤY trên đầu (chữ ở labels)
    R(g, x + 2, y + 9, w - 4, h - 12, '#1c2630');                                            // lòng tủ tối
    R(g, x + 2, y + 9, w - 4, 1, '#7fd0f0'); for (let i = x + 3; i < x + w - 3; i += 3) R(g, i, y + 8, 2, 1, F[0]);   // rèm gió lạnh, khe gió
    const rows = 3, rh = Math.floor((h - 13) / rows);
    for (let r = 0; r < rows; r++) {
      const sy = y + 10 + r * rh;
      for (let bx = x + 3; bx < x + w - 5; bx += 6) {
        const kind = ((bx - x) / 6 + r) % 3 | 0;
        if (r === 0 && kind !== 1) { R(g, bx, sy + 1, 3, rh - 3, ['#7fb8e0', '#f2a65a', '#c9a04a'][(bx / 6 | 0) % 3]); R(g, bx, sy + 1, 3, 1, '#f4f1ea'); R(g, bx + 1, sy, 1, 1, '#3a3a40'); }   // nước chai
        else { R(g, bx - 1, sy + 2, 6, rh - 4, '#9aa3ad'); R(g, bx, sy + 3, 4, rh - 6, '#f4f1ea'); R(g, bx, sy + 3, 4, 1, ['#e8a05a', '#7fbf6a', '#8a5a3a', '#f2c8d0'][(kind + r) % 4]); }
      }
      R(g, x + 2, sy + rh - 2, w - 4, 2, '#c9ced4'); R(g, x + 2, sy + rh - 2, w - 4, 1, '#eef2f4');   // mép kệ
      for (let tx = x + 4; tx < x + w - 6; tx += 9) R(g, tx, sy + rh - 1, 3, 1, '#f2d36b');   // thẻ giá
    }
    R(g, x + 2, y + 9, 1, h - 12, 'rgba(127,208,240,0.35)');
    R(g, x, y + h - 2, w, 2, F[1]);
  }
  // Máy pha espresso (x, y góc trái trên): cấp 1 một vòi, cấp 2 hai vòi + máy xay, cấp 3+ máy ba vòi inox bóng, tay cầm gỗ, đồng hồ áp suất, khay hâm ly
  function machine(g, x, y, n) {
    const k = K();
    if (n >= 3) {
      const w = 28;
      for (let i = 0; i < 5; i++) { R(g, x + 3 + i * 5, y - 5, 4, 3, '#b8b2a6'); R(g, x + 4 + i * 5, y - 5, 2, 2, k.PWH[4]); }   // ly sứ úp trên khay hâm
      R(g, x, y - 2, w, 1, k.PM[0]); R(g, x + 1, y - 2, w - 2, 1, k.PM[3]);
      k.box(g, x, y - 1, w, 12, k.PM); R(g, x + 1, y, w - 2, 1, k.PM[4]);
      R(g, x + 2, y + 1, w - 4, 4, '#262c32'); R(g, x + 2, y + 1, w - 4, 1, '#3d4650');
      for (const gx of [x + 4, x + w - 8]) { R(g, gx, y + 1, 4, 4, k.PM[0]); R(g, gx + 1, y + 2, 2, 2, k.PWH[4]); R(g, gx + 2, y + 2, 1, 1, '#e5534b'); }   // đồng hồ áp suất
      R(g, x + 12, y + 2, 4, 1, '#7fd08f'); R(g, x + 12, y + 4, 4, 1, '#f2d36b');
      for (let i = 0; i < 3; i++) {                                                          // ba đầu pha, tay cầm gỗ óc chó, ly bên dưới
        const gx = x + 3 + i * 8;
        R(g, gx, y + 6, 6, 2, k.PM[1]); R(g, gx + 1, y + 6, 4, 1, k.PM[3]);
        R(g, gx + 2, y + 8, 5, 1, WAL[3]); R(g, gx + 5, y + 8, 2, 1, WAL[1]);
        R(g, gx + 1, y + 9, 3, 2, k.PWH[3]); R(g, gx + 1, y + 9, 3, 1, i === 1 ? '#c8a07a' : '#8a5a3a');
      }
      R(g, x + w - 1, y + 4, 1, 6, k.PM[3]); R(g, x + w, y + 9, 1, 1, k.PM[2]);              // vòi đánh sữa
      R(g, x + 1, y + 11, w - 2, 1, k.PM[1]);
      k.box(g, x + w + 2, y + 2, 5, 9, k.PK); R(g, x + w + 2, y - 2, 5, 4, '#6d4c35'); R(g, x + w + 2, y - 2, 5, 1, '#8a6448'); R(g, x + w + 3, y + 6, 3, 1, k.PM[2]);   // máy xay
      return;
    }
    const w = n >= 2 ? 22 : 15;
    k.box(g, x, y, w, 11, k.PM); R(g, x + 2, y + 3, w - 4, 3, '#3d4650'); R(g, x + 3, y + 4, 2, 1, '#e5534b'); R(g, x + w - 5, y + 4, 2, 1, '#7fd08f');
    for (let i = 0; i < n; i++) { R(g, x + 3 + i * 9, y + 7, 5, 2, k.PK[1]); R(g, x + 4 + i * 9, y + 9, 3, 2, '#f4f1ea'); R(g, x + 4 + i * 9, y + 9, 3, 1, '#8a5a3a'); }
    R(g, x + 1, y - 2, 4, 2, '#f4f1ea'); R(g, x + 6, y - 2, 4, 2, '#f4f1ea');                // ly úp trên nóc
    if (n >= 2) { k.box(g, x + w + 2, y + 2, 5, 9, k.PK); R(g, x + w + 2, y - 2, 5, 4, '#6d4c35'); R(g, x + w + 2, y - 2, 5, 1, '#8a6448'); R(g, x + w + 3, y + 6, 3, 1, k.PM[2]); }   // máy xay
  }
  // Máy rang mini (x, y góc trái dưới cạnh bàn sau): tủ chân đen, lồng rang men đỏ, cửa đồng, phễu inox, khay làm nguội hạt
  function roaster(g, x, y) {
    const k = K();
    k.box(g, x + 1, y - 8, 16, 8, k.PK, { noHi: true }); R(g, x + 2, y - 7, 14, 1, k.PK[3]);
    R(g, x + 3, y - 5, 3, 2, BRASS[2]); R(g, x + 12, y - 5, 2, 2, '#7fd08f');
    k.box(g, x + 3, y - 15, 12, 7, RED); R(g, x + 4, y - 14, 10, 1, RED[4]); for (let i = x + 5; i < x + 14; i += 3) R(g, i, y - 12, 1, 3, RED[1]);
    R(g, x + 1, y - 14, 3, 5, BRASS[1]); R(g, x + 1, y - 14, 3, 1, BRASS[3]); R(g, x, y - 12, 1, 2, BRASS[0]);   // cửa đồng
    R(g, x + 8, y - 19, 6, 2, k.PM[3]); R(g, x + 9, y - 17, 4, 1, k.PM[2]); R(g, x + 10, y - 16, 2, 1, k.PM[1]); R(g, x + 8, y - 19, 6, 1, k.PM[4]);   // phễu
    R(g, x + 14, y - 22, 2, 7, k.PM[1]); R(g, x + 14, y - 22, 1, 7, k.PM[3]);               // ống khói ngắn
    R(g, x - 1, y - 2, 12, 3, k.PM[0]); R(g, x, y - 2, 10, 2, '#5a3a22'); for (let i = x; i < x + 10; i += 2) R(g, i, y - 2, 1, 1, '#7a5034');   // khay nguội hạt
  }
  // Quầy pha tay: hai phễu V60 trên giá, bình thuỷ tinh, ấm cổ ngỗng (x trái, y đáy)
  function pourOver(g, x, y) {
    const k = K();
    R(g, x, y - 12, 16, 1, WAL[1]); R(g, x + 1, y - 11, 1, 11, WAL[1]); R(g, x + 14, y - 11, 1, 11, WAL[1]); R(g, x, y - 1, 16, 1, WAL[2]);
    for (const dx of [3, 9]) {
      R(g, dx + x - 1, y - 11, 5, 2, k.PWH[4]); R(g, dx + x, y - 9, 3, 1, k.PWH[2]); R(g, dx + x + 1, y - 8, 1, 1, k.PWH[1]);
      R(g, dx + x - 1, y - 6, 5, 5, 'rgba(220,240,248,0.85)'); R(g, dx + x, y - 4, 3, 3, '#6a3a22'); R(g, dx + x - 1, y - 6, 1, 5, '#ffffff');
    }
    R(g, x + 17, y - 6, 5, 6, k.PM[1]); R(g, x + 18, y - 6, 3, 5, k.PM[3]); R(g, x + 16, y - 7, 2, 1, k.PM[2]); R(g, x + 15, y - 8, 2, 1, k.PM[2]); R(g, x + 22, y - 4, 1, 2, k.PK[1]);   // ấm cổ ngỗng
  }
  // Bếp: máy hút mùi inox trên tường, bếp trên bàn sau. Cấp 2 nồi cơm lớn · 3 bếp ba lò, nồi luộc gà · 4 chảo khè lửa, tủ hấp inox
  function stove(g, n) {
    const k = K();
    k.box(g, 66, 14, 34, 8, k.PM); for (let x = 70; x < 96; x += 4) R(g, x, 17, 2, 3, k.PM[1]); R(g, 68, 22, 30, 2, k.PM[0]); R(g, 69, 22, 28, 1, k.PM[2]);   // máy hút mùi
    if (n >= 3) {
      k.box(g, 68, 30, 25, 7, k.PK, { noHi: true }); R(g, 68, 30, 25, 1, k.PK[3]);
      for (const bx of [70, 78, 86]) { R(g, bx, 32, 6, 4, '#4a2a2a'); R(g, bx + 1, 33, 4, 2, '#2a1a1a'); }
      if (n >= 4) {                                                                          // chảo khè lửa lớn
        R(g, 70, 31, 6, 1, '#ff9a3a'); R(g, 71, 30, 1, 1, '#ffd166'); R(g, 74, 30, 1, 1, '#ffd166');
        R(g, 68, 27, 10, 3, '#2a2a30'); R(g, 69, 27, 8, 1, '#55555e'); R(g, 66, 28, 3, 1, '#3a3a40');   // chảo gang, cán
        R(g, 70, 26, 2, 1, '#8a3a2a'); R(g, 73, 26, 2, 1, '#7fbf6a'); R(g, 75, 26, 1, 1, '#8a3a2a');
      } else { R(g, 72, 33, 2, 1, '#e5534b'); R(g, 72, 34, 2, 1, '#ff8a5a'); }
      k.box(g, 78, 24, 8, 7, k.PM); R(g, 78, 24, 8, 1, k.PM[4]); R(g, 77, 23, 10, 1, k.PM[0]); R(g, 81, 22, 2, 1, k.PM[1]); R(g, 79, 27, 2, 3, k.PM[3]);   // nồi luộc gà
      R(g, 88, 34, 3, 1, '#e5534b');
      if (n >= 4) {                                                                          // tủ hấp inox ba tầng
        k.box(g, 95, 22, 7, 14, k.PM); for (const yy of [26, 30]) R(g, 95, yy, 7, 1, k.PM[1]); R(g, 100, 24, 1, 10, k.PM[4]); R(g, 96, 23, 2, 1, k.PM[4]);
        R(g, 101, 33, 1, 1, '#7fd08f');
      } else { k.box(g, 95, 26, 7, 8, k.PWH); R(g, 95, 26, 7, 2, k.PWH[1]); R(g, 97, 24, 3, 2, '#3d4650'); R(g, 96, 31, 5, 1, '#c8443a'); }
      return;
    }
    k.box(g, 70, 30, 24, 7, k.PK, { noHi: true }); R(g, 70, 30, 24, 1, k.PK[3]);
    for (const bx of [72, 83]) { R(g, bx, 32, 8, 4, '#4a2a2a'); R(g, bx + 1, 33, 6, 2, '#2a1a1a'); }
    R(g, 74, 33, 4, 1, '#e5534b'); R(g, 74, 34, 4, 1, '#ff8a5a');                              // bếp điện đang đỏ
    if (n >= 2) { k.box(g, 95, 26, 7, 8, k.PWH); R(g, 95, 26, 7, 2, k.PWH[1]); R(g, 97, 24, 3, 2, '#3d4650'); R(g, 96, 31, 5, 1, '#c8443a'); }   // nồi cơm lớn
  }
  // Tủ bánh kính cong trên quầy (x trái, y đáy): đế gỗ, kính cong, hai tầng bánh, đèn vàng
  function cakeCase(g, x, y) {
    const k = K();
    R(g, x - 1, y - 2, 15, 3, LW[0]); R(g, x, y - 2, 13, 2, LW[2]); R(g, x, y - 2, 13, 1, LW[3]);
    R(g, x - 1, y - 12, 15, 10, '#8a929c'); R(g, x, y - 11, 13, 9, '#e8f4f8'); R(g, x, y - 12, 13, 1, '#ffffff'); R(g, x, y - 11, 1, 9, '#ffffff');
    R(g, x, y - 11, 13, 1, '#fff2b8');                                                      // đèn trong tủ
    R(g, x, y - 6, 13, 1, '#a8b4bc');
    const C = [['#f2c8d0', '#e88aa0'], ['#6a3a22', '#a86a42'], ['#a8c88a', '#6a9a4a'], ['#f4e0a8', '#d8a85a']];
    for (let i = 0; i < 3; i++) { const c = C[i]; R(g, x + 1 + i * 4, y - 10, 3, 3, c[0]); R(g, x + 1 + i * 4, y - 8, 3, 1, c[1]); }
    for (let i = 0; i < 3; i++) { const c = C[(i + 2) % 4]; R(g, x + 1 + i * 4, y - 5, 3, 3, c[0]); R(g, x + 1 + i * 4, y - 3, 3, 1, c[1]); }
    R(g, x + 11, y - 10, 1, 7, 'rgba(255,255,255,0.7)');
  }
  // Máy tự gọi món đứng (x giữa, y chân): đế, trụ, màn hình đứng có ô món, khe quẹt thẻ
  function kiosk(g, x, y) {
    const k = K();
    k.shadow(g, x - 5, y, 11);
    R(g, x - 5, y - 2, 11, 2, k.PK[0]); R(g, x - 4, y - 2, 9, 1, k.PK[3]);
    R(g, x - 2, y - 9, 5, 7, k.PK[1]); R(g, x - 1, y - 9, 1, 7, k.PK[3]);
    k.box(g, x - 5, y - 23, 11, 15, k.PWH, { noHi: true });
    R(g, x - 4, y - 22, 9, 10, '#2a5a8a'); R(g, x - 4, y - 22, 9, 2, '#f2d36b');
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) { R(g, x - 3 + c * 4, y - 19 + r * 4, 3, 3, '#e8f0f8'); R(g, x - 3 + c * 4, y - 17 + r * 4, 3, 1, ['#e8a05a', '#7fbf6a', '#c8a07a', '#f2c8d0'][r * 2 + c]); }
    R(g, x - 3, y - 11, 7, 2, k.PK[2]); R(g, x - 2, y - 11, 3, 1, '#7fd0a8');               // khe quẹt thẻ, đèn xanh
  }
  // Đèn mây tre (cấp 5+): chao đan mây, quầng sáng ấm
  function rattan(g, x) {
    R(g, x, 6, 1, 2, '#3d4650');
    R(g, x - 4, 8, 9, 1, '#8a5a2a'); R(g, x - 5, 9, 11, 4, '#8a5a2a'); R(g, x - 4, 9, 9, 3, '#c8944a'); R(g, x - 3, 9, 3, 1, '#e8b870');
    for (let i = x - 4; i < x + 5; i += 2) R(g, i, 10, 1, 2, '#a8742e');
    R(g, x - 3, 13, 7, 1, '#fff2b8'); R(g, x - 2, 14, 5, 1, 'rgba(255,240,170,0.6)');
  }
  // Chậu dây treo trần dây đan (cấp 5+)
  function hanging(g, x) {
    R(g, x, 6, 1, 6, '#c8b48a'); R(g, x - 3, 12, 1, 3, '#c8b48a'); R(g, x + 3, 12, 1, 3, '#c8b48a'); R(g, x - 2, 11, 5, 1, '#c8b48a');
    R(g, x - 4, 15, 9, 4, '#8a3626'); R(g, x - 3, 15, 7, 1, '#f0a07a'); R(g, x - 3, 16, 7, 2, '#b5523b');
    for (const [dx, dy, c] of [[-4, 13, '#4a9a36'], [-1, 12, '#78c444'], [2, 13, '#4a9a36'], [-5, 18, '#2e6b2c'], [5, 17, '#4a9a36'], [-5, 21, '#4a9a36'], [5, 21, '#2e6b2c'], [6, 24, '#78c444'], [-6, 25, '#4a9a36']]) R(g, x + dx, dy, 2, 2, c);
    for (const dx of [-5, 5, 6, -6]) R(g, x + dx, 19, 1, dx > 5 || dx < -5 ? 6 : 3, '#3a7a2e');
  }
  // Vườn kính nhỏ trên bậu cửa sổ (cấp 6)
  function terrarium(g, x, y) {
    R(g, x - 1, y - 8, 11, 9, '#7a8892'); R(g, x, y - 7, 9, 7, '#dff0ee'); R(g, x, y - 7, 9, 1, '#ffffff'); R(g, x + 4, y - 9, 1, 2, '#7a8892');
    R(g, x, y - 2, 9, 2, '#8a6440'); R(g, x, y - 2, 9, 1, '#a88458');
    R(g, x + 1, y - 5, 2, 3, '#4a9a36'); R(g, x + 4, y - 6, 2, 4, '#2e6b2c'); R(g, x + 5, y - 6, 1, 1, '#78c444'); R(g, x + 7, y - 4, 1, 2, '#78c444'); R(g, x + 6, y - 3, 1, 1, '#f2c8d0');
    R(g, x + 1, y - 7, 1, 3, 'rgba(255,255,255,0.8)');
  }
  // Đèn thả trên trần (x giữa)
  function pendant(g, x) { R(g, x, 6, 1, 3, '#3d4650'); R(g, x - 3, 9, 7, 3, '#8a6a20'); R(g, x - 2, 9, 5, 2, '#f2c84a'); R(g, x - 2, 9, 2, 1, '#fff0a8'); R(g, x - 1, 12, 3, 1, '#fff2b8'); }
  // Trang trí theo cấp: đèn thả + cây, ốp gỗ + logo sáng, tường cây xanh
  function decor(g, n) {
    const k = K();
    if (n >= 4) {                                                                            // rèm cuốn trên kính, ổ cắm dọc bậu
      R(g, 165, 9, 134, 5, '#e8dcc4'); R(g, 165, 9, 134, 1, '#f6eedc'); R(g, 165, 13, 134, 1, '#c8b896');
      for (let x = 165; x < 299; x += 34) { R(g, x, 9, 2, 5, AL[1]); R(g, x + 20, 14, 1, 4, '#c8b896'); R(g, x + 20, 18, 1, 1, '#8a7a5a'); }
      for (let x = 170; x < 296; x += 22) { R(g, x, 32, 4, 2, k.PWH[0]); R(g, x, 32, 4, 1, k.PWH[4]); R(g, x + 1, 33, 1, 1, '#3d4650'); R(g, x + 3, 33, 1, 1, '#3d4650'); }
    }
    if (n >= 6) for (const x of [172, 214, 246, 282]) terrarium(g, x, 31);
    if (n >= 5) { for (const x of [40, 92, 214, 266]) rattan(g, x); for (const x of [184, 248]) hanging(g, x); }
    else if (n >= 1) for (const x of [40, 92, 214, 266]) pendant(g, x);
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
  // ---------- Món thêm Bước 2: bảng hiệu sảnh, nước tự phục vụ, thẻ thành viên, chỗ trả khay ----------
  // Ly giấy chồng (x trái, y chân, n ly)
  function cupStack(g, x, y, n) { for (let i = 0; i < n; i++) { R(g, x, y - 3 - i * 2, 4, 3, '#c8c2b6'); R(g, x, y - 3 - i * 2, 4, 1, '#ffffff'); R(g, x + 1, y - 2 - i * 2, 2, 1, '#e8e4dc'); } }
  // Bình thuỷ tinh có vòi (x trái, y chân): nước màu c, lát trái cây f, lá bạc hà
  function jar(g, x, y, c, f) {
    R(g, x - 1, y - 2, 9, 2, BRASS[1]); R(g, x, y - 2, 7, 1, BRASS[3]);                       // đế đồng
    R(g, x - 1, y - 15, 9, 13, '#7a8892'); R(g, x, y - 14, 7, 12, '#e6f4f2'); R(g, x, y - 11, 7, 9, c[0]); R(g, x, y - 11, 7, 1, c[1]);
    R(g, x + 1, y - 9, 2, 2, f[0]); R(g, x + 4, y - 6, 2, 2, f[0]); R(g, x + 2, y - 5, 1, 1, f[1]); R(g, x + 5, y - 9, 1, 1, '#4f9a4a'); R(g, x + 1, y - 4, 1, 1, '#4f9a4a');
    R(g, x, y - 14, 1, 12, 'rgba(255,255,255,0.75)'); R(g, x - 1, y - 16, 9, 2, '#9aa3ad'); R(g, x, y - 16, 7, 1, '#c9ced4');   // nắp
    R(g, x + 7, y - 5, 2, 1, BRASS[2]); R(g, x + 8, y - 5, 1, 2, BRASS[1]);                    // vòi
  }
  // Nước tự phục vụ sát tường trái (x 8–24, chân y 120): bình + ly · cây nóng lạnh · tủ gỗ hai bình detox
  function waterSt(g, n) {
    const k = K(), x = 9, y = 120;
    if (n === 1) {
      k.slab(g, x, 109, 14, 6, 3, k.PWH, { legs: 3 });
      R(g, x + 1, 99, 7, 10, '#7a8892'); R(g, x + 2, 100, 5, 9, '#e6f4f2'); R(g, x + 2, 103, 5, 6, '#9ad0ec'); R(g, x + 2, 103, 5, 1, '#c8ecfa'); R(g, x + 2, 100, 1, 8, '#ffffff');
      R(g, x + 7, 102, 2, 1, '#7a8892'); R(g, x + 8, 102, 1, 4, '#7a8892'); R(g, x + 1, 98, 6, 1, '#9aa3ad');   // quai, miệng bình
      cupStack(g, x + 10, 110, 3);
      R(g, x + 10, 111, 3, 2, '#f8f6f0'); R(g, x + 10, 111, 3, 1, '#4f9a6a');                // giấy "nước miễn phí"
    } else if (n === 2) {
      k.shadow(g, x, y, 14);
      k.box(g, x + 1, 103, 10, 17, k.PWH);                                                     // thân máy nóng lạnh
      R(g, x + 2, 107, 8, 5, '#3d4650'); R(g, x + 3, 108, 2, 1, '#e85a4a'); R(g, x + 7, 108, 2, 1, '#4a8ae8');   // khoang lấy nước, vòi đỏ xanh
      R(g, x + 3, 109, 1, 2, '#e85a4a'); R(g, x + 8, 109, 1, 2, '#4a8ae8'); R(g, x + 2, 112, 8, 1, '#9aa3ad');   // khay hứng
      R(g, x + 3, 115, 6, 1, k.PWH[1]); R(g, x + 3, 117, 6, 1, k.PWH[1]);
      R(g, x + 2, 95, 8, 8, '#2a6aa8'); R(g, x + 3, 95, 6, 8, '#6ab4e8'); R(g, x + 3, 96, 2, 5, '#c8ecfa'); R(g, x + 2, 99, 8, 1, '#4a8ac8');   // bình xanh trên đầu
      R(g, x + 4, 94, 4, 1, '#2a6aa8');
      R(g, x + 12, 101, 4, 16, '#7a8892'); R(g, x + 13, 102, 2, 14, '#e6f4f2'); for (let i = 0; i < 6; i++) R(g, x + 13, 103 + i * 2, 2, 1, '#ffffff');   // ống ly
      R(g, x + 12, 117, 4, 2, k.PWH[0]);
    } else if (n >= 3) {
      k.slab(g, x - 1, 108, 18, 5, 7, WAL, { legs: 0 });                                       // tủ gỗ óc chó
      R(g, x, 114, 16, 6, WAL[2]); R(g, x + 7, 114, 1, 6, WAL[0]); R(g, x + 3, 116, 2, 1, BRASS[3]); R(g, x + 10, 116, 2, 1, BRASS[3]);
      k.shadow(g, x - 1, 121, 18);
      jar(g, x, 109, ['#f4e7a0', '#fff6c8'], ['#f8e070', '#c8a020']);                         // chanh sả
      jar(g, x + 8, 109, ['#f8c0a8', '#ffe0d0'], ['#e8504a', '#f8a080']);                     // dâu cam
      cupStack(g, x + 3, 112, 1); R(g, x + 12, 109, 3, 2, '#ffffff'); R(g, x + 12, 109, 3, 1, '#c8c2b6');
    }
  }
  // Chỗ trả khay góc trái dưới (x 8–21, chân y 184): kệ inox · xe đẩy + thùng rác ba màu · quầy gỗ bồn rửa
  function trayRack(g, x, y, P) {
    for (let i = 0; i < 3; i++) { const yy = y - 4 - i * 6; R(g, x, yy, 12, 2, P[1]); R(g, x, yy, 12, 1, P[3]); R(g, x + 1, yy - 2, 10, 2, '#a8744c'); R(g, x + 1, yy - 2, 10, 1, '#c89468'); if (i < 2) R(g, x + 3, yy - 3, 4, 1, '#f4f1ea'); }
    R(g, x - 1, y - 20, 1, 20, P[0]); R(g, x + 12, y - 20, 1, 20, P[0]); R(g, x - 1, y - 20, 14, 1, P[3]);
  }
  function traySt(g, n) {
    const k = K(), x = 8, y = 184;
    k.shadow(g, x - 1, y - 1, 16);
    if (n === 1) trayRack(g, x + 1, y - 1, k.PM);
    else if (n === 2) {                                                                       // xe đẩy: hai tầng khay, tầng dưới ba thùng phân loại
      trayRack(g, x + 1, y - 9, k.PM);
      R(g, x, y - 10, 14, 1, k.PM[0]); R(g, x, y - 3, 14, 1, k.PM[0]); R(g, x, y - 10, 1, 8, k.PM[0]); R(g, x + 13, y - 10, 1, 8, k.PM[0]);
      for (let i = 0; i < 3; i++) { const c = [['#2a6a3a', '#4f9a5a', '#8ac47a'], ['#8a6a1a', '#d8b03a', '#f2d36b'], ['#3d4650', '#6d7a86', '#9aa6b2']][i]; R(g, x + 1 + i * 4, y - 9, 4, 6, c[0]); R(g, x + 2 + i * 4, y - 8, 2, 5, c[1]); R(g, x + 2 + i * 4, y - 9, 2, 1, c[2]); }
      R(g, x + 1, y - 2, 2, 2, '#24242a'); R(g, x + 11, y - 2, 2, 2, '#24242a');
    } else if (n >= 3) {                                                                      // quầy gỗ: bồn rửa inox, lỗ bỏ rác, ba cửa phân loại, kệ khay sạch trên tường
      for (let i = 0; i < 3; i++) { R(g, x + 1, y - 30 + i * 3, 13, 2, '#7e5234'); R(g, x + 1, y - 30 + i * 3, 13, 1, '#a8744c'); }
      R(g, x, y - 31, 15, 1, k.PM[2]); R(g, x, y - 22, 15, 1, k.PM[1]);
      k.slab(g, x - 1, y - 20, 16, 6, 14, WAL, { legs: 0, shadow: false });
      R(g, x, y - 19, 7, 4, k.PM[1]); R(g, x + 1, y - 18, 5, 2, k.PM[3]); R(g, x + 3, y - 21, 1, 3, k.PM[2]); R(g, x + 3, y - 21, 2, 1, k.PM[3]);
      R(g, x + 9, y - 19, 5, 4, '#1a1a1e'); R(g, x + 10, y - 18, 3, 1, '#3a3a40');
      for (let i = 0; i < 3; i++) { R(g, x + 1 + i * 5, y - 11, 3, 9, ['#4f9a5a', '#d8b03a', '#6d7a86'][i]); R(g, x + 1 + i * 5, y - 11, 3, 1, ['#8ac47a', '#f2d36b', '#9aa6b2'][i]); }
    }
  }
  // Thẻ thành viên: tấm bảng trên mặt trước quầy (x 14–34, y 58–65)
  function memberSign(g, n) {
    const k = K(), x = 14, y = 58;
    if (n === 1) {                                                                            // giấy tích điểm dán băng keo: QR + 8 ô đóng dấu
      R(g, x + 1, y + 1, 18, 7, '#f8f6f0'); R(g, x + 1, y + 1, 18, 1, '#ffffff'); R(g, x + 4, y, 3, 2, 'rgba(240,230,190,0.9)'); R(g, x + 13, y, 3, 2, 'rgba(240,230,190,0.9)');
      qr(g, x + 2, y + 2); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) R(g, x + 9 + i * 2, y + 3 + j * 2, 1, 1, i + j * 4 < 5 ? '#d8443a' : '#c8c2b6');
    } else {
      const gold = n >= 3, P = gold ? ['#0e0e12', '#1a1a20', '#24242a', '#3a3a40', '#55555e'] : NAVY;
      k.box(g, x, y, 20, 7, P, { noHi: true });
      if (gold) { R(g, x, y, 20, 1, BRASS[3]); R(g, x, y + 6, 20, 1, BRASS[1]); R(g, x, y, 1, 7, BRASS[2]); R(g, x + 19, y, 1, 7, BRASS[1]); }
      R(g, x + 2, y + 2, 6, 4, gold ? BRASS[2] : '#f2d36b'); R(g, x + 2, y + 2, 6, 1, gold ? BRASS[4] : '#fff0a8'); R(g, x + 2, y + 4, 6, 1, gold ? BRASS[0] : '#a8782a');   // thẻ
      if (gold) { R(g, x + 10, y + 2, 1, 3, BRASS[3]); R(g, x + 9, y + 3, 3, 1, BRASS[3]); }   // sao
      qr(g, x + 13, y + 1);
    }
  }
  function qr(g, x, y) { R(g, x, y, 5, 5, '#ffffff'); for (const [dx, dy] of [[0, 0], [3, 0], [0, 3], [2, 2], [4, 4], [2, 4], [4, 2]]) R(g, x + dx, y + dy, 1, 1, '#14202e'); R(g, x + 1, y + 1, 1, 1, '#14202e'); }
  // Bảng hiệu sảnh (ngoài kính, phải cửa x 180–194; chân y 205): bảng phấn chữ A · màn hình đứng · + hộp đèn logo trên kính · khung đồng + đèn rọi
  function standee(g, n) {
    const k = K(), x = 181, y = 205;
    k.shadow(g, x - 1, y - 1, 14);
    if (n === 1) {                                                                            // bảng phấn chữ A
      R(g, x, y - 16, 12, 15, '#6a4a2a'); R(g, x + 1, y - 15, 10, 13, '#2a3a32'); R(g, x + 1, y - 15, 10, 1, '#3a4a42');
      R(g, x + 2, y - 13, 7, 1, '#f4f1ea'); R(g, x + 2, y - 11, 5, 1, '#f2d36b'); R(g, x + 2, y - 9, 8, 1, '#f4f1ea'); R(g, x + 2, y - 7, 4, 1, '#f2a8c0'); R(g, x + 7, y - 7, 2, 2, '#e8a05a'); R(g, x + 2, y - 5, 6, 1, '#f4f1ea');
      R(g, x, y - 2, 2, 2, '#6a4a2a'); R(g, x + 10, y - 2, 2, 2, '#6a4a2a'); R(g, x + 5, y - 17, 2, 1, '#8a6440');
      return;
    }
    const fr = n >= 4 ? BRASS : k.PK;
    R(g, x + 1, y - 2, 10, 2, fr[0]); R(g, x + 2, y - 2, 8, 1, fr[3]);                        // đế
    R(g, x - 1, y - 22, 14, 20, fr[0]); R(g, x, y - 21, 12, 18, fr[1]);
    R(g, x + 1, y - 20, 10, 16, '#1a2430');                                                   // màn hình: ảnh món, giá
    R(g, x + 1, y - 20, 10, 2, '#f2d36b'); R(g, x + 2, y - 17, 8, 5, '#f4efe2'); R(g, x + 3, y - 16, 4, 3, '#e8a05a'); R(g, x + 3, y - 16, 4, 1, '#f8c080'); R(g, x + 7, y - 15, 2, 2, '#7fbf6a');
    R(g, x + 2, y - 11, 5, 1, '#e8eef4'); R(g, x + 8, y - 11, 2, 1, '#f2d36b'); R(g, x + 2, y - 9, 4, 1, '#9aa6b2'); R(g, x + 8, y - 9, 2, 1, '#f2d36b'); R(g, x + 2, y - 7, 8, 1, '#4fae6f');
    R(g, x + 1, y - 20, 1, 16, 'rgba(255,255,255,0.25)');
    if (n >= 3) lightbox(g, 117, BOT + 1);                                                    // hộp đèn logo trên kính trái cửa
    if (n >= 4) {                                                                             // đèn rọi sàn hai bên, logo đồng trên đầu màn hình
      for (const lx of [112, 200]) floorSpot(g, lx, y);
      R(g, x + 3, y - 24, 6, 2, BRASS[2]); R(g, x + 4, y - 24, 4, 1, BRASS[4]);
    }
  }
  function lightbox(g, x, y) {
    R(g, x, y, 26, 5, NAVY[0]); R(g, x + 1, y, 24, 4, NAVY[2]); R(g, x + 1, y, 24, 1, NAVY[4]);
    R(g, x + 3, y + 1, 3, 2, '#f2d36b'); R(g, x + 4, y, 1, 1, '#fff0a8'); for (let i = 0; i < 5; i++) R(g, x + 8 + i * 3, y + 1, 2, 2, '#fff0c8');
    R(g, x, y + 5, 26, 1, 'rgba(255,230,150,0.35)');
  }
  function floorSpot(g, lx, y) {
    R(g, lx, y - 2, 4, 2, BRASS[0]); R(g, lx + 1, y - 2, 2, 1, BRASS[3]);
    g.fillStyle = 'rgba(255,230,160,0.18)'; g.beginPath(); g.moveTo(lx, y - 2); g.lineTo(lx + 4, y - 2); g.lineTo(lx + 8, y - 16); g.lineTo(lx - 4, y - 16); g.closePath(); g.fill();
  }
  function extras(g, lv) {
    if (lv.nuoc) waterSt(g, lv.nuoc);
    if (lv.tra) traySt(g, lv.tra);
    if (lv.the) memberSign(g, lv.the);
    if (lv.bang) standee(g, lv.bang);
  }
  function room(lv = {}) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    wall(g); floor(g);
    counter(g, lv);
    walls(g, lv);
    decor(g, lv.trangtri || 0);
    extras(g, lv);
    return cv;
  }
  // Chữ trên tường: vẽ mỗi khung (không in vào phòng vẽ sẵn) cho sắc khi phóng to
  function labels(g, lv = {}) {
    g.font = '6px ' + TEXT; g.textAlign = 'center';
    g.fillStyle = (lv.trangtri || 0) >= 2 ? '#ffe9a8' : '#f2d36b'; g.fillText('CĂN TIN SAO MAI', 132, (lv.trangtri || 0) >= 2 ? 16 : 17);
    g.textAlign = 'left'; g.fillStyle = '#7fd0a8'; g.fillText('MENU', 14, 16);
    if (lv.quay >= 2) { g.textAlign = 'center'; g.fillStyle = '#ffd166'; g.fillText('SỐ 23', 70, 47); }
    if (lv.quay >= 4) { g.textAlign = 'center'; g.fillStyle = '#f2d36b'; g.fillText('NHẬN MÓN', 88, 64); }
    if ((lv.tu || 0) >= 3) { g.textAlign = 'center'; g.fillStyle = '#7fd0f0'; g.fillText('TỰ LẤY', 132, 27); }
    if ((lv.trangtri || 0) >= 6) {                                                           // chữ neon trên kính
      g.textAlign = 'center';
      g.save(); g.shadowColor = 'rgba(255,110,180,0.9)'; g.shadowBlur = 6;
      g.fillStyle = '#ffb8dc'; g.fillText('good food good mood', 232, 23);
      g.restore();
    }
  }

  // ---------- Bàn, ghế ----------
  // Vân đá xám trên mặt bàn đá (x, y, w, h mặt trên)
  function veins(g, x, y, w, h) {
    for (let i = 0, vx = x + 3; vx < x + w - 3; vx += 7, i++) { R(g, vx, y + 1 + (i % 2), 1, 1, MAR[5]); R(g, vx + 1, y + 2 + (i % 2), 2, 1, MAR[5]); if (h > 6) R(g, vx + 3, y + 3 + (i % 3), 1, 2, MAR[1]); }
  }
  function table(g, t) {
    const x = t.x, y = t.y, k = K(), bl = banLv();
    if (t.shape === 'bar') {                                                                 // bàn cao gỗ sáng, chân sắt · cấp 5+: mặt đá trắng vân xám, chân đồng
      k.shadow(g, x - 19, y + 9, 38);
      const leg = bl >= 5 ? [BRASS[0], BRASS[1], BRASS[3]] : ['#1f2830', '#3d4650', '#6d7a86'];
      for (const lx of [x - 18, x + 16]) { R(g, lx - 1, y + 5, 4, 6, leg[0]); R(g, lx, y + 5, 2, 5, leg[1]); R(g, lx, y + 5, 1, 5, leg[2]); }
      if (bl >= 5) { k.slab(g, x - 20, y - 4, 40, 8, 2, MAR, { legs: 0, shadow: false }); veins(g, x - 20, y - 4, 40, 8); }
      else k.slab(g, x - 20, y - 4, 40, 8, 2, LW, { legs: 0, shadow: false, grain: true });
    } else if (t.shape === 'pair') {                                                         // bàn vuông 2 người mặt trắng, chân giữa · cấp 5+: mặt đá, chân đồng
      k.shadow(g, x - 6, y + 12, 12);
      const leg = bl >= 5 ? [BRASS[0], BRASS[1], BRASS[3]] : ['#3d4650', '#3d4650', '#6d7a86'];
      R(g, x - 2, y + 9, 4, 4, leg[0]); R(g, x - 1, y + 9, 2, 3, leg[2]); R(g, x - 4, y + 12, 8, 1, leg[1]);
      if (bl >= 5) { k.slab(g, x - 9, y - 5, 18, 13, 3, MAR, { legs: 0, shadow: false }); veins(g, x - 9, y - 5, 18, 13); }
      else k.slab(g, x - 9, y - 5, 18, 13, 3, k.PWH, { legs: 0, shadow: false });
    } else if (t.shape === 'sofa') {                                                         // thảm xám xanh, bàn trà gỗ thấp, chậu cây nhỏ · cấp 6: thảm kem viền nâu, bàn trà óc chó
      if (bl >= 6) {
        R(g, x - 22, y - 9, 44, 24, '#8a7458'); R(g, x - 21, y - 8, 42, 22, '#e8dcc4'); R(g, x - 19, y - 6, 38, 18, '#f0e6d2');
        R(g, x - 19, y - 6, 38, 1, '#c8b48a'); R(g, x - 19, y + 11, 38, 1, '#c8b48a'); R(g, x - 19, y - 6, 1, 18, '#c8b48a'); R(g, x + 18, y - 6, 1, 18, '#c8b48a');
        for (let i = x - 16; i < x + 16; i += 5) R(g, i, y + 13, 1, 2, '#c8b48a');           // tua thảm
        k.slab(g, x - 9, y - 3, 18, 9, 2, WAL, { legs: 1, grain: true });
        DTC.PlantArt.draw(g, 'nho', x + 4, y + 2, 'may');
        return;
      }
      R(g, x - 22, y - 9, 44, 24, '#8a98a2'); R(g, x - 21, y - 8, 42, 22, '#b8c4cc'); R(g, x - 20, y - 7, 40, 20, '#c9d4da');
      for (let i = x - 18; i < x + 18; i += 6) R(g, i, y - 7, 1, 20, '#bcc8ce');
      R(g, x - 20, y - 7, 40, 1, '#dce4e8');
      k.slab(g, x - 8, y - 3, 16, 9, 2, k.PW, { legs: 1 });
      DTC.PlantArt.draw(g, 'nho', x + 4, y + 2, 'trang');
    }
  }
  function chair(g, s, t) {
    const x = s.x, y = s.y, k = K(), bl = banLv();
    if (t.shape === 'bar') {                                                                 // ghế đẩu cao: nệm tròn đen, trụ inox, vòng gác chân · cấp 5+: nệm da bò, trụ đồng
      const P = bl >= 5 ? LEA : ['#14202e', '#14202e', '#3d4650', '#6d7a86', '#9aa6b2'], M = bl >= 5 ? BRASS : AL;
      k.shadow(g, x - 3, y + 3, 7);
      R(g, x - 1, y, 3, 4, bl >= 5 ? BRASS[0] : '#1f2830'); R(g, x, y, 1, 3, M[3]); R(g, x - 3, y + 3, 7, 1, M[0]); R(g, x - 2, y + 2, 5, 1, M[2]);
      R(g, x - 4, y - 4, 9, 4, P[0]); R(g, x - 3, y - 3, 7, 2, P[2]); R(g, x - 3, y - 3, 7, 1, P[3]); R(g, x - 2, y - 3, 2, 1, P[4]);
      if (bl >= 5) R(g, x - 3, y - 1, 7, 1, P[1]);
      return;
    }
    if (t.shape === 'sofa') {                                                                // ghế nệm bành nỉ xanh · cấp 6: da bò cognac, nút bọc
      const P = bl >= 6 ? LEA : VEL;
      k.shadow(g, x - 5, y + 3, 11);
      R(g, x - 6, y - 7, 13, 11, P[0]); R(g, x - 5, y - 6, 11, 9, P[2]); R(g, x - 5, y - 6, 11, 1, P[3]);
      R(g, x - 4, y - 4, 9, 5, P[3]); R(g, x - 4, y - 4, 9, 1, P[4]); R(g, x - 4, y + 1, 9, 1, P[1]); R(g, x - 3, y - 4, 2, 1, bl >= 6 ? '#f8c898' : '#b4d4ec');
      if (bl >= 6) { R(g, x - 1, y - 2, 1, 1, P[1]); R(g, x + 2, y - 2, 1, 1, P[1]); }
      return;
    }
    if (s.dir === 'left' || s.dir === 'right') {                                             // ghế gỗ hai bên bàn · cấp 5+: nệm da bò
      k.shadow(g, x - 3, y + 3, 7);
      R(g, x - 4, y - 5, 9, 8, LW[0]); R(g, x - 3, y - 4, 7, 5, LW[2]); R(g, x - 3, y - 4, 7, 1, LW[3]); R(g, x - 2, y - 4, 2, 1, LW[4]); R(g, x - 3, y, 7, 1, LW[1]);
      if (bl >= 5) { R(g, x - 3, y - 4, 7, 4, LEA[2]); R(g, x - 3, y - 4, 7, 1, LEA[3]); R(g, x - 2, y - 4, 2, 1, LEA[4]); R(g, x - 3, y - 1, 7, 1, LEA[1]); }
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
    if (t.shape === 'sofa') { const P = banLv() >= 6 ? LEA : VEL, bx = out < 0 ? s.x - 7 : s.x + 4; R(g, bx - 1, s.y - 13, 5, 16, P[0]); R(g, bx, s.y - 12, 3, 14, P[1]); R(g, bx, s.y - 12, 3, 1, P[3]); R(g, bx + (out < 0 ? 0 : 2), s.y - 11, 1, 12, P[2]); if (banLv() >= 6) for (let yy = s.y - 9; yy < s.y; yy += 4) R(g, bx + 1, yy, 1, 1, P[0]); return; }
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
  //   onTable: món trên bàn khách ngồi (Hộp đựng cấp 3: ly sứ có đĩa lót, đồ ăn trên khay gỗ)
  function food(g, x, y, it, onTable) {
    if (!it) return;
    const kraft = DTC.Cantin && DTC.Cantin.fx.box, hl = hopLv();
    if (onTable && hl >= 3) {
      if (it.look === 'ly') { R(g, x - 1, y + 3, 5, 1, '#d8d4cc'); R(g, x, y, 3, 3, '#ffffff'); R(g, x, y, 3, 1, it.color); R(g, x + 3, y + 1, 1, 1, '#e8e4dc'); return; }
      R(g, x - 4, y - 1, 9, 6, WAL[1]); R(g, x - 3, y, 7, 4, LW[3]); R(g, x - 3, y, 7, 1, LW[4]);   // khay gỗ
      if (it.look === 'dia') { R(g, x - 2, y + 1, 5, 2, '#ffffff'); R(g, x - 1, y + 1, 3, 1, it.color); return; }
      R(g, x - 2, y + 1, 5, 3, '#efe6d0'); R(g, x - 1, y + 1, 2, 1, '#fbf7ea'); R(g, x + 1, y + 1, 1, 2, it.color); return;
    }
    if (it.look === 'hop' && kraft >= 2) { R(g, x - 3, y, 7, 4, '#d8ccb0'); R(g, x - 2, y + 1, 3, 2, '#fbf7ea'); R(g, x + 1, y + 1, 2, 2, it.color); R(g, x - 3, y, 7, 1, '#b8a888'); R(g, x - 3, y + 3, 1, 1, '#2f4a6a'); return; }   // hộp bã mía, logo
    if (it.look === 'ly' && kraft >= 2) { R(g, x, y, 3, 4, '#efe6d0'); R(g, x, y + 1, 3, 1, '#2f4a6a'); R(g, x, y - 1, 3, 1, '#c8b896'); return; }
    if (it.look === 'hop' && kraft) { R(g, x - 3, y, 7, 4, '#c8a878'); R(g, x - 2, y + 1, 3, 2, '#fbf7ea'); R(g, x + 1, y + 1, 2, 2, it.color); R(g, x - 3, y, 7, 1, '#a88a5a'); return; }
    if (it.look === 'ly' && kraft) { R(g, x, y, 3, 4, '#c8a878'); R(g, x, y + 1, 3, 1, '#6d4c35'); R(g, x, y - 1, 3, 1, '#f4f1ea'); return; }
    if (it.look === 'hop') { R(g, x - 3, y, 7, 4, '#f4f1ea'); R(g, x - 2, y + 1, 3, 2, '#fbf7ea'); R(g, x + 1, y + 1, 2, 2, it.color); R(g, x - 3, y, 7, 1, '#dfe6ea'); return; }
    if (it.look === 'dia') { R(g, x - 3, y + 2, 7, 2, '#ffffff'); R(g, x - 2, y + 1, 5, 2, it.color); return; }
    R(g, x, y, 3, 4, '#f4f1ea'); R(g, x, y + 1, 3, 2, it.color); R(g, x, y - 1, 3, 1, '#3a3a40');
  }
  function dirty(g, x, y) { R(g, x - 2, y, 3, 4, '#e4dccc'); R(g, x - 2, y + 3, 3, 1, '#b8a888'); R(g, x + 2, y + 1, 4, 3, '#e8e0d0'); R(g, x + 3, y + 1, 2, 1, '#c8a878'); }

  const RECT = { quay: [6, 26, 98, 42], tu: [104, 18, 56, 40], may: [32, 18, 32, 18], bep: [64, 12, 40, 28], the: [13, 57, 22, 9], nuoc: [6, 92, 24, 30], tra: [6, 150, 20, 36], bang: [176, 180, 22, 26] };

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
      banOver = lv;
      const type = lv === 5 || lv === 2 ? 'bar' : lv >= 3 ? 'sofa' : 'pair';
      const t = { x: 24, y: 16, shape: type, kind: type === 'bar' ? 'cao' : 'doi' };
      const ss = type === 'bar' ? [{ x: 15, y: 30, dir: 'up' }, { x: 33, y: 30, dir: 'up' }] : [{ x: type === 'sofa' ? 7 : 10, y: 19, dir: 'right' }, { x: type === 'sofa' ? 41 : 38, y: 19, dir: 'left' }];
      if (type === 'sofa') table(g, t);
      for (const st of ss) chair(g, st, t);
      if (type !== 'sofa') table(g, t);
      for (const st of ss) chairBack(g, st, t);
      if (type === 'pair') { food(g, 19, 13, { look: 'ly', color: '#8a5a3a' }); food(g, 28, 14, { look: 'hop', color: '#e8a05a' }); }
      if (type === 'bar') { food(g, 14, 12, { look: 'ly', color: '#c8a07a' }); food(g, 32, 12, { look: 'dia', color: '#e8a05a' }); }
      banOver = null;
    } else if (id === 'may') {
      pvBg(g, w, h, 26);
      k.slab(g, 2, 22, 44, 6, 3, k.PWH, { legs: 0, shadow: false });
      if (lv >= 4) { roaster(g, 4, 27); pourOver(g, 27, 25); }
      else if (lv) { g.save(); g.translate(-24, -12); machine(g, 34, 26, lv); g.restore(); R(g, lv >= 2 ? 38 : 31, 21, 3, 4, '#f4f1ea'); R(g, lv >= 2 ? 38 : 31, 22, 3, 2, '#c8a07a'); }
      else { g.save(); g.translate(-4, -4); for (let i = 0; i < 3; i++) phin(g, 10 + i * 9); g.restore(); k.box(g, 34, 18, 9, 10, k.PK); R(g, 35, 19, 7, 2, k.PK[3]); R(g, 37, 23, 3, 3, '#121216'); }
    } else if (id === 'tu') {
      pvBg(g, w, h, 30);
      if (lv >= 4) { k.slab(g, 2, 22, 44, 5, 4, k.PWH, { legs: 0, shadow: false }); cakeCase(g, 6, 24); cakeCase(g, 27, 24); }
      else tuBox(g, 9, 4, 30, 26, lv);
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
      if (lv >= 4) { k.box(g, 24, 25, 20, 5, NAVY, { noHi: true }); for (let x = 26; x < 42; x += 3) R(g, x, 27, 2, 1, '#f2d36b'); for (let i = 0; i < 3; i++) { R(g, 43, 16 - i * 2, 4, 2, '#24242a'); R(g, 46, 16 - i * 2, 1, 1, '#ff5a4a'); } }
      if (lv >= 3) kiosk(g, lv >= 4 ? 10 : 38, 34);
    } else if (id === 'hop') {
      pvBg(g, w, h, 14);
      k.slab(g, 4, 16, 40, 8, 3, k.PWH, { legs: 0, shadow: false });
      if (lv >= 3) {                                                                          // ly sứ có đĩa lót, khay gỗ có dĩa
        R(g, 6, 12, 22, 10, WAL[1]); R(g, 7, 13, 20, 8, LW[3]); R(g, 7, 13, 20, 1, LW[4]);
        R(g, 9, 14, 11, 6, '#ffffff'); R(g, 10, 15, 9, 4, '#f2f2f0'); R(g, 11, 15, 5, 3, '#8a3a2a'); R(g, 13, 15, 2, 1, '#7fbf6a'); R(g, 21, 15, 4, 4, '#efe6d0');
        R(g, 30, 19, 12, 2, '#d8d4cc'); R(g, 31, 18, 10, 1, '#ffffff'); k.box(g, 32, 11, 8, 7, k.PWH); R(g, 33, 12, 6, 2, '#d6b08a'); R(g, 40, 13, 2, 3, k.PWH[1]);
        return cv;
      }
      const kr = lv >= 2 ? ['#9a8a6a', '#c8b896', '#efe6d0', '#f8f2e2', '#ffffff'] : lv ? ['#6a4a2a', '#a88a5a', '#c8a878', '#e0c49a', '#f4dcb4'] : ['#9aa6b2', '#c9d4dc', '#eef4f8', '#f8fbfc', '#ffffff'];
      k.box(g, 9, 12, 16, 9, kr); R(g, 11, 14, 6, 5, '#fbf7ea'); R(g, 18, 14, 5, 5, '#e8a05a'); R(g, 18, 14, 5, 1, '#f8c080'); R(g, 20, 16, 2, 2, '#7fbf6a');   // hộp cơm
      k.box(g, 31, 8, 6, 13, kr); R(g, 30, 7, 8, 2, '#3a3a40'); R(g, 32, 12, 4, 6, '#c8a07a'); if (lv) { R(g, 31, 13, 6, 2, lv >= 2 ? '#2f4a6a' : '#6d4c35'); R(g, 35, 3, 1, 4, '#4f9a6a'); }   // ly, ống hút giấy
      if (lv >= 2) { R(g, 10, 19, 3, 1, '#2f4a6a'); R(g, 11, 18, 1, 1, '#f2d36b'); }          // logo in trên hộp
    } else if (['nuoc', 'tra', 'the', 'bang'].includes(id) && !lv) {                           // chưa có: chỗ trống viền đứt
      pvBg(g, w, h, id === 'bang' ? 0 : 10);
      for (let x = 12; x < 36; x += 4) { R(g, x, 8, 2, 1, '#8a929c'); R(g, x, 27, 2, 1, '#8a929c'); }
      for (let y = 8; y < 28; y += 4) { R(g, 12, y, 1, 2, '#8a929c'); R(g, 35, y, 1, 2, '#8a929c'); }
    } else if (id === 'nuoc') {
      pvBg(g, w, h, 10);
      g.save(); g.translate(8, -89); waterSt(g, lv); g.restore();
    } else if (id === 'tra') {
      pvBg(g, w, h, 4);
      g.save(); g.translate(10, -152); traySt(g, lv); g.restore();
    } else if (id === 'the') {
      pvBg(g, w, h, 6);
      k.slab(g, 2, 7, 44, 7, 6, k.PWH, { legs: 0, shadow: false });
      R(g, 2, 20, 44, 8, LW[2]); R(g, 2, 20, 44, 1, LW[3]); for (let x = 4; x < 46; x += 6) { R(g, x, 21, 1, 7, LW[1]); R(g, x + 1, 21, 1, 7, LW[3]); }
      R(g, 2, 27, 44, 1, LW[0]);
      g.save(); g.translate(0, -37); memberSign(g, lv); g.restore();
      if (lv >= 2) { k.box(g, 30, 9, 9, 6, lv >= 3 ? ['#0e0e12', BRASS[1], BRASS[2], BRASS[4], '#fff8d8'] : ['#a8782a', '#d8a84a', '#f2d36b', '#fff0a8', '#ffffff']); R(g, 31, 12, 7, 1, lv >= 3 ? '#1a1a20' : '#a8782a'); }   // thẻ mẫu trên quầy
    } else if (id === 'bang') {
      R(g, 0, 0, w, 10, '#9fb4c0'); R(g, 0, 0, w, 1, '#c4d4dc'); for (let x = 2; x < w; x += 16) R(g, x, 0, 2, 10, AL[1]);
      R(g, 0, 10, w, h - 10, '#e4e0d8'); R(g, 0, 10, w, 1, '#c9c3b8'); for (let x = 6; x < w; x += 20) R(g, x, 11, 1, h - 11, '#d4cfc4');
      if (lv >= 3) lightbox(g, 2, 2);
      if (lv >= 4) { floorSpot(g, 3, 33); floorSpot(g, 41, 33); }
      g.save(); g.translate(-163, -172); standee(g, lv); g.restore();
    } else if (id === 'trangtri' && lv >= 4) {                                               // cấp 4–6: góc kính có rèm, đèn mây tre, chậu treo, vườn kính, chữ neon
      pvBg(g, w, h, 26);
      k.box(g, 1, 3, 46, 19, AL, { noHi: true }); R(g, 1, 3, 46, 19, '#cfe4ee'); R(g, 1, 16, 46, 6, '#b8d4c4');
      R(g, 1, 3, 46, 4, '#e8dcc4'); R(g, 1, 6, 46, 1, '#c8b896'); R(g, 24, 3, 2, 19, AL[1]);
      k.slab(g, 0, 22, 48, 1, 2, AL, { legs: 0, shadow: false });
      for (const x of [8, 34]) { R(g, x, 23, 4, 2, k.PWH[0]); R(g, x, 23, 4, 1, k.PWH[4]); }
      if (lv >= 6) { terrarium(g, 3, 22); terrarium(g, 36, 22); g.save(); g.shadowColor = 'rgba(255,110,180,0.9)'; g.shadowBlur = 3; R(g, 16, 12, 16, 1, '#ffb8dc'); R(g, 18, 14, 12, 1, '#ffb8dc'); g.restore(); }
      if (lv >= 5) { g.save(); g.translate(0, -4); rattan(g, 12); rattan(g, 36); g.restore(); hanging(g, 24); }
      else { pendant(g, 12); pendant(g, 36); }
      DTC.PlantArt.draw(g, 'lato', 24, 33, 'trang');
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
