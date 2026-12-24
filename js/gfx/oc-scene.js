// Cảnh quán ốc vỉa hè trước Trọ Xanh (KICH-BAN-QUAN-OC.md mục 3), nhìn từ trên xuống như ba quán kia. Place 'oc' (js/gfx/render.js).
//   Mặt tiền Trọ Xanh trên cùng, xe đẩy inox chú Hai góc trái, bàn nhựa thấp trên vỉa hè gạch tàu, lòng hẻm dưới có xe máy chạy ngang.
//   Khách (cách B: giây thật, không lưu): đi bộ từ hẻm lên vỉa hè → tìm bàn sạch còn trống (không có thì đứng chờ bên lề, lâu thì về)
//   → ngồi gọi món → chú Hai nấu (dĩa xong để trên kệ xe đẩy) → mình bưng ra (bấm kệ / nút Bưng ốc) → ăn, vỏ rơi xuống đất, có khi gọi thêm
//   → giơ tay tính tiền (bấm bàn / nút Tính tiền) → về, bàn còn vỏ ốc + dĩa (bấm bàn / nút Dọn bàn). Vỏ dưới đất: nút Quét vỏ.
//   Mình là người đi lại thật (hàng việc: bấm nhiều thì làm lần lượt). Chú Hai nấu; dĩa / bàn / tính tiền chờ quá lâu thì chú bỏ bếp đi làm giùm (tiếng quán tụt).
//   Cho chú thuê chỗ: chú làm hết, mình chỉ đứng xem.
//   Tiếng quán (Oc.repShift): món ra nhanh lên, chờ lâu / dơ / chú phải làm giùm / khách về vì hết bàn xuống.
//   Bước 1B: số bàn theo Bàn ghế (Oc.tableCount, thêm bàn giữ nguyên khách đang ngồi), món theo cấp (Oc.pickItem), bia lúc tính tiền (Oc.drinks),
//   bếp nhanh theo Bếp (fx.cook / batch), gọi thêm (fx.more), ngồi lâu (fx.sit), khen (fx.fast), mưa (Weather.raining). Lúc rảnh bấm đồ trong quán → 'oc:itemTap' { id }.
// Lớp vẽ (place 'oc'): 10 vỉa hè vẽ sẵn · 20 bàn, ghế, người, xe máy (xếp theo y) · 40 phủ tối · 45 dây đèn · 47 mưa · 50 bong bóng, tiền bay, bảng
(function () {
  const PLACE = 'oc';
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const rnd = Math.random;
  const rr = (a, b) => a + rnd() * (b - a);
  const pick = a => a[Math.floor(rnd() * a.length)];
  const TEXT = '"VT323", monospace';
  const Q = () => DTC.Oc.data;
  const A = () => DTC.OcArt;
  const O = () => DTC.Oc;
  const SPEED = 56, ME_SPEED = 68;
  const WM = () => DTC.CONFIG.people.walkMul || 1;
  const HPS = () => DTC.Clock.hps;
  const LANE = 112, ENTRY = [100, 176, 252, 328, 380], ROAD = 186;
  const READY = [82, 98];                         // đứng lấy dĩa ở kệ xe đẩy
  const HOME = [82, 104];                         // mình đứng chờ cạnh xe đẩy
  const CHU = [40, 60];                           // chú Hai đứng sau xe đẩy

  // ----- Bàn, ghế -----
  let tables = [];
  const LV = () => { const p = DTC.state.oc; return (p && p.up) || {}; };
  // Bàn theo cấp Bàn ghế: thêm bàn mới, bàn cũ giữ khách đang ngồi
  function ensure() {
    const n = O().tableCount;
    if (tables.length === n) return;
    if (tables.length > n) { tables = tables.slice(0, n); return; }
    for (const t of Q().tables.slice(tables.length, n)) tables.push({ id: t.id, x: t.x, y: t.y, row: t.y < LANE ? 0 : 1, grp: null, dirty: 0, plates: [],
      seats: Q().seats.map(([dx, dy, dir], i) => ({ i, x: t.x + dx, y: t.y + dy, dir, who: null })) });
  }
  const freeTable = n => tables.filter(t => !t.grp && !t.dirty && t.seats.length >= n);
  const stand = t => (t.row === 0 ? [t.x - 6, LANE - 6] : [t.x + 6, LANE + 6]);   // chỗ đứng phục vụ bàn (trên lối đi giữa)
  // Đường tới ghế: ra lối giữa, ghế phía xa thì vòng hông bàn
  function route(t, s) {
    const far = t.row === 0 ? s.y < t.y - 4 : s.y > t.y + 8, side = t.x + (s.x < t.x ? -22 : 22);
    return far ? [[side, LANE], [side, s.y], [s.x, s.y]] : [[s.x, LANE], [s.x, s.y]];
  }

  // ----- Người -----
  const groups = [];      // { kind, n, people, t (bàn), state, items (đã gọi), served, want (chờ nấu / chờ bưng), foodT, firstT, eatT, eat, billT, slowSaid, more, tenant }
  const floats = [], coins = [], motos = [], done = [];   // done: dòng thời gian các nhóm đã về (thử nhanh)
  let ground = [];        // vỏ dưới đất [x, y, kiểu]
  let acc = 0, motoT = 3, chuSayT = 6;
  function person(look, x, y) { return { look, x, y, path: [], dir: 'up', frame: 0, walkT: 0, bubble: null, seat: null, sat: false }; }
  function say(p, text, t = 2.4) { if (p) p.bubble = { text, t }; }
  function float(text, x, y, money, bad) { floats.push({ text, x, y, t: 1.4, money, bad }); }
  function walk(p, dt, sp = SPEED) {
    const v = sp * WM() * dt;
    while (p.path.length) {
      const [tx, ty] = p.path[0], dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy);
      if (d < 0.5) { p.path.shift(); continue; }
      const k = Math.min(1, v / d);
      p.x += dx * k; p.y += dy * k;
      p.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
      p.walkT += dt; p.frame = Math.floor(p.walkT / (DTC.CONFIG.people.stepSec || 0.1)) % 2 + 1;
      return false;
    }
    p.frame = 0;
    return true;
  }
  // Người thuê hai dãy trong hẻm (hẻm 47 + Trọ Xanh) ra ăn
  function tenantLook() {
    const L = [];
    for (const id of DTC.Props.owned.filter(x => DTC.Props.alley(x))) {
      const list = id === DTC.Props.cur ? DTC.Tenants.list() : Object.values(DTC.Props.of(id).tenants || {});
      for (const t of list) if (!groups.some(g => g.tenant === t.id)) L.push(t);
    }
    return L.length ? pick(L) : null;
  }
  function spawn() {
    ensure();
    const C = O(), kind = C.pickKind(), K = Q().kinds[kind], n = C.size(kind), ex = pick(ENTRY), from = ex < 160 ? -14 : A().W + 14;
    const g = { kind, n, people: [], t: null, state: 'in', items: [], got: [], served: 0, want: 0, foodT: 0, firstT: 0, eatT: 0, eat: 0, billT: 0, slowSaid: false, more: false, tenant: null, waitT: 0, age: 0, tl: { kind, n } };
    for (let i = 0; i < n; i++) {
      const p = person(DTC.Looks.random(pick(K.looks), rnd), from + (from < 0 ? -i * 9 : i * 9), ROAD + rr(-3, 4));
      p.path = [[ex + (i - n / 2) * 7, 158], [ex + (i - n / 2) * 7, 150 - (i % 2) * 3]];
      g.people.push(p);
    }
    if (n === 1 && rnd() < Q().tenantP) { const t = tenantLook(); if (t) { g.tenant = t.id; g.people[0].look = JSON.parse(JSON.stringify(t.look)); } }
    groups.push(g);
    // Vỏ dưới đất nhiều quá: có khi chê dơ
    if (ground.length >= Q().dirtyAt && rnd() < 0.4) { say(g.people[0], pick(Q().lines.do)); C.repShift(Q().rep.dirty); C.note('dirty'); }
  }
  function seatGroup(g) {
    const t = freeTable(g.n)[0];
    if (!t) return false;
    g.t = t; t.grp = g; g.state = 'toSeat';
    g.people.forEach((p, i) => {
      const s = t.seats[i % t.seats.length];
      s.who = p; p.seat = s;
      p.path = [[p.x, LANE], ...route(t, s)];
    });
    if (g.tenant) say(g.people[0], pick(Q().lines.nguoiThue));
    else if (rnd() < 0.4) say(g.people[0], pick(Q().lines.vao));
    return true;
  }
  function leave(g, line) {
    if (g.t) {
      const t = g.t;
      for (const s of t.seats) if (s.who && g.people.includes(s.who)) s.who = null;
      if (g.got.length) { t.dirty = Math.min(6, 1 + g.got.length); t.plates = t.plates.map(x => Object.assign(x, { k: 1 })); }
      t.grp = null;
    }
    g.state = 'out'; g.tl.out = g.age; done.push(g.tl); if (done.length > 40) done.shift();
    for (const p of g.people) {
      p.sat = false;
      const ex = pick(ENTRY), back = p.seat && g.t ? route(g.t, p.seat).slice(0, -1).reverse() : [];
      p.seat = null;
      p.path = [...back, [ex, LANE], [ex, 152], [ex, ROAD], [rnd() < 0.5 ? -16 : A().W + 16, ROAD + rr(-3, 3)]];
    }
    if (line) say(g.people[0], line);
  }
  // Gọi món: thêm vào hàng nấu của chú Hai
  const cookQ = [];       // { g, it }
  const ready = [];       // { g, it, t (giây đã chờ bưng) }
  function order(g, m) {
    for (let i = 0; i < m; i++) { const it = O().pickItem(g.kind, rnd, g.n, g.items); g.items.push(it); g.want++; cookQ.push({ g, it }); }
  }
  // Bưng dĩa ra bàn (mình hoặc chú Hai)
  function drop(r, who) {
    const g = r.g;
    if (g.state === 'out' || !g.t) return;
    g.want = Math.max(0, g.want - 1); g.served++; g.got.push(r.it);
    const t = g.t;
    t.plates.push({ it: O().item(r.it), k: 0, i: t.plates.length, t0: g.state === 'eat' ? g.eatT : 0 });
    if (g.state === 'order') {                       // có dĩa đầu là ăn liền, dĩa sau ra tiếp
      g.state = 'eat'; g.eatT = 0; g.eat = rr(...Q().kinds[g.kind].sit) * O().fx.sit * (g.items.includes('lau') ? 1.3 : 1); g.tl.food = g.age;
      if (g.firstT < 4) { O().repShift(Q().rep.fast + O().fx.fast); if (rnd() < 0.35 + O().fx.fast * 0.4) say(pick(g.people), pick(Q().lines.ngon)); }
    } else if (g.state === 'eat' && g.eatT > g.eat * 0.6) g.eat += 2;   // gọi thêm ra trễ: ngồi thêm chút
    if (who === 'chu') { O().note('help'); O().repShift(Q().rep.help); }
  }
  // Tính tiền một bàn
  function pay(g, who) {
    if (!g || g.state !== 'bill') return false;
    if (!g.got.length) { leave(g); return true; }
    const rev = O().bill(g.got, g.n, false, g.drinks || 0);
    if (O().hun) {
      float('+' + DTC.util.money(rev), g.t.x, g.t.y - 30, true, false);
      DTC.Sound.play('coin');
      for (let i = 0; i < 3; i++) coins.push({ x: g.t.x, y: g.t.y - 26, vx: rr(-30, 30), vy: rr(-50, -20), t: 0.7 });
    }
    if (who === 'chu') { O().note('help'); if (g.billT > Q().billSlow) O().repShift(Q().rep.help); }
    if (rnd() < 0.3) say(g.people[0], pick(Q().lines.ngon));
    leave(g);
    return true;
  }
  function clean(t) {
    if (!t.dirty || t.grp) return false;
    t.dirty = 0; t.plates = [];
    float('Dọn xong', t.x, t.y - 18, false, false);
    return true;
  }
  function sweepAt(x, y, r = 16) {
    const n = ground.length;
    ground = ground.filter(([gx, gy]) => Math.hypot(gx - x, gy - y) > r);
    return n - ground.length;
  }

  // ----- Mình (hàng việc) và chú Hai -----
  const me = { x: HOME[0], y: HOME[1], path: [], dir: 'down', frame: 0, walkT: 0, jobs: [], cur: null, carry: [], bob: 0 };
  const chu = { x: CHU[0], y: CHU[1], path: [], dir: 'down', frame: 0, walkT: 0, job: null, cookT: 0, cur: null, bubble: null };
  // Đi tới (x, y) qua lối giữa (khỏi đi xuyên bàn)
  function goTo(w, x, y) {
    const pts = [];
    if (Math.abs(w.y - LANE) > 3 && Math.abs(w.x - x) > 4) pts.push([w.x, LANE]);
    if (Math.abs(y - LANE) > 3 && Math.abs(w.x - x) > 4) pts.push([x, LANE]);
    pts.push([x, y]);
    w.path = pts;
  }
  // Chú Hai ra vào sau xe đẩy: vòng qua mép phải xe (x 90) khỏi đi xuyên xe
  function chuGo(x, y) {
    const pts = [], SIDE = 90;
    if (chu.y < 100) pts.push([SIDE, chu.y], [SIDE, LANE]);
    else if (Math.abs(chu.y - LANE) > 3) pts.push([chu.x, LANE]);
    if (y < 100) pts.push([SIDE, LANE], [SIDE, y], [x, y]);
    else pts.push([x, LANE], [x, y]);
    chu.path = pts;
  }
  const jobKey = j => j.k + (j.t ? j.t.id : '') + (j.g ? groups.indexOf(j.g) : '');
  function addJob(j) { if (me.jobs.some(x => jobKey(x) === jobKey(j)) || (me.cur && jobKey(me.cur) === jobKey(j))) return false; me.jobs.push(j); return true; }
  // Việc còn làm được không
  function jobOk(j) {
    if (j.k === 'serve') return ready.length > 0 || me.carry.length > 0;
    if (j.k === 'pay') return j.g.state === 'bill';
    if (j.k === 'clean') return j.t.dirty > 0 && !j.t.grp;
    if (j.k === 'sweep') return ground.length > 0;
    return false;
  }
  function startJob(j) {
    me.cur = j; j.step = 0;
    if (j.k === 'serve') { if (me.carry.length) { const t = me.carry[0].g.t; if (t) { const [x, y] = stand(t); goTo(me, x, y); } } else goTo(me, READY[0], READY[1]); }
    else if (j.k === 'pay' || j.k === 'clean') { const [x, y] = stand(j.t || j.g.t); goTo(me, x, y); }
    else if (j.k === 'sweep') { const s = ground[0]; goTo(me, s[0], s[1] + 3); j.left = 6; }
  }
  function updateMe(dt) {
    if (me.bob > 0) me.bob -= dt;
    if (!me.cur) {
      while (me.jobs.length && !jobOk(me.jobs[0])) me.jobs.shift();
      if (me.jobs.length) startJob(me.jobs.shift());
      else if (me.carry.length) startJob({ k: 'serve' });
      else { if (walk(me, dt, ME_SPEED) && (Math.abs(me.x - HOME[0]) > 1 || Math.abs(me.y - HOME[1]) > 1)) goTo(me, HOME[0], HOME[1]); if (!me.path.length) me.dir = 'down'; return; }
    }
    const j = me.cur;
    if (!jobOk(j) && !(j.k === 'serve' && me.carry.length)) { me.cur = null; return; }
    if (!walk(me, dt, ME_SPEED)) return;
    me.bob = 0.25;
    if (j.k === 'serve') {
      if (!me.carry.length) {                          // lấy tối đa 2 dĩa (ưu tiên cùng một bàn)
        const first = ready.shift(); if (!first) { me.cur = null; return; }
        me.carry.push(first);
        const same = ready.findIndex(r => r.g === first.g);
        if (same >= 0) me.carry.push(ready.splice(same, 1)[0]);
        else if (ready.length) me.carry.push(ready.shift());
        DTC.Sound.play('click');
        const t = me.carry[0].g.t;
        if (!t) { me.carry.shift(); me.cur = null; return; }
        const [x, y] = stand(t); goTo(me, x, y);
        return;
      }
      const t0 = me.carry[0].g.t;
      for (const r of me.carry.filter(r => r.g.t === t0)) drop(r, 'me');
      me.carry = me.carry.filter(r => r.g.t !== t0 && r.g.state !== 'out' && r.g.t);
      if (me.carry.length) { const [x, y] = stand(me.carry[0].g.t); goTo(me, x, y); return; }
      me.cur = null;
    } else if (j.k === 'pay') { pay(j.g, 'me'); me.cur = null; }
    else if (j.k === 'clean') { if (clean(j.t)) DTC.Sound.play('click'); me.cur = null; }
    else if (j.k === 'sweep') {
      const n = sweepAt(me.x, me.y - 3);
      if (n) { DTC.Sound.play('click'); float('Quét ' + n + ' vỏ', me.x, me.y - 30, false, false); }
      if (--j.left > 0 && ground.length) { let b = ground[0], bd = 1e9; for (const s of ground) { const d = Math.hypot(s[0] - me.x, s[1] - me.y); if (d < bd) { bd = d; b = s; } } goTo(me, b[0], b[1] + 3); return; }
      me.cur = null;
    }
  }
  // Chú Hai: nấu; rảnh mà có việc chờ quá lâu thì đi làm giùm. Cho thuê: chú làm hết (chờ ngắn hơn)
  function chuHelp() {
    const X = Q(), solo = O().thue, k = solo ? 0.25 : 1;
    const late = ready.find(r => r.t > X.foodHelp * k);
    if (late) return { k: 'serve', r: late };
    const bill = groups.find(g => g.state === 'bill' && g.billT > X.billHelp * k && !(me.cur && me.cur.g === g) && !me.jobs.some(j => j.g === g));
    if (bill) return { k: 'pay', g: bill };
    const dirty = tables.find(t => t.dirty && !t.grp && (t.dirtyT || 0) > X.cleanHelp * k && !me.jobs.some(j => j.t === t) && !(me.cur && me.cur.t === t));
    if (dirty) return { k: 'clean', t: dirty };
    if (!O().open() && ground.length && !groups.some(g => g.state !== 'out')) return { k: 'sweep' };
    return null;
  }
  function updateChu(dt) {
    if (chu.bubble && (chu.bubble.t -= dt) <= 0) chu.bubble = null;
    if (!chu.job) {
      const X = Q(), home = Math.abs(chu.x - CHU[0]) < 1 && Math.abs(chu.y - CHU[1]) < 1;
      // Đang có hàng nấu thì đứng bếp; chỉ bỏ bếp khi có việc chờ quá lâu (cho thuê: chú làm hết nên bưng / tính trước rồi mới nấu tiếp)
      const urgent = O().thue || ready.some(r => r.t > X.foodHelp * 1.6) || groups.some(g => g.state === 'bill' && g.billT > X.billHelp * 1.6);
      const h = (!cookQ.length || urgent) ? chuHelp() : null;
      if (h) {
        chu.job = h; chu.cookT = 0;
        if (h.k === 'serve') { ready.splice(ready.indexOf(h.r), 1); chu.carry = h.r; const [x, y] = stand(h.r.g.t || tables[0]); chuGo(x, y + 1); }
        else if (h.k === 'sweep') { chu.left = 8; const s = ground[0]; chuGo(s[0], s[1] + 3); }
        else { const [x, y] = stand(h.t || h.g.t); chuGo(x + 2, y); }
        return;
      }
      if (cookQ.length && !home) { walk(chu, dt, SPEED); if (!chu.path.length) chuGo(CHU[0], CHU[1]); return; }
      if (cookQ.length) {
        chu.dir = 'down';
        if ((chu.cookT += dt) >= O().fx.cook) {
          chu.cookT = 0;
          const it = cookQ[0].it;
          for (let n = 0; n < O().fx.batch; n++) {           // một chảo xào được mấy dĩa cùng món (lấy cả dĩa cùng món của bàn sau)
            const i = cookQ.findIndex(c => c.it === it); if (i < 0) break;
            const c = cookQ.splice(i, 1)[0]; if (c.g.state !== 'out') ready.push({ g: c.g, it: c.it, t: 0 });
          }
        }
        return;
      }
      if (walk(chu, dt, SPEED) && (Math.abs(chu.x - CHU[0]) > 1 || Math.abs(chu.y - CHU[1]) > 1)) chuGo(CHU[0], CHU[1]);
      if ((chuSayT -= dt) <= 0) { chuSayT = rr(9, 18); if (O().open()) chu.bubble = { text: pick(Q().lines.chu), t: 2.6 }; }
      return;
    }
    if (!walk(chu, dt, SPEED * 0.85)) return;
    const j = chu.job; chu.job = null;
    if (j.k === 'serve') { if (chu.carry) drop(chu.carry, 'chu'); chu.carry = null; if (!O().thue && rnd() < 0.4) chu.bubble = { text: pick(Q().lines.chuPhu), t: 2.4 }; }
    else if (j.k === 'pay') pay(j.g, 'chu');
    else if (j.k === 'clean') clean(j.t);
    else if (j.k === 'sweep') { sweepAt(chu.x, chu.y - 3, 20); if (--chu.left > 0 && ground.length) { chu.job = j; const s = ground[0]; chuGo(s[0], s[1] + 3); return; } }
    chuGo(CHU[0], CHU[1]);
  }

  // ----- Vòng chính -----
  let wasOpen = false;
  function update(dt) {
    if (!DTC.state || !O().inside) { if (groups.length || ground.length) reset(); return; }
    ensure();
    const C = O(), X = Q(), open = C.open();
    // Khách tới
    acc += C.rate() * HPS() * dt;
    while (acc >= 1) { acc -= 1; spawn(); }
    // Đóng cửa: ai chưa ngồi thì về, ai đang ngồi thì chú tính tiền luôn
    if (wasOpen && !open) for (const g of groups) {
      if (g.state === 'in' || g.state === 'wait' || g.state === 'toSeat') leave(g);
      else if (g.state === 'order' || g.state === 'eat') { g.state = 'bill'; pay(g, 'close'); say(g.people[0], pick(X.lines.dong)); }
      else if (g.state === 'bill') pay(g, 'close');
    }
    if (!open) cookQ.length = 0;
    wasOpen = open;
    for (const g of groups.slice()) {
      g.age += dt;
      for (const p of g.people) { if (p.bubble && (p.bubble.t -= dt) <= 0) p.bubble = null; }
      if (g.state === 'in') {
        let at = true;
        for (const p of g.people) at = walk(p, dt, p.y > 165 ? SPEED * 1.7 : SPEED) && at;   // dưới lòng hẻm đi rảo bước
        if (at) { if (!seatGroup(g)) { g.state = 'wait'; g.waitT = 0; g.people.forEach((p, i) => { const w = X.spot.wait[(groups.indexOf(g) + i) % X.spot.wait.length]; p.path = [[w[0] + i * 6, 150]]; }); } }
      } else if (g.state === 'wait') {
        for (const p of g.people) if (walk(p, dt)) p.dir = 'up';
        g.waitT += dt;
        if (seatGroup(g)) continue;
        if (g.waitT > X.waitMax) { C.note('lost', g.n); C.repShift(X.rep.lost); float('−' + g.n + ' khách', g.people[0].x, g.people[0].y - 30, false, true); leave(g, pick(X.lines.kin)); }
      } else if (g.state === 'toSeat') {
        let at = true;
        for (const p of g.people) { if (walk(p, dt)) { if (!p.sat) { p.sat = true; p.dir = p.seat.dir; } } else at = false; }
        if (at) { g.state = 'order'; order(g, C.dishes(g.kind, g.n, rnd)); g.drinks = C.drinks(g.n, rnd); g.foodT = 0; g.firstT = 0; g.tl.seat = g.age; }
      } else if (g.state === 'order' || g.state === 'eat') {
        if (g.want > 0) { g.foodT += dt; if (g.state === 'order') g.firstT += dt; } else g.foodT = 0;
        if (g.want > 0 && g.foodT > X.foodSlow && !g.slowSaid) { g.slowSaid = true; say(pick(g.people), pick(X.lines.doi)); C.repShift(X.rep.slow); }
        if (g.state === 'eat') {
          g.eatT += dt;
          for (const pl of g.t.plates) pl.k = Math.min(1, Math.max(0, (g.eatT - (pl.t0 || 0)) / (g.eat * 0.7)));
          if (rnd() < X.shellDrop * dt * g.n / 3 && ground.length < X.shellMax) { const s = pick(g.t.seats); ground.push([s.x + rr(-5, 5), s.y + rr(2, 7), Math.floor(rnd() * 4)]); }
          if (!g.more && g.eatT > g.eat * 0.5) { g.more = true; if (rnd() < X.kinds[g.kind].more + C.fx.more) { order(g, 1); say(pick(g.people), pick(X.lines.them)); } }
          if (g.eatT >= g.eat && g.want === 0) { g.state = 'bill'; g.billT = 0; g.tl.bill = g.age; say(g.people[0], pick(X.lines.tinh)); }
        }
      } else if (g.state === 'bill') {
        g.billT += dt;
        if (g.billT > X.billSlow && !g.slowSaid) { g.slowSaid = true; say(g.people[0], pick(X.lines.lau)); C.repShift(X.rep.slow); }
      } else if (g.state === 'out') {
        let gone = true;
        for (const p of g.people) gone = walk(p, dt) && gone;
        if (gone) groups.splice(groups.indexOf(g), 1);
      }
    }
    for (const t of tables) t.dirtyT = t.dirty && !t.grp ? (t.dirtyT || 0) + dt : 0;
    for (let i = ready.length - 1; i >= 0; i--) if (ready[i].g.state === 'out') ready.splice(i, 1);
    for (let i = cookQ.length - 1; i >= 0; i--) if (cookQ[i].g.state === 'out') cookQ.splice(i, 1);
    for (const r of ready) r.t += dt;
    if (!C.thue) updateMe(dt); else { me.jobs.length = 0; me.cur = null; walk(me, dt, ME_SPEED); }
    updateChu(dt);
    // Xe máy chạy ngang hẻm
    if ((motoT -= dt) <= 0) {
      motoT = rr(3, 8);
      const right = rnd() < 0.5;
      motos.push({ x: right ? -20 : A().W + 20, y: rr(180, 204), dir: right ? 'right' : 'left', c: pick(['#c8443a', '#3d6fa8', '#2b2b33', '#e8e4dc', '#4f9a6a']), rider: DTC.Looks.random(pick(['shipper', 'van-phong', 'sinh-vien', 'cong-nhan']), rnd), v: rr(70, 110) });
    }
    for (const m of motos.slice()) { m.x += (m.dir === 'right' ? 1 : -1) * m.v * dt; if (m.x < -30 || m.x > A().W + 30) motos.splice(motos.indexOf(m), 1); }
    for (const f of floats.slice()) { f.t -= dt; f.y -= 12 * dt; if (f.t <= 0) floats.splice(floats.indexOf(f), 1); }
    for (const k of coins.slice()) { k.t -= dt; k.x += k.vx * dt; k.y += k.vy * dt; k.vy += 160 * dt; if (k.t <= 0) coins.splice(coins.indexOf(k), 1); }
  }
  function reset() {
    groups.length = 0; cookQ.length = 0; ready.length = 0; floats.length = 0; coins.length = 0; motos.length = 0; ground = []; acc = 0;
    tables = [];
    Object.assign(me, { x: HOME[0], y: HOME[1], path: [], jobs: [], cur: null, carry: [] });
    Object.assign(chu, { x: CHU[0], y: CHU[1], path: [], job: null, cookT: 0, carry: null, bubble: null });
    wasOpen = false;
  }

  // ----- Vẽ -----
  const title = () => (DTC.Props ? DTC.Props.title('tx') : 'Trọ Xanh');
  function drawBase(g) {
    R(g, -400, -200, 1100, 700, '#2a2e34');
    if (!DTC.state || !O().own) return;
    const L = LV();
    g.drawImage(A().room(title(), L), 0, A().TOP);
    A().labels(g, title());
    const t = performance.now() / 1000, setup = O().setup(), lit = DTC.Clock.night > 0.25 && !DTC.BigEvents.blackout;
    A().neonLive(g, t, L.den || 0, setup && lit);
    A().daLive(g, t, L.da || 0, DTC.Clock.night);
    if (setup) { A().basins(g, t, L.be || 0); A().cartLive(g, t, true, cookQ.length > 0 && !chu.job, L.bep || 0); A().loLive(g, t, L.lo || 0, true); A().loaLive(g, t, L.loa || 0, O().open()); }
    else { A().cover(g); A().stack(g, L); A().basins(g, t, L.be || 0); }
    if (!O().cartOut()) A().xeParked(g, L.xe || 0);
    for (const [x, y, k] of ground) A().ground(g, x, y, k);
  }
  function drawMid(g) {
    if (!DTC.state || !O().own) return;
    ensure();
    const list = [], setup = O().setup(), t = performance.now() / 1000, L = LV();
    if (setup) {
      for (const tb of tables) {
        const ti = tables.indexOf(tb);
        list.push({ y: tb.y + 8, f: () => drawTable(g, tb, L) });
        if ((L.banghe || 0) === 3) list.push({ y: tb.y + 14, f: () => A().umbrella(g, tb.x, tb.y, ti) });
        for (const s of tb.seats) {
          list.push({ y: s.y - 0.5, f: () => A().stool(g, s.x, s.y + 2, (ti * 3 + s.i) % 7 === 2 ? A().BLUE : A().RED, L) });
          if (s.who && s.who.sat) list.push({ y: s.y + 0.5, f: () => A().sit(g, s.who.look, s.who.x, s.who.y, s.who.dir, s.who.bubble && /lâu|Lâu|Đói|đâu/.test(s.who.bubble.text) ? 'gian' : 'vui') });
        }
      }
      list.push({ y: 148, f: () => A().poles(g, L.den || 0) });
    }
    list.push({ y: 149, f: () => A().batPosts(g, L.bat || 0) });
    for (const gr of groups) for (const p of gr.people) if (!p.sat) list.push({ y: p.y, f: () => DTC.Sprites.draw(g, p.look, p.x, p.y, p.dir, p.frame, gr.state === 'wait' ? 'binh' : 'vui') });
    if (setup || chu.job) list.push({ y: chu.y, f: () => {
      DTC.Sprites.draw(g, DTC.Looks.fixed('chuHai'), chu.x, chu.y, chu.dir, chu.frame, 'vui');
      if (chu.carry) A().plate(g, chu.x + 4, chu.y - 14, O().item(chu.carry.it), 0);
    } });
    list.push({ y: me.y, f: () => {
      DTC.Sprites.draw(g, DTC.Profile.look, me.x, me.y + (me.bob > 0 ? 1 : 0), me.dir, me.frame, 'vui');
      me.carry.forEach((r, i) => A().plate(g, me.x + 3 - i * 2, me.y - 14 - i * 2, O().item(r.it), 0));
      if (me.cur && me.cur.k === 'sweep') { R(g, me.x + 4, me.y - 12, 1, 12, '#8a6a3a'); R(g, me.x + 2, me.y - 1, 6, 2, '#c8a050'); }   // cây chổi
    } });
    for (const m of motos) list.push({ y: m.y, f: () => A().moto(g, m.x, m.y, m.dir, m.c, m.rider) });
    list.sort((a, b) => a.y - b.y).forEach(o => o.f());
    if (setup) A().readyPlates(g, ready.map(r => O().item(r.it)), t);
  }
  function drawTable(g, tb, L) {
    A().table(g, tb.x, tb.y, L);
    if (tb.grp && tb.grp.drinks && tb.grp.state !== 'toSeat') A().cans(g, tb.x + 4, tb.y + 1, tb.grp.drinks);
    tb.plates.slice(-5).forEach((pl, i) => A().plate(g, tb.x - 5 + (i % 2) * 10 + (i >= 4 ? 5 : 0), tb.y - 2 + (i >= 2 ? 4 : 0) - (i >= 4 ? 2 : 0), pl.it, pl.k));
    if (tb.dirty) A().shells(g, tb.x + 4, tb.y + 1, tb.dirty);
    // ly trà đá
    if (tb.grp && tb.grp.state !== 'toSeat') for (let i = 0; i < Math.min(4, tb.grp.n); i++) { R(g, tb.x - 11 + i * 4, tb.y + 2, 2, 3, '#d8b06a'); R(g, tb.x - 11 + i * 4, tb.y + 2, 2, 1, '#f4f1ea'); }
  }
  function drawNight(g) {
    if (!DTC.state || !O().own) return;
    const d = DTC.Clock.night, lit = O().setup() && !DTC.BigEvents.blackout;
    A().night(g, d, lit, performance.now() / 1000, LV());
  }
  function drawBulbs(g) {
    if (!DTC.state || !O().own || !O().setup()) return;
    A().bulbs(g, performance.now() / 1000, DTC.Clock.night > 0.25 && !DTC.BigEvents.blackout, LV().den || 0);
  }
  function drawRain(g) {
    if (!DTC.state || !O().own || !O().raining) return;
    A().rain(g, performance.now() / 1000, LV().bat || 0);
  }
  function drawTop(g, v) {
    if (!DTC.state || !O().own) return;
    const placed = [], zz = performance.now() / 1000;
    if (chu.bubble) DTC.People.drawBubble(g, chu.bubble.text, chu.x, chu.y - 30, v, placed);
    for (const gr of groups) {
      for (const p of gr.people) if (p.bubble) DTC.People.drawBubble(g, p.bubble.text, p.x, p.y - (p.sat ? 28 : 30), v, placed);
      if (!gr.t || gr.state === 'out') continue;
      const tb = gr.t, bob = Math.round(Math.sin(zz * 5 + tb.x));
      if (gr.state === 'bill') {                         // giơ tay tính tiền: tờ tiền xanh
        const x = tb.x - 6, y = tb.y - 26 + bob;
        R(g, x - 1, y - 1, 14, 9, '#3a2a22'); R(g, x, y, 12, 7, '#7fd08f'); R(g, x + 1, y + 1, 10, 5, '#5ab070'); R(g, x + 4, y + 2, 4, 3, '#c8ecd0');
        bar(g, tb.x, tb.y - 31 + bob, 1 - gr.billT / (Q().billHelp * (O().thue ? 0.25 : 1)));
      } else if (gr.want > 0 && (gr.state === 'order' || gr.state === 'eat')) {   // đang chờ món: dĩa + số
        const x = tb.x - 7, y = tb.y - 26 + bob;
        R(g, x - 1, y - 1, 16, 9, '#3a2a22'); R(g, x, y, 14, 7, '#fff4c2');
        R(g, x + 2, y + 3, 6, 2, '#f4f6f8'); R(g, x + 3, y + 2, 4, 1, '#c8743a');
        g.font = '6px ' + TEXT; g.textAlign = 'left'; g.fillStyle = '#8a2f2a'; g.fillText('×' + gr.want, x + 8, y + 6);
        bar(g, tb.x, tb.y - 31 + bob, 1 - gr.foodT / Q().foodSlow);
      }
    }
    for (const tb of tables) if (tb.dirty && !tb.grp) {      // bàn còn vỏ: DỌN
      const y = tb.y - 22 + Math.round(Math.sin(zz * 5 + tb.x));
      R(g, tb.x - 7, y, 14, 8, '#3a2a22'); R(g, tb.x - 6, y + 1, 12, 6, '#fff4c2');
      g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#b0444f'; g.fillText('DỌN', tb.x, y + 6);
    }
    if (ready.length && O().setup()) {                    // dĩa chờ bưng
      const x = A().CART.x + A().CART.w + 6, y = A().CART.y - 6 + Math.round(Math.sin(zz * 6));
      R(g, x - 8, y - 8, 17, 8, '#3a2a22'); R(g, x - 7, y - 7, 15, 6, '#ffd166');
      g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#8a2f2a'; g.fillText('BƯNG ' + ready.length, x + 0.5, y - 2);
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
    if (!O().open()) {
      const x = 204, y = 112, h = DTC.Clock.hour, shut = O().shut, before = h < Q().open;
      R(g, x - 52, y - 12, 104, 22, '#3a2a22'); R(g, x - 51, y - 11, 102, 20, '#fff4c2');
      g.font = '8px ' + TEXT; g.fillStyle = '#b0444f'; g.fillText(shut ? 'QUÁN NGHỈ VÀI ĐÊM' : before ? 'CHƯA TỚI GIỜ BÁN' : 'HẾT GIỜ, CHÚ DỌN RỒI', x, y - 2);
      g.font = '6px ' + TEXT; g.fillStyle = '#5a4636'; g.fillText(shut ? 'Chú Bảy nhắc mở khuya quá' : 'Mở ' + Q().open + 'h – ' + O().closeHour + 'h', x, y + 6);
    }
  }
  function bar(g, x, y, k) {
    k = Math.max(0, Math.min(1, k));
    R(g, x - 5, y, 10, 2, '#3a2a22'); R(g, x - 4, y + 0.5, Math.max(1, Math.round(8 * k)), 1, k > 0.5 ? '#7fd08f' : k > 0 ? '#ffd166' : '#e5534b');
  }

  // Bấm đồ trong quán lúc rảnh → bảng nâng cấp món đó
  function item(id) { DTC.emit('oc:itemTap', { id }); return true; }
  const lvl = k => LV()[k] || 0;
  const HITS = [
    { id: 'be', r: [0, 94, 86, 30], ok: () => true },
    { id: 'lo', r: [84, 24, 38, 46], ok: () => lvl('lo') > 0 },
    { id: 'da', r: [262, 24, 46, 42], ok: () => true },
    { id: 'loa', r: [174, -14, 56, 84], ok: () => lvl('loa') > 0 },
    { id: 'xe', r: [318, 30, 50, 42], ok: () => lvl('xe') > 0 && !O().cartOut() },
    { id: 'den', r: [296, -16, 80, 30], ok: () => lvl('den') >= 3 },
    { id: 'bat', r: [0, 16, 408, 30], ok: () => lvl('bat') > 0 },
    { id: 'den', r: [0, 30, 408, 14], ok: () => true },
  ];

  DTC.module('OcScene', {
    realtime: true,                 // nhận giây thật: trong quán giờ game chậm mà khách vẫn đi, ăn như cũ (Clock.slow)
    place: PLACE,
    init() {
      DTC.Render.layer('oc-via-he', 10, drawBase, PLACE);
      DTC.Render.layer('oc-nguoi', 20, drawMid, PLACE);
      DTC.Render.layer('oc-toi', 40, drawNight, PLACE);
      DTC.Render.layer('oc-den', 45, drawBulbs, PLACE);
      DTC.Render.layer('oc-mua', 47, drawRain, PLACE);
      DTC.Render.layer('oc-tren', 50, drawTop, PLACE);
      DTC.on('place:change', ({ place }) => { if (place !== PLACE) reset(); });
      for (const ev of ['game:new', 'game:loaded']) DTC.on(ev, reset);
    },
    update,
    // Bấm trong cảnh: kệ dĩa → bưng · bàn chờ tính tiền → tính · bàn có vỏ → dọn · đất có vỏ → quét
    tap(x, y) {
      if (!O().inside) return false;
      if (O().thue) { DTC.UI.toast('Cho chú Hai thuê chỗ: chú tự bán hết, mình chỉ đứng xem. Muốn phụ bán, chia lời thì hùn với chú (bảng Quán).', 4000); return true; }
      ensure();
      const C = A().CART;
      if (x >= C.x - 4 && x <= C.x + C.w + 14 && y >= C.y - 14 && y <= C.y + C.h + C.side + 4) {
        if (ready.length) { addJob({ k: 'serve' }); DTC.Sound.play('click'); return true; }
        return item('bep');
      }
      const tb = tables.find(t => Math.abs(t.x - x) <= 22 && y >= t.y - 34 && y <= t.y + 18);
      if (tb) {
        if (tb.grp && tb.grp.state === 'bill') { addJob({ k: 'pay', g: tb.grp, t: tb }); DTC.Sound.play('click'); return true; }
        if (tb.dirty && !tb.grp) { addJob({ k: 'clean', t: tb }); DTC.Sound.play('click'); return true; }
        if (tb.grp && tb.grp.want > 0 && ready.some(r => r.g === tb.grp)) { addJob({ k: 'serve' }); DTC.Sound.play('click'); return true; }
        if (!tb.grp) return item(Math.abs(x - (tb.x + 7)) < 5 && Math.abs(y - (tb.y - 3)) < 4 ? 'cham' : 'banghe');
        return true;
      }
      if (ground.some(([gx, gy]) => Math.hypot(gx - x, gy - y) < 14)) { addJob({ k: 'sweep' }); DTC.Sound.play('click'); return true; }
      const hit = HITS.find(h => h.ok() && x >= h.r[0] && x <= h.r[0] + h.r[2] && y >= h.r[1] && y <= h.r[1] + h.r[3]);
      if (hit) return item(hit.id);
      return false;
    },
    // Nút góc trái dưới (js/ui/oc-panel.js)
    get counts() {
      ensure();
      return { ready: ready.length, bill: groups.filter(g => g.state === 'bill').length, dirty: tables.filter(t => t.dirty && !t.grp).length, ground: ground.length, wait: groups.filter(g => g.state === 'wait').length, sit: groups.filter(g => g.t && g.state !== 'out').length };
    },
    serveAll() { const have = me.jobs.filter(j => j.k === 'serve').length + (me.cur && me.cur.k === 'serve' ? 1 : 0); for (let i = have; i < Math.ceil(ready.length / 2); i++) me.jobs.push({ k: 'serve' }); },
    payAll() { for (const g of groups) if (g.state === 'bill') addJob({ k: 'pay', g, t: g.t }); },
    cleanAll() { for (const t of tables) if (t.dirty && !t.grp) addJob({ k: 'clean', t }); },
    sweepAll() { addJob({ k: 'sweep' }); },
    // Thử nhanh
    rush(n) { for (let i = 0; i < n; i++) spawn(); },
    litter(n) { ensure(); for (let i = 0; i < n; i++) ground.push([rr(100, 400), rr(70, 146), Math.floor(rnd() * 4)]); },
    get groups() { return groups; },
    get tables() { ensure(); return tables; },
    get me() { return me; },
    get chu() { return chu; },
    get ready() { return ready; },
    get done() { return done; },
  });
})();
