// Cảnh trong quán cà phê sách (KICH-BAN-QUAN.md mục B3), nhìn từ trên xuống như quán cơm. Place 'cafe' (js/gfx/render.js).
//   Tường sau: quầy pha chế bên trái, cửa sổ giữa, kệ sách bên phải (giữ kệ cho ông Khải: góc đọc sách hai ghế bành; dẹp kệ: hai bàn đơn).
//   Khu yên lặng: bàn đơn gắn tường trái + hàng bàn đơn sát tường sau (có bàn có ổ điện). Khu nhóm: bàn dài 6, bàn tròn 4.
//   Khách (cách B: giây thật, không lưu): vào cửa → xếp hàng trước quầy (nhóm thì một người gọi, mấy người kia đứng đợi gần cửa)
//   → mình pha (bấm khách / quầy, hoặc nút Pha nước): trả tiền liền, đi tìm chỗ hợp (học bài: bàn đơn, có ổ điện trước; nhóm: bàn nhóm đủ ghế;
//   đọc sách: ghế bành) → ngồi lâu (data/cafe.js kinds.sit) → về, để ly lại trên bàn (bấm bàn để dọn; bàn dơ không ai ngồi).
//   Hết chỗ hợp: một phần mua mang đi, còn lại ngó vô rồi đi. Chờ gọi món lâu quá thì bỏ đi.
//   Ngồi bàn không có ổ điện: laptop hết pin, về sớm. Nhóm đang ngồi gần khách học / đọc: ồn, khách đó về sớm.
//   Đang ngồi có khi gọi thêm (bong bóng món, bấm để mang ra; chờ lâu thì thôi). Ngồi lâu mà chưa gọi thêm thì có dấu đồng hồ: bấm là nhắc khéo
//   (có người gọi thêm, có người bực bỏ về, trả chỗ). Tới giờ đóng cửa ai cũng dọn đồ về.
//   Chỉ chạy khi mình đứng trong quán. Ra ngoài thì khách đang có biến mất.
// Lớp vẽ (place 'cafe'): 10 phòng vẽ sẵn · 20 bàn, ghế, đồ trên bàn, người (xếp theo y) · 50 bong bóng, dấu, tiền bay
(function () {
  const PLACE = 'cafe';
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const rnd = Math.random;
  const rr = (a, b) => a + rnd() * (b - a);
  const pick = a => a[Math.floor(rnd() * a.length)];
  const TEXT = '"VT323", monospace';
  const Q = () => DTC.Cafe.data;
  const A = () => DTC.CafeArt;
  const SPEED = 56;                                // khách quán cà phê đi nhanh hơn quán cơm một chút (quán ngồi lâu, đi bộ đừng chiếm giờ)
  const WM = () => DTC.CONFIG.people.walkMul || 1;
  const HPS = () => { const T = DTC.CONFIG.time; return (T.dayTo - T.dayFrom) / T.secPerDay; };   // giờ game mỗi giây

  // ----- Chỗ trong quán -----
  const W = 304;
  const DOOR = { x: 162, y: 194 };
  const OWNER = { x: 54, y: 46 };                  // mình đứng sau quầy pha chế
  const QUEUE = [[54, 80], [68, 82], [82, 86], [96, 90], [110, 94], [124, 98]];
  const WAITS = [[136, 168], [126, 176], [140, 180], [182, 182], [130, 160], [192, 178]];   // người trong nhóm đứng đợi gần cửa
  const HUB = [150, 108];                          // ngã ba giữa quán: từ quầy / cửa tới đây rồi rẽ theo lối (cửa thẳng lên giữa bàn tròn và bàn dài)
  const LANE = { top: 92, mid: 126, bot: 180 };    // lối đi ngang; 'left' đi dọc x 46

  let seats = [], seatKey = '';
  function ensure() {
    if (!DTC.state || !DTC.Cafe.own) return;
    const T = DTC.Cafe.tables, key = T.map(t => t.id).join(',');
    if (key === seatKey) return;
    seatKey = key;
    seats = T.flatMap(t => t.seats.map(([dx, dy, dir, lane]) => ({ t, x: t.x + dx, y: t.y + dy, dir, lane, who: null, dirty: false })));
  }
  // Lối từ HUB tới ghế (đảo lại là từ ghế ra HUB)
  function route(s) {
    if (s.lane === 'left') return [HUB, [46, HUB[1]], [46, s.y], [s.x, s.y]];
    const ly = LANE[s.lane] || LANE.mid;
    return [HUB, [HUB[0], ly], [s.x, ly], [s.x, s.y]];
  }
  const free = s => !s.who && !s.dirty;
  // Tìm chỗ cho khách kiểu kind, n người. Trả [ghế…] hoặc null
  function findSeats(kind, n) {
    const K = Q().kinds[kind];
    for (const w of K.want) {
      if (w === 'nhom' && n > 1) {                     // nhóm: một bàn nhóm đủ ghế trống, bàn vừa nhất trước
        const ts = [...new Set(seats.filter(s => s.t.kind === 'nhom').map(s => s.t))]
          .map(t => ({ t, f: seats.filter(s => s.t === t && free(s)) })).filter(o => o.f.length >= n).sort((a, b) => a.f.length - b.f.length);
        if (ts.length) return ts[0].f.slice(0, n);
        continue;
      }
      let f = seats.filter(s => s.t.kind === w && free(s));
      if (!f.length) continue;
      if (K.laptop) { const o = f.filter(s => s.t.outlet); if (o.length) f = o; }   // học bài: bàn có ổ điện trước
      return [pick(f)];
    }
    return null;
  }

  const people = [];      // { look, x, y, path, state, t, max, kind, n, lead, grp, seat, sit, sat, pinT, moreAt, want, moreDone, nhacDone, item, dir, frame, walkT, bubble }
  const floats = [];
  const coins = [];
  let acc = 0, serveQ = 0, serveT = 0, ownerT = 0;
  const queued = () => people.filter(p => p.state === 'queue').sort((a, b) => a.slot - b.slot);
  const sitters = () => people.filter(p => p.state === 'sit' && p.lead);
  const wanting = () => sitters().filter(p => p.want);
  const nhacOk = p => { const N = Q().nhac; return p.state === 'sit' && p.lead && !p.want && !p.moreDone && !p.nhacDone && p.sat >= Math.max(N.min, p.sit * N.after); };

  // ----- Phòng vẽ sẵn (giữ / dẹp kệ) -----
  let roomCv = null, roomKey = '';
  function roomFor() {
    const key = String(DTC.Cafe.shelf);
    if (key !== roomKey) { roomKey = key; roomCv = A().room(DTC.Cafe.shelf, DTC.Cafe.tables); }
    return roomCv;
  }

  // ----- Khách -----
  function say(p, text, t = 2.2) { p.bubble = { text, t }; }
  function float(text, x, y, money, bad) { floats.push({ text, x, y, t: 1.3, money, bad }); }
  function pickKind() {
    const K = Q().kinds, ids = Object.keys(K).filter(k => k !== 'doc' || DTC.Cafe.shelf);
    let r = rnd() * ids.reduce((a, k) => a + K[k].share, 0);
    for (const k of ids) { r -= K[k].share; if (r <= 0) return k; }
    return 'hoc';
  }
  function newPerson(kind, x, y) {
    const K = Q().kinds[kind];
    return { look: DTC.Looks.random(pick(K.looks), rnd), x, y, path: [], state: 'in', t: 0, max: 0, kind, n: 1, lead: true, grp: null, seat: null, sit: 0, sat: 0, pinT: 0, moreAt: null, want: null, moreDone: false, nhacDone: false, item: null, dir: 'up', frame: 0, walkT: 0, bubble: null, slot: 0 };
  }
  function peek(kind, why) {
    const p = newPerson(kind, DOOR.x + rr(-6, 6), DOOR.y + 10);
    p.state = 'peek'; p.path = [[DOOR.x, 176]]; p.why = why;
    people.push(p);
  }
  function spawn() {
    const Qd = Q();
    if (queued().length + people.filter(x => x.state === 'in').length >= Qd.queueMax) { DTC.Cafe.note('wait'); peek('hoc', 'lau'); return; }
    let kind = pickKind();
    const K = Qd.kinds[kind], n = K.take ? 1 : Math.round(rr(K.n[0], K.n[1] + 0.99) - 0.49);
    if (!K.take && !findSeats(kind, n)) {                // hết chỗ hợp: mua mang đi hoặc ngó rồi đi
      if (rnd() < Qd.fullTake) kind = 'mua';
      else { DTC.Cafe.note('full', n); peek(kind, 'kin'); return; }
    }
    const lead = newPerson(kind, DOOR.x + rr(-6, 6), DOOR.y + 10);
    lead.n = kind === 'mua' ? 1 : n;
    lead.slot = Math.min(queued().length + people.filter(x => x.state === 'in').length, QUEUE.length - 1);
    lead.path = [[DOOR.x, 182], HUB, QUEUE[lead.slot]];
    lead.max = Qd.waitQueue;
    people.push(lead);
    if (lead.n > 1) {                                    // mấy người kia trong nhóm đứng đợi gần cửa
      lead.grp = [lead];
      const used = people.filter(x => x.state === 'wait').length;
      for (let i = 1; i < lead.n; i++) {
        const m = newPerson(kind, DOOR.x + rr(-8, 8), DOOR.y + 12 + i * 3);
        const w = WAITS[(used + i - 1) % WAITS.length];
        Object.assign(m, { lead: false, grp: lead.grp, state: 'wait', path: [[DOOR.x, 182], w] });
        lead.grp.push(m);
        people.push(m);
      }
    }
  }
  function reslot() { queued().forEach((p, i) => { p.slot = i; p.path = [QUEUE[Math.min(i, QUEUE.length - 1)]]; }); }
  const members = p => p.grp || [p];
  function out(p, line) {
    for (const m of members(p)) {
      if (m.seat) { m.seat.who = null; m.seat.dirty = true; m.seat = null; }
      const from = m.state === 'sit' || m.state === 'toSeat' ? [...(m.back || [])] : [];
      m.state = 'out'; m.want = null; m.bubble = null;
      m.path = [...from, HUB, [DOOR.x, 182], [DOOR.x, DOOR.y + 12]];
    }
    if (line) say(p, line);
    reslot();
  }
  // Pha nước cho người đầu hàng (cả nhóm), tìm chỗ
  function serve() {
    const head = queued()[0];
    if (!head) return false;
    DTC.Sound.play('click'); ownerT = 0.35;
    const Qd = Q(), grp = members(head);
    let kind = head.kind, spots = kind === 'mua' ? null : findSeats(kind, grp.length);
    if (kind !== 'mua' && !spots) { kind = 'mua'; say(head, pick(Qd.lines.mang)); DTC.Cafe.note('take', grp.length); }
    let sum = 0;
    for (const m of grp) { m.item = DTC.Cafe.pickDrink(head.kind === 'mua' ? 'mua' : head.kind); sum += DTC.Cafe.sell(m.item); }
    float('+' + DTC.util.money(sum), head.x, head.y - 34, true, false);
    DTC.Sound.play('coin');
    for (let i = 0; i < 3; i++) coins.push({ x: head.x, y: head.y - 30, vx: rr(-30, 30), vy: rr(-50, -20), t: 0.7 });
    if (kind === 'mua') {
      if (head.kind === 'mua') DTC.Cafe.note('take');
      for (const m of grp) { m.state = 'out'; m.path = [HUB, [DOOR.x, 182], [DOOR.x, DOOR.y + 12]]; }
      reslot();
      return true;
    }
    DTC.Cafe.guest(grp.length);
    const K = Qd.kinds[head.kind], sit = rr(K.sit[0], K.sit[1]);
    head.moreAt = rnd() < K.more ? sit * rr(Qd.moreAt[0], Qd.moreAt[1]) : null;
    grp.forEach((m, i) => {
      const s = spots[i];
      s.who = m; m.seat = s; m.state = 'toSeat'; m.sit = sit; m.sat = 0;
      m.pinT = K.laptop && !s.t.outlet ? rr(Qd.pin[0], Qd.pin[1]) : 0;
      const r = route(s);
      m.back = r.slice(1).reverse();
      m.path = [...r];
    });
    reslot();
    return true;
  }
  // Mang món gọi thêm ra
  function serveMore(p) {
    if (!p.want) return false;
    const price = DTC.Cafe.sell(p.want.item);
    DTC.Sound.play('coin');
    float('+' + DTC.util.money(price), p.x, p.y - 34, true, false);
    float(DTC.Cafe.item(p.want.item).name, p.x, p.y - 44, false, false);
    p.want = null; p.moreDone = true; p.food = true;
    DTC.Cafe.note('more');
    return true;
  }
  // Nhắc khéo khách ngồi lâu: gọi thêm (ngồi thêm một chút) hoặc bực bỏ về
  function nhac(p) {
    const N = Q().nhac;
    p.nhacDone = true;
    DTC.Sound.play('click');
    if (rnd() < N.ok) {
      const id = DTC.Cafe.pickMore(p.kind), price = DTC.Cafe.sell(id);
      float('+' + DTC.util.money(price), p.x, p.y - 34, true, false);
      say(p, pick(Q().lines.nhacOk));
      p.moreDone = true; p.food = true;
      const left = Math.max(0, p.sit - p.sat);
      p.sit = p.sat + left * N.stay;
      DTC.Cafe.note('nhacOk');
    } else {
      DTC.Cafe.note('nhacBuc');
      float('Bực mình', p.x, p.y - 34, false, true);
      out(p, pick(Q().lines.nhacBuc));
    }
  }
  function clean(t, quiet) {
    const d = seats.filter(s => s.t === t && s.dirty);
    if (!d.length) return false;
    for (const s of d) s.dirty = false;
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
  // Khách học / đọc ngồi gần nhóm đang ngồi: ồn
  function noisyNear(p) {
    const R0 = Q().noiseR;
    return people.some(o => o.state === 'sit' && Q().kinds[o.kind].noisy && Math.hypot(o.x - p.x, o.y - p.y) <= R0);
  }

  function update(dt) {
    if (!DTC.state || !DTC.Cafe.inside) { if (people.length) reset(); return; }
    ensure();
    const Qd = Q(), open = DTC.Cafe.open();
    acc += DTC.Cafe.rate() * HPS() * dt;
    while (acc >= 1) { acc -= 1; spawn(); }
    if (serveQ > 0) { serveT -= dt; if (serveT <= 0) { serveQ--; serveT = 0.3; if (!serve()) serveQ = 0; } }
    if (ownerT > 0) ownerT -= dt;
    if (!open && Qd.closeLeave) for (const p of people) if (p.lead && ['queue', 'sit', 'toSeat', 'in'].includes(p.state)) out(p, p.state === 'sit' ? pick(Qd.lines.dong) : null);
    for (const p of people.slice()) {
      if (p.bubble && (p.bubble.t -= dt) <= 0) p.bubble = null;
      const at = walk(p, dt);
      if (p.state === 'in' && at) { p.state = 'queue'; p.t = 0; p.dir = 'up'; }
      else if (p.state === 'peek' && at) { say(p, pick(p.why === 'lau' ? Qd.lines.lau : Qd.lines.kin)); p.state = 'out'; p.path = [[DOOR.x, DOOR.y + 12]]; }
      else if (p.state === 'wait' && at) p.dir = 'up';
      else if (p.state === 'queue') {
        if (at) p.dir = p.slot === 0 ? 'up' : 'left';
        p.t += dt;
        if (p.t > p.max) { DTC.Cafe.note('wait', p.n); float('−' + p.n + ' khách', p.x, p.y - 34, false, true); out(p, pick(Qd.lines.lau)); }
      } else if (p.state === 'toSeat' && at) {
        p.state = 'sit'; p.dir = p.seat.dir;
        if (p.lead && p.kind === 'doc' && rnd() < 0.4) say(p, pick(Qd.lines.sach));
      } else if (p.state === 'sit' && p.lead) {
        p.sat += dt;
        const K = Qd.kinds[p.kind];
        if (K.quiet && !p.noisy && noisyNear(p)) {     // ồn: về sớm hơn
          p.noisy = true; p.sit = p.sat + Math.max(0, p.sit - p.sat) * Qd.noiseMul;
          say(p, pick(Qd.lines.on)); DTC.Cafe.note('on');
        }
        if (p.pinT && p.sat >= p.pinT && p.sat < p.sit) { DTC.Cafe.note('pin'); out(p, pick(Qd.lines.pin)); continue; }
        if (p.moreAt != null && !p.want && !p.moreDone && p.sat >= p.moreAt) { p.want = { item: DTC.Cafe.pickMore(p.kind), t: Qd.moreWait }; say(p, pick(Qd.lines.them)); }
        if (p.want && (p.want.t -= dt) <= 0) { p.want = null; p.moreDone = true; DTC.Cafe.note('moreMiss'); say(p, pick(Qd.lines.thoi)); }
        if (p.sat >= p.sit) { if (rnd() < 0.25) say(p, pick(Qd.lines.vui)); out(p); }
      } else if (p.state === 'out' && at) people.splice(people.indexOf(p), 1);
    }
    for (const f of floats.slice()) { f.t -= dt; f.y -= 12 * dt; if (f.t <= 0) floats.splice(floats.indexOf(f), 1); }
    for (const k of coins.slice()) { k.t -= dt; k.x += k.vx * dt; k.y += k.vy * dt; k.vy += 160 * dt; if (k.t <= 0) coins.splice(coins.indexOf(k), 1); }
  }
  function reset() {
    people.length = 0; floats.length = 0; coins.length = 0; acc = 0; serveQ = 0;
    for (const s of seats) s.who = null;
  }

  // ----- Vẽ -----
  function drawBase(g) {
    R(g, -400, -200, W + 800, 600, '#2b2228');
    if (!DTC.state || !DTC.Cafe.own) return;
    ensure();
    g.drawImage(roomFor(), 0, 0);
  }
  function drawMid(g) {
    if (!DTC.state || !DTC.Cafe.own) return;
    const list = [], tables = DTC.Cafe.tables;
    for (const t of tables) list.push({ y: t.shape === 'arm' ? t.y - 13 : t.y + 8, f: () => drawTable(g, t) });
    for (const s of seats) {
      list.push({ y: s.y - 0.5, f: () => A().chair(g, s, s.t) });
      if (s.dir === 'up') list.push({ y: s.y + 0.5, f: () => A().chairBack(g, s, s.t) });
    }
    for (const p of people) list.push({ y: p.y, f: () => {
      const mood = p.state === 'queue' && p.t > p.max * 0.6 ? 'gian' : p.noisy ? 'binh' : 'vui';
      DTC.Sprites.draw(g, p.look, p.x, p.y, p.dir, p.frame, mood);
      if ((p.state === 'toSeat' || p.state === 'out') && p.item) A().cup(g, p.x + 3, p.y - 14, DTC.Cafe.item(p.item).color);
    } });
    list.push({ y: OWNER.y, f: () => DTC.Sprites.draw(g, DTC.Profile.look, OWNER.x, OWNER.y + (ownerT > 0 ? 1 : 0), 'down', 0, queued().length > 3 ? 'binh' : 'vui') });
    list.sort((a, b) => a.y - b.y).forEach(o => o.f());
  }
  // Mặt bàn + đồ trên bàn (ly, laptop, sách, ly dơ)
  function drawTable(g, t) {
    A().table(g, t);
    for (const s of seats) {
      if (s.t !== t) continue;
      const [x, y] = A().spot(s, t);
      if (s.who && s.who.state === 'sit') {
        const p = s.who, K = Q().kinds[p.kind];
        if (K.laptop && t.shape !== 'arm') A().laptop(g, x - 1, y - 1, true);
        else if (K.books || t.shape === 'arm') A().book(g, x - 3, y, A().BOOK[Math.floor((s.x + s.y) % A().BOOK.length)]);
        if (p.item) A().cup(g, x + (K.laptop ? 4 : 3), y - 1, DTC.Cafe.item(p.item).color);
      } else if (s.dirty) A().dirty(g, x - 1, y - 1);
    }
  }
  function icon(g, x, y, kind, k) {
    R(g, x - 6, y, 13, 11, '#3a2a22'); R(g, x - 5, y + 1, 11, 9, '#fff4d8');
    if (kind === 'more') { R(g, x - 3, y + 3, 4, 5, '#f4f1ea'); R(g, x - 3, y + 4, 4, 3, '#d8a05a'); R(g, x + 2, y + 5, 3, 3, '#e5734b'); }
    else if (kind === 'nhac') { R(g, x - 3, y + 2, 7, 7, '#5a4636'); R(g, x - 2, y + 3, 5, 5, '#f4f1ea'); R(g, x, y + 4, 1, 3, '#3a2a22'); R(g, x, y + 6, 2, 1, '#c8443a'); }
    else if (kind === 'pin') { R(g, x - 4, y + 3, 8, 5, '#3a2a22'); R(g, x + 4, y + 4, 1, 3, '#3a2a22'); R(g, x - 3, y + 4, Math.max(1, Math.round(6 * k)), 3, k > 0.3 ? '#f2b705' : '#e5534b'); }
    if (k != null && kind === 'more') R(g, x - 5, y + 9, Math.max(1, Math.round(11 * k)), 1, k > 0.4 ? '#7fd08f' : '#e5534b');
  }
  function drawTop(g, v) {
    if (!DTC.state || !DTC.Cafe.own) return;
    const placed = [], zz = performance.now() / 1000;
    for (const p of people) {
      if (p.state === 'queue') {
        const k = Math.max(0, 1 - p.t / p.max), bx = Math.round(p.x) - 4, by = Math.round(p.y) - 28;
        R(g, bx - 1, by, 10, 2, '#3a2a22'); R(g, bx, by + 0.5, Math.max(1, Math.round(8 * k)), 1, k > 0.5 ? '#7fd08f' : k > 0.25 ? '#ffd166' : '#e5534b');
        if (p.n > 1) { g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#fff4d8'; g.fillText('×' + p.n, p.x + 8, p.y - 24); }
      }
      if (p.state === 'sit' && p.lead) {
        const by = Math.round(p.y) - 40 + Math.round(Math.sin(zz * 4 + p.x));
        if (p.want) icon(g, p.x, by, 'more', p.want.t / Q().moreWait);
        else if (nhacOk(p)) icon(g, p.x, by, 'nhac');
        else if (p.pinT && p.sat > p.pinT * 0.5) icon(g, p.x, by, 'pin', Math.max(0, 1 - p.sat / p.pinT));
        if (Q().kinds[p.kind].noisy && Math.floor(zz * 2 + p.x) % 3 === 0) { g.font = '7px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#ffd166'; g.fillText('♪', p.x + 6, p.y - 30 - (zz * 6 % 4)); }
      }
      if (p.bubble) DTC.People.drawBubble(g, p.bubble.text, p.x, p.y - 30, v, placed);
    }
    // Bàn dơ: dấu DỌN
    for (const t of DTC.Cafe.tables) {
      if (!seats.some(s => s.t === t && s.dirty)) continue;
      const x = t.shape === 'wall' ? 16 : t.x, y = t.y - 20 + Math.round(Math.sin(zz * 5 + t.x));
      R(g, x - 7, y, 14, 8, '#3a2a22'); R(g, x - 6, y + 1, 12, 6, '#fff4c2');
      g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#b0444f'; g.fillText('DỌN', x, y + 6);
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
    if (!DTC.Cafe.open()) {
      const o = DTC.Cafe.hours, x = W / 2, y = 120;
      R(g, x - 40, y - 12, 80, 22, '#3a2a22'); R(g, x - 39, y - 11, 78, 20, '#fff4c2');
      g.font = '8px ' + TEXT; g.fillStyle = '#b0444f'; g.fillText('ĐÓNG CỬA', x, y - 2);
      g.font = '6px ' + TEXT; g.fillStyle = '#5a4636'; g.fillText('Mở ' + o[0] + 'h – ' + o[1] + 'h', x, y + 6);
    }
  }

  DTC.module('CafeScene', {
    place: PLACE,
    init() {
      DTC.Render.layer('cafe-phong', 10, drawBase, PLACE);
      DTC.Render.layer('cafe-nguoi', 20, drawMid, PLACE);
      DTC.Render.layer('cafe-tren', 50, drawTop, PLACE);
      DTC.on('place:change', ({ place }) => { if (place !== PLACE) reset(); });
      for (const ev of ['game:new', 'game:loaded', 'cafe:buy']) DTC.on(ev, () => { seatKey = ''; roomKey = ''; reset(); });
    },
    update,
    // Bấm trong quán: món gọi thêm → mang ra · khách ngồi lâu (đồng hồ) → nhắc khéo · hàng chờ / quầy → pha · bàn dơ → dọn
    tap(x, y) {
      if (!DTC.Cafe.inside) return false;
      ensure();
      const hit = p => Math.abs(p.x - x) <= 8 && y >= p.y - 46 && y <= p.y + 2;
      const lead = p => (p.grp ? p.grp[0] : p);
      const sp = people.filter(p => p.state === 'sit' && hit(p)).map(lead);
      const w = sp.find(p => p.want);
      if (w) return serveMore(w) || true;
      const nh = sp.find(nhacOk);
      if (nh) { nhac(nh); return true; }
      const r = A().rect('quay'), inR = r && x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3];
      if (queued().length && (queued().some(hit) || inR)) return serve() || true;
      const t = DTC.Cafe.tables.find(t => (t.shape === 'wall' ? x <= 30 && Math.abs(t.y - y) <= 12 : Math.abs(t.x - x) <= (t.shape === 'long' ? 26 : 14) && y >= t.y - 18 && y <= t.y + 22));
      if (t && clean(t)) return true;
      if (sp.length) { DTC.UI.toast(sp[0].pinT && !sp[0].seat?.t.outlet ? 'Bàn này không có ổ điện: laptop hết pin là khách về.' : 'Khách đang ngồi. Ngồi lâu mà chưa gọi thêm thì có dấu đồng hồ, bấm để nhắc khéo.', 3000); return true; }
      return false;
    },
    // Nút góc trái dưới (js/ui/cafe-panel.js)
    get counts() { return { queue: queued().length, want: wanting().length, dirty: DTC.Cafe.tables.filter(t => seats.some(s => s.t === t && s.dirty)).length, nhac: sitters().filter(nhacOk).length, sit: people.filter(p => p.state === 'sit').length, seats: seats.length }; },
    serveAll() { serveQ = queued().length; serveT = 0; },
    moreAll() { let n = 0; for (const p of wanting()) if (serveMore(p)) n++; return n; },
    cleanAll() { let n = 0; for (const t of DTC.Cafe.tables) if (clean(t)) n++; return n; },
    // Thử nhanh
    rush(n) { for (let i = 0; i < n; i++) spawn(); },
    get debug() { return { people: people.map(p => p.kind + ':' + p.state + (p.path.length ? '*' : '')), seats: seats.map(s => s.t.id + (s.who ? 'x' : s.dirty ? 'd' : '.')).join(' ') }; },
    get people() { return people; },
    forceSit(kind, tableId, opts) {                      // thử: đặt khách ngồi sẵn ở bàn
      ensure();
      const s = seats.find(s => s.t.id === tableId && free(s)); if (!s) return null;
      const p = newPerson(kind, s.x, s.y);
      Object.assign(p, { state: 'sit', seat: s, sit: 30, sat: 0, dir: s.dir, item: 'traDa', back: route(s).slice(1).reverse() }, opts || {});
      s.who = p; people.push(p);
      return p;
    },
  });
})();
