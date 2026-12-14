// Hình nhà 3 tầng (Bước 5B) nhìn từ trên xuống xéo 3/4, cùng cách vẽ với js/gfx/inside-art.js.
//   Cầu thang hai chiều ở lầu giữa (stairs 'both': nửa trái bậc lên, nửa phải ô xuống), nền sau sân thượng (roofBack: trời, mái xóm, bồn nước, pin).
//   Món mới: mái che sân thượng (st-mai, treo tường sau, bóng đổ xuống sàn), góc nướng (st-nuong), bàn trang điểm (td-guong),
//     kệ phụ kiện (td-dao), kệ đồ giặt (giat-ke), ủi đồ (giat-ui).
(function () {
  const IA = DTC.InsideArt, { R, hash, mix, box, disc, ramp, glass, knob, glare, leaves, cushion } = IA;
  const night = () => (DTC.Clock && !DTC.Clock.fake ? DTC.Clock.night : 0);
  const raining = () => !!(DTC.Weather && DTC.Weather.raining && DTC.state);
  const lv = id => (DTC.Home && DTC.state && DTC.state.home ? DTC.Home.level(id) : 0);
  const shade = (g, x, y, w, h, a) => { g.fillStyle = 'rgba(30, 18, 40, ' + (a || 0.16) + ')'; g.fillRect(x, y, w, h); };

  // ---------- Cầu thang hai chiều ----------
  const stairs0 = IA.stairs, stairsWall0 = IA.stairsWall;
  IA.stairs = function (g, dir, x, y, w, h, t) {
    if (dir !== 'both') return stairs0(g, dir, x, y, w, h, t);
    const half = Math.floor(w / 2);
    stairs0(g, 'up', x, y, half + 4, h, t);
    stairs0(g, 'down', x + half, y, w - half, h, t);
  };
  IA.stairsWall = function (g, dir, x, y, w, h) {
    if (dir !== 'both') return stairsWall0(g, dir, x, y, w, h);
    const half = Math.floor(w / 2);
    R(g, x + 2, y, half - 2, 12, '#1e1a22'); R(g, x + 2, y + 11, half - 2, 1, '#3a2e28');
    for (let i = 0; i < 4; i++) { const sy = y + h - 6 - i * 7, c = mix('#d8a070', [255, 236, 190], 0.3 + i * 0.05); R(g, x + 2, sy, half - 2, 5, c); R(g, x + 2, sy + 5, half - 2, 2, mix(c, [52, 36, 74], 0.4)); }
    R(g, x + half, y + 6, 1, h - 6, '#a46b43');
    g.font = '6px "VT323", monospace'; g.textBaseline = 'top'; g.fillStyle = '#fff4a8';
    g.fillText('▲', x + 6, y + 2); g.fillText('▼', x + half + 7, y + h - 8);
  };

  // ---------- Nền sau sân thượng: trời, mái xóm (như ban công) + bồn nước inox, pin mặt trời, tường lửng ----------
  function roofBack(g, x, y, w, h) {
    IA.balconyBack(g, x, y, w, h);
    const nt = night(), tx = x + w - 34;
    R(g, tx, y + h - 26, 26, 14, nt > 0.5 ? '#6a7080' : '#d8dde2'); R(g, tx, y + h - 26, 26, 2, nt > 0.5 ? '#8a90a0' : '#f4f6f8');   // bồn nước nằm
    for (const px of [tx + 3, tx + 21]) R(g, px, y + h - 12, 2, 4, '#6d727c');
    R(g, tx + 10, y + h - 28, 6, 2, '#c9ced6');
    const S = lv('tm-dien');
    for (let i = 0; i < (S === 1 ? 2 : S >= 2 ? 4 : 0); i++) {                // pin mặt trời trên mái phòng giặt (xa)
      const px = x + w - 64 - i * 26, py = y + h - 24;
      if (px < x + 4) break;
      for (let k = 0; k < 7; k++) R(g, px + k, py + 7 - k, 22 - k, 1, k === 6 ? '#5b7bb0' : nt > 0.5 ? '#1a2440' : '#2a3e6a');
      R(g, px + 2, py + 8, 1, 6, '#8a8f99'); R(g, px + 18, py + 3, 1, 11, '#8a8f99');
    }
    R(g, x + 8, y + 2, 1, 16, '#6d727c'); R(g, x + 3, y + 5, 11, 1, '#6d727c'); R(g, x + 5, y + 8, 7, 1, '#6d727c');      // ăng-ten
  }

  // ---------- Mái che sân thượng (treo tường sau): 1 bạt · 2 giàn gỗ dây leo · 3 mái kính lùa ----------
  function canopy(g, L, x, y, w, H, o) {
    const t = o.t || 0, fy = y + H;                                       // fy = chân tường sau (mép sàn)
    shade(g, x, fy, w, L === 3 ? 30 : 38, L === 3 ? 0.06 : 0.14);          // bóng mái đổ xuống sàn
    if (L === 1) {
      for (const px of [x + 2, x + w - 4]) { R(g, px, y + 6, 2, H + 10, '#8a8f99'); R(g, px, y + 6, 1, H + 10, '#c9ced6'); }
      const sag = Math.round(Math.sin(t * 1.3) * 1);
      for (let j = 0; j < 12; j++) R(g, x + 2, y + 4 + j, w - 4, 1, j === 0 ? '#5b9ad8' : j > 9 ? '#2a5a98' : (j + sag) % 4 ? '#3a76b8' : '#4a86c8');
      R(g, x + 2, y + 16, w - 4, 1, '#1e4a80');
      for (let i = x + 6; i < x + w - 6; i += 10) R(g, i, y + 4, 1, 1, '#c9ced6');                  // khoen bạt
      return;
    }
    if (L === 2) {
      for (const px of [x + 3, x + w - 6]) { R(g, px, y + 4, 3, H + 12, '#7a4a2a'); R(g, px, y + 4, 1, H + 12, '#a46b43'); }
      for (let j = y + 3; j < y + 15; j += 4) { R(g, x + 1, j, w - 2, 2, '#8a5a3a'); R(g, x + 1, j, w - 2, 1, '#b07a50'); }
      for (let i = x + 6; i < x + w - 4; i += 7) R(g, i, y + 1, 2, 16, '#6a4024');
      for (let i = 0; i < Math.floor(w / 3); i++) {                                                   // dây leo, hoa
        const lx = x + 2 + Math.floor(hash(i + 71) * (w - 4)), ly = y + 1 + Math.floor(hash(i + 72) * 16), dl = Math.floor(hash(i + 73) * 8);
        R(g, lx, ly, 2, 2, i % 3 ? '#4f9e3a' : '#6cc04a'); if (i % 4 === 0) R(g, lx, ly + 2, 1, dl, '#3f8a3a'); if (i % 7 === 0) R(g, lx + 1, ly, 1, 1, '#f07ac0');
      }
      return;
    }
    // mái kính lùa: khung nhôm, tấm kính; mưa thì đóng hết, nắng thì lùa nửa
    const shut = raining(), open = shut ? 0 : Math.floor((w - 4) * 0.45);
    for (const px of [x + 2, x + w - 4]) { R(g, px, y + 2, 2, H + 14, '#c9ced6'); R(g, px, y + 2, 1, H + 14, '#f4f6f8'); }
    R(g, x + 1, y + 2, w - 2, 2, '#9aa0aa'); R(g, x + 1, y + 16, w - 2, 2, '#9aa0aa');
    glass(g, x + 3 + open, y + 4, w - 6 - open, 12, 0.5);
    for (let i = x + 3 + open; i < x + w - 3; i += 12) R(g, i, y + 4, 1, 12, '#c9ced6');
    if (open) { glass(g, x + 3, y + 4, open, 12, 0.18); R(g, x + 3 + open, y + 4, 1, 12, '#8a8f99'); }
    if (shut && Math.floor(t * 4) % 2) { g.fillStyle = 'rgba(220, 240, 255, 0.6)'; for (let i = 0; i < 5; i++) g.fillRect(x + 6 + ((i * 13 + Math.floor(t * 20)) % (w - 12)), y + 6 + (i * 3) % 8, 1, 2); }
  }

  // ---------- Góc nướng: 1 lò than · 2 bếp gas · 3 quầy bar ----------
  function grill(g, L, x, y, w, d, o) {
    const t = o.t || 0, smoke = (cx, top) => { for (let k = 0; k < 3; k++) { const u = ((t * 0.5) + k / 3) % 1; g.fillStyle = 'rgba(230, 230, 235, ' + (0.5 - u * 0.5) + ')'; g.fillRect(Math.round(cx + Math.sin(u * 6 + k) * 2), Math.round(top - u * 14), 2 + Math.floor(u * 3), 2); } };
    const hot = DTC.Clock && !DTC.Clock.fake && DTC.Clock.hour >= 17.5 && DTC.Clock.hour < 22;
    if (L === 1) {
      const cx = x + 8;
      R(g, cx - 5, y + 9, 1, 6, '#3a3e48'); R(g, cx + 4, y + 9, 1, 6, '#3a3e48'); R(g, cx, y + 10, 1, 5, '#3a3e48');
      disc(g, cx, y + 6, 6, '#2b2f3a'); disc(g, cx, y + 5, 5, '#14161c');
      for (let i = -4; i <= 4; i += 2) R(g, cx + i, y + 1, 1, 8, '#8a8f99');
      if (hot) { R(g, cx - 2, y + 5, 2, 1, '#f07a3a'); R(g, cx + 1, y + 4, 2, 1, '#e8c040'); smoke(cx, y - 2); }
      return;
    }
    if (L === 2) {
      box(g, x + 2, y + 6, w - 10, 6, 10, '#2b2f3a');
      R(g, x + 3, y - 4, w - 12, 1, '#8a8f99'); R(g, x + 4, y - 2, w - 14, 4, '#14161c');
      for (let i = x + 5; i < x + w - 10; i += 2) R(g, i, y - 2, 1, 4, '#5b5f6a');
      R(g, x + 3, y + 3, 4, 1, '#c9ced6'); knob(g, x + 8, y + 7, '#c9ced6'); knob(g, x + 12, y + 7, '#c9ced6');
      IA.cyl && IA.cyl(g, x + w - 5, y + 14, 3, 8, '#c8443a', '#e5534b');                              // bình gas
      if (hot) { R(g, x + 7, y - 1, 3, 1, '#f07a3a'); R(g, x + 13, y - 1, 3, 1, '#f07a3a'); smoke(x + 12, y - 6); }
      return;
    }
    // quầy bar: mặt đá, bếp nướng âm, 3 ghế cao
    box(g, x + 1, y + 4, w - 2, 7, 12, '#e8e4dc', '#5a3a2a', { grain: 0 });
    R(g, x + 4, y - 7, 18, 5, '#14161c'); for (let i = x + 5; i < x + 22; i += 2) R(g, i, y - 7, 1, 5, '#5b5f6a');
    R(g, x + w - 14, y - 6, 3, 4, '#3a76b8'); R(g, x + w - 9, y - 5, 2, 3, '#e8c040'); R(g, x + w - 6, y - 6, 2, 4, '#4f9e6a');   // chai lọ
    for (let i = 0; i < 3; i++) { const sx = x + 6 + i * 14; R(g, sx, y + 12, 1, 4, '#3a3e48'); disc(g, sx, y + 11, 3, '#2b2f3a'); R(g, sx - 2, y + 10, 4, 1, '#5b5f6a'); }
    if (hot) { R(g, x + 8, y - 6, 4, 1, '#f07a3a'); R(g, x + 15, y - 6, 3, 1, '#e8c040'); smoke(x + 12, y - 10); }
    for (let i = 0; i < 4; i++) { const lx = x + 3 + i * Math.floor((w - 6) / 3); R(g, lx, y - 24, 1, 1, ['#ffd166', '#e5534b', '#6cc08b', '#5bb8f0'][i]); }   // dây đèn
    R(g, x + 3, y - 25, w - 6, 1, '#5b5866');
  }

  // ---------- Bàn trang điểm (sát tường): 1 gương đứng + ghế đẩu · 2 bàn gương đèn · 3 bàn gỗ gương tròn led ----------
  function vanity(g, L, x, y, w) {
    if (L === 1) {
      R(g, x + 4, y - 18, 8, 28, '#8a5a3a'); R(g, x + 5, y - 17, 6, 26, '#cfe6ee'); glare(g, x + 5, y - 17, 6, 26, 0.25);
      R(g, x + 3, y + 10, 10, 1, '#5c3820');
      disc(g, x + 8, y + 13, 3, '#d0473a');
      return;
    }
    const wood = L === 3 ? '#6a4428' : '#f4f1ea';
    box(g, x + 1, y + 8, w - 2, 7, 12, wood, null, { grain: L === 3 ? 31 : 0 });
    const top = y - 4, mx = x + Math.floor(w / 2);
    if (L === 2) {                                                         // gương chữ nhật viền bóng đèn
      R(g, mx - 9, y - 26, 18, 20, '#e8e4dc'); R(g, mx - 7, y - 24, 14, 16, '#cfe6ee'); glare(g, mx - 7, y - 24, 14, 16, 0.25);
      for (let i = 0; i < 4; i++) { disc(g, mx - 8, y - 24 + i * 5, 1, '#fff4c0'); disc(g, mx + 8, y - 24 + i * 5, 1, '#fff4c0'); }
    } else {                                                               // gương tròn viền led
      disc(g, mx, y - 16, 9, '#f4e8c0'); disc(g, mx, y - 16, 8, '#cfe6ee'); glare(g, mx - 6, y - 23, 12, 12, 0.2);
      g.fillStyle = 'rgba(255, 240, 190, 0.25)'; g.fillRect(mx - 10, y - 26, 20, 20);
    }
    R(g, x + 3, top - 1, 3, 2, '#e5534b'); R(g, x + 7, top - 2, 2, 3, '#f4f1ea'); R(g, x + w - 7, top - 1, 4, 2, '#d97ab0');   // son, chai, hộp phấn
    disc(g, mx, y + 14, 3, L === 3 ? '#e8dcc4' : '#f28bc0');                                         // ghế đôn
  }

  // ---------- Kệ phụ kiện: 1 kệ treo túi nón · 2 tủ kính đồng hồ túi · 3 đảo kính có đèn ----------
  function accessories(g, L, x, y, w, d) {
    if (L === 1) {
      R(g, x + 3, y - 14, 1, 26, '#8a8f99'); R(g, x + 12, y - 14, 1, 26, '#8a8f99'); R(g, x + 3, y - 14, 10, 1, '#c9ced6');
      R(g, x + 4, y - 12, 4, 5, '#c8643a'); R(g, x + 9, y - 12, 3, 6, '#2b2f3a');                    // túi
      disc(g, x + 8, y - 2, 3, '#e8c88a'); R(g, x + 5, y - 2, 7, 1, '#c8a060');                       // nón
      return;
    }
    if (L === 2) {
      box(g, x + 1, y + 4, w - 2, 9, 20, '#3a2a22', null, { grain: 44 });
      const top = y + 13 - 20;
      glass(g, x + 3, top + 2, w - 6, 15, 0.35);
      for (let i = 0; i < 4; i++) { disc(g, x + 6 + i * 6, top + 6, 1, '#c9ced6'); R(g, x + 6 + i * 6, top + 6, 1, 1, '#e8c040'); }   // đồng hồ
      R(g, x + 4, top + 10, 6, 5, '#c8643a'); R(g, x + 12, top + 10, 6, 5, '#f4f1ea'); R(g, x + 20, top + 11, 6, 4, '#2b2f3a');     // túi
      return;
    }
    box(g, x + 2, y + d - 6, w - 4, d - 10, 12, '#f4f1ea', '#d8d4cc');
    const top = y + d - 6 - 12;
    glass(g, x + 3, top + 1, w - 6, d - 12, 0.5);
    for (let i = 0; i < 4; i++) { disc(g, x + 8 + i * 5, top + 6, 1, '#c9ced6'); R(g, x + 8 + i * 5, top + 6, 1, 1, '#e8c040'); }
    R(g, x + 6, top + 11, 4, 3, '#e5534b'); R(g, x + 12, top + 11, 4, 3, '#2b2f3a'); R(g, x + 18, top + 11, 4, 3, '#d8b040');   // kính mát, ví
    g.fillStyle = 'rgba(255, 240, 200, 0.22)'; g.fillRect(x + 3, top + 1, w - 6, d - 12);
  }

  // ---------- Kệ đồ giặt: 0 rổ nhựa · 1 kệ inox 3 tầng · 2 tủ âm + bàn gấp ----------
  function laundryShelf(g, L, x, y, w) {
    if (L === 0) {
      for (const [bx, c] of [[x + 1, '#3a9ab8'], [x + 8, '#e5534b']]) { box(g, bx, y + 8, 7, 6, 6, c); R(g, bx + 1, y + 1, 5, 2, '#f4f1ea'); }
      return;
    }
    if (L === 1) {
      for (const px of [x + 2, x + w - 3]) R(g, px, y - 16, 1, 30, '#c9ced6');
      for (let j = 0; j < 3; j++) {
        const sy = y - 14 + j * 10;
        R(g, x + 2, sy, w - 4, 2, '#e8ecef'); R(g, x + 2, sy, w - 4, 1, '#f4f6f8');
        if (j === 0) { R(g, x + 4, sy - 5, 3, 5, '#5bb8f0'); R(g, x + 8, sy - 4, 4, 4, '#f4f1ea'); }
        if (j === 1) { R(g, x + 3, sy - 4, 10, 4, '#e8c040'); R(g, x + 3, sy - 4, 10, 1, '#f4d060'); }
        if (j === 2) { R(g, x + 4, sy - 5, 8, 5, '#3a9ab8'); }
      }
      return;
    }
    box(g, x + 1, y + 6, w - 2, 9, 14, '#f4f1ea', '#d8d4cc');
    const top = y + 15 - 14;
    R(g, x + 3, top + 1, w - 6, 1, '#c9ced6');
    for (let i = 0; i < 3; i++) R(g, x + 4 + i * 9, top - 3, 7, 3, ['#e5534b', '#3a76b8', '#f4f1ea'][i]);   // đồ gấp
    R(g, x + 1, y - 24, w - 2, 12, '#e8e4dc'); R(g, x + 2, y - 23, w - 4, 10, '#d8d4cc');               // tủ treo trên
    for (let i = x + 2 + Math.floor((w - 4) / 2); i <= x + 2 + Math.floor((w - 4) / 2); i++) R(g, i, y - 23, 1, 10, '#b8b4ac');
  }

  // ---------- Ủi đồ: 1 cầu là + bàn ủi · 2 bàn ủi hơi nước đứng · 3 tủ hấp quần áo ----------
  function ironing(g, L, x, y, w, d, o) {
    const t = o.t || 0;
    if (L === 1) {
      R(g, x + 4, y + 8, 1, 7, '#8a8f99'); R(g, x + w - 6, y + 8, 1, 7, '#8a8f99');
      R(g, x + 2, y + 3, w - 4, 5, '#3a76b8'); R(g, x + 2, y + 3, w - 4, 1, '#5b9ad8'); R(g, x + w - 4, y + 4, 2, 3, '#3a76b8');
      R(g, x + 8, y + 1, 7, 3, '#f4f1ea'); R(g, x + 9, y, 4, 1, '#c9ced6');
      R(g, x + 16, y + 2, 6, 3, '#e5534b');                                                              // áo đang ủi
      return;
    }
    if (L === 2) {
      R(g, x + 7, y - 14, 1, 26, '#c9ced6'); R(g, x + 3, y - 14, 9, 1, '#c9ced6');
      R(g, x + 4, y - 13, 7, 10, '#f28bc0'); R(g, x + 4, y - 13, 7, 1, '#f8b0d8');                         // áo treo
      IA.cyl && IA.cyl(g, x + 8, y + 12, 4, 4, '#f4f1ea', '#e8ecef');
      R(g, x + 10, y - 2, 1, 10, '#5b5f6a');
      if (Math.floor(t * 2) % 3) { g.fillStyle = 'rgba(255, 255, 255, 0.6)'; g.fillRect(x + 11, y - 5 - Math.floor(t * 6) % 4, 2, 1); }
      return;
    }
    box(g, x + 1, y + 10, w - 2, 5, 30, '#3a3e48');
    const top = y + 15 - 30;
    R(g, x + 3, top + 2, w - 6, 24, '#2b2f3a'); glass(g, x + 3, top + 2, w - 6, 24, 0.16);
    R(g, x + 4, top + 4, 3, 10, '#e5534b'); R(g, x + 8, top + 4, 3, 12, '#f4f1ea');                      // áo bên trong
    R(g, x + w - 5, top + 3, 1, 1, Math.floor(t) % 2 ? '#5bb8f0' : '#2a4a6a');
  }

  Object.assign(IA.ART, {
    'st-mai':   { draw: canopy, wall: true, wallBox: [null, [4, 34], [1, 38], [2, 36]] },
    'st-nuong': { draw: grill, h: [0, 12, 14, 26] },
    'td-guong': { draw: (g, L, x, y, w) => vanity(g, L, x, y, w), h: [0, 20, 28, 28] },
    'td-dao':   { draw: accessories, h: [0, 16, 22, 14] },
    'giat-ke':  { draw: (g, L, x, y, w) => laundryShelf(g, L, x, y, w), h: [8, 18, 26] },
    'giat-ui':  { draw: ironing, h: [0, 8, 16, 30] },
  });
  Object.assign(IA, { roofBack });
})();
