// Hình đồ phòng ngủ, góc làm việc, bếp, phòng tắm nhìn từ trên xuống (xéo 3/4). Cùng cách vẽ với js/gfx/inside-art.js
// (khối hộp mặt trên + mặt trước, 5 tông viền theo màu), thêm vào DTC.InsideArt.ART.
//   Món có người nằm / ngồi (giường, bàn làm việc, bàn ăn) có base / over / seat như sofa.
//   Món kind 'on' (bếp nấu, đồ bếp, máy tính) vẽ trên mặt món chủ: o.top = mép dưới chỗ đặt (điểm), o.on = đang dùng.
//   Thêm: sàn phòng tắm (wcFloor), mặt tường bếp / phòng tắm (wallFace), chậu cây bậu cửa sổ (sill).
(function () {
  const IA = DTC.InsideArt, { R, hash, mix, box, disc, ramp, glass, leaves } = IA;

  // ---------- Giường ----------
  const BED = [
    { sheet: '#d8c48a', blanket: '#6d8fc0', mat: true },                  // chiếu trải sàn
    { sheet: '#e8e4dc', blanket: '#e59ab8', low: true },                  // nệm bông ép
    { sheet: '#f0ece4', blanket: '#5aa0c8', wood: '#8a5a3a' },            // giường gỗ
    { sheet: '#f6f2ea', blanket: '#c9b28a', wood: '#b08850' },            // gỗ sồi lớn
    { sheet: '#f4f4f6', blanket: '#8a8fa8', wood: '#4a4f5a', canopy: true }, // chỉnh điện, màn che
  ];
  function pillow(g, x, y, w) { box(g, x, y + 3, w, 5, 2, '#fbf8f2', null, true); R(g, x + 1, y + 2, w - 2, 1, '#ffffff'); }
  function bedBase(g, L, x, y, w, d) {
    const B = BED[L];
    if (B.mat) {                                                          // chiếu cói trải sàn
      R(g, x + 2, y + 3, w - 4, d - 5, '#b89a5a'); R(g, x + 3, y + 4, w - 6, d - 7, B.sheet);
      for (let j = y + 6; j < y + d - 3; j += 3) R(g, x + 3, j, w - 6, 1, '#c8b070');
      pillow(g, x + 6, y + 4, w - 12);
      return;
    }
    if (B.low) {
      box(g, x + 2, y + 6, w - 4, d - 8, 4, B.sheet);
      pillow(g, x + 5, y + 4, w - 10);
      return;
    }
    box(g, x + 1, y + 6, w - 2, d - 8, 6, B.wood);                        // khung giường
    box(g, x, y + 2, w, 4, L === 4 ? 12 : 16, B.wood);                    // đầu giường sát tường
    if (L === 3) for (let i = x + 4; i < x + w - 4; i += 5) R(g, i, y - 12, 2, 12, ramp(B.wood).dk);
    if (L === 4) { R(g, x + 3, y - 8, w - 6, 1, '#7ad0ff'); R(g, x + w - 7, y + 3, 4, 2, '#2b2f3a'); R(g, x + w - 6, y + 3, 1, 1, '#5cff7a'); }
    box(g, x + 3, y + 6, w - 6, d - 10, 3, B.sheet, null, true);          // nệm
    if (w >= 48) { pillow(g, x + 5, y + 3, Math.floor((w - 12) / 2)); pillow(g, x + 7 + Math.floor((w - 12) / 2), y + 3, Math.floor((w - 12) / 2)); }
    else pillow(g, x + 6, y + 3, w - 12);
  }
  function bedOver(g, L, x, y, w, d, o) {
    const B = BED[L], k = ramp(B.blanket), top = y + 14, left = x + (B.mat ? 3 : B.low ? 2 : 3), ww = w - (B.mat ? 6 : B.low ? 4 : 6);
    const bot = y + d - (B.mat ? 3 : B.low ? 3 : 5) - (B.mat ? 0 : B.low ? 4 : 3);
    if (o.lying) {
      R(g, left - 1, top - 1, ww + 2, bot - top + 2, k.ln); R(g, left, top, ww, bot - top, k.c); R(g, left, top, ww, 2, k.lt);
      R(g, left + 4, top + 5, ww - 8, 1, k.dk); R(g, left + Math.floor(ww / 2) - 3, top + 3, 6, 6, k.lt);            // dáng người dưới mền
    } else {
      R(g, left - 1, bot - 13, ww + 2, 14, k.ln); R(g, left, bot - 12, ww, 12, k.c); R(g, left, bot - 12, ww, 2, k.hi); R(g, left, bot - 6, ww, 1, k.dk);  // mền gấp cuối giường
    }
    if (B.canopy) {                                                       // màn che
      for (const px of [x, x + w - 2]) { R(g, px, y - 22, 2, d + 22 - 4, '#c9ced6'); R(g, px, y - 22, 1, d + 18, '#eef0f4'); }
      g.fillStyle = 'rgba(240, 240, 255, 0.28)'; g.fillRect(x + 2, y - 22, w - 4, 6); g.fillRect(x + 2, y - 16, 5, d + 10); g.fillRect(x + w - 7, y - 16, 5, d + 10);
      R(g, x, y - 23, w, 2, '#c9ced6');
    }
  }
  const bedSeat = (L, x, y, w) => ({ x: x + Math.floor(w / 2) - (w >= 48 ? 7 : 0), y: y + 4, dir: 'down', lie: true });

  // ---------- Tủ đồ ----------
  function clothes(g, x, y, n, seed) { for (let i = 0; i < n; i++) { const c = ['#d0473a', '#3a76b8', '#e8c040', '#4f9e6a', '#e8e0d0', '#8a5ab8'][(i + seed) % 6]; R(g, x + i * 4, y, 3, 8 + ((i + seed) % 3) * 2, c); R(g, x + i * 4, y, 3, 1, mix(c, [255, 240, 220], 0.4)); } }
  function wardrobe(g, L, x, y, w, d, o) {
    if (L === 0) {                                                        // đinh treo đồ trên tường (món treo tường)
      const yy = y + 12;
      R(g, x + 2, yy, w - 4, 1, '#8a7a6a');
      for (let i = x + 4; i < x + w - 4; i += 6) R(g, i, yy - 1, 1, 2, '#5b5866');
      clothes(g, x + 3, yy + 1, Math.floor((w - 6) / 4), 1);
      return;
    }
    const H = L === 1 ? 26 : L === 2 ? 30 : 34;
    if (L === 1) {
      box(g, x + 2, y + 4, w - 4, 9, H, '#8aa0c0');
      R(g, x + Math.floor(w / 2), y + 13 - H + 9, 1, H - 2, '#5a6a8a');
      for (let i = x + 4; i < x + w - 4; i += 4) R(g, i, y + 13 - H + 3, 1, 4, '#7088a8');
      return;
    }
    if (L === 2) {
      box(g, x + 1, y + 4, w - 2, 9, H, '#9a6a42');
      const f = y + 13 - H + 9;
      for (let k = 1; k < 3; k++) R(g, x + 1 + Math.round(k * (w - 2) / 3), f, 1, H - 1, '#6a4428');
      for (let k = 0; k < 3; k++) R(g, x + 1 + Math.round((k + 0.5) * (w - 2) / 3), f + 12, 1, 3, '#e8c040');
      return;
    }
    if (L === 3) {                                                        // tủ âm tường kính lùa
      box(g, x, y + 4, w, 9, H, '#e8e4dc');
      const f = y + 13 - H + 9;
      R(g, x + 2, f + 1, w - 4, H - 4, '#4a4f5a');
      for (let r = 0; r < 2; r++) clothes(g, x + 3, f + 2 + r * 14, Math.floor((w - 6) / 4), r * 2);
      glass(g, x + 2, f + 1, Math.floor((w - 4) / 2), H - 4, 0.3); glass(g, x + 2 + Math.floor((w - 4) / 2), f + 1, Math.ceil((w - 4) / 2), H - 4, 0.2);
      return;
    }
    box(g, x, y + 4, w, 9, H, '#2b2f3a');                                 // phòng thay đồ đèn led
    const f = y + 13 - H + 9;
    R(g, x + 2, f + 1, w - 4, H - 4, '#1a1c22');
    for (let r = 0; r < 3; r++) { g.fillStyle = 'rgba(255, 220, 150, 0.8)'; g.fillRect(x + 2, f + 2 + r * 10, w - 4, 1); }
    clothes(g, x + 3, f + 3, Math.floor((w - 6) / 4), 3); clothes(g, x + 3, f + 13, Math.floor((w - 6) / 4), 5);
    for (let i = x + 3; i < x + w - 4; i += 5) { R(g, i, f + 27, 3, 2, ['#e5534b', '#2b2226', '#f4f4f6'][i % 3]); }
  }

  // ---------- Làm mát ----------
  function fan(g, L, x, y, w, d, o) {
    const t = o.t || 0, spin = Math.floor(t * 12) % 2;
    if (L <= 1) {
      const tall = L === 1, cx = x + 8, hy = tall ? y - 16 : y - 2;
      if (tall) { box(g, x + 4, y + 9, 8, 5, 2, '#3a3e48'); R(g, cx, hy + 6, 1, y + 9 - hy - 6, '#8a8f99'); }
      else box(g, x + 4, y + 9, 8, 4, 3, L === 0 ? '#9aa8a0' : '#3a3e48');
      disc(g, cx, hy, 6, L === 0 ? '#7a8a80' : '#c9ced6'); disc(g, cx, hy, 5, '#2b2f3a');
      for (let k = 0; k < 3; k++) { const a = (k / 3 + (spin ? 0.17 : 0)) * Math.PI * 2; R(g, Math.round(cx + Math.cos(a) * 3) - 1, Math.round(hy + Math.sin(a) * 3) - 1, 2, 2, L === 0 ? '#c8d0c8' : '#e6f6fa'); }
      disc(g, cx, hy, 1, '#5b5866');
      for (let k = -5; k <= 5; k += 2) R(g, cx + k, hy - 5, 1, 10, 'rgba(255, 255, 255, 0.25)');
      return;
    }
    // máy lạnh treo tường (món treo tường: y = mép trên tường)
    const yy = y + 3;
    if (L === 4) {                                                        // âm trần + lọc không khí
      R(g, x + 4, y - 3, w - 8, 5, '#c9ced6'); R(g, x + 5, y - 2, w - 10, 3, '#f4f4f6'); for (let i = x + 7; i < x + w - 7; i += 3) R(g, i, y - 1, 1, 2, '#c9ced6');
      R(g, x + 6, y + 18, 6, 14, '#e8e8ec'); R(g, x + 6, y + 18, 6, 1, '#ffffff'); R(g, x + 7, y + 20, 4, 1, '#7ad0ff');
    } else {
      R(g, x + 3, yy, w - 6, 10, ramp('#f4f4f6').ln); R(g, x + 4, yy + 1, w - 8, 8, '#f4f4f6'); R(g, x + 4, yy + 1, w - 8, 1, '#ffffff');
      R(g, x + 5, yy + 6, w - 10, 2, L === 3 ? '#8a8f99' : '#c9ced6');
      R(g, x + w - 8, yy + 3, 2, 1, L === 3 ? '#5bb8f0' : '#5cff7a');
    }
    if (o.on) { g.fillStyle = 'rgba(200, 235, 255, 0.5)'; const k = Math.floor(t * 4) % 3; for (let i = 0; i < 3; i++) g.fillRect(x + 6 + i * 8, yy + 12 + ((i + k) % 3) * 2, 4, 1); }
  }

  // ---------- Đèn phòng ngủ (trên tường sau, sát trần) ----------
  function bedLamp(g, L, x, y, w, H, o) {
    const cx = x + Math.floor(w / 2), t = o.t || 0;
    if (L === 0) { R(g, cx, y - 2, 1, 10, '#3a3e48'); disc(g, cx, y + 10, 2, '#fff4c0'); R(g, cx - 1, y + 7, 3, 1, '#8a8f99'); return; }
    if (L === 1) { R(g, x + 2, y + 6, w - 4, 3, '#c9ced6'); R(g, x + 3, y + 5, w - 6, 2, '#f4f8ff'); return; }
    if (L === 2) { R(g, cx - 8, y - 1, 16, 3, '#c9c6bd'); R(g, cx - 7, y + 2, 14, 2, '#fffbea'); R(g, x + w - 6, y + 18, 3, 3, '#e8c040'); R(g, x + w - 6, y + 21, 3, 1, '#8a6a3a'); return; }
    if (L === 3) {                                                        // đèn led đổi màu chạy dọc mép trần
      const hues = ['#ff6ab0', '#7a8aff', '#5ce8ff', '#7aff9a', '#ffd25c'];
      for (let i = 0; i < w; i += 2) R(g, x + i, y + 1, 2, 1, hues[(Math.floor(t * 3) + Math.floor(i / 6)) % hues.length]);
      return;
    }
    IA.lamp(g, 3, x, y, w, H, o);
  }

  // ---------- Trang trí tường ----------
  function wallArt(g, L, x, y, w) {
    const yy = y + 6;
    if (L === 0) { R(g, x + 3, yy, 10, 14, '#f4f1ea'); R(g, x + 3, yy, 10, 3, '#d0473a'); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) R(g, x + 4 + c * 2, yy + 5 + r * 3, 1, 1, '#8a8f99'); R(g, x + 7, yy - 1, 2, 1, '#5b5866'); return; }
    const fw = w - 8, fx = x + 4;
    if (L === 1) { R(g, fx, yy, fw, 20, '#2b2226'); R(g, fx + 1, yy + 1, fw - 2, 12, '#e5534b'); R(g, fx + 4, yy + 4, fw - 8, 6, '#f2b705'); R(g, fx + 2, yy + 15, fw - 4, 2, '#ffffff'); R(g, fx + 2, yy + 18, Math.floor(fw / 2), 1, '#8a8f99'); return; }
    if (L === 2) { R(g, fx, yy, fw, 18, '#e8e4dc'); R(g, fx + 1, yy + 1, fw - 2, 16, '#5aa0c8'); R(g, fx + 3, yy + 8, fw - 10, 8, '#e8c040'); R(g, fx + fw - 9, yy + 3, 6, 6, '#e5534b'); return; }
    if (L === 3) { R(g, fx, yy, fw, 18, '#1a0e0a'); R(g, fx + 1, yy + 1, fw - 2, 16, '#2b1610'); R(g, fx + 3, yy + 10, fw - 6, 1, '#d8b040'); disc(g, fx + fw - 7, yy + 5, 2, '#c03030'); for (let i = 0; i < 4; i++) R(g, fx + 4 + i * 4, yy + 6 + (i % 2), 2, 4, '#d8b040'); return; }
    R(g, fx - 1, yy - 1, fw + 2, 22, '#d8b040'); R(g, fx, yy, fw, 20, '#a07828');                    // tranh sơn dầu khung vàng
    R(g, fx + 2, yy + 2, fw - 4, 16, '#8fc3e6'); R(g, fx + 2, yy + 11, fw - 4, 7, '#4f8a4a'); R(g, fx + 6, yy + 7, 8, 5, '#6a8aa8'); R(g, fx + fw - 9, yy + 4, 3, 3, '#ffe08a');
  }

  // ---------- Bàn làm việc + ghế (base / over / seat) ----------
  const DESK = ['#c8c0b0', '#a46b43', '#4a4f5a', '#4a2418'];
  function deskBase(g, L, x, y, w) {
    const c = DESK[L];
    if (L === 0 || L === 2) {                                             // mặt bàn mỏng chân sắt / chân nâng hạ
      for (const lx of [x + 3, x + w - 5]) { R(g, lx, y + 2, 2, 11, L === 2 ? '#2b2f3a' : '#8a8f99'); }
      box(g, x + 1, y + 3, w - 2, 9, 3, c);
      if (L === 2) { R(g, x + w - 8, y + 9, 5, 2, '#2b2f3a'); R(g, x + w - 7, y + 9, 1, 1, '#5cff7a'); }
    } else {
      box(g, x + 1, y + 3, w - 2, 9, 10, c);
      R(g, x + 3, y + 5, 8, 1, ramp(c).ln); R(g, x + 6, y + 7, 2, 1, '#e8c040');
      if (L === 3) { for (let i = x + 14; i < x + w - 4; i += 6) R(g, i, y + 6, 4, 4, ramp(c).dk); }
    }
  }
  const deskTop = (L, y) => (L === 0 || L === 2) ? y + 9 : y + 2;     // mép dưới đồ đặt trên mặt bàn
  function chair(g, L, cx, y) {                                           // ghế nhìn từ sau lưng (người ngồi quay lên)
    if (L === 0) { box(g, cx - 4, y + 8, 9, 6, 6, '#d0473a'); return; }  // ghế nhựa đẩu
    if (L === 1) { box(g, cx - 5, y + 9, 11, 3, 12, '#8a5a3a'); return; }
    const c = L === 2 ? '#2b2f3a' : '#3a1e14';
    R(g, cx, y + 12, 1, 3, '#5b5866'); R(g, cx - 4, y + 14, 9, 1, '#5b5866');
    box(g, cx - 6, y + 9, 13, 3, L === 2 ? 14 : 17, c);
    if (L === 3) R(g, cx - 4, y - 6, 9, 1, ramp(c).hi);
  }
  const deskSeat = (L, x, y, w) => ({ x: x + Math.floor(w / 2), y: y + 22, dir: 'up' });

  // ---------- Máy tính (trên bàn) ----------
  function computer(g, L, x, y, w, d, o) {
    const top = o.top, on = o.on, t = o.t || 0, cx = x + Math.floor(w / 2);
    const scr = (sx, sy, sw, sh) => {
      R(g, sx - 1, sy - 1, sw + 2, sh + 2, '#14161c'); R(g, sx, sy, sw, sh, on ? '#2a4a7a' : '#202634');
      if (on) for (let i = 0; i < sh - 2; i += 2) R(g, sx + 1, sy + 1 + i, Math.max(1, Math.floor((sw - 2) * (0.4 + 0.5 * hash(i + Math.floor(t * 2))))), 1, i % 4 ? '#8fd3ff' : '#e8f4ff');
    };
    if (L <= 1) {                                                         // laptop
      R(g, cx - 7, top - 2, 14, 2, L ? '#c9ced6' : '#5a5e68'); R(g, cx - 6, top - 2, 12, 1, L ? '#eef0f4' : '#7a7e88');
      scr(cx - 6, top - 11, 12, 8);
      if (!L) R(g, cx + 4, top - 11, 2, 1, '#3a3e48');
      return;
    }
    if (L === 2) { scr(cx - 13, top - 14, 11, 9); scr(cx + 2, top - 14, 11, 9); R(g, cx - 8, top - 4, 2, 3, '#2b2f3a'); R(g, cx + 7, top - 4, 2, 3, '#2b2f3a'); R(g, cx - 6, top - 1, 12, 1, '#3a3e48'); return; }
    scr(cx - 19, top - 14, 11, 9); scr(cx - 6, top - 15, 12, 10); scr(cx + 8, top - 14, 11, 9);
    R(g, cx - 5, top - 1, 10, 1, '#3a3e48');
    box(g, x + w - 12, top - 4, 10, 5, 5, '#e8e8ec', null, true); R(g, x + w - 10, top - 7, 6, 1, '#f4f4f6');      // máy in
  }

  // ---------- Chậu cây bậu cửa sổ ----------
  function sill(g, L, x, y, w) {
    const cx = x + Math.floor(w / 2) - 3;
    if (L === 0) { R(g, cx, y - 5, 5, 5, '#c9ced6'); R(g, cx, y - 5, 5, 1, '#eef0f4'); R(g, cx + 1, y - 9, 1, 4, '#6cc08b'); R(g, cx + 3, y - 10, 1, 5, '#4f9e6a'); return; }
    R(g, cx - 2, y - 4, 10, 4, L === 3 ? '#e8e8ec' : '#c86a3a'); R(g, cx - 2, y - 4, 10, 1, L === 3 ? '#ffffff' : '#e08a5a');
    if (L === 1) leaves(g, cx + 3, y - 7, 9, 4, '#5aa84a', 21);
    else if (L === 2) { for (let i = 0; i < 3; i++) { disc(g, cx + i * 3, y - 6, 2, '#7ab08a'); R(g, cx + i * 3, y - 8, 1, 1, '#b8e0c0'); } R(g, cx + 7, y - 9, 1, 5, '#4f9e3a'); }
    else { R(g, cx + 2, y - 14, 1, 10, '#4f7a3a'); for (let i = 0; i < 4; i++) { R(g, cx + 3 + i, y - 14 + i * 2, 3, 2, '#e8a0d0'); R(g, cx + 4 + i, y - 14 + i * 2, 1, 1, '#ffffff'); } R(g, cx - 1, y - 6, 6, 2, '#3f8f3a'); }
  }

  // ---------- Tủ bếp (kèm bồn rửa, tủ treo trên tường) ----------
  const COUNTER = [null, { body: '#e8e4dc', top: '#cfcac0' }, { body: '#c9a27a', top: '#e8e4dc' }, { body: '#8a5a3a', top: '#5a5e68' }, { body: '#f4f1ea', top: '#eeeae4', gold: true }];
  function counter(g, L, x, y, w) {
    if (L === 0) {                                                        // kệ sắt V lỗ
      for (const px of [x + 2, x + w - 4]) { R(g, px, y - 18, 2, 32, '#7a8088'); for (let j = y - 16; j < y + 12; j += 3) R(g, px, j, 1, 1, '#4a4f5a'); }
      for (const sy of [y - 16, y - 4, y + 8]) box(g, x + 2, sy, w - 4, 4, 1, '#9aa0aa', null, true);
      R(g, x + 6, y + 4, 6, 4, '#c9ced6'); R(g, x + 15, y + 5, 7, 3, '#e5534b'); R(g, x + 8, y - 8, 4, 4, '#e8c040'); R(g, x + 16, y - 7, 6, 3, '#f4f1ea');
      return;
    }
    const C = COUNTER[L];
    // tủ treo trên tường
    R(g, x + 1, y - 38, w - 2, 14, ramp(C.body).ln); R(g, x + 2, y - 37, w - 4, 12, C.body); R(g, x + 2, y - 37, w - 4, 1, ramp(C.body).hi);
    for (let i = x + 2 + 16; i < x + w - 2; i += 16) R(g, i, y - 37, 1, 12, ramp(C.body).dk);
    for (let i = x + 2; i < x + w - 4; i += 16) R(g, i + 12, y - 30, 1, 3, C.gold ? '#d8b040' : '#8a8f99');
    box(g, x, y + 4, w, 10, 14, C.top, C.body);
    for (let i = x + 16; i < x + w; i += 16) R(g, i, y + 1, 1, 13, ramp(C.body).dk);
    for (let i = x; i < x + w - 4; i += 16) R(g, i + 8, y + 4, 2, 1, C.gold ? '#d8b040' : '#8a8f99');
    if (C.gold) R(g, x, y + 13, w, 1, '#d8b040');
    if (L === 3 || L === 4) for (let i = 0; i < 10; i++) R(g, x + 2 + Math.floor(hash(i + L) * (w - 4)), y - 9 + Math.floor(hash(i + 5) * 8), 1, 1, L === 3 ? '#8a8f99' : '#c9c2b8');
    // bồn rửa (ô thứ 2)
    const sx = x + 18;
    R(g, sx, y - 8, 12, 6, '#8a8f99'); R(g, sx + 1, y - 7, 10, 4, '#c9ced6'); R(g, sx + 1, y - 7, 10, 1, '#6a6e78');
    R(g, sx + 5, y - 12, 2, 4, '#9aa0aa'); R(g, sx + 5, y - 12, 4, 1, '#c9ced6');
  }
  const counterTop = (L, y) => L === 0 ? y - 16 : y - 1;
  function stove(g, L, x, y, w, d, o) {
    const top = o.top, t = o.t || 0, fire = o.on;
    const flame = (fx, fy) => { if (!fire) return; const k = Math.floor(t * 10) % 2; R(g, fx - 1, fy - 2 - k, 3, 2, '#ff9a3a'); R(g, fx, fy - 3 - k, 1, 1, '#ffd25c'); R(g, fx - 2, fy - 1, 5, 1, '#5b8aff'); };
    if (L === 0) { R(g, x + 5, top - 4, 6, 4, '#c9ced6'); R(g, x + 5, top - 4, 6, 1, '#eef0f4'); flame(x + 8, top - 4); return; }
    if (L === 1) { box(g, x + 2, top - 1, 12, 7, 3, '#3a3e48', null, true); R(g, x + 6, top - 7, 4, 2, '#5b5866'); flame(x + 8, top - 6); R(g, x + 12, top - 3, 2, 2, '#e5534b'); return; }
    if (L === 2) { box(g, x + 2, top - 1, w - 4, 8, 3, '#3a3e48', null, true); for (const fx of [x + 9, x + w - 9]) { R(g, fx - 3, top - 7, 7, 2, '#5b5866'); flame(fx, top - 6); } return; }
    const glassTop = L === 4 ? '#14161c' : '#202634';
    box(g, x + 1, top - 1, w - 2, 9, 1, glassTop, null, true);
    for (const fx of [x + 9, x + w - 9]) { disc(g, fx, top - 6, 3, fire ? '#c03a2a' : '#4a4f5a'); disc(g, fx, top - 6, 2, glassTop); }
    if (L === 4) {                                                        // máy hút mùi kính trên tường
      R(g, x + 4, top - 40, w - 8, 3, '#8a8f99'); g.fillStyle = 'rgba(30, 30, 40, 0.6)'; g.fillRect(x + 2, top - 37, w - 4, 6); R(g, x + 2, top - 37, w - 4, 1, '#c9ced6');
      R(g, x + Math.floor(w / 2) - 3, top - 48, 6, 8, '#9aa0aa');
    }
  }
  function kitchenware(g, L, x, y, w, d, o) {
    const top = o.top;
    if (L === 0) { R(g, x + 4, top - 5, 8, 5, '#9aa0aa'); R(g, x + 4, top - 5, 8, 1, '#c9ced6'); R(g, x + 6, top - 3, 2, 1, '#6a6e78'); R(g, x + 3, top - 4, 1, 1, '#6a6e78'); return; }
    if (L === 1) { box(g, x + 2, top - 1, 7, 5, 6, '#f4f1ea', null, true); R(g, x + 4, top - 4, 2, 1, '#e5534b'); R(g, x + 11, top - 6, 3, 6, '#c9ced6'); R(g, x + 10, top - 5, 1, 2, '#c9ced6'); return; }
    if (L === 2) { box(g, x + 1, top - 1, 14, 6, 7, '#2b2f3a', null, true); R(g, x + 2, top - 6, 8, 4, '#3a4458'); R(g, x + 11, top - 6, 3, 1, '#5cff7a'); return; }
    if (L === 3) { box(g, x + 2, top - 1, 7, 5, 6, '#3a3e48', null, true); R(g, x + 3, top - 5, 2, 1, '#7ad0ff'); R(g, x + 1, top + 4, 14, 9, '#c9ced6'); R(g, x + 2, top + 5, 12, 1, '#eef0f4'); R(g, x + 6, top + 8, 4, 1, '#5bb8f0'); return; }
    box(g, x + 1, top - 1, 6, 5, 9, '#2b2226', null, true); R(g, x + 2, top - 7, 4, 2, '#8a4a2a');                   // máy pha cà phê
    R(g, x + 9, top - 4, 6, 4, '#d8dce4'); R(g, x + 9, top - 4, 6, 1, '#ffffff'); R(g, x + 8, top - 3, 1, 1, '#2b2226');
  }

  // ---------- Tủ lạnh, nước uống ----------
  function fridge(g, L, x, y, w) {
    if (L === 0) { box(g, x + 2, y + 5, 12, 8, 10, '#f4f4f6'); R(g, x + 3, y + 5 - 10, 10, 1, '#d8dce4'); R(g, x + 5, y + 7, 6, 2, '#5bb8f0'); return; }
    if (L === 1) { box(g, x + 2, y + 4, 12, 9, 15, '#e8e8ec'); R(g, x + 11, y + 13 - 15 + 11, 1, 5, '#8a8f99'); return; }
    if (L === 2) { box(g, x + 1, y + 4, 14, 9, 32, '#d8dce4'); R(g, x + 1, y + 13 - 32 + 9 + 9, 14, 1, '#8a8f99'); R(g, x + 12, y - 8, 1, 4, '#6a6e78'); R(g, x + 12, y + 2, 1, 6, '#6a6e78'); R(g, x + 4, y - 12, 3, 3, '#e5534b'); return; }
    box(g, x + 1, y + 4, w - 2, 9, 34, L === 4 ? '#2b2f3a' : '#c9ced6');
    const f = y + 13 - 34 + 9, k = Math.floor(w / 2);
    R(g, x + k, f, 1, 34, L === 4 ? '#14161c' : '#8a8f99');
    R(g, x + k - 3, f + 8, 1, 10, '#eef0f4'); R(g, x + k + 2, f + 8, 1, 10, '#eef0f4');
    if (L === 4) { R(g, x + 4, f + 6, 8, 6, '#3a5a8a'); R(g, x + 5, f + 7, 5, 1, '#8fd3ff'); R(g, x + 1, f + 22, w - 2, 1, '#14161c'); }
    else { R(g, x + 4, f + 5, 5, 3, '#5bb8f0'); R(g, x + 5, f + 6, 3, 1, '#ffffff'); }
  }
  function water(g, L, x, y) {
    if (L === 0) { box(g, x + 4, y + 7, 8, 6, 6, '#8a8f99'); R(g, x + 4, y - 13, 8, 13, '#5bb8f0'); R(g, x + 5, y - 12, 2, 10, '#bfe6f4'); R(g, x + 6, y - 14, 4, 1, '#3a76b8'); return; }
    if (L === 1) { box(g, x + 4, y + 7, 8, 6, 4, '#a46b43'); box(g, x + 4, y + 2, 8, 6, 14, '#c8a080'); R(g, x + 5, y - 10, 6, 2, '#e0c0a0'); R(g, x + 10, y - 1, 2, 1, '#5b5866'); return; }
    const c = L === 2 ? '#e8e8ec' : '#2b2f3a';
    box(g, x + 3, y + 5, 10, 8, 22, c);
    R(g, x + 5, y - 10, 6, 4, L === 2 ? '#c9ced6' : '#14161c'); R(g, x + 6, y - 9, 1, 1, '#5bb8f0'); if (L === 3) R(g, x + 9, y - 9, 1, 1, '#e5534b');
    R(g, x + 6, y - 4, 4, 1, '#8a8f99');
  }

  // ---------- Bàn ăn (ghế trên vẽ trước, ghế dưới che người ngồi) ----------
  const DINE = [
    { table: '#d0473a', chair: '#3a76b8', stool: true }, { table: '#b08850', chair: '#8a5a3a' }, { table: '#8a5a3a', chair: '#6a4428' },
    { table: '#e8e4dc', chair: '#5a3a2a', leather: true }, { table: '#2b2226', chair: '#e8dcc4', leather: true },
  ];
  function dineChairs(g, L, x, y, w, d, row) {
    const D = DINE[L], n = Math.max(1, Math.round((w - 8) / 14));
    for (let i = 0; i < n; i++) {
      const cx = x + 4 + Math.round((i + 0.5) * (w - 8) / n);
      if (D.stool) { box(g, cx - 4, row === 'top' ? y + 4 : y + d - 6, 8, 5, 5, D.chair); continue; }
      if (row === 'top') { box(g, cx - 5, y + 2, 10, 3, 14, D.chair); box(g, cx - 5, y + 5, 10, 6, 4, D.chair); }
      else box(g, cx - 5, y + d - 6, 10, 3, 13, D.chair);
      if (D.leather) R(g, cx - 4, row === 'top' ? y - 11 : y + d - 18, 8, 1, ramp(D.chair).hi);
    }
  }
  function dineBase(g, L, x, y, w, d, o) {
    const D = DINE[L], t = o.t || 0;
    if (D.stool) {                                                        // bàn nhựa đỏ ghế đẩu
      dineChairs(g, L, x, y, w, d, 'top');
      box(g, x + 4, y + 9, w - 8, 12, 10, D.table);
      R(g, x + 8, y + 1, 6, 3, '#f4f1ea'); R(g, x + 17, y + 2, 5, 2, '#e8c040');
      return;
    }
    dineChairs(g, L, x, y, w, d, 'top');
    const ty0 = y + 15, td = d - 26;
    for (const lx of [x + 4, x + w - 6]) R(g, lx, ty0 + td - 2, 2, 10, ramp(D.table).ln);
    box(g, x + 2, ty0, w - 4, td, 9, D.table);
    if (L >= 3) for (let i = 0; i < 8; i++) R(g, x + 4 + Math.floor(hash(i + L) * (w - 8)), ty0 - 8 + Math.floor(hash(i + 3) * td), 1, 1, L === 3 ? '#c9c2b8' : '#4a4a5a');
    // chén đũa, nồi cơm
    const n = Math.max(2, Math.round((w - 8) / 14));
    for (let i = 0; i < n; i++) { const cx = x + 4 + Math.round((i + 0.5) * (w - 8) / n); R(g, cx - 2, ty0 - 8, 4, 2, '#f4f4f6'); R(g, cx - 2, ty0 - 2 + td - 6, 4, 2, '#f4f4f6'); }
    R(g, x + Math.floor(w / 2) - 3, ty0 - 6 + Math.floor(td / 2) - 3, 6, 4, '#e5534b'); R(g, x + Math.floor(w / 2) - 2, ty0 - 6 + Math.floor(td / 2) - 4, 4, 1, '#f28b84');
    if (L === 4) { R(g, x + Math.floor(w / 2) - 6, ty0 - 4, 12, 1, '#d8b040'); for (let i = 0; i < 12; i += 3) R(g, x + Math.floor(w / 2) - 6 + i, ty0 - 3, 1, 2, (i + Math.floor(t * 2)) % 6 ? '#bfe6f4' : '#ffffff'); }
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
    R(g, mx - 1, y - 34, mw + 2, 16, L >= 3 ? '#2b2f3a' : '#8a8f99'); R(g, mx, y - 33, mw, 14, '#bfe6f4'); R(g, mx + 1, y - 32, 2, 6, '#ffffff');
    if (L === 0) { R(g, mx + 4, y - 31, 1, 4, '#8a8f99'); R(g, mx + 5, y - 27, 2, 1, '#8a8f99'); }
    if (L >= 3) { g.fillStyle = 'rgba(255, 250, 220, 0.7)'; g.fillRect(mx - 1, y - 35, mw + 2, 1); g.fillRect(mx - 1, y - 18, mw + 2, 1); }
    if (L === 2 || L === 4) box(g, x + 1, y + 4, w - 2, 9, 12, L === 4 ? '#e8e4dc' : '#a46b43', L === 4 ? '#8a5a3a' : null);
    else { R(g, x + 7, y + 1, 2, 11, '#c9ced6'); }
    const bx = L === 2 || L === 4 ? y - 6 : y - 4;
    for (let k = 0; k < (L === 4 ? 2 : 1); k++) {
      const sx = x + (L === 4 ? 4 + k * 16 : 2);
      R(g, sx, bx, 12, 6, '#c9ced6'); R(g, sx + 1, bx + 1, 10, 3, '#eef0f4'); R(g, sx + 4, bx + 2, 4, 1, '#bfe6f4'); R(g, sx + 5, bx - 3, 2, 3, '#9aa0aa');
      if (L === 0) R(g, sx + 8, bx + 1, 1, 4, '#6a6e78');
    }
  }
  function bath(g, L, x, y, w, d, o) {
    const t = o.t || 0;
    if (L === 0) {                                                        // thau + gáo
      R(g, x + 2, y + 4, 12, 8, '#3a76b8'); R(g, x + 3, y + 5, 10, 6, '#5bb8f0'); R(g, x + 4, y + 6, 4, 1, '#bfe6f4');
      R(g, x + 10, y + 2, 4, 3, '#e5534b'); R(g, x + 13, y + 1, 3, 1, '#e5534b');
      return;
    }
    if (L <= 2) {                                                         // vòi sen (khay tắm + rèm / kính)
      R(g, x + 1, y + 2, w - 2, d - 4, '#8a8f99'); R(g, x + 2, y + 3, w - 4, d - 6, '#d8dce4');
      R(g, x + Math.floor(w / 2) - 1, y + Math.floor(d / 2), 3, 2, '#6a6e78');
      R(g, x + 6, y - 30, 2, 26, '#c9ced6'); R(g, x + 4, y - 31, 8, 3, '#eef0f4');                       // ống sen
      if (L === 2) { R(g, x + 3, y - 34, 4, 26, '#c9ced6'); R(g, x + 3, y - 34, 10, 4, '#9aa0aa'); }
      if (L === 1) { R(g, x + w - 3, y - 30, 2, d + 26, '#e5534b'); R(g, x + w - 4, y - 30, 1, d + 26, '#f28b84'); for (let j = y - 28; j < y + d - 4; j += 4) R(g, x + w - 3, j, 2, 1, '#c03a2a'); }
      else { glass(g, x + w - 3, y - 30, 2, d + 26, 0.5); glass(g, x + 1, y + d - 4, w - 2, 2, 0.5); }
      if (o.on) { g.fillStyle = 'rgba(190, 230, 255, 0.6)'; for (let i = 0; i < 6; i++) g.fillRect(x + 4 + i * 3, y - 26 + ((i * 7 + Math.floor(t * 30)) % (d + 20)), 1, 3); }
      return;
    }
    box(g, x + 1, y + 4, w - 2, d - 6, 12, '#f4f4f6');                   // bồn tắm
    R(g, x + 4, y - 6, w - 8, d - 12, '#8fd3ff'); R(g, x + 4, y - 6, w - 8, 1, '#bfe6f4');
    R(g, x + w - 8, y - 12, 3, 4, '#9aa0aa'); R(g, x + w - 8, y - 12, 5, 1, '#c9ced6');
    if (L === 4) for (let i = 0; i < 6; i++) disc(g, x + 6 + Math.floor(hash(i + Math.floor(t * 3)) * (w - 14)), y - 4 + Math.floor(hash(i + 9) * (d - 16)), 1, '#ffffff');
  }
  function toilet(g, L, x, y) {
    if (L === 0) { R(g, x + 3, y + 3, 10, 10, '#d8dce4'); R(g, x + 5, y + 4, 6, 7, '#eef0f4'); R(g, x + 7, y + 8, 2, 2, '#8a8f99'); R(g, x + 1, y + 2, 3, 4, '#3a76b8'); return; }  // xí xổm + xô
    const c = '#f4f4f6';
    if (L === 1) box(g, x + 3, y + 3, 10, 3, 9, c);                       // két nước
    else box(g, x + 3, y + 3, 10, 4, 6, c);
    R(g, x + 3, y + 6, 10, 7, ramp(c).ln); R(g, x + 4, y + 6, 8, 6, c); R(g, x + 5, y + 7, 6, 4, L >= 4 ? '#bfe6f4' : '#e0e6ee');
    if (L >= 3) { R(g, x + 12, y + 6, 2, 3, '#3a3e48'); R(g, x + 12, y + 6, 1, 1, '#5cff7a'); }
    if (L === 4) { R(g, x + 4, y - 4, 8, 3, '#eef0f4'); g.fillStyle = 'rgba(120, 200, 255, 0.5)'; g.fillRect(x + 4, y + 12, 8, 1); }
  }
  function washer(g, L, x, y, w, d, o) {
    const t = o.t || 0;
    const one = (bx, front) => {
      box(g, bx + 1, y + 3, 14, 10, 14, '#f4f4f6');
      if (front) { disc(g, bx + 8, y + 4, 4, '#8a8f99'); disc(g, bx + 8, y + 4, 3, '#5a7a9a'); R(g, bx + 6 + Math.floor(t * 4) % 3, y + 3, 2, 1, '#bfe6f4'); }
      else { R(g, bx + 3, y - 10, 10, 8, '#d8dce4'); R(g, bx + 4, y - 9, 8, 1, '#ffffff'); R(g, bx + 3, y + 4, 4, 2, '#3a3e48'); }
      R(g, bx + 11, y + 4, 2, 1, '#5bb8f0');
    };
    if (L === 1) one(x, false);
    else if (L === 2) one(x, true);
    else { one(x, true); one(x + 16, true); R(g, x + 26, y + 6, 4, 1, '#e5534b'); }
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
    'lv-ban':    { draw: (g, L, x, y, w, d) => { deskBase(g, L, x, y, w); chair(g, L, x + Math.floor(w / 2), y + 16); }, base: (g, L, x, y, w) => deskBase(g, L, x, y, w), over: (g, L, x, y, w) => chair(g, L, x + Math.floor(w / 2), y + 16), seat: deskSeat, h: [4, 12, 4, 12], top: deskTop },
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
  Object.assign(IA, { wcFloor, wallFace, deskTop, counterTop });
})();
