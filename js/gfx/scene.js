// Vẽ cảnh: trời, phố phía sau, dây điện, hẻm, hành lang, 4 phòng (nội thất theo người ở), mái tôn,
// bồn nước, cổng có biển, sân phơi, ngày đêm, đèn phòng. Mọi toạ độ lấy từ data/house.js.
// Người (đi lại, ngủ, bong bóng thoại) do js/systems/people.js vẽ ở lớp riêng.
(function () {
  const D = DTC.data.house;
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const ramp = c => DTC.Palette.ramp(c);
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const mixRGB = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const rgb = a => 'rgb(' + a.join(',') + ')';
  const hexRGB = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const TEXT = '"VT323", monospace';

  const SKY = { dayTop: [143, 203, 230], dayLow: [196, 230, 240], nightTop: [21, 27, 54], nightLow: [42, 50, 88], dusk: [244, 182, 122] };
  const CITY = ['#d9a48f', '#c9c08f', '#9fb8a5', '#b3a3c4', '#d8b98a', '#a5b9cc', '#cfa0a0', '#bfc7b0'];
  const first = D.rooms[0], last = D.rooms[D.rooms.length - 1];
  const X0 = first.x, X1 = last.x + last.w;

  const dark = () => DTC.Clock.night;                       // 0 ngày → 1 đêm
  const P = () => DTC.People;                                // có thể chưa nạp khi xem thử
  const away = () => DTC.Props && DTC.BranchScene && DTC.state && !DTC.Props.atHome;   // đứng dãy khác hẻm 47
  // Dãy khác (Chương 4): mỗi khu một kiểu nhà (js/gfx/branch-scene.js STYLES). part() trả true nếu khu đó đã vẽ thay phần này;
  //   look(name, mặc định) lấy màu riêng của khu (cầu thang, cổng, cột ban công)
  const part = (name, ...a) => away() && DTC.BranchScene.part(name, ...a);
  const look = (name, def) => (away() && DTC.BranchScene.look(name)) || def;

  // Khung cổng đang vẽ. Chương 4 mở rộng đường (BigEvents.gateCut): ở hẻm 47 trụ trái dời vô, cổng hẹp lại, bảng tên dời theo
  function gateBox() {
    const c = !away() && DTC.BigEvents && DTC.state && DTC.state.events ? DTC.BigEvents.gateCut : 0;
    return c ? { x: D.gate.x + c, w: D.gate.w - c, cut: c } : D.gate;
  }

  DTC.Scene = {
    selected: null,       // id phòng đang chọn (viền sáng)
    get gateOpen() { const h = DTC.Clock.hour; return h >= 5 && h < 23; },
    gateBox,              // furnish-art (bảng CÒN PHÒNG), upgrade-art (khoá, camera) vẽ theo cổng này
  };

  // ---------- Trời ----------
  function sky(g, v) {
    const d = dark(), dusk = Math.max(0, 1 - Math.abs(d - 0.45) / 0.45) * 0.55;
    const top = mixRGB(SKY.dayTop, SKY.nightTop, d);
    const low = mixRGB(mixRGB(SKY.dayLow, SKY.nightLow, d), SKY.dusk, dusk);
    const y0 = -v.oy, H = D.groundY - y0;
    const bands = 6;
    for (let i = 0; i < bands; i++) {
      const y = y0 + Math.floor(H * 0.55 * i / bands);
      R(g, v.left, y, v.W, H, rgb(mixRGB(top, low, i / (bands - 1))));
    }
    if (d > 0.6) {                                            // sao
      g.fillStyle = 'rgba(255, 250, 220, ' + (d - 0.6) * 2 + ')';
      for (let x = Math.floor(v.left / 7) * 7; x < v.right; x += 7) {
        if (hash(x) > 0.75) g.fillRect(x, Math.floor(y0 + hash(x + 9) * (80 - y0)), 1, 1);
      }
    } else {                                                  // mây trôi chậm
      const t = performance.now() / 1000;
      g.fillStyle = 'rgba(255, 255, 255, ' + (0.75 - d) + ')';
      for (let i = 0; i < 4; i++) {
        const span = v.W + 80;
        const x = v.left - 40 + ((hash(i) * span + t * (2 + i)) % span);
        const y = Math.max(y0 + 6, 20 + i * 13);
        g.fillRect(Math.round(x), y, 22, 4); g.fillRect(Math.round(x) + 4, y - 3, 12, 3); g.fillRect(Math.round(x) + 15, y - 2, 5, 2);
      }
    }
  }

  // ---------- Phố phía sau (nhà ống) ----------
  function city(g, v) {
    if (away() && DTC.BranchScene.back(g, v)) return;          // dãy khác (Chương 4): nền xa của khu đó, js/gfx/branch-scene.js
    const d = dark(), haze = mixRGB(SKY.dayLow, SKY.nightLow, d);
    const CW = 24;
    for (let cx = Math.floor(v.left / CW) * CW - CW; cx < v.right + CW; cx += CW) {
      const i = cx / CW, w = 19 + Math.floor(hash(i) * 6), top = 50 + Math.floor(hash(i + 0.5) * 42);
      const base = hexRGB(CITY[Math.floor(hash(i + 0.3) * CITY.length)]);
      const body = mixRGB(mixRGB(base, haze, 0.35), [20, 24, 48], d * 0.6);
      R(g, cx, top, w, D.groundY - top, rgb(body));
      R(g, cx, top, w, 2, rgb(mixRGB(body, [0, 0, 0], 0.2)));
      R(g, cx + w - 2, top + 2, 2, D.groundY - top, rgb(mixRGB(body, [0, 0, 0], 0.12)));
      for (let fy = top + 6, f = 0; fy < D.ceilY; fy += 12, f++) {
        for (const wx of [cx + 3, cx + w - 8]) {
          const lit = d > 0.5 && hash(i * 7 + f * 3 + wx) > 0.45;
          R(g, wx, fy, 4, 5, lit ? '#ffd98a' : rgb(mixRGB(body, [40, 50, 80], 0.45)));
        }
        if (hash(i * 5 + f) > 0.6) {                          // ban công có chậu cây
          R(g, cx + 1, fy + 6, w - 3, 1, rgb(mixRGB(body, [0, 0, 0], 0.3)));
          R(g, cx + 2, fy + 3, 2, 3, rgb(mixRGB([90, 160, 90], haze, 0.3)));
        }
      }
      if (hash(i + 0.9) > 0.55) R(g, cx + 4, top - 5, 7, 5, rgb(mixRGB([200, 205, 210], body, 0.3)));   // bồn nước trên sân thượng
    }
  }

  // ---------- Cột điện và dây điện võng ----------
  const POLE_X = 327;
  function wires(g, v) {
    const c = dark() > 0.5 ? '#1a1c2c' : '#3c3a48';
    R(g, POLE_X - 1, 40, 3, D.groundY - 40, '#5b5866');
    R(g, POLE_X - 9, 46, 19, 2, '#5b5866');
    R(g, POLE_X + 3, 60, 6, 8, '#6d6a78');                   // hộp biến thế
    g.fillStyle = c;
    for (let k = 0; k < 3; k++) {
      const base = 48 + k * 3;
      for (let x = Math.floor(v.left); x < v.right; x++) {
        const u = (((POLE_X - x) % 110) + 110) % 110 / 110;
        g.fillRect(x, base + Math.round(10 * u * (1 - u) + k * u), 1, 1);
      }
    }
  }

  // ---------- Hẻm, vỉa hè, hành lang ----------
  function ground(g, v) {
    const C = DTC.CONFIG.view;
    R(g, v.left, D.groundY, v.W, C.H - D.groundY, '#5d5866');
    R(g, v.left, D.groundY, v.W, 2, '#8c8690');
    for (let x = Math.floor(v.left / 14) * 14; x < v.right; x += 14) {
      R(g, x, D.groundY + 13, 7, 1, '#7a7584');                 // vạch giữa hẻm
      if (hash(x) > 0.7) R(g, x + 3, D.groundY + 5 + Math.floor(hash(x + 1) * 15), 3, 1, '#524e5a');   // vết nứt
    }
    R(g, 150, D.groundY + 6, 10, 3, '#4a4652'); R(g, 151, D.groundY + 7, 8, 1, '#3e3a46');   // nắp cống
    // Khung nhìn nâng lên khỏi thanh nút (Render.lift): dưới mặt hẻm là lề + vỉa hè phía bên này
    if (v.bottom > C.H) {
      R(g, v.left, C.H, v.W, 2, '#8c8690');
      R(g, v.left, C.H + 2, v.W, v.bottom - C.H - 2, '#a59d90');
      for (let x = Math.floor(v.left / 12) * 12; x < v.right; x += 12) R(g, x, C.H + 2, 1, v.bottom - C.H - 2, '#968e82');   // ron gạch
      for (let y = C.H + 10; y < v.bottom; y += 8) R(g, v.left, y, v.W, 1, '#968e82');
    }

    // Vỉa hè hai bên dãy trọ (ngang hành lang)
    const GB = gateBox();
    R(g, v.left, D.floorY, Math.max(0, GB.x - v.left), D.groundY - D.floorY, '#a59d90');
    R(g, X1 + 56, D.floorY, Math.max(0, v.right - X1 - 56), D.groundY - D.floorY, '#a59d90');
    if (GB.cut) {                                                // mở rộng đường: phần cổng cũ thành vỉa hè mới (xi măng còn sáng màu)
      const cx = D.gate.x, h = D.groundY - D.floorY;
      R(g, cx, D.floorY, GB.cut, h, '#bdb6a9'); R(g, cx, D.floorY, GB.cut, 1, '#cfc9bd');
      R(g, cx + GB.cut - 1, D.floorY, 1, h, '#968e82'); R(g, cx, D.floorY + 8, GB.cut, 1, '#a9a295');
    }
    // Hành lang lát gạch (cổng → sân phơi)
    const hx0 = GB.x, hx1 = D.yard.x + D.yard.w;
    if (part('corridor', g, hx0, hx1, D.floorY, D.groundY - D.floorY, true)) return;
    R(g, hx0, D.floorY, hx1 - hx0, D.groundY - D.floorY, '#cdbb9f');
    for (let x = hx0; x < hx1; x += 8) {
      R(g, x, D.floorY, 1, D.groundY - D.floorY - 2, '#b7a487');
      if ((x / 8) % 2) R(g, x + 1, D.floorY + 1, 7, 6, '#d4c3a8');
    }
    R(g, hx0, D.floorY + 8, hx1 - hx0, 1, '#b7a487');
    R(g, hx0, D.groundY - 2, hx1 - hx0, 2, '#8f8170');
  }

  // ---------- Nhà phố hai bên hẻm (cà phê anh Sơn dưới nhà cô Tư, tạp hoá của mình, nhà chú Bảy vẽ ở hood-scene.js) ----------
  function lots(g, v) {
    const d = dark();
    for (const [k, L] of D.lots.entries()) {
      if (L.x > v.right || L.x + L.w < v.left) continue;
      const color = (!away() && DTC.HoodScene && DTC.HoodScene.lotColor(k)) || L.color;      // Trọ Xanh sơn lại màu xanh
      const fh = 24, top = D.floorY - L.floors * fh - 4, pr = ramp(color);
      R(g, L.x, top, L.w, D.floorY - top, color);
      R(g, L.x, top - 3, L.w, 3, pr[3]); R(g, L.x - 1, top - 4, L.w + 2, 1, pr[4]);          // mép mái bằng
      R(g, L.x + L.w - 3, top, 3, D.floorY - top, pr[3]);
      // Tầng trên: cửa sổ, ban công, cục nóng máy lạnh
      for (let f = 1; f < L.floors; f++) {
        const y = D.floorY - (f + 1) * fh + 2;
        for (let wx = L.x + 6; wx < L.x + L.w - 12; wx += 18) {
          const lit = d > 0.5 && hash(k * 31 + f * 7 + wx) > 0.4;
          R(g, wx, y + 3, 10, 12, '#6d4c35'); R(g, wx + 1, y + 4, 8, 10, lit ? '#ffd98a' : rgb(mixRGB([170, 214, 230], [40, 52, 90], d)));
          R(g, wx + 5, y + 4, 1, 10, '#6d4c35');
        }
        R(g, L.x + 3, y + 16, L.w - 7, 1, pr[4]); for (let x = L.x + 4; x < L.x + L.w - 4; x += 3) R(g, x, y + 16, 1, 4, pr[4]);   // lan can
        if (hash(k + f) > 0.5) { R(g, L.x + L.w - 14, y + 5, 8, 5, '#e6eaee'); R(g, L.x + L.w - 12, y + 6, 4, 3, '#9aa3ad'); }
        R(g, L.x + 6, y + 12, 3, 4, '#b0563c'); R(g, L.x + 5, y + 9, 5, 3, '#5f9e58');
      }
      // Tầng trệt: tiệm / nhà hàng xóm (js/gfx/hood-scene.js), còn lại là biển hiệu trống + cửa cuốn đóng
      const gy = D.floorY - fh + 2;
      if (away() ? DTC.BranchScene.front(g, k, L, gy) : DTC.HoodScene && DTC.HoodScene.front(g, k, L, gy)) continue;
      R(g, L.x + 4, gy - 2, L.w - 10, 6, pr[4]); R(g, L.x + 5, gy - 1, L.w - 12, 4, '#f4f1ea');
      for (let x = L.x + 9; x < L.x + L.w - 10; x += 6) R(g, x, gy, 3, 2, '#c9c2b0');
      R(g, L.x + 5, gy + 5, L.w - 12, D.floorY - gy - 5, '#9aa3ad');
      for (let y = gy + 6; y < D.floorY; y += 2) R(g, L.x + 5, y, L.w - 12, 1, '#7f8894');
      R(g, L.x + (L.w >> 1) - 3, D.floorY - 3, 6, 1, '#4b4f5a');                                  // tay nắm cửa cuốn
    }
  }

  // ---------- Một phòng ----------
  function room(g, r, i) {
    if (r.apt) { apt(g, r, i); return; }                         // căn hộ mini (Chương 3): hai phòng gộp
    const st = DTC.House.get(r.id), t = st && st.tenant ? DTC.Tenants.get(st.tenant) : null;
    const pr = ramp(r.paint), x = r.x, top = r.top, fl = r.bottom;   // theo tầng của phòng
    R(g, x, top, r.w, fl - top, r.paint);
    R(g, x, top, r.w, 2, pr[3]);                                 // bóng trần
    R(g, x, fl - 10, r.w, 1, pr[3]);                             // nẹp chân tường
    R(g, x, fl - 9, r.w, 6, pr[1]);
    const fs = st && st.set && DTC.FurnishArt ? st.set : null;   // Chương 3: bộ nội thất có tường, ốp chân tường, sàn riêng (js/gfx/furnish-art.js)
    if (fs) DTC.FurnishArt.back(g, r, fs);
    if (st && st.durability < (st.levels && st.levels['noi-that'] ? 40 : 50)) {   // tường bong tróc (đã sơn mới thì bền hơn)
      for (let k = 0; k < 4; k++) {
        const px = x + 4 + Math.floor(hash(i * 13 + k) * (r.w - 10)), py = top + 4 + Math.floor(hash(i * 7 + k) * 30);
        R(g, px, py, 3, 2, pr[3]); R(g, px + 1, py + 2, 2, 1, pr[3]);
      }
    }
    if (!(fs && DTC.FurnishArt.floor(g, r, fs)) && !part('roomFloor', g, r)) { R(g, x, fl - 3, r.w, 3, '#b58f6a'); R(g, x, fl - 3, r.w, 1, '#c9a47e'); }   // sàn

    // Cửa sổ song sắt
    const wx = x + 21, wy = top + 7;
    const glass = rgb(mixRGB([170, 214, 230], [40, 52, 90], dark()));
    if (!part('window', g, wx, wy, glass, pr)) {
      R(g, wx, wy, 20, 14, '#7a5a40'); R(g, wx + 1, wy + 1, 18, 12, glass);
      for (let k = 3; k < 19; k += 3) R(g, wx + k, wy + 1, 1, 12, '#4b4f5a');
      R(g, wx - 1, wy + 14, 22, 1, pr[0]);
    }
    if (t) {                                                     // rèm cửa
      const cur = ramp(t.look ? t.look.topColor : '#e5534b');
      R(g, wx + 1, wy + 1, 6, 12, cur[1]); R(g, wx + 6, wy + 1, 1, 12, cur[3]);
      R(g, wx + 15, wy + 1, 4, 12, cur[1]); R(g, wx + 15, wy + 1, 1, 12, cur[3]);
    }
    // Bóng đèn trên trần
    const lit = t && P() && P().lampOn(r.id), now = performance.now() / 1000;
    const cx = x + Math.floor(r.w / 2);
    R(g, cx, top, 1, 3, '#5b4636');
    R(g, cx - 1, top + 3, 3, 2, lit ? '#fff1b0' : '#d8d2c0');
    if (st) DTC.Art.room(g, r, st, lit, now);                   // nâng cấp theo cấp (js/gfx/upgrade-art.js), vẽ trước giường, giấy cho thuê
    if (st && st.durability < 30) {                              // vết nứt tường
      g.fillStyle = 'rgba(90, 60, 40, 0.45)';
      for (let k = 0; k < 6; k++) g.fillRect(x + 7 + k, top + 12 + (k % 2) * 2 + k, 1, 2);
      for (let k = 0; k < 5; k++) g.fillRect(x + r.w - 14 + k, top + 26 + k * 2, 1, 2);
    }

    const set = st && st.set && DTC.FurnishArt ? st.set : null;   // Chương 3: bộ nội thất (js/gfx/furnish-art.js) thay đồ theo kiểu người
    if (set) DTC.FurnishArt.draw(g, r, set, t, !!lit, now);
    if (t) {
      bed(g, x + D.bed.x, fl, t, st.levels && st.levels['noi-that'] >= 2, set);
      if (!set) (DECOR[t.type] || DECOR.chung)(g, r, t);
      R(g, x + 46, top + 9, 6, 7, '#f4f1ea'); R(g, x + 46, top + 9, 6, 2, '#d94c3d');   // lịch treo tường
    } else {
      if (set) bed(g, x + D.bed.x, fl, null, st.levels && st.levels['noi-that'] >= 2, set);   // phòng trống có bộ: giường trải sẵn
      R(g, x + 22, top + 25, 18, 9, '#f4f1ea'); R(g, x + 22, top + 25, 18, 1, '#d9d2c2');   // giấy "Cho thuê"
      g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#c8362b';
      g.fillText('CHO THUÊ', x + 31, top + 32);
      g.fillStyle = '#b8b2a6';                                   // mạng nhện góc trần
      for (let k = 0; k < 5; k++) g.fillRect(x + 2 + k, top + 2 + k, 1, 1);
      g.fillRect(x + 2, top + 5, 4, 1); g.fillRect(x + 5, top + 2, 1, 4);
    }
    if (st && st.broken && st.broken.length && Math.floor(performance.now() / 500) % 2) {   // cờ-lê nhấp nháy: có chỗ hư
      const ic = DTC.Icons.canvas('sua');
      if (ic) g.drawImage(ic, x + r.w - 10, top + 3);
    }
    if (st && st.leak) {                                         // trần thấm, xô hứng nước
      R(g, x + 40, top, 13, 3, '#a99f82'); R(g, x + 43, top + 3, 7, 2, '#b8ae92');
      const k = (performance.now() / 700) % 1;
      R(g, x + 47, top + 5 + Math.floor(k * (fl - top - 14)), 1, 2, '#6fb3d8');
      R(g, x + 44, fl - 9, 7, 6, '#3d7fc4'); R(g, x + 44, fl - 9, 7, 1, '#7fb8e8'); R(g, x + 45, fl - 8, 5, 1, '#9fd0f0');
    }
  }

  // ---------- Căn hộ mini (Chương 3, js/systems/apartments.js) ----------
  // Rộng gấp đôi: nửa trái phòng khách (sofa, TV, kệ), nửa phải phòng ngủ (giường, nâng cấp), vách giữa có cửa thông.
  // Đang gộp / tách: tường giữa đục dở, bao xi măng, thang, giấy "ĐANG THI CÔNG".
  function aptWindow(g, wx, wy, t, pr) {
    const glass = rgb(mixRGB([170, 214, 230], [40, 52, 90], dark()));
    R(g, wx, wy, 20, 14, '#e9e4da'); R(g, wx + 1, wy + 1, 18, 12, glass);   // khung nhôm trắng, kính lùa (không song sắt)
    R(g, wx + 10, wy + 1, 1, 12, '#c9c4ba');
    R(g, wx - 1, wy + 14, 22, 1, pr[0]);
    if (t) {
      const cur = ramp(t.look ? t.look.topColor : '#e5534b');
      R(g, wx + 1, wy + 1, 4, 12, cur[1]); R(g, wx + 4, wy + 1, 1, 12, cur[3]);
      R(g, wx + 15, wy + 1, 4, 12, cur[1]); R(g, wx + 15, wy + 1, 1, 12, cur[3]);
    }
  }
  function apt(g, r, i) {
    const x = DTC.Apts.get(r.id), st = DTC.House.get(r.id), t = st && st.tenant ? DTC.Tenants.get(st.tenant) : null;
    const X = r.x, H = r.half, BX = X + H, top = r.top, fl = r.bottom, pa = ramp(r.paint), pb = ramp(r.paintB);
    const busy = !x || x.stage !== 'done', now = performance.now() / 1000;
    R(g, X, top, H, fl - top, r.paint); R(g, BX, top, H, fl - top, r.paintB);
    R(g, X, top, H, 2, pa[3]); R(g, BX, top, H, 2, pb[3]);
    R(g, X, fl - 10, r.w, 1, pa[3]); R(g, X, fl - 9, H, 6, pa[1]); R(g, BX, fl - 9, H, 6, pb[1]);
    const fs = !busy && st && st.set && DTC.FurnishArt ? st.set : null, fh = { x: BX, w: H, top, bottom: fl };   // bộ nội thất: tường, sàn phòng ngủ (nửa phải)
    if (fs) DTC.FurnishArt.back(g, fh, fs);
    if (st && st.durability < 50) for (let k = 0; k < 6; k++) {   // tường bong tróc
      const px = X + 4 + Math.floor(hash(i * 13 + k) * (r.w - 10)), py = top + 4 + Math.floor(hash(i * 7 + k) * 30);
      R(g, px, py, 3, 2, pa[3]);
    }
    R(g, X, fl - 3, r.w, 3, '#9c6b45'); R(g, X, fl - 3, r.w, 1, '#c08a5c');   // sàn gỗ
    for (let k = X + 7; k < X + r.w; k += 9) R(g, k, fl - 2, 1, 2, '#7f5536');
    if (fs) DTC.FurnishArt.floor(g, fh, fs);
    aptWindow(g, X + 21, top + 7, busy ? null : t, pa); aptWindow(g, BX + 21, top + 7, busy ? null : t, pb);
    const lit = !busy && t && P() && P().lampOn(r.id);
    for (const cx of [X + 30, BX + 30]) { R(g, cx, top, 1, 3, '#5b4636'); R(g, cx - 1, top + 3, 3, 2, lit ? '#fff1b0' : '#d8d2c0'); }

    if (busy) {                                                  // đang thi công: tường giữa đục dở
      R(g, BX - 1, top, 3, 12, '#cdb592');
      for (let k = 0; k < 5; k++) R(g, BX - 2 + (k % 3), top + 12 + k * 3, 2 + (k % 2), 2, '#bfa67f');
      R(g, BX - 9, fl - 6, 18, 3, '#a99f8c'); R(g, BX - 6, fl - 8, 10, 2, '#bdb3a0');   // đống gạch vụn
      R(g, X + 8, fl - 11, 9, 8, '#d8cfb8'); R(g, X + 8, fl - 11, 9, 1, '#efe7d2'); R(g, X + 10, fl - 8, 5, 1, '#9a8f78');   // bao xi măng
      R(g, X + 18, fl - 8, 8, 5, '#9aa3ad'); R(g, X + 19, fl - 9, 6, 1, '#c9cfd6');      // xô hồ
      for (let k = 0; k < 6; k++) R(g, BX + 34 + (k % 2) * 6, fl - 6 - k * 5, 1, 5, '#a8744f');   // thang chữ A
      R(g, BX + 34, fl - 31, 7, 1, '#a8744f');
      R(g, BX + 12, top + 24, 26, 9, '#f4f1ea'); R(g, BX + 12, top + 24, 26, 1, '#d9d2c2');
      g.save(); g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#c8362b';
      g.fillText(x && x.stage === 'split' ? 'ĐANG TÁCH' : 'ĐANG LÀM', BX + 25, top + 31);
      g.restore();
      if (Math.floor(now * 3) % 2) R(g, BX - 4 + Math.floor(hash(Math.floor(now * 3)) * 8), top + 14, 2, 2, '#e8dcc0');   // bụi bay
      return;
    }

    // Vách giữa có cửa thông
    R(g, BX - 1, top, 3, fl - top - 25, '#cdb592'); R(g, BX + 1, top, 1, fl - top - 25, '#b39a76');
    R(g, BX - 3, fl - 25, 7, 1, '#8a5a3c'); R(g, BX - 3, fl - 24, 1, 21, '#8a5a3c'); R(g, BX + 3, fl - 24, 1, 21, '#8a5a3c');
    // Phòng ngủ (nửa phải): nâng cấp theo cấp như một phòng thường
    const half = { id: r.id, x: BX, w: H, top, bottom: fl, floor: r.floor };
    if (st) DTC.Art.room(g, half, st, lit, now);
    const L = (st && st.levels) || {};
    if ((L['lam-mat'] || 0) >= 2) { R(g, X + 3, top + 3, 16, 6, '#ffffff'); R(g, X + 4, top + 7, 14, 1, '#b8c2c9'); R(g, X + 16, top + 4, 2, 1, lit ? '#6cc08b' : '#9aa3ad'); }   // máy lạnh phòng khách
    // Phòng khách (nửa trái): sofa, kệ TV, thảm, cây
    R(g, X + 5, fl - 12, 20, 4, '#5e7fa8'); R(g, X + 5, fl - 15, 20, 3, '#6f92bd'); R(g, X + 5, fl - 15, 20, 1, '#8fb0d6');   // sofa
    R(g, X + 4, fl - 13, 2, 7, '#4d6b90'); R(g, X + 24, fl - 13, 2, 7, '#4d6b90'); R(g, X + 6, fl - 8, 1, 5, '#3a2a22'); R(g, X + 23, fl - 8, 1, 5, '#3a2a22');
    R(g, X + 9, fl - 14, 4, 2, '#f2c14e');                                                                                 // gối tựa
    R(g, X + 32, fl - 9, 20, 6, '#8a5a3c'); R(g, X + 32, fl - 9, 20, 1, '#a8744f'); R(g, X + 41, fl - 7, 2, 1, '#3a2a22');   // kệ TV
    R(g, X + 34, fl - 22, 16, 11, '#22252b'); R(g, X + 35, fl - 21, 14, 9, lit ? (Math.floor(now / 2) % 2 ? '#6fb3d8' : '#8fd0a0') : '#30343c'); R(g, X + 41, fl - 11, 2, 2, '#22252b');   // TV
    R(g, X + 10, fl - 3, 30, 1, '#c97a5a');                                                                                // thảm
    R(g, X + 54, fl - 7, 4, 4, '#b0563c'); R(g, X + 53, fl - 13, 6, 6, '#5f9e58'); R(g, X + 54, fl - 15, 3, 2, '#77b86e');   // chậu cây
    const set = st && st.set && DTC.FurnishArt ? st.set : null;   // Chương 3: bộ nội thất kê ở phòng ngủ (nửa phải)
    if (set) DTC.FurnishArt.draw(g, half, set, t, !!lit, now);
    if (set && !t) bed(g, BX + D.bed.x, fl, null, (L['noi-that'] || 0) >= 2, set);
    if (t) {
      bed(g, BX + D.bed.x, fl, t, (L['noi-that'] || 0) >= 2, set);
      R(g, BX + 46, top + 9, 6, 7, '#f4f1ea'); R(g, BX + 46, top + 9, 6, 2, '#d94c3d');   // lịch
      if (set) { /* có bộ nội thất: khỏi đồ theo kiểu người */ }
      else if (t.type === 'gia-dinh' || (t.stage && t.stage.id === 'coEmBe')) {   // đồ chơi con nít, xe đẩy
        R(g, X + 28, fl - 5, 3, 2, '#e5534b'); R(g, X + 31, fl - 5, 2, 2, '#ffd166'); R(g, X + 15, fl - 6, 3, 3, '#6cc08b');
        R(g, BX + 34, fl - 11, 9, 5, '#e9a3b8'); R(g, BX + 33, fl - 13, 3, 3, '#d98aa0'); R(g, BX + 35, fl - 6, 1, 2, '#3a2a22'); R(g, BX + 41, fl - 6, 1, 2, '#3a2a22');
      } else if (t.type === 'nuoc-ngoai') {                      // vali dán sticker, cờ nhỏ
        R(g, BX + 36, fl - 15, 9, 12, '#3d6fa8'); R(g, BX + 36, fl - 15, 9, 1, '#5b8fc9'); R(g, BX + 39, fl - 17, 3, 2, '#22252b');
        R(g, BX + 38, fl - 12, 2, 2, '#ffd166'); R(g, BX + 42, fl - 9, 2, 2, '#e5534b');
      } else if (t.type === 'van-phong') {                       // bàn làm việc, laptop
        R(g, BX + 33, fl - 13, 16, 2, '#a8744f'); R(g, BX + 34, fl - 11, 1, 8, '#7a4c30'); R(g, BX + 47, fl - 11, 1, 8, '#7a4c30');
        R(g, BX + 37, fl - 18, 8, 5, '#9aa3ad'); R(g, BX + 38, fl - 17, 6, 3, lit ? '#7fc8f8' : '#4b5563');
      } else {                                                   // cặp đôi: khung ảnh đôi, gấu bông
        R(g, X + 6, top + 10, 10, 8, '#c9a24a'); R(g, X + 7, top + 11, 8, 6, '#f4d6dc'); R(g, X + 9, top + 13, 2, 2, '#e5534b'); R(g, X + 11, top + 13, 2, 2, '#e5534b');
        R(g, BX + 36, fl - 9, 6, 6, '#c98a5a'); R(g, BX + 37, fl - 11, 4, 3, '#d9a070');
      }
    } else {
      R(g, X + 16, top + 25, 30, 9, '#f4f1ea'); R(g, X + 16, top + 25, 30, 1, '#d9d2c2');   // giấy "Cho thuê căn hộ"
      g.save(); g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#c8362b';
      g.fillText('CĂN HỘ', X + 31, top + 32);
      g.restore();
    }
    if (st && st.broken && st.broken.length && Math.floor(now * 2) % 2) { const ic = DTC.Icons.canvas('sua'); if (ic) g.drawImage(ic, X + r.w - 10, top + 3); }
    if (st && st.leak) {
      R(g, BX + 40, top, 13, 3, '#a99f82');
      const k = (now / 0.7) % 1;
      R(g, BX + 47, top + 5 + Math.floor(k * (fl - top - 14)), 1, 2, '#6fb3d8');
      R(g, BX + 44, fl - 9, 7, 6, '#3d7fc4'); R(g, BX + 44, fl - 9, 7, 1, '#7fb8e8');
    }
  }

  // t: người ở (null: phòng trống có bộ nội thất). set: id bộ nội thất (màu khung giường, ga theo bộ)
  function bed(g, bx, fl, t, fancy, set) {
    const B = set && DTC.FurnishArt ? DTC.FurnishArt.bed(set) : null, wood = B ? B.wood : '#8a5a3c', wr = ramp(wood);
    const sheet = ramp(B ? B.sheet : t && t.look ? t.look.acc || '#5bb8f0' : '#5bb8f0');
    R(g, bx, fl - 7, D.bed.w, 4, wood); R(g, bx, fl - 4, 2, 1, wr[3]); R(g, bx + D.bed.w - 2, fl - 4, 2, 1, wr[3]);
    if (fancy) { R(g, bx, fl - 16, 3, 11, B ? wood : '#a8744f'); R(g, bx, fl - 16, 3, 1, B ? wr[1] : '#c9946a'); R(g, bx + 1, fl - 11, D.bed.w - 1, 1, '#d9cfe8'); }   // giường mới: đầu giường cao, nệm dày
    else R(g, bx, fl - 13, 2, 8, wood);                          // đầu giường
    R(g, bx + 1, fl - 10, D.bed.w - 1, 3, '#ece6d8'); R(g, bx + 1, fl - 10, D.bed.w - 1, 1, '#f8f4ea');   // nệm
    R(g, bx + 2, fl - 12, 6, 3, '#ffffff'); R(g, bx + 2, fl - 10, 6, 1, '#d9d2c2');                     // gối
    if (!t || !(P() && P().sleeping(t.id))) {                    // mền gấp ở cuối giường
      R(g, bx + D.bed.w - 8, fl - 12, 7, 3, sheet[2]); R(g, bx + D.bed.w - 8, fl - 12, 7, 1, sheet[1]);
    }
  }

  // Đồ trong phòng theo kiểu người thuê. Thêm kiểu mới: thêm một hàm ở đây.
  const DECOR = {
    shipper(g, r, t) {
      const x = r.x + r.w - 17, fl = r.bottom;
      R(g, x, fl - 14, 12, 11, '#d9883e'); R(g, x, fl - 14, 12, 2, '#efa65e'); R(g, x + 11, fl - 12, 1, 9, '#b0652a');   // thùng giao hàng
      R(g, x + 3, fl - 10, 6, 3, '#f4f1ea');
      if (!(P() && P().isOut(t.id))) {                           // mũ bảo hiểm treo tường khi anh ở nhà
        const c = ramp(t.look.acc || '#f2b705');
        R(g, r.x + r.w - 9, r.top + 14, 1, 2, '#5b4636');
        R(g, r.x + r.w - 12, r.top + 16, 7, 3, c[2]); R(g, r.x + r.w - 11, r.top + 15, 5, 1, c[1]); R(g, r.x + r.w - 13, r.top + 19, 9, 1, c[3]);
      }
    },
    'huu-tri'(g, r) {
      const x = r.x, fl = r.bottom, top = r.top;
      R(g, x + r.w - 17, top + 6, 12, 2, '#a8362f'); R(g, x + r.w - 16, top + 8, 10, 1, '#7a241f');   // bàn thờ nhỏ
      R(g, x + r.w - 14, top + 2, 4, 4, '#e8d9b0'); R(g, x + r.w - 9, top + 4, 2, 2, '#c9a24a');
      R(g, x + 30, fl - 8, 15, 2, '#8a5a3c'); R(g, x + 31, fl - 6, 1, 3, '#6b4430'); R(g, x + 43, fl - 6, 1, 3, '#6b4430');   // bàn trà
      R(g, x + 33, fl - 11, 4, 3, '#e9e2cf'); R(g, x + 37, fl - 10, 1, 1, '#e9e2cf'); R(g, x + 39, fl - 10, 2, 2, '#e9e2cf');   // ấm, chén
      R(g, x + 41, fl - 13, 4, 5, '#5a4f4a'); R(g, x + 42, fl - 12, 2, 1, '#c9c2b0');                                         // radio
      R(g, x + r.w - 9, fl - 7, 5, 4, '#b0563c'); R(g, x + r.w - 10, fl - 12, 7, 5, '#5f9e58'); R(g, x + r.w - 8, fl - 14, 3, 2, '#77b86e');   // chậu cây
    },
    chung(g, r) {
      const x = r.x + r.w - 14, fl = r.bottom;
      R(g, x, fl - 9, 10, 2, '#8a5a3c'); R(g, x + 1, fl - 7, 1, 4, '#6b4430'); R(g, x + 8, fl - 7, 1, 4, '#6b4430');
    },
  };

  // ---------- Mái tôn, diềm, bồn nước, ăng-ten ----------
  // Biển số phòng trên một dải diềm (y: mép trên của biển)
  function plates(g, floor, y) {
    g.font = '6px ' + TEXT; g.textAlign = 'center';
    for (const r of DTC.House.builtLayouts()) {
      if (r.floor !== floor) continue;
      const cx = r.x + r.w / 2, txt = r.apt ? DTC.Apts.short(r.id) : r.id, w = r.apt ? 20 : 12;   // căn hộ: biển vàng 'P6–7'
      R(g, cx - w / 2, y, w, 5, r.apt ? '#8a6a2a' : '#2f4f6a');
      g.fillStyle = r.apt ? '#ffe9a8' : '#ffffff'; g.fillText(txt, cx, y + 5);
    }
  }

  // Bồn nước inox + ăng-ten, đặt trên mặt mái có mép trên ở y
  function tankAndAntenna(g, y) {
    const tx = last.x + 14, ty = y - 15;
    R(g, tx + 2, ty + 12, 1, 3, '#6b6f78'); R(g, tx + 21, ty + 12, 1, 3, '#6b6f78');
    R(g, tx, ty, 24, 12, '#c9d1d8'); R(g, tx + 1, ty - 1, 22, 1, '#c9d1d8'); R(g, tx + 1, ty + 12, 22, 1, '#9aa5ae');
    R(g, tx + 1, ty + 1, 22, 2, '#eef2f5'); R(g, tx, ty + 8, 24, 4, '#a9b4bd');
    R(g, tx + 6, ty - 1, 1, 14, '#8d98a2'); R(g, tx + 17, ty - 1, 1, 14, '#8d98a2');
    const ax = D.rooms[1].x + 28;
    R(g, ax, y - 18, 1, 18, '#5b5f68'); R(g, ax - 6, y - 16, 13, 1, '#5b5f68'); R(g, ax - 4, y - 12, 9, 1, '#5b5f68'); R(g, ax - 2, y - 8, 5, 1, '#5b5f68');
  }

  // Mái: chỉ tầng trệt thì mái tôn như V1. Có tầng trên: mái tầng dưới thành hành lang ban công (vẽ ở walkways),
  // trên cùng là sân thượng có lan can gạch, bồn nước, dây phơi đồ.
  function roof(g) {
    const top = DTC.House.topFloor(), F = D.floors[top], x0 = X0 - 6, w = X1 - X0 + 12;
    const fascia = F.ceilY - 7, roofY = F.ceilY - 16;
    if (top === 0) {
      for (let x = x0; x < x0 + w; x++) {
        const c = Math.floor((x - x0) / 2) % 2 ? '#93a6b0' : '#adbfc7';
        R(g, x, roofY, 1, fascia - roofY, hash(Math.floor(x / 2)) > 0.9 ? '#b0703f' : c);
      }
      R(g, x0, roofY, w, 1, '#c9d6dc');
    } else {
      // Sân thượng: sàn, lan can gạch hoa gió, dây phơi quần áo (dời từ sân phơi lên)
      if (!part('parapet', g, x0, w, roofY - 7, fascia)) {
        R(g, x0, fascia - 3, w, 3, '#b8ad98');
        R(g, x0, roofY - 6, w, fascia - roofY + 3, '#d8cdb5'); R(g, x0, roofY - 7, w, 1, '#a89a80');
        for (let x = x0 + 3; x < x0 + w - 6; x += 9) R(g, x, roofY - 3, 6, 3, '#c2b496');
      }
      clothesline(g, X0 + 6, X0 + 120, roofY - 26, roofY - 6);
      R(g, X0 + 150, roofY - 11, 5, 5, '#b0563c'); R(g, X0 + 149, roofY - 16, 7, 5, '#5f9e58');
    }
    if (!part('fascia', g, x0, fascia, w, F.ceilY - fascia, true)) { R(g, x0, fascia, w, F.ceilY - fascia, '#e9dcc0'); R(g, x0, F.ceilY - 1, w, 1, '#b8a888'); }
    plates(g, top, fascia + 1);
    tankAndAntenna(g, top === 0 ? roofY : roofY - 6);
  }

  // Hành lang ban công của các tầng trên (đúng chỗ mái tầng dưới): nền gạch, mép diềm có biển số phòng tầng dưới
  function walkways(g) {
    for (let f = 1; f <= DTC.House.topFloor(); f++) {
      const F = D.floors[f], below = D.floors[f - 1], [wx0, wx1] = F.walkX;
      if (!part('corridor', g, wx0, wx1, F.floorY, below.ceilY - 7 - F.floorY, false)) {
        R(g, wx0, F.floorY, wx1 - wx0, below.ceilY - F.floorY, '#cdbb9f');
        for (let x = wx0; x < wx1; x += 8) { R(g, x, F.floorY, 1, 10, '#b7a487'); if ((x / 8) % 2) R(g, x + 1, F.floorY + 1, 7, 5, '#d4c3a8'); }
      }
      if (!part('fascia', g, wx0, below.ceilY - 7, wx1 - wx0, 7, false)) { R(g, wx0, below.ceilY - 7, wx1 - wx0, 7, '#e9dcc0'); R(g, wx0, below.ceilY - 1, wx1 - wx0, 1, '#b8a888'); }
      plates(g, f - 1, below.ceilY - 6);
      R(g, wx1 - 2, below.ceilY - 2, 3, D.groundY - below.ceilY + 2, look('post', '#9aa3ad'));   // cột đỡ ban công trên sân phơi
    }
  }

  // Lan can ban công: vẽ trước người (che bớt chân) — lớp 22
  function railings(g) {
    for (let f = 1; f <= DTC.House.topFloor(); f++) {
      const F = D.floors[f], [wx0, wx1] = F.walkX, y0 = F.walk - 7;
      if (part('rail', g, wx0, wx1, y0, F.walk + 1)) continue;
      R(g, wx0, y0, wx1 - wx0, 1, '#6b6f78'); R(g, wx0, F.walk + 1, wx1 - wx0, 1, '#6b6f78');
      for (let x = wx0; x < wx1; x += 4) R(g, x, y0, 1, 8, '#7f8894');
    }
  }

  // Cầu thang sắt ngoài đầu sân phơi
  function stairs(g) {
    const [cBody, cStep, cRail] = look('stairs', ['#5b5f68', '#9aa3ad', '#4b4f5a']);
    for (const st of D.stairs) {
      if (!DTC.House.floorBuilt(st.to)) continue;
      const a = { x: st.x0, y: D.floors[st.from].walk }, b = { x: st.x1, y: D.floors[st.to].walk };
      const n = Math.abs(a.y - b.y);
      for (let k = 0; k <= n; k++) {                                       // thân thang chéo
        const x = Math.round(a.x + (b.x - a.x) * k / n), y = a.y - k;
        R(g, x - 2, y, 6, 1, cBody);
        if (k % 4 === 0) R(g, x - 3, y, 8, 1, cStep);                         // bậc
      }
      for (let k = 0; k <= n; k += 2) {                                    // tay vịn
        const x = Math.round(a.x + (b.x - a.x) * k / n) + 4, y = a.y - k - 9;
        R(g, x, y, 1, 1, cRail);
      }
      R(g, a.x + 3, a.y - 9, 1, 9, cRail); R(g, b.x + 3, b.y - 9, 1, 9, cRail);
      R(g, b.x - 4, b.y, 12, 2, cStep);                                    // chiếu nghỉ
    }
  }

  // Thang sắt sát vách phải phòng trong cùng: từ ban công tầng có thang leo lên sân thượng (chỉ khi có tầng 3)
  function roofLadder(g) {
    const L = D.roofLadder;
    if (!L || !DTC.House.floorBuilt(L.from) || DTC.House.topFloor() !== L.from) return;
    const y0 = DTC.House.roofTop() - 6, y1 = D.floors[L.from].walk;
    R(g, L.x - 3, y0 - 6, 1, y1 - y0 + 6, '#4b4f5a'); R(g, L.x + 3, y0 - 6, 1, y1 - y0 + 6, '#4b4f5a');   // hai thanh dọc (nhô lên khỏi mái để vịn)
    for (let y = y0 - 4; y < y1; y += 4) R(g, L.x - 2, y, 5, 1, '#9aa3ad');                               // bậc
  }

  // Dây phơi giữa hai cột (x1..x2), dây ở y = ly, chân cột ở y = foot
  function clothesline(g, p1, p2, ly, foot) {
    R(g, p1, ly, 2, foot - ly, '#6b5a4a'); R(g, p2, ly, 2, foot - ly, '#6b5a4a');
    for (let x = p1; x < p2; x++) { const u = (x - p1) / (p2 - p1); R(g, x, ly + Math.round(5 * u * (1 - u)), 1, 1, '#5b4636'); }
    const cols = DTC.Tenants.list().flatMap(t => t.look ? [t.look.topColor, t.look.bottomColor] : []).concat(['#f4f1ea', '#7fc8f8']);
    cols.forEach((c, k) => {
      const x = p1 + 5 + k * 8; if (x > p2 - 6) return;
      const u = (x - p1) / (p2 - p1), y = ly + 1 + Math.round(5 * u * (1 - u)), cr = ramp(c);
      if (k % 2) { R(g, x, y, 5, 8, cr[2]); R(g, x + 2, y + 4, 1, 4, cr[3]); R(g, x, y, 5, 1, cr[1]); }   // quần
      else { R(g, x - 1, y, 7, 3, cr[2]); R(g, x, y + 3, 5, 5, cr[2]); R(g, x, y, 5, 1, cr[1]); R(g, x + 4, y + 3, 1, 5, cr[3]); }   // áo
    });
  }

  // Giàn giáo khi đang thi công tầng mới
  function scaffold(g) {
    const c = DTC.state.construction;
    if (!c || c.stage !== 'thiCong') return;
    const fl = D.builds[c.key].floor || 1, F = D.floors[fl], x0 = X0 - 4, x1 = X1 + 4, y0 = F.ceilY - 20, y1 = D.floors[fl - 1].ceilY - 7;
    g.fillStyle = 'rgba(80, 150, 90, 0.35)'; g.fillRect(x0, y0, x1 - x0, y1 - y0);   // lưới xanh
    for (let x = x0; x <= x1; x += 16) R(g, x, y0 - 4, 1, y1 - y0 + 4, '#8a7a5a');
    for (let y = y0; y <= y1; y += 12) R(g, x0, y, x1 - x0, 1, '#8a7a5a');
    R(g, x0 + 90, y0 + 14, 70, 13, '#e5c04a'); R(g, x0 + 91, y0 + 15, 68, 11, '#ffd166');
    g.save();
    g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#3a2a22';
    g.fillText(fl > 1 ? 'ĐANG XÂY TẦNG ' + (fl + 1) : 'ĐANG THI CÔNG', x0 + 125, y0 + 22.5);
    g.restore();
    const t = performance.now() / 1000;
    g.fillStyle = 'rgba(200, 190, 170, 0.6)';
    for (let k = 0; k < 8; k++) g.fillRect(Math.round(x0 + hash(k) * (x1 - x0)), Math.round(y1 - ((t * 6 + k * 9) % 30)), 2, 2);   // bụi
  }
  // ---------- Vách ngăn giữa các phòng ----------
  function walls(g) {
    for (const r of DTC.House.builtLayouts()) {
      if (part('pillar', g, r, r.x + r.w === X1)) continue;
      R(g, r.x - 1, r.top, 3, r.bottom - r.top, '#cdb592'); R(g, r.x + 1, r.top, 1, r.bottom - r.top, '#b39a76');
      if (r.x + r.w === X1) R(g, X1 - 2, r.top, 3, r.bottom - r.top, '#cdb592');
    }
  }

  // ---------- Cổng ----------
  // Chia tên dãy trọ thành 2 dòng gần bằng nhau ('DÃY TRỌ CÔ BA' → 'DÃY TRỌ' / 'CÔ BA')
  function signLines(text) {
    const w = text.split(' ');
    if (w.length < 2) return [text, ''];
    let best = 1, diff = 1e9;
    for (let i = 1; i < w.length; i++) {
      const d = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length);
      if (d < diff) { diff = d; best = i; }
    }
    return [w.slice(0, best).join(' '), w.slice(best).join(' ')];
  }
  function gate(g) {
    const G = gateBox(), y0 = D.ceilY - 12;
    if (G.cut) cutMark(g, G, y0);
    const gl = look('gate', { pillar: ['#dccaa8', '#b8a684', '#c4b08c'], sign: ['#2f6e5a', '#4f9a80', '#1f4f40', '#ffd166'], bar: '#4b4f5a' });
    for (const px of [G.x, G.x + G.w - 5]) {
      if (part('gatePillar', g, px, y0, D.groundY)) continue;
      R(g, px, y0, 5, D.groundY - y0, gl.pillar[0]); R(g, px + 4, y0, 1, D.groundY - y0, gl.pillar[1]); R(g, px - 1, y0 - 2, 7, 2, gl.pillar[2]);
    }
    // Bảng hiệu: tên dãy trọ (đổi trong bảng Quản lý), chia 2 dòng; dài quá thì bảng rộng ra hai bên, chữ nhỏ lại
    const [l1, l2] = signLines((away() ? DTC.BranchScene.sign : DTC.Profile.house).toUpperCase());
    g.font = '6px ' + TEXT;
    const tw = Math.max(g.measureText(l1).width, g.measureText(l2).width), fs = tw > 40 ? 5 : 6;
    const sw = Math.max(G.w - 10, Math.min(52, Math.ceil(tw * fs / 6) + 4)), sx = G.x + G.w / 2 - sw / 2;
    R(g, sx, y0, sw, 13, gl.sign[0]); R(g, sx, y0, sw, 1, gl.sign[1]); R(g, sx, y0 + 12, sw, 1, gl.sign[2]);
    g.font = fs + 'px ' + TEXT; g.textAlign = 'center'; g.fillStyle = gl.sign[3];
    g.fillText(l1, G.x + G.w / 2, y0 + 6); g.fillText(l2, G.x + G.w / 2, y0 + 11.5);
    const bar = gl.bar, top = D.ceilY + 4, bot = D.groundY - 1;
    if (part('gateDoor', g, G, top, bot, DTC.Scene.gateOpen)) { /* khu đó vẽ cánh cổng riêng */ }
    else if (DTC.Scene.gateOpen) {                                     // cổng mở: cánh cổng xếp gọn bên phải
      for (let x = G.x + G.w - 10; x < G.x + G.w - 5; x += 2) R(g, x, top, 1, bot - top, bar);
      R(g, G.x + G.w - 10, top, 5, 1, bar); R(g, G.x + G.w - 10, bot - 1, 5, 1, bar);
    } else {
      for (let x = G.x + 6; x < G.x + G.w - 5; x += 3) R(g, x, top, 1, bot - top, bar);
      R(g, G.x + 5, top, G.w - 10, 1, bar); R(g, G.x + 5, (top + bot) >> 1, G.w - 10, 1, bar); R(g, G.x + 5, bot - 1, G.w - 10, 1, bar);
    }
    R(g, G.x + 1, y0 - 6, 3, 3, '#3c3a48'); R(g, G.x + 1, y0 - 3, 3, 1, dark() > 0.4 ? '#ffe9a0' : '#cfcab8');   // đèn cổng
  }

  // Mở rộng đường: cột mốc lộ giới sơn đỏ trắng chỗ trụ cũ, vết tường cũ trên vách nhà kế, trụ mới tô vữa còn mới
  function cutMark(g, G, y0) {
    const ox = D.gate.x, bot = D.groundY;
    R(g, ox, y0 - 2, 2, bot - y0 - 6, 'rgba(120, 100, 80, 0.25)');                 // vết trụ cũ còn trên vách
    R(g, ox + 1, bot - 9, 3, 8, '#e8e4dc'); R(g, ox + 1, bot - 9, 3, 2, '#c8362b'); R(g, ox + 1, bot - 5, 3, 1, '#c8362b');   // cột mốc
    R(g, ox + 3, bot - 9, 1, 8, '#b9b4aa'); R(g, ox, bot - 1, 5, 1, '#7d776c');
    R(g, G.x, bot - 3, 5, 2, '#9a9284');                                             // vữa còn vương chân trụ mới
  }

  // ---------- Sân phơi ----------
  function yard(g) {
    const Y = D.yard, x1 = Y.x + Y.w, top = D.ceilY + 12;
    if (part('yard', g, Y, top)) return;
    R(g, Y.x, top, Y.w, D.floorY - top, '#d3c6ab'); R(g, Y.x, top - 2, Y.w, 2, '#a89a80');
    for (let x = Y.x + 6; x < x1; x += 10) R(g, x, top + 4, 6, 3, '#c2b496');   // gạch hoa gió
    if (!DTC.House.floorBuilt(1)) clothesline(g, Y.x + 5, x1 - 5, D.ceilY + 4, D.feet.corridor);   // có tầng 2: dây phơi lên sân thượng
    R(g, Y.x + 34, D.feet.corridor - 7, 9, 7, '#8a4a2e'); R(g, Y.x + 35, D.feet.corridor - 9, 7, 2, '#a8603f'); R(g, Y.x + 36, D.feet.corridor - 8, 5, 1, '#2f3a4f');   // lu nước
    R(g, Y.x + 12, D.feet.corridor - 3, 9, 3, '#d94c3d'); R(g, Y.x + 12, D.feet.corridor - 3, 9, 1, '#f07a6a');   // thau nhựa
    R(g, Y.x + 25, D.feet.corridor - 5, 4, 4, '#b0563c'); R(g, Y.x + 24, D.feet.corridor - 11, 6, 6, '#5f9e58'); R(g, Y.x + 26, D.feet.corridor - 13, 2, 2, '#77b86e');   // chậu cây
  }

  // ----- V2 Bước 4: dấu vết người đặc biệt (js/systems/specials.js) -----
  // Tranh tường anh Khoa vẽ trên vách sân phơi: trời, mặt trời, đồi, con hẻm, hoa
  function mural(g) {
    if (!(DTC.state.specials && DTC.state.specials.mural)) return;
    const x = D.yard.x + 3, y = D.ceilY + 20, w = D.yard.w - 6, h = 20;
    R(g, x - 1, y - 1, w + 2, h + 2, '#5b4636');
    R(g, x, y, w, 8, '#7fc8f8'); R(g, x, y + 8, w, 4, '#b8e0f8');
    R(g, x + w - 11, y + 2, 5, 5, '#ffd166'); R(g, x + w - 10, y + 1, 3, 7, '#ffd166'); R(g, x + w - 12, y + 3, 7, 3, '#ffd166');
    R(g, x, y + 10, 18, 10, '#6cc08b'); R(g, x + 3, y + 8, 12, 2, '#6cc08b'); R(g, x + 16, y + 12, 22, 8, '#4f9e6a'); R(g, x + 19, y + 10, 15, 2, '#4f9e6a');
    R(g, x + 30, y + 9, 8, 7, '#f28bc0'); R(g, x + 29, y + 7, 10, 2, '#e5534b'); R(g, x + 33, y + 12, 2, 4, '#5b4636');   // nhà nhỏ
    R(g, x + 38, y + 14, w - 38, 6, '#e8c48a');
    for (let k = 0; k < w; k += 6) { R(g, x + k + 1, y + 17, 2, 2, ['#e5534b', '#f2b705', '#f4f1ea', '#9b7fe0'][(k / 6) % 4]); }
  }
  // Ve chai của ông Năm: dồn góc sân phơi, hoặc bừa trước phòng
  function junk(g) {
    const j = DTC.Specials.junk();
    if (!j) return;
    let x, y;
    if (j.at === 'yard') { x = D.yard.x + D.yard.w - 14; y = D.feet.corridor; }
    else { const l = DTC.House.layout(j.room); x = l.x + l.w - 20; y = l.walk; }
    R(g, x, y - 7, 9, 7, '#c79a5b'); R(g, x, y - 7, 9, 1, '#e0b878'); R(g, x + 3, y - 7, 3, 7, '#a87d45');   // thùng giấy
    R(g, x + 2, y - 12, 7, 5, '#b8895a'); R(g, x + 2, y - 12, 7, 1, '#d6a86e');
    R(g, x + 10, y - 6, 2, 6, '#7fc8f8'); R(g, x + 10, y - 7, 2, 1, '#3d6fa8'); R(g, x + 12, y - 5, 2, 5, '#6cc08b'); R(g, x + 13, y - 6, 1, 1, '#2f7a4c');   // chai nhựa
    R(g, x - 4, y - 9, 4, 4, '#8a8f99'); R(g, x - 3, y - 8, 2, 2, '#c9c6cf'); R(g, x - 3, y - 5, 1, 5, '#5b4636');   // quạt hư
  }

  // ================= Các lớp =================
  DTC.Render.layer('troi', 0, (g, v) => { sky(g, v); city(g, v); wires(g, v); });
  DTC.Render.layer('nha', 10, (g, v) => {
    ground(g, v);
    lots(g, v);
    DTC.House.builtLayouts().forEach(r => room(g, r, D.rooms.findIndex(x => x.id === r.id)));
    walls(g); walkways(g); roof(g);
    DTC.House.builtLayouts().forEach(r => DTC.Art.roofItems(g, r, DTC.House.get(r.id)));   // đồ trên mái
    gate(g); yard(g); mural(g); stairs(g); roofLadder(g); DTC.Art.shared(g, performance.now() / 1000); junk(g);
  });
  DTC.Render.layer('lan-can', 22, railings);                 // lan can ban công che bớt chân người tầng trên
  DTC.Render.layer('gian-giao', 23, scaffold);
  DTC.Render.layer('den-san-thuong', 45.6, g => DTC.Art.roofLights(g, performance.now() / 1000));   // dây đèn sân thượng tầng 3 sáng ban đêm

  DTC.Render.layer('chon', 15, g => {
    const r = DTC.Scene.selected && DTC.House.layout(DTC.Scene.selected);
    if (!r) return;
    const c = '#fff4a8', h = r.bottom - r.top;
    R(g, r.x, r.top, r.w, 1, c); R(g, r.x, r.bottom - 1, r.w, 1, c); R(g, r.x, r.top, 1, h, c); R(g, r.x + r.w - 1, r.top, 1, h, c);
  });
  // ----- Lớp 36: mưa (trời xám, hạt mưa xiên) · lớp 37: đèn lồng khi có tiệc -----
  DTC.Render.layer('mua', 36, (g, v) => {
    if (!DTC.Weather.raining) return;
    g.fillStyle = 'rgba(70, 80, 100, 0.18)';
    g.fillRect(v.left, -v.oy, v.W, v.H);
    const t = performance.now() / 1000, H = v.H;
    g.fillStyle = 'rgba(190, 215, 235, 0.55)';
    for (let i = 0; i < 90; i++) {
      const sx = hash(i) * (v.W + 40), sp = 120 + hash(i + 50) * 60;
      const y = ((hash(i + 9) * H + t * sp) % H) - v.oy;
      const x = v.left + ((sx - (y + v.oy) * 0.35) % (v.W + 40) + v.W + 40) % (v.W + 40) - 20;
      g.fillRect(Math.round(x), Math.round(y), 1, 3);
    }
  });
  DTC.Render.layer('tiec', 46, g => {
    if (DTC.state.partyM !== DTC.state.time.m) return;
    const t = performance.now() / 1000;
    for (let x = X0, k = 0; x <= X1; x += 20, k++) {
      const y = D.ceilY + 2 + Math.round(Math.sin(t * 2 + k) * 1);
      R(g, x, D.ceilY - 1, 1, 3, '#5b4636');
      R(g, x - 3, y + 2, 7, 6, '#e5392b'); R(g, x - 2, y + 1, 5, 8, '#e5392b'); R(g, x - 1, y + 3, 1, 3, '#ff8a70');
      R(g, x - 2, y + 1, 5, 1, '#c9a24a'); R(g, x - 2, y + 8, 5, 1, '#c9a24a'); R(g, x, y + 9, 1, 2, '#ffd166');
    }
  });

  DTC.Render.layer('dem', 40, (g, v) => {
    const d = DTC.Clock.darkness();
    if (d <= 0) return;
    g.fillStyle = 'rgba(16, 20, 48, ' + d + ')';
    g.fillRect(v.left, -v.oy, v.W, v.H);
  });
  DTC.Render.layer('den', 45, g => {
    const d = dark();
    if (d <= 0.15) return;
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (const r of DTC.House.builtLayouts()) {
      if (!(P() && P().lampOn(r.id))) continue;
      g.fillStyle = 'rgba(120, 85, 30, ' + 0.5 * d + ')';
      g.fillRect(r.x + 2, r.top, r.w - 3, r.bottom - r.top);
      g.fillStyle = 'rgba(90, 60, 20, ' + 0.35 * d + ')';
      g.fillRect(r.x + 8, r.bottom, r.w - 16, 6);
    }
    if (DTC.Upkeep.sharedLevel('cay-xanh') >= 2) {               // dây đèn hành lang sáng ban đêm
      g.fillStyle = 'rgba(120, 90, 30, ' + 0.35 * d + ')';
      for (let x = X0 - 4; x < X1 + 4; x += 6) g.fillRect(x - 1, D.ceilY - 4, 4, 4);
    }
    const gx = gateBox().x + 2, gy = D.ceilY - 15;               // quầng đèn cổng
    for (let k = 3; k >= 1; k--) { g.fillStyle = 'rgba(110, 90, 40, ' + 0.18 * d + ')'; g.fillRect(gx - k * 5, gy - k * 3, k * 10 + 1, k * 9); }
    g.restore();
  });

  DTC.module('SceneFonts', {
    init() { if (document.fonts) document.fonts.load('6px "VT323"'); },
  });
})();
