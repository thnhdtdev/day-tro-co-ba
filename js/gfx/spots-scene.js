// Vẽ chỗ cho thuê quanh dãy (js/systems/spots.js). Chỉ để nhìn.
//   - Biển quảng cáo trên mái (màu, chữ theo bên thuê; rách thì có mảng bay phần phật; tối có đèn rọi).
//   - Cột ăng-ten trên mái (khung sắt, chảo sóng, đèn đỏ chớp).
//   - Xe bánh mì trước cổng: giờ bán có chị bán đứng sau xe, dù sọc; ngoài giờ trùm bạt.
// Bấm vào biển / cột / xe: mở bảng Nâng cấp (phần Kiếm thêm).
// Lớp vẽ: 10.4 biển, cột trên mái · 21.3 xe bánh mì ngoài hẻm · 45.6 đèn biển, đèn xe
(function () {
  const H = DTC.data.house;
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const ramp = c => DTC.Palette.ramp(c);
  const TEXT = '"VT323", monospace';
  const SP = () => DTC.Spots;
  // Mặt mái / sàn sân thượng (chỗ đặt chân cột)
  const surface = () => DTC.House.roofTop() - (DTC.House.topFloor() > 0 ? 6 : 0);
  const BOARD = () => { const y = surface(); return { x: 140, y: y - 26, w: 74, h: 18, base: y }; };
  const TOWER = () => { const y = surface(); return { x: 52, y: y - 52, w: 12, h: 52, base: y }; };
  const CART = { x: 46, w: 24, y: H.groundY + 9 };       // ngoài hẻm, cạnh cổng (trước P1)
  const hour = () => DTC.Clock.hour;
  const cartOpen = cur => { const o = SP().def('xe').open, h = hour(); return (h >= o[0] && h < o[1]) || (cur.night && h >= 17 && h < 21); };

  function board(g) {
    const cur = SP().cur('bien');
    if (!cur) return;
    const k = SP().kindOf('bien', cur.kind), b = BOARD(), c = ramp(k.color), t = performance.now() / 1000;
    R(g, b.x + 6, b.y + b.h, 2, b.base - b.y - b.h, '#5b5f68'); R(g, b.x + b.w - 8, b.y + b.h, 2, b.base - b.y - b.h, '#5b5f68');   // chân
    R(g, b.x + 7, b.y + b.h + 2, b.w - 14, 1, '#5b5f68');
    R(g, b.x, b.y, b.w, b.h, '#3a2a22'); R(g, b.x + 1, b.y + 1, b.w - 2, b.h - 2, c[2]); R(g, b.x + 1, b.y + 1, b.w - 2, 2, c[1]);
    if (k.id === 'co-lien') { R(g, b.x + 1, b.y + b.h - 5, b.w - 2, 4, '#ffd166'); }                                    // dải vàng chói
    if (k.id === 'mat-lanh') { R(g, b.x + 4, b.y + 4, 5, 10, '#f4f1ea'); R(g, b.x + 5, b.y + 3, 3, 1, '#d6302a'); }        // chai nước
    if (k.id === 'song-xanh') for (let i = 0; i < 3; i++) R(g, b.x + 5 + i * 2, b.y + 12 - i * 3, 1, 2 + i * 3, '#f4f1ea');   // cột sóng
    g.font = '7px ' + TEXT; g.textAlign = 'center'; g.fillStyle = k.id === 'co-lien' ? '#ffd166' : '#ffffff';
    g.fillText(k.sign, b.x + b.w / 2 + 3, b.y + 11);
    if (cur.torn) {                                                                                                         // rách, bay phần phật
      const flap = Math.round(Math.sin(t * 9) * 2);
      R(g, b.x + 44, b.y + 2, 14, 12, '#6f6a73'); R(g, b.x + 58 + flap, b.y + 4, 6, 8, c[2]); R(g, b.x + 60 + flap, b.y + 12, 3, 3, c[3]);
    }
  }
  function tower(g) {
    const cur = SP().cur('angten');
    if (!cur) return;
    const T = TOWER(), cx = T.x + T.w / 2, t = performance.now() / 1000;
    for (let y = T.y; y < T.base; y++) {                                                                                    // hai chân thu nhỏ dần lên đỉnh
      const k = (y - T.y) / T.h, half = 1 + k * (T.w / 2 - 1);
      R(g, cx - half, y, 1, 1, '#8a8f99'); R(g, cx + half - 1, y, 1, 1, '#8a8f99');
      if ((y - T.y) % 6 === 0) R(g, cx - half, y, half * 2, 1, '#a3aab3');                                                // thanh ngang
    }
    for (let y = T.y + 6; y < T.base - 6; y += 12) { R(g, cx - 4, y + 2, 3, 3, '#3a2a22'); R(g, cx + 1, y + 7, 3, 3, '#3a2a22'); }   // chéo (gợi)
    R(g, cx - 7, T.y + 12, 4, 7, '#eef2f5'); R(g, cx - 8, T.y + 13, 1, 5, '#c9d1d8');                                       // ăng-ten bảng
    R(g, cx + 4, T.y + 14, 4, 7, '#eef2f5'); R(g, cx + 8, T.y + 15, 1, 5, '#c9d1d8');
    R(g, cx - 3, T.y + 26, 6, 5, '#d9dee4'); R(g, cx - 2, T.y + 27, 4, 3, '#eef2f5');                                       // chảo
    R(g, cx, T.y - 4, 1, 4, '#5b5f68');
    R(g, cx - 1, T.y - 6, 3, 2, Math.floor(t * 1.5) % 2 ? '#ff4a3d' : '#7a2a2a');                                           // đèn đỏ chớp
  }
  function cart(g) {
    const cur = SP().cur('xe');
    if (!cur) return;
    const x = CART.x, y = CART.y, open = cartOpen(cur);
    if (open) {
      DTC.Sprites.draw(g, cur.look, x - 6, y - 1, 'right', 0, 'vui');                                                       // chị bán đứng cạnh xe
      R(g, x + 11, y - 36, 1, 22, '#5b5f68');                                                                                // cán dù
      for (let i = 0; i < 6; i++) R(g, x + 1 + i * 4, y - 38 + (i === 0 || i === 5 ? 1 : 0), 4, 3, i % 2 ? '#f4f1ea' : '#e5534b');   // dù sọc
    }
    R(g, x + 2, y - 4, 4, 4, '#2b2b33'); R(g, x + 18, y - 4, 4, 4, '#2b2b33');                                             // bánh xe
    R(g, x, y - 12, CART.w, 8, '#c9a46a'); R(g, x, y - 12, CART.w, 1, '#e0bf86');                                         // thân xe
    if (open) {
      R(g, x + 1, y - 20, CART.w - 2, 8, '#dfeef5'); R(g, x + 1, y - 20, CART.w - 2, 1, '#ffffff');                         // tủ kính
      for (let i = 0; i < 3; i++) { R(g, x + 3 + i * 7, y - 16, 5, 3, '#e8b070'); R(g, x + 4 + i * 7, y - 17, 3, 1, '#f4c890'); }
      R(g, x, y - 23, CART.w, 3, '#d6302a'); g.font = '5px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#ffd166';
      g.fillText('BÁNH MÌ', x + CART.w / 2, y - 20.5);
    } else {
      R(g, x, y - 20, CART.w, 9, '#3d6fa8'); R(g, x, y - 20, CART.w, 1, '#5f8fc8'); R(g, x + 4, y - 15, 1, 4, '#2f5a8a'); R(g, x + 15, y - 17, 1, 6, '#2f5a8a');   // trùm bạt
    }
  }
  function glow(g) {
    const d = DTC.Clock.night;
    if (d <= 0.15 || !DTC.state || !DTC.state.spots || DTC.BigEvents.lightsOut) return;
    g.save(); g.globalCompositeOperation = 'lighter';
    if (SP().cur('bien')) { const b = BOARD(); g.fillStyle = 'rgba(110, 90, 40, ' + 0.45 * d + ')'; g.fillRect(b.x, b.y, b.w, b.h); }
    const cx = SP().cur('xe');
    if (cx && cartOpen(cx)) { g.fillStyle = 'rgba(120, 90, 30, ' + 0.5 * d + ')'; g.fillRect(CART.x - 4, CART.y - 24, CART.w + 8, 26); }
    g.restore();
  }

  DTC.module('SpotsScene', {
    hem: true,                // chỉ bấm được khi đứng dãy hẻm 47 (main.js; Chương 4 nhiều dãy)
    init() {
      DTC.Render.layer('cho-thue-mai', 10.4, g => { if (DTC.state && DTC.state.spots) { tower(g); board(g); } }, 'hem');
      DTC.Render.layer('xe-banh-mi', 21.3, g => { if (DTC.state && DTC.state.spots) cart(g); }, 'hem');
      DTC.Render.layer('cho-thue-den', 45.6, glow, 'hem');
    },
    // Bấm biển / cột / xe đang cho thuê: mở bảng Nâng cấp (Kiếm thêm)
    tap(x, y) {
      if (!DTC.state || !DTC.state.spots) return false;
      const b = BOARD(), T = TOWER();
      const hit = (SP().cur('bien') && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.base)
        || (SP().cur('angten') && x >= T.x - 3 && x <= T.x + T.w + 3 && y >= T.y - 6 && y <= T.base)
        || (SP().cur('xe') && x >= CART.x - 14 && x <= CART.x + CART.w + 2 && y >= CART.y - 38 && y <= CART.y + 1);
      if (!hit) return false;
      DTC.Sound.play('click');
      DTC.SharedPanel.open();
      return true;
    },
  });
})();
