// Hình tầng 2 quán cà phê sách (phòng học nhóm, phòng họp; data/cafe.js lau). js/gfx/cafe-scene.js dùng khi xem tầng 2.
//   room(open, ups)   : canvas tầng 2 vẽ sẵn (tường sau sơn xanh nhạt, lối đi có thảm, ghế chờ, máy nước, bảng đặt phòng, cửa sổ,
//                       giếng cầu thang tường phải, các phòng: vách có cửa, tường trong có bảng trắng / màn hình, sàn, cửa sổ ra hẻm)
//                       open: mã phòng đã mở; phòng chưa mở thì sàn xi măng, đồ phủ bạt, bảng CHƯA MỞ
//                       ups: state.cafe.lau.up { mã phòng: { món: cấp } } (máy lạnh, trình chiếu, màn hình họp, cách âm; data/cafe.js lau.ups)
//   tableDeco(g, r, u): đồ trên bàn theo cấp (đèn bàn, loa mic hội nghị) · live(g, r, u, busy, zz): máy chiếu trần + vệt sáng, gió máy lạnh
//   upPreview(id, lv) : hình nhỏ món nâng cấp phòng cho bảng Nâng cấp
//   seats(r)          : ghế trong phòng r [{ x, y, dir, lane }] · table(r): { x, y, shape } bàn trong phòng
//   meetTable(g, x, y): bàn họp dài 8 người · preview(id): hình nhỏ cho bảng Nâng cấp ('lau' | mã phòng)
// Toạ độ: rộng 304; tường sau y 6–38; lối đi y 38–68; phòng từ roomTop (70) tới sàn 186; dưới là mái hiên tầng trệt.
(function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const TEXT = '"VT323", monospace';
  const W = 304, H = 206, FY = 38, BOT = 186;
  const hash = n => { const x = Math.sin(n * 91.7) * 43758.5453; return x - Math.floor(x); };
  const L = () => DTC.data.cafe.lau;
  const RT = () => L().roomTop;
  const WALL = '#4a3b36', WALL_HI = '#6a5850';

  // ---------- Tường sau, lối đi ----------
  function back(g) {
    R(g, 0, 0, W, 6, '#3a2c28');
    R(g, 4, 6, W - 8, FY - 6, '#d6e0cc'); R(g, 4, 6, W - 8, 2, '#e6eedc');
    for (let x = 10; x < W - 8; x += 16) R(g, x, 9, 1, 19, '#c8d4bc');                    // sơn lăn sọc mờ
    R(g, 4, FY - 8, W - 8, 8, '#7a5a3a'); R(g, 4, FY - 8, W - 8, 1, '#9a7450');            // ốp gỗ chân tường
    for (let x = 6; x < W - 4; x += 6) R(g, x, FY - 7, 1, 7, '#674a30');
    // máy nước nóng lạnh
    R(g, 14, 14, 12, 24, '#e8ecef'); R(g, 14, 14, 12, 1, '#ffffff'); R(g, 15, 9, 10, 6, '#9ad0e8'); R(g, 16, 10, 3, 4, '#c4e6f4');
    R(g, 16, 22, 2, 2, '#3d6fa8'); R(g, 22, 22, 2, 2, '#e5534b'); R(g, 15, 27, 10, 2, '#9aa3ad');
    for (let i = 0; i < 3; i++) R(g, 28, 30 - i * 2, 3, 2, '#f4f1ea');                      // chồng ly giấy
    // ghế chờ dài, gối tựa
    R(g, 40, 30, 44, 6, '#6d4c35'); R(g, 40, 30, 44, 1, '#8a6040'); R(g, 41, 36, 2, 2, '#4a3020'); R(g, 81, 36, 2, 2, '#4a3020');
    R(g, 41, 24, 42, 6, '#3d6f6a'); R(g, 41, 24, 42, 1, '#5a8a84');
    R(g, 44, 26, 8, 4, '#e8c48a'); R(g, 70, 26, 8, 4, '#c8708a');
    // đồng hồ treo
    R(g, 96, 11, 9, 9, '#3a2a22'); R(g, 97, 12, 7, 7, '#f4f1ea'); R(g, 100, 13, 1, 3, '#3a2a22'); R(g, 100, 15, 2, 1, '#c8443a');
    // bảng đặt phòng (bảng gỗ bần, giấy ghim)
    R(g, 112, 9, 46, 19, '#6d4c35'); R(g, 113, 10, 44, 17, '#c89a62');
    for (let i = 0; i < 40; i += 3) R(g, 114 + i, 12 + (i % 7), 1, 1, '#b08452');
    const P = [['#fff4c2', 116], ['#f4f1ea', 128], ['#c4e6f4', 140], ['#f6c9d6', 150]];
    for (const [c, x] of P) { R(g, x, 18, 7, 7, c); R(g, x + 1, 20, 5, 1, '#9aa3ad'); R(g, x + 1, 22, 4, 1, '#9aa3ad'); R(g, x + 3, 18, 1, 1, '#e5534b'); }
    // cửa sổ nhìn ra sau: trời, ngọn cây, mái nhà
    R(g, 172, 9, 64, 20, '#6d4c35'); R(g, 173, 10, 62, 18, '#bfe0ea'); R(g, 173, 22, 62, 6, '#8cc49a');
    for (let x = 175; x < 233; x += 7) R(g, x, 20 - Math.floor(hash(x) * 4), 6, 4 + Math.floor(hash(x) * 4), hash(x * 3) > 0.5 ? '#5f9a4f' : '#7fbf6a');
    R(g, 176, 12, 9, 2, '#ffffff'); R(g, 203, 10, 2, 18, '#6d4c35'); R(g, 173, 18, 62, 1, '#6d4c35');
    R(g, 170, 28, 68, 3, '#8a6a4a');
    // tranh Làng ĐH, kệ cây
    R(g, 246, 11, 16, 12, '#3a2a22'); R(g, 247, 12, 14, 10, '#f2e2c0'); R(g, 247, 18, 14, 4, '#7fb8a0'); R(g, 250, 14, 3, 3, '#f2a04a');
    DTC.PlantArt.draw(g, 'luoiho', 270, 38, 'xam'); DTC.PlantArt.draw(g, 'lato', 287, 38, 'dat');
  }
  function hall(g) {
    const top = FY, bot = RT();
    for (let y = top; y < bot; y += 5) {                                                  // sàn gỗ sáng, ván ngang so le
      R(g, 4, y, W - 8, 5, (y / 5) % 2 ? '#c99a6a' : '#c4946a');
      R(g, 4, y + 4, W - 8, 1, '#a87a4e');
      for (let x = 4 + ((y / 5) % 2) * 23; x < W - 4; x += 46) R(g, x, y, 1, 4, '#a87a4e');
    }
    // thảm lối đi xanh rêu, viền kem, hoa văn
    R(g, 34, 46, 248, 18, '#e8dcc0'); R(g, 36, 48, 244, 14, '#2f5a4a');
    for (let x = 40; x < 278; x += 8) { R(g, x, 54, 3, 2, '#4f7a66'); R(g, x + 4, 51, 1, 1, '#e8dcc0'); R(g, x + 4, 58, 1, 1, '#e8dcc0'); }
  }
  // ---------- Giếng cầu thang (tường phải, x 284–300): bậc đi xuống từ trên (sáng) xuống dưới (tối) ----------
  function stairs(g) {
    const t = RT();
    R(g, 284, t - 2, 16, BOT - t + 2, '#2b2228');
    for (let y = t + 2, i = 0; y < 150; y += 5, i++) {
      const k = Math.min(1, i / 14);
      const c = k < 0.3 ? '#9a6a44' : k < 0.6 ? '#7d5436' : '#5e3e28';
      R(g, 286, y, 13, 4, c); R(g, 286, y, 13, 1, k < 0.5 ? '#c08a5c' : '#8a6040');
    }
    R(g, 286, 150, 13, 36, '#1f181c');                                                      // khuất dưới sàn
    R(g, 283, t - 2, 2, BOT - t + 2, '#6d4426'); R(g, 283, t - 2, 2, 1, '#a8744c');       // lan can gỗ
    for (let y = t + 4; y < BOT - 2; y += 8) R(g, 283, y, 2, 2, '#4a3020');
    R(g, 284, t - 4, 16, 3, '#8a6040');                                                     // mép sàn đầu cầu thang
  }
  // ---------- Phòng ----------
  const FLOOR_C = { nhom: ['#b88a5c', '#a87a4e', '#c89a6a'], hop: ['#5d6b7a', '#52606e', '#6a7888'] };
  // Bàn trong phòng: nhóm bàn dài 6 (như bàn dài dưới quán), họp bàn họp 8
  function table(r) { return { x: r.x + r.w / 2, y: RT() + 64, shape: r.kind === 'hop' ? 'meet' : 'long', room: r.id }; }
  // Ghế: [x, y, hướng, phía] (phía 'U' trên bàn, 'D' dưới bàn: đi vòng hai bên bàn)
  function seats(r) {
    const t = table(r), xs = r.kind === 'hop' ? [-21, -7, 7, 21] : [-14, 0, 14], out = [];
    for (const dx of xs) out.push({ x: t.x + dx, y: t.y - 6, dir: 'down', side: 'U' });
    for (const dx of xs) out.push({ x: t.x + dx, y: t.y + 17, dir: 'up', side: 'D' });
    return out.slice(0, r.seats);
  }
  // Cửa phòng: góc trái vách trên, rộng 12
  const door = r => ({ x: r.x + 4, w: 12, cx: r.x + 10 });
  function meetTable(g, x, y, lux) {
    const C = lux ? ['#6a4430', '#8a5c40', '#4a2e1e', '#7a5038'] : ['#e8e4dc', '#ffffff', '#9aa3ad', '#d4cec4'];   // lux: gỗ óc chó
    R(g, x - 31, y - 5, 62, 13, C[0]); R(g, x - 31, y - 5, 62, 2, C[1]); R(g, x - 31, y + 8, 62, 3, C[2]);
    R(g, x - 29, y - 2, 58, 1, C[3]);
    if (lux) for (let k = -26; k < 28; k += 11) R(g, x + k, y + 3, 7, 1, C[3]);
    R(g, x - 3, y, 6, 3, '#3a3a40'); R(g, x - 2, y + 1, 4, 1, '#7fd0f0');                 // hộp ổ cắm giữa bàn
    R(g, x - 30, y + 11, 2, 2, '#6a7078'); R(g, x + 28, y + 11, 2, 2, '#6a7078');
  }
  function roomArt(g, r, on, u = {}) {
    const t = RT(), x = r.x, w = r.w, d = door(r), F = FLOOR_C[r.kind];
    // sàn
    if (on) {
      for (let y = t; y < BOT; y += 6) {
        R(g, x, y, w, 6, (y / 6) % 2 ? F[0] : F[2]); R(g, x, y + 5, w, 1, F[1]);
        if (r.kind === 'nhom') for (let k = x + ((y / 6) % 2) * 9; k < x + w; k += 18) R(g, k, y, 1, 5, F[1]);
        else for (let k = x + 3 + ((y / 6) % 2) * 3; k < x + w; k += 6) R(g, k, y + 2, 1, 1, F[2]);
      }
    } else {
      R(g, x, t, w, BOT - t, '#a8a298');
      for (let i = 0; i < 40; i++) R(g, x + hash(i + x) * w, t + 12 + hash(i * 7 + x) * (BOT - t - 14), 2, 1, '#958f86');
    }
    // tường trong phía lối đi (nhìn thấy mặt trong): sơn, ốp chân; cửa ở góc trái
    const wallC = r.kind === 'hop' ? ['#c9d2dc', '#dbe2ea', '#8a96a4'] : ['#efe0c2', '#f8eed8', '#a8744c'];
    R(g, x, t - 2, w, 12, on ? wallC[0] : '#c4bcb0'); R(g, x, t - 2, w, 1, on ? wallC[1] : '#d4ccc0');
    R(g, x, t + 8, w, 2, on ? wallC[2] : '#9a948a');
    if (on && u.cach) foam(g, x, t, w);
    R(g, d.x, t - 2, d.w, 12, '#c99a6a'); R(g, d.x, t + 8, d.w, 2, '#a87a4e');           // ô cửa: thấy sàn lối đi
    R(g, d.x - 1, t - 2, 1, 12, WALL); R(g, d.x + d.w, t - 2, 1, 12, WALL);
    R(g, d.x + d.w - 1, t + 10, 2, 12, '#8a5a3a'); R(g, d.x + d.w - 1, t + 10, 2, 1, '#b07a4a');   // cánh cửa mở vào trong
    if (on && u.cach) { R(g, d.x + d.w - 1, t + 13, 2, 6, '#a8d4e4'); R(g, d.x + d.w - 1, t + 13, 1, 6, '#d4eef6'); R(g, d.x - 1, t - 2, d.w + 2, 1, '#2a2a32'); }   // cửa kính kín, ron cao su
    // bảng số phòng cạnh cửa
    R(g, d.x + d.w + 2, t, 7, 6, '#3a2a22'); R(g, d.x + d.w + 3, t + 1, 5, 4, '#fff4d8');
    // vách hai bên
    R(g, x - 2, t - 4, 2, BOT - t + 4, WALL); R(g, x + w, t - 4, 2, BOT - t + 4, WALL);
    R(g, x - 2, t - 4, w + 4, 2, WALL_HI);
    // tường trước (ra hẻm): cửa sổ giữa phòng
    R(g, x - 2, BOT, w + 4, 6, WALL);
    const ww = Math.round(w * 0.55), wx = x + Math.round((w - ww) / 2);
    R(g, wx, BOT + 1, ww, 4, '#9ad0e0'); R(g, wx, BOT + 1, ww, 1, '#c4e6f4'); R(g, wx + Math.floor(ww / 2), BOT + 1, 1, 4, '#6d4c35');
    if (!on) {                                                                               // chưa mở: đồ phủ bạt, thùng, bảng CHƯA MỞ
      R(g, x + 10, t + 40, 30, 16, '#d8d4cc'); R(g, x + 10, t + 40, 30, 2, '#ece8e0'); R(g, x + 12, t + 56, 26, 2, '#b4b0a8');
      R(g, x + w - 20, t + 70, 12, 10, '#c8a070'); R(g, x + w - 20, t + 70, 12, 1, '#e0bc8a'); R(g, x + w - 15, t + 70, 2, 10, '#a88050');
      R(g, x + w - 26, t + 82, 10, 8, '#c8a070'); R(g, x + w - 22, t + 82, 2, 8, '#a88050');
      const sx = x + w / 2;
      R(g, sx - 15, t + 18, 30, 9, '#3a2a22'); R(g, sx - 14, t + 19, 28, 7, '#fff4c2');
      return;
    }
    const tb = table(r);
    if (r.kind === 'hop') {
      hopScreen(g, x + Math.round(w / 2) + 7, t, u.manHop || 0);
      // chậu cây cao hai góc dưới
      DTC.PlantArt.draw(g, 'luoiho', x + 9, BOT - 2, 'trang'); DTC.PlantArt.draw(g, 'luoiho', x + w - 9, BOT - 2, 'trang', true);
      // tủ nước nhỏ
      R(g, x + w - 14, t + 14, 10, 12, '#e8e4dc'); R(g, x + w - 14, t + 14, 10, 1, '#ffffff'); R(g, x + w - 12, t + 17, 6, 1, '#9aa3ad');
      for (let i = 0; i < 3; i++) R(g, x + w - 13 + i * 3, t + 11, 2, 3, ['#7fd0f0', '#f2d36b', '#e5534b'][i]);
    } else {
      const m = u.man || 0;
      if (m === 0) {
        // bảng trắng trên tường, bút lông, nét vẽ sơ đồ
        R(g, x + w - 34, t - 1, 28, 9, '#9aa3ad'); R(g, x + w - 33, t, 26, 7, '#f8f8f4');
        R(g, x + w - 31, t + 2, 8, 1, '#3d6fa8'); R(g, x + w - 31, t + 4, 5, 1, '#3d6fa8'); R(g, x + w - 21, t + 2, 1, 4, '#e5534b'); R(g, x + w - 20, t + 3, 6, 1, '#e5534b');
        R(g, x + w - 13, t + 5, 4, 1, '#4fae6f');
        R(g, x + w - 31, t + 8, 3, 1, '#3d6fa8'); R(g, x + w - 26, t + 8, 3, 1, '#e5534b');   // khay bút
      } else {
        if (m === 1) tv(g, x + w - 33, t - 1);
        else projScreen(g, x + 27, t - 2, w - 31);
        rollBoard(g, x + 19, t + 13);
      }
      // kệ nhỏ góc dưới phải: sách, cây
      R(g, x + w - 12, BOT - 18, 9, 16, '#6d4c35'); R(g, x + w - 11, BOT - 17, 7, 6, '#4a3020');
      for (let i = 0; i < 3; i++) R(g, x + w - 10 + i * 2, BOT - 16, 1, 4, ['#c8443a', '#3d6fa8', '#e8c48a'][i]);
      R(g, x + w - 11, BOT - 10, 7, 1, '#8a6040'); R(g, x + w - 10, BOT - 14 + 6, 5, 1, '#5f9a4f');
      DTC.PlantArt.draw(g, 'bui', x + 8, BOT - 2, ['dat', 'may', 'trang'][(r.x >> 3) % 3]);
      // thảm dưới bàn
      R(g, tb.x - 28, tb.y - 14, 56, 40, '#8a6a9a'); R(g, tb.x - 26, tb.y - 12, 52, 36, '#a888b8');
      for (let k = tb.x - 22; k < tb.x + 24; k += 6) R(g, k, tb.y + 23, 3, 1, '#c8b0d4');
    }
    if (u.lanh) aircon(g, x + w, acY(r), u.lanh);
  }

  // ---------- Đồ nâng cấp phòng ----------
  const acY = r => RT() + (r.kind === 'hop' ? 30 : 13);   // máy lạnh vách phải (phòng họp chừa tủ nước góc trên)
  // Mút cách âm kim tự tháp phủ tường trong (chừa ô cửa), ốp chân sẫm
  function foam(g, x, t, w) {
    R(g, x, t - 2, w, 10, '#46424e');
    for (let yy = t - 2; yy < t + 8; yy += 3) for (let xx = x + ((yy - t) % 6 ? 1 : 0); xx < x + w - 1; xx += 3) {
      R(g, xx, yy, 2, 2, '#5c5866'); R(g, xx, yy, 1, 1, '#726e7c');
    }
    R(g, x, t + 8, w, 2, '#2e2b34');
  }
  // TV 43 inch treo tường: viền đen, slide thuyết trình (tiêu đề, biểu đồ cột)
  function tv(g, x, y) {
    R(g, x, y, 26, 10, '#1a1d22'); R(g, x + 1, y + 1, 24, 8, '#24364c');
    R(g, x + 2, y + 2, 14, 1, '#e8eef4');
    const H = [3, 5, 2, 4]; H.forEach((h, i) => R(g, x + 3 + i * 4, y + 8 - h, 3, h, ['#7fd0f0', '#f2a04a', '#7fd08f', '#e5734b'][i]));
    R(g, x + 19, y + 3, 4, 4, '#f2d36b'); R(g, x + 21, y + 3, 2, 2, '#e5734b');                  // biểu đồ tròn
    R(g, x + 24, y + 8, 1, 1, '#4fe07a');                                                       // đèn nguồn
    R(g, x + 12, y + 10, 2, 1, '#3a3a40');
  }
  // Màn chiếu kéo trên tường: ống cuộn sẫm, vải trắng, viền đen, quả nắm kéo
  function projScreen(g, x, y, w) {
    R(g, x - 1, y, w + 2, 2, '#3a3a40'); R(g, x - 1, y, w + 2, 1, '#5a5a62');
    R(g, x, y + 2, w, 8, '#f4f4f0'); R(g, x, y + 2, 1, 8, '#1f1f24'); R(g, x + w - 1, y + 2, 1, 8, '#1f1f24');
    R(g, x, y + 9, w, 1, '#d4d4cc'); R(g, x + Math.floor(w / 2) - 1, y + 10, 2, 1, '#3a3a40');
  }
  // Bảng trắng chân có bánh xe (đứng trên sàn góc trên): mặt bảng, chân chữ A, bánh
  function rollBoard(g, x, y) {
    R(g, x, y, 15, 9, '#9aa3ad'); R(g, x + 1, y + 1, 13, 7, '#f8f8f4');
    R(g, x + 2, y + 2, 6, 1, '#3d6fa8'); R(g, x + 2, y + 4, 4, 1, '#3d6fa8'); R(g, x + 9, y + 2, 1, 3, '#e5534b'); R(g, x + 9, y + 4, 4, 1, '#e5534b');
    R(g, x + 2, y + 9, 1, 4, '#6a7078'); R(g, x + 12, y + 9, 1, 4, '#6a7078'); R(g, x + 2, y + 12, 11, 1, '#6a7078');
    R(g, x + 1, y + 13, 2, 1, '#1f1f24'); R(g, x + 12, y + 13, 2, 1, '#1f1f24');
    R(g, x + 3, y + 8, 3, 1, '#e5534b'); R(g, x + 7, y + 8, 3, 1, '#3d6fa8');                   // khay bút
  }
  // Màn hình phòng họp theo cấp (cx giữa): 0 TV 55 · 1 màn 75 + camera, loa thanh · 2 màn tương tác (ghi chú màu), camera
  function hopScreen(g, cx, y, lv) {
    if (lv === 0) {
      R(g, cx - 15, y - 1, 30, 9, '#1f2328'); R(g, cx - 14, y, 28, 7, '#2f4a6a');
      R(g, cx - 12, y + 2, 10, 1, '#7fd0f0'); R(g, cx - 12, y + 4, 16, 1, '#4f7a9a'); R(g, cx + 6, y + 2, 5, 3, '#f2a04a');
      R(g, cx - 1, y + 8, 2, 1, '#3a3a40');
      return;
    }
    const hw = lv === 1 ? 19 : 20;
    R(g, cx - hw, y - 2, hw * 2, 11, '#16181c');
    if (lv === 1) {                                                                              // cuộc họp online: 4 ô người
      R(g, cx - hw + 1, y - 1, hw * 2 - 2, 9, '#1e3046');
      const C = ['#f2c8a0', '#c89070', '#e8b890', '#a87858'];
      for (let i = 0; i < 4; i++) { const bx = cx - 18 + i * 9; R(g, bx, y, 8, 6, '#2f4a6a'); R(g, bx + 3, y + 1, 2, 2, C[i]); R(g, bx + 2, y + 3, 4, 3, ['#3d6fa8', '#c8443a', '#4f8a45', '#8a6fc0'][i]); }
      R(g, cx - 18, y + 7, 8, 1, '#7fd0f0');
    } else {                                                                                     // màn tương tác: bảng ghi chú màu, nét vẽ tay
      R(g, cx - hw + 1, y - 1, hw * 2 - 2, 9, '#f6f6f2');
      const N = [['#f2d36b', -19, 0], ['#f6a8c0', -13, 3], ['#9ad8f0', -7, 0], ['#a8e0a0', 9, 1], ['#f2d36b', 15, 4]];
      for (const [c, dx, dy] of N) { R(g, cx + dx, y + dy, 4, 3, c); }
      R(g, cx - 1, y + 1, 8, 1, '#3d6fa8'); R(g, cx + 6, y + 2, 1, 3, '#3d6fa8'); R(g, cx - 1, y + 5, 6, 1, '#e5534b');
      R(g, cx + hw - 3, y + 6, 1, 1, '#4fe07a');
    }
    R(g, cx - 2, y - 4, 4, 2, '#2a2a30'); R(g, cx - 1, y - 3, 1, 1, '#7fd0f0');                  // camera trên đỉnh màn
    R(g, cx - 12, y + 9, 24, 1, '#2a2a30');                                                      // loa thanh
  }
  // Máy lạnh trên vách phải (xR mép vách), cấp 2 thêm sọc bạc và máy lọc không khí đứng dưới
  function aircon(g, xR, y, lv) {
    R(g, xR - 5, y, 5, 14, '#e8ecef'); R(g, xR - 5, y, 1, 14, '#c4ccd4'); R(g, xR - 4, y, 4, 1, '#ffffff');
    for (let k = 2; k < 13; k += 2) R(g, xR - 5, y + k, 1, 1, '#9aa3ad');                         // khe gió
    R(g, xR - 3, y + 11, 1, 1, '#4fe07a');
    if (lv >= 2) {
      R(g, xR - 4, y + 3, 1, 8, '#b8c4d0');
      const px = xR - 11, py = y + 20;                                                           // máy lọc không khí: thân trụ trắng, nắp lưới, vòng đèn xanh
      R(g, px, py, 6, 9, '#f0f2f4'); R(g, px, py, 6, 2, '#d4dae0'); R(g, px + 1, py, 4, 1, '#ffffff');
      R(g, px + 1, py + 1, 4, 1, '#9aa3ad'); R(g, px + 1, py + 3, 4, 1, '#7fd0f0'); R(g, px, py + 9, 6, 1, '#9aa3ad');
    }
  }
  // Đồ trên bàn theo cấp: nhóm ghế ≥ 1 đèn bàn hai đầu · họp: loa mic hội nghị (màn hình cấp 2)
  function tableDeco(g, r, u) {
    const t = table(r);
    if (r.kind === 'nhom' && (u.ghe || 0) >= 1) for (const dx of [-21, 19]) {
      R(g, t.x + dx, t.y - 1, 3, 2, '#3a3a40'); R(g, t.x + dx + 1, t.y - 6, 1, 5, '#5a5a62'); R(g, t.x + dx - 1, t.y - 8, 5, 3, '#f2d36b'); R(g, t.x + dx - 1, t.y - 8, 5, 1, '#fff0a8');
    }
    if (r.kind === 'hop' && (u.manHop || 0) >= 2) { R(g, t.x - 3, t.y - 4, 7, 3, '#2a2a30'); R(g, t.x - 2, t.y - 4, 5, 1, '#4a4a52'); R(g, t.x - 1, t.y - 2, 3, 1, '#7fd0f0'); }
  }
  // Vẽ từng khung (trên người): máy chiếu treo trần (phòng nhóm cấp 2) chiếu lên màn khi có nhóm · gió máy lạnh khi có nhóm
  function live(g, r, u, busy, zz) {
    const t = RT(), x = r.x, w = r.w;
    if (r.kind === 'nhom' && (u.man || 0) >= 2) {
      const px = x + Math.round(w / 2) + 4, py = t + 24, sx = x + 27, sw = w - 31;
      if (busy) {
        g.globalCompositeOperation = 'lighter';
        g.fillStyle = 'rgba(255, 250, 220, 0.10)';
        g.beginPath(); g.moveTo(px - 1, py); g.lineTo(px + 2, py); g.lineTo(sx + sw, t + 8); g.lineTo(sx, t + 8); g.closePath(); g.fill();
        g.globalCompositeOperation = 'source-over';
        R(g, sx + 1, t, sw - 2, 7, '#fff8e0');                                                    // slide đang chiếu
        R(g, sx + 3, t + 1, Math.round(sw * 0.45), 1, '#3d6fa8');
        const ph = Math.floor(zz * 0.5) % 3;
        for (let i = 0; i < 4; i++) R(g, sx + 4 + i * 5, t + 6 - (2 + ((i + ph) % 3)), 3, 2 + ((i + ph) % 3), ['#7fd0f0', '#f2a04a', '#7fd08f', '#e5734b'][i]);
      }
      R(g, px - 1, py - 6, 1, 4, '#5a5a62');                                                      // cần treo
      R(g, px - 4, py - 2, 8, 5, '#e8ecef'); R(g, px - 4, py - 2, 8, 1, '#ffffff'); R(g, px - 4, py + 2, 8, 1, '#9aa3ad');
      R(g, px - 1, py - 3, 3, 2, '#2a2a30'); R(g, px, py - 3, 1, 1, busy ? '#fff4c0' : '#5a6a7a');   // ống kính nhìn lên tường
    }
    if (busy && u.lanh) {
      g.fillStyle = 'rgba(200, 236, 255, 0.55)';
      for (let i = 0; i < 4; i++) {
        const k = (zz * 0.6 + i / 4) % 1;
        g.fillRect(Math.round(x + w - 7 - k * 18), Math.round(acY(r) + 2 + i * 3 + Math.sin(k * 6 + i) * 1.5), 2, 1);
      }
    }
  }
  // Ghế phòng theo cấp Bàn ghế (cấp ghế vẽ của cafe-art chair)
  function chairLv(r, u) {
    const it = DTC.data.cafe.lau.ups.find(o => o.id === (r.kind === 'hop' ? 'gheHop' : 'ghe'));
    return it.levels[u[it.id] || 0].chair || 0;
  }
  // Chữ (vẽ thẳng lên cảnh mỗi khung cho sắc nét, không vẽ sẵn): bảng ĐẶT PHÒNG, số phòng, CHƯA MỞ
  function labels(g, open) {
    const t = RT();
    g.textAlign = 'center'; g.font = '7px ' + TEXT; g.fillStyle = '#3a2a22'; g.fillText('ĐẶT PHÒNG', 135, 17);
    g.font = '6px ' + TEXT;
    for (const r of L().rooms) {
      const d = door(r);
      g.fillStyle = '#3a2a22'; g.fillText(r.kind === 'hop' ? 'H' : r.id.slice(1), d.x + d.w + 5.5, t + 5);
      if (!open.includes(r.id)) { g.font = '7px ' + TEXT; g.fillStyle = '#b0444f'; g.fillText('CHƯA MỞ', r.x + r.w / 2, t + 25); g.font = '6px ' + TEXT; }
    }
  }
  // Mái hiên tầng trệt nhìn từ trên (dưới tường trước)
  function eave(g) {
    R(g, 0, BOT + 6, W, H - BOT - 6, '#2f5a4a');
    for (let x = 0; x < W; x += 12) R(g, x, BOT + 6, 6, H - BOT - 6, '#e8dcc0');
    R(g, 0, BOT + 6, W, 1, '#1f3a30');
    for (let x = 0; x < W; x += 6) R(g, x, H - 2, 3, 2, '#1f3a30');
  }
  function room(open, ups = {}) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    R(g, 0, 0, W, H, '#2b2228');
    back(g); hall(g);
    for (const r of L().rooms) roomArt(g, r, open.includes(r.id), ups[r.id] || {});
    R(g, 4, RT() - 4, 2, BOT - RT() + 4, WALL);                                              // vách trái ngoài cùng
    stairs(g);
    R(g, 0, 6, 4, BOT + 6, '#3a2c28'); R(g, W - 4, 6, 4, BOT + 6, '#3a2c28');
    eave(g);
    return cv;
  }

  // ---------- Hình nhỏ bảng Nâng cấp (34×24) ----------
  const prevCache = {};
  function preview(id) {
    if (prevCache[id]) return prevCache[id];
    const cv = document.createElement('canvas'); cv.width = 34; cv.height = 24;
    const g = cv.getContext('2d');
    R(g, 0, 0, 34, 24, '#efe0c2');
    if (id === 'lau') {                                                                      // nhà hai tầng: lầu có hai ô cửa sáng, cầu thang
      R(g, 4, 3, 26, 20, '#a5c4b0'); R(g, 4, 3, 26, 1, '#c4dccc'); R(g, 3, 2, 28, 2, '#6a5850');
      for (const x of [7, 19]) { R(g, x, 6, 8, 6, '#6d4c35'); R(g, x + 1, 7, 6, 4, '#ffe6a0'); }
      R(g, 4, 13, 26, 2, '#2f5a4a'); for (let x = 4; x < 30; x += 4) R(g, x, 13, 2, 2, '#e8dcc0');
      R(g, 7, 16, 20, 7, '#e8c98a'); R(g, 14, 17, 6, 6, '#6d4c35');
    } else {
      const r = L().rooms.find(x => x.id === id), hop = r && r.kind === 'hop';
      R(g, 0, 18, 34, 6, hop ? '#5d6b7a' : '#b88a5c');
      R(g, 0, 0, 34, 7, hop ? '#c9d2dc' : '#efe0c2'); R(g, 0, 7, 34, 1, hop ? '#8a96a4' : '#a8744c');
      if (hop) { R(g, 9, 1, 16, 5, '#1f2328'); R(g, 10, 2, 14, 3, '#2f4a6a'); R(g, 11, 3, 6, 1, '#7fd0f0'); }
      else { R(g, 18, 1, 13, 5, '#f8f8f4'); R(g, 19, 2, 5, 1, '#3d6fa8'); R(g, 25, 3, 4, 1, '#e5534b'); }
      R(g, 4, 11, 26, 6, hop ? '#e8e4dc' : '#9a6a44'); R(g, 4, 11, 26, 1, hop ? '#ffffff' : '#c08a5c');
      for (let i = 0; i < (hop ? 4 : 3); i++) { const cx = 7 + i * (hop ? 6 : 9); R(g, cx, 8, 4, 3, hop ? '#3a3a40' : '#5a3c28'); R(g, cx, 18, 4, 3, hop ? '#3a3a40' : '#5a3c28'); }
    }
    prevCache[id] = cv;
    return cv;
  }

  // Hình nhỏ món nâng cấp phòng (34×24): đặt món lên một góc tường phòng
  function upPreview(id, lv) {
    const key = id + lv;
    if (prevCache[key]) return prevCache[key];
    const cv = document.createElement('canvas'); cv.width = 34; cv.height = 24;
    const g = cv.getContext('2d'), hop = id === 'manHop' || id === 'gheHop';
    R(g, 0, 0, 34, 24, hop ? '#c9d2dc' : '#efe0c2'); R(g, 0, 11, 34, 1, hop ? '#8a96a4' : '#a8744c');
    R(g, 0, 12, 34, 12, hop ? '#5d6b7a' : '#b88a5c'); for (let y = 12; y < 24; y += 4) R(g, 0, y + 3, 34, 1, hop ? '#52606e' : '#a87a4e');
    if (id === 'lanh') {
      if (lv === 0) { R(g, 16, 0, 2, 4, '#5a5a62'); R(g, 7, 4, 20, 2, '#8a6040'); R(g, 15, 3, 4, 4, '#3a3a40'); }   // quạt trần nhìn từ dưới
      else {
        R(g, 6, 2, 22, 8, '#e8ecef'); R(g, 6, 2, 22, 1, '#ffffff'); R(g, 7, 8, 20, 1, '#9aa3ad'); R(g, 24, 4, 2, 1, '#4fe07a');
        if (lv >= 2) { R(g, 7, 5, 14, 1, '#b8c4d0'); R(g, 25, 13, 6, 9, '#f0f2f4'); R(g, 25, 13, 6, 2, '#d4dae0'); R(g, 26, 16, 4, 1, '#7fd0f0'); }
        for (let i = 0; i < 3; i++) R(g, 10 + i * 5, 12 + i, 3, 1, '#c8ecff');
      }
    } else if (id === 'man') {
      if (lv === 0) { R(g, 5, 1, 24, 9, '#9aa3ad'); R(g, 6, 2, 22, 7, '#f8f8f4'); R(g, 8, 4, 8, 1, '#3d6fa8'); R(g, 18, 3, 1, 4, '#e5534b'); }
      else if (lv === 1) { tv(g, 4, 1); rollBoard(g, 1, 11); }
      else { projScreen(g, 3, 0, 28); R(g, 4, 3, 26, 6, '#fff8e0'); R(g, 6, 3, 10, 1, '#3d6fa8'); R(g, 14, 16, 8, 5, '#e8ecef'); R(g, 14, 16, 8, 1, '#ffffff'); R(g, 17, 15, 3, 2, '#2a2a30'); }
    } else if (id === 'manHop') hopScreen(g, 17, 3, lv);
    else if (id === 'ghe' || id === 'gheHop') {
      const it = DTC.data.cafe.lau.ups.find(o => o.id === id), c = it.levels[lv].chair || 0;
      if (id === 'gheHop') meetTable(g, 17, 9, lv >= 2);
      else { R(g, 3, 6, 28, 8, '#b8875a'); R(g, 3, 6, 28, 1, '#d8a878'); R(g, 3, 14, 28, 2, '#7a5238'); if (lv >= 1) { R(g, 6, 2, 1, 4, '#5a5a62'); R(g, 4, 1, 5, 2, '#f2d36b'); } }
      for (const dx of [-8, 8]) { const s = { x: 17 + dx, y: 21, dir: 'up' }, tt = { shape: 'long' }; DTC.CafeArt.chair(g, s, tt, c); DTC.CafeArt.chairBack(g, s, tt, c); }
    } else if (id === 'cach') {
      if (lv) { foam(g, 0, 2, 34); R(g, 0, 11, 34, 1, '#2e2b34'); R(g, 13, 13, 8, 10, '#a8d4e4'); R(g, 13, 13, 8, 1, '#d4eef6'); R(g, 12, 13, 1, 10, '#2a2a32'); R(g, 21, 13, 1, 10, '#2a2a32'); }
      else { for (let i = 0; i < 3; i++) R(g, 8 + i * 7, 3 + (i % 2) * 2, 4, 1, '#c8b89a'); }
    }
    prevCache[key] = cv;
    return cv;
  }

  DTC.CafeLauArt = { W, H, BOT, room, labels, seats, table, door, meetTable, preview, upPreview, tableDeco, live, chairLv };
})();
