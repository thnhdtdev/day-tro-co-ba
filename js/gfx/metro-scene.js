// Tuyến metro trên cảnh dãy trọ (Chương 3, KICH-BAN-CHUONG-3.md mục "Tuyến metro trên cảnh"). Chỉ để nhìn, không bấm được.
//   - Cầu cạn chạy ngang phía sau dãy nhà, cao hơn mái nhà 2 tầng; vẽ ở lớp nền (sau trời, trước nhà) nên nhà cao lên thì che bớt.
//   - Theo BigEvents.metroStage(): 1 cần cẩu + vài trụ mới đổ · 2 đủ trụ, tối có đèn cam · 3 dầm cầu, công nhân trên dầm
//     · 4 cầu xong (lan can, ray, cột điện kéo dây), dỡ cần cẩu · 5 chạy thử (chậm, không người, kính tối)
//     · 6 chạy thật: tàu 3 toa theo lịch (data/events.js metro.trains), tối sáng đèn, tiếng tàu, người ở ban công ngước nhìn.
//   - Mùa thi công (BigEvents.metroWork): rào tôn đầu hẻm có bảng, bụi bay ngang hẻm ban ngày, đèn công trường cam nhấp nháy
//     ban đêm, công nhân mũ vàng đi ngang hẻm (ghé tiệm tạp hoá: shop-scene.js dùng workerLook), tiếng khoan lâu lâu một lần.
// Lớp vẽ: 0.5 cầu cạn + cần cẩu (nền) · 21.2 công nhân ngoài hẻm · 33 rào đầu hẻm · 37 bụi · 45.7 đèn ban đêm
(function () {
  const H = DTC.data.house;
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const hash = n => { const x = Math.sin(n * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const rgb = a => 'rgb(' + a.join(',') + ')';
  const TEXT = '"VT323", monospace';
  const rnd = Math.random, rr = (a, b) => a + rnd() * (b - a);

  // Kích thước cầu cạn (toạ độ cảnh)
  const DECK = 14, GIRDER = 6, CAP = 4;          // mặt cầu ở y 14, dầm dày 6, đầu trụ dày 4
  const STEP = 72, PX0 = -216;                   // trụ cách đều, trụ đầu tiên ở x −216
  const PW = 8;                                  // bề ngang thân trụ
  const CRANE_X = 352;                           // cần cẩu đứng sau khoảng trống giữa sân phơi và nhà chú Bảy
  const pillars = () => { const out = []; for (let x = PX0; x <= 680; x += STEP) out.push(x); return out; };
  const stage = () => (DTC.state && DTC.BigEvents ? DTC.BigEvents.metroStage() : 0);
  const work = () => !!(DTC.state && DTC.BigEvents && DTC.BigEvents.metroWork);
  const dark = () => DTC.Clock.night;
  const hour = () => DTC.Clock.hour;
  // Nhà cao tới đâu (đèn trên cầu nằm sau nhà thì đừng vẽ đè lên nhà)
  const hidden = (x, y) => x > -2 && x < H.world.W + 2 && y > DTC.House.roofTop() - 4;

  // Màu bê tông: hơi mờ theo xa, tối dần theo đêm
  function tone(base) {
    const d = dark(), haze = mix([196, 230, 240], [42, 50, 88], d);
    return rgb(mix(mix(base, haze, 0.18), [20, 24, 48], d * 0.55));
  }
  const C = () => ({ hi: tone([214, 209, 200]), mid: tone([184, 178, 170]), lo: tone([150, 144, 138]), dk: tone([112, 106, 102]),
    rust: tone([150, 92, 60]), steel: tone([92, 98, 110]), yel: tone([242, 183, 5]), yelD: tone([190, 135, 0]) });

  // ---------- Cầu cạn ----------
  // Trụ: đã đổ tới đâu (1 = xong). Giai đoạn 1 chỉ vài trụ gần cần cẩu, đang đổ dở
  function pillarDone(x, st) {
    if (st >= 2) return 1;
    const near = Math.abs(x - CRANE_X) < STEP * 1.6;
    return near ? 0.45 + hash(x) * 0.35 : 0;
  }
  function pillar(g, x, k, c, st) {
    const base = H.groundY, top = DECK + GIRDER + CAP, h = Math.round((base - top) * k), y = base - h;
    R(g, x, y, PW, h, c.mid); R(g, x, y, 2, h, c.hi); R(g, x + PW - 2, y, 2, h, c.lo);
    for (let yy = y + 10; yy < base; yy += 22) R(g, x, yy, PW, 1, c.lo);           // ron cốp pha
    if (k < 1 || (st === 2 && hash(x + 3) > 0.6)) {                                // đang đổ: thép chờ ló lên, giàn thép quanh đầu trụ
      for (let i = 0; i < 4; i++) R(g, x + 1 + i * 2, y - 6, 1, 6, c.rust);
      R(g, x - 3, y + 2, PW + 6, 1, c.steel); R(g, x - 3, y + 8, PW + 6, 1, c.steel);
      R(g, x - 3, y + 2, 1, 14, c.steel); R(g, x + PW + 2, y + 2, 1, 14, c.steel);
      return;
    }
    R(g, x - 4, top - CAP, PW + 8, CAP, c.mid); R(g, x - 4, top - CAP, PW + 8, 1, c.hi); R(g, x - 4, top - 1, PW + 8, 1, c.dk);   // đầu trụ
  }
  // Nhịp cầu giữa hai trụ: giai đoạn 3 thiếu vài nhịp (chưa lao dầm)
  const spanUp = (x, st) => st >= 4 || (st === 3 && hash(x * 0.37) > 0.28);
  function span(g, x0, x1, c, st) {
    R(g, x0, DECK, x1 - x0, GIRDER, c.mid); R(g, x0, DECK, x1 - x0, 1, c.hi); R(g, x0, DECK + GIRDER - 1, x1 - x0, 1, c.dk);
    R(g, x0, DECK + 2, x1 - x0, 1, c.lo);
    if (st >= 4) R(g, x0, DECK - 1, x1 - x0, 1, c.dk);                                // ray
  }
  function parapet(g, v, c) {                      // lan can bê tông (vẽ sau tàu: che chân tàu)
    const x0 = Math.floor(v.left) - 2, w = v.W + 4;
    R(g, x0, DECK - 3, w, 3, c.lo); R(g, x0, DECK - 3, w, 1, c.hi);
    for (let x = Math.floor(v.left / 9) * 9; x < v.right; x += 9) R(g, x, DECK - 3, 1, 3, c.dk);
  }
  function catenary(g, v, c) {                     // cột điện kéo dây trên cầu (cầu xong)
    for (let x = Math.floor(v.left / 36) * 36 - 36; x < v.right + 36; x += 36) {
      R(g, x, DECK - 13, 1, 10, c.steel); R(g, x - 3, DECK - 13, 7, 1, c.steel);
    }
    g.fillStyle = c.steel;
    for (let x = Math.floor(v.left); x < v.right; x++) {
      const u = (((x % 36) + 36) % 36) / 36;
      g.fillRect(x, DECK - 12 + Math.round(2 * u * (1 - u) * 2), 1, 1);
    }
  }
  // Cần cẩu tháp: cần quay chậm (vẽ dài ngắn theo góc), móc treo đung đưa
  function crane(g, c) {
    const x = CRANE_X, top = 2, t = performance.now() / 1000;
    for (let y = top + 6; y < H.groundY; y += 6) { R(g, x, y, 1, 6, c.yel); R(g, x + 5, y, 1, 6, c.yel); R(g, x + 1, y, 4, 1, c.yelD); R(g, x + 1 + (y / 6 % 2 ? 0 : 3), y + 3, 1, 1, c.yelD); }
    R(g, x - 1, top + 1, 8, 5, c.yel); R(g, x, top + 2, 6, 3, c.dk);               // cabin
    const a = Math.sin(t * 0.08) * 0.9, L = Math.round(62 * Math.cos(a)), back = Math.round(20 * Math.cos(a));
    const dir = -1;                                                                  // cần chĩa về phía dãy trọ
    const j0 = dir < 0 ? x - L : x + 6, jw = L;
    R(g, j0, top, jw, 2, c.yel); for (let i = 0; i < jw; i += 4) R(g, j0 + i, top + 2, 1, 1, c.yelD);
    R(g, dir < 0 ? x + 6 : x - back, top, back, 2, c.yel);                          // cần đối trọng
    R(g, dir < 0 ? x + 6 + back - 5 : x - back, top + 2, 5, 4, c.dk);                // đối trọng
    R(g, x + 2, top - 6, 2, 6, c.yel);                                               // đỉnh tháp
    const hx = dir < 0 ? x - Math.round(L * 0.7) : x + 6 + Math.round(L * 0.7), sw = Math.round(Math.sin(t * 0.9) * 1.5);
    const hy = top + 30 + Math.round(Math.sin(t * 0.21) * 10);
    R(g, hx, top + 2, 1, hy - top - 2, c.dk); R(g, hx - 1 + sw, hy, 3, 2, c.dk);
    if (Math.sin(t * 0.21) > 0.2) R(g, hx - 5 + sw, hy + 2, 11, 3, c.lo);           // bó thép đang kéo lên
  }
  function bridge(g, v) {
    const st = stage();
    if (!st) return;
    const c = C(), P = pillars();
    if (st <= 3) crane(g, c);
    for (let i = 0; i < P.length - 1; i++) if (st >= 3 && spanUp(P[i], st)) span(g, P[i] + PW / 2, P[i + 1] + PW / 2, c, st);
    for (const x of P) { const k = pillarDone(x, st); if (k > 0) pillar(g, x, k, c, st); }
    if (st >= 5) for (const tr of trains) drawTrain(g, v, tr);
    if (st >= 4) { parapet(g, v, c); catenary(g, v, c); }
    if (st === 3) {                                                                  // công nhân nhỏ xíu đi trên dầm
      const t = performance.now() / 1000;
      for (let i = 0; i < 5; i++) {
        const x0 = P[2 + i * 2] + 10;
        if (!spanUp(P[2 + i * 2], st)) continue;
        const x = x0 + Math.round((Math.sin(t * 0.25 + i * 2.1) * 0.5 + 0.5) * 48);
        R(g, x, DECK - 4, 2, 4, tone([232, 121, 43])); R(g, x, DECK - 5, 2, 1, c.yel);
      }
    }
  }

  // ---------- Mùa thi công: rào đầu hẻm, bụi, đèn ----------
  const FENCE = { x: -194, w: 84, y: H.groundY + 6 };   // rào tôn sọc xanh trắng ở mép trước hẻm, đầu hẻm (bên trái)
  function fence(g) {
    if (!work()) return;
    const f = FENCE, h = 200 - f.y, d = dark() > 0.5;
    for (let x = f.x; x < f.x + f.w; x += 4) R(g, x, f.y, 4, h, (x / 4) % 2 ? (d ? '#4f6283' : '#3d6fa8') : (d ? '#8f939e' : '#f4f1ea'));
    R(g, f.x, f.y, f.w, 1, d ? '#6f737d' : '#d5d2c8');
    const bx = f.x + 4, bw = f.w - 8, by = f.y + 2;                                 // bảng
    R(g, bx, by, bw, 12, d ? '#b9b4a8' : '#f4f1ea'); R(g, bx, by, bw, 1, '#d6302a'); R(g, bx, by + 11, bw, 1, '#d6302a');
    g.save();                                                                       // giữ cách canh chữ cho lớp vẽ sau (bong bóng thoại)
    g.textAlign = 'center'; g.textBaseline = 'top';
    g.fillStyle = d ? '#8a2420' : '#c0392b'; g.font = '7px ' + TEXT;
    g.fillText('CÔNG TRÌNH METRO', bx + bw / 2, by + 0.5);
    g.fillStyle = d ? '#2a2430' : '#3a3440'; g.font = '5px ' + TEXT;
    g.fillText('XIN LỖI VÌ SỰ BẤT TIỆN', bx + bw / 2, by + 6.2);
    g.restore();
  }
  const dust = [];
  function dustDraw(g, v) {
    const h = hour();
    if (!work() || h < 6.5 || h > 18.5 || DTC.BigEvents.flooding) { dust.length = 0; return; }
    while (dust.length < 26) dust.push({ x: rr(v.left - 30, v.right), y: rr(110, 196), s: rr(6, 16), a: rr(0.15, 0.35), w: rnd() < 0.3 ? 2 : 1 });
    for (const p of dust) {
      g.fillStyle = 'rgba(196, 164, 120, ' + p.a + ')';
      g.fillRect(Math.round(p.x), Math.round(p.y), p.w, 1);
    }
  }
  function lights(g, v) {
    const st = stage(), d = dark();
    if (!st || d < 0.35) return;
    const t = performance.now() / 1000, blink = Math.sin(t * 3) > 0;
    const dot = (x, y, c, glow) => {
      if (hidden(x, y) || x < v.left - 4 || x > v.right + 4) return;
      if (glow) { g.fillStyle = glow; g.fillRect(x - 2, y - 2, 5, 5); }
      R(g, x, y, 1, 1, c);
    };
    if (st <= 3) {                                                                  // đèn công trường cam trên đầu trụ, đèn đỏ đỉnh cần cẩu
      for (const x of pillars()) if (pillarDone(x, st) >= 1 || st >= 2) dot(x + PW / 2, DECK + GIRDER - 1, blink ? '#ffb347' : '#c96a1c', blink ? 'rgba(255,160,60,0.35)' : null);
      dot(CRANE_X + 3, -4, blink ? '#ff5a4a' : '#8a2a22', blink ? 'rgba(255,80,60,0.4)' : null);
    } else {                                                                        // cầu xong: đèn trắng dọc lan can
      for (let x = Math.floor(v.left / 36) * 36; x < v.right; x += 36) dot(x + 18, DECK - 4, '#fff4c8', 'rgba(255,244,200,0.25)');
    }
  }

  // ---------- Tàu (Bước 2): chạy thử tháng 9–10, chạy thật từ tháng 11 ----------
  // Lịch theo giờ trong game (data/events.js metro.trains), tàu chạy theo giây thật (×2 thì nhanh gấp đôi). Chiều đi xen kẽ.
  const trains = [];
  let lastH = null, trainNo = 0;
  const TD = () => DTC.data.events.metro.trains;
  const trainLen = () => TD().cars * (TD().carW + 1);
  function spawnTrain(test) {
    const b = H.bounds, dir = trainNo++ % 2 ? -1 : 1, L = trainLen(), cfg = test ? TD().test : TD().run;
    trains.push({ id: trainNo, dir, test, speed: cfg.speed, x: dir > 0 ? b.x0 - 60 : b.x1 + 60 + L, end: dir > 0 ? b.x1 + 60 + L : b.x0 - 60, seen: false, looked: false });
  }
  // Toạ độ x là mũi tàu; thân kéo dài về phía sau
  function drawTrain(g, v, tr) {
    const L = trainLen(), back = tr.dir > 0 ? tr.x - L : tr.x, CW = TD().carW;
    if (back > v.right + 4 || back + L < v.left - 4) return;
    const d = dark(), lit = d > 0.4, y = DECK - 11;
    const body = tone([244, 246, 248]), roof = tone([206, 211, 218]), stripe = tone([31, 154, 168]), stripe2 = tone([232, 121, 43]), door = tone([180, 186, 194]);
    const glass = tr.test ? tone([40, 48, 62]) : lit ? '#ffd98a' : tone([52, 70, 96]);
    for (let i = 0; i < TD().cars; i++) {
      const x = back + i * (CW + 1);
      R(g, x, y, CW, 1, roof); R(g, x, y + 1, CW, 8, body);
      R(g, x + 2, y + 2, CW - 4, 3, glass);                                         // dải cửa sổ
      R(g, x + 10, y + 1, 1, 8, door); R(g, x + 20, y + 1, 1, 8, door);              // cửa lên xuống
      R(g, x, y + 6, CW, 1, stripe); R(g, x, y + 7, CW, 1, stripe2);                 // sọc màu
      if (!tr.test && !lit) for (let k = 0; k < 4; k++) {                           // bóng người trong toa (ban ngày)
        const px = x + 3 + Math.floor(hash(tr.id * 13 + i * 7 + k) * (CW - 7));
        R(g, px, y + 3, 1, 2, tone([30, 32, 44]));
      }
      if (i < TD().cars - 1) R(g, x + CW, y + 2, 1, 6, tone([90, 94, 104]));        // nối toa
    }
    // Mũi tàu: vát góc, kính lái tối; đèn đầu trắng, đèn đuôi đỏ
    const nose = tr.dir > 0 ? back + L - 1 : back, tail = tr.dir > 0 ? back : back + L - 1, k = tr.dir > 0 ? -1 : 1;
    R(g, nose, y, 1, 2, tone([143, 203, 230])); R(g, nose + k, y, 1, 1, tone([143, 203, 230]));
    R(g, nose + k, y + 2, 1, 3, tone([30, 40, 56])); R(g, nose + 2 * k, y + 2, 1, 3, tone([30, 40, 56]));
    R(g, nose, y + 5, 1, 1, lit ? '#ffffff' : '#fff4c8');
    R(g, tail, y + 5, 1, 1, '#e5534b');
  }
  function trainLights(g, v) {                     // đèn pha + đèn đuôi ban đêm (lớp đèn, sáng hơn lớp tối)
    if (dark() < 0.4) return;
    const L = trainLen(), y = DECK - 6;
    for (const tr of trains) {
      const back = tr.dir > 0 ? tr.x - L : tr.x, nose = tr.dir > 0 ? back + L - 1 : back, tail = tr.dir > 0 ? back : back + L - 1;
      if (back > v.right || back + L < v.left || hidden(nose, y)) continue;
      g.fillStyle = 'rgba(255,250,220,0.35)'; g.fillRect(nose + (tr.dir > 0 ? 0 : -6), y - 1, 7, 3);
      R(g, nose, y, 1, 1, '#ffffff');
      if (!hidden(tail, y)) { g.fillStyle = 'rgba(255,80,60,0.35)'; g.fillRect(tail - 1, y - 1, 3, 3); R(g, tail, y, 1, 1, '#ff5a4a'); }
      if (!tr.test) for (let i = 0; i < TD().cars; i++) {                         // cửa sổ sáng hắt ra
        const x = back + i * (TD().carW + 1) + 2;
        if (!hidden(x + 10, DECK - 8)) { g.fillStyle = 'rgba(255,217,138,0.22)'; g.fillRect(x - 1, DECK - 10, TD().carW - 2, 5); }
      }
    }
  }
  function updateTrains(dt) {
    const st = stage(), h = hour();
    if (st < 5) { trains.length = 0; lastH = h; return; }
    const cfg = st === 5 ? TD().test : TD().run;
    if (lastH != null && h < lastH) lastH = 0;                 // sang ngày mới (24 giờ quay về 6 giờ): chuyến 6 giờ vẫn chạy
    if (lastH != null) for (const at of cfg.hours) if (at > lastH && at <= h) spawnTrain(st === 5);
    lastH = h;
    const v = DTC.Render.view, L = trainLen();
    for (const tr of trains.slice()) {
      tr.x += tr.dir * tr.speed * dt;
      const back = tr.dir > 0 ? tr.x - L : tr.x, onScreen = back < v.right && back + L > v.left;
      if (onScreen && !tr.seen) { tr.seen = true; if (DTC.Render.where === 'day') DTC.Sound.play('tau'); }
      if (onScreen && !tr.looked && !tr.test && Math.abs(back + L / 2 - (v.left + v.right) / 2) < v.W / 4) { tr.looked = true; lookUp(); }
      if ((tr.dir > 0 && tr.x > tr.end) || (tr.dir < 0 && tr.x < tr.end)) trains.splice(trains.indexOf(tr), 1);
    }
  }
  // Người thuê đang đứng ban công / sân thượng đôi khi ngước nhìn tàu (chỉ để vui)
  function lookUp() {
    if (rnd() > TD().lookUp || !DTC.People) return;
    const F = H.floors, top = DTC.House.roofTop();
    const up = DTC.People.actors.filter(a => !a.out && !a.visitor && !a.sleeping && !a.bubble && DTC.Tenants.get(a.id)
      && (a.y < top + 6 || F.some((f, i) => i > 0 && DTC.House.floorBuilt(i) && Math.abs(a.y - f.walk) < 2)));
    if (!up.length) return;
    const a = up[Math.floor(rnd() * up.length)];
    a.dir = 'up';
    DTC.People.say(a.id, DTC.Lines.pick(['metro'], 'nhinTau'));
  }

  // ---------- Công nhân mũ vàng đi ngang hẻm ----------
  const walkers = [];
  let nextW = 4, drillIn = 20;
  function workerLook(r = rnd) {
    const look = DTC.Looks.random('cong-nhan', r, 'nam');
    look.gear = ['mu-bao-hiem', 'khau-trang'];
    look.acc = '#f2b705';                                                           // mũ bảo hộ vàng
    look.topColor = r() < 0.6 ? '#e8792b' : '#3d6fa8';                              // áo phản quang cam / đồng phục xanh
    return look;
  }
  function update(dt) {
    if (!DTC.state) return;
    const h = hour(), b = H.bounds, wm = DTC.CONFIG.people.walkMul || 1;
    if (work() && h >= 6.5 && h < 19 && !DTC.BigEvents.flooding && (nextW -= dt) <= 0) {
      nextW = rr(9, 22);
      const left = rnd() < 0.5;
      walkers.push({ look: workerLook(), x: left ? H.outX - 10 : b.x1 + 12, y: 183 + Math.round(rr(-1, 3)), to: left ? b.x1 + 12 : H.outX - 10, speed: rr(26, 36), walkT: 0, frame: 0 });
    }
    for (const w of walkers.slice()) {
      const dx = w.to - w.x;
      w.dir = dx > 0 ? 'right' : 'left';
      w.x += Math.sign(dx) * Math.min(Math.abs(dx), w.speed * wm * dt);
      w.walkT += dt * wm; w.frame = [1, 0, 2, 0][Math.floor(w.walkT / 0.14) % 4];
      if (Math.abs(w.to - w.x) < 0.5) walkers.splice(walkers.indexOf(w), 1);
    }
    // Tiếng khoan lâu lâu một lần (ban ngày, đang xem dãy trọ)
    if (work() && h >= 7 && h < 18 && DTC.Render.where === 'day' && (drillIn -= dt) <= 0) {
      drillIn = rr(35, 70);
      DTC.Sound.play('khoan');
    }
    updateTrains(dt);
    // Bụi trôi ngang
    for (const p of dust) { p.x += p.s * dt; p.y += Math.sin(p.x * 0.05) * 0.05; if (p.x > DTC.Render.view.right + 10) { p.x = DTC.Render.view.left - rr(5, 40); p.y = rr(110, 196); } }
  }
  function drawWalkers(g) {
    const v = DTC.Render.view;
    for (const w of walkers) if (w.x > v.left - 20 && w.x < v.right + 20) DTC.Sprites.draw(g, w.look, w.x, w.y, w.dir, w.frame, 'binh');
  }

  DTC.module('Metro', {
    workerLook,
    walkers,
    init() {
      DTC.Render.layer('metro-cau', 0.5, bridge, 'ngo');                  // cả hẻm 47 (đứng ở Trọ Xanh cuối hẻm vẫn thấy cầu, tàu)
      DTC.Render.layer('metro-cong-nhan', 21.2, drawWalkers, 'hem');
      DTC.Render.layer('metro-rao', 33, fence, 'hem');
      DTC.Render.layer('metro-bui', 37, dustDraw, 'hem');
      DTC.Render.layer('metro-den', 45.7, lights, 'hem');
      DTC.Render.layer('metro-den-tau', 45.71, trainLights, 'ngo');
    },
    newGame() { walkers.length = 0; dust.length = 0; trains.length = 0; lastH = null; },
    afterLoad() { walkers.length = 0; dust.length = 0; trains.length = 0; lastH = null; },
    trains,
    spawnTrain,
    skyTop() { return stage() >= 3 ? DECK - 34 : Infinity; },   // render.js: khung nhìn kéo lên tới đây (tàu không bị thanh trên che)
    update,
  });
})();
