// Cảnh Nhà mình ở xóm Hoa Sứ (KICH-BAN-NHA.md). Cảnh riêng, không dính cảnh dãy trọ: chỉ vẽ khi DTC.Render.where === 'home'.
// Nhà cấp 4 cắt mặt trước, 4 khu từ trái qua: phòng khách · phòng ngủ (có góc làm việc) · bếp (có bàn ăn) · phòng tắm.
//   Sân trước bên trái (cổng, xe, chuồng chó), nhà anh Lộc bên trái sân, nhà bà Chín (bán xôi buổi sáng) bên phải.
//   Cấp 0 (nhà cũ Cô Ba): mái ngói rêu, tường mốc, dột có xô hứng. Cấp 1 (sửa lại, Bước 3): nâng mái, tường sạch, gạch mới,
//     gác lửng trên phòng ngủ (góc làm việc dời lên, có cầu thang gỗ). Đang thi công: giàn giáo + bạt che mái.
//   Món (js/gfx/home-art.js) vẽ đúng cấp. Sàn từng phòng (pk-san, ng-san, bep-san, wc-san), sơn nhà (mt-son), nền (mt-nen) vẽ trong house();
//   cổng (mt-cong) vẽ đè lên người; cửa chính (mt-cua) chỉ thấy cạnh ở vách trái.
//   Chủ trọ đi theo giờ: ngủ, đánh răng, nấu ăn, đi làm (vắng 8:00–17:30), xem TV, ngồi máy tính (cấp 1 thì leo lên gác).
//   Bước 5: nhà cấp 2 trở lên (nhà phố) không cắt mặt trước nữa: vẽ mặt tiền 2 tầng (js/gfx/home-pho.js), chủ trọ ở trong thì không thấy,
//     ra sân / ra ban công mới thấy. Đang đập xây lại: công trường, chủ trọ ở tạm nhà bà Chín. Bấm tầng trệt / lầu 1 → 'home:enter' { floor }.
//   Bước 7A: lô đất trống bên trái sân (giữa nhà anh Lộc và cổng, js/gfx/home-villa.js) — nhà anh Lộc, bãi xe dời sang trái chừa chỗ.
//     Biệt thự (cấp 4+): mặt tiền nhà phố 3 tầng + kiểu biệt thự (HomeVilla.decorate), vườn hai lô, cổng lớn bên trái, ô tô đậu dưới mái che.
//     Siêu VIP (cấp 5, Bước 7B): HomeVilla.vip (hồ bơi vô cực, thang máy kính, lối xuống hầm thay mái che: ô tô đậu dưới hầm, không vẽ ngoài).
//   Bấm vào món → 'home:slotTap'. Bấm mái nhà → 'home:roofTap' (bảng Mua sắm, mục Nhà). Bấm bà Chín / ông Tám → một câu.
(function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const rgb = a => 'rgb(' + a.join(',') + ')';
  const hex2 = (c, k) => { const n = parseInt(c.slice(1), 16); return rgb(mix([n >> 16, (n >> 8) & 255, n & 255], [40, 30, 50], k)); };
  const A = () => DTC.HomeArt;
  const H = () => DTC.Home;
  const now = () => performance.now() / 1000;
  const PLACE = 'home';

  const G = { floorY: 160, groundY: 177, loftY: 114 };
  const HOUSE = { x0: 0, x1: 324 };
  // khu: [x0, x1, màu tường nhà cũ, màu tường sau khi sửa]
  const ROOMS = { pk: [2, 120, '#e6d8bb', '#f2e8d2'], ng: [122, 204, '#d8e0c8', '#e4eed8'], bep: [206, 284, '#ece2cc', '#f6eedc'], wc: [286, 322, '#d8e2e6', '#e6f0f4'] };
  const WALLS = [120, 204, 284];
  const WINDOW = { x: 127, y: 123, w: 15, h: 12 };
  const COUNTER = { x: 206, top: 146 };
  const LADDER = { bx: 160, tx: 176 };                          // cầu thang gỗ lên gác lửng (chân / đầu)
  const YARD0 = -42;                                            // mép trái sân
  const tier = () => (DTC.state && DTC.state.home ? DTC.state.home.tier : 0);
  const P5 = () => DTC.HomePho;
  const site = () => !!DTC.state && !!DTC.state.home && H().rebuilding;       // đang đập xây lại
  const pho = () => tier() >= 2 && !site();                                    // nhà phố: vẽ mặt tiền
  const V = () => DTC.HomeVilla;
  const villa = () => tier() >= 4 && !site();                                  // biệt thự (Bước 7A): vườn hai lô, cổng lớn
  const villaSite = () => site() && H().building.to >= 4;
  const gateX = () => villa() ? V().GATE.x : YARD0;                            // cổng: biệt thự dời ra mép trái vườn
  const YARD_IDS = ['mt-hien', 'mt-cong', 'mt-so'];                            // món ngoài sân: nhà phố vẫn vẽ như cũ
  const ceil = () => tier() >= 1 ? 86 : 114;                    // trần (cấp 1 nâng mái)
  const roofY = () => ceil() - 18;
  const deskFloor = () => tier() >= 1 ? G.loftY : G.floorY;
  // Chỗ đặt từng món (góc trên trái của ô vẽ, xem home-art.js). Một số món đổi chỗ theo cấp.
  const POS = {
    // phòng khách
    'tho-ongba': () => ({ x: 2, y: 115 }),
    'tho-thantai': () => ({ x: 2, y: G.floorY - 13 }),
    'pk-tu': () => ({ x: 27, y: G.floorY - 28 }),
    'pk-dongho': () => ({ x: 45, y: 119 }),
    'pk-loa': () => ({ x: 43, y: G.floorY - 14 }),
    'pk-massage': () => ({ x: 50, y: G.floorY - 18 }),
    'pk-tham': () => ({ x: 63, y: G.floorY - 3 }),
    'pk-ghe': () => ({ x: 65, y: G.floorY - 19 }),
    'pk-ban': () => ({ x: 73, y: G.floorY - 8 }),
    'pk-ca': () => ({ x: 72, y: 121 }),
    'pk-den': () => ({ x: 74, y: ceil() }),
    'pk-tv': () => ({ x: 95, y: G.floorY - 27 }),
    'pk-cay': () => ({ x: 112, y: G.floorY - 16 }),
    // phòng ngủ, góc làm việc
    'ng-giuong': () => ({ x: 124, y: G.floorY - 22 }),
    'ng-mat': L => L === 2 || L === 3 ? { x: 127, y: 112 } : L === 4 ? { x: 150, y: G.loftY } : { x: 150, y: G.floorY - 44 },
    'ng-tu': () => ({ x: 189, y: G.floorY - 28 }),
    'ng-den': () => ({ x: 146, y: G.loftY }),
    'ng-tranh': () => ({ x: 170, y: 121 }),
    'lv-ban': () => ({ x: 166, y: deskFloor() - 13 }),
    'lv-may': () => ({ x: 170, y: deskFloor() - 13 + A().ART['lv-ban'].top[H().level('lv-ban')] - 9 }),
    'v-chau': () => ({ x: WINDOW.x, y: WINDOW.y + WINDOW.h - 8 }),
    // bếp
    'bep-tu': () => ({ x: COUNTER.x, y: COUNTER.top - 22 }),
    'bep-nau': () => ({ x: COUNTER.x + 2, y: COUNTER.top - 22 }),
    'bep-do': () => ({ x: COUNTER.x + 17, y: COUNTER.top - 12 }),
    'bep-nuoc': () => ({ x: 240, y: G.floorY - 13 }),
    'bep-an': () => ({ x: 248, y: G.floorY - 14 }),
    'bep-lanh': () => ({ x: 271, y: G.floorY - 24 }),
    // phòng tắm
    'wc-giat': () => ({ x: 287, y: G.floorY - 14 }),
    'wc-lav': () => ({ x: 299, y: G.floorY - 28 }),
    'wc-bon': () => ({ x: 308, y: G.floorY - 10 }),
    'wc-tam': () => ({ x: 315, y: G.floorY - 34 }),
    // mặt tiền
    'mt-an': () => ({ x: -7, y: 130 }),
    'mt-hien': () => ({ x: -30, y: 124 }),
    'mt-so': () => villa() ? { x: V().GATE.x + 52, y: 136 } : { x: YARD0 - 9, y: 137 },
  };
  // Món không vẽ trong vòng lặp items(): vẽ riêng (sàn, sơn, nền, cửa, cổng). Ô bấm riêng.
  const BOX = {
    'pk-san': () => ({ x: 2, y: G.floorY - 3, w: 118, h: 4 }),
    'ng-san': () => ({ x: ROOMS.ng[0], y: G.floorY - 3, w: ROOMS.ng[1] - ROOMS.ng[0], h: 4 }),
    'bep-san': () => ({ x: ROOMS.bep[0], y: G.floorY - 3, w: ROOMS.bep[1] - ROOMS.bep[0], h: 4 }),
    'wc-san': () => ({ x: ROOMS.wc[0], y: G.floorY - 3, w: ROOMS.wc[1] - ROOMS.wc[0], h: 4 }),
    'mt-son': () => ({ x: HOUSE.x0 - 3, y: ceil() - 4, w: HOUSE.x1 - HOUSE.x0 + 6, h: 4 }),
    'mt-nen': () => ({ x: HOUSE.x0, y: G.floorY + 1, w: HOUSE.x1 - HOUSE.x0, h: 3 }),
    'mt-cua': () => ({ x: -3, y: 132, w: 5, h: 28 }),
    'mt-cong': () => ({ x: gateX() - 2, y: 138, w: 44, h: 25 }),
  };
  const box = (id, L) => {
    if (pho() && P5().boxIds().includes(id)) return P5().BOX[id]();
    if (BOX[id]) return BOX[id]();
    const p = POS[id](L), a = A().ART[id];
    return { x: p.x, y: p.y, w: a.w, h: a.h };
  };
  const tapIds = () => site() ? YARD_IDS.filter(id => id !== 'mt-hien') : pho() ? YARD_IDS.concat(P5().boxIds()) : Object.keys(POS).concat(Object.keys(BOX));
  const hasBox = id => (pho() && P5().boxIds().includes(id)) || !!POS[id] || !!BOX[id];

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
      for (let fy = top2 + 6; fy < 114; fy += 11) {
        const lit = d > 0.5 && hash(i * 5 + fy) > 0.5;
        R(g, cx + 4, fy, 4, 4, lit ? '#ffd98a' : rgb(mix(body, [40, 50, 80], 0.4)));
      }
    }
    // cột điện, dây điện (trước nhà bà Chín)
    const c = d > 0.5 ? '#1a1c2c' : '#3c3a48', px = 414;
    R(g, px, 52, 3, G.groundY - 52, '#5b5866'); R(g, px - 7, 58, 17, 2, '#5b5866');
    g.fillStyle = c;
    for (let k = 0; k < 2; k++) for (let x = Math.floor(v.left); x < v.right; x++) {
      const u = ((((px + 1) - x) % 120) + 120) % 120 / 120;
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
    // sân trước nhà mình: nhà cũ đất + cỏ dại; sửa rồi lát gạch đỏ
    if (villa() || villaSite()) return;                                         // biệt thự: vườn hai lô (home-villa.js)
    if (tier() >= 1) {
      R(g, YARD0, G.floorY, HOUSE.x0 - YARD0, 4, '#c47a5a');
      for (let x = YARD0; x < HOUSE.x0; x += 4) R(g, x, G.floorY, 1, 4, '#a85e44');
    } else {
      R(g, YARD0, G.floorY, HOUSE.x0 - YARD0, 4, '#8f8466');
      for (let x = YARD0 + 1; x < HOUSE.x0 - 2; x += 3) if (hash(x + 40) > 0.35) R(g, x, G.floorY - 2 - Math.floor(hash(x) * 3), 1, 3 + Math.floor(hash(x) * 2), hash(x + 1) > 0.5 ? '#6f9a4a' : '#86ad5a');
    }
  }

  // ---------- Nhà hàng xóm (mặt tiền, không cắt) ----------
  function neighbors(g, t) {
    const h = DTC.Clock.hour, d = DTC.Clock.night;
    // Nhà anh Lộc (trái): 2 tầng, xanh ngọc, ban công có chậu cây; xe máy xanh lá đậu trước
    const L = -246;                                               // Bước 7A: dời trái chừa lô đất trống (home-villa.js LOT)
    R(g, L, 66, 76, G.floorY - 66, '#a7c7b9'); R(g, L, 66, 76, 3, '#8fb0a2'); R(g, L - 2, 64, 80, 2, '#7d978c');
    R(g, L, 110, 76, 3, '#8fb0a2'); for (let x = L + 2; x < L + 74; x += 4) R(g, x, 102, 1, 8, '#5b5866'); R(g, L, 101, 76, 1, '#5b5866');
    R(g, L + 8, 74, 14, 18, '#6d8f88'); R(g, L + 42, 74, 14, 18, '#6d8f88'); R(g, L + 9, 75, 12, 16, d > 0.5 ? '#ffd98a' : '#8fc3d6'); R(g, L + 43, 75, 12, 16, '#8fc3d6');
    R(g, L + 22, 120, 26, 40, '#5b5866'); for (let y = 122; y < 160; y += 3) R(g, L + 23, y, 24, 1, '#77737f');
    R(g, L + 4, 98, 5, 4, '#c8553d'); R(g, L + 5, 95, 3, 3, '#4f9e6a'); R(g, L + 64, 98, 5, 4, '#c8553d'); R(g, L + 65, 94, 3, 4, '#6cc08b');
    bike(g, L + 52, G.floorY + 12, '#2f9e57', h >= 7.5 && h < 19);
    // Nhà bà Chín (phải): 1 trệt + gác, vàng, cửa sắt xếp, bảng XÔI
    const B = 328;
    R(g, B, 104, 84, G.floorY - 104, '#e8cf96'); R(g, B - 2, 100, 88, 4, '#9aa3ad'); R(g, B - 2, 99, 88, 1, '#c4ccd4');
    R(g, B + 38, 110, 16, 10, '#a07a50'); R(g, B + 39, 111, 14, 8, d > 0.4 ? '#ffd98a' : '#c9e3ec');
    const open = h >= 5.5 && h < 21;
    R(g, B + 8, 128, 26, 32, open ? '#4a3a32' : '#8a8f99');
    if (!open) for (let y = 129; y < 160; y += 3) R(g, B + 8, y, 26, 1, '#6d727c'); else { R(g, B + 10, 140, 8, 6, '#a46b43'); R(g, B + 22, 136, 9, 10, '#d8cbb0'); }
    R(g, B + 42, 130, 20, 14, '#a07a50'); R(g, B + 43, 131, 18, 12, d > 0.4 ? '#ffd98a' : '#c9e3ec'); for (let x = B + 45; x < B + 61; x += 4) R(g, x, 131, 1, 12, '#5b5866');
    R(g, B + 68, 126, 12, 9, '#c8443a'); R(g, B + 68, 126, 12, 1, '#e5534b');
    g.fillStyle = '#fff4dc'; g.font = '8px "VT323", monospace'; g.textBaseline = 'top'; g.fillText('XÔI', B + 69, 126);
    R(g, B + 78, 150, 5, 10, '#c8553d'); R(g, B + 77, 146, 7, 4, '#4f9e6a');   // chậu cây
  }
  function bike(g, x, y, c, here) {
    if (!here) return;
    R(g, x, y - 3, 4, 4, '#2b2b33'); R(g, x + 15, y - 3, 4, 4, '#2b2b33'); R(g, x + 1, y - 2, 2, 2, '#8a8f99'); R(g, x + 16, y - 2, 2, 2, '#8a8f99');
    R(g, x + 3, y - 7, 13, 4, c); R(g, x + 6, y - 9, 7, 2, '#2b2b33'); R(g, x + 15, y - 11, 2, 6, '#5b5866'); R(g, x + 14, y - 12, 4, 1, '#2b2b33');
  }

  // ---------- Nhà (cắt mặt trước) ----------
  function house(g, t) {
    const x0 = HOUSE.x0, x1 = HOUSE.x1, T = tier(), cy = ceil(), old = T === 0;
    // tường trong từng phòng
    for (const [k, r] of Object.entries(ROOMS)) {
      R(g, r[0], cy, r[1] - r[0], G.floorY - cy, old ? r[2] : r[3]);
      R(g, r[0], G.floorY - 8, r[1] - r[0], 8, 'rgba(120, 100, 80, 0.12)');
      if (old) for (let i = 0; i < 3; i++) {                                // vết mốc
        const sx = r[0] + 6 + Math.floor(hash(k.length * 9 + i) * (r[1] - r[0] - 16)), sy = cy + 2 + Math.floor(hash(i + r[0]) * 8);
        g.fillStyle = 'rgba(110, 120, 90, 0.22)'; g.fillRect(sx, sy, 6 + i * 2, 3); g.fillRect(sx + 2, sy + 3, 3, 4 + i);
      }
    }
    if (!old) {
      // ô gió phía trên phòng khách và bếp (nhà nâng mái)
      for (const wx of [40, 236]) { R(g, wx, 94, 18, 6, '#c9b89a'); for (let i = 1; i < 18; i += 3) R(g, wx + i, 95, 2, 4, DTC.Clock.night > 0.5 ? '#2a3150' : '#a9d6e8'); }
      // phòng tắm lát gạch men nửa dưới tường
      for (let x = ROOMS.wc[0]; x < ROOMS.wc[1]; x += 4) for (let y = 136; y < G.floorY; y += 4) R(g, x, y, 4, 4, ((x + y) / 4) % 2 ? '#e8f0f2' : '#d8e4e8');
    } else for (let x = ROOMS.wc[0]; x < ROOMS.wc[1]; x += 6) R(g, x, 146, 6, 14, ((x / 6) | 0) % 2 ? '#c4ccc6' : '#b8c2bc');
    // sàn từng phòng theo món sàn (pk-san, ng-san, bep-san, wc-san)
    for (const k of ['pk', 'ng', 'bep', 'wc']) A().ART[k + '-san'].fill(g, H().level(k + '-san'), ROOMS[k][0], ROOMS[k][1], G.floorY - 2, 2);
    // nền nhà (mt-nen): nâng nền thì có bậc
    if (H().level('mt-nen') >= 1) { R(g, x0 - 2, G.floorY, x1 - x0 + 4, 3, '#b8ab9c'); R(g, x0 - 2, G.floorY, x1 - x0 + 4, 1, '#d0c4b4'); R(g, -8, G.floorY + 2, 8, 2, '#9b8f80'); }
    else R(g, x0, G.floorY, x1 - x0, 3, '#9b8f80');
    // vách ngăn, trần
    for (const wx of WALLS) R(g, wx, cy, 2, G.floorY - cy, old ? '#bfae8e' : '#d8cdb4');
    // gác lửng trên phòng ngủ (cấp 1): sàn gỗ, tường gác, thùng đồ, cầu thang
    if (T >= 1) {
      const r = ROOMS.ng;
      R(g, r[0], cy, r[1] - r[0], G.loftY - cy, '#e6d4b0');
      for (let x = r[0] + 6; x < r[1]; x += 10) R(g, x, cy, 1, G.loftY - cy, '#d8c49a');
      R(g, r[0], G.loftY, r[1] - r[0], 3, '#a46b43'); R(g, r[0], G.loftY, r[1] - r[0], 1, '#c48a58'); R(g, r[0], G.loftY + 3, r[1] - r[0], 1, '#7d4f30');
      R(g, 190, G.loftY - 8, 10, 8, '#c79a5b'); R(g, 190, G.loftY - 8, 10, 1, '#e0b878'); R(g, 192, G.loftY - 13, 7, 5, '#d8cbb0');
      R(g, 125, G.loftY - 5, 16, 5, '#7aa6d6'); R(g, 125, G.loftY - 5, 16, 1, '#9cc0e6');                      // nệm gấp trên gác
      ladder(g);
    }
    // tường hai bên (màu sơn ngoài), viền dưới mái
    const paint = H().paintColor(), dark = hex2(paint, 0.25), stone = H().level('mt-son') >= 3;
    R(g, x0 - 3, cy, 5, G.floorY - cy, paint); R(g, x0 - 3, cy, 1, G.floorY - cy, dark);
    R(g, x1 - 2, cy, 5, G.floorY - cy, paint); R(g, x1 + 2, cy, 1, G.floorY - cy, dark);
    R(g, x0 - 5, cy - 4, x1 - x0 + 10, 4, paint); R(g, x0 - 5, cy - 1, x1 - x0 + 10, 1, dark);
    if (stone) for (let y = G.floorY - 12; y < G.floorY; y += 3) { R(g, x0 - 3, y, 5, 3, (y / 3) % 2 ? '#9a8f80' : '#b8ab9c'); R(g, x1 - 2, y, 5, 3, (y / 3) % 2 ? '#b8ab9c' : '#9a8f80'); }
    if (old) { g.fillStyle = 'rgba(110, 120, 90, 0.3)'; g.fillRect(x0 - 3, cy + 8, 5, 10); g.fillRect(x1 - 2, cy + 20, 5, 12); }
    // cửa chính (vách trái) mở ra sân: chỉ thấy cạnh cửa
    A().ART['mt-cua'].strip(g, H().level('mt-cua'), -2, 132, t);
    // cửa sổ phòng ngủ (có song sắt)
    const W = WINDOW, d = DTC.Clock.night;
    R(g, W.x - 1, W.y - 1, W.w + 2, W.h + 2, old ? '#8a7a62' : '#f4f1ea'); R(g, W.x, W.y, W.w, W.h, d > 0.5 ? '#2a3150' : '#a9d6e8');
    for (let x = W.x + 3; x < W.x + W.w; x += 4) R(g, x, W.y, 1, W.h, old ? '#5b5866' : '#c9ced6');
    R(g, W.x - 2, W.y + W.h, W.w + 4, 1, old ? '#a9987a' : '#d8cdb4');
    if (old) { R(g, 56, 155, 6, 5, '#d94c3d'); R(g, 56, 155, 6, 1, '#f07a6a'); }    // xô hứng dột
  }
  function ladder(g) {
    const L = LADDER, top = G.loftY, bot = G.floorY, n = bot - top;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(L.bx + (L.tx - L.bx) * (1 - k / n)), y = top + k;
      R(g, x - 3, y, 1, 1, '#8a5a3a'); R(g, x + 3, y, 1, 1, '#8a5a3a');
      if (k % 6 === 3) R(g, x - 2, y, 5, 1, '#a46b43');
    }
  }
  // Mái ngói: nhà cũ có rêu, chỗ bể (dột); sửa rồi ngói mới đỏ tươi
  function roof(g) {
    const x0 = HOUSE.x0 - 6, x1 = HOUSE.x1 + 6, ry = roofY(), cy = ceil(), old = tier() === 0;
    for (let y = ry, k = 0; y < cy - 4; y += 3, k++) {
      const inset = Math.max(0, 6 - k * 2);
      R(g, x0 + inset, y, x1 - x0 - inset * 2, 3, old ? (k % 2 ? '#a5543a' : '#b8664a') : (k % 2 ? '#c4573e' : '#d4694e'));
      for (let x = x0 + inset + (k % 2) * 3; x < x1 - inset; x += 6) R(g, x, y + 2, 1, 1, old ? '#7d3a28' : '#9a3f2a');
    }
    R(g, x0 - 2, cy - 6, x1 - x0 + 4, 2, old ? '#7d3a28' : '#9a3f2a');
    if (old) {
      for (let i = 0; i < 9; i++) { const x = x0 + 10 + Math.floor(hash(i + 70) * (x1 - x0 - 20)), y = ry + 3 + Math.floor(hash(i + 71) * 10); R(g, x, y, 4, 2, '#6f8a4a'); R(g, x + 1, y - 1, 2, 1, '#86a35a'); }
      R(g, 56, ry + 6, 5, 3, '#4a3a32');                                     // chỗ ngói bể (dột)
    }
    R(g, 262, ry - 14, 1, 16, '#6d727c'); R(g, 256, ry - 12, 13, 1, '#6d727c'); R(g, 258, ry - 9, 9, 1, '#6d727c');
  }
  // Đang thi công: giàn giáo tre trước nhà, bạt xanh che mái, bảng
  function scaffold(g, t) {
    const b = H().building;
    if (!b || site() || pho()) return;                                          // nhà phố xây lầu 2: home-pho.js vẽ
    const top = roofY() - 4;
    g.fillStyle = 'rgba(58, 111, 168, 0.75)'; g.fillRect(HOUSE.x0 - 6, top, HOUSE.x1 - HOUSE.x0 + 12, ceil() - top - 4);
    for (let x = HOUSE.x0 - 6; x < HOUSE.x1 + 6; x += 9) R(g, x, top, 1, ceil() - top - 4, 'rgba(30, 70, 120, 0.6)');
    for (let x = -4; x <= HOUSE.x1 + 4; x += 41) R(g, x, top, 2, G.floorY - top, '#c9a25a');
    for (let y = top + 10; y < G.floorY; y += 16) { R(g, -4, y, HOUSE.x1 + 10, 1, '#b08a48'); R(g, -4, y + 1, HOUSE.x1 + 10, 1, 'rgba(90, 60, 30, 0.3)'); }
    R(g, 134, 128, 54, 10, '#f2b705'); R(g, 134, 128, 54, 1, '#ffe27a');
    g.fillStyle = '#3a2a22'; g.font = '8px "VT323", monospace'; g.textBaseline = 'top'; g.fillText('ĐANG SỬA NHÀ', 137, 128);
    if (Math.floor(t * 3) % 4 === 0) R(g, 90 + Math.floor(t * 20) % 120, top + 8, 2, 2, '#fff4a8');   // tia lửa hàn
  }
  // Cổng trước sân (vẽ đè lên người) + trụ cổng + bảng số nhà
  function gate(g, t) {
    if (villaSite()) return;                                                    // đang xây biệt thự: rào công trường
    if (villa()) V().fence(g, t);
    else { R(g, YARD0 - 7, 138, 6, 25, '#c9b89a'); R(g, YARD0 - 8, 136, 8, 2, '#a9987a'); }
    A().draw(g, 'mt-cong', H().level('mt-cong'), gateX() + 1, 136, t);
    A().draw(g, 'mt-so', H().level('mt-so'), POS['mt-so']().x, POS['mt-so']().y, t);
  }

  // ---------- Các món theo cấp ----------
  function items(g, t) {
    const sit = actor && actor.at;
    if (site()) return;
    for (const id of Object.keys(POS)) {
      if (!A().has(id) || id === 'mt-so') continue;
      if (pho() && !YARD_IDS.includes(id)) continue;
      const L = H().level(id), p = POS[id](L);
      A().draw(g, id, L, p.x, p.y, t, (id === 'lv-may' && sit === 'desk') || (id === 'pk-tv' && DTC.HomeScene.tvOn));
    }
  }

  // ---------- Chủ trọ: lịch trong ngày ----------
  // spot: chỗ đứng (x, hướng, loft: trên gác). out: đi làm ở dãy trọ, không có ở nhà.
  const SPOT = {
    bed: { x: 132, dir: 'down' }, wc: { x: 302, dir: 'up' }, kitchen: { x: 222, dir: 'up' }, sofa: { x: 80, dir: 'down' },
    desk: { x: 177, dir: 'up', loft: 1 }, door: { x: 4, dir: 'left' }, out: { x: -46, dir: 'left' },
  };
  const spotOf = k => {
    const s = SPOT[k] || SPOT.sofa;
    if (k === 'out' && villa()) return { x: V().GATE.x - 12, dir: 'left' };        // biệt thự: đi ra cổng lớn
    if (pho()) return k === 'out' ? s : { x: P5().DOOR.x + 15, dir: 'down', loft: 0 };    // nhà phố: ở trong nhà, đứng sau cửa
    return k === 'desk' && tier() < 1 ? Object.assign({}, s, { loft: 0 }) : s;
  };
  function plan(h) {
    if (pho() && h >= 19 && h < 20.5 && grillNight()) return 'terrace';            // nhà 3 tầng: tối cách hai ngày lên sân thượng nướng đồ
    if (pho() && h >= 20 && h < 21 && H().level('st-ngoi') >= 1) return 'balcony';   // tối ra ban công ngồi hóng gió
    if (h < 6.6 || h >= 22.6) return 'bed';
    if (h < 6.9) return 'wc';
    if (h < 7.5) return 'kitchen';
    if (h < 17.6) return 'out';
    if (h < 19) return 'kitchen';
    if (h < 21) return 'sofa';
    return 'desk';
  }
  const grillNight = () => P5().up() === 'done' && H().level('st-nuong') >= 1 && DTC.state.time.day % 2 === 0;
  let actor = null;
  const SPEED = 26, CLIMB = 14;
  function update(dt) {
    if (!DTC.state || !DTC.state.home) return;
    const want = plan(DTC.Clock.hour), sp = spotOf(want), up = sp.loft ? 1 : 0;
    if (!actor) { actor = { x: sp.x, y: up ? G.loftY : G.floorY, loft: up, dir: sp.dir, at: want, frame: 0, walk: 0, climb: null }; return; }
    if (actor.loft && (tier() < 1 || pho())) { actor.loft = 0; actor.y = G.floorY; actor.climb = null; }       // vừa tải ván / đổi cấp
    const sp2 = DTC.CONFIG.people.walkMul;
    if (actor.climb != null) {                                                   // đang leo cầu thang: climb 0 (chân) → 1 (đầu)
      const dirUp = actor.climbUp ? 1 : -1;
      actor.climb = DTC.util.clamp(actor.climb + dirUp * CLIMB * sp2 * dt / (G.floorY - G.loftY), 0, 1);
      actor.x = LADDER.bx + (LADDER.tx - LADDER.bx) * actor.climb; actor.y = G.floorY - (G.floorY - G.loftY) * actor.climb;
      actor.dir = 'up'; actor.walk += dt; actor.frame = 1 + (Math.floor(actor.walk * 6) % 2); actor.at = null;
      if (actor.climb === (actor.climbUp ? 1 : 0)) { actor.loft = actor.climbUp ? 1 : 0; actor.climb = null; }
      return;
    }
    const tx = actor.loft !== up ? (actor.loft ? LADDER.tx : LADDER.bx) : sp.x;
    if (Math.abs(actor.x - tx) < 0.6) {
      actor.x = tx;
      if (actor.loft !== up) { actor.climbUp = !!up; actor.climb = actor.loft ? 1 : 0; return; }
      actor.at = want; actor.dir = sp.dir; actor.frame = 0; return;
    }
    actor.at = null;
    const step = Math.sign(tx - actor.x) * Math.min(Math.abs(tx - actor.x), SPEED * sp2 * dt);
    actor.x += step; actor.dir = step < 0 ? 'left' : 'right';
    actor.walk += dt; actor.frame = 1 + (Math.floor(actor.walk * 6) % 2);
  }
  const home = () => actor && !site() && !(actor.at === 'out' || (actor.x < gateX() + 2 && actor.at !== 'bed'));
  // nhà phố: chủ trọ ở trong nhà thì không thấy (chỉ thấy khi ra sân, đi ngang trước nhà)
  const visible = () => !pho() || actor.x < P5().DOOR.x + 2;
  // đang đi ngang sân (ra / vô cổng) thì đội mũ bảo hiểm
  const inYard = () => actor && actor.at == null && actor.x < HOUSE.x0 && !actor.loft;
  const helmets = {};
  function helmetLook(look) {
    const L = DTC.Garage.helmet, c = DTC.data.garage.helmetColor[L] || '#8a8f99';
    return helmets[c] || (helmets[c] = Object.assign({}, look, { gear: (look.gear || []).concat('mu-bao-hiem'), acc: c }));
  }
  function bikeBox() {
    if (!actor || !home() || !DTC.Garage.ready) return null;
    const X = DTC.state.home.xe, i = X.moto, s = DTC.XeArt.size(i), x = HOUSE.x0 - 4 - s.w, y = G.floorY + 4;
    return { i, x, y, w: s.w, h: s.h, o: { lock: X.acc.lock, helmet: X.acc.helmet, mod: X.acc.mod, plate: !!X.plate, t: performance.now() / 1000 } };
  }
  // Ô tô (Bước 5C): gửi ở bãi đầu xóm, mép trái cảnh (khung nhìn kéo rộng thêm khi có ô tô)
  const LOT = { x0: -336, x1: -258 };                                          // Bước 7A: dời trái theo nhà anh Lộc
  function carBox() {
    if (!DTC.Garage.ready || !DTC.Garage.hasCar) return null;
    const i = DTC.state.home.xe.car, s = DTC.XeArt.carSize(i);
    if (villa() && tier() >= 5) return null;                                   // siêu VIP: ô tô đậu dưới tầng hầm (xem trong nhà)
    if (villa()) return { i, x: V().PORT.car, y: G.floorY + 3, w: s.w, h: s.h, port: true };   // biệt thự: đậu dưới mái che trong vườn
    return { i, x: LOT.x0 + Math.max(2, Math.min(8, LOT.x1 - LOT.x0 - s.w - 4)), y: G.floorY + 12, w: s.w, h: s.h };   // xe dài (Bước 7C) lùi trái cho vừa bãi
  }
  function lot(g, t) {
    if (!carBox() || villa()) return;
    const x0 = LOT.x0, x1 = LOT.x1, top = G.floorY - 34, d = DTC.Clock.night;
    R(g, x0, G.floorY, x1 - x0, 14, '#9d968a'); for (let x = x0 + 10; x < x1; x += 20) R(g, x, G.floorY + 2, 1, 12, '#f4f1ea');   // nền bãi, vạch kẻ
    for (const x of [x0 + 2, x1 - 4]) { R(g, x, top, 2, G.floorY - top, '#8a8f99'); R(g, x, top, 1, G.floorY - top, '#c9ced6'); }  // cột
    for (let i = 0; i < 6; i++) R(g, x0 - 2, top - 2 + i, x1 - x0 + 4, 1, i % 2 ? '#9aa3ad' : '#b8c0c8');                         // mái tôn
    R(g, x1 - 30, top + 6, 26, 9, '#2f6fd0'); R(g, x1 - 30, top + 6, 26, 1, '#5b9ad8');                                           // bảng BÃI XE
    g.fillStyle = '#ffffff'; g.font = '8px "VT323", monospace'; g.textBaseline = 'top'; g.fillText('BÃI XE', x1 - 28, top + 6);
    R(g, x0 + 6, top + 4, 1, 3, '#5b5866'); R(g, x0 + 4, top + 7, 5, 2, d > 0.3 ? '#ffe7a8' : '#c9ced6');                         // đèn
  }
  function cargoBox() {
    if (!DTC.Garage.ready || !DTC.state.home.xe.cargo) return null;
    const i = DTC.state.home.xe.cargo, s = DTC.XeArt.cargoSize(i);
    return { i, x: -252, y: G.floorY + 12, w: s.w, h: s.h };
  }
  function drawPeople(g, t) {
    const look = DTC.Profile.look;
    if (actor && home() && visible()) {
      if (actor.at === 'bed' && !pho()) {
        const L = H().level('ng-giuong'), p = POS['ng-giuong'](L), top = p.y + 22 - A().ART['ng-giuong'].head[L];
        const cv = DTC.Sprites.get(look, 'down', 0, 'ngu');
        g.drawImage(cv, 0, 0, cv.width, 17, p.x + (L >= 2 ? 1 : -2), top - 13, cv.width, 17);
        R(g, p.x + 9, top - 1, 16, 3, '#6d8fc0'); R(g, p.x + 9, top - 1, 16, 1, '#8fb0dc');
        if (Math.floor(t) % 3 === 0) { g.fillStyle = '#ffffff'; g.font = '8px "VT323", monospace'; g.textBaseline = 'top'; g.fillText('z', p.x + 12, top - 22 - (t % 1) * 3); }
      } else {
        const sitting = actor.at === 'sofa';
        DTC.Sprites.draw(g, inYard() ? helmetLook(look) : look, actor.x, actor.y - (sitting ? 6 : 2), actor.dir, actor.frame, 'binh');
      }
    }
    // xe máy đậu trong sân khi chủ trọ ở nhà (js/gfx/xe-art.js); xe chở hàng đậu đầu xóm (mép trái)
    const xb = bikeBox();
    if (xb) DTC.XeArt.moto(g, xb.i, xb.x, xb.y, xb.o);
    const cb = cargoBox();
    if (cb) DTC.XeArt.cargo(g, cb.i, cb.x, cb.y);
    const ob = carBox();
    if (ob && ob.port) {                                                     // biệt thự 2 chỗ (Bước 7C): xe thứ hai đậu lùi phía sau
      const two = DTC.state.home.xe.cars, back = two.length > 1 ? two[two.length - 2] : 0;
      if (back) DTC.XeArt.car(g, back, ob.x + 10, ob.y - 4);
    }
    if (ob) DTC.XeArt.car(g, ob.i, ob.x, ob.y);
    // bà Chín: sáng bán xôi trước nhà, chiều ngồi ghế đẩu
    const h = DTC.Clock.hour, bc = DTC.Looks.fixed('baChin'), B = 328;
    if (h >= 5.8 && h < 9.5) {
      R(g, B + 14, 164, 18, 8, '#a46b43'); R(g, B + 14, 164, 18, 1, '#c48a58'); R(g, B + 16, 161, 7, 3, '#f4f1ea'); R(g, B + 24, 161, 6, 3, '#e8c45a');
      R(g, B + 15, 172, 2, 4, '#5c3820'); R(g, B + 29, 172, 2, 4, '#5c3820');
      DTC.Sprites.draw(g, bc, B + 37, G.floorY + 12, 'down', 0, 'vui');
    } else if (h >= 15 && h < 18.5) {
      R(g, B + 50, 166, 7, 2, '#3f8f5a'); R(g, B + 51, 168, 1, 4, '#2f6e3f'); R(g, B + 55, 168, 1, 4, '#2f6e3f');
      DTC.Sprites.draw(g, bc, B + 53, G.floorY + 8, 'down', 0, 'binh');
    }
    drawOngTam(g, t);
    fostered(g, t);
    const gs = gardenerAt();
    if (gs) {                                                                         // chú Sáu làm vườn tưới cây ngoài sân (Bước 5C)
      DTC.Sprites.draw(g, DTC.Looks.fixed('chuSau'), gs.x, gs.y, 'left', 0, 'vui');
      R(g, gs.x - 9, gs.y - 9, 5, 4, '#4f9e6a'); R(g, gs.x - 12, gs.y - 9, 3, 1, '#4f9e6a');
      for (let k = 0; k < 3; k++) { const u = (t * 2 + k / 3) % 1; R(g, gs.x - 13 - k, gs.y - 8 + Math.round(u * 8), 1, 1, '#8fd3ff'); }
    }
    const gp = guardAt();
    if (gp) {
      DTC.Sprites.draw(g, DTC.Looks.fixed('chuHung'), gp.x, gp.y, 'down', 0, 'binh');
      if (DTC.Clock.night > 0.3) {                                                    // đèn pin rọi xuống hẻm
        g.save(); g.globalAlpha = 0.22 + 0.06 * Math.sin(t * 2); g.fillStyle = '#fff3b0';
        g.beginPath(); g.moveTo(gp.x + 5, gp.y - 10); g.lineTo(gp.x + 26, gp.y + 6); g.lineTo(gp.x + 12, gp.y + 9); g.closePath(); g.fill(); g.restore();
        R(g, gp.x + 4, gp.y - 11, 2, 2, '#3a3e48');
      }
    }
    const dp = driverAt();
    if (dp) {
      DTC.Sprites.draw(g, DTC.Looks.fixed('anhTai'), dp.x, dp.y, 'left', 0, 'vui');
      const sw = Math.round(Math.sin(t * 4) * 2);
      R(g, dp.x - 9 + sw, dp.y - 13, 4, 3, '#f2c94c'); R(g, dp.x - 9 + sw, dp.y - 13, 4, 1, '#ffe27a');   // khăn lau xe
    }
    if (pho() && H().partyTonight && !DTC.state.home.party.sky) P5().party(g, t, DTC.state.home.party.big);
    const cb2 = cobaYard();
    if (cb2) {                                                                       // Cô Ba ngồi ghế nhựa ngoài sân
      R(g, cb2.x - 5, G.floorY + 2, 10, 2, '#e5534b'); R(g, cb2.x - 5, G.floorY - 5, 2, 7, '#e5534b'); R(g, cb2.x - 4, G.floorY + 4, 1, 5, '#c8443a'); R(g, cb2.x + 4, G.floorY + 4, 1, 5, '#c8443a');
      DTC.Sprites.draw(g, DTC.Looks.fixed('coBa'), cb2.x, G.floorY + 6, 'down', 0, 'vui');
    }
  }
  const gardenerAt = () => DTC.Helpers.ready && DTC.Helpers.here('lam-vuon') && !site() ? { x: YARD0 + 12, y: G.floorY + 2 } : null;
  // Bước 7C: chú Hùng bảo vệ đứng cổng biệt thự ban đêm; anh Tài đứng lau ô tô (bãi đầu xóm / mái che) ban ngày
  const guardAt = () => DTC.Helpers.ready && villa() && DTC.Helpers.here('bao-ve') ? { x: V().GATE.x + 66, y: G.floorY + 9 } : null;
  function driverAt() {
    if (!DTC.Helpers.ready || !DTC.Helpers.here('tai-xe')) return null;
    const ob = carBox();
    return ob ? { x: ob.x + ob.w + 12, y: ob.y } : null;
  }
  const people7c = () => [[guardAt(), 'bao-ve'], [driverAt(), 'tai-xe']].filter(p => p[0]);
  // Cô Ba về chơi: ban ngày ngồi sân, tối ra ban công (nếu có chỗ ngồi), khuya vô phòng
  function cobaAt() {
    if (!pho() || !H().cobaHere) return null;
    const h = DTC.Clock.hour;
    if (h >= 7 && h < 11 || h >= 15 && h < 18) return 'yard';
    if (h >= 19 && h < 21.5 && H().level('st-ngoi') >= 1) return 'balcony';
    return null;
  }
  const cobaYard = () => cobaAt() === 'yard' ? { x: YARD0 + 30 } : null;
  // Phòng nào sáng đèn (nhà phố): theo chỗ chủ trọ đang ở, Cô Ba
  function litMap() {
    const m = {};
    if (!actor || !home() || DTC.Clock.night < 0.3) return m;
    const at = actor.at;
    if (at !== 'bed') { m.pk = true; m.cau = true; }
    if (at === 'kitchen') m.bep = true;
    if (at === 'wc') m.wc = true;
    if (at === 'desk') m.lv = true;
    if (at === 'balcony') m.st = true;
    if (H().cobaHere && DTC.Clock.hour < 22) m.pcb = true;
    return m;
  }
  function phoFacade(g, t) {
    const o = { lit: litMap(), doorOpen: actor && home() && actor.at == null && Math.abs(actor.x - (P5().DOOR.x + 15)) < 20 };
    if (actor && home() && actor.at === 'balcony') o.sit = { look: DTC.Profile.look, mood: 'vui' };
    if (actor && home() && actor.at === 'terrace') o.grill = { look: DTC.Profile.look };
    if (cobaAt() === 'balcony') { if (o.sit) o.sit2 = { look: DTC.Looks.fixed('coBa') }; else o.sit = { look: DTC.Looks.fixed('coBa') }; }
    P5().facade(g, t, o);
  }
  // Ông Tám: 16:00–17:00 xách lồng chào mào đi ngang (phải sang trái) ra quán cà phê chim đầu xóm, 18:30–19:30 đi về
  const SPAN = 676;                                                             // từ 422 tới −254 (Bước 7A: xóm rộng thêm lô đất)
  const ongTamAt = () => {
    const h = DTC.Clock.hour;
    if (h >= 16 && h < 17) return { x: 422 - (h - 16) * SPAN, dir: 'left' };
    if (h >= 18.5 && h < 19.5) return { x: -254 + (h - 18.5) * SPAN, dir: 'right' };
    return null;
  };
  // Thú cưng đang gửi bà Chín nuôi (Pets.away, tối đa 3 con cho đỡ rối): chim treo lồng dưới mái hiên, mèo nằm hiên, chó / thỏ / rùa trước cửa
  function fostered(g, t) {
    const A = DTC.Pets && DTC.Pets.away;
    if (!A || !A.length) return;
    const B = 328, ground = [[B + 66, 'loaf', -1], [B + 78, 'sit', -1], [B + 20, 'sit', 1]];
    let gi = 0, birds = 0;
    for (const p of A.slice(0, 3)) {
      const type = DTC.Pets.typeOf(p);
      if (type === 'chim') {
        const x = B + 4 + birds * 16; birds++;
        R(g, x + 6, 104, 1, 5, '#5b5866');
        DTC.PetArt.cage(g, p, x, 109, t + birds * 1.3, false);
      } else if (type !== 'ca') {
        const [x, pose, dir] = ground[gi++];
        DTC.PetArt.pet(g, p, x, G.floorY + 10, type === 'meo' ? pose : 'sit', dir, t);
      }
    }
  }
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
    if (h >= 5.8 && h < 9.5) return { x: 365, y: G.floorY + 12 };
    if (h >= 15 && h < 18.5) return { x: 381, y: G.floorY + 8 };
    return null;
  };

  // ---------- Mưa, dột ----------
  function rain(g, v) {
    if (!DTC.Weather.raining) return;
    g.fillStyle = 'rgba(70, 80, 100, 0.18)'; g.fillRect(v.left, v.top, v.W, v.H);
    const t = now(), ry = roofY();
    g.fillStyle = 'rgba(190, 215, 235, 0.55)';
    for (let i = 0; i < 80; i++) {
      const x = v.left + ((hash(i) * (v.W + 40) + t * 30) % (v.W + 40)) - 20, y = v.top + ((hash(i + 9) * v.H + t * (130 + hash(i + 50) * 50)) % v.H);
      if (!pho() && !site() && x > HOUSE.x0 - 4 && x < HOUSE.x1 + 4 && y > ry && y < G.floorY) continue;   // trong nhà không mưa
      g.fillRect(Math.round(x), Math.round(y), 1, 3);
    }
    if (tier() === 0) { const dy = (t * 40) % 40; R(g, 58, ceil() + dy, 1, 2, '#8fd3ff'); }   // giọt dột rơi xuống xô
  }
  // ---------- Đêm, đèn ----------
  function night(g, v) {
    const d = DTC.Clock.darkness();
    if (d > 0) { g.fillStyle = 'rgba(16, 20, 48, ' + d + ')'; g.fillRect(v.left, v.top, v.W, v.H); }
  }
  function lights(g) {
    const d = DTC.Clock.night;
    if (d <= 0.15) return;
    const t = now(), awake = actor && home() && actor.at !== 'bed', cy = ceil();
    g.save(); g.globalCompositeOperation = 'lighter';
    if (pho()) {
      const m = litMap(), W = villa() ? V().wins() : P5().wins();
      g.fillStyle = 'rgba(255, 200, 120, ' + 0.45 * d + ')';
      for (const k of Object.keys(m)) { const w = k === 'st' ? { x: 40, y: 72, w: 22, h: 34 } : W[k]; if (w) g.fillRect(w.x - 2, w.y - 2, w.w + 4, w.h + 4); }
      g.fillStyle = 'rgba(255, 220, 150, ' + 0.3 * d + ')'; g.fillRect(P5().DOOR.x + 8, P5().DOOR.y - 8, 14, 8);      // đèn hiên
      if (H().level('tho-ongba') >= 1) { const w = W.tho; g.fillStyle = 'rgba(230, 80, 50, ' + 0.35 * d + ')'; g.fillRect(w.x - 2, w.y - 2, w.w + 4, w.h + 4); }
    } else if (awake) {
      const room = (x0, x1, y0, y1, gl) => { if (!gl) return; g.fillStyle = 'rgba(' + gl[0] + ', ' + gl[1] * d * 0.6 + ')'; g.fillRect(x0, y0, x1 - x0, y1 - y0); };
      room(ROOMS.ng[0], ROOMS.ng[1], tier() >= 1 ? G.loftY + 4 : cy, G.floorY, A().ART['ng-den'].glow(H().level('ng-den'), t));
      room(ROOMS.pk[0], ROOMS.pk[1], cy, G.floorY, A().ART['pk-den'].glow(H().level('pk-den'), t));
      if (actor.at === 'kitchen' || actor.at === 'wc') room(ROOMS.bep[0], ROOMS.wc[1], cy, G.floorY, ['255, 200, 120', 0.36]);
      if (tier() >= 1 && actor.loft) room(ROOMS.ng[0], ROOMS.ng[1], cy, G.loftY, ['255, 210, 140', 0.4]);
    }
    if (H().level('mt-so') >= 2) { const sp = POS['mt-so'](); g.fillStyle = 'rgba(255, 220, 140, ' + 0.35 * d + ')'; g.fillRect(sp.x - 5, 128, 16, 14); }
    g.fillStyle = 'rgba(110, 90, 40, ' + 0.3 * d + ')';                          // đèn đường trước nhà bà Chín
    for (let k = 3; k >= 1; k--) g.fillRect(415 - k * 6, 70 - k * 2, k * 12, k * 10);
    g.restore();
  }
  // ---------- Viền món đang chọn, chữ "+N Sang" bay lên ----------
  const floats = [];
  function top(g) {
    const sel = DTC.HomeScene.selected;
    if (sel && hasBox(sel)) {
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
      L('nha-nha', 10, (g, v) => {
        const t = now(); ground(g, v); neighbors(g, t); lot(g, t);
        if (villaSite()) V().site(g, t);
        else { if (!villa()) V().lot(g, t); if (site()) P5().site(g, t); else if (pho()) phoFacade(g, t); else house(g, t); }
        if (villa()) {
          V().decorate(g, t, { lit: litMap() }); V().garden(g, t);
          if (tier() >= 5) V().vip(g, t, {});                                  // siêu VIP (Bước 7B): hồ vô cực, thang máy kính, hầm
          if (H().building && H().building.to === 5) V().vipSite(g, t);        // đang nâng cấp: máy đào, giàn giáo giếng thang
        }
        items(g, t); if (!pho() && !site()) roof(g);
      });
      L('nha-nguoi', 20, g => drawPeople(g, now()));
      L('nha-cong', 22, g => { const t = now(); gate(g, t); scaffold(g, t); });
      L('nha-mua', 36, rain);
      L('nha-dem', 40, night);
      L('nha-den', 45, lights);
      L('nha-tren', 50, top);
      DTC.on('home:buy', ({ id, sang }) => {
        if (!hasBox(id) || !sang) return;
        const b = box(id, H().level(id));
        floats.push({ text: (sang > 0 ? '+' : '') + sang + ' Sang', x: b.x + Math.min(b.w, 60) / 2 - 12, y: b.y - 4, at: now() });
      });
      DTC.on('home:tier', () => { if (actor) { actor.loft = 0; actor.y = G.floorY; actor.climb = null; } });
      for (const ev of ['game:new', 'game:loaded']) DTC.on(ev, () => { actor = null; this.selected = null; });
    },
    update,
    get tvOn() { return !!(actor && actor.at === 'sofa' && home()); },
    get ownerHome() { return !!(actor && home()); },
    get owner() { return actor || { x: -46, y: G.floorY, at: 'out' }; },
    // chỗ trên yên xe máy trong sân (mèo nằm), null = không có xe ở nhà
    get bikeSeat() { const b = bikeBox(); return b ? { x: b.x + 10, y: b.y - Math.round(b.h * 0.62) } : null; },
    HOUSE, ROOMS, YARD0, G,
    // Khung nhìn cảnh Nhà mình: nhà 3 tầng cao hơn (HomePho.topY), có ô tô thì kéo rộng qua bãi đầu xóm
    bounds() {
      const b = DTC.data.home.bounds;
      return Object.assign({}, b, { top: Math.min(b.top, P5().topY()), x0: carBox() ? Math.min(b.x0, LOT.x0 - 6) : b.x0 });
    },
    tap(x, y) {
      // bà Chín
      const bc = baChinAt();
      if (bc && x >= bc.x - 7 && x <= bc.x + 7 && y >= bc.y - 24 && y <= bc.y) { DTC.emit('home:neighbor', { id: 'baChin' }); return true; }
      const ot = ongTamAt();
      if (ot && x >= ot.x - 12 && x <= ot.x + 12 && y >= G.groundY - 16 && y <= G.groundY + 11) { DTC.emit('home:neighbor', { id: 'ongTam' }); return true; }
      const gs = gardenerAt();
      if (gs && x >= gs.x - 7 && x <= gs.x + 7 && y >= gs.y - 24 && y <= gs.y) { DTC.emit('helper:tap', { id: 'lam-vuon' }); return true; }
      for (const [p, id] of people7c()) if (x >= p.x - 7 && x <= p.x + 7 && y >= p.y - 24 && y <= p.y) { DTC.emit('helper:tap', { id }); return true; }
      // xe máy trong sân, xe chở hàng đầu xóm → bảng Xe
      for (const b of [bikeBox(), cargoBox(), carBox()]) if (b && x >= b.x - 1 && x <= b.x + b.w + 1 && y >= b.y - b.h - 1 && y <= b.y + 1) { DTC.emit('xe:tap', {}); return true; }
      // món: chọn ô nhỏ nhất chứa điểm bấm
      let best = null;
      for (const id of tapIds()) {
        const b = box(id, H().level(id)), pad = 2;
        if (x >= b.x - pad && x <= b.x + b.w + pad && y >= b.y - pad && y <= b.y + b.h + pad && (!best || b.w * b.h < best.a)) best = { id, a: b.w * b.h };
      }
      if (best) { DTC.emit('home:slotTap', { id: best.id }); return true; }
      if (site() && x >= (villaSite() ? V().YARD.x0 : HOUSE.x0 - 6) && x <= HOUSE.x1 + 6 && y >= -30 && y < G.floorY) { DTC.emit('home:roofTap', {}); return true; }
      if (!villa() && !villaSite() && x >= V().LOT.x0 && x <= V().LOT.x1 && y >= 104 && y < G.floorY + 4) { DTC.emit('home:roofTap', {}); return true; }   // lô đất trống → mục Nhà (mua lô)
      if (villa() && x >= V().YARD.x0 && x < HOUSE.x0 && y >= 100 && y < G.floorY + 4) { DTC.emit('home:enter', { floor: 1 }); return true; }        // vườn biệt thự → vào sân
      if (pho() && x >= HOUSE.x0 && x <= HOUSE.x1) {                              // nhà phố: bấm tầng nào vào tầng đó, bấm mái mở mục Nhà
        const F = P5().F;
        const U = P5().up(), top3 = F.top - P5().UP;
        if (y >= F.mid && y < F.floor) { DTC.emit('home:enter', { floor: 1 }); return true; }
        if (y >= F.top && y < F.mid) { DTC.emit('home:enter', { floor: 2 }); return true; }
        if (U === 'done' && y >= top3 && y < F.top) { DTC.emit('home:enter', { floor: 3 }); return true; }   // lầu 2
        if (y >= (U ? top3 - 30 : 30) && y < (U === 'done' ? top3 : F.top)) { DTC.emit('home:roofTap', {}); return true; }
      }
      // mái nhà → bảng Mua sắm mục Nhà (sửa / xây)
      if (x >= HOUSE.x0 - 6 && x <= HOUSE.x1 + 6 && y >= roofY() - 2 && y < ceil() - 4) { DTC.emit('home:roofTap', {}); return true; }
      return false;
    },
  });
})();
