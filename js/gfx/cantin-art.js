// Hình trong căn tin văn phòng (KICH-BAN-QUAN.md C3, data/cantin.js). js/gfx/cantin-scene.js dùng.
//   room(lv)          : canvas phòng vẽ sẵn theo cấp nâng cấp lv { may, tu, bep, quay, trangtri } (tường trắng, kính lớn nhìn ra sảnh,
//                       sàn gạch xám, quầy order + pha chế, tủ cơm hộp, cửa kính ra sảnh)
//   table(g, t)       : mặt bàn (bar: bàn cao · pair: bàn 2 người · sofa: bàn trà thấp)
//   chair(g, s, t)    : ghế (bàn cao: ghế đẩu cao chân sắt · bàn 2 người: ghế gỗ hai bên · sofa: ghế nệm) · chairBack: lưng ghế
//   food(g, x, y, it) : món trên bàn / trên tay (ly, hộp cơm, dĩa; có hộp giấy thì ly, hộp màu giấy kraft)
//   dirty(g, x, y)    : ly, hộp bỏ lại
//   preview(id, lv)   : hình nhỏ món nâng cấp (bảng Nâng cấp)
//   rect(id)          : khung món trên cảnh (quầy, tủ cơm, máy pha, bếp)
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
    for (const x of [14, 290]) { R(g, x - 5, BOT - 12, 10, 9, '#f4f1ea'); R(g, x - 5, BOT - 12, 10, 1, '#ffffff'); for (let i = 0; i < 6; i++) R(g, x - 7 + (i % 3) * 5, BOT - 24 + (i >> 1) * 4, 5, 5, i % 2 ? '#4f8a45' : '#6aa65a'); }   // chậu cây trắng
  }
  // ---------- Quầy order + pha chế (x 8–100), tủ cơm hộp (x 106–158) ----------
  function counter(g, lv) {
    // bảng menu điện tử
    R(g, 10, 9, 50, 18, '#1f2328'); R(g, 11, 10, 48, 16, '#2b3138');
    g.font = '6px ' + TEXT; g.textAlign = 'left'; g.fillStyle = '#7fd0a8'; g.fillText('MENU', 14, 16);
    for (let i = 0; i < 4; i++) { R(g, 14, 18 + i * 2, 18 + (i % 2) * 6, 1, '#c9ced4'); R(g, 48, 18 + i * 2, 8, 1, '#f2d36b'); }
    R(g, 64, 12, 36, 2, '#9aa3ad');
    for (let x = 66; x < 98; x += 5) { R(g, x, 8, 3, 4, '#f4f1ea'); R(g, x, 9, 3, 1, '#8a5a3a'); }   // ly giấy chồng
    R(g, 8, 30, 94, 9, '#e4e8ec'); R(g, 8, 30, 94, 1, '#ffffff');                          // bàn sau
    for (let k = 0; k < (lv.may ? 2 : 4); k++) { const x = 14 + k * 9; R(g, x, 25, 6, 3, '#9aa3ad'); R(g, x + 1, 28, 4, 4, '#3a2a22'); R(g, x + 2, 32, 2, 2, '#f4f1ea'); }   // dàn phin nhôm
    if (!lv.may) { R(g, 54, 24, 10, 10, '#3a3a40'); R(g, 55, 25, 8, 2, '#5a5a62'); R(g, 57, 29, 3, 3, '#1f1f24'); }   // bình đun nước
    else machine(g, 34, 26, lv.may);
    if (lv.bep) stove(g, lv.bep);
    // quầy trước: mặt đá trắng, thân gỗ sáng
    R(g, 8, 50, 94, 8, '#f4f1ea'); R(g, 8, 50, 94, 1, '#ffffff'); R(g, 8, 57, 94, 1, '#c9c3b8');
    R(g, 8, 58, 94, 8, '#c8a878'); for (let x = 10; x < 100; x += 6) R(g, x, 59, 1, 7, '#a88a5a');
    R(g, 8, 66, 94, 1, '#6d5a3a');
    R(g, 84, 46, 12, 6, '#3a3a40'); R(g, 85, 47, 10, 3, '#7fd0a8');                       // máy tính tiền
    if (lv.quay >= 1) { R(g, 78, 47, 5, 4, '#1f2328'); R(g, 79, 48, 3, 1, '#7fb8e0'); }          // máy POS quẹt thẻ
    if (lv.quay >= 2) { R(g, 60, 40, 20, 9, '#1f2328'); R(g, 61, 41, 18, 7, '#26303a'); g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#ffd166'; g.fillText('SỐ 23', 70, 47); R(g, 69, 49, 2, 2, '#5d6670'); }   // màn hình gọi số
    R(g, 66, 46, 12, 5, '#d8a05a'); R(g, 66, 46, 12, 1, '#f2c88a'); for (let x = 67; x < 77; x += 3) R(g, x, 47, 2, 3, '#c88a4a');   // khay bánh mì
    // tủ cơm hộp (đứng sát tường): tủ mát có dải đèn lạnh, hai cánh có đèn trong
    R(g, 106, 20, 52, 34, lv.tu ? '#4d5a68' : '#5d6670'); R(g, 107, 21, 50, 31, lv.tu >= 2 ? '#d6f0f8' : lv.tu ? '#c8e8f2' : '#bfe0ea');
    for (let r = 0; r < 3; r++) {
      R(g, 107, 29 + r * 8, 50, 1, '#8a929c');
      for (let x = 109; x < 155; x += 8) { R(g, x, 23 + r * 8, 6, 5, '#f4f1ea'); R(g, x, 23 + r * 8, 6, 2, ['#e8a05a', '#7fbf6a', '#8a5a3a', '#f2c8d0'][(x / 8 + r) % 4 | 0]); }
    }
    R(g, 107, 21, 2, 31, 'rgba(255,255,255,0.5)'); R(g, 106, 54, 52, 2, '#3d4650');
    if (lv.tu) { R(g, 106, 18, 52, 3, '#3d4650'); R(g, 108, 19, 30, 1, '#7fd0f0'); R(g, 150, 19, 4, 1, '#7fd08f'); }   // nóc tủ mát, đèn xanh
    if (lv.tu >= 2) { R(g, 131, 21, 1, 31, '#8a929c'); R(g, 128, 36, 2, 5, '#dfe6ea'); R(g, 133, 36, 2, 5, '#dfe6ea'); }   // hai cánh, tay nắm
  }
  // Máy pha espresso (x, y góc trái trên): cấp 1 một vòi, cấp 2 hai vòi + máy xay
  function machine(g, x, y, n) {
    const w = n >= 2 ? 22 : 15;
    R(g, x, y, w, 12, '#c9ced4'); R(g, x, y, w, 2, '#eef0f2'); R(g, x, y + 11, w, 1, '#8a929c');
    R(g, x + 2, y + 3, w - 4, 3, '#3d4650'); R(g, x + 3, y + 4, 2, 1, '#e5534b');
    for (let i = 0; i < n; i++) { R(g, x + 3 + i * 9, y + 7, 5, 2, '#3a3a40'); R(g, x + 4 + i * 9, y + 9, 3, 2, '#f4f1ea'); }
    if (n >= 2) { R(g, x + w + 1, y + 2, 6, 10, '#3a3a40'); R(g, x + w + 2, y - 2, 4, 4, '#6d4c35'); R(g, x + w + 2, y + 6, 4, 1, '#8a929c'); }   // máy xay
  }
  // Bếp nhỏ: máy hút mùi inox trên tường, bếp điện trên bàn sau; cấp 2 thêm nồi cơm lớn
  function stove(g, n) {
    R(g, 66, 14, 34, 9, '#b8c0c8'); R(g, 66, 14, 34, 1, '#e4e8ec'); R(g, 68, 22, 30, 2, '#8a929c');   // máy hút mùi
    for (let x = 70; x < 96; x += 4) R(g, x, 17, 2, 3, '#8a929c');
    R(g, 70, 30, 24, 8, '#2b2b33'); R(g, 72, 32, 8, 4, '#4a2a2a'); R(g, 83, 32, 8, 4, '#4a2a2a'); R(g, 74, 33, 4, 2, '#e5534b');   // bếp điện
    if (n >= 2) { R(g, 95, 26, 7, 8, '#eef0f2'); R(g, 95, 26, 7, 2, '#c9ced4'); R(g, 97, 24, 3, 2, '#3d4650'); }   // nồi cơm lớn
  }
  // Trang trí theo cấp: đèn thả, ốp gỗ + logo sáng, tường cây xanh
  function decor(g, n) {
    if (n >= 1) for (const x of [40, 92, 214, 266]) { R(g, x, 6, 1, 3, '#3d4650'); R(g, x - 2, 9, 5, 2, '#f2c84a'); R(g, x - 1, 11, 3, 1, '#fff2b8'); }
    if (n >= 1) for (const x of [161, 296]) { R(g, x - 3, FLOOR_Y + 4, 7, 6, '#f4f1ea'); R(g, x - 4, FLOOR_Y - 2, 9, 6, '#6aa65a'); R(g, x - 2, FLOOR_Y - 4, 5, 3, '#7fbf6a'); }
    if (n >= 2) { R(g, 104, 7, 56, 11, '#a87a4a'); for (let x = 106; x < 158; x += 6) R(g, x, 7, 1, 11, '#8a5e36'); R(g, 106, 9, 52, 9, '#2f4a6a'); R(g, 106, 9, 52, 1, '#f2d36b'); R(g, 106, 17, 52, 1, '#f2d36b'); }
    if (n >= 3) {
      R(g, 4, 6, 4, BOT - 6, '#4f8a45'); R(g, W - 8, 6, 4, BOT - 6, '#4f8a45');
      for (let y = 10; y < BOT - 4; y += 7) { R(g, 4, y, 3, 3, '#6aa65a'); R(g, W - 7, y + 3, 3, 3, '#6aa65a'); R(g, 6, y + 4, 2, 2, '#f2c8d0'); }
    }
  }
  function room(lv = {}) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    wall(g); floor(g);
    counter(g, lv);
    walls(g);
    decor(g, lv.trangtri || 0);
    if (lv.trangtri >= 2) { g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#ffe9a8'; g.fillText('CĂN TIN SAO MAI', 132, 16); }
    return cv;
  }

  // ---------- Bàn, ghế ----------
  function table(g, t) {
    const x = t.x, y = t.y;
    if (t.shape === 'bar') {                                                                 // bàn cao gỗ sáng, chân sắt
      R(g, x - 20, y - 4, 40, 8, '#d8b888'); R(g, x - 20, y - 4, 40, 1, '#f0d8a8'); R(g, x - 20, y + 4, 40, 2, '#a8885a');
      R(g, x - 18, y + 6, 1, 4, '#3d4650'); R(g, x + 17, y + 6, 1, 4, '#3d4650');
    } else if (t.shape === 'pair') {                                                         // bàn vuông 2 người mặt trắng
      R(g, x - 9, y - 5, 18, 13, '#f4f1ea'); R(g, x - 9, y - 5, 18, 1, '#ffffff'); R(g, x - 9, y + 8, 18, 3, '#c9c3b8');
      R(g, x - 1, y + 11, 2, 2, '#6d7a86');
    } else if (t.shape === 'sofa') {                                                         // bàn trà gỗ thấp, thảm
      R(g, x - 21, y - 8, 42, 22, '#b8c4cc'); R(g, x - 20, y - 7, 40, 20, '#c9d4da');
      for (let i = x - 18; i < x + 18; i += 6) R(g, i, y - 7, 1, 20, '#bcc8ce');
      R(g, x - 8, y - 3, 16, 9, '#8a5e36'); R(g, x - 8, y - 3, 16, 1, '#a87a4a'); R(g, x - 8, y + 6, 16, 2, '#6d4c35');
      R(g, x + 3, y - 2, 3, 3, '#4f8a45');                                                    // chậu cây nhỏ
    }
  }
  function chair(g, s, t) {
    const x = s.x, y = s.y;
    if (t.shape === 'bar') {                                                                 // ghế đẩu cao tròn
      R(g, x - 3, y - 3, 7, 3, '#3d4650'); R(g, x - 3, y - 3, 7, 1, '#6d7a86'); R(g, x, y, 1, 3, '#3d4650'); R(g, x - 2, y + 3, 5, 1, '#3d4650');
      return;
    }
    if (t.shape === 'sofa') {                                                                // ghế nệm bành
      R(g, x - 5, y - 6, 11, 9, '#3f6a8a'); R(g, x - 4, y - 5, 9, 6, '#5a8aac'); R(g, x - 4, y - 5, 9, 1, '#7fa8c8');
      return;
    }
    if (s.dir === 'left' || s.dir === 'right') {                                             // ghế gỗ hai bên bàn
      R(g, x - 3, y - 4, 7, 6, '#c8a878'); R(g, x - 3, y - 4, 7, 1, '#e0c49a'); R(g, x - 3, y + 2, 1, 2, '#6d5a3a'); R(g, x + 3, y + 2, 1, 2, '#6d5a3a');
      return;
    }
    R(g, x - 3, y - 3, 7, 4, '#5a9ab8'); R(g, x - 3, y - 3, 7, 1, '#7fb8d0'); R(g, x - 3, y + 1, 1, 2, '#3d4650'); R(g, x + 3, y + 1, 1, 2, '#3d4650');
  }
  // Lưng ghế (vẽ sau người): ghế hai bên thì lưng ở phía ngoài, sofa có tay vịn
  function chairBack(g, s, t) {
    if (t.shape === 'bar') return;
    const out = s.dir === 'right' ? -1 : 1;
    if (t.shape === 'sofa') { const bx = out < 0 ? s.x - 7 : s.x + 4; R(g, bx, s.y - 12, 3, 14, '#2f5a78'); R(g, bx, s.y - 12, 3, 1, '#5a8aac'); return; }
    if (s.dir === 'left' || s.dir === 'right') { const bx = out < 0 ? s.x - 5 : s.x + 4; R(g, bx, s.y - 10, 2, 12, '#a8885a'); R(g, bx, s.y - 10, 2, 1, '#e0c49a'); return; }
    if (s.dir === 'up') R(g, s.x - 4, s.y + 1, 9, 2, '#3f7a98');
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

  // ---------- Hình nhỏ món nâng cấp (bảng Nâng cấp) ----------
  function preview(id, lv) {
    const cv = document.createElement('canvas'), w = 48, h = 34;
    cv.width = w; cv.height = h;
    const g = cv.getContext('2d');
    R(g, 0, 0, w, h, '#e4e8ec'); R(g, 0, h - 8, w, 8, '#ccd0d6');
    if (id === 'ban') {
      const type = lv >= 3 ? 'sofa' : lv === 2 ? 'bar' : 'pair';
      const t = { x: 24, y: 16, shape: type, kind: type === 'bar' ? 'cao' : 'doi' };
      const ss = type === 'bar' ? [{ x: 15, y: 30, dir: 'up' }, { x: 33, y: 30, dir: 'up' }] : [{ x: type === 'sofa' ? 7 : 10, y: 19, dir: 'right' }, { x: type === 'sofa' ? 41 : 38, y: 19, dir: 'left' }];
      if (type === 'sofa') table(g, t);
      for (const st of ss) chair(g, st, t);
      if (type !== 'sofa') table(g, t);
      for (const st of ss) chairBack(g, st, t);
    } else if (id === 'may') {
      R(g, 6, 20, 36, 6, '#e4e8ec');
      if (lv) machine(g, 10, 10, lv); else { for (let k = 0; k < 3; k++) { const x = 10 + k * 9; R(g, x, 12, 6, 3, '#9aa3ad'); R(g, x + 1, 15, 4, 4, '#3a2a22'); R(g, x + 2, 19, 2, 2, '#f4f1ea'); } R(g, 34, 10, 9, 10, '#3a3a40'); }
    } else if (id === 'tu') {
      R(g, 10, 3, 28, 28, lv ? '#4d5a68' : '#5d6670'); R(g, 11, 4, 26, 26, lv >= 2 ? '#d6f0f8' : '#bfe0ea');
      for (let r = 0; r < 3; r++) for (let x = 12; x < 35; x += 6) { R(g, x, 6 + r * 8, 5, 4, '#f4f1ea'); R(g, x, 6 + r * 8, 5, 1, ['#e8a05a', '#7fbf6a', '#f2c8d0'][r]); }
      if (lv) R(g, 10, 2, 28, 2, '#7fd0f0');
      if (lv >= 2) R(g, 23, 4, 1, 26, '#8a929c');
    } else if (id === 'bep') {
      if (lv) { R(g, 8, 4, 32, 9, '#b8c0c8'); R(g, 10, 12, 28, 2, '#8a929c'); R(g, 10, 18, 26, 9, '#2b2b33'); R(g, 12, 20, 9, 5, '#4a2a2a'); R(g, 25, 20, 9, 5, '#4a2a2a'); R(g, 14, 21, 5, 2, '#e5534b'); if (lv >= 2) { R(g, 38, 15, 8, 10, '#eef0f2'); R(g, 40, 13, 4, 2, '#3d4650'); } }
      else { R(g, 10, 14, 28, 12, '#f4f1ea'); R(g, 10, 14, 28, 2, '#dfe6ea'); R(g, 14, 18, 8, 5, '#e8a05a'); R(g, 26, 18, 8, 5, '#e8a05a'); }
    } else if (id === 'quay') {
      R(g, 4, 20, 40, 8, '#c8a878'); R(g, 4, 18, 40, 3, '#f4f1ea');
      R(g, 28, 12, 12, 6, '#3a3a40'); R(g, 29, 13, 10, 3, '#7fd0a8');
      if (lv >= 1) { R(g, 20, 13, 5, 5, '#1f2328'); R(g, 21, 14, 3, 1, '#7fb8e0'); }
      if (lv >= 2) { R(g, 4, 2, 22, 11, '#1f2328'); R(g, 5, 3, 20, 9, '#26303a'); g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#ffd166'; g.fillText('SỐ 23', 15, 10); }
    } else if (id === 'hop') {
      const it = { look: 'hop', color: '#e8a05a' };
      R(g, 12, 12, 14, 9, lv ? '#c8a878' : '#f4f1ea'); R(g, 13, 13, 6, 6, '#fbf7ea'); R(g, 20, 13, 5, 6, it.color); R(g, 12, 12, 14, 2, lv ? '#a88a5a' : '#dfe6ea');
      R(g, 31, 8, 6, 13, lv ? '#c8a878' : 'rgba(220,235,245,0.9)'); R(g, 31, 7, 6, 2, '#3a3a40'); R(g, 32, 12, 4, 6, '#c8a07a');
    } else if (id === 'trangtri') {
      R(g, 4, 4, 40, 16, '#eef0f2');
      if (lv >= 2) { R(g, 6, 5, 36, 10, '#a87a4a'); R(g, 9, 7, 30, 6, '#2f4a6a'); R(g, 9, 7, 30, 1, '#f2d36b'); }
      if (lv >= 1) for (const x of [12, 36]) { R(g, x, 0, 1, 4, '#3d4650'); R(g, x - 2, 4, 5, 2, '#f2c84a'); }
      if (lv >= 3) for (let y = 2; y < 26; y += 5) { R(g, 0, y, 4, 4, '#4f8a45'); R(g, 44, y + 2, 4, 4, '#6aa65a'); }
      R(g, 18, 18, 10, 8, '#f4f1ea'); R(g, 16, 12, 14, 7, '#6aa65a'); R(g, 19, 10, 8, 3, '#7fbf6a');
    }
    return cv;
  }

  DTC.CantinArt = { W, H, FLOOR_Y, BOT, DOOR, room, table, chair, chairBack, spot, food, dirty, preview, rect: id => RECT[id] };
})();
