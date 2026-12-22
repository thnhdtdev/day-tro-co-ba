// Hình trong căn tin văn phòng (KICH-BAN-QUAN.md C3, data/cantin.js). js/gfx/cantin-scene.js dùng.
//   room()            : canvas phòng vẽ sẵn (tường trắng, kính lớn nhìn ra sảnh, sàn gạch xám, quầy order + pha chế, tủ cơm hộp, cửa kính ra sảnh)
//   table(g, t)       : mặt bàn (bar: bàn cao sát kính · pair: bàn 2 người)
//   chair(g, s, t)    : ghế (bàn cao: ghế đẩu cao chân sắt · bàn 2 người: ghế nhựa đúc)
//   food(g, x, y, it) : món trên bàn / trên tay (ly giấy, hộp cơm, dĩa)
//   dirty(g, x, y)    : ly, hộp bỏ lại
//   rect(id)          : khung món trên cảnh (quầy, tủ cơm)
// Toạ độ phòng: rộng W 304, tường sau y 6–38, sàn y 38–186, cửa kính x 148–176 giữa tường trước, sảnh đá tới y 206.
(function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const TEXT = '"VT323", monospace';
  const W = 304, FLOOR_Y = 38, BOT = 186, H = 206, DOOR = [148, 176];

  // ---------- Tường, kính, sàn ----------
  function wall(g) {
    R(g, 4, 6, W - 8, FLOOR_Y - 6, '#eef0f2'); R(g, 4, 6, W - 8, 2, '#fafbfc');
    R(g, 4, FLOOR_Y - 6, W - 8, 6, '#c9ced4'); R(g, 4, FLOOR_Y - 6, W - 8, 1, '#dde1e6');   // chân tường đá
    // kính lớn nhìn ra sảnh toà nhà: cột, cây xanh, người qua lại mờ
    R(g, 164, 8, 136, 24, '#8a929c'); R(g, 165, 9, 134, 22, '#cfe4ee');
    R(g, 165, 24, 134, 7, '#b8d4c4');
    for (let x = 170; x < 296; x += 18) { R(g, x, 17, 6, 7, '#6aa65a'); R(g, x + 1, 15, 4, 3, '#7fbf6a'); R(g, x + 2, 24, 2, 3, '#8a6a4a'); }   // bồn cây sảnh
    for (const x of [198, 264]) { R(g, x, 9, 4, 22, '#e4e8ec'); R(g, x, 9, 1, 22, '#ffffff'); }   // cột sảnh
    for (let x = 165; x < 299; x += 34) R(g, x, 9, 1, 22, '#8a929c');
    R(g, 168, 11, 12, 2, '#ffffff'); R(g, 236, 11, 8, 2, '#ffffff');
    R(g, 162, 31, 140, 2, '#9aa3ad');
    // logo toà nhà trên tường giữa
    R(g, 106, 10, 52, 9, '#2f4a6a'); g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#f2d36b'; g.fillText('CĂN TIN SAO MAI', 132, 17);
  }
  function floor(g) {
    for (let y = FLOOR_Y; y < BOT; y += 12) for (let x = 4; x < W - 4; x += 12) {          // gạch xám lớn
      const k = ((x / 12) + (y / 12)) % 2;
      R(g, x, y, 12, 12, k ? '#d4d7dc' : '#ccd0d6');
      R(g, x, y, 12, 1, '#bfc4cb'); R(g, x, y, 1, 12, '#bfc4cb');
    }
    R(g, 4, FLOOR_Y, W - 8, 1, '#a8aeb6');
  }
  function walls(g) {
    R(g, 0, 6, 4, BOT, '#5d6670'); R(g, W - 4, 6, 4, BOT, '#5d6670'); R(g, 0, 0, W, 6, '#3d4650');
    // tường trước là kính: khung nhôm, cửa kính giữa
    R(g, 0, BOT, W, 6, '#9fb4c0'); for (let x = 2; x < W; x += 24) R(g, x, BOT, 1, 6, '#6d7a86');
    R(g, DOOR[0], BOT, DOOR[1] - DOOR[0], 6, '#cfe0e6'); R(g, DOOR[0] + 13, BOT, 2, 6, '#8a929c');
    R(g, DOOR[0] + 4, BOT - 6, DOOR[1] - DOOR[0] - 8, 5, '#5d6670'); R(g, DOOR[0] + 5, BOT - 5, DOOR[1] - DOOR[0] - 10, 3, '#76828e');   // thảm cửa
    R(g, 0, BOT + 6, W, H - BOT - 6, '#e4e0d8'); R(g, 0, BOT + 6, W, 1, '#c9c3b8');           // sảnh đá
    for (let x = 0; x < W; x += 26) R(g, x, BOT + 7, 1, H - BOT - 7, '#d4cfc4');
    for (const x of [30, 274]) { R(g, x - 5, BOT - 12, 10, 9, '#f4f1ea'); R(g, x - 5, BOT - 12, 10, 1, '#ffffff'); for (let i = 0; i < 6; i++) R(g, x - 7 + (i % 3) * 5, BOT - 24 + (i >> 1) * 4, 5, 5, i % 2 ? '#4f8a45' : '#6aa65a'); }   // chậu cây trắng
  }
  // ---------- Quầy order + pha chế (x 8–100), tủ cơm hộp (x 106–158) ----------
  function counter(g) {
    // bảng menu điện tử
    R(g, 10, 9, 50, 18, '#1f2328'); R(g, 11, 10, 48, 16, '#2b3138');
    g.font = '6px ' + TEXT; g.textAlign = 'left'; g.fillStyle = '#7fd0a8'; g.fillText('MENU', 14, 16);
    for (let i = 0; i < 4; i++) { R(g, 14, 18 + i * 2, 18 + (i % 2) * 6, 1, '#c9ced4'); R(g, 48, 18 + i * 2, 8, 1, '#f2d36b'); }
    R(g, 64, 12, 36, 2, '#9aa3ad');
    for (let x = 66; x < 98; x += 5) { R(g, x, 8, 3, 4, '#f4f1ea'); R(g, x, 9, 3, 1, '#8a5a3a'); }   // ly giấy chồng
    R(g, 8, 30, 94, 9, '#e4e8ec'); R(g, 8, 30, 94, 1, '#ffffff');                          // bàn sau
    for (let k = 0; k < 4; k++) { const x = 14 + k * 9; R(g, x, 25, 6, 3, '#9aa3ad'); R(g, x + 1, 28, 4, 4, '#3a2a22'); R(g, x + 2, 32, 2, 2, '#f4f1ea'); }   // dàn phin nhôm
    R(g, 54, 24, 10, 10, '#3a3a40'); R(g, 55, 25, 8, 2, '#5a5a62'); R(g, 57, 29, 3, 3, '#1f1f24');   // bình đun nước
    // quầy trước: mặt đá trắng, thân gỗ sáng
    R(g, 8, 50, 94, 8, '#f4f1ea'); R(g, 8, 50, 94, 1, '#ffffff'); R(g, 8, 57, 94, 1, '#c9c3b8');
    R(g, 8, 58, 94, 8, '#c8a878'); for (let x = 10; x < 100; x += 6) R(g, x, 59, 1, 7, '#a88a5a');
    R(g, 8, 66, 94, 1, '#6d5a3a');
    R(g, 84, 46, 12, 6, '#3a3a40'); R(g, 85, 47, 10, 3, '#7fd0a8');                       // máy tính tiền
    R(g, 66, 46, 12, 5, '#d8a05a'); R(g, 66, 46, 12, 1, '#f2c88a'); for (let x = 67; x < 77; x += 3) R(g, x, 47, 2, 3, '#c88a4a');   // khay bánh mì
    // tủ cơm hộp mát (đứng sát tường)
    R(g, 106, 20, 52, 34, '#5d6670'); R(g, 107, 21, 50, 31, '#bfe0ea');
    for (let r = 0; r < 3; r++) {
      R(g, 107, 29 + r * 8, 50, 1, '#8a929c');
      for (let x = 109; x < 155; x += 8) { R(g, x, 23 + r * 8, 6, 5, '#f4f1ea'); R(g, x, 23 + r * 8, 6, 2, ['#e8a05a', '#7fbf6a', '#8a5a3a', '#f2c8d0'][(x / 8 + r) % 4 | 0]); }
    }
    R(g, 107, 21, 2, 31, 'rgba(255,255,255,0.5)'); R(g, 106, 54, 52, 2, '#3d4650');
  }
  function room() {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    wall(g); floor(g); counter(g);
    walls(g);
    return cv;
  }

  // ---------- Bàn, ghế ----------
  function table(g, t) {
    const x = t.x, y = t.y;
    if (t.shape === 'bar') {                                                                 // bàn cao gỗ sáng sát kính, chân sắt
      R(g, x - 20, y - 4, 40, 8, '#d8b888'); R(g, x - 20, y - 4, 40, 1, '#f0d8a8'); R(g, x - 20, y + 4, 40, 2, '#a8885a');
      R(g, x - 18, y + 6, 1, 4, '#3d4650'); R(g, x + 17, y + 6, 1, 4, '#3d4650');
    } else if (t.shape === 'pair') {                                                         // bàn vuông 2 người mặt trắng
      R(g, x - 9, y - 5, 18, 13, '#f4f1ea'); R(g, x - 9, y - 5, 18, 1, '#ffffff'); R(g, x - 9, y + 8, 18, 3, '#c9c3b8');
      R(g, x - 1, y + 11, 2, 2, '#6d7a86');
    }
  }
  function chair(g, s, t) {
    const x = s.x, y = s.y;
    if (t.shape === 'bar') {                                                                 // ghế đẩu cao tròn
      R(g, x - 3, y - 3, 7, 3, '#3d4650'); R(g, x - 3, y - 3, 7, 1, '#6d7a86'); R(g, x, y, 1, 3, '#3d4650'); R(g, x - 2, y + 3, 5, 1, '#3d4650');
      return;
    }
    R(g, x - 3, y - 3, 7, 4, '#5a9ab8'); R(g, x - 3, y - 3, 7, 1, '#7fb8d0'); R(g, x - 3, y + 1, 1, 2, '#3d4650'); R(g, x + 3, y + 1, 1, 2, '#3d4650');
  }
  function chairBack(g, s, t) {
    if (t.shape === 'bar' || s.dir !== 'up') return;
    R(g, s.x - 4, s.y + 1, 9, 2, '#3f7a98');
  }
  // Chỗ đặt món trên bàn cho ghế s
  function spot(s, t) {
    if (t.shape === 'bar') return [s.x, t.y - 2];
    if (s.dir === 'down') return [s.x, t.y - 2];
    return [s.x, t.y + 2];
  }
  // Món: ly giấy (sọc màu món) · hộp cơm (nắp trong, cơm, thức ăn) · dĩa
  function food(g, x, y, it) {
    if (!it) return;
    if (it.look === 'hop') { R(g, x - 3, y, 7, 4, '#f4f1ea'); R(g, x - 2, y + 1, 3, 2, '#fbf7ea'); R(g, x + 1, y + 1, 2, 2, it.color); R(g, x - 3, y, 7, 1, '#dfe6ea'); return; }
    if (it.look === 'dia') { R(g, x - 3, y + 2, 7, 2, '#ffffff'); R(g, x - 2, y + 1, 5, 2, it.color); return; }
    R(g, x, y, 3, 4, '#f4f1ea'); R(g, x, y + 1, 3, 2, it.color); R(g, x, y - 1, 3, 1, '#3a3a40');
  }
  function dirty(g, x, y) { R(g, x - 2, y, 3, 4, '#e4dccc'); R(g, x - 2, y + 3, 3, 1, '#b8a888'); R(g, x + 2, y + 1, 4, 3, '#e8e0d0'); R(g, x + 3, y + 1, 2, 1, '#c8a878'); }

  const RECT = { quay: [6, 26, 98, 42], tu: [104, 18, 56, 40] };

  DTC.CantinArt = { W, H, FLOOR_Y, BOT, DOOR, room, table, chair, chairBack, spot, food, dirty, rect: id => RECT[id] };
})();
