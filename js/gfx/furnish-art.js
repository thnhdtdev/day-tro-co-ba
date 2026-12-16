// Vẽ bộ nội thất (Chương 3 Bước 6, js/systems/furnish.js) + bảng "CÒN PHÒNG" ở cổng (js/systems/ads.js).
//   FurnishArt.draw(g, r, setId, t, lit, now): scene.js gọi trong room() (thay đồ theo kiểu người thuê) và apt() (nửa phòng ngủ).
//     r: { x, w, top, bottom } khung phòng. Đồ kê phía phải giường (giường do scene.js vẽ, màu khung theo bộ: FurnishArt.bed).
//   Lớp 'bang-con-phong' 10.5: bảng treo ở cổng · lớp 'den-gaming' 45.9: đèn LED tím xanh phòng Gaming ban đêm.
//   FurnishArt.preview(setId): ảnh nhỏ một phòng có bộ đó, cho bảng phòng.
(function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const TEXT = '"VT323", monospace';
  const LED = ['#8a5cff', '#4f8cff', '#c05cff', '#38c8ff'];

  // Màu giường theo bộ: { wood, sheet } (null: giữ kiểu cũ)
  const BED = {
    'toi-gian': { wood: '#d9b382', sheet: '#e9eef2' },
    vintage: { wood: '#7a4c30', sheet: '#c9a46a' },
    pastel: { wood: '#f2b8c6', sheet: '#a8e0cf' },
    gaming: { wood: '#2b2b38', sheet: '#5b4fc4' },
    'gia-dinh': { wood: '#a8744f', sheet: '#f2c14e' },
  };

  const ART = {
    // Kệ trắng nhiều ngăn, sách, chậu cây nhỏ; đồng hồ tròn trên tường
    'toi-gian'(g, x, top, fl) {
      R(g, x + 44, fl - 21, 12, 18, '#f4f1ea'); R(g, x + 44, fl - 21, 12, 1, '#ffffff'); R(g, x + 55, fl - 21, 1, 18, '#d9d2c2');
      for (const y of [fl - 15, fl - 9]) R(g, x + 45, y, 10, 1, '#d9d2c2');
      R(g, x + 46, fl - 19, 2, 4, '#3d6fa8'); R(g, x + 48, fl - 18, 1, 3, '#e5534b'); R(g, x + 49, fl - 19, 2, 4, '#c9c2b0');   // sách
      R(g, x + 51, fl - 13, 3, 4, '#9aa3ad'); R(g, x + 46, fl - 7, 4, 3, '#c9a46a');                                         // hộp, giỏ
      R(g, x + 52, fl - 24, 3, 3, '#ffffff'); R(g, x + 51, fl - 27, 5, 3, '#6cc08b'); R(g, x + 52, fl - 28, 2, 1, '#8fd6a6');   // cây trên kệ
      R(g, x + 38, fl - 7, 4, 4, '#ffffff'); R(g, x + 38, fl - 7, 4, 1, '#d9d2c2');                                          // cây dưới sàn
      R(g, x + 37, fl - 12, 6, 5, '#5f9e58'); R(g, x + 38, fl - 14, 2, 2, '#77b86e'); R(g, x + 41, fl - 13, 1, 1, '#77b86e');
      R(g, x + 40, top + 22, 5, 5, '#2b2b33'); R(g, x + 41, top + 23, 3, 3, '#ffffff'); R(g, x + 42, top + 24, 1, 1, '#2b2b33');   // đồng hồ
    },
    // Bàn gỗ nâu + radio cũ, đèn cây chao vàng, tranh khung gỗ
    vintage(g, x, top, fl, lit) {
      R(g, x + 37, fl - 9, 12, 2, '#7a4c30'); R(g, x + 37, fl - 9, 12, 1, '#9a6a48'); R(g, x + 38, fl - 7, 1, 4, '#5b3a24'); R(g, x + 47, fl - 7, 1, 4, '#5b3a24');
      R(g, x + 39, fl - 14, 8, 5, '#8a5a3c'); R(g, x + 39, fl - 14, 8, 1, '#a8744f');                                       // radio
      R(g, x + 40, fl - 12, 4, 2, '#e8d9b0'); R(g, x + 45, fl - 12, 1, 1, '#c9a24a'); R(g, x + 45, fl - 11, 1, 1, '#2b2b33');
      R(g, x + 44, fl - 17, 1, 3, '#5b4636');                                                                                 // ăng-ten radio
      R(g, x + 54, fl - 24, 1, 21, '#5b4636'); R(g, x + 52, fl - 4, 5, 1, '#3a2a22');                                        // đèn cây
      R(g, x + 51, fl - 28, 7, 2, lit ? '#ffd98a' : '#e0b45a'); R(g, x + 52, fl - 26, 5, 2, lit ? '#f2c14e' : '#c9963a');
      R(g, x + 42, top + 19, 11, 9, '#7a4c30'); R(g, x + 43, top + 20, 9, 7, '#a9c9d8');                                       // tranh khung gỗ
      R(g, x + 43, top + 24, 9, 3, '#6b8f5a'); R(g, x + 47, top + 23, 3, 1, '#6b8f5a'); R(g, x + 49, top + 21, 2, 2, '#f2c14e');
    },
    // Tủ đầu giường mint + đèn hồng, gấu bông, ảnh polaroid, dây đèn nhấp nháy
    pastel(g, x, top, fl, lit, now, w) {
      R(g, x + 46, fl - 11, 10, 8, '#a8e0cf'); R(g, x + 46, fl - 11, 10, 1, '#c9f0e2'); R(g, x + 46, fl - 7, 10, 1, '#86c4b0');
      R(g, x + 50, fl - 9, 2, 1, '#f2b8c6'); R(g, x + 50, fl - 5, 2, 1, '#f2b8c6');
      R(g, x + 48, fl - 16, 5, 3, lit ? '#ffd6e0' : '#f2b8c6'); R(g, x + 50, fl - 13, 1, 2, '#e9a3b8');                     // đèn ngủ hồng
      R(g, x + 38, fl - 8, 6, 5, '#c98a5a'); R(g, x + 39, fl - 12, 4, 4, '#d9a070');                                        // gấu bông
      R(g, x + 38, fl - 13, 2, 2, '#c98a5a'); R(g, x + 42, fl - 13, 2, 2, '#c98a5a');
      R(g, x + 40, fl - 10, 1, 1, '#2b2b33'); R(g, x + 41, fl - 9, 1, 1, '#2b2b33'); R(g, x + 38, fl - 7, 6, 1, '#f2b8c6');
      for (let k = 0; k < 3; k++) { R(g, x + 42 + k * 5, top + 21 + (k % 2), 4, 5, '#ffffff'); R(g, x + 43 + k * 5, top + 22 + (k % 2), 2, 2, ['#f2b8c6', '#a8e0cf', '#ffd166'][k]); }   // polaroid
      const c = ['#f2b8c6', '#a8e0cf', '#ffe08a'], blink = Math.floor(now * 2);
      for (let k = 0; k < w - 8; k += 4) R(g, x + 4 + k, top + 4 + (k % 8 ? 1 : 0), 1, 1, (k / 4 + blink) % 3 === 0 && lit ? '#ffffff' : c[(k / 4) % 3]);
    },
    // Bàn gaming, 2 màn hình, ghế gaming đỏ đen, dải LED trên trần
    gaming(g, x, top, fl, lit, now, w) {
      R(g, x + 36, fl - 13, 22, 2, '#2b2b38'); R(g, x + 36, fl - 13, 22, 1, '#4b4b5e'); R(g, x + 37, fl - 11, 1, 8, '#22222c'); R(g, x + 56, fl - 11, 1, 8, '#22222c');
      R(g, x + 38, fl - 22, 9, 7, '#1a1a22'); R(g, x + 48, fl - 22, 9, 7, '#1a1a22');                                       // 2 màn hình
      const k = Math.floor(now * 1.5) % 4;
      R(g, x + 39, fl - 21, 7, 5, lit ? LED[k] : '#30304a'); R(g, x + 49, fl - 21, 7, 5, lit ? LED[(k + 2) % 4] : '#30304a');
      if (lit) { R(g, x + 40, fl - 19, 3, 1, '#ffffff'); R(g, x + 51, fl - 20, 2, 2, '#ffd166'); }
      R(g, x + 42, fl - 15, 1, 2, '#1a1a22'); R(g, x + 52, fl - 15, 1, 2, '#1a1a22');
      R(g, x + 44, fl - 14, 6, 1, '#4b4b5e');                                                                                 // bàn phím
      R(g, x + 43, fl - 20, 6, 10, '#c8362b'); R(g, x + 44, fl - 20, 4, 10, '#22252b'); R(g, x + 43, fl - 20, 6, 1, '#e5534b');   // ghế gaming
      R(g, x + 42, fl - 10, 8, 2, '#22252b'); R(g, x + 45, fl - 8, 2, 3, '#4b4f5a'); R(g, x + 42, fl - 5, 8, 1, '#4b4f5a');
      for (let i = 0; i < w - 4; i += 2) R(g, x + 2 + i, top + 2, 2, 1, lit ? LED[(Math.floor(i / 6) + k) % 4] : '#3a3a52');   // dải LED
    },
    // Cũi em bé + chuông treo, thảm chơi ô màu, bàn ăn nhỏ
    'gia-dinh'(g, x, top, fl, lit, now) {
      R(g, x + 27, fl - 3, 12, 2, '#ffd166');
      for (let k = 0; k < 4; k++) R(g, x + 27 + k * 3, fl - 3, 3, 2, ['#e5534b', '#6cc08b', '#7fc8f8', '#ffd166'][k]);     // thảm chơi
      R(g, x + 30, fl - 5, 2, 2, '#e5534b'); R(g, x + 35, fl - 5, 2, 2, '#7fc8f8');                                        // đồ chơi
      R(g, x + 40, fl - 14, 12, 1, '#f4f1ea'); R(g, x + 40, fl - 6, 12, 1, '#f4f1ea');                                      // cũi
      for (let i = 0; i <= 12; i += 2) R(g, x + 40 + i, fl - 14, 1, 11, '#f4f1ea');
      R(g, x + 41, fl - 9, 10, 3, '#9fd0f0'); R(g, x + 43, fl - 11, 3, 2, '#ffe0c8');                                       // mền, em bé
      R(g, x + 46, top + 14, 1, fl - top - 30, '#c9c2b0');                                                                    // chuông treo
      const sw = Math.round(Math.sin(now * 1.5));
      R(g, x + 43 + sw, fl - 17, 2, 2, '#f2b8c6'); R(g, x + 46 + sw, fl - 18, 2, 2, '#ffd166'); R(g, x + 49 + sw, fl - 17, 2, 2, '#a8e0cf');
      R(g, x + 53, fl - 9, 6, 2, '#a8744f'); R(g, x + 54, fl - 7, 1, 4, '#7a4c30'); R(g, x + 57, fl - 7, 1, 4, '#7a4c30');    // bàn ăn nhỏ
      R(g, x + 54, fl - 11, 2, 2, '#f4f1ea'); R(g, x + 56, fl - 10, 2, 1, '#e5534b');
    },
  };

  function draw(g, r, setId, t, lit, now) {
    const f = ART[setId];
    if (f) f(g, r.x, r.top, r.bottom, !!lit, now || performance.now() / 1000, r.w);
  }

  // Đèn LED phòng Gaming ban đêm (người ở đang ở nhà, đèn bật): ánh tím xanh khắp phòng, sáng ra cửa sổ
  function glow(g) {
    if (!DTC.Furnish || !DTC.Furnish.on || DTC.Clock.night < 0.3 || DTC.BigEvents.blackout) return;
    const now = performance.now() / 1000, P = DTC.People;
    for (const L of DTC.House.builtLayouts()) {
      const st = DTC.House.get(L.id);
      if (!st || st.set !== 'gaming' || !st.tenant || (L.apt && DTC.Apts.closed(L.id)) || !(P && P.lampOn(L.id))) continue;
      const x = L.apt ? L.x + L.half : L.x, w = L.apt ? L.half : L.w, k = Math.floor(now * 1.5) % 4;
      const c = k % 2 ? 'rgba(110, 70, 255, ' : 'rgba(60, 130, 255, ';
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = c + 0.16 * DTC.Clock.night + ')'; g.fillRect(x, L.top, w, L.bottom - L.top);
      g.fillStyle = c + 0.4 * DTC.Clock.night + ')'; g.fillRect(x + 22, L.top + 8, 18, 12);   // cửa sổ
      g.restore();
    }
  }

  // Bảng "CÒN PHÒNG" treo trên song cổng (có phòng trống). Metro chạy: thêm dòng "GẦN GA 5 PHÚT"
  function sign(g) {
    if (!DTC.Ads || !DTC.Ads.signUp) return;
    const D = DTC.data.house, G = D.gate, ga = DTC.Ads.signGa;
    const x = G.x + 4, y = D.ceilY + 18, w = G.w - 8, h = ga ? 14 : 9;
    R(g, x + 3, y - 3, 1, 3, '#4b4f5a'); R(g, x + w - 4, y - 3, 1, 3, '#4b4f5a');           // dây treo
    R(g, x, y, w, h, '#f4f1ea'); R(g, x, y, w, 1, '#ffffff'); R(g, x, y + h - 1, w, 1, '#c9c2b0');
    R(g, x, y, 1, h, '#c8362b'); R(g, x + w - 1, y, 1, h, '#c8362b');
    g.save();
    g.font = '5px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#c8362b';
    g.fillText('CÒN PHÒNG', x + w / 2, y + 6.5);
    if (ga) { g.fillStyle = '#2f6e5a'; g.fillText('GẦN GA 5\'', x + w / 2, y + 12); }
    g.restore();
  }

  // Ảnh xem trước cho bảng phòng: một phòng trống có bộ này
  const cache = {};
  function preview(setId) {
    if (cache[setId]) return cache[setId];
    const c = document.createElement('canvas'); c.width = 60; c.height = 46;
    const g = c.getContext('2d'), fl = 46, b = BED[setId];
    R(g, 0, 0, 60, 46, '#efe4cf'); R(g, 0, 0, 60, 2, '#d9c9aa'); R(g, 0, fl - 10, 60, 1, '#d9c9aa'); R(g, 0, fl - 9, 60, 6, '#e6d8bc');
    R(g, 0, fl - 3, 60, 3, '#b58f6a'); R(g, 0, fl - 3, 60, 1, '#c9a47e');
    R(g, 21, 7, 20, 14, '#7a5a40'); R(g, 22, 8, 18, 12, '#aad6e6');
    R(g, 4, fl - 7, 22, 4, b.wood); R(g, 4, fl - 13, 2, 8, b.wood); R(g, 5, fl - 10, 21, 3, '#ece6d8'); R(g, 6, fl - 12, 6, 3, '#ffffff');
    R(g, 18, fl - 12, 7, 3, b.sheet);
    draw(g, { x: 0, w: 60, top: 0, bottom: fl }, setId, null, true, 0);
    return (cache[setId] = c);
  }

  DTC.FurnishArt = { draw, preview, bed: id => BED[id] || null };

  DTC.module('FurnishScene', {
    init() {
      DTC.Render.layer('bang-con-phong', 10.5, sign);
      DTC.Render.layer('den-gaming', 45.9, glow);
    },
  });
})();
