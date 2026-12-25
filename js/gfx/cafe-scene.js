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
//   Bước 6B: bàn rời giữa quán nằm ở 6 ô (data/cafe.js slots), bấm Bố trí kéo qua ô khác (chấm xanh / đỏ: ghế yên lặng xa / gần bàn nhóm).
//   Tầng 2 (cầu thang tường phải, js/gfx/cafe-lau-art.js): nhóm thuê phòng thì lên lầu (p.fl 1), vào phòng ngồi; xong xuống trả tiền phòng theo giờ
//   ở chân cầu thang. Nút Lên lầu / bấm cầu thang đổi tầng đang xem (fl, CafeScene.setFloor); khách hai tầng vẫn chạy.
//   Wifi yếu mà đông laptop: khách học mới vào ngồi ngắn lại. Trời nóng tháng 4–7 chưa có máy lạnh: khách ngồi ngắn lại.
//   Bước 6C: người làm (Pha chế đứng quầy tự pha · Phục vụ mang món gọi thêm, nhắc khéo nếu bật · Dọn bàn dọn ly dơ), người xin làm đứng vỉa hè.
//   Bước 6D3: khách học / đọc một mình có khi là người thuê dãy Làng ĐH (mặt quen, p.tid, chào chủ trọ). Nghệ sĩ treo tranh: ba khung tranh trên tường
//   sau quầy (đổi tranh mỗi lần bán được). Tối thứ Bảy có người hát: ngồi ghế đẩu cạnh quầy ôm đàn, nốt nhạc bay, khách nhóm khen.
// Lớp vẽ (place 'cafe'): 10 phòng vẽ sẵn · 20 bàn, ghế, đồ trên bàn, người (xếp theo y) · 49 bố trí · 50 bong bóng, dấu, tiền bay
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
  const HPS = () => DTC.Clock.hps;   // giờ game mỗi giây thật (trong quán chậm hơn ngoài hẻm)   // giờ game mỗi giây

  // ----- Chỗ trong quán -----
  const W = 304;
  const DOOR = { x: 162, y: 194 };
  const OWNER = { x: 54, y: 46 };                  // mình đứng sau quầy pha chế
  const QUEUE = [[54, 80], [68, 82], [82, 86], [96, 90], [110, 94], [124, 98]];
  const WAITS = [[140, 170], [170, 170], [140, 180], [172, 180], [134, 160], [176, 160]];   // người trong nhóm đứng đợi ở lối giữa gần cửa
  const HUB = [150, 108];                          // ngã ba giữa quán: từ quầy / cửa tới đây rồi rẽ theo lối (lối giữa x 130–180 luôn trống)
  const LANE = { top: 92, mid: 143, bot: 182 };    // lối đi ngang (giữa hai hàng ô bàn rời); 'left' đi dọc x 46
  const GAC = () => Q().gac;                       // chân / đầu cầu thang lên tầng 2 (tầng trệt)
  const LAU = () => Q().lau;                       // tầng 2: chỗ bước ra (up), lối đi (hall), phòng
  const LA = () => DTC.CafeLauArt;
  let fl = 0;                                      // tầng đang xem: 0 trệt · 1 tầng 2 (khách cả hai tầng vẫn chạy)
  const flOf = p => p.fl || 0;

  let seats = [], seatKey = '', tablesRef = null;
  // Dựng lại ghế khi bàn đổi (nâng cấp, bố trí): giữ người đang ngồi / ly dơ theo mã bàn + thứ tự ghế
  function ensure() {
    if (!DTC.state || !DTC.Cafe.own) return;
    const T = DTC.Cafe.tables;
    if (T === tablesRef) return;
    tablesRef = T;
    const old = new Map(seats.map(s => [s.t.id + '#' + s.i, s]));
    seats = T.flatMap(t => t.seats.map(([dx, dy, dir, lane], i) => ({ t, i, x: t.x + dx, y: t.y + dy, dir, lane, who: null, dirty: false })));
    for (const s of seats) {
      const o = old.get(s.t.id + '#' + s.i);
      if (!o) continue;
      s.dirty = o.dirty;
      if (o.who && o.x === s.x && o.y === s.y) { s.who = o.who; o.who.seat = s; }
      else if (o.who) { const p = o.who; p.seat = null; if (p.lead) out(p); }   // bàn bị dời khi có người (không xảy ra: không cho dời bàn có khách)
    }
    seatKey = T.map(t => t.id).join(',');
  }
  // Lối từ HUB tới ghế (đảo lại là từ ghế ra HUB)
  function route(s) {
    if (s.lane === 'left') return [HUB, [46, HUB[1]], [46, s.y], [s.x, s.y]];
    const ly = LANE[s.lane] || LANE.mid;
    return [HUB, [HUB[0], ly], [s.x, ly], [s.x, s.y]];
  }
  const free = s => !s.who && !s.dirty;
  // Tầng 2: phòng đang có nhóm (mã phòng → trưởng nhóm)
  const busy = {};
  // Phòng trống hợp kiểu phòng (nhom | hop) và đủ ghế cho n người; nhóm chọn phòng nâng cấp tốt nhất trước (Cafe.roomPull)
  function freeRoom(kind, n) {
    const L = DTC.Cafe.rooms.filter(r => r.kind === kind && !busy[r.id] && r.seats >= n);
    return L.sort((a, b) => DTC.Cafe.roomPull(b) - DTC.Cafe.roomPull(a))[0] || null;
  }
  // Chỗ cho khách kiểu kind, n người: { room } (thuê phòng tầng 2) · [ghế…] · null. roll: nhóm thường muốn lên lầu (gacP)
  function placeFor(kind, n, roll) {
    const K = Q().kinds[kind];
    if (K.needHop) { const r = freeRoom('hop', n); return r ? { room: r } : null; }
    if (K.needGac || roll) { const r = freeRoom('nhom', n); if (r) return { room: r }; }
    return findSeats(kind, n);
  }
  // Tìm chỗ cho khách kiểu kind, n người. Trả [ghế…] hoặc null
  function findSeats(kind, n) {
    const K = Q().kinds[kind];
    for (const w of K.want) {
      if (w === 'gac') continue;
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
  const nhacOk = p => { const N = Q().nhac; return DTC.Cafe.rule('ngoi') === 'tudo' && p.state === 'sit' && p.lead && !p.want && !p.moreDone && !p.nhacDone && p.sat >= Math.max(N.min, p.sit * N.after); };

  // ----- Phòng vẽ sẵn (giữ / dẹp kệ, cấp các món gắn tường) -----
  let roomCv = null, roomKey = '';
  const ROOM_UPS = ['lanh', 'trangtri', 'quay', 'wifi', 'sach', 'bang'];
  function roomFor() {
    const C = DTC.Cafe, lv = {};
    for (const id of ROOM_UPS) lv[id] = C.lv(id);
    lv.gac = C.lauBuilt ? 1 : C.lauBuilding ? 'xay' : 0;   // cầu thang lên tầng 2 (đang sửa: rào dây, bảng)
    const fixed = C.tables.filter(t => !t.piece), key = C.shelf + '|' + JSON.stringify(lv) + '|' + fixed.filter(t => t.outlet).map(t => t.id).join(',');
    if (key !== roomKey) { roomKey = key; roomCv = A().room(C.shelf, fixed, lv); }
    return roomCv;
  }

  // Tầng 2 vẽ sẵn theo phòng đã mở
  let lauCv = null, lauKey = '';
  function lauFor() {
    const L = DTC.Cafe.lau, key = L.rooms.join(',') + JSON.stringify(L.up || {});
    if (key !== lauKey || !lauCv) { lauKey = key; lauCv = LA().room(L.rooms, L.up || {}); }
    return lauCv;
  }

  // ----- Khách -----
  function say(p, text, t = 2.2) { p.bubble = { text, t }; }
  function float(text, x, y, money, bad, f = 0) { floats.push({ text, x, y, t: 1.3, money, bad, fl: f }); }
  let forceKind = null;                            // thử nhanh: khách kế là kiểu này
  function pickKind() {
    if (forceKind) return forceKind;
    const C = DTC.Cafe, ids = Object.keys(Q().kinds).filter(k => C.kindShare(k) > 0);
    let r = rnd() * ids.reduce((a, k) => a + C.kindShare(k), 0);
    for (const k of ids) { r -= C.kindShare(k); if (r <= 0) return k; }
    return 'hoc';
  }
  const wantsGac = kind => { const K = Q().kinds[kind], fx = DTC.Cafe.fx; return !!(K.gacP && fx.rooms && rnd() < K.gacP * fx.gacMul); };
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
    if (!K.take && !placeFor(kind, n, !!K.gacP)) {       // hết chỗ hợp (kể cả phòng trên lầu): mua mang đi hoặc ngó rồi đi
      if (rnd() < Qd.fullTake) kind = 'mua';
      else { DTC.Cafe.note('full', n); peek(kind, 'kin'); return; }
    }
    const lead = newPerson(kind, DOOR.x + rr(-6, 6), DOOR.y + 10);
    lead.n = kind === 'mua' ? 1 : n;
    lead.slot = Math.min(queued().length + people.filter(x => x.state === 'in').length, QUEUE.length - 1);
    lead.path = [[DOOR.x, 182], HUB, QUEUE[lead.slot]];
    lead.max = Qd.waitQueue + DTC.Cafe.fx.patience;
    if ((kind === 'hoc' || kind === 'doc') && lead.n === 1) visitTenant(lead);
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
  // Người thuê dãy Làng ĐH ra quán học / đọc (Bước 6D3): mặt quen, chào chủ trọ lúc ngồi
  function visitTenant(p) {
    const St = Q().tenant.study, sing = DTC.Cafe.singing() && DTC.Cafe.artOf('hat');
    if (rnd() >= St.visit || !DTC.Cafe.here) return;
    const L = DTC.Tenants.list().filter(t => St.types.includes(t.type) && !people.some(o => o.tid === t.id) && !(CS() && CS().tenantWorking(t.id)) && !(sing && sing.tid === t.id));
    if (!L.length) return;
    const t = pick(L);
    p.look = JSON.parse(JSON.stringify(t.look)); p.tid = t.id;
  }
  function reslot() { queued().forEach((p, i) => { p.slot = i; p.path = [QUEUE[Math.min(i, QUEUE.length - 1)]]; }); }
  const members = p => p.grp || [p];
  function out(p, line) {
    if (p.lead && p.state === 'sit' && p.sat > 0) {        // tính tiền giờ (luật Giờ ngồi): trả lúc về
      const fee = DTC.Cafe.seatFee(p.sat * HPS(), members(p).length);
      if (fee) { float('+' + DTC.util.money(fee) + ' giờ', p.x, p.y - 44, true, false); DTC.Sound.play('coin'); }
    }
    for (const m of members(p)) {
      if (m.seat) { m.seat.who = null; m.seat.dirty = true; m.seat = null; }
      if (m.room != null) { if (busy[m.room] === p) busy[m.room] = null; m.room = null; }
      const from = m.state === 'sit' || m.state === 'toSeat' ? [...(m.back || [])] : [];
      m.state = 'out'; m.want = null; m.bubble = null;
      m.path = [...from, HUB, [DOOR.x, 182], [DOOR.x, DOOR.y + 12]];
    }
    if (line) say(p, line);
    reslot();
  }
  // Thu tiền một người trong hàng (cả nhóm): chọn món, tính tiền. Đã trả thì đứng chờ nước, không bỏ về.
  function pay(p, who) {
    if (!p || p.paid) return false;
    DTC.Sound.play('click');
    if (who) thu.bob = 0.35; else ownerT = 0.35;
    const grp = members(p);
    let sum = 0;
    for (const m of grp) { m.item = DTC.Cafe.pickDrink(p.kind === 'mua' ? 'mua' : p.kind); sum += DTC.Cafe.sell(m.item); }
    float('+' + DTC.util.money(sum), p.x, p.y - 34, true, false);
    DTC.Sound.play('coin');
    for (let i = 0; i < 3; i++) coins.push({ x: p.x, y: p.y - 30, vx: rr(-30, 30), vy: rr(-50, -20), t: 0.7 });
    p.paid = true;
    return true;
  }
  // Mình bấm: thu tiền người đầu hàng (nếu chưa) rồi pha luôn
  function serve() {
    const head = queued()[0];
    if (!head) return false;
    pay(head);
    return make();
  }
  // Pha nước cho người đầu hàng đã trả tiền (cả nhóm), tìm chỗ
  function make(who) {
    const head = queued()[0];
    if (!head || !head.paid) return false;
    if (who) pha.bob = 0.35; else ownerT = 0.35;
    const Qd = Q(), grp = members(head), C = DTC.Cafe;
    let kind = head.kind, spots = kind === 'mua' ? null : placeFor(kind, grp.length, wantsGac(kind));
    if (kind !== 'mua' && !spots) { kind = 'mua'; say(head, pick(Qd.lines.mang)); DTC.Cafe.note('take', grp.length); }
    if (kind === 'mua') {
      if (head.kind === 'mua') DTC.Cafe.note('take');
      for (const m of grp) { m.state = 'out'; m.path = [HUB, [DOOR.x, 182], [DOOR.x, DOOR.y + 12]]; }
      reslot();
      return true;
    }
    DTC.Cafe.guest(grp.length);
    const K = Qd.kinds[head.kind];
    if (spots.room) {                                    // thuê phòng tầng 2: cả nhóm đi theo lối giữa tới cầu thang, lên lầu
      const r = spots.room, G = GAC();
      busy[r.id] = head;
      head.sit = rr(G.sit[0], G.sit[1]) * DTC.Cafe.roomSit(r); head.sat = 0; head.roomPrice = DTC.Cafe.roomPrice(r);
      say(head, pick(r.kind === 'hop' ? Qd.lines.hop : Qd.lines.gac));
      grp.forEach((m, i) => { m.state = 'toGac'; m.room = r.id; m.ri = i; m.path = [[HUB[0], LANE.mid + (i % 2) * 2], [G.foot[0] - 2, LANE.mid + (i % 2) * 2], G.foot, G.top]; });
      reslot();
      return true;
    }
    const sit = rr(K.sit[0], K.sit[1]) * C.sitMul;
    head.moreAt = rnd() < C.moreP(head.kind) ? sit * rr(Qd.moreAt[0], Qd.moreAt[1]) : null;
    head.twoDone = false;
    if (C.hotMul('sit') < 1 && rnd() < 0.35) say(head, pick(Qd.lines.nong));
    else if (C.rule('ngoi') === 'gio' && rnd() < 0.3) say(head, pick(Qd.lines.gio));
    else if (C.hours[1] > 22 && DTC.Clock.hour >= 21 && rnd() < 0.3) say(head, pick(Qd.lines.khuya));
    grp.forEach((m, i) => {
      const s = spots[i];
      s.who = m; m.seat = s; m.state = 'toSeat'; m.sit = sit; m.sat = 0;
      m.pinT = K.laptop && !s.t.outlet ? rr(Qd.pin[0], Qd.pin[1]) : 0;
      if (K.laptop && s.t.outlet && C.sacFee(1)) float('+' + DTC.util.money(C.ruleOpt('sac').fee) + ' sạc', s.x, s.y - 30, true, false);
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
  function nhac(p, staff) {
    const N = Q().nhac;
    p.nhacDone = true;
    DTC.Sound.play('click');
    if (rnd() < (staff ? DTC.Cafe.nhacOkP : N.ok)) {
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

  // Tầng 2: lên tới đầu cầu thang thì bước ra lối đi, vào phòng, tới ghế (ghế phía dưới bàn đi vòng bên trái)
  function roomPath(r, s) {
    const Lu = LAU(), d = LA().door(r), t = LA().table(r), ty = Lu.roomTop + 16;
    const p = [[Lu.up[0], Lu.hall], [d.cx, Lu.hall], [d.cx, ty]];
    if (s.side === 'D') { const ax = r.x + 5; p.push([ax, ty], [ax, s.y + 2]); }
    else p.push([s.x, ty]);
    p.push([s.x, s.y]);
    return p;
  }
  function upstairs(m) {
    const r = DTC.Cafe.roomData(m.room), s = r && LA().seats(r)[m.ri || 0];
    if (!s) { m.state = 'room'; return; }
    const Lu = LAU();
    m.fl = 1; m.x = Lu.up[0]; m.y = Lu.up[1] + 6; m.lseat = s;
    m.path = roomPath(r, s); m.back = m.path.slice(0, -1).reverse();
    m.state = 'toRoom';
  }
  // Nhóm trong phòng ngồi xong: trả phòng, ra lối đi, xuống cầu thang (trưởng nhóm trả tiền ở chân cầu thang)
  function roomOut(p) {
    if (p.room != null && busy[p.room] === p) busy[p.room] = null;
    const Lu = LAU();
    members(p).forEach((m, i) => { m.state = 'upOut'; m.path = [...(m.back || []), [Lu.up[0], Lu.up[1] + 4 + i * 2]]; });
  }
  function gacDown(m, i) {
    const G = GAC();
    m.room = null; m.fl = 0; m.state = 'gacDown'; m.x = G.top[0]; m.y = G.top[1] - (i || 0) * 3; m.path = [G.foot];
  }

  // ----- Người làm trong quán (Bước 6C, js/systems/cafe-staff.js) -----
  //   Pha chế đứng quầy cạnh mình, tự pha cho người đầu hàng. Phục vụ đi mang món gọi thêm (và nhắc khéo nếu bật). Dọn bàn đi dọn ly dơ.
  //   Người đi làm thì đứng ở mép bàn (điểm cuối lối đi trước ghế), xong việc về chỗ đứng (data/cafe.js staff.roles spot).
  const CS = () => DTC.CafeStaff;
  const spotOf = id => CS().info(id).spot;
  // Đi làm hôm nay, quán mở hoặc còn khách; đóng cửa rồi mà còn ly dơ thì người dọn dọn nốt mới về
  const onDuty = id => !!DTC.state && !!CS() && CS().ready && CS().has(id) && (DTC.Cafe.open() || people.length > 0 || (id === 'c-don' && crew['c-don'].on && seats.some(s => s.dirty)));
  const effOf = id => (onDuty(id) ? CS().eff(id) : 0);
  const pha = { t: 0, bob: 0 }, thu = { t: 0, bob: 0 };
  // Thu ngân thu tiền người tới trước nhất trong mấy chỗ đầu hàng (đứng yên rồi, chưa trả)
  const payNext = () => queued().slice(0, 3).find(p => !p.paid && p.path.length === 0);
  const walker = () => ({ x: 0, y: 0, path: [], back: [], state: 'idle', cur: null, t: 0, dir: 'down', frame: 0, walkT: 0, on: false });
  const crew = { 'c-phuc': walker(), 'c-don': walker() };
  // Việc của phục vụ: món gọi thêm (sắp hết kiên nhẫn trước) · nhắc khéo khách ngồi lâu (bật ở bảng quán)
  function phucJob() {
    const w = wanting().filter(p => p.seat).sort((a, b) => a.want.t - b.want.t)[0];
    if (w) return { kind: 'more', p: w, s: w.seat, ok: () => !!w.want && w.state === 'sit' };
    if (DTC.Cafe.nhacAuto) { const n = sitters().find(p => p.seat && nhacOk(p)); if (n) return { kind: 'nhac', p: n, s: n.seat, ok: () => nhacOk(n) }; }
    return null;
  }
  function donJob(w) {
    const d = seats.filter(s => s.dirty && !s.who);
    if (!d.length) return null;
    d.sort((a, b) => Math.hypot(a.x - w.x, a.y - w.y) - Math.hypot(b.x - w.x, b.y - w.y));
    const s = d[0];
    return { kind: 'don', s, ok: () => seats.some(o => o.t === s.t && o.dirty) };
  }
  function goJob(w, j) {
    const r = route(j.s), to = r.slice(1, -1);                 // đứng ở lối đi trước ghế
    w.cur = j; w.state = 'go';
    w.path = [...w.back, ...(w.back.length ? [] : [HUB]), ...to];
    w.back = to.slice().reverse().concat([HUB]);
  }
  function goHome(w, id) { w.cur = null; w.state = 'back'; w.path = [...w.back, spotOf(id)]; w.back = []; }
  function walkW(w, dt, mul) {
    const sp = SPEED * WM() * Math.max(0.6, mul) * dt;
    while (w.path.length) {
      const [tx, ty] = w.path[0], dx = tx - w.x, dy = ty - w.y, d = Math.hypot(dx, dy);
      if (d < 0.5) { w.path.shift(); continue; }
      const k = Math.min(1, sp / d);
      w.x += dx * k; w.y += dy * k;
      w.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
      w.walkT += dt; w.frame = Math.floor(w.walkT / (DTC.CONFIG.people.stepSec || 0.1)) % 2 + 1;
      return false;
    }
    w.frame = 0;
    return true;
  }
  function updateWalker(id, dt, find, work, act) {
    const w = crew[id];
    if (!onDuty(id)) { w.on = false; return; }
    if (!w.on) { const sp = spotOf(id); Object.assign(w, walker(), { on: true, x: sp[0], y: sp[1] }); }
    const mul = Math.max(0.3, effOf(id));
    if (w.state === 'idle' || w.state === 'back') {
      const j = find(w);
      if (j) { goJob(w, j); return; }
      if (w.state === 'back' && walkW(w, dt, mul)) { w.state = 'idle'; w.dir = 'down'; }
      return;
    }
    if (!w.cur.ok()) { const j = find(w); if (j) goJob(w, j); else goHome(w, id); return; }
    if (w.state === 'go') { if (walkW(w, dt, mul)) { w.state = 'work'; w.t = work / mul; w.dir = w.cur.s.lane === 'left' ? 'left' : w.cur.s.y < w.y ? 'up' : 'down'; } }
    else if (w.state === 'work' && (w.t -= dt) <= 0) {
      act(w.cur);
      const j = find(w);
      if (j) goJob(w, j); else goHome(w, id);
    }
  }
  function updateCrew(dt) {
    if (pha.bob > 0) pha.bob -= dt;
    if (thu.bob > 0) thu.bob -= dt;
    const et = effOf('c-thu'), np = payNext();
    if (et > 0 && np) { if ((thu.t += dt * et) >= CS().info('c-thu').gap) { thu.t = 0; pay(np, 'c-thu'); } }
    else thu.t = 0;
    const e = effOf('c-pha'), head = queued()[0];
    if (e > 0 && head && head.paid && head.path.length === 0) { if ((pha.t += dt * e) >= CS().info('c-pha').gap) { pha.t = 0; make('c-pha'); } }
    else pha.t = 0;
    const R0 = n => CS().info(n);
    updateWalker('c-phuc', dt, phucJob, R0('c-phuc').work, j => { if (j.kind === 'more') serveMore(j.p); else nhac(j.p, true); });
    updateWalker('c-don', dt, donJob, R0('c-don').clean, j => { if (clean(j.s.t, true)) float('Dọn xong', j.s.t.x, j.s.t.y - 14, false, false); });
  }
  // Người xin làm quán (Hire.cafeCands) đứng đợi trên vỉa hè bên phải cửa, cặp trên đầu; bấm vào là phỏng vấn
  function candSpots() {
    if (!DTC.Hire || !DTC.Hire.ready || !DTC.Cafe.own) return [];
    return DTC.Hire.cafeCands.map((c, i) => ({ c, x: 192 + i * 13, y: 204 }));
  }

  let lastDay = null;
  function update(dt) {
    if (!DTC.state || !DTC.Cafe.inside) { if (people.length) reset(); return; }
    ensure();
    // Qua ngày mới: hôm qua có người dọn đi làm thì ly dơ còn lại họ dọn trước khi về (đêm trôi nhanh, không kịp đi từng bàn)
    const dayNow = DTC.state.time.m * 100 + DTC.state.time.day;
    if (lastDay != null && dayNow !== lastDay && crew['c-don'].on) for (const st of seats) if (!st.who) st.dirty = false;
    lastDay = dayNow;
    const Qd = Q(), open = DTC.Cafe.open();
    acc += DTC.Cafe.rate() * HPS() * dt;
    while (acc >= 1) { acc -= 1; spawn(); }
    updateCrew(dt);
    if (serveQ > 0) { serveT -= dt; if (serveT <= 0) { serveQ--; serveT = 0.3; if (!serve()) serveQ = 0; } }
    if (ownerT > 0) ownerT -= dt;
    if (DTC.Cafe.singing()) { sing.t -= dt; if (sing.t <= 0) { sing.t = rr(3, 6); sing.bubble = { text: pick(Qd.lines.hat), t: 2.4 }; } }
    else sing.bubble = null;
    if (sing.bubble && (sing.bubble.t -= dt) <= 0) sing.bubble = null;
    if (!open && Qd.closeLeave) for (const p of people) {
      if (p.lead && ['queue', 'sit', 'toSeat', 'in'].includes(p.state)) out(p, p.state === 'sit' ? pick(Qd.lines.dong) : null);
      else if (p.lead && p.state === 'room') p.sit = Math.min(p.sit, p.sat);   // trên lầu: xuống trả tiền rồi về
    }
    for (const p of people.slice()) {
      if (p.bubble && (p.bubble.t -= dt) <= 0) p.bubble = null;
      const at = walk(p, dt);
      if (p.state === 'in' && at) { p.state = 'queue'; p.t = 0; p.dir = 'up'; }
      else if (p.state === 'peek' && at) { say(p, pick(p.why === 'lau' ? Qd.lines.lau : Qd.lines.kin)); p.state = 'out'; p.path = [[DOOR.x, DOOR.y + 12]]; }
      else if (p.state === 'wait' && at) p.dir = 'up';
      else if (p.state === 'queue') {
        if (at) p.dir = p.slot === 0 ? 'up' : 'left';
        if (!p.paid) p.t += dt;                         // đã trả tiền thì đứng chờ nước
        if (p.t > p.max) { DTC.Cafe.note('wait', p.n); float('−' + p.n + ' khách', p.x, p.y - 34, false, true); out(p, pick(Qd.lines.lau)); }
      } else if (p.state === 'toSeat' && at) {
        p.state = 'sit'; p.dir = p.seat.dir;
        if (p.tid && rnd() < 0.7) say(p, pick(DTC.Cafe.thiNow ? Qd.lines.nguoiThueThi : Qd.lines.nguoiThue), 2.6);
        else if (p.lead && p.kind === 'nhom' && DTC.Cafe.singing() && rnd() < 0.35) say(p, pick(Qd.lines.nghe));
        if (p.lead && p.kind === 'doc') {                // mượn sách (luật quán): mất một cuốn / mua sách cũ
          const b = DTC.Cafe.bookSit(rnd);
          if (b === 'ban') { say(p, pick(Qd.lines.sachMua)); float('+' + DTC.util.money(DTC.Cafe.ruleOpt('sach').price) + ' sách', p.x, p.y - 34, true, false); }
          else if (b === 'mat') float('Mất một cuốn sách', p.x, p.y - 34, false, true);
          else if (rnd() < 0.4) say(p, pick(Qd.lines.sach));
        }
        if (p.lead && Qd.kinds[p.kind].laptop && !p.wifiChecked) {   // wifi yếu mà đông laptop: ngồi ngắn lại
          p.wifiChecked = true;
          const n = people.filter(o => o !== p && o.state === 'sit' && Qd.kinds[o.kind].laptop).length;
          if (n >= DTC.Cafe.fx.wifi) { p.sit = p.sat + Math.max(0, p.sit - p.sat) * Qd.wifiSlow; p.slow = true; say(p, pick(Qd.lines.wifi)); DTC.Cafe.note('wifi'); }
        }
      } else if (p.state === 'toGac' && at) {
        upstairs(p);                                     // lên tới đầu cầu thang: sang tầng 2
      } else if (p.state === 'toRoom' && at) {
        p.state = 'room'; p.dir = p.lseat ? p.lseat.dir : 'down';
      } else if (p.state === 'room' && p.lead) {
        if (members(p).every(m => m.state === 'room')) p.sat += dt;   // đủ nhóm mới tính giờ
        if (p.sat >= p.sit && members(p).every(m => m.state === 'room')) roomOut(p);
      } else if (p.state === 'upOut' && at) {
        gacDown(p, members(p).indexOf(p));
      } else if (p.state === 'gacDown' && at) {
        if (p.lead) {                                    // xuống tới chân cầu thang: trả tiền phòng
          const price = DTC.Cafe.gacPay(p.sat * HPS(), p.roomPrice);
          float('+' + DTC.util.money(price) + ' phòng', p.x, p.y - 34, true, false);
          DTC.Sound.play('coin');
          if (rnd() < 0.5) say(p, pick(p.kind === 'hop' ? Qd.lines.hopXong : Qd.lines.gacXong));
        }
        p.state = 'out'; p.path = [[GAC().foot[0] - 2, LANE.mid], [HUB[0] + 10, LANE.mid], [DOOR.x, 182], [DOOR.x, DOOR.y + 12]];
      } else if (p.state === 'sit' && p.lead) {
        p.sat += dt;
        const K = Qd.kinds[p.kind];
        if (K.quiet && !p.noisy && noisyNear(p)) {     // ồn: về sớm hơn
          p.noisy = true; p.sit = p.sat + Math.max(0, p.sit - p.sat) * Qd.noiseMul;
          say(p, pick(Qd.lines.on)); DTC.Cafe.note('on');
        }
        if (p.pinT && p.sat >= p.pinT && p.sat < p.sit) { DTC.Cafe.note('pin'); out(p, pick(Qd.lines.pin)); continue; }
        const two = DTC.Cafe.twoAt;                      // luật 2 tiếng: tới giờ mà chưa gọi thêm thì quán nhắc
        if (two && !p.twoDone && !p.want && !p.moreDone && p.sat >= p.sit * two) {
          p.twoDone = true;
          if (DTC.Cafe.twoHours(p.kind, rnd) === 'ok') { p.moreDone = true; p.food = true; say(p, pick(Qd.lines.luatOk)); float('+ gọi thêm', p.x, p.y - 34, true, false); DTC.Sound.play('coin'); }
          else { float('Bực mình', p.x, p.y - 34, false, true); out(p, pick(Qd.lines.luatBuc)); continue; }
        }
        if (p.moreAt != null && !p.want && !p.moreDone && p.sat >= p.moreAt) { p.want = { item: DTC.Cafe.pickMore(p.kind), t: Qd.moreWait }; say(p, pick(Qd.lines.them)); }
        if (p.want && (p.want.t -= dt) <= 0) { p.want = null; p.moreDone = true; DTC.Cafe.note('moreMiss'); say(p, pick(Qd.lines.thoi)); }
        if (p.sat >= p.sit) { if (rnd() < 0.25) say(p, pick(Qd.lines.vui)); out(p); }
      } else if (p.state === 'out' && at) people.splice(people.indexOf(p), 1);
    }
    for (const f of floats.slice()) { f.t -= dt; f.y -= 12 * dt; if (f.t <= 0) floats.splice(floats.indexOf(f), 1); }
    for (const k of coins.slice()) { k.t -= dt; k.x += k.vx * dt; k.y += k.vy * dt; k.vy += 160 * dt; if (k.t <= 0) coins.splice(coins.indexOf(k), 1); }
  }
  const sing = { t: 1, bubble: null };            // người hát tối thứ Bảy (Bước 6D3)
  function reset() {
    people.length = 0; floats.length = 0; coins.length = 0; acc = 0; serveQ = 0;
    for (const k in busy) delete busy[k];
    pha.t = 0; for (const w of Object.values(crew)) w.on = false;
    for (const s of seats) s.who = null;
  }

  // ----- Vẽ -----
  function drawBase(g) {
    R(g, -400, -200, W + 800, 600, '#2b2228');
    if (!DTC.state || !DTC.Cafe.own) return;
    ensure();
    if (fl === 1) {                                     // tầng 2: phòng trống tắt đèn (tối hơn), phòng có nhóm sáng
      g.drawImage(lauFor(), 0, 0);
      LA().labels(g, DTC.Cafe.lau.rooms);
      const t = LAU().roomTop;
      for (const r of DTC.Cafe.rooms) if (!busy[r.id] && !people.some(p => p.room === r.id)) { g.fillStyle = 'rgba(28, 22, 40, 0.28)'; g.fillRect(r.x, t + 10, r.w, A().BOT - t - 10); }
      return;
    }
    g.drawImage(roomFor(), 0, 0);
    for (const t of DTC.Cafe.tables) if (t.shape === 'round') A().rug(g, t);   // thảm dưới bàn tròn (theo ô)
    const art = DTC.Cafe.artOf('tranh');
    if (art) paintings(g, art.sold);
  }
  // Tranh người thuê nghệ sĩ treo bán trên tường sau quầy (thay kệ ly); bán được một bức thì treo bức mới (màu theo số đã bán)
  const PAINT = ['#e5734b', '#4f8ac9', '#f2c14e', '#6aa65a', '#b5523b', '#8a6fc0', '#e8a0b8', '#3f6b4f', '#d9a35a'];
  function paintings(g, sold) {
    R(g, 62, 6, 40, 20, '#efe0c2');
    const F = [[64, 8, 11, 14], [77, 7, 12, 16], [91, 8, 10, 13]];
    F.forEach(([x, y, w, h], i) => {
      const c = k => PAINT[(sold * 3 + i * 2 + k) % PAINT.length];
      R(g, x - 1, y - 1, w + 2, h + 2, '#6d4c35'); R(g, x, y, w, h, c(0));
      R(g, x, y + Math.round(h * 0.6), w, h - Math.round(h * 0.6), c(1));                 // nền dưới (đồi, biển…)
      R(g, x + 2 + (i % 2) * 3, y + 2, 3, 3, c(2));                                         // mặt trời, bông hoa
      R(g, x + 1, y + Math.round(h * 0.6) - 1, w - 2, 1, c(4));
      R(g, x + w / 2 - 1, y - 3, 2, 2, '#5a4636');                                          // đinh treo
      R(g, x + 1, y + h + 2, 6, 3, '#fff4d8'); R(g, x + 2, y + h + 3, 4, 1, '#b0444f');   // thẻ giá
    });
  }
  // Tầng 2: bàn, ghế trong phòng đã mở, nhóm đang ngồi (ly, laptop trên bàn), người đi lối đi
  function drawLau(g) {
    const list = [], UP = DTC.Cafe.lau.up || {};
    for (const r of DTC.Cafe.rooms) {
      const t = LA().table(r), ss = LA().seats(r), u = UP[r.id] || {}, lvGhe = LA().chairLv(r, u);
      list.push({ y: t.y + 8, f: () => {
        if (t.shape === 'meet') LA().meetTable(g, t.x, t.y, (u.gheHop || 0) >= 2); else A().table(g, t);
        LA().tableDeco(g, r, u);
        for (const p of people) if (p.room === r.id && p.state === 'room' && p.lseat) {
          const s = p.lseat, y = s.dir === 'down' ? t.y - 1 : t.y + 2, K = Q().kinds[p.kind];
          if (K.needHop) A().book(g, s.x - 3, y, '#f4f1ea'); else A().laptop(g, s.x - 1, y - (s.dir === 'down' ? 1 : -1), s.dir === 'down');
          if (p.item) A().cup(g, s.x + 4, y - 1, DTC.Cafe.item(p.item).color);
        }
      } });
      for (const s of ss) {
        list.push({ y: s.y - 0.5, f: () => A().chair(g, s, t, lvGhe) });
        if (s.dir === 'up') list.push({ y: s.y + 0.5, f: () => A().chairBack(g, s, t, lvGhe) });
      }
    }
    for (const p of people) if (flOf(p) === 1) list.push({ y: p.y, f: () => DTC.Sprites.draw(g, p.look, p.x, p.y, p.dir, p.frame, 'vui') });
    list.sort((a, b) => a.y - b.y).forEach(o => o.f());
  }
  function drawMid(g) {
    if (!DTC.state || !DTC.Cafe.own) return;
    if (fl === 1) { drawLau(g); return; }
    const list = [], tables = DTC.Cafe.tables, lvGhe = DTC.Cafe.lv('ghe');
    const dragId = drag && drag.moved ? drag.id : null;
    for (const t of tables) if (t.piece !== dragId) list.push({ y: t.shape === 'arm' ? t.y - 13 : t.y + 8, f: () => drawTable(g, t) });
    for (const s of seats) {
      if (dragId && s.t.piece === dragId) continue;
      list.push({ y: s.y - 0.5, f: () => A().chair(g, s, s.t, lvGhe) });
      if (s.dir === 'up') list.push({ y: s.y + 0.5, f: () => A().chairBack(g, s, s.t, lvGhe) });
    }
    for (const p of people) if (flOf(p) === 0 && p.state !== 'room') list.push({ y: p.y, f: () => {
      const mood = p.state === 'queue' && p.t > p.max * 0.6 ? 'gian' : p.noisy ? 'binh' : 'vui';
      DTC.Sprites.draw(g, p.look, p.x, p.y, p.dir, p.frame, mood);
      if (p.state === 'queue' && p.paid && p.lead) { const bx = p.x + 4, by = p.y - 31; R(g, bx, by, 5, 6, '#f4efe2'); R(g, bx + 1, by + 1, 3, 1, '#9aa3ad'); R(g, bx + 1, by + 3, 3, 1, '#4fae6f'); }   // phiếu order: đã trả tiền, chờ nước
      if ((p.state === 'toSeat' || p.state === 'out') && p.item) A().cup(g, p.x + 3, p.y - 14, DTC.Cafe.item(p.item).color);
    } });
    list.push({ y: OWNER.y, f: () => DTC.Sprites.draw(g, DTC.Profile.look, OWNER.x, OWNER.y + (ownerT > 0 ? 1 : 0), 'down', 0, queued().length > 3 ? 'binh' : 'vui') });
    // Người làm đang ở quán · người xin làm đứng đợi ngoài cửa
    if (CS() && CS().ready) {
      for (const [id, o] of [['c-pha', pha], ['c-thu', thu]]) if (onDuty(id)) { const x = CS().get(id), [sx, sy] = spotOf(id); list.push({ y: sy, f: () => DTC.Sprites.draw(g, x.look, sx, sy + (o.bob > 0 ? 1 : 0), 'down', 0, 'vui') }); }
      for (const id of ['c-phuc', 'c-don']) {
        const w = crew[id], x = CS().get(id);
        if (w.on && x) list.push({ y: w.y, f: () => DTC.Sprites.draw(g, x.look, w.x, w.y + (w.state === 'work' ? 1 : 0), w.dir, w.frame, 'vui') });
      }
    }
    const hat = DTC.Cafe.singing() && DTC.Cafe.artOf('hat');
    if (hat) { const [sx, sy] = Q().tenant.art.spot; list.push({ y: sy, f: () => singer(g, hat, sx, sy) }); }
    candSpots().forEach(({ c, x, y }) => list.push({ y, f: () => { DTC.Sprites.draw(g, c.look, x, y, 'up', 0, 'binh'); DTC.HireScene.badge(g, x - 3, y - 38 + Math.round(Math.sin(performance.now() / 250 + x)), !!c.known); } }));
    list.sort((a, b) => a.y - b.y).forEach(o => o.f());
  }
  // Người hát tối thứ Bảy: ghế đẩu, ôm đàn (thùng đàn trước bụng, cần đàn chéo), nhún theo nhịp
  function singer(g, a, x, y) {
    const zz = performance.now() / 1000, bob = Math.floor(zz * 3) % 2;
    R(g, x - 5, y - 4, 10, 2, '#8a5a3a'); R(g, x - 4, y - 2, 1, 4, '#6d4c35'); R(g, x + 3, y - 2, 1, 4, '#6d4c35');   // ghế đẩu
    DTC.Sprites.draw(g, a.look, x, y - 2 + bob, 'down', 0, 'vui');
    const gx = x - 4, gy = y - 12 + bob;
    R(g, gx, gy, 8, 6, '#c9853f'); R(g, gx + 1, gy + 1, 6, 4, '#e0a35a'); R(g, gx + 3, gy + 2, 2, 2, '#3a2418');        // thùng đàn
    for (let i = 0; i < 6; i++) R(g, gx + 7 + i, gy - 1 - i, 1, 1, '#6d4c35');                                          // cần đàn
    R(g, gx + 12, gy - 7, 2, 2, '#3a2418');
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
    if (fl === 1) lauTop(g, zz);
    for (const p of people) {
      if (flOf(p) !== fl) continue;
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
    const hat = DTC.Cafe.singing() && DTC.Cafe.artOf('hat');
    if (hat) {
      const [sx, sy] = Q().tenant.art.spot;
      g.font = '7px ' + TEXT; g.textAlign = 'center';
      for (let i = 0; i < 2; i++) { const k = (zz * 0.6 + i * 0.5) % 1; g.globalAlpha = 1 - k; g.fillStyle = i ? '#ffd166' : '#f2a6c0'; g.fillText(i ? '♫' : '♪', sx + 8 + i * 4 + Math.sin(zz * 3 + i) * 2, sy - 30 - k * 14); }
      g.globalAlpha = 1;
      if (sing.bubble) DTC.People.drawBubble(g, sing.bubble.text, sx, sy - 32, v, placed);
    }
    // Bàn dơ: dấu DỌN
    if (fl === 0) for (const t of DTC.Cafe.tables) {
      if (!seats.some(s => s.t === t && s.dirty)) continue;
      const x = t.shape === 'wall' ? 16 : t.x, y = t.y - 20 + Math.round(Math.sin(zz * 5 + t.x));
      R(g, x - 7, y, 14, 8, '#3a2a22'); R(g, x - 6, y + 1, 12, 6, '#fff4c2');
      g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#b0444f'; g.fillText('DỌN', x, y + 6);
    }
    const cs = DTC.ShopScene.coinSmall;
    if (fl === 0) for (const k of coins) { g.globalAlpha = Math.min(1, k.t * 3); g.drawImage(cs, Math.round(k.x) - 2, Math.round(k.y) - 2); }
    g.globalAlpha = 1; g.textAlign = 'center';
    for (const f of floats) {
      if ((f.fl || 0) !== fl) continue;
      g.globalAlpha = Math.min(1, f.t * 1.5);
      g.font = f.money ? '900 8px "Nunito", sans-serif' : '800 6px "Nunito", sans-serif';
      g.lineJoin = 'round'; g.lineWidth = f.money ? 2 : 1.5; g.strokeStyle = '#3a2a22';
      g.strokeText(f.text, Math.round(f.x), Math.round(f.y));
      g.fillStyle = f.money ? '#ffd166' : f.bad ? '#e5534b' : '#7fd08f';
      g.fillText(f.text, Math.round(f.x), Math.round(f.y));
    }
    g.globalAlpha = 1;
    // Bảng tầng 2 trên đầu cầu thang: mỗi phòng một ô (xanh trống, cam có nhóm; phòng họp ô rộng). Đang sửa: bảng ĐANG SỬA
    const RM = DTC.Cafe.rooms;
    if (fl === 0 && (RM.length || DTC.Cafe.lauBuilding)) {
      const G = GAC(), x = G.top[0], y = G.top[1] - 18, w = RM.length ? 4 + RM.reduce((a, r) => a + (r.kind === 'hop' ? 9 : 7), 0) : 30;
      R(g, x - w / 2 - 1, y - 1, w + 2, 12, '#3a2a22'); R(g, x - w / 2, y, w, 10, '#fff4d8');
      let bx = x - w / 2 + 3;
      for (const r of RM) { const bw = r.kind === 'hop' ? 7 : 5; R(g, bx, y + 3, bw, 5, busy[r.id] ? '#f2994a' : r.kind === 'hop' ? '#7fb8e8' : '#7fd08f'); bx += bw + 2; }
      if (!RM.length) { g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#b0444f'; g.fillText('ĐANG SỬA', x, y + 7); }
      g.font = '6px ' + TEXT; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 2; g.strokeStyle = '#3a2a22';
      g.strokeText('LẦU 2', x, y - 2); g.fillStyle = '#ffd166'; g.fillText('LẦU 2', x, y - 2);
    }
    if (!DTC.Cafe.open()) {
      const o = DTC.Cafe.hours, x = W / 2, y = 120;
      R(g, x - 40, y - 12, 80, 22, '#3a2a22'); R(g, x - 39, y - 11, 78, 20, '#fff4c2');
      g.font = '8px ' + TEXT; g.fillStyle = '#b0444f'; g.fillText('ĐÓNG CỬA', x, y - 2);
      g.font = '6px ' + TEXT; g.fillStyle = '#5a4636'; g.fillText('Mở ' + o[0] + 'h – ' + o[1] + 'h', x, y + 6);
    }
  }

  // Tầng 2: đèn phòng có nhóm, thanh giờ trên cửa, bảng cầu thang XUỐNG
  function lauTop(g, zz) {
    const t = LAU().roomTop;
    const UP = DTC.Cafe.lau.up || {};
    for (const r of DTC.Cafe.rooms) {
      const lead = busy[r.id], d = LA().door(r);
      LA().live(g, r, UP[r.id] || {}, !!lead && lead.state === 'room', zz);
      if (!lead) continue;
      g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255, 210, 140, 0.10)';
      g.fillRect(r.x, t + 10, r.w, A().BOT - t - 10); g.globalCompositeOperation = 'source-over';
      if (lead.state === 'room' && lead.sit) {                                       // thanh giờ còn lại trên cửa
        const k = Math.max(0, 1 - lead.sat / lead.sit), bx = d.x, by = t - 9;
        R(g, bx - 1, by, d.w + 2, 4, '#3a2a22'); R(g, bx, by + 1, Math.max(1, Math.round(d.w * k)), 2, '#f2994a');
      }
    }
    const x = 292, y = 158 + Math.round(Math.sin(zz * 3));
    R(g, x - 13, y, 26, 11, '#3a2a22'); R(g, x - 12, y + 1, 24, 9, '#fff4d8');
    g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#3a2a22'; g.fillText('▼ XUỐNG', x, y + 8);
  }
  function setFloor(n) {
    n = n === 1 && DTC.state && DTC.Cafe.lauBuilt ? 1 : 0;
    if (n === fl) return;
    if (n === 1) setArrange(false);
    fl = n;
    DTC.emit('cafe:floor', { floor: n });
  }

  // ----- Bố trí (Bước 6B): kéo bàn rời giữa 6 ô; ô có bàn thì hai bàn đổi chỗ -----
  let arrange = false, drag = null;
  const SLOT_BOX = [-30, -14, 60, 40];             // khung một ô quanh tâm (x, y): bàn + ghế trên dưới
  const slotAt = (x, y) => Q().slots.find(o => x >= o.x + SLOT_BOX[0] && x <= o.x + SLOT_BOX[0] + SLOT_BOX[2] && y >= o.y + SLOT_BOX[1] && y <= o.y + SLOT_BOX[1] + SLOT_BOX[3]);
  const nearSlot = (x, y) => { let b = null, bd = 34; for (const o of Q().slots) { const d = Math.hypot(o.x - x, o.y + 4 - y); if (d < bd) { bd = d; b = o; } } return b; };
  const pieceBusy = id => seats.some(s => s.t.piece === id && s.who);
  // Ghế theo bố trí lay { bàn rời: ô }: [{ x, y, kind }] (bàn cố định + bàn rời)
  function seatsFor(lay) {
    const Qd = Q(), out = [];
    for (const t of DTC.Cafe.tables) if (!t.piece) for (const [dx, dy] of t.seats) out.push({ x: t.x + dx, y: t.y + dy, kind: t.kind });
    for (const pc of DTC.Cafe.pieces) {
      const sl = Qd.slots.find(o => o.id === lay[pc.id]), ty = Qd.types[pc.type];
      if (!sl) continue;
      for (const [tx, ty2] of ty.tables) for (const [dx, dy] of ty.seats) out.push({ x: sl.x + tx + dx, y: sl.y + ty2 + dy, kind: ty.kind });
    }
    return out;
  }
  // Ghế yên lặng (bàn đơn, ghế đọc sách) có bị bàn nhóm gần quá không: [{ x, y, loud }]
  function quietMap(lay) {
    const all = seatsFor(lay), loud = all.filter(o => o.kind === 'nhom'), R0 = Q().noiseR;
    return all.filter(o => o.kind !== 'nhom').map(o => ({ x: o.x, y: o.y, loud: loud.some(l => Math.hypot(l.x - o.x, l.y - o.y) <= R0) }));
  }
  function proposed() {
    const cur = DTC.Cafe.slotOf;
    if (!drag || !drag.moved || !drag.to || drag.to.id === cur[drag.id]) return cur;
    const L = Object.assign({}, cur), other = Object.keys(cur).find(k => cur[k] === drag.to.id);
    L[drag.id] = drag.to.id; if (other) L[other] = cur[drag.id];
    return L;
  }
  function outline(g, x, y, w, h, c, dash) {
    g.fillStyle = c;
    for (let i = 0; i < w; i += dash ? 3 : 1) { g.fillRect(x + i, y, 1, 1); g.fillRect(x + i, y + h - 1, 1, 1); }
    for (let i = 0; i < h; i += dash ? 3 : 1) { g.fillRect(x, y + i, 1, 1); g.fillRect(x + w - 1, y + i, 1, 1); }
  }
  // Vẽ một bàn rời (kiểu type) ở (x, y): ghế + mặt bàn (lúc kéo)
  function ghostPiece(g, type, x, y) {
    const ty = Q().types[type], lvG = DTC.Cafe.lv('ghe');
    for (const [tx, ty2] of ty.tables) {
      const t = { x: x + tx, y: y + ty2, shape: ty.shape, kind: ty.kind };
      const ss = ty.seats.map(([dx, dy, dir]) => ({ x: t.x + dx, y: t.y + dy, dir }));
      for (const st of ss) A().chair(g, st, t, lvG);
      A().table(g, t);
      for (const st of ss) A().chairBack(g, st, t, lvG);
    }
  }
  function overlay(g) {
    if (!DTC.state || !DTC.Cafe.own || !arrange) return;
    const C = DTC.Cafe, cur = C.slotOf, lay = proposed(), byslot = {};
    for (const k in cur) byslot[cur[k]] = k;
    for (const o of Q().slots) {
      const on = drag && drag.moved && drag.to && drag.to.id === o.id;
      if (on) { g.fillStyle = 'rgba(110, 220, 130, 0.25)'; g.fillRect(o.x + SLOT_BOX[0], o.y + SLOT_BOX[1], SLOT_BOX[2], SLOT_BOX[3]); }
      outline(g, o.x + SLOT_BOX[0], o.y + SLOT_BOX[1], SLOT_BOX[2], SLOT_BOX[3], byslot[o.id] ? 'rgba(255, 244, 168, 0.85)' : 'rgba(255, 255, 255, 0.5)', !byslot[o.id]);
    }
    // Bàn đang kéo: bóng theo tay
    if (drag && drag.moved) {
      const pc = C.pieces.find(x => x.id === drag.id);
      g.globalAlpha = 0.75; ghostPiece(g, pc.type, drag.x, drag.y); g.globalAlpha = 1;
    }
    // Ghế yên lặng: xanh xa bàn nhóm, đỏ gần (khách học / đọc ngồi đó bị ồn, về sớm)
    const qm = quietMap(lay);
    for (const o of qm) { R(g, o.x - 2, o.y + 1, 5, 3, '#3a2a22'); R(g, o.x - 1, o.y + 2, 3, 1, o.loud ? '#e5534b' : '#7fd08f'); }
    const ok = qm.filter(o => !o.loud).length;
    const msg = 'Chỗ yên lặng ' + ok + '/' + qm.length + ' (chấm xanh xa bàn nhóm) · kéo bàn qua ô khác';
    g.font = '7px ' + TEXT; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 2; g.strokeStyle = '#3a2a22';
    g.strokeText(msg, W / 2, 197); g.fillStyle = '#fff4d8'; g.fillText(msg, W / 2, 197);
  }
  function pointer(canvas) {
    const world = e => DTC.Render.toWorld(canvas, e.clientX, e.clientY);
    const on = () => DTC.Render.where === PLACE && arrange && !DTC.UI.modalOpen && DTC.state && DTC.Cafe.own;
    canvas.addEventListener('pointerdown', e => {
      if (!on() || e.button > 0) return;
      const w = world(e), sl = slotAt(w.x, w.y), cur = DTC.Cafe.slotOf;
      const id = sl && Object.keys(cur).find(k => cur[k] === sl.id);
      if (!id) return;
      e.stopImmediatePropagation(); e.preventDefault();
      if (pieceBusy(id)) { DTC.UI.toast('Bàn đang có khách ngồi, chờ khách về rồi dời.', 2500); return; }
      drag = { id, sx: e.clientX, sy: e.clientY, gx: w.x - sl.x, gy: w.y - sl.y, x: sl.x, y: sl.y, moved: false, to: null };
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* bỏ qua */ }
    }, true);
    canvas.addEventListener('pointermove', e => {
      if (!drag) return;
      e.stopImmediatePropagation();
      if (!drag.moved && Math.abs(e.clientX - drag.sx) + Math.abs(e.clientY - drag.sy) > 6) drag.moved = true;
      if (!drag.moved) return;
      const w = world(e);
      drag.x = Math.round(w.x - drag.gx); drag.y = Math.round(w.y - drag.gy);
      drag.to = nearSlot(drag.x, drag.y);
    }, true);
    const end = e => {
      if (!drag) return;
      e.stopImmediatePropagation();
      const d = drag; drag = null;
      if (!d.moved || !d.to) return;
      const cur = DTC.Cafe.slotOf, other = Object.keys(cur).find(k => cur[k] === d.to.id);
      if (other && other !== d.id && pieceBusy(other)) { DTC.UI.toast('Bàn ở ô đó đang có khách ngồi, chưa đổi chỗ được.', 2500); return; }
      if (DTC.Cafe.move(d.id, d.to.id)) DTC.Sound.play('buy');
    };
    canvas.addEventListener('pointerup', end, true);
    canvas.addEventListener('pointercancel', e => { if (drag) { drag = null; e.stopImmediatePropagation(); } }, true);
  }
  function setArrange(v) {
    v = !!v && !!DTC.state && DTC.Cafe.own;
    if (v && fl === 1) setFloor(0);
    if (arrange === v) return;
    arrange = v; drag = null;
    DTC.emit('cafe:arrange', { on: v });
  }

  // Bấm ở tầng 2: cầu thang → xuống · phòng → xem phòng (có nhóm: còn bao lâu; chưa mở: mở ở Nâng cấp)
  function tapLau(x, y) {
    if (x >= 282 && y >= LAU().roomTop - 4) { DTC.Sound.play('click'); setFloor(0); return true; }
    const r = LAU().rooms.find(o => x >= o.x && x < o.x + o.w && y >= LAU().roomTop - 4 && y < A().BOT);
    if (!r) return false;
    DTC.Sound.play('click');
    if (!DTC.Cafe.lau.rooms.includes(r.id)) { DTC.emit('cafe:itemTap', { id: 'lau' }); return true; }
    const lead = busy[r.id], money = DTC.util.money;
    if (lead) DTC.UI.toast(r.name + ' (' + money(DTC.Cafe.roomPrice(r)) + '/giờ): nhóm ' + members(lead).length + ' người đang ' + (r.kind === 'hop' ? 'họp' : 'học') + ', xuống thì trả tiền ở chân cầu thang.', 3200);
    DTC.emit('cafe:itemTap', { id: 'room:' + r.id });
    return true;
  }

  DTC.module('CafeScene', {
    realtime: true,                 // nhận giây thật: trong quán giờ game chậm mà khách vẫn đi, ăn như cũ (Clock.slow)
    place: PLACE,
    init() {
      DTC.Render.layer('cafe-phong', 10, drawBase, PLACE);
      DTC.Render.layer('cafe-nguoi', 20, drawMid, PLACE);
      DTC.Render.layer('cafe-tren', 50, drawTop, PLACE);
      DTC.on('place:change', ({ place }) => { if (place !== PLACE) { reset(); setFloor(0); } });
      DTC.Render.layer('cafe-bo-tri', 49, overlay, PLACE);
      DTC.on('place:change', ({ place }) => { if (place !== PLACE) setArrange(false); });
      for (const ev of ['game:new', 'game:loaded', 'cafe:buy']) DTC.on(ev, () => { seatKey = ''; tablesRef = null; seats = []; roomKey = ''; lauKey = ''; reset(); setArrange(false); setFloor(0); });
      pointer(document.getElementById('game'));
    },
    update,
    // Bấm trong quán: món gọi thêm → mang ra · khách ngồi lâu (đồng hồ) → nhắc khéo · hàng chờ / quầy → pha · bàn dơ → dọn
    get arrange() { return arrange; },
    set arrange(v) { setArrange(v); },
    tap(x, y) {
      if (!DTC.Cafe.inside) return false;
      if (arrange) return true;                       // đang bố trí: bấm không pha / dọn
      ensure();
      if (fl === 1) return tapLau(x, y);
      const cd = candSpots().find(o => Math.abs(o.x - x) <= 7 && y >= o.y - 30 && y <= o.y + 1);
      if (cd) { DTC.Sound.play('click'); DTC.HireCard.open(cd.c.pid, cd.c.role); return true; }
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
      // Bấm cầu thang / quầy / kệ sách lúc rảnh: cầu thang có tầng 2 thì lên lầu, chưa có thì mở Nâng cấp; quầy, kệ mở món đó
      const G = GAC();
      if (!sp.length && x >= 282 && y >= G.top[1] - 22 && y <= G.foot[1] + 6) {
        if (DTC.Cafe.lauBuilt) { DTC.Sound.play('click'); setFloor(1); return true; }
        if (DTC.Cafe.lauBuilding) { DTC.UI.toast('Thợ đang sửa lầu trên, còn ' + DTC.Cafe.lauDaysLeft + ' ngày nữa xong.', 3000); return true; }
        DTC.emit('cafe:itemTap', { id: 'lau' }); return true;
      }
      if (!sp.length && inR) { DTC.emit('cafe:itemTap', { id: 'quay' }); return true; }
      const rk = A().rect('ke');
      if (!sp.length && DTC.Cafe.shelf && x >= rk[0] && x <= rk[0] + rk[2] && y >= rk[1] && y <= rk[1] + rk[3]) { DTC.emit('cafe:itemTap', { id: 'sach' }); return true; }
      if (sp.length) { DTC.UI.toast(sp[0].pinT && !sp[0].seat?.t.outlet ? 'Bàn này không có ổ điện: laptop hết pin là khách về.' : 'Khách đang ngồi. Ngồi lâu mà chưa gọi thêm thì có dấu đồng hồ, bấm để nhắc khéo.', 3000); return true; }
      return false;
    },
    get floor() { return fl; },
    setFloor,
    // Nút góc trái dưới (js/ui/cafe-panel.js)
    get counts() { return { thu: onDuty('c-thu'), unpaid: queued().filter(p => !p.paid).length, pha: onDuty('c-pha'), phuc: onDuty('c-phuc'), don: onDuty('c-don'), queue: queued().length, want: wanting().length, dirty: DTC.Cafe.tables.filter(t => seats.some(s => s.t === t && s.dirty)).length, nhac: sitters().filter(nhacOk).length, sit: people.filter(p => p.state === 'sit').length, seats: seats.length, gac: Object.values(busy).filter(Boolean).length }; },
    quietMap() { ensure(); return quietMap(DTC.Cafe.slotOf); },
    serveAll() { serveQ = queued().length; serveT = 0; },
    payAll() { let n = 0; for (const p of queued()) if (pay(p)) n++; return n; },
    moreAll() { let n = 0; for (const p of wanting()) if (serveMore(p)) n++; return n; },
    cleanAll() { let n = 0; for (const t of DTC.Cafe.tables) if (clean(t)) n++; return n; },
    // Thử nhanh
    rush(n) { for (let i = 0; i < n; i++) spawn(); },
    rushKind(kind) { forceKind = kind; spawn(); forceKind = null; },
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
