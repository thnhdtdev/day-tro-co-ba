// Hình quán ốc vỉa hè trước Trọ Xanh (KICH-BAN-QUAN-OC.md, data/oc.js). js/gfx/oc-scene.js và ngoài hẻm (oc-panel.js) dùng.
//   room(title)        : canvas vẽ sẵn (mặt tiền Trọ Xanh, vỉa hè gạch tàu, bó vỉa, lòng hẻm bê tông, xe đẩy inox của chú Hai). Gốc canvas ở y = TOP.
//   cartLive(g, t, on) : lửa bếp, chảo đảo, khói · basins(g, t): thau ốc dưới đất · cover(g): bạt trùm xe đẩy lúc dọn hàng
//   table(g, x, y)     : bàn nhựa thấp · stool(g, x, y, c) · sit(g, look, x, y, dir, mood): người ngồi ghế đẩu
//   plate(g, x, y, it, k) : dĩa ốc (k 0 đầy → 1 hết) · shells(g, x, y, n): vỏ ốc trên bàn · ground(g, x, y, kind): vỏ rơi dưới đất
//   readyPlates(g, n)  : dĩa nấu xong chờ bưng trên kệ xe đẩy · stack(g): ghế chồng, bàn gấp (đóng cửa)
//   bulbs(g, t, lit)   : dây đèn bóng tròn · night(g, d, lit, t): phủ tối, chừa vùng đèn · moto(g, x, y, dir, c, rider)
//   outside(g, x, gy, w, o) : quán nhỏ trên cảnh hẻm 47 / Trọ Xanh (o: { open, busy, lit, t, chu, setup })
// Đồ vẽ bằng bộ vẽ chung có viền của js/gfx/cafe-art.js (DTC.CafeArt.kit).
(function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const TEXT = '"VT323", monospace';
  const W = 288, TOP = -16, BOT = 214;
  const WALL_Y = 46, CURB_Y = 150, ROAD_Y = 156;
  const K = () => DTC.CafeArt.kit;
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  // Bảng màu: [viền, tối, giữa, sáng, bóng]
  const GR = ['#1f4f40', '#2f7a4c', '#4f9a6a', '#7cc08f', '#b8e4c4'];          // xanh Trọ Xanh
  const MINT = ['#7fa890', '#bcd6c2', '#dcecdf', '#eef7f0', '#ffffff'];        // tường sơn xanh nhạt
  const INOX = ['#3e4650', '#7d8792', '#aeb7c0', '#d6dde3', '#f4f7f9'];
  const RED = ['#5a1a14', '#a0322a', '#c8443a', '#e5534b', '#f49080'];         // nhựa đỏ
  const BLUE = ['#14304e', '#245a8a', '#3d6fa8', '#5a8ac8', '#9cc0e8'];        // nhựa xanh dương
  const BLK = ['#14141a', '#24242c', '#34343e', '#4a4a56', '#6a6a78'];
  const GAS = ['#4a1410', '#8a2a20', '#c8443a', '#e5604b', '#f0907a'];
  const TARP = ['#1c3a5a', '#2f5a8a', '#3f74a8', '#5a92c4', '#8ab8e0'];

  // ---------- Phần vẽ sẵn ----------
  function facade(g, title) {
    const k = K();
    R(g, 0, TOP, W, WALL_Y - TOP, MINT[2]);
    for (let y = TOP + 4; y < WALL_Y - 4; y += 6) R(g, 0, y, W, 1, MINT[1]);        // vệt sơn lăn
    R(g, 0, WALL_Y - 5, W, 5, '#9fbfa8'); R(g, 0, WALL_Y - 5, W, 1, '#c4dccb'); R(g, 0, WALL_Y - 1, W, 1, '#6f8f78');   // chân tường ốp đá
    // Bảng hiệu xanh chữ vàng giữa trên (chữ vẽ mỗi khung ở labels)
    k.box(g, 96, TOP + 2, 96, 11, GR, { noHi: true }); R(g, 96, TOP + 2, 96, 1, GR[3]);
    R(g, 98, TOP + 12, 2, 4, '#5b6a62'); R(g, 188, TOP + 12, 2, 4, '#5b6a62');
    // Hai cửa sổ phòng tầng trệt, khung nhôm xanh lá, mái che nhỏ
    for (const wx of [24, 214]) {
      R(g, wx - 3, 6, 56, 3, GR[1]); R(g, wx - 3, 6, 56, 1, GR[3]);
      k.box(g, wx, 10, 50, 20, GR, { noHi: true });
      R(g, wx, 10, 50, 20, '#a9d6c0'); R(g, wx, 10, 50, 3, '#c8e8d8');
      R(g, wx + 24, 10, 2, 20, GR[1]); R(g, wx + 3, 13, 6, 1, '#e8f6ee'); R(g, wx + 29, 13, 6, 1, '#e8f6ee');
      R(g, wx + 2, 22, 20, 7, '#88b8a4'); R(g, wx + 28, 22, 20, 7, '#88b8a4');                    // rèm dưới
      for (let i = 0; i < 5; i++) R(g, wx + 4 + i * 4, 22, 1, 7, '#9cc8b4');
    }
    // Cổng sắt xếp giữa
    const gx = 120, gw = 48;
    R(g, gx - 4, 2, gw + 8, WALL_Y - 2, '#e9f2ea'); R(g, gx - 4, 2, 3, WALL_Y - 2, '#bcd6c2'); R(g, gx + gw + 1, 2, 3, WALL_Y - 2, '#bcd6c2');
    R(g, gx, 4, gw, WALL_Y - 4, '#1e2a24');
    for (let x = gx + 1; x < gx + gw; x += 3) { R(g, x, 4, 1, WALL_Y - 5, '#5b6a62'); R(g, x + 1, 4, 1, WALL_Y - 5, '#3a4840'); }
    for (const y of [8, 20, 32]) R(g, gx, y, gw, 1, '#6d7c74');
    R(g, gx + gw / 2 - 1, 4, 2, WALL_Y - 5, '#8a9a90');
    // Số nhà, ổ điện, đồng hồ điện
    R(g, gx - 14, 12, 8, 5, '#3d6fa8'); R(g, gx - 13, 13, 6, 3, '#e8eef4');
    R(g, 92, 14, 9, 11, '#d8dcd6'); R(g, 93, 15, 7, 6, '#9aa3ad'); R(g, 94, 16, 5, 2, '#2b2b33');
    // Chậu cây hai bên cổng
    for (const px of [gx - 12, gx + gw + 5]) { R(g, px, WALL_Y - 9, 7, 7, '#b0563c'); R(g, px, WALL_Y - 9, 7, 1, '#d07a5a'); R(g, px - 1, WALL_Y - 17, 9, 8, '#3d7f42'); R(g, px, WALL_Y - 18, 6, 4, '#6aa65a'); R(g, px + 2, WALL_Y - 16, 2, 2, '#f28bc0'); }
    // Góc trái (sau xe đẩy): đèn tuýp gắn tường, móc treo vá, tấm bảng giá viết tay
    R(g, 14, 6, 40, 3, '#d8dcd6'); R(g, 16, 7, 36, 1, '#ffffff');
    k.box(g, 64, 12, 22, 16, ['#5a3a22', '#8a5a36', '#c8a070', '#e8c890', '#fff0c8'], { noHi: true });
    R(g, 65, 13, 20, 14, '#f4ecd8');
    for (let i = 0; i < 4; i++) { R(g, 67, 15 + i * 3, 9, 1, '#5a4636'); R(g, 79, 15 + i * 3, 4, 1, '#c8443a'); }
  }
  function sidewalk(g) {
    for (let y = WALL_Y; y < CURB_Y; y += 10) for (let x = 0; x < W; x += 10) {      // gạch tàu đỏ, chỗ mòn, chỗ bể
      const h = hash(x * 0.37 + y * 1.13), base = h < 0.15 ? '#b8664a' : h < 0.55 ? '#c4745a' : '#cc7e62';
      R(g, x, y, 10, 10, base);
      R(g, x, y, 10, 1, '#a85a40'); R(g, x, y, 1, 10, '#a85a40');
      R(g, x + 1, y + 1, 8, 1, '#d8927a'); R(g, x + 1, y + 1, 1, 8, '#d48a70');
      R(g, x + 1, y + 9, 9, 1, '#b4644a'); R(g, x + 9, y + 2, 1, 7, '#b86a50');
      if (h > 0.9) { R(g, x + 3, y + 4, 4, 1, '#94503a'); R(g, x + 6, y + 5, 1, 2, '#94503a'); }   // nứt
      if (h > 0.6 && h < 0.66) R(g, x + 4, y + 6, 2, 2, '#b06048');
    }
    for (let x = 0; x < W; x += 3) if (hash(x) > 0.55) R(g, x, WALL_Y, 1, 1, '#7aa06a');                 // rêu chân tường
    // Bó vỉa
    R(g, 0, CURB_Y, W, 6, '#a8a49c'); R(g, 0, CURB_Y, W, 1, '#c8c4bc'); R(g, 0, CURB_Y + 5, W, 1, '#7c7870');
    for (let x = 0; x < W; x += 24) R(g, x, CURB_Y + 1, 1, 4, '#8c887f');
  }
  function road(g) {
    R(g, 0, ROAD_Y, W, BOT - ROAD_Y, '#8e8b85');
    for (let i = 0; i < 260; i++) { const x = Math.floor(hash(i * 3.1) * W), y = ROAD_Y + Math.floor(hash(i * 7.7) * (BOT - ROAD_Y)); R(g, x, y, 1, 1, hash(i) > 0.5 ? '#9c9993' : '#7f7c76'); }
    R(g, 0, ROAD_Y, W, 2, '#6f6c66');                                                                   // rãnh nước sát bó vỉa
    for (let x = 6; x < W; x += 9) R(g, x, ROAD_Y, 1, 2, '#5a5752');
    // Vết nứt, nắp cống, vá nhựa đường
    for (const [x, y] of [[64, 176], [200, 196], [248, 170]]) { R(g, x, y, 7, 1, '#6c6963'); R(g, x + 6, y + 1, 5, 1, '#6c6963'); R(g, x + 10, y + 2, 1, 2, '#6c6963'); }
    R(g, 150, 190, 16, 10, '#5e5b56'); R(g, 151, 191, 14, 8, '#6e6b65'); for (let i = 0; i < 4; i++) R(g, 153 + i * 3, 192, 1, 6, '#4f4c47');
    R(g, 92, 198, 22, 9, '#6a6862'); R(g, 93, 199, 20, 7, '#76736d');
  }
  // Xe đẩy inox của chú Hai: tủ kính ốc sống, bếp ga hai lò, kệ dĩa, bình ga dưới
  const CART = { x: 12, y: 62, w: 62, h: 18, side: 16 };
  function cart(g) {
    const k = K(), c = CART;
    k.shadow(g, c.x - 2, c.y + c.h + c.side + 2, c.w + 4);
    // thân tủ inox phía trước, chân bánh xe
    R(g, c.x - 1, c.y + c.h - 1, c.w + 2, c.side + 2, INOX[0]); R(g, c.x, c.y + c.h, c.w, c.side, INOX[2]);
    R(g, c.x, c.y + c.h, c.w, 1, INOX[3]); R(g, c.x, c.y + c.h + c.side - 1, c.w, 1, INOX[1]);
    for (let x = c.x + 4; x < c.x + c.w - 2; x += 8) R(g, x, c.y + c.h + 2, 1, c.side - 4, INOX[3]);
    for (const wx of [c.x + 3, c.x + c.w - 8]) { R(g, wx, c.y + c.h + c.side, 5, 3, BLK[0]); R(g, wx + 1, c.y + c.h + c.side, 3, 2, BLK[2]); }
    // bảng ỐC chữ đỏ nền vàng trên thân tủ (chữ điểm 5×7, dấu mũ + sắc)
    const sx = c.x + 20, sy = c.y + c.h + 3;
    R(g, sx - 1, sy - 1, 24, 11, '#8a2f2a'); R(g, sx, sy, 22, 9, '#ffd166'); R(g, sx, sy, 22, 1, '#fff0b0'); R(g, sx, sy + 8, 22, 1, '#e0a83a');
    const BM = { O: ['01110', '10001', '10001', '10001', '01110'], C: ['01111', '10000', '10000', '10000', '01111'] };
    [['O', sx + 4], ['C', sx + 12]].forEach(([ch, lx]) => BM[ch].forEach((row, j) => [...row].forEach((v, i) => { if (v === '1') R(g, lx + i, sy + 3 + j, 1, 1, '#c8443a'); })));
    for (const [dx, dy] of [[5, 2], [6, 1], [7, 2], [9, 1], [10, 0]]) R(g, sx + dx, sy + dy, 1, 1, '#c8443a');   // dấu mũ + sắc
    // mặt bàn inox
    k.box(g, c.x, c.y, c.w, c.h, INOX, {});
    // tủ kính ốc sống bên trái (ba khay)
    const tx = c.x + 2, ty = c.y + 2;
    R(g, tx - 1, ty - 9, 32, 19, '#5a6a72'); R(g, tx, ty - 8, 30, 17, '#cfe6ee'); R(g, tx, ty - 8, 30, 2, '#eef8fc');
    const trays = [['#7a4a2a', '#a8703a'], ['#d8c8a8', '#f0e4c8'], ['#3a3026', '#6a5a46']];
    trays.forEach(([a, b], i) => {
      const x0 = tx + 1 + i * 10;
      R(g, x0, ty - 2, 9, 9, '#e8eef4'); R(g, x0, ty - 2, 9, 1, '#ffffff');
      for (let j = 0; j < 9; j++) R(g, x0 + 1 + (j % 3) * 3, ty - 1 + Math.floor(j / 3) * 2.5, 2, 2, j % 2 ? a : b);
    });
    R(g, tx + 4, ty - 7, 1, 6, '#ffffff'); R(g, tx + 14, ty - 7, 1, 4, '#ffffff');                  // vệt kính
    // bếp ga hai lò bên phải
    const bx = c.x + 36;
    R(g, bx, c.y + 3, 22, 12, BLK[1]); R(g, bx, c.y + 3, 22, 1, BLK[3]);
    for (const ox of [5, 16]) { R(g, bx + ox - 3, c.y + 6, 7, 6, BLK[0]); R(g, bx + ox - 2, c.y + 7, 5, 4, BLK[2]); R(g, bx + ox, c.y + 8, 1, 2, '#6a6a78'); }
    R(g, bx + 2, c.y + 13, 2, 2, '#c8443a'); R(g, bx + 18, c.y + 13, 2, 2, '#c8443a');            // núm vặn
    // chai tương ớt, dầu, hũ muối bên mép
    R(g, c.x + c.w - 4, c.y - 5, 3, 6, '#c8443a'); R(g, c.x + c.w - 4, c.y - 6, 3, 1, '#f4f1ea');
    R(g, c.x + c.w - 8, c.y - 4, 3, 5, '#e8c04a'); R(g, c.x + c.w - 8, c.y - 5, 3, 1, '#3a8a4a');
    // bình ga đỏ dưới gầm bên trái
    k.shadow(g, c.x - 10, c.y + 33, 11);
    R(g, c.x - 9, c.y + 19, 9, 14, GAS[0]); R(g, c.x - 8, c.y + 18, 7, 1, GAS[0]); R(g, c.x - 8, c.y + 19, 7, 13, GAS[2]); R(g, c.x - 8, c.y + 19, 2, 12, GAS[3]); R(g, c.x - 7, c.y + 20, 1, 4, GAS[4]); R(g, c.x - 2, c.y + 20, 1, 12, GAS[1]);
    R(g, c.x - 8, c.y + 24, 7, 1, GAS[1]); R(g, c.x - 6, c.y + 15, 3, 3, INOX[0]); R(g, c.x - 5, c.y + 15, 1, 3, INOX[3]);   // bình ga: đai, van
    // kệ dĩa bên phải xe (dĩa nấu xong đặt ở đây)
    R(g, c.x + c.w, c.y + 10, 12, 10, INOX[0]); R(g, c.x + c.w + 1, c.y + 11, 10, 8, INOX[2]); R(g, c.x + c.w + 1, c.y + 11, 10, 1, INOX[4]);
    R(g, c.x + c.w + 2, c.y + 20, 1, 12, INOX[1]); R(g, c.x + c.w + 9, c.y + 20, 1, 12, INOX[1]);
  }
  // Thùng xốp đá, bình trà đá, ghế chờ cạnh tường; sọt rác góc phải
  function props(g) {
    const k = K();
    k.box(g, 92, 52, 16, 10, ['#9aa3ad', '#d8dcd6', '#f4f4f0', '#ffffff', '#ffffff'], {});            // thùng xốp
    R(g, 93, 52, 14, 2, '#e4e8ec'); R(g, 96, 49, 8, 4, '#c8443a'); R(g, 96, 49, 8, 1, '#e5534b');       // bình trà đá đỏ trên nắp
    R(g, 100, 47, 2, 2, '#f4f1ea');
    for (let i = 0; i < 3; i++) { R(g, 110 + i * 3, 56, 2, 4, '#e8f4f8'); R(g, 110 + i * 3, 56, 2, 1, '#ffffff'); }   // ly nhựa úp
    R(g, 268, 54, 11, 12, '#2f5f36'); R(g, 267, 53, 13, 2, '#3d7a44'); R(g, 270, 56, 7, 1, '#4f9a54');   // sọt rác xanh
  }
  let roomCv = null, roomKey = '';
  function room(title) {
    const key = title || '';
    if (roomCv && roomKey === key) return roomCv;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = BOT - TOP;
    const g = cv.getContext('2d');
    g.translate(0, -TOP);
    facade(g, title); sidewalk(g); road(g); cart(g); props(g);
    roomCv = cv; roomKey = key;
    return cv;
  }
  function labels(g, title) {
    g.font = '8px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#ffd166';
    g.fillText((title || 'Trọ Xanh').toUpperCase(), 144, TOP + 10);
    g.font = '5px ' + TEXT; g.fillStyle = '#2f7a4c'; g.fillText('47', 114, 16.5);
    g.font = '5px ' + TEXT; g.fillStyle = '#c8443a'; g.fillText('ỐC', 75, 14);
  }

  // ---------- Phần động ----------
  function cartLive(g, t, on, cooking) {
    const c = CART, bx = c.x + 36;
    if (!on) return;
    // lửa xanh dưới chảo, chảo đen đảo, khói bốc
    for (const [ox, big] of [[5, true], [16, false]]) {
      const f = Math.floor(t * 12 + ox) % 3;
      R(g, bx + ox - 3, c.y + 10, 7, 2, '#3a6aff'); R(g, bx + ox - 2 + (f === 1 ? 1 : 0), c.y + 9, 3, 1, '#8ab0ff');
      if (cooking && big) { R(g, bx + ox - 2, c.y + 8 - f, 2, 2, '#ffb43a'); R(g, bx + ox + 1, c.y + 9 - (f % 2), 1, 1, '#ffe08a'); }
    }
    const wob = cooking ? Math.round(Math.sin(t * 9) * 1.5) : 0;
    const wx = bx + 5 + wob, wy = c.y + 2;
    // chảo gang tròn: vành sáng trên-trái, lòng tối, đồ xào đảo nhảy
    R(g, wx - 6, wy, 12, 1, BLK[0]); R(g, wx - 7, wy + 1, 14, 6, BLK[0]); R(g, wx - 6, wy + 7, 12, 1, BLK[0]);
    R(g, wx - 6, wy + 1, 12, 6, BLK[2]); R(g, wx - 5, wy + 1, 10, 1, BLK[4]); R(g, wx - 6, wy + 2, 1, 3, BLK[3]);
    R(g, wx - 4, wy + 2, 9, 4, BLK[1]);
    if (cooking) {
      const j = Math.floor(t * 8) % 2;
      R(g, wx - 3, wy + 3 - j, 3, 2, '#a8582a'); R(g, wx, wy + 2 + j, 3, 2, '#c8743a'); R(g, wx + 1, wy + 3, 2, 1, '#e8a060');
      R(g, wx - 2, wy + 2, 1, 1, '#4f9e4a'); R(g, wx + 3, wy + 4 - j, 1, 1, '#e5534b'); R(g, wx - 1, wy + 4, 2, 1, '#f2c84a');
      if (j) R(g, wx + 2, wy - 1, 1, 1, '#c8743a');                                                                                       // miếng ốc văng lên
    }
    R(g, wx + 7, wy + 3, 7, 2, BLK[0]); R(g, wx + 7, wy + 3, 7, 1, BLK[3]); R(g, wx + 12, wy + 3, 4, 2, '#5a3a22'); R(g, wx + 12, wy + 3, 4, 1, '#8a5a36');   // cán chảo                                                            // cán chảo
    R(g, bx + 13, c.y + 3, 8, 6, INOX[0]); R(g, bx + 14, c.y + 3, 6, 5, INOX[2]); R(g, bx + 14, c.y + 3, 6, 1, INOX[4]);                    // nồi nghêu hấp
    // khói
    for (let i = 0; i < (cooking ? 5 : 2); i++) {
      const p = (t * 0.7 + i * 0.23) % 1, sx = wx + Math.sin(t * 2 + i * 1.7) * 3 + i - 2, sy = wy - p * 26;
      g.globalAlpha = (1 - p) * 0.55; R(g, sx, sy, 3 + Math.floor(p * 3), 2 + Math.floor(p * 2), '#f4f4f0'); g.globalAlpha = 1;
    }
  }
  // Ba thau nhựa tròn dưới đất trước xe đẩy: nước sủi bọt, ốc nằm dưới đáy (thau đỏ ốc hút, thau xanh nghêu, thau xanh lá sò huyết)
  function tub(g, cx, cy, rx, ry, P) {
    for (let yy = -ry; yy <= ry; yy++) {
      const w = Math.round(rx * Math.sqrt(1 - (yy * yy) / (ry * ry + 0.5)));
      R(g, cx - w - 1, cy + yy, w * 2 + 2, 1, P[0]);
    }
    for (let yy = -ry + 1; yy <= ry; yy++) {
      const w = Math.round((rx - 1) * Math.sqrt(1 - (yy * yy) / (ry * ry + 0.5)));
      R(g, cx - w, cy + yy, w * 2, 1, yy < -ry + 2 ? P[4] : yy > ry - 2 ? P[1] : P[2]);
    }
  }
  function basins(g, t) {
    const L = [[22, 108, RED, '#7a4a2a', '#a8703a'], [44, 112, BLUE, '#d8c8a8', '#f0e4c8'], [66, 107, ['#1f4f2a', '#2f7a3c', '#4f9e4a', '#7cc06a', '#b0e09a'], '#5a2a26', '#8a4a3a']];
    for (const [x, y, P, a, b] of L) {
      K().shadow(g, x - 9, y + 5, 19);
      tub(g, x, y, 10, 5, P);
      tub(g, x, y, 7, 3, ['#4a7890', '#5f8ea8', '#7aa8c0', '#7aa8c0', '#a8d0e0']);         // mặt nước
      for (let j = 0; j < 9; j++) { const dx = -5 + (j % 5) * 2.5 + (j > 4 ? 1 : 0), dy = -1 + Math.floor(j / 5) * 2; R(g, x + dx, y + dy, 2, 1, j % 2 ? a : b); }
      const ph = (t * 1.3 + x * 0.07) % 1;                                                   // bọt sủi từ máy sục khí
      g.globalAlpha = 1 - ph; R(g, x + 3 - Math.round(ph * 2), y - 1 - Math.round(ph * 2), 1, 1, '#ffffff'); R(g, x - 4 + Math.round(ph * 3), y + 1 - Math.round(ph), 1, 1, '#e8f6fc'); g.globalAlpha = 1;
    }
    R(g, 78, 114, 1, 6, '#2b2b33'); R(g, 76, 112, 5, 3, '#3a3a44'); R(g, 77, 113, 1, 1, '#7fd08f');   // máy sục khí nhỏ, đèn xanh
  }
  // Bạt xanh trùm xe đẩy lúc chưa bán
  function cover(g) {
    const c = CART;
    R(g, c.x - 3, c.y - 10, c.w + 6, c.h + c.side + 12, TARP[0]); R(g, c.x - 2, c.y - 9, c.w + 4, c.h + c.side + 10, TARP[2]);
    for (let x = c.x; x < c.x + c.w; x += 7) R(g, x, c.y - 9, 2, c.h + c.side + 10, TARP[1]);
    R(g, c.x - 2, c.y - 9, c.w + 4, 2, TARP[3]); R(g, c.x + 4, c.y - 7, 14, 1, TARP[4]);
    R(g, c.x - 3, c.y + c.h + 4, c.w + 6, 1, '#d8c890');                                                // dây ràng
  }
  // Bàn nhựa thấp (mặt 24×13, mặt trước 3, chân ngắn): viền sẫm cùng màu, mép trên-trái sáng, gờ vành bàn, vệt bóng
  function table(g, x, y, P = BLUE) {
    const k = K();
    k.slab(g, x - 12, y - 7, 24, 13, 3, P, { legs: 2 });
    R(g, x - 10, y - 5, 20, 9, P[3]); R(g, x - 10, y - 5, 20, 1, P[4]); R(g, x - 10, y - 5, 1, 9, P[4]);   // lòng bàn lõm, vành nổi
    R(g, x - 10, y + 3, 20, 1, P[2]); R(g, x + 9, y - 4, 1, 8, P[2]);
    R(g, x - 8, y - 4, 5, 1, '#ffffff'); R(g, x - 9, y - 3, 1, 2, '#ffffff');                              // bóng nhựa
    for (let i = -6; i < 9; i += 5) R(g, x + i, y + 7, 2, 1, P[1]);                                      // gân mặt trước
  }
  // Ghế đẩu nhựa nhìn xéo: mặt tròn có lỗ giữa, vành sáng trên-trái, thân loe tối, bốn chân
  function stool(g, x, y, P = RED) {
    x = Math.round(x); y = Math.round(y);
    K().shadow(g, x - 4, y + 5, 9);
    R(g, x - 4, y + 1, 9, 5, P[0]); R(g, x - 3, y + 2, 7, 3, P[1]); R(g, x - 3, y + 2, 1, 3, P[2]);       // thân loe
    R(g, x - 3, y + 5, 1, 1, P[0]); R(g, x + 3, y + 5, 1, 1, P[0]);                                       // chân
    R(g, x - 3, y - 3, 7, 1, P[0]); R(g, x - 4, y - 2, 9, 3, P[0]); R(g, x - 3, y + 1, 7, 1, P[0]);      // viền mặt ghế
    R(g, x - 3, y - 2, 7, 3, P[3]); R(g, x - 2, y - 2, 5, 1, P[4]); R(g, x - 3, y - 1, 1, 1, P[4]);      // mặt ghế sáng trên-trái
    R(g, x + 2, y, 1, 1, P[2]); R(g, x - 2, y, 4, 1, P[2]);
    R(g, x, y - 1, 1, 1, P[1]);                                                                            // lỗ giữa
  }
  // Người ngồi ghế đẩu: vẽ tới hông, mặt ghế, chân thò (như cô Tư ngoài hẻm)
  function sit(g, look, x, y, dir, mood, frame = 0) {
    const S = DTC.Sprites, cv = S.get(look, dir, frame, mood), keep = 26, X = Math.round(x), Y = Math.round(y);
    g.drawImage(cv, 0, 0, cv.width, keep, X - S.ox, Y - 2 - keep, cv.width, keep);
    if (dir === 'down') { R(g, X - 3, Y - 1, 2, 1, '#3a2a22'); R(g, X + 1, Y - 1, 2, 1, '#3a2a22'); }
    else if (dir === 'left' || dir === 'right') R(g, X + (dir === 'left' ? -5 : 3), Y - 1, 2, 1, '#3a2a22');
  }
  // Dĩa ốc 9×6 nhìn xéo: vành sứ sáng trên-trái, đồ ăn chất đống có sáng tối, nước sốt; k 0 đầy → 1 ăn hết (còn sốt, vài cọng rau)
  const FOOD = {
    '#c8743a': ['#6a3a1c', '#a8582a', '#c8743a', '#e8a060'],      // ốc hút xào dừa: nâu cam
    '#f2c84a': ['#a8781a', '#d8a82a', '#f2c84a', '#fff09a'],      // bắp xào bơ: vàng
    '#e8dcc0': ['#8a7a5a', '#c8b890', '#e8dcc0', '#fffaf0'],      // nghêu hấp: trắng ngà
  };
  function plate(g, x, y, it, k = 0) {
    x = Math.round(x); y = Math.round(y);
    const F = FOOD[it.color] || ['#5a3a22', '#8a5a3a', it.color, '#ffffff'];
    R(g, x - 4, y - 2, 9, 1, '#8a929c'); R(g, x - 5, y - 1, 11, 3, '#8a929c'); R(g, x - 4, y + 2, 9, 1, '#8a929c');   // viền sứ
    R(g, x - 4, y - 1, 9, 3, '#f4f6f8'); R(g, x - 3, y - 1, 7, 1, '#ffffff'); R(g, x - 4, y + 1, 9, 1, '#d8dde3');    // lòng dĩa
    if (k >= 1) { R(g, x - 2, y, 4, 1, F[1]); R(g, x + 2, y - 1, 1, 1, '#4f9e4a'); return; }
    const n = Math.max(1, Math.round((1 - k) * 4));
    // đống đồ ăn: 4 ô chất lên giữa dĩa, mép trên sáng
    const pile = [[-2, -1], [0, -1], [-1, -2], [1, -2]].slice(0, n);
    for (const [dx, dy] of pile) { R(g, x + dx, y + dy, 2, 2, F[1]); R(g, x + dx, y + dy, 2, 1, F[2]); }
    if (n >= 3) { R(g, x - 1, y - 2, 1, 1, F[3]); R(g, x + 2, y - 1, 1, 1, F[3]); }
    if (it.shell && n >= 2) R(g, x - 3, y, 1, 1, it.shell);
    R(g, x + 3, y, 1, 1, '#4f9e4a'); if (n >= 4) R(g, x + 1, y - 3, 1, 1, '#e5534b');                    // rau răm, ớt
  }
  // Vỏ ốc, khăn giấy chất trên bàn (n 1–6)
  function shells(g, x, y, n) {
    R(g, x - 3, y - 2, 6, 4, '#d8dde3'); R(g, x - 2, y - 2, 4, 1, '#f4f6f8');                            // cái chén đựng vỏ
    for (let i = 0; i < n + 2; i++) { const a = hash(x + i * 3.7), b = hash(y + i * 5.3); R(g, x - 4 + Math.floor(a * 9), y - 3 + Math.floor(b * 6), 2, 1, i % 3 ? '#7a4a2a' : '#e8d8b8'); }
    if (n >= 3) { R(g, x - 9, y - 1, 3, 3, '#f4f4f0'); R(g, x - 8, y, 1, 1, '#d8dcd6'); }                 // khăn giấy vo
  }
  // Rác dưới đất (to hơn một chút để thấy mà quét): kind 0 vỏ ốc xoắn nâu · 1 vỏ nghêu trắng · 2 lõi bắp · 3 khăn giấy vo
  function ground(g, x, y, kind) {
    x = Math.round(x); y = Math.round(y);
    if (kind === 0) { R(g, x, y, 4, 2, '#5a3a1c'); R(g, x + 1, y - 1, 2, 1, '#8a5a32'); R(g, x + 1, y, 1, 1, '#c8904a'); }
    else if (kind === 1) { R(g, x, y, 4, 2, '#b8aa8c'); R(g, x, y, 3, 1, '#f4ecd8'); R(g, x + 1, y, 1, 1, '#ffffff'); }
    else if (kind === 2) { R(g, x, y, 5, 2, '#a88a3a'); R(g, x, y, 5, 1, '#e8c860'); R(g, x + 1, y, 1, 1, '#fff09a'); }
    else { R(g, x, y - 1, 3, 3, '#c8ccd0'); R(g, x, y - 1, 2, 2, '#ffffff'); }
  }
  // Dĩa nấu xong chờ bưng trên kệ xe đẩy (chồng xéo, có hơi nóng)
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
  // Đóng cửa: ghế chồng, bàn gấp dựa tường cạnh xe đẩy
  function stack(g) {
    for (let i = 0; i < 6; i++) stool(g, 92, 74 - i * 3, i % 2 ? BLUE : RED);
    for (let i = 0; i < 3; i++) { R(g, 106 + i * 2, 50, 2, 24, BLUE[0]); R(g, 107 + i * 2, 51, 1, 22, BLUE[2]); }
  }
  // ---------- Dây đèn ----------
  // Dây dọc mặt tiền + một dây kéo xéo ra cột tre sát bó vỉa
  const STR = [
    { a: [80, 38], b: [282, 38], sag: 5 },
    { a: [196, 40], b: [276, 120], sag: 8 },
    { a: [84, 40], b: [104, 120], sag: 6 },
  ];
  const POLES = [[276, 148], [104, 148]];
  function bulbPts() {
    const out = [];
    for (const s of STR) {
      const len = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), n = Math.floor(len / 16);
      for (let i = 1; i < n; i++) { const k = i / n; out.push([s.a[0] + (s.b[0] - s.a[0]) * k, s.a[1] + (s.b[1] - s.a[1]) * k + Math.sin(k * Math.PI) * s.sag + 3]); }
    }
    return out;
  }
  let BULBS = null;
  function poles(g) {
    for (const [x, y] of POLES) { R(g, x - 1, y - 30, 3, 30, '#8a6a3a'); R(g, x, y - 30, 1, 30, '#b8945a'); for (let j = y - 26; j < y; j += 7) R(g, x - 1, j, 3, 1, '#6a4a22'); R(g, x - 3, y - 1, 7, 2, '#5a4a3a'); }
  }
  function bulbs(g, t, lit) {
    BULBS = BULBS || bulbPts();
    g.fillStyle = '#2b2b33';
    for (const s of STR) {
      const len = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), n = Math.ceil(len / 2);
      for (let i = 0; i <= n; i++) { const k = i / n; g.fillRect(Math.round(s.a[0] + (s.b[0] - s.a[0]) * k), Math.round(s.a[1] + (s.b[1] - s.a[1]) * k + Math.sin(k * Math.PI) * s.sag), 1, 1); }
    }
    BULBS.forEach(([x, y], i) => {
      const on = lit && !(Math.floor(t * 3 + i * 7) % 23 === 0);                                   // thỉnh thoảng một bóng chập chờn
      R(g, x - 1, y - 2, 3, 1, '#3a3a40');
      R(g, x - 1, y - 1, 3, 3, on ? '#ffe9a0' : '#d8d4c4'); R(g, x, y - 1, 1, 1, on ? '#ffffff' : '#f0ece0');
    });
  }
  // Phủ tối buổi tối: chừa vùng sáng quanh bóng đèn, đèn tuýp, lửa bếp (pixel, ba nấc)
  let maskCv = null, maskKey = '';
  function night(g, d, lit, t) {
    if (d <= 0.02) return;
    BULBS = BULBS || bulbPts();
    const key = Math.round(d * 20) + '|' + lit;
    if (!maskCv || maskKey !== key) {
      maskKey = key;
      maskCv = maskCv || document.createElement('canvas'); maskCv.width = W; maskCv.height = BOT - TOP;
      const m = maskCv.getContext('2d');
      m.clearRect(0, 0, W, BOT - TOP);
      m.fillStyle = 'rgba(14, 18, 44, ' + (0.62 * d).toFixed(3) + ')'; m.fillRect(0, 0, W, BOT - TOP);
      if (lit) {
        m.globalCompositeOperation = 'destination-out';
        const hole = (x, y, r, a, sy = 1) => { m.fillStyle = 'rgba(0,0,0,' + a + ')'; for (let yy = -r; yy <= r; yy++) { const w = Math.round(Math.sqrt(r * r - yy * yy)); if (w) m.fillRect(Math.round(x - w), Math.round(y - TOP + yy * sy), w * 2, Math.max(1, Math.round(sy))); } };
        for (const [x, y] of BULBS) { if (y < WALL_Y) { hole(x, y + 4, 7, 0.2, 0.8); continue; } hole(x, y + 12, 18, 0.16, 0.7); hole(x, y + 9, 10, 0.24, 0.7); hole(x, y + 5, 4, 0.3); }
        for (const [x, y] of BULBS) if (y < WALL_Y) hole(x, WALL_Y + 22, 16, 0.12, 0.6);         // dây đèn sát tường: hắt xuống vỉa hè
        hole(40, 40, 30, 0.22, 0.8); hole(40, 52, 18, 0.25, 0.8);                                          // đèn tuýp trên xe đẩy
        m.globalCompositeOperation = 'source-over';
      }
    }
    g.drawImage(maskCv, 0, TOP);
    if (!lit) return;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const [x, y] of BULBS) { g.fillStyle = 'rgba(70, 48, 12, ' + (0.35 * d).toFixed(3) + ')'; g.fillRect(Math.round(x) - 3, Math.round(y) - 3, 7, 7); }
    const fl = 0.3 + 0.1 * Math.sin(t * 13);
    g.fillStyle = 'rgba(90, 40, 10, ' + (fl * d).toFixed(3) + ')'; g.fillRect(CART.x + 34, CART.y - 4, 26, 14);   // hắt lửa bếp
    g.restore();
  }
  // ---------- Xe máy chạy ngang lòng hẻm (nhìn ngang, người ngồi) ----------
  function moto(g, x, y, dir, c, rider) {
    x = Math.round(x); y = Math.round(y);
    const f = dir === 'right' ? 1 : -1, M = (dx, dy, w, h, col) => R(g, f > 0 ? x + dx : x - dx - w + 1, y + dy, w, h, col);
    const dk = shade(c, -0.35), lt = shade(c, 0.3);
    K().shadow(g, x - 13, y + 1, 27);
    // bánh xe: vỏ đen, mâm xám
    for (const wx of [-10, 8]) {
      M(wx - 2, -7, 5, 1, '#1c1c22'); M(wx - 3, -6, 7, 5, '#1c1c22'); M(wx - 2, -1, 5, 1, '#1c1c22');
      M(wx - 1, -5, 3, 3, '#6a6a76'); M(wx, -4, 1, 1, '#c8ccd4');
    }
    M(-13, -5, 5, 1, '#9aa3ad'); M(-13, -4, 4, 1, '#6a7078');                                            // ống pô
    // thân xe: yếm trước, sàn để chân, đuôi
    M(-12, -10, 9, 4, c); M(-12, -10, 9, 1, lt); M(-12, -7, 9, 1, dk);                                    // đuôi xe
    M(-4, -6, 9, 2, '#2b2b33');                                                                           // sàn để chân
    M(4, -13, 4, 8, c); M(4, -13, 1, 8, lt); M(7, -12, 1, 7, dk);                                          // yếm trước
    M(5, -15, 2, 2, '#9aa3ad'); M(3, -16, 6, 1, '#3a3a44'); M(8, -16, 1, 1, '#1c1c22');                    // cổ lái, tay lái
    M(8, -12, 2, 2, DTC.Clock.night > 0.5 ? '#fff4c2' : '#e8e4dc');                                       // đèn trước
    M(-13, -9, 1, 2, '#e5534b');                                                                          // đèn hậu
    M(-11, -12, 10, 2, '#24242c'); M(-10, -12, 8, 1, '#3a3a44');                                          // yên
    if (DTC.Clock.night > 0.5) { g.globalAlpha = 0.35; M(10, -13, 10, 4, '#fff4c2'); g.globalAlpha = 1; }
    // người ngồi: thân trên trên yên, tay vươn tới tay lái
    if (rider) {
      const S = DTC.Sprites, cv = S.get(rider, dir, 0, 'binh'), keep = 23, X = x - 4 * f;
      g.drawImage(cv, 0, 0, cv.width, keep, X - S.ox, y - 11 - keep, cv.width, keep);
      M(-6, -6, 3, 4, '#3a3a44'); M(-3, -4, 2, 2, '#24242c');                                              // chân gác lên sàn
    }
  }
  function shade(hex, k) {
    const n = parseInt(hex.slice(1, 7), 16), ch = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))));
    return '#' + ch.map(v => v.toString(16).padStart(2, '0')).join('');
  }

  // ---------- Quán nhỏ trên cảnh hẻm (nhìn ngang): xe đẩy, bàn ghế nhựa, khách ngồi, dây đèn, khói ----------
  //   x: mép trái vùng quán, gy: mặt vỉa hè (đáy bàn ghế), w: bề ngang. o: { setup, lit, t, busy 0..1, chu look, seed }
  function outside(g, x, gy, w, o) {
    const t = o.t || 0;
    if (!o.setup) {                                                                   // chưa bán / dọn rồi: xe đẩy trùm bạt, ghế chồng
      R(g, x + 2, gy - 13, 24, 13, TARP[1]); R(g, x + 2, gy - 13, 24, 2, TARP[3]); for (let i = 0; i < 4; i++) R(g, x + 4 + i * 6, gy - 11, 1, 11, TARP[0]);
      R(g, x + 4, gy - 1, 3, 2, BLK[0]); R(g, x + 20, gy - 1, 3, 2, BLK[0]);
      for (let i = 0; i < 5; i++) { R(g, x + 30, gy - 4 - i * 2, 7, 2, i % 2 ? BLUE[2] : RED[2]); R(g, x + 30, gy - 4 - i * 2, 7, 1, i % 2 ? BLUE[3] : RED[3]); }
      return;
    }
    // dây đèn từ tường ra cột tre
    const px = x + w - 4;
    R(g, px, gy - 30, 2, 30, '#8a6a3a'); R(g, px, gy - 30, 1, 30, '#b8945a');
    for (let i = 0; i <= 16; i++) {
      const k = i / 16, bx = x + 4 + (px - x - 4) * k, by = gy - 34 + Math.sin(k * Math.PI) * 5;
      R(g, bx, by, 1, 1, '#2b2b33');
      if (i % 3 === 1) { R(g, bx - 1, by + 1, 3, 3, o.lit ? '#ffe9a0' : '#d8d4c4'); if (o.lit) R(g, bx, by + 1, 1, 1, '#ffffff'); }
    }
    if (o.chu) DTC.Sprites.draw(g, o.chu, x + 13, gy - 5, 'down', 0, 'vui');          // chú Hai đứng sau xe đẩy
    // xe đẩy inox, tủ kính, chảo, khói
    R(g, x + 1, gy - 15, 26, 15, INOX[0]); R(g, x + 2, gy - 14, 24, 13, INOX[2]); R(g, x + 2, gy - 14, 24, 1, INOX[4]);
    R(g, x + 3, gy - 22, 12, 8, '#5a6a72'); R(g, x + 4, gy - 21, 10, 6, '#cfe6ee'); for (let i = 0; i < 3; i++) R(g, x + 5 + i * 3, gy - 18, 2, 2, ['#8a5a3a', '#e8d8b8', '#4a3a2a'][i]);
    R(g, x + 17, gy - 17, 8, 3, BLK[1]); R(g, x + 16, gy - 18, 10, 1, BLK[3]);
    const f = Math.floor(t * 10) % 2; R(g, x + 19, gy - 15, 4, 1, f ? '#3a6aff' : '#8ab0ff');
    for (let i = 0; i < 3; i++) { const p = (t * 0.6 + i * 0.33) % 1; g.globalAlpha = (1 - p) * 0.5; R(g, x + 20 + Math.sin(t * 2 + i) * 2, gy - 20 - p * 18, 3, 2, '#f4f4f0'); g.globalAlpha = 1; }
    R(g, x + 3, gy, 3, 2, BLK[0]); R(g, x + 21, gy, 3, 2, BLK[0]);
    // bàn ghế nhựa + khách ngồi (theo độ đông)
    const nT = Math.max(2, Math.min(4, Math.floor((w - 34) / 24)));
    for (let i = 0; i < nT; i++) {
      const tx = x + 40 + i * 22;
      R(g, tx - 7, gy - 6, 15, 2, BLUE[2]); R(g, tx - 7, gy - 6, 15, 1, BLUE[4]); R(g, tx - 6, gy - 4, 1, 4, BLUE[1]); R(g, tx + 6, gy - 4, 1, 4, BLUE[1]);
      R(g, tx - 4, gy - 8, 3, 2, '#f4f6f8'); R(g, tx + 1, gy - 8, 3, 2, '#f4f6f8'); R(g, tx - 3, gy - 9, 1, 1, '#a8703a'); R(g, tx + 2, gy - 9, 1, 1, '#e8d8b8');
      const seed = (o.seed || 0) + i;
      for (const sx of [-10, 10]) {
        R(g, tx + sx - 2, gy - 3, 5, 1, RED[2]); R(g, tx + sx - 2, gy - 2, 1, 2, RED[1]); R(g, tx + sx + 2, gy - 2, 1, 2, RED[1]);
        if (o.people && hash(seed * 3.1 + sx) < (o.busy || 0)) {
          const look = o.people[Math.floor(hash(seed * 7.3 + sx) * o.people.length)];
          sit(g, look, tx + sx, gy - 1, sx < 0 ? 'right' : 'left', 'vui');
        }
      }
    }
  }

  DTC.OcArt = { W, TOP, BOT, WALL_Y, CURB_Y, ROAD_Y, CART, room, labels, cartLive, basins, cover, table, stool, sit, plate, shells, ground, readyPlates, stack, poles, bulbs, night, moto, outside, RED, BLUE };
})();
