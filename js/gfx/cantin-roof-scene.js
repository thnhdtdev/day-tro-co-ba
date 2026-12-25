// Cảnh sân thượng tối (js/systems/cantin-roof.js, hình js/gfx/cantin-roof-art.js). Cùng place 'cantin' với js/gfx/cantin-scene.js: bật CantinRoofScene.on thì
//   vẽ sân thượng, căn tin dưới vẫn chạy (khách vẫn tới, chờ lâu thì bỏ đi) nhưng không vẽ, không bấm. Nút Sân thượng / Xuống ở thanh dưới (js/ui/cantin-panel.js).
//   Khách (giây thật, không lưu): ra khỏi thang máy (tum thang tường trái) → xếp hàng trước quầy bar → mình bấm khách / quầy (hoặc nút Pha): thu tiền + pha luôn
//   → tìm chỗ (want: gờ lan can ngắm phố 'view', ghế lười 'doi' hay bàn 'ban'), hết chỗ thì xuống → ngồi sit giây (nửa buổi có khi gọi thêm vòng, tự trả)
//   → để ly lại (bấm bàn / gờ để dọn) → về thang máy. Chờ quá waitQueue giây chưa tới lượt thì bỏ về. Đóng cửa thì ai cũng về.
//   Bước B: chỗ ngồi theo DTC.CantinRoof.tables (nâng cấp, Bố trí kéo bàn rời giữa 6 ô: CantinRoofScene.arrange, lớp 'roof-bo-tri'), đồ theo cấp
//   (room(lv) vẽ sẵn theo khoá cấp), mưa (vệt mưa, dù bung, mái bạt kéo ra; bắt đầu mưa thì người ngồi chỗ không che có khi bỏ về), bóng đá trên màn chiếu,
//   ca sĩ trên sân khấu tối cuối tuần. Lúc rảnh bấm quầy / bếp nướng / loa / màn chiếu… → 'roof:itemTap' (mở bảng Nâng cấp sân thượng tới món đó).
//   Bước C: người làm (js/systems/cantin-staff.js): Pha chế đứng quầy cạnh mình, tự phục vụ người đầu hàng (gap / hiệu quả giây một lượt); Phục vụ đi dọn bàn dơ
//   (đứng ở lối đi trước ghế, xong về chỗ; đóng cửa còn bàn dơ thì dọn nốt); Đứng bếp nướng đứng sau bếp, nhóm gọi món nướng nhiều hơn (CantinRoof.nuongBonus).
// Lớp vẽ (place 'cantin', chỉ khi on): 10.55 trời · 10.6 phố + sân vẽ sẵn, tàu, màn chiếu, cửa thang · 20.5 bàn ghế, người (xếp theo y) · 45.5 đêm + đèn + mưa + mái
//   · 49.5 bố trí · 50.6 bong bóng, tiền
(function () {
  const PLACE = 'cantin';
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const rnd = Math.random, rr = (a, b) => a + rnd() * (b - a), pick = a => a[Math.floor(rnd() * a.length)];
  const TEXT = '"VT323", monospace';
  const A = () => DTC.CantinRoofArt;
  const D = () => DTC.data.cantin.roof;
  const RF = () => DTC.CantinRoof;
  const SPEED = 52;
  const WM = () => DTC.CONFIG.people.walkMul || 1;
  const HPS = () => DTC.Clock.hps;   // giờ game mỗi giây thật (trong quán chậm hơn ngoài hẻm)
  const hour = () => DTC.Clock.hour;
  const now = () => performance.now() / 1000;

  // ----- Chỗ -----
  const DOOR = [21, 152], OUT = [21, 160], CORR = [104, 160], HUB = [104, 112];
  const OWNER = { x: 40, y: 58 };
  const QUEUE = [[42, 86], [56, 88], [70, 90], [84, 92], [96, 96]];
  const WAITS = [[52, 150], [62, 156], [48, 164], [68, 146], [76, 160], [58, 140], [80, 152]];
  const SINGER = { x: 246, y: 68 };
  // Vùng bấm đồ lúc rảnh → mở nâng cấp món đó: [x, y, w, h]
  const RECT = { quay: [4, 30, 74, 46], nuong: [42, 98, 40, 30], loa: [216, 50, 60, 28], chieu: [224, 18, 50, 30], cay: [286, 47, 18, 139], mai: [80, 40, 190, 8], den: [24, 18, 52, 14] };
  let on = false, seats = [], tables = [], tablesRef = null;
  const lanes = () => D().lanes;
  // Ghế theo bàn: lối đi ngang (ghế quay lên đi lối ngay dưới ghế, ghế khác đi lối ngay trên bàn)
  function seatsOf(t) {
    const L = lanes();
    return t.seats.map(([dx, dy, dir], i) => {
      const x = t.x + dx, y = t.y + dy;
      const ly = dir === 'up' ? L.find(v => v > y + 2) : [...L].reverse().find(v => v < t.y - 8);
      return { t, i, key: t.id + ':' + i, x, y, dir, ly: ly != null ? ly : L[L.length - 1], who: null, dirty: false };
    });
  }
  // Dựng lại ghế khi chỗ ngồi đổi (nâng cấp, kéo bàn): giữ người đang ngồi, ly dơ theo mã bàn + số ghế
  function ensure() {
    const T = RF().tables;
    if (T === tablesRef) return;
    const old = new Map(seats.map(s => [s.key, s]));
    tablesRef = T; tables = T; seats = T.flatMap(seatsOf);
    for (const s of seats) {
      const o = old.get(s.key);
      if (!o) continue;
      s.dirty = o.dirty;
      if (o.who) { s.who = o.who; o.who.seat = s; }
    }
    for (const o of old.values()) if (o.who && o.who.seat === o) { o.who.seat = null; if (o.who.lead) out(o.who); }   // bàn bị dời đi mất: khách về
  }
  const route = s => [HUB, [HUB[0], s.ly], [s.x, s.ly], [s.x, s.y]];
  const free = s => !s.who && !s.dirty;
  function findSeats(kind, n) {
    for (const w of D().kinds[kind].want) {
      const ts = tables.filter(t => t.kind === w).map(t => ({ t, f: seats.filter(s => s.t === t && free(s)), busy: seats.some(s => s.t === t && (s.who || s.dirty)) }))
        .filter(o => o.f.length >= n).sort((a, b) => a.busy - b.busy || rnd() - 0.5);
      if (ts.length) return ts[0].f.slice(0, n);
    }
    return null;
  }

  // ----- Khách -----
  const people = [], floats = [], coins = [];
  let acc = 0, serveQ = 0, serveT = 0, ownerT = 0, liftOpen = 0, wasRain = false, singer = null;
  // Bước D: tiệc công ty (khách vào thẳng chỗ, không trả tiền tại quầy), cầu hôn (đôi ngồi bàn góc, tim bay), bão (chớp)
  let partyAcc = 0, coupleDay = null, couple = null, flash = 0, flashT = 4, boltX = 0;
  const hearts = [];
  const queued = () => people.filter(p => p.state === 'queue').sort((a, b) => a.slot - b.slot);
  const inline = () => people.filter(p => p.state === 'queue' || p.state === 'in').length;
  const members = p => p.grp || [p];
  function say(p, text, t = 2.2) { p.bubble = { text, t }; }
  function float(text, x, y, money, bad) { floats.push({ text, x, y, t: 1.4, money, bad }); }
  function newPerson(kind) {
    const K = D().kinds[kind];
    return { look: DTC.Looks.random(pick(K.looks), rnd), x: DOOR[0] + rr(-3, 3), y: DOOR[1], path: [], state: 'in', w: 0, kind, n: 1, lead: true, grp: null, seat: null, sit: 0, sat: 0, item: null, snack: null, more: false, dir: 'down', frame: 0, walkT: 0, bubble: null, slot: 0, saidT: rr(1.5, 3) };
  }
  // Kiểu khách: tối có trận thì nhóm đông hơn
  function pickKind() {
    const K = D().kinds, ids = Object.keys(K), m = RF().matchNow() ? D().match.nhom : 1, w = k => K[k].share * (k === 'nhom' ? m : 1);
    let r = rnd() * ids.reduce((a, k) => a + w(k), 0);
    for (const k of ids) { r -= w(k); if (r <= 0) return k; }
    return ids[0];
  }
  function spawn() {
    if (inline() >= D().queueMax) { RF().note('wait'); const p = newPerson('mot'); p.state = 'peek'; p.path = [OUT]; people.push(p); return; }
    const kind = pickKind(), K = D().kinds[kind], n = Math.round(rr(K.n[0], K.n[1] + 0.99) - 0.49);
    const lead = newPerson(kind);
    lead.n = n; lead.slot = Math.min(inline(), QUEUE.length - 1);
    lead.path = [OUT, CORR, HUB, QUEUE[lead.slot]];
    people.push(lead);
    if (n > 1) {
      lead.grp = [lead];
      const used = people.filter(x => x.state === 'wait').length;
      for (let i = 1; i < n; i++) {
        const m = newPerson(kind);
        m.lead = false; m.state = 'wait'; m.x += i * 2;
        m.path = [OUT, WAITS[(used + i - 1) % WAITS.length]];
        lead.grp.push(m); m.grp = lead.grp;
        people.push(m);
      }
    }
  }
  // Xếp lại chỗ đứng: cả người đang xếp hàng lẫn người đang đi tới hàng (khỏi hai người chung một chỗ)
  function reslot() {
    people.filter(p => p.state === 'queue' || p.state === 'in').sort((a, b) => a.slot - b.slot).forEach((p, i) => {
      p.slot = i; const q = QUEUE[Math.min(i, QUEUE.length - 1)];
      if (p.state === 'queue' || !p.path.length) p.path = [q]; else p.path[p.path.length - 1] = q;
    });
  }
  function out(p, line) {
    for (const m of members(p)) {
      if (m.seat) { m.seat.who = null; m.seat.dirty = true; m.seat = null; }
      const from = m.state === 'sit' || m.state === 'toSeat' ? [...(m.back || [])] : [];
      m.state = 'out'; m.bubble = null; m.item = null;
      m.path = [...from, HUB, CORR, OUT, DOOR];
    }
    if (line) say(p, line);
    reslot();
  }
  // ----- Bước D -----
  // Tiệc công ty: khách công ty vào thẳng ghế trống tới khi gần kín, ngồi tới đóng cửa (tiền trọn gói tính sáng mai)
  function partySpawn() {
    ensure();
    const fr = seats.filter(s => !s.who && !s.dirty && !(couple && couple.seats.includes(s)));
    if (fr.length <= Math.floor(seats.length * 0.12)) return;
    const s = fr[Math.floor(rnd() * fr.length)], p = newPerson('nhom'), r = route(s);
    p.look = DTC.Looks.random('van-phong', rnd);
    Object.assign(p, { party: true, more: true, item: RF().pickDrink('nhom', rnd), seat: s, state: 'toSeat', sit: 999, sat: 0, saidT: rr(1, 4) });
    s.who = p; p.back = r.slice(1).reverse(); p.path = [OUT, CORR, ...r];
    people.push(p);
  }
  // Tối cầu hôn: bàn gần ô góc (D) có 2 ghế trống thì giữ cho đôi đó
  function coupleSeats() {
    ensure();
    const g0 = D().slots.find(o => o.goc) || { x: 136, y: 166 };
    const ts = tables.filter(t => !t.rail && seats.filter(s => s.t === t && !s.who).length >= 2).sort((a, b) => Math.hypot(a.x - g0.x, a.y - g0.y) - Math.hypot(b.x - g0.x, b.y - g0.y));
    return ts.length ? seats.filter(s => s.t === ts[0] && !s.who).slice(0, 2) : null;
  }
  function coupleUpdate(dt) {
    const p = RF().st, d = RF().dayNo, h = hour();
    if (p.cauHon !== d || !RF().open() || h < 17.8) return;
    if (coupleDay !== d) {
      const sp = coupleSeats();
      if (!sp) return;
      coupleDay = d;
      const a = newPerson('doi'), b = newPerson('doi');
      a.look = DTC.Looks.random('van-phong', rnd); b.look = DTC.Looks.random('cap-doi', rnd);
      couple = { a, b, seats: sp, stage: 0, t: 0, ok: !!p.cauHonOk };
      [a, b].forEach((m, i) => {
        const s = sp[i], r = route(s);
        s.who = m; s.dirty = false;
        Object.assign(m, { couple: true, more: true, item: i ? 'mocktail' : 'bia', seat: s, state: 'toSeat', sit: 999, sat: 0, saidT: 99 });
        m.back = r.slice(1).reverse(); m.path = [OUT, CORR, ...r];
        people.push(m);
      });
      a.grp = b.grp = [a, b]; b.lead = false;
    }
    if (!couple || couple.a.state !== 'sit') return;
    couple.t += dt;
    if (couple.stage === 0 && couple.t >= 0.6) { couple.stage = 1; say(couple.a, 'Em làm vợ anh nha?', 3); }
    else if (couple.stage === 1 && couple.t >= 2) {
      couple.stage = 2;
      say(couple.b, couple.ok ? 'Em đồng ý!' : 'Cho em suy nghĩ thêm…', 3);
      if (couple.ok) {
        const cx = (couple.a.x + couple.b.x) / 2;
        for (let i = 0; i < 12; i++) hearts.push({ x: cx + rr(-16, 16), y: couple.b.y - rr(30, 42), vy: rr(-20, -8), t: rr(1.8, 3.2), ph: rnd() * 6 });
        for (const q of people) if (q.state === 'sit' && !q.couple && rnd() < 0.5) say(q, pick(['Vỗ tay!', 'Hôn đi! Hôn đi!', 'Chúc mừng hai bạn!', 'Trời ơi dễ thương ghê!']), 2.2);
        DTC.Sound.play('coin');
      }
    }
  }
  // Mình bấm: người đầu hàng gọi món cho cả nhóm (+ món chung), trả tiền, pha xong tìm chỗ (hết chỗ thì xuống)
  function serve(who) {
    ensure();
    const head = queued()[0];
    if (!head || (who && head.path.length)) return false;
    bump(who);
    const grp = members(head), K = D().kinds[head.kind];
    const spots = findSeats(head.kind, grp.length);
    if (!spots) { RF().note('full', grp.length); out(head, pick(D().lines.kin)); return true; }
    let sum = 0;
    for (const m of grp) { m.item = RF().pickDrink(head.kind, rnd); sum += RF().sell(m.item); }
    if (grp.length > 1 && rnd() < RF().sharedP(head.kind)) {
      const sid = RF().pickShared(head.kind, rnd);
      if (sid) { head.snack = sid; sum += RF().sell(sid); const need = D().menu[sid].need; if (need && need.nuong && onDuty('v-rnuong')) bump('v-rnuong'); }
    }
    DTC.Sound.play('coin');
    float('+' + DTC.util.money(sum), head.x, head.y - 34, true, false);
    for (let i = 0; i < 3; i++) coins.push({ x: head.x, y: head.y - 30, vx: rr(-30, 30), vy: rr(-50, -20), t: 0.7 });
    RF().guest(grp.length);
    const sit = rr(K.sit[0], K.sit[1]) * (spots[0].t.sit || 1);
    grp.forEach((m, i) => {
      const s = spots[i], r = route(s);
      s.who = m; m.seat = s; m.state = 'toSeat'; m.sit = sit; m.sat = 0;
      m.back = r.slice(1).reverse();
      m.path = m.lead ? [...r] : [CORR, ...r];
    });
    reslot();
    return true;
  }
  // Ngồi nửa buổi: có khi gọi thêm mỗi người một ly (tự ra quầy trả, tiền vào luôn)
  function moreRound(p) {
    p.more = true;
    const t = p.seat && p.seat.t;
    if (!t || rnd() >= RF().moreP(p.kind, t)) return;
    let sum = 0;
    for (const m of members(p)) if (m.state === 'sit') { m.item = RF().pickDrink(p.kind, rnd); sum += RF().sell(m.item, true); }
    if (!sum) return;
    DTC.Sound.play('coin');
    say(p, pick(D().lines.them), 2);
    float('+' + DTC.util.money(sum), p.x, p.y - 34, true, false);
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
      p.walkT += dt; p.frame = Math.floor(p.walkT / (DTC.CONFIG.people.stepSec || 0.1)) % 2 + 1;
      return false;
    }
    p.frame = 0;
    return true;
  }
  // Chỗ ngồi có che mưa không: mái kính che hết · mái bạt che nửa sau (y < 100) · dù che bàn có dù (bàn, sofa)
  function covered(x, y, t) {
    const m = RF().lv('mai');
    if (m >= 3) return true;
    if (m >= 2 && y < 100) return true;
    if (m >= 1 && t && !t.rail && t.type !== 'luoi') return true;
    return false;
  }

  // ----- Tàu metro trên cầu xa -----
  const trains = [];
  let trainT = 3;
  function updateTrains(dt) {
    if ((trainT -= dt) <= 0) {
      trainT = rr(6, 10);
      const dir = rnd() < 0.5 ? 1 : -1;
      trains.push({ dir, x: dir > 0 ? -10 : A().W + 10 });
      const sitting = people.filter(p => p.state === 'sit' && p.lead && !p.bubble);
      if (sitting.length && rnd() < 0.5) say(pick(sitting), 'Nhìn kìa, tàu metro chạy ngang!');
    }
    for (const t of trains.slice()) { t.x += t.dir * 70 * dt; if (t.x < -110 || t.x > A().W + 110) trains.splice(trains.indexOf(t), 1); }
  }

  // ----- Người làm sân thượng (Bước C) -----
  const CS = () => DTC.CantinStaff;
  const spotOf = id => CS().info(id).spot;
  const STAND = ['v-rbar', 'v-rnuong'];
  const walker = () => ({ x: 0, y: 0, path: [], back: [], state: 'idle', cur: null, t: 0, dir: 'down', frame: 0, walkT: 0, on: false });
  const crew = { 'v-rphuc': walker() };
  const stand = { 'v-rbar': { t: 0, bob: 0 }, 'v-rnuong': { t: 0, bob: 0 } };
  // Đi làm hôm nay, sân thượng mở hoặc còn khách; đóng cửa mà còn bàn dơ thì phục vụ dọn nốt
  const onDuty = id => !!DTC.state && !!CS() && CS().ready && CS().has(id) && (id !== 'v-rnuong' || RF().lv('nuong') > 0)
    && (RF().open() || people.length > 0 || (id === 'v-rphuc' && crew[id].on && seats.some(s => s.dirty)));
  const effOf = id => (onDuty(id) ? CS().eff(id) : 0);
  function bump(who) { if (who && stand[who]) stand[who].bob = 0.35; else ownerT = 0.35; }
  function phucJob(w) {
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
  function walkW(w, dt, mul) { return walk(w, dt * Math.max(0.6, mul)); }
  function updatePhuc(dt) {
    const id = 'v-rphuc', w = crew[id];
    if (!onDuty(id)) { w.on = false; return; }
    if (!w.on) { const sp = spotOf(id); Object.assign(w, walker(), { on: true, x: sp[0], y: sp[1] }); }
    const mul = Math.max(0.3, effOf(id));
    if (w.state === 'idle' || w.state === 'back') {
      const j = phucJob(w);
      if (j) { goJob(w, j); return; }
      if (w.state === 'back' && walkW(w, dt, mul)) { w.state = 'idle'; w.dir = 'down'; }
      return;
    }
    if (!w.cur.ok()) { const j = phucJob(w); if (j) goJob(w, j); else goHome(w, id); return; }
    if (w.state === 'go') { if (walkW(w, dt, mul)) { w.state = 'work'; w.t = CS().info(id).clean / mul; w.dir = w.cur.s.y < w.y ? 'up' : 'down'; } }
    else if (w.state === 'work' && (w.t -= dt) <= 0) {
      const t = w.cur.s.t;
      if (clean(t, true)) float('Dọn xong', t.x, t.y - 14, false, false);
      const j = phucJob(w);
      if (j) goJob(w, j); else goHome(w, id);
    }
  }
  function updateCrew(dt) {
    for (const o of Object.values(stand)) if (o.bob > 0) o.bob -= dt;
    const B = stand['v-rbar'], head = queued()[0], e = head && head.path.length === 0 ? effOf('v-rbar') : 0;
    if (e > 0) { if ((B.t += dt * e) >= CS().info('v-rbar').gap) { B.t = 0; serve('v-rbar'); } }
    else B.t = 0;
    updatePhuc(dt);
  }

  let lastDay = null;
  function update(dt) {
    if (!on || !DTC.state) return;
    ensure();
    // Qua ngày mới: hôm qua phục vụ đi làm thì ly dơ còn lại họ dọn trước khi về
    const dayNow = DTC.state.time.m * 100 + DTC.state.time.day;
    if (lastDay != null && dayNow !== lastDay && crew['v-rphuc'].on) for (const st of seats) if (!st.who) st.dirty = false;
    lastDay = dayNow;
    updateTrains(dt);
    updateCrew(dt);
    const open = RF().open(), Q = D(), party = RF().partyTonight && open;
    if (party) { partyAcc += dt * 1.6; while (partyAcc >= 1) { partyAcc -= 1; partySpawn(); } }
    coupleUpdate(dt);
    if (RF().stormTonight && RF().raining()) {                                                   // bão: chớp lóe
      if ((flashT -= dt) <= 0) { flashT = rr(2.5, 6); flash = 0.35; boltX = rr(20, A().W - 20); DTC.Sound.play('click'); }
    }
    if (flash > 0) flash = Math.max(0, flash - dt);
    for (const h of hearts.slice()) { h.t -= dt; h.y += h.vy * dt; h.x += Math.sin(now() * 3 + h.ph) * 6 * dt; if (h.t <= 0) hearts.splice(hearts.indexOf(h), 1); }
    acc += RF().rate() * HPS() * dt;
    while (acc >= 1) { acc -= 1; spawn(); }
    if (serveQ > 0) { serveT -= dt; if (serveT <= 0) { serveQ--; serveT = 0.25; if (!serve()) serveQ = 0; } }
    if (ownerT > 0) ownerT -= dt;
    if (!open) for (const p of people) if (p.lead && ['queue', 'sit', 'toSeat', 'in'].includes(p.state)) out(p, p.state === 'sit' ? pick(Q.lines.dong) : null);
    // Mưa bắt đầu: người ngồi chỗ không che có khi bỏ về
    const rainy = RF().raining();
    if (rainy && !wasRain) {
      RF().note('rain');
      DTC.emit('roof:rain', { on: true });
      for (const p of people.filter(x => x.lead && x.state === 'sit')) {
        const t = p.seat && p.seat.t;
        if (covered(p.x, p.y, t)) { if (rnd() < 0.4) say(p, pick(Q.lines.muaChe)); }
        else if (rnd() > RF().fx.rain * 0.5) out(p, pick(Q.lines.mua));
      }
    } else if (!rainy && wasRain) DTC.emit('roof:rain', { on: false });
    wasRain = rainy;
    const near = people.some(p => Math.hypot(p.x - DOOR[0], p.y - DOOR[1]) < 12);
    liftOpen = Math.max(0, Math.min(1, liftOpen + (near ? 3 : -2) * dt));
    const wq = RF().waitQueue, match = RF().matchNow(), live = RF().liveNow();
    for (const p of people.slice()) {
      if (p.bubble && (p.bubble.t -= dt) <= 0) p.bubble = null;
      const at = walk(p, dt);
      if (p.state === 'in') { if (at) { p.state = 'queue'; p.dir = p.slot === 0 ? 'up' : 'left'; } }
      else if (p.state === 'peek' && at) { say(p, pick(Q.lines.lau)); p.state = 'out'; p.path = [DOOR]; }
      else if (p.state === 'wait' && at) p.dir = 'up';
      else if (p.state === 'queue') {
        if (at) p.dir = p.slot === 0 ? 'up' : 'left';
        p.w += dt;
        if (p.w > wq) { RF().note('wait', p.n); float('−' + p.n + ' khách', p.x, p.y - 34, false, true); out(p, pick(Q.lines.lau)); }
      } else if (p.state === 'toSeat' && at) { p.state = 'sit'; p.dir = p.seat.dir; }
      else if (p.state === 'sit' && p.lead) {
        p.sat += dt;
        if ((p.saidT -= dt) <= 0) {
          p.saidT = rr(4, 7);
          const t = p.seat && p.seat.t, pt = RF().st.party;
          if (p.couple) p.saidT = 99;
          else if (p.party) say(p, pt && hour() > 18.6 && RF().partyHands(pt, true) < Q.sits.tiec.hands && rnd() < 0.5 ? pick(Q.lines.tiecCham) : pick(Q.lines.tiec), 2.2);
          else if (RF().stormTonight && rnd() < 0.5) say(p, pick(Q.lines.bao), 2.2);
          else if (match && p.kind === 'nhom' && rnd() < 0.6) say(p, pick(Q.lines.bong), 2);
          else if (live && rnd() < 0.4) say(p, pick(Q.lines.hat), 2.2);
          else if (t && t.gan && p.kind === 'doi' && RF().lv('loa') >= 2 && rnd() < 0.5) say(p, pick(Q.lines.gan), 2.2);
          else if (rnd() < 0.35) say(p, pick(Q.lines.ngoi), 2.4);
        }
        if (!p.more && p.sat >= p.sit * 0.5) moreRound(p);
        if (p.sat >= p.sit) { if (!p.bubble && rnd() < 0.25) say(p, pick(Q.lines.vui)); out(p); }
      } else if (p.state === 'out' && at) people.splice(people.indexOf(p), 1);
    }
    for (const f of floats.slice()) { f.t -= dt; f.y -= 12 * dt; if (f.t <= 0) floats.splice(floats.indexOf(f), 1); }
    for (const k of coins.slice()) { k.t -= dt; k.x += k.vx * dt; k.y += k.vy * dt; k.vy += 160 * dt; if (k.t <= 0) coins.splice(coins.indexOf(k), 1); }
  }
  function reset() { crew['v-rphuc'].on = false; couple = null; coupleDay = null; hearts.length = 0; flash = 0; people.length = 0; floats.length = 0; coins.length = 0; trains.length = 0; acc = 0; serveQ = 0; for (const s of seats) s.who = null; wasRain = RF() && DTC.state ? RF().raining() : false; }

  // ----- Vẽ -----
  let roomCv = null, roomKey = '';
  const LVK = ['san', 'quay', 'cay', 'nuong', 'loa', 'chieu', 'den', 'mai'];
  function roomNow() {
    const lv = {}; for (const k of LVK) lv[k] = RF().lv(k);
    const key = LVK.map(k => lv[k]).join('');
    if (key !== roomKey || !roomCv) { roomKey = key; roomCv = A().room(lv); }
    return roomCv;
  }
  const night = () => { const h = hour(); return h > 18.2 ? Math.min(1, (h - 18.2) / 1.6) : 0; };
  const lit = () => hour() >= 17.6;
  function drawSky(g) {
    if (!on) return;
    R(g, -400, -200, A().W + 800, 600, '#141a2c');
    A().sky(g, hour());
    if (RF().raining()) { g.fillStyle = 'rgba(30, 36, 52, 0.55)'; g.fillRect(-400, -200, A().W + 800, 240); }
  }
  function screenMode() {
    if (!RF().lv('chieu') || !lit() || !RF().open()) return 'off';
    return RF().matchNow() ? 'bong' : 'qc';
  }
  function drawBase(g) {
    if (!on) return;
    g.drawImage(roomNow(), 0, -A().OY);
    for (const t of trains) A().train(g, t.x, t.dir);
    if (Math.floor(performance.now() / 700) % 2) R(g, 222, -27, 1, 1, '#ff4a4a');                   // đèn chóp Landmark
    A().screen(g, RF().lv('chieu'), screenMode(), now());
    A().lift(g, liftOpen);
    if (RF().lv('nuong') && RF().open()) A().smoke(g, now(), RF().lv('nuong'));
    if (RF().st.cauHon === RF().dayNo) { const [ax, ay] = archAt(); A().arch(g, ax, ay, now(), lit(), 'floor'); }
  }
  // Chỗ dựng cổng hoa cầu hôn: sau bàn đôi đó ngồi (chưa ngồi thì sau ô góc)
  function archAt() {
    const t = couple && couple.seats[0].t, g0 = D().slots.find(o => o.goc) || { x: 136, y: 166 };
    return t ? [t.x + (t.type === 'sofa' ? 0 : 4), t.y - 9] : [g0.x, g0.y - 9];
  }
  function seatSpot(s) {
    const t = s.t;
    if (t.type === 'ledge') return [s.x, t.y - 6];
    if (t.type === 'luoi') return [t.x + (s.dir === 'right' ? -3 : 3), t.y - 4];
    if (t.type === 'sofa') return s.dir === 'down' ? [s.x, t.y - 2] : [t.x + (s.dir === 'right' ? -6 : 6), t.y];
    if (s.dir === 'right') return [t.x - 6, t.y - 2];
    if (s.dir === 'left') return [t.x + 6, t.y - 2];
    if (s.dir === 'down') return [s.x, t.y - 4];
    return [s.x, t.y + 1];
  }
  function sharedSpot(t) { return t.type === 'luoi' ? [t.x, t.y - 2] : t.type === 'sofa' ? [t.x, t.y] : [t.x - 2, t.y - 1]; }
  function drawTable(g, t) {
    const lvB = RF().lv('ban'), L = D().menu, tt = now();
    if (t.type === 'ledge') A().ledge(g, t.x, t.y); else A().table(g, t.x, t.y, t.type, lvB);
    if (!t.rail && RF().lv('den') >= 2 && lit()) A().lamp(g, t.x + (t.type === 'luoi' ? 2 : 8), t.y - 3, tt + t.x);
    for (const s of seats) {
      if (s.t !== t) continue;
      const [x, y] = seatSpot(s);
      if (s.who && s.who.state === 'sit' && s.who.item) A().drink(g, x, y, L[s.who.item], tt);
      else if (s.dirty) A().dirty(g, x, y);
    }
    const sh = seats.find(s => s.t === t && s.who && s.who.state === 'sit' && s.who.snack);
    if (sh) { const [x, y] = sharedSpot(t); A().drink(g, x, y, L[sh.who.snack], tt); }
  }
  function drawMid(g) {
    if (!on) return;
    ensure();
    const list = [], lvB = RF().lv('ban'), dragId = drag && drag.moved ? drag.id : null, mai = RF().lv('mai'), rainy = RF().raining();
    for (const t of tables) {
      if (t.id === dragId) continue;
      list.push({ y: t.type === 'ledge' ? t.y - 1 : t.y + 6, f: () => drawTable(g, t) });
      if (mai === 1 && !rainy && !t.rail && t.type !== 'luoi') list.push({ y: t.y - 8, f: () => A().umbrellaShut(g, t.x + 13, t.y - 6) });
    }
    for (const s of seats) {
      if (dragId && s.t.id === dragId) continue;
      if (s.t.type === 'ledge') list.push({ y: s.y - 0.5, f: () => A().stool(g, s.x, s.y) });
      else { list.push({ y: s.y - 0.5, f: () => A().chair(g, s, s.t.type, lvB) }); list.push({ y: s.y + 0.5, f: () => A().chairBack(g, s, s.t.type, lvB) }); }
    }
    for (const p of people) list.push({ y: p.y, f: () => {
      DTC.Sprites.draw(g, p.look, p.x, p.y, p.dir, p.frame, p.state === 'queue' && p.w > RF().waitQueue * 0.6 ? 'gian' : 'vui');
      if (p.state === 'toSeat' && p.item) A().drink(g, p.x + 4, p.y - 12, D().menu[p.item]);
    } });
    if (RF().liveNow()) {                                                                         // ca sĩ trên sân khấu
      if (!singer) singer = DTC.Looks.random('nghe-si', rnd);
      list.push({ y: SINGER.y, f: () => {
        const b = Math.floor(now() * 2) % 2;
        DTC.Sprites.draw(g, singer, SINGER.x, SINGER.y, 'down', 0, 'vui');
        R(g, SINGER.x - 6, SINGER.y - 12 + b, 9, 4, '#a8642a'); R(g, SINGER.x - 5, SINGER.y - 11 + b, 3, 2, '#5a3216'); R(g, SINGER.x + 2, SINGER.y - 12 + b, 6, 1, '#5a3216');
      } });
    }
    list.push({ y: OWNER.y, f: () => DTC.Sprites.draw(g, DTC.Profile.look, OWNER.x, OWNER.y + (ownerT > 0 ? 1 : 0), 'down', 0, queued().length > 3 ? 'binh' : 'vui') });
    if (CS() && CS().ready) {
      for (const id of STAND) if (onDuty(id)) {
        const x = CS().get(id), [sx, sy] = spotOf(id), o = stand[id], busy = id === 'v-rbar' ? queued().length > 0 || RF().partyTonight : RF().lv('nuong') > 0;
        list.push({ y: sy, f: () => {
          DTC.Sprites.draw(g, x.look, sx, sy + (o.bob > 0 ? 1 : 0), 'down', 0, CS().get(id).tired >= CS().tiredData.slow ? 'binh' : 'vui');
          if (id === 'v-rbar' && busy) { const sh = Math.floor(now() * 6) % 2; R(g, sx + 5, sy - 14 - sh, 2, 4, '#c8ccd0'); R(g, sx + 5, sy - 15 - sh, 2, 1, '#8a8e96'); }   // lắc bình
          if (id === 'v-rnuong') { const f = Math.floor(now() * 4) % 2; R(g, sx - 8, sy - 10 + f, 6, 1, '#5a5a62'); R(g, sx - 9, sy - 11 + f, 2, 2, '#b8582a'); }   // kẹp gắp xiên
        } });
      }
      const w = crew['v-rphuc'], xw = CS().get('v-rphuc');
      if (w.on && xw) list.push({ y: w.y, f: () => {
        DTC.Sprites.draw(g, xw.look, w.x, w.y, w.dir, w.frame, 'vui');
        if (w.state === 'work' || w.state === 'back') { R(g, w.x + 3, w.y - 13, 7, 1, '#8a6a4a'); R(g, w.x + 4, w.y - 15, 2, 2, '#e8e0d0'); R(g, w.x + 7, w.y - 15, 2, 2, '#e8e0d0'); }   // khay ly dơ
      } });
    }
    list.sort((a, b) => a.y - b.y);
    for (const o of list) o.f();
  }
  // Quầng sáng tròn kiểu pixel (từng hàng một, cộng sáng 'lighter'), 3 vòng đậm dần vào giữa
  function glow(g, x, y, rx, ry, rgb, a) {
    g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(' + rgb + ', ' + a.toFixed(3) + ')';
    for (let i = 3; i >= 1; i--) {
      const X = rx * i / 3, Y = Math.max(1, Math.round(ry * i / 3));
      for (let dy = -Y; dy <= Y; dy++) { const w = Math.floor(X * Math.sqrt(1 - (dy / (Y + 0.5)) ** 2)); g.fillRect(Math.round(x) - w, Math.round(y) + dy, w * 2 + 1, 1); }
    }
    g.globalCompositeOperation = 'source-over';
  }
  function drawNight(g) {
    if (!on) return;
    const k = night(), t = now(), L = lit(), rainy = RF().raining(), lv = k2 => RF().lv(k2);
    if (rainy) { g.fillStyle = 'rgba(20, 28, 48, 0.25)'; g.fillRect(-40, 33, A().W + 80, A().H - 33); }
    if (k > 0) {
      g.fillStyle = 'rgba(12, 16, 46, ' + (0.6 * k).toFixed(3) + ')'; g.fillRect(-40, 33, A().W + 80, A().H - 33);
      const W = '255, 190, 110';
      for (let x = 9; x < 268; x += 20) glow(g, x, 46, 13, 7, W, 0.05 * k);                         // đèn dây hắt xuống sàn sát lan can
      glow(g, 40, 64, 46, 18, '255, 175, 85', 0.08 * k);                                             // quầy bar
      glow(g, 14, 46, 10, 10, '120, 200, 255', 0.07 * k);                                            // tủ mát
      glow(g, 21, 132, 14, 9, '255, 224, 160', 0.08 * k);                                            // trên cửa thang máy
      if (lv('den') >= 2) for (const tb of tables) if (!tb.rail) {                                   // nến trên bàn
        const fl = 0.85 + 0.15 * Math.sin(t * 9 + tb.x) * Math.sin(t * 5.3 + tb.y);
        glow(g, tb.x + 8, tb.y - 4, 26, 15, '255, 160, 70', 0.085 * k * fl);
      }
      if (lv('den') >= 1) for (const [[x0, y0], [x1, y1]] of A().STRINGS) for (let i = 1; i < 4; i++) glow(g, x0 + (x1 - x0) * i / 4, y0 + Math.sin(i / 4 * Math.PI) * 9 + 4, 24, 12, W, 0.04 * k);
      if (lv('quay') >= 2) glow(g, 40, 76, 40, 5, '255, 170, 70', 0.09 * k);                        // dải đèn dưới quầy
      if (lv('san') >= 3) for (const [x, y] of A().DECK_LIGHTS) glow(g, x, y + 1, 4, 2, '255, 220, 150', 0.09 * k);
      if (lv('nuong')) glow(g, 60, 112, 14, 8, '255, 120, 50', 0.1 * k);
      if (lv('loa') >= 2 && RF().open()) for (const [x, c] of [[226, '255, 80, 160'], [268, '80, 200, 255']]) glow(g, x + Math.sin(t * 2 + x) * 8, 70, 16, 8, c, 0.08 * k);
      if (lv('chieu') && screenMode() !== 'off') { const [sx, sy, sw, sh] = A().SCREEN[lv('chieu')]; glow(g, sx + sw / 2, sy + sh + 8, sw * 0.7, 10, '180, 220, 255', 0.06 * k); }
      if (RF().liveNow()) glow(g, SINGER.x, SINGER.y - 8, 18, 12, '255, 230, 170', 0.12 * k);
      for (let x = 30; x < 290; x += 52) glow(g, x, 196, 22, 6, '255, 150, 90', 0.05 * k);            // ánh phố hắt lên gờ
    }
    if (k > 0 && screenMode() !== 'off') A().screen(g, lv('chieu'), screenMode(), t);           // màn sáng: vẽ lại trên lớp tối
    if (RF().partyTonight) A().partyBanner(g, 158, 19, t);
    if (RF().st.cauHon === RF().dayNo) {                                                         // cổng hoa cầu hôn: sau lớp tối cho rõ, nến hắt sáng
      const [ax, ay] = archAt();
      if (k > 0) glow(g, ax, ay - 16, 34, 22, '255, 150, 150', 0.07 * k);
      A().arch(g, ax, ay, t, L);
    }                                       // băng rôn dựng trên lan can (vẽ sau lớp tối cho rõ)
    A().bulbs(g, t, L);
    if (lv('den') >= 1) A().strings(g, t, L, lv('den'));
    if (lv('den') >= 3) A().neon(g, t, L && RF().open());
    if (lv('chieu') === 1 && screenMode() !== 'off' && k > 0) A().beam(g);
    if (RF().liveNow()) A().notes(g, t);
    // Mái che, mưa
    const mai = lv('mai');
    if (mai === 1 && rainy) for (const tb of tables) if (!tb.rail && tb.type !== 'luoi') A().umbrellaOpen(g, tb.x, tb.y + 2);
    if (mai === 2 && rainy) A().awning(g);
    if (mai >= 3) A().glassRoof(g, rainy, t);
    const storm = rainy && RF().stormTonight, cov = (x, y) => !covered(x, y, tables.find(tb => !tb.rail && Math.abs(tb.x - x) < 20 && Math.abs(tb.y - y) < 14));
    if (storm && mai < 3) A().storm(g, t, cov);
    else if (rainy && mai < 3) A().rain(g, t, 1, cov);
    if (RF().partyTonight) for (const [x0, y0] of A().STRINGS.flatMap(s => s)) A().balloons(g, x0, y0 - 2, t + x0);
    if (flash > 0) {
      if (flash > 0.22) A().bolt(g, boltX);
      g.fillStyle = 'rgba(230, 240, 255, ' + (flash * 1.2).toFixed(3) + ')'; g.fillRect(-400, -200, A().W + 800, 600);
    }
  }
  function drawTop(g, v) {
    if (!on) return;
    const placed = [], zz = now();
    for (const h of hearts) { g.globalAlpha = Math.min(1, h.t * 1.5); A().heart(g, Math.round(h.x) - 3, Math.round(h.y)); }   // tim bay (dưới bong bóng thoại)
    g.globalAlpha = 1;
    for (const p of people) {
      if (p.state === 'queue') {
        const k = Math.max(0, 1 - p.w / RF().waitQueue), bx = Math.round(p.x) - 4, by = Math.round(p.y) - 28;
        R(g, bx - 1, by, 10, 2, '#3a2a22'); R(g, bx, by + 0.5, Math.max(1, Math.round(8 * k)), 1, k > 0.5 ? '#7fd08f' : k > 0.2 ? '#ffd166' : '#e5534b');
        if (p.n > 1) { g.font = '6px ' + TEXT; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 1.5; g.strokeStyle = '#3a2a22'; g.strokeText('×' + p.n, p.x, by - 1); g.fillStyle = '#fff4d8'; g.fillText('×' + p.n, p.x, by - 1); }   // số người cả nhóm, trên thanh chờ
      }
      if (p.bubble) DTC.People.drawBubble(g, p.bubble.text, p.x, p.y - 30, v, placed);
    }
    for (const t of tables) {
      if (!seats.some(s => s.t === t && s.dirty)) continue;
      const y = t.y - (t.type === 'ledge' ? 16 : 18) + Math.round(Math.sin(zz * 5 + t.x));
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
    if (!RF().open() && !arrange) {
      const o = RF().hours, x = A().W / 2, y = 120;
      R(g, x - 44, y - 12, 88, 22, '#3a2a22'); R(g, x - 43, y - 11, 86, 20, '#fff4c2');
      const shut = RF().shut && hour() >= o[0] && hour() < o[1];
      g.font = '8px ' + TEXT; g.fillStyle = '#b0444f'; g.fillText(shut ? 'NGHỈ TRÁNH BÃO' : 'CHƯA MỞ CỬA', x, y - 2);
      g.font = '6px ' + TEXT; g.fillStyle = '#5a4636'; g.fillText(shut ? 'Đồ đạc đã cất vào tum thang' : 'Sân thượng mở ' + o[0] + 'h – ' + o[1] + 'h', x, y + 6);
    }
    // bảng ▼ XUỐNG trên tum thang
    R(g, 8, 108, 26, 8, '#3a2a22'); R(g, 9, 109, 24, 6, '#ffd166');
    g.font = '6px ' + TEXT; g.fillStyle = '#5a3a1e'; g.fillText('▼ XUỐNG', 21, 114);
  }

  // ----- Bố trí: kéo bàn rời giữa 6 ô; ô có bàn thì hai bàn đổi chỗ (gờ lan can cố định) -----
  let arrange = false, drag = null;
  const SLOT_BOX = [-24, -14, 48, 32];
  const slotAt = (x, y) => D().slots.find(o => x >= o.x + SLOT_BOX[0] && x <= o.x + SLOT_BOX[0] + SLOT_BOX[2] && y >= o.y + SLOT_BOX[1] && y <= o.y + SLOT_BOX[1] + SLOT_BOX[3]);
  const nearSlot = (x, y) => { let b = null, bd = 36; for (const o of D().slots) { const d = Math.hypot(o.x - x, o.y - y); if (d < bd) { bd = d; b = o; } } return b; };
  const pieceBusy = id => seats.some(s => s.t.id === id && s.who);
  function outline(g, x, y, w, h, c, dash) {
    g.fillStyle = c;
    for (let i = 0; i < w; i += dash ? 3 : 1) { g.fillRect(x + i, y, 1, 1); g.fillRect(x + i, y + h - 1, 1, 1); }
    for (let i = 0; i < h; i += dash ? 3 : 1) { g.fillRect(x, y + i, 1, 1); g.fillRect(x + w - 1, y + i, 1, 1); }
  }
  function ghost(g, type, x, y) {
    const ty = D().types[type], lvB = RF().lv('ban'), ss = ty.seats.map(([dx, dy, dir]) => ({ x: x + dx, y: y + dy, dir }));
    for (const st of ss) A().chair(g, st, type, lvB);
    A().table(g, x, y, type, lvB);
    for (const st of ss) A().chairBack(g, st, type, lvB);
  }
  // Đếm khách ngồi ở chỗ đặc biệt theo bố trí: bàn nhóm (bàn, sofa) gần sân khấu · ghế lười / bàn ở góc yên
  function placeInfo(lay = RF().slotOf) {
    const Q = D(), out = { ganBan: 0, ganDoi: 0, goc: 0 };
    for (const pc of RF().pieces) {
      const sl = Q.slots.find(o => o.id === lay[pc.id]); if (!sl) continue;
      if (sl.gan) { if (Q.types[pc.type].kind === 'ban') out.ganBan++; else out.ganDoi++; }
      if (sl.goc) out.goc++;
    }
    return out;
  }
  function overlay(g) {
    if (!on || !arrange || !DTC.state) return;
    const cur = RF().slotOf, byslot = {};
    for (const k in cur) byslot[cur[k]] = k;
    for (const o of D().slots) {
      const hit = drag && drag.moved && drag.to && drag.to.id === o.id, bx = o.x + SLOT_BOX[0], by = o.y + SLOT_BOX[1];
      if (hit) { g.fillStyle = 'rgba(110, 220, 130, 0.25)'; g.fillRect(bx, by, SLOT_BOX[2], SLOT_BOX[3]); }
      outline(g, bx, by, SLOT_BOX[2], SLOT_BOX[3], byslot[o.id] ? 'rgba(255, 244, 168, 0.85)' : 'rgba(255, 255, 255, 0.5)', !byslot[o.id]);
      if (o.gan || o.goc) {
        const tx = o.gan ? 'GẦN SÂN KHẤU' : 'GÓC YÊN', w = tx.length * 4 + 2;
        R(g, bx + 1, by + 1, w, 7, o.gan ? '#8a2f6a' : '#2f6a45');
        g.font = '6px ' + TEXT; g.textAlign = 'left'; g.fillStyle = '#fff4d8'; g.fillText(tx, bx + 2, by + 6);
      }
    }
    if (drag && drag.moved) { const pc = RF().pieces.find(x => x.id === drag.id); g.globalAlpha = 0.75; ghost(g, pc.type, drag.x, drag.y); g.globalAlpha = 1; }
    const pi = placeInfo(), sound = RF().lv('loa') >= 2 || RF().lv('chieu') >= 1;
    const msg = 'Kéo bàn qua ô khác · gần sân khấu: ' + (sound ? 'nhóm vui, cặp đôi thấy ồn' : 'có loa cột / màn chiếu mới có tác dụng') + ' · góc yên: cặp đôi thích';
    g.font = '7px ' + TEXT; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 2; g.strokeStyle = '#3a2a22';
    g.strokeText(msg, A().W / 2, 200); g.fillStyle = '#fff4d8'; g.fillText(msg, A().W / 2, 200);
    void pi;
  }
  function pointer(canvas) {
    const world = e => DTC.Render.toWorld(canvas, e.clientX, e.clientY);
    const ok = () => on && DTC.Render.where === PLACE && arrange && !DTC.UI.modalOpen && DTC.state;
    canvas.addEventListener('pointerdown', e => {
      if (!ok() || e.button > 0) return;
      const w = world(e), sl = slotAt(w.x, w.y), cur = RF().slotOf;
      const id = sl && Object.keys(cur).find(k => cur[k] === sl.id);
      if (!id) return;
      e.stopImmediatePropagation(); e.preventDefault();
      ensure();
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
      const cur = RF().slotOf, other = Object.keys(cur).find(k => cur[k] === d.to.id);
      if (other && other !== d.id && pieceBusy(other)) { DTC.UI.toast('Bàn ở ô đó đang có khách ngồi, chưa đổi chỗ được.', 2500); return; }
      if (RF().move(d.id, d.to.id)) DTC.Sound.play('buy');
    };
    canvas.addEventListener('pointerup', end, true);
    canvas.addEventListener('pointercancel', e => { if (drag) { drag = null; e.stopImmediatePropagation(); } }, true);
  }
  function setArrange(v) {
    v = !!v && on && !!DTC.state;
    if (arrange === v) return;
    arrange = v; drag = null;
    DTC.emit('cantinRoof:arrange', { on: v });
  }

  function setOn(v) {
    v = !!v && !!DTC.state && RF() && RF().built && DTC.Render.where === PLACE;
    if (v === on) return;
    if (v && DTC.CantinScene && DTC.CantinScene.arrange) DTC.CantinScene.arrange = false;
    if (!v) setArrange(false);
    on = v;
    reset();
    if (on) { tablesRef = null; ensure(); }
    DTC.emit('cantinRoof:view', { on });
  }

  DTC.module('CantinRoofScene', {
    realtime: true,                 // nhận giây thật: trong quán giờ game chậm mà khách vẫn đi, ăn như cũ (Clock.slow)
    place: PLACE,
    init() {
      DTC.Render.layer('roof-troi', 10.55, drawSky, PLACE);
      DTC.Render.layer('roof-san', 10.6, drawBase, PLACE);
      DTC.Render.layer('roof-nguoi', 20.5, drawMid, PLACE);
      DTC.Render.layer('roof-dem', 45.5, drawNight, PLACE);
      DTC.Render.layer('roof-bo-tri', 49.5, overlay, PLACE);
      DTC.Render.layer('roof-tren', 50.6, drawTop, PLACE);
      DTC.on('place:change', () => setOn(false));
      for (const ev of ['game:new', 'game:loaded', 'prop:change', 'month:end']) DTC.on(ev, () => { setOn(false); seats = []; tablesRef = null; roomKey = ''; });
      pointer(document.getElementById('game'));
    },
    update(dt) { update(dt); },
    tap(x, y) {
      if (!on) return false;
      if (arrange) return true;                                                                    // đang bố trí: bấm không bán / dọn
      ensure();
      if (x >= 6 && x <= 36 && y >= 104 && y <= 152) { DTC.Sound.play('click'); setOn(false); return true; }   // bấm thang máy: xuống căn tin
      const hit = p => Math.abs(p.x - x) <= 8 && y >= p.y - 30 && y <= p.y + 2;
      const inR = r => r && x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3];
      if (queued().length && (queued().some(hit) || inR(RECT.quay))) return serve() || true;
      if (CS() && CS().ready) for (const id of ['v-rbar', 'v-rnuong', 'v-rphuc']) {                 // bấm người làm: nói một câu
        const xw = CS().get(id); if (!xw || !onDuty(id)) continue;
        const pos = id === 'v-rphuc' ? crew[id] : { x: spotOf(id)[0], y: spotOf(id)[1] };
        if (hit(pos)) { DTC.UI.toast(xw.call.charAt(0).toUpperCase() + xw.call.slice(1) + ' (' + CS().info(id).name.toLowerCase() + '): ' + (CS().get(id).tired >= CS().tiredData.slow ? 'mệt quá, tối nay hơi đuối.' : pick(['tối nay đông ghê!', 'khách khen nước ngon nè.', 'gió mát quá, làm không thấy mệt.'])), 2500); return true; }
      }
      const t = tables.find(t => Math.abs(t.x - x) <= (t.type === 'sofa' ? 22 : 16) && y >= t.y - 14 && y <= t.y + 16);
      if (t && clean(t)) return true;
      if (people.some(p => p.state === 'sit' && hit(p))) { DTC.UI.toast('Khách đang ngồi ngắm phố. Về rồi để ly lại: bấm bàn để dọn.', 2500); return true; }
      // Lúc rảnh bấm đồ: mở nâng cấp món đó
      for (const id of ['chieu', 'den', 'loa', 'nuong', 'quay', 'cay']) {
        if ((id === 'chieu' || id === 'loa' || id === 'nuong' || id === 'den') && !RF().lv(id)) continue;
        if (id === 'den' && RF().lv('den') < 3) continue;
        if (id === 'cay' && RF().lv('cay') < 2) continue;
        if (inR(RECT[id])) { DTC.emit('roof:itemTap', { id }); return true; }
      }
      if (t) { DTC.emit('roof:itemTap', { id: 'ban' }); return true; }
      return true;                                                                                 // trên sân thượng: không bấm xuyên xuống căn tin
    },
    get on() { return on; },
    set on(v) { setOn(v); },
    setOn,
    get arrange() { return arrange; },
    set arrange(v) { setArrange(v); },
    placeInfo() { return placeInfo(); },
    get counts() { ensure(); return { queue: queued().length, dirty: tables.filter(t => seats.some(s => s.t === t && s.dirty)).length, sit: people.filter(p => p.state === 'sit').length, seats: seats.length, bar: onDuty('v-rbar'), phuc: onDuty('v-rphuc'), nuong: onDuty('v-rnuong') }; },
    serveAll() { serveQ = queued().length; serveT = 0; },
    cleanAll() { ensure(); let n = 0; for (const t of tables) if (clean(t)) n++; return n; },
    rush(n) { for (let i = 0; i < n; i++) spawn(); },
    get people() { return people; },
    get debug() { ensure(); return { people: people.map(p => p.kind + ':' + p.state + (p.path.length ? '*' : '') + ' w' + p.w.toFixed(1)), seats: seats.map(s => s.t.id + (s.who ? 'x' : s.dirty ? 'd' : '.')).join(' ') }; },
    get couple() { return couple; },
    dirtyAll() { ensure(); for (const s of seats) if (!s.who) s.dirty = true; },
  });
})();
