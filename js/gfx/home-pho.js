// Nhà phố ở cảnh nhìn ngang ngoài xóm (KICH-BAN-NHA.md Bước 5). js/gfx/home-scene.js gọi khi nhà cấp 2 trở lên hoặc đang đập xây lại.
//   Không cắt mặt trước như nhà cấp 4: thấy mặt tiền 2 tầng (sơn theo mt-son), cửa chính theo mt-cua, cửa sổ sáng đèn ban đêm
//   (phòng nào có người), ban công lầu 1 có món st-* (chỗ ngồi, cây, giàn phơi), mái bằng có bồn nước, pin mặt trời (tm-dien).
//   Bấm tầng trệt / lầu 1 → vào nhà đúng tầng (home-scene.js). Đang xây: công trường lên dần theo tháng (cột, sàn, tường gạch, lưới xanh).
//   Tiệc tân gia: tối hôm tiệc bày bàn ngoài hẻm trước nhà, người thuê + hàng xóm ngồi ăn.
(function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const blink = (t, k = 1) => Math.floor(t * k) % 2 === 0;
  const H = () => DTC.Home;
  const L = id => DTC.Home.level(id);
  const shade = (c, k) => {                                        // k < 0 tối đi, k > 0 sáng lên
    const n = parseInt(c.slice(1), 16), a = [n >> 16, (n >> 8) & 255, n & 255], to = k < 0 ? [40, 30, 50] : [255, 250, 235];
    return 'rgb(' + a.map((v, i) => Math.round(v + (to[i] - v) * Math.abs(k))).join(',') + ')';
  };

  // Khung mặt tiền: x 0–324, tầng trệt 112–160, sàn lầu 106–112, lầu 1 62–106, tường mái 52–62
  const F = { x0: 0, x1: 324, roof: 52, top: 62, slab: 106, mid: 112, floor: 160 };
  const DOOR = { x: 32, y: 122, w: 30, h: 38 };
  const BAL = { x0: 4, x1: 98 };                                    // ban công lầu 1 (lõm vào)
  const WIN = {
    pk: { x: 76, y: 124, w: 30, h: 22 }, cau: { x: 134, y: 120, w: 12, h: 26 }, bep: { x: 214, y: 124, w: 30, h: 20 }, wc: { x: 290, y: 118, w: 16, h: 8 },
    ng: { x: 112, y: 72, w: 30, h: 24 }, lv: { x: 166, y: 72, w: 26, h: 24 }, pcb: { x: 218, y: 72, w: 26, h: 24 }, tho: { x: 286, y: 74, w: 20, h: 18 },
  };
  const PANEL = { x: 112, y: 40 };
  // Nhà 3 tầng (Bước 5B): thêm lầu 2 cao UP phía trên (tầng 12–56, sàn 56–62); trái là sân thượng lộ thiên, phải là phòng giặt + phòng thờ.
  //   Tường mái, bồn nước, pin mặt trời dời lên theo. Đang xây lầu 2 (không đập nhà) thì vẽ công trường phía trên.
  const UP = 50, TER = { x0: 4, x1: 150 };
  const up = () => { const s = DTC.state && DTC.state.home; if (!s) return null; if (s.tier >= 3) return 'done'; return s.build && s.build.to === 3 ? 'build' : null; };
  const WIN3 = { giat: { x: 176, y: 24, w: 18, h: 10 }, cau3: { x: 254, y: 20, w: 12, h: 26 }, tho: { x: 286, y: 24, w: 20, h: 18 }, td: { x: 286, y: 74, w: 20, h: 24 } };
  const wins = () => up() === 'done' ? Object.assign({}, WIN, WIN3) : WIN;    // khung cửa sổ đang dùng (đèn ban đêm)
  const topY = () => up() ? 20 - UP - 6 : 20;                                    // mép trên khung nhìn

  // Ô bấm các món ở mặt tiền nhà phố (home-scene.js dùng thay POS / BOX nhà cấp 4)
  const BOX = {
    'mt-cua': () => ({ x: DOOR.x, y: DOOR.y, w: DOOR.w, h: DOOR.h }),
    'mt-an': () => ({ x: DOOR.x + DOOR.w + 2, y: DOOR.y + 2, w: 9, h: 30 }),
    'mt-son': () => ({ x: F.x0, y: F.roof, w: F.x1 - F.x0, h: 6 }),
    'mt-nen': () => ({ x: F.x0, y: F.floor, w: F.x1 - F.x0, h: 3 }),
    'v-chau': () => ({ x: WIN.ng.x + 8, y: WIN.ng.y + WIN.ng.h - 8, w: 14, h: 9 }),
    'st-ngoi': () => ({ x: BAL.x0 + 4, y: F.slab - 16, w: 24, h: 16 }),
    'st-phoi': () => ({ x: BAL.x1 - 30, y: F.slab - 28, w: 28, h: 28 }),
    'st-cay': () => ({ x: BAL.x0 + 30, y: F.slab - 24, w: 34, h: 10 }),
    'tm-dien': () => up() === 'done' ? { x: 150, y: PANEL.y - UP - 2, w: 172, h: F.roof - PANEL.y + 2 } : { x: PANEL.x - 2, y: PANEL.y - 2, w: 150, h: F.roof - PANEL.y + 2 },
    'st-mai': () => ({ x: TER.x0 + 6, y: F.roof - UP + 4, w: 70, h: UP - 8 }),
    'st-nuong': () => ({ x: TER.x1 - 44, y: F.top - 24, w: 30, h: 20 }),
  };
  const BOX3 = ['st-mai', 'st-nuong'];                                            // chỉ bấm được khi nhà 3 tầng
  const boxIds = () => Object.keys(BOX).filter(id => up() === 'done' || !BOX3.includes(id));

  // ---------- Mặt tiền ----------
  function wallColor() { return L('mt-son') <= 0 ? (DTC.state.home.tier >= 4 ? '#f4f0e6' : '#d6d0c2') : H().paintColor(); }   // biệt thự: tường trắng ngà
  function facade(g, t, o) {
    const c = wallColor(), dk = shade(c, -0.22), lt = shade(c, 0.35), d = DTC.Clock.night;
    // mái: tường mái, bồn nước inox, pin mặt trời (nhà 3 tầng: ở trên lầu 2; đang xây lầu 2: dẹp hết, thành sàn công trường)
    const U = up();
    if (U === 'done') upper(g, t, o, c, dk, lt, d);
    else if (U === 'build') build3(g, t, c, dk, lt);
    else {
      roofTop(g, t, 0);
      R(g, F.x0 - 4, F.roof, F.x1 - F.x0 + 8, F.top - F.roof, c); R(g, F.x0 - 4, F.roof, F.x1 - F.x0 + 8, 2, lt); R(g, F.x0 - 4, F.top - 2, F.x1 - F.x0 + 8, 2, dk);
      for (let x = F.x0 + 8; x < F.x1 - 4; x += 12) R(g, x, F.roof + 3, 6, 3, dk);                    // lỗ hoa tường mái
    }
    // thân nhà
    R(g, F.x0, F.top, F.x1 - F.x0, F.floor - F.top, c);
    R(g, F.x0, F.slab, F.x1 - F.x0, F.mid - F.slab, lt); R(g, F.x0, F.mid - 1, F.x1 - F.x0, 1, dk);   // gờ sàn lầu
    for (const x of [F.x0, 100, 206, 262, F.x1 - 4]) { R(g, x, F.top, 4, F.floor - F.top, shade(c, -0.08)); R(g, x + 3, F.top, 1, F.floor - F.top, dk); }
    if (L('mt-son') >= 3) for (let y = F.floor - 14; y < F.floor; y += 3) for (let x = F.x0; x < F.x1; x += 8) R(g, x + ((y / 3) % 2) * 4, y, 7, 2, (x / 8 + y / 3) % 2 ? '#9a8f80' : '#b8ab9c');   // ốp đá chân tường
    // ban công lầu 1: lõm vào, cửa kính ra ban công
    R(g, BAL.x0, F.top + 4, BAL.x1 - BAL.x0, F.slab - F.top - 4, shade(c, -0.3));
    R(g, BAL.x0, F.top + 4, BAL.x1 - BAL.x0, 2, shade(c, -0.45));
    const bd = { x: 40, y: 72, w: 22, h: F.slab - 72 };
    R(g, bd.x - 1, bd.y - 1, bd.w + 2, bd.h + 1, '#8a8f99'); R(g, bd.x, bd.y, bd.w, bd.h, glassC(d, o.lit.ng || o.lit.st)); R(g, bd.x + bd.w / 2, bd.y, 1, bd.h, '#8a8f99');
    R(g, bd.x + 2, bd.y + 2, 1, 8, 'rgba(255,255,255,0.5)');
    // cửa sổ
    for (const k of ['pk', 'bep', 'ng', 'lv', 'pcb']) window1(g, WIN[k], d, o.lit[k], k === 'pk' || k === 'bep');
    stairWin(g, WIN.cau, d, o.lit.cau);
    smallWin(g, WIN.wc, d, o.lit.wc);
    if (U === 'done') window1(g, WIN3.td, d, o.lit.td, false); else thoWin(g, WIN.tho, d, t);    // nhà 3 tầng: phòng thờ lên lầu 2, chỗ cũ là phòng thay đồ
    // cửa chính + bậc tam cấp
    door(g, L('mt-cua'), t, o.doorOpen);
    if (L('mt-nen') >= 1) { R(g, F.x0 - 2, F.floor, F.x1 - F.x0 + 4, 3, '#b8ab9c'); R(g, F.x0 - 2, F.floor, F.x1 - F.x0 + 4, 1, '#d0c4b4'); R(g, DOOR.x - 4, F.floor + 2, DOOR.w + 8, 2, '#9b8f80'); }
    else R(g, F.x0, F.floor, F.x1 - F.x0, 3, '#9b8f80');
    // đèn hiên cửa, bảng nhà thông minh
    R(g, DOOR.x + DOOR.w / 2 - 2, DOOR.y - 6, 4, 3, '#3a3340'); R(g, DOOR.x + DOOR.w / 2 - 1, DOOR.y - 3, 2, 1, d > 0.4 ? '#ffe7a8' : '#c9ced6');
    if (L('tm-nha') >= 2) { R(g, DOOR.x - 6, DOOR.y + 14, 4, 6, '#2b2b33'); R(g, DOOR.x - 5, DOOR.y + 15, 2, 3, blink(t, 0.7) ? '#5bb8f0' : '#2a4a6a'); }
    // chậu cửa sổ phòng ngủ
    DTC.HomeArt.draw(g, 'v-chau', L('v-chau'), BOX['v-chau']().x, BOX['v-chau']().y, t);
    // ban công: món + người ngồi (vẽ trước lan can)
    balcony(g, t, o);
    rail(g);
    DTC.HomeArt.draw(g, 'mt-an', L('mt-an'), BOX['mt-an']().x, BOX['mt-an']().y, t);
  }
  const glassC = (d, lit) => lit && d > 0.35 ? '#ffd98a' : d > 0.5 ? '#2a3150' : '#9fcfe2';
  function window1(g, w, d, lit, wide) {
    R(g, w.x - 2, w.y - 2, w.w + 4, w.h + 4, '#f4f1ea'); R(g, w.x - 2, w.y + w.h + 1, w.w + 4, 2, '#d8cdb4');
    R(g, w.x, w.y, w.w, w.h, glassC(d, lit));
    if (!(lit && d > 0.35)) { g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(w.x + 2, w.y + 2, 2, w.h - 6); g.fillRect(w.x + 5, w.y + 2, 1, 4); }
    R(g, w.x + Math.floor(w.w / 2), w.y, 1, w.h, '#c9ced6');
    if (wide) for (let x = w.x + 4; x < w.x + w.w; x += 5) R(g, x, w.y, 1, w.h, 'rgba(90, 90, 100, 0.55)');   // song cửa sổ tầng trệt
    if (lit && d > 0.35) { R(g, w.x + 1, w.y, 4, w.h, '#e8b860'); R(g, w.x + w.w - 5, w.y, 4, w.h, '#e8b860'); }   // rèm
  }
  function stairWin(g, w, d, lit) {
    R(g, w.x - 1, w.y - 1, w.w + 2, w.h + 2, '#f4f1ea');
    for (let y = w.y; y < w.y + w.h; y += 4) R(g, w.x, y, w.w, 3, glassC(d, lit));
  }
  function smallWin(g, w, d, lit) {
    R(g, w.x - 1, w.y - 1, w.w + 2, w.h + 2, '#f4f1ea');
    for (let x = w.x; x < w.x + w.w; x += 3) R(g, x, w.y, 2, w.h, glassC(d, lit));
  }
  // phòng thờ: ô gió hoa văn, đèn đỏ ban đêm
  function thoWin(g, w, d, t) {
    R(g, w.x - 2, w.y - 2, w.w + 4, w.h + 4, '#e8dcc0');
    const on = L('tho-ongba') >= 1;
    for (let y = w.y; y < w.y + w.h; y += 6) for (let x = w.x; x < w.x + w.w; x += 6) {
      R(g, x, y, 5, 5, d > 0.3 && on ? (blink(t, 0.3) ? '#e2604a' : '#d4503c') : d > 0.5 ? '#2a3150' : '#9fcfe2');
      R(g, x + 2, y, 1, 5, '#e8dcc0'); R(g, x, y + 2, 5, 1, '#e8dcc0');
    }
  }
  // cửa chính nhìn thẳng (mt-cua): 0 cửa sắt kéo · 1 nhôm kính · 2 gỗ · 3 gỗ khoá vân tay
  function door(g, lv, t, open) {
    const D0 = DOOR, x = D0.x, y = D0.y, w = D0.w, h = D0.h;
    R(g, x - 2, y - 2, w + 4, h + 2, '#e8e0cc'); R(g, x - 2, y - 2, w + 4, 1, '#ffffff');
    if (open) { R(g, x, y, w, h, '#4a3a32'); R(g, x + 2, y + h - 10, w - 4, 10, '#6b5a4a'); }
    const half = Math.floor(w / 2);
    for (let k = 0; k < 2; k++) {
      const lx = x + k * half, lw = open ? 4 : half, ox = open && k ? x + w - 4 : lx;
      if (lv === 0) { R(g, ox, y, lw, h, '#8a8f99'); for (let yy = y + 1; yy < y + h; yy += 3) R(g, ox, yy, lw, 1, '#6d727c'); }
      else if (lv === 1) { R(g, ox, y, lw, h, '#c9ced6'); if (!open) { R(g, ox + 2, y + 2, lw - 4, h - 10, '#a9d6e8'); R(g, ox + 3, y + 3, 1, 6, '#ffffff'); } }
      else if (lv === 2) { R(g, ox, y, lw, h, '#7a3a22'); if (!open) { R(g, ox + 2, y + 3, lw - 4, 12, '#8a4a2e'); R(g, ox + 2, y + 19, lw - 4, 15, '#8a4a2e'); R(g, ox + 2, y + 3, lw - 4, 1, '#a0603a'); } }
      else { R(g, ox, y, lw, h, '#3a2a22'); if (!open) { for (let yy = y + 3; yy < y + h - 2; yy += 4) R(g, ox + 2, yy, lw - 4, 1, '#4a3a2e'); } }
      if (!open) R(g, lx + (k ? 0 : half - 1), y, 1, h, 'rgba(0,0,0,0.3)');
    }
    if (!open) {
      R(g, x + half - 3, y + 18, 1, 4, '#e2b54a'); R(g, x + half + 2, y + 18, 1, 4, '#e2b54a');
      if (lv === 3) { R(g, x + half + 4, y + 15, 3, 5, '#1e1f26'); R(g, x + half + 5, y + 16, 1, 1, blink(t, 1) ? '#5bb8f0' : '#2a4a6a'); }
    }
  }
  // lan can ban công: inox / sắt sơn, vẽ đè lên món và người ngồi
  function rail(g) {
    const y = F.slab - 14;
    R(g, BAL.x0, y, BAL.x1 - BAL.x0, 2, '#c9ced6'); R(g, BAL.x0, y, BAL.x1 - BAL.x0, 1, '#eef1f4');
    for (let x = BAL.x0 + 2; x < BAL.x1; x += 5) R(g, x, y + 2, 1, 12, '#9aa0aa');
    R(g, BAL.x0, F.slab - 2, BAL.x1 - BAL.x0, 2, '#9aa0aa');
  }
  function balcony(g, t, o) {
    const fy = F.slab, sun = DTC.Weather && DTC.Weather.raining;
    // giàn phơi: 1 sào phơi · 2 giàn phơi inox · 3 giàn phơi điện tự kéo (mưa kéo lên)
    const P = L('st-phoi'), pb = BOX['st-phoi']();
    if (P >= 1) {
      const top = P === 3 && sun ? fy - 38 : fy - 28;
      R(g, pb.x, top, pb.w, 1, '#c9ced6'); if (P >= 2) R(g, pb.x, top + 3, pb.w, 1, '#c9ced6');
      if (P === 3) { R(g, pb.x + 2, F.top + 4, 1, top - F.top - 4, '#9aa0aa'); R(g, pb.x + pb.w - 3, F.top + 4, 1, top - F.top - 4, '#9aa0aa'); }
      else { R(g, pb.x, top, 1, fy - top, '#9aa0aa'); R(g, pb.x + pb.w - 1, top, 1, fy - top, '#9aa0aa'); }
      const clothes = ['#e5534b', '#5bb8f0', '#f4f1ea', '#f2b705', '#6cc08b'];
      for (let i = 0; i < (P >= 2 ? 5 : 3); i++) { const cx = pb.x + 3 + i * 5, sw = Math.round(Math.sin(t * 2 + i) * 0.6); R(g, cx + sw, top + 1, 4, 7 + (i % 2) * 3, clothes[i]); R(g, cx + sw, top + 1, 4, 1, 'rgba(255,255,255,0.4)'); }
    }
    // chỗ ngồi: 1 ghế nhựa · 2 bàn ghế sắt · 3 xích đu mây
    const S = L('st-ngoi'), sb = BOX['st-ngoi']();
    if (S === 1) { R(g, sb.x + 4, fy - 10, 9, 2, '#e5534b'); R(g, sb.x + 4, fy - 17, 2, 8, '#e5534b'); R(g, sb.x + 5, fy - 8, 1, 8, '#c8443a'); R(g, sb.x + 11, fy - 8, 1, 8, '#c8443a'); }
    else if (S === 2) {
      R(g, sb.x + 2, fy - 10, 8, 2, '#3a3e48'); R(g, sb.x + 2, fy - 17, 2, 8, '#3a3e48'); R(g, sb.x + 3, fy - 8, 1, 8, '#3a3e48'); R(g, sb.x + 9, fy - 8, 1, 8, '#3a3e48');
      R(g, sb.x + 13, fy - 9, 9, 2, '#5b5866'); R(g, sb.x + 17, fy - 7, 1, 7, '#5b5866'); R(g, sb.x + 15, fy - 12, 3, 3, '#f4f1ea'); R(g, sb.x + 16, fy - 13, 1, 1, '#c8e8f0');
    } else if (S === 3) {
      R(g, sb.x + 1, F.top + 4, 1, fy - 14 - F.top - 4, '#a07a50'); R(g, sb.x + 18, F.top + 4, 1, fy - 14 - F.top - 4, '#a07a50');
      const sw = Math.round(Math.sin(t * 1.2) * 1);
      R(g, sb.x + 1 + sw, fy - 16, 18, 8, '#c49a5a'); R(g, sb.x + 2 + sw, fy - 15, 16, 3, '#e8c88a'); R(g, sb.x + 3 + sw, fy - 12, 14, 2, '#7aa6d6');
    }
    if (o.sit) DTC.Sprites.draw(g, o.sit.look, sb.x + 10, fy - 4, 'down', 0, o.sit.mood || 'vui');
    if (o.sit2) DTC.Sprites.draw(g, o.sit2.look, sb.x + 20, fy - 4, 'down', 0, 'vui');
    // cây: 1 vài chậu · 2 giàn hoa giấy · 3 vườn treo
    const C = L('st-cay'), cb = BOX['st-cay']();
    if (C >= 1) for (let i = 0; i < (C >= 2 ? 4 : 2); i++) { const x = cb.x + 2 + i * 8; R(g, x, fy - 18, 6, 4, '#c8553d'); R(g, x + 1, fy - 23, 4, 5, i % 2 ? '#4f9e6a' : '#6cc08b'); R(g, x + 2, fy - 24, 1, 1, '#f28bc0'); }
    if (C >= 2) for (let x = BAL.x0; x < BAL.x1; x += 3) { const hh = 3 + Math.floor(hash(x) * 6); R(g, x, F.top + 4, 3, hh, hash(x + 1) > 0.5 ? '#4f9e6a' : '#3f8f5a'); if (hash(x + 2) > 0.5) R(g, x + 1, F.top + 4 + hh - 1, 2, 2, '#e85a9a'); }
    if (C >= 3) for (let k = 0; k < 3; k++) { const x = BAL.x0 + 10 + k * 30; R(g, x, F.top + 6, 1, 8, '#5b5866'); R(g, x - 3, F.top + 14, 7, 4, '#a07a50'); R(g, x - 4, F.top + 17, 9, 5, '#6cc08b'); R(g, x - 2, F.top + 21, 2, 4, '#4f9e6a'); }
  }
  // mái bằng: bồn nước, pin mặt trời, ăng-ten
  function roofTop(g, t, dy, three) {
    const x = three ? 294 : 276, y = 34 + dy, PX = three ? 154 : PANEL.x, PY = PANEL.y + dy, RF = F.roof + dy, step = three ? 22 : 24;
    R(g, x, y + 4, 26, 12, '#d8dde2'); R(g, x, y + 4, 26, 2, '#f4f6f8'); R(g, x + 2, y + 16, 2, 2, '#8a8f99'); R(g, x + 22, y + 16, 2, 2, '#8a8f99');
    R(g, x - 2, y + 4, 2, 12, '#b8bec6'); R(g, x + 26, y + 4, 2, 12, '#b8bec6'); R(g, x + 8, y + 2, 10, 2, '#c9ced6');
    const ax = three ? 152 : 20;
    R(g, ax, 36 + dy, 1, 16, '#6d727c'); R(g, ax - 6, 38 + dy, 13, 1, '#6d727c'); R(g, ax - 4, 41 + dy, 9, 1, '#6d727c');
    const S = L('tm-dien');
    if (!S) return;
    const n = S === 1 ? 3 : three ? 5 : 6;                              // nhà 3 tầng: mái phòng hẹp hơn, 5 tấm
    for (let i = 0; i < n; i++) {
      const px = PX + i * step, py = PY;
      R(g, px + 2, py + 6, 1, RF - py - 6, '#8a8f99'); R(g, px + 18, py + 2, 1, RF - py - 2, '#8a8f99');
      for (let k = 0; k < 8; k++) R(g, px + k * 0 + k, py + 8 - k, 22 - k, 1, k === 7 ? '#5b7bb0' : '#2a3e6a');
      for (let k = 0; k < 4; k++) R(g, px + 4 + k * 5, py + 2, 1, 6, '#4a6aa0');
      if (blink(t * 0.3 + i, 1)) R(g, px + 10, py + 3, 3, 1, 'rgba(255,255,255,0.6)');
    }
    if (S >= 2) { const bx = three ? 270 : PANEL.x - 16; R(g, bx, RF - 10, 10, 10, '#e8ecef'); R(g, bx + 2, RF - 8, 3, 1, '#6cc08b'); R(g, bx + 2, RF - 6, 5, 1, '#6cc08b'); }   // bình trữ điện
  }

  // ---------- Nhà 3 tầng: lầu 2 (sân thượng trái, phòng giặt + phòng thờ phải) ----------
  function upper(g, t, o, c, dk, lt, d) {
    const top = F.top - UP, slab = F.top - 6;                         // tường lầu 2 từ top tới slab, sàn lầu 2 slab–F.top
    roofTop(g, t, -UP, true);
    // tường mái chỉ trên phần phòng (phải)
    R(g, TER.x1, F.roof - UP, F.x1 + 4 - TER.x1, F.top - F.roof, c); R(g, TER.x1, F.roof - UP, F.x1 + 4 - TER.x1, 2, lt); R(g, TER.x1, top - 2, F.x1 + 4 - TER.x1, 2, dk);
    for (let x = TER.x1 + 8; x < F.x1 - 4; x += 12) R(g, x, F.roof - UP + 3, 6, 3, dk);
    // thân phòng lầu 2
    R(g, TER.x1, top, F.x1 - TER.x1, slab - top, c);
    for (const x of [TER.x1, 240, F.x1 - 4]) { R(g, x, top, 4, slab - top, shade(c, -0.08)); R(g, x + 3, top, 1, slab - top, dk); }
    // sân thượng: tường sau thấp phía xa (nhà bên cạnh), sàn gạch tàu
    R(g, F.x0 - 4, slab - 2, TER.x1 - F.x0 + 4, 2, '#b4573e');
    // sàn lầu 2 (gờ ngang cả mặt tiền) + lan can sân thượng
    R(g, F.x0 - 4, slab, F.x1 - F.x0 + 8, 6, lt); R(g, F.x0 - 4, F.top - 1, F.x1 - F.x0 + 8, 1, dk);
    // cửa sổ lầu 2
    smallWin(g, WIN3.giat, d, o.lit.giat);
    stairWin(g, WIN3.cau3, d, o.lit.cau);
    thoWin(g, WIN3.tho, d, t);
    R(g, TER.x1 + 4, slab - 34, 18, 34, '#8a8f99'); R(g, TER.x1 + 5, slab - 33, 16, 33, glassC(d, o.lit.giat));   // cửa kính ra sân thượng
    R(g, TER.x1 + 13, slab - 33, 1, 33, '#8a8f99'); R(g, TER.x1 + 7, slab - 31, 1, 8, 'rgba(255,255,255,0.5)');
    terrace(g, t, o, slab);
    // lan can sân thượng: tường lửng + song inox
    const ry = slab - 14;
    R(g, F.x0 - 4, slab - 8, TER.x1 - F.x0 + 4, 8, c); R(g, F.x0 - 4, slab - 8, TER.x1 - F.x0 + 4, 1, lt);
    R(g, F.x0 - 4, ry, TER.x1 - F.x0 + 4, 2, '#c9ced6'); R(g, F.x0 - 4, ry, TER.x1 - F.x0 + 4, 1, '#eef1f4');
    for (let x = F.x0 - 2; x < TER.x1; x += 6) R(g, x, ry + 2, 1, 4, '#9aa0aa');
  }
  // sân thượng: mái che st-mai, góc nướng st-nuong, rau thùng xốp (v-rau), người nướng
  function terrace(g, t, o, fy) {
    const M = L('st-mai'), mb = BOX['st-mai'](), N = L('st-nuong'), nb = BOX['st-nuong'](), V = L('v-rau');
    if (V >= 1) for (let i = 0; i < (V >= 2 ? 4 : 2); i++) { const x = 92 + i * 12; R(g, x, fy - 6, 10, 6, '#e8ecef'); R(g, x, fy - 6, 10, 1, '#ffffff'); for (let k = 0; k < 4; k++) R(g, x + 1 + k * 2, fy - 9 - (k % 2), 1, 3 + (k % 2), k % 2 ? '#4f9e6a' : '#6cc08b'); }
    if (N >= 1) {
      const hot = DTC.Clock.hour >= 17.5 && DTC.Clock.hour < 22, x = nb.x, y = fy;
      if (N === 1) { R(g, x + 4, y - 12, 12, 5, '#2b2f3a'); R(g, x + 5, y - 13, 10, 1, '#8a8f99'); R(g, x + 6, y - 7, 1, 7, '#3a3e48'); R(g, x + 14, y - 7, 1, 7, '#3a3e48'); }
      else if (N === 2) { R(g, x + 2, y - 14, 20, 14, '#3a3e48'); R(g, x + 2, y - 14, 20, 2, '#8a8f99'); R(g, x + 4, y - 10, 16, 1, '#2b2f3a'); R(g, x + 18, y - 22, 2, 8, '#c9ced6'); }
      else { R(g, x - 4, y - 16, 34, 16, '#7a4a2a'); R(g, x - 4, y - 16, 34, 2, '#c49a5a'); R(g, x, y - 20, 14, 4, '#3a3e48'); R(g, x + 1, y - 21, 12, 1, '#8a8f99'); for (let k = 0; k < 3; k++) R(g, x + 18 + k * 4, y - 20, 2, 4, ['#e5534b', '#f2b705', '#6cc08b'][k]); }
      if (hot) {
        R(g, x + 7, y - (N === 3 ? 21 : N === 2 ? 15 : 13), 4, 1, blink(t, 2) ? '#f07a3a' : '#e8c040');
        for (let k = 0; k < 3; k++) { const u = (t * 0.5 + k / 3) % 1; g.fillStyle = 'rgba(230, 230, 235, ' + (0.55 - u * 0.55) + ')'; g.fillRect(Math.round(x + 9 + Math.sin(u * 6 + k) * 2), Math.round(y - 24 - u * 16), 2 + Math.floor(u * 3), 2); }
      }
    }
    if (o.grill) DTC.Sprites.draw(g, o.grill.look, nb.x - 6, fy - 2, 'right', 0, 'vui');
    // mái che (vẽ sau cùng, đè lên người): 1 bạt · 2 giàn gỗ dây leo · 3 mái kính lùa (mưa thì đóng)
    if (M >= 1) {
      const x0 = mb.x, x1 = mb.x + mb.w, y = mb.y + 6;
      if (M === 1) { for (const px of [x0, x1 - 2]) R(g, px, y, 2, fy - y, '#8a8f99'); for (let j = 0; j < 5; j++) R(g, x0, y + j, x1 - x0, 1, j === 0 ? '#5b9ad8' : '#3a76b8'); for (let i = x0 + 3; i < x1; i += 8) R(g, i, y + 5, 3, 2, '#3a76b8'); }
      else if (M === 2) {
        for (const px of [x0, x1 - 3]) { R(g, px, y, 3, fy - y, '#7a4a2a'); R(g, px, y, 1, fy - y, '#a46b43'); }
        R(g, x0 - 2, y, x1 - x0 + 4, 3, '#8a5a32'); for (let i = x0; i < x1; i += 6) R(g, i, y - 2, 2, 2, '#7a4a2a');
        for (let i = x0 - 2; i < x1 + 2; i += 2) { const hh = 2 + Math.floor(hash(i) * 7); R(g, i, y + 2, 2, hh, hash(i + 3) > 0.5 ? '#4f9e6a' : '#3f8f5a'); if (hash(i + 7) > 0.75) R(g, i, y + 1 + hh, 2, 2, '#f28bc0'); }
        for (const px of [x0, x1 - 3]) for (let yy = y + 6; yy < fy - 4; yy += 4) R(g, px + (yy / 4 % 2 ? -1 : 2), yy, 2, 3, '#4f9e6a');
      } else {
        const shut = DTC.Weather && DTC.Weather.raining, w = shut ? x1 - x0 : Math.round((x1 - x0) * 0.35);
        for (const px of [x0, x1 - 2]) { R(g, px, y, 2, fy - y, '#c9ced6'); R(g, px, y, 1, fy - y, '#eef1f4'); }
        R(g, x0 - 2, y, x1 - x0 + 4, 2, '#8a8f99');
        g.fillStyle = 'rgba(170, 215, 235, 0.55)'; g.fillRect(x0, y + 2, w, 3); R(g, x0, y + 2, w, 1, 'rgba(255,255,255,0.7)');
        for (let i = x0 + 10; i < x0 + w; i += 12) R(g, i, y + 2, 1, 3, '#8a8f99');
      }
    }
  }
  // Đang xây lầu 2: tầng dưới vẫn ở được; trên mái lên cột, sàn, tường gạch, giàn giáo, lưới xanh
  function build3(g, t, c, dk, lt) {
    const b = H().building, T = DTC.data.home.tiers[3], s = DTC.state;
    const k = DTC.util.clamp((s.time.m - (b.doneM - T.months) + (s.time.day - 1) / 30) / T.months, 0, 1);
    const top = F.top - UP, slab = F.top - 6;
    R(g, F.x0 - 4, slab, F.x1 - F.x0 + 8, 6, '#b9b5ae'); R(g, F.x0 - 4, slab, F.x1 - F.x0 + 8, 1, '#d4d0c8');     // sàn mái thành sàn lầu 2
    const colTop = k < 0.3 ? slab - 12 : top - 2;
    for (const x of [F.x0, TER.x1, 240, F.x1 - 6]) { R(g, x, colTop, 6, slab - colTop, '#a9a5a0'); R(g, x, colTop, 1, slab - colTop, '#c9c6c0'); for (let i = 0; i < 3; i++) R(g, x + 1 + i * 2, colTop - 6, 1, 6, '#6d4a3a'); }
    if (k >= 0.3) {
      const wallTo = slab - Math.floor(Math.min(1, (k - 0.3) / 0.45) * (slab - top));
      for (let y = slab - 4; y >= wallTo; y -= 4) for (let x = TER.x1 + 6; x < F.x1 - 6; x += 8) R(g, x + ((y / 4) % 2) * 4, y, 7, 3, (x + y) % 3 ? '#c4573e' : '#b8664a');
      for (let y = slab - 4; y >= slab - 8; y -= 4) for (let x = F.x0 + 2; x < TER.x1; x += 8) R(g, x + ((y / 4) % 2) * 4, y, 7, 3, (x + y) % 3 ? '#c4573e' : '#b8664a');   // tường lửng sân thượng
    }
    if (k >= 0.75) { R(g, TER.x1 - 2, top - 4, F.x1 - TER.x1 + 6, 4, '#b9b5ae'); }
    // giàn giáo + lưới xanh chỉ trên lầu 2
    const st = top - 10;
    for (let x = -6; x <= F.x1 + 4; x += 33) R(g, x, st, 2, F.top - st, '#c9a25a');
    for (let y = st + 6; y < F.top; y += 14) R(g, -6, y, F.x1 + 12, 1, '#b08a48');
    g.fillStyle = 'rgba(40, 140, 80, 0.26)'; g.fillRect(-6, st, F.x1 + 12, slab - st);
    for (let x = -6; x < F.x1 + 6; x += 4) R(g, x, st, 1, slab - st, 'rgba(20, 90, 50, 0.25)');
    // bảng treo trên lan can
    R(g, 130, slab - 16, 62, 12, '#f2b705'); R(g, 130, slab - 16, 62, 1, '#ffe27a');
    g.fillStyle = '#3a2a22'; g.font = '8px "VT323", monospace'; g.textBaseline = 'top'; g.fillText('ĐANG XÂY LẦU', 135, slab - 15);
    const h = DTC.Clock.hour;
    if (DTC.Clock.night <= 0.5 && h >= 7 && h < 17) {
      if (Math.floor(t * 3) % 4 === 0) R(g, 60 + Math.floor(t * 20) % 200, st + 10, 2, 2, '#fff4a8');
      const by = slab - 8 - ((t * 10) % (slab - st - 8));
      R(g, 222, st, 1, by - st, '#5b5866'); R(g, 219, by, 7, 6, '#6d727c'); R(g, 220, by + 1, 5, 2, '#a9a5a0');
    }
  }

  // ---------- Đang đập xây lại: công trường ----------
  function site(g, t) {
    const b = H().building, T = DTC.data.home.tiers[b.to], s = DTC.state;
    const k = DTC.util.clamp((s.time.m - (b.doneM - T.months) + (s.time.day - 1) / 30) / T.months, 0, 1);
    const night = DTC.Clock.night > 0.5;
    // nền đất, cát, gạch
    R(g, F.x0, F.floor, F.x1 - F.x0, 3, '#8f8466');
    // cột, sàn theo tiến độ
    const colTop = k < 0.34 ? F.mid + 4 : F.top, cols = [F.x0, 80, 160, 240, F.x1 - 6];
    for (const x of cols) { R(g, x, colTop, 6, F.floor - colTop, '#a9a5a0'); R(g, x, colTop, 1, F.floor - colTop, '#c9c6c0'); for (let i = 0; i < 3; i++) R(g, x + 1 + i * 2, colTop - 6, 1, 6, '#6d4a3a'); }
    if (k >= 0.34) {
      R(g, F.x0, F.slab, F.x1 - F.x0, F.mid - F.slab, '#b9b5ae'); R(g, F.x0, F.slab, F.x1 - F.x0, 1, '#d4d0c8');
      const wallTo = k < 0.6 ? F.floor - Math.floor((k - 0.34) / 0.26 * (F.floor - F.mid)) : F.mid;
      for (let y = F.floor - 4; y >= wallTo; y -= 4) for (let x = F.x0 + 6; x < F.x1 - 6; x += 8) if (!(x > DOOR.x - 4 && x < DOOR.x + DOOR.w && y > DOOR.y)) R(g, x + ((y / 4) % 2) * 4, y, 7, 3, (x + y) % 3 ? '#c4573e' : '#b8664a');
    }
    if (k >= 0.66) {
      R(g, F.x0, F.top - 4, F.x1 - F.x0, 4, '#b9b5ae');
      const wallTo = F.slab - Math.floor(Math.min(1, (k - 0.66) / 0.3) * (F.slab - F.top));
      for (let y = F.slab - 4; y >= wallTo; y -= 4) for (let x = F.x0 + 6; x < F.x1 - 6; x += 8) R(g, x + ((y / 4) % 2) * 4, y, 7, 3, (x + y) % 3 ? '#c4573e' : '#b8664a');
    }
    // giàn giáo + lưới xanh che bụi
    const top = k < 0.34 ? F.mid - 8 : F.top - 10;
    for (let x = -6; x <= F.x1 + 4; x += 33) R(g, x, top, 2, F.floor - top, '#c9a25a');
    for (let y = top + 6; y < F.floor; y += 14) R(g, -6, y, F.x1 + 12, 1, '#b08a48');
    g.fillStyle = 'rgba(40, 140, 80, 0.26)'; g.fillRect(-6, top, F.x1 + 12, F.floor - top - 20);
    for (let x = -6; x < F.x1 + 6; x += 4) R(g, x, top, 1, F.floor - top - 20, 'rgba(20, 90, 50, 0.25)');
    // đống cát, gạch
    for (let i = 0; i < 6; i++) R(g, 246 + i * 3, F.floor - 3 - Math.min(i, 5 - i) * 2, 34 - i * 6, 3 + Math.min(i, 5 - i) * 2, i % 2 ? '#d9c08a' : '#e8d4a0');
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) R(g, 288 + i * 7 + r * 3, F.floor - 4 - r * 4, 6, 3, (i + r) % 2 ? '#c4573e' : '#b04a34');
    // bảng
    R(g, 120, F.floor - 30, 62, 12, '#f2b705'); R(g, 120, F.floor - 30, 62, 1, '#ffe27a'); R(g, 124, F.floor - 18, 2, 18, '#7a5a3a'); R(g, 176, F.floor - 18, 2, 18, '#7a5a3a');
    g.fillStyle = '#3a2a22'; g.font = '8px "VT323", monospace'; g.textBaseline = 'top'; g.fillText('ĐANG XÂY NHÀ', 124, F.floor - 29);
    // ban ngày: thợ hàn, xô vữa kéo lên
    const h = DTC.Clock.hour;
    if (!night && h >= 7 && h < 17) {
      if (Math.floor(t * 3) % 4 === 0) R(g, 60 + Math.floor(t * 20) % 200, top + 10, 2, 2, '#fff4a8');
      const by = F.floor - 10 - ((t * 12) % (F.floor - top - 10));
      R(g, 212, top, 1, by - top, '#5b5866'); R(g, 209, by, 7, 6, '#6d727c'); R(g, 210, by + 1, 5, 2, '#a9a5a0');
    }
  }

  // ---------- Tiệc tân gia: bàn ngoài hẻm ----------
  function party(g, t, big) {
    const y = DTC.HomeScene.G.groundY + 14, tables = big ? [40, 120, 200, 280] : [60, 150];
    const guests = [DTC.Profile.look, DTC.Looks.fixed('baChin'), DTC.Looks.fixed('ongTam'), DTC.Looks.fixed('anhLoc')].filter(Boolean)
      .concat(DTC.Tenants.list().map(p => p.look));
    if (H().cobaHere) guests.splice(1, 0, DTC.Looks.fixed('coBa'));
    // dây đèn
    g.fillStyle = '#5b5866';
    for (let x = tables[0] - 30; x < tables[tables.length - 1] + 30; x++) {
      const u = ((x - tables[0] + 30) % 40) / 40, yy = F.floor + 4 + Math.round(6 * u * (1 - u) * 4);
      g.fillRect(x, yy, 1, 1);
      if ((x & 7) === 0) { g.fillStyle = ['#ffd166', '#e5534b', '#6cc08b', '#5bb8f0'][(x >> 3) & 3]; g.fillRect(x, yy + 1, 2, 2); g.fillStyle = '#5b5866'; }
    }
    let gi = 0;
    for (const tx of tables) {
      for (const dx of [-14, 14]) { const lk = guests[gi++ % guests.length]; if (lk) DTC.Sprites.draw(g, lk, tx + dx, y - 2, dx < 0 ? 'right' : 'left', 0, 'vui'); }
      R(g, tx - 10, y - 10, 20, 3, '#f4f1ea'); R(g, tx - 10, y - 7, 20, 2, '#d8cdb4'); R(g, tx - 1, y - 5, 2, 5, '#8a8f99');
      R(g, tx - 6, y - 12, 4, 2, '#e8c45a'); R(g, tx + 1, y - 13, 5, 3, '#c8553d'); R(g, tx - 1, y - 12, 2, 2, '#6cc08b');
      if (blink(t * 0.5 + tx, 1)) { R(g, tx + 6, y - 14, 1, 3, '#f2b705'); }
    }
  }

  // Ảnh xem trước cho món không có hình riêng ở cảnh ngang / trong nhà (bảng Mua sắm, ngăn kéo Sắm đồ)
  Object.assign(DTC.HomeArt.ART, {
    'lv-ghe': { w: 18, h: 28, draw(g, L, x, y) { DTC.InsideArt.chair(g, [1, 4, 2, 3][L], x + 9, y + 10); } },
    'tm-dien': {
      w: 40, h: 20,
      draw(g, L, x, y) {
        R(g, x, y + 16, 40, 4, '#d6d0c2'); R(g, x, y + 16, 40, 1, '#ece6d8');
        if (!L) { R(g, x + 6, y + 10, 28, 6, '#c9c3b5'); return; }
        for (let i = 0; i < (L === 1 ? 2 : 3); i++) {
          const px = x + 1 + i * 13;
          R(g, px + 2, y + 9, 1, 7, '#8a8f99'); R(g, px + 10, y + 6, 1, 10, '#8a8f99');
          for (let k = 0; k < 8; k++) R(g, px + k, y + 10 - k, 12 - k, 1, k === 7 ? '#5b7bb0' : '#2a3e6a');
        }
        if (L >= 2) { R(g, x + 32, y + 8, 7, 8, '#e8ecef'); R(g, x + 34, y + 10, 3, 1, '#6cc08b'); R(g, x + 34, y + 12, 3, 1, '#6cc08b'); }
      },
    },
  });

  DTC.HomePho = { F, DOOR, BAL, WIN, BOX, UP, up, wins, topY, boxIds, facade, site, party };
})();
