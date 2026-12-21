// Cảnh trong quán cơm (KICH-BAN-QUAN.md mục A3), nhìn từ trên xuống (xéo 3/4 như cảnh Vào nhà). Place 'quan' (js/gfx/render.js).
//   Tường sau: bếp + nồi cơm bên trái, tủ đông, tủ cơm kính giữa, trà đá, quầy thu ngân bên phải; chỗ rửa chén tường trái; cửa góc phải dưới.
//   Bàn ở 8 chỗ (B1 B2 C1 C2 có sẵn, nâng Số bàn mở B3 C3 A1 A2), mỗi bàn 4 ghế. Hình từng món theo cấp: js/gfx/quan-art.js.
//   Khách (cách B: giây thật, không lưu): vào cửa → xếp hàng trước tủ cơm → mình múc (bấm khách / tủ, hoặc nút Múc cơm) → ngồi bàn ăn 4–6 giây
//   (mang về / hết chỗ thì đi thẳng ra quầy) → đứng quầy chờ trả tiền (bong bóng đồng xu, bấm thu) → ra cửa. Ăn xong chỗ ngồi dơ, bấm bàn để dọn.
//   Chờ múc lâu quá thì bỏ đi; chờ trả tiền lâu thì để tiền lại trên quầy rồi đi, bực.
//   Nâng cấp (Bước 1B, Quan.fx): chịu chờ thêm (patience, payWait), múc nhiều phần một lần bấm (scoop), tự quét mã trả (autoPay),
//   bàn dơ tự dọn (autoClean), số bàn (tables). Bấm một món (bếp, tủ, quầy…) khi không có việc thì mở bảng Nâng cấp món đó.
//   Múc: lấy gạo + món + rau trong kho (js/systems/quan.js). Tủ trống / hết cơm nấu thì khách ghé cửa nhìn rồi đi.
//   Chỉ chạy khi mình đứng trong quán (chưa có người làm). Ra ngoài thì khách đang có biến mất.
// Lớp vẽ (place 'quan'): 10 phòng (vẽ sẵn theo cấp) + khay + thứ động trên tường · 20 bàn, ghế, người (xếp theo y) · 48 quạt trần · 50 bong bóng, tiền bay
(function () {
  const PLACE = 'quan';
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const rnd = Math.random;
  const rr = (a, b) => a + rnd() * (b - a);
  const pick = a => a[Math.floor(rnd() * a.length)];
  const TEXT = '"VT323", monospace';
  const Q = () => DTC.Quan.data;
  const A = () => DTC.QuanArt;
  const SPEED = 36;
  const WM = () => DTC.CONFIG.people.walkMul || 1;
  const HPS = () => { const T = DTC.CONFIG.time; return (T.dayTo - T.dayFrom) / T.secPerDay; };   // giờ game mỗi giây

  // ----- Chỗ trong quán -----
  const W = 264, BOT = 186;
  const DOOR = { x: 228, y: 194 };
  const OWNER = { x: 141, y: 50 };                 // mình đứng sau tủ cơm
  const QUEUE = [[141, 84], [156, 86], [171, 88], [184, 98], [184, 110], [184, 122], [184, 134], [184, 146]];
  const PAY = [[212, 84], [227, 86], [240, 96], [240, 108], [240, 120]];
  const HUB = [150, 111];                          // ngã tư giữa quán: từ tủ cơm đi xuống bàn, từ bàn ra quầy
  const ROW_Y = 111;                               // lối đi ngang giữa hàng A và B
  // 8 chỗ đặt bàn, theo thứ tự mở; ax = lối đi dọc gần bàn đó
  const SLOTS = [[32, 124, 55], [78, 124, 101], [32, 162, 55], [78, 162, 101], [124, 124, 150], [124, 162, 150], [32, 86, 55], [78, 86, 101]];
  const TABLES = SLOTS.map(([x, y, ax], i) => ({
    i, x, y, ax,
    seats: [{ x: x - 6, y: y - 4, dir: 'down' }, { x: x + 6, y: y - 4, dir: 'down' }, { x: x - 6, y: y + 17, dir: 'up' }, { x: x + 6, y: y + 17, dir: 'up' }]
      .map(s => Object.assign(s, { who: null, dirty: false, dirtyT: 0 })),
  }));
  const active = () => TABLES.slice(0, DTC.Quan.fx.tables);
  const seats = () => active().flatMap(t => t.seats);
  const tableOf = s => TABLES.find(t => t.seats.includes(s));

  const people = [];      // { look, x, y, path: [[x,y]…], state, t, max, seat, take, dir, frame, walkT, bubble, dish }
  const floats = [];      // { text, x, y, t, money, bad }
  const coins = [];
  let acc = 0, serveQ = 0, serveT = 0, ownerT = 0;

  const queued = () => people.filter(p => p.state === 'queue').sort((a, b) => a.slot - b.slot);
  const paying = () => people.filter(p => p.state === 'pay').sort((a, b) => a.slot - b.slot);
  const freeSeat = () => { const f = seats().filter(s => !s.who && !s.dirty); return f.length ? pick(f) : null; };

  // ----- Phòng vẽ sẵn theo cấp từng món (đổi cấp thì vẽ lại) -----
  let roomCv = null, roomKey = '';
  const levels = () => Object.fromEntries(DTC.Quan.ups.map(it => [it.id, DTC.Quan.lv(it.id)]));
  function roomFor() {
    const lv = levels(), key = JSON.stringify(lv);
    if (key !== roomKey) { roomKey = key; roomCv = A().room(lv); }
    return roomCv;
  }
  const dishColor = p => (p.dish && DTC.Quan.item(p.dish).color) || '#c9a06a';

  // ----- Khách -----
  const SITTER = ['cong-nhan', 'cong-nhan', 'cong-nhan', 'cong-nhan', 'shipper', 'van-phong'];
  const patience = () => Q().waitQueue + DTC.Quan.fx.patience;
  function spawn() {
    const Qd = Q();
    if (queued().length + people.filter(x => x.state === 'in').length >= Qd.queueMax) { DTC.Quan.lost('crowd'); return; }
    const look = DTC.Looks.random(pick(SITTER), rnd);
    if (!DTC.Quan.canServe) {                               // tủ trống / hết cơm nấu: ghé cửa nhìn rồi đi
      DTC.Quan.lost('het');
      people.push({ look, x: DOOR.x + rr(-6, 6), y: DOOR.y + 10, path: [[DOOR.x, BOT - 8]], state: 'peek', t: 0, max: 1, dir: 'up', frame: 0, walkT: 0, bubble: null, slot: 0 });
      return;
    }
    const p = { look, x: DOOR.x + rr(-6, 6), y: DOOR.y + 10, path: [], state: 'in', t: 0, max: patience(), seat: null, take: rnd() < Qd.takeaway, dir: 'up', frame: 0, walkT: 0, bubble: null, slot: queued().length + people.filter(x => x.state === 'in').length };
    p.slot = Math.min(p.slot, QUEUE.length - 1);
    const [qx, qy] = QUEUE[p.slot];
    p.path = [[DOOR.x, BOT - 4], [196, 160], [qx, qy]];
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
    if (!r.ok) {                                            // hết gạo / hết món / hết cơm nấu: khách bỏ đi
      DTC.Quan.lost('het'); say(head, pick(Q().lines.het)); float(DTC.Quan.cookLeft ? 'Hết món!' : 'Hết cơm nấu!', OWNER.x, OWNER.y - 30, false, true);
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
    head.tray = true;
    if (seat) {
      const t = tableOf(seat);
      head.state = 'toSeat'; seat.who = head; head.seat = seat;
      head.path = [[head.x, ROW_Y - 8], HUB, [t.ax, ROW_Y], [t.ax, seat.y], [seat.x, seat.y]];
    } else toPay(head);
    float(DTC.Quan.item(r.dish).dish, head.x, head.y - 34, false, false);
    reslot(queued(), QUEUE);
    return true;
  }
  // Một lần bấm: múc mấy phần (tủ cơm tốt múc nhiều)
  function scoop() { let any = false; for (let i = 0; i < DTC.Quan.fx.scoop; i++) { if (!serve()) break; any = true; } return any; }
  function leave(p) {
    p.state = 'out'; p.path = [[196, 160], [DOOR.x, BOT - 4], [DOOR.x, DOOR.y + 12]];
    reslot(queued(), QUEUE);
  }
  function toPay(p) {
    const n = paying().length + people.filter(x => x.state === 'toPay' && x !== p).length;
    p.state = 'toPay'; p.slot = Math.min(n, PAY.length - 1);
    const [px, py] = PAY[p.slot];
    if (p.seat) { const t = tableOf(p.seat); p.path = [[t.ax, p.seat.y], [t.ax, ROW_Y], HUB, [206, ROW_Y], [px, py]]; }
    else p.path = [[150, 96], [206, 96], [px, py]];
  }
  // Thu tiền một khách đang đứng quầy (auto: khách tự quét mã)
  function collect(p, late, auto) {
    const price = Q().price;
    DTC.Quan.sell(price);
    if (late) { DTC.Quan.lost('late'); say(p, 'Tiền để trên quầy nha!'); float('+' + DTC.util.money(price), 219, 46, true, false); }
    else {
      DTC.Sound.play('coin');
      float('+' + DTC.util.money(price), p.x, p.y - 44, true, false);
      for (let i = 0; i < 4; i++) coins.push({ x: p.x, y: p.y - 34, vx: rr(-30, 30), vy: rr(-50, -20), t: 0.7 });
      if (auto) { if (rnd() < 0.3) say(p, 'Quét mã rồi nha!'); }
      else if (rnd() < 0.45) say(p, pick(Q().lines.vui));
    }
    p.state = 'out'; p.path = [[DOOR.x, BOT - 4], [DOOR.x, DOOR.y + 12]];
    reslot(paying(), PAY);
  }
  function clean(t, quiet) {
    const d = t.seats.filter(s => s.dirty);
    if (!d.length) return false;
    for (const s of d) { s.dirty = false; s.dirtyT = 0; }
    if (!quiet) { DTC.Sound.play('click'); float('Dọn xong', t.x, t.y - 14, false, false); }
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
    const Qd = Q(), h = DTC.Clock.hour, fx = DTC.Quan.fx;
    acc += DTC.Quan.rate(h) * HPS() * dt;
    while (acc >= 1) { acc -= 1; spawn(); }
    if (acc < 0) acc = 0;
    if (serveQ > 0) { serveT -= dt; if (serveT <= 0) { serveQ--; serveT = Qd.serveGap / fx.scoop; if (!serve()) serveQ = 0; } }
    if (ownerT > 0) ownerT -= dt;
    // Chỗ rửa tốt: bàn dơ tự dọn sau fx.autoClean giây
    if (fx.autoClean) for (const s of seats()) if (s.dirty && (s.dirtyT += dt) >= fx.autoClean) { s.dirty = false; s.dirtyT = 0; }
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
        if (p.t <= 0) { p.seat.dirty = true; p.seat.dirtyT = 0; p.seat.who = null; p.tray = false; toPay(p); }
      } else if (p.state === 'toPay' && at) { p.state = 'pay'; p.t = 0; p.max = Qd.waitPay + fx.payWait; p.dir = 'up'; reslot(paying(), PAY); }
      else if (p.state === 'pay') {
        p.t += dt;
        if (fx.autoPay && p.t >= fx.autoPay && paying()[0] === p) collect(p, false, true);   // mã QR: người đầu hàng tự quét
        else if (p.t > p.max) collect(p, true);
      } else if (p.state === 'out' && at) people.splice(people.indexOf(p), 1);
    }
    for (const f of floats.slice()) { f.t -= dt; f.y -= 12 * dt; if (f.t <= 0) floats.splice(floats.indexOf(f), 1); }
    for (const k of coins.slice()) { k.t -= dt; k.x += k.vx * dt; k.y += k.vy * dt; k.vy += 160 * dt; if (k.t <= 0) coins.splice(coins.indexOf(k), 1); }
  }
  function reset() {
    people.length = 0; floats.length = 0; coins.length = 0; acc = 0; serveQ = 0;
    for (const t of TABLES) for (const s of t.seats) s.who = null;
  }

  // ----- Vẽ -----
  function drawBase(g) {
    R(g, -400, -200, W + 800, 600, '#2b2228');
    if (!DTC.state || !DTC.Quan.own) return;
    g.drawImage(roomFor(), 0, 0);
    const lv = levels();
    A().trays(g, lv.tu, id => DTC.Quan.have(id), id => DTC.Quan.item(id).color);
    A().wallAnim(g, lv, DTC.Quan.open());
  }
  function drawMid(g) {
    if (!DTC.state || !DTC.Quan.own) return;
    const list = [], lb = DTC.Quan.lv('ban');
    for (const t of active()) {
      list.push({ y: t.y + 9, f: () => drawTable(g, t, lb) });
      for (const s of t.seats) {
        list.push({ y: s.y - 0.5, f: () => A().chair(g, s, lb, 'seat') });
        if (lb === 4 && s.dir === 'up') list.push({ y: s.y + 0.5, f: () => A().chair(g, s, lb, 'back') });
      }
    }
    for (const p of people) list.push({ y: p.y, f: () => {
      const mood = p.state === 'queue' && p.t > p.max * 0.6 ? 'gian' : p.state === 'pay' && p.t > p.max * 0.6 ? 'binh' : 'vui';
      DTC.Sprites.draw(g, p.look, p.x, p.y, p.dir, p.frame, mood);
      if (p.tray && p.state !== 'eat') { R(g, p.x - 4, p.y - 14, 8, 4, '#eef1f4'); R(g, p.x - 3, p.y - 14, 3, 2, '#f4f1ea'); R(g, p.x + 1, p.y - 14, 2, 2, dishColor(p)); }   // khay cơm / hộp mang về
    } });
    list.push({ y: OWNER.y, f: () => DTC.Sprites.draw(g, DTC.Profile.look, OWNER.x, OWNER.y + (ownerT > 0 ? 1 : 0), 'down', 0, queued().length > 3 ? 'binh' : 'vui') });
    list.sort((a, b) => a.y - b.y).forEach(o => o.f());
  }
  // Mặt bàn + khay đang ăn / chén dơ
  function drawTable(g, t, lb) {
    A().tableTop(g, t, lb);
    for (const s of t.seats) {
      const dy = s.dir === 'down' ? 1 : 5, x = s.x - 3;
      if (s.who && s.who.state === 'eat') { R(g, x, t.y + dy - 1, 7, 4, '#eef1f4'); R(g, x + 1, t.y + dy - 1, 3, 2, '#f4f1ea'); R(g, x + 4, t.y + dy - 1, 2, 2, dishColor(s.who)); }
      else if (s.dirty) { R(g, x + 1, t.y + dy, 5, 3, '#dfe3e8'); R(g, x + 2, t.y + dy, 3, 1, '#b8a888'); R(g, x + 5, t.y + dy - 2, 1, 4, '#8a5a3a'); }
    }
  }
  function drawFans(g) { if (DTC.state && DTC.Quan.own) A().fans(g, levels()); }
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
    // Bàn dơ: dấu "dọn" nhấp nháy (có chỗ rửa tốt thì vòng tròn đếm ngược tự dọn)
    const ac = DTC.Quan.fx.autoClean;
    for (const t of active()) {
      const d = t.seats.filter(s => s.dirty);
      if (!d.length) continue;
      const y = t.y - 16 + Math.round(Math.sin(zz * 5 + t.i));
      R(g, t.x - 7, y, 14, 8, '#3a2a22'); R(g, t.x - 6, y + 1, 12, 6, '#fff4c2');
      if (ac) R(g, t.x - 6, y + 6, Math.round(12 * Math.min(1, Math.max(...d.map(s => s.dirtyT)) / ac)), 1, '#7fd08f');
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
      const o = DTC.Quan.hours, x = 132, y = 140, hh = n => Math.floor(n) + 'h' + (n % 1 ? '30' : '');
      R(g, x - 40, y - 12, 80, 22, '#3a2a22'); R(g, x - 39, y - 11, 78, 20, '#fff4c2');
      g.font = '8px ' + TEXT; g.fillStyle = '#b0444f'; g.fillText('ĐÓNG CỬA', x, y - 2);
      g.font = '6px ' + TEXT; g.fillStyle = '#5a4636'; g.fillText('Mở ' + hh(o[0]) + ' – ' + hh(o[1]), x, y + 6);
    }
  }

  DTC.module('QuanScene', {
    place: PLACE,
    init() {
      DTC.Render.layer('quan-phong', 10, drawBase, PLACE);
      DTC.Render.layer('quan-nguoi', 20, drawMid, PLACE);
      DTC.Render.layer('quan-quat', 48, drawFans, PLACE);
      DTC.Render.layer('quan-tren', 50, drawTop, PLACE);
      DTC.on('place:change', ({ place }) => { if (place !== PLACE) reset(); });
      // Bớt số bàn không có (ván cũ) / người đang ngồi ở bàn vừa mở thêm: không sao
    },
    update,
    // Bấm trong quán: khách ở quầy → thu tiền · khách hàng chờ / tủ cơm → múc · bàn dơ → dọn ·
    // không có việc gì thì bấm một món (bàn, bếp, tủ, quầy…) mở bảng Nâng cấp món đó (js/ui/quan-panel.js)
    tap(x, y) {
      if (!DTC.Quan.inside) return false;
      const hit = p => Math.abs(p.x - x) <= 8 && y >= p.y - 46 && y <= p.y + 2;
      const pay = paying().find(hit);
      if (pay) { collect(pay); return true; }
      const lv = levels(), inR = r => r && x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3];
      if (queued().length && (queued().some(hit) || inR(A().rect('tu', lv)))) { if (scoop()) return true; }
      const t = active().find(t => Math.abs(t.x - x) <= 15 && y >= t.y - 20 && y <= t.y + 22);
      if (t && clean(t)) return true;
      if (t) { DTC.emit('quan:itemTap', { id: 'ban' }); return true; }
      for (const id of ['quay', 'tu', 'noi', 'bep', 'kho', 'tra', 'rua', 'bang', 'quat', 'trangtri']) if (inR(A().rect(id, lv))) { DTC.emit('quan:itemTap', { id }); return true; }
      return false;
    },
    // Nút trong khung góc trái dưới (js/ui/quan-panel.js)
    get counts() { return { queue: queued().length, pay: paying().length, dirty: active().filter(t => t.seats.some(s => s.dirty)).length }; },
    serveAll() { serveQ = queued().length; serveT = 0; },
    collectAll() { let n = 0; for (const p of paying()) { collect(p); n++; } return n; },
    cleanAll() { let n = 0; for (const t of active()) if (clean(t)) n++; return n; },
    // Thử nhanh: khách đông ngay
    rush(n) { for (let i = 0; i < n; i++) spawn(); },
  });
})();
