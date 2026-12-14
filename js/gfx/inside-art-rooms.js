// Hình đồ phòng ngủ, góc làm việc, bếp, phòng tắm nhìn từ trên xuống (xéo 3/4). Cùng cách vẽ với js/gfx/inside-art.js
// (khối hộp mặt trên + mặt trước, 5 tông viền theo màu), thêm vào DTC.InsideArt.ART.
//   Món có người nằm / ngồi (giường, bàn làm việc, bàn ăn) có base / over / seat như sofa.
//   Món kind 'on' (bếp nấu, đồ bếp, máy tính) vẽ trên mặt món chủ: o.top = mép dưới chỗ đặt (điểm), o.on = đang dùng.
//   Thêm: sàn phòng tắm (wcFloor), mặt tường bếp / phòng tắm (wallFace), chậu cây bậu cửa sổ (sill).
(function () {
  const IA = DTC.InsideArt, { R, hash, mix, box, disc, ramp, glass, leaves, knob, glare, cushion, grain, fabric, shadow } = IA;

  // ---------- Giường ----------
  const BED = [
    { sheet: '#d8c48a', blanket: '#6d8fc0', mat: true, pat: 'stripe' },  // chiếu trải sàn
    { sheet: '#e8e4dc', blanket: '#e59ab8', low: true, pat: 'dot' },     // nệm bông ép
    { sheet: '#f0ece4', blanket: '#5aa0c8', wood: '#8a5a3a', pat: 'plaid' },   // giường gỗ
    { sheet: '#f6f2ea', blanket: '#c9b28a', wood: '#b08850', pat: 'knit' },    // gỗ sồi lớn
    { sheet: '#f4f4f6', blanket: '#8a8fa8', wood: '#4a4f5a', canopy: true, pat: 'satin' }, // chỉnh điện, màn che
  ];
  function pillow(g, x, y, w) {
    box(g, x, y + 3, w, 5, 2, '#fbf8f2', null, true);
    R(g, x + 1, y + 2, w - 2, 1, '#ffffff'); R(g, x + 2, y + 6, w - 4, 1, '#e6e0d4');
    R(g, x + Math.floor(w / 2), y + 3, 1, 2, '#e6e0d4'); R(g, x + 2, y + 3, 2, 1, '#ffffff');
  }
  // hoa văn mền
  function quilt(g, x, y, w, h, c, pat) {
    const k = ramp(c);
    if (pat === 'stripe') for (let j = 2; j < h; j += 4) R(g, x, y + j, w, 1, k.dk);
    else if (pat === 'dot') { for (let j = 2; j < h - 1; j += 3) for (let i = 1 + (j % 2) * 2; i < w - 1; i += 4) R(g, x + i, y + j, 1, 1, k.hi); }
    else if (pat === 'plaid') { for (let i = 3; i < w; i += 7) R(g, x + i, y, 2, h, k.dk); for (let j = 3; j < h; j += 7) R(g, x, y + j, w, 2, mix(c, [52, 36, 74], 0.22)); for (let i = 3; i < w; i += 7) for (let j = 3; j < h; j += 7) R(g, x + i, y + j, 2, 2, k.ln); }
    else if (pat === 'knit') { for (let j = 1; j < h; j += 3) for (let i = (j % 2) * 2; i < w; i += 4) { R(g, x + i, y + j, 1, 1, k.dk); R(g, x + i + 1, y + j + 1, 1, 1, k.dk); } }
    else if (pat === 'satin') { g.fillStyle = 'rgba(255, 255, 255, 0.22)'; for (let i = 0; i < h; i++) { const xx = x + Math.floor(w * 0.3) + i; if (xx + 4 < x + w) g.fillRect(xx, y + i, 4, 1); } }
  }
  function bedBase(g, L, x, y, w, d) {
    const B = BED[L];
    if (B.mat) {                                                          // chiếu cói trải sàn
      g.fillStyle = 'rgba(30, 18, 40, 0.14)'; g.fillRect(x + 3, y + d - 2, w - 4, 1);
      R(g, x + 2, y + 3, w - 4, d - 5, '#a0803a'); R(g, x + 3, y + 4, w - 6, d - 7, B.sheet);
      for (let j = y + 5; j < y + d - 3; j++) for (let i = x + 3 + ((j - y) % 2) * 2; i < x + w - 3; i += 4) R(g, i, j, 2, 1, '#c8b070');
      for (const yy of [y + 4, y + d - 5]) { R(g, x + 3, yy, w - 6, 1, '#b0302a'); for (let i = x + 4; i < x + w - 4; i += 3) R(g, i, yy, 1, 1, '#4f9e6a'); }
      pillow(g, x + 6, y + 4, w - 12);
      return;
    }
    if (B.low) {
      box(g, x + 2, y + 6, w - 4, d - 8, 4, B.sheet, null, { soft: 4 });
      for (let i = x + 4; i < x + w - 4; i += 2) R(g, i, y + d - 5, 1, 1, '#c9c2b8');               // đường may viền nệm
      pillow(g, x + 5, y + 4, w - 10);
      return;
    }
    const kw = ramp(B.wood);
    R(g, x + 1, y + d - 2, 2, 2, kw.ln); R(g, x + w - 3, y + d - 2, 2, 2, kw.ln);                     // chân giường
    box(g, x + 1, y + 6, w - 2, d - 8, 6, B.wood, null, { grain: 70 + L });                     // khung giường
    const hh = L === 4 ? 12 : 16;
    if (L === 4) {                                                        // đầu giường bọc nệm
      box(g, x, y + 2, w, 4, hh, '#6a6f7e', null, { soft: 9 });
      for (let i = x + 4; i < x + w - 3; i += 6) for (let j = y - 7; j < y + 4; j += 5) R(g, i + ((j - y) % 2 ? 3 : 0), j, 1, 1, '#4a4e5a');
      R(g, x + 3, y - 8, w - 6, 1, '#7ad0ff'); R(g, x + w - 7, y + 3, 4, 2, '#2b2f3a'); R(g, x + w - 6, y + 3, 1, 1, '#5cff7a');
    } else {
      box(g, x, y + 2, w, 4, hh, B.wood, null, { grain: 80 + L });         // đầu giường sát tường
      if (L === 3) for (let i = x + 4; i < x + w - 4; i += 5) { R(g, i, y - 12, 2, 12, kw.dk); R(g, i, y - 12, 1, 12, mix(B.wood, [52, 36, 74], 0.4)); }
      else { const pw = Math.floor((w - 8) / 2); for (const px of [x + 3, x + 5 + pw]) { R(g, px, y - 10, pw, 10, kw.dk); R(g, px + 1, y - 9, pw - 2, 8, B.wood); R(g, px + 1, y - 9, pw - 2, 1, kw.lt); } }
      R(g, x, y - 15, w, 1, kw.hi);
    }
    box(g, x + 3, y + 6, w - 6, d - 10, 3, B.sheet, null, true);          // nệm
    R(g, x + 3, y + d - 6, w - 6, 1, mix(B.sheet, [52, 36, 74], 0.12)); R(g, x + 3, y + d - 5, w - 6, 1, '#c9d4e0');   // viền nệm
    if (w >= 48) { pillow(g, x + 5, y + 3, Math.floor((w - 12) / 2)); pillow(g, x + 7 + Math.floor((w - 12) / 2), y + 3, Math.floor((w - 12) / 2)); }
    else pillow(g, x + 6, y + 3, w - 12);
  }
  function bedOver(g, L, x, y, w, d, o) {
    const B = BED[L], k = ramp(B.blanket), top = y + 14, left = x + (B.mat ? 3 : B.low ? 2 : 3), ww = w - (B.mat ? 6 : B.low ? 4 : 6);
    const bot = y + d - (B.mat ? 3 : B.low ? 3 : 5) - (B.mat ? 0 : B.low ? 4 : 3);
    if (o.lying) {
      R(g, left - 1, top - 1, ww + 2, bot - top + 2, k.ln); R(g, left, top, ww, bot - top, k.c);
      quilt(g, left, top + 3, ww, bot - top - 3, B.blanket, B.pat);
      R(g, left, top, ww, 3, '#f4f1ea'); R(g, left, top, ww, 1, '#ffffff'); R(g, left, top + 3, ww, 1, k.dk);   // mép chăn gấp lộ ga trắng
      const cx = left + Math.floor(ww / 2) - (w >= 48 ? 7 : 0);
      R(g, cx - 4, top + 4, 9, bot - top - 6, k.lt); R(g, cx - 3, top + 4, 7, 1, k.hi); R(g, cx + 4, top + 5, 1, bot - top - 8, k.dk);   // dáng người dưới mền
      R(g, cx - 3, bot - 4, 2, 2, k.hi); R(g, cx + 1, bot - 4, 2, 2, k.hi);                                                          // hai bàn chân
    } else {
      R(g, left - 1, bot - 13, ww + 2, 14, k.ln); R(g, left, bot - 12, ww, 12, k.c);
      quilt(g, left, bot - 12, ww, 12, B.blanket, B.pat);
      R(g, left, bot - 12, ww, 2, k.hi); R(g, left, bot - 10, ww, 1, k.lt); R(g, left, bot - 6, ww, 1, k.dk); R(g, left, bot - 5, ww, 1, k.lt);   // mền gấp đôi
      R(g, left, bot - 1, ww, 1, k.dk);
    }
    if (B.canopy) {                                                       // màn che
      for (const px of [x, x + w - 2]) { R(g, px, y - 22, 2, d + 18, '#c9ced6'); R(g, px, y - 22, 1, d + 18, '#eef0f4'); }
      g.fillStyle = 'rgba(240, 240, 255, 0.28)'; g.fillRect(x + 2, y - 22, w - 4, 6); g.fillRect(x + 2, y - 16, 5, d + 10); g.fillRect(x + w - 7, y - 16, 5, d + 10);
      g.fillStyle = 'rgba(255, 255, 255, 0.35)'; for (let j = y - 14; j < y + d - 8; j += 3) { g.fillRect(x + 3, j, 1, 2); g.fillRect(x + w - 5, j + 1, 1, 2); }   // nếp màn
      R(g, x, y - 23, w, 2, '#c9ced6'); R(g, x, y - 23, w, 1, '#eef0f4');
    }
  }
  const bedSeat = (L, x, y, w) => ({ x: x + Math.floor(w / 2) - (w >= 48 ? 7 : 0), y: y + 4, dir: 'down', lie: true });

  // ---------- Tủ đồ ----------
  const CLOTH = ['#d0473a', '#3a76b8', '#e8c040', '#4f9e6a', '#e8e0d0', '#8a5ab8', '#2b2f3a', '#e59ab8'];
  function clothes(g, x, y, n, seed) {                                     // áo treo trên móc: y = thanh treo
    for (let i = 0; i < n; i++) {
      const c = CLOTH[(i * 3 + seed) % 8], h = 7 + ((i + seed) % 3) * 2, k = ramp(c);
      R(g, x + i * 4 + 1, y, 1, 1, '#8a8f99');                                                        // móc
      R(g, x + i * 4, y + 1, 3, h, c); R(g, x + i * 4, y + 1, 3, 1, k.hi); R(g, x + i * 4 + 2, y + 2, 1, h - 1, k.dk);
      if ((i + seed) % 3 === 0) R(g, x + i * 4 + 1, y + 2, 1, h - 3, k.lt);                           // nẹp áo sơ mi
    }
  }
  function wardrobe(g, L, x, y, w, d, o) {
    if (L === 0) {                                                        // đinh treo đồ trên tường (món treo tường)
      const yy = y + 12;
      g.fillStyle = 'rgba(30, 18, 40, 0.15)'; g.fillRect(x + 3, yy + 2, w - 5, 1);
      R(g, x + 2, yy - 1, w - 4, 3, '#8a6a4a'); R(g, x + 2, yy - 1, w - 4, 1, '#a88a6a');
      for (let i = x + 4; i < x + w - 4; i += 6) R(g, i, yy - 2, 1, 2, '#5b5866');
      clothes(g, x + 3, yy + 2, Math.floor((w - 6) / 4), 1);
      R(g, x + w - 8, yy - 6, 5, 3, '#c8a060'); R(g, x + w - 9, yy - 3, 7, 1, '#a88040');            // nón lá
      return;
    }
    const H = L === 1 ? 26 : L === 2 ? 30 : 34, f = y + 13 - H;            // f = mép trên mặt trước
    if (L === 1) {                                                        // tủ vải khung sắt, dây kéo
      box(g, x + 2, y + 4, w - 4, 9, H, '#8aa0c0', null, { soft: 6 });
      const cx = x + Math.floor(w / 2);
      for (let j = f + 3; j < y + 12; j += 2) R(g, cx, j, 1, 1, '#c9ced6');
      R(g, cx - 1, f + 6, 3, 2, '#e8e8ec');
      R(g, x + 3, f + 1, w - 6, 3, '#7088a8'); for (let i = x + 4; i < x + w - 4; i += 4) R(g, i, f + 2, 1, 1, '#5a6a8a');   // cuộn mái che
      for (const px of [x + 1, x + w - 3]) R(g, px, y - H + 4, 2, H + 9, '#5b5866');                 // khung sắt
      return;
    }
    if (L === 2) {
      const kw = ramp('#9a6a42');
      R(g, x + 2, y + 13, 2, 1, kw.ln); R(g, x + w - 4, y + 13, 2, 1, kw.ln);
      box(g, x + 1, y + 4, w - 2, 9, H, '#9a6a42', null, { grain: 90 });
      for (let k = 1; k < 3; k++) R(g, x + 1 + Math.round(k * (w - 2) / 3), f + 2, 1, H - 4, kw.ln);
      for (let k = 0; k < 3; k++) { const dx = x + 1 + Math.round(k * (w - 2) / 3); R(g, dx + 2, f + 3, Math.round((w - 2) / 3) - 4, H - 8, kw.dk); R(g, dx + 3, f + 4, Math.round((w - 2) / 3) - 6, H - 10, '#8a5c38'); }
      const mx = x + 1 + Math.round((w - 2) / 3) + 3; R(g, mx, f + 5, Math.round((w - 2) / 3) - 6, H - 14, '#bfe6f4'); R(g, mx + 1, f + 6, 1, 6, '#ffffff');   // gương cánh giữa
      for (let k = 0; k < 3; k++) knob(g, x + Math.round((k + 0.5) * (w - 2) / 3) + (k === 0 ? 3 : k === 2 ? -3 : 0), f + Math.floor(H / 2), '#e8c040');
      R(g, x, y + 4 - H - 2, w, 2, kw.ln); R(g, x, y + 4 - H - 2, w, 1, kw.lt);                       // nóc tủ
      return;
    }
    if (L === 3) {                                                        // tủ âm tường kính lùa
      box(g, x, y + 4, w, 9, H, '#e8e4dc');
      R(g, x + 2, f + 1, w - 4, H - 3, '#4a4f5a'); R(g, x + 2, f + 1, w - 4, 1, '#fff4c0');
      for (let r = 0; r < 2; r++) { R(g, x + 2, f + 3 + r * 14, w - 4, 1, '#9aa0aa'); clothes(g, x + 3, f + 3 + r * 14, Math.floor((w - 6) / 4), r * 2); }
      R(g, x + 2, y + 10, w - 4, 2, '#3a3e48'); for (let i = x + 4; i < x + w - 4; i += 5) { R(g, i, y + 10, 3, 2, ['#e5534b', '#f4f4f6', '#2b2226'][Math.floor(i / 5) % 3]); }   // giày
      const hw = Math.floor((w - 4) / 2);
      glass(g, x + 2, f + 1, hw, H - 3, 0.28); glass(g, x + 2 + hw, f + 1, w - 4 - hw, H - 3, 0.18);
      R(g, x + 1 + hw, f + 1, 2, H - 3, '#c9c2b8'); R(g, x + 1 + hw, f + 1, 1, H - 3, '#f4f1ea');
      return;
    }
    box(g, x, y + 4, w, 9, H, '#2b2f3a');                                 // phòng thay đồ đèn led
    R(g, x + 2, f + 1, w - 4, H - 3, '#1a1c22');
    for (let r = 0; r < 3; r++) { g.fillStyle = 'rgba(255, 220, 150, 0.85)'; g.fillRect(x + 2, f + 2 + r * 10, w - 4, 1); g.fillStyle = 'rgba(255, 220, 150, 0.15)'; g.fillRect(x + 2, f + 3 + r * 10, w - 4, 3); }
    clothes(g, x + 3, f + 2, Math.floor((w - 6) / 4), 3); clothes(g, x + 3, f + 12, Math.floor((w - 6) / 4), 5);
    for (let i = x + 3; i < x + w - 6; i += 7) { R(g, i, f + 24, 5, 4, ['#c8a070', '#2b2226', '#e5534b', '#f4f1ea'][Math.floor(i / 7) % 4]); R(g, i + 1, f + 23, 3, 1, '#d8b040'); }   // túi xách
    for (let i = x + 3; i < x + w - 4; i += 5) R(g, i, y + 10, 3, 2, ['#e5534b', '#2b2226', '#f4f4f6'][Math.floor(i / 5) % 3]);
    glare(g, x + 2, f + 1, w - 4, H - 3, 0.1);
  }

  // ---------- Làm mát ----------
  function fanHead(g, cx, cy, L, t) {
    const ring = L === 0 ? '#7a8a80' : '#c9ced6', spin = t * 14;
    disc(g, cx, cy, 6, ramp(ring).ln); disc(g, cx, cy, 5, '#2b2f3a');
    for (let k = 0; k < 3; k++) {                                         // cánh quạt
      const a = k / 3 * Math.PI * 2 + spin;
      for (let r = 1; r <= 4; r++) R(g, Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * 0.9), r > 2 ? 2 : 1, 1, L === 0 ? '#b8c4b8' : '#bfe6f4');
    }
    g.fillStyle = L === 0 ? 'rgba(200, 210, 200, 0.4)' : 'rgba(230, 240, 250, 0.45)';
    for (let k = -4; k <= 4; k += 2) g.fillRect(cx + k, cy - 5 + Math.abs(k) / 2, 1, 10 - Math.abs(k));   // lồng quạt
    disc(g, cx, cy, 1, L === 0 ? '#c9a040' : '#5bb8f0'); R(g, cx - 4, cy - 5, 2, 1, '#ffffff');
    if (L === 0) { R(g, cx + 3, cy + 3, 2, 1, '#a0683a'); R(g, cx - 5, cy + 1, 1, 2, '#a0683a'); }   // rỉ sét
  }
  function fan(g, L, x, y, w, d, o) {
    const t = o.t || 0;
    if (L <= 1) {
      const tall = L === 1, cx = x + 8, hy = tall ? y - 16 : y - 2;
      if (tall) { box(g, x + 3, y + 9, 10, 5, 2, '#3a3e48'); R(g, cx, hy + 6, 1, y + 9 - hy - 6, '#8a8f99'); R(g, cx + 1, hy + 6, 1, y + 9 - hy - 6, '#5b5866'); R(g, x + 9, y + 10, 3, 1, '#5cff7a'); }
      else { box(g, x + 4, y + 9, 8, 4, 3, '#9aa8a0'); R(g, cx, y + 2, 1, 5, '#7a8a80'); for (let i = 0; i < 3; i++) R(g, x + 5 + i * 2, y + 9, 1, 1, '#5b5866'); }
      fanHead(g, cx, hy, L, t);
      return;
    }
    // máy lạnh treo tường (món treo tường: y = mép trên tường)
    const yy = y + 3;
    if (L === 4) {                                                        // âm trần + lọc không khí
      R(g, x + 4, y - 3, w - 8, 5, '#c9ced6'); R(g, x + 5, y - 2, w - 10, 3, '#f4f4f6'); for (let i = x + 7; i < x + w - 7; i += 3) R(g, i, y - 1, 1, 2, '#c9ced6');
      g.fillStyle = 'rgba(30, 18, 40, 0.18)'; g.fillRect(x + 12, y + 32, 8, 2);
      R(g, x + 5, y + 17, 8, 16, ramp('#e8e8ec').ln); R(g, x + 6, y + 18, 6, 14, '#e8e8ec'); R(g, x + 6, y + 18, 6, 1, '#ffffff'); R(g, x + 6, y + 18, 1, 14, '#f4f4f6');
      for (let j = y + 23; j < y + 31; j += 2) R(g, x + 7, j, 4, 1, '#c9ced6');
      R(g, x + 7, y + 20, 4, 1, '#7ad0ff'); R(g, x + 8, y + 20, 1, 1, '#ffffff');
    } else {
      const body = '#f4f4f6', kb = ramp(body);
      g.fillStyle = 'rgba(30, 18, 40, 0.12)'; g.fillRect(x + 4, yy + 10, w - 6, 2);
      R(g, x + 3, yy, w - 6, 10, kb.ln); R(g, x + 4, yy + 1, w - 8, 8, body); R(g, x + 4, yy + 1, w - 8, 1, '#ffffff');
      for (let i = x + 6; i < x + w - 6; i += 2) R(g, i, yy + 2, 1, 1, '#d8dce4');                     // khe hút gió
      R(g, x + 4, yy + 6, w - 8, 3, L === 3 ? '#8a8f99' : '#c9ced6'); R(g, x + 5, yy + 7, w - 10, 1, L === 3 ? '#5b5f6a' : '#9aa0aa');   // cánh đảo gió
      R(g, x + w - 9, yy + 3, 3, 2, '#2b2f3a'); R(g, x + w - 8, yy + 3, 1, 1, L === 3 ? '#5bb8f0' : '#5cff7a');
      if (L === 3) { R(g, x + 6, yy + 3, 6, 1, '#c9a040'); }
      R(g, x + w - 6, yy + 10, 1, 6, '#c9ced6');                                                        // ống nước
    }
    if (o.on) { g.fillStyle = 'rgba(200, 235, 255, 0.5)'; const k = Math.floor(t * 4) % 3; for (let i = 0; i < 3; i++) g.fillRect(x + 6 + i * 8, yy + 12 + ((i + k) % 3) * 2, 4, 1); }
  }

  // ---------- Đèn phòng ngủ (trên tường sau, sát trần) ----------
  function bedLamp(g, L, x, y, w, H, o) {
    const cx = x + Math.floor(w / 2), t = o.t || 0;
    if (L === 0) { R(g, cx, y - 2, 1, 9, '#3a3e48'); R(g, cx - 1, y + 6, 3, 2, '#8a8f99'); disc(g, cx, y + 10, 2, '#fff4c0'); R(g, cx - 1, y + 9, 1, 1, '#ffffff'); g.fillStyle = 'rgba(255, 240, 180, 0.2)'; g.fillRect(cx - 4, y + 7, 9, 7); return; }
    if (L === 1) { R(g, x + 2, y + 6, w - 4, 3, '#c9ced6'); R(g, x + 2, y + 8, w - 4, 1, '#9aa0aa'); R(g, x + 3, y + 5, w - 6, 2, '#f4f8ff'); return; }
    if (L === 2) {
      R(g, cx - 8, y - 1, 16, 3, '#c9c6bd'); R(g, cx - 8, y + 1, 16, 1, '#a8a49a'); R(g, cx - 7, y + 2, 14, 2, '#fffbea');
      R(g, x + w - 7, y + 15, 5, 1, '#8a6a3a'); R(g, x + w - 6, y + 16, 3, 4, '#e8c040'); R(g, x + w - 6, y + 16, 1, 4, '#f4dc80'); R(g, x + w - 5, y + 20, 1, 2, '#8a6a3a');   // đèn tường
      g.fillStyle = 'rgba(255, 220, 150, 0.2)'; g.fillRect(x + w - 9, y + 14, 9, 10);
      return;
    }
    if (L === 3) {                                                        // đèn led đổi màu chạy dọc mép trần
      const hues = ['#ff6ab0', '#7a8aff', '#5ce8ff', '#7aff9a', '#ffd25c'];
      for (let i = 0; i < w; i += 2) { const c = hues[(Math.floor(t * 3) + Math.floor(i / 6)) % hues.length]; R(g, x + i, y + 1, 2, 1, c); g.fillStyle = c + '40'; g.fillRect(x + i, y + 2, 2, 2); }
      return;
    }
    IA.lamp(g, 3, x, y, w, H, o);
  }

  // ---------- Trang trí tường ----------
  function frameShadow(g, x, y, w, h) { g.fillStyle = 'rgba(30, 18, 40, 0.16)'; g.fillRect(x + 1, y + h, w, 1); g.fillRect(x + w, y + 1, 1, h); }
  function wallArt(g, L, x, y, w) {
    const yy = y + 6;
    if (L === 0) {                                                        // lịch bloc
      frameShadow(g, x + 3, yy, 10, 14);
      R(g, x + 3, yy, 10, 14, '#f4f1ea'); R(g, x + 3, yy, 10, 4, '#d0473a'); R(g, x + 4, yy + 1, 8, 1, '#f2b705');
      R(g, x + 5, yy + 6, 6, 4, '#2b2226'); R(g, x + 6, yy + 7, 1, 2, '#f4f1ea'); R(g, x + 9, yy + 7, 1, 2, '#f4f1ea');
      R(g, x + 4, yy + 11, 8, 1, '#c9c2b8'); R(g, x + 3, yy + 13, 10, 1, '#d8d0c0'); R(g, x + 7, yy - 1, 2, 1, '#5b5866');
      return;
    }
    const fw = w - 8, fx = x + 4;
    if (L === 1) {                                                        // poster ban nhạc
      frameShadow(g, fx, yy, fw, 20);
      R(g, fx, yy, fw, 20, '#2b2226'); R(g, fx + 1, yy + 1, fw - 2, 12, '#e5534b'); disc(g, fx + Math.floor(fw / 2), yy + 7, 3, '#f2b705'); disc(g, fx + Math.floor(fw / 2), yy + 7, 1, '#e5534b');
      R(g, fx + 2, yy + 15, fw - 4, 2, '#ffffff'); R(g, fx + 2, yy + 18, Math.floor(fw / 2), 1, '#8a8f99');
      R(g, fx, yy, 1, 1, '#c9ced6'); R(g, fx + fw - 1, yy, 1, 1, '#c9ced6');                             // băng keo
      return;
    }
    if (L === 2) {                                                        // tranh canvas
      frameShadow(g, fx, yy, fw, 18);
      R(g, fx, yy, fw, 18, '#e8e4dc'); R(g, fx + 1, yy + 1, fw - 2, 16, '#5aa0c8'); R(g, fx + 1, yy + 1, fw - 2, 5, '#8fc3e6');
      R(g, fx + 2, yy + 10, fw - 4, 7, '#e8c040'); R(g, fx + 3, yy + 9, fw - 10, 2, '#f4dc80'); disc(g, fx + fw - 6, yy + 5, 2, '#e5534b');
      for (let i = fx + 3; i < fx + fw - 3; i += 4) R(g, i, yy + 12, 2, 1, '#c8a020');
      return;
    }
    if (L === 3) {                                                        // tranh sơn mài
      frameShadow(g, fx, yy, fw, 18);
      R(g, fx, yy, fw, 18, '#1a0e0a'); R(g, fx + 1, yy + 1, fw - 2, 16, '#2b1610'); R(g, fx + 1, yy + 1, fw - 2, 1, '#4a2a1a');
      R(g, fx + 3, yy + 11, fw - 6, 1, '#d8b040'); disc(g, fx + fw - 7, yy + 5, 2, '#c03030');
      for (let i = 0; i < 4; i++) { R(g, fx + 4 + i * 4, yy + 6 + (i % 2), 2, 4, '#d8b040'); R(g, fx + 4 + i * 4, yy + 6 + (i % 2), 1, 1, '#fff0a0'); }   // thuyền, núi
      R(g, fx + 3, yy + 13, 4, 1, '#e8dcc0'); R(g, fx + fw - 9, yy + 14, 5, 1, '#e8dcc0');
      return;
    }
    frameShadow(g, fx - 1, yy - 1, fw + 2, 22);
    R(g, fx - 1, yy - 1, fw + 2, 22, '#d8b040'); R(g, fx - 1, yy - 1, fw + 2, 1, '#f4dc80'); R(g, fx, yy, fw, 20, '#a07828');   // tranh sơn dầu khung vàng
    R(g, fx + 2, yy + 2, fw - 4, 16, '#8fc3e6'); R(g, fx + 2, yy + 2, fw - 4, 4, '#bfe0f4'); R(g, fx + 2, yy + 11, fw - 4, 7, '#4f8a4a');
    R(g, fx + 6, yy + 7, 8, 5, '#6a8aa8'); R(g, fx + 7, yy + 7, 3, 1, '#e8e8ec'); R(g, fx + fw - 9, yy + 4, 3, 3, '#ffe08a');
    for (let i = fx + 3; i < fx + fw - 3; i += 3) R(g, i, yy + 13 + (i % 2), 1, 2, '#6aa860');
  }

  // ---------- Bàn làm việc + ghế (base / over / seat) ----------
  const DESK = ['#c8c0b0', '#a46b43', '#4a4f5a', '#4a2418'];
  function deskBase(g, L, x, y, w) {
    const c = DESK[L], k = ramp(c);
    if (L === 0 || L === 2) {                                             // mặt bàn mỏng chân sắt / chân nâng hạ
      const leg = L === 2 ? '#2b2f3a' : '#8a8f99';
      for (const lx of [x + 3, x + w - 5]) { R(g, lx, y + 2, 2, 11, leg); R(g, lx, y + 2, 1, 11, mix(leg, [255, 246, 220], 0.3)); R(g, lx - 1, y + 12, 4, 1, leg); }
      if (L === 0) { for (let i = 0; i < 6; i++) { R(g, x + 6 + i * 2, y + 4 + i, 1, 1, '#8a8f99'); R(g, x + w - 7 - i * 2, y + 4 + i, 1, 1, '#8a8f99'); } }   // chân gấp chéo
      box(g, x + 1, y + 3, w - 2, 9, 3, c, null, { grain: L === 0 ? 0 : 0 });
      if (L === 2) { R(g, x + w - 8, y + 9, 5, 2, '#2b2f3a'); R(g, x + w - 7, y + 9, 1, 1, '#5cff7a'); R(g, x + 3, y + 3, w - 6, 5, '#3a3e48'); R(g, x + 3, y + 3, w - 6, 1, '#5b5f6a'); }   // tấm lót chuột
      else { R(g, x + 3, y + 2, 3, 3, '#f4f1ea'); R(g, x + 4, y + 2, 1, 1, '#8a4a2a'); }                 // ly cà phê
      return;
    }
    box(g, x + 1, y + 3, w - 2, 9, 10, c, null, { grain: 100 + L });
    const fy = y + 2;
    R(g, x + 3, fy + 2, 12, 6, k.dk); R(g, x + 4, fy + 3, 10, 4, c); R(g, x + 4, fy + 3, 10, 1, k.lt); knob(g, x + 8, fy + 5, '#e8c060');   // ngăn kéo
    if (L === 3) { R(g, x + w - 15, fy + 2, 12, 6, k.dk); R(g, x + w - 14, fy + 3, 10, 4, c); R(g, x + w - 14, fy + 3, 10, 1, k.lt); knob(g, x + w - 10, fy + 5, '#e8c060'); R(g, x + 1, fy + 9, w - 2, 1, '#d8b040'); R(g, x + 4, y - 5, w - 8, 6, '#2b1a14'); R(g, x + 4, y - 5, w - 8, 1, '#5a3a2a'); }   // tấm lót da
    R(g, x + 3, y - 4, 3, 3, L === 3 ? '#f4f1ea' : '#e5534b'); R(g, x + 4, y - 4, 1, 1, '#8a4a2a');      // ly
    if (L === 3) { R(g, x + w - 7, y - 6, 1, 6, '#d8b040'); R(g, x + w - 9, y - 7, 5, 2, '#2b4a3a'); R(g, x + w - 8, y - 5, 3, 1, '#fff4c0'); }   // đèn bàn
  }
  const deskTop = (L, y) => (L === 0 || L === 2) ? y + 9 : y + 2;     // mép dưới đồ đặt trên mặt bàn
  function chair(g, L, cx, y) {                                           // ghế nhìn từ sau lưng (người ngồi quay lên)
    if (L === 0) { box(g, cx - 4, y + 8, 9, 6, 6, '#d0473a'); R(g, cx - 1, y + 4, 3, 2, '#9a2e24'); R(g, cx - 3, y + 14, 1, 1, '#9a2e24'); R(g, cx + 3, y + 14, 1, 1, '#9a2e24'); return; }   // ghế nhựa đẩu
    if (L === 1) {                                                        // ghế gỗ lưng song
      R(g, cx - 5, y + 12, 1, 3, '#5c3820'); R(g, cx + 5, y + 12, 1, 3, '#5c3820');
      box(g, cx - 5, y + 9, 11, 3, 12, '#8a5a3a', null, { grain: 3 });
      for (let i = cx - 3; i < cx + 4; i += 3) R(g, i, y - 1, 1, 8, '#5c3820');
      return;
    }
    if (L === 4) {                                                        // ghế xoay văn phòng (lv-ghe cấp 1): lưng nệm vải
      const c = '#4a5a7a', k = ramp(c);
      R(g, cx, y + 12, 1, 3, '#5b5866'); R(g, cx - 5, y + 14, 11, 1, '#5b5866'); R(g, cx - 5, y + 15, 1, 1, '#14161c'); R(g, cx + 5, y + 15, 1, 1, '#14161c');
      box(g, cx - 5, y + 9, 11, 3, 12, c, null, { soft: 2 });
      R(g, cx - 4, y - 2, 9, 1, k.hi);
      return;
    }
    const c = L === 2 ? '#2b2f3a' : '#3a1e14', k = ramp(c);
    R(g, cx, y + 12, 1, 3, '#5b5866'); R(g, cx - 5, y + 14, 11, 1, '#5b5866'); R(g, cx - 5, y + 15, 1, 1, '#14161c'); R(g, cx + 5, y + 15, 1, 1, '#14161c'); R(g, cx, y + 15, 1, 1, '#14161c');   // chân sao, bánh xe
    R(g, cx - 7, y + 2, 2, 6, k.ln); R(g, cx + 6, y + 2, 2, 6, k.ln);                                   // tay vịn
    box(g, cx - 6, y + 9, 13, 3, L === 2 ? 14 : 17, c);
    if (L === 2) {                                                        // lưng lưới
      for (let j = y - 3; j < y + 10; j += 2) for (let i = cx - 5 + (j % 4 ? 1 : 0); i < cx + 6; i += 2) R(g, i, j, 1, 1, '#3a3e48');
      box(g, cx - 3, y - 4, 7, 2, 4, c, null, true);                    // gối đầu
    } else {
      for (let j = y - 5; j < y + 10; j += 4) for (let i = cx - 4 + ((j - y) % 8 ? 2 : 0); i < cx + 5; i += 4) R(g, i, j, 1, 1, k.ln);   // nút bọc da
      R(g, cx - 4, y - 6, 9, 1, k.hi); R(g, cx - 5, y - 5, 1, 12, k.lt);
    }
  }
  const deskSeat = (L, x, y, w) => ({ x: x + Math.floor(w / 2), y: y + 22, dir: 'up' });
  // Nhà phố (Bước 5): ghế làm việc mua riêng (lv-ghe) thay ghế theo bàn: 1 ghế xoay, 2 ghế lưới công thái học, 3 ghế da
  const deskChair = L => { const h = DTC.state && DTC.state.home, c = h && h.tier >= 2 ? h.lv['lv-ghe'] || 0 : 0; return c ? [L, 4, 2, 3][c] : L; };

  // ---------- Máy tính (trên bàn) ----------
  function computer(g, L, x, y, w, d, o) {
    const top = o.top, on = o.on, t = o.t || 0, cx = x + Math.floor(w / 2);
    const scr = (sx, sy, sw, sh) => {
      R(g, sx - 1, sy - 1, sw + 2, sh + 2, '#14161c'); R(g, sx - 1, sy - 1, sw + 2, 1, '#3a3e48');
      R(g, sx, sy, sw, sh, on ? '#2a4a7a' : '#1a1f2c');
      if (on) { R(g, sx, sy, sw, 1, '#5a7ab0'); for (let i = 1; i < sh - 1; i += 2) R(g, sx + 1, sy + 1 + i, Math.max(1, Math.floor((sw - 2) * (0.4 + 0.5 * hash(i + Math.floor(t * 2))))), 1, i % 4 === 1 ? '#8fd3ff' : '#e8f4ff'); }
      else glare(g, sx, sy, sw, sh, 0.1);
    };
    const keys = (kx, ky, kw) => { R(g, kx, ky, kw, 3, '#3a3e48'); R(g, kx, ky, kw, 1, '#5b5f6a'); for (let i = kx + 1; i < kx + kw - 1; i += 2) R(g, i, ky + 1, 1, 1, '#8a8f99'); };
    if (L <= 1) {                                                         // laptop
      const body = L ? '#c9ced6' : '#5a5e68';
      R(g, cx - 7, top - 3, 14, 3, ramp(body).ln); R(g, cx - 6, top - 3, 12, 2, body); for (let i = cx - 5; i < cx + 5; i += 2) R(g, i, top - 3, 1, 1, ramp(body).dk);
      scr(cx - 6, top - 12, 12, 8);
      if (!L) { R(g, cx + 4, top - 12, 2, 1, '#3a3e48'); R(g, cx - 9, top - 3, 2, 2, '#2b2b33'); R(g, cx - 10, top - 2, 1, 1, '#2b2b33'); }   // vết nứt, dây sạc
      else R(g, cx + 9, top - 3, 2, 3, '#e8e8ec');                                                       // chuột
      return;
    }
    const stand = (sx) => { R(g, sx, top - 5, 2, 3, '#2b2f3a'); R(g, sx - 2, top - 2, 6, 1, '#3a3e48'); };
    if (L === 2) {
      stand(cx - 8); stand(cx + 7); scr(cx - 13, top - 15, 11, 9); scr(cx + 2, top - 15, 11, 9);
      keys(cx - 6, top - 1, 12); R(g, cx + 8, top - 1, 2, 3, '#2b2f3a'); R(g, cx + 8, top - 1, 1, 1, '#e5534b');
      R(g, x + 2, top - 10, 5, 10, '#14161c'); R(g, x + 3, top - 9, 3, 1, '#5cff7a'); R(g, x + 3, top - 7, 3, 1, '#3a3e48');   // thùng máy
      return;
    }
    stand(cx - 14); stand(cx); stand(cx + 13);
    scr(cx - 19, top - 15, 11, 9); scr(cx - 6, top - 16, 12, 10); scr(cx + 8, top - 15, 11, 9);
    keys(cx - 6, top - 1, 12); R(g, cx + 8, top - 1, 2, 3, '#e8e8ec');
    box(g, x + w - 12, top - 4, 10, 5, 5, '#e8e8ec', null, true); R(g, x + w - 10, top - 10, 6, 1, '#f4f4f6'); R(g, x + w - 10, top - 7, 6, 2, '#ffffff'); R(g, x + w - 5, top - 2, 1, 1, '#5cff7a');   // máy in
  }

  // ---------- Chậu cây bậu cửa sổ ----------
  function sill(g, L, x, y, w) {
    const cx = x + Math.floor(w / 2) - 3;
    if (L === 0) { R(g, cx, y - 5, 5, 5, '#c9ced6'); R(g, cx, y - 5, 5, 1, '#eef0f4'); R(g, cx + 4, y - 4, 1, 4, '#9aa0aa'); R(g, cx + 1, y - 9, 1, 4, '#6cc08b'); R(g, cx + 3, y - 10, 1, 5, '#4f9e6a'); R(g, cx + 2, y - 8, 1, 1, '#a8d8a0'); return; }   // lon sữa trồng hành
    const pc = L === 3 ? '#e8e8ec' : '#c86a3a';
    R(g, cx - 2, y - 4, 10, 4, pc); R(g, cx - 2, y - 4, 10, 1, L === 3 ? '#ffffff' : '#e08a5a'); R(g, cx + 7, y - 3, 1, 3, ramp(pc).dk); R(g, cx - 1, y - 1, 8, 1, ramp(pc).dk);
    if (L === 1) leaves(g, cx + 3, y - 7, 9, 4, '#5aa84a', 21);
    else if (L === 2) { for (let i = 0; i < 3; i++) { disc(g, cx + i * 3, y - 6, 2, '#7ab08a'); R(g, cx + i * 3 - 1, y - 7, 1, 1, '#b8e0c0'); R(g, cx + i * 3, y - 5, 1, 1, '#4f7a5a'); } R(g, cx + 7, y - 9, 1, 5, '#4f9e3a'); R(g, cx + 7, y - 10, 1, 1, '#e5534b'); }   // sen đá
    else { R(g, cx + 2, y - 14, 1, 10, '#4f7a3a'); for (let i = 0; i < 4; i++) { R(g, cx + 3 + i, y - 14 + i * 2, 3, 2, '#e8a0d0'); R(g, cx + 4 + i, y - 14 + i * 2, 1, 1, '#ffffff'); R(g, cx + 5 + i, y - 13 + i * 2, 1, 1, '#c070a8'); } R(g, cx - 1, y - 6, 6, 2, '#3f8f3a'); R(g, cx, y - 6, 3, 1, '#6cc08b'); }   // lan hồ điệp
  }

  // ---------- Tủ bếp (kèm bồn rửa, tủ treo trên tường) ----------
  const COUNTER = [null, { body: '#e8e4dc', top: '#cfcac0' }, { body: '#c9a27a', top: '#e8e4dc' }, { body: '#8a5a3a', top: '#5a5e68', stone: true }, { body: '#f4f1ea', top: '#eeeae4', gold: true, stone: true }];
  function counter(g, L, x, y, w) {
    if (L === 0) {                                                        // kệ sắt V lỗ + đồ lặt vặt
      for (const px of [x + 2, x + w - 4]) { R(g, px, y - 18, 2, 32, '#7a8088'); R(g, px, y - 18, 1, 32, '#9aa0aa'); for (let j = y - 16; j < y + 12; j += 3) R(g, px, j, 1, 1, '#4a4f5a'); }
      for (const sy of [y - 16, y - 4, y + 8]) box(g, x + 2, sy, w - 4, 4, 1, '#9aa0aa', null, true);
      R(g, x + 5, y + 3, 7, 5, '#c9ced6'); R(g, x + 5, y + 3, 7, 1, '#eef0f4'); R(g, x + 4, y + 4, 1, 1, '#8a8f99');          // nồi nhôm
      R(g, x + 15, y + 2, 9, 6, '#f4f1ea'); R(g, x + 15, y + 2, 9, 1, '#ffffff'); R(g, x + 17, y + 4, 5, 2, '#e5534b');      // bao gạo
      R(g, x + 6, y - 11, 2, 6, '#c8a040'); R(g, x + 6, y - 12, 2, 1, '#d0473a'); R(g, x + 9, y - 10, 2, 5, '#5a3a22'); R(g, x + 9, y - 11, 2, 1, '#e8c040');   // nước mắm, nước tương
      R(g, x + 15, y - 9, 8, 4, '#e8e8ec'); R(g, x + 16, y - 9, 6, 1, '#ffffff'); R(g, x + 25, y - 8, 3, 3, '#e8c040');     // chồng chén, chanh
      return;
    }
    const C = COUNTER[L], kb = ramp(C.body), kt = ramp(C.top);
    // tủ treo trên tường
    g.fillStyle = 'rgba(30, 18, 40, 0.14)'; g.fillRect(x + 2, y - 23, w - 2, 2);
    R(g, x + 1, y - 38, w - 2, 14, kb.ln); R(g, x + 2, y - 37, w - 4, 12, C.body); R(g, x + 2, y - 37, w - 4, 1, kb.hi);
    if (L === 2) grain(g, x + 2, y - 36, w - 4, 11, C.body, 120);
    for (let i = x + 2 + 16; i < x + w - 2; i += 16) R(g, i, y - 37, 1, 12, kb.ln);
    for (let i = x + 2; i < x + w - 3; i += 16) { R(g, i + 2, y - 35, 12, 8, kb.dk); R(g, i + 3, y - 34, 10, 6, C.body); R(g, i + 3, y - 34, 10, 1, kb.lt); R(g, i + 12, y - 30, 1, 3, C.gold ? '#d8b040' : '#8a8f99'); }
    R(g, x + 1, y - 25, w - 2, 1, kb.ln);
    if (L >= 3) { g.fillStyle = 'rgba(255, 240, 190, 0.5)'; g.fillRect(x + 2, y - 24, w - 4, 1); g.fillStyle = 'rgba(255, 240, 190, 0.12)'; g.fillRect(x + 2, y - 23, w - 4, 10); }   // đèn hắt dưới tủ
    // thân tủ dưới
    box(g, x, y + 4, w, 10, 14, C.top, C.body, { grain: L === 2 ? 121 : 0 });
    if (C.stone) for (let i = 0; i < 16; i++) R(g, x + 2 + Math.floor(hash(i + L) * (w - 4)), y - 9 + Math.floor(hash(i + 5) * 8), 1 + (i % 3 === 0), 1, L === 3 ? '#8a8f99' : '#d8d0c6');
    for (let i = x; i < x + w; i += 16) {                                 // cánh tủ
      R(g, i + 2, y + 2, 12, 10, kb.dk); R(g, i + 3, y + 3, 10, 8, C.body); R(g, i + 3, y + 3, 10, 1, kb.lt); R(g, i + 3, y + 3, 1, 8, kb.lt);
      R(g, i + (i / 16 % 2 ? 4 : 11), y + 5, 1, 3, C.gold ? '#d8b040' : '#8a8f99');
    }
    R(g, x, y + 14, w, 1, mix(C.body, [34, 22, 46], 0.5));                                            // chân đá
    if (C.gold) R(g, x, y + 1, w, 1, '#d8b040');
    // bồn rửa (ô thứ 2) + vòi
    const sx = x + 18;
    R(g, sx, y - 8, 12, 6, '#8a8f99'); R(g, sx + 1, y - 7, 10, 4, '#c9ced6'); R(g, sx + 1, y - 7, 10, 1, '#6a6e78'); R(g, sx + 1, y - 7, 1, 4, '#9aa0aa');
    R(g, sx + 5, y - 5, 2, 1, '#5b5f6a');
    R(g, sx + 5, y - 12, 2, 4, '#9aa0aa'); R(g, sx + 5, y - 12, 5, 1, '#d8dce4'); R(g, sx + 9, y - 12, 1, 2, '#9aa0aa'); R(g, sx + 5, y - 12, 1, 4, '#d8dce4');
    if (w >= 48) { R(g, sx + 14, y - 8, 10, 5, '#e8d8b0'); R(g, sx + 14, y - 8, 10, 1, '#f4ead0'); R(g, sx + 17, y - 7, 4, 2, '#e5534b'); R(g, sx + 22, y - 6, 1, 1, '#6cc08b'); }   // thớt, cà chua
    R(g, x + w - 6, y - 10, 3, 5, '#e8e8ec'); R(g, x + w - 6, y - 10, 3, 1, '#ffffff'); R(g, x + w - 5, y - 12, 1, 2, '#c8a070');   // ống đũa
  }
  const counterTop = (L, y) => L === 0 ? y - 16 : y - 1;
  function stove(g, L, x, y, w, d, o) {
    const top = o.top, t = o.t || 0, fire = o.on;
    const flame = (fx, fy) => { if (!fire) return; const k = Math.floor(t * 10) % 2; R(g, fx - 2, fy - 1, 5, 1, '#5b8aff'); R(g, fx - 1, fy - 2 - k, 3, 2, '#ff9a3a'); R(g, fx, fy - 3 - k, 1, 1, '#ffd25c'); };
    const potOn = (px, py, c) => {                                       // nồi đang nấu + hơi nước
      if (!fire) return;
      R(g, px - 4, py - 5, 9, 5, ramp(c).ln); R(g, px - 3, py - 5, 7, 4, c); R(g, px - 3, py - 5, 7, 1, ramp(c).hi); R(g, px - 5, py - 4, 1, 1, '#2b2226'); R(g, px + 5, py - 4, 1, 1, '#2b2226');
      g.fillStyle = 'rgba(240, 240, 250, 0.5)'; for (let k = 0; k < 2; k++) g.fillRect(px - 1 + k * 2 + Math.round(Math.sin(t * 3 + k) * 1), py - 8 - Math.floor((t * 6 + k * 3) % 5), 1, 2);
    };
    const grate = (fx, fy) => { R(g, fx - 3, fy - 1, 7, 2, '#2b2b33'); R(g, fx - 3, fy - 1, 7, 1, '#5b5866'); R(g, fx, fy - 2, 1, 4, '#2b2b33'); };
    if (L === 0) {                                                        // bếp cồn: kiềng 3 chân + chén cồn
      R(g, x + 5, top - 4, 6, 3, '#8a8f99'); R(g, x + 5, top - 4, 6, 1, '#c9ced6'); R(g, x + 4, top - 7, 1, 7, '#5b5866'); R(g, x + 11, top - 7, 1, 7, '#5b5866'); R(g, x + 4, top - 7, 8, 1, '#5b5866');
      if (fire) { const k = Math.floor(t * 8) % 2; R(g, x + 6, top - 6 - k, 4, 2, 'rgba(110, 150, 255, 0.8)'); R(g, x + 7, top - 7 - k, 2, 1, '#bfe6f4'); }
      R(g, x + 13, top - 6, 2, 6, '#e8e8ec'); R(g, x + 13, top - 6, 2, 1, '#3a76b8'); potOn(x + 8, top - 8, '#c9ced6'); return;
    }
    if (L === 1) { R(g, x + 3, top - 5, 10, 5, '#3a3e48'); R(g, x + 3, top - 5, 10, 1, '#5b5f6a'); R(g, x + 12, top - 4, 3, 4, '#e5534b'); R(g, x + 12, top - 4, 1, 4, '#f28b84'); grate(x + 7, top - 5); flame(x + 7, top - 5); knob(g, x + 4, top - 2, '#c9ced6'); potOn(x + 7, top - 6, '#8a8f99'); return; }   // bếp ga mini + lon ga
    if (L === 2) { R(g, x + 1, top - 10, w - 2, 10, '#14161c'); R(g, x + 2, top - 9, w - 4, 8, '#3a3e48'); R(g, x + 2, top - 9, w - 4, 1, '#5b5f6a'); for (const fx of [x + 9, x + w - 9]) { grate(fx, top - 6); flame(fx, top - 6); } knob(g, x + Math.floor(w / 2) - 1, top - 3, '#c9ced6'); potOn(x + w - 9, top - 7, '#c9ced6'); return; }
    const glassTop = L === 4 ? '#14161c' : '#202634';
    R(g, x, top - 10, w, 10, '#8a8f99'); R(g, x + 1, top - 9, w - 2, 8, glassTop); glare(g, x + 1, top - 9, w - 2, 8, 0.08);
    for (const fx of [x + 9, x + w - 9]) { disc(g, fx, top - 6, 3, fire ? '#c03a2a' : '#4a4f5a'); disc(g, fx, top - 6, 2, glassTop); if (fire) disc(g, fx, top - 6, 1, '#e05a3a'); }
    R(g, x + Math.floor(w / 2) - 3, top - 3, 6, 1, '#5b5f6a'); R(g, x + Math.floor(w / 2) - 2, top - 3, 1, 1, fire ? '#e5534b' : '#5bb8f0');
    potOn(x + w - 9, top - 7, L === 4 ? '#e8e8ec' : '#c9ced6');
    if (L === 4) {                                                        // máy hút mùi kính trên tường
      R(g, x + 4, top - 40, w - 8, 3, '#8a8f99'); g.fillStyle = 'rgba(30, 30, 40, 0.6)'; g.fillRect(x + 2, top - 37, w - 4, 6); R(g, x + 2, top - 37, w - 4, 1, '#c9ced6');
      R(g, x + Math.floor(w / 2) - 3, top - 48, 6, 8, '#9aa0aa'); R(g, x + Math.floor(w / 2) - 3, top - 48, 1, 8, '#c9ced6');
      if (fire) { g.fillStyle = 'rgba(255, 240, 200, 0.35)'; g.fillRect(x + 3, top - 31, w - 6, 2); }
    }
  }
  function kitchenware(g, L, x, y, w, d, o) {
    const top = o.top;
    if (L === 0) { R(g, x + 4, top - 5, 8, 5, '#9aa0aa'); R(g, x + 4, top - 5, 8, 1, '#c9ced6'); R(g, x + 4, top - 5, 1, 5, '#c9ced6'); R(g, x + 6, top - 3, 2, 1, '#6a6e78'); R(g, x + 3, top - 4, 1, 1, '#6a6e78'); R(g, x + 12, top - 4, 1, 1, '#6a6e78'); return; }   // nồi cơm nhôm
    if (L === 1) {                                                        // nồi cơm điện + ấm siêu tốc
      box(g, x + 1, top - 5, 8, 5, 6, '#f4f1ea', null, true); R(g, x + 2, top - 10, 6, 1, '#ffffff'); R(g, x + 3, top - 5, 3, 1, '#e5534b'); R(g, x + 4, top - 4, 1, 1, '#5cff7a');
      R(g, x + 11, top - 7, 4, 7, '#c9ced6'); R(g, x + 11, top - 7, 1, 7, '#eef0f4'); R(g, x + 10, top - 6, 1, 2, '#c9ced6'); R(g, x + 15, top - 6, 1, 3, '#3a3e48');
      return;
    }
    if (L === 2) {                                                        // lò vi sóng + nồi chiên không dầu
      box(g, x + 1, top - 5, 10, 5, 7, '#e8e8ec', null, true); R(g, x + 2, top - 6, 6, 4, '#2b2f3a'); glare(g, x + 2, top - 6, 6, 4, 0.2); R(g, x + 9, top - 6, 1, 1, '#5cff7a'); R(g, x + 9, top - 4, 1, 3, '#8a8f99');
      R(g, x + 12, top - 8, 4, 8, '#14161c'); R(g, x + 12, top - 8, 4, 1, '#3a3e48'); R(g, x + 13, top - 6, 2, 1, '#e8a040'); R(g, x + 12, top - 3, 4, 1, '#3a3e48');
      return;
    }
    if (L === 3) {                                                        // máy nấu tự động + máy rửa chén mini
      R(g, x + 2, top - 8, 6, 8, '#f4f4f6'); R(g, x + 2, top - 8, 6, 1, '#ffffff'); R(g, x + 1, top - 10, 8, 2, '#c9ced6'); R(g, x + 3, top - 4, 4, 2, '#2b2f3a'); R(g, x + 4, top - 4, 1, 1, '#7ad0ff');
      R(g, x + 9, top - 7, 7, 7, '#d8dce4'); R(g, x + 9, top - 7, 7, 1, '#ffffff'); R(g, x + 10, top - 5, 5, 3, '#9aa0aa'); glare(g, x + 10, top - 5, 5, 3, 0.25); R(g, x + 10, top - 1, 2, 1, '#5cff7a');
      return;
    }
    box(g, x + 1, top - 5, 6, 5, 9, '#2b2226', null, true); R(g, x + 2, top - 7, 4, 2, '#8a4a2a'); R(g, x + 2, top - 14, 4, 1, '#5b5866'); R(g, x + 3, top - 4, 2, 2, '#f4f1ea');   // máy pha cà phê
    for (let k = 0; k < 3; k++) { const pw = 7 - k * 2, px = x + 9 + k; R(g, px, top - 2 - k * 3, pw, 3, '#c9ced6'); R(g, px, top - 2 - k * 3, pw, 1, '#eef0f4'); R(g, px - 1, top - 1 - k * 3, 1, 1, '#2b2226'); R(g, px + pw, top - 1 - k * 3, 1, 1, '#2b2226'); }   // bộ nồi chồng
    R(g, x + 11, top - 11, 2, 1, '#2b2226');
  }

  // ---------- Tủ lạnh, nước uống ----------
  function magnets(g, x, y) { R(g, x, y, 2, 2, '#e5534b'); R(g, x + 3, y + 1, 2, 2, '#e8c040'); R(g, x + 1, y + 4, 3, 4, '#f4f1ea'); R(g, x + 2, y + 5, 1, 2, '#8a8f99'); }
  function fridge(g, L, x, y, w) {
    if (L === 0) {                                                        // thùng xốp đựng đá, dán băng keo
      box(g, x + 2, y + 5, 12, 8, 8, '#f4f4f6', '#e8e8ec');
      for (let i = 0; i < 14; i++) R(g, x + 3 + Math.floor(hash(i) * 10), y - 2 + Math.floor(hash(i + 4) * 14), 1, 1, '#dcdcd4');
      R(g, x + 2, y + 1, 12, 1, '#d8d8d0'); R(g, x + 7, y - 3, 2, 12, '#c8a060'); R(g, x + 7, y - 3, 1, 12, '#e0c080');
      R(g, x + 4, y + 7, 5, 2, '#3a76b8'); R(g, x + 3, y + 11, 1, 1, 'rgba(120, 180, 230, 0.6)'); return;
    }
    if (L === 1) { box(g, x + 2, y + 4, 12, 9, 15, '#e8e8ec'); R(g, x + 11, y + 1, 1, 5, '#8a8f99'); R(g, x + 3, y - 1, 10, 1, '#c9ced6'); magnets(g, x + 4, y + 2); return; }
    if (L === 2) {
      box(g, x + 1, y + 4, 14, 9, 32, '#d8dce4');
      const f = y + 13 - 32;
      R(g, x + 1, f + 10, 14, 1, '#8a8f99'); R(g, x + 12, f + 3, 1, 5, '#6a6e78'); R(g, x + 12, f + 13, 1, 8, '#6a6e78');
      magnets(g, x + 3, f + 14); R(g, x + 2, f + 1, 1, 30, '#eef0f4');
      return;
    }
    const body = L === 4 ? '#2b2f3a' : '#c9ced6', kb = ramp(body);
    box(g, x + 1, y + 4, w - 2, 9, 34, body);
    const f = y + 13 - 34, k = Math.floor(w / 2);
    R(g, x + k, f, 1, 34, L === 4 ? '#14161c' : '#8a8f99');
    R(g, x + k - 3, f + 8, 1, 12, '#eef0f4'); R(g, x + k - 3, f + 8, 1, 1, '#ffffff'); R(g, x + k + 2, f + 8, 1, 12, '#eef0f4');
    R(g, x + 2, f + 1, 1, 32, kb.hi); glare(g, x + 2, f, w - 4, 33, 0.08);
    if (L === 4) { R(g, x + 4, f + 6, 9, 7, '#14161c'); R(g, x + 5, f + 7, 7, 5, '#3a5a8a'); R(g, x + 6, f + 8, 4, 1, '#8fd3ff'); R(g, x + 6, f + 10, 2, 1, '#e8c040'); R(g, x + 1, f + 22, w - 2, 1, '#14161c'); }
    else { R(g, x + 4, f + 5, 6, 6, '#8a8f99'); R(g, x + 5, f + 6, 4, 4, '#5bb8f0'); R(g, x + 6, f + 7, 2, 1, '#ffffff'); R(g, x + 6, f + 9, 2, 1, '#bfe6f4'); magnets(g, x + w - 9, f + 5); }   // máy làm đá
  }
  function water(g, L, x, y) {
    if (L === 0) {                                                        // bình 20 lít trên chân sắt
      box(g, x + 4, y + 7, 8, 6, 6, '#8a8f99');
      R(g, x + 4, y - 13, 8, 13, '#3a76b8'); R(g, x + 5, y - 13, 6, 13, '#5bb8f0'); R(g, x + 5, y - 12, 2, 10, '#bfe6f4'); R(g, x + 5, y - 8, 6, 1, '#3a76b8'); R(g, x + 6, y - 15, 4, 2, '#3a76b8'); R(g, x + 7, y - 6, 1, 1, '#ffffff');
      return;
    }
    if (L === 1) { box(g, x + 4, y + 7, 8, 6, 4, '#a46b43', null, { grain: 4 }); box(g, x + 4, y + 2, 8, 6, 14, '#c8a080'); R(g, x + 5, y - 10, 6, 2, '#e0c0a0'); for (let j = y - 5; j < y + 2; j += 3) R(g, x + 4, j, 8, 1, '#3a76b8'); R(g, x + 10, y - 1, 2, 1, '#5b5866'); return; }   // bình sứ lọc nước
    const c = L === 2 ? '#e8e8ec' : '#2b2f3a', k = ramp(c);
    box(g, x + 3, y + 5, 10, 8, 22, c);
    R(g, x + 4, y - 16, 8, 3, '#5bb8f0'); R(g, x + 5, y - 16, 2, 2, '#bfe6f4');                       // bình úp trên
    R(g, x + 5, y - 10, 6, 4, L === 2 ? '#c9ced6' : '#14161c'); R(g, x + 6, y - 9, 1, 1, '#5bb8f0'); R(g, x + 9, y - 9, 1, 1, '#e5534b');
    R(g, x + 6, y - 5, 1, 2, '#8a8f99'); R(g, x + 9, y - 5, 1, 2, '#8a8f99'); R(g, x + 5, y - 2, 6, 1, k.ln);
    R(g, x + 4, y - 16, 1, 25, k.hi);
  }

  // ---------- Bàn ăn (ghế trên vẽ trước, ghế dưới che người ngồi) ----------
  const DINE = [
    { table: '#d0473a', chair: '#3a76b8', stool: true }, { table: '#b08850', chair: '#8a5a3a' }, { table: '#8a5a3a', chair: '#6a4428' },
    { table: '#e8e4dc', chair: '#5a3a2a', leather: true }, { table: '#2b2226', chair: '#e8dcc4', leather: true },
  ];
  function dineChairs(g, L, x, y, w, d, row) {
    const D = DINE[L], n = Math.max(1, Math.round((w - 8) / 14)), kc = ramp(D.chair);
    for (let i = 0; i < n; i++) {
      const cx = x + 4 + Math.round((i + 0.5) * (w - 8) / n);
      if (D.stool) { const sy = row === 'top' ? y + 4 : y + d - 6; box(g, cx - 4, sy, 8, 5, 5, D.chair); R(g, cx - 1, sy - 7, 3, 2, kc.dk); continue; }
      if (row === 'top') {
        box(g, cx - 5, y + 2, 10, 3, 14, D.chair, null, { grain: D.leather ? 0 : 130 + i });
        if (!D.leather) for (let j = y - 9; j < y + 3; j += 3) R(g, cx - 3, j, 7, 1, kc.dk);           // nan lưng ghế
        box(g, cx - 5, y + 5, 10, 6, 4, D.chair, null, { grain: D.leather ? 0 : 140 + i });
        if (D.leather) cushion(g, cx - 4, y, 8, 5, D.chair);
      } else {
        box(g, cx - 5, y + d - 6, 10, 3, 13, D.chair, null, { grain: D.leather ? 0 : 150 + i });
        if (!D.leather) { R(g, cx - 3, y + d - 15, 7, 1, kc.dk); R(g, cx - 3, y + d - 11, 7, 1, kc.dk); }
      }
      if (D.leather) { R(g, cx - 4, row === 'top' ? y - 11 : y + d - 18, 8, 1, kc.hi); R(g, cx, row === 'top' ? y - 7 : y + d - 13, 1, 1, kc.ln); }
    }
  }
  function dish(g, x, y, kind) {                                         // chén, đĩa thức ăn
    if (kind === 'rice') { R(g, x, y, 4, 3, '#c9ced6'); R(g, x, y, 4, 1, '#ffffff'); R(g, x + 1, y, 2, 1, '#f8f6f0'); return; }
    R(g, x - 1, y, 7, 4, '#e8e8ec'); R(g, x - 1, y, 7, 1, '#ffffff');
    if (kind === 'rau') { R(g, x, y + 1, 5, 2, '#4f9e3a'); R(g, x + 1, y + 1, 2, 1, '#6cc08b'); }
    else if (kind === 'ca') { R(g, x, y + 1, 5, 2, '#c88a4a'); R(g, x + 4, y + 1, 1, 1, '#a0683a'); R(g, x + 1, y + 1, 1, 1, '#e8b070'); }
    else { R(g, x, y + 1, 5, 2, '#d0473a'); R(g, x + 1, y + 1, 1, 1, '#e8c040'); }
  }
  function dineBase(g, L, x, y, w, d, o) {
    const D = DINE[L], t = o.t || 0;
    if (D.stool) {                                                        // bàn nhựa đỏ ghế đẩu
      dineChairs(g, L, x, y, w, d, 'top');
      R(g, x + 5, y + 20, 1, 1, ramp(D.table).ln); R(g, x + w - 6, y + 20, 1, 1, ramp(D.table).ln);
      box(g, x + 4, y + 9, w - 8, 12, 10, D.table);
      R(g, x + 6, y + 1, 1, 9, mix(D.table, [255, 246, 220], 0.2));
      dish(g, x + 8, y + 1, 'rau'); dish(g, x + 17, y + 2, 'rice'); R(g, x + 21, y + 1, 3, 1, '#c8a070');
      return;
    }
    dineChairs(g, L, x, y, w, d, 'top');
    const ty0 = y + 15, td = d - 26, kt = ramp(D.table);
    for (const lx of [x + 4, x + w - 6]) { R(g, lx, ty0 + td - 2, 2, 10, kt.ln); R(g, lx, ty0 + td - 2, 1, 10, kt.dk); }
    box(g, x + 2, ty0, w - 4, td, 9, D.table, null, { grain: L >= 3 ? 0 : 160 + L });
    if (L >= 3) for (let i = 0; i < 12; i++) R(g, x + 4 + Math.floor(hash(i + L) * (w - 8)), ty0 - 8 + Math.floor(hash(i + 3) * td), 1 + (i % 4 === 0), 1, L === 3 ? '#c9c2b8' : '#4a4a5a');
    if (L === 2 || L === 3) { R(g, x + 6, ty0 - 9 + Math.floor(td / 2) - 2, w - 12, 4, L === 3 ? '#7a9a6a' : '#e8dcc0'); R(g, x + 6, ty0 - 9 + Math.floor(td / 2) - 2, w - 12, 1, L === 3 ? '#9aba8a' : '#f4ecd8'); }   // khăn trải giữa bàn
    // chén cơm mỗi chỗ, đĩa thức ăn giữa bàn, đũa
    const n = Math.max(2, Math.round((w - 8) / 14));
    for (let i = 0; i < n; i++) {
      const cx = x + 4 + Math.round((i + 0.5) * (w - 8) / n);
      dish(g, cx - 2, ty0 - 8, 'rice'); R(g, cx + 3, ty0 - 8, 1, 3, '#c8a070');
      dish(g, cx - 2, ty0 - 4 + td - 6, 'rice'); R(g, cx + 3, ty0 - 4 + td - 6, 1, 3, '#c8a070');
    }
    const mx = x + Math.floor(w / 2), my = ty0 - 9 + Math.floor(td / 2) - 2;
    dish(g, mx - 9, my, 'ca'); dish(g, mx + 4, my, 'rau');
    R(g, mx - 2, my - 1, 4, 4, '#e5534b'); R(g, mx - 1, my - 2, 2, 1, '#f28b84'); R(g, mx - 2, my - 1, 4, 1, '#f28b84');   // nồi canh
    if (L === 4) { R(g, mx - 6, ty0 - 4 - 9, 12, 1, '#d8b040'); for (let i = 0; i < 12; i += 3) R(g, mx - 6 + i, ty0 - 12, 1, 2, (i + Math.floor(t * 2)) % 6 ? '#bfe6f4' : '#ffffff'); }
  }
  function dineOver(g, L, x, y, w, d) { if (!DINE[L].stool) dineChairs(g, L, x, y, w, d, 'bottom'); }
  function dineSeat(L, x, y, w, d) {
    const n = Math.max(1, Math.round((w - 8) / 14)), cx = x + 4 + Math.round(0.5 * (w - 8) / n);
    return DINE[L].stool ? { x: x + Math.floor(w / 2), y: y + d - 2, dir: 'up' } : { x: cx, y: y + d - 7, dir: 'up' };
  }

  // ---------- Phòng tắm ----------
  function lavabo(g, L, x, y, w) {
    // gương trên tường
    const mx = x + Math.floor(w / 2) - (L === 4 ? 12 : 5), mw = L === 4 ? 24 : 10;
    g.fillStyle = 'rgba(30, 18, 40, 0.15)'; g.fillRect(mx, y - 17, mw + 2, 1);
    R(g, mx - 1, y - 34, mw + 2, 16, L >= 3 ? '#2b2f3a' : L === 2 ? '#a46b43' : '#8a8f99'); R(g, mx, y - 33, mw, 14, '#bfe6f4'); R(g, mx, y - 26, mw, 7, '#a8d4ea');
    R(g, mx + 1, y - 32, 2, 6, '#ffffff'); R(g, mx + 4, y - 32, 1, 3, '#ffffff');
    if (L === 0) { R(g, mx + 6, y - 31, 1, 4, '#8a8f99'); R(g, mx + 7, y - 27, 2, 1, '#8a8f99'); }   // gương nứt
    if (L >= 3) { g.fillStyle = 'rgba(255, 250, 220, 0.7)'; g.fillRect(mx - 1, y - 35, mw + 2, 1); g.fillRect(mx - 1, y - 18, mw + 2, 1); }
    if (L === 2 || L === 4) {
      box(g, x + 1, y + 4, w - 2, 9, 12, L === 4 ? '#e8e4dc' : '#a46b43', L === 4 ? '#8a5a3a' : null, { grain: L === 2 ? 170 : 0 });
      for (let i = x + 1; i < x + w - 2; i += 8) { R(g, i + 2, y + 2, 5, 8, L === 4 ? '#6a4428' : '#7a4a2a'); R(g, i + 4, y + 5, 1, 2, '#d8b040'); }
    } else { R(g, x + 7, y + 1, 2, 11, '#c9ced6'); R(g, x + 7, y + 1, 1, 11, '#eef0f4'); g.fillStyle = 'rgba(30, 18, 40, 0.18)'; g.fillRect(x + 6, y + 12, 5, 1); }
    const bx = L === 2 || L === 4 ? y - 6 : y - 4;
    for (let k = 0; k < (L === 4 ? 2 : 1); k++) {
      const sx = x + (L === 4 ? 4 + k * 16 : 2);
      R(g, sx, bx, 12, 6, '#c9ced6'); R(g, sx + 1, bx + 1, 10, 3, '#eef0f4'); R(g, sx + 2, bx + 2, 8, 2, '#d8e8f0'); R(g, sx + 5, bx + 3, 2, 1, '#8a8f99');
      R(g, sx + 5, bx - 3, 2, 3, '#9aa0aa'); R(g, sx + 5, bx - 3, 1, 3, '#d8dce4');
      if (L === 0) R(g, sx + 8, bx + 1, 1, 4, '#6a6e78');
    }
    R(g, x + 11, bx - 2, 2, 3, '#e8e8ec'); R(g, x + 11, bx - 4, 1, 2, '#5bb8f0'); R(g, x + 12, bx - 4, 1, 2, '#e5534b');   // ly bàn chải
    if (L >= 1) { R(g, x + 1, bx - 1, 3, 2, '#f4ead0'); R(g, x + 1, bx - 1, 3, 1, '#ffffff'); }                               // cục xà bông
  }
  function bath(g, L, x, y, w, d, o) {
    const t = o.t || 0;
    if (L === 0) {                                                        // thau + gáo + xô
      g.fillStyle = 'rgba(30, 18, 40, 0.15)'; g.fillRect(x + 3, y + 12, 12, 1);
      R(g, x + 2, y + 4, 12, 8, '#3a76b8'); R(g, x + 3, y + 5, 10, 6, '#5bb8f0'); R(g, x + 4, y + 6, 4, 1, '#bfe6f4'); R(g, x + 9, y + 8, 2, 1, '#bfe6f4');
      R(g, x + 10, y + 2, 4, 3, '#e5534b'); R(g, x + 10, y + 2, 4, 1, '#f28b84'); R(g, x + 13, y + 1, 3, 1, '#e5534b');
      if (o.on) { g.fillStyle = 'rgba(190, 230, 255, 0.6)'; g.fillRect(x + 6 + Math.floor(t * 4) % 3, y + 3, 1, 2); }
      return;
    }
    const tray = (tx, ty, tw, th) => {                                    // khay tắm gạch nhỏ + lỗ thoát
      R(g, tx, ty, tw, th, '#8a8f99'); R(g, tx + 1, ty + 1, tw - 2, th - 2, '#d8dce4');
      for (let j = ty + 1; j < ty + th - 1; j += 3) R(g, tx + 1, j, tw - 2, 1, '#c4cad2'); for (let i = tx + 1; i < tx + tw - 1; i += 3) R(g, i, ty + 1, 1, th - 2, '#c4cad2');
      disc(g, tx + Math.floor(tw / 2), ty + Math.floor(th / 2) + 1, 1, '#6a6e78');
    };
    if (L <= 2) {                                                         // vòi sen (khay tắm + rèm / kính)
      tray(x + 1, y + 2, w - 2, d - 4);
      R(g, x + 6, y - 30, 2, 26, '#c9ced6'); R(g, x + 6, y - 30, 1, 26, '#eef0f4'); R(g, x + 4, y - 31, 8, 3, '#eef0f4'); R(g, x + 4, y - 29, 8, 1, '#9aa0aa');   // ống sen
      R(g, x + 3, y - 14, 2, 2, '#e5534b'); R(g, x + 9, y - 14, 2, 2, '#3a76b8');                     // van nóng lạnh
      R(g, x + 12, y - 18, 6, 1, '#c9ced6'); R(g, x + 12, y - 20, 2, 2, '#e8a0d0'); R(g, x + 15, y - 21, 2, 3, '#5bb8f0');   // kệ dầu gội
      if (L === 2) { R(g, x + 3, y - 34, 10, 4, '#9aa0aa'); R(g, x + 3, y - 34, 10, 1, '#d8dce4'); }  // sen tắm cây
      if (L === 1) { R(g, x + w - 3, y - 30, 2, d + 26, '#e5534b'); R(g, x + w - 4, y - 30, 1, d + 26, '#f28b84'); for (let j = y - 28; j < y + d - 4; j += 4) R(g, x + w - 3, j, 2, 1, '#c03a2a'); for (let i = 0; i < 4; i++) R(g, x + w - 3, y - 31 + i * 0, 2, 1, '#8a8f99'); }
      else { glass(g, x + w - 3, y - 30, 2, d + 26, 0.5); glass(g, x + 1, y + d - 4, w - 2, 2, 0.5); R(g, x + w - 3, y - 30, 2, 1, '#9aa0aa'); }
      if (o.on) { g.fillStyle = 'rgba(190, 230, 255, 0.6)'; for (let i = 0; i < 6; i++) g.fillRect(x + 4 + i * 3, y - 26 + ((i * 7 + Math.floor(t * 30)) % (d + 20)), 1, 3); g.fillStyle = 'rgba(255, 255, 255, 0.15)'; g.fillRect(x + 1, y - 30, w - 4, d + 26); }
      return;
    }
    // bồn tắm (cấp 4 sục khí)
    box(g, x + 1, y + 4, w - 2, d - 6, 12, '#f4f4f6');
    R(g, x + 3, y - 7, w - 6, d - 10, '#d8dce4');
    R(g, x + 4, y - 6, w - 8, d - 12, '#8fd3ff'); R(g, x + 4, y - 6, w - 8, 1, '#bfe6f4'); R(g, x + 4, y - 6, 1, d - 12, '#a8e0ff');
    g.fillStyle = 'rgba(255, 255, 255, 0.35)'; g.fillRect(x + 6 + Math.round(Math.sin(t) * 2), y - 3, 6, 1); g.fillRect(x + 12 + Math.round(Math.cos(t) * 2), y + 1, 4, 1);
    R(g, x + w - 8, y - 12, 3, 4, '#9aa0aa'); R(g, x + w - 8, y - 12, 5, 1, '#d8dce4');
    R(g, x + 6, y - 9, 6, 3, '#f4f1ea'); R(g, x + 6, y - 9, 6, 1, '#ffffff');                          // gối tựa
    if (L === 4) { for (let i = 0; i < 9; i++) disc(g, x + 6 + Math.floor(hash(i + Math.floor(t * 3)) * (w - 14)), y - 4 + Math.floor(hash(i + 9) * (d - 16)), 1, '#ffffff'); R(g, x + w - 5, y + 1, 2, 2, '#5bb8f0'); R(g, x + 3, y - 1, 1, 4, '#d8b040'); }
    if (o.on) { g.fillStyle = 'rgba(240, 240, 250, 0.4)'; for (let k = 0; k < 3; k++) g.fillRect(x + 8 + k * 6, y - 10 - Math.floor((t * 5 + k * 2) % 6), 1, 2); }   // hơi nước
  }
  function toilet(g, L, x, y) {
    if (L === 0) { R(g, x + 3, y + 3, 10, 10, '#d8dce4'); R(g, x + 3, y + 3, 10, 1, '#eef0f4'); R(g, x + 5, y + 4, 6, 7, '#eef0f4'); R(g, x + 6, y + 6, 4, 4, '#c9ced6'); R(g, x + 7, y + 8, 2, 2, '#8a8f99'); R(g, x + 1, y + 2, 3, 4, '#3a76b8'); R(g, x + 1, y + 2, 3, 1, '#5bb8f0'); return; }  // xí xổm + xô
    const c = '#f4f4f6', k = ramp(c), fr = '#dfe2ea';
    g.fillStyle = 'rgba(30, 18, 40, 0.16)'; g.fillRect(x + 5, y + 13, 9, 1);
    if (L === 1) { box(g, x + 3, y + 3, 10, 3, 9, c, fr); R(g, x + 11, y - 5, 2, 1, '#9aa0aa'); }    // két nước + cần gạt
    else { box(g, x + 3, y + 3, 10, 4, 6, c, fr); R(g, x + 7, y - 2, 3, 1, '#c9ced6'); }              // nút xả
    // bồn hình bầu dục: viền, nắp ngồi, lòng bồn có nước
    const rows = [[2, 8], [1, 10], [1, 10], [1, 10], [1, 10], [2, 8], [3, 6]];
    rows.forEach(([o, w2], j) => R(g, x + 2 + o, y + 6 + j, w2 + 2, 1, k.ln));
    rows.forEach(([o, w2], j) => { if (j < 6) R(g, x + 3 + o, y + 6 + j, w2, 1, j === 0 ? '#ffffff' : c); });
    R(g, x + 5, y + 8, 6, 3, L >= 4 ? '#bfe6f4' : '#d8e8f0'); R(g, x + 6, y + 8, 4, 1, k.dk); R(g, x + 6, y + 10, 2, 1, '#ffffff');
    if (L >= 3) { R(g, x + 12, y + 6, 2, 4, '#3a3e48'); R(g, x + 12, y + 6, 1, 1, '#5cff7a'); R(g, x + 12, y + 8, 1, 1, '#5bb8f0'); }
    if (L === 4) { R(g, x + 4, y - 4, 8, 3, '#eef0f4'); g.fillStyle = 'rgba(120, 200, 255, 0.5)'; g.fillRect(x + 4, y + 13, 8, 1); }
    R(g, x, y + 4, 2, 3, '#f4f1ea'); R(g, x, y + 4, 2, 1, '#ffffff');                                 // cuộn giấy
  }
  function washer(g, L, x, y, w, d, o) {
    const t = o.t || 0;
    const one = (bx, front) => {
      box(g, bx + 1, y + 3, 14, 10, 14, '#f4f4f6');
      R(g, bx + 2, y - 11, 12, 1, '#ffffff');
      if (front) {
        R(g, bx + 2, y + 1, 12, 2, '#d8dce4'); R(g, bx + 3, y + 1, 3, 1, '#5bb8f0'); R(g, bx + 11, y + 1, 2, 1, '#8a8f99');
        disc(g, bx + 8, y + 7, 4, '#8a8f99'); disc(g, bx + 8, y + 7, 3, '#5a7a9a'); disc(g, bx + 8, y + 7, 2, '#7aa0c0');
        R(g, bx + 6 + Math.floor(t * 4) % 3, y + 6, 2, 1, '#bfe6f4'); R(g, bx + 6, y + 5, 1, 1, '#ffffff');
      } else { R(g, bx + 3, y - 10, 10, 8, '#d8dce4'); R(g, bx + 4, y - 9, 8, 1, '#ffffff'); disc(g, bx + 8, y - 6, 2, '#bfe6f4'); R(g, bx + 3, y + 4, 4, 2, '#3a3e48'); R(g, bx + 11, y + 4, 2, 1, '#5bb8f0'); }
    };
    if (L === 1) one(x, false);
    else if (L === 2) one(x, true);
    else { one(x, true); one(x + 16, true); R(g, x + 26, y + 1, 4, 1, '#e5534b'); }
    R(g, x + 3, y - 15, 4, 3, '#5bb8f0'); R(g, x + 3, y - 15, 4, 1, '#bfe6f4');                       // chai nước giặt
  }

  // ---------- Sàn phòng tắm, mặt tường bếp / phòng tắm ----------
  function wcFloor(g, tier, x0, y0, W, H) {
    if (tier < 1) {                                                       // xi măng loang
      R(g, x0, y0, W, H, '#9a9a92');
      for (let i = 0; i < W * H / 40; i++) R(g, x0 + Math.floor(hash(i) * W), y0 + Math.floor(hash(i + 7) * H), 2, 1, i % 3 ? '#8a8a82' : '#a8a8a0');
      R(g, x0 + Math.floor(W / 2) - 2, y0 + H - 12, 4, 3, '#5a5e68');
      return;
    }
    R(g, x0, y0, W, H, '#b8c8d4');                                       // gạch mosaic
    for (let y = 0; y < H; y += 6) for (let x = 0; x < W; x += 6) R(g, x0 + x, y0 + y, 5, 5, hash(x * 3 + y) > 0.75 ? '#a8d0e8' : '#e6eef4');
    R(g, x0 + Math.floor(W / 2) - 2, y0 + H - 12, 4, 3, '#8a8f99');
  }
  // Sàn từng phòng theo cấp món sàn (pk-san, ng-san, bep-san, wc-san). Cấp 0 – 3 phòng ngủ giống phòng khách.
  function roomFloor(g, room, L, x0, y0, W, H) {
    if (room === 'wc') {
      if (L <= 1) { wcFloor(g, L, x0, y0, W, H); return; }
      if (L === 2) {                                                      // gạch nhám chống trơn
        R(g, x0, y0, W, H, '#9a968e');
        for (let y = 0; y < H; y += 8) for (let x = 0; x < W; x += 8) { R(g, x0 + x, y0 + y, 7, 7, hash(x + y * 5) > 0.7 ? '#c2beb4' : '#b8b4ac'); R(g, x0 + x, y0 + y, 7, 1, '#ccc8c0'); for (let k = 0; k < 3; k++) R(g, x0 + x + 1 + Math.floor(hash(x * 7 + y + k) * 5), y0 + y + 2 + Math.floor(hash(x + y * 3 + k) * 4), 1, 1, '#a8a49a'); }
      } else if (L === 3) {                                               // đá cuội
        R(g, x0, y0, W, H, '#6a6458');
        for (let y = 2; y < H; y += 5) for (let x = 2 + (y % 2) * 2; x < W; x += 5) {
          const r = 2 + (hash(x + y * 9) > 0.6 ? 1 : 0), c = ['#a8a090', '#8a8470', '#c4bcaa', '#9a9282'][Math.floor(hash(x * 3 + y) * 4)];
          disc(g, x0 + x, y0 + y, r, mix(c, [52, 36, 74], 0.25)); disc(g, x0 + x, y0 + y - 1, r - 1, c); R(g, x0 + x - 1, y0 + y - r + 1, 1, 1, '#e0d8c8');
        }
      } else { IA.floor(g, 4, x0, y0, W, H); g.fillStyle = 'rgba(255, 210, 170, 0.1)'; g.fillRect(x0, y0, W, H); for (let x = 16; x < W; x += 32) R(g, x0 + x, y0, 1, H, '#d8d0c8'); }   // cẩm thạch sưởi
      R(g, x0 + Math.floor(W / 2) - 2, y0 + H - 12, 4, 3, '#8a8f99'); R(g, x0 + Math.floor(W / 2) - 1, y0 + H - 11, 2, 1, '#5b5f6a');   // lỗ thoát nước
      return;
    }
    if (room === 'bep' && L >= 1) {
      if (L === 1) {                                                      // gạch men chống trơn: mặt nhám lấm tấm
        IA.floor(g, 1, x0, y0, W, H);
        for (let i = 0; i < W * H / 14; i++) R(g, x0 + Math.floor(hash(i + 3) * W), y0 + Math.floor(hash(i + 91) * H), 1, 1, '#d4d0c6');
      } else if (L === 2) {                                               // gạch giả gỗ: tấm dài, ron xám
        R(g, x0, y0, W, H, '#8a7a6a');
        for (let y = 0, row = 0; y < H; y += 8, row++) for (let x = -((row * 16) % 32); x < W; x += 32) {
          const xa = Math.max(0, x), xb = Math.min(W, x + 31), c = ['#b0784a', '#a46c40', '#ba8458'][(row + Math.floor(x / 32) + 9) % 3];
          if (xb <= xa) continue;
          R(g, x0 + xa, y0 + y, xb - xa, 7, c); R(g, x0 + xa, y0 + y, xb - xa, 1, mix(c, [255, 236, 190], 0.2));
          IA.grain(g, x0 + xa, y0 + y + 1, xb - xa, 6, c, row * 17 + x);
        }
      } else if (L === 3) {                                               // gạch bông mới: hoa văn xanh trắng
        R(g, x0, y0, W, H, '#c9ced6');
        const N = '#2e4a7a', Y = '#e8b040';
        for (let y = 0; y < H; y += 16) for (let x = 0; x < W; x += 16) {
          const X = x0 + x, Yy = y0 + y;
          R(g, X, Yy, 15, 15, '#eef0f2');
          for (const [cx, cy] of [[0, 0], [11, 0], [0, 11], [11, 11]]) { R(g, X + cx, Yy + cy, 4, 4, N); R(g, X + (cx ? cx : 3), Yy + (cy ? cy : 3), 1, 1, '#eef0f2'); }   // 4 góc ghép thành hoa tròn
          R(g, X + 7, Yy + 3, 1, 9, N); R(g, X + 3, Yy + 7, 9, 1, N); R(g, X + 6, Yy + 6, 3, 3, N); R(g, X + 7, Yy + 7, 1, 1, Y);
          R(g, X + 5, Yy + 4, 1, 1, N); R(g, X + 9, Yy + 4, 1, 1, N); R(g, X + 5, Yy + 10, 1, 1, N); R(g, X + 9, Yy + 10, 1, 1, N);
          R(g, X, Yy, 15, 1, '#ffffff');
        }
      } else {                                                            // đá granite đen bóng
        R(g, x0, y0, W, H, '#16181c');
        for (let y = 0; y < H; y += 32) for (let x = 0; x < W; x += 32) {
          R(g, x0 + x, y0 + y, 31, 31, '#2a2c32');
          for (let i = 0; i < 40; i++) R(g, x0 + x + Math.floor(hash(x + y + i) * 31), y0 + y + Math.floor(hash(x * 3 + y + i * 7) * 31), 1, 1, i % 5 === 0 ? '#c9ced6' : i % 2 ? '#4a4e58' : '#3a3e46');
          g.fillStyle = 'rgba(255, 255, 255, 0.06)'; for (let i = 0; i < 31; i++) { const xx = x + 20 - i; if (xx >= x && xx + 3 < x + 31) g.fillRect(x0 + xx, y0 + y + i, 3, 1); }
        }
      }
      return;
    }
    if (room === 'ng' && L === 4) {                                       // thảm lông cừu trải kín
      R(g, x0, y0, W, H, '#ddd3c2');
      for (let i = 0; i < W * H / 3; i++) R(g, x0 + Math.floor(hash(i) * W), y0 + Math.floor(hash(i + 57) * H), 1, 1, i % 3 === 0 ? '#ece4d6' : i % 3 === 1 ? '#cfc4b0' : '#e6ddce');
      g.fillStyle = 'rgba(255, 250, 235, 0.25)'; for (let y = 6; y < H; y += 14) for (let x = 0; x < W; x += 2) g.fillRect(x0 + x, y0 + y + Math.round(Math.sin(x / 7 + y) * 2), 2, 1);
      return;
    }
    IA.floor(g, L, x0, y0, W, H);
  }
  function wallFace(g, kind, tier, x, y, w, h) {
    if (kind === 'bep') {
      if (tier >= 1) { const ty0 = y + h - 18; R(g, x, ty0, w, 14, '#f4f4f6'); for (let i = x; i < x + w; i += 6) R(g, i, ty0, 1, 14, '#d8dce4'); for (let j = ty0; j < ty0 + 14; j += 5) R(g, x, j, w, 1, '#d8dce4'); }
      else for (let i = 0; i < 4; i++) R(g, x + 4 + Math.floor(hash(i + 40) * (w - 20)), y + h - 26 + Math.floor(hash(i) * 6), 10, 8, 'rgba(60, 50, 40, 0.18)');   // muội than
    } else if (kind === 'wc') {
      if (tier >= 1) { R(g, x, y, w, h, '#dceaf2'); for (let i = x; i < x + w; i += 8) R(g, i, y, 1, h, '#bcd0dc'); for (let j = y; j < y + h; j += 8) R(g, x, j, w, 1, '#bcd0dc'); }
      else { R(g, x, y, w, h, '#a8a8a0'); for (let i = 0; i < 4; i++) R(g, x + Math.floor(hash(i + 70) * (w - 8)), y + Math.floor(hash(i + 71) * (h - 10)), 6, 8, 'rgba(70, 90, 60, 0.3)'); }
    }
  }

  Object.assign(IA.ART, {
    'ng-giuong': { draw: (g, L, x, y, w, d, o) => { bedBase(g, L, x, y, w, d); bedOver(g, L, x, y, w, d, o); }, base: (g, L, x, y, w, d) => bedBase(g, L, x, y, w, d), over: bedOver, seat: bedSeat, h: [0, 3, 16, 16, 22] },
    'ng-tu':     { draw: wardrobe, h: [0, 26, 30, 34, 34], wallBox: [[8, 24]] },
    'ng-mat':    { draw: fan, h: [12, 22, 0, 0, 0], wallBox: [null, null, [2, 16], [2, 16], [-4, 34]] },
    'ng-den':    { draw: bedLamp, wall: true, wallBox: [[-3, 14], [3, 8], [-2, 24], [0, 3], [-3, 22]] },
    'ng-tranh':  { draw: (g, L, x, y, w) => wallArt(g, L, x, y, w), wall: true, wallBox: [[4, 18], [5, 22], [5, 20], [5, 20], [4, 24]] },
    'lv-ban':    { draw: (g, L, x, y, w, d) => { deskBase(g, L, x, y, w); chair(g, deskChair(L), x + Math.floor(w / 2), y + 16); }, base: (g, L, x, y, w) => deskBase(g, L, x, y, w), over: (g, L, x, y, w) => chair(g, deskChair(L), x + Math.floor(w / 2), y + 16), seat: deskSeat, h: [4, 12, 4, 12], top: deskTop },
    'lv-may':    { draw: computer, h: [12, 12, 15, 16] },
    'v-chau':    { draw: (g, L, x, y, w) => sill(g, L, x, y, w), h: [10, 8, 10, 14] },
    'bep-tu':    { draw: (g, L, x, y, w) => counter(g, L, x, y, w), h: [20, 14, 14, 14, 14], top: counterTop },
    'bep-nau':   { draw: stove, h: [6, 8, 8, 8, 8] },
    'bep-do':    { draw: kitchenware, h: [6, 8, 8, 8, 10] },
    'bep-lanh':  { draw: (g, L, x, y, w) => fridge(g, L, x, y, w), h: [10, 15, 32, 34, 34] },
    'bep-nuoc':  { draw: (g, L, x, y) => water(g, L, x, y), h: [16, 16, 22, 22] },
    'bep-an':    { draw: (g, L, x, y, w, d, o) => { dineBase(g, L, x, y, w, d, o); dineOver(g, L, x, y, w, d); }, base: dineBase, over: dineOver, seat: dineSeat, h: [10, 14, 14, 14, 14] },
    'wc-lav':    { draw: (g, L, x, y, w) => lavabo(g, L, x, y, w), h: [34, 34, 34, 34, 34] },
    'wc-tam':    { draw: bath, h: [2, 34, 34, 12, 12] },
    'wc-bon':    { draw: (g, L, x, y) => toilet(g, L, x, y), h: [0, 9, 6, 6, 8] },
    'wc-giat':   { draw: washer, h: [0, 14, 14, 14] },
  });
  Object.assign(IA, { wcFloor, roomFloor, wallFace, deskTop, counterTop, fan, chair });
})();
