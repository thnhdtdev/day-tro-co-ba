// Cảnh khu phố hẻm 47 (V2 Bước 5): chỉ để nhìn, KHÔNG lưu, dùng Math.random.
//   - Mặt tiền: quán cà phê anh Sơn (tầng trệt nhà cô Tư), tiệm tạp hoá của chủ trọ (nhà sát cổng, house.shopLot),
//     nhà chú Bảy (scene.js gọi front() khi vẽ nhà phố hai bên hẻm). Nhà cuối hẻm còn đóng cửa, dán giấy cho thuê (Bước 6: Trọ Xanh).
//   - Hàng xóm đứng trước nhà lúc mở cửa (cô Tư nghỉ bán: ngồi ghế đẩu trước nhà), thỉnh thoảng nói;
//     có việc nhờ thì "!" vàng trên đầu (bấm nhà để ghé: hood.js tap).
//   - Người ngoài hẻm: bà bán xôi buổi sáng, xe rác buổi tối, con nít đá banh ban ngày, người đi ngang.
// Lớp vẽ: 11 mặt nước ngập · 19 hàng xóm · 21 người ngoài hẻm · 35 nước ngập tới gối từng người · 45 đèn tiệm ban đêm · 50 bong bóng, dấu "!"
(function () {
  const D = DTC.data.house;
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const rnd = Math.random;
  const rr = (a, b) => a + rnd() * (b - a);
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const TEXT = '"VT323", monospace';
  const HD = () => DTC.data.hood;
  const hour = () => DTC.Clock.hour;
  const KEEP_Y = 166;                      // hàng xóm đứng sát cửa (người trong dãy đi ở 170, vẽ đè lên trước)
  const LANES = [181, 185, 189];           // các làn đi ngoài hẻm (cao hơn đáy cho khỏi bị thanh dưới che)

  const isOpen = p => hour() >= p.open[0] && hour() < p.open[1];
  const placeAt = k => HD().places.find(p => p.lot === k && p.front);   // người có mặt tiền ở nhà thứ k

  // ---------- Bảng hiệu: nền, viền, chữ nhỏ ----------
  function sign(g, x, y, w, h, bg, line, ink, text) {
    R(g, x, y, w, h, line); R(g, x + 1, y + 1, w - 2, h - 2, bg);
    g.font = '5px ' + TEXT; g.textAlign = 'center'; g.fillStyle = ink;
    g.fillText(text, x + w / 2, y + h - 2);
  }
  function awning(g, x, y, w, a, b) {
    for (let i = 0; i * 4 < w; i++) R(g, x + i * 4, y, Math.min(4, w - i * 4), 4, i % 2 ? b : a);
    for (let i = 0; i * 4 < w; i++) R(g, x + i * 4 + 1, y + 4, 2, 1, i % 2 ? b : a);   // mép rèm lượn
    R(g, x, y - 1, w, 1, '#3a2a22');
  }
  function shutter(g, x, y, w, h) {
    R(g, x, y, w, h, '#9aa3ad');
    for (let yy = y + 1; yy < y + h; yy += 2) R(g, x, yy, w, 1, '#7f8894');
    R(g, x + (w >> 1) - 3, y + h - 3, 6, 1, '#4b4f5a');
  }

  // ---------- Quán cà phê anh Sơn ----------
  function caPhe(g, L, gy, open) {
    const x0 = L.x + 4, w = L.w - 10, iy = gy + 9;
    sign(g, x0, gy - 3, w, 7, '#5b3b2c', '#3a2a22', '#f3e2c0', 'CÀ PHÊ SƠN');
    awning(g, x0 - 1, gy + 4, w + 2, '#3f9b5f', '#f4f1ea');
    if (!open) { shutter(g, x0, iy, w, D.floorY - iy); return; }
    R(g, x0, iy, w, D.floorY - iy, '#6d4c35');
    // Quầy + máy pha cà phê
    R(g, x0 + 2, D.floorY - 8, 26, 8, '#8b5a3c'); R(g, x0 + 2, D.floorY - 8, 26, 1, '#b07a45');
    R(g, x0 + 5, D.floorY - 14, 8, 6, '#9aa3ad'); R(g, x0 + 6, D.floorY - 13, 6, 2, '#d7dde3'); R(g, x0 + 8, D.floorY - 10, 1, 2, '#3a2a22');
    for (let i = 0; i < 3; i++) R(g, x0 + 16 + i * 4, D.floorY - 10, 3, 2, '#f4f1ea');
    // Bảng menu phấn
    R(g, x0 + w - 22, iy + 2, 18, 10, '#5b3b2c'); R(g, x0 + w - 21, iy + 3, 16, 8, '#2f3a35');
    for (let i = 0; i < 3; i++) R(g, x0 + w - 19, iy + 5 + i * 2, 8 + (i % 2) * 3, 1, '#e8e4d8');
    // Dây đèn dưới rèm
    const lit = hour() >= 17.5;
    for (let x = x0 + 2; x < x0 + w - 1; x += 5) R(g, x, iy + 1, 1, 1, lit ? '#ffe27a' : '#c9c2b0');
    // Bàn thấp, ghế nhựa trên vỉa hè
    for (const tx of [x0 + 34, x0 + 54]) {
      const y = D.floorY + 6;
      R(g, tx, y - 3, 9, 1, '#c79a5b'); R(g, tx + 1, y - 2, 1, 3, '#8b5a3c'); R(g, tx + 7, y - 2, 1, 3, '#8b5a3c');
      R(g, tx + 3, y - 5, 2, 2, '#f4f1ea');                               // ly cà phê
      R(g, tx - 4, y - 2, 3, 3, '#e5534b'); R(g, tx + 10, y - 2, 3, 3, '#3d6fa8');   // ghế nhựa
    }
  }

  // ---------- Nhà chú Bảy tổ trưởng ----------
  function nhaBay(g, L, gy, open) {
    const x0 = L.x + 4, w = L.w - 10, iy = gy + 3;
    const pr = DTC.Palette.ramp(L.color);
    R(g, x0, iy, w, D.floorY - iy, pr[1]);
    // Bảng tổ dân phố
    sign(g, x0 + w - 40, gy - 3, 38, 7, '#3d6fa8', '#23507a', '#f4f1ea', 'TỔ DÂN PHỐ 5');
    // Cổng sắt xếp: mở thì kéo gọn, thấy trong nhà
    const gx = x0 + 6, gw = 30, top = iy + 2;
    R(g, gx, top, gw, D.floorY - top, open ? '#3a3038' : '#4b4f5a');
    if (open) { R(g, gx + 2, D.floorY - 9, 10, 5, '#8b5a3c'); R(g, gx + 2, D.floorY - 10, 10, 1, '#b07a45'); R(g, gx + 18, top + 4, 8, 6, '#c8443a'); R(g, gx + 19, top + 5, 6, 4, '#f2b705'); }   // bàn, bàn thờ
    const bars = open ? [gx + gw - 6, gx + gw - 4, gx + gw - 2] : Array.from({ length: 10 }, (_, i) => gx + 1 + i * 3);
    for (const bx of bars) R(g, bx, top, 1, D.floorY - top, '#2b2b33');
    R(g, gx, top, gw, 1, '#2b2b33');
    // Cửa sổ song sắt
    const wx = x0 + 44;
    R(g, wx, iy + 4, 22, 11, '#6d4c35'); R(g, wx + 1, iy + 5, 20, 9, DTC.Clock.night > 0.5 && open ? '#ffd98a' : '#a9c9d6');
    for (let i = 1; i < 6; i++) R(g, wx + i * 4, iy + 5, 1, 9, '#4b4f5a');
    // Lồng chim treo, chậu kiểng
    R(g, x0 + 39, iy - 1, 1, 3, '#3a2a22'); R(g, x0 + 36, iy + 2, 7, 1, '#8b5a3c'); for (let i = 0; i < 4; i++) R(g, x0 + 36 + i * 2, iy + 3, 1, 5, '#b07a45');
    R(g, x0 + 36, iy + 8, 7, 1, '#8b5a3c'); R(g, x0 + 38, iy + 5, 2, 2, '#f2b705');
    R(g, x0 + w - 12, D.floorY - 6, 8, 6, '#b0563c'); R(g, x0 + w - 14, D.floorY - 13, 12, 7, '#4f9e6a'); R(g, x0 + w - 11, D.floorY - 16, 6, 3, '#6cc08b');
    // Ghế đẩu + bàn trà trên vỉa hè
    const y = D.floorY + 6;
    R(g, x0 + 50, y - 3, 8, 1, '#8b5a3c'); R(g, x0 + 51, y - 2, 1, 3, '#6d4c35'); R(g, x0 + 56, y - 2, 1, 3, '#6d4c35');
    R(g, x0 + 52, y - 6, 4, 3, '#f4f1ea'); R(g, x0 + 56, y - 5, 1, 1, '#f4f1ea');                 // ấm trà
    R(g, x0 + 61, y - 2, 4, 3, '#3d6fa8');
  }

  // ---------- Nhà cuối hẻm: đóng cửa, dán giấy cho thuê (Bước 6: Trọ Xanh) ----------
  function choThue(g, L, gy) {
    const pr = DTC.Palette.ramp(L.color);
    R(g, L.x + 4, gy - 2, L.w - 10, 6, pr[4]); R(g, L.x + 5, gy - 1, L.w - 12, 4, '#f4f1ea');
    for (let x = L.x + 9; x < L.x + L.w - 10; x += 6) R(g, x, gy, 3, 2, '#c9c2b0');
    shutter(g, L.x + 5, gy + 5, L.w - 12, D.floorY - gy - 5);
    const px = L.x + (L.w >> 1) - 13, py = gy + 8;
    R(g, px, py, 26, 9, '#f4f1ea'); R(g, px, py, 26, 1, '#d9d3c4');
    g.font = '5px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#c8443a';
    g.fillText('CHO THUÊ', px + 13, py + 7);
  }

  // Tiệm chú Hai dưới Trọ Xanh (Chương 3 Bước 7): bảng tên theo loại tiệm (data/kiosk.js shops), mái hiên sọc, quầy; ngoài giờ thì kéo cửa cuốn
  function kiotFront(g, x, gy, d) {
    const W = 30, top = gy + 6, h = DTC.Clock.hour, open = h >= d.open[0] && h < d.open[1];
    R(g, x, top, W, 6, d.color); R(g, x, top, W, 1, '#ffffff');
    g.font = '5px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#ffffff';
    g.fillText(d.sign, x + W / 2, top + 5);
    for (let i = 0; i < W; i += 4) { R(g, x + i, top + 6, 2, 3, d.color); R(g, x + i + 2, top + 6, 2, 3, '#f4f1ea'); }   // mái hiên sọc
    const iy = top + 9, ih = D.floorY - iy;
    if (!open) { shutter(g, x + 1, iy, W - 2, ih); return; }
    R(g, x + 1, iy, W - 2, ih, '#3a2f28');
    R(g, x + 3, iy + 2, W - 6, 1, '#6b5444');                                             // kệ trong tiệm
    for (let i = 0; i < 6; i++) R(g, x + 4 + i * 4, iy, 2, 2, ['#e5534b', '#ffd166', '#6cc08b', '#7fc8f8', '#f28bc0', '#f4f1ea'][i]);
    R(g, x + 2, D.floorY - 7, W - 4, 7, '#c9a47e'); R(g, x + 2, D.floorY - 7, W - 4, 1, '#e0c09a');   // quầy
    R(g, x + 6, D.floorY - 10, 4, 3, d.color); R(g, x + 18, D.floorY - 9, 5, 2, '#f4f1ea');
    if (DTC.Clock.night > 0.5) R(g, x + 12, iy + 1, 6, 1, '#ffe9a0');                    // đèn tiệm
  }

  // ---------- Trọ Xanh (V2 Bước 6, js/systems/rival.js): cổng sắt, bảng hiệu xanh, băng rôn khai trương ----------
  function troXanh(g, L, gy) {
    const RD = DTC.data.rival, r = DTC.state.rival, x0 = L.x + 4, w = L.w - 10, pr = DTC.Palette.ramp(RD.color);
    sign(g, x0 + 10, gy - 3, w - 20, 7, '#2f7a4c', '#1f4f40', '#ffd166', 'TRỌ XANH · PHÒNG MỚI');
    R(g, x0, gy + 5, w, D.floorY - gy - 5, pr[1]);
    // Hai phòng tầng trệt nhìn qua cửa sổ, cổng ở giữa. Chương 3: phòng trái thành tiệm của chú Hai (Rival.kiot)
    const kiot = DTC.Rival.kiot;
    if (kiot) kiotFront(g, x0 + 3, gy, kiot.data);
    for (const wx of kiot ? [x0 + w - 30] : [x0 + 6, x0 + w - 30]) {
      R(g, wx, gy + 8, 24, 11, '#2f5a46'); R(g, wx + 1, gy + 9, 22, 9, DTC.Clock.night > 0.5 && !DTC.BigEvents.blackout ? '#ffd98a' : '#a9d6c0');
      for (let i = 1; i < 6; i++) R(g, wx + i * 4, gy + 9, 1, 9, '#2f5a46');
    }
    const gx = x0 + (w >> 1) - 11;
    R(g, gx, gy + 6, 22, D.floorY - gy - 6, '#24342c');
    for (let i = 0; i < 8; i++) R(g, gx + 1 + i * 3, gy + 6, 1, D.floorY - gy - 6, '#5b6a62');
    // Băng rôn khai trương (2 tháng đầu) hoặc bảng giá
    if (DTC.BigEvents.metroMonth >= 7 && DTC.state.time.m - r.openM >= 2) {   // Chương 3 tháng 8: băng rôn to giành khách gần ga
      R(g, L.x - 2, gy - 13, L.w + 2, 8, '#2f7a4c'); R(g, L.x - 2, gy - 13, L.w + 2, 1, '#4f9a6a'); R(g, L.x - 2, gy - 6, L.w + 2, 1, '#1f4f40');
      R(g, L.x - 2, gy - 13, 1, 8, '#ffd166'); R(g, L.x + L.w - 1, gy - 13, 1, 8, '#ffd166');
      g.font = '5px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#ffffff';
      g.fillText('TRỌ XANH – PHÒNG MỚI – GẦN GA', L.x + L.w / 2 - 1, gy - 7.5);
    } else if (DTC.state.time.m - r.openM < 2) {
      R(g, L.x + 2, gy - 12, L.w - 6, 7, '#c8443a'); R(g, L.x + 2, gy - 12, L.w - 6, 1, '#e5534b');
      g.font = '5px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#ffd166';
      g.fillText('KHAI TRƯƠNG · RẺ HƠN 15%', L.x + L.w / 2 - 1, gy - 7);
    } else {
      R(g, x0 + w - 12, D.floorY - 12, 10, 8, '#f4f1ea'); R(g, x0 + w - 8, D.floorY - 4, 1, 4, '#5b4636');
      R(g, x0 + w - 10, D.floorY - 10, 6, 1, '#c8443a'); R(g, x0 + w - 10, D.floorY - 8, 4, 1, '#c8443a');
    }
    // Hai chậu cây trước cổng
    for (const px of [gx - 6, gx + 23]) { R(g, px, D.floorY - 5, 5, 5, '#b0563c'); R(g, px - 1, D.floorY - 10, 7, 5, '#4f9e6a'); }
  }

  // ---------- Ổ Mây Co-living (Chương 4 Bước 5B): sơn trắng, bảng đen chữ trắng có đám mây, kính lớn, khoá vân tay, đèn vòng livestream ----------
  function oMay(g, L, gy) {
    const r = DTC.state.rival, x0 = L.x + 4, w = L.w - 10, night = DTC.Clock.night > 0.5 && !DTC.BigEvents.blackout;
    sign(g, x0 + 8, gy - 3, w - 16, 7, '#1f1f26', '#3a3a44', '#f4f1ea', 'Ổ MÂY CO-LIVING');
    const cx = x0 + 11;                                                          // đám mây trên bảng
    R(g, cx, gy - 2, 5, 2, '#9fd3f0'); R(g, cx + 1, gy - 3, 3, 1, '#9fd3f0');
    R(g, x0, gy + 5, w, D.floorY - gy - 5, '#f4f5f8');
    R(g, x0, gy + 5, w, 1, '#ffffff'); R(g, x0 + w - 2, gy + 5, 2, D.floorY - gy - 5, '#d9dde4');
    // Hai ô kính lớn hai bên, cửa kính giữa
    for (const wx of [x0 + 4, x0 + w - 30]) {
      R(g, wx, gy + 8, 26, D.floorY - gy - 12, '#2b2b33');
      R(g, wx + 1, gy + 9, 24, D.floorY - gy - 14, night ? '#ffe2a8' : '#cfe6f2');
      R(g, wx + 3, gy + 10, 2, D.floorY - gy - 16, night ? '#fff3d0' : '#eaf6fc');                       // vệt sáng kính
      R(g, wx + 8, D.floorY - 10, 10, 3, '#c9b4e0'); R(g, wx + 17, D.floorY - 14, 2, 7, '#6cc08b');            // sofa tím, cây
    }
    const gx = x0 + (w >> 1) - 8;
    R(g, gx, gy + 7, 16, D.floorY - gy - 7, '#2b2b33'); R(g, gx + 1, gy + 8, 14, D.floorY - gy - 8, night ? '#f7d99a' : '#bcd9e8');
    R(g, gx + 12, D.floorY - 14, 2, 3, '#1f1f26'); R(g, gx + 12, D.floorY - 13, 1, 1, Math.sin(performance.now() / 300) > 0 ? '#6cc08b' : '#2b2b33');   // khoá vân tay
    // Băng rôn khai trương 2 tháng đầu, sau đó bảng "FULL ROOM" / "CÒN PHÒNG"
    if (DTC.state.time.m - r.openM < 2) {
      R(g, L.x + 2, gy - 12, L.w - 6, 7, '#b79fd8'); R(g, L.x + 2, gy - 12, L.w - 6, 1, '#d8c8f0');
      g.font = '5px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#ffffff';
      g.fillText('GRAND OPENING · TOUR PHÒNG', L.x + L.w / 2 - 1, gy - 7);
    }
    // Đèn vòng livestream trên chân máy cạnh cửa (giờ mở)
    const h = DTC.Clock.hour, RD = DTC.data.rival;
    if (h >= RD.open[0] && h < RD.open[1]) {
      const lx = gx + 22;
      R(g, lx, D.floorY - 14, 1, 14, '#5b5f68'); R(g, lx - 2, D.floorY - 1, 5, 1, '#5b5f68');
      R(g, lx - 2, D.floorY - 19, 5, 1, '#fff6d8'); R(g, lx - 2, D.floorY - 15, 5, 1, '#fff6d8'); R(g, lx - 3, D.floorY - 18, 1, 3, '#fff6d8'); R(g, lx + 3, D.floorY - 18, 1, 3, '#fff6d8');
    }
    for (const px of [gx - 6, gx + 17]) { R(g, px, D.floorY - 6, 4, 6, '#f4f1ea'); R(g, px, D.floorY - 6, 4, 1, '#d9dde4'); R(g, px, D.floorY - 11, 4, 5, '#4f9e6a'); }   // chậu trắng
  }

  // ---------- Trọ Xanh đã là của mình (Chương 4 Bước 2C): bảng tên theo tên mình giữ / đổi, đèn phòng theo người ở, bảng CÒN PHÒNG ----------
  function myTx(g, L, gy) {
    const RD = DTC.data.rival, x0 = L.x + 4, w = L.w - 10, pr = DTC.Palette.ramp(RD.color), P = DTC.Props;
    const part = P.has('tx') ? P.of('tx') : null, name = P.title('tx').toUpperCase();
    sign(g, x0 + 6, gy - 3, w - 12, 7, '#2f7a4c', '#1f4f40', '#ffd166', name);
    R(g, x0, gy + 5, w, D.floorY - gy - 5, pr[1]);
    const night = DTC.Clock.night > 0.5 && !DTC.BigEvents.blackout;
    [x0 + 6, x0 + w - 30].forEach((wx, i) => {
      const lit = night && part && part.rooms[i] && part.rooms[i].tenant;
      R(g, wx, gy + 8, 24, 11, '#2f5a46'); R(g, wx + 1, gy + 9, 22, 9, lit ? '#ffd98a' : night ? '#3a4a60' : '#a9d6c0');
      for (let k = 1; k < 6; k++) R(g, wx + k * 4, gy + 9, 1, 9, '#2f5a46');
    });
    const gx = x0 + (w >> 1) - 11;
    R(g, gx, gy + 6, 22, D.floorY - gy - 6, '#24342c');
    for (let i = 0; i < 8; i++) R(g, gx + 1 + i * 3, gy + 6, 1, D.floorY - gy - 6, '#5b6a62');
    if (part && part.rooms.some(r => !r.tenant)) {                                 // bảng CÒN PHÒNG
      R(g, x0 + w - 14, D.floorY - 13, 13, 9, '#f4f1ea'); R(g, x0 + w - 8, D.floorY - 4, 1, 4, '#5b4636');
      g.font = '4px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#2f7a4c'; g.fillText('CÒN', x0 + w - 7.5, D.floorY - 8.5); g.fillText('PHÒNG', x0 + w - 7.5, D.floorY - 4.8);
    }
    for (const px of [gx - 6, gx + 23]) { R(g, px, D.floorY - 5, 5, 5, '#b0563c'); R(g, px - 1, D.floorY - 10, 7, 5, '#4f9e6a'); }
  }

  // ---------- Nước ngập (V2 Bước 6: ngập lịch sử) ----------
  // Mặt nước vẽ DƯỚI người (lớp 11): hẻm, vỉa hè, hành lang và sàn phòng tầng trệt thành mặt nước.
  // Rồi vẽ nước đè lên chân từng người (lớp 35): ai cũng chỉ ngập tới gối, có gợn sóng quanh chân.
  const WATER = 'rgba(64, 120, 165, ', WADE = 7;
  function floodGround(g, v) {
    if (!DTC.BigEvents.flooding) return;
    const t = performance.now() / 1000, top = D.floorY + 3;
    g.fillStyle = WATER + '0.8)';
    g.fillRect(v.left, top, v.W, v.bottom - top);
    for (const r of DTC.House.builtLayouts()) if (r.floor === 0) g.fillRect(r.x + 1, r.bottom - 3, r.w - 2, 3);   // nước tràn vô phòng tầng trệt
    g.fillStyle = 'rgba(210, 235, 250, 0.8)';
    for (let x = Math.floor(v.left / 9) * 9; x < v.right; x += 9) {
      const y = top + 3 + ((x / 9) % 4) * 8 + Math.round(Math.sin(t * 2 + x * 0.3));
      g.fillRect(x + Math.round(Math.sin(t + x) * 2), y, 4, 1);
    }
    R(g, v.left, top, v.W, 1, 'rgba(220, 240, 250, 0.8)');
  }
  function wade(g, x, y, t) {
    x = Math.round(x); y = Math.round(y);
    g.fillStyle = WATER + '0.85)';
    g.fillRect(x - 6, y - WADE, 13, WADE + 1);
    const k = Math.round(Math.sin(t * 3 + x) * 1);
    g.fillStyle = 'rgba(220, 240, 250, 0.9)';
    g.fillRect(x - 7 - k, y - WADE, 4, 1); g.fillRect(x + 4 + k, y - WADE, 4, 1);    // gợn sóng quanh chân
  }
  function floodWade(g, v) {
    if (!DTC.BigEvents.flooding) return;
    const t = performance.now() / 1000, top = D.floorY + 3;
    for (const a of DTC.People.actors) if (!a.out && !a.sleeping && a.y > top && onScreen(a.x, 10)) wade(g, a.x, a.y, t);
    for (const w of walkers) if (w.kind !== 'ball' && w.y > top && onScreen(w.x, 10)) wade(g, w.x, w.y, t);
    for (const p of HD().places) if (isOpen(p) && onScreen(p.x, 10)) wade(g, p.x, KEEP_Y, t);
    if (DTC.Rival.open && onScreen(DTC.data.rival.x, 10)) wade(g, DTC.data.rival.x, KEEP_Y, t);
  }

  // ---------- Đèn tiệm ban đêm ----------
  function glow(g) {
    const d = DTC.Clock.night;
    if (d <= 0.15 || DTC.BigEvents.blackout) return;              // mất điện: cả hẻm tối
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (const p of HD().places) {
      if (!isOpen(p) || p.front !== 'caPhe') continue;
      const L = D.lots[p.lot], gy = D.floorY - 22;
      g.fillStyle = 'rgba(120, 85, 30, ' + 0.45 * d + ')';
      g.fillRect(L.x + 4, gy + 9, L.w - 10, D.floorY - gy - 9);
      g.fillStyle = 'rgba(90, 60, 20, ' + 0.3 * d + ')';
      g.fillRect(L.x + 8, D.floorY, L.w - 18, 8);
    }
    g.restore();
  }

  // ================= Người =================
  const keepers = {};                      // id → { dir, turnT, bubble, sayT }
  const walkers = [];                      // người ngoài hẻm
  let dayKey = -1, xoiDone = false, racDone = false, nextPasser = 3, nextKids = 5;

  function keeper(id) {
    if (!keepers[id]) keepers[id] = { dir: 'down', turnT: rr(2, 6), sayT: rr(6, 20), bubble: null, look: DTC.Looks.fixed(id) };
    return keepers[id];
  }
  const onScreen = (x, pad = 0) => { const v = DTC.Render.view; return x > v.left - pad && x < v.right + pad; };

  function spawn(kind, o) { walkers.push(Object.assign({ kind, frame: 0, walkT: 0, bubble: null, sayT: rr(1, 3) }, o)); }

  function update(dt) {
    const s = DTC.state;
    if (!s) return;
    const dk = s.time.m * 30 + s.time.day, h = hour(), b = D.bounds;
    if (dk !== dayKey) { dayKey = dk; xoiDone = false; racDone = false; }
    // Hàng xóm: quay qua quay lại, thỉnh thoảng nói
    for (const p of HD().places) {
      const k = keeper(p.id);
      if (k.bubble && (k.bubble.t -= dt) <= 0) k.bubble = null;
      if ((k.turnT -= dt) <= 0) { k.turnT = rr(2, 7); k.dir = rnd() < 0.5 ? 'down' : rnd() < 0.5 ? 'left' : 'right'; }
      if ((k.sayT -= dt) <= 0) {
        k.sayT = rr(14, 30);
        if (isOpen(p) && onScreen(p.x) && !DTC.UI.modalOpen) k.bubble = { text: DTC.Lines.pick([p.id], rnd() < 0.6 ? 'motMinh' : 'chao', rnd), t: 3 };
      }
    }
    if (DTC.Rival.open) {                                           // chú Hai rao phòng trước Trọ Xanh (Chương 4: chị Diễm trước Ổ Mây)
      const RD = DTC.data.rival, oid = DTC.Rival.owner.id, k = keeper(oid);
      if (k.bubble && (k.bubble.t -= dt) <= 0) k.bubble = null;
      if ((k.turnT -= dt) <= 0) { k.turnT = rr(2, 7); k.dir = rnd() < 0.5 ? 'down' : rnd() < 0.5 ? 'left' : 'right'; }
      if ((k.sayT -= dt) <= 0) {
        k.sayT = rr(12, 26);
        if (hour() >= RD.open[0] && hour() < RD.open[1] && onScreen(RD.x) && !DTC.UI.modalOpen) k.bubble = { text: DTC.Lines.pick([oid], rnd() < 0.6 ? 'motMinh' : 'khoe', rnd), t: 3 };
      }
    }
    // Ngập: không ai ra đường chơi, bán, đổ rác; con nít đang chơi thì chạy về
    const wet = DTC.BigEvents.flooding;
    if (wet) { xoiDone = racDone = true; nextPasser = Math.max(nextPasser, 5); nextKids = Math.max(nextKids, 10); for (const w of walkers) if ((w.kind === 'kid' || w.kind === 'ball') && w.life > 0) w.life = 0; }
    // Bà bán xôi: sáng sớm đi từ cuối hẻm ra đầu hẻm
    if (!xoiDone && h >= 6.2 && h < 8) { xoiDone = true; spawn('xoi', { id: 'baXoi', look: DTC.Looks.fixed('baXoi'), x: b.x1 + 12, y: LANES[0], to: D.outX - 10, speed: 20 }); }
    // Xe rác: tối, đẩy từ đầu hẻm vào cuối hẻm
    if (!racDone && h >= 19 && h < 20.5) { racDone = true; spawn('rac', { id: 'xeRac', look: DTC.Looks.fixed('xeRac'), x: D.outX - 20, y: LANES[2], to: b.x1 + 30, speed: 16 }); }
    // Người đi ngang ban ngày
    if (!wet && h >= 6.5 && h < 21 && (nextPasser -= dt) <= 0) {
      nextPasser = rr(6, 16);
      const left = rnd() < 0.5, types = ['sinh-vien', 'van-phong', 'shipper', 'huu-tri', 'cong-nhan', 'ban-online'];
      const ty = types[Math.floor(rnd() * types.length)];
      spawn('qua', { look: DTC.Looks.random(ty, rnd), x: left ? D.outX - 10 : b.x1 + 12, y: LANES[1] + Math.round(rr(-2, 2)), to: left ? b.x1 + 12 : D.outX - 10, speed: rr(30, 44) });
    }
    // Con nít đá banh
    if (!wet && h >= 8 && h < 17.5 && !walkers.some(w => w.kind === 'kid') && (nextKids -= dt) <= 0) {
      nextKids = rr(25, 60);
      const cx = rr(-70, 320), life = rr(18, 35);
      const colors = [['#2e2630', '#e5534b', '#3d4a66'], ['#5b3b2c', '#f2b705', '#2f7a4c'], ['#2e2630', '#5bb8f0', '#6b5a4a']];
      for (let i = 0; i < 2; i++) spawn('kid', { x: cx + (i ? 18 : -18), y: LANES[1] + i * 3, cx, life, c: colors[Math.floor(rnd() * 3)], skin: ['#efc39f', '#e2ad84', '#cf9668'][i + Math.floor(rnd() * 2)], to: null, speed: 34, wait: rr(0, 1) });
      spawn('ball', { x: cx - 14, y: LANES[1] + 1, cx, life, speed: 60, to: null, hop: 0 });
    }
    // Di chuyển
    const wm = DTC.CONFIG.people.walkMul || 1;                       // tốc độ đi chung (config.js)
    for (const w of walkers.slice()) {
      if (w.bubble && (w.bubble.t -= dt) <= 0) w.bubble = null;
      if (w.kind === 'kid' || w.kind === 'ball') {
        w.life -= dt;
        if (w.life <= 0 && w.to == null) { w.to = D.outX - 20; w.speed = 40; }
        if (w.kind === 'kid' && w.to == null) {
          if ((w.wait -= dt) <= 0 && w.goal == null) w.goal = w.cx + rr(-30, 30);
          if (w.goal != null) {
            const dx = w.goal - w.x;
            if (Math.abs(dx) < 1) { w.goal = null; w.wait = rr(0.3, 1.5); w.frame = 0; }
            else { w.dir = dx > 0 ? 'right' : 'left'; w.x += Math.sign(dx) * Math.min(Math.abs(dx), w.speed * wm * dt); w.walkT += dt * wm; w.frame = Math.floor(w.walkT / 0.12) % 2 + 1; }
          }
          continue;
        }
        if (w.kind === 'ball' && w.to == null) {                     // banh lăn qua lại giữa hai đứa
          const kids = walkers.filter(k => k.kind === 'kid');
          if (kids.length === 2) {
            const target = kids[w.side ? 1 : 0];
            const dx = target.x - w.x;
            if (Math.abs(dx) < 4) w.side = !w.side;
            w.x += Math.sign(dx) * Math.min(Math.abs(dx), w.speed * wm * dt);
            w.hop += dt * 10;
          }
          continue;
        }
      }
      const dx = w.to - w.x;
      w.dir = dx > 0 ? 'right' : 'left';
      w.x += Math.sign(dx) * Math.min(Math.abs(dx), w.speed * wm * dt);
      w.walkT += dt * wm; w.frame = [1, 0, 2, 0][Math.floor(w.walkT / 0.14) % 4];
      if (w.kind === 'ball') w.hop += dt * 10;
      if ((w.kind === 'xoi' || w.kind === 'rac') && (w.sayT -= dt) <= 0) {
        w.sayT = rr(4, 7);
        if (onScreen(w.x)) w.bubble = { text: DTC.Lines.pick([w.id], 'rao', rnd), t: 2.6 };
      }
      if (Math.abs(w.to - w.x) < 0.5) walkers.splice(walkers.indexOf(w), 1);
    }
  }

  // Con nít: nhỏ hơn người lớn, vẽ tay
  function kid(g, w) {
    const x = Math.round(w.x), y = Math.round(w.y), [hair, shirt, pants] = w.c, f = w.frame || 0;
    R(g, x - 3, y - 14, 6, 3, hair);
    R(g, x - 3, y - 11, 6, 4, w.skin); R(g, x - 3, y - 11, 6, 1, hair);
    const ex = w.dir === 'left' ? -1 : w.dir === 'right' ? 1 : 0;
    R(g, x - 2 + ex, y - 9, 1, 1, '#2a1f2d'); R(g, x + 1 + ex, y - 9, 1, 1, '#2a1f2d');
    R(g, x - 3, y - 7, 6, 4, shirt); R(g, x - 4, y - 7, 1, 3, w.skin); R(g, x + 3, y - 7, 1, 3, w.skin);
    R(g, x - 3, y - 3, 6, 1, pants);
    R(g, x - 2 + (f === 1 ? -1 : 0), y - 2, 1, 2, w.skin); R(g, x + 1 + (f === 2 ? 1 : 0), y - 2, 1, 2, w.skin);
  }
  function drawWalkers(g) {
    for (const w of walkers.slice().sort((a, b) => a.y - b.y)) {
      if (!onScreen(w.x, 30)) continue;
      if (w.kind === 'kid') kid(g, w);
      else if (w.kind === 'ball') {
        const hop = Math.round(Math.abs(Math.sin(w.hop)) * 3), x = Math.round(w.x), y = Math.round(w.y);
        R(g, x - 1, y - 1, 3, 1, 'rgba(0,0,0,0.2)');
        R(g, x - 1, y - 3 - hop, 3, 3, '#f4f1ea'); R(g, x, y - 2 - hop, 1, 1, '#2b2b33');
      } else {
        const look = w.look, dir = w.dir;
        if (w.kind === 'rac') {                                              // xe rác đi trước người đẩy
          const cx = Math.round(w.x) + (dir === 'right' ? 7 : -21), y = Math.round(w.y);
          R(g, cx, y - 12, 14, 9, '#2f7a4c'); R(g, cx, y - 12, 14, 1, '#4f9e6a'); R(g, cx + 1, y - 3, 3, 3, '#2b2b33'); R(g, cx + 10, y - 3, 3, 3, '#2b2b33');
          R(g, cx + (dir === 'right' ? -3 : 14), y - 11, 3, 1, '#5b5866');
        }
        DTC.Sprites.draw(g, look, w.x, w.y, dir, w.frame, 'binh');
        if (w.kind === 'xoi') {                                              // thúng xôi bên hông
          const bx = Math.round(w.x) + (dir === 'left' ? -9 : 4), y = Math.round(w.y);
          R(g, bx, y - 12, 7, 4, '#b8895a'); R(g, bx, y - 13, 7, 1, '#f4f1ea'); R(g, bx + 1, y - 14, 5, 1, '#f4f1ea');
        }
      }
    }
  }
  function drawKeepers(g) {
    if (!DTC.state) return;
    const RD = DTC.data.rival;
    if (DTC.Rival.open && hour() >= RD.open[0] && hour() < RD.open[1] && onScreen(RD.x, 20)) {
      const k = keeper(DTC.Rival.owner.id);
      DTC.Sprites.draw(g, k.look, RD.x, KEEP_Y, k.dir, 0, DTC.Rival.rel >= 1 ? 'vui' : DTC.Rival.rel <= -6 ? 'gian' : 'binh');
    }
    for (const p of HD().places) {
      if (!isOpen(p) || !onScreen(p.x, 20)) continue;
      const k = keeper(p.id), close = DTC.Hood.close(p.id), mood = k.bubble || close >= HD().perkAt ? 'vui' : 'binh';
      if (p.upper) sit(g, k.look, p.x, KEEP_Y, k.dir, mood);
      else DTC.Sprites.draw(g, k.look, p.x, KEEP_Y, k.dir, 0, mood);
    }
  }
  // Ngồi ghế đẩu (cô Tư): vẽ người tới hông, ghế nhựa đỏ thế chỗ chân, hai bàn chân thò ra trước
  function sit(g, look, x, y, dir, mood) {
    const S = DTC.Sprites, cv = S.get(look, dir, 0, mood), keep = 26, X = Math.round(x), Y = Math.round(y);
    R(g, X - 4, Y - 2, 1, 3, '#8a2f2a'); R(g, X + 3, Y - 2, 1, 3, '#8a2f2a');          // chân ghế
    g.drawImage(cv, 0, 0, cv.width, keep, X - S.ox, Y - 3 - keep, cv.width, keep);
    R(g, X - 5, Y - 3, 10, 2, '#c8443a'); R(g, X - 5, Y - 3, 10, 1, '#e5534b');          // mặt ghế
    if (dir === 'down') { R(g, X - 3, Y - 1, 2, 1, '#3a2a22'); R(g, X + 1, Y - 1, 2, 1, '#3a2a22'); }
    else if (dir === 'left' || dir === 'right') R(g, X + (dir === 'left' ? -6 : 4), Y - 1, 2, 1, '#3a2a22');
  }
  function drawTop(g, v) {
    if (!DTC.state) return;
    const placed = [], zz = performance.now() / 1000;
    for (const p of HD().places) {
      const k = keeper(p.id), open = isOpen(p);
      if (k.bubble && open) DTC.People.drawBubble(g, k.bubble.text, p.x, KEEP_Y - 27, v, placed);
      else if (DTC.Hood.on && DTC.Hood.offer(p.id)) {                     // có việc nhờ: "!" vàng
        const bob = Math.round(Math.sin(zz * 4 + p.x) * 1), x = Math.round(p.x) + (open ? 7 : -2), y = (open ? KEEP_Y - 30 : D.floorY - 14) + bob;   // cạnh đầu, khỏi che bảng hiệu
        R(g, x, y, 5, 8, '#3a2a22'); R(g, x + 1, y + 1, 3, 6, '#ffd166'); R(g, x + 2, y + 2, 1, 2, '#3a2a22'); R(g, x + 2, y + 5, 1, 1, '#3a2a22');
      }
    }
    const kh = DTC.Rival.open ? keepers[DTC.Rival.owner.id] : null;
    if (kh && kh.bubble && DTC.Rival.open) DTC.People.drawBubble(g, kh.bubble.text, DTC.data.rival.x, KEEP_Y - 27, v, placed);
    for (const w of walkers) if (w.bubble && onScreen(w.x)) DTC.People.drawBubble(g, w.bubble.text, w.x, w.y - 27, v, placed);
  }

  DTC.module('HoodScene', {
    // Vẽ tầng trệt của nhà phố thứ k (scene.js gọi). Trả true nếu đã vẽ (không vẽ cửa cuốn mặc định)
    front(g, k, L, gy) {
      if (k === D.shopLot) return DTC.ShopScene.front(g, L, gy);              // tiệm tạp hoá của mình: js/gfx/shop-scene.js
      const p = placeAt(k);
      if (!p) {
        if (k !== DTC.data.rival.lot) return false;
        if (DTC.Rival.open) (DTC.Rival.om ? oMay : troXanh)(g, L, gy); else if (DTC.Rival.mine) myTx(g, L, gy); else choThue(g, L, gy);
        return true;
      }
      const open = isOpen(p);
      if (p.front === 'caPhe') caPhe(g, L, gy, open);
      else nhaBay(g, L, gy, open);
      return true;
    },
    parts: { sign, awning, shutter },                                         // shop-scene.js vẽ bảng hiệu, mái hiên, cửa cuốn cùng kiểu
    // Màu sơn nhà phố thứ k (null = giữ màu gốc): Trọ Xanh mở thì sơn xanh
    lotColor(k) { return k === DTC.data.rival.lot && (DTC.Rival.open || DTC.Rival.mine) ? (DTC.Rival.om ? DTC.data.rival.om.color : DTC.data.rival.color) : null; },
    // Hàng xóm nói một câu (bấm vào nhà lúc chưa mở khu phố)
    say(id, text) { if (text) keeper(id).bubble = { text, t: 3.2 }; },
    walkers,

    init() {
      DTC.Render.layer('hang-xom', 19, drawKeepers, 'hem');
      DTC.Render.layer('ngoai-hem', 21, drawWalkers, 'hem');
      DTC.Render.layer('den-tiem', 45, glow, 'hem');
      DTC.Render.layer('mat-nuoc', 11, floodGround, 'hem');
      DTC.Render.layer('nuoc-ngap', 35, floodWade, 'hem');
      DTC.Render.layer('hang-xom-noi', 50, drawTop, 'hem');
    },
    newGame() { walkers.length = 0; dayKey = -1; },
    afterLoad() { walkers.length = 0; dayKey = -1; },
    update,
  });
})();
