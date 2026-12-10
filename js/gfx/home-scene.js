// Cảnh Nhà mình ở xóm Hoa Sứ (KICH-BAN-NHA.md). Cảnh riêng, không dính cảnh dãy trọ: chỉ vẽ khi DTC.Render.where === 'home'.
// Bước 0: nhà cũ của Cô Ba (nhà cấp 4 xuống cấp: mái ngói rêu, tường mốc, dột có xô hứng), 3 khu: phòng khách · phòng ngủ (có góc làm việc) · bếp,
//   sân trước có cổng sắt rỉ, nhà bà Chín (bán xôi buổi sáng) bên phải, nhà anh Lộc bên trái.
//   13 món (js/gfx/home-art.js) vẽ đúng cấp; đồ chưa làm (salon, TV đít bự, bàn thờ ông bà, kệ bếp) vẽ cấp 0 cố định.
//   Chủ trọ đi theo giờ: ngủ, nấu ăn, đi làm (vắng 8:00–17:30), xem TV, ngồi máy tính.
//   Bấm vào món → DTC.HomePanel.item(id). Bấm bà Chín → bà nói một câu.
(function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const rgb = a => 'rgb(' + a.join(',') + ')';
  const A = () => DTC.HomeArt;
  const H = () => DTC.Home;
  const now = () => performance.now() / 1000;
  const PLACE = 'home';

  const G = { ceilY: 114, floorY: 160, groundY: 177, roofY: 96 };
  const HOUSE = { x0: 42, x1: 258 };
  const ROOMS = { pk: [44, 120, '#e6d8bb'], ng: [122, 204, '#d8e0c8'], bep: [206, 256, '#ece2cc'] };
  const WINDOW = { x: 127, y: 123, w: 15, h: 12 };
  const COUNTER = { x: 207, w: 31, top: 146 };
  // Chỗ đặt từng món (góc trên trái của ô vẽ, xem home-art.js). Một số món đổi chỗ theo cấp (quạt đứng dưới sàn, máy lạnh trên tường).
  const POS = {
    'ng-giuong': () => ({ x: 124, y: G.floorY - 22 }),
    'ng-mat': L => L === 2 || L === 3 ? { x: 127, y: 112 } : L === 4 ? { x: 150, y: G.ceilY } : { x: 150, y: G.floorY - 44 },
    'ng-tu': () => ({ x: 189, y: G.floorY - 28 }),
    'ng-den': () => ({ x: 146, y: G.ceilY }),
    'ng-tranh': () => ({ x: 170, y: 121 }),
    'lv-ban': () => ({ x: 166, y: G.floorY - 13 }),
    'lv-may': () => ({ x: 170, y: G.floorY - 13 + A().ART['lv-ban'].top[H().level('lv-ban')] - 9 }),
    'bep-nau': () => ({ x: COUNTER.x + 1, y: COUNTER.top - 22 }),
    'bep-do': () => ({ x: COUNTER.x + 17, y: COUNTER.top - 12 }),
    'bep-lanh': () => ({ x: 241, y: G.floorY - 24 }),
    'tho-thantai': () => ({ x: 46, y: G.floorY - 13 }),
    'mt-an': () => ({ x: 35, y: 130 }),
    'v-chau': () => ({ x: WINDOW.x, y: WINDOW.y + WINDOW.h - 8 }),
  };
  // Đồ cố định (vẽ trong house()), bấm vào báo "sắp có": [x, y, w, h, tên]
  const SOON = [[53, 113, 16, 14, 'Bàn thờ ông bà'], [69, 141, 30, 19, 'Bộ salon'], [100, 133, 19, 27, 'TV'], [206, 145, 33, 15, 'Kệ bếp'], [88, 153, 9, 7, 'Xô hứng dột']];
  const box = (id, L) => { const p = POS[id](L), a = A().ART[id]; return { x: p.x, y: p.y, w: a.w, h: a.h }; };

  // ---------- Trời, phố xa ----------
  const SKY = { dayTop: [143, 203, 230], dayLow: [196, 230, 240], nightTop: [21, 27, 54], nightLow: [42, 50, 88], dusk: [244, 182, 122] };
  function sky(g, v) {
    const d = DTC.Clock.night, dusk = Math.max(0, 1 - Math.abs(d - 0.45) / 0.45) * 0.55;
    const top = mix(SKY.dayTop, SKY.nightTop, d), low = mix(mix(SKY.dayLow, SKY.nightLow, d), SKY.dusk, dusk);
    const y0 = v.top, Hh = G.groundY - y0;
    for (let i = 0; i < 6; i++) R(g, v.left, y0 + Math.floor(Hh * 0.55 * i / 6), v.W, Hh, rgb(mix(top, low, i / 5)));
    if (d > 0.6) {
      g.fillStyle = 'rgba(255, 250, 220, ' + (d - 0.6) * 2 + ')';
      for (let x = Math.floor(v.left / 7) * 7; x < v.right; x += 7) if (hash(x + 3) > 0.75) g.fillRect(x, Math.floor(y0 + hash(x + 11) * (80 - y0)), 1, 1);
    }
    // nhà xa: thấp hơn bên hẻm 47 (khu dân cư)
    const haze = mix(SKY.dayLow, SKY.nightLow, d);
    for (let cx = Math.floor(v.left / 22) * 22 - 22; cx < v.right + 22; cx += 22) {
      const i = cx / 22, w = 18 + Math.floor(hash(i + 2) * 5), top2 = 78 + Math.floor(hash(i + 0.7) * 34);
      const body = mix(mix([200, 180, 160], haze, 0.5), [20, 24, 48], d * 0.6);
      R(g, cx, top2, w, G.groundY - top2, rgb(body)); R(g, cx, top2, w, 2, rgb(mix(body, [0, 0, 0], 0.2)));
      for (let fy = top2 + 6; fy < G.ceilY; fy += 11) {
        const lit = d > 0.5 && hash(i * 5 + fy) > 0.5;
        R(g, cx + 4, fy, 4, 4, lit ? '#ffd98a' : rgb(mix(body, [40, 50, 80], 0.4)));
      }
    }
    // cột điện, dây điện
    const c = d > 0.5 ? '#1a1c2c' : '#3c3a48';
    R(g, 348, 52, 3, G.groundY - 52, '#5b5866'); R(g, 341, 58, 17, 2, '#5b5866');
    g.fillStyle = c;
    for (let k = 0; k < 2; k++) for (let x = Math.floor(v.left); x < v.right; x++) {
      const u = (((349 - x) % 120) + 120) % 120 / 120;
      g.fillRect(x, 60 + k * 3 + Math.round(9 * u * (1 - u)), 1, 1);
    }
  }

  // ---------- Mặt đất: sân xi măng trước nhà, hẻm ----------
  function ground(g, v) {
    const C = DTC.CONFIG.view;
    R(g, v.left, G.floorY, v.W, G.groundY - G.floorY, '#b4ab9c');
    for (let x = Math.floor(v.left / 16) * 16; x < v.right; x += 16) { R(g, x, G.floorY + 6 + (hash(x) > 0.5 ? 2 : 0), 6, 1, '#a39a8b'); }
    R(g, v.left, G.groundY, v.W, C.H - G.groundY, '#5d5866'); R(g, v.left, G.groundY, v.W, 2, '#8c8690');
    for (let x = Math.floor(v.left / 14) * 14; x < v.right; x += 14) if (hash(x + 5) > 0.7) R(g, x + 3, G.groundY + 5 + Math.floor(hash(x + 1) * 15), 3, 1, '#524e5a');
    if (v.bottom > C.H) {
      R(g, v.left, C.H, v.W, 2, '#8c8690'); R(g, v.left, C.H + 2, v.W, v.bottom - C.H - 2, '#a59d90');
      for (let x = Math.floor(v.left / 12) * 12; x < v.right; x += 12) R(g, x, C.H + 2, 1, v.bottom - C.H - 2, '#968e82');
    }
    // sân trước nhà mình: đất, cỏ dại
    R(g, 0, G.floorY, HOUSE.x0, 4, '#8f8466');
    for (let x = 1; x < HOUSE.x0 - 2; x += 3) if (hash(x + 40) > 0.35) R(g, x, G.floorY - 2 - Math.floor(hash(x) * 3), 1, 3 + Math.floor(hash(x) * 2), hash(x + 1) > 0.5 ? '#6f9a4a' : '#86ad5a');
  }

  // ---------- Nhà hàng xóm (mặt tiền, không cắt) ----------
  function neighbors(g, t) {
    const h = DTC.Clock.hour, d = DTC.Clock.night;
    // Nhà anh Lộc (trái): 2 tầng, xanh ngọc, ban công có chậu cây; xe máy xanh lá đậu trước
    R(g, -82, 66, 76, G.floorY - 66, '#a7c7b9'); R(g, -82, 66, 76, 3, '#8fb0a2'); R(g, -84, 64, 80, 2, '#7d978c');
    R(g, -82, 110, 76, 3, '#8fb0a2'); for (let x = -80; x < -8; x += 4) R(g, x, 102, 1, 8, '#5b5866'); R(g, -82, 101, 76, 1, '#5b5866');
    R(g, -74, 74, 14, 18, '#6d8f88'); R(g, -40, 74, 14, 18, '#6d8f88'); R(g, -73, 75, 12, 16, d > 0.5 ? '#ffd98a' : '#8fc3d6'); R(g, -39, 75, 12, 16, '#8fc3d6');
    R(g, -60, 120, 26, 40, '#5b5866'); for (let y = 122; y < 160; y += 3) R(g, -59, y, 24, 1, '#77737f');
    R(g, -78, 98, 5, 4, '#c8553d'); R(g, -77, 95, 3, 3, '#4f9e6a'); R(g, -18, 98, 5, 4, '#c8553d'); R(g, -17, 94, 3, 4, '#6cc08b');
    bike(g, -30, G.floorY + 12, '#2f9e57', h >= 7.5 && h < 19);
    // Nhà bà Chín (phải): 1 trệt + gác, vàng, cửa sắt xếp, bảng XÔI
    R(g, 262, 104, 84, G.floorY - 104, '#e8cf96'); R(g, 260, 100, 88, 4, '#9aa3ad'); R(g, 260, 99, 88, 1, '#c4ccd4');
    R(g, 300, 110, 16, 10, '#a07a50'); R(g, 301, 111, 14, 8, d > 0.4 ? '#ffd98a' : '#c9e3ec');
    const open = h >= 5.5 && h < 21;
    R(g, 270, 128, 26, 32, open ? '#4a3a32' : '#8a8f99');
    if (!open) for (let y = 129; y < 160; y += 3) R(g, 270, y, 26, 1, '#6d727c'); else { R(g, 272, 140, 8, 6, '#a46b43'); R(g, 284, 136, 9, 10, '#d8cbb0'); }
    R(g, 304, 130, 20, 14, '#a07a50'); R(g, 305, 131, 18, 12, d > 0.4 ? '#ffd98a' : '#c9e3ec'); for (let x = 307; x < 323; x += 4) R(g, x, 131, 1, 12, '#5b5866');
    R(g, 330, 126, 12, 9, '#c8443a'); R(g, 330, 126, 12, 1, '#e5534b');
    g.fillStyle = '#fff4dc'; g.font = '8px "VT323", monospace'; g.textBaseline = 'top'; g.fillText('XÔI', 331, 126);
    R(g, 340, 150, 5, 10, '#c8553d'); R(g, 339, 146, 7, 4, '#4f9e6a');   // chậu cây
  }
  function bike(g, x, y, c, here) {
    if (!here) return;
    R(g, x, y - 3, 4, 4, '#2b2b33'); R(g, x + 15, y - 3, 4, 4, '#2b2b33'); R(g, x + 1, y - 2, 2, 2, '#8a8f99'); R(g, x + 16, y - 2, 2, 2, '#8a8f99');
    R(g, x + 3, y - 7, 13, 4, c); R(g, x + 6, y - 9, 7, 2, '#2b2b33'); R(g, x + 15, y - 11, 2, 6, '#5b5866'); R(g, x + 14, y - 12, 4, 1, '#2b2b33');
  }

  // ---------- Nhà cũ của Cô Ba (cắt mặt trước) ----------
  function house(g, t) {
    const x0 = HOUSE.x0, x1 = HOUSE.x1;
    // tường trong từng phòng (mốc, ố)
    for (const [k, r] of Object.entries(ROOMS)) {
      R(g, r[0], G.ceilY, r[1] - r[0], G.floorY - G.ceilY, r[2]);
      R(g, r[0], G.floorY - 8, r[1] - r[0], 8, 'rgba(120, 100, 80, 0.12)');
      for (let i = 0; i < 3; i++) {                                         // vết mốc
        const sx = r[0] + 6 + Math.floor(hash(k.length * 9 + i) * (r[1] - r[0] - 16)), sy = G.ceilY + 2 + Math.floor(hash(i + r[0]) * 8);
        g.fillStyle = 'rgba(110, 120, 90, 0.22)'; g.fillRect(sx, sy, 6 + i * 2, 3); g.fillRect(sx + 2, sy + 3, 3, 4 + i);
      }
    }
    // sàn gạch bông cũ
    for (let x = x0 + 2; x < x1 - 2; x += 6) for (let y = G.floorY - 2; y < G.floorY; y++) R(g, x, y, 6, 1, ((x / 6) | 0) % 2 ? '#c9b48e' : '#b59f7a');
    R(g, x0, G.floorY, x1 - x0, 3, '#9b8f80');
    // vách ngăn, tường hai bên, trần
    R(g, 120, G.ceilY, 2, G.floorY - G.ceilY, '#bfae8e'); R(g, 204, G.ceilY, 2, G.floorY - G.ceilY, '#bfae8e');
    R(g, x0, G.ceilY, 2, G.floorY - G.ceilY, '#a9987a'); R(g, x1 - 2, G.ceilY, 2, G.floorY - G.ceilY, '#a9987a');
    R(g, x0 - 2, G.ceilY - 3, x1 - x0 + 4, 3, '#8a7a62');
    // cửa chính (vách trái) mở ra sân
    R(g, 40, 132, 4, 28, '#6b5a4a'); R(g, 41, 133, 2, 27, '#3a2e28');
    // cửa sổ phòng ngủ (có song sắt), cửa sang bếp phía sau
    const W = WINDOW, d = DTC.Clock.night;
    R(g, W.x - 1, W.y - 1, W.w + 2, W.h + 2, '#8a7a62'); R(g, W.x, W.y, W.w, W.h, d > 0.5 ? '#2a3150' : '#a9d6e8');
    for (let x = W.x + 3; x < W.x + W.w; x += 4) R(g, x, W.y, 1, W.h, '#5b5866');
    R(g, W.x - 2, W.y + W.h, W.w + 4, 1, '#a9987a');
    // ----- đồ cố định (chưa làm thành món): bàn thờ ông bà, salon gỗ mọt, TV đít bự, kệ sắt V lỗ bếp, xô hứng dột -----
    R(g, 54, 121, 14, 2, '#7a2a24'); R(g, 55, 123, 1, 3, '#5a201c'); R(g, 66, 123, 1, 3, '#5a201c');
    R(g, 56, 115, 4, 6, '#3a2a22'); R(g, 57, 116, 2, 4, '#c9c6cf'); R(g, 62, 116, 4, 5, '#3a2a22'); R(g, 63, 117, 2, 3, '#d9cba8');
    R(g, 60, 119, 2, 2, '#c9a24a'); g.fillStyle = 'rgba(230,230,235,0.5)'; g.fillRect(61, 116 - (Math.floor(t * 2) % 3), 1, 2);
    R(g, 70, 142, 2, 15, '#7d4f30'); R(g, 70, 150, 28, 3, '#8a5a3a'); R(g, 70, 150, 28, 1, '#a46b43'); R(g, 96, 146, 2, 11, '#7d4f30');
    R(g, 72, 153, 2, 7, '#5c3820'); R(g, 94, 153, 2, 7, '#5c3820'); R(g, 73, 151, 1, 1, '#5c3820'); R(g, 85, 150, 1, 1, '#5c3820'); R(g, 90, 151, 1, 1, '#5c3820');
    R(g, 101, 151, 17, 9, '#7d4f30'); R(g, 101, 151, 17, 1, '#a46b43'); R(g, 103, 155, 13, 1, '#5c3820');
    R(g, 103, 139, 13, 12, '#5b5866'); R(g, 104, 140, 9, 9, DTC.HomeScene.tvOn ? ['#8fb8d8', '#d9e8a8', '#e8b8a8'][Math.floor(t * 2) % 3] : '#2e3640');
    R(g, 114, 141, 1, 6, '#3a3e48'); R(g, 107, 135, 1, 4, '#3a3340'); R(g, 111, 134, 1, 5, '#3a3340');
    R(g, COUNTER.x, COUNTER.top, COUNTER.w, 1, '#9aa0aa'); R(g, COUNTER.x, COUNTER.top + 7, COUNTER.w, 1, '#9aa0aa');
    for (const lx of [COUNTER.x, COUNTER.x + COUNTER.w - 1]) R(g, lx, COUNTER.top, 1, G.floorY - COUNTER.top, '#7d8290');
    R(g, COUNTER.x + 3, COUNTER.top + 2, 3, 5, '#6cc08b'); R(g, COUNTER.x + 8, COUNTER.top + 3, 2, 4, '#e5534b'); R(g, COUNTER.x + 13, COUNTER.top + 3, 5, 4, '#d8cbb0');
    R(g, COUNTER.x + 4, COUNTER.top + 9, 8, 5, '#c8553d'); R(g, COUNTER.x + 19, COUNTER.top + 10, 6, 4, '#3a6fa8');
    R(g, 90, 155, 6, 5, '#d94c3d'); R(g, 90, 155, 6, 1, '#f07a6a');           // xô hứng dột
  }
  // Mái ngói cũ có rêu, ăng-ten TV
  function roof(g) {
    const x0 = HOUSE.x0 - 4, x1 = HOUSE.x1 + 4;
    for (let y = G.roofY, k = 0; y < G.ceilY - 3; y += 3, k++) {
      const inset = Math.max(0, 6 - k * 2);
      R(g, x0 + inset, y, x1 - x0 - inset * 2, 3, k % 2 ? '#a5543a' : '#b8664a');
      for (let x = x0 + inset + (k % 2) * 3; x < x1 - inset; x += 6) R(g, x, y + 2, 1, 1, '#7d3a28');
    }
    R(g, x0 - 2, G.ceilY - 5, x1 - x0 + 4, 2, '#7d3a28');
    for (let i = 0; i < 9; i++) { const x = x0 + 10 + Math.floor(hash(i + 70) * (x1 - x0 - 20)), y = G.roofY + 3 + Math.floor(hash(i + 71) * 12); R(g, x, y, 4, 2, '#6f8a4a'); R(g, x + 1, y - 1, 2, 1, '#86a35a'); }
    R(g, 92, G.roofY + 6, 5, 3, '#4a3a32');                                    // chỗ ngói bể (dột)
    R(g, 230, G.roofY - 14, 1, 16, '#6d727c'); R(g, 224, G.roofY - 12, 13, 1, '#6d727c'); R(g, 226, G.roofY - 9, 9, 1, '#6d727c');
  }
  // Cổng sắt rỉ trước sân (vẽ đè lên người)
  function gate(g) {
    R(g, -6, 138, 6, 25, '#c9b89a'); R(g, -7, 136, 8, 2, '#a9987a');
    for (let x = 2; x < HOUSE.x0 - 4; x += 4) R(g, x, 146, 1, 17, '#6b5a4a');
    R(g, 1, 146, HOUSE.x0 - 6, 1, '#6b5a4a'); R(g, 1, 154, HOUSE.x0 - 6, 1, '#6b5a4a');
    for (let i = 0; i < 6; i++) R(g, 4 + Math.floor(hash(i + 90) * 30), 147 + Math.floor(hash(i + 91) * 14), 1, 1, '#a0603a');
  }

  // ---------- Các món theo cấp ----------
  function items(g, t) {
    const sit = actor && actor.at;
    for (const id of Object.keys(POS)) {
      if (!A().has(id)) continue;
      const L = H().level(id), p = POS[id](L);
      A().draw(g, id, L, p.x, p.y, t, id === 'lv-may' && sit === 'desk');
    }
  }

  // ---------- Chủ trọ: lịch trong ngày ----------
  // spot: chỗ đứng (x, hướng). out: đi làm ở dãy trọ, không có ở nhà.
  const SPOT = {
    bed: { x: 132, dir: 'down' }, kitchen: { x: 226, dir: 'up' }, sofa: { x: 84, dir: 'down' },
    desk: { x: 177, dir: 'up' }, door: { x: 46, dir: 'left' }, out: { x: -4, dir: 'left' },
  };
  function plan(h) {
    if (h < 6.6 || h >= 22.6) return 'bed';
    if (h < 7.5) return 'kitchen';
    if (h < 17.6) return 'out';
    if (h < 19) return 'kitchen';
    if (h < 21) return 'sofa';
    return 'desk';
  }
  let actor = null;
  const SPEED = 26;
  function update(dt) {
    if (!DTC.state || !DTC.state.home) return;
    const want = plan(DTC.Clock.hour), sp = SPOT[want];
    if (!actor) { actor = { x: sp.x, dir: sp.dir, at: want, frame: 0, walk: 0 }; return; }
    if (Math.abs(actor.x - sp.x) < 0.6) { actor.x = sp.x; actor.at = want; actor.dir = sp.dir; actor.frame = 0; return; }
    actor.at = null;
    const step = Math.sign(sp.x - actor.x) * Math.min(Math.abs(sp.x - actor.x), SPEED * DTC.CONFIG.people.walkMul * dt);
    actor.x += step; actor.dir = step < 0 ? 'left' : 'right';
    actor.walk += dt; actor.frame = 1 + (Math.floor(actor.walk * 6) % 2);
  }
  const home = () => actor && !(actor.at === 'out' || (actor.x < 2 && actor.at !== 'bed'));
  // đang đi ngang sân (ra / vô cổng) thì đội mũ bảo hiểm (Bước 2: mũ mua trong bảng Xe; mũ cũ cũng đội)
  const inYard = () => actor && actor.at == null && actor.x < HOUSE.x0;
  const helmets = {};
  function helmetLook(look) {
    const L = DTC.Garage.helmet, c = DTC.data.garage.helmetColor[L] || '#8a8f99';
    return helmets[c] || (helmets[c] = Object.assign({}, look, { gear: (look.gear || []).concat('mu-bao-hiem'), acc: c }));
  }
  function bikeBox() {
    if (!actor || !home() || !DTC.Garage.ready) return null;
    const X = DTC.state.home.xe, i = X.moto, s = DTC.XeArt.size(i), x = HOUSE.x0 - 3 - s.w, y = G.floorY + 4;
    return { i, x, y, w: s.w, h: s.h, o: { lock: X.acc.lock, helmet: X.acc.helmet, mod: X.acc.mod, plate: !!X.plate, t: performance.now() / 1000 } };
  }
  function cargoBox() {
    if (!DTC.Garage.ready || !DTC.state.home.xe.cargo) return null;
    const i = DTC.state.home.xe.cargo, s = DTC.XeArt.cargoSize(i);
    return { i, x: -88, y: G.floorY + 12, w: s.w, h: s.h };
  }
  function drawPeople(g, t) {
    const look = DTC.Profile.look;
    if (actor && home()) {
      if (actor.at === 'bed') {
        const L = H().level('ng-giuong'), p = POS['ng-giuong'](L), top = p.y + 22 - A().ART['ng-giuong'].head[L];
        const cv = DTC.Sprites.get(look, 'down', 0, 'ngu');
        g.drawImage(cv, 0, 0, cv.width, 17, p.x + (L >= 2 ? 1 : -2), top - 13, cv.width, 17);
        R(g, p.x + 9, top - 1, 16, 3, '#6d8fc0'); R(g, p.x + 9, top - 1, 16, 1, '#8fb0dc');
        if (Math.floor(t) % 3 === 0) { g.fillStyle = '#ffffff'; g.font = '8px "VT323", monospace'; g.textBaseline = 'top'; g.fillText('z', p.x + 12, top - 22 - (t % 1) * 3); }
      } else {
        const sitting = actor.at === 'sofa';
        DTC.Sprites.draw(g, inYard() ? helmetLook(look) : look, actor.x, G.floorY - (sitting ? 6 : 2), actor.dir, actor.frame, 'binh');
      }
    }
    // xe máy đậu trong sân khi chủ trọ ở nhà (js/gfx/xe-art.js); xe chở hàng đậu đầu xóm (mép trái)
    const xb = bikeBox();
    if (xb) DTC.XeArt.moto(g, xb.i, xb.x, xb.y, xb.o);
    const cb = cargoBox();
    if (cb) DTC.XeArt.cargo(g, cb.i, cb.x, cb.y);
    // bà Chín: sáng bán xôi trước nhà, chiều ngồi ghế đẩu
    const h = DTC.Clock.hour, bc = DTC.Looks.fixed('baChin');
    if (h >= 5.8 && h < 9.5) {
      R(g, 276, 164, 18, 8, '#a46b43'); R(g, 276, 164, 18, 1, '#c48a58'); R(g, 278, 161, 7, 3, '#f4f1ea'); R(g, 286, 161, 6, 3, '#e8c45a');
      R(g, 277, 172, 2, 4, '#5c3820'); R(g, 291, 172, 2, 4, '#5c3820');
      DTC.Sprites.draw(g, bc, 299, G.floorY + 12, 'down', 0, 'vui');
    } else if (h >= 15 && h < 18.5) {
      R(g, 312, 166, 7, 2, '#3f8f5a'); R(g, 313, 168, 1, 4, '#2f6e3f'); R(g, 317, 168, 1, 4, '#2f6e3f');
      DTC.Sprites.draw(g, bc, 315, G.floorY + 8, 'down', 0, 'binh');
    }
    drawOngTam(g, t);
  }
  // Ông Tám: 16:00–17:00 xách lồng chào mào đi ngang (phải sang trái) ra quán cà phê chim đầu xóm, 18:30–19:30 đi về
  const ongTamAt = () => {
    const h = DTC.Clock.hour;
    if (h >= 16 && h < 17) return { x: 356 - (h - 16) * 446, dir: 'left' };
    if (h >= 18.5 && h < 19.5) return { x: -90 + (h - 18.5) * 446, dir: 'right' };
    return null;
  };
  function drawOngTam(g, t) {
    const o = ongTamAt();
    if (!o) return;
    const y = G.groundY + 10, f = 1 + (Math.floor(t * 6) % 2);
    DTC.Sprites.draw(g, DTC.Looks.fixed('ongTam'), o.x, y, o.dir, f, 'vui');
    const cx = Math.round(o.x) + (o.dir === 'left' ? -11 : 4);
    R(g, cx + 3, y - 15, 1, 2, '#5b5866'); R(g, cx + 1, y - 13, 5, 1, '#a0603a');
    for (let i = cx; i < cx + 7; i += 2) R(g, i, y - 12, 1, 6, '#a0603a');
    R(g, cx, y - 6, 7, 1, '#5c3820'); R(g, cx + 3, y - 9, 2, 2, '#7a5a42'); R(g, cx + 4, y - 10, 1, 1, '#2b2226');
  }
  const baChinAt = () => {
    const h = DTC.Clock.hour;
    if (h >= 5.8 && h < 9.5) return { x: 299, y: G.floorY + 12 };
    if (h >= 15 && h < 18.5) return { x: 315, y: G.floorY + 8 };
    return null;
  };

  // ---------- Mưa, dột ----------
  function rain(g, v) {
    if (!DTC.Weather.raining) return;
    g.fillStyle = 'rgba(70, 80, 100, 0.18)'; g.fillRect(v.left, v.top, v.W, v.H);
    const t = now();
    g.fillStyle = 'rgba(190, 215, 235, 0.55)';
    for (let i = 0; i < 80; i++) {
      const x = v.left + ((hash(i) * (v.W + 40) + t * 30) % (v.W + 40)) - 20, y = v.top + ((hash(i + 9) * v.H + t * (130 + hash(i + 50) * 50)) % v.H);
      if (x > HOUSE.x0 && x < HOUSE.x1 && y > G.roofY && y < G.floorY) continue;   // trong nhà không mưa
      g.fillRect(Math.round(x), Math.round(y), 1, 3);
    }
    const dy = (t * 40) % 40;                                                    // giọt dột rơi xuống xô
    R(g, 92, G.ceilY + dy, 1, 2, '#8fd3ff');
  }
  // ---------- Đêm, đèn ----------
  function night(g, v) {
    const d = DTC.Clock.darkness();
    if (d > 0) { g.fillStyle = 'rgba(16, 20, 48, ' + d + ')'; g.fillRect(v.left, v.top, v.W, v.H); }
  }
  function lights(g) {
    const d = DTC.Clock.night;
    if (d <= 0.15) return;
    const t = now(), awake = actor && home() && actor.at !== 'bed';
    g.save(); g.globalCompositeOperation = 'lighter';
    if (awake) {
      const L = H().level('ng-den'), gl = A().ART['ng-den'].glow(L, t);
      const room = (x0, x1, c, a) => { g.fillStyle = 'rgba(' + c + ', ' + a * d * 0.6 + ')'; g.fillRect(x0, G.ceilY, x1 - x0, G.floorY - G.ceilY); };
      room(ROOMS.ng[0], ROOMS.ng[1], gl[0], gl[1]);
      room(ROOMS.pk[0], ROOMS.pk[1], '255, 190, 90', 0.32);
      if (actor.at === 'kitchen') room(ROOMS.bep[0], ROOMS.bep[1], '255, 200, 120', 0.36);
    }
    g.fillStyle = 'rgba(110, 90, 40, ' + 0.3 * d + ')';                          // đèn đường trước nhà bà Chín
    for (let k = 3; k >= 1; k--) g.fillRect(349 - k * 6, 70 - k * 2, k * 12, k * 10);
    g.restore();
  }
  // ---------- Viền món đang chọn, chữ "+N Sang" bay lên ----------
  const floats = [];
  function top(g) {
    const sel = DTC.HomeScene.selected;
    if (sel && POS[sel]) {
      const b = box(sel, H().level(sel)), c = '#fff4a8';
      R(g, b.x - 1, b.y - 1, b.w + 2, 1, c); R(g, b.x - 1, b.y + b.h, b.w + 2, 1, c); R(g, b.x - 1, b.y - 1, 1, b.h + 2, c); R(g, b.x + b.w, b.y - 1, 1, b.h + 2, c);
    }
    const t = now();
    g.font = '8px "VT323", monospace'; g.textBaseline = 'top';
    for (let i = floats.length - 1; i >= 0; i--) {
      const f = floats[i], k = (t - f.at) / 1.6;
      if (k >= 1) { floats.splice(i, 1); continue; }
      g.fillStyle = 'rgba(58, 42, 34, ' + (1 - k) + ')'; g.fillText(f.text, f.x + 1, f.y - k * 14 + 1);
      g.fillStyle = 'rgba(255, 226, 122, ' + (1 - k) + ')'; g.fillText(f.text, f.x, f.y - k * 14);
    }
  }

  DTC.module('HomeScene', {
    place: PLACE,
    selected: null,
    init() {
      const L = (name, z, fn) => DTC.Render.layer(name, z, fn, PLACE);
      L('nha-troi', 0, (g, v) => sky(g, v));
      L('nha-nha', 10, (g, v) => { const t = now(); ground(g, v); neighbors(g, t); house(g, t); items(g, t); roof(g); });
      L('nha-nguoi', 20, g => drawPeople(g, now()));
      L('nha-cong', 22, gate);
      L('nha-mua', 36, rain);
      L('nha-dem', 40, night);
      L('nha-den', 45, lights);
      L('nha-tren', 50, top);
      DTC.on('home:buy', ({ id, sang }) => {
        if (!POS[id] || !sang) return;
        const b = box(id, H().level(id));
        floats.push({ text: '+' + sang + ' Sang', x: b.x + b.w / 2 - 12, y: b.y - 4, at: now() });
      });
      for (const ev of ['game:new', 'game:loaded']) DTC.on(ev, () => { actor = null; this.selected = null; });
    },
    update,
    get tvOn() { return !!(actor && actor.at === 'sofa' && home()); },
    get ownerHome() { return !!(actor && home()); },
    get owner() { return actor || { x: -4, at: 'out' }; },
    tap(x, y) {
      // bà Chín
      const bc = baChinAt();
      if (bc && x >= bc.x - 7 && x <= bc.x + 7 && y >= bc.y - 24 && y <= bc.y) { DTC.emit('home:neighbor', { id: 'baChin' }); return true; }
      const ot = ongTamAt();
      if (ot && x >= ot.x - 12 && x <= ot.x + 12 && y >= G.groundY - 16 && y <= G.groundY + 11) { DTC.emit('home:neighbor', { id: 'ongTam' }); return true; }
      // xe máy trong sân, xe chở hàng đầu xóm → bảng Xe
      for (const b of [bikeBox(), cargoBox()]) if (b && x >= b.x - 1 && x <= b.x + b.w + 1 && y >= b.y - b.h - 1 && y <= b.y + 1) { DTC.emit('xe:tap', {}); return true; }
      // món: chọn ô nhỏ nhất chứa điểm bấm
      let best = null;
      for (const id of Object.keys(POS)) {
        const b = box(id, H().level(id)), pad = 2;
        if (x >= b.x - pad && x <= b.x + b.w + pad && y >= b.y - pad && y <= b.y + b.h + pad && (!best || b.w * b.h < best.a)) best = { id, a: b.w * b.h };
      }
      if (best) { DTC.emit('home:slotTap', { id: best.id }); return true; }
      // đồ cố định chưa làm thành món: báo "sắp có"
      const soon = SOON.find(b => x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3]);
      if (soon) { DTC.emit('home:soon', { name: soon[4] }); return true; }
      return false;
    },
  });
})();
