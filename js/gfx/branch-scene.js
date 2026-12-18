// Cảnh ba khu của dãy thứ hai (Chương 4 Bước 2B, data/props.js scene + house.lots). Chỉ để nhìn, KHÔNG lưu, dùng Math.random.
//   - back(g, v): nền xa thay phố nhà ống của hẻm 47 (scene.js city() gọi): Làng Đại Học (dãy giảng đường mái ngói, hàng cây dầu),
//     KCN Bến Lúa (xưởng mái răng cưa, ống khói nhả khói, tháp nước), Phố Trung Tâm (toà kính cao tầng, đèn chớp trên nóc).
//   - front(g, k, L, gy): mặt tiền tầng trệt nhà hai bên theo L.kind (scene.js lots() gọi khi đứng dãy khác).
//   - Đồ trước nhà: xe đạp dựng hành lang (Làng ĐH), xe ôm + bảng XE ÔM (KCN), cây vỉa hè, đèn đường, xe cà phê (Phố TT).
//   - Hàng xóm chính đứng trước nhà lúc mở cửa, thỉnh thoảng nói (data/props.js scene.neighbor.lines), bấm vào thì nói một câu.
//   - Người đi đường theo khu (scene.walk): sinh viên đạp xe, công nhân đi thành nhóm giờ vào / tan ca + xe đưa đón, dân văn phòng.
//   - preview(id): hình nhỏ dãy đang bán lại cho thẻ thông tin (js/ui/branch-card.js): chủ cũ đứng cổng, bảng SANG LẠI.
// Lớp vẽ (place 'xa', chỉ khi đứng dãy khác): 13 đồ trước nhà · 19 hàng xóm · 21 người đi đường · 45.4 đèn · 50 bong bóng
(function () {
  const D = DTC.data.house;                 // đổi nội dung tại chỗ theo dãy đang đứng (House.use)
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const rnd = Math.random;
  const rr = (a, b) => a + rnd() * (b - a);
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const rgb = a => 'rgb(' + a.join(',') + ')';
  const hexRGB = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const TEXT = '"VT323", monospace';
  const hour = () => DTC.Clock.hour;
  const dark = () => DTC.Clock.night;
  const KEEP_Y = 166;
  const LANES = [181, 185, 189];
  const HAZE = { day: [196, 230, 240], night: [42, 50, 88] };
  const parts = () => DTC.HoodScene.parts;

  const info = id => DTC.data.props.list[id];
  const here = () => (DTC.Props && DTC.state ? info(DTC.Props.cur) : null) || {};
  const SC = () => here().scene || {};
  const away = () => DTC.Props && DTC.state && !DTC.Props.atHome && DTC.Render.where === 'day';
  const isOpen = o => hour() >= o[0] && hour() < o[1];
  const onScreen = (x, pad = 0) => { const v = DTC.Render.view; return x > v.left - pad && x < v.right + pad; };

  // Màu nền xa: pha sương trời, tối dần ban đêm
  function toner(k = 0.35, tint) {
    const d = dark(), haze = mix(tint ? mix(HAZE.day, tint, 0.45) : HAZE.day, HAZE.night, d);
    return hex => rgb(mix(mix(hexRGB(hex), haze, k), [20, 24, 48], d * 0.6));
  }
  const tiles = (v, W, pad = W) => { const out = []; for (let x = Math.floor((v.left - pad) / W) * W; x < v.right + pad; x += W) out.push(x); return out; };

  // ================= Nền xa =================
  // Làng Đại Học: giảng đường mái ngói, chữ ĐẠI HỌC trên nóc, hàng cây dầu cao vút
  function backDh(g, v) {
    const G = D.groundY, d = dark(), T = toner(0.4), t = performance.now() / 1000;
    for (const cx of tiles(v, 150)) {
      const i = cx / 150, w = 96 + Math.floor(hash(i) * 30), top = 60 + Math.floor(hash(i + 0.2) * 14), x = cx + Math.floor(hash(i + 0.4) * 24);
      const body = T('#ecdcbc'), roof = T('#c0664a'), roof2 = T('#a35238');
      R(g, x, top, w, G - top, body);
      R(g, x + w - 3, top, 3, G - top, T('#d6c4a2'));
      for (let r = 0; r < 6; r++) R(g, x - 3 + r * 2, top - 1 - r, w + 6 - r * 4, 1, r % 2 ? roof2 : roof);   // mái ngói
      for (let fy = top + 5; fy < G - 6; fy += 11) for (let wx = x + 5; wx < x + w - 7; wx += 9) {
        const lit = d > 0.5 && hash(i * 13 + fy + wx) > 0.6;
        R(g, wx, fy, 5, 6, lit ? '#ffd98a' : T('#7d93ab')); R(g, wx, fy, 5, 1, T('#c8b48f'));
      }
      R(g, x + (w >> 1) - 7, G - 14, 14, 14, T('#8a5a3c'));                    // cửa lớn giảng đường
      if (hash(i + 0.7) > 0.4) {                                                // bảng chữ trên nóc
        const sx = x + (w >> 1) - 16, sy = top - 15;
        R(g, sx + 3, sy + 8, 1, 3, T('#5b5866')); R(g, sx + 28, sy + 8, 1, 3, T('#5b5866'));
        R(g, sx, sy, 32, 8, T('#a83a32'));
        g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = d > 0.5 ? '#ffd98a' : T('#fff4d8');
        g.fillText('ĐẠI HỌC', sx + 16, sy + 7);
      } else {                                                                  // cột cờ
        const fx = x + w - 14;
        R(g, fx, top - 24, 1, 24, T('#9aa3ad'));
        const wave = Math.round(Math.sin(t * 3 + i) * 1);
        R(g, fx + 1, top - 24, 8, 5 + wave, T('#d94c3d')); R(g, fx + 4, top - 22, 2, 1, T('#ffd166'));
      }
    }
    // Hàng cây dầu: thân cao thẳng, tán nhỏ trên ngọn, đung đưa nhẹ
    const TL = toner(0.22);
    for (const x of tiles(v, 17)) {
      const j = x / 17;
      if (hash(j + 0.9) < 0.25) continue;
      const tx = x + Math.floor(hash(j) * 9), top = 34 + Math.floor(hash(j + 0.3) * 26), sw = Math.round(Math.sin(t * 0.7 + j) * 0.8);
      R(g, tx, top + 6, 2, G - top - 6, TL('#b5a690')); R(g, tx + 1, top + 6, 1, G - top - 6, TL('#9c8d78'));
      const leaf = TL('#4f8a4a'), leaf2 = TL('#3d6e3c'), leaf3 = TL('#6aa65a');
      R(g, tx - 5 + sw, top, 12, 6, leaf); R(g, tx - 3 + sw, top - 3, 8, 3, leaf3); R(g, tx - 7 + sw, top + 3, 4, 3, leaf2);
      R(g, tx + 4 + sw, top + 5, 5, 3, leaf2); R(g, tx - 2 + sw, top + 14, 6, 3, leaf);                 // cành tán thấp
    }
  }

  // KCN Bến Lúa: xưởng mái răng cưa, ống khói sọc đỏ trắng nhả khói, tháp nước; trời ngả vàng bụi
  function backKcn(g, v) {
    const G = D.groundY, d = dark(), T = toner(0.38, [220, 196, 150]), t = performance.now() / 1000;
    for (const cx of tiles(v, 132)) {
      const i = cx / 132, w = 100 + Math.floor(hash(i) * 22), top = 72 + Math.floor(hash(i + 0.2) * 12), x = cx + Math.floor(hash(i + 0.5) * 12);
      const wall = T(hash(i + 0.1) > 0.5 ? '#a9b8bf' : '#b9b3a6'), steel = T('#8a96a3'), glass = T('#cfe0e6');
      // Ống khói (vẽ trước để khói bay sau mái)
      const chx = x + Math.floor(w * 0.72), chTop = 22 + Math.floor(hash(i + 0.6) * 16);
      for (let y = chTop; y < top; y += 6) R(g, chx, y, 5, Math.min(6, top - y), Math.floor((y - chTop) / 6) % 2 ? T('#f0ebe4') : T('#c4503f'));
      R(g, chx - 1, chTop - 2, 7, 2, T('#5b5866'));
      if (d > 0.45 && Math.floor(t * 1.5 + i) % 2) R(g, chx + 2, chTop - 4, 1, 2, '#ff5a4a');   // đèn báo đêm
      for (let k = 0; k < 7; k++) {                                            // khói
        const ph = (t * 0.09 + k / 7 + hash(i + k)) % 1, sz = Math.round(3 + ph * 7);
        g.fillStyle = 'rgba(' + (d > 0.5 ? '120,124,140' : '226,224,228') + ',' + ((1 - ph) * 0.55).toFixed(2) + ')';
        g.fillRect(Math.round(chx + 2 - sz / 2 + ph * 26 + Math.sin(t + k) * 1.5), Math.round(chTop - 4 - ph * 46), sz, Math.max(2, sz - 2));
      }
      // Thân xưởng + mái răng cưa (mặt kính lấy sáng)
      R(g, x, top, w, G - top, wall);
      for (let tx = x; tx < x + w - 1; tx += 12) {
        for (let r = 0; r < 7; r++) R(g, tx + r, top - 7 + r, Math.max(1, 12 - r), 1, steel);
        R(g, tx, top - 7, 1, 7, glass);
      }
      R(g, x, top, w, 2, T('#6f7a86'));
      for (let fy = top + 8; fy < G - 10; fy += 12) for (let wx = x + 6; wx < x + w - 8; wx += 14) R(g, wx, fy, 8, 4, d > 0.5 && hash(i * 7 + fy + wx) > 0.35 ? '#ffe9a8' : glass);   // ca đêm vẫn sáng đèn
      R(g, x + 10, G - 16, 18, 16, T('#7a8691')); for (let y = G - 15; y < G; y += 2) R(g, x + 10, y, 18, 1, T('#6a7581'));   // cửa cuốn xưởng
      g.font = '6px ' + TEXT; g.textAlign = 'left'; g.fillStyle = T('#3f5a8a');
      g.fillText('XƯỞNG ' + 'ABCDE'[Math.abs(Math.floor(i)) % 5], x + 34, top + 10);
      if (hash(i + 0.8) > 0.5) {                                               // tháp nước
        const wx = x + w + 4, wt = 46 + Math.floor(hash(i + 0.9) * 10);
        R(g, wx, wt + 10, 1, G - wt - 10, T('#6f7a86')); R(g, wx + 11, wt + 10, 1, G - wt - 10, T('#6f7a86'));
        for (let y = wt + 16; y < G; y += 10) R(g, wx, y, 12, 1, T('#6f7a86'));
        R(g, wx - 2, wt, 16, 10, T('#9fb0bd')); R(g, wx - 2, wt, 16, 2, T('#c4d2dc')); R(g, wx + 2, wt + 4, 8, 3, T('#3f5a8a'));
      }
    }
  }

  // Phố Trung Tâm: toà kính cao tầng (vạch tầng, vệt phản chiếu), đêm sáng ô cửa, đèn đỏ chớp trên nóc
  const GLASS = ['#7fa6c4', '#8fb8c8', '#6f8fb0', '#9fb3c6', '#7c9fb8'];
  function backTt(g, v) {
    const G = D.groundY, d = dark(), T = toner(0.3), t = performance.now() / 1000;
    // Hàng xa: toà thấp hơn, mờ hơn
    const TF = toner(0.55);
    for (const cx of tiles(v, 38)) {
      const i = cx / 38 + 50, w = 26 + Math.floor(hash(i) * 10), top = 16 + Math.floor(hash(i + 0.3) * 40);
      R(g, cx, top, w, G - top, TF(GLASS[Math.floor(hash(i + 0.5) * GLASS.length)]));
      for (let fy = top + 3; fy < G; fy += 5) R(g, cx, fy, w, 1, TF('#5d7894'));
      if (d > 0.5) for (let fy = top + 4; fy < G - 4; fy += 5) for (let wx = cx + 2; wx < cx + w - 2; wx += 4) if (hash(i * 31 + fy * 3 + wx) > 0.62) R(g, wx, fy, 2, 2, 'rgba(255,226,150,0.7)');
    }
    for (const cx of tiles(v, 52)) {
      const i = cx / 52, w = 30 + Math.floor(hash(i) * 14), top = -40 + Math.floor(hash(i + 0.3) * 70), x = cx + Math.floor(hash(i + 0.6) * 8);
      const base = GLASS[Math.floor(hash(i + 0.2) * GLASS.length)], body = T(base), line = T('#4d6a88'), shine = T('#d6e8f2');
      R(g, x, top, w, G - top, body);
      for (let fy = top + 4; fy < G; fy += 6) R(g, x, fy, w, 1, line);                       // vạch tầng
      for (let mx = x + 4; mx < x + w; mx += 5) R(g, mx, top, 1, G - top, T('#6787a6'));     // khung kính đứng
      if (d < 0.5) for (let k = 0; k < 9; k++) R(g, x + 3 + k, top + 10 + k * 2, 2, 14, shine);   // vệt phản chiếu chéo
      else for (let fy = top + 1; fy < G - 3; fy += 6) for (let wx = x + 1; wx < x + w - 1; wx += 5) if (hash(i * 17 + fy * 5 + wx) > 0.5) R(g, wx, fy, 4, 4, '#ffe6a0');
      R(g, x - 1, top - 2, w + 2, 2, T('#3f5872'));
      if (hash(i + 0.8) > 0.5) {                                              // ăng-ten + đèn đỏ chớp
        R(g, x + (w >> 1), top - 14, 1, 12, T('#3f5872'));
        if (Math.floor(t * 1.2 + i) % 2) R(g, x + (w >> 1) - 1, top - 16, 3, 2, '#ff4a4a');
      } else {                                                                 // vương miện kính trên nóc
        R(g, x + 3, top - 6, w - 6, 4, T('#a9c4d6')); R(g, x + 6, top - 9, w - 12, 3, T('#c4d8e4'));
      }
    }
  }

  // ================= Mặt tiền nhà hai bên =================
  function cooker(g, x, y, open, t) {                                           // lò than nướng sườn, khói
    R(g, x, y - 8, 14, 3, '#3a3036'); R(g, x + 1, y - 5, 1, 5, '#3a3036'); R(g, x + 12, y - 5, 1, 5, '#3a3036');
    if (!open) return;
    for (let k = 0; k < 6; k++) R(g, x + 1 + k * 2, y - 9, 1, 1, (Math.floor(t * 6) + k) % 3 ? '#ff7a3a' : '#ffd166');
    R(g, x + 2, y - 11, 4, 2, '#8a4a2a'); R(g, x + 7, y - 11, 4, 2, '#9a5a32');
    for (let k = 0; k < 4; k++) {
      const ph = (t * 0.6 + k / 4) % 1;
      g.fillStyle = 'rgba(235,235,235,' + ((1 - ph) * 0.5).toFixed(2) + ')';
      g.fillRect(Math.round(x + 5 + Math.sin(t * 2 + k) * 2), Math.round(y - 14 - ph * 16), 3, 2);
    }
  }
  function stools(g, x, n, a = '#c8443a', b = '#3d6fa8') {                      // ghế nhựa + bàn thấp trên vỉa hè
    const y = D.floorY + 7;
    R(g, x, y - 4, 10, 1, '#d9d4c8'); R(g, x + 1, y - 3, 1, 3, '#9aa3ad'); R(g, x + 8, y - 3, 1, 3, '#9aa3ad');
    for (let i = 0; i < n; i++) { const sx = x - 6 + i * 16; R(g, sx, y - 2, 4, 1, i % 2 ? b : a); R(g, sx, y - 1, 1, 1, i % 2 ? b : a); R(g, sx + 3, y - 1, 1, 1, i % 2 ? b : a); }
  }
  function goods(g, x, y, w, h, seed) {                                         // kệ hàng nhiều màu
    const C = ['#e5534b', '#f2b705', '#4f9a80', '#5bb8f0', '#f28bc0', '#f4f1ea', '#8a6ad0'];
    for (let ry = y; ry < y + h; ry += 4) {
      R(g, x, ry + 3, w, 1, '#8b5a3c');
      for (let rx = x + 1; rx < x + w - 1; rx += 3) R(g, rx, ry, 2, 3, C[Math.floor(hash(seed + rx * 3 + ry) * C.length)]);
    }
  }
  function opening(g, L, gy, bg) { const x0 = L.x + 4, w = L.w - 10, iy = gy + 9; R(g, x0, iy, w, D.floorY - iy, bg); return { x0, w, iy }; }

  const FRONTS = {
    photo(g, L, gy) {
      const P = parts(), open = isOpen([7, 22]), x0 = L.x + 4, w = L.w - 10, iy = gy + 9;
      P.sign(g, x0, gy - 3, w, 7, '#2f5f9e', '#1f3f6e', '#f4f1ea', 'PHOTO - IN ẤN');
      P.awning(g, x0 - 1, gy + 4, w + 2, '#5bb8f0', '#f4f1ea');
      if (!open) { P.shutter(g, x0, iy, w, D.floorY - iy); return; }
      opening(g, L, gy, '#dfe3e6');
      for (const mx of [x0 + 4, x0 + 24]) {                                      // máy photo
        R(g, mx, D.floorY - 12, 15, 12, '#c9ced4'); R(g, mx, D.floorY - 12, 15, 2, '#eef1f4'); R(g, mx + 2, D.floorY - 8, 11, 1, '#8a929c');
        R(g, mx + 11, D.floorY - 10, 2, 1, Math.floor(performance.now() / 400) % 2 ? '#5fd38a' : '#2f7a4c');
      }
      for (let i = 0; i < 4; i++) R(g, x0 + 46 + i * 5, D.floorY - 6 - (i % 2) * 2, 4, 6 + (i % 2) * 2, '#f4f1ea');   // chồng giấy
      R(g, x0 + w - 18, iy + 2, 15, 9, '#f4f1ea'); g.font = '4px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#d94c3d'; g.fillText('IN ĐỒ ÁN', x0 + w - 10.5, iy + 8);
    },
    comTam(g, L, gy) {
      const P = parts(), open = isOpen([6, 21]), x0 = L.x + 4, w = L.w - 10, iy = gy + 9, t = performance.now() / 1000;
      P.sign(g, x0, gy - 3, w, 7, '#f2a65a', '#b8682a', '#3a2a22', 'CƠM TẤM CÔ HOA');
      P.awning(g, x0 - 1, gy + 4, w + 2, '#e5734b', '#f4f1ea');
      if (!open) { P.shutter(g, x0, iy, w, D.floorY - iy); return; }
      opening(g, L, gy, '#7a5a42');
      R(g, x0 + 2, D.floorY - 14, 28, 14, '#d9e6ea'); R(g, x0 + 3, D.floorY - 13, 26, 6, '#eef6f8');  // tủ kính
      for (let i = 0; i < 4; i++) R(g, x0 + 4 + i * 6, D.floorY - 11, 5, 2, ['#9a5a32', '#c9a06a', '#f2d36b', '#8a4a2a'][i]);
      R(g, x0 + 2, D.floorY - 6, 28, 6, '#b8c4c8');
      R(g, x0 + 36, iy + 3, 14, 10, '#5b3b2c'); R(g, x0 + 37, iy + 4, 12, 8, '#2f3a35');                // bảng giá phấn
      for (let i = 0; i < 3; i++) R(g, x0 + 39, iy + 6 + i * 2, 6 + (i % 2) * 2, 1, '#e8e4d8');
      cooker(g, x0 + w - 16, D.floorY, true, t);
      stools(g, L.x + 50, 3);
    },
    sachCu(g, L, gy) {
      const P = parts(), open = isOpen([8, 21]), x0 = L.x + 4, w = L.w - 10, iy = gy + 9;
      P.sign(g, x0, gy - 3, w, 7, '#4f7a5a', '#2f5a3c', '#f3e2c0', 'SÁCH CŨ - GIÁO TRÌNH');
      if (!open) { P.shutter(g, x0, iy, w, D.floorY - iy); return; }
      opening(g, L, gy, '#8a6a4a');
      for (let ry = iy + 2; ry < D.floorY - 2; ry += 5) {
        R(g, x0 + 2, ry + 4, w - 4, 1, '#5b3b2c');
        for (let rx = x0 + 3; rx < x0 + w - 3; rx += 2) R(g, rx, ry + 4 - (1 + Math.floor(hash(rx + ry) * 3)), 1, 1 + Math.floor(hash(rx + ry) * 3), ['#c8443a', '#3d6fa8', '#e8c48a', '#4f9a80', '#f4f1ea'][Math.floor(hash(rx * 7 + ry) * 5)]);
      }
      R(g, x0 + 8, D.floorY + 2, 16, 4, '#c8a878'); for (let i = 0; i < 5; i++) R(g, x0 + 9 + i * 3, D.floorY, 2, 2, ['#c8443a', '#3d6fa8', '#f2b705', '#4f9a80', '#f4f1ea'][i]);   // sạp sách vỉa hè
    },
    troKhac(g, L, gy) {                                                         // một dãy trọ khác: cổng sắt, xe đạp
      const P = parts(), x0 = L.x + 4, w = L.w - 10, iy = gy + 9;
      P.sign(g, x0 + 10, gy - 2, w - 20, 6, '#f4f1ea', '#8a8f99', '#3d4a66', 'NHÀ TRỌ SV');
      R(g, x0, iy, w, D.floorY - iy, '#3a3340');
      for (let x = x0 + 1; x < x0 + w; x += 3) R(g, x, iy, 1, D.floorY - iy, '#8a8f99');
      R(g, x0, iy, w, 1, '#8a8f99'); R(g, x0, iy + 8, w, 1, '#8a8f99');
      bike(g, x0 + 14, D.floorY + 6, '#3d6fa8', 1); bike(g, x0 + 30, D.floorY + 7, '#e5534b', -1);
    },
    tapHoa(g, L, gy) {
      const P = parts(), open = isOpen([6, 22]), x0 = L.x + 4, w = L.w - 10, iy = gy + 9;
      P.sign(g, x0, gy - 3, w, 7, '#f2d36b', '#b89a3a', '#3a2a22', 'TẠP HOÁ CHỊ NGA');
      if (!open) { P.shutter(g, x0, iy, w, D.floorY - iy); return; }
      opening(g, L, gy, '#6d4c35');
      goods(g, x0 + 2, iy + 2, w - 4, 12, L.x);
      for (let i = 0; i < 3; i++) { R(g, x0 + 4 + i * 9, D.floorY - 6, 8, 6, '#5bb8f0'); R(g, x0 + 4 + i * 9, D.floorY - 6, 8, 1, '#a6dcf6'); }   // lốc nước
    },
    comBinhDan(g, L, gy) {
      const P = parts(), open = isOpen([10, 20.5]), x0 = L.x + 4, w = L.w - 10, iy = gy + 9;
      P.sign(g, x0, gy - 3, w, 7, '#c8443a', '#8a2f2a', '#fff4d8', 'CƠM BÌNH DÂN 25K');
      P.awning(g, x0 - 1, gy + 4, w + 2, '#3d6fa8', '#f4f1ea');
      if (!open) { P.shutter(g, x0, iy, w, D.floorY - iy); return; }
      opening(g, L, gy, '#7a6a5a');
      R(g, x0 + 2, D.floorY - 13, 40, 13, '#d9e6ea'); R(g, x0 + 3, D.floorY - 12, 38, 6, '#eef6f8');
      for (let i = 0; i < 6; i++) R(g, x0 + 4 + i * 6, D.floorY - 10, 5, 3, ['#4f9a80', '#c9a06a', '#e5734b', '#f2d36b', '#8a4a2a', '#6aa65a'][i]);
      R(g, x0 + 48, D.floorY - 12, 12, 12, '#9aa3ad'); R(g, x0 + 47, D.floorY - 13, 14, 2, '#c9ced4');      // nồi cơm to
      stools(g, L.x + 44, 3, '#3d6fa8', '#4f9a80');
    },
    phoiDo(g, L, gy) {                                                          // nhà dân phơi đồ bảo hộ trên ban công
      const x0 = L.x + 4, w = L.w - 10, iy = gy + 9;
      R(g, x0, iy, w, D.floorY - iy, '#6d4c35');
      R(g, x0 + 6, iy + 2, 16, D.floorY - iy - 2, '#8b5a3c'); R(g, x0 + 7, iy + 3, 14, D.floorY - iy - 3, '#a06a45');
      R(g, x0 + 30, iy + 3, 14, 9, '#cfe0e6'); R(g, x0 + 36, iy + 3, 1, 9, '#6d4c35');
      const ly = gy - 20;
      R(g, L.x + 4, ly, L.w - 8, 1, '#3a3036');
      for (let i = 0; i < 6; i++) {
        const cx = L.x + 8 + i * 12, c = i % 3 === 2 ? '#f28a2a' : '#3f5a8a';
        R(g, cx, ly + 1, 8, 7, c); R(g, cx - 1, ly + 1, 1, 3, c); R(g, cx + 8, ly + 1, 1, 3, c);
        if (c === '#f28a2a') { R(g, cx + 1, ly + 4, 6, 1, '#f4f1ea'); }        // áo phản quang có sọc
        else R(g, cx + 3, ly + 2, 2, 1, '#f4f1ea');                             // logo xưởng
      }
    },
    coKhi(g, L, gy) {
      const P = parts(), open = isOpen([7, 18]), x0 = L.x + 4, w = L.w - 10, iy = gy + 9, t = performance.now() / 1000;
      P.sign(g, x0, gy - 3, w, 7, '#5b5866', '#3a3036', '#ffd166', 'CƠ KHÍ - HÀN TIỆN');
      if (!open) { P.shutter(g, x0, iy, w, D.floorY - iy); return; }
      opening(g, L, gy, '#2f2b33');
      for (let i = 0; i < 5; i++) R(g, x0 + 4, iy + 3 + i * 3, w - 30, 1, '#8a929c');   // sắt ống
      R(g, x0 + w - 24, D.floorY - 9, 14, 9, '#6d6a78');
      if (Math.floor(t * 8) % 3) for (let k = 0; k < 5; k++) R(g, x0 + w - 18 + rr(-4, 4), D.floorY - 11 + rr(-4, 2), 1, 1, k % 2 ? '#fff4a8' : '#ffd166');   // tia hàn
    },
    tienLoi(g, L, gy) {
      const x0 = L.x + 4, w = L.w - 10, iy = gy + 9;
      R(g, x0 - 1, gy - 4, w + 2, 9, '#2f9e57'); R(g, x0 - 1, gy + 2, w + 2, 2, '#f4f1ea');
      g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#f4f1ea'; g.fillText('MINI MART 24H', x0 + w / 2, gy + 2);
      R(g, x0, iy, w, D.floorY - iy, '#f4f6f8');
      goods(g, x0 + 4, iy + 2, w - 26, 14, L.x + 3);
      R(g, x0 + w - 18, iy + 1, 14, D.floorY - iy - 1, '#cfe0e6'); R(g, x0 + w - 11, iy + 1, 1, D.floorY - iy - 1, '#8a929c');   // cửa kính tự động
      for (let x = x0; x < x0 + w; x += 16) R(g, x, iy, 1, D.floorY - iy, '#c9ced4');
    },
    caPheMoi(g, L, gy) {
      const open = isOpen([7, 22]), x0 = L.x + 4, w = L.w - 10, iy = gy + 9;
      R(g, x0 - 1, gy - 4, w + 2, 9, '#2b2b33');
      for (let x = x0; x < x0 + w; x += 3) R(g, x, gy - 4, 1, 9, '#3a3a44');                // lam gỗ tối
      g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#e8c48a'; g.fillText('MÂY COFFEE', x0 + w / 2, gy + 3);
      R(g, x0, iy, w, D.floorY - iy, open ? '#c9a06a' : '#4a4652');
      R(g, x0 + 2, iy + 2, w - 4, D.floorY - iy - 4, open ? '#e8cf9e' : '#5d5866');
      if (open) {
        R(g, x0 + 4, D.floorY - 9, 22, 9, '#6d4c35'); R(g, x0 + 4, D.floorY - 9, 22, 1, '#a06a45');
        for (let i = 0; i < 3; i++) { R(g, x0 + 34 + i * 12, D.floorY - 6, 6, 1, '#3a3036'); R(g, x0 + 36 + i * 12, D.floorY - 5, 1, 5, '#3a3036'); }
        for (let x = x0 + 6; x < x0 + w - 4; x += 8) R(g, x, iy + 3, 2, 3, '#ffe9a8');   // đèn thả
      }
      for (let x = x0; x < x0 + w; x += 20) R(g, x, iy, 1, D.floorY - iy, '#2b2b33');
      R(g, x0 + w + 2, D.floorY - 9, 4, 9, '#4f8a4a'); R(g, x0 + w + 1, D.floorY - 3, 6, 3, '#6d6a78');   // chậu cây cửa
    },
    toaVP(g, L, gy) {                                                           // toà văn phòng kính (vẽ đè cả khối nhà)
      const d = dark(), top = D.floorY - L.floors * 24 - 4, x = L.x, w = L.w;
      R(g, x, top, w, D.floorY - top, '#8fb4cc');
      for (let fy = top + 4; fy < gy - 4; fy += 8) {
        R(g, x, fy, w, 1, '#5d7d98');
        for (let wx = x + 2; wx < x + w - 2; wx += 6) {
          const lit = d > 0.45 && hash(L.x + fy * 7 + wx) > 0.45;
          R(g, wx, fy + 1, 5, 6, lit ? '#ffe6a0' : d > 0.45 ? '#3a4a66' : '#a9cade');
        }
      }
      if (d < 0.45) for (let k = 0; k < 14; k++) R(g, x + 8 + k * 2, top + 20 + k * 3, 3, 10, 'rgba(240,250,255,0.35)');   // vệt nắng trên kính
      R(g, x - 1, top - 3, w + 2, 3, '#4d6a88'); R(g, x + 10, top - 9, 18, 6, '#6787a6');
      // Sảnh: ốp đá, chữ toà nhà, cửa kính xoay
      R(g, x, gy - 4, w, D.floorY - gy + 4, '#d9d4c8'); R(g, x, gy - 4, w, 2, '#b8b2a4');
      g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#4d6a88'; g.fillText('TOÀ NHÀ SAO MAI', x + w / 2, gy + 3);
      R(g, x + 24, gy + 6, w - 48, D.floorY - gy - 6, '#cfe0e6');
      R(g, x + w / 2, gy + 6, 1, D.floorY - gy - 6, '#8a929c'); R(g, x + 24, gy + 6, w - 48, 1, '#8a929c');
      if (d > 0.3) R(g, x + 25, gy + 7, w - 50, D.floorY - gy - 7, 'rgba(255,230,160,0.5)');
      for (const px of [x + 8, x + w - 14]) { R(g, px, D.floorY - 4, 6, 4, '#6d6a78'); R(g, px + 1, D.floorY - 11, 4, 7, '#4f8a4a'); R(g, px, D.floorY - 9, 6, 3, '#6aa65a'); }   // chậu cây sảnh
    },
    tiemHoa(g, L, gy) {
      const P = parts(), open = isOpen([7, 21]), x0 = L.x + 4, w = L.w - 10, iy = gy + 9;
      P.sign(g, x0, gy - 3, w, 7, '#f6c9d6', '#c8708a', '#7a2a44', 'TIỆM HOA NHỎ');
      P.awning(g, x0 - 1, gy + 4, w + 2, '#f28bc0', '#f4f1ea');
      if (!open) { P.shutter(g, x0, iy, w, D.floorY - iy); return; }
      opening(g, L, gy, '#f4efe6');
      const C = ['#e5534b', '#f28bc0', '#f2b705', '#f4f1ea', '#8a6ad0', '#ff8a5a'];
      for (let i = 0; i < 7; i++) {                                           // xô hoa trước tiệm
        const bx = x0 + 3 + i * 12, by = D.floorY + 4;
        R(g, bx, by - 5, 7, 5, '#9aa3ad'); R(g, bx + 1, by - 8, 5, 3, '#4f8a4a');
        for (let k = 0; k < 4; k++) R(g, bx + (k % 3) * 2, by - 10 + Math.floor(k / 3), 2, 2, C[(i + k) % C.length]);
      }
    },
  };

  // Xe đạp nhìn ngang (dir 1 đầu xe bên phải)
  function bike(g, x, y, c, dir = 1) {
    const X = Math.round(x), Y = Math.round(y);
    for (const wx of [X - 6, X + 3]) { R(g, wx, Y - 6, 5, 1, '#2b2b33'); R(g, wx, Y - 1, 5, 1, '#2b2b33'); R(g, wx - 1, Y - 5, 1, 4, '#2b2b33'); R(g, wx + 5, Y - 5, 1, 4, '#2b2b33'); R(g, wx + 2, Y - 4, 1, 1, '#8a8f99'); }
    R(g, X - 4, Y - 6, 8, 1, c); R(g, X - 3, Y - 8, 1, 3, c); R(g, X + 1, Y - 8, 1, 3, c); R(g, X - 2, Y - 7, 4, 1, c);
    R(g, X + (dir > 0 ? -5 : 3), Y - 9, 3, 1, '#3a3036');                    // yên
    R(g, X + (dir > 0 ? 4 : -5), Y - 10, 1, 4, '#8a8f99'); R(g, X + (dir > 0 ? 3 : -6), Y - 10, 3, 1, '#3a3036');   // ghi đông
  }
  // Xe máy đậu (chú Lâm)
  function moto(g, x, y, c) {
    const X = Math.round(x), Y = Math.round(y);
    R(g, X - 9, Y - 4, 5, 4, '#2b2b33'); R(g, X + 4, Y - 4, 5, 4, '#2b2b33'); R(g, X - 8, Y - 3, 3, 2, '#8a8f99'); R(g, X + 5, Y - 3, 3, 2, '#8a8f99');
    R(g, X - 6, Y - 8, 12, 4, c); R(g, X - 7, Y - 10, 8, 2, '#2b2b33'); R(g, X + 4, Y - 12, 2, 5, '#5b5866'); R(g, X + 3, Y - 13, 4, 1, '#2b2b33');
    R(g, X + 6, Y - 9, 2, 2, '#ffe9a8');
  }
  function tree(g, x, t) {                                                     // cây xanh vỉa hè (sao đen / bằng lăng)
    const y = D.floorY + 8, sw = Math.round(Math.sin(t * 0.6 + x) * 0.8);
    R(g, x - 4, y - 2, 9, 3, '#7a7584'); R(g, x - 1, y - 40, 3, 38, '#7a5a42'); R(g, x + 1, y - 40, 1, 38, '#5b4232');
    const L1 = '#3d7a44', L2 = '#4f9a54', L3 = '#2f5f36';
    R(g, x - 12 + sw, y - 56, 26, 14, L1); R(g, x - 8 + sw, y - 62, 18, 6, L2); R(g, x - 15 + sw, y - 50, 6, 6, L3); R(g, x + 11 + sw, y - 50, 6, 7, L3);
    R(g, x - 6 + sw, y - 58, 4, 3, L2); R(g, x + 4 + sw, y - 46, 5, 3, L2);
  }
  const LAMPS = [-150, -50, 366, 530];
  function lamp(g, x) {
    const y = D.floorY + 8;
    R(g, x, y - 50, 2, 50, '#4b4f5a'); R(g, x - 1, y - 2, 4, 2, '#3a3e48'); R(g, x, y - 50, 9, 2, '#4b4f5a'); R(g, x + 6, y - 49, 5, 2, '#ffe9a8');
  }
  function cart(g, x) {                                                        // xe cà phê đẩy
    const y = D.floorY + 7, open = isOpen([6, 11]) || isOpen([14, 18]);
    R(g, x - 10, y - 14, 22, 10, '#6d4c35'); R(g, x - 10, y - 14, 22, 2, '#a06a45');
    g.font = '4px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#f3e2c0'; g.fillText('CÀ PHÊ', x + 1, y - 7);
    R(g, x - 8, y - 4, 3, 3, '#2b2b33'); R(g, x + 7, y - 4, 3, 3, '#2b2b33');
    R(g, x - 9, y - 24, 1, 10, '#8a8f99'); R(g, x + 11, y - 24, 1, 10, '#8a8f99');
    R(g, x - 13, y - 26, 28, 3, open ? '#e5534b' : '#9a5a52'); for (let i = 0; i < 7; i++) R(g, x - 13 + i * 4, y - 23, 2, 1, i % 2 ? '#f4f1ea' : '#e5534b');
    if (open) for (let i = 0; i < 3; i++) R(g, x - 6 + i * 5, y - 17, 3, 3, '#f4f1ea');
  }

  // Đồ trước nhà theo khu (lớp 13, sau nội thất, trước người)
  function decor(g) {
    if (!DTC.state) return;
    const kind = SC().back, t = performance.now() / 1000;
    if (kind === 'dh') {
      const C = ['#3d6fa8', '#e5534b', '#4f9a80', '#f2b705'];
      [88, 148, 208, 268].forEach((x, i) => bike(g, x, D.floorY + 7, C[i], i % 2 ? -1 : 1));   // xe đạp dựng hành lang
    } else if (kind === 'kcn') {
      moto(g, -44, D.floorY + 8, '#3f6b9b');
      R(g, -14, D.floorY - 6, 11, 9, '#c8a878'); R(g, -13, D.floorY - 5, 9, 7, '#e8d4a8');                  // bảng XE ÔM viết tay
      g.font = '4px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#c8443a'; g.fillText('XE ÔM', -8.5, D.floorY);
    } else if (kind === 'tt') {
      for (const x of [-98, -190, 474, 588]) tree(g, x, t);
      for (const x of LAMPS) lamp(g, x);
      cart(g, 392);
    }
  }
  // Đèn ban đêm (lớp 45.4): đèn đường vàng, tiệm sáng
  function glow(g) {
    if (!DTC.state) return;
    const d = dark();
    if (d <= 0.15 || DTC.BigEvents.blackout) return;
    g.save(); g.globalCompositeOperation = 'lighter';
    if (SC().back === 'tt') for (const x of LAMPS) {                         // đèn đường: vệt sáng hình nón xuống vỉa hè
      for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(110, 85, 30, ' + (0.07 * d).toFixed(3) + ')'; g.fillRect(x + 8 - k * 2, D.floorY - 46 + k * 9, 2 + k * 4, 9); }
      g.fillStyle = 'rgba(90, 70, 25, ' + (0.3 * d).toFixed(3) + ')'; g.fillRect(x - 6, D.floorY + 4, 30, 4);
    }
    const gy = D.floorY - 22;
    for (const L of D.lots) {                                                  // tiệm còn mở: trong tiệm sáng, hắt ra vỉa hè
      const lit = { tienLoi: [0, 24], caPheMoi: [7, 22], comTam: [6, 21], photo: [7, 22], comBinhDan: [10, 20.5], sachCu: [8, 21], tapHoa: [6, 22], tiemHoa: [7, 21], toaVP: [0, 24] }[L.kind];
      if (!lit || !isOpen(lit)) continue;
      g.fillStyle = 'rgba(120, 85, 30, ' + (0.45 * d).toFixed(3) + ')';
      g.fillRect(L.x + 4, gy + 9, L.w - 10, D.floorY - gy - 9);
      g.fillStyle = 'rgba(90, 60, 20, ' + (0.3 * d).toFixed(3) + ')';
      g.fillRect(L.x + 8, D.floorY, L.w - 18, 8);
    }
    g.restore();
  }

  // ================= Hàng xóm chính + người đi đường =================
  const walkers = [];
  let keeper = null, cache = null, nextPasser = 2, shiftDone = {}, dayKey = -1;
  function nb() { const n = SC().neighbor; return n || null; }
  function keeperFor(n) {
    if (!keeper || keeper.id !== n.id) keeper = { id: n.id, dir: 'down', turnT: rr(2, 6), sayT: rr(5, 14), bubble: null, look: DTC.Looks.fixed(n.id) };
    return keeper;
  }
  function pickType(types) {
    const list = Object.entries(types || { 'sinh-vien': 1 }), sum = list.reduce((a, [, w]) => a + w, 0);
    let r = rnd() * sum;
    for (const [t, w] of list) if ((r -= w) <= 0) return t;
    return list[0][0];
  }
  function spawn(kind, o) { walkers.push(Object.assign({ kind, frame: 0, walkT: 0, bubble: null }, o)); }

  function update(dt) {
    const prop = DTC.Props && DTC.state ? DTC.Props.cur : null;
    if (prop !== cache) { cache = prop; walkers.length = 0; keeper = null; shiftDone = {}; }
    if (!away()) return;
    const S = SC(), h = hour(), b = D.bounds, s = DTC.state;
    const dk = s.time.m * 30 + s.time.day;
    if (dk !== dayKey) { dayKey = dk; shiftDone = {}; }
    const n = nb();
    if (n) {
      const k = keeperFor(n);
      if (k.bubble && (k.bubble.t -= dt) <= 0) k.bubble = null;
      if ((k.turnT -= dt) <= 0) { k.turnT = rr(2, 7); k.dir = rnd() < 0.5 ? 'down' : rnd() < 0.5 ? 'left' : 'right'; }
      if ((k.sayT -= dt) <= 0) {
        k.sayT = rr(14, 28);
        if (isOpen(n.open) && onScreen(n.x) && !DTC.UI.modalOpen) k.bubble = { text: n.lines[Math.floor(rnd() * n.lines.length)], t: 3.2 };
      }
    }
    const W = S.walk || {};
    // Giờ vào / tan ca (KCN): xe đưa đón chạy ngang, công nhân đi thành nhóm
    for (const at of W.shift || []) {
      if (shiftDone[at] || h < at || h > at + 0.6) continue;
      shiftDone[at] = true;
      const right = at < 12;                                               // sáng đi vào xưởng (sang phải), chiều đi về
      spawn('bus', { x: right ? D.outX - 40 : b.x1 + 40, y: LANES[2] + 4, to: right ? b.x1 + 60 : D.outX - 60, speed: 70 });
      for (let i = 0; i < 4 + Math.floor(rnd() * 3); i++) {
        spawn('qua', { look: DTC.Looks.random('cong-nhan', rnd), x: (right ? D.outX - 10 : b.x1 + 12) + (right ? -1 : 1) * i * rr(9, 14), y: LANES[1] + Math.round(rr(-2, 2)), to: right ? b.x1 + 12 : D.outX - 10, speed: rr(30, 38) });
      }
    }
    if (h >= 6 && h < 22 && (nextPasser -= dt) <= 0) {
      nextPasser = rr(5, 13);
      const left = rnd() < 0.5, ride = rnd() < (W.bike || 0);
      spawn(ride ? 'xeDap' : 'qua', {
        look: DTC.Looks.random(pickType(W.types), rnd), x: left ? D.outX - 10 : b.x1 + 12, y: LANES[ride ? 2 : 1] + Math.round(rr(-1, 1)),
        to: left ? b.x1 + 12 : D.outX - 10, speed: ride ? rr(58, 72) : rr(28, 42), c: ['#3d6fa8', '#e5534b', '#4f9a80', '#f28bc0', '#f2b705'][Math.floor(rnd() * 5)],
      });
    }
    const wm = DTC.CONFIG.people.walkMul || 1;
    for (const w of walkers.slice()) {
      const dx = w.to - w.x;
      w.dir = dx > 0 ? 'right' : 'left';
      w.x += Math.sign(dx) * Math.min(Math.abs(dx), w.speed * (w.kind === 'bus' ? 1 : wm) * dt);
      w.walkT += dt * wm; w.frame = [1, 0, 2, 0][Math.floor(w.walkT / 0.14) % 4];
      if (Math.abs(w.to - w.x) < 0.5) walkers.splice(walkers.indexOf(w), 1);
    }
  }

  function bus(g, w) {
    const x = Math.round(w.x) - 32, y = Math.round(w.y), r = w.dir === 'right';
    R(g, x, y - 22, 64, 18, '#f4f1ea'); R(g, x, y - 22, 64, 2, '#d9d4c8'); R(g, x, y - 10, 64, 3, '#3f6b9b');
    for (let wx = x + 4; wx < x + 58; wx += 9) R(g, wx, y - 19, 7, 6, '#3d4a66');
    R(g, r ? x + 60 : x, y - 19, 4, 9, '#3d4a66');                              // kính lái
    g.font = '4px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#3f6b9b'; g.fillText('XE ĐƯA ĐÓN CÔNG NHÂN', x + 32, y - 4.5);
    R(g, x + 8, y - 4, 8, 4, '#2b2b33'); R(g, x + 48, y - 4, 8, 4, '#2b2b33'); R(g, x + 10, y - 3, 4, 2, '#8a8f99'); R(g, x + 50, y - 3, 4, 2, '#8a8f99');
    R(g, r ? x + 63 : x, y - 9, 1, 2, '#ffe9a8');
  }
  function drawWalkers(g) {
    for (const w of walkers.slice().sort((a, b) => a.y - b.y)) {
      if (!onScreen(w.x, 40)) continue;
      if (w.kind === 'bus') { bus(g, w); continue; }
      if (w.kind === 'xeDap') {
        DTC.Sprites.draw(g, w.look, w.x, w.y - 5, w.dir, 0, 'binh');
        bike(g, w.x, w.y, w.c, w.dir === 'right' ? 1 : -1);
        continue;
      }
      DTC.Sprites.draw(g, w.look, w.x, w.y, w.dir, w.frame, 'binh');
    }
  }
  function drawKeeper(g) {
    const n = nb();
    if (!n || !isOpen(n.open) || !onScreen(n.x, 20)) return;
    const k = keeperFor(n);
    DTC.Sprites.draw(g, k.look, n.x, KEEP_Y, k.dir, 0, k.bubble ? 'vui' : 'binh');
  }
  function drawTop(g, v) {
    const n = nb(), placed = [];
    if (n && keeper && keeper.bubble && isOpen(n.open)) DTC.People.drawBubble(g, keeper.bubble.text, n.x, KEEP_Y - 27, v, placed);
  }

  // ================= Hình nhỏ dãy bán lại (thẻ thông tin) =================
  const PV = { x: -64, y: 78, w: 200, h: 106 };
  const BACKS = { dh: backDh, kcn: backKcn, tt: backTt };
  function preview(id) {
    const P = info(id), H = P.house, cv = document.createElement('canvas');
    cv.width = PV.w; cv.height = PV.h;
    const g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.translate(-PV.x, -PV.y);
    const d = dark(), sky = mix([170, 214, 234], [30, 38, 70], d);
    R(g, PV.x, PV.y, PV.w, PV.h, rgb(sky));
    const v = { left: PV.x, right: PV.x + PV.w, W: PV.w, top: PV.y, oy: -PV.y };
    BACKS[P.scene.back](g, v);
    // Mặt hẻm, vỉa hè
    R(g, PV.x, D.groundY, PV.w, 20, '#5d5866'); R(g, PV.x, D.groundY, PV.w, 2, '#8c8690');
    R(g, PV.x, D.floorY, PV.w, D.groundY - D.floorY, '#a59d90');
    R(g, 0, D.floorY, PV.x + PV.w, D.groundY - D.floorY, '#cdbb9f');
    for (let x = 0; x < PV.x + PV.w; x += 8) R(g, x, D.floorY, 1, D.groundY - D.floorY - 2, '#b7a487');
    // Nhà bên trái cổng (lô 1)
    const L = H.lots[1], top = D.floorY - L.floors * 24 - 4;
    R(g, L.x, top, L.w, D.floorY - top, L.color); R(g, L.x + L.w - 3, top, 3, D.floorY - top, rgb(mix(hexRGB(L.color), [0, 0, 0], 0.15)));
    for (let f = 1; f < L.floors; f++) { const y = D.floorY - (f + 1) * 24 + 2; for (let wx = L.x + 6; wx < L.x + L.w - 12; wx += 18) { R(g, wx, y + 3, 10, 12, '#6d4c35'); R(g, wx + 1, y + 4, 8, 10, '#aad6e6'); } }
    if (FRONTS[L.kind]) FRONTS[L.kind](g, L, D.floorY - 22);
    // Dãy đang bán: hai tầng phòng đóng cửa, cũ theo độ bền
    const offer = DTC.Branch.offer(id), ds = offer ? Object.values(offer.rooms) : [], dur = ds.length ? ds.reduce((a, v) => a + v, 0) / ds.length : 60;
    const grime = Math.max(0, (70 - dur) / 70);
    for (const r of H.rooms) {
      if (r.x > PV.x + PV.w) continue;
      const F = D.floors[r.floor], c = rgb(mix(hexRGB(r.paint), [120, 110, 100], grime * 0.6));
      R(g, r.x, F.ceilY, r.w, F.floorY - F.ceilY, c); R(g, r.x, F.ceilY, 1, F.floorY - F.ceilY, '#8f8170');
      R(g, r.x + 8, F.floorY - 26, 14, 26, '#8b5a3c'); R(g, r.x + 9, F.floorY - 25, 12, 25, '#a06a45'); R(g, r.x + 18, F.floorY - 13, 2, 2, '#ffd166');   // cửa
      R(g, r.x + 32, F.ceilY + 10, 18, 12, '#6d4c35'); R(g, r.x + 33, F.ceilY + 11, 16, 10, d > 0.5 ? '#ffd98a' : '#aad6e6'); R(g, r.x + 41, F.ceilY + 11, 1, 10, '#6d4c35');
      if (grime > 0.3) { R(g, r.x + 4, F.ceilY + 2, 6, 3, 'rgba(90,80,70,0.35)'); R(g, r.x + 50, F.floorY - 8, 5, 6, 'rgba(90,80,70,0.3)'); }   // vệt ố
      R(g, r.x, F.ceilY - 7, r.w, 7, '#b9a48a'); R(g, r.x, F.ceilY - 7, r.w, 1, '#d4c3a8');
      if (r.floor) { R(g, r.x, F.floorY + 7, r.w, 1, '#5b5866'); for (let x = r.x; x < r.x + r.w; x += 4) R(g, x, F.floorY + 7, 1, 6, '#5b5866'); }   // lan can
    }
    // Cổng + bảng tên + bảng SANG LẠI
    const y0 = D.ceilY - 12;
    for (const px of [0, 29]) { R(g, px, y0, 5, D.groundY - y0, '#dccaa8'); R(g, px + 4, y0, 1, D.groundY - y0, '#b8a684'); }
    R(g, 3, y0, 28, 13, '#2f6e5a'); R(g, 3, y0, 28, 1, '#4f9a80');
    R(g, 7, y0 + 4, 20, 1, '#cfe6da'); R(g, 9, y0 + 8, 16, 1, '#cfe6da');          // chữ tên dãy (nhỏ quá, vẽ vạch)
    R(g, 47, D.ceilY - 4, 1, 6, '#5b5866');
    R(g, 34, D.ceilY + 2, 27, 16, '#f4f1ea'); R(g, 34, D.ceilY + 2, 27, 1, '#c8443a'); R(g, 34, D.ceilY + 17, 27, 1, '#d9d4c8');
    g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#c8443a'; g.fillText('SANG', 47.5, D.ceilY + 9); g.fillText('LẠI', 47.5, D.ceilY + 16);
    // Hàng xóm chính (nếu đứng bên này) + chủ cũ ở cổng
    const n = P.scene.neighbor;
    if (n && n.lot === 1 && isOpen(n.open)) DTC.Sprites.draw(g, DTC.Looks.fixed(n.id), n.x, KEEP_Y, 'right', 0, 'binh');
    DTC.Sprites.draw(g, DTC.Looks.fixed(P.sale.owner), 17, D.floorY + 10, 'down', 0, 'vui');
    if (P.scene.back === 'dh') bike(g, 88, D.floorY + 7, '#3d6fa8');
    if (P.scene.back === 'kcn') moto(g, -44, D.floorY + 8, '#3f6b9b');
    if (d > 0.5) { g.fillStyle = 'rgba(16,20,48,' + (DTC.Clock.darkness() * 0.7).toFixed(2) + ')'; g.fillRect(PV.x, PV.y, PV.w, PV.h); }
    return cv;
  }

  DTC.module('BranchScene', {
    back(g, v) { const f = BACKS[SC().back]; if (!f) return false; f(g, v); return true; },
    front(g, k, L, gy) { const f = FRONTS[L.kind]; if (!f) return false; f(g, L, gy); return true; },
    get sign() { return here().sign || DTC.Props.title(); },
    preview,
    walkers,

    // Bấm hàng xóm chính: nói một câu
    tap(x, y) {
      if (!away()) return false;
      const n = nb();
      if (!n || !isOpen(n.open) || Math.abs(x - n.x) > 7 || y < KEEP_Y - 27 || y > KEEP_Y + 2) return false;
      const k = keeperFor(n);
      k.bubble = { text: n.lines[Math.floor(rnd() * n.lines.length)], t: 3.2 }; k.sayT = rr(14, 28); k.dir = 'down';
      DTC.Sound.play('click');
      return true;
    },

    init() {
      DTC.Render.layer('khu-do', 13, decor, 'xa');
      DTC.Render.layer('khu-hang-xom', 19, drawKeeper, 'xa');
      DTC.Render.layer('khu-nguoi', 21, drawWalkers, 'xa');
      DTC.Render.layer('khu-den', 45.4, glow, 'xa');
      DTC.Render.layer('khu-noi', 50, drawTop, 'xa');
    },
    newGame() { walkers.length = 0; keeper = null; cache = null; },
    afterLoad() { walkers.length = 0; keeper = null; cache = null; },
    update,
  });
})();
