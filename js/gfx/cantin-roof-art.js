// Hình sân thượng tối Toà nhà Sao Mai (js/gfx/cantin-roof-scene.js). Nhìn từ trên xuống xéo như căn tin: lan can kính phía xa nhìn ra phố đêm.
//   room()            : canvas vẽ sẵn cao H + OY (vẽ ở y −OY): phố (toà nhà xa / gần, cửa sổ sáng, Landmark), cầu metro, lan can kính, sàn xi măng sơn,
//                       quầy bar góc trái trên (tủ mát, kệ chai, quầy gỗ pallet), tum thang máy tường trái (cửa thang), bồn nước + cục nóng máy lạnh bên phải,
//                       bờ tường thấp phía trước có chậu cây. Trời không vẽ (trong suốt): cảnh vẽ trời theo giờ phía sau (sky).
//   sky(g, h)         : trời theo giờ (17h hoàng hôn cam hồng → 19h tím → đêm xanh thẫm, có sao)
//   train(g, x, dir)  : tàu metro 3 toa trên cầu (x mũi tàu)
//   lift(g, open)     : cửa thang máy (0 đóng → 1 mở)
//   bulbs(g, t, on)   : dây bóng đèn dọc lan can (sáng chập chờn)
//   ledge / stool / table / chair / chairBack / drink / dirty: đồ vẽ theo lớp người (xếp theo y)
// Toạ độ: rộng W 304, trời + phố y −20–34, lan can y 34–47, sàn y 47–186, bờ tường trước y 186–196, dưới là phố xa tối tới y 206.
(function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const W = 304, H = 206, OY = 20, FLOOR_Y = 47, BOT = 186;
  const K = () => DTC.CafeArt.kit;
  const hash = n => { const x = Math.sin(n * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };
  // Bảng màu [viền, tối, giữa, sáng, bóng, vân]
  const PAL = ['#4a2e16', '#7a4e28', '#a87442', '#c89660', '#e8bc84', '#94643a', '#8a5a32'];      // gỗ pallet thông
  const ST = ['#3a4250', '#5d6878', '#8a96a6', '#b8c4d0', '#e4ecf2'];                           // thép, inox
  const CON = ['#5e646c', '#7a8088', '#8e949c', '#a2a8b0', '#b8bec4'];                          // xi măng
  const GLASS = 'rgba(150, 205, 235, 0.16)';

  // ---------- Trời, phố ----------
  const SKY = [                                                                                 // [giờ, trên, dưới]
    [16.5, [248, 170, 120], [255, 214, 160]], [17.6, [214, 120, 130], [255, 170, 120]], [18.6, [92, 74, 140], [222, 124, 118]],
    [19.6, [30, 40, 92], [96, 76, 128]], [21, [12, 18, 46], [36, 46, 88]], [24, [8, 12, 34], [26, 34, 70]],
  ];
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  function skyAt(h) {
    if (h <= SKY[0][0]) return [SKY[0][1], SKY[0][2]];
    for (let i = 1; i < SKY.length; i++) if (h <= SKY[i][0]) { const a = SKY[i - 1], b = SKY[i], k = (h - a[0]) / (b[0] - a[0]); return [mix(a[1], b[1], k), mix(a[2], b[2], k)]; }
    return [SKY[SKY.length - 1][1], SKY[SKY.length - 1][2]];
  }
  function sky(g, h) {
    const [top, bot] = skyAt(h), y0 = -OY - 30, y1 = 40;
    R(g, -200, y0 - 300, W + 400, 300, 'rgb(' + top.join(',') + ')');                              // màn cao (điện thoại): trời kéo lên tới mép
    for (let y = y0, i = 0; y < y1; y += 3, i++) { const c = mix(top, bot, (y - y0) / (y1 - y0)); R(g, -200, y, W + 400, 3, 'rgb(' + c.join(',') + ')'); }
    if (h >= 19.2) {                                                                              // sao
      g.globalAlpha = Math.min(1, (h - 19.2) / 1.2);
      for (let i = 0; i < 44; i++) { const x = Math.floor(hash(i) * W), y = -OY - 70 + Math.floor(hash(i + 50) * 100); R(g, x, y, 1, 1, i % 5 ? '#d8e0ff' : '#ffffff'); }
      g.globalAlpha = 1;
    } else if (h < 18.4) {                                                                        // mặt trời lặn sau phố
      const sy = 6 + (h - 16.5) * 12;
      R(g, 60, sy, 12, 12, '#ffe0a0'); R(g, 58, sy + 2, 16, 8, '#ffe0a0'); R(g, 62, sy - 1, 8, 14, '#ffe0a0'); R(g, 62, sy + 1, 6, 4, '#fff4d0');
    }
  }
  function building(g, x, top, w, base, win, seed, lit) {
    R(g, x, top, w, base - top, win.body); R(g, x, top, 1, base - top, win.edge); R(g, x, top, w, 1, win.edge);
    for (let yy = top + 3; yy < base - 2; yy += 4) for (let xx = x + 2; xx < x + w - 2; xx += 3) {
      const r = hash(seed + xx * 7 + yy * 13);
      if (r < lit) R(g, xx, yy, 2, 2, r < lit * 0.25 ? win.cool : win.warm);
      else if (r < lit + 0.2) R(g, xx, yy, 2, 2, win.off);
    }
  }
  function landmark(g, x) {                                                                      // toà tháp cao nhất phố: thân bậc thang thuôn dần, vạch đèn dọc, chóp nhọn
    const C = ['#2a3450', '#3a4864', '#4e6080', '#7088aa'];
    const tiers = [[0, 18, 40, 8], [2, 14, 22, 0], [4, 10, 6, -10], [6, 6, -8, -18]];             // [lệch, rộng, đáy, đỉnh]
    for (const [dx, w, b, t] of tiers) { R(g, x + dx, t, w, b - t, C[1]); R(g, x + dx, t, 2, b - t, C[2]); R(g, x + dx + w - 1, t, 1, b - t, C[0]); R(g, x + dx, t, w, 1, C[3]); }
    for (let y = -16; y < 40; y += 3) { R(g, x + 8, y, 2, 1, '#bfe4ff'); if (y > 0) { R(g, x + 3, y + 1, 1, 1, '#ffe8a8'); R(g, x + 14, y + 1, 1, 1, '#ffe8a8'); } }
    R(g, x + 8, -24, 2, 6, C[2]); R(g, x + 8, -27, 1, 3, C[3]);
  }
  function city(g) {
    const far = { body: '#2c3654', edge: '#3a4666', warm: '#c8a868', cool: '#7aa0c0', off: '#262e48' };
    const near = { body: '#1c2238', edge: '#2c3450', warm: '#ffd98a', cool: '#9ad0f0', off: '#181e30' };
    for (const [x, t, w] of [[0, 6, 22], [24, -2, 16], [42, 10, 26], [70, 2, 18], [90, 12, 24], [118, -6, 20], [140, 8, 28], [170, 0, 18], [190, 14, 22], [244, 4, 24], [270, -4, 18], [290, 10, 16]]) building(g, x, t, w, 40, far, x * 3 + 1, 0.3);
    landmark(g, 214);
    for (const [x, t, w] of [[-2, 18, 28], [28, 22, 20], [50, 16, 22], [76, 24, 26], [104, 14, 18], [124, 20, 30], [156, 18, 22], [180, 24, 26], [236, 20, 24], [262, 16, 26], [290, 22, 16]]) building(g, x, t, w, 40, near, x * 5 + 9, 0.42);
    // bảng hiệu sáng trên vài nóc
    R(g, 126, 17, 14, 3, '#e84a6a'); R(g, 127, 18, 12, 1, '#ff9ab0'); R(g, 264, 13, 10, 3, '#4ad0c0'); R(g, 265, 14, 8, 1, '#a8fff0');
    // cầu metro: dầm bê tông, trụ
    R(g, 0, 28, W, 4, '#5a6070'); R(g, 0, 28, W, 1, '#8a90a0'); R(g, 0, 31, W, 1, '#3a4050');
    for (let x = 14; x < W; x += 46) { R(g, x, 32, 5, 8, '#4a5060'); R(g, x, 32, 1, 8, '#6a7080'); R(g, x - 2, 32, 9, 1, '#3a4050'); }
  }
  // Tàu metro 3 toa (x mũi tàu, dir 1 chạy sang phải): toa trắng sọc xanh, cửa sổ sáng
  function train(g, x, dir) {
    const CW = 30, n = 3;
    for (let i = 0; i < n; i++) {
      const cx = dir > 0 ? x - (i + 1) * (CW + 1) : x + i * (CW + 1);
      R(g, cx, 20, CW, 8, '#e8eef4'); R(g, cx, 20, CW, 1, '#ffffff'); R(g, cx, 26, CW, 2, '#2f6ab8'); R(g, cx, 27, CW, 1, '#1f4a8a');
      for (let wx = cx + 3; wx < cx + CW - 4; wx += 6) R(g, wx, 22, 4, 3, '#fff2b8');
      R(g, cx, 28, CW, 1, '#3a4250');
    }
    const nose = dir > 0 ? x - 1 : x;                                                           // mũi tàu: kính tối, đèn pha
    R(g, nose - (dir > 0 ? 2 : 0), 21, 3, 5, '#24364a'); R(g, dir > 0 ? x : x - 2, 25, 2, 1, '#fff8d0');
  }

  // ---------- Lan can, sàn, góc ----------
  function railing(g) {
    R(g, 0, 34, W, 13, GLASS);
    for (let x = 6; x < W; x += 40) { g.fillStyle = 'rgba(255,255,255,0.22)'; for (let i = 0; i < 8; i++) g.fillRect(x + i, 36 + i, 1, 1); }   // vệt sáng trên kính
    R(g, 0, 33, W, 2, ST[3]); R(g, 0, 33, W, 1, ST[4]); R(g, 0, 35, W, 1, ST[1]);                // tay vịn inox
    for (let x = 0; x < W; x += 24) { R(g, x, 35, 2, 10, ST[2]); R(g, x, 35, 1, 10, ST[3]); }   // trụ
    R(g, 0, 44, W, 3, CON[1]); R(g, 0, 44, W, 1, CON[3]); R(g, 0, 46, W, 1, CON[0]);            // gờ chân lan can
  }
  function floor(g) {
    for (let y = FLOOR_Y, j = 0; y < BOT; y += 20, j++) for (let x = 0, i = 0; x < W; x += 24, i++) {
      R(g, x, y, 24, 20, (i + j) % 2 ? CON[2] : '#888e96');
      R(g, x, y, 24, 1, CON[1]); R(g, x, y, 1, 20, CON[1]);
      const r = hash(i * 17 + j * 31);
      if (r < 0.3) { R(g, x + 5 + Math.floor(r * 30), y + 6, 4, 2, '#848a92'); R(g, x + 6 + Math.floor(r * 30), y + 7, 3, 2, '#848a92'); }   // vệt nước mưa cũ
      if (r > 0.86) { R(g, x + 12, y + 9, 1, 3, CON[0]); R(g, x + 13, y + 12, 2, 1, CON[0]); }    // vết nứt nhỏ
    }
    R(g, 150, 140, 6, 6, CON[0]); for (let i = 0; i < 3; i++) R(g, 151, 141 + i * 2, 4, 1, '#3a4048');   // lỗ thoát nước
  }
  function parapet(g) {
    R(g, 0, BOT + 10, W, H - BOT - 10, '#141a2c');                                                 // phố xa dưới chân toà
    for (let i = 0; i < 30; i++) R(g, Math.floor(hash(i + 300) * W), BOT + 12 + Math.floor(hash(i + 400) * 8), 1, 1, i % 3 ? '#ffd98a' : '#e85a4a');
    R(g, 0, BOT, W, 10, CON[1]); R(g, 0, BOT, W, 3, CON[3]); R(g, 0, BOT, W, 1, CON[4]); R(g, 0, BOT + 9, W, 1, CON[0]);
    for (let x = 0; x < W; x += 32) R(g, x, BOT + 3, 1, 6, CON[0]);
    for (const x of [70, 120, 250]) planter(g, x, BOT + 2);
  }
  function planter(g, x, y) {
    const k = K();
    k.box(g, x - 9, y - 5, 18, 6, ['#3a2a1e', '#5a3e2a', '#7a5638', '#9a7048', '#b88c5c']);
    for (const [dx, dy, c] of [[-8, -9, '#2e6b2c'], [-5, -12, '#4a9a36'], [-1, -10, '#2e6b2c'], [2, -13, '#4a9a36'], [5, -9, '#2e6b2c'], [7, -11, '#78c444'], [-3, -8, '#78c444']]) R(g, x + dx, y + dy, 3, 4, c);
  }
  // Quầy bar góc trái trên: tủ mát cửa kính, kệ chai, máy pha nhỏ; quầy trước gỗ pallet mặt gỗ dày
  function bar(g) {
    const k = K();
    k.box(g, 6, 36, 16, 18, ST, { noHi: true }); R(g, 7, 37, 14, 15, '#2a3a48'); R(g, 8, 38, 12, 13, '#6ab0d0');   // tủ mát
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) R(g, 9 + c * 3, 39 + r * 4, 2, 3, ['#e8b04a', '#4fae6f', '#e85a4a', '#f2f2f0'][(r + c) % 4]);
    R(g, 8, 38, 1, 13, 'rgba(255,255,255,0.6)'); R(g, 19, 44, 1, 3, ST[4]);
    k.slab(g, 24, 42, 50, 5, 3, PAL, { legs: 0, shadow: false, grain: true });                // kệ sau
    for (let i = 0; i < 9; i++) { const x = 27 + i * 5, c = ['#2e6b3a', '#8a3a2a', '#e8b04a', '#3d6fa8', '#f2f2f0'][i % 5]; R(g, x, 35, 3, 7, c); R(g, x + 1, 33, 1, 2, c); R(g, x, 36, 1, 4, 'rgba(255,255,255,0.4)'); }
    k.box(g, 58, 36, 12, 7, K().PK); R(g, 59, 37, 10, 2, '#55555e'); R(g, 62, 40, 3, 2, '#121216');   // máy xay sinh tố
    // quầy trước
    k.slab(g, 6, 60, 70, 6, 8, PAL, { legs: 0, grain: true });
    for (let x = 8; x < 74; x += 7) { R(g, x, 67, 1, 7, PAL[1]); R(g, x + 1, 67, 1, 7, PAL[3]); }   // ván pallet dọc
    R(g, 6, 73, 70, 1, PAL[0]);
    for (let i = 0; i < 4; i++) { R(g, 10 + i * 5, 58, 3, 2, '#e8eef4'); R(g, 10 + i * 5, 57, 3, 1, '#ffffff'); }   // ly sạch úp
    R(g, 62, 56, 8, 4, '#3a3a40'); R(g, 63, 57, 6, 2, '#7fd0a8');                                // máy tính tiền
  }
  // Tum thang máy tường trái: mái phẳng, tường sơn, cửa thang inox (cửa vẽ ở lift()), đèn vàng trên cửa
  function liftBox(g) {
    const k = K();
    R(g, 2, 96, 38, 22, CON[3]); R(g, 2, 96, 38, 1, CON[4]); R(g, 2, 117, 38, 1, CON[1]);       // mái
    R(g, 5, 99, 8, 5, ST[2]); R(g, 6, 100, 6, 2, ST[3]);                                         // hộp kỹ thuật trên mái
    R(g, 2, 118, 38, 34, '#c8c0b0'); R(g, 2, 118, 38, 1, '#e0d8c8'); R(g, 39, 118, 1, 34, '#a8a090');   // tường trước
    R(g, 9, 124, 24, 28, ST[0]); R(g, 10, 125, 22, 27, ST[1]);                                  // khung cửa
    R(g, 17, 120, 8, 3, '#3a3a40'); R(g, 18, 121, 6, 1, '#ffb84a');                              // bảng số tầng
    R(g, 34, 134, 3, 5, ST[2]); R(g, 35, 135, 1, 1, '#7fd0a8'); R(g, 35, 137, 1, 1, '#c8c0b0');  // nút gọi thang
    k.shadow(g, 2, 152, 38);
  }
  function lift(g, open) {
    const w = Math.round(11 * (1 - open));
    R(g, 10, 125, 22, 27, '#1a1e26');                                                            // trong thang tối
    if (open > 0.05) { R(g, 12, 128, 18, 2, '#fff2b8'); g.fillStyle = 'rgba(255,240,180,0.25)'; g.fillRect(10, 130, 22, 22); }
    for (const side of [0, 1]) {
      const x = side ? 32 - w : 10;
      if (w <= 0) continue;
      R(g, x, 125, w, 27, ST[2]); R(g, x, 125, w, 1, ST[4]); R(g, x + (side ? 0 : w - 1), 125, 1, 27, ST[1]);
      if (w > 3) R(g, x + 1, 127, 1, 23, ST[3]);
    }
  }
  // Bồn nước inox đứng, cục nóng máy lạnh, ống nước dọc tường phải
  function rightSide(g) {
    const k = K();
    k.shadow(g, 270, 92, 28);
    R(g, 272, 52, 24, 40, ST[1]); R(g, 273, 52, 22, 40, ST[2]); R(g, 275, 52, 4, 40, ST[3]); R(g, 276, 52, 1, 40, ST[4]);
    for (const y of [60, 72, 84]) R(g, 272, y, 24, 1, ST[1]);
    R(g, 272, 48, 24, 6, ST[3]); R(g, 274, 47, 20, 2, ST[4]); R(g, 281, 46, 6, 2, ST[1]);          // nắp tròn
    R(g, 270, 92, 28, 3, CON[0]);
    for (const y of [112, 140]) {                                                                // cục nóng
      k.box(g, 280, y, 18, 16, ['#8a8478', '#c8c2b6', '#e8e4dc', '#f8f6f0', '#ffffff']);
      R(g, 283, y + 3, 10, 10, '#4a5060'); for (let i = 0; i < 5; i++) R(g, 283, y + 4 + i * 2, 10, 1, '#6a7080'); R(g, 287, y + 7, 2, 2, '#8a929c');
    }
    R(g, 298, 47, 2, 139, ST[1]); R(g, 299, 47, 1, 139, ST[2]);                                // ống nước
  }
  function room() {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H + OY;
    const g = cv.getContext('2d');
    g.translate(0, OY);
    city(g); railing(g); floor(g); bar(g); liftBox(g); rightSide(g); parapet(g);
    return cv;
  }

  // Dây bóng đèn dọc tay vịn lan can (sáng từ chạng vạng)
  function bulbs(g, t, on) {
    for (let x = 4, i = 0; x < 268; x += 10, i++) {
      const sag = (i % 2 ? 2 : 0) + 34;
      R(g, x, sag, 10, 1, '#2a2a30');
      const lit = on && !(hash(i + Math.floor(t * 2)) < 0.03);
      if (lit) { g.fillStyle = 'rgba(255, 220, 140, 0.22)'; g.fillRect(x + 2, sag - 1, 7, 7); }
      R(g, x + 4, sag + 1, 2, 3, lit ? '#ffe8a0' : '#8a8478'); if (lit) R(g, x + 4, sag + 1, 1, 1, '#ffffff');
    }
  }

  // Đèn bàn: hũ thuỷ tinh có nến (vẽ sau lớp tối nên luôn sáng), lửa lắc theo t
  function lamp(g, x, y, t) {
    R(g, x - 2, y - 4, 5, 5, '#3a4a52'); R(g, x - 1, y - 4, 3, 4, '#9cc8d0'); R(g, x - 2, y - 5, 5, 1, '#5a6a72');
    const f = Math.sin(t * 11) > 0.2 ? 0 : 1;
    R(g, x, y - 3, 1, 2, '#fff4c2'); R(g, x - f + (f ? 1 : 0), y - 4 - f, 1, 1, '#ffd166'); R(g, x, y - 1, 1, 1, '#ffb347');
    R(g, x - 1, y, 3, 1, 'rgba(255, 200, 120, 0.55)');
  }

  // ---------- Đồ theo lớp người ----------
  // Gờ dựa lan can (tâm x, y): tấm gỗ gác lên tay vịn, chân sắt
  function ledge(g, x, y) {
    const k = K();
    R(g, x - 13, y - 2, 2, 6, ST[1]); R(g, x + 11, y - 2, 2, 6, ST[1]);
    k.slab(g, x - 15, y - 7, 30, 5, 2, PAL, { legs: 0, shadow: false, grain: true });
  }
  function stool(g, x, y) {
    const k = K();
    k.shadow(g, x - 3, y + 3, 7);
    R(g, x - 3, y, 1, 4, PAL[1]); R(g, x + 2, y, 1, 4, PAL[1]); R(g, x - 3, y + 2, 6, 1, PAL[0]);
    R(g, x - 4, y - 3, 9, 4, PAL[0]); R(g, x - 3, y - 2, 7, 2, PAL[2]); R(g, x - 3, y - 2, 7, 1, PAL[4]);
  }
  // Bàn gỗ vuông 4 người (tâm x, y): mặt ván ghép, chân gỗ
  function table(g, x, y) {
    const k = K();
    k.shadow(g, x - 10, y + 7, 20);
    for (const lx of [x - 9, x + 7]) { R(g, lx, y + 3, 2, 5, PAL[0]); R(g, lx, y + 3, 1, 4, PAL[1]); }
    k.slab(g, x - 11, y - 6, 22, 10, 2, PAL, { legs: 0, shadow: false });
    for (let i = 1; i < 4; i++) R(g, x - 11, y - 6 + i * 2.5, 22, 1, PAL[5]);
  }
  // Ghế xếp gỗ: hai bên bàn nhìn nghiêng, trên / dưới nhìn thẳng
  function chair(g, s) {
    const x = s.x, y = s.y, k = K();
    k.shadow(g, x - 3, y + 3, 7);
    if (s.dir === 'left' || s.dir === 'right') { R(g, x - 4, y - 4, 9, 6, PAL[0]); R(g, x - 3, y - 3, 7, 3, PAL[2]); R(g, x - 3, y - 3, 7, 1, PAL[4]); R(g, x - 3, y + 2, 1, 2, PAL[0]); R(g, x + 3, y + 2, 1, 2, PAL[0]); return; }
    R(g, x - 4, y - 3, 9, 5, PAL[0]); R(g, x - 3, y - 2, 7, 3, PAL[2]); R(g, x - 3, y - 2, 7, 1, PAL[4]); R(g, x - 3, y + 2, 1, 2, PAL[0]); R(g, x + 3, y + 2, 1, 2, PAL[0]);
    if (s.dir === 'down') { R(g, x - 4, y - 12, 9, 9, PAL[0]); R(g, x - 3, y - 11, 7, 2, PAL[3]); R(g, x - 3, y - 7, 7, 2, PAL[3]); }   // lưng ghế phía sau người
  }
  function chairBack(g, s) {
    if (s.dir === 'left' || s.dir === 'right') { const bx = s.dir === 'right' ? s.x - 5 : s.x + 4; R(g, bx - 1, s.y - 11, 3, 14, PAL[0]); R(g, bx, s.y - 10, 1, 12, PAL[3]); return; }
    if (s.dir === 'up') { R(g, s.x - 5, s.y - 1, 11, 5, PAL[0]); R(g, s.x - 4, s.y, 9, 1, PAL[3]); R(g, s.x - 4, s.y + 2, 9, 1, PAL[3]); }
  }
  // Ly / dĩa trên bàn: ly cao có ống hút, cốc bia vại, dĩa khoai
  function drink(g, x, y, it) {
    if (!it) return;
    if (it.look === 'dia') { R(g, x - 3, y, 8, 3, '#e8e4dc'); R(g, x - 2, y - 1, 6, 2, '#ffffff'); for (let i = 0; i < 4; i++) R(g, x - 2 + i * 1.5, y - 2 + (i % 2), 1, 3, it.color); return; }
    if (it.color === '#e8b04a') { R(g, x - 1, y - 5, 4, 6, '#f8f6f0'); R(g, x - 1, y - 3, 4, 4, it.color); R(g, x - 1, y - 5, 4, 2, '#ffffff'); R(g, x + 3, y - 3, 1, 3, '#d8dce0'); return; }   // vại bia bọt trắng
    R(g, x - 1, y - 5, 4, 6, 'rgba(220, 240, 250, 0.9)'); R(g, x - 1, y - 3, 4, 4, it.color); R(g, x, y - 4, 1, 3, 'rgba(255,255,255,0.5)');
    R(g, x + 2, y - 8, 1, 4, '#e85a4a');                                                         // ống hút
  }
  function dirty(g, x, y) { R(g, x - 1, y - 4, 3, 5, 'rgba(220, 240, 250, 0.8)'); R(g, x - 1, y - 1, 3, 2, '#c8c2b6'); R(g, x + 2, y, 3, 2, '#f4f1ea'); }

  DTC.CantinRoofArt = { W, H, OY, FLOOR_Y, BOT, room, sky, train, lift, bulbs, lamp, ledge, stool, table, chair, chairBack, drink, dirty };
})();
