// Hình quán ốc vỉa hè trước Trọ Xanh (KICH-BAN-QUAN-OC.md, data/oc.js). js/gfx/oc-scene.js và ngoài hẻm (oc-panel.js) dùng.
//   Vẽ theo kiểu đồ trong cà phê sách (23/12): viền là tông sẫm của chính màu đồ, mặt trên / mép trái sáng, mặt trước / mép phải tối,
//   vệt bóng góc trên trái, bóng đổ dưới chân. Mỗi màu 5–6 tông: [viền, tối, giữa, sáng, bóng, (mép)].
//   Cảnh rộng W: 0–288 trước Trọ Xanh, 288–408 trước nhà bên cạnh.
//   L = cấp từng món { banghe, bat, bep, be, den, da, lo, cham, loa, xe } (Bước 1B, data/oc.js up). Thiếu món nào coi như cấp 0.
//   room(title, L)       : canvas vẽ sẵn (mặt tiền, vỉa hè, lòng hẻm, bạt che, xe đẩy + bếp theo cấp, lò nướng, thùng đá, loa, bảng neon tắt)
//   cartLive(g, t, on, cooking, lv) : lửa, chảo, khói · basins(g, t, lv, fill, old): thau / bể ốc (đầy vơi theo ốc còn, con yếu nổi mặt nước) · loLive / loaLive / daLive / neonLive: phần động theo cấp
//   cover(g) · stack(g, L): lúc dọn hàng · xeParked(g, lv): xe đẩy phụ đậu cạnh nhà bên · batPosts(g, lv): cột khung bạt sát bó vỉa
//   table(g, x, y, L) · umbrella(g, x, y, i) · stool(g, x, y, P, L) · sit(...) · plate(g, x, y, it, k) · cans(g, x, y, n) · shells · ground
//   readyPlates(g, list, t) · poles(g, lv) · bulbs(g, t, lit, lv) · night(g, d, lit, t, L) · rain(g, t, lv) · moto(...)
//   Bước 5 (tình huống): candle (nến trong lon bia cắt đôi) · tv (TV cô Tư trên ghế nhựa, trận bóng nhấp nháy) · xeDao (xe ốc dạo bán rẻ, dù cam, bảng 25K)
//     · loaKeo (loa kẹo kéo khách mang, đèn viền đổi màu) · homework (tập vở + dĩa cơm của bé vé số) · hungPan (cái chảo gang treo trước Trọ Xanh khi đóng quán)
//     · night(…, candles): mất điện thắp nến thì tối hơn, mỗi bàn một quầng sáng chập chờn
//   preview(id, lv) : hình nhỏ cho bảng nâng cấp · outside(g, x, gy, w, o) : quán nhỏ trên cảnh hẻm 47 / Trọ Xanh (o.L cấp)
// Đồ vẽ bằng bộ vẽ chung có viền của js/gfx/cafe-art.js (DTC.CafeArt.kit).
(function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const TEXT = '"VT323", monospace';
  const W = 408, TX_W = 288, TOP = -16, BOT = 214;
  const WALL_Y = 46, CURB_Y = 150, ROAD_Y = 156;
  const K = () => DTC.CafeArt.kit;
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const lvOf = (L, k) => (L && L[k]) || 0;
  // Bảng màu: [viền, tối, giữa, sáng, bóng, mép dưới]
  const GR = ['#1f4f40', '#2f7a4c', '#4f9a6a', '#7cc08f', '#b8e4c4', '#3f8a5a'];      // xanh Trọ Xanh
  const MINT = ['#7fa890', '#bcd6c2', '#dcecdf', '#eef7f0', '#ffffff'];
  const INOX = ['#3e4650', '#7d8792', '#aeb7c0', '#d6dde3', '#f4f7f9', '#98a2ac'];
  const RED = ['#5a1a14', '#a0322a', '#c8443a', '#e5534b', '#f49080', '#b83a32'];     // nhựa đỏ
  const BLUE = ['#14304e', '#245a8a', '#3d6fa8', '#5a8ac8', '#9cc0e8', '#30639a'];    // nhựa xanh dương
  const WOOD = ['#43271a', '#6d4426', '#9a6a44', '#c08a5c', '#e2b07a', '#865834'];    // gỗ
  const BLK = ['#14141a', '#24242c', '#34343e', '#4a4a56', '#6a6a78'];
  const GAS = ['#4a1410', '#8a2a20', '#c8443a', '#e5604b', '#f0907a'];
  const TARP = ['#1c3a5a', '#2f5a8a', '#3f74a8', '#5a92c4', '#8ab8e0'];
  const CLAY = ['#4a2416', '#8a4426', '#b05a32', '#d07a4a', '#ecac7a'];               // đất nung
  const IRON = ['#14261e', '#22402f', '#2f5a42', '#4a7a5c', '#7aa88a'];               // sắt sơn xanh rêu
  const CREAM = ['#8a7a5c', '#cbb994', '#e6d8bc', '#f2e8d2', '#fffaf0'];              // tường nhà bên
  // Hình tròn dẹt (nhìn xéo) tô theo từng hàng
  function ell(g, cx, cy, rx, ry, c) {
    for (let yy = -ry; yy <= ry; yy++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (yy * yy) / (ry * ry + 0.4)))); if (w > 0) R(g, cx - w, cy + yy, w * 2, 1, c); }
  }
  function shade(hex, k) {
    const n = parseInt(hex.slice(1, 7), 16), ch = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))));
    return '#' + ch.map(v => v.toString(16).padStart(2, '0')).join('');
  }

  // ---------- Mặt tiền ----------
  function facade(g) {
    const k = K();
    R(g, 0, TOP, TX_W, WALL_Y - TOP, MINT[2]);
    for (let y = TOP + 4; y < WALL_Y - 4; y += 6) R(g, 0, y, TX_W, 1, MINT[1]);
    R(g, 0, WALL_Y - 5, TX_W, 5, '#9fbfa8'); R(g, 0, WALL_Y - 5, TX_W, 1, '#c4dccb'); R(g, 0, WALL_Y - 1, TX_W, 1, '#6f8f78');
    k.box(g, 96, TOP + 2, 96, 11, GR, { noHi: true }); R(g, 96, TOP + 2, 96, 1, GR[3]);
    R(g, 98, TOP + 12, 2, 4, '#5b6a62'); R(g, 188, TOP + 12, 2, 4, '#5b6a62');
    for (const wx of [24, 214]) {
      R(g, wx - 3, 6, 56, 3, GR[1]); R(g, wx - 3, 6, 56, 1, GR[3]);
      k.box(g, wx, 10, 50, 20, GR, { noHi: true });
      R(g, wx, 10, 50, 20, '#a9d6c0'); R(g, wx, 10, 50, 3, '#c8e8d8');
      R(g, wx + 24, 10, 2, 20, GR[1]); R(g, wx + 3, 13, 6, 1, '#e8f6ee'); R(g, wx + 29, 13, 6, 1, '#e8f6ee');
      R(g, wx + 2, 22, 20, 7, '#88b8a4'); R(g, wx + 28, 22, 20, 7, '#88b8a4');
      for (let i = 0; i < 5; i++) R(g, wx + 4 + i * 4, 22, 1, 7, '#9cc8b4');
    }
    const gx = 120, gw = 48;
    R(g, gx - 4, 2, gw + 8, WALL_Y - 2, '#e9f2ea'); R(g, gx - 4, 2, 3, WALL_Y - 2, '#bcd6c2'); R(g, gx + gw + 1, 2, 3, WALL_Y - 2, '#bcd6c2');
    R(g, gx, 4, gw, WALL_Y - 4, '#1e2a24');
    for (let x = gx + 1; x < gx + gw; x += 3) { R(g, x, 4, 1, WALL_Y - 5, '#5b6a62'); R(g, x + 1, 4, 1, WALL_Y - 5, '#3a4840'); }
    for (const y of [8, 20, 32]) R(g, gx, y, gw, 1, '#6d7c74');
    R(g, gx + gw / 2 - 1, 4, 2, WALL_Y - 5, '#8a9a90');
    R(g, gx - 14, 12, 8, 5, '#3d6fa8'); R(g, gx - 13, 13, 6, 3, '#e8eef4');
    R(g, 92, 14, 9, 11, '#d8dcd6'); R(g, 93, 15, 7, 6, '#9aa3ad'); R(g, 94, 16, 5, 2, '#2b2b33');
    DTC.PlantArt.draw(g, 'bui', gx - 9, WALL_Y - 2, 'dat');
    DTC.PlantArt.draw(g, 'bui', gx + gw + 9, WALL_Y - 2, 'dat', true);
    R(g, 14, 6, 40, 3, '#d8dcd6'); R(g, 16, 7, 36, 1, '#ffffff');
    k.box(g, 64, 12, 22, 16, WOOD, { noHi: true });
    R(g, 65, 13, 20, 14, '#f4ecd8');
    for (let i = 0; i < 4; i++) { R(g, 67, 15 + i * 3, 9, 1, '#5a4636'); R(g, 79, 15 + i * 3, 4, 1, '#c8443a'); }
    // Nhà bên cạnh: tường kem, cột, cửa cuốn kéo xuống, cửa sổ song sắt, chậu kiểng
    const nx = TX_W;
    R(g, nx, TOP, W - nx, WALL_Y - TOP, CREAM[2]);
    for (let y = TOP + 3; y < WALL_Y - 4; y += 5) R(g, nx, y, W - nx, 1, '#e0d0b0');
    R(g, nx, TOP, 5, WALL_Y - TOP, CREAM[1]); R(g, nx, TOP, 1, WALL_Y - TOP, CREAM[0]); R(g, nx + 4, TOP, 1, WALL_Y - TOP, CREAM[3]);
    R(g, nx, WALL_Y - 5, W - nx, 5, '#b89c78'); R(g, nx, WALL_Y - 5, W - nx, 1, '#d4bc98'); R(g, nx, WALL_Y - 1, W - nx, 1, '#8a6e4e');
    const sx = 300, sw = 70;
    R(g, sx - 2, 7, sw + 4, 5, '#5a5e64'); R(g, sx - 2, 7, sw + 4, 1, '#8a9098');
    R(g, sx, 12, sw, WALL_Y - 13, '#8a9098');
    for (let y = 12; y < WALL_Y - 2; y += 2) { R(g, sx, y, sw, 1, '#a8aeb6'); R(g, sx, y + 1, sw, 1, '#7e848c'); }
    R(g, sx, 12, 1, WALL_Y - 13, '#5a5e64'); R(g, sx + sw - 1, 12, 1, WALL_Y - 13, '#5a5e64');
    R(g, sx + sw / 2 - 4, WALL_Y - 6, 8, 2, '#4a4e54'); R(g, sx + 4, 16, 10, 1, '#c8ccd4');
    k.box(g, 379, 12, 22, 18, CREAM, { noHi: true });
    R(g, 380, 13, 20, 16, '#3a4a54'); R(g, 380, 13, 20, 2, '#5a6e7a');
    for (let x = 382; x < 400; x += 3) R(g, x, 13, 1, 16, '#a8aeb6');
    R(g, 380, 21, 20, 1, '#a8aeb6');
    R(g, 378, 30, 24, 2, CREAM[1]);
    R(g, 382, 34, 8, 8, '#d8dcd6'); R(g, 383, 35, 6, 4, '#9aa3ad');
    DTC.PlantArt.draw(g, 'buinho', 396, WALL_Y - 2, 'trang');
  }
  function sidewalk(g) {
    for (let y = WALL_Y; y < CURB_Y; y += 10) for (let x = 0; x < W; x += 10) {
      const h = hash(x * 0.37 + y * 1.13), base = h < 0.15 ? '#b8664a' : h < 0.55 ? '#c4745a' : '#cc7e62';
      R(g, x, y, 10, 10, base);
      R(g, x, y, 10, 1, '#a85a40'); R(g, x, y, 1, 10, '#a85a40');
      R(g, x + 1, y + 1, 8, 1, '#d8927a'); R(g, x + 1, y + 1, 1, 8, '#d48a70');
      R(g, x + 1, y + 9, 9, 1, '#b4644a'); R(g, x + 9, y + 2, 1, 7, '#b86a50');
      if (h > 0.9) { R(g, x + 3, y + 4, 4, 1, '#94503a'); R(g, x + 6, y + 5, 1, 2, '#94503a'); }
      if (h > 0.6 && h < 0.66) R(g, x + 4, y + 6, 2, 2, '#b06048');
    }
    for (let x = 0; x < W; x += 3) if (hash(x) > 0.55) R(g, x, WALL_Y, 1, 1, '#7aa06a');
    R(g, 0, CURB_Y, W, 6, '#a8a49c'); R(g, 0, CURB_Y, W, 1, '#c8c4bc'); R(g, 0, CURB_Y + 5, W, 1, '#7c7870');
    for (let x = 0; x < W; x += 24) R(g, x, CURB_Y + 1, 1, 4, '#8c887f');
  }
  function road(g) {
    R(g, 0, ROAD_Y, W, BOT - ROAD_Y, '#8e8b85');
    for (let i = 0; i < 380; i++) { const x = Math.floor(hash(i * 3.1) * W), y = ROAD_Y + Math.floor(hash(i * 7.7) * (BOT - ROAD_Y)); R(g, x, y, 1, 1, hash(i) > 0.5 ? '#9c9993' : '#7f7c76'); }
    R(g, 0, ROAD_Y, W, 2, '#6f6c66');
    for (let x = 6; x < W; x += 9) R(g, x, ROAD_Y, 1, 2, '#5a5752');
    for (const [x, y] of [[64, 176], [200, 196], [248, 170], [330, 188]]) { R(g, x, y, 7, 1, '#6c6963'); R(g, x + 6, y + 1, 5, 1, '#6c6963'); R(g, x + 10, y + 2, 1, 2, '#6c6963'); }
    R(g, 150, 190, 16, 10, '#5e5b56'); R(g, 151, 191, 14, 8, '#6e6b65'); for (let i = 0; i < 4; i++) R(g, 153 + i * 3, 192, 1, 6, '#4f4c47');
    R(g, 92, 198, 22, 9, '#6a6862'); R(g, 93, 199, 20, 7, '#76736d');
    R(g, 360, 176, 26, 8, '#6a6862'); R(g, 361, 177, 24, 6, '#78756f');
  }

  // ---------- Bạt che (Bạt che cấp 1–5) ----------
  // Dải bạt gắn tường, nhìn từ dưới lên xéo: mép sau sát tường, mép trước rủ xuống
  function awning(g, lv) {
    if (!lv) return;
    if (lv === 1) {                                                             // tấm bạt xanh che xe đẩy: căng bằng dây, mép trước võng
      const x0 = 0, x1 = 104;
      for (let x = x0; x < x1; x++) {
        const sag = Math.round(Math.sin((x - x0) / (x1 - x0) * Math.PI) * 3), y0 = 26, y1 = 39 + sag;
        R(g, x, y0, 1, y1 - y0, TARP[2]);
        if ((x - x0) % 13 < 2) R(g, x, y0, 1, y1 - y0, TARP[1]);                // nếp gấp
        R(g, x, y1 - 2, 1, 1, TARP[3]); R(g, x, y1, 1, 1, TARP[0]);
      }
      R(g, x0, 26, x1 - x0, 1, TARP[3]); R(g, 8, 28, 30, 1, TARP[4]);
      for (const [ax, by] of [[2, 39], [100, 40]]) { R(g, ax, 18, 1, by - 18, '#d8c890'); R(g, ax - 1, 17, 3, 2, '#8a7a5a'); }   // dây ràng lên tường
      return;
    }
    if (lv === 2) {                                                             // bạt kéo sọc xanh trắng trước Trọ Xanh, ống cuộn inox
      const x1 = TX_W;
      R(g, 0, 29, x1, 13, TARP[0]);
      for (let x = 0; x < x1; x += 8) { R(g, x, 30, 4, 11, TARP[2]); R(g, x + 4, 30, 4, 11, '#eef4f8'); R(g, x, 30, 4, 1, TARP[3]); R(g, x + 4, 30, 4, 1, '#ffffff'); R(g, x, 39, 4, 2, TARP[1]); R(g, x + 4, 39, 4, 2, '#c8d4dc'); }
      R(g, 0, 41, x1, 3, INOX[0]); R(g, 0, 41, x1, 1, INOX[4]); R(g, 0, 42, x1, 1, INOX[2]);
      for (const bx of [4, 140, 282]) { R(g, bx, 26, 2, 16, INOX[1]); R(g, bx, 26, 1, 16, INOX[3]); }
      return;
    }
    if (lv === 3) {                                                             // mái hiên kéo tay sọc đỏ trắng, diềm lượn sóng, tay quay
      R(g, 0, 23, W, 20, RED[0]);
      for (let x = 0; x < W; x += 10) {
        R(g, x, 24, 5, 18, RED[2]); R(g, x + 5, 24, 5, 18, '#f6efe6');
        R(g, x, 24, 5, 2, RED[3]); R(g, x + 5, 24, 5, 2, '#ffffff');
        R(g, x, 38, 5, 4, RED[1]); R(g, x + 5, 38, 5, 4, '#ddd2c4');
        R(g, x + 1, 42, 3, 2, RED[2]); R(g, x + 6, 42, 3, 2, '#f6efe6'); R(g, x + 2, 44, 1, 1, RED[1]); R(g, x + 7, 44, 1, 1, '#ddd2c4');   // diềm lượn
      }
      R(g, 0, 23, W, 1, RED[4]);
      R(g, 172, 42, 1, 10, INOX[1]); R(g, 170, 51, 5, 2, INOX[0]); R(g, 171, 51, 3, 1, INOX[3]);   // tay quay
      return;
    }
    // 4: nhà bạt khung sắt · 5: mái tôn sáng (khung + máng xối); mái thật che cả vỉa hè, chỉ thấy mép trong sát tường
    const poly = lv >= 5;
    const A = poly ? ['#7c9aa8', '#b8ccd4', '#dce8ec', '#eef6f8', '#ffffff'] : TARP;
    R(g, 0, 19, W, 26, A[0]);
    for (let x = 0; x < W; x++) {
      const c = poly ? (x % 6 < 3 ? A[2] : A[3]) : ((x % 40) < 2 ? A[1] : A[2]);
      R(g, x, 20, 1, 23, c);
    }
    R(g, 0, 20, W, 2, A[poly ? 4 : 3]); R(g, 0, 40, W, 3, A[1]);
    for (let x = 0; x < W; x += 68) { R(g, x, 19, 2, 26, IRON[poly ? 3 : 1]); R(g, x, 19, 1, 26, IRON[4]); }   // xà ngang
    if (poly) { R(g, 0, 43, W, 3, INOX[0]); R(g, 0, 43, W, 1, INOX[4]); R(g, 0, 44, W, 1, INOX[2]); }       // máng xối inox
  }
  // Bạt / mái che cả vỉa hè (cấp 4–5): phủ bóng nhẹ (nằm trên vỉa hè, dưới bàn ghế)
  function roofTint(g, lv) {
    if (lv < 4) return;
    g.fillStyle = lv >= 5 ? 'rgba(200, 230, 240, 0.07)' : 'rgba(20, 40, 70, 0.10)';
    g.fillRect(0, WALL_Y, W, CURB_Y - WALL_Y);
  }
  // Cột khung bạt sát bó vỉa (cấp 4–5): vẽ theo y trong lớp người
  const POSTS = [6, 164, 314, 402];
  function batPosts(g, lv) {
    if (lv < 4) return;
    const P = lv >= 5 ? ['#5a6470', '#a8b0b8', '#d8dde3', '#eef2f4', '#ffffff'] : IRON;
    for (const x of POSTS) {
      K().shadow(g, x - 3, CURB_Y - 1, 7);
      R(g, x - 2, CURB_Y - 36, 4, 36, P[0]); R(g, x - 1, CURB_Y - 36, 2, 35, P[2]); R(g, x - 1, CURB_Y - 36, 1, 35, P[3]);
      R(g, x - 3, CURB_Y - 2, 6, 2, P[0]); R(g, x - 2, CURB_Y - 2, 4, 1, P[1]);
      if (lv >= 5 && x === POSTS[0]) { R(g, x + 2, CURB_Y - 34, 2, 34, '#c8ccd0'); R(g, x + 2, CURB_Y - 34, 1, 34, '#eef2f4'); }   // ống xối nước
    }
  }

  // ---------- Xe đẩy + bếp (Bếp cấp 0–4) ----------
  const CART = { x: 12, y: 62, w: 62, h: 18, side: 16 };
  const BX = CART.x + 36;
  // Lửa / bếp theo cấp: [vị trí x trong bếp, kiểu]
  const BURN = { 0: [[5, 'than'], [16, 'than']], 1: [[5, 'ga'], [16, 'ga']], 2: [[3, 'ga'], [11, 'ga'], [19, 'ga']], 3: [[3, 'ga'], [11, 'ga'], [19, 'ga']], 4: [[6, 'khe'], [19, 'ga']] };
  function cart(g, lvBep, lvLoa) {
    const k = K(), c = CART;
    k.shadow(g, c.x - 2, c.y + c.h + c.side + 2, c.w + 4);
    R(g, c.x - 1, c.y + c.h - 1, c.w + 2, c.side + 2, INOX[0]); R(g, c.x, c.y + c.h, c.w, c.side, INOX[2]);
    R(g, c.x, c.y + c.h, c.w, 1, INOX[3]); R(g, c.x, c.y + c.h + c.side - 1, c.w, 1, INOX[1]);
    for (let x = c.x + 4; x < c.x + c.w - 2; x += 8) R(g, x, c.y + c.h + 2, 1, c.side - 4, INOX[3]);
    for (const wx of [c.x + 3, c.x + c.w - 8]) { R(g, wx, c.y + c.h + c.side, 5, 3, BLK[0]); R(g, wx + 1, c.y + c.h + c.side, 3, 2, BLK[2]); }
    const sx = c.x + 20, sy = c.y + c.h + 3;
    R(g, sx - 1, sy - 1, 24, 11, '#8a2f2a'); R(g, sx, sy, 22, 9, '#ffd166'); R(g, sx, sy, 22, 1, '#fff0b0'); R(g, sx, sy + 8, 22, 1, '#e0a83a');
    const BM = { O: ['01110', '10001', '10001', '10001', '01110'], C: ['01111', '10000', '10000', '10000', '01111'] };
    [['O', sx + 4], ['C', sx + 12]].forEach(([ch, lx]) => BM[ch].forEach((row, j) => [...row].forEach((v, i) => { if (v === '1') R(g, lx + i, sy + 3 + j, 1, 1, '#c8443a'); })));
    for (const [dx, dy] of [[5, 2], [6, 1], [7, 2], [9, 1], [10, 0]]) R(g, sx + dx, sy + dy, 1, 1, '#c8443a');
    k.box(g, c.x, c.y, c.w, c.h, INOX, {});
    // kệ inox gắn tường sau xe (bếp cấp 2+): chai nước mắm, dầu, ớt, vá treo
    if (lvBep >= 2) {
      R(g, 12, 36, 34, 3, INOX[0]); R(g, 13, 36, 32, 1, INOX[4]); R(g, 13, 37, 32, 1, INOX[2]);
      for (const bx of [14, 43]) R(g, bx, 39, 1, 4, INOX[1]);
      [['#7a3a1a', '#a8582a'], ['#e8c04a', '#fff09a'], ['#c8443a', '#f49080'], ['#3a8a4a', '#7cc06a'], ['#5a3a22', '#8a5a36']].forEach(([a, b], i) => { R(g, 15 + i * 6, 29, 4, 7, a); R(g, 15 + i * 6, 29, 1, 6, b); R(g, 16 + i * 6, 27, 2, 2, '#2b2b33'); });
      for (const vx of [46, 50]) { R(g, vx, 30, 1, 7, INOX[1]); R(g, vx - 1, 37, 3, 2, INOX[2]); }
    }
    // tủ kính ốc sống
    const tx = c.x + 2, ty = c.y + 2;
    R(g, tx - 1, ty - 9, 32, 19, '#5a6a72'); R(g, tx, ty - 8, 30, 17, '#cfe6ee'); R(g, tx, ty - 8, 30, 2, '#eef8fc');
    const trays = [['#7a4a2a', '#a8703a'], ['#d8c8a8', '#f0e4c8'], ['#3a3026', '#6a5a46']];
    trays.forEach(([a, b], i) => {
      const x0 = tx + 1 + i * 10;
      R(g, x0, ty - 2, 9, 9, '#e8eef4'); R(g, x0, ty - 2, 9, 1, '#ffffff');
      for (let j = 0; j < 9; j++) R(g, x0 + 1 + (j % 3) * 3, ty - 1 + Math.floor(j / 3) * 2.5, 2, 2, j % 2 ? a : b);
    });
    R(g, tx + 4, ty - 7, 1, 6, '#ffffff'); R(g, tx + 14, ty - 7, 1, 4, '#ffffff');
    // radio cũ trên nóc tủ kính (Loa cấp 0)
    if (!lvLoa) { R(g, tx + 18, ty - 14, 11, 6, '#4a2a18'); R(g, tx + 19, ty - 13, 9, 4, '#8a5a36'); R(g, tx + 19, ty - 13, 9, 1, '#b8844c'); R(g, tx + 20, ty - 12, 3, 2, '#2b2b33'); R(g, tx + 25, ty - 12, 2, 1, '#e8c04a'); R(g, tx + 27, ty - 20, 1, 6, '#9aa3ad'); }
    // bếp theo cấp
    const B = BURN[Math.min(4, lvBep)];
    if (lvBep === 0) {                                                       // hai lò than tổ ong đất nung
      for (const [ox] of B) {
        const cx = BX + ox, cy = c.y + 9;
        ell(g, cx, cy, 5, 4, CLAY[0]); ell(g, cx, cy, 4, 3, CLAY[2]); R(g, cx - 3, cy - 2, 3, 1, CLAY[4]); R(g, cx + 2, cy + 1, 2, 1, CLAY[1]);
        ell(g, cx, cy - 1, 2, 1, '#2a1a14');
      }
    } else {
      const x0 = lvBep >= 2 ? BX - 2 : BX, w = lvBep >= 2 ? 26 : 22;
      R(g, x0, c.y + 3, w, 12, BLK[1]); R(g, x0, c.y + 3, w, 1, BLK[3]); R(g, x0, c.y + 14, w, 1, BLK[0]);
      for (const [ox, kind] of B) {
        const cx = BX + ox;
        if (kind === 'khe') { ell(g, cx, c.y + 9, 6, 4, BLK[0]); ell(g, cx, c.y + 9, 5, 3, BLK[2]); ell(g, cx, c.y + 9, 3, 2, '#5a3a22'); R(g, cx - 1, c.y + 8, 2, 2, '#8a8a96'); }
        else { R(g, cx - 3, c.y + 6, 7, 6, BLK[0]); R(g, cx - 2, c.y + 7, 5, 4, BLK[2]); R(g, cx, c.y + 8, 1, 2, '#6a6a78'); }
      }
      for (let i = 0; i < B.length; i++) R(g, BX + B[i][0] - 1, c.y + 13, 2, 1, '#c8443a');
    }
    R(g, c.x + c.w - 4, c.y - 5, 3, 6, '#c8443a'); R(g, c.x + c.w - 4, c.y - 6, 3, 1, '#f4f1ea');
    R(g, c.x + c.w - 8, c.y - 4, 3, 5, '#e8c04a'); R(g, c.x + c.w - 8, c.y - 5, 3, 1, '#3a8a4a');
    // bình ga: cấp 0 không có (lò than), cấp 4 bình công nghiệp cao
    if (lvBep >= 1) {
      const big = lvBep >= 4, h = big ? 20 : 14, y0 = c.y + 33 - h;
      k.shadow(g, c.x - 11, c.y + 33, 12);
      R(g, c.x - 10, y0, big ? 10 : 9, h, GAS[0]); R(g, c.x - 9, y0 - 1, big ? 8 : 7, 1, GAS[0]);
      R(g, c.x - 9, y0, big ? 8 : 7, h - 1, GAS[2]); R(g, c.x - 9, y0, 2, h - 2, GAS[3]); R(g, c.x - 8, y0 + 1, 1, 4, GAS[4]); R(g, c.x - 3 + (big ? 1 : 0), y0 + 1, 1, h - 2, GAS[1]);
      R(g, c.x - 9, y0 + 5, big ? 8 : 7, 1, GAS[1]); if (big) R(g, c.x - 9, y0 + 13, 8, 1, GAS[1]);
      R(g, c.x - 7, y0 - 4, 3, 3, INOX[0]); R(g, c.x - 6, y0 - 4, 1, 3, INOX[3]);
      R(g, c.x - 5, y0 - 3, 1, 1, '#2b2b33'); R(g, c.x - 4, y0 - 4, 4, 1, '#2b2b33');                            // ống dẫn ga
    } else {                                                                // than tổ ong chất cạnh xe
      for (let i = 0; i < 3; i++) { const yy = c.y + 30 - i * 4; ell(g, c.x - 6, yy, 4, 2, '#2a2a30'); ell(g, c.x - 6, yy - 1, 3, 1, '#4a4a56'); for (const d of [-2, 0, 2]) R(g, c.x - 6 + d, yy - 1, 1, 1, '#14141a'); }
    }
    // kệ dĩa bên phải xe
    R(g, c.x + c.w, c.y + 10, 12, 10, INOX[0]); R(g, c.x + c.w + 1, c.y + 11, 10, 8, INOX[2]); R(g, c.x + c.w + 1, c.y + 11, 10, 1, INOX[4]);
    R(g, c.x + c.w + 2, c.y + 20, 1, 12, INOX[1]); R(g, c.x + c.w + 9, c.y + 20, 1, 12, INOX[1]);
    // chụp hút khói inox trên bếp (cấp 3+): ống lên mái
    if (lvBep >= 3) hood(g, 42, 24, 36, 18);
  }
  // Chụp hút khói: hình thang (đáy rộng), viền dưới, ống thẳng lên trên
  function hood(g, x, y, w, h) {
    R(g, x + w / 2 - 4, TOP, 8, y - TOP + 1, INOX[0]); R(g, x + w / 2 - 3, TOP, 6, y - TOP, INOX[2]); R(g, x + w / 2 - 3, TOP, 2, y - TOP, INOX[3]);
    for (let yy = 0; yy < h; yy++) {
      const inset = Math.round((h - 1 - yy) * 0.35), xx = x + inset, ww = w - inset * 2;
      R(g, xx - 1, y + yy, ww + 2, 1, INOX[0]);
      R(g, xx, y + yy, ww, 1, yy < 2 ? INOX[4] : yy > h - 4 ? INOX[1] : INOX[2]);
      R(g, xx, y + yy, 2, 1, INOX[3]); R(g, xx + ww - 2, y + yy, 2, 1, INOX[1]);
    }
    R(g, x - 1, y + h, w + 2, 2, INOX[0]); R(g, x, y + h, w, 1, INOX[3]);
    for (let i = 0; i < 4; i++) R(g, x + 6 + i * 7, y + h - 4, 4, 1, INOX[0]);                                     // khe lưới lọc
  }

  // ---------- Lò nướng (cấp 1–3) cạnh xe đẩy ----------
  const LO = { x: 88, y: 50 };
  function lo(g, lv) {
    if (!lv) return;
    const k = K(), x = LO.x, y = LO.y;
    if (lv === 1) {                                                          // lò than nhỏ đất nung, vỉ sắt
      k.shadow(g, x + 4, y + 15, 18);
      ell(g, x + 13, y + 10, 9, 5, CLAY[0]); R(g, x + 5, y + 10, 17, 5, CLAY[0]); ell(g, x + 13, y + 14, 8, 2, CLAY[0]);
      R(g, x + 5, y + 10, 16, 5, CLAY[2]); R(g, x + 5, y + 10, 3, 5, CLAY[3]); R(g, x + 18, y + 10, 3, 5, CLAY[1]);
      ell(g, x + 13, y + 9, 8, 4, CLAY[3]); ell(g, x + 13, y + 9, 6, 3, '#2a1a14');
      for (let i = -5; i <= 5; i += 2) R(g, x + 13 + i, y + 6, 1, 6, '#6a6a78');
      R(g, x + 6, y + 9, 14, 1, '#6a6a78');
      return;
    }
    // lò nướng đôi: hộp inox chân cao, hai ngăn than, vỉ
    k.slab(g, x, y + 2, 28, 10, 6, INOX, { legs: 4 });
    for (const ox of [2, 15]) {
      R(g, x + ox, y + 4, 11, 6, '#2a1a14');
      for (let i = 0; i < 11; i += 2) R(g, x + ox + i, y + 4, 1, 6, '#5a5a66');
    }
    R(g, x + 13, y + 3, 2, 8, INOX[1]);
    R(g, x + 3, y + 13, 22, 2, INOX[1]); for (let i = 0; i < 4; i++) R(g, x + 5 + i * 5, y + 13, 2, 1, '#2b2b33');   // lỗ gió
    if (lv >= 3) hood(g, x - 1, 26, 30, 14);
  }
  // Than hồng, đồ nướng trên vỉ, khói
  function loLive(g, t, lv, on) {
    if (!lv || !on) return;
    const x = LO.x, y = LO.y, beds = lv === 1 ? [[x + 8, y + 7, 10, 4]] : [[x + 2, y + 4, 11, 6], [x + 15, y + 4, 11, 6]];
    for (const [bx, by, bw, bh] of beds) {
      for (let i = 0; i < bw; i++) for (let j = 0; j < bh; j += 2) if (hash(i * 3 + j + Math.floor(t * 4)) > 0.6) R(g, bx + i, by + j + 1, 1, 1, hash(i + j) > 0.5 ? '#ff7a3a' : '#e0402a');
      // sò điệp / xiên nướng
      for (let i = 0; i < Math.floor(bw / 4); i++) { const sx = bx + 1 + i * 4, sy = by + 1; R(g, sx, sy, 3, 2, '#f0d8b0'); R(g, sx, sy, 3, 1, '#fff4dc'); R(g, sx + 1, sy, 1, 1, '#5aa04a'); }
    }
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.6 + i * 0.33) % 1, sx = x + 8 + i * 6 + Math.sin(t * 2 + i) * 2, top = lv >= 3 ? 14 : 26;
      g.globalAlpha = (1 - p) * (lv >= 3 ? 0.35 : 0.5); R(g, sx, y + 2 - p * top, 3, 2, '#e8e8e4'); g.globalAlpha = 1;
    }
  }

  // ---------- Thùng đá (cấp 0–3) ----------
  const DA = { x: 268, y: 30 };
  function da(g, lv) {
    const k = K(), x = DA.x;
    if (lv === 0) {
      k.box(g, x + 2, 52, 16, 10, ['#9aa3ad', '#d8dcd6', '#f4f4f0', '#ffffff', '#ffffff'], {});
      R(g, x + 3, 52, 14, 2, '#e4e8ec'); R(g, x + 6, 49, 8, 4, '#c8443a'); R(g, x + 6, 49, 8, 1, '#e5534b'); R(g, x + 10, 47, 2, 2, '#f4f1ea');
      for (let i = 0; i < 3; i++) { R(g, x - 8 + i * 3, 56, 2, 4, '#e8f4f8'); R(g, x - 8 + i * 3, 56, 2, 1, '#ffffff'); }
      return;
    }
    if (lv === 1) {                                                           // thùng đá inox nắp lật, bia xếp trên nắp
      k.slab(g, x, 48, 20, 8, 8, INOX, { legs: 1 });
      R(g, x + 2, 50, 16, 1, INOX[1]); R(g, x + 8, 57, 4, 2, INOX[0]);
      for (let i = 0; i < 4; i++) { R(g, x + 2 + i * 4, 45, 3, 4, i % 2 ? '#2f7a3c' : '#c8443a'); R(g, x + 2 + i * 4, 45, 1, 3, i % 2 ? '#7cc06a' : '#f49080'); R(g, x + 2 + i * 4, 44, 3, 1, '#d8dde3'); }
      return;
    }
    // tủ bia đứng: khung đỏ, cửa kính, các tầng lon
    k.shadow(g, x - 1, 64, 22);
    R(g, x - 1, DA.y - 1, 22, 35, '#5a1a14'); R(g, x, DA.y, 20, 33, '#c8443a'); R(g, x, DA.y, 20, 1, '#f49080'); R(g, x + 19, DA.y + 1, 1, 32, '#8a2a20');
    R(g, x + 1, DA.y + 1, 18, 5, '#a0322a'); R(g, x + 3, DA.y + 2, 14, 3, '#ffffff'); R(g, x + 4, DA.y + 3, 12, 1, '#c8443a');   // bảng tên trên tủ
    R(g, x + 2, DA.y + 7, 16, 24, '#1e2e3a');
    for (let r = 0; r < 4; r++) {
      const yy = DA.y + 9 + r * 6;
      R(g, x + 2, yy + 4, 16, 1, '#9aa3ad');
      for (let i = 0; i < 5; i++) { const cc = [['#2f7a3c', '#7cc06a'], ['#c8443a', '#f49080'], ['#d8dde3', '#ffffff'], ['#e8a03a', '#ffd080']][(r + i) % 4]; R(g, x + 3 + i * 3, yy, 2, 4, cc[0]); R(g, x + 3 + i * 3, yy, 1, 3, cc[1]); }
    }
    R(g, x + 2, DA.y + 7, 1, 24, '#8ab0c8'); R(g, x + 4, DA.y + 8, 1, 10, 'rgba(255,255,255,0.5)');
    R(g, x + 16, DA.y + 14, 1, 8, '#d8dde3');                                                                    // tay nắm
    if (lv >= 3) {                                                            // máy làm đá viên trắng, đèn xanh
      k.box(g, x + 22, 46, 14, 16, ['#8a929c', '#c8cdd2', '#eceff2', '#ffffff', '#ffffff'], {});
      R(g, x + 24, 49, 10, 5, '#3a4a54'); R(g, x + 25, 50, 8, 1, '#8ad8f0'); R(g, x + 25, 56, 3, 2, '#5ab0e0');
      k.shadow(g, x + 21, 63, 16);
    }
  }
  function daLive(g, t, lv, night) {
    if (lv < 2) return;
    const x = DA.x;
    g.globalAlpha = 0.25 + 0.1 * night; R(g, x + 2, DA.y + 7, 16, 24, '#bfe8ff'); g.globalAlpha = 1;
    if (Math.floor(t * 0.7) % 5 === 0) R(g, x + 5, DA.y + 20, 1, 2, '#ffffff');
  }

  // ---------- Loa (cấp 0–3) ----------
  function loa(g, lv) {
    const k = K();
    if (lv >= 1 && lv < 2) {                                                  // loa bolero gỗ treo tường
      k.box(g, 177, 12, 12, 18, WOOD, {});
      ell(g, 183, 17, 3, 3, BLK[0]); ell(g, 183, 17, 2, 2, BLK[2]); ell(g, 183, 25, 3, 3, BLK[0]); ell(g, 183, 25, 2, 2, BLK[2]);
      R(g, 182, 16, 1, 1, BLK[4]); R(g, 182, 24, 1, 1, BLK[4]);
      R(g, 183, 30, 1, 4, '#2b2b33');
    }
    if (lv >= 2) {                                                            // loa kéo đứng trên vỉa hè: thân đen, hai bass, tay kéo, bánh xe
      const x = 186, y = 46;
      k.shadow(g, x - 1, y + 22, 16);
      R(g, x + 3, y - 6, 1, 6, INOX[1]); R(g, x + 10, y - 6, 1, 6, INOX[1]); R(g, x + 3, y - 7, 8, 1, INOX[2]);
      k.box(g, x, y, 14, 21, PKX, {});
      ell(g, x + 7, y + 6, 4, 4, BLK[0]); ell(g, x + 7, y + 6, 3, 3, BLK[3]); ell(g, x + 7, y + 6, 1, 1, BLK[0]);
      ell(g, x + 7, y + 15, 5, 4, BLK[0]); ell(g, x + 7, y + 15, 4, 3, BLK[3]); ell(g, x + 7, y + 15, 2, 1, BLK[0]);
      R(g, x + 1, y + 20, 3, 2, '#14141a'); R(g, x + 10, y + 20, 3, 2, '#14141a');
    }
    if (lv >= 3) {                                                            // tivi karaoke treo tường
      k.box(g, 198, -12, 30, 17, PKX, { noHi: true });
      R(g, 200, -10, 26, 13, '#16263a');
      R(g, 211, 5, 4, 3, BLK[2]);
    }
  }
  const PKX = ['#0c0c10', '#1c1c22', '#2a2a32', '#44444e', '#6a6a78'];
  function loaLive(g, t, lv, on) {
    if (!on) return;
    if (lv >= 2) {                                                            // vòng đèn LED quanh bass đổi màu
      const cs = ['#ff5a8a', '#5ad0ff', '#ffd166', '#7fd08f'], c = cs[Math.floor(t * 3) % cs.length], x = 186, y = 46;
      R(g, x + 2, y + 10, 10, 1, c); R(g, x + 2, y + 19, 10, 1, c);
    }
    if (lv >= 3) {                                                            // tivi chạy chữ karaoke
      R(g, 200, -10, 26, 13, '#16263a');
      R(g, 200, -10, 26, 7, '#2a4a6a');
      const p = (t * 0.4) % 1;
      R(g, 203, -1, 20, 1, '#ffffff'); R(g, 203, -1, Math.round(20 * p), 1, '#ffd166');
      R(g, 205, 1, 16, 1, '#c8d8e8');
    }
    // nốt nhạc bay lên từ loa
    const src = lv >= 2 ? [193, 44] : lv >= 1 ? [183, 12] : [36, 46];
    for (let i = 0; i < 2; i++) {
      const p = (t * 0.5 + i * 0.5) % 1, x = src[0] + Math.sin(t * 2 + i * 3) * 4 + i * 4, y = src[1] - p * 18;
      g.globalAlpha = 1 - p;
      R(g, x, y, 1, 3, '#3a2a22'); R(g, x - 2, y + 2, 2, 2, '#3a2a22'); R(g, x + 1, y, 2, 1, '#3a2a22');
      g.globalAlpha = 1;
    }
  }

  // ---------- Bảng neon (Đèn cấp 3–4) trên tường nhà bên ----------
  const NEON = { x: 302, y: -12, w: 66, h: 15 };
  function neonBox(g, lv) {
    if (lv < 3) return;
    const N = NEON;
    R(g, N.x - 1, N.y - 1, N.w + 2, N.h + 2, '#14101a'); R(g, N.x, N.y, N.w, N.h, '#2a1a2e'); R(g, N.x, N.y, N.w, 1, '#4a3a4e');
    R(g, N.x + 8, N.y + N.h + 1, 1, 3, '#2b2b33'); R(g, N.x + N.w - 9, N.y + N.h + 1, 1, 3, '#2b2b33');
    if (lv >= 4) { R(g, N.x - 1, N.y + N.h + 4, N.w + 2, 5, '#14101a'); R(g, N.x, N.y + N.h + 5, N.w, 3, '#1a1a1e'); }   // dải LED chạy chữ
  }
  function neonLive(g, t, lv, lit) {
    if (lv < 3) return;
    const N = NEON, flick = lit && !(Math.floor(t * 7) % 37 === 0);
    g.font = '9px ' + TEXT; g.textAlign = 'center';
    if (flick) { g.fillStyle = 'rgba(255, 90, 160, 0.35)'; g.fillText('ỐC CHÚ HAI', N.x + N.w / 2 + 0.5, N.y + 11.5); g.fillText('ỐC CHÚ HAI', N.x + N.w / 2 - 0.5, N.y + 10.5); }
    g.fillStyle = flick ? '#ffb0d8' : '#7a4a6a'; g.fillText('ỐC CHÚ HAI', N.x + N.w / 2, N.y + 11);
    if (lv >= 4) {
      const cs = ['#5ad0ff', '#ff5a8a', '#ffd166'];                          // viền neon chạy quanh bảng
      for (let i = 0; i < 24; i++) {
        const k = (i / 24 + t * 0.15) % 1, per = 2 * (N.w + N.h), d = k * per;
        let x, y;
        if (d < N.w) { x = N.x + d; y = N.y - 1; } else if (d < N.w + N.h) { x = N.x + N.w; y = N.y - 1 + d - N.w; } else if (d < 2 * N.w + N.h) { x = N.x + N.w - (d - N.w - N.h); y = N.y + N.h; } else { x = N.x - 1; y = N.y + N.h - (d - 2 * N.w - N.h); }
        R(g, x, y, 1, 1, lit ? cs[i % 3] : '#5a5a66');
      }
      // dải LED chữ đỏ chạy ngang
      const msg = 'OC NONG - BIA LANH - ', len = msg.length * 4, off = Math.floor(t * 12) % len;
      g.save(); g.beginPath(); g.rect(N.x, N.y + N.h + 5, N.w, 3); g.clip();
      for (let i = 0; i < N.w; i++) { const j = (i + off) % len; if (msg[Math.floor(j / 4)] !== ' ' && j % 4 < 3 && hash(Math.floor(j / 4) * 7 + (j % 4)) > 0.25) R(g, N.x + i, N.y + N.h + 5 + (hash(j) > 0.5 ? 0 : 1), 1, 1, lit ? '#ff4a3a' : '#5a2a22'); }
      g.restore();
    }
  }

  // ---------- Xe đẩy phụ (Xe đẩy cấp 1–2) đậu trước nhà bên lúc không ra đầu hẻm ----------
  function xeParked(g, lv) {
    if (!lv) return;
    const k = K(), x = 324, y = 50;
    if (lv === 1) {                                                           // xe đẩy nhỏ: thùng inox, tủ kính, hai bánh, tay đẩy
      k.shadow(g, x, y + 18, 26);
      R(g, x + 1, y + 16, 4, 3, BLK[0]); R(g, x + 20, y + 16, 4, 3, BLK[0]); R(g, x + 2, y + 16, 2, 2, BLK[3]); R(g, x + 21, y + 16, 2, 2, BLK[3]);
      k.slab(g, x, y + 4, 25, 7, 6, INOX, { legs: 0, shadow: false });
      R(g, x + 3, y - 3, 12, 7, '#5a6a72'); R(g, x + 4, y - 2, 10, 5, '#cfe6ee'); R(g, x + 5, y, 2, 2, '#a8703a'); R(g, x + 8, y, 2, 2, '#e8d8b8');
      R(g, x + 24, y + 2, 5, 1, INOX[0]); R(g, x + 28, y + 2, 1, 4, INOX[0]);
      R(g, x + 7, y + 12, 11, 4, '#ffd166'); R(g, x + 8, y + 13, 2, 2, '#c8443a'); R(g, x + 12, y + 13, 2, 2, '#c8443a');
      return;
    }
    // xe ba gác xanh: thùng gỗ, loa phóng thanh, bảng ỐC NÓNG
    k.shadow(g, x - 4, y + 19, 38);
    for (const wx of [x - 2, x + 26]) { R(g, wx, y + 13, 6, 6, BLK[0]); R(g, wx + 1, y + 14, 4, 4, BLK[2]); R(g, wx + 2, y + 15, 2, 2, '#8a8a96'); }
    k.slab(g, x - 3, y + 3, 32, 8, 5, BLUE, { legs: 0, shadow: false });
    R(g, x - 3, y - 2, 32, 5, WOOD[2]); R(g, x - 3, y - 2, 32, 1, WOOD[3]); R(g, x - 4, y - 3, 34, 1, WOOD[0]);
    R(g, x + 30, y + 2, 4, 2, BLK[1]); R(g, x + 33, y - 6, 1, 8, BLK[1]); R(g, x + 31, y - 7, 5, 2, BLK[2]);         // ghi đông
    R(g, x + 2, y - 12, 1, 10, INOX[1]); R(g, x - 1, y - 16, 7, 4, '#d8dde3'); R(g, x - 2, y - 15, 1, 2, '#9aa3ad'); R(g, x + 6, y - 17, 2, 6, '#eef2f4');   // loa phóng thanh
    R(g, x + 9, y + 11, 16, 5, '#ffd166'); R(g, x + 10, y + 12, 3, 3, '#c8443a'); R(g, x + 14, y + 12, 3, 3, '#c8443a'); R(g, x + 19, y + 12, 5, 3, '#c8443a');
  }

  let roomCv = null, roomKey = '';
  const KEYS = ['bat', 'bep', 'lo', 'da', 'loa', 'den'];
  function room(title, L) {
    const key = (title || '') + '|' + KEYS.map(k => lvOf(L, k)).join('');
    if (roomCv && roomKey === key) return roomCv;
    const cv = roomCv || document.createElement('canvas'); cv.width = W; cv.height = BOT - TOP;
    const g = cv.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, BOT - TOP);
    g.translate(0, -TOP);
    facade(g); sidewalk(g); road(g);
    roofTint(g, lvOf(L, 'bat'));
    awning(g, lvOf(L, 'bat'));
    neonBox(g, lvOf(L, 'den'));
    loa(g, lvOf(L, 'loa'));
    lo(g, lvOf(L, 'lo'));
    da(g, lvOf(L, 'da'));
    cart(g, lvOf(L, 'bep'), lvOf(L, 'loa'));
    g.setTransform(1, 0, 0, 1, 0, 0);
    roomCv = cv; roomKey = key;
    return cv;
  }
  function labels(g, title) {
    g.font = '8px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#ffd166';
    g.fillText((title || 'Trọ Xanh').toUpperCase(), 144, TOP + 10);
    g.font = '5px ' + TEXT; g.fillStyle = '#2f7a4c'; g.fillText('47', 114, 16.5);
    g.font = '5px ' + TEXT; g.fillStyle = '#c8443a'; g.fillText('ỐC', 75, 14);
  }

  // ---------- Phần động: bếp ----------
  function cartLive(g, t, on, cooking, lv = 1) {
    const c = CART;
    if (!on) return;
    const B = BURN[Math.min(4, lv)];
    for (const [ox, kind] of B) {
      const cx = BX + ox, f = Math.floor(t * 12 + ox) % 3;
      if (kind === 'than') { for (const d of [-2, 0, 2]) R(g, cx + d, c.y + 8, 1, 1, f === (d + 2) / 2 ? '#ffb43a' : '#e0402a'); continue; }
      if (kind === 'khe') {                                                    // bếp khè: vòng lửa xanh to, lưỡi lửa cam bốc cao khi xào
        ell(g, cx, c.y + 9, 4, 2, '#3a6aff'); R(g, cx - 3 + f, c.y + 7, 2, 1, '#8ab0ff');
        if (cooking) { R(g, cx - 2, c.y + 5 - f, 2, 3, '#ffb43a'); R(g, cx + 1, c.y + 6 - (f % 2), 2, 2, '#ff7a3a'); R(g, cx, c.y + 4 - f, 1, 1, '#ffe08a'); }
        continue;
      }
      R(g, cx - 3, c.y + 10, 7, 2, '#3a6aff'); R(g, cx - 2 + (f === 1 ? 1 : 0), c.y + 9, 3, 1, '#8ab0ff');
    }
    const main = B[0][0], big = lv >= 4;
    if (cooking && lv >= 1 && lv < 4) { R(g, BX + main - 2, c.y + 8 - (Math.floor(t * 12) % 3), 2, 2, '#ffb43a'); }
    const wob = cooking ? Math.round(Math.sin(t * 9) * 1.5) : 0;
    const wx = BX + main + wob, wy = c.y + 2 - (big ? 1 : 0), rw = big ? 8 : 6;
    R(g, wx - rw, wy, rw * 2, 1, BLK[0]); R(g, wx - rw - 1, wy + 1, rw * 2 + 2, 6, BLK[0]); R(g, wx - rw, wy + 7, rw * 2, 1, BLK[0]);
    R(g, wx - rw, wy + 1, rw * 2, 6, BLK[2]); R(g, wx - rw + 1, wy + 1, rw * 2 - 2, 1, BLK[4]); R(g, wx - rw, wy + 2, 1, 3, BLK[3]);
    R(g, wx - rw + 2, wy + 2, rw * 2 - 3, 4, BLK[1]);
    if (cooking) {
      const j = Math.floor(t * 8) % 2;
      R(g, wx - 3, wy + 3 - j, 3, 2, '#a8582a'); R(g, wx, wy + 2 + j, 3, 2, '#c8743a'); R(g, wx + 1, wy + 3, 2, 1, '#e8a060');
      R(g, wx - 2, wy + 2, 1, 1, '#4f9e4a'); R(g, wx + 3, wy + 4 - j, 1, 1, '#e5534b'); R(g, wx - 1, wy + 4, 2, 1, '#f2c84a');
      if (big) { R(g, wx - 6, wy + 3 + j, 2, 2, '#c8743a'); R(g, wx + 4, wy + 2, 2, 2, '#a8582a'); }
      if (j) R(g, wx + 2, wy - 1, 1, 1, '#c8743a');
    }
    R(g, wx + rw + 1, wy + 3, 7, 2, BLK[0]); R(g, wx + rw + 1, wy + 3, 7, 1, BLK[3]); R(g, wx + rw + 6, wy + 3, 4, 2, '#5a3a22'); R(g, wx + rw + 6, wy + 3, 4, 1, '#8a5a36');
    const px = BX + B[B.length - 1][0];                                         // nồi nghêu hấp trên lò cuối
    if (B.length > 1) {
      R(g, px - 4, c.y + 3, 8, 6, INOX[0]); R(g, px - 3, c.y + 3, 6, 5, INOX[2]); R(g, px - 3, c.y + 3, 6, 1, INOX[4]); R(g, px - 3, c.y + 4, 1, 3, INOX[3]);
      R(g, px - 1, c.y + 2, 2, 1, INOX[0]);
    }
    // khói: có chụp hút thì bay vô chụp rồi mất
    const hoodOn = lv >= 3;
    for (let i = 0; i < (cooking ? 5 : 2); i++) {
      const p = (t * 0.7 + i * 0.23) % 1, top = hoodOn ? 14 : 26, sx = wx + Math.sin(t * 2 + i * 1.7) * 3 + i - 2 + (hoodOn ? p * 4 : 0), sy = wy - p * top;
      g.globalAlpha = (1 - p) * (hoodOn ? 0.4 : 0.55); R(g, sx, sy, 3 + Math.floor(p * 3), 2 + Math.floor(p * 2), '#f4f4f0'); g.globalAlpha = 1;
    }
  }

  // ---------- Thau / bể ốc (Bể cấp 0–4) ----------
  function tub(g, cx, cy, rx, ry, P) {
    for (let yy = -ry; yy <= ry; yy++) { const w = Math.round(rx * Math.sqrt(1 - (yy * yy) / (ry * ry + 0.5))); R(g, cx - w - 1, cy + yy, w * 2 + 2, 1, P[0]); }
    for (let yy = -ry + 1; yy <= ry; yy++) { const w = Math.round((rx - 1) * Math.sqrt(1 - (yy * yy) / (ry * ry + 0.5))); R(g, cx - w, cy + yy, w * 2, 1, yy < -ry + 2 ? P[4] : yy > ry - 2 ? P[1] : P[2]); }
  }
  const SHELL = [['#7a4a2a', '#a8703a'], ['#d8c8a8', '#f0e4c8'], ['#5a2a26', '#8a4a3a'], ['#3a3026', '#6a5a46'], ['#c8443a', '#f08a6a']];
  const WATER = ['#4a7890', '#5f8ea8', '#7aa8c0', '#7aa8c0', '#a8d0e0'];
  // Bể kính chữ nhật nhìn xéo: mặt nước trên, kính trước, ốc dưới đáy, chân sắt
  function tank(g, x, y, w, h, shells, t, o = {}) {
    const k = K();
    k.shadow(g, x - 1, y + h + 5, w + 2);
    R(g, x + 1, y + h, 2, 5, INOX[1]); R(g, x + w - 3, y + h, 2, 5, INOX[1]); R(g, x, y + h + 3, w, 1, INOX[0]);
    R(g, x - 1, y - 1, w + 2, h + 2, '#3e5a66');
    R(g, x, y, w, 4, WATER[3]); R(g, x, y, w, 1, WATER[4]);                                                       // mặt nước
    R(g, x, y + 4, w, h - 4, o.light ? '#4aa0c8' : '#6a9ab0'); R(g, x, y + 4, w, 1, '#a8d8ec');
    R(g, x, y + h - 3, w, 3, '#c8b890'); R(g, x, y + h - 3, w, 1, '#e0d4b0');                                      // cát đáy
    const f = o.fill == null ? 1 : o.fill, nS = Math.floor(w / 3), shown = Math.round(nS * 2 * f);   // đầy: hai lớp ốc dưới đáy
    for (let i = 0; i < Math.min(nS, shown); i++) { const [a, b] = shells[i % shells.length]; R(g, x + 1 + i * 3, y + h - 4 - (i % 2), 2, 2, i % 2 ? a : b); }
    for (let i = 0; i < shown - nS; i++) { const [a, b] = shells[(i + 1) % shells.length]; R(g, x + 2 + i * 3, y + h - 6 - (i % 2), 2, 2, i % 2 ? b : a); R(g, x + 2 + i * 3, y + h - 6 - (i % 2), 1, 1, '#f4e8d0'); }
    if (o.old) for (let i = 0; i < o.old; i++) { const bx = x + 3 + ((i * 7 + 2) % (w - 6)); R(g, bx, y + 1, 3, 1, '#d8d0c0'); R(g, bx + 1, y, 1, 1, '#a89c88'); }   // ốc yếu nổi lên mặt nước
    R(g, x + 1, y + 5, 1, h - 8, 'rgba(255,255,255,0.55)'); R(g, x + 3, y + 5, 1, 3, 'rgba(255,255,255,0.4)');   // vệt kính
    R(g, x + w - 1, y + 4, 1, h - 4, '#2e4a56');
    if (o.bubbles) for (let i = 0; i < 3; i++) { const p = (t * 1.4 + i * 0.33) % 1; R(g, x + w - 4 - (i % 2) * 2, y + h - 4 - Math.round(p * (h - 6)), 1, 1, '#ffffff'); }
    if (o.tag) { R(g, x + 2, y + h + 1, 7, 3, '#fff4c2'); R(g, x + 3, y + h + 2, 4, 1, '#c8443a'); }
  }
  //   fill 0–1: ốc còn trong thau (Bước 2 nhập ốc) · old: số con nổi lên mặt (ốc sắp chết)
  function basins(g, t, lv = 0, fill = 1, old = 0) {
    const o = (x) => Object.assign({ fill, old: old ? Math.min(2, old) : 0 }, x);
    if (lv <= 1) {
      const L = [[22, 108, RED, 0], [44, 112, BLUE, 1], [66, 107, ['#1f4f2a', '#2f7a3c', '#4f9e4a', '#7cc06a', '#b0e09a'], 2]];
      for (const [x, y, P, si] of L) {
        K().shadow(g, x - 9, y + 5, 19);
        tub(g, x, y, 10, 5, P);
        tub(g, x, y, 7, 3, WATER);
        const [a, b] = SHELL[si];
        const nj = Math.round(9 * fill);
        for (let j = 0; j < nj; j++) { const dx = -5 + (j % 5) * 2.5 + (j > 4 ? 1 : 0), dy = -1 + Math.floor(j / 5) * 2; R(g, x + dx, y + dy, 2, 1, j % 2 ? a : b); }
        if (old && si < old) { R(g, x + 2, y - 2, 3, 1, '#d8d0c0'); R(g, x + 3, y - 3, 1, 1, '#a89c88'); }
        const ph = (t * 0.9 + x * 0.07) % 1;                                    // gợn nước
        g.globalAlpha = 0.5 * (1 - ph); R(g, x - 2 - Math.round(ph * 3), y - 1, 4 + Math.round(ph * 6), 1, '#d8f0fa'); g.globalAlpha = 1;
      }
      if (lv === 1) {                                                         // ống nước từ xe đẩy, vòi chảy vào thau đỏ
        R(g, 8, 96, 2, 8, '#3a6a9a'); R(g, 8, 103, 14, 2, '#3a6a9a'); R(g, 8, 103, 14, 1, '#6a9aca');
        R(g, 21, 102, 3, 3, INOX[0]); R(g, 22, 102, 1, 2, INOX[3]);
        for (let i = 0; i < 3; i++) { const p = (t * 3 + i * 0.33) % 1; R(g, 22, 105 + Math.round(p * 3), 1, 1, '#d8f0fa'); }
      }
      return;
    }
    if (lv === 2) { tank(g, 6, 100, 44, 16, [SHELL[0], SHELL[3], SHELL[4]], t, o({})); tub(g, 66, 110, 10, 5, BLUE); tub(g, 66, 110, 7, 3, WATER); for (let j = 0; j < Math.round(7 * fill); j++) R(g, 61 + j * 1.6, 109 + (j % 2), 2, 1, j % 2 ? SHELL[1][0] : SHELL[1][1]); return; }
    if (lv === 3) {
      tank(g, 4, 100, 36, 16, [SHELL[0], SHELL[3], SHELL[4]], t, o({ bubbles: true }));
      tank(g, 44, 102, 32, 14, [SHELL[1], SHELL[2]], t, o({ bubbles: true, old: 0 }));
      R(g, 78, 110, 5, 5, '#3a3a44'); R(g, 79, 111, 3, 1, '#7fd08f'); R(g, 80, 104, 1, 6, '#2b2b33');           // máy sục khí
      return;
    }
    // dãy bể có đèn: ba bể trên kệ, đèn xanh trên nắp, thẻ giá
    R(g, 2, 96, 80, 2, IRON[1]); R(g, 2, 96, 80, 1, IRON[3]);
    tank(g, 3, 99, 24, 15, [SHELL[0], SHELL[4]], t, o({ bubbles: true, light: true, tag: true }));
    tank(g, 30, 99, 24, 15, [SHELL[3], SHELL[2]], t, o({ bubbles: true, light: true, tag: true, old: 0 }));
    tank(g, 57, 99, 24, 15, [SHELL[1], SHELL[0]], t, o({ bubbles: true, light: true, tag: true }));
    for (const x of [3, 30, 57]) { R(g, x, 97, 24, 2, '#2a3a44'); R(g, x + 2, 98, 20, 1, '#8ad8f0'); }
  }

  function cover(g) {
    const c = CART;
    R(g, c.x - 3, c.y - 10, c.w + 6, c.h + c.side + 12, TARP[0]); R(g, c.x - 2, c.y - 9, c.w + 4, c.h + c.side + 10, TARP[2]);
    for (let x = c.x; x < c.x + c.w; x += 7) R(g, x, c.y - 9, 2, c.h + c.side + 10, TARP[1]);
    R(g, c.x - 2, c.y - 9, c.w + 4, 2, TARP[3]); R(g, c.x + 4, c.y - 7, 14, 1, TARP[4]);
    R(g, c.x - 3, c.y + c.h + 4, c.w + 6, 1, '#d8c890');
  }

  // ---------- Bàn ghế (Bàn ghế cấp 0–4), chén chấm (Chén chấm cấp 0–3) ----------
  // cấp 0–1 bàn nhựa xanh · 2–3 bàn inox · 4 bàn gỗ
  function tableStyle(L) { const v = lvOf(L, 'banghe'); return v >= 4 ? 'go' : v >= 2 ? 'inox' : 'nhua'; }
  function table(g, x, y, L) {
    const k = K(), st = tableStyle(L);
    if (st === 'go') {
      k.slab(g, x - 13, y - 7, 26, 13, 4, WOOD, { legs: 2, grain: true });
      for (let yy = y - 4; yy < y + 5; yy += 3) R(g, x - 12, yy, 24, 1, WOOD[5]);
      R(g, x - 10, y - 6, 6, 1, WOOD[4]);
    } else if (st === 'inox') {
      k.slab(g, x - 12, y - 7, 24, 13, 3, INOX, { legs: 2 });
      R(g, x - 10, y - 5, 20, 9, INOX[3]); R(g, x - 10, y - 5, 20, 1, INOX[4]); R(g, x + 9, y - 4, 1, 8, INOX[2]);
      R(g, x - 8, y - 4, 7, 1, '#ffffff'); R(g, x + 2, y + 2, 5, 1, '#ffffff');
    } else {
      k.slab(g, x - 12, y - 7, 24, 13, 3, BLUE, { legs: 2 });
      R(g, x - 10, y - 5, 20, 9, BLUE[3]); R(g, x - 10, y - 5, 20, 1, BLUE[4]); R(g, x - 10, y - 5, 1, 9, BLUE[4]);
      R(g, x - 10, y + 3, 20, 1, BLUE[2]); R(g, x + 9, y - 4, 1, 8, BLUE[2]);
      R(g, x - 8, y - 4, 5, 1, '#ffffff'); R(g, x - 9, y - 3, 1, 2, '#ffffff');
      for (let i = -6; i < 9; i += 5) R(g, x + i, y + 7, 2, 1, BLUE[1]);
    }
    cham(g, x + 7, y - 4, lvOf(L, 'cham'));
  }
  // Chén chấm góc bàn: cấp 0 muối tiêu chanh · 1 + muối ớt xanh · 2 + nước chấm nâu · 3 khay ba chén riêng
  function cham(g, x, y, lv) {
    const bowl = (bx, c, d) => { R(g, bx - 1, y, 4, 3, '#a8aeb6'); R(g, bx, y, 2, 2, '#ffffff'); R(g, bx, y + 1, 2, 1, c); if (d) R(g, bx + 1, y + 1, 1, 1, d); };
    if (lv >= 3) { R(g, x - 3, y - 1, 9, 5, WOOD[1]); R(g, x - 3, y - 1, 9, 1, WOOD[3]); }
    bowl(x, '#e8e4dc', '#5aa04a');                                                             // muối tiêu + lát chanh
    if (lv >= 1) bowl(x + 3, '#7cc06a', '#2f7a3c');
    if (lv >= 2) bowl(x - 3, '#8a4a22', '#c8743a');
  }
  // Ô dù trên bàn inox (Bàn ghế cấp 3): tán sọc tròn nhìn xéo, cán xuống giữa bàn
  const UMB = [['#c8443a', '#f6efe6'], ['#2f7a4c', '#f6efe6'], ['#3d6fa8', '#f6efe6'], ['#e8a03a', '#f6efe6']];
  function umbrella(g, x, y, i) {
    const [a, b] = UMB[i % UMB.length], cy = y - 40;
    R(g, x, cy + 4, 1, 36, '#5a5e64'); R(g, x + 1, cy + 4, 1, 36, '#8a9098');
    for (let yy = -6; yy <= 6; yy++) {
      const w = Math.round(17 * Math.sqrt(Math.max(0, 1 - (yy * yy) / 40)));
      for (let xx = -w; xx < w; xx++) {
        const seg = Math.floor((Math.atan2(yy * 2.6, xx) + Math.PI) / (Math.PI / 4)) % 2;
        R(g, x + xx, cy + yy, 1, 1, yy < -3 ? (seg ? shade(a, 0.25) : '#ffffff') : yy > 3 ? (seg ? shade(a, -0.25) : shade(b, -0.15)) : seg ? a : b);
      }
    }
    for (let xx = -16; xx < 17; xx += 4) R(g, x + xx, cy + 5 + (Math.abs(xx) < 10 ? 1 : 0), 2, 1, shade(a, -0.4));   // diềm
    R(g, x - 1, cy - 7, 3, 2, shade(a, -0.4));
  }
  // Ghế: nhựa (đỏ / xanh) hoặc đôn gỗ (Bàn ghế cấp 4)
  function stool(g, x, y, P = RED, L) {
    x = Math.round(x); y = Math.round(y);
    if (tableStyle(L) === 'go') {
      K().shadow(g, x - 4, y + 5, 9);
      R(g, x - 4, y - 2, 9, 8, WOOD[0]); R(g, x - 3, y + 1, 7, 4, WOOD[1]); R(g, x - 3, y + 1, 2, 4, WOOD[2]);
      ell(g, x, y - 1, 4, 2, WOOD[3]); R(g, x - 2, y - 2, 3, 1, WOOD[4]); R(g, x, y - 1, 2, 1, WOOD[5]);          // mặt gỗ vân tròn
      return;
    }
    K().shadow(g, x - 4, y + 5, 9);
    R(g, x - 4, y + 1, 9, 5, P[0]); R(g, x - 3, y + 2, 7, 3, P[1]); R(g, x - 3, y + 2, 1, 3, P[2]);
    R(g, x - 3, y + 5, 1, 1, P[0]); R(g, x + 3, y + 5, 1, 1, P[0]);
    R(g, x - 3, y - 3, 7, 1, P[0]); R(g, x - 4, y - 2, 9, 3, P[0]); R(g, x - 3, y + 1, 7, 1, P[0]);
    R(g, x - 3, y - 2, 7, 3, P[3]); R(g, x - 2, y - 2, 5, 1, P[4]); R(g, x - 3, y - 1, 1, 1, P[4]);
    R(g, x + 2, y, 1, 1, P[2]); R(g, x - 2, y, 4, 1, P[2]);
    R(g, x, y - 1, 1, 1, P[1]);
  }
  function sit(g, look, x, y, dir, mood, frame = 0) {
    const S = DTC.Sprites, cv = S.get(look, dir, frame, mood), keep = 26, X = Math.round(x), Y = Math.round(y);
    g.drawImage(cv, 0, 0, cv.width, keep, X - S.ox, Y - 2 - keep, cv.width, keep);
    if (dir === 'down') { R(g, X - 3, Y - 1, 2, 1, '#3a2a22'); R(g, X + 1, Y - 1, 2, 1, '#3a2a22'); }
    else if (dir === 'left' || dir === 'right') R(g, X + (dir === 'left' ? -5 : 3), Y - 1, 2, 1, '#3a2a22');
  }
  // Dĩa ốc: vành sứ, đống đồ ăn có sáng tối, rau, ớt; k 0 đầy → 1 hết. Lẩu (it.pot) vẽ nồi
  const FOOD = {
    '#c8743a': ['#6a3a1c', '#a8582a', '#c8743a', '#e8a060'],
    '#f2c84a': ['#a8781a', '#d8a82a', '#f2c84a', '#fff09a'],
    '#e8dcc0': ['#8a7a5a', '#c8b890', '#e8dcc0', '#fffaf0'],
    '#a8302a': ['#4a1410', '#7a2a1a', '#a8302a', '#d8604a'],      // sò huyết rang me
    '#d8a050': ['#6a4a1a', '#a87a3a', '#d8a050', '#f4d090'],      // hột vịt lộn
    '#5a3a2a': ['#2a1a12', '#3a2a1c', '#5a3a2a', '#8a6a4a'],      // ốc len
    '#e8603a': ['#7a2a14', '#c0482a', '#e8603a', '#ffa07a'],      // càng ghẹ
    '#f0d8b0': ['#8a6a4a', '#d8b890', '#f0d8b0', '#fff4dc'],      // sò điệp nướng
    '#e0b860': ['#7a5a1a', '#b8902a', '#e0b860', '#fff0a0'],      // móng tay bơ tỏi
  };
  function plate(g, x, y, it, k = 0) {
    x = Math.round(x); y = Math.round(y);
    if (it.pot) return pot(g, x, y, k);
    const F = FOOD[it.color] || ['#5a3a22', '#8a5a3a', it.color, '#ffffff'];
    R(g, x - 4, y - 2, 9, 1, '#8a929c'); R(g, x - 5, y - 1, 11, 3, '#8a929c'); R(g, x - 4, y + 2, 9, 1, '#8a929c');
    R(g, x - 4, y - 1, 9, 3, '#f4f6f8'); R(g, x - 3, y - 1, 7, 1, '#ffffff'); R(g, x - 4, y + 1, 9, 1, '#d8dde3');
    if (k >= 1) { R(g, x - 2, y, 4, 1, F[1]); R(g, x + 2, y - 1, 1, 1, '#4f9e4a'); return; }
    const n = Math.max(1, Math.round((1 - k) * 4));
    const pile = [[-2, -1], [0, -1], [-1, -2], [1, -2]].slice(0, n);
    for (const [dx, dy] of pile) { R(g, x + dx, y + dy, 2, 2, F[1]); R(g, x + dx, y + dy, 2, 1, F[2]); }
    if (n >= 3) { R(g, x - 1, y - 2, 1, 1, F[3]); R(g, x + 2, y - 1, 1, 1, F[3]); }
    if (it.shell && n >= 2) R(g, x - 3, y, 1, 1, it.shell);
    R(g, x + 3, y, 1, 1, '#4f9e4a'); if (n >= 4) R(g, x + 1, y - 3, 1, 1, '#e5534b');
  }
  // Nồi lẩu ốc trên bếp mini: nồi inox, nước lẩu đỏ cam, ốc nổi, hơi nóng
  function pot(g, x, y, k) {
    R(g, x - 5, y + 1, 11, 3, BLK[1]); R(g, x - 5, y + 1, 11, 1, BLK[3]);
    R(g, x - 6, y - 4, 13, 6, INOX[0]); R(g, x - 5, y - 4, 11, 5, INOX[2]); R(g, x - 5, y - 1, 11, 2, INOX[1]); R(g, x - 5, y - 4, 2, 4, INOX[3]);
    R(g, x - 4, y - 4, 9, 2, k >= 1 ? '#a8582a' : '#d8603a'); R(g, x - 3, y - 4, 4, 1, '#f08a5a');
    if (k < 0.8) { R(g, x - 3, y - 3, 1, 1, '#5a3a2a'); R(g, x + 1, y - 4, 1, 1, '#4f9e4a'); R(g, x + 3, y - 3, 1, 1, '#e8dcc0'); }
    R(g, x - 8, y - 3, 2, 1, INOX[0]); R(g, x + 7, y - 3, 2, 1, INOX[0]);
    const t = performance.now() / 1000;
    if (k < 1) for (let i = 0; i < 2; i++) { const p = (t * 0.8 + i * 0.5) % 1; g.globalAlpha = (1 - p) * 0.6; R(g, x - 2 + i * 4, y - 6 - Math.round(p * 7), 1, 2, '#ffffff'); g.globalAlpha = 1; }
  }
  // Lon bia, nước ngọt trên bàn (Thùng đá cấp 1+)
  function cans(g, x, y, n) {
    for (let i = 0; i < Math.min(5, n); i++) {
      const cx = x + i * 3, cc = [['#2f7a3c', '#7cc06a'], ['#c8443a', '#f49080'], ['#d8dde3', '#ffffff']][i % 3];
      R(g, cx, y, 2, 4, cc[0]); R(g, cx, y, 1, 3, cc[1]); R(g, cx, y - 1, 2, 1, '#aeb7c0');
    }
  }
  function shells(g, x, y, n) {
    R(g, x - 3, y - 2, 6, 4, '#d8dde3'); R(g, x - 2, y - 2, 4, 1, '#f4f6f8');
    for (let i = 0; i < n + 2; i++) { const a = hash(x + i * 3.7), b = hash(y + i * 5.3); R(g, x - 4 + Math.floor(a * 9), y - 3 + Math.floor(b * 6), 2, 1, i % 3 ? '#7a4a2a' : '#e8d8b8'); }
    if (n >= 3) { R(g, x - 9, y - 1, 3, 3, '#f4f4f0'); R(g, x - 8, y, 1, 1, '#d8dcd6'); }
  }
  function ground(g, x, y, kind) {
    x = Math.round(x); y = Math.round(y);
    if (kind === 0) { R(g, x, y, 4, 2, '#5a3a1c'); R(g, x + 1, y - 1, 2, 1, '#8a5a32'); R(g, x + 1, y, 1, 1, '#c8904a'); }
    else if (kind === 1) { R(g, x, y, 4, 2, '#b8aa8c'); R(g, x, y, 3, 1, '#f4ecd8'); R(g, x + 1, y, 1, 1, '#ffffff'); }
    else if (kind === 2) { R(g, x, y, 5, 2, '#a88a3a'); R(g, x, y, 5, 1, '#e8c860'); R(g, x + 1, y, 1, 1, '#fff09a'); }
    else { R(g, x, y - 1, 3, 3, '#c8ccd0'); R(g, x, y - 1, 2, 2, '#ffffff'); }
  }
  function readyPlates(g, list, t) {
    const x0 = CART.x + CART.w + 6, y0 = CART.y + 16;
    list.slice(0, 4).forEach((it, i) => plate(g, x0 + (i % 2) * 2, y0 - i * 3, it, 0));
    if (list.length) {
      for (let i = 0; i < 3; i++) {
        const p = (t * 0.8 + i * 0.33) % 1;
        g.globalAlpha = (1 - p) * 0.6; R(g, x0 - 2 + i * 3 + Math.round(Math.sin(t * 3 + i) * 1), y0 - 6 - Math.min(3, list.length) * 3 - Math.round(p * 8), 1, 2, '#ffffff'); g.globalAlpha = 1;
      }
    }
  }
  function stack(g, L) {
    for (let i = 0; i < 6; i++) stool(g, 92, 74 - i * 3, i % 2 ? BLUE : RED, L);
    const P = tableStyle(L) === 'go' ? WOOD : tableStyle(L) === 'inox' ? INOX : BLUE;
    for (let i = 0; i < 3; i++) { R(g, 106 + i * 2, 50, 2, 24, P[0]); R(g, 107 + i * 2, 51, 1, 22, P[2]); }
  }

  // ---------- Dây đèn (Đèn cấp 0–2; 3–4 thêm neon) ----------
  // Cấp 0: một dây bóng tròn dọc mặt tiền Trọ Xanh. Từ cấp 1: dây dài hết vỉa hè + ba dây kéo xéo ra cột tre sát bó vỉa
  const STR0 = [{ a: [78, 38], b: [284, 38], sag: 5, step: 34 }];
  const STR1 = [
    { a: [78, 38], b: [404, 38], sag: 6, step: 16 },
    { a: [84, 40], b: [104, 120], sag: 6, step: 16 },
    { a: [196, 40], b: [264, 120], sag: 8, step: 16 },
    { a: [300, 40], b: [364, 120], sag: 8, step: 16 },
  ];
  const POLES = [[104, 148], [264, 148], [364, 148]];
  const strOf = lv => (lv >= 1 ? STR1 : STR0);
  const ptsCache = {};
  function bulbPts(lv) {
    const key = lv >= 1 ? 1 : 0;
    if (ptsCache[key]) return ptsCache[key];
    const out = [];
    for (const s of strOf(key)) {
      const len = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), n = Math.floor(len / s.step);
      for (let i = 1; i < n; i++) { const k = i / n; out.push([s.a[0] + (s.b[0] - s.a[0]) * k, s.a[1] + (s.b[1] - s.a[1]) * k + Math.sin(k * Math.PI) * s.sag + 3]); }
    }
    return (ptsCache[key] = out);
  }
  function poles(g, lv = 1) {
    if (lv < 1) return;
    for (const [x, y] of POLES) {
      K().shadow(g, x - 3, y, 7);
      R(g, x - 1, y - 30, 3, 30, '#6a4a22'); R(g, x, y - 30, 1, 30, '#b8945a'); R(g, x - 1, y - 30, 1, 30, '#8a6a3a');
      for (let j = y - 26; j < y; j += 7) R(g, x - 1, j, 3, 1, '#5a3a18');
      R(g, x - 3, y - 1, 7, 2, '#5a4a3a');
    }
  }
  //   dim (Bước 5): cúp điện ban đêm, bóng tắt chìm vào bóng tối (0..1)
  //   hide [x0, y0, x1, y1]: chỗ dây đi sau lưng đồ đặt thêm (TV bóng đá), không vẽ dây / bóng trong khung đó
  function bulbs(g, t, lit, lv = 1, dim = 0, hide = null) {
    const P = bulbPts(lv), dk = dim > 0.3, hid = (x, y) => hide && x >= hide[0] - 4 && x <= hide[2] + 4 && y >= hide[1] - 9 && y <= hide[3] + 2;
    g.fillStyle = '#2b2b33';
    for (const s of strOf(lv)) {
      const len = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), n = Math.ceil(len / 2);
      for (let i = 0; i <= n; i++) { const k = i / n, px = Math.round(s.a[0] + (s.b[0] - s.a[0]) * k), py = Math.round(s.a[1] + (s.b[1] - s.a[1]) * k + Math.sin(k * Math.PI) * s.sag); if (!(hide && px >= hide[0] && px <= hide[2] && py >= hide[1] && py <= hide[3])) g.fillRect(px, py, 1, 1); }
    }
    P.forEach(([x, y], i) => {
      if (hid(x, y)) return;
      const on = lit && !(Math.floor(t * 3 + i * 7) % 23 === 0);
      if (lv >= 2 && i % 3 === 1) {                                          // đèn lồng đỏ: chóp vàng, thân đỏ có gân, tua
        x = Math.round(x); y = Math.round(y);
        R(g, x - 1, y - 2, 3, 1, '#c8a040');
        R(g, x - 3, y - 1, 7, 6, dk ? '#2a0e0c' : '#5a1a14'); R(g, x - 2, y - 1, 5, 6, on ? '#f0503a' : dk ? '#5a1e1a' : '#b8302a'); R(g, x - 3, y, 1, 4, on ? '#d8402a' : dk ? '#4a1814' : '#8a2a20');
        R(g, x - 1, y, 1, 4, on ? '#ffb08a' : dk ? '#6a2a22' : '#d85a4a'); R(g, x + 1, y - 1, 1, 6, on ? '#c8302a' : dk ? '#3a1210' : '#8a2020');
        R(g, x - 2, y + 5, 5, 1, '#c8a040'); R(g, x, y + 6, 1, 2, '#e8c04a');
        return;
      }
      R(g, x - 1, y - 2, 3, 1, '#3a3a40');
      const warm = lv === 0;
      R(g, x - 1, y - 1, 3, 3, on ? (warm ? '#ffd58a' : '#ffe9a0') : dk ? '#4e4c4a' : '#d8d4c4'); R(g, x, y - 1, 1, 1, on ? '#ffffff' : dk ? '#6a6862' : '#f0ece0');
    });
  }
  // Phủ tối buổi tối: chừa vùng sáng quanh bóng đèn, bếp, lò, tủ bia, bể có đèn, neon
  let maskCv = null, maskKey = '';
  //   extra: [[x, y]] chỗ sáng thêm (Bước 4: đèn sạc trên bàn dưới lòng hẻm)
  function night(g, d, lit, t, L, extra = [], candles = null) {
    if (d <= 0.02) return;
    const dl = lvOf(L, 'den'), P = bulbPts(dl);
    if (candles) { nightCandles(g, d, t, candles); return; }   // Bước 5: mất điện, chỉ còn nến
    const key = Math.round(d * 20) + '|' + lit + '|' + KEYS.concat(['be']).map(k => lvOf(L, k)).join('') + '|' + extra.map(e => e.join(',')).join(';');
    if (!maskCv || maskKey !== key) {
      maskKey = key;
      maskCv = maskCv || document.createElement('canvas'); maskCv.width = W; maskCv.height = BOT - TOP;
      const m = maskCv.getContext('2d');
      m.clearRect(0, 0, W, BOT - TOP);
      m.fillStyle = 'rgba(14, 18, 44, ' + (0.62 * d).toFixed(3) + ')'; m.fillRect(0, 0, W, BOT - TOP);
      if (lit) {
        m.globalCompositeOperation = 'destination-out';
        const hole = (x, y, r, a, sy = 1) => { m.fillStyle = 'rgba(0,0,0,' + a + ')'; for (let yy = -r; yy <= r; yy++) { const w = Math.round(Math.sqrt(r * r - yy * yy)); if (w) m.fillRect(Math.round(x - w), Math.round(y - TOP + yy * sy), w * 2, Math.max(1, Math.round(sy))); } };
        const k0 = dl === 0 ? 0.75 : 1;
        for (const [x, y] of P) { if (y < WALL_Y) { hole(x, y + 4, 7, 0.2 * k0, 0.8); continue; } hole(x, y + 12, 18, 0.16, 0.7); hole(x, y + 9, 10, 0.24, 0.7); hole(x, y + 5, 4, 0.3); }
        for (const [x, y] of P) if (y < WALL_Y) hole(x, WALL_Y + 22, dl === 0 ? 20 : 16, 0.12 * k0, 0.6);
        hole(40, 40, 30, 0.22, 0.8); hole(40, 52, 18, 0.25, 0.8);
        if (lvOf(L, 'lo')) hole(LO.x + 14, LO.y + 8, 12, 0.22, 0.7);
        if (lvOf(L, 'da') >= 2) hole(DA.x + 10, DA.y + 20, 14, 0.22, 0.9);
        if (lvOf(L, 'be') >= 4) { hole(42, 108, 34, 0.18, 0.5); hole(42, 106, 22, 0.2, 0.5); }
        if (dl >= 3) { hole(NEON.x + NEON.w / 2, NEON.y + 8, 34, 0.18, 0.6); hole(NEON.x + NEON.w / 2, WALL_Y + 10, 30, 0.12, 0.5); }
        if (lvOf(L, 'loa') >= 3) hole(213, -3, 16, 0.2, 0.7);
        for (const [x, y] of extra) { hole(x, y + 2, 24, 0.14, 0.6); hole(x - 4, y - 2, 12, 0.22, 0.7); hole(x - 8, y - 5, 4, 0.3); }
        m.globalCompositeOperation = 'source-over';
      }
    }
    g.drawImage(maskCv, 0, TOP);
    if (!lit) return;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const [x, y] of P) { g.fillStyle = 'rgba(70, 48, 12, ' + (0.35 * d).toFixed(3) + ')'; g.fillRect(Math.round(x) - 3, Math.round(y) - 3, 7, 7); }
    const fl = 0.3 + 0.1 * Math.sin(t * 13);
    g.fillStyle = 'rgba(90, 40, 10, ' + (fl * d).toFixed(3) + ')'; g.fillRect(CART.x + 34, CART.y - 4, 26, 14);
    if (dl >= 3) { g.fillStyle = 'rgba(90, 20, 60, ' + (0.4 * d).toFixed(3) + ')'; g.fillRect(NEON.x - 4, NEON.y - 4, NEON.w + 8, NEON.h + 8); }
    if (lvOf(L, 'be') >= 4) { g.fillStyle = 'rgba(20, 60, 90, ' + (0.35 * d).toFixed(3) + ')'; g.fillRect(2, 98, 80, 18); }
    g.restore();
  }
  // Mưa: hạt mưa xéo; chỗ có mái che (theo cấp bạt) thì không rơi, mép mái nhỏ giọt
  function rain(g, t, lv) {
    const cover = lv >= 4 ? CURB_Y : lv === 3 ? 50 : lv === 2 ? 46 : 0;
    g.fillStyle = 'rgba(200, 220, 240, 0.55)';
    for (let i = 0; i < 160; i++) {
      const x = (hash(i * 1.7) * (W + 40) + t * 30) % (W + 40) - 20, y = TOP + ((hash(i * 3.3) * (BOT - TOP) + t * 220) % (BOT - TOP));
      if (y < cover && !(lv === 1 && x > 104)) continue;
      if (lv === 1 && x < 104 && y < 62) continue;
      g.fillRect(Math.round(x), Math.round(y), 1, 3);
    }
    if (lv >= 4) for (let x = 2; x < W; x += 9) { const p = (t * 1.6 + hash(x)) % 1; R(g, x, CURB_Y - 4 + Math.round(p * 8), 1, 2, 'rgba(210,230,245,0.7)'); }
  }

  // ---------- Xe máy chạy ngang lòng hẻm ----------
  function moto(g, x, y, dir, c, rider) {
    x = Math.round(x); y = Math.round(y);
    const f = dir === 'right' ? 1 : -1, M = (dx, dy, w, h, col) => R(g, f > 0 ? x + dx : x - dx - w + 1, y + dy, w, h, col);
    const dk = shade(c, -0.35), lt = shade(c, 0.3);
    K().shadow(g, x - 13, y + 1, 27);
    for (const wx of [-10, 8]) {
      M(wx - 2, -7, 5, 1, '#1c1c22'); M(wx - 3, -6, 7, 5, '#1c1c22'); M(wx - 2, -1, 5, 1, '#1c1c22');
      M(wx - 1, -5, 3, 3, '#6a6a76'); M(wx, -4, 1, 1, '#c8ccd4');
    }
    M(-13, -5, 5, 1, '#9aa3ad'); M(-13, -4, 4, 1, '#6a7078');
    M(-12, -10, 9, 4, c); M(-12, -10, 9, 1, lt); M(-12, -7, 9, 1, dk);
    M(-4, -6, 9, 2, '#2b2b33');
    M(4, -13, 4, 8, c); M(4, -13, 1, 8, lt); M(7, -12, 1, 7, dk);
    M(5, -15, 2, 2, '#9aa3ad'); M(3, -16, 6, 1, '#3a3a44'); M(8, -16, 1, 1, '#1c1c22');
    M(8, -12, 2, 2, DTC.Clock.night > 0.5 ? '#fff4c2' : '#e8e4dc');
    M(-13, -9, 1, 2, '#e5534b');
    M(-11, -12, 10, 2, '#24242c'); M(-10, -12, 8, 1, '#3a3a44');
    if (DTC.Clock.night > 0.5) { g.globalAlpha = 0.35; M(10, -13, 10, 4, '#fff4c2'); g.globalAlpha = 1; }
    if (rider) {
      const S = DTC.Sprites, cv = S.get(rider, dir, 0, 'binh'), keep = 23, X = x - 4 * f;
      g.drawImage(cv, 0, 0, cv.width, keep, X - S.ox, y - 11 - keep, cv.width, keep);
      M(-6, -6, 3, 4, '#3a3a44'); M(-3, -4, 2, 2, '#24242c');
    }
  }

  // ---------- Hình nhỏ cho bảng nâng cấp ----------
  // Vẽ món id ở cấp lv lên canvas riêng (cắt từ cảnh vẽ ở cấp đó); có cache
  const PV = {
    banghe: [86, 52, 56, 44], bat: [0, 10, 104, 62], bep: [6, 20, 74, 60], be: [0, 90, 86, 36], den: [290, -16, 100, 56],
    da: [254, 22, 58, 46], lo: [76, 24, 54, 46], cham: [98, 68, 32, 24], loa: [166, -14, 64, 80], xe: [312, 30, 52, 42],
  };
  // vài cấp cần khung cắt riêng: đèn dây nằm trên dãy bàn, đài cũ nằm trên tủ kính xe đẩy
  const PVX = { den: { 0: [92, 28, 104, 70], 1: [92, 28, 104, 70], 2: [92, 28, 104, 70] }, loa: { 0: [4, 34, 76, 50] } };
  const pvCache = {};
  function preview(id, lv) {
    const key = id + lv;
    if (pvCache[key]) return pvCache[key];
    const [x0, y0, w, h] = PVX[id] && PVX[id][lv] || PV[id], L = { [id]: lv };
    const full = document.createElement('canvas'); full.width = W; full.height = BOT - TOP;
    const g = full.getContext('2d'); g.imageSmoothingEnabled = false;
    g.translate(0, -TOP);
    const t = 1.3;
    if (id === 'banghe' || id === 'cham') {
      R(g, x0, y0, w, h, '#c4745a');
      const bx = id === 'cham' ? 112 : 114, by = id === 'cham' ? 82 : 82, LL = id === 'cham' ? { cham: lv } : { banghe: lv };
      if (id === 'banghe') { stool(g, bx - 15, by + 5, RED, LL); stool(g, bx + 15, by + 5, BLUE, LL); stool(g, bx - 5, by - 7, RED, LL); }
      table(g, bx, by, LL);
      if (id === 'banghe') stool(g, bx + 6, by + 15, RED, LL);
      if (id === 'banghe' && lv === 3) umbrella(g, bx, by, 0);
    } else if (id === 'den') {
      g.drawImage(room('', {}), 0, TOP);
      g.fillStyle = 'rgba(16, 20, 48, 0.5)'; g.fillRect(0, TOP, W, BOT - TOP);    // tối lại cho thấy đèn sáng
      if (lv >= 3) { neonBox(g, lv); neonLive(g, t, lv, true); }
      poles(g, lv);
      for (const [x, y] of bulbPts(lv)) for (let r = 7; r >= 3; r -= 2) { g.fillStyle = 'rgba(255, 210, 130, 0.12)'; for (let yy = -r; yy <= r; yy++) { const w = Math.round(Math.sqrt(r * r - yy * yy)); g.fillRect(Math.round(x - w), Math.round(y + 1 + yy), w * 2, 1); } }
      bulbs(g, t, true, lv);
    } else if (id === 'be') {
      R(g, x0, y0, w, h, '#c4745a');
      basins(g, t, lv);
    } else if (id === 'xe') {
      g.drawImage(room('', {}), 0, TOP);
      xeParked(g, lv);
    } else {
      g.drawImage(room('', L), 0, TOP);
      if (id === 'bep') cartLive(g, t, true, true, lv);
      if (id === 'lo') loLive(g, t, lv, true);
      if (id === 'da') daLive(g, t, lv, 0);
      if (id === 'loa') loaLive(g, t, lv, true);
    }
    roomKey = '';                                                               // cảnh vẽ lại theo cấp thật ở khung sau
    const out = document.createElement('canvas'); out.width = w; out.height = h;
    out.getContext('2d').drawImage(full, x0, y0 - TOP, w, h, 0, 0, w, h);
    return (pvCache[key] = out);
  }

  // ---------- Quán nhỏ trên cảnh hẻm (nhìn ngang) ----------
  //   x: mép trái vùng quán, gy: mặt vỉa hè, w: bề ngang. o: { setup, lit, t, busy 0..1, chu, people, seed, L (cấp) }
  function outside(g, x, gy, w, o) {
    const t = o.t || 0, L = o.L || {};
    if (!o.setup) {
      R(g, x + 2, gy - 13, 24, 13, TARP[1]); R(g, x + 2, gy - 13, 24, 2, TARP[3]); for (let i = 0; i < 4; i++) R(g, x + 4 + i * 6, gy - 11, 1, 11, TARP[0]);
      R(g, x + 4, gy - 1, 3, 2, BLK[0]); R(g, x + 20, gy - 1, 3, 2, BLK[0]);
      for (let i = 0; i < 5; i++) { R(g, x + 30, gy - 4 - i * 2, 7, 2, i % 2 ? BLUE[2] : RED[2]); R(g, x + 30, gy - 4 - i * 2, 7, 1, i % 2 ? BLUE[3] : RED[3]); }
      return;
    }
    const bat = lvOf(L, 'bat'), bg = lvOf(L, 'banghe'), dl = lvOf(L, 'den');
    // bạt / mái che phía trên
    if (bat >= 2) {
      const ay = gy - 40, cols = bat >= 4 ? [TARP[2], TARP[1]] : bat === 3 ? [RED[2], '#f6efe6'] : [TARP[2], '#eef4f8'];
      for (let i = 0; i < w; i += 6) { R(g, x + i, ay, 3, 5, cols[0]); R(g, x + i + 3, ay, 3, 5, cols[1]); }
      R(g, x, ay - 1, w, 1, bat >= 4 ? IRON[1] : RED[0]);
      if (bat >= 4) for (const px of [x + 1, x + w - 3]) R(g, px, ay, 2, 40, IRON[2]);
    } else if (bat === 1) { R(g, x, gy - 38, 30, 4, TARP[2]); R(g, x, gy - 38, 30, 1, TARP[3]); }
    // dây đèn từ tường ra cột tre
    const px = x + w - 4;
    R(g, px, gy - 30, 2, 30, '#8a6a3a'); R(g, px, gy - 30, 1, 30, '#b8945a');
    for (let i = 0; i <= 16; i++) {
      const k = i / 16, bx = x + 4 + (px - x - 4) * k, by = gy - 34 + Math.sin(k * Math.PI) * 5;
      R(g, bx, by, 1, 1, '#2b2b33');
      if (i % 3 === 1) {
        if (dl >= 2 && i % 6 === 4) { R(g, bx - 1, by + 1, 3, 4, o.lit ? '#f0503a' : '#b8302a'); R(g, bx, by + 5, 1, 1, '#e8c04a'); }
        else { R(g, bx - 1, by + 1, 3, 3, o.lit ? '#ffe9a0' : '#d8d4c4'); if (o.lit) R(g, bx, by + 1, 1, 1, '#ffffff'); }
      }
    }
    if (dl >= 3) {                                                            // bảng neon nhỏ
      const nx = x + w - 34, ny = gy - 50;
      R(g, nx - 1, ny - 1, 28, 9, '#14101a'); R(g, nx, ny, 26, 7, '#2a1a2e');
      g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = o.lit ? '#ffb0d8' : '#7a4a6a'; g.fillText('ỐC CHÚ HAI', nx + 13, ny + 5.5);
    }
    if (o.chu) DTC.Sprites.draw(g, o.chu, x + 13, gy - 5, 'down', 0, 'vui');
    R(g, x + 1, gy - 15, 26, 15, INOX[0]); R(g, x + 2, gy - 14, 24, 13, INOX[2]); R(g, x + 2, gy - 14, 24, 1, INOX[4]);
    R(g, x + 3, gy - 22, 12, 8, '#5a6a72'); R(g, x + 4, gy - 21, 10, 6, '#cfe6ee'); for (let i = 0; i < 3; i++) R(g, x + 5 + i * 3, gy - 18, 2, 2, ['#8a5a3a', '#e8d8b8', '#4a3a2a'][i]);
    R(g, x + 17, gy - 17, 8, 3, BLK[1]); R(g, x + 16, gy - 18, 10, 1, BLK[3]);
    const f = Math.floor(t * 10) % 2; R(g, x + 19, gy - 15, 4, 1, f ? '#3a6aff' : '#8ab0ff');
    for (let i = 0; i < 3; i++) { const p = (t * 0.6 + i * 0.33) % 1; g.globalAlpha = (1 - p) * 0.5; R(g, x + 20 + Math.sin(t * 2 + i) * 2, gy - 20 - p * 18, 3, 2, '#f4f4f0'); g.globalAlpha = 1; }
    R(g, x + 3, gy, 3, 2, BLK[0]); R(g, x + 21, gy, 3, 2, BLK[0]);
    // bàn ghế + khách (theo độ đông và số bàn)
    const P = bg >= 4 ? WOOD : bg >= 2 ? INOX : BLUE;
    const nT = Math.max(2, Math.min(bg >= 2 ? 4 : 3, Math.floor((w - 34) / 22)));
    for (let i = 0; i < nT; i++) {
      const tx = x + 40 + i * 22;
      if (bg === 3) { const [a, b] = UMB[i % UMB.length]; for (let j = -8; j < 8; j++) R(g, tx + j, gy - 24 + Math.round(Math.abs(j) / 4), 1, 2, (j + 8) % 4 < 2 ? a : b); R(g, tx, gy - 22, 1, 16, '#8a9098'); }
      R(g, tx - 7, gy - 6, 15, 2, P[2]); R(g, tx - 7, gy - 6, 15, 1, P[4]); R(g, tx - 6, gy - 4, 1, 4, P[1]); R(g, tx + 6, gy - 4, 1, 4, P[1]);
      R(g, tx - 4, gy - 8, 3, 2, '#f4f6f8'); R(g, tx + 1, gy - 8, 3, 2, '#f4f6f8'); R(g, tx - 3, gy - 9, 1, 1, '#a8703a'); R(g, tx + 2, gy - 9, 1, 1, '#e8d8b8');
      const seed = (o.seed || 0) + i;
      for (const sx of [-10, 10]) {
        if (bg >= 4) { R(g, tx + sx - 2, gy - 3, 5, 3, WOOD[2]); R(g, tx + sx - 2, gy - 3, 5, 1, WOOD[3]); }
        else { R(g, tx + sx - 2, gy - 3, 5, 1, RED[2]); R(g, tx + sx - 2, gy - 2, 1, 2, RED[1]); R(g, tx + sx + 2, gy - 2, 1, 2, RED[1]); }
        if (o.people && hash(seed * 3.1 + sx) < (o.busy || 0)) {
          const look = o.people[Math.floor(hash(seed * 7.3 + sx) * o.people.length)];
          sit(g, look, tx + sx, gy - 1, sx < 0 ? 'right' : 'left', 'vui');
        }
      }
    }
  }

  // ---------- Bước 4: lấn hẻm (nón giao thông, đèn sạc trên bàn dưới hẻm), cuốn sổ ghi nợ, nốt nhạc karaoke ----------
  // Nón giao thông cam: viền cam sẫm, sáng bên trái, tối bên phải, sọc phản quang trắng giữa thân, đế cao su đen. x giữa, y chân đế.
  const CONE = ['#7a2e10', '#b0481a', '#e8742a', '#ffa64a'];
  function cone(g, x, y) {
    x = Math.round(x); y = Math.round(y);
    K().shadow(g, x - 6, y, 13);
    R(g, x - 6, y - 3, 13, 3, '#1e1e24'); R(g, x - 5, y - 3, 11, 1, '#4a4a52'); R(g, x - 5, y - 2, 11, 1, '#2b2b33');
    const HW = [0, 1, 1, 1, 2, 2, 2, 3, 3, 3];
    for (let i = 0; i < HW.length; i++) {
      const yy = y - 3 - HW.length + i, hw = HW[i], band = i === 5 || i === 6;
      if (!i) { R(g, x, yy, 1, 1, CONE[0]); continue; }
      R(g, x - hw - 1, yy, 1, 1, CONE[0]); R(g, x + hw + 1, yy, 1, 1, CONE[0]);
      R(g, x - hw, yy, hw * 2 + 1, 1, band ? '#f4f1ea' : CONE[2]);
      R(g, x - hw, yy, 1, 1, band ? '#ffffff' : CONE[3]);
      R(g, x + hw, yy, 1, 1, band ? '#c8c4bc' : CONE[1]);
    }
  }
  // Đèn sạc nhỏ đặt góc bàn (bàn dưới hẻm, tối mới sáng): vỏ nhựa trắng ngà, quai xách, kính đèn vàng
  function lantern(g, x, y, lit, t = 0) {
    x = Math.round(x); y = Math.round(y);
    R(g, x - 1, y - 8, 3, 1, '#6a6458'); R(g, x - 2, y - 7, 1, 1, '#6a6458'); R(g, x + 2, y - 7, 1, 1, '#6a6458');   // quai
    R(g, x - 2, y - 6, 5, 7, '#6a6458'); R(g, x - 1, y - 6, 3, 1, '#f4f1ea'); R(g, x - 1, y, 3, 1, '#a8a294');
    R(g, x - 1, y - 5, 3, 5, lit ? '#ffe08a' : '#d8d4c8'); R(g, x - 1, y - 5, 1, 5, lit ? '#fff4c2' : '#eeeae0');
    if (lit) {
      R(g, x, y - 4, 1, 2, '#ffffff');
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(80, 56, 14, ' + (0.32 + 0.04 * Math.sin(t * 5 + x)).toFixed(3) + ')';
      g.fillRect(x - 5, y - 9, 11, 11); g.restore();
    }
  }
  // Cuốn sổ ghi nợ bìa đỏ (nổi lên lúc khách ghi sổ): viền đỏ sẫm, gáy tối, mép giấy ngà bên phải, nhãn trắng
  function book(g, x, y, a = 1) {
    x = Math.round(x) - 5; y = Math.round(y) - 4;
    g.globalAlpha = a;
    R(g, x, y, 10, 8, '#5a1a1a'); R(g, x + 1, y + 1, 8, 6, '#c8302a'); R(g, x + 1, y + 1, 8, 1, '#e8604a'); R(g, x + 1, y + 1, 1, 6, '#8a2020');
    R(g, x + 8, y + 2, 1, 5, '#f4ecd8'); R(g, x + 3, y + 3, 4, 2, '#f4f1ea'); R(g, x + 3, y + 4, 4, 1, '#c8c0b0');
    g.globalAlpha = 1;
  }
  // Nốt nhạc (karaoke): đầu nốt + thân + cờ, viền nâu sẫm cho rõ trên nền tối
  function note(g, x, y, c, a = 1) {
    x = Math.round(x); y = Math.round(y);
    g.globalAlpha = a;
    R(g, x - 1, y + 3, 4, 3, '#3a2a22'); R(g, x + 2, y - 4, 2, 9, '#3a2a22'); R(g, x + 3, y - 4, 3, 3, '#3a2a22');
    R(g, x, y + 4, 2, 1, c); R(g, x, y + 4, 1, 1, '#ffffff'); R(g, x + 2, y - 3, 1, 8, c); R(g, x + 3, y - 3, 2, 1, c);
    g.globalAlpha = 1;
  }

  // ---------- Bước 5: đồ theo tình huống ----------
  // Mất điện: tối hơn đêm thường (0,74), mỗi nến một quầng ấm, lửa bếp gas vẫn sáng. Mặt nạ vẽ lại theo vị trí nến (không theo thời gian), ánh lửa chập chờn vẽ mỗi khung
  let candleCv = null, candleKey = '';
  function nightCandles(g, d, t, pts) {
    const key = Math.round(d * 20) + '|' + pts.map(e => e.join(',')).join(';');
    if (!candleCv || candleKey !== key) {
      candleKey = key;
      candleCv = candleCv || document.createElement('canvas'); candleCv.width = W; candleCv.height = BOT - TOP;
      const m = candleCv.getContext('2d');
      m.clearRect(0, 0, W, BOT - TOP);
      m.fillStyle = 'rgba(8, 10, 30, ' + Math.min(0.84, 0.9 * d).toFixed(3) + ')'; m.fillRect(0, 0, W, BOT - TOP);
      m.globalCompositeOperation = 'destination-out';
      const hole = (x, y, r, a, sy = 1) => { m.fillStyle = 'rgba(0,0,0,' + a + ')'; for (let yy = -r; yy <= r; yy++) { const w = Math.round(Math.sqrt(r * r - yy * yy)); if (w) m.fillRect(Math.round(x - w), Math.round(y - TOP + yy * sy), w * 2, Math.max(1, Math.round(sy))); } };
      for (const [x, y] of pts) { hole(x, y, 20, 0.14, 0.65); hole(x, y - 2, 11, 0.24, 0.7); hole(x, y - 5, 4, 0.32); }
      hole(CART.x + 46, CART.y + 2, 14, 0.2, 0.7);                       // lửa bếp gas
      m.globalCompositeOperation = 'source-over';
    }
    g.drawImage(candleCv, 0, TOP);
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const [x, y] of pts) {
      const f = 0.3 + 0.08 * Math.sin(t * 9 + x * 0.7) + 0.05 * Math.sin(t * 23 + y);
      g.fillStyle = 'rgba(96, 52, 12, ' + (f * d).toFixed(3) + ')'; g.fillRect(Math.round(x) - 5, Math.round(y) - 9, 11, 9);
      g.fillStyle = 'rgba(60, 30, 6, ' + (f * 0.7 * d).toFixed(3) + ')'; g.fillRect(Math.round(x) - 9, Math.round(y) - 6, 19, 8);
    }
    g.restore();
  }
  // Nến cắm trong lon bia cắt đôi: lon nhôm (viền xám sẫm, sáng trái, tối phải, vạch đỏ nhãn), sáp trắng ngà chảy, lửa vàng cam nhảy
  function candle(g, x, y, t) {
    x = Math.round(x); y = Math.round(y);
    R(g, x - 3, y - 4, 6, 5, '#4a5058'); R(g, x - 2, y - 4, 4, 4, '#aeb7c0'); R(g, x - 2, y - 4, 1, 4, '#e8eef2'); R(g, x + 1, y - 4, 1, 4, '#7d8792');
    R(g, x - 2, y - 2, 4, 1, '#c8443a'); R(g, x - 3, y - 5, 6, 1, '#d6dde3');
    R(g, x - 1, y - 9, 2, 5, '#f4ecd8'); R(g, x - 1, y - 9, 1, 5, '#ffffff'); R(g, x + 1, y - 6, 1, 2, '#e8dcc0');   // sáp, giọt chảy
    R(g, x, y - 10, 1, 1, '#3a2a22');                                                                             // tim nến
    const k = Math.sin(t * 11 + x) > 0.3 ? 1 : 0;
    R(g, x - 1 + k, y - 13, 2, 3, '#f08a2a'); R(g, x + k, y - 14, 1, 2, '#ffd166'); R(g, x, y - 12, 1, 1, '#fff6d0');
  }
  // TV 50 inch nhà cô Tư đặt trên bàn nhựa đỏ, dây điện kéo về phía nhà: viền đen bóng, màn hình sân cỏ xanh, cầu thủ chấm nhỏ chạy, logo tỉ số góc trên
  function tv(g, x, y, t) {
    x = Math.round(x); y = Math.round(y);
    const k = K();
    k.slab(g, x - 12, y - 4, 24, 5, 3, RED, { legs: 3 });                    // bàn nhựa đỏ thấp
    R(g, x - 2, y - 8, 4, 4, BLK[1]); R(g, x - 6, y - 5, 12, 1, BLK[2]);     // chân đế
    R(g, x - 17, y - 29, 34, 22, BLK[0]); R(g, x - 16, y - 28, 32, 20, BLK[2]); R(g, x - 16, y - 28, 32, 1, BLK[4]);
    const sx = x - 15, sy = y - 27, sw = 30, sh = 17;
    R(g, sx, sy, sw, sh, '#2f8a3e');
    for (let i = 0; i < 3; i++) R(g, sx, sy + 3 + i * 6, sw, 2, '#37a04a');      // sọc cỏ
    R(g, sx, sy + 8, sw, 1, '#d8f0dc'); R(g, sx + 14, sy, 1, sh, '#d8f0dc');       // vạch giữa sân
    R(g, sx + 12, sy + 6, 5, 1, '#d8f0dc'); R(g, sx + 12, sy + 10, 5, 1, '#d8f0dc'); R(g, sx + 11, sy + 7, 1, 3, '#d8f0dc'); R(g, sx + 17, sy + 7, 1, 3, '#d8f0dc');
    for (let i = 0; i < 6; i++) {                                                // cầu thủ hai đội chạy
      const px = sx + 2 + ((hash(i * 3.7) * 26 + Math.sin(t * (1.1 + i * 0.2) + i) * 6 + 30) % 26), py = sy + 2 + hash(i * 5.3) * 12 + Math.cos(t * 1.4 + i) * 1.5;
      R(g, px, py, 1, 2, i % 2 ? '#e5534b' : '#f4f1ea');
    }
    const bx = sx + 15 + Math.sin(t * 2.3) * 11, by = sy + 8 + Math.sin(t * 3.1) * 5; R(g, bx, by, 1, 1, '#ffffff');
    R(g, sx + 1, sy + 1, 9, 3, '#14141a'); R(g, sx + 2, sy + 2, 3, 1, '#e5534b'); R(g, sx + 6, sy + 2, 3, 1, '#ffd166');   // bảng tỉ số
    g.save(); g.globalCompositeOperation = 'lighter';
    g.fillStyle = 'rgba(30, 70, 40, ' + (0.22 + 0.05 * Math.sin(t * 7)).toFixed(3) + ')'; g.fillRect(x - 24, y - 34, 48, 34);
    g.restore();
    R(g, x + 12, y - 1, 1, 1, '#2b2b33'); R(g, x + 13, y - 2, 8, 1, '#2b2b33'); R(g, x + 21, y - 12, 1, 10, '#2b2b33');   // dây điện về phía tường
  }
  // Xe ốc dạo bán rẻ: thùng inox nhỏ hai bánh, dù cam sọc trắng, thau ốc, bảng vàng "ỐC 25K" chữ đỏ, loa rao nhỏ
  function xeDao(g, x, y, t) {
    x = Math.round(x); y = Math.round(y);
    const k = K();
    k.shadow(g, x - 2, y + 16, 34);
    for (const wx of [x, x + 22]) { R(g, wx, y + 11, 6, 6, BLK[0]); R(g, wx + 1, y + 12, 4, 4, BLK[2]); R(g, wx + 2, y + 13, 2, 2, '#8a8a96'); }
    k.slab(g, x - 1, y + 1, 30, 7, 5, INOX, { legs: 0, shadow: false });
    R(g, x + 2, y - 1, 10, 3, '#8aa8b8'); R(g, x + 3, y - 1, 8, 1, '#b8d4e0'); R(g, x + 4, y, 2, 1, '#c8743a'); R(g, x + 8, y, 2, 1, '#e8d8b8');   // thau ốc
    R(g, x + 14, y - 2, 12, 4, BLK[1]); R(g, x + 15, y - 3, 10, 1, BLK[3]);                                       // bếp than nhỏ
    if (Math.floor(t * 8) % 2) R(g, x + 18, y - 1, 3, 1, '#f08a2a');
    for (let i = 0; i < 2; i++) { const p = (t * 0.5 + i * 0.5) % 1; g.globalAlpha = (1 - p) * 0.45; R(g, x + 19 + Math.sin(t + i) * 2, y - 6 - p * 14, 3, 2, '#e8e8e4'); g.globalAlpha = 1; }
    R(g, x + 28, y + 2, 1, 14, '#8a9098');                                                                         // cán dù
    for (let j = -14; j <= 14; j++) { const c = (j + 14) % 6 < 3 ? '#e8742a' : '#f6efe6'; R(g, x + 28 + j, y - 13 + Math.round(Math.abs(j) / 4), 1, 2, c); }
    R(g, x + 14, y - 12, 1, 1, '#7a2e10'); R(g, x + 42, y - 12, 1, 1, '#7a2e10');
    R(g, x + 3, y + 8, 22, 7, '#8a2f2a'); R(g, x + 4, y + 9, 20, 5, '#ffd166'); R(g, x + 4, y + 9, 20, 1, '#fff0b0');
    g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#c8302a'; g.fillText('ỐC 25K', x + 14, y + 13.5);
    R(g, x - 3, y - 5, 4, 3, '#d8dde3'); R(g, x - 4, y - 4, 1, 1, '#9aa3ad'); R(g, x - 1, y - 2, 1, 3, INOX[1]);   // loa rao
  }
  // Loa kẹo kéo khách mang theo: thùng đen có tay kéo, hai loa tròn, viền đèn LED đổi màu theo nhịp
  function loaKeo(g, x, y, t) {
    x = Math.round(x); y = Math.round(y);
    const k = K();
    k.shadow(g, x - 6, y, 13);
    R(g, x - 6, y - 20, 13, 20, BLK[0]); R(g, x - 5, y - 19, 11, 18, BLK[2]); R(g, x - 5, y - 19, 11, 1, BLK[4]); R(g, x + 5, y - 18, 1, 17, BLK[1]);
    R(g, x - 3, y - 25, 1, 5, '#8a9098'); R(g, x + 3, y - 25, 1, 5, '#8a9098'); R(g, x - 3, y - 26, 7, 1, '#d6dde3');   // tay kéo
    const pulse = 0.5 + 0.5 * Math.sin(t * 8), C = ['#ff5ab0', '#5ad0ff', '#ffd166', '#7aff8a'][Math.floor(t * 2) % 4];
    for (const cy of [y - 15, y - 7]) {
      R(g, x - 3, cy - 2, 7, 5, BLK[0]); R(g, x - 2, cy - 1, 5, 3, BLK[1]); R(g, x, cy, 1, 1, BLK[4]);
      R(g, x - 4, cy - 3, 9, 1, C); R(g, x - 4, cy + 3, 9, 1, C);
    }
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(60, 30, 70, ' + (0.2 + 0.15 * pulse).toFixed(3) + ')'; g.fillRect(x - 10, y - 24, 21, 26); g.restore();
    R(g, x - 5, y, 2, 2, BLK[0]); R(g, x + 4, y, 2, 2, BLK[0]);                                                       // bánh xe
  }
  // Bé vé số ngồi bệt sát tường: ghế đẩu nhỏ làm bàn, tập vở mở (dòng kẻ xanh, chữ), cây bút, dĩa cơm trứng (nếu có), xấp vé số xanh đỏ bên cạnh
  function homework(g, x, y, rice, giayKhen) {
    x = Math.round(x); y = Math.round(y);
    const k = K();
    k.slab(g, x - 7, y - 3, 14, 5, 3, BLUE, { legs: 2 });                         // ghế đẩu xanh làm bàn
    R(g, x - 6, y - 5, 12, 5, '#c8c0b0'); R(g, x - 5, y - 5, 5, 4, '#fbf8f0'); R(g, x + 1, y - 5, 4, 4, '#f4efe2'); R(g, x, y - 5, 1, 4, '#a8a090');
    for (let i = 0; i < 3; i++) { R(g, x - 4, y - 4 + i, 3, 1, i === 1 ? '#5a7ab8' : '#8aa8d8'); R(g, x + 2, y - 4 + i, 2, 1, '#8aa8d8'); }
    R(g, x + 4, y - 7, 1, 3, '#3a6ac8'); R(g, x + 4, y - 7, 1, 1, '#e8c04a');           // cây bút
    if (rice) {                                                                          // dĩa cơm trứng bên cạnh
      R(g, x + 9, y - 2, 9, 4, '#9aa0a8'); R(g, x + 10, y - 2, 7, 3, '#f4f6f8'); R(g, x + 11, y - 3, 4, 2, '#fbf8f0'); R(g, x + 12, y - 3, 2, 1, '#ffd166'); R(g, x + 15, y - 2, 1, 1, '#4f9a4a');
    }
    R(g, x - 15, y - 3, 6, 4, '#2f6a3a'); R(g, x - 14, y - 3, 4, 1, '#c8443a'); R(g, x - 14, y - 2, 4, 1, '#f4f1ea');   // xấp vé số
    if (giayKhen) {                                                                      // giấy khen dán tường phía sau
      R(g, x - 6, y - 36, 13, 9, '#b8862a'); R(g, x - 5, y - 35, 11, 7, '#fff6e0'); R(g, x - 4, y - 34, 9, 1, '#c8302a'); R(g, x - 3, y - 32, 7, 1, '#a89878'); R(g, x - 3, y - 30, 5, 1, '#a89878');
      R(g, x + 3, y - 31, 2, 2, '#e8c04a');
    }
  }
  // Đóng quán: cái chảo gang to treo trên móc tường trước Trọ Xanh (ngoài hẻm). gy: mặt đất chỗ quán
  // Chảo gang chú Hai treo trên tường (quán đã đóng): móc sắt, cán dài chĩa lên, lòng chảo tròn có vành,
  //   sáng trên trái, tối dưới phải, bóng đổ lên tường; tờ giấy dán dưới ghi "ỐC CHÚ HAI" (nét đỏ)
  function hungPan(g, x, gy) {
    x = Math.round(x) + 16; const y = Math.round(gy) - 34, cx = x + 5, cy = y + 15, r = 7;
    const disc = (ox, oy, rr, col) => { for (let yy = -rr; yy <= rr; yy++) { const w = Math.round(Math.sqrt(rr * rr - yy * yy + rr * 0.6)); if (w > 0) R(g, ox - w, oy + yy, w * 2 + 1, 1, col); } };
    g.save(); g.globalAlpha = 0.28; disc(cx + 2, cy + 2, r, '#1a1418'); R(g, cx + 1, y + 1, 2, 8, '#1a1418'); g.restore();   // bóng đổ
    R(g, cx - 1, y - 3, 3, 1, '#4a4a52'); R(g, cx, y - 4, 1, 1, '#9a9aa2'); R(g, cx, y - 2, 1, 2, '#6a6a72');             // đinh + móc
    R(g, cx - 1, y, 3, 9, '#241c20'); R(g, cx, y + 1, 1, 7, '#5a4a52'); R(g, cx - 1, y, 3, 1, '#3a3036');               // cán, lỗ treo
    R(g, cx, y + 1, 1, 1, '#120c10');
    disc(cx, cy, r, '#1a1418');                       // viền
    disc(cx, cy, r - 1, '#3e3438');                   // vành
    disc(cx, cy, r - 2, '#2a2226');                   // lòng chảo
    disc(cx + 1, cy + 1, r - 4, '#221a1e');           // đáy tối dưới phải
    R(g, cx - 4, cy - 4, 3, 1, '#7a6a72'); R(g, cx - 5, cy - 3, 1, 3, '#6a5a62'); R(g, cx - 3, cy - 2, 1, 1, '#8a7a82');   // ánh sáng trên trái
    R(g, cx + 4, cy + 3, 1, 2, '#120c10'); R(g, cx + 2, cy + 5, 2, 1, '#120c10');
    const py = cy + r + 3;                            // tờ giấy dán
    R(g, cx - 6, py, 13, 6, '#c8bca0'); R(g, cx - 6, py, 13, 5, '#f4ecd8'); R(g, cx - 6, py, 1, 5, '#fffaf0');
    R(g, cx - 4, py + 1, 9, 1, '#a8322a'); R(g, cx - 3, py + 3, 7, 1, '#c8564a');
    R(g, cx - 6, py, 2, 1, '#d8b04a'); R(g, cx + 5, py, 2, 1, '#d8b04a');   // băng keo vàng
  }


  DTC.OcArt = { W, TOP, BOT, WALL_Y, CURB_Y, ROAD_Y, CART, LO, DA, NEON, POSTS, room, labels, cartLive, basins, cover, table, umbrella, stool, sit, plate, cans, shells, ground,
    readyPlates, stack, poles, bulbs, night, rain, moto, cone, lantern, book, note, candle, tv, xeDao, loaKeo, homework, hungPan, loLive, loaLive, daLive, neonLive, xeParked, batPosts, preview, outside, tableStyle, RED, BLUE };
})();
