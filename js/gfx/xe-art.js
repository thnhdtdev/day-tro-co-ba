// Hình xe ở Nhà mình (vẽ bằng code, không dùng hình hay tên hãng thật). Xe nhìn ngang hơi nghiêng, đầu xe bên phải.
// Cách vẽ: mỗi xe ghép từ nhiều phần (đa giác, elip, nét), mỗi phần một dải 5 tông tự sinh từ màu gốc
// (lóe ngả vàng, sáng ấm, giữa, tối ngả tím lạnh, viền). Đổ sáng từ trên xuống (bánh xe sáng góc trên trái), vệt bóng sơn
// trên mép trên, kính có vệt phản chiếu chéo, đường ráp giữa các phần tối màu, viền ngoài theo màu của phần, bóng đổ dưới đất.
//   DTC.XeArt.moto(g, i, x, y, o)    xe máy loại i (data/garage.js moto), (x, y) = góc dưới trái, mặt đất.
//                                    o = { lock, helmet, mod, plate (có biển đẹp), t } → khoá, mũ treo tay lái, decal / độ, biển số
//   DTC.XeArt.cargo(g, i, x, y)      xe chở hàng (1 ba gác máy, 2 xe tải nhỏ), góc dưới trái
//   DTC.XeArt.size(i) / cargoSize(i) → { w, h } để bấm vào
//   DTC.XeArt.car(g, i, x, y)        ô tô i (data/garage.js car: 1 cũ 4 chỗ, 2 sedan mới, 3 SUV, 4 xe Đức), góc dưới trái
//   DTC.XeArt.icon(kind, i)          canvas cho bảng Xe
(function () {
  // ---------- Màu: dải 5 tông từ một màu gốc ----------
  function hsl(hex) {
    const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    let h = 0, s = 0;
    if (d) {
      s = d / (1 - Math.abs(2 * l - 1));
      h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h *= 60; if (h < 0) h += 360;
    }
    return [h, s, l];
  }
  function hex([h, s, l]) {
    s = Math.max(0, Math.min(1, s)); l = Math.max(0, Math.min(1, l)); h = ((h % 360) + 360) % 360;
    const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
    const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
    return '#' + [r, g, b].map(v => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('');
  }
  // xoay sắc độ về phía đích một chút (sáng về vàng 50°, tối về tím 265°)
  const toward = (h, to, k) => { let d = ((to - h + 540) % 360) - 180; return h + d * k; };
  const RAMPS = {};
  function ramp(base) {
    if (RAMPS[base]) return RAMPS[base];
    const [h, s, l] = hsl(base), grey = s < 0.08;
    const hs = grey ? h : toward(h, 50, 0.12), ds = grey ? h : toward(h, 265, 0.12);
    return (RAMPS[base] = [
      hex([hs, s * 0.7, Math.min(0.97, l + 0.3)]),        // 0 lóe
      hex([hs, s * 0.95, Math.min(0.92, l + 0.13)]),      // 1 sáng
      base,                                                // 2 giữa
      hex([ds, s * 0.9, l - 0.15]),                        // 3 tối
      hex([ds, Math.min(1, s * 0.8 + 0.1), Math.max(0.06, l - 0.33)]),   // 4 viền
    ]);
  }

  // ---------- Bộ vẽ: phần → lưới điểm ảnh ----------
  // Phần: { k: 'poly' | 'ell' | 'line', p: [[x, y]…] | [cx, cy, rx, ry] | [x0, y0, x1, y1, dày], c: màu gốc,
  //         sh: 'v' (sáng trên, tối dưới) | 'r' (khối tròn, sáng góc trên trái) | 'glass' | 'flat', spec (vệt bóng mép trên),
  //         seam: false (không kẻ đường ráp lên phần phía sau) }
  function inPoly(x, y, P) {
    let inside = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const [xi, yi] = P[i], [xj, yj] = P[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function covers(pt, x, y) {
    const cx = x + 0.5, cy = y + 0.5;
    if (pt.k === 'poly') return inPoly(cx, cy, pt.p);
    if (pt.k === 'ell') { const [ex, ey, rx, ry] = pt.p; return ((cx - ex) / rx) ** 2 + ((cy - ey) / ry) ** 2 <= 1; }
    if (pt.k === 'line') {
      const [x0, y0, x1, y1, w] = pt.p, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((cx - x0) * dx + (cy - y0) * dy) / L));
      return Math.hypot(cx - (x0 + t * dx), cy - (y0 + t * dy)) <= (w || 1) / 2 + 0.01;
    }
    return false;
  }
  function render(W, H, parts) {
    const id = new Int16Array(W * H).fill(-1);
    parts.forEach((pt, k) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (covers(pt, x, y)) id[y * W + x] = k; });
    // khung từng phần (để đổ sáng theo phần)
    const box = parts.map(() => ({ x0: W, y0: H, x1: -1, y1: -1 }));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = id[y * W + x]; if (k < 0) continue; const b = box[k]; b.x0 = Math.min(b.x0, x); b.y0 = Math.min(b.y0, y); b.x1 = Math.max(b.x1, x); b.y1 = Math.max(b.y1, y); }
    const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? -1 : id[y * W + x];
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = at(x, y);
      if (k < 0) {                                         // viền ngoài: lấy màu viền của phần bên cạnh (phần trên cùng)
        let best = -1;
        for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) best = Math.max(best, at(x + dx, y + dy));
        if (best >= 0 && parts[best].out !== false) { g.fillStyle = parts[best].ln || ramp(parts[best].c)[4]; g.fillRect(x, y, 1, 1); }
        continue;
      }
      const pt = parts[k], R = ramp(pt.c), b = box[k], w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1;
      // đường ráp: giáp phần nằm trên (vẽ sau) thì tối lại
      let seam = false;
      for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) { const n = at(x + dx, y + dy); if (n > k && parts[n].seam !== false && pt.under !== false) seam = true; }
      let tone;
      if (pt.sh === 'flat') tone = 2;
      else if (pt.sh === 'r') {
        const cx = (b.x0 + b.x1) / 2 - w * 0.18, cy = (b.y0 + b.y1) / 2 - h * 0.2, d = Math.hypot((x - cx) / (w / 2 + 0.5), (y - cy) / (h / 2 + 0.5));
        tone = d < 0.35 ? 1 : d < 0.85 ? 2 : 3;
      } else if (pt.sh === 'glass') {
        const t = (y - b.y0) / Math.max(1, h - 1);
        tone = (x + y * 0.7) % 6 < 1.4 ? 0 : t < 0.45 ? 1 : 2;
      } else {
        const t = h <= 2 ? (y === b.y0 && h === 2 ? 0.1 : 0.5) : (y - b.y0) / (h - 1);
        tone = t < 0.22 ? 1 : t < 0.72 ? 2 : 3;
      }
      // vệt bóng: mép trên, khúc giữa
      if (pt.spec && at(x, y - 1) !== k && x > b.x0 + w * 0.2 && x < b.x0 + w * 0.65) tone = 0;
      if (seam) tone = Math.max(tone, 3);
      g.fillStyle = pt.col ? pt.col : R[tone]; g.fillRect(x, y, 1, 1);
    }
    return cv;
  }

  // ---------- Đồ dùng chung ----------
  const TIRE = '#34313a', METAL = '#a9b0ba', CHROME = '#d4d9e0', DARKM = '#5b5f6b', LAMP = '#fff1b8', SEAT = '#3a3238', LAMPLN = '#5a4a4e';
  // bánh xe nghiêng (elip hẹp ngang): lốp, vành, mâm, trục; disc: đĩa phanh; spoke: căm
  function wheel(cx, cy, r, o = {}) {
    const rx = r * 0.82;
    const out = [
      { k: 'ell', p: [cx, cy, rx, r], c: TIRE, sh: 'r' },
      { k: 'ell', p: [cx, cy, rx - 1.6, r - 1.6], c: o.rim || METAL, sh: 'r', seam: false },
      { k: 'ell', p: [cx, cy, rx - 2.6, r - 2.6], c: DARKM, sh: 'flat', seam: false, out: false },
    ];
    if (o.spoke) for (const a of [0.3, 1.35, 2.4]) out.push({ k: 'line', p: [cx - Math.cos(a) * (rx - 2.2), cy - Math.sin(a) * (r - 2.2), cx + Math.cos(a) * (rx - 2.2), cy + Math.sin(a) * (r - 2.2), 1], c: o.rim || METAL, sh: 'flat', seam: false, out: false });
    if (o.disc) out.push({ k: 'ell', p: [cx + 0.3, cy, rx * 0.42, r * 0.45], c: CHROME, sh: 'r', seam: false, out: false });
    out.push({ k: 'ell', p: [cx, cy, 0.9, 1.1], c: '#e6e9ee', sh: 'flat', seam: false, out: false });
    return out;
  }

  // ---------- Xe máy: bộ khung theo dáng ----------
  // Trả về { W, H, parts, hand, front, body, rear, light } (toạ độ trong ảnh, mặt đất ở H - 1)
  function underbone(c) {                                  // xe số: sườn dưới, máy lộ, yên dài, baga
    const W = 36, H = 25, G = H - 1, r = 5;
    const parts = [
      ...wheel(7, G - r, r, { spoke: true }),
      { k: 'poly', p: [[3, G - 4], [15, G - 5], [15, G - 3], [3, G - 2]], c: CHROME, sh: 'v', spec: true },              // pô
      { k: 'poly', p: [[12, G - 10], [20, G - 10], [20, G - 4], [12, G - 4]], c: DARKM, sh: 'v' },                       // máy
      { k: 'ell', p: [16.5, G - 6.5, 2.4, 2.2], c: METAL, sh: 'r', seam: false },                                         // nắp máy
      { k: 'poly', p: [[2, G - 13], [14, G - 14], [17, G - 10], [15, G - 7], [5, G - 8], [2, G - 10]], c: c.body, sh: 'v', spec: true },   // thân sau
      { k: 'poly', p: [[15, G - 12], [22, G - 14], [26, G - 17], [27, G - 15], [22, G - 10], [17, G - 8]], c: c.body, sh: 'v', spec: true },   // sườn
      { k: 'poly', p: [[4, G - 15], [16, G - 16], [17, G - 14], [4, G - 13]], c: c.seat || SEAT, sh: 'v', spec: true },  // yên
      { k: 'line', p: [1, G - 14, 6, G - 14, 1], c: CHROME, sh: 'flat' },                                                // baga
      ...wheel(28, G - r, r, { spoke: true, disc: c.disc }),
      { k: 'line', p: [26, G - 18, 28.5, G - 5, 1.6], c: c.fork || METAL, sh: 'flat' },                                  // phuộc
      { k: 'poly', p: [[24, G - 9], [31, G - 10], [33, G - 8], [25, G - 7]], c: c.body, sh: 'v', spec: true },          // chắn bùn
      { k: 'poly', p: [[24, G - 21], [28, G - 22], [30, G - 18], [26, G - 17]], c: c.body, sh: 'v', spec: true },       // đầu xe
      { k: 'line', p: [22, G - 21, 28, G - 23, 1], c: DARKM, sh: 'flat' },                                               // tay lái
      { k: 'ell', p: [30, G - 19.5, 1.7, 1.7], c: c.lamp || LAMP, sh: 'r', ln: LAMPLN },
    ];
    return { W, H, parts, hand: [22, G - 21], front: 28, body: [6, G - 11, 9], rear: [2, G - 12], light: [30, G - 20] };
  }
  function scooter(c) {                                    // tay ga: đuôi tròn, sàn để chân, yếm trước rộng
    const big = c.big ? 1 : 0, W = 37 + big * 3, H = 27 + big * 2, G = H - 1, r = 4.6 + big * 0.6, fx = 29 + big * 3, T = big;
    const parts = [
      ...wheel(8, G - r, r, { rim: c.rim }),
      c.pipe !== false ? { k: 'poly', p: [[2, G - 5], [12, G - 6], [12, G - 3], [3, G - 3]], c: CHROME, sh: 'v', spec: true } : null,
      { k: 'poly', p: [[1, G - 11 - T], [4, G - 15 - T], [14, G - 16 - T], [18, G - 14], [19, G - 9], [17, G - 6], [5, G - 6], [1, G - 8]], c: c.body, sh: 'v', spec: true },   // đuôi
      c.trim ? { k: 'line', p: [3, G - 10 - T, 16, G - 11 - T, 1], c: c.trim, sh: 'flat', seam: false } : null,
      { k: 'poly', p: [[17, G - 8], [fx - 5, G - 8], [fx - 5, G - 5], [17, G - 5]], c: c.floor || c.body, sh: 'v' },   // sàn
      { k: 'poly', p: [[2, G - 18 - T], [15, G - 19 - T], [17, G - 17 - T], [16, G - 15 - T], [3, G - 15 - T]], c: c.seat || SEAT, sh: 'v', spec: true },   // yên
      ...wheel(fx, G - r, r, { rim: c.rim, disc: c.disc }),
      { k: 'poly', p: [[fx - 3, G - 10], [fx + 3, G - 11], [fx + 5, G - 8], [fx - 2, G - 8]], c: c.body, sh: 'v', spec: true },   // chắn bùn trước
      { k: 'poly', p: [[fx - 5, G - 5], [fx - 7, G - 8], [fx - 6, G - 18 - T], [fx - 4, G - 21 - T], [fx - 1, G - 21 - T], [fx + 1, G - 17 - T], [fx + 1, G - 11], [fx - 2, G - 6]], c: c.body, sh: 'v', spec: true },   // yếm
      c.trim ? { k: 'line', p: [fx - 5, G - 12, fx - 4, G - 19 - T, 1], c: c.trim, sh: 'flat', seam: false } : null,
      { k: 'poly', p: [[fx - 8, G - 24 - T], [fx + 1, G - 25 - T], [fx + 3, G - 22 - T], [fx - 6, G - 21 - T]], c: c.head || c.body, sh: 'v', spec: true },   // đầu (ốp tay lái)
      { k: 'ell', p: [fx + 1.5, G - 23 - T, 1.6, 1.3], c: c.lamp || LAMP, sh: 'r', ln: LAMPLN },
      { k: 'line', p: [fx - 6, G - 25 - T, fx - 7, G - 28 - T, 1], c: DARKM, sh: 'flat' },                               // gương
      { k: 'ell', p: [fx - 7, G - 28 - T, 1.2, 0.9], c: METAL, sh: 'r', seam: false },
      { k: 'ell', p: [1.6, G - 12 - T, 0.8, 1], c: '#e5534b', sh: 'flat', ln: '#6a2a2a' },                               // đèn hậu
    ].filter(Boolean);
    return { W, H, parts, hand: [fx - 7, G - 23 - T], front: fx, body: [4, G - 12 - T, 11], rear: [2, G - 14 - T], light: [fx + 1, G - 24 - T] };
  }
  function sport(c) {                                      // phân khối lớn kiểu cổ điển: bình xăng tròn, yên dài, máy lớn, bánh béo
    const W = 42, H = 28, G = H - 1, r = 6.4, fx = 34;
    const parts = [
      ...wheel(8, G - r, r, { rim: '#3a3e48', disc: true }),
      { k: 'line', p: [8, G - 7, 17, G - 13, 1.6], c: '#3a3e48', sh: 'flat' },                                         // gắp sau
      { k: 'line', p: [12, G - 17, 9, G - 7, 1.4], c: c.fork || '#c9a24a', sh: 'flat' },                                // phuộc sau
      { k: 'poly', p: [[13, G - 14], [25, G - 15], [27, G - 9], [24, G - 6], [15, G - 6], [13, G - 9]], c: '#4a4e5a', sh: 'v' },   // máy
      { k: 'ell', p: [20, G - 9.5, 3.2, 2.6], c: METAL, sh: 'r', seam: false },
      { k: 'line', p: [15, G - 12, 26, G - 12, 1], c: '#6a6e7a', sh: 'flat', seam: false, out: false },                 // lá tản nhiệt
      { k: 'poly', p: [[1, G - 9], [14, G - 7], [14, G - 5], [2, G - 6]], c: CHROME, sh: 'v', spec: true },               // pô dài
      { k: 'poly', p: [[1, G - 16], [6, G - 17], [12, G - 16], [12, G - 13], [3, G - 13], [1, G - 14]], c: c.body, sh: 'v', spec: true },   // đuôi
      { k: 'poly', p: [[4, G - 19], [16, G - 19], [17, G - 16], [4, G - 16]], c: c.seat || SEAT, sh: 'v', spec: true },  // yên
      { k: 'poly', p: [[15, G - 19], [18, G - 22], [26, G - 22], [29, G - 19], [27, G - 15], [16, G - 15]], c: c.body, sh: 'v', spec: true },   // bình xăng
      c.trim ? { k: 'line', p: [18, G - 18, 26, G - 18, 1], c: c.trim, sh: 'flat', seam: false } : null,
      ...wheel(fx, G - r, r, { rim: '#3a3e48', disc: true }),
      { k: 'line', p: [30, G - 22, fx, G - 7, 2], c: c.fork || '#c9a24a', sh: 'flat' },                                 // phuộc trước
      { k: 'poly', p: [[fx - 3, G - 13], [fx + 4, G - 14], [fx + 5, G - 11], [fx - 2, G - 11]], c: c.body, sh: 'v', spec: true },   // chắn bùn
      { k: 'line', p: [27, G - 24, 32, G - 25, 1], c: DARKM, sh: 'flat' },                                               // ghi đông
      { k: 'ell', p: [33, G - 21, 2.4, 2.4], c: CHROME, sh: 'r' },                                                       // đèn tròn
      { k: 'ell', p: [34, G - 21, 1.4, 1.6], c: LAMP, sh: 'r', seam: false, out: false },
    ].filter(Boolean);
    return { W, H, parts, hand: [27, G - 24], front: fx, body: [18, G - 21, 8], rear: [1, G - 14], light: [35, G - 22] };
  }
  // 6 loại xe máy (cùng thứ tự data/garage.js moto)
  const MOTO = [
    () => underbone({ body: '#b5513f', seat: '#5a4038', fork: '#8a8f99', lamp: '#d8cfa8' }),          // xe số cũ đỏ phai
    () => underbone({ body: '#2f6fd0', seat: SEAT, disc: true }),                                     // xe số mới xanh dương
    () => scooter({ body: '#f1ede4', trim: '#d9534f', seat: '#3a3238', floor: '#c9c3b6' }),           // tay ga trắng sữa
    () => scooter({ body: '#f4efe6', trim: '#c9a24a', seat: '#6a3a30', head: '#e9e2d4', rim: '#c9ced6', disc: true, big: true }),   // ga cao cấp trắng ngọc
    () => scooter({ body: '#6cc7b4', seat: '#2e3a3a', floor: '#e3e8e4', pipe: false, lamp: '#bff4ff', rim: '#d4d9e0' }),   // xe điện bạc hà
    () => sport({ body: '#2f3a52', trim: '#d9a441', seat: '#7a4a2e' }),                             // mô tô cổ điển xanh đen chỉ vàng, yên da nâu
  ];
  const cache = {};
  function built(key, make) {
    if (cache[key]) return cache[key];
    const B = make();
    B.cv = render(B.W, B.H, B.parts);
    return (cache[key] = B);
  }
  const bike = i => built('m' + i, MOTO[i] || MOTO[0]);

  // bóng đổ mềm dưới xe
  function shadow(g, x, y, w) {
    g.save(); g.globalAlpha = 0.22; g.fillStyle = '#1a1420';
    g.beginPath(); g.ellipse(x + w / 2, y - 0.5, w / 2 + 1, 1.6, 0, 0, Math.PI * 2); g.fill(); g.restore();
  }
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };

  function moto(g, i, x, y, o = {}) {
    x = Math.round(x); y = Math.round(y);
    const B = bike(i), ox = x, oy = y - B.H;
    shadow(g, x + 2, y, B.W - 4);
    g.drawImage(B.cv, ox, oy);
    const P = (p) => [ox + p[0], oy + p[1]];
    const body = P(B.body), light = P(B.light), hand = P(B.hand), rear = P(B.rear);
    // dán decal: sọc vàng; độ: sọc tím, đèn chói, đèn gầm nhấp nháy
    if (o.mod >= 1) { R(g, body[0], body[1], B.body[2], 1, o.mod >= 2 ? '#a24ad8' : '#f2b705'); R(g, body[0] + 1, body[1] + 1, B.body[2] - 2, 1, o.mod >= 2 ? '#7a2aa8' : '#c98f00'); }
    if (o.mod >= 2) {
      R(g, light[0], light[1], 2, 2, '#ffffff');
      g.globalAlpha = 0.35 + 0.15 * Math.sin((o.t || 0) * 4); R(g, x + 5, y - 1, B.W - 10, 1, '#c86cff'); g.globalAlpha = 1;
    }
    // khoá ở bánh trước: đĩa vàng / có còi đỏ; GPS: chấm xanh nháy
    const fw = ox + B.front;
    if (o.lock === 1) { R(g, fw + 1, y - 4, 2, 2, '#f2c94c'); R(g, fw + 1, y - 4, 2, 1, '#ffe27a'); }
    if (o.lock >= 2) { R(g, fw + 1, y - 4, 2, 2, '#e5534b'); R(g, fw + 1, y - 4, 2, 1, '#f8a29c'); }
    if (o.lock >= 3 && Math.floor((o.t || 0) * 2) % 2) R(g, body[0] + 2, body[1] - 1, 1, 1, '#5cff7a');
    // biển số sau đuôi (biển đẹp thì lấp lánh)
    R(g, rear[0] - 1, rear[1] + 2, 3, 2, '#3a3e48'); R(g, rear[0] - 1, rear[1] + 2, 3, 1, '#f4f1ea');
    if (o.plate && Math.floor((o.t || 0) * 1.5) % 3 === 0) R(g, rear[0] - 2, rear[1] + 1, 1, 1, '#fff27a');
    // mũ bảo hiểm treo tay lái
    const HC = DTC.data.garage.helmetColor[o.helmet];
    if (HC) {
      const Rm = ramp(HC);
      R(g, hand[0] - 2, hand[1] + 1, 4, 3, Rm[2]); R(g, hand[0] - 1, hand[1], 2, 1, Rm[2]); R(g, hand[0] - 2, hand[1] + 1, 2, 1, Rm[1]);
      R(g, hand[0] - 2, hand[1] + 3, 4, 1, Rm[3]);
      if (o.helmet >= 2) R(g, hand[0], hand[1] + 2, 2, 1, '#8fd3ff');
    }
  }

  // ---------- Xe chở hàng ----------
  function bagac() {                                        // ba gác máy: thùng gỗ sau, đầu xe máy trước
    const W = 50, H = 28, G = H - 1, r = 4.6;
    const WOOD = '#b07a45';
    const parts = [
      ...wheel(6, G - r, r), ...wheel(17, G - r, r),
      { k: 'poly', p: [[1, G - 11], [27, G - 11], [27, G - 7], [1, G - 7]], c: WOOD, sh: 'v' },                          // sàn thùng
      { k: 'poly', p: [[1, G - 18], [27, G - 18], [27, G - 11], [1, G - 11]], c: '#c48a58', sh: 'v', spec: true },       // thành thùng
      { k: 'poly', p: [[4, G - 22], [11, G - 22], [11, G - 14], [4, G - 14]], c: '#d8c49a', sh: 'v', spec: true },       // thùng hàng
      { k: 'poly', p: [[12, G - 20], [19, G - 20], [19, G - 14], [12, G - 14]], c: '#c8553d', sh: 'v', spec: true },
      { k: 'poly', p: [[20, G - 19], [25, G - 19], [25, G - 14], [20, G - 14]], c: '#6aa66a', sh: 'v', spec: true },
      { k: 'poly', p: [[26, G - 12], [38, G - 13], [40, G - 8], [27, G - 6]], c: '#3a6fa8', sh: 'v', spec: true },        // thân xe
      { k: 'poly', p: [[28, G - 16], [36, G - 17], [37, G - 14], [28, G - 13]], c: SEAT, sh: 'v', spec: true },
      ...wheel(42, G - r, r, { spoke: true }),
      { k: 'line', p: [40, G - 19, 42.5, G - 5, 1.6], c: METAL, sh: 'flat' },
      { k: 'poly', p: [[38, G - 22], [43, G - 23], [45, G - 18], [40, G - 17]], c: '#3a6fa8', sh: 'v', spec: true },
      { k: 'line', p: [36, G - 22, 42, G - 24, 1], c: DARKM, sh: 'flat' },
      { k: 'ell', p: [45, G - 20, 1.6, 1.6], c: LAMP, sh: 'r', ln: LAMPLN },
    ];
    return { W, H, parts };
  }
  function truck() {                                       // xe tải nhỏ: thùng trắng, cabin xanh nhìn nghiêng thấy mặt trước
    const W = 56, H = 36, G = H - 1, r = 5.6;
    const parts = [
      { k: 'poly', p: [[1, G - 8], [52, G - 8], [52, G - 5], [1, G - 5]], c: '#3a3e48', sh: 'v' },                      // gầm
      { k: 'poly', p: [[1, G - 30], [34, G - 30], [34, G - 9], [1, G - 9]], c: '#ece8de', sh: 'v', spec: true },         // thùng
      { k: 'poly', p: [[3, G - 22], [32, G - 22], [32, G - 19], [3, G - 19]], c: '#3a7ad0', sh: 'v', seam: false },     // sọc
      { k: 'poly', p: [[5, G - 28], [18, G - 28], [18, G - 24], [5, G - 24]], c: '#e5534b', sh: 'v', spec: true },       // bảng tiệm
      { k: 'poly', p: [[34, G - 25], [44, G - 25], [47, G - 19], [47, G - 9], [34, G - 9]], c: '#3a6fa8', sh: 'v', spec: true },   // cabin hông
      { k: 'poly', p: [[36, G - 23], [43, G - 23], [45, G - 18], [36, G - 18]], c: '#8fc8e8', sh: 'glass', seam: false }, // kính hông
      { k: 'poly', p: [[44, G - 25], [49, G - 23], [53, G - 17], [53, G - 9], [47, G - 9], [47, G - 19]], c: '#4a80bc', sh: 'v', spec: true },   // mặt trước
      { k: 'poly', p: [[45, G - 23], [49, G - 21], [52, G - 17], [48, G - 18]], c: '#a9d8f0', sh: 'glass', seam: false },   // kính trước
      { k: 'ell', p: [51.5, G - 12, 1.4, 1.4], c: LAMP, sh: 'r', ln: LAMPLN },
      { k: 'poly', p: [[47, G - 10], [53, G - 10], [53, G - 8], [47, G - 8]], c: METAL, sh: 'v' },                       // cản
      ...wheel(9, G - r, r), ...wheel(42, G - r, r),
    ];
    return { W, H, parts };
  }
  const CARGO = [null, bagac, truck];

  function cargo(g, i, x, y) {
    const make = CARGO[i];
    if (!make) return;
    const B = built('c' + i, make);
    x = Math.round(x); y = Math.round(y);
    shadow(g, x + 2, y, B.W - 4);
    g.drawImage(B.cv, x, y - B.H);
  }

  // ---------- Ô tô (Bước 5C): sedan cũ 4 cửa nhìn ngang, đầu bên phải ----------
  function sedanOld() {
    const W = 62, H = 25, G = H - 1, r = 5, BODY = '#7f9bb5', BD = '#5f7a96';
    const parts = [
      { k: 'poly', p: [[2, G - 7], [60, G - 7], [60, G - 4], [2, G - 4]], c: '#3a3e48', sh: 'v' },                                  // gầm
      { k: 'poly', p: [[1, G - 13], [9, G - 15], [47, G - 15], [57, G - 14], [61, G - 11], [61, G - 6], [1, G - 6]], c: BODY, sh: 'v', spec: true },   // thân
      { k: 'poly', p: [[14, G - 15], [19, G - 22], [40, G - 22], [47, G - 15]], c: BODY, sh: 'v', spec: true },                       // mui
      { k: 'poly', p: [[16, G - 15], [20, G - 21], [28, G - 21], [28, G - 15]], c: '#8fc8e8', sh: 'glass', seam: false },            // kính sau
      { k: 'poly', p: [[30, G - 15], [30, G - 21], [39, G - 21], [45, G - 15]], c: '#a9d8f0', sh: 'glass', seam: false },            // kính trước
      { k: 'line', p: [29.5, G - 14, 29.5, G - 7, 1], c: BD, sh: 'flat', seam: false, out: false },                                  // khe cửa
      { k: 'line', p: [44, G - 14, 44, G - 8, 1], c: BD, sh: 'flat', seam: false, out: false },
      { k: 'line', p: [15, G - 14, 15, G - 8, 1], c: BD, sh: 'flat', seam: false, out: false },
      { k: 'line', p: [2, G - 10, 60, G - 10, 1], c: '#9ab4cc', sh: 'flat', seam: false, out: false },                               // gân hông
      { k: 'line', p: [24, G - 12, 26, G - 12, 1], c: CHROME, sh: 'flat', seam: false, out: false },                                 // tay nắm
      { k: 'line', p: [37, G - 12, 39, G - 12, 1], c: CHROME, sh: 'flat', seam: false, out: false },
      { k: 'ell', p: [46, G - 15.5, 1.4, 1], c: BODY, sh: 'r' },                                                                      // gương
      { k: 'line', p: [55, G - 6.5, 61, G - 6.5, 1.6], c: CHROME, sh: 'flat' },                                                       // cản
      { k: 'line', p: [1, G - 6.5, 7, G - 6.5, 1.6], c: CHROME, sh: 'flat' },
      { k: 'ell', p: [59.6, G - 11.5, 1.4, 1.2], c: LAMP, sh: 'r', ln: LAMPLN },
      { k: 'poly', p: [[1, G - 13], [3, G - 13], [3, G - 10], [1, G - 10]], c: '#e5534b', sh: 'flat', ln: '#6a2a2a' },               // đèn hậu
      ...wheel(13, G - r, r, { rim: '#c9ced6', disc: true }), ...wheel(49, G - r, r, { rim: '#c9ced6', disc: true }),
    ];
    return { W, H, parts };
  }
  // ---------- Ô tô Bước 7C: sedan mới, SUV 7 chỗ, xe Đức hạng sang (vẽ riêng, không theo hãng nào) ----------
  const LED = '#eaf6ff', TAIL = '#e5534b', TAILN = '#6a2a2a', TINT = '#5d7d9c';
  function sedanNew() {                                    // sedan trắng ngọc: mui vuốt dài, đèn LED mảnh, mâm tối
    const W = 66, H = 24, G = H - 1, r = 5, BODY = '#eeeff2', BD = '#b9bcc4';
    const parts = [
      { k: 'poly', p: [[3, G - 7], [63, G - 7], [63, G - 4], [3, G - 4]], c: '#2a2d36', sh: 'v' },
      { k: 'poly', p: [[1, G - 12], [8, G - 14], [46, G - 14], [57, G - 13], [65, G - 10], [65, G - 6], [1, G - 6]], c: BODY, sh: 'v', spec: true },
      { k: 'poly', p: [[12, G - 14], [21, G - 21], [37, G - 21], [49, G - 14]], c: BODY, sh: 'v', spec: true },
      { k: 'poly', p: [[15, G - 14], [22, G - 20], [29, G - 20], [29, G - 14]], c: TINT, sh: 'glass', seam: false },
      { k: 'poly', p: [[31, G - 14], [31, G - 20], [36, G - 20], [46, G - 14]], c: '#7aa8c8', sh: 'glass', seam: false },
      { k: 'line', p: [30, G - 13, 30, G - 7, 1], c: BD, sh: 'flat', seam: false, out: false },
      { k: 'line', p: [46, G - 13, 46, G - 8, 1], c: BD, sh: 'flat', seam: false, out: false },
      { k: 'line', p: [14, G - 13, 14, G - 8, 1], c: BD, sh: 'flat', seam: false, out: false },
      { k: 'line', p: [3, G - 9, 63, G - 9, 1], c: '#d6d8de', sh: 'flat', seam: false, out: false },
      { k: 'line', p: [24, G - 11, 26, G - 11, 1], c: CHROME, sh: 'flat', seam: false, out: false },
      { k: 'line', p: [38, G - 11, 40, G - 11, 1], c: CHROME, sh: 'flat', seam: false, out: false },
      { k: 'ell', p: [47, G - 14.5, 1.4, 1], c: '#2a2d36', sh: 'r' },
      { k: 'line', p: [59, G - 11, 64.5, G - 9.5, 1.2], c: LED, sh: 'flat', ln: '#5a6a7a' },
      { k: 'line', p: [1, G - 11, 5, G - 11, 1.2], c: TAIL, sh: 'flat', ln: TAILN },
      { k: 'line', p: [57, G - 6.5, 65, G - 6.5, 1.4], c: '#3a3e48', sh: 'flat' },
      ...wheel(13, G - r, r, { rim: '#5b5f6b', disc: true }), ...wheel(51, G - r, r, { rim: '#5b5f6b', disc: true }),
    ];
    return { W, H, parts };
  }
  function suv() {                                         // SUV 7 chỗ đen: thân cao vuông, 3 hàng kính, giá nóc, ốp hông nhám
    const W = 68, H = 31, G = H - 1, r = 6, BODY = '#2b2f3a', BD = '#1a1d24';
    const parts = [
      { k: 'poly', p: [[3, G - 8], [65, G - 8], [65, G - 4], [3, G - 4]], c: '#22242c', sh: 'v' },
      { k: 'poly', p: [[1, G - 17], [4, G - 19], [54, G - 19], [62, G - 17], [67, G - 14], [67, G - 7], [1, G - 7]], c: BODY, sh: 'v', spec: true },
      { k: 'poly', p: [[5, G - 19], [8, G - 27], [44, G - 27], [54, G - 19]], c: BODY, sh: 'v', spec: true },
      { k: 'line', p: [10, G - 28, 42, G - 28, 1], c: METAL, sh: 'flat' },
      { k: 'poly', p: [[7, G - 19], [9, G - 25], [17, G - 25], [17, G - 19]], c: TINT, sh: 'glass', seam: false },
      { k: 'poly', p: [[19, G - 19], [19, G - 25], [31, G - 25], [31, G - 19]], c: TINT, sh: 'glass', seam: false },
      { k: 'poly', p: [[33, G - 19], [33, G - 25], [43, G - 25], [51, G - 19]], c: '#7aa8c8', sh: 'glass', seam: false },
      { k: 'poly', p: [[1, G - 10], [67, G - 10], [67, G - 7], [1, G - 7]], c: '#4a4e58', sh: 'flat', seam: false },
      { k: 'line', p: [18, G - 18, 18, G - 11, 1], c: BD, sh: 'flat', seam: false, out: false },
      { k: 'line', p: [32, G - 18, 32, G - 11, 1], c: BD, sh: 'flat', seam: false, out: false },
      { k: 'line', p: [50, G - 18, 50, G - 11, 1], c: BD, sh: 'flat', seam: false, out: false },
      { k: 'line', p: [27, G - 16, 29, G - 16, 1], c: CHROME, sh: 'flat', seam: false, out: false },
      { k: 'line', p: [44, G - 16, 46, G - 16, 1], c: CHROME, sh: 'flat', seam: false, out: false },
      { k: 'ell', p: [52, G - 19.5, 1.6, 1.1], c: BODY, sh: 'r' },
      { k: 'poly', p: [[62, G - 16], [66.5, G - 14], [66.5, G - 12], [62, G - 13]], c: LED, sh: 'flat', ln: '#5a6a7a' },
      { k: 'poly', p: [[1, G - 18], [3, G - 18], [3, G - 13], [1, G - 13]], c: TAIL, sh: 'flat', ln: TAILN },
      ...wheel(13, G - r, r, { rim: '#a9b0ba', disc: true }), ...wheel(53, G - r, r, { rim: '#a9b0ba', disc: true }),
    ];
    return { W, H, parts };
  }
  function duc() {                                         // xe Đức xanh đêm: nắp capo dài, viền kính + nẹp hông mạ, lưới tản nhiệt bạc
    const W = 74, H = 25, G = H - 1, r = 5.4, BODY = '#1e2a48', BD = '#121a30';
    const parts = [
      { k: 'poly', p: [[3, G - 7], [71, G - 7], [71, G - 4], [3, G - 4]], c: '#22242c', sh: 'v' },
      { k: 'poly', p: [[1, G - 12], [10, G - 14], [48, G - 14], [61, G - 13], [73, G - 10], [73, G - 6], [1, G - 6]], c: BODY, sh: 'v', spec: true },
      { k: 'poly', p: [[15, G - 14], [23, G - 21], [41, G - 21], [51, G - 14]], c: BODY, sh: 'v', spec: true },
      { k: 'poly', p: [[18, G - 14], [24, G - 20], [32, G - 20], [32, G - 14]], c: TINT, sh: 'glass', seam: false },
      { k: 'poly', p: [[34, G - 14], [34, G - 20], [40, G - 20], [48, G - 14]], c: '#7aa8c8', sh: 'glass', seam: false },
      { k: 'line', p: [17, G - 14, 50, G - 14, 1], c: CHROME, sh: 'flat', seam: false, out: false },
      { k: 'line', p: [2, G - 9, 72, G - 9, 1], c: CHROME, sh: 'flat', seam: false, out: false },
      { k: 'line', p: [33, G - 13, 33, G - 7, 1], c: BD, sh: 'flat', seam: false, out: false },
      { k: 'line', p: [49, G - 13, 49, G - 8, 1], c: BD, sh: 'flat', seam: false, out: false },
      { k: 'line', p: [16, G - 13, 16, G - 8, 1], c: BD, sh: 'flat', seam: false, out: false },
      { k: 'line', p: [27, G - 11, 29, G - 11, 1], c: CHROME, sh: 'flat', seam: false, out: false },
      { k: 'line', p: [42, G - 11, 44, G - 11, 1], c: CHROME, sh: 'flat', seam: false, out: false },
      { k: 'ell', p: [50, G - 14.5, 1.4, 1], c: BODY, sh: 'r' },
      { k: 'poly', p: [[70, G - 11], [73, G - 10], [73, G - 7], [70, G - 7]], c: CHROME, sh: 'v' },
      { k: 'line', p: [64, G - 11.5, 69, G - 11, 1.2], c: LED, sh: 'flat', ln: '#5a6a7a' },
      { k: 'line', p: [1, G - 11, 6, G - 11, 1.2], c: TAIL, sh: 'flat', ln: TAILN },
      ...wheel(14, G - r, r, { rim: CHROME, disc: true, spoke: true }), ...wheel(59, G - r, r, { rim: CHROME, disc: true, spoke: true }),
    ];
    return { W, H, parts };
  }
  const CARS = [null, sedanOld, sedanNew, suv, duc];
  function car(g, i, x, y, o = {}) {
    const make = CARS[i] || (i ? sedanOld : null);
    if (!make) return;
    const B = built('o' + i, make);
    x = Math.round(x); y = Math.round(y);
    shadow(g, x + 3, y, B.W - 6);
    g.drawImage(B.cv, x, y - B.H);
    if (o.lit) { g.fillStyle = 'rgba(255, 240, 180, 0.35)'; g.fillRect(x + B.W, y - 14, 6, 4); }
  }

  DTC.XeArt = {
    moto, cargo, car, ramp, render,
    carSize(i) { const B = built('o' + i, CARS[i] || sedanOld); return { w: B.W, h: B.H }; },
    size(i) { const B = bike(i); return { w: B.W, h: B.H }; },
    cargoSize(i) { const B = built('c' + i, CARGO[i] || bagac); return { w: B.W, h: B.H }; },
    icon(kind, i) {
      const big = kind === 'cargo' || kind === 'car', s = kind === 'car' ? this.carSize(i) : big ? this.cargoSize(i) : this.size(i);
      const c = document.createElement('canvas');
      c.width = kind === 'car' ? 78 : big ? 62 : 48; c.height = big ? 42 : 34;           // khung cố định để các dòng trong bảng thẳng hàng
      const g = c.getContext('2d');
      g.fillStyle = '#e9dcc0'; g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = '#d6c4a0'; g.fillRect(0, c.height - 4, c.width, 4);
      const x = Math.floor((c.width - s.w) / 2);
      if (kind === 'car') car(g, i, x, c.height - 3); else if (big) cargo(g, i, x, c.height - 3); else moto(g, i, x, c.height - 3, {});
      return c;
    },
  };
})();
