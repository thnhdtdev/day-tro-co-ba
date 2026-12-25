// Hình sân thượng tối Toà nhà Sao Mai (js/gfx/cantin-roof-scene.js). Nhìn từ trên xuống xéo như căn tin: lan can kính phía xa nhìn ra phố đêm.
//   room()            : canvas vẽ sẵn cao H + OY (vẽ ở y −OY): phố (toà nhà xa / gần, cửa sổ sáng, Landmark), cầu metro, lan can kính, sàn xi măng sơn,
//                       quầy bar góc trái trên (tủ mát, kệ chai, quầy gỗ pallet), tum thang máy tường trái (cửa thang), bồn nước + cục nóng máy lạnh bên phải,
//                       bờ tường thấp phía trước có chậu cây. Trời không vẽ (trong suốt): cảnh vẽ trời theo giờ phía sau (sky).
//   sky(g, h)         : trời theo giờ (17h hoàng hôn cam hồng → 19h tím → đêm xanh thẫm, có sao)
//   train(g, x, dir)  : tàu metro 3 toa trên cầu (x mũi tàu)
//   lift(g, open)     : cửa thang máy (0 đóng → 1 mở)
//   bulbs(g, t, on)   : dây bóng đèn dọc lan can (sáng chập chờn)
//   ledge / stool / table / chair / chairBack / drink / dirty: đồ vẽ theo lớp người (xếp theo y)
//   Bước B: room(lv) vẽ theo cấp nâng cấp lv { san, quay, cay, nuong, loa, chieu, den, mai } (sàn cỏ / gỗ, quầy, cây, bếp nướng, loa / sân khấu, khung màn chiếu,
//   khung chữ neon, cuộn bạt); đồ động: strings / lanterns / neon (đèn), screen (màn chiếu), umbrella / awning / glassRoof (mái che), rain, singer, smoke;
//   chỗ ngồi theo kiểu: table(g, x, y, type, lv) · chair(g, s, type, lv) ('ban' ghế xếp / gỗ teak · 'luoi' ghế lười · 'sofa' sofa mây) · preview(id, lv)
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
  function floor(g, lv = 0) {
    if (lv >= 2) { deck(g, lv); return; }
    for (let y = FLOOR_Y, j = 0; y < BOT; y += 20, j++) for (let x = 0, i = 0; x < W; x += 24, i++) {
      R(g, x, y, 24, 20, (i + j) % 2 ? CON[2] : '#888e96');
      R(g, x, y, 24, 1, CON[1]); R(g, x, y, 1, 20, CON[1]);
      const r = hash(i * 17 + j * 31);
      if (r < 0.3) { R(g, x + 5 + Math.floor(r * 30), y + 6, 4, 2, '#848a92'); R(g, x + 6 + Math.floor(r * 30), y + 7, 3, 2, '#848a92'); }   // vệt nước mưa cũ
      if (r > 0.86) { R(g, x + 12, y + 9, 1, 3, CON[0]); R(g, x + 13, y + 12, 2, 1, CON[0]); }    // vết nứt nhỏ
    }
    R(g, 150, 140, 6, 6, CON[0]); for (let i = 0; i < 3; i++) R(g, 151, 141 + i * 2, 4, 1, '#3a4048');   // lỗ thoát nước
    if (lv >= 1) grass(g, 110, 98, 162, 86);
  }
  // Thảm cỏ nhân tạo: hai tông xanh, búi cỏ, mép viền tối
  function grass(g, x, y, w, h) {
    R(g, x - 1, y - 1, w + 2, h + 2, '#2a5a24'); R(g, x, y, w, h, '#4e9a3a');
    for (let yy = y; yy < y + h; yy += 2) for (let xx = x + (yy % 4 ? 0 : 1); xx < x + w; xx += 3) {
      const r = hash(xx * 3.1 + yy * 7.7);
      R(g, xx, yy, 1, 1, r < 0.33 ? '#3f8a30' : r < 0.6 ? '#5aaa44' : r < 0.72 ? '#6cbc50' : '#4e9a3a');
    }
    R(g, x, y, w, 1, '#6cbc50'); R(g, x, y + h - 1, w, 1, '#3a7a2c');
  }
  // Sàn gỗ nhựa: ván ngang so le, đinh, mép tối; cấp 3: viền ván sáng quanh lối đi + đèn âm sàn (sáng ở lớp đêm)
  const DECK = ['#5a4430', '#7a5c3e', '#8e6c48', '#9c7a52', '#a8875c'];
  function deck(g, lv) {
    for (let y = FLOOR_Y, j = 0; y < BOT; y += 5, j++) {
      const off = (j % 3) * 17;
      R(g, 0, y, W, 5, DECK[2 + (j % 2)]); R(g, 0, y, W, 1, DECK[4]); R(g, 0, y + 4, W, 1, DECK[1]);
      for (let x = -off; x < W; x += 52) {
        R(g, x, y, 1, 5, DECK[0]);
        R(g, x + 3, y + 2, 1, 1, DECK[0]); R(g, x + 48, y + 2, 1, 1, DECK[0]);
        const r = hash(x * 1.3 + j * 11);
        if (r < 0.4) R(g, x + 10 + Math.floor(r * 50), y + 2, 9, 1, DECK[1]);                    // vân gỗ
      }
    }
    if (lv >= 3) {
      for (const ly of [78, 146]) { R(g, 98, ly - 3, 206, 1, DECK[4]); R(g, 98, ly + 3, 206, 1, DECK[4]); }
      for (const [x, y] of DECK_LIGHTS) { R(g, x - 1, y - 1, 3, 3, '#3a2e22'); R(g, x, y, 1, 1, '#e8d8a8'); }
    }
  }
  const DECK_LIGHTS = [[100, 72], [100, 84], [100, 104], [100, 140], [100, 152], [100, 176], [160, 75], [220, 75], [160, 149], [220, 149], [280, 149], [280, 75]];
  function parapet(g) {
    R(g, 0, BOT + 10, W, H - BOT - 10, '#141a2c');                                                 // phố xa dưới chân toà
    for (let i = 0; i < 30; i++) R(g, Math.floor(hash(i + 300) * W), BOT + 12 + Math.floor(hash(i + 400) * 8), 1, 1, i % 3 ? '#ffd98a' : '#e85a4a');
    R(g, 0, BOT, W, 10, CON[1]); R(g, 0, BOT, W, 3, CON[3]); R(g, 0, BOT, W, 1, CON[4]); R(g, 0, BOT + 9, W, 1, CON[0]);
    for (let x = 0; x < W; x += 32) R(g, x, BOT + 3, 1, 6, CON[0]);
    for (const x of [70, 120, 250]) planter(g, x, BOT + 2);
  }
  // Cây theo cấp: 1 chậu cau / chuối cảnh ba góc · 2 giàn hoa giấy tường phải · 3 tường cây tum thang + chậu dương xỉ trên mái tum
  function palm(g, x, y, kind) {
    const k = K();
    k.shadow(g, x - 6, y + 1, 12);
    k.box(g, x - 4, y - 5, 9, 6, ['#3a2a22', '#8a4a2a', '#b8643a', '#d8845a', '#e8a47a']);
    R(g, x - 3, y - 4, 7, 1, '#6a3a22');
    if (kind) {                                                                                 // chuối cảnh: lá to bản
      for (const [dx, dy, w, h, c] of [[-9, -18, 6, 10, '#2e7a34'], [3, -20, 6, 11, '#3a8e3e'], [-4, -24, 6, 12, '#4aa64a'], [-1, -14, 4, 9, '#2e6b2c']]) { R(g, x + dx, y + dy, w, h, c); R(g, x + dx + 1, y + dy + 1, 1, h - 2, '#7ac86a'); }
      return;
    }
    R(g, x, y - 20, 1, 15, '#7a6a4a');                                                            // cau: thân mảnh, tàu lá xoè
    for (const [dx, dy, len] of [[-1, -1, 8], [1, -1, 8], [-1, 0, 6], [1, 0, 6], [0, -1, 5]]) for (let i = 1; i <= len; i++) R(g, x + dx * i, y - 21 + dy * i + (Math.abs(dx) ? Math.floor(i * i / 14) : 0), 2, 1, i < len - 2 ? '#3a8e3e' : '#6ac05a');
  }
  function greenery(g, lv) {
    if (lv >= 1) { palm(g, 219, 50, 0); palm(g, 266, 104, 1); palm(g, 30, 178, 0); }
    if (lv >= 2) {                                                                              // giàn hoa giấy phủ tường phải, ống nước, nóc cục nóng
      R(g, 291, 47, 13, 139, '#2e5a2a');
      for (let y = 48; y < 186; y += 3) for (let x = 290; x < 304; x += 3) {
        const r = hash(x * 5 + y * 3);
        R(g, x, y, 2, 2, r < 0.35 ? '#3a7a34' : r < 0.55 ? '#d8408a' : r < 0.66 ? '#f070b0' : '#4a8e3e');
      }
      for (const [x, y] of [[282, 108], [286, 110], [280, 137], [289, 138], [278, 156]]) { R(g, x, y, 3, 2, '#d8408a'); R(g, x + 1, y, 1, 1, '#ffa0d0'); R(g, x - 2, y + 1, 2, 1, '#3a7a34'); }
    }
    if (lv >= 3) {                                                                              // tường cây: hai bên cửa thang + trên cửa
      for (const [x0, w] of [[2, 7], [33, 7]]) for (let y = 118; y < 152; y += 2) for (let x = x0; x < x0 + w; x += 2) { const r = hash(x * 9 + y); R(g, x, y, 2, 2, r < 0.4 ? '#2e6b2c' : r < 0.75 ? '#4a9a3a' : r < 0.85 ? '#6cbc50' : '#f2d36b'); }
      for (let x = 9; x < 33; x += 2) R(g, x, 118, 2, 2, hash(x) < 0.5 ? '#2e6b2c' : '#4a9a3a');
      for (const x of [16, 28]) { R(g, x - 3, 104, 7, 4, '#8a4a2a'); R(g, x - 2, 104, 5, 1, '#b8643a'); for (let i = 0; i < 5; i++) R(g, x - 4 + i * 2, 100 + (i % 2), 2, 4, i % 2 ? '#3a8e3e' : '#6ac05a'); }
    }
  }
  // Bếp nướng (góc trái giữa, cạnh tum thang): 1 lò than tròn có vỉ · 2 quầy nướng inox không khói + bếp lẩu
  function grill(g, lv) {
    if (!lv) return;
    const k = K();
    if (lv === 1) {
      k.shadow(g, 50, 124, 20);
      R(g, 52, 118, 2, 7, ST[0]); R(g, 66, 118, 2, 7, ST[0]);
      R(g, 49, 106, 22, 13, '#1a1a1e'); R(g, 50, 107, 20, 11, '#2a2a30'); R(g, 50, 115, 20, 3, '#121216');
      R(g, 51, 108, 18, 6, '#5a2a1a'); for (let i = 0; i < 6; i++) R(g, 52 + i * 3, 109 + (i % 2), 2, 2, i % 3 ? '#e8602a' : '#ffb84a');
      for (let x = 51; x < 69; x += 2) R(g, x, 108, 1, 6, '#8a8a96');                           // vỉ
      for (let i = 0; i < 3; i++) { R(g, 53 + i * 5, 110, 4, 1, '#c87a3a'); R(g, 53 + i * 5, 109, 1, 3, '#e8d8a8'); }   // xiên đang nướng
      k.box(g, 72, 112, 8, 7, PAL);                                                             // thùng than
      return;
    }
    k.slab(g, 44, 104, 36, 10, 8, ST, { legs: 3 });
    R(g, 46, 106, 16, 6, '#1a1a1e'); for (let x = 47; x < 61; x += 2) R(g, x, 106, 1, 6, '#8a8a96');
    for (let i = 0; i < 3; i++) { R(g, 48 + i * 4, 108, 3, 1, '#c87a3a'); R(g, 48 + i * 4, 107, 1, 3, '#e8d8a8'); }
    R(g, 65, 105, 12, 8, '#2a2a30'); R(g, 66, 106, 10, 6, '#3a3a40');                           // bếp từ + nồi lẩu
    R(g, 67, 103, 8, 6, '#8a929c'); R(g, 68, 104, 6, 3, '#e86a3a'); R(g, 69, 104, 2, 1, '#ffb08a');
    R(g, 46, 115, 32, 1, ST[4]);
  }
  // Loa: 1 loa bluetooth trên quầy · 2 hai loa cột góc phải · 3 + sân khấu gỗ, micro, ghế đẩu
  function speakers(g, lv) {
    if (!lv) return;
    const k = K();
    if (lv === 1) { R(g, 47, 54, 7, 5, '#121216'); R(g, 48, 55, 5, 3, '#2a2a30'); R(g, 49, 56, 3, 1, '#55555e'); R(g, 52, 54, 1, 1, '#7fd0a8'); return; }
    if (lv >= 3) {
      k.slab(g, 228, 56, 38, 14, 4, ['#3a2416', '#5a3a22', '#7a5232', '#94683e', '#b08250', '#6a4428', '#6a4428'], { legs: 0, grain: true });
      R(g, 228, 74, 38, 1, '#2a1a10');
      R(g, 240, 60, 4, 3, '#5a3a22'); R(g, 241, 63, 2, 5, '#3a2416');                              // ghế đẩu ca sĩ
      R(g, 252, 50, 1, 14, '#3a3a40'); R(g, 250, 64, 5, 1, '#3a3a40'); R(g, 251, 49, 3, 2, '#55555e');   // chân micro
    }
    for (const x of [222, 266]) {
      k.shadow(g, x - 1, 75, 8);
      R(g, x - 1, 54, 8, 21, '#0c0c10'); R(g, x, 55, 6, 19, '#1e1e24');
      R(g, x + 1, 57, 4, 4, '#3a3a40'); R(g, x + 2, 58, 2, 2, '#121216');
      R(g, x + 1, 64, 4, 6, '#3a3a40'); R(g, x + 2, 65, 2, 4, '#121216'); R(g, x + 1, 55, 1, 18, '#2e2e36');
    }
  }
  // Khung màn chiếu (nội dung vẽ động ở screen()): 1 màn vải trên chân · 2 màn LED khung đen
  const SCREEN = { 1: [232, 28, 32, 18], 2: [226, 22, 46, 26] };
  function screenFrame(g, lv) {
    if (!lv) return;
    const [x, y, w, h] = SCREEN[lv];
    if (lv === 1) {
      R(g, x + 3, y + h, 1, 54 - y - h, '#3a3a40'); R(g, x + w - 4, y + h, 1, 54 - y - h, '#3a3a40');
      R(g, x - 1, y - 2, w + 2, 2, '#2a2a30'); R(g, x, y, w, h, '#d8dce0');
      R(g, 276, 42, 9, 5, '#2a2a30'); R(g, 277, 43, 2, 2, '#9ad0f0');                              // máy chiếu trên nắp bồn nước
    } else {
      R(g, x + 6, y + h, 3, 54 - y - h, '#1a1a1e'); R(g, x + w - 9, y + h, 3, 54 - y - h, '#1a1a1e');
      R(g, x - 2, y - 2, w + 4, h + 4, '#0c0c10'); R(g, x - 1, y - 1, w + 2, 1, '#3a3a40'); R(g, x, y, w, h, '#14161c');
    }
  }
  // Khung chữ neon trên kệ quầy bar (ống tắt; sáng ở neon())
  const NEON = [26, 21, 48, 11];
  function neonFrame(g) {
    const [x, y, w, h] = NEON;
    R(g, x, y, w, h, '#14161c'); R(g, x, y, w, 1, '#2a2e38'); R(g, x + 8, y + h, 1, 34 - y - h, '#3a3a40'); R(g, x + w - 9, y + h, 1, 34 - y - h, '#3a3a40');
    g.font = '7px "VT323", monospace'; g.textAlign = 'center'; g.fillStyle = '#5a3a4a'; g.fillText('SAO MAI', x + w / 2, y + 8);
  }
  // Cuộn bạt (Mái che cấp 2) nằm dọc tay vịn khi không mưa
  function awningRoll(g) { R(g, 80, 43, 190, 4, '#c8503a'); R(g, 80, 43, 190, 1, '#e8806a'); for (let x = 84; x < 270; x += 8) R(g, x, 44, 4, 3, '#f2e8d8'); R(g, 80, 46, 190, 1, '#7a2a1a'); }
  function planter(g, x, y) {
    const k = K();
    k.box(g, x - 9, y - 5, 18, 6, ['#3a2a1e', '#5a3e2a', '#7a5638', '#9a7048', '#b88c5c']);
    for (const [dx, dy, c] of [[-8, -9, '#2e6b2c'], [-5, -12, '#4a9a36'], [-1, -10, '#2e6b2c'], [2, -13, '#4a9a36'], [5, -9, '#2e6b2c'], [7, -11, '#78c444'], [-3, -8, '#78c444']]) R(g, x + dx, y + dy, 3, 4, c);
  }
  // Quầy bar góc trái trên: tủ mát cửa kính, kệ chai; quầy trước gỗ pallet. Cấp: 1 máy xay + rổ trái cây · 2 vòi bia, đèn dưới quầy · 3 mặt đá, kệ rượu sáng đèn
  function bar(g, lv = 0) {
    const k = K();
    k.box(g, 6, 36, 16, 18, ST, { noHi: true }); R(g, 7, 37, 14, 15, '#2a3a48'); R(g, 8, 38, 12, 13, '#6ab0d0');   // tủ mát
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) R(g, 9 + c * 3, 39 + r * 4, 2, 3, ['#e8b04a', '#4fae6f', '#e85a4a', '#f2f2f0'][(r + c) % 4]);
    R(g, 8, 38, 1, 13, 'rgba(255,255,255,0.6)'); R(g, 19, 44, 1, 3, ST[4]);
    if (lv >= 3) {                                                                              // kệ rượu hai tầng có đèn hắt
      R(g, 24, 30, 50, 17, '#2a1a12'); R(g, 25, 31, 48, 15, '#4a2e1c');
      g.fillStyle = 'rgba(255, 190, 90, 0.35)'; g.fillRect(25, 31, 48, 2); g.fillRect(25, 39, 48, 2);
      R(g, 24, 38, 50, 1, '#8a5a32'); R(g, 24, 46, 50, 1, '#8a5a32');
      for (let row = 0; row < 2; row++) for (let i = 0; i < 11; i++) { const x = 26 + i * 4, y = 32 + row * 8, c = ['#2e6b3a', '#8a3a2a', '#e8b04a', '#3d6fa8', '#f2f2f0', '#b0446a'][(i + row * 2) % 6]; R(g, x, y + 1, 3, 5, c); R(g, x + 1, y - 1, 1, 2, c); R(g, x, y + 1, 1, 3, 'rgba(255,255,255,0.45)'); }
    } else {
      k.slab(g, 24, 42, 50, 5, 3, PAL, { legs: 0, shadow: false, grain: true });              // kệ sau
      for (let i = 0; i < 9; i++) { const x = 27 + i * 5, c = ['#2e6b3a', '#8a3a2a', '#e8b04a', '#3d6fa8', '#f2f2f0'][i % 5]; R(g, x, 35, 3, 7, c); R(g, x + 1, 33, 1, 2, c); R(g, x, 36, 1, 4, 'rgba(255,255,255,0.4)'); }
    }
    // quầy trước
    if (lv >= 3) {
      k.slab(g, 6, 60, 70, 6, 8, ['#4a4a52', '#9a9aa2', '#d8d8dc', '#f0f0f2', '#ffffff', '#c8c8cc', '#b8b8c0'], { legs: 0 });
      for (const [x, y, l] of [[12, 61, 9], [30, 63, 12], [52, 61, 8], [60, 64, 10]]) for (let i = 0; i < l; i++) R(g, x + i, y + (i % 4 < 2 ? 0 : 1), 1, 1, '#a8a8b0');   // vân đá
      R(g, 6, 66, 70, 8, '#2a1a12'); for (let x = 8; x < 74; x += 4) R(g, x, 67, 2, 7, '#4a2e1c');   // ốp nan gỗ tối
      R(g, 6, 72, 70, 1, '#c8a050');                                                            // thanh đồng gác chân
    } else {
      k.slab(g, 6, 60, 70, 6, 8, PAL, { legs: 0, grain: true });
      for (let x = 8; x < 74; x += 7) { R(g, x, 67, 1, 7, PAL[1]); R(g, x + 1, 67, 1, 7, PAL[3]); }   // ván pallet dọc
    }
    R(g, 6, 73, 70, 1, PAL[0]);
    if (lv >= 2) { R(g, 6, 74, 70, 1, '#ffb84a'); }                                             // dải đèn dưới quầy (sáng ở lớp đêm)
    for (let i = 0; i < 4; i++) { R(g, 10 + i * 5, 58, 3, 2, '#e8eef4'); R(g, 10 + i * 5, 57, 3, 1, '#ffffff'); }   // ly sạch úp
    R(g, 62, 56, 8, 4, '#3a3a40'); R(g, 63, 57, 6, 2, '#7fd0a8');                                // máy tính tiền
    if (lv >= 1) {                                                                              // máy xay + rổ trái cây
      k.box(g, 58, 36, 12, 7, K().PK); R(g, 59, 37, 10, 2, '#55555e'); R(g, 62, 40, 3, 2, '#121216');
      R(g, 36, 56, 9, 4, '#8a5a32'); R(g, 37, 55, 2, 2, '#f2a03a'); R(g, 39, 54, 2, 2, '#e8d040'); R(g, 41, 55, 2, 2, '#4fae4f'); R(g, 43, 55, 1, 2, '#e85a4a');
    }
    if (lv >= 2) {                                                                              // ba vòi bia
      R(g, 26, 54, 9, 2, ST[1]); for (const x of [27, 30, 33]) { R(g, x, 50, 1, 4, ST[3]); R(g, x, 49, 1, 1, '#e8b04a'); R(g, x - 1, 48, 3, 1, '#2a2a30'); }
    }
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
  // lv: cấp nâng cấp { san, quay, cay, nuong, loa, chieu, den, mai } (thiếu = 0)
  function room(lv = {}) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H + OY;
    const g = cv.getContext('2d');
    g.translate(0, OY);
    city(g); railing(g);
    screenFrame(g, lv.chieu || 0); if ((lv.den || 0) >= 3) neonFrame(g); if ((lv.mai || 0) === 2) awningRoll(g);
    floor(g, lv.san || 0); bar(g, lv.quay || 0); speakers(g, lv.loa || 0); grill(g, lv.nuong || 0);
    liftBox(g); rightSide(g); parapet(g); greenery(g, lv.cay || 0);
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

  // ---------- Đồ động (vẽ mỗi khung) ----------
  // Dây đèn vắt chéo (Đèn cấp 1+): ba dây, bóng mỗi 9 điểm; lit = đang sáng. Cấp 2: đèn lồng giấy trên dây.
  // Hai dây vắt ngang từ cột trái (x 86) sang cột phải (x 300), võng xuống giữa; dây liền, bóng mỗi 12 điểm.
  const STRINGS = [[[86, 84], [300, 84]], [[86, 136], [300, 136]]];
  const SAG = 9;
  const sagAt = (k) => Math.sin(k * Math.PI) * SAG;
  function strings(g, t, lit, lv) {
    for (const [[x0, y0], [x1, y1]] of STRINGS) {
      // cột gỗ hai đầu (đứng từ sàn lên, cao 30)
      for (const x of [x0, x1]) { R(g, x - 1, y0 - 6, 3, 34, '#3a2a22'); R(g, x, y0 - 6, 1, 34, '#6a4e38'); R(g, x - 2, y0 + 27, 5, 2, '#2a1e18'); }
      const len = x1 - x0;
      let py = null;
      for (let x = 0; x <= len; x++) {                                   // dây liền
        const y = Math.round(y0 + (y1 - y0) * x / len + sagAt(x / len));
        if (py !== null && Math.abs(y - py) > 1) R(g, x0 + x, Math.min(y, py), 1, Math.abs(y - py), '#22222a');
        R(g, x0 + x, y - 6, 1, 1, '#22222a');
        py = y;
      }
      const n = Math.round(len / 12);
      for (let i = 1; i < n; i++) {
        const k = i / n, x = Math.round(x0 + len * k), y = Math.round(y0 + (y1 - y0) * k + sagAt(k)) - 6;
        const on = lit && hash(i * 7 + y0 + Math.floor(t * 1.5)) > 0.03;
        if (lv >= 2 && i % 3 === 0) { lantern(g, x, y, (i + y0) % 3, lit, t); continue; }
        R(g, x, y + 1, 1, 1, '#22222a');
        R(g, x - 1, y + 2, 3, 3, on ? '#ffd88a' : '#7a7468'); if (on) { R(g, x, y + 2, 1, 2, '#ffffff'); R(g, x - 1, y + 4, 3, 1, '#f2b84a'); }
      }
    }
  }
  function lantern(g, x, y, c, lit, t) {
    const col = [['#c8302a', '#e85a4a', '#ff9a7a'], ['#d89a2a', '#f2c84a', '#fff0a0'], ['#b8406a', '#e8708a', '#ffb0c8']][c];
    const sw = Math.round(Math.sin(t * 2 + x) * 0.6);
    R(g, x + sw, y, 1, 2, '#3a2a22');
    R(g, x - 2 + sw, y + 2, 5, 6, col[0]); R(g, x - 1 + sw, y + 2, 3, 6, lit ? col[2] : col[1]); R(g, x - 2 + sw, y + 4, 5, 1, col[0]);
    R(g, x - 1 + sw, y + 1, 3, 1, '#2a2a30'); R(g, x - 1 + sw, y + 8, 3, 1, '#2a2a30'); R(g, x + sw, y + 9, 1, 2, '#f2c84a');
  }
  // Chữ neon sáng (Đèn cấp 3): hồng + gạch chân xanh, chớp nhẹ
  function neon(g, t, lit) {
    const [x, y, w, h] = NEON, fl = lit && !(hash(Math.floor(t * 6)) < 0.05);
    g.font = '7px "VT323", monospace'; g.textAlign = 'center';
    if (fl) { g.fillStyle = 'rgba(255, 90, 160, 0.3)'; g.fillRect(x - 2, y - 2, w + 4, h + 4); }
    g.fillStyle = fl ? '#ffd0ea' : '#5a3a4a'; g.fillText('SAO MAI', x + w / 2, y + 8);
    R(g, x + 8, y + 9, w - 16, 1, fl ? '#7ff0ff' : '#2a4a5a');
  }
  // Màn chiếu: tắt (xám) · có trận (sân cỏ, cầu thủ chạy, tỉ số) · chiếu quảng cáo phố đêm (tối không có trận)
  function screen(g, lv, mode, t) {
    if (!lv) return;
    const [x, y, w, h] = SCREEN[lv];
    if (mode === 'off') {
      R(g, x, y, w, h, lv === 1 ? '#c8ccd0' : '#1a1e28');
      if (lv === 2) {                                                     // màn LED tắt: kính tối, vệt phản chiếu xiên, đèn chờ đỏ
        R(g, x, y + h - 3, w, 3, '#141720');
        for (let i = 0; i < 12; i++) { R(g, x + 6 + i, y + 2 + i * 2 > y + h - 4 ? y + h - 4 : y + 2 + i * 2, 2, 2, 'rgba(120, 140, 170, 0.22)'); }
        for (let i = 0; i < 6; i++) R(g, x + 26 + i, y + 3 + i * 3, 1, 3, 'rgba(120, 140, 170, 0.14)');
        R(g, x + w - 3, y + h - 2, 1, 1, '#e84a4a');
      } else R(g, x + 1, y + 1, w - 2, 1, '#e4e8ec');
      return;
    }
    if (mode === 'bong') {
      R(g, x, y, w, h, '#2e8a3a'); for (let i = 0; i < w; i += 6) R(g, x + i, y, 3, h, '#34983e');
      R(g, x + w / 2, y, 1, h, '#d8f0d8'); R(g, x, y + 1, w, 1, '#d8f0d8'); R(g, x, y + h - 2, w, 1, '#d8f0d8');
      R(g, x + w / 2 - 3, y + h / 2 - 3, 7, 7, 'rgba(216,240,216,0.6)'); R(g, x + w / 2 - 2, y + h / 2 - 2, 5, 5, '#2e8a3a');
      for (let i = 0; i < 8; i++) { const px = x + 3 + ((Math.sin(t * (0.7 + i * 0.13) + i * 2) + 1) / 2) * (w - 6), py = y + 3 + ((Math.cos(t * (0.5 + i * 0.11) + i) + 1) / 2) * (h - 6); R(g, px, py, 1, 2, i % 2 ? '#e85a4a' : '#ffffff'); }
      const bx = x + 3 + ((Math.sin(t * 1.3) + 1) / 2) * (w - 6), by = y + 3 + ((Math.cos(t * 1.7) + 1) / 2) * (h - 6); R(g, bx, by, 1, 1, '#fff4c2');
      R(g, x + 1, y + 1, 11, 4, 'rgba(10,10,20,0.75)'); g.font = '5px "VT323", monospace'; g.textAlign = 'left'; g.fillStyle = '#fff4d8'; g.fillText('1 - 0', x + 2, y + 4.5);
      if (lv === 1) { g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(x, y, w, h); }       // màn vải: nhạt hơn
      return;
    }
    const sh = Math.floor(t / 4) % 3;                                                          // quảng cáo: ba hình đổi nhau
    R(g, x, y, w, h, ['#2a1a40', '#1a3a4a', '#3a1a2a'][sh]);
    g.font = '6px "VT323", monospace'; g.textAlign = 'center'; g.fillStyle = ['#ffd0ea', '#9ae8ff', '#ffe08a'][sh];
    g.fillText(['SAO MAI', 'ROOFTOP', 'HAPPY HOUR'][sh], x + w / 2, y + h / 2 + 2);
  }
  // Tia máy chiếu (Máy chiếu cấp 1, tối có hình)
  function beam(g) { g.fillStyle = 'rgba(200, 230, 255, 0.07)'; g.beginPath(); g.moveTo(277, 44); g.lineTo(264, 28); g.lineTo(264, 46); g.closePath(); g.fill(); }
  // Ca sĩ trên sân khấu (người vẽ bằng Sprites ở cảnh): đàn guitar, nốt nhạc bay
  function notes(g, t) {
    for (let i = 0; i < 3; i++) { const k = (t * 0.5 + i / 3) % 1, x = 246 + Math.sin(k * 6 + i) * 6 + i * 4, y = 44 - k * 22; g.globalAlpha = 1 - k; R(g, x, y, 1, 3, '#fff4c2'); R(g, x - 2, y + 2, 2, 2, '#fff4c2'); g.globalAlpha = 1; }
  }
  // Khói bếp nướng (than nhiều khói, cấp 2 ít)
  function smoke(g, t, lv) {
    if (!lv) return;
    const n = lv === 1 ? 5 : 2;
    for (let i = 0; i < n; i++) { const k = (t * 0.35 + i / n) % 1, x = 58 + Math.sin(k * 5 + i * 2) * 4 + (i % 3) * 3, y = 104 - k * 30; g.fillStyle = 'rgba(220, 220, 225, ' + (0.32 * (1 - k)).toFixed(3) + ')'; g.fillRect(Math.round(x), Math.round(y), 3 + Math.floor(k * 3), 2 + Math.floor(k * 2)); }
  }
  // Dù che bàn (Mái che cấp 1): cụp (đứng cạnh bàn, vẽ theo lớp người) · bung (khi mưa, vẽ trên người hơi trong)
  function umbrellaShut(g, x, y) { R(g, x, y - 26, 1, 26, '#5a4636'); R(g, x - 1, y - 24, 3, 12, '#c8503a'); R(g, x, y - 24, 1, 12, '#e8806a'); R(g, x - 1, y - 27, 3, 1, '#3a2a22'); }
  function umbrellaOpen(g, x, y) {
    g.globalAlpha = 0.9;
    for (let i = 0; i < 6; i++) R(g, x - 18 + i * 2, y - 34 + Math.abs(i - 2.5) * 0 + (i < 2 ? 2 - i : 0), 36 - i * 4, 1, '#c8503a');
    R(g, x - 19, y - 33, 38, 5, '#c8503a');
    for (let i = 0; i < 4; i++) R(g, x - 17 + i * 10, y - 33, 5, 5, '#f2e8d8');
    R(g, x - 15, y - 36, 30, 3, '#d8604a'); R(g, x - 8, y - 38, 16, 2, '#e8806a'); R(g, x - 1, y - 39, 2, 1, '#3a2a22');
    for (let i = 0; i < 9; i++) R(g, x - 19 + i * 4 + 2, y - 28, 2, 1, i % 2 ? '#f2e8d8' : '#c8503a');
    g.globalAlpha = 1;
  }
  // Mái bạt kéo che nửa sau (Mái che cấp 2, khi mưa)
  function awning(g) {
    g.globalAlpha = 0.78;
    for (let x = 76; x < 272; x += 8) { R(g, x, 47, 4, 52, '#c8503a'); R(g, x + 4, 47, 4, 52, '#f2e8d8'); }
    for (let x = 76; x < 272; x += 4) R(g, x, 99, 3, 2 + ((x / 4) % 2), (x / 4) % 2 ? '#f2e8d8' : '#c8503a');
    g.globalAlpha = 1;
    for (const x of [78, 174, 270]) { R(g, x, 99, 2, 6, '#5a5a62'); }
  }
  // Mái kính khung thép (Mái che cấp 3): kính rất nhạt, khung mảnh
  function glassRoof(g, rainy, t) {
    g.fillStyle = 'rgba(190, 225, 245, 0.05)'; g.fillRect(0, 33, W, BOT - 33);
    g.fillStyle = 'rgba(30, 36, 48, 0.22)';                                  // xà ngang mảnh trên đầu
    for (const y of [33, 100, 160]) g.fillRect(0, y - 8, W, 1);
    g.fillStyle = 'rgba(220, 240, 255, 0.07)';                               // vệt sáng xiên trên kính
    for (const x0 of [40, 150, 250]) for (let i = 0; i < 26; i++) g.fillRect(x0 + i, 40 + i * 5, 2, 5);
    for (const x of [0, W - 2]) { g.fillStyle = 'rgba(40, 48, 60, 0.55)'; g.fillRect(x, 25, 2, BOT - 25); }   // cột thép hai bên
    if (rainy) for (let i = 0; i < 40; i++) { const x = hash(i * 13) * W, y = 40 + ((hash(i * 7) * 140 + t * 18 * (0.5 + hash(i))) % 140); R(g, x, y, 1, 2, 'rgba(200, 230, 255, 0.5)'); }
  }
  // Mưa: vệt rơi xiên + bắn nước dưới sàn (covered: vùng có che thì không bắn)
  function rain(g, t, k, splashOk) {
    g.fillStyle = 'rgba(180, 210, 240, ' + (0.45 * k).toFixed(3) + ')';
    for (let i = 0; i < 90; i++) {
      const sx = hash(i * 3.7) * (W + 60) - 30, sp = 160 + hash(i * 9.1) * 80, y = ((hash(i * 5.3) * 260 + t * sp) % 260) - 60, x = sx - (y + 60) * 0.25;
      g.fillRect(Math.round(x), Math.round(y), 1, 5);
    }
    for (let i = 0; i < 22; i++) {
      const ph = (t * 1.7 + hash(i * 2.9)) % 1, x = 44 + hash(i * 11.3) * 250, y = 50 + hash(i * 6.1) * 134;
      if (splashOk && !splashOk(x, y)) continue;
      g.globalAlpha = (1 - ph) * k; R(g, x - ph * 2, y, 1 + Math.round(ph * 4), 1, '#c8e4ff'); g.globalAlpha = 1;
    }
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
  // Bàn theo kiểu: 'ban' bàn gỗ vuông 4 người (teak: cấp Chỗ ngồi 6, có khăn trải giữa) · 'luoi' bàn tròn thấp · 'sofa' bàn trà mây thấp + thảm
  const TEAK = ['#2a1a10', '#4a2e1c', '#6a4428', '#80562e', '#9a6c40', '#5a3a22', '#5a3a22'];
  const RAT = ['#5a3a1a', '#9a6a3a', '#c89a5a', '#e0b878', '#f0d098'];                          // mây đan
  function table(g, x, y, type = 'ban', lv = 0) {
    const k = K();
    if (type === 'luoi') {
      k.shadow(g, x - 5, y + 4, 10);
      R(g, x - 1, y + 1, 2, 3, '#5a3a22');
      R(g, x - 5, y - 3, 10, 5, '#3a2416'); R(g, x - 4, y - 3, 8, 4, '#a87442'); R(g, x - 3, y - 3, 6, 1, '#c89660'); R(g, x - 5, y - 2, 1, 3, '#3a2416'); R(g, x + 4, y - 2, 1, 3, '#3a2416');
      return;
    }
    if (type === 'sofa') {
      R(g, x - 22, y - 4, 44, 16, '#6a5a8a'); R(g, x - 21, y - 3, 42, 14, '#8a7aa8');             // thảm
      for (let i = 0; i < 6; i++) R(g, x - 19 + i * 7, y - 1 + (i % 2) * 8, 3, 1, '#b0a0c8');
      k.shadow(g, x - 8, y + 6, 16);
      R(g, x - 8, y - 3, 16, 7, RAT[0]); R(g, x - 7, y - 3, 14, 5, RAT[2]); R(g, x - 7, y - 3, 14, 1, RAT[3]);
      for (let i = 0; i < 7; i++) R(g, x - 6 + i * 2, y - 1, 1, 2, RAT[1]);
      R(g, x - 7, y + 2, 14, 2, RAT[1]);
      return;
    }
    const P = lv >= 6 ? TEAK : PAL;
    k.shadow(g, x - 10, y + 7, 20);
    for (const lx of [x - 9, x + 7]) { R(g, lx, y + 3, 2, 5, P[0]); R(g, lx, y + 3, 1, 4, P[1]); }
    k.slab(g, x - 11, y - 6, 22, 10, 2, P, { legs: 0, shadow: false });
    if (lv >= 6) { R(g, x - 3, y - 6, 6, 10, '#e8e0d0'); R(g, x - 3, y - 6, 1, 10, '#c8b898'); R(g, x + 2, y - 6, 1, 10, '#c8b898'); }
    else for (let i = 1; i < 4; i++) R(g, x - 11, y - 6 + i * 2.5, 22, 1, P[5]);
  }
  // Ghế theo kiểu bàn: ghế xếp gỗ (teak có nệm) · ghế lười (túi đậu) · sofa mây (băng sau có lưng, hai bên ghế bành)
  const BEAN = [['#8a6a10', '#c8a020', '#e8c848', '#f8e088'], ['#1e5a5a', '#2e8a8a', '#4ab0a8', '#8ad8d0']];
  function chair(g, s, type = 'ban', lv = 0) {
    const x = s.x, y = s.y, k = K();
    if (type === 'luoi') {
      const C = BEAN[s.dir === 'right' ? 0 : 1];
      k.shadow(g, x - 6, y + 3, 12);
      R(g, x - 6, y - 4, 12, 8, C[0]); R(g, x - 5, y - 5, 10, 9, C[1]); R(g, x - 4, y - 4, 8, 6, C[2]); R(g, x - 3, y - 4, 4, 2, C[3]);
      const bx = s.dir === 'right' ? x - 6 : x + 2; R(g, bx, y - 9, 4, 7, C[1]); R(g, bx + 1, y - 9, 2, 3, C[2]);   // phần túi dồn lên làm lưng
      R(g, x - 5, y + 3, 10, 1, C[0]);
      return;
    }
    if (type === 'sofa') {
      k.shadow(g, x - 5, y + 3, 10);
      if (s.dir === 'down') {                                                                      // băng sau: lưng mây cao
        R(g, x - 7, y - 13, 14, 10, RAT[0]); R(g, x - 6, y - 12, 12, 8, RAT[2]); for (let i = 0; i < 6; i++) R(g, x - 5 + i * 2, y - 11, 1, 6, RAT[1]);
        R(g, x - 7, y - 3, 14, 6, RAT[0]); R(g, x - 6, y - 3, 12, 4, '#e8dcc0'); R(g, x - 6, y - 3, 12, 1, '#f8f0e0');
        return;
      }
      R(g, x - 5, y - 5, 11, 8, RAT[0]); R(g, x - 4, y - 4, 9, 5, '#e8dcc0'); R(g, x - 4, y - 4, 9, 1, '#f8f0e0'); R(g, x - 5, y + 2, 11, 2, RAT[1]);
      return;
    }
    const P = lv >= 6 ? TEAK : PAL, cush = lv >= 6 ? '#d8c8a8' : null;
    k.shadow(g, x - 3, y + 3, 7);
    if (s.dir === 'left' || s.dir === 'right') { R(g, x - 4, y - 4, 9, 6, P[0]); R(g, x - 3, y - 3, 7, 3, cush || P[2]); R(g, x - 3, y - 3, 7, 1, cush ? '#f0e4cc' : P[4]); R(g, x - 3, y + 2, 1, 2, P[0]); R(g, x + 3, y + 2, 1, 2, P[0]); return; }
    R(g, x - 4, y - 3, 9, 5, P[0]); R(g, x - 3, y - 2, 7, 3, cush || P[2]); R(g, x - 3, y - 2, 7, 1, cush ? '#f0e4cc' : P[4]); R(g, x - 3, y + 2, 1, 2, P[0]); R(g, x + 3, y + 2, 1, 2, P[0]);
    if (s.dir === 'down') { R(g, x - 4, y - 12, 9, 9, P[0]); R(g, x - 3, y - 11, 7, 2, P[3]); R(g, x - 3, y - 7, 7, 2, P[3]); }   // lưng ghế phía sau người
  }
  function chairBack(g, s, type = 'ban', lv = 0) {
    if (type === 'luoi') return;
    if (type === 'sofa') {
      if (s.dir === 'left' || s.dir === 'right') { const bx = s.dir === 'right' ? s.x - 6 : s.x + 4; R(g, bx - 1, s.y - 9, 4, 12, RAT[0]); R(g, bx, s.y - 8, 2, 10, RAT[2]); R(g, bx, s.y - 8, 2, 1, RAT[3]); }
      return;
    }
    const P = lv >= 6 ? TEAK : PAL;
    if (s.dir === 'left' || s.dir === 'right') { const bx = s.dir === 'right' ? s.x - 5 : s.x + 4; R(g, bx - 1, s.y - 11, 3, 14, P[0]); R(g, bx, s.y - 10, 1, 12, P[3]); return; }
    if (s.dir === 'up') { R(g, s.x - 5, s.y - 1, 11, 5, P[0]); R(g, s.x - 4, s.y, 9, 1, P[3]); R(g, s.x - 4, s.y + 2, 9, 1, P[3]); }
  }
  // Ly / món trên bàn theo look: ly (ống hút) · bia (vại bọt) · coc (ly cocktail chân cao) · dia (khoai) · xien (dĩa xiên nướng) · thap (tháp bia) · lau (nồi lẩu bốc khói)
  function drink(g, x, y, it, t = 0) {
    if (!it) return;
    const L = it.look;
    if (L === 'dia') { R(g, x - 3, y, 8, 3, '#e8e4dc'); R(g, x - 2, y - 1, 6, 2, '#ffffff'); for (let i = 0; i < 4; i++) R(g, x - 2 + i * 1.5, y - 2 + (i % 2), 1, 3, it.color); return; }
    if (L === 'xien') { R(g, x - 4, y, 9, 3, '#e8e4dc'); R(g, x - 3, y - 1, 7, 2, '#ffffff'); for (let i = 0; i < 3; i++) { R(g, x - 4, y - 2 + i, 9, 1, '#e8d8a8'); R(g, x - 2 + i, y - 2 + i, 5, 1, it.color); R(g, x - 1 + i, y - 2 + i, 1, 1, '#e8a060'); } return; }
    if (L === 'thap') { R(g, x - 3, y + 1, 7, 2, '#3a3a40'); R(g, x - 2, y - 13, 5, 14, 'rgba(220, 240, 250, 0.85)'); R(g, x - 1, y - 9, 3, 10, it.color); R(g, x - 1, y - 12, 3, 3, '#fff8e8'); R(g, x - 1, y - 14, 3, 1, '#3a3a40'); R(g, x + 3, y - 2, 1, 2, ST[3]); R(g, x, y - 8, 1, 6, 'rgba(255,255,255,0.5)'); return; }
    if (L === 'lau') {
      R(g, x - 6, y + 1, 13, 2, '#2a2a30'); R(g, x - 5, y - 3, 11, 5, '#8a929c'); R(g, x - 4, y - 3, 9, 2, it.color); R(g, x - 2, y - 3, 2, 1, '#f2e8a0'); R(g, x + 1, y - 2, 2, 1, '#4fae4f');
      R(g, x - 7, y - 2, 1, 2, '#5a5a62'); R(g, x + 6, y - 2, 1, 2, '#5a5a62');
      for (let i = 0; i < 2; i++) { const k = (t * 0.6 + i / 2) % 1; g.fillStyle = 'rgba(240,240,245,' + (0.45 * (1 - k)).toFixed(2) + ')'; g.fillRect(Math.round(x - 2 + i * 3 + Math.sin(k * 6) * 1.5), Math.round(y - 5 - k * 8), 2, 2); }
      return;
    }
    if (L === 'bia') { R(g, x - 1, y - 5, 4, 6, '#f8f6f0'); R(g, x - 1, y - 3, 4, 4, it.color); R(g, x - 1, y - 5, 4, 2, '#ffffff'); R(g, x + 3, y - 3, 1, 3, '#d8dce0'); return; }   // vại bia bọt trắng
    if (L === 'coc') { R(g, x - 2, y - 6, 5, 1, 'rgba(220,240,250,0.9)'); R(g, x - 2, y - 5, 5, 2, it.color); R(g, x - 1, y - 3, 3, 1, it.color); R(g, x, y - 2, 1, 2, 'rgba(220,240,250,0.9)'); R(g, x - 1, y, 3, 1, 'rgba(220,240,250,0.9)'); R(g, x + 2, y - 7, 2, 2, '#4fae4f'); return; }
    R(g, x - 1, y - 5, 4, 6, 'rgba(220, 240, 250, 0.9)'); R(g, x - 1, y - 3, 4, 4, it.color); R(g, x, y - 4, 1, 3, 'rgba(255,255,255,0.5)');
    R(g, x + 2, y - 8, 1, 4, '#e85a4a');                                                         // ống hút
  }
  function dirty(g, x, y) { R(g, x - 1, y - 4, 3, 5, 'rgba(220, 240, 250, 0.8)'); R(g, x - 1, y - 1, 3, 2, '#c8c2b6'); R(g, x + 2, y, 3, 2, '#f4f1ea'); }

  // Hình xem trước món nâng cấp (bảng Nâng cấp): canvas nhỏ, nền sàn
  function preview(id, lv) {
    const cv = document.createElement('canvas'), w = 56, h = 40; cv.width = w; cv.height = h;
    const g = cv.getContext('2d');
    R(g, 0, 0, w, h, '#2a3040'); R(g, 0, 22, w, 18, '#7a8088');
    const L = DTC.data.cantin.roof.menu;
    const at = (dx, dy, fn) => { g.save(); g.translate(dx, dy); fn(); g.restore(); };
    if (id === 'ban') {
      if (lv >= 4) { at(28 - 0, 24, () => { table(g, 0, 0, 'sofa'); for (const [x, y, d] of [[-7, -9, 'down'], [7, -9, 'down'], [-19, 2, 'right'], [19, 2, 'left']]) { chair(g, { x, y, dir: d }, 'sofa'); chairBack(g, { x, y, dir: d }, 'sofa'); } }); }
      else if (lv === 1) at(28, 26, () => { table(g, 0, 0, 'luoi'); chair(g, { x: -11, y: 2, dir: 'right' }, 'luoi'); chair(g, { x: 11, y: 2, dir: 'left' }, 'luoi'); });
      else if (lv === 2 || lv === 5) at(28, 16, () => { ledge(g, 0, 0); stool(g, -8, 10); stool(g, 8, 10); });
      else at(28, 24, () => { for (const [x, y, d] of [[0, -9, 'down'], [-14, 1, 'right'], [14, 1, 'left']]) chair(g, { x, y, dir: d }, 'ban', lv >= 6 ? 6 : 0); table(g, 0, 0, 'ban', lv >= 6 ? 6 : 0); for (const [x, y, d] of [[-14, 1, 'right'], [14, 1, 'left'], [0, 10, 'up']]) chairBack(g, { x, y, dir: d }, 'ban', lv >= 6 ? 6 : 0); });
      if (lv >= 6) at(28, 24, () => { table(g, 0, 0, 'ban', 6); });
    } else if (id === 'san') {
      g.save(); g.translate(0, -60); if (lv >= 2) { g.save(); g.beginPath(); g.rect(0, 60, w, h); g.clip(); deck(g, lv); g.restore(); } else { g.save(); g.beginPath(); g.rect(0, 60, w, h); g.clip(); floor(g, 0); if (lv === 1) grass(g, 0, 70, w, 30); g.restore(); } g.restore();
    } else if (id === 'den') {
      R(g, 0, 0, w, h, '#141a2c');
      if (lv === 0) { g.save(); g.translate(-4, -20); bulbs(g, 0, true); g.restore(); R(g, 0, 26, w, 14, '#4a5060'); }
      else if (lv >= 3) { g.save(); g.translate(-20, 4); R(g, 20, 13, 50, 20, '#141a2c'); neonFrame(g); neon(g, 0, true); g.restore(); }
      else { for (let i = 0; i < 6; i++) { const x = 4 + i * 9, y = 8 + Math.sin(i / 5 * Math.PI) * 6; R(g, x, y, 2, 2, '#ffe8a0'); if (i < 5) R(g, x + 4, y + 1, 4, 1, '#2a2a30'); if (lv >= 2 && i % 2) lantern(g, x, y + 2, i % 3, true, 0); } if (lv >= 2) lamp(g, 28, 34, 0); }
    } else if (id === 'cay') {
      if (lv === 0) planter(g, 28, 34);
      else if (lv === 1) { palm(g, 18, 36, 0); palm(g, 40, 36, 1); }
      else if (lv === 2) { for (let y = 2; y < 40; y += 3) for (let x = 6; x < 50; x += 3) { const r = hash(x * 5 + y * 3); R(g, x, y, 2, 2, r < 0.35 ? '#3a7a34' : r < 0.55 ? '#d8408a' : r < 0.66 ? '#f070b0' : '#4a8e3e'); } }
      else { for (let y = 4; y < 38; y += 2) for (let x = 10; x < 46; x += 2) { const r = hash(x * 9 + y); R(g, x, y, 2, 2, r < 0.4 ? '#2e6b2c' : r < 0.75 ? '#4a9a3a' : r < 0.85 ? '#6cbc50' : '#f2d36b'); } }
    } else if (id === 'quay') { g.save(); g.translate(-12, -32); bar(g, lv); g.restore(); }
    else if (id === 'loa') {
      if (lv === 0) { R(g, 18, 26, 20, 6, '#4a5060'); }
      else if (lv === 1) { g.save(); g.translate(-22, -26); speakers(g, 1); g.restore(); }
      else { g.save(); g.translate(-218, -42); speakers(g, lv); g.restore(); }
    } else if (id === 'mai') {
      R(g, 0, 0, w, 22, '#2a3a58');
      if (lv === 0) { for (let i = 0; i < 14; i++) R(g, (i * 7) % w, (i * 11) % 30, 1, 4, 'rgba(180,210,240,0.7)'); }
      else if (lv === 1) { g.save(); g.translate(28, 40); umbrellaOpen(g, 0, 0); g.restore(); R(g, 28, 8, 1, 30, '#5a4636'); }
      else if (lv === 2) { for (let x = 2; x < w - 2; x += 8) { R(g, x, 8, 4, 18, '#c8503a'); R(g, x + 4, 8, 4, 18, '#f2e8d8'); } R(g, 2, 26, w - 4, 2, '#c8503a'); R(g, 4, 28, 2, 10, '#5a5a62'); R(g, w - 6, 28, 2, 10, '#5a5a62'); }
      else { g.fillStyle = 'rgba(190,225,245,0.25)'; g.fillRect(2, 4, w - 4, 26); for (const x of [2, 20, 36, w - 4]) R(g, x, 4, 2, 34, '#3a4250'); R(g, 2, 4, w - 4, 1, '#3a4250'); R(g, 2, 18, w - 4, 1, '#3a4250'); }
    } else if (id === 'nuong') { if (lv === 0) R(g, 18, 26, 20, 6, '#4a5060'); else { g.save(); g.translate(-34, -88); grill(g, lv); g.restore(); } }
    else if (id === 'chieu') {
      if (lv === 0) R(g, 18, 26, 20, 6, '#4a5060');
      else { g.save(); g.translate(lv === 1 ? -220 : -222, lv === 1 ? -20 : -16); screenFrame(g, lv); screen(g, lv, 'bong', 3); g.restore(); }
    }
    return cv;
  }

  // ---------- Bước D: tình huống ----------
  // Băng rôn tiệc công ty treo trên lan can (cx giữa): vải đỏ hai lớp mép vàng, chữ vàng, dây buộc hai đầu, đuôi tua rủ, phấp phới nhẹ
  function partyBanner(g, cx, y, t) {
    const w = 84, x = Math.round(cx - w / 2), wv = i => Math.round(Math.sin(t * 2.4 + i * 0.35) * 0.6);
    for (const px of [x - 5, x + w + 3]) { R(g, px, y - 3, 2, 37 - y + 3, '#6a4a2a'); R(g, px, y - 3, 1, 37 - y + 3, '#8a6a42'); R(g, px - 1, y - 4, 4, 1, '#e8b040'); }   // hai cây sào buộc vào lan can
    for (let i = 0; i < w; i += 2) {
      const d = wv(i);
      R(g, x + i, y + d, 2, 12, '#b8282e'); R(g, x + i, y + d, 2, 1, '#e8b040'); R(g, x + i, y + 11 + d, 2, 1, '#e8b040');
      R(g, x + i, y + 1 + d, 2, 1, '#d84048'); R(g, x + i, y + 10 + d, 2, 1, '#8a1a22');
    }
    for (const [ex, sgn] of [[x - 3, -1], [x + w + 1, 1]]) { R(g, ex, y + 1, 3, 10, '#a0222a'); R(g, ex + (sgn < 0 ? 0 : 2), y + 11, 1, 3, '#e8b040'); R(g, ex + 1, y + 11, 1, 4, '#e8b040'); }
    g.save(); g.font = '8px "VT323", monospace'; g.textAlign = 'center';
    g.fillStyle = '#6a1016'; g.fillText('TIỆC CÔNG TY', cx + 1, y + 9);
    g.fillStyle = '#ffd166'; g.fillText('TIỆC CÔNG TY', cx, y + 8); g.restore();
  }
  // Chùm bóng bay buộc ở cột dây đèn (x, y gốc dây): 3 quả đỏ / vàng / trắng, đung đưa
  function balloons(g, x, y, t) {
    const C = [['#e5484f', '#ff8a8e', '#a8242a'], ['#f2c14a', '#fff0a8', '#b8862a'], ['#f4f0ea', '#ffffff', '#b8b0a6']];
    [[-5, -20], [0, -25], [5, -19]].forEach(([dx, dy], i) => {
      const sw = Math.round(Math.sin(t * 1.6 + i * 1.3) * 1.2), bx = x + dx + sw, by = y + dy, c = C[i];
      for (let k = 0; k < -dy - 6; k++) R(g, x + Math.round((dx + sw) * k / (-dy - 6)), y - k, 1, 1, 'rgba(240, 240, 240, 0.55)');   // dây
      R(g, bx - 2, by - 3, 5, 7, c[0]); R(g, bx - 3, by - 2, 7, 5, c[0]); R(g, bx - 2, by - 2, 2, 2, c[1]); R(g, bx + 2, by + 2, 1, 2, c[2]); R(g, bx - 1, by + 3, 3, 1, c[2]); R(g, bx, by + 4, 1, 1, c[2]);
    });
  }
  // Tim pixel 7×6 (x, y góc trên trái)
  function heart(g, x, y, c = '#e5484f', hi = '#ff9aa0') {
    R(g, x + 1, y, 2, 1, c); R(g, x + 4, y, 2, 1, c); R(g, x, y + 1, 7, 2, c); R(g, x + 1, y + 3, 5, 1, c); R(g, x + 2, y + 4, 3, 1, c); R(g, x + 3, y + 5, 1, 1, c);
    R(g, x + 1, y + 1, 1, 1, hi);
  }
  // Cổng hoa cầu hôn (cx giữa, y chân): khung vòm sắt trắng quấn hoa hồng trắng đỏ + lá, tim giữa vòm, nến dưới chân, cánh hồng rải trên sàn
  //   part 'floor': chỉ cánh hồng trên sàn (vẽ dưới người) · không có: khung, hoa, tim, nến
  function arch(g, cx, y, t, lit, part) {
    if (part === 'floor') { for (let i = 0; i < 26; i++) { const px = cx - 26 + hash(i * 3.1) * 52, py = y - 4 + hash(i * 5.7) * 22; R(g, px, py, 2, 1, i % 4 ? '#d8364a' : '#f4ece6'); } return; }
    const r = 21, top = y - 42;
    R(g, cx - r - 1, top + 10, 2, 42 - 10, '#e8e4dc'); R(g, cx + r - 1, top + 10, 2, 42 - 10, '#e8e4dc');      // hai cột
    R(g, cx - r - 2, y - 1, 4, 2, '#9a9490'); R(g, cx + r - 2, y - 1, 4, 2, '#9a9490');             // chân đế
    for (let a = 0; a <= 40; a++) {                                                               // vòm cung
      const an = Math.PI * a / 40, px = cx - Math.cos(an) * r, py = top + 10 - Math.sin(an) * 10;
      R(g, px - 1, py, 2, 2, '#e8e4dc');
    }
    const flowers = [];
    for (let a = 0; a <= 14; a++) { const an = Math.PI * a / 14; flowers.push([cx - Math.cos(an) * r, top + 10 - Math.sin(an) * 10]); }
    for (let yy = top + 15; yy < y - 4; yy += 5) { flowers.push([cx - r, yy]); flowers.push([cx + r, yy]); }
    flowers.forEach(([fx, fy], i) => {
      R(g, fx - 2, fy + 1, 2, 1, '#4f8a3a'); R(g, fx + 1, fy - 1, 2, 1, '#6aa84a');             // lá
      const c = i % 3 === 1 ? ['#f4ece6', '#ffffff', '#c8b8b0'] : ['#d8364a', '#ff7a88', '#8a1a2a'];
      R(g, fx - 1, fy - 1, 3, 3, c[0]); R(g, fx - 1, fy - 1, 1, 1, c[1]); R(g, fx + 1, fy + 1, 1, 1, c[2]);
    });
    const b = Math.round(Math.sin(t * 2) * 0.8);
    heart(g, cx - 3, top + 2 + b, '#ff5a6a', '#ffc0c8');                                         // tim treo giữa vòm
    R(g, cx, top - 1, 1, 3 + b, 'rgba(240, 240, 240, 0.7)');
    for (const dx of [-27, -25, 25, 27]) {                                                        // nến ly thuỷ tinh hai bên chân cổng
      const fl = Math.floor(t * 8 + dx) % 3;
      const cy = y - (dx % 2 ? 0 : 3);
      R(g, cx + dx - 1, cy - 4, 3, 5, 'rgba(220, 235, 245, 0.45)'); R(g, cx + dx, cy - 3, 1, 4, '#f4ece0');
      if (lit) { R(g, cx + dx, cy - 6 - (fl === 1 ? 1 : 0), 1, 2, '#ffd166'); R(g, cx + dx, cy - 5, 1, 1, '#ff8a3a'); }
    }
  }
  // Bão: mưa xối xiên mạnh theo gió, lá cây với khăn giấy bay ngang
  function storm(g, t, splashOk) {
    g.fillStyle = 'rgba(190, 215, 245, 0.55)';
    for (let i = 0; i < 170; i++) {
      const sx = hash(i * 2.3 + 7) * (W + 160) - 20, sp = 230 + hash(i * 8.7) * 90, y = ((hash(i * 4.1) * 270 + t * sp) % 270) - 60, x = sx - (y + 60) * 0.7;
      g.fillRect(Math.round(x), Math.round(y), 1, 1); g.fillRect(Math.round(x) - 1, Math.round(y) + 1, 1, 2); g.fillRect(Math.round(x) - 2, Math.round(y) + 3, 1, 2);
    }
    for (let i = 0; i < 30; i++) {
      const ph = (t * 2.2 + hash(i * 2.9)) % 1, x = 30 + hash(i * 11.3) * 270, y = 50 + hash(i * 6.1) * 134;
      if (splashOk && !splashOk(x, y)) continue;
      g.globalAlpha = 1 - ph; R(g, x - ph * 3, y, 1 + Math.round(ph * 5), 1, '#c8e4ff'); g.globalAlpha = 1;
    }
    for (let i = 0; i < 6; i++) {                                                                 // lá, khăn giấy bay
      const sp = 90 + hash(i * 3.3) * 70, x = W + 20 - ((t * sp + hash(i) * 400) % (W + 60)), y = 50 + hash(i * 7.7) * 120 + Math.sin(t * 6 + i) * 6;
      if (i % 3) { R(g, x, y, 3, 1, '#6aa84a'); R(g, x + 1, y + 1, 2, 1, '#4f8a3a'); } else { R(g, x, y, 3, 2, '#f4f0ea'); R(g, x + 2, y + 1, 1, 1, '#c8c0b8'); }
    }
  }
  // Tia chớp trên trời phố (x gốc trên)
  function bolt(g, x) {
    let px = x, py = -OY - 30;
    g.fillStyle = '#f4f8ff';
    while (py < 26) { const nx = px + Math.round((hash(px * 3 + py) - 0.5) * 8), ny = py + 4; for (let k = 0; k < 4; k++) g.fillRect(Math.round(px + (nx - px) * k / 4), py + k, 1, 1); px = nx; py = ny; }
  }

  DTC.CantinRoofArt = { W, H, OY, FLOOR_Y, BOT, room, sky, train, lift, bulbs, lamp, ledge, stool, table, chair, chairBack, drink, dirty,
    strings, lantern, neon, screen, beam, notes, smoke, umbrellaShut, umbrellaOpen, awning, glassRoof, rain, preview, DECK_LIGHTS, SCREEN, STRINGS,
    partyBanner, balloons, heart, arch, storm, bolt };
})();
