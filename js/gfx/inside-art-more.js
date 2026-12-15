// Hình các món thêm (14/12/2026, người dùng muốn đồ trong nhà đa dạng hơn), nhìn từ trên xuống xéo 3/4.
// Cùng cách vẽ với js/gfx/inside-art.js (khối hộp mặt trên + mặt trước, 5 tông viền theo màu), thêm vào DTC.InsideArt.ART.
//   Phòng khách: kệ giày, quạt, tranh (treo tường), võng / ghế treo trứng.
//   Phòng ngủ: tủ đầu giường, kệ sách (sát tường), gương soi.
//   Bếp: kệ treo (treo tường), lò nướng / máy pha (sát tường), thùng rác.   Phòng tắm: kệ (treo tường), thảm chùi chân.
//   Các món này chỉ có ở cảnh trong nhà; cảnh nhìn ngang không vẽ. Ảnh xem trước ở bảng Sắm đồ lấy từ đây (HomeArt.preview).
(function () {
  const IA = DTC.InsideArt, { R, hash, mix, box, disc, ramp, glass, knob, glare, books } = IA;
  const glow = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const frameShadow = (g, x, y, w, h) => { g.fillStyle = 'rgba(30, 18, 40, 0.16)'; g.fillRect(x + 1, y + h, w, 1); g.fillRect(x + w, y + 1, 1, h); };
  // Ống tròn đứng nhìn xéo: thân (cx − r … cx + r) cao h, đáy y, miệng hình bầu dục
  function cyl(g, cx, y, r, h, c, lid) {
    const k = ramp(c), top = y - h;
    g.fillStyle = 'rgba(30, 18, 40, 0.22)'; g.fillRect(cx - r + 1, y, r * 2 + 1, 1);
    R(g, cx - r - 1, top, r * 2 + 3, h, k.ln);
    R(g, cx - r, top, r * 2 + 1, h, k.c); R(g, cx - r, top, 1, h, k.lt); R(g, cx + r - 1, top, 2, h, k.dk); R(g, cx - r, y - 1, r * 2 + 1, 1, k.dk);
    const e = Math.max(1, Math.round(r / 2));                               // miệng
    for (let j = -e; j <= e; j++) { const w = Math.round(r * Math.sqrt(1 - (j * j) / ((e + 0.5) * (e + 0.5)))); R(g, cx - w - 1, top + j, w * 2 + 3, 1, k.ln); }
    for (let j = -e + 1; j < e; j++) { const w = Math.round((r - 1) * Math.sqrt(1 - (j * j) / ((e + 0.5) * (e + 0.5)))); R(g, cx - w, top + j, w * 2 + 1, 1, lid || k.hi); }
  }

  // ---------- Kệ giày ----------
  const SHOE = ['#e5534b', '#3a76b8', '#f4f1ea', '#2b2226', '#e8c040', '#6aa860', '#d97ab0'];
  function shoes(g, x, y, n, seed) {
    for (let i = 0; i < n; i++) {
      const c = SHOE[Math.floor(hash(seed + i) * SHOE.length)];
      R(g, x + i * 4, y, 3, 2, c); R(g, x + i * 4, y, 3, 1, mix(c, [255, 246, 220], 0.35)); R(g, x + i * 4 + 2, y + 1, 1, 1, mix(c, [34, 22, 46], 0.4));
    }
  }
  function shoeRack(g, L, x, y) {
    if (L === 1) {                                                        // kệ nhựa 3 tầng hở
      const c = '#8fb8d8', k = ramp(c);
      box(g, x + 2, y + 7, 12, 5, 12, c);
      R(g, x + 3, y + 1, 10, 10, '#3a4a5a');
      R(g, x + 2, y + 5, 12, 1, k.c); R(g, x + 2, y + 9, 12, 1, k.c);
      shoes(g, x + 3, y + 3, 3, 1); shoes(g, x + 3, y + 7, 3, 5); shoes(g, x + 3, y + 10, 2, 9);
      shoes(g, x + 4, y - 3, 2, 13);
      return;
    }
    if (L === 2) {                                                        // tủ gỗ hai cánh
      const c = '#b08850', k = ramp(c);
      box(g, x + 1, y + 8, 14, 5, 13, c, null, { grain: 3 });
      R(g, x + 8, y + 1, 1, 11, k.ln); knob(g, x + 6, y + 6, '#e8c040'); knob(g, x + 9, y + 6, '#e8c040');
      shoes(g, x + 3, y - 3, 2, 4); disc(g, x + 12, y - 2, 1, '#c9a040'); R(g, x + 12, y - 3, 1, 1, '#fff0a0');   // dép, chìa khoá
      return;
    }
    if (L === 3) {                                                        // tủ trắng cánh lật, mặt gương
      const c = '#f0ece4', k = ramp(c);
      box(g, x + 1, y + 8, 14, 5, 16, c, '#e2ddd2');
      R(g, x + 2, y - 2, 12, 5, '#a9c8d8'); glass(g, x + 2, y - 2, 12, 5, 0.5);
      for (const j of [4, 8]) R(g, x + 1, y + j, 14, 1, k.dk);
      R(g, x + 6, y + 5, 4, 1, '#c9a040'); R(g, x + 6, y + 9, 4, 1, '#c9a040');
      R(g, x + 3, y - 6, 3, 2, '#3a76b8'); R(g, x + 10, y - 6, 2, 2, '#e8c040');   // ví, chùm chìa
      return;
    }
    const c = '#3a3e48';                                                  // tủ thông minh khử mùi
    box(g, x + 1, y + 8, 14, 5, 18, c);
    R(g, x + 8, y - 4, 1, 16, '#2b2f3a'); R(g, x + 3, y - 3, 4, 2, '#14161c'); R(g, x + 4, y - 3, 1, 1, '#5cff7a'); R(g, x + 6, y - 3, 1, 1, '#5bb8f0');
    R(g, x + 1, y + 12, 14, 1, '#5bb8f0'); glow(g, x, y + 13, 16, 2, 'rgba(91, 184, 240, 0.25)');
    R(g, x + 6, y + 2, 1, 4, '#8a8f99'); R(g, x + 9, y + 2, 1, 4, '#8a8f99');
  }

  // ---------- Quạt phòng khách ----------
  function livingFan(g, L, x, y, w, d, o) {
    const t = o.t || 0;
    if (L === 1) { IA.fan(g, 1, x, y, w, d, o); return; }
    if (L === 2) {                                                        // quạt hơi nước
      const c = '#f4f4f6', k = ramp(c);
      box(g, x + 3, y + 9, 10, 4, 20, c, '#e6e8ee');
      for (let j = y - 6; j < y + 2; j += 2) R(g, x + 4, j, 8, 1, '#c9ced6');
      R(g, x + 5, y + 4, 6, 5, '#5bb8f0'); R(g, x + 5, y + 4, 6, 2, '#bfe6f4'); R(g, x + 5, y + 4, 1, 5, k.hi);
      R(g, x + 5, y - 10, 6, 1, '#5bb8f0'); R(g, x + 6, y - 10, 1, 1, '#ffffff');
      R(g, x + 3, y + 13, 2, 1, '#3a3e48'); R(g, x + 11, y + 13, 2, 1, '#3a3e48');
      g.fillStyle = 'rgba(220, 240, 255, 0.6)';
      for (let i = 0; i < 3; i++) { const k2 = (t * 1.5 + i / 3) % 1; g.fillRect(x + 5 + i * 3, y - 5 + Math.round(k2 * 6), 2, 1); }
      return;
    }
    const cx = x + 8, cy = y - 7;                                          // quạt không cánh: vòng bầu dục trên thân tròn
    cyl(g, cx, y + 12, 4, 9, '#d8dce4');
    R(g, cx - 1, y + 6, 3, 1, '#8a6aff'); R(g, cx, y + 6, 1, 1, '#ffffff');
    for (let j = -8; j <= 8; j++) {
      const hw = Math.round(5 * Math.sqrt(1 - (j * j) / 72.25));
      R(g, cx - hw - 1, cy + j, 2, 1, '#9aa0aa'); R(g, cx + hw, cy + j, 2, 1, '#c9ced6');
      if (j < -6 || j > 6) R(g, cx - hw, cy + j, hw * 2 + 1, 1, '#c9ced6');
    }
    R(g, cx - 4, cy - 6, 2, 1, '#ffffff');
    const k2 = Math.floor(t * 2) % 4;                                     // gió: vài chấm tím nhạt bay ra
    g.fillStyle = 'rgba(170, 150, 255, 0.55)'; for (let i = 0; i < 3; i++) g.fillRect(cx - 2 + i * 2, cy + 9 + ((i + k2) % 4), 1, 1);
  }

  // ---------- Tranh phòng khách (treo tường: y = mép trên tường) ----------
  function livingArt(g, L, x, y, w) {
    const yy = y + 6, cx = x + Math.floor(w / 2);
    if (L === 1) {                                                        // tranh thêu chữ Phúc
      const fx = cx - 8, gold = '#e8c040';
      frameShadow(g, fx, yy, 16, 20);
      R(g, fx, yy, 16, 20, '#7a2418'); R(g, fx + 1, yy + 1, 14, 18, '#c0392b'); R(g, fx + 2, yy + 2, 12, 1, '#d8584a');
      for (let i = 0; i <= 5; i++) { R(g, cx - i, yy + 4 + i, i * 2 + 1, 1, gold); R(g, cx - i, yy + 15 - i, i * 2 + 1, 1, gold); }
      R(g, cx - 3, yy + 8, 7, 1, '#c0392b'); R(g, cx - 2, yy + 10, 5, 2, '#c0392b'); R(g, cx, yy + 7, 1, 6, '#c0392b');
      R(g, cx, yy + 20, 1, 2, gold); R(g, cx - 1, yy + 22, 3, 3, '#c0392b'); R(g, cx - 1, yy + 22, 3, 1, gold);
      return;
    }
    if (L === 2) {                                                        // phong cảnh canvas: núi, hồ, nắng
      const fw = w - 8, fx = x + 4, fh = 16;
      frameShadow(g, fx, yy, fw, fh);
      R(g, fx, yy, fw, fh, '#e8e4dc'); R(g, fx + 1, yy + 1, fw - 2, 7, '#9fd3f0'); R(g, fx + 1, yy + 1, fw - 2, 2, '#c8e8f8');
      for (let i = 0; i < fw - 2; i++) { const h = Math.max(0, 6 - Math.abs(((i + 3) % 12) - 6)); R(g, fx + 1 + i, yy + 8 - h, 1, h, i % 12 < 6 ? '#5a8a6a' : '#4a7a5a'); }
      R(g, fx + 1, yy + 8, fw - 2, 7, '#3a86b8'); R(g, fx + 3, yy + 10, 6, 1, '#8fc8e8'); R(g, fx + fw - 10, yy + 12, 5, 1, '#8fc8e8');
      disc(g, fx + fw - 6, yy + 4, 2, '#fff0a0');
      R(g, fx + 6, yy + 11, 4, 1, '#8a5a3a'); R(g, fx + 7, yy + 10, 1, 1, '#f4f1ea');                   // thuyền
      return;
    }
    if (L === 3) {                                                        // sơn dầu phố cổ, khung vàng
      const fw = w - 6, fx = x + 3, fh = 20;
      frameShadow(g, fx - 1, yy - 1, fw + 2, fh + 2);
      R(g, fx - 1, yy - 1, fw + 2, fh + 2, '#c9a040'); R(g, fx - 1, yy - 1, fw + 2, 1, '#f4dc80'); R(g, fx, yy, fw, fh, '#8a6a28');
      R(g, fx + 1, yy + 1, fw - 2, fh - 2, '#f4dca0');
      const HOUSE = ['#e8c040', '#e8a050', '#d8c070', '#f0b860'];
      for (let i = 0, hx = fx + 2; hx < fx + fw - 4; i++) {
        const hw = 5 + (i % 2), hh = 8 + (i % 3) * 2, by = yy + fh - 3;
        R(g, hx, by - hh, hw, hh, HOUSE[i % 4]); R(g, hx - 1, by - hh - 2, hw + 2, 2, '#8a3a20'); R(g, hx, by - hh - 3, hw, 1, '#6a2a18');
        R(g, hx + 1, by - hh + 3, 2, 2, '#5a3a24'); if (i % 2) R(g, hx + Math.floor(hw / 2), by - 3, 2, 3, '#4a2a1a');
        R(g, hx + hw - 1, by - hh + 1, 1, 1, '#e5534b');                                                  // đèn lồng
        hx += hw + 1;
      }
      R(g, fx + 1, yy + fh - 3, fw - 2, 2, '#9a8a6a');
      return;
    }
    const pw = Math.floor((w - 10) / 3);                                   // bộ ba tranh sơn mài khảm trai
    for (let p = 0; p < 3; p++) {
      const fx = x + 3 + p * (pw + 2), fh = 22;
      frameShadow(g, fx, yy - 1, pw, fh);
      R(g, fx, yy - 1, pw, fh, '#1a0e0a'); R(g, fx + 1, yy, pw - 2, fh - 2, p === 1 ? '#3a1410' : '#2b1610'); R(g, fx + 1, yy, pw - 2, 1, '#5a2a1a');
      for (let j = 3; j < fh - 3; j += 2) R(g, fx + 2 + (j % 3), yy + j, 1, 2, '#d8b040');                 // thân trúc
      R(g, fx + 4, yy + 4, 3, 1, '#d8b040'); R(g, fx + 5, yy + 9, 3, 1, '#d8b040');
      if (p === 1) { disc(g, fx + pw - 4, yy + 5, 2, '#c03030'); R(g, fx + 5, yy + 13, 4, 2, '#f4f1ea'); R(g, fx + 8, yy + 12, 1, 1, '#f4f1ea'); }   // mặt trời, con hạc
      for (let i = 0; i < 4; i++) R(g, fx + 2 + Math.floor(hash(p * 9 + i) * (pw - 4)), yy + 2 + Math.floor(hash(p * 9 + i + 30) * (fh - 6)), 1, 1, '#e8f0f4');   // vỏ trai
    }
  }

  // ---------- Võng, ghế treo trứng ----------
  function hammock(g, L, x, y, w, d, o) {
    const t = o.t || 0, sway = Math.round(Math.sin(t * 1.6) * 1);
    if (L <= 2) {
      const metal = L === 1, post = metal ? '#5b5f6a' : '#8a5a3a', kp = ramp(post);
      // khung: thanh dưới sàn + hai cột
      g.fillStyle = 'rgba(30, 18, 40, 0.18)'; g.fillRect(x + 8, y + 13, w - 14, 2);
      if (metal) { R(g, x + 2, y + 12, w - 4, 2, kp.ln); R(g, x + 2, y + 12, w - 4, 1, kp.lt); }
      else for (let i = 0; i < w - 4; i++) { const a = Math.round(3 * Math.cos(Math.PI * (i / (w - 5) - 0.5))); R(g, x + 2 + i, y + 10 + a, 1, 3, i % 7 ? post : kp.dk); R(g, x + 2 + i, y + 10 + a, 1, 1, kp.lt); }
      for (const px of [x + 2, x + w - 4]) { R(g, px, y - 9, 2, metal ? 22 : 20, kp.c); R(g, px, y - 9, 1, metal ? 22 : 20, kp.lt); R(g, px - 1, y - 10, 4, 2, kp.ln); }
      // lưới võng võng xuống ở giữa
      const a = x + 5, b = x + w - 5, span = b - a;
      const BAND = metal ? ['#e5534b', '#e8c040', '#4f9e6a', '#3a76b8'] : ['#f0e6d4', '#f0e6d4', '#e0d0b4'];
      for (let i = 0; i <= span; i++) {
        const s = Math.round(7 * Math.sin(Math.PI * i / span)), yy = y - 7 + s + (i > 2 && i < span - 2 ? sway : 0), c = BAND[Math.floor(i / 3) % BAND.length];
        R(g, a + i, yy, 1, 6, ramp(c).ln); R(g, a + i, yy, 1, 5, c); R(g, a + i, yy, 1, 1, ramp(c).hi);
        if (!metal && i % 2 === 0) R(g, a + i, yy + 6, 1, 1, '#d0c0a0');                                  // tua
      }
      R(g, x + 3, y - 8, 3, 1, '#c9ced6'); R(g, b, y - 8, 3, 1, '#c9ced6');                              // dây móc
      if (!metal) { R(g, a + Math.floor(span / 2) - 3, y - 2 + sway, 6, 2, '#e5534b'); R(g, a + Math.floor(span / 2) - 3, y - 2 + sway, 6, 1, '#f08a80'); }   // gối nhỏ
      return;
    }
    // ghế treo trứng mây: đế tròn, cột cong, quả trứng đan mây, nệm
    const cx = x + 13, base = y + 26;
    g.fillStyle = 'rgba(30, 18, 40, 0.22)'; g.fillRect(cx - 6, base + 1, 16, 2);
    for (let j = -2; j <= 2; j++) { const hw = Math.round(7 * Math.sqrt(1 - j * j / 6.25)); R(g, cx + 4 - hw, base + j, hw * 2 + 1, 1, j < 0 ? '#9aa0aa' : '#6a6e78'); }
    R(g, cx + 4, y - 14, 2, 40, '#5b5f6a'); R(g, cx + 4, y - 14, 1, 40, '#8a8f99');
    R(g, cx - 1, y - 15, 7, 2, '#5b5f6a'); R(g, cx - 1, y - 13, 1, 6 + sway, '#3a3e48');                     // móc, xích
    const ey = y + 3 + sway, ex = cx - 1;
    for (let j = -11; j <= 11; j++) {
      const hw = Math.round(9 * Math.sqrt(1 - (j * j) / 132.25));
      R(g, ex - hw - 1, ey + j, hw * 2 + 3, 1, '#6a4a24');
      for (let i = -hw; i <= hw; i++) R(g, ex + i, ey + j, 1, 1, (i + j + 40) % 3 === 0 ? '#a07838' : (i - j + 40) % 4 === 0 ? '#d8b070' : '#c8a060');
    }
    for (let j = -6; j <= 8; j++) { const hw = Math.round(6 * Math.sqrt(1 - (j - 1) * (j - 1) / 64)); R(g, ex - hw, ey + j, hw * 2 + 1, 1, j < -3 ? '#e8dcc4' : '#f4ecdc'); }
    R(g, ex - 3, ey - 1, 6, 1, '#ffffff'); R(g, ex - 2, ey + 3, 4, 3, '#7ab0c8'); R(g, ex - 2, ey + 3, 4, 1, '#a8d0e0');   // gối tựa
  }

  // ---------- Tủ đầu giường ----------
  function nightstand(g, L, x, y, w, d, o) {
    if (L === 1) {                                                        // ghế nhựa đỏ, điện thoại, ly nước
      box(g, x + 4, y + 8, 8, 5, 7, '#e5534b');
      R(g, x + 4, y + 13, 1, 2, '#b8322a'); R(g, x + 11, y + 13, 1, 2, '#b8322a'); R(g, x + 6, y + 3, 4, 1, '#b8322a');
      R(g, x + 5, y + 1, 3, 4, '#2b2f3a'); R(g, x + 6, y + 2, 1, 2, '#5bb8f0'); R(g, x + 9, y, 2, 3, '#bfe6f4'); R(g, x + 9, y, 2, 1, '#ffffff');
      return;
    }
    const c = L === 2 ? '#a46b43' : '#f4f4f6', k = ramp(c);
    box(g, x + 2, y + 8, 12, 5, 10, c, L === 3 ? '#e6e8ee' : null, L === 2 ? { grain: 7 } : null);
    R(g, x + 2, y + 7, 12, 1, k.ln); knob(g, x + 7, y + 4, L === 2 ? '#e8c040' : '#9aa0aa'); knob(g, x + 7, y + 9, L === 2 ? '#e8c040' : '#9aa0aa');
    if (L === 2) {                                                        // đèn ngủ chụp vải
      R(g, x + 4, y - 3, 3, 1, '#5a3a24'); R(g, x + 5, y - 7, 1, 4, '#8a6a3a');
      R(g, x + 3, y - 10, 5, 3, '#f4dc80'); R(g, x + 3, y - 10, 5, 1, '#fff0b0'); glow(g, x + 1, y - 12, 9, 8, 'rgba(255, 220, 140, 0.16)');
      R(g, x + 9, y - 3, 3, 2, '#5a8ab8');                                                                 // cuốn sách
      return;
    }
    R(g, x + 8, y - 2, 4, 3, '#2b2f3a'); R(g, x + 9, y - 3, 2, 4, '#14161c'); R(g, x + 9, y - 2, 2, 2, '#5bb8f0');   // đế sạc + điện thoại
    glow(g, x + 7, y + 1, 6, 1, 'rgba(91, 184, 240, 0.5)');
    disc(g, x + 5, y - 3, 2, '#fff4c0'); R(g, x + 5, y - 1, 1, 1, '#c9ced6'); glow(g, x + 2, y - 7, 7, 7, 'rgba(255, 240, 180, 0.18)');
  }

  // ---------- Kệ sách (sát tường) ----------
  function bookcase(g, L, x, y, w, d, o) {
    if (L === 1) {                                                        // kệ nhựa thấp
      const c = '#e8e4dc';
      box(g, x + 2, y + 6, 12, 6, 12, c, '#d8d2c6');
      R(g, x + 3, y + 1, 10, 10, '#b8b0a0'); R(g, x + 2, y + 6, 12, 1, '#f4f1ea');
      books(g, x + 3, y + 6, 10, 3); books(g, x + 3, y + 11, 10, 7);
      return;
    }
    const c = L === 2 ? '#a46b43' : L === 3 ? '#ece6da' : '#5a3a24', k = ramp(c), top = y - 14;
    box(g, x + 1, y + 6, 14, 6, 26, c, null, L === 3 ? null : { grain: 5 + L });
    R(g, x + 2, top + 1, 12, 24, L === 3 ? '#c8bca8' : mix(c, [34, 22, 46], 0.5));
    for (const j of [8, 16, 24]) R(g, x + 1, top + j, 14, 1, k.lt);
    books(g, x + 3, top + 8, 10, 11 + L); books(g, x + 3, top + 16, 10, 13 + L); books(g, x + 3, top + 24, 10, 17 + L);
    if (L === 3) { glass(g, x + 2, top + 1, 6, 24, 0.3); glass(g, x + 8, top + 1, 6, 24, 0.3); R(g, x + 8, top + 1, 1, 24, k.dk); R(g, x + 7, top + 12, 1, 2, '#c9a040'); R(g, x + 9, top + 12, 1, 2, '#c9a040'); }
    if (L === 2) { R(g, x + 3, y - 23, 4, 3, '#c0603a'); R(g, x + 4, y - 26, 2, 3, '#4f9e6a'); }          // chậu cây nhỏ trên nóc
    if (L === 4) {                                                        // đèn đọc sách
      R(g, x + 11, y - 24, 1, 5, '#3a3e48'); R(g, x + 9, y - 27, 5, 3, '#e8c040'); R(g, x + 9, y - 27, 5, 1, '#fff0a0');
      glow(g, x + 2, y - 22, 12, 34, 'rgba(255, 220, 140, 0.1)');
      R(g, x + 3, y - 22, 4, 2, '#c9a040');                                                                // tượng nhỏ
    }
  }

  // ---------- Gương soi ----------
  function mirror(g, L, x, y, w, d, o) {
    const fc = L === 1 ? '#3a3e48' : L === 2 ? '#8a5a3a' : '#e8e8ec';
    box(g, x + (L === 1 ? 5 : 3), y + 10, L === 1 ? 6 : 10, 2, L === 1 ? 26 : 28, fc);
    const gx = x + (L === 1 ? 6 : 4), gw = L === 1 ? 4 : 8, gy = y - (L === 1 ? 13 : 15), gh = L === 1 ? 23 : 24;
    R(g, gx, gy, gw, gh, '#bcd8e8'); R(g, gx, gy, gw, 3, '#e4f2fa'); glass(g, gx, gy, gw, gh, 0.35);
    R(g, gx + 1, gy + gh - 8, gw - 2, 5, 'rgba(70, 100, 130, 0.25)');                                    // phòng in trong gương
    if (L === 2) { R(g, x + 2, y + 12, 2, 2, '#6a4428'); R(g, x + 12, y + 12, 2, 2, '#6a4428'); }
    if (L === 3) {
      for (let j = gy; j < gy + gh; j += 3) { R(g, gx - 1, j, 1, 1, '#fff4c0'); R(g, gx + gw, j, 1, 1, '#fff4c0'); }
      for (let i = gx; i < gx + gw; i += 3) R(g, i, gy - 1, 1, 1, '#fff4c0');
      glow(g, x + 1, y - 18, 14, 30, 'rgba(255, 244, 200, 0.12)');
    }
  }

  // ---------- Kệ treo bếp (treo tường: y = mép trên tường) ----------
  function kitchenRack(g, L, x, y, w) {
    if (L === 1) {                                                        // thanh inox, vá, sạn, chảo
      R(g, x + 3, y + 14, w - 6, 1, '#d8dce4'); R(g, x + 3, y + 15, w - 6, 1, '#8a8f99');
      R(g, x + 6, y + 16, 1, 7, '#9aa0aa'); disc(g, x + 6, y + 24, 2, '#c9ced6'); R(g, x + 5, y + 23, 2, 1, '#ffffff');
      R(g, x + 11, y + 16, 1, 6, '#5a3a24'); R(g, x + 10, y + 22, 3, 4, '#3a3e48');
      R(g, x + 18, y + 16, 1, 3, '#3a3e48'); disc(g, x + 18, y + 23, 4, '#2b2f3a'); disc(g, x + 18, y + 23, 3, '#4a4f5a'); R(g, x + 16, y + 21, 2, 1, '#6a6e78');
      R(g, x + 25, y + 16, 1, 5, '#c9ced6'); for (let i = -1; i <= 1; i++) R(g, x + 25 + i, y + 21, 1, 4, '#c9ced6');
      return;
    }
    if (L === 2) {                                                        // kệ gỗ + hũ gia vị
      const SP = ['#d0473a', '#e8c040', '#6aa860', '#8a5a3a', '#f4f1ea', '#e08a3a'];
      frameShadow(g, x + 3, y + 20, w - 6, 2);
      R(g, x + 3, y + 20, w - 6, 2, '#a46b43'); R(g, x + 3, y + 20, w - 6, 1, '#c48a58');
      R(g, x + 5, y + 22, 1, 3, '#7d4f30'); R(g, x + w - 6, y + 22, 1, 3, '#7d4f30');
      for (let i = 0; i < Math.floor((w - 8) / 4); i++) {
        const jx = x + 5 + i * 4;
        R(g, jx, y + 15, 3, 5, '#d8e8f0'); R(g, jx, y + 17, 3, 3, SP[i % SP.length]); R(g, jx, y + 14, 3, 1, i % 2 ? '#3a3e48' : '#c9a040');
      }
      R(g, x + 6, y + 26, 6, 6, '#e8dcc4'); R(g, x + 6, y + 26, 6, 1, '#c8a060'); R(g, x + 7, y + 28, 4, 1, '#d0473a');   // khăn lau treo
      return;
    }
    const c = '#e8e4dc', k = ramp(c);                                    // tủ treo cửa kính, đèn hắt
    R(g, x + 1, y + 5, w - 2, 19, k.ln); R(g, x + 2, y + 6, w - 4, 17, c);
    R(g, x + 3, y + 7, w - 6, 15, '#d8d2c4'); R(g, x + 3, y + 14, w - 6, 1, k.dk);
    for (let i = x + 5; i < x + w - 6; i += 5) { disc(g, i + 1, y + 11, 2, '#f4f4f6'); R(g, i, y + 18, 3, 3, '#f4f4f6'); R(g, i, y + 18, 3, 1, '#ffffff'); }   // đĩa, ly
    glass(g, x + 3, y + 7, Math.floor((w - 6) / 2), 15, 0.32); glass(g, x + 3 + Math.floor((w - 6) / 2), y + 7, Math.ceil((w - 6) / 2), 15, 0.32);
    R(g, x + Math.floor(w / 2), y + 7, 1, 15, k.dk);
    R(g, x + 2, y + 23, w - 4, 1, '#fff4c0'); glow(g, x + 2, y + 24, w - 4, 8, 'rgba(255, 240, 190, 0.22)');
  }

  // ---------- Lò nướng, máy pha (sát tường) ----------
  function oven(g, L, x, y, w, d, o) {
    const t = o.t || 0;
    if (L === 1) {                                                        // xe đẩy sắt + lò mini
      box(g, x + 2, y + 6, 12, 6, 8, '#8a8f99'); R(g, x + 3, y + 8, 10, 1, '#5b5f6a');
      box(g, x + 3, y - 1, 10, 4, 8, '#e8e4dc', null, true);
      R(g, x + 4, y - 4, 6, 5, '#3a3e48'); R(g, x + 5, y - 3, 4, 3, '#a05a2a'); R(g, x + 5, y - 3, 4, 1, '#f08a30');
      R(g, x + 11, y - 4, 1, 1, '#2b2f3a'); R(g, x + 11, y - 2, 1, 1, '#2b2f3a');
      return;
    }
    if (L === 2) {                                                        // kệ gỗ + lò + máy xay
      box(g, x + 1, y + 6, 14, 6, 8, '#b08850', null, { grain: 9 });
      box(g, x + 2, y - 1, 8, 4, 7, '#2b2f3a', null, true); R(g, x + 3, y - 3, 5, 4, '#a05a2a'); R(g, x + 3, y - 3, 5, 1, '#f08a30');
      R(g, x + 11, y - 3, 3, 3, '#2b2f3a'); R(g, x + 11, y - 10, 3, 7, '#d8e8f0'); R(g, x + 11, y - 6, 3, 3, '#e5534b'); R(g, x + 11, y - 11, 3, 1, '#3a3e48');
      return;
    }
    if (L === 3) {                                                        // tủ thấp + máy espresso
      box(g, x + 1, y + 6, 14, 6, 10, '#3a3e48');
      box(g, x + 2, y - 3, 12, 4, 10, '#c9ced6', null, true);
      R(g, x + 2, y - 12, 12, 1, '#ffffff'); R(g, x + 6, y - 6, 4, 2, '#2b2f3a'); R(g, x + 7, y - 4, 2, 1, '#5b5f6a');
      R(g, x + 7, y - 2, 2, 2, '#f4f1ea'); R(g, x + 7, y - 2, 2, 1, '#6a4428');                            // ly cà phê
      R(g, x + 12, y - 8, 1, 5, '#8a8f99'); R(g, x + 3, y - 9, 2, 1, '#e5534b'); R(g, x + 4, y - 9, 1, 1, '#5cff7a');
      for (let i = 0; i < 3; i++) R(g, x + 4 + i * 3, y - 14, 2, 2, '#f4f1ea');                           // ly úp trên nóc
      g.fillStyle = 'rgba(255, 255, 255, 0.5)'; const k = (t * 0.8) % 1; g.fillRect(x + 8, y - 8 - Math.round(k * 5), 1, 1); g.fillRect(x + 7, y - 10 - Math.round(k * 4), 1, 1);
      return;
    }
    const c = '#e8e4dc';                                                   // cột lò âm tủ
    box(g, x + 1, y + 6, 14, 6, 32, c, '#ddd6c8');
    R(g, x + 2, y - 23, 12, 9, '#2b2f3a'); R(g, x + 3, y - 21, 10, 6, '#7a3a1a'); R(g, x + 3, y - 21, 10, 1, '#f08a30');
    glow(g, x + 3, y - 20, 10, 5, 'rgba(255, 150, 60, ' + (0.25 + 0.1 * Math.sin(t * 4)) + ')');
    R(g, x + 3, y - 24, 10, 1, '#c9ced6');
    R(g, x + 2, y - 11, 12, 8, '#2b2f3a'); R(g, x + 3, y - 9, 10, 5, '#3a4a5a'); R(g, x + 3, y - 12, 10, 1, '#c9ced6');
    R(g, x + 5, y - 25, 6, 1, '#5bb8f0'); R(g, x + 2, y + 3, 12, 1, '#c9c2b4');
  }

  // ---------- Thùng rác ----------
  function trash(g, L, x, y, w, d, o) {
    if (L === 0) {                                                        // thùng sơn cũ
      cyl(g, x + 8, y + 12, 4, 9, '#e8e4dc', '#4a3a2a');
      R(g, x + 4, y + 6, 9, 2, '#3a76b8'); R(g, x + 6, y + 3, 1, 3, '#3a76b8'); R(g, x + 10, y + 3, 1, 2, '#e5534b');
      R(g, x + 6, y + 2, 2, 1, '#c9a060'); R(g, x + 9, y + 2, 2, 1, '#8aa0b8');                             // rác lòi ra
      return;
    }
    if (L === 1) {                                                        // đạp chân
      cyl(g, x + 8, y + 12, 4, 10, '#5a7a9a', '#7a9aba');
      R(g, x + 6, y + 12, 4, 2, '#2b2f3a'); R(g, x + 4, y + 2, 9, 1, '#4a6a8a');
      return;
    }
    if (L === 2) {                                                        // hai ngăn phân loại
      box(g, x + 1, y + 9, 7, 4, 10, '#3a76b8'); box(g, x + 8, y + 9, 7, 4, 10, '#4f9e6a');
      R(g, x + 1, y - 1, 7, 1, '#5bb8f0'); R(g, x + 8, y - 1, 7, 1, '#7ac08a');
      R(g, x + 3, y + 6, 3, 3, '#f4f1ea'); R(g, x + 10, y + 6, 3, 3, '#f4f1ea'); R(g, x + 4, y + 7, 1, 1, '#3a76b8'); R(g, x + 11, y + 7, 1, 1, '#4f9e6a');
      return;
    }
    cyl(g, x + 8, y + 12, 5, 12, '#c9ced6', '#e8ecf2');                   // inox cảm ứng
    R(g, x + 5, y + 2, 1, 9, '#ffffff'); R(g, x + 7, y - 1, 3, 1, '#2b2f3a'); R(g, x + 8, y - 1, 1, 1, '#5cff7a');
  }

  // ---------- Kệ phòng tắm (treo tường) ----------
  function bathShelf(g, L, x, y, w) {
    if (L === 1) {
      R(g, x + 3, y + 18, 10, 2, '#f4f1ea'); R(g, x + 3, y + 19, 10, 1, '#c9c2b8');
      R(g, x + 4, y + 12, 2, 6, '#e5534b'); R(g, x + 4, y + 11, 2, 1, '#ffffff'); R(g, x + 7, y + 13, 2, 5, '#5bb8f0'); R(g, x + 10, y + 14, 2, 4, '#e8c040');
      return;
    }
    if (L === 2) {
      for (const j of [14, 23]) { R(g, x + 2, y + j, 12, 1, '#d8dce4'); R(g, x + 2, y + j + 1, 12, 1, '#8a8f99'); }
      R(g, x + 3, y + 8, 2, 6, '#d97ab0'); R(g, x + 6, y + 9, 2, 5, '#f4f1ea'); R(g, x + 9, y + 11, 4, 3, '#e8c040');
      R(g, x + 3, y + 19, 8, 4, '#7ab0c8'); R(g, x + 3, y + 19, 8, 1, '#a8d0e0'); R(g, x + 11, y + 20, 2, 3, '#f4f1ea');   // khăn cuộn, xà bông
      return;
    }
    const c = '#e8e8ec', k = ramp(c);                                    // tủ gương có đèn
    R(g, x + 1, y + 3, 14, 20, k.ln); R(g, x + 2, y + 4, 12, 18, c);
    R(g, x + 3, y + 5, 10, 16, '#bcd8e8'); glass(g, x + 3, y + 5, 10, 16, 0.4); R(g, x + 8, y + 5, 1, 16, k.dk);
    R(g, x + 2, y + 3, 12, 1, '#fff4c0'); glow(g, x + 1, y + 23, 14, 6, 'rgba(255, 244, 200, 0.2)');
  }

  // ---------- Thảm chùi chân (thảm: x, y, w, d = cả ô) ----------
  function bathMat(g, L, x, y, w, d) {
    const X = x + 2, Y = y + 4, W = w - 4, D = d - 7;
    g.fillStyle = 'rgba(30, 18, 40, 0.12)'; g.fillRect(X + 1, Y + D, W, 1);
    if (L === 1) { R(g, X, Y, W, D, '#d97ab0'); R(g, X + 1, Y + 1, W - 2, D - 2, '#e89ac4'); for (let i = X + 2; i < X + W - 1; i += 2) R(g, i, Y + D, 1, 1, '#d97ab0'); R(g, X + 3, Y + 3, 3, 3, '#ffffff'); return; }
    if (L === 2) { R(g, X, Y, W, D, '#5ab0a0'); for (let j = Y + 1; j < Y + D - 1; j += 2) for (let i = X + 1 + ((j - Y) % 4 === 1 ? 0 : 1); i < X + W - 1; i += 2) R(g, i, j, 1, 1, '#8ad0c0'); return; }
    R(g, X, Y, W, D, '#7a5a30');
    for (let i = 0; i < W - 1; i += 3) { R(g, X + i, Y, 2, D, '#c8a060'); R(g, X + i, Y, 2, 1, '#e0c080'); R(g, X + i + 1, Y + 1, 1, D - 1, '#b08848'); }
  }

  Object.assign(IA.ART, {
    'pk-ke-giay': { draw: (g, L, x, y) => shoeRack(g, L, x, y), h: [0, 12, 13, 16, 18] },
    'pk-quat':    { draw: livingFan, h: [0, 22, 22, 24] },
    'pk-tranh':   { draw: (g, L, x, y, w) => livingArt(g, L, x, y, w), wall: true, wallBox: [null, [5, 22], [5, 18], [4, 23], [4, 23]] },
    'pk-vong':    { draw: hammock, h: [0, 10, 10, 30] },
    'ng-dau':     { draw: nightstand, h: [0, 8, 20, 12] },
    'ng-sach':    { draw: bookcase, h: [0, 12, 26, 26, 30] },
    'ng-guong':   { draw: mirror, h: [0, 26, 28, 28] },
    'bep-ke':     { draw: (g, L, x, y, w) => kitchenRack(g, L, x, y, w), wall: true, wallBox: [null, [12, 15], [12, 20], [4, 21]] },
    'bep-lo':     { draw: oven, h: [0, 16, 18, 22, 32] },
    'bep-rac':    { draw: trash, h: [10, 11, 11, 13] },
    'wc-ke':      { draw: (g, L, x, y, w) => bathShelf(g, L, x, y, w), wall: true, wallBox: [null, [10, 11], [7, 18], [2, 22]] },
    'wc-tham':    { draw: (g, L, x, y, w, d) => bathMat(g, L, x, y, w, d), h: [0, 0, 0, 0] },
  });
  IA.cyl = cyl;
})();
