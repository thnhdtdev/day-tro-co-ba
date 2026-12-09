// Đoạn mở đầu (intro) khi bấm Bắt đầu / Ván mới, xem lại được trong Cài đặt. Khoảng 37 giây, chạm để sang cảnh, nút Bỏ qua.
//   1. Văn phòng tối: deadline, Cô Ba gọi giao dãy trọ, gõ đơn nghỉ việc.
//   2. Phòng trọ cũ: dọn đồ vào thùng.
//   3. Ngoài hẻm cũ: chất đồ lên xe máy, đội mũ bảo hiểm.
//   4. Sáng hôm sau chạy xe qua Sài Gòn lúc bình minh: Landmark 81, sông, cầu, dòng xe.
//   5. Vào hẻm 47: cô Tư vẫy, dừng trước cổng Dãy Trọ Cô Ba.
// Vẽ trên canvas riêng 256×144 (16:9) phóng vừa màn hình, chạy vòng lặp riêng (game đứng yên). Chữ thoại là HTML ở dưới.
// Chỉ để nhìn, không lưu gì.
(function () {
  const $ = id => document.getElementById(id);
  const W = 256, H = 144;
  const TEXT = '"VT323", monospace';
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const ease = k => k * k * (3 - 2 * k);
  const clamp01 = k => Math.max(0, Math.min(1, k));
  let g = null, canvas = null, scale = 1, raf = 0, t0 = 0, scene = 0, sceneT0 = 0, done = null, lastCap = '', sounds = {};
  let look = null, lookHelmet = null, coTu = null, coBa = null;

  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const text = (s, x, y, c, size = 6, align = 'center') => { g.font = size + 'px ' + TEXT; g.textAlign = align; g.fillStyle = c; g.fillText(s, Math.round(x), Math.round(y)); };
  const person = (lk, x, y, dir, frame, mood) => DTC.Sprites.draw(g, lk, x, y, dir, frame || 0, mood || 'binh');
  // Phát tiếng một lần trong cảnh (key: tên lần phát)
  const once = (key, name) => { if (!sounds[key]) { sounds[key] = true; DTC.Sound.play(name); } };

  // ---------- Xe máy số nhìn ngang, đầu xe quay phải. Lưới thân 46×24 (bánh vẽ riêng), gốc (x, y) = giữa xe, mặt đất ----------
  //   K viền · L/B/D thân (sáng / giữa / tối theo màu xe) · W sọc · S/s yên · M/m/n máy, khung · C/c crôm · Y/y đèn pha · R đèn hậu · O xi nhan · P biển số
  const BIKE = [
    '..............................KcccK...........',
    '............................KKKKcKKKKKK.......',
    '...........................KSSMMMMMMMMMK......',
    '............................KKKLLLLLLLKK......',
    '..............................KBBBBBByyyK.....',
    '..............................KBBBBBBYYYYK....',
    '............KKKKKKK..........KLBBBBBByyyK.....',
    '.......KKKKKSsssssSKKKKK....KLBDDDDDDDKK......',
    '.KKKKKKSSsssssssssssssSSK..KLBBBBDKCcKOK......',
    'KcccccSSSSSSSSSSSSSSSSSSSKKLBBBBBDKCcKK.......',
    'KcKKcKSSSSSSSSSSSSSSSSSSSKKLBWWWBDKCcK........',
    'KcK.KLLLLLLLLLLLLLLLLLLLLKKLBBBBBDKCcK........',
    '.KKKRRBBBBBBBBBBBBBBBBBBBKKLBBBBBDKCcK........',
    '.KPPPRBWWWWWWWWWWWWWWWBBBKKLBBBBBDKCcK........',
    '.KPPPKKDDDDDDDDDDDDDDDDDDKKLBBBBBDKCLKKK......',
    '.KPPPK.KKKKDKKKKKKKKKKKKK.KMLBBBBLLLBLLLK.....',
    '..KKK..KDDDKDDDK.KKKKKKKKKMMKLBBLBBBCBBBLK....',
    '......KDKKK.KKKDKnnnnnnnnMMK.KLLBKKKCcKKBLK...',
    '.....KDK.......KKmMmMmMmMMK..KLBDK.KCcK.KBLK..',
    '....KDKKKKKKKKKKKMmMmMmMmMK..KBKK..KCcK..KBK..',
    '....KMCCCCCCCCCCCCCmMmMmMmKK.KK....KCcK...K...',
    '....KMcccccccccccccMmMMMMMMMKLK....KCcK.......',
    '.....KKKKKKKKKKKKmMmMmMmMmKKKBK....KCcK.......',
    '.................KKKKKKKKK...K.....KCcK.......',
  ];
  const BPAL = { K: '#231c28', M: '#3a3a44', m: '#5b5f68', n: '#8a909b', C: '#f4f7fa', c: '#a9b0ba', S: '#2e2630', s: '#4f4456',
    W: '#f4f1ea', Y: '#fff6c8', y: '#ffd166', R: '#e5392b', O: '#f2a03a', P: '#f4f1ea' };
  const bikeCache = {};
  function bikeBody(color) {
    if (bikeCache[color]) return bikeCache[color];
    const r = DTC.Palette.ramp(color), pal = Object.assign({}, BPAL, { L: r[1], B: r[2], D: r[3] });
    const c = document.createElement('canvas'); c.width = 46; c.height = 24;
    const x = c.getContext('2d');
    BIKE.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const col = pal[row[i]]; if (col) { x.fillStyle = col; x.fillRect(i, j, 1, 1); } } });
    return (bikeCache[color] = c);
  }
  function wheel(cx, cy, spin) {
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 6.3) continue;
      let c = d > 4.8 ? (dy < -2 && dx < 1 ? '#4a4855' : '#211f28') : d > 3.9 ? '#b4bbc6' : d > 1.5 ? '#2f2d38' : '#e3e7ec';
      if (d > 1.5 && d <= 3.9 && Math.abs(Math.sin((Math.atan2(dy, dx) - spin) * 4)) < 0.3) c = '#8c93a0';   // nan hoa
      R(cx + dx, cy + dy, 1, 1, c);
    }
  }
  // Thùng đồ chất trên baga (load: số thùng) + dây ràng
  function cargo(x, y, load, rope) {
    const boxes = [['#c79a5b', 11, 7], ['#b8895a', 10, 6], ['#7fa9bd', 9, 6], ['#d9a441', 9, 5]];
    let top = y - 21;
    for (let i = 0; i < Math.min(load, boxes.length); i++) {
      const [c, w, h] = boxes[i], bx = x - 22 + (i % 2);
      top -= h;
      R(bx, top, w, h, '#5b4636'); R(bx + 1, top + 1, w - 2, h - 2, c); R(bx + 1, top + 1, w - 2, 1, '#f0d9a8'); R(bx + (w >> 1), top + 1, 1, h - 2, 'rgba(0,0,0,0.2)');
    }
    if (load >= 4) { R(x - 19, top - 5, 4, 5, '#b0563c'); R(x - 21, top - 9, 8, 5, '#5f9e58'); R(x - 19, top - 11, 4, 2, '#77b86e'); }   // chậu cây trên cùng
    if (rope) for (let k = 0; k < 3; k++) R(x - 23, y - 24 - k * 6, 13, 1, '#e5534b');
  }
  // Cả chiếc xe: bánh (quay theo spin), thân (nhún theo bob), đồ chất sau, người lái (lookR) ngồi trên yên
  function bike(x, y, load, rope, bob, spin, lookR) {
    const b = bob || 0;
    g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(Math.round(x - 19), y, 38, 1); g.fillRect(Math.round(x - 15), y + 1, 30, 1);   // bóng
    wheel(Math.round(x) - 12, y - 6, spin || 0); wheel(Math.round(x) + 13, y - 6, spin || 0);
    cargo(Math.round(x), y + b, load, rope);
    g.drawImage(bikeBody('#d6302a'), Math.round(x) - 23, y - 29 + b);
    if (lookR) person(lookR, Math.round(x) - 7, y - 13 + b, 'right', 0, 'vui');
  }

  // ---------- Xe hơi 4 chỗ nhìn ngang (đầu xe bên phải). Lưới 38×13, gốc (x, y) = giữa xe, mặt đất ----------
  //   K viền · L/B/D thân · G/g kính, loé kính · c cản, tay nắm · Y/y đèn pha · R đèn hậu
  const CAR = [
    '...........KKLLLLLLLLLLLKK............',
    '..........KBBgGGGGBggGGGBBK...........',
    '.........KBBgGGGGGBgGGGGGBBK..........',
    '........KBBGGGGGGGBGGGGGGGBBK.........',
    '...KKKKKBBGGGGGGGGBGGGGGGGGBBKKKKKKK..',
    '.KKLLLLLLLLLLLLLLLLLLLLLLLDDLLLLLLLLK.',
    'KBLLLLLLLLLLLLLLLLDLLLLLLLLLLLLLLLLLK.',
    'KRRBBBBBBBBBBBccBBDBBBccBBBBBBBBBBByYK',
    'KRBBBBBKKKBBBBBBBBDBBBBBBBBKKKBBBBBBYK',
    'KBBBBBK...KBBBBBBBDBBBBBBBK...KBBBBBBK',
    'cccccK.....KDDDDDDDDDDDDDK.....KcccccK',
    'KDDDK.......KDDDDDDDDDDDK.......KDDDK.',
    '.KKK.........KKKKKKKKKKK.........KKK..',
  ];
  const carCache = {};
  function carBody(color) {
    if (carCache[color]) return carCache[color];
    const r = DTC.Palette.ramp(color), pal = { K: '#231c28', L: r[1], B: r[2], D: r[3], G: '#5d7a96', g: '#a9c8e0', c: '#c9d1d8', Y: '#fff6c8', y: '#ffd166', R: '#e5392b' };
    const c = document.createElement('canvas'); c.width = 38; c.height = 13;
    const x = c.getContext('2d');
    CAR.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const col = pal[row[i]]; if (col) { x.fillStyle = col; x.fillRect(i, j, 1, 1); } } });
    return (carCache[color] = c);
  }
  // left: quay đầu sang trái (xe chạy ngược chiều)
  function car(x, y, color, left, spin) {
    x = Math.round(x);
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x - 17, y, 34, 1);
    if (left) { g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(carBody(color), -19, y - 16); g.restore(); }
    else g.drawImage(carBody(color), x - 19, y - 16);
    for (const wx of [x - 11, x + 9]) {
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 3.7) continue;
        let c = d > 2.6 ? '#211f28' : d > 1.4 ? '#9aa3ad' : '#e3e7ec';
        if (d > 1.4 && d <= 2.6 && Math.abs(Math.sin((Math.atan2(dy, dx) - spin * (left ? -1 : 1)) * 3)) < 0.4) c = '#6b6f78';
        R(wx + (left ? 1 : 0) + dx, y - 4 + dy, 1, 1, c);
      }
    }
  }

  // ---------- Cảnh 1: văn phòng tối ----------
  function office(t) {
    R(0, 0, W, H, '#1e2236'); R(0, 112, W, 32, '#262838');
    R(148, 8, 100, 72, '#0c1230');                                                                                     // cửa kính, phố đêm
    for (let i = 0; i < 12; i++) {
      const bx = 150 + i * 8, bh = 18 + Math.floor(hash(i) * 40);
      R(bx, 80 - bh, 7, bh, '#161c3c');
      for (let y = 80 - bh + 2; y < 78; y += 4) if (hash(i * 13 + y) > 0.55) R(bx + 1 + (y % 3), y, 1, 1, '#ffd98a');
    }
    R(146, 6, 104, 2, '#3a3f58'); R(146, 80, 104, 2, '#3a3f58'); R(197, 8, 2, 72, '#3a3f58');
    R(24, 16, 22, 10, '#11142a'); text('22:47', 35, 24, '#ff6a5a', 7);                                                // đồng hồ
    for (const dx of [160, 206]) { R(dx, 94, 40, 4, '#141826'); R(dx + 4, 98, 2, 14, '#141826'); R(dx + 14, 82, 16, 12, '#10131f'); }   // bàn khác, máy tắt
    const typing = t > 4.4;
    R(114, 72, 4, 32, '#3a3f58'); R(104, 100, 18, 3, '#3a3f58'); R(112, 103, 2, 9, '#2b2f42');                         // ghế
    person(look, 108, 101, 'left', 0, t < 4.4 ? 'buon' : t < 6 ? 'binh' : 'vui');                                    // ngồi (chân khuất sau bàn)
    R(40, 92, 92, 5, '#5b4636'); R(40, 92, 92, 1, '#7a5e48'); R(42, 97, 88, 15, '#4a3a2e'); R(42, 97, 88, 1, '#3e3026');   // bàn, tấm chắn
    R(58, 62, 36, 26, '#2b2b33'); R(74, 88, 4, 4, '#2b2b33'); R(68, 91, 16, 1, '#2b2b33');                         // màn hình
    const sc = { x: 60, y: 64, w: 32, h: 22 };
    if (!typing) {
      R(sc.x, sc.y, sc.w, sc.h, '#d8eef7');
      for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) R(sc.x + 2 + c * 8, sc.y + 3 + r * 4, 6, 2, (r + c) % 3 ? '#9fb8c8' : '#7fc8f8');
      if (Math.floor(t * 3) % 2) text('DEADLINE!', sc.x + sc.w / 2, sc.y + 20, '#d6302a', 6);
    } else {
      R(sc.x, sc.y, sc.w, sc.h, '#ffffff');
      text('ĐƠN XIN', sc.x + sc.w / 2, sc.y + 6, '#3a2a22', 5); text('NGHỈ VIỆC', sc.x + sc.w / 2, sc.y + 11, '#3a2a22', 5);
      const n = Math.min(5, Math.floor((t - 4.4) * 4));
      for (let k = 0; k < n; k++) R(sc.x + 3, sc.y + 13 + k * 2, 18 + ((k * 7) % 9), 1, '#9aa3ad');
      if (t > 6.1) { R(sc.x + 4, sc.y + 6, 24, 10, '#2f7a4c'); text('ĐÃ GỬI', sc.x + sc.w / 2, sc.y + 13, '#ffffff', 6); once('gui', 'quest'); }
      else if (Math.floor(t * 8) % 2) once('go' + Math.floor(t * 8), 'click');
    }
    g.fillStyle = 'rgba(160, 210, 240, 0.10)'; g.fillRect(96, 78, 10, 12);                                             // ánh màn hình hắt lên mặt
    const ring = t > 2.3 && t < 4.4, sh = ring && Math.floor(t * 20) % 2 ? 1 : 0;
    R(98 + sh, 89, 7, 3, ring ? '#7fe0ff' : '#2b2b33');                                                                // điện thoại
    if (ring) {
      once('ring', 'coba');
      R(4, 34, 52, 60, '#3a2a22'); R(6, 36, 48, 48, '#d9e6ee'); g.drawImage(coBa, 6, 36);
      R(6, 84, 48, 8, '#2f7a4c'); text('CÔ BA GỌI', 30, 90, '#ffffff', 6);
    }
  }

  // ---------- Cảnh 2: phòng trọ cũ 12 m², nắng chiều hắt qua cửa sổ, dọn đồ vào thùng ----------
  // Đồ bay vào thùng: x, y = chỗ để (mặt dưới), at = giây bắt đầu bay
  const ITEMS = [
    { x: 30, y: 113, at: 0.5, draw: (x, y) => { R(x - 6, y - 4, 12, 4, '#f4f1ea'); R(x - 6, y - 4, 12, 1, '#ffffff'); R(x - 6, y - 1, 12, 1, '#d9d2c2'); } },   // gối
    { x: 96, y: 120, at: 1.3, draw: (x, y) => {                                                                                                                  // quạt đứng
      R(x - 5, y - 18, 11, 11, '#3a3a44'); R(x - 4, y - 17, 9, 9, '#9fd0ec'); R(x, y - 13, 1, 1, '#3a3a44'); R(x - 3, y - 14, 3, 1, '#c9d1d8'); R(x + 1, y - 12, 3, 1, '#c9d1d8');
      R(x, y - 7, 1, 6, '#5b5f68'); R(x - 4, y - 1, 9, 1, '#3a3a44'); } },
    { x: 238, y: 99, at: 2.1, draw: (x, y) => { R(x - 6, y - 8, 12, 8, '#eef2f5'); R(x - 6, y - 8, 12, 1, '#ffffff'); R(x - 5, y - 9, 10, 1, '#c9d1d8'); R(x - 1, y - 11, 2, 2, '#9aa3ad'); R(x + 3, y - 5, 2, 1, '#e5534b'); R(x - 6, y - 1, 12, 1, '#c9d1d8'); } },   // nồi cơm
    { x: 182, y: 63, at: 2.9, draw: (x, y) => { R(x - 3, y - 5, 7, 5, '#b0563c'); R(x - 3, y - 5, 7, 1, '#c87050'); R(x - 5, y - 11, 11, 6, '#5f9e58'); R(x - 2, y - 14, 5, 3, '#77b86e'); R(x + 3, y - 9, 2, 2, '#f28bc0'); } },   // chậu cây bệ cửa
    { x: 70, y: 82, at: 3.7, draw: (x, y) => { R(x - 5, y - 12, 11, 12, '#3d6fa8'); R(x - 4, y - 11, 9, 3, '#5f8fc8'); R(x - 3, y - 6, 7, 3, '#2f5a8a'); R(x - 1, y - 14, 3, 2, '#2f5a8a'); } },   // ba lô treo móc
  ];
  function room(t) {
    // Tường, viền trần, mảng bong tróc, vệt ố
    R(0, 0, W, 86, '#e2d2b0'); R(0, 0, W, 4, '#c7b48c'); R(0, 4, W, 1, '#d4c29d');
    for (const [x, y, w, h] of [[20, 14, 9, 4], [128, 64, 6, 3], [150, 18, 7, 5], [100, 70, 5, 2]]) { R(x, y, w, h, '#cdb994'); R(x + 1, y + 1, w - 2, h - 2, '#d8c6a2'); }
    R(236, 4, 14, 10, '#d1bd94'); R(240, 14, 6, 8, '#d6c39b');                                                         // vệt ố góc trần
    // Gạch ốp chân tường + sàn gạch tàu
    R(0, 86, W, 20, '#a9bdb0'); R(0, 108, W, H - 108, '#9a7352');                                                 // nền mạch gạch (tô hết mỗi khung, khỏi đọng hình cũ)
    for (let y = 86; y < 106; y += 5) for (let x = (y / 5) % 2 ? -4 : 0; x < W; x += 8) { R(x, y, 7, 4, '#c8d8cc'); R(x, y, 7, 1, '#d9e6dc'); }
    R(0, 106, W, 2, '#8a6a4a');
    for (let y = 108; y < H; y += 9) for (let x = (y / 9) % 2 ? -8 : 0; x < W; x += 16) { R(x, y, 15, 8, ((x + y) / 8) % 2 ? '#c49a72' : '#bb9068'); R(x, y, 15, 1, '#d0a77e'); }
    // Cửa sổ song sắt, kính nắng chiều, rèm hoa
    R(166, 20, 52, 44, '#6b4a34');
    for (let y = 22; y < 62; y += 4) R(168, y, 48, 4, ['#9fd0ec', '#a9d5ec', '#b6dbea', '#c4e0e4', '#d2e4dc', '#dee6d0', '#e9e6c2', '#f2e3b2', '#f7dda0', '#fad48c'][(y - 22) / 4]);
    R(176, 48, 10, 6, '#fff4c8'); R(175, 50, 12, 2, '#fff4c8');                                                       // mặt trời mới mọc sau kính
    for (let x = 170; x < 216; x += 4) R(x, 22, 1, 40, '#4b4f5a');
    R(166, 62, 54, 3, '#8a6a4a');                                                                                       // bệ cửa
    R(160, 16, 64, 2, '#5b4636');
    for (const cx of [160, 212]) { R(cx, 18, 12, 40, '#e5534b'); for (let y = 21; y < 56; y += 6) for (let x = cx + 2; x < cx + 11; x += 5) R(x + (y % 12 ? 0 : 2), y, 2, 2, '#f4f1ea'); R(cx + (cx < 200 ? 10 : 0), 18, 2, 40, '#c43e36'); }
    // Nắng hắt chéo xuống sàn
    g.fillStyle = 'rgba(255, 236, 170, 0.18)';                                                                        // nắng sớm
    for (let k = 0; k < 44; k++) g.fillRect(170 - k * 1.6, 64 + k, 46, 1);
    // Bóng đèn, ổ điện, lịch, poster, móc treo đồ
    R(122, 0, 1, 16, '#3a2a22'); R(120, 16, 5, 2, '#5b5f68'); R(120, 18, 5, 4, '#fff1b0');
    R(150, 78, 6, 4, '#f4f1ea'); R(152, 79, 1, 1, '#3a2a22'); R(154, 79, 1, 1, '#3a2a22'); R(153, 50, 1, 28, '#ffffff');
    R(98, 26, 16, 20, '#f4f1ea'); R(98, 26, 16, 5, '#d6302a'); text('8', 106, 42, '#d6302a', 9); R(105, 24, 2, 2, '#3a2a22');   // lịch tháng 8
    R(36, 22, 20, 26, '#3d4a66'); R(38, 24, 16, 22, '#5bb8f0'); R(42, 30, 8, 8, '#ffd166'); R(40, 40, 12, 2, '#f4f1ea');   // poster
    R(14, 56, 70, 2, '#8a8f99');                                                                                         // sào treo đồ
    for (const [x, c] of [[18, '#f28bc0'], [30, '#6cc08b'], [44, '#f4f1ea']]) {
      R(x + 3, 58, 1, 2, '#8a8f99'); R(x, 60, 8, 10, c); R(x - 1, 60, 2, 4, c); R(x + 7, 60, 2, 4, c); R(x + 2, 60, 4, 1, 'rgba(0,0,0,0.15)');
    }
    R(70, 60, 1, 8, '#8a8f99');                                                                                          // móc ba lô
    // Góc bếp: kệ chén, bàn thấp, bếp ga mini, bình nước 20 lít
    R(222, 70, 32, 2, '#8a5a3c'); for (let k = 0; k < 3; k++) { R(225 + k * 9, 66, 7, 4, '#f4f1ea'); R(225 + k * 9, 66, 7, 1, '#ffffff'); }
    R(244, 62, 3, 8, '#6b3a2a'); R(249, 63, 3, 7, '#c9a24a');                                                            // chai nước mắm, dầu ăn
    R(222, 99, 32, 3, '#8a5a3c'); R(224, 102, 2, 6, '#6b4430'); R(250, 102, 2, 6, '#6b4430');
    R(202, 82, 12, 4, '#9fd0ec'); R(201, 86, 14, 14, '#7fc8f8'); R(203, 87, 3, 12, '#bfe6f5'); R(206, 80, 4, 2, '#3d6fa8');   // bình nước
    R(200, 100, 16, 8, '#6b6f78'); R(201, 101, 14, 1, '#8a8f99');
    // Nệm dưới sàn, mền gấp, dép
    R(10, 112, 76, 8, '#8a6e9a'); R(10, 112, 76, 2, '#a888b8'); R(10, 119, 76, 1, '#6a5278');
    R(60, 108, 18, 5, '#e8833a'); R(60, 108, 18, 1, '#f0a060');
    R(92, 124, 6, 2, '#3d6fa8'); R(100, 125, 6, 2, '#3d6fa8');
    // Thùng carton (dán chữ DỄ VỠ), đồ bay vào
    const bx = 140, by = 122;
    for (const it of ITEMS) {
      const k = (t - it.at) / 0.7;
      if (k < 0) it.draw(it.x, it.y);
      else if (k < 1) {
        const x = it.x + (bx + 11 - it.x) * k, y = it.y + (by - 22 - it.y) * k - Math.sin(k * Math.PI) * 28;
        it.draw(x, y); once('i' + it.at, 'place');
      }
    }
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(bx - 1, by, 26, 2);
    R(bx, by - 22, 24, 22, '#5b4636'); R(bx + 1, by - 21, 22, 20, '#c79a5b'); R(bx + 1, by - 21, 22, 2, '#e0b878'); R(bx + 11, by - 21, 2, 20, '#a87d45');
    R(bx + 2, by - 13, 9, 6, '#f4f1ea'); text('DỄ', bx + 6.5, by - 9, '#d6302a', 5); R(bx + 2, by - 7, 9, 1, '#d6302a');   // nhãn dễ vỡ
    if (t < 4.6) { R(bx - 6, by - 26, 8, 5, '#d4a86a'); R(bx + 22, by - 26, 8, 5, '#d4a86a'); R(bx - 6, by - 26, 8, 1, '#e8c48a'); R(bx + 22, by - 26, 8, 1, '#e8c48a'); }   // nắp mở
    else { R(bx, by - 23, 24, 3, '#c79a5b'); R(bx + 13, by - 23, 4, 22, 'rgba(201, 162, 74, 0.85)'); once('dan', 'door'); }            // gấp nắp, dán băng keo
    person(look, 122, 124, t < 4.6 ? 'right' : 'down', t < 4.6 ? (Math.floor(t * 4) % 2) : 0, t < 4.6 ? 'binh' : 'vui');
  }

  // ---------- Cảnh 3: chất đồ lên xe ----------
  function load(t) {
    for (let y = 0; y < 60; y += 6) R(0, y, W, 6, ['#8ec5e8', '#98cbe8', '#a4d1e6', '#b2d7e2', '#c2dcdc', '#d2e0d2', '#e2e2c4', '#efe0b2', '#f6dba0', '#fad48c'][y / 6]);   // trời sáng sớm
    R(0, 30, W, 82, '#b8a48c');                                                                                          // chung cư cũ
    for (let x = 10; x < W; x += 26) for (let y = 38; y < 100; y += 18) { R(x, y, 12, 10, hash(x + y) > 0.85 ? '#ffe9b0' : '#7f93a8'); R(x, y, 12, 2, '#a9bccd'); R(x - 1, y + 10, 14, 2, '#8f7d68'); }
    R(0, 112, W, 32, '#6f6a73'); for (let x = 4; x < W; x += 18) R(x, 128, 8, 1, '#8f8a93');
    const n = t < 0.5 ? 0 : t < 1.3 ? 1 : t < 2.1 ? 2 : t < 2.9 ? 3 : 4;
    if (n) once('t' + n, 'place');
    bike(104, 128, n, t > 3.5);
    if (t > 3.5) once('rope', 'click');
    person(t > 4.2 ? lookHelmet : look, 146, 128, 'left', 0, 'vui');
    if (t > 4.8) { once('coi', 'quest'); text('BÍP BÍP!', 128, 84, '#ffffff', 7); }
  }

  // ---------- Cảnh 4: chạy xe qua Sài Gòn, Landmark 81 ----------
  function landmark(x, base, t) {
    const tiers = [[base - 30, 16], [base - 50, 13], [base - 64, 10], [base - 74, 7], [base - 80, 4]];
    let prevY = base;
    for (const [ty, w] of tiers) {
      R(x - w / 2, ty, w, prevY - ty, '#6f7fa8'); R(x - w / 2, ty, 2, prevY - ty, '#ffd9a8'); R(x - 1, ty, 1, prevY - ty, '#56628a');   // mặt bên trái bắt nắng sớm
      for (let y = ty + 2; y < prevY - 1; y += 3) for (let k = 2; k < w - 1; k += 3) if (hash(x * 0.01 + y * 7 + k) > 0.55 + Math.sin(t * 2 + y) * 0.1) R(x - w / 2 + k, y, 1, 1, '#e6f0fa');
      prevY = ty;
    }
    R(x - 1, base - 92, 1, 12, '#8a8fb8'); R(x - 1, base - 93, 1, 1, Math.floor(t * 2) % 2 ? '#ff4a3d' : '#7a2a2a');   // chóp
  }
  function ride(t) {
    const sky = ['#5f8fc8', '#7aa3d0', '#97b6d6', '#b5c6d6', '#d2cccc', '#e8c8b8', '#f4c0a0', '#f8b888', '#fbbf7a', '#ffd38a'];   // bình minh: xanh trên, hồng cam sát chân trời
    sky.forEach((c, i) => R(0, i * 10, W, 10, c));
    const sun = 82 - Math.min(10, t * 1.2);                                                                              // mặt trời mọc dần (phía đông, bên trái)
    g.fillStyle = 'rgba(255, 240, 190, 0.35)'; g.fillRect(16, sun - 6, 34, 22);
    R(26, sun, 14, 10, '#fff4c8'); R(24, sun + 2, 18, 6, '#fff4c8'); R(28, sun - 1, 10, 1, '#fff4c8');
    for (let i = 0; i < 26; i++) {                                                                                      // nhà cao tầng xa
      const x = ((i * 23 - t * 4) % 300 + 300) % 300 - 22, h = 18 + Math.floor(hash(i) * 34);
      R(x, 96 - h, 16, h, '#8a8fb0'); R(x, 96 - h, 2, h, '#b4b2c4'); for (let y = 96 - h + 3; y < 94; y += 4) if (hash(i * 9 + y) > 0.7) R(x + 3 + (y % 7), y, 2, 1, '#d6e4f0');   // nhà cao tầng, kính hắt nắng
    }
    landmark(236 - t * 7, 96, t);
    R(0, 96, W, 14, '#6f9cc8'); for (let k = 0; k < 14; k++) R(((k * 37 - t * 15) % 270 + 270) % 270 - 10, 100 + (k % 3) * 3, 12, 1, k % 4 ? '#b6d6ee' : '#ffe2b0');   // sông lấp lánh nắng
    const px = ((180 - t * 15) % 340 + 340) % 340 - 40;                                                                 // cầu dây văng
    R(px, 70, 3, 28, '#d9dee4'); for (let k = 0; k < 6; k++) { g.strokeStyle = '#c9d1d8'; g.beginPath(); g.moveTo(px + 1.5, 71 + k * 2); g.lineTo(px - 34 + k * 5, 96); g.moveTo(px + 1.5, 71 + k * 2); g.lineTo(px + 38 - k * 5, 96); g.stroke(); }
    R(px - 60, 95, 130, 2, '#e9e2cf');
    R(0, 108, W, 4, '#8a8f99'); R(0, 112, W, 32, '#3a3a44');                                                             // vỉa hè, đường
    R(0, 123, W, 1, '#f2c14e');                                                                                         // vạch vàng giữa hai chiều
    for (let k = 0; k < 10; k++) R(((k * 40 - t * 70) % 400 + 400) % 400 - 20, 132, 16, 1, '#e9e2cf');               // vạch làn xe máy
    for (let k = 0; k < 5; k++) {                                                                                       // đèn đường
      const lx = ((k * 70 - t * 70) % 350 + 350) % 350 - 20;
      R(lx, 74, 2, 36, '#5b5f68'); R(lx, 74, 10, 2, '#5b5f68'); R(lx + 8, 76, 4, 2, '#c9d1d8');                     // đèn đường đã tắt
    }
    // Xe hơi: làn xa chạy ngược chiều (vụt qua nhanh), làn gần chạy cùng chiều (vượt lên hoặc bị bỏ lại)
    const COLORS = ['#d9dee4', '#d6302a', '#3d6fa8', '#2b2b33', '#f2b705', '#6cc08b'];
    for (let k = 0; k < 3; k++) car(((k * 150 + 60 - t * 150) % 450 + 450) % 450 - 60, 121, COLORS[(k * 2 + 1) % 6], true, t * 14);
    for (let k = 0; k < 2; k++) car(((k * 190 + 20 + t * (k ? -18 : 14)) % 400 + 400) % 400 - 60, 129, COLORS[k * 3], false, t * 10);
    const bob = Math.floor(t * 6) % 2;
    bike(100, 140, 4, true, bob, t * 9, lookHelmet);
    const k = clamp01((t - 0.6) / 0.8) * clamp01((5.4 - t) / 0.8);
    if (k > 0) { g.globalAlpha = k; text('SÀI GÒN', 14, 24, '#3a2a22', 14, 'left'); text('SÀI GÒN', 13, 23, '#fff4d6', 14, 'left'); text('tháng 8 · bình minh', 14, 33, '#fff4d6', 7, 'left'); g.globalAlpha = 1; }
    if (t > 8 && t < 8.3) once('coi4', 'click');
  }

  // ---------- Cảnh 5: vào hẻm 47 ----------
  function alley(t) {
    for (let y = 0; y < 50; y += 5) R(0, y, W, 5, ['#8ec5e8', '#96c9e8', '#a0cee8', '#abd3e6', '#b8d8e4', '#c6dde0', '#d4e1d8', '#e0e2cc', '#eae0bc', '#f2ddaa'][y / 5]);   // trời buổi sáng
    R(0, 24, 112, 88, '#d9a48f'); R(112, 34, 40, 78, '#a5b9cc'); R(152, 30, 104, 82, '#e9dcc0');                      // nhà hai bên
    for (let x = 6; x < 108; x += 20) R(x, 34, 12, 10, '#7fc8f8');
    for (let k = 0; k < 13; k++) R(40 + k * 4, 66, 4, 4, k % 2 ? '#f4f1ea' : '#e5534b');                                // mái hiên tiệm cô Tư
    R(40, 70, 52, 34, '#f3e2c0'); for (let k = 0; k < 6; k++) R(44 + k * 8, 76, 6, 8, ['#e5534b', '#f2b705', '#5bb8f0', '#6cc08b', '#f28bc0', '#e8833a'][k]);
    R(40, 58, 52, 8, '#3a2a22'); text('TẠP HOÁ', 66, 64, '#ffd166', 6);
    R(24, 40, 2, 72, '#5b5f68'); R(14, 40, 22, 10, '#2f4f8a'); text('HẺM 47', 25, 47, '#ffffff', 6);                // biển hẻm
    // Cổng dãy trọ
    R(186, 48, 6, 64, '#cdbb98'); R(240, 48, 6, 64, '#cdbb98'); R(184, 46, 64, 4, '#b3a17c');
    const name = ((DTC.state && DTC.state.profile && DTC.state.profile.house) || 'Dãy Trọ Cô Ba').toUpperCase().split(' ');
    const mid = Math.ceil(name.length / 2);
    R(194, 52, 44, 16, '#2f7a4c'); text(name.slice(0, mid).join(' '), 216, 59, '#ffffff', 6); text(name.slice(mid).join(' '), 216, 66, '#ffffff', 6);
    for (let x = 194; x < 238; x += 4) R(x, 72, 1, 40, '#4b4f5a');
    R(0, 112, W, 32, '#6f6a73'); for (let x = 4; x < W; x += 18) R(x, 130, 8, 1, '#8f8a93');
    const wave = Math.floor(t * 4) % 2;
    person(coTu, 70, 118, 'down', 0, 'vui');
    R(76, wave ? 96 : 98, 2, 6, '#e2ad84'); R(76, wave ? 95 : 97, 3, 2, '#e2ad84');                                      // tay vẫy
    const k = ease(clamp01(t / 3)), bx = -40 + (150 - -40) * k;
    const off = t > 3.4;
    bike(off ? 150 : bx, 138, 4, true, 0, k * 14, off ? null : lookHelmet);
    if (off) person(lookHelmet, 196, 138, 'up', 0, 'vui');
    if (t < 3) once('xe5', 'click');
    if (t > 3.4) once('den', 'levelup');
  }

  // ---------- Danh sách cảnh: thời lượng, vẽ, chữ thoại theo thời gian ----------
  const SCENES = [
    { len: 7.4, draw: office, cap: [[0, '<b>Chủ trọ</b> (nghĩ): “Deadline dí hoài… sống vậy hoài sao?”'], [2.3, '<b>Cô Ba</b> (gọi): “Con ơi, cô lên Đà Lạt dưỡng già rồi. Dãy trọ cô giao con nha!”'], [4.4, '<b>Chủ trọ</b>: “…Thôi, nghỉ việc! Về làm chủ trọ.”']] },
    { len: 6.2, draw: room, cap: [[0, 'Sáng hôm sau, dọn hết đồ đạc trong phòng trọ cũ…'], [3.4, '<b>Chủ trọ</b>: “Tạm biệt căn phòng 12 mét vuông!”']] },
    { len: 5.8, draw: load, cap: [[0, 'Chất hết lên xe, ràng dây cho chắc.'], [4.2, '<b>Chủ trọ</b>: “Xuất phát!”']] },
    { len: 11, draw: ride, cap: [[0, 'Rời trung tâm Sài Gòn lúc bình minh…'], [5.6, '<b>Chủ trọ</b> (nghĩ): “Landmark 81 lấp lánh nắng sớm… Thôi, mình về hẻm làm chủ trọ.”']] },
    { len: 7, draw: alley, cap: [[0, 'Hẻm 47, ven thành phố. Buổi sáng.'], [3.2, '<b>Cô Tư</b>: “Cháu Cô Ba đó hả? Cô già rồi, tiệm tạp hoá này cô sang lại cho con nha!”'], [5, '<b>Chủ trọ</b>: “Từ giờ, đây là nhà mình.”']] },
  ];

  function frame(now) {
    const S = SCENES[scene], t = Math.max(0, (now - sceneT0) / 1000);   // chạm tua: giờ khung hình có thể sớm hơn sceneT0 chút xíu (t âm thì vẽ người lỗi, đứng hình)
    if (t >= S.len) { next(); if (!done) return; raf = requestAnimationFrame(frame); return; }
    g.setTransform(scale, 0, 0, scale, 0, 0);
    g.imageSmoothingEnabled = false;
    S.draw(t);
    const fade = Math.max(clamp01(1 - t / 0.4), clamp01(1 - (S.len - t) / 0.4));                                       // mờ đầu / cuối cảnh
    if (fade > 0) { g.fillStyle = 'rgba(0,0,0,' + fade + ')'; g.fillRect(0, 0, W, H); }
    let cap = '';
    for (const [at, c] of S.cap) if (t >= at) cap = c;
    if (cap !== lastCap) { lastCap = cap; $('intro-cap').innerHTML = cap; }
    raf = requestAnimationFrame(frame);
  }
  function next() {
    scene++; sounds = {}; sceneT0 = performance.now();
    if (scene >= SCENES.length) finish();
  }
  function finish() {
    cancelAnimationFrame(raf);
    $('intro').hidden = true;
    window.removeEventListener('resize', fit);
    const cb = done; done = null;
    if (cb) cb();
  }
  function fit() {
    const dpr = window.devicePixelRatio || 1;
    const k = Math.min(window.innerWidth * dpr / W, (window.innerHeight - 90) * dpr / H);
    scale = k >= 3 ? Math.floor(k) : Math.max(1, Math.floor(k * 4) / 4);
    canvas.width = Math.round(W * scale); canvas.height = Math.round(H * scale);
    canvas.style.width = W * scale / dpr + 'px'; canvas.style.height = H * scale / dpr + 'px';
  }

  DTC.module('Intro', {
    init() {
      canvas = $('intro-canvas'); g = canvas.getContext('2d');
      $('intro-skip').addEventListener('click', e => { e.stopPropagation(); DTC.Sound.play('click'); finish(); });
      $('intro').addEventListener('click', () => { if (!done) return; DTC.Sound.play('click'); next(); if (done) { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); } });
    },
    // Chạy intro, xong (hoặc bỏ qua) thì gọi then()
    play(then) {
      look = DTC.Looks.fixed('chuTro');
      lookHelmet = Object.assign(DTC.Looks.fixed('chuTro'), { gear: ['mu-bao-hiem'], acc: '#e5534b' });
      coTu = DTC.Looks.fixed('coTu');
      coBa = DTC.Sprites.portrait(DTC.Looks.fixed('coBa'), 'vui');
      done = then || (() => {});
      scene = 0; sounds = {}; lastCap = ''; sceneT0 = t0 = performance.now();
      $('intro-cap').innerHTML = '';
      $('intro-hint').textContent = window.innerHeight > window.innerWidth * 1.2 ? 'Chạm để tua · xoay ngang điện thoại để xem to hơn' : 'Chạm để tua';
      $('intro').hidden = false;
      fit();
      window.addEventListener('resize', fit);
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    },
    get playing() { return !!done; },
    // Thử nghiệm: vẽ đứng một khung hình (cảnh i, giây t) để chụp màn hình
    preview(i, t) {
      this.play(() => {});
      cancelAnimationFrame(raf);
      g.setTransform(scale, 0, 0, scale, 0, 0); g.imageSmoothingEnabled = false;
      SCENES[i].draw(t);
    },
  });
})();
