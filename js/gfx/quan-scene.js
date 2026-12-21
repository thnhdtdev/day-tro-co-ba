// Cảnh trong quán cơm (KICH-BAN-QUAN.md mục A3), nhìn từ trên xuống (xéo 3/4 như cảnh Vào nhà). Place 'quan' (js/gfx/render.js).
//   Bếp dọc tường sau bên trái, tủ cơm kính giữa, quầy thu ngân bên phải, bình trà đá; 4 bàn inox mỗi bàn 4 ghế nhựa; cửa ở góc phải dưới.
//   Khách (cách B: giây thật, không lưu): vào cửa → xếp hàng trước tủ cơm → mình múc (bấm khách, hoặc nút Múc hết) → ngồi bàn ăn 4–6 giây
//   (mang về / hết chỗ thì đi thẳng ra quầy) → đứng quầy chờ trả tiền (bong bóng đồng xu, bấm thu) → ra cửa. Ăn xong chỗ ngồi dơ (chén đũa),
//   bấm bàn để dọn; chỗ dơ không ai ngồi. Chờ múc lâu quá thì bỏ đi; chờ trả tiền lâu thì để tiền lại trên quầy rồi đi, bực.
//   Múc: lấy gạo + món + rau trong kho (js/systems/quan.js). Món khách thích hết thì lấy món khác; tủ trống thì khách ghé cửa nhìn rồi đi.
//   Chỉ chạy khi mình đứng trong quán (Bước 1A chưa có người làm). Ra ngoài thì khách đang có biến mất.
// Lớp vẽ (place 'quan'): 10 phòng (vẽ sẵn một lần) · 20 bàn, ghế, người (xếp theo y) · 50 bong bóng, tiền bay
(function () {
  const PLACE = 'quan';
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const rnd = Math.random;
  const rr = (a, b) => a + rnd() * (b - a);
  const pick = a => a[Math.floor(rnd() * a.length)];
  const TEXT = '"VT323", monospace';
  const Q = () => DTC.Quan.data;
  const SPEED = 36;
  const WM = () => DTC.CONFIG.people.walkMul || 1;
  const HPS = () => { const T = DTC.CONFIG.time; return (T.dayTo - T.dayFrom) / T.secPerDay; };   // giờ game mỗi giây

  // ----- Chỗ trong quán -----
  const W = 232, FLOOR_Y = 38, BOT = 178;
  const DOOR = { x: 200, y: 186 };
  const OWNER = { x: 116, y: 50 };                 // mình đứng sau tủ cơm
  const CASHIER = { x: 192, y: 50 };              // chỗ thu ngân (Bước 2)
  const QUEUE = [[122, 84], [137, 86], [152, 90], [152, 103], [152, 116], [152, 129], [152, 142], [152, 155]];
  const PAY = [[188, 84], [203, 87], [210, 100], [210, 113], [210, 126]];
  const AISLE_Y = 127, AISLE_X = 166;
  const TABLES = [[38, 104], [92, 104], [38, 146], [92, 146]].map(([x, y], i) => ({
    i, x, y,
    seats: [{ x: x - 6, y: y - 4, dir: 'down' }, { x: x + 6, y: y - 4, dir: 'down' }, { x: x - 6, y: y + 17, dir: 'up' }, { x: x + 6, y: y + 17, dir: 'up' }]
      .map(s => Object.assign(s, { who: null, dirty: false })),
  }));
  const seats = () => TABLES.flatMap(t => t.seats);

  const people = [];      // { look, x, y, path: [[x,y]…], state, t, max, seat, take, dir, frame, walkT, bubble, mood }
  const floats = [];      // { text, x, y, t, money, bad }
  const coins = [];
  let acc = 0, serveQ = 0, serveT = 0, ownerT = 0;

  const queued = () => people.filter(p => p.state === 'queue').sort((a, b) => a.slot - b.slot);
  const paying = () => people.filter(p => p.state === 'pay').sort((a, b) => a.slot - b.slot);
  const dirtySeats = () => seats().filter(s => s.dirty);
  const freeSeat = () => { const f = seats().filter(s => !s.who && !s.dirty); return f.length ? pick(f) : null; };

  // ----- Phòng (vẽ một lần) -----
  let roomCv = null;
  function drawRoom() {
    const c = document.createElement('canvas'); c.width = W; c.height = 196;
    const g = c.getContext('2d');
    R(g, 0, 0, W, 196, '#2b2228');
    // Tường sau: vữa vàng nhạt, chân tường gạch men xanh
    R(g, 4, 6, W - 8, FLOOR_Y - 6, '#e9d7a8'); R(g, 4, 6, W - 8, 2, '#f5e8c4');
    R(g, 4, FLOOR_Y - 10, W - 8, 10, '#8fc3c8'); for (let x = 4; x < W - 4; x += 6) R(g, x, FLOOR_Y - 10, 1, 10, '#79aeb3');
    R(g, 4, FLOOR_Y - 10, W - 8, 1, '#b5dde0');
    // Bảng thực đơn viết tay + tranh lịch
    R(g, 92, 10, 52, 16, '#3a4a3a'); R(g, 91, 9, 54, 1, '#8a6a4a'); R(g, 91, 26, 54, 1, '#8a6a4a');
    g.font = '7px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#f4f1ea'; g.fillText('CƠM PHẦN 30K', 118, 17);
    g.fillStyle = '#ffd166'; g.fillText('THÊM CƠM FREE', 118, 24);
    R(g, 176, 11, 14, 16, '#f4f1ea'); R(g, 176, 11, 14, 5, '#c8443a'); R(g, 178, 18, 10, 1, '#8a7a6a'); R(g, 178, 21, 8, 1, '#8a7a6a');   // lịch
    R(g, 200, 12, 18, 12, '#5a4636'); R(g, 201, 13, 16, 10, '#9ac0d8'); R(g, 202, 19, 14, 4, '#6a9a5a');                               // tranh phong cảnh
    // Sàn gạch bông cũ
    for (let y = FLOOR_Y; y < BOT; y += 8) for (let x = 4; x < W - 4; x += 8) {
      const k = ((x >> 3) + (y >> 3)) % 2;
      R(g, x, y, 8, 8, k ? '#d8cbb3' : '#cbbca2'); R(g, x + 3, y + 3, 2, 2, k ? '#b89c7a' : '#c4a983');
    }
    R(g, 4, FLOOR_Y, W - 8, 1, '#a8977c');
    // Tường bên, tường trước (cửa ở góc phải)
    R(g, 0, 6, 4, BOT, '#4a3b36'); R(g, W - 4, 6, 4, BOT, '#4a3b36');
    R(g, 0, BOT, 186, 6, '#4a3b36'); R(g, 214, BOT, W - 214, 6, '#4a3b36');
    R(g, 186, BOT, 28, 6, '#7a6a5a'); for (let x = 187; x < 214; x += 3) R(g, x, BOT + 1, 1, 5, '#5a4a3a');   // ngưỡng cửa (cửa cuốn kéo lên)
    R(g, 0, 184, W, 12, '#5d5866'); R(g, 0, 184, W, 1, '#8c8690');                                           // vỉa hè ngoài cửa
    // Bếp dọc tường sau: kệ inox, bếp gas hai lò, nồi cơm to, thớt, xoong
    R(g, 8, FLOOR_Y - 4, 68, 16, '#c9ced4'); R(g, 8, FLOOR_Y - 4, 68, 2, '#e4e8ec'); R(g, 8, FLOOR_Y + 12, 68, 6, '#9aa3ad'); R(g, 8, FLOOR_Y + 18, 68, 1, '#6d747c');
    for (const bx of [14, 30]) { R(g, bx, FLOOR_Y - 1, 12, 9, '#3a3a40'); R(g, bx + 3, FLOOR_Y + 1, 6, 5, '#5a5a62'); R(g, bx + 5, FLOOR_Y + 3, 2, 1, '#e5734b'); }
    R(g, 13, FLOOR_Y - 3, 14, 6, '#8a8f96'); R(g, 13, FLOOR_Y - 3, 14, 1, '#b8bec5');                     // nồi canh trên lò
    R(g, 46, FLOOR_Y - 6, 14, 14, '#dfe3e8'); R(g, 46, FLOOR_Y - 6, 14, 3, '#f4f6f8'); R(g, 51, FLOOR_Y - 8, 4, 2, '#9aa3ad'); R(g, 47, FLOOR_Y + 4, 12, 2, '#c8443a');   // nồi cơm điện lớn
    R(g, 62, FLOOR_Y, 11, 8, '#b98a5a'); R(g, 62, FLOOR_Y, 11, 1, '#d9aa7a'); R(g, 65, FLOOR_Y + 2, 5, 3, '#e5e0d0');                     // thớt
    // Tủ cơm kính: khung nhôm, kính, 8 khay món
    R(g, 84, 54, 66, 10, '#cfe6ea'); R(g, 84, 54, 66, 1, '#f4fbfc'); R(g, 84, 64, 66, 8, '#9aa3ad'); R(g, 84, 72, 66, 1, '#6d747c');
    R(g, 84, 54, 1, 18, '#7d868f'); R(g, 149, 54, 1, 18, '#7d868f');
    R(g, 84, 66, 66, 1, '#b8bec5');
    g.font = '6px ' + TEXT; g.fillStyle = '#3a2a22'; g.fillText('CƠM', 117, 71);
    // Quầy thu ngân: gỗ, két tiền, máy tính, hũ tăm
    R(g, 170, 54, 44, 10, '#a06a45'); R(g, 170, 54, 44, 2, '#c08a5a'); R(g, 170, 64, 44, 8, '#7a4a2c'); R(g, 170, 72, 44, 1, '#5a3420');
    R(g, 196, 55, 12, 6, '#3a3a40'); R(g, 197, 56, 10, 2, '#7fd08f');                                    // máy tính tiền nhỏ
    R(g, 176, 56, 8, 5, '#5a4636'); R(g, 177, 57, 6, 3, '#e8d4a0');                                       // hộp tiền
    R(g, 188, 56, 3, 4, '#f4f1ea');
    // Bình trà đá miễn phí + chồng ly
    R(g, 154, 40, 12, 12, '#7a4a2c'); R(g, 155, 32, 10, 10, '#e5734b'); R(g, 155, 32, 10, 2, '#f29a6b'); R(g, 158, 38, 4, 2, '#3a3a40');
    for (let i = 0; i < 3; i++) R(g, 156 + i * 3, 46, 2, 4, '#cfe6ea');
    // Chỗ rửa chén góc trái dưới: thau, chồng chén
    R(g, 8, 160, 22, 14, '#4f7fa8'); R(g, 9, 161, 20, 12, '#6fa3cf'); R(g, 11, 163, 16, 8, '#b5d8ee'); R(g, 32, 164, 8, 8, '#eef1f4'); R(g, 33, 163, 6, 2, '#dfe3e8');
    // Thùng rác cạnh cửa
    R(g, 172, 166, 9, 10, '#3d6f4a'); R(g, 171, 165, 11, 2, '#2f5a3a');
    return c;
  }

  const dishColor = p => (p.dish && DTC.Quan.item(p.dish).color) || '#c9a06a';
  // Khay trong tủ cơm theo kho: thịt 3 khay, cá 2, trứng 2, rau 1; hết thì khay trống
  const TRAYS = ['thit', 'thit', 'thit', 'ca', 'ca', 'trung', 'trung', 'rau'];
  function drawTrays(g) {
    const Qn = DTC.Quan;
    for (let i = 0; i < 8; i++) {
      const id = TRAYS[i], n = Qn.have(id), tx = 87 + i * 8;
      R(g, tx, 56, 7, 6, '#eef1f4');
      const idx = TRAYS.indexOf(id), k = TRAYS.filter(x => x === id).length, full = n > 0 ? Math.min(k, Math.ceil(n / 8)) : 0;   // mỗi khay ~8 phần
      if (i - idx < full) { R(g, tx + 1, 57, 5, 4, Qn.item(id).color); R(g, tx + 2, 57, 2, 1, 'rgba(255,255,255,0.45)'); }
      else R(g, tx + 1, 59, 5, 2, '#d5dade');
    }
    // Nồi cơm: hết gạo thì nắp mở, trống
    if (!Qn.have('gao')) { R(g, 47, FLOOR_Y - 4, 12, 3, '#b8bec5'); R(g, 48, FLOOR_Y - 3, 10, 1, '#6d747c'); }
  }

  // ----- Bàn inox, ghế nhựa xanh, chén dơ -----
  function drawTable(g, t) {
    for (const s of t.seats) { R(g, s.x - 3, s.y - 3, 7, 4, '#3d6fa8'); R(g, s.x - 3, s.y - 3, 7, 1, '#6a98cc'); R(g, s.x - 3, s.y + 1, 1, 2, '#2f5a8a'); R(g, s.x + 3, s.y + 1, 1, 2, '#2f5a8a'); }
    R(g, t.x - 13, t.y - 4, 26, 13, '#c9ced4'); R(g, t.x - 13, t.y - 4, 26, 2, '#eef1f4'); R(g, t.x - 13, t.y + 9, 26, 3, '#8a929b');
    R(g, t.x - 12, t.y + 12, 2, 2, '#6d747c'); R(g, t.x + 10, t.y + 12, 2, 2, '#6d747c');
    R(g, t.x - 2, t.y - 2, 4, 3, '#c8443a'); R(g, t.x - 1, t.y - 3, 1, 2, '#f4f1ea');                   // hũ đũa, chai nước mắm
    for (const s of t.seats) {
      const dy = s.dir === 'down' ? 1 : 5, x = s.x - 3;
      if (s.who && s.who.state === 'eat') { R(g, x, t.y + dy - 1, 7, 4, '#eef1f4'); R(g, x + 1, t.y + dy - 1, 3, 2, '#f4f1ea'); R(g, x + 4, t.y + dy - 1, 2, 2, dishColor(s.who)); }   // khay cơm đang ăn
      else if (s.dirty) { R(g, x + 1, t.y + dy, 5, 3, '#dfe3e8'); R(g, x + 2, t.y + dy, 3, 1, '#b8a888'); R(g, x + 5, t.y + dy - 2, 1, 4, '#8a5a3a'); }                          // chén dơ, đũa
    }
  }

  // ----- Khách -----
  const SITTER = ['cong-nhan', 'cong-nhan', 'cong-nhan', 'cong-nhan', 'shipper', 'van-phong'];
  function spawn() {
    const Qd = Q();
    if (queued().length >= Qd.queueMax) { DTC.Quan.lost('crowd'); return; }
    const look = DTC.Looks.random(pick(SITTER), rnd);
    if (!DTC.Quan.canServe) {                               // tủ trống: ghé cửa nhìn rồi đi
      DTC.Quan.lost('het');
      people.push({ look, x: DOOR.x + rr(-6, 6), y: DOOR.y + 10, path: [[DOOR.x, BOT - 8]], state: 'peek', t: 0, max: 1, dir: 'up', frame: 0, walkT: 0, bubble: null, slot: 0 });
      return;
    }
    const p = { look, x: DOOR.x + rr(-6, 6), y: DOOR.y + 10, path: [], state: 'in', t: 0, max: Qd.waitQueue, seat: null, take: rnd() < Qd.takeaway, dir: 'up', frame: 0, walkT: 0, bubble: null, slot: queued().length + people.filter(x => x.state === 'in').length };
    p.slot = Math.min(p.slot, QUEUE.length - 1);
    const [qx, qy] = QUEUE[p.slot];
    p.path = [[DOOR.x, BOT - 4], [AISLE_X + 4, AISLE_Y + 20], [qx, qy]];
    people.push(p);
  }
  function say(p, text, t = 2.2) { p.bubble = { text, t }; }
  function float(text, x, y, money, bad) { floats.push({ text, x, y, t: 1.3, money, bad }); }
  // Hàng chờ dồn lên khi người đầu đi
  function reslot(list, spots) {
    list.forEach((p, i) => { p.slot = i; const s = spots[Math.min(i, spots.length - 1)]; p.path = [s]; });
  }

  // Múc cơm cho người đầu hàng (lấy gạo + món + rau trong kho, js/systems/quan.js)
  function serve() {
    const head = queued()[0];
    if (!head) return false;
    const r = DTC.Quan.serveOne();
    if (!r.ok) {                                            // hết gạo / hết món: khách bỏ đi
      DTC.Quan.lost('het'); say(head, pick(Q().lines.het)); float('Hết món!', OWNER.x, OWNER.y - 30, false, true);
      leave(head);
      return true;
    }
    DTC.Sound.play('click');
    ownerT = 0.35;
    head.dish = r.dish;
    const seat = head.take ? null : freeSeat();
    if (!seat && !head.take) say(head, pick(Q().lines.ban));
    else if (r.swap) say(head, pick(Q().lines.doiMon));
    else if (!r.rau && rnd() < 0.6) say(head, pick(Q().lines.khongRau));
    head.state = seat ? 'toSeat' : 'toPay';
    head.tray = true;
    if (seat) { seat.who = head; head.seat = seat; head.path = [[AISLE_X - 6, AISLE_Y], [seat.x, AISLE_Y], [seat.x, seat.y]]; }
    else toPay(head);
    float(DTC.Quan.item(r.dish).dish, head.x, head.y - 34, false, false);
    reslot(queued(), QUEUE);
    return true;
  }
  function leave(p) {
    p.state = 'out'; p.path = [[AISLE_X + 4, AISLE_Y + 20], [DOOR.x, BOT - 4], [DOOR.x, DOOR.y + 12]];
    reslot(queued(), QUEUE);
  }
  function toPay(p) {
    const n = paying().length + people.filter(x => x.state === 'toPay' && x !== p).length;
    p.state = 'toPay'; p.slot = Math.min(n, PAY.length - 1);
    const [px, py] = PAY[p.slot];
    p.path = (p.seat ? [[p.seat.x, AISLE_Y], [AISLE_X + 8, AISLE_Y]] : [[AISLE_X + 8, 96]]).concat([[px, py]]);
  }
  // Thu tiền một khách đang đứng quầy
  function collect(p, late) {
    const price = Q().price;
    DTC.Quan.sell(price);
    if (late) { DTC.Quan.lost('late'); say(p, 'Tiền để trên quầy nha!'); float('+' + DTC.util.money(price), 192, 48, true, false); }
    else {
      DTC.Sound.play('coin');
      float('+' + DTC.util.money(price), p.x, p.y - 44, true, false);
      for (let i = 0; i < 4; i++) coins.push({ x: p.x, y: p.y - 34, vx: rr(-30, 30), vy: rr(-50, -20), t: 0.7 });
      if (rnd() < 0.45) say(p, pick(Q().lines.vui));
    }
    p.state = 'out'; p.path = [[DOOR.x, BOT - 4], [DOOR.x, DOOR.y + 12]];
    reslot(paying(), PAY);
  }
  function clean(t) {
    const d = t.seats.filter(s => s.dirty);
    if (!d.length) return false;
    for (const s of d) s.dirty = false;
    DTC.Sound.play('click');
    float('Dọn xong', t.x, t.y - 14, false, false);
    return true;
  }

  function walk(p, dt) {
    const sp = SPEED * WM() * dt;
    while (p.path.length) {
      const [tx, ty] = p.path[0], dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy);
      if (d < 0.5) { p.path.shift(); continue; }
      const k = Math.min(1, sp / d);
      p.x += dx * k; p.y += dy * k;
      p.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
      p.walkT += dt;
      p.frame = Math.floor(p.walkT / (DTC.CONFIG.people.stepSec || 0.1)) % 2 + 1;
      return false;
    }
    p.frame = 0;
    return true;
  }

  function update(dt) {
    if (!DTC.state || !DTC.Quan.inside) { if (people.length) reset(); return; }
    const Qd = Q(), h = DTC.Clock.hour;
    acc += DTC.Quan.rate(h) * HPS() * dt;
    while (acc >= 1) { acc -= 1; spawn(); }
    if (acc < 0) acc = 0;
    if (serveQ > 0) { serveT -= dt; if (serveT <= 0) { serveQ--; serveT = Qd.serveGap; if (!serve()) serveQ = 0; } }
    if (ownerT > 0) ownerT -= dt;
    for (const p of people.slice()) {
      if (p.bubble && (p.bubble.t -= dt) <= 0) p.bubble = null;
      const at = walk(p, dt);
      if (p.state === 'in' && at) { p.state = 'queue'; p.t = 0; p.dir = 'up'; }
      else if (p.state === 'peek' && at) { say(p, pick(Qd.lines.het)); p.state = 'out'; p.path = [[DOOR.x, DOOR.y + 12]]; }
      else if (p.state === 'queue') {
        if (at) p.dir = p.slot === 0 ? 'up' : 'left';
        p.t += dt;
        if (p.t > p.max) {                                  // chờ lâu quá: bỏ đi
          DTC.Quan.lost('wait'); say(p, pick(Qd.lines.lau)); float('−1 khách', p.x, p.y - 34, false, true);
          leave(p);
        }
      } else if (p.state === 'toSeat' && at) { p.state = 'eat'; p.t = rr(Qd.eat[0], Qd.eat[1]); p.dir = p.seat.dir; }
      else if (p.state === 'eat') {
        p.t -= dt;
        if (p.t <= 0) { p.seat.dirty = true; p.seat.who = null; p.tray = false; toPay(p); }
      } else if (p.state === 'toPay' && at) { p.state = 'pay'; p.t = 0; p.max = Qd.waitPay; p.dir = 'up'; }
      else if (p.state === 'pay') {
        p.t += dt;
        if (p.t > p.max) collect(p, true);
      } else if (p.state === 'out' && at) people.splice(people.indexOf(p), 1);
    }
    for (const f of floats.slice()) { f.t -= dt; f.y -= 12 * dt; if (f.t <= 0) floats.splice(floats.indexOf(f), 1); }
    for (const k of coins.slice()) { k.t -= dt; k.x += k.vx * dt; k.y += k.vy * dt; k.vy += 160 * dt; if (k.t <= 0) coins.splice(coins.indexOf(k), 1); }
  }
  function reset() {
    people.length = 0; floats.length = 0; coins.length = 0; acc = 0; serveQ = 0;
    for (const s of seats()) { s.who = null; }
  }

  // ----- Vẽ -----
  function drawBase(g) {
    if (!roomCv) roomCv = drawRoom();
    R(g, -400, -200, W + 800, 600, '#2b2228');
    g.drawImage(roomCv, 0, 0);
    if (DTC.state && DTC.Quan.own) drawTrays(g);
  }
  function drawMid(g) {
    if (!DTC.state || !DTC.Quan.own) return;
    const list = [];
    for (const t of TABLES) list.push({ y: t.y + 9, f: () => drawTable(g, t) });
    for (const p of people) list.push({ y: p.y, f: () => {
      const mood = p.state === 'queue' && p.t > p.max * 0.6 ? 'gian' : p.state === 'pay' && p.t > p.max * 0.6 ? 'binh' : 'vui';
      DTC.Sprites.draw(g, p.look, p.x, p.y, p.dir, p.frame, mood);
      if (p.tray && p.state !== 'eat') { R(g, p.x - 4, p.y - 14, 8, 4, '#eef1f4'); R(g, p.x - 3, p.y - 14, 3, 2, '#f4f1ea'); R(g, p.x + 1, p.y - 14, 2, 2, dishColor(p)); }   // khay cơm / hộp mang về
    } });
    list.push({ y: OWNER.y, f: () => DTC.Sprites.draw(g, DTC.Profile.look, OWNER.x, OWNER.y + (ownerT > 0 ? 1 : 0), 'down', 0, queued().length > 3 ? 'binh' : 'vui') });
    list.sort((a, b) => a.y - b.y).forEach(o => o.f());
  }
  function drawTop(g, v) {
    if (!DTC.state || !DTC.Quan.own) return;
    const placed = [], zz = performance.now() / 1000, coin = DTC.ShopScene.coinBubble;
    for (const p of people) {
      if (p.state === 'queue' || p.state === 'pay') {
        const k = Math.max(0, 1 - p.t / p.max), bx = Math.round(p.x) - 4, by = Math.round(p.y) - 28;
        if (p.state === 'pay') g.drawImage(coin, Math.round(p.x) - (coin.width >> 1), Math.round(p.y) - 30 - coin.height + Math.round(Math.sin(zz * 4 + p.x)));
        R(g, bx - 1, by, 10, 2, '#3a2a22'); R(g, bx, by + 0.5, Math.max(1, Math.round(8 * k)), 1, k > 0.5 ? '#7fd08f' : k > 0.25 ? '#ffd166' : '#e5534b');
      }
      if (p.bubble) DTC.People.drawBubble(g, p.bubble.text, p.x, p.y - (p.state === 'pay' ? 50 : 30), v, placed);
    }
    // Bàn dơ: dấu "dọn" nhấp nháy
    for (const t of TABLES) if (t.seats.some(s => s.dirty)) {
      const y = t.y - 16 + Math.round(Math.sin(zz * 5 + t.i));
      R(g, t.x - 7, y, 14, 8, '#3a2a22'); R(g, t.x - 6, y + 1, 12, 6, '#fff4c2');
      g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#b0444f'; g.fillText('DỌN', t.x, y + 6);
    }
    const cs = DTC.ShopScene.coinSmall;
    for (const k of coins) { g.globalAlpha = Math.min(1, k.t * 3); g.drawImage(cs, Math.round(k.x) - 2, Math.round(k.y) - 2); }
    g.globalAlpha = 1; g.textAlign = 'center';
    for (const f of floats) {
      g.globalAlpha = Math.min(1, f.t * 1.5);
      g.font = f.money ? '900 8px "Nunito", sans-serif' : '800 6px "Nunito", sans-serif';
      g.lineJoin = 'round'; g.lineWidth = f.money ? 2 : 1.5; g.strokeStyle = '#3a2a22';
      g.strokeText(f.text, Math.round(f.x), Math.round(f.y));
      g.fillStyle = f.money ? '#ffd166' : f.bad ? '#e5534b' : '#7fd08f';
      g.fillText(f.text, Math.round(f.x), Math.round(f.y));
    }
    g.globalAlpha = 1;
    // Ngoài giờ mở cửa: bảng ĐÓNG CỬA giữa quán
    if (!DTC.Quan.open()) {
      const o = Q().open, x = 116, y = 128;
      R(g, x - 40, y - 12, 80, 22, '#3a2a22'); R(g, x - 39, y - 11, 78, 20, '#fff4c2');
      g.font = '8px ' + TEXT; g.fillStyle = '#b0444f'; g.fillText('ĐÓNG CỬA', x, y - 2);
      g.font = '6px ' + TEXT; g.fillStyle = '#5a4636'; g.fillText('Mở ' + o[0] + 'h – ' + String(o[1]).replace('.5', 'h30').replace(/^(\d+)$/, '$1h'), x, y + 6);
    }
  }

  DTC.module('QuanScene', {
    place: PLACE,
    init() {
      DTC.Render.layer('quan-phong', 10, drawBase, PLACE);
      DTC.Render.layer('quan-nguoi', 20, drawMid, PLACE);
      DTC.Render.layer('quan-tren', 50, drawTop, PLACE);
      DTC.on('place:change', ({ place }) => { if (place !== PLACE) reset(); });
    },
    update,
    // Bấm trong quán: khách hàng chờ → múc · khách ở quầy → thu tiền · bàn dơ → dọn
    tap(x, y) {
      if (!DTC.Quan.inside) return false;
      const hit = p => Math.abs(p.x - x) <= 8 && y >= p.y - 46 && y <= p.y + 2;
      const pay = paying().find(hit);
      if (pay) { collect(pay); return true; }
      if (queued().some(hit) || (x >= 84 && x <= 150 && y >= 50 && y <= 74)) { if (serve()) return true; }
      const t = TABLES.find(t => Math.abs(t.x - x) <= 15 && y >= t.y - 20 && y <= t.y + 20);
      if (t && clean(t)) return true;
      return false;
    },
    // Nút trong khung góc trái dưới (js/ui/quan-panel.js)
    get counts() { return { queue: queued().length, pay: paying().length, dirty: TABLES.filter(t => t.seats.some(s => s.dirty)).length }; },
    serveAll() { serveQ = queued().length; serveT = 0; },
    collectAll() { let n = 0; for (const p of paying()) { collect(p); n++; } return n; },
    cleanAll() { let n = 0; for (const t of TABLES) if (clean(t)) n++; return n; },
    // Thử nhanh (?quan=dong): khách đông ngay
    rush(n) { for (let i = 0; i < n; i++) spawn(); },
  });
})();
