// Biệt thự ở cảnh nhìn ngang ngoài xóm (KICH-BAN-NHA.md Bước 7A). js/gfx/home-scene.js gọi; mặt tiền 3 tầng vẫn do js/gfx/home-pho.js vẽ,
// file này vẽ thêm phần riêng của biệt thự:
//   lot()      lô đất trống bên trái sân (mọi cấp nhà, tới khi xây biệt thự): rào tôn, cỏ dại, bảng CHÍNH CHỦ BÁN ĐẤT
//              (đã mua: ĐANG SANG TÊN / ĐẤT NHÀ MÌNH). Bấm vào → bảng Mua sắm (mục Nhà: nút Mua lô đất).
//   garden()   vườn biệt thự trên hai lô: cổng lớn bên trái, mái che đậu ô tô (gara), tường rào thấp + song sắt, cỏ, hồ bơi (v-boi),
//              cây lớn (v-cay), sân chơi (v-choi), tiểu cảnh (v-tieu), bồn hoa (v-hoa) nhìn ngang.
//   decorate() đè lên mặt tiền nhà phố cho ra kiểu biệt thự: chân tường ốp đá, sảnh cột trước cửa, vách kính phòng khách,
//              lan can kính, cửa sổ phòng giải trí (tối có đèn màu khi hát karaoke), mái Thái ngói xám trên lầu 2.
//   site()     đang xây biệt thự (đập nhà phố, gộp lô): công trường hai lô, cẩu tháp, nhà lên dần ba tầng.
//   vip()      biệt thự siêu VIP (Bước 7B): hồ bơi vô cực trên sân thượng (st-boi), giếng thang máy kính chạy lên xuống (tm-lift),
//              lối xuống tầng hầm thay mái che ô tô, đèn LED viền tầng ban đêm, tiệc sân thượng (party.sky).
//   vipSite()  đang nâng cấp siêu VIP (vẫn ở trong nhà): máy đào hầm trong vườn, giàn giáo giếng thang, bảng.
(function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const blink = (t, k = 1) => Math.floor(t * k) % 2 === 0;
  const H = () => DTC.Home;
  const L = id => DTC.Home.level(id);
  const P5 = () => DTC.HomePho;
  const text = (g, s, x, y, c) => { g.fillStyle = c; g.font = '8px "VT323", monospace'; g.textBaseline = 'top'; g.fillText(s, x, y); };

  const FLOOR = 160;
  const LOT = { x0: -166, x1: -52 };                                 // lô đất trống (giữa nhà anh Lộc và cổng sân nhà mình)
  const YARD = { x0: -170, x1: 0 };                                  // vườn biệt thự: hai lô gộp
  const GATE = { x: -165 };                                          // cổng biệt thự (mt-cong vẽ ở đây)
  const PORT = { x0: -168, x1: -94, car: -160 };                     // mái che đậu ô tô sau cổng
  const FENCE = { x0: -118, x1: 0 };                                 // tường rào thấp có song sắt
  const villa = () => !!DTC.state && !!DTC.state.home && DTC.state.home.tier >= 4;

  // ---------- Lô đất trống ----------
  function lot(g, t) {
    const x0 = LOT.x0, x1 = LOT.x1, st = H().lotState;
    R(g, x0, FLOOR, x1 - x0, 4, '#8f8466');
    for (let x = x0 + 1; x < x1 - 1; x += 2) {                       // cỏ dại cao
      const hh = 4 + Math.floor(hash(x + 90) * 10), c = hash(x + 91) > 0.5 ? '#6f9a4a' : '#86ad5a';
      R(g, x, FLOOR - hh, 1, hh + 2, c); if (hash(x + 92) > 0.85) R(g, x - 1, FLOOR - hh, 3, 1, '#a8c86a');
    }
    for (let i = 0; i < 3; i++) { const bx = x0 + 18 + i * 31; R(g, bx, FLOOR - 4, 6, 4, i % 2 ? '#a9a5a0' : '#8a8f99'); }   // gạch vụn, bao xi măng cũ
    // rào tôn xanh phía trước, có chỗ móp
    for (let x = x0; x < x1; x += 3) { const dent = hash(x + 7) > 0.92 ? 2 : 0; R(g, x, FLOOR - 22 + dent, 3, 22 - dent, (x / 3) % 2 ? '#3a7ab0' : '#4a8ac0'); }
    R(g, x0, FLOOR - 23, x1 - x0, 1, '#2a5a88');
    for (const px of [x0, x0 + 38, x0 + 76, x1 - 2]) R(g, px, FLOOR - 26, 2, 26, '#6d727c');
    // bảng: chưa bán / đang sang tên / của mình
    const sx = x0 + 26, sy = FLOOR - 48;
    R(g, sx + 28, sy + 14, 2, 20, '#7a5a3a');
    if (!st) {
      R(g, sx, sy, 60, 16, '#f4f1ea'); R(g, sx, sy, 60, 1, '#ffffff'); R(g, sx, sy + 15, 60, 1, '#c9c3b5');
      text(g, DTC.data.home.biet.sign, sx + 2, sy - 1, '#c8443a'); text(g, DTC.data.home.biet.phone, sx + 10, sy + 6, '#2a2230');
    } else {
      R(g, sx + 4, sy + 2, 52, 11, st === 'own' ? '#f2b705' : '#c8e8f0'); R(g, sx + 4, sy + 2, 52, 1, '#ffffff');
      text(g, st === 'own' ? 'ĐẤT NHÀ MÌNH' : 'ĐANG SANG TÊN', sx + 6, sy + 2, '#3a2a22');
    }
  }

  // ---------- Vườn biệt thự (vẽ sau mặt tiền nhà, trước người) ----------
  function garden(g, t) {
    const d = DTC.Clock.night;
    // nền: cỏ nhung (hoặc đá + cỏ Nhật nếu v-loi cấp 3), lối xe gạch từ cổng vào mái che
    const grass = L('v-loi') >= 3 ? '#7ab05a' : '#86b85a';
    R(g, YARD.x0, FLOOR, YARD.x1 - YARD.x0, 4, grass); R(g, YARD.x0, FLOOR, YARD.x1 - YARD.x0, 1, '#a8d070');
    R(g, PORT.x0, FLOOR, PORT.x1 - PORT.x0, 4, '#b8ab9c'); for (let x = PORT.x0; x < PORT.x1; x += 6) R(g, x, FLOOR, 1, 4, '#9b8f80');
    // tường bên trái (ranh nhà anh Lộc)
    R(g, YARD.x0 - 4, 110, 4, FLOOR - 110, '#e8e2d4'); R(g, YARD.x0 - 4, 110, 4, 1, '#ffffff');
    if (DTC.state.home.tier >= 5) { rampMouth(g, t, d); tree(g, -40, L('v-cay'), t); pool(g, L('v-boi'), t, d); play(g, L('v-choi'), t); scenery(g, L('v-tieu'), t); return; }
    // mái che đậu ô tô: cột thép, mái bằng tấm poly, đèn
    const top = FLOOR - 40;
    for (const px of [PORT.x0 + 2, PORT.x1 - 4]) { R(g, px, top, 2, FLOOR - top, '#5b5f6a'); R(g, px, top, 1, FLOOR - top, '#8a8f99'); }
    R(g, PORT.x0 - 2, top - 3, PORT.x1 - PORT.x0 + 4, 3, '#3a3e48'); R(g, PORT.x0 - 2, top - 3, PORT.x1 - PORT.x0 + 4, 1, '#6d727c');
    g.fillStyle = 'rgba(200, 230, 245, 0.45)'; g.fillRect(PORT.x0 - 2, top - 6, PORT.x1 - PORT.x0 + 4, 3);
    R(g, PORT.x0 + 30, top, 6, 2, d > 0.3 ? '#ffe7a8' : '#c9ced6');
    // cây lớn (v-cay): tán sau tường rào
    tree(g, -40, L('v-cay'), t);
    // hồ bơi (v-boi) nhìn ngang: thành hồ, mặt nước, thang, dù + ghế nằm
    pool(g, L('v-boi'), t, d);
    // sân chơi (v-choi): cầu tuột + xích đu
    play(g, L('v-choi'), t);
    // tiểu cảnh (v-tieu): đá + thác nhỏ sát vách nhà
    scenery(g, L('v-tieu'), t);
  }
  function tree(g, cx, lv, t) {
    if (!lv) return;
    const sway = Math.round(Math.sin(t * 0.8) * 1);
    if (lv === 1) {                                                     // chuối
      R(g, cx, FLOOR - 26, 3, 26, '#8aa04a');
      for (let i = 0; i < 4; i++) { const dir = i % 2 ? 1 : -1; R(g, cx + (dir > 0 ? 2 : -10) + sway, FLOOR - 30 + i * 3, 10, 3, '#5aa04a'); }
      return;
    }
    if (lv === 4) {                                                     // sanh bonsai cổ thụ: thân uốn, tán tầng
      R(g, cx - 2, FLOOR - 16, 5, 16, '#6a4428'); R(g, cx + 2, FLOOR - 24, 4, 10, '#6a4428'); R(g, cx - 4, FLOOR - 30, 4, 8, '#6a4428');
      for (const [x, y, w] of [[cx - 16, FLOOR - 36, 18], [cx + 2, FLOOR - 30, 16], [cx - 8, FLOOR - 46, 16]]) { R(g, x + sway, y, w, 6, '#3f7a3a'); R(g, x + 1 + sway, y, w - 2, 2, '#5a9a4a'); }
      R(g, cx - 12, FLOOR - 4, 26, 4, '#a89a80');                        // chậu đá
      return;
    }
    R(g, cx - 1, FLOOR - 34, 4, 34, '#7a5232');
    const r = lv === 2 ? 14 : 17, cy = FLOOR - 44;
    for (let i = 0; i < 14; i++) { const a = hash(i + 7) * Math.PI * 2, rr = Math.sqrt(hash(i + 8)) * r; R(g, Math.round(cx + Math.cos(a) * rr) - 3 + sway, Math.round(cy + Math.sin(a) * rr * 0.7) - 3, 7, 6, i % 3 ? '#4f8a3a' : '#3f7a32'); }
    for (let i = 0; i < 6; i++) R(g, cx - r + 4 + Math.floor(hash(i + 20) * r * 2) + sway, cy - 6 + Math.floor(hash(i + 21) * 8), 2, 2, '#6cb04a');
    if (lv === 3 || (lv === 2 && DTC.Clock.month >= 3 && DTC.Clock.month <= 5)) for (let i = 0; i < 5; i++) R(g, cx - r + 6 + Math.floor(hash(i + 30) * (r * 2 - 10)), cy + Math.floor(hash(i + 31) * 10), 2, 3, '#e8c040');   // trái
  }
  function pool(g, lv, t, d) {
    if (!lv) return;
    if (lv === 1) {                                                     // phao bơm hơi
      R(g, -88, FLOOR - 7, 32, 7, '#3a9ad8'); R(g, -88, FLOOR - 7, 32, 2, '#8ad0f8'); R(g, -86, FLOOR - 5, 28, 1, '#5ab8e8');
      R(g, -74 + Math.round(Math.sin(t) * 3), FLOOR - 10, 4, 3, '#f2d040');
      return;
    }
    const x0 = -96, x1 = -46, stone = lv === 3, lit = stone && d > 0.4;
    R(g, x0, FLOOR - 3, x1 - x0, 3, stone ? '#d8ccb4' : '#f4f1ea'); R(g, x0, FLOOR - 3, x1 - x0, 1, '#ffffff');   // thành hồ
    R(g, x0 + 2, FLOOR - 5, x1 - x0 - 4, 2, lit ? '#6ad8f8' : '#5ab8e8');                                      // mặt nước gợn
    for (let x = x0 + 3; x < x1 - 3; x += 5) if ((x + Math.floor(t * 4)) % 10 < 5) R(g, x, FLOOR - 5, 2, 1, '#e8fbff');
    if (lit) { g.fillStyle = 'rgba(120, 220, 255, 0.25)'; g.fillRect(x0, FLOOR - 14, x1 - x0, 11); }
    R(g, x1 - 8, FLOOR - 12, 1, 9, '#c9ced6'); R(g, x1 - 5, FLOOR - 12, 1, 9, '#c9ced6'); R(g, x1 - 8, FLOOR - 13, 4, 1, '#eef1f4');   // thang
    // dù + ghế nằm
    R(g, x0 + 10, FLOOR - 26, 1, 23, '#8a8f99');
    for (let k = 0; k < 4; k++) R(g, x0 + 10 - 9 + k, FLOOR - 27 + k, 19 - k * 2, 1, k % 2 ? '#f4f1ea' : '#e5534b');
    R(g, x0 + 14, FLOOR - 8, 14, 2, '#f4f1ea'); R(g, x0 + 24, FLOOR - 12, 2, 5, '#f4f1ea'); R(g, x0 + 15, FLOOR - 6, 1, 3, '#8a8f99'); R(g, x0 + 26, FLOOR - 6, 1, 3, '#8a8f99');
  }
  function play(g, lv, t) {
    if (!lv) return;
    const x = -24;
    if (lv >= 2) {                                                      // nhà banh: mái đỏ, lưới, banh
      R(g, x - 6, FLOOR - 28, 24, 3, '#e5534b'); for (const px of [x - 6, x + 16]) R(g, px, FLOOR - 25, 2, 25, '#3a76b8');
      g.fillStyle = 'rgba(240, 240, 255, 0.35)'; for (let i = x - 4; i < x + 16; i += 3) g.fillRect(i, FLOOR - 25, 1, 24);
      for (let i = 0; i < 8; i++) R(g, x - 4 + Math.floor(hash(i + 40) * 20), FLOOR - 4 - Math.floor(hash(i + 41) * 4), 2, 2, ['#e5534b', '#f2b705', '#3a76b8', '#6cc08b'][i % 4]);
      return;
    }
    R(g, x, FLOOR - 18, 2, 18, '#3a76b8'); R(g, x + 2, FLOOR - 18, 6, 2, '#f2b705');                         // cầu tuột
    for (let k = 0; k < 14; k++) R(g, x + 8 + k, FLOOR - 18 + k, 2, 2, '#f2b705');
    const sw = Math.round(Math.sin(t * 2) * 2);
    R(g, x - 12, FLOOR - 22, 1, 22, '#5b9ad8'); R(g, x - 2, FLOOR - 22, 1, 22, '#5b9ad8'); R(g, x - 12, FLOOR - 22, 11, 1, '#5b9ad8');   // xích đu
    R(g, x - 9 + sw, FLOOR - 21, 1, 14, '#8a8f99'); R(g, x - 5 + sw, FLOOR - 21, 1, 14, '#8a8f99'); R(g, x - 10 + sw, FLOOR - 8, 7, 2, '#e5534b');
  }
  function scenery(g, lv, t) {
    if (!lv) return;
    const x = -112;
    for (const [dx, w, h, c] of [[0, 10, 8, '#8a8478'], [6, 12, 12, '#9a9488'], [14, 8, 6, '#7a7468']]) { R(g, x + dx, FLOOR - h, w, h, c); R(g, x + dx + 1, FLOOR - h, w - 2, 1, '#b8b0a4'); }
    if (lv >= 3) for (let y = FLOOR - 12; y < FLOOR - 1; y++) R(g, x + 11, y, 2, 1, (y + Math.floor(t * 16)) % 3 ? '#8ad0f0' : '#e8fbff');
    if (lv >= 2) { R(g, x + 22, FLOOR - 9, 3, 9, '#b8b0a4'); R(g, x + 21, FLOOR - 11, 5, 2, '#8a8478'); }       // đèn đá
  }
  // Tường rào thấp + song sắt dọc vườn, bồn hoa chân rào (vẽ đè lên người như cổng)
  function fence(g, t) {
    const y = FLOOR - 6, c = '#f4f0e6';
    R(g, FENCE.x0, y, FENCE.x1 - FENCE.x0, 6, c); R(g, FENCE.x0, y, FENCE.x1 - FENCE.x0, 1, '#ffffff'); R(g, FENCE.x0, FLOOR - 1, FENCE.x1 - FENCE.x0, 1, '#c9c3b5');
    for (let x = FENCE.x0 + 2; x < FENCE.x1; x += 4) R(g, x, FLOOR - 18, 1, 12, '#3a3e48');
    R(g, FENCE.x0, FLOOR - 19, FENCE.x1 - FENCE.x0, 1, '#3a3e48');
    for (const px of [FENCE.x0, -60, FENCE.x1 - 4]) { R(g, px, FLOOR - 22, 4, 22, c); R(g, px, FLOOR - 22, 4, 1, '#ffffff'); R(g, px + 1, FLOOR - 24, 2, 2, DTC.Clock.night > 0.3 ? '#ffe7a8' : '#d8d4cc'); }
    const F = L('v-hoa');
    if (F) for (let x = FENCE.x0 + 5; x < FENCE.x1 - 4; x += 3) { R(g, x, y - 2, 2, 2, '#4f9e3a'); if (hash(x + 3) > 0.45) R(g, x, y - 3, 1, 1, ['#f28bc0', '#f2d040', '#e5534b', '#f4f1ea'][Math.floor(hash(x) * (F + 1)) % 4]); }
    // trụ cổng lớn hai bên cổng, đèn trụ
    for (const px of [GATE.x - 6, GATE.x + 45]) { R(g, px, FLOOR - 30, 6, 30, '#e8e2d4'); R(g, px, FLOOR - 30, 6, 1, '#ffffff'); R(g, px - 1, FLOOR - 33, 8, 3, '#b8b0a4'); R(g, px + 1, FLOOR - 37, 4, 4, DTC.Clock.night > 0.3 ? '#ffe7a8' : '#f4f1ea'); }
  }

  // ---------- Kiểu biệt thự đè lên mặt tiền nhà phố (home-pho.js vẽ trước) ----------
  function decorate(g, t, o) {
    const F = P5().F, D0 = P5().DOOR, d = DTC.Clock.night, UP = P5().UP;
    // chân tường tầng trệt ốp đá + gờ
    for (let y = F.floor - 10; y < F.floor; y += 3) for (let x = F.x0; x < F.x1; x += 8) R(g, x + ((y / 3) % 2) * 4, y, 7, 2, (x / 8 + y / 3) % 2 ? '#a89a80' : '#c4b8a0');
    R(g, F.x0 - 2, F.floor - 11, F.x1 - F.x0 + 4, 1, '#d8ccb4');
    // vách kính phòng khách (thay cửa sổ có song)
    const gx = 68, gy = 118, gw = 60, gh = 38, lit = o.lit.pk && d > 0.35;
    R(g, gx - 2, gy - 2, gw + 4, gh + 2, '#3a3e48');
    R(g, gx, gy, gw, gh, lit ? '#ffd98a' : d > 0.5 ? '#2a3150' : '#9fcfe2');
    for (let x = gx + 15; x < gx + gw; x += 15) R(g, x, gy, 1, gh, '#3a3e48');
    if (!lit) { g.fillStyle = 'rgba(255,255,255,0.35)'; for (let x = gx + 3; x < gx + gw; x += 15) g.fillRect(x, gy + 3, 2, gh - 10); }
    if (lit) { R(g, gx + 1, gy, 6, gh, '#e8b860'); R(g, gx + gw - 7, gy, 6, gh, '#e8b860'); }
    // sảnh cột trước cửa chính: hai cột tròn, mái bằng, đèn âm
    const px0 = D0.x - 9, px1 = D0.x + D0.w + 4;
    for (const px of [px0, px1]) { R(g, px, D0.y - 8, 5, F.floor - D0.y + 8, '#f4f0e6'); R(g, px, D0.y - 8, 1, F.floor - D0.y + 8, '#ffffff'); R(g, px + 4, D0.y - 8, 1, F.floor - D0.y + 8, '#c9c3b5'); R(g, px - 1, F.floor - 3, 7, 3, '#c4b8a0'); }
    R(g, px0 - 4, D0.y - 13, px1 - px0 + 13, 5, '#f4f0e6'); R(g, px0 - 4, D0.y - 13, px1 - px0 + 13, 1, '#ffffff'); R(g, px0 - 4, D0.y - 9, px1 - px0 + 13, 1, '#c9c3b5');
    for (const lx of [D0.x + 4, D0.x + D0.w - 6]) R(g, lx, D0.y - 8, 3, 1, d > 0.3 ? '#ffe7a8' : '#d8d4cc');
    if (d > 0.3) { g.fillStyle = 'rgba(255, 230, 160, 0.18)'; g.fillRect(D0.x - 4, D0.y - 8, D0.w + 8, 10); }
    // lan can kính ban công lầu 1 (đè lên lan can inox)
    const B = P5().BAL;
    g.fillStyle = 'rgba(190, 225, 240, 0.4)'; g.fillRect(B.x0, F.slab - 14, B.x1 - B.x0, 12);
    R(g, B.x0, F.slab - 15, B.x1 - B.x0, 2, '#3a3e48'); R(g, B.x0, F.slab - 15, B.x1 - B.x0, 1, '#6d727c');
    for (let x = B.x0; x < B.x1; x += 24) R(g, x, F.slab - 13, 1, 11, 'rgba(255,255,255,0.6)');
    // cửa sổ phòng giải trí (lầu 1 bên phải): rộng, tối có đèn màu khi phòng có karaoke / máy chiếu
    const wx = 268, wy = 72, ww = 48, wh = 26, fun = d > 0.4 && (L('gt-karaoke') >= 1 || L('gt-chieu') >= 1 || L('gt-game') >= 1) && DTC.Clock.hour >= 19 && DTC.Clock.hour < 23;
    R(g, wx - 2, wy - 2, ww + 4, wh + 4, '#3a3e48');
    R(g, wx, wy, ww, wh, fun ? ['#c85aa0', '#5a8ae0', '#e0a040'][Math.floor(t * 1.5) % 3] : d > 0.5 ? '#2a3150' : '#9fcfe2');
    R(g, wx + 24, wy, 1, wh, '#3a3e48');
    if (!fun) { g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(wx + 3, wy + 3, 2, wh - 8); }
    // mái Thái ngói xám trên phần phòng lầu 2 (bên phải), che bồn nước; pin mặt trời (nếu có) nằm trên mái
    const TER = 150, ry0 = F.roof - UP - 4, rh = 20, x0 = TER - 4, x1 = F.x1 + 8;
    for (let k = 0; k < rh; k += 2) { const inset = Math.round((rh - k) * 0.9); R(g, x0 + inset, ry0 - k, x1 - x0 - inset * 2, 2, k % 4 ? '#5a6070' : '#4a5060'); }
    R(g, x0 - 2, ry0, x1 - x0 + 4, 3, '#3a3e48'); R(g, x0 - 2, ry0 + 2, x1 - x0 + 4, 1, '#2a2e38');
    R(g, x0 + 18, ry0 - rh, x1 - x0 - 36, 2, '#3a3e48');                                                          // nóc
    if (L('tm-dien')) for (let i = 0; i < (L('tm-dien') === 1 ? 3 : 5); i++) { const px = x0 + 28 + i * 26; R(g, px, ry0 - 12, 22, 9, '#2a3e6a'); R(g, px, ry0 - 12, 22, 1, '#5b7bb0'); for (let k = 4; k < 22; k += 5) R(g, px + k, ry0 - 11, 1, 8, '#4a6aa0'); }
  }

  // ---------- Đang xây biệt thự: công trường hai lô, cẩu tháp ----------
  function site(g, t) {
    const F = P5().F, UP = P5().UP, b = H().building, T = DTC.data.home.tiers[b.to], s = DTC.state;
    const k = DTC.util.clamp((s.time.m - (b.doneM - T.months) + (s.time.day - 1) / 30) / T.months, 0, 1);
    const night = DTC.Clock.night > 0.5, x0 = YARD.x0, x1 = F.x1;
    R(g, x0, FLOOR, x1 - x0, 3, '#8f8466');
    // tầng lên dần: móng (0–0,2) → trệt (–0,45) → lầu 1 (–0,7) → lầu 2 (–0,95)
    const lv = [[0.2, F.mid, F.floor], [0.45, F.top, F.mid], [0.7, F.top - UP, F.top]];
    const cols = [F.x0, 80, 160, 240, F.x1 - 6];
    for (let i = 0; i < lv.length; i++) {
      const [at, top, bot] = lv[i];
      if (k < at) break;
      const p = DTC.util.clamp((k - at) / 0.25, 0, 1);
      for (const x of cols) { R(g, x, top, 6, bot - top, '#a9a5a0'); R(g, x, top, 1, bot - top, '#c9c6c0'); }
      R(g, F.x0, top - 4, F.x1 - F.x0, 4, '#b9b5ae'); R(g, F.x0, top - 4, F.x1 - F.x0, 1, '#d4d0c8');
      const wallTo = bot - Math.floor(p * (bot - top));
      for (let y = bot - 4; y >= wallTo; y -= 4) for (let x = F.x0 + 6; x < F.x1 - 6; x += 8) R(g, x + ((y / 4) % 2) * 4, y, 7, 3, (x + y) % 3 ? '#c4573e' : '#b8664a');
    }
    if (k < 0.2) for (const x of cols) { R(g, x, F.floor - 10, 6, 10, '#a9a5a0'); for (let j = 0; j < 3; j++) R(g, x + 1 + j * 2, F.floor - 16, 1, 6, '#6d4a3a'); }
    // giàn giáo + lưới xanh
    const top = k < 0.2 ? F.mid : k < 0.45 ? F.top - 6 : k < 0.7 ? F.top - UP - 6 : F.top - UP - 12;
    for (let x = -6; x <= F.x1 + 4; x += 33) R(g, x, top, 2, FLOOR - top, '#c9a25a');
    for (let y = top + 6; y < FLOOR; y += 14) R(g, -6, y, F.x1 + 12, 1, '#b08a48');
    g.fillStyle = 'rgba(40, 140, 80, 0.26)'; g.fillRect(-6, top, F.x1 + 12, FLOOR - top - 20);
    for (let x = -6; x < F.x1 + 6; x += 4) R(g, x, top, 1, FLOOR - top - 20, 'rgba(20, 90, 50, 0.25)');
    // lô bên cạnh: rào tôn công trường, container văn phòng, cát, gạch, máy trộn
    for (let x = x0; x < -8; x += 3) R(g, x, FLOOR - 16, 3, 16, (x / 3) % 2 ? '#d8d4cc' : '#e8e4dc');
    R(g, x0, FLOOR - 17, -8 - x0, 1, '#a9a5a0');
    R(g, x0 + 6, FLOOR - 40, 40, 22, '#e8a040'); R(g, x0 + 6, FLOOR - 40, 40, 2, '#f0c060');                          // container
    R(g, x0 + 12, FLOOR - 34, 8, 6, night ? '#ffd98a' : '#9fcfe2'); R(g, x0 + 32, FLOOR - 34, 8, 12, '#a06020');
    for (let i = 0; i < 6; i++) R(g, -70 + i * 3, FLOOR - 19 - Math.min(i, 5 - i) * 2, 34 - i * 6, 3 + Math.min(i, 5 - i) * 2, i % 2 ? '#d9c08a' : '#e8d4a0');
    const mx = -100, rot = Math.floor(t * 3) % 2;                                                                    // máy trộn bê tông
    R(g, mx, FLOOR - 26, 14, 10, rot ? '#e8a040' : '#d89030'); R(g, mx + 2, FLOOR - 28, 10, 2, '#c87a20'); R(g, mx + 4, FLOOR - 16, 1, 6, '#5b5f6a'); R(g, mx + 10, FLOOR - 16, 1, 6, '#5b5f6a');
    // cẩu tháp: thân lưới, cần ngang, móc kéo xô qua lại
    const cx = -132, mastTop = -24;
    R(g, cx, mastTop, 6, FLOOR - mastTop, '#f2b705');
    for (let y = mastTop; y < FLOOR; y += 6) { R(g, cx, y, 6, 1, '#c89a05'); R(g, cx + (Math.floor(y / 6) % 2 ? 0 : 5), y, 1, 6, '#c89a05'); }
    R(g, cx - 24, mastTop - 4, 230, 4, '#f2b705'); for (let x = cx - 24; x < cx + 206; x += 6) R(g, x, mastTop - 4, 1, 4, '#c89a05');
    R(g, cx - 22, mastTop, 14, 8, '#8a8f99');                                                                         // đối trọng
    R(g, cx - 2, mastTop - 12, 10, 8, '#e5534b');                                                                     // cabin
    if (!night && DTC.Clock.hour >= 7 && DTC.Clock.hour < 17) {
      const hx = cx + 40 + Math.round((Math.sin(t * 0.25) * 0.5 + 0.5) * 140), hy = mastTop + 20 + Math.round((Math.sin(t * 0.5) * 0.5 + 0.5) * 40);
      R(g, hx, mastTop, 1, hy - mastTop, '#5b5866'); R(g, hx - 4, hy, 9, 6, '#6d727c'); R(g, hx - 3, hy + 1, 7, 2, '#a9a5a0');
      if (Math.floor(t * 3) % 4 === 0) R(g, 60 + Math.floor(t * 20) % 200, top + 10, 2, 2, '#fff4a8');
    }
    if (night) R(g, cx + 2, mastTop - 14, 2, 2, blink(t, 1) ? '#ff4a4a' : '#6a1a1a');                                  // đèn đỏ đỉnh cẩu
    // bảng
    R(g, 112, FLOOR - 30, 76, 12, '#f2b705'); R(g, 112, FLOOR - 30, 76, 1, '#ffe27a'); R(g, 116, FLOOR - 18, 2, 18, '#7a5a3a'); R(g, 182, FLOOR - 18, 2, 18, '#7a5a3a');
    text(g, 'ĐANG XÂY BIỆT THỰ', 115, FLOOR - 29, '#3a2a22');
  }

  // ---------- Biệt thự siêu VIP (Bước 7B) ----------
  const SHAFT = { x0: 196, x1: 212 };                                // giếng thang máy kính giữa cầu thang và bếp
  // lối xuống tầng hầm (thay mái che đậu ô tô): tường chắn hai bên, khung cửa cuốn, bảng HẦM XE
  function rampMouth(g, t, d) {
    const x0 = PORT.x0 + 4, x1 = PORT.x1 - 4, top = FLOOR - 28;
    R(g, x0, top, x1 - x0, FLOOR - top, '#1a1820');
    for (let k = 0; k < 6; k++) R(g, x0 + 4, FLOOR - 4 - k * 4, x1 - x0 - 8, 1, 'rgba(120, 120, 130, ' + (0.4 - k * 0.06) + ')');   // dốc chìm xuống
    const open = 0.55, sh = Math.floor((FLOOR - top - 4) * (1 - open));                                    // cửa cuốn kéo lên nửa chừng
    R(g, x0 + 2, top + 4, x1 - x0 - 4, sh, '#8a8f99'); for (let y = top + 5; y < top + 4 + sh; y += 2) R(g, x0 + 2, y, x1 - x0 - 4, 1, '#6d727c');
    if (d > 0.3) { g.fillStyle = 'rgba(255, 240, 200, 0.18)'; g.fillRect(x0 + 2, top + 4 + sh, x1 - x0 - 4, FLOOR - top - 4 - sh); }
    for (const px of [x0 - 4, x1]) { R(g, px, top - 4, 4, FLOOR - top + 4, '#e8e2d4'); R(g, px, top - 4, 4, 1, '#ffffff'); }
    R(g, x0 - 4, top - 6, x1 - x0 + 8, 4, '#3a3e48'); R(g, x0 - 4, top - 6, x1 - x0 + 8, 1, '#6d727c');
    for (let i = 0; i < x1 - x0 + 8; i++) R(g, x0 - 4 + i, top - 2, 1, 2, Math.floor(i / 3) % 2 ? '#2b2226' : '#f2c230');
    R(g, x0 + 18, top - 16, 32, 9, '#2a5aa8'); R(g, x0 + 18, top - 16, 32, 1, '#5a8ad8'); text(g, 'HẦM XE', x0 + 21, top - 17, '#ffffff');
    R(g, x0 + 22, top - 7, 1, 1, '#3a3e48'); R(g, x0 + 45, top - 7, 1, 1, '#3a3e48');
    R(g, (x0 + x1) / 2 - 2, top + 1, 4, 2, Math.floor(t * 2) % 2 && d > 0.3 ? '#f2c230' : '#8a6a10');      // đèn báo xe
  }
  function vip(g, t, o) {
    const F = P5().F, UP = P5().UP, d = DTC.Clock.night, slab = F.top - 6;
    // hồ bơi vô cực trên sân thượng: vách kính thay lan can, nước tràn mép
    if (L('st-boi')) {
      const x0 = 6, x1 = 96, wy = slab - 13;
      R(g, x0 - 2, wy - 2, x1 - x0 + 4, slab - wy + 2, '#3a3e48');
      for (let y = wy; y < slab; y++) R(g, x0, y, x1 - x0, 1, mix2(d > 0.4 ? '#2a8cc8' : '#4ab8e8', '#1a5a90', (y - wy) / 13));
      if (d > 0.4) { g.fillStyle = 'rgba(140, 230, 255, 0.3)'; g.fillRect(x0, wy, x1 - x0, slab - wy); }
      for (let x = x0; x < x1; x += 4) if ((x + Math.floor(t * 5)) % 12 < 5) R(g, x, wy, 3, 1, '#e8fbff');
      g.fillStyle = 'rgba(255, 255, 255, 0.35)'; for (let x = x0 + 8; x < x1; x += 22) g.fillRect(x, wy + 2, 2, 9);
      for (let y = wy; y < slab + 10; y += 1) if ((y + Math.floor(t * 12)) % 4 < 2) R(g, x0 - 3, y, 1, 1, '#8ad8f8');   // nước tràn mép trái
      R(g, x0 - 4, slab, 3, 2, '#5ab8e8');
      if (d < 0.4 && DTC.Clock.hour >= 8 && DTC.Clock.hour < 18) { R(g, 60, wy - 1, 10, 2, '#f28bc0'); R(g, 67, wy - 5, 2, 4, '#f28bc0'); }   // phao hồng hạc
    }
    // giếng thang máy kính: từ tầng trệt xuyên lên trên mái, cabin chạy lên xuống
    if (L('tm-lift')) {
      const x0 = SHAFT.x0, x1 = SHAFT.x1, top = F.top - UP - 34, w = x1 - x0;
      R(g, x0 - 1, top, w + 2, FLOOR - top, '#3a3e48');
      R(g, x0, top + 1, w, FLOOR - top - 1, d > 0.5 ? '#26345a' : '#9fcfe2');
      for (let y = top + 6; y < FLOOR; y += 14) R(g, x0, y, w, 1, '#3a3e48');
      g.fillStyle = 'rgba(255, 255, 255, 0.3)'; for (let y = top + 2; y < FLOOR; y += 14) g.fillRect(x0 + 2, y, 2, 10);
      R(g, x0 - 3, top - 3, w + 6, 4, '#2b2f3a'); R(g, x0 - 3, top - 3, w + 6, 1, '#6d727c');
      const stops = [FLOOR, F.slab + 6, F.top - 6], ph = (t * 0.08) % 2, k = ph < 1 ? ph : 2 - ph;           // đi lên rồi đi xuống, dừng ở các tầng
      const seg = k * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(seg)), f = seg - i, ease = f < 0.25 ? 0 : f > 0.75 ? 1 : (f - 0.25) * 2;
      const cy = Math.round(stops[i] + (stops[i + 1] - stops[i]) * ease) - 24;
      R(g, x0 + 1, cy, w - 2, 24, '#5b5f6a'); R(g, x0 + 2, cy + 2, w - 4, 20, d > 0.3 ? '#ffe7a8' : '#d8eef6'); R(g, x0 + w / 2, cy + 2, 1, 20, '#8a8f99');
      R(g, x0 + 1, cy, w - 2, 1, '#c9ced6');
    }
    // đèn LED viền tầng ban đêm, đèn rọi vườn
    if (d > 0.35) {
      g.fillStyle = 'rgba(255, 236, 190, 0.8)'; g.fillRect(F.x0 - 4, F.slab - 1, F.x1 - F.x0 + 8, 1); g.fillRect(F.x0 - 4, F.top - 7, F.x1 - F.x0 + 8, 1);
      g.fillStyle = 'rgba(255, 236, 190, 0.12)'; g.fillRect(F.x0 - 4, F.slab, F.x1 - F.x0 + 8, 6);
    }
    // tiệc trên sân thượng (tối hôm tiệc): dây đèn, ánh màu, khách
    if (H().partyTonight && DTC.state.home.party.sky) {
      for (let x = 4; x < 150; x += 1) { const y = slab - 34 + Math.round(Math.sin((x - 4) / 146 * Math.PI) * 6); R(g, x, y, 1, 1, '#3a3e48'); if (x % 8 === 0) R(g, x, y + 1, 2, 2, ['#f2d040', '#e5534b', '#6cc08b', '#5a8ae0'][(x / 8 + Math.floor(t * 2)) % 4]); }
      g.fillStyle = ['rgba(200, 90, 160, 0.15)', 'rgba(90, 140, 230, 0.15)'][Math.floor(t) % 2]; g.fillRect(4, slab - 34, 146, 34);
      for (let i = 0; i < 7; i++) { const px = 104 + (i % 4) * 11, py = slab - 14 - (i > 3 ? 1 : 0) + (Math.floor(t * 3 + i) % 2); R(g, px, py, 4, 4, ['#e0b090', '#c88a60', '#f0c8a0'][i % 3]); R(g, px, py - 1, 4, 2, ['#2b2226', '#5a3a22', '#8a5a3a'][i % 3]); R(g, px - 1, py + 4, 6, 6, ['#e5534b', '#5a8ae0', '#f2d040', '#6cc08b'][i % 4]); }
    }
  }
  const mix2 = (a, b, k) => { const p = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)], A = p(a), B = p(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',') + ')'; };
  // Đang nâng cấp siêu VIP: máy đào hầm trong vườn, đống đất, giàn giáo quanh giếng thang, bảng
  function vipSite(g, t) {
    const F = P5().F, UP = P5().UP, work = DTC.Clock.hour >= 7 && DTC.Clock.hour < 17 && DTC.Clock.night < 0.5;
    const x0 = PORT.x0 + 4, x1 = PORT.x1 - 4;
    R(g, x0, FLOOR - 4, x1 - x0, 8, '#6a4a32');                                                          // hố đào
    for (let i = 0; i < 5; i++) R(g, -90 + i * 4, FLOOR - 4 - Math.min(i, 4 - i) * 3, 24 - i * 4, 4 + Math.min(i, 4 - i) * 3, i % 2 ? '#8a6a4a' : '#7a5a3a');   // đống đất
    // máy đào: thân vàng, xích, cần gật gù
    const ex = -150, ey = FLOOR - 12, sw = work ? Math.sin(t * 1.2) : 0;
    R(g, ex, ey + 6, 30, 6, '#2b2f3a'); for (let k = 0; k < 6; k++) R(g, ex + 2 + k * 5, ey + 8, 3, 2, '#5b5f6a');
    R(g, ex + 2, ey - 8, 22, 14, '#f2b705'); R(g, ex + 2, ey - 8, 22, 2, '#ffd84a'); R(g, ex + 14, ey - 6, 8, 7, '#9fcfe2');
    const ax = ex + 24, ay = ey - 4, bx = ax + 18, by = ay - 10 + Math.round(sw * 4), cx = bx + 10, cy = by + 14 + Math.round(sw * 4);
    for (let k = 0; k <= 18; k++) R(g, Math.round(ax + (bx - ax) * k / 18), Math.round(ay + (by - ay) * k / 18), 3, 3, '#e8a805');
    for (let k = 0; k <= 14; k++) R(g, Math.round(bx + (cx - bx) * k / 14), Math.round(by + (cy - by) * k / 14), 2, 2, '#e8a805');
    R(g, cx - 3, cy, 7, 5, '#5b5f6a'); R(g, cx - 3, cy + 5, 7, 1, '#3a3e48');
    // giàn giáo + lưới quanh giếng thang
    const sx0 = SHAFT.x0 - 6, sx1 = SHAFT.x1 + 6, top = F.top - UP - 34;
    for (const x of [sx0, sx1]) R(g, x, top, 2, FLOOR - top, '#c9a25a');
    for (let y = top + 4; y < FLOOR; y += 12) R(g, sx0, y, sx1 - sx0 + 2, 1, '#b08a48');
    g.fillStyle = 'rgba(40, 140, 80, 0.28)'; g.fillRect(sx0, top, sx1 - sx0 + 2, FLOOR - top);
    if (work && Math.floor(t * 3) % 4 === 0) R(g, SHAFT.x0 + 4, top + 20 + Math.floor(t * 20) % 100, 2, 2, '#fff4a8');   // tia hàn
    // bảng
    R(g, -60, FLOOR - 36, 96, 12, '#f2b705'); R(g, -60, FLOOR - 36, 96, 1, '#ffe27a'); R(g, -56, FLOOR - 24, 2, 18, '#7a5a3a'); R(g, 30, FLOOR - 24, 2, 18, '#7a5a3a');
    text(g, DTC.data.home.vip.sign, -57, FLOOR - 35, '#3a2a22');
  }

  // khung cửa sổ đang dùng (đèn ban đêm): phòng khách là vách kính rộng, phòng giải trí cửa rộng
  function wins() {
    return Object.assign({}, P5().wins(), { pk: { x: 68, y: 118, w: 60, h: 38 }, gt: { x: 268, y: 72, w: 48, h: 26 } });
  }

  DTC.HomeVilla = { LOT, YARD, GATE, PORT, FENCE, SHAFT, villa, lot, garden, fence, decorate, site, vip, vipSite, wins };
})();
