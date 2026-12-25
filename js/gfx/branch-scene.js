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

  // ================= Kiểu nhà trọ từng khu (scene.js hỏi part() / look()) =================
  // Mỗi khu thay: hành lang + ban công (corridor), sàn phòng (roomFloor), cửa sổ (window), vách giữa phòng (pillar), diềm mái (fascia),
  //   lan can (rail), lan can sân thượng (parapet), trụ cổng (gatePillar), cánh cổng (gateDoor), sân phơi (yard); màu cầu thang, cổng, cột.
  function brick(g, x, y, w, h, base = '#b5583e', mortar = '#d4a68a', edge = '#8a3a28') {
    R(g, x, y, w, h, base);
    for (let yy = y + 2, k = 0; yy < y + h; yy += 3, k++) {
      R(g, x, yy, w, 1, mortar);
      for (let xx = x + (k % 2 ? 2 : 5); xx < x + w - 1; xx += 6) R(g, xx, yy - 2, 1, 2, mortar);
    }
    R(g, x + w - 1, y, 1, h, edge);
  }
  function plant(g, x, y, pot = '#b0563c') {
    R(g, x, y - 4, 5, 4, pot); R(g, x, y - 4, 5, 1, '#d07a5a');
    R(g, x - 1, y - 9, 7, 5, '#4f8a4a'); R(g, x + 1, y - 11, 3, 2, '#6aa65a'); R(g, x - 2, y - 7, 2, 2, '#3d6e3c');
  }
  const STYLES = {
    // Làng Đại Học: nhà gạch cũ, tường vôi vàng, mái ngói đỏ chạy dọc diềm, cửa chớp xanh, lan can gỗ, gạch tàu
    dh: {
      look: {
        stairs: ['#2f6e5a', '#4f9a80', '#245a49'], post: '#8a3a28',
        gate: { pillar: ['#b5583e', '#8a3a28', '#c8764f'], sign: ['#6d4c35', '#a06a45', '#4a3226', '#fff1c8'], bar: '#2f6e5a' },
      },
      corridor(g, x0, x1, y, h, ground) {
        R(g, x0, y, x1 - x0, h, '#c27a55');
        for (let yy = y, r = 0; yy < y + h - (ground ? 2 : 0); yy += 6, r++) {
          for (let x = x0 + (r % 2 ? 3 : 0); x < x1; x += 7) {
            R(g, x, yy, 1, 6, '#a8653f');
            if (hash(x * 3 + yy) > 0.78) R(g, x + 1, yy + 1, 5, 4, '#cf8a63');
          }
          R(g, x0, yy + 5, x1 - x0, 1, '#a8653f');
        }
        if (ground) R(g, x0, y + h - 2, x1 - x0, 2, '#8a5038');
      },
      roomFloor(g, r) {
        R(g, r.x, r.bottom - 3, r.w, 3, '#b5643f'); R(g, r.x, r.bottom - 3, r.w, 1, '#c97a52');
        for (let x = r.x + 3; x < r.x + r.w; x += 6) R(g, x, r.bottom - 2, 1, 2, '#934a2e');
      },
      window(g, wx, wy, glass, pr) {                                            // cửa sổ gỗ, hai cánh chớp xanh mở ra
        R(g, wx, wy, 20, 14, '#2f6e5a'); R(g, wx + 1, wy + 1, 18, 12, glass); R(g, wx + 10, wy + 1, 1, 12, '#2f6e5a'); R(g, wx + 1, wy + 7, 18, 1, '#2f6e5a');
        for (const sx of [wx - 5, wx + 21]) { R(g, sx, wy, 4, 14, '#3f8a6f'); for (let k = 1; k < 14; k += 2) R(g, sx + 1, wy + k, 2, 1, '#245a49'); }
        R(g, wx - 1, wy + 14, 22, 2, '#c8764f'); R(g, wx - 1, wy + 14, 22, 1, pr[0]);
      },
      pillar(g, r, last) {
        brick(g, r.x - 2, r.top, 4, r.bottom - r.top);
        if (last) brick(g, r.x + r.w - 2, r.top, 4, r.bottom - r.top);
      },
      fascia(g, x, y, w, h) {                                                   // mái ngói đỏ: hàng ngói âm dương
        R(g, x, y, w, h, '#b8553a'); R(g, x, y, w, 1, '#d9774f');
        for (let xx = x; xx < x + w; xx += 4) { R(g, xx + 3, y + 1, 1, h - 2, '#8a3a28'); R(g, xx, y + h - 2, 3, 2, '#c8643f'); R(g, xx + 1, y + h - 1, 1, 1, '#8a3a28'); }
      },
      rail(g, x0, x1, y0, y1) {                                                 // lan can gỗ, con tiện
        R(g, x0, y0 - 1, x1 - x0, 2, '#8b5a3c'); R(g, x0, y0 - 1, x1 - x0, 1, '#a8744c'); R(g, x0, y1 - 1, x1 - x0, 1, '#6d4c35');
        for (let x = x0 + 1; x < x1; x += 5) { R(g, x, y0 + 1, 2, y1 - y0 - 2, '#a06a45'); R(g, x + 1, y0 + 1, 1, y1 - y0 - 2, '#7a5236'); R(g, x, y0 + 4, 2, 1, '#c8946a'); }
      },
      parapet(g, x0, w, y, fascia) {                                           // tường gạch sân thượng, ô gạch hoa gió
        brick(g, x0, y + 1, w, fascia - y - 4); R(g, x0 - 1, y - 1, w + 2, 2, '#c8764f'); R(g, x0, fascia - 3, w, 3, '#a8653f');
        for (let x = x0 + 5; x < x0 + w - 9; x += 12) { R(g, x, y + 4, 7, 6, '#efe2c8'); R(g, x + 3, y + 4, 1, 6, '#b5583e'); R(g, x, y + 6, 7, 1, '#b5583e'); R(g, x + 1, y + 8, 5, 1, '#b5583e'); }
      },
      gatePillar(g, px, y0, bot) {
        brick(g, px, y0, 5, bot - y0);
        R(g, px - 1, y0 - 3, 7, 3, '#c8643f'); R(g, px - 1, y0 - 3, 7, 1, '#d9774f'); R(g, px + 1, y0 - 5, 3, 2, '#b8553a');
      },
      yard(g, Y, top) {                                                         // tường gạch rêu, giá xe đạp, lu nước, chậu cây
        brick(g, Y.x, top, Y.w, D.floorY - top); R(g, Y.x, top - 2, Y.w, 2, '#c8764f');
        for (let k = 0; k < 9; k++) R(g, Y.x + 2 + Math.floor(hash(k + 3) * (Y.w - 4)), D.floorY - 3 - Math.floor(hash(k + 7) * 7), 2, 1, '#6a8a4a');   // rêu chân tường
        R(g, Y.x + 4, D.feet.corridor - 9, Y.w - 26, 1, '#8a8f99'); for (let x = Y.x + 6; x < Y.x + Y.w - 22; x += 9) R(g, x, D.feet.corridor - 9, 1, 9, '#8a8f99');   // giá xe đạp
        bike(g, Y.x + 12, D.feet.corridor + 1, '#e5534b', 1); bike(g, Y.x + 26, D.feet.corridor + 1, '#f2b705', -1);
        R(g, Y.x + Y.w - 15, D.feet.corridor - 9, 9, 9, '#8a4a2e'); R(g, Y.x + Y.w - 14, D.feet.corridor - 11, 7, 2, '#a8603f'); R(g, Y.x + Y.w - 13, D.feet.corridor - 10, 5, 1, '#2f3a4f');   // lu nước
        plant(g, Y.x + Y.w - 5, D.feet.corridor);
      },
    },

    // KCN Bến Lúa: tường xi măng không sơn, diềm mái tôn xanh, khung sắt sơn xanh, sàn xi măng nứt, công tơ điện chi chít
    kcn: {
      look: {
        stairs: ['#6a4a3a', '#8a6a52', '#4a3228'], post: '#3f6b9b',
        gate: { pillar: ['#a8a39a', '#8a857c', '#b8b3aa'], sign: ['#f4f1ea', '#3f6b9b', '#3f6b9b', '#2a4a70'], bar: '#3f6b9b' },
      },
      corridor(g, x0, x1, y, h, ground) {
        R(g, x0, y, x1 - x0, h, '#a29d93'); R(g, x0, y, x1 - x0, 1, '#b5b0a6');
        for (let x = x0; x < x1; x += 2) if (hash(x * 1.7 + y) > 0.6) R(g, x, y + 1 + Math.floor(hash(x + y * 3) * (h - 3)), 1, 1, '#8f8a80');   // sạn
        for (let x = x0 + 24; x < x1; x += 32) R(g, x, y, 1, h - (ground ? 2 : 0), '#8a857c');                 // ron đổ bê tông
        for (let k = 0; k < 3; k++) {                                          // vết nứt
          const cx = x0 + 20 + Math.floor(hash(k + y) * (x1 - x0 - 40));
          for (let s = 0; s < 6; s++) R(g, cx + s, y + 2 + Math.floor(s * (h - 5) / 6) + (s % 2), 1, 1, '#7a756c');
        }
        if (ground) R(g, x0, y + h - 2, x1 - x0, 2, '#7a756c');
      },
      roomFloor(g, r) { R(g, r.x, r.bottom - 3, r.w, 3, '#9a958c'); R(g, r.x, r.bottom - 3, r.w, 1, '#b0aba1'); R(g, r.x + 9, r.bottom - 2, 6, 1, '#8a857c'); },
      window(g, wx, wy, glass, pr) {                                            // cửa sổ nhỏ, khung sắt xanh, song ô vuông
        R(g, wx, wy, 20, 14, '#3f6b9b'); R(g, wx + 1, wy + 1, 18, 12, glass);
        for (let k = 4; k < 19; k += 4) R(g, wx + k, wy + 1, 1, 12, '#2a4a70');
        R(g, wx + 1, wy + 5, 18, 1, '#2a4a70'); R(g, wx + 1, wy + 9, 18, 1, '#2a4a70');
        R(g, wx + 1, wy + 13, 18, 2, '#a8a39a'); R(g, wx + 1, wy + 13, 18, 1, pr[0]);
        R(g, wx + 4, wy + 15, 1, 4, 'rgba(110,100,90,0.35)'); R(g, wx + 13, wy + 15, 1, 3, 'rgba(110,100,90,0.3)');   // vệt nước mưa
      },
      pillar(g, r, last) {
        for (const x of last ? [r.x - 1, r.x + r.w - 2] : [r.x - 1]) {
          R(g, x, r.top, 3, r.bottom - r.top, '#b3ada2'); R(g, x + 2, r.top, 1, r.bottom - r.top, '#948e83');
          R(g, x, r.bottom - 12, 3, 12, '#a29b8f');                             // chân tường ố
        }
      },
      fascia(g, x, y, w, h) {                                                   // diềm mái tôn xanh, lốm đốm rỉ
        R(g, x, y, w, h, '#3f6b9b');
        for (let xx = x; xx < x + w; xx += 3) R(g, xx, y, 1, h, '#5a86b5');
        R(g, x, y + h - 1, w, 1, '#2a4a70');
        for (let xx = x + 7; xx < x + w; xx += 19) if (hash(xx + y) > 0.45) { R(g, xx, y + 2, 2, 2, '#a0603a'); R(g, xx, y + 4, 1, 2, 'rgba(160,96,58,0.6)'); }
      },
      rail(g, x0, x1, y0, y1) {                                                 // ống sắt sơn xanh
        R(g, x0, y0 - 1, x1 - x0, 2, '#3f6b9b'); R(g, x0, y0 - 1, x1 - x0, 1, '#5a86b5');
        R(g, x0, y0 + 3, x1 - x0, 1, '#3f6b9b'); R(g, x0, y1 - 1, x1 - x0, 1, '#2a4a70');
        for (let x = x0; x < x1; x += 10) R(g, x, y0, 1, y1 - y0, '#2a4a70');
      },
      parapet(g, x0, w, y, fascia) {                                           // vách tôn sóng quây sân thượng
        R(g, x0, y + 1, w, fascia - y - 4, '#8fa3b5');
        for (let x = x0; x < x0 + w; x += 3) R(g, x, y + 1, 1, fascia - y - 4, '#7a8ea0');
        R(g, x0, y, w, 1, '#5a6e80'); R(g, x0, fascia - 3, w, 3, '#9a958c');
        for (let x = x0 + 10; x < x0 + w; x += 23) if (hash(x) > 0.4) R(g, x, y + 3, 1, 6, 'rgba(160,96,58,0.7)');
      },
      gatePillar(g, px, y0, bot) { R(g, px, y0, 5, bot - y0, '#a8a39a'); R(g, px + 4, y0, 1, bot - y0, '#8a857c'); R(g, px, bot - 14, 5, 14, '#9a948a'); },
      gateDoor(g, G, top, bot, open) {                                          // cổng sắt lùa sơn xanh
        const x0 = G.x + 5, w = G.w - 10;
        if (open) { R(g, x0 + w - 6, top, 6, bot - top, '#3f6b9b'); for (let y = top + 2; y < bot; y += 4) R(g, x0 + w - 6, y, 6, 1, '#2a4a70'); R(g, x0 + w - 7, top, 1, bot - top, '#2a4a70'); return true; }
        R(g, x0, top, w, bot - top, '#3f6b9b');
        for (let x = x0 + 2; x < x0 + w; x += 4) R(g, x, top, 1, bot - top, '#5a86b5');
        R(g, x0, top + 6, w, 1, '#2a4a70'); R(g, x0, bot - 6, w, 1, '#2a4a70'); R(g, x0 + w - 4, (top + bot) >> 1, 2, 3, '#c9ced4');
        return true;
      },
      yard(g, Y, top) {                                                         // tường xi măng, thùng phuy, thau, dép
        R(g, Y.x, top, Y.w, D.floorY - top, '#b3ada2'); R(g, Y.x, top - 2, Y.w, 2, '#948e83');
        R(g, Y.x + 6, top + 3, 12, 10, 'rgba(110,100,90,0.25)');
        const f = D.feet.corridor;
        for (const bx of [Y.x + 4, Y.x + 15]) { R(g, bx, f - 13, 10, 13, '#3f6b9b'); R(g, bx, f - 13, 10, 1, '#5a86b5'); R(g, bx, f - 9, 10, 1, '#2a4a70'); R(g, bx, f - 4, 10, 1, '#2a4a70'); }   // thùng phuy
        for (let k = 0; k < 3; k++) R(g, Y.x + 28, f - 3 - k * 2, 11, 2, ['#e5534b', '#3d6fa8', '#f2b705'][k]);   // chồng thau
        for (let k = 0; k < 4; k++) R(g, Y.x + 42 + (k % 2) * 4, f - 2 - Math.floor(k / 2) * 3, 3, 1, ['#3a3036', '#e5534b'][k % 2]);   // dép
      },
    },

    // Phố Trung Tâm: nhà mới, tường trắng, cột ốp lam gỗ, cửa sổ khung đen, lan can kính, sàn gỗ, đèn LED diềm ban đêm
    tt: {
      look: {
        stairs: ['#2b2b33', '#a06a45', '#1f1f26'], post: '#2b2b33',
        gate: { pillar: ['#e9e6e0', '#c9c5bd', '#2b2b33'], sign: ['#1f1f26', '#3a3a44', '#000000', '#f4f1ea'], bar: '#2b2b33' },
      },
      corridor(g, x0, x1, y, h, ground) {                                       // đá lát khổ lớn
        R(g, x0, y, x1 - x0, h, '#d9d6d0'); R(g, x0, y, x1 - x0, 1, '#ebe8e2');
        for (let x = x0; x < x1; x += 16) R(g, x, y, 1, h - (ground ? 2 : 0), '#c2beb7');
        if (h > 9) R(g, x0, y + 8, x1 - x0, 1, '#c2beb7');
        for (let x = x0 + 5; x < x1; x += 32) R(g, x, y + 2, 4, 1, '#f4f2ee');   // ánh sáng trên đá
        if (ground) R(g, x0, y + h - 2, x1 - x0, 2, '#8f8a84');
      },
      roomFloor(g, r) {                                                         // sàn gỗ
        R(g, r.x, r.bottom - 3, r.w, 3, '#c9a06a'); R(g, r.x, r.bottom - 3, r.w, 1, '#ddb880');
        for (let x = r.x + 4; x < r.x + r.w; x += 11) R(g, x, r.bottom - 2, 1, 2, '#a8804e');
      },
      window(g, wx, wy, glass, pr) {                                            // cửa sổ lớn khung đen, bậu có chậu cây
        R(g, wx - 3, wy - 1, 26, 17, '#2b2b33'); R(g, wx - 2, wy, 24, 15, glass); R(g, wx + 9, wy, 1, 15, '#2b2b33');
        R(g, wx - 1, wy + 1, 2, 9, 'rgba(255,255,255,0.35)');
        R(g, wx - 4, wy + 16, 28, 2, '#e9e6e0'); R(g, wx - 4, wy + 16, 28, 1, pr[0]);
      },
      pillar(g, r, last) {                                                      // cột ốp lam gỗ
        for (const x of last ? [r.x - 2, r.x + r.w - 2] : [r.x - 2]) {
          R(g, x, r.top, 4, r.bottom - r.top, '#8a5a3c'); R(g, x + 1, r.top, 1, r.bottom - r.top, '#a8744c'); R(g, x + 3, r.top, 1, r.bottom - r.top, '#6d4c35');
        }
      },
      fascia(g, x, y, w, h) {                                                   // diềm bê tông trắng, đèn LED hắt xuống ban đêm
        R(g, x, y, w, h, '#f0eeea'); R(g, x, y, w, 1, '#ffffff'); R(g, x, y + h - 1, w, 1, '#2b2b33');
        if (dark() > 0.4) R(g, x, y + h, w, 1, '#ffe9a8');
      },
      rail(g, x0, x1, y0, y1) {                                                 // lan can kính tay vịn đen
        g.fillStyle = 'rgba(190, 225, 240, 0.45)'; g.fillRect(x0, y0, x1 - x0, y1 - y0);
        R(g, x0, y0 - 1, x1 - x0, 1, '#2b2b33'); R(g, x0, y1 - 1, x1 - x0, 1, '#2b2b33');
        for (let x = x0; x < x1; x += 30) { R(g, x, y0, 1, y1 - y0, '#2b2b33'); R(g, x + 4, y0 + 1, 1, 3, 'rgba(255,255,255,0.6)'); }
      },
      parapet(g, x0, w, y, fascia) {                                           // sân thượng sàn gỗ, lan can kính, chậu cây
        R(g, x0, fascia - 3, w, 3, '#a06a45'); for (let x = x0; x < x0 + w; x += 6) R(g, x, fascia - 3, 1, 3, '#7a5236');
        g.fillStyle = 'rgba(190, 225, 240, 0.4)'; g.fillRect(x0, y + 4, w, fascia - y - 7);
        R(g, x0, y + 3, w, 1, '#2b2b33'); for (let x = x0; x < x0 + w; x += 30) R(g, x, y + 3, 1, fascia - y - 6, '#2b2b33');
        for (let x = x0 + 18; x < x0 + w - 8; x += 46) plant(g, x, fascia - 3, '#e9e6e0');
      },
      gatePillar(g, px, y0, bot) {
        R(g, px, y0, 5, bot - y0, '#e9e6e0'); R(g, px + 4, y0, 1, bot - y0, '#c9c5bd'); R(g, px - 1, y0 - 2, 7, 2, '#2b2b33');
        for (let y = y0 + 8; y < bot; y += 10) R(g, px, y, 5, 1, '#d9d4cc');
      },
      gateDoor(g, G, top, bot, open) {                                          // cổng lùa nan ngang đen
        const x0 = G.x + 5, w = G.w - 10;
        if (open) { R(g, x0 + w - 5, top, 5, bot - top, '#2b2b33'); for (let y = top + 2; y < bot; y += 3) R(g, x0 + w - 5, y, 5, 1, '#4a4a55'); return true; }
        for (let y = top; y < bot; y += 3) { R(g, x0, y, w, 2, '#2b2b33'); R(g, x0, y, w, 1, '#4a4a55'); }
        R(g, x0 + w - 4, (top + bot) >> 1, 2, 4, '#c9ced4');
        return true;
      },
      yard(g, Y, top) {                                                         // tường cây xanh, ghế gỗ, biển giữ xe
        R(g, Y.x, top, Y.w, D.floorY - top, '#e9e6e0'); R(g, Y.x, top - 2, Y.w, 2, '#2b2b33');
        const gx = Y.x + 4, gw = Y.w - 8, gh = 20;
        R(g, gx - 1, top + 3, gw + 2, gh + 2, '#6d4c35');
        for (let y = top + 4; y < top + 4 + gh; y += 2) for (let x = gx; x < gx + gw; x += 2) R(g, x, y, 2, 2, ['#3d7a44', '#4f9a54', '#2f5f36', '#6aa65a'][Math.floor(hash(x * 5 + y) * 4)]);
        for (let k = 0; k < 4; k++) R(g, gx + 4 + k * 12, top + 6 + (k % 2) * 8, 2, 2, ['#f28bc0', '#f2b705', '#f4f1ea', '#e5534b'][k]);   // hoa
        const f = D.feet.corridor;
        R(g, Y.x + 6, f - 5, 24, 2, '#a06a45'); R(g, Y.x + 6, f - 5, 24, 1, '#c8946a'); R(g, Y.x + 8, f - 3, 2, 3, '#2b2b33'); R(g, Y.x + 26, f - 3, 2, 3, '#2b2b33');   // ghế gỗ
        plant(g, Y.x + Y.w - 9, f, '#2b2b33');
      },
    },

    // Trọ Xanh (chú Hai xây ở Chương 2, cuối hẻm 47): sơn xanh mát, gạch men trắng, cửa nhôm kính khung xanh lá có mái che,
    //   cột ốp gạch xanh, diềm tôn xanh sọc trắng, lan can inox, cổng sắt xếp, sân có hoa giấy + bồn nước inox
    tx: {
      look: {
        stairs: ['#2f7a4c', '#cfe8d6', '#1f4f40'], post: '#2f7a4c',
        gate: { pillar: ['#e9f2ea', '#bcd6c2', '#2f7a4c'], sign: ['#2f7a4c', '#4f9a6a', '#1f4f40', '#ffd166'], bar: '#2f7a4c' },
      },
      corridor(g, x0, x1, y, h, ground) {                                       // gạch men trắng ô vuông, chân viền xanh
        R(g, x0, y, x1 - x0, h, '#e6eee6'); R(g, x0, y, x1 - x0, 1, '#f6faf6');
        for (let x = x0; x < x1; x += 10) R(g, x, y + 1, 1, h - 1 - (ground ? 2 : 0), '#c9d8cc');
        if (h > 9) R(g, x0, y + 5, x1 - x0, 1, '#c9d8cc');
        if (ground) R(g, x0, y + h - 2, x1 - x0, 2, '#2f7a4c');
      },
      roomFloor(g, r) {                                                         // gạch men xanh nhạt
        R(g, r.x, r.bottom - 3, r.w, 3, '#bfe0c9'); R(g, r.x, r.bottom - 3, r.w, 1, '#d8eedd');
        for (let x = r.x + 6; x < r.x + r.w; x += 8) R(g, x, r.bottom - 2, 1, 2, '#9fc8ad');
      },
      window(g, wx, wy, glass, pr) {                                            // cửa sổ nhôm kính lùa khung xanh lá, mái che nhỏ
        R(g, wx - 2, wy - 3, 24, 2, '#2f7a4c'); R(g, wx - 2, wy - 3, 24, 1, '#5cc48f');
        R(g, wx, wy, 20, 14, '#3f8a5c'); R(g, wx + 1, wy + 1, 18, 12, glass); R(g, wx + 9, wy + 1, 2, 12, '#3f8a5c');
        R(g, wx + 2, wy + 2, 1, 5, 'rgba(255,255,255,0.45)'); R(g, wx + 12, wy + 2, 1, 5, 'rgba(255,255,255,0.45)');
        R(g, wx - 1, wy + 14, 22, 1, pr[0]);
      },
      pillar(g, r, last) {                                                      // cột ốp gạch men xanh
        for (const x of last ? [r.x - 2, r.x + r.w - 2] : [r.x - 2]) {
          R(g, x, r.top, 4, r.bottom - r.top, '#4f9a6a'); R(g, x, r.top, 1, r.bottom - r.top, '#6fb88a'); R(g, x + 3, r.top, 1, r.bottom - r.top, '#2f7a4c');
          for (let y = r.top + 6; y < r.bottom; y += 6) R(g, x, y, 4, 1, '#3f8a5c');
        }
      },
      fascia(g, x, y, w, h) {                                                   // diềm tôn xanh lá sóng vuông, sọc trắng
        R(g, x, y, w, h, '#2f7a4c'); R(g, x, y, w, 1, '#5cc48f');
        for (let k = x + 2; k < x + w; k += 4) R(g, k, y + 1, 1, h - 3, '#256a40');
        R(g, x, y + h - 2, w, 1, '#f4f1ea'); R(g, x, y + h - 1, w, 1, '#1f4f40');
      },
      rail(g, x0, x1, y0, y1) {                                                 // lan can inox song đứng
        R(g, x0, y0 - 1, x1 - x0, 2, '#c9ced4'); R(g, x0, y0 - 1, x1 - x0, 1, '#eef1f4');
        for (let x = x0 + 1; x < x1; x += 4) R(g, x, y0 + 1, 1, y1 - y0 - 2, '#aeb5bd');
        R(g, x0, y1 - 1, x1 - x0, 1, '#8a929b');
      },
      parapet(g, x0, w, y, fascia) {                                           // tường sân thượng sơn xanh, ô gió
        R(g, x0, y + 1, w, fascia - y - 4, '#8fcfa5'); R(g, x0 - 1, y - 1, w + 2, 2, '#2f7a4c'); R(g, x0, fascia - 3, w, 3, '#4f9a6a');
        for (let x = x0 + 6; x < x0 + w - 8; x += 14) { R(g, x, y + 3, 8, 4, '#6fb88a'); R(g, x + 1, y + 4, 2, 2, '#4f9a6a'); R(g, x + 5, y + 4, 2, 2, '#4f9a6a'); }
      },
      gatePillar(g, px, y0, bot) {
        R(g, px, y0, 5, bot - y0, '#e9f2ea'); R(g, px + 4, y0, 1, bot - y0, '#bcd6c2');
        for (let y = y0 + 4; y < bot; y += 5) R(g, px, y, 5, 1, '#d4e6d8');
        R(g, px - 1, y0 - 3, 7, 3, '#2f7a4c'); R(g, px - 1, y0 - 3, 7, 1, '#5cc48f');
      },
      gateDoor(g, G, top, bot, open) {                                          // cổng sắt xếp sơn xanh
        const x0 = G.x + 5, w = G.w - 10;
        if (open) { for (let i = 0; i < 3; i++) R(g, x0 + w - 6 + i * 2, top, 1, bot - top, '#2f7a4c'); return true; }
        for (let x = x0; x < x0 + w; x += 3) R(g, x, top, 1, bot - top, '#2f7a4c');
        for (let y = top + 3; y < bot - 2; y += 6) for (let x = x0; x < x0 + w - 3; x += 3) { R(g, x + 1, y, 1, 1, '#4f9a6a'); R(g, x + 2, y + 1, 1, 1, '#4f9a6a'); }
        R(g, x0, top, w, 1, '#1f4f40'); R(g, x0, bot - 1, w, 1, '#1f4f40'); R(g, x0 + w - 4, (top + bot) >> 1, 2, 3, '#ffd166');
        return true;
      },
      yard(g, Y, top) {                                                         // tường xanh, hoa giấy phủ, bồn nước inox, chậu cây, xe máy
        R(g, Y.x, top, Y.w, D.floorY - top, '#8fcfa5'); R(g, Y.x, top - 2, Y.w, 2, '#2f7a4c');
        for (let x = Y.x; x < Y.x + Y.w; x += 2) {                             // hoa giấy rủ trên mép tường
          const hh = 2 + Math.floor(hash(x * 3) * 6);
          R(g, x, top, 2, hh, hash(x) > 0.35 ? '#e0569a' : '#3d7a44');
          if (hash(x + 9) > 0.7) R(g, x, top + hh, 1, 1, '#f28bc0');
        }
        const f = D.feet.corridor;
        R(g, Y.x + 6, f - 14, 12, 14, '#c9ced4'); R(g, Y.x + 6, f - 14, 12, 2, '#eef1f4'); R(g, Y.x + 6, f - 8, 12, 1, '#aeb5bd'); R(g, Y.x + 15, f - 14, 1, 14, '#aeb5bd');   // bồn nước inox
        plant(g, Y.x + 24, f); plant(g, Y.x + Y.w - 8, f, '#2f7a4c');
        moto(g, Y.x + Y.w - 22, f + 1, '#e5534b');
      },
    },
  };
  const style = () => STYLES[SC().back];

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
  // Mặt kính cà phê sách đang mở (x0, y0, w, h): khung gỗ có viền, cửa kính giữa treo bảng MỞ, bên trong ấm (đèn thả, quầy máy pha
  //   bên trái, kệ sách bên phải nếu giữ kệ, bàn tròn có ly), vệt kính phản chiếu
  function cafeGlass(g, x0, y0, w, h, shelf) {
    const t = performance.now() / 1000, fy = y0 + h, dx = x0 + Math.round(w / 2) - 6;
    R(g, x0 - 1, y0, w + 2, h, '#2a1a12');
    R(g, x0 + 1, y0 + 1, w - 2, h - 2, '#f0d29a'); R(g, x0 + 1, y0 + 1, w - 2, 3, '#f8e2b0'); R(g, x0 + 1, fy - 4, w - 2, 3, '#d8a868');   // tường trong sáng trên, sàn gỗ dưới
    // kệ sách tường trong bên phải (hoặc tranh), quầy pha bên trái
    if (shelf) for (let k = 0; k < 2; k++) { const kx = x0 + w - 22 + k * 10; R(g, kx, y0 + 2, 9, h - 5, '#5a3a24'); for (let ry = y0 + 3; ry < fy - 4; ry += 4) { R(g, kx, ry + 3, 9, 1, '#8a6040'); for (let bx = kx + 1; bx < kx + 8; bx++) R(g, bx, ry + 1 - (hash(bx + ry) > 0.5 ? 1 : 0), 1, 2 + (hash(bx + ry) > 0.5 ? 1 : 0), ['#c8443a', '#3d6fa8', '#4f9a80', '#f4f1ea', '#e8c48a'][Math.floor(hash(bx * 7 + ry) * 5)]); } }
    else { R(g, x0 + w - 18, y0 + 3, 10, 6, '#6d4c35'); R(g, x0 + w - 17, y0 + 4, 8, 4, '#7fb8a0'); R(g, x0 + w - 17, y0 + 4, 8, 1, '#f2d9b0'); }
    R(g, x0 + 3, fy - 7, 20, 6, '#4a2a18'); R(g, x0 + 4, fy - 6, 18, 1, '#c08a5c'); R(g, x0 + 4, fy - 5, 18, 3, '#8a5a36');   // quầy
    R(g, x0 + 5, fy - 11, 6, 4, '#3a3a40'); R(g, x0 + 5, fy - 11, 6, 1, '#6a6a72'); R(g, x0 + 9, fy - 10, 1, 1, '#e5534b');   // máy pha
    R(g, x0 + 14, fy - 9, 2, 2, '#f4f1ea'); R(g, x0 + 17, fy - 9, 2, 2, '#f4f1ea');
    for (const tx of [x0 + 30, dx + 22]) {                                                  // bàn tròn nhỏ, ly cà phê, hai ghế
      R(g, tx - 4, fy - 6, 9, 2, '#4a2a18'); R(g, tx - 3, fy - 6, 7, 1, '#c08a5c'); R(g, tx, fy - 4, 1, 3, '#4a2a18');
      R(g, tx - 1, fy - 8, 2, 2, '#f4f1ea'); R(g, tx - 1, fy - 8, 2, 1, '#8a5a3a');
      for (const cx of [tx - 6, tx + 5]) { R(g, cx, fy - 5, 2, 4, '#5a3c28'); R(g, cx, fy - 5, 2, 1, '#8a5a3a'); }
    }
    for (const lx of [x0 + 14, x0 + Math.round(w / 2), x0 + w - 14]) {                     // đèn thả: dây, chao, quầng sáng
      R(g, lx, y0 + 1, 1, 2, '#3a2a22'); R(g, lx - 1, y0 + 3, 3, 1, '#3a2a22'); R(g, lx - 1, y0 + 4, 3, 1, '#ffe6a0');
      g.globalAlpha = 0.18 + Math.sin(t * 2 + lx) * 0.03; R(g, lx - 3, y0 + 5, 7, 3, '#fff4c2'); g.globalAlpha = 1;
    }
    // khung gỗ: ba ô kính + cửa giữa, song dọc, bậc chân
    for (const mx of [x0 + 24, x0 + w - 25]) { R(g, mx, y0, 2, h, '#2a1a12'); R(g, mx, y0, 1, h, '#5a3a24'); }
    R(g, dx - 1, y0, 14, h, '#2a1a12'); R(g, dx + 1, y0 + 2, 10, h - 2, 'rgba(255, 236, 190, 0.25)');   // cửa kính hai cánh
    R(g, dx + 6, y0 + 2, 1, h - 2, '#2a1a12'); R(g, dx + 4, fy - 7, 1, 2, '#e8b04a'); R(g, dx + 8, fy - 7, 1, 2, '#e8b04a');   // tay nắm đồng
    R(g, dx + 2, y0 + 3, 9, 4, '#3a2418'); R(g, dx + 3, y0 + 4, 7, 2, '#f4f1ea'); R(g, dx + 4, y0 + 4, 1, 2, '#4f9a6a'); R(g, dx + 6, y0 + 5, 3, 1, '#4f9a6a');   // bảng MỞ treo cửa
    R(g, x0 - 1, fy - 1, w + 2, 1, '#2a1a12'); R(g, dx - 2, fy, 16, 1, '#8a8478');        // bậc cửa
    g.globalAlpha = 0.35;                                                                    // vệt kính phản chiếu
    for (const [sx, len] of [[x0 + 5, 5], [x0 + 9, 3], [x0 + w - 20, 5], [x0 + w - 16, 3]]) for (let k = 0; k < len; k++) R(g, sx + k, y0 + 2 + len - k, 1, 1, '#ffffff');
    g.globalAlpha = 1;
  }
  // Bảng phấn chữ A trên vỉa hè (open: mặt có chữ món, đóng cửa thì gấp lại dựa tường)
  function cafeBoard(g, x, fy, open) {
    R(g, x + 1, fy + 6, 11, 1, 'rgba(40, 24, 16, 0.25)');
    if (!open) { R(g, x + 1, fy - 4, 10, 10, '#3a2418'); R(g, x + 2, fy - 3, 8, 8, '#6d4c35'); R(g, x + 2, fy - 3, 8, 1, '#9a6a44'); R(g, x + 3, fy - 1, 6, 1, '#4a3020'); R(g, x + 3, fy + 2, 6, 1, '#4a3020'); return; }   // gấp lại, mặt sau
    R(g, x, fy - 4, 12, 10, '#3a2418'); R(g, x + 1, fy - 3, 10, 8, '#8a5a36'); R(g, x + 1, fy - 3, 10, 1, '#c08a5c');
    R(g, x + 2, fy - 2, 8, 6, '#24302b'); R(g, x + 3, fy - 1, 5, 1, '#f4f1ea'); R(g, x + 3, fy + 1, 4, 1, '#f2d36b'); R(g, x + 8, fy + 1, 1, 1, '#f2a6c0'); R(g, x + 3, fy + 3, 6, 1, '#d8d4c8');
    R(g, x + 1, fy + 5, 1, 2, '#3a2418'); R(g, x + 10, fy + 5, 1, 2, '#3a2418');
  }

  const FRONTS = {
    // ----- Trọ Xanh cuối hẻm 47: nhà trong hẻm, xe nước mía, tường cuối hẻm -----
    nhaHem(g, L, gy) {                                                          // nhà ở: cửa sắt kéo nửa, chậu cây, ghế nhựa
      const P = parts(), x0 = L.x + 4, w = L.w - 10, iy = gy + 9, open = isOpen([6, 21.5]);
      R(g, x0, gy + 3, w, 6, rgb(mix(hexRGB(L.color), [255, 255, 255], 0.3)));
      if (!open) { P.shutter(g, x0, iy, w, D.floorY - iy); return; }
      opening(g, L, gy, '#5b4a40');
      R(g, x0 + 4, iy + 4, 20, 12, '#3a3036'); R(g, x0 + 5, iy + 5, 18, 10, '#4a6a8a');                    // tivi trong nhà
      R(g, x0 + 30, D.floorY - 8, 18, 8, '#8a5a3c'); R(g, x0 + 30, D.floorY - 8, 18, 1, '#a8744c');           // ghế gỗ dài
      P.shutter(g, x0 + w - 22, iy, 22, D.floorY - iy);                                                     // cửa sắt kéo một nửa
      plant(g, L.x + 2, D.floorY + 6); plant(g, L.x + L.w - 10, D.floorY + 6, '#3d6fa8');
    },
    nuocMia(g, L, gy) {                                                         // nhà có xe nước mía trước cửa
      const P = parts(), open = isOpen([7, 21]), x0 = L.x + 4, w = L.w - 10, iy = gy + 9, t = performance.now() / 1000;
      P.sign(g, x0, gy - 3, w, 7, '#5fae4a', '#3d7a2c', '#ffffff', 'NƯỚC MÍA SẦU RIÊNG');
      if (!open) { P.shutter(g, x0, iy, w, D.floorY - iy); return; }
      opening(g, L, gy, '#6d5a48');
      const cx = x0 + 10, y = D.floorY + 6;
      R(g, cx, y - 16, 34, 12, '#e9f2ea'); R(g, cx, y - 16, 34, 2, '#5fae4a'); R(g, cx + 2, y - 12, 12, 7, '#c9ced4');   // xe nước mía, máy ép
      const turn = Math.floor(t * 4) % 2; R(g, cx + 6, y - 14 + turn, 3, 2, '#8a929b');
      for (let i = 0; i < 6; i++) R(g, cx + 17 + i * 2, y - 26 + (i % 2), 1, 12, i % 3 ? '#7fae4a' : '#a8c86a');   // bó mía dựng
      R(g, cx + 30, y - 13, 3, 6, '#f2e2a0'); R(g, cx + 30, y - 13, 3, 1, '#f4f1ea');                         // ly nước mía
      R(g, cx + 2, y - 4, 3, 4, '#2b2b33'); R(g, cx + 29, y - 4, 3, 4, '#2b2b33');
      stools(g, L.x + 58, 2, '#5fae4a', '#f2b705');
    },
    cuoiHem(g, L, gy) {                                                         // tường cuối hẻm: gạch rêu, dây leo, biển hẻm cụt, thùng rác
      const top = D.floorY - 24 - 4;
      brick(g, L.x, top, L.w, D.floorY - top, '#a89f92', '#c4bcb0', '#857c70');
      for (let x = L.x; x < L.x + L.w; x += 2) {                               // dây leo rủ
        const hh = Math.floor(hash(x * 1.7) * 14);
        if (hh > 3) R(g, x, top, 1, hh, hash(x) > 0.5 ? '#4f8a4a' : '#3d6e3c');
      }
      R(g, L.x + 30, top + 8, 26, 9, '#3d6fa8'); R(g, L.x + 30, top + 8, 26, 1, '#5a86b5');
      g.font = '5px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.fillText('HẺM CỤT', L.x + 43, top + 15);
      R(g, L.x + 70, D.floorY - 10, 9, 10, '#3d7a44'); R(g, L.x + 69, D.floorY - 11, 11, 2, '#2f5f36');      // thùng rác xanh
      plant(g, L.x + 10, D.floorY); plant(g, L.x + 18, D.floorY, '#c8443a');
    },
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
      if (DTC.Cafe && DTC.Cafe.own) { FRONTS.cafeSach(g, L, gy); return; }   // đã sang làm cà phê sách (js/systems/cafe.js)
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
    // Lầu trên quán cà phê sách (data/cafe.js lau): đang sửa thì giàn giáo tre, lưới xanh; xong thì cửa sổ sáng đèn, rèm, bảng PHÒNG HỌC NHÓM
    cafeLau(g, L, gy, open) {
      const C = DTC.Cafe, y = gy - 24, d = dark();
      if (C.lauBuilding) {
        g.globalAlpha = 0.55; R(g, L.x + 1, y - 2, L.w - 4, 24, '#4f9a6a'); g.globalAlpha = 1;            // lưới che bụi
        for (let x = L.x + 2; x < L.x + L.w - 4; x += 4) R(g, x, y - 2, 1, 24, 'rgba(40, 90, 60, 0.5)');
        for (const px of [L.x + 1, L.x + Math.floor(L.w / 2) - 2, L.x + L.w - 5]) { R(g, px, y - 6, 2, 28, '#c8a060'); R(g, px, y - 6, 1, 28, '#e0bc80'); }   // cây tre đứng
        for (const py of [y - 1, y + 10, y + 20]) { R(g, L.x, py, L.w - 3, 2, '#b08850'); R(g, L.x, py, L.w - 3, 1, '#d4a868'); }                       // ván ngang
        R(g, L.x + 14, y + 13, 6, 5, '#9aa3ad'); R(g, L.x + 14, y + 13, 6, 1, '#c9ced4'); R(g, L.x + 16, y + 6, 1, 7, '#5a4636');   // xô vữa treo dây
        R(g, L.x + L.w - 22, y + 3, 8, 8, '#f2d36b'); R(g, L.x + L.w - 21, y + 4, 6, 6, '#3a2a22');
        g.font = '5px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#f2d36b'; g.fillText('!', L.x + L.w - 18, y + 9);   // biển công trình
        return;
      }
      const lit = open || d > 0.45, busy = DTC.CafeScene && DTC.CafeScene.counts && DTC.CafeScene.counts.gac;
      for (let wx = L.x + 6, i = 0; wx < L.x + L.w - 12; wx += 18, i++) {
        // ô kính trong khung cửa sổ có sẵn: phòng sáng đèn (vàng ấm, sáng trên), rèm hồng có nếp, bóng người + màn laptop xanh
        R(g, wx + 1, y + 4, 8, 10, lit ? (i % 2 || busy ? '#ffe2a0' : '#f4d08a') : '#aac4cc');
        R(g, wx + 1, y + 4, 8, 2, lit ? '#fff2c8' : '#c4dce2');
        if (lit) {
          R(g, wx + 3, y + 9, 4, 5, i % 2 ? '#5a4636' : '#3d4a5a'); R(g, wx + 4, y + 8, 2, 2, i % 2 ? '#3a2a22' : '#2a2a30');   // bóng người ngồi học
          R(g, wx + 3, y + 12, 3, 2, '#9ad8f0');                                                   // màn laptop
        } else { R(g, wx + 2, y + 5, 1, 3, '#e8f4f8'); R(g, wx + 3, y + 5, 1, 1, '#e8f4f8'); }
        for (const [rx, sgn] of [[wx + 1, 1], [wx + 7, -1]]) { R(g, rx, y + 4, 2, 10, '#c8708a'); R(g, rx + (sgn > 0 ? 0 : 1), y + 4, 1, 10, '#e8a0b8'); R(g, rx + (sgn > 0 ? 1 : 0), y + 6, 1, 8, '#a85a70'); }   // rèm có nếp
        R(g, wx + 1, y + 4, 8, 1, '#8a4a5a'); R(g, wx + 5, y + 4, 1, 10, '#6d4c35');
        R(g, wx, y + 14, 10, 1, '#4a3020');                                                       // bậu
      }
      const t = C.rooms.some(r => r.kind === 'hop') ? 'PHÒNG HỌC · HỌP' : 'PHÒNG HỌC NHÓM', bw = Math.min(L.w - 14, t.length * 3 + 8), bx = L.x + Math.round((L.w - 3 - bw) / 2);
      R(g, bx - 1, y + 14, bw + 2, 9, '#14281f'); R(g, bx, y + 15, bw, 7, '#2f5a4a'); R(g, bx, y + 15, bw, 1, '#5a8a74'); R(g, bx, y + 21, bw, 1, '#1f3a30');
      for (const sx of [bx + 3, bx + bw - 4]) { R(g, sx, y + 12, 1, 2, '#2a2a30'); }               // móc treo bảng
      g.font = '5px ' + TEXT; g.textAlign = 'center'; g.fillStyle = lit ? '#ffd166' : '#f2d36b'; g.fillText(t, bx + bw / 2, y + 20.5);
      if (DTC.PlantArt) { DTC.PlantArt.draw(g, 'buinho', L.x + 4, y + 15, 'dat'); DTC.PlantArt.draw(g, 'buinho', L.x + L.w - 7, y + 15, 'dat', true); }   // chậu trầu bà ngoài ban công
    },
    // Cà phê sách của mình (Bước 6A): mình đứng trong quán mới mở cửa; ô kính thấy bàn gỗ, đèn vàng, kệ sách (nếu giữ)
    cafeSach(g, L, gy) {
      const C = DTC.Cafe, P = parts(), open = C.open() && C.frontOpen, x0 = L.x + 4, w = L.w - 10, iy = gy + 9;
      if (C.lauBuilt || C.lauBuilding) FRONTS.cafeLau(g, L, gy, open);
      // Bảng hiệu nâng cấp (Bước 6B): 4 bảng vẽ tranh (đồi xanh, mặt trời, sách) · 5 gỗ óc chó chữ đồng, hai đèn rọi
      const bl = C.lv('bang'), SG = [['#3a2a22', '#1f1612', '#f2d36b'], ['#3a2a22', '#1f1612', '#ffd166'], ['#1f3a30', '#0f241c', '#fff4c2'], ['#1f1a22', '#3a3a40', '#ff6ad5'], ['#f2e2c0', '#7a5a3a', '#3a2a22'], ['#2a2018', '#14100c', '#e8b04a']][bl];
      if (bl >= 2 && bl !== 4 && open) { g.globalAlpha = bl === 5 ? 0.18 : 0.25; R(g, x0 - 2, gy - 5, w + 4, 11, bl === 3 ? '#ff6ad5' : bl === 5 ? '#ffe6a8' : '#fff4c2'); g.globalAlpha = 1; }
      P.sign(g, x0, gy - 3, w, 7, SG[0], SG[1], SG[2], 'CÀ PHÊ SÁCH');
      if (bl === 4) {                                                                    // bảng vẽ tranh: đồi xanh hai đầu, mặt trời, cuốn sách mở
        const hill = (x, hs, c) => hs.forEach((h, i) => R(g, x + i, gy + 3 - h, 1, h, c));
        hill(x0 + 1, [1, 1, 2, 2, 3, 3, 3, 2, 2, 1, 1, 2, 2, 2, 1, 1], '#7fb8a0'); hill(x0 + 4, [1, 2, 2, 2, 1, 1], '#5a9a80');
        hill(x0 + w - 17, [1, 1, 2, 2, 2, 1, 1, 2, 3, 3, 3, 2, 2, 1, 1, 1], '#7fb8a0'); hill(x0 + w - 9, [1, 1, 2, 2, 1], '#5a9a80');
        R(g, x0 + w - 13, gy - 2, 3, 2, '#f2a04a'); R(g, x0 + w - 12, gy - 3 + 1, 1, 1, '#ffd166');                     // mặt trời
        R(g, x0 + 10, gy - 2, 2, 2, '#f4f1ea'); R(g, x0 + 12, gy - 2, 2, 2, '#e4dccc'); R(g, x0 + 12, gy - 2, 1, 2, '#c8443a');   // sách mở bay
      }
      if (bl === 5) {
        R(g, x0, gy - 3, w, 1, '#c8902a'); R(g, x0, gy + 3, w, 1, '#8a6418');                                           // viền đồng
        for (const lx of [x0 + 8, x0 + w - 11]) {
          R(g, lx + 1, gy - 7, 1, 2, '#2a2a30'); R(g, lx + 1, gy - 5, 2, 1, '#2a2a30'); R(g, lx + 2, gy - 5, 3, 2, '#3a3a40'); R(g, lx + 2, gy - 4, 3, 1, '#f2d36b');   // đèn rọi cổ ngỗng
        }
      }
      P.awning(g, x0 - 1, gy + 4, w + 2, '#2f5a4a', '#e8dcc0');
      const fy = D.floorY, PL = DTC.PlantArt;
      if (!open) {
        P.shutter(g, x0, iy, w, fy - iy);
        cafeBoard(g, x0 + 6, fy + 4, false);
        if (PL) { PL.draw(g, 'buinho', x0 + w / 2 - 10, fy + 3, 'may'); PL.draw(g, 'buinho', x0 + w / 2 + 10, fy + 3, 'may', true); }
        return;
      }
      cafeGlass(g, x0, iy, w, fy - iy, C.shelf);
      if (PL) { PL.draw(g, 'buinho', x0 + w / 2 - 10, fy + 3, 'may'); PL.draw(g, 'buinho', x0 + w / 2 + 10, fy + 3, 'may', true); }   // hai chậu trầu bà giỏ mây cạnh cửa, đứng trên vỉa hè
      cafeBoard(g, x0 + 6, fy + 4, true);                                                          // bảng phấn ra sát mép vỉa hè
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
      const mine = DTC.Quan && DTC.Quan.own, P = parts(), open = mine ? DTC.Quan.open() && DTC.Quan.frontOpen : isOpen([10, 20.5]), x0 = L.x + 4, w = L.w - 10, iy = gy + 9;   // quán của mình (KICH-BAN-QUAN.md): mình đứng trong hoặc người làm bán giùm mới mở
      const bl = mine ? DTC.Quan.lv('bang') : 0, SG = [['#c8443a', '#8a2f2a', '#fff4d8'], ['#e5534b', '#8a2f2a', '#ffd166'], ['#fff4d8', '#c8443a', '#c8443a'], ['#1f1a22', '#3a3a40', '#ff5a4a']][bl];   // bảng hiệu nâng cấp trong quán (js/systems/quan.js)
      if (bl >= 2 && open) { g.globalAlpha = 0.25; R(g, x0 - 2, gy - 5, w + 4, 11, bl === 3 ? '#ff5a4a' : '#fff4c2'); g.globalAlpha = 1; }
      P.sign(g, x0, gy - 3, w, 7, SG[0], SG[1], SG[2], mine ? (bl === 3 ? 'CƠM 30K · MỞ CỬA' : 'CƠM BÌNH DÂN 30K') : 'CƠM BÌNH DÂN 25K');
      P.awning(g, x0 - 1, gy + 4, w + 2, '#3d6fa8', '#f4f1ea');
      const cart = mine && DTC.Quan.lv('xe') && !DTC.Quan.cartOut ? DTC.Quan.lv('xe') : 0;   // xe giao cơm đậu trước quán (Bước 5A), đi giao thì vắng
      const QL = mine && DTC.QuanLau;                                            // lầu ở ghép trên quán (js/systems/quan-lau.js)
      if (QL && (QL.built || QL.building)) {
        const uy = gy - 24, d = dark();
        if (QL.building) {                                                       // đang sửa: bạt xanh, giàn tre
          R(g, L.x + 3, uy + 1, L.w - 7, 20, '#3d82c8'); for (let yy = uy + 4; yy < uy + 21; yy += 5) R(g, L.x + 3, yy, L.w - 7, 1, '#2a62a0');
          for (const px of [L.x + 4, L.x + L.w / 2, L.x + L.w - 7]) R(g, Math.round(px), uy - 2, 2, 24, '#c8a060');
          R(g, L.x + 3, uy + 10, L.w - 7, 1, '#c8a060');
        } else {
          const ppl = QL.people, lit = d > 0.5 && DTC.Clock.hour < 22.2 && ppl.some(p => QL.where(p) !== 'work');
          if (lit) for (let wx = L.x + 6; wx < L.x + L.w - 12; wx += 18) R(g, wx + 1, uy + 4, 8, 10, '#ffd98a');
          R(g, L.x + 4, uy + 14, L.w - 10, 1, '#d8d4cc');                       // dây phơi trước ban công
          ppl.slice(0, 7).forEach((p, i) => { const cx = L.x + 7 + i * 10; R(g, cx, uy + 15, 6, 2, p.look.topColor || '#3d6fa8'); R(g, cx + 1, uy + 17, 4, 3, p.look.topColor || '#3d6fa8'); });
          if (QL.emptyBeds) {                                                    // bảng CÒN GIƯỜNG treo lan can
            const bx = L.x + L.w - 34;
            R(g, bx, uy + 14, 26, 6, '#8a2f2a'); R(g, bx + 1, uy + 15, 24, 4, '#c8443a');
            g.font = '5px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#fff4d8'; g.fillText('CÒN GIƯỜNG', bx + 13, uy + 19);
          }
        }
      }
      if (!open) { P.shutter(g, x0, iy, w, D.floorY - iy); if (cart) DTC.QuanArt.cartArt(g, x0 + 3, D.floorY, cart); return; }
      // trong quán: tường kem, ốp gạch xanh chân tường, đèn tuýp; tủ cơm kính có viền, nồi cơm inox, bàn inox ghế nhựa
      const fy = D.floorY, k = DTC.CafeArt.kit;
      opening(g, L, gy, '#f0e2b8'); R(g, x0, iy, w, 2, '#f8eed0'); R(g, x0, fy - 6, w, 6, '#9fd3c2'); for (let x = x0; x < x0 + w; x += 4) R(g, x, fy - 6, 1, 6, '#86bba9');
      R(g, x0 + 8, iy + 1, 14, 1, '#ffffff'); R(g, x0 + w - 22, iy + 1, 14, 1, '#ffffff');
      R(g, x0 - 1, iy, 1, fy - iy, '#3a2a22'); R(g, x0 + w, iy, 1, fy - iy, '#3a2a22');
      k.box(g, x0 + 3, fy - 13, 38, 7, k.PM, { noHi: true }); R(g, x0 + 3, fy - 13, 38, 4, '#e2f3f6'); R(g, x0 + 3, fy - 13, 38, 1, '#ffffff');   // tủ cơm kính
      for (let i = 0; i < 6; i++) { R(g, x0 + 5 + i * 6, fy - 12, 5, 3, '#eef1f4'); R(g, x0 + 6 + i * 6, fy - 12, 3, 2, ['#4f9a80', '#c9a06a', '#e5734b', '#f2d36b', '#8a4a2a', '#6aa65a'][i]); }
      R(g, x0 + 3, fy - 9, 38, 3, k.PM[2]); R(g, x0 + 3, fy - 9, 38, 1, k.PM[3]); R(g, x0 + 3, fy - 6, 38, 6, k.PM[1]); R(g, x0 + 3, fy - 1, 38, 1, k.PM[0]);
      k.box(g, x0 + 47, fy - 11, 12, 10, k.PM); R(g, x0 + 49, fy - 10, 2, 8, k.PM[4]); k.box(g, x0 + 46, fy - 13, 14, 1, k.PM, { noHi: true }); R(g, x0 + 52, fy - 15, 2, 1, k.PM[0]);   // nồi cơm to
      if (w > 70) { k.slab(g, x0 + 64, fy - 7, 14, 3, 2, k.PM, { legs: 2, shadow: false }); for (const sx of [x0 + 62, x0 + 78]) { R(g, sx - 1, fy - 4, 5, 4, '#1a3a5a'); R(g, sx, fy - 3, 3, 2, '#3d6fa8'); R(g, sx, fy - 3, 3, 1, '#6a98cc'); } }   // bàn inox, ghế nhựa trong quán
      stools(g, L.x + 44, 3, '#3d6fa8', '#4f9a80');
      if (cart) DTC.QuanArt.cartArt(g, x0 + 3, D.floorY, cart);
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
      // Bước 7E2: về tay chuỗi (js/systems/cantin.js chain): logo đám mây xanh, đợt mua 1 tặng 1 treo băng rôn đỏ
      const C = DTC.Cantin, chain = C && C.ready && (C.chainOn || DTC.state.cantin.sold != null);
      if (chain) {
        R(g, x0 + 2, gy - 2, 7, 5, '#3f8f7a'); R(g, x0 + 3, gy - 1, 5, 2, '#f4f1ea'); R(g, x0 + 4, gy - 2, 2, 1, '#f4f1ea');
        if (C.promo && open) {
          const bw = 30, bx = x0 + w - bw - 3, by = iy + 4;
          R(g, bx, by, bw, 8, '#d23c3c'); R(g, bx, by, bw, 1, '#f06a5a'); R(g, bx + 1, by - 2, 1, 2, '#6d6a78'); R(g, bx + bw - 2, by - 2, 1, 2, '#6d6a78');
          g.font = '5px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#fff3c4'; g.fillText('1 TẶNG 1', bx + bw / 2, by + 6);
        }
      }
    },
    // Căn tin sảnh đã bán cho chuỗi (Bước 7E2): quầy Mây Coffee nhỏ, bảng xanh
    chuoiSanh(g, L, gy) {
      const C = DTC.Cantin, F = C.data.front, x0 = L.x + F.x, w = F.w, iy = gy + 6, open = isOpen([7, 19]);
      R(g, x0, gy - 3, w, 7, '#3f8f7a'); R(g, x0, gy - 3, w, 1, '#6ab8a0');
      g.font = '5px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#f4f1ea'; g.fillText('MÂY', x0 + w / 2, gy + 3);
      R(g, x0, iy, w, D.floorY - iy, open ? '#eaf2ea' : '#8a96a2');
      R(g, x0, iy, w, 1, '#4d6a5a'); R(g, x0, iy, 1, D.floorY - iy, '#4d6a5a'); R(g, x0 + w - 1, iy, 1, D.floorY - iy, '#4d6a5a');
      R(g, x0 + 2, D.floorY - 9, w - 4, 3, '#f4f1ea'); R(g, x0 + 2, D.floorY - 6, w - 4, 6, '#3f8f7a');
      if (open) { R(g, x0 + 4, iy + 3, 5, 4, '#2b2b33'); R(g, x0 + w - 8, iy + 2, 2, 1, '#ffe6a0'); }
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
      const RF = DTC.CantinRoof;
      if (RF && RF.built) {                                                     // sân thượng tối của mình: lan can kính, dây đèn, dù che (sáng khi mở)
        const h = DTC.Clock.hour, lit = h >= 17.6 && h < RF.hours[1], ux = x + w - 22;
        R(g, x + 30, top - 7, w - 32, 4, 'rgba(190,225,240,0.45)'); R(g, x + 30, top - 8, w - 32, 1, '#9ab8c8');
        R(g, ux + 4, top - 14, 1, 11, '#3a3a40'); R(g, ux, top - 16, 9, 2, '#c8503a'); R(g, ux + 1, top - 17, 7, 1, '#e06a4a');
        for (let bx = x + 31, i = 0; bx < x + w - 2; bx += 4, i++) {
          const by = top - 9 + (i % 2);
          R(g, bx, by, 4, 1, '#2a2a30');
          if (lit) { g.fillStyle = 'rgba(255,214,140,0.35)'; g.fillRect(bx, by, 3, 3); R(g, bx + 1, by + 1, 1, 1, '#ffe8a0'); } else R(g, bx + 1, by + 1, 1, 1, '#8a8478');
        }
      }
      // Sảnh: ốp đá, chữ toà nhà, cửa kính xoay
      R(g, x, gy - 4, w, D.floorY - gy + 4, '#d9d4c8'); R(g, x, gy - 4, w, 2, '#b8b2a4');
      g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#4d6a88'; g.fillText('TOÀ NHÀ SAO MAI', x + w / 2, gy + 3);
      R(g, x + 24, gy + 6, w - 48, D.floorY - gy - 6, '#cfe0e6');
      R(g, x + w / 2, gy + 6, 1, D.floorY - gy - 6, '#8a929c'); R(g, x + 24, gy + 6, w - 48, 1, '#8a929c');
      if (d > 0.3) R(g, x + 25, gy + 7, w - 50, D.floorY - gy - 7, 'rgba(255,230,160,0.5)');
      const ct = DTC.Cantin && DTC.Cantin.own;
      const soldCt = !ct && DTC.Cantin && DTC.Cantin.ready && DTC.state.cantin.sold != null;
      if (ct) FRONTS.cantin(g, L, gy);                                          // căn tin của mình ở sảnh trái (js/systems/cantin.js, Bước 7A)
      else if (soldCt) FRONTS.chuoiSanh(g, L, gy);                             // đã bán cho chuỗi (Bước 7E2)
      for (const px of ct || soldCt ? [x + w - 14] : [x + 8, x + w - 14]) { R(g, px, D.floorY - 4, 6, 4, '#6d6a78'); R(g, px + 1, D.floorY - 11, 4, 7, '#4f8a4a'); R(g, px, D.floorY - 9, 6, 3, '#6aa65a'); }   // chậu cây sảnh
    },
    // Căn tin của mình ở sảnh trái toà nhà: bảng CĂN TIN, ô kính thấy quầy, tủ cơm; mình đứng trong quán mới sáng đèn
    cantin(g, L, gy) {
      const C = DTC.Cantin, F = C.data.front, x0 = L.x + F.x, w = F.w, iy = gy + 6, on = C.open() && C.frontOpen;
      const bl = C.lv('bang');                                                            // cấp Bảng hiệu sảnh: viền vàng · hộp đèn sáng · bảng đồng
      if (bl >= 3 && on) { g.fillStyle = 'rgba(255,230,150,0.25)'; g.fillRect(x0 - 2, gy - 5, w + 4, 11); }
      R(g, x0, gy - 3, w, 7, bl >= 4 ? '#14202e' : '#2f4a6a'); R(g, x0, gy - 3, w, 1, bl >= 4 ? '#f0cc72' : '#4d6a88');
      if (bl >= 2) { R(g, x0, gy + 3, w, 1, bl >= 4 ? '#a8782a' : '#d8a84a'); R(g, x0, gy - 3, 1, 7, bl >= 4 ? '#d8a84a' : '#f2d36b'); R(g, x0 + w - 1, gy - 3, 1, 7, bl >= 4 ? '#a8782a' : '#d8a84a'); }
      g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = bl >= 3 && on ? '#fff0b0' : '#f2d36b'; g.fillText('CĂN TIN', x0 + w / 2, gy + 3);
      R(g, x0 - 1, iy - 1, w + 2, D.floorY - iy + 1, '#3d4650');                          // khung nhôm
      R(g, x0, iy, w, D.floorY - iy, on ? '#f4e8c8' : '#8a96a2'); R(g, x0, iy, w, 2, on ? '#fff4d8' : '#9aa6b2');
      R(g, x0 + 2, D.floorY - 9, w - 4, 3, on ? '#f4f1ea' : '#c9ced4'); R(g, x0 + 2, D.floorY - 9, w - 4, 1, on ? '#ffffff' : '#dde1e6'); R(g, x0 + 2, D.floorY - 6, w - 4, 6, on ? '#c8a878' : '#8a7a5a');   // quầy
      for (let x = x0 + 4; x < x0 + w - 2; x += 3) R(g, x, D.floorY - 5, 1, 5, on ? '#a88a5a' : '#6a5a3a');
      g.globalAlpha = 0.4; R(g, x0 + 1, iy + 1, 1, 3, '#ffffff'); R(g, x0 + 2, iy + 1, 1, 1, '#ffffff'); g.globalAlpha = 1;   // vệt kính
      R(g, x0 + 3, iy + 2, 6, 8, on ? '#bfe0ea' : '#6d7a86'); for (let r = 0; r < 2; r++) R(g, x0 + 4, iy + 4 + r * 4, 4, 2, on ? '#e8a05a' : '#5d6670');   // tủ cơm hộp
      if (on) { R(g, x0 + 12, iy + 3, 6, 4, '#1f2328'); R(g, x0 + 13, iy + 4, 4, 1, '#7fd0a8'); R(g, x0 + 4, iy + 1, 2, 1, '#ffe6a0'); R(g, x0 + w - 6, iy + 1, 2, 1, '#ffe6a0'); }
      else { g.font = '5px ' + TEXT; g.fillStyle = '#3d4650'; g.fillText('ĐÓNG', x0 + w / 2 + 3, iy + 8); }
      if (bl) {                                                                            // bảng đứng trước kính: bảng phấn · màn hình
        const sx = x0 + w - 6, fy = D.floorY + 1;
        R(g, sx, fy - 9, 5, 8, bl >= 4 ? '#a8782a' : bl >= 2 ? '#121216' : '#6a4a2a'); R(g, sx + 1, fy - 8, 3, 5, bl >= 2 ? '#2a5a8a' : '#2a3a32');
        R(g, sx + 1, fy - 7, 3, 1, bl >= 2 ? '#f2d36b' : '#f4f1ea'); R(g, sx + 1, fy - 5, 2, 1, bl >= 2 ? '#e8a05a' : '#f2a8c0'); R(g, sx + 1, fy - 2, 3, 1, bl >= 2 ? '#24242a' : '#6a4a2a');
      }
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

  // Vẽ theo toạ độ riêng của xe (lx tính về phía đầu xe, ly âm là lên trên), dir 1 đầu xe bên phải, -1 lật sang trái
  const flip = (g, X, Y, dir) => (lx, ly, w, h, c) => R(g, dir > 0 ? X + lx : X - lx - w + 1, Y + ly, w, h, c);
  function line(P, x0, y0, x1, y1, c, t = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let k = 0; k <= n; k++) P(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), t, t, c);
  }
  // Bánh xe đạp đường kính 7, nan xoay theo spin
  const RIM = [[-1, -3], [0, -3], [1, -3], [-2, -2], [2, -2], [-3, -1], [3, -1], [-3, 0], [3, 0], [-3, 1], [3, 1], [-2, 2], [2, 2], [-1, 3], [0, 3], [1, 3]];
  const SPOKE = [[[-1, -1], [1, 1], [-2, -2]], [[0, -2], [0, 2], [0, -1]], [[1, -1], [-1, 1], [2, -2]], [[-2, 0], [2, 0], [-1, 0]]];
  function wheel(P, cx, spin) {
    for (const [dx, dy] of RIM) P(cx + dx, -4 + dy, 1, 1, '#2b2b33');
    P(cx - 1, -7, 3, 1, '#4b4f5a');                                            // gai vỏ phía trên sáng hơn
    for (const [dx, dy] of SPOKE[spin & 3]) P(cx + dx, -4 + dy, 1, 1, '#b9bec6');
    P(cx, -4, 1, 1, '#e3e6ea');
  }
  // Xe đạp mini có giỏ trước (sinh viên). x, y: giữa xe, mặt đất. spin: nan bánh xoay (đang chạy)
  function bike(g, x, y, c, dir = 1, spin = 0, basket = '#e5534b') {
    const P = flip(g, Math.round(x), Math.round(y), dir), cs = rgb(mix(hexRGB(c), [30, 26, 40], 0.35)), cl = rgb(mix(hexRGB(c), [255, 255, 255], 0.35));
    wheel(P, -6, spin); wheel(P, 6, spin);
    P(-9, -8, 5, 1, c); P(-10, -7, 1, 1, c); P(5, -8, 4, 1, c);                 // chắn bùn
    P(-6, -4, 5, 1, cs);                                                        // gióng sau
    line(P, -6, -4, -3, -9, cs);                                                // gióng chéo sau
    line(P, -3, -5, -3, -10, c); P(-2, -10, 1, 5, cs);                          // cọc yên
    line(P, -2, -5, 3, -9, c); line(P, -2, -6, 3, -10, cl);                     // ống xuống cong (xe mini, khỏi gióng ngang)
    line(P, 4, -11, 6, -4, c);                                                  // phuộc trước
    P(-5, -6, 5, 2, '#c9ced4'); P(-5, -6, 5, 1, '#e3e6ea');                     // ốp xích
    P(-2, -5, 2, 2, '#5b5866');                                                 // giò đạp
    P(-6, -11, 5, 1, '#2b2b33'); P(-5, -12, 3, 1, '#3a3036');                   // yên
    P(4, -13, 1, 2, '#8a8f99'); P(2, -14, 4, 1, '#2b2b33'); P(1, -14, 1, 1, '#5b5866');   // ghi đông
    P(6, -12, 5, 4, '#9aa3ad'); P(7, -11, 3, 2, basket); P(6, -12, 5, 1, '#c9ced4'); P(8, -12, 1, 4, '#c9ced4');   // giỏ trước có túi
    P(6, -9, 1, 1, '#ffe9a8');                                                  // đèn
  }
  // Người đạp xe: nửa trên hình nhân vật ngồi yên, hai chân đạp theo vòng
  function rider(g, w) {
    const S = DTC.Sprites, dir = w.dir === 'right' ? 1 : -1, X = Math.round(w.x), Y = Math.round(w.y);
    const P = flip(g, X, Y, dir), a = w.walkT * 9, pants = w.look.bottomColor || '#3d4a66', dk = rgb(mix(hexRGB(pants), [20, 20, 30], 0.35));
    const ped = s => [Math.round(-1 + Math.cos(a + s) * 2), Math.round(-4 + Math.sin(a + s) * 2)];
    const leg = (s, col) => { const [px, py] = ped(s); line(P, -3, -12, 0, -9, col, 2); line(P, 0, -9, px, py - 1, col, 2); P(px, py, 2, 1, '#2b2b33'); };
    leg(Math.PI, dk);                                                           // chân phía xa
    bike(g, X, Y, w.c, dir, Math.floor(w.walkT * 12), w.basket);
    const cv = S.get(w.look, w.dir, 0, 'binh'), cut = S.oy - 7;                 // cắt từ hông lên
    g.drawImage(cv, 0, 0, cv.width, cut, X - S.ox - 3 * dir, Y - 12 - cut, cv.width, cut);
    leg(0, pants);                                                              // chân phía gần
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

  // Quán cơm chị Lụa (Chương 4 Bước 5A, Specials.stallHere): bàn nấu có mái che, nồi bốc khói giờ cơm, ghế nhựa
  function comStall(g, x) {
    const y = D.floorY + 8, open = isOpen([10, 14]) || isOpen([17, 20]), t = performance.now() / 1000;
    R(g, x - 15, y - 30, 30, 4, '#3f9a8c'); for (let i = 0; i < 6; i++) R(g, x - 15 + i * 5, y - 26, 3, 2, i % 2 ? '#f4f1ea' : '#3f9a8c');   // mái che
    R(g, x - 14, y - 26, 1, 26, '#8a8f99'); R(g, x + 13, y - 26, 1, 26, '#8a8f99');
    R(g, x - 13, y - 12, 26, 3, '#a06a45'); R(g, x - 13, y - 12, 26, 1, '#c8885a'); R(g, x - 12, y - 9, 24, 7, '#8b5a3c');            // bàn nấu
    R(g, x - 9, y - 17, 7, 5, '#8a8f99'); R(g, x - 10, y - 17, 9, 1, '#b8bcc4');                                                       // nồi cơm
    R(g, x + 2, y - 16, 7, 4, '#c8443a'); R(g, x + 1, y - 16, 9, 1, '#e06a5a');                                                         // nồi canh
    if (open) for (let i = 0; i < 2; i++) { const k = (t * 0.8 + i * 0.5) % 1; R(g, x - 6 + i * 10 + Math.round(Math.sin((t + i) * 3)), y - 19 - Math.round(k * 7), 1, 2, 'rgba(255,255,255,' + (0.7 - k * 0.6).toFixed(2) + ')'); }
    R(g, x - 10, y - 25, 20, 7, '#f4f1ea'); R(g, x - 10, y - 25, 20, 1, '#3f9a8c');                                                    // bảng tên
    g.font = '4px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#c8443a'; g.fillText(open ? 'CƠM' : 'NGHỈ', x, y - 20);
    for (const sx of [x - 22, x + 18]) { R(g, sx, y - 5, 5, 1, '#3d6fa8'); R(g, sx, y - 4, 1, 4, '#3d6fa8'); R(g, sx + 4, y - 4, 1, 4, '#3d6fa8'); }   // ghế nhựa
  }

  // Đồ trước nhà theo khu (lớp 13, sau nội thất, trước người)
  function decor(g) {
    if (!DTC.state) return;
    const kind = SC().back, t = performance.now() / 1000;
    if (DTC.Specials.stallHere()) comStall(g, 52);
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
      if (!(DTC.Cantin && (DTC.Cantin.own || (DTC.Cantin.ready && DTC.state.cantin.sold != null)))) cart(g, 392);                       // có căn tin của mình thì xe cà phê đẩy dọn đi chỗ khác
    } else if (kind === 'tx') {
      backSign(g);
      if (DTC.Branch.chuHaiHere) {                                             // giỏ đồ chú Hai chuẩn bị về quê
        R(g, 26, D.floorY + 4, 8, 6, '#c8a878'); R(g, 26, D.floorY + 4, 8, 1, '#e0c09a'); R(g, 28, D.floorY + 1, 4, 3, '#8a5a3c');
      }
    }
  }
  // Trọ Xanh: biển chỉ đường về đầu hẻm 47 (bấm để về)
  const BACK = { x: -98, w: 30 };
  function backSign(g) {
    const x = BACK.x, y = D.floorY + 8;
    R(g, x, y - 34, 2, 34, '#5b5f68'); R(g, x - 1, y - 2, 4, 2, '#3a3e48');
    const bx = x - 14, by = y - 44;
    R(g, bx, by, BACK.w, 10, '#3d6fa8'); R(g, bx, by, BACK.w, 1, '#5a86b5'); R(g, bx, by + 9, BACK.w, 1, '#2a4a70');
    R(g, bx - 3, by + 3, 3, 4, '#3d6fa8'); R(g, bx - 4, by + 4, 1, 2, '#3d6fa8');                        // đầu mũi tên
    g.font = '5px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.fillText('HẺM 47', bx + BACK.w / 2, by + 7);
    const t = performance.now() / 1000;
    if (Math.sin(t * 3) > 0) R(g, bx - 7, by + 4, 2, 2, '#ffd166');                                      // chấm vàng nhấp nháy: bấm được
  }
  function hitBack(x, y) { return SC().back === 'tx' && x >= BACK.x - 18 && x <= BACK.x + 18 && y >= D.floorY - 38 && y <= D.floorY + 10; }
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
      const lit = { tienLoi: [0, 24], caPheMoi: [7, 22], comTam: [6, 21], photo: [7, 22], comBinhDan: [10, 20.5], sachCu: [8, 21], tapHoa: [6, 22], tiemHoa: [7, 21], toaVP: [0, 24], nuocMia: [7, 21], nhaHem: [17, 21.5] }[L.kind];
      const mineCf = L.kind === 'sachCu' && DTC.Cafe && DTC.Cafe.own;          // cà phê sách của mình: giờ quán (mở khuya được), không theo giờ tiệm sách cũ
      if (!lit || !(mineCf ? DTC.Cafe.open() : isOpen(lit)) || (L.kind === 'comBinhDan' && DTC.Quan && DTC.Quan.own && !DTC.Quan.frontOpen) || (L.kind === 'sachCu' && DTC.Cafe && DTC.Cafe.own && !(DTC.Cafe.frontOpen && DTC.Cafe.open()))) continue;   // quán của mình đóng cửa: tắt đèn
      g.fillStyle = 'rgba(120, 85, 30, ' + (0.45 * d).toFixed(3) + ')';
      g.fillRect(L.x + 4, gy + 9, L.w - 10, D.floorY - gy - 9);
      g.fillStyle = 'rgba(90, 60, 20, ' + (0.3 * d).toFixed(3) + ')';
      g.fillRect(L.x + 8, D.floorY, L.w - 18, 8);
      if (L.kind === 'sachCu' && DTC.Cafe && DTC.Cafe.own && DTC.Cafe.lv('bang') >= 5) {   // đèn rọi bảng chữ đồng: cả bảng ấm lên, đầu đèn sáng
        g.fillStyle = 'rgba(255, 196, 110, ' + (0.2 * d).toFixed(3) + ')'; g.fillRect(L.x + 4, gy - 3, L.w - 10, 7);
        for (const lx of [L.x + 12, L.x + L.w - 17]) { g.fillStyle = 'rgba(255, 240, 190, ' + (0.85 * d).toFixed(3) + ')'; g.fillRect(lx + 2, gy - 4, 3, 1); }
      }
      if (L.kind === 'sachCu' && DTC.Cafe && DTC.Cafe.lauBuilt) {                 // tầng 2 phòng học nhóm: cửa sổ sáng ấm
        g.fillStyle = 'rgba(255, 200, 120, ' + (0.42 * d).toFixed(3) + ')';
        for (let wx = L.x + 6; wx < L.x + L.w - 12; wx += 18) g.fillRect(wx + 3, gy - 22 + 3, 4, 10);
      }
    }
    g.restore();
  }

  // ================= Hàng xóm chính + người đi đường =================
  const walkers = [];
  let keeper = null, cache = null, nextPasser = 2, shiftDone = {}, dayKey = -1;
  function nb() {
    const n = SC().neighbor;
    if (n && n.id === 'chuHai' && !DTC.Branch.chuHaiHere) return null;          // Trọ Xanh: tiễn chú Hai rồi thì thôi
    return n || null;
  }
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
        to: left ? b.x1 + 12 : D.outX - 10, speed: ride ? rr(58, 72) : rr(28, 42), c: ['#3d6fa8', '#e5534b', '#4f9a80', '#f28bc0', '#f2b705'][Math.floor(rnd() * 5)], basket: ['#e5534b', '#f2b705', '#4f9a80', '#f4f1ea', '#8a6ad0'][Math.floor(rnd() * 5)],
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

  // Xe đưa đón công nhân: thân trắng, sọc xanh cam, kính lái đen, bảng chữ LED, cửa gấp, khách ngồi trong, bánh xoay
  function bus(g, w) {
    const L = 78, dir = w.dir === 'right' ? 1 : -1, X0 = Math.round(w.x) - (dir > 0 ? L / 2 : -L / 2), Y = Math.round(w.y);
    const P = flip(g, X0, Y, dir), night = dark() > 0.5, spin = Math.floor(w.walkT * 10) & 3;
    P(2, -1, 74, 2, 'rgba(0,0,0,0.25)');
    P(1, -26, 75, 19, '#f4f1ea'); P(2, -26, 73, 1, '#ffffff'); P(3, -27, 71, 1, '#e2ded6');
    P(24, -30, 24, 3, '#c9ced4'); P(25, -31, 22, 1, '#e3e6ea'); P(28, -29, 16, 1, '#a9b0b8');   // máy lạnh trên nóc
    for (let k = 0, wx = 5; wx + 8 <= 59; k++, wx += 9) {                      // cửa sổ hông + khách
      P(wx, -24, 8, 8, night ? '#d8b868' : '#2f3a52'); P(wx, -24, 8, 1, night ? '#f0d890' : '#4f6488');
      if (hash(k * 3.1 + 7) > 0.25) { P(wx + 3, -21, 3, 3, '#2a2226'); P(wx + 2, -18, 5, 2, '#3f6b9b'); if (hash(k + 2) > 0.6) P(wx + 2, -22, 5, 1, '#e5534b'); }
    }
    P(61, -24, 6, 16, '#2f3a52'); P(61, -24, 6, 1, '#c9ced4'); P(64, -24, 1, 16, '#c9ced4'); P(60, -8, 8, 1, '#8a8f99');   // cửa gấp
    P(69, -24, 7, 11, '#2f3a52'); P(71, -23, 1, 4, '#7f96b8'); P(72, -22, 1, 3, '#7f96b8'); P(70, -14, 4, 1, '#1f1a22');   // kính lái
    P(66, -26, 10, 3, '#1f1a22'); for (let k = 0; k < 5; k++) P(67 + k * 2, -25, 1, 1, '#ff9a3a');   // bảng LED tuyến
    P(77, -22, 1, 5, '#2b2b33'); P(78, -22, 1, 2, '#2b2b33');                  // gương chiếu hậu
    P(1, -15, 75, 3, '#3f6b9b'); P(1, -12, 75, 1, '#f28a2a'); P(1, -15, 75, 1, '#5a86b5');   // sọc
    P(1, -10, 75, 3, '#d9d4c8'); P(1, -7, 75, 1, '#8a8f99');
    P(75, -10, 2, 2, '#ffe9a8'); P(73, -8, 4, 2, '#2b2b33'); P(0, -14, 1, 4, '#e5534b'); P(0, -8, 3, 2, '#2b2b33');
    for (const cx of [17, 56]) {                                                // vòm bánh + bánh xe
      P(cx - 6, -11, 12, 4, '#3a3036');
      P(cx - 2, -8, 4, 1, '#2b2b33'); P(cx - 3, -7, 6, 1, '#2b2b33'); P(cx - 4, -6, 8, 4, '#2b2b33'); P(cx - 3, -2, 6, 1, '#2b2b33'); P(cx - 2, -1, 4, 1, '#2b2b33');
      P(cx - 1, -5, 2, 2, '#c9ced4');
      const [dx, dy] = [[-2, -1], [0, -3], [1, -1], [-1, 0]][spin]; P(cx + dx, -4 + dy, 1, 1, '#8a8f99');
    }
    g.font = '4px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#f4f1ea';
    g.fillText('ĐƯA ĐÓN BẾN LÚA', dir > 0 ? X0 + 32 : X0 - 32, Y - 12.4);
    if (night) { g.fillStyle = 'rgba(255, 233, 168, 0.18)'; const bx = dir > 0 ? X0 + 77 : X0 - 77 - 24; g.fillRect(bx, Y - 10, 24, 8); }   // đèn pha
  }

  function drawWalkers(g) {
    for (const w of walkers.slice().sort((a, b) => a.y - b.y)) {
      if (!onScreen(w.x, 40)) continue;
      if (w.kind === 'bus') { bus(g, w); continue; }
      if (w.kind === 'xeDap') { rider(g, w); continue; }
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
  // Hình nhỏ Trọ Xanh: phía sau là mái nhà trong hẻm (cảnh thật dùng nền thành phố như hẻm 47)
  function backHem(g, v) {
    const G = D.floorY - 20;
    for (let x = v.left - 10, i = 0; x < v.right; i++) {
      const w = 24 + Math.floor(hash(i + 3) * 20), h = 30 + Math.floor(hash(i + 7) * 40);
      R(g, x, G - h, w, h, ['#c9b8a0', '#b8c4c8', '#d8c8b0', '#a8b8a8'][i % 4]); R(g, x, G - h, w, 2, '#8a7a6a');
      for (let wy = G - h + 6; wy < G - 6; wy += 10) R(g, x + 5, wy, 5, 5, '#7d93ab');
      x += w + 2;
    }
  }
  function preview(id) {
    const P = info(id), H = P.house, cv = document.createElement('canvas');
    cv.width = PV.w; cv.height = PV.h;
    const g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.translate(-PV.x, -PV.y);
    const d = dark(), sky = mix([170, 214, 234], [30, 38, 70], d);
    R(g, PV.x, PV.y, PV.w, PV.h, rgb(sky));
    const v = { left: PV.x, right: PV.x + PV.w, W: PV.w, top: PV.y, oy: -PV.y };
    (BACKS[P.scene.back] || backHem)(g, v);
    // Mặt hẻm, vỉa hè
    R(g, PV.x, D.groundY, PV.w, 20, '#5d5866'); R(g, PV.x, D.groundY, PV.w, 2, '#8c8690');
    R(g, PV.x, D.floorY, PV.w, D.groundY - D.floorY, '#a59d90');
    const ST = STYLES[P.scene.back];                                         // kiểu nhà của khu đó
    ST.corridor(g, 0, PV.x + PV.w, D.floorY, D.groundY - D.floorY, true);
    // Nhà bên trái cổng (lô 1)
    const L = H.lots[1], top = D.floorY - L.floors * 24 - 4;
    R(g, L.x, top, L.w, D.floorY - top, L.color); R(g, L.x + L.w - 3, top, 3, D.floorY - top, rgb(mix(hexRGB(L.color), [0, 0, 0], 0.15)));
    for (let f = 1; f < L.floors; f++) { const y = D.floorY - (f + 1) * 24 + 2; for (let wx = L.x + 6; wx < L.x + L.w - 12; wx += 18) { R(g, wx, y + 3, 10, 12, '#6d4c35'); R(g, wx + 1, y + 4, 8, 10, '#aad6e6'); } }
    if (FRONTS[L.kind]) FRONTS[L.kind](g, L, D.floorY - 22);
    // Dãy đang bán: hai tầng phòng đóng cửa, cũ theo độ bền
    const offer = DTC.Branch.offer(id), ds = offer ? Object.values(offer.rooms) : [], dur = ds.length ? ds.reduce((a, v) => a + v, 0) / ds.length : 60;
    const grime = Math.max(0, (70 - dur) / 70);
    const glass = rgb(mix([170, 214, 230], [40, 52, 90], d));
    for (const r of H.rooms) {
      if (r.x > PV.x + PV.w) continue;
      const F = D.floors[r.floor], c = rgb(mix(hexRGB(r.paint), [120, 110, 100], grime * 0.6)), box = { x: r.x, w: r.w, top: F.ceilY, bottom: F.floorY };
      R(g, r.x, F.ceilY, r.w, F.floorY - F.ceilY, c);
      ST.roomFloor(g, box);
      R(g, r.x + 40, F.floorY - 27, 14, 24, '#8b5a3c'); R(g, r.x + 41, F.floorY - 26, 12, 23, '#a06a45'); R(g, r.x + 50, F.floorY - 14, 2, 2, '#ffd166');   // cửa phòng đóng
      ST.window(g, r.x + 12, F.ceilY + 7, glass, DTC.Palette.ramp(r.paint));
      if (grime > 0.3) { R(g, r.x + 4, F.ceilY + 2, 6, 3, 'rgba(90,80,70,0.35)'); R(g, r.x + 30, F.floorY - 9, 5, 6, 'rgba(90,80,70,0.3)'); }   // vệt ố
      ST.pillar(g, box, false);
      ST.fascia(g, r.x - 2, F.ceilY - 7, r.w + 4, 7, false);
      if (r.floor) ST.corridor(g, r.x - 2, r.x + r.w + 2, F.floorY, 10, false);
    }
    ST.rail(g, 34, PV.x + PV.w, D.floors[1].walk - 7, D.floors[1].walk + 1);
    // Cổng + bảng tên + bảng SANG LẠI
    const y0 = D.ceilY - 12;
    for (const px of [0, 29]) ST.gatePillar(g, px, y0, D.groundY);
    const sg = ST.look.gate.sign;
    R(g, 3, y0, 28, 13, sg[0]); R(g, 3, y0, 28, 1, sg[1]);
    R(g, 7, y0 + 4, 20, 1, sg[3]); R(g, 9, y0 + 8, 16, 1, sg[3]);          // chữ tên dãy (nhỏ quá, vẽ vạch)
    for (let x = 6; x < 29; x += 3) R(g, x, D.ceilY + 4, 1, D.groundY - D.ceilY - 5, ST.look.gate.bar);   // cổng đóng
    R(g, 5, D.ceilY + 4, 24, 1, ST.look.gate.bar);
    R(g, 9, D.ceilY + 4, 1, 4, '#5b5866'); R(g, 24, D.ceilY + 4, 1, 4, '#5b5866');                // bảng treo trên cổng
    R(g, 5, D.ceilY + 8, 24, 15, '#f4f1ea'); R(g, 5, D.ceilY + 8, 24, 1, '#c8443a'); R(g, 5, D.ceilY + 22, 24, 1, '#d9d4c8');
    g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#c8443a'; g.fillText('SANG', 17, D.ceilY + 14); g.fillText('LẠI', 17, D.ceilY + 21);
    // Hàng xóm chính (nếu đứng bên này) + chủ cũ ở cổng
    const n = P.scene.neighbor, owner = ((DTC.Branch && DTC.Branch.sale(id)) || P.sale).owner;   // mua lại khu đã bán: anh Quân / chị Diễm đứng cổng
    if (n && n.lot === 1 && n.id !== owner && isOpen(n.open)) DTC.Sprites.draw(g, DTC.Looks.fixed(n.id), n.x, KEEP_Y, 'right', 0, 'binh');
    DTC.Sprites.draw(g, DTC.Looks.fixed(owner), 17, D.floorY + 12, 'down', 0, 'vui');
    if (P.scene.back === 'dh') bike(g, 88, D.floorY + 7, '#3d6fa8');
    if (P.scene.back === 'kcn') moto(g, -44, D.floorY + 8, '#3f6b9b');
    if (d > 0.5) { g.fillStyle = 'rgba(16,20,48,' + (DTC.Clock.darkness() * 0.7).toFixed(2) + ')'; g.fillRect(PV.x, PV.y, PV.w, PV.h); }
    return cv;
  }

  DTC.module('BranchScene', {
    back(g, v) { const f = BACKS[SC().back]; if (!f) return false; f(g, v); return true; },
    // Kiểu nhà trọ của khu đang đứng (scene.js): vẽ thay một phần → true; look(name) màu riêng hoặc null
    part(name, ...a) { const S = style(), f = S && S[name]; if (typeof f !== 'function') return false; return f(...a) !== false; },
    look(name) { const S = style(); return (S && S.look[name]) || null; },
    front(g, k, L, gy) { const f = FRONTS[L.kind]; if (!f) return false; f(g, L, gy); return true; },
    get sign() { const n = DTC.Props.renamed(); return n ? n.name : here().sign || DTC.Props.title(); },
    preview,
    walkers,

    // Bấm hàng xóm chính: mở bảng ghé (js/ui/locals-panel.js), chú Hai thì nói một câu
    // Bấm trúng hàng xóm chính đang đứng (quán chưa có thì bảng quán nhường cú bấm cho hàng xóm)
    keeperHit(x, y) {
      if (!away()) return false;
      const n = nb();
      return !!n && isOpen(n.open) && Math.abs(x - n.x) <= 7 && y >= KEEP_Y - 27 && y <= KEEP_Y + 2;
    },
    tap(x, y) {
      if (!away()) return false;
      if (hitBack(x, y)) {                                                      // Trọ Xanh: biển HẺM 47 → về dãy chính (đi bộ, không mất giờ)
        DTC.Sound.play('click');
        if (DTC.Props.travel(DTC.data.props.home)) DTC.UI.toast('Về đầu hẻm 47 rồi.', 2000);
        else DTC.UI.toast('Xong việc đang chờ rồi mới đi được.', 2500);
        return true;
      }
      const n = nb();
      if (!n || !isOpen(n.open) || Math.abs(x - n.x) > 7 || y < KEEP_Y - 27 || y > KEEP_Y + 2) return false;
      const k = keeperFor(n);
      k.sayT = rr(14, 28); k.dir = 'down';
      DTC.Sound.play('click');
      if (DTC.Locals.is(n.id) && DTC.Locals.met(n.id)) { k.bubble = null; DTC.LocalsPanel.open(n.id); return true; }   // Chương 4 Bước 4C: ghé hàng xóm chính
      k.bubble = { text: n.lines[Math.floor(rnd() * n.lines.length)], t: 3.2 };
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
