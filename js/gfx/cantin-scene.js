// Cảnh trong căn tin văn phòng (KICH-BAN-QUAN.md mục C3), nhìn từ trên xuống như hai quán kia. Place 'cantin' (js/gfx/render.js).
//   Tường sau: quầy order + pha chế bên trái, tủ cơm hộp mát giữa, kính lớn nhìn ra sảnh bên phải (bàn cao sát kính). Bàn 2 người giữa sàn.
//   Khách (cách B: giây thật, không lưu): vào cửa kính → xếp hàng trước quầy (hai người thì một người gọi, người kia đứng đợi gần cửa)
//   → trả tiền (pay: chọn món theo buổi) → mình làm món (make): mang đi thì đi luôn; ngồi thì tìm chỗ (ăn trưa: bàn cao trước; trà chiều: bàn 2 người)
//   → ăn xong để hộp, ly lại trên bàn (bấm bàn để dọn; bàn dơ không ai ngồi).
//   Khó tính: mỗi khách đếm giây từ lúc xếp hàng tới lúc nhận món (p.w). Nhanh hơn fast: có khi khen 5 sao; chậm hơn slow: chê; chờ quá waitQueue
//   chưa tới lượt thì bỏ về (có khi 1 sao). Hết chỗ mà có bàn dơ: có khi chê bàn dơ. Sao căn tin: js/systems/cantin.js review().
//   Mình bấm khách / quầy (hoặc nút Bán): thu tiền rồi làm luôn.
//   Bước 7C: người làm (js/systems/cantin-staff.js) đứng sau quầy: thu ngân thu tiền người tới trước trong 3 chỗ đầu hàng, barista làm món cho
//   người đầu hàng đã trả tiền (đơn có cơm, mì mà có bếp thì bếp làm cùng: nhanh hơn), người dọn đi dọn bàn dơ. Người xin việc đứng ngoài cửa kính.
//   Chỉ chạy khi mình đứng trong quán. Ra ngoài thì khách đang có biến mất.
//   Bước 7B: bàn rời trong 9 ô (DTC.Cantin.tables), Bố trí kéo bàn qua ô khác (CantinScene.arrange). Khách ngồi bàn 2 người / sofa
//   ngồi nửa buổi có khi gọi thêm (tự trả tiền). Lúc về: ngồi ô sát kính có khi khen view, ô sát cửa có khi chê ồn (data/cantin.js place).
// Lớp vẽ (place 'cantin'): 10 phòng vẽ sẵn · 20 bàn, ghế, món, người (xếp theo y) · 49 bố trí · 50 bong bóng, sao, tiền bay
(function () {
  const PLACE = 'cantin';
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const rnd = Math.random;
  const rr = (a, b) => a + rnd() * (b - a);
  const pick = a => a[Math.floor(rnd() * a.length)];
  const TEXT = '"VT323", monospace';
  const Q = () => DTC.Cantin.data;
  const A = () => DTC.CantinArt;
  const SPEED = 60;                                // dân văn phòng đi nhanh
  const WM = () => DTC.CONFIG.people.walkMul || 1;
  const onRoof = () => !!(DTC.CantinRoofScene && DTC.CantinRoofScene.on);   // đang xem sân thượng (js/gfx/cantin-roof-scene.js): căn tin vẫn chạy, không vẽ, không bấm

  // ----- Chỗ trong quán -----
  const W = 304;
  const DOOR = { x: 162, y: 194 };
  const OWNER = { x: 50, y: 46 };                  // mình đứng sau quầy
  const QUEUE = [[54, 80], [68, 82], [82, 86], [96, 90], [110, 94], [124, 98], [138, 102]];
  const WAITS = [[136, 168], [126, 176], [140, 180], [182, 182], [130, 160], [192, 178]];   // người đi cùng đứng đợi gần cửa
  const HUB = [150, 108];
  const LANE = { top: 92, mid: 126, bot: 180 };

  let seats = [], tablesRef = null;
  // Dựng ghế theo bàn đang có; đổi bố trí / thêm bàn thì giữ người đang ngồi và bàn dơ (bàn có khách không cho dời)
  function ensure() {
    if (!DTC.state || !DTC.Cantin.own) return;
    const T = DTC.Cantin.tables;
    if (T === tablesRef) return;
    tablesRef = T;
    const old = new Map(seats.map(s => [s.t.id + '#' + s.i, s]));
    seats = T.flatMap(t => t.seats.map(([dx, dy, dir, lane], i) => ({ t, i, x: t.x + dx, y: t.y + dy, dir, lane, who: null, dirty: false })));
    for (const s of seats) {
      const o = old.get(s.t.id + '#' + s.i);
      if (!o) continue;
      s.dirty = o.dirty;
      if (o.who && o.x === s.x && o.y === s.y) { s.who = o.who; o.who.seat = s; }
      else if (o.who) { const p = o.who; p.seat = null; if (p.lead) out(p); }
    }
  }
  function route(s) {
    const ly = LANE[s.lane] || LANE.mid;
    return [HUB, [HUB[0], ly], [s.x, ly], [s.x, s.y]];
  }
  const free = s => !s.who && !s.dirty;
  // Tìm chỗ cho khách kiểu kind, n người: hai người thì một bàn 2 người trống hết; một người theo want
  function findSeats(kind, n) {
    const K = Q().kinds[kind];
    if (n > 1) {
      const t = DTC.Cantin.tables.find(t => t.kind === 'doi' && seats.filter(s => s.t === t && free(s)).length >= n);
      return t ? seats.filter(s => s.t === t && free(s)).slice(0, n) : null;
    }
    for (const w of K.want || []) {
      const f = seats.filter(s => s.t.kind === w && free(s));
      if (w === 'doi') { const empty = f.filter(s => !seats.some(o => o.t === s.t && o !== s && o.who)); if (empty.length) return [pick(empty)]; }   // một người: bàn 2 người còn trống cả bàn trước
      if (f.length) return [pick(f)];
    }
    return null;
  }
  const dirtyAny = () => seats.some(s => s.dirty && !s.who);

  const people = [];      // { look, x, y, path, state, t, w, max, kind, take, n, lead, grp, seat, sit, sat, item, paid, gapSaid, dir, frame, walkT, bubble, slot }
  const floats = [];
  const coins = [];
  let acc = 0, serveQ = 0, serveT = 0, ownerT = 0;
  const queued = () => people.filter(p => p.state === 'queue').sort((a, b) => a.slot - b.slot);

  // ----- Phòng vẽ sẵn -----
  let roomCv = null, roomKey = '', roomLv = {};
  function roomFor() {
    const C = DTC.Cantin, lv = {}; for (const it of C.ups) lv[it.id] = C.lv(it.id);
    const key = JSON.stringify(lv);
    if (key !== roomKey || !roomCv) { roomKey = key; roomCv = A().room(lv); roomLv = lv; }
    return roomCv;
  }

  // ----- Khách -----
  function say(p, text, t = 2.2) { p.bubble = { text, t }; }
  function float(text, x, y, money, bad, star) { floats.push({ text, x, y, t: 1.4, money, bad, star }); }
  function pickKind() {
    const sh = DTC.Cantin.partInfo().share, ids = Object.keys(sh);
    let r = rnd() * ids.reduce((a, k) => a + sh[k], 0);
    for (const k of ids) { r -= sh[k]; if (r <= 0) return k; }
    return ids[0];
  }
  function newPerson(kind, x, y) {
    const K = Q().kinds[kind];
    return { look: DTC.Looks.random(pick(K.looks), rnd), x, y, path: [], state: 'in', t: 0, w: 0, max: 0, kind, take: false, n: 1, lead: true, grp: null, seat: null, sit: 0, sat: 0, item: null, paid: false, gapSaid: false, dir: 'up', frame: 0, walkT: 0, bubble: null, slot: 0 };
  }
  function peek(kind, why) {
    const p = newPerson(kind, DOOR.x + rr(-6, 6), DOOR.y + 10);
    p.state = 'peek'; p.path = [[DOOR.x, 176]]; p.why = why;
    people.push(p);
  }
  // Viết review (theo kiểu khách); trả true nếu có viết. lines: câu riêng [việt, tây] (khen view, chê ồn)
  function review(p, kind, chance, lines) {
    if (p.rv || rnd() >= chance) return false;
    p.rv = true;
    const L = Q().lines, tay = p.kind === 'tay';
    const text = lines ? pick(tay && lines[1] ? lines[1] : lines[0]) : pick(kind === 'khen' ? (tay ? L.khenTay : L.khen) : kind === 'che' ? (tay ? L.cheTay : L.che) : kind === 'bo' ? L.bo : L.do);
    const s = DTC.Cantin.review(kind, text, tay);
    float(s + '★', p.x, p.y - 44, false, s < 3, true);
    say(p, text, 2.6);
    return true;
  }
  function spawn() {
    const Qd = Q();
    if (queued().length + people.filter(x => x.state === 'in').length >= Qd.queueMax) { DTC.Cantin.note('wait'); peek('di', 'lau'); return; }
    const kind = pickKind(), K = Qd.kinds[kind];
    const take = !!K.take || (K.takeP != null && rnd() < K.takeP);
    const n = take ? 1 : Math.round(rr(K.n[0], K.n[1] + 0.99) - 0.49);
    const lead = newPerson(kind, DOOR.x + rr(-6, 6), DOOR.y + 10);
    lead.take = take; lead.n = n;
    lead.slot = Math.min(queued().length + people.filter(x => x.state === 'in').length, QUEUE.length - 1);
    lead.path = [[DOOR.x, 182], HUB, QUEUE[lead.slot]];
    lead.max = DTC.Cantin.waitQueue;
    if (n === 1) visitTenant(lead);
    people.push(lead);
    if (n > 1) {
      lead.grp = [lead];
      const used = people.filter(x => x.state === 'wait').length;
      for (let i = 1; i < n; i++) {
        const m = newPerson(kind, DOOR.x + rr(-8, 8), DOOR.y + 12 + i * 3);
        Object.assign(m, { lead: false, grp: lead.grp, state: 'wait', path: [[DOOR.x, 182], WAITS[(used + i - 1) % WAITS.length]] });
        lead.grp.push(m);
        people.push(m);
      }
    }
  }
  // Người thuê dãy Phố TT xuống ăn sáng (Bước 7E3): mặt quen, chào chủ trọ
  function visitTenant(p) {
    const B = Q().tenant.breakfast;
    if (rnd() >= B.visit || !DTC.Cantin.here || DTC.Cantin.part() !== 'sang') return;
    const L = DTC.Tenants.list().filter(t => B.types.includes(t.type) && !people.some(o => o.tid === t.id));
    if (!L.length) return;
    const t = pick(L), tay = t.type === 'nuoc-ngoai';
    p.look = JSON.parse(JSON.stringify(t.look)); p.tid = t.id;
    if (tay) p.kind = 'tay';
    say(p, pick(tay ? Q().lines.nguoiThueTay : Q().lines.nguoiThue), 2.6);
  }
  function reslot() { queued().forEach((p, i) => { p.slot = i; p.path = [QUEUE[Math.min(i, QUEUE.length - 1)]]; }); }
  const members = p => p.grp || [p];
  // Chỗ trả khay (up 'tra', góc trái dưới): khách ăn xong tự bưng khay ra trả thì bàn không dơ
  const TRAY = [27, LANE.bot];
  function out(p, line) {
    for (const m of members(p)) {
      const sat = m.state === 'sit' && m.seat;
      const self = sat && DTC.Cantin.fx.self > 0 && rnd() < DTC.Cantin.fx.self;
      if (m.seat) { m.seat.who = null; m.seat.dirty = !self; m.seat = null; }
      const from = m.state === 'sit' || m.state === 'toSeat' ? [...(m.back || [])] : [];
      m.state = 'out'; m.bubble = null;
      if (self) {                                                                         // seat → lối đi của ghế → lối dưới → chỗ trả khay → cửa
        const ly = from.length > 1 ? from[1][1] : LANE.bot;
        m.tray = true;
        m.path = [...from.slice(0, 2), ...(ly === LANE.bot ? [] : [[HUB[0], ly], [HUB[0], LANE.bot]]), TRAY, [DOOR.x, 182], [DOOR.x, DOOR.y + 12]];
      } else m.path = [...from, HUB, [DOOR.x, 182], [DOOR.x, DOOR.y + 12]];
    }
    if (line) say(p, line);
    reslot();
  }
  // Thu tiền một người trong hàng (cả nhóm): chọn món buổi này, tính tiền. Đã trả thì đứng chờ món, không bỏ về. who: người làm thu (không thì mình)
  function pay(p, who) {
    if (!p || p.paid) return false;
    DTC.Sound.play('click'); bump(who);
    let sum = 0;
    for (const m of members(p)) { m.item = DTC.Cantin.pickItem(p.kind, rnd); sum += DTC.Cantin.sell(m.item); }
    float('+' + DTC.util.money(sum), p.x, p.y - 34, true, false);
    DTC.Sound.play('coin');
    for (let i = 0; i < 3; i++) coins.push({ x: p.x, y: p.y - 30, vx: rr(-30, 30), vy: rr(-50, -20), t: 0.7 });
    p.paid = true;
    return true;
  }
  // Khách nhận món: chờ bao lâu thì khen / chê
  function judge(p) {
    const C = DTC.Cantin, Rv = Q().review;
    if (p.w <= C.fastOf(p.kind)) review(p, 'khen', C.khenP);
    else if (p.w > C.slowOf(p.kind)) review(p, 'che', Rv.cheP);
  }
  // Khách ngồi nửa buổi: gọi thêm (tự ra quầy trả tiền) · đứng dậy: chỗ sát kính khen view, sát cửa chê ồn
  function moreCheck(p) {
    const t = p.seat && p.seat.t;
    if (!t || p.moreDone) return;
    p.moreDone = true;
    let sum = 0;
    for (const m of members(p)) if (m.seat && rnd() < DTC.Cantin.moreP(m.seat.t)) { const id = DTC.Cantin.pickItem(p.kind === 'an' ? 'tra' : p.kind, rnd); m.item = id; sum += DTC.Cantin.sell(id); DTC.Cantin.note('them'); }
    if (!sum) return;
    say(p, pick(Q().lines.them));
    float('+' + DTC.util.money(sum) + ' gọi thêm', p.x, p.y - 34, true, false);
    DTC.Sound.play('coin');
  }
  function placeReview(p) {
    const t = p.seat && p.seat.t, P = Q().place, L = Q().lines, k = t && (t.kind === 'cao' ? 'cao' : 'doi');
    if (!t) return;
    if (t.view && review(p, 'khen', P.viewP[k], [L.view, L.viewTay])) DTC.Cantin.note('view');
    else if (t.noisy && review(p, 'che', P.noisyP[k], [L.on, L.onTay])) DTC.Cantin.note('on');
  }
  // Làm món cho người đầu hàng đã trả tiền: mang đi thì đi; ngồi thì tìm chỗ. who: người làm (không thì mình)
  function make(who) {
    const head = queued()[0];
    if (!head || !head.paid) return false;
    bump(who);
    if (who === 'v-bar' && hasFood(head) && effOf('v-bep') > 0) bump('v-bep');
    const Qd = Q(), grp = members(head);
    let spots = head.take ? null : findSeats(head.kind, grp.length);
    if (!head.take && !spots) {                          // hết chỗ: mang lên văn phòng; có bàn dơ thì có khi chê
      if (dirtyAny()) review(head, 'do', Qd.review.doP);
      else say(head, pick(Qd.lines.mang));
      DTC.Cantin.note('full', grp.length);
      head.take = true;
    }
    judge(head);
    if (head.take) {
      DTC.Cantin.note('take', grp.length);
      for (const m of grp) { m.state = 'out'; m.path = [HUB, [DOOR.x, 182], [DOOR.x, DOOR.y + 12]]; }
      reslot();
      return true;
    }
    DTC.Cantin.guest(grp.length);
    const K = Qd.kinds[head.kind], t0 = spots[0].t, sit = rr(K.sit[0], K.sit[1]) * (Qd.sitMul[t0.sofa ? 'sofa' : t0.kind] || 1);
    grp.forEach((m, i) => {
      const s = spots[i];
      s.who = m; m.seat = s; m.state = 'toSeat'; m.sit = sit; m.sat = 0;
      const r = route(s);
      m.back = r.slice(1).reverse();
      m.path = [...r];
    });
    reslot();
    return true;
  }
  // Mình bấm: thu tiền người đầu hàng (nếu chưa) rồi làm luôn
  function serve() {
    const head = queued()[0];
    if (!head) return false;
    pay(head);
    return make();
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

  // ----- Người làm trong quán (Bước 7C, js/systems/cantin-staff.js) -----
  //   Thu ngân, barista, bếp đứng sau quầy (data/cantin.js staff.roles spot). Người dọn đi dọn bàn dơ: đứng ở lối đi trước ghế, xong về chỗ.
  const CS = () => DTC.CantinStaff;
  const spotOf = id => CS().info(id).spot;
  const STAND = ['v-thu', 'v-bar', 'v-bep'];
  // Đi làm hôm nay, quán mở hoặc còn khách; đóng cửa rồi mà còn bàn dơ thì người dọn dọn nốt mới về
  const onDuty = id => !!DTC.state && !!CS() && CS().ready && CS().has(id) && (DTC.Cantin.open() || people.length > 0 || (id === 'v-don' && crew['v-don'].on && seats.some(s => s.dirty)));
  const effOf = id => (onDuty(id) ? CS().eff(id) : 0);
  const stand = { 'v-thu': { t: 0, bob: 0 }, 'v-bar': { t: 0, bob: 0 }, 'v-bep': { t: 0, bob: 0 } };
  function bump(who) { if (who && stand[who]) stand[who].bob = 0.35; else ownerT = 0.35; }
  const hasFood = p => members(p).some(m => m.item && DTC.Cantin.item(m.item).look !== 'ly');
  // Thu ngân thu tiền người tới trước nhất trong mấy chỗ đầu hàng (đứng yên rồi, chưa trả)
  const payNext = () => queued().slice(0, 3).find(p => !p.paid && p.path.length === 0);
  const walker = () => ({ x: 0, y: 0, path: [], back: [], state: 'idle', cur: null, t: 0, dir: 'down', frame: 0, walkT: 0, on: false });
  const crew = { 'v-don': walker() };
  let lastDay = null, payQ = 0, payT = 0;
  function donJob(w) {
    const d = seats.filter(s => s.dirty && !s.who);
    if (!d.length) return null;
    d.sort((a, b) => Math.hypot(a.x - w.x, a.y - w.y) - Math.hypot(b.x - w.x, b.y - w.y));
    const s = d[0];
    return { s, ok: () => seats.some(o => o.t === s.t && o.dirty) };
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
  function updateDon(dt) {
    const id = 'v-don', w = crew[id];
    if (!onDuty(id)) { w.on = false; return; }
    if (!w.on) { const sp = spotOf(id); Object.assign(w, walker(), { on: true, x: sp[0], y: sp[1] }); }
    const mul = Math.max(0.3, effOf(id));
    if (w.state === 'idle' || w.state === 'back') {
      const j = donJob(w);
      if (j) { goJob(w, j); return; }
      if (w.state === 'back' && walkW(w, dt, mul)) { w.state = 'idle'; w.dir = 'down'; }
      return;
    }
    if (!w.cur.ok()) { const j = donJob(w); if (j) goJob(w, j); else goHome(w, id); return; }
    if (w.state === 'go') { if (walkW(w, dt, mul)) { w.state = 'work'; w.t = CS().info(id).clean / mul; w.dir = w.cur.s.y < w.y ? 'up' : 'down'; } }
    else if (w.state === 'work' && (w.t -= dt) <= 0) {
      const t = w.cur.s.t;
      if (clean(t, true)) float('Dọn xong', t.x, t.y - 14, false, false);
      const j = donJob(w);
      if (j) goJob(w, j); else goHome(w, id);
    }
  }
  function updateCrew(dt) {
    for (const o of Object.values(stand)) if (o.bob > 0) o.bob -= dt;
    const T = stand['v-thu'], et = effOf('v-thu'), np = payNext();
    if (et > 0 && np) { if ((T.t += dt * et) >= CS().info('v-thu').gap) { T.t = 0; pay(np, 'v-thu'); } }
    else T.t = 0;
    // Barista làm món người đầu hàng đã trả tiền; đơn có đồ ăn mà có bếp thì bếp làm cùng (cộng sức)
    const B = stand['v-bar'], head = queued()[0];
    const e = head && head.paid && head.path.length === 0 ? effOf('v-bar') + (hasFood(head) ? effOf('v-bep') : 0) : 0;
    if (e > 0) { if ((B.t += dt * e) >= CS().info('v-bar').gap) { B.t = 0; make(effOf('v-bar') > 0 ? 'v-bar' : 'v-bep'); } }
    else B.t = 0;
    updateDon(dt);
  }
  // Người xin làm căn tin (Hire.cantinCands) đứng đợi ngoài cửa kính, cặp trên đầu; bấm vào là phỏng vấn
  function candSpots() {
    if (!DTC.Hire || !DTC.Hire.ready || !DTC.Cantin.own) return [];
    return DTC.Hire.cantinCands.map((c, i) => ({ c, x: 186 + i * 13, y: 206 }));
  }

  const HPS = () => DTC.Clock.hps;   // giờ game mỗi giây thật (trong quán chậm hơn ngoài hẻm)
  function update(dt) {
    if (!DTC.state || !DTC.Cantin.inside) { if (people.length) reset(); return; }
    ensure();
    // Qua ngày mới: hôm qua người dọn đi làm thì bàn dơ còn lại họ dọn trước khi về
    const dayNow = DTC.state.time.m * 100 + DTC.state.time.day;
    if (lastDay != null && dayNow !== lastDay && crew['v-don'].on) for (const st of seats) if (!st.who) st.dirty = false;
    lastDay = dayNow;
    const Qd = Q(), open = DTC.Cantin.open();
    acc += DTC.Cantin.rate() * HPS() * dt;
    while (acc >= 1) { acc -= 1; spawn(); }
    updateCrew(dt);
    if (payQ > 0) { payT -= dt; if (payT <= 0) { payQ--; payT = 0.2; const np = queued().find(p => !p.paid); if (!np || !pay(np)) payQ = 0; } }
    if (serveQ > 0) { serveT -= dt; if (serveT <= 0) { serveQ--; serveT = 0.25; if (!serve()) serveQ = 0; } }
    if (ownerT > 0) ownerT -= dt;
    if (!open && Qd.closeLeave) for (const p of people) if (p.lead && ['queue', 'sit', 'toSeat', 'in'].includes(p.state)) out(p, p.state === 'sit' ? pick(Qd.lines.dong) : null);
    for (const p of people.slice()) {
      if (p.bubble && (p.bubble.t -= dt) <= 0) p.bubble = null;
      const at = walk(p, dt);
      if (p.state === 'in') { p.w += dt; if (at) { p.state = 'queue'; p.t = 0; p.dir = 'up'; } }
      else if (p.state === 'peek' && at) { say(p, pick(p.why === 'lau' ? Qd.lines.lau : Qd.lines.kin)); p.state = 'out'; p.path = [[DOOR.x, DOOR.y + 12]]; }
      else if (p.state === 'wait' && at) p.dir = 'up';
      else if (p.state === 'queue') {
        if (at) p.dir = p.slot === 0 ? 'up' : 'left';
        p.w += dt;
        if (!p.paid) p.t += dt;
        if (!p.gapSaid && p.w > DTC.Cantin.slowOf(p.kind) * 0.7) { p.gapSaid = true; say(p, pick(p.kind === 'tay' ? Qd.lines.gapTay : Qd.lines.gap)); }
        if (p.t > p.max) {
          DTC.Cantin.note('wait', p.n);
          float('−' + p.n + ' khách', p.x, p.y - 34, false, true);
          if (!review(p, 'bo', Qd.review.boP)) out(p, pick(Qd.lines.lau)); else out(p);
        }
      } else if (p.state === 'toSeat' && at) { p.state = 'sit'; p.dir = p.seat.dir; }
      else if (p.state === 'sit' && p.lead) {
        p.sat += dt;
        if (p.sat >= p.sit / 2) moreCheck(p);
        if (p.sat >= p.sit) { placeReview(p); if (!p.bubble && rnd() < 0.2) say(p, pick(Qd.lines.vui)); out(p); }
      } else if (p.state === 'out' && at) people.splice(people.indexOf(p), 1);
      if (p.tray && p.state === 'out' && Math.abs(p.x - TRAY[0]) < 1 && Math.abs(p.y - TRAY[1]) < 1) { p.tray = false; p.item = null; p.dir = 'left'; DTC.Cantin.note('tra'); }
    }
    for (const f of floats.slice()) { f.t -= dt; f.y -= 12 * dt; if (f.t <= 0) floats.splice(floats.indexOf(f), 1); }
    for (const k of coins.slice()) { k.t -= dt; k.x += k.vx * dt; k.y += k.vy * dt; k.vy += 160 * dt; if (k.t <= 0) coins.splice(coins.indexOf(k), 1); }
  }
  function reset() {
    people.length = 0; floats.length = 0; coins.length = 0; acc = 0; serveQ = 0; payQ = 0;
    for (const s of seats) s.who = null;
    for (const w of Object.values(crew)) w.on = false;
    for (const o of Object.values(stand)) { o.t = 0; o.bob = 0; }
  }

  // ----- Vẽ -----
  function drawBase(g) {
    if (onRoof()) return;
    R(g, -400, -200, W + 800, 600, '#2a2e34');
    if (!DTC.state || !DTC.Cantin.own) return;
    ensure();
    g.drawImage(roomFor(), 0, 0);
    A().labels(g, roomLv);                                                                     // chữ trên tường vẽ mỗi khung cho sắc
  }
  function drawMid(g) {
    if (!DTC.state || !DTC.Cantin.own || onRoof()) return;
    const list = [], dragId = drag && drag.moved ? drag.id : null;
    for (const t of DTC.Cantin.tables) if (t.piece !== dragId) list.push({ y: t.shape === 'sofa' ? t.y - 12 : t.y + 8, f: () => drawTable(g, t) });   // sofa: thảm + bàn trà thấp nằm dưới ghế
    for (const s of seats) {
      if (dragId && s.t.piece === dragId) continue;
      list.push({ y: s.y - 0.5, f: () => A().chair(g, s, s.t) });
      list.push({ y: s.y + 0.5, f: () => A().chairBack(g, s, s.t) });
    }
    for (const p of people) list.push({ y: p.y, f: () => {
      const mood = p.state === 'queue' && p.w > DTC.Cantin.slowOf(p.kind) * 0.7 ? 'gian' : 'vui';
      DTC.Sprites.draw(g, p.look, p.x, p.y, p.dir, p.frame, mood);
      if (p.tray) { R(g, p.x - 2, p.y - 13, 11, 4, '#5e3a24'); R(g, p.x - 1, p.y - 13, 9, 2, '#a8744c'); R(g, p.x, p.y - 15, 4, 2, '#f4f1ea'); R(g, p.x + 5, p.y - 16, 2, 3, '#e8eef4'); }   // khay bưng đi trả
      else if ((p.state === 'toSeat' || p.state === 'out') && p.item) A().food(g, p.x + 3, p.y - 14, DTC.Cantin.item(p.item));
      if (p.state === 'queue' && p.paid && p.lead) { const bx = p.x + 4, by = p.y - 31; R(g, bx, by, 5, 6, '#f4efe2'); R(g, bx + 1, by + 1, 3, 1, '#9aa3ad'); R(g, bx + 1, by + 3, 3, 1, '#4fae6f'); }   // phiếu order
    } });
    list.push({ y: OWNER.y, f: () => DTC.Sprites.draw(g, DTC.Profile.look, OWNER.x, OWNER.y + (ownerT > 0 ? 1 : 0), 'down', 0, queued().length > 3 ? 'binh' : 'vui') });
    // Người làm đứng sau quầy · người dọn đi trong quán · người xin làm đứng ngoài cửa kính
    if (CS() && CS().ready) {
      for (const id of STAND) if (onDuty(id)) { const x = CS().get(id), [sx, sy] = spotOf(id), o = stand[id]; list.push({ y: sy, f: () => DTC.Sprites.draw(g, x.look, sx, sy + (o.bob > 0 ? 1 : 0), 'down', 0, 'vui') }); }
      const w = crew['v-don'], x = CS().get('v-don');
      if (w.on && x) list.push({ y: w.y, f: () => DTC.Sprites.draw(g, x.look, w.x, w.y + (w.state === 'work' ? 1 : 0), w.dir, w.frame, 'vui') });
    }
    candSpots().forEach(({ c, x, y }) => list.push({ y, f: () => { DTC.Sprites.draw(g, c.look, x, y, 'up', 0, 'binh'); DTC.HireScene.badge(g, x - 3, y - 38 + Math.round(Math.sin(performance.now() / 250 + x)), !!c.known); } }));
    list.sort((a, b) => a.y - b.y).forEach(o => o.f());
  }
  function drawTable(g, t) {
    A().table(g, t);
    for (const s of seats) {
      if (s.t !== t) continue;
      const [x, y] = A().spot(s, t);
      if (s.who && s.who.state === 'sit' && s.who.item) A().food(g, x - 1, y - 1, DTC.Cantin.item(s.who.item), true);
      else if (s.dirty) A().dirty(g, x, y - 1);
    }
  }
  function drawTop(g, v) {
    if (!DTC.state || !DTC.Cantin.own || onRoof()) return;
    const placed = [], zz = performance.now() / 1000;
    for (const p of people) {
      if (p.state === 'queue') {                         // thanh chờ: xanh → vàng (sắp chê) → đỏ (chê)
        const C = DTC.Cantin, sl = C.slowOf(p.kind), k = Math.max(0, 1 - p.w / sl), bx = Math.round(p.x) - 4, by = Math.round(p.y) - 28;
        R(g, bx - 1, by, 10, 2, '#3a2a22'); R(g, bx, by + 0.5, Math.max(1, Math.round(8 * k)), 1, p.w <= C.fastOf(p.kind) ? '#7fd08f' : k > 0 ? '#ffd166' : '#e5534b');
        if (p.n > 1) { g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#fff4d8'; g.fillText('×' + p.n, p.x + 8, p.y - 24); }
      }
      if (p.bubble) DTC.People.drawBubble(g, p.bubble.text, p.x, p.y - 30, v, placed);
    }
    for (const t of DTC.Cantin.tables) {                 // bàn dơ: dấu DỌN
      if (!seats.some(s => s.t === t && s.dirty)) continue;
      const y = t.y - 18 + Math.round(Math.sin(zz * 5 + t.x));
      R(g, t.x - 7, y, 14, 8, '#3a2a22'); R(g, t.x - 6, y + 1, 12, 6, '#fff4c2');
      g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#b0444f'; g.fillText('DỌN', t.x, y + 6);
    }
    const cs = DTC.ShopScene.coinSmall;
    for (const k of coins) { g.globalAlpha = Math.min(1, k.t * 3); g.drawImage(cs, Math.round(k.x) - 2, Math.round(k.y) - 2); }
    g.globalAlpha = 1; g.textAlign = 'center';
    for (const f of floats) {
      g.globalAlpha = Math.min(1, f.t * 1.5);
      g.font = f.money || f.star ? '900 8px "Nunito", sans-serif' : '800 6px "Nunito", sans-serif';
      g.lineJoin = 'round'; g.lineWidth = f.money || f.star ? 2 : 1.5; g.strokeStyle = '#3a2a22';
      g.strokeText(f.text, Math.round(f.x), Math.round(f.y));
      g.fillStyle = f.star ? (f.bad ? '#e5534b' : '#ffd166') : f.money ? '#ffd166' : f.bad ? '#e5534b' : '#7fd08f';
      g.fillText(f.text, Math.round(f.x), Math.round(f.y));
    }
    g.globalAlpha = 1;
    if (!DTC.Cantin.open() || DTC.Cantin.weekend()) {
      const o = DTC.Cantin.hours, x = W / 2, y = 120, wk = DTC.Cantin.open() && DTC.Cantin.weekend();
      R(g, x - 44, y - 12, 88, 22, '#3a2a22'); R(g, x - 43, y - 11, 86, 20, '#fff4c2');
      g.font = '8px ' + TEXT; g.fillStyle = '#b0444f'; g.fillText(wk ? 'CUỐI TUẦN TOÀ VẮNG' : 'ĐÓNG CỬA', x, y - 2);
      g.font = '6px ' + TEXT; g.fillStyle = '#5a4636'; g.fillText(wk ? 'Thứ Hai khách mới đông lại' : 'Mở ' + o[0] + 'h – ' + o[1] + 'h', x, y + 6);
    }
  }

  // ----- Bố trí (Bước 7B): kéo bàn rời giữa 9 ô; ô có bàn thì hai bàn đổi chỗ -----
  let arrange = false, drag = null;
  const SLOT_BOX = [-22, -9, 44, 30];             // khung một ô quanh tâm (x, y): bàn + ghế
  const slotAt = (x, y) => Q().slots.find(o => x >= o.x + SLOT_BOX[0] && x <= o.x + SLOT_BOX[0] + SLOT_BOX[2] && y >= o.y + SLOT_BOX[1] && y <= o.y + SLOT_BOX[1] + SLOT_BOX[3]);
  const nearSlot = (x, y) => { let b = null, bd = 34; for (const o of Q().slots) { const d = Math.hypot(o.x - x, o.y + 4 - y); if (d < bd) { bd = d; b = o; } } return b; };
  const pieceBusy = id => seats.some(s => s.t.piece === id && s.who);
  function proposed() {
    const cur = DTC.Cantin.slotOf;
    if (!drag || !drag.moved || !drag.to || drag.to.id === cur[drag.id]) return cur;
    const L = Object.assign({}, cur), other = Object.keys(cur).find(k => cur[k] === drag.to.id);
    L[drag.id] = drag.to.id; if (other) L[other] = cur[drag.id];
    return L;
  }
  // Ghế theo bố trí lay: [{ x, y, kind, view, noisy }]
  function seatsFor(lay) {
    const Qd = Q(), out = [];
    for (const pc of DTC.Cantin.pieces) {
      const sl = Qd.slots.find(o => o.id === lay[pc.id]), ty = Qd.types[pc.type];
      if (!sl) continue;
      for (const [dx, dy] of ty.seats) out.push({ x: sl.x + dx, y: sl.y + dy, kind: ty.kind, view: !!sl.view, noisy: !!sl.noisy });
    }
    return out;
  }
  // Đếm ghế bàn 2 người / sofa ở chỗ đẹp (sát kính) và chỗ ồn (sát cửa)
  function placeMap(lay) {
    const all = seatsFor(lay), long = all.filter(o => o.kind !== 'cao');
    return { all, view: long.filter(o => o.view).length, noisy: long.filter(o => o.noisy).length, long: long.length };
  }
  function outline(g, x, y, w, h, c, dash) {
    g.fillStyle = c;
    for (let i = 0; i < w; i += dash ? 3 : 1) { g.fillRect(x + i, y, 1, 1); g.fillRect(x + i, y + h - 1, 1, 1); }
    for (let i = 0; i < h; i += dash ? 3 : 1) { g.fillRect(x, y + i, 1, 1); g.fillRect(x + w - 1, y + i, 1, 1); }
  }
  function ghostPiece(g, type, x, y) {
    const ty = Q().types[type], t = { x, y, shape: ty.shape, kind: ty.kind, sofa: !!ty.sofa };
    const ss = ty.seats.map(([dx, dy, dir]) => ({ x: x + dx, y: y + dy, dir }));
    if (t.shape === 'sofa') A().table(g, t);
    for (const st of ss) A().chair(g, st, t);
    if (t.shape !== 'sofa') A().table(g, t);
    for (const st of ss) A().chairBack(g, st, t);
  }
  function overlay(g) {
    if (!DTC.state || !DTC.Cantin.own || !arrange || onRoof()) return;
    const C = DTC.Cantin, cur = C.slotOf, lay = proposed(), byslot = {};
    for (const k in cur) byslot[cur[k]] = k;
    for (const o of Q().slots) {
      const on = drag && drag.moved && drag.to && drag.to.id === o.id, bx = o.x + SLOT_BOX[0], by = o.y + SLOT_BOX[1];
      if (on) { g.fillStyle = 'rgba(110, 220, 130, 0.25)'; g.fillRect(bx, by, SLOT_BOX[2], SLOT_BOX[3]); }
      outline(g, bx, by, SLOT_BOX[2], SLOT_BOX[3], byslot[o.id] ? 'rgba(255, 244, 168, 0.85)' : 'rgba(255, 255, 255, 0.5)', !byslot[o.id]);
      if (o.view || o.noisy) {                         // nhãn ô: sát kính / sát cửa
        const tx = o.view ? 'SÁT KÍNH' : 'SÁT CỬA', w = tx.length * 4 + 4;
        R(g, bx + 1, by + 1, w, 7, o.view ? '#2f6a45' : '#8a2f2a');
        g.font = '6px ' + TEXT; g.textAlign = 'left'; g.fillStyle = '#fff4d8'; g.fillText(tx, bx + 3, by + 6);
      }
    }
    if (drag && drag.moved) {
      const pc = C.pieces.find(x => x.id === drag.id);
      g.globalAlpha = 0.75; ghostPiece(g, pc.type, drag.x, drag.y); g.globalAlpha = 1;
    }
    // Ghế ngồi lâu (bàn 2 người, sofa): xanh sát kính (hay khen view), đỏ sát cửa (hay chê ồn)
    const pm = placeMap(lay);
    for (const o of pm.all) if (o.kind !== 'cao' && (o.view || o.noisy)) { R(g, o.x - 2, o.y + 3, 5, 3, '#3a2a22'); R(g, o.x - 1, o.y + 4, 3, 1, o.view ? '#7fd08f' : '#e5534b'); }
    const msg = 'Ghế ngồi lâu sát kính ' + pm.view + ' (hay khen view) · sát cửa ' + pm.noisy + ' (hay chê ồn) · kéo bàn qua ô khác';
    g.font = '7px ' + TEXT; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 2; g.strokeStyle = '#3a2a22';
    g.strokeText(msg, W / 2, 202); g.fillStyle = '#fff4d8'; g.fillText(msg, W / 2, 202);
  }
  function pointer(canvas) {
    const world = e => DTC.Render.toWorld(canvas, e.clientX, e.clientY);
    const on = () => DTC.Render.where === PLACE && arrange && !DTC.UI.modalOpen && DTC.state && DTC.Cantin.own;
    canvas.addEventListener('pointerdown', e => {
      if (!on() || e.button > 0) return;
      const w = world(e), sl = slotAt(w.x, w.y), cur = DTC.Cantin.slotOf;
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
      const cur = DTC.Cantin.slotOf, other = Object.keys(cur).find(k => cur[k] === d.to.id);
      if (other && other !== d.id && pieceBusy(other)) { DTC.UI.toast('Bàn ở ô đó đang có khách ngồi, chưa đổi chỗ được.', 2500); return; }
      if (DTC.Cantin.move(d.id, d.to.id)) DTC.Sound.play('buy');
    };
    canvas.addEventListener('pointerup', end, true);
    canvas.addEventListener('pointercancel', e => { if (drag) { drag = null; e.stopImmediatePropagation(); } }, true);
  }
  function setArrange(v) {
    v = !!v && !!DTC.state && DTC.Cantin.own;
    if (arrange === v) return;
    arrange = v; drag = null;
    DTC.emit('cantin:arrange', { on: v });
  }

  DTC.module('CantinScene', {
    realtime: true,                 // nhận giây thật: trong quán giờ game chậm mà khách vẫn đi, ăn như cũ (Clock.slow)
    place: PLACE,
    init() {
      DTC.Render.layer('cantin-phong', 10, drawBase, PLACE);
      DTC.Render.layer('cantin-nguoi', 20, drawMid, PLACE);
      DTC.Render.layer('cantin-tren', 50, drawTop, PLACE);
      DTC.Render.layer('cantin-bo-tri', 49, overlay, PLACE);
      DTC.on('place:change', ({ place }) => { if (place !== PLACE) { reset(); setArrange(false); } });
      for (const ev of ['game:new', 'game:loaded', 'cantin:rent']) DTC.on(ev, () => { tablesRef = null; seats = []; roomKey = ''; reset(); setArrange(false); });
      pointer(document.getElementById('game'));
    },
    update,
    get arrange() { return arrange; },
    set arrange(v) { setArrange(v); },
    placeMap() { ensure(); return placeMap(DTC.Cantin.slotOf); },
    // Bấm trong quán: hàng chờ / quầy → thu tiền + làm món · bàn dơ → dọn
    tap(x, y) {
      if (!DTC.Cantin.inside || onRoof()) return false;
      if (arrange) return true;                       // đang bố trí: bấm không bán / dọn
      ensure();
      const cd = candSpots().find(o => Math.abs(o.x - x) <= 7 && y >= o.y - 30 && y <= o.y + 1);
      if (cd) { DTC.Sound.play('click'); DTC.HireCard.open(cd.c.pid, cd.c.role); return true; }
      const hit = p => Math.abs(p.x - x) <= 8 && y >= p.y - 46 && y <= p.y + 2;
      const inR = r => r && x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3];
      if (queued().length && (queued().some(hit) || inR(A().rect('quay')) || inR(A().rect('tu')))) return serve() || true;
      const t = DTC.Cantin.tables.find(t => Math.abs(t.x - x) <= (t.shape === 'bar' ? 22 : 20) && y >= t.y - 16 && y <= t.y + 22);
      if (t && clean(t)) return true;
      if (people.some(p => p.state === 'sit' && hit(p))) { DTC.UI.toast('Khách đang ăn. Ăn xong để hộp, ly lại trên bàn: bấm bàn để dọn.', 2500); return true; }
      // Lúc rảnh bấm máy pha, bếp, tủ, quầy: mở món đó ở tab Nâng cấp
      for (const id of ['the', 'nuoc', 'tra', 'bang']) if (DTC.Cantin.lv(id) && inR(A().rect(id))) { DTC.emit('cantin:itemTap', { id }); return true; }
      for (const id of ['may', 'bep', 'tu', 'quay']) if (inR(A().rect(id))) { DTC.emit('cantin:itemTap', { id }); return true; }
      return false;
    },
    // Nút góc trái dưới (js/ui/cantin-panel.js)
    // thu / bar / don: người làm đang đứng lo việc đó (nút góc trái dưới bỏ việc đó)
    get counts() {
      return { queue: queued().length, unpaid: queued().filter(p => !p.paid).length, dirty: DTC.Cantin.tables.filter(t => seats.some(s => s.t === t && s.dirty)).length, sit: people.filter(p => p.state === 'sit').length, seats: seats.length,
        thu: onDuty('v-thu'), bar: onDuty('v-bar'), don: onDuty('v-don') };
    },
    serveAll() { serveQ = queued().length; serveT = 0; },
    payAll() { payQ = queued().filter(p => !p.paid).length; payT = 0; },
    cleanAll() { let n = 0; for (const t of DTC.Cantin.tables) if (clean(t)) n++; return n; },
    // Thử nhanh
    rush(n) { for (let i = 0; i < n; i++) spawn(); },
    get people() { return people; },
    get debug() { return { people: people.map(p => p.kind + ':' + p.state + (p.take ? '(đi)' : '') + (p.path.length ? '*' : '') + ' w' + p.w.toFixed(1)), seats: seats.map(s => s.t.id + (s.who ? 'x' : s.dirty ? 'd' : '.')).join(' ') }; },
    dirtyAll() { ensure(); for (const s of seats) if (!s.who) s.dirty = true; },
  });
})();
